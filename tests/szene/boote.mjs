// Boote als Bildfolge (Testserver muss laufen):
//   node tests/szene/boote.mjs <ziel.png> <linie:halt> [...] [--zeit=12] [--groesse=390x844] [--schritt=1.1]
// Hält die Bewegung an fünf Zeitpunkten an und legt die Uferausschnitte untereinander, je Halt eine Spalte.
import { execFileSync } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { chromium } from '../stumm.mjs'

const args = process.argv.slice(2)
const wert = (n, v) => args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1] ?? v
const [ziel, ...halte] = args.filter((a) => !a.startsWith('--'))
const [b, h] = wert('groesse', '390x844').split('x').map(Number)
const schritt = Number(wert('schritt', 1.1))
const ordner = mkdtempSync(`${tmpdir()}/boote-`)
const br = await chromium.launch()
const bilder = halte.map(() => [])
try {
  await Promise.all(halte.map(async (lh, i) => {
    const [linie, halt] = lh.split(':')
    const s = await br.newPage({ viewport: { width: b, height: h }, deviceScaleFactor: 1.5 })
    s.on('pageerror', (e) => { console.log('FEHLER', e.message); process.exit(1) })
    await s.goto(`http://localhost:5173/strasse-prototyp/neu/?linie=${linie}&halt=${halt}&zeit=${wert('zeit', 12)}&nur=1`)
    await s.waitForSelector('.neu-laden.weg', { state: 'attached' })
    await s.addStyleTag({ content: '.neu-laden,.neu-leben{display:none!important}' })
    const feld = await s.evaluate(() => { const r = document.querySelector('.szene-neu').getBoundingClientRect(); const o = r.top + r.height * 0.8; return { x: 0, y: o, width: innerWidth, height: r.bottom - o } })
    for (let k = 0; k < 5; k++) {
      await s.evaluate((t) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = t } }, k * schritt * 1000)
      const p = `${ordner}/${i}-${k}.png`
      await s.screenshot({ path: p, clip: feld })
      bilder[i].push(p)
    }
    await s.close()
  }))
} finally { await br.close() }
const liste = [0, 1, 2, 3, 4].flatMap((k) => bilder.map((r) => r[k]))
execFileSync('node', ['tests/szene/bogen.mjs', ziel, String(halte.length), String(Math.min(b, Math.floor(1900 / halte.length))), ...liste], { stdio: 'inherit' })
