// Tippen mit Bildschirmtastatur: Aufgabe, Feld und Knopf bleiben zwischen oberem Rand und Tastatur, die Seite lässt sich nicht verschieben.
// Die Tastatur ist nachgestellt (visualViewport), dafür in allen Größen; die echte prüft der Simulator.
import { lernstandDatei } from '../daten/lesen.mjs'
import { idsVon, laden, laufen, loese, sicherung, starten, weiter } from './gemeinsam.mjs'

// Breite, Höhe, Tastatur
const GROESSEN = [[320, 568, 253], [375, 667, 260], [390, 844, 336], [412, 839, 300], [430, 932, 346], [667, 375, 200], [844, 390, 209], [932, 430, 230]]

await laufen('tastatur', 4195, ['iphone'], async ({ seite, kontext, bild, pruefe }) => {
  await kontext.addInitScript(() => {
    const sicht = new EventTarget()
    let tasten = 0
    Object.defineProperties(sicht, { height: { get: () => innerHeight - tasten }, width: { get: () => innerWidth }, offsetTop: { value: 0 }, offsetLeft: { value: 0 }, pageTop: { value: 0 }, pageLeft: { value: 0 }, scale: { value: 1 } })
    Object.defineProperty(window, 'visualViewport', { get: () => sicht })
    window.tastatur = (h) => { tasten = h; sicht.dispatchEvent(new Event('resize')) }
  })
  await seite.reload()
  await seite.waitForSelector('.szene')
  const gesehen = new Set()
  /** Prüft den Bildschirm in allen Größen mit offener Tastatur */
  const messen = async (was, bildern) => {
    gesehen.add(was)
    for (const [b, h, t] of GROESSEN) {
      await seite.evaluate(() => window.tastatur(0))
      await seite.setViewportSize({ width: b, height: h })
      await seite.evaluate((x) => window.tastatur(x), t)
      await seite.waitForTimeout(60)
      // Das Rückmeldeblatt fährt hoch, beim Wechsel der Breite noch einmal: erst messen, wenn es steht
      await seite.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => 0))))
      const fehler = await seite.evaluate((frei) => {
        const f = []
        const r = (e) => e.getBoundingClientRect()
        const sichtbar = (e) => e && r(e).width > 0 && r(e).height > 0
        const eng = document.documentElement.classList.contains('eng')
        const blatt = document.querySelector('.rueckmeldung-blatt')
        const teile = { Feld: '.eingabe:not([readonly])', Knopf: 'form .haupt', Weiter: '.rueckmeldung-blatt > .haupt, .antwort-fuss .haupt', 'Weiß ich nicht': 'form .weiss-nicht' }
        for (const [name, q] of Object.entries(teile)) {
          const e = document.querySelector(q)
          if (!e) { if (name === 'Feld' && !blatt) f.push('kein Feld'); continue }
          if (!sichtbar(e)) f.push(`${name} nicht zu sehen`)
          else if (r(e).top < 0 || r(e).bottom > frei + 0.5 || r(e).left < 0 || r(e).right > innerWidth + 0.5) f.push(`${name} ${Math.round(r(e).top)}–${Math.round(r(e).bottom)} von ${frei}`)
        }
        const a = document.querySelector('main > .aufgabe, main > .karte')
        const form = document.querySelector('form')
        if (!(eng && blatt)) {
          if (!sichtbar(a) || r(a).height < 26) f.push(`Aufgabe nur ${Math.round(a ? r(a).height : 0)} hoch`)
          if (sichtbar(form) && r(a).bottom > r(form).top + 1) f.push('Aufgabe ragt ins Feld')
        }
        const text = blatt?.querySelector('.blatt-text')
        if (text && r(text).height < 20) f.push('Rückmeldung nicht zu lesen')
        scrollTo(0, 300)
        if (scrollY > 0) f.push(`Seite lässt sich um ${scrollY} schieben`)
        // Wischen auf dem Kopf der Seite darf nichts bewegen
        const kopf = document.querySelector('main')
        const finger = (art, y) => { const e = new Event(art, { bubbles: true, cancelable: true }); e.touches = [{ clientX: 50, clientY: y }]; kopf.dispatchEvent(e); return e.defaultPrevented }
        finger('touchstart', 100)
        if (!finger('touchmove', 60) || !finger('touchmove', 140)) f.push('Wischen verschiebt die Seite')
        return f
      }, h - t)
      pruefe(!fehler.length, `${was} ${b}×${h}: ${fehler.join(', ')}`)
      if (bildern) await bild(`${bildern}-${b}x${h}`, { clip: { x: 0, y: 0, width: b, height: h - t } })
    }
    await seite.setViewportSize({ width: 390, height: 844 })
  }

  // Lektion: Wort, Lücke, ganzer Satz, je richtig und falsch
  await laden(seite, await sicherung({ ids: idsVon(1, 'Begrüßung', 'Grundwörter', 'Zahlen'), grammatikIds: ['g1-satzbau', 'g2-fragen', 'g2b-gusto'] }))
  await seite.waitForTimeout(600)
  if (await seite.$('.halt-info.unterwegs')) await seite.waitForSelector('.halt-info:not(.unterwegs)', { timeout: 12000 })
  await starten(seite, 'Tippen')
  for (let i = 0; i < 70 && !(await seite.$('.abschluss')); i++) {
    await seite.waitForSelector('.neu-wort, .aufgabe, .abschluss')
    if (await seite.$('.neu-wort')) { await seite.evaluate(() => window.tastatur(0)); await seite.click('.lektion-fuss .haupt'); await seite.waitForTimeout(80); continue }
    const art = (await seite.$('.g-luecke')) ? 'Lücke' : (await seite.$('.satz-eingabe')) ? 'Satz' : 'Wort'
    if (!gesehen.has(art)) await messen(art, `1-${art}`)
    const falsch = !gesehen.has(`${art}, falsch`)
    await seite.evaluate(() => window.tastatur(336))
    await loese(seite, falsch ? 'falsch' : 'richtig')
    const danach = `${art}, ${falsch ? 'falsch' : 'richtig'}`
    if (!gesehen.has(danach)) await messen(danach, falsch ? `2-${art}` : undefined)
    if (gesehen.has('Satz, richtig')) break
    await weiter(seite)
    await seite.waitForTimeout(80)
  }
  pruefe(['Wort', 'Lücke', 'Satz'].every((a) => gesehen.has(a) && gesehen.has(`${a}, falsch`) && gesehen.has(`${a}, richtig`)), `Lektion, gesehen: ${[...gesehen]}`)
  await seite.evaluate(() => window.tastatur(0))
  pruefe(!(await seite.evaluate(() => document.documentElement.matches('.tippt, .tastatur-offen'))), 'Bühne bleibt nach dem Schließen der Tastatur stehen')
  await seite.click('.schliessen')
  await seite.click('.nachfrage button:has-text("verlassen")')

  // Wiederholen und Test
  const d = JSON.parse(lernstandDatei(1).buffer.toString())
  d.einstellungen = [...d.einstellungen.filter((e) => e.schluessel !== 'lernmodus'), { schluessel: 'lernmodus', wert: 'tippen' }]
  await seite.waitForSelector('.szene')
  await laden(seite, { ...lernstandDatei(1), buffer: Buffer.from(JSON.stringify(d)) })
  await seite.click('.tab:has-text("Vokabeln")')
  await seite.click('.vk-faellig')
  for (let i = 0; i < 45 && !['Karte', 'Karte im Satz'].every((x) => gesehen.has(x)); i++) {
    await seite.waitForSelector('.lernen .eingabe, .lernen button:has-text("Für heute genug")')
    if (!(await seite.$('.lernen .eingabe'))) await seite.click('.lernen button:has-text("Weiter")') // Pause nach 20 Karten
    await seite.waitForSelector('.lernen .eingabe')
    const art = (await seite.$('.im-satz')) ? 'Karte im Satz' : 'Karte'
    if (!gesehen.has(art)) await messen(art, `3-${art}`)
    await seite.click('.weiss-nicht')
    await seite.waitForSelector('.antwort-fuss')
    if (art === 'Karte im Satz' && !gesehen.has('Karte im Satz, Antwort')) await messen('Karte im Satz, Antwort', '4-satz')
    await seite.evaluate(() => window.tastatur(0))
    await seite.click('.antwort-fuss .haupt')
    await seite.waitForTimeout(100)
  }
  await seite.click('.schliessen')
  await seite.click('.set-zeile:has-text("Molo")')
  await seite.click('.set-modus.m-test')
  for (let i = 0; i < 4 && !gesehen.has('Test, Antwort'); i++) {
    await seite.waitForSelector('.aufgabe')
    const tippen = !!(await seite.$('.eingabe'))
    if (tippen) await messen('Test', '5-test')
    await seite.click('.weiss-nicht')
    await seite.waitForSelector('.rueckmeldung-blatt')
    if (tippen) await messen('Test, Antwort')
    await seite.evaluate(() => window.tastatur(0))
    await seite.click('.rueckmeldung-blatt .haupt')
    await seite.waitForTimeout(150)
  }
  console.log(`  tastatur: ${GROESSEN.length} Größen, ${[...gesehen].join(' · ')}`)
})
