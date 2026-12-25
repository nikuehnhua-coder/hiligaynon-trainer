// Das Stück zwischen natürlichem Ufer und Kaimauer: fünf verschiedene Bauweisen, je Grenze eine (KAIECKE_AN).
// g = Grenze; links davon Land (bis etwa g − 104), rechts beginnt bei g + 74 die Kaimauer. Für Kai → Land wird gespiegelt.
import type { ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { BETON, blattAuf, EISEN, fleck, Fl, HOLZ, LAMPE, Li, re, reihe, STEIN, Steine, stufen, z, zufall } from '../bauten/teile'
import { MEER } from './boote'
import { Busch, graeser, GRAS, LAUB, LAUB_KUEHL, LAUB_WARM, Mensch } from './natur'
import { ERDE, SAND } from './strasse'

const LINIE = 6
const S = stufen(ton(BETON.grund, 0.02))
const FELS = stufen(mische(P.creme.schatten, N.asphalt, 0.5))
const ALGE = mische(P.gruen.schatten, S.tief, 0.45)
const O0 = SAND - 1
const SCHAUM = mische(MEER.licht, N.glas, 0.8)

/** Blockwurf aus kantigen Steinen: Fläche, Schattenseite links, helle Oberkante; Gischt am Wasser */
function Bloecke({ l, saat }: { l: [number, number, number][]; saat: number }) {
  const p = l.map(([x, y, r], i) => { const a = zufall(saat + i); const b = zufall(saat + i * 3); return { x, y, r, d: [[-r, y + r * 0.35], [-r * (0.75 + a * 0.2), y - r * 0.42], [-r * 0.2, y - r * (0.68 + b * 0.14)], [r * (0.55 + a * 0.2), y - r * 0.56], [r, y - r * 0.05], [r * 0.8, y + r * 0.5], [-r * 0.3, y + r * 0.58]].map(([q, w]) => [x + q, w]) } })
  const weg = (q: number[][]) => 'M' + q.map(([a, b]) => `${z(a)} ${z(b)}`).join('L') + 'z'
  return (
    <g>
      {p.map((q, i) => (
        <g key={i}>
          <path d={weg(q.d)} fill={[FELS.grund, ton(FELS.grund, -0.03), mische(FELS.grund, STEIN.grund, 0.4)][i % 3]} />
          <path d={weg([q.d[0], q.d[1], [q.x - q.r * 0.3, q.y - q.r * 0.1], [q.x - q.r * 0.1, q.y + q.r * 0.56], q.d[6]])} fill={FELS.schatten} />
          <path d={weg([q.d[1], q.d[2], q.d[3], q.d[4], [q.x + q.r * 0.2, q.y - q.r * 0.24], [q.x - q.r * 0.3, q.y - q.r * 0.1]])} fill={FELS.licht} />
        </g>
      ))}
    </g>
  )
}
const Gischtlinie = ({ a, e, y = LINIE + 2, saat }: { a: number; e: number; y?: number; saat: number }) => { const n = Math.ceil((e - a) / 9); return <Fl d={`M${a} ${y}` + reihe(n, (i) => `q4.500 ${z(-1.6 - zufall(saat + i) * 1.6)} 9 0`).join('') + reihe(n, (i) => `q-4.500 ${z(1.2 + zufall(saat + i * 3) * 1.4)} -9 0`).join('') + 'z'} f={N.weiss} /> }

/** 0: Bootsrampe zwischen Natursteinmauer und Kai, Beiboot auf der Rampe */
const rampe = (g: number, gras: boolean): ReactNode => (
  <g>
    <Fl d={re(g - 104, O0, 140, 15)} f={STEIN.schatten} />
    <Steine felder={[[g - 104, SAND + 1.6, 134, 12]]} saat={12} s={STEIN} bs={8} hs={3.2} dichte={0.85} fuge={0.5} />
    <Fl d={re(g - 106, SAND - 1.6, 136, 2.8)} f={STEIN.kante} /><Fl d={re(g - 106, SAND + 1.2, 136, 1)} f={STEIN.tief} />
    <Bloecke saat={3} l={reihe(27, (i): [number, number, number] => { const r = Math.floor(i / 9); return [g - 98 + (i % 9) * 13 + r * 6 + zufall(i) * 3, -9 + r * 6.6 + zufall(i * 3) * 2, 7 + zufall(i * 5) * 2.4] })} />
    <Gischtlinie a={g - 104} e={g + 14} y={LINIE + 4} saat={4} />
    <Fl d={`M${g + 26} ${O0}h50v32h-64z`} f={S.grund} /><Fl d={`M${g + 26} ${O0}h5l-14 32h-5z`} f={S.kante} />
    <Fl d={reihe(7, (i) => `M${z(g + 28.6 - i * 1.9)} ${SAND + 3 + i * 4.2}H${g + 74}v1.200H${z(g + 28 - i * 1.9)}z`).join('')} f={S.schatten} />
    <Fl d={`M${z(g + 16.4)} ${SAND + 21}H${g + 76}v10H${g + 12}z`} f={ALGE} /><Fl d={`M${z(g + 15)} ${SAND + 24.500}H${g + 76}v6.500H${g + 12}z`} f={mische(MEER.licht, ALGE, 0.35)} />
    <Gischtlinie a={g + 8} e={g + 76} y={LINIE + 3} saat={7} />
    <Fl d={`M${g + 40} ${O0}h2l-7 28h-3zM${g + 62} ${O0}h2l-4 28h-3z`} f={S.kante} />
    <path d={`M${g + 58} ${SAND + 5}q4 14 -1 26`} fill="none" stroke={HOLZ.kante} strokeWidth="0.9" /><Fl d={`M${g + 55} ${SAND + 5}q3 -4 6 0z`} f={EISEN.schatten} />
    <g transform={`translate(${g + 44} ${LINIE + 9})`}><Fl d="M-21 3.500q21 -3 42 0q-20 3.600 -42 0z" f={N.weiss} o={0.75} /><path d="M-17 -6H17q-3 8 -9 9H-9q-6 -1 -8 -9z" fill={P.blau.grund} /><path d="M-17 -6H17l-0.600 2H-16.400z" fill={N.weiss} /><path d="M-17 -6h6q0 6 4 9h-2q-6 -1 -8 -9z" fill={P.blau.schatten} /><Fl d={re(-9, -8, 5, 2) + re(3, -8, 5, 2)} f={HOLZ.licht} /></g>
    <Fl d={graeser(g - 110, g - 20, SAND + 3, 6, 5, gras ? 0.8 : 0.3)} f={LAUB.grund} />
  </g>
)
/** 1: Ufertreppe mit Laterne, Leute sitzen auf den Stufen */
const treppe = (g: number): ReactNode => {
  const st = reihe(6, (i): [number, number] => [-15 + i * 4.300, g - 84 - i * 5])
  return (
    <g>
      <Fl d={re(g - 108, O0, 184, 10)} f={S.licht} /><Fl d={re(g - 108, O0, 184, 1.600)} f={S.schatten} /><Fl d={reihe(9, (i) => `M${g - 96 + i * 20} ${O0 + 1.600}h0.800l-3 7h-0.800z`).join('')} f={S.schatten} />
      {st.map(([y, x], i) => <g key={i}><Fl d={re(x, y, g + 76 - x, 2.400)} f={i > 3 ? mische(S.kante, ALGE, 0.35) : S.kante} /><Fl d={re(x, y + 2.400, g + 76 - x, 2)} f={i > 3 ? ALGE : S.tief} /></g>)}
      <Fl d={`M${g - 90} ${O0}h7l-28 33h-9z`} f={S.grund} /><Fl d={`M${g - 85.500} ${O0}h2.500l-28 33h-2.500z`} f={S.kante} />
      <Gischtlinie a={g - 118} e={g + 76} y={LINIE + 4.500} saat={13} />
      <Bloecke saat={8} l={[[g - 126, 2, 9], [g - 134, 8, 7], [g - 117, 9, 6.500]]} />
      <Mensch x={g - 44} y={-9} hemd={P.rot.licht} hose={P.blau.schatten} pose="sitzt" haar="lang" saat={3} /><Mensch x={g - 31} y={-9} hemd={P.ocker.licht} hose={P.holz.schatten} pose="sitzt" saat={5} spiegel /><Mensch x={g + 22} y={-4.700} hemd={P.petrol.licht} hose={P.holz.schatten} pose="sitzt" haar="kappe" saat={8} />
      <Mensch x={g + 50} y={-15} hemd={N.weiss} hose={P.petrol.schatten} haar="hut" last="korb" pose="geht" saat={2} />
      <g transform={`translate(${g - 6} -15)`}><Fl d="M-3 0h6l-1 -2h-4zM-0.800 -2h1.600v-28h-1.600z" f={EISEN.schatten} /><Fl d="M-3 -30h6v-6h-6z" f={LAMPE} /><Fl d="M-4 -36h8l-4 -3.600zM-3.600 -30h7.200v1h-7.200z" f={EISEN.grund} /></g>
    </g>
  )
}
/** 2: Holzbohlwerk mit kurzem Steg, Netze trocknen am Geländer */
const bohlwerk = (g: number): ReactNode => (
  <g>
    <Fl d={re(g - 100, O0, 176, 12)} f={HOLZ.licht} /><Fl d={reihe(30, (i) => re(g - 97 + i * 6, O0, 0.700, 12)).join('')} f={HOLZ.schatten} /><Fl d={re(g - 100, O0, 176, 1)} f={HOLZ.kante} />
    <Fl d={re(g - 100, O0 + 12, 176, 19)} f={HOLZ.tief} />
    <Fl d={reihe(36, (i) => re(g - 100 + i * 4.900, O0 + 11 + zufall(i) * 1.600, 4.100, 20)).join('')} f={HOLZ.schatten} /><Fl d={reihe(36, (i) => re(g - 97.400 + i * 4.900, O0 + 12 + zufall(i) * 1.600, 1.100, 18)).join('')} f={HOLZ.grund} />
    <Fl d={re(g - 102, O0 + 15, 178, 2.200)} f={HOLZ.grund} /><Fl d={re(g - 102, O0 + 15, 178, 0.700)} f={HOLZ.licht} />
    <Fl d={reihe(36, (i) => re(g - 100 + i * 4.900, LINIE - 3 - zufall(i * 3) * 2, 4.600, 7)).join('')} f={mische(HOLZ.tief, P.gruen.schatten, 0.5)} />
    <Gischtlinie a={g - 104} e={g + 76} y={LINIE + 2.500} saat={21} />
    {/* Steg nach vorn */}
    <Fl d={`M${g - 34} 4h3v12h-3zM${g + 1} 4h3v12h-3zM${g - 43} 9h4.600v19h-4.600zM${g - 19} 9h4.600v19h-4.600zM${g + 7} 9h4.600v19h-4.600z`} f={HOLZ.tief} /><Fl d={`M${g - 40} 14h1.200v14h-1.200zM${g - 16} 14h1.200v14h-1.200zM${g + 10} 14h1.200v14h-1.200z`} f={HOLZ.licht} />
    <Fl d={`M${g - 36} ${O0 + 11}h40l9 18h-58z`} f={HOLZ.licht} /><Fl d={reihe(7, (i) => { const t = (i + 1) / 8; const y = O0 + 11 + 18 * t ** 1.300; const w = (y - O0 - 11) * 0.5; return `M${z(g - 36 - w)} ${z(y)}h${z(40 + w * 2)}v0.800h${z(-40 - w * 2)}z` }).join('')} f={HOLZ.schatten} /><Fl d={`M${g - 45} ${O0 + 29}h58v3h-58z`} f={HOLZ.schatten} /><Fl d={`M${g - 45} ${O0 + 29}h58v0.800h-58z`} f={HOLZ.kante} />
    <Gischtlinie a={g - 48} e={g + 16} y={28} saat={26} />
    <Li d={`M${g - 96} ${O0 + 1}v-12M${g - 76} ${O0 + 1}v-12M${g - 56} ${O0 + 1}v-12M${g + 26} ${O0 + 1}v-12M${g + 48} ${O0 + 1}v-12M${g + 70} ${O0 + 1}v-12M${g - 96} ${O0 - 9}h40M${g + 26} ${O0 - 9}h44`} f={HOLZ.schatten} b={1.600} />
    <Fl d={`M${g - 94} ${O0 - 9}q8 7 17 0q9 8 19 0l1 8q-9 6 -19 0q-9 6 -18 0z`} f={P.gruen.schatten} o={0.8} /><Li d={`M${g - 91} ${O0 - 7}l12 9M${g - 84} ${O0 - 5}l12 7M${g - 73} ${O0 - 7}l12 8M${g - 78} ${O0 - 5}l-10 7M${g - 60} ${O0 - 7}l-11 8`} f={P.gruen.licht} b={0.500} />
    <Mensch x={g - 14} y={3} hemd={P.blau.licht} hose={P.holz.schatten} haar="hut" last="korb" pose="geht" saat={4} /><Mensch x={g + 38} y={O0 + 9} hemd={P.rot.licht} hose={P.blau.schatten} haar="kappe" saat={6} spiegel />
    <g transform={`translate(${g + 56} ${O0 + 10})`}><Fl d="M-8 0l-1 -7h17l-1 7z" f={P.petrol.licht} /><Fl d="M-9 -7q4 -4 8 -1.600q5 -2.400 9 1.600z" f={N.weiss} /></g>
    <g transform={`translate(${g - 108} ${O0 + 9})`}><Busch b={26} h={13} saat={4} s={LAUB_WARM} /></g>
  </g>
)
/** 3: flache Steinböschung mit Weg und Geländer, Pflanzen in den Fugen, ein Rohr leitet Regenwasser ein */
const boeschung = (g: number, gras: boolean): ReactNode => {
  const reihen = reihe(6, (r) => ({ y: -11 + r * 3.800, x: g - 100 - r * 5 }))
  return (
    <g>
      <Fl d={re(g - 112, O0, 188, 12)} f={mische(P.creme.schatten, STEIN.licht, 0.5)} /><Fl d={re(g - 112, O0, 188, 1.200)} f={STEIN.schatten} />
      <Fl d={`M${g - 98} ${O0 + 11}H${g + 76}V13H${g - 132}z`} f={STEIN.tief} />
      {reihen.map(({ y, x }, r) => <Fl key={r} d={reihe(Math.ceil((g + 76 - x) / 11), (i) => { const a = x + i * 11 + (r % 2) * 5; const b = Math.min(10.200, g + 76 - a); return b > 2 ? `M${z(a + 0.600)} ${z(y + 0.400)}h${z(b - 1.200)}q0.800 1.500 0 3h${z(-b + 1)}q-1 -1.500 0.200 -3z` : '' }).join('')} f={[STEIN.licht, STEIN.grund, ton(STEIN.licht, -0.03), STEIN.grund, mische(STEIN.schatten, ALGE, 0.4), ALGE][r]} />)}
      <Fl d={reihe(24, (i) => { const r = i % 4; return re(g - 92 + zufall(i) * 160 - r * 4, -10.600 + r * 3.800, 5, 1) }).join('')} f={STEIN.kante} />
      <Fl d={reihe(13, (i) => { const x = g - 104 + zufall(i * 2.1) * 170; const y = -6 + (i % 4) * 3.800; return graeser(x, x + 6, y, 5, i, 1) }).join('')} f={LAUB.grund} />
      <Gischtlinie a={g - 134} e={g + 76} y={12.500} saat={31} />
      <Li d={`M${g - 100} ${O0 + 10}v-13M${g - 66} ${O0 + 10}v-13M${g - 32} ${O0 + 10}v-13M${g + 2} ${O0 + 10}v-13M${g + 36} ${O0 + 10}v-13M${g + 68} ${O0 + 10}v-13`} f={EISEN.schatten} b={1.500} /><Li d={`M${g - 100} ${O0 - 2}h170M${g - 100} ${O0 + 3}h170`} f={EISEN.licht} b={1} />
      <g transform={`translate(${g + 26} -3)`}><ellipse cx="0" cy="0" rx="6" ry="5" fill={BETON.kante} /><ellipse cx="0.600" cy="0.400" rx="4.200" ry="3.400" fill={BETON.tief} /><Fl d="M-2 1.600q2 2 5 0.400l2.400 13h-8z" f={SCHAUM} /><Li d="M0 3l0.600 11M2.400 3l1.400 11" f={N.weiss} b={0.700} /></g>
      <Mensch x={g - 50} y={O0 + 8} hemd={P.gruen.licht} hose={P.blau.schatten} pose="geht" saat={2} haar="lang" last="tasche" /><Mensch x={g - 16} y={O0 + 8} hemd={P.terra.licht} hose={P.petrol.schatten} saat={4} spiegel />
      <Bloecke saat={18} l={[[g - 132, 10, 8], [g - 121, 14, 6.500], [g - 143, 14, 6]]} />
      {gras && <g transform={`translate(${g - 118} ${O0 + 9})`}><Busch b={28} h={14} saat={6} s={LAUB_KUEHL} bluete={P.rot.licht} /></g>}
    </g>
  )
}
/** 4: Slip einer kleinen Werft: Kiesufer, Schienen, Boot auf dem Wagen wird gestrichen */
const slip = (g: number, gras: boolean): ReactNode => {
  const K = stufen(mische(ERDE.licht, STEIN.licht, 0.55))
  // Schienen laufen flach und schräg ins Wasser: linke und rechte Schiene in der Tiefe y
  const [lx, rx] = [(y: number) => g + 4 - y * 1.120, (y: number) => g + 41 - y * 0.600]
  const rand = reihe(15, (i) => `L${z(g + 76 - i * 14)} ${z(9 + Math.sin(i * 1.7) * 2.600 - (i > 11 ? (i - 11) * 7 : 0))}`).join('')
  return (
    <g>
      <Fl d={`M${g - 122} ${O0}H${g + 76}V9${rand}z`} f={K.tief} /><Fl d={`M${g - 118} ${O0}H${g + 76}V6${rand.replace(/ (-?[\d.]+)/g, (_, v) => ` ${z(+v - 3.400)}`)}z`} f={K.grund} />
      <Fl d={reihe(20, (i) => fleck(g - 104 + zufall(i) * 168, O0 + 4 + zufall(i * 3) * 20, 12 + zufall(i * 5) * 12, 2.200, i, 9)).join('')} f={K.licht} /><Fl d={reihe(60, (i) => { const y = O0 + 2 + zufall(i * 3.300) * 24; return re(g - 106 + zufall(i * 1.700) * 178, y, 1.600, 1) }).join('')} f={K.schatten} />
      <Gischtlinie a={g - 78} e={g + 76} y={LINIE + 4.500} saat={41} />
      {/* Schwellen und Schienen laufen ins Wasser */}
      <Fl d={reihe(8, (i) => { const y = 2 + i * 3.900; return `M${z(lx(y) - 6 - i * 0.4)} ${z(O0 + y)}H${z(rx(y) + 6 + i * 0.4)}l-0.8 1.900H${z(lx(y) - 7 - i * 0.4)}z` }).join('')} f={HOLZ.schatten} />
      <Fl d={[lx, rx].map((f) => `M${z(f(0) - 1)} ${O0}h2L${z(f(31) + 1.500)} ${O0 + 31}h-3z`).join('')} f={EISEN.schatten} /><Fl d={[lx, rx].map((f) => `M${z(f(0))} ${O0}h0.900L${z(f(31) + 1.200)} ${O0 + 31}h-1.200z`).join('')} f={EISEN.kante} /><Fl d={[lx, rx].map((f) => `M${z(f(31) - 1.500)} ${O0 + 31}h3L${z(f(39) + 1.500)} ${O0 + 39}h-3.200z`).join('')} f={mische(MEER.grund, EISEN.schatten, 0.35)} />
      <g transform={`translate(${g + 4} ${O0 + 17})`}>
        <Fl d="M-40 5h82l-8 3h-70z" f="#2c3a3a" o={0.28} /><Li d="M-26 4l5 -11M26 4l-5 -11M-32 3.500h64" f={HOLZ.grund} b={2.400} /><circle cx="-24" cy="4.500" r="2.600" fill={EISEN.dunkel} /><circle cx="24" cy="4.500" r="2.600" fill={EISEN.dunkel} />
        <Fl d="M-44 -21q18 5 42 5t46 -7q-3 15 -14 18.500h-58q-11 -3 -16 -16.500z" f={P.petrol.grund} /><Fl d="M-40.500 -12q17 4 40 4t39.500 -5q-3 7 -9 8.500h-58q-8 -2 -12.500 -7.500z" f={P.rot.grund} /><Fl d="M-44 -21q18 5 42 5t46 -7l-1 3.600q-21 6.400 -45 6.400t-41 -5z" f={N.weiss} /><Fl d="M10 -14.500q14 -1 26 -4l-2 5q-12 3 -24 3z" f={P.petrol.licht} /><Fl d="M-14 -16v-11h20v10.500z" f={P.creme.licht} /><Fl d="M-14 -16v-11h5v11.300z" f={P.creme.schatten} /><Fl d="M-16 -29h24v2.400h-24z" f={P.rot.grund} /><Fl d="M-6 -24h8v5h-8z" f={N.glasS} />
      </g>
      <Mensch x={g + 48} y={O0 + 22} hemd={P.ocker.licht} hose={P.blau.schatten} haar="kappe" pose="winkt" saat={3} spiegel /><Mensch x={g - 48} y={O0 + 23} hemd={N.weiss} hose={P.holz.schatten} haar="hut" pose="winkt" saat={7} />
      <g transform={`translate(${g + 62} ${O0 + 21})`}><Fl d="M-4 0v-6h7v6z" f={P.rot.licht} /><Fl d="M4 1v-5h6v5z" f={P.blau.licht} /><Fl d="M-4 -6h7v1.200h-7zM4 -4h6v1h-6z" f={N.weiss} /></g>
      <g transform={`translate(${g - 74} ${O0 + 14})`}><Fl d="M-14 0h30v-2.600h-30zM-12 -2.600h26v-2.600h-26zM-9 -5.200h20v-2.600h-20z" f={HOLZ.licht} /><Fl d="M-14 0h30v-0.900h-30zM-12 -2.600h26v-0.900h-26zM-9 -5.200h20v-0.900h-20z" f={HOLZ.schatten} /></g>
      {/* Gras wächst über den Rand der Aufschüttung */}
      <Fl d={reihe(5, (i) => fleck(g - 124 + zufall(i) * 9, O0 + 2 + i * 3.600, 20 + zufall(i * 3) * 9, 6, i + 5, 13)).join('')} f={GRAS.grund} /><Fl d={graeser(g - 130, g - 106, O0 + 7, 7, 3, 1.200) + graeser(g - 126, g - 104, O0 + 14, 7, 8, 1.200)} f={GRAS.schatten} /><Fl d={graeser(g - 128, g - 108, O0 + 11, 6, 5, 1)} f={GRAS.licht} />
      <Fl d={reihe(6, (i) => blattAuf(g - 98 + i * 3, O0 + 14, 230 + i * 16, 11, 1.300)).join('')} f={gras ? GRAS.schatten : LAUB.grund} />
      <Bloecke saat={9} l={[[g - 106, -3, 8], [g - 94, 3, 7], [g - 82, 7, 6]]} />
      {/* Steinschüttung vor der Stirnseite der Kaimauer: Sand und Beton stoßen nirgends glatt aneinander */}
      <Bloecke saat={23} l={[[g + 78, O0 + 9, 8], [g + 74, O0 + 18, 9], [g + 80, O0 + 27, 10], [g + 70, O0 + 33, 7]]} />
      <Fl d={reihe(5, (i) => blattAuf(g + 66 + i * 3, O0 + 14, 232 + i * 17, 9, 1.200)).join('')} f={LAUB.grund} />
    </g>
  )
}
const BAU = [rampe, treppe, bohlwerk, boeschung, slip]
/** Bauweise je Hafenende: „Ort<“ ist das linke Ende des Hafens, „Ort>“ das rechte */
const KAIECKE_AN: Record<string, number> = { 'Lapuz<': 1, 'Bacolod>': 3, 'Cadiz<': 4, 'Cadiz>': 0, 'San Carlos<': 2, 'San Carlos>': 1, 'Dumangas<': 2, 'Dumangas>': 3, 'Estancia<': 4, 'Estancia>': 0 }
/** Stege, über die keine Wellen gezeichnet werden: Umriss je Grenze (Weltkoordinaten) */
/** Schlüssel der Grenze zwischen zwei Halten: der Hafenort mit seiner Seite */
export const hafenende = (halte: { gruppe: string; ufer: unknown }[], i: number) => (halte[i].ufer === 'kai' ? `${halte[i].gruppe}>` : `${halte[i + 1].gruppe}<`)
export const stegUmrisse = (halte: { gruppe: string; ufer: unknown }[], g: number[], spiegel: (i: number) => boolean) => g.flatMap((x, i) => (KAIECKE_AN[hafenende(halte, i)] === 2 ? [[[-37, 5], [5, 5], [14, 28], [-46, 28]].map(([a, b]) => [x + (spiegel(i) ? -a : a), b])] : []))
const HINTEN = [STEIN.schatten, S.schatten, HOLZ.schatten, STEIN.schatten, mische(ERDE.schatten, STEIN.schatten, 0.5)]
export const kaiecke = (ende: string, g: number, gras: boolean) => {
  const n = KAIECKE_AN[ende] ?? 0
  // schmaler Streifen dahinter: schließt an Gehweg bzw. Straßenrand an, sonst blitzt dort Wasser durch
  return <g><Fl d={re(g - 98, SAND - 5, 174, 5)} f={HINTEN[n]} />{BAU[n](g, gras)}<Fl d={graeser(g - 106, g - 86, SAND + 1, 7, n + 2, 1.100)} f={GRAS.schatten} /><Fl d={graeser(g - 104, g - 88, SAND + 1.500, 6, n + 6, 0.900)} f={GRAS.licht} /></g>
}
