import { describe, expect, it } from 'vitest'
import halte from '../data/pfad/halte.json'
import { bauePfad } from '../src/pfadbau'
import { mitNachgereichten, pfad } from '../src/lernpfad'
import { beziehung, getrennteGruppen } from '../src/aehnlich'
import { normal } from '../src/pruefen'
import { alleSaetze, bausteine, luecke, lueckenErsatz, lueckenOptionen, satzPlan, werteSatz } from '../src/saetze'
import { kern, pruefeSatz, zerlege } from '../src/satzlogik'
import { wortNachId } from '../src/vokabeln'

const satz = { hil: 'Manok ang gusto ko.', auch: ['Gusto ko sang manok.'] }

describe('ganze Sätze prüfen', () => {
  it('ist tolerant bei Akzenten, Groß/klein, Satzzeichen und e/i, o/u', () => {
    for (const e of ['manok ang gusto ko', 'MANÓK ang gosto ko!', 'manuk ang gusto ku', 'gusto ko sang manok'])
      expect(pruefeSatz(e, satz).ergebnis).toBe('richtig')
    expect(pruefeSatz('kan on ini', { hil: 'Kan-on ini.' }).ergebnis).toBe('richtig')
  })
  it('zeigt, welche Wörter falsch sind, fehlen oder zu viel sind', () => {
    const arten = (e: string) => pruefeSatz(e, satz).teile.map((t) => t.art)
    expect(arten('isda ang gusto ko man')).toEqual(['falsch', 'ok', 'ok', 'ok', 'zuviel'])
    expect(arten('manok gusto ko')).toEqual(['ok', 'fehlt', 'ok', 'ok'])
    expect(pruefeSatz('manok gusto ko', satz).ergebnis).toBe('falsch')
  })
  it('kleiner Tippfehler ist fast richtig – ein anderes echtes Wort nicht', () => {
    expect(pruefeSatz('manik ang gusto ko', satz).ergebnis).toBe('fast')
    expect(pruefeSatz('wala ini', { hil: 'Walo ini.' }, (k) => k === 'wala').ergebnis).toBe('falsch')
  })
  it('kurze und lange Formen gelten beide', () => {
    expect(pruefeSatz('gusto nakon sang manok', satz).ergebnis).toBe('richtig')
  })
})

describe('Lernpfad', () => {
  it('Lektionen haben höchstens 11 Wörter (10 und ein verschobenes ähnliches Wort), kein Wort fehlt oder kommt doppelt', () => {
    const ids = pfad.flatMap((e) => e.lektionen.flatMap((l) => l.woerter.map((w) => w.id)))
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.length).toBe(wortNachId.size)
    for (const e of pfad) for (const l of e.lektionen) expect(l.woerter.length).toBeLessThanOrEqual(11)
  })
  it('ähnliche Wörter kommen nicht in derselben Lektion neu, außer am Ende eines Halts', () => {
    for (const e of pfad)
      for (const l of e.lektionen.slice(0, -1)) {
        const ids = new Set(l.woerter.map((w) => w.id))
        for (const g of getrennteGruppen) expect(g.filter((id) => ids.has(id)).length, g.join('/')).toBeLessThan(2)
      }
    const lektionMit = (id: string) => pfad.flatMap((e) => e.lektionen).findIndex((l) => l.woerter.some((w) => w.id === id))
    expect(lektionMit('luyag')).toBeGreaterThan(lektionMit('gusto'))
  })
  it('neue Wörter verschieben keinen bestehenden Halt', () => {
    const alt = [...wortNachId.values()].filter((w) => halte.some((h) => h.woerter.includes(w.id)))
    const neu = Array.from({ length: 70 }, (_, i) => ({ id: `x${i}`, stufe: 1, thema: 'Zeit' }))
    const vorher = bauePfad(alt, [], halte)
    const nachher = bauePfad([...neu, ...alt], [], halte).filter((h) => halte.some((x) => x.id === h.id))
    expect(nachher.map((h) => h.id)).toEqual(vorher.map((h) => h.id))
    for (const [i, h] of vorher.entries())
      expect(nachher[i].lektionen.slice(0, h.lektionen.length).map((l) => l.map((w) => w.id))).toEqual(
        h.lektionen.map((l) => l.map((w) => w.id)),
      )
  })
  it('nachgereichte Grammatik sperrt niemanden, der schon weiter ist', () => {
    const weiter = new Set(halte.find((h) => h.id === '1-Essen-1')!.woerter)
    expect(mitNachgereichten(new Set(), weiter).has('g2b-gusto')).toBe(true)
    expect(mitNachgereichten(new Set(), new Set()).has('g2b-gusto')).toBe(false)
  })
})

