// Gemeinsames für die Browser-Abläufe: gebaute App ausliefern, Geräte, Lernstand laden, Aufgaben lösen.
import { spawn } from 'node:child_process'
import { mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { chromium, devices, webkit } from '../stumm.mjs'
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

export const saetze = readdirSync(new URL('../../data/saetze/', import.meta.url))
  .filter((f) => f.startsWith('linie'))
  .flatMap((f) => json(`saetze/${f}`))

const GERAETE = {
  // ANDROID=1: dieselben Handy-Abläufe auf einem üblichen Android-Handy (412×839, Chrome) statt auf dem iPhone
  iphone: process.env.ANDROID
    ? [chromium, devices['Pixel 7']]
    : [webkit, { ...devices['iPhone 14'], viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 } }],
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
      const kontext = await browser.newContext({ locale: 'de-DE', serviceWorkers: 'block', mitSchaffnerin: name.startsWith('schaffnerin') || name === 'musik', mitMusik: name === 'musik', ...optionen })
      // Die Kamerafahrt am Stau (einmal am Tag, rund 8 Sekunden ohne Bedienung) prüft stau.mjs; hier gilt sie für heute als gezeigt
      if (!name.startsWith('stau'))
        await kontext.addInitScript(() => {
          const d = new Date(Date.now() - 4 * 36e5)
          try { localStorage.setItem('stau-fahrt', `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`) } catch { /* ohne Speicher keine Fahrt */ }
        })
      const seite = await kontext.newPage()
      seite.setDefaultTimeout(8000)
      // Testdaten verlassen den Rechner nie: jede Verbindung zur Cloud wird abgebrochen
      await kontext.route(/dexie\.cloud/, (r) => r.abort())
      const egal = /TypeError: (Load failed|Failed to fetch)|Service Worker registration blocked|dexie\.cloud|Failed to load resource/
      const meldungen = []
      seite.on('console', (m) => ['error', 'warning'].includes(m.type()) && !egal.test(m.text()) && meldungen.push(m.text().slice(0, 250)))
      seite.on('pageerror', (e) => meldungen.push(`ABSTURZ ${e.message}`))
      const bild = (n, o = {}) => seite.screenshot({ path: `${BILDER}/${name}-${n}-${g}.png`, ...o })
      let sauber = true
      const pruefe = (ok, text) => {
        if (!ok) {
          sauber = false
          schlecht++
          console.log(`✗ ${name}/${g}: ${text}`)
        }
      }
      try {
        await seite.goto(s.url)
        await seite.waitForSelector('.szene')
        await ablauf({ seite, kontext, bild, pruefe, geraet: g, url: s.url })
        for (const m of new Set(meldungen)) pruefe(false, `Konsole: ${m}`)
        console.log(`${sauber ? '✓' : '–'} ${name}/${g} durchgelaufen${sauber ? '' : ', aber mit Fehlern'}`)
      } catch (e) {
        await bild('FEHLER').catch(() => {})
        pruefe(false, e.message.split('\n').slice(0, 4).join(' '))
      }
      await browser.close()
    }),
  )
  s.stopp()
  // Ein späterer Ablauf im selben Skript darf einen Fehler nicht wieder überdecken
  if (schlecht) process.exitCode = 1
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

/** Einstellungen, Abgleich und Sicherung liegen im Profil hinter dem Zahnrad. */
export async function einstellungen(seite) {
  await seite.click('.tab:has-text("Profil")')
  await seite.click('.zahnrad')
}

export async function laden(seite, datei) {
  await einstellungen(seite)
  await seite.setInputFiles('input[type=file]', datei)
  await seite.waitForSelector('.meldung')
  await seite.waitForTimeout(300)
  await seite.click('.tab:has-text("Lernen")')
  await seite.waitForSelector('.szene')
}

const bed = (w) => w.de
const nackt = (t) => t.toLowerCase().replace(/[^a-zñ ]/g, '').replace(/ +/g, ' ').trim()

