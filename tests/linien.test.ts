// Umbau der Linien vom 25.12.2026: Alte Lernstände müssen danach genauso weitergehen. Der Pfad der alten Fassung liegt in daten/pfad-24-12.json.
import { beforeEach, afterEach, expect, test, vi } from 'vitest'
import { db, holeEinstellung, setzeEinstellung, stempelSammeln } from '../src/db'
import { belohnungsStand, lektionEintragen } from '../src/belohnung'
import { lektionsWoerterSpeichern } from '../src/lernen'
import { haltFertig, mitNachgereichten, pfad, sperrendeGrammatik } from '../src/lernpfad'
import { fertigeGrammatik } from '../src/grammatikDaten'
import { alleLinien, halteDerLinie, ortVon, vokabelHalte } from '../src/route'
import { LINIEN, linienVerteilen } from '../src/linien'
import { baueSets, erreichteHalte } from '../src/sets'
import { stempelErgaenzt, stempelLesen } from '../src/stempel'
import { lektionsEreignisse, stauDaten } from '../src/strasse/stau/ereignisse'
import { berechneStau } from '../src/strasse/stau/logik'
import { wortNachId } from '../src/vokabeln'
import altRoh from './daten/pfad-24-12.json'

interface AltHalt { id: string; stufe: number; ort: string; grammatik?: string; lektionen?: string[][] }
const alt = altRoh as AltHalt[]
const woerterVon = (e: AltHalt) => (e.lektionen ?? []).flat()
const ALLE_NEU = pfad.flatMap((e) => e.lektionen.flatMap((l) => l.woerter.map((w) => w.id)))
const STUNDE = 36e5

beforeEach(async () => {
  process.env.TZ = 'Asia/Taipei'
  vi.useFakeTimers({ toFake: ['Date'], now: Date.parse('2026-11-01T12:00:00+08:00') })
  await Promise.all(db.tables.map((t) => t.clear()))
})
afterEach(() => void vi.useRealTimers())

/** Lernt wie in der alten Fassung bis zu dieser Stelle: ganze Halte, danach noch `lektionen` Lektionen des nächsten. Ein Halt am Tag. */
async function altLernen(bis: number, lektionen = 0) {
  for (const [i, e] of alt.slice(0, bis + (lektionen ? 1 : 0)).entries()) {
    if (e.grammatik) await lektionEintragen({ lektionId: `g:${e.grammatik}`, xp: 10, fehler: 0, aufgaben: 5, neueWoerter: 0 })
    const l = e.lektionen ?? []
    for (const [n, ids] of (i === bis ? l.slice(0, lektionen) : l).entries()) {
      vi.setSystemTime(Date.now() + STUNDE / 4)
      await lektionsWoerterSpeichern(ids.map((id) => wortNachId.get(id)!), new Map())
      vi.setSystemTime(Date.now() + 40)
      await lektionEintragen({ lektionId: `${e.id}-${n + 1}`, xp: 12, fehler: 1, aufgaben: 20, neueWoerter: ids.length })
    }
    if (i < bis && !e.grammatik) await stempelSammeln([e.id])
    vi.setSystemTime(Date.now() + 24 * STUNDE - (l.length * STUNDE) / 4)
  }
  await setzeEinstellung('stempel-nachtrag-2026-12', true)
  await setzeEinstellung('jeepneyBei', alt[bis].id)
}
/** Was die alte Fassung aus dem Lernstand liest */
async function altZustand() {
  const gelernt = new Set((await db.karten.toArray()).map((k) => k.wortId))
  const g = await fertigeGrammatik()
  const stempel = new Set(await holeEinstellung<string[]>('stempel', []))
  const erledigt = (e: AltHalt) => (e.grammatik ? g.has(e.grammatik) : stempel.has(e.id) || woerterVon(e).every((w) => gelernt.has(w)))
  return { gelernt, erledigt: alt.filter(erledigt).map((e) => e.id), aktuell: alt.find((e) => !erledigt(e))! }
}
async function neuZustand() {
  const gelernt = new Set((await db.karten.toArray()).map((k) => k.wortId))
  const g = mitNachgereichten(await fertigeGrammatik(), gelernt)
  const stempel = await stempelLesen(gelernt)
  const erledigt = pfad.filter((e) => haltFertig(e, gelernt, g) || stempel.has(e.id))
  return { gelernt, g, stempel, erledigt: erledigt.map((e) => e.id), aktuell: pfad.find((e) => !erledigt.includes(e))! }
}
const alles = async () => JSON.stringify(await Promise.all([db.karten.toArray(), db.lernlog.toArray(), db.lektionslog.toArray(), db.einstellungen.toArray()]))

