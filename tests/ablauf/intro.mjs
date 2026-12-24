// Intro beim Öffnen: läuft einmal, zeigt Sonne und Namen, lässt sich antippen, kommt nach Neuladen und im Prüfmodus nicht wieder
import { inflateSync } from 'node:zlib'
import { devices, webkit } from '../stumm.mjs'
import { BILDER, server } from './gemeinsam.mjs'

const s = await server(4187)
const br = await webkit.launch()
let schlecht = 0
const pruefe = (ok, text) => {
  if (ok) return
  schlecht++
  console.log(`✗ intro: ${text}`)
}
async function oeffnen(o = {}, pfad = '') {
  const k = await br.newContext({ ...devices['iPhone 14'], serviceWorkers: 'block', locale: 'de-DE', mitIntro: true, ...o })
  await k.route(/dexie\.cloud/, (r) => r.abort())
  // Merkt sich, wie lange der Rechner die Seite am Stück blockiert (Aufbau der Straße): Das hängt von seiner Last ab, nicht vom Intro
  await k.addInitScript(() => {
    let vor = performance.now()
    window.blockiert = []
    setInterval(() => {
      const jetzt = performance.now()
      if (jetzt - vor > 70) window.blockiert.push([jetzt, jetzt - vor])
      vor = jetzt
    }, 20)
  })
  const seite = await k.newPage()
  seite.setDefaultTimeout(12000)
  seite.on('pageerror', (e) => pruefe(false, `ABSTURZ ${e.message}`))
  await seite.goto(s.url + pfad)
  return seite
}
/** Farbe in der Sonnenmitte aus dem fertigen Bild (die Leinwand selbst lässt sich nicht auslesen, sie gehört dem Arbeiter) */
async function sonneGolden(seite, wo) {
  const { x, y } = await seite.evaluate(() => ({ x: innerWidth / 2, y: parseFloat(document.querySelector('#intro').style.getPropertyValue('--sonne-y')) }))
  const png = await seite.screenshot({ clip: { x, y, width: 4, height: 4 } })
  // Bei hoher Last kommt das Bild erst im Übergang an: Dann zählt es nicht
  if (await seite.evaluate(() => !document.querySelector('#intro') || document.querySelector('#intro').matches('.oeffnet, .weg'))) return false
  const daten = []
  for (let i = 8; i < png.length; i += png.readUInt32BE(i) + 12) if (png.toString('latin1', i + 4, i + 8) === 'IDAT') daten.push(png.subarray(i + 8, i + 8 + png.readUInt32BE(i)))
  const [, r, g, b] = inflateSync(Buffer.concat(daten)) // erstes Pixel steht ungefiltert da
  pruefe(r > 220 && g > 170 && b < 190, `${wo}: keine goldene Sonne in der Mitte (Farbe ${r}, ${g}, ${b})`)
  return true
}
const weg = (seite) => seite.waitForSelector('#intro', { state: 'detached' })
await Promise.all([
  (async () => {
    let [seite, gesehen] = [null, false]
    for (let versuch = 0; versuch < 3 && !gesehen; versuch++) {
      await seite?.context().close()
      seite = await oeffnen()
      await seite.waitForSelector('#intro.da')
      await seite.screenshot() // WebKit ohne Fenster zeigt Bilder des Arbeiters erst, wenn früh einmal aufgenommen wurde; echtes Safari braucht das nicht
      await seite.waitForSelector('#intro.name')
      gesehen = await sonneGolden(seite, 'bewegt')
    }
    pruefe(gesehen, 'dreimal kein Bild der Sonne vor dem Übergang bekommen')
    await seite.screenshot({ path: `${BILDER}/intro-name.png` })
    const start = Date.now()
    await weg(seite)
    pruefe(Date.now() - start < 4500, `Intro geht nicht weg (${Date.now() - start} ms nach dem Namen)`)
    pruefe(await seite.$eval('.szene-neu', () => !document.getAnimations().some((a) => a.effect?.target?.matches?.('.neu-ebene') && a.playState === 'running' && a.effect.getKeyframes()[0].translate)), 'Nach dem Intro bewegt sich noch etwas vom Übergang')
    // In einen anderen Tab der App und zurück: kein Intro
    await seite.click('nav button:has-text("Profil")')
    await seite.click('nav button:has-text("Lernen")')
    pruefe(!(await seite.$('#intro')), 'Intro erscheint beim Wechseln der Tabs')
    await seite.waitForSelector('.halt-info .haupt')
    await seite.reload()
    await seite.waitForSelector('.halt-info .haupt')
    pruefe(!(await seite.$('#intro')), 'Intro läuft nach dem Neuladen noch einmal')
  })(),
  (async () => {
    const seite = await oeffnen()
    await seite.waitForSelector('#intro.da')
    await seite.tap('#intro')
    // Ab dem Moment, in dem darunter etwas bedienbar ist; wie lange die App lädt, hängt vom Rechner ab
    await seite.waitForSelector('.halt-info .haupt', { state: 'attached' })
    const start = await seite.evaluate(() => performance.now())
    await weg(seite)
    const [dauer, blockiert] = await seite.evaluate((ab) => [performance.now() - ab, window.blockiert.filter(([t]) => t > ab).reduce((n, [, d]) => n + d, 0)], start)
    // 600 ms Geduld für die Szene und 160 ms Ausblenden, dazu etwas Luft
    pruefe(dauer - blockiert < 900, `Antippen überspringt das Intro erst nach ${Math.round(dauer)} ms, davon ${Math.round(blockiert)} ms blockiert`)
    pruefe(dauer < 2500, `Antippen überspringt das Intro erst nach ${Math.round(dauer)} ms`)
    console.log(`  intro: Antippen beim Laden wirkt nach ${Math.round(dauer)} ms, davon ${Math.round(blockiert)} ms blockiert`)
    await seite.click('.halt-info .haupt')
    await seite.waitForSelector('.blatt')
  })(),
  (async () => {
    // Mitten im Übergang antippen: sofort bedienbar
    const seite = await oeffnen()
    await seite.waitForSelector('#intro.oeffnet', { state: 'attached' })
    // In der Seite gemessen, sonst zählt die Wartezeit des Prüfskripts mit
    const [dauer, blockiert] = await seite.evaluate(
      () =>
        new Promise((fertig) => {
          const ab = performance.now()
          const da = () => {
            if (document.querySelector('#intro')) return
            const bis = performance.now()
            waechter.disconnect()
            // Blockaden meldet der Browser erst kurz danach
            setTimeout(() => fertig([bis - ab, window.blockiert.filter(([t, d]) => t > ab && t - d < bis).reduce((n, [, d]) => n + d, 0)]), 300)
          }
          const waechter = new MutationObserver(da)
          waechter.observe(document, { childList: true, subtree: true })
          document.querySelector('#intro')?.dispatchEvent(new Event('pointerdown', { bubbles: true }))
          da()
        }),
    )
    console.log(`  intro: Antippen im Übergang wirkt nach ${Math.round(dauer)} ms, davon ${Math.round(blockiert)} ms blockiert`)
    pruefe(dauer - blockiert < 600, `Antippen im Übergang wirkt erst nach ${Math.round(dauer)} ms, davon ${Math.round(blockiert)} ms blockiert`)
    pruefe(dauer < 2500, `Antippen im Übergang wirkt erst nach ${Math.round(dauer)} ms`)
    await seite.click('.halt-info .haupt')
    await seite.waitForSelector('.blatt')
  })(),
  (async () => {
    const seite = await oeffnen({}, '?review')
    await seite.waitForSelector('.app')
    pruefe(!(await seite.$('#intro')), 'Intro erscheint im Prüfmodus')
  })(),
  (async () => {
    const seite = await oeffnen({ reducedMotion: 'reduce' })
    await seite.waitForSelector('#intro.name', { timeout: 3000 })
    await seite.screenshot()
    await seite.waitForTimeout(300)
    await sonneGolden(seite, 'ruhig')
    await seite.screenshot({ path: `${BILDER}/intro-ruhig.png` })
    await weg(seite)
  })(),
]).catch((e) => pruefe(false, e.message.split('\n').slice(0, 3).join(' ')))
await br.close()
s.stopp()
console.log(schlecht ? `– intro: ${schlecht} Fehler` : '✓ intro durchgelaufen')
process.exitCode = schlecht ? 1 : 0
