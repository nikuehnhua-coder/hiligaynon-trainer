// Wer wo steht: vom Heck des Jeepneys nach links. Kurzer Stau halbwegs ordentlich, langer Stau Stoßstange an Stoßstange: versetzt, mit
// Füllfahrzeugen, Motorrädern am vorderen Rand und zwischen den Spuren und jemandem, der auf der Gegenspur festsitzt.
// Alles hängt nur vom Fahrzeug selbst ab (seiner Nummer im Stau), damit nach einer Lektion der Rest derselbe bleibt.
import { FAHRBAHN, MAUER } from '../neu/strasse'
import { launeVon, stufeVon, wuerfel, type Stau, type Wartender } from './logik'
import { ROLLEN, type Rolle } from './rollen'

/** Rollfläche der vorderen Spur (Jeepney und Stau) und der Gegenspur */
export const SPUR_VORN = (FAHRBAHN + MAUER) / 2 + 8
export const SPUR_GEGEN = FAHRBAHN + 11
/** höher darf vor einem Wartehäuschen nichts stehen: Sonst verschwindet, wer dort sitzt */
export const HOCH = 46
export const JEEP_HECK = -62

/** `dy`: weiter vorn (+) oder Richtung Gegenspur (−). Wer weiter vorn steht, verdeckt */
export interface Platz extends Wartender { x: number; dy: number; l: number; r: number; h: number; laune: number }
export type Fuellart = 'krad' | 'trio' | 'rad' | 'tri' | 'auto' | 'kombi' | 'van' | 'jeep'
export interface Fueller {
  id: string
  /** Fahrzeug, zu dem es gehört: kommt und fährt mit ihm */
  von: string
  art: Fuellart
  /** in der Reihe, am vorderen Rand, zwischen den Spuren, auf der Gegenspur */
  lage: 'reihe' | 'vorn' | 'hinten' | 'gegen'
  x: number; dy: number; l: number; r: number; h: number; laune: number; saat: number
}
/** Zwischendinge in den Lücken: Verkäufer und Zuschauer */
export interface Luecke { x: number; breite: number; nr: number }
export interface Aufstellung { plaetze: Platz[]; fueller: Fueller[]; luecken: Luecke[]; /** Zebrastreifen, auf denen jemand steht: Fußgänger zwängen sich vorbei */ gaenger: number[]; /** linkes Ende */ ende: number; laenge: number; stufe: number }

export interface Strecke {
  /** Mitte des Halts, an dem der Jeepney steht */
  halt: number
  zebras: number[]
  haeuschen: number[]
}
export const ZEBRA = 19
export const HAEUSCHEN = 37
export const FUELLMASS: Record<Fuellart, [number, number, number]> = {
  krad: [-19, 20, 36], trio: [-37, 20, 38], rad: [-16, 18, 34], tri: [-26, 24, 42], auto: [-40, 41, 34], kombi: [-40, 41, 34], van: [-45, 46, 46], jeep: [-62, 62, 54],
}
/** ähnliche Formen stehen nicht nebeneinander */
const FORM: Partial<Record<string, string>> = { hahn: 'tri', lola: 'tri', hochzeit: 'auto', schach: 'auto', streit: 'auto', dachhahn: 'auto', friseur: 'auto', team: 'van', zumba: 'van', karaoke: 'jeep', karten: 'jeep', paar: 'krad', trio: 'krad', rad: 'krad', kombi: 'auto' }
/** Lackfarbe als Nummer (wie in wagen.tsx), damit keine zwei gleichfarbigen Autos beieinander stehen */
const FARBE: Partial<Record<string, number>> = { hochzeit: 3, team: 3, schach: 6, dachhahn: 1, ziegen: 0, melonen: 2, streit: 4, zumba: 1, friseur: 5, koch: 4, rohr: 4 }
const farbe = (f: Fueller) => (f.art === 'van' ? [3, 3, 2, 1][f.saat % 4] : f.saat % 7)
const form = (a: string) => FORM[a] ?? a

