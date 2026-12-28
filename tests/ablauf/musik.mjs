// Musik der Startseite: still bis zum ersten Tipp, Lied auf der Straße, Thema der Schaffnerin samt Überleitern im Takt, aus in Lektion, anderen Tabs und mit Schalter.
import { einstellungen, laufen, starten } from './gemeinsam.mjs'
import { da } from '../schaffnerin-lage.mjs'

/** Schreibt mit, was wann startet und stoppt. Test-Chromium kann kein AAC: Dort gibt es für jede Datei einen leeren Puffer der richtigen Länge */
const mitschreiben = (ohneAac) => {
  window.gespielt = []
  const laengen = { thema: 19.7, lied: 110.5, 'zum-thema': 2.1, 'zum-lied': 2.15 }
  // Name der Datei über das Entpacken hinweg behalten
  const namen = new WeakMap()
  const [holen, bytes, entpacken] = [window.fetch, Response.prototype.arrayBuffer, OfflineAudioContext.prototype.decodeAudioData]
  window.fetch = async (u, ...r) => {
    const a = await holen(u, ...r)
    const n = String(u).match(/(zum-thema|zum-lied|thema|lied)[^/]*\.m4a/)?.[1]
    if (n) namen.set(a, n)
    return a
  }
  Response.prototype.arrayBuffer = async function () { const x = await bytes.call(this); if (namen.has(this)) namen.set(x, namen.get(this)); return x }
  OfflineAudioContext.prototype.decodeAudioData = async function (x) {
    const n = namen.get(x)
    const b = ohneAac && n ? this.createBuffer(2, Math.round(laengen[n] * 24000), 24000) : await entpacken.call(this, x)
    if (n) namen.set(b, n)
    return b
  }
  const P = AudioBufferSourceNode.prototype
  const [start, stop] = [P.start, P.stop]
  P.start = function (wann = 0, ab = 0, ...r) {
    const n = this.buffer && namen.get(this.buffer)
    if (n) { this.merk = { n, wann, ab, stopp: null }; window.gespielt.push(this.merk) }
    return start.call(this, wann, ab, ...r)
  }
  P.stop = function (wann = 0) { if (this.merk) this.merk.stopp = wann || this.context.currentTime; return stop.call(this, wann) }
}
await laufen('musik', 4197, process.env.GERAET ? [process.env.GERAET] : ['iphone', 'd1280'], async ({ seite, kontext, bild, pruefe, geraet }) => {
  await kontext.addInitScript(mitschreiben, geraet !== 'iphone')
  const alle = () => seite.evaluate(() => window.gespielt)
  const klingt = async () => (await alle()).filter((g) => g.stopp === null && !g.n.startsWith('zum')).map((g) => g.n).join('+')
  const warte = async (was, ms = 8000) => {
    for (const bis = Date.now() + ms; Date.now() < bis; await seite.waitForTimeout(60)) if ((await klingt()) === was) return true
    pruefe(false, `erwartet „${was}“, es klingt „${await klingt()}“: ${JSON.stringify(await alle())}`)
  }
  await seite.reload()
  await da(seite)
  await seite.waitForTimeout(600)
  pruefe(!(await alle()).length, 'Musik vor dem ersten Tipp')

  // Einführung: ihr Thema von vorn; schließt sie, führt der Überleiter ins Lied
  await seite.click('.sch-weiter')
  await warte('thema')
  await seite.waitForTimeout(1500)
  pruefe((await klingt()) === 'thema', 'beim nächsten Schritt der Einführung neu angefangen')
  pruefe((await alle()).length === 1, `mehr als ein Start: ${JSON.stringify(await alle())}`)
  await seite.keyboard.press('Escape')
  await warte('lied')
  let l = await alle()
  pruefe(l.map((g) => g.n).join() === 'thema,zum-lied,lied', `Reihenfolge ${l.map((g) => g.n)}`)
  const [t, z, k] = l
  const halb = (z.wann - t.wann) / 1.2
  pruefe(Math.abs(halb - Math.round(halb)) < 0.01, `Wechsel nicht im Takt: ${halb}`)
  pruefe(Math.abs(k.wann - z.wann - 1.25) < 0.01, `Lied setzt ${k.wann - z.wann} s nach dem Überleiter ein`)
  pruefe(Math.abs(k.ab - 0.25) < 0.01, 'Lied beginnt nicht vorn')

  // Anderer Tab: aus. Zurück: wieder da
  await seite.waitForTimeout(1600)
  await seite.click('.tabs button:has-text("Vokabeln")')
  await warte('')
  await seite.click('.tabs button:has-text("Lernen")')
  await warte('lied')

  // Schalter: aus bleibt aus, auch die Töne sind davon unabhängig
  await einstellungen(seite)
  const schalter = seite.locator('.zeile', { hasText: 'Musik' }).first().locator('input')
  await schalter.scrollIntoViewIfNeeded()
  await bild('schalter')
  pruefe(await schalter.isChecked(), 'Musik ist nicht von Anfang an ein')
  await schalter.click()
  const vorher = (await alle()).length
  await seite.click('button:has-text("Einführung noch einmal")')
  await da(seite)
  await seite.click('.sch-weiter')
  await seite.waitForTimeout(1500)
  pruefe((await alle()).length === vorher, 'spielt trotz ausgeschalteter Musik')
  await seite.keyboard.press('Escape')
  await seite.waitForSelector('.sch', { state: 'detached' })
  await einstellungen(seite)
  await schalter.click()

  // Vom Lied zum Thema und in die Lektion
  await seite.click('button:has-text("Einführung noch einmal")')
  await da(seite)
  await warte('thema')
  pruefe((await alle()).slice(-3).map((g) => g.n).join() === 'lied,zum-thema,thema', `Rückweg ${(await alle()).slice(-4).map((g) => g.n)}`)
  await seite.keyboard.press('Escape')
  await seite.waitForSelector('.sch', { state: 'detached' })
  await warte('lied')
  await starten(seite)
  await warte('')
  l = (await alle()).length
  await seite.waitForTimeout(1500)
  pruefe((await alle()).length === l, 'Musik in der Lektion')
})
