// Tasten am Desktop, Blätter mit Esc, Rückfragen und Kleinigkeiten, die einmal kaputt waren (Fehlersuche vom 25.12.2026)
import { einstellungen, idsVon, laden, laufen, loese, sicherung, starten, weiter } from './gemeinsam.mjs'

const weg = (seite, was) => seite.waitForSelector(was, { state: 'detached', timeout: 2000 }).then(() => true, () => false)
const ablaeufe = {
  async tasten({ seite, bild, pruefe }) {
    // Halt-Blatt schließt mit Esc
    await seite.click('.halt-info .haupt')
    await seite.waitForSelector('.blatt')
    pruefe(await seite.$eval('.blatt', (b) => b.getAttribute('role') === 'dialog' && b.contains(document.activeElement)), 'Halt-Blatt bekommt den Fokus nicht')
    await seite.keyboard.press('Escape')
    pruefe(await weg(seite, '.blatt'), 'Halt-Blatt schließt nicht mit Esc')
    // Lektion: Solange die Rückfrage offen ist, darf keine Taste die Aufgabe dahinter beantworten
    await starten(seite, 'Multiple Choice')
    let geloest = 0
    for (let i = 0; i < 30 && !(geloest && (await seite.$('.wahl-gitter')) && !(await seite.$('.rueckmeldung-blatt'))); i++) {
      if ((await loese(seite)) !== 'neu') geloest++
      await weiter(seite)
      await seite.waitForTimeout(60)
    }
    await seite.click('.schliessen')
    await seite.waitForSelector('.nachfrage')
    await bild('1-nachfrage')
    await seite.keyboard.press('1')
    await seite.waitForTimeout(100)
    pruefe(!(await seite.$('.rueckmeldung-blatt')) && !!(await seite.$('.nachfrage')), 'Taste 1 beantwortet die Aufgabe hinter der Rückfrage')
    await seite.keyboard.press('Escape')
    pruefe((await weg(seite, '.nachfrage')) && !(await seite.$('.rueckmeldung-blatt')), 'Esc schließt nicht nur die Rückfrage')
    // Antwort mit der Maus, weiter mit Enter
    await seite.click('.wahl')
    await seite.waitForSelector('.rueckmeldung-blatt')
    await seite.keyboard.press('Enter')
    pruefe(await weg(seite, '.rueckmeldung-blatt'), 'Enter geht nach einem Mausklick nicht weiter')
    await seite.click('.schliessen')
    await seite.click('.nachfrage-verlassen')
    // Einstufungstest mit Tasten
    await seite.waitForSelector('.szene')
    await seite.click('.einstufung-knopf, .fp-test')
    await seite.waitForSelector('.einstufung .wahl')
    await seite.waitForTimeout(600) // eingeblendet, sonst ist das Bild leer
    await seite.keyboard.press('1')
    pruefe(!!(await seite.waitForSelector('.wahl.richtig', { timeout: 1000 }).catch(() => null)), 'Einstufungstest: Taste 1 wirkt nicht')
    await bild('2-einstufung')
    await seite.waitForFunction(() => !document.querySelector('.wahl.richtig'))
    await seite.keyboard.press('Escape')
    pruefe(!!(await seite.waitForSelector('.wahl.richtig', { timeout: 1000 }).catch(() => null)), 'Einstufungstest: Esc wirkt nicht')
  },
  async kleines({ seite, bild, pruefe }) {
    // Leerer Lernstand: keine leeren Überschriften, ein neues Set fängt gleich an
    await seite.click('.tab:has-text("Vokabeln")')
    await seite.click('.segmente button:has-text("Linie")')
    await seite.waitForSelector('.set-zeile')
    pruefe((await seite.$$('.vk-gruppe:not(:has(.set-zeile))')).length === 0, 'Überschriften ohne Sets')
    await seite.click('.set-zeile:not(:disabled)')
    await seite.waitForSelector('.set-ansicht')
    await seite.click('.set-ansicht button:has-text("neu")')
    await seite.waitForSelector('.neu-wort') // neue Wörter werden erst vorgestellt
    await seite.waitForTimeout(400)
    await bild('1-neues-set')
    pruefe(!(await seite.$('.ende')), 'Neues Set beginnt mit „nichts mehr dran“')
    await seite.click('.schliessen')
    // Sicherung: Kommt nur eine Lektion dazu, steht das auch da
    const datei = await sicherung({ ids: idsVon(1, 'Begrüßung') })
    await laden(seite, datei)
    const mehr = await sicherung({ ids: [], grammatikIds: ['g1-satzbau'] })
    await einstellungen(seite)
    await seite.setInputFiles('input[type=file]', mehr)
    await seite.waitForSelector('.meldung')
    pruefe((await seite.textContent('.meldung')).includes('1 Lektion'), `Meldung nach dem Laden: ${await seite.textContent('.meldung')}`)
    // Englisch: „eat“ findet „to eat“ als genauen Treffer
    await seite.click('.segmente button:has-text("English")')
    await seite.click('.tab:has-text("Dictionary")')
    await seite.fill('input[type=search], .suche input, input.suche', 'eat')
    await seite.waitForTimeout(400)
    await bild('2-eat')
    pruefe(/^\s*(Exact match)[\s\S]{0,60}kaon/i.test(await seite.$eval('main', (m) => m.innerText.slice(m.innerText.search(/exact match/i)))), '„eat“ zeigt kaon nicht zuerst')
  },
  async pruefseite({ seite, bild, pruefe, url }) {
    await seite.goto(`${url}?review`)
    await seite.waitForSelector('.pruefmodus')
    const satz = '.vk-gruppe:has(h2:text-is("Sentences")) .set-zeile:nth-child(1)'
    const stand = () => seite.evaluate(() => Object.values(JSON.parse(localStorage.getItem('pruefung') ?? '{"ergebnisse":{}}').ergebnisse))
    // „Back“ stellt eine frühere Antwort wieder her
    await seite.click(satz)
    await seite.click('.u-selten')
    await seite.fill('.lektion-fuss .eingabe', 'Test')
    await seite.click('.lektion-fuss .haupt')
    await seite.click('.modus-chip')
    await seite.fill('.lektion-fuss .eingabe', 'anders')
    await seite.click('.lektion-fuss .neben:text-is("Back")')
    const s = await stand()
    pruefe(s.length === 1 && s[0].besser === 'Test', `„Back“ hat die Antwort verändert: ${JSON.stringify(s)}`)
    await seite.click('.schliessen')
    // Meldung dort, wo man ist
    await seite.setInputFiles('input[type=file]', { name: 'x.txt', mimeType: 'text/plain', buffer: Buffer.from('kaputt') })
    await seite.waitForSelector('.pruef-notfall .meldung')
    await seite.waitForTimeout(300)
    await bild('1-unten')
  },
}
const orte = { tasten: [4192, ['d1280']], kleines: [4193, ['iphone', 'd1280']], pruefseite: [4194, ['iphone']] }
for (const t of process.argv[2] ? [process.argv[2]] : Object.keys(orte)) await laufen(`tasten-${t}`, ...orte[t], ablaeufe[t])
