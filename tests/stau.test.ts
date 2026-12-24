import { describe, expect, it } from 'vitest'
import { lerntag } from '../src/lerntag'
import { aufstellen, HOCH } from '../src/strasse/stau/anordnung'
import { abfahrt, berechneStau, HOECHSTENS, kamerafahrtFaellig, launeVon, reihenfolge, stufeVon, TAG, type Ereignis } from '../src/strasse/stau/logik'
import { breitePx, HOEHE_PX, platzFuer } from '../src/strasse/stau/blasen'
import { SPRUECHE, spruchFuer } from '../src/strasse/stau/sprueche'
import { alleSaetze } from '../src/saetze'
import { alleWoerter, wortNachId } from '../src/vokabeln'

const T0 = Date.UTC(2026, 10, 2, 9)
const e = (tage: number, art: Ereignis['art'] = 'lektion'): Ereignis => ({ zeit: T0 + tage * TAG, art, tag: lerntag(T0 + tage * TAG, 'Europe/Berlin') })
const bei = (tage: number, l: Ereignis[] = [e(0, 'halt')]) => berechneStau(l, T0 + tage * TAG)

describe('Stau: Länge', () => {
  it('folgt den Stufen aus dem Auftrag', () => {
    expect(bei(0).wagen).toHaveLength(0)
    expect(bei(0.2).wagen).toHaveLength(1)
    expect(['hahn', 'lola']).toContain(bei(0.2).wagen[0].rolle)
    expect(bei(1.2).wagen).toHaveLength(3)
    expect(bei(2.9).wagen).toHaveLength(6)
    expect(bei(5).wagen.length).toBeGreaterThan(7)
    expect(bei(14).wagen).toHaveLength(HOECHSTENS)
    expect(bei(60).wagen).toHaveLength(HOECHSTENS)
  })
  it('wächst nur hinten: Wer da ist, bleibt an seinem Platz', () => {
    let vor: string[] = []
    for (let t = 0; t < 16; t += 0.13) {
      const jetzt = bei(t).wagen.map((w) => w.id + w.rolle)
      expect(jetzt.slice(0, vor.length)).toEqual(vor)
      vor = jetzt
    }
  })
  it('ohne Lektion gibt es keinen Stau', () => expect(berechneStau([e(0, 'wiederholung')], T0 + 9 * TAG).wagen).toHaveLength(0))
  it('hängt nur von den Ereignissen ab, nicht von ihrer Reihenfolge', () => {
    const l = [e(0, 'halt'), e(3), e(4, 'wiederholung'), e(6)]
    expect(bei(9, l)).toEqual(bei(9, [...l].reverse()))
  })
})

describe('Stau: Lektionen und Wiederholungen', () => {
  it('eine Lektion lässt vorn einige fahren, der Rest bleibt derselbe', () => {
    const vor = bei(6, [e(0, 'halt')]).wagen
    const nach = berechneStau([e(0, 'halt'), e(6)], T0 + 6 * TAG + 1000).wagen
    expect(nach.map((w) => w.id)).toEqual(vor.slice(abfahrt(vor.length)).map((w) => w.id))
    expect(nach.length).toBeGreaterThan(0)
  })
  it('tägliches Lernen hält die Straße frei', () => {
    const l = Array.from({ length: 10 }, (_, i) => e(i))
    for (let t = 0; t < 10; t++) expect(berechneStau(l, T0 + t * TAG + 1000).wagen).toHaveLength(0)
  })
  it('ein geschaffter Stopp räumt alles, der nächste Stau ist anders', () => {
    expect(bei(9.001, [e(0, 'halt'), e(9, 'halt')]).wagen).toHaveLength(0)
    expect(bei(20, [e(0, 'halt'), e(9, 'halt')]).seed).not.toBe(bei(9).seed)
  })
  it('an einem Tag mit Wiederholung wächst nichts und verschwindet nichts', () => {
    const l = [e(0, 'halt'), e(4, 'wiederholung'), e(4.1, 'wiederholung')]
    const vor = bei(4, l)
    expect(bei(4.95, l).wagen.map((w) => w.id)).toEqual(vor.wagen.map((w) => w.id))
    expect(bei(4.95, l).tage).toBeCloseTo(vor.tage)
    expect(bei(7, l).tage).toBeCloseTo(6)
  })
  it('jeden Tag wiederholen: der Stau bleibt stehen', () => {
    const l = [e(0, 'halt'), ...Array.from({ length: 12 }, (_, i) => e(2 + i, 'wiederholung'))]
    expect(bei(13.9, l).tage).toBeCloseTo(2)
  })
})

describe('Stau: Reihenfolge und Laune', () => {
  it('jede Rolle höchstens einmal, außer Motorradpaar', () => {
    for (let s = 1; s < 400; s++) {
      const l = reihenfolge(s * 7919)
      expect(l).toHaveLength(HOECHSTENS)
      expect(new Set(l.filter((r) => r !== 'paar')).size).toBe(l.filter((r) => r !== 'paar').length)
      const w = l.indexOf('waesche')
      if (w >= 0 && w < l.length - 1) expect(l[w + 1]).toBe('wasser')
      for (const r of ['hahn', 'lola', 'hochzeit', 'eis', 'team', 'rohr'] as const) expect(l.indexOf(r)).toBeLessThan(10)
    }
    expect(new Set(Array.from({ length: 40 }, (_, s) => reihenfolge(s).join())).size).toBeGreaterThan(38)
  })
  it('Laune steigt nur und nie über die allgemeine Stimmung', () => {
    for (let t = 0; t < 20; t += 0.1) expect(launeVon(t, t, t)).toBeLessThanOrEqual(stufeVon(t))
    expect(launeVon(9, 9, 9)).toBe(4)
  })
})

