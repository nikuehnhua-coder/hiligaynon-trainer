// Wahrzeichen der Linie 5, zweite Fassung: Weidehügel (Dumarao).
// Im Einzelnen frei gestaltet. Regeln: STIL.md, Abschnitte „Fels und Wasser“ und „Standfest“.
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { Fl, HOLZ, Li, re, reihe, stufen, z, zufall, type Stufen } from '../bauten/teile'
import { Boden } from './bauteile-wz'
import { Bambuszaun } from './dorfleben'
import { Felsblock } from './fels'
import { rausch } from './kontur'
import { Baum, Busch, GRAS, graeser, LAUB, LAUB_KUEHL, Mensch, Palme } from './natur'
import { Kubo } from './provinz'
import { NurTag } from './spaet'

const WEG = stufen(mische(P.ocker.licht, P.holz.licht, 0.42))
type P3 = [number, number, number]

/** Trampelpfad als Band: Stützpunkte [x, y, Breite], von oben nach unten; Ränder ausgefranst, Gras wächst hinein */
export function Trampelpfad({ p, saat = 1 }: { p: P3[]; saat?: number }) {
  const m = p.slice(1).flatMap((b, i) => reihe(8, (k): P3 => { const a = p[i]; const t = k / 8; const u = t * t * (3 - 2 * t); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] })).concat([p[p.length - 1]])
  const rand = (v: number, d: number) => m.map(([x, y, w], i): [number, number] => [x + v * (w / 2 + d + (rausch(i * 3.1, 5, saat + v) - 0.5) * w * 0.42), y])
  const band = (d: number) => 'M' + [...rand(-1, d), ...rand(1, d).reverse()].map(([x, y]) => `${z(x)} ${z(y)}`).join('L') + 'z'
  return (
    <g>
      <Fl d={band(1.6)} f={mische(WEG.schatten, GRAS.schatten, 0.45)} /><Fl d={band(0)} f={WEG.grund} /><Fl d={band(-2.4)} f={WEG.licht} />
      <Fl d={m.filter((_, i) => i % 3 === 1).map(([x, y, w], i) => re(x - w * 0.3 + zufall(saat + i) * w * 0.4, y, 1.6 + w * 0.09, 0.9)).join('')} f={WEG.schatten} />
      <Fl d={m.filter((_, i) => i % 2 === 0).map(([x, y, w], i) => { const v = i % 2 ? 1 : -1; return graeser(x + v * (w / 2 + 1) - 3.5, x + v * (w / 2 + 1) + 3.5, y + 1.4, 3 + w * 0.16, saat + i, 0.9) }).join('')} f={GRAS.schatten} />
    </g>
  )
}

/** Zebu-Rind; Füße bei y = 0 */
const Rind = ({ x, y, g, f, v = 1, frisst }: { x: number; y: number; g: number; f: string; v?: 1 | -1; frisst?: boolean }) => {
  const s = stufen(f)
  return (
    <g transform={`translate(${x} ${y}) scale(${g * v} ${g})`}>
      <Fl d="M-17 0.600q17 -3 33 0l-5 1.800h-24z" f={LAUB.tief} o={0.45} />
      <Fl d="M-9 -9h3.200l-0.600 9h-2.400zM7 -9h3.200l-0.500 9h-2.400z" f={s.tief} /><Fl d="M-14.500 -11h4.200l-1 5l0.500 6h-2.700l-0.300 -6zM10.500 -10h3.600l-0.400 10h-2.700z" f={s.schatten} /><Fl d="M-13.500 -1.200h2.700v1.200h-2.700zM11 -1.200h2.700v1.200h-2.700zM-9 -1.200h2.400v1.200h-2.400zM7.300 -1.200h2.400v1.200h-2.400z" f={HOLZ.dunkel} />
      <Fl d="M-16 -19q2 -3 8 -3q8 1 14 -1q3 -4.500 7 -2q3 2 3.500 6q0 7 -4 10.500q-9 2.500 -18 0.500q-7 1 -9.500 -3q-2 -4 -1 -8z" f={s.grund} /><Fl d="M-16 -19q2 -3 8 -3q8 1 14 -1q3 -4.500 7 -2q1.500 1 2.400 2.800q-4 -1.600 -7 1.400q-10 2 -18 0.800q-4 0 -6.900 3.400q0 -1.200 0.500 -2.400z" f={s.licht} /><Fl d="M-15.500 -11q12 5 28 0.500l-0.500 2q-9 2.500 -18 0.500q-7 1 -9.500 -3z" f={s.schatten} />
      {frisst ? <g transform="rotate(62 14 -17)"><RindKopf s={s} /></g> : <RindKopf s={s} />}
      <Li d="M-16 -19q-3.600 3 -2.600 11" f={s.schatten} b={1.100} /><Fl d="M-19.600 -9h2.200l-0.600 4.400z" f={HOLZ.dunkel} />
    </g>
  )
}
const RindKopf = ({ s }: { s: Stufen }) => <g><Fl d="M12 -22q3 -3 6 -3.500q4 0 5 2l3.500 5.500q0 2.500 -2.500 2.800q-3 0 -5 -2q-2.500 4 -5.500 5.500z" f={s.grund} /><Fl d="M23.500 -17l3 -1q0 2.500 -2.500 2.800q-1.800 0 -3.200 -0.700z" f={s.tief} /><Fl d="M17 -25q-1 -4 1.500 -6q0 3.500 2 5.400zM21 -25q1.500 -3 4 -3.600q-1.500 2.500 -1.800 4.600z" f={P.creme.licht} /><Fl d="M16.500 -23.500l-5 0.800q2.500 2.800 5.500 1.500z" f={s.schatten} /><circle cx="21" cy="-20.600" r="0.800" fill={N.dunkel} /></g>



