// Die Jeepney-Route: Jeder Vokabelhalt trägt einen echten Ortsnamen. Welche Linie zu welchem Niveau gehört und welche Orte sie anfährt, steht in linien.ts.
import { pfad, type Einheit } from './lernpfad'
import { LINIEN, type Linie } from './linien'
import { tx } from './sprache'

export { LINIEN }

/** Alle Linien, auf denen es Halte gibt, in Fahrtreihenfolge */
export const alleLinien: number[] = [...new Set(pfad.map((e) => e.linie))]

export function linieVon(nummer: number): Omit<Linie, 'stufe'> {
  const l = LINIEN[nummer]
  return l ? { ...l, name: tx(l.name, l.nameEn ?? l.name) } : { name: `Linie ${nummer}`, orte: [] }
}

const ortNamen = new Map<string, string>()
for (const linie of alleLinien) {
  const orte = linieVon(linie).orte
  pfad
    .filter((e) => e.linie === linie && !e.grammatik)
    .forEach((e, i) => ortNamen.set(e.id, orte[i] ?? `Halt ${i + 1}`))
}

/** Ortsname des Halts; Grammatik-Halte sind die „Eskwelahan“ (Schule) an der Strecke. */
export const ortVon = (e: Einheit) => (e.grammatik ? 'Eskwelahan' : (ortNamen.get(e.id) ?? e.titel))

/** Alle Einheiten einer Linie, in Fahrtrichtung. */
export const halteDerLinie = (linie: number) => pfad.filter((e) => e.linie === linie)

/** Nur die Vokabelhalte einer Linie (für Stempelheft und Einstufungstest). */
export const vokabelHalte = (linie: number) => halteDerLinie(linie).filter((e) => !e.grammatik)
