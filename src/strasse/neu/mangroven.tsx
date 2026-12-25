// Mangrovenschule bei Escalante: flaches, breites Gewässer, das seitlich hinter Mangroven weiterläuft. Technik: weite.tsx.
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { BAMBUS, Fl, HOLZ, LAMPE, Li, re, reihe, SCHEIN, z, zufall } from '../bauten/teile'
import { Bangka, MEER } from './boote'
import { Reiher } from './dorfleben'
import { DUNST } from './ferne'
import { graeser, LAUB, LAUB_KUEHL, Mensch, Palme } from './natur'
import { NurNacht, NurTag } from './spaet'
import { Mangrove } from './ufer'
import type { Flach } from './weite'

const an = (x: number, y: number, k: ReactNode, g = 1) => <g key={`${x}/${y}`} transform={`translate(${x} ${y})${g === 1 ? '' : ` scale(${g})`}`}>{k}</g>

/** Gebrochenes Spiegelbild: waagerechte Striche, nach unten schmaler. x/b in Einheiten, y = Wasserlinie */
export const Spiegel = ({ an: l, n = 5, f = MEER.tief, o = 0.5 }: { an: [x: number, y: number, b: number][]; n?: number; f?: string; o?: number }) => (
  <Fl d={l.map(([x, y, b], k) => reihe(n, (i) => { const w = b * (1 - i / (n + 1.5)); const v = (zufall(k * 3.1 + i * 1.7) - 0.5) * b * 0.24; return `M${z(x + v - w / 2)} ${z(y + 0.8 + i * 2)}q${z(w / 2)} -0.500 ${z(w)} 0q${z(-w / 2)} 1.600 ${z(-w)} 0z` }).join('')).join('')} f={f} o={o} />
)
/** Mangrove mit Spiegelbild; y = 0 ist die Wasserlinie */
const Spiegelmangrove = ({ g = 1, saat = 1 }: { g?: number; saat?: number }) => <g><Spiegel an={[[0, 3 * g, 48 * g]]} n={4} f={LAUB_KUEHL.tief} o={0.42} /><Mangrove g={g} saat={saat} /></g>

