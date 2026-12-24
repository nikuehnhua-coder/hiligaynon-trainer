// Wenn etwas nicht lädt: Es muss immer weitergehen. Szene fehlt, Szene hängt, die ganze App fehlt, App braucht länger als das Intro
import { webkit, devices } from '../stumm.mjs'
import { BILDER, lektionLoesen, server, starten } from './gemeinsam.mjs'

const s = await server(4188)
const br = await webkit.launch()
let schlecht = 0
const pruefe = (ok, text) => {
  if (ok) return
  schlecht++
  console.log(`✗ notfall: ${text}`)
}
async function oeffnen(muster, art, o = {}) {
  const k = await br.newContext({ ...devices['iPhone 14'], serviceWorkers: 'block', locale: 'de-DE', ...o })
  await k.route(/dexie\.cloud/, (r) => r.abort())
  await k.route(muster, (r) => (art === 'fehlt' ? r.abort() : art === 'haengt' ? new Promise(() => {}) : new Promise((f) => setTimeout(f, art)).then(() => r.continue())))
  const seite = await k.newPage()
  seite.setDefaultTimeout(16000)
  await seite.goto(s.url, { waitUntil: 'commit' })
  return seite
}
const fall = (name, f) => f().catch((e) => pruefe(false, `${name}: ${e.message.split('\n').slice(0, 2).join(' ')}`))
await Promise.all([
  fall('Szene fehlt', async () => {
    const seite = await oeffnen(/assets\/SzeneNeu.*js/, 'fehlt')
    await seite.waitForSelector('.neu-laden.ruht .laden-neu')
    await seite.screenshot({ path: `${BILDER}/notfall-szene-fehlt.png` })
    // Eine ganze Lektion geht trotzdem, und danach geht es zum nächsten Halt weiter
    await starten(seite, 'Multiple Choice')
    await lektionLoesen(seite)
    await seite.click('.abschluss .haupt')
    await seite.waitForSelector('.halt-titel')
    await seite.waitForFunction(() => document.querySelector('.halt-titel').textContent.includes('Molo') && document.querySelector('.halt-info .haupt') && !document.querySelector('.halt-info .haupt').disabled)
    await seite.waitForTimeout(1500)
    await seite.click('.halt-info .haupt')
    await seite.waitForSelector('.blatt')
  }),
  fall('Szene hängt', async () => {
    const seite = await oeffnen(/assets\/SzeneNeu.*js/, 'haengt', { mitIntro: true })
    const start = Date.now()
    await seite.waitForSelector('#intro.ende, #intro.name')
    await seite.waitForTimeout(3500)
    pruefe(await seite.$('#intro.name'), 'Die Sonne bleibt nicht stehen, solange noch geladen wird')
    await seite.waitForSelector('#intro', { state: 'detached' })
    pruefe(Date.now() - start < 12000, `Intro bleibt ${Date.now() - start} ms stehen, wenn die Szene hängt`)
    await seite.waitForSelector('.neu-laden.ruht')
    await seite.click('.halt-info .haupt')
    await seite.waitForSelector('.blatt')
  }),
  fall('Antippen, während die Szene hängt', async () => {
    const seite = await oeffnen(/assets\/SzeneNeu.*js/, 'haengt', { mitIntro: true })
    await seite.waitForSelector('#intro.da')
    await seite.tap('#intro')
    await seite.waitForSelector('.halt-info .haupt', { state: 'attached' })
    const start = Date.now()
    await seite.waitForSelector('#intro', { state: 'detached' })
    pruefe(Date.now() - start < 1500, `Antippen wirkt erst nach ${Date.now() - start} ms, wenn die Szene hängt`)
    await seite.screenshot({ path: `${BILDER}/notfall-angetippt.png` })
    await seite.click('.halt-info .haupt')
    await seite.waitForSelector('.blatt')
  }),
  fall('App fehlt', async () => {
    const seite = await oeffnen(/assets\/main-.*js/, 'fehlt', { mitIntro: true })
    await seite.waitForSelector('#intro.da')
    await seite.screenshot() // siehe intro.mjs: sonst zeigt WebKit ohne Fenster die Leinwand nicht
    await seite.waitForSelector('.notausgang button')
    await seite.waitForTimeout(2500)
    await seite.screenshot({ path: `${BILDER}/notfall-app-fehlt.png` })
  }),
  fall('App langsam', async () => {
    const seite = await oeffnen(/assets\/main-.*js/, 6500, { mitIntro: true })
    await seite.waitForSelector('#intro.name')
    // Antippen, bevor die App da ist: kein leerer Bildschirm, sondern Sonne bis zur App
    await seite.tap('#intro')
    await seite.waitForTimeout(600)
    pruefe(await seite.$('#intro'), 'Intro verschwindet, bevor die App da ist')
    await seite.waitForSelector('#intro', { state: 'detached' })
    pruefe(await seite.$('.halt-info .haupt'), 'Nach dem Intro ist die App nicht da')
    pruefe(!(await seite.$('.notausgang')), 'Neu-laden-Hinweis, obwohl die App kam')
  }),
])
await br.close()
s.stopp()
console.log(schlecht ? `– notfall: ${schlecht} Fehler` : '✓ notfall durchgelaufen')
process.exitCode = schlecht ? 1 : 0
