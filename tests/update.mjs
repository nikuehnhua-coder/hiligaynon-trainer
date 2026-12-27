// Echter Update-Test: Lernstand in der veröffentlichten Fassung, dann kommt auf derselben Adresse die neue. Karten, Protokolle, Serie, XP und
// Stempel müssen gleich bleiben, ohne Pause, nach 5 Tagen, nach 3 Wochen und an vier Stellen der alten Strecke (vor der neuen Aufteilung
// der Linien vom 25.12.2026). Aus dem alten Stempel „Zuhause“ dürfen zwei werden, sonst kommt nichts dazu. Danach offline: eine Lektion und zurück auf die Startseite.
//   node tests/update.mjs <Ordner mit altem dist> <Ordner mit neuem dist>     
//   Mit „a“ oder „b“ dahinter nur eine Hälfte; beide dürfen nebeneinander laufen (PORT verschieden setzen). Dauer je etwa eine Minute.
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { lernstand, lernstandBis } from './daten/lesen.mjs'
import { lektionLoesen, starten } from './ablauf/gemeinsam.mjs'
import { chromium } from './stumm.mjs'

const [, , alt, neu, teil] = process.argv
let ordner = alt
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' }
const server = createServer((a, r) => {
  const d = join(ordner, normalize(decodeURIComponent(a.url.split('?')[0])))
  const f = existsSync(d) && statSync(d).isDirectory() ? join(d, 'index.html') : d
  if (!existsSync(f)) return r.writeHead(404).end()
  r.writeHead(200, { 'content-type': TYP[extname(f)] ?? 'application/octet-stream', 'cache-control': 'no-cache' })
  createReadStream(f).pipe(r)
}).listen(Number(process.env.PORT ?? 4297))
const url = `http://localhost:${process.env.PORT ?? 4297}/`
const browser = await chromium.launch()
const lesen = (s) =>
  s.evaluate(async () => {
    const name = (await indexedDB.databases()).map((d) => d.name).find((n) => n.startsWith('hiligaynon-trainer'))
    const db = await new Promise((j) => (indexedDB.open(name).onsuccess = (e) => j(e.target.result)))
    const aus = { version: db.version }
    for (const t of ['karten', 'lernlog', 'lektionslog', 'einstellungen']) aus[t] = await new Promise((j) => (db.transaction(t).objectStore(t).getAll().onsuccess = (e) => j(e.target.result)))
    db.close()
    return aus
  })
