// „Rückgängig“ beim Wiederholen: Karten, Termine, Punkte und gemerkte Verwechslungen sind danach genau wie vorher.
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { Rating } from 'ts-fsrs'
import { belohnungsStand } from '../src/belohnung'
import { db } from '../src/db'
import { bewerten, heutePlan, lektionsWoerterSpeichern, naechsteKarte, neueKarten, zuruecknehmen } from '../src/lernen'
import { pfad } from '../src/lernpfad'
import { verwechslungMerken } from '../src/verwechslung'

const TAG = 864e5
const woerter = pfad[0].lektionen[0].woerter
const alles = async () =>
  JSON.parse(
    JSON.stringify({
      karten: await db.karten.toArray(),
      log: await db.lernlog.toArray(),
      einstellungen: await db.einstellungen.toArray(),
      stand: await belohnungsStand(),
      plan: await heutePlan('beide'),
    }),
  )

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-22T12:00:00+08:00'))
  await Promise.all(db.tables.map((t) => t.clear()))
  await lektionsWoerterSpeichern(woerter.slice(0, 4), new Map([[woerter[1].id, 1]]))
  vi.setSystemTime(Date.now() + 10 * TAG)
})
afterEach(() => vi.useRealTimers())

test.each([Rating.Good, Rating.Again] as const)('jede Karte der Sitzung, Bewertung %i', async (b) => {
  for (let i = 0; i < 4; i++) {
    const vorher = await alles()
    const k = (await naechsteKarte('beide'))!
    vi.setSystemTime(Date.now() + 5000)
    const a = await bewerten(k, b, { dauer: 4000, zweite: true })
    expect(await db.lernlog.count()).toBe(vorher.log.length + 1)
    expect((await belohnungsStand()).xpHeute).toBe(vorher.stand.xpHeute + 1)
    expect(await zuruecknehmen(a)).toBe(true)
    expect(await alles()).toEqual(vorher)
    // Danach noch einmal geantwortet: genau eine Antwort mehr
    vi.setSystemTime(Date.now() + 5000)
    await bewerten(k, Rating.Good, { zweite: true })
    expect(await db.lernlog.count()).toBe(vorher.log.length + 1)
  }
  // Übrig ist nur das Wort mit Fehler in der Lektion: Es kommt am ersten Tag zweimal
  expect((await heutePlan('beide')).dran.map((k) => k.wortId)).toEqual([woerter[1].id])
})

test('neues Wort: beide Karten verschwinden wieder; Verwechslung wird gestrichen', async () => {
  const vorher = await alles()
  const [neu] = await neueKarten(woerter.slice(4), 'beide')
  const eintrag = await verwechslungMerken(woerter[0].id, woerter[1].id)
  expect(eintrag).toBeTruthy()
  const a = await bewerten(neu, Rating.Again, { zweite: true })
  expect(await db.karten.count()).toBe(vorher.karten.length + 2)
  expect(await zuruecknehmen(a, eintrag)).toBe(true)
  expect(await alles()).toEqual(vorher)
})

test('hat ein anderes Gerät die Karte inzwischen geändert, bleibt alles stehen', async () => {
  const k = (await naechsteKarte('beide'))!
  const a = await bewerten(k, Rating.Good)
  const spaeter = { ...(await db.karten.get(a.id))!, faellig: Date.now() + 99 * TAG }
  await db.karten.put(spaeter)
  const vorher = await alles()
  expect(await zuruecknehmen(a)).toBe(false)
  expect(await alles()).toEqual(vorher)
})
