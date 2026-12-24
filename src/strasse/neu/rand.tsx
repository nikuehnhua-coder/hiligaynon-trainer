// Dunkler Vordergrund an den Bildrändern jeder Station: jedes Mal etwas anderes, manchmal nichts. Fuß y = 0 (unterer Bildrand),
// die Mitte x = 0 liegt genau am Rand, sichtbar ist also vor allem die Seite x < 0 (für den linken Rand gespiegelt).
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { blatt, blattAuf, Fl, Li, reihe, stufen, z, zufall } from '../bauten/teile'
import type { Ufer } from './ufer'

const [G0, G1, G2, G3] = [mische(N.dunkel, P.gruen.schatten, 0.3), mische(N.dunkel, P.gruen.schatten, 0.55), mische(N.dunkel, P.gruen.grund, 0.72), mische(N.dunkel, P.gruen.licht, 0.68)]
const H = stufen(mische(N.dunkel, P.holz.grund, 0.62))
const F = stufen(mische(N.dunkel, mische(P.creme.schatten, N.asphalt, 0.5), 0.62))
const BLUETE = stufen(mische(N.dunkel, P.rot.licht, 0.82))

/** Punkt auf einem gebogenen Stiel */
const stiel = (x: number, y: number, w: number, l: number, t: number) => { const a = (w * Math.PI) / 180; return [x + Math.sin(a) * l * t, y - Math.cos(a) * l * t + t * t * l * 0.34 * Math.abs(Math.sin(a))] }

