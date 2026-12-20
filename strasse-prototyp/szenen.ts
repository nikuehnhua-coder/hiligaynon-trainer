// Was an jedem Halt um das Wahrzeichen herum steht. Die Haltestellen selbst (Ort, Thema, Fortschritt)
// kommen aus dem bestehenden Lernpfad; hier steht nur, was gezeichnet wird. Orte ohne Eintrag
// bekommen eine ruhige Standard-Deko, damit neue Halte ohne Umbau funktionieren.
import type { Einheit } from '../src/lernpfad'
import { halteDerLinie, linieVon, ortVon } from '../src/route'
import { einheitTitel } from '../src/sprache'

export type DekoArt =
  | 'palme'
  | 'palme-klein'
  | 'mango'
  | 'busch'
  | 'busch-bluete'
  | 'sarisari'
  | 'nipa'
  | 'carabao'
  | 'bahay'
  | 'bahay-teal'
  | 'laubbaum'
  | 'carinderia'

export interface SzenenDeko {
  /** Deko im mittleren Hintergrund, vom Wahrzeichen aus nach außen. */
  links: DekoArt[]
  rechts: DekoArt[]
  /** Plaza vor dem Wahrzeichen (Balustrade und Laternen). */
  plaza?: boolean
  /** Fahrzeug am Straßenrand (z. B. ein wartendes Tricycle). */
  strassenrand?: 'tricycle'
}

const DEKO: Record<string, SzenenDeko> = {
  Jaro: {
    links: ['palme', 'bahay', 'mango', 'palme-klein', 'laubbaum', 'bahay-teal', 'palme'],
    rechts: ['laubbaum', 'palme', 'sarisari', 'mango', 'nipa', 'carabao', 'palme-klein'],
    plaza: true,
    strassenrand: 'tricycle',
  },
  Molo: {
    links: ['carinderia', 'palme', 'bahay-teal', 'mango', 'palme-klein', 'laubbaum'],
    rechts: ['laubbaum', 'bahay', 'palme', 'sarisari', 'mango', 'palme-klein'],
    plaza: true,
  },
}

const STANDARD: SzenenDeko = {
  links: ['palme', 'nipa', 'mango', 'palme-klein'],
  rechts: ['mango', 'palme', 'sarisari', 'laubbaum'],
}

export interface HaltInfo {
  einheit: Einheit
  ort: string
  thema: string
  lektionen: number
  geschafft: number
  woerter: number
  nummer: number // Position auf der Linie, ab 1
  vonInsgesamt: number
  linie: string
  zustand: 'aktuell' | 'fertig' | 'gesperrt'
  deko: SzenenDeko
}

/** Alle Halte einer Linie mit allem, was die Szene braucht. Im Prototyp gibt es keinen gespeicherten
 *  Fortschritt: alle Halte vor `aktuell` gelten als geschafft, alle danach als gesperrt. */
export function halteMitSzene(stufe: number, aktuell = 0): HaltInfo[] {
  const halte = halteDerLinie(stufe)
  return halte.map((e, i) => {
    const ort = ortVon(e)
    return {
      einheit: e,
      ort,
      thema: einheitTitel(e),
      lektionen: e.lektionen.length,
      geschafft: i < aktuell ? e.lektionen.length : 0,
      woerter: e.lektionen.reduce((n, l) => n + l.woerter.length, 0),
      nummer: i + 1,
      vonInsgesamt: halte.length,
      linie: linieVon(stufe).name,
      zustand: i < aktuell ? 'fertig' : i === aktuell ? 'aktuell' : 'gesperrt',
      deko: DEKO[ort] ?? STANDARD,
    }
  })
}
