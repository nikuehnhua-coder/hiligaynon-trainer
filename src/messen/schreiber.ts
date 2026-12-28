// Schreibt für die Messseite jedes Bild mit. Beginnt schon vor der App (start.ts), sonst fehlte der Anfang des Intros.
import { gelaufen } from '../strasse/neu/messung.ts'
import type { Bild } from './rechnen.ts'

let bilder: Bild[] | null = null
export function beginnen() {
  bilder = []
  const meine = bilder
  gelaufen()
  let vor = 0
  const bild = (t: number) => {
    if (bilder !== meine) return
    if (vor) meine.push([Math.round(t), Math.round((t - vor) * 10) / 10, gelaufen()])
    vor = t
    requestAnimationFrame(bild)
  }
  requestAnimationFrame(bild)
}
export function beenden(): Bild[] {
  const b = bilder ?? []
  bilder = null
  return b
}
