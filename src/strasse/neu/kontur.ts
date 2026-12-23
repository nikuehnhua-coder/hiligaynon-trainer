// Natürliche Ränder: weiches Rauschen und Höhenlinien daraus. Eine Fläche wird als Feld f(x, y) beschrieben (innen groß,
// außen klein); `kontur` zeichnet die Linie, an der das Feld einen Schwellwert erreicht. So entstehen Buchten, Inseln und
// ausgefranste Säume statt gerader Kanten oder Ovale. Alles hängt nur von der Weltkoordinate ab und passt deshalb nahtlos.
import { z, zufall } from '../bauten/teile'

const weich = (t: number) => t * t * (3 - 2 * t)
/** Weiches Rauschen 0–1 in einer Richtung; `g` = Größe der Buckel */
export function rausch(x: number, g: number, saat = 0) {
  const u = x / g + saat * 17.31
  const i = Math.floor(u)
  const [a, b] = [zufall(i * 1.37 + saat), zufall((i + 1) * 1.37 + saat)]
  return a + (b - a) * weich(u - i)
}
/** Weiches Rauschen 0–1 in der Fläche */
export function rausch2(x: number, y: number, gx: number, gy: number, saat = 0) {
  const [u, v] = [x / gx + saat * 7.13, y / gy + saat * 3.77]
  const [i, j] = [Math.floor(u), Math.floor(v)]
  const [s, t] = [weich(u - i), weich(v - j)]
  const q = (a: number, b: number) => zufall(a * 1.37 + b * 57.91 + saat)
  const [o, w] = [q(i, j) + (q(i + 1, j) - q(i, j)) * s, q(i, j + 1) + (q(i + 1, j + 1) - q(i, j + 1)) * s]
  return o + (w - o) * t
}

/** Umriss aller Stellen mit f(x, y) > schwelle in [x0, x1] × [y0, y1] als Pfad; dx/dy = Rasterweite.
 *  Am Rand des Bereichs wird gerade abgeschnitten (x0/x1 etwas über den Abschnitt hinaus wählen). */
export function kontur(f: (x: number, y: number) => number, schwelle: number, x0: number, x1: number, y0: number, y1: number, dx = 6, dy = 3.2): string {
  const i0 = Math.floor(x0 / dx)
  const n = Math.ceil(x1 / dx) - i0
  const j0 = Math.floor(y0 / dy)
  const m = Math.ceil(y1 / dy) - j0
  if (n < 1 || m < 1) return ''
  const w = (n + 3) * (m + 3)
  const at = (i: number, j: number) => (j + 1) * (n + 3) + i + 1
  const wert = new Float32Array(w).fill(-1)
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) wert[at(i, j)] = f((i0 + i) * dx, (j0 + j) * dy) - schwelle
  // Randpunkte liegen genau auf dem Rand (außen −1 würde sonst nach innen rücken)
  const px = (i: number) => (i0 + Math.max(0, Math.min(n, i))) * dx
  const py = (j: number) => (j0 + Math.max(0, Math.min(m, j))) * dy
  const schnitt = (ia: number, ja: number, ib: number, jb: number): [number, number] => {
    const [a, b] = [wert[at(ia, ja)], wert[at(ib, jb)]]
    const t = a / (a - b)
    return [px(ia) + (px(ib) - px(ia)) * t, py(ja) + (py(jb) - py(ja)) * t]
  }
  // Marching Squares: jede Kante hat eine Nummer, Strecken werden zu Ringen verbunden
  const naechste = new Map<number, number>()
  const punkt = new Map<number, [number, number]>()
  const waag = (i: number, j: number) => at(i, j) * 2
  const senk = (i: number, j: number) => at(i, j) * 2 + 1
  const kante = (k: number, i: number, j: number) => (k === 0 ? waag(i, j) : k === 1 ? senk(i + 1, j) : k === 2 ? waag(i, j + 1) : senk(i, j))
  const ort = (k: number, i: number, j: number) => (k === 0 ? schnitt(i, j, i + 1, j) : k === 1 ? schnitt(i + 1, j, i + 1, j + 1) : k === 2 ? schnitt(i, j + 1, i + 1, j + 1) : schnitt(i, j, i, j + 1))
  const FALL: Record<number, number[]> = { 1: [3, 2], 2: [2, 1], 3: [3, 1], 4: [1, 0], 5: [3, 0, 1, 2], 6: [2, 0], 7: [3, 0], 8: [0, 3], 9: [0, 2], 10: [0, 1, 2, 3], 11: [0, 1], 12: [1, 3], 13: [1, 2], 14: [2, 3] }
  for (let j = -1; j <= m; j++)
    for (let i = -1; i <= n; i++) {
      const c = (wert[at(i, j)] > 0 ? 8 : 0) + (wert[at(i + 1, j)] > 0 ? 4 : 0) + (wert[at(i + 1, j + 1)] > 0 ? 2 : 0) + (wert[at(i, j + 1)] > 0 ? 1 : 0)
      const l = FALL[c]
      if (!l) continue
      for (let k = 0; k < l.length; k += 2) {
        const [a, b] = [kante(l[k], i, j), kante(l[k + 1], i, j)]
        naechste.set(a, b)
        punkt.set(a, ort(l[k], i, j))
        punkt.set(b, ort(l[k + 1], i, j))
      }
    }
  let d = ''
  while (naechste.size) {
    const [start] = naechste.keys()
    const ring: [number, number][] = []
    for (let k: number | undefined = start; k !== undefined && naechste.has(k);) { ring.push(punkt.get(k)!); const q: number = naechste.get(k)!; naechste.delete(k); k = q }
    if (ring.length < 3) continue
    // Kurve über die Mittelpunkte, damit nichts eckig wirkt
    const mitte = (a: [number, number], b: [number, number]) => `${z((a[0] + b[0]) / 2)} ${z((a[1] + b[1]) / 2)}`
    d += `M${mitte(ring[ring.length - 1], ring[0])}` + ring.map((p, i) => `Q${z(p[0])} ${z(p[1])} ${mitte(p, ring[(i + 1) % ring.length])}`).join('') + 'z'
  }
  return d
}
