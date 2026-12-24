// Arbeitet Ergebnisdateien aus dem Prüfmodus (…/?review) in die Daten ein:
//   node scripts/pruefung-einarbeiten.mjs <datei.txt> [weitere Dateien …]
// Jede Datei enthält alle bisherigen Antworten. Mehrfaches Einlesen, falsche Reihenfolge und geänderte Meinungen sind kein Problem:
// data/pruefung/antworten.json merkt sich je Stück die neueste Antwort (ohne Namen, denn das Repo ist öffentlich).
// „Richtig“ → muttersprachler_geprueft, vertrauen „hoch“. Korrekturen werden nicht automatisch übernommen, sondern in
// data/pruefung/offen.json gesammelt, weil sie auch Beispiele, Formen und andere Sätze betreffen können. Ist eine erledigt, dort löschen:
// Sie kommt mit der nächsten Datei nicht wieder.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { grammatikStuecke } from '../src/grammatikpruefung.ts'

const quellen = process.argv.slice(2)
if (!quellen.length) {
  console.error('Aufruf: node scripts/pruefung-einarbeiten.mjs <datei.txt> [weitere …]')
  process.exit(1)
}
const URTEILE = ['gut', 'selten', 'falsch', 'unsicher']
// Erst alle Dateien prüfen, dann etwas ändern
const dateien = quellen.map((q) => {
  let p
  try {
    p = JSON.parse(readFileSync(q, 'utf8').replace(/^\uFEFF/, ''))
  } catch {
    /* unten gemeldet */
  }
  if (p?.app !== 'hiligaynon-trainer-pruefung' || !Array.isArray(p.ergebnisse)) {
    console.error(`${q}: Das ist keine Ergebnisdatei aus dem Prüfmodus. Nichts geändert.`)
    process.exit(1)
  }
  return p
})

const dir = process.env.DATEN ?? new URL('../data/', import.meta.url).pathname
const lies = (f) => JSON.parse(readFileSync(join(dir, f), 'utf8'))
const zeilen = (l) => `[\n${l.map((x) => `  ${JSON.stringify(x)}`).join(',\n')}\n]\n`
const ausfuehrlich = (x) => `${JSON.stringify(x, null, 2)}\n`

// Alle Stücke an einem Ort: Wörter, Sätze, Vergleiche, Grammatik
const stuecke = new Map() // id → { x: Eintrag in den Daten, hil, en, datei }
const inhalt = new Map() // Datei → { liste, schreiben }
const laden = (f, schreiben, eintrag) => {
  const liste = lies(f)
  inhalt.set(f, { liste, schreiben })
  for (const x of liste) stuecke.set(...eintrag(x, f))
}
const hilVon = new Map()
for (const f of readdirSync(dir).filter((f) => f.endsWith('.json')).sort())
  laden(f, ausfuehrlich, (x, datei) => {
    hilVon.set(x.id, x.hil)
    return [x.id, { x, hil: x.hil, datei }]
  })
for (const f of readdirSync(join(dir, 'saetze')).filter((f) => f.startsWith('linie')))
  laden(`saetze/${f}`, zeilen, (x, datei) => [x.id, { x, hil: x.hil, datei }])
laden('aehnlich/gruppen.json', zeilen, (g, datei) => [
  `v-${g.id}`,
  { x: g, hil: g.woerter.map((w) => hilVon.get(w) ?? w).join(' / '), en: g.en, datei },
])
const halte = readdirSync(join(dir, 'grammatik')).filter((f) => f.endsWith('.json')).map((f) => {
  const g = lies(`grammatik/${f}`)
  const teile = grammatikStuecke(g)
  for (const t of teile) stuecke.set(t.id, { hil: t.hil, en: t.en, grammatik: true })
  return { f, g, teile }
})

mkdirSync(join(dir, 'pruefung'), { recursive: true })
const merk = join(dir, 'pruefung/antworten.json')
const offenPfad = join(dir, 'pruefung/offen.json')
const antworten = existsSync(merk) ? JSON.parse(readFileSync(merk, 'utf8')) : {}
let offen = existsSync(offenPfad) ? JSON.parse(readFileSync(offenPfad, 'utf8')) : []

