// Die Zahl draußen (Tab, „Fällig heute“, Sets, schwere Wörter) ist genau das, was in der Übung noch kommt:
// in allen drei Richtungen, für mehrere Sets, vor, während und nach dem Üben.
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { Rating, State } from 'ts-fsrs'
import { backupLaden } from '../src/backup'
import { db, setzeEinstellung } from '../src/db'
import { andereRichtung, anzahlIn, bewerten, heuteZaehlen, naechsteKarte, zaehlen, type RichtungsWahl } from '../src/lernen'
import { baueSets, schwereWoerter, type VokabelSet } from '../src/sets'
import { wortStaende } from '../src/wortstand'
// @ts-expect-error Hilfsskript ohne Typen, auch für die Browser-Abläufe
import { lernstand } from './daten/lesen.mjs'

const RICHTUNGEN: RichtungsWahl[] = ['beide', 'hil-de', 'de-hil']
const laden = async (iso: string) => {
  vi.setSystemTime(new Date(iso))
  await Promise.all(db.tables.map((t) => t.clear()))
  await backupLaden(new File([JSON.stringify(lernstand())], 'x.json'))
}
const alleSets = async (): Promise<VokabelSet[]> => [
  schwereWoerter(await wortStaende()),
  ...baueSets('linie', null).flatMap((g) => g.sets).slice(0, 6),
  ...baueSets('thema', null).flatMap((g) => g.sets).slice(0, 3),
  baueSets('stufe', null)[0].sets[0],
]

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  process.env.TZ = 'Asia/Taipei'
})
afterEach(() => vi.useRealTimers())

/** Übt ein Set (oder alles) bis zum Ende und vergleicht bei jeder Karte draußen und drinnen. Jede siebte ist nochmal. */
async function ueben(wahl: RichtungsWahl, set?: VokabelSet) {
  const nur = set && new Set(set.woerter.map((w) => w.id))
  const draussen = async () => {
    const h = await heuteZaehlen()
    return set ? anzahlIn(h, set.woerter) : h.anzahl
  }
  const amAnfang = await draussen()
  const gezeigt = new Set<string>()
  const nochmal = new Set<string>()
  let letzte: string | undefined
  for (let n = 0; ; n++) {
    const drinnen = await zaehlen(wahl, nur)
    expect(await draussen()).toBe(drinnen.anzahl)
    // Was noch kommt: alles, was noch nicht dran war, und was heute noch einmal kommt
    expect(drinnen.anzahl).toBe(amAnfang - gezeigt.size + nochmal.size)
    expect(drinnen.nochmal).toBe(nochmal.size)
    const k = await naechsteKarte(wahl, letzte, nur)
    if (!k) break
    expect(wahl === 'beide' || k.richtung === wahl).toBe(true)
    const erstesMal = !gezeigt.has(k.wort.id)
    gezeigt.add(k.wort.id)
    const gewusst = !(erstesMal && n % 7 === 3)
    await bewerten(k, gewusst ? Rating.Good : Rating.Again, { dauer: 1, zweite: wahl === 'beide' })
    letzte = k.karte!.id
    // Auch eine gewusste Karte kann noch in der Lernphase sein und kommt dann heute noch einmal
    const sitzt = (await db.karten.get(letzte))!.fsrs.state === State.Review
    expect(gewusst || !sitzt).toBe(true)
    if (sitzt) nochmal.delete(k.wort.id)
    else nochmal.add(k.wort.id)
    if (n > 400) throw new Error('hört nicht auf')
  }
  expect(gezeigt.size).toBe(amAnfang)
  expect(await draussen()).toBe(0)
  return amAnfang
}

for (const wahl of RICHTUNGEN)
  test(`Zahl draußen = Zahl drinnen: ${wahl}`, { timeout: 60_000 }, async () => {
    await laden('2026-12-28T10:00:00+08:00')
    await setzeEinstellung('richtung', wahl)
    let mitKarten = 0
    for (const set of await alleSets()) if (await ueben(wahl, set)) mitKarten++
    expect(mitKarten).toBeGreaterThan(2)
    expect(await ueben(wahl)).toBeGreaterThan(0)
    // Die andere Richtung zählt nicht heimlich mit, wird aber ehrlich angeboten
    if (wahl === 'beide') return
    expect((await heuteZaehlen()).anzahl).toBe(0)
    const angebot = (await zaehlen(andereRichtung(wahl))).anzahl
    expect(angebot).toBeGreaterThan(0)
    await setzeEinstellung('richtung', andereRichtung(wahl))
    expect(await ueben(andereRichtung(wahl))).toBe(angebot)
  })

test('Umstellen der Richtung ändert die Zahl sofort, kein Termin ändert sich', async () => {
  await laden('2026-12-28T10:00:00+08:00')
  const vorher = await db.karten.toArray()
  const zahlen: number[] = []
  for (const wahl of RICHTUNGEN) {
    await setzeEinstellung('richtung', wahl)
    zahlen.push((await heuteZaehlen()).anzahl)
  }
  expect(new Set(zahlen).size).toBe(3)
  expect(Math.max(...zahlen)).toBe(zahlen[0])
  expect(await db.karten.toArray()).toEqual(vorher)
})

test('Im Lauf des Tages fällig: `spaeter` und `bis` sagen es voraus', async () => {
  await laden('2026-12-27T04:30:00+08:00')
  for (let n = 0, vorher = await heuteZaehlen(); n < 200; n++) {
    vi.setSystemTime(vorher.bis - 1)
    expect((await heuteZaehlen()).anzahl).toBe(vorher.anzahl)
    vi.setSystemTime(vorher.bis)
    const jetzt = await heuteZaehlen()
    if (new Date(vorher.bis).getHours() === 4 && new Date(vorher.bis).getMinutes() === 0) {
      expect(vorher.spaeter).toBe(0)
      expect(n).toBeGreaterThan(3)
      return
    }
    expect(jetzt.anzahl + jetzt.spaeter).toBe(vorher.anzahl + vorher.spaeter)
    vorher = jetzt
  }
  throw new Error('Der Tag endet nicht')
})
