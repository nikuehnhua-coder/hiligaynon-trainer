// Zeitverlauf der Kamerafahrt vom Stauende bis zum Jeepney. Die Dauer ist fest, bei einem langen Stau wird die Mitte schneller.
export type Fassung = 'ruhig' | 'schwungvoll'
interface Mass { standbild: number; dauer: number; /** Anteile fürs Anfahren und Auslaufen */ an: number; aus: number }
export const FAHRTEN: Record<Fassung, Mass> = {
  ruhig: { standbild: 1.5, dauer: 5, an: 0.32, aus: 0.52 },
  schwungvoll: { standbild: 1.4, dauer: 3.8, an: 0.2, aus: 0.62 },
}
/** Weg (0–1) und Tempo (0–1 des Höchsttempos) zum Zeitanteil p: weiches Anfahren, langes Auslaufen, am Ende genau null */
export function verlauf({ an: a, aus: b }: Mass, p: number): [number, number] {
  if (p <= 0) return [0, 0]
  if (p >= 1) return [1, 0]
  const mitte = 1 - a - b
  // Auslaufen mit längerem Schwanz als Anfahren: v = (1-u)^2 (1+2u), die Fläche darunter ist 1/2
  const flaeche = a / 2 + mitte + b / 2
  if (p < a) { const u = p / a; return [(a * (u * u * u - (u * u * u * u) / 2)) / flaeche, u * u * (3 - 2 * u)] }
  if (p < a + mitte) return [(a / 2 + p - a) / flaeche, 1]
  const u = (p - a - mitte) / b
  return [(a / 2 + mitte + b * (u - u * u * u + (u * u * u * u) / 2)) / flaeche, 1 - u * u * (3 - 2 * u)]
}
/** Ab diesem Zeitanteil ist die Kamera langsam genug für eine Sprechblase und die Bedienung kommt zurück */
export const langsamAb = (m: Mass) => 1 - m.aus * 0.42
