// Fällige Wörter: Die Zahl draußen (Tab, Karte, Sets, „5 Minuten“, Fahrplan) ist die, die drinnen herunterzählt.
// Alle drei Richtungen, mehrere Sets, falsche Antworten, Pause nach 20, Schließen, Umstellen in der Übung, andere Richtung am Ende.
import { lernstandDatei } from '../daten/lesen.mjs'
import { laden, laufen } from './gemeinsam.mjs'

await laufen('zahlen', 4194, ['iphone', 'd1280'], async ({ seite, bild: sofort, pruefe, geraet }) => {
  const bild = async (n) => (await seite.waitForTimeout(450), sofort(n)) // Seiten blenden ein
  const handy = geraet === 'iphone'
  const zahl = (t) => Number(t?.match(/\d+/)?.[0] ?? 0)
  const text = async (q) => ((await seite.$(q)) ? (await seite.textContent(q)) : '')
  const tab = (n) => seite.click(`.tab:has-text("${n}")`)
  const drinnen = async () => zahl(await seite.locator('.wh-zaehler').evaluate((e) => e.firstChild?.textContent ?? ''))
  const amTab = async () => zahl(await text('.tab-zahl'))
  const karte = async () => zahl(await seite.locator('.vk-faellig small').textContent())
  /** Eine Karte beantworten (Modus „Aufdecken“) */
  const antworte = async (gewusst) => {
    const vorher = await seite.getAttribute('.wh-zaehler', 'data-stand')
    await seite.waitForSelector('.kk-huelle')
    await seite.keyboard.press(' ')
    await seite.waitForSelector('.antwort-fuss .ja')
    await seite.keyboard.press(gewusst ? 'ArrowRight' : 'ArrowLeft')
    await seite.waitForFunction((v) => document.querySelector('.wh-zaehler')?.dataset.stand !== v, vorher)
  }
  const richtung = (r) => ({ beide: 'Beide', 'hil-de': 'Hil → DE', 'de-hil': 'DE → Hil' })[r]

  const datei = lernstandDatei(1)
  const d = JSON.parse(datei.buffer.toString())
  d.einstellungen = [...d.einstellungen.filter((e) => !['lernmodus', 'richtung'].includes(e.schluessel)), { schluessel: 'lernmodus', wert: 'aufdecken' }]
  await laden(seite, { ...datei, buffer: Buffer.from(JSON.stringify(d)) })

  for (const r of ['beide', 'hil-de', 'de-hil']) {
    await tab('Vokabeln')
    await seite.waitForFunction(() => document.querySelector('.vk-faellig small'))
    // Umstellen in der Übung: Die Zahl dort und danach überall draußen stimmt sofort
    await seite.click('.vk-faellig')
    await seite.waitForSelector('.modus-chip')
    if (r !== 'beide') {
      const vor = await drinnen()
      await seite.click('.modus-chip')
      await seite.click(`.lektion-schalter .segmente button:has-text("${richtung(r)}")`)
      await seite.waitForFunction((v) => document.querySelector('.wh-zaehler').firstChild.textContent !== v, `noch ${vor}`).catch(() => {})
      await seite.click('.modus-chip')
    }
    const n = await drinnen()
    pruefe(n > 30, `${r}: nur ${n} fällig, der Test braucht mehr als 30`)
    if (r === 'beide') {
      await antworte(true)
      pruefe((await drinnen()) === n - 1, `gewusst: ${await drinnen()} statt ${n - 1}`)
      await antworte(false)
      pruefe((await drinnen()) === n - 1, `nicht gewusst: ${await drinnen()} statt ${n - 1}`)
      pruefe((await text('.wh-zaehler small')) === 'davon 1 noch mal', `Hinweis: ${await text('.wh-zaehler small')}`)
      await bild('1-noch')
      for (let i = 2; i < 20; i++) await antworte(true)
      await seite.waitForSelector('.ende')
      const p = await text('.ende')
      pruefe(p.includes(`Noch ${await drinnen()}. Weiter oder für heute genug?`), `Pause: ${p}`)
      await bild('2-pause')
      await seite.keyboard.press('Enter')
      await seite.waitForSelector('.kk-huelle')
      await antworte(true)
    }
    const zuletzt = await drinnen()
    await seite.click('.schliessen')
    await seite.waitForSelector('.vk-faellig small')
    pruefe((await karte()) === zuletzt && (await amTab()) === zuletzt, `${r}: draußen ${await karte()} / Tab ${await amTab()}, drinnen ${zuletzt}`)
    pruefe((await text('.vk-faellig small')).includes(r === 'beide' ? 'XP' : r === 'hil-de' ? 'nur Hiligaynon → Deutsch' : 'nur Deutsch → Hiligaynon'), `Richtung steht nicht dabei: ${await text('.vk-faellig small')}`)
    await bild(`3-draussen-${r}`)

    // Sets: schwere Wörter und zwei Halte
    for (const name of ['Meine schweren Wörter', 'Jaro', 'Molo']) {
      if (handy) await tab('Vokabeln') // zurück zur Liste
      await seite.click(`.set-zeile:has-text("${name}")`)
      await seite.waitForSelector(`.set-kopf h2:has-text("${name}")`)
      const kachel = await text('.set-modus.m-lernen small')
      if (!kachel.includes('fällig')) continue
      await seite.click('.set-modus.m-lernen')
      await seite.waitForSelector('.wh-zaehler')
      await seite.waitForSelector('.kk-huelle')
      pruefe((await drinnen()) === zahl(kachel), `${r}, ${name}: Knopf „${kachel}“, drinnen ${await drinnen()}`)
      if (name === 'Molo') while (await seite.$('.kk-huelle')) {
        await antworte(true)
        await seite.waitForTimeout(60)
      }
      await seite.click('.schliessen')
      await seite.waitForSelector('.set-ansicht')
      if (name !== 'Molo') continue
      await seite.waitForFunction(() => /fertig|neu/.test(document.querySelector('.set-modus.m-lernen small').textContent))
      await bild(`4-fertig-${r}`)
    }
    // Startseite: „5 Minuten“ oder Fahrplan
    const jetzt = await amTab()
    await tab('Lernen')
    const start = await seite.locator(handy ? '.kurz-knopf small' : '.fp-wdh small').textContent()
    pruefe(zahl(start) === jetzt, `${r}: Startseite „${start}“, Tab ${jetzt}`)
    await bild(`5-start-${r}`)
  }

  // Eine Richtung zu Ende: Die andere wird mit ehrlicher Zahl angeboten, die Einstellung bleibt
  await tab('Vokabeln')
  await seite.click('.vk-faellig')
  for (let i = 0; i < 200 && !(await seite.$('.ende:has-text("Salamat")')); i++) {
    if (await seite.$('.ende')) await seite.click('.ende .haupt')
    await antworte(true)
    await seite.waitForTimeout(40)
  }
  const knopf = seite.locator('.ende .neben:has-text("üben")')
  const angebot = zahl(await knopf.textContent())
  await bild('6-andere-richtung')
  await knopf.click()
  await seite.waitForSelector('.kk-huelle')
  pruefe((await drinnen()) === angebot, `andere Richtung: angeboten ${angebot}, drinnen ${await drinnen()}`)
  await seite.click('.schliessen')
  await seite.waitForSelector('.vk-faellig small')
  pruefe((await amTab()) === 0 && /fertig/i.test(await text('.vk-faellig small')), `danach draußen: ${await text('.vk-faellig small')}`)
  await bild('7-fertig')
})
