// Prüft alle Vokabeldateien in data/ auf Pflichtfelder, erlaubte Werte und doppelte IDs.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { bauePfad } from '../src/pfadbau.ts'
import { unbekannteTeile, zerlege } from '../src/satzlogik.ts'

const dir = process.env.DATEN ?? new URL('../data/', import.meta.url).pathname
const NUTZUNG = ['alltag', 'formell', 'veraltet', 'ersetzt']
const VERTRAUEN = ['hoch', 'mittel', 'niedrig']
const PFLICHT = ['id', 'hil', 'en', 'de', 'thema', 'stufe', 'nutzung', 'quellen', 'vertrauen', 'muttersprachler_geprueft']

const fehler = []
const ids = new Map()
let anzahl = 0
const woerter = []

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
  woerter.push(...liste)
  liste.forEach((w, i) => {
    anzahl++
    const ort = `${datei} #${i + 1} (${w.id ?? '?'})`
    for (const f of PFLICHT) if (w[f] === undefined || w[f] === '') fehler.push(`${ort}: Feld "${f}" fehlt`)
    if (ids.has(w.id)) fehler.push(`${ort}: id doppelt (auch in ${ids.get(w.id)})`)
    ids.set(w.id, datei)
    if (!NUTZUNG.includes(w.nutzung)) fehler.push(`${ort}: nutzung "${w.nutzung}" nicht erlaubt`)
    if (!VERTRAUEN.includes(w.vertrauen)) fehler.push(`${ort}: vertrauen "${w.vertrauen}" nicht erlaubt`)
    if (!Number.isInteger(w.stufe) || w.stufe < 1 || w.stufe > 6) fehler.push(`${ort}: stufe muss 1–6 sein`)
    if (w.nutzung === 'ersetzt' && !w.stattdessen) fehler.push(`${ort}: nutzung "ersetzt" braucht "stattdessen"`)
    if (!Array.isArray(w.quellen)) fehler.push(`${ort}: quellen muss eine Liste sein`)
    else if (w.quellen.length === 0 && w.vertrauen !== 'niedrig' && !w.muttersprachler_geprueft) fehler.push(`${ort}: ohne Quelle muss vertrauen "niedrig" sein`)
  })
}

// Grammatik-Halte in data/grammatik/
const gdir = join(dir, 'grammatik')
let grammatik = 0
const alleGrammatik = []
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
  alleGrammatik.push(g)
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

// Feste Halte und Sätze: Jeder Satz darf nur enthalten, was an seinem Halt schon bekannt ist
const lies = (p) => JSON.parse(readFileSync(join(dir, p), 'utf8'))
const fest = lies('pfad/halte.json')
const verteilt = new Set()
for (const h of fest)
  for (const w of h.woerter) {
    const wort = woerter.find((x) => x.id === w)
    if (!wort) fehler.push(`pfad/halte.json ${h.id}: Wort "${w}" gibt es nicht`)
    else if (!h.id.startsWith(`${wort.stufe}-${wort.thema}-`)) fehler.push(`pfad/halte.json ${h.id}: "${w}" gehört zu ${wort.stufe}-${wort.thema}`)
    if (verteilt.has(w)) fehler.push(`pfad/halte.json: "${w}" doppelt`)
    verteilt.add(w)
  }
