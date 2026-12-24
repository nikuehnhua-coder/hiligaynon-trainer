// Bilder der Straßen-Szene zum Ansehen (Testserver muss laufen):
//   node tests/szene/foto.mjs <zielordner> <liste.json>
// liste: [{ name, linie, still, b, h, zeit?, zoom? (Browserzoom), scharf? (Pixeldichte), ohne? ['jeep','schild','vorn'], feld? [x, y, b, h] }]
import { mkdirSync, readFileSync } from 'node:fs'
import { chromium } from '../stumm.mjs'

const BASIS = process.env.URL_SZENE ?? 'http://localhost:5173'
const [ziel, liste] = process.argv.slice(2)
mkdirSync(ziel, { recursive: true })
const auftraege = liste.startsWith('[') ? JSON.parse(liste) : JSON.parse(readFileSync(liste, 'utf8'))
const VERSTECK = { jeep: '.neu-ebene.jeep,.neu-leben', schild: '.neu-szene-schild', vorn: '.neu-e-vorn' }
const br = await chromium.launch()
// Aufträge mit gleicher Größe teilen sich eine Seite: nur die Stelle wechseln, nicht neu laden
const gruppen = Map.groupBy(auftraege, (a) => [a.linie, a.b, a.h, a.zeit ?? 12, a.zoom ?? 1, a.scharf ?? 1].join('|'))
const reihen = [...gruppen.values()].flatMap((g) => Array.from({ length: Math.ceil(g.length / 10) }, (_, i) => g.slice(i * 10, i * 10 + 10)))
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let r = reihen.shift(); r; r = reihen.shift()) {
    const a0 = r[0]
    const z = a0.zoom ?? 1
    // Browserzoom: kleinere Fläche bei entsprechend höherer Pixeldichte, genau wie im echten Browser
    const s = await br.newPage({ viewport: { width: Math.round(a0.b / z), height: Math.round(a0.h / z) }, deviceScaleFactor: z * (a0.scharf ?? 1) })
    s.setDefaultTimeout(20000)
    // Fehler im Code: sofort aufhören statt auf ein Bild zu warten, das nie kommt
    s.on('pageerror', (e) => { console.log('FEHLER', e.message); process.exit(1) })
    await s.goto(`${BASIS}/strasse-prototyp/neu/?linie=${a0.linie}&still=${a0.still}&halt=${Math.floor(a0.still)}&zeit=${a0.zeit ?? 12}&nur=1`)
    await s.waitForSelector('.neu-laden.weg', { state: 'attached' })
    await s.addStyleTag({ content: '.neu-laden{display:none!important} *{animation-play-state:paused!important}' })
    const stil = await s.addStyleTag({ content: '/* */' })
    for (const a of r) {
      if (a.still !== a0.still || a !== a0) {
        await s.evaluate((i) => { document.querySelector('.neu-rahmen').dataset.alt = '1'; window.zeigeStill(i + 1e-7 * Math.random()) }, a.still)
        await s.waitForFunction(() => !document.querySelector('.neu-rahmen[data-alt]') && document.querySelector('.neu-laden.weg'))
      }
      await stil.evaluate((e, c) => { e.textContent = c }, (a.ohne ?? []).map((o) => `${VERSTECK[o] ?? o}{visibility:hidden!important}`).join(''))
      await s.waitForTimeout(120)
      await s.screenshot({ path: `${ziel}/${a.name}.png`, ...(a.feld ? { clip: { x: a.feld[0], y: a.feld[1], width: a.feld[2], height: a.feld[3] } } : {}) })
    }
    await s.close()
  }
}))
await br.close()
