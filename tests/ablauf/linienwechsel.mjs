// Der Jeepney steht nur auf seiner Linie. Geht es auf einer anderen weiter, fährt er auf der alten aus dem Bild und kommt auf der neuen herein.
import { lernstandBis } from '../daten/lesen.mjs'
import { laden, laufen } from './gemeinsam.mjs'

const datei = (bis, lektionen, bei) => {
  const d = lernstandBis(bis, lektionen)
  if (bei) d.einstellungen.find((e) => e.schluessel === 'jeepneyBei').wert = bei
  return { name: 'sicherung.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(d)) }
}
const jeep = (seite) => seite.evaluate(() => {
  const e = document.querySelector('.linien-bild:not(.alt) .neu-ebene.jeep')
  if (!e) return null
  const r = e.getBoundingClientRect()
  return { mitte: (r.left + r.right) / 2, drin: r.right > 0 && r.left < innerWidth }
})
const fertig = (seite) => seite.waitForSelector('.linien-bild:not(.alt) .neu-laden.weg', { state: 'attached' })

await laufen('linienwechsel', 4195, ['iphone', 'd1280'], async ({ seite, bild, pruefe, geraet }) => {
  const iphone = geraet === 'iphone'
  const linie = (n) => seite.click(iphone ? `.linien-chip:nth-child(${n})` : `.fp-linie:nth-child(${n})`)
  await laden(seite, datei('2-Tiere-1', 1))
  // Vom Anfang (Jaro) geht es schon dabei auf eine andere Linie
  await seite.waitForSelector('.halt-info.unterwegs')
  await seite.waitForSelector('.halt-info:not(.unterwegs)', { timeout: 16000 })
  await fertig(seite)
  await seite.waitForTimeout(1300)
  const heim = await jeep(seite)
  pruefe(heim?.drin, 'Jeepney fehlt auf seiner Linie')

  // Fremde Linien: leere Haltestelle, kein Stau, ein Tipp führt zurück
  for (const n of [1, 4]) {
    await linie(n)
    await fertig(seite)
    await seite.waitForTimeout(700)
    pruefe(!(await jeep(seite)), `Jeepney steht auch auf Linie ${n}`)
    pruefe(!(await seite.$('.linien-bild:not(.alt) .st-wagen')), `Stau ohne Jeepney auf Linie ${n}`)
    await bild(`1-leer-${n}`)
  }
  await seite.click(iphone ? '.halt-danach.als-knopf' : '.st-ansehen')
  await fertig(seite)
  await seite.waitForTimeout(700)
  const wieder = await jeep(seite)
  pruefe(wieder?.drin && Math.abs(wieder.mitte - heim.mitte) < 2, 'Der Knopf führt nicht zurück zum Jeepney')

  // Tiere geschafft: Weiter geht es auf Guimaras
  await laden(seite, datei('2-Natur-1', 0, '2-Tiere-1'))
  await seite.waitForSelector('.halt-info.unterwegs')
  pruefe(/Boot nach Guimaras/.test(await seite.textContent('.halt-info.unterwegs')), 'Kein Hinweis auf das Boot')
  // Gemessen wird in der Seite: Von außen kämen unter Last zu wenige Messungen zusammen
  await seite.evaluate((handy) => {
    window.weg = []
    window.messen = setInterval(() => {
      if (!document.querySelector('.halt-info.unterwegs')) return
      const e = document.querySelector('.linien-bild:not(.alt) .neu-ebene.jeep')
      const r = e?.getBoundingClientRect()
      window.weg.push({ l: document.querySelector(handy ? '.linien-chip.aktiv .linien-nummer' : '.fp-linie.aktiv .fp-nummer')?.textContent, x: r ? Math.round((r.left + r.right) / 2) : null })
    }, 60)
  }, iphone)
  await seite.waitForTimeout(1500)
  await bild('2-ab')
  await seite.waitForSelector('.halt-info:not(.unterwegs)', { timeout: 16000 })
  const weg = await seite.evaluate(() => { clearInterval(window.messen); return window.weg })
  const [ab, an] = [weg.filter((w) => w.l === '2'), weg.filter((w) => w.l === '3' && w.x !== null)]
  const vorwaerts = (l) => l.every((w, i) => !i || w.x === null || l[i - 1].x === null || w.x >= l[i - 1].x - 3)
  const breite = seite.viewportSize().width
  pruefe(ab.length > 5 && vorwaerts(ab) && ab.at(-1).x > breite * 0.8, `Abfahrt stimmt nicht: ${ab.map((w) => w.x)}`)
  pruefe(an.length > 5 && vorwaerts(an) && an[0].x < breite * 0.2, `Ankunft stimmt nicht: ${an.map((w) => w.x)}`)
  await seite.waitForTimeout(1300)
  const ziel = await jeep(seite)
  pruefe(ziel?.drin && Math.abs(ziel.mitte - heim.mitte) < 25, `Jeepney steht am Ziel falsch (${ziel?.mitte} statt ${heim.mitte})`)
  pruefe(/Jordan/.test(await seite.textContent('.halt-titel')), 'Nach der Ankunft wird nicht Jordan gezeigt')
  await bild('3-da')
})
