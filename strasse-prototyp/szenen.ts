// Was an jedem Halt um das Wahrzeichen herum steht. Die Haltestellen selbst (Ort, Thema, Fortschritt)
// kommen aus dem bestehenden Lernpfad; hier steht nur, was gezeichnet wird. Orte ohne Eintrag
// bekommen eine ruhige Standard-Deko, damit neue Halte ohne Umbau funktionieren.
import type { Einheit } from '../src/lernpfad'
import { halteDerLinie, linieVon, ortVon } from '../src/route'
import { einheitTitel } from '../src/sprache'

export type DekoArt =
  'palme' | 'palme-klein' | 'mango' | 'busch' | 'busch-bluete' | 'sarisari' | 'nipa' | 'carabao'

export interface SzenenDeko {
  /** Deko im mittleren Hintergrund, von innen nach außen: links und rechts vom Wahrzeichen. */
  links: DekoArt[]
  rechts: DekoArt[]
  /** Fahrzeug am Straßenrand (z. B. ein wartendes Tricycle). */
  strassenrand?: 'tricycle'
}

const DEKO: Record<string, SzenenDeko> = {
  Jaro: {
    links: ['palme', 'busch-bluete', 'sarisari', 'palme-klein', 'mango'],
    rechts: ['mango', 'busch', 'palme', 'nipa', 'carabao', 'palme-klein'],
    strassenrand: 'tricycle',
  },
}

const STANDARD: SzenenDeko = {
  links: ['palme', 'busch', 'nipa', 'palme-klein'],
  rechts: ['mango', 'busch-bluete', 'palme', 'sarisari'],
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
 *  Fortschritt: der erste Halt ist der aktuelle, alle weiteren sind gesperrt. */
export function halteMitSzene(stufe: number): HaltInfo[] {
  const halte = halteDerLinie(stufe)
  return halte.map((e, i) => {
    const ort = ortVon(e)
    return {
      einheit: e,
      ort,
      thema: einheitTitel(e),
      lektionen: e.lektionen.length,
      geschafft: 0,
      woerter: e.lektionen.reduce((n, l) => n + l.woerter.length, 0),
      nummer: i + 1,
      vonInsgesamt: halte.length,
      linie: linieVon(stufe).name,
      zustand: i === 0 ? 'aktuell' : 'gesperrt',
      deko: DEKO[ort] ?? STANDARD,
    }
  })
}
