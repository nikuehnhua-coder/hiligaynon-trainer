import { describe, expect, it } from 'vitest'
import { lerntag } from '../src/lerntag'
import { aufstellen, HOCH, JEEP_HECK, leererAsphalt } from '../src/strasse/stau/anordnung'
import { abfahrt, berechneStau, HOECHSTENS, kamerafahrtFaellig, launeVon, reihenfolge, stufeVon, TAG, type Ereignis } from '../src/strasse/stau/logik'
import { ROLLEN } from '../src/strasse/stau/rollen'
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
    expect(ROLLEN[bei(0.2).wagen[0].rolle].h).toBeLessThanOrEqual(HOCH)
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

describe('Stau: Anfang', () => {
  it('beginnt nicht immer gleich, aber immer niedrig', () => {
    const erste = new Set(Array.from({ length: 200 }, (_, s) => reihenfolge(s)[0]))
    expect(erste.size).toBeGreaterThan(5)
    for (const r of erste) expect(ROLLEN[r].h, r).toBeLessThanOrEqual(HOCH)
  })
  it('keine Rolle ist zweimal im Bild', () => { for (let s = 0; s < 300; s++) { const l = reihenfolge(s); l.forEach((r, i) => { const n = l.indexOf(r, i + 1); if (n >= 0) expect(n - i, l.join()).toBeGreaterThan(9) }) } })
})

describe('Stau: Aufstellung', () => {
  const zebras = [-572, -1272, -1972, -2672]
  const haeuschen = [-146, -846, -1546, -2246]
  const jeder = (f: (q: ReturnType<typeof aufstellen>, t: number, stau: ReturnType<typeof berechneStau>) => void, tage = [1.2, 3, 5, 7.3, 14]) => {
    for (let s = 1; s < 300; s++) for (const t of tage) { const stau = berechneStau([{ ...e(0, 'halt'), zeit: T0 + s * 1000 }], T0 + s * 1000 + t * TAG); f(aufstellen(stau, { halt: 0, zebras, haeuschen }), t, stau) }
  }
  it('niemand steckt ineinander: Überlappen darf nur, wer deutlich versetzt steht', () => jeder(({ plaetze, fueller }) => {
    const reihe = [...plaetze.map((p) => ({ ...p, leine: p.rolle === 'waesche' })), ...fueller.filter((f) => f.lage === 'reihe').map((f) => ({ ...f, leine: false }))].sort((a, b) => b.x + b.r - a.x - a.r)
    expect(reihe[0].x + reihe[0].r).toBeLessThan(JEEP_HECK)
    reihe.slice(1).forEach((p, i) => {
      const v = reihe[i]
      const tief = p.x + p.r - (v.x + v.l)
      if (p.leine || v.leine) expect(tief).toBeLessThan(7.1)
      else if (tief > 0) { expect(tief).toBeLessThan(8); expect(Math.abs(p.dy - v.dy)).toBeGreaterThanOrEqual(3) }
    })
    // Am Rand und zwischen den Spuren steht jeder für sich und mit Abstand zur Reihe
    for (const lage of ['vorn', 'gegen'] as const) fueller.filter((f) => f.lage === lage).sort((a, b) => b.x - a.x).forEach((f, i, l) => { if (i) expect(f.x + f.r).toBeLessThanOrEqual(l[i - 1].x + l[i - 1].l) })
    for (const f of fueller) { if (f.lage === 'vorn') expect(f.dy).toBeGreaterThan(6); if (f.lage === 'hinten' || f.lage === 'gegen') expect(f.dy).toBeLessThan(-9) }
  }))
  it('langer Stau hat kaum leeren Asphalt', () => {
    const l: number[] = []
    jeder((q) => { l.push(leererAsphalt(q)) }, [5, 7.3, 14])
    expect(l.reduce((a, b) => a + b, 0) / l.length).toBeLessThan(0.05)
    expect(Math.max(...l)).toBeLessThan(0.15)
  })
  it('Wartehäuschen bleiben sichtbar, Zebrastreifen bei kurzem Stau frei, vor dem Jeepney steht niemand', () => jeder(({ plaetze, fueller, gaenger }, t) => {
    for (const p of [...plaetze, ...fueller.filter((f) => f.lage === 'reihe')]) {
      const [a, b] = [p.x + p.l, p.x + p.r]
      if (t < 3.6) for (const z of zebras) expect(a >= z + 18.9 || b <= z - 18.9).toBe(true)
      if (p.h > HOCH) for (const z of haeuschen) expect(a >= z + 36.9 || b <= z - 36.9).toBe(true)
    }
    for (const f of fueller) expect(f.x + f.r).toBeLessThan(JEEP_HECK + 6)
    if (t < 3.6) expect(gaenger).toHaveLength(0)
  }))
  it('wer da ist, bleibt samt Füllfahrzeugen dieselbe Person, solange die Stufe gleich bleibt', () => jeder(({ fueller }) => expect(new Set(fueller.map((f) => f.id)).size).toBe(fueller.length)))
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
