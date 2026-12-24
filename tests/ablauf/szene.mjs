// Straßen-Ansicht im Lernen-Tab: Blättern, weite Sprünge, Schilder antippen, Größe während der Fahrt ändern, ruhige Bewegung
import { idsVon, laden, laufen, sicherung } from './gemeinsam.mjs'

const kamera = (seite) =>
  seite.$eval('.neu-e-mitte', (e) => Math.round(new DOMMatrix(getComputedStyle(e).transform).m41))
const jeepSichtbar = (seite) =>
  seite.$eval('.neu-ebene.jeep', (e) => {
    const r = e.getBoundingClientRect()
    return r.right > 0 && r.left < innerWidth
  })
const titel = async (seite) => (await seite.textContent('.halt-titel')).trim()
const fertig = (seite) => seite.waitForSelector('.neu-laden.weg', { state: 'attached' })

await laufen('szene', 4191, ['iphone', 'd1280'], async ({ seite, bild, pruefe, geraet }) => {
  const iphone = geraet === 'iphone'
  await fertig(seite)
  await seite.waitForTimeout(700)
  pruefe(await jeepSichtbar(seite), 'Jeepney fehlt am Start')
  const start = await kamera(seite)

  // Zum Nachbarhalt: Kamera schwenkt, der Jeepney bleibt zurück
  const weiter = () => (iphone ? seite.click('[aria-label="Nächster Halt"]') : seite.click('.fp-strecke li:nth-child(2) button'))
  await weiter()
  await seite.waitForTimeout(300)
  const mitte = await kamera(seite)
  await seite.waitForTimeout(1400)
  const molo = await kamera(seite)
  pruefe(mitte < start && molo < mitte, `Kamera schwenkt nicht weich (${start}, ${mitte}, ${molo})`)
  pruefe(!(await jeepSichtbar(seite)), 'Jeepney fährt beim Blättern mit')
  pruefe((await titel(seite)).includes('Molo'), 'Titel zeigt nicht Molo')
  await bild('1-molo')

  // Schnell mehrmals blättern: endet am richtigen Halt
  if (iphone) {
    for (let i = 0; i < 5; i++) await seite.click('[aria-label="Nächster Halt"]')
    await seite.waitForTimeout(1600)
    pruefe((await titel(seite)).startsWith('Mandurriao'), `Nach schnellem Blättern: ${await titel(seite)}`)
    // Jeder Halt rastet auf 20 Pixel ein (RAST in SzeneNeu): Ein Schritt darf bis 10 abweichen, hochgerechnet auf sechs also bis 70.
    // Ein ganzer Halt daneben wären mehrere Hundert.
    const soll = 6 * (start - molo)
    const ist = start - (await kamera(seite))
    pruefe(Math.abs(ist - soll) <= 70, `Kamera steht nach schnellem Blättern falsch (${ist} statt etwa ${soll})`)
    await bild('2-schnell')
    // weit zurück
    await seite.click('.halt-danach.als-knopf')
    await seite.waitForTimeout(900)
    pruefe(Math.abs((await kamera(seite)) - start) < 2, 'Kamera nicht zurück am Jeepney')
    pruefe(await jeepSichtbar(seite), 'Jeepney nach dem Zurück nicht da')
  }

  // Fahrt, dabei das Fenster drehen bzw. ändern: Die App muss trotzdem ankommen
  await laden(seite, await sicherung({ ids: idsVon(1, 'Begrüßung') }))
  await fertig(seite)
  const groesse = seite.viewportSize()
  await seite.waitForSelector('.halt-info.unterwegs', { timeout: 2500 }).catch(() => {})
  if (await seite.$('.halt-info.unterwegs')) {
    await seite.waitForTimeout(2200)
    await seite.setViewportSize({ width: groesse.width - 14, height: groesse.height - 60 })
    await seite.waitForSelector('.halt-info:not(.unterwegs)', { timeout: 6000 })
    await seite.setViewportSize(groesse)
  } else pruefe(false, 'keine Fahrt gestartet')

  await seite.emulateMedia({ reducedMotion: 'reduce' })
  await seite.waitForTimeout(500)
  await weiter()
  await seite.waitForTimeout(250)
  const bewegt = await seite.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect.getTiming().duration > 300 && a.effect.target.closest?.('.neu-lebt, .neu-leben')).map((a) => `${a.animationName ?? a.transitionProperty ?? 'blende'} ${a.effect.target.getAttribute('class')}`))
  pruefe(!bewegt.length, `Animationen trotz „Bewegung reduzieren“: ${bewegt.join(' | ')}`)
})
