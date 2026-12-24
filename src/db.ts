import Dexie, { type EntityTable } from 'dexie'
import dexieCloud from 'dexie-cloud-addon'
import type { DefaultSchedulerCard, DefaultSchedulerRevlog } from 'ts-fsrs'

// Adresse der Dexie-Cloud-Datenbank für den Abgleich zwischen Geräten (nicht geheim).
const SYNC_URL = 'https://zhg7aiyi4.dexie.cloud'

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
  id: string // `${karteId}|${zeit}` – auf allen Geräten eindeutig
  karteId: string
  wortId: string
  richtung: Richtung
  bewertung: number // 1 nochmal, 2 schwer, 3 gut, 4 leicht
  warNeu: boolean
  zeit: number
  tag?: string // Lerntag vor Ort, siehe lerntag.ts
  dauer?: number // Lernzeit in ms, ab 2026-12-25
  fsrsLog: DefaultSchedulerRevlog
}

/** Eine abgeschlossene Lektion (für Punkte, Serie und Statistik). */
export interface LektionsEintrag {
  id: string // `${lektionId}|${zeit}`
  lektionId: string
  zeit: number
  tag?: string // Lerntag vor Ort, siehe lerntag.ts
  xp: number
  fehler: number
  aufgaben: number
  neueWoerter: number
  dauer?: number // Lernzeit in ms, ab 2026-12-25
}

export interface Einstellung {
  schluessel: string
  wert: unknown
}

export const db = new Dexie('hiligaynon-trainer', { addons: [dexieCloud] }) as Dexie & {
  karten: EntityTable<Karte, 'id'>
  lernlog: EntityTable<Wiederholung, 'id'>
  einstellungen: EntityTable<Einstellung, 'schluessel'>
  lektionslog: EntityTable<LektionsEintrag, 'id'>
}

db.version(1).stores({
  karten: 'id, wortId, faellig',
  wiederholungen: '++id, karteId, zeit',
  einstellungen: 'schluessel',
})

// Version 1 speicherte Wiederholungen mit fortlaufender Nummer. Für den Abgleich braucht jede
// Wiederholung eine geräteübergreifend eindeutige ID – daher die neue Tabelle "lernlog".
db.version(2)
  .stores({ lernlog: 'id, karteId, zeit' })
  .upgrade(async (tx) => {
    const alt = await tx.table('wiederholungen').toArray()
    await tx
      .table('lernlog')
      .bulkPut(alt.map(({ id: _id, ...w }) => ({ ...w, id: `${w.karteId}|${w.zeit}` })))
  })

db.version(3).stores({ wiederholungen: null })

db.version(4).stores({ lektionslog: 'id, zeit' })

db.cloud.configure({
  databaseUrl: SYNC_URL,
  requireAuth: false, // App funktioniert ohne Anmeldung; Abgleich erst nach Login
  customLoginGui: true,
  socialAuth: false,
  nameSuffix: false, // bestehende Daten auf dem Gerät weiterverwenden
})

export const karteId = (wortId: string, richtung: Richtung) => `${wortId}|${richtung}`
export const wiederholungId = (karteId: string, zeit: number) => `${karteId}|${zeit}`

export async function holeEinstellung<T>(schluessel: string, standard: T): Promise<T> {
  const e = await db.einstellungen.get(schluessel)
  return e === undefined ? standard : (e.wert as T)
}

export async function setzeEinstellung(schluessel: string, wert: unknown) {
  await db.einstellungen.put({ schluessel, wert })
}

/**
 * Verdiente Stempel bleiben, auch wenn später neue Wörter zu einem Halt dazukommen und er dadurch
 * wieder offen ist. `fertig` sind die Halte, die gerade vollständig sind; sie werden dazugemerkt.
 */
export async function stempelSammeln(fertig: string[]): Promise<Set<string>> {
  const alt = await holeEinstellung<string[]>('stempel', [])
  const alle = new Set([...alt, ...fertig])
  if (alle.size !== alt.length) await setzeEinstellung('stempel', [...alle])
  return alle
}