const geaendert = new Set()
const zahl = { gut: 0, selten: 0, falsch: 0, unsicher: 0, bekannt: 0, aelter: 0 }
const meldungen = []
for (const p of dateien)
  for (const e of p.ergebnisse) {
    if (!e?.id || !URTEILE.includes(e.urteil)) {
      meldungen.push(`  übersprungen, unlesbar: ${JSON.stringify(e)}`)
      continue
    }
    const am = e.am ?? p.datum
    const alt = antworten[e.id]
    if (alt && alt.urteil === e.urteil && (alt.besser ?? '') === (e.besser ?? '') && alt.hil === e.hil) {
      zahl.bekannt++
      continue
    }
    if (alt && alt.am > am) {
      zahl.aelter++
      continue
    }
    const s = stuecke.get(e.id)
    const gleich = s && s.hil === e.hil && (s.en === undefined || e.en === undefined || s.en === e.en)
    if (alt && alt.urteil !== e.urteil) meldungen.push(`  Meinung geändert: ${e.hil} (${alt.urteil} → ${e.urteil})`)
    // Frühere Antwort zurücknehmen
    offen = offen.filter((o) => o.id !== e.id)
    if (alt?.vorher && s?.x) {
      s.x.muttersprachler_geprueft = false
      s.x.vertrauen = alt.vorher
      geaendert.add(s.datei)
    }
    const neu = { urteil: e.urteil, ...(e.besser ? { besser: e.besser } : {}), hil: e.hil, ...(e.en ? { en: e.en } : {}), am }
    if (e.urteil === 'gut' && !gleich) meldungen.push(`  richtig, aber der Text ist inzwischen anders: ${e.hil}${s ? ` ≠ ${s.hil}` : ' (nicht mehr da)'}`)
    if (e.urteil === 'gut' && gleich && s.x && !s.x.muttersprachler_geprueft) {
      neu.vorher = s.x.vertrauen
      s.x.muttersprachler_geprueft = true
      s.x.vertrauen = 'hoch'
      geaendert.add(s.datei)
    }
    if (e.urteil === 'falsch' || e.urteil === 'selten') {
      const { am: _a, ...rest } = e
      offen.push({ ...rest, geprueft_am: am.slice(0, 10) })
      meldungen.push(`  ${e.urteil}: ${e.hil}${e.besser ? ` → ${e.besser}` : ''}`)
    }
    antworten[e.id] = neu
    zahl[e.urteil]++
  }

for (const f of geaendert) writeFileSync(join(dir, f), inhalt.get(f).schreiben(inhalt.get(f).liste))
// Ein Grammatik-Halt gilt als geprüft, wenn alles darin bestätigt ist
for (const { f, g, teile } of halte) {
  const fertig = teile.every((t) => antworten[t.id]?.urteil === 'gut' && antworten[t.id].hil === t.hil && antworten[t.id].en === t.en)
  if (fertig === g.muttersprachler_geprueft) continue
  const pfad = join(dir, 'grammatik', f)
  writeFileSync(pfad, readFileSync(pfad, 'utf8').replace(/"muttersprachler_geprueft":\s*(true|false)/, `"muttersprachler_geprueft": ${fertig}`))
}
writeFileSync(merk, `{\n${Object.entries(antworten).map(([id, a]) => `  ${JSON.stringify(id)}: ${JSON.stringify(a)}`).join(',\n')}\n}\n`)
writeFileSync(offenPfad, ausfuehrlich(offen))
console.log(
  `Neu: ${zahl.gut} richtig, ${zahl.falsch} falsch, ${zahl.selten} selten, ${zahl.unsicher} unsicher. Schon bekannt: ${zahl.bekannt}, veraltet: ${zahl.aelter}.`,
)
console.log(`${offen.length} Korrekturen offen in data/pruefung/offen.json.`)
for (const m of meldungen) console.log(m)
