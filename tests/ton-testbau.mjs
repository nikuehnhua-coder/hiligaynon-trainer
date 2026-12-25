// Baut die App mit künstlichen Tönen für alle Wörter der Linie 1 und die ersten Sätze, für Tests vom Hören (ablauf/hoeren.mjs, Simulator).
//   node tests/ton-testbau.mjs <Zielordner>     etwa 20 s; im echten Projekt ändert sich nichts. Nie veröffentlichen
import { cpSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { saetze, woerter } from './ablauf/gemeinsam.mjs'
import { kopieAnlegen } from './kopie.mjs'
import { kette, silben, stille, wav } from './stimme.mjs'

const ziel = process.argv[2]
if (!ziel) throw new Error('Zielordner fehlt')
const { kopie, eingang, ruf, bauen } = kopieAnlegen()
const aufnahmen = [...woerter.filter((w) => w.stufe === 1), ...saetze.slice(0, 120)].map((x, i) => ({
  id: x.id, text: x.hil, am: '2027-01-01T10:00:00.000Z', dauer: 1, typ: 'audio/wav',
  daten: wav(kette(stille(0.3), silben(Math.max(2, Math.round(x.hil.length / 3)), { hoehe: 150 + (i % 9) * 12 }), stille(0.3))).toString('base64'),
}))
writeFileSync(join(eingang, 'test.txt'), JSON.stringify({ app: 'hiligaynon-trainer-pruefung', format: 1, name: 'Test', datum: '2027-01-01', ergebnisse: [], teil: [1, 1], sprecher: 'test0000', einverstanden: '2027-01-01', aufnahmen }))
console.log(ruf('einarbeiten').trim().split('\n').slice(0, 8).join('\n'))
bauen()
rmSync(ziel, { recursive: true, force: true })
cpSync(join(kopie, 'dist'), ziel, { recursive: true })
rmSync(kopie, { recursive: true, force: true })
console.log(`Fertig: ${ziel}`)