const farn = (s: number): ReactNode => {
  const w = reihe(9, (i) => ({ w: -74 + i * 18 + zufall(s + i) * 9, l: 50 + zufall(s + i * 3) * 24, x: (i - 4) * 2.4 }))
  const fieder = (q: (typeof w)[0], hell: boolean) => reihe(15, (k) => { const t = (k + 1.5) / 17; const [x, y] = stiel(q.x, 2, q.w, q.l, t); const lang = 13 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.12)); return (hell ? '' : blatt(x, y, q.w + 180 - 8, lang, 1.9)) + blatt(x, y, q.w - 12, lang * (hell ? 0.8 : 1), hell ? 1 : 1.9) }).join('')
  return <g>{[1, 0].map((d) => <g key={d}><Fl d={w.filter((_, i) => i % 2 === d).map((q) => fieder(q, false)).join('')} f={d ? G0 : G1} />{!d && <Fl d={w.filter((_, i) => i % 2 === d).map((q) => fieder(q, true)).join('')} f={G2} />}<Li d={w.filter((_, i) => i % 2 === d).map((q) => reihe(7, (k) => { const [x, y] = stiel(q.x, 2, q.w, q.l, k / 6); return `${k ? 'L' : 'M'}${z(x)} ${z(y)}` }).join('')).join('')} f={d ? G1 : G3} b={0.9} /></g>)}</g>
}
const banane = (s: number): ReactNode => (
  <g>
    {[[-58, 78, 0], [38, 74, 0], [-22, 96, 1], [12, 88, 1], [-84, 58, 1]].map(([w, l, d], i) => {
      const p = reihe(9, (k) => stiel(i * 2 - 4, 4, w + zufall(s + i) * 10, l, k / 8))
      const br = (k: number) => 14 * Math.pow(Math.sin(Math.PI * Math.min(0.98, k / 8 + 0.06)), 0.7)
      const n = (k: number) => { const [a, b] = [p[Math.max(0, k - 1)], p[Math.min(8, k + 1)]]; const q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / q, (b[0] - a[0]) / q] }
      const seite = (v: number, bis = 1) => p.map((q, k) => { const [nx, ny] = n(k); return `L${z(q[0] + nx * br(k) * v * bis)} ${z(q[1] + ny * br(k) * v * bis)}` + (k % 3 === 1 ? `L${z(q[0] + nx * br(k) * v * 0.45)} ${z(q[1] + ny * br(k) * v * 0.45)}L${z(q[0] + nx * br(k) * v * bis + (p[Math.min(8, k + 1)][0] - q[0]) * 0.25)} ${z(q[1] + ny * br(k) * v * bis + (p[Math.min(8, k + 1)][1] - q[1]) * 0.25)}` : '') })
      const ader = p.map((q) => `L${z(q[0])} ${z(q[1])}`)
      const weg = (v: number, b = 1) => 'M' + ader.join('').slice(1) + [...seite(v, b)].reverse().join('') + 'z'
      return <g key={i}><Fl d={weg(1)} f={d ? G1 : G0} /><Fl d={weg(-1)} f={d ? G2 : G1} /><Li d={'M' + ader.join('').slice(1)} f={d ? G3 : G2} b={1.5} /></g>
    })}
  </g>
)
const schilf = (s: number): ReactNode => {
  const l = reihe(17, (i) => ({ x: -46 + i * 5.6 + zufall(s + i) * 4, h: 44 + zufall(s + i * 3) * 38, n: (zufall(s + i * 7) - 0.55) * 26 }))
  return (
    <g>
      <Fl d={l.map((q) => blattAuf(q.x, 4, 270 + q.n, q.h * 0.95, 2.1) + blattAuf(q.x, 4, 252 + q.n, q.h * 0.7, 2)).join('')} f={G0} />
      <Li d={l.filter((_, i) => i % 2).map((q) => `M${z(q.x)} 4q${z(q.n * 0.1)} ${z(-q.h * 0.6)} ${z(q.n * 0.5)} ${z(-q.h)}`).join('')} f={G2} b={1.6} />
      <Fl d={l.map((q) => blattAuf(q.x + 3, 4, 283 + q.n, q.h * 0.78, 1.8)).join('')} f={G1} /><Fl d={l.filter((_, i) => i % 3 === 0).map((q) => blattAuf(q.x + 4, 4, 291 + q.n, q.h * 0.62, 1.2)).join('')} f={G3} />
      <Li d={l.filter((_, i) => i % 4 === 1).map((q) => `M${z(q.x + q.n * 0.5)} ${z(4 - q.h - 1)}l${z(q.n * 0.05)} -11`).join('')} f={H.licht} b={4.4} rund />
    </g>
  )
}
const gumamela = (s: number): ReactNode => {
  const b = reihe(34, (i) => ({ x: -44 + zufall(s + i) * 74, y: 2 - Math.pow(zufall(s + i * 3), 0.8) * 46 }))
  const hoch = b.filter((q) => -q.y < 50 - Math.abs(q.x + 8) * 0.75)
  return (
    <g>
      <Fl d={reihe(26, (i) => { const x = -48 + zufall(s + i * 5) * 78; const y = 4 - zufall(s + i * 7) * (50 - Math.abs(x + 8) * 0.8); return blattAuf(x, y, 170 + zufall(i + s) * 200, 19, 7.5) }).join('') + 'M-46 6l8 -26l20 -18l22 4l16 18l6 22z'} f={G0} />
      {[[G1, 0], [G2, 1]].map(([f, k]) => <Fl key={k} d={hoch.filter((_, i) => i % 2 === k).map((q, i) => blattAuf(q.x, q.y, 200 + zufall(i + s) * 140, 15, 5) + blattAuf(q.x, q.y, 250 + zufall(i * 3 + s) * 120, 13, 4.6)).join('')} f={f as string} />)}
      {[[-30, -26], [-8, -43], [14, -28], [-14, -16]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${(i * 67 + s * 20) % 360})`}><Fl d={reihe(5, (k) => blatt(0, 0, k * 72, 9.5, 4)).join('')} f={BLUETE.grund} /><Fl d={reihe(5, (k) => blatt(0, 0, k * 72 + 9, 7.6, 1.7)).join('')} f={BLUETE.licht} /><circle r="2" fill={BLUETE.tief} /><Li d="M0 0q4 -3 8 -9" f={mische(N.dunkel, P.ocker.licht, 0.85)} b={1.3} rund /></g>)}
    </g>
  )
}
const felsen = (s: number): ReactNode => (
  <g transform={s % 2 ? 'scale(1.1 0.9)' : undefined}>
    <Fl d="M-62 6l5 -17l12 -9l7 -16l17 -9l18 3l12 12l22 5l12 31z" f={F.schatten} /><Fl d="M-38 -36l17 -9l18 3l12 12l-15 6l-19 -5zM-57 -11l12 -9l12 5l-8 9zM9 -30l22 5l6 13l-20 -3z" f={F.licht} /><Fl d="M-21 -29l19 5l5 17l-24 3zM17 -15l20 3l6 18h-28z" f={F.grund} /><Li d="M-31 -14l9 5l-3 9M4 -20l5 9M27 -10l-3 12" f={F.tief} b={1.2} />
    <Fl d={reihe(9, (k) => blattAuf(-30 + k * 1.6, -30, 235 + k * 11, 14 + zufall(s + k) * 6, 1.2)).join('') + reihe(7, (k) => blattAuf(24 + k, -21, 240 + k * 11, 12 + zufall(s + k * 3) * 5, 1.1)).join('')} f={G2} />
    <Fl d="M-24 -44q8 -4 16 -1q-6 4 -16 1zM12 -29q6 -2 12 1q-6 2 -12 -1z" f={G3} />
  </g>
)
const zaun = (s: number): ReactNode => (
  <g>
    <Fl d={[-56, -34, -12, 10].map((x, i) => `M${x} 6l${z(1 + zufall(s + i))} ${z(-42 - zufall(s + i * 3) * 8)}l3.400 -4l3.600 4.400l1 41.600z`).join('')} f={H.schatten} /><Fl d={[-56, -34, -12, 10].map((x, i) => `M${x + 5} 6l${z(1 + zufall(s + i))} ${z(-42 - zufall(s + i * 3) * 8)}l2 2.400l1 39.600z`).join('')} f={H.licht} />
    <Li d="M-66 -26q42 5 92 -3M-66 -12q42 -4 92 2" f={H.grund} b={4} /><Li d="M-66 -27.500q42 5 92 -3M-66 -13.500q42 -4 92 2" f={H.kante} b={0.900} />
    <Fl d={reihe(26, (i) => { const x = -58 + i * 3; return blattAuf(x, -16 - Math.sin(i * 0.5 + s) * 12, 190 + zufall(s + i) * 160, 11, 4) }).join('')} f={G1} /><Fl d={reihe(15, (i) => { const x = -56 + i * 5; return blattAuf(x, -17 - Math.sin(i * 0.83 + s) * 12, 210 + zufall(s + i * 3) * 120, 9, 3) }).join('')} f={G2} />
    <Fl d={reihe(9, (i) => blattAuf(-50 + i * 8, 6, 250 + zufall(s + i) * 40, 18, 1.700)).join('')} f={G0} />
  </g>
)
const boot = (s: number): ReactNode => {
  const f = stufen(mische(N.dunkel, [P.blau.grund, P.rot.grund, P.gruen.grund][Math.floor(s / 6) % 3], 0.8))
  return (
    <g>
      {/* ganzes Ruderboot: Bug links, Spiegelheck rechts, damit es auch mitten auf der Strecke vollständig ist */}
      <Fl d="M-14 -17h20v5h-20zM36 -16h18v5h-18z" f={H.licht} /><Fl d="M-14 -13h20v2h-20zM36 -12h18v2h-18z" f={H.schatten} />
      <Fl d="M-70 -34q10 24 34 32h118q9 -1 12 -19l3 -1q1 26 -9 36h-132q-16 -10 -26 -48z" f={f.schatten} /><Fl d="M-70 -34q10 18 34 25h118q8 -1 12 -13l2 0q-1 15 -10 21h-122q-26 -8 -34 -33z" f={f.grund} /><Fl d="M-74 -38l6 1q10 17 33 23h116q8 -1 12 -10l5 0q-3 13 -14 15h-120q-26 -7 -38 -29z" f={mische(N.dunkel, P.creme.licht, 0.8)} /><Fl d="M85 -9l8 -13l4 0q1 18 -7 28h-9z" f={f.schatten} />
      <circle cx="-48" cy="-12" r="3.400" fill={mische(N.dunkel, N.weiss, 0.9)} /><circle cx="-48.500" cy="-11.600" r="1.500" fill={N.dunkel} /><Li d="M-69 -36q-6 14 -20 18" f={H.kante} b={1.300} /><Li d="M20 -15l38 -15" f={H.licht} b={2.400} rund /><Fl d="M56 -31l15 -7l3 5l-14 6z" f={H.licht} />
    </g>
  )
}
const agave = (s: number): ReactNode => { const l = reihe(8, (i) => [-62 + i * 17 + zufall(s + i) * 9, 46 + zufall(s + i * 3) * 30]); return <g>{[1, 0].map((d) => <g key={d}><Fl d={l.filter((_, i) => i % 2 === d).map(([w, h]) => blattAuf(0, 4, 270 + w, h, 9)).join('')} f={d ? G0 : G1} />{!d && <Fl d={l.filter((_, i) => i % 2 === d).map(([w, h]) => blattAuf(1, 4, 272 + w, h * 0.94, 4)).join('')} f={G2} />}</g>)}</g> }

const LAND = [farn, null, gumamela, banane, null, zaun, schilf, felsen, null, agave]
const WASSER = [null, felsen, null, boot, null, schilf]
/** Vordergrund am Rand: laufende Nummer sorgt dafür, dass sich Nachbarn nie gleichen */
export function randDing(nummer: number, ufer: Ufer | undefined, linie: number): ReactNode {
  const l = ufer === 'strand' || ufer === 'fluss' ? WASSER : LAND
  const n = nummer + linie * 3
  return l[((n % l.length) + l.length) % l.length]?.(n) ?? null
}
