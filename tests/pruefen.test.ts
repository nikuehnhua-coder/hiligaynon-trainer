import { expect, test } from 'vitest'
import { beziehung } from '../src/aehnlich'
import { auswahl, pruefe, normal } from '../src/pruefen'
import { alleWoerter, wortNachId } from '../src/vokabeln'

const wort = (id: string) => wortNachId.get(id)!

test('Tippen ist tolerant: Akzente, Groß/klein, Bindestrich, Satzzeichen', () => {
  for (const e of ['kan-on', 'KANON', 'kán-on', ' kan on. ']) expect(pruefe(e, wort('kan-on'), 'de-hil').ergebnis).toBe('richtig')
  expect(pruefe('reis', wort('kan-on'), 'hil-de').ergebnis).toBe('richtig')
  expect(pruefe('gekochter Reis', wort('kan-on'), 'hil-de').ergebnis).toBe('richtig')
})

test('e/i und o/u zählen als fast richtig, Unsinn und Leeres als falsch', () => {
  expect(pruefe('tobig', wort('tubig'), 'de-hil').ergebnis).toBe('fast')
  expect(pruefe('salamat', wort('tubig'), 'de-hil').ergebnis).toBe('falsch')
  expect(pruefe('  ', wort('tubig'), 'de-hil').ergebnis).toBe('falsch')
  expect(pruefe('?!', wort('tubig'), 'de-hil').ergebnis).toBe('falsch')
})

test('Ein anderes Wort aus dem Wortschatz gilt nie als kleiner Tippfehler', () => {
  const formen = new Map(alleWoerter.map((w) => [normal(w.hil), w])) // jede Schreibweise einmal
  const faelle: string[] = []
  for (const w of alleWoerter)
    for (const [f, anderes] of formen) {
      if (Math.abs(f.length - normal(w.hil).length) > 2 || f === normal(w.hil)) continue
      const p = pruefe(anderes.hil, w, 'de-hil')
      if (p.ergebnis === 'fast' && p.grund?.includes('Tippfehler')) faelle.push(`${w.hil}←${anderes.hil}`)
    }
  expect(faelle).toEqual([])
})

test('Jede Lösung wird akzeptiert, jede Auswahl hat vier verschiedene Antworten mit genau einer richtigen', () => {
  for (const w of alleWoerter)
    for (const r of ['de-hil', 'hil-de'] as const) {
      expect(pruefe(r === 'de-hil' ? w.hil : w.de, w, r).ergebnis, `${w.id} ${r}`).toBe('richtig')
      const o = auswahl(w, r, alleWoerter)
      expect(new Set(o.map((x) => x.text.toLowerCase())).size, `${w.id} ${r}`).toBe(4)
      expect(o.filter((x) => x.id === w.id)).toHaveLength(1)
    }
})

test('gusto und luyag gelten beide, stehen aber nie zusammen zur Auswahl', () => {
  for (const [a, b] of [['gusto', 'luyag'], ['luyag', 'gusto']]) {
    const p = pruefe(a, wort(b), 'de-hil')
    expect(p.ergebnis).toBe('richtig')
    expect(p.grund).toContain(b)
  }
  for (const w of alleWoerter)
    for (const x of auswahl(w, 'de-hil', alleWoerter)) if (x.id !== w.id) expect(beziehung(w.id, x.id), `${w.id}/${x.id}`).toBeFalsy()
})
