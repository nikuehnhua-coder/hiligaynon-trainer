import { beforeEach, expect, test, vi, afterEach } from 'vitest'
import { Rating } from 'ts-fsrs'
import { db } from '../src/db'
import { bewerten, zaehlen, lektionsWoerterSpeichern, naechsteKarte } from '../src/lernen'
import { haltFertig, pfad, sperrendeGrammatik, alleLektionen, lektionGeschafft } from '../src/lernpfad'
import { stempelSammeln } from '../src/db'
import { backupDatei, backupLaden } from '../src/backup'
import { alteZeitzoneMerken } from '../src/lerntag'
import { belohnungsStand } from '../src/belohnung'

const TAG = 24 * 60 * 60 * 1000
const woerter = pfad[0].lektionen[0].woerter

beforeEach(async () => {
  process.env.TZ = 'Asia/Taipei'
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-22T12:00:00+08:00'))
  await Promise.all(db.tables.map((t) => t.clear()))
})
afterEach(() => vi.useRealTimers())

test('Nach einer Lektion: Karten in beiden Richtungen, erst in den nächsten Tagen fällig', async () => {
  await lektionsWoerterSpeichern(woerter, new Map([[woerter[0].id, 2]]))
  const karten = await db.karten.toArray()
  expect(karten).toHaveLength(woerter.length * 2)
  expect((await zaehlen('beide')).anzahl).toBe(0)
  const abstand = (id: string) => karten.find((k) => k.wortId === id)!.faellig - Date.now()
  expect(abstand(woerter[0].id)).toBeGreaterThan(0.5 * TAG)
  expect(abstand(woerter[1].id)).toBeLessThan(8 * TAG)
  // mit Fehlern kommt ein Wort nicht später dran als ohne
  expect(abstand(woerter[0].id)).toBeLessThanOrEqual(abstand(woerter[1].id))
})

test('Dieselbe Lektion nochmal überschreibt den Lernstand nicht', async () => {
  await lektionsWoerterSpeichern(woerter, new Map())
  const vorher = await db.karten.toArray()
  vi.setSystemTime(Date.now() + TAG)
  await lektionsWoerterSpeichern(woerter, new Map())
  expect(await db.karten.toArray()).toEqual(vorher)
})

test('Wiederholen: „Gut“ schiebt weiter weg, „Nochmal“ kommt in derselben Sitzung zurück', async () => {
  await lektionsWoerterSpeichern(woerter.slice(0, 2), new Map())
  vi.setSystemTime(Date.now() + 10 * TAG)
  expect((await zaehlen('beide')).anzahl).toBe(2) // je Wort nur eine Richtung am Tag
  const a = (await naechsteKarte('beide'))!
  await bewerten(a, Rating.Good)
  const nachher = (await db.karten.get(`${a.wort.id}|${a.richtung}`))!
  expect(nachher.faellig - Date.now()).toBeGreaterThan(5 * TAG)
  const b = (await naechsteKarte('beide', nachher.id))!
  expect(b.wort.id).not.toBe(a.wort.id) // nicht dasselbe Wort direkt andersherum
  await bewerten(b, Rating.Again)
  expect((await zaehlen('beide')).anzahl).toBe(1)
})

test('Karten zu gelöschten Wörtern stören das Wiederholen nicht', async () => {
  await lektionsWoerterSpeichern(woerter.slice(0, 1), new Map())
  const k = (await db.karten.toArray())[0]
  await db.karten.put({ ...k, id: 'gibt-es-nicht|hil-de', wortId: 'gibt-es-nicht', faellig: 0 })
  expect((await zaehlen('beide')).anzahl).toBe(0)
  expect(await naechsteKarte('beide')).toBeNull()
})

