// Auswahl der Sprüche für die Blasen. Inhalte stehen in data/stau/sprueche.json und kommen nie in Lektionen, Sets oder Tests.
import daten from '../../../data/stau/sprueche.json'
import type { RollenName } from './rollen'

export interface Spruch {
  id: string
  hil: string
  de: string
  en: string
  /** Laune von–bis, in der man das sagt */
  stufe: number[]
  /** 0 harmlos, 1 ruppig, 2 derb, 3 sehr derb */
  derbheit: number
  quelle: string
  vertrauen: string
  /** Kennung im Wörterbuch der App */
  wort?: string
  hinweis?: string
  /** nur diese Rollen sagen das */
  wer?: string[]
  froh?: boolean
  sprache?: string
}
export const SPRUECHE = daten.sprueche as Spruch[]
export const GROB = ['harmlos', 'ruppig', 'derb', 'sehr derb']

/** Wer da steht, für die Karte beim Antippen */
export const WER: Record<RollenName | 'polizist' | 'fahrer' | 'verkauf', string> = {
  hahn: 'Tricyclefahrer mit Kampfhahn', lola: 'Lola aus dem Tricycle', hochzeit: 'Braut im Hochzeitsauto', eis: 'Eisverkäufer', team: 'Basketballteam Tigers', rohr: 'Zuckerrohr-Laster', karaoke: 'Fahrgast aus dem Jeepney dahinter', bus: 'Fahrgast aus dem Reisebus', waesche: 'Fahrer mit Wäscheleine', koch: 'Koch auf der Ladefläche', schach: 'Schachspieler', dachhahn: 'Besitzer vom Hahn auf dem Dach', ziegen: 'Bauer mit Ziegen', melonen: 'Melonenverkäufer', streit: 'Zwei Fahrer im Streit', zumba: 'Fahrgast aus dem Express', wasser: 'Wasserlieferant', friseur: 'Friseurin am Straßenrand', karten: 'Kartenrunde', paar: 'Paar mit Motorrad', rad: 'Radfahrer', karren: 'Fischbällchen-Verkäufer', polizist: 'Verkehrspolizist', fahrer: 'Fahrer unter der Motorhaube', verkauf: 'Verkäufer',
}

/** Womit die Kamerafahrt beginnt: klar ungeduldig, damit man sofort sieht, worum es geht */
export const UNGEDULDIG = ['dali-na', 'hoy', 'dugay', 'tama-na', 'sus', 'ti-ano-na']

/** Ein passender Spruch, der gerade nicht zu hören war. Rollen sagen am liebsten, was nur zu ihnen passt. */
export function spruchFuer({ rolle, laune, derb, froh = false, nur, zuletzt, zufall = Math.random }: { rolle?: string; laune: number; derb: boolean; froh?: boolean; nur?: string[]; zuletzt: string[]; zufall?: () => number }): Spruch | undefined {
  const passt = SPRUECHE.filter((s) => !!s.froh === froh && laune >= s.stufe[0] && laune <= s.stufe[1] && (derb || s.derbheit < 2) && (!s.wer || (!!rolle && s.wer.includes(rolle))) && (!nur || nur.includes(s.id)))
  const frisch = passt.filter((s) => !zuletzt.includes(s.id))
  const l = frisch.length ? frisch : passt
  // Wer lange wartet, wird derber: Aber Flüche bleiben die Würze, nicht der Alltag
  const gewicht = (s: Spruch) => (s.wer ? 7 : 1) * (s.derbheit >= 2 ? 0.55 + 0.15 * laune : 1) * (s.stufe[0] >= laune - 1 ? 1.6 : 0.7)
  let r = zufall() * l.reduce((n, s) => n + gewicht(s), 0)
  return l.find((s) => (r -= gewicht(s)) < 0) ?? l[0]
}
