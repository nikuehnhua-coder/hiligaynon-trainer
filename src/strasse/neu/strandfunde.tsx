// Was an langen Stränden zwischen den Halten liegt: abwechslungsreich, aber ruhig. Feste Plätze entlang der Küste; zwei gleiche Dinge
// liegen nie nebeneinander und kehren erst nach zwölf Plätzen wieder. y = 0 ist die Stelle auf dem Sand.
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { blattAuf, Fl, HOLZ, Li, reihe, stufen, z, zufall } from '../bauten/teile'
import { Bangka } from './boote'
import { graeser, LAUB } from './natur'

const SAND = stufen(mische(P.ocker.licht, P.creme.grund, 0.42))
const GRAU = stufen(mische(P.holz.licht, P.creme.schatten, 0.55))
const STEIN = stufen(mische(P.creme.schatten, N.asphalt, 0.5))
const Schatten = ({ b }: { b: number }) => <Fl d={`M${z(-b)} 0.600q${z(b)} -1.800 ${z(2 * b)} 0q${z(-b)} 2.600 ${z(-2 * b)} 0z`} f={SAND.tief} o={0.45} />

const Ast = ({ saat }: { saat: number }) => <g><Schatten b={17} /><Li d="M-15 0Q-4 -3 5 -2T17 -6M4 -2.200Q8 -7 7 -11M-6 -1.800q-3 -3 -7 -3.500" f={GRAU.schatten} b={2.200} rund /><Li d="M-14 -0.500Q-4 -3.500 5 -2.500T17 -6.500" f={GRAU.licht} b={0.900} rund />{saat % 2 === 0 && <Li d="M12 -4.500l4 2" f={GRAU.schatten} b={1.300} rund />}</g>
const Stamm = () => <g><Schatten b={30} /><Fl d="M-28 0q-2 -6 2 -7Q0 -8 26 -5q3 2 1 5z" f={GRAU.grund} /><Fl d="M-28 0q-1 -2 -0.500 -3Q0 -2 27.500 -2.500l-0.500 2.500z" f={GRAU.schatten} /><Fl d="M-26 -7Q0 -8 26 -5l0.600 0.700Q0 -6.500 -27 -5.800z" f={GRAU.kante} /><Li d="M-18 -4.200q8 -0.800 15 0M2 -4q8 -0.600 13 0.300" f={GRAU.tief} b={0.500} /><Fl d="M24.600 -2.600a2 2.700 0 1 0 4 0a2 2.700 0 1 0 -4 0z" f={GRAU.kante} /><Fl d="M25.700 -2.600a0.900 1.300 0 1 0 1.800 0a0.900 1.300 0 1 0 -1.800 0z" f={GRAU.schatten} /><Li d="M-8 -7.200l-4 -6" f={GRAU.schatten} b={1.800} rund /></g>
const Krabbe = () => <g><ellipse cx="9" cy="0.4" rx="2.200" ry="1.100" fill={SAND.tief} /><Fl d="M12 0.500q2 -2 4.500 -0.300q-2 1.300 -4.500 0.300z" f={SAND.licht} /><Li d="M-3.600 -0.600l-1.600 1.600M-2.400 0l-0.800 1.500M3.600 -0.600l1.600 1.600M2.400 0l0.800 1.500M-3 -1.800l-2 -1.600M3 -1.800l2 -1.600" f={P.terra.schatten} b={0.700} rund /><ellipse cx="0" cy="-1.200" rx="3.200" ry="2" fill={P.terra.grund} /><Li d="M-1.600 -2.600q1.800 -0.900 3.400 0.200" f={P.terra.licht} b={0.700} /></g>
const Kokosnuss = () => <g><Schatten b={8} /><circle cx="0" cy="-3" r="3.600" fill={HOLZ.schatten} /><Fl d="M-0.500 -6.500a3.600 3.600 0 0 1 4 4q-1.400 -0.800 -2.400 -2t-1.600 -2z" f={HOLZ.licht} /><Li d="M0 -6q0 -4 1 -7" f={LAUB.schatten} b={1} rund /><Fl d={blattAuf(1, -12, 235, 10, 1.700) + blattAuf(1, -12.500, 275, 11, 1.600) + blattAuf(1, -12, 318, 10, 1.700)} f={LAUB.grund} /><Fl d={blattAuf(1.400, -12.500, 280, 9, 0.700) + blattAuf(1.400, -12, 322, 8, 0.700)} f={LAUB.licht} /></g>
const Palmwedel = () => <g><Schatten b={20} /><Li d="M-19 0Q-4 -5 18 -1" f={HOLZ.licht} b={1.300} rund /><Fl d={reihe(13, (i) => { const x = -13 + i * 2.300; const y = -1.500 - Math.sin(((i + 2) / 15) * 3.14) * 2.200; return blattAuf(x, y, 300 + i * 2, 7.500 - i * 0.250, 1) + blattAuf(x, y, 48 - i * 2, 5, 0.900) }).join('')} f={mische(LAUB.schatten, P.ocker.schatten, 0.5)} /><Fl d={reihe(7, (i) => blattAuf(-12 + i * 4.300, -2.800, 305 + i * 3, 6, 0.700)).join('')} f={mische(LAUB.licht, P.ocker.licht, 0.5)} /></g>
const Steine = ({ saat }: { saat: number }) => <g><Schatten b={18} />{[[-9, 9, 6], [4, 12, 9], [14, 7, 4.500]].map(([x, b, h], i) => <g key={i} transform={`translate(${x} ${i === 1 ? -0.5 : 0.5})`}><Fl d={`M${-b} 0q${z(b * 0.1)} ${z(-h * 0.8)} ${z(b * 0.7)} ${-h}q${z(b * 0.8)} ${z(-h * 0.1)} ${z(b * 1.1)} ${z(h * 0.5)}q${z(b * 0.2)} ${z(h * 0.3)} ${z(b * 0.2)} ${z(h * 0.5)}z`} f={STEIN.grund} /><Fl d={`M${-b} 0q${z(b * 0.1)} ${z(-h * 0.8)} ${z(b * 0.7)} ${-h}q${z(-b * 0.2)} ${z(h * 0.5)} 0 ${h}z`} f={STEIN.schatten} /><Fl d={`M${z(-b * 0.2)} ${z(-h * 0.95)}q${z(b * 0.6)} ${z(-h * 0.1)} ${z(b * 0.9)} ${z(h * 0.4)}q${z(-b * 0.4)} ${z(-h * 0.05)} ${z(-b * 0.9)} ${z(-h * 0.4)}z`} f={STEIN.licht} /></g>)}<Fl d={graeser(-20, -14, 1, 6, saat, 0.8)} f={LAUB.grund} /></g>
const Netz = () => <g><Schatten b={16} /><Fl d="M-15 0q1 -5 7 -5t6 -2.500t8 1.500t9 6z" f={mische(P.petrol.grund, N.glas, 0.35)} /><Li d="M-13 -1.500q6 -4 11 -2t13 1M-9 -4.500q5 2 8 4M-3 -6q3 3 4 6M4 -6.500q1 3 5 6M-11 -3q4 3 9 3" f={mische(P.petrol.licht, N.weiss, 0.4)} b={0.500} />{[-12, -5, 3, 11].map((x, i) => <circle key={x} cx={x} cy={i % 2 ? -5.500 : -1} r="1.700" fill={i % 2 ? P.rot.licht : P.ocker.licht} />)}<Li d="M14 -1q6 1.500 10 -0.500" f={P.ocker.licht} b={0.800} rund /></g>
const Vogel = () => <g>{[[0, 1], [13, -1], [24, 1]].map(([x, v], i) => <g key={i} transform={`translate(${x} ${i === 1 ? 2.5 : 0}) scale(${v} 1)`}><Li d="M-0.800 0v-3M1 0l0.500 -3" f={HOLZ.schatten} b={0.500} /><Fl d="M-5 -4.500q3 -2.800 6.500 -2.300q1 -2.600 3 -2.200q1.600 0.600 1.200 2q-0.800 3 -3.700 4.200q-3.500 0.600 -7 -1.700z" f={GRAU.licht} /><Fl d="M-5 -4.500q3 -2.800 6.500 -2.300q-1.500 2.200 -6.500 2.300z" f={GRAU.tief} /><Li d="M5.500 -8l3 0.600" f={N.dunkel} b={0.600} /></g>)}</g>
const Muscheln = () => <g>{[[-9, 0, 1, P.creme.licht], [-2, 2, 0.8, P.terra.licht], [6, -1, 1.15, N.weiss], [12, 1.5, 0.7, P.creme.schatten]].map(([x, y, g, f], i) => <g key={i} transform={`translate(${x} ${y}) scale(${g})`}><Fl d="M-3.400 0.700q3.400 1.200 7 0q-3.400 1.200 -7 0zM-3 0.300a3 3 0 0 1 6 0q-3 1.300 -6 0z" f={f as string} /><Li d="M0 0.700v-3.200M-1.500 0.500l-0.700 -2.300M1.500 0.500l0.700 -2.300" f={GRAU.schatten} b={0.350} /></g>)}<Fl d="M-18 1q1 -4 4 -4.500q3 0.500 2.500 3q-0.600 2 -3 1.900q-2 0 -3.500 -0.400z" f={P.terra.licht} /><Li d="M-14.500 -0.500a1.200 1.200 0 1 1 1.200 -1.200" f={P.terra.schatten} b={0.500} /></g>
const Boot = ({ saat }: { saat: number }) => <g><Fl d="M-48 1q46 -4 98 0q-50 4 -98 0z" f={SAND.tief} o={0.4} />{[-20, 16].map((x) => <circle key={x} cx={x} cy="0" r="2.200" fill={HOLZ.schatten} />)}<g transform="scale(0.820)"><Bangka f={[P.blau.licht, P.gruen.schatten, P.terra.grund][saat % 3]} streifen={P.creme.licht} leute={0} trocken /></g></g>
const Horst = ({ saat }: { saat: number }) => <g><Fl d="M-14 1.500q12 -5 28 0q-12 3 -28 0z" f={SAND.schatten} /><Fl d={reihe(13, (i) => blattAuf((i - 6) * 1.500, 0.800, 270 + (i - 6) * 9 + (zufall(saat + i) - 0.5) * 12, 13 + zufall(saat + i * 3) * 7, 1)).join('')} f={mische(LAUB.grund, P.ocker.grund, 0.3)} /><Fl d={reihe(8, (i) => blattAuf((i - 3) * 2, 0.800, 270 + (i - 3) * 13, 11 + zufall(saat + i * 5) * 6, 0.700)).join('')} f={mische(LAUB.licht, P.ocker.licht, 0.45)} /></g>
/** Fußspuren eines Vogels und eine auslaufende Schleifspur: fast nichts, das gehört dazu */
const Spuren = () => <Li d={reihe(8, (i) => `M${-22 + i * 6} ${z(i % 2 ? 1.5 : -0.5)}l1.500 -1M${-22 + i * 6} ${z(i % 2 ? 1.5 : -0.5)}l1.800 0.200M${-22 + i * 6} ${z(i % 2 ? 1.5 : -0.5)}l1.300 1.100`).join('')} f={SAND.tief} b={0.450} o={0.8} />

/** Zwölf Plätze, kein Nachbar gleich; große und kleine Dinge wechseln, dazwischen bleibt Sand frei */
const FOLGE: ((saat: number) => ReactNode)[] = [
  (s) => <Ast saat={s} />, () => <Vogel />, (s) => <Steine saat={s} />, () => <Muscheln />, () => <Palmwedel />, (s) => <Horst saat={s} />,
  () => <Krabbe />, () => <Stamm />, () => <Kokosnuss />, () => <Spuren />, () => <Netz />, (s) => <Horst saat={s + 3} />,
]
export const FUND_SCHRITT = 116
/** Fund an Platz i (auch negativ); `frei` = Breite des trockenen Sands dort: ein Boot braucht Platz */
export const fund = (i: number, frei: number): ReactNode => {
  const n = ((i % 12) + 12) % 12
  const runde = Math.floor(i / 12)
  return n === 5 && frei > 26 && runde % 2 === 0 ? <Boot saat={((runde % 3) + 3) % 3} /> : FOLGE[n](Math.abs(i))
}
