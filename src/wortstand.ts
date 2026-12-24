// Wie gut sitzt ein Wort? Aus Karten und Lernverlauf berechnet (nichts extra gespeichert).
import { db, type Karte } from './db'

export interface WortStand {
  faellig: number // früheste Fälligkeit (ms)
  nochmal: number // wie oft zuletzt falsch (letzte 8 Abfragen)
  schwer: boolean // braucht besondere Aufmerksamkeit
  sicher: boolean // hält voraussichtlich drei Wochen oder länger
}

const LETZTE = 8
export const SICHER_TAGE = 21

export async function wortStaende(): Promise<Map<string, WortStand>> {
  const karten = await db.karten.toArray()
  const log = await db.lernlog.orderBy('zeit').toArray()
  const proWort = new Map<string, Karte[]>()
  for (const k of karten) proWort.set(k.wortId, [...(proWort.get(k.wortId) ?? []), k])
  const verlauf = new Map<string, number[]>()
  for (const l of log) {
    const v = verlauf.get(l.wortId) ?? []
    v.push(l.bewertung)
    if (v.length > LETZTE) v.shift()
    verlauf.set(l.wortId, v)
  }
  const staende = new Map<string, WortStand>()
  for (const [id, ks] of proWort) {
    const v = verlauf.get(id) ?? []
    const nochmal = v.filter((b) => b === 1).length
    // „Schwer“ (auch: Fehler schon in der Lektion) zählt halb
    const muehe = nochmal + v.filter((b) => b === 2).length / 2
    // Zuletzt zweimal gewusst: gilt nicht mehr als schwer, auch wenn es früher hakte
    const erholt = v.length >= 2 && v.slice(-2).every((b) => b >= 3)
    staende.set(id, {
      faellig: Math.min(...ks.map((k) => k.faellig)),
      nochmal,
      schwer: !erholt && muehe >= 1,
      sicher: ks.every((k) => k.fsrs.scheduledDays >= SICHER_TAGE),
    })
  }
  return staende
}
