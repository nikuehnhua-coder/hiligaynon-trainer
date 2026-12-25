// Unterer Rand der Szene: Wasser, Strand, Fluss, Kaimauer, Straßenrand und die Übergänge dazwischen.
// Grundregel: Es gibt nur EINE Wasserfläche. Wo das Land endet, sagt eine einzige Linie `kante(x)` über die ganze Strecke;
// wie sandig, grasig oder städtisch es dort ist, sagen weitere Kurven. Weil sich alle nur allmählich ändern, gehen Gras,
// Dünen, Sand und Wasser von selbst ineinander über. Nur der Kai ist ein festes Bauwerk mit Steinschüttung davor.
import { Fragment, type ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { BETON, blattAuf, BLECH, EISEN, Fahnen, Fl, fleck, HOLZ, INNEN_W, LAMPE, Li, re, reihe, stufen, z, zufall } from '../bauten/teile'
import { Boje, MEER, Schwimmend } from './boote'
import { Kutter } from './fischerei'
import { Felsblock, FELS_NASS } from './fels'
import { hafenende, kaiecke } from './kaiecke'
import { rausch } from './kontur'
import { graeser, GRAS, Krone, LAUB, LAUB_KUEHL } from './natur'
import { glatt, raster, vorn, zug } from './raster'
import { Stillwasser } from './wasserpflanzen'
import { Sand, SANDF } from './strand'
import { ERDE, MAUER, SAND } from './strasse'
import { Vorderszenen, type Vorderbild } from './wiesenszenen'
import { Feldrand, Geschichten, Vordergrund, type Feldart, type Vorn } from './vordergrund'

export type Ufer = 'strand' | 'kai' | 'fluss' | null
export interface Uferhalt {
  /** der Ort selbst, bei Schulen der Ort davor */
  gruppe: string
  /** Nacht: andere kleine Szenen */
  spaet?: boolean
  ort: string
  /** Mitte in dieser Ebene */
  x: number
  ufer: Ufer
  /** 0 = Stadt, 1 = Provinz */
  prov: number
  saat: number
  vorn?: Vorn[]
  feld?: Feldart
  szene?: number
  motiv?: (x: number, von?: number, bis?: number) => ReactNode
  /** Reichweite des Motivs, wenn es länger ist als 300 */
  weite?: [number, number]
  /** Kai beginnt links so viel früher */
  becken?: number
  /** zusammenhängende Szene vorn auf der Wiese */
  vorne?: Vorderbild
  /** Strand springt hier weiter ins Wasser vor: [von, bis, Tiefe] ab dem Halt */
  bucht?: [number, number, number]
}
const LINIE = 6
/** Landkante am Strand: So tief, dass auch die höchste Welle unter Leuten, Feuern und Booten an Land bleibt (`HOECHSTENS` in wellen.tsx) */
const STRAND = 15
const O = stufen(P.ocker.grund)
const FELS = stufen(mische(P.creme.schatten, N.asphalt, 0.5))

/* ---------------- Wasser ---------------- */

export function Wasser({ von, bis, unten, ruhig, hafentief }: { von: number; bis: number; unten: number; ruhig: (x: number) => boolean; hafentief: (x: number) => number }) {
  const b = bis - von
  const h = unten + 12
  const F = [mische(MEER.licht, N.glas, 0.3), MEER.licht, mische(MEER.licht, MEER.grund, 0.55), MEER.grund, mische(MEER.grund, MEER.schatten, 0.5), MEER.schatten]
  const t = [0, 0.13, 0.27, 0.44, 0.63, 0.82, 1]
  // Tiefenbänder mit welliger Kante statt Verlauf
  const i0 = Math.floor(von / 60)
  const band = (y: number, saat: number) => `M${i0 * 60} ${z(y)}` + reihe(Math.ceil(b / 60) + 2, (i) => `q15 ${z(-2 - zufall(saat + i + i0) * 2)} 30 0t30 0`).join('') + `V${unten + 4}H${i0 * 60}z`
  const l: { x: number; y: number; w: number; k: number }[] = []
  for (let r = 0; r < 9; r++) {
    const y = 13 + r * 9 + r * r * 0.5
    if (y > unten) break
    const s = 58 + r * 13
    for (let i = Math.floor(von / s) - 1; i * s < bis; i++) {
      const q = zufall(i * 3.3 + r * 7.7)
      if (q < 0.72) l.push({ x: i * s + zufall(i + r * 5) * s * 0.6, y: y + (zufall(i * 1.7 + r) - 0.5) * 5, w: 12 + r * 2.4 + q * 16, k: Math.floor(q * 30) % 3 })
    }
  }
  const hafen = l.filter((w) => ruhig(w.x))
  return (
    <g>
      <Fl d={re(von, MAUER + 1, b, h - MAUER - 9)} f={F[0]} />
      {F.slice(1).map((f, i) => <Fl key={i} d={band(2 + t[i + 1] * Math.max(unten, 60) * 0.86, i * 17)} f={f} />)}
      {/* Am Kai ist es gleich tief: Die Wasserfarbe reicht bis an die Mauer und läuft zum Strand hin in Buchten aus */}
      {raster(von, bis, 20).some((s) => hafentief(s.x0) > 0) && [[MEER.licht, 5, 0], [mische(MEER.licht, MEER.grund, 0.55), 9, 0.22], [MEER.grund, 14, 0.45]].map(([f, t0, ab], i) => (
        <Fl key={i} d={`M${z(von)} -24` + zug(von, bis, (x) => { const q = glatt((hafentief(x) - (ab as number)) / 0.5); return -24 + q * (24 + (t0 as number) + 4 + (rausch(x, 43, 50 + i) - 0.5) * 7) }, 7) + `V-24z`} f={f as string} />
      ))}
      {/* Dünung: lange, kaum sichtbare Rücken, damit auch tiefes Wasser nie glatt wirkt */}
      <Fl d={reihe(18, (r) => { const [y, t] = [18 + r * 6, 47 + r * 5]; if (y > unten + 6) return ''; const j0 = Math.floor(von / t) - 1; return reihe(Math.ceil(b / t) + 2, (j) => { const q = zufall((j + j0) * 2.1 + r * 9.3); const w = 24 + q * 26; return q < 0.93 ? `M${z((j + j0 + q * 0.5) * t)} ${z(y + q * 6)}q${z(w * 0.5)} -2.800 ${z(w)} 0q${z(-w * 0.5)} -0.600 ${z(-w)} 0z` : '' }).join('') }).join('')} f={MEER.licht} o={0.42} />
      {/* Glitzern im tiefen Wasser: kurze Spiegelstriche, nach vorn länger, damit der untere Rand nie glatt ist */}
      {[0, 1].map((k) => (
        <Fl key={`g${k}`} d={reihe(17, (r) => { const [y, t] = [27 + r * 6.5 + k * 3, 38 + Math.min(r, 8) * 2.4 + k * 9]; if (y > unten + 3) return ''; const j0 = Math.floor(von / t) - 1; return reihe(Math.ceil(b / t) + 2, (j) => { const q = zufall((j + j0) * 3.7 + r * 5.9 + k * 31); if (q > 0.8) return ''; const [w, x] = [5 + q * 11 + r * 0.8, (j + j0 + zufall(j + j0 + r * 2.3 + k) * 0.7) * t]; return `M${z(x)} ${z(y + q * 5)}q${z(w * 0.5)} -1.3 ${z(w)} 0q${z(-w * 0.5)} 0.5 ${z(-w)} 0z` }).join('') }).join('')} f={k ? mische(MEER.licht, MEER.grund, 0.25) : mische(MEER.kante, MEER.grund, 0.45)} />
      ))}
      {/* im Hafen nur ruhige Streifen */}
      <Fl d={hafen.map(({ x, y, w }) => `M${z(x)} ${z(y)}h${z(w)}l-2 1.3h${z(-w)}z`).join('')} f={mische(MEER.kante, MEER.grund, 0.25)} />
      <Fl d={hafen.filter((w) => w.k === 0).map(({ x, y, w }) => `M${z(x + 5)} ${z(y + 2.6)}h${z(w * 0.5)}l-2 1h${z(-w * 0.5)}z`).join('')} f={N.weiss} o={0.7} />
    </g>
  )
}

/* ---------------- Felsen, Mangroven, Stege ---------------- */

const stein = (x: number, y: number, r: number, saat: number) => {
  const p = reihe(7, (i) => { const w = (i / 7) * 6.283 + zufall(saat + i) * 0.5; const q = r * (0.82 + zufall(saat * 2 + i) * 0.3); return [x + Math.cos(w) * q, y + Math.sin(w) * q * 0.72] })
  return p
}
const vieleck = (p: number[][]) => 'M' + p.map(([a, b]) => `${z(a)} ${z(b)}`).join('L') + 'z'
/** Steinschüttung: Blöcke mit heller Oberseite rechts und dunkler Unterseite */
export function Steinwurf({ steine, saat = 1, s = FELS, gischt }: { steine: [number, number, number][]; saat?: number; s?: typeof FELS; gischt?: boolean }) {
  const l = steine.map(([x, y, r], i) => ({ x, y, r, p: stein(x, y, r, saat + i * 3.7) }))
  return (
    <g>
      {gischt && <Fl d={l.map(({ x, y, r }, i) => fleck(x - r * 1.3, y + r * 0.3, r * 2.6, r * 0.8, saat + i, 9)).join('')} f={N.weiss} />}
      {l.map(({ x, y, r, p }, i) => (
        <g key={i}>
          <path d={vieleck(p)} fill={i % 3 === 1 ? ton(s.grund, -0.03) : s.grund} />
          <path d={vieleck([...p.filter((q) => q[1] > y - r * 0.1), [x + r * 0.1, y + r * 0.12]])} fill={s.schatten} />
          <path d={vieleck([[x - r * 0.3, y - r * 0.62], [x + r * 0.42, y - r * 0.62], [x + r * 0.86, y - r * 0.12], [x + r * 0.2, y - r * 0.12]])} fill={s.licht} />
        </g>
      ))}
    </g>
  )
}

/** Wuchsformen: Wurzelbögen [Ansatz x, y, Fuß x, y], Stamm, Kronenballen */
const WUCHS: { stamm: string; wurzeln: [number, number, number, number][]; ballen: [number, number, number, number][] }[] = [
  { stamm: 'M-2 -12Q-3 -20 -7 -27M1 -13Q3 -21 9 -29', wurzeln: [[-2, -15, -19, 3], [-1, -12, -10, 5], [1, -14, 15, 2], [1, -11, 7, 5], [-1, -9, -3, 4], [2, -17, 23, 4]], ballen: [[-15, -28, 13, 8], [-1, -36, 13, 9], [13, -31, 15, 9], [1, -27, 12, 7]] },
  { stamm: 'M0 -14Q5 -24 -3 -34M2 -18Q9 -23 14 -26', wurzeln: [[0, -20, -14, 4], [0, -14, -6, 5], [1, -18, 20, 3], [1, -13, 11, 5], [0, -11, 2, 4]], ballen: [[-5, -40, 13, 10], [6, -33, 13, 8], [18, -28, 11, 7], [-13, -31, 9, 6]] },
  { stamm: 'M-1 -10Q-9 -16 -16 -24M2 -11Q9 -17 13 -22', wurzeln: [[-3, -13, -24, 3], [-2, -11, -15, 5], [0, -10, -6, 4], [2, -12, 12, 5], [1, -9, 3, 5], [3, -14, 22, 3], [-10, -18, -31, 4]], ballen: [[-23, -26, 13, 7], [-9, -31, 14, 8], [9, -29, 15, 8], [24, -24, 11, 6]] },
]
/** Mangrove: klare Stelzwurzeln im Wasser, dichte breite Krone. Jede dritte wächst gleich, dazu gespiegelt */
export function Mangrove({ g = 1, saat = 1 }: { g?: number; saat?: number }) {
  const w = WUCHS[saat % 3]
  const v = zufall(saat * 3.7) > 0.5 ? 1 : -1
  const wurzel = ([x, y, a, b]: [number, number, number, number]) => `M${x} ${y}Q${z(x + (a - x) * 0.72)} ${z(y + (b - y) * 0.08)} ${a} ${b}`
  return (
    <g transform={`scale(${z(g * v)} ${g})`}>
      <Fl d="M-30 4q30 -6 60 0q-30 6 -60 0z" f={MEER.tief} o={0.6} />
      <Li d={w.wurzeln.map(wurzel).join('')} f={HOLZ.tief} b={2.1} rund /><Li d={w.wurzeln.filter((q) => (q[2] - q[0]) * v > 0).map(wurzel).join('')} f={HOLZ.licht} b={0.8} rund />
      <Li d={'M0 -9V-17' + w.stamm} f={HOLZ.schatten} b={3.4} rund /><Li d="M1 -10V-17" f={HOLZ.licht} b={0.9} rund />
      <Fl d={w.wurzeln.map(([, , x, y]) => `M${z(x - 3)} ${y}q2.600 -1.700 5.800 0q-2.800 1.500 -5.800 0z`).join('')} f={N.weiss} />
      <g transform={`scale(${v} 1)`}><Krone saat={saat} s={LAUB_KUEHL} lappen={4} ballen={w.ballen.map(([x, y, a, b]) => [x * v, y, a, b])} /></g>
    </g>
  )
}

/* ---------------- Verlauf der Küste ---------------- */

export interface Verlauf {
  /** y der Landkante; darunter ist Wasser */
  kante: (x: number) => number
  /** 0–1: wie sandig, wie flussartig, wie viel Straßenrand mit Möbeln */
  sand: (x: number) => number
  fluss: (x: number) => number
  rand: (x: number) => number
  prov: (x: number) => number
  /** Abstand zum nächsten Halt: dort spielt die Uferszene */
  halt: (x: number) => number
  /** Grenzen zwischen den Halten */
  g: number[]
  art: (i: number) => Ufer
}
/** halbe Breite eines Übergangs: bewusst lang, damit nichts plötzlich beginnt */
const WEITE = 200
/** Unregelmäßigkeit eines Übergangs: große Buchten, kleine Zacken */
const bucht = (x: number) => (rausch(x, 71, 4) - 0.5) * 0.36 + (rausch(x, 27, 9) - 0.5) * 0.15
export function verlauf(halte: Uferhalt[], unten: number): Verlauf {
  const g = halte.slice(1).map((h, i) => (h.x + halte[i].x) / 2 - (h.becken ?? 0))
  const nr = (x: number) => { const i = g.findIndex((q) => x < q); return i < 0 ? halte.length - 1 : i }
  const art = (i: number): Ufer => halte[Math.max(0, Math.min(halte.length - 1, i))].ufer
  // Mischt den Wert der beiden Halte an der nächsten Grenze; von/bis = Lage des Wechsels relativ zur Grenze
  const misch = (x: number, f: (h: Uferhalt) => number, lage: (a: Uferhalt, b: Uferhalt) => [number, number]) => {
    const i = nr(x)
    let v = f(halte[i])
    for (const k of [i - 1, i]) {
      if (k < 0 || k >= g.length) continue
      const [a, b] = [halte[k], halte[k + 1]]
      const [va, vb] = [f(a), f(b)]
      if (va === vb) continue
      const [p, q] = lage(a, b)
      // Buchten und Vorsprünge: Der Übergang läuft mal schneller, mal langsamer, nie als gerade Schräge
      const t = (x - g[k] - p) / (q - p)
      const sanft = a.ufer === 'strand' || b.ufer === 'strand' ? 0.42 : 1 // Sandstrand: das Wasser rundet die Buchten aus
      const w = va + (vb - va) * glatt(t + (t > 0 && t < 1 ? Math.sin(Math.PI * t) * bucht(x) * sanft : 0))
      if ((k === i && x > g[k] + p) || (k === i - 1 && x < g[k] + q)) v = w
    }
    return v
  }
  const hoehe = (h: Uferhalt) => (h.ufer === null ? unten + 18 : h.ufer === 'strand' ? STRAND : h.ufer === 'fluss' ? 13 : -16)
  const zumKai = (a: Uferhalt, b: Uferhalt): [number, number] => (b.ufer === 'kai' ? [-250, -58] : a.ufer === 'kai' ? [58, 250] : [-WEITE, WEITE])
  const kante = (x: number) => {
    const y = misch(x, hoehe, zumKai)
    const ruhe = y > unten + 10 ? 0 : 1
    let natur = y + ruhe * (Math.sin(x * 0.031) * 1.8 + Math.sin(x * 0.083) * 0.8)
    // Kai zu Wiese: kleine Buchten und Vorsprünge statt einer Schräge
    const k = g.findIndex((q, i) => Math.abs(x - q) < 260 && (halte[i].ufer === 'kai') !== (halte[i + 1].ufer === 'kai') && (halte[i].ufer === null || halte[i + 1].ufer === null))
    if (k >= 0) natur += ((rausch(x, 31, 6) - 0.5) * 30 + (rausch(x, 12, 3) - 0.5) * 9) * glatt((y - 2) / 16) * glatt((unten + 14 - y) / 16)
    const h = halte[nr(x)]
    if (h.bucht) { const [l, r, d] = h.bucht; natur += d * glatt((x - h.x - l) / 70) * glatt((h.x + r - x) / 70) }
    return natur
  }
  return {
    g,
    art,
    kante,
    halt: (x) => Math.abs(x - halte[nr(x)].x),
    // Der Sand reicht weiter ins Gras hinein als das Wasser: erst sandige Stellen, dann Dünen, dann Strand
    sand: (x) => misch(x, (h) => (h.ufer === 'strand' ? 1 : 0), (a, b) => (a.ufer === 'strand' ? (b.ufer === 'kai' ? [-20, 40] : [-WEITE * 0.75, WEITE * 1.15]) : a.ufer === 'kai' ? [-40, 20] : [-WEITE * 1.15, WEITE * 0.75])),
    fluss: (x) => misch(x, (h) => (h.ufer === 'fluss' ? 1 : 0), () => [-WEITE * 1.2, WEITE * 1.2]),
    rand: (x) => misch(x, (h) => (h.ufer === null || (h.ufer === 'fluss' && h.prov < 0.3) ? 1 : 0), (_, b) => { const nachher = b.ufer === null || (b.ufer === 'fluss' && b.prov < 0.3); return nachher ? [40, WEITE] : [-WEITE, -40] }),
    prov: (x) => misch(x, (h) => h.prov, () => [-90, 90]),
  }
}

/* ---------------- Land: Gras, Dünen, Sand ---------------- */

const SCHLAMM = stufen(mische(P.holz.grund, P.ocker.schatten, 0.45))
const kreisweg = (x: number, y: number, r: number) => `M${z(x - r)} ${z(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`

type Raster = (schritt: number, saat: number, dichte?: number, rand?: number) => { x0: number; i: number; x: number; r: number }[]
/** Hohe Kräuter ganz vorn: Blatthorste, Farn und Rispen, die unten aus dem Bild laufen */
export function Vorderkraut({ st, zeilen }: { st: Raster; zeilen: number[] }) {
  const wo = (saat: number, dichte: number, schritt: number) => zeilen.flatMap((y, r) => st(schritt + r * 7, saat + r * 11, dichte, 40).map((s) => ({ ...s, y: y + 9 + zufall(s.i * 7 + r) * 8, g: 0.8 + (y - 38) / 60, n: s.i * 3 + r })))
  const [horste, farne, rispen] = [wo(141, 0.62, 39), wo(163, 0.4, 88), wo(181, 0.5, 64)]
  const faecher = (q: { x: number; y: number; g: number; n: number }, n: number, l: number, b: number, dx: number) => reihe(n, (k) => blattAuf(q.x + dx, q.y, 270 + (k - (n - 1) / 2) * (112 / n) + (zufall(q.n + k) - 0.5) * 10, q.g * l * (0.75 + zufall(q.n + k * 3) * 0.4), q.g * b)).join('')
  const farn = (q: { x: number; y: number; g: number; n: number }, hell: boolean) => reihe(5, (k) => {
    const v = k - 2
    return reihe(hell ? 5 : 7, (j) => { const t = (j + 1) / 8; const [x, y] = [q.x + v * 8 * t * q.g, q.y - q.g * (17 * t - v * v * 1.9 * t * t)]; const l = q.g * 4.4 * (1 - t * 0.75); return hell ? blattAuf(x, y, 330 + v * 9, l * 0.8, 0.8 * q.g) : blattAuf(x, y, 210 + v * 9, l, 0.9 * q.g) + blattAuf(x, y, 330 + v * 9, l, 0.9 * q.g) }).join('')
  }).join('')
  return (
    <>
      <Fl d={horste.map((q) => faecher(q, 9, 13, 1.1, 0)).join('')} f={GRAS.tief} />
      <Fl d={horste.map((q) => faecher(q, 6, 11.5, 0.9, 1.4)).join('')} f={LAUB.grund} />
      <Fl d={farne.map((q) => farn(q, false)).join('')} f={LAUB_KUEHL.schatten} /><Fl d={farne.map((q) => farn(q, true)).join('')} f={LAUB_KUEHL.licht} />
      <Li d={rispen.map((q) => `M${z(q.x)} ${z(q.y)}q${z(1.5 * q.g)} ${z(-9 * q.g)} ${z((q.r - 0.3) * 7 * q.g)} ${z(-15 * q.g)}`).join('')} f={GRAS.licht} b={0.9} />
      <Fl d={rispen.map((q) => { const [x, y] = [q.x + (q.r - 0.3) * 7 * q.g, q.y - 15 * q.g]; return reihe(5, (k) => blattAuf(x - k * 0.2, y + k * 1.7 * q.g, k % 2 ? 300 : 240, 2.6 * q.g, 0.7 * q.g)).join('') }).join('')} f={mische(P.ocker.licht, GRAS.licht, 0.4)} />
    </>
  )
}
/** Wiese von vorn: Bodenwellen in drei Tönen, Horste, Klee, Blumeninseln, Steine, ein Trampelpfad */
function Grasland({ st, von, bis, unten: u }: { st: Raster; von: number; bis: number; unten: number }) {
  const welle = (y: number, saat: number, f: number) => zug(von, bis, (x) => y + Math.sin(x * 0.017 * f + saat) * 3.4 + Math.sin(x * 0.043 * f + saat * 2) * 1.6, 9, 'M')
  // Reihen bis unter den Bildrand: nach vorn wird alles größer und der Abstand weiter
  const zeilen = vorn(4, u)
  // Der Streifen gleich unter der Straße: ruhiger, aber nie leer
  const oben = [-17, -9, -2]
  const horst = (dichte: number, saat: number, h: number, w: number) => zeilen.map((y, r) => st(27 + r * 4, saat + r * 13, dichte).map((s) => graeser(s.x, s.x + w + r * 3, y + zufall(s.i * 3 + r) * 9, h + r * 1.8, s.i + r, 0.75)).join('')).join('')
  const inseln = [0, 1].flatMap((r) => st(96 + r * 37, 53 + r * 8, 0.72, 40).map((s) => ({ ...s, y: r ? 38 + s.r * (u - 46) : 5 + s.r * 30, g: r ? 1.35 : 1 })))
  const farben = [N.weiss, P.ocker.licht, mische(P.rot.licht, P.creme.licht, 0.25), mische(P.blau.licht, P.rot.licht, 0.45)]
  return (
    <>
      {/* ferne Seite heller, zum Betrachter hin dunkler */}
      <Fl d={welle(13, 1, 1) + `V${u + 4}H${von}z`} f={mische(GRAS.grund, GRAS.schatten, 0.22)} />
      <Fl d={welle(30, 4, 0.8) + `V${u + 4}H${von}z`} f={mische(GRAS.grund, GRAS.schatten, 0.5)} />
      <Fl d={welle(48, 2, 1.1) + `V${u + 4}H${von}z`} f={GRAS.schatten} />
      <Fl d={welle(66, 5, 0.9) + `V${u + 4}H${von}z`} f={mische(GRAS.schatten, GRAS.tief, 0.45)} />
      <Fl d={zeilen.map((y, r) => st(74 + r * 12, 3 + r * 7, 0.85, 90).map((s) => { const b = 40 + s.r * 52; return `M${z(s.x)} ${z(y + s.r * 7)}q${z(b * 0.4)} ${z(-4 - r)} ${z(b)} -0.600q${z(-b * 0.4)} ${z(3 + r * 0.6)} ${z(-b)} 0.600z` }).join('')).join('')} f={mische(GRAS.licht, GRAS.grund, 0.35)} />
      <Fl d={zeilen.map((y, r) => st(88, 29 + r * 11, 0.7, 60).map((s) => { const b = 24 + s.r * 34; return `M${z(s.x)} ${z(y + 6 + s.r * 5)}q${z(b * 0.5)} -3 ${z(b)} 0q${z(-b * 0.5)} 4 ${z(-b)} 0z` }).join('')).join('')} f={mische(GRAS.schatten, LAUB_KUEHL.grund, 0.3)} o={0.75} />
      <Fl d={oben.map((y, r) => st(66, 41 + r * 9, 0.85, 80).map((s) => { const b = 30 + s.r * 44; return `M${z(s.x)} ${z(y + s.r * 5)}q${z(b * 0.4)} -3 ${z(b)} -0.500q${z(-b * 0.4)} 2.600 ${z(-b)} 0.500z` }).join('')).join('')} f={mische(GRAS.licht, GRAS.grund, 0.45)} />
      <Fl d={oben.map((y, r) => st(79, 77 + r * 5, 0.75, 60).map((s) => { const b = 22 + s.r * 30; return `M${z(s.x)} ${z(y + 3 + s.r * 4)}q${z(b * 0.5)} -2.400 ${z(b)} 0q${z(-b * 0.5)} 3 ${z(-b)} 0z` }).join('')).join('')} f={mische(GRAS.grund, GRAS.schatten, 0.5)} />
      <Fl d={oben.map((y, r) => st(24, 63 + r * 7, 0.7).map((s) => graeser(s.x, s.x + 8, y + 2 + zufall(s.i * 5 + r) * 5, 4.4, s.i + r, 0.75)).join('')).join('')} f={GRAS.schatten} />
      <Fl d={oben.map((y, r) => st(31, 97 + r * 7, 0.6).map((s) => graeser(s.x, s.x + 7, y + 3 + zufall(s.i * 7 + r) * 5, 4, s.i + r, 0.7)).join('')).join('')} f={GRAS.kante} />
      {/* Trampelpfad: helle Erdflecken in einer lockeren Linie */}
      <Fl d={st(23, 91, 0.75).filter((s) => Math.floor((s.x0 + 9000) / 420) % 2 === 0).map((s) => fleck(s.x, 20 + Math.sin(s.x * 0.011) * 9, 17 + s.r * 9, 3.6, s.i, 10)).join('')} f={mische(ERDE.licht, GRAS.grund, 0.3)} />
      <Fl d={horst(0.78, 9, 6, 11)} f={GRAS.schatten} />
      <Fl d={horst(0.5, 15, 5.4, 9)} f={LAUB_KUEHL.schatten} />
      <Fl d={horst(0.62, 19, 5, 8)} f={GRAS.kante} />
      {/* Klee und Blumeninseln */}
      <Fl d={inseln.map((s) => reihe(15, (k) => kreisweg(s.x + (zufall(s.i + k) - 0.5) * 44 * s.g, s.y + (zufall(s.i * 2 + k) - 0.5) * 11 * s.g, z(1.7 * s.g))).join('')).join('')} f={LAUB.grund} />
      <Fl d={inseln.map((s) => reihe(9, (k) => kreisweg(s.x + 0.5 + (zufall(s.i + k) - 0.5) * 44 * s.g, s.y - 0.5 + (zufall(s.i * 2 + k) - 0.5) * 11 * s.g, s.g)).join('')).join('')} f={LAUB.licht} />
      {farben.map((f, c) => <Fl key={c} d={inseln.filter((s) => ((s.i % 4) + 4) % 4 === c).map((s) => reihe(10, (k) => { const [x, y, q] = [s.x + (zufall(s.i + k * 3) - 0.5) * 42 * s.g, s.y - 2 + (zufall(s.i * 2 + k * 5) - 0.5) * 11 * s.g, z(0.9 * s.g)]; return kreisweg(x - q * 0.9, y, q) + kreisweg(x + q * 0.9, y, q) + kreisweg(x, y - q * 1.1, q) }).join('')).join('')} f={f} />)}
      <Fl d={st(6, 0, 0.35).map(({ x, i }) => kreisweg(x, 6 + zufall(i * 3) * (u - 8), 1)).join('')} f={P.ocker.licht} />
      <Fl d={st(8, 9, 0.3).map(({ x, i }) => kreisweg(x, 8 + zufall(i * 4) * (u - 10), 0.9)).join('')} f={N.weiss} />
      <Vorderkraut st={st} zeilen={zeilen.filter((y) => y > 38)} />
      {/* Steine und Fallobst */}
      <Fl d={st(131, 37, 0.7).map((s) => `M${z(s.x)} ${z(11 + s.r * (u - 24))}q0.600 -4.600 5 -4.800q4.800 0 5.400 4.800q-5 1.400 -10.400 0z`).join('')} f={FELS.schatten} />
      <Fl d={st(131, 37, 0.7).map((s) => `M${z(s.x + 2.6)} ${z(9.6 + s.r * (u - 24))}q0.600 -3 3 -3.200q3.400 0.200 4.200 3q-3.600 -0.800 -7.200 0.200z`).join('')} f={FELS.licht} />
    </>
  )
}
/** Natürliche Böschung an Grasufern: Schilf, Rohrkolben, Steine im flachen Wasser, überhängende Büsche; dazwischen freie Stellen */
function Boeschung({ v, von, bis, unten }: { v: Verlauf; von: number; bis: number; unten: number }) {
  const an = (x: number) => v.sand(x) < 0.3 && v.kante(x) > -10 && v.kante(x) < unten + 10
  const st = (schritt: number, saat: number, dichte: number) => raster(von, bis, schritt, saat, dichte, 44).filter((s) => an(s.x) && an(s.x - 14) && an(s.x + 14))
  // Gruppen statt gleichmäßiger Abstände: nur wo das Rauschen hoch ist
  const dicht = (x: number, saat: number) => rausch(x, 80, saat)
  const schilf = st(6.5, 211, 0.9).filter((s) => dicht(s.x, 31) > 0.46)
  const steine = st(15, 223, 0.85).filter((s) => dicht(s.x, 33) > 0.5)
  const bueschel = st(47, 229, 0.7).filter((s) => dicht(s.x, 31) < 0.5)
  const halm = (s: { x: number; i: number; r: number }) => ({ x: s.x, y: v.kante(s.x) + 1 + zufall(s.i * 3) * 5, h: 15 + s.r * 11, n: (zufall(s.i * 7) - 0.4) * 7 })
  return (
    <g>
      <Fl d={steine.map((s) => fleck(s.x, v.kante(s.x) + 5.4, 15 + s.r * 8, 3, s.i, 9)).join('')} f={mische(MEER.licht, N.glas, 0.8)} />
      <Fl d={steine.map((s) => { const [y, w] = [v.kante(s.x) + 5 + zufall(s.i) * 2, 4.5 + s.r * 5]; return `M${z(s.x - w)} ${z(y)}q${z(w * 0.1)} ${z(-w * 0.85)} ${z(w * 0.8)} ${z(-w * 0.95)}q${z(w)} ${z(-w * 0.1)} ${z(w * 1.2)} ${z(w * 0.95)}q${z(-w)} ${z(w * 0.3)} ${z(-w * 2)} 0z` }).join('')} f={FELS.schatten} />
      <Fl d={steine.map((s) => { const [y, w] = [v.kante(s.x) + 5 + zufall(s.i) * 2, 4.5 + s.r * 5]; return `M${z(s.x - w * 0.3)} ${z(y - w * 0.8)}q${z(w * 0.6)} ${z(-w * 0.3)} ${z(w)} ${z(w * 0.3)}l${z(w * 0.2)} ${z(w * 0.36)}q${z(-w * 0.7)} ${z(-w * 0.3)} ${z(-w * 1.2)} ${z(-w * 0.3)}z` }).join('')} f={FELS.licht} />
      {bueschel.map((s) => <Fragment key={s.i}><Fl d={reihe(11, (k) => blattAuf(s.x + (k - 5) * 1.4, v.kante(s.x) + 1, 270 + (k - 5) * 13 + zufall(s.i + k) * 8, 8 + zufall(s.i + k * 3) * 6, 0.9)).join('')} f={LAUB_KUEHL.schatten} /><Fl d={reihe(8, (k) => blattAuf(s.x + (k - 3) * 1.6, v.kante(s.x) + 1.6, 270 + (k - 3.500) * 17 + zufall(s.i + k * 2) * 8, 7 + zufall(s.i + k * 5) * 5, 0.8)).join('')} f={GRAS.licht} /></Fragment>)}
      {/* Schilf: Halme, schräge Blätter, einige mit braunen Kolben */}
      <Fl d={schilf.map(halm).map((h) => blattAuf(h.x, h.y, 262 + h.n * 2, h.h * 0.8, 0.9) + blattAuf(h.x, h.y, 285 + h.n * 2, h.h * 0.62, 0.9) + blattAuf(h.x, h.y, 246 + h.n * 2, h.h * 0.55, 0.8)).join('')} f={LAUB.schatten} />
      <Li d={schilf.map(halm).map((h) => `M${z(h.x)} ${z(h.y)}q${z(h.n * 0.2)} ${z(-h.h * 0.6)} ${z(h.n)} ${z(-h.h)}`).join('')} f={LAUB.grund} b={1} />
      <Fl d={schilf.filter((s) => s.i % 2 === 0).map(halm).map((h) => blattAuf(h.x + 1, h.y, 274 + h.n * 2, h.h * 0.74, 0.8) + blattAuf(h.x + 1, h.y, 296 + h.n, h.h * 0.5, 0.7)).join('')} f={GRAS.licht} />
      <Li d={schilf.filter((s) => s.i % 3 === 0).map(halm).map((h) => `M${z(h.x + h.n)} ${z(h.y - h.h - 0.5)}l${z(h.n * 0.12)} -4.600`).join('')} f={P.holz.schatten} b={2.100} rund />
      {/* Spiegelung und Ringe am Fuß */}
      <Li d={schilf.filter((s) => s.i % 3 === 1).map(halm).map((h) => `M${z(h.x - 4)} ${z(h.y + 1)}q4 1.400 9 0`).join('')} f={mische(MEER.licht, N.glas, 0.7)} b={0.8} />
    </g>
  )
}
function Land({ v, von, bis, unten }: { v: Verlauf; von: number; bis: number; unten: number }) {
  const u = unten + 8
  const kante = (x: number) => Math.min(u, v.kante(x))
  const O0 = SAND - 1
  const linie = (d: number) => `M${von} ${O0}` + zug(von, bis, (x) => Math.max(O0, kante(x) + d), 7) + `L${bis} ${O0}z`
  const nass = zug(von, bis, (x) => kante(x), 14, 'M') // nur zum Prüfen, ob überhaupt Wasser zu sehen ist
  const wasser = raster(von, bis, 20).some((s) => v.kante(s.x0) < unten + 4)
  const sandig = (x: number) => v.sand(x)
  const mitSand = raster(von, bis, 20).some((s) => sandig(s.x0) > 0.01)
  const mitGras = raster(von, bis, 20).some((s) => sandig(s.x0) < 0.99)
  const id = `land-${Math.round(von)}`
  const st = (schritt: number, saat: number, dichte = 1, rand = schritt) => raster(von, bis, schritt, saat, dichte, rand)
  return (
    <g>
      {wasser && nass && (
        <>
          {/* auslaufende Welle, Schaum, nasser Saum */}
          <Fl d={linie(6.4)} f={mische(MEER.licht, N.glas, 0.55)} />
          <Fl d={linie(2.2)} f={SCHLAMM.schatten} />
          <Fl d={linie(0.4)} f={SCHLAMM.grund} />
        </>
      )}
      {mitGras && (
        <>
          <clipPath id={id}><path d={linie(wasser ? -1.8 : 0)} /></clipPath>
          <g clipPath={`url(#${id})`}>
            <Fl d={re(von, O0, bis - von, u - O0 + 4)} f={GRAS.grund} />
            <Grasland st={st} von={von} bis={bis} unten={u} />
          </g>
          {/* Schilf und Gras hängen über die Uferkante */}
          {wasser && (
            <>
              <Fl d={st(9, 81, 0.8).filter((s) => sandig(s.x) < 0.5 && v.kante(s.x) > -12 && v.kante(s.x) < unten).map((s) => graeser(s.x, s.x + 8, kante(s.x) + 1.4, 7 + v.fluss(s.x) * 3, s.i, 0.7)).join('')} f={LAUB.schatten} />
              <Fl d={st(9, 85, 0.6).filter((s) => sandig(s.x) < 0.5 && v.kante(s.x) > -12 && v.kante(s.x) < unten).map((s) => graeser(s.x, s.x + 7, kante(s.x) + 2, 6, s.i, 0.6)).join('')} f={GRAS.licht} />
            </>
          )}
        </>
      )}
      {wasser && mitGras && <Boeschung v={v} von={von} bis={bis} unten={unten} />}
      {mitSand && <Sand v={v} von={von} bis={bis} unten={unten} oben={O0} />}
    </g>
  )
}

/** Bordstein und Gehweg in der Stadt, Erde und Gras auf dem Land; läuft zum Strand hin aus */
function Saum({ v, von, bis }: { v: Verlauf; von: number; bis: number }) {
  const S = stufen(ton(P.creme.schatten, 0.05, 0.62))
  const E = ERDE
  const st = (schritt: number, saat: number, dichte = 1) => raster(von, bis, schritt, saat, dichte)
  const stadt = (x: number) => v.prov(x) < 0.5
  const weg = (x: number) => v.rand(x) * Math.min(1, Math.max(0, (0.49 - v.prov(x)) / 0.22))
  // Am Ende des Gehwegs fehlen nach und nach einzelne Platten, Gras wächst dazwischen (keine Spitze, keine Schräge)
  const da = (s: { x0: number; i: number }, zeile: number) => weg(s.x0 + 8) > 0.24 + rausch(s.x0, 190, 9) * 0.5 + (zufall(s.i * 2.3 + zeile * 5.9) - 0.5) * 0.08
  const alle = st(17, 0)
  const Z = [[MAUER + 3.2, 7.2], [MAUER + 10.4, 7.8]]
  const letzte = alle.filter((s) => weg(s.x0 + 8) > 0.12 && weg(s.x0 + 8) < 0.86)
  return (
    <g>
      <Fl d={st(22, 0).filter((s) => stadt(s.x0)).map((s) => { const [l, r] = [s.x0, s.x0 + 22].map((x) => z(MAUER + 2.8 + 5.2 * Math.min(1, Math.max(0, (0.5 - v.prov(x)) / 0.12)))); return `M${s.x0} ${MAUER}h22.1V${r}L${s.x0} ${l}z` }).join('')} f={BETON.grund} />
      {Z.map(([y, h], k) => {
        const l = alle.filter((s) => da(s, k))
        const x = (s: { x0: number }) => s.x0 - k * 2.4
        return l.length > 0 && (
          <g key={k}>
            <Fl d={l.map((s) => re(x(s), y - (k ? 0 : 1.2), 17.1, h + (k ? 0 : 1.2))).join('')} f={S.grund} />
            <Fl d={l.filter((s) => zufall(s.i * 2.9 + k * 4) < 0.24).map((s) => `M${z(x(s) + 0.4)} ${y}h16.4l-2.2 ${h}h-16.4z`).join('')} f={S.licht} />
            <Fl d={l.map((s) => `M${z(x(s))} ${y}h0.7l-2.4 ${h}h-0.7z` + (k ? re(x(s), y, 17.1, 0.6) : '')).join('')} f={S.schatten} />
            {/* freie Kanten: helle Oberkante, dunkler Fuß */}
            <Fl d={l.filter((s) => k === 1 || !da(s, 1)).map((s) => re(x(s) - 2, y + h, 17.1, 1.2)).join('')} f={S.kante} /><Fl d={l.filter((s) => k === 1 || !da(s, 1)).map((s) => re(x(s) - 2, y + h + 1.2, 17.1, 1.4)).join('')} f={S.tief} />
          </g>
        )
      })}
      {/* Wo Platten enden, wächst eine unregelmäßige Grasnarbe darüber: keine Stufen, keine geraden Schnittkanten */}
      {Z.map(([y, h], k) => { const enden = alle.flatMap((s) => (da(s, k) ? [[s.x0, -1], [s.x0 + 17, 1]].filter(([, r]) => !da({ x0: s.x0 + r * 17, i: s.i + r }, k)).map(([x, r]) => ({ x: x - k * 2.4, r, i: s.i })) : [])); return enden.length > 0 && <g key={`e${k}`}><Fl d={enden.map((q) => fleck(q.x + q.r * 2, y + h * 0.3, 15 + zufall(q.i) * 8, 5.4, q.i + k, 11) + fleck(q.x - q.r * 2, y + h * 0.85, 20 + zufall(q.i * 3) * 9, 6.2, q.i + k + 5, 11)).join('')} f={GRAS.grund} /><Fl d={enden.map((q) => graeser(q.x - 9, q.x + 7, y + h * 0.5, 4.6, q.i, 0.8) + graeser(q.x - 12, q.x + 10, y + h + 1.6, 5.4, q.i + 4, 0.8)).join('')} f={GRAS.schatten} /><Fl d={enden.map((q) => graeser(q.x - 7, q.x + 9, y + h * 0.9, 4.2, q.i + 7, 0.7)).join('')} f={GRAS.licht} /></g> })}
      <Fl d={letzte.map((s) => graeser(s.x0 - 2, s.x0 + 8, MAUER + 10.6, 5, s.i, 1) + graeser(s.x0 + 6, s.x0 + 16, MAUER + 19.4, 6, s.i + 3, 0.9)).join('')} f={GRAS.schatten} /><Fl d={letzte.map((s) => graeser(s.x0 + 1, s.x0 + 9, MAUER + 11.4, 4, s.i + 5, 0.7) + graeser(s.x0 - 3, s.x0 + 7, MAUER + 20, 5, s.i + 8, 0.7)).join('')} f={GRAS.licht} />
      <Fl d={st(22, 0).filter((s) => stadt(s.x0)).map((s) => re(s.x0, MAUER, 22.1, 1.6)).join('')} f={BETON.kante} />
      <Fl d={st(22, 0).filter((s) => stadt(s.x0)).map((s) => re(s.x0, MAUER + 1.6, 22.1, 1.2) + re(s.x0, MAUER, 0.7, 6)).join('')} f={BETON.schatten} />
      {/* Wechsel zwischen Bordstein und Erdrand: Büschel und Steine überwachsen den Stoß */}
      {st(22, 0).filter((s) => stadt(s.x0) !== stadt(s.x0 + 22)).map((s) => { const x = s.x0 + 22; return <g key={`w${s.i}`}><Fl d={fleck(x, MAUER + 3.5, 46, 8, s.i, 17) + fleck(x + 13, MAUER + 7, 34, 7, s.i + 3, 15)} f={GRAS.grund} /><Fl d={graeser(x - 24, x + 26, MAUER + 6, 6.5, s.i, 1)} f={GRAS.schatten} /><Fl d={graeser(x - 20, x + 30, MAUER + 9.5, 5.5, s.i + 4, 0.8)} f={GRAS.licht} /></g> })}
      {/* Land: kein Bordstein, sondern ausgefranster Erdrand mit Gras und Steinchen */}
      {raster(von, bis, 40).some((s) => !stadt(s.x0)) && (
        <>
          <Fl d={st(22, 0).filter((s) => !stadt(s.x0)).map((s) => `M${s.x0} ${MAUER + 0.4}q5.5 ${z(-1.6 - zufall(s.i) * 1.4)} 11 -0.4t11.1 0.4v9q-5.5 ${z(1.6 + zufall(s.i * 3) * 2)} -11 0.6t-11.1 -0.6z`).join('')} f={E.grund} />
          <Fl d={st(22, 4, 0.8).filter((s) => !stadt(s.x0)).map((s) => `M${z(s.x)} ${z(MAUER + 4)}q5 -1.4 11 0q-5 1.6 -11 0z`).join('')} f={E.licht} />
          <Fl d={st(6, 8, 0.6).filter((s) => !stadt(s.x)).map((s) => re(s.x, MAUER + 2 + s.r * 5, 1.2 + s.r, 0.8)).join('')} f={E.schatten} />
          <Fl d={st(13, 12).filter((s) => !stadt(s.x0)).map((s) => graeser(s.x0, s.x0 + 13, MAUER + 9.6, 6.4, s.i, 0.7)).join('')} f={GRAS.schatten} />
          <Fl d={st(13, 16, 0.8).filter((s) => !stadt(s.x0)).map((s) => graeser(s.x0, s.x0 + 12, MAUER + 10.4, 5.4, s.i + 3, 0.6)).join('')} f={GRAS.licht} />
          <Fl d={st(37, 18, 0.5).filter((s) => !stadt(s.x0)).map((s) => graeser(s.x0, s.x0 + 9, MAUER + 1.4, 4, s.i, 0.8)).join('')} f={GRAS.schatten} />
        </>
      )}
      {/* Flugsand auf dem Randstreifen, wo der Strand beginnt */}
      <Fl d={st(31, 41, 0.75).filter((s) => v.sand(s.x) > 0.4 && v.kante(s.x) > -10).map((s) => fleck(s.x, MAUER + 7.6, 26 + s.r * 14, 4.6, s.i, 12)).join('')} f={SANDF.grund} />
    </g>
  )
}

/* ---------------- Kai ---------------- */

const Poller = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <Fl d="M-6 0.4h12l-3 1.6h-12z" f="#2c3a3a" o={0.25} />
    <Fl d="M-3 0v-6.4h6V0z" f={EISEN.grund} />
    <Fl d="M-3 0v-6.4h1.8V0z" f={EISEN.dunkel} />
    <Fl d="M-4.8 -6h9.6q0.8 -3.4 -2 -3.8h-5.6q-2.8 0.4 -2 3.8z" f={EISEN.licht} />
    <Fl d="M-4.4 -8q0.4 -1.6 1.6 -1.8h5.6q1.4 0.2 1.8 1.4z" f={EISEN.kante} />
  </g>
)

