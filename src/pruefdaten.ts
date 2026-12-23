// Prüfmodus für Muttersprachler: was geprüft wird und wie das Ergebnis aussieht (ohne Oberfläche).
import { alleGruppen, gruppenVon, type Gruppe } from './aehnlich'
import { alleSaetze, andereFassungen } from './saetze'
import { alleWoerter, wortNachId } from './vokabeln'

export type Urteil = 'gut' | 'selten' | 'falsch' | 'unsicher'

export interface Bewertung {
  urteil: Urteil
  besser?: string // „Wir sagen eher: …“
  notiz?: string
}

export type PruefArt = 'vergleich' | 'wort' | 'satz'

export interface PruefStueck {
  id: string
  art: PruefArt
  hil: string
  en: string
  beispiel?: string | null
  beispielEn?: string | null
  quelle: string
  stufe: number
  dringend: boolean // vertrauen „niedrig“: zuerst zeigen
  woerter?: { hil: string; en: string }[] // Vergleich: die ähnlichen Wörter
  frage?: string // Vergleich: was wir genau wissen wollen
  aehnlich?: string // Wort/Satz: Grenzfall mit einem ähnlichen Wort
}

export interface PruefDatei {
  app: 'hiligaynon-trainer-pruefung'
  format: 1
  name: string
  datum: string
  ergebnisse: ({ id: string; art: PruefArt; hil: string; en?: string } & Bewertung)[]
}

const hilVon = (id: string) => wortNachId.get(id)?.hil ?? id
/** Vergleiche stehen in zwei Teilen: 1 = unsicher oder mit offener Frage, 2 = durch die Quellen belegt. */
export const vergleichOffen = (g: Pick<Gruppe, 'vertrauen' | 'frage'>) => g.vertrauen === 'niedrig' || !!g.frage

export const pruefStuecke: PruefStueck[] = [
  ...alleGruppen
    .filter((g) => !g.muttersprachler_geprueft)
    .map((g): PruefStueck => ({
      id: `v-${g.id}`,
      art: 'vergleich',
      hil: g.woerter.map(hilVon).join(' / '),
      en: g.en,
      woerter: g.woerter.map((id) => ({ hil: hilVon(id), en: wortNachId.get(id)?.en ?? '' })),
      frage: g.frage ?? 'Do you use all of them? Which one is more common today?',
      quelle: g.quelle,
      stufe: vergleichOffen(g) ? 1 : 2,
      dringend: !!g.frage,
    })),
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
      aehnlich: gruppenVon(w.id)
        .flatMap((g) => g.woerter.filter((x) => x !== w.id))
        .map(hilVon)
        .filter((x, i, a) => a.indexOf(x) === i)
        .join(', '),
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
      get aehnlich() {
        return andereFassungen(s)
          .slice(0, 2)
          .map((f) => f.text)
          .join(' · ')
      },
    })),
]

/** Offene Stücke einer Auswahl, Dringendes zuerst, sonst in Lernreihenfolge. */
export function naechste(
  art: PruefArt,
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
      return p ? [{ id, art: p.art, hil: p.hil, ...(p.art === 'vergleich' ? { en: p.en } : {}), ...b }] : []
    }),
  }
}
