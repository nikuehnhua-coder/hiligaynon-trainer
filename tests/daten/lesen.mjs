// Realistischer Lernstand (26 Tage, erzeugt mit der Fassung vom 24.12.2026, Skript: erzeugen.txt), auf heute verschoben.
import { gunzipSync } from 'node:zlib'
import { readFileSync } from 'node:fs'

const ENDE = '2026-12-25' // letzter Lerntag im Lernstand
const roh = () => JSON.parse(gunzipSync(readFileSync(new URL('./lernstand-24-12.json.gz', import.meta.url))).toString())
const tagPlus = (tag, n) => new Date(Date.parse(`${tag}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10)

/** Lernstand als Objekt; `tage` verschiebt alle Zeiten und Lerntage um ganze Tage. */
export function lernstand(tage = 0) {
  const ms = tage * 864e5
  const d = roh()
  const zeit = (t) => new Date(Date.parse(t) + ms).toISOString()
  const datum = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, ['dueAt', 'lastReviewAt', 'reviewTime'].includes(k) && v ? zeit(v) : v]))
  for (const k of d.karten) Object.assign(k, { faellig: k.faellig + ms, erstelltAm: k.erstelltAm + ms, fsrs: datum(k.fsrs) })
  for (const w of d.wiederholungen) Object.assign(w, { zeit: w.zeit + ms, tag: tagPlus(w.tag, tage), fsrsLog: datum(w.fsrsLog) })
  for (const l of d.lektionen) Object.assign(l, { id: `${l.lektionId}|${l.zeit + ms}`, zeit: l.zeit + ms, tag: tagPlus(l.tag, tage) })
  return d
}
/** Als Datei für Playwright; der letzte Lerntag liegt `vorTagen` Tage vor heute. */
export const lernstandDatei = (vorTagen = 1) => ({
  name: 'sicherung.json',
  mimeType: 'application/json',
  buffer: Buffer.from(JSON.stringify(lernstand(Math.round((Date.parse(new Date().toISOString().slice(0, 10)) - Date.parse(ENDE)) / 864e5) - vorTagen))),
})
