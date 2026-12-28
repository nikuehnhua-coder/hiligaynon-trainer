// Die Schaffnerin: Einführung, Begrüßung, Regeln (einmal am Tag, nie zweimal), Einstellungen, Sicherung.
import { einstellungen, idsVon, laden, laufen, sicherung } from './gemeinsam.mjs'
import { da, kommt, lage, ruhig, stelle } from '../schaffnerin-lage.mjs'

/** Alles gemerkte: was sie gesagt hat und der Lernstand */
const lager = (seite) => seite.evaluate(() => new Promise((f) => {
  const r = indexedDB.open('hiligaynon-trainer')
  r.onsuccess = () => {
    const t = r.result.transaction(['einstellungen', 'karten', 'lernlog', 'lektionslog'])
    const aus = {}
    for (const n of ['einstellungen', 'karten', 'lernlog', 'lektionslog']) t.objectStore(n).getAll().onsuccess = (e) => { aus[n] = e.target.result }
    t.oncomplete = () => { r.result.close(); f({ gesagt: aus.einstellungen.filter((x) => x.schluessel.startsWith('schaffnerin')).map((x) => x.schluessel).sort(), rest: [aus.karten.length, aus.lernlog.length, aus.lektionslog.length] }) }
  }
}))
await laufen('schaffnerin', 4191, process.env.GERAET ? [process.env.GERAET] : ['iphone', 'd1280'], async ({ seite, bild, pruefe, geraet, url }) => {
  // Ganz neu: Einführung, dann direkt in die erste Lektion
  await da(seite)
  const texte = new Set()
  const stellen = new Set()
  for (let i = 0; i < 6; i++) {
    await ruhig(seite)
    texte.add(await seite.textContent('.sch-text'))
    stellen.add(await stelle(seite))
    const f = await lage(seite)
    pruefe(!f.length, `Einführung ${i + 1}: ${f}`)
    await bild(`einfuehrung-${i + 1}`)
    if (i < 5) {
      // Mal der Knopf, mal ein Tipp irgendwohin
      if (i % 2) await seite.mouse.click(geraet === 'iphone' ? 200 : 900, 40)
      else await seite.click('.sch-weiter')
      await seite.waitForTimeout(120)
    }
  }
  pruefe(stellen.size === 1, `sie wandert in der Einführung: ${[...stellen].join(' / ')}`)
  pruefe([...texte].some((x) => x.includes('von Iloilo City bis Nord-Iloilo')), 'Text zu den Linien passt nicht zu den sichtbaren Linien')
  pruefe(texte.size === 6, `${texte.size} statt 6 Schritte`)
  pruefe(!(await lager(seite)).gesagt.length, 'vor dem Ende schon gemerkt')
  await seite.click('.sch-weiter')
  await seite.waitForSelector('.lektion .aufgabe')
  pruefe(!(await seite.$('.sch')), 'sie steht noch in der Lektion')
  pruefe((await lager(seite)).gesagt.includes('schaffnerin-begruesst'), 'Einführung nicht gemerkt')
  await seite.waitForTimeout(2500)
  pruefe(!(await seite.$('.sch')), 'sie redet in der Lektion dazwischen')

  // Nicht noch einmal, auch nicht nach dem Neuladen; auf Wunsch aus den Einstellungen schon
  await seite.click('.schliessen')
  await seite.click('.nachfrage button:has-text("verlassen")').catch(() => {})
  await seite.waitForSelector('.szene')
  pruefe(!(await kommt(seite, 3500)), 'Einführung kommt ein zweites Mal')
  await einstellungen(seite)
  await bild('einstellungen', { fullPage: true })
  await seite.click('button:has-text("Einführung noch einmal")')
  await da(seite)
  pruefe((await seite.$$('.sch-punkte i')).length === 6, 'Einführung auf Wunsch unvollständig')
  await seite.keyboard.press('Escape')
  await seite.waitForSelector('.sch', { state: 'detached' })

  // Ein Tipp daneben schließt und wirkt trotzdem: Der Hauptknopf öffnet gleich das Blatt
  await seite.goto(`${url}?auftritt=halt-1`)
  await da(seite)
  await ruhig(seite)
  await seite.click('.halt-info .haupt')
  await seite.waitForSelector('.blatt')
  await seite.waitForSelector('.sch', { state: 'detached' })
  await seite.keyboard.press('Escape')

  // Wer schon dabei ist (Lernstand da, noch kein Wort von ihr): beim nächsten Start einmal Hallo, danach an diesem Tag Ruhe
  await laden(seite, await sicherung({ ids: idsVon(1, 'Begrüßung', 'Grundwörter'), grammatikIds: ['g1-satzbau'], faellig: true, tage: 6 }))
  await seite.evaluate(() => new Promise((f) => { const r = indexedDB.open('hiligaynon-trainer'); r.onsuccess = () => { const t = r.result.transaction('einstellungen', 'readwrite'); const s = t.objectStore('einstellungen'); s.getAllKeys().onsuccess = (e) => e.target.result.filter((k) => String(k).startsWith('schaffnerin')).forEach((k) => s.delete(k)); t.oncomplete = () => { r.result.close(); f() } } }))
  await seite.goto(url)
  await seite.click('.tab:has-text("Lernen")')
  await da(seite)
  pruefe(/nie vorgestellt/.test(await seite.textContent('.sch-text')), 'keine Begrüßung für Bisherige')
  await ruhig(seite)
  await seite.waitForTimeout(450)
  await seite.keyboard.press('Escape')
  await seite.waitForSelector('.sch', { state: 'detached' })
  pruefe(!(await kommt(seite, 4500)), 'redet gleich nach dem Hallo weiter')
  // Wer neu ist und zum ersten Mal wiederholen kann: einmal „fällig“, dann nichts mehr
  await seite.evaluate(() => new Promise((f) => { const r = indexedDB.open('hiligaynon-trainer'); r.onsuccess = () => { const t = r.result.transaction('einstellungen', 'readwrite'); t.objectStore('einstellungen').delete('schaffnerin-faellig'); t.oncomplete = () => { r.result.close(); f() } } }))
  await seite.goto(url)
  await seite.click('.tab:has-text("Lernen")')
  if (await kommt(seite, 8000)) {
    pruefe(/fällig/i.test(await seite.textContent('.sch-text')), 'statt „fällig“ etwas anderes')
    await seite.waitForTimeout(600)
    await seite.keyboard.press('Escape')
    await seite.waitForSelector('.sch', { state: 'detached' })
  } else pruefe(false, '„fällig“ wird nicht erklärt')
  pruefe(!(await kommt(seite, 3500)), 'mehr als einmal am Tag')

  // Ausgeschaltet bleibt sie weg, auch nach einer langen Pause
  await seite.evaluate(() => new Promise((f) => { const r = indexedDB.open('hiligaynon-trainer'); r.onsuccess = () => { const t = r.result.transaction('einstellungen', 'readwrite'); t.objectStore('einstellungen').put({ schluessel: 'schaffnerin-zuletzt', wert: '2026-01-01' }); t.oncomplete = () => { r.result.close(); f() } } }))
  await seite.goto(url)
  await seite.click('.tab:has-text("Lernen")')
  pruefe(await kommt(seite, 8000), 'meldet sich nach einer Pause nicht')
  await seite.waitForTimeout(500)
  await seite.keyboard.press('Escape').catch(() => {})
  await einstellungen(seite)
  await seite.click('.zeile:has-text("Schaffnerin")')
  await seite.evaluate(() => new Promise((f) => { const r = indexedDB.open('hiligaynon-trainer'); r.onsuccess = () => { const t = r.result.transaction('einstellungen', 'readwrite'); t.objectStore('einstellungen').put({ schluessel: 'schaffnerin-zuletzt', wert: '2026-01-01' }); t.oncomplete = () => { r.result.close(); f() } } }))
  await seite.goto(url)
  await seite.click('.tab:has-text("Lernen")')
  await seite.waitForSelector('.szene')
  pruefe(!(await kommt(seite, 4500)), 'kommt, obwohl sie ausgeschaltet ist')

  // Weniger Bewegung: nur einblenden
  await seite.emulateMedia({ reducedMotion: 'reduce' })
  await seite.goto(`${url}?auftritt=halt-0`)
  await da(seite)
  pruefe((await seite.evaluate(() => document.getAnimations().filter((a) => a.effect?.target?.closest?.('.sch')).length)) <= 1, 'bewegt sich trotz „weniger Bewegung“')
  const bildJetzt = () => seite.$eval('.sch-bild', (e) => e.innerHTML)
  const erst = await bildJetzt()
  await seite.waitForTimeout(700)
  pruefe(erst === (await bildJetzt()), 'Figur bewegt sich trotz „weniger Bewegung“')
  await seite.emulateMedia({ reducedMotion: null })
  await seite.goto(`${url}?schaffnerin`)
  await seite.waitForSelector('.sch-paare svg')
  await bild('vorschau', { fullPage: true })
})
