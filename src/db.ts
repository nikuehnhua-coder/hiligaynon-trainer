import Dexie, { type EntityTable } from 'dexie'
import type { DefaultSchedulerCard, DefaultSchedulerRevlog } from 'ts-fsrs'

export type Richtung = 'hil-de' | 'de-hil'

export interface Karte {
  id: string // `${wortId}|${richtung}`
  wortId: string
  richtung: Richtung
  fsrs: DefaultSchedulerCard
  faellig: number // Zeitstempel (ms), für schnelle Abfragen
  erstelltAm: number
}

export interface Wiederholung {
  id?: number
  karteId: string
  wortId: string
  richtung: Richtung
  bewertung: number // 1 nochmal, 2 schwer, 3 gut, 4 leicht
  warNeu: boolean
  zeit: number
  fsrsLog: DefaultSchedulerRevlog
}

export interface Einstellung {
  schluessel: string
  wert: unknown
}

export const db = new Dexie('hiligaynon-trainer') as Dexie & {
  karten: EntityTable<Karte, 'id'>
  wiederholungen: EntityTable<Wiederholung, 'id'>
  einstellungen: EntityTable<Einstellung, 'schluessel'>
}

db.version(1).stores({
  karten: 'id, wortId, faellig',
  wiederholungen: '++id, karteId, zeit',
  einstellungen: 'schluessel',
})

export const karteId = (wortId: string, richtung: Richtung) => `${wortId}|${richtung}`

export async function holeEinstellung<T>(schluessel: string, standard: T): Promise<T> {
  const e = await db.einstellungen.get(schluessel)
  return e === undefined ? standard : (e.wert as T)
}

export async function setzeEinstellung(schluessel: string, wert: unknown) {
  await db.einstellungen.put({ schluessel, wert })
}
