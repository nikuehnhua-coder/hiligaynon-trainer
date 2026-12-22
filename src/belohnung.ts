// Punkte (XP), Tagesziel und Serie. Alles wird aus den gespeicherten Lektionen und Wiederholungen
// berechnet – dadurch stimmt es auch nach Abgleich oder Laden einer Sicherung.
import { db, holeEinstellung } from './db'
import { heutigerLerntag, tagBestimmer, tagVersetzt } from './lerntag'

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
  serie: number // Tage in Folge mit mindestens einer Lektion oder Wiederholung
  heuteAktiv: boolean
  lektionenGesamt: number
  woche: { tag: string; xp: number }[] // die letzten 7 Lerntage, ältester zuerst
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
  // Die Serie zählt rückwärts ab heute – oder ab gestern, wenn heute noch nichts gemacht wurde.
  let serie = 0
  let tag = heuteAktiv ? heute : tagVersetzt(heute, -1)
  while ((xpProTag.get(tag) ?? 0) > 0) {
    serie++
    tag = tagVersetzt(tag, -1)
  }

  const woche = Array.from({ length: 7 }, (_, i) => {
    const t = tagVersetzt(heute, i - 6)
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
  await db.lektionslog.put({ id: `${e.lektionId}|${zeit}`, zeit, tag: await heutigerLerntag(), ...e })
}
