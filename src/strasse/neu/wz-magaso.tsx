// Kabankalan nach Fotos: die Mag-aso-Fälle. Eine Wand aus hellem Kalksinter, der wie Vorhänge herabhängt, darüber dichter Wald.
// Links ein schleierfeiner Fall über einen Felsbauch, rechts der kräftigere, der schräg kommt. Unten ein milchig türkises Becken,
// davor Sinterstufen; am Hang eine lange Treppe mit rotbraunem Geländer. Der Name kommt von „aso“ (Rauch): der feine Nebel.
import type { ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { blattAuf, Fl, LAMPE, Li, re, reihe, stufen, Text, z, zufall } from '../bauten/teile'
import { Farn, Felsblock, FELS_HELL, FELS_NASS, Gischt, ImWasser, Stroemung, WASSER, type Strang } from './fels'
import { Busch, graeser, HAUT, Krone, LAUB, LAUB_KUEHL, LAUB_WARM, Mensch, Palme, stamm, STAMM } from './natur'
import { NurNacht, NurTag } from './spaet'
import { putzflecken } from './verwitterung'

const SINTER = stufen(mische(mische(P.ocker.schatten, P.creme.schatten, 0.5), P.holz.licht, 0.16))
const FEUCHT = stufen(mische(SINTER.schatten, mische(P.gruen.schatten, N.asphalt, 0.4), 0.42))
const GRAUSINTER = stufen(mische(SINTER.licht, FELS_HELL.grund, 0.55))
const TUERKIS = stufen(ton(mische(P.petrol.licht, N.glas, 0.42), 0.03, 1.35))
const GELAENDER = P.terra.schatten
const NEBEL = 'magaso-nebel'

/** Sintervorhang: hängt von o bis u, unten rund ausgewaschen, längs gestreift, oben bemoost */
function Vorhangfels({ x, o, u, b, saat, s = SINTER, moos = true }: { x: number; o: number; u: number; b: number; saat: number; s?: typeof SINTER; moos?: boolean }) {
  const h = u - o
  const q = (k: number) => zufall(saat * 2.3 + k * 1.7)
  const kante = (v: number, k: number) => reihe(7, (i) => { const t = i / 6; return [x + v * (b / 2) * (0.72 + 0.34 * Math.sin(t * 2.6 + 0.2) + (q(i + k) - 0.5) * 0.16), o + h * 0.88 * t] as const })
  const [l, r] = [kante(-1, 3), kante(1, 23)]
  const zug = (p: readonly (readonly [number, number])[]) => p.map(([a, c]) => `${z(a)} ${z(c)}`).join('L')
  const wulst = (k: 0 | 1) => reihe(Math.max(2, Math.round((b * h) / 1100)), (i) => { const w = b * (0.2 + q(i + 300) * 0.24); const [a, c] = [x - b * 0.36 + q(i + 310) * (b * 0.72 - w), o + h * (0.24 + (0.62 * (i + q(i + 320))) / Math.max(2, Math.round((b * h) / 1100)))]; return k ? `M${z(a)} ${z(c)}q${z(w * 0.3)} 3.600 ${z(w * 0.55)} 2.200t${z(w * 0.45)} -1.200q${z(-w * 0.2)} -1.600 ${z(-w * 0.5)} -0.400t${z(-w * 0.5)} -0.600z` : `M${z(a)} ${z(c + 0.6)}q${z(w * 0.3)} 7 ${z(w * 0.55)} 5t${z(w * 0.45)} -3.800q${z(-w * 0.3)} 1.800 ${z(-w * 0.45)} 1.400t${z(-w * 0.55)} -2.600z` }).join('')
  const unten = `Q${z(x + b * 0.42)} ${z(u)} ${z(x + b * 0.2)} ${z(u - h * 0.02)}t${z(-b * 0.22)} ${z(h * 0.015)}t${z(-b * 0.2)} ${z(-h * 0.02)}Q${z(x - b * 0.44)} ${z(u - h * 0.01)} ${z(l[6][0])} ${z(l[6][1])}`
  const streif = (n: number, k: number, br: number) => reihe(n, (i) => { const a = (q(i * 3 + k) - 0.5) * 0.82; const [y0, y1] = [o + h * (0.06 + q(i + k + 5) * 0.34), o + h * (0.55 + q(i + k + 9) * 0.38)]; const w = br * (0.6 + q(i + k + 13) * 0.8); const bauch = b * a * 0.16; return `M${z(x + b * a * 0.86)} ${z(y0)}q${z(bauch + w)} ${z((y1 - y0) * 0.5)} ${z(w * 0.3)} ${z(y1 - y0)}q${z(bauch - w * 1.2)} ${z(-(y1 - y0) * 0.5)} ${z(-w * 0.3)} ${z(-(y1 - y0))}z` }).join('')
  return (
    <g>
      <Fl d={`M${z(l[0][0])} ${z(l[0][1])}L${zug(r)}${unten}L${zug([...l].reverse())}z`} f={s.grund} />
      <Fl d={`M${zug(l)}L${zug([...l].reverse().map(([a, c], i) => [a + b * (0.13 + 0.09 * q(i + 60)), c] as const))}z`} f={s.schatten} />
      <Fl d={`M${zug(r)}L${zug([...r].reverse().map(([a, c], i) => [a - b * (0.1 + 0.12 * q(i + 80)), c] as const))}z`} f={s.licht} />
      <Fl d={streif(Math.round(b / 9) + 1, 100, 3.4)} f={s.schatten} o={0.7} /><Fl d={streif(Math.round(b / 12) + 1, 140, 3)} f={s.licht} o={0.9} /><Fl d={streif(Math.round(b / 16), 180, 1.3)} f={s.tief} o={0.6} />
      {/* Wülste: das Wasser lagert Kalk in runden Lippen ab, jede wirft einen kleinen Schatten; dazwischen Moos */}
      <Fl d={putzflecken(x - b * 0.34, o + h * 0.12, b * 0.62, h * 0.6, Math.max(2, Math.round((b * h) / 900)), saat)} f={mische(s.schatten, LAUB.grund, 0.4)} o={0.5} />
      <Fl d={wulst(0)} f={s.tief} o={0.7} /><Fl d={wulst(1)} f={s.kante} />
      <Fl d={`M${z(l[6][0] + 1)} ${z(l[6][1] - 1)}Q${z(x - b * 0.44)} ${z(u - h * 0.01)} ${z(x - b * 0.22)} ${z(u - h * 0.03)}t${z(b * 0.24)} ${z(h * 0.02)}t${z(b * 0.22)} ${z(-h * 0.02)}l${z(-b * 0.1)} ${z(-h * 0.05)}q${z(-b * 0.2)} ${z(h * 0.04)} ${z(-b * 0.36)} ${z(h * 0.01)}t${z(-b * 0.24)} ${z(-h * 0.04)}z`} f={s.tief} o={0.8} />
      {moos && <><Fl d={reihe(Math.round(b / 5), (i) => { const a = l[0][0] + ((r[0][0] - l[0][0]) * (i + 0.3)) / Math.round(b / 5); return blattAuf(a, o - 1, 90 + (q(i + 200) - 0.5) * 30, 7 + q(i + 210) * h * 0.13, 5) }).join('')} f={LAUB.schatten} /><Fl d={reihe(Math.round(b / 6), (i) => { const a = l[0][0] + ((r[0][0] - l[0][0]) * (i + 0.6)) / Math.round(b / 6); return blattAuf(a, o - 1.500, 90 + (q(i + 230) - 0.5) * 40, 5 + q(i + 240) * h * 0.08, 4) }).join('')} f={LAUB_WARM.licht} /></>}
    </g>
  )
}

const STRAENGE: Strang[] = [
  [[-37, -159, 3.500], [-34, -128, 5], [-26, -92, 6.500], [-23, -64, 7], [-23, -17, 8.5]],
  [[-20, -146, 0.500], [-15, -118, 1.700], [-11, -80, 2.400], [-9, -17, 3]],
  [[68, -150, 7], [67, -124, 9], [65.500, -86, 12], [64.500, -56, 14], [64, -14, 17]],
]
const SCHLEIER: Strang = [[-46, -138, 0.400], [-43, -106, 1.300], [-41, -70, 1.800], [-41, -17, 2.400]]

type Paar = readonly [number, number]
const am = (p: Strang, t: number): [number, number, number] => { const y = p[0][1] + (p[p.length - 1][1] - p[0][1]) * t; const i = Math.min(p.length - 1, Math.max(1, p.findIndex((q) => q[1] >= y - 0.01))); const [a, b] = [p[i - 1], p[i]]; const u = (y - a[1]) / Math.max(0.1, b[1] - a[1]); return [a[0] + (b[0] - a[0]) * u, y, a[2] + (b[2] - a[2]) * u] }
/** weiche offene Kurve durch die Punkte */
const weich = (l: readonly Paar[]) => l.slice(1).map((q, i) => { const n = l[i + 2]; return n ? `Q${z(q[0])} ${z(q[1])} ${z((q[0] + n[0]) / 2)} ${z((q[1] + n[1]) / 2)}` : `L${z(q[0])} ${z(q[1])}` }).join('')
/** Fallendes Wasser als Schleier: durchscheinender Grund, darin viele feine helle Fäden, die nach unten auffächern */
function Schleier({ p, saat, kraft = 1 }: { p: Strang; saat: number; kraft?: number }) {
  const linie = (u: number, t0: number, t1: number, r = 0): Paar[] => reihe(7, (i) => { const [x, y, b] = am(p, t0 + ((t1 - t0) * i) / 6); return [x + b * u + (i && i < 6 ? (zufall(saat + u * 30 + i) - 0.5) * r : 0), y] })
  const band = (a: number, b: number, t0 = 0, t1 = 1, r = 0) => { const [l, m] = [linie(a, t0, t1, r), linie(b, t0, t1, r).reverse()]; return `M${z(l[0][0])} ${z(l[0][1])}${weich(l)}L${z(m[0][0])} ${z(m[0][1])}${weich(m)}z` }
  const breit = p[p.length - 1][2]
  const n = Math.max(2, Math.round(breit * 0.95))
  const faden = (k: number, w: number) => reihe(n, (i) => { const u = -0.92 + (1.84 * (i + zufall(saat + k + i * 1.7))) / n; const t0 = zufall(saat + k * 3 + i * 2.3) * 0.4; const t1 = Math.min(1, t0 + 0.35 + zufall(saat + k * 5 + i) * 0.55); const d = (w * (0.5 + zufall(saat + k + i * 5))) / breit; const l = linie(u, t0, t1); const spitz = (v: number) => l.map(([x, y], i): Paar => [x + v * d * breit * Math.sin(Math.PI * (0.06 + (i / 6) * 0.86)), y]); const m = spitz(-1).reverse(); return `M${z(l[0][0])} ${z(l[0][1])}${weich([l[0], ...spitz(1)])}L${z(m[0][0])} ${z(m[0][1])}${weich(m)}z` }).join('')
  const [ox, oy, ob] = p[0]
  return (
    <g>
      <Fl d={band(-1.12, 1.14, 0, 1, 1)} f={WASSER.grund} o={0.6 + kraft * 0.25} /><Fl d={band(-1, -0.42, 0.04, 1, 1)} f={WASSER.schatten} o={0.7} /><Fl d={band(-0.3, 0.94, 0, 1, 1)} f={WASSER.licht} o={0.9} />
      <Fl d={faden(1, 0.9)} f={WASSER.schatten} o={0.8} /><Fl d={faden(5, 1.1)} f={WASSER.kante} /><Fl d={faden(9, 1.2)} f={N.weiss} /><Fl d={faden(13, 0.8)} f={N.weiss} />
      {ob > 3 && <Fl d={`M${z(ox - ob * 1.2)} ${z(oy + 2)}q${z(ob * 0.5)} -4 ${z(ob * 1.2)} -3t${z(ob * 1.2)} 2.500q${z(-ob * 0.5)} 2.500 ${z(-ob)} 1.500t${z(-ob * 1.400)} -1z`} f={N.weiss} />}
    </g>
  )
}

/** Das bewegte Wasser: Strähnen und zwei langsam ziehende Nebelschwaden, eine eigene kleine Ebene */
export const MagasoStroemung = () => (
  <g>
    <Stroemung straenge={[...STRAENGE, SCHLEIER]} saat={5} />
    <g className="nebelt"><ellipse cx="60" cy="-28" rx="40" ry="15" fill={`url(#${NEBEL})`} /><ellipse cx="-20" cy="-24" rx="30" ry="11" fill={`url(#${NEBEL})`} /><ellipse cx="40" cy="-48" rx="34" ry="13" fill={`url(#${NEBEL})`} /></g>
  </g>
)

/** Treppenlauf aus Betonstufen mit Geländer von (x0, y0) unten nach (x1, y1) oben */
function Lauf({ x0, y0, x1, y1, b = 13 }: { x0: number; y0: number; x1: number; y1: number; b?: number }) {
  const n = Math.round((y0 - y1) / 3.6)
  const [dx, dy] = [(x1 - x0) / n, (y1 - y0) / n]
  const BET = stufen(mische(N.betonS, P.creme.schatten, 0.4))
  const seite = (a: number) => `M${z(x0 + a)} ${z(y0)}L${z(x1 + a)} ${z(y1)}`
  const v = dx > 0 ? 1 : -1
  return (
    <g>
      <Fl d={`M${x0 - b / 2 - 1} ${y0 + 2}L${x1 - b / 2 - 1} ${y1 + 2}h${b + 2}L${x0 + b / 2 + 1} ${y0 + 2}z`} f={BET.tief} />
      <Fl d={reihe(n, (i) => re(x0 + dx * i - b / 2, y0 + dy * (i + 1), b, -dy * 0.62)).join('')} f={BET.licht} /><Fl d={reihe(n, (i) => re(x0 + dx * i - b / 2, y0 + dy * (i + 0.38), b, -dy * 0.38)).join('')} f={BET.schatten} />
      <g transform="translate(0 -9)"><Li d={seite(-v * b * 0.5) + seite(v * b * 0.5)} f={GELAENDER} b={1.300} /></g><g transform="translate(0 -5)"><Li d={seite(-v * b * 0.5) + seite(v * b * 0.5)} f={GELAENDER} b={0.800} /></g>
      <Li d={reihe(Math.ceil(n / 3) + 1, (i) => { const t = Math.min(1, (i * 3) / n); return [-1, 1].map((s) => `M${z(x0 + (x1 - x0) * t + (s * b) / 2)} ${z(y0 + (y1 - y0) * t)}v-9.500`).join('') }).join('')} f={ton(GELAENDER, -0.04)} b={1.100} />
    </g>
  )
}
const Podest = ({ x, y, b, zaun }: { x: number; y: number; b: number; zaun?: boolean }) => { const s = stufen(mische(N.betonS, P.creme.schatten, 0.4)); return <g><Fl d={re(x - b / 2, y - 1, b, 6)} f={s.schatten} /><Fl d={re(x - b / 2 - 1, y - 2.500, b + 2, 2.800)} f={s.kante} /><Fl d={re(x - b / 2, y + 4, b, 1)} f={s.tief} />{zaun && <Li d={`M${x - b / 2} ${y - 12}h${b}M${x - b / 2} ${y - 7.500}h${b}` + reihe(4, (i) => `M${z(x - b / 2 + (i * b) / 3)} ${y - 2}v-10.500`).join('')} f={GELAENDER} b={1.100} />}</g> }

/** Urwaldbaum am Rand der Wand: heller, schlanker Stamm */
const Waldstamm = ({ x, y, h, n = 0 }: { x: number; y: number; h: number; n?: number }) => <><Fl d={stamm([[x, y, 2.600], [x + n * 0.4, y - h * 0.5, 1.700], [x + n, y - h, 1.100]])} f={STAMM.grund} /><Fl d={stamm([[x + 1.500, y, 0.700], [x + n * 0.4 + 1, y - h * 0.5, 0.500], [x + n + 0.600, y - h, 0.400]])} f={STAMM.kante} /></>

/** Milchig türkises Becken mit hellem Sinterrand, hinten dunkler unter der überhängenden Wand */
const Becken = ({ kinder }: { kinder?: ReactNode }) => (
  <g>
    <Fl d="M-104 -10q-8 -14 14 -19q46 -7 94 -6t84 6q24 4 22 14q-2 16 -26 24q-30 8 -62 5q-34 5 -70 2q-46 -4 -56 -26z" f={FELS_NASS.schatten} />
    <Fl d="M-97 -13q-4 -10 14 -14q42 -6 88 -5.500t80 6q20 4 17 12q-6 8 -20 9q2 7 -18 10q-22 4 -40 0q-26 6 -50 3q-20 2 -36 -4q-10 1 -16 -5q-14 -2 -19 -11.500z" f={SINTER.kante} />
    <Fl d="M-94 -14q-3 -9 14 -12.500q42 -6 84 -5.500t78 6q18 3.500 15 11q-6 7 -20 8q1 6 -18 9q-22 3.500 -40 0q-26 5.500 -50 2.500q-19 2 -34 -3.500q-10 1 -16 -5q-10 -2 -13 -10z" f={TUERKIS.grund} />
    <Fl d="M-88 -20q4 -6 26 -9q36 -4.500 76 -4t70 5q16 3 18 8q-30 -6 -90 -7t-100 7z" f={TUERKIS.tief} /><Fl d="M-84 -19q6 -4 28 -6q30 -3 68 -3t62 4q14 2 18 5q-32 -3 -84 -3.500t-92 3.500z" f={TUERKIS.schatten} />
    <Fl d="M-70 0q40 -5 88 -3t78 -6q-6 7 -28 10q-46 6 -100 3.500q-24 -1 -38 -4.500z" f={TUERKIS.licht} o={0.8} /><Fl d="M-40 2q34 -3 66 -1.500t52 -3q-8 4 -24 5.500q-44 3.500 -94 -1z" f={TUERKIS.kante} o={0.7} />
    <Fl d={reihe(13, (i) => { const [x, y, w] = [-78 + zufall(i * 3.1) * 160, -21 + zufall(i * 5.7) * 20, 7 + zufall(i * 2.3) * 11]; return `M${z(x)} ${z(y)}q${z(w / 2)} -1.200 ${z(w)} 0q${z(-w / 2)} 0.800 ${z(-w)} 0z` }).join('')} f={N.weiss} o={0.75} />
    {kinder}
  </g>
)

export function MagasoFaelle() {
  const K = stufen(mische(LAUB.tief, LAUB_KUEHL.dunkel, 0.4))
  return (
    <g>
      <defs><radialGradient id={NEBEL}><stop offset="0" stopColor={N.weiss} stopOpacity="0.62" /><stop offset="0.55" stopColor={N.weiss} stopOpacity="0.26" /><stop offset="1" stopColor={N.weiss} stopOpacity="0" /></radialGradient></defs>
      {/* ---- bewaldete Hügelschultern: die Schlucht ist in einen Rücken eingeschnitten, der zu beiden Seiten ausläuft ---- */}
      <Fl d="M-226 6q8 -34 40 -52q30 -34 66 -44v96zM232 6q-10 -26 -38 -44q-24 -40 -66 -58v102z" f={LAUB.tief} />
      <Krone saat={71} s={LAUB_KUEHL} lappen={8} ballen={[[-166, -88, 26, 22], [-190, -56, 26, 20], [172, -84, 26, 24], [198, -48, 26, 20]]} />
      <Krone saat={77} s={LAUB} lappen={6} ballen={[[-208, -24, 22, 17], [-182, -26, 20, 18], [-172, -58, 16, 13], [208, -20, 22, 15], [184, -28, 18, 18]]} /><Krone saat={83} s={LAUB_WARM} lappen={5} ballen={[[-196, -8, 18, 9], [-222, -5, 12, 7], [224, -5, 14, 7], [192, -7, 18, 9]]} />
      <Fl d={graeser(-228, -150, 6, 8, 41, 0.5) + graeser(172, 234, 6, 8, 47, 0.5)} f={LAUB.licht} />
      {/* ---- Wald hinter und über der Schlucht ---- */}
      <Krone saat={61} s={LAUB_KUEHL} lappen={9} ballen={[[-138, -92, 34, 30], [-108, -128, 34, 30], [-72, -156, 30, 24], [-30, -178, 30, 22], [16, -170, 28, 20], [58, -186, 34, 22], [98, -166, 28, 24], [128, -142, 28, 28], [152, -104, 28, 34]]} />
      <g transform="translate(-98 -120)"><Palme h={84} neig={-10} saat={8} s={LAUB} g={0.82} /></g><g transform="translate(116 -140)"><Palme h={62} neig={9} saat={12} s={LAUB} g={0.76} /></g>
      <Fl d="M-168 4q-6 -60 18 -92q30 -44 62 -60h170q46 14 62 58q14 36 10 94z" f={K.grund} />
      {/* ---- Sinterwand: dunkler Grund, davor hängende Vorhänge ---- */}
      <Fl d="M-88 -20q-6 -60 8 -100q10 -30 30 -40h118q28 8 34 44q10 50 4 96z" f={FEUCHT.tief} />
      <Vorhangfels x={16} o={-163} u={-60} b={42} saat={3} s={FEUCHT} /><Vorhangfels x={-68} o={-140} u={-44} b={32} saat={5} s={FEUCHT} /><Vorhangfels x={92} o={-150} u={-38} b={34} saat={9} s={FEUCHT} />
      <Vorhangfels x={40} o={-158} u={-66} b={34} saat={13} s={GRAUSINTER} /><Vorhangfels x={-50} o={-150} u={-56} b={30} saat={15} /><Vorhangfels x={8} o={-150} u={-48} b={26} saat={19} s={FEUCHT} /><Vorhangfels x={70} o={-154} u={-46} b={36} saat={27} />
      {/* der Bauch, über den der linke Fall läuft */}
      <Vorhangfels x={-25} o={-157} u={-60} b={52} saat={21} s={GRAUSINTER} />
      {/* Höhlung unter der Wand, Tropfsteine an der Kante */}
      <Fl d="M-88 -26h182v16h-182z" f={mische(FELS_NASS.dunkel, P.petrol.schatten, 0.25)} /><Fl d="M-86 -22q2 -22 20 -24q14 6 24 -8q16 -8 34 2q14 10 30 0q16 -4 30 6q22 -2 32 6q14 4 14 18z" f={mische(FELS_NASS.dunkel, P.petrol.schatten, 0.25)} />
      <Fl d={reihe(15, (i) => { const x = -70 + i * 11.500; const h = 5 + zufall(i * 3.3) * 11; const y = -50 + Math.sin(i * 0.9) * 4; return `M${z(x - 2.500)} ${z(y - 3)}h5l-1.600 ${z(h)}q-0.900 1.500 -1.800 0z` }).join('')} f={SINTER.schatten} /><Fl d={reihe(15, (i) => { const x = -69 + i * 11.500; const h = 4 + zufall(i * 3.3) * 10; const y = -50 + Math.sin(i * 0.9) * 4; return `M${z(x)} ${z(y - 3)}h1.600l-0.800 ${z(h)}z` }).join('')} f={SINTER.licht} />

      {/* ---- Wasser ---- */}
      <Schleier p={SCHLEIER} saat={8} kraft={0} />{STRAENGE.map((p, i) => <Schleier key={i} p={p} saat={i * 5 + 3} kraft={i === 2 ? 1 : 0.2} />)}

      {/* ---- Bewuchs an der oberen Kante und an den Seiten, Lianen ---- */}
      <Waldstamm x={-84} y={-118} h={46} n={6} /><Waldstamm x={102} y={-128} h={40} n={-5} /><Waldstamm x={-2} y={-152} h={34} n={4} />
      <Krone saat={11} s={LAUB} lappen={7} ballen={[[-62, -166, 22, 13], [-6, -168, 24, 14], [36, -172, 26, 14], [104, -160, 24, 17]]} />
      <Krone saat={23} s={LAUB_WARM} lappen={6} ballen={[[-88, -142, 24, 18], [18, -162, 15, 8], [122, -128, 22, 20]]} />
      <Li d="M-76 -132q-4 30 2 56M-58 -148q-3 16 0 34M28 -158q3 26 -2 50M100 -140q4 30 -2 62M92 -142q-2 14 1 30" f={LAUB.schatten} b={1.100} /><Fl d={reihe(22, (i) => { const [x, y] = [[-75, -120 + i * 2], [27, -150 + i * 2], [101, -132 + i * 2.300]][i % 3]; return blattAuf(x, y, i % 2 ? 30 : 150, 5.500, 2.600) }).join('')} f={LAUB.licht} />
      <Farn x={-74} y={-92} g={1.100} saat={3} v={-0.6} /><Farn x={20} y={-104} g={0.900} saat={5} v={0.3} /><Farn x={90} y={-84} g={1.100} saat={7} v={0.7} /><Farn x={-60} y={-66} g={0.900} saat={9} v={-0.3} /><Farn x={26} y={-66} g={0.800} saat={11} />

      {/* ---- Hang rechts mit der langen Treppe ---- */}
      <Fl d="M90 8q4 -44 22 -62q16 -44 44 -60q14 20 15 60t-3 62z" f={LAUB_KUEHL.dunkel} />
      <Krone saat={31} s={LAUB_KUEHL} lappen={7} ballen={[[160, -84, 20, 26], [112, -76, 18, 22], [156, -24, 20, 22], [104, -26, 17, 22]]} /><Krone saat={33} s={LAUB} lappen={5} ballen={[[134, -98, 14, 11], [118, -50, 17, 15], [138, -26, 16, 13], [164, -58, 14, 14], [128, -4, 18, 9]]} />
      <Lauf x0={122} y0={-88} x1={152} y1={-126} b={10} /><Podest x={118} y={-88} b={24} zaun /><Lauf x0={152} y0={-46} x1={124} y1={-86} b={11.500} /><Podest x={152} y={-45} b={27} zaun /><Lauf x0={118} y0={6} x1={147} y1={-43} />
      <Krone saat={37} s={LAUB_WARM} lappen={6} ballen={[[162, -130, 18, 13], [132, -138, 16, 11]]} /><Farn x={100} y={-46} g={1.200} saat={13} v={0.4} /><Farn x={134} y={-62} g={0.900} saat={15} /><Farn x={164} y={-20} g={1.200} saat={17} v={0.3} /><Farn x={136} y={-4} g={1} saat={19} v={0.4} />
      <NurTag><Mensch x={151} y={-47.500} g={0.8} hemd={P.rot.licht} hose={P.blau.schatten} haar="lang" saat={3} spiegel /><Mensch x={139} y={-65} g={0.76} hemd={P.ocker.licht} hose={P.petrol.schatten} pose="geht" saat={5} spiegel /><Mensch x={116} y={-90.500} g={0.76} hemd={N.weiss} hose={P.blau.grund} pose="winkt" saat={6} /></NurTag>
      <NurNacht><Fl d={[[112, -8], [143, -60], [109, -102], [150, -132]].map(([x, y]) => `M${x - 1.800} ${y}a1.800 1.800 0 1 0 3.600 0a1.800 1.800 0 1 0 -3.600 0z`).join('')} f={LAMPE} /></NurNacht>

      {/* ---- Hang links ---- */}
      <Krone saat={41} s={LAUB} lappen={7} ballen={[[-150, -58, 26, 28], [-112, -74, 26, 28], [-136, -20, 30, 22], [-104, -34, 20, 22]]} />
      <g transform="translate(-128 0)"><Palme h={118} neig={-8} saat={3} s={LAUB_KUEHL} /></g>

      {/* ---- Becken mit Badenden ---- */}
      <g transform="translate(0 4) scale(1.240 0.700)"><Becken /></g>
      <Gischt x={-24} y={-16} b={34} saat={4} h={5} /><Gischt x={64} y={-13} b={48} saat={9} h={7.500} />
      <Li d="M-52 -10q28 4 56 0M-62 -7q38 6 76 0M30 -7q34 5 68 0M22 -4q42 6 84 0" f={TUERKIS.kante} b={0.900} o={0.9} />
      <ellipse cx="48" cy="-26" rx="66" ry="24" fill={`url(#${NEBEL})`} /><ellipse cx="64" cy="-44" rx="40" ry="30" fill={`url(#${NEBEL})`} /><ellipse cx="-22" cy="-28" rx="34" ry="17" fill={`url(#${NEBEL})`} />
      <NurTag>
        <ImWasser x={0} y={-7} tief={9} id="mag-a"><Mensch g={0.84} hemd={P.rot.licht} hose={P.blau.schatten} pose="winkt" saat={1} /></ImWasser>
        <ImWasser x={13} y={-5} tief={12} id="mag-b"><Mensch g={0.84} hemd={HAUT[1]} hose={P.blau.schatten} saat={1} spiegel /></ImWasser>
        <ImWasser x={-58} y={-4} tief={11} id="mag-c"><Mensch g={0.86} hemd={P.ocker.licht} hose={P.blau.schatten} haar="lang" saat={4} /></ImWasser>
        <ImWasser x={92} y={-3} tief={10} id="mag-d"><Mensch g={0.7} hemd={P.blau.licht} hose={P.blau.schatten} haar="zopf" pose="winkt" saat={5} spiegel /></ImWasser>
        <g transform="translate(-36 -2)"><ellipse cx="0" cy="0" rx="8" ry="3" fill={P.rot.licht} /><ellipse cx="0" cy="-0.6" rx="4.400" ry="1.400" fill={TUERKIS.schatten} /><Fl d="M-3 -1q0 -6 3 -6t3 6z" f={HAUT[0]} /><circle cx="0" cy="-9" r="2.600" fill={HAUT[0]} /><Fl d="M-2.800 -9q0 -3.500 2.800 -3.500t2.800 3.500l-1.200 -1.500h-3.200z" f="#2a2320" /></g>
      </NurTag>

      {/* ---- Felsen und Sinterstufen am vorderen Rand ---- */}
      <Felsblock x={-96} y={6} b={36} h={27} saat={5} s={FELS_HELL} moos={0.8} /><Felsblock x={-74} y={11} b={24} h={15} saat={9} s={FELS_HELL} moos={0.3} />
      {([[-52, 14, 26, 13], [-31, 16, 20, 8], [-10, 17, 28, 12], [12, 17, 18, 7], [31, 17, 27, 14], [52, 16, 20, 8], [68, 15, 20, 12]] as const).map(([x, y, b, h], i) => <Felsblock key={x} x={x} y={y} b={b} h={h} saat={i * 4 + 31} s={i % 3 === 1 ? SINTER : FELS_HELL} moos={i % 2 ? 0 : 0.55} />)}
      <Felsblock x={91} y={8} b={26} h={25} saat={17} s={FELS_HELL} moos={0.7} /><Felsblock x={80} y={13} b={16} h={11} saat={19} s={SINTER} moos={0} />
      <NurTag><Mensch x={-92} y={-14} g={0.86} hemd={P.petrol.licht} hose={P.rot.schatten} pose="sitzt" haar="kappe" saat={2} /></NurTag>
      <g transform="translate(174 8)"><Busch b={46} h={26} saat={6} s={LAUB} /></g><g transform="translate(-160 8)"><Busch b={50} h={26} saat={9} s={LAUB_WARM} /></g><g transform="translate(192 9)"><Busch b={26} h={13} saat={12} s={LAUB_WARM} bluete={P.rot.licht} /></g>
      <Farn x={-112} y={10} g={1.500} saat={21} v={-0.2} /><Farn x={-62} y={13} g={1} saat={23} v={0.3} /><Farn x={103} y={10} g={1.100} saat={25} v={0.3} /><Farn x={42} y={16} g={0.900} saat={27} />
      <Fl d={graeser(-150, -84, 9, 9, 5, 0.7) + graeser(96, 108, 9, 7, 8, 0.8) + graeser(130, 168, 8, 9, 12, 0.7)} f={LAUB.licht} />

      {/* ---- Tor am Fuß der Treppe ---- */}
      <g transform="translate(118 9)" data-fuss="Tor">
        <Fl d={re(-31, -37, 4.500, 37) + re(27, -37, 4.500, 37)} f={P.holz.grund} /><Fl d={re(-31, -37, 1.400, 37) + re(27, -37, 1.400, 37)} f={P.holz.schatten} />
        <Fl d={re(-35, -46, 71, 12)} f={P.gruen.schatten} /><Fl d={re(-35, -46, 71, 1.200)} f={P.gruen.licht} /><Fl d={re(-35, -35, 71, 1.200)} f={LAUB.dunkel} />
        <Text x={0} y={-37.600} g={7} f={P.creme.licht} t="MAG-ASO FALLS" sperr={0.04} />
      </g>
    </g>
  )
}
