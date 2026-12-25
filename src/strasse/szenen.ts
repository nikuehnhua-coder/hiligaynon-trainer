// Was an jedem Halt um das Wahrzeichen herum steht. Die Haltestellen selbst (Ort, Thema, Fortschritt)
// kommen aus dem bestehenden Lernpfad; hier steht nur, was gezeichnet wird. Orte ohne Eintrag
// bekommen eine ruhige Standard-Deko, damit neue Halte ohne Umbau funktionieren.
import type { Einheit } from '../lernpfad'
import { halteDerLinie, linieVon, ortVon } from '../route'
import { einheitTitel } from '../sprache'

import type { Wunsch, Zone } from './strassenzug'
import orteDaten from './orte.json'

/** Zone, Küste und fester Zufallswert pro Ort (nach der echten Geografie, siehe orte.json). */
interface OrtDaten {
  zone: Zone
  kueste: boolean
  saat: number
  /** zweiter Zufallswert, gehört zum Ort: Er sieht gleich aus, egal an welcher Stelle der Strecke er liegt */
  nr?: number
  unsicher?: string
  /** Hafenort: Kaimauer und Anlegestelle statt Strand; fluss: vorn liegt ein Fluss */
  ufer?: 'kai' | 'fluss'
  /** Abnutzung 0–1 (Risse, Flecken, Rost); fehlt sie, gilt PATINA_STANDARD */
  patina?: number
}

/** Abnutzung für Orte ohne eigenen Eintrag (seit Runde 8 an allen Halten). 0 = alles wie neu. */
export const PATINA_STANDARD = 1
const ORT_DATEN = orteDaten as unknown as Record<string, OrtDaten>

/** Gebäude-Wünsche und Straßenleben je Ort; Zone und Küste kommen aus orte.json. */
interface OrtWuensche {
  links?: Wunsch[]
  rechts?: Wunsch[]
  tricycles?: boolean
  imbiss?: boolean
  fiesta?: boolean
}

export interface OrtSzene extends OrtWuensche {
  /** Bestimmt die Bebauung: Stadt dicht und mehrstöckig, Vorort gemischt mit Gärten, Provinz fast nur Natur. */
  zone: Zone
  /** Liegt am Meer: unten Strand und Wasser, sonst Straßenrand. */
  kueste: boolean
  /** Was unten vor der Straße liegt: Strand mit Meer, Hafenkai, Fluss oder (null) der Straßenrand. */
  ufer: 'strand' | 'kai' | 'fluss' | null
  /** Fester Zufallswert: jeder Halt sieht anders aus, aber jedes Mal gleich. */
  saat: number
  nr: number
  /** Abnutzung 0–1: Risse, Flecken, Rost und Flickwerk an Straße und Häusern, Patina am Wahrzeichen. */
  patina: number
}

const ORTE: Record<string, OrtWuensche> = {
  Jaro: {
    links: [
      { art: 'haus', unten: 'botika', stock: 2, b: 50 },
      // niedriges Haus unter dem Haltestellenschild, damit es die Mall nicht verdeckt
      { art: 'haus', unten: 'wohnen', stock: 1, b: 66 },
      { art: 'mall', name: 'Mabuhay Mall' },
    ],
    rechts: [{ art: 'holzhaus' }, { art: 'haus', unten: 'panaderia', stock: 2 }],
    tricycles: true,
    imbiss: true,
    fiesta: true,
  },
  Molo: {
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
    links: [
      { art: 'haus', unten: 'sarisari', stock: 1 },
      { art: 'luecke', inhalt: 'korb', b: 58 },
    ],
    rechts: [{ art: 'luecke', inhalt: 'mango', b: 52 }, { art: 'kapilya' }],
    tricycles: true,
  },
  Arevalo: {
    links: [{ art: 'haus', unten: 'blumen', stock: 2 }],
    rechts: [
      { art: 'haus', unten: 'blumen', stock: 1 },
      { art: 'haus', unten: 'carinderia', stock: 2 },
    ],
    tricycles: true,
    imbiss: true,
  },
  Mambusao: {
    links: [
      { art: 'haus', unten: 'sarisari', stock: 1 },
      { art: 'luecke', inhalt: 'reis', b: 120 },
    ],
    rechts: [{ art: 'luecke', inhalt: 'reis', b: 100 }, { art: 'nipa' }],
    tricycles: true,
  },
}

/** Fester Zufallswert aus einem Namen, falls der Ort nicht in orte.json steht. */
function hash(text: string) {
  let h = 7
  for (const z of text) h = (h * 31 + z.charCodeAt(0)) % 100003
  return h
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
  /** Aufschrift am Jeepney */
  schild: string
  zustand: 'aktuell' | 'fertig' | 'gesperrt'
  szene: OrtSzene
  /** Grammatik-Halt (Eskwelahan): Erklärung statt Lektionen. */
  grammatik: boolean
}

/** Fortschritt eines Halts, wie ihn die App aus den gelernten Wörtern berechnet. */
export interface HaltStand {
  zustand: HaltInfo['zustand']
  geschafft: number
}

/** Alle Halte einer Linie mit allem, was die Szene braucht. Ohne `stand` (Prototyp) gelten alle Halte
 *  vor `aktuell` als geschafft, alle danach als gesperrt. */
export function halteMitSzene(
  linie: number,
  aktuell = 0,
  stand?: (e: Einheit, i: number) => HaltStand,
): HaltInfo[] {
  const halte = halteDerLinie(linie)
  // Eskwelahan-Halte liegen zwischen zwei Orten und übernehmen Zone und Küste vom Ort davor
  let vorher: OrtDaten = { zone: 'vorort', kueste: false, saat: 0 }
  let seit = 0
  return halte.map((e, i) => {
    const ort = ortVon(e)
    const daten = e.grammatik
      ? vorher
      : (ORT_DATEN[ort] ?? { zone: 'vorort', kueste: false, saat: hash(ort) })
    if (!e.grammatik) [vorher, seit] = [daten, 0]
    else seit++
    const nr = (daten.nr ?? i) + seit
    const wuensche = ORTE[ort] ?? {}
    const st = stand?.(e, i)
    return {
      einheit: e,
      ort,
      thema: einheitTitel(e),
      lektionen: e.grammatik ? 1 : e.lektionen.length,
      geschafft: st ? st.geschafft : i < aktuell ? (e.grammatik ? 1 : e.lektionen.length) : 0,
      woerter: e.lektionen.reduce((n, l) => n + l.woerter.length, 0),
      nummer: i + 1,
      vonInsgesamt: halte.length,
      linie: linieVon(linie).name,
      schild: linieVon(linie).schild ?? linieVon(linie).name,
      zustand: st ? st.zustand : i < aktuell ? 'fertig' : i === aktuell ? 'aktuell' : 'gesperrt',
      szene: {
        ...wuensche,
        zone: daten.zone,
        kueste: daten.kueste,
        ufer: daten.ufer ?? (daten.kueste ? 'strand' : null),
        saat: e.grammatik ? daten.saat * 7 + nr : daten.saat,
        nr,
        patina: e.grammatik ? PATINA_STANDARD : (daten.patina ?? PATINA_STANDARD),
      },
      grammatik: !!e.grammatik,
    }
  })
}
