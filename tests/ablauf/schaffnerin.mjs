// Die Schaffnerin: Einführung, Begrüßung, jeder Auftritt auf vielen Bildschirmgrößen, Regeln (einmal am Tag, nie zweimal), Einstellungen, Sicherung.
import { einstellungen, idsVon, laden, laufen, sicherung } from './gemeinsam.mjs'

const GROESSEN = { iphone: [[390, 844], [320, 568], [375, 667], [440, 956], [844, 390], [667, 375]], d1280: [[1280, 800], [1024, 700], [1920, 1080]] }
const AUFTRITTE = ['hallo', 'faellig', 'linie-2', 'linie-3', 'linie-4', 'linie-5', 'linie-6', 'linie-7', 'halt-0', 'halt-4', 'pause-1', 'stau-0', 'stau-2']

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
const da = (seite, ms = 9000) => seite.waitForSelector('.sch .sch-blase', { timeout: ms })
const kommt = (seite, ms = 4500) => da(seite, ms).then(() => true, () => false)
const ruhig = (seite) => seite.evaluate(() => Promise.allSettled(document.getAnimations().filter((a) => a.effect?.target?.closest?.('.sch') && a.effect.getTiming().iterations !== Infinity).map((a) => a.finished)))

/** Alles im Bild, nichts übereinander, nichts Wichtiges verdeckt */
const lage = (seite) => seite.evaluate(() => {
  const r = (e) => e && (({ left, top, right, bottom }) => ({ left, top, right, bottom }))(e.getBoundingClientRect())
  const [blase, brust, bild] = ['.sch-blase', '.sch-bruestung', '.sch-bild'].map((w) => r(document.querySelector(w)))
  const ring = r(document.querySelector('.sch-ring:not(.leer)'))
  const knopf = r([...document.querySelectorAll('.halt-info .haupt')].find((e) => e.getClientRects().length))
  const deckt = (a, b) => !!a && !!b && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1
  const fehler = []
  for (const [n, q] of Object.entries({ blase, brust, bild })) if (q.left < -1 || q.right > innerWidth + 1 || q.top < -1 || q.bottom > innerHeight + 1) fehler.push(`${n} ragt hinaus (${Object.values(q).map(Math.round)})`)
  if (deckt(blase, brust)) fehler.push('Blase liegt auf der Brüstung')
  const gefuehrt = !!document.querySelector('.sch.gefuehrt')
  const buehne = ring && r(document.querySelector('.buehne'))
  const grossesZiel = ring && Math.abs(ring.top + 5 - buehne.top) < 2
  for (const [n, q] of Object.entries({ blase, brust })) {
    if (!gefuehrt && deckt(q, knopf)) fehler.push(`${n} verdeckt den Hauptknopf`)
    if (ring && !grossesZiel && deckt(q, ring)) fehler.push(`${n} verdeckt, worauf sie zeigt`)
  }
  if (ring && !grossesZiel && (ring.top < -6 || ring.bottom > innerHeight + 6)) fehler.push('das Gezeigte ist nicht im Bild')
  const text = document.querySelector('.sch-text')
  if (text.scrollWidth > text.clientWidth + 1) fehler.push('Text zu breit')
  return fehler
})

await laufen('schaffnerin', 4191, process.env.GERAET ? [process.env.GERAET] : ['iphone', 'd1280'], async ({ seite, bild, pruefe, geraet, url }) => {
  // Ganz neu: Einführung, dann direkt in die erste Lektion
  await da(seite)
  const texte = new Set()
  for (let i = 0; i < 6; i++) {
    await ruhig(seite)
    texte.add(await seite.textContent('.sch-text'))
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

  // Jeder Auftritt auf jeder Größe: im Bild, nichts verdeckt, nichts gemerkt
  const vorher = JSON.stringify(await lager(seite))
  for (const [b, h] of GROESSEN[geraet]) {
    await seite.setViewportSize({ width: b, height: h })
    const auswahl = b === GROESSEN[geraet][0][0] ? AUFTRITTE : ['faellig', 'linie-4', 'linie-7', 'stau-2']
    for (const a of auswahl) {
      await seite.goto(`${url}?auftritt=${a}`)
      if (!(await kommt(seite, 9000))) { pruefe(false, `${a} ${b}×${h}: kommt nicht`); continue }
      await ruhig(seite)
      const f = await lage(seite)
      pruefe(!f.length, `${a} ${b}×${h}: ${f}`)
      if (b === GROESSEN[geraet][0][0] || a === 'linie-4') await bild(`${a}-${b}`)
    }
    await seite.goto(`${url}?auftritt=einfuehrung`)
    await da(seite)
    for (let i = 0; i < 6; i++) {
      await ruhig(seite)
      const f = await lage(seite)
      pruefe(!f.length, `Einführung ${i + 1} ${b}×${h}: ${f}`)
      if (h < 400 || b === 320) await bild(`einfuehrung-${i + 1}-${b}`)
      if (i < 5) await seite.click('.sch-weiter')
      await seite.waitForTimeout(60)
    }
  }
  await seite.setViewportSize({ width: GROESSEN[geraet][0][0], height: GROESSEN[geraet][0][1] })
  pruefe(JSON.stringify(await lager(seite)) === vorher, 'Vorschau hat etwas gespeichert')

  // Ein Tipp daneben schließt und wirkt trotzdem: Der Hauptknopf öffnet gleich das Blatt
  await seite.goto(`${url}?auftritt=halt-1`)
  await da(seite)
  await ruhig(seite)
  await seite.click('.halt-info .haupt')
  await seite.waitForSelector('.blatt')
  await seite.waitForSelector('.sch', { state: 'detached' })
  await seite.keyboard.press('Escape')

  // Wer schon dabei ist (Sicherung ohne ein Wort über sie): einmal Hallo, danach an diesem Tag Ruhe
  await seite.evaluate(() => new Promise((f) => { const r = indexedDB.open('hiligaynon-trainer'); r.onsuccess = () => { const t = r.result.transaction('einstellungen', 'readwrite'); const s = t.objectStore('einstellungen'); s.getAllKeys().onsuccess = (e) => e.target.result.filter((k) => String(k).startsWith('schaffnerin')).forEach((k) => s.delete(k)); t.oncomplete = () => { r.result.close(); f() } } }))
  await seite.goto(url)
  await seite.waitForSelector('.szene')
  await laden(seite, await sicherung({ ids: idsVon(1, 'Begrüßung', 'Grundwörter'), grammatikIds: ['g1-satzbau'], faellig: true, tage: 6 }))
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
  await seite.emulateMedia({ reducedMotion: null })
  await seite.goto(`${url}?schaffnerin`)
  await seite.waitForSelector('.sch-raster svg')
  await bild('vorschau', { fullPage: true })
})
