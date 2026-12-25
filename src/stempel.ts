// Gesammelte Stempel, so wie sie heute zählen.
//
// Im Dezember 2026 wurde der Halt „Zuhause“ (50 Wörter) in zwei Halte geteilt. Wer den alten Halt schon gestempelt hatte, behält beide:
// Sind alle Wörter gelernt, entsteht der zweite Stempel ohnehin von selbst. Diese Regel hilft, wenn der alte Stempel aus der Zeit stammt,
// bevor dort Wörter nachgeliefert wurden. Sie wird jedes Mal neu abgeleitet und nie nur einmal gemerkt, denn ein Gerät mit der alten
// Fassung kann die Stempelliste beim Abgleich wieder überschreiben.
import { db, holeEinstellung } from './db'
import { pfad, type Einheit } from './lernpfad'
import { wortDatei } from './vokabeln'

/** Dateien, deren Wörter bestehende Themen erweitert haben (siehe Stempel-Nachtrag). */
export const NACHTRAG = new Set(['stufe2-3-monate', 'stufe2-4-zusatzlisten', 'stufe3-4-zusatzlisten', 'stufe4-2-capiz'])

const ERSTER = '2-Zuhause-1'
const ZWEITER = '2-Zuhause-2'
/** Diese Lektionen gab es nur, solange „Zuhause“ ein einziger Halt war */
const NUR_FRUEHER = ['2-Zuhause-1-4', '2-Zuhause-1-5']

export function stempelErgaenzt(stempel: string[], gelernt: Set<string>, lektionen: Set<string>): Set<string> {
  const alle = new Set(stempel)
  if (!alle.has(ERSTER) || alle.has(ZWEITER)) return alle
  const i = pfad.findIndex((e) => e.id === ZWEITER)
  const damals = pfad[i].lektionen.flatMap((l) => l.woerter).filter((w) => !NACHTRAG.has(wortDatei.get(w.id) ?? ''))
  const spaeter = (e: Einheit) => alle.has(e.id) || lektionen.has(e.grammatik ? `g:${e.grammatik.id}` : e.lektionen[0]?.id)
  if (damals.every((w) => gelernt.has(w.id)) && (NUR_FRUEHER.some((l) => lektionen.has(l)) || pfad.slice(i + 1).some(spaeter))) alle.add(ZWEITER)
  return alle
}

/** Nur lesen (auch in Live-Abfragen erlaubt); dazugemerkt wird mit `stempelSammeln`. */
export async function stempelLesen(gelernt: Set<string>): Promise<Set<string>> {
  const stempel = await holeEinstellung<string[]>('stempel', [])
  if (!stempel.includes(ERSTER) || stempel.includes(ZWEITER)) return new Set(stempel)
  return stempelErgaenzt(stempel, gelernt, new Set((await db.lektionslog.toArray()).map((l) => l.lektionId)))
}
