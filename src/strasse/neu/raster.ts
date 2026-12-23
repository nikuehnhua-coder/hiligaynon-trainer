// Festes Raster über die ganze Strecke: Jeder Abschnitt zeichnet dieselben Dinge an denselben Stellen, egal welche
// Abschnitte gerade geladen sind. So passen einzeln gezeichnete Stücke nahtlos aneinander.
import { zufall } from '../bauten/teile'

export interface Stelle {
  /** Rasterlinie und Nummer (auch negativ) */
  x0: number
  i: number
  /** Stelle mit festem Zufallsversatz */
  x: number
  r: number
}
/** Alle Rasterstellen, die [von − rand, bis + rand] berühren */
export function raster(von: number, bis: number, schritt: number, saat = 0, dichte = 1, rand = schritt): Stelle[] {
  const l: Stelle[] = []
  for (let i = Math.floor((von - rand) / schritt); i * schritt < bis + rand; i++) {
    if (dichte < 1 && zufall(i * 3.1 + saat) >= dichte) continue
    l.push({ i, x0: i * schritt, x: i * schritt + zufall(i * 5.7 + saat) * schritt * 0.7, r: zufall(i * 9.3 + saat) })
  }
  return l
}

export const glatt = (t: number) => {
  const u = Math.min(1, Math.max(0, t))
  return u * u * (3 - 2 * u)
}
/** Linienzug y(x) von a nach b, alle `d` Einheiten ein Punkt; läuft auch rückwärts (b < a) */
export function zug(a: number, b: number, y: (x: number) => number, d = 8, start: 'M' | 'L' = 'L') {
  const n = Math.max(1, Math.ceil(Math.abs(b - a) / d))
  let s = ''
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n
    s += `${i ? 'L' : start}${Math.round(x * 10) / 10} ${Math.round(y(x) * 10) / 10}`
  }
  return s
}

/** Reihen von y0 bis unter den Bildrand u; der Abstand wächst nach vorn */
export const vorn = (y0: number, u: number) => {
  const l = [y0]
  for (let [y, d] = [y0, 11]; y < u; d *= 1.09) l.push((y += d))
  return l
}
