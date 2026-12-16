// Der Lernpfad wird automatisch aus den Vokabeldaten gebaut – neue Wörter landen von selbst
// in der passenden Einheit, ohne Codeänderung.
//
// Aufbau: Stufe → Thema → Lektionen mit bis zu 14 Wörtern. Große Themen werden in mehrere Einheiten
// (höchstens 4 Lektionen) geteilt, und innerhalb einer Stufe wechseln sich die Themen ab.
import { alleWoerter, type Wort } from './vokabeln'
import { alleGrammatik, type Grammatik } from './grammatikDaten'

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
  lektionen: Lektion[] // bei Grammatik-Halten leer
  grammatik?: Grammatik // gesetzt, wenn der Halt ein Grammatik-Halt ist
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
  Schule: '✏️',
  Gesundheit: '💊',
  Freizeit: '🪁',
  Reisen: '🧳',
}

// Farben im Stil bemalter Jeepneys – kräftig, aber nicht grell
export const FARBEN = {
  wein: '#9b2f3a',
  terrakotta: '#b8653a',
  ocker: '#c99a2e',
  salbei: '#5f8a5e',
  petrol: '#1b7a7f',
  blau: '#3b5b8c',
  pflaume: '#7a5a7e',
  rose: '#a8576a',
}

const THEMENFARBE: Record<string, string> = {
  Begrüßung: FARBEN.rose,
  Grundwörter: FARBEN.blau,
  Zahlen: FARBEN.pflaume,
  Essen: FARBEN.terrakotta,
  Markt: FARBEN.wein,
  Wege: FARBEN.salbei,
  Zeit: FARBEN.petrol,
  Familie: FARBEN.rose,
  Wetter: FARBEN.blau,
  Gefühle: FARBEN.wein,
  Verben: FARBEN.terrakotta,
  Körper: FARBEN.rose,
  Zuhause: FARBEN.ocker,
  Tiere: FARBEN.salbei,
  Natur: FARBEN.petrol,
  Eigenschaften: FARBEN.pflaume,
  Gespräche: FARBEN.blau,
  Arbeit: FARBEN.terrakotta,
  Gesellschaft: FARBEN.wein,
  Kultur: FARBEN.pflaume,
  Schule: FARBEN.salbei,
  Gesundheit: FARBEN.rose,
  Freizeit: FARBEN.ocker,
  Reisen: FARBEN.petrol,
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
    const linie: Omit<Einheit, 'nummer'>[] = []
    for (let r = 0; r < runden; r++) for (const t of proThema) if (t[r]) linie.push(t[r])

    // Grammatik-Halte hinter den n-ten Vokabelhalt der Linie setzen (von hinten, damit die Zählung stimmt)
    const grammatik = alleGrammatik
      .filter((g) => g.stufe === stufe)
      .sort((a, b) => b.nach_halt - a.nach_halt || b.id.localeCompare(a.id))
    for (const g of grammatik)
      linie.splice(Math.min(g.nach_halt, linie.length), 0, {
        id: `g-${g.id}`,
        stufe,
        thema: 'Grammatik',
        titel: g.titel.de,
        symbol: '📘',
        farbe: FARBEN.salbei,
        lektionen: [],
        grammatik: g,
      })
    einheiten.push(...linie)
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

/** Ein Halt ist fertig, wenn alle Lektionen geschafft sind – bzw. die Grammatik einmal durchgearbeitet wurde. */
export function haltFertig(e: Einheit, gelernt: Set<string>, grammatik: Set<string>) {
  return e.grammatik ? grammatik.has(e.grammatik.id) : e.lektionen.every((l) => lektionGeschafft(l, gelernt))
}

/** Der erste noch offene Grammatik-Halt vor `e` – solange es ihn gibt, ist `e` gesperrt (Pflichthalt). */
export function sperrendeGrammatik(e: Einheit, grammatik: Set<string>) {
  for (const x of pfad) {
    if (x === e) return null
    if (x.grammatik && !grammatik.has(x.grammatik.id)) return x
  }
  return null
}

/** Eine Lektion gilt als geschafft, wenn alle ihre Wörter schon gelernt wurden. */
export function lektionGeschafft(l: Lektion, gelernt: Set<string>) {
  return l.woerter.every((w) => gelernt.has(w.id))
}