describe('Stau: Aufstellung', () => {
  const zebras = [-572, -1272, -1972, -2672]
  const haeuschen = [-146, -846, -1546, -2246]
  it('niemand steckt ineinander, Zebrastreifen und Wartehäuschen bleiben frei', () => {
    for (let s = 1; s < 300; s++) for (const t of [1.2, 3, 7.3, 14]) {
      const stau = berechneStau([{ ...e(0, 'halt'), zeit: T0 + s * 1000 }], T0 + s * 1000 + t * TAG)
      const { plaetze } = aufstellen(stau, { halt: 0, zebras, haeuschen })
      plaetze.forEach((p, i) => {
        const [a, b] = [p.x + p.l, p.x + p.r]
        if (i) { const v = plaetze[i - 1]; expect(b).toBeLessThanOrEqual(v.x + v.l + (v.rolle === 'waesche' ? 7.01 : -12)) } else expect(b).toBeLessThan(-70)
        for (const z of zebras) expect(a >= z + 18.9 || b <= z - 18.9).toBe(true)
        if (p.h > HOCH) for (const z of haeuschen) expect(a >= z + 36.9 || b <= z - 36.9).toBe(true)
      })
    }
  })
})

describe('Kamerafahrt beim Öffnen', () => {
  const basis = { an: true, laenge: 900, platz: 138, wagen: 8, heute: '2026-11-08', ereignisse: [e(0, 'halt')] }
  it('nur einmal am Lerntag, nur bei langem Stau, nicht nach dem Lernen', () => {
    expect(kamerafahrtFaellig(basis)).toBe(true)
    expect(kamerafahrtFaellig({ ...basis, an: false })).toBe(false)
    expect(kamerafahrtFaellig({ ...basis, zuletztGezeigt: '2026-11-08' })).toBe(false)
    expect(kamerafahrtFaellig({ ...basis, zuletztGezeigt: '2026-11-07' })).toBe(true)
    expect(kamerafahrtFaellig({ ...basis, wagen: 3 })).toBe(false)
    expect(kamerafahrtFaellig({ ...basis, platz: 1200 })).toBe(false)
    expect(kamerafahrtFaellig({ ...basis, ereignisse: [...basis.ereignisse, { ...e(6), tag: '2026-11-08' }] })).toBe(false)
  })
})

describe('Stau: Sprüche', () => {
  it('haben Übersetzung, Quelle, Vertrauen, Stufe und Derbheit', () => {
    expect(new Set(SPRUECHE.map((s) => s.id)).size).toBe(SPRUECHE.length)
    for (const s of SPRUECHE) {
      expect(s.hil && s.de && s.en && s.quelle, s.id).toBeTruthy()
      expect(['hoch', 'mittel', 'niedrig', 'ungeprueft']).toContain(s.vertrauen)
      expect(s.derbheit).toBeGreaterThanOrEqual(0)
      expect(s.derbheit).toBeLessThanOrEqual(3)
      expect(s.stufe[0]).toBeLessThanOrEqual(s.stufe[1])
      if (s.wort) expect(wortNachId.has(s.wort), `${s.id}: ${s.wort}`).toBe(true)
    }
  })
  it('kennzeichnen Tagalog und Unbelegtes', () => {
    const q = (t: RegExp) => SPRUECHE.filter((s) => t.test(s.hil))
    expect(q(/putang/i)).toHaveLength(1)
    expect(q(/putang/i)[0].sprache).toBe('tl')
    expect(q(/pisti/i)[0].vertrauen).toBe('ungeprueft')
    expect(['niedrig', 'ungeprueft']).toContain(q(/yudiputa/i)[0].vertrauen)
  })
  it('sind ohne derbe Sprüche alle harmlos', () => {
    for (let i = 0; i < 400; i++) expect(spruchFuer({ rolle: 'lola', laune: 5, derb: false, zuletzt: [] })?.derbheit ?? 0).toBeLessThanOrEqual(1)
  })
  it('kommen als Fluch nie in Wörter, Sätze oder Lektionen', () => {
    const grob = SPRUECHE.filter((s) => s.derbheit >= 2).map((s) => s.hil.toLowerCase().replace(/[!?.…]/g, '').trim())
    expect(grob.length).toBeGreaterThan(3)
    // Diese drei stehen seit Langem mit ihrer Grundbedeutung („verrückt“, „Blitz“, „Teufel“) im Wortschatz, unabhängig vom Stau
    const alt = ['buang', 'linti', 'yawa']
    const lernstoff = [...alleWoerter.map((w) => w.hil), ...alleSaetze.map((s) => s.hil)].map((t) => t.toLowerCase().replace(/[!?.…]/g, '').trim())
    for (const g of grob.filter((x) => !alt.includes(x))) expect(lernstoff, g).not.toContain(g)
  })
})

describe('Stau: Sprechblasen', () => {
  const tafel: [number, number, number, number] = [-200, -224, -46, -144]
  it('bleiben im Bild und weichen der Ortstafel aus', () => {
    for (let x = -190; x <= 190; x += 7) for (const y of [-60, -80, -120]) {
      const p = platzFuer({ x, y }, 'Masakit ang ulo ko.', 1, [-195, 195], [tafel])
      if (!p) continue
      const b = breitePx('Masakit ang ulo ko.') / 2
      expect(p.x - b).toBeGreaterThanOrEqual(-195)
      expect(p.x + b).toBeLessThanOrEqual(195)
      expect(p.x - b < tafel[2] && p.x + b > tafel[0] && p.y < tafel[3] && p.y + HOEHE_PX > tafel[1]).toBe(false)
    }
  })
})
