// Kleine Dinge aus dem Nachtauftrag vom 28.12.: Suche im Wörterbuch, neue Wörter aus einem Set, Sprache beim ersten Start,
// Erinnerung an die Sicherung, keine Scrollleiste, Himmel über dem Lektionsende
import { idsVon, laden, laufen, lektionLoesen, sicherung, starten } from './gemeinsam.mjs'

await laufen('kleinigkeiten', 4196, ['iphone', 'd1280'], async ({ seite, kontext, bild, pruefe, geraet, url }) => {
  // Sprache beim ersten Start: deutsches Handy Deutsch, sonst Englisch; wer schon gelernt hat, behält Deutsch
  pruefe((await seite.textContent('.tab')).includes('Lernen'), 'Deutsches Gerät startet nicht auf Deutsch')
  const fremd = await kontext.browser().newContext({ locale: 'en-US', viewport: seite.viewportSize(), serviceWorkers: 'block' })
  await fremd.route(/dexie\.cloud/, (r) => r.abort())
  const en = await fremd.newPage()
  await en.goto(url)
  await en.waitForSelector('.szene')
  pruefe((await en.textContent('.tabs')).includes('Dictionary'), 'Englisches Gerät startet nicht auf Englisch')
  // Bestehender Nutzer ohne gespeicherte Wahl auf einem englischen Gerät
  await en.evaluate(async () => {
    localStorage.removeItem('sprache-start')
    const db = await new Promise((r, x) => { const o = indexedDB.open('hiligaynon-trainer'); o.onsuccess = () => r(o.result); o.onerror = x })
    const t = db.transaction('einstellungen', 'readwrite')
    t.objectStore('einstellungen').put({ schluessel: 'tagesziel', wert: 20 })
    await new Promise((r) => { t.oncomplete = r })
    db.close()
  })
  await en.reload()
  await en.waitForSelector('.szene')
  pruefe((await en.textContent('.tabs')).includes('Wörterbuch'), 'Bestehender Nutzer verliert sein Deutsch')
  await fremd.close()

  await laden(seite, await sicherung({ ids: idsVon(1, 'Begrüßung', 'Grundwörter', 'Zahlen'), grammatikIds: ['g1-satzbau', 'g2-fragen', 'g2b-gusto'], tage: 9 }))
  if (geraet === 'iphone' && !process.env.ANDROID)
    pruefe(await seite.evaluate(() => getComputedStyle(document.querySelector('.rolle')).scrollbarWidth !== 'auto' || getComputedStyle(document.querySelector('.rolle'), '::-webkit-scrollbar').display === 'none'), 'Scrollleiste nicht ausgeblendet')

  // Erinnerung: kommt einmal, beim nächsten Öffnen nicht wieder
  await seite.reload()
  await seite.waitForSelector('.sicherungs-hinweis', { timeout: 25000 })
  await seite.locator('.sicherungs-hinweis').scrollIntoViewIfNeeded()
  await seite.waitForTimeout(500)
  await bild('erinnerung')
  await seite.click('.sicherungs-hinweis .schliessen')
  await seite.reload()
  await seite.waitForSelector('.szene')
  await seite.waitForTimeout(8000)
  pruefe(!(await seite.$('.sicherungs-hinweis')), 'Die Erinnerung kommt gleich wieder')

  // Wörterbuch
  await seite.click('.tab:has-text("Wörterbuch")')
  await seite.fill('.suchfeld input', 'water')
  await seite.waitForTimeout(300)
  pruefe((await seite.textContent('.wb-hil')) === 'tubig', `„water“ zeigt zuerst ${await seite.textContent('.wb-hil')}`)
  await seite.click('.wb-zeile')
  await bild('water')
  await seite.click('.tab:has-text("Vokabeln")')
  await seite.click('.tab:has-text("Wörterbuch")')
  pruefe((await seite.inputValue('.suchfeld input')) === 'water', 'Die Suche ist nach dem Tabwechsel weg')
  await seite.fill('.suchfeld input', 'hulat')
  await seite.waitForTimeout(300)
  await seite.click('.wb-zeile')
  pruefe(!(await seite.textContent('.wb-meta')).includes('Substantiv'), 'hulat (warten) steht noch als Substantiv da')
  pruefe(await seite.$eval('.wb-quelle', (e) => !e.open), 'Quelle und Notizen sind nicht eingeklappt')
  await seite.fill('.suchfeld input', '')

  // Lektionsende: Himmel bis über den Rand
  await seite.click('.tab:has-text("Lernen")')
  await seite.waitForSelector('.szene')
  await seite.waitForTimeout(600)
  if (await seite.$('.halt-info.unterwegs')) await seite.waitForSelector('.halt-info:not(.unterwegs)', { timeout: 12000 })
  await starten(seite, 'Multiple Choice')
  await lektionLoesen(seite)
  if (await seite.$('.abschluss-sonne')) {
    await seite.waitForTimeout(3600)
    await bild('ende')
    const [rand, oben] = await seite.evaluate(() => {
      const hex = getComputedStyle(document.documentElement).getPropertyValue('--rand').trim()
      return [hex, document.querySelector('.abschluss-sonne').getBoundingClientRect().top]
    })
    pruefe(!/f7f2e8/i.test(rand), `Über dem Himmel ist noch Sand (${rand}, ${oben})`)
  } else pruefe(false, 'Kein Sonnenaufgang am Lektionsende')
  await seite.click('.abschluss-weiter')
  await seite.waitForSelector('.szene')

  // Neue Wörter aus einem Set: drei vorstellen, dann abfragen
  await seite.click('.tab:has-text("Vokabeln")')
  await seite.click('.vk-alle')
  await seite.waitForFunction(() => document.querySelectorAll('.vk-gruppe .set-zeile').length > 30)
  await seite.locator('.vk-gruppe .set-zeile').last().click()
  await seite.click('.set-modus.m-lernen')
  for (let i = 0; i < 3; i++) {
    await seite.waitForSelector('.neu-wort')
    if (!i) await seite.waitForTimeout(700).then(() => bild('vorstellen'))
    await seite.click('.lektion-fuss .haupt')
    await seite.waitForTimeout(150)
  }
  pruefe(!(await seite.$('.neu-wort')), 'Nach drei neuen Wörtern wird nicht abgefragt')
  await seite.waitForTimeout(500)
  await bild('danach')
})
