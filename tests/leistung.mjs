// Leistung und Stabilität der gebauten App messen (vorher npm run build). Ganz allein laufen lassen, bei ruhigem Mac.
//   node tests/leistung.mjs [linien|wischen|ruhe|wege] [chromium|webkit]     ohne Angabe: alle vier in Chromium, zusammen rund 4 Minuten
//   DIST=<Ordner> misst einen anderen Bau (alt gegen neu), LINIE=4 HALT=2 eine andere Stelle, BREMSE=4 bremst den Prozessor (nur Chromium),
//   MINUTEN=10 verlängert „ruhe“, STAU=1 mit langem Stau, WECHSEL=100 und WISCHE=50 ändern die Anzahl, ZEIT=21 die Uhrzeit, JSON=1 gibt nur Zahlen aus.
// Speicher: ganzer Prozess der Seite (das zählt für das Handy). Last: Rechenzeit aller Prozesse des Browsers, 100 % = ein Kern voll.
import { execFileSync } from 'node:child_process'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { lernstand } from './daten/lesen.mjs'
import { chromium, webkit } from './stumm.mjs'

const teile = process.argv.slice(2).filter((a) => ['linien', 'wischen', 'ruhe', 'wege'].includes(a))
const inWebkit = process.argv.includes('webkit')
const U = process.env
const DIST = U.DIST ?? 'dist'
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' }
const server = createServer((q, a) => {
  let p = join(DIST, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)))
  if (!existsSync(p) || statSync(p).isDirectory()) p = join(DIST, 'index.html')
  a.writeHead(200, { 'content-type': TYP[extname(p)] ?? 'application/octet-stream', 'cache-control': 'no-store' })
  createReadStream(p).pipe(a)
})
await new Promise((f) => server.listen(0, f))
const url = `http://localhost:${server.address().port}/`
const pause = (ms) => new Promise((f) => setTimeout(f, ms))
const mb = (x) => Math.round(x)

/** Prozesse: Nummer, Speicher (MB) und verbrauchte Rechenzeit (s) */
const ps = () => execFileSync('ps', ['-axo', 'pid=,ppid=,rss=,time=,command='], { encoding: 'utf8', maxBuffer: 1e8 }).split('\n').flatMap((z) => {
  const m = z.match(/^\s*(\d+)\s+(\d+)\s+(\d+)\s+([\d:.-]+)\s+(.*)$/)
  if (!m) return []
  return [{ pid: +m[1], ppid: +m[2], mb: +m[3] / 1024, cpu: m[4].split(/[:-]/).reduce((s, x) => s * 60 + Number(x), 0), was: m[5] }]
})
const vorher = new Set(ps().map((p) => p.pid))
const b = await (inWebkit ? webkit : chromium).launch()
/** nur, was dieser Browser gestartet hat */
const eigene = () => ps().filter((p) => !vorher.has(p.pid) && /ms-playwright/.test(p.was))
const seitenProzess = () => eigene().filter((p) => (inWebkit ? /WebContent/ : /type=renderer/).test(p.was)).toSorted((x, y) => y.mb - x.mb)[0]
const grafik = () => eigene().filter((p) => (inWebkit ? /\.GPU/ : /type=gpu/).test(p.was)).reduce((s, p) => s + p.mb, 0)