test('Grammatik-Halt sperrt alles dahinter, bis er geschafft ist', () => {
  const g = pfad.findIndex((e) => e.grammatik)
  const dahinter = pfad[g + 1]
  expect(sperrendeGrammatik(pfad[g - 1], new Set())).toBeNull()
  expect(sperrendeGrammatik(dahinter, new Set())).toBe(pfad[g])
  expect(sperrendeGrammatik(dahinter, new Set([pfad[g].grammatik!.id]))).toBeNull()
})

test('Halt ist erst fertig, wenn jedes Wort gelernt ist; Stempel bleiben für immer', async () => {
  const halt = pfad[1]
  const ids = halt.lektionen.flatMap((l) => l.woerter.map((w) => w.id))
  expect(haltFertig(halt, new Set(ids), new Set())).toBe(true)
  expect(haltFertig(halt, new Set(ids.slice(1)), new Set())).toBe(false)
  await stempelSammeln([halt.id])
  expect(await stempelSammeln([])).toContain(halt.id)
  await stempelSammeln([halt.id, 'anderer'])
  expect((await db.einstellungen.get('stempel'))!.wert).toEqual([halt.id, 'anderer'])
})

test('Pfad: jedes Wort kommt genau einmal vor, IDs sind eindeutig', () => {
  const ids = alleLektionen.flatMap((l) => l.woerter.map((w) => w.id))
  expect(new Set(ids).size).toBe(ids.length)
  expect(new Set(pfad.map((e) => e.id)).size).toBe(pfad.length)
  expect(alleLektionen.every((l) => !lektionGeschafft(l, new Set()))).toBe(true)
})

test('Sicherung: exportieren, leeren, laden stellt alles wieder her; doppelt laden zählt nicht doppelt', async () => {
  await lektionsWoerterSpeichern(woerter, new Map())
  await db.lektionslog.put({ id: 'x|1', lektionId: 'x', zeit: Date.now(), tag: '2026-12-22', xp: 15, fehler: 0, aufgaben: 9, neueWoerter: 8 })
  await stempelSammeln(['a'])
  const datei = await backupDatei()
  expect(datei.name).toBe('hiligaynon-fortschritt-2026-12-22.json')
  const vorher = await Promise.all([db.karten.toArray(), db.lernlog.toArray(), belohnungsStand()])
  await Promise.all(db.tables.map((t) => t.clear()))
  await backupLaden(datei)
  await backupLaden(datei)
  expect(await Promise.all([db.karten.toArray(), db.lernlog.toArray(), belohnungsStand()])).toEqual(vorher)
})

test('Sicherung: beschädigte Einträge werden übersprungen, fremde Dateien abgelehnt', async () => {
  const datei = (o: unknown) => new File([typeof o === 'string' ? o : JSON.stringify(o)], 'x.json')
  await expect(backupLaden(datei('kein json'))).rejects.toThrow('gültige Sicherung')
  await expect(backupLaden(datei({ app: 'anders' }))).rejects.toThrow('keine Sicherung')
  const r = await backupLaden(datei({ app: 'hiligaynon-trainer', format: 1, karten: [null, { id: 'a' }], wiederholungen: [{}], lektionen: [null] }))
  expect(r).toEqual({ kartenNeu: 0, kartenAktualisiert: 0, lektionenNeu: 0, wiederholungenNeu: 0 })
})

test('Alte Einträge ohne Tag behalten nach der Reise ihren Tag', async () => {
  for (const d of [19, 20, 21, 22])
    await db.lektionslog.put({ id: `alt|${d}`, lektionId: 'alt', zeit: Date.parse(`2026-12-${d}T09:00:00+08:00`), xp: 10, fehler: 0, aufgaben: 5, neueWoerter: 0 })
  await alteZeitzoneMerken()
  expect((await belohnungsStand()).serie).toBe(4)
  process.env.TZ = 'Europe/Berlin'
  vi.setSystemTime(new Date('2026-12-23T15:00:00+01:00'))
  await alteZeitzoneMerken()
  expect((await belohnungsStand()).serie).toBe(4)
})
