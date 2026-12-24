// Wo die Fahrzeuge stehen: vom Heck des Jeepneys nach links, mit freien Zebrastreifen und ohne hohe Wagen vor Wartehäuschen.
import { FAHRBAHN, MAUER } from '../neu/strasse'
import { launeVon, wuerfel, type Stau, type Wartender } from './logik'
import { ROLLEN, type Rolle } from './rollen'

/** Rollfläche der vorderen Spur (Jeepney und Stau) und der Gegenspur */
export const SPUR_VORN = (FAHRBAHN + MAUER) / 2 + 8
export const SPUR_GEGEN = FAHRBAHN + 11
/** höher darf vor einem Wartehäuschen nichts stehen: Sonst verschwindet, wer dort sitzt */
export const HOCH = 46
export const JEEP_HECK = -62
const ABSTAND = 13

export interface Platz extends Wartender { x: number; l: number; r: number; h: number; laune: number }
/** Zwischendinge in den Lücken: Verkäufer und Zuschauer */
export interface Luecke { x: number; breite: number; nr: number }
export interface Aufstellung { plaetze: Platz[]; luecken: Luecke[]; /** linkes Ende */ ende: number; laenge: number }

export interface Strecke {
  /** Mitte des Halts, an dem der Jeepney steht */
  halt: number
  zebras: number[]
  haeuschen: number[]
}
const ZEBRA = 19
const HAEUSCHEN = 37

export function aufstellen(stau: Stau, { halt, zebras, haeuschen }: Strecke): Aufstellung {
  const w = wuerfel(stau.seed + 5)
  const plaetze: Platz[] = []
  const luecken: Luecke[] = []
  const laengster = Math.max(0, ...stau.wagen.map((q) => q.w))
  let vorn = halt + JEEP_HECK - 10
  stau.wagen.forEach((q, i) => {
    const o: Rolle = ROLLEN[q.rolle]
    const eng = i && stau.wagen[i - 1].rolle === 'waesche' ? -7 : 0
    const luft = eng || ABSTAND + w() * 9
    // Alle paar Fahrzeuge ein Verkäufer, sobald aus dem Stau ein Dorf geworden ist
    const markt = !eng && i % 5 === 4 && launeVon(9, stau.tage, laengster) >= 4 && q.w > 0.3 ? 62 : 0
    const start = vorn
    let rechts = vorn - (i ? luft + markt : 0)
    for (let k = 0; k < 12; k++) {
      const [a, b] = [rechts - o.r + o.l, rechts]
      const zebra = zebras.find((z) => a < z + ZEBRA && b > z - ZEBRA)
      const haus = o.h > HOCH ? haeuschen.find((z) => a < z + HAEUSCHEN && b > z - HAEUSCHEN) : undefined
      if (zebra === undefined && haus === undefined) break
      rechts = Math.min(rechts, zebra !== undefined ? zebra - ZEBRA : Infinity, haus !== undefined ? haus - HAEUSCHEN : Infinity)
    }
    // Große freie Stellen füllen Verkäufer und Zuschauer, aber nie auf dem Zebrastreifen
    let [oben, unten] = [start - 6, rechts + 6]
    for (const z of zebras) if (z + ZEBRA > unten && z - ZEBRA < oben) { if (oben - z > z - unten) unten = z + ZEBRA; else oben = z - ZEBRA }
    if (oben - unten > 50) luecken.push({ x: (oben + unten) / 2, breite: oben - unten, nr: i })
    plaetze.push({ ...q, x: rechts - o.r, l: o.l, r: o.r, h: o.h, laune: launeVon(q.w, stau.tage, laengster) })
    vorn = rechts - o.r + o.l
  })
  return { plaetze, luecken, ende: plaetze.length ? vorn : halt + JEEP_HECK, laenge: plaetze.length ? halt + JEEP_HECK - vorn : 0 }
}
