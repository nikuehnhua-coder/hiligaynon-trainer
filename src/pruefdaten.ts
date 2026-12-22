// Prüfmodus für Muttersprachler: was geprüft wird und wie das Ergebnis aussieht (ohne Oberfläche).
import { alleSaetze } from './saetze'
import { alleWoerter } from './vokabeln'

export type Urteil = 'gut' | 'selten' | 'falsch' | 'unsicher'

export interface Bewertung {
  urteil: Urteil
  besser?: string // „Wir sagen eher: …“
  notiz?: string
}

export interface PruefStueck {
  id: string
  art: 'wort' | 'satz'
  hil: string
  en: string
  beispiel?: string | null
  beispielEn?: string | null
  quelle: string
  stufe: number
  dringend: boolean // vertrauen „niedrig“: zuerst zeigen
}

export interface PruefDatei {
  app: 'hiligaynon-trainer-pruefung'
  format: 1
  name: string
  datum: string
  ergebnisse: ({ id: string; art: 'wort' | 'satz'; hil: string } & Bewertung)[]
}

export const pruefStuecke: PruefStueck[] = [
  ...alleWoerter
    .filter((w) => !w.muttersprachler_geprueft)
    .map((w): PruefStueck => ({
      id: w.id,
      art: 'wort',
      hil: w.hil,
      en: w.en,
      beispiel: w.beispiel_hil,
      beispielEn: w.beispiel_en,
      quelle: w.quellen.join(' · '),
      stufe: w.stufe,
      dringend: w.vertrauen === 'niedrig',
    })),
  ...alleSaetze
    .filter((s) => !s.muttersprachler_geprueft)
    .map((s): PruefStueck => ({
      id: s.id,
      art: 'satz',
      hil: s.hil,
      en: s.en,
      quelle: s.quelle.startsWith('eigener') ? 'written for this app, pattern from a 1971 textbook' : s.quelle,
      stufe: Number(s.halt[0]),
      dringend: s.vertrauen === 'niedrig',
    })),
]

/** Offene Stücke einer Auswahl, Dringendes zuerst, sonst in Lernreihenfolge. */
export function naechste(
  art: 'wort' | 'satz',
  stufe: number,
  fertig: Record<string, Bewertung>,
  spaeter: string[],
): PruefStueck[] {
  const offen = pruefStuecke.filter((p) => p.art === art && p.stufe === stufe && !fertig[p.id])
  const rang = (p: PruefStueck) => (spaeter.includes(p.id) ? 2 : p.dringend ? 0 : 1)
  return offen.sort((a, b) => rang(a) - rang(b))
}

const SPEICHER = 'pruefung'
export interface PruefStand {
  name: string
  ergebnisse: Record<string, Bewertung>
}
export function standLaden(): PruefStand {
  try {
    const s = JSON.parse(localStorage.getItem(SPEICHER) ?? '')
    if (s && typeof s.ergebnisse === 'object') return s
  } catch {
    /* noch nichts gespeichert */
  }
  return { name: '', ergebnisse: {} }
}
export const standSpeichern = (s: PruefStand) => localStorage.setItem(SPEICHER, JSON.stringify(s))

export function alsDatei(stand: PruefStand): PruefDatei {
  const nachId = new Map(pruefStuecke.map((p) => [p.id, p]))
  return {
    app: 'hiligaynon-trainer-pruefung',
    format: 1,
    name: stand.name,
    datum: new Date().toISOString().slice(0, 10),
    ergebnisse: Object.entries(stand.ergebnisse).flatMap(([id, b]) => {
      const p = nachId.get(id)
      return p ? [{ id, art: p.art, hil: p.hil, ...b }] : []
    }),
  }
}