test('Wörter, Niveaus und Reihenfolge der Halte sind dieselben, nur „Zuhause“ ist geteilt', () => {
  expect(new Set(ALLE_NEU)).toEqual(new Set(alt.flatMap(woerterVon)))
  expect(pfad.map((e) => e.id).filter((id) => id !== '2-Zuhause-2')).toEqual(alt.map((e) => e.id))
  for (const e of pfad) {
    const a = alt.find((x) => x.id === e.id)
    if (a) expect(a.stufe).toBe(e.stufe)
    if (a && !e.id.startsWith('2-Zuhause')) expect(e.lektionen.map((l) => l.woerter.map((w) => w.id))).toEqual(a.lektionen ?? [])
  }
  const [z1, z2] = ['2-Zuhause-1', '2-Zuhause-2'].map((id) => pfad.find((e) => e.id === id)!.lektionen.flatMap((l) => l.woerter.map((w) => w.id)))
  expect([z1.length, z2.length]).toEqual([25, 25])
  expect(new Set([...z1, ...z2])).toEqual(new Set(woerterVon(alt.find((e) => e.id === '2-Zuhause-1')!)))
  // Die beiden ersten alten Lektionen liegen ganz im ersten Halt
  expect(alt.find((e) => e.id === '2-Zuhause-1')!.lektionen!.slice(0, 2).flat().every((w) => z1.includes(w))).toBe(true)
})

test('Linien: Orte und Halte passen genau zusammen', () => {
  expect(alleLinien).toEqual([1, 2, 3, 4, 5, 6])
  for (const l of alleLinien) expect(vokabelHalte(l).map(ortVon)).toEqual(LINIEN[l].orte)
  expect(halteDerLinie(2).map((e) => (e.grammatik ? 'Grammatik' : e.titel))).toEqual(['Familie', 'Grammatik', 'Zeit', 'Wetter', 'Grammatik', 'Gefühle', 'Grammatik', 'Verben 1', 'Grammatik', 'Körper', 'Zuhause 1', 'Zuhause 2', 'Grammatik', 'Tiere'])
  expect(halteDerLinie(3).map((e) => e.grammatik?.id ?? e.titel)).toEqual(['Natur', 'g12-nicht', 'Eigenschaften', 'Essen', 'Wege', 'Verben 2', 'g13-bitten'])
  expect(alt.some((e) => e.ort === 'Pototan')).toBe(true)
  expect(pfad.some((e) => ortVon(e) === 'Pototan')).toBe(false)
  // Neue Wörter verlängern nur die letzte Linie eines Niveaus
  const mehr = linienVerteilen([...Array.from({ length: 16 }, () => ({ stufe: 2 })), { stufe: 3 }])
  expect(mehr).toEqual([...Array(9).fill(2), ...Array(7).fill(3), 4])
})

