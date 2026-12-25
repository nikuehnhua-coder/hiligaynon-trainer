// Hänge hinter Felsen und Hügeln (Ortsbild.hang): laufen zu beiden Seiten breit aus und verbinden das Wahrzeichen mit dem Hinterland.
// y = 0 ist die Fußlinie des Wahrzeichens, die Füße reichen bis y = 10 in die Wiese.
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { Fl, reihe, stufen, z, zufall, type Stufen } from '../bauten/teile'
import { FELS_HELL } from './fels'
import { Insel } from './inseln'
import { Baum, Busch, LAUB, LAUB_KUEHL, Palme } from './natur'

/** Geröll: Steine, die vom Fels weg kleiner und seltener werden. `von` am Fels, `bis` weit draußen (auch nach links) */
export const Geroell = ({ von, bis, y = 8, s = FELS_HELL, saat = 1, n = 22 }: { von: number; bis: number; y?: number; s?: Stufen; saat?: number; n?: number }) => {
  const l = reihe(n, (i) => { const t = (i / n) ** 1.3; const g = (1 - t * 0.75) * (0.6 + zufall(i + saat) * 0.8); return { x: von + (bis - von) * t + (zufall(i * 2.1 + saat) - 0.5) * 12, y: y - (1 - t) * 12 * zufall(i * 3.7 + saat), g } }).sort((a, b) => a.y - b.y)
  const stein = (q: { x: number; y: number; g: number }, b: number, h: number, dx = 0) => `M${z(q.x + dx * q.g - b * q.g)} ${z(q.y)}l${z(b * 0.3 * q.g)} ${z(-h * 0.8 * q.g)}l${z(b * 0.6 * q.g)} ${z(-h * 0.2 * q.g)}l${z(b * 0.7 * q.g)} ${z(h * 0.35 * q.g)}l${z(b * 0.4 * q.g)} ${z(h * 0.65 * q.g)}z`
  return <g><Fl d={l.map((q) => `M${z(q.x - 8 * q.g)} ${z(q.y + 0.5)}h${z(15 * q.g)}l${z(-2 * q.g)} ${z(1.8 * q.g)}h${z(-12 * q.g)}z`).join('')} f={LAUB.tief} o={0.35} />{l.map((q, i) => <g key={i}><Fl d={stein(q, 6.5, 7)} f={s.schatten} /><Fl d={stein(q, 4.2, 6.7, 2.2)} f={s.licht} /></g>)}</g>
}
const KARST = stufen(mische(mische(N.betonS, N.asphalt, 0.5), P.creme.schatten, 0.16))
const an = (x: number, y: number, k: ReactNode, g = 1) => <g transform={`translate(${x} ${y})${g === 1 ? '' : ` scale(${g})`}`}>{k}</g>

