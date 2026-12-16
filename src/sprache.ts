// Ausgangssprache: von welcher Sprache aus gelernt wird (Deutsch oder Englisch).
// Die App-Texte bleiben deutsch; es ändern sich die Bedeutungen der Wörter in Fragen, Antworten und Wörterbuch.
import { useLiveQuery } from 'dexie-react-hooks'
import { holeEinstellung, setzeEinstellung } from './db'
import type { Wort } from './vokabeln'

export type Sprache = 'de' | 'en'

export const SPRACHEN: { wert: Sprache; name: string; kurz: string; auf: string }[] = [
  { wert: 'de', name: 'Deutsch', kurz: 'De', auf: 'Auf Deutsch' },
  { wert: 'en', name: 'English', kurz: 'En', auf: 'In English' },
]
export const spracheInfo = (s: Sprache) => SPRACHEN.find((x) => x.wert === s)!

let aktuell: Sprache = 'de'
holeEinstellung<Sprache>('sprache', 'de').then((s) => (aktuell = s))

export const ausgangssprache = () => aktuell

export async function spracheSetzen(s: Sprache) {
  aktuell = s
  await setzeEinstellung('sprache', s)
}

/** Aktuelle Ausgangssprache; Komponenten zeichnen sich beim Umstellen neu. */
export function useSprache(): Sprache {
  const s = useLiveQuery(() => holeEinstellung<Sprache>('sprache', 'de'))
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