/** Serie, XP, Wörter und Stempel, wie sie im Profil stehen */
const profil = async (s) => {
  await s.click('.tab:has-text("Profil")')
  const lies = () => s.evaluate(() => (document.querySelector('main')?.innerText ?? '').replace(/\s+/g, ' '))
  // Erst vergleichen, wenn alles nachgeladen ist (bei Last dauert das länger)
  let [t, gleich] = ['', 0]
  for (let i = 0; i < 40 && gleich < 4; i++) { await s.waitForTimeout(250); const jetzt = await lies(); gleich = jetzt === t && /WOCHENRÜCKBLICK/i.test(jetzt) ? gleich + 1 : 0; t = jetzt }
  await s.click('.tab:has-text("Lernen")')
  // Verglichen wird, was er sich erarbeitet hat; Orte, Liniennummern, Ton und die Zahl der Stempelfelder dürfen sich ändern
  return t.split(/STEMPELHEFT/i)[0].replace(/\d+ von \d+ Stempeln/, '')
    .replace(/\d+ von deinen \d+ Wörtern haben Ton (Ab 15 gibt|Üben kannst).*?„Hören“\. ?/, '') // neue Zeile seit dem Hör-Modus
}
/** Woran es weitergeht: Thema des Halts, an dem der Jeepney steht */
const thema = async (s) => {
  await s.waitForSelector('.halt-info:not(.unterwegs) .halt-titel', { timeout: 25000 }).catch(() => {})
  return s.evaluate(() => document.querySelector('.halt-info')?.innerText.replace(/\s+/g, ' ').slice(0, 160) ?? '')
}
/** Welche gebauten Dateien laufen (ihre Namen ändern sich mit jedem Bau) */
const skripte = (s) => s.evaluate(() => [...new Set(performance.getEntriesByType('resource').map((x) => x.name).filter((x) => /\/assets\/main-.*\.js/.test(x)))].join())
let schlecht = 0
const CAPIZ = JSON.parse(readFileSync(new URL('./daten/pfad-24-12.json', import.meta.url))).filter((h) => h.stufe === 4)[5].id
const auf = await Promise.all(
  [
    ...[0, 5, 21].map((p) => [p, () => lernstand(-p)]),
    ['mitten in Körper', () => lernstandBis('2-Körper-1', 1)], ['mitten in Zuhause', () => lernstandBis('2-Zuhause-1', 3)],
    ['Bacolod', () => lernstandBis('3-Gespräche-1')], ['Capiz', () => lernstandBis(CAPIZ, 1)],
  ].filter((_, i) => !teil || (teil === 'a' ? i < 4 : i >= 4)).map(async ([pause, stand]) => {
    const k = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'de-DE' })
    await k.route(/dexie\.cloud/, (r) => r.abort())
    const s = await k.newPage()
    const pruefe = (ok, text) => { if (!ok) { schlecht++; console.log(`✗ Pause ${pause}: ${text}`) } }
    s.on('pageerror', (e) => pruefe(false, `ABSTURZ ${e.message}`))
    await s.goto(url)
    await s.waitForSelector('.szene')
    await s.click('.tab:has-text("Profil")')
    await s.click('.zahnrad')
    await s.setInputFiles('input[type=file]', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(stand())) })
    await s.waitForSelector('.meldung')
    await s.evaluate(() => navigator.serviceWorker.ready.then(() => 1))
    await s.reload()
    await s.click('.tab:has-text("Lernen")') // seit dem 26.12. geht es nach dem Neuladen auf dem letzten Tab weiter
    await s.waitForSelector('.szene')
    await s.waitForTimeout(800)
    return { pause, k, s, pruefe, vorher: await lesen(s), text: await profil(s), halt: await thema(s), skript: await skripte(s) }
  }),
)
ordner = neu
await Promise.all(
  auf.map(async ({ pause, k, s, pruefe, vorher, text, halt, skript }) => {
    let da = false
    for (let i = 0; i < 12 && !da; i++) {
      // Kommt die neue Fassung an, lädt die App sich selbst neu, auch mitten in einer Abfrage
      await s.reload().catch(() => {})
      await s.waitForSelector('.szene')
      await s.waitForTimeout(1500)
      const jetzt = await skripte(s).catch(() => '')
      da = !!jetzt && jetzt !== skript
    }
    await s.waitForTimeout(1500)
    await s.waitForSelector('.szene')
    pruefe(skript && da, 'Die neue Fassung kommt nicht an')
    const nachher = await lesen(s)
    pruefe(vorher.version === nachher.version, `Datenbank von Version ${vorher.version} auf ${nachher.version}`)
    for (const t of ['karten', 'lernlog', 'lektionslog', 'einstellungen']) {
      if (t === 'einstellungen') {
        const wert = (l, k) => l.find((x) => x.schluessel === k)?.wert
        const [a, b] = [vorher, nachher].map((q) => wert(q[t], 'stempel') ?? [])
        const mehr = b.filter((x) => !a.includes(x))
        pruefe(a.every((x) => b.includes(x)) && mehr.every((x) => x === '2-Zuhause-2' && a.includes('2-Zuhause-1')), `Stempel anders: ${a.length} → ${b.length}, neu ${mehr}`)
        vorher[t] = vorher[t].filter((x) => x.schluessel !== 'stempel')
        nachher[t] = nachher[t].filter((x) => x.schluessel !== 'stempel')
      }
      const jetzt = new Set(nachher[t].map((x) => JSON.stringify(x)))
      const fehlt = vorher[t].filter((x) => !jetzt.has(JSON.stringify(x)))
      pruefe(!fehlt.length && nachher[t].length === vorher[t].length, `${t}: ${fehlt.length} verändert, ${vorher[t].length} → ${nachher[t].length}`)
    }
    // Offline-Speicher: nichts mehr von der alten Fassung, auch keine Aufnahmen
    const reste = await s.evaluate(async () => (await Promise.all((await caches.keys()).map(async (n) => (await (await caches.open(n)).keys()).map((r) => new URL(r.url).pathname)))).flat())
    const fremd = reste.filter((p) => !existsSync(join(neu, p === '/' ? 'index.html' : decodeURIComponent(p))))
    pruefe(reste.length > 5 && !fremd.length, `Im Offline-Speicher liegt noch Altes: ${fremd.slice(0, 3)} (${fremd.length} von ${reste.length})`)
    const danach = await profil(s)
    pruefe(danach === text, `Profil anders:\n  ${text.slice(0, 300)}\n  ${danach.slice(0, 300)}`)

    const jetzt = await thema(s)
    console.log(`${pause}:\n  vorher  ${halt}\n  nachher ${jetzt}`)

    await k.setOffline(true)
    await s.reload()
    await s.waitForSelector('.neu-laden.weg', { state: 'attached' })
    await s.waitForTimeout(1500)
    const wagen = () => s.$$eval('.st-wagen', (l) => new Set(l.map((e) => e.dataset.stau)).size)
    const vor = await wagen()
    await s.mouse.click(200, 660) // überspringt die Kamerafahrt
    await s.waitForTimeout(600)
    if (await s.$('.blatt')) await s.keyboard.press('Escape')
    await s.reload()
    await s.waitForSelector('.neu-laden.weg', { state: 'attached' })
    await starten(s, 'Multiple Choice')
    await lektionLoesen(s)
    await s.click('.abschluss .haupt')
    await s.waitForSelector('.neu-laden.weg', { state: 'attached' })
    await s.waitForSelector('.halt-info:not(.unterwegs) .haupt:enabled', { timeout: 25000 })
    const ende = await lesen(s)
    pruefe(ende.lektionslog.length === vorher.lektionslog.length + 1, 'Offline-Lektion wurde nicht gespeichert')
    console.log(`Pause ${pause}: ${vorher.karten.length} Karten, ${vorher.lernlog.length} Antworten, ${vorher.lektionslog.length} Lektionen gleich; offline ${vor} Fahrzeuge vor der Lektion, ${await wagen()} danach`)
    await k.close()
  }),
).catch(async (e) => {
  schlecht++
  console.log('✗', e.message.split('\n').slice(0, 4).join(' '))
  // Was war zu sehen? Hängt die App oder war nur der Rechner überlastet?
  for (const { pause, s } of auf) {
    if (s.isClosed()) continue
    await s.screenshot({ path: `tests/ablauf/bilder/update-${pause}.png` }).catch(() => {})
    console.log(`  Pause ${pause}: Bild tests/ablauf/bilder/update-${pause}.png,`, await s.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 160)).catch(() => 'Seite antwortet nicht'))
  }
})
await browser.close()
server.closeAllConnections()
server.close()
console.log(schlecht ? `${schlecht} Fehler` : '✓ Update ohne Verlust')
process.exitCode = schlecht ? 1 : 0
