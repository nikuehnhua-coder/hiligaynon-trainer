// Löst die offene Lektion in der App im Simulator richtig, höchstens ANZAHL Aufgaben (siehe fern.mjs).
// Meldet je Bildschirm, wenn etwas unten oder seitlich aus dem sichtbaren Bereich ragt.
const $ = (s) => document.querySelector(s)
const alle = (s) => [...document.querySelectorAll(s)]
const warte = (ms) => new Promise((r) => setTimeout(r, ms))
const nackt = (t) => t.toLowerCase().replace(/[^\p{L}\s]/gu, '').replace(/\s+/g, ' ').trim()
const tippe = (t) => {
  const e = $('.eingabe')
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), 'value').set.call(e, t)
  e.dispatchEvent(new Event('input', { bubbles: true }))
}
const los = () => ($('.lektion-fuss .haupt') ?? $('.lektion-fuss button[type=submit]')).click()
const zuviel = new Set()
const passt = (was) => {
  const h = visualViewport.height
  for (const e of alle('.lektion button, .lektion .eingabe, .lektion .karte, .rueckmeldung-blatt')) {
    const r = e.getBoundingClientRect()
    if (r.width && (r.bottom > h + 1 || r.right > innerWidth + 1 || r.left < -1)) zuviel.add(`${was}: ${e.className || e.textContent.slice(0, 20)} unten ${Math.round(r.bottom)} von ${Math.round(h)}`)
  }
}
const arten = {}
let n = 0
for (let i = 0; i < 400 && n < ANZAHL && !$('.abschluss'); i++) {
  await warte(250)
  if ($('.rueckmeldung-blatt')) { passt('Rückmeldung'); $('.rueckmeldung-blatt .haupt').click(); continue }
  if (!$('.lektion .aufgabe') && !$('.neu-wort')) continue
  let art = 'neu'
  if (!$('.neu-wort')) {
    const de = $('.vorgabe-satz')?.textContent.trim()
    if ($('.g-luecke')) {
      art = 'luecke'
      const l = $('.g-luecke')
      const seite = (richtung) => { let t = ''; for (let k = l[richtung]; k; k = k[richtung]) t = richtung === 'nextSibling' ? t + k.textContent : k.textContent + t; return t }
      const [vor, nach] = [seite('previousSibling'), seite('nextSibling')]
      const k = SAETZE.find((x) => x.de === de && x.hil.startsWith(vor.trim()) && x.hil.endsWith(nach.trim()))
      const w = k?.hil.slice(vor.length, k.hil.length - nach.length).trim()
      const wahl = alle('.wahl').find((b) => b.lastChild.textContent === w)
      if (wahl) wahl.click()
      else if ($('.eingabe') && w) { tippe(w); await warte(80); los() } else $('.weiss-nicht').click()
    } else if (de) {
      art = 'satz'
      const m = SAETZE.filter((x) => x.de === de)
      if ($('.g-vorrat')) {
        const steine = () => alle('.g-vorrat .g-stein:not(.benutzt)')
        const da = steine().map((b) => nackt(b.textContent))
        const k = m.find((x) => nackt(x.hil).split(' ').every((w) => da.includes(w)))
        for (const w of nackt(k?.hil ?? '').split(' ')) { steine().find((b) => nackt(b.textContent) === w)?.click(); await warte(60) }
        passt('Satz'); los()
      } else { tippe(m[0].hil); await warte(80); los() }
    } else {
      art = 'wort'
      const f = $('.aufgabe .gross').textContent.trim()
      const l = WOERTER.filter((w) => w.de === f || w.hil === f).flatMap((w) => [w.hil, w.de])
      const wahl = alle('.wahl').find((b) => l.includes(b.lastChild.textContent) && b.lastChild.textContent !== f)
      if (wahl) wahl.click()
      else if ($('.eingabe') && l.length) { tippe(l[0]); await warte(80); los() } else $('.weiss-nicht').click()
    }
  } else { passt('Neues Wort'); los() }
  arten[art] = (arten[art] ?? 0) + 1
  n++
  await warte(150)
  passt(art)
}
return { arten, fertig: !!$('.abschluss'), zuviel: [...zuviel], hoehe: [innerHeight, visualViewport.height], ton: window.tonAusgeloest }
