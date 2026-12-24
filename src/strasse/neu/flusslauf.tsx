// Ein Fluss kreuzt die Straße: hinten der Lauf beim Wahrzeichen, die Straße selbst ist dort eine niedrige Brücke,
// vorn fließt das Wasser unter ihr heraus in den Fluss im Vordergrund (STIL.md, Abschnitt „Fels und Wasser").
import { mische, N, P } from '../farben'
import { BETON, blattAuf, Fl, HOLZ, Li, re, reihe, stufen, z, zufall } from '../bauten/teile'
import { MEER } from './boote'
import { Felsblock, FELS_NASS, WASSER } from './fels'
import { kontur, rausch, rausch2 } from './kontur'
import { GRAS, graeser, LAUB, LAUB_KUEHL } from './natur'

type P2 = [number, number]
const linie = (p: P2[]) => p.map(([x, y]) => `L${z(x)} ${z(y)}`).join('')
const SCHLAMM = stufen(mische(P.holz.grund, P.ocker.schatten, 0.45))

interface Lauf {
  /** Ufer als Stützpunkte [x, y] von hinten nach vorn */
  links: P2[]
  rechts: P2[]
  saat?: number
  /** helle Wasserlinie an diesen Stellen im Wasser (Pfeiler): [Mitte, y, Breite] */
  pfeiler?: [number, number, number][]
}
/** Flusslauf hinter der Straße: schlammiger Saum, flaches helles Wasser, dunkle Mitte, Schilf und Steine am Rand */
export function Flusslauf({ links, rechts, saat = 1, pfeiler = [] }: Lauf) {
  const [y0, y1] = [links[0][1], links[links.length - 1][1]]
  const n = Math.max(8, Math.round((y1 - y0) / 3))
  const an = (p: P2[], y: number) => { const i = Math.max(1, p.findIndex((q) => q[1] >= y - 0.001)); const [a, b] = [p[i - 1], p[i]]; const t = (y - a[1]) / Math.max(0.1, b[1] - a[1]); const u = t * t * (3 - 2 * t); return a[0] + (b[0] - a[0]) * u }
  const ufer = (d: number, v: 1 | -1): P2[] => reihe(n + 1, (i): P2 => { const y = y0 + ((y1 - y0) * i) / n; const nah = 0.45 + (0.9 * i) / n; return [an(v < 0 ? links : rechts, y) + v * (d * nah + (rausch(y * 2.3, 11, saat + v) - 0.5) * 9 * nah), y] })
  const flaeche = (d: number, oben = 0) => { const [l, r] = [ufer(d, -1), ufer(d, 1).reverse()]; return `M${z(l[0][0])} ${z(y0 - oben)}` + linie(l) + linie(r) + `L${z(r[r.length - 1][0])} ${z(y0 - oben)}z` }
  const rand = ([-1, 1] as const).flatMap((v) => ufer(2, v).filter((_, i) => i > 0).map(([x, y], i) => ({ x, y, v, i: i * 2 + (v > 0 ? 1 : 0), g: 0.5 + (0.6 * (y - y0)) / (y1 - y0) })))
  const wellen = (k: number, m: number) => reihe(m, (i) => { const y = y0 + 3 + (y1 - y0 - 5) * zufall(saat + i * 2.9 + k); const [a, b] = [an(links, y) + 9, an(rechts, y) - 9]; const w = (5 + zufall(i + k) * 13) * (0.5 + (0.8 * (y - y0)) / (y1 - y0)); const x = a + (b - a - w) * zufall(saat * 3 + i * 1.7 + k); return `M${z(x)} ${z(y)}q${z(w * 0.5)} -1.300 ${z(w)} 0q${z(-w * 0.5)} 1.200 ${z(-w)} 0z` }).join('')
  const schilf = rand.filter((s) => zufall(saat + s.i * 1.9) > 0.42)
  return (
    <g>
      <Fl d={flaeche(6, 1.6)} f={SCHLAMM.schatten} /><Fl d={flaeche(3.6, 0.8)} f={SCHLAMM.licht} />
      <Fl d={flaeche(1)} f={WASSER.licht} /><Fl d={flaeche(-5)} f={MEER.licht} /><Fl d={flaeche(-15)} f={mische(MEER.licht, MEER.grund, 0.5)} /><Fl d={flaeche(-34)} f={MEER.grund} />
      <Fl d={wellen(3, 15)} f={mische(MEER.licht, N.glas, 0.45)} /><Fl d={wellen(41, 9)} f={MEER.schatten} o={0.6} /><Fl d={wellen(77, 6)} f={N.weiss} o={0.85} />
      {/* Das ferne Ufer wächst über die Wasserkante: kein gerader Beckenrand */}
      <Fl d={reihe(Math.ceil((rechts[0][0] - links[0][0] + 30) / 11), (i) => { const x = links[0][0] - 15 + i * 11; const h = 5 + zufall(saat + i * 1.7) * 5; return `M${z(x - 9)} ${z(y0 + 1 + zufall(saat + i) * 3.600)}q1 ${z(-h)} 8 ${z(-h)}t11 ${z(h * 0.7)}q-8 ${z(h * 0.5)} -19 ${z(h * 0.3)}z` }).join('')} f={LAUB.schatten} /><Fl d={reihe(Math.ceil((rechts[0][0] - links[0][0]) / 17), (i) => graeser(links[0][0] + i * 17, links[0][0] + i * 17 + 13, y0 + 3 + zufall(saat + i * 3) * 2, 7, saat + i, 0.7)).join('')} f={LAUB_KUEHL.grund} />
      {pfeiler.map(([x, y, b]) => <g key={x}><Fl d={re(x - b / 2, y, b, 9)} f={MEER.schatten} o={0.55} /><Fl d={`M${z(x - b * 0.7)} ${z(y + 0.6)}q${z(b * 0.3)} -2.200 ${z(b * 0.7)} -1.300t${z(b * 0.7)} 0.800q${z(-b * 0.4)} 2 ${z(-b * 0.8)} 1.600t${z(-b * 0.6)} -1.100z`} f={N.weiss} /></g>)}
      {/* Ufer: Steine im Flachen, Schilf und Gras darüber */}
      {rand.filter((s) => s.i % 5 === 2).map((s) => <Felsblock key={`${s.v}${s.i}`} x={s.x - s.v * 3} y={s.y + 2} b={11 * s.g + 3} h={6 * s.g + 1} saat={saat + s.i} s={FELS_NASS} moos={0.4} />)}
      <Fl d={schilf.map((s) => reihe(5, (k) => blattAuf(s.x + s.v * 3 + (k - 2) * 2.2, s.y + 1.5, 270 + (k - 2) * 11 + (zufall(s.i + k) - 0.5) * 12, (15 + zufall(s.i * 3 + k) * 9) * s.g, 1.1)).join('')).join('')} f={LAUB_KUEHL.schatten} />
      <Fl d={schilf.map((s) => reihe(4, (k) => blattAuf(s.x + s.v * 4 + (k - 1.5) * 2.4, s.y + 2, 270 + (k - 1.5) * 15 + (zufall(s.i * 2 + k) - 0.5) * 12, (11 + zufall(s.i + k * 3) * 8) * s.g, 0.9)).join('')).join('')} f={GRAS.licht} />
      <Fl d={rand.map((s) => graeser(s.x + s.v * 6 - 6, s.x + s.v * 6 + 6, s.y + 2, 6 * s.g + 1, s.i + saat, 0.8)).join('')} f={LAUB.schatten} />
    </g>
  )
}

