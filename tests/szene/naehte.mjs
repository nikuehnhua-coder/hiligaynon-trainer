// Sucht feine senkrechte Linien an den Grenzen der gezeichneten Abschnitte, auch bei Browserzoom (Testserver muss laufen):
//   node tests/szene/naehte.mjs [linie …]
// Geprüft wird jede Abschnittsgrenze: Weicht die Pixelspalte dort über viele Zeilen in dieselbe Richtung von beiden
// Nachbarspalten ab, ist eine Naht zu sehen.
import { chromium, webkit } from '../stumm.mjs'

const BASIS = process.env.URL_SZENE ?? 'http://localhost:5173'
const linien = process.argv.slice(2).length ? process.argv.slice(2).map(Number) : [1, 2, 3, 4, 5, 6]
const ZOOM = [1, 1.1, 1.25, 2.5]
const HALTE = [0, 14, 14, 7, 19, 10, 13]
const stellen = (l) => [0, 0.4, 0.85].map((u) => Math.round(u * (HALTE[l] - 1) * 2 + 0.3) / 2)
// Safari zoomt die Seite selbst und meldet das nicht als Pixeldichte: deshalb dort zusätzlich mit CSS-Zoom
const auftraege = [[webkit, 'Safari, Seitenzoom', true], [chromium, 'Chrome'], [webkit, 'Safari']].flatMap(([art, name, css]) => ZOOM.flatMap((z) => linien.map((l) => ({ art, name, css, z, l }))))
const br = new Map([[chromium, await chromium.launch()], [webkit, await webkit.launch()]])
const funde = []
let ansichten = 0
const suchen = async ([bild, kanten, z, mindest]) => {
        const b = await createImageBitmap(await (await fetch(`data:image/png;base64,${bild}`)).blob())
        const c = new OffscreenCanvas(b.width, b.height).getContext('2d')
        c.drawImage(b, 0, 0)
        const d = c.getImageData(0, 0, b.width, b.height).data
        const hell = (x, y) => { const i = (y * b.width + x) * 4; return d[i] * 0.3 + d[i + 1] * 0.6 + d[i + 2] * 0.1 }
        const aus = new Map()
        for (const [x0, o, u] of kanten) {
          const mitte = Math.round(x0 * z)
          for (let x = mitte - 2; x <= mitte + 2; x++) {
            if (x < 3 || x > b.width - 4) continue
            const [y0, y1] = [Math.max(0, Math.ceil(o * z)), Math.min(b.height, Math.floor(u * z))]
            let [lauf, best, ende] = [0, 0, 0]
            for (let y = y0; y < y1; y++) {
              const m = hell(x, y)
              // Linie, ein oder zwei Pixel breit, auf beiden Seiten gleich hell
              const [l, r] = [hell(x - 1, y), hell(x + 1, y)]
              const r2 = hell(x + 2, y)
              const e = Math.abs(l - r) < 2.5 ? m - (l + r) / 2 : Math.abs(l - r2) < 2.5 && Math.abs(m - r) < 2.5 ? (m + r) / 2 - (l + r2) / 2 : 0
              if (Math.abs(e) > 1.2) { if (++lauf > best) { best = lauf; ende = y } } else lauf = 0
            }
            if (best > mindest * z ** 0.5 && best > (aus.get(Math.round(x / 4))?.[2] ?? 0)) aus.set(Math.round(x / 4), [Math.round(x / z), Math.round(ende / z), best])
          }
        }
        return [...aus.values()]
      }
/** Nimmt die Stellen auf und gibt je Stelle die Linien an den Abschnittsgrenzen (oder an den Grenzen aus `vorlage`) zurück */
async function aufnehmen(a, orte, versatz, auswerten, vorlage) {
  const s = await br.get(a.art).newPage({ viewport: a.css ? { width: 1208, height: 500 } : { width: Math.round(1208 / a.z), height: Math.round(500 / a.z) }, deviceScaleFactor: a.css ? 1 : a.z })
  s.setDefaultTimeout(45000)
  const aus = new Map()
  for (const [k, still] of orte.entries()) {
    if (k === 0) {
      await s.goto(`${BASIS}/strasse-prototyp/neu/?linie=${a.l}&still=${still}&halt=${Math.floor(still)}&zeit=12&nur=1&versatz=${versatz}`)
      if (a.css) await s.evaluate((z) => { document.documentElement.style.zoom = z }, a.z)
      await s.waitForSelector('.neu-laden.weg', { state: 'attached' })
      await s.addStyleTag({ content: '.neu-laden,.neu-leben,.neu-ebene.jeep{display:none!important} *{animation:none!important}' })
    } else {
      await s.evaluate((i) => { document.querySelector('.neu-rahmen').dataset.alt = '1'; window.zeigeStill(i) }, still)
      await s.waitForFunction(() => !document.querySelector('.neu-rahmen[data-alt]') && document.querySelector('.neu-laden.weg'))
    }
    await s.waitForTimeout(150)
    const kanten = vorlage ? vorlage.get(still).flatMap(([x]) => [-2, -1, 0, 1, 2].map((d) => [x + d, 0, 9999])) : await s.evaluate(() => [...document.querySelectorAll('[data-naht]')].flatMap((e) => { const r = e.getBoundingClientRect(); return [[r.left, r.top, r.bottom], [r.right, r.top, r.bottom]] }))
    const bild = (await s.screenshot()).toString('base64')
    aus.set(still, await auswerten.evaluate(suchen, [bild, kanten, a.css ? 1 : a.z, vorlage ? 6 : 9]))
  }
  await s.close()
  return aus
}
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let a = auftraege.shift(); a; a = auftraege.shift()) {
    const auswerten = await br.get(chromium).newPage()
    const verdacht = await aufnehmen(a, stellen(a.l), 0, auswerten)
    ansichten += stellen(a.l).length
    // Gegenprobe mit verschobenen Abschnittsgrenzen: Bleibt die Linie, gehört sie zum Bild (Pfosten, Fassade), sonst ist es eine Naht.
    // Eine gezeichnete Linie kann dabei ein, zwei Pixel kürzer ausfallen, deshalb genügt hier eine kürzere (6 statt 9)
    const nochmal = [...verdacht.keys()].filter((k) => verdacht.get(k).length)
    const probe = nochmal.length ? await aufnehmen(a, nochmal, 20, auswerten, verdacht) : new Map()
    for (const still of nochmal) {
      for (const [x, y, n] of verdacht.get(still)) {
        if (probe.get(still).some((q) => Math.abs(q[0] - x) <= 5 && (q[2] > 9 * (a.css ? 1 : a.z) ** 0.5 || (Math.abs(q[0] - x) <= 1 && q[2] >= n * 0.7)))) continue
        funde.push(`${a.name} ${Math.round(a.z * 100)} %  Linie ${a.l} bei ${still}: Naht bei x=${x} (bis y=${y}, ${n} Pixel lang)`)
      }
    }
    await auswerten.close()
  }
}))
for (const b of br.values()) await b.close()
funde.sort().forEach((f) => console.log(f))
console.log(`${ansichten} Ansichten, ${funde.length} Nähte`)
process.exitCode = funde.length ? 1 : 0