const mitte = alt.findIndex((e) => e.id === '2-Körper-1')
const zuhause = alt.findIndex((e) => e.id === '2-Zuhause-1')
const linie3 = alt.findIndex((e) => e.stufe === 3)
const linie4 = alt.findIndex((e) => e.stufe === 4)
test.each([
  ['mitten auf der alten Linie 2', mitte, 1],
  ['mitten im alten Halt Zuhause', zuhause, 3],
  ['kurz vor Schluss von Zuhause', zuhause, 4],
  ['Zuhause gerade geschafft', zuhause + 1, 0],
  ['alte Linie 2 fertig', linie3, 0],
  ['auf der alten Linie 4', linie4 + 5, 2],
])('Alter Lernstand %s: nichts verloren, nichts wieder gesperrt', async (_, bis, lektionen) => {
  await altLernen(bis, lektionen)
  const [a, vorher, stand] = [await altZustand(), await alles(), await belohnungsStand()]
  const n = await neuZustand()
  expect(await alles()).toBe(vorher) // Lesen ändert nichts
  expect(await belohnungsStand()).toEqual(stand)
  expect(n.gelernt).toEqual(a.gelernt)
  // Alles Erledigte bleibt erledigt, aus Zuhause werden zwei Stempel
  for (const id of a.erledigt) expect(n.erledigt).toContain(id)
  expect(n.erledigt.includes('2-Zuhause-2')).toBe(a.erledigt.includes('2-Zuhause-1'))
  // Der Jeepney steht am selben Halt und nichts davor ist gesperrt
  if (a.aktuell.id !== '2-Zuhause-1') expect(n.aktuell.id).toBe(a.aktuell.id)
  else expect(n.aktuell.id).toMatch(/^2-Zuhause-/)
  expect(sperrendeGrammatik(n.aktuell, n.g)).toBeNull()
  // Vokabel-Sets: alle bisher erreichten Halte bleiben erreichbar
  const erreicht = erreichteHalte(n.gelernt, n.stempel)
  for (const id of a.erledigt) if (!id.startsWith('g-')) expect(erreicht.has(id)).toBe(true)
  expect(baueSets('linie', erreicht).flatMap((g) => g.sets).flatMap((s) => s.woerter).filter((w) => n.gelernt.has(w.id))).toHaveLength(n.gelernt.size)
  // Stau gleich lang wie vorher: Ereignisse nach alter und neuer Einteilung stimmen überein
  const gelerntAm = new Map<string, number>()
  for (const k of await db.karten.toArray()) gelerntAm.set(k.wortId, Math.min(gelerntAm.get(k.wortId) ?? Infinity, k.erstelltAm))
  const einheiten = alt.map((e) => ({ id: e.id, grammatik: e.grammatik ? { id: e.grammatik } : undefined, lektionen: (e.lektionen ?? []).map((l, i) => ({ id: `${e.id}-${i + 1}`, woerter: l.map((id) => ({ id })) })) }))
  const log = await db.lektionslog.toArray()
  const lies = (x?: typeof pfad) => lektionsEreignisse({ lektionen: log, gelerntAm, tagVon: (e) => e.tag!, einheiten: x })
  const [frueher, heute] = [lies(einheiten as unknown as typeof pfad), lies()]
  if (lektionen !== 4) expect(heute).toEqual(frueher)
  for (const tage of [1, 6, 15]) {
    const jetzt = Date.now() + tage * 24 * STUNDE
    expect(berechneStau(heute, jetzt).wagen.length).toBe(berechneStau(frueher, jetzt).wagen.length)
  }
  expect((await stauDaten()).ereignisse).toHaveLength(heute.length)
})

test('Alter Stempel für Zuhause aus der Zeit vor den nachgelieferten Wörtern gilt für beide Halte, auch wenn ein altes Gerät die Liste überschreibt', async () => {
  const z = woerterVon(alt[zuhause])
  await altLernen(zuhause, 0)
  for (const [n, ids] of [z.slice(0, 10), z.slice(10, 20), z.slice(20, 30), z.slice(30, 37)].entries()) {
    await lektionsWoerterSpeichern(ids.map((id) => wortNachId.get(id)!), new Map())
    await lektionEintragen({ lektionId: `2-Zuhause-1-${n + 1}`, xp: 12, fehler: 0, aufgaben: 20, neueWoerter: ids.length })
  }
  await stempelSammeln(['2-Zuhause-1'])
  const alteListe = await holeEinstellung<string[]>('stempel', [])
  const n = await neuZustand()
  expect(n.erledigt).toContain('2-Zuhause-2')
  expect(n.aktuell.id).toBe((await altZustand()).aktuell.id)
  await stempelSammeln([...n.stempel])
  await setzeEinstellung('stempel', alteListe) // Abgleich mit einem Gerät, das noch die alte Fassung hat
  expect((await neuZustand()).erledigt).toEqual(n.erledigt)
})

test('Wer erst mit der neuen Fassung bei Zuhause ankommt, bekommt den zweiten Stempel nicht geschenkt', () => {
  const [z1, z2] = ['2-Zuhause-1', '2-Zuhause-2'].map((id) => pfad.find((e) => e.id === id)!.lektionen.map((l) => l.woerter.map((w) => w.id)))
  const log = new Set(['2-Zuhause-1-1', '2-Zuhause-1-2', '2-Zuhause-1-3', '2-Zuhause-2-1', '2-Zuhause-2-2'])
  expect(stempelErgaenzt(['2-Zuhause-1'], new Set(z1.flat()), log).has('2-Zuhause-2')).toBe(false)
  expect(stempelErgaenzt(['2-Zuhause-1'], new Set([...z1.flat(), ...z2.slice(0, 2).flat()]), log).has('2-Zuhause-2')).toBe(false)
})
