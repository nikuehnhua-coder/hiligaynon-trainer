// Neue Regeln vom 25.12.: Richtungen getrennt, Verwechslungen, Pausentag, Wochenrückblick, eine Woche am Stück,
// Update vom Lernstand der alten Fassung und Abgleich zweier Geräte.
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { Rating } from 'ts-fsrs'
import { belohnungsStand, lektionEintragen } from '../src/belohnung'
import { backupLaden } from '../src/backup'
import { db } from '../src/db'
import { bewerten, zaehlen, heutePlan, lektionsWoerterSpeichern, naechsteKarte, neueKarten, type Lernkarte } from '../src/lernen'
import { alleLektionen } from '../src/lernpfad'
import { lernUhr } from '../src/lernzeit'
import { heisst, pruefe, statt } from '../src/pruefen'
import { paarGeuebt, paarId, paareLaden, verwechslungMerken } from '../src/verwechslung'
import { wortNachId } from '../src/vokabeln'
import { wochenRueckblick } from '../src/woche'
import { wortStaende } from '../src/wortstand'
// @ts-expect-error Hilfsskript ohne Typen, auch für die Browser-Abläufe
import { lernstand } from './daten/lesen.mjs'

const TAG = 864e5
const am = (iso: string, zone = 'Asia/Taipei') => {
  process.env.TZ = zone
  vi.setSystemTime(new Date(iso))
}
const vor = (ms: number) => vi.setSystemTime(Date.now() + ms)
const lektion = (nr: number, fehler = new Map<string, number>()) => lektionsWoerterSpeichern(alleLektionen[nr].woerter, fehler)
const eintrag = (id: string, mehr = {}) => lektionEintragen({ lektionId: id, xp: 10, fehler: 1, aufgaben: 10, neueWoerter: 3, ...mehr })
const alles = async () => JSON.parse(JSON.stringify(await Promise.all([db.karten.toArray(), db.lernlog.toArray(), db.lektionslog.toArray(), db.einstellungen.toArray()])))
const alterStand = () => backupLaden(new File([JSON.stringify(lernstand())], 'x.json'))

/** Übt alles, was heute dran ist; gibt die gezeigten Karten zurück. */
async function wiederholen(antwort: (k: Lernkarte) => 1 | 2 | 3 | 4 = () => Rating.Good) {
  const gezeigt: string[] = []
  let letzte: string | undefined
  for (let n = 0; n < 600; n++) {
    const k = await naechsteKarte('beide', letzte)
    if (!k) return gezeigt
    vor(6000)
    await bewerten(k, gezeigt.includes(k.karte!.id) ? Rating.Good : antwort(k), { dauer: 6000 })
    letzte = k.karte!.id
    gezeigt.push(letzte)
  }
  throw new Error('Wiederholen endet nicht')
}
const nurEineRichtung = (ids: string[]) => {
  const proWort = new Map<string, Set<string>>()
  for (const id of ids) proWort.set(id.split('|')[0], new Set([...(proWort.get(id.split('|')[0]) ?? []), id]))
  return [...proWort.values()].every((s) => s.size === 1)
}

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  am('2026-12-21T19:00:00+08:00') // ein Montag
  await Promise.all(db.tables.map((t) => t.clear()))
})
afterEach(() => vi.useRealTimers())

test('Falsche Wahl: kurz sagen, was das gewählte Wort heißt; bei ähnlichen Wörtern nur den Unterschied', () => {
  const [utan, tubig, gusto, luyag] = ['utan', 'tubig', 'gusto', 'luyag'].map((x) => wortNachId.get(x)!)
  expect(heisst(utan)).toMatch(/^\*utan\* heißt „.*Gemüse/)
  expect(statt(tubig, utan)).toBe(heisst(utan))
  expect(statt(gusto, luyag)).toBe('Beides heißt „mögen“ und „möchten“.')
  const p = pruefe('utan', tubig, 'de-hil')
  expect(p).toMatchObject({ ergebnis: 'falsch', grund: heisst(utan) })
  expect(p.anderes?.id).toBe('utan')
  expect(pruefe('otan', tubig, 'de-hil').anderes?.id).toBe('utan') // andere Schreibweise desselben Worts
  expect(pruefe('Gemüse', tubig, 'hil-de').anderes?.id).toBe('utan')
  expect(pruefe('tobig', tubig, 'de-hil').ergebnis).toBe('fast')
  // Passt mit „Du hast … geschrieben“ in zwei Zeilen am Handy
  for (const w of wortNachId.values()) expect(heisst(w).length, heisst(w)).toBeLessThan(88)
})

