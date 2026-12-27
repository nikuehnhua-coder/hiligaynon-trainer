// Wann sagt die Schaffnerin etwas? Hier steht nur die Entscheidung (ohne Datenbank, damit Tests sie prüfen können); die Figur selbst wird erst geladen, wenn sie kommt.

export type SpruchArt = 'halt' | 'pause' | 'stau'
export type Anlass = { art: 'einfuehrung' } | { art: 'hallo' } | { art: 'linie'; linie: number } | { art: 'faellig' } | { art: SpruchArt; nr: number }

export interface Lage {
  an: boolean
  /** Noch nie etwas gelernt */
  neu: boolean
  begruesst: boolean
  /** Linien, zu denen sie schon etwas gesagt hat */
  linien: number[]
  /** Linie, auf der der Jeepney steht */
  linie: number
  faellig: number
  faelligErklaert: boolean
  heute: string
  /** Lerntag, an dem sie zuletzt da war */
  zuletzt: string | null
  /** Der Jeepney ist gerade am nächsten Halt angekommen */
  angekommen: boolean
  /** Tage seit der letzten Übung */
  pause: number
  stau: boolean
  /** Welcher Spruch je Anlass zuletzt dran war */
  spruch: Partial<Record<SpruchArt, number>>
}

/** Ab so vielen Tagen ohne Übung freut sie sich, dass man wieder da ist */
const PAUSE_AB = 3
const TAG = 864e5
const tageDazwischen = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / TAG)

/** Zufällig, aber nie derselbe zweimal hintereinander */
export function spruchWaehlen(anzahl: number, letzter: number | undefined, zufall = Math.random()): number {
  const moeglich = Array.from({ length: anzahl }, (_, i) => i).filter((i) => i !== letzter || anzahl === 1)
  return moeglich[Math.min(moeglich.length - 1, Math.floor(zufall * moeglich.length))]
}

export function anlassWaehlen(l: Lage, anzahl: Record<SpruchArt, number>, zufall?: number): Anlass | null {
  if (!l.an) return null
  if (!l.begruesst) return { art: l.neu ? 'einfuehrung' : 'hallo' }
  if (l.linie > 1 && !l.linien.includes(l.linie)) return { art: 'linie', linie: l.linie }
  if (l.faellig > 0 && !l.faelligErklaert) return { art: 'faellig' }
  if (l.zuletzt && l.zuletzt >= l.heute) return null
  const art: SpruchArt | null = l.angekommen
    ? 'halt'
    : l.pause >= PAUSE_AB
      ? 'pause'
      : // Im Stau steht man oft: Da meldet sie sich nur jeden dritten Tag
        l.stau && (!l.zuletzt || tageDazwischen(l.zuletzt, l.heute) >= 3)
        ? 'stau'
        : null
  return art && { art, nr: spruchWaehlen(anzahl[art], l.spruch[art], zufall) }
}

/** Was danach gemerkt wird: jede Sache unter ihrem eigenen Schlüssel, damit zwei Geräte sich beim Abgleich nichts überschreiben. */
export function merkzettel(a: Anlass, l: Pick<Lage, 'heute' | 'linie'>): [string, unknown][] {
  const heute: [string, unknown] = ['schaffnerin-zuletzt', l.heute]
  if (a.art === 'einfuehrung' || a.art === 'hallo')
    // Linien, die schon hinter einem liegen, sind nichts Neues mehr. Wer schon dabei war, weiß auch, was „fällig“ heißt
    return [['schaffnerin-begruesst', true], ...Array.from({ length: l.linie }, (_, i): [string, unknown] => [`schaffnerin-linie-${i + 1}`, true]), ...(a.art === 'hallo' ? [['schaffnerin-faellig', true] as [string, unknown]] : []), heute]
  if (a.art === 'linie') return [[`schaffnerin-linie-${a.linie}`, true], heute]
  if (a.art === 'faellig') return [['schaffnerin-faellig', true], heute]
  return [[`schaffnerin-spruch-${a.art}`, a.nr], heute]
}

/** Vorschau: …/?auftritt=linie-3 spielt genau diesen Auftritt und merkt sich nichts */
export function auftrittAus(suche: string): Anlass | null {
  const w = new URLSearchParams(suche).get('auftritt')
  if (!w) return null
  const [art, nr] = w.split('-')
  if (art === 'einfuehrung' || art === 'hallo' || art === 'faellig') return { art }
  if (art === 'linie') return { art, linie: Number(nr) || 2 }
  return art === 'halt' || art === 'pause' || art === 'stau' ? { art, nr: Number(nr) || 0 } : null
}

let wunsch = false
/** Aus den Einstellungen: „Einführung noch einmal ansehen“ */
export const einfuehrungWuenschen = () => { wunsch = true }
export const wunschHolen = () => {
  const w = wunsch
  wunsch = false
  return w
}
/** In Prüfskripten bleibt sie weg, außer in ihren eigenen (tests/stumm.mjs) */
export const abgeschaltet = () => { try { return localStorage.getItem('ohne-schaffnerin') === '1' } catch { return false } }