async function start({ stau = !!U.STAU, bremse = Number(U.BREMSE ?? 1) } = {}) {
  const k = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, locale: 'de-DE', serviceWorkers: 'block', hasTouch: true, isMobile: true })
  await k.route(/dexie\.cloud/, (r) => r.abort())
  await k.addInitScript((h) => {
    const alt = Date.prototype.getHours
    // oxlint-disable-next-line no-extend-native -- nur in der Testseite
    Date.prototype.getHours = function () { return Math.abs(this - Date.now()) < 5000 ? h : alt.call(this) }
    const d = new Date(Date.now() - 4 * 36e5)
    try { localStorage.setItem('stau-fahrt', `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`) } catch { /* egal */ }
  }, Number(U.ZEIT ?? 11))
  const s = await k.newPage()
  const q = { abstuerze: 0, neuGeladen: -1 }
  s.on('crash', () => { q.abstuerze++ })
  s.on('pageerror', (e) => console.log('FEHLER', e.message))
  s.on('domcontentloaded', () => { q.neuGeladen++ })
  await s.goto(url)
  await s.click('.tab:has-text("Profil")')
  await s.click('.zahnrad')
  await s.setInputFiles('input[type=file]', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(lernstand(stau ? -21 : 0))) })
  await s.waitForSelector('.meldung')
  await s.reload()
  await s.waitForSelector('.neu-laden.weg', { state: 'attached', timeout: 60_000 })
  await pause(2500)
  if (U.LINIE) { await s.click(`.linien-chip:nth-child(${U.LINIE})`); await pause(2500) }
  for (let i = 0; i < Number(U.HALT ?? 0); i++) { await s.click('.halt-blaettern button:last-child'); await pause(1200) }
  const c = inWebkit ? null : await k.newCDPSession(s)
  await c?.send('Performance.enable')
  if (c && bremse > 1) await c.send('Emulation.setCPUThrottlingRate', { rate: bremse })
  await s.evaluate(() => {
    const m = (window.mess = { bilder: [], lang: [], an: false })
    let vor = 0
    const f = (t) => { if (vor && m.an) m.bilder.push(t - vor); vor = t; requestAnimationFrame(f) }
    requestAnimationFrame(f)
    try { new PerformanceObserver((l) => { if (m.an) for (const e of l.getEntries()) m.lang.push(e.duration) }).observe({ entryTypes: ['longtask'] }) } catch { /* WebKit kennt das nicht */ }
  })
  const zahlen = async () => {
    const d = c && Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]))
    const teile = await s.evaluate(() => document.querySelectorAll('*').length)
    return { mb: mb(seitenProzess()?.mb ?? 0), gpu: mb(grafik()), knoten: d?.Nodes ?? 0, heap: d ? mb(d.JSHeapUsedSize / 1048576) : 0, teile, faden: d?.TaskDuration ?? 0 }
  }
  const messen = async (f) => {
    await s.evaluate(() => { window.mess.bilder = []; window.mess.lang = []; window.mess.an = true })
    await f()
    const { bilder, lang } = await s.evaluate(() => { window.mess.an = false; return window.mess })
    const l = bilder.toSorted((x, y) => x - y)
    return { laengster: Math.round(l.at(-1) ?? 0), p95: Math.round(l[Math.floor(l.length * 0.95)] ?? 0), ueber50: l.filter((x) => x > 50.5).length, ueber34: l.filter((x) => x > 34).length, bilder: l.length, aufgabe: Math.round(Math.max(0, ...lang)) }
  }
  return { k, s, c, q, zahlen, messen, async ende() { await k.close() } }
}

