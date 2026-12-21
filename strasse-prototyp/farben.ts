// Feste Farbpalette der Straßen-Ansicht. Wenige Farbfamilien, jede in drei Stufen:
// licht (Seite zur Sonne, oben rechts), grund (Fläche) und schatten (abgewandte Seite, Unterkanten).
// Schatten sind dunklere, gesättigtere Varianten desselben Tons, nie grau. Gerechnet wird in OKLCH,
// damit die Stufen bei allen Familien gleich stark wirken.
//
// Zwei Richtungen zum Vergleichen: ?palette=b im Link schaltet auf die zweite Palette.

type Lab = [number, number, number]

const zuLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4))
const vonLinear = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)

function zuOklch(hex: string): Lab {
  const [r, g, b] = [1, 3, 5].map((i) => zuLinear(parseInt(hex.slice(i, i + 2), 16) / 255))
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return [L, Math.hypot(A, B), (Math.atan2(B, A) * 180) / Math.PI]
}

function vonOklch([L, C, H]: Lab): string {
  // Chroma so weit verringern, bis die Farbe darstellbar ist (kein Abschneiden einzelner Kanäle)
  for (let c = C; c >= 0; c -= 0.004) {
    const a = c * Math.cos((H * Math.PI) / 180)
    const b = c * Math.sin((H * Math.PI) / 180)
    const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3)
    const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3)
    const s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3)
    const rgb = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ]
    if (rgb.every((v) => v >= -0.0005 && v <= 1.0005))
      return (
        '#' +
        rgb
          .map((v) =>
            Math.round(Math.min(1, Math.max(0, vonLinear(Math.min(1, Math.max(0, v))))) * 255)
              .toString(16)
              .padStart(2, '0'),
          )
          .join('')
      )
  }
  return '#808080'
}

const cache = new Map<string, string>()
/** Verschiebt eine Farbe in OKLCH: Helligkeit, Buntheit (Faktor) und Farbton (Grad). */
export function ton(hex: string, dL: number, cFaktor = 1, dH = 0): string {
  const key = `${hex}|${dL}|${cFaktor}|${dH}`
  const alt = cache.get(key)
  if (alt) return alt
  const [L, C, H] = zuOklch(hex)
  const neu = vonOklch([Math.min(0.99, Math.max(0.05, L + dL)), C * cFaktor, H + dH])
  cache.set(key, neu)
  return neu
}

// Farbtondrehung: kühle Töne werden im Schatten blauer, Orange und Ocker röter, Rot bleibt Rot
const drehung = (f: string, w: number) => {
  const h = zuOklch(f)[2]
  return h > 100 ? w : h > 40 ? -w : 0
}
/** Lichtseite: heller und etwas wärmer (zur Sonne hin), Buntheit bleibt. */
export const licht = (f: string) => ton(f, 0.075, 0.95, -drehung(f, 5))
/** Schattenseite: dunkler, etwas gesättigter, Ton leicht gedreht. */
export const schatten = (f: string) => ton(f, -0.11, 1.08, drehung(f, 6))
/** Kräftiger Schatten für Unterkanten und Fugen. */
export const tief = (f: string) => ton(f, -0.2, 1.1, drehung(f, 9))
/** Helligkeit 0–1 (für Prüfungen). */
export const helligkeit = (f: string) => zuOklch(f)[0]

/** Mischt zwei Farben (#rrggbb), t = 0 → a, t = 1 → b. */
export function mische(a: string, b: string, t: number) {
  const teile = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
  const A = teile(a)
  const B = teile(b)
  return (
    '#' +
    A.map((v, i) =>
      Math.round(v + (B[i] - v) * t)
        .toString(16)
        .padStart(2, '0'),
    ).join('')
  )
}

export interface Familie {
  licht: string
  grund: string
  schatten: string
}

const familie = (grund: string): Familie => ({ licht: licht(grund), grund, schatten: schatten(grund) })

const VARIANTE =
  typeof location !== 'undefined' && new URLSearchParams(location.search).get('palette') === 'b'
    ? 'b'
    : 'a'

// A: satt und sonnig (nah an den Referenzbildern).
// B: gedeckter und etwas dunkler, näher an den matten App-Farben (Türkis, Weinrot, Ocker, Blau).
const GRUND_A = {
  terra: '#d2643c',
  ocker: '#e8a93a',
  rot: '#c4404c',
  petrol: '#1f8e8b',
  blau: '#3f72b4',
  gruen: '#58a848',
  creme: '#f4e2b8',
  holz: '#9c6239',
}
const GRUND = VARIANTE === 'a'
  ? GRUND_A
  : (Object.fromEntries(
      Object.entries(GRUND_A).map(([k, f]) => [k, k === 'creme' ? ton(f, -0.01, 0.7) : ton(f, -0.05, 0.68)]),
    ) as typeof GRUND_A)

export const P = {
  terra: familie(GRUND.terra),
  ocker: familie(GRUND.ocker),
  rot: familie(GRUND.rot),
  petrol: familie(GRUND.petrol),
  blau: familie(GRUND.blau),
  gruen: familie(GRUND.gruen),
  creme: familie(GRUND.creme),
  holz: familie(GRUND.holz),
}
export type FamilienName = keyof typeof P

/** Nicht bunte Töne: Fenster, Asphalt, Zierleisten. Leicht getönt statt grau. */
export const N = {
  weiss: '#fbf7ee',
  glas: '#bfe6e6',
  glasS: '#8fcaca',
  dunkel: '#173f45',
  asphalt: '#7d8a8f',
  asphaltL: '#97a3a6',
  asphaltS: '#66747a',
  beton: '#d9d2c2',
  betonS: '#bfb6a3',
}
