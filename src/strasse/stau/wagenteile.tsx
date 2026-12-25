// Teile, die den Fahrzeugen Tiefe geben: Radhäuser, Fensterrahmen, Spiegel, Unterboden, Staub, Dachgepäck. Gezeichnet mit Fahrtrichtung
// rechts, Rollfläche y = 0, Licht von oben rechts. Alles unbewegt; nur die Räder drehen sich (`Rad`).
import { mische, N, P, ton } from '../farben'
import { BLECH, EISEN, Fl, HOLZ, Li, re, reihe, stufen, z, zufall, type Stufen } from '../bauten/teile'

export const CHROM = stufen(mische(BLECH.licht, N.glas, 0.25))
export const DUNKEL = '#22302f'
const STAUB = mische(P.terra.schatten, N.betonS, 0.45)

/** Radhaus: dunkle Höhle mit Innenblech, vorstehende Lippe, Lichtkante oben rechts. x = Radmitte */
export const Radhaus = ({ x, r = 8.4, s }: { x: number; r?: number; s: Stufen }) => {
  const a = r + 1.5
  return <>
    <path d={`M${z(x - a)} -5.500a${z(a)} ${z(a)} 0 0 1 ${z(2 * a)} 0z`} fill={s.tief} />
    <path d={`M${z(x - r)} -5.500a${r} ${r} 0 0 1 ${2 * r} 0z`} fill={DUNKEL} />
    <path d={`M${z(x - r)} -5.500a${r} ${r} 0 0 1 ${z(r * 0.55)} ${z(-r * 0.84)}q${z(-r * 0.1)} ${z(r * 0.5)} ${z(r * 0.02)} ${z(r * 0.84)}z`} fill="#3f4e4c" />
    <Li d={`M${z(x + a * 0.05)} ${z(-5.5 - a + 0.4)}A${z(a - 0.4)} ${z(a - 0.4)} 0 0 1 ${z(x + a - 0.5)} -6.500`} f={s.kante} b={0.8} />
  </>
}
/** Dunkler Unterboden zwischen den Rädern, mit Auspuffrohr am Heck */
export const Unterboden = ({ l, r, rohr = true }: { l: number; r: number; rohr?: boolean }) => <><Fl d={re(l + 4, -8, r - l - 8, 4.2)} f={DUNKEL} />{rohr && <><Fl d={re(l - 1.6, -5.6, 9, 1.6)} f={CHROM.schatten} /><Fl d={re(l - 1.6, -5.6, 9, 0.5)} f={CHROM.kante} /></>}</>
/** Staub und Spritzer unten an der Karosserie, hinter den Rädern höher. y = Unterkante des Blechs */
export const Staub = ({ l, r, y = -6.5, raeder, saat, o = 0.4 }: { l: number; r: number; y?: number; raeder: number[]; saat: number; o?: number }) => {
  const n = Math.round((r - l) / 4)
  const h = (x: number, i: number) => 1 + zufall(saat + i * 1.7) * 1.4 + Math.max(0, ...raeder.map((q) => (x < q ? 5.2 : 3.4) * Math.max(0, 1 - Math.abs(x - q + (x < q ? 11 : -11)) / 8)))
  const p = reihe(n + 1, (i) => { const x = l + ((r - l) * i) / n; return [x, y - h(x, i)] })
  return <><Fl d={`M${z(l)} ${y}L` + p.map(([x, q]) => `${z(x)} ${z(q)}`).join('L') + `L${z(r)} ${y}z`} f={STAUB} o={o} /><Fl d={reihe(9, (i) => re(l + 4 + zufall(saat + i * 3.3) * (r - l - 8), y - 4.5 - zufall(saat + i * 5.1) * 4, 0.9, 0.6)).join('')} f={STAUB} o={o + 0.1} /></>
}
/** Fensterrahmen: dunkle Dichtung rundum, helle Leiste unten. Vor der Scheibe zeichnen */
export const Rahmen = ({ d, s, b = 1.7 }: { d: string; s: Stufen; b?: number }) => <Li d={d} f={s.tief} b={b} />
/** Außenspiegel am Ansatz der Frontscheibe */
export const Spiegel = ({ x, y, s, g = 1 }: { x: number; y: number; s: Stufen; g?: number }) => <g transform={`translate(${x} ${y}) scale(${g})`}><Li d="M0 0.600l2.600 -1.800" f={EISEN.grund} b={1} /><Fl d="M1.200 -5.400q3 -0.900 4 0.500v3.700q-1.700 1.300 -4 0.400z" f={s.tief} /><Fl d="M2.200 -5.500q2.200 -0.400 3 0.600v3.700l-1 0.500z" f={s.grund} /><Fl d="M1.200 -5.400q3 -0.900 4 0.500l-0.200 0.500q-1.300 -0.900 -3.800 -0.200z" f={s.kante} /></g>
/** Stoßstange aus Chrom mit Ober- und Unterkante */
export const Stoss = ({ x, y, b, h = 3.6 }: { x: number; y: number; b: number; h?: number }) => <><Fl d={re(x, y, b, h)} f={CHROM.grund} /><Fl d={re(x, y, b, h * 0.3)} f={CHROM.kante} /><Fl d={re(x, y + h * 0.7, b, h * 0.3)} f={CHROM.tief} /></>
/** Schmutzfänger hinter einem Rad */
export const Faenger = ({ x }: { x: number }) => <><Fl d={re(x, -8, 1.6, 6)} f={DUNKEL} /><Fl d={re(x, -4, 1.6, 0.8)} f={P.rot.licht} /></>

