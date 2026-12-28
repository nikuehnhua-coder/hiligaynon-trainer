// Musik der Startseite: Wechsel im Takt, Wiedereinstieg nur dort, wohin der Überleiter führt
import { expect, test } from 'vitest'
import { liedAb, naechsterStrich, STUECKE, ZWEI_SCHLAEGE } from '../src/musikplan'
import { PLAN3 } from '../scripts/musik/kai.mjs'

test('gewechselt wird auf dem nächsten halben Takt', () => {
  expect(naechsterStrich(10, 10.3, 'lied')).toBeCloseTo(11.25)
  expect(naechsterStrich(10, 11.25, 'lied')).toBeCloseTo(11.25)
  expect(naechsterStrich(10, 11.26, 'thema')).toBeCloseTo(12.4)
  // Auch wenn das Lied mitten drin anfing und sein Nullpunkt in der Vergangenheit liegt
  expect(naechsterStrich(-50, 0.1, 'lied')).toBeCloseTo(1.25)
})
test('„Morgens am Kai“ steigt nur auf einem G wieder ein', () => {
  const takt = 2 * ZWEI_SCHLAEGE.lied
  expect(PLAN3.takte * takt).toBeCloseTo(STUECKE.lied.dauer)
  for (let s = 0; s < 230; s += 0.7) {
    const t = liedAb(s) / takt
    expect(Number.isInteger(t)).toBe(true)
    expect(PLAN3.griff(t)).toBe('G')
  }
  expect(liedAb(5)).toBe(0)
  expect(liedAb(30)).toBe(20)
  expect(liedAb(45)).toBe(60)
  expect(liedAb(105)).toBe(0)
})
