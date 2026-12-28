// Was gerade läuft, für die Messseite (`…/?messen`). Kostet nichts, solange niemand zuhört.
export type Bewegung = 'finger' | 'fahrt' | 'zeichnen' | 'stau' | 'intro'
const laeuft = new Set<Bewegung>()
export const bewegungen = () => [...laeuft]
export const melden = (was: Bewegung, ja: boolean) => { if (ja) laeuft.add(was); else laeuft.delete(was) }
/** Die Fahrt zum Halt läuft auf dem Grafikchip */
export const fahrtMelden = (ja: boolean) => melden('fahrt', ja)
