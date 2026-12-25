// Bildrate in der echten App (iPhone-Größe, 4-fach gebremst): Intro mit Kamerafahrt, Stand mit vollem Stau. Ganz allein laufen lassen, etwa 30 s.
//   node tests/szene/stau-app-tempo.mjs      Vorschau auf Port 4185 (launch.json „simulator“), sonst URL_APP. BILDER=1 legt Bilder ab.
import { lernstand } from '../daten/lesen.mjs'
import { chromium } from '../stumm.mjs'

const b = await chromium.launch()
const k = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, locale: 'de-DE', serviceWorkers: 'block', mitIntro: true })
await k.route(/dexie\.cloud/, (r) => r.abort())
const s = await k.newPage()
s.on('pageerror', (e) => console.log('FEHLER', e.message))
const url = process.env.URL_APP ?? 'http://localhost:4185/'
await s.goto(url)
await s.waitForSelector('#intro', { state: 'detached', timeout: 20000 })
await s.click('.tab:has-text("Profil")')
await s.click('.zahnrad')
await s.setInputFiles('input[type=file]', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(lernstand(-21))) })
await s.waitForSelector('.meldung')
await s.locator('.tab').first().click() // Die App öffnet sich dort, wo sie war
// Jedes Bild mit dem, was gerade läuft
await k.addInitScript(() => {
  sessionStorage.removeItem('intro')
  window.bilder = []
  let vor = 0
  const f = (t) => {
    const intro = document.querySelector('#intro')
    const phase = intro ? (intro.matches('.oeffnet') ? 'Übergang' : 'Intro') : document.querySelector('.st-unterwegs') ? 'Kamerafahrt' : 'Stand'
    if (vor) window.bilder.push([phase, t - vor, t])
    vor = t
    requestAnimationFrame(f)
  }
  requestAnimationFrame(f)
})
const c = await k.newCDPSession(s)
for (const rate of [1, 4]) {
  await s.evaluate(() => localStorage.removeItem('stau-fahrt'))
  await c.send('Emulation.setCPUThrottlingRate', { rate })
  await s.reload()
  if (process.env.BILDER && rate === 1) for (let i = 0; i < 16; i++) { await s.screenshot({ path: `${process.env.BILDER}/it-${String(i).padStart(2, '0')}.png`, scale: 'css' }); await s.waitForTimeout(450) }
  await s.waitForSelector('#intro', { state: 'detached', timeout: 25000 })
  await s.waitForSelector('.strassen-pfad:not(.st-unterwegs)', { timeout: 25000 })
  await s.waitForTimeout(2500)
  const alle = await s.evaluate(() => window.bilder)
  console.log(`Bremse ${rate}: Intro weg und Fahrt vorbei nach ${(alle.findLast((x) => x[0] === 'Kamerafahrt')?.[2] / 1000).toFixed(1)} s`)
  for (const phase of ['Intro', 'Übergang', 'Kamerafahrt', 'Stand']) {
    const l = alle.filter((x) => x[0] === phase).map((x) => x[1]).toSorted((x, y) => x - y)
    if (l.length) console.log(`  ${phase}: 95 % unter ${l[Math.floor(l.length * 0.95)].toFixed(0)} ms, längster ${l.at(-1).toFixed(0)} ms, ${l.filter((x) => x > 34).length} Hänger von ${l.length}`)
  }
}
await b.close()
