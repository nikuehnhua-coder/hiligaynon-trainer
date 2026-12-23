// Ähnliche Wörter (gusto/luyag, pobre/imol …): Gruppen aus data/aehnlich/gruppen.json. Alle Stellen, die Antworten
// werten, Auswahlen bauen oder Lektionen aufteilen, fragen hier nach. Neue Gruppen brauchen keine Codeänderung.
import gruppen from '../data/aehnlich/gruppen.json'

/** gleich = austauschbar · nah = meist auch passend, mit Nuance · verschieden = leicht zu verwechseln */
export type Art = 'gleich' | 'nah' | 'verschieden'

export interface Text2 {
  de: string
  en: string
}
export interface Gruppe {
  id: string
  art: Art
  woerter: string[] // Wort-IDs; das erste wird zuerst eingeführt
  gebeugt?: boolean // als Verben mit denselben Vorsilben belegt: auch „nagaobra“/„nagatrabaho“ austauschbar
  de: string // der Unterschied in ein, zwei Sätzen, *Wort* = Hiligaynon
  en: string
  merkmal?: Record<string, Text2> // woran man erkennt, welches Wort gemeint ist
  frage?: string // was eine Muttersprachlerin klären soll (Englisch)
  quelle: string
  vertrauen: 'hoch' | 'mittel' | 'niedrig'
  muttersprachler_geprueft: boolean
}

export const alleGruppen = gruppen as unknown as Gruppe[]

const RANG: Record<Art, number> = { gleich: 0, nah: 1, verschieden: 2 }
const nachWort = new Map<string, Gruppe[]>()
for (const g of [...alleGruppen].sort((a, b) => RANG[a.art] - RANG[b.art]))
  for (const w of g.woerter) nachWort.set(w, [...(nachWort.get(w) ?? []), g])

/** Alle Gruppen eines Worts, die engste zuerst. */
export const gruppenVon = (id: string): Gruppe[] => nachWort.get(id) ?? []

/** Wie zwei Wörter zusammenhängen (engste gemeinsame Gruppe). */
export const beziehung = (a: string, b: string): Gruppe | undefined =>
  a === b ? undefined : gruppenVon(a).find((g) => g.woerter.includes(b))

/** IDs der Wörter, die statt `id` auch passen können, die engsten zuerst. */
export function partnerVon(id: string): { id: string; gruppe: Gruppe }[] {
  const aus = new Map<string, Gruppe>()
  for (const gruppe of gruppenVon(id))
    if (gruppe.art !== 'verschieden')
      for (const w of gruppe.woerter) if (w !== id && !aus.has(w)) aus.set(w, gruppe)
  return [...aus].map(([w, gruppe]) => ({ id: w, gruppe }))
}

/** Gruppen, deren Wörter nicht in derselben Lektion neu eingeführt werden sollen. */
export const getrennteGruppen = alleGruppen.filter((g) => g.art !== 'verschieden').map((g) => g.woerter)
