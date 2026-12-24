import { anzahl, tx } from './sprache'
import { DefaultScheduler, Rating, State, type Grade } from 'ts-fsrs'
import { db, karteId, wiederholungId, type Karte, type Richtung } from './db'
import { heutigerLerntag, tagBestimmer } from './lerntag'
import { alleWoerter, wortNachId, type Wort } from './vokabeln'
import type { WortStand } from './wortstand'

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
export interface Lernkarte {
  wort: Wort
  richtung: Richtung
  karte: Karte | null // null = neu, noch nie gesehen
}

export interface Vorschau {
  bewertung: Grade
  abstandMs: number
}

const alleIds = new Set(alleWoerter.map((w) => w.id))

/** Welche Richtung(en) gerade geübt werden – jederzeit in der Lernsitzung umschaltbar. */
export type RichtungsWahl = 'beide' | Richtung
export const STANDARD_RICHTUNG: RichtungsWahl = 'beide'

const passt = (r: Richtung, wahl: RichtungsWahl) => wahl === 'beide' || wahl === r

function zuLernkarte(k: Karte): Lernkarte | null {
  const wort = wortNachId.get(k.wortId)
  return wort ? { wort, richtung: k.richtung, karte: k } : null
}

const TAG_MS = 24 * 60 * 60 * 1000
const imLernen = (k: Karte) => k.fsrs.state === State.Learning || k.fsrs.state === State.Relearning
const andereRichtung = (r: Richtung): Richtung => (r === 'hil-de' ? 'de-hil' : 'hil-de')

/**
 * Die beiden Richtungen eines Worts kommen nie am selben Lerntag, sonst verrät die erste Karte die zweite.
 * Kein Termin wird dafür verschoben: Die zweite Karte bleibt fällig und wartet nur bis zum nächsten Lerntag.
 * Zuerst kommt die, die schon länger fällig ist, so bleibt nie eine liegen. `heute`: Wort → heute geübte Richtung.
 */
export function eineRichtungProTag(
  karten: Karte[],
  heute: Map<string, Richtung>,
): { dran: Karte[]; warten: Karte[] } {
  const dran: Karte[] = []
  const warten: Karte[] = []
  const vergeben = new Set<string>()
  for (const k of [...karten].sort((a, b) => a.faellig - b.faellig || (a.id < b.id ? 1 : -1))) {
    const r = heute.get(k.wortId)
    // „Nochmal“ kommt am selben Tag zurück, alles andere an einem Tag nur einmal
    if (vergeben.has(k.wortId) || (r && (r !== k.richtung || !imLernen(k)))) warten.push(k)
    else {
      dran.push(k)
      vergeben.add(k.wortId)
    }
  }
  return { dran, warten }
}

/** In welcher Richtung ein Wort an diesem Lerntag schon geübt wurde (die letzte zählt). Eine Lektion legt beide
 *  Karten im selben Moment an und legt deshalb noch keine Richtung fest. */
async function heuteGeuebt(): Promise<Map<string, Richtung>> {
  const heute = await heutigerLerntag()
  const tagVon = await tagBestimmer()
  const letzte = (await db.lernlog.where('zeit').above(Date.now() - 2 * TAG_MS).toArray()).filter(
    (e) => tagVon(e) === heute,
  )
  const ids = new Set(letzte.map((e) => e.id))
  return new Map(
    letzte
      .filter((e) => !ids.has(wiederholungId(karteId(e.wortId, andereRichtung(e.richtung)), e.zeit)))
      .sort((a, b) => a.zeit - b.zeit)
      .map((e) => [e.wortId, e.richtung]),
  )
}

/** Alles, was heute noch kommt: Fälliges und Karten, die gerade gelernt werden und in Minuten wieder fällig sind. */
export async function heutePlan(
  wahl: RichtungsWahl,
  nur?: Set<string>, // nur diese Wörter (Lernen in einem Set)
): Promise<{ dran: Karte[]; warten: Karte[] }> {
  const jetzt = Date.now()
  const karten = await db.karten
    .where('faellig')
    .belowOrEqual(jetzt + VORAUS_LERNEN_MS)
    .toArray()
  return eineRichtungProTag(
    karten.filter(
      (k) =>
        passt(k.richtung, wahl) &&
        (nur ?? alleIds).has(k.wortId) &&
        alleIds.has(k.wortId) &&
        (k.faellig <= jetzt || imLernen(k)),
    ),
    await heuteGeuebt(),
  )
}

