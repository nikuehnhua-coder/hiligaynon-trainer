// Fels und fließendes Wasser, einheitlich für alle Stationen (Regeln: STIL.md, Abschnitt 14).
// Ein Felsen besteht aus kantigen Blöcken: helle Oberseite, Vorderseite mit Schichtabsätzen und Spalten, rechts Licht,
// links Schatten. Nasser Fels ist dunkler und kühler. Moos liegt auf Oberseiten und hängt über die Kante, Farne wachsen aus
// Spalten, Bäume halten sich mit Wurzeln fest. Wasser läuft in Strängen, bricht an jeder Kante um und endet in Schaum.
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { blattAuf, Fl, Li, reihe, stufen, z, zufall, type Stufen } from '../bauten/teile'
import { MEER } from './boote'
import { rausch } from './kontur'
import { Busch as Buschbild, graeser, GRAS, LAUB, LAUB_KUEHL, LAUB_WARM, STAMM } from './natur'

export const FELS_HELL = stufen(mische(N.betonS, P.creme.schatten, 0.5))
export const FELS_TROCKEN = stufen(mische(mische(N.betonS, N.asphalt, 0.4), P.creme.schatten, 0.35))
export const FELS_NASS = stufen(mische(mische(N.asphalt, P.petrol.schatten, 0.42), P.creme.schatten, 0.16))
const MOOS = LAUB_WARM
const Busch = ({ x, y, ...p }: { x: number; y: number; b: number; h: number; saat: number; s?: Stufen }) => <g transform={`translate(${z(x)} ${z(y)})`}><Buschbild {...p} /></g>
const WASSER = stufen(mische(MEER.licht, N.glas, 0.55))
type P2 = [number, number]
type P3 = [number, number, number]
/** geschlossene weiche Kurve durch die Kantenmitten */
const rund = (p: P2[]) => { const m = (i: number) => { const [a, b] = [p[i % p.length], p[(i + 1) % p.length]]; return `${z((a[0] + b[0]) / 2)} ${z((a[1] + b[1]) / 2)}` }; return `M${m(p.length - 1)}` + p.map((q, i) => `Q${z(q[0])} ${z(q[1])} ${m(i)}`).join('') + 'z' }
const zug = (p: P2[]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${z(x)} ${z(y)}`).join('')

interface BlockProps { x?: number; y?: number; b: number; h: number; saat: number; s?: Stufen; /** Moos auf der Oberseite 0–1 */ moos?: number; /** ohne Oberseite, z. B. wenn ein anderer Block daraufliegt */ flach?: boolean }
/** Ein Felsblock; Fuß bei y, Mitte bei x */
export function Felsblock({ x = 0, y = 0, b, h, saat, s = FELS_TROCKEN, moos = 0.6, flach }: BlockProps) {
  const q = (k: number) => zufall(saat * 1.7 + k * 3.31)
  const [L, R] = [-b / 2, b / 2]
  const t = flach ? 1.2 : Math.min(h * 0.32, b * (0.1 + 0.07 * q(1)) + 1.5)
  const n = Math.max(2, Math.round(b / 17))
  const ab = b * 0.12
  // Vorderkante der Oberseite, leicht gestuft
  const kante: P2[] = reihe(n + 1, (i) => [L + ab * (0.5 + q(2)) + (i / n) * (b - ab * (1 + q(2) * 0.5 + q(3) * 0.5)) + (i && i < n ? (q(i + 20) - 0.5) * 6 : 0), -h + t + (q(i + 30) - 0.5) * Math.min(6, h * 0.12)])
  const [o0, o1] = [kante[0], kante[n]]
  const m = Math.max(2, Math.round(h / 17))
  const seite = (v: 1 | -1): P2[] => reihe(m, (i) => { const u = i / m; const ziel = v < 0 ? o0 : o1; const fuss = v < 0 ? L : R; return [fuss + (ziel[0] - fuss) * u * u + v * (q(i * 3 + (v > 0 ? 50 : 70)) - 0.35) * Math.min(5, b * 0.07) * (i ? 1 : 0), u * ziel[1]] })
  const [li, re] = [seite(-1), seite(1)]
  const front = [...li, ...kante, ...[...re].reverse()]
  // Grate zwischen Schattenseite, Vorderseite und Lichtseite
  const grat = (u: number, k: number): P2[] => { const i = Math.min(n, Math.max(0, Math.round(u * n))); const o = kante[i]; const ux = L + u * b; return [o, [o[0] + (ux - o[0]) * 0.3 + (q(k) - 0.5) * 7, o[1] * 0.66], [o[0] + (ux - o[0]) * 0.7 + (q(k + 1) - 0.5) * 7, o[1] * 0.32], [ux, 0]] }
  const gl = grat(0.24 + q(4) * 0.12, 90)
  const gr = grat(0.72 + q(5) * 0.1, 94)
  const schicht = reihe(Math.max(1, Math.round(h / 20)), (i): [number, number, number] => { const yy = (-h + t) * ((i + 0.6 + (q(i + 100) - 0.5) * 0.5) / Math.max(1.2, Math.round(h / 20) + 0.3)); const xa = L + b * (0.08 + q(i + 110) * 0.34); return [xa, yy, b * (0.24 + q(i + 120) * 0.34)] })
  const oberseite: P2[] = [...kante, [o1[0] - b * 0.06, o1[1] - t * 0.7], ...[...reihe(n - 1, (i): P2 => [kante[i + 1][0] + 2, kante[i + 1][1] - t * (0.8 + q(i + 40) * 0.35)])].reverse(), [o0[0] + b * 0.07, o0[1] - t * 0.6]]
  return (
    <g transform={x || y ? `translate(${z(x)} ${z(y)})` : undefined}>
      <Fl d={zug(front) + 'z'} f={s.grund} />
      <Fl d={zug([...li, o0, ...gl]) + 'z'} f={s.schatten} />
      <Fl d={zug([...gr, ...re, o1]) + 'z'} f={s.licht} />
      {/* kleinere Flächen auf der Vorderseite: mal heller, mal dunkler */}
      {b > 22 && ([0, 1] as const).map((k) => <Fl key={k} d={reihe(Math.max(2, Math.round((b * h) / 1500)), (i) => { const [a, c, w] = [L + b * (0.3 + q(i * 5 + k * 31 + 200) * 0.36), (-h + t) * (0.14 + q(i * 5 + k * 31 + 201) * 0.66), b * (0.07 + q(i + k * 9 + 220) * 0.09)]; const g = Math.min(h * 0.24, w * 2.6); return `M${z(a)} ${z(c)}l${z(w)} ${z(-g * 0.2)}l${z(w * 0.3)} ${z(g * 0.55)}l${z(-w * 0.5)} ${z(g * 0.5)}l${z(-w * 0.9)} ${z(-g * 0.35)}z` }).join('')} f={k ? s.licht : s.schatten} o={k ? 0.75 : 0.5} />)}
      {!flach && <><Fl d={zug(oberseite) + 'z'} f={s.licht} /><Fl d={zug([...kante, ...[...kante].reverse().map(([a, c]): P2 => [a - 1, c - Math.min(1.6, t * 0.3)])]) + 'z'} f={s.kante} /></>}
      {/* Schichtabsätze: helle Leiste, darunter Schatten */}
      <Fl d={schicht.map(([a, c, w], i) => `M${z(a)} ${z(c)}l${z(w * 0.4)} ${z(-1.4 + q(i + 130) * 1.6)}l${z(w * 0.6)} 1.2l-2 2.200l${z(-w * 0.5)} -0.600l${z(-w * 0.42)} 1.300z`).join('')} f={s.tief} />
      <Fl d={schicht.map(([a, c, w], i) => `M${z(a + 1)} ${z(c - 1.6)}l${z(w * 0.4)} ${z(-1.4 + q(i + 130) * 1.6)}l${z(w * 0.58)} 1.200l-1 1.300l${z(-w * 0.56)} -1z`).join('')} f={s.kante} o={0.75} />
      {/* Spalten */}
      <Li d={reihe(Math.max(1, Math.round(b / 26)), (i) => { const a = kante[Math.min(n - 1, 1 + Math.floor(q(i + 140) * (n - 1)))]; const g = (h - t) * (0.3 + q(i + 150) * 0.4); return `M${z(a[0])} ${z(a[1])}l${z((q(i + 160) - 0.5) * 6)} ${z(g * 0.35)}l${z((q(i + 161) - 0.4) * 6)} ${z(g * 0.3)}l${z((q(i + 162) - 0.5) * 5)} ${z(g * 0.35)}` }).join('')} f={s.tief} b={1} />
      {moos > 0 && <Moos p={kante} saat={saat} menge={moos} t={t} />}
    </g>
  )
}
/** Moos auf der Oberseite: Polster entlang der Kante, einzelne Zungen hängen herab */
function Moos({ p, saat, menge, t }: { p: P2[]; saat: number; menge: number; t: number }) {
  const [a, e] = [p[0][0], p[p.length - 1][0]]
  const y = (x: number) => { const i = Math.max(1, p.findIndex((q) => q[0] >= x)); const [l, r] = [p[i - 1], p[i]]; return l[1] + ((r[1] - l[1]) * (x - l[0])) / Math.max(0.1, r[0] - l[0]) }
  const n = Math.max(3, Math.round((e - a) / 3.4))
  const da = (x: number) => Math.max(0, rausch(x, 15, saat) - (1 - menge) * 0.9)
  const pkt = reihe(n + 1, (i) => a + ((e - a) * i) / n)
  const flaeche = (k: number, ob: number) => { let [aus, lauf]: [string, number[]] = ['', []]; const zu = () => { if (lauf.length > 1) aus += zug([...lauf.map((x): P2 => [x, y(x) - ob - da(x) * t * 0.6]), ...[...lauf].reverse().map((x, i): P2 => [x + 0.6, y(x) + (0.8 + da(x) * (i % 2 ? 11 : 5) * (0.5 + zufall(saat + x)) ) * k])]) + 'z'; lauf = [] }; for (const x of pkt) { if (da(x) > 0.02) lauf.push(x); else zu() } zu(); return aus }
  return <><Fl d={flaeche(1, 0.8)} f={MOOS.schatten} /><Fl d={flaeche(0.45, 1.2)} f={MOOS.grund} /><Fl d={pkt.filter((x, i) => da(x) > 0.14 && i % 2).map((x) => `M${z(x - 2.4)} ${z(y(x) - 1.2)}q2.600 -2.400 5.400 -0.400q-2 1.500 -5.400 0.400z`).join('')} f={MOOS.licht} /></>
}

/** Farnwedel aus einer Spalte: gebogene Rippen mit Fiedern; v = Neigung (−1 links, 1 rechts, 0 rundum) */
export function Farn({ x = 0, y = 0, g = 1, saat = 1, v = 0 }: { x?: number; y?: number; g?: number; saat?: number; v?: number }) {
  const wedel = (k: number, n: number) => {
    const w = (n === 1 ? 0 : (k / (n - 1) - 0.5) * 2) * 0.95 + v * 0.55 + (zufall(saat + k) - 0.5) * 0.3
    const l = 11 + zufall(saat * 3 + k) * 6
    const pkt = (t: number): P2 => [Math.sin(w) * l * t, -Math.cos(w) * l * t * 0.85 + l * 0.62 * t * t * (0.5 + Math.abs(w))]
    return reihe(6, (i) => { const t = 0.2 + i * 0.15; const [a, c] = pkt(t); const [d, e] = pkt(t + 0.05); const r = Math.atan2(e - c, d - a) * 57.3; const f = 4.6 * Math.sin(Math.PI * (0.25 + t * 0.7)); return blattAuf(a, c, r + 62, f, 1.5) + blattAuf(a, c, r - 62, f, 1.5) }).join('') + (() => { const [a, c] = pkt(1); const [d, e] = pkt(0.9); return blattAuf(d, e, Math.atan2(c - e, a - d) * 57.3, 3, 1.4) })()
  }
  return <g transform={`translate(${z(x)} ${z(y)}) scale(${g})`}><Fl d={reihe(3, (i) => wedel(i * 2, 5)).join('')} f={LAUB_KUEHL.schatten} /><Fl d={reihe(2, (i) => wedel(i * 2 + 1, 5)).join('')} f={LAUB.licht} /></g>
}
/** Wurzelfuß eines Baums auf Fels: Erdpolster und Wurzeln, die über die Kante greifen; Stammfuß bei (0, 0) */
export function Wurzeln({ b = 34, h = 26, saat = 1 }: { b?: number; h?: number; saat?: number }) {
  // jede Wurzel ist eine Fläche, die nach unten dünn ausläuft und den Unebenheiten des Felsens folgt
  const l = reihe(5, (i) => { const u = i / 4 - 0.5; const q = zufall(saat + i * 2.7); return { x: u * 4.6, d: u * b * (0.72 + q * 0.5), h: h * (0.35 + 0.65 * zufall(saat * 3 + i * 1.3)), s: q, r: 1.9 - Math.abs(u) * 1.1 } })
  const wurzel = (r: (typeof l)[number], von: number, bis: number) => {
    const n = 7
    const p = reihe(n + 1, (k): P3 => { const t = k / n; return [r.x + (r.d - r.x) * Math.min(1, t * 1.9) + (zufall(saat + r.s * 40 + k) - 0.5) * 3 * t, -3.500 + (t < 0.4 ? t * t * 16 : 2.560 + (t - 0.4) * 1.67 * r.h), r.r * (1 - t * 0.88)] })
    return zug([...p.map(([x, y, w]): P2 => [x + w * von, y]), ...[...p].reverse().map(([x, y, w]): P2 => [x + w * bis, y])]) + 'z'
  }
  const e = b * 0.36
  return (
    <g>
      <Fl d={`M${z(-e)} 2.500q${z(e * 0.4)} -4.500 ${z(e)} -4.700t${z(e)} 4.400q${z(-e * 0.5)} 2.400 ${z(-e)} 1.700t${z(-e)} -1.400z`} f={mische(P.holz.schatten, LAUB.tief, 0.45)} />
      <Fl d={l.map((r) => wurzel(r, -1, 1)).join('')} f={STAMM.tief} /><Fl d={l.map((r) => wurzel(r, -0.3, 1)).join('')} f={STAMM.grund} /><Fl d={l.map((r) => wurzel(r, 0.45, 1)).join('')} f={STAMM.licht} />
      <Fl d={graeser(-e, e, 2, 5, saat, 0.6)} f={LAUB.schatten} /><Fl d={graeser(-e * 0.9, e, 2.500, 4, saat + 4, 0.45)} f={LAUB.licht} />
    </g>
  )
}
/** Jemand steht im Wasser: Fußpunkt `tief` unter der Wasserlinie y wird abgeschnitten, darum ein Schaumring */
export const ImWasser = ({ x, y, tief = 11, id, children }: { x: number; y: number; tief?: number; id: string; children: ReactNode }) => (
  <g transform={`translate(${z(x)} ${z(y)})`}>
    <clipPath id={id}><path d="M-30 -60h60V0.500h-60z" /></clipPath>
    <Fl d="M-13 1.500q6 -3 13 -2.500t14 2.500q-7 3 -14 2.600t-13 -2.600z" f={WASSER.licht} />
    <g clipPath={`url(#${id})`}><g transform={`translate(0 ${tief})`}>{children}</g></g>
    <Fl d="M-9 0.700q4 -1.800 8.500 -0.600t9.500 0.200q-3 2.200 -9 2t-9 -1.600z" f={N.weiss} o={0.9} />
  </g>
)

/** Ein Wasserstrang: Stützpunkte [x, y, halbe Breite] von oben nach unten */
export type Strang = P3[]
const auf = (p: Strang, t: number): P3 => { const y0 = p[0][1]; const y = y0 + (p[p.length - 1][1] - y0) * t; const i = Math.max(1, p.findIndex((q) => q[1] >= y - 0.001)); const [a, b] = [p[i - 1], p[i]]; const u = (y - a[1]) / Math.max(0.1, b[1] - a[1]); return [a[0] + (b[0] - a[0]) * u, y, a[2] + (b[2] - a[2]) * u] }
export function Wasserstrang({ p, saat = 1 }: { p: Strang; saat?: number }) {
  const h = p[p.length - 1][1] - p[0][1]
  const n = Math.max(4, Math.round(h / 5))
  const w = (u: number, k: number, r: number): P2[] => reihe(n + 1, (i) => { const [x, y, b] = auf(p, i / n); return [x + b * u + (zufall(saat + i * 1.7 + k) - 0.5) * r * (i ? 1 : 0.3), y] })
  const band = (u0: number, u1: number, r: number, k: number) => zug([...w(u0, k, r), ...w(u1, k + 40, r).reverse()]) + 'z'
  const [ox, oy, ob] = p[0]
  return (
    <g>
      <Fl d={band(-1.12, 1.12, 2.4, 1)} f={WASSER.schatten} /><Fl d={band(-0.86, 1, 1.8, 7)} f={WASSER.grund} /><Fl d={band(-0.2, 0.86, 2.2, 13)} f={WASSER.licht} />
      <Fl d={band(0.2, 0.62, 2, 19)} f={N.weiss} o={0.8} />{ob > 5 && <Fl d={band(-0.66, -0.42, 1.4, 29)} f={N.weiss} o={0.7} />}
      {/* Kante, an der das Wasser umbricht */}
      <Fl d={`M${z(ox - ob * 1.15)} ${z(oy + 1.6)}q${z(ob * 0.5)} -3.400 ${z(ob * 1.15)} -2.600t${z(ob * 1.15)} 2.200q${z(-ob * 0.4)} 2 ${z(-ob * 0.9)} 1.200t${z(-ob * 1.4)} -0.800z`} f={N.weiss} />
    </g>
  )
}
/** Fließende Strähnen eines Strangs: eigene Ebene, die sich bewegt (Klasse `fliesst`) */
export const Stroemung = ({ straenge, saat = 1 }: { straenge: Strang[]; saat?: number }) => (
  <g className="fliesst">
    {[0, 1, 2].map((k) => (
      <path key={k} d={straenge.map((p, j) => reihe(Math.max(1, Math.round(p[p.length - 1][2] / 2.6)), (i) => { if ((i + j) % 3 !== k) return ''; const u = -0.8 + 1.6 * zufall(saat + j * 7 + i * 3.3); return reihe(5, (m) => { const [x, y, b] = auf(p, m / 4); return `${m ? 'L' : 'M'}${z(x + b * u)} ${z(y)}` }).join('') }).join('')).join('')} fill="none" stroke={k === 1 ? WASSER.kante : N.weiss} strokeWidth={[1.5, 1.1, 0.9][k]} strokeLinecap="round" strokeDasharray={['9 13', '5 11', '14 14'][k]} />
    ))}
  </g>
)
/** Schaum am Fuß eines Falls: Ballen in drei Tönen, davor feine Spritzer */
export const Gischt = ({ x, y, b, saat = 1, h = 7 }: { x: number; y: number; b: number; saat?: number; h?: number }) => {
  const ball = (n: number, k: number, r: number, dy: number) => reihe(n, (i) => { const u = (i + 0.5) / n; const rr = r * (0.6 + zufall(saat + i * 2.1 + k) * 0.8) * (1 - Math.abs(u - 0.5) * 0.9); return `M${z(x - b / 2 + u * b - rr)} ${z(y + dy)}a${z(rr)} ${z(rr * 0.85)} 0 0 1 ${z(rr * 2)} 0q${z(-rr)} ${z(rr * 0.7)} ${z(-rr * 2)} 0z` }).join('')
  const n = Math.max(3, Math.round(b / 7))
  return <g><Fl d={ball(n + 1, 3, h * 1.1, 0.6)} f={WASSER.licht} /><Fl d={ball(n, 9, h * 0.86, 1)} f={N.weiss} /><Fl d={reihe(n + 2, (i) => { const [a, c] = [x + (zufall(saat + i * 5) - 0.5) * b * 1.2, y - h * (0.7 + zufall(saat + i * 3) * 1.5)]; const r = 0.5 + zufall(i + saat) * 0.8; return `M${z(a - r)} ${z(c)}a${z(r)} ${z(r)} 0 1 0 ${z(2 * r)} 0a${z(r)} ${z(r)} 0 1 0 ${z(-2 * r)} 0z` }).join('')} f={N.weiss} o={0.9} /></g>
}
/** Sprühnebel: weiche, halbdurchsichtige Schwaden */
export const Spruehnebel = ({ x, y, b, saat = 1 }: { x: number; y: number; b: number; saat?: number }) => (
  <g fill={N.weiss}>{[0, 1, 2].map((k) => <path key={k} opacity="0.16" d={reihe(3, (i) => { const [a, c, r] = [x + (i - 1) * b * 0.3 + (zufall(saat + i + k * 4) - 0.5) * b * 0.2, y - k * 4 - zufall(saat * 2 + i + k) * 7, b * (0.24 - k * 0.04)]; return `M${z(a - r)} ${z(c)}a${z(r)} ${z(r * 0.56)} 0 1 0 ${z(2 * r)} 0a${z(r)} ${z(r * 0.56)} 0 1 0 ${z(-2 * r)} 0z` }).join('')} />)}</g>
)
/** Naturbecken: Umriss als Funktion der Tiefenlage (0 = hinten, 1 = vorn) → [links, rechts]; vom flachen Rand zur dunklen Mitte */
export function Becken({ x, y0, y1, l, r, saat = 1, kinder }: { x: number; y0: number; y1: number; l: number; r: number; saat?: number; kinder?: ReactNode }) {
  const form = (k: number) => { const n = 26; return rund(reihe(n, (i): P2 => { const w = (i / n) * 6.283; const q = 1 - k * 0.17 - (rausch(i * 9, 22, saat) - 0.5) * 0.2; const c = Math.cos(w); return [x + (c < 0 ? c * l : c * r) * q, (y0 + y1) / 2 + ((Math.sin(w) * (y1 - y0)) / 2) * q] })) }
  const glanz = (n: number, k: number) => reihe(n, (i) => { const [a, c] = [x - l * 0.66 + zufall(saat + i * 3 + k) * (l + r) * 0.66, y0 + (y1 - y0) * (0.3 + zufall(saat + i * 7 + k) * 0.56)]; const w = 6 + zufall(i + k) * 11; return `M${z(a)} ${z(c)}q${z(w / 2)} -1.300 ${z(w)} 0q${z(-w / 2)} 0.900 ${z(-w)} 0z` }).join('')
  return <g><Fl d={form(-0.3)} f={FELS_NASS.schatten} /><Fl d={form(0)} f={WASSER.licht} /><Fl d={form(0.7)} f={WASSER.grund} /><Fl d={form(1.6)} f={WASSER.schatten} /><Fl d={form(2.7)} f={mische(WASSER.tief, MEER.grund, 0.5)} o={0.75} /><Fl d={glanz(9, 1)} f={WASSER.kante} o={0.8} /><Fl d={glanz(6, 5)} f={N.weiss} o={0.8} />{kinder}</g>
}
/** Bach als Band mit Ufersteinen: Mittellinie [x, y, halbe Breite] von hinten nach vorn */
export function Bach({ p, saat = 1 }: { p: Strang; saat?: number }) {
  const n = 14
  const w = (u: number, r = 1.4): P2[] => reihe(n + 1, (i) => { const [x, y, b] = auf(p, i / n); return [x + b * u + (zufall(saat + i + u * 9) - 0.5) * r, y] })
  const band = (a: number, b: number) => zug([...w(a), ...w(b).reverse()]) + 'z'
  return (
    <g>
      <Fl d={band(-1.3, 1.3)} f={mische(P.holz.schatten, GRAS.tief, 0.4)} /><Fl d={band(-1.04, 1.04)} f={WASSER.licht} /><Fl d={band(-0.76, 0.84)} f={WASSER.grund} /><Fl d={band(-0.4, 0.44)} f={WASSER.schatten} />
      <Fl d={reihe(9, (i) => { const [x, y, b] = auf(p, 0.08 + i * 0.1); const u = (zufall(saat + i * 3) - 0.5) * 1.1; return `M${z(x + b * u - 4)} ${z(y)}q4 -1.200 8 0q-4 0.900 -8 0z` }).join('')} f={N.weiss} o={0.85} />
      {reihe(10, (i) => { const [x, y, b] = auf(p, 0.04 + i * 0.1); const v = i % 2 ? 1 : -1; return <Felsblock key={i} x={x + v * b * 1.18} y={y + 2.5} b={7 + zufall(saat + i) * 6} h={4 + zufall(saat + i * 2) * 3.5} saat={saat + i} moos={i % 3 ? 0 : 0.7} s={i % 2 ? FELS_NASS : FELS_TROCKEN} /> })}
    </g>
  )
}
export { WASSER }

/** Felsinsel im Wasser: gestapelte Blöcke, nasser dunkler Fuß, Bewuchs auf den Absätzen, Schaum ringsum; Wasserlinie y = 0 */
export function Felsinsel({ b, h, saat, hoehle }: { b: number; h: number; saat: number; hoehle?: boolean }) {
  const q = (k: number) => zufall(saat * 2.1 + k * 3.7)
  const v = q(1) > 0.5 ? 1 : -1
  return (
    <g>
      <Felsblock x={v * b * 0.02} y={-h * 0.3} b={b * 0.5} h={h * 0.7} saat={saat} s={FELS_HELL} moos={0.75} />
      <Busch x={v * b * 0.04} y={-h * 0.9} b={b * 0.36} h={h * 0.24} saat={saat} /><Fl d={graeser(-b * 0.16, b * 0.2, -h * 0.92, h * 0.12, saat, 0.8)} f={GRAS.licht} />
      <Felsblock x={v * b * 0.24} y={-h * 0.06} b={b * 0.46} h={h * 0.56} saat={saat + 4} s={FELS_HELL} moos={0.6} />
      <Felsblock x={-v * b * 0.23} y={-h * 0.04} b={b * 0.44} h={h * 0.44} saat={saat + 9} s={FELS_HELL} moos={0.7} />
      <Farn x={-v * b * 0.2} y={-h * 0.44} g={h / 52} saat={saat} v={-v * 0.4} /><Busch x={v * b * 0.3} y={-h * 0.52} b={b * 0.24} h={h * 0.16} saat={saat + 3} s={LAUB_WARM} />
      {/* nasser Fuß: dunkler, mit Algenrand */}
      <Felsblock x={-b * 0.27} y={1} b={b * 0.42} h={h * 0.2} saat={saat + 13} s={FELS_NASS} moos={0.25} /><Felsblock x={b * 0.1} y={2} b={b * 0.5} h={h * 0.17} saat={saat + 17} s={FELS_NASS} moos={0.2} /><Felsblock x={b * 0.38} y={1} b={b * 0.28} h={h * 0.2} saat={saat + 21} s={FELS_NASS} moos={0.25} />
      {hoehle && <><Fl d={`M${z(-b * 0.12)} 1v${z(-h * 0.2)}q${z(b * 0.02)} ${z(-h * 0.17)} ${z(b * 0.1)} ${z(-h * 0.18)}q${z(b * 0.1)} 0 ${z(b * 0.13)} ${z(h * 0.16)}v${z(h * 0.22)}z`} f={FELS_NASS.tief} /><Fl d={`M${z(-b * 0.07)} 1v${z(-h * 0.17)}q${z(b * 0.02)} ${z(-h * 0.13)} ${z(b * 0.06)} ${z(-h * 0.13)}q${z(b * 0.07)} 0 ${z(b * 0.09)} ${z(h * 0.12)}v${z(h * 0.18)}z`} f={MEER.dunkel} /></>}
      <Fl d={reihe(9, (i) => { const x = -b * 0.52 + (i * b * 1.04) / 8.5; const w = b * 0.1 + q(i + 40) * b * 0.06; return `M${z(x - w * 0.3)} ${z(1.6 + q(i + 50))}q${z(w * 0.3)} ${z(-2.6 - q(i + 60) * 2)} ${z(w * 0.7)} -0.800t${z(w * 0.6)} 0.900q${z(-w * 0.5)} 2 ${z(-w * 1.3)} -0.100z` }).join('')} f={N.weiss} />
      <Fl d={`M${z(-b * 0.58)} 3.600q${z(b * 0.3)} -2.400 ${z(b * 0.6)} -0.600t${z(b * 0.58)} 0.400q${z(-b * 0.3)} 2.800 ${z(-b * 0.62)} 2t${z(-b * 0.56)} -1.800z`} f={WASSER.licht} o={0.6} />
    </g>
  )
}

/** Kletterpflanze an einer Mauer: Triebe vom Boden aus, Blätter dicht an beiden Seiten, unten kräftiger */
export function Ranke({ wege, saat = 1, g = 1 }: { wege: P2[][]; saat?: number; g?: number }) {
  const punkte = wege.flatMap((w, k) => { const p: { x: number; y: number; r: number; i: number }[] = []; for (let i = 1; i < w.length; i++) { const [a, b] = [w[i - 1], w[i]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const n = Math.max(1, Math.round(l / 3.2)); const r = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI; for (let j = 0; j < n; j++) p.push({ x: a[0] + ((b[0] - a[0]) * j) / n, y: a[1] + ((b[1] - a[1]) * j) / n, r, i: k * 100 + i * 20 + j }) } return p })
  const blaetter = (k: number, l: number) => punkte.filter((q) => zufall(saat + q.i * 1.3 + k) > 0.2).map((q) => { const v = zufall(saat + q.i * 2.7 + k * 5) > 0.5 ? 1 : -1; return blattAuf(q.x + v, q.y, q.r + v * (38 + zufall(q.i + k * 9) * 44), g * l * (0.7 + zufall(q.i * 3 + k) * 0.6), g * 2.6) }).join('')
  return <g><Fl d={blaetter(1, 9)} f={LAUB.tief} o={0.55} /><Li d={wege.map(zug).join('')} f={STAMM.grund} b={1.3} rund /><Fl d={blaetter(3, 8)} f={LAUB.schatten} /><Fl d={blaetter(7, 7)} f={LAUB.grund} /><Fl d={blaetter(11, 5)} f={LAUB_WARM.licht} /></g>
}
