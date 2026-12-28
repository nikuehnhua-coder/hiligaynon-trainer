// Feste Obergrenzen, damit spätere Zeichnungen die App nicht wieder langsam machen. Läuft allein, rund eine Minute, nur Chromium.
// Reißt eine Grenze: nicht die Zahl erhöhen, sondern die Ursache suchen (tests/leistung.mjs mit SPUR=20 zeigt, wofür die Zeit draufgeht).
import { Worker } from 'node:worker_threads'
import { chromium, devices } from '../stumm.mjs'
import { server } from './gemeinsam.mjs'

const GRENZEN = {
  'Elemente einer ruhenden Linie': 26_000, // gemessen am 26.12.: rund 13.400
  'neu berechnete Elemente, wenn eins dazukommt': 400, // 8 bis 24; über 10.000 heißt: eine CSS-Regel (oft :has oder *) trifft die ganze Seite
  'selbst laufende Bewegungen in Zeichnungen': 0, // alles Endlose in einem SVG gehört in den Takt (strasse/neu/puls.ts)
  'Neuaufbauten je Sekunde in Ruhe': 30, // rund 24; früher 60
  'Rechenzeit in Ruhe (% des Hauptfadens)': 12, // rund 4
  'Bewegungen, obwohl ein Blatt offen ist': 0,
  'Knoten im Speicher beim Linienwechsel': 130_000, // 105.000 bis 120.000; früher 445.000, bei 100 Wechseln bis 947.000
  'Knoten danach, verglichen mit vorher': 1.6,
  'Bilder über 60 ms beim Wischen, vierfach gebremst': 12, // 0 bis 2
}
const s = await server(4195)
const b = await chromium.launch()
const k = await b.newContext({ ...devices['iPhone 14'], viewport: { width: 390, height: 844 }, locale: 'de-DE', serviceWorkers: 'block' })
await k.route(/dexie\.cloud/, (r) => r.abort())
// Immer elf Uhr: Tags bewegt sich am meisten
await k.addInitScript(() => {
  const alt = Date.prototype.getHours
  // oxlint-disable-next-line no-extend-native -- nur in der Testseite
  Date.prototype.getHours = function () { return Math.abs(this - Date.now()) < 5000 ? 11 : alt.call(this) }
})
const seite = await k.newPage()
const c = await k.newCDPSession(seite)
await c.send('Performance.enable')
const zahl = async (n) => (await c.send('Performance.getMetrics')).metrics.find((m) => m.name === n).value
const pause = (ms) => new Promise((f) => setTimeout(f, ms))
let schlecht = 0
const messwert = (name, wert) => {
  const gut = wert <= GRENZEN[name]
  if (!gut) schlecht++
  console.log(`${gut ? ' ' : '✗'} grenzen: ${name}: ${Math.round(wert * 10) / 10} (höchstens ${GRENZEN[name]})`)
}
/** Zeichnet auf, was der Browser während `f` tut */
const spur = async (f) => {
  const l = []
  const h = ({ value }) => l.push(...value)
  c.on('Tracing.dataCollected', h)
  await c.send('Tracing.start', { transferMode: 'ReportEvents', categories: 'devtools.timeline' })
  await f()
  const fertig = new Promise((r) => c.once('Tracing.tracingComplete', r))
  await c.send('Tracing.end')
  await fertig
  c.off('Tracing.dataCollected', h)
  return l
}
const linie = (n) => seite.evaluate((i) => document.querySelector(`.linien-chip:nth-child(${i})`).click(), n)
const steht = () => seite.waitForFunction(() => document.querySelectorAll('.linien-bild').length === 1 && document.querySelector('.linien-bild .neu-laden.weg'), null, { timeout: 20_000 })

