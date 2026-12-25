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

/** Lernstand, wie ihn die Fassung vom 24.12.2026 hinterlässt, wenn alles bis vor Halt `bis` geschafft ist (Kennung, z. B. "2-Körper-1"), dazu
 *  `lektionen` Lektionen dieses Halts. Ein Halt am Tag, der letzte Lerntag ist gestern. Grundlage: der alte Pfad in pfad-24-12.json. */
export function lernstandBis(bis, lektionen = 0) {
  const pfad = JSON.parse(readFileSync(new URL('./pfad-24-12.json', import.meta.url)))
  const d = lernstand(0)
  const [karte, antwort] = [d.karten[0], d.wiederholungen[0]]
  const ende = pfad.findIndex((h) => h.id === bis)
  const halte = pfad.slice(0, ende + (lektionen ? 1 : 0))
  const heute = Date.now()
  Object.assign(d, { karten: [], wiederholungen: [], lektionen: [] })
  halte.forEach((h, i) => {
    let zeit = heute - (halte.length - i) * 864e5
    const tag = tagPlus(new Date(zeit).toISOString().slice(0, 10), 0)
    const eintragen = (lektionId, neueWoerter) => { zeit += 6e4; d.lektionen.push({ id: `${lektionId}|${zeit}`, zeit, tag, lektionId, xp: 12, fehler: 1, aufgaben: 20, neueWoerter }) }
    if (h.grammatik) eintragen(`g:${h.grammatik}`, 0)
    const l = h.lektionen ?? []
    ;(i === ende ? l.slice(0, lektionen) : l).forEach((ids, n) => {
      for (const wortId of ids) for (const richtung of ['de-hil', 'hil-de']) {
        const id = `${wortId}|${richtung}`
        if (d.karten.some((k) => k.id === id)) continue
        const fsrs = { ...karte.fsrs, lastReviewAt: new Date(zeit).toISOString(), dueAt: new Date(heute + 9 * 864e5).toISOString(), cardId: id }
        d.karten.push({ ...karte, id, wortId, richtung, fsrs, faellig: heute + 9 * 864e5, erstelltAm: zeit })
        d.wiederholungen.push({ ...antwort, karteId: id, wortId, richtung, zeit: zeit++, tag })
      }
      eintragen(`${h.id}-${n + 1}`, ids.length)
    })
  })
  const setze = (schluessel, wert) => { d.einstellungen = [...d.einstellungen.filter((e) => e.schluessel !== schluessel), { schluessel, wert }] }
  setze('stempel', pfad.slice(0, ende).filter((h) => !h.grammatik).map((h) => h.id))
  setze('jeepneyBei', bis)
  return d
}
