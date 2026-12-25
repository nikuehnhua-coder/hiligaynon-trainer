import { describe, expect, it } from 'vitest'
import { faelltWeg, schleppt, startStufe, stockt, werten } from '../src/strasse/neu/zaeh'

const n = (ms: number, wie: number) => Array.from({ length: wie }, () => ms)

describe('Anpassung an schwache Geräte', () => {
  it('flüssig und Stromsparmodus zählen nicht als zäh, dauernde Hänger schon', () => {
    expect(stockt(n(16.7, 40))).toBe(false)
    expect(stockt(n(33.3, 20))).toBe(false)
    expect(stockt([...n(17, 38), 90, 70])).toBe(false) // zwei Aussetzer
    expect(stockt([...n(33, 12), ...n(60, 8)])).toBe(true)
    expect(schleppt(n(62, 160))).toBe(false)
    expect(schleppt([...n(62, 100), ...n(180, 60)])).toBe(true)
  })
  it('erst nach mehreren zähen Abschnitten geht es eine Stufe hinunter', () => {
    let [z, runter] = werten(0, true)
    ;[z, runter] = werten(z, false)
    ;[z, runter] = werten(z, true)
    ;[z, runter] = werten(z, true)
    expect(runter).toBe(false)
    ;[z, runter] = werten(z, true)
    expect([z, runter]).toEqual([0, true])
  })
  it('gilt den ganzen Lerntag und versucht es am nächsten eine Stufe höher', () => {
    expect(startStufe(null, '2026-12-26')).toBe(0)
    expect(startStufe({ tag: '2026-12-26', stufe: 2 }, '2026-12-26')).toBe(2)
    expect(startStufe({ tag: '2026-12-25', stufe: 2 }, '2026-12-26')).toBe(1)
  })
  it('zuerst fallen nur Kleinigkeiten weg, die Leute im Stau nie', () => {
    expect(faelltWeg('neu-glitzern', 0)).toBe(false)
    expect(faelltWeg('neu-glitzern', 1)).toBe(true)
    expect(faelltWeg('boot-hub', 2)).toBe(false)
    expect(faelltWeg('boot-hub', 3)).toBe(true)
    expect(faelltWeg('st-winkt-lang', 3)).toBe(false)
  })
})
