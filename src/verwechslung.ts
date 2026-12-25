// Wörter, die Nikolas vertauscht: Jede Verwechslung und jede Übung eines Paars ist ein eigener Eintrag in den
// Einstellungen („paar:<id>|<id>:<zeit>“). Nichts wird überschrieben, deshalb passt es beim Abgleich zweier Geräte
// immer zusammen, und die Datenbank selbst bleibt unverändert.
import { db } from './db'
import { heutigerLerntag, tagVersetzt } from './lerntag'
import { normal } from './pruefen'
import { wortNachId, type Wort } from './vokabeln'

export interface PaarEreignis {
  paar: string
  zeit: number
  tag: string
  art: 'verwechselt' | 'geuebt'
  /** Nur bei „geuebt“: alles richtig? */
  sauber?: boolean
}
export interface Paar {
  id: string
  a: Wort
  b: Wort
  mal: number // wie oft vertauscht
  letzte: number // letzte Verwechslung (Zeitpunkt)
  sauber: number // fehlerfreie Übungstage seit dem letzten Fehler
  dran: boolean // heute von selbst zeigen
}

const VORSATZ = 'paar:'
const AB = 2 // ab dem zweiten Mal
const FENSTER_MS = 90 * 24 * 60 * 60 * 1000 // zwei Verwechslungen im Abstand von Monaten sind Zufall
export const SITZT_NACH = 2 // fehlerfreie Übungstage, dann verschwindet das Paar
const PAUSE_TAGE = 2 // nach einer fehlerfreien Übung erst ein paar Tage später wieder

export const paarId = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`)

/** Kann man die beiden überhaupt unterscheiden? Gleich geschriebene Wörter (siya/siya) verraten nichts. */
const unterscheidbar = (a?: Wort, b?: Wort): boolean =>
  !!a && !!b && a.id !== b.id && normal(a.hil) !== normal(b.hil) && normal(a.de) !== normal(b.de)

async function merken(paar: string, rest: Pick<PaarEreignis, 'art' | 'sauber'>) {
  const zeit = Date.now()
  const wert: PaarEreignis = { paar, zeit, tag: await heutigerLerntag(), ...rest }
  const schluessel = `${VORSATZ}${paar}:${zeit}`
  await db.einstellungen.put({ schluessel, wert })
  return schluessel
}

/** Statt `gefragt` kam `gegeben`. Gibt den Eintrag zurück, damit er sich wieder streichen lässt. */
export async function verwechslungMerken(gefragt: string, gegeben: string): Promise<string | null> {
  if (!unterscheidbar(wortNachId.get(gefragt), wortNachId.get(gegeben))) return null
  return merken(paarId(gefragt, gegeben), { art: 'verwechselt' })
}
export const verwechslungStreichen = (schluessel: string) => db.einstellungen.delete(schluessel)
export const paarGeuebt = (paar: string, sauber: boolean) => merken(paar, { art: 'geuebt', sauber })

/** Welche Paare gerade offen sind, die am häufigsten vertauschten zuerst. */
export function paareAuswerten(ereignisse: PaarEreignis[], gelernt: Set<string>, heute: string): Paar[] {
  const proPaar = new Map<string, PaarEreignis[]>()
  for (const e of ereignisse) proPaar.set(e.paar, [...(proPaar.get(e.paar) ?? []), e])
  const paare: Paar[] = []
  for (const [id, liste] of proPaar) {
    const [a, b] = id.split('|').map((x) => wortNachId.get(x))
    // Nur Wörter, die man schon gelernt hat: Ein unbekanntes Wort hat man geraten, nicht verwechselt
    if (!a || !b || !unterscheidbar(a, b) || !gelernt.has(a.id) || !gelernt.has(b.id)) continue
    liste.sort((x, y) => x.zeit - y.zeit)
    const fehler = liste.filter((e) => e.art === 'verwechselt')
    if (!fehler.some((e, i) => i >= AB - 1 && e.zeit - fehler[i - AB + 1].zeit <= FENSTER_MS)) continue
    const letzterFehler = liste.findLastIndex((e) => e.art === 'verwechselt' || !e.sauber)
    const sauber = new Set(liste.slice(letzterFehler + 1).map((e) => e.tag)).size
    if (sauber >= SITZT_NACH) continue
    const geuebt = liste.findLast((e) => e.art === 'geuebt')
    paare.push({
      id,
      a,
      b,
      mal: fehler.length,
      letzte: fehler.at(-1)!.zeit,
      sauber,
      dran: !geuebt || (sauber ? geuebt.tag <= tagVersetzt(heute, -PAUSE_TAGE) : geuebt.tag < heute),
    })
  }
  return paare.sort((x, y) => y.mal - x.mal || y.letzte - x.letzte)
}

export async function paareLaden(): Promise<Paar[]> {
  const eintraege = await db.einstellungen.where('schluessel').startsWith(VORSATZ).toArray()
  if (!eintraege.length) return []
  const gelernt = new Set((await db.karten.toArray()).map((k) => k.wortId))
  return paareAuswerten(
    eintraege.map((e) => e.wert as PaarEreignis),
    gelernt,
    await heutigerLerntag(),
  )
}
