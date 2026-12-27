// Lerntage: Jeder Eintrag merkt sich beim Speichern seinen Tag („2026-12-22“) nach der Uhr vor Ort.
// Dadurch ändern Reisen in andere Zeitzonen und die Zeitumstellung nichts an Serie, Punkten und Woche.
import { db, holeEinstellung } from './db'

const TAGESWECHSEL_STUNDE = 4 // ein Lerntag beginnt um 4 Uhr morgens
const STUNDE_MS = 60 * 60 * 1000

/** Kalendertag „JJJJ-MM-TT“, zu dem ein Zeitpunkt zählt; `zone` nur für alte Einträge ohne eigenen Tag. */
export function lerntag(zeit: number, zone?: string): string {
  const teile = new Intl.DateTimeFormat('en-CA', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(zeit)
  const teil = (art: string) => teile.find((t) => t.type === art)!.value
  const tag = `${teil('year')}-${teil('month')}-${teil('day')}`
  return Number(teil('hour')) < TAGESWECHSEL_STUNDE ? tagVersetzt(tag, -1) : tag
}

/** Wann der laufende Lerntag nach der Uhr vor Ort endet. */
export function naechsterTageswechsel(jetzt: number): number {
  const d = new Date(jetzt)
  if (d.getHours() >= TAGESWECHSEL_STUNDE) d.setDate(d.getDate() + 1)
  return d.setHours(TAGESWECHSEL_STUNDE, 0, 0, 0)
}

/** Kalenderrechnung ohne Uhrzeit, unabhängig von Zeitzone und Zeitumstellung. */
export function tagVersetzt(tag: string, tage: number): string {
  const d = new Date(`${tag}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + tage)
  return d.toISOString().slice(0, 10)
}

/** Montag der Kalenderwoche, in der ein Lerntag liegt. */
export const montagVon = (tag: string) => tagVersetzt(tag, -((new Date(`${tag}T00:00:00Z`).getUTCDay() + 6) % 7))

/** Tag eines gespeicherten Eintrags. Alte Einträge ohne `tag` zählen in der Zeitzone, in der sie entstanden. */
export async function tagBestimmer(): Promise<(e: { zeit: number; tag?: string }) => string> {
  const zone = await holeEinstellung<string | undefined>('alteZeitzone', undefined)
  const cache = new Map<number, string>() // alle Zeitpunkte derselben Stunde liegen am selben Lerntag
  return (e) => {
    if (e.tag) return e.tag
    const stunde = Math.floor(e.zeit / STUNDE_MS)
    if (!cache.has(stunde)) cache.set(stunde, lerntag(e.zeit, zone))
    return cache.get(stunde)!
  }
}

/** Der laufende Lerntag. Wer nach Westen fliegt, erlebt ein Datum zweimal: Dann gilt der schon begonnene
 *  spätere Tag weiter, statt dass Serie und Tagespunkte zurückspringen. */
export async function heutigerLerntag(): Promise<string> {
  const heute = lerntag(Date.now())
  const tagVon = await tagBestimmer()
  const letzte = [await db.lektionslog.orderBy('zeit').last(), await db.lernlog.orderBy('zeit').last()]
  const morgen = tagVersetzt(heute, 1)
  return letzte.some((e) => e && tagVon(e) === morgen) ? morgen : heute
}

/** Einmalig: Zeitzone festhalten, in der die bisherigen Einträge (noch ohne Tag) entstanden sind. */
export async function alteZeitzoneMerken() {
  if (await db.einstellungen.get('alteZeitzone')) return
  const alt =
    (await db.lektionslog.filter((e) => !e.tag).first()) ?? (await db.lernlog.filter((e) => !e.tag).first())
  if (alt)
    await db.einstellungen.put({
      schluessel: 'alteZeitzone',
      wert: Intl.DateTimeFormat().resolvedOptions().timeZone,
    })
}
