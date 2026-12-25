// Die große Glocke von Pan-ay: das Original ist etwa 2,1 m breit und 1,5 m hoch (1878 aus gespendeten Münzen gegossen). Man sieht sie von
// unten: Ringe und Rand wölben sich nach oben, darunter ein Blick in die dunkle Öffnung mit dem Klöppel. x = 0 Mitte, y = 0 Unterrand.
import { mische, N, P, ton } from '../farben'
import { EISEN, Fl, HOLZ, INNEN, INNEN_W, LAMPE, Li, re, reihe, stufen, z, zufall, type Stufen } from '../bauten/teile'
import { NurNacht } from './spaet'

const B = stufen(mische(P.ocker.schatten, P.holz.grund, 0.38))
const PATINA = mische(P.petrol.licht, P.gruen.licht, 0.42)
/** halbe Breite in der Höhe h (0 unten, 34 Schulter) */
const PROFIL: [number, number][] = [[0, 25], [2.5, 24.6], [6, 21.5], [10, 18.6], [15, 16.6], [21, 15.4], [27, 14.4], [31, 12.4], [33.5, 9]]
const breite = (h: number) => { const i = Math.max(1, PROFIL.findIndex(([q]) => q >= h)); const [[a, b], [c, d]] = [PROFIL[i - 1], PROFIL[i]]; return b + ((d - b) * (h - a)) / (c - a) }
const seite = (v: number, bis = 1) => PROFIL.map(([h, b]) => [v * b * bis, -h] as const)
/** Band rundum, nach oben gewölbt (von unten gesehen); u0…u1 = Anteil der Breite */
const band = (h: number, d: number, u0 = -1, u1 = 1) => {
  const p = (u: number, q: number) => `${z(breite(q) * u)} ${z(-q - 3.2 * (1 - u * u))}`
  const n = 10
  return 'M' + reihe(n + 1, (i) => p(u0 + ((u1 - u0) * i) / n, h)).join('L') + 'L' + reihe(n + 1, (i) => p(u1 + ((u0 - u1) * i) / n, h - d)).join('L') + 'z'
}
const streifen = (u0: number, u1: number) => { const l = PROFIL.map(([h, b]) => [b * u0, -h - 3.2 * (1 - u0 * u0) * (h < 33 ? 1 : 0.3)]); const r = PROFIL.map(([h, b]) => [b * u1, -h - 3.2 * (1 - u1 * u1) * (h < 33 ? 1 : 0.3)]); return 'M' + [...l, ...r.reverse()].map(([x, y]) => `${z(x)} ${z(y)}`).join('L') + 'z' }

