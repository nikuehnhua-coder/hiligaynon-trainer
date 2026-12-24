// Erzeugt alle Icon-Fassungen aus dem gewählten Logo-Entwurf (logo/varianten.ts, GEWAEHLT): node scripts/icons.mjs [entwurf]
import { writeFileSync } from 'node:fs'
import { GEWAEHLT, svg } from '../logo/varianten.ts'
import { chromium } from '../tests/stumm.mjs'

const id = process.argv[2] ?? GEWAEHLT
/** Abgerundet mit durchsichtigen Ecken: Browser-Tab und Installation am Rechner. iPhone und Android runden selbst. */
const rund = (t) => t.replace(/^(<svg[^>]*>)(.*)(<\/svg>)$/s, '$1<clipPath id="e"><rect width="1024" height="1024" rx="230"/></clipPath><g clip-path="url(#e)">$2</g>$3')
const bilder = [
  ['icon-32.png', 32, rund(svg(id, { klein: true }))],
  ['icon-192.png', 192, rund(svg(id))],
  ['icon-512.png', 512, rund(svg(id))],
  ['icon-maskable-192.png', 192, svg(id, { rand: true })],
  ['icon-maskable-512.png', 512, svg(id, { rand: true })],
  ['apple-touch-icon.png', 180, svg(id)],
]
writeFileSync('public/icon.svg', rund(svg(id, { klein: true })))
const br = await chromium.launch()
for (const [name, g, text] of bilder) {
  const s = await br.newPage({ viewport: { width: g, height: g } })
  await s.setContent(`<style>body{margin:0}svg{display:block;width:${g}px;height:${g}px}</style>${text}`)
  await s.screenshot({ path: `public/${name}`, omitBackground: true })
  await s.close()
}
await br.close()
console.log(`Icons aus Entwurf „${id}“ geschrieben: icon.svg, ${bilder.map((b) => b[0]).join(', ')}`)
