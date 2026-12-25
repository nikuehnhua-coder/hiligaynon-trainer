// Prüft, ob der Gipfel des Kanlaon frei zu sehen ist (Testserver muss laufen): node tests/szene/gipfel.mjs [linien] [--bilder=ordner]
// Vergleicht je Halt den oberen Teil des Berges mit und ohne alles davor, auf dem iPhone und am Desktop (Größe wie in der App).
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from '../stumm.mjs'

const BASIS = process.env.URL_SZENE ?? 'http://localhost:5173'
const args = process.argv.slice(2)
const ordner = args.find((a) => a.startsWith('--bilder='))?.split('=')[1]
if (ordner) mkdirSync(ordner, { recursive: true })
const linien = args.filter((a) => !a.startsWith('--'))
const br = await chromium.launch()
const zeilen = []
await Promise.all((linien.length ? linien : ['1', '3', '4', '6']).flatMap((l) => [['Handy', 390, 422], ['Desktop', 1440, 436]].map((g) => [l, g])).map(async ([linie, [wo, b, h]]) => {
  const s = await br.newPage({ viewport: { width: b, height: h } })
  await s.goto(`${BASIS}/strasse-prototyp/neu/?linie=${linie}&still=0&halt=0&zeit=12&nur=1`)
  await s.waitForSelector('.neu-laden.weg', { state: 'attached' })
  await s.addStyleTag({ content: '.neu-laden{display:none!important} *{animation-play-state:paused!important;transition:none!important}' })
  const stil = await s.addStyleTag({ content: '/* */' })
  const bild = async (css, clip) => { await stil.evaluate((e, c) => { e.textContent = c }, css); return (await s.screenshot({ clip })).toString('base64') }
  const n = await s.evaluate(() => window.anzahlHalte?.() ?? 24)
  for (let i = 0; i < n; i++) {
    await s.evaluate((i) => { document.querySelector('.neu-rahmen').dataset.alt = '1'; window.zeigeStill(i + 1e-7) }, i)
    const da = await s.waitForFunction(() => !document.querySelector('.neu-rahmen[data-alt]') && document.querySelector('.neu-laden.weg'), null, { timeout: 4000 }).then(() => true, () => false)
    if (!da) break
    const q = await s.evaluate(() => {
      const e = [...document.querySelectorAll('[data-fern=kanlaon]')].find((d) => Number(d.style.opacity) > 0.9)
      const r = e?.querySelector('path')?.getBoundingClientRect()
      return { name: document.querySelector('.neu-schild')?.textContent.replace(/Wege.*|·.*/, '').slice(0, 24), feld: r && { x: r.x + r.width * 0.36, y: r.y - 4, width: r.width * 0.28, height: r.height * 0.3 } }
    })
    if (!q.name) break // hinter dem letzten Halt
    if (!q.feld) continue
    const f = q.feld
    const clip = { x: Math.max(0, f.x), y: Math.max(0, f.y), width: Math.min(b, f.x + f.width) - Math.max(0, f.x), height: f.height }
    const weg = '[data-fern=kanlaon]{visibility:hidden!important}'
    const nur = '.neu-ebene:not(:has([data-fern])),.neu-szene-schild,.neu-schild,.neu-leben{visibility:hidden!important}'
    const teile = [await bild('/* */', clip), await bild(weg, clip), await bild(nur, clip), await bild(weg + nur, clip)]
    const anteil = await s.evaluate(async (l) => {
      const d = await Promise.all(l.map(async (q) => { const i = new Image(); i.src = `data:image/png;base64,${q}`; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }))
      const anders = (a, b, k) => Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) > 12
      let [sicht, ganz] = [0, 0]
      for (let k = 0; k < d[0].length; k += 4) if (anders(d[2], d[3], k)) { ganz++; if (anders(d[0], d[1], k)) sicht++ }
      return ganz ? sicht / ganz : 0
    }, teile)
    if (ordner) writeFileSync(`${ordner}/${linie}-${String(i).padStart(2, '0')}-${wo}.png`, Buffer.from(await bild('/* */', { x: 0, y: 0, width: b, height: h }), 'base64'))
    zeilen.push([`${linie}:${String(i).padStart(2, '0')}`, wo, q.name, Math.round(anteil * 100), Math.round(f.y)])
  }
  await s.close()
}))
await br.close()
zeilen.sort()
for (const [halt, wo, name, a, oben] of zeilen) console.log(`${a < 60 || oben < 0 ? '!!' : '  '} ${halt} ${wo.padEnd(8)} ${String(a).padStart(3)} % frei, Gipfel ${oben} px unter dem Rand  ${name ?? ''}`)
