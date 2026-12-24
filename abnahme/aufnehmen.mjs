// Nimmt die Abnahme-Bilder des neuen Stils neu auf (Dev-Server muss laufen): node abnahme/aufnehmen.mjs [linie …]
// Ergebnis: abnahme/bilder/ und die Übersicht abnahme/index.html
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '../tests/stumm.mjs'

const hier = dirname(fileURLToPath(import.meta.url))
const URL_NEU = 'http://localhost:5173/strasse-prototyp/neu/'
mkdirSync(join(hier, 'bilder'), { recursive: true })
const NAH = { 2: ['Janiuay', 'Nueva Valencia'], 3: ['Victorias', 'Kabankalan'], 4: ['Pilar', 'Mambusao'], 5: ['Ajuy', 'San Dionisio'] }
const IPHONE = { 1: ['Jaro', 'Arevalo'], 2: ['Miag-ao', 'Jordan'], 3: ['Silay', 'Sipalay'], 4: ['Panay', 'Dumarao'], 5: ['Dingle', 'Carles'] }
const ZEITEN = [['Morgen', 6.3], ['Mittag', 12], ['Nachmittag', 16], ['Abend', 17.75], ['Nacht', 21]]
const UFER = { strand: 'Strand', kai: 'Kai', fluss: 'Fluss' }

const br = await chromium.launch()
const seite = await br.newPage()
await seite.goto(URL_NEU)
const linien = await seite.evaluate(async () => {
  const { halteMitSzene } = await import('/src/strasse/szenen.ts')
  const { stationenDer } = await import('/src/strasse/neu/stationen.tsx')
  return [1, 2, 3, 4, 5].map((l) => { const h = halteMitSzene(l); const s = stationenDer(l, h); return { name: h[0].linie, halte: h.map((q, i) => ({ ort: q.ort, thema: q.thema, ufer: s[i].ufer ?? null })) } })
})
await seite.close()

const auftraege = []
const text = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const neu = (gruppe, linie, titel, datei, frage, art) => auftraege.push({ gruppe, linie, titel, datei: `${datei}.jpg`, frage, art })
linien.forEach(({ name, halte }, k) => {
  const l = k + 1
  const finde = (ort) => halte.findIndex((h) => h.ort === ort)
  halte.forEach((h, i) => neu('Stationen', `Linie ${l} · ${name}`, h.ort === 'Eskwelahan' ? `Eskwelahan (${h.thema})` : h.ort, `l${l}-${String(i + 1).padStart(2, '0')}-${text(h.ort)}`, `linie=${l}&halt=${i}&zeit=12&nur=1`, 'desktop'))
  halte.forEach((h, i) => { const n = halte[i + 1]; if (n && n.ufer !== h.ufer) neu('Uferübergänge', `Linie ${l} · ${name}`, `${h.ort} → ${n.ort}: ${UFER[h.ufer] ?? 'Land'} zu ${UFER[n.ufer] ?? 'Land'}`, `ufer-l${l}-${String(i + 1).padStart(2, '0')}`, `linie=${l}&halt=${i}&still=${i + 0.5}&zeit=12&nur=1`, 'desktop') })
  for (const ort of NAH[l] ?? []) neu('Provinz in Nahansicht', `Linie ${l} · ${name}`, ort, `nah-l${l}-${text(ort)}`, `linie=${l}&halt=${finde(ort)}&zeit=12&nur=1`, 'nah')
  for (const ort of IPHONE[l]) neu('iPhone', '', `${ort} (Linie ${l})`, `iphone-l${l}-${text(ort)}`, `linie=${l}&halt=${finde(ort)}&zeit=12`, 'iphone')
})
for (const [n, t] of ZEITEN) { neu('Tageszeiten', 'Jaro (Stadt)', n, `zeit-jaro-${text(n)}`, `linie=1&halt=0&zeit=${t}&nur=1`, 'desktop'); neu('Tageszeiten', 'Pilar (Provinz)', n, `zeit-pilar-${text(n)}`, `linie=4&halt=${linien[3].halte.findIndex((h) => h.ort === 'Pilar')}&zeit=${t}&nur=1`, 'desktop') }

const FENSTER = { desktop: { viewport: { width: 1280, height: 640 } }, nah: { viewport: { width: 700, height: 480 }, deviceScaleFactor: 2 }, iphone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } }
const wahl = process.argv.slice(2)
let fehler = 0
for (const art of Object.keys(FENSTER)) {
  const liste = auftraege.filter((a) => a.art === art && (!wahl.length || wahl.some((w) => a.frage.startsWith(`linie=${w}&`))))
  const ctx = await br.newContext(FENSTER[art])
  await Promise.all(Array.from({ length: 4 }, async () => {
    const s = await ctx.newPage()
    s.setDefaultTimeout(12000)
    s.on('pageerror', (e) => { fehler++; console.log('FEHLER', e.message) })
    s.on('console', (m) => { if (m.type() === 'error') { fehler++; console.log('KONSOLE', m.text().slice(0, 200)) } })
    for (let a = liste.shift(); a; a = liste.shift()) {
      await s.goto(`${URL_NEU}?${a.frage}`)
      await s.waitForSelector('.neu-laden.weg', { state: 'attached' })
      await s.waitForTimeout(650)
      await s.screenshot({ path: join(hier, 'bilder', a.datei), type: 'jpeg', quality: 84 })
    }
  }))
  await ctx.close()
}
await br.close()

const gruppen = ['Stationen', 'Uferübergänge', 'Provinz in Nahansicht', 'Tageszeiten', 'iPhone']
const abschnitt = (g) => {
  const teile = auftraege.filter((a) => a.gruppe === g)
  const unter = [...new Set(teile.map((a) => a.linie))]
  return `<section id="${text(g)}"><h2>${g}</h2>${unter.map((u) => `${u ? `<h3>${u}</h3>` : ''}<div class="gitter ${teile[0].art}">${teile.filter((a) => a.linie === u).map((a) => `<figure><a href="bilder/${a.datei}"><img loading="lazy" src="bilder/${a.datei}" alt="${a.titel}"></a><figcaption>${a.titel}</figcaption></figure>`).join('')}</div>`).join('')}</section>`
}
writeFileSync(join(hier, 'index.html'), `<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Abnahme: neuer Stil</title><style>
body{margin:0;background:#f6f1e6;color:#1f2f2e;font:16px/1.5 system-ui,sans-serif}header{background:#0f5257;color:#fff;padding:28px max(20px,4vw)}h1{margin:0 0 6px;font-size:28px}header a{color:#fff;margin-right:18px}
section{padding:12px max(20px,4vw)}h2{margin:22px 0 4px;font-size:23px}h3{margin:18px 0 8px;font-size:17px;color:#0f5257}.gitter{display:grid;gap:18px;grid-template-columns:repeat(auto-fill,minmax(min(100%,520px),1fr))}.iphone{grid-template-columns:repeat(auto-fill,minmax(210px,1fr))}
figure{margin:0}img{display:block;width:100%;border-radius:10px}figcaption{padding:6px 2px;font-weight:600}</style>
<header><h1>Abnahme: neuer Stil</h1><p>${linien.reduce((n, l) => n + l.halte.length, 0)} Stationen auf fünf Linien. Ein Klick öffnet das Bild groß.</p><nav>${gruppen.map((g) => `<a href="#${text(g)}">${g}</a>`).join('')}</nav></header>${gruppen.map(abschnitt).join('')}</html>`)
console.log(`${auftraege.length} Bilder in der Übersicht, ${fehler} Fehler`)
