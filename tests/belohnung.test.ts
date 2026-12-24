import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { db } from '../src/db'
import { belohnungsStand, lektionEintragen } from '../src/belohnung'

const eintrag = { xp: 10, fehler: 1, aufgaben: 10, neueWoerter: 3 }
const am = (iso: string, zone: string) => {
  process.env.TZ = zone
  vi.setSystemTime(new Date(iso))
}
const lektion = (id: string) => lektionEintragen({ lektionId: id, ...eintrag })

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  await Promise.all(db.tables.map((t) => t.clear()))
})
afterEach(() => vi.useRealTimers())

test('Serie zählt Tage in Folge; heute noch nichts gemacht bricht sie nicht', async () => {
  for (const d of ['2026-12-18', '2026-12-19', '2026-12-20']) {
    am(`${d}T10:00:00+08:00`, 'Asia/Taipei')
    await lektion(d)
  }
  am('2026-12-21T09:00:00+08:00', 'Asia/Taipei')
  expect(await belohnungsStand()).toMatchObject({ serie: 3, heuteAktiv: false, xpHeute: 0 })
  am('2026-12-22T09:00:00+08:00', 'Asia/Taipei') // Montag verpasst: der Pausentag der Woche
  expect(await belohnungsStand()).toMatchObject({ serie: 3, pausen: ['2026-12-21'] })
  am('2026-12-23T09:00:00+08:00', 'Asia/Taipei')
  expect((await belohnungsStand()).serie).toBe(0)
})

test('Lerntag endet um 4 Uhr, nicht um Mitternacht', async () => {
  am('2026-12-20T23:50:00+08:00', 'Asia/Taipei')
  await lektion('a')
  am('2026-12-21T00:20:00+08:00', 'Asia/Taipei')
  await lektion('b')
  expect(await belohnungsStand()).toMatchObject({ serie: 1, xpHeute: 20 })
  am('2026-12-21T04:01:00+08:00', 'Asia/Taipei')
  expect(await belohnungsStand()).toMatchObject({ serie: 1, xpHeute: 0 })
})

test('Taiwan → Deutschland: Serie und Tage bleiben, nichts zählt doppelt', async () => {
  // morgens um 9 in Taipeh ist in Berlin 2 Uhr nachts, also noch der Lerntag davor
  for (const d of ['2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21']) {
    am(`${d}T09:00:00+08:00`, 'Asia/Taipei')
    await lektion(d)
  }
  am('2026-12-22T18:00:00+01:00', 'Europe/Berlin')
  expect(await belohnungsStand()).toMatchObject({ serie: 4, xpHeute: 0, heuteAktiv: false })
  await lektion('berlin')
  const s = await belohnungsStand()
  expect(s).toMatchObject({ serie: 5, xpHeute: 10, xpGesamt: 50 })
  expect(s.woche.map((t) => t.xp)).toEqual([0, 0, 10, 10, 10, 10, 10])
})

test('Lektion am frühen Morgen in Taiwan, Landung in Deutschland noch am Vortag', async () => {
  am('2026-12-22T10:00:00+08:00', 'Asia/Taipei')
  await lektion('gestern')
  am('2026-12-23T04:30:00+08:00', 'Asia/Taipei')
  await lektion('frueh')
  const vorher = await belohnungsStand()
  am('2026-12-22T22:00:00+01:00', 'Europe/Berlin')
  expect(await belohnungsStand()).toMatchObject({ serie: vorher.serie, xpHeute: 10 })
  await lektion('nach-landung')
  expect(await belohnungsStand()).toMatchObject({ serie: 2, xpHeute: 20 })
  am('2026-12-23T12:00:00+01:00', 'Europe/Berlin')
  expect(await belohnungsStand()).toMatchObject({ serie: 2, xpHeute: 20 })
})

test('Zeitumstellung: Serie läuft am 25-Stunden-Tag weiter', async () => {
  for (const [d, o] of [['2026-10-24', '+02:00'], ['2026-10-25', '+01:00']]) {
    am(`${d}T12:00:00${o}`, 'Europe/Berlin')
    await lektion(d)
  }
  am('2026-10-26T12:00:00+01:00', 'Europe/Berlin')
  expect((await belohnungsStand()).serie).toBe(2)
})
