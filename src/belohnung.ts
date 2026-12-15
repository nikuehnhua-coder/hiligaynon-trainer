// Punkte (XP), Tagesziel und Serie. Alles wird aus den gespeicherten Lektionen und Wiederholungen
// berechnet – dadurch stimmt es auch nach Abgleich oder Laden einer Sicherung.
import { db, holeEinstellung } from './db'
import { beginnLerntag } from './lernen'

export const XP_LEKTION = 10
export const XP_FEHLERFREI = 5
export const XP_WIEDERHOLUNG = 1
export const STANDARD_TAGESZIEL = 20
export const TAGESZIELE = [10, 20, 30, 50]

export const xpFuerLektion = (fehler: number) => XP_LEKTION + (fehler === 0 ? XP_FEHLERFREI : 0)

const TAG_MS = 24 * 60 * 60 * 1000

export interface Stand {
  xpHeute: number
  xpGesamt: number
  tagesziel: number
  serie: number // Tage in Folge mit mindestens einer Lektion oder Wiederholung
  heuteAktiv: boolean
  lektionenGesamt: number
  woche: { tag: number; xp: number }[] // die letzten 7 Lerntage, ältester zuerst
}

export async function belohnungsStand(): Promise<Stand> {
  const lektionen = await db.lektionslog.toArray()
  const wiederholungen = await db.lernlog.filter((w) => !w.warNeu).toArray()
  const tagesziel = await holeEinstellung('tagesziel', STANDARD_TAGESZIEL)

  const xpProTag = new Map<number, number>()
  const plus = (zeit: number, xp: number) => {
    const tag = beginnLerntag(new Date(zeit))
    xpProTag.set(tag, (xpProTag.get(tag) ?? 0) + xp)
  }
  for (const l of lektionen) plus(l.zeit, l.xp)
  for (const w of wiederholungen) plus(w.zeit, XP_WIEDERHOLUNG)

  const heute = beginnLerntag()
  const heuteAktiv = (xpProTag.get(heute) ?? 0) > 0
  // Die Serie zählt rückwärts ab heute – oder ab gestern, wenn heute noch nichts gemacht wurde.
  let serie = 0
  let tag = heuteAktiv ? heute : heute - TAG_MS
  while ((xpProTag.get(tag) ?? 0) > 0) {
    serie++
    tag = beginnLerntag(new Date(tag - TAG_MS / 2)) // robust gegen Zeitumstellung
  }

  const woche = Array.from({ length: 7 }, (_, i) => {
    const t = beginnLerntag(new Date(heute - (6 - i) * TAG_MS + TAG_MS / 2))
    return { tag: t, xp: xpProTag.get(t) ?? 0 }
  })

  return {
    xpHeute: xpProTag.get(heute) ?? 0,
    xpGesamt: [...xpProTag.values()].reduce((a, b) => a + b, 0),
    tagesziel,
    serie,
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
}) {
  const zeit = Date.now()
  await db.lektionslog.put({ id: `${e.lektionId}|${zeit}`, zeit, ...e })
}
