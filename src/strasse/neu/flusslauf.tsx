// Flaches Gezeitenwasser unter Mangroven (STIL.md, Abschnitt „Fels und Wasser“).
import { mische, N, P } from '../farben'
import { Fl, HOLZ, reihe, stufen, z, zufall } from '../bauten/teile'
import { MEER } from './boote'
import { WASSER } from './fels'
import { kontur, rausch2 } from './kontur'
import { GRAS, graeser, LAUB } from './natur'

const SCHLAMM = stufen(mische(P.holz.grund, P.ocker.schatten, 0.45))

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
