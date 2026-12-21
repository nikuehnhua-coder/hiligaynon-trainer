// Erzeugt die Häuserzeilen entlang der Strecke aus dem Zonentyp jedes Halts. Alles ist
// vorhersagbar zufällig (gleiche Eingabe → gleiche Straße), damit sich beim Neuladen nichts ändert.
// Wünsche pro Ort (z. B. eine Mall neben dem Wahrzeichen) werden zuerst gesetzt, der Rest wird
// passend zur Zone aufgefüllt.
import { mische, type Dachform, type Erdgeschoss, type HausPlan, type Ware } from './gebaeude'

export type Zone = 'stadt' | 'vorort' | 'provinz'

export type LueckenInhalt =
  'mango' | 'platz' | 'garten' | 'korb' | 'wiese' | 'palmen' | 'gasse' | 'banane' | 'reis' | 'bambus'

export type Bau =
  | { art: 'haus'; plan: HausPlan }
  | { art: 'holzhaus'; b: number; dach: string; holz: string }
  | { art: 'kapilya'; b: number }
  | { art: 'mall'; b: number; name: string }
  | { art: 'nipa'; b: number }
  | { art: 'luecke'; b: number; inhalt: LueckenInhalt; saat: number }

/** Ein Gebäude oder eine Lücke in der Zeile; x ist die Mitte. */
export interface Platz {
  x: number
  bau: Bau
}

/** Was an einem Ort neben dem Wahrzeichen stehen soll (vom Wahrzeichen aus nach außen). */
export type Wunsch =
  | { art: 'haus'; unten: Erdgeschoss; name?: string; stock?: number; ware?: Ware; b?: number }
  | { art: 'holzhaus'; teal?: boolean }
  | { art: 'kapilya' }
  | { art: 'nipa' }
  | { art: 'mall'; name: string }
  | { art: 'luecke'; inhalt: LueckenInhalt; b?: number }

