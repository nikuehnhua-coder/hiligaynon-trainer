// Höraufgaben in Lektion und Wiederholen, „Gerade kein Ton“, Aufnahme nicht zu laden, Hör-Modus am Desktop. Braucht einen Bau mit Tönen:
//   node tests/ton-testbau.mjs <Ordner> && node tests/ablauf/hoeren.mjs <Ordner>     etwa eine Minute, alles in WebKit
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { webkit } from '../stumm.mjs'
import { BILDER, grammatik, idsVon, loese, sicherung, starten, weiter } from './gemeinsam.mjs'

const ordner = process.argv[2]
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.m4a': 'audio/mp4' }
const server = createServer((a, r) => {
  const d = join(ordner, normalize(decodeURIComponent(a.url.split('?')[0])))
  const f = existsSync(d) && statSync(d).isDirectory() ? join(d, 'index.html') : d
  if (!existsSync(f)) return r.writeHead(404).end()
  r.writeHead(200, { 'content-type': TYP[extname(f)] ?? 'application/octet-stream' })
  createReadStream(f).pipe(r)
}).listen(4296)
const browser = await webkit.launch()
let schlecht = 0
const pruefe = (ok, text) => { if (!ok) schlecht++; console.log(`${ok ? '✓' : '✗'} ${text}`) }
const ids = [...idsVon(1, 'Begrüßung'), ...idsVon(1, 'Grundwörter').slice(0, 16)]