/** Ladung auf dem Dach; y = 0 ist die Dachkante, l…r der Platz */
export type Dachlast = 'koffer' | 'saecke' | 'bananen' | 'rad' | 'koerbe' | 'matratze' | 'leer'
export function Dach({ l, r, art, saat = 1 }: { l: number; r: number; art: Dachlast; saat?: number }) {
  const b = r - l
  const stangen = <><Li d={`M${l} -2.600H${r}M${l} -5H${r}` + reihe(Math.max(3, Math.round(b / 11)), (i, ) => { const n = Math.max(3, Math.round(b / 11)) - 1; return `M${z(l + (b * i) / n)} 0v-5` }).join('')} f={CHROM.schatten} b={0.9} /><Li d={`M${l} -5.300H${r}`} f={CHROM.kante} b={0.5} /></>
  const koffer = (x: number, w: number, h: number, f: string) => { const s = stufen(f); return <g key={x} transform={`translate(${z(x)} -1)`}><Fl d={re(0, -h, w, h)} f={s.grund} /><Fl d={re(0, -h, 1.4, h) + re(0, -1.2, w, 1.2)} f={s.schatten} /><Fl d={re(0, -h, w, 1)} f={s.kante} /><Li d={`M${z(w * 0.28)} ${-h}v${h}M${z(w * 0.74)} ${-h}v${h}`} f={s.tief} b={0.8} /><Li d={`M${z(w * 0.4)} ${-h}v-1.400h${z(w * 0.2)}v1.400`} f={s.tief} b={0.8} /></g> }
  let last = null
  if (art === 'koffer') last = <>{koffer(l + 1, b * 0.24, 8, P.terra.grund)}{koffer(l + 2 + b * 0.25, b * 0.2, 6, P.blau.grund)}{koffer(l + b * 0.5, b * 0.26, 7.4, P.gruen.schatten)}<Fl d={`M${z(l + b * 0.08)} -9q0 -4.800 3.400 -4.800h${z(b * 0.22)}q3 0 3 4.800z`} f={P.ocker.grund} /><Fl d={`M${z(l + b * 0.08)} -9q0 -4.800 3.400 -4.800h1.600q-2.400 1.600 -2.400 4.800z`} f={P.ocker.schatten} /><Fl d={`M${z(l + b * 0.78)} -1v-5q0 -3 3 -3h${z(b * 0.1)}q3 0 3 3v5z`} f={P.rot.grund} /><Fl d={`M${z(l + b * 0.78 + 1)} -8.200q0.600 -0.800 2 -0.800h${z(b * 0.1)}q2 0 2.600 1.400z`} f={P.rot.licht} /></>
  else if (art === 'saecke') last = <>{reihe(Math.floor(b / 11), (i) => [l + 1 + i * 11, -1]).concat(reihe(Math.floor(b / 11) - 2, (i) => [l + 7 + i * 11, -7.6])).map(([x, y], i) => { const f = [P.creme.grund, P.creme.schatten, N.weiss][(i + saat) % 3]; return <g key={i} transform={`translate(${z(x)} ${y})`}><Fl d="M0.300 0q-1.400 -5.600 1.400 -7.200h7.600q2.800 1.600 1.400 7.200z" f={f} /><Fl d="M0.300 0q-1.400 -5.600 1.400 -7.200h1.600q-1.800 2.600 -1.200 7.200z" f={ton(f, -0.11)} /><Fl d={re(3.6, -5.2, 4, 2)} f={[P.gruen.grund, P.rot.licht, P.blau.licht][i % 3]} /></g> })}</>
  else if (art === 'bananen') last = <>{reihe(Math.floor(b / 13), (i) => { const x = l + 4 + i * 13; return <g key={i} transform={`translate(${z(x)} -1)`}><Fl d={reihe(3, (k) => reihe(5, (j) => `M${z(j * 2.1 + (k % 2))} ${z(-k * 2.9)}q-1.500 -3.200 0.600 -5.200q2 1.400 1.500 5.200z`).join('')).join('')} f={i % 2 ? P.gruen.licht : P.ocker.licht} /><Fl d={reihe(3, (k) => reihe(5, (j) => `M${z(j * 2.1 + (k % 2))} ${z(-k * 2.9)}q-1.500 -3.200 0.600 -5.200q-0.600 2.600 0.400 5.200z`).join('')).join('')} f={i % 2 ? P.gruen.schatten : P.ocker.schatten} /><Li d="M5 -11l1.500 -3.500" f={P.gruen.schatten} b={1.4} rund /></g> })}</>
  else if (art === 'rad') last = <g transform={`translate(${z(l + b * 0.5)} -1.500)`}><Li d="M-15 -6.500a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M4 -6.500a6 6 0 1 0 12 0a6 6 0 1 0 -12 0" f={DUNKEL} b={1.3} /><Li d="M-9 -6.500l5.500 -7h9l4.500 7M-9 -6.500h8l6.500 -7M-1 -6.500l-3 -9M5 -13.500l-1 -3h3.500" f={P.rot.grund} b={1.3} rund /><Li d="M-6 -15.700h5" f={DUNKEL} b={1.5} rund />{koffer(-b * 0.5 + 1, 13, 6.5, P.petrol.grund)}</g>
  else if (art === 'koerbe') last = <>{reihe(Math.floor(b / 15), (i) => <g key={i} transform={`translate(${z(l + 1 + i * 15)} -1)`}><Fl d="M0.500 0L-0.800 -7H13.800L12.500 0z" f={HOLZ.licht} /><Fl d="M0.500 0L-0.800 -7H1.800L2.600 0z" f={HOLZ.schatten} /><Li d="M-0.400 -5h13.800M0 -2.500h13" f={HOLZ.schatten} b={0.7} /><Fl d="M-1.300 -8h15.600v1.500h-15.600z" f={HOLZ.kante} /><Fl d={reihe(4, (k) => `M${0.6 + k * 3.2} -7.800a1.900 1.900 0 0 1 3.800 0z`).join('')} f={[P.rot.licht, P.gruen.grund, P.terra.licht][(i + saat) % 3]} /></g>)}</>
  else if (art === 'matratze') last = <><Fl d={`M${l + 2} -1.500q-2 -3 0 -6h${b - 5}q2.500 3 0 6z`} f={P.creme.licht} /><Fl d={reihe(Math.floor(b / 7), (i) => re(l + 4 + i * 7, -7.4, 2.4, 5.8)).join('')} f={P.blau.licht} /><Fl d={`M${l + 2} -1.500q-1.200 -1.600 -1 -3h${b - 3}q0.300 1.600 -1.400 3z`} f="#26323a" o={0.16} />{koffer(l + b * 0.3, 14, 5.5, P.terra.grund)}</>
  return <g>{last}{stangen}{art !== 'leer' && <Li d={reihe(2, (i) => `M${z(l + b * (0.2 + i * 0.42))} 0l${z(b * 0.1)} -8.500l${z(b * 0.1)} 8.500`).join('')} f={P.creme.schatten} b={0.6} />}</g>
}
/** Wimpel an einer Schnur */
export const Wimpel = ({ x0, y0, x1, y1, n = 9, farben = [P.rot.licht, P.ocker.licht, P.blau.licht, N.weiss] }: { x0: number; y0: number; x1: number; y1: number; n?: number; farben?: string[] }) => {
  const an = (u: number): [number, number] => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(Math.PI * u) * 2.4]
  return <><Li d={`M${x0} ${y0}Q${z((x0 + x1) / 2)} ${z((y0 + y1) / 2 + 4.8)} ${x1} ${y1}`} f={EISEN.licht} b={0.4} />{farben.map((f, k) => <Fl key={k} d={reihe(n, (i) => { if (i % farben.length !== k) return ''; const [x, y] = an((i + 0.5) / n); return `M${z(x - 1.8)} ${z(y)}h3.600l-1.800 4.200z` }).join('')} f={f} />)}</>
}
/** Kleine Fahne oder Büschel an einer Stange */
export const Faehnchen = ({ x, y, h = 9, f }: { x: number; y: number; h?: number; f: string }) => <><Li d={`M${x} ${y}v${-h}`} f={CHROM.licht} b={0.7} /><Fl d={`M${x} ${y - h}q-3.500 -1 -7 0.600q1 1.600 0.200 3.200q3.400 -1.400 6.800 -0.400z`} f={f} /></>
