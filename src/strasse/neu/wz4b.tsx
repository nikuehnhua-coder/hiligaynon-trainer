// Wahrzeichen der Linie 5, zweite Fassung: Weidehügel (Dumarao).
// Im Einzelnen frei gestaltet. Regeln: STIL.md, Abschnitte „Fels und Wasser“ und „Standfest“.
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { Fl, HOLZ, Li, re, reihe, stufen, z, zufall, type Stufen } from '../bauten/teile'
import { Bambuszaun } from './dorfleben'
import { Felsblock } from './fels'
import { gratlinie, Insel } from './inseln'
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



/* ---------------- Dumarao: breite, sanfte Weidehügel; dahinter weitere (haenge.tsx) ---------------- */
type Ruecken = [number, number, number][]
const HINTEN: Ruecken = [[62, 172, 78], [-70, 150, 34]]
const LINKS: Ruecken = [[-108, 122, 50], [-26, 110, 30]]
const RECHTS: Ruecken = [[158, 76, 30]]
export function DumaraoHuegel() {
  const [ho, li, rr] = [gratlinie(HINTEN, 8, 0.35), gratlinie(LINKS, 21, 0.35), gratlinie(RECHTS, 33, 0.35)]
  /** Punkt auf dem Hang: x und Anteil der Höhe (1 = Grat) */
  const auf = (h: (x: number) => number, x: number, t = 1): [number, number] => [x, 12 - h(x) * t]
  const da = ([x, y]: [number, number], k: ReactNode) => <g key={`${x}/${y}`} transform={`translate(${z(x)} ${z(y)})`}>{k}</g>
  const halme = (h: (x: number) => number, l: [number, number][], k: number) => l.map(([x, t], i) => graeser(x - 7, x + 7, auf(h, x, t)[1], 5, k + i, 0.8)).join('')
  const rind = (h: (x: number) => number, x: number, t: number, p: { g: number; f: string; v?: 1 | -1; frisst?: boolean }) => <Rind x={x} y={auf(h, x, t)[1]} {...p} />
  return (
    <g>
      {da(auf(ho, 8, 0.98), <Palme h={78} neig={-8} saat={4} />)}{da(auf(ho, 122, 0.96), <Baum h={58} b={56} saat={8} frei />)}
      {/* höchster Hügel: flache Kuppe mit dem Haus, breite Flanken */}
      <g transform="translate(0 12)"><Insel land="weide" fern={0} saat={8} ruecken={HINTEN} /></g>
      <Fl d={halme(ho, [[-40, 0.6], [2, 0.8], [30, 0.5], [120, 0.7], [150, 0.6], [104, 0.35], [180, 0.5]], 3)} f={LAUB.kante} />
      {([[-20, 0.72, 26, 12, 3], [20, 0.55, 22, 10, 6], [138, 0.5, 26, 12, 9], [168, 0.72, 22, 10, 12]] as const).map(([x, t, b, h, k]) => da(auf(ho, x, t), <Busch b={b} h={h} saat={k} s={k % 2 ? LAUB_KUEHL : LAUB} />))}
      <Felsblock x={118} y={auf(ho, 118, 0.55)[1]} b={18} h={9} saat={8} moos={0.6} />
      <Trampelpfad saat={5} p={[[78, auf(ho, 78)[1] + 1, 5], [92, -54, 6], [70, -40, 7], [96, -24, 9], [82, -8, 12], [90, 9, 16]]} />
      <g transform={`translate(58 ${z(auf(ho, 58)[1] + 1.5)}) scale(1.080)`}><Kubo b={58} pfahl={11} wand={21} dach={30} first={10} veranda="rechts" blumen={P.rot.licht} saat={5} /></g>
      <Fl d={graeser(22, 98, auf(ho, 58)[1] + 3, 5, 5, 1)} f={LAUB.kante} />
      {rind(ho, 134, 0.8, { g: 0.72, f: P.holz.licht, v: -1 })}
      {/* linke Weide unter dem Regenbaum */}
      {da(auf(li, -112, 0.98), <Baum h={86} b={104} saat={3} frei />)}
      <g transform="translate(0 12)"><Insel land="weide" fern={0} saat={21} ruecken={LINKS} /></g>
      <Fl d={halme(li, [[-190, 0.6], [-150, 0.5], [-100, 0.75], [-60, 0.5], [-20, 0.6]], 21)} f={LAUB.kante} />
      <NurTag>{da(auf(li, -84, 0.94), <Mensch hemd={P.rot.licht} hose={P.blau.schatten} haar="hut" saat={2} />)}</NurTag>
      {rind(li, -58, 0.92, { g: 0.84, f: P.terra.licht, frisst: true })}{rind(li, -146, 0.62, { g: 0.9, f: P.creme.schatten, v: -1 })}{rind(li, -96, 0.4, { g: 0.94, f: P.holz.licht })}
      {/* rechter Ausläufer */}
      <g transform="translate(0 12)"><Insel land="weide" fern={0} saat={33} ruecken={RECHTS} /></g>
      <Fl d={halme(rr, [[150, 0.6], [186, 0.7], [206, 0.5]], 31)} f={LAUB.kante} />
      {rind(rr, 172, 0.8, { g: 0.9, f: P.creme.grund, v: -1 })}
      <g transform="translate(-140 8)"><Bambuszaun x0={-44} x1={96} saat={5} /></g>
      <Fl d={graeser(-228, -180, 11, 7, 3, 0.8) + graeser(-60, 60, 12, 7, 6, 0.7) + graeser(128, 232, 12, 7, 9, 0.7)} f={GRAS.schatten} />
      <NurTag><Mensch x={82} y={-10} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="hut" pose="geht" saat={6} /><Mensch x={78} y={-42} g={0.8} hemd={P.blau.licht} hose={P.holz.schatten} last="korb" pose="geht" saat={7} /></NurTag><g transform="translate(150 11)"><Busch b={34} h={16} saat={4} bluete={P.ocker.licht} /></g>
    </g>
  )
}
