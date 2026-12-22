import { anzahl, tx } from './sprache'
import { DefaultScheduler, Rating, State, type Grade } from 'ts-fsrs'
import { db, karteId, wiederholungId, type Karte, type Richtung } from './db'
import { alleWoerter, type Wort } from './vokabeln'

// FSRS über ts-fsrs. Neue Wörter kommen in derselben Sitzung nach 1 und 10 Minuten wieder.
const schedulerPromise = DefaultScheduler({
  desiredRetention: 0.9,
  enableFuzz: true,
  enableShortTerm: true,
  allowModelOverride: false,
  learningSteps: ['1m', '10m'],
  relearningSteps: ['10m'],
  maximumInterval: 365 * 3,
})

// Nach einer Lektion ist die Kurzzeit-Lernphase schon erledigt: die Wörter gehen direkt in die
// Wiederholung (bei „gut“ nach etwa 2 Tagen, mit Fehlern nach etwa 1 Tag).
const lektionsSchedulerPromise = DefaultScheduler({
  desiredRetention: 0.9,
  enableFuzz: true,
  enableShortTerm: false,
  allowModelOverride: false,
  maximumInterval: 365 * 3,
})

const VORAUS_LERNEN_MS = 20 * 60 * 1000 // Lernkarten bis zu 20 Min. früher zeigen, statt zu warten
const TAGESWECHSEL_STUNDE = 4 // ein Lerntag beginnt um 4 Uhr morgens

export function beginnLerntag(jetzt = new Date()): number {
  const d = new Date(jetzt)
  if (d.getHours() < TAGESWECHSEL_STUNDE) d.setDate(d.getDate() - 1)
  d.setHours(TAGESWECHSEL_STUNDE, 0, 0, 0)
  return d.getTime()
}

export interface Lernkarte {
  wort: Wort
  richtung: Richtung
  karte: Karte | null // null = neu, noch nie gesehen
}

export interface Vorschau {
  bewertung: Grade
  abstandMs: number
}

/** Welche Richtung(en) gerade geübt werden – jederzeit in der Lernsitzung umschaltbar. */
export type RichtungsWahl = 'beide' | Richtung
export const STANDARD_RICHTUNG: RichtungsWahl = 'beide'

const passt = (r: Richtung, wahl: RichtungsWahl) => wahl === 'beide' || wahl === r

function zuLernkarte(k: Karte): Lernkarte | null {
  const wort = alleWoerter.find((w) => w.id === k.wortId)
  return wort ? { wort, richtung: k.richtung, karte: k } : null
}

/** Wie viele Abfragen in dieser Sitzung noch kommen (für den Zähler beim Wiederholen): alles, was jetzt
 *  fällig ist, plus Lernkarten, die bald wieder fällig werden (z. B. gerade falsch beantwortet) – genau die
 *  Karten, die `naechsteKarte` noch zeigen würde. */
export async function faelligAnzahl(wahl: RichtungsWahl): Promise<number> {
  const ids = new Set(alleWoerter.map((w) => w.id))
  const jetzt = Date.now()
  return (
    await db.karten
      .where('faellig')
      .belowOrEqual(jetzt + VORAUS_LERNEN_MS)
      .toArray()
  ).filter(
    (k) =>
      passt(k.richtung, wahl) &&
      ids.has(k.wortId) &&
      (k.faellig <= jetzt || k.fsrs.state === State.Learning || k.fsrs.state === State.Relearning),
  ).length
}

export async function naechsteKarte(wahl: RichtungsWahl, letzteId?: string): Promise<Lernkarte | null> {
  const jetzt = Date.now()

  // 1. Fällige Karten (die gerade gezeigte nur, wenn sonst nichts da ist)
  const faellig = (await db.karten.where('faellig').belowOrEqual(jetzt).sortBy('faellig')).filter(
    (k) => passt(k.richtung, wahl) && alleWoerter.some((w) => w.id === k.wortId),
  )
  // Möglichst nicht dasselbe Wort direkt in der anderen Richtung – sonst steht die Antwort noch im Kopf
  const letztesWort = letzteId?.split('|')[0]
  const andere = faellig.find((k) => k.wortId !== letztesWort) ?? faellig.find((k) => k.id !== letzteId)
  if (andere) return zuLernkarte(andere)

  // (Neue Wörter kommen über die Lektionen im Lernpfad, nicht hier.)

  if (faellig[0]) return zuLernkarte(faellig[0])

  // 3. Karten, die gerade gelernt werden und bald fällig sind, schon jetzt zeigen
  const bald = (
    await db.karten
      .where('faellig')
      .belowOrEqual(jetzt + VORAUS_LERNEN_MS)
      .sortBy('faellig')
  ).find(
    (k) => passt(k.richtung, wahl) && (k.fsrs.state === State.Learning || k.fsrs.state === State.Relearning),
  )
  return bald ? zuLernkarte(bald) : null
}

export interface Ueberblick {
  faelligJetzt: number
  neuVerfuegbar: number
  gelernteWoerter: number
  woerterGesamt: number
  naechsteFaelligkeit: number | null
}

