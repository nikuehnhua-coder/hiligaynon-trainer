import { DefaultScheduler, Rating, State, type Grade } from 'ts-fsrs'
import { db, holeEinstellung, karteId, wiederholungId, type Karte, type Richtung } from './db'
import { heutigerLerntag, naechsterTageswechsel, tagBestimmer } from './lerntag'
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
export const andereRichtung = (r: Richtung): Richtung => (r === 'hil-de' ? 'de-hil' : 'hil-de')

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

/** Alles, was jetzt noch kommt: Fälliges und Karten, die gerade gelernt werden und in Minuten wieder fällig sind.
 *  `spaeter`: wie viele Wörter bis zum Ende des Lerntags von selbst noch dazukommen (Termine liegen auf einer Uhrzeit). */
export async function heutePlan(
  wahl: RichtungsWahl,
  nur?: Set<string>, // nur diese Wörter (Lernen in einem Set)
): Promise<{ dran: Karte[]; warten: Karte[]; nochmal: number; spaeter: number; bis: number }> {
  const jetzt = Date.now()
  const ende = naechsterTageswechsel(jetzt)
  const karten = (await db.karten.where('faellig').belowOrEqual(Math.max(ende, jetzt + VORAUS_LERNEN_MS)).toArray()).filter(
    (k) => passt(k.richtung, wahl) && (nur ?? alleIds).has(k.wortId) && alleIds.has(k.wortId),
  )
  const jetztDran = (k: Karte) => k.faellig <= jetzt || (imLernen(k) && k.faellig <= jetzt + VORAUS_LERNEN_MS)
  const heute = await heuteGeuebt()
  const { dran, warten } = eineRichtungProTag(karten.filter(jetztDran), heute)
  return {
    dran,
    warten,
    nochmal: dran.filter((k) => heute.has(k.wortId)).length, // heute schon einmal dran gewesen
    spaeter: eineRichtungProTag(karten, heute).dran.length - dran.length,
    bis: Math.min(ende, ...karten.filter((k) => !jetztDran(k)).map((k) => k.faellig - (imLernen(k) ? VORAUS_LERNEN_MS : 0))),
  }
}

/** Was heute dran ist, für jede Anzeige und für die Übung selbst. Nur hier wird gezählt: Die Zahl draußen ist genau das,
 *  was `naechsteKarte` drinnen noch zeigt. Jedes Wort kommt am Tag nur in einer Richtung, deshalb zählen Wörter. */
export interface Heute {
  wahl: RichtungsWahl
  anzahl: number
  woerter: Set<string>
  nochmal: number // davon heute schon einmal gezeigt (falsch gewusst oder ganz neu)
  warten: number // zweite Richtung, kommt erst morgen
  spaeter: number // werden heute noch fällig
  bis: number // so lange stimmt die Zahl, wenn niemand etwas übt
}
export async function zaehlen(wahl: RichtungsWahl, nur?: Set<string>): Promise<Heute> {
  const { dran, warten, ...rest } = await heutePlan(wahl, nur)
  return { wahl, anzahl: dran.length, woerter: new Set(dran.map((k) => k.wortId)), warten: warten.length, ...rest }
}
/** Wie `zaehlen`, in der eingestellten Richtung. */
export const heuteZaehlen = async () => zaehlen(await holeEinstellung<RichtungsWahl>('richtung', STANDARD_RICHTUNG))
export const anzahlIn = (heute: Heute, woerter: Wort[]) => woerter.filter((w) => heute.woerter.has(w.id)).length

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
export const NEU_JE_RUNDE = 10
export async function neueKarten(woerter: Wort[], wahl: RichtungsWahl, hoechstens = NEU_JE_RUNDE): Promise<Lernkarte[]> {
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

/** Was eine Antwort verändert hat, damit `zuruecknehmen` alles genau so zurücklegen kann. */
export interface Abdruck {
  id: string
  vorher: Karte | undefined // undefined = das Wort war neu
  faellig: number // der Termin, den die Antwort gesetzt hat
  log: string
  zweite?: string // dabei angelegte Karte der anderen Richtung
}

/** `dauer`: wie lange die Karte gebraucht hat (ms, für die Lernzeit); `zweite`: die andere Richtung ab morgen dazulegen. */
export async function bewerten(
  lk: Lernkarte,
  bewertung: Grade,
  { dauer, zweite = false }: { dauer?: number; zweite?: boolean } = {},
): Promise<Abdruck> {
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
  const faellig = new Date(card.dueAt).getTime()
  const abdruck: Abdruck = { id, vorher: undefined, faellig, log: wiederholungId(id, jetzt.getTime()) }
  await db.transaction('rw', db.karten, db.lernlog, async () => {
    abdruck.vorher = await db.karten.get(id)
    await db.karten.put({
      id,
      wortId: lk.wort.id,
      richtung: lk.richtung,
      fsrs: card,
      faellig,
      erstelltAm: lk.karte?.erstelltAm ?? jetzt.getTime(),
    })
    await db.lernlog.put({
      id: abdruck.log,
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
    if (zweite && !lk.karte && !(await db.karten.get(karteId(lk.wort.id, andere)))) {
      abdruck.zweite = karteId(lk.wort.id, andere)
      await db.karten.put({
        id: karteId(lk.wort.id, andere),
        wortId: lk.wort.id,
        richtung: andere,
        fsrs: s.newCard({ now: jetzt }),
        faellig: jetzt.getTime() + TAG_MS / 2, // am selben Lerntag hält `eineRichtungProTag` sie zurück
        erstelltAm: jetzt.getTime(),
      })
    }
  })
  // Browser bitten, die Daten nicht automatisch zu löschen (wichtig für Safari/iPhone)
  navigator.storage?.persist?.().catch(() => {})
  return abdruck
}

/** Nimmt die letzte Antwort zurück: Karte, Termin und Punkte sind danach genau wie vorher. Hat inzwischen ein anderes
 *  Gerät dieselbe Karte geändert, bleibt alles, wie es ist (`false`). */
export async function zuruecknehmen(a: Abdruck, verwechslung?: string | null): Promise<boolean> {
  return db.transaction('rw', db.karten, db.lernlog, db.einstellungen, async () => {
    if ((await db.karten.get(a.id))?.faellig !== a.faellig) return false
    if (a.vorher) await db.karten.put(a.vorher)
    else await db.karten.delete(a.id)
    if (a.zweite) await db.karten.delete(a.zweite)
    await db.lernlog.delete(a.log)
    if (verwechslung) await db.einstellungen.delete(verwechslung)
    return true
  })
}
