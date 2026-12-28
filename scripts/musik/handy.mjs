// Was bleibt am kleinen Handylautsprecher übrig? Unter etwa 450 Hz kommt dort kaum etwas heraus: node scripts/musik/handy.mjs
// Nennt je Klang die Lautheit ganz und ohne Tiefen, zum Vergleich Musik (so leise wie in der App) und Aussprachen. Spielt nichts ab.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { faerben, filter, lautheit, RATE } from './klaenge.mjs'

const ordner = mkdtempSync(join(tmpdir(), 'handy-'))
function lesen(datei) {
  const ziel = join(ordner, 'x.wav')
  execFileSync('afconvert', ['-f', 'WAVE', '-d', `LEI16@${RATE}`, '-c', '2', datei, ziel])
  const b = readFileSync(ziel)
  const ab = b.indexOf('data') + 8
  const n = Math.floor((b.length - ab) / 4)
  return [0, 1].map((c) => { const a = new Float64Array(Math.max(n, RATE * 0.5)); for (let k = 0; k < n; k++) a[k] = b.readInt16LE(ab + k * 4 + c * 2) / 32768; return a })
}
const messen = (s) => [lautheit(s), lautheit(faerben(faerben(s, () => filter('hoch', 450), false), () => filter('hoch', 450), false))]
const zeile = (name, [ganz, handy], leiser = 0) => console.log(`${name.padEnd(28)} ${(ganz + leiser).toFixed(1).padStart(6)}  Handy ${(handy + leiser).toFixed(1).padStart(6)}  verliert ${(ganz - handy).toFixed(1)} dB`)
for (const n of ['lied', 'thema']) zeile(`Musik ${n}`, messen(lesen(`src/musik/${n}.m4a`)), 20 * Math.log10(0.42))
for (const pfad of process.argv.slice(2)) zeile(pfad.split('/').at(-1), messen(lesen(pfad)))
for (const f of readdirSync('src/klaenge').toSorted()) zeile(f.slice(0, -4), messen(lesen(`src/klaenge/${f}`)))
rmSync(ordner, { recursive: true })