export function aufstellen(stau: Stau, { halt, zebras, haeuschen }: Strecke): Aufstellung {
  const plaetze: Platz[] = []
  const fueller: Fueller[] = []
  const luecken: Luecke[] = []
  const laengster = Math.max(0, ...stau.wagen.map((q) => q.w))
  const stufe = stau.wagen.length ? stufeVon(Math.max(stau.tage, laengster)) : 0
  const eng = stufe >= 3
  let vorn = halt + JEEP_HECK
  let zuletzt = { form: 'jeep', dy: 0 }
  let vorne = Infinity
  /** Sucht Platz links von `rechts`; wo Zebrastreifen frei bleiben oder ein Wartehäuschen verdeckt würde, weiter hinten */
  const suche = (l: number, r: number, h: number, rechts: number) => {
    for (let k = 0; k < 12; k++) {
      const [a, b] = [rechts - r + l, rechts]
      const zebra = eng ? undefined : zebras.find((z) => a < z + ZEBRA && b > z - ZEBRA)
      const haus = h > HOCH ? haeuschen.find((z) => a < z + HAEUSCHEN && b > z - HAEUSCHEN) : undefined
      if (zebra === undefined && haus === undefined) break
      rechts = Math.min(rechts, zebra !== undefined ? zebra - ZEBRA : Infinity, haus !== undefined ? haus - HAEUSCHEN : Infinity)
    }
    return rechts
  }
  stau.wagen.forEach((q, i) => {
    const o: Rolle = ROLLEN[q.rolle]
    const nr = Number(q.id.split('-').pop())
    const w = wuerfel(stau.seed + nr * 1013 + 5)
    const wurf = Array.from({ length: 16 }, w)
    const laune = launeVon(q.w, stau.tage, laengster)
    const leine = i > 0 && stau.wagen[i - 1].rolle === 'waesche'
    /** Abstand zum Vordermann: Überlappen darf nur, wer deutlich versetzt steht */
    const luft = (z: number, dy: number) => {
      const a = stufe < 2 ? 9 + z * 9 : stufe === 2 ? 5 + z * 8 : stufe === 3 ? 1 + z * z * 8 : -7 + z * 10
      return Math.max(a, Math.abs(dy - zuletzt.dy) >= 3 ? -7 : 1.5, i || fueller.length ? -99 : 5)
    }
    const versatz = (z: number) => {
      const weit = stufe < 2 ? 1 : stufe === 2 ? 2.2 : stufe === 3 ? 3.6 : 5
      const seite = zuletzt.dy > 0.5 ? -1 : zuletzt.dy < -0.5 ? 1 : z < 0.5 ? -1 : 1
      return Math.round(seite * weit * (0.55 + 0.45 * z) * (seite > 0 ? 0.8 : 1) * 10) / 10
    }
    const dazu = (art: Fuellart, lage: Fueller['lage'], k: number, x: number, dy: number) => {
      const [l, r, h] = FUELLMASS[art]
      fueller.push({ id: `${q.id}:${lage[0]}${k}`, von: q.id, art, lage, x, dy, l, r, h, laune, saat: 1 + ((q.saat * 5 + k * 11 + lage.length * 3) % 89) })
    }
    /** Füllfahrzeug in der Reihe, höchstens bis `grenze` nach links */
    const fuelle = (z: number, k: number, grenze = -Infinity) => {
      const zulaessig = (['auto', 'tri', 'kombi', 'krad', 'van', 'tri', 'jeep', 'auto', 'trio'] as const).filter((a) => form(a) !== zuletzt.form && (grenze > -Infinity || form(a) !== form(q.rolle)))
      const dy = versatz(z)
      const l = [...zulaessig.slice(Math.floor(z * 9) % zulaessig.length), ...zulaessig, 'krad' as const]
      for (const art of l) {
        const [li, re, h] = FUELLMASS[art]
        const rechts = vorn - luft((z * 7.3) % 1, dy)
        if (suche(li, re, h, rechts) !== rechts || rechts - re + li < grenze) continue
        dazu(art, 'reihe', k, rechts - re, dy)
        vorn = rechts - re + li
        zuletzt = { form: form(art), dy }
        return true
      }
      return false
    }
    // Manchmal steht gleich hinter dem Jeepney jemand anderes als sonst
    if (!leine && (i ? wurf[0] < [0, 0, 0, 0.4, 0.5, 0.52][stufe] : stufe >= 4 && wurf[0] < 0.5)) fuelle(wurf[1], 0)
    if (!leine && i && stufe === 5 && wurf[2] < 0.1) fuelle(wurf[3], 1)
    // Zweimal im ganzen Stau eine echte Lücke, und immer mit Grund: Dort verkauft jemand
    const markt = !leine && laune >= 4 && (nr === 6 || nr === 15) ? 54 : 0
    const dy = leine || q.rolle === 'waesche' ? 0 : i ? versatz(wurf[4]) : Math.round((wurf[4] - 0.5) * (eng ? 5 : 2) * 10) / 10
    const start = vorn
    let rechts = suche(o.l, o.r, o.h, vorn - (leine ? -7 : luft(wurf[5], dy)) - markt)
    // Hohe Wagen verdecken kein Wartehäuschen: Davor stellen sich niedrige, damit kein Loch bleibt
    if (stufe >= 2 && !markt) for (const k of [2, 3, 4, 5]) if (vorn - rechts <= 44 || !fuelle(wurf[k + 4], k, rechts)) break
    let [oben, unten] = [(markt ? start : vorn) - 5, rechts + 5]
    for (const z of zebras) if (!eng && z + ZEBRA > unten && z - ZEBRA < oben) { if (oben - z > z - unten) unten = z + ZEBRA; else oben = z - ZEBRA }
    if (oben - unten > 42) luecken.push({ x: (oben + unten) / 2, breite: oben - unten, nr: i })
    const x = rechts - o.r
    plaetze.push({ ...q, x, dy, l: o.l, r: o.r, h: o.h, laune })
    // Am vorderen Rand, halb auf dem Gehweg: drängeln sich an der Naht zwischen zwei Fahrzeugen durch
    const naht = x + o.r + 3
    if ((wurf[10] < [0, 0, 0.12, 0.38, 0.6, 0.85][stufe] || (!i && eng)) && !markt && !leine) {
      const art: Fuellart = stufe >= 4 && wurf[11] < 0.3 ? 'trio' : wurf[11] > 0.88 ? 'rad' : 'krad'
      const [l, r] = FUELLMASS[art]
      // Beim Vordersten bis dicht ans Heck des Jeepneys
      const mitte = Math.min(naht + (wurf[12] - 0.5) * 16, vorne - r - 6, halt + JEEP_HECK - r - 1)
      if (mitte > x + o.l + 6 && (!i || mitte + r < halt + JEEP_HECK - 4)) { dazu(art, 'vorn', 0, mitte, 6.5 + wurf[13] * 1.6); vorne = mitte + l }
    }
    // Zwischen den Spuren: Über niedrigen Dächern sieht man noch die Fahrer
    const niedrig = o.h < 43
    if (wurf[14] < [0, 0, 0, 0.3, 0.55, 0.8][stufe] && i) dazu(wurf[11] < 0.7 ? 'krad' : 'tri', 'hinten', 0, niedrig ? x + (wurf[15] - 0.5) * 26 : naht, -9.5)
    // Einer wollte schlauer sein, zog auf die Gegenspur und kommt nicht mehr hinein
    if ((stufe >= 4 && nr % 11 === 3) || (stufe === 5 && nr % 11 === 9)) { const f = fueller.at(-1); if (f?.lage === 'hinten' && f.von === q.id) fueller.pop(); dazu(nr % 2 ? 'auto' : 'kombi', 'gegen', 0, naht - 12, -14) }
    vorn = x + o.l
    zuletzt = { form: form(q.rolle), dy }
  })
  // Von hinten nach vorn, damit nach einer Lektion niemand umlackiert wird
  const letzte: number[] = []
  for (const p of [...plaetze, ...fueller.filter((f) => f.art === 'auto' || f.art === 'kombi' || f.art === 'van')].sort((a, b) => a.x - b.x)) {
    if ('art' in p) while (letzte.includes(farbe(p))) p.saat++
    const n = 'art' in p ? farbe(p) : FARBE[p.rolle]
    if (n !== undefined) { letzte.push(n); if (letzte.length > 2) letzte.shift() }
  }
  const belegt = (z: number) => [...plaetze, ...fueller.filter((f) => f.lage === 'reihe')].some((p) => p.x + p.l < z + ZEBRA && p.x + p.r > z - ZEBRA)
  return { plaetze, fueller, luecken, gaenger: eng ? zebras.filter((z) => z < halt + JEEP_HECK && z > vorn && belegt(z)) : [], ende: plaetze.length ? vorn : halt + JEEP_HECK, laenge: plaetze.length ? halt + JEEP_HECK - vorn : 0, stufe }
}
/** Anteil leeren Asphalts zwischen Heck des Jeepneys und Stauende */
export function leererAsphalt(auf: Aufstellung) {
  if (!auf.plaetze.length) return 1
  const l = [...auf.plaetze, ...auf.fueller].map((p): [number, number] => [p.x + p.l, p.x + p.r]).sort((a, b) => a[0] - b[0])
  let [leer, bis] = [0, auf.ende]
  for (const [a, b] of l) { if (a > bis) leer += a - bis; bis = Math.max(bis, b) }
  return (leer + Math.max(0, auf.ende + auf.laenge - bis)) / auf.laenge
}
