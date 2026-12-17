// Attrappe für den Karten-Build zum Teilen: keine Datenbank, keine Synchronisierung
const speicher = new Map<string, unknown>()
export async function holeEinstellung<T>(schluessel: string, standard: T): Promise<T> {
  return speicher.has(schluessel) ? (speicher.get(schluessel) as T) : standard
}
export async function setzeEinstellung(schluessel: string, wert: unknown) {
  speicher.set(schluessel, wert)
}