test('Beide Richtungen eines Worts kommen nie am selben Tag, kein Termin wird dafür verschoben, nichts bleibt liegen', async () => {
  await lektion(0)
  vor(12 * TAG)
  const vorher = await db.karten.toArray()
  const n = alleLektionen[0].woerter.length
  expect((await zaehlen('beide')).anzahl).toBe(n)
  expect((await zaehlen('de-hil')).anzahl).toBe(n) // eine Richtung allein geht immer
  expect(await db.karten.toArray()).toEqual(vorher)
  const eins = await wiederholen()
  expect(eins).toHaveLength(n)
  expect(nurEineRichtung(eins)).toBe(true)
  expect((await heutePlan('beide')).warten).toHaveLength(n)
  expect((await zaehlen('de-hil')).anzahl + ((await zaehlen('hil-de')).anzahl)).toBe(0)
  vor(TAG)
  const zwei = await wiederholen()
  expect([...eins, ...zwei].toSorted()).toEqual(vorher.map((k) => k.id).toSorted())
})

test('„Nochmal“ bleibt am selben Tag, die andere Richtung wartet trotzdem', async () => {
  await lektion(0)
  vor(12 * TAG)
  const gezeigt = await wiederholen(() => Rating.Again)
  expect(gezeigt).toHaveLength(alleLektionen[0].woerter.length * 2)
  expect(nurEineRichtung(gezeigt)).toBe(true)
})

test('Lektion am Morgen: Wörter mit Fehler kommen abends wieder, aber nur in einer Richtung', async () => {
  am('2026-12-21T07:00:00+08:00')
  await lektion(0, new Map(alleLektionen[0].woerter.map((w) => [w.id, 1])))
  am('2026-12-21T23:30:00+08:00')
  const abends = await wiederholen()
  expect(abends.length).toBeGreaterThan(0)
  expect(nurEineRichtung(abends)).toBe(true)
  expect((await zaehlen('beide')).anzahl).toBe(0)
})

test('Neue Wörter im Set: heute nur erkennen, die andere Richtung kommt am nächsten Tag von selbst', async () => {
  const woerter = alleLektionen[3].woerter.slice(0, 3)
  const neue = await neueKarten(woerter, 'beide')
  expect(neue.map((k) => k.richtung)).toEqual(['hil-de', 'hil-de', 'hil-de'])
  for (const k of neue) await bewerten(k, Rating.Good, { zweite: true })
  expect(await db.karten.count()).toBe(6)
  expect(nurEineRichtung(await wiederholen())).toBe(true)
  vor(TAG)
  const morgen = await wiederholen()
  expect(new Set(morgen.filter((id) => id.endsWith('de-hil'))).size).toBe(3)
  expect((await db.lernlog.toArray()).filter((l) => l.warNeu)).toHaveLength(6)
})

