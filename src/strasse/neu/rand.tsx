// Dunkler Vordergrund an den Bildrändern jeder Station: jedes Mal etwas anderes, manchmal nichts. Fuß y = 0 (unterer Bildrand),
// die Mitte x = 0 liegt genau am Rand, sichtbar ist also vor allem die Seite x < 0 (für den linken Rand gespiegelt).
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { blatt, blattAuf, Fl, Li, reihe, stufen, z, zufall } from '../bauten/teile'
import { MEER } from './boote'
import { Felsblock } from './fels'
import type { Ufer } from './ufer'

const [G0, G1, G2, G3] = [mische(N.dunkel, P.gruen.schatten, 0.3), mische(N.dunkel, P.gruen.schatten, 0.55), mische(N.dunkel, P.gruen.grund, 0.72), mische(N.dunkel, P.gruen.licht, 0.68)]
const H = stufen(mische(N.dunkel, P.holz.grund, 0.62))
/** ausgeblichenes Treibholz */
const B = stufen(mische(N.dunkel, mische(P.holz.licht, P.creme.schatten, 0.5), 0.8))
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
/* Felsen: vier Formen aus denselben kantigen Blöcken wie überall (fels.tsx), nur dunkler */
const FV = stufen(mische(N.dunkel, mische(P.creme.schatten, N.asphalt, 0.45), 0.7))
const FM = stufen(mische(N.dunkel, mische(N.asphalt, P.petrol.schatten, 0.4), 0.78))
const Halme = ({ x, y, saat, n = 8, l = 15 }: { x: number; y: number; saat: number; n?: number; l?: number }) => <><Fl d={reihe(n, (k) => blattAuf(x + k * 1.5, y, 232 + (k * 76) / n, l + zufall(saat + k) * l * 0.4, 1.5)).join('')} f={G1} /><Fl d={reihe(n - 2, (k) => blattAuf(x + 1 + k * 1.6, y, 240 + (k * 70) / n, l * 0.8 + zufall(saat + k * 3) * 4, 1)).join('')} f={G3} /></>
const felsen = (s: number): ReactNode => <g><Felsblock x={16} y={6} b={62} h={40} saat={s + 2} s={FV} moos={0.75} /><Felsblock x={-24} y={7} b={52} h={27} saat={s + 5} s={FV} moos={0.6} /><Halme x={-2} y={-33} saat={s} /><Halme x={-46} y={5} saat={s + 4} n={9} l={19} /></g>
const steinplatten = (s: number): ReactNode => <g><Felsblock x={10} y={8} b={104} h={19} saat={s + 3} s={FV} moos={0.8} /><Felsblock x={22} y={-9} b={66} h={13} saat={s + 8} s={FV} moos={0.5} /><Halme x={-40} y={-8} saat={s} n={7} l={12} /><Halme x={-58} y={6} saat={s + 6} n={8} l={16} /></g>

