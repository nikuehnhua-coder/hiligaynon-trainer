// Prüfmodus für Muttersprachler: was geprüft wird und wie das Ergebnis aussieht (ohne Oberfläche).
import { alleGruppen, gruppenVon, type Gruppe } from './aehnlich'
import { alleGrammatik } from './grammatikDaten'
import { grammatikStuecke, type GrammatikStueck } from './grammatikpruefung'
import { alleSaetze, andereFassungen } from './saetze'
import { alleWoerter, wortNachId } from './vokabeln'

export type Urteil = 'gut' | 'selten' | 'falsch' | 'unsicher'

export interface Bewertung {
  urteil: Urteil
  besser?: string // „Wir sagen eher: …“
  notiz?: string
  hil?: string // der Text, der beim Antworten zu sehen war: Er kann sich später ändern
  en?: string
  am?: string // Zeitpunkt der Antwort; bei mehreren Dateien gilt die neueste
}

export type PruefArt = 'vergleich' | 'wort' | 'satz' | 'grammatik'

export interface PruefStueck {
  id: string
  art: PruefArt
  hil: string
  en: string
  beispiel?: string | null
  beispielEn?: string | null
  quelle: string
  stufe: number
  halt?: string // Grammatik: der Halt, zu dem das Stück gehört
  geprueft: boolean // schon bestätigt: nur noch bei dem zeigen, der es beantwortet hat
  grammatik?: GrammatikStueck
  stattdessen?: string | null // Wort: was laut App heute eher gesagt wird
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

// Was schon eingearbeitet ist (schreibt scripts/pruefung-einarbeiten.mjs); bei der Grammatik steht nur dort, was bestätigt ist
const eingearbeitet: Record<string, { urteil: Urteil; hil: string; en?: string }> =
  Object.values(import.meta.glob<Record<string, { urteil: Urteil; hil: string; en?: string }>>('../data/pruefung/antworten.json', { eager: true, import: 'default' }))[0] ?? {}

export const pruefStuecke: PruefStueck[] = [
  ...alleGruppen.map((g): PruefStueck => ({
      geprueft: g.muttersprachler_geprueft,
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
  ...alleWoerter.map((w): PruefStueck => ({
      geprueft: w.muttersprachler_geprueft,
      stattdessen: w.stattdessen,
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
  ...alleSaetze.map((s): PruefStueck => ({
      geprueft: s.muttersprachler_geprueft,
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
  ...alleGrammatik.flatMap((g) =>
    grammatikStuecke(g).map((t): PruefStueck => {
      const e = eingearbeitet[t.id]
      return {
        id: t.id,
        art: 'grammatik',
        hil: t.hil,
        en: t.en,
        halt: g.id,
        geprueft: e?.urteil === 'gut' && e.hil === t.hil && e.en === t.en,
        grammatik: t,
        quelle: g.quellen.join(' · '),
        stufe: g.stufe,
        dringend: false,
      }
    }),
  ),
]
const nachId = new Map(pruefStuecke.map((p) => [p.id, p]))

/** Beantwortet, und zwar mit dem Text, der heute dasteht. Wurde er danach verbessert, kommt das Stück noch einmal. */
export function beantwortet(p: PruefStueck, b: Bewertung | undefined): boolean {
  if (!b) return false
  if (b.hil !== undefined && b.hil !== p.hil) return false
  return !((p.art === 'grammatik' || p.art === 'vergleich') && b.en !== undefined && b.en !== p.en)
}

export interface Auswahl {
  art: PruefArt
  stufe: number
  halt?: string
}
/** Alles, was zu einem Teil gehört: Offenes und selbst Beantwortetes */
export const teil = ({ art, stufe, halt }: Auswahl, stand: Record<string, Bewertung>) =>
  pruefStuecke.filter((p) => p.art === art && p.stufe === stufe && p.halt === halt && (!p.geprueft || stand[p.id]))

/** Offene Stücke eines Teils, Dringendes zuerst, sonst in Lernreihenfolge. */
export const naechste = (wahl: Auswahl, stand: Record<string, Bewertung>): PruefStueck[] =>
  teil(wahl, stand)
    .filter((p) => !beantwortet(p, stand[p.id]))
    .sort((a, b) => Number(b.dringend) - Number(a.dringend))

const SPEICHER = 'pruefung'
export interface PruefStand {
  name: string
  ergebnisse: Record<string, Bewertung>
  gesendet?: string // wann zuletzt eine Datei erstellt wurde
}
const gueltig = (s: unknown): s is PruefStand => !!s && typeof (s as PruefStand).ergebnisse === 'object' && !!(s as PruefStand).ergebnisse
export function standLaden(): PruefStand {
  const roh = localStorage.getItem(SPEICHER)
  try {
    const s = JSON.parse(roh ?? '')
    if (gueltig(s)) {
      // Antworten aus der ersten Fassung der Seite kennen ihren Text noch nicht
      for (const [id, b] of Object.entries(s.ergebnisse)) {
        const p = nachId.get(id)
        if (b.hil === undefined && p) s.ergebnisse[id] = { ...b, hil: p.hil, en: p.en }
      }
      return { ...s, name: s.name ?? '' }
    }
  } catch {
    /* noch nichts gespeichert oder beschädigt */
  }
  if (roh) localStorage.setItem(`${SPEICHER}-beschaedigt`, roh) // nie stillschweigend überschreiben
  return { name: '', ergebnisse: {} }
}
export const standSpeichern = (s: PruefStand) => localStorage.setItem(SPEICHER, JSON.stringify(s))

/** Eine Antwort samt dem Text, auf den sie sich bezieht */
export const antwort = (p: PruefStueck, urteil: Urteil, besser = ''): Bewertung => ({
  urteil,
  ...(besser.trim() ? { besser: besser.trim() } : {}),
  hil: p.hil,
  en: p.en,
  am: new Date().toISOString(),
})

/** Antworten, die noch in keiner Datei stecken */
export const ungesendet = (s: PruefStand) =>
  Object.values(s.ergebnisse).filter((b) => (b.am ? !s.gesendet || b.am > s.gesendet : !s.gesendet)).length

export function alsDatei(stand: PruefStand): PruefDatei {
  return {
    app: 'hiligaynon-trainer-pruefung',
    format: 1,
    name: stand.name,
    datum: new Date().toISOString().slice(0, 10),
    // Immer alles: Geht eine Datei verloren, steckt ihr Inhalt in der nächsten
    ergebnisse: Object.entries(stand.ergebnisse).flatMap(([id, b]) => {
      const p = nachId.get(id)
      const hil = b.hil ?? p?.hil
      if (!hil) return []
      const art = p?.art ?? (id.startsWith('v-') ? 'vergleich' : id.startsWith('g-') ? 'grammatik' : 'wort')
      return [{ ...b, id, art, hil, en: b.en ?? p?.en }]
    }),
  }
}

/** Antworten aus einer früher verschickten Datei zurückholen. Was hier neuer ist, bleibt. */
export function ausDatei(inhalt: string, stand: PruefStand): PruefStand {
  const d = JSON.parse(inhalt) as PruefDatei
  if (d?.app !== 'hiligaynon-trainer-pruefung' || !Array.isArray(d.ergebnisse)) throw new Error('keine Prüfdatei')
  const ergebnisse = { ...stand.ergebnisse }
  for (const { id, art: _a, ...b } of d.ergebnisse) {
    const da = ergebnisse[id]
    if (!da || (b.am ?? d.datum) > (da.am ?? '')) ergebnisse[id] = b
  }
  return { ...stand, name: stand.name || d.name, ergebnisse }
}