test('Verwechslung: ab dem zweiten Mal ein Paar, nach zwei fehlerfreien Tagen weg, beim Rückfall wieder da', async () => {
  await lektion(0)
  const [a, b] = alleLektionen[0].woerter.filter((w) => !/[;/]/.test(w.hil))
  await verwechslungMerken(a.id, b.id)
  expect(await paareLaden()).toEqual([])
  vor(1000)
  await verwechslungMerken(b.id, a.id) // andersherum ist dasselbe Paar
  const paar = paarId(a.id, b.id)
  expect(await paareLaden()).toMatchObject([{ id: paar, mal: 2, dran: true, sauber: 0 }])
  vor(1000)
  await paarGeuebt(paar, true)
  expect(await paareLaden()).toMatchObject([{ dran: false, sauber: 1 }])
  await paarGeuebt(paar, true) // zweimal am selben Tag zählt einmal
  expect(await paareLaden()).toHaveLength(1)
  vor(2 * TAG)
  expect(await paareLaden()).toMatchObject([{ dran: true }])
  await paarGeuebt(paar, false)
  expect(await paareLaden()).toMatchObject([{ dran: false, sauber: 0 }])
  for (const _ of [1, 2]) {
    vor(2 * TAG)
    expect(await paareLaden()).toMatchObject([{ dran: true }])
    await paarGeuebt(paar, true)
  }
  expect(await paareLaden()).toEqual([])
  vor(TAG)
  await verwechslungMerken(a.id, b.id)
  expect(await paareLaden()).toHaveLength(1)
})

test('Noch nie gelernte Wörter ergeben kein Paar, das war geraten', async () => {
  const [a, b] = [alleLektionen[0].woerter[0], alleLektionen[9].woerter[0]]
  await lektion(0)
  for (const _ of [1, 2, 3]) {
    await verwechslungMerken(a.id, b.id)
    vor(1000)
  }
  expect(await paareLaden()).toEqual([])
})

test('Pausentag: ein verpasster Tag pro Woche hält die Serie, zählt aber nicht; zwei in einer Woche beenden sie', async () => {
  // Mo, Di, (Mi), Do, Fr, Sa, So, Mo, (Di), Mi
  for (const d of ['07', '08', '10', '11', '12', '13', '14', '16']) {
    am(`2026-12-${d}T19:00:00+08:00`)
    await eintrag(d)
  }
  expect(await belohnungsStand()).toMatchObject({ serie: 8, pausen: ['2026-12-15', '2026-12-09'], pauseFrei: false })
  am('2026-12-17T19:00:00+08:00') // heute noch nichts gemacht: bricht nichts
  expect((await belohnungsStand()).serie).toBe(8)
  am('2026-12-18T19:00:00+08:00') // Donnerstag verpasst, der zweite in dieser Woche
  expect(await belohnungsStand()).toMatchObject({ serie: 0, pausen: [], pauseFrei: false })
  await eintrag('neu')
  expect(await belohnungsStand()).toMatchObject({ serie: 1, pausen: [] })
})

test('Zwei verpasste Tage hintereinander in derselben Woche beenden die Serie', async () => {
  for (const d of ['07', '08']) {
    am(`2026-12-${d}T19:00:00+08:00`)
    await eintrag(d)
  }
  am('2026-12-10T19:00:00+08:00')
  expect(await belohnungsStand()).toMatchObject({ serie: 2, pausen: ['2026-12-09'] })
  am('2026-12-11T19:00:00+08:00')
  expect((await belohnungsStand()).serie).toBe(0)
})

test('Wochenrückblick: laufende Woche gegen die Vorwoche bis zum gleichen Tag, Fehler je Wort, Pausentag', async () => {
  const [w] = alleLektionen[0].woerter
  await lektion(0, new Map([[w.id, 2]]))
  await eintrag('a', { fehler: 2, aufgaben: 20, dauer: 240_000 })
  am('2026-12-26T19:00:00+08:00') // Samstag der ersten Woche: zählt am Dienstag danach noch nicht zum Vergleich
  await eintrag('sa', { dauer: 60_000 })
  am('2026-12-29T19:00:00+08:00')
  const geuebt = await wiederholen((k) => (k.wort.id === w.id ? Rating.Again : Rating.Good))
  const r = await wochenRueckblick()
  expect(r.montag).toBe('2026-12-28')
  expect(r.diese).toMatchObject({ neu: 0, wiederholt: geuebt.length, fragen: geuebt.length, richtig: geuebt.length - 1, zeitMs: geuebt.length * 6000, geschaetzt: false, lerntage: 1 })
  expect(r.vorige).toMatchObject({ neu: alleLektionen[0].woerter.length, fragen: 20, richtig: 18, zeitMs: 240_000 })
  expect(r.schwerste).toMatchObject([{ wort: { id: w.id }, fehler: 1, vorher: 1 }])
  expect((await wochenRueckblick(1)).diese.fragen).toBe(30)
})

