// Welche Wörter und Sätze echte Aufnahmen haben. Die Liste (Kennung → Datei) schreibt scripts/aufnahmen.mjs, von Hand wird hier nichts eingetragen.
import liste from '../data/aufnahmen/liste.json'

const dateien = liste as Record<string, string>
const pfadVon = (datei: string) => `ton/${datei}.m4a`
/** Pfad der Aufnahme zu einem Wort oder Satz; ohne Aufnahme nichts */
export const tonVon = (id: string): string | undefined => (Object.hasOwn(dateien, id) ? pfadVon(dateien[id]) : undefined)
export const hatTon = (id: string) => Object.hasOwn(dateien, id)
/** Alle Tondateien, die heute gelten */
export const tonDateien: ReadonlySet<string> = new Set(Object.values(dateien).map(pfadVon))
