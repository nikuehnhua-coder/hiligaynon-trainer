// Wie weit ist die App wirklich? Acht Schritte, für jeden leuchtet ein Strahlenbündel der Ladesonne auf (Intro und Ladebild zeigen dasselbe).
// Dateien melden sich selbst über die Ladeliste des Browsers, den Rest meldet die App mit `geschafft`.

const DATEIEN = [['bibliotheken', /bibliotheken-.*\.js/], ['programm', /\/main-.*\.js/], ['woerter', /\/daten-.*\.js/], ['szene', /SzeneNeu[-.].*/], ['stau', /AppSzene[-.].*/]] as const
export type Schritt = (typeof DATEIEN)[number][0] | 'lernstand' | 'strasse' | 'fertig'
const ALLE = 8
const da = new Set<Schritt>()
const hoerer = new Set<(anteil: number) => void>()
export const ladeanteil = () => (da.has('fertig') ? 1 : da.size / ALLE)
export function geschafft(s: Schritt) {
  if (da.has(s)) return
  da.add(s)
  for (const f of hoerer) f(ladeanteil())
}
/** Eine neue Szene wird aufgebaut (Linie gewechselt): Die Dateien sind schon da */
export function nochmal() {
  da.delete('strasse')
  da.delete('fertig')
}
export function beimLaden(f: (anteil: number) => void) {
  hoerer.add(f)
  return () => void hoerer.delete(f)
}
/** So lange ist nichts zu sehen: Kurzes Laden soll gar nicht auffallen */
export const RUHIG_MS = 350
/** Danach sagt der Text, dass es diesmal länger dauert */
export const LANGE_MS = 5000

if (typeof PerformanceObserver !== 'undefined' && typeof document !== 'undefined') {
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) for (const [name, muster] of DATEIEN) if (muster.test(e.name)) geschafft(name)
    }).observe({ type: 'resource', buffered: true })
  } catch { /* älterer Browser: Dann zählen nur die gemeldeten Schritte */ }
}
