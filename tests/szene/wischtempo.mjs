// Position und Tempo der Kamera je Bild beim Wischen: Läuft sie nach dem Loslassen weich weiter und lang aus, oder bleibt sie hängen und bricht ab?
//   node tests/szene/wischtempo.mjs      DIST=<Ordner>, BREMSE=4, ZEIGEN=1 (Tempo je Bild, F = Finger liegt). Chromium, allein laufen lassen, rund 45 s
// Vierfach gebremst kommt das Zeichnen bei fünf schnellen Wischen nicht nach: Dann wartet die Kamera kurz am Rand, das ist kein Fehler
import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'
import { chromium, devices } from '../stumm.mjs'

const DIST = process.env.DIST ?? 'dist'
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' }
const sv = createServer((q, a) => {
  let p = join(DIST, decodeURIComponent(new URL(q.url, 'http://x').pathname))
  if (!existsSync(p) || statSync(p).isDirectory()) p = join(DIST, 'index.html')
  a.writeHead(200, { 'content-type': TYP[extname(p)] ?? 'application/octet-stream' })
  createReadStream(p).pipe(a)
})
await new Promise((f) => sv.listen(0, f))
const b = await chromium.launch()
const k = await b.newContext({ ...devices['iPhone 14'], viewport: { width: 390, height: 844 }, locale: 'de-DE', serviceWorkers: 'block' })
await k.route(/dexie\.cloud/, (r) => r.abort())
const s = await k.newPage()
await s.addInitScript(() => {
  // Nach jedem Bildaufruf der Seite ablesen: Was im selben Bild zuletzt gestellt wurde, gilt
  const echt = window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame = (ruf) => echt((t) => {
    ruf(t)
    if (!window.liest) return
    const m = getComputedStyle(document.querySelector('.neu-e-mitte')).transform.match(/, (-?[\d.]+), -?[\d.]+\)$/)
    if (!m) return
    const [l, q] = [window.l, [t, -Number(m[1]), window.finger]]
    if (l.at(-1)?.[0] === t) l[l.length - 1] = q
    else l.push(q)
  })
})
await s.goto(`http://localhost:${sv.address().port}/`)
await s.waitForSelector('.neu-laden.weg', { state: 'attached' })
await s.evaluate(() => document.querySelector('.linien-chip:nth-child(4)').click())
await s.waitForTimeout(5000)
await s.evaluate(() => {
  window.l = []
  window.finger = false
  addEventListener('pointerdown', () => { window.finger = true }, true)
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { window.finger = false }, true)
  const f = () => requestAnimationFrame(f)
  window.liest = true
  requestAnimationFrame(f)
})
const c = await k.newCDPSession(s)
if (process.env.BREMSE) await c.send('Emulation.setCPUThrottlingRate', { rate: Number(process.env.BREMSE) })
const halt = () => s.textContent('.halt-info')
const uhr = () => performance.now()
/** Ein Wisch wie von einem Daumen, alle 8 ms eine Meldung, ohne auf die Seite zu warten: läuft an, bleibt schnell oder wird vor dem Loslassen etwas langsamer. `weg` in Punkten, `dauer` in ms */
const wisch = async (r, weg, dauer, auslauf = 0.8) => {
  const [x0, t0] = [r > 0 ? 340 : 50, uhr()]
  const punkt = (type, x) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: 260 }] })
  const form = (p) => { const tempo = (q) => Math.min(1, q / 0.25) * (q > 0.7 ? 1 - (1 - auslauf) * ((q - 0.7) / 0.3) : 1); let [i, g] = [0, 0]; for (let q = 0.005; q < 1; q += 0.01) { g += tempo(q); if (q < p) i += tempo(q) } return i / g }
  await punkt('touchStart', x0)
  for (let p = 0; p < 1;) { await new Promise((f) => setTimeout(f, 8)); p = Math.min(1, (uhr() - t0) / dauer); void punkt('touchMove', x0 - r * weg * form(p)) }
  await punkt('touchEnd')
}
/** Nach dem letzten Loslassen: wie lange sie rollt, wie schnell sie noch ist, kurz bevor sie steht, und ob sie unterwegs stehen bleibt (Tempo unter 0,05 weit vor dem Ziel) */
const werte = (l) => {
  const v = l.slice(1).map((q, i) => ({ t: q[0], x: q[1], v: Math.abs(q[1] - l[i][1]) / Math.max(1, q[0] - l[i][0]), finger: q[2] || l[i][2] }))
  const g = v.slice(v.findLastIndex((q) => q.finger) + 1)
  const ziel = l.at(-1)[1]
  const steht = g.findIndex((q) => Math.abs(q.x - ziel) < 0.5)
  const weg = g.slice(0, steht < 0 ? undefined : steht + 1)
  return { dauer: weg.length ? weg.at(-1).t - weg[0].t : 0, spitze: Math.max(0, ...weg.map((q) => q.v)), schluss: Math.max(0, ...weg.slice(-4, -1).map((q) => q.v)), haengt: weg.slice(1).filter((q) => q.v < 0.05 && Math.abs(q.x - ziel) > 12).length, g: v }
}
const reihen = [['einer, flott', 1, 150, 110, 700], ['einer, langsam', 1, 130, 260, 700], ['einer, sehr schnell', 1, 200, 80, 700], ['fünf schnelle', 5, 160, 110, 170], ['fünf sehr schnelle', 5, 190, 80, 90], ['fünf gemächliche', 5, 140, 200, 420]]
let schlecht = 0
for (const [name, wie, weg, dauer, pause] of reihen) for (const r of [1, -1]) {
  const vorher = Number((await halt()).match(/Halt (\d+)/i)[1])
  await s.evaluate(() => { window.l = [] })
  for (let i = 0; i < wie; i++) { await wisch(r, weg, dauer); if (i < wie - 1) await s.waitForTimeout(pause) }
  await s.waitForTimeout(1900)
  const e = werte(await s.evaluate(() => window.l))
  const jetzt = Number((await halt()).match(/Halt (\d+)/i)[1])
  const gut = e.dauer > 500 && e.schluss < 0.12 && e.haengt <= (process.env.BREMSE ? 6 : 1) && jetzt - vorher === r * wie
  if (!gut) schlecht++
  console.log(`${gut ? ' ' : '✗'} ${name} ${r > 0 ? '→' : '←'}: rollt ${Math.round(e.dauer)} ms, höchstens ${e.spitze.toFixed(2)}, kurz vor dem Stehen ${e.schluss.toFixed(2)} Punkte/ms, hängt ${e.haengt} Bilder, ${jetzt - vorher} Halte`)
  if (process.env.ZEIGEN) console.log(e.g.filter((q) => q.v > 0.01).map((q) => `${q.finger ? 'F' : ' '}${q.v.toFixed(2)}`).join(' '))
}
await b.close()
sv.close()
console.log(schlecht ? `✗ ${schlecht} auffällig` : 'Wischtempo in Ordnung')
process.exitCode = schlecht ? 1 : 0
