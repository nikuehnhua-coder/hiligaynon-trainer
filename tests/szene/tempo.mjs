// Misst, wie flüssig die Szene läuft (Testserver muss laufen): node tests/szene/tempo.mjs [linie:halt …]
// iPhone-Größe mit 4-fach gebremstem Prozessor. Je Stelle: Fahrt zum nächsten Halt und danach 4 s Stand mit Wellen und Verkehr.
import { chromium } from '../stumm.mjs'

const BASIS = process.env.URL_SZENE ?? 'http://localhost:5173'
const orte = process.argv.slice(2).length ? process.argv.slice(2) : ['1:0', '2:7', '3:3', '4:12', '5:6', '6:3']
const b = await chromium.launch()
const p = (l, q) => l.sort((x, y) => x - y)[Math.floor(l.length * q)] ?? 0
// Nacheinander: Nebeneinander würden sich die Messungen gegenseitig stören
for (const o of orte) {
  const [linie, halt] = o.split(':').map(Number)
  const s = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 })
  const c = await s.context().newCDPSession(s)
  await c.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  const t0 = Date.now()
  await s.goto(`${BASIS}/strasse-prototyp/neu/?linie=${linie}&halt=${halt}&zeit=12`)
  await s.waitForSelector('.neu-laden.weg', { state: 'attached' })
  const laden = Date.now() - t0
  if (process.env.STIL) await s.addStyleTag({ content: process.env.STIL }) // zum Vergleichen, z. B. eine Bewegung abschalten
  await s.waitForTimeout(3000)
  const messen = (ms) => s.evaluate((ms) => new Promise((fertig) => {
    const l = []
    let [vor, start] = [0, 0]
    const f = (t) => { start ||= t; if (vor) l.push(t - vor); vor = t; if (t - start < ms) requestAnimationFrame(f); else fertig(l) }
    requestAnimationFrame(f)
  }), ms)
  const lauf = messen(4200)
  await s.click('button:has-text("Weiterfahren")')
  const fahrt = await lauf
  await s.waitForTimeout(1500)
  const stand = await messen(4000)
  const n = await s.evaluate(() => document.querySelectorAll('.neu-rahmen *').length)
  const zeile = (l) => `Mitte ${p(l, 0.5).toFixed(0)} ms, 95 % unter ${p(l, 0.95).toFixed(0)} ms, längster ${Math.max(...l).toFixed(0)} ms, ${l.filter((x) => x > 34).length} Hänger`
  console.log(`Linie ${linie} Halt ${halt}: ${n} Teile, geladen in ${laden} ms\n  Fahrt: ${zeile(fahrt)}\n  Stand: ${zeile(stand)}`)
  await s.close()
}
await b.close()
