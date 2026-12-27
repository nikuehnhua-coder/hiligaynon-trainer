// Wischen, während der Rechner stockt: Bilder fallen aus, und React kommt bis zu 1,5 s zu spät dran. Trotzdem darf nie eine leere Stelle zu sehen sein
//   node tests/szene/wischen-stockend.mjs [Saat …]      DIST=<Ordner>. Chromium, Desktop mit Trackpad, rund 70 s; die Saaten laufen gleichzeitig (sonst 5, 9 und 77)
import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'
import { chromium } from '../stumm.mjs'

const DIST = process.env.DIST ?? 'dist'
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' }
const sv = createServer((q, a) => {
  let p = join(DIST, decodeURIComponent(new URL(q.url, 'http://x').pathname))
  if (!existsSync(p) || statSync(p).isDirectory()) p = join(DIST, 'index.html')
  a.writeHead(200, { 'content-type': TYP[extname(p)] ?? 'application/octet-stream' })
  createReadStream(p).pipe(a)
})
await new Promise((f) => sv.listen(0, f))

const lauf = async (saat) => {
  const b = await chromium.launch()
  const k = await b.newContext({ viewport: { width: 1280, height: 800 }, locale: 'de-DE', serviceWorkers: 'block' })
  await k.route(/dexie\.cloud/, (r) => r.abort())
  const s = await k.newPage()
  await s.addInitScript(() => {
    const echt = window.requestAnimationFrame.bind(window)
    let [n, rufe, bildAb, reactAb] = [1, new Map(), 0, 0]
    window.stocke = (bild, react) => { bildAb = performance.now() + bild; reactAb = performance.now() + react }
    // React arbeitet über MessageChannel: verspätet zustellen
    const alt = Object.getOwnPropertyDescriptor(MessagePort.prototype, 'onmessage')
    Object.defineProperty(MessagePort.prototype, 'onmessage', { configurable: true, get() { return alt.get.call(this) }, set(f) { alt.set.call(this, (e) => { const w = reactAb - performance.now(); if (w > 0) setTimeout(() => f(e), w); else f(e) }) } })
    window.requestAnimationFrame = (f) => { rufe.set(++n, f); return n }
    window.cancelAnimationFrame = (i) => rufe.delete(i)
    const bild = (t) => {
      if (t >= bildAb) { const jetzt = rufe; rufe = new Map(); for (const f of jetzt.values()) f(t); window.nachBild?.(t) }
      echt(bild)
    }
    echt(bild)
  })
  await s.goto(`http://localhost:${sv.address().port}/`)
  await s.waitForSelector('.neu-laden.weg', { state: 'attached' })
  await s.waitForTimeout(4000)
  await s.evaluate((saat) => {
    const halt = () => document.querySelector('.fahrplan')?.textContent.match(/Halt (\d+)/)?.[1]
    Object.assign(window, { leer: [], halte: new Set() })
    window.nachBild = (t) => {
      window.halte.add(halt())
      const e = document.querySelector('.neu-e-mitte')
      const l = [...e.querySelectorAll('[data-naht]')].map((z) => z.getBoundingClientRect())
      const [von, bis] = [Math.min(...l.map((r) => r.left)), Math.max(...l.map((r) => r.right))]
      if (von > 2 || bis < innerWidth - 2) window.leer.push(`${Math.round(t)} ms, Halt ${halt()}, gezeichnet ${Math.round(von)} bis ${Math.round(bis)}`)
    }
    let z = saat
    const zufall = () => (z = (z * 16807) % 2147483647) / 2147483647
    const stocken = () => { window.stocke(zufall() < 0.5 ? 200 + zufall() * 700 : 0, zufall() < 0.8 ? 200 + zufall() * 1300 : 0); setTimeout(stocken, 500 + zufall() * 1500) }
    stocken()
  }, saat)
  const wisch = (r) => s.evaluate(async (r) => {
    const t0 = performance.now()
    let i = 0
    for (const d of [2, 9, 26, 60, 95, 120, 118, ...Array.from({ length: 26 }, (_, k) => Math.max(1, Math.round(105 * Math.exp(-k / 7))))]) {
      if (i % 2 === 0) await new Promise((f) => setTimeout(f, 16))
      document.querySelector('.st-szene').dispatchEvent(Object.defineProperty(new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaX: r * d }), 'timeStamp', { value: t0 + i++ * 8 }))
    }
  }, r)
  for (let n = 0; n < 3; n++) for (const r of [1, -1]) {
    for (let i = 0; i < 20; i++) { await wisch(r); await s.waitForTimeout([30, 90, 200][i % 3]) }
    await s.waitForTimeout(1500)
  }
  const [leer, halte] = await s.evaluate(() => [window.leer, window.halte.size])
  await b.close()
  console.log(`  Saat ${saat}: ${halte} Halte gesehen, ${leer.length} leere Bilder${leer.length ? `, zuerst: ${leer.slice(0, 3).join(' | ')}` : ''}`)
  return !leer.length && halte > 8
}
const saaten = process.argv.slice(2).map(Number)
const gut = await Promise.all((saaten.length ? saaten : [5, 9, 77]).map(lauf))
sv.close()
console.log(gut.every(Boolean) ? 'Keine leere Stelle' : '✗ Leere Stellen beim Wischen')
process.exit(gut.every(Boolean) ? 0 : 1)
