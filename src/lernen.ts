import { DefaultScheduler, Rating, State, type Grade } from 'ts-fsrs'
import { db, karteId, wiederholungId, holeEinstellung, type Karte, type Richtung } from './db'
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

export const STANDARD_NEUE_PRO_TAG = 10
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

async function neueHeuteGelernt(): Promise<number> {
  const seit = beginnLerntag()
  return db.lernlog.where('zeit').aboveOrEqual(seit).filter((w) => w.warNeu).count()
}

/** Welche Richtung(en) gerade geübt werden – jederzeit in der Lernsitzung umschaltbar. */
export type RichtungsWahl = 'beide' | Richtung
export const STANDARD_RICHTUNG: RichtungsWahl = 'beide'

const passt = (r: Richtung, wahl: RichtungsWahl) => wahl === 'beide' || wahl === r

/** Neue Karten in Lernreihenfolge. Bei "beide" wird die Gegenrichtung (Deutsch → Hiligaynon) erst
 *  freigeschaltet, wenn das Wort an einem früheren Tag schon einmal gelernt wurde. Wer ausdrücklich
 *  nur Deutsch → Hiligaynon übt, bekommt alle Wörter (bereits bekannte zuerst). */
async function neueKandidaten(wahl: RichtungsWahl): Promise<Lernkarte[]> {
  const vorhanden = new Map((await db.karten.toArray()).map((k) => [k.id, k]))
  const heute = beginnLerntag()

  if (wahl === 'de-hil') {
    const offen = alleWoerter.filter((w) => !vorhanden.has(karteId(w.id, 'de-hil')))
    const bekannt = offen.filter((w) => vorhanden.has(karteId(w.id, 'hil-de')))
    const unbekannt = offen.filter((w) => !vorhanden.has(karteId(w.id, 'hil-de')))
    return [...bekannt, ...unbekannt].map((wort) => ({ wort, richtung: 'de-hil', karte: null }))
  }

  const gegenrichtung: Lernkarte[] = []
  const erstrichtung: Lernkarte[] = []
  for (const wort of alleWoerter) {
    const hin = vorhanden.get(karteId(wort.id, 'hil-de'))
    if (!hin) erstrichtung.push({ wort, richtung: 'hil-de', karte: null })
    else if (wahl === 'beide' && !vorhanden.has(karteId(wort.id, 'de-hil')) && hin.erstelltAm < heute)
      gegenrichtung.push({ wort, richtung: 'de-hil', karte: null })
  }
  // abwechselnd mischen, damit jeden Tag sowohl neue Wörter als auch die Gegenrichtung drankommen
  const gemischt: Lernkarte[] = []
  for (let i = 0; i < Math.max(gegenrichtung.length, erstrichtung.length); i++) {
    if (erstrichtung[i]) gemischt.push(erstrichtung[i])
    if (gegenrichtung[i]) gemischt.push(gegenrichtung[i])
  }
  return gemischt
}

function zuLernkarte(k: Karte): Lernkarte | null {
  const wort = alleWoerter.find((w) => w.id === k.wortId)
  return wort ? { wort, richtung: k.richtung, karte: k } : null
}

export async function naechsteKarte(wahl: RichtungsWahl, letzteId?: string): Promise<Lernkarte | null> {
  const jetzt = Date.now()

  // 1. Fällige Karten (die gerade gezeigte nur, wenn sonst nichts da ist)
  const faellig = (await db.karten.where('faellig').belowOrEqual(jetzt).sortBy('faellig')).filter(
    (k) => passt(k.richtung, wahl) && alleWoerter.some((w) => w.id === k.wortId),
  )
  const andere = faellig.find((k) => k.id !== letzteId)
  if (andere) return zuLernkarte(andere)

  // 2. Neue Karten, solange das Tageslimit nicht erreicht ist
  const limit = await holeEinstellung('neueProTag', STANDARD_NEUE_PRO_TAG)
  if ((await neueHeuteGelernt()) < limit) {
    const neu = (await neueKandidaten(wahl))[0]
    if (neu) return neu
  }

  if (faellig[0]) return zuLernkarte(faellig[0])

  // 3. Karten, die gerade gelernt werden und bald fällig sind, schon jetzt zeigen
  const bald = (await db.karten.where('faellig').belowOrEqual(jetzt + VORAUS_LERNEN_MS).sortBy('faellig')).find(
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
  const limit = await holeEinstellung('neueProTag', STANDARD_NEUE_PRO_TAG)
  const neuUebrig = Math.max(0, limit - (await neueHeuteGelernt()))
  const kandidaten = (await neueKandidaten(wahl)).length
  const spaeter = karten.filter((k) => k.faellig > jetzt).map((k) => k.faellig)
  return {
    faelligJetzt: karten.filter((k) => k.faellig <= jetzt).length,
    neuVerfuegbar: Math.min(neuUebrig, kandidaten),
    gelernteWoerter: new Set(alle.map((k) => k.wortId)).size,
    woerterGesamt: alleWoerter.length,
    naechsteFaelligkeit: spaeter.length ? Math.min(...spaeter) : null,
  }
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
  const { card, revlog } = s.review({ card: vorher, grade: bewertung, now: jetzt })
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

export const BEWERTUNGEN: { wert: Grade; text: string; klasse: string }[] = [
  { wert: Rating.Again, text: 'Nochmal', klasse: 'nochmal' },
  { wert: Rating.Hard, text: 'Schwer', klasse: 'schwer' },
  { wert: Rating.Good, text: 'Gut', klasse: 'gut' },
  { wert: Rating.Easy, text: 'Leicht', klasse: 'leicht' },
]

export function abstandText(ms: number): string {
  const min = ms / 60000
  if (min < 1) return '< 1 Min.'
  if (min < 60) return `${Math.round(min)} Min.`
  const std = min / 60
  if (std < 24) return `${Math.round(std)} Std.`
  const tage = std / 24
  if (tage < 30) return `${Math.round(tage)} ${Math.round(tage) === 1 ? 'Tag' : 'Tage'}`
  if (tage < 365) return `${Math.round(tage / 30)} Mon.`
  return `${(tage / 365).toFixed(1).replace('.', ',')} J.`
}