/** Was am Kai herumsteht: Kisten, Fässer, Reissäcke, Fischkisten mit Eis, Netzhaufen mit Schwimmern */
const FRACHT: ReactNode[] = [
  <Fragment key="kisten"><Fl d={re(-10, -10, 13, 10) + re(4, -7, 10, 7) + re(-7, -17, 9, 7)} f={HOLZ.licht} /><Fl d={re(-10, -10, 3, 10) + re(4, -7, 2.4, 7) + re(-10, -5.4, 13, 0.8) + re(4, -3.8, 10, 0.7) + re(-7, -17, 2.2, 7) + re(-7, -13.8, 9, 0.7)} f={HOLZ.schatten} /><Fl d={re(-10, -10, 13, 1.2) + re(4, -7, 10, 1) + re(-7, -17, 9, 1)} f={HOLZ.kante} /></Fragment>,
  <Fragment key="faesser"><Fl d="M-9 0v-10q0 -1.6 4.6 -1.6t4.6 1.6V0zM3 0v-8q0 -1.4 4 -1.4t4 1.4V0z" f={P.blau.grund} /><Fl d="M-9 0v-10q0 -1.2 2.4 -1.5V0zM3 0v-8q0 -1 2.2 -1.3V0zM-9 -7.6h9.2v0.8H-9zM-9 -4h9.2v0.8H-9zM3 -5h8v0.8H3z" f={P.blau.schatten} /></Fragment>,
  <Fragment key="saecke">{[[-11, 0], [2, 0], [-5, -5.6]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><Fl d="M0 0q-2 -5.600 2 -6h9q4 0.500 2 6z" f={P.creme.licht} /><Fl d="M0 0q-2 -5.600 2 -6h1.500q-2 2 -0.500 6z" f={P.creme.schatten} /><Fl d="M5 -4h4v2h-4z" f={P.petrol.licht} /></g>)}</Fragment>,
  <Fragment key="fisch"><Fl d="M-12 0l-1 -6h14l-1 6zM3 0l-1 -6h13l-1 6z" f={P.petrol.licht} /><Fl d="M-12 0l-1 -6h3l1 6zM3 0l-1 -6h3l1 6z" f={P.petrol.schatten} /><Fl d="M-12.500 -6q3 -2.600 6 -1.600q4 -1.600 7 1.600zM2.500 -6q3 -2.600 6 -1.600q4 -1.400 6 1.600z" f={N.weiss} /><Fl d="M-9 -6.500q3 -2.600 6 0l1.600 -1.200v2.400l-1.600 -0.700zM5 -6.500q3 -2.600 6 0l1.600 -1.200v2.400l-1.600 -0.700z" f={P.blau.licht} /></Fragment>,
  <Fragment key="netz"><Fl d="M-14 0q2 -9 9 -8q6 -4 11 1q7 0 8 7z" f={P.gruen.schatten} /><Li d="M-11 -2q8 -7 14 -4t9 4M-7 -7q3 5 9 6M2 -9q0 5 6 8" f={P.gruen.licht} b={0.7} /><Fl d="M-9 -5a1.600 1.600 0 1 0 0 0.100zM0 -8a1.600 1.600 0 1 0 0 0.100zM9 -4a1.600 1.600 0 1 0 0 0.100z" f={P.ocker.licht} /></Fragment>,
]

