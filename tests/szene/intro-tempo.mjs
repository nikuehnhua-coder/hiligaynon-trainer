// Läuft das Intro samt Übergang flüssig? Gebaute App (vorher npm run build), Prozessor gebremst: node tests/szene/intro-tempo.mjs [1 4 6]
// Misst die Bilder des Zeichners (eigener Arbeiter), lange Blockaden der App und die Dauer der Abschnitte. Ganz allein laufen lassen.
import { chromium } from '../stumm.mjs'
import { server } from '../ablauf/gemeinsam.mjs'

const stufen = process.argv.length > 2 ? process.argv.slice(2).map(Number) : [1, 4, 6]
const s = await server(4189)
const br = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu'] })
for (const bremse of stufen) {
  const k = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, mitIntro: true, serviceWorkers: 'block' })
  await k.route(/dexie\.cloud/, (r) => r.abort())
  await k.addInitScript(() => {
    const m = (window.mess = { marken: {}, bloecke: [], bilder: [], arbeiter: [] })
    new PerformanceObserver((l) => l.getEntries().forEach((e) => m.bloecke.push([e.startTime, e.duration]))).observe({ type: 'longtask', buffered: true })
    const W = window.Worker
    window.Worker = class extends W {
      constructor(...a) {
        super(...a)
        this.addEventListener('message', (e) => (m.marken[e.data] ??= performance.now()))
      }
    }
    let vor = 0
    const z = (t) => { if (vor) m.bilder.push([t, t - vor]); vor = t; requestAnimationFrame(z) }
    requestAnimationFrame(z)
  })
  const seite = await k.newPage()
  const cdp = await k.newCDPSession(seite)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: bremse })
  const arbeiter = new Promise((f) => seite.once('worker', f))
  await seite.goto(s.url, { waitUntil: 'commit' })
  const w = await arbeiter
  await w.evaluate(() => { self.takt = []; let v = 0; const z = (t) => { if (v) self.takt.push([performance.timeOrigin + t, t - v]); v = t; requestAnimationFrame(z) }; requestAnimationFrame(z) })
  await seite.waitForSelector('#intro.oeffnet', { state: 'attached', timeout: 30000 })
  await seite.waitForTimeout(500)
  const takt = await w.evaluate(() => self.takt).catch(() => [])
  await seite.waitForSelector('#intro', { state: 'detached' })
  const m = await seite.evaluate(() => ({ ...window.mess, null: performance.timeOrigin, dateien: performance.getEntriesByType('resource').map((e) => [e.name.split('/').pop().slice(0, 24), e.startTime, e.responseEnd]) }))
  const auf = m.marken.oeffnet
  const sicht = (l) => { const d = l.map((x) => x[1]).sort((a, b) => a - b); return d.length ? `${d.length} Bilder, Mitte ${d[d.length >> 1].toFixed(0)} ms, längstes ${d.at(-1).toFixed(0)} ms, über 34 ms: ${d.filter((x) => x > 34).length}` : 'keine' }
  console.log(`— Bremse ${bremse}×: Sonne ab ${m.marken.da?.toFixed(0)} ms, Name ${m.marken.name?.toFixed(0)}, bereit ${m.marken.ende?.toFixed(0)}, Übergang ${auf?.toFixed(0)}, fertig ${m.marken.zu?.toFixed(0)}`)
  // Jedes zu lange Bild: wann, wie lange, und was die App in dem Moment tat
  const stocken = takt.map(([t, d]) => [t - m.null, d]).filter(([t, d]) => d > 25 && t < m.marken.zu)
  for (const [t, d] of stocken.slice(0, 12)) {
    const dabei = m.bloecke.filter(([ab, l]) => ab < t && ab + l > t - d).map(([ab, l]) => `${Math.round(ab)}+${Math.round(l)}`)
    const geladen = m.dateien.filter(([, , e]) => e > t - d - 120 && e < t + 10).map(([n]) => n)
    console.log(`    Bild bei ${Math.round(t)} ms (Zeit im Intro ${((t - m.marken.da) / 1000).toFixed(2)} s) dauert ${Math.round(d)} ms; App: ${dabei.join(', ') || 'frei'}; gerade geladen: ${geladen.join(', ') || 'nichts'}`)
  }
  console.log(`  Zeichner bis Übergang: ${sicht(takt.filter((x) => x[0] - m.null < auf))}`)
  console.log(`  Zeichner im Übergang:  ${sicht(takt.filter((x) => x[0] - m.null >= auf))}`)
  console.log(`  App im Übergang:       ${sicht(m.bilder.filter((x) => x[0] >= auf && x[0] <= m.marken.zu))}; Blockaden ${m.bloecke.filter((b) => b[0] + b[1] > auf && b[0] < m.marken.zu).map((b) => Math.round(b[1])).join(', ') || 'keine'}`)
  await k.close()
}
await br.close()
s.stopp()
