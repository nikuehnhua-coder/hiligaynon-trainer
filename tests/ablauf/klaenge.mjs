// Klänge und Umgebung: still bis zum ersten Tipp, dann das Richtige an der richtigen Stelle, Umgebung nur auf der Straße, Schalter, Prüfseite völlig still.
// Was ausgelöst wurde, schreibt die App selbst mit (performance.mark „klang …“, „umgebung …“). Zu hören ist nichts.
import { chromium, devices, webkit } from '../stumm.mjs'
import { einstellungen, idsVon, laden, laufen, lektionLoesen, server, sicherung, starten } from './gemeinsam.mjs'

/** Test-Chromium kann kein AAC: Dort gibt es für jede Datei eine Sekunde Stille */
const ersatz = () => { window.ersatzton = true }
await laufen('klaenge', 4199, process.env.GERAET ? [process.env.GERAET] : ['iphone', 'd1280'], async ({ seite, kontext, bild, pruefe }) => {
  await kontext.addInitScript(ersatz)
  const marken = () => seite.evaluate(() => performance.getEntriesByType('mark').map((m) => m.name).filter((n) => /^(klang|umgebung) /.test(n)))
  const leeren = () => seite.evaluate(() => performance.clearMarks())
  const kam = async (muster, was, ms = 5000) => {
    for (const bis = Date.now() + ms; Date.now() < bis; await seite.waitForTimeout(80)) if ((await marken()).some((m) => muster.test(m))) return
    pruefe(false, `${was} fehlt, gekommen ist: ${await marken()}`)
  }
  await seite.reload()
  await seite.waitForSelector('.halt-info .haupt')
  await seite.waitForTimeout(1500)
  pruefe(!(await marken()).length, `Ton vor dem ersten Tipp: ${await marken()}`)

  // Eine Lektion: Klopfen, richtig steigt, falsch, am Ende das Jingle; keine Umgebung
  await starten(seite, 'Multiple Choice')
  await kam(/^klang beginn$/, 'Klopfen zum Beginn')
  await lektionLoesen(seite, { 12: 'falsch' })
  const l = await marken()
  for (const n of ['richtig-1', 'richtig-2', 'richtig-3']) pruefe(l.includes(`klang ${n}`), `${n} fehlt: ${l}`)
  pruefe(l.some((m) => m.startsWith('klang falsch')), 'nach einem Fehler kein Klang')
  const stelle = l.findIndex((m) => m.startsWith('klang falsch'))
  pruefe(l.slice(stelle + 1).find((m) => m.startsWith('klang richtig')) === 'klang richtig-1', 'nach einem Fehler geht es nicht wieder unten los')
  await kam(/^klang (geschafft|halt|linie)$/, 'Jingle am Ende')
  await kam(/^klang muenzen/, 'Münzen zur neuen Serie', 9000)
  pruefe((await marken()).filter((m) => /^klang (geschafft|fehlerfrei|halt|linie)$/.test(m)).length === 1, `mehr als ein Jingle: ${await marken()}`)
  pruefe(!(await marken()).some((m) => m.startsWith('umgebung')), 'Umgebung in der Lektion')
  await seite.click('.abschluss .haupt')

  // Wiederholen: umdrehen, rechts, links, zurück, alles geschafft
  await laden(seite, await sicherung({ ids: idsVon(1, 'Grundwörter').slice(0, 2), faellig: true, einstellungen: { lernmodus: 'aufdecken', richtung: 'hil-de' } }))
  await seite.click('.tab:has-text("Vokabeln")')
  await seite.click('.wiederholen-karte:not(:disabled)')
  await seite.waitForSelector('.kk')
  await seite.waitForTimeout(1200)
  await leeren()
  await seite.keyboard.press('Space')
  await kam(/umdrehen/, 'Umdrehen')
  await seite.keyboard.press('ArrowRight')
  await kam(/rechts/, 'Weiß ich')
  await seite.click('.rueckgaengig')
  await kam(/rueckgaengig/, 'Rückgängig')
  for (let i = 0; i < 2; i++) {
    await seite.waitForTimeout(500)
    if (await seite.$('.kk:not(.gedreht)')) await seite.keyboard.press('Space')
    await seite.waitForTimeout(350)
    await seite.keyboard.press('ArrowRight')
  }
  await kam(/tagfertig/, 'Alles für heute')

  // Schalter: Klänge aus heißt still
  await seite.click('.ende button:last-of-type')
  await einstellungen(seite)
  for (const n of ['Klänge', 'Musik', 'Umgebung']) pruefe(await seite.locator('.zeile', { hasText: n }).first().locator('input').isChecked(), `${n} ist nicht von Anfang an ein`)
  await seite.locator('.zeile', { hasText: 'Klänge' }).first().scrollIntoViewIfNeeded()
  await bild('schalter')
  await seite.locator('.zeile', { hasText: 'Klänge' }).first().locator('input').click()
  await seite.click('.tab:has-text("Lernen")')
  await leeren()
  await starten(seite, 'Multiple Choice')
  await lektionLoesen(seite, { 12: 'falsch' })
  await seite.waitForTimeout(1500)
  pruefe(!(await marken()).length, `Klänge trotz ausgeschaltetem Schalter: ${await marken()}`)
})

