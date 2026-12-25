// Zeichnet beim Scrollen jedes Bild auf: Was ändert seine Größe, was verschiebt sich gegenüber der Seite? ANZAHL = Sekunden (Standard 8). Dabei mit dem Finger ziehen.
//   node tests/simulator/fern.mjs @tests/simulator/scrollmessen.js 30 8
const S = ANZAHL === 999 ? 8 : ANZAHL
const rolle = document.querySelector('.rolle') ?? document.scrollingElement
const wahl = ['.buehne', '.neu-rahmen', '.halt-info', '.linien-wahl', '.pfad-unten', '.tabs', '.app', '.neu-e-mitte .neu-zelle', '.jeep']
const lies = () => {
  const y = rolle === document.scrollingElement ? scrollY : rolle.scrollTop
  const o = { y: Math.round(y * 10) / 10, ih: innerHeight, vv: Math.round(visualViewport.height), vo: Math.round(visualViewport.offsetTop * 10) / 10, sh: rolle.scrollHeight }
  for (const w of wahl) { const e = document.querySelector(w); if (!e) continue; const r = e.getBoundingClientRect(); o[w] = [Math.round((r.top + (w === '.tabs' ? 0 : y)) * 10) / 10, Math.round(r.height * 10) / 10] }
  return o
}
const alle = []
await new Promise((fertig) => { const t0 = performance.now(); const f = () => { alle.push([Math.round(performance.now() - t0), lies()]); if (performance.now() - t0 < S * 1000) requestAnimationFrame(f); else fertig() }; requestAnimationFrame(f) })
const aus = { bilder: alle.length, y: [Math.min(...alle.map((a) => a[1].y)), Math.max(...alle.map((a) => a[1].y))] }
for (const k of Object.keys(alle[0][1])) { if (k === 'y') continue; const w = [...new Set(alle.map((a) => JSON.stringify(a[1][k])))]; aus[k] = w.length > 6 ? `${w.length} verschiedene: ${w.slice(0, 6).join(' ')} …` : w.join(' → ') }
return aus