/** Reihe kleiner Mangroven in der Ferne: Kronen, Bogenwurzeln, Spiegelung. `luecke` = Anteil offener Stellen */
function Saum({ von, bis, y, g, fern, saat, luecke }: { von: number; bis: number; y: number; g: number; fern: number; saat: number; luecke: number }) {
  const l = reihe(Math.round((bis - von) / (15 * g)), (i) => ({ x: von + i * 15 * g + zufall(i + saat) * 6 * g, r: zufall(i * 2.3 + saat), i })).filter((q) => zufall(Math.floor(q.i / 6) * 1.9 + saat) >= luecke)
  const krone = (q: { x: number; r: number }, k: number, h: number) => { const [a, b] = [q.x, (13 + q.r * 5) * g * k]; const t = (12 + q.r * 9) * g * h; return `M${z(a - b)} ${z(y - 5 * g)}q${z(-b * 0.1)} ${z(-t * 0.7)} ${z(b * 0.6)} ${z(-t * 0.8)}q${z(b * 0.4)} ${z(-t * 0.35)} ${z(b * 0.8)} ${z(-t * 0.02)}q${z(b * 0.6)} ${z(t * 0.1)} ${z(b * 0.5)} ${z(t * 0.82)}z` }
  const f = (c: string) => mische(c, DUNST, fern)
  return (
    <g>
      <Fl d={l.map((q) => reihe(3, (i) => { const w = (24 - i * 5) * g; return `M${z(q.x - w / 2)} ${z(y + (1 + i * 1.9) * g)}h${z(w)}l${z(-2 * g)} ${z(1.1 * g)}h${z(-w + 4 * g)}z` }).join('')).join('')} f={LAUB_KUEHL.tief} o={0.4 - fern * 0.4} />
      <Li d={l.map((q) => `M${z(q.x)} ${z(y - 8 * g)}q${z(-6 * g)} ${z(2 * g)} ${z(-8 * g)} ${z(8.5 * g)}M${z(q.x)} ${z(y - 8 * g)}q${z(6 * g)} ${z(2 * g)} ${z(8 * g)} ${z(8.5 * g)}M${z(q.x)} ${z(y - 8 * g)}v${z(8.5 * g)}`).join('')} f={f(HOLZ.schatten)} b={1.3 * g} />
      <Fl d={l.map((q) => krone(q, 1, 1)).join('')} f={f(LAUB_KUEHL.schatten)} />
      <Fl d={l.map((q) => krone({ x: q.x + 3 * g, r: q.r }, 0.7, 0.92)).join('')} f={f(LAUB_KUEHL.grund)} />
      <Fl d={l.filter((q) => q.i % 2).map((q) => krone({ x: q.x + 6 * g, r: q.r * 0.6 }, 0.4, 0.96)).join('')} f={f(LAUB.licht)} />
    </g>
  )
}
const Ferne = () => (
  <g>
    <Saum von={-900} bis={900} y={1.4} g={0.34} fern={0.42} saat={3} luecke={0.12} />
    <Saum von={-900} bis={-150} y={6} g={0.52} fern={0.26} saat={7} luecke={0.42} /><Saum von={90} bis={900} y={6.4} g={0.52} fern={0.26} saat={12} luecke={0.42} />
    <Saum von={-900} bis={-250} y={13} g={0.76} fern={0.12} saat={5} luecke={0.5} /><Saum von={210} bis={900} y={13.5} g={0.76} fern={0.12} saat={9} luecke={0.5} />
    <NurTag>{an(-70, 9, <Bangka f={N.weiss} streifen={P.rot.grund} leute={1} takt={3} />, 0.16)}</NurTag>
    <NurNacht>{an(-70, 9, <><circle cy="-3" r="7" fill={SCHEIN} opacity="0.35" /><circle cy="-3" r="1.300" fill={LAMPE} /><Fl d={re(-1.2, 1, 2.4, 1) + re(-0.8, 3.4, 1.8, 1)} f={SCHEIN} o={0.6} /></>)}</NurNacht>
  </g>
)
/** Ebene der zweiten Häuserreihe; y in Weltkoordinaten */
const Nah = () => (
  <g>
    {([[-455, -93, 0.72, 3], [-398, -91, 0.8, 7], [-300, -94, 0.66, 5], [-236, -92, 0.76, 9], [-186, -94, 0.62, 2], [172, -94, 0.64, 4], [226, -92, 0.78, 8], [318, -94, 0.66, 6], [372, -92, 0.74, 11], [452, -93, 0.7, 13]] as const).map(([x, y, g, s]) => an(x, y, <Spiegelmangrove g={g} saat={s} />))}
    {an(-268, -90, <Reiher g={0.5} />)}{an(270, -91, <Reiher g={0.5} spiegel />)}
  </g>
)
/** Junge Mangroven in Reihen: die Pflanzung der Schule */
export const Setzlinge = ({ n = 5, saat = 1 }: { n?: number; saat?: number }) => <g><Spiegel an={reihe(n, (i): [number, number, number] => [i * 10, 0, 6])} n={2} /><Fl d={reihe(n, (i) => { const h = 6 + zufall(i + saat) * 3; return `M${z(i * 10 - 0.5)} 0.600v${z(-h)}l-2.800 -2.600l3 0.800l0.600 -3.400l0.800 3.400l2.800 -0.800l-2.600 2.600v${z(h)}z` }).join('')} f={LAUB.schatten} /></g>
const Schlickgras = ({ b = 36, saat = 1 }: { b?: number; saat?: number }) => <g><Fl d={graeser(-b / 2, b / 2, 1, 12, saat, 0.9)} f={LAUB_KUEHL.schatten} /><Fl d={graeser(-b / 2 + 3, b / 2, 1, 9, saat + 4, 0.8)} f={LAUB.licht} /></g>
const Reusen = () => <g><Li d={reihe(7, (i) => `M${i * 7} 1v${-13 - (i % 3)}`).join('')} f={BAMBUS.schatten} b={1.3} /><Li d="M-2 -5H44M-2 -9.500H44" f={BAMBUS.licht} b={0.9} /><Spiegel an={[[21, 0, 44]]} n={3} o={0.35} /></g>

export const ESCALANTE: Flach = {
  art: 'mangrove', fern: 0.46,
  hinten: <Ferne />, nah: <Nah />,
  ufer: [
    [-506, an(0, -11, <Spiegelmangrove g={1.05} saat={6} />)], [-452, <Schlickgras key="a" saat={3} />], [-396, an(0, -12, <Spiegelmangrove g={1.15} saat={2} />)],
    [-338, an(0, -9, <Reusen />)], [-262, an(0, -12, <Spiegelmangrove g={1.1} saat={10} />)], [-214, <Schlickgras key="b" b={30} saat={6} />],
    [240, <Schlickgras key="c" b={34} saat={9} />], [286, an(0, -12, <Spiegelmangrove g={1.12} saat={4} />)], [334, an(0, -7, <Setzlinge n={6} saat={5} />)],
    [420, an(0, -12, <Bangka f={P.petrol.licht} streifen={N.weiss} leute={0} />, 0.55)], [492, an(0, -12, <Spiegelmangrove g={1.1} saat={12} />)], [540, <Palme key="d" h={92} neig={-9} saat={4} />],
    [-176, <NurTag key="e"><Mensch hemd={P.ocker.licht} hose={P.blau.schatten} haar="hut" last="korb" saat={4} /></NurTag>],
  ],
}
