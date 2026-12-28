// Erzeugt alle Icon-Fassungen aus dem gewählten Logo-Entwurf (logo/varianten.ts, GEWAEHLT): node scripts/icons.mjs [entwurf]
import { mkdirSync, writeFileSync } from 'node:fs'
import { deflateSync, crc32 } from 'node:zlib'
import { GEWAEHLT, svg } from '../logo/varianten.ts'
import { chromium } from '../tests/stumm.mjs'

const id = process.argv[2] ?? GEWAEHLT
/** Abgerundet mit durchsichtigen Ecken: Browser-Tab und Installation am Rechner. iPhone und Android runden selbst. */
const rund = (t) => t.replace(/^(<svg[^>]*>)(.*)(<\/svg>)$/s, '$1<clipPath id="e"><rect width="1024" height="1024" rx="230"/></clipPath><g clip-path="url(#e)">$2</g>$3')
const bilder = [
  ['logo-sonne-32.png', 32, rund(svg(id, { klein: true }))],
  ['logo-sonne-192.png', 192, rund(svg(id))],
  ['logo-sonne-512.png', 512, rund(svg(id))],
  ['logo-sonne-maskable-192.png', 192, svg(id, { rand: true })],
  ['logo-sonne-maskable-512.png', 512, svg(id, { rand: true })],
  ['logo-sonne-180.png', 180, svg(id)],
]
writeFileSync('public/logo-sonne.svg', rund(svg(id, { klein: true })))
const br = await chromium.launch()
for (const [name, g, text] of bilder) {
  const s = await br.newPage({ viewport: { width: g, height: g } })
  await s.setContent(`<style>body{margin:0}svg{display:block;width:${g}px;height:${g}px}</style>${text}`)
  await s.screenshot({ path: `public/${name}`, omitBackground: true })
  await s.close()
}
await br.close()

// Startbilder: iOS zeigt sie vom Antippen bis zum ersten Bild der App (sonst weiß). Nur die Anfangsfarbe des Intros; je iPhone-Größe
// eine Datei, die Verweise stehen in index.html. Breite × Höhe in Punkten, Pixeldichte
const IPHONES = [[320, 568, 2], [375, 667, 2], [414, 736, 3], [375, 812, 3], [414, 896, 2], [414, 896, 3], [390, 844, 3], [428, 926, 3], [393, 852, 3], [430, 932, 3], [402, 874, 3], [420, 912, 3], [440, 956, 3]]
const DUNST = [0xfd, 0xfc, 0xf9] // DUNST in src/intro/zeichner.ts
const block = (art, d) => {
  const k = Buffer.concat([Buffer.from(art), d])
  const [l, c] = [Buffer.alloc(4), Buffer.alloc(4)]
  l.writeUInt32BE(d.length)
  c.writeUInt32BE(crc32(k))
  return Buffer.concat([l, k, c])
}
mkdirSync('public/start', { recursive: true })
for (const [b, h, d] of IPHONES) {
  const kopf = Buffer.alloc(13)
  kopf.writeUInt32BE(b * d)
  kopf.writeUInt32BE(h * d, 4)
  kopf.set([8, 2], 8)
  const zeile = Buffer.concat([Buffer.from([0]), Buffer.concat(Array(b * d).fill(Buffer.from(DUNST)))])
  const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), block('IHDR', kopf), block('IDAT', deflateSync(Buffer.concat(Array(h * d).fill(zeile)), { level: 9 })), block('IEND', Buffer.alloc(0))])
  writeFileSync(`public/start/${b * d}x${h * d}.png`, png)
}
console.log(`Icons aus Entwurf „${id}“ geschrieben: logo-sonne.svg, ${bilder.map((b) => b[0]).join(', ')}`)
