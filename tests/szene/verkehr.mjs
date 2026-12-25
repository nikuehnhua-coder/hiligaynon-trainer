// Prüft den Verkehr: Fahrzeuge tauchen nie im Bild auf oder verschwinden dort, fahren gleichmäßig weiter (auch während der
// Jeepney fährt und die Kamera schwenkt), und ihre Räder drehen sich passend zum Tempo.
// Aufruf bei laufendem Dev-Server: URL_SZENE=http://localhost:5173 node tests/szene/verkehr.mjs [bilderordner]
import { chromium } from '../stumm.mjs'

const basis = process.env.URL_SZENE ?? 'http://localhost:5173'
const ordner = process.argv[2]
const browser = await chromium.launch()
const fehler = []
const lauf = async (name, linie, halt, fenster) => {
  const seite = await browser.newPage({ viewport: fenster })
  seite.on('pageerror', (e) => fehler.push(`${name}: ${e.message}`))
  await seite.goto(`${basis}/strasse-prototyp/neu/?linie=${linie}&halt=${halt}&zeit=12`)
  await seite.waitForSelector('.neu-laden.weg', { state: 'attached' })
  await seite.evaluate(() => {
    const w = (window.verkehrMess = [])
    const nimm = () => {
      const anker = [...document.querySelectorAll('.neu-ebene')].find((e) => e.querySelector('[data-verkehr]'))
      const kam = anker ? new DOMMatrix(getComputedStyle(anker).transform).m41 : 0
      w.push({ t: Number(document.timeline.currentTime), kam, da: [...document.querySelectorAll('[data-verkehr]')].map((e) => { const r = e.getBoundingClientRect(); const rad = e.querySelector('.neu-rad'); const m = rad && getComputedStyle(rad).transform; const d = m && m !== 'none' ? new DOMMatrix(m) : null; return { id: e.dataset.verkehr, art: e.classList[2], l: r.left, r: r.right, welt: parseFloat(e.style.left) + new DOMMatrix(getComputedStyle(e).transform).m41, w: d ? Math.atan2(d.b, d.a) : null, radius: rad ? (rad.previousElementSibling?.previousElementSibling ? parseFloat(getComputedStyle(e).getPropertyValue('--rad')) : null) : null } }) })
      window.messId = setTimeout(nimm, 60)
    }
    nimm()
  })
  await seite.waitForTimeout(5000)
  await seite.click('button:has-text("Weiterfahren")')
  for (let i = 0; i < 4; i++) { await seite.waitForTimeout(1100); if (ordner) await seite.screenshot({ path: `${ordner}/verkehr-${name}-${i}.png` }) }
  await seite.waitForTimeout(5000)
  const w = await seite.evaluate(() => { clearTimeout(window.messId); return window.verkehrMess })
  await seite.close()
  const [arten, rad] = [new Set(), []]
  let laengster = 0
  const steht = new Map() // Stillstand in Sekunden; ein einzelner Messwert beim Start der Animation zählt nicht
  for (let i = 1; i < w.length; i++) {
    const [a, b] = [w[i - 1], w[i]]
    const dt = (b.t - a.t) / 1000 // Animationszeit: ein ruckelndes Bild ist kein Sprung
    const imBild = (q) => q.r > 4 && q.l < fenster.width - 4
    for (const q of b.da) {
      arten.add(q.art)
      const v = a.da.find((x) => x.id === q.id)
      if (!v) { if (i > 3 && imBild(q)) fehler.push(`${name}: ${q.art} taucht im Bild auf (x ${Math.round(q.l)}, ${(b.t / 1000).toFixed(1)} s)`); continue }
      if (Math.abs(q.welt - v.welt) > 170 * dt + 6) fehler.push(`${name}: ${q.art} springt um ${Math.round(q.welt - v.welt)} px`)
      const still = q.art !== 'v-vogel' && Math.abs(q.welt - v.welt) < 1 * dt ? (steht.get(q.id) ?? 0) + dt : 0
      steht.set(q.id, still)
      if (still > 0) laengster = Math.max(laengster, still)
      if (still > 0.3) fehler.push(`${name}: ${q.art} steht still (${still.toFixed(1)} s, x ${Math.round(q.l)})`)
      if (q.w !== null && v.w !== null && dt < 0.2) { const d = ((q.w - v.w) * 1 + 4 * Math.PI) % (2 * Math.PI); const soll = ((2 * Math.PI) / q.radius) * dt; rad.push(Math.abs(d - (soll % (2 * Math.PI)))) }
    }
    for (const v of a.da) if (!b.da.some((x) => x.id === v.id) && imBild(v)) fehler.push(`${name}: ${v.art} verschwindet im Bild (x ${Math.round(v.l)})`)
  }
  rad.sort((a, b) => a - b)
  if (rad.length && rad[Math.floor(rad.length / 2)] > 0.25) fehler.push(`${name}: Räder drehen nicht passend (${rad[Math.floor(rad.length / 2)].toFixed(2)})`)
  console.log(`${name}: ${w.length} Messungen, ${new Set(w.flatMap((x) => x.da.map((q) => q.id))).size} Teilnehmer (${[...arten].join(', ')}), längster Stillstand ${Math.round(laengster * 1000)} ms, Räder ${rad.length ? 'gemessen' : 'keine im Bild'}`)
}
await Promise.all([lauf('desktop-1', 1, 2, { width: 1280, height: 800 }), lauf('desktop-4', 4, 9, { width: 1280, height: 800 }), lauf('iphone-1', 1, 0, { width: 390, height: 844 }), lauf('iphone-5', 5, 5, { width: 390, height: 844 })])
await browser.close()
if (fehler.length) { console.log([...new Set(fehler)].slice(0, 30).join('\n')); process.exit(1) }
console.log('Verkehr in Ordnung')
