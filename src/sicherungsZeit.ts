// Wann an die Sicherung erinnert wird. Der Merker liegt nur auf dem Gerät: Um dieses Gerät geht es ja.
const TAG = 864e5
const MERKER = 'sicherung-erinnert'

export function faelligAb({ jetzt, ersteLektion, karten, zuletzt }: { jetzt: number; ersteLektion?: number; karten: number; zuletzt: number | null }) {
  // Wer gerade erst anfängt, hat noch nichts zu verlieren
  if (!ersteLektion || karten < 30 || jetzt - ersteLektion < 3 * TAG) return false
  return zuletzt === null || jetzt - zuletzt >= 30 * TAG
}
export function erinnertZuletzt(): number | null {
  try {
    return Number(localStorage.getItem(MERKER)) || null
  } catch {
    return Date.now() // kein Speicher, dann lieber gar nicht erinnern als jedes Mal
  }
}
/** Auch nach dem Sichern von Hand: dann ist einen Monat Ruhe */
export function erinnertMerken() {
  try {
    localStorage.setItem(MERKER, String(Date.now()))
  } catch {
    /* ohne Speicher keine Erinnerung */
  }
}
