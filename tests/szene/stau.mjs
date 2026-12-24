// Prüft die Testseite des Staus: Bedienung und Abstände (Vorschau „stau-test“ muss laufen). Adresse mit URL_STAU ändern.
import { chromium } from '../stumm.mjs'

const BASIS = process.env.URL_STAU ?? 'http://localhost:4290'
const b = await chromium.launch()
let fehler = 0
const gut = (name, ja, mehr = '') => { if (!ja) fehler++; console.log(ja ? 'gut   ' : 'FEHLER', name, mehr) }
const auf = async (frage, breit = false, mehr = {}) => {
  const k = await b.newContext({ viewport: breit ? { width: 1440, height: 900 } : { width: 390, height: 844 }, hasTouch: !breit, ...mehr })
  const s = await k.newPage()
  s.on('pageerror', (e) => gut('ohne Absturz', false, e.message))
  await s.goto(`${BASIS}/index.html?${frage}`)
  await s.waitForSelector('.st-reihe', { state: 'attached' })
  await s.waitForTimeout(2200)
  return s
}
const bild = (s) => s.evaluate(() => [...document.querySelectorAll('.neu-ebene')].map((e) => e.style.transform).join('|'))
const wagen = (s) => s.evaluate(() => new Set([...document.querySelectorAll('.st-wagen[data-stau]')].map((e) => e.dataset.stau)).size)
const knopf = (s, t) => s.evaluate((t) => [...document.querySelectorAll('button')].find((x) => x.textContent === t)?.click(), t)

