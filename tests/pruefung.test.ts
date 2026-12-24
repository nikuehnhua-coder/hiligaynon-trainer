// Weg einer Antwort: Prüfmodus → Datei → Einarbeiten, auch mit mehreren Dateien nacheinander
import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { alleGrammatik } from '../src/grammatikDaten'
import { alleSaetze } from '../src/saetze'
import { alsDatei, antwort, ausDatei, beantwortet, naechste, pruefStuecke, teil, ungesendet, type PruefStand } from '../src/pruefdaten'
import { alleWoerter } from '../src/vokabeln'

const nach = (id: string) => pruefStuecke.find((p) => p.id === id)!
const satz = pruefStuecke.filter((p) => p.art === 'satz')
const stand = (ergebnisse: PruefStand['ergebnisse']): PruefStand => ({ name: 'Test', ergebnisse })
const um = (b: ReturnType<typeof antwort>, am: string) => ({ ...b, am })

function ablage() {
  const daten = mkdtempSync(join(tmpdir(), 'pruefung-'))
  cpSync(new URL('../data/', import.meta.url).pathname, daten, { recursive: true, filter: (f) => !f.endsWith('/pruefung') })
  let n = 0
  return {
    ein: (...s: PruefStand[]) => {
      const pfade = s.map((x) => {
        const f = join(daten, `../${daten.split('/').pop()}-${n++}.txt`)
        writeFileSync(f, JSON.stringify(alsDatei(x)))
        return f
      })
      return execFileSync('node', ['scripts/pruefung-einarbeiten.mjs', ...pfade], { env: { ...process.env, DATEN: `${daten}/` }, encoding: 'utf8' })
    },
    lies: (f: string) => JSON.parse(readFileSync(join(daten, f), 'utf8')),
    roh: (f: string) => readFileSync(join(daten, f), 'utf8'),
  }
}

test('Alles aus den Lektionen kommt im Prüfmodus vor, jede Kennung nur einmal', () => {
  expect(new Set(pruefStuecke.map((p) => p.id)).size).toBe(pruefStuecke.length)
  for (const x of [...alleWoerter, ...alleSaetze]) expect(nach(x.id)?.hil).toBe(x.hil)
  for (const g of alleGrammatik) {
    const t = teil({ art: 'grammatik', stufe: g.stufe, halt: g.id }, {})
    const texte = new Set(t.map((p) => p.hil))
    expect(t.filter((p) => p.grammatik?.karte)).toHaveLength(g.karten.length)
    for (const b of g.karten.flatMap((k) => k.beispiele ?? [])) expect(texte).toContain(b.hil)
    for (const u of g.uebungen) if (u.art !== 'wahl') expect(texte).toContain(u.art === 'bausteine' ? u.hil : u.satz.replace('___', u.richtig))
  }
})

test('Antworten der ersten Fassung zählen weiter; verbesserte Texte kommen noch einmal', () => {
  const p = satz[0]
  expect(beantwortet(p, { urteil: 'gut' })).toBe(true)
  expect(beantwortet(p, antwort(p, 'falsch'))).toBe(true)
  expect(beantwortet(p, { ...antwort(p, 'falsch'), hil: 'alter Text' })).toBe(false)
  expect(naechste({ art: 'satz', stufe: p.stufe }, { [p.id]: { urteil: 'gut' } }).some((x) => x.id === p.id)).toBe(false)
})