describe('Sätze in Lektionen', () => {
  const alleG = new Set(pfad.flatMap((e) => (e.grammatik ? [e.grammatik.id] : [])))
  it('nutzt nur bekannte Wörter und abgeschlossene Grammatik', () => {
    const gelernt = new Set<string>()
    const g = new Set<string>()
    for (const e of pfad) {
      if (e.grammatik) g.add(e.grammatik.id)
      for (const l of e.lektionen) {
        const plan = satzPlan(l, gelernt, g, new Map())
        l.woerter.forEach((w) => gelernt.add(w.id))
        for (const s of [...plan.luecken.map((x) => x.satz), ...plan.ganze]) {
          expect(s.woerter.every((w) => gelernt.has(w))).toBe(true)
          expect(s.grammatik.every((x) => g.has(x))).toBe(true)
        }
        for (const x of plan.luecken) expect(l.woerter).toContain(x.wort)
      }
    }
  })
  it('jede Lücke hat vier verschiedene Antworten, genau eine ist richtig', () => {
    const alle = new Set(wortNachId.keys())
    for (const s of alleSaetze)
      for (const id of s.woerter) {
        const w = wortNachId.get(id)!
        const l = luecke(s, w)
        if (!l) continue
        expect(kern(l.vor + l.loesung + l.nach)).toBe(kern(s.hil))
        const o = lueckenOptionen(s, w, alle)
        expect(new Set(o.map(kern)).size).toBe(4)
        expect(o).toContain(l.loesung)
      }
  })
  it('ein ähnliches Wort zählt im Satz und in der Lücke als richtig, mit Hinweis', () => {
    const s = alleSaetze.find((x) => x.id === 's1-ano-ang-luyag-mo')!
    expect(werteSatz('ano ang luyag mo', s)).toMatchObject({ ergebnis: 'richtig' })
    expect(werteSatz('ano ang luyag mo', s).grund).toBeUndefined()
    const p = werteSatz('Ano ang gusto mo?', s)
    expect(p.ergebnis).toBe('richtig')
    expect(p.grund).toContain('luyag')
    expect(lueckenErsatz(s, wortNachId.get('luyag')!).map((e) => e.text)).toContain('gusto')
    expect(werteSatz('ano ang isda mo', s).ergebnis).toBe('falsch')
  })
  it('unter den Antworten steht nie ein zweites Wort, das auch passt', () => {
    const alle = new Set(wortNachId.keys())
    const nachForm = Map.groupBy(wortNachId.values(), (w) => normal(w.hil))
    for (const s of alleSaetze)
      for (const id of s.woerter) {
        const w = wortNachId.get(id)!
        const l = luecke(s, w)
        if (!l) continue
        const auch = new Set(lueckenErsatz(s, w).map((e) => normal(e.text)))
        for (const o of lueckenOptionen(s, w, alle)) {
          if (o === l.loesung) continue
          expect(auch.has(normal(o)), `${s.hil}: ${o}`).toBe(false)
          for (const x of nachForm.get(normal(o)) ?? []) expect(beziehung(x.id, id), `${s.hil}: ${o}`).toBeFalsy()
        }
      }
  })
  it('aus den Bausteinen lässt sich der Satz legen', () => {
    const alle = new Set(wortNachId.keys())
    for (const s of alleSaetze) {
      const steine = bausteine(s, alle, alleG).map(kern)
      for (const t of zerlege(s.hil)) {
        const i = steine.indexOf(kern(t.text))
        expect(i).toBeGreaterThanOrEqual(0)
        steine.splice(i, 1)
      }
    }
  })
})