/* ---------------- Dumarao: Weidehügel in Stufen; jedes Tier steht auf der Kante einer Wiese ---------------- */
export function DumaraoHuegel() {
  // Kuppe mit flacher Oberkante: [Umriss, Schattenseite links, Lichtseite rechts]
  const huegel = (d: string, links: string, rechts: string, s = LAUB, gras?: ReactNode) => <g><Fl d={d} f={s.grund} /><Fl d={links} f={s.schatten} /><Fl d={rechts} f={s.licht} />{gras}</g>
  const halme = (p: [number, number][], k: number) => p.map(([x, y], i) => graeser(x - 7, x + 7, y, 6, k + i, 0.8)).join('')
  return (
    <g>
      <Boden l={-140} r={142} o={0.12} />
      <g transform="translate(24 -92)"><Palme h={80} neig={-8} saat={4} /></g><g transform="translate(108 -84)"><Baum h={60} b={52} saat={8} frei /></g>
      {/* höchster Hügel mit ebener Kuppe */}
      {huegel('M-104 6C-84 -10 -66 -20 -46 -34C-28 -47 -18 -60 0 -74C12 -84 24 -95 40 -97L88 -96Q104 -94 118 -82C136 -66 146 -52 164 -38C184 -22 200 -10 214 6z', 'M-104 6C-84 -10 -66 -20 -46 -34C-28 -47 -18 -60 0 -74C12 -84 24 -95 40 -97Q22 -76 6 -52Q-14 -26 -26 6z', 'M88 -96Q104 -94 118 -82C136 -66 146 -52 164 -38C184 -22 200 -10 214 6H160C146 -30 118 -68 88 -96z', LAUB, <Fl d={halme([[2, -62], [-14, -40], [22, -72], [34, -44], [118, -56], [130, -36], [112, -28], [18, -26]], 3)} f={LAUB.kante} />)}
      <Li d="M-22 -44Q0 -54 26 -52M-34 -26Q-4 -38 34 -34M-44 -8Q-6 -20 40 -16M14 -76Q26 -80 42 -79M104 -66Q118 -64 128 -56M108 -46Q126 -44 144 -34M106 -26Q124 -26 134 -20" f={LAUB.schatten} b={1.800} rund /><Li d="M-20 -45.600Q0 -55.600 24 -53.600M-32 -27.600Q-4 -39.600 32 -35.600M-42 -9.600Q-6 -21.600 38 -17.600M110 -47.600Q126 -45.600 142 -36" f={LAUB.kante} b={0.8} rund />{([[-6, -30, 26, 13, 3], [30, -58, 22, 11, 6], [128, -40, 24, 12, 9], [22, -10, 28, 14, 12]] as const).map(([x, y, b, h, k]) => <g key={x} transform={`translate(${x} ${y})`}><Busch b={b} h={h} saat={k} s={k % 2 ? LAUB_KUEHL : LAUB} /></g>)}<Felsblock x={6} y={-60} b={15} h={8} saat={5} moos={0.6} /><Felsblock x={112} y={-32} b={18} h={9} saat={8} moos={0.6} />
      <Trampelpfad saat={5} p={[[80, -96, 6], [92, -82, 7], [60, -64, 8], [92, -44, 10], [80, -20, 12], [90, 9, 16]]} />
      <g transform="translate(60 -96) scale(1.080)"><Kubo b={58} pfahl={11} wand={21} dach={30} first={10} veranda="rechts" blumen={P.rot.licht} saat={5} /></g>
      <Fl d={graeser(22, 98, -94, 5, 5, 1)} f={LAUB.kante} />
      {/* rechte Schulter */}
      {huegel('M106 10Q116 -20 132 -29Q142 -34 158 -34Q178 -32 196 10z', 'M106 10Q116 -20 132 -29Q142 -34 158 -34Q138 -20 130 10z', 'M158 -34Q178 -32 196 10H178Q174 -18 158 -34z', LAUB, <Fl d={graeser(132, 166, -31, 5, 4, 1) + halme([[146, -14], [164, -8]], 31)} f={LAUB.kante} />)}
      <Rind x={152} y={-32} g={0.84} f={P.holz.licht} v={-1} />
      {/* linker Hügel: breite, ebene Weide unter dem Regenbaum */}
      <g transform="translate(-92 -60)"><Baum h={88} b={98} saat={3} frei /></g>
      {huegel('M-172 8Q-164 -34 -140 -52Q-126 -62 -108 -62L-54 -61Q-38 -60 -26 -46Q-6 -22 12 8z', 'M-172 8Q-164 -34 -140 -52Q-126 -62 -108 -62Q-130 -34 -132 8z', 'M-54 -61Q-38 -60 -26 -46Q-6 -22 12 8H-14Q-30 -36 -54 -61z', LAUB, <Fl d={halme([[-120, -38], [-88, -44], [-60, -40], [-36, -34]], 21)} f={LAUB.kante} />)}
      <Fl d={graeser(-116, -48, -59, 5, 9, 1)} f={LAUB.kante} />
      <NurTag><Mensch x={-76} y={-60} hemd={P.rot.licht} hose={P.blau.schatten} haar="hut" saat={2} /></NurTag><Rind x={-54} y={-60} g={0.86} f={P.terra.licht} frisst />
      {/* untere Weide mit Zaun */}
      {huegel('M-166 10Q-160 -16 -142 -23Q-130 -27 -112 -27L-44 -25Q-22 -23 -8 -8Q0 0 4 10z', 'M-166 10Q-160 -16 -142 -23Q-130 -27 -112 -27Q-134 -12 -138 10z', 'M-44 -25Q-22 -23 -8 -8Q0 0 4 10H-18Q-28 -12 -44 -25z', GRAS)}
      <Rind x={-90} y={-25} g={0.92} f={P.creme.schatten} v={-1} /><Rind x={-48} y={-23} g={0.8} f={P.holz.licht} />
      <Fl d={graeser(-140, -30, -22, 5, 13, 0.9)} f={GRAS.licht} />
      <g transform="translate(-116 6)"><Bambuszaun x0={-40} x1={82} saat={5} /></g>
      <Rind x={-8} y={9} g={1.04} f={P.creme.grund} v={-1} frisst />
      <Fl d={graeser(-172, -96, 9, 7, 3, 1) + graeser(-60, 12, 11, 7, 6, 0.8) + graeser(20, 70, 8, 7, 8, 0.8) + graeser(128, 194, 11, 8, 9, 1)} f={GRAS.schatten} />
      {/* Leute auf dem Weg, Busch am Fuß */}
      <NurTag><Mensch x={80} y={-18} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="hut" pose="geht" saat={6} /><Mensch x={68} y={-60} g={0.86} hemd={P.blau.licht} hose={P.holz.schatten} last="korb" pose="geht" saat={7} /></NurTag><g transform="translate(154 9)"><Busch b={34} h={17} saat={4} bluete={P.ocker.licht} /></g>
    </g>
  )
}
