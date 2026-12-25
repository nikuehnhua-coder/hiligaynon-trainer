// Einsprechen im Prüfmodus: was aufgenommen wird, wo es liegt und wie es in die Datei kommt (ohne Oberfläche: Einsprechen.tsx).
// Eigener Speicher neben den Antworten (localStorage „pruefung“): Geht hier etwas schief, bleiben die Antworten unberührt.
import Dexie, { type EntityTable } from 'dexie'
import { pfad } from './lernpfad'
import { alsDatei, beantwortet, pruefStuecke, type PruefDatei, type PruefStand, type PruefStueck } from './pruefdaten'
import { alleSaetze } from './saetze'
import type { Schnitt } from './ton'

export interface Aufnahme {
  id: string // Wort oder Satz, zu dem sie gehört: steht fest, bevor aufgenommen wird
  text: string // was zu sprechen war (die verbesserte Fassung, wenn es eine gibt)
  am: string
  dauer: number // Sekunden
  typ: string
  schnitt?: Schnitt // genau so zugeschnitten ist sie zu hören und kommt sie in die App
  mangel?: string // nur in Aufnahmen vor dem 26.12.2026: frühere automatische Bewertung, zählt nicht mehr
  geloescht?: true // war schon verschickt: Das Löschen muss auch beim Empfänger ankommen
  gesendet?: string
}

/** Eine Aufnahme, wie sie in der verschickten Datei steht */
export type DateiAufnahme = Omit<Aufnahme, 'gesendet'> & { daten?: string }
export interface TonDatei extends PruefDatei {
  teil: [number, number]
  sprecher: string // zufällige Kennung, nie der Name: Sie steht später im öffentlichen Projekt
  einverstanden: string
  aufnahmen: DateiAufnahme[]
}

const db = new Dexie('einsprechen') as Dexie & {
  aufnahmen: EntityTable<Aufnahme, 'id'>
  toene: EntityTable<{ id: string; daten: ArrayBuffer }, 'id'> // getrennt, weil sie zusammen viele Megabyte haben können
  merk: EntityTable<{ name: string; wert: string }, 'name'>
}
db.version(1).stores({ aufnahmen: 'id', toene: 'id', merk: 'name' })

const merken = async (name: string) => (await db.merk.get(name))?.wert
export const einverstanden = async () => !!(await merken('einverstanden'))
export async function zustimmen() {
  if (!(await merken('sprecher'))) await db.merk.put({ name: 'sprecher', wert: crypto.randomUUID().slice(0, 8) })
  await db.merk.put({ name: 'einverstanden', wert: new Date().toISOString() })
}

export type Aufnahmen = ReadonlyMap<string, Aufnahme>
export const alleAufnahmen = async (): Promise<Aufnahmen> => new Map((await db.aufnahmen.toArray()).map((a) => [a.id, a]))
export const tonHolen = async (id: string) => (await db.toene.get(id))?.daten
export const behalten = (a: Aufnahme, daten: ArrayBuffer) =>
  db.transaction('rw', db.aufnahmen, db.toene, async () => {
    await db.aufnahmen.put(a)
    await db.toene.put({ id: a.id, daten })
  })
export const loeschen = (id: string) =>
  db.transaction('rw', db.aufnahmen, db.toene, async () => {
    const a = await db.aufnahmen.get(id)
    await db.toene.delete(id)
    if (a?.gesendet && !a.geloescht) await db.aufnahmen.put({ id, text: a.text, am: new Date().toISOString(), dauer: 0, typ: '', geloescht: true })
    else if (!a?.geloescht) await db.aufnahmen.delete(id)
  })
export async function alleLoeschen() {
  for (const id of await db.aufnahmen.toCollection().primaryKeys()) await loeschen(id)
}

// ---------- Was fehlt noch? ----------

/** Was schon in der App ist oder aussortiert wurde (schreibt scripts/aufnahmen.mjs) */
export type Eingearbeitet = Record<string, { text: string; am: string; falsch?: true; weg?: true }>

const gleich = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

/** Was zu sprechen ist. Hat sie eine bessere Fassung eingetragen, dann die; ist es falsch oder veraltet ohne Vorschlag, nichts. */
export function sprechText(p: PruefStueck, stand: PruefStand): string | undefined {
  const b = stand.ergebnisse[p.id]
  if (!b || !beantwortet(p, b) || (b.urteil !== 'falsch' && b.urteil !== 'selten')) return p.hil
  return b.besser?.trim() || (b.urteil === 'falsch' ? undefined : p.hil)
}

export type Lage = 'fertig' | 'offen' | 'nochmal' | 'neuer-text'
export function lage(p: PruefStueck, text: string | undefined, a: Aufnahme | undefined, app: Eingearbeitet): Lage {
  const e = app[p.id]?.weg ? undefined : app[p.id]
  const da = a && !a.geloescht
  // Aussortiert, was sie seitdem nicht neu gesprochen hat
  if (e?.falsch && (!da || a.am <= e.am)) return 'nochmal'
  if (da) return text === undefined || gleich(a.text, text) ? 'fertig' : 'neuer-text'
  if (e && !e.falsch && text !== undefined && gleich(e.text, text) && !a) return 'fertig'
  return 'offen'
}

const wortStellen = new Map<string, number>()
const oft = new Map<string, number>()
pfad.flatMap((h) => h.lektionen.flatMap((l) => l.woerter)).forEach((w, i) => wortStellen.set(w.id, i))
const linie1 = new Set(pfad.filter((h) => h.linie === 1).flatMap((h) => h.lektionen.flatMap((l) => l.woerter.map((w) => w.id))))
const halte1 = new Set(pfad.filter((h) => h.linie === 1).map((h) => h.id))
const satzNachId = new Map(alleSaetze.map((s) => [s.id, s]))
for (const s of alleSaetze) for (const w of s.woerter) oft.set(w, (oft.get(w) ?? 0) + 1)

