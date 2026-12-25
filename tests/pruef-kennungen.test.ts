// Umbau der Linien vom 25.12.2026: Auf der Prüfseite darf keine Antwort verloren gehen oder zu einem anderen Eintrag rutschen.
// daten/kennungen-24-12.json: Kennung und Text jedes Prüfstücks aus der Fassung davor.
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { antwort, beantwortet, pruefStuecke } from '../src/pruefdaten'

const alt = JSON.parse(readFileSync(new URL('./daten/kennungen-24-12.json', import.meta.url), 'utf8')) as Record<string, [art: string, hil: string, stufe: number, halt?: string]>

test('Jede frühere Kennung gehört noch zu demselben Eintrag', () => {
  const heute = new Map(pruefStuecke.map((p) => [p.id, p]))
  const weg = Object.keys(alt).filter((id) => !heute.has(id))
  expect(weg).toEqual([])
  expect(Object.keys(alt).length).toBeGreaterThan(3000)
  for (const [id, [art, , stufe, halt]] of Object.entries(alt)) {
    const p = heute.get(id)!
    expect([id, p.art, p.stufe, p.halt ?? null]).toEqual([id, art, stufe, halt ?? null])
  }
})

test('Eine Antwort von damals zählt, solange der Text derselbe ist', () => {
  for (const p of pruefStuecke) {
    const a = alt[p.id]
    if (a && a[1] === p.hil) expect(beantwortet(p, { ...antwort(p, 'falsch', 'x'), hil: a[1] })).toBe(true)
  }
  // Der Umbau hat keinen einzigen Text verändert
  if (process.env.UMBAU) expect(pruefStuecke.filter((p) => alt[p.id] && alt[p.id][1] !== p.hil).map((p) => p.id)).toEqual([])
})
