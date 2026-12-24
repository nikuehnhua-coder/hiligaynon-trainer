// Legt mehrere Bilder beschriftet auf einen Bogen: node tests/szene/bogen.mjs <ziel.png> <spalten> <breite je Bild> bild1.png bild2.png …
// Ausschnitt je Bild mit @x,y,b,h anhängen (Bildpunkte im Original)
import { readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { chromium } from '../stumm.mjs'

const [ziel, spalten, breite, ...bilder] = process.argv.slice(2)
const br = await chromium.launch()
const s = await br.newPage({ viewport: { width: Number(spalten) * (Number(breite) + 6) + 6, height: 200 } })
const teile = bilder.map((q) => {
  const [pfad, feld] = q.split('@')
  return { name: basename(pfad, '.png'), feld: feld?.split(',').map(Number), quelle: `data:image/png;base64,${readFileSync(pfad).toString('base64')}` }
})
await s.setContent('<body style="margin:6px;display:flex;flex-wrap:wrap;gap:6px;background:#222;font:12px sans-serif;color:#fff"></body>')
await s.evaluate(async ({ teile, breite }) => {
  for (const t of teile) {
    const b = new Image()
    b.src = t.quelle
    await b.decode()
    const [x, y, w, h] = t.feld ?? [0, 0, b.width, b.height]
    const c = Object.assign(document.createElement('canvas'), { width: breite, height: Math.round((breite * h) / w) })
    const k = c.getContext('2d')
    k.imageSmoothingQuality = 'high'
    k.drawImage(b, x, y, w, h, 0, 0, c.width, c.height)
    const f = document.createElement('div')
    f.append(c, Object.assign(document.createElement('div'), { textContent: t.name }))
    document.body.append(f)
  }
}, { teile, breite: Number(breite) })
await s.screenshot({ path: ziel, fullPage: true })
await br.close()
