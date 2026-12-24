// Alle Stufen als Bilderreihe: node strasse-prototyp/stau/bilderreihe.mjs (Vorschau muss laufen, Adresse mit URL_STAU). Ergebnis: strasse-prototyp/stau/bilder/
import { chromium } from '../../tests/stumm.mjs'
const BASIS = process.env.URL_STAU ?? 'http://localhost:4290'
const ordner = new URL('./bilder/', import.meta.url).pathname
const STUFEN = [[0, 'Gerade gelernt'], [5, 'Ein paar Stunden'], [26, '1 Tag'], [62, '2 bis 3 Tage'], [130, '4 bis 7 Tage'], [230, 'Über eine Woche'], [420, 'Zweieinhalb Wochen']]
const b = await chromium.launch()
for (const [ort, wo] of [['Jaro', 'linie=1&halt=0'], ['Passi', 'linie=2&halt=7'], ['Oton', 'linie=2&halt=9']]) {
  const bilder = []
  const offen = STUFEN.map((x, i) => [i, ...x])
  await Promise.all([0, 1].map(async () => {
    while (offen.length) {
      const [i, stunden, name] = offen.shift()
      const s = await b.newPage({ viewport: { width: 1440, height: 900 } })
      await s.goto(`${BASIS}/index.html?${wo}&stunden=${stunden}&saat=4`)
      await s.addStyleTag({ content: '.st-ansehen,.st-schild,.tb{display:none!important}' })
      await s.waitForSelector('.st-reihe', { state: 'attached' })
      await s.waitForTimeout(3000)
      bilder[i] = { name, src: (await s.screenshot({ clip: { x: 0, y: 190, width: 1040, height: 225 } })).toString('base64') }
      await s.close()
    }
  }))
  const s = await b.newPage({ viewport: { width: 1080, height: 800 } })
  await s.setContent(`<body style="margin:20px;background:#f7f2e8;font:600 19px system-ui;color:#22343a"><h1 style="margin:0 0 8px;font-size:28px">${ort}</h1>${bilder.map((x) => `<p style="margin:12px 0 4px">${x.name}</p><img width="1040" src="data:image/png;base64,${x.src}">`).join('')}`)
  await s.screenshot({ path: `${ordner}stufen-${ort.toLowerCase()}.png`, fullPage: true })
  await s.close()
}
await b.close()
