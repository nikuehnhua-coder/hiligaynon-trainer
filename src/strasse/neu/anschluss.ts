// Stelle, an der sich etwas in die Szene einhängen kann (zurzeit nur der Stau, src/strasse/stau/).
// Ohne diesen Zusatz verhält sich die Szene genau wie immer.
import type { ReactNode, RefObject } from 'react'
import type { Station } from './stationen'

export interface ZusatzBild {
  /** Bildpunkte je Einheit */
  s: number
  /** Einheit am oberen Rand der Ebenen */
  oben: number
  abstand: number
  /** sichtbare Breite in Einheiten */
  breite: number
  nacht: boolean
  spaet: boolean
  stationen: Station[]
  linie: number
  /** gezeichneter Bereich in Halten */
  fenster: [number, number]
  kamera: () => number
  /** zählt hoch, wenn das Bild umgeblendet wird */
  neu: number
}
export interface SzenenGriff {
  kamera: () => number
  /** Kamera auf diese Stelle (Einheiten); nur zwischen `beginne` und `ende` */
  zeige: (kamera: number) => void
  /** Ab jetzt führt der Zusatz die Kamera; `ruht`: Sie steht irgendwo still, das Leben geht weiter */
  beginne: () => void
  ruht: (ja: boolean) => void
  /** Kamera gehört wieder der Szene und steht am gezeigten Halt */
  ende: () => void
  /** Gezeichneten Bereich setzen, in Halten */
  fenster: (von: number, bis: number) => void
  /** Diese Strecke (Halte) in kleinen Portionen dazuzeichnen, während die Szene weiterlebt; `gezeichnet`: was schon steht */
  vorzeichnen: (von: number, bis: number) => void
  gezeichnet: () => [number, number]
  bild: () => { s: number; abstand: number; breite: number; ziel: number } | null
  /** Darf jetzt gewischt werden? Nicht während der Jeepney fährt oder der Zusatz die Kamera führt */
  wischbar: () => boolean
  /** Der Finger hält die Straße; ab jetzt `zeige`, zum Schluss `gleite`. `richtung`: 1 = zu späteren Halten. Gibt die Stelle zurück, von der aus er zieht:
   *  Gleitet sie noch, ist das ihr Ziel, und der Rest des Weges läuft unter dem Finger weiter */
  fassen: (richtung: number) => number
  /** Weich nach `ziel` gleiten, mit dem Schwung `v` (Einheiten je ms), den sie um `seit` hatte; `halt`: der Halt, der dann gezeigt wird */
  gleite: (ziel: number, v: number, halt?: number, fertig?: () => void, seit?: number) => void
}
export interface Zusatz {
  /** Straße vor dem ersten Halt, in Einheiten */
  vorlauf?: number
  /** ersetzt den Verkehr der Szene */
  verkehr?: (b: ZusatzBild) => ReactNode
  /** direkt vor dem Verkehr, hinter dem Jeepney */
  hinten?: (b: ZusatzBild) => ReactNode
  /** vor dem Jeepney */
  davor?: (b: ZusatzBild) => ReactNode
  /** Lampen, über dem Dunst der Nacht */
  lichter?: (b: ZusatzBild) => ReactNode
  /** ganz vorn, über Schildern und Ufer */
  vorn?: (b: ZusatzBild) => ReactNode
  griff?: RefObject<SzenenGriff | null>
  /** Linkes Ende, bis zu dem die Kamera kommt (Einheiten, höchstens 0): Dort steht das Ende des Staus */
  links?: () => number
}