const POSTEN = 13
/** Geländer der Straßenbrücke auf der hinteren Seite: Betonpfosten mit zwei Holmen; y = Straßenrand */
export function Brueckengelaender({ l, r, y = 37 }: { l: number; r: number; y?: number }) {
  const n = Math.round((r - l) / POSTEN)
  const x = (i: number) => l + ((r - l) * i) / n
  return (
    <g>
      <Fl d={re(l - 5, y - 4, r - l + 10, 5)} f={BETON.schatten} /><Fl d={re(l - 5, y - 4, r - l + 10, 1.3)} f={BETON.kante} />
      <Fl d={re(l, y - 15.4, r - l, 2.8) + re(l, y - 9.6, r - l, 2.2)} f={BETON.licht} /><Fl d={re(l, y - 13.2, r - l, 0.8) + re(l, y - 7.9, r - l, 0.7)} f={BETON.schatten} />
      <Fl d={reihe(n + 1, (i) => re(x(i) - 1.7, y - 17.4, 3.4, 13.6)).join('')} f={BETON.grund} /><Fl d={reihe(n + 1, (i) => re(x(i) + 0.7, y - 17.4, 1, 13.6) + re(x(i) - 2.1, y - 18, 4.2, 1.2)).join('')} f={BETON.kante} />
      {[l - 4, r + 4].map((q) => <g key={q}><Fl d={re(q - 4, y - 21, 8, 22)} f={BETON.grund} /><Fl d={re(q - 4, y - 21, 2, 22)} f={BETON.schatten} /><Fl d={re(q - 5, y - 23, 10, 2.6)} f={BETON.kante} /><Fl d={re(q - 4, y - 14, 8, 3)} f={P.ocker.licht} /></g>)}
      <Fl d={graeser(l - 12, l - 2, y + 1, 7, 3, 1) + graeser(r + 2, r + 13, y + 1, 7, 6, 1)} f={LAUB.schatten} />
    </g>
  )
}
/** Vordere Seite derselben Brücke: Betonbalken auf Pfeilern, darunter strömt der Fluss heraus; y = Unterkante der Fahrbahn */
export function Strassenbruecke({ l, r, y = -28, saat = 1 }: { l: number; r: number; y?: number; saat?: number }) {
  const n = Math.max(2, Math.round((r - l) / 62))
  const x = (i: number) => l + ((r - l) * i) / n
  const w = y + 18
  const strom = (k: number, m: number) => reihe(m, (i) => { const [a, b] = [l + 8 + (r - l - 30) * zufall(saat + i * 2.3 + k), 6 + zufall(i * 1.9 + k) * 12]; return `M${z(a)} ${z(w + 2 + zufall(saat + i * 3.7 + k) * 17)}q${z(b * 0.5)} -1.300 ${z(b)} 0q${z(-b * 0.5)} 1.200 ${z(-b)} 0z` }).join('')
  return (
    <g>
      <Fl d={re(l, y + 7, r - l, w - y - 6)} f={mische(MEER.tief, N.dunkel, 0.45)} /><Fl d={re(l, w - 3, r - l, 3)} f={MEER.tief} />
      <Fl d={re(l, w - 0.5, r - l, 6)} f={MEER.schatten} o={0.6} />
      {reihe(n - 1, (i) => <g key={i}><Fl d={re(x(i + 1) - 5, y + 6, 10, w - y - 4)} f={BETON.schatten} /><Fl d={re(x(i + 1) + 1, y + 6, 4, w - y - 4)} f={BETON.grund} /><Fl d={re(x(i + 1) - 5, w - 2.4, 10, 3)} f={mische(BETON.dunkel, LAUB.tief, 0.5)} /><Fl d={`M${z(x(i + 1) - 9)} ${w + 0.8}q4 -2.400 9 -1.400t9 0.900q-5 2 -10 1.600t-8 -1.100z`} f={N.weiss} /></g>)}
      <Fl d={re(l - 6, y - 1.4, r - l + 12, 9.4)} f={BETON.grund} /><Fl d={re(l - 6, y - 1.4, r - l + 12, 2)} f={BETON.kante} /><Fl d={re(l - 6, y + 5.8, r - l + 12, 2.200)} f={BETON.schatten} />
      <Fl d={reihe(n * 3, (i) => re(l + 9 + (i * (r - l - 14)) / (n * 3 - 1), y + 8, 1.6, 3 + zufall(saat + i) * 4)).join('')} f={BETON.tief} o={0.5} />
      <Fl d={reihe(n * 2, (i) => re(l + 12 + (i * (r - l - 26)) / (n * 2 - 1), y + 2.4, 7, 1.600)).join('')} f={BETON.schatten} />
      {/* Flügelmauern und Steinschüttung an beiden Enden */}
      {([[l, -1], [r, 1]] as const).map(([q, v]) => <g key={v}><Fl d={`M${q - v * 2} ${y - 1.4}h${v * 15}l${v * 9} ${w - y + 5}h${-v * 24}z`} f={v < 0 ? BETON.schatten : BETON.licht} /><Fl d={`M${q - v * 2} ${y - 1.4}h${v * 15}l${v * 0.8} 1.900h${-v * 15.8}z`} f={BETON.kante} />{[0, 1, 2].map((i) => <Felsblock key={i} x={q + v * (9 + i * 11)} y={w + 9 + (i % 2) * 3} b={15 - i * 2} h={9 - i} saat={saat + i * 3 + (v > 0 ? 20 : 0)} s={FELS_NASS} moos={0.5} />)}</g>)}
      <Fl d={graeser(l - 34, l - 6, y + 15, 9, saat, 0.9) + graeser(r + 6, r + 34, y + 15, 9, saat + 4, 0.9)} f={LAUB.schatten} /><Fl d={graeser(l - 32, l - 8, y + 17, 7, saat + 2, 0.7) + graeser(r + 8, r + 32, y + 17, 7, saat + 6, 0.7)} f={GRAS.licht} />
      <Fl d={strom(3, 10)} f={mische(MEER.licht, N.glas, 0.5)} /><Fl d={strom(23, 6)} f={N.weiss} o={0.85} />
    </g>
  )
}
/** Angler, der am Ufer sitzt; v = Blickrichtung, Schnur endet bei (dx, dy) im Wasser */
export const Rute = ({ v = 1, dx = 34, dy = 14 }: { v?: 1 | -1; dx?: number; dy?: number }) => <><Li d={`M${v * 7} -13L${v * dx} -30`} f={HOLZ.licht} b={1.1} /><Li d={`M${v * dx} -30V${dy}`} f={N.weiss} b={0.4} /><circle cx={v * dx} cy={dy} r="1.4" fill={P.rot.licht} /><Li d={`M${z(v * dx - 4)} ${dy + 1}q4 1.600 8 0`} f={N.weiss} b={0.6} /></>

