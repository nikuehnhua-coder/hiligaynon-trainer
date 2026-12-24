// Intro samt Übergang in die Szene als Bildfolge auf einem Bogen (Dev-Server muss laufen):
//   node tests/szene/folge.mjs <bild.png> '<abfrage der Probeseite>' [von bis anzahl spaltenbreite BxH ausschnitt:x,y,b,h]
// Mehrere Abfragen mit | trennen: je Abfrage eine Zeile auf demselben Bogen. z. B. node tests/szene/folge.mjs /tmp/nacht.png 'zeit=21&fassung=strudel' 3.9 5.2 24 150 390x844
import { chromium } from '../stumm.mjs'

const [ziel, abfrage = '', von = '0', bis = '5.1', n = '24', breite = '150', groesse = '390x844', feld] = process.argv.slice(2)
const [b, h] = groesse.split('x').map(Number)
const br = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu'] })
const clip = feld ? Object.fromEntries(feld.split(',').map((v, i) => [['x', 'y', 'width', 'height'][i], Number(v)])) : undefined
const reihen = await Promise.all(abfrage.split('|').map(async (frage) => {
  const s = await br.newPage({ viewport: { width: b, height: h }, deviceScaleFactor: feld ? 2 : 1 })
  s.on('pageerror', (e) => console.log('FEHLER', e.message))
  s.on('console', (m) => m.type() === 'error' && console.log('KONSOLE', m.text().slice(0, 600)))
  await s.goto(`${process.env.URL_SZENE ?? 'http://localhost:5173'}/logo/probe.html?folge=1&${frage}`)
  await s.waitForFunction(() => window.stand?.(0), null, { timeout: 40000, polling: 200 })
  await s.waitForTimeout(500)
  const bilder = []
  for (let i = 0; i < Number(n); i++) {
    const t = Number(von) + ((Number(bis) - Number(von)) * i) / (Number(n) - 1)
    await s.evaluate((t) => window.stand(t), t)
    bilder.push([t, (await s.screenshot({ type: 'jpeg', quality: 80, clip })).toString('base64')])
  }
  return bilder
}))
const w = Number(breite)
const spalten = Math.max(1, Math.floor(1500 / (w + 6)))
const bogen = await br.newPage({ viewport: { width: spalten * (w + 6) + 6, height: 100 } })
const reihe = (bilder) => `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px">${bilder.map(([t, d]) => `<div style="width:${w}px"><img style="width:100%;display:block" src="data:image/jpeg;base64,${d}">${t.toFixed(2)} s</div>`).join('')}</div>`
await bogen.setContent(`<body style="margin:0;padding:6px 0 0 6px;background:#fff;font:11px system-ui">${reihen.map(reihe).join('')}`)
await bogen.waitForTimeout(200)
await bogen.screenshot({ path: ziel, fullPage: true })
await br.close()
