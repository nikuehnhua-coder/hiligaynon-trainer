// Alle Browser-Abläufe: npm run build && npm run ablauf (Bilder in tests/ablauf/bilder/)
// Nur einzelne: node tests/ablauf/alle.mjs neu Tippen
import { spawn } from 'node:child_process'
import { server } from './gemeinsam.mjs'

const s = await server(4180)
const ablaeufe = [
  ['neu.mjs'],
  ['szene.mjs'],
  ['grenzen.mjs'],
  ['linienwechsel.mjs'],
  ['wischen.mjs', 'bedienung'],
  ['wischen.mjs', 'haften'],
  ['wischen.mjs', 'zwanzig'],
  ['wischen.mjs', 'zwanzig-stau'],
  ['intro.mjs'],
  ['notfall.mjs'],
  ['neustart.mjs'],
  ['modi.mjs', 'Multiple Choice'],
  ['modi.mjs', 'Tippen'],
  ['rest.mjs', 'grammatik'],
  ['rest.mjs', 'einstufung'],
  ['rest.mjs', 'wiederholen'],
  ['rueckgaengig.mjs', 'wischen'],
  ['rueckgaengig.mjs', 'antworten'],
  ['rest.mjs', 'sicherung'],
  ['rest.mjs', 'vokabeln'],
  ['rest.mjs', 'pruefen'],
  ['tasten.mjs'],
  ['verwechslung.mjs'],
  ['zahlen.mjs'],
  ['tastatur.mjs'],
  ['schaffnerin.mjs'],
  ['schaffnerin-platz.mjs'],
  ['musik.mjs'],
  ['klaenge.mjs'],
  ['kleinigkeiten.mjs'],
  ['ueberstand.mjs'],
  ['stau.mjs', 'lernen'],
  ['stau.mjs', 'ausfall'],
].filter((a) => process.argv.length < 3 || process.argv.slice(2).some((x) => a.join(' ').includes(x)))
if (!ablaeufe.length) { console.log('✗ Kein Ablauf passt zu diesem Namen'); s.stopp(); process.exit(1) }
const einer = ([datei, ...rest]) =>
  new Promise((fertig) => {
    const p = spawn('node', [new URL(datei, import.meta.url).pathname, ...rest], { stdio: 'inherit', env: { ...process.env, URL_APP: s.url } })
    p.on('exit', fertig)
  })
// Szene und Obergrenzen messen Bewegungen und laufen deshalb allein; danach höchstens zwei gleichzeitig (je bis zu drei Browser)
let schlecht = 0
const arbeiter = async () => {
  for (let a = ablaeufe.shift(); a; a = ablaeufe.shift()) {
    // erst warten, dann zählen: `schlecht += await …` merkt sich den alten Stand und überschreibt Fehler der anderen
    const code = await einer(a)
    if (code !== 0) schlecht++
  }
}
for (const allein of ['szene.mjs', 'grenzen.mjs']) {
  const i = ablaeufe.findIndex((a) => a[0] === allein)
  if (i >= 0 && (await einer(ablaeufe.splice(i, 1)[0])) !== 0) schlecht++
}
await Promise.all([arbeiter(), arbeiter()])
s.stopp()
console.log(schlecht ? `✗ ${schlecht} Abläufe mit Fehlern` : 'Alle Abläufe in Ordnung')
process.exit(schlecht ? 1 : 0)
