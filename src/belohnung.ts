// Punkte (XP), Tagesziel und Serie. Alles wird aus den gespeicherten Lektionen und Wiederholungen
// berechnet – dadurch stimmt es auch nach Abgleich oder Laden einer Sicherung.
import { db, holeEinstellung } from './db'
import { heutigerLerntag, montagVon, tagBestimmer, tagVersetzt } from './lerntag'

export const XP_LEKTION = 10
export const XP_FEHLERFREI = 5
export const XP_WIEDERHOLUNG = 1
export const STANDARD_TAGESZIEL = 20
export const TAGESZIELE = [10, 20, 30, 50]

export const xpFuerLektion = (fehler: number) => XP_LEKTION + (fehler === 0 ? XP_FEHLERFREI : 0)

export interface Stand {
  xpHeute: number
  xpGesamt: number
  tagesziel: number
  serie: number // Lerntage in Folge (mit Lektion oder Wiederholung); Pausentage zählen nicht mit
  pausen: string[] // eingesetzte Pausentage in dieser Serie, neuester zuerst
  pauseFrei: boolean // diese Woche noch ein Pausentag übrig?
  heuteAktiv: boolean
  lektionenGesamt: number
  woche: { tag: string; xp: number }[] // die letzten 7 Lerntage, ältester zuerst
}

/**
 * Lerntage in Folge; heute noch nichts gemacht bricht nichts. Der erste verpasste Tag einer Kalenderwoche (Montag bis
 * Sonntag) wird von selbst zum Pausentag: Die Serie geht weiter, der Tag zählt nicht mit. Der zweite beendet sie.
 */
export function serieBerechnen(
  aktiv: Set<string>,
  heute: string,
): { serie: number; pausen: string[]; pauseFrei: boolean } {
  let serie = 0
  let pausen: string[] = []
  const verbraucht = new Set<string>() // Wochen, deren Pausentag schon weg ist
  const erster = [...aktiv].reduce((m, t) => (t < m ? t : m), heute)
  for (let tag = erster; tag <= heute; tag = tagVersetzt(tag, 1)) {
    if (aktiv.has(tag)) serie++
    else if (tag !== heute && serie) {
      const woche = montagVon(tag)
      if (verbraucht.has(woche)) [serie, pausen] = [0, []]
      else {
        verbraucht.add(woche)
        pausen.unshift(tag)
      }
    }
  }
  return { serie, pausen, pauseFrei: !verbraucht.has(montagVon(heute)) }
}

export async function belohnungsStand(): Promise<Stand> {
  const lektionen = await db.lektionslog.toArray()
  const wiederholungen = await db.lernlog.filter((w) => !w.warNeu).toArray()
  const tagesziel = await holeEinstellung('tagesziel', STANDARD_TAGESZIEL)

  const tagVon = await tagBestimmer()
  const xpProTag = new Map<string, number>()
  const plus = (e: { zeit: number; tag?: string }, xp: number) => {
    const tag = tagVon(e)
    xpProTag.set(tag, (xpProTag.get(tag) ?? 0) + xp)
  }
  for (const l of lektionen) plus(l, l.xp)
  for (const w of wiederholungen) plus(w, XP_WIEDERHOLUNG)

  const heute = await heutigerLerntag()
  const heuteAktiv = (xpProTag.get(heute) ?? 0) > 0
  const { serie, pausen, pauseFrei } = serieBerechnen(new Set([...xpProTag].filter(([, xp]) => xp > 0).map(([t]) => t)), heute)

  const woche = Array.from({ length: 7 }, (_, i) => {
    const t = tagVersetzt(heute, i - 6)
    return { tag: t, xp: xpProTag.get(t) ?? 0 }
  })

  return {
    xpHeute: xpProTag.get(heute) ?? 0,
    xpGesamt: [...xpProTag.values()].reduce((a, b) => a + b, 0),
    tagesziel,
    serie,
    pausen,
    pauseFrei,
    heuteAktiv,
    lektionenGesamt: lektionen.length,
    woche,
  }
}

export async function lektionEintragen(e: {
  lektionId: string
  xp: number
  fehler: number
  aufgaben: number
  neueWoerter: number
  dauer?: number
}) {
  const zeit = Date.now()
  await db.lektionslog.put({ id: `${e.lektionId}|${zeit}`, zeit, tag: await heutigerLerntag(), ...e })
}
