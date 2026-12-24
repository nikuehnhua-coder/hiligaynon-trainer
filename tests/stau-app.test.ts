// Der Stau in der App: Welche Einträge des Lernstands er wie versteht, und dass er nie etwas daran ändert.
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { backupLaden } from '../src/backup'
import { lektionEintragen } from '../src/belohnung'
import { db } from '../src/db'
import { lektionsWoerterSpeichern } from '../src/lernen'
import { pfad } from '../src/lernpfad'
import { stauDaten } from '../src/strasse/stau/ereignisse'
import { berechneStau } from '../src/strasse/stau/logik'
// @ts-expect-error Hilfsskript ohne Typen, auch für die Browser-Abläufe
import { lernstand } from './daten/lesen.mjs'

const TAG = 864e5
const JETZT = Date.parse('2026-12-25T14:00:00+08:00')
const alles = async () => JSON.stringify(await Promise.all([db.karten.toArray(), db.lernlog.toArray(), db.lektionslog.toArray(), db.einstellungen.toArray()]))
const stau = async () => berechneStau((await stauDaten()).ereignisse, Date.now())

beforeEach(async () => {
  process.env.TZ = 'Asia/Taipei'
  vi.useFakeTimers({ toFake: ['Date'], now: JETZT })
  await Promise.all([db.karten.clear(), db.lernlog.clear(), db.lektionslog.clear(), db.einstellungen.clear()])
})
afterEach(() => void vi.useRealTimers())

test('ohne Pause, nach fünf Tagen und nach drei Wochen: Der Stau wächst, der Lernstand bleibt gleich', async () => {
  const laengen: number[] = []
  for (const pause of [0, 5, 21]) {
    await Promise.all([db.karten.clear(), db.lernlog.clear(), db.lektionslog.clear()])
    await backupLaden(new File([JSON.stringify(lernstand(-pause))], 'x.json'))
    const vorher = await alles()
    laengen.push((await stau()).wagen.length)
    expect(await alles()).toBe(vorher)
  }
  expect(laengen[0]).toBeLessThan(laengen[1])
  expect(laengen[1]).toBeLessThan(laengen[2])
})

test('erste Lektion, geschaffter Stopp, nur wiederholt', async () => {
  expect((await stau()).wagen).toHaveLength(0)
  const halt = pfad[0]
  const lernen = async (nr: number) => {
    await lektionsWoerterSpeichern(halt.lektionen[nr].woerter, new Map())
    vi.setSystemTime(Date.now() + 40)
    await lektionEintragen({ lektionId: halt.lektionen[nr].id, xp: 10, fehler: 1, aufgaben: 5, neueWoerter: 5 })
  }
  for (let i = 0; i < halt.lektionen.length; i++) await lernen(i)
  const arten = (await stauDaten()).ereignisse.map((e) => e.art)
  expect(arten).toEqual([...halt.lektionen.slice(1).map(() => 'lektion'), 'halt'])
  // Wer eine alte Lektion wiederholt, schafft den Stopp nicht noch einmal
  vi.setSystemTime(Date.now() + 5 * TAG)
  const lang = (await stau()).wagen.length
  await lektionEintragen({ lektionId: halt.lektionen[0].id, xp: 10, fehler: 0, aufgaben: 5, neueWoerter: 0 })
  expect((await stauDaten()).ereignisse.at(-1)?.art).toBe('lektion')
  const rest = (await stau()).wagen.length
  expect(rest).toBeGreaterThan(0)
  expect(rest).toBeLessThan(lang)
})