test('Mehrere Dateien: nichts doppelt, neueste Meinung gilt, Reihenfolge egal', () => {
  const a = ablage()
  const [s1, s2, s3] = satz
  const w = pruefStuecke.find((p) => p.art === 'wort' && !p.geprueft)!
  const eins = stand({ [s1.id]: um(antwort(s1, 'gut'), '2026-12-25T08:00'), [s2.id]: um(antwort(s2, 'falsch', 'Besser so'), '2026-12-25T08:01'), 'v-wollen': um(antwort(nach('v-wollen'), 'gut'), '2026-12-25T08:02') })
  const zwei = stand({ ...eins.ergebnisse, [s2.id]: um(antwort(s2, 'gut'), '2026-12-26T08:00'), [s1.id]: um(antwort(s1, 'selten', 'Doch nicht'), '2026-12-26T08:01'), [s3.id]: um(antwort(s3, 'falsch'), '2026-12-26T08:02'), [w.id]: um(antwort(w, 'gut'), '2026-12-26T08:03') })
  const finde = (id: string) => [...a.lies(`saetze/linie${satz[0].stufe}.json`)].find((x: { id: string }) => x.id === id)
  const vorher = alleSaetze.find((x) => x.id === s1.id)!.vertrauen

  a.ein(eins)
  expect(finde(s1.id)).toMatchObject({ muttersprachler_geprueft: true, vertrauen: 'hoch' })
  expect(a.lies('aehnlich/gruppen.json').find((g: { id: string }) => g.id === 'wollen').muttersprachler_geprueft).toBe(true)
  expect(a.lies('pruefung/offen.json').map((o: { id: string }) => o.id)).toEqual([s2.id])
  a.ein(eins)
  expect(a.lies('pruefung/offen.json')).toHaveLength(1)

  a.ein(zwei)
  a.ein(eins) // versehentlich noch einmal die alte
  expect(finde(s1.id)).toMatchObject({ muttersprachler_geprueft: false, vertrauen: vorher })
  expect(finde(s2.id).muttersprachler_geprueft).toBe(true)
  expect(a.lies('pruefung/offen.json').map((o: { id: string }) => o.id).sort()).toEqual([s1.id, s3.id].sort())
  expect(a.roh('pruefung/antworten.json') + a.roh('pruefung/offen.json')).not.toContain('Test')

  // Beide in einem Aufruf, neuere zuerst: dasselbe Ergebnis
  const b = ablage()
  b.ein(zwei, eins)
  for (const f of ['pruefung/offen.json', `saetze/linie${satz[0].stufe}.json`]) expect(b.lies(f)).toEqual(a.lies(f))
})

test('Grammatik: Halt gilt erst als geprüft, wenn alles darin stimmt', () => {
  const a = ablage()
  const g = alleGrammatik[0]
  const alle = pruefStuecke.filter((p) => p.halt === g.id)
  const datei = `grammatik/${g.id}.json`
  const lies = () => a.lies(datei).muttersprachler_geprueft
  const gut = Object.fromEntries(alle.map((p) => [p.id, um(antwort(p, 'gut'), '2026-12-25T08:00')]))
  a.ein(stand(Object.fromEntries(Object.entries(gut).slice(1))))
  expect(lies()).toBe(false)
  a.ein(stand(gut))
  expect(lies()).toBe(true)
  a.ein(stand({ ...gut, [alle[1].id]: um(antwort(alle[1], 'falsch', 'x'), '2026-12-26T08:00') }))
  expect(lies()).toBe(false)
})

test('Datei zurückholen bringt alles wieder, Neueres bleibt', () => {
  const [p, q] = satz
  const alt = stand({ [p.id]: um(antwort(p, 'gut'), '2026-12-25T08:00'), [q.id]: um(antwort(q, 'falsch', 'so'), '2026-12-25T08:01') })
  const datei = JSON.stringify(alsDatei(alt))
  expect(ausDatei(datei, { name: '', ergebnisse: {} })).toEqual(alt)
  const neu = um(antwort(p, 'falsch'), '2026-12-26T08:00')
  expect(ausDatei(datei, stand({ [p.id]: neu })).ergebnisse[p.id]).toEqual(neu)
  expect(() => ausDatei('{}', alt)).toThrow()
  expect(ungesendet(alt)).toBe(2)
  expect(ungesendet({ ...alt, gesendet: '2026-12-25T08:00' })).toBe(1)
})
