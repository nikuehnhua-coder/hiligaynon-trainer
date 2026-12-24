// Hafengebäude nach echten Vorbildern (referenzen/QUELLEN.md, „Schiffe und Häfen“). Fußlinie y = 0, Mitte des Wahrzeichens x = 0.
import type { ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { BLECH, EISEN, Fl, HOLZ, INNEN, LAMPE, Li, re, reihe, Spiegel, stufen, Text, z, zufall, type Stufen } from '../bauten/teile'
import { Boden } from './bauteile-wz'
import { Mensch } from './natur'
import { Rost, WEISS } from './schiffsteile'
import { NurNacht } from './spaet'
import { Container } from './wahrzeichen'

const O = stufen(P.ocker.grund)
const W = WEISS

/** Wellblechwand: feine Rippen als Hell-Dunkel-Paare, Plattenstöße, Fuß im Schatten */
export const Wellblech = ({ x, y, b, h, s, schritt = 3.4 }: { x: number; y: number; b: number; h: number; s: Stufen; schritt?: number }) => (
  <>
    <Fl d={re(x, y, b, h)} f={s.grund} />
    <Fl d={reihe(Math.floor(b / schritt), (i) => re(x + i * schritt + 0.4, y, schritt * 0.36, h)).join('')} f={s.schatten} o={0.55} />
    <Fl d={reihe(Math.floor(b / schritt), (i) => re(x + i * schritt + schritt * 0.52, y, schritt * 0.2, h)).join('')} f={s.kante} o={0.6} />
    <Fl d={reihe(Math.floor(h / 19), (i) => re(x, y + (i + 1) * 19, b, 0.6)).join('')} f={s.tief} o={0.5} />
  </>
)
/** Gitterträger zwischen zwei Punkten, `w` = halbe Breite am Anfang, `e` am Ende */
export function Gitter({ x0, y0, x1, y1, w, e = w, n, s, b = 1.4 }: { x0: number; y0: number; x1: number; y1: number; w: number; e?: number; n: number; s: Stufen; b?: number }) {
  const l = Math.hypot(x1 - x0, y1 - y0)
  const p = (t: number, q: number) => { const k = q * (w + (e - w) * t); return `${z(x0 + (x1 - x0) * t - ((y1 - y0) / l) * k)} ${z(y0 + (y1 - y0) * t + ((x1 - x0) / l) * k)}` }
  return (
    <>
      <Li d={reihe(n + 1, (i) => `${i ? 'L' : 'M'}${p(i / n, i % 2 ? 1 : -1)}`).join('') + reihe(n + 1, (i) => `${i ? 'L' : 'M'}${p(i / n, i % 2 ? -1 : 1)}`).join('')} f={s.schatten} b={b * 0.5} />
      <Li d={`M${p(0, -1)}L${p(1, -1)}`} f={s.schatten} b={b} /><Li d={`M${p(0, 1)}L${p(1, 1)}`} f={s.licht} b={b} />
    </>
  )
}
/** Hoher Lichtmast mit Krone, wie sie am Hafen von Iloilo stehen */
export const Lichtmast = ({ x, y = 0, h, g = 1, s = BLECH }: { x: number; y?: number; h: number; g?: number; s?: Stufen }) => (
  <g>
    <Gitter x0={x} y0={y} x1={x} y1={y - h} w={5 * g} e={2.2 * g} n={Math.round(h / (8 * g))} s={s} b={1.1 * g} />
    <Fl d={`M${x - 9 * g} ${y - h - 5 * g}h${18 * g}l${-5 * g} ${5 * g}h${-8 * g}z`} f={s.schatten} /><Fl d={re(x - 10 * g, y - h - 7 * g, 20 * g, 2 * g)} f={s.kante} />
    <Fl d={reihe(5, (i) => re(x - 9.4 * g + i * 4 * g, y - h - 9.6 * g, 2.6 * g, 2.6 * g)).join('')} f={LAMPE} /><Li d={`M${x} ${y - h - 7 * g}v${-14 * g}`} f={s.grund} b={g} />
  </g>
)
/** Rolltor: Kasten oben, Lamellen, Führungsschienen; `auf` = offener Anteil von unten */
export const Rolltor = ({ x, b, h, s, auf = 0, wand }: { x: number; b: number; h: number; s: Stufen; auf?: number; wand: Stufen }) => {
  const zu = h * (1 - auf)
  return (
    <g>
      <Fl d={re(x - 2, -h - 2, b + 4, h + 2)} f={wand.tief} />
      {auf > 0 && <g data-dunkel=""><Fl d={re(x, -h, b, h)} f={INNEN} /><Fl d={re(x + 3, -h * 0.4, b - 6, h * 0.4)} f={ton(N.dunkel, 0.05, 0.8)} /></g>}
      <Fl d={re(x, -h, b, zu)} f={s.grund} /><Fl d={reihe(Math.floor(zu / 2.4), (i) => re(x, -h + i * 2.4 + 1.4, b, 1)).join('')} f={s.schatten} /><Fl d={re(x, -h, b, 3)} f={s.tief} /><Fl d={re(x + b - 2, -h + 3, 2, zu - 3)} f={s.licht} />
      {auf > 0 && <Fl d={re(x, -h + zu - 1.4, b, 1.8)} f={s.dunkel} />}
      <Fl d={re(x - 3, -h - 4.6, b + 6, 4)} f={s.schatten} /><Fl d={re(x - 3, -h - 4.6, b + 6, 1)} f={s.kante} />
    </g>
  )
}
/** Sackstapel auf Paletten: n breit, r hoch */
export const Saecke = ({ x, y = 0, n, r, f = P.creme.grund, saat = 1 }: { x: number; y?: number; n: number; r: number; f?: string; saat?: number }) => {
  const s = stufen(f)
  const l = reihe(r, (k) => reihe(n - (k > 1 ? 1 : 0), (i) => [x + i * 8.6 + (k % 2) * 2.4 + zufall(saat + i + k * 5) * 1.2, y - 2 - k * 4.4] as const)).flat()
  return <><Fl d={re(x - 1, y - 2, n * 8.6 + 3, 1) + reihe(n + 1, (i) => re(x + i * 8, y - 1, 2, 1)).join('')} f={HOLZ.schatten} /><Fl d={l.map(([a, c]) => `M${z(a + 0.6)} ${z(c)}q-1.600 -2.200 0 -4.300h7.400q1.600 2.100 0 4.300z`).join('')} f={s.grund} /><Fl d={l.map(([a, c]) => `M${z(a + 0.6)} ${z(c)}q-1 -1.200 -0.500 -1.600h8.400q0.400 0.600 -0.500 1.600z`).join('')} f={s.schatten} /><Fl d={l.map(([a, c]) => `M${z(a + 1)} ${z(c - 4.3)}h7v0.800h-7z`).join('')} f={s.kante} /></>
}
export const Stapler = ({ x, y = 0, last }: { x: number; y?: number; last?: ReactNode }) => (
  <g transform={`translate(${x} ${y})`}>
    <Fl d="M-12 1q14 -2.600 30 0q-14 2.200 -30 0z" f="#3c3826" o={0.28} />
    <Fl d="M-10 -3.500v-7q0 -2 2 -2h6l3 -3h5v12z" f={O.grund} /><Fl d="M-10 -3.500v-7q0 -2 2 -2h1.600v9z" f={O.schatten} /><Fl d="M-8 -12.500h6l3 -3h5v1h-4.600l-3 3h-6.400z" f={O.kante} /><Li d="M-6 -12v-11h9.400l2.600 12" f={EISEN.grund} b={1.300} />
    <Mensch x={-1} y={-6} g={0.72} hemd={P.terra.licht} hose={P.blau.schatten} haar="kappe" halb saat={1} />
    <Li d="M8 -1v-25M10.200 -1v-25" f={EISEN.schatten} b={1.100} /><Fl d={re(9, -3, 13, 1.2)} f={BLECH.kante} />{last}
    {[-5.500, 4.500].map((q) => <g key={q}><circle cx={q} cy="-3" r="3.300" fill={EISEN.dunkel} /><circle cx={q} cy="-3" r="1.300" fill={O.licht} /></g>)}
  </g>
)

/** Hafen von Iloilo in Lapuz: grüne Rundbogenhalle, lange blaue Wellblechhalle, weißer Zementsilo, Mobilkran, Lichtmasten und Container */
export function LapuzHafen() {
  const G = stufen(P.gruen.grund)
  const B = stufen(mische(P.blau.licht, P.petrol.licht, 0.45))
  const C = stufen(ton(P.creme.grund, 0.01, 0.8))
  const D = stufen(ton(P.petrol.grund, 0.02, 0.9))
  const bogen = (r: number, h: number, y = -14) => `M${-111 - r} 0V${y}Q${-111 - r} ${y - h} -111 ${y - h}Q${-111 + r} ${y - h} ${-111 + r} ${y}V0z`
  return (
    <g>
      <Boden l={-158} r={180} />
      <Lichtmast x={-60} h={150} g={0.9} s={stufen(ton(BLECH.grund, 0.06))} />
      {/* Becherwerk mit Schrägförderer zum Silo */}
      <Gitter x0={-31} y0={0} x1={-31} y1={-172} w={7} n={17} s={BLECH} b={1.300} />
      <Fl d="M-41 -172h21v-17l-10.500 -6l-10.500 6z" f={B.grund} /><Fl d="M-41 -172h6v-20.400l-6 3.400z" f={B.schatten} /><Fl d="M-42 -188.400l11.500 -7l11.500 7v1.800l-11.500 -6.600l-11.500 6.600z" f={B.kante} /><Fl d={re(-31, -184, 7, 5)} f={mische(N.glasS, P.petrol.grund, 0.3)} />
      <Fl d="M-20 -181L18 -163v5L-20 -175z" f={BLECH.grund} /><Fl d="M-20 -181L18 -163v1.200L-20 -179.600z" f={BLECH.kante} />
      {/* Silo: runder Körper in fünf Tönen, Kegeldach, Laufgang, Leiter */}
      <Fl d={re(-20, -150, 74, 150)} f={W.grund} /><Fl d={re(-20, -150, 9, 150)} f={W.tief} /><Fl d={re(-11, -150, 10, 150)} f={W.schatten} /><Fl d={re(27, -150, 14, 150)} f={W.kante} /><Fl d={re(48, -150, 6, 150)} f={mische(W.schatten, W.grund, 0.5)} />
      <Fl d="M-22 -150L4 -164h26L56 -150z" f={W.licht} /><Fl d="M-22 -150L4 -164h8L-2 -150z" f={W.schatten} /><Fl d="M56 -150L30 -164h-7l18 14z" f={W.kante} /><Fl d={re(6, -171, 22, 7)} f={BLECH.grund} /><Fl d={re(6, -171, 6, 7)} f={BLECH.schatten} /><Fl d={re(4.500, -172.600, 25, 2)} f={BLECH.kante} />
      <Fl d={re(-23, -151, 80, 2)} f={W.kante} /><Fl d={re(-20, -149, 74, 2.600)} f={W.tief} /><Li d={reihe(17, (i) => `M${-22.500 + i * 4.900} -151v-6`).join('') + 'M-23 -157h79.500M-23 -154h79.500'} f={BLECH.licht} b={0.700} />
      <Fl d={reihe(5, (i) => re(-20, -128 + i * 19, 74, 0.700)).join('')} f={W.schatten} />
      {/* Zeichen: Sonne über Wellen, blaues Band */}
      <Fl d={re(-20, -122, 74, 25)} f={P.blau.grund} /><Fl d={re(-20, -122, 9, 25)} f={P.blau.schatten} /><Fl d={re(27, -122, 14, 25)} f={P.blau.licht} /><Fl d="M8 -107a9.500 9.500 0 0 1 19 0z" f={O.licht} /><Fl d={reihe(5, (i) => { const w = Math.PI * (0.1 + i * 0.2); const [c, q] = [Math.cos(w), -Math.sin(w)]; return `M${z(17.5 + c * 11 - q * 1.2)} ${z(-107 + q * 11 + c * 1.2)}L${z(17.5 + c * 14.6)} ${z(-107 + q * 14.6)}L${z(17.5 + c * 11 + q * 1.2)} ${z(-107 + q * 11 - c * 1.2)}z` }).join('')} f={O.licht} /><Li d="M2 -103.500q4 -3 8 0t8 0t8 0t8 0M6 -100q4 -3 8 0t8 0t8 0" f={N.weiss} b={1.500} rund />
      <Li d="M46.500 -150V-60M49.500 -150V-60" f={BLECH.schatten} b={0.700} /><Li d={reihe(22, (i) => `M46.500 ${-148 + i * 4}h3`).join('')} f={BLECH.schatten} b={0.600} />
      <Rost l={[[-6, -147, 5, 22], [22, -147, 4, 16], [36, -96, 5, 18], [2, -96, 4, 14], [-15, -130, 3, 12]]} o={0.32} />
      {/* Mobilkran hinter den Containern: Unterwagen, Turm, Führerhaus, Ausleger, Last */}
      <Li d="M134 -88L112 -108L118 -70" f={O.schatten} b={2.400} /><Gitter x0={136} y0={-66} x1={170} y1={-212} w={4.600} e={1.800} n={20} s={O} b={1.700} />
      <Li d="M112 -108L170 -212M112 -106L156 -152" f={EISEN.grund} b={0.800} /><Li d="M172 -211V-126M174 -211V-126" f={EISEN.grund} b={0.700} /><circle cx="171" cy="-213" r="3" fill={EISEN.grund} /><circle cx="171" cy="-213" r="1.100" fill={O.licht} />
      <Fl d="M168.500 -127h9v4.500h-9z" f={P.rot.grund} /><Li d="M173 -122.500L160 -113M173 -122.500L186 -113" f={EISEN.grund} b={0.900} />
      <Fl d={re(118, -72, 34, 30)} f={O.grund} /><Fl d={re(118, -72, 9, 30)} f={O.schatten} /><Fl d={re(118, -72, 34, 1.600)} f={O.kante} /><Fl d={re(122, -46, 26, 46)} f={O.schatten} /><Fl d={re(139, -46, 9, 46)} f={O.grund} />
      <Fl d="M136 -84h15l4 8v13h-19z" f={O.licht} /><Fl d="M136 -84h4v21h-4z" f={O.grund} /><Fl d="M142 -81.500h7.500l3.500 7v4h-11z" f={mische(N.glasS, P.petrol.grund, 0.35)} /><Spiegel x={142} y={-81.500} b={10} h={10} o={0.4} /><Fl d={reihe(4, (i) => re(121, -66 + i * 4, 10, 1.6)).join('')} f={O.tief} /><Fl d={re(118, -48, 34, 5) } f={EISEN.grund} /><Fl d={reihe(5, (i) => `M${119 + i * 7} -43l3.500 -5h3.500l-3.500 5z`).join('')} f={O.licht} />
      <Lichtmast x={92} h={186} />
      {/* Rundbogenhalle: Blechtonne mit Rippen, offenes Tor, innen Binder, Säcke, Lampen */}
      <Fl d={bogen(50, 58)} f={G.schatten} /><Fl d={bogen(47.500, 55.500)} f={G.grund} /><Fl d="M-111 -69.500Q-63.500 -69.500 -63.500 -14V0h-7V-12Q-71 -62 -111 -69.500z" f={G.licht} /><Fl d="M-111 -72Q-61 -72 -61 -14h-1.600Q-64 -70 -111 -70.600z" f={G.kante} />
      <Li d={reihe(4, (i) => { const [r, h] = [43 - i * 0.01, 51 - i * 0.01]; return i ? '' : `M${-111 - r} 0V-13Q${-111 - r} ${-13 - h} -111 ${-13 - h}Q${-111 + r} ${-13 - h} ${-111 + r} -13V0` }).join('')} f={G.tief} b={1.200} />
      <g data-dunkel=""><Fl d={bogen(39, 45, -12)} f={INNEN} /><Fl d={bogen(33, 37, -10)} f={ton(N.dunkel, 0.05, 0.8)} /></g>
      <Li d="M-148 -22Q-111 -76 -74 -22M-142 -14Q-111 -58 -80 -14M-132 -44L-124 -36M-120 -53L-116 -42M-102 -53L-106 -42M-90 -44L-98 -36" f={G.schatten} b={1.100} />
      <Fl d={re(-113, -57, 0.800, 9)} f={EISEN.licht} /><Fl d="M-117 -45l2 -4h5l2 4z" f={G.licht} /><circle cx="-112.500" cy="-44" r="1.700" fill={LAMPE} />
      <Saecke x={-146} n={3} r={5} saat={2} /><Saecke x={-101} n={3} r={3} f={P.ocker.licht} saat={7} /><Stapler x={-112} last={<Saecke x={11} y={-1} n={1} r={3} saat={3} />} />
      <Rost l={[[-92, -63, 5, 15], [-141, -52, 5, 14], [-68, -36, 4, 18]]} o={0.5} /><Fl d="M-88 -66l9 4l-3 7l-9 -4z" f={G.kante} o={0.7} />
      {/* Lange Halle: Dach mit Lichtplatten, vier Achsen, jede anders */}
      <Fl d="M-60 -47h154v47h-154z" f={C.grund} /><Wellblech x={-60} y={-47} b={154} h={16} s={B} /><Fl d={re(-60, -31, 154, 1.200)} f={C.kante} /><Fl d={re(-60, -29.800, 154, 1.800)} f={C.schatten} /><Fl d={re(-60, -6, 154, 6)} f={C.schatten} />
      <Fl d="M-66 -46L-58 -76H92L100 -46z" f={D.grund} /><Fl d={reihe(41, (i) => { const a = -64 + i * 4; const t = -57.200 + i * 3.680; return `M${z(a)} -46L${z(t)} -76h1.200L${z(a + 1.4)} -46z` }).join('')} f={D.schatten} o={0.6} />
      <Fl d={[2, 9, 17, 25, 33].map((i) => { const a = -64 + i * 4; const t = -57.200 + i * 3.680; return `M${z(a)} -47L${z(t)} -73h7L${z(a + 7.6)} -47z` }).join('')} f={mische(D.licht, N.weiss, 0.35)} /><Fl d="M-34 -66l12 0.400l-0.600 9l-13 -0.300z" f={P.terra.licht} o={0.75} /><Fl d="M-66 -46L-58 -76h7L-57 -46z" f={D.schatten} />
      <Fl d={re(-58, -77.400, 150, 2.200)} f={D.kante} /><Fl d={re(-66, -46.600, 166, 2.400)} f={D.kante} /><Fl d={re(-62, -44.200, 157, 3)} f={B.dunkel} o={0.75} /><Rost l={[[-20, -73, 5, 20], [44, -73, 6, 24], [70, -72, 4, 17]]} o={0.5} />
      {[-30, 14, 56].map((x) => <g key={x}><Fl d={`M${x - 5} -76v-5h10v5z`} f={D.schatten} /><Fl d={`M${x - 7} -80.600l7 -4.400l7 4.400z`} f={D.licht} /></g>)}
      {/* Schild auf Ständern über dem Dach */}
      <Li d="M-34 -76v-6M-10 -76v-6M24 -76v-6" f={EISEN.grund} b={1.200} />
      <Fl d={re(-43, -97, 78, 15)} f={P.blau.schatten} /><Fl d={re(-42, -96, 76, 13)} f={N.weiss} /><Text x={-4} y={-86.200} g={8.600} f={P.blau.schatten} t="PORT OF ILOILO" /><Fl d={re(-43, -82.600, 78, 1.400)} f={D.tief} o={0.5} />
      <g data-dunkel=""><Fl d={re(-52, -30, 30, 30)} f={INNEN} /><Fl d={re(-46, -26, 20, 26)} f={ton(N.dunkel, 0.06, 0.8)} /></g><Fl d={re(-52, -30, 30, 2)} f={N.dunkel} /><Saecke x={-50} n={3} r={4} f={W.grund} saat={5} /><circle cx="-37" cy="-26" r="1.500" fill={LAMPE} />
      <Rolltor x={-12} b={28} h={28} s={stufen(P.blau.grund)} wand={C} auf={0.42} /><Saecke x={-8} n={2} r={2} f={P.ocker.licht} saat={9} /><Rolltor x={26} b={24} h={28} s={stufen(ton(P.terra.grund, 0.03, 0.8))} wand={C} /><Rost l={[[31, -14, 5, 12], [42, -20, 4, 16]]} o={0.55} />
      <Fl d={re(58, -26, 13, 12) + re(75, -26, 13, 12)} f={C.tief} /><Fl d={re(59, -25, 11, 10) + re(76, -25, 11, 10)} f={mische(N.glasS, P.petrol.grund, 0.25)} /><Spiegel x={59} y={-25} b={11} h={10} /><Fl d={re(57, -14, 15, 1.200) + re(74, -14, 15, 1.200)} f={C.kante} /><Fl d={re(78, -24, 7, 4)} f={BLECH.licht} />
      {[-57, -18, 20, 53].map((x) => <g key={x}><Fl d={re(x, -30, 3, 30)} f={C.kante} /><Fl d={re(x - 1.200, -30, 1.200, 30)} f={C.tief} /></g>)}
      {/* Container und Leute auf dem Hof */}
      <Container x={101} y={0} b={40} f={P.terra.grund} saat={2} h={17} name="PANAY" /><Container x={143} y={0} b={36} f={P.petrol.grund} saat={5} h={17} /><Container x={124} y={-17.200} b={40} f={P.ocker.grund} saat={3} h={17} /><Container x={160} y={-96} b={26} f={P.rot.grund} saat={8} h={17} />
      <Mensch x={-66} y={2} hemd={P.ocker.licht} hose={P.blau.schatten} haar="kappe" saat={1} pose="winkt" /><Mensch x={98} y={2} hemd={P.blau.licht} hose={P.holz.schatten} haar="kappe" saat={0} last="tasche" pose="geht" />
      <NurNacht><circle cx="171" cy="-217" r="1.600" fill={P.rot.licht} /><circle cx="17" cy="-175" r="1.600" fill={P.rot.licht} />{[-37, 2, 38, 73].map((x) => <circle key={x} cx={x} cy="-33" r="1.400" fill={LAMPE} />)}</NurNacht>
    </g>
  )
}
