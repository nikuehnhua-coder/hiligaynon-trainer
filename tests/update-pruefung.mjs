// Prüfseite über ein Update hinweg: Antworten aus der veröffentlichten Fassung müssen in der neuen vollständig da sein, auch offline.
//   node tests/update-pruefung.mjs <Ordner mit altem dist> <Ordner mit neuem dist>     (PORT, Dauer unter einer Minute)
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { chromium } from './stumm.mjs'

const [, , alt, neu] = process.argv
let ordner = alt
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' }
const server = createServer((a, r) => {
  const d = join(ordner, normalize(decodeURIComponent(a.url.split('?')[0])))
  const f = existsSync(d) && statSync(d).isDirectory() ? join(d, 'index.html') : d
  if (!existsSync(f)) return r.writeHead(404).end()
  r.writeHead(200, { 'content-type': TYP[extname(f)] ?? 'application/octet-stream', 'cache-control': 'no-cache' })
  createReadStream(f).pipe(r)
}).listen(Number(process.env.PORT ?? 4299))
const url = `http://localhost:${process.env.PORT ?? 4299}/?review`
const browser = await chromium.launch()
const k = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'en-US' })
await k.route(/dexie\.cloud/, (r) => r.abort())
const s = await k.newPage()
let schlecht = 0
const pruefe = (ok, text) => { if (!ok) { schlecht++; console.log(`✗ ${text}`) } }
s.on('pageerror', (e) => pruefe(false, `ABSTURZ ${e.message}`))
const roh = () => s.evaluate(() => localStorage.getItem('pruefung'))
const zahlen = () => s.$$eval('.vk-gruppe', (g) => Object.fromEntries(g.map((x) => [x.querySelector('h2').textContent, [...x.querySelectorAll('.set-zahl')].map((z) => z.textContent)])))
const lesen = () => s.evaluate(() => performance.getEntriesByType('resource').map((x) => x.name).find((x) => /\/assets\/main-.*\.js/.test(x)))
// Beim Update lädt sich die Seite selbst neu; fällt das genau in die Frage, noch einmal fragen
const skript = () => lesen().catch(async () => { await s.waitForSelector('.pruefmodus'); return lesen() })

await s.goto(url)
await s.waitForSelector('.pruefmodus')
await s.fill('.pruef-name input', 'Test')
for (const teil of ['Similar words', 'Sentences', 'Words']) {
  await s.click(`.vk-gruppe:has(h2:text-is("${teil}")) .set-zeile`)
  for (let i = 0; i < 12; i++) {
    await s.click(['.u-gut', '.u-unsicher', '.u-falsch'][i % 3])
    if (i % 3 === 2) { await s.fill('.lektion-fuss .eingabe', `Fassung ${i}`); await s.click('.lektion-fuss .haupt') }
  }
  await s.click('.schliessen')
}
await s.evaluate(() => navigator.serviceWorker.ready.then(() => 1))
await s.reload()
await s.waitForSelector('.pruefmodus')
const [vorher, vorZahlen, vorSkript] = [await roh(), await zahlen(), await skript()]
pruefe(Object.keys(JSON.parse(vorher).ergebnisse).length === 36, `Vorbereitung: ${Object.keys(JSON.parse(vorher).ergebnisse).length} Antworten`)

ordner = neu
// Sie macht die Seite wie immer auf; irgendwann in den ersten Sekunden wechselt die Fassung
for (let i = 0; i < 12 && (await skript()) === vorSkript; i++) { await s.reload(); await s.waitForSelector('.pruefmodus'); await s.waitForTimeout(2500) }
pruefe((await skript()) !== vorSkript, 'Die neue Fassung kommt nicht an')
pruefe((await roh()) === vorher, 'Gespeicherte Antworten haben sich geändert')
const nachZahlen = await zahlen()
for (const [g, z] of Object.entries(vorZahlen)) pruefe(JSON.stringify(nachZahlen[g]) === JSON.stringify(z), `${g}: ${z} → ${nachZahlen[g]}`)
pruefe(/36 answers/.test(await s.textContent('.pruef-regeln')), 'Nicht verschickte Antworten werden nicht mehr gezählt')

// Offline weitermachen
await k.setOffline(true)
await s.reload()
await s.waitForSelector('.pruefmodus')
await s.click('.vk-gruppe:has(h2:text-is("Words")) .set-zeile')
await s.click('.u-gut')
await s.click('.schliessen')
const nachher = JSON.parse(await roh())
pruefe(Object.keys(nachher.ergebnisse).length === 37 && Object.entries(JSON.parse(vorher).ergebnisse).every(([id, b]) => JSON.stringify(nachher.ergebnisse[id]) === JSON.stringify(b)), 'Offline geht etwas verloren')
console.log(schlecht ? `✗ ${schlecht} Fehler` : '✓ Prüfseite: 36 Antworten unverändert nach dem Update, offline geht es weiter')
await browser.close()
server.close()
process.exit(schlecht ? 1 : 0)