const abschnitte = {
  async fahrt() {
    for (const breit of [false, true]) for (const fassung of ['ruhig', 'schwungvoll']) {
      const s = await auf(`linie=2&halt=7&stunden=260&fassung=${fassung}`, breit)
      const [vor, n] = [await bild(s), breit ? 'Desktop' : 'Handy']
      await knopf(s, 'Stau ansehen')
      await s.waitForTimeout(1900)
      gut(`${n} ${fassung}: Kamera ist weg vom Jeepney`, (await bild(s)) !== vor)
      gut(`${n} ${fassung}: Bedienung ist weg`, await s.evaluate(() => !!document.querySelector('.st-unterwegs')))
      await s.waitForFunction(() => !document.querySelector('.st-kamera'), null, { timeout: 9000 })
      gut(`${n} ${fassung}: endet genau in der normalen Ansicht`, (await bild(s)) === vor)
      await s.context().close()
    }
  },
  async ueberspringen() {
    const s = await auf('linie=1&halt=0&stunden=260')
    const vor = await bild(s)
    await knopf(s, 'Stau ansehen')
    await s.waitForTimeout(3000)
    await s.touchscreen.tap(200, 300)
    await s.waitForTimeout(200)
    gut('Antippen überspringt sofort', (await bild(s)) === vor && !(await s.evaluate(() => !!document.querySelector('.st-unterwegs, .st-kamera'))))
    // Wischen: nach links am Stau entlang, stehen bleiben, zurück
    await s.mouse.move(120, 330); await s.mouse.down(); for (let i = 1; i <= 12; i++) { await s.mouse.move(120 + i * 20, 332); await s.waitForTimeout(30) } await s.mouse.up()
    await s.waitForTimeout(1600)
    // Vom ersten Halt aus gibt es keinen früheren: Hier zieht man frei am Stau entlang (Halte und Einrasten prüft tests/ablauf/wischen.mjs)
    gut('Wischen zeigt den Stau', (await bild(s)) !== vor && await s.evaluate(() => [...document.querySelectorAll('button')].some((k) => k.textContent === 'Zum Jeepney')))
    await s.evaluate(() => [...document.querySelectorAll('.st-wagen[data-stau]')].find((e) => { const r = e.getBoundingClientRect(); return r.left > 40 && r.right < 350 })?.dispatchEvent(new MouseEvent('click', { bubbles: true })))
    await s.waitForTimeout(400)
    gut('Antippen zeigt die Übersetzung', await s.evaluate(() => (document.querySelector('.st-karte-de')?.textContent ?? '').length > 1))
    await s.evaluate(() => document.querySelector('.st-karte-zu')?.click())
    await knopf(s, 'Zum Jeepney')
    await s.waitForTimeout(1100)
    gut('„Zum Jeepney“ führt zurück', (await bild(s)) === vor)
    gut('kein Ton ausgelöst', await s.evaluate(() => Object.values(window.tonAusgeloest ?? {}).every((n) => !n)))
    await s.context().close()
  },
  async loesen() {
    const s = await auf('linie=1&halt=0&stunden=130')
    const text = () => s.evaluate(() => document.querySelector('.tb-griff span').textContent)
    const zahl = async () => Number((await text()).match(/(\d+) Fahrzeug/)[1])
    const n = await zahl()
    await knopf(s, 'Lektion gemacht')
    await s.waitForTimeout(8500)
    const m = await zahl()
    gut('Lektion: Stau kürzer, aber nicht weg', m < n && m > 0, `${n} → ${m}`)
    await knopf(s, 'Stopp geschafft')
    await s.waitForTimeout(10500)
    gut('Stopp: Straße am nächsten Halt frei', (await zahl()) === 0 && (await wagen(s)) === 0, await text())
    gut('Jeepney am nächsten Halt', /Molo/.test(await s.evaluate(() => document.querySelector('.halt-titel').textContent)))
    await s.context().close()
  },
  async blaettern() {
    // Ein langer Stau reicht bis zum vorigen Halt
    const s = await auf('linie=2&halt=7&stunden=330')
    await s.evaluate(() => document.querySelector('[aria-label="Voriger Halt"]').click())
    await s.waitForTimeout(2200)
    const n = await s.evaluate(() => [...document.querySelectorAll('.st-wagen[data-stau]')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > 0 && r.left < innerWidth }).length)
    gut('Beim Zurückblättern steht das Stauende am vorigen Halt', n > 0, `${n} Teile im Bild`)
    await s.context().close()
    const aus = await auf('linie=1&halt=0&stunden=330&stau=0')
    gut('Schalter „Stau“ aus: Straße leer', (await wagen(aus)) === 0)
    await aus.context().close()
    const r = await auf('linie=1&halt=0&stunden=260', false, { reducedMotion: 'reduce' })
    const vor = await bild(r)
    await knopf(r, 'Stau ansehen')
    await r.waitForTimeout(1500)
    const [a, c] = [await bild(r), (await r.waitForTimeout(250), await bild(r))]
    gut('Bewegung reduzieren: Standbild am Stauende', a !== vor && a === c)
    await r.waitForTimeout(2300)
    gut('Bewegung reduzieren: danach normale Ansicht', (await bild(r)) === vor)
    await r.context().close()
  },
  async blasen() {
    // Blasen: Handy eine, Desktop drei, nie über Tafel oder außerhalb; ohne Derbes nur Harmloses
    await Promise.all([[false, 1, 'linie=1&halt=0'], [true, 3, 'linie=2&halt=9']].map(async ([breit, grenze, wo]) => {
      const s = await auf(`${wo}&stunden=300&derb=0`, breit)
      let [hoechst, deckt, grob, gesehen] = [0, 0, 0, 0]
      for (let i = 0; i < 60; i++) {
        const q = await s.evaluate(() => {
          const bl = [...document.querySelectorAll('.st-blase:not(.geht)')].map((e) => ({ r: e.getBoundingClientRect(), derb: e.classList.contains('derb') }))
          const ta = [...document.querySelectorAll('.halt-schild')].map((e) => e.getBoundingClientRect())
          return { n: bl.length, grob: bl.filter((x) => x.derb).length, deckt: bl.filter(({ r }) => r.left < 0 || r.right > innerWidth || ta.some((t) => r.left < t.right && r.right > t.left && r.top < t.bottom && r.bottom > t.top)).length }
        })
        hoechst = Math.max(hoechst, q.n); deckt += q.deckt; grob += q.grob; gesehen += q.n
        await s.waitForTimeout(300)
      }
      gut(`${breit ? 'Desktop' : 'Handy'}: höchstens ${grenze} Blase(n)`, hoechst <= grenze && gesehen > 0, `gesehen: ${hoechst}`)
      gut(`${breit ? 'Desktop' : 'Handy'}: Tafel frei, alles im Bild`, deckt === 0)
      gut(`${breit ? 'Desktop' : 'Handy'}: nichts Derbes, wenn aus`, grob === 0)
      await s.context().close()
    }))
  },
}
const wahl = process.argv.slice(2)
await Promise.all(Object.entries(abschnitte).filter(([n]) => !wahl.length || wahl.includes(n)).map(([n, f]) => f().catch((e) => gut(n, false, e.message.split('\n')[0]))))
await b.close()
console.log(fehler ? `${fehler} Fehler` : 'Alles gut')
process.exit(fehler ? 1 : 0)
