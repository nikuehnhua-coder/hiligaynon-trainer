// Inseln auf dem Horizont: stehen im Wasser (Uferlinie, Spiegelung), natürlich geformt aus mehreren weichen Rücken. Mit `land`
// derselbe Aufbau als bewachsener Hang hinter einem Wahrzeichen: Dann laufen die Füße ohne Ufer in die Wiese aus.
// y = 0 ist die Wasserlinie. Licht von rechts oben, Schluchten und Rücken laufen vom Grat nach unten auseinander.
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { Fl, reihe, stufen, z, zufall, type Stufen } from '../bauten/teile'
import { MEER } from './boote'
import { DUNST } from './ferne'
import { kontur, rausch, rausch2 } from './kontur'
import { GRAS, LAUB, LAUB_KUEHL } from './natur'
import { zug } from './raster'

const dunst = (f: string, k: number) => mische(f, DUNST, k)
const ton = (s: Stufen, k: number): Stufen => stufen(dunst(s.grund, k))
export interface Inselplan {
  /** Rücken: Mitte, halbe Breite, Höhe */
  ruecken: [x: number, b: number, h: number][]
  /** 0 = nah und satt, 1 = im Dunst verschwunden */
  fern?: number
  /** Felswände: Mitte x, Höhe über dem Wasser, Breite, Höhe */
  fels?: [number, number, number, number][]
  saat?: number
  /** heller Strand am Fuß, von–bis */
  strand?: [number, number]
  children?: ReactNode
  /** steht auf dem Land: 'wald' oder 'weide' */
  land?: 'wald' | 'weide'
}
/** Höhe des Grats: weiche Rücken gehen ineinander über, darauf feine Unruhe */
export const gratlinie = (ruecken: [x: number, b: number, h: number][], saat = 1, unruhe = 1) => {
  const [l, r] = [Math.min(...ruecken.map((q) => q[0] - q[1])), Math.max(...ruecken.map((q) => q[0] + q[1]))]
  const hoch = Math.max(...ruecken.map((q) => q[2]))
  const glocke = (d: number) => (d >= 1 ? 0 : (1 - d * d) ** 1.45)
  return (x: number) => {
    const s = ruecken.reduce((n, [m, b, h]) => n + (h * glocke(Math.abs(x - m) / b)) ** 2.2, 0) ** (1 / 2.2)
    const rand = Math.min(1, Math.min(x - l, r - x) / 7)
    return Math.max(0, rand) * (s * (0.94 + rausch(x, 13, saat) * 0.1 * unruhe) + rausch(x, 5, saat + 3) * Math.min(1.8, hoch * 0.05) * unruhe + 1.4)
  }
}
export function Insel({ ruecken, fern = 0.2, fels = [], saat = 1, strand, land, children }: Inselplan) {
  const [l, r] = [Math.min(...ruecken.map((q) => q[0] - q[1])), Math.max(...ruecken.map((q) => q[0] + q[1]))]
  const hoch = Math.max(...ruecken.map((q) => q[2]))
  const nah = fern < 0.4
  const weide = land === 'weide'
  const glocke = (d: number) => (d >= 1 ? 0 : (1 - d * d) ** 1.45)
  const hoehe = gratlinie(ruecken, saat, weide ? 0.35 : 1)
  const [w, k] = weide ? [ton(stufen(mische(GRAS.grund, LAUB.licht, 0.35)), fern), ton(stufen(mische(GRAS.grund, LAUB.grund, 0.5)), fern)] : [ton(LAUB, fern), ton(LAUB_KUEHL, fern * 1.05)]
  const f = stufen(dunst(mische(mische(mische(N.betonS, N.asphalt, 0.42), P.ocker.schatten, 0.2), LAUB.grund, 0.3), fern))
  // breite Hänge an Land gröber abtasten: Dort zählen große, ruhige Formen
  const grob = land ? 1.7 : 1
  const schritt = nah ? 2 : 3
  const flaeche = (o: (x: number) => number) => zug(l, r, (x) => -Math.max(0, o(x)), schritt, 'M') + 'z'
  // Licht: Neigung des Hangs, von Schluchten zerfurcht, die sich nach unten auffächern
  const licht = (x: number, y: number) => {
    const h = hoehe(x)
    const t = Math.min(1, Math.max(0, -y / Math.max(4, h)))
    const [m] = ruecken.reduce((a, q) => (q[2] * glocke(Math.abs(x - q[0]) / q[1]) > a[2] * glocke(Math.abs(x - a[0]) / a[1]) ? q : a))
    const faecher = m + (x - m) / (0.5 + 0.8 * (1 - t))
    const neig = (hoehe(x - 5) - hoehe(x + 5)) / 10
    return neig * (weide ? 0.6 : 0.34) + (rausch(faecher, weide ? 40 : 11, saat + 5) - 0.5) * (weide ? 0.7 : 1.05) + (rausch2(x, y, 9, 7, saat) - 0.5) * 0.5
  }
  const drin = (x: number, y: number) => Math.min(1, (hoehe(x) + y - 0.4) * 0.6, (-y + 0.6) * 0.8)
  const zone = (schwelle: number, v: 1 | -1) => kontur((x, y) => Math.min(v * licht(x, y) - schwelle, drin(x, y)), 0, l, r, -hoch * 1.12 - 3, 1, (nah ? 2.6 : 4) * grob, (nah ? 2.4 : 3.4) * grob)
  const kronen = (n: number, s: number) => reihe(n, (i) => {
    const x = l + 5 + zufall(s + i * 1.37) * (r - l - 10)
    const h = hoehe(x)
    const y = zufall(s * 2 + i * 2.11) ** 1.3 * (h - 2)
    const g = 1.1 + (1 - y / hoch) * 1.1
    return h < 4 ? '' : `M${z(x - g)} ${z(-y)}a${z(g)} ${z(g * 0.85)} 0 0 1 ${z(2 * g)} 0q${z(-g)} ${z(g * 0.5)} ${z(-2 * g)} 0z`
  }).join('')
  const flaechen = weide ? 0 : Math.round((r - l) * hoch * 0.013)
  return (
    <g>
      {/* Spiegelung */}
      {!land && <Fl d={reihe(Math.max(4, Math.round(hoch / 7)), (i) => { const t = i / Math.max(4, hoch / 7); const [m, b] = [(l + r) / 2 + (zufall(i + saat) - 0.5) * 8, ((r - l) / 2) * (0.98 - t * 0.7) * (0.85 + zufall(i * 2 + saat) * 0.2)]; return `M${z(m - b)} ${z(0.4 + i * 1.5)}H${z(m + b)}l${z(-b * 0.05)} ${z(0.8 + t * 0.4)}H${z(m - b * 0.93)}z` }).join('')} f={mische(k.schatten, MEER.schatten, 0.5)} o={0.42 - fern * 0.3} />}
      <Fl d={flaeche(hoehe)} f={w.grund} />
      <Fl d={zone(0.16, -1)} f={mische(w.grund, k.schatten, 0.72)} />
      {nah && <Fl d={zone(0.46, -1)} f={k.schatten} />}
      <Fl d={zone(0.2, 1)} f={w.licht} />
      {nah && <><Fl d={zone(0.52, 1)} f={mische(w.licht, w.kante, 0.6)} /><Fl d={kronen(flaechen, saat + 11)} f={k.schatten} o={0.55} /><Fl d={kronen(Math.round(flaechen * 0.7), saat + 31)} f={w.kante} o={0.5} /></>}
      {/* Fels: aus dem Wald ragende Wand, senkrecht zerklüftet, mit verlaufendem Rand */}
      {fels.map(([x, y, b, h], i) => {
        const feld = (a: number, c: number) => Math.min(1 - Math.hypot((a - x) / b, ((c + y) / h) * 1.1) * 0.9 + (rausch2(a, c, 2.6, 11, i + saat) - 0.5) * 1.5, drin(a, c + 1.5))
        const form = (s: number, v = 0) => kontur((a, c) => feld(a + v, c) - s, 0, x - b * 1.7, x + b * 1.7, -y - h * 1.7, -y + h * 1.7, 1.5, 1.8)
        return <g key={i}><Fl d={form(0.12)} f={mische(f.grund, w.schatten, 0.35)} /><Fl d={form(0.28)} f={f.grund} /><Fl d={kontur((a, c) => Math.min(feld(a, c) - 0.24, rausch(a, 3.1, i + saat + 9) - 0.56), 0, x - b * 1.7, x + b * 1.7, -y - h * 1.7, -y + h * 1.7, 1.2, 1.8)} f={f.licht} /><Fl d={kontur((a, c) => Math.min(feld(a, c) - 0.24, 0.36 - rausch(a, 3.1, i + saat + 9)), 0, x - b * 1.7, x + b * 1.7, -y - h * 1.7, -y + h * 1.7, 1.2, 1.8)} f={f.schatten} /></g>
      })}
      {/* Uferlinie: dunkler Saum, Strand, Schaum */}
      {!land && <Fl d={zug(l + 2, r - 2, (x) => -Math.min(hoehe(x), 2.4 + rausch(x, 6, saat + 7) * 2.2), 3, 'M') + `L${z(r)} 0.600H${z(l)}z`} f={mische(k.schatten, k.tief, 0.3)} />}
      {strand && <Fl d={`M${strand[0]} 0.600q${z((strand[1] - strand[0]) * 0.2)} -2.600 ${z((strand[1] - strand[0]) * 0.5)} -2.300T${strand[1]} 0.600z`} f={dunst(P.creme.licht, fern * 0.6)} />}
      {!land && <Fl d={`M${z(l - 3)} 0.500Q${z((l + r) / 2)} -0.500 ${z(r + 3)} 0.500Q${z((l + r) / 2)} 1.300 ${z(l - 3)} 0.500z`} f={N.weiss} o={0.8 - fern * 0.6} />}
      {children}
    </g>
  )
}
