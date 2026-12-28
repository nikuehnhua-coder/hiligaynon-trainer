import { describe, expect, it } from 'vitest'
import { faelligAb } from '../src/sicherungsZeit'

const TAG = 864e5
const jetzt = 1_800_000_000_000
const lage = { jetzt, ersteLektion: jetzt - 10 * TAG, karten: 60, zuletzt: null }

describe('Erinnerung an die Sicherung', () => {
  it('kommt, wenn es etwas zu verlieren gibt', () => expect(faelligAb(lage)).toBe(true))
  it('lässt Anfänger in Ruhe', () => {
    expect(faelligAb({ ...lage, karten: 10 })).toBe(false)
    expect(faelligAb({ ...lage, ersteLektion: jetzt - TAG })).toBe(false)
    expect(faelligAb({ ...lage, ersteLektion: undefined })).toBe(false)
  })
  it('höchstens einmal im Monat', () => {
    expect(faelligAb({ ...lage, zuletzt: jetzt - 29 * TAG })).toBe(false)
    expect(faelligAb({ ...lage, zuletzt: jetzt - 30 * TAG })).toBe(true)
  })
})
