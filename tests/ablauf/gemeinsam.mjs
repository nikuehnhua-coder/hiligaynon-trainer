// Gemeinsames für die Browser-Abläufe: gebaute App ausliefern, Geräte, Lernstand laden, Aufgaben lösen.
import { spawn } from 'node:child_process'
import { mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { chromium, devices, webkit } from 'playwright'
import { DefaultScheduler, Rating } from 'ts-fsrs'

export const BILDER = process.env.BILDER ?? 'tests/ablauf/bilder'
mkdirSync(BILDER, { recursive: true })
const json = (p) => JSON.parse(readFileSync(new URL(`../../data/${p}`, import.meta.url), 'utf8'))
export const woerter = readdirSync(new URL('../../data/', import.meta.url))
  .filter((f) => f.endsWith('.json'))
  .toSorted()
  .flatMap((f) => json(f))
  .toSorted((a, b) => a.stufe - b.stufe)
export const grammatik = readdirSync(new URL('../../data/grammatik/', import.meta.url)).map((f) => json(`grammatik/${f}`))

const GERAETE = {
  iphone: [webkit, { ...devices['iPhone 14'], viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 } }],
  d1280: [chromium, { viewport: { width: 1280, height: 800 } }],
  d1920: [chromium, { viewport: { width: 1920, height: 1080 } }],
}

export async function server(port) {
  if (process.env.URL_APP) return { url: process.env.URL_APP, stopp() {} }
  const p = spawn('npx', ['vite', 'preview', '--port', String(port), '--strictPort'], { stdio: 'ignore', detached: true })
  const url = `http://localhost:${port}/`
  let da = false
  for (let i = 0; i < 200 && !da; i++) {
    da = await fetch(url).then((r) => r.ok, () => false)
    if (!da) await new Promise((r) => setTimeout(r, 100))
  }
  if (!da) throw new Error(`Testserver auf ${url} startet nicht`)
  return { url, stopp: () => p.exitCode === null && process.kill(-p.pid) }
}

/** Führt einen Ablauf auf mehreren Geräten gleichzeitig aus und sammelt Fehler der Konsole. */
export async function laufen(name, port, geraete, ablauf) {
  const s = await server(port)
  let schlecht = 0
  await Promise.all(
    geraete.map(async (g) => {
      const [art, optionen] = GERAETE[g]
      const browser = await art.launch()
      const kontext = await browser.newContext({ locale: 'de-DE', serviceWorkers: 'block', ...optionen })
      const seite = await kontext.newPage()
      seite.setDefaultTimeout(8000)
      // Testdaten verlassen den Rechner nie: jede Verbindung zur Cloud wird abgebrochen
      await kontext.route(/dexie\.cloud/, (r) => r.abort())
      const egal = /Service Worker registration blocked|dexie\.cloud|Failed to load resource/
      const meldungen = []
      seite.on('console', (m) => ['error', 'warning'].includes(m.type()) && !egal.test(m.text()) && meldungen.push(m.text().slice(0, 250)))
      seite.on('pageerror', (e) => meldungen.push(`ABSTURZ ${e.message}`))
      const bild = (n, o = {}) => seite.screenshot({ path: `${BILDER}/${name}-${n}-${g}.png`, ...o })
      const pruefe = (ok, text) => {
        if (!ok) {
          schlecht++
          console.log(`✗ ${name}/${g}: ${text}`)
        }
      }
      try {
        await seite.goto(s.url)
        await seite.waitForSelector('.szene')
        await ablauf({ seite, kontext, bild, pruefe, geraet: g, url: s.url })
        for (const m of new Set(meldungen)) pruefe(false, `Konsole: ${m}`)
        console.log(`✓ ${name}/${g} durchgelaufen`)
      } catch (e) {
        await bild('FEHLER').catch(() => {})
        pruefe(false, e.message.split('\n').slice(0, 4).join(' '))
      }
      await browser.close()
    }),
  )
  s.stopp()
  process.exitCode = schlecht ? 1 : 0
}

/** Sicherungsdatei mit gelernten Wörtern (Karten seit `tage` Tagen, fällig, wenn `faellig`). */
export async function sicherung({ ids = [], grammatikIds = [], faellig = false, tage = 3, einstellungen = {} }) {
  const s = await DefaultScheduler({ desiredRetention: 0.9, enableFuzz: false, enableShortTerm: false, allowModelOverride: false, maximumInterval: 1000 })
  const jetzt = new Date(Date.now() - tage * 864e5)
  const karten = ids.flatMap((id) =>
    ['hil-de', 'de-hil'].map((richtung) => {
      const { card } = s.review({ card: s.newCard({ now: jetzt }), grade: Rating.Good, now: jetzt })
      return { id: `${id}|${richtung}`, wortId: id, richtung, fsrs: card, faellig: faellig ? Date.now() - 1000 : Date.now() + 5 * 864e5, erstelltAm: +jetzt }
    }),
  )
  const lektionen = grammatikIds.map((g) => ({ id: `g:${g}|${+jetzt}`, lektionId: `g:${g}`, zeit: +jetzt, xp: 10, fehler: 0, aufgaben: 5, neueWoerter: 0 }))
  return {
    name: 'sicherung.json',
    mimeType: 'application/json',
    buffer: Buffer.from(
      JSON.stringify({ app: 'hiligaynon-trainer', format: 1, karten, wiederholungen: [], lektionen, einstellungen: Object.entries(einstellungen).map(([schluessel, wert]) => ({ schluessel, wert })) }),
    ),
  }
}