/** Bewachsene Schutthalde vor den Flanken eines Felsens: lehnt oben am Stein und läuft nach außen flach aus. x = innere Kante, v = Seite */
export const Halde = ({ x, v, b = 120, h = 44, saat = 1, s }: { x: number; v: 1 | -1; b?: number; h?: number; saat?: number; s?: Stufen }) => (
  <g transform={`translate(${x} 11)`}>
    <Insel land="wald" fern={0} saat={saat} ruecken={v > 0 ? [[b * 0.2, b * 0.42, h], [b * 0.5, b * 0.5, h * 0.52]] : [[-b * 0.2, b * 0.42, h], [-b * 0.5, b * 0.5, h * 0.52]]} />
    <Geroell von={v * b * 0.1} bis={v * b * 1.05} y={1} s={s} saat={saat} n={13} />
  </g>
)
/* Pilar: bewaldeter Karstrücken, aus dem weitere graue Wände ragen */
export const PilarHang = () => (
  <g>
    {an(0, 12, <Insel land="wald" fern={0.2} saat={6} ruecken={[[-70, 190, 96], [92, 190, 104], [-215, 130, 58], [228, 118, 52]]} fels={[[-178, 58, 13, 20], [188, 66, 14, 22], [232, 38, 10, 13]]} />)}
    {an(0, 12, <Insel land="wald" fern={0.03} saat={15} ruecken={[[-165, 120, 48], [172, 124, 46], [-262, 76, 22], [272, 68, 20]]} fels={[[-196, 30, 12, 13], [206, 28, 11, 12]]} />)}
    {an(-176, -28, <Baum h={52} b={50} saat={8} s={LAUB_KUEHL} />)}{an(186, -26, <Baum h={50} b={52} saat={3} s={LAUB} />)}{an(-246, 0, <Palme h={74} neig={-9} saat={5} />)}{an(252, 0, <Palme h={70} neig={9} saat={7} />)}
    <Geroell von={-140} bis={-300} s={KARST} saat={2} /><Geroell von={140} bis={300} s={KARST} saat={9} />
  </g>
)
/* Dingle: heller Kalk in einem Waldrücken */
export const DingleHang = () => (
  <g>
    {an(0, 12, <Insel land="wald" fern={0.22} saat={9} ruecken={[[-90, 200, 92], [110, 190, 84], [-236, 106, 48], [240, 100, 50]]} fels={[[-196, 54, 14, 14], [204, 50, 13, 13]]} />)}
    {an(0, 12, <Insel land="wald" fern={0.03} saat={23} ruecken={[[-150, 128, 54], [168, 126, 50], [-270, 70, 20], [276, 64, 18]]} fels={[[-178, 32, 13, 12], [212, 26, 12, 10]]} />)}
    {an(-168, -34, <Baum h={58} b={58} saat={5} frei />)}{an(178, -32, <Baum h={54} b={54} saat={12} frei />)}{an(-228, -6, <Baum h={44} b={46} saat={14} s={LAUB_KUEHL} />)}{an(240, -4, <Baum h={42} b={44} saat={17} s={LAUB_KUEHL} />)}
    <Geroell von={-140} bis={-300} saat={4} /><Geroell von={144} bis={300} saat={7} />
  </g>
)
/* Kabankalan: Die Schlucht ist in einen langen Waldrücken eingeschnitten */
export const KabankalanHang = () => (
  <g>
    {an(0, 12, <Insel land="wald" fern={0.24} saat={12} ruecken={[[-110, 220, 132], [120, 220, 126], [-262, 84, 58], [264, 80, 62]]} />)}
    {an(0, 12, <Insel land="wald" fern={0.04} saat={27} ruecken={[[-200, 142, 86], [206, 138, 80], [-286, 60, 28], [288, 56, 26]]} fels={[[-232, 38, 11, 12], [244, 34, 10, 10]]} />)}
    {an(-232, -40, <Baum h={56} b={56} saat={5} s={LAUB_KUEHL} />)}{an(-268, -8, <Palme h={82} neig={-9} saat={9} />)}{an(238, -36, <Baum h={54} b={56} saat={9} s={LAUB} />)}{an(274, -6, <Palme h={78} neig={9} saat={4} />)}
    {an(-250, 8, <Busch b={44} h={20} saat={3} s={LAUB} />)}{an(252, 8, <Busch b={46} h={20} saat={8} s={LAUB_KUEHL} />)}
    <Geroell von={-150} bis={-290} saat={6} n={14} /><Geroell von={196} bis={300} saat={3} n={12} />
  </g>
)
/* Dumarao: sanfte Weidehügel, einer hinter dem anderen */
export const DumaraoHang = () => (
  <g>
    {an(0, 12, <Insel land="weide" fern={0.36} saat={5} ruecken={[[-190, 158, 66], [30, 190, 74], [216, 130, 62]]} />)}
    {an(0, 12, <Insel land="weide" fern={0.18} saat={14} ruecken={[[-236, 112, 44], [-60, 150, 46], [226, 122, 47]]} />)}
    {an(-222, -28, <Baum h={48} b={54} saat={6} frei />)}{an(244, -30, <Baum h={46} b={50} saat={9} frei />)}{an(-286, -6, <Busch b={34} h={15} saat={4} s={LAUB} />)}
  </g>
)
