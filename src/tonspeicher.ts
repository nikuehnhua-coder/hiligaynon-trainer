// Aufnahmen auf dem Gerät: Was einmal gehört wurde, bleibt offline da; vorgeladen wird nur, was zur jetzigen Linie und zu Linien mit
// gelernten Wörtern gehört, erst eine Weile nach dem Start. Eigener Speicher neben dem der App, damit ein Update nichts neu lädt.
import { tonDateien, tonVon } from './aufnahmen'
import { db } from './db'
import { fertigeGrammatik } from './grammatikDaten'
import { haltFertig, pfad } from './lernpfad'
import { alleSaetze } from './saetze'

const NAME = 'ton'
const adresse = (pfadTeil: string) => new URL(import.meta.env.BASE_URL + pfadTeil, location.origin).href
const speicher = () => ('caches' in window ? caches.open(NAME).catch(() => null) : Promise.resolve(null))

/** Die Tondatei, vom Gerät oder aus dem Netz; `null`, wenn sie gerade nicht zu haben ist */
export async function tonDatei(pfadTeil: string): Promise<ArrayBuffer | null> {
  const [s, url] = [await speicher(), adresse(pfadTeil)]
  const da = await s?.match(url)
  if (da) return da.arrayBuffer()
  const r = await fetch(url).catch(() => null)
  // Der Offline-Speicher der App antwortet auf Unbekanntes mit der Startseite: Das ist kein Ton
  if (!r?.ok || /text\/html/.test(r.headers.get('content-type') ?? '')) return null
  await s?.put(url, r.clone()).catch(() => {})
  return r.arrayBuffer()
}

/** Welche dieser Wörter oder Sätze lassen sich jetzt anhören? Offline nur, was schon auf dem Gerät ist. */
export async function hoerbar(ids: string[]): Promise<Set<string>> {
  const mit = ids.filter((id) => tonVon(id))
  if (navigator.onLine) return new Set(mit)
  const da = new Set(((await (await speicher())?.keys()) ?? []).map((r) => r.url))
  return new Set(mit.filter((id) => da.has(adresse(tonVon(id)!))))
}

/** Kennungen, deren Töne vorgeladen werden: zuerst die Linie, auf der es weitergeht, dann alle mit gelernten Wörtern */
export function vorzuladen(gelernt: Set<string>, grammatik: Set<string>): string[] {
  const linien = [...new Set(pfad.map((h) => h.linie))]
  const jetzt = pfad.find((h) => !haltFertig(h, gelernt, grammatik))?.linie ?? linien.at(-1)!
  const woerter = (linie: number) => pfad.filter((h) => h.linie === linie).flatMap((h) => h.lektionen.flatMap((l) => l.woerter.map((w) => w.id)))
  const benutzt = linien.filter((l) => l !== jetzt && woerter(l).some((id) => gelernt.has(id)))
  const haltLinie = new Map(pfad.map((h) => [h.id, h.linie]))
  return [jetzt, ...benutzt].flatMap((l) => [...woerter(l), ...alleSaetze.filter((s) => haltLinie.get(s.halt) === l).map((s) => s.id)]).filter((id) => tonVon(id))
}

let laedt = false
async function vorladen() {
  if (laedt || !tonDateien.size) return
  laedt = true
  try {
    const s = await speicher()
    if (!s) return
    const da = new Set((await s.keys()).map((r) => r.url))
    const gelernt = new Set((await db.karten.toArray()).map((k) => k.wortId))
    const fehlt = vorzuladen(gelernt, await fertigeGrammatik()).filter((id) => !da.has(adresse(tonVon(id)!)))
    // Zwei zugleich, und nur solange die App offen und das Netz da ist
    const einer = async () => {
      for (let id = fehlt.shift(); id && navigator.onLine && !document.hidden; id = fehlt.shift()) await tonDatei(tonVon(id)!)
    }
    await Promise.all([einer(), einer()])
  } finally {
    laedt = false
  }
}
/** Zurückgezogene und ersetzte Aufnahmen verschwinden auch vom Gerät */
async function aufraeumen() {
  if (!('caches' in window) || !(await caches.has(NAME))) return
  const s = await caches.open(NAME)
  const gueltig = new Set([...tonDateien].map(adresse))
  for (const r of await s.keys()) if (!gueltig.has(r.url)) await s.delete(r)
}

const NACH_START_MS = 8_000
export function toeneEinrichten() {
  window.setTimeout(() => {
    aufraeumen().catch(() => {})
    vorladen().catch(() => {})
  }, NACH_START_MS)
  window.addEventListener('online', () => void vorladen().catch(() => {}))
  document.addEventListener('visibilitychange', () => document.hidden || void vorladen().catch(() => {}))
}
