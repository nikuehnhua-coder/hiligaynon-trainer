// Stau hinter dem Jeepney in der echten App: Kamerafahrt einmal am Tag, Auflösen nach Lektion und Stopp, Schalter, Ausfall.
// Der Stau liest nur: Karten, Protokolle und Punkte müssen vorher und nachher gleich sein.
import { lernstand } from '../daten/lesen.mjs'
import { einstellungen, laden, laufen, lektionLoesen, starten } from './gemeinsam.mjs'

/** `lernen`: Fahrt, Lektion, Stopp · `ausfall`: Schalter, Absturz, Prüfseite. Zusammen laufen beide nebeneinander (alle.mjs) */
const teil = process.argv[2]
const datei = (tage) => ({ name: 'sicherung.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(lernstand(-tage))) })
const stand = (seite) =>
  seite.evaluate(async () => {
    const db = await new Promise((f) => (indexedDB.open('hiligaynon-trainer').onsuccess = (e) => f(e.target.result)))
    const alle = (n) => new Promise((f) => (db.transaction(n).objectStore(n).getAll().onsuccess = (e) => f(e.target.result)))
    const l = [await alle('karten'), await alle('lernlog'), await alle('lektionslog'), (await alle('einstellungen')).filter((e) => e.schluessel !== 'jeepneyBei')]
    db.close()
    return JSON.stringify(l)
  })
const wagen = (seite) => seite.$$eval('.st-wagen', (l) => new Set(l.map((e) => e.dataset.stau)).size)
// Die App öffnet sich dort, wo sie war: vorher auf „Lernen“
const neuOeffnen = async (seite) => { await seite.locator('.tab').first().click(); await seite.reload(); await seite.waitForSelector('.neu-laden.weg', { state: 'attached' }) }

await laufen(`stau-${teil ?? 'alles'}`, teil === 'ausfall' ? 4194 : 4193, ['iphone', 'd1280'], async ({ seite, kontext, bild, pruefe, url, geraet }) => {
  pruefe((await wagen(seite)) === 0, 'Stau, obwohl es noch keine Lektion gab')
  const knopf = geraet === 'iphone' ? '.halt-info .haupt' : '.fp-karte .haupt'
  if (teil !== 'ausfall') await lernen()
  if (teil !== 'lernen') await ausfall()

  async function lernen() {
  // Drei Wochen Pause: volle Länge und Kamerafahrt, aber nur einmal am Tag
  await laden(seite, datei(21))
  await seite.waitForTimeout(500)
  const vorher = await stand(seite)
  await neuOeffnen(seite)
  await seite.waitForSelector('.st-unterwegs', { timeout: 6000 }).catch(() => pruefe(false, 'keine Kamerafahrt nach drei Wochen'))
  await seite.waitForTimeout(2500)
  await bild('1-fahrt')
  await seite.click('.st-unterzeile', { force: true, position: { x: 20, y: 5 } }).catch(() => {})
  await seite.mouse.click(200, 660)
  // Nachts dauert das Zeichnen etwas länger: meist 0,3 bis 0,4 s
  await seite.waitForSelector('.st-unterwegs', { state: 'detached', timeout: 1000 }).catch(() => pruefe(false, 'Tippen überspringt die Kamerafahrt nicht'))
  await seite.waitForTimeout(1200)
  await bild('2-drei-wochen')
  const viele = await wagen(seite)
  pruefe(viele >= 2, `nur ${viele} Fahrzeuge nach drei Wochen`)
  pruefe(/keine Lektion/.test(await seite.textContent('.strassen-pfad')), 'Hinweis auf den Stau fehlt')
  if (geraet === 'iphone') pruefe((await seite.$eval('.halt-info .st-zeile', (e) => e.getBoundingClientRect().height)) < 30, 'Hinweis braucht mehr als eine Zeile')
  await neuOeffnen(seite)
  await seite.waitForTimeout(1800)
  pruefe(!(await seite.$('.st-unterwegs')), 'Kamerafahrt kommt zweimal am selben Tag')
  pruefe((await stand(seite)) === vorher, 'Der Stau hat den Lernstand verändert')

  // Lektion machen und zurück: Ein Teil fährt los. Danach ist der Stopp geschafft und die Straße frei
  for (const runde of ['lektion', 'stopp']) {
    if (geraet === 'iphone') await starten(seite, 'Multiple Choice')
    else {
      await seite.click(knopf)
      await seite.waitForSelector('.blatt')
      await seite.click('.blatt > .haupt')
      await seite.waitForSelector('.lektion .aufgabe')
    }
    await lektionLoesen(seite)
    await seite.click('.abschluss .haupt')
    await seite.waitForSelector('.neu-laden.weg', { state: 'attached' })
    await seite.waitForTimeout(500)
    pruefe((await wagen(seite)) > 0, `${runde}: Der alte Stau ist nach der Lektion schon weg, bevor er sich auflöst`)
    await seite.waitForTimeout(2600)
    await bild(`3-${runde}`)
    await seite.waitForSelector('.st-reihe:not(.p-faehrt):not(.p-einsteigen):not(.p-jubel)', { state: 'attached', timeout: 15000 })
    if (runde === 'lektion') {
      await seite.waitForSelector('.st-ansehen', { timeout: 15000 })
      const text = await seite.textContent('.strassen-pfad')
      pruefe(!/keine Lektion/.test(text) && /wartet noch/.test(text), 'Direkt nach einer Lektion steht dort, es gebe seit Tagen keine')
    }
    if (runde === 'stopp') {
      await seite.waitForFunction(() => !document.querySelector('.st-wagen'), null, { timeout: 15000 }).catch(() => {})
      pruefe((await wagen(seite)) === 0, 'Nach dem geschafften Stopp steht noch ein Stau')
      await seite.waitForSelector('.halt-info:not(.unterwegs), .fp-karte', { timeout: 15000 })
    }
    pruefe(!!(await seite.waitForSelector(`${knopf}:enabled`, { timeout: 12000 })), `${runde}: Startknopf fehlt`)
  }
  await bild('4-frei')
  }

  async function ausfall() {
  // Ausgeschaltet: kein Fahrzeug, kein Hinweis
  await laden(seite, datei(21))
  await einstellungen(seite)
  await seite.click('label:has-text("Stau hinter dem Jeepney")')
  // Der Schalter springt erst um, wenn er gespeichert ist
  await seite.waitForSelector('label:has-text("Stau hinter dem Jeepney") input:not(:checked)')
  await seite.waitForTimeout(150)
  await neuOeffnen(seite)
  await seite.waitForTimeout(900)
  pruefe((await wagen(seite)) === 0 && !(await seite.$('.st-unterwegs')), 'Stau trotz Schalter')
  await einstellungen(seite)
  await seite.click('label:has-text("Stau hinter dem Jeepney")')

  await seite.waitForTimeout(300)
  await seite.locator('.tab').first().click()

  // Der Stau lädt nicht oder stürzt ab: normale Szene, die Lektion startet trotzdem
  for (const art of ['fehlt', 'stürzt ab']) {
    const zweite = await kontext.newPage()
    zweite.setDefaultTimeout(9000)
    await zweite.route(/AppSzene-.*\.js/, async (r) => {
      if (art === 'fehlt') return r.abort()
      const a = await r.fetch()
      const text = await a.text()
      // Die Aufstellung der Fahrzeuge schlägt beim Zeichnen fehl
      return r.fulfill({ status: 200, contentType: 'text/javascript', body: text.replace(/zebras:(?=\w+\.flatMap)/, 'zebras:window.gibtEsNicht.nichts,ohne:') })
    })
    let abgestuerzt = false
    zweite.on('console', (m) => (abgestuerzt ||= /gibtEsNicht|undefined/.test(m.text())))
    zweite.on('pageerror', () => (abgestuerzt = true))
    await zweite.goto(url)
    await zweite.waitForSelector('.neu-laden.weg', { state: 'attached', timeout: 12000 }).catch(() => pruefe(false, `Stau ${art}: Szene kommt nicht`))
    pruefe((await wagen(zweite)) === 0, `Stau ${art}: Es stehen trotzdem Fahrzeuge da`)
    await zweite.click(knopf)
    pruefe(!!(await zweite.waitForSelector('.blatt').catch(() => null)), `Stau ${art}: Lektion lässt sich nicht öffnen`)
    if (art !== 'fehlt') pruefe(abgestuerzt, 'Der Absturz wurde gar nicht ausgelöst')
    await zweite.close()
  }
  // Prüfseite der Muttersprachlerin: ohne Stau
  await seite.goto(`${url}?review`)
  await seite.waitForTimeout(1500)
  pruefe(!(await seite.$('.st-szene')), 'Stau auf der Prüfseite')
  }
})
