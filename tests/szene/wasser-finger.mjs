// Leben Wasser und Boote weiter, wenn der Finger auf der Straße liegt? Springen sie danach nicht? Rund 25 s, stumm, Chromium
//   node tests/szene/wasser-finger.mjs      DIST=<Ordner>, LINIE=4
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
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
await s.goto(`http://localhost:${sv.address().port}/`)
await s.waitForSelector('.neu-laden.weg', { state: 'attached' })
await s.evaluate((n) => document.querySelector(`.linien-chip:nth-child(${n})`).click(), process.env.LINIE ?? 4)
await s.waitForTimeout(6500)
const da = await s.evaluate(() => {
  const w = [...document.querySelectorAll('canvas')].filter((e) => e.gemalt)
  // Zählt hier nicht: wer geht und umdreht (folgt seinem Weg, der immer weiterläuft) und Dampf (rückt nur alle halbe Sekunde weiter)
  const g = document.getAnimations().filter((a) => a.playState === 'paused' && !/^(st-(dreht|dreht-schimpf|rennt|tobt)|neu-dampf)$/.test(a.animationName) && a.effect?.target instanceof SVGElement)
  window.l = []
  window.teil = 'steht'
  const f = (t) => { window.l.push([window.teil, t, Math.max(...w.map((e) => e.gemalt())), g.map((a) => Number(a.currentTime))]); requestAnimationFrame(f) }
  requestAnimationFrame(f)
  return { wellen: w.length, gaeste: g.length }
})
const c = await k.newCDPSession(s)
const punkt = (type, x) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: 260 }] })
const teil = (n) => s.evaluate((n) => { window.teil = n }, n)
await s.waitForTimeout(1500)
await teil('zieht')
await punkt('touchStart', 330)
for (let i = 1; i <= 12; i++) { await new Promise((f) => setTimeout(f, 14)); void punkt('touchMove', 330 - i * 11) }
await teil('liegt')
await s.waitForTimeout(2500)
await teil('zittert')
for (let i = 0; i < 100; i++) { await new Promise((f) => setTimeout(f, 16)); void punkt('touchMove', 198 + (i % 2)) }
await teil('rollt')
await punkt('touchEnd')
await s.waitForTimeout(2500)
await teil('danach')
await s.waitForTimeout(1200)
const l = await s.evaluate(() => window.l)
await b.close()
sv.close()
let gut = da.wellen > 0
// Nur, was von Anfang an zu sehen war: Außerhalb des Bildes ruht jede Zeichnung und holt beim Hereinkommen auf
const anfang = l.filter((q) => q[0] === 'steht')
const zuSehen = anfang[0][3].map((x, j) => anfang.at(-1)[3][j] - x > 500)
for (const q of l) q[3] = q[3].filter((_, j) => zuSehen[j])
da.gaeste = zuSehen.filter(Boolean).length
console.log(`${da.wellen} Wasserflächen, ${da.gaeste} Bewegungen in Zeichnungen`)
/** Größter Schritt der Szenenzeit zwischen zwei Bildern gegen die vergangene Zeit */
let [sprungW, sprungG] = [0, 0]
for (let i = 1; i < l.length; i++) {
  sprungW = Math.max(sprungW, l[i][2] - l[i - 1][2])
  l[i][3].forEach((x, j) => { const d = x - l[i - 1][3][j]; if (d > sprungG) sprungG = d })
}
for (const n of ['steht', 'zieht', 'liegt', 'zittert', 'rollt', 'danach']) {
  const m = l.filter((q) => q[0] === n)
  if (m.length < 2) continue
  const dauer = (m.at(-1)[1] - m[0][1]) / 1000
  const erste = m.findIndex((q) => q[2] !== m[0][2])
  const gaeste = m[0][3].map((x, j) => m.at(-1)[3][j] - x)
  const lief = (m.at(-1)[2] - m[0][2]) / dauer
  console.log(`  ${n}: Wasser läuft zu ${Math.round(lief * 100)} %, Boote und Fahnen zu ${Math.round(Math.max(0, ...gaeste) / dauer / 10)} %, erste Regung nach ${erste < 0 ? '–' : Math.round(m[erste][1] - m[0][1])} ms`)
  if (n === 'liegt') gut &&= lief > 0.8 && m[erste][1] - m[0][1] < 330
  if (n === 'zittert') gut &&= lief > 0.8
}
gut &&= sprungW < 0.26 && sprungG < 300
console.log(`${gut ? 'In Ordnung' : '✗ auffällig'}: größter Schritt Wasser ${Math.round(sprungW * 1000)} ms, Boote ${Math.round(sprungG)} ms`)
process.exitCode = gut ? 0 : 1