// Gruppen ähnlicher Wörter (gusto/luyag): bestimmen Wertung, Ablenker, Lektionen und Vergleiche
const gruppen = lies('aehnlich/gruppen.json')
const gruppenIds = new Set()
for (const g of gruppen) {
  const ort = `aehnlich/gruppen.json (${g.id})`
  if (gruppenIds.has(g.id)) fehler.push(`${ort}: id doppelt`)
  gruppenIds.add(g.id)
  if (!['gleich', 'nah', 'verschieden'].includes(g.art)) fehler.push(`${ort}: art "${g.art}" nicht erlaubt`)
  if (!(g.woerter?.length >= 2) || new Set(g.woerter).size !== g.woerter.length) fehler.push(`${ort}: braucht mindestens zwei verschiedene Wörter`)
  for (const w of [...(g.woerter ?? []), ...Object.keys(g.merkmal ?? {})]) if (!woerter.some((x) => x.id === w)) fehler.push(`${ort}: Wort "${w}" gibt es nicht`)
  for (const f of ['de', 'en', 'quelle']) if (!g[f]) fehler.push(`${ort}: Feld "${f}" fehlt`)
  if (!VERTRAUEN.includes(g.vertrauen)) fehler.push(`${ort}: vertrauen "${g.vertrauen}" nicht erlaubt`)
}
const getrennt = gruppen.filter((g) => g.art !== 'verschieden').map((g) => g.woerter)
const pfad = bauePfad(woerter.toSorted((a, b) => a.stufe - b.stufe), alleGrammatik, fest, getrennt)
const haltNr = new Map(pfad.map((h, i) => [h.id, i]))
const wortHalt = new Map(pfad.flatMap((h, i) => h.lektionen.flat().map((w) => [w.id, i])))
const wortNachId = new Map(woerter.map((w) => [w.id, w]))
const hilfswoerter = new Map(alleGrammatik.map((g) => [g.id, (g.bringt_bei ?? []).filter((w) => !w.endsWith('-'))]))
const namen = lies('saetze/namen.json')
const satzTexte = new Map()
let saetze = 0
for (const datei of readdirSync(join(dir, 'saetze')).filter((f) => f.startsWith('linie')).sort())
  for (const s of lies(`saetze/${datei}`)) {
    saetze++
    const ort = `saetze/${datei} (${s.id})`
    for (const f of ['id', 'hil', 'de', 'en', 'halt', 'woerter', 'grammatik', 'schwierigkeit', 'quelle', 'vertrauen'])
      if (s[f] === undefined || s[f] === '') fehler.push(`${ort}: Feld "${f}" fehlt`)
    if (typeof s.muttersprachler_geprueft !== 'boolean') fehler.push(`${ort}: muttersprachler_geprueft fehlt`)
    if (ids.has(s.id)) fehler.push(`${ort}: id doppelt`)
    ids.set(s.id, datei)
    if (!VERTRAUEN.includes(s.vertrauen)) fehler.push(`${ort}: vertrauen "${s.vertrauen}" nicht erlaubt`)
    if (![1, 2, 3].includes(s.schwierigkeit)) fehler.push(`${ort}: schwierigkeit muss 1–3 sein`)
    if (s.quelle.startsWith('eigener') && s.vertrauen !== 'niedrig' && !s.muttersprachler_geprueft) fehler.push(`${ort}: selbst gebaut, vertrauen muss "niedrig" sein`)
    const text = zerlege(s.hil).map((t) => t.text.toLowerCase()).join(' ')
    if (satzTexte.has(text)) fehler.push(`${ort}: gleicher Satz wie ${satzTexte.get(text)}`)
    satzTexte.set(text, s.id)
    const hier = haltNr.get(s.halt)
    if (hier === undefined) {
      fehler.push(`${ort}: Halt "${s.halt}" gibt es nicht`)
      continue
    }
    for (const w of s.woerter)
      if (!wortHalt.has(w)) fehler.push(`${ort}: Wort "${w}" gibt es nicht`)
      else if (wortHalt.get(w) > hier) fehler.push(`${ort}: "${w}" kommt erst nach diesem Halt`)
    for (const w of Object.values(s.formen ?? {})) if (!s.woerter.includes(w)) fehler.push(`${ort}: Form von "${w}", das nicht in woerter steht`)
    for (const g of s.grammatik)
      if (!haltNr.has(`g-${g}`)) fehler.push(`${ort}: Grammatik "${g}" gibt es nicht`)
      else if (haltNr.get(`g-${g}`) > hier) fehler.push(`${ort}: Grammatik "${g}" kommt erst nach diesem Halt`)
    for (const t of unbekannteTeile(s, wortNachId, hilfswoerter, namen)) fehler.push(`${ort}: "${t}" ist an dieser Stelle nicht bekannt`)
  }

// Aufnahmen: Jeder Verweis braucht seine Datei (public/ton/ kommt aus dem Zweig „ton“, siehe scripts/aufnahmen.mjs)
if (!process.env.DATEN)
  for (const [id, datei] of Object.entries(lies('aufnahmen/liste.json'))) {
    if (!ids.has(id)) fehler.push(`aufnahmen/liste.json: "${id}" gibt es nicht`)
    if (!existsSync(new URL(`../public/ton/${datei}.m4a`, import.meta.url))) fehler.push(`aufnahmen/liste.json (${id}): public/ton/${datei}.m4a fehlt`)
  }

// Nur ein Hinweis: zwei Wörter mit derselben Bedeutung, für die noch kein Vergleich geschrieben ist
const kurz = (t) => t.toLowerCase().replace(/\s*\(.*?\)/g, '').trim()
const nachBedeutung = Map.groupBy(woerter, (w) => `${kurz(w.de)}|${kurz(w.en)}`)
for (const l of nachBedeutung.values())
  for (let i = 1; i < l.length; i++)
    if (!gruppen.some((g) => g.woerter.includes(l[0].id) && g.woerter.includes(l[i].id)))
      console.warn(`Hinweis: "${l[0].id}" und "${l[i].id}" haben dieselbe Bedeutung (${l[0].de}), aber keine Gruppe in aehnlich/gruppen.json`)

if (fehler.length) {
  console.error(fehler.join('\n'))
  console.error(`\n${fehler.length} Problem(e) in ${anzahl} Einträgen.`)
  process.exit(1)
}
console.log(`OK: ${anzahl} Einträge und ${grammatik} Grammatik-Halte und ${saetze} Sätze, keine Probleme.`)