/** Satz mit Lücke: über die Übersetzung und den Text rund um die Lücke den Satz finden. */
async function lueckeLoesen(seite, wie) {
  const [vor, nach] = await seite.$eval('.g-satz', (e) => {
    const t = (x) => (x?.nodeType === 3 ? x.textContent : '')
    const l = e.querySelector('.g-luecke')
    return [t(l.previousSibling), t(l.nextSibling)]
  })
  const de = (await seite.textContent('.vorgabe-satz')).trim()
  // Zwei Sätze können dieselbe Übersetzung haben (Essig: suka, langgaw): Dann entscheidet, was zur Wahl steht
  const passend = saetze.filter((x) => x.de === de && x.hil.startsWith(vor.trim()) && x.hil.endsWith(nach) && x.hil.length > (vor + nach).trim().length)
    .map((x) => x.hil.slice(vor.length, x.hil.length - nach.length).trim())
  const wahl = await seite.$$eval('.wahl', (l) => l.map((x) => x.lastChild.textContent))
  const loesung = passend.find((x) => wahl.includes(x)) ?? passend[0]
  if (wie === 'aufgeben') await seite.click('.weiss-nicht')
  else if (await seite.$('.lektion-fuss .eingabe')) {
    await seite.fill('.eingabe', wie === 'falsch' ? 'xyzxyz' : loesung)
    await seite.press('.eingabe', 'Enter')
  } else {
    const texte = await seite.$$eval('.wahl', (b) => b.map((x) => x.lastChild.textContent))
    const i = texte.findIndex((t) => (t === loesung) === (wie !== 'falsch'))
    await seite.click(`.wahl:nth-child(${i + 1})`)
  }
  await seite.waitForSelector('.rueckmeldung-blatt')
  return 'luecke'
}

/** Ganzer Satz: Bausteine legen oder tippen. */
async function satzLoesen(seite, wie) {
  const de = (await seite.textContent('.vorgabe-satz')).trim()
  const bausteine = await seite.$('.g-vorrat')
  const moegliche = saetze.filter((x) => x.de === de)
  let satz = moegliche[0]
  if (bausteine) {
    const steine = (await seite.$$eval('.g-vorrat .g-stein', (b) => b.map((x) => x.textContent))).map(nackt)
    satz = moegliche.find((x) => nackt(x.hil).split(' ').every((w) => steine.includes(w)))
  }
  if (wie === 'aufgeben') await seite.click('.weiss-nicht')
  else if (bausteine) {
    const reihe = nackt(satz.hil).split(' ')
    if (wie === 'falsch') reihe.pop()
    for (const w of reihe)
      await seite.locator('.g-vorrat .g-stein:not(.benutzt)').filter({ hasText: new RegExp(`^${w.replace(/(.)/g, '$1-?')}$`, 'i') }).first().click()
    await seite.click('.lektion-fuss .haupt')
  } else {
    await seite.fill('.eingabe', wie === 'falsch' ? satz.hil.split(' ').slice(1).join(' ') + ' ako' : satz.hil.toLowerCase())
    await seite.press('.eingabe', 'Enter')
  }
  await seite.waitForSelector('.rueckmeldung-blatt')
  return 'satz'
}
/** Löst die gerade gezeigte Wort-Aufgabe; `wie`: richtig | falsch | aufgeben. Gibt die Art zurück. */
export async function loese(seite, wie = 'richtig') {
  if (await seite.$('.neu-wort')) {
    await seite.click('.lektion-fuss .haupt')
    return 'neu'
  }
  if (await seite.$('.g-luecke')) return lueckeLoesen(seite, wie)
  if (await seite.$('.vorgabe-satz')) return satzLoesen(seite, wie)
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
  for (let i = 0; i < 120 && !(await seite.$('.abschluss')); i++) {
    if (!(await seite.$('.lektion .aufgabe'))) {
      await seite.waitForTimeout(60)
      continue
    }
    // `plan` zählt nur Abfragen, nicht das Vorstellen neuer Wörter
    const nr = Object.entries(arten).reduce((n, [a, z]) => (a === 'neu' ? n : n + z), 0)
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
