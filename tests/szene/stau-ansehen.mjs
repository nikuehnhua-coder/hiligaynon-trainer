// „Stau ansehen“ und zurück, viermal gebremster Prozessor: längstes Bild, wie lange die Szene leer ist, wann sich nach dem Tippen etwas tut.
//   node tests/szene/stau-ansehen.mjs      RUNDEN=10 (sonst 4), DIST=<Ordner>, BREMSE=1, ZEIGEN=1. iPhone-Größe, Chromium, allein laufen lassen, je Runde rund 12 s
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { lernstand } from '../daten/lesen.mjs'
import { chromium, devices } from '../stumm.mjs'

const DIST = process.env.DIST ?? 'dist'
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' }
const sv = createServer((q, a) => {
  let p = join(DIST, decodeURIComponent(new URL(q.url, 'http://x').pathname))
  if (!existsSync(p) || statSync(p).isDirectory()) p = join(DIST, 'index.html')
  a.writeHead(200, { 'content-type': TYP[extname(p)] ?? 'application/octet-stream' })
  createReadStream(p).pipe(a)
})
await new Promise((f) => sv.listen(0, f))
const b = await chromium.launch(process.env.GPU ? { args: ['--use-angle=metal', '--enable-gpu'] } : {})
const k = await b.newContext({ ...devices['iPhone 14'], viewport: { width: 390, height: 844 }, locale: 'de-DE', serviceWorkers: 'block' })
await k.route(/dexie\.cloud/, (r) => r.abort())
const s = await k.newPage()
s.on('pageerror', (e) => { console.log('FEHLER', e.message); process.exitCode = 1 })
await s.goto(`http://localhost:${sv.address().port}/`)
await s.click('.tab:has-text("Profil")')
await s.click('.zahnrad')
await s.setInputFiles('input[type=file]', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(lernstand(-21))) })
await s.waitForSelector('.meldung')
await s.locator('.tab').first().click()
await s.reload()
await s.waitForSelector('.neu-laden.weg', { state: 'attached' })
await s.waitForSelector('.st-ansehen', { timeout: 30000 })
await s.waitForTimeout(4000)
await s.evaluate(() => {
  let vor = 0
  window.l = []
  const f = (t) => {
    const el = document.querySelector('.st-szene')
    const x = Number(document.querySelector('.neu-e-mitte')?.style.transform.match(/translate3d\((-?[\d.]+)/)?.[1])
    window.l.push([t - vor, el ? Number(getComputedStyle(el).opacity) : 0, x, t])
    vor = t
    requestAnimationFrame(f)
  }
  requestAnimationFrame(f)
})
const c = await k.newCDPSession(s)
await c.send('Emulation.setCPUThrottlingRate', { rate: Number(process.env.BREMSE ?? 4) })
const knopf = '.st-ansehen'
const zeile = (name, l) => {
  const d = l.slice(1).map((q) => q[0])
  if (process.env.ZEIGEN) console.log(name, l.map((q, i) => [q[0], q[1], i ? q[2] - l[i - 1][2] : 0, q[3] - l[0][3]]).filter((q, i) => i && q[0] > 55).map((q) => `bei ${q[3].toFixed(0)}: ${q[0].toFixed(0)} ms, sichtbar ${q[1].toFixed(2)}, bewegt ${q[2].toFixed(0)}`).join(' | '))
  const leer = l.reduce((n, q) => n + (q[1] < 0.05 ? q[0] : 0), 0)
  const start = l[0]?.[3]
  const regung = l.find((q) => q[1] < 0.98 || Math.abs(q[2] - l[0][2]) > 2)
  return { name, laengster: Math.max(...d), ueber50: d.filter((x) => x > 55).length, leer, regung: regung ? regung[3] - start : -1, sprung: Math.max(...l.slice(1).map((q, i) => (l[i][1] > 0.1 && q[1] > 0.1 ? Math.abs(q[2] - l[i][2]) : 0))) }
}
const alle = []
/** `wie`: ganz ansehen oder nach zwei Sekunden Fahrt antippen */
for (let i = 0; i < Number(process.env.RUNDEN ?? 4); i++) {
  const tippt = i % 2 === 1
  await s.evaluate(() => { window.l = [] })
  await s.locator(knopf).evaluate((e) => { const r = e.getBoundingClientRect(); window.wo = [r.x + r.width / 2, r.y + r.height / 2] })
  const [x, y] = await s.evaluate(() => window.wo)
  await s.touchscreen.tap(x, y)
  await s.waitForSelector('.st-unterwegs', { timeout: 15000 })
  await s.waitForFunction(() => document.querySelector('.st-kamera') && Number(getComputedStyle(document.querySelector('.st-szene')).opacity) > 0.99, null, { timeout: 15000 })
  await s.waitForTimeout(700)
  const hin = zeile('hin', await s.evaluate(() => window.l.splice(0)))
  if (tippt) { await s.waitForTimeout(1500); await s.evaluate(() => { window.l = [] }); await s.touchscreen.tap(195, 200) }
  await s.waitForSelector('.strassen-pfad:not(.st-unterwegs)', { timeout: 20000 })
  await s.waitForFunction(() => !document.querySelector('.st-kamera'), null, { timeout: 15000 })
  await s.waitForTimeout(2500)
  const zurueck = zeile(tippt ? 'zurück, angetippt' : 'Fahrt zurück', await s.evaluate(() => window.l.splice(0)))
  alle.push(hin, zurueck)
  if (process.env.ZEIGEN) for (const q of [hin, zurueck]) console.log(JSON.stringify(q))
}
for (const n of ['hin', 'Fahrt zurück', 'zurück, angetippt']) {
  const l = alle.filter((q) => q.name === n)
  const max = (f) => Math.round(Math.max(...l.map((q) => q[f])))
  console.log(`${n} (${l.length}×): längstes Bild ${max('laengster')} ms, über 50 ms je Weg höchstens ${max('ueber50')}, leer bis ${max('leer')} ms, erste Regung nach ${max('regung')} ms, größter Sprung ${max('sprung')} Punkte`)
}
await b.close()
sv.close()
