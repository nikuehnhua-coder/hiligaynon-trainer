// Straßenende: Reißt der Rand auf, oder rutscht die Straße zu weit hinaus (mehr als 160 Punkte), wenn man dort kräftig weiter wischt?
//   node tests/szene/strassenende.mjs      DIST=<Ordner>, BREMSE=4. Chromium, rund 25 s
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

await s.evaluate(() => {
  window.leer = []
  const f = () => {
    for (const w of ['mitte', 'strand', 'hinterhaeuser', 'himmel']) {
      const l = [...document.querySelectorAll(`.linien-bild:not(.alt) .neu-e-${w} [data-naht]`)].map((e) => e.getBoundingClientRect()).filter((r) => r.right > 0 && r.left < innerWidth)
      const [von, bis] = [Math.min(...l.map((r) => r.left)), Math.max(...l.map((r) => r.right))]
      if (von > 2 || bis < innerWidth - 2) window.leer.push([w, Math.round(Math.max(von, innerWidth - bis))])
    }
    requestAnimationFrame(f)
  }
  requestAnimationFrame(f)
})
let fehler = 0
for (const [name, r] of [['Anfang', -1], ['Ende', 1]]) {
  for (let i = 0; i < 40 && await s.evaluate((n) => { const e = document.querySelector(`[aria-label="${n}"]`); if (!e || e.disabled) return false; e.click(); return true }, r > 0 ? 'Nächster Halt' : 'Voriger Halt'); i++) await s.waitForTimeout(350)
  await s.waitForTimeout(1500)
  for (const [art, weg, dauer, wie, pause] of [['ein kräftiger', 270, 70, 1, 0], ['fünf kräftige', 270, 70, 5, 60], ['fünf dicht', 200, 45, 5, 10]]) {
    await s.evaluate(() => { window.l = []; window.leer = [] })
    for (let i = 0; i < wie; i++) { await wisch(r, weg, dauer, 1); await s.waitForTimeout(pause) }
    await s.waitForTimeout(1300)
    const [weit, leer] = await s.evaluate((r) => { const k = window.l.map((x) => x[1]); const ruhe = k.at(-1); return [Math.round(Math.max(...k.map((x) => (x - ruhe) * r))), window.leer] }, r)
    const breit = Math.max(0, ...leer.map((x) => x[1]))
    console.log(`  ${name}, ${art}: ${weit} Punkte hinaus, leer in ${leer.length} Messungen${leer.length ? `, bis ${breit} Punkte (${[...new Set(leer.map((x) => x[0]))].join(', ')})` : ''}`)
    if (leer.length || weit > 160) fehler++
  }
}
await b.close()
sv.close()
console.log(fehler ? '✗ Der Rand hält nicht' : 'Straßenende in Ordnung')
process.exit(fehler ? 1 : 0)
