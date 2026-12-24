// Desktop-Startseite: Szene, Fahrplan und Startknopf müssen ab 1200 x 580 ohne Scrollen frei über der Tab-Leiste stehen
// (Testserver muss laufen): node tests/szene/start.mjs [bilderordner]
import { chromium, webkit } from '../stumm.mjs'

const BASIS = process.env.URL_SZENE ?? 'http://localhost:5173'
const GROESSEN = [[1200, 580], [1208, 600], [1280, 640], [1280, 800], [1440, 820], [1920, 1080], [2560, 1300], [1000, 600]]
const fehler = []
await Promise.all([[webkit, 'Safari'], [chromium, 'Chrome']].map(async ([art, name]) => {
  const b = await art.launch()
  const s = await (await b.newContext({ locale: 'de-DE', serviceWorkers: 'block' })).newPage()
  await s.route(/dexie\.cloud/, (r) => r.abort())
  for (const [width, height] of GROESSEN) {
    await s.setViewportSize({ width, height })
    await s.goto(BASIS)
    await s.waitForSelector('.fp-halt .haupt')
    await s.waitForSelector('.neu-laden.weg', { state: 'attached' })
    const m = await s.evaluate(() => {
      const r = (q) => document.querySelector(q).getBoundingClientRect()
      const [leiste, knopf, szene, reihe] = [r('.tabs'), r('.fp-halt .haupt'), r('.buehne'), r('.fp-reihe')]
      return { szene: Math.round(szene.height), luft: Math.round(leiste.top - reihe.bottom), frei: !!document.elementFromPoint(knopf.left + knopf.width / 2, knopf.bottom - 3)?.closest('.haupt'), scroll: document.documentElement.scrollHeight - innerHeight }
    })
    const ort = `${name} ${width}x${height}`
    if (!m.frei || m.luft < 0) fehler.push(`${ort}: Startkarte liegt hinter der Tab-Leiste (${m.luft} px)`)
    if (m.scroll > 0) fehler.push(`${ort}: Seite muss gescrollt werden (${m.scroll} px)`)
    if (m.szene < 250) fehler.push(`${ort}: Szene nur ${m.szene} px hoch`)
    if (process.argv[2]) await s.screenshot({ path: `${process.argv[2]}/start-${name}-${width}x${height}.png` })
  }
  await b.close()
}))
fehler.forEach((f) => console.log(f))
console.log(fehler.length ? `${fehler.length} Fehler` : `Startseite in ${GROESSEN.length} Größen in Ordnung`)
process.exitCode = fehler.length ? 1 : 0
