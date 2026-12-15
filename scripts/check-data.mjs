// Prüft alle Vokabeldateien in data/ auf Pflichtfelder, erlaubte Werte und doppelte IDs.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = new URL('../data/', import.meta.url).pathname
const NUTZUNG = ['alltag', 'formell', 'veraltet', 'ersetzt']
const VERTRAUEN = ['hoch', 'mittel', 'niedrig']
const PFLICHT = ['id', 'hil', 'en', 'de', 'thema', 'stufe', 'nutzung', 'quellen', 'vertrauen', 'muttersprachler_geprueft']

const fehler = []
const ids = new Map()
let anzahl = 0

for (const datei of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
  let liste
  try {
    liste = JSON.parse(readFileSync(join(dir, datei), 'utf8'))
  } catch (e) {
    fehler.push(`${datei}: kein gültiges JSON (${e.message})`)
    continue
  }
  if (!Array.isArray(liste)) {
    fehler.push(`${datei}: muss eine Liste [...] sein`)
    continue
  }
  liste.forEach((w, i) => {
    anzahl++
    const ort = `${datei} #${i + 1} (${w.id ?? '?'})`
    for (const f of PFLICHT) if (w[f] === undefined || w[f] === '') fehler.push(`${ort}: Feld "${f}" fehlt`)
    if (ids.has(w.id)) fehler.push(`${ort}: id doppelt (auch in ${ids.get(w.id)})`)
    ids.set(w.id, datei)
    if (!NUTZUNG.includes(w.nutzung)) fehler.push(`${ort}: nutzung "${w.nutzung}" nicht erlaubt`)
    if (!VERTRAUEN.includes(w.vertrauen)) fehler.push(`${ort}: vertrauen "${w.vertrauen}" nicht erlaubt`)
    if (!Number.isInteger(w.stufe) || w.stufe < 1 || w.stufe > 5) fehler.push(`${ort}: stufe muss 1–5 sein`)
    if (w.nutzung === 'ersetzt' && !w.stattdessen) fehler.push(`${ort}: nutzung "ersetzt" braucht "stattdessen"`)
    if (!Array.isArray(w.quellen)) fehler.push(`${ort}: quellen muss eine Liste sein`)
    else if (w.quellen.length === 0 && w.vertrauen !== 'niedrig') fehler.push(`${ort}: ohne Quelle muss vertrauen "niedrig" sein`)
  })
}

if (fehler.length) {
  console.error(fehler.join('\n'))
  console.error(`\n${fehler.length} Problem(e) in ${anzahl} Einträgen.`)
  process.exit(1)
}
console.log(`OK: ${anzahl} Einträge, keine Probleme.`)