async function app({ breite = 390, hoehe = 844, faellig = false, kaputt = false } = {}) {
  const k = await browser.newContext({ viewport: { width: breite, height: hoehe }, locale: 'de-DE', serviceWorkers: 'block', hasTouch: breite < 800, isMobile: breite < 800 })
  await k.route(/dexie\.cloud/, (r) => r.abort())
  if (kaputt) await k.route(/\/ton\//, (r) => r.abort())
  await k.addInitScript(() => {
    const d = new Date(Date.now() - 4 * 36e5)
    localStorage.setItem('stau-fahrt', `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)
  })
  const s = await k.newPage()
  s.setDefaultTimeout(8000)
  s.on('pageerror', (e) => pruefe(false, `ABSTURZ ${e.message}`))
  await s.goto('http://localhost:4296/')
  await s.waitForSelector('.szene')
  await s.click('.tab:has-text("Profil")')
  await s.click('.zahnrad')
  await s.setInputFiles('input[type=file]', await sicherung({ ids, grammatikIds: grammatik.map((g) => g.id), faellig }))
  await s.waitForSelector('.meldung')
  await s.locator('.tab').first().click() // Die App öffnet sich dort, wo sie war
  await s.reload()
  await s.waitForSelector('.szene')
  return s
}
const bild = async (s, n) => { await s.waitForTimeout(350); await s.screenshot({ path: `${BILDER}/hoeren-${n}.png` }) }

/** Eine Lektion durch; `beiTon` sagt, was bei einer Höraufgabe geschieht. Gibt die Zahl der Höraufgaben und den Abschluss zurück */
async function lektion(s, beiTon) {
  await starten(s, 'Multiple Choice')
  let ton = 0
  for (let i = 0; i < 120 && !(await s.$('.abschluss')); i++) {
    if (!(await s.$('.lektion .aufgabe'))) { await s.waitForTimeout(60); continue }
    if (await s.$('.hoer-feld')) { ton++; if (await beiTon(s, ton)) continue }
    await loese(s)
    await weiter(s)
  }
  await s.waitForSelector('.abschluss')
  return { ton, ende: (await s.textContent('.abschluss')).replace(/\s+/g, ' ') }
}

const teile = {
  async lektion() {
    const gemerkt = new Set()
    const s = await app()
    const r = await lektion(s, async (s, n) => {
      if (n === 1) {
        await s.waitForTimeout(300)
        pruefe((await s.evaluate(() => window.tonAusgeloest.aufnahme)) > 0 && !(await s.$('.aufgabe .hil')), 'Lektion: Höraufgabe klingt, Text verborgen')
        await bild(s, '1-lektion')
      }
      // Beim ersten Mal nicht gewusst, danach die gemerkte Lösung
      const texte = await s.$$eval('.wahl', (b) => b.map((x) => x.lastChild.textContent))
      const i = texte.findIndex((t) => gemerkt.has(t))
      if (i >= 0) await s.click(`.wahl:nth-child(${i + 1})`)
      else await s.click('text=/^Weiß ich nicht/')
      await s.waitForSelector('.rueckmeldung-blatt')
      gemerkt.add(await s.$eval('.wahl.richtig', (b) => b.lastChild.textContent))
      if (n === 1) await bild(s, '2-lektion-antwort')
      await weiter(s)
      return true
    })
    pruefe(r.ton >= 3 && r.ton <= 4, `Lektion: 2 Höraufgaben, nach „Weiß ich nicht“ noch einmal (${r.ton})`)
    await s.context().close()
  },
  async kein() {
    const s = await app()
    const r = await lektion(s, async (s) => {
      await s.click('text=Gerade kein Ton')
      await s.waitForSelector('.hoer-feld', { state: 'detached' })
      pruefe(await s.$('.aufgabe .gross'), '„Gerade kein Ton“: Sofort steht eine Leseaufgabe da')
      await bild(s, '3-kein-ton')
      return false
    })
    pruefe(r.ton === 1, `danach keine Höraufgabe mehr (${r.ton})`)
    pruefe(!/schwer|falsch/i.test(r.ende), `nichts als falsch gezählt: ${r.ende.slice(0, 140)}`)
    await s.reload()
    await s.waitForSelector('.szene')
    await s.click('.tab:has-text("Profil")')
    await s.click('.zahnrad')
    pruefe(await s.isChecked('label:has-text("Gerade kein Ton") input'), 'Schalter steht im Profil')
    await s.locator('label:has-text("Gerade kein Ton")').scrollIntoViewIfNeeded()
    await bild(s, '4-schalter')
    await s.context().close()
  },
  async kaputt() {
    const s = await app({ kaputt: true })
    const r = await lektion(s, async (s) => {
      await s.waitForSelector('.hoer-feld', { state: 'detached' })
      return false
    })
    pruefe(true, `Aufnahme nicht zu laden: Lektion läuft als Leseaufgabe weiter (${r.ton} kurz gesehen)`)
    await s.context().close()
  },
  async wiederholen() {
    const s = await app({ faellig: true })
    await s.click('.tab:has-text("Vokabeln")')
    await s.click('.wiederholen-karte:not(:disabled)')
    let [ton, karten] = [0, 0]
    for (; karten < 60 && !(await s.$('.ende')); karten++) {
      await s.waitForSelector('.karte')
      if (await s.$('.hoer-feld')) {
        ton++
        if (ton === 1) await bild(s, '5-wiederholen')
        if (await s.$('.karte .wort')) pruefe(false, 'Wiederholen: Text ist zu sehen')
        if (ton === 3) {
          await s.click('text=Gerade kein Ton')
          await s.waitForSelector('.karte .wort')
        }
      }
      if (await s.$('.option')) await s.click('.option')
      else if (await s.$('.eingabe')) { await s.fill('.eingabe', 'x'); await s.press('.eingabe', 'Enter') }
      await s.waitForSelector('.antwort-fuss')
      if (ton === 1 && !(await s.$('.karte .wort'))) pruefe(false, 'Wiederholen: Text fehlt nach der Antwort')
      await s.click('.antwort-fuss .haupt')
      await s.waitForTimeout(100)
    }
    pruefe(ton > 0 && ton <= 3, `Wiederholen: ${ton} Höraufgaben in ${karten} Karten, nach „kein Ton“ keine mehr`)
    await s.context().close()
  },
  async desktop() {
    const s = await app({ breite: 1280, hoehe: 800 })
    await s.click('.tab:has-text("Vokabeln")')
    await s.waitForSelector('.vk-hoeren:not(:disabled)')
    await bild(s, '6-desktop-tab')
    await s.click('.vk-hoeren')
    await s.waitForSelector('.hoer-feld')
    await bild(s, '7-desktop')
    await s.click('.modus-chip')
    await s.click('.segmente button:has-text("Schreiben")')
    await s.waitForSelector('.lektion-fuss .eingabe, .lektion-fuss textarea')
    await bild(s, '8-desktop-schreiben')
    await s.context().close()
  },
}
// Höchstens zwei zugleich
const rest = Object.entries(teile).filter(([n]) => !process.argv[3] || n === process.argv[3])
const arbeiter = async () => {
  for (let t = rest.shift(); t; t = rest.shift()) await t[1]().catch((e) => pruefe(false, `${t[0]}: ${e.message.split('\n').slice(0, 3).join(' ')}`))
}
await Promise.all([arbeiter(), arbeiter()])
await browser.close()
server.close()
console.log(schlecht ? `✗ ${schlecht} Fehler` : 'Hören in Ordnung')
process.exit(schlecht ? 1 : 0)