/** Reihenfolge zum Einsprechen: Linie 1 in Lernreihenfolge, danach die Wörter, die in unseren Sätzen am häufigsten vorkommen */
export const sprechListe = (art: 'wort' | 'satz'): PruefStueck[] => {
  const erste = (p: PruefStueck) => (art === 'wort' ? linie1.has(p.id) : halte1.has(satzNachId.get(p.id)?.halt ?? ''))
  const wert = (p: PruefStueck, i: number) =>
    erste(p) ? (art === 'wort' ? (wortStellen.get(p.id) ?? i) : i) - 1e6 : art === 'wort' ? 1e4 * -(oft.get(p.id) ?? 0) + (wortStellen.get(p.id) ?? i) + 1e7 : i + 1e7
  return pruefStuecke
    .filter((p) => p.art === art)
    .map((p, i) => [wert(p, i), p] as const)
    .sort((a, b) => a[0] - b[0])
    .map((x) => x[1])
}
export const inLinie1 = (p: PruefStueck) => linie1.has(p.id) || halte1.has(satzNachId.get(p.id)?.halt ?? '')

// ---------- Verschicken ----------

const TEIL_GROESSE = 6_000_000 // Zeichen je Datei: geht durch jeden Messenger und lässt sich mit schwachem Netz verschicken
export const TEILE_HOECHSTENS = 6 // mehr nimmt das Teilen-Menü nicht zuverlässig an; der Rest kommt beim nächsten Tippen

const alsText = (b: ArrayBuffer) =>
  new Promise<string>((ja, nein) => {
    const l = new FileReader()
    l.onload = () => ja((l.result as string).split(',')[1] ?? '')
    l.onerror = () => nein(l.error)
    l.readAsDataURL(new Blob([b]))
  })

export interface Sendung {
  dateien: File[]
  ids: { id: string; am: string }[] // was darin steckt
  rest: number // Aufnahmen, die nicht mehr hineinpassen
}

/** Antworten und alle noch nicht verschickten Aufnahmen. Jede Datei ist für sich vollständig und in jeder Reihenfolge lesbar. */
export async function packen(stand: PruefStand, name: string): Promise<Sendung> {
  const offen = [...(await alleAufnahmen()).values()].filter((a) => !a.gesendet).sort((a, b) => (a.am < b.am ? -1 : 1))
  const teile: string[][] = [[]]
  const ids: Sendung['ids'] = []
  let [groesse, rest] = [0, 0]
  for (const a of offen) {
    const daten = await tonHolen(a.id)
    if (!daten && !a.geloescht) continue
    const eintrag: DateiAufnahme = daten && !a.geloescht ? { ...a, daten: await alsText(daten) } : a
    const text = JSON.stringify(eintrag)
    if (groesse + text.length > TEIL_GROESSE && teile.at(-1)!.length) {
      if (teile.length === TEILE_HOECHSTENS) {
        rest = offen.length - ids.length
        break
      }
      teile.push([])
      groesse = 0
    }
    teile.at(-1)!.push(text)
    groesse += text.length
    ids.push({ id: a.id, am: a.am })
  }
  const kopf = JSON.stringify(alsDatei(stand)).slice(0, -1)
  const [sprecher, ja] = [(await merken('sprecher')) ?? '', (await merken('einverstanden')) ?? '']
  const dateien = teile.map((t, i) => {
    const mehr = ids.length ? `,"teil":[${i + 1},${teile.length}],"sprecher":${JSON.stringify(sprecher)},"einverstanden":${JSON.stringify(ja)},"aufnahmen":[\n${t.join(',\n')}\n]` : ''
    // Als .txt: Android teilt keine .json-Dateien
    return new File([kopf, mehr, '}'], `${name}${teile.length > 1 ? `-part${i + 1}of${teile.length}` : ''}.txt`, { type: 'text/plain' })
  })
  return { dateien, ids, rest }
}

export async function alsGesendetMerken(ids: Sendung['ids']) {
  const jetzt = new Date().toISOString()
  await db.transaction('rw', db.aufnahmen, async () => {
    for (const { id, am } of ids) {
      const a = await db.aufnahmen.get(id)
      if (a?.am === am) await db.aufnahmen.put({ ...a, gesendet: jetzt }) // inzwischen neu gesprochen: bleibt offen
    }
  })
}
export const nochmalSenden = () => db.aufnahmen.toCollection().modify((a) => void delete a.gesendet)

/** Aufnahmen aus einer früher verschickten Datei zurückholen. Was hier neuer ist, bleibt. */
export async function ausTonDatei(inhalt: string) {
  const d = JSON.parse(inhalt) as Partial<TonDatei>
  if (!d.aufnahmen?.length) return
  if (d.sprecher && !(await merken('sprecher'))) await db.merk.put({ name: 'sprecher', wert: d.sprecher })
  if (d.einverstanden && !(await merken('einverstanden'))) await db.merk.put({ name: 'einverstanden', wert: d.einverstanden })
  const hier = await alleAufnahmen()
  for (const { daten, ...a } of d.aufnahmen) {
    if (!daten || a.geloescht || (hier.get(a.id)?.am ?? '') >= a.am) continue
    await behalten({ ...a, gesendet: a.am }, Uint8Array.from(atob(daten), (z) => z.charCodeAt(0)).buffer)
  }
}
