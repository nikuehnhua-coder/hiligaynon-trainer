// Lädt automatisch alle JSON-Dateien aus data/ – neue Wörter brauchen keine Codeänderung.
export type Nutzung = 'alltag' | 'formell' | 'veraltet' | 'ersetzt'
export type Vertrauen = 'hoch' | 'mittel' | 'niedrig'

export interface Wort {
  id: string
  hil: string
  en: string
  de: string
  wortart?: string | null
  wurzel?: string | null
  affixe?: string | null
  beispiel_hil?: string | null
  beispiel_en?: string | null
  thema: string
  stufe: number
  nutzung: Nutzung
  stattdessen?: string | null
  quellen: string[]
  vertrauen: Vertrauen
  muttersprachler_geprueft: boolean
  audio?: string | null
  notizen?: string | null
}

const dateien = import.meta.glob<Wort[]>('../data/*.json', { eager: true, import: 'default' })

export const alleWoerter: Wort[] = Object.keys(dateien)
  .sort()
  .flatMap((pfad) => dateien[pfad])
  .sort((a, b) => a.stufe - b.stufe) // stabil: innerhalb einer Stufe bleibt die Reihenfolge der Datei

export const wortNachId = new Map(alleWoerter.map((w) => [w.id, w]))

/** Aus welcher Datei in data/ ein Wort stammt (ohne .json), z. B. „stufe2-4-zusatzlisten“. */
export const wortDatei = new Map(
  Object.entries(dateien).flatMap(([pfad, ws]) =>
    ws.map((w) => [w.id, pfad.split('/').pop()!.replace('.json', '')]),
  ),
)