export async function ueberblick(wahl: RichtungsWahl): Promise<Ueberblick> {
  const jetzt = Date.now()
  const alle = await db.karten.toArray()
  const karten = alle.filter((k) => passt(k.richtung, wahl))
  const spaeter = karten.filter((k) => k.faellig > jetzt).map((k) => k.faellig)
  return {
    faelligJetzt: karten.filter((k) => k.faellig <= jetzt).length,
    neuVerfuegbar: 0,
    gelernteWoerter: new Set(alle.map((k) => k.wortId)).size,
    woerterGesamt: alleWoerter.length,
    naechsteFaelligkeit: spaeter.length ? Math.min(...spaeter) : null,
  }
}

/** Schließt die Wörter einer Lektion ab: neue Wörter bekommen Karten in beiden Richtungen. */
export async function lektionsWoerterSpeichern(woerter: Wort[], fehlerProWort: Map<string, number>) {
  const s = await lektionsSchedulerPromise
  const jetzt = new Date()
  const vorhanden = new Set((await db.karten.toArray()).map((k) => k.id))
  await db.transaction('rw', db.karten, db.lernlog, async () => {
    for (const wort of woerter) {
      const bewertung: Grade = (fehlerProWort.get(wort.id) ?? 0) > 0 ? Rating.Hard : Rating.Good
      for (const richtung of ['hil-de', 'de-hil'] as Richtung[]) {
        const id = karteId(wort.id, richtung)
        if (vorhanden.has(id)) continue
        const { card, revlog } = s.review({
          card: s.newCard({ now: jetzt }),
          grade: bewertung,
          now: jetzt,
        })
        await db.karten.put({
          id,
          wortId: wort.id,
          richtung,
          fsrs: card,
          faellig: new Date(card.dueAt).getTime(),
          erstelltAm: jetzt.getTime(),
        })
        await db.lernlog.put({
          id: wiederholungId(id, jetzt.getTime()),
          karteId: id,
          wortId: wort.id,
          richtung,
          bewertung,
          warNeu: true,
          zeit: jetzt.getTime(),
          fsrsLog: revlog,
        })
      }
    }
  })
  navigator.storage?.persist?.().catch(() => {})
}

export async function vorschau(lk: Lernkarte): Promise<Vorschau[]> {
  const s = await schedulerPromise
  const jetzt = new Date()
  const karte = lk.karte?.fsrs ?? s.newCard({ now: jetzt })
  return [...s.preview({ card: karte, now: jetzt })].map((p) => ({
    bewertung: p.grade as Grade,
    abstandMs: new Date(p.card.dueAt).getTime() - jetzt.getTime(),
  }))
}

export async function bewerten(lk: Lernkarte, bewertung: Grade) {
  const s = await schedulerPromise
  const jetzt = new Date()
  const vorher = lk.karte?.fsrs ?? s.newCard({ now: jetzt })
  const { card, revlog } = s.review({
    card: vorher,
    grade: bewertung,
    now: jetzt,
  })
  const id = karteId(lk.wort.id, lk.richtung)
  await db.transaction('rw', db.karten, db.lernlog, async () => {
    await db.karten.put({
      id,
      wortId: lk.wort.id,
      richtung: lk.richtung,
      fsrs: card,
      faellig: new Date(card.dueAt).getTime(),
      erstelltAm: lk.karte?.erstelltAm ?? jetzt.getTime(),
    })
    await db.lernlog.put({
      id: wiederholungId(id, jetzt.getTime()),
      karteId: id,
      wortId: lk.wort.id,
      richtung: lk.richtung,
      bewertung,
      warNeu: lk.karte === null,
      zeit: jetzt.getTime(),
      fsrsLog: revlog,
    })
  })
  // Browser bitten, die Daten nicht automatisch zu löschen (wichtig für Safari/iPhone)
  navigator.storage?.persist?.().catch(() => {})
}

export const bewertungen = (): {
  wert: Grade
  text: string
  klasse: string
}[] => [
  { wert: Rating.Again, text: tx('Nochmal', 'Again'), klasse: 'nochmal' },
  { wert: Rating.Hard, text: tx('Schwer', 'Hard'), klasse: 'schwer' },
  { wert: Rating.Good, text: tx('Gut', 'Good'), klasse: 'gut' },
  { wert: Rating.Easy, text: tx('Leicht', 'Easy'), klasse: 'leicht' },
]

export function abstandText(ms: number): string {
  const min = ms / 60000
  if (min < 1) return tx('< 1 Min.', '< 1 min')
  if (min < 60) return `${Math.round(min)} ${tx('Min.', 'min')}`
  const std = min / 60
  if (std < 24) return `${Math.round(std)} ${tx('Std.', 'h')}`
  const tage = std / 24
  if (tage < 30) return anzahl(Math.round(tage), 'Tag', 'Tage', 'day', 'days')
  if (tage < 365) return `${Math.round(tage / 30)} ${tx('Mon.', 'mo')}`
  return tx(`${(tage / 365).toFixed(1).replace('.', ',')} J.`, `${(tage / 365).toFixed(1)} yr`)
}
