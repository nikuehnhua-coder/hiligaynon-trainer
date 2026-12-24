// Der ganze Stau als langer Streifen, vom Jeepney nach hinten umgebrochen, dazu das Handybild. Seite: strasse-prototyp/stau/bild.html
//   URL_STAU=http://localhost:4292 node tests/szene/stau-streifen.mjs bild.png [linie:halt:tage:seed:uhrzeit …]
import { chromium } from '../stumm.mjs'
const BASIS = process.env.URL_STAU ?? 'http://localhost:4290'
const [ziel, ...orte] = process.argv.slice(2)
const b = await chromium.launch()
const teile = []
await Promise.all((orte.length ? orte : ['1:0:14:3:12']).map(async (o, nr) => {
  const [linie, halt, tage, seed, zeit] = o.split(':')
  const s = await b.newPage({ viewport: { width: 1500, height: 640 } })
  s.on('pageerror', (e) => console.log('ABSTURZ', o, e.message))
  await s.goto(`${BASIS}/bild.html?linie=${linie}&halt=${halt}&tage=${tage}&seed=${seed}&zeit=${zeit ?? 12}`)
  await s.waitForSelector('.st-reihe', { state: 'attached' })
  await s.addStyleTag({ content: '.neu-leben.quer{display:none!important}.st-blase{display:none!important}' })
  await s.waitForTimeout(1200)
  const m = await s.evaluate(() => { const g = window.griff.current; g.beginne(); return g.bild() })
  const [weite, bilder] = [m.breite * 0.97, []]
  for (let i = 0; i < (tage > 9 ? 4 : tage > 4 ? 2 : 1); i++) {
    const k = m.ziel - i * weite - weite * 0.28
    // In kleinen Schritten zeichnen wie die Kamerafahrt, sonst bleibt der Rand leer
    for (const z of [0.8, 0.5, 0.2, 0]) { await s.evaluate(([k, a, z, ziel]) => window.griff.current.fenster(k / a + z - 0.8, ziel / a + 0.6), [k, m.abstand, z * !!i, m.ziel]); await s.waitForTimeout(150) }
    await s.evaluate((k) => window.griff.current.zeige(k), k)
    await s.waitForTimeout(700)
    bilder.push((await s.screenshot({ clip: { x: 0, y: 640 - 262, width: 1500, height: 190 } })).toString('base64'))
  }
  await s.close()
  teile[nr] = `<h3>${o}</h3>${bilder.map((x) => `<img width="1500" src="data:image/png;base64,${x}">`).join('')}`
}))
const s = await b.newPage({ viewport: { width: 1500, height: 800 } })
await s.setContent(`<style>body{margin:0;background:#f7f2e8;font:600 16px system-ui}h3{margin:6px}img{display:block;margin-bottom:4px}</style>${teile.join('')}`)
await s.screenshot({ path: ziel, fullPage: true })
await b.close()