/** Wie viele Abfragen heute noch kommen, genau die Karten, die `naechsteKarte` noch zeigen würde. */
export const faelligAnzahl = async (wahl: RichtungsWahl, nur?: Set<string>): Promise<number> =>
  (await heutePlan(wahl, nur)).dran.length

/** Was zuerst, wenn die Zeit nicht für alles reicht: was schwerfällt und was gemessen an seinem Abstand am
 *  längsten überfällig ist, also am ehesten vergessen wird. */
export function wichtigkeit(k: Karte, stand: WortStand | undefined, jetzt = Date.now()): number {
  const abstand = Math.max(1, k.fsrs.scheduledDays) * TAG_MS
  return Math.min(3, (jetzt - k.faellig) / abstand) + (stand?.schwer ? 1.5 : 0) + Math.min(3, stand?.nochmal ?? 0) * 0.5
}

export async function naechsteKarte(
  wahl: RichtungsWahl,
  letzteId?: string,
  nur?: Set<string>,
  staende?: Map<string, WortStand>, // gesetzt = das Wichtigste zuerst („5 Minuten“)
): Promise<Lernkarte | null> {
  const jetzt = Date.now()
  const { dran } = await heutePlan(wahl, nur)
  const faellig = dran.filter((k) => k.faellig <= jetzt)
  if (staende)
    faellig.sort((a, b) => wichtigkeit(b, staende.get(b.wortId), jetzt) - wichtigkeit(a, staende.get(a.wortId), jetzt))

  // 1. Fällige Karten, die gerade gezeigte nur, wenn sonst nichts da ist
  // Nicht dasselbe Wort direkt noch einmal, sonst steht die Antwort noch im Kopf
  const letztesWort = letzteId?.split('|')[0]
  const andere = faellig.find((k) => k.wortId !== letztesWort) ?? faellig.find((k) => k.id !== letzteId) ?? faellig[0]
  if (andere) return zuLernkarte(andere)
  // (Neue Wörter kommen über die Lektionen im Lernpfad, nicht hier.)
  // 2. Karten, die gerade gelernt werden und bald fällig sind, schon jetzt zeigen
  return dran[0] ? zuLernkarte(dran[0]) : null
}

/** Noch nie geübte Wörter eines Sets als Lernkarten. Bei „beide“ heute nur erkennen (Hiligaynon → Deutsch); die andere
 *  Richtung legt `bewerten` für den nächsten Lerntag an. */
export async function neueKarten(woerter: Wort[], wahl: RichtungsWahl, hoechstens = 10): Promise<Lernkarte[]> {
  const da = new Set((await db.karten.toArray()).map((k) => k.wortId))
  const neue = woerter.filter((w) => !da.has(w.id)).slice(0, hoechstens)
  return neue.map((wort) => ({ wort, richtung: wahl === 'beide' ? 'hil-de' : wahl, karte: null }))
}

/** Schließt die Wörter einer Lektion ab: neue Wörter bekommen Karten in beiden Richtungen. */
export async function lektionsWoerterSpeichern(woerter: Wort[], fehlerProWort: Map<string, number>) {
  const s = await lektionsSchedulerPromise
  const jetzt = new Date()
  const tag = await heutigerLerntag()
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
          tag,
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

/** `dauer`: wie lange die Karte gebraucht hat (ms, für die Lernzeit); `zweite`: die andere Richtung ab morgen dazulegen. */
export async function bewerten(
  lk: Lernkarte,
  bewertung: Grade,
  { dauer, zweite = false }: { dauer?: number; zweite?: boolean } = {},
) {
  const s = await schedulerPromise
  const jetzt = new Date()
  const vorher = lk.karte?.fsrs ?? s.newCard({ now: jetzt })
  const { card, revlog } = s.review({
    card: vorher,
    grade: bewertung,
    now: jetzt,
  })
  const id = karteId(lk.wort.id, lk.richtung)
  const tag = await heutigerLerntag()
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
      warNeu: vorher.state === State.New,
      zeit: jetzt.getTime(),
      tag,
      ...(dauer !== undefined && { dauer }),
      fsrsLog: revlog,
    })
    const andere = andereRichtung(lk.richtung)
    if (zweite && !lk.karte && !(await db.karten.get(karteId(lk.wort.id, andere))))
      await db.karten.put({
        id: karteId(lk.wort.id, andere),
        wortId: lk.wort.id,
        richtung: andere,
        fsrs: s.newCard({ now: jetzt }),
        faellig: jetzt.getTime() + TAG_MS / 2, // am selben Lerntag hält `eineRichtungProTag` sie zurück
        erstelltAm: jetzt.getTime(),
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
