import { expect, test } from 'vitest'
import { auswerten, type Bild, bericht, takt } from '../src/messen/rechnen'

const bilder = (abstaende: number[]): Bild[] => { let t = 0; return abstaende.map((d) => [(t += d), d, d > 30 ? 'Finger' : '']) }

test('Hänger gemessen am üblichen Takt des Geräts', () => {
  const b = bilder([...Array(20).fill(8.3), 25, ...Array(20).fill(8.3), 70])
  expect(takt({ ruhig: b })).toBeCloseTo(8.3)
  expect(auswerten(b, 8.3)).toMatchObject({ haenger: 2, lang: 1, laengster: 70 })
})
test('Bericht nennt auch, was nicht gemessen wurde', () => {
  const t = bericht({ ruhig: bilder([16.7, 16.7, 16.7, 60]) }, ['Gerät: Test'])
  expect(t).toContain('Übliche Bildrate: 60')
  expect(t).toContain('60 ms nach')
  expect(t).toContain('Startanimation: nicht gemessen')
})