/* Am Meer: alles steht im Wasser, mit weichem Schaum an der Wasserlinie (y ≈ −9) */
const [SCH, SPI] = [mische(N.dunkel, N.weiss, 0.86), mische(N.dunkel, MEER.schatten, 0.72)]
/** Schaumkragen: eine weiche Fläche mit Buchten, vorn breiter, dazu zwei abgelöste Flecken */
const Schaum = ({ von, bis, y = -8, saat }: { von: number; bis: number; y?: number; saat: number }) => {
  const n = 9
  const p = reihe(n + 1, (i) => [von + ((bis - von) * i) / n, zufall(saat + i * 2.3)])
  const h = (i: number) => Math.sin((Math.PI * (i + 0.3)) / (n + 0.6))
  const unten = [...p].reverse().map(([x, r], i) => `Q${z(x + (bis - von) / n / 2)} ${z(y + 1 + (3 + r * 5) * h(n - i))} ${z(x)} ${z(y + 1 + (1.5 + r * 2.4) * h(n - i))}`).join('')
  return <><Fl d={`M${von + 4} ${y + 5}h${bis - von - 8}l-9 9h${-(bis - von) + 26}z`} f={SPI} o={0.5} /><Fl d={`M${von} ${y + 1}Q${z((von + bis) / 2)} ${y - 3} ${bis} ${y + 1}` + unten + 'z'} f={SCH} /><Fl d={`M${von - 16} ${y + 5}q6 -2.400 13 -0.400q-6 2.600 -13 0.400zM${bis + 1} ${y + 6}q8 -2.800 16 -0.500q-8 3 -16 0.500z`} f={SCH} o={0.75} /></>
}
const riff = (s: number): ReactNode => <g><Felsblock x={14} y={-8} b={86} h={17} saat={s + 1} s={FM} moos={0.2} /><Felsblock x={-22} y={-7} b={36} h={27} saat={s + 6} s={FM} moos={0.35} /><Felsblock x={34} y={-6} b={30} h={21} saat={s + 9} s={FM} moos={0.2} /><Schaum von={-50} bis={62} saat={s} /></g>
const kiesel = (s: number): ReactNode => (
  <g>
    {[[24, 25, 20], [-14, 28, 25], [-42, 16, 13], [6, 17, 12], [46, 18, 14]].map(([x, b, h], i) => <g key={i} transform={`translate(${x} ${-7 + (i > 2 ? 2 : 0)})`}><Fl d={`M${-b} 1q${z(b * 0.02)} ${-h * 0.8} ${z(b * 0.62)} ${-h}q${z(b * 0.7)} ${z(-h * 0.22)} ${z(b * 1.1)} ${z(h * 0.42)}q${z(b * 0.32)} ${z(h * 0.3)} ${z(b * 0.28)} ${z(h * 0.58)}z`} f={FM.grund} /><Fl d={`M${-b} 1q${z(b * 0.02)} ${-h * 0.8} ${z(b * 0.62)} ${-h}q${z(-b * 0.18)} ${z(h * 0.5)} ${z(b * 0.1)} ${h}z`} f={FM.schatten} /><Fl d={`M${z(-b * 0.12)} ${z(-h * 0.96)}q${z(b * 0.6)} ${z(-h * 0.12)} ${z(b * 0.82)} ${z(h * 0.44)}q${z(-b * 0.36)} ${z(-h * 0.1)} ${z(-b * 0.82)} ${z(-h * 0.44)}z`} f={FM.licht} /><Fl d={reihe(5, (k) => { const [q, r] = [zufall(s + i * 5 + k), zufall(s + i * 3 + k * 7)]; const [a, c] = [(q - 0.5) * b * 1.1, -h * 0.12 - r * h * 0.26]; return `M${z(a)} ${z(c)}a1.300 1 0 1 0 2.600 0a1.300 1 0 1 0 -2.600 0z` }).join('')} f={FM.kante} o={0.7} /></g>)}
    <Schaum von={-60} bis={70} saat={s + 3} />
  </g>
)
const nadel = (s: number): ReactNode => <g><Felsblock x={18} y={-8} b={44} h={58} saat={s + 4} s={FM} moos={0.7} /><Felsblock x={-14} y={-7} b={40} h={24} saat={s + 7} s={FM} moos={0.4} /><Halme x={8} y={-62} saat={s} n={10} l={19} /><Halme x={-24} y={-29} saat={s + 5} n={6} l={11} /><Schaum von={-42} bis={48} saat={s + 1} /></g>
/** Gestrandeter Baum: ausgeblichener, schlanker Stamm, links der Wurzelteller mit Ausläufern, rechts Astgabeln; Sägefläche und Risse */
const treibholz = (s: number): ReactNode => (
  <g transform={s % 2 ? undefined : 'scale(-1 1)'}>
    <Li d="M-58 -16Q-70 -22 -74 -38M-59 -19Q-62 -34 -56 -47M-56 -20Q-48 -34 -46 -43M-62 -14Q-76 -16 -85 -25M-60 -10Q-74 -8 -83 -5" f={H.grund} b={4} rund /><Li d="M-57 -17Q-68.500 -23 -72.500 -38M-57.500 -20Q-60.500 -34 -54.500 -46.500M-55 -21Q-47 -34.500 -45 -42.500" f={B.licht} b={1.400} rund /><Li d="M-73 -30l-8 -3M-60 -38l-6 -4M-50 -34l5 -2" f={H.grund} b={1.800} rund />
    <Fl d="M-64 -8Q-68 -21 -56 -24Q-46 -23 -30 -21Q4 -19 34 -24L62 -31L64 -27L38 -17Q8 -9 -26 -9Q-50 -5 -64 -8z" f={B.grund} /><Fl d="M-64 -8Q-66 -13 -64 -17Q-40 -11 -8 -13Q20 -15 48 -23L64 -27L38 -17Q8 -9 -26 -9Q-50 -5 -64 -8z" f={H.schatten} /><Fl d="M-58 -23.500Q-46 -23 -30 -21Q4 -19 34 -24L62 -31l0.700 1.300Q30 -20 2 -17.500Q-30 -17 -58 -21z" f={B.licht} />
    <Li d="M-48 -17Q-24 -14 -4 -15.500M-34 -19.500Q-14 -17.500 4 -18M10 -16Q26 -18 40 -22M-54 -13q10 2 18 1.500" f={H.tief} b={0.900} rund />
    <Li d="M18 -21Q24 -36 38 -45M27 -31Q26 -42 20 -50M-14 -20Q-10 -30 -14 -39M60 -29l13 -9M58 -28l14 3" f={B.grund} b={3} rund /><Li d="M19.500 -22Q25.500 -36 39 -44.500M-12.700 -21Q-8.700 -30 -12.700 -38.500M60.500 -30l12 -8.500" f={B.licht} b={1.100} rund />
    <Fl d="M-17.500 -38.500a3.200 2 0 1 0 6.400 0a3.200 2 0 1 0 -6.400 0z" f={B.kante} /><Fl d="M-15.800 -38.500a1.500 0.900 0 1 0 3 0a1.500 0.900 0 1 0 -3 0z" f={H.licht} />
    {/* Seeschwalbe ruht sich auf dem Stamm aus */}
    <g transform="translate(2 -19)"><Li d="M-1.500 0v-4M1.500 0v-4" f={BLUETE.licht} b={0.900} /><Fl d="M-13 -5q4 -8 12 -8q3 -5 7 -3l5 2l-5 1.400q-1 6 -7 8q-6 1 -12 -0.400z" f={SCH} /><Fl d="M-16 -4.500q7 -7 16 -5.500q-4 5 -16 5.500z" f={mische(N.dunkel, N.betonS, 0.72)} /><Fl d="M0 -14.500q3 -3 7 -1.200l-1 1.400q-3 -0.800 -6 0.600z" f={N.dunkel} /></g>
    <Schaum von={-74} bis={36} y={-7} saat={s} />
  </g>
)
const oval = (l: [number, number, number, number][]) => l.map(([x, y, a, b]) => `M${z(x - a)} ${z(y)}a${z(a)} ${z(b)} 0 1 0 ${z(2 * a)} 0a${z(a)} ${z(b)} 0 1 0 ${z(-2 * a)} 0z`).join('')
/** Große Mangrove: Stelzwurzeln in klaren Bögen, darüber eine dichte, geschlossene Krone aus Ballen */
const mangrove = (s: number): ReactNode => {
  const ballen: [number, number, number, number][] = [[-38, -60, 21, 13], [-16, -73, 24, 16], [12, -79, 25, 17], [38, -68, 23, 15], [54, -56, 16, 10], [-2, -59, 32, 13], [26, -56, 30, 12]]
  const laub = (n: number, k: number, r: number, l: number, b: number) => ballen.flatMap(([x, y, a, c], i) => reihe(n, (j) => { const w = (j / n) * 6.283 + zufall(s + i * 5 + k) * 2; return blattAuf(x + Math.cos(w) * a * r, y + Math.sin(w) * c * r, (w * 180) / Math.PI - 20 + zufall(s + i + j * 3 + k) * 40, l, b) })).join('')
  const licht = (dx: number, dy: number, g: number) => oval(ballen.slice(0, 5).map(([x, y, a, c]) => [x + a * dx, y - c * dy, a * g, c * g * 0.9]))
  return (
    <g>
      <Li d="M2 -46Q-24 -40 -44 -5M0 -40Q-14 -34 -26 -4M-2 -34Q-7 -20 -10 -4M8 -47Q32 -42 52 -6M8 -40Q24 -34 34 -4M6 -34Q13 -20 17 -4M-24 -30Q-40 -28 -56 -6M30 -31Q46 -30 64 -7" f={H.tief} b={5.200} rund /><Li d="M2 -46Q-24 -40 -44 -5M0 -40Q-14 -34 -26 -4M8 -47Q32 -42 52 -6M8 -40Q24 -34 34 -4M6 -34Q13 -20 17 -4M30 -31Q46 -30 64 -7" f={H.grund} b={3.600} rund /><Li d="M10 -47Q33.500 -42 53 -7M10 -40Q25.500 -34 35 -5M8 -34Q14.500 -20 18 -5M32 -31.500Q47 -30 64.500 -8M3 -47.500Q-22 -42 -42 -8" f={H.licht} b={1.200} rund />
      <Li d="M4 -32V-60M3 -48Q-12 -56 -26 -60M6 -48Q22 -54 36 -60" f={H.schatten} b={8} rund /><Li d="M6.500 -34V-54" f={H.licht} b={1.600} rund />
      <Fl d={oval(ballen)} f={G0} /><Fl d={laub(13, 0, 0.98, 9, 4.4)} f={G0} />
      <Fl d={licht(0.12, 0.16, 0.82)} f={G1} /><Fl d={laub(9, 3, 0.72, 8, 3.600)} f={G1} /><Fl d={licht(0.28, 0.36, 0.52)} f={G2} /><Fl d={laub(5, 7, 0.45, 8, 3)} f={G2} />
      <Fl d={ballen.slice(0, 5).flatMap(([x, y, a, c], i) => reihe(5, (j) => blattAuf(x + a * (0.1 + zufall(s + i * 3 + j) * 0.55), y - c * (0.2 + zufall(s + i + j * 7) * 0.5), 200 + zufall(i * 3 + j + s) * 130, 7, 2.600))).join('')} f={G3} />
      <Schaum von={-60} bis={68} y={-6} saat={s + 2} />
    </g>
  )
}
/** Nipapalme: lange Wedel direkt aus dem Schlick */
const nipa = (s: number): ReactNode => {
  const w = reihe(8, (i) => ({ w: -62 + i * 17 + zufall(s + i) * 8, l: 62 + zufall(s + i * 3) * 26, x: (i - 3.5) * 2.6 }))
  const fieder = (q: (typeof w)[0], v: number, k0: number) => reihe(14, (k) => { const u = (k + 2) / 16; const [x, y] = stiel(q.x, -4, q.w, q.l, u); return blatt(x, y, q.w + v * (42 + u * 10), (19 - k0) * Math.sin(Math.PI * Math.min(1, u * 0.8 + 0.18)), 2.3 - k0 * 0.12) }).join('')
  return <g>{[1, 0].map((d) => <g key={d}><Fl d={w.filter((_, i) => i % 2 === d).map((q) => fieder(q, 1, 0) + fieder(q, -1, 0)).join('')} f={d ? G0 : G1} />{!d && <Fl d={w.filter((_, i) => i % 2 === d).map((q) => fieder(q, 1, 5)).join('')} f={G2} />}<Li d={w.filter((_, i) => i % 2 === d).map((q) => reihe(7, (k) => { const [x, y] = stiel(q.x, -4, q.w, q.l, k / 6); return `${k ? 'L' : 'M'}${z(x)} ${z(y)}` }).join('')).join('')} f={d ? G1 : H.licht} b={2} /></g>)}<Schaum von={-34} bis={36} y={-5} saat={s} /></g>
}
/** Reuse aus Bambuspfählen, Netz und Schwimmern */
const pfahlreuse = (s: number): ReactNode => {
  const p = reihe(8, (i) => [-62 + i * 18, 36 + zufall(s + i) * 14, (zufall(s + i * 3) - 0.5) * 5])
  return <g><Fl d={'M' + p.map(([x], i) => `${x} ${-30 + (i % 2) * 3}`).join('L') + 'L64 -7L-62 -7z'} f={mische(N.dunkel, MEER.licht, 0.7)} o={0.35} /><Li d={reihe(4, (k) => 'M' + p.map(([x], i) => `${x} ${z(-28 + k * 6 + (i % 2) * 2)}`).join('L')).join('') + reihe(28, (i) => `M${z(-60 + i * 4.500)} -28.500v21`).join('')} f={H.licht} b={0.6} /><Li d={p.map(([x, h, n]) => `M${x} -4l${z(n)} ${z(-h)}`).join('')} f={H.schatten} b={4} rund /><Li d={p.map(([x, h, n]) => `M${x + 1} -5l${z(n)} ${z(-h + 1)}`).join('')} f={H.kante} b={1.200} rund /><Schaum von={-72} bis={70} y={-6} saat={s} /></g>
}
/** Fahnenboje der Fischer mit Schwimmern an der Leine */
const fahnenboje = (s: number): ReactNode => <g><Li d="M-66 -9q18 5 34 1t32 -1" f={H.licht} b={1.300} /><Fl d={[-60, -45, -30].map((x, i) => `M${x} ${-8 + (i % 2) * 2}a5 4 0 1 0 10 0a5 4 0 1 0 -10 0z`).join('')} f={mische(N.dunkel, P.ocker.grund, 0.82)} /><Li d="M6 -8l5 -56" f={H.licht} b={2.400} rund /><Fl d="M11 -63q12 -5 25 1l-6 8l5 8q-13 -5 -23 0z" f={BLUETE.schatten} /><Fl d="M11 -63q12 -5 25 1l-6 8q-10 -4 -18.500 0z" f={BLUETE.grund} /><Fl d="M-13 -9q2 -14 20 -15q18 1 20 15q-20 7 -40 0z" f={mische(N.dunkel, P.ocker.grund, 0.82)} /><Fl d="M9 -24q16 2 18 15q-7 3 -13 3q2 -9 -5 -18z" f={mische(N.dunkel, P.ocker.licht, 0.88)} /><Schaum von={-22} bis={38} y={-8} saat={s} /></g>