const ablaeufe = {
  /** Schnell zwischen den Linien hin und her tippen */
  async linien() {
    const { s, c, q, zahlen, messen, ende } = await start()
    const n = Number(U.WECHSEL ?? 100)
    const anfang = await zahlen()
    const verlauf = []
    let reaktion = 0
    const bild = await messen(async () => {
      for (let i = 0; i < n && !q.abstuerze; i++) {
        const ziel = [2, 4, 1, 6, 3, 5][i % 6]
        // Wie schnell ist der getippte Knopf markiert?
        const ms = await s.evaluate((z) => new Promise((f) => {
          const e = document.querySelector(`.linien-chip:nth-child(${z})`)
          const t0 = performance.now()
          e.click()
          const schau = () => (e.classList.contains('aktiv') ? requestAnimationFrame(() => f(performance.now() - t0)) : performance.now() - t0 > 4000 ? f(4000) : requestAnimationFrame(schau))
          schau()
        }), ziel).catch(() => 9999)
        reaktion = Math.max(reaktion, ms)
        await pause([60, 140, 90, 260][i % 4])
        if (i % Math.ceil(n / 10) === 0) verlauf.push(await zahlen())
      }
    }).catch((e) => ({ fehler: e.message.slice(0, 80) }))
    if (q.abstuerze) { await ende(); return { abgestuerzt: true, verlauf: verlauf.map((v) => v.mb) } }
    await s.waitForSelector('.linien-bild:not(.alt) .neu-laden.weg', { state: 'attached', timeout: 30_000 }).catch(() => {})
    await pause(10_000)
    const danach = await zahlen()
    await c?.send('HeapProfiler.collectGarbage')
    await pause(500)
    const geraeumt = await zahlen()
    await ende()
    return { wechsel: n, neuGeladen: q.neuGeladen - 1, mbAnfang: anfang.mb, mbHoechstens: Math.max(...verlauf.map((v) => v.mb)), mbNach10s: danach.mb, mbGeraeumt: geraeumt.mb, gpuHoechstens: Math.max(...verlauf.map((v) => v.gpu)), knotenAnfang: anfang.knoten, knotenHoechstens: Math.max(...verlauf.map((v) => v.knoten)), knotenNach10s: danach.knoten, knopfMs: Math.round(reaktion), laengsterHaenger: bild.laengster, verlaufMb: verlauf.map((v) => v.mb).join(' ') }
  },
  /** Schnell hin und her wischen, wie ein Finger */
  async wischen() {
    const { s, c, zahlen, messen, ende } = await start({ bremse: Number(U.BREMSE ?? 4) })
    const finger = async (r) => {
      if (!c) return s.evaluate(async (r) => {
        const [y, x0] = [260, r > 0 ? 330 : 60]
        const el = document.elementFromPoint(x0, y)
        const los = (art, x) => (el.isConnected ? el : document.elementFromPoint(x, y)).dispatchEvent(new PointerEvent(art, { bubbles: true, cancelable: true, isPrimary: true, pointerId: 7, pointerType: 'touch', button: art === 'pointermove' ? -1 : 0, buttons: art === 'pointerup' ? 0 : 1, clientX: x, clientY: y }))
        los('pointerdown', x0)
        for (let i = 1; i <= 5; i++) { await new Promise((f) => setTimeout(f, 16)); los('pointermove', x0 - r * 34 * i) }
        los('pointerup', x0 - r * 170)
      }, r)
      const [y, x0] = [260, r > 0 ? 330 : 60]
      const punkt = (typ, x) => c.send('Input.dispatchTouchEvent', { type: typ, touchPoints: typ === 'touchEnd' ? [] : [{ x, y }] })
      await punkt('touchStart', x0)
      for (let i = 1; i <= 5; i++) { await punkt('touchMove', x0 - r * 34 * i); await pause(14) }
      await punkt('touchEnd', 0)
    }
    await s.click(`.linien-chip:nth-child(${U.LINIE ?? 4})`)
    await pause(5000)
    const n = Number(U.WISCHE ?? 50)
    const halt = () => s.$eval('.halt-kicker', (e) => Number(e.textContent.match(/Halt (\d+)/)[1]))
    const erg = {}
    for (const [name, wartet, anzahl] of [['ruhig', 1500, Math.min(10, n)], ['schnell', 330, n]]) {
      const von = await halt()
      const m = await messen(async () => {
        // je zehn in eine Richtung, dann zurück
        for (let i = 0; i < anzahl; i++) { await finger(Math.floor(i / (name === 'ruhig' ? 5 : 10)) % 2 ? -1 : 1); await pause(wartet) }
        await pause(1200)
      })
      erg[name] = { ...m, halte: `${von}→${await halt()}` }
    }
    const z = await zahlen()
    await ende()
    return { ...Object.fromEntries(Object.entries(erg).flatMap(([n, m]) => Object.entries(m).map(([k, v]) => [`${n}.${k}`, v]))), mb: z.mb, knoten: z.knoten }
  },
  /** Einfach liegen lassen */
  async ruhe() {
    const { s, zahlen, messen, ende } = await start()
    await pause(6000)
    const ms = U.MINUTEN ? Number(U.MINUTEN) * 60_000 : 20_000
    const [v, cpu0, t0] = [await zahlen(), eigene(), Date.now()]
    const bild = await messen(() => pause(ms))
    const [n, cpu1, sek] = [await zahlen(), eigene(), (Date.now() - t0) / 1000]
    const zeit = (l, art) => l.filter((p) => art.test(p.was)).reduce((x, p) => x + p.cpu, 0)
    const last = (art) => Math.round(((zeit(cpu1, art) - zeit(cpu0, art)) / sek) * 1000) / 10
    const a = await s.evaluate(() => {
      const l = document.getAnimations().filter((x) => x.playState === 'running' && x.effect?.getComputedTiming().iterations === Infinity)
      const drin = l.filter((x) => { const r = x.effect.target?.getBoundingClientRect(); return r && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight })
      return { laufen: l.length, imBild: drin.length, ebenen: [...document.querySelectorAll('*')].filter((e) => /transform|opacity/.test(getComputedStyle(e).willChange)).length }
    })
    await ende()
    return { sekunden: Math.round(sek), fadenLast: v.faden ? Math.round(((n.faden - v.faden) / sek) * 1000) / 10 : '–', seitenLast: last(inWebkit ? /WebContent/ : /type=renderer/), grafikLast: last(inWebkit ? /\.GPU/ : /type=gpu/), alleLast: last(/./), mb: n.mb, gpu: n.gpu, teile: n.teile, knoten: n.knoten, knotenDazu: n.knoten - v.knoten, animationen: a.laufen, imBild: a.imBild, ebenen: a.ebenen, laengster: bild.laengster }
  },
  /** Tabs, eine Lektion auf und wieder zurück */
  async wege() {
    const { s, q, zahlen, messen, ende } = await start()
    const anfang = await zahlen()
    const verlauf = []
    const bild = await messen(async () => {
      for (let i = 0; i < 8; i++) {
        for (const t of ['Vokabeln', 'Wörterbuch', 'Profil', 'Lernen']) { await s.click(`.tab:has-text("${t}")`); await pause(220) }
        await s.waitForSelector('.linien-bild .neu-laden.weg', { state: 'attached', timeout: 30_000 })
        if (i % 2 === 0) {
          await s.click('.halt-info .haupt')
          await s.click('.blatt .haupt')
          await s.waitForSelector('.schliessen')
          await pause(400)
          await s.click('.schliessen')
          await s.click('.nachfrage-verlassen', { timeout: 500 }).catch(() => {})
          await s.waitForSelector('.linien-bild .neu-laden.weg', { state: 'attached', timeout: 30_000 })
        }
        verlauf.push(await zahlen())
      }
    })
    await pause(10_000)
    const danach = await zahlen()
    await ende()
    return { neuGeladen: q.neuGeladen - 1, mbAnfang: anfang.mb, mbHoechstens: Math.max(...verlauf.map((v) => v.mb)), mbNach10s: danach.mb, knotenAnfang: anfang.knoten, knotenHoechstens: Math.max(...verlauf.map((v) => v.knoten)), knotenNach10s: danach.knoten, laengsterHaenger: bild.laengster }
  },
}

const alles = {}
try {
  for (const t of teile.length ? teile : Object.keys(ablaeufe)) {
    alles[t] = await ablaeufe[t]()
    if (!U.JSON) { console.log(`${t} (${inWebkit ? 'WebKit' : 'Chromium'}${U.BREMSE ? `, ${U.BREMSE}-fach gebremst` : ''})`); for (const [k, v] of Object.entries(alles[t])) console.log(`  ${k}: ${v}`) }
  }
} finally {
  await b.close()
  server.close()
}
if (U.JSON) console.log(JSON.stringify(alles))
