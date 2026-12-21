// Ersatz für src/db.ts in der Testversion: keine Datenbank, kein Abgleich (die Sync-Adresse
// darf nicht in geteilten Builds landen). Einstellungen gelten nur für die offene Seite.
const werte = new Map<string, unknown>()

export async function holeEinstellung<T>(schluessel: string, standard: T): Promise<T> {
  return werte.has(schluessel) ? (werte.get(schluessel) as T) : standard
}

export async function setzeEinstellung(schluessel: string, wert: unknown) {
  werte.set(schluessel, wert)
}

// Grammatik-Fortschritt: in der Testversion ist noch nichts geschafft.
export const db = {
  lektionslog: { where: () => ({ startsWith: () => ({ toArray: async () => [] }) }) },
}