test('Lernzeit zählt nur sichtbar und höchstens eine Minute je Antwort', () => {
  let t = 0
  let da = true
  const uhr = lernUhr(() => t, () => da)
  t = 5000
  expect(uhr.abholen()).toBe(5000)
  t = 8000
  da = false
  uhr.wechsel()
  t = 500_000
  da = true
  uhr.wechsel()
  t = 502_000
  expect(uhr.abholen()).toBe(5000)
  t = 900_000
  expect(uhr.abholen()).toBe(60_000)
})

test('Update: Der Lernstand der alten Fassung bleibt Karte für Karte gleich', async () => {
  am('2026-12-26T20:00:00+08:00')
  await alterStand()
  const vorher = await alles()
  const stand = await belohnungsStand()
  expect(stand.xpGesamt).toBe(lernstand().lektionen.reduce((n: number, l: { xp: number }) => n + l.xp, 0) + lernstand().wiederholungen.filter((w: { warNeu: boolean }) => !w.warNeu).length)
  // Ansehen allein ändert nichts
  await Promise.all([heutePlan('beide'), paareLaden(), wochenRueckblick(), wortStaende(), naechsteKarte('beide')])
  expect(await alles()).toEqual(vorher)
  // Eine Sitzung ändert nur die geübten Karten, alle anderen behalten ihren Termin
  const { dran, warten } = await heutePlan('beide')
  const geuebt = new Set(await wiederholen())
  expect(geuebt.size).toBe(dran.length)
  expect(nurEineRichtung([...geuebt])).toBe(true)
  const danach = new Map((await db.karten.toArray()).map((k) => [k.id, k]))
  for (const k of vorher[0]) if (!geuebt.has(k.id)) expect(JSON.parse(JSON.stringify(danach.get(k.id)))).toEqual(k)
  expect(danach.size).toBe(vorher[0].length)
  // Was wartet, kommt gleich am nächsten Tag
  vor(TAG)
  const morgen = new Set((await heutePlan('beide')).dran.map((k) => k.wortId))
  expect(warten.every((k) => morgen.has(k.wortId))).toBe(true)
})

test('Eine Woche am Stück mit Reisen: Serie, Pausentag, Wochenwechsel, Richtungen und Verwechslungen stimmen', async () => {
  am('2026-12-26T20:00:00+08:00') // Samstag
  await alterStand()
  const start = await belohnungsStand()
  const xp = start.xpGesamt
  let karten = 0
  const tag = async (iso: string, zone: string, nr: number) => {
    am(iso, zone)
    await lektion(nr, new Map([[alleLektionen[nr].woerter[1].id, 1]]))
    await eintrag(alleLektionen[nr].id, { dauer: 200_000 })
    const g = await wiederholen((k) => (k.wort.id.length % 7 ? Rating.Good : Rating.Again))
    expect(nurEineRichtung(g), iso).toBe(true)
    karten += g.length
  }
  const erste = alleLektionen.findIndex((l) => l.woerter.every((w) => !new Set(lernstand().karten.map((k: { wortId: string }) => k.wortId)).has(w.id)))
  await tag('2026-12-26T20:00:00+08:00', 'Asia/Taipei', erste)
  await tag('2026-12-27T21:00:00+08:00', 'Asia/Manila', erste + 1)
  await tag('2026-12-28T09:00:00+08:00', 'Asia/Manila', erste + 2) // Montag, neue Woche
  // Flug nach Deutschland am 28., Lektion spät am Abend zählt noch zum 28.
  await tag('2026-12-28T23:30:00+01:00', 'Europe/Berlin', erste + 3)
  // 29. verpasst → Pausentag
  await tag('2026-12-30T18:00:00+01:00', 'Europe/Berlin', erste + 4)
  const s = await belohnungsStand()
  expect(s).toMatchObject({ serie: start.serie + 4, xpGesamt: xp + 50 + karten, pauseFrei: false })
  expect(s.pausen[0]).toBe('2026-12-29')
  const r = await wochenRueckblick()
  expect(r.tage.map((t) => t.art)).toEqual(['gelernt', 'pause', 'gelernt', 'offen', 'offen', 'offen', 'offen'])
  expect(r.diese.lerntage).toBe(2)
  // Rückflug nach Taiwan, dann 31. und 1. verpasst (dieselbe Woche): Serie zu Ende, sonst bleibt alles
  am('2027-01-02T12:00:00+08:00')
  expect(await belohnungsStand()).toMatchObject({ serie: 0, xpGesamt: xp + 50 + karten })
  await tag('2027-01-02T12:00:00+08:00', 'Asia/Taipei', erste + 5)
  expect((await belohnungsStand()).serie).toBe(1)
})

