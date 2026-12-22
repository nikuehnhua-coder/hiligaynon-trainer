// Grammatik-Halte: Erklärkarten und Übungen kommen aus data/grammatik/*.json.
// Neue Halte brauchen keine Codeänderung – „nach_halt“ legt fest, hinter welchem Vokabelhalt der Linie sie stehen.
import { db } from './db'
import type { Vertrauen } from './vokabeln'

export interface Text {
  de: string
  en: string
}

export interface Beispiel {
  hil: string
  de: string
  en: string
}

export interface Karte {
  titel: Text
  text: Text
  beispiele?: Beispiel[]
  tabelle?: [string, string, string][] // Hiligaynon, deutsch, englisch
  tipp?: Text
}

interface UebungBasis {
  quelle?: string
}

export interface Bausteine extends UebungBasis {
  art: 'bausteine'
  hil: string
  auch?: string[] // weitere richtige Reihenfolgen
  extra?: string[] // zusätzliche falsche Bausteine
  de: string
  en: string
}

export interface Luecke extends UebungBasis {
  art: 'luecke'
  satz: string // mit ___ an der Lücke
  optionen: string[]
  richtig: string
  de: string
  en: string
}

export interface Wahl extends UebungBasis {
  art: 'wahl'
  frage: Text // *…* = Hiligaynon hervorheben
  optionen: (string | Text)[]
  richtig: number
}

export type Uebung = Bausteine | Luecke | Wahl

export interface Grammatik {
  id: string
  stufe: number
  nach_halt: number
  titel: Text
  kurz: Text
  bringt_bei?: string[] // Hilfswörter und Vorsilben (mag-), die danach in Sätzen vorkommen dürfen
  nachgereicht?: boolean // später ergänzt: sperrt niemanden, der schon weiter ist
  karten: Karte[]
  uebungen: Uebung[]
  quellen: string[]
  vertrauen: Vertrauen
  muttersprachler_geprueft: boolean
  notizen?: string
}

const dateien = import.meta.glob<Grammatik>('../data/grammatik/*.json', { eager: true, import: 'default' })

export const alleGrammatik: Grammatik[] = Object.values(dateien).sort(
  (a, b) => a.stufe - b.stufe || a.nach_halt - b.nach_halt,
)

/** Kennung im Lektionslog, damit Punkte, Serie und Abgleich wie bei Lektionen funktionieren. */
export const grammatikLogId = (g: Grammatik) => `g:${g.id}`

/** IDs aller Grammatik-Halte, die schon einmal ganz durchgearbeitet wurden. */
export async function fertigeGrammatik(): Promise<Set<string>> {
  const log = await db.lektionslog.where('id').startsWith('g:').toArray()
  return new Set(log.map((l) => l.lektionId.slice(2)))
}
