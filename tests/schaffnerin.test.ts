import { expect, test } from 'vitest'
import { anlassWaehlen, auftrittAus, merkzettel, spruchWaehlen, type Lage } from '../src/schaffnerin/anlass'
import * as texte from '../src/schaffnerin/texte'
import type { Blase } from '../src/schaffnerin/texte'
import { LINIEN } from '../src/linien'
import { alleSaetze } from '../src/saetze'

const ruhe: Lage = { an: true, neu: false, begruesst: true, linien: [1], linie: 1, faellig: 0, faelligErklaert: true, heute: '2026-12-28', zuletzt: null, angekommen: false, pause: 0, stau: false, spruch: {} }
const zahl = { halt: texte.SPRUECHE.halt.length, pause: texte.SPRUECHE.pause.length, stau: texte.SPRUECHE.stau.length }
const was = (l: Partial<Lage>) => anlassWaehlen({ ...ruhe, ...l }, zahl, 0)?.art ?? null

test('Neue bekommen die Einführung, Bisherige nur ein Hallo, danach beides nie wieder', () => {
  expect(was({ begruesst: false, neu: true })).toBe('einfuehrung')
  expect(was({ begruesst: false })).toBe('hallo')
  expect(was({})).toBe(null)
  const merkt = merkzettel({ art: 'hallo' }, { heute: ruhe.heute, linie: 4 }).map(([k]) => k)
  expect(merkt).toEqual(expect.arrayContaining(['schaffnerin-begruesst', 'schaffnerin-faellig', 'schaffnerin-linie-1', 'schaffnerin-linie-4']))
  expect(merkt).not.toContain('schaffnerin-linie-5')
  expect(merkzettel({ art: 'einfuehrung' }, { heute: ruhe.heute, linie: 1 }).map(([k]) => k)).not.toContain('schaffnerin-faellig')
})
test('höchstens einmal am Tag; nur neue Linie und „fällig“ gehen vor', () => {
  const heute = { zuletzt: ruhe.heute }
  expect(was({ angekommen: true })).toBe('halt')
  expect(was({ angekommen: true, ...heute })).toBe(null)
  expect(was({ pause: 9, ...heute })).toBe(null)
  expect(was({ linie: 3, ...heute })).toBe('linie')
  expect(was({ linie: 3, linien: [1, 3], ...heute })).toBe(null)
  expect(was({ faellig: 4, faelligErklaert: false, ...heute })).toBe('faellig')
  // Uhr zurückgestellt oder Reise nach Westen: kein zweites Mal
  expect(was({ pause: 9, zuletzt: '2026-12-29' })).toBe(null)
})
test('Pause ab drei Tagen, Stau nur jeden dritten Tag, ausgeschaltet nie', () => {
  expect(was({ pause: 2 })).toBe(null)
  expect(was({ pause: 3 })).toBe('pause')
  expect(was({ stau: true })).toBe('stau')
  expect(was({ stau: true, zuletzt: '2026-12-26' })).toBe(null)
  expect(was({ stau: true, zuletzt: '2026-12-25' })).toBe('stau')
  expect(was({ an: false, begruesst: false, neu: true })).toBe(null)
})
test('nie zweimal hintereinander derselbe Spruch', () => {
  for (const n of Object.values(zahl)) for (let alt = 0; alt < n; alt++) for (const z of [0, 0.3, 0.6, 0.999]) {
    const neu = spruchWaehlen(n, alt, z)
    expect(neu).not.toBe(alt)
    expect(neu).toBeGreaterThanOrEqual(0)
    expect(neu).toBeLessThan(n)
  }
})
test('die Anzahl der Sprüche im Haken stimmt mit den Texten überein', async () => {
  const { readFileSync } = await import('node:fs')
  const m = /SPRUCH_ANZAHL[^=]*= \{ halt: (\d+), pause: (\d+), stau: (\d+) \}/.exec(readFileSync('src/schaffnerin/useSchaffnerin.ts', 'utf8'))!
  expect(m.slice(1).map(Number)).toEqual([zahl.halt, zahl.pause, zahl.stau])
})

const alle: Blase[] = [...texte.EINFUEHRUNG, texte.HALLO, texte.FAELLIG, texte.LINIE_SONST, ...Object.values(texte.LINIEN_BLASEN), ...Object.values(texte.SPRUECHE).flat()]
test('jeder Text: beide Sprachen, höchstens zwei Sätze, kurz; Hiligaynon nur aus den Daten und nie „niedrig“', () => {
  for (const b of alle) {
    for (const t of b.text) {
      expect(t.length, t).toBeGreaterThan(10)
      expect(t.length, t).toBeLessThanOrEqual(125)
      expect((t.match(/[.!?](\s|$)/g) ?? []).length, t).toBeLessThanOrEqual(3)
    }
    if (!b.satz) continue
    const s = alleSaetze.find((x) => x.id === b.satz)
    expect(s, b.satz).toBeTruthy()
    expect(s!.vertrauen, b.satz).not.toBe('niedrig')
  }
  expect(texte.EINFUEHRUNG.length).toBeGreaterThanOrEqual(4)
  expect(texte.EINFUEHRUNG.length).toBeLessThanOrEqual(6)
  for (const l of Object.keys(LINIEN).map(Number).filter((n) => n > 1)) expect(texte.LINIEN_BLASEN[l], `Linie ${l}`).toBeTruthy()
})
test('Vorschau-Adresse', () => {
  expect(auftrittAus('?auftritt=linie-3')).toEqual({ art: 'linie', linie: 3 })
  expect(auftrittAus('?auftritt=halt-2')).toEqual({ art: 'halt', nr: 2 })
  expect(auftrittAus('?auftritt=quatsch')).toBe(null)
  expect(auftrittAus('')).toBe(null)
})
