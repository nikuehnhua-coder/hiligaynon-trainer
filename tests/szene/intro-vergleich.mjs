// Startanimation: Leinwand gegen Ebenen (src/intro/ebenen.ts), dazu der Unterschied. Dev-Server muss laufen.
//   node tests/szene/intro-vergleich.mjs <bild.png> [zeiten 0.3,0.6 … BxH dichte webkit]
import { chromium, webkit } from '../stumm.mjs'
const [ziel, zeiten = '0.2,0.45,0.7,0.95,1.2,1.5,1.9,2.3,3', groesse = '390x844', dichte = '2', womit] = process.argv.slice(2)
const [b, h] = groesse.split('x').map(Number)
const br = await (womit === 'webkit' ? webkit.launch() : chromium.launch({ args: ['--use-angle=metal', '--enable-gpu'] }))
const holen = async (mit) => {
  const s = await br.newPage({ viewport: { width: b, height: h }, deviceScaleFactor: Number(dichte) })
  s.on('pageerror', (e) => console.log('FEHLER', e.message))
  await s.goto(`http://localhost:5173/logo/probe.html?folge=1&zeit=12&mit=${mit}`)
  await s.waitForFunction(() => window.stand?.(0), null, { timeout: 40000, polling: 200 })
  if (mit === 'ebenen') console.log(await s.evaluate(() => { const l = [...document.querySelectorAll('.intro-ebenen canvas')]; return `${document.querySelectorAll('.intro-ebenen *').length} Ebenen, ${Math.round(l.reduce((s, c) => s + c.width * c.height * 4, 0) / 1048576)} MB` }))
  const aus = []
  for (const t of zeiten.split(',').map(Number)) {
    await s.evaluate((t) => window.stand(t), t)
    await s.waitForTimeout(80)
    aus.push((await s.screenshot({ type: 'png' })).toString('base64'))
  }
  return aus
}
const [alt, neu] = await Promise.all(['leinwand', 'ebenen'].map(holen))
const w = Math.min(420, b)
const s = await br.newPage({ viewport: { width: alt.length * (w + 6), height: 100 } })
const reihe = (f) => `<div style="display:flex;gap:6px;margin-bottom:6px">${alt.map((_, i) => `<div style="width:${w}px;isolation:isolate;position:relative">${f(i)}</div>`).join('')}</div>`
const bild = (d, stil = '') => `<img style="width:100%;display:block;${stil}" src="data:image/png;base64,${d}">`
await s.setContent(`<body style="margin:0;background:#222">${reihe((i) => bild(alt[i]))}${reihe((i) => bild(neu[i]))}${reihe((i) => `<div style="filter:brightness(2)">${bild(alt[i])}${bild(neu[i], 'position:absolute;inset:0;mix-blend-mode:difference')}</div>`)}`)
await s.waitForTimeout(300)
await s.screenshot({ path: ziel, fullPage: true })
await br.close()
