// Startet in der App im Simulator die Lektion des gezeigten Halts und blättert die ersten neuen Wörter durch (siehe fern.mjs).
// Der Schalter Multiple Choice/Tippen bleibt, wie er zuletzt stand. Danach löst lektion.js die Aufgaben.
const warte = (ms) => new Promise((r) => setTimeout(r, ms))
const $ = (s) => document.querySelector(s)
$('.halt-info .haupt').click()
await warte(900)
$('.blatt > .haupt').click()
await warte(1500)
for (let i = 0; i < 8 && $('.neu-wort'); i++) {
  $('.lektion-fuss .haupt').click()
  await warte(500)
}
return $('.aufgabe .gross')?.textContent
