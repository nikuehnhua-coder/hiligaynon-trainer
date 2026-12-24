// Misst die Kamerafahrt am Stau, die normale Fahrt mit vollem Stau und den Stand (iPhone-Größe, 4-fach gebremst). Ganz allein laufen lassen.
// Vorher bauen: npx vite build --config strasse-prototyp/stau/vite.config.ts, dann Vorschau starten (launch.json „stau-test“).
// node tests/szene/stau-tempo.mjs [linie:halt …]; URL_STAU für eine andere Adresse
import { chromium } from '../stumm.mjs'

const BASIS = process.env.URL_STAU ?? 'http://localhost:4290'
const orte = process.argv.slice(2).length ? process.argv.slice(2) : ['1:0', '2:6']
const b = await chromium.launch()
const p = (l, q) => [...l].sort((x, y) => x - y)[Math.floor(l.length * q)] ?? 0
const zeile = (l) => `Mitte ${p(l, 0.5).toFixed(0)} ms, 95 % unter ${p(l, 0.95).toFixed(0)} ms, längster ${Math.max(...l).toFixed(0)} ms, ${l.filter((x) => x > 34).length} Hänger von ${l.length}`
for (const o of orte) {
  const [linie, halt] = o.split(':')
  const s = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 })
  s.on('pageerror', (e) => console.log('FEHLER', e.message))
  const c = await s.context().newCDPSession(s)
  await c.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  const messen = (ms) => s.evaluate((ms) => new Promise((fertig) => {
    const l = []
    let [vor, start] = [0, 0]
    const f = (t) => { start ||= t; if (vor) l.push(t - vor); vor = t; if (t - start < ms) requestAnimationFrame(f); else fertig(l) }
    requestAnimationFrame(f)
  }), ms)
  const laden = async (stunden) => {
    await s.goto(`${BASIS}/index.html?linie=${linie}&halt=${halt}&stunden=${stunden}&fassung=${process.env.FASSUNG ?? 'schwungvoll'}`)
    await s.waitForSelector('.st-reihe', { state: 'attached' })
    if (process.env.STIL) await s.addStyleTag({ content: process.env.STIL })
    await s.waitForTimeout(3500)
  }
  await laden(340)
  const stand = await messen(3000)
  const vorbereitung = await s.evaluate(async () => { const t = performance.now(); await stauGriff.current.vorbereiten(); return performance.now() - t })
  await s.waitForTimeout(1500)
  const teile = await s.evaluate(() => document.querySelectorAll('.neu-rahmen *').length)
  await s.evaluate(() => void stauGriff.current.fahrt(new URLSearchParams(location.search).get('fassung')))
  await s.waitForTimeout(1450)
  const kamera = await messen(3700)
  console.log(`${o}: ${teile} Teile, Vorbereitung ${vorbereitung.toFixed(0)} ms\n  Kamerafahrt: ${zeile(kamera)}\n  Stand mit Stau: ${zeile(stand)}`)
  for (const [name, st] of [['ohne Stau', 0], ['mit vollem Stau', 340]]) {
    await laden(st)
    // Nur die Fahrt selbst, ohne den Jubel davor
    await s.evaluate((st) => { const k = [...document.querySelectorAll('.tb-knoepfe button')].find((x) => x.textContent === 'Stopp geschafft'); k.click(); if (st) setTimeout(() => stauGriff.current.ueberspringen(), 400) }, st)
    await s.waitForTimeout(700)
    console.log(`  Fahrt zum nächsten Halt ${name}: ${zeile(await messen(4200))}`)
  }
  await s.close()
}
await b.close()
