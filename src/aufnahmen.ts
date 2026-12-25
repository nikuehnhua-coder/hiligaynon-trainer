// Welche Wörter und Sätze echte Aufnahmen haben. Die Liste (Kennung → Datei) schreibt scripts/aufnahmen.mjs, von Hand wird hier nichts eingetragen.
import liste from '../data/aufnahmen/liste.json'

const dateien = liste as Record<string, string>
/** Pfad der Aufnahme zu einem Wort oder Satz; ohne Aufnahme nichts */
export const tonVon = (id: string): string | undefined => (dateien[id] ? `ton/${dateien[id]}.m4a` : undefined)
export const hatTon = (id: string) => id in dateien
