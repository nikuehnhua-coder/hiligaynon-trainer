// Baukasten für Wahrzeichen und Schulen: Türme, Fassaden mit verschiedenen Giebeln, Portale, Säulen, Rosetten, Fels, Lkw.
// Licht immer rechts oben. Jedes Wahrzeichen setzt diese Teile anders zusammen und bekommt eigene Besonderheiten dazu.
import type { ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import {
  Balken, Baluster, bogenfeld, EISEN, Fl, GlasSchatten, HOLZ, INNEN, INNEN_L, INNEN_W, LAMPE, Laibung, Li, re, reihe, SCHEIN, Spiegel, Steine, stufen, Text, Wurf, wurf, z, zufall, type Stufen,
} from '../bauten/teile'
import { Busch, graeser, LAUB } from './natur'
import { Bogen, GOLD, Kreuz, Pfeiler, Q } from './wahrzeichen'

export const Boden = ({ l, r, o = 0.22 }: { l: number; r: number; o?: number }) => <Fl d={`M${z(l)} 0l-14 5h${z(r - l)}l14 -5z`} f="#4d4632" o={o} />

/** Wandfläche mit Schattenkante links und Lichtkante rechts */
export const Wand = ({ x, y, b, h, s, k = 5, stein, saat = 1 }: { x: number; y: number; b: number; h: number; s: Stufen; k?: number; stein?: number; saat?: number }) => (
  <>
    <Fl d={re(x, y, b, h)} f={s.grund} />
    {stein && <Steine felder={[[x + 1, y + 3, b * 0.34, h * 0.4], [x + b * 0.6, y + h * 0.1, b * 0.36, h * 0.34], [x + b * 0.2, y + h * 0.56, b * 0.4, h * 0.36], [x + b * 0.7, y + h * 0.62, b * 0.28, h * 0.3]]} saat={saat} s={s} bs={stein} hs={stein * 0.5} dichte={0.55} fuge={0.5} />}
    <Fl d={re(x, y, k, h)} f={s.schatten} />
    <Fl d={re(x + b - k * 0.7, y, k * 0.7, h)} f={s.licht} />
  </>
)

/** Spitzbogen */
export const spitz = (x: number, y: number, b: number, h: number, s = b * 0.9) =>
  `M${z(x)} ${z(y + h)}V${z(y + s)}Q${z(x)} ${z(y + s * 0.34)} ${z(x + b / 2)} ${z(y)}Q${z(x + b)} ${z(y + s * 0.34)} ${z(x + b)} ${z(y + s)}V${z(y + h)}z`
export function Spitzfenster({ x, y, b, h, s, auf, innen = 'glas' }: { x: number; y: number; b: number; h: number; s: Stufen; auf: string; innen?: 'glas' | 'dunkel' | 'warm' | 'glocke' }) {
  const l = x - b / 2
  return (
    <g>
      <Wurf d={spitz(l - 3.4, y, b + 4, h + 1)} auf={auf} />
      <Fl d={spitz(l - 2.2, y - 3.4, b + 4.4, h + 3.4)} f={s.grund} />
      <Fl d={re(l + b + 1.4, y + b * 0.7, 0.8, h - b * 0.7)} f={s.kante} />
      <Fl d={spitz(l, y, b, h)} f={s.tief} />
      <Fl d={spitz(l + 1.6, y + 1.8, b - 2, h - 1.8)} f={innen === 'glas' ? mische(N.glasS, P.petrol.grund, 0.35) : innen === 'warm' ? INNEN_W : INNEN} />
      {innen === 'glas' && (
        <>
          <Fl d={reihe(Math.max(1, Math.floor(h / 9)), (i) => re(l + 1.8, y + b * 0.8 + i * 8, (b - 2.4) / 2, 3)).join('')} f={P.ocker.licht} o={0.6} />
          <Fl d={reihe(Math.max(1, Math.floor(h / 9)), (i) => re(x + 0.3, y + b * 0.8 + 4 + i * 8, (b - 2.4) / 2, 3)).join('')} f={P.rot.licht} o={0.55} />
          <Li d={`M${z(x + 0.3)} ${z(y + 2)}V${z(y + h)}M${z(l + 1.6)} ${z(y + b * 0.75)}H${z(l + b - 0.4)}`} f={s.kante} b={0.9} />
          <Spiegel x={l + 1.6} y={y + b * 0.8} b={b - 2} h={h - b * 0.8} o={0.22} />
        </>
      )}
      {innen === 'glocke' && <Glocke x={x} y={y + h * 0.42} g={b / 16} />}
      <Balken x={l - 3.4} y={y + h} b={b + 6.8} h={2} t={2.4} s={s} auf={auf} />
    </g>
  )
}
export const Glocke = ({ x, y, g = 1, s = GOLD }: { x: number; y: number; g?: number; s?: Stufen }) => (
  <g transform={`translate(${z(x)} ${z(y)}) scale(${z(g)})`}>
    <Fl d="M-1.4 -4h2.8v4h-2.8z" f={HOLZ.dunkel} />
    <Fl d="M-7 13q2 -2 2 -6q0 -7 5 -7q5 0 5 7q0 4 2 6z" f={s.schatten} />
    <Fl d="M1 13q0.6 -6 0.4 -12.8q3.6 0.8 3.6 6.8q0 4 2 6z" f={s.kante} />
    <Fl d="M-7.6 12.4h15.2v1.8h-15.2z" f={s.grund} />
    <circle cx="0" cy="15.4" r="1.7" fill={s.dunkel} />
  </g>
)

/** Rosette mit Blütenblättern */
export const Rosette = ({ x, y, r, s, n = 8, f = P.rot.licht, g = P.ocker.licht }: { x: number; y: number; r: number; s: Stufen; n?: number; f?: string; g?: string }) => (
  <g>
    <circle cx={x - r * 0.12} cy={y + r * 0.22} r={r} fill={s.dunkel} opacity="0.35" />
    <circle cx={x} cy={y} r={r} fill={s.licht} />
    <path d={`M${z(x - r)} ${y}a${r} ${r} 0 0 1 ${z(r * 1.4)} ${z(-r * 0.92)}l${z(-r * 0.1)} ${z(r * 0.2)}a${z(r * 0.8)} ${z(r * 0.8)} 0 0 0 ${z(-r * 1.1)} ${z(r * 0.72)}z`} fill={s.schatten} />
    <circle cx={x} cy={y} r={r * 0.78} fill={mische(N.glasS, P.petrol.grund, 0.4)} />
    {reihe(n, (i) => { const w = (i * 2 * Math.PI) / n; return <circle key={i} cx={z(x + Math.cos(w) * r * 0.48)} cy={z(y + Math.sin(w) * r * 0.48)} r={z(r * Math.min(0.24, 1.3 / n))} fill={i % 2 ? f : g} /> })}
    <Li d={reihe(n, (i) => { const w = ((i + 0.5) * 2 * Math.PI) / n; return `M${z(x)} ${z(y)}L${z(x + Math.cos(w) * r * 0.78)} ${z(y + Math.sin(w) * r * 0.78)}` }).join('')} f={s.kante} b={r * 0.08} />
    <circle cx={x} cy={y} r={r * 0.2} fill={s.kante} />
  </g>
)

export const Uhr = ({ x, y, r, s, wann = [10, 10] }: { x: number; y: number; r: number; s: Stufen; wann?: [number, number] }) => {
  const [a, b] = [((wann[0] + wann[1] / 60) / 6) * Math.PI - Math.PI / 2, (wann[1] / 30) * Math.PI - Math.PI / 2]
  return (
    <g>
      <circle cx={x - r * 0.1} cy={y + r * 0.2} r={r * 1.18} fill={s.dunkel} opacity="0.4" />
      <circle cx={x} cy={y} r={r * 1.18} fill={s.tief} />
      <circle cx={x} cy={y} r={r} fill={N.weiss} />
      <Li d={reihe(12, (i) => { const w = (i * Math.PI) / 6; return `M${z(x + Math.cos(w) * r * 0.76)} ${z(y + Math.sin(w) * r * 0.76)}L${z(x + Math.cos(w) * r * 0.9)} ${z(y + Math.sin(w) * r * 0.9)}` }).join('')} f={N.dunkel} b={r * 0.08} />
      <Li d={`M${x} ${y}L${z(x + Math.cos(a) * r * 0.45)} ${z(y + Math.sin(a) * r * 0.45)}M${x} ${y}L${z(x + Math.cos(b) * r * 0.7)} ${z(y + Math.sin(b) * r * 0.7)}`} f={N.dunkel} b={r * 0.12} rund />
    </g>
  )
}

/* ---------------- Türme ---------------- */

export interface Stock {
  b: number
  h: number
  innen?: 'glocke' | 'glas' | 'dunkel' | 'warm' | 'tor' | 'rund' | 'uhr' | 'leer' | 'schlitz' | 'spitz'
  /** Breite und Höhe der Öffnung */
  f?: [number, number]
  s?: Stufen
  bruestung?: boolean
}
export type HaubenArt = 'kuppel' | 'spitz' | 'zelt' | 'zinnen' | 'zwiebel' | 'flach' | 'ruine'
export function Haube({ x, y, b, art, d, q, h = b * 0.6, kreuz }: { x: number; y: number; b: number; art: HaubenArt; d: Stufen; q: Stufen; h?: number; kreuz?: boolean }) {
  const w = b / 2 + 2
  const oben = art === 'zinnen' || art === 'flach' || art === 'ruine' ? y - 5 : art === 'kuppel' ? y - 5 - h - 4 : y - h
  return (
    <g>
      {art === 'kuppel' && (
        <>
          <Wand x={x - w + 3} y={y - 5} b={2 * w - 6} h={5} s={q} k={4} />
          <path d={`M${z(x - w + 2)} ${z(y - 5)}C${z(x - w + 2)} ${z(y - 5 - h * 0.7)} ${z(x - w * 0.4)} ${z(y - 5 - h)} ${x} ${z(y - 5 - h)}C${z(x + w * 0.4)} ${z(y - 5 - h)} ${z(x + w - 2)} ${z(y - 5 - h * 0.7)} ${z(x + w - 2)} ${z(y - 5)}z`} fill={d.grund} />
          <path d={`M${z(x - w + 2)} ${z(y - 5)}C${z(x - w + 2)} ${z(y - 5 - h * 0.7)} ${z(x - w * 0.4)} ${z(y - 5 - h)} ${x} ${z(y - 5 - h)}Q${z(x - w * 0.6)} ${z(y - 5 - h * 0.6)} ${z(x - w * 0.5)} ${z(y - 5)}z`} fill={d.schatten} />
          <path d={`M${z(x + w - 2)} ${z(y - 5)}C${z(x + w - 2)} ${z(y - 5 - h * 0.7)} ${z(x + w * 0.4)} ${z(y - 5 - h)} ${x} ${z(y - 5 - h)}Q${z(x + w * 0.66)} ${z(y - 5 - h * 0.6)} ${z(x + w * 0.6)} ${z(y - 5)}z`} fill={d.licht} />
          <Li d={`M${x} ${z(y - 5)}V${z(y - 5 - h)}`} f={d.schatten} b={0.8} />
          <Fl d={re(x - w + 1, y - 6.4, 2 * w - 2, 1.8)} f={q.kante} />
          <Fl d={re(x - 2.6, y - 9 - h, 5.2, 4.6)} f={q.licht} />
          <Fl d={re(x - 2.6, y - 9 - h, 1.6, 4.6)} f={q.schatten} />
        </>
      )}
      {art === 'zwiebel' && (
        <>
          <Fl d={`M${z(x - w)} ${y}q${z(w * 0.3)} ${z(-h * 0.16)} ${z(w * 0.1)} ${z(-h * 0.34)}q${z(w * 0.1)} ${z(-h * 0.24)} ${z(w * 0.7)} ${z(-h * 0.34)}L${x} ${z(y - h)}L${z(x + w * 0.2)} ${z(y - h * 0.68)}q${z(w * 0.6)} ${z(h * 0.1)} ${z(w * 0.7)} ${z(h * 0.34)}q${z(-w * 0.2)} ${z(h * 0.18)} ${z(w * 0.1)} ${z(h * 0.34)}z`} f={d.grund} />
          <Fl d={`M${z(x - w)} ${y}q${z(w * 0.3)} ${z(-h * 0.16)} ${z(w * 0.1)} ${z(-h * 0.34)}q${z(w * 0.1)} ${z(-h * 0.24)} ${z(w * 0.7)} ${z(-h * 0.34)}L${x} ${z(y - h)}Q${z(x - w * 0.4)} ${z(y - h * 0.4)} ${z(x - w * 0.36)} ${y}z`} f={d.schatten} />
          <Fl d={`M${z(x + w)} ${y}q${z(-w * 0.3)} ${z(-h * 0.16)} ${z(-w * 0.1)} ${z(-h * 0.34)}q${z(-w * 0.04)} ${z(-h * 0.14)} ${z(-w * 0.3)} ${z(-h * 0.26)}q${z(w * 0.06)} ${z(h * 0.3)} ${z(-w * 0.04)} ${z(h * 0.6)}z`} f={d.licht} />
        </>
      )}
      {(art === 'spitz' || art === 'zelt') && (
        <>
          <Fl d={`M${z(x - w)} ${y}L${x} ${z(y - h)}L${z(x + w)} ${y}z`} f={d.grund} />
          <Fl d={`M${z(x - w)} ${y}L${x} ${z(y - h)}L${z(x - w * 0.42)} ${y}z`} f={d.schatten} />
          <Fl d={`M${z(x + w)} ${y}L${x} ${z(y - h)}L${z(x + w * 0.5)} ${y}z`} f={d.licht} />
          <Fl d={reihe(Math.floor(h / 6), (i) => { const t = (i + 0.7) / (h / 6); const v = w * (1 - t); return v < 2 ? '' : reihe(Math.max(1, Math.round(v / 2.4)), (k) => `M${z(x - v * 0.86 + (k * v * 1.8) / Math.max(1, Math.round(v / 2.4)) + (i % 2) * 1.4)} ${z(y - t * h)}q1.3 1.7 2.6 0z`).join('') }).join('')} f={d.tief} o={0.5} />
          <Fl d={re(x - w - 1, y - 1.4, 2 * w + 2, 2)} f={d.kante} />
        </>
      )}
      {art === 'zinnen' && (
        <>
          <Fl d={re(x - w, y - 4, 2 * w, 4) + reihe(Math.round(w / 3.4), (i) => re(x - w + (i * (2 * w - 4)) / (Math.round(w / 3.4) - 1), y - 9, 4, 5)).join('')} f={q.grund} />
          <Fl d={re(x - w, y - 4, 2 * w, 0.9) + reihe(Math.round(w / 3.4), (i) => re(x - w + (i * (2 * w - 4)) / (Math.round(w / 3.4) - 1), y - 9, 4, 0.9) + re(x - w + 3.2 + (i * (2 * w - 4)) / (Math.round(w / 3.4) - 1), y - 9, 0.8, 5)).join('')} f={q.kante} />
          <Fl d={re(x - w, y - 1, 2 * w, 1)} f={q.tief} />
        </>
      )}
      {art === 'flach' && <Balken x={x - w - 1} y={y - 4} b={2 * w + 2} h={4} t={0} s={q} auf={q.grund} unten={999} />}
      {art === 'ruine' && <Fl d={`M${z(x - w + 2)} ${y}v-7l4 -3l3 4l5 -6l3 5l4 1l3 -4l${z(w - 11)} 5v5z`} f={d.grund} />}
      {kreuz && <Kreuz x={x} y={oben + 1} h={Math.min(16, 8 + b * 0.18)} />}
    </g>
  )
}

/** Turm aus Stockwerken von unten nach oben; Mitte x, Fuß y */
export function Turm({ x, y = 0, stock, s, q = Q, haube, d, hh, kreuz, ecken, stein, saat = 1 }: { x: number; y?: number; stock: Stock[]; s: Stufen; q?: Stufen; haube: HaubenArt; d: Stufen; hh?: number; kreuz?: boolean; ecken?: 'pfeiler' | 'quader' | 'rund'; stein?: number; saat?: number }) {
  const lagen = stock.reduce<{ g: Stock; u: number }[]>((l, g) => [...l, { g, u: l.length ? l[l.length - 1].u - l[l.length - 1].g.h - 4 : y }], [])
  const oben = lagen[lagen.length - 1].u - stock[stock.length - 1].h - 4
  return (
    <g>
      {lagen.map(({ g, u }, i) => {
        const [l, o, w] = [x - g.b / 2, u - g.h, g.s ?? s]
        const [fb, fh] = g.f ?? [g.b * 0.34, g.h * 0.6]
        const fy = u - fh - (g.innen === 'tor' ? 0 : (g.h - fh) * 0.42)
        return (
          <g key={i}>
            <Wand x={l} y={o} b={g.b} h={g.h + 0.5} s={w} k={g.b * 0.13} stein={stein} saat={saat + i * 7} />
            {ecken === 'pfeiler' && [l, l + g.b - 6].map((p) => <Pfeiler key={p} x={p} y={o + 1} b={6} h={g.h - 1} s={w} auf={w.grund} t={2} />)}
            {ecken === 'quader' && [l, l + g.b - 5].map((p, k) => <Fl key={p} d={reihe(Math.floor(g.h / 7), (j) => re(k && j % 2 ? p + 1.6 : p, u - 7 - j * 7, j % 2 ? 3.6 : 5.2, 6)).join('')} f={k ? q.licht : q.schatten} />)}
            {ecken === 'rund' && [l + 2, l + g.b - 2].map((p) => <Saeule key={p} x={p} y={u} h={g.h - 1} b={4.6} s={q} />)}
            {(g.innen === 'glocke' || g.innen === 'glas' || g.innen === 'dunkel' || g.innen === 'warm' || !g.innen) && <Bogen x={x} y={fy} b={fb} h={fh} s={q} innen={g.innen ?? 'dunkel'} auf={w.grund} r={1.8} />}
            {g.innen === 'spitz' && <Spitzfenster x={x} y={fy} b={fb} h={fh} s={q} auf={w.grund} innen={i === lagen.length - 1 ? 'glocke' : 'glas'} />}
            {g.innen === 'tor' && <Portal x={x} y={u} b={fb} h={fh} s={q} auf={w.grund} />}
            {g.innen === 'rund' && <Rosette x={x} y={u - g.h / 2} r={fb / 2} s={q} n={6} />}
            {g.innen === 'uhr' && <Uhr x={x} y={u - g.h / 2} r={fb / 2} s={q} />}
            {g.innen === 'schlitz' && <><Fl d={re(x - 1.8, fy, 3.6, fh)} f={INNEN} /><Fl d={re(x - 2.8, fy, 1, fh)} f={w.kante} /></>}
            {g.bruestung && <Baluster x={x - fb / 2 - 2} y={fy + fh - 5} b={fb + 4} h={5} s={q} schritt={2.6} />}
            <Balken x={l - 2.6} y={o - 4} b={g.b + 5.2} h={4.4} t={3} s={q} auf={w.grund} unten={999} />
          </g>
        )
      })}
      <Haube x={x} y={oben + 0.5} b={stock[stock.length - 1].b} art={haube} d={d} q={q} h={hh} kreuz={kreuz} />
    </g>
  )
}

/* ---------------- Säulen, Portale, Arkaden ---------------- */

export const Saeule = ({ x, y, h, b, s, bruch }: { x: number; y: number; h: number; b: number; s: Stufen; bruch?: boolean }) => (
  <>
    <Fl d={re(x - b / 2, y - h, b, h)} f={s.grund} />
    <Fl d={re(x - b / 2, y - h, b * 0.3, h)} f={s.schatten} />
    <Fl d={re(x + b * 0.2, y - h, b * 0.22, h)} f={s.kante} />
    <Fl d={re(x - b * 0.7, y - b * 0.5, b * 1.4, b * 0.5) + (bruch ? '' : re(x - b * 0.7, y - h, b * 1.4, b * 0.45))} f={s.licht} />
    {!bruch && <Fl d={re(x - b * 0.6, y - h + b * 0.45, b * 1.2, b * 0.2)} f={s.tief} />}
  </>
)

/** Portal mit Holztür; ein Flügel steht offen, innen warmes Licht */
export function Portal({ x, y = 0, b, h, s, auf, form = 'rund', offen = true, d = HOLZ }: { x: number; y?: number; b: number; h: number; s: Stufen; auf: string; form?: 'rund' | 'spitz' | 'gerade'; offen?: boolean; d?: Stufen }) {
  const l = x - b / 2
  const pfad = (a: number) => (form === 'rund' ? bogenfeld(l - a, y - h - a, b + 2 * a, h + a, b / 2 + a) : form === 'spitz' ? spitz(l - a, y - h - a * 1.4, b + 2 * a, h + a * 1.4) : re(l - a, y - h - a, b + 2 * a, h + a))
  const an = form === 'gerade' ? 0 : b * 0.5
  return (
    <g>
      <Wurf d={pfad(3).replace('M', 'M')} auf={auf} o={0.25} />
      <Fl d={pfad(2.8)} f={s.licht} />
      <Fl d={re(l - 2.8, y - h + an, 1, h - an)} f={s.schatten} />
      <Fl d={pfad(0)} f={INNEN_L} />
      <Fl d={re(l, y - h + an, b * 0.09, h - an)} f={s.kante} />
      <Fl d={re(l + b * 0.09, y - h + an + 1, b * 0.88, h - an - 1)} f={d.grund} />
      <Fl d={reihe(2, (k) => re(l + b * (0.56 + k * 0.2), y - h * 0.62, b * 0.14, h * 0.24) + re(l + b * (0.56 + k * 0.2), y - h * 0.3, b * 0.14, h * 0.24)).join('')} f={d.schatten} />
      <Fl d={re(l + b * 0.5, y - h + an + 1, 0.7, h - an - 1)} f={d.dunkel} />
      <Fl d={re(l + b * 0.94, y - h + an + 1, b * 0.03, h - an - 1)} f={d.kante} />
      {offen ? (
        <>
          <Fl d={re(l + b * 0.09, y - h + an + 1, b * 0.42, h - an - 1)} f={INNEN_W} />
          <Fl d={re(l + b * 0.14, y - h * 0.42, b * 0.37, h * 0.42)} f={SCHEIN} o={0.45} />
          <circle cx={z(l + b * 0.3)} cy={z(y - h * 0.46)} r={Math.max(1, b * 0.05)} fill={LAMPE} />
        </>
      ) : (
        <Fl d={reihe(2, (k) => re(l + b * (0.14 + k * 0.18), y - h * 0.62, b * 0.13, h * 0.24) + re(l + b * (0.14 + k * 0.18), y - h * 0.3, b * 0.13, h * 0.24)).join('')} f={d.schatten} />
      )}
      {form !== 'gerade' && <Li d={reihe(3, (k) => { const w = Math.PI * (0.25 + k * 0.25); return `M${z(x)} ${z(y - h + an)}L${z(x - Math.cos(w) * b * 0.44)} ${z(y - h + an - Math.sin(w) * b * 0.42)}` }).join('')} f={d.licht} b={0.9} />}
      <Fl d={re(l, y - h + an, b, 1.4)} f={d.kante} />
    </g>
  )
}

/** Bogengang: n offene Bögen, dahinter beleuchtete Tiefe */
export function Arkade({ x, y = 0, b, n, h, s, innen = INNEN_W, renderFeld }: { x: number; y?: number; b: number; n: number; h: number; s: Stufen; innen?: string; renderFeld?: (i: number, breite: number) => ReactNode }) {
  const w = b / n
  const p = Math.max(3.4, w * 0.18)
  const feld = (i: number, a = 0) => bogenfeld(x + i * w + p / 2 + a, y - h + 5 + a, w - p - a, h - 5 - a, (w - p - a) / 2)
  return (
    <g>
      <Fl d={re(x, y - h, b, h)} f={s.grund} />
      <Fl d={reihe(n, (i) => feld(i)).join('')} f={s.tief} />
      <Fl d={reihe(n, (i) => feld(i, 1.8)).join('')} f={innen} />
      {renderFeld && reihe(n, (i) => <g key={i} transform={`translate(${z(x + (i + 0.5) * w)} ${y})`}>{renderFeld(i, w - p)}</g>)}
      <Fl d={reihe(n, (i) => re(x + i * w + p / 2, y - h + 5 + (w - p) / 2, 1.8, h - 5 - (w - p) / 2)).join('')} f={s.kante} />
      <Fl d={reihe(n + 1, (i) => re(x + i * w - (i ? p / 2 : 0), y - 5, i && i < n ? p : p / 2, 5) + re(x + i * w - (i ? p / 2 + 0.8 : 0), y - h + 4 + (w - p) / 2, i && i < n ? p + 1.6 : p / 2 + 0.8, 2)).join('')} f={s.licht} />
      <Fl d={re(x, y - h, b, 1)} f={s.kante} />
    </g>
  )
}

/** Dreiecksgiebel auf Gebälk */
export const Dreieck = ({ x, y, b, h, s, f, t = 3 }: { x: number; y: number; b: number; h: number; s: Stufen; f?: string; t?: number }) => (
  <>
    <Fl d={`M${z(x - b / 2)} ${y}L${x} ${z(y - h)}L${z(x + b / 2)} ${y}z`} f={f ?? s.grund} />
    <Fl d={`M${z(x - b / 2)} ${y}L${x} ${z(y - h)}v${z(t * 1.6)}L${z(x - b / 2 + t * 3)} ${y}z`} f={s.schatten} />
    <Li d={`M${z(x - b / 2 - 1)} ${z(y - 0.6)}L${x} ${z(y - h - 0.6)}L${z(x + b / 2 + 1)} ${z(y - 0.6)}`} f={s.tief} b={t} />
    <Li d={`M${z(x - b / 2 - 1)} ${z(y - 1.6)}L${x} ${z(y - h - 1.6)}L${z(x + b / 2 + 1)} ${z(y - 1.6)}`} f={s.kante} b={t * 0.6} />
  </>
)

/* ---------------- Kirchenfassaden ---------------- */

export type GiebelForm = 'spitz' | 'stufen' | 'volute' | 'rund' | 'glocke'
/** Umriss des Giebels von links nach rechts, ausgehend von (l, −H) bis (r, −H) */
function giebel(l: number, r: number, H: number, g: number, form: GiebelForm): string {
  const m = (l + r) / 2
  const w = (r - l) / 2
  const y = (t: number) => z(-H - g * t)
  const x = (t: number) => z(m + w * t)
  if (form === 'spitz') return `L${x(0)} ${y(1)}L${x(1)} ${y(0)}`
  if (form === 'stufen') return `V${y(0.18)}H${x(-0.72)}V${y(0.48)}H${x(-0.42)}V${y(0.76)}H${x(-0.17)}V${y(1)}H${x(0.17)}V${y(0.76)}H${x(0.42)}V${y(0.48)}H${x(0.72)}V${y(0.18)}H${x(1)}V${y(0)}`
  if (form === 'rund') return `H${x(-0.7)}C${x(-0.7)} ${y(0.7)} ${x(-0.36)} ${y(1)} ${x(0)} ${y(1)}C${x(0.36)} ${y(1)} ${x(0.7)} ${y(0.7)} ${x(0.7)} ${y(0)}H${x(1)}`
  if (form === 'glocke') return `C${x(-0.6)} ${y(0)} ${x(-0.62)} ${y(0.72)} ${x(-0.26)} ${y(0.76)}Q${x(-0.12)} ${y(0.78)} ${x(0)} ${y(1)}Q${x(0.12)} ${y(0.78)} ${x(0.26)} ${y(0.76)}C${x(0.62)} ${y(0.72)} ${x(0.6)} ${y(0)} ${x(1)} ${y(0)}`
  return `V${y(0.1)}Q${x(-0.78)} ${y(0.08)} ${x(-0.72)} ${y(0.36)}Q${x(-0.6)} ${y(0.52)} ${x(-0.44)} ${y(0.44)}Q${x(-0.42)} ${y(0.84)} ${x(-0.16)} ${y(0.86)}Q${x(-0.1)} ${y(1)} ${x(0)} ${y(1)}Q${x(0.1)} ${y(1)} ${x(0.16)} ${y(0.86)}Q${x(0.42)} ${y(0.84)} ${x(0.44)} ${y(0.44)}Q${x(0.6)} ${y(0.52)} ${x(0.72)} ${y(0.36)}Q${x(0.78)} ${y(0.08)} ${x(1)} ${y(0.1)}V${y(0)}`
}
/** Kirchenfassade: Wand, Giebel, Schiff dahinter, Gesimse und Wandpfeiler. Fenster und Portal kommen als Kinder dazu. */
export function Fassade({ l, r, H, g, form, s, q = Q, d, pfeiler = [], stein, saat = 1, band, schiff = 'rechts', children }: { l: number; r: number; H: number; g: number; form: GiebelForm; s: Stufen; q?: Stufen; d: Stufen; pfeiler?: number[]; stein?: number; saat?: number; band?: number; schiff?: 'rechts' | 'links' | 'keins'; children?: ReactNode }) {
  const k = giebel(l, r, H, g, form)
  const v = schiff === 'links' ? -1 : 1
  const a = schiff === 'links' ? l : r
  const sx = (t: number) => z(a + v * t)
  return (
    <g>
      {schiff !== 'keins' && (
        <>
          <Fl d={`M${sx(-2)} 0V${-H * 0.8}H${sx(17)}V0z`} f={v > 0 ? s.grund : s.schatten} />
          <Fl d={`M${sx(-2)} 0V${-H * 0.8}H${sx(6)}V0zM${sx(-2)} -6H${sx(17)}V0H${sx(-2)}z`} f={s.schatten} />
          <Fl d={`M${sx(-2)} ${z(-H * 0.8)}H${sx(17)}v3L${sx(-2)} ${z(-H * 0.8 + 8)}z`} f={s.tief} />
          <Fl d={`M${sx(-8)} ${z(-H * 0.96)}L${sx(21)} ${z(-H * 0.82)}v4.6L${sx(-8)} ${z(-H * 0.8)}z`} f={d.grund} />
          <Fl d={`M${sx(-8)} ${z(-H * 0.96)}L${sx(21)} ${z(-H * 0.82)}v1.3L${sx(-8)} ${z(-H * 0.93)}z`} f={d.licht} />
          <Bogen x={a + v * 10} y={-H * 0.5} b={6.4} h={H * 0.28} s={q} r={1.2} auf={s.grund} />
        </>
      )}
      <path d={`M${l} 0V${-H}${k}V0z`} fill={s.grund} />
      {stein && <Steine felder={[[l + 6, -H * 0.9, (r - l) * 0.24, H * 0.26], [r - (r - l) * 0.3, -H * 0.7, (r - l) * 0.25, H * 0.24], [l + 6, -H * 0.4, (r - l) * 0.26, H * 0.24], [r - (r - l) * 0.3, -H * 0.28, (r - l) * 0.26, H * 0.24], [(l + r) / 2 - 16, -H - g * 0.4, 30, g * 0.3]]} saat={saat} s={s} bs={stein} hs={stein * 0.5} dichte={0.6} fuge={0.5} />}
      <Fl d={re(l, -H, 5, H)} f={s.schatten} />
      <Fl d={re(r - 4, -H, 4, H)} f={s.licht} />
      <path d={`M${l} ${-H}${k}`} fill="none" stroke={s.tief} strokeWidth="4.6" transform="translate(0 2.2)" />
      <path d={`M${l} ${-H}${k}`} fill="none" stroke={q.kante} strokeWidth="3" />
      {pfeiler.map((p) => <Pfeiler key={p} x={p} y={-H + 3} b={7} h={H - 3} s={s} auf={s.grund} />)}
      <Balken x={l - 3} y={-H} b={r - l + 6} h={4.4} t={4} s={q} auf={s.grund} />
      {band && <Balken x={l - 2} y={-band} b={r - l + 4} h={3.6} t={3.4} s={q} auf={s.grund} />}
      {children}
      <Fl d={re(l - 1.4, -6, r - l + 2.8, 6)} f={q.schatten} />
      <Fl d={re(l - 1.4, -6.8, r - l + 2.8, 1.2)} f={q.kante} />
    </g>
  )
}

/** Stufen vor einem Portal */
export const Stufenfuss = ({ x, y = 0, b, n = 3, s, t = 2.3 }: { x: number; y?: number; b: number; n?: number; s: Stufen; t?: number }) => (
  <>
    <Fl d={reihe(n, (i) => re(x - b / 2 - i * 2.4, y - (n - i) * t, b + i * 4.8, t)).join('')} f={s.grund} />
    <Fl d={reihe(n, (i) => re(x - b / 2 - i * 2.4, y - (n - i) * t, b + i * 4.8, 0.8)).join('')} f={s.kante} />
  </>
)
/** Rechteckfenster mit Sprossen; für moderne Bauten und Schulen */
export const Glas = ({ x, y, b, h, s, nx = 2, ny = 2, warm, auf }: { x: number; y: number; b: number; h: number; s: Stufen; nx?: number; ny?: number; warm?: boolean; auf?: string }) => (
  <g>
    {auf && <Wurf d={wurf(x - 1, y - 1, b + 2, h + 2, 1.6)} auf={auf} />}
    <Fl d={re(x - 1, y - 1, b + 2, h + 2)} f={s.licht} />
    <Laibung x={x} y={y} b={b} h={h} t={1} s={s} />
    <Fl d={re(x + 1, y + 1, b - 1, h - 1)} f={warm ? INNEN_W : N.glasS} />
    {!warm && <Spiegel x={x + 1} y={y + 1} b={b - 1} h={h - 1} o={0.34} />}
    <GlasSchatten x={x + 1} y={y + 1} b={b - 1} h={h - 1} t={1.4} />
    <Fl d={reihe(nx - 1, (i) => re(x + ((i + 1) * b) / nx - 0.4, y, 0.8, h)).join('') + reihe(ny - 1, (i) => re(x, y + ((i + 1) * h) / ny - 0.4, b, 0.8)).join('')} f={s.kante} />
  </g>
)

/* ---------------- Landschaft und Fahrzeuge ---------------- */

/** Kalkfels aus facettierten Blöcken mit Farn */
export function Fels({ b, h, saat, s = Q, gruen = true }: { b: number; h: number; saat: number; s?: Stufen; gruen?: boolean }) {
  const n = Math.max(3, Math.round(b / 24))
  const p = reihe(n + 1, (i): [number, number] => [-b / 2 + (i * b) / n + (i && i < n ? (zufall(saat + i) - 0.5) * 9 : 0), i === 0 || i === n ? 0 : -h * (0.62 + 0.38 * Math.sin((i / n) * Math.PI)) * (0.78 + zufall(saat + i * 3) * 0.26)])
  return (
    <g>
      <Fl d={`M${p.map(([x, y]) => `${z(x)} ${z(y)}`).join('L')}z`} f={s.grund} />
      {p.slice(0, -1).map(([x0, y0], i) => {
        const [x1, y1] = p[i + 1]
        const k = zufall(saat + i * 5)
        const [mx, my] = [x0 + (x1 - x0) * (0.4 + k * 0.3), Math.max(y0, y1) * (0.4 + k * 0.2)]
        return (
          <g key={i}>
            <Fl d={`M${z(x0)} ${z(y0)}L${z(x1)} ${z(y1)}L${z(mx)} ${z(my)}z`} f={y1 > y0 ? s.licht : s.kante} o={0.8} />
            <Fl d={`M${z(x0)} ${z(y0)}L${z(mx)} ${z(my)}L${z(x0 + 3)} 0h-3z`} f={s.schatten} />
            <Fl d={`M${z(mx)} ${z(my)}L${z(x1)} ${z(y1)}V0H${z(mx + 5)}z`} f={i % 2 ? s.grund : s.licht} o={0.7} />
            <Li d={`M${z(mx)} ${z(my)}l${z(3 - k * 6)} ${z(-my * 0.5)}l3 ${z(-my * 0.2)}`} f={s.tief} b={0.8} />
          </g>
        )
      })}
      {gruen && (
        <>
          <Fl d={p.slice(1, -1).map(([x, y], i) => graeser(x - 9, x + 9, y + 2, 9, saat + i, 0.8)).join('')} f={LAUB.schatten} />
          <Fl d={p.slice(1, -1).map(([x, y], i) => graeser(x - 6, x + 9, y + 2, 7, saat + i + 5, 0.7)).join('')} f={LAUB.licht} />
          {p.slice(1, -1).map(([x, y], i) => zufall(saat + i * 11) > 0.45 && <g key={i} transform={`translate(${z(x + 4)} ${z(y * 0.45)})`}><Busch b={18} h={9} saat={saat + i} /></g>)}
        </>
      )}
    </g>
  )
}

/** Lastwagen, Schnauze rechts, Fußpunkt Mitte */
export function Lkw({ f = P.blau.grund, ladung = 'plane', saat = 1 }: { f?: string; ladung?: 'rohr' | 'kisten' | 'plane' | 'leer'; saat?: number }) {
  const s = stufen(f)
  const R = stufen(mische(P.gruen.licht, P.ocker.licht, 0.3))
  return (
    <g data-fuss="Lkw">
      <Fl d="M-42 1h84l-7 3h-82z" f="#2c3a3a" o={0.28} />
      <Fl d={re(-40, -12, 78, 4)} f={EISEN.schatten} />
      {ladung === 'rohr' && (
        <>
          <Fl d={reihe(26, (i) => { const [x, y] = [-37 + (i % 13) * 4, -34 - Math.floor(i / 13) * 5]; return `M${z(x)} ${z(y + 12)}l${z(3 + zufall(saat + i) * 4)} -18l1.6 0.4l-2 18z` }).join('')} f={R.licht} />
          <Fl d={re(-38, -36, 52, 24)} f={R.schatten} />
          <Fl d={reihe(7, (r) => re(-38, -36 + r * 3.4, 52, 1.7)).join('')} f={R.licht} />
          <Fl d={reihe(24, (i) => re(-37 + zufall(saat + i) * 48, -36 + (i % 7) * 3.4, 0.9, 2.4)).join('')} f={R.tief} />
        </>
      )}
      {ladung === 'kisten' && reihe(6, (i) => { const c = stufen([P.ocker.grund, P.blau.licht, P.rot.licht][(i + saat) % 3]); const [x, y] = [-37 + (i % 3) * 17, -21 - Math.floor(i / 3) * 9.6]; return <g key={i}><Fl d={re(x, y, 16, 9)} f={c.grund} /><Fl d={re(x, y, 16, 1.2)} f={c.kante} /><Fl d={re(x + 2, y + 3.4, 12, 1) + re(x + 2, y + 6, 12, 1)} f={c.schatten} /></g> })}
      {ladung === 'plane' && <><Fl d="M-39 -12v-22q26 -7 53 0v22z" f={P.creme.grund} /><Fl d="M-39 -12v-22q4 -1.6 8 -2.4v24.4z" f={P.creme.schatten} /><Li d="M-22 -37.4v25M-6 -37.6v25.6" f={P.creme.schatten} b={0.9} /></>}
      <Fl d={re(-40, -19, 54, 7)} f={s.grund} />
      <Fl d={re(-40, -19, 54, 1.2)} f={s.kante} />
      <Fl d={reihe(5, (i) => re(-39 + i * 11.4, -17, 1.4, 5)).join('')} f={s.schatten} />
      {/* Fahrerhaus */}
      <Fl d="M16 -9v-25q0 -3 3 -3h12q3 0 4.4 3l4 10l2.6 2v13z" f={s.grund} />
      <Fl d="M16 -9v-25q0 -3 3 -3h2v28z" f={s.schatten} />
      <Fl d="M23 -33h7.6l4.4 9.6h-12z" f={N.glasS} />
      <Fl d="M27 -33h3.4l4.4 9.6h-4z" f={N.glas} />
      <circle cx="28" cy="-26.4" r="2.5" fill={P.holz.schatten} />
      <Fl d={re(38, -19, 4, 3.6)} f={LAMPE} />
      <Fl d={re(37, -11.6, 6, 2.6)} f={BLECHL} />
      <Fl d={re(23, -20.4, 5, 1)} f={s.tief} />
      {[-29, -16, 28].map((x) => <g key={x}><circle cx={x} cy="-6" r="6.6" fill={N.dunkel} /><circle cx={x} cy="-6" r="3.2" fill={N.asphaltL} /><circle cx={x} cy="-6" r="1.2" fill={N.dunkel} /></g>)}
    </g>
  )
}
const BLECHL = ton(N.asphaltL, 0.14, 0.6)

/** Schriftzug auf einem Band, passt sich der Länge an */
export const Band = ({ x, y, t, g = 6, s, f = N.weiss, auf, b }: { x: number; y: number; t: string; g?: number; s: Stufen; f?: string; auf?: string; b?: number }) => {
  const w = b ?? t.length * g * 0.72 + 7
  return (
    <>
      {auf && <Wurf d={wurf(x - w / 2, y, w, g * 1.5, 2)} auf={auf} />}
      <Fl d={re(x - w / 2, y, w, g * 1.5)} f={s.grund} />
      <Fl d={re(x - w / 2, y, w, 0.9)} f={s.kante} />
      <Fl d={re(x - w / 2, y + g * 1.5 - 0.9, w, 0.9)} f={s.tief} />
      <Text x={x} y={z(y + g * 1.08)} g={g} f={f} t={t} />
    </>
  )
}
