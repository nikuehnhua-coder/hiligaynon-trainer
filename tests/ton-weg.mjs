// Der ganze Weg einer Aufnahme mit künstlicher Stimme: einsprechen, schließen, offline weitermachen, senden, einarbeiten, in der App hören,
// aussortieren, löschen. Arbeitet in einer Kopie des Projekts (Temp-Ordner), im echten bleibt nichts zurück. Vorher `npm run build`.
//   node tests/ton-weg.mjs [chromium|webkit]     womit eingesprochen wird; abgespielt wird immer in WebKit (Test-Chromium kann kein AAC). Etwa 90 s.
import { execFileSync } from 'node:child_process'
import { createReadStream, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { extname, join, normalize } from 'node:path'
import { grammatik, sicherung } from './ablauf/gemeinsam.mjs'
import { chromium, devices, webkit } from './stumm.mjs'
import { silben } from './stimme.mjs'

const womit = process.argv[2] ?? 'chromium'
const BILDER = process.env.BILDER ?? 'tests/ablauf/bilder'
const WOERTER = 17
const wurzel = new URL('..', import.meta.url).pathname
const kopie = mkdtempSync(join(tmpdir(), 'ton-weg-'))
for (const f of ['src', 'data', 'scripts', 'public', 'index.html', 'package.json', 'vite.config.ts', 'tsconfig.json', 'tsconfig.app.json', 'tsconfig.node.json', 'dexie-cloud.json', 'tests/stumm.mjs', 'tests/stumm.browser.js'])
  if (existsSync(join(wurzel, f))) cpSync(join(wurzel, f), join(kopie, f), { recursive: true })
rmSync(join(kopie, 'public/ton'), { recursive: true, force: true })
symlinkSync(join(wurzel, 'node_modules'), join(kopie, 'node_modules'))
const eingang = join(kopie, 'audio-eingang')
mkdirSync(eingang)
const ruf = (...a) => execFileSync('node', ['scripts/aufnahmen.mjs', ...a], { cwd: kopie, encoding: 'utf8' })
const bauen = () => execFileSync('npx', ['vite', 'build', '--logLevel', 'error'], { cwd: kopie, stdio: ['ignore', 'ignore', 'inherit'] })
const liste = () => JSON.parse(readFileSync(join(kopie, 'data/aufnahmen/liste.json'), 'utf8'))

let ordner = join(wurzel, 'dist')
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.m4a': 'audio/mp4' }
const geladen = []
const server = createServer((a, r) => {
  const pfad = a.url.split('?')[0]
  const d = join(ordner, normalize(decodeURIComponent(pfad)))
  const f = existsSync(d) && statSync(d).isDirectory() ? join(d, 'index.html') : d
  if (pfad.startsWith('/ton/')) geladen.push(pfad)
  if (!existsSync(f)) return r.writeHead(404).end()
  r.writeHead(200, { 'content-type': TYP[extname(f)] ?? 'application/octet-stream', 'cache-control': 'no-cache' })
  createReadStream(f).pipe(r)
}).listen(Number(process.env.PORT ?? 4298))
const url = `http://localhost:${process.env.PORT ?? 4298}/`
let schlecht = 0
const pruefe = (ok, text) => { if (!ok) schlecht++; console.log(`${ok ? '✓' : '✗'} ${text}`) }
const uhr = Date.now()
const zeit = () => `${Math.round((Date.now() - uhr) / 1000)} s`

/** Falsches Mikrofon: leises Rauschen, dazu auf Zuruf künstliche Silben */
const stimme = Buffer.from(new Float32Array(silben(4)).buffer).toString('base64')
const mikrofon = ({ stimme }) => {
  const werte = new Float32Array(Uint8Array.from(atob(stimme), (c) => c.charCodeAt(0)).buffer)
  let [c, ziel] = []
  const strom = async () => {
    if (!c) {
      c = new AudioContext({ sampleRate: 48000 })
      ziel = c.createMediaStreamDestination()
      const r = c.createBuffer(1, 48000, 48000)
      r.getChannelData(0).forEach((_, i, a) => { a[i] = (Math.random() * 2 - 1) * 0.0008 })
      const q = c.createBufferSource()
      q.buffer = r
      q.loop = true
      q.connect(ziel)
      q.start()
    }
    await c.resume()
    return ziel.stream.clone()
  }
  const da = navigator.mediaDevices ?? {}
  Object.defineProperty(da, 'getUserMedia', { value: strom, configurable: true })
  if (!navigator.mediaDevices) Object.defineProperty(navigator, 'mediaDevices', { value: da })
  window.rede = (laut = 1, mal = 1) => new Promise((ja) => {
    const b = c.createBuffer(1, werte.length, 48000)
    b.getChannelData(0).set(werte.map((v) => v * laut))
    for (let i = 0; i < mal; i++) {
      const q = c.createBufferSource()
      q.buffer = b
      q.connect(ziel)
      q.start(c.currentTime + 0.35 + i * 1.7)
      if (i === mal - 1) q.onended = () => ja()
    }
  })
}

const [einsprecher, abspieler] = await Promise.all([(womit === 'webkit' ? webkit : chromium).launch(), webkit.launch()])
const handy = { ...devices['iPhone 14'], viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 } }
const k1 = await einsprecher.newContext(womit === 'webkit' ? { ...handy, locale: 'en-US' } : { viewport: { width: 390, height: 844 }, locale: 'en-US', acceptDownloads: true })
await k1.route(/dexie\.cloud/, (r) => r.abort())
await k1.addInitScript(mikrofon, { stimme })
let s = await k1.newPage()
s.setDefaultTimeout(8000)
s.on('pageerror', (e) => pruefe(false, `ABSTURZ ${e.message}`))
const bild = (seite, n) => seite.screenshot({ path: `${BILDER}/ton-${n}.png` })
const oeffnen = async () => { await s.goto(`${url}?review`); await s.waitForSelector('.pruefmodus') }
const reihe = (n) => s.click(`.vk-gruppe:has(h2:text-is("Lend us your voice")) .set-zeile:nth-child(${n})`)
const zahl = (n) => s.textContent(`.vk-gruppe:has(h2:text-is("Lend us your voice")) .set-zeile:nth-child(${n}) .set-zahl`)
const sprechen = async (laut, mal, vonSelbst = false) => {
  if (!vonSelbst && !(await s.$('.sprechen.laeuft'))) await s.click('.sprech-knopf:not([disabled])')
  await s.waitForSelector('.sprechen.laeuft')
  await s.evaluate(([l, m]) => window.rede(l, m), [laut, mal])
  await s.waitForTimeout(250)
  await s.click('.sprech-knopf')
  await s.waitForFunction(() => !document.querySelector('.sprechen.laeuft') && !document.querySelector('.sprech-knopf').disabled)
  return s.textContent('.sprech-hinweis')
}