function zufall(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

/* ---------------- fließender Übergang zwischen zwei Zonen ---------------- */

const DICHTE: Record<Zone, number> = { stadt: 0, vorort: 1, provinz: 2 }
const NACH_DICHTE: Zone[] = ['stadt', 'vorort', 'provinz']

/**
 * Zone an der Stelle t zwischen zwei Halten (0 = linker Halt, 1 = rechter Halt). Nahe am Halt gilt
 * dessen Zone, dazwischen gleitet die Bebauungsdichte (Stadt → Vorort → Provinz) langsam hinüber.
 * w ist ein Würfelwurf (0–1): Am Übergang mischen sich die Zonen, statt an einer Linie umzuspringen.
 */
export function zoneZwischen(links: Zone, rechts: Zone, t: number, w: number): Zone {
  if (links === rechts) return links
  const u = Math.min(1, Math.max(0, (t - 0.12) / 0.76))
  const s = u * u * (3 - 2 * u)
  const d = DICHTE[links] + (DICHTE[rechts] - DICHTE[links]) * s
  const unten = Math.floor(d)
  return NACH_DICHTE[Math.min(2, w < d - unten ? unten + 1 : unten)]
}

function folge(saat: number) {
  let i = 0
  return () => zufall(saat * 977.3 + i++ * 7.31)
}

type Wuerfel = () => number

function waehle<T>(r: Wuerfel, gewichte: [T, number][]): T {
  const summe = gewichte.reduce((s, [, g]) => s + g, 0)
  let w = r() * summe
  for (const [wert, g] of gewichte) {
    w -= g
    if (w <= 0) return wert
  }
  return gewichte[gewichte.length - 1][0]
}

export const WANDFARBEN = [
  '#f3ead6',
  '#cfe5dc',
  '#f1dfa6',
  '#eebfa6',
  '#c9dde6',
  '#ddd0e2',
  '#a9d4cc',
  '#f6f1e4',
  '#e7d3b0',
  '#f4c9a8',
]
export const BAMBUS = ['#dcc596', '#cfb27c', '#e3d2a8']
export const DACHFARBEN = ['#a5573c', '#2f7f80', '#7d8f99', '#9b2f3a', '#5f8a6a', '#b57a4a']

// Erfundene, typisch klingende Namen (keine echten Marken)
const NAMEN: Partial<Record<Erdgeschoss, string[]>> = {
  sarisari: [
    "Lorna's Sari-Sari Store",
    "Nene's Store",
    'JR Sari-Sari Store',
    'Inday Store',
    "Dodong's Store",
    "Baby's Sari-Sari",
  ],
  blumen: ["Rosa's Flower Shop", 'Lirio Flowers & Wreaths', 'Villa Flower Shop'],
  carinderia: ['Tita Belen Eatery', "Inday's Carinderia", 'Nanay Puring Eatery', "Lolo Ben's Eatery"],
  panaderia: ['Panaderia Sta. Rita', 'Golden Crust Bakery', 'Pan de Sal Bakery'],
  botika: ['Botika San Roque', 'Farmacia Sta. Cruz'],
  pfandhaus: ['Golden Key Pawnshop', 'Tres Rosas Pawnshop'],
  bank: ['Sampaguita Savings Bank', 'Bayanihan Bank'],
}
const LAEDEN: [string, Ware][] = [
  ['Water Refilling Station', 'wasser'],
  ['Vulcanizing Shop', 'reifen'],
  ['Ukay-Ukay', 'kleider'],
  ['Cellphone Repair · Load', 'handy'],
  ['Mabuhay Hardware', 'allerlei'],
  ['RJ General Merchandise', 'allerlei'],
  ['Printing · Photocopy', 'allerlei'],
]

interface ZonenRegel {
  unten: [Erdgeschoss, number][]
  stock: [number, number][]
  dach: [Dachform, number][]
  luecke: number
  holzhaus: number
  inhalte: [LueckenInhalt, number][]
}

const REGELN: Record<Zone, ZonenRegel> = {
  stadt: {
    unten: [
      ['laden', 22],
      ['sarisari', 12],
      ['carinderia', 9],
      ['panaderia', 8],
      ['botika', 7],
      ['pfandhaus', 7],
      ['bank', 5],
      ['wohnen', 16],
      ['garage', 6],
    ],
    stock: [
      [1, 0.12],
      [2, 0.5],
      [3, 0.38],
    ],
    dach: [
      ['flach', 0.4],
      ['wellblech', 0.32],
      ['walm', 0.16],
      ['giebel', 0.12],
    ],
    luecke: 0.1,
    holzhaus: 0.07,
    inhalte: [
      ['platz', 1],
      ['mango', 1],
    ],
  },
  vorort: {
    unten: [
      ['wohnen', 44],
      ['sarisari', 18],
      ['carinderia', 7],
      ['laden', 10],
      ['garage', 14],
      ['panaderia', 4],
    ],
    stock: [
      [1, 0.72],
      [2, 0.28],
    ],
    dach: [
      ['wellblech', 0.5],
      ['giebel', 0.25],
      ['walm', 0.17],
      ['flach', 0.08],
    ],
    luecke: 0.4,
    holzhaus: 0.05,
    inhalte: [
      ['garten', 3],
      ['korb', 1.4],
      ['mango', 2],
      ['banane', 1.4],
      ['wiese', 1],
    ],
  },
  provinz: {
    unten: [
      ['wohnen', 4],
      ['sarisari', 1],
    ],
    stock: [[1, 1]],
    dach: [
      ['giebel', 0.55],
      ['wellblech', 0.45],
    ],
    luecke: 0.62,
    holzhaus: 0,
    inhalte: [
      ['reis', 3],
      ['bambus', 2],
      ['palmen', 1.6],
      ['wiese', 1.4],
      ['banane', 1],
      ['mango', 0.8],
    ],
  },
}

// Läden, die es pro Straßenabschnitt höchstens einmal gibt
const EINMALIG = new Set<Erdgeschoss>(['carinderia', 'panaderia', 'botika', 'pfandhaus', 'bank'])
const MINDESTBREITE: Partial<Record<Erdgeschoss, number>> = {
  sarisari: 50,
  carinderia: 54,
  bank: 56,
  panaderia: 48,
  laden: 46,
}

/** Merkt sich, welche Namen schon vergeben sind, damit sie sich nicht direkt wiederholen. */
export class Namensliste {
  private zaehler = new Map<string, number>()
  naechster<T>(art: string, liste: T[], start: number): T {
    const n = this.zaehler.get(art) ?? Math.floor(start * liste.length)
    this.zaehler.set(art, n + 1)
    return liste[n % liste.length]
  }
}

function hausPlan(
  r: Wuerfel,
  zone: Zone,
  namen: Namensliste,
  vergeben: Set<Erdgeschoss>,
  vorgabe?: { unten?: Erdgeschoss; name?: string; stock?: number; ware?: Ware; b?: number },
): HausPlan {
  const regel = REGELN[zone]
  const stock = vorgabe?.stock ?? waehle(r, regel.stock)
  let unten = vorgabe?.unten ?? waehle(r, regel.unten)
  if (!vorgabe?.unten && EINMALIG.has(unten) && vergeben.has(unten)) unten = r() < 0.5 ? 'wohnen' : 'laden'
  vergeben.add(unten)
  const spanne = stock === 1 ? [42, 62] : stock === 2 ? [46, 72] : [54, 78]
  let b = vorgabe?.b ?? spanne[0] + r() * (spanne[1] - spanne[0])
  if (vorgabe?.b === undefined) b = Math.max(b, MINDESTBREITE[unten] ?? 40)
  let name = vorgabe?.name ?? ''
  let ware: Ware = vorgabe?.ware ?? 'allerlei'
  if (unten === 'laden' && !vorgabe?.name) [name, ware] = namen.naechster('laden', LAEDEN, r())
  else if (!name && NAMEN[unten]) name = namen.naechster(unten, NAMEN[unten]!, r())
  const dach = stock >= 3 && r() < 0.6 ? 'flach' : waehle(r, regel.dach)
  const einfach = zone === 'provinz' && r() < 0.6 // Bambuswände und Nipa-Dach
  return {
    b,
    stock,
    farbe: einfach
      ? BAMBUS[Math.floor(r() * BAMBUS.length)]
      : WANDFARBEN[Math.floor(r() * WANDFARBEN.length)],
    dachFarbe: einfach ? '#b99a5e' : DACHFARBEN[Math.floor(r() * DACHFARBEN.length)],
    dach,
    unten,
    name,
    ware,
    klima: stock >= 2 && r() < 0.65,
    waesche: stock >= 2 && r() < 0.35,
    ventilator: r() < 0.3,
    tank: dach === 'flach' && r() < 0.55,
    korb: zone !== 'stadt' && stock === 1 && r() < 0.2,
    saat: Math.floor(r() * 1000),
  }
}

export function breite(bau: Bau) {
  return bau.art === 'haus' ? bau.plan.b : bau.b
}

function mitBreite(
  bau: Bau,
  b: number,
  r: Wuerfel,
  zone: Zone,
  namen: Namensliste,
  vergeben: Set<Erdgeschoss>,
): Bau {
  if (bau.art === 'luecke') return { ...bau, b }
  if (bau.art === 'haus') {
    const min = MINDESTBREITE[bau.plan.unten] ?? 40
    if (b >= min) return { art: 'haus', plan: { ...bau.plan, b } }
  }
  if (b < 30) return { art: 'luecke', b, inhalt: 'gasse', saat: Math.floor(r() * 1000) }
  return { art: 'haus', plan: hausPlan(r, zone, namen, vergeben, { unten: 'wohnen', b }) }
}

function ausWunsch(w: Wunsch, r: Wuerfel, zone: Zone, namen: Namensliste, vergeben: Set<Erdgeschoss>): Bau {
  switch (w.art) {
    case 'haus':
      return { art: 'haus', plan: hausPlan(r, zone, namen, vergeben, w) }
    case 'holzhaus':
      return {
        art: 'holzhaus',
        b: 70,
        dach: w.teal ? '#1b7a7f' : '#9b2f3a',
        holz: w.teal ? '#9a6a45' : '#8a5a3b',
      }
    case 'kapilya':
      return { art: 'kapilya', b: 56 }
    case 'nipa':
      return { art: 'nipa', b: 56 + r() * 8 }
    case 'mall':
      return { art: 'mall', b: 210, name: w.name }
    case 'luecke':
      return { art: 'luecke', b: w.b ?? 64, inhalt: w.inhalt, saat: Math.floor(r() * 1000) }
  }
}

function zufaelligerBau(
  r: Wuerfel,
  zone: Zone,
  namen: Namensliste,
  vergeben: Set<Erdgeschoss>,
  nachLuecke: boolean,
): Bau {
  const regel = REGELN[zone]
  if (!nachLuecke && r() < regel.luecke)
    return {
      art: 'luecke',
      b: zone === 'provinz' ? 60 + r() * 70 : 44 + r() * 46,
      inhalt: waehle(r, regel.inhalte),
      saat: Math.floor(r() * 1000),
    }
  if (zone === 'provinz') {
    if (r() < 0.08 && !vergeben.has('kapilya' as Erdgeschoss)) {
      vergeben.add('kapilya' as Erdgeschoss)
      return { art: 'kapilya', b: 56 }
    }
    if (r() < 0.5) return { art: 'nipa', b: 52 + r() * 12 }
  }
  if (r() < regel.holzhaus) return ausWunsch({ art: 'holzhaus', teal: r() < 0.5 }, r, zone, namen, vergeben)
  return { art: 'haus', plan: hausPlan(r, zone, namen, vergeben) }
}

export interface Seite {
  zone: Zone
  wuensche: Wunsch[]
}

/**
 * Füllt den Abschnitt [von, bis] lückenlos: links beginnen die Wünsche der linken Seite (vom
 * linken Wahrzeichen nach rechts), rechts die der rechten Seite (vom rechten Wahrzeichen nach links),
 * dazwischen passende Häuser der jeweils näheren Zone. Das letzte Stück wird eingepasst.
 */
export function fuelle(
  von: number,
  bis: number,
  links: Seite | null,
  rechts: Seite | null,
  saat: number,
  namen = new Namensliste(),
): Platz[] {
  const r = folge(saat)
  const vergeben = new Set<Erdgeschoss>()
  const plaetze: Platz[] = []
  let a = von
  let e = bis
  // Wünsche abwechselnd von beiden Seiten setzen, damit beide Orte ihr wichtigstes Gebäude bekommen
  const lw = links?.wuensche ?? []
  const rw = rechts?.wuensche ?? []
  let linksOffen = true
  let rechtsOffen = true
  for (let k = 0; k < Math.max(lw.length, rw.length); k++) {
    if (linksOffen && k < lw.length) {
      const bau = ausWunsch(lw[k], r, links!.zone, namen, vergeben)
      if (a + breite(bau) > e) linksOffen = false
      else {
        plaetze.push({ x: a + breite(bau) / 2, bau })
        a += breite(bau)
      }
    }
    if (rechtsOffen && k < rw.length) {
      const bau = ausWunsch(rw[k], r, rechts!.zone, namen, vergeben)
      if (e - breite(bau) < a) rechtsOffen = false
      else {
        plaetze.push({ x: e - breite(bau) / 2, bau })
        e -= breite(bau)
      }
    }
  }
  let nachLuecke = false
  while (e - a > 0.5) {
    const rest = e - a
    // Zone an der Mitte des nächsten Hauses (ungefähr 30 weiter), zwischen zwei Halten fließend
    const t = (a + 30 - von) / Math.max(1, bis - von)
    const zone =
      links && rechts
        ? zoneZwischen(links.zone, rechts.zone, t, r())
        : ((links ?? rechts)?.zone ?? 'stadt')
    let bau: Bau | null = rest < 30 ? null : zufaelligerBau(r, zone, namen, vergeben, nachLuecke)
    if (!bau) bau = { art: 'luecke', b: rest, inhalt: 'gasse', saat: Math.floor(r() * 1000) }
    else if (breite(bau) > rest || rest - breite(bau) < 30)
      bau = mitBreite(bau, rest <= 92 ? rest : Math.max(40, rest - 40), r, zone, namen, vergeben)
    plaetze.push({ x: a + breite(bau) / 2, bau })
    a += breite(bau)
    nachLuecke = bau.art === 'luecke'
  }
  return plaetze
}

/**
 * Sorgt dafür, dass sich benachbarte Gebäude nie wiederholen: gleiche Farbe, gleicher Laden oder
 * gleiche Form direkt nebeneinander werden abgewandelt. Erwartet die Zeile von links nach rechts.
 */
export function entdoppeln(zeile: Platz[], saat: number) {
  const r = folge(saat + 0.5)
  const andere = (liste: string[], meiden: (string | undefined)[]) => {
    const frei = liste.filter((f) => !meiden.includes(f))
    return frei[Math.floor(r() * frei.length)] ?? liste[0]
  }
  for (let i = 1; i < zeile.length; i++) {
    const a = zeile[i - 1].bau
    const b = zeile[i].bau
    const danach = zeile[i + 1]?.bau
    const farbeDanach = danach?.art === 'haus' ? danach.plan.farbe : undefined
    if (a.art === 'haus' && b.art === 'haus') {
      const p = b.plan
      const liste = BAMBUS.includes(p.farbe) ? BAMBUS : WANDFARBEN
      if (p.farbe === a.plan.farbe || p.farbe === farbeDanach)
        p.farbe = andere(liste, [a.plan.farbe, farbeDanach])
      if (p.dachFarbe === a.plan.dachFarbe && p.dachFarbe !== '#b99a5e')
        p.dachFarbe = andere(DACHFARBEN, [a.plan.dachFarbe])
      if (p.unten === a.plan.unten) {
        // gleicher Typ direkt nebeneinander: Form und Höhe deutlich anders machen
        if (p.unten !== 'wohnen' && p.unten !== 'garage') p.unten = p.unten === 'laden' ? 'wohnen' : 'laden'
        if (p.stock === a.plan.stock && p.unten === a.plan.unten) p.stock = p.stock > 1 ? p.stock - 1 : 2
        if (p.dach === a.plan.dach)
          p.dach = p.dach === 'flach' ? 'walm' : p.dach === 'giebel' ? 'wellblech' : 'giebel'
        if (p.unten === 'laden' && !p.name) p.name = 'Mabuhay Hardware'
      }
      if (p.name && p.name === a.plan.name) p.name = ''
    } else if (a.art === b.art && a.art !== 'luecke' && a.art !== 'haus') {
      // zwei gleiche Sonderbauten nebeneinander: den zweiten zum einfachen Haus machen
      const breiteB = breite(b)
      zeile[i] = {
        x: zeile[i].x,
        bau: {
          art: 'haus',
          plan: {
            b: breiteB,
            stock: 1,
            farbe: andere(WANDFARBEN, []),
            dachFarbe: andere(DACHFARBEN, []),
            dach: 'wellblech',
            unten: 'sarisari',
            name: 'Inday Store',
            ware: 'allerlei',
            klima: false,
            waesche: false,
            ventilator: false,
            tank: false,
            korb: false,
            saat: Math.floor(r() * 1000),
          },
        },
      }
    } else if (a.art === 'luecke' && b.art === 'luecke' && a.inhalt === b.inhalt) {
      const alle: LueckenInhalt[] = ['mango', 'banane', 'wiese', 'palmen']
      b.inhalt =
        alle.find((x) => x !== a.inhalt && (danach?.art !== 'luecke' || danach.inhalt !== x)) ?? 'mango'
    }
  }
  return zeile
}

/* ---------------- zweite, blasse Reihe ---------------- */

export interface HinterBau {
  x: number
  b: number
  h: number
  f: string
  dach: string
  form: 'flach' | 'schraeg' | 'giebel'
  baum?: number
  palme?: boolean
}

const DUNST = '#dcebe2'

export function hinterreihe(
  von: number,
  bis: number,
  zoneBei: (x: number, w: number) => Zone,
  saat: number,
): HinterBau[] {
  const r = folge(saat)
  const reihe: HinterBau[] = []
  let x = von
  while (x < bis) {
    const zone = zoneBei(x, r())
    const baumAnteil = zone === 'stadt' ? 0.12 : zone === 'vorort' ? 0.45 : 0.8
    if (r() < baumAnteil) {
      const g = 12 + r() * 9
      reihe.push({
        x: x + g,
        b: g * 2,
        h: 0,
        f: '',
        dach: '',
        form: 'flach',
        baum: g,
        palme: zone !== 'stadt' && r() < 0.4,
      })
      x += g * 1.6
      continue
    }
    const turm = zone === 'stadt' && r() < 0.08
    const b = turm ? 34 + r() * 12 : zone === 'stadt' ? 30 + r() * 34 : 26 + r() * 24
    const h = turm ? 150 + r() * 40 : zone === 'stadt' ? 50 + r() * 64 : 22 + r() * 24
    const form = turm || (zone === 'stadt' && r() < 0.6) ? 'flach' : r() < 0.6 ? 'schraeg' : 'giebel'
    reihe.push({
      x: x + b / 2,
      b,
      h,
      f: mische(WANDFARBEN[Math.floor(r() * WANDFARBEN.length)], DUNST, 0.5),
      dach: mische(DACHFARBEN[Math.floor(r() * DACHFARBEN.length)], DUNST, 0.5),
      form,
    })
    x += b + (zone === 'stadt' ? 1 : 3 + r() * 8)
  }
  return reihe
}