export const idsVon = (stufe, ...themen) => woerter.filter((w) => w.stufe === stufe && themen.includes(w.thema)).map((w) => w.id)

export async function laden(seite, datei) {
  await seite.click('.tab:has-text("Profil")')
  await seite.setInputFiles('input[type=file]', datei)
  await seite.waitForSelector('.meldung')
  await seite.waitForTimeout(300)
  await seite.click('.tab:has-text("Lernen")')
  await seite.waitForSelector('.szene')
}

const bed = (w) => w.de
/** Löst die gerade gezeigte Wort-Aufgabe; `wie`: richtig | falsch | aufgeben. Gibt die Art zurück. */
export async function loese(seite, wie = 'richtig') {
  if (await seite.$('.neu-wort')) {
    await seite.click('.lektion-fuss .haupt')
    return 'neu'
  }
  if (await seite.$('.paare')) {
    const [links, rechts] = await seite.$$eval('.paare > div', (d) => d.map((x) => [...x.children].map((b) => b.textContent)))
    for (const [i, l] of links.entries()) {
      const j = rechts.findIndex((r) => woerter.some((w) => w.hil === l && bed(w) === r))
      await seite.click(`.paare > div:nth-child(1) > button:nth-child(${i + 1})`)
      await seite.click(`.paare > div:nth-child(2) > button:nth-child(${j + 1})`)
    }
    await seite.waitForSelector('.rueckmeldung-blatt')
    await seite.click('.rueckmeldung-blatt .haupt')
    return 'paare'
  }
  const frage = (await seite.textContent('.aufgabe .gross')).trim()
  const hil = await seite.$eval('.aufgabe .gross', (e) => e.classList.contains('hil'))
  const passend = woerter.filter((w) => (hil ? w.hil : bed(w)) === frage)
  const loesungen = passend.map((w) => (hil ? bed(w) : w.hil))
  let art = 'auswahl'
  if (await seite.$('.lektion-fuss .eingabe')) {
    art = 'tippen'
    if (wie === 'aufgeben') await seite.click('.weiss-nicht')
    else {
      // bei gleichlautenden Fragen (wala, wala) nimmt die App jede passende Bedeutung nur für ihr eigenes Wort an
      await seite.fill('.eingabe', wie === 'falsch' ? 'xyzxyz' : loesungen[0].split(';')[0].replace(/\(.*?\)/g, '').trim())
      await seite.press('.eingabe', 'Enter')
    }
  } else if (await seite.$('.wahl-gitter')) {
    if (wie === 'aufgeben') await seite.click('.weiss-nicht')
    else {
      const texte = await seite.$$eval('.wahl', (b) => b.map((x) => x.lastChild.textContent))
      const i = texte.findIndex((t) => loesungen.includes(t) === (wie === 'richtig'))
      await seite.click(`.wahl:nth-child(${i + 1})`)
    }
  } else {
    await seite.click('.lektion-fuss .haupt')
    await seite.click(wie === 'richtig' ? '.selbst-wahl .haupt:not(.zweit)' : '.selbst-wahl .zweit')
    return 'aufdecken'
  }
  await seite.waitForSelector('.rueckmeldung-blatt')
  return art
}
export const weiter = async (seite) => {
  if (await seite.$('.rueckmeldung-blatt')) await seite.click('.rueckmeldung-blatt .haupt')
  await seite.waitForTimeout(30)
}

export async function starten(seite, modus) {
  await seite.click('.halt-info .haupt')
  await seite.waitForSelector('.blatt')
  if (modus) await seite.click(`.blatt .segmente button:has-text("${modus}")`)
  await seite.click('.blatt > .haupt')
  await seite.waitForSelector('.lektion .aufgabe')
}

export async function lektionLoesen(seite, plan = {}, bild) {
  const arten = {}
  for (let i = 0; i < 90 && !(await seite.$('.abschluss')); i++) {
    if (!(await seite.$('.lektion .aufgabe'))) {
      await seite.waitForTimeout(60)
      continue
    }
    // `plan` zählt nur Abfragen, nicht das Vorstellen neuer Wörter
    const nr = (arten.auswahl ?? 0) + (arten.tippen ?? 0) + (arten.aufdecken ?? 0)
    const art = await loese(seite, plan[nr])
    arten[art] = (arten[art] ?? 0) + 1
    if (bild && art !== 'neu' && (plan[nr] || arten[art] === 1) && (await seite.$('.rueckmeldung-blatt'))) {
      await seite.waitForTimeout(250)
      await bild(`${art}-${plan[nr] ?? 'richtig'}`)
    }
    await weiter(seite)
  }
  await seite.waitForSelector('.abschluss')
  return arten
}