/* Auf Wiesen */
const gabi = (s: number): ReactNode => { const l = reihe(8, (i) => ({ w: -58 + i * 16 + zufall(s + i) * 9, h: 34 + zufall(s + i * 3) * 32 })); return <g>{[1, 0].map((d) => l.filter((_, i) => i % 2 === d).map((q, i) => { const [x, y] = stiel(0, 4, q.w, q.h, 1); return <g key={`${d}${i}`}><Li d={`M0 5Q${z(x * 0.3)} ${z(y * 0.7)} ${z(x)} ${z(y)}`} f={d ? G0 : G1} b={2.600} /><g transform={`translate(${z(x)} ${z(y)}) rotate(${z(q.w * 1.2 + (q.w > 0 ? 30 : -30))})`}><Fl d="M0 9q-6 5 -11 0q-7 -9 -1 -19q5 -8 12 -15q7 7 12 15q6 10 -1 19q-5 5 -11 0z" f={d ? G0 : G1} /><Fl d="M0 9q5 5 11 0q7 -9 1 -19q-5 -8 -12 -15z" f={d ? G1 : G2} /><Li d="M0 8V-22M0 0l8 -6M0 0l-8 -6M0 -8l7 -6M0 -8l-7 -6" f={d ? G2 : G3} b={0.9} /></g></g> }))}</g> }
const maisreihe = (s: number): ReactNode => <g>{reihe(5, (i) => { const [x, h] = [-52 + i * 23, 58 + zufall(s + i) * 20]; return <g key={i} transform={`translate(${x} 5)`}><Li d={`M0 0v${z(-h)}`} f={G1} b={3.400} /><Fl d={reihe(6, (k) => { const v = k % 2 ? 1 : -1; const y = -h * (0.16 + k * 0.13); return `M0 ${z(y)}q${v * 13} ${-16} ${v * 27} ${-1 + zufall(s + i + k) * 9}q${-v * 12} -7 ${-v * 27} ${z(7 - zufall(s + i + k) * 9)}z` }).join('')} f={i % 2 ? G0 : G1} /><Fl d={reihe(3, (k) => { const y = -h * (0.29 + k * 0.26); return `M0 ${z(y)}q13 -16 27 0q-13 -8 -27 2z` }).join('')} f={G2} /><Fl d={reihe(5, (k) => blattAuf(0, -h + 2, 238 + k * 16, 15, 1.300)).join('')} f={mische(N.dunkel, P.ocker.grund, 0.72)} />{i % 2 === 0 && <><Fl d={`M2 ${z(-h * 0.5)}q8 -4 9 -17q-7 1 -9 9z`} f={mische(N.dunkel, P.ocker.licht, 0.82)} /><Fl d={`M1 ${z(-h * 0.5 + 2)}q9 0 11 -10q-8 2 -11 5z`} f={G3} /></>}</g> })}</g>
const zaun = (s: number): ReactNode => (
  <g>
    <Fl d={[-56, -34, -12, 10].map((x, i) => `M${x} 6l${z(1 + zufall(s + i))} ${z(-42 - zufall(s + i * 3) * 8)}l3.400 -4l3.600 4.400l1 41.600z`).join('')} f={H.schatten} /><Fl d={[-56, -34, -12, 10].map((x, i) => `M${x + 5} 6l${z(1 + zufall(s + i))} ${z(-42 - zufall(s + i * 3) * 8)}l2 2.400l1 39.600z`).join('')} f={H.licht} />
    <Li d="M-66 -26q42 5 92 -3M-66 -12q42 -4 92 2" f={H.grund} b={4} /><Li d="M-66 -27.500q42 5 92 -3M-66 -13.500q42 -4 92 2" f={H.kante} b={0.900} />
    <Fl d={reihe(26, (i) => { const x = -58 + i * 3; return blattAuf(x, -16 - Math.sin(i * 0.5 + s) * 12, 190 + zufall(s + i) * 160, 11, 4) }).join('')} f={G1} /><Fl d={reihe(15, (i) => { const x = -56 + i * 5; return blattAuf(x, -17 - Math.sin(i * 0.83 + s) * 12, 210 + zufall(s + i * 3) * 120, 9, 3) }).join('')} f={G2} />
    <Fl d={reihe(9, (i) => blattAuf(-50 + i * 8, 6, 250 + zufall(s + i) * 40, 18, 1.700)).join('')} f={G0} />
  </g>
)
const agave = (s: number): ReactNode => { const l = reihe(8, (i) => [-62 + i * 17 + zufall(s + i) * 9, 46 + zufall(s + i * 3) * 30]); return <g>{[1, 0].map((d) => <g key={d}><Fl d={l.filter((_, i) => i % 2 === d).map(([w, h]) => blattAuf(0, 4, 270 + w, h, 9)).join('')} f={d ? G0 : G1} />{!d && <Fl d={l.filter((_, i) => i % 2 === d).map(([w, h]) => blattAuf(1, 4, 272 + w, h * 0.94, 4)).join('')} f={G2} />}</g>)}</g> }