try {
  // ---------- 1. Einsprechen ----------
  await oeffnen()
  await s.evaluate(() => navigator.serviceWorker?.ready.then(() => 1))
  // Ein Wort mit eigener Fassung: Die soll sie sprechen
  await s.click('.vk-gruppe:has(h2:text-is("Words")) .set-zeile')
  await s.click('.u-gut')
  await s.click('.schliessen')
  await s.waitForTimeout(500)
  await bild(s, '1-start')
  await reihe(1)
  await s.waitForSelector('.sprech-reihe')
  await bild(s, '2-reihe')
  await s.click('.sprech-knopf')
  await s.waitForSelector('.sprech-zustimmung')
  await s.waitForTimeout(400)
  await bild(s, '3-zustimmung')
  await s.click('.sprech-zustimmung .haupt')
  await s.waitForSelector('.sprechen.laeuft')
  await bild(s, '4-laeuft')
  const wie = await sprechen(1, 1)
  pruefe(/^Recorded/.test(wie), `Gute Aufnahme ist sofort gespeichert (${wie})`)
  await bild(s, '5-fertig')
  await s.click('.sprech-taten .modus-chip:has-text("Listen")')
  await s.waitForTimeout(200)
  pruefe(await s.$('.sprech-taten .modus-chip:has-text("Playing")'), 'Anhören geht')
  await s.waitForSelector('.sprech-taten .modus-chip:has-text("Listen")')
  const zweimal = await sprechen(1, 2)
  pruefe(/more than one/.test(zweimal), `Zweimal gesprochen: ${zweimal}`)
  await bild(s, '6-zweifel')
  const leise = await sprechen(0.02, 1)
  pruefe(/quiet|noise|hear anything/.test(leise), `Zu leise: ${leise}`)
  pruefe(/^Recorded/.test(await sprechen(1, 1)), 'Danach klappt es')
  for (let i = 1; i < WOERTER; i++) {
    await s.click('.sprechen .haupt')
    const h = await sprechen(1, 1, true)
    if (!/^Recorded/.test(h)) pruefe(false, `Wort ${i + 1}: ${h}`)
  }
  pruefe((await s.textContent('.wh-zaehler')).startsWith(`${WOERTER} `), `${WOERTER} Wörter hintereinander (${zeit()})`)
  // ---------- 2. Schließen, offline weitermachen ----------
  await s.close()
  s = await k1.newPage()
  s.setDefaultTimeout(8000)
  s.on('pageerror', (e) => pruefe(false, `ABSTURZ ${e.message}`))
  await oeffnen()
  pruefe((await zahl(1)).startsWith(`${WOERTER}/`), `Nach dem Schließen noch da: ${await zahl(1)}`)
  if (womit === 'chromium') {
    await k1.setOffline(true)
    await s.reload()
    await s.waitForSelector('.pruefmodus')
  }
  await reihe(2)
  pruefe(/^Recorded/.test(await sprechen(1, 1)), 'Offline einen Satz eingesprochen')
  await s.click('.schliessen')
  const offen = await s.textContent('.pruef-offen')
  pruefe(offen.includes(`${WOERTER + 1} recordings`), `Anzeige: ${offen}`)
  await s.fill('.pruef-name input', 'Testperson')
  await bild(s, '7-senden')
  // ---------- 3. Senden ----------
  const senden = async () => {
    if (womit === 'webkit') {
      await s.evaluate(() => {
        window.geteilt = null
        navigator.canShare = () => true
        navigator.share = async ({ files }) => { window.geteilt = await files[0].text() }
      })
      await s.click('.haupt:has-text("Send my")')
      await s.waitForFunction(() => window.geteilt)
      return s.evaluate(() => window.geteilt)
    }
    const [d] = await Promise.all([s.waitForEvent('download'), s.click('.haupt:has-text("Send my")')])
    return readFileSync(await d.path(), 'utf8')
  }
  const datei = await senden()
  const inhalt = JSON.parse(datei)
  writeFileSync(join(eingang, 'runde1.txt'), datei)
  pruefe(inhalt.aufnahmen.length === WOERTER + 1 && inhalt.ergebnisse.length === 1, `Eine Datei mit ${inhalt.ergebnisse.length} Antwort und ${inhalt.aufnahmen.length} Aufnahmen, ${Math.round(datei.length / 1024)} KB`)
  await s.waitForTimeout(200)
  pruefe(!(await s.$('.pruef-offen')), 'Danach ist nichts mehr offen')
  await k1.setOffline(false)

  // ---------- 4. Einarbeiten ----------
  const bericht = ruf('einarbeiten')
  const da = liste()
  pruefe(Object.keys(da).length === WOERTER + 1, `Eingearbeitet: ${Object.keys(da).length} von ${WOERTER + 1}\n   ${bericht.trim().split('\n').slice(-3).join('\n   ')}`)
  bauen()
  ordner = join(kopie, 'dist')
  console.log(`  neu gebaut (${zeit()})`)

  // ---------- 5. In der App hören ----------
  const k2 = await abspieler.newContext({ ...handy, locale: 'de-DE' })
  await k2.route(/dexie\.cloud/, (r) => r.abort())
  const a = await k2.newPage()
  a.setDefaultTimeout(8000)
  a.on('pageerror', (e) => pruefe(false, `ABSTURZ ${e.message}`))
  const wortIds = Object.keys(da).filter((id) => inhalt.aufnahmen.some((x) => x.id === id) && id !== inhalt.aufnahmen.at(-1).id)
  const laden = async (ids, faellig = false) => {
    await a.goto(url)
    await a.waitForSelector('.szene')
    await a.click('.tab:has-text("Profil")')
    await a.click('.zahnrad')
    await a.setInputFiles('input[type=file]', await sicherung({ ids, grammatikIds: grammatik.map((g) => g.id), faellig }))
    await a.waitForSelector('.meldung')
    await a.reload()
    await a.waitForSelector('.szene')
  }
  geladen.length = 0
  await laden(wortIds.slice(0, 12))
  await a.click('.tab:has-text("Vokabeln")')
  await a.waitForSelector('.vk-hoeren')
  const zu = await a.textContent('.vk-hoeren')
  pruefe((await a.isDisabled('.vk-hoeren')) && /Noch 3 gelernte/.test(zu), `Mit 12 Wörtern noch zu: ${zu}`)
  await a.locator('.vk-hoeren').scrollIntoViewIfNeeded()
  await bild(a, '8-gesperrt')
  await laden(wortIds)
  pruefe(geladen.length === 0, 'Beim Start wird kein Ton geladen')
  await a.click('.tab:has-text("Profil")')
  await a.waitForSelector('.mit-hoeren')
  pruefe((await a.textContent('.mit-hoeren')).includes(`${wortIds.length} von deinen`), `Profil: ${(await a.textContent('.mit-hoeren strong')).trim()}`)
  await a.locator('.mit-hoeren').scrollIntoViewIfNeeded()
  await bild(a, '9-profil')
  await a.click('.tab:has-text("Vokabeln")')
  await a.waitForTimeout(8500) // so lange nach dem Start beginnt das Vorladen
  pruefe(new Set(geladen).size === new Set(Object.values(da)).size && geladen.length === new Set(geladen).size, `Vorgeladen: ${new Set(geladen).size}, keine doppelt (${geladen.length})`)
  await a.click('.vk-hoeren')
  await a.waitForSelector('.hoer-feld')
  await a.waitForTimeout(500)
  const toene = () => a.evaluate(() => window.tonAusgeloest.aufnahme)
  pruefe((await toene()) === 1, 'Hör-Modus: spielt von selbst einmal')
  const verborgen = await a.evaluate(() => !document.querySelector('.hoer-text'))
  pruefe(verborgen, 'Text ist verborgen')
  await bild(a, '10-hoeren')
  await a.click('.hoer-tempo button:has-text("Nochmal")')
  await a.waitForTimeout(150)
  await a.click('.hoer-tempo button:has-text("Langsamer")')
  await a.waitForTimeout(700)
  pruefe((await toene()) === 3, '„Nochmal“ und „Langsamer“ spielen')
  let [gesehen, satzBild, schreibBild] = [0, false, false]
  for (; gesehen < 30 && !(await a.$('.spiel-ende')); gesehen++) {
    const [schreiben, satz] = [await a.$('.lektion-fuss textarea, .lektion-fuss input'), await a.$('.hoer-saetze')]
    if (satz && !satzBild) { satzBild = true; await a.waitForTimeout(300); await bild(a, '11-satz') }
    if (schreiben && !schreibBild) { schreibBild = true; await a.waitForTimeout(300); await bild(a, '12-schreiben') }
    await a.click('text=/^Weiß ich nicht/')
    await a.waitForSelector('.lektion.mit-blatt')
    if (!(await a.$('.hoer-text'))) pruefe(false, 'Text erscheint nach der Antwort nicht')
    if (gesehen === 0) { await a.waitForTimeout(400); await bild(a, '13-aufgeloest') }
    await a.click('.rueckmeldung-blatt .haupt')
    await a.waitForSelector('.lektion:not(.mit-blatt)')
  }
  pruefe(await a.$('.spiel-ende'), `Runde zu Ende nach ${gesehen} Aufgaben (Falsches kommt einmal wieder)`)
  await bild(a, '14-ende')
  await a.click('.spiel-ende .neben')

  // ---------- 6. Aussortieren und löschen ----------
  const raus = wortIds[0]
  ruf('falsch', raus)
  pruefe(!(raus in liste()), 'Als falsch markiert: aus der App raus')
  await s.click('.vk-gruppe:has(h2:text-is("Lend us your voice")) .set-zeile:has-text("My recordings")')
  await bild(s, '15-meine')
  await s.click('text=Delete all my recordings')
  await s.click('text=Yes, delete all')
  await s.waitForSelector('text=No recordings on this device')
  await s.click('.zurueck')
  const weg = await senden()
  pruefe(JSON.parse(weg).aufnahmen.every((x) => x.geloescht && !x.daten), 'Datei meldet die Löschung, ohne Ton')
  writeFileSync(join(eingang, 'runde2.txt'), weg)
  ruf('einarbeiten')
  pruefe(Object.keys(liste()).length === 0, 'Nach dem Löschen ist keine Aufnahme mehr in der App')
} catch (e) {
  pruefe(false, e.message.split('\n').slice(0, 4).join(' '))
  await bild(s, 'FEHLER').catch(() => {})
}
await Promise.all([einsprecher.close(), abspieler.close()])
server.close()
rmSync(kopie, { recursive: true, force: true })
console.log(`${schlecht ? `✗ ${schlecht} Fehler` : 'Alles in Ordnung'} (${zeit()})`)
process.exit(schlecht ? 1 : 0)