/** Flaches Gezeitenwasser unter Mangroven: kein Becken, sondern Rinnen und Pfützen, die in Schlick und Gras auslaufen; Fußlinie der Bäume bei y = 0 */
export function Watt({ l, r, saat = 1, oben = -9, unten = 30 }: { l: number; r: number; saat?: number; oben?: number; unten?: number }) {
  const [b, m, h] = [r - l, (l + r) / 2, unten - oben]
  const mitte = oben + h * 0.4
  const feld = (x: number, y: number) => 1 - Math.abs((x - m) / (b / 2 + 14)) ** 3 - Math.abs((y - mitte) / (h * (y < mitte ? 0.5 : 0.66))) ** 2.2 * 0.75 + (rausch2(x, y, 38, 8, saat) - 0.5) * 1.05 + (rausch2(x, y, 13, 4, saat + 3) - 0.5) * 0.5
  const insel = (t: number) => kontur(feld, t, l - 26, r + 26, oben - 6, unten + 8, 4, 2)
  const p = reihe(46, (i) => ({ x: l - 6 + zufall(saat + i * 2.3) * (b + 12), y: oben + 2 + zufall(saat * 2 + i * 3.1) * (h - 2), i })).map((q) => ({ ...q, f: feld(q.x, q.y) }))
  return (
    <g>
      <Fl d={insel(-0.12)} f={mische(SCHLAMM.grund, GRAS.grund, 0.55)} /><Fl d={insel(0.1)} f={SCHLAMM.grund} /><Fl d={insel(0.27)} f={SCHLAMM.schatten} />
      <Fl d={insel(0.33)} f={mische(MEER.licht, WASSER.licht, 0.45)} /><Fl d={insel(0.52)} f={MEER.licht} /><Fl d={insel(0.88)} f={mische(MEER.licht, MEER.grund, 0.6)} />
      <Fl d={p.filter((q) => q.f > 0.5 && q.i % 2).map(({ x, y, i }) => `M${z(x)} ${z(y)}q${4 + (i % 4)} -1.200 ${9 + (i % 5) * 2} 0q${-4 - (i % 4)} 1.100 ${-9 - (i % 5) * 2} 0z`).join('')} f={mische(MEER.licht, N.glas, 0.5)} />
      {/* Atemwurzeln im Schlick, Gras und Schilf wachsen hinein */}
      <Fl d={p.filter((q) => q.f > 0.12 && q.f < 0.75).map(({ x, y, i }) => reihe(3, (k) => `M${z(x + k * 3.4)} ${z(y + (k % 2))}l0.800 ${z(-3.4 - ((i + k) % 3) * 1.4)}l0.900 ${z(3.4 + ((i + k) % 3) * 1.4)}z`).join('')).join('')} f={HOLZ.schatten} />
      <Fl d={p.filter((q) => q.f > -0.2 && q.f < 0.2).map(({ x, y, i }) => graeser(x - 7, x + 7, y + 1, 6.5, saat + i, 0.9)).join('')} f={LAUB.schatten} /><Fl d={p.filter((q) => q.f > -0.24 && q.f < 0.14 && q.i % 2).map(({ x, y, i }) => graeser(x - 5, x + 8, y + 2, 5.5, saat + i + 5, 0.8)).join('')} f={GRAS.licht} />
    </g>
  )
}
