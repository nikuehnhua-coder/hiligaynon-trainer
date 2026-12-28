// Lichtquellen der Nacht: Jeepney innen und außen, Mond und Lampen auf dem Wasser, lange Schatten bei tiefer Sonne.
import { memo } from 'react'
import { Fl, re, reihe, Text, z, zufall } from '../bauten/teile'
import { raster } from './raster'
import { GEHWEG, MAUER } from './strasse'
import type { Station } from './stationen'
import type { Verlauf } from './ufer'
import { breiteVon, type Gesetzt } from './zeile'

const WARM = '#ffd38a'

/** Liegt als eigenes Bild über dem abgedunkelten Jeepney (gleiche Maße): Innenlicht, Lichterkette, Scheinwerfer, Rücklicht */
export const JeepLicht = memo(function JeepLicht() {
  const kette = reihe(17, (i) => { const x = -89 + i * 9.1; return { x, y: -80.4 + Math.abs(Math.sin((i * Math.PI) / 4)) * 2 } })
  return (
    <g>
      <defs>
        <linearGradient id="nl-innen" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffc873" stopOpacity="0.95" /><stop offset="1" stopColor="#f0913c" stopOpacity="0.4" /></linearGradient>
        <linearGradient id="nl-kegel"><stop offset="0" stopColor="#ffe9b0" stopOpacity="0.62" /><stop offset="1" stopColor="#ffe3a0" stopOpacity="0" /></linearGradient>
        <radialGradient id="nl-boden"><stop offset="0" stopColor="#ffe3a0" stopOpacity="0.62" /><stop offset="0.6" stopColor="#ffcf7c" stopOpacity="0.22" /><stop offset="1" stopColor="#ffc060" stopOpacity="0" /></radialGradient>
        <radialGradient id="nl-rot"><stop offset="0" stopColor="#ff6a4a" stopOpacity="0.85" /><stop offset="1" stopColor="#e03a2a" stopOpacity="0" /></radialGradient>
      </defs>
      {/* Lichtteppich auf der Straße: vorn aus den Scheinwerfern, seitlich aus den Fenstern */}
      <ellipse cx="168" cy="2" rx="74" ry="7.5" fill="url(#nl-boden)" /><ellipse cx="-14" cy="6" rx="104" ry="7" fill="url(#nl-boden)" opacity="0.5" />
      <path d="M103 -35L196 -44V2H150L103 -28z" fill="url(#nl-kegel)" />
      <g className="jeep-licht-koerper">
        {/* Fenster: warmes Licht, die Fahrgäste bleiben als Umrisse erkennbar */}
        <Fl d={reihe(6, (i) => re(-75 + i * 18.6, -66, 16, 20)).join('') + 'M39 -66h18l5 19h-23z'} f="url(#nl-innen)" />
        <Fl d={reihe(6, (i) => re(-75 + i * 18.6, -66, 16, 2.4)).join('')} f="#fff0c4" o={0.8} />
        {/* Der Name leuchtet wie ein Leuchtkasten; die Lichterkette hängt darüber an der Dachkante */}
        <Fl d={re(-62, -75.6, 84, 8)} f="#7e2631" /><Text x={-20} y={-69.4} g={6} f="#ffe7ad" t="ISLAND QUEEN" sperr={0.16} />
        {kette.map((q, i) => <g key={i}><circle cx={z(q.x)} cy={z(q.y)} r="4.6" fill="url(#neu-schein)" opacity="0.8" /><circle cx={z(q.x)} cy={z(q.y)} r="1.15" fill={[WARM, '#ff9b7a', '#9fe0d2', '#ffe9b0'][i % 4]} /></g>)}
        <circle cx="101" cy="-31.500" r="16" fill="url(#neu-schein)" /><circle cx="101.500" cy="-31.500" r="3.600" fill="#fff4d2" />
        <circle cx="-93" cy="-26" r="11" fill="url(#nl-rot)" />
      </g>
    </g>
  )
})

