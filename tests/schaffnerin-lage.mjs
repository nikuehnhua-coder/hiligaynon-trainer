// Gemeinsames der Prüfungen für die Schaffnerin: Ist sie da, ist es ruhig, liegt alles richtig, steht sie fest?
export const da = (seite, ms = 15000) => seite.waitForSelector('.sch .sch-blase', { timeout: ms })
export const kommt = (seite, ms = 4500) => da(seite, ms).then(() => true, () => false)
export const ruhig = (seite) => seite.evaluate(() => Promise.allSettled(document.getAnimations().filter((a) => a.effect?.target?.closest?.('.sch') && a.effect.getTiming().iterations !== Infinity).map((a) => a.finished)))

/** Alles im Bild, nichts übereinander, nichts Wichtiges verdeckt */
export const lage = (seite) => seite.evaluate(() => {
  const r = (e) => e && (({ left, top, right, bottom }) => ({ left, top, right, bottom }))(e.getBoundingClientRect())
  const [blase, brust, bild] = ['.sch-blase', '.sch-bruestung, .sch-sims', '.sch-bild'].map((w) => r(document.querySelector(w)))
  const ring = r(document.querySelector('.sch-ring:not(.leer)'))
  const knopf = r([...document.querySelectorAll('.halt-info .haupt')].find((e) => e.getClientRects().length))
  const deckt = (a, b) => !!a && !!b && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1
  const fehler = []
  for (const [n, q] of Object.entries({ blase, brust, bild })) if (q.left < -1 || q.right > innerWidth + 1 || q.top < -1 || q.bottom > innerHeight + 1) fehler.push(`${n} ragt hinaus (${Object.values(q).map(Math.round)})`)
  if (deckt(blase, brust)) fehler.push('Blase liegt auf der Brüstung')
  const gefuehrt = !!document.querySelector('.sch.gefuehrt')
  for (const [n, q] of Object.entries({ blase, brust, bild })) {
    if (!gefuehrt && deckt(q, knopf)) fehler.push(`${n} verdeckt den Hauptknopf`)
    if (ring && deckt(q, ring)) fehler.push(`${n} verdeckt, worauf sie zeigt`)
  }
  if (ring && (ring.top < -6 || ring.bottom > innerHeight + 6)) fehler.push('das Gezeigte ist nicht im Bild')
  const text = document.querySelector('.sch-text')
  if (text.scrollWidth > text.clientWidth + 1) fehler.push('Text zu breit')
  return fehler
})

/** Wo Figur, Balken, „Weiter“ und die Unterkante der Blase stehen, auf ein Hundertstel genau. Muss in jedem Schritt dasselbe sein */
export const stelle = (seite) => seite.evaluate(() => {
  const r = (w) => document.querySelector(w).getBoundingClientRect()
  const [bild, balken, knopf, blase] = ['.sch-bild', '.sch-bruestung', '.sch-weiter', '.sch-blase'].map(r)
  return [bild.left, bild.top, bild.width, bild.height, balken.left, balken.top, balken.width, balken.height, knopf.right, knopf.top, knopf.height, blase.left, blase.bottom].map((x) => x.toFixed(2)).join(' ')
})
