// Nach einem Neustart weitermachen. iPhones laden Seiten von selbst neu, wenn der Speicher knapp wird. Hier merkt sich das Gerät:
// 1. den Ort: Tab, Linie, Halt, offenes Set und angefangene Übung. Nach dem Neuladen geht es genau dort weiter, am nächsten Lerntag beim Jeepney.
// 2. den Entwurf einer angefangenen Übung mit allen gegebenen Antworten. Wer sie selbst verlässt, verwirft ihn wie bisher.
// 3. Abstürze: War die Seite beim letzten Mal zu sehen und hat sich nie verabschiedet, ist sie abgestürzt. Zwei kurz hintereinander: ohne Straße starten.
// Alles nur auf diesem Gerät (localStorage), nichts davon gehört zum Lernstand.
import { lerntag } from './lerntag'

const ORT = 'ort'
const ENTWURF = 'entwurf'
const LAEUFT = 'laeuft'
const ABSTUERZE = 'abstuerze'
/** Neu geöffnet (nicht nur neu geladen): Nur so lange danach geht es am alten Ort weiter */
const FRISCH_MS = 30 * 60_000
/** So lange lässt sich eine angefangene Übung fortsetzen */
const ENTWURF_MS = 12 * 60 * 60_000
/** Zwei Abstürze in dieser Zeit: sparsame Ansicht */
const KURZ_MS = 5 * 60_000

type Ablage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
const lesen = <T,>(name: string, ablage: () => Ablage = () => localStorage): T | null => {
  try {
    return JSON.parse(ablage().getItem(name) ?? 'null') as T | null
  } catch {
    return null
  }
}
const schreiben = (name: string, wert: unknown, ablage: () => Ablage = () => localStorage) => {
  try {
    if (wert === null) ablage().removeItem(name)
    else ablage().setItem(name, JSON.stringify(wert))
  } catch {
    /* Speicher voll oder gesperrt: Dann beginnt die App eben von vorn */
  }
}

// ---------- Ort ----------

export type OffeneUebung = { art: 'lektion' | 'grammatik'; id: string } | { art: 'einstufung'; linie: number } | { art: 'lernen'; minuten?: number }
export interface Ort {
  tab?: string
  set?: string | null
  linie?: number | null
  halt?: string | null
  offen?: OffeneUebung | null
}
type OrtNotiz = Ort & { tag: string; zeit: number }

/** Gilt der gemerkte Ort noch? Neu geladen: am selben Lerntag. Neu geöffnet: nur kurz danach. */
export const ortGilt = (o: { tag: string; zeit: number } | null, jetzt: number, neuGeladen: boolean) =>
  !!o && o.tag === lerntag(jetzt) && (neuGeladen || Math.abs(jetzt - o.zeit) < FRISCH_MS)

let ort: Ort = {}
let start: Ort = {}
/** Wo es beim Start weitergeht (leer: von vorn) */
export const startOrt = () => start
export function ortMerken(teil: Ort) {
  ort = { ...ort, ...teil }
  schreiben(ORT, { ...ort, tag: lerntag(Date.now()), zeit: Date.now() })
}
/** Nach einem Fehler beim Zeichnen nicht wieder dorthin zurück */
export const ortVergessen = () => schreiben(ORT, null)

// ---------- Entwurf ----------

interface Entwurf<T> {
  art: string
  id: string
  zeit: number
  stand: T
}
export function entwurfLesen<T>(art: string, id: string): T | null {
  const e = lesen<Entwurf<T>>(ENTWURF)
  return e && e.art === art && e.id === id && Math.abs(Date.now() - e.zeit) < ENTWURF_MS ? e.stand : null
}
export const entwurfMerken = <T,>(art: string, id: string, stand: T) => schreiben(ENTWURF, { art, id, zeit: Date.now(), stand } satisfies Entwurf<T>)
export const entwurfWeg = () => schreiben(ENTWURF, null)
/** Gespeichert: Nach einem Neuladen nicht noch einmal von vorn beginnen */
export function uebungFertig() {
  entwurfWeg()
  ortMerken({ offen: null })
}

// ---------- Abstürze ----------

/** Zeitpunkte der Abstürze, die noch zählen; `neu`: gerade kam einer dazu */
export const abstuerzeZaehlen = (bisher: number[], neu: boolean, jetzt: number) => [...bisher.filter((z) => jetzt - z < KURZ_MS && z <= jetzt), ...(neu ? [jetzt] : [])]

let sparsamJetzt = false
/** Die App ist gerade zweimal abgestürzt: ohne Straße starten */
export const sparsam = () => sparsamJetzt
export function strasseWieder() {
  sparsamJetzt = false
  schreiben(ABSTUERZE, null)
}

/** Einmal beim Start, bevor etwas gezeichnet wird */
export function neustartEinrichten() {
  const jetzt = Date.now()
  const sitzung = () => sessionStorage
  let fenster = lesen<string>('fenster', sitzung)
  const neuGeladen = fenster !== null
  if (!fenster) {
    fenster = String(jetzt) + String(Math.random()).slice(2, 8)
    schreiben('fenster', fenster, sitzung)
  }

  const notiz = lesen<OrtNotiz>(ORT)
  if (notiz && ortGilt(notiz, jetzt, neuGeladen)) ort = start = notiz

  // Im Browser können mehrere Fenster offen sein: Nur das eigene zählt. Vom Homescreen gibt es immer nur eines
  const lief = lesen<string>(LAEUFT)
  const allein = !!(navigator as { standalone?: boolean }).standalone
  const abstuerze = abstuerzeZaehlen(lesen<number[]>(ABSTUERZE) ?? [], lief !== null && (lief === fenster || allein), jetzt)
  schreiben(ABSTUERZE, abstuerze.length ? abstuerze : null)
  sparsamJetzt = abstuerze.length >= 2

  const melden = (da: boolean) => {
    if (da) schreiben(LAEUFT, fenster)
    else if (lesen(LAEUFT) === fenster) schreiben(LAEUFT, null)
    if (!da && ort.tab) ortMerken({}) // die Uhr für „kurz danach“ läuft ab dem Weglegen
  }
  melden(!document.hidden)
  document.addEventListener('visibilitychange', () => melden(!document.hidden))
  window.addEventListener('pagehide', () => melden(false))
  window.addEventListener('pageshow', () => melden(!document.hidden))
}
