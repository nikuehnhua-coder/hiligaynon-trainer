// Bilder mitten aus der Fahrt nach einem Wisch: Liegen alle Ebenen beieinander, fehlt irgendwo etwas?
//   node tests/szene/wischfilm.mjs <Ordner> [linie] [halt]      DIST=<Ordner>. Safari und Chrome nebeneinander, rund 25 s
import { mkdirSync } from 'node:fs'
import { chromium, devices, webkit } from '../stumm.mjs'
import { server } from '../ablauf/gemeinsam.mjs'
const [ordner, linie = 4, halt = 1] = process.argv.slice(2)
mkdirSync(ordner, { recursive: true })
const sv = await server(4199)
await Promise.all([['webkit', webkit], ['chromium', chromium]].map(async ([name, art]) => {
  const b = await art.launch()
  const k = await b.newContext({ ...devices['iPhone 14'], viewport: { width: 390, height: 844 }, locale: 'de-DE', serviceWorkers: 'block' })
  await k.route(/dexie\.cloud/, (r) => r.abort())
  const s = await k.newPage()
  s.on('pageerror', (e) => console.log('FEHLER', name, e.message))
  await s.goto(sv.url)
  await s.waitForSelector('.neu-laden.weg', { state: 'attached' })
  await s.evaluate((n) => document.querySelector(`.linien-chip:nth-child(${n})`).click(), linie)
  await s.waitForTimeout(3500)
  for (let i = 1; i < halt; i++) { await s.evaluate(() => document.querySelector('.halt-blaettern button:last-child').click()); await s.waitForTimeout(1900) }
  const teil = { clip: { x: 0, y: 0, width: 390, height: 420 } }
  await s.screenshot({ path: `${ordner}/${name}-0.png`, ...teil })
  for (const [i, warten] of [90, 220, 420].entries()) {
    await s.evaluate(async (warten) => {
      const el = document.elementFromPoint(330, 240)
      const t0 = performance.now()
      const los = (art, x) => (el.isConnected ? el : document.elementFromPoint(x, 240)).dispatchEvent(new PointerEvent(art, { bubbles: true, cancelable: true, isPrimary: true, pointerId: 7, pointerType: 'touch', button: 0, clientX: x, clientY: 240 }))
      los('pointerdown', 330)
      for (let j = 1; j <= 6; j++) { await new Promise((f) => setTimeout(f, 16)); los('pointermove', 330 - 25 * j) }
      los('pointerup', 180)
      window.seit = t0
      await new Promise((f) => setTimeout(f, warten))
      // Anhalten, damit das Bild genau diesen Augenblick zeigt
      window.stehen = document.querySelector('.neu-rahmen').getAnimations({ subtree: true }).filter((a) => a.constructor.name === 'Animation')
      window.stehen.forEach((a) => a.pause())
    }, warten)
    await s.screenshot({ path: `${ordner}/${name}-${i + 1}.png`, ...teil })
    await s.waitForTimeout(1500)
    console.log(name, warten, await s.evaluate(() => [window.stehen.length, document.querySelector('.st-szene').dataset.ziel, document.querySelector('.halt-kicker').textContent].join(' | ')))
  }
  await b.close()
}))
sv.stopp()
