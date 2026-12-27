// Wiederholen mit zwei Stufen: wischen, antworten, „Rückgängig“. Vor und nach dem Zurücknehmen wird die ganze Datenbank verglichen.
//   node tests/ablauf/rueckgaengig.mjs wischen | antworten
import { idsVon, laden, laufen, sicherung, woerter } from './gemeinsam.mjs'

const teil = process.argv[2] ?? 'wischen'
const ids = idsVon(1, 'Begrüßung').slice(0, 3)
const wort = (hil) => woerter.find((w) => w.hil === hil)

/** Alles Gespeicherte: Karten mit Terminen, Protokoll (daraus kommen Punkte und Serie), Einstellungen samt Verwechslungen */
const daten = (seite) =>
  seite.evaluate(async () => {
    const d = await new Promise((r) => { const o = indexedDB.open('hiligaynon-trainer'); o.onsuccess = () => r(o.result) })
    const aus = {}
    for (const t of ['karten', 'lernlog', 'lektionslog', 'einstellungen'])
      aus[t] = await new Promise((r) => { const o = d.transaction(t).objectStore(t).getAll(); o.onsuccess = () => r(o.result) })
    d.close()
    return JSON.stringify(aus)
  })

await laufen(`rueckgaengig-${teil}`, teil === 'wischen' ? 4191 : 4192, ['iphone', 'd1280'], async ({ seite, bild, pruefe, geraet }) => {
  const handy = geraet === 'iphone'
  const stand = async (n) => seite.waitForSelector(`.wh-zaehler[data-stand="${n}"]`)
  const protokoll = async () => JSON.parse(await daten(seite)).lernlog.toSorted((a, b) => a.zeit - b.zeit)
  const oeffnen = async () => {
    await seite.click('.tab:has-text("Vokabeln")')
    await seite.click('.wiederholen-karte:not(:disabled)')
  }
  const wisch = async (weite, schritte = 8, loslassen = true) => {
    const k = await (await seite.$('.kk-huelle')).boundingBox()
    const [x, y] = [k.x + k.width / 2, k.y + 60]
    await seite.mouse.move(x, y)
    await seite.mouse.down()
    await seite.mouse.move(x + weite, y, { steps: schritte })
    if (loslassen) await seite.mouse.up()
  }
  const lade = async (modus, richtung) =>
    laden(seite, await sicherung({ ids, faellig: true, einstellungen: { lernmodus: modus, richtung } }))

  if (teil === 'wischen') {
    await lade('aufdecken', 'hil-de')
    await oeffnen()
    await stand('0/3')
    const anfang = await daten(seite)
    pruefe(!(await seite.$('.rueckgaengig')), 'Rückgängig steht schon vor der ersten Antwort da')
    await seite.waitForTimeout(350)
    await bild('1-vorne')
    pruefe((await seite.$eval('.kk-seite.hinten', (e) => getComputedStyle(e).visibility)) === 'hidden', 'Rückseite ist vor dem Umdrehen zu sehen')
    // Nicht umgedreht: Wischen und Pfeile zählen nicht
    await wisch(180)
    await seite.keyboard.press('ArrowRight')
    await seite.waitForTimeout(350)
    pruefe((await daten(seite)) === anfang, 'Wischen vor dem Umdrehen hat etwas gespeichert')
    if (handy) await seite.click('.kk-huelle', { position: { x: 60, y: 60 } })
    else await seite.keyboard.press(' ')
    await seite.waitForSelector('.kk.gedreht')
    await seite.waitForTimeout(500)
    await bild('2-hinten')
    for (const [weite, name] of [[60, '3-rechts-halb'], [150, '4-rechts'], [-150, '5-links']]) {
      await wisch(weite, 8, false)
      await bild(name)
      // langsam zurück auf den Anfang: zählt nicht
      const k = await (await seite.$('.kk-huelle')).boundingBox()
      await seite.mouse.move(k.x + k.width / 2 - weite + (weite > 0 ? 10 : -10), k.y + 60, { steps: 6 })
      await seite.waitForTimeout(60)
      await seite.keyboard.up('Shift')
      const box = await seite.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('.kk-huelle')).transform).m41)
      if (Math.abs(box) > 25) await seite.mouse.move(195, 200, { steps: 4 })
      await seite.evaluate(() => document.querySelector('.kk-huelle').dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, isPrimary: true })))
      await seite.mouse.up()
      await seite.waitForTimeout(280)
    }
    pruefe((await daten(seite)) === anfang, 'Zurückgezogene Karte hat etwas gespeichert')
    pruefe(await seite.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Seite lässt sich seitlich schieben')

    // Erste Karte: gewusst, zurück, nicht gewusst, zurück
    // Die nächste Karte darf nie umgedreht erscheinen, auch nicht für einen Augenblick
    await seite.evaluate(() => {
      window.verraten = 0
      let nr = document.querySelector('.wh-zaehler').dataset.stand
      new MutationObserver(() => {
        const n = document.querySelector('.wh-zaehler')?.dataset.stand
        if (!n || n === nr) return
        if (parseInt(n) > parseInt(nr) && document.querySelector('.kk.gedreht')) window.verraten++
        nr = n
      }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true })
    })
    for (const weite of [150, -150]) {
      await wisch(weite)
      await stand('1/3').catch(() => stand('1/4')) // „Weiß ich nicht“ kommt heute noch einmal dran
      const l = await protokoll()
      pruefe(l.length === 1 && l[0].bewertung === (weite > 0 ? 3 : 1), `gespeichert: ${l.map((x) => x.bewertung)}`)
      if (weite > 0) await bild('6-naechste')
      if (handy) await seite.click('.rueckgaengig')
      else await seite.keyboard.press('Control+z')
      await stand('0/3')
      pruefe((await daten(seite)) === anfang, `erste Karte, ${weite > 0 ? 'gewusst' : 'nicht gewusst'}: nicht alles wie vorher`)
      pruefe(!!(await seite.$('.kk.gedreht')), 'zurückgeholte Karte liegt nicht umgedreht da')
      pruefe(!(await seite.$('.rueckgaengig')), 'Rückgängig ist nach dem Zurücknehmen noch da')
      await seite.waitForTimeout(420)
    }
    await bild('7-zurueckgeholt')
    pruefe((await seite.evaluate(() => window.verraten)) === 0, 'nächste Karte erscheint kurz umgedreht')
    // Bis zur letzten Karte, dann vom Ende zurück
    await seite.keyboard.press('ArrowRight')
    await stand('1/3')
    await seite.click('.antwort-fuss .haupt')
    await seite.click('.antwort-fuss .ja')
    await stand('2/3')
    const vorLetzter = await daten(seite)
    await seite.keyboard.press(' ')
    await seite.keyboard.press('ArrowRight')
    await seite.waitForSelector('.ende')
    await bild('8-ende')
    await seite.click('.rueckgaengig')
    await stand('2/3')
    pruefe((await daten(seite)) === vorLetzter, 'letzte Karte: nicht alles wie vorher')
    // Direkt vor dem Schließen zurückgenommen
    await seite.keyboard.press('ArrowLeft')
    await seite.waitForFunction(() => document.querySelector('.wh-zaehler')?.dataset.stand.startsWith('3/'))
    await seite.evaluate(() => { document.querySelector('.rueckgaengig').click(); document.querySelector('.schliessen').click() })
    await seite.waitForSelector('.wiederholen-karte')
    await seite.waitForTimeout(300)
    pruefe((await daten(seite)) === vorLetzter, 'Rückgängig direkt vor dem Schließen: nicht alles wie vorher')
    // Direkt nach dem Wischen geschlossen: gespeichert, und zwar einmal
    await seite.click('.wiederholen-karte:not(:disabled)')
    await seite.waitForSelector('.kk-huelle')
    await seite.keyboard.press(' ')
    await seite.waitForSelector('.antwort-fuss .ja')
    await seite.evaluate(() => { const j = document.querySelector('.antwort-fuss .ja'); j.click(); j.click(); document.querySelector('.schliessen').click() })
    await seite.waitForSelector('.wiederholen-karte')
    await seite.waitForTimeout(400)
    pruefe((await protokoll()).length === 3, `nach schnellem Schließen ${(await protokoll()).length} statt 3 Antworten`)
    return
  }

  // Tippen: kleiner Tippfehler zählt als gewusst, „War doch richtig“, Verwechslung wird mit zurückgenommen
  await lade('tippen', 'hil-de')
  await oeffnen()
  await stand('0/3')
  const frage = async () => wort((await seite.textContent('.karte .wort.hil')).trim())
  const tippe = async (text) => {
    await seite.fill('.eingabe', text)
    await seite.press('.eingabe', 'Enter')
    await seite.waitForSelector('.antwort-fuss')
  }
  const anfang = await daten(seite)
  const erstes = await frage()
  const anderes = woerter.find((w) => ids.includes(w.id) && w.id !== erstes.id && w.de !== erstes.de)
  await tippe(anderes.de.split(/[;,]/)[0])
  pruefe(!!(await seite.$('.doch-richtig')), '„War doch richtig“ fehlt')
  await seite.waitForTimeout(200)
  await bild('1-falsch', { fullPage: true })
  pruefe((await daten(seite)).includes('paar:'), 'Verwechslung nicht gemerkt')
  await seite.keyboard.press('Enter')
  await stand('1/4').catch(() => stand('1/3'))
  // Die nächste ist schon beantwortet, aber noch offen: Auch das wird zurückgelegt
  await tippe('xyzxyz')
  await seite.click('.rueckgaengig')
  await stand('0/3')
  pruefe((await daten(seite)) === anfang, 'nach falscher Antwort: nicht alles wie vorher')
  pruefe((await frage()).id === erstes.id, 'nicht dieselbe Karte zurück')
  await tippe(anderes.de.split(/[;,]/)[0])
  await seite.click('.doch-richtig')
  await stand('1/3')
  let l = await protokoll()
  pruefe(l.length === 1 && l[0].bewertung === 3 && !(await daten(seite)).includes('paar:'), `„War doch richtig“: ${l.map((x) => x.bewertung)}`)
  // Kleiner Tippfehler
  const zweites = await frage()
  // Unter vier Buchstaben („gut“) zählt kein Tippfehler; welches Wort zuerst kommt, hängt vom Tag ab. Englisch gilt genauso
  const lang = `${zweites.de};${zweites.en}`.split(/[;,(]/).map((t) => t.trim()).find((t) => /^[a-zäöüß ]{4,}$/i.test(t))
  await tippe(lang.slice(0, 2) + 'x' + lang.slice(2))
  const text = await seite.textContent('.rueckmeldung')
  pruefe(text.includes('Fast richtig') && text.includes('Zählt als gewusst'), `Tippfehler: ${text}`)
  pruefe(!(await seite.$('.doch-richtig')), '„War doch richtig“ steht bei einer gewussten Antwort')
  await bild('2-tippfehler')
  await seite.click('.antwort-fuss .haupt')
  await stand('2/3')
  l = await protokoll()
  pruefe(l[1]?.bewertung === 3, `Tippfehler gespeichert als ${l[1]?.bewertung}`)
  // Vor „Weiter“ geschlossen: zählt trotzdem
  await seite.click('.weiss-nicht')
  await seite.waitForSelector('.antwort-fuss')
  pruefe(!(await seite.$('.doch-richtig')), '„War doch richtig“ steht nach „Weiß ich nicht“')
  await seite.click('.schliessen')
  await seite.waitForSelector('.wiederholen-karte')
  l = await protokoll()
  pruefe(l.length === 3 && l[2].bewertung === 1, `Schließen vor „Weiter“: ${l.map((x) => x.bewertung)}`)

  // Auswahl: nur „Weiter“
  await laden(seite, await sicherung({ ids: idsVon(1, 'Grundwörter').slice(0, 2), faellig: true }))
  await oeffnen()
  await seite.click('.modus-chip')
  await seite.click('.lektion-schalter .segmente button:has-text("Auswahl")')
  await seite.waitForSelector('.option')
  await seite.click('.option')
  await seite.waitForSelector('.antwort-fuss')
  pruefe((await seite.$$('.antwort-fuss button')).length === 1, 'bei Auswahl steht mehr als „Weiter“ da')
  await seite.waitForTimeout(200)
  await bild('3-auswahl')
})
