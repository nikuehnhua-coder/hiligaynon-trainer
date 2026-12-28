// Holt aus dem Lernstand, was der Stau wissen muss: Lektionen, geschaffte Stopps und Tage, an denen nur wiederholt wurde.
// Hier wird nur gelesen. Der Stau ändert nie etwas am Lernstand.
import { db, holeEinstellung } from '../../db'
import { pfad, type Einheit } from '../../lernpfad'
import { heutigerLerntag, lerntag, tagBestimmer } from '../../lerntag'
import type { Ereignis } from './logik'

interface Eintrag { zeit: number; tag?: string; lektionId: string }
interface Quellen {
  lektionen: Eintrag[]
  /** wann ein Wort zum ersten Mal gelernt wurde */
  gelerntAm: Map<string, number>
  tagVon: (e: { zeit: number; tag?: string }) => string
  einheiten?: Pick<Einheit, 'id' | 'lektionen' | 'grammatik'>[]
}

/** Lektionen als Ereignisse; `halt` ist die Lektion, nach der zum ersten Mal der ganze Stopp geschafft war. */
export function lektionsEreignisse({ lektionen, gelerntAm, tagVon, einheiten = pfad }: Quellen): Ereignis[] {
  const l = [...lektionen].sort((a, b) => a.zeit - b.zeit)
  const geschafft = new Set<Eintrag>()
  for (const e of einheiten) {
    // Am Halt festgemacht, nicht an der Lektionsliste: Früher hatte „Zuhause“ fünf Lektionen, heute sind es zwei Halte mit je drei
    const gehoert = (id: string) => (e.grammatik ? id === `g:${e.grammatik.id}` : id.startsWith(`${e.id}-`))
    const zeiten = e.grammatik ? [0] : e.lektionen.flatMap((x) => x.woerter.map((w) => gelerntAm.get(w.id) ?? Infinity))
    const ab = zeiten.reduce((m, z) => Math.max(m, z), 0)
    // Die letzten Wörter werden kurz vor dem Eintrag der Lektion gespeichert. Kamen sie anders dazu (Set, Einstufung), gab es keine solche Lektion
    const letzte = Number.isFinite(ab) && l.find((x) => gehoert(x.lektionId) && x.zeit >= ab)
    if (letzte && (e.grammatik || letzte.zeit - ab < 60_000)) geschafft.add(letzte)
  }
  return l.map((x) => ({ zeit: x.zeit, art: geschafft.has(x) ? 'halt' : 'lektion', tag: tagVon(x) }))
}

/** Dazu die Tage, an denen nur wiederholt wurde: je Tag die erste Wiederholung. */
export function mitWiederholungen(lektionen: Ereignis[], wiederholungen: { zeit: number; tag?: string }[], tagVon: Quellen['tagVon']): Ereignis[] {
  const mitLektion = new Set(lektionen.map((e) => e.tag))
  const erste = new Map<string, number>()
  for (const w of wiederholungen) {
    const tag = tagVon(w)
    if (!mitLektion.has(tag)) erste.set(tag, Math.min(erste.get(tag) ?? Infinity, w.zeit))
  }
  return [...lektionen, ...[...erste].map(([tag, zeit]): Ereignis => ({ tag, zeit, art: 'wiederholung' }))]
}

export interface StauDaten { ereignisse: Ereignis[]; heute: string; an: boolean; fahrt: boolean; derb: boolean; ton: boolean }
export const OHNE_STAU: StauDaten = { ereignisse: [], heute: '', an: false, fahrt: false, derb: false, ton: false }

/** Auf der Messseite steht immer ein langer Stau, damit es etwas zu messen gibt. Der Lernstand bleibt unberührt */
const MESSEN = typeof location !== 'undefined' && new URLSearchParams(location.search).has('messen')

export async function stauDaten(): Promise<StauDaten> {
  if (MESSEN) return { ereignisse: [{ zeit: Date.now() - 12 * 86_400_000, art: 'lektion', tag: lerntag(Date.now() - 12 * 86_400_000) }], heute: await heutigerLerntag(), an: true, fahrt: false, derb: false, ton: false }
  const tagVon = await tagBestimmer()
  const gelerntAm = new Map<string, number>()
  for (const k of await db.karten.toArray()) gelerntAm.set(k.wortId, Math.min(gelerntAm.get(k.wortId) ?? Infinity, k.erstelltAm))
  const lektionen = lektionsEreignisse({ lektionen: await db.lektionslog.toArray(), gelerntAm, tagVon })
  // Ein geschaffter Stopp räumt die Straße: Was vor dem vorletzten Ereignis dieser Art war, spielt keine Rolle mehr
  const ab = lektionen.slice(0, -1).findLast((e) => e.art === 'halt')?.zeit ?? lektionen[0]?.zeit ?? 0
  const wiederholungen = lektionen.length ? await db.lernlog.where('zeit').above(ab).toArray() : []
  return {
    ereignisse: mitWiederholungen(lektionen, wiederholungen, tagVon),
    heute: await heutigerLerntag(),
    an: await holeEinstellung('stau', true),
    fahrt: await holeEinstellung('stau-fahrt', true),
    derb: await holeEinstellung('stau-derb', true),
    ton: await holeEinstellung('toene', true),
  }
}