/** Kaimauer von x0 bis x1; gezeichnet wird nur, was in [von, bis] liegt */
function Kai({ x0, x1, von, bis, links, rechts, mitten }: { mitten: number[]; x0: number; x1: number; von: number; bis: number; links: boolean; rechts: boolean }) {
  const [a, e] = [Math.max(x0, von), Math.min(x1, bis)]
  if (e <= a) return null
  const b = e - a
  const oben = -7
  const S = stufen(ton(BETON.grund, 0.03))
  /** Rasterstellen, die mit Abstand `r` ganz auf dem Kai liegen */
  const st = (schritt: number, saat = 0, dichte = 1, r = 6) => raster(von, bis, schritt, saat, dichte, 40).filter((s) => s.x0 > x0 + r && s.x0 < x1 - r)
  // Vor den Halten steht die Szene des Ortes: dort nur zwei Poller an festen Stellen, keine Zufallsfracht
  const frei = (x: number) => !mitten.some((m) => Math.abs(x - m) < 215)
  const leiter = (q: number) => Math.round(q / 62) * 62 + 31
  const anLeiter = (x: number) => Math.abs(x - leiter(Math.round((x - 31) / 250) * 250)) < 26
  return (
    <g>
      {/* Spiegelung der Mauer im Wasser */}
      <Fl d={`M${z(a)} ${LINIE}H${z(e)}${rechts && e === x1 ? "q-10 8 -56 9" : "v9"}H${z(a + (links && a === x0 ? 56 : 0))}${links && a === x0 ? "q-46 -1 -56 -9" : ""}z`} f={MEER.tief} o={0.62} />
      <Fl d={st(26, 3, 1, 62).map((s) => re(s.x, LINIE + 9, 15, 1.4)).join('')} f={MEER.tief} o={0.5} />
      <Fl d={re(a, oben, b, LINIE - oben)} f={S.tief} />
      <Fl d={re(a, oben, b, 2.6)} f={S.grund} />
      <Fl d={re(a, oben + 2.6, b, 1)} f={S.dunkel} />
      <Fl d={re(a, LINIE - 3.4, b, 3.4)} f={mische(S.dunkel, P.gruen.schatten, 0.5)} />
      <Fl d={st(9).map((s) => re(s.x, LINIE - 4.6 - s.r * 1.6, 4, 2)).join('')} f={mische(S.dunkel, P.gruen.schatten, 0.5)} />
      <Fl d={st(46).map((s) => re(s.x0 - 3, oben + 3, 0.8, 9)).join('')} f={S.dunkel} />
      <Fahnen l={st(70, 4, 1, 20).map((s): [number, number, number, number] => [s.x, oben + 3, 5, 7])} auf={S.dunkel} o={0.5} />
      {/* Betonfläche */}
      <Fl d={re(a, SAND - 1, b, oben - SAND + 1)} f={S.licht} />
      <Fl d={re(a, SAND - 1, b, 2.2)} f={S.schatten} />
      <Fl d={st(46).filter((s) => s.i % 2 === 0 && s.x0 + 46 < x1).map((s) => `M${s.x0 + 1} ${SAND + 1.4}h43l-3 ${oben - SAND - 2}h-43z`).join('')} f={mische(S.licht, S.grund, 0.45)} />
      <Fl d={st(46).map((s) => `M${s.x0} ${SAND}h0.8l-3.4 ${oben - SAND}h-0.8z`).join('')} f={S.schatten} />
      <Fl d={st(14).map((s) => re(s.x0 + 2, oben - 3.4, 7, 1.8)).join('')} f={O.licht} />
      <Fl d={re(a, oben - 0.4, b, 1.2)} f={S.kante} />
      {links && x0 > von - 10 && <Fl d={`M${x0} ${SAND - 1}h2.4v${LINIE - SAND + 1}h-2.4z`} f={S.dunkel} />}
      {rechts && x1 < bis + 10 && <Fl d={`M${x1 - 2.4} ${SAND - 1}h2.4v${LINIE - SAND + 1}h-2.4z`} f={S.kante} />}
      {/* Fender, Leitern */}
      {st(62, 0, 1, 20).map((s) => (
        <g key={s.i}>
          <Li d={`M${s.x0} ${oben + 1}v5`} f={EISEN.grund} b={0.8} />
          <circle cx={s.x0 - 1.2} cy={oben + 9} r="4.8" fill={S.dunkel} opacity="0.6" />
          <circle cx={s.x0} cy={oben + 8} r="4.6" fill={EISEN.dunkel} />
          <circle cx={s.x0} cy={oben + 8} r="2" fill={S.tief} />
          <path d={`M${s.x0 + 0.6} ${oben + 3.6}a4.6 4.6 0 0 1 3.8 3.4l-1 0.3a3.6 3.6 0 0 0 -2.9 -2.7z`} fill={EISEN.kante} />
        </g>
      ))}
      {st(250, 0, 1, 50).map((s) => (
        <g key={s.i} transform={`translate(${leiter(s.x0)} ${oben})`}>
          <Li d="M-3 -4v17M3 -4v17M-3 0h6M-3 3.4h6M-3 6.8h6M-3 10.2h6" f={O.schatten} b={1.2} />
          <Li d="M3.4 -4v17" f={O.kante} b={0.6} />
        </g>
      ))}
      {st(74, 0, 0.8, 16).filter((s) => frei(s.x0 + s.r * 26)).map((s) => <g key={s.i}><Poller x={s.x0 + s.r * 26} y={oben - 3} />{s.i % 3 === 0 && <Poller x={s.x0 + s.r * 26 + 13} y={oben - 3} />}</g>)}
      {mitten.flatMap((m) => [m - 44, m + 30]).filter((x) => x > von - 20 && x < bis + 20 && x > x0 + 10 && x < x1 - 10).map((x) => <Poller key={`m${x}`} x={x} y={oben - 3} />)}
      {/* Fracht und Tau */}
      {st(122, 0, 0.85, 60).filter((s) => !anLeiter(s.x0 + 34 + s.r * 34) && frei(s.x0 + 34 + s.r * 34)).map((s) => (
        <g key={s.i} transform={`translate(${z(s.x0 + 34 + s.r * 34)} ${oben - 4 - (s.i % 2 ? 6 : 0)})`}>
          <Fl d="M-13 1h29l-5 2h-29z" f="#2c3a3a" o={0.22} />
          {FRACHT[((s.i % 5) + 5) % 5]}
          <Li d="M21 -1.6a5 2 0 1 0 10 0a5 2 0 1 0 -10 0M22 -2.8a4 1.6 0 1 0 8 0a4 1.6 0 1 0 -8 0" f={O.licht} b={1.1} />
        </g>
      ))}
    </g>
  )
}

