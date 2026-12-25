// Das Handy lädt die Seite neu (Speicher knapp) oder sie stürzt ab: Es geht genau dort weiter, Antworten bleiben, zwei Abstürze führen zur sparsamen Ansicht
import { laufen, lektionLoesen, loese, starten, weiter } from './gemeinsam.mjs'

await laufen('neustart', 4192, ['iphone', 'd1280'], async ({ seite, bild, pruefe }) => {
  const da = () => seite.waitForSelector('.neu-laden.weg', { state: 'attached' })
  const neuLaden = async (warte = da) => { await seite.reload(); await warte() }
  /** Ändert den Speicher als Letztes, nachdem die Seite sich verabschiedet hat */
  const zuletzt = (f) => seite.evaluate((t) => { const g = eval(t); addEventListener('pagehide', g); document.addEventListener('visibilitychange', g) }, `(${f})`)
  /** Wie ein Absturz: Die Seite war zu sehen und konnte sich nicht mehr verabschieden */
  const abstuerzen = () => zuletzt(() => localStorage.setItem('laeuft', sessionStorage.getItem('fenster')))
  const wo = () => seite.evaluate(() => [document.querySelector('.linien-chip.aktiv, .fp-linie.aktiv')?.textContent, document.querySelector('.halt-titel, .fp-titel, h1')?.textContent].join(' | '))
  const balken = () => seite.$eval('.fortschritt-balken span', (e) => parseFloat(e.style.width))
  await da()
  const anfang = await wo()

  // Linie und Halt
  await seite.click('.linien-chip:nth-child(3), .fp-linie:nth-child(3)')
  await seite.waitForTimeout(1200)
  await seite.evaluate(() => document.querySelectorAll('.linien-bild:not(.alt) .halt-schild.klickbar')[1]?.dispatchEvent(new MouseEvent('click', { bubbles: true })))
  await seite.waitForTimeout(900)
  const dort = await wo()
  pruefe(dort !== anfang, 'Der Testhalt wurde nicht gewählt')
  await neuLaden()
  pruefe((await wo()) === dort, `Nach dem Neuladen woanders: ${await wo()} statt ${dort}`)
  pruefe(!(await seite.$('#intro')) || (await seite.$eval('#intro', (e) => getComputedStyle(e).display === 'none')), 'Intro läuft beim Neuladen noch einmal')
  await bild('1-wieder-da')

  // Am nächsten Lerntag beginnt sie wie immer beim Jeepney
  await zuletzt(() => { const o = JSON.parse(localStorage.getItem('ort')); localStorage.setItem('ort', JSON.stringify({ ...o, tag: '2020-01-01' })) })
  await neuLaden()
  pruefe((await wo()) === anfang, `Am nächsten Tag nicht beim Jeepney: ${await wo()}`)

  // Tab
  await seite.click('.tab:has-text("Wörterbuch")')
  await neuLaden(() => seite.waitForSelector('.suchfeld input'))
  await seite.click('.tab:has-text("Lernen")')
  await da()

  // Mitten in der Lektion, einmal mit offener Rückmeldung, einmal dazwischen
  await starten(seite, 'Multiple Choice')
  for (let i = 0; i < 5; i++) { await loese(seite, i === 4 ? 'falsch' : 'richtig'); await weiter(seite) }
  const vorher = await balken()
  await neuLaden(() => seite.waitForSelector('.lektion .aufgabe'))
  pruefe(vorher > 0 && (await balken()) === vorher, `Fortschritt nach dem Neuladen ${await balken()} statt ${vorher}`)
  while ((await loese(seite)) === 'neu') await weiter(seite)
  await neuLaden(() => seite.waitForSelector('.lektion .aufgabe'))
  pruefe((await balken()) > vorher, 'Die Antwort mit offener Rückmeldung ging verloren')
  await bild('2-lektion')
  await lektionLoesen(seite)
  pruefe(!(await seite.evaluate(() => localStorage.getItem('entwurf'))), 'Entwurf bleibt nach dem Abschluss liegen')
  const log = await seite.evaluate(() => new Promise((f) => {
    indexedDB.databases().then(async (l) => {
      for (const { name } of l) {
        const db = await new Promise((g) => { const r = indexedDB.open(name); r.onsuccess = () => g(r.result) })
        if (db.objectStoreNames.contains('lektionslog')) return (db.transaction('lektionslog').objectStore('lektionslog').getAll().onsuccess = (e) => f(e.target.result))
      }
      f([])
    })
  }))
  pruefe(log.length === 1 && log[0].fehler === 1, `Lektion falsch gespeichert: ${JSON.stringify(log).slice(0, 200)}`)
  await neuLaden()
  pruefe(!(await seite.$('.lektion')), 'Die fertige Lektion beginnt nach dem Neuladen von vorn')
  await seite.waitForSelector('.halt-info:not(.unterwegs)', { timeout: 15000 })

  // Selbst verlassen heißt verwerfen
  await starten(seite, 'Multiple Choice')
  await loese(seite); await weiter(seite); await loese(seite); await weiter(seite)
  await seite.click('.schliessen')
  await seite.click('.nachfrage-verlassen')
  await da()
  pruefe(!(await seite.evaluate(() => localStorage.getItem('entwurf'))), 'Entwurf bleibt nach dem Verlassen liegen')

  // Ein Absturz: normal weiter. Der zweite kurz danach: ohne Straße, Lernen geht, und die Straße kommt auf Wunsch zurück
  await abstuerzen()
  await neuLaden()
  pruefe(!(await seite.$('.laden-neu')), 'Schon nach einem Absturz fehlt die Straße')
  await abstuerzen()
  await neuLaden(() => seite.waitForSelector('.laden-neu'))
  pruefe(!(await seite.$('.st-szene')), 'Nach zwei Abstürzen wird trotzdem gezeichnet')
  await bild('3-sparsam')
  await seite.click('.halt-info .haupt')
  await seite.waitForSelector('.blatt')
  await seite.keyboard.press('Escape')
  await seite.waitForSelector('.blatt', { state: 'detached' })
  await seite.click('.laden-neu')
  await da()
  await seite.waitForSelector('.st-szene')
  await neuLaden()
  pruefe(!(await seite.$('.laden-neu')), 'Nach „Straße wieder zeigen“ fehlt sie beim nächsten Start wieder')
})
