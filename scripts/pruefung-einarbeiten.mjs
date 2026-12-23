// Arbeitet die Ergebnisdatei aus dem Prüfmodus (…/?review) in die Daten ein:
//   node scripts/pruefung-einarbeiten.mjs <datei.json>
// „Richtig“ → muttersprachler_geprueft, vertrauen „hoch“. Alles andere wird nicht automatisch geändert, sondern in
// data/pruefung/offen.json gesammelt, weil Korrekturen auch Beispiele, Formen und andere Sätze betreffen können.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const quelle = process.argv[2]
if (!quelle) {
  console.error('Aufruf: node scripts/pruefung-einarbeiten.mjs <datei.json>')
  process.exit(1)
}
const p = JSON.parse(readFileSync(quelle, 'utf8'))
if (p.app !== 'hiligaynon-trainer-pruefung' || !Array.isArray(p.ergebnisse)) {
  console.error('Das ist keine Ergebnisdatei aus dem Prüfmodus.')
  process.exit(1)
}
const dir = process.env.DATEN ?? new URL('../data/', import.meta.url).pathname
const gut = new Map(p.ergebnisse.filter((e) => e.urteil === 'gut').map((e) => [e.id, e]))
let geaendert = 0
const dateien = [
  ...readdirSync(dir).filter((f) => f.endsWith('.json')),
  ...readdirSync(join(dir, 'saetze')).filter((f) => f.startsWith('linie')).map((f) => `saetze/${f}`),
]
for (const datei of dateien) {
  const pfad = join(dir, datei)
  const text = readFileSync(pfad, 'utf8')
  const liste = JSON.parse(text)
  let hier = 0
  for (const x of liste) {
    // Nur wenn der Text noch derselbe ist, der geprüft wurde
    if (gut.get(x.id)?.hil !== x.hil || x.muttersprachler_geprueft) continue
    x.muttersprachler_geprueft = true
    x.vertrauen = 'hoch'
    hier++
  }
  if (!hier) continue
  geaendert += hier
  writeFileSync(
    pfad,
    datei.startsWith('saetze/')
      ? `[\n${liste.map((x) => `  ${JSON.stringify(x)}`).join(',\n')}\n]\n`
      : `${JSON.stringify(liste, null, 2)}\n`,
  )
}
// Vergleiche ähnlicher Wörter: bestätigt, wenn die Erklärung noch dieselbe ist, die geprüft wurde
const gruppenPfad = join(dir, 'aehnlich/gruppen.json')
const gruppen = JSON.parse(readFileSync(gruppenPfad, 'utf8'))
let bestaetigt = 0
for (const g of gruppen) {
  if (gut.get(`v-${g.id}`)?.en !== g.en || g.muttersprachler_geprueft) continue
  g.muttersprachler_geprueft = true
  g.vertrauen = 'hoch'
  bestaetigt++
}
if (bestaetigt) writeFileSync(gruppenPfad, `[\n${gruppen.map((g) => `  ${JSON.stringify(g)}`).join(',\n')}\n]\n`)
geaendert += bestaetigt
const offen = p.ergebnisse.filter((e) => e.urteil === 'falsch' || e.urteil === 'selten')
if (offen.length) {
  mkdirSync(join(dir, 'pruefung'), { recursive: true })
  const pfad = join(dir, 'pruefung/offen.json')
  const bisher = existsSync(pfad) ? JSON.parse(readFileSync(pfad, 'utf8')) : []
  writeFileSync(pfad, `${JSON.stringify([...bisher, ...offen.map((e) => ({ ...e, geprueft_am: p.datum }))], null, 2)}\n`)
}
console.log(`${geaendert} als richtig übernommen, ${offen.length} Korrekturen in data/pruefung/offen.json gesammelt.`)
for (const e of offen) console.log(`  ${e.urteil}: ${e.hil}${e.besser ? ` → ${e.besser}` : ''}`)
