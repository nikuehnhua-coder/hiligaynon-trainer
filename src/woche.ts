// Wochenrückblick: Montag bis Sonntag, nach denselben Lerntagen wie die Serie. Alles aus dem Lernverlauf berechnet.
import { db, type LektionsEintrag, type Wiederholung } from './db'
import { belohnungsStand, XP_WIEDERHOLUNG } from './belohnung'
import { heutigerLerntag, montagVon, tagBestimmer, tagVersetzt } from './lerntag'
import { wortNachId, type Wort } from './vokabeln'

export interface Woche {
  neu: number // neu gelernte Wörter
  wiederholt: number // wiederholte Karten
  zeitMs: number
  geschaetzt: boolean // Lernzeit teilweise geschätzt (Einträge von vor der Messung)
  fragen: number
  richtig: number
  lerntage: number
  fehler: Map<string, number> // Wort → wie oft falsch
}
export interface Rueckblick {
  montag: string
  tage: { tag: string; xp: number; art: 'gelernt' | 'pause' | 'verpasst' | 'offen' }[]
  diese: Woche
  /** Vorwoche, bei der laufenden Woche nur bis zum gleichen Wochentag, sonst wäre der Vergleich unfair */
  vorige: Woche
  vorigeLeer: boolean
  schwerste: { wort: Wort; fehler: number; vorher: number }[]
}

// Vor der Messung (bis 2026-12-25) stand keine Dauer in den Einträgen
const SCHAETZUNG_AUFGABE_MS = 8000
const LUECKE_MS = 45_000

export function wochenWerte(lektionen: LektionsEintrag[], log: Wiederholung[]): Woche {
  const w: Woche = { neu: 0, wiederholt: 0, zeitMs: 0, geschaetzt: false, fragen: 0, richtig: 0, lerntage: 0, fehler: new Map() }
  const neueWoerter = new Set<string>()
  const falsch = (id: string) => w.fehler.set(id, (w.fehler.get(id) ?? 0) + 1)
  for (const l of lektionen) {
    w.fragen += l.aufgaben
    w.richtig += Math.max(0, l.aufgaben - l.fehler)
    w.zeitMs += l.dauer ?? l.aufgaben * SCHAETZUNG_AUFGABE_MS
    if (l.dauer === undefined) w.geschaetzt = true
  }
  let zuletzt = 0
  for (const e of [...log].sort((a, b) => a.zeit - b.zeit)) {
    if (e.warNeu) {
      neueWoerter.add(e.wortId)
      // In einer Lektion entstehen beide Karten zugleich; ein Fehler dort zählt einmal
      if (e.bewertung <= 2 && e.richtung === 'hil-de') falsch(e.wortId)
      continue
    }
    w.wiederholt++
    w.fragen++
    if (e.bewertung > 1) w.richtig++
    else falsch(e.wortId)
    const luecke = e.zeit - zuletzt
    w.zeitMs += e.dauer ?? (luecke < LUECKE_MS ? luecke : SCHAETZUNG_AUFGABE_MS)
    if (e.dauer === undefined) w.geschaetzt = true
    zuletzt = e.zeit
  }
  w.neu = neueWoerter.size
  return w
}

/** `zurueck`: 0 = laufende Woche, 1 = letzte Woche … */
export async function wochenRueckblick(zurueck = 0): Promise<Rueckblick> {
  const [lektionen, log, tagVon, heute, stand] = await Promise.all([
    db.lektionslog.toArray(),
    db.lernlog.toArray(),
    tagBestimmer(),
    heutigerLerntag(),
    belohnungsStand(),
  ])
  const montag = tagVersetzt(montagVon(heute), -7 * zurueck)
  const sonntag = tagVersetzt(montag, 6)
  const bis = heute < sonntag ? heute : sonntag
  const lektionTage = lektionen.map((e) => ({ e, tag: tagVon(e) }))
  const logTage = log.map((e) => ({ e, tag: tagVon(e) }))
  const zwischen = (von: string, ende: string) => {
    const l = lektionTage.filter((x) => x.tag >= von && x.tag <= ende)
    const w = logTage.filter((x) => x.tag >= von && x.tag <= ende)
    const werte = wochenWerte(
      l.map((x) => x.e),
      w.map((x) => x.e),
    )
    const xp = new Map<string, number>()
    for (const { e, tag } of l) xp.set(tag, (xp.get(tag) ?? 0) + e.xp)
    for (const { e, tag } of w) if (!e.warNeu) xp.set(tag, (xp.get(tag) ?? 0) + XP_WIEDERHOLUNG)
    werte.lerntage = [...xp.values()].filter((x) => x > 0).length
    return { werte, xp }
  }
  const diese = zwischen(montag, bis)
  const vorige = zwischen(tagVersetzt(montag, -7), tagVersetzt(bis, -7))
  const erster = [...lektionTage, ...logTage].reduce((m, x) => (x.tag < m ? x.tag : m), heute)
  return {
    montag,
    tage: Array.from({ length: 7 }, (_, i) => {
      const tag = tagVersetzt(montag, i)
      const xp = diese.xp.get(tag) ?? 0
      return {
        tag,
        xp,
        art: xp > 0 ? 'gelernt' : tag >= heute || tag < erster ? 'offen' : stand.pausen.includes(tag) ? 'pause' : 'verpasst',
      }
    }),
    diese: diese.werte,
    vorige: vorige.werte,
    vorigeLeer: vorige.werte.fragen === 0,
    schwerste: [...diese.werte.fehler]
      .map(([id, fehler]) => ({ wort: wortNachId.get(id)!, fehler, vorher: vorige.werte.fehler.get(id) ?? 0 }))
      .filter((x) => x.wort)
      .sort((a, b) => b.fehler - a.fehler || b.vorher - a.vorher || a.wort.hil.localeCompare(b.wort.hil))
      .slice(0, 5),
  }
}
