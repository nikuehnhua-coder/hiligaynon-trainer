// Was gerade läuft, für die Messseite (`…/?messen`). Kostet nichts, solange niemand zuhört.
const NAMEN = { finger: 'Finger', fahrt: 'Straße rollt', zeichnen: 'neuer Halt wird gezeichnet', seite: 'Titel und Lektionen wechseln' }
export type Bewegung = keyof typeof NAMEN
const laeuft = new Set<Bewegung>()
const seitdem = new Set<Bewegung>()
export const melden = (was: Bewegung, ja: boolean) => {
  if (ja) { laeuft.add(was); seitdem.add(was) } else laeuft.delete(was)
}
/** Alles, was seit der letzten Frage lief, in Worten */
export function gelaufen() {
  const text = [...seitdem].map((s) => NAMEN[s]).join(', ')
  seitdem.clear()
  for (const l of laeuft) seitdem.add(l)
  return text
}
/** Wie oft die Straße losgerollt ist */
export let fahrten = 0
/** Die Fahrt zum Halt läuft auf dem Grafikchip */
export const fahrtMelden = (ja: boolean) => {
  if (ja) fahrten++
  melden('fahrt', ja)
}