/** Schein auf dem Wasser: Mondstraße je Station, Lichtsäulen der Lampen am Ufer. `gruppe` trennt zwei Bilder, die sich abwechselnd heller zeigen (Glitzern). */
export function WasserLicht({ von, bis, unten, v, hell, mond, warm, gruppe }: { von: number; bis: number; unten: number; v: Verlauf; hell: (x: number) => number; mond: number[]; /** Abendsonne statt Mond */ warm?: boolean; gruppe: 0 | 1 }) {
  const nass = (x: number, y: number) => y > v.kante(x) + 3
  const strich = (x: number, y: number, w: number) => (nass(x - w / 2, y) && nass(x + w / 2, y) ? `M${z(x - w / 2)} ${z(y)}q${z(w / 2)} -1.100 ${z(w)} 0q${z(-w / 2)} 1.100 ${z(-w)} 0z` : '')
  const n = Math.ceil((unten - 4) / 3.4)
  return (
    <g>
      {mond.filter((x) => x > von - 90 && x < bis + 90).map((x) => (
        <g key={x}>
          <Fl d={reihe(n * 2, (i) => { if ((i + gruppe) % 2) return ''; const y = 9 + (i / 2) * 3.4; const b = 11 + y * 0.6; return strich(x + (zufall(i * 3.1 + x) - 0.5) * b * 1.5, y, b * (0.5 + zufall(i * 1.7 + x) * 0.9)) }).join('')} f={warm ? '#ffc98a' : '#cfe0e6'} o={0.62} />
          <Fl d={reihe(n, (i) => { if ((i + gruppe) % 2) return ''; const y = 10 + i * 3.4; return strich(x + (zufall(i * 5.1 + x) - 0.5) * 11, y, 6 + zufall(i * 2.9) * 11) }).join('')} f={warm ? '#fff0c4' : '#fbf6dc'} o={0.85} />
        </g>
      ))}
      {raster(von, bis, 47, 5, 0.8, 20).filter((q) => zufall(q.i * 7.7) < hell(q.x)).map((q) => (
        <Fl key={q.i} d={reihe(7, (i) => ((i + gruppe) % 2 ? '' : strich(q.x + (zufall(q.i + i * 3) - 0.5) * 4, v.kante(q.x) + 6 + i * 3.6, (7 - i * 0.6) * (0.7 + zufall(q.i * 3 + i) * 0.6)))).join('')} f={q.r < 0.2 ? '#ff9b6a' : q.r < 0.32 ? '#9fe0c4' : '#ffc866'} o={0.55} />
      ))}
    </g>
  )
}

/** Tiefe Sonne: lange Schatten der Häuserzeile fallen über Gehweg und Straße nach links vorn, durch die Lücken scheint es warm */
export function LangeSchatten({ zeilen, stationen, abstand, dx, von, bis }: { zeilen: Gesetzt[]; stationen: Station[]; abstand: number; dx: number; von: number; bis: number }) {
  const [o, u] = [GEHWEG + 3, MAUER + 4]
  const fall = (x: number, b: number, h: number) => { const t = Math.min(1, h / 150); const y = o + (u - o) * (0.42 + 0.58 * t); return `M${z(x - b)} ${o}H${z(x + b)}L${z(x + b - (y - o) * 1.75)} ${z(y)}H${z(x - b - (y - o) * 1.75)}z` }
  const d = [
    ...zeilen.filter((g) => ['haus', 'block', 'land'].includes(g.teil.art) && g.x > von - 260 && g.x < bis + 260).map((g) => fall(g.x, breiteVon(g.teil) / 2 - 2, g.teil.art === 'haus' ? 105 : g.teil.art === 'block' ? 150 : 62)),
    ...stationen.map((s, i) => { const x = i * abstand + dx; return x > von - 400 && x < bis + 400 ? fall(x + (s.wz.links + s.wz.rechts) / 2, (s.wz.rechts - s.wz.links) / 2 - 34, 95) : '' }),
  ].join('')
  return <Fl d={d} f="#3b2f5e" />
}
/** Glühwürmchen über dem Gras, nur auf dem Land */
export function Gluehwuermchen({ von, bis, unten, v, p, gruppe }: { von: number; bis: number; unten: number; v: Verlauf; p: (x: number) => number; gruppe: 0 | 1 }) {
  const l = raster(von, bis, 19, 71, 0.9, 12).map((q) => ({ ...q, y: -10 + zufall(q.i * 4.3) * (unten + 2) })).filter((q) => (q.i & 1) === gruppe && zufall(q.i * 2.9) < 0.62 * p(q.x) && q.y < v.kante(q.x) - 2)
  return <g>{l.map((q) => <g key={q.i}><circle cx={z(q.x)} cy={z(q.y)} r="4.4" fill="#d9f27a" opacity="0.2" /><circle cx={z(q.x)} cy={z(q.y)} r="1" fill="#f0ffb0" /></g>)}</g>
}
