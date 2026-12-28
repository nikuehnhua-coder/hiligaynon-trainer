// Sprache der App: Deutsch oder Englisch. Sie bestimmt alle Texte der Oberfläche und zugleich,
// von welcher Sprache aus Hiligaynon gelernt wird (Bedeutungen in Fragen, Antworten, Wörterbuch).
import { useLiveQuery } from 'dexie-react-hooks'
import { db, holeEinstellung, setzeEinstellung } from './db'
import type { Wort } from './vokabeln'

export type Sprache = 'de' | 'en'

export const SPRACHEN: { wert: Sprache; name: string; kurz: string; auf: string }[] = [
  { wert: 'de', name: 'Deutsch', kurz: 'De', auf: 'Auf Deutsch' },
  { wert: 'en', name: 'English', kurz: 'En', auf: 'In English' },
]
export const spracheInfo = (s: Sprache) => SPRACHEN.find((x) => x.wert === s)!

let aktuell: Sprache = 'de'

const MERKER = 'sprache-start'
/** Solange niemand gewählt hat: beim allerersten Start die Sprache des Handys. Wer schon vor dieser Regel da war, behält Deutsch.
 *  Der Merker liegt nur auf diesem Gerät, damit er beim Abgleich keine echte Wahl überschreibt. */
const startsprache: Promise<Sprache> = (async () => {
  try {
    const da = localStorage.getItem(MERKER)
    if (da === 'de' || da === 'en') return da
    const benutzt = (await db.einstellungen.count()) + (await db.karten.count()) + (await db.lektionslog.count()) > 0
    const s: Sprache = benutzt || (navigator.language || 'de').toLowerCase().startsWith('de') ? 'de' : 'en'
    localStorage.setItem(MERKER, s)
    return s
  } catch {
    return 'de'
  }
})()
export const spracheHolen = async () => (await holeEinstellung<Sprache | null>('sprache', null)) ?? (await startsprache)
spracheHolen().then((s) => (aktuell = s))

/** Text in der App-Sprache: tx('Weiter', 'Continue'). */
export const tx = (de: string, en: string) => (aktuell === 'en' ? en : de)

export const ausgangssprache = () => aktuell

export async function spracheSetzen(s: Sprache) {
  aktuell = s
  await setzeEinstellung('sprache', s)
}

/** Sprache, sobald sie aus der Datenbank geladen ist (vorher undefined). */
export function useSpracheGeladen(): Sprache | undefined {
  const s = useLiveQuery(spracheHolen)
  if (s) {
    aktuell = s
    document.documentElement.lang = s
  }
  return s
}

/** Aktuelle Ausgangssprache; Komponenten zeichnen sich beim Umstellen neu. */
export function useSprache(): Sprache {
  const s = useLiveQuery(spracheHolen)
  if (s) aktuell = s
  return s ?? aktuell
}

/** Kurze englische Bedeutung: Wörterbuch-Erklärungen wie „to fry with fat, to saute“ werden auf die
 *  ersten ein, zwei Angaben gekürzt, damit sie als Antwortknopf taugen. */
export function kurzEn(en: string): string {
  const erster = en
    .split(';')[0]
    .replace(/\s*\([^)]{15,}\)/g, '') // lange Grammatik-Anmerkungen in Klammern weglassen
    .trim()
    .replace(/\.$/, '')
  const teile = erster.split(',').map((t) => t.trim())
  return teile.length > 2 || erster.length > 30 ? teile.slice(0, 2).join(', ') : erster
}

/** Bedeutung in der Ausgangssprache – kurz für Knöpfe, lang für Erklärungen. */
export function bedeutung(w: Wort, lang = false, s: Sprache = aktuell): string {
  if (s === 'en') return lang ? w.en.replace(/\.$/, '') : kurzEn(w.en)
  return w.de
}

// Namen der Themen und Stufen (die Daten verwenden die deutschen Namen als Schlüssel)
const THEMEN_EN: Record<string, string> = {
  Begrüßung: 'Greetings',
  Grundwörter: 'Basics',
  Zahlen: 'Numbers',
  Essen: 'Food',
  Markt: 'Market',
  Wege: 'Getting around',
  Zeit: 'Time',
  Familie: 'Family',
  Wetter: 'Weather',
  Gefühle: 'Feelings',
  Verben: 'Verbs',
  Körper: 'Body',
  Zuhause: 'Home',
  Tiere: 'Animals',
  Natur: 'Nature',
  Eigenschaften: 'Describing things',
  Gespräche: 'Conversation',
  Redewendungen: 'Expressions',
  Arbeit: 'Work',
  Gesellschaft: 'Society',
  Kultur: 'Culture',
  Schule: 'School',
  Gesundheit: 'Health',
  Freizeit: 'Free time',
  Reisen: 'Travel',
  Musik: 'Music',
  Grammatik: 'Grammar',
}
export const themaName = (thema: string) => (aktuell === 'en' ? (THEMEN_EN[thema] ?? thema) : thema)

/** Titel einer Einheit („Essen 2“) in der App-Sprache. */
export const einheitTitel = (e: {
  thema: string
  titel: string
  grammatik?: { titel: { de: string; en: string } }
}) =>
  e.grammatik ? tx(e.grammatik.titel.de, e.grammatik.titel.en) : e.titel.replace(e.thema, themaName(e.thema))

const STUFEN_EN: Record<number, string> = {
  1: 'Survival',
  2: 'Everyday life',
  3: 'Conversations',
  4: 'Advanced',
  5: 'More everyday life',
  6: 'Advanced II',
}
const STUFEN_DE: Record<number, string> = {
  1: 'Überleben',
  2: 'Alltag',
  3: 'Gespräche',
  4: 'Fortgeschritten',
  5: 'Mehr Alltag',
  6: 'Fortgeschritten II',
}
export const stufeName = (n: number) => (aktuell === 'en' ? STUFEN_EN[n] : STUFEN_DE[n]) ?? ''

const WORTARTEN_EN: Record<string, string> = {
  Ausdruck: 'phrase',
  Adjektiv: 'adjective',
  Interjektion: 'interjection',
  Adverb: 'adverb',
  Zahlwort: 'numeral',
  Substantiv: 'noun',
  Verb: 'verb',
  Fragewort: 'question word',
  Pronomen: 'pronoun',
  Demonstrativ: 'demonstrative',
  Konjunktion: 'conjunction',
  Partikel: 'particle',
}
/** Das alte Wörterbuch nennt manches Substantiv, das hier als Verb oder Adjektiv übersetzt ist („hulat“, warten): dann keine Wortart zeigen */
export const wortartVon = (w: Wort) =>
  w.wortart && !(w.wortart === 'Substantiv' && !/[A-ZÄÖÜ]/.test(w.de.split(/[;,]/)[0].replace(/\(.*?\)/g, ''))) ? wortartName(w.wortart) : ''
export const wortartName = (w: string) => (aktuell === 'en' ? (WORTARTEN_EN[w] ?? w) : w)

/** Einzahl/Mehrzahl in der App-Sprache: anzahl(3, 'Wort', 'Wörter', 'word', 'words') → „3 Wörter“. */
export const anzahl = (n: number, de1: string, deN: string, en1: string, enN: string) =>
  `${n} ${aktuell === 'en' ? (n === 1 ? en1 : enN) : n === 1 ? de1 : deN}`

const NUTZUNG_EN: Record<string, string> = {
  alltag: 'everyday',
  formell: 'formal',
  veraltet: 'archaic',
  ersetzt: 'replaced',
}
export const nutzungName = (n: string) => (aktuell === 'en' ? (NUTZUNG_EN[n] ?? n) : n)
