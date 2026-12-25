import { describe, expect, it } from 'vitest'
import { abstuerzeZaehlen, ortGilt } from '../src/neustart'
import { lerntag } from '../src/lerntag'

const MIN = 60_000
const mittag = new Date(2026, 11, 26, 12).getTime()
const notiz = (zeit: number) => ({ tag: lerntag(zeit), zeit })

describe('Nach einem Neustart weitermachen', () => {
  it('neu geladen: am selben Lerntag wieder dort, am nächsten beim Jeepney', () => {
    expect(ortGilt(notiz(mittag), mittag + 5 * 60 * MIN, true)).toBe(true)
    expect(ortGilt(notiz(mittag), mittag + 14 * 60 * MIN, true)).toBe(true) // 2 Uhr nachts: noch derselbe Lerntag
    expect(ortGilt(notiz(mittag), mittag + 17 * 60 * MIN, true)).toBe(false)
    expect(ortGilt(null, mittag, true)).toBe(false)
  })
  it('neu geöffnet: nur kurz danach', () => {
    expect(ortGilt(notiz(mittag), mittag + 10 * MIN, false)).toBe(true)
    expect(ortGilt(notiz(mittag), mittag + 45 * MIN, false)).toBe(false)
  })
  it('zwei Abstürze zählen nur kurz hintereinander', () => {
    const eins = abstuerzeZaehlen([], true, mittag)
    expect(eins).toEqual([mittag])
    expect(abstuerzeZaehlen(eins, true, mittag + MIN)).toHaveLength(2)
    expect(abstuerzeZaehlen(eins, true, mittag + 20 * MIN)).toHaveLength(1)
    expect(abstuerzeZaehlen([mittag - MIN, mittag], false, mittag + 10 * MIN)).toHaveLength(0)
  })
})
