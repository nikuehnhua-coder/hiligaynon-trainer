// Was wird gehört? Nur schon gelernte Wörter und Sätze mit echter Aufnahme, nie eine Computerstimme.
import { hatTon } from './aufnahmen'
import type { Richtung } from './db'
import { keinTon } from './keinTon'
import { toeneAn } from './klang'
import { mischen, normal, pruefe, type Pruefung } from './pruefen'
import { dringlichkeit, moeglicheSaetze } from './saetze'
import type { Satz } from './satzlogik'
import { hoerbar } from './tonspeicher'
import { alleWoerter, type Wort } from './vokabeln'
import type { WortStand } from './wortstand'

/** Ab so vielen gelernten Wörtern mit Ton gibt es den Hör-Modus */
export const HOEREN_AB = 15
/** Höchstens so viele Höraufgaben in einer Lektion */
const JE_LEKTION = 2
/** So oft wird beim Wiederholen aus einer Karte eine Höraufgabe */
export const ANTEIL_WIEDERHOLEN = 0.3

const gelerntMitTon = (gelernt: ReadonlySet<string>) => alleWoerter.filter((w) => gelernt.has(w.id) && hatTon(w.id))
export const zahlMitTon = (gelernt: ReadonlySet<string>) => gelerntMitTon(gelernt).length

const dringendZuerst = (l: Wort[], staende: Map<string, WortStand>) => {
  const punkte = new Map(l.map((w) => [w.id, dringlichkeit(staende.get(w.id)) + Math.random() * 5]))
  return l.toSorted((a, b) => punkte.get(b.id)! - punkte.get(a.id)!)
}

/** Höraufgaben für eine Lektion: am liebsten Wörter der Lektion, die man schon kann, sonst andere, die Auffrischung brauchen */
export async function hoerWoerter(lektion: Wort[], gelernt: ReadonlySet<string>, staende: Map<string, WortStand>): Promise<Wort[]> {
  if (keinTon() || !toeneAn()) return []
  const alle = gelerntMitTon(gelernt)
  const da = await hoerbar(alle.map((w) => w.id))
  const hier = new Set(lektion.map((w) => w.id))
  const l = dringendZuerst(alle.filter((w) => da.has(w.id)), staende)
  return [...l.filter((w) => hier.has(w.id)), ...l.filter((w) => !hier.has(w.id))].slice(0, JE_LEKTION)
}

export type HoerArt = 'gemischt' | 'verstehen' | 'schreiben'
export type HoerAufgabe = { art: 'verstehen' | 'schreiben'; nochmal?: boolean } & ({ wort: Wort } | { satz: Satz })
const RUNDE = 10

/** Eine Runde im Hör-Modus: zur Hälfte bis zu drei Vierteln Wörter, dazu Sätze, die man ganz verstehen kann */
export async function hoerRunde(art: HoerArt, gelernt: Set<string>, grammatik: Set<string>, staende: Map<string, WortStand>, eben: ReadonlySet<string>): Promise<HoerAufgabe[]> {
  const woerter = gelerntMitTon(gelernt)
  const saetze = moeglicheSaetze(gelernt, grammatik).filter((s) => hatTon(s.id))
  const da = await hoerbar([...woerter, ...saetze].map((x) => x.id))
  // Was in der letzten Runde dran war, hinten anstellen
  const frisch = <T extends { id: string }>(l: T[]) => [...l.filter((x) => !eben.has(x.id)), ...l.filter((x) => eben.has(x.id))]
  const w = frisch(dringendZuerst(woerter.filter((x) => da.has(x.id)), staende))
  const s = frisch(mischen(saetze.filter((x) => da.has(x.id))))
  const zahlSaetze = Math.min(s.length, Math.max(3, RUNDE - w.length))
  const dinge = mischen([...w.slice(0, RUNDE - zahlSaetze).map((wort) => ({ wort })), ...s.slice(0, zahlSaetze).map((satz) => ({ satz }))])
  // Schreiben ist schwerer: gemischt nur jede dritte Aufgabe
  return dinge.map((d, i) => ({ ...d, art: art === 'gemischt' ? (i % 3 === 2 ? 'schreiben' : 'verstehen') : art }))
}

/** Drei Übersetzungen zur Wahl; die falschen sind ähnlich lang, damit man wirklich hinhören muss */
export function satzOptionen(satz: Satz, bedeutung: (s: Satz) => string, alle: Satz[]): { id: string; text: string }[] {
  const richtig = bedeutung(satz)
  const gesehen = new Set([normal(richtig)])
  const andere: { id: string; text: string }[] = []
  const eigene = new Set(satz.woerter)
  // Ein gemeinsames Wort macht es schwerer; gleich klingende Sätze taugen nicht
  const wert = (s: Satz) => Math.abs(bedeutung(s).length - richtig.length) - 6 * s.woerter.filter((w) => eigene.has(w)).length + Math.random() * 8
  for (const [, s] of alle.map((s) => [wert(s), s] as const).sort((a, b) => a[0] - b[0])) {
    if (andere.length === 2) break
    if (s.id === satz.id || gesehen.has(normal(bedeutung(s))) || normal(s.hil) === normal(satz.hil)) continue
    gesehen.add(normal(bedeutung(s)))
    andere.push({ id: s.id, text: bedeutung(s) })
  }
  return mischen([{ id: satz.id, text: richtig }, ...andere])
}

/** Gehört ist nicht gelesen: Beim Schreiben zählt genau dieses Wort, beim Verstehen jede Bedeutung von allem, was genauso klingt */
export function pruefeGehoert(eingabe: string, wort: Wort, richtung: Richtung): Pruefung {
  const p = pruefe(eingabe, wort, richtung, { synonyme: false })
  if (richtung === 'de-hil' || p.ergebnis !== 'falsch') return p
  for (const w of alleWoerter)
    if (w.id !== wort.id && normal(w.hil) === normal(wort.hil)) {
      const q = pruefe(eingabe, w, richtung, { synonyme: false })
      if (q.ergebnis !== 'falsch') return q
    }
  return p
}