// Mit Musik und Umgebung (die sind in den übrigen Tests abgeschaltet), dazu der Start und die Prüfseite
const s = await server(4199)
let schlecht = 0
for (const [name, art, optionen] of [['iphone', webkit, devices['iPhone 14']], ['d1280', chromium, { viewport: { width: 1280, height: 800 } }]]) {
  if (process.env.GERAET && process.env.GERAET !== name) continue
  const pruefe = (ok, text) => { if (!ok) { schlecht++; console.log(`✗ klaenge-strasse/${name}: ${text}`) } }
  const br = await art.launch()
  const k = await br.newContext({ ...optionen, locale: 'de-DE', timezoneId: 'Europe/Berlin', serviceWorkers: 'block', mitIntro: true, mitMusik: true })
  await k.route(/dexie\.cloud/, (r) => r.abort())
  await k.addInitScript(ersatz)
  const seite = await k.newPage()
  seite.on('pageerror', (e) => pruefe(false, `ABSTURZ ${e.message}`))
  const marken = () => seite.evaluate(() => performance.getEntriesByType('mark').map((m) => m.name).filter((n) => /^(klang|umgebung) /.test(n)))
  const wartet = async (muster, was) => {
    for (const bis = Date.now() + 9000; Date.now() < bis; await seite.waitForTimeout(100)) if ((await marken()).some((m) => muster.test(m))) return true
    pruefe(false, `${was} fehlt, gekommen ist: ${await marken()}`)
  }
  await seite.goto(s.url)
  await seite.waitForSelector('#intro', { state: 'detached', timeout: 20000 })
  await seite.waitForSelector('.halt-titel')
  pruefe(!(await marken()).some((m) => m.startsWith('umgebung')), 'Umgebung vor dem ersten Tipp')
  await seite.click('.halt-titel')
  if (!(await marken()).includes('klang start')) await wartet(/^klang start-kurz$/, 'Startklang bei der ersten Berührung')
  // Arevalo liegt am Meer
  const meer = seite.locator(name === 'iphone' ? '.linien-chip' : '.fp-linien button').nth(2)
  await meer.click()
  await wartet(/^umgebung meer$/, 'Meer auf Guimaras')
  const n = (await marken()).length
  await seite.click('.tab:has-text("Profil")')
  await seite.waitForTimeout(2500)
  pruefe((await marken()).filter((m) => m.startsWith('umgebung')).length === (await marken()).slice(0, n).filter((m) => m.startsWith('umgebung')).length, 'Umgebung auch im Profil')
  await seite.goto(`${s.url}?review`)
  await seite.waitForTimeout(2500)
  await seite.mouse.click(180, 300)
  await seite.waitForTimeout(1200)
  pruefe(!(await marken()).length, `Klänge auf der Prüfseite: ${await marken()}`)
  await br.close()
  if (!schlecht) console.log(`✓ klaenge-strasse/${name} durchgelaufen`)
}
s.stopp()
if (schlecht) process.exitCode = 1