/** Möwe, stehend oder schwimmend (dann ohne Beine, Rumpf eingetaucht) */
const Moewe = ({ x, y, v = 1, schwimmt }: { x: number; y: number; v?: number; schwimmt?: boolean }) => (
  <g transform={`translate(${x} ${schwimmt ? y + 1.4 : y}) scale(${v * 0.68} 0.68)`}>
    <path d="M-5 -4q2 -3 6 -2.6q1 -2.4 3 -1.8l1.8 1l-1.8 0.6q0 4 -4 4.4q-4 0.2 -7.4 -0.6z" fill={N.weiss} />
    <path d="M-7.4 -3q4 -2.4 8 -1.4q-2 2.4 -8 1.4z" fill={BLECH.schatten} />
    {!schwimmt && <Li d="M0 -2.6v2.8M1.6 -2.8v2.8" f={O.grund} b={0.6} />}
  </g>
)
/** Rundliche Grasnase, die über das Wasser hängt */
const nase = (x: number, y: number, b: number, h: number) => `M${z(x - b)} ${z(y)}C${z(x - b * 0.9)} ${z(y - h)} ${z(x + b * 0.8)} ${z(y - h * 1.100)} ${z(x + b)} ${z(y - h * 0.1)}C${z(x + b * 1.050)} ${z(y + h * 0.7)} ${z(x + b * 0.3)} ${z(y + h * 0.9)} ${z(x)} ${z(y + h * 0.75)}S${z(x - b * 0.9)} ${z(y + h * 0.9)} ${z(x - b)} ${z(y)}z`
/** Natürliche Böschung zwischen Kaimauer und Wiese: bewachsene Vorsprünge, Steine im Flachen, Schilf (v = Landseite) */
function Steilufer({ kante, a, e, v, saat, unten }: { kante: (x: number) => number; a: number; e: number; v: 1 | -1; saat: number; unten: number }) {
  const p: { x: number; y: number; i: number }[] = []
  let letzt = -99
  // gleichmäßig der Linie entlang, nicht der Breite nach: auch das steile Stück bekommt genug Bewuchs
  for (let x = a; x <= e; x += 1.500) { const y = kante(x); if (y > 0 && y < unten + 14 && Math.abs(y - letzt) + (p.length ? (x - p[p.length - 1].x) * 0.5 : 99) > 6.500) { p.push({ x, y, i: p.length }); letzt = y } }
  const g = (y: number) => 0.75 + y / 70
  const q = p.map((s) => ({ ...s, r: zufall(saat + s.i * 2.3), g: g(s.y) }))
  return (
    <g>
      <Fl d={q.map((s) => nase(s.x - v * (1 + s.r * 8) * s.g, s.y + 1.700, (15 + s.r * 5) * s.g, 5.800 * s.g)).join('')} f={mische(SCHLAMM.schatten, GRAS.tief, 0.55)} />
      <Fl d={q.map((s) => nase(s.x - v * (1 + s.r * 8) * s.g, s.y, (14 + s.r * 5) * s.g, 5 * s.g)).join('')} f={GRAS.schatten} />
      <Fl d={q.map((s) => fleck(s.x + v * 7 * s.g, s.y - 1.500, 28 * s.g, 8 * s.g, s.i + saat + 4, 11)).join('')} f={GRAS.grund} />
      {q.filter((s) => s.i % 4 === 1).map((s) => <Felsblock key={s.i} x={s.x - v * (7 + s.r * 7) * s.g} y={s.y + 5 * s.g} b={(11 + s.r * 11) * s.g} h={(6 + s.r * 5) * s.g} saat={saat + s.i} s={FELS_NASS} moos={0.4} />)}
      <g data-ding="">{[[LAUB_KUEHL.schatten, 6, 21, 1.500, 0], [LAUB.grund, 5, 17, 1.200, 1.500], [GRAS.licht, 4, 13, 1, 3]].map(([f, n, l, b, d], k) => <Fl key={k} d={q.filter((s) => s.i % 3 !== 1).map((s) => reihe(n as number, (j) => blattAuf(s.x - v * 2 * s.g + (j - ((n as number) - 1) / 2) * 3 * s.g + (d as number), s.y + 3 * s.g, 270 + (j - ((n as number) - 1) / 2) * 11 + (zufall(s.i * 3 + j + k) - 0.5) * 16, (l as number) * s.g * (0.7 + zufall(s.i + j * 3 + k) * 0.5), (b as number) * s.g)).join('')).join('')} f={f as string} />)}</g>
      <Fl d={q.filter((s) => s.i % 3 === 0).map((s) => { const [x, y] = [s.x - v * (15 + s.r * 8) * s.g, s.y + 5]; return `M${z(x - 7)} ${z(y)}q6 -1.800 14 0q-7 1.700 -14 0z` }).join('')} f={N.weiss} o={0.9} />
    </g>
  )
}
/** Was vor der Hafenecke im Wasser liegt; jede Grenze bekommt etwas anderes */
const HAFENECKE: ((g: number) => ReactNode)[] = [
  // Mole mit Leuchtfeuer
  (g) => (
    <>
      <Steinwurf saat={11} gischt steine={[...reihe(14, (i): [number, number, number] => [g - 34 + i * 12, 45 + zufall(i) * 3, 8.6 + zufall(i * 2) * 2.4]), ...reihe(11, (i): [number, number, number] => [g - 26 + i * 12.6, 38 + zufall(i + 5) * 2.4, 7 + zufall(i * 4) * 2])]} />
      {/* Molenturm in Menschenmaß: Tür, Fenster, Umgang mit Geländer */}
      <g data-ding transform={`translate(${g + 80} 39)`}>
        <Fl d="M-19 2l3 -8h32l3 8z" f={BETON.grund} /><Fl d="M-16 -6h32l0.700 1.800h-33.400z" f={BETON.licht} /><Fl d="M-19 2l3 -8h7l-2 8z" f={BETON.schatten} />
        <Fl d="M-12 -6l3.500 -66h17l3.500 66z" f={N.weiss} /><Fl d="M-10.900 -27l1.100 -20h19.600l1.100 20z" f={P.rot.grund} /><Fl d="M-9.200 -59l0.700 -13h17l0.700 13z" f={P.rot.grund} />
        <Fl d="M-12 -6l3.500 -66h4.500l-1.500 66z" f="#26361f" o={0.16} /><Fl d="M12 -6l-3.500 -66h-3l2 66z" f={N.weiss} o={0.3} />
        <Fl d="M-4 -6v-13q4 -4.500 8 0v13z" f={P.petrol.schatten} /><Fl d="M-2.700 -6v-12q2.700 -3 5.400 0v12z" f={P.petrol.grund} /><Fl d="M-2 -33h4.400v6.500h-4.400zM-2 -54h4.400v6.500h-4.400z" f={INNEN_W} /><Fl d="M-3 -26.500h6.400v1.200h-6.400zM-3 -47.500h6.400v1.200h-6.400z" f={BETON.licht} />
        <Fl d="M-13 -74h26l-3 4h-20z" f={EISEN.grund} /><Fl d="M-13 -74h26v1.200h-26z" f={EISEN.licht} /><Li d="M-12.500 -74v-6.500h25v6.500M-7.500 -74v-6.500M-2.500 -74v-6.500M2.500 -74v-6.500M7.500 -74v-6.500" f={N.weiss} b={0.900} />
        <Fl d={re(-6, -87, 12, 13)} f={LAMPE} /><Li d="M-6 -87v13M-2 -87v13M2 -87v13M6 -87v13" f={EISEN.grund} b={0.900} /><Fl d="M-8.500 -87q1.500 -8 8.500 -9q7 1 8.500 9z" f={P.rot.grund} /><Fl d="M1 -96q6 1 7.500 9h-4.500q-0.500 -6 -3 -9z" f={P.rot.licht} /><Li d="M0 -95v-7" f={EISEN.grund} b={1.200} />
      </g>
      <Moewe x={g - 8} y={30} /><Moewe x={g + 8} y={33} v={-1} />
    </>
  ),
  // Bündel alter Holzpfähle mit Laterne, daran ein Ruderboot
  (g) => (
    <>
      {[[-14, 0], [30, 5], [74, -2]].map(([d, y], i) => (
        <g key={d} transform={`translate(${g + d} ${44 + y})`}>
          <Li d="M-7 2l3 -27M7 2l-3 -27M0 3v-32" f={HOLZ.grund} b={4.4} rund /><Li d="M-8.4 2l3 -27M-1.4 3v-32M5.600 2l-3 -27" f={HOLZ.tief} b={1.3} />
          <Fl d={re(-6.4, -22, 12.8, 2.4) + re(-6.8, -10, 13.600, 2)} f={EISEN.grund} /><Fl d="M-11 2q11 -3 22 0q-10 3 -22 0z" f={N.weiss} o={0.8} />
          {i === 1 ? <><Fl d={re(-1, -38, 2, 8)} f={EISEN.schatten} /><Fl d={re(-2.6, -44, 5.200, 6)} f={LAMPE} /><Fl d="M-4 -44h8l-4 -3.600z" f={P.gruen.schatten} /></> : <Moewe x={0} y={-29} v={i ? -1 : 1} />}
        </g>
      ))}
      <path d={`M${g + 33} 31q3 15 14 14`} fill="none" stroke={HOLZ.kante} strokeWidth="1" />
      <g transform={`translate(${g + 60} 51)`}><Schwimmend art="klein" von={-9} bis={11} f={P.rot.grund} tiefe={3}><Fl d="M-14 -7q8 3 15 3t15 -3q-2 8 -7 8h-16q-5 0 -7 -8z" f={P.rot.grund} /><Fl d="M-14 -7q3 1.200 6 2q0 4 3 6h-2q-5 0 -7 -8z" f={P.rot.schatten} /><Fl d="M-14 -7q8 3 15 3t15 -3l-0.700 2.200q-7 2.800 -14.300 2.800t-14.300 -2.800z" f={P.creme.licht} /></Schwimmend></g>
    </>
  ),
  // Halb versunkener alter Kutter zwischen Felsen
  (g) => (
    <>
      <g transform={`translate(${g + 16} 52) rotate(-6) scale(0.72)`}>
        <Li d="M4 -20l4 -28M7 -40l-12 6" f={HOLZ.schatten} b={2.200} /><Fl d="M-12 -18l1.600 -14h17l1.400 14z" f={N.weiss} /><Fl d="M-12 -18l1.600 -14h5l-1 14z" f={P.creme.schatten} /><Fl d="M-6 -29h9l0.500 6h-9.800z" f={EISEN.schatten} /><Fl d="M-13 -34h21v3h-21z" f={P.rot.schatten} />
        <Fl d="M-42 -14Q-20 -16 14 -17Q30 -18 42 -25Q40 -6 30 6H-30Q-40 -2 -42 -14z" f={P.blau.schatten} /><Fl d="M-42 -14Q-20 -16 14 -17Q30 -18 42 -25l-0.600 4Q30 -14 14 -13T-41.400 -10z" f={P.creme.grund} /><Fl d="M-28 -10l9 2l-2 9l-10 -2zM10 -8q8 -2 12 2l-4 8l-10 -2z" f={P.terra.schatten} /><Li d="M-34 -5q30 -4 68 -8" f={HOLZ.tief} b={1} />
      </g>
      <Fl d={`M${g - 24} 52q38 -5 82 0q-8 11 -42 10.500t-40 -10.500z`} f={mische(MEER.grund, MEER.schatten, 0.35)} /><Fl d={`M${g - 24} 52q18 -5 34 -1.500q20 -4 34 -1q14 -2 24 2q-20 -0.500 -30 1q-34 -2 -62 -0.500z`} f={N.weiss} o={0.85} />
      <Steinwurf saat={23} gischt steine={reihe(5, (i): [number, number, number] => [g - 48 + i * 10 + (i > 2 ? 82 : 0), 53 + zufall(i) * 3, 6 + zufall(i * 2) * 3])} />
      <Moewe x={g + 44} y={36} v={-1} /><Moewe x={g + 6} y={28} v={-1} />
    </>
  ),
  // Schwimmsteg mit Tonnen und Badeleiter
  (g) => (
    <>
      {reihe(4, (i) => <Fl key={i} d={`M${g - 28 + i * 25} 45h17v7h-17z`} f={[P.blau.grund, P.blau.licht][i % 2]} />)}
      <Fl d={re(g - 34, 40, 106, 5)} f={HOLZ.licht} /><Fl d={re(g - 34, 44.600, 106, 1.800)} f={HOLZ.tief} /><Fl d={reihe(13, (i) => re(g - 27 + i * 8, 40, 0.800, 5)).join('')} f={HOLZ.schatten} />
      <Li d={`M${g - 30} 40v-12M${g + 4} 40v-12M${g + 38} 40v-12M${g + 68} 40v-12M${g - 30} 30h98`} f={N.weiss} b={1.500} />
      <circle cx={g + 21} cy="33.500" r="4" fill="none" stroke={P.rot.grund} strokeWidth="2.400" /><Fl d={re(g + 48, 32, 13, 8)} f={P.ocker.grund} /><Fl d={re(g + 48, 32, 13, 1.800)} f={P.ocker.licht} />
      <Fl d={`M${g - 40} 52q56 -4 118 0q-56 4 -118 0z`} f={N.weiss} o={0.55} /><Moewe x={g - 12} y={40} /><Moewe x={g + 34} y={29} v={-1} />
    </>
  ),
]
/** Hafenecke je Hafenende (kaiecke.tsx): Mole 0, Pfähle 1, Wrack 2, Schwimmsteg 3, nichts -1 */
const ECKE_AN: Record<string, number> = { 'Lapuz<': 0, 'Bacolod>': 3, 'Cadiz<': -1, 'Cadiz>': 0, 'San Carlos<': -1, 'San Carlos>': 1, 'Dumangas<': -1, 'Dumangas>': 1, 'Estancia<': 2, 'Estancia>': 0 }
/** Liegt weiter vorn als Strand und Kai, deshalb eigene Zeichnung zum Schluss */
function Hafenecke({ g, art, gras, mangroven, bis }: { g: number; art: number; gras: boolean; mangroven: boolean; bis?: number }) {
  // An der Grasseite reicht das Land weiter hinunter: dort keine Bojen
  const bojen: [number, number, string][] = [[-168, 52, P.rot.grund], [-92, 58, P.ocker.grund], [104, 57, P.rot.grund], [172, 50, P.gruen.schatten]]
  return (
    <g>
      {mangroven && <>
        <g transform={`translate(${g - 138} 17)`}><Mangrove saat={2 + art} g={0.92 - (art % 2) * 0.12} /></g>
        <g transform={`translate(${g - 108 - (art % 2) * 8} ${24 - (art % 2) * 3})`}><Mangrove saat={6 + art} g={0.74 + (art % 2) * 0.16} /></g>
      </>}
      {HAFENECKE[art]?.(g)}
      {/* vor der kleinen Werft: Möwen auf dem Wasser */}
      {art < 0 && <><Moewe x={g - 6} y={54} schwimmt /><Moewe x={g + 14} y={50} v={-1} schwimmt /><Moewe x={g + 34} y={56} schwimmt /></>}
      {bojen.filter(([d], i) => (!gras || d > 0) && g + d + 8 < (bis ?? 1e9) && (art + i) % 3 !== 2).map(([d, y, f]) => <g key={d} transform={`translate(${g + d} ${y})`}><Boje f={f} g={0.9} /></g>)}
    </g>
  )
}

