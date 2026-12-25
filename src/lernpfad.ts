// Der Lernpfad wird automatisch aus den Vokabeldaten gebaut – neue Wörter landen von selbst
// in der passenden Einheit, ohne Codeänderung.
//
// Aufbau: Niveau (Stufe) → Halt (ein Thema) → Lektionen mit 8–10 Wörtern. Welches Wort zu welchem Halt gehört, steht
// fest in data/pfad/halte.json, damit neue Wörter den Fortschritt nie verschieben (siehe pfadbau.ts).
import festeHalte from '../data/pfad/halte.json'
import { bauePfad, type FesterHalt } from './pfadbau'
import { linienVerteilen } from './linien'
import { getrennteGruppen } from './aehnlich'
import { alleWoerter, type Wort } from './vokabeln'
import { alleGrammatik, type Grammatik } from './grammatikDaten'

export interface Lektion {
  id: string
  nummer: number // innerhalb des Halts, ab 1
  woerter: Wort[]
}

export interface Einheit {
  id: string
  nummer: number
  stufe: number // Niveau
  linie: number // Jeepney-Linie (linien.ts); ein Niveau kann mehrere haben
  thema: string
  titel: string // z. B. „Essen 2“
  farbe: string // Themenfarbe für Haltestelle, Lektion und Stempel
  lektionen: Lektion[] // bei Grammatik-Halten leer
  grammatik?: Grammatik // gesetzt, wenn der Halt ein Grammatik-Halt ist
}

// Farben im Stil bemalter Jeepneys – kräftig, aber nicht grell
export const FARBEN = {
  wein: '#9b2f3a',
  terrakotta: '#b8653a',
  ocker: '#c99a2e',
  salbei: '#5f8a5e',
  petrol: '#1b7a7f',
  blau: '#3b5b8c',
  pflaume: '#7a5a7e',
  rose: '#a8576a',
}

const THEMENFARBE: Record<string, string> = {
  Begrüßung: FARBEN.rose,
  Grundwörter: FARBEN.blau,
  Zahlen: FARBEN.pflaume,
  Essen: FARBEN.terrakotta,
  Markt: FARBEN.wein,
  Wege: FARBEN.salbei,
  Zeit: FARBEN.petrol,
  Familie: FARBEN.rose,
  Wetter: FARBEN.blau,
  Gefühle: FARBEN.wein,
  Verben: FARBEN.terrakotta,
  Körper: FARBEN.rose,
  Zuhause: FARBEN.ocker,
  Tiere: FARBEN.salbei,
  Natur: FARBEN.petrol,
  Eigenschaften: FARBEN.pflaume,
  Gespräche: FARBEN.blau,
  Arbeit: FARBEN.terrakotta,
  Gesellschaft: FARBEN.wein,
  Kultur: FARBEN.pflaume,
  Schule: FARBEN.salbei,
  Gesundheit: FARBEN.rose,
  Freizeit: FARBEN.ocker,
  Reisen: FARBEN.petrol,
  Musik: FARBEN.pflaume,
  Redewendungen: FARBEN.ocker,
}

export const farbeVon = (thema: string) => THEMENFARBE[thema] ?? FARBEN.petrol

export const STUFEN: Record<number, string> = {
  1: 'Überleben',
  2: 'Alltag',
  3: 'Gespräche',
  4: 'Fortgeschritten',
  5: 'Mehr Alltag',
  6: 'Fortgeschritten II',
}

function baue(): Einheit[] {
  const roh = bauePfad(alleWoerter, alleGrammatik, festeHalte as FesterHalt[], getrennteGruppen)
  const halteProThema = new Map<string, number>()
  for (const h of roh) {
    const k = `${h.stufe}-${h.thema}`
    halteProThema.set(k, (halteProThema.get(k) ?? 0) + 1)
  }
  const linien = linienVerteilen(roh)
  return roh.map((h, i) => ({
    id: h.id,
    nummer: i + 1,
    stufe: h.stufe,
    linie: linien[i],
    thema: h.thema,
    titel: h.grammatik
      ? h.grammatik.titel.de
      : halteProThema.get(`${h.stufe}-${h.thema}`)! > 1
        ? `${h.thema} ${h.id.split('-').at(-1)}`
        : h.thema,
    farbe: h.grammatik ? FARBEN.salbei : farbeVon(h.thema),
    lektionen: h.lektionen.map((woerter, j) => ({ id: `${h.id}-${j + 1}`, nummer: j + 1, woerter })),
    grammatik: h.grammatik,
  }))
}

export const pfad: Einheit[] = baue()
export const alleLektionen: Lektion[] = pfad.flatMap((e) => e.lektionen)
export const einheitVon = (l: Lektion) => pfad.find((e) => e.lektionen.includes(l))!

/** Ein Halt ist fertig, wenn alle Lektionen geschafft sind – bzw. die Grammatik einmal durchgearbeitet wurde. */
export function haltFertig(e: Einheit, gelernt: Set<string>, grammatik: Set<string>) {
  return e.grammatik ? grammatik.has(e.grammatik.id) : e.lektionen.every((l) => lektionGeschafft(l, gelernt))
}

/**
 * Später ergänzte Grammatik-Halte (`nachgereicht`) sperren niemanden, der schon weiter ist: Hat man dahinter
 * bereits Wörter gelernt, gelten sie als erledigt. Üben kann man sie trotzdem jederzeit.
 */
export function mitNachgereichten(grammatik: Set<string>, gelernt: Set<string>): Set<string> {
  const alle = new Set(grammatik)
  pfad.forEach((e, i) => {
    if (!e.grammatik?.nachgereicht || alle.has(e.grammatik.id)) return
    if (pfad.slice(i + 1).some((x) => x.lektionen.some((l) => lektionGeschafft(l, gelernt))))
      alle.add(e.grammatik.id)
  })
  return alle
}

/** Der erste noch offene Grammatik-Halt vor `e` – solange es ihn gibt, ist `e` gesperrt (Pflichthalt). */
export function sperrendeGrammatik(e: Einheit, grammatik: Set<string>) {
  for (const x of pfad) {
    if (x === e) return null
    if (x.grammatik && !grammatik.has(x.grammatik.id)) return x
  }
  return null
}

/** Eine Lektion gilt als geschafft, wenn alle ihre Wörter schon gelernt wurden. */
export function lektionGeschafft(l: Lektion, gelernt: Set<string>) {
  return l.woerter.every((w) => gelernt.has(w.id))
}
