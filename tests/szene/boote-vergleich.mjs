// Gehobene Boote (neu/schaukeln.ts) gegen die Zeichnung: gleicher Zeitpunkt der Bewegung, einmal so und einmal so, dazu der Unterschied.
//   URL_APP=http://localhost:4185/ node tests/szene/boote-vergleich.mjs <ordner> <linie:halt> [...] [--phase=0] [--zeit=12] [--webkit] [--teile] [--ganz: auch die Häuserzeile] [--frei: nichts festhalten]
// Die Zeichnung steht dabei in der Ruhelage; mit --phase=0.25 sieht man das gehobene Boot ganz oben auf der Welle.
// Je Halt ein Bild aus drei Streifen: gehoben, gezeichnet, Unterschied (weiß = gleich). Nennt den Anteil deutlich anderer Bildpunkte.
import { mkdirSync } from 'node:fs'
import { lernstand } from '../daten/lesen.mjs'
import { chromium, webkit } from '../stumm.mjs'

const args = process.argv.slice(2)
const wert = (n, v) => args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1] ?? v
const [ordner, ...halte] = args.filter((a) => !a.startsWith('--'))
mkdirSync(ordner, { recursive: true })
const br = await (args.includes('--webkit') ? webkit : chromium).launch()
const k = await br.newContext({ viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'de-DE', serviceWorkers: 'block' })
await k.route(/dexie\.cloud/, (r) => r.abort())
await k.addInitScript((h) => {
  const alt = Date.prototype.getHours
  // oxlint-disable-next-line no-extend-native -- nur in der Testseite
  Date.prototype.getHours = function () { return Math.abs(this - Date.now()) < 5000 ? h : alt.call(this) }
}, Number(wert('zeit', 12)))
const s = await k.newPage()
s.on('pageerror', (e) => console.log('FEHLER', e.message))
const klick = async (w) => (await s.waitForSelector(w, { timeout: 15_000 })).evaluate((e) => e.click())
await s.goto(process.env.URL_APP ?? 'http://localhost:4185/')
await klick('.tab:has-text("Profil")')
await klick('.zahnrad')
await s.setInputFiles('input[type=file]', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(lernstand(0))) })
await s.waitForSelector('.meldung')
await klick('.tab:has-text("Lernen")')
let bei = null
for (const lh of halte) {
  const [linie, halt] = lh.split(':').map(Number)
  if (bei !== linie) {
    await s.reload()
    await s.waitForSelector('.neu-laden.weg', { state: 'attached', timeout: 60_000 })
    await s.waitForTimeout(1500)
    await s.waitForFunction(() => !document.querySelector('.halt-info.unterwegs'), null, { timeout: 40_000 })
    await klick(`.linien-chip:nth-child(${linie})`)
    await s.waitForFunction((n) => document.querySelector('.halt-kicker')?.textContent.includes(`Linie ${n} `), linie)
    await s.waitForTimeout(1500)
    bei = linie
  }
  const nr = () => s.evaluate(() => Number(document.querySelector('.halt-kicker').textContent.match(/Halt (\d+)/)[1]))
  for (let i = await nr(); i !== halt; i = await nr()) { await klick(`.halt-blaettern button:${i < halt ? 'last' : 'first'}-child`); await s.waitForTimeout(900) }
  await s.waitForTimeout(Number(wert('warte', 2500)))
  await s.waitForFunction(() => document.querySelector('.neu-schaukelt:not(:empty)'), null, { timeout: 8000 }).catch(() => console.log(`${lh}: nichts gehoben`))
  await s.addStyleTag({ content: '.neu-leben,.st-bus,.neu-verkehr{visibility:hidden!important} .alt-an .neu-schaukelt{display:none!important} .alt-an .neu-ersetzt{display:revert!important} .alt-an [class^=boot-],.alt-an [class*=" boot-"],.alt-an .boje{animation:none!important}' })
  const feld = await s.evaluate((GANZ) => { const r = document.querySelector('.szene-neu').getBoundingClientRect(); const o = r.top + r.height * GANZ; return { x: 0, y: o, width: innerWidth, height: r.bottom - o } }, args.includes('--ganz') ? 0.2 : 0.74)
  // In jedem Bild neu festhalten: Der Szenentakt (puls.ts) stellt die Zeichnung sonst weiter
  if (!args.includes('--frei')) await s.evaluate((x) => {
    window.haelt = true
    const f = () => {
      if (!window.haelt) return
      for (const a of document.getAnimations()) {
        const t = a.effect.getTiming()
        if (typeof t.duration !== 'number') continue
        const eigen = a.effect.target.closest?.('.neu-schaukelt')
        const art = eigen || /^(boot|boje|neu-weht|neu-fahne)/.test(a.animationName ?? '')
        if (a.playState !== 'paused') a.pause()
        if (art) a.currentTime = (eigen ? 0 : t.delay) + x * t.duration
      }
      requestAnimationFrame(f)
    }
    f()
  }, Number(wert('phase', 0)))
  if (args.includes('--teile')) console.log(await s.evaluate(() => [...document.querySelectorAll('.neu-schaukelt:not(:empty)')].map((e) => { const r = e.getBoundingClientRect(); return `${e.closest('[class*=ebene]')?.className} x ${Math.round(r.x)}…${Math.round(r.right)}: ` + [...e.children].map((d) => { const q = d.getBoundingClientRect(); return `${Math.round(q.x)},${Math.round(q.y)} ${Math.round(q.width)}×${Math.round(q.height)}${d.querySelector('text')?.textContent ?? ''}${d.querySelector('div') ? '~' : ''}` }).join(' | ') + ` || Boote ${e.previousElementSibling.querySelectorAll('g.boot').length}, ersetzt ${e.previousElementSibling.querySelectorAll('.neu-ersetzt').length}` }).join('\n')))
  const bilder = []
  for (const alt of [false, true]) {
    await s.evaluate((x) => document.documentElement.classList.toggle('alt-an', x), alt)
    await s.waitForTimeout(250)
    bilder.push((await s.screenshot({ clip: feld })).toString('base64'))
  }
  await s.evaluate(() => { window.haelt = false; document.documentElement.classList.remove('alt-an'); document.getAnimations().forEach((a) => a.play()) })
  const p = await k.newPage()
  const { url, anders } = await p.evaluate(async (l) => {
    const [a, b] = await Promise.all(l.map(async (x) => createImageBitmap(await (await fetch(`data:image/png;base64,${x}`)).blob())))
    const c = Object.assign(document.createElement('canvas'), { width: a.width, height: a.height * 3 + 8 })
    const g = c.getContext('2d', { willReadFrequently: true })
    g.drawImage(a, 0, 0); g.drawImage(b, 0, a.height + 4)
    const [x, y] = [g.getImageData(0, 0, a.width, a.height), g.getImageData(0, a.height + 4, a.width, a.height)]
    let n = 0
    for (let i = 0; i < x.data.length; i += 4) {
      const d = Math.max(...[0, 1, 2].map((q) => Math.abs(x.data[i + q] - y.data[i + q])))
      if (d > 40) n++
      x.data[i] = x.data[i + 1] = x.data[i + 2] = 255 - Math.min(255, d * 3)
    }
    g.putImageData(x, 0, a.height * 2 + 8)
    return { url: c.toDataURL('image/png'), anders: n / (a.width * a.height) }
  }, bilder)
  await p.close()
  const { writeFileSync } = await import('node:fs')
  writeFileSync(`${ordner}/${lh.replace(':', '-')}.png`, Buffer.from(url.split(',')[1], 'base64'))
  const teile = await s.evaluate(() => [...document.querySelectorAll('.neu-schaukelt')].reduce((n, e) => n + e.children.length, 0))
  console.log(`${lh}: ${teile} Teile gehoben, ${(anders * 100).toFixed(2)} % deutlich anders`)
}
await br.close()
