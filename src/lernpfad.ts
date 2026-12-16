// Der Lernpfad wird automatisch aus den Vokabeldaten gebaut – neue Wörter landen von selbst
// in der passenden Einheit, ohne Codeänderung.
//
// Aufbau: Stufe → Thema → Lektionen mit bis zu 14 Wörtern. Große Themen werden in mehrere Einheiten
// (höchstens 4 Lektionen) geteilt, und innerhalb einer Stufe wechseln sich die Themen ab.
import { alleWoerter, type Wort } from './vokabeln'

const MAX_WOERTER = 14
const MAX_LEKTIONEN = 4

export interface Lektion {
  id: string
  nummer: number // fortlaufend über den ganzen Pfad, ab 1
  woerter: Wort[]
}

export interface Einheit {
  id: string
  nummer: number
  stufe: number
  thema: string
  titel: string // z. B. „Essen 2“
  symbol: string
  farbe: string // Themenfarbe für Haltestelle, Lektion und Stempel
  lektionen: Lektion[]
}

const SYMBOLE: Record<string, string> = {
  Begrüßung: '👋',
  Grundwörter: '🧩',
  Zahlen: '🔢',
  Essen: '🍚',
  Markt: '🛒',
  Wege: '🧭',
  Zeit: '⏰',
  Familie: '👨‍👩‍👧',
  Wetter: '🌦️',
  Gefühle: '💛',
  Verben: '🏃',
  Körper: '💪',
  Zuhause: '🏠',
  Tiere: '🐓',
  Natur: '🌴',
  Eigenschaften: '🎨',
  Gespräche: '💬',
  Arbeit: '💼',
  Gesellschaft: '🏛️',
  Kultur: '🎭',
}

// Farben im Stil bemalter Jeepneys – kräftig, aber nicht grell
export const FARBEN = {
  rot: '#d9483b',
  orange: '#e9822f',
  gelb: '#e0a91b',
  gruen: '#3a9a5c',
  petrol: '#1b7a7f',
  blau: '#2f62b8',
  lila: '#7b5cb8',
  pink: '#d4558a',
}

const THEMENFARBE: Record<string, string> = {
  Begrüßung: FARBEN.pink,
  Grundwörter: FARBEN.blau,
  Zahlen: FARBEN.lila,
  Essen: FARBEN.orange,
  Markt: FARBEN.rot,
  Wege: FARBEN.gruen,
  Zeit: FARBEN.petrol,
  Familie: FARBEN.pink,
  Wetter: FARBEN.blau,
  Gefühle: FARBEN.rot,
  Verben: FARBEN.orange,
  Körper: FARBEN.pink,
  Zuhause: FARBEN.gelb,
  Tiere: FARBEN.gruen,
  Natur: FARBEN.petrol,
  Eigenschaften: FARBEN.lila,
  Gespräche: FARBEN.blau,
  Arbeit: FARBEN.orange,
  Gesellschaft: FARBEN.rot,
  Kultur: FARBEN.lila,
}

export const STUFEN: Record<number, string> = {
  1: 'Überleben',
  2: 'Alltag',
  3: 'Gespräche',
  4: 'Fortgeschritten',
  5: 'Fortgeschritten II',
}

/** Teilt eine Liste gleichmäßig in n Stücke (Größen unterscheiden sich höchstens um 1). */
function teile<T>(liste: T[], n: number): T[][] {
  const stuecke: T[][] = []
  let start = 0
  for (let i = 0; i < n; i++) {
    const groesse = Math.floor(liste.length / n) + (i < liste.length % n ? 1 : 0)
    stuecke.push(liste.slice(start, start + groesse))
    start += groesse
  }
  return stuecke
}

function baue(): Einheit[] {
  const stufen = [...new Set(alleWoerter.map((w) => w.stufe))].sort((a, b) => a - b)
  const einheiten: Omit<Einheit, 'nummer'>[] = []

  for (const stufe of stufen) {
    const woerter = alleWoerter.filter((w) => w.stufe === stufe)
    const themen = [...new Set(woerter.map((w) => w.thema))] // Reihenfolge wie in den Daten

    // pro Thema: Wörter → Lektionen → Einheiten
    const proThema = themen.map((thema) => {
      const ws = woerter.filter((w) => w.thema === thema)
      const lektionen = teile(ws, Math.ceil(ws.length / MAX_WOERTER))
      const gruppen = teile(lektionen, Math.ceil(lektionen.length / MAX_LEKTIONEN))
      return gruppen.map((g, i) => ({
        id: `${stufe}-${thema}-${i + 1}`,
        stufe,
        thema,
        titel: gruppen.length > 1 ? `${thema} ${i + 1}` : thema,
        symbol: SYMBOLE[thema] ?? '✨',
        farbe: THEMENFARBE[thema] ?? FARBEN.petrol,
        lektionen: g.map((w, j) => ({ id: `${stufe}-${thema}-${i + 1}-${j + 1}`, nummer: 0, woerter: w })),
      }))
    })

    // Themen abwechseln: erst Teil 1 aller Themen, dann Teil 2 …
    const runden = Math.max(...proThema.map((t) => t.length))
    for (let r = 0; r < runden; r++) for (const t of proThema) if (t[r]) einheiten.push(t[r])
  }

  let n = 0
  return einheiten.map((e, i) => ({
    ...e,
    nummer: i + 1,
    lektionen: e.lektionen.map((l) => ({ ...l, nummer: ++n })),
  }))
}

export const pfad: Einheit[] = baue()
export const alleLektionen: Lektion[] = pfad.flatMap((e) => e.lektionen)
export const einheitVon = (l: Lektion) => pfad.find((e) => e.lektionen.includes(l))!

/** Eine Lektion gilt als geschafft, wenn alle ihre Wörter schon gelernt wurden. */
export function lektionGeschafft(l: Lektion, gelernt: Set<string>) {
  return l.woerter.every((w) => gelernt.has(w.id))
}
