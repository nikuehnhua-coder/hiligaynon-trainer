// Berechnet die Hörprobe neu: node scripts/musik/bauen.mjs [klaenge | name …]. Braucht afconvert (macOS). Schreibt nach public/hoerprobe/ und src/musik/, prüft dabei und gibt nichts wieder.
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { anschlaege, filter, lautheit, RATE, spitze, wav } from './klaenge.mjs'
import { kurze, meer, moewe, welle } from './natur.mjs'
import { kaiA, kaiB, kaiC, kaiGemuetlich, kaiSchwung } from './kai.mjs'
import { kaiMeer } from './mischung.mjs'
import { KLAENGE, SCHLEIFEN, UMGEBUNG } from './app.mjs'
import { zumLied, zumThema } from './bruecken.mjs'
import { abend, mangoThema, mittag, morgen } from './stuecke.mjs'

/** So viel liegt vor und hinter der Schleife noch einmal: Die komprimierte Datei darf am Rand ungenau sein, gespielt wird nur dazwischen */
export const RAND = 0.25
const rund = (s, rand) => {
  const [n, v] = [s[0].length, Math.round(rand * RATE)]
  return s.map((a) => Float64Array.from({ length: n + 2 * v }, (_, k) => a[(k - v + n) % n]))
}
/** Was in die App kommt, liegt in src/musik/ (Vite hängt eine Prüfsumme an den Namen), alles andere nur auf der Hörseite */
const APP = {
  lied: () => ({ s: kaiSchwung().spur, schleife: true, rate: 96000 }),
  thema: () => ({ s: mangoThema().spur, schleife: true, rate: 96000 }),
  'zum-thema': () => ({ s: zumThema(), rate: 96000 }),
  'zum-lied': () => ({ s: zumLied(), rate: 96000 }),
}
/** Klänge und Umgebung der App, nach src/klaenge/. Umgebung: Hintergrund leise und gleich laut, Rufe etwas darüber */
const lautAuf = (s, lufs) => { const g = 10 ** ((lufs - lautheit(s)) / 20); return s.map((a) => a.map((x) => x * g)) }
const KLEIN = {
  ...Object.fromEntries(Object.entries(KLAENGE).map(([name, f]) => [name, () => ({ s: f(), rate: 64000 })])),
  ...Object.fromEntries(Object.entries(UMGEBUNG).map(([name, f]) => [name, () => ({ s: f(), schleife: SCHLEIFEN.includes(name), rate: 48000 })])),
  meer: () => ({ s: lautAuf(meer(), -35), schleife: true, rate: 48000 }),
  ...Object.fromEntries([0.15, 0.45, 0.7, 1].map((g, i) => [`welle-${i + 1}`, () => ({ s: lautAuf(welle(40 + i, g), -34), rate: 48000 })])),
  ...Object.fromEntries([3, 1, 5, 2].map((r, i) => [`moewe-${i + 1}`, () => ({ s: lautAuf(moewe(70 + i, r), -36), rate: 48000 })])),
}
const alles = {
  ...APP,
  ...Object.fromEntries(Object.entries({ 'kai-meer': kaiMeer, 'kai-gemuetlich': kaiGemuetlich, 'kai-schwung': kaiSchwung, 'kai-a': kaiA, 'kai-b': kaiB, 'kai-c': kaiC, morgen, mittag, abend }).map(([name, f]) => [name, () => ({ s: f().spur, schleife: true, rate: 112000 })])),
  meer: () => ({ s: meer(), schleife: true, rate: 64000 }),
  ...Object.fromEntries([0.15, 0.45, 0.7, 1].map((g, i) => [`welle-${i + 1}`, () => ({ s: welle(40 + i, g), rate: 72000 })])),
  ...Object.fromEntries([3, 1, 5, 2].map((r, i) => [`moewe-${i + 1}`, () => ({ s: moewe(70 + i, r), rate: 64000 })])),
  ...Object.fromEntries(Object.entries(kurze).map(([name, f]) => [name, () => ({ s: f(), rate: 96000 })])),
}
/** Anteil der Energie über `f` */
const anteilUeber = (s, f) => {
  const [a, b] = [filter('hoch', f), filter('hoch', f)]
  let [oben, ganz] = [0, 0]
  for (const x of s[0]) { oben += b(a(x)) ** 2; ganz += x * x }
  return oben / ganz
}
// „messen“: nur rechnen und Zahlen nennen, keine Dateien schreiben
const nurMessen = process.argv.includes('messen')
const wunsch = process.argv.slice(2).filter((x) => x !== 'messen')
const ordner = mkdtempSync(join(tmpdir(), 'musik-'))
mkdirSync('public/hoerprobe', { recursive: true })
mkdirSync('src/musik', { recursive: true })
mkdirSync('src/klaenge', { recursive: true })
// „klaenge“: alle Klänge der App, sonst einzelne Namen; Namen der App-Klänge gibt es auf der alten Hörprobe zum Teil noch einmal
const KLAENGE_DER_APP = wunsch.includes('klaenge') || wunsch.some((w) => w in KLEIN)
const liste = [...(KLAENGE_DER_APP ? [] : Object.entries(alles).map((e) => [...e, false])), ...Object.entries(KLEIN).map((e) => [...e, true])]
for (const [name, machen, klein] of liste) {
  if (wunsch.length && !wunsch.includes(name) && !(klein && wunsch.includes('klaenge'))) continue
  const { s, schleife, rate } = machen()
  const n = s[0].length
  const naht = Math.max(...s.map((a) => Math.abs(a[0] - a[n - 1])))
  // Größter Schritt zwischen zwei Werten irgendwo im Stück: Die Naht darf nicht auffallen
  const schritt = Math.max(...s.map((a) => { let m = 0; for (let k = 1; k < n; k++) m = Math.max(m, Math.abs(a[k] - a[k - 1])); return m }))
  console.log(`${name.padEnd(10)} ${(n / RATE).toFixed(3)} s  ${lautheit(s).toFixed(1)} LUFS  Spitze ${spitze(s).toFixed(1)} dB  über 4 kHz ${(anteilUeber(s, 4000) * 100).toFixed(2)} %${schleife ? `  Naht ${naht.toFixed(4)} (größter Schritt sonst ${schritt.toFixed(4)})` : `  Anfang ${Math.abs(s[0][0]).toFixed(4)}, Ende ${Math.abs(s[0][n - 1]).toFixed(4)}`}`)
  if (schleife) { const h = anschlaege(s); console.log(`${' '.repeat(10)} Anschlag in 20 ms: Mitte ${h.mitte.toFixed(1)} dB, harte ${h.hart.toFixed(1)} dB (${h.zahl} Töne)`) }
  if (nurMessen) continue
  const roh = join(ordner, `${name}.wav`)
  writeFileSync(roh, wav(schleife ? rund(s, RAND) : s))
  execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', String(s[0].length < RATE * 0.5 ? 48000 : rate), '-q', '127', roh, `${klein ? 'src/klaenge' : name in APP ? 'src/musik' : 'public/hoerprobe'}/${name}.m4a`])
}
rmSync(ordner, { recursive: true })