try {
  await seite.goto(s.url)
  await steht()
  const linien = await seite.$$eval('.linien-chip', (l) => l.length)
  let meiste = 0
  for (let i = linien; i >= 1; i--) {
    await linie(i)
    await pause(600)
    await steht()
    await pause(2600)
    meiste = Math.max(meiste, await seite.evaluate(() => document.querySelectorAll('*').length))
  }
  messwert('Elemente einer ruhenden Linie', meiste)
  await linie(4)
  await pause(5000)

  const einfuegen = await spur(() => seite.evaluate(() => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    document.querySelector('.neu-zelle g').append(g)
    void getComputedStyle(g).fill
  }))
  // Einträge am Rand der Aufzeichnung kommen manchmal ohne Zahl. Hat keiner eine, ist die Messung ungültig und bleibt rot
  const neuBerechnet = einfuegen.filter((e) => e.name === 'UpdateLayoutTree').map((e) => e.args.elementCount).filter(Number.isFinite)
  messwert('neu berechnete Elemente, wenn eins dazukommt', neuBerechnet.length ? Math.max(...neuBerechnet) : NaN)
  const laufend = await seite.evaluate(() => document.getAnimations().filter((a) => a.effect?.target?.ownerSVGElement && a.playState === 'running' && a.effect.getTiming().iterations === Infinity && !/^(st-hopp|st-winkt|neu-rad)$/.test(a.animationName)).map((a) => a.animationName))
  messwert('selbst laufende Bewegungen in Zeichnungen', laufend.length)
  if (laufend.length) console.log(`    ${[...new Set(laufend)].join(', ')}`)
  // Ein Rechenkern hat dabei immer zu tun, wie in leistung.mjs: Sonst taktet der Mac herunter, und dieselbe Arbeit sieht viermal so teuer aus
  const heizer = new Worker('for (;;);', { eval: true })
  await pause(1500)
  const vorher = await zahl('TaskDuration')
  const ruhe = await spur(() => pause(6000))
  messwert('Neuaufbauten je Sekunde in Ruhe', ruhe.filter((e) => e.name === 'Layerize').length / 6)
  messwert('Rechenzeit in Ruhe (% des Hauptfadens)', ((await zahl('TaskDuration')) - vorher) / 6 * 100)
  await heizer.terminate()

  await seite.evaluate(() => document.querySelector('.halt-info .haupt').click())
  await seite.waitForSelector('.blatt')
  await pause(700)
  messwert('Bewegungen, obwohl ein Blatt offen ist', await seite.evaluate(() => [...document.querySelectorAll('.neu-rahmen *')].flatMap((e) => e.getAnimations()).filter((a) => a.playState === 'running').length))
  await seite.keyboard.press('Escape')
  await seite.waitForSelector('.blatt', { state: 'detached' })

  await c.send('HeapProfiler.collectGarbage')
  const anfang = await zahl('Nodes')
  let hoechste = 0
  for (let i = 0; i < 40; i++) {
    await linie([2, 1, 6, 3, 5, 4][i % 6])
    await pause([60, 140, 90, 260][i % 4])
    hoechste = Math.max(hoechste, await zahl('Nodes'))
  }
  messwert('Knoten im Speicher beim Linienwechsel', hoechste)
  await linie(4)
  await steht()
  await pause(4000)
  await c.send('HeapProfiler.collectGarbage')
  messwert('Knoten danach, verglichen mit vorher', (await zahl('Nodes')) / anfang)

  await c.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await seite.evaluate(() => {
    window.bilder = []
    let vor = 0
    const f = (t) => { if (vor) window.bilder.push(t - vor); vor = t; requestAnimationFrame(f) }
    requestAnimationFrame(f)
  })
  const punkt = (type, x) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: 260 }] })
  for (let i = 0; i < 24; i++) {
    const r = Math.floor(i / 6) % 2 ? -1 : 1
    const x0 = r > 0 ? 330 : 60
    await punkt('touchStart', x0)
    for (let j = 1; j <= 5; j++) { await punkt('touchMove', x0 - r * 34 * j); await pause(14) }
    await punkt('touchEnd', 0)
    await pause(330)
  }
  messwert('Bilder über 60 ms beim Wischen, vierfach gebremst', await seite.evaluate(() => window.bilder.filter((d) => d > 60).length))
} catch (e) {
  schlecht++
  console.log(`✗ grenzen: ${e.message.split('\n').slice(0, 2).join(' ')}`)
}
await b.close()
s.stopp()
if (!schlecht) console.log('✓ grenzen eingehalten')
process.exitCode = schlecht ? 1 : 0
