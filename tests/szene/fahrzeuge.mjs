// Sammelt in der echten App jede Fahrzeugart des Gegenverkehrs und legt sie auf einen Bogen: Alle müssen nach links schauen, denn sie fahren nach links.
//   node tests/szene/fahrzeuge.mjs <ziel.png> [Linien, z. B. 1s,2r für seltene Fahrzeuge]     (Dev-Server muss laufen, dauert höchstens eine Minute)
import { chromium } from '../stumm.mjs'

const basis = process.env.URL_APP ?? 'http://localhost:5173/'
const ARTEN = ['auto', 'kombi', 'van', 'pickup', 'laster', 'rohr', 'bus', 'eis', 'jeep', 'tri', 'motor', 'rad']
const browser = await chromium.launch()
const da = new Map()
const falsch = new Set()
const ende = Date.now() + 50_000
await Promise.all((process.argv[3] ?? '1,2,3,4,5,6').split(',').map(async (linie) => {
  const s = await (await browser.newContext({ viewport: { width: 1900, height: 700 }, locale: 'de-DE' })).newPage()
  // Seltene Wagen gezielt: Linie mit „s“ dahinter würfelt nur am Ende der Stadttabelle (Bus, Laster, Eiswagen), mit „r“ im Bereich des Rohrlasters
  const [art] = linie.match(/[sr]$/) ?? []
  if (art) await s.addInitScript((a) => { const echt = Math.random; Math.random = () => (a === 's' ? 0.885 + echt() * 0.114 : 0.7 + echt() * 0.09) }, art)
  await s.route(/dexie\.cloud/, (r) => r.abort())
  await s.goto(basis)
  await s.waitForSelector('.neu-laden.weg', { state: 'attached' })
  await s.click(`.fp-linie:nth-child(${parseInt(linie)})`)
  const lies = () => s.$$eval('.linien-bild:not(.alt) svg[data-art]', (l) => l.map((e) => ({ id: e.dataset.verkehr, art: e.dataset.art, x: e.getBoundingClientRect().left, bild: e.outerHTML })))
  let vor = new Map()
  while (Date.now() < ende && !ARTEN.every((a) => (da.get(a)?.length ?? 0) >= 2)) {
    const jetzt = await lies()
    for (const q of jetzt) {
      if (!ARTEN.includes(q.art)) continue
      const alt = vor.get(q.id)
      if (alt !== undefined && q.x > alt + 1) falsch.add(`${q.art} fährt nach rechts`)
      const l = da.get(q.art) ?? da.set(q.art, []).get(q.art)
      if (alt !== undefined && l.length < 2 && !l.some((p) => p.id === linie + q.id)) l.push({ id: linie + q.id, bild: q.bild })
    }
    vor = new Map(jetzt.map((q) => [q.id, q.x]))
    await s.waitForTimeout(700)
  }
}))
const b = await browser.newPage({ viewport: { width: 1200, height: 100 }, deviceScaleFactor: 2 })
await b.setContent(`<style>body{margin:8px;background:#dfe6e2;font:12px sans-serif;display:grid;grid-template-columns:repeat(6,1fr);gap:8px}svg{position:static!important;transform:none!important;animation:none!important;filter:none!important;display:block;max-width:180px;height:auto}</style>${ARTEN.flatMap((a) => (da.get(a) ?? [{ bild: 'nicht gesehen' }]).map((q) => `<div>${a}${q.bild}</div>`)).join('')}`)
await b.screenshot({ path: process.argv[2], fullPage: true })
await browser.close()
const fehlt = ARTEN.filter((a) => !da.has(a))
console.log(fehlt.length ? `nicht gesehen: ${fehlt}` : 'alle Arten gesehen', [...falsch].join(', '))