test('Zwei Geräte: getrennt geübt und zusammengeführt ergibt auf beiden dasselbe', async () => {
  am('2026-12-26T12:00:00+08:00')
  await alterStand()
  const [a, b] = lernstand().karten.map((k: { wortId: string }) => k.wortId).filter((x: string, i: number, l: string[]) => l.indexOf(x) === i && !/[;/]/.test(wortNachId.get(x)!.hil))
  const start = await Promise.all(db.tables.map((t) => t.toArray()))
  const setzen = async (stand: unknown[][]) => {
    for (const [i, t] of db.tables.entries()) {
      await t.clear()
      await t.bulkPut(stand[i])
    }
  }
  // iPhone: ein Teil der Karten und eine Verwechslung
  const ueben = async (n: number) => {
    for (let i = 0; i < n; i++) {
      const k = (await naechsteKarte('beide'))!
      vor(5000)
      await bewerten(k, Rating.Good, { dauer: 5000 })
    }
  }
  await ueben(12)
  await verwechslungMerken(a, b)
  const iphone = await Promise.all(db.tables.map((t) => t.toArray()))
  // Mac: ohne Netz am selben Tag, andere Zeit
  await setzen(start)
  vor(3600e3)
  await ueben(5)
  await verwechslungMerken(b, a)
  const mac = await Promise.all(db.tables.map((t) => t.toArray()))
  // Wie der Abgleich: je Eintrag gewinnt der zuletzt geschriebene, neue Einträge kommen dazu
  const schluessel = db.tables.map((t) => t.schema.primKey.keyPath as string)
  const zusammen = start.map((alt, i) => {
    const m = new Map(alt.map((x) => [x[schluessel[i]], x]))
    for (const geraet of [iphone, mac])
      for (const x of geraet[i]) if (JSON.stringify(m.get(x[schluessel[i]])) !== JSON.stringify(x) && JSON.stringify(alt.find((y) => y[schluessel[i]] === x[schluessel[i]])) !== JSON.stringify(x)) m.set(x[schluessel[i]], x)
    return [...m.values()]
  })
  await setzen(zusammen)
  expect(await db.karten.count()).toBe(lernstand().karten.length)
  expect(await db.lernlog.count()).toBe(lernstand().wiederholungen.length + 17)
  expect(await paareLaden()).toMatchObject([{ id: paarId(a, b), mal: 2, dran: true }]) // je einmal auf jedem Gerät
  expect((await belohnungsStand()).xpHeute).toBe(17)
  // Auch mit dem, was das andere Gerät schon geübt hat, bleibt es bei einer Richtung am Tag
  const log = db.tables.findIndex((x) => x.name === 'lernlog')
  const vorhin = [...iphone[log], ...mac[log]].filter((e) => e.tag === '2026-12-26').map((e) => e.karteId)
  expect(nurEineRichtung([...vorhin, ...(await wiederholen())])).toBe(true)
})