/* ---------------- alles zusammen ---------------- */

/** Kai an dieser Stelle? (für das Schwappen an der Mauer) */
export const amKai = (halte: Uferhalt[], v: Verlauf) => (x: number) => {
  const n = halte.length - 1
  const i = v.g.findIndex((q) => x < q)
  const k = i < 0 ? n : i
  if (v.art(k) !== 'kai') return false
  return !(k > 0 && v.art(k - 1) !== 'kai' && x < v.g[k - 1] + 74) && !(k < n && v.art(k + 1) !== 'kai' && x > v.g[k] - 74)
}
/** `teil`: 'grund' = Wasser, Sand, Gras, Kaimauer; 'davor' = alles, was darauf oder im Wasser steht. Dazwischen laufen die Wellen. */
export function Uferlauf({ halte, v, von, bis, unten, teil }: { halte: Uferhalt[]; v: Verlauf; von: number; bis: number; unten: number; teil: 'grund' | 'davor' }) {
  const { g, art } = v
  // Lage im Hafen (ruhiges Wasser) ab dem Kai
  const ruhig = (x: number) => { const i = g.findIndex((q) => x < q); const a = art(i < 0 ? halte.length - 1 : i); return a === 'kai' || a === 'fluss' }
  const kais: { x0: number; x1: number; l: boolean; r: boolean }[] = []
  halte.forEach((h, i) => {
    if (h.ufer !== 'kai') return
    const [l, r] = [i > 0 && art(i - 1) !== 'kai', i < g.length && art(i + 1) !== 'kai']
    kais.push({ x0: i ? g[i - 1] + (l ? 74 : 0) : von - 50, x1: i < g.length ? g[i] - (r ? 74 : 0) : bis + 50, l, r })
  })
  const nah = (x: number, r: number) => x > von - r && x < bis + r
  const wasser = raster(von, bis, 20).some((s) => v.kante(s.x0) < unten + 4)
  // An jeder Grenze Land/Kai ein Bauwerk; für Kai → Land gespiegelt
  const grenzen = g.flatMap((x, i) => {
    const [a, b] = [art(i), art(i + 1)]
    if ((a === 'kai') === (b === 'kai') || !nah(x, 260)) return []
    const land = a === 'kai' ? b : a
    return [{ x, i, land, spiegel: a === 'kai' }]
  })
  const mitMangroven = (i: number) => ['Cadiz>', 'San Carlos<', 'Dumangas>', 'Estancia>'].includes(hafenende(halte, i))
  const ecke = (i: number) => ECKE_AN[hafenende(halte, i)] ?? 0
  const wrap = (x: number, spiegel: boolean, kind: ReactNode) => (spiegel ? <g transform={`translate(${2 * x} 0) scale(-1 1)`}>{kind}</g> : kind)
  if (teil === 'grund')
    return (
      <g>
        {wasser && <Wasser von={von} bis={bis} unten={unten} ruhig={ruhig} hafentief={(x) => kais.reduce((m, k) => Math.max(m, (k.l ? glatt((x - k.x0 + 190) / 130) : 1) * (k.r ? glatt((k.x1 + 190 - x) / 130) : 1) * (x > k.x0 - 190 && x < k.x1 + 190 ? 1 : 0)), 0)} />}
        <Land v={v} von={von} bis={bis} unten={unten} />
        {raster(von, bis, 40).some((q) => v.fluss(q.x0) > 0.7) && <Stillwasser von={von} bis={bis} u={unten + 8} kante={(x) => (v.fluss(x) > 0.7 ? v.kante(x) : unten + 40)} s={MEER} art="fluss" saat={3} frei={(x, y) => !halte.some((h) => Math.abs(h.x - x) < (y < 40 ? 240 : 100))} />}
        <Saum v={v} von={von} bis={bis} />
        <Vordergrund halte={halte} v={v} von={von} bis={bis} />
        <Feldrand halte={halte} v={v} von={von} bis={bis} unten={unten} />
        <Geschichten halte={halte} von={von} bis={bis} />
        <Vorderszenen halte={halte} v={v} von={von} bis={bis} />
        {grenzen.filter((q) => q.land === null).map((q) => <Steilufer key={`s${q.i}`} kante={v.kante} a={q.spiegel ? q.x + 60 : q.x - 262} e={q.spiegel ? q.x + 262 : q.x - 60} v={q.spiegel ? 1 : -1} saat={q.i * 7 + 3} unten={unten} />)}
        {grenzen.map((q) => <g key={q.i}>{wrap(q.x, q.spiegel, kaiecke(hafenende(halte, q.i), q.x, q.land !== 'strand'))}</g>)}
        {kais.map((k, i) => <Kai key={i} x0={k.x0} x1={k.x1} von={von} bis={bis} links={k.l} rechts={k.r} mitten={halte.map((h) => h.x)} />)}
      </g>
    )
  return (
    <g>
      {halte.map((h, i) => {
        const nach = halte[i + 1]
        if (h.ufer !== 'kai') return null
        const m = nach?.ufer === 'kai' && !h.weite ? (h.x + nach.x) / 2 : null
        return (
          <g key={`w${i}`}>
            {nah(h.x, 300) && !h.weite && [[-206, 47], [-194, 53], [236, 40], [246, 46], [254, 41]].map(([d, y], k) => <g key={d} transform={`translate(${h.x + d} ${y})`}><Moewe x={0} y={0} v={k % 2 ? 1 : -1} schwimmt /><Fl d="M-6 -0.200q5.500 -0.900 11 0q-2.500 1.700 -5.500 1.700t-5.500 -1.700z" f={MEER.grund} /><Li d="M-6.500 -0.200q5.500 1.300 11.500 0" f={N.weiss} b={0.6} /></g>)}
            {m !== null && nah(m, 200) && <g data-ding transform={`translate(${m} 42)`}><Kutter f={[P.petrol.grund, P.rot.grund, P.blau.grund][i % 3]} art={i} /></g>}
          </g>
        )
      })}
      {halte.map((h, i) => h.x + (h.weite?.[1] ?? 300) > von && h.x + (h.weite?.[0] ?? -300) < bis && h.motiv && <g key={i} data-ding>{h.motiv(h.x, von, bis)}</g>)}
      {grenzen.map((q) => <g key={q.i}>{wrap(q.x, q.spiegel, <Hafenecke g={q.x} art={ecke(q.i)} gras={q.land !== 'strand'} mangroven={mitMangroven(q.i)} bis={halte.flatMap((h) => (h.weite && h.x > q.x ? [h.x + h.weite[0] + 48] : []))[0]} />)}</g>)}
    </g>
  )
}
export { BLECH }
