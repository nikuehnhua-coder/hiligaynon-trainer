// Vokabel-Sets für den Tab „Vokabeln“: aus dem Lernpfad gebaut, nach Linie (= je ein Halt), Thema oder Stufe.
import { farbeVon, lektionGeschafft, pfad, type Einheit } from './lernpfad'
import { linieVon, ortVon } from './route'
import { stufeName, themaName, tx } from './sprache'
import { alleWoerter, type Wort } from './vokabeln'
import type { WortStand } from './wortstand'

export type Gruppierung = 'linie' | 'thema' | 'stufe'

export interface VokabelSet {
  id: string // z. B. „halt:1-Essen-1“, „thema:Essen“, „stufe:2“, „schwer“
  titel: string
  unter: string
  thema?: string
  farbe?: string
  woerter: Wort[]
}

export interface SetGruppe {
  titel: string
  sets: VokabelSet[]
}

/** Halte, die man schon erreicht hat: alles bis zum aktuellen Halt und alles, wo schon Wörter gelernt sind. */
export function erreichteHalte(gelernt: Set<string>, stempel: Set<string>): Set<string> {
  const vokabelhalte = pfad.filter((e) => !e.grammatik)
  const aktuell = vokabelhalte.findIndex(
    (e) => !stempel.has(e.id) && !e.lektionen.every((l) => lektionGeschafft(l, gelernt)),
  )
  return new Set(
    vokabelhalte
      .filter(
        (e, i) =>
          aktuell < 0 ||
          i <= aktuell ||
          stempel.has(e.id) ||
          e.lektionen.some((l) => l.woerter.some((w) => gelernt.has(w.id))),
      )
      .map((e) => e.id),
  )
}

const woerterVon = (e: Einheit) => e.lektionen.flatMap((l) => l.woerter)

/** `erreicht` = null zeigt alles. Bei Themen und Stufen zählen nur Wörter aus erreichten Halten. */
export function baueSets(art: Gruppierung, erreicht: Set<string> | null): SetGruppe[] {
  const halte = pfad.filter((e) => !e.grammatik && (!erreicht || erreicht.has(e.id)))
  if (art === 'linie')
    return [...new Set(halte.map((e) => e.stufe))].map((stufe) => ({
      titel: `${tx('Linie', 'Route')} ${stufe} · ${linieVon(stufe).name}`,
      sets: halte
        .filter((e) => e.stufe === stufe)
        .map((e) => ({
          id: `halt:${e.id}`,
          titel: ortVon(e),
          unter: themaName(e.thema),
          thema: e.thema,
          farbe: e.farbe,
          woerter: woerterVon(e),
        })),
    }))
  if (art === 'thema') {
    const themen = [...new Set(halte.map((e) => e.thema))].sort((a, b) => themaName(a).localeCompare(themaName(b)))
    return [
      {
        titel: tx('Themen', 'Topics'),
        sets: themen.map((t) => {
          const hier = halte.filter((e) => e.thema === t)
          return {
            id: `thema:${t}`,
            titel: themaName(t),
            unter: hier.map(ortVon).join(', '),
            thema: t,
            farbe: farbeVon(t),
            woerter: hier.flatMap(woerterVon),
          }
        }),
      },
    ]
  }
  return [
    {
      titel: tx('Stufen', 'Levels'),
      sets: [...new Set(halte.map((e) => e.stufe))].map((stufe) => ({
        id: `stufe:${stufe}`,
        titel: `${tx('Stufe', 'Level')} ${stufe}`,
        unter: stufeName(stufe),
        woerter: halte.filter((e) => e.stufe === stufe).flatMap(woerterVon),
      })),
    },
  ]
}

export function schwereWoerter(staende: Map<string, WortStand>): VokabelSet {
  return {
    id: 'schwer',
    titel: tx('Meine schweren Wörter', 'My difficult words'),
    unter: tx('Zuletzt öfter falsch', 'Recently often wrong'),
    woerter: alleWoerter
      .filter((w) => staende.get(w.id)?.schwer)
      .sort((a, b) => staende.get(b.id)!.nochmal - staende.get(a.id)!.nochmal),
  }
}

export interface SetFortschritt {
  neu: number
  lernen: number
  sicher: number
}

export function fortschrittVon(woerter: Wort[], staende: Map<string, WortStand>): SetFortschritt {
  const f = { neu: 0, lernen: 0, sicher: 0 }
  for (const w of woerter) {
    const s = staende.get(w.id)
    f[!s ? 'neu' : s.sicher ? 'sicher' : 'lernen']++
  }
  return f
}
