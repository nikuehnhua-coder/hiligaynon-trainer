// Stehen Menschen, Feuer, Stände, Liegen und Boote an Land über der höchsten Welle? Alle Strandhalte aller Linien, tags und nachts.
//   node tests/szene/strand.mjs [bilderordner] [3:4,2:8]     Dev-Server (sonst URL_SZENE). Mit Ordner: je Halt ein Bild, höchste Welle als rote Linie
import { chromium } from '../stumm.mjs'

const BASIS = process.env.URL_SZENE ?? 'http://localhost:5173'
const ordner = process.argv[2]
const nur = process.argv[3]
const ZEITEN = [['tag', 11], ['nacht', 21]]
const b = await chromium.launch()
let [schlecht, halte] = [0, 0]
const ANZAHL = [14, 14, 7, 19, 10, 13] // Halte je Linie
const auftraege = [1, 2, 3, 4, 5, 6].flatMap((l) => ZEITEN.map((z) => [l, z]))
const arbeiter = async () => {
  const s = await b.newPage({ viewport: { width: 1000, height: 560 }, deviceScaleFactor: 1 })
  for (let a = auftraege.shift(); a; a = auftraege.shift()) {
    const [linie, [name, zeit]] = a
    for (let halt = 0; ; halt++) {
      if (halt > ANZAHL[linie - 1] - 1) break
      if (nur && !nur.split(',').includes(`${linie}:${halt}`)) continue
      await s.goto(`${BASIS}/strasse-prototyp/neu/?linie=${linie}&zeit=${zeit}&still=${halt}&nur=1`)
      await s.waitForSelector('.neu-wellen canvas', { state: 'attached' })
      await s.addStyleTag({ content: '.neu-laden{display:none!important}' })
      const q = await s.evaluate(async ({ halt }) => {
        const n = document.querySelectorAll('.halt-schild').length
        for (let i = 0; i < 40 && ![...document.querySelectorAll('.neu-wellen canvas')].every((c) => c.hoechststand || !c.width); i++) await new Promise((f) => setTimeout(f, 50))
        const flaeche = [...document.querySelectorAll('.neu-wellen canvas')].filter((c) => c.hoechststand)
        const linie = flaeche.flatMap((c) => c.hoechststand()).toSorted((u, v) => u[0] - v[0])
        const bilder = [...document.querySelectorAll('.neu-e-strand svg.neu-bild')]
        // Jedes gezeichnete Teil einer Strandszene, in Einheiten der Ebene; was schwimmt, treibt oder im Wasser wächst, darf nass sein
        const treffer = new Map()
        const unterkanten = new Map()
        const unterkante = (g, zurueck) => {
          if (!unterkanten.has(g)) { const m = zurueck.multiply(g.getScreenCTM()); const r = g.getBBox(); unterkanten.set(g, Math.max(m.b * r.x + m.d * (r.y + r.height), m.b * (r.x + r.width) + m.d * (r.y + r.height)) + m.f) }
          return unterkanten.get(g)
        }
        for (const svg of bilder) {
          const innen = svg.querySelector(':scope > g')
          const zurueck = innen.getScreenCTM().inverse()
          for (const el of svg.querySelectorAll('[data-ding] path, [data-ding] circle, [data-ding] ellipse')) {
            if (el.closest('.boot, [class^="boot"], .boje, [data-nass], defs, mask, clipPath')) continue
            const m = zurueck.multiply(el.getScreenCTM())
            const r = el.getBBox()
            if (!r.width && !r.height) continue
            const ecken = [[r.x, r.y], [r.x + r.width, r.y], [r.x, r.y + r.height], [r.x + r.width, r.y + r.height]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f])
            const [x0, x1, y0, y1] = [Math.min(...ecken.map((e) => e[0])), Math.max(...ecken.map((e) => e[0])), Math.min(...ecken.map((e) => e[1])), Math.max(...ecken.map((e) => e[1]))]
            const unter = linie.filter(([x]) => x >= x0 - 2 && x <= x1 + 2)
            if (!unter.length) continue
            const [hoch, kante] = [Math.min(...unter.map((u) => u[1])), Math.min(...unter.map((u) => u[2]))]
            // Was ganz im Wasser steht (Badende, Pfähle), gehört dorthin
            if (y1 < hoch - 1 || y0 > kante - 4) continue
            // Was mit dem Fuß unter der Landkante steht (Insel, Reuse, Boot), ist zum Schwimmen da; Reiher waten
            let ganz = el
            while (!ganz.parentElement.hasAttribute('data-ding')) ganz = ganz.parentElement
            if (el.closest('[data-fuss=Reiher]') || unterkante(ganz, zurueck) > kante + 2) continue
            const gruppe = el.closest('[data-fuss]') ?? el.closest('[data-ding] g[transform]') ?? el.closest('[data-ding]')
            const alt = treffer.get(gruppe)
            const tief = y1 - hoch
            if (!alt || alt.tief < tief) treffer.set(gruppe, { was: gruppe.dataset.fuss ?? `Teil ${el.getAttribute('d')?.slice(0, 24)} ${el.getAttribute('fill') ?? ''}`, x: Math.round((x0 + x1) / 2), y: Math.round(y1), tief: Math.round(tief * 10) / 10, kante: Math.round(kante) })
          }
        }
        return { n, linie, treffer: [...treffer.values()], ort: document.querySelectorAll('.halt-schild')[halt]?.textContent }
      }, { halt })
      const gibt = q.linie.length > 0
      if (gibt) {
        halte++
        const l = q.treffer.filter((t, i, alle) => alle.findIndex((u) => u.was === t.was && Math.abs(u.x - t.x) < 3) === i)
        if (l.length) { schlecht += l.length; console.log(`✗ ${linie}:${halt} ${name}: ${l.map((t) => `${t.was} x${t.x} y${t.y} (${t.tief} zu tief)`).join(', ')}`) }
        if (ordner && (!nur || nur.split(',').includes(`${linie}:${halt}`))) {
          await s.evaluate((linie) => {
            const alle = document.querySelectorAll('.neu-e-strand svg.neu-bild')
            const svg = alle[alle.length - 1]
            const g = svg.querySelector(':scope > g')
            const p = document.createElementNS('http://www.w3.org/2000/svg', 'path')
            p.setAttribute('d', linie.map(([x, y], i) => `${i && x - linie[i - 1][0] < 9 ? 'L' : 'M'}${x} ${y}`).join(''))
            p.setAttribute('style', 'fill:none;stroke:#f00;stroke-width:0.8')
            svg.style.overflow = 'visible'
            g.append(p)
          }, q.linie)
          await s.screenshot({ path: `${ordner}/${linie}-${String(halt).padStart(2, '0')}-${name}.png`, clip: { x: 0, y: 330, width: 1000, height: 230 } })
        }
      }
    }
  }
  await s.close()
}
await Promise.all([arbeiter(), arbeiter(), arbeiter(), arbeiter()])
await b.close()
console.log(`${halte} Ansichten mit Strand geprüft, ${schlecht} Stellen unter der höchsten Welle`)
process.exitCode = schlecht ? 1 : 0
