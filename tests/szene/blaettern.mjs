// Bildrate beim Blättern durch die Halte in der gebauten App (iPhone-Größe, 4-fach gebremst). Ganz allein laufen lassen, etwa 90 s.
//   node tests/szene/blaettern.mjs [pfeile|wischen] [0|1|2]     Vorschau auf Port 4185 (launch.json „simulator“), sonst URL_APP
// Je einmal ohne und mit langem Stau, tags und nachts: fünf Halte nach rechts, fünf nach links, einmal in Ruhe und einmal schnell.
import { lernstand } from '../daten/lesen.mjs'
import { chromium } from '../stumm.mjs'

const art = process.argv[2] ?? 'pfeile'
const url = process.env.URL_APP ?? 'http://localhost:4185/'
const b = await chromium.launch()
const pause = (s, ms) => s.waitForTimeout(ms)
for (const [name, tage, stunde] of [['ohne Stau, Tag', 0, 11], ['langer Stau, Tag', -21, 11], ['langer Stau, Nacht', -21, 21]].filter((_, i) => !process.argv[3] || Number(process.argv[3]) === i)) {
  const k = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, locale: 'de-DE', serviceWorkers: 'block', hasTouch: true, isMobile: true })
  await k.route(/dexie\.cloud/, (r) => r.abort())
  // Uhrzeit der Szene festlegen; der Tag bleibt, sonst ändert sich der Stau
  await k.addInitScript((h) => {
    const alt = Date.prototype.getHours
    // oxlint-disable-next-line no-extend-native -- nur in der Testseite
    Date.prototype.getHours = function () { return Math.abs(this - Date.now()) < 5000 ? h : alt.call(this) }
    const d = new Date(Date.now() - 4 * 36e5)
    try { localStorage.setItem('stau-fahrt', `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`) } catch { /* egal */ }
  }, stunde)
  const s = await k.newPage()
  s.on('pageerror', (e) => console.log('FEHLER', e.message))
  await s.goto(url)
  await s.click('.tab:has-text("Profil")')
  await s.click('.zahnrad')
  await s.setInputFiles('input[type=file]', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(lernstand(tage))) })
  await s.waitForSelector('.meldung')
  await s.locator('.tab').first().click() // Die App öffnet sich dort, wo sie war
  await s.reload()
  await s.waitForSelector('.neu-laden.weg', { state: 'attached' })
  await pause(s, 2500)
  const c = await k.newCDPSession(s)
  await c.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await pause(s, 1500)
  await s.evaluate(() => {
    window.l = []
    let vor = 0
    const f = (t) => { if (vor && window.misst) window.l.push(t - vor); vor = t; requestAnimationFrame(f) }
    requestAnimationFrame(f)
  })
  const finger = async (r, schnell) => {
    const [y, x0] = [260, r > 0 ? 330 : 60]
    const punkt = (typ, x) => c.send('Input.dispatchTouchEvent', { type: typ, touchPoints: typ === 'touchEnd' ? [] : [{ x, y }] })
    await punkt('touchStart', x0)
    const n = schnell ? 5 : 12
    for (let i = 1; i <= n; i++) { await punkt('touchMove', x0 - r * (schnell ? 34 : 18) * i); await pause(s, 14) }
    await punkt('touchEnd', 0)
  }
  const zeile = async (was, f) => {
    await s.evaluate(() => { window.l = []; window.misst = true })
    await f()
    const l = (await s.evaluate(() => { window.misst = false; return window.l })).toSorted((x, y) => x - y)
    console.log(`  ${was}: 95 % unter ${l[Math.floor(l.length * 0.95)].toFixed(0)} ms, längster ${l.at(-1).toFixed(0)} ms, ${l.filter((x) => x > 34).length} Hänger (${l.filter((x) => x > 80).length} über 80 ms) von ${l.length}`)
  }
  const wo = () => s.$eval('.halt-kicker', (e) => e.textContent)
  console.log(`${name} (${await wo()})`)
  for (const [tempo, ms] of [['in Ruhe', 1900], ['schnell', 420]])
    for (const [r, wohin] of [[1, 'rechts'], [-1, 'links']]) {
      await zeile(`${tempo} fünf nach ${wohin}`, async () => {
        for (let i = 0; i < 5; i++) {
          if (art === 'pfeile') await s.evaluate((r) => document.querySelectorAll('.halt-blaettern button')[r > 0 ? 1 : 0].click(), r)
          else await finger(r, tempo === 'schnell')
          await pause(s, ms)
        }
        await pause(s, 700)
      })
    }
  console.log(`  steht am Ende: ${await wo()}, Teile: ${await s.evaluate(() => document.querySelectorAll('.neu-rahmen *').length)}`)
  await k.close()
}
await b.close()
