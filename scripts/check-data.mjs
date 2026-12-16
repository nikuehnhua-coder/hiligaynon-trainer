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

// Grammatik-Halte in data/grammatik/
const gdir = join(dir, 'grammatik')
let grammatik = 0
for (const datei of readdirSync(gdir).filter((f) => f.endsWith('.json')).sort()) {
  const ort = `grammatik/${datei}`
  let g
  try {
    g = JSON.parse(readFileSync(join(gdir, datei), 'utf8'))
  } catch (e) {
    fehler.push(`${ort}: kein gültiges JSON (${e.message})`)
    continue
  }
  grammatik++
  const text = (x) => x && typeof x.de === 'string' && typeof x.en === 'string'
  for (const f of ['id', 'stufe', 'nach_halt', 'titel', 'kurz', 'karten', 'uebungen', 'quellen', 'vertrauen'])
    if (g[f] === undefined) fehler.push(`${ort}: Feld "${f}" fehlt`)
  if (ids.has(g.id)) fehler.push(`${ort}: id doppelt`)
  ids.set(g.id, ort)
  if (!VERTRAUEN.includes(g.vertrauen)) fehler.push(`${ort}: vertrauen "${g.vertrauen}" nicht erlaubt`)
  if (!text(g.titel) || !text(g.kurz)) fehler.push(`${ort}: titel/kurz brauchen de und en`)
  ;(g.karten ?? []).forEach((k, i) => {
    if (!text(k.titel) || !text(k.text)) fehler.push(`${ort} Karte ${i + 1}: titel/text brauchen de und en`)
    for (const b of k.beispiele ?? []) if (!b.hil || !b.de || !b.en) fehler.push(`${ort} Karte ${i + 1}: Beispiel unvollständig`)
  })
  ;(g.uebungen ?? []).forEach((u, i) => {
    const o = `${ort} Übung ${i + 1}`
    if (u.art === 'bausteine') {
      if (!u.hil || !u.de || !u.en) fehler.push(`${o}: hil/de/en fehlt`)
      const woerter = (s) => s.split(/\s+/).map((w) => w.replace(/[.,!?]/g, '').toLowerCase()).filter(Boolean).sort().join(' ')
      for (const a of u.auch ?? []) if (woerter(a) !== woerter(u.hil)) fehler.push(`${o}: "${a}" hat andere Bausteine als "${u.hil}"`)
    } else if (u.art === 'luecke') {
      if (!u.satz?.includes('___')) fehler.push(`${o}: satz braucht ___`)
      if (!u.optionen?.includes(u.richtig)) fehler.push(`${o}: richtig fehlt in optionen`)
    } else if (u.art === 'wahl') {
      if (!text(u.frage)) fehler.push(`${o}: frage braucht de und en`)
      if (!(u.richtig >= 0 && u.richtig < (u.optionen?.length ?? 0))) fehler.push(`${o}: richtig außerhalb der optionen`)
    } else fehler.push(`${o}: unbekannte art "${u.art}"`)
  })
}

if (fehler.length) {
  console.error(fehler.join('\n'))
  console.error(`\n${fehler.length} Problem(e) in ${anzahl} Einträgen.`)
  process.exit(1)
}
console.log(`OK: ${anzahl} Einträge und ${grammatik} Grammatik-Halte, keine Probleme.`)