// Nachbarn in der Liste stehen auf der Strecke dicht beieinander: nie zwei Motive hintereinander
const LAND = [null, farn, null, gumamela, null, felsen, null, banane, null, zaun, null, gabi, null, agave, null, maisreihe, null, steinplatten, null]
const FLUSS = [null, schilf, null, treibholz, null, nipa, null]
// Am offenen Meer nie Schilf oder Rohrkolben
const MEERRAND = [null, treibholz, null, kiesel, null, fahnenboje, null, mangrove, null, riff, null, pfahlreuse, null, nadel, null]
/** Vordergrund am Rand: laufende Nummer sorgt dafür, dass sich Nachbarn nie gleichen */
export function randDing(nummer: number, ufer: Ufer | undefined, linie: number): ReactNode {
  const l = ufer === 'strand' ? MEERRAND : ufer === 'fluss' ? FLUSS : LAND
  const n = nummer + linie * 4
  const ding = l[((n % l.length) + l.length) % l.length]?.(n)
  // Im Wasser ganz zu sehen: die Wasserlinie liegt über dem Bildrand
  return ding ? <g transform={ufer === 'strand' ? 'translate(0 -15)' : ufer === 'fluss' && ding && l[n % l.length] !== schilf ? 'translate(0 -11)' : undefined}>{ding}</g> : null
}
