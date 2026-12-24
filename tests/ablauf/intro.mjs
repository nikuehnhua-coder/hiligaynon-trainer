// Intro beim Öffnen: läuft einmal, zeigt Sonne und Namen, lässt sich antippen, kommt nach Neuladen und im Prüfmodus nicht wieder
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
  const seite = await k.newPage()
  seite.setDefaultTimeout(12000)
  seite.on('pageerror', (e) => pruefe(false, `ABSTURZ ${e.message}`))
  await seite.goto(s.url + pfad)
  return seite
}
const weg = (seite) => seite.waitForSelector('#intro', { state: 'detached' })
await Promise.all([
  (async () => {
    const seite = await oeffnen()
    await seite.waitForSelector('#intro.name')
    await seite.waitForTimeout(1200)
    await seite.screenshot({ path: `${BILDER}/intro-name.png` })
    const start = Date.now()
    await weg(seite)
    pruefe(Date.now() - start < 6000, 'Intro geht nicht weg')
    await seite.waitForSelector('.halt-info .haupt')
    await seite.reload()
    await seite.waitForSelector('.halt-info .haupt')
    pruefe(!(await seite.$('#intro')), 'Intro läuft nach dem Neuladen noch einmal')
  })(),
  (async () => {
    const seite = await oeffnen()
    await seite.waitForSelector('#intro.da')
    await seite.tap('#intro')
    const start = Date.now()
    await weg(seite)
    pruefe(Date.now() - start < 2500, 'Antippen überspringt das Intro nicht')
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
    await seite.waitForTimeout(500)
    await seite.screenshot({ path: `${BILDER}/intro-ruhig.png` })
    await weg(seite)
  })(),
]).catch((e) => pruefe(false, e.message.split('\n').slice(0, 3).join(' ')))
await br.close()
s.stopp()
console.log(schlecht ? `– intro: ${schlecht} Fehler` : '✓ intro durchgelaufen')
process.exitCode = schlecht ? 1 : 0