export function GrosseGlocke() {
  const koerper = 'M' + seite(-1).map(([x, y]) => `${z(x)} ${z(y)}`).join('L') + 'Q-7 -37 0 -37Q7 -37 9 -33.500L' + [...seite(1)].reverse().map(([x, y]) => `${z(x)} ${z(y)}`).join('L') + 'Q0 -6.400 -25 0z'
  return (
    <g>
      {/* Öffnung von unten: Lippe, dunkles Inneres, Klöppel */}
      <Fl d="M-25 0Q-24 4.600 0 4.800Q24 4.600 25 0Q0 -6.400 -25 0z" f={B.tief} /><Fl d="M-22.500 0Q-21 3 0 3.200Q21 3 22.500 0Q0 -5.800 -22.500 0z" f={INNEN} /><Fl d="M4 3.100Q20 2.700 22.500 0q-1.500 -0.500 -3 -0.800q-3 2.200 -15.500 2.700z" f={B.schatten} />
      <Li d="M0 -4V5.500" f={EISEN.licht} b={2.200} /><Fl d="M-3.700 7.200a3.700 3.900 0 1 0 7.400 0a3.700 3.900 0 1 0 -7.400 0zM-1.200 10.500h2.400v3h-2.400z" f={EISEN.grund} /><Fl d="M0.300 4a3.700 3.900 0 0 1 3 4.600q-1.300 -0.300 -2 -1.600t-1 -3z" f={EISEN.kante} />
      {/* Körper: links im Schatten, rechts Licht, schmale Glanzkante, ganz außen Gegenlicht */}
      <Fl d={koerper} f={B.grund} /><Fl d={streifen(-1, -0.52)} f={B.schatten} /><Fl d={streifen(-1, -0.8)} f={B.tief} /><Fl d={streifen(0.18, 0.86)} f={B.licht} /><Fl d={streifen(0.44, 0.62)} f={B.kante} /><Fl d={streifen(0.5, 0.55)} f={P.creme.licht} />
      {/* Patina: Schulter, Läufer unter den Ringen, Rand */}
      <Fl d={band(33, 3.4) + 'M-9 -33.500Q-7 -37 0 -37Q7 -37 9 -33.500Q0 -36 -9 -33.500z'} f={PATINA} o={0.88} /><Fl d={reihe(13, (i) => { const u = -0.92 + i * 0.152; const l = 2.5 + zufall(i * 3.1) * 7; const x = breite(26) * u; const y = -26 - 3.2 * (1 - u * u); return `M${z(x - 0.9)} ${z(y)}h${z(1.6 + zufall(i) * 1.4)}l-0.700 ${z(l)}z` }).join('')} f={PATINA} o={0.85} /><Fl d={band(8.6, 2.2)} f={PATINA} o={0.55} />
      {/* Ringe: Schattenkante unter heller Kante */}
      {[[29.6, 1.7], [26.6, 1.2], [15.4, 1.2], [9.6, 1.8], [4.4, 1.6]].map(([h, d]) => <g key={h}><Fl d={band(h - d * 0.7, d)} f={B.tief} /><Fl d={band(h, d)} f={B.grund} /><Fl d={band(h, d * 0.55, 0.05, 0.95)} f={B.kante} /></g>)}
      {/* angedeutete Inschrift zwischen den Ringen: Striche statt Buchstaben */}
      <Fl d={[23.6, 19.8].map((h, k) => reihe(15, (i) => { const u = -0.84 + i * 0.118; if (zufall(i * 2.3 + k * 7) < 0.16) return ''; const x = breite(h) * u; const y = -h - 3.2 * (1 - u * u); const b = (0.9 + zufall(i * 5 + k) * 0.7) * Math.sqrt(1 - u * u * 0.8); return re(x, y, b, 2.3) + (i % 3 ? re(x, y, b * 1.5, 0.6) : re(x, y + 1.7, b * 1.4, 0.6)) }).join('')).join('')} f={B.tief} />
      <Fl d={band(2.6, 2.6, 0.1, 0.96)} f={B.kante} o={0.8} />
    </g>
  )
}
/** Offenes Turmgeschoss mit der Glocke: x = 0 Mitte, y = 0 Brüstung; Öffnung 58 breit, 62 hoch */
export function Glockenstube({ s, q }: { s: Stufen; q: Stufen }) {
  const bogen = (r: number, u = 0) => `M${-r} ${u}V-33a${r} ${r} 0 0 1 ${2 * r} 0V${u}z`
  const [W, H] = [stufen(HOLZ.schatten), HOLZ]
  return (
    <g>
      <Fl d={bogen(31.5)} f={q.schatten} /><Fl d={`M-31.500 -33a31.500 31.500 0 0 1 63 0V0h-2.500V-33a29 29 0 0 0 -58 0z`} f={q.kante} />
      <Fl d={bogen(29)} f={INNEN} />
      {/* Blick durch den Turm: gegenüberliegender Bogen, davor der Schatten der Glocke; linke Leibung liegt im Licht */}
      <Fl d="M-15 0V-25a19 19 0 0 1 36 0V0z" f={mische(N.glas, INNEN, 0.5)} /><Fl d="M-15 0V-25a19 19 0 0 1 9 -14.500q-4 7 -4 15V0z" f={mische(N.glas, INNEN, 0.72)} />
      <Fl d="M-29 0V-33a29 29 0 0 1 9 -21q-2 9 -2 20V0z" f={s.schatten} /><Fl d="M-29 0V-33a29 29 0 0 1 4 -14.700q-0.500 6 -0.500 14V0z" f={s.grund} /><Fl d="M29 0V-33a29 29 0 0 0 -4 -14.700q1 7 1 14.700V0z" f={ton(INNEN, 0.03)} />
      <Li d="M-28 -9h6M-28.500 -18h6.500M-28.500 -27h6.500M-28.500 -36h7M-26 -45h5" f={s.tief} b={0.700} />
      <Fl d="M-23 -48Q-26 -26 -23 -6Q-8 -1 18 -3L22 -42z" f={INNEN} o={0.55} />
      <NurNacht><Fl d="M-22 0V-34a26 26 0 0 1 44 0V0z" f={INNEN_W} /><circle cx="0" cy="-46" r="1.600" fill={LAMPE} /></NurNacht>
      {/* Balken mit Eisenbändern, Krone der Glocke */}
      <Fl d="M-25 -51.500h50v7.500h-50z" f={W.grund} /><Fl d="M-25 -51.500h50v1.500h-50z" f={H.licht} /><Fl d="M-25 -45.800h50v1.800h-50z" f={W.tief} /><Li d="M-22 -48.500h14M3 -47.500h16M-12 -46.700h9" f={W.tief} b={0.600} />
      <Li d="M-7 -40v-6.500a3.500 3.500 0 0 1 7 0v6.500a3.500 3.500 0 0 0 7 0v-6.500M-3.500 -50V-40M3.500 -50V-40" f={B.schatten} b={2.200} /><Fl d="M-9.500 -53h3.500v10h-3.500zM6 -53h3.500v10H6z" f={EISEN.grund} /><Fl d="M8.500 -53h1v10h-1zM-7 -53h1v10h-1z" f={EISEN.kante} />
      <g data-davor="" transform="translate(0 -9.500)"><GrosseGlocke /></g>
    </g>
  )
}
