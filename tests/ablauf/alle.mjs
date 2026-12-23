// Alle Browser-Abläufe: npm run build && npm run ablauf (Bilder in tests/ablauf/bilder/)
// Nur einzelne: node tests/ablauf/alle.mjs neu Tippen
import { spawn } from 'node:child_process'
import { server } from './gemeinsam.mjs'

const s = await server(4180)
const ablaeufe = [
  ['neu.mjs'],
  ['szene.mjs'],
  ['modi.mjs', 'Multiple Choice'],
  ['modi.mjs', 'Tippen'],
  ['rest.mjs', 'grammatik'],
  ['rest.mjs', 'einstufung'],
  ['rest.mjs', 'wiederholen'],
  ['rest.mjs', 'sicherung'],
  ['rest.mjs', 'vokabeln'],
  ['rest.mjs', 'pruefen'],
].filter((a) => process.argv.length < 3 || process.argv.slice(2).some((x) => a.join(' ').includes(x)))
const einer = ([datei, ...rest]) =>
  new Promise((fertig) => {
    const p = spawn('node', [new URL(datei, import.meta.url).pathname, ...rest], { stdio: 'inherit', env: { ...process.env, URL_APP: s.url } })
    p.on('exit', fertig)
  })
// höchstens drei gleichzeitig, sonst werden die Animationen zu langsam
let schlecht = 0
const arbeiter = async () => {
  for (let a = ablaeufe.shift(); a; a = ablaeufe.shift()) schlecht += (await einer(a)) ? 1 : 0
}
await Promise.all([arbeiter(), arbeiter(), arbeiter()])
s.stopp()
process.exit(schlecht ? 1 : 0)
