// Verwechseltes Paar, „5 Minuten“ mit klarem Ende, Wochenrückblick; mit realistischem Lernstand
import { lernstandDatei } from '../daten/lesen.mjs'
import { laden, laufen, loese, weiter } from './gemeinsam.mjs'

const PAAR = 'didto|diri'

await laufen('verwechslung', 4191, ['iphone', 'd1280'], async ({ seite, bild, pruefe, geraet }) => {
  const datei = lernstandDatei(1)
  const d = JSON.parse(datei.buffer.toString())
  for (const zeit of [Date.now() - 9e7, Date.now() - 8.9e7])
    d.einstellungen.push({
      schluessel: `paar:${PAAR}:${zeit}`,
      wert: { paar: PAAR, zeit, tag: new Date(zeit).toISOString().slice(0, 10), art: 'verwechselt' },
    })
  d.einstellungen.push({ schluessel: 'lernmodus', wert: 'auswahl' })
  // Uhr vorstellen können, ohne wirklich fünf Minuten zu warten
  await seite.evaluate(() => {
    window.vor = 0
    const p = performance.now.bind(performance)
    performance.now = () => p() + window.vor
  })
  await laden(seite, { ...datei, buffer: Buffer.from(JSON.stringify(d)) })

  await seite.click('.tab:has-text("Vokabeln")')
  await seite.waitForSelector('.set-zeile:has-text("Verwechsle ich oft"):has-text("1 Wortpaar")')
  if (geraet !== 'iphone')
    pruefe((await seite.textContent('.vk-detail h2')) === 'Fällig heute', 'Desktop: rechts steht nicht das fällige Set')
  await seite.click('.set-zeile:has-text("Verwechsle ich oft")')
  await seite.waitForSelector('.paar-liste')
  await bild('1-set')

  await seite.click('.tab:has-text("Lernen")')
  await seite.click(geraet === 'iphone' ? '.kurz-knopf' : '.fp-neben button:has-text("5 Minuten")')
  await seite.waitForSelector('.paar-karten')
  pruefe((await seite.textContent('.paar-karten')).includes('didto'), 'Vergleich zeigt das Paar nicht')
  pruefe((await seite.textContent('.paar-unterschied')).length > 20, 'Unterschied fehlt')
  await bild('2-nebeneinander')
  await seite.click('.lektion-fuss .haupt')

  // Erste Aufgabe falsch: Hinweis zum gewählten Wort, und sie kommt am Ende noch einmal (4 + 1)
  let n = 0
  for (; n < 9 && (await seite.$('.paar-training')); n++) {
    await seite.waitForSelector('.aufgabe .gross')
    await loese(seite, n ? 'richtig' : 'falsch')
    if (!n) {
      const lehre = await seite.textContent('.lehre')
      pruefe(lehre.includes('diri') && lehre.includes('didto'), `Hinweis nach der falschen Wahl: ${lehre}`)
      await bild('3-hinweis')
    }
    await weiter(seite)
    await seite.waitForTimeout(150)
  }
  pruefe(n === 5, `Paar-Aufgaben: ${n} statt 5`)

  for (let i = 0; i < 20 && !(await seite.$('.ende-gross')); i++) {
    await seite.waitForSelector('.lernen .option, .lernen .weiss-nicht')
    await seite.click('.lernen .weiss-nicht')
    await seite.waitForSelector('.bewertungen')
    await seite.evaluate(() => (window.vor += 40_000))
    await seite.keyboard.press('Enter')
    await seite.waitForTimeout(150)
  }
  const ende = await seite.textContent('.ende')
  pruefe(ende.includes('Noch 5 Minuten') && ende.includes('heute noch offen'), `Ende: ${ende}`)
  await bild('4-ende')
  await seite.click('.ende .haupt')

  await seite.click('.tab:has-text("Profil")')
  await seite.waitForSelector('.rueckblick-zahlen')
  const zeilen = await seite.$$eval('.rueckblick-zahlen tbody th', (z) => z.map((x) => x.textContent))
  pruefe(zeilen.join() === 'Neu gelernt,Wiederholt,Lernzeit,Richtig', `Rückblick: ${zeilen}`)
  pruefe((await seite.$$('.klappe.offen')).length === 2, 'Es soll nur die aktuelle Linie offen sein')
  pruefe((await seite.textContent('.pausentag')).includes('Pausentag'), 'Pausentag fehlt')
  await bild('5-profil', { fullPage: true })
  await seite.click('.segmente button:has-text("Letzte Woche")')
  await seite.waitForSelector('.rueckblick-zahlen th:has-text("Woche davor")')
})
