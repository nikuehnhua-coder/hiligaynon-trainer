// Führt die Messseite (…/?messen) einmal ganz durch: node tests/szene/messen.mjs [webkit|chromium] (gebaute App, rund 40 s). Bilder nach /tmp/messen-*.png
import { chromium, webkit } from '../stumm.mjs'
import { server } from '../ablauf/gemeinsam.mjs'

const art = process.argv[2] ?? 'webkit'
const s = await server(art === 'webkit' ? 4191 : 4192)
const b = await (art === 'webkit' ? webkit : chromium).launch()
const k = await b.newContext({ viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 }, deviceScaleFactor: 2, mitIntro: true, serviceWorkers: 'block', locale: 'de-DE' })
await k.route(/dexie\.cloud/, (r) => r.abort())
const p = await k.newPage()
const fehler = []
p.on('pageerror', (e) => fehler.push(e.message))
await p.goto(`${s.url}?messen`)
await p.getByText('Messung starten').waitFor({ timeout: 15000 })
await p.waitForFunction(() => !document.getElementById('intro'), null, { timeout: 15000 })
const stand = () => p.evaluate(async () => (await indexedDB.databases()).map((d) => d.name).sort().join())
const vorher = await stand()
await p.getByRole('radio', { name: 'etwas weicher' }).click()
await p.screenshot({ path: `/tmp/messen-${art}-1.png` })
await p.getByRole('radio', { name: 'wie früher' }).click()
await p.getByText('Messung starten').click()
const wisch = async (r) => {
  await p.mouse.move(195 + r * 120, 230)
  await p.mouse.down()
  for (let i = 1; i <= 8; i++) await p.mouse.move(195 + r * 120 - r * 28 * i, 230)
  await p.mouse.up()
}
for (const r of [1, 1, -1, 1, -1]) { await wisch(r); await p.waitForTimeout(1300) }
await p.getByText('fünfmal schnell').waitFor({ timeout: 6000 })
await p.screenshot({ path: `/tmp/messen-${art}-2.png` })
for (const r of [1, 1, -1, 1, -1]) { await wisch(r); await p.waitForTimeout(260) }
await p.getByText('Jetzt der Stau').waitFor({ timeout: 6000 })
await p.waitForTimeout(4500)
await p.screenshot({ path: `/tmp/messen-${art}-3.png` })
await p.getByText('Ergebnis kopieren').waitFor({ timeout: 45000 })
await p.screenshot({ path: `/tmp/messen-${art}-4.png` })
const text = await p.locator('.messtafel textarea').inputValue()
console.log(text)
await p.getByText('Ergebnis kopieren').click()
const gut = !fehler.length && !text.includes('nicht gemessen') && vorher === await stand() && !/@|\bhttps?:/.test(text)
console.log(await p.getByRole('button', { name: 'Kopiert' }).count() ? 'kopiert' : 'Kopieren ging hier nicht', fehler)
console.log(gut ? 'Messseite in Ordnung' : '✗ Messseite auffällig')
await b.close()
s.close?.()
process.exit(gut ? 0 : 1)
