// Was an jedem Halt um das Wahrzeichen herum steht. Die Haltestellen selbst (Ort, Thema, Fortschritt)
// kommen aus dem bestehenden Lernpfad; hier steht nur, was gezeichnet wird. Orte ohne Eintrag
// bekommen eine ruhige Standard-Deko, damit neue Halte ohne Umbau funktionieren.
import type { Einheit } from '../src/lernpfad'
import { halteDerLinie, linieVon, ortVon } from '../src/route'
import { einheitTitel } from '../src/sprache'

import type { Wunsch, Zone } from './strassenzug'

export interface OrtSzene {
  /** Bestimmt die Bebauung: Stadt dicht und mehrstöckig, Vorort gemischt mit Gärten, Land fast nur Natur. */
  zone: Zone
  /** Gebäude, die neben dem Wahrzeichen stehen sollen, vom Wahrzeichen aus nach außen. */
  links?: Wunsch[]
  rechts?: Wunsch[]
  /** Leben auf dem Gehweg und über der Straße. */
  tricycles?: boolean
  imbiss?: boolean
  fiesta?: boolean
}

const ORTE: Record<string, OrtSzene> = {
  Jaro: {
    zone: 'stadt',
    links: [
      { art: 'haus', unten: 'botika', stock: 2, b: 50 },
      { art: 'mall', name: 'Mabuhay Mall' },
    ],
    rechts: [{ art: 'holzhaus' }, { art: 'haus', unten: 'panaderia', stock: 2 }],
    tricycles: true,
    imbiss: true,
    fiesta: true,
  },
  Molo: {
    zone: 'stadt',
    links: [
      { art: 'haus', unten: 'carinderia', name: 'Pancit Molo House', stock: 2, b: 56 },
      { art: 'haus', unten: 'sarisari', stock: 2 },
    ],
    rechts: [
      { art: 'holzhaus', teal: true },
      { art: 'haus', unten: 'pfandhaus', stock: 3 },
    ],
    imbiss: true,
    fiesta: true,
  },
  Eskwelahan: {
    zone: 'vorort',
    links: [
      { art: 'haus', unten: 'sarisari', stock: 1 },
      { art: 'luecke', inhalt: 'korb', b: 58 },
    ],
    rechts: [{ art: 'luecke', inhalt: 'mango', b: 52 }, { art: 'kapilya' }],
    tricycles: true,
  },
}

const STANDARD: OrtSzene = { zone: 'stadt' }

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
  szene: OrtSzene
  /** Grammatik-Halt (Eskwelahan): Erklärung statt Lektionen. */
  grammatik: boolean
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
      lektionen: e.grammatik ? 1 : e.lektionen.length,
      geschafft: i < aktuell ? (e.grammatik ? 1 : e.lektionen.length) : 0,
      woerter: e.lektionen.reduce((n, l) => n + l.woerter.length, 0),
      nummer: i + 1,
      vonInsgesamt: halte.length,
      linie: linieVon(stufe).name,
      zustand: i < aktuell ? 'fertig' : i === aktuell ? 'aktuell' : 'gesperrt',
      szene: ORTE[ort] ?? STANDARD,
      grammatik: !!e.grammatik,
    }
  })
}
