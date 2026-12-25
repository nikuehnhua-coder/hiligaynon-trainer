// Grammatik-Halt, Einstufungstest, Wiederholen, Sicherung im Profil
import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { einstellungen, grammatik, idsVon, laden, laufen, loese, sicherung, weiter, woerter } from './gemeinsam.mjs'

const teil = process.argv[2]
const ablaeufe = {
  async grammatik({ seite, bild, pruefe }) {
    await laden(seite, await sicherung({ ids: idsVon(1, 'Begrüßung', 'Grundwörter') }))
    await seite.waitForSelector('.halt-titel:has-text("Eskwelahan")', { timeout: 12000 })
    await seite.waitForSelector('.halt-info:not(.unterwegs) .haupt', { timeout: 12000 })
    await seite.click('.halt-info .haupt')
    await seite.waitForTimeout(350)
    await bild('blatt')
    await seite.click('.blatt .haupt')
    await seite.waitForSelector('.grammatik')
    const g = grammatik.find((x) => x.id === 'g1-satzbau')
    const alle = g.uebungen
    let falsch = 1
    for (let i = 0; i < 60 && !(await seite.$('.abschluss')); i++) {
      await seite.waitForTimeout(60)
      if (await seite.$('.rueckmeldung-blatt')) {
        await seite.click('.rueckmeldung-blatt .haupt')
        continue
      }
      if (await seite.$('.g-vorrat')) {
        const de = (await seite.textContent('.vorgabe-satz')).trim()
        const u = alle.find((x) => x.art === 'bausteine' && x.de === de)
        if (falsch-- > 0) await seite.click('.g-vorrat .g-stein:not(.benutzt)')
        else
          for (const w of u.hil.replace(/[.,!?]/g, '').split(' '))
            await seite.locator('.g-vorrat .g-stein:not(.benutzt)').filter({ hasText: new RegExp(`^${w}$`, 'i') }).first().click()
        await bild(`bausteine-${falsch}`)
        await seite.click('.lektion-fuss .haupt')
      } else if (await seite.$('.wahl-gitter')) {
        const texte = await seite.$$eval('.wahl', (b) => b.map((x) => x.lastChild.textContent))
        const u = alle.find((x) => x.art !== 'bausteine' && x.optionen.every((o) => texte.includes(o.de ?? o)) && x.optionen.length === texte.length &&
          (x.art !== 'luecke' || x.de))
        const satz = await seite.$('.g-satz')
        const richtig = satz
          ? alle.find((x) => x.art === 'luecke' && x.optionen.every((o) => texte.includes(o)) && x.optionen.length === texte.length)?.richtig
          : (u.optionen[u.richtig].de ?? u.optionen[u.richtig])
        await seite.click(`.wahl:nth-child(${texte.indexOf(richtig) + 1})`)
        await seite.waitForSelector('.rueckmeldung-blatt')
        await bild(satz ? 'luecke' : 'wahl')
      } else {
        if (i < 2) {
          await seite.waitForTimeout(500)
          await bild(`karte${i}`)
        }
        await seite.locator('.lektion-fuss .haupt').last().click({ timeout: 1500 }).catch(() => {}) // Übergang zum Abschluss
      }
    }
    await seite.waitForSelector('.abschluss')
    await seite.click('.abschluss-weiter')
    await seite.waitForSelector('.halt-info')
    pruefe(true, '')
  },
  async einstufung({ seite, bild, pruefe }) {
    await seite.click('.einstufung-knopf, .fp-test')
    await seite.waitForSelector('.einstufung')
    for (let i = 0; i < 40 && !(await seite.$('.einstufung-ende')); i++) {
      const frage = (await seite.textContent('.aufgabe .gross')).trim()
      const hil = await seite.$eval('.aufgabe .gross', (e) => e.classList.contains('hil'))
      const texte = await seite.$$eval('.wahl', (b) => b.map((x) => x.lastChild.textContent))
      const l = woerter.filter((w) => (hil ? w.hil : w.de) === frage).map((w) => (hil ? w.de : w.hil))
      if (i < 9) await seite.click(`.wahl:nth-child(${texte.findIndex((t) => l.includes(t)) + 1})`)
      else await seite.click('.weiss-nicht')
      if (i === 9) await bild('frage')
      await seite.waitForFunction(() => !document.querySelector('.wahl.richtig'), null, { timeout: 3000 })
    }
    await bild('ende', { fullPage: true })
    pruefe((await seite.textContent('.einstufung-ende h1')).startsWith('3 von 7'), `Ergebnis: ${await seite.textContent('.einstufung-ende h1')}`)
    await seite.click('.abschluss-weiter')
    await seite.waitForSelector('.szene')
    await seite.waitForTimeout(500)
    await bild('danach')
  },
  async wiederholen({ seite, bild, pruefe }) {
    await laden(seite, await sicherung({ ids: idsVon(1, 'Begrüßung').slice(0, 3), faellig: true }))
    // Drei Wörter, in beiden Richtungen fällig: heute kommt je nur eine, die andere morgen
    await seite.waitForSelector('.tab-zahl:has-text("3")')
    await seite.click('.tab:has-text("Vokabeln")')
    await seite.waitForSelector('.wiederholen-karte:not(:disabled)')
    await seite.waitForTimeout(400)
    await bild('start', { fullPage: true })
    await seite.click('.wiederholen-karte')
    for (let i = 0; i < 25 && !(await seite.$('.ende')); i++) {
      await seite.waitForSelector('.karte')
      // Jede Antwort richtig, sonst kommt die Karte heute noch einmal
      const frage = (await seite.textContent('.karte .wort')).trim()
      const w = woerter.filter((x) => [x.hil, x.de].includes(frage))
      const loesungen = w.map((x) => (x.hil === frage ? x.de : x.hil))
      if (await seite.$('.option')) await seite.locator('.option').filter({ hasText: new RegExp(`^\\d(${loesungen.map((l) => l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})$`) }).first().click()
      else {
        await seite.fill('.eingabe', loesungen[0].split(';')[0])
        await seite.press('.eingabe', 'Enter')
      }
      await seite.waitForSelector('.antwort-fuss')
      if (i < 2) await bild(`antwort${i}`)
      await seite.click('.antwort-fuss .haupt')
      await seite.waitForTimeout(120)
    }
    await seite.waitForSelector('.ende')
    await bild('ende')
    const ende = await seite.textContent('.ende')
    pruefe(ende.includes('3Karten') && ende.includes('3 Karten warten deshalb bis morgen'), ende)
    await seite.click('.ende .haupt')
    await seite.waitForFunction(() => !document.querySelector('.tab-zahl'))
  },
  // Tab „Vokabeln“: Sets, Karteikarten (Wischen), Test, Zuordnen, Lernen mit neuen Wörtern
  async vokabeln({ seite, bild, pruefe, geraet }) {
    await laden(seite, await sicherung({ ids: idsVon(1, 'Begrüßung', 'Grundwörter', 'Zahlen'), grammatikIds: ['g1-satzbau', 'g2-fragen'] }))
    await seite.click('.tab:has-text("Vokabeln")')
    await seite.waitForSelector('.set-zeile')
    await seite.waitForTimeout(500)
    await bild('1-sets')
    const zahl = await seite.$$eval('.vk-gruppe .set-zeile', (z) => z.length)
    pruefe(zahl === 4, `erreichte Sets: ${zahl}`)
    for (const g of ['Thema', 'Stufe', 'Linie']) {
      await seite.click(`.segmente button:has-text("${g}")`)
      await seite.waitForTimeout(350)
      await bild(`2-${g}`)
    }
    await seite.click('.vk-alle')
    await seite.waitForFunction(() => document.querySelectorAll('.vk-gruppe .set-zeile').length > 30)
    await seite.click('.vk-alle')
    await seite.click('.set-zeile:has-text("La Paz")')
    await seite.waitForSelector('.set-ansicht')
    await seite.waitForTimeout(300)
    await bild('3-set')
    // Karteikarten: erste wischen, Rest mit Knöpfen
    await seite.click('.set-modus.m-karten')
    await seite.waitForSelector('.kk')
    await bild('4-karte')
    await seite.click('.kk-huelle')
    await seite.waitForTimeout(550)
    await bild('5-karte-hinten')
    const k = await (await seite.$('.kk-huelle')).boundingBox()
    await seite.mouse.move(k.x + 200, k.y + 100)
    await seite.mouse.down()
    await seite.mouse.move(k.x + 130, k.y + 100, { steps: 4 })
    await seite.mouse.move(k.x + 60, k.y + 100, { steps: 4 })
    await bild('6-wischen')
    await seite.mouse.up()
    await seite.waitForSelector('.wh-zaehler:has-text("1/15")')
    for (let i = 1; i < 15; i++) {
      await seite.click('.antwort-fuss .haupt') // erst umdrehen
      await seite.click('.selbst-wahl .ja')
      await seite.waitForSelector(i < 14 ? `.wh-zaehler:has-text("${i + 1}/15")` : '.spiel-ende')
      await seite.waitForTimeout(40)
    }
    pruefe((await seite.textContent('.spiel-ende')).includes('14/15'), await seite.textContent('.spiel-ende'))
    await bild('7-karten-ende')
    await seite.click('.schliessen')
    // Test
    await seite.click('.set-modus.m-test')
    for (let i = 0; i < 15; i++) {
      await seite.waitForSelector('.aufgabe .gross')
      const art = await loese(seite, i === 3 ? 'falsch' : 'richtig')
      if (i < 2) await bild(`8-test-${art}`)
      await weiter(seite)
    }
    await seite.waitForSelector('.spiel-ende')
    pruefe((await seite.textContent('.spiel-ende')).includes('14 von 15'), await seite.textContent('.spiel-ende'))
    await bild('9-test-ende')
    await seite.click('.schliessen')
    // Zuordnen
    await seite.click('.set-modus.m-zuordnen')
    const [links, rechts] = await seite.$$eval('.paare > div', (d) => d.map((x) => [...x.children].map((b) => b.textContent)))
    for (const [i, l] of links.entries()) {
      const j = rechts.findIndex((r) => woerter.some((w) => w.hil === l && w.de === r))
      await seite.click(`.paare > div:nth-child(1) > button:nth-child(${i + 1})`)
      if (i === 3) await bild('10-zuordnen')
      await seite.click(`.paare > div:nth-child(2) > button:nth-child(${j + 1})`)
    }
    await seite.waitForSelector('.spiel-ende')
    pruefe((await seite.textContent('.spiel-ende')).includes('erste Bestzeit'), 'Bestzeit fehlt')
    await bild('11-zuordnen-ende')
    await seite.click('.schliessen')
    await seite.waitForSelector('.set-modus.m-zuordnen:has-text("Bestzeit")')
    // Lernen mit neuen Wörtern in einem noch nicht gelernten Set
    if (geraet === 'iphone') await seite.click('.set-zurueck')
    await seite.click('.set-zeile:has-text("Mandurriao")')
    await seite.click('.set-modus.m-lernen')
    await seite.click('.ende .haupt:has-text("neue Wörter lernen")')
    await seite.waitForSelector('.marke.neu')
    await bild('12-lernen-neu')
  },
  // Prüfmodus für Muttersprachler: beurteilen, Korrektur eintragen, Datei bekommen und einarbeiten
  async pruefen({ seite, bild, pruefe, url, geraet }) {
    const stand = () => seite.evaluate(() => JSON.parse(localStorage.getItem('pruefung')))
    const teil = (gruppe, n = 1) => seite.click(`.vk-gruppe:has(h2:text-is("${gruppe}")) .set-zeile:nth-child(${n})`)
    const zahl = (gruppe, n = 1) => seite.textContent(`.vk-gruppe:has(h2:text-is("${gruppe}")) .set-zeile:nth-child(${n}) .set-zahl`)
    // Stand aus der ersten Fassung der Seite: ohne Text und Zeitpunkt. Er muss weiter zählen
    await seite.goto(`${url}?review`)
    await seite.waitForSelector('.pruefmodus')
    const leer = await zahl('Similar words')
    await seite.evaluate(() => localStorage.setItem('pruefung', JSON.stringify({ name: 'Test', ergebnisse: { 'v-wollen': { urteil: 'gut' } } })))
    await seite.reload()
    await seite.waitForSelector('.pruefmodus')
    pruefe(leer.startsWith('0/') && (await zahl('Similar words')) === leer.replace('0/', '1/'), `alter Stand zählt nicht: ${await zahl('Similar words')}`)
    await bild('1-start', { fullPage: true })
    const deutsch = /\b(und|Lektion|Zusatz|Vokabelliste|abgerufen|Nord-Iloilo)\b/
    pruefe(!deutsch.test(await seite.textContent('.pruefmodus')), 'Deutsches auf der Startseite')
    pruefe((await seite.$$('.vk-gruppe:has(h2:text-is("Grammar lessons")) .set-zeile')).length === 21, 'Grammatik-Halte fehlen')
    await teil('Similar words')
    await seite.waitForSelector('.pruef-paar')
    await seite.waitForTimeout(350)
    await bild('2-vergleich')
    pruefe(!(await seite.textContent('.pruef-paar')).includes('luyag'), 'Beantwortetes kommt noch einmal')
    await seite.click('.schliessen')
    // Sätze: richtig, falsch mit Korrektur, zurück und ansehen, unsicher, halb getippt schließen
    await teil('Sentences')
    await seite.waitForTimeout(350)
    await bild('2-satz')
    const erster = await seite.textContent('.aufgabe .hil')
    await seite.click('.u-gut')
    await seite.waitForTimeout(80)
    await seite.click('.u-falsch')
    await seite.fill('.lektion-fuss .eingabe', 'Maayo guid')
    await seite.waitForTimeout(400)
    await bild('3-korrektur')
    await seite.click('.lektion-fuss .haupt')
    await seite.click('.modus-chip')
    pruefe((await seite.inputValue('.lektion-fuss .eingabe')) === 'Maayo guid', 'Korrektur ist nach „Previous“ weg')
    await seite.click('.lektion-fuss .haupt')
    await seite.click('.u-unsicher')
    await seite.click('.u-selten')
    await seite.fill('.lektion-fuss .eingabe', 'halb getippt')
    await seite.reload() // als wäre das Handy ausgegangen
    await seite.waitForSelector('.pruefmodus')
    pruefe((await zahl('Sentences')).startsWith('4/'), `nach dem Neuladen: ${await zahl('Sentences')}`)
    pruefe(Object.values((await stand()).ergebnisse).some((b) => b.besser === 'halb getippt'), 'Halb getippte Korrektur verloren')
    // Zweiter Tab darf nichts überschreiben
    const zweite = await seite.context().newPage()
    await zweite.goto(`${url}?review`)
    await zweite.waitForSelector('.pruefmodus')
    await teil('Words')
    await seite.click('.u-gut')
    await zweite.click('.vk-gruppe:has(h2:text-is("Words")) .set-zeile:nth-child(2)')
    await zweite.click('.u-gut')
    await zweite.waitForTimeout(100)
    await zweite.close()
    await seite.click('.u-gut')
    await seite.click('.schliessen')
    pruefe((await zahl('Words')).startsWith('2/') && (await zahl('Words', 2)).startsWith('1/'), 'Zwei Tabs überschreiben sich')
    // Grammatik: Erklärkarte mit Tabelle, Beispiel, Übung
    await teil('Grammar lessons', 2)
    await seite.waitForSelector('.pruef-karte')
    await seite.waitForTimeout(350)
    await bild('4-grammatik-karte', { fullPage: true })
    let [karten, uebungen, saetze, n] = [0, 0, 0, 0]
    for (; n < 80 && !(await seite.$('.spiel-ende')); n++) {
      const art = (await seite.$('.pruef-karte')) ? 'karte' : (await seite.textContent('.aufgabe .pruef-quelle')) === 'Exercise' ? 'uebung' : 'satz'
      if (art === 'karte' && ++karten === 4) {
        await seite.waitForTimeout(400)
        await bild('4-grammatik-tabelle', { fullPage: true })
      }
      if (art === 'uebung' && ++uebungen === 1) {
        await seite.waitForTimeout(400)
        await bild('5-grammatik-uebung')
      }
      if (art === 'satz' && ++saetze === 1) {
        await seite.waitForTimeout(400)
        await bild('5-grammatik-satz')
      }
      const [unten, hoch] = await seite.evaluate(() => [document.querySelector('.pruef-urteile').getBoundingClientRect().bottom + scrollY, document.documentElement.scrollHeight])
      if (unten > hoch + 1) pruefe(false, `Antworten bei Stück ${n} nicht erreichbar`)
      if (deutsch.test(await seite.textContent('.aufgabe'))) pruefe(false, `Deutsches bei Stück ${n}`)
      await seite.click('.u-gut')
      await seite.waitForTimeout(30)
    }
    pruefe(karten === 5 && uebungen === 1 && saetze > 13, `Grammatik: ${karten} Karten, ${uebungen} Übungen, ${saetze} Sätze`)
    await seite.click('.spiel-ende .haupt')
    pruefe((await zahl('Grammar lessons', 2)) === `${n}/${n}`, `Grammatik-Stand ${await zahl('Grammar lessons', 2)}`)
    await seite.waitForSelector('.pruef-offen')
    await seite.waitForTimeout(300)
    await bild('6-senden')
    // Verschicken: am Handy über das Teilen-Menü, sonst als Download
    let text
    if (geraet === 'iphone') {
      await seite.evaluate(() => {
        navigator.canShare = () => true
        navigator.share = async ({ files }) => {
          if (!window.zweimal) { window.zweimal = true; throw new DOMException('', 'AbortError') }
          window.geteilt = { name: files[0].name, type: files[0].type, text: await files[0].text() }
        }
      })
      await seite.click('.pruef-regeln .haupt')
      pruefe(await seite.$('.pruef-offen'), 'Abgebrochenes Teilen gilt als gesendet')
      await seite.click('.pruef-regeln .haupt')
      await seite.waitForFunction(() => window.geteilt)
      const g = await seite.evaluate(() => window.geteilt)
      pruefe(g.name.endsWith('.txt') && g.type.startsWith('text/plain'), `Android teilt das nicht: ${g.name} ${g.type}`)
      text = g.text
    } else {
      const [d] = await Promise.all([seite.waitForEvent('download'), seite.click('.pruef-regeln .haupt')])
      text = readFileSync(await d.path(), 'utf8')
    }
    await seite.waitForSelector('.pruef-regeln .meldung')
    pruefe(!(await seite.$('.pruef-offen')), 'Nach dem Senden steht noch „not sent yet“ da')
    const e = JSON.parse(text)
    pruefe(e.ergebnisse.length === 1 + 4 + 3 + n && e.ergebnisse.every((x) => x.hil) && e.ergebnisse[1].hil === erster && e.ergebnisse[2].besser === 'Maayo guid', `Datei: ${e.ergebnisse.length} Antworten`)
    // Einarbeiten, danach müssen die Daten weiter in Ordnung sein
    const ordner = mkdtempSync(join(tmpdir(), 'pruefung-'))
    const kopie = join(ordner, 'data')
    cpSync(new URL('../../data/', import.meta.url).pathname, kopie, { recursive: true })
    const datei = join(ordner, 'antworten.txt')
    writeFileSync(datei, text)
    execFileSync('node', ['scripts/pruefung-einarbeiten.mjs', datei], { env: { ...process.env, DATEN: `${kopie}/` } })
    execFileSync('node', ['scripts/check-data.mjs'], { env: { ...process.env, DATEN: `${kopie}/` } })
    const lies = (f) => JSON.parse(readFileSync(join(kopie, f), 'utf8'))
    pruefe(lies('saetze/linie1.json').find((x) => x.hil === erster).muttersprachler_geprueft, 'Prüfung nicht eingearbeitet')
    pruefe(lies('aehnlich/gruppen.json').find((x) => x.id === 'wollen').muttersprachler_geprueft, 'Vergleich nicht eingearbeitet')
    pruefe(lies('grammatik/g2-fragen.json').muttersprachler_geprueft, 'Grammatik nicht eingearbeitet')
    pruefe(lies('pruefung/offen.json').length === 2, 'Korrekturen fehlen')
    // Alles weg: aus der Datei zurückholen und weitermachen
    await seite.evaluate(() => localStorage.clear())
    await seite.reload()
    await seite.waitForSelector('.pruefmodus')
    pruefe((await zahl('Sentences')).startsWith('0/'), 'Leeren hat nicht geklappt')
    await seite.setInputFiles('.pruef-notfall input', datei)
    await seite.waitForFunction(() => document.querySelector('.pruef-regeln .meldung')?.textContent.includes('back'))
    pruefe((await zahl('Sentences')).startsWith('4/') && (await zahl('Grammar lessons', 2)) === `${n}/${n}`, 'Zurückholen unvollständig')
  },
  async sicherung({ seite, bild }) {
    // Laden, während das Profil offen ist: neue Stempel entstehen, ohne dass das Profil abstürzt
    await einstellungen(seite)
    await seite.setInputFiles('input[type=file]', await sicherung({ ids: idsVon(1, 'Begrüßung', 'Grundwörter') }))
    await seite.waitForSelector('.meldung')
    await seite.click('.zurueck')
    await seite.waitForSelector('.klappe-kopf:has-text("2/7")') // Stempel nach dem Laden
    await bild('geladen')
    await seite.click('.abgleich-zeile') // führt auch zu den Einstellungen
    await seite.setInputFiles('input[type=file]', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('kaputt') })
    await seite.waitForSelector('.meldung.fehler')
    // Englisch, Tagesziel
    await seite.click('.segmente button:has-text("English")')
    await seite.waitForSelector('.tab:has-text("Learn")')
    await seite.click('.tab:has-text("Learn")')
    await seite.waitForSelector('.szene')
    await seite.waitForTimeout(500)
    await bild('englisch')
  },
}
const orte = { grammatik: 4185, einstufung: 4186, wiederholen: 4187, sicherung: 4188, vokabeln: 4189, pruefen: 4190 }
await laufen(teil, orte[teil], ['iphone', 'd1280'], ablaeufe[teil])
