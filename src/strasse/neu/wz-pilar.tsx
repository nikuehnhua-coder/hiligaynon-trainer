// Pilar: Balisong-Höhle in einem bewachsenen Kalkfelsen. Nach Beschreibungen und angesehenen Bildern der Umgebung (nichts
// gespeichert): grauer, vom Regen messerscharf ausgewaschener Kalk mit Rillen, oben Schraubenpalmen und Sträucher, innen Säle mit
// Tropfsteinen. Die genaue Form des Eingangs ist frei gezeichnet (FRAGEN.md).
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { blattAuf, EISEN, Fl, HOLZ, INNEN_W, LAMPE, Li, re, reihe, SCHEIN, stufen, z, zufall, type Stufen } from '../bauten/teile'
import { Boden } from './bauteile-wz'
import { Farn, Felsblock } from './fels'
import { Halde } from './haenge'
import { Baum, Busch, graeser, GRAS, LAUB, LAUB_KUEHL, LAUB_WARM, Mensch, STAMM } from './natur'
import { NurNacht, NurTag } from './spaet'

const KALK = stufen(mische(mische(N.betonS, N.asphalt, 0.5), P.creme.schatten, 0.16))
const HINTEN = stufen(mische(mische(N.betonS, N.asphalt, 0.44), P.petrol.licht, 0.16))
const HOEHLE = stufen(mische(mische(N.asphaltS, P.holz.schatten, 0.42), N.dunkel, 0.24))
const SINTER = stufen(mische(mische(P.creme.schatten, P.ocker.schatten, 0.38), HOEHLE.licht, 0.26))
type P2 = [number, number]
const zug = (p: P2[]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${z(x)} ${z(y)}`).join('')
const an = (x: number, y: number, k: ReactNode) => <g transform={`translate(${x} ${y})`}>{k}</g>

/** Karstnadel: steiler Zahn mit Lichtflanke rechts, Schattenflanke links und senkrechten Regenrillen */
function Nadel({ x, u, b, h, saat, s = KALK, neig = 0 }: { x: number; u: number; b: number; h: number; saat: number; s?: Stufen; neig?: number }) {
  const q = (k: number) => zufall(saat * 2.3 + k * 1.91)
  const n = Math.max(3, Math.round(h / 20))
  const breit = (t: number) => (b / 2) * (1 - t ** 1.500 * 0.96)
  const mitte = (t: number) => x + neig * t * t
  const rand = (v: 1 | -1): P2[] => reihe(n + 1, (i) => { const t = i / n; return [mitte(t) + v * (breit(t) + (i && i < n ? (q(i * 2 + (v > 0 ? 40 : 60)) - 0.4) * b * 0.13 : 0)), u - h * t + (i === n ? (v > 0 ? 3 : 0) : 0)] })
  const [l, r] = [rand(-1), rand(1)]
  const innen = (a: number, k: number): P2[] => reihe(n + 1, (i) => { const t = i / n; return [mitte(t) + breit(t) * a + (q(i + k) - 0.5) * b * 0.1, u - h * t + (i === n ? 1 : 0)] })
  const [gl, gr] = [innen(-0.36, 80), innen(0.4, 90)]
  return (
    <g>
      <Fl d={zug([...l, ...[...r].reverse()]) + 'z'} f={s.grund} /><Fl d={zug([...l, ...[...gl].reverse()]) + 'z'} f={s.schatten} /><Fl d={zug([...gr, ...[...r].reverse()]) + 'z'} f={s.licht} />
      {/* Regenrillen: schmal, senkrecht, oben spitz */}
      <Fl d={reihe(Math.round(b / 5), (i) => { const a = -0.72 + (i / Math.max(1, Math.round(b / 5) - 1)) * 1.440; const t = 0.12 + q(i + 10) * 0.4; const lg = h * (0.16 + q(i + 20) * 0.26); const px = mitte(t) + breit(Math.min(1, t + 0.2)) * a; const py = u - h * t; return `M${z(px)} ${z(py - lg)}l1.700 ${z(lg * 0.6)}l-0.500 ${z(lg * 0.4)}l-1.900 ${z(-lg * 0.3)}z` }).join('')} f={s.tief} o={0.8} />
      <Fl d={reihe(Math.round(b / 7), (i) => { const a = -0.3 + q(i + 30) * 1.050; const t = 0.2 + q(i + 35) * 0.45; const lg = h * (0.1 + q(i + 44) * 0.18); const px = mitte(t) + breit(Math.min(1, t + 0.15)) * a; const py = u - h * t; return `M${z(px)} ${z(py - lg)}l2 ${z(lg * 0.5)}l-0.700 ${z(lg * 0.5)}l-1.900 ${z(-lg * 0.4)}z` }).join('')} f={s.kante} o={0.75} />
      <Li d={zug(gr.slice(1))} f={s.kante} b={1.100} />
    </g>
  )
}
/** Schraubenpalme: Stelzwurzeln, Büschel aus schwertförmigen Blättern */
const Schraubenpalme = ({ x, y, g = 1, saat }: { x: number; y: number; g?: number; saat: number }) => (
  <g transform={`translate(${x} ${y}) scale(${g})`}>
    <Li d="M0 -16L-7 1M0 -14L-3 1M0 -14L4 1M0 -16L8 1M0 -13V-25" f={STAMM.schatten} b={1.600} /><Li d="M1 -16L8 1M0.600 -13V-25" f={STAMM.licht} b={0.7} />
    <Fl d={reihe(11, (i) => blattAuf(0, -24, 176 + i * 19 + zufall(saat + i) * 9, 20 + zufall(saat + i * 3) * 6, 3)).join('')} f={LAUB_KUEHL.schatten} /><Fl d={reihe(9, (i) => blattAuf(0.500, -25, 190 + i * 20 + zufall(saat * 2 + i) * 9, 17 + zufall(saat + i * 5) * 6, 2.300)).join('')} f={LAUB.grund} /><Fl d={reihe(5, (i) => blattAuf(1, -25.500, 262 + i * 22, 15, 1.700)).join('')} f={LAUB_WARM.licht} />
  </g>
)

/** Umriss des Höhlenmunds, um (30, −8) auf k verkleinert */
const MUND: P2[] = [[-32, 0], [-37, -14], [-30, -30], [-33, -44], [-20, -58], [-8, -62], [2, -74], [18, -78], [30, -72], [46, -75], [58, -62], [70, -56], [73, -40], [81, -28], [78, -12], [82, 0]]
const mund = (k: number, dx = 0, dy = 0) => zug(MUND.map(([x, y]): P2 => [28 + (x - 28) * k + dx, y * k + dy])) + 'z'
/** Tropfsteine: von der Decke (v = 1) oder vom Boden (v = −1) */
const zapfen = (l: [number, number, number, number][], v: 1 | -1) => l.map(([x, y, b, h]) => `M${z(x - b / 2)} ${z(y - v * 3)}q${z(b * 0.24)} ${z(v * h * 0.5)} ${z(b * 0.42)} ${z(v * (h + 3))}q${z(b * 0.1)} ${z(v * 0.900)} ${z(b * 0.2)} 0q${z(b * 0.08)} ${z(-v * h * 0.5)} ${z(b * 0.38)} ${z(-v * (h + 3))}z`).join('')
const Zapfen = ({ l, v, s }: { l: [number, number, number, number][]; v: 1 | -1; s: Stufen }) => <><Fl d={zapfen(l, v)} f={s.schatten} /><Fl d={zapfen(l.map(([x, y, b, h]) => [x + b * 0.17, y, b * 0.5, h * 0.9]), v)} f={s.licht} /></>

/** Petroleumlampe */
const Lampe = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}><circle r="11" fill={SCHEIN} opacity="0.28" /><circle r="6" fill={SCHEIN} opacity="0.45" /><Fl d="M-2 -3.500h4l0.800 5.500h-5.600z" f={LAMPE} /><Fl d="M-2.700 2h5.400v1.800h-5.400zM-1.600 -5h3.200v1.700h-3.200z" f={EISEN.schatten} /><Li d="M-2 -4.500q2 -4.500 4 0" f={EISEN.schatten} b={0.700} /></g>

export function PilarHoehle() {
  return (
    <g>
      {/* ---- hintere, dunstige Zähne mit Bewuchs ---- */}
      {an(-120, -52, <Baum h={62} b={50} saat={8} s={LAUB_KUEHL} />)}{an(118, -66, <Baum h={62} b={54} saat={13} s={LAUB_KUEHL} />)}
      {([[-128, 64, 92, 3, -4], [-88, 66, 134, 5, 3], [-36, 78, 164, 9, -5], [18, 84, 190, 11, 4], [72, 78, 172, 15, 6], [118, 66, 122, 17, 4]] as const).map(([x, b, h, s, n]) => <Nadel key={x} x={x} u={0} b={b} h={h} saat={s} neig={n} s={HINTEN} />)}
      {an(-62, -106, <Busch b={34} h={18} saat={4} s={LAUB_KUEHL} />)}{an(46, -146, <Busch b={36} h={18} saat={6} s={LAUB_KUEHL} />)}
      <Schraubenpalme x={-37} y={-140} g={0.9} saat={4} /><Schraubenpalme x={-104} y={-90} g={0.86} saat={2} />
      {/* ---- vorderer Fels, aus dem die Höhle ausgewaschen ist ---- */}
      <Boden l={-150} r={150} />
      {([[-130, 44, 60, 21, -3], [-104, 52, 96, 23, 2], [-68, 58, 122, 25, -3], [128, 48, 74, 37, 4]] as const).map(([x, b, h, s, n]) => <Nadel key={x} x={x} u={2} b={b} h={h} saat={s} neig={n} />)}
      <g transform="translate(24 2) scale(1.060 1.160) translate(-24 -2)">
      <Fl d="M-60 2L-62 -70L-54 -96L-44 -100L-34 -118L-20 -108L-8 -124L6 -134L18 -120L32 -128L46 -142L58 -124L72 -118L84 -122L94 -100L106 -92L112 -64L118 2z" f={KALK.grund} />
      <Fl d="M-60 2L-62 -70L-54 -96L-44 -100L-34 -118L-31 -92L-42 -72L-38 -48L-44 -22L-38 2z" f={KALK.schatten} /><Fl d="M84 -122L94 -100L106 -92L112 -64L118 2H90L94 -34L84 -60L88 -84z" f={KALK.licht} />
      <Fl d="M-8 -124L6 -134L18 -120L14 -98L2 -88L-6 -102zM46 -142L58 -124L72 -118L66 -98L54 -86L46 -108z" f={KALK.licht} /><Fl d="M18 -120L32 -128L46 -142L40 -104L28 -84L20 -96z" f={KALK.schatten} />
      <Fl d={reihe(26, (i) => { const x = -54 + zufall(i * 1.7) * 158; const y = -122 + Math.abs(x - 24) * 0.24 + zufall(i * 2.9) * 34; const h = 9 + zufall(i) * 13; return `M${z(x)} ${z(y)}l1.900 ${z(h * 0.6)}l-0.600 ${z(h * 0.5)}l-1.900 ${z(-h * 0.4)}z` }).join('')} f={KALK.tief} o={0.85} /><Fl d={reihe(20, (i) => { const x = -48 + zufall(i * 2.7 + 3) * 154; const y = -118 + Math.abs(x - 24) * 0.24 + zufall(i * 1.9) * 34; const h = 8 + zufall(i + 5) * 11; return `M${z(x)} ${z(y)}l2 ${z(h * 0.5)}l-0.600 ${z(h * 0.5)}l-2 ${z(-h * 0.4)}z` }).join('')} f={KALK.kante} o={0.8} />
      <Li d="M-34 -118L-20 -108L-8 -124L6 -134L18 -120L32 -128L46 -142L58 -124L72 -118L84 -122L94 -100L106 -92" f={KALK.kante} b={1.300} />
      </g>

      <g transform="translate(0 -24)">
      {/* ---- Höhle: vom hellen Rand Schicht um Schicht ins Dunkle ---- */}
      <Fl d={mund(1.070, 0.5, 1)} f={KALK.licht} /><Fl d={mund(1.030, -1.500, 0.5)} f={KALK.tief} />
      <Fl d={mund(1)} f={HOEHLE.licht} /><Fl d={mund(0.880, 3)} f={HOEHLE.grund} /><Fl d={mund(0.740, 6, -2)} f={HOEHLE.schatten} /><Fl d={mund(0.560, 9, -5)} f={HOEHLE.tief} />
      {/* hinterer Saal im Lampenlicht */}
      <Fl d={mund(0.400, 12, -8)} f={INNEN_W} /><Fl d={mund(0.260, 14, -9)} f={SCHEIN} o={0.5} />
      <Zapfen v={1} s={SINTER} l={[[31, -37, 3, 9], [37, -39, 3.400, 13], [43, -38, 3, 8], [49, -36, 3, 11]]} /><Zapfen v={-1} s={SINTER} l={[[33, -8, 4, 8], [46, -8, 5, 11], [53, -8, 3.600, 6]]} />
      {/* Boden der Höhle, glatt und feucht */}
      <Fl d="M-32 1L4 -9H62L82 1z" f={HOEHLE.licht} /><Fl d="M4 -9H62l5 2.500H-3z" f={SINTER.schatten} /><Fl d="M22 -8.500H58L64 -2H14z" f={SCHEIN} o={0.24} />
      {/* mittlere und vordere Tropfsteine */}
      <Zapfen v={1} s={SINTER} l={[[6, -57, 5, 20], [14, -60, 4, 12], [24, -58, 5.500, 25], [58, -55, 5, 21], [65, -50, 4, 13]]} />
      <Zapfen v={1} s={KALK} l={[[-25, -50, 7, 20], [-16, -58, 6, 13], [-4, -63, 8, 24], [9, -74, 6, 14], [19, -77, 8, 21], [31, -72, 6, 12], [43, -74, 8, 19], [54, -65, 6, 13], [66, -57, 7, 22], [73, -46, 5, 12]]} />
      <Zapfen v={-1} s={SINTER} l={[[-23, -2, 9, 19], [-15, -1, 6, 10], [68, -3, 9, 22], [75, -1, 6, 11], [6, -8, 5, 9]]} />
      {/* eine Säule, in der sich Tropfsteine getroffen haben */}
      <Fl d="M-14 -58q4 16 1.500 28q-2.500 14 -4.500 26h9q-1.500 -14 -1 -26q0.500 -14 4 -29z" f={SINTER.schatten} /><Fl d="M-8 -59q1 16 -0.500 29q-1 14 -2 26h2.500q-1.500 -14 -1 -26q0.500 -14 4 -29z" f={SINTER.licht} /><Li d="M-12 -44h6M-13 -31h5M-14.500 -18h6" f={SINTER.tief} b={0.700} />

      {/* ---- Leute: Führer mit Lampe, Besucher drinnen und draußen ---- */}
      <Mensch x={51} y={-6} g={0.7} hemd={P.blau.grund} hose={P.holz.schatten} haar="kurz" saat={8} /><Mensch x={40} y={-6} g={0.72} hemd={P.terra.grund} hose={P.petrol.schatten} haar="zopf" pose="winkt" saat={9} />
      <Mensch x={9} y={-1} hemd={P.gruen.grund} hose={P.holz.schatten} haar="hut" pose="winkt" saat={3} spiegel /><Lampe x={0} y={-22} />
      </g>
      <NurTag><Mensch x={-27} y={9} hemd={P.rot.licht} hose={P.blau.schatten} haar="lang" last="tasche" saat={5} /><Mensch x={-41} y={10} hemd={N.weiss} hose={P.petrol.schatten} haar="kappe" saat={2} /><Mensch x={86} y={8} hemd={P.ocker.licht} hose={P.blau.schatten} haar="zopf" pose="winkt" saat={7} spiegel /></NurTag>
      <NurNacht><Mensch x={34} y={-23} hemd={P.rot.licht} hose={P.blau.schatten} haar="lang" saat={5} spiegel /></NurNacht>

      {/* ---- in den Fels gehauene Treppe hinauf zum Eingang, Bambusgeländer ---- */}
      <Fl d="M-44 -23H86L96 4H-54z" f={KALK.grund} /><Fl d="M-44 -23H-16L-20 4H-54z" f={KALK.schatten} /><Fl d="M68 -23H86L96 4H74z" f={KALK.licht} /><Fl d="M-44 -24.500H86v2.200H-44z" f={KALK.kante} />
      <Fl d={reihe(8, (i) => re(-10 - i * 0.900, -23 + i * 4, 76 + i * 1.800, 2.500)).join('')} f={KALK.licht} /><Fl d={reihe(8, (i) => re(-10 - i * 0.900, -20.500 + i * 4, 76 + i * 1.800, 1.500)).join('')} f={KALK.tief} /><Fl d={reihe(8, (i) => re(20 + zufall(i) * 16, -23 + i * 4, 16, 1)).join('')} f={KALK.kante} />
      <Li d="M-13 -22V-37M-18 8V-9M-13 -35L-18 -7M69 -22V-37M75 8V-9M69 -35L75 -7" f={HOLZ.licht} b={1.700} rund />
      {/* Hinweistafel */}
      <Fl d={re(-85, -16, 2, 24) + re(-62, -16, 2, 24)} f={HOLZ.schatten} /><Fl d={re(-90, -31, 35, 17)} f={HOLZ.grund} /><Fl d={re(-90, -31, 35, 2)} f={HOLZ.licht} /><Fl d="M-86 -17q2 -10 8 -10t8 10zM-66 -26h8v1.500h-8zM-66 -22.500h8v1.500h-8zM-66 -19h5v1.500h-5z" f={P.creme.licht} /><Fl d="M-81.500 -17q0.500 -6 3.500 -6t3.500 6z" f={HOLZ.schatten} />
      <Schraubenpalme x={-71} y={-112} g={0.9} saat={15} />
      <g transform="translate(0 -20)">
      {/* ---- Bewuchs an und auf dem Fels ---- */}
      {an(-22, -106, <Busch b={36} h={17} saat={11} s={LAUB} />)}{an(26, -120, <Busch b={30} h={14} saat={14} s={LAUB_WARM} />)}{an(78, -114, <Busch b={36} h={18} saat={16} s={LAUB} bluete={P.rot.licht} />)}
      <Schraubenpalme x={56} y={-122} g={0.94} saat={12} />
      <Farn x={-34} y={-60} g={1.150} saat={3} v={-0.6} /><Farn x={2} y={-78} g={1} saat={5} v={-0.3} /><Farn x={62} y={-72} g={1.050} saat={8} v={0.4} /><Farn x={90} y={-34} g={1.100} saat={9} v={0.6} />
      <Li d="M-26 -98q-4 16 1 34M-20 -100q2 12 -1 26M34 -112q3 16 0 30M70 -106q4 20 1 40M75 -106q2 12 1 25" f={LAUB.schatten} b={1.100} /><Fl d={reihe(26, (i) => { const [x, y] = [[-27, -92 + i * 1.050], [-19, -96 + i * 0.800], [35, -108 + i * 0.900], [71.500, -100 + i * 1.200], [76, -101 + i * 0.750]][i % 5]; return blattAuf(x, y, i % 2 ? 35 : 145, 5.500, 2.500) }).join('')} f={LAUB.licht} />
      </g>
      {/* ---- Fuß: Halden, Blöcke, Gras, Sträucher ---- */}
      <Halde x={-104} v={-1} b={124} h={46} saat={5} s={KALK} /><Halde x={104} v={1} b={124} h={50} saat={9} s={KALK} />
      <Felsblock x={-112} y={6} b={40} h={22} saat={4} s={KALK} moos={0.7} /><Felsblock x={-52} y={5} b={20} h={11} saat={9} s={KALK} moos={0.6} /><Felsblock x={132} y={7} b={34} h={24} saat={7} s={KALK} moos={0.7} /><Felsblock x={104} y={4} b={22} h={12} saat={12} s={KALK} moos={0.5} />
      {an(-136, 6, <Busch b={34} h={17} saat={21} s={LAUB} />)}{an(150, 7, <Busch b={30} h={15} saat={23} s={LAUB_KUEHL} bluete={P.ocker.licht} />)}
      <Fl d={graeser(-150, -58, 8, 8, 4, 0.7) + graeser(94, 156, 8, 8, 8, 0.7)} f={GRAS.schatten} />
    </g>
  )
}
