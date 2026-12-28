// Wofür geht beim Wischen die Zeit drauf, und wie flüssig ist das, was man wirklich sieht? Allein laufen lassen, rund 30 s je Fassung.
//   node tests/szene/wischspur.mjs      DIST=<Ordner> alt gegen neu, BREMSE=4 (Vorgabe), LINIE=4, WISCHE=4, PAUSE=1100, GPU=1 mit echtem Grafikchip, ZEIT=11, LANG=1 nennt die längsten Aufgaben
// „gezeigt“ zählt die Bilder, die der Browser wirklich ausgibt (DrawFrame), nicht die der Seite: Läuft die Fahrt allein auf dem Grafikchip, stockt sie
// auch dann nicht, wenn der Hauptfaden arbeitet. Gebremst wird nur der Hauptfaden.
import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'
import { chromium } from '../stumm.mjs'

const U = process.env
const DIST = U.DIST ?? 'dist'
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' }
const sv = createServer((q, a) => {
  let p = join(DIST, decodeURIComponent(new URL(q.url, 'http://x').pathname))
  if (!existsSync(p) || statSync(p).isDirectory()) p = join(DIST, 'index.html')
  a.writeHead(200, { 'content-type': TYP[extname(p)] ?? 'application/octet-stream' })
  createReadStream(p).pipe(a)
})
await new Promise((f) => sv.listen(0, f))
const b = await chromium.launch(U.GPU ? { args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'] } : {})
const k = await b.newContext({ viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, locale: 'de-DE', serviceWorkers: 'block' })
await k.route(/dexie\.cloud/, (r) => r.abort())
await k.addInitScript((h) => {
  const alt = Date.prototype.getHours
  // oxlint-disable-next-line no-extend-native -- nur in der Testseite
  Date.prototype.getHours = function () { return Math.abs(this - Date.now()) < 5000 ? h : alt.call(this) }
}, Number(U.ZEIT ?? 11))
const s = await k.newPage()
s.on('pageerror', (e) => console.log('FEHLER', e.message))
await s.goto(`http://localhost:${sv.address().port}/`)
await s.waitForSelector('.neu-laden.weg', { state: 'attached' })
const linie = U.LINIE ?? 4
await s.evaluate((n) => document.querySelector(`.linien-chip:nth-child(${n})`).click(), linie)
await s.waitForTimeout(5000)
const c = await k.newCDPSession(s)
await c.send('Emulation.setCPUThrottlingRate', { rate: Number(U.BREMSE ?? 4) })
await s.waitForTimeout(500)
const alles = []
c.on('Tracing.dataCollected', ({ value }) => alles.push(...value))
await c.send('Tracing.start', { transferMode: 'ReportEvents', categories: 'toplevel,devtools.timeline,devtools.timeline.frame,disabled-by-default-devtools.timeline,blink.user_timing,disabled-by-default-display.framedisplayed,cc' })
const halt = () => s.$eval('.halt-kicker', (e) => Number(e.textContent.match(/Halt (\d+)/)[1]))
const von = await halt()
const punkt = (type, x) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: 260 }] })
const n = Number(U.WISCHE ?? 4)
const pause = Number(U.PAUSE ?? 1100)
let chip = false
for (let i = 0; i < n; i++) {
  await s.evaluate((i) => performance.mark(`wisch-${i}`), i)
  await punkt('touchStart', 330)
  for (let j = 1; j <= 6; j++) { await punkt('touchMove', 330 - 27 * j); await s.waitForTimeout(14) }
  await punkt('touchEnd')
  await s.evaluate((i) => performance.mark(`los-${i}`), i)
  chip ||= await s.evaluate(() => document.querySelector('.neu-e-mitte').getAnimations().length > 0)
  await s.waitForTimeout(pause)
}
await s.evaluate(() => performance.mark('schluss'))
const nach = await halt()
const fertig = new Promise((f) => c.once('Tracing.tracingComplete', f))
await c.send('Tracing.end')
await fertig
await b.close()
sv.close()
const marke = (m) => alles.find((e) => e.name === m && e.cat.includes('user_timing'))?.ts
const seite = alles.find((e) => e.name === 'wisch-0')?.pid
const haupt = alles.find((e) => e.name === 'thread_name' && e.args.name === 'CrRendererMain' && e.pid === seite)?.tid
// Fenster: vom Aufsetzen bis 900 ms nach dem Loslassen
const fenster = Array.from({ length: n }, (_, i) => [marke(`wisch-${i}`), Math.min(marke(`los-${i}`) + 900_000, marke(`wisch-${i + 1}`) ?? marke('schluss'))])
const drin = (e) => fenster.some(([a, z]) => e.ts >= a && e.ts <= z)
const l = alles.filter((e) => drin(e))
const im = l.filter((e) => e.pid === seite && e.tid === haupt && e.ph === 'X')
const sum = (name) => im.filter((e) => e.name === name).reduce((x, e) => x + (e.dur ?? 0) / 1000, 0)
const bilder = Math.max(1, im.filter((e) => e.name === 'Layerize').length)
const abstaende = (passt) => fenster.flatMap(([a, z]) => { const t = alles.filter((e) => passt(e) && e.ts >= a && e.ts <= z).map((e) => e.ts).toSorted((x, y) => x - y); return t.slice(1).map((x, i) => (x - t[i]) / 1000) }).toSorted((x, y) => y - x)
// Läuft die Fahrt als fertige Bewegung, zählt jedes ausgegebene Bild; sonst bewegt sich die Straße nur, wenn der Hauptfaden ein Bild abliefert
const gezeigt = abstaende(chip ? (e) => e.name === 'Display::FrameDisplayed' : (e) => e.name === 'Commit' && e.pid === seite && e.ph === 'X')
const z = (x) => Math.round(x * 10) / 10
console.log(`Linie ${linie}, ${n} Wische (Halt ${von} → ${nach}), ${U.BREMSE ?? 4}-fach gebremst, ${DIST}`)
console.log(`  ${chip ? 'auf dem Grafikchip' : 'Bild für Bild auf dem Hauptfaden'}, gezeigte Bilder: ${gezeigt.length}, längste Abstände ${gezeigt.slice(0, 6).map((x) => Math.round(x)).join(' ')} ms, über 25 ms: ${gezeigt.filter((x) => x > 25).length}, über 34 ms: ${gezeigt.filter((x) => x > 34).length}, über 50 ms: ${gezeigt.filter((x) => x > 50.5).length}`)
console.log(`  Hauptfaden: ${bilder} Neuaufbauten; je Neuaufbau Layerize ${z(sum('Layerize') / bilder)}, Paint ${z(sum('Paint') / bilder)}, PrePaint ${z(sum('PrePaint') / bilder)}, Stil ${z(sum('UpdateLayoutTree') / bilder)}, Layout ${z(sum('Layout') / bilder)} ms`)
const skripte = im.filter((e) => ['FunctionCall', 'EvaluateScript', 'FireAnimationFrame', 'EventDispatch', 'TimerFire'].includes(e.name)).map((e) => e.dur / 1000).toSorted((x, y) => y - x)
const aufgaben = im.filter((e) => e.name === 'RunTask' || e.name === 'ThreadControllerImpl::RunTask').toSorted((x, y) => y.dur - x.dur)
console.log(`  längste Skriptblöcke ${skripte.slice(0, 5).map(Math.round).join(' ')} ms, längste Aufgaben ${aufgaben.slice(0, 6).map((e) => Math.round(e.dur / 1000)).join(' ')} ms, Aufgaben über 50 ms: ${aufgaben.filter((e) => e.dur > 50_000).length}`)
console.log(`  Rechenzeit gesamt je Wisch: ${Math.round(aufgaben.reduce((x, e) => x + e.dur / 1000, 0) / n)} ms`)
if (U.LANG) for (const a of aufgaben.slice(0, Number(U.LANG) > 1 ? Number(U.LANG) : 8)) {
  const i = fenster.findIndex(([x, y]) => a.ts >= x && a.ts <= y)
  const innen = im.filter((e) => e !== a && e.ts >= a.ts && e.ts + e.dur <= a.ts + a.dur + 1 && e.dur > 3000 && !/RunTask/.test(e.name)).toSorted((x, y) => y.dur - x.dur).slice(0, 7)
  console.log(`    ${Math.round(a.dur / 1000)} ms, Wisch ${i + 1}, ${Math.round((a.ts - marke(`los-${i}`)) / 1000)} ms nach dem Loslassen: ${innen.map((e) => `${e.name}${e.args?.data?.functionName ? `(${e.args.data.functionName})` : ''} ${Math.round(e.dur / 1000)}`).join(', ')}`)
}
