// Kleine zusammenhängende Gruppen für den Straßenrand vorn: Dinge, die zusammengehören, mit Boden, Gras und Schatten verbunden.
// Fußlinie y = 0, etwa 90–130 breit, höchstens 30 hoch. Schilder nur englisch.
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { BAMBUS, blattAuf, EISEN, fleck, Fl, HOLZ, Li, re, reihe, STEIN, Text, z, zufall } from '../bauten/teile'
import { Bambuszaun, Huhn, Wasserpumpe } from './dorfleben'
import { Baum, Busch, graeser, GRAS, Hund, LAUB, LAUB_KUEHL, LAUB_WARM, Mensch } from './natur'
import { NurTag } from './spaet'
import { ERDE } from './strasse'

const HEMD = [P.rot.licht, P.ocker.licht, P.petrol.licht, P.blau.licht, N.weiss]
/** Ausgetretener Boden unter einer Gruppe: mehrere unregelmäßige Flecken statt eines Ovals, Gras wächst hinein */
export function Trittboden({ b, saat, f = mische(ERDE.licht, GRAS.grund, 0.22), y = 2, h = 5 }: { b: number; saat: number; f?: string; y?: number; h?: number }) {
  return (
    <g>
      <Fl d={reihe(9, (i) => { const t = (i + 0.5) / 9; const m = 1 - Math.abs(t - 0.5) * 1.3; return fleck((t - 0.5) * b + (zufall(saat + i) - 0.5) * 9, y + (zufall(saat + i * 3) - 0.5) * h * 0.9, b * (0.16 + m * 0.14), h * (0.45 + m * 0.55), saat + i, 11) }).join('')} f={f} />
      <Fl d={reihe(12, (i) => { const w = (i / 12) * 6.283; const x = Math.cos(w) * b * 0.46; return graeser(x - 5, x + 5, y + 1 + Math.sin(w) * h * 0.62, 5.4, saat + i, 0.7) }).join('')} f={GRAS.schatten} />
      <Fl d={reihe(7, (i) => { const w = (i / 7) * 6.283 + 0.4; const x = Math.cos(w) * b * 0.44; return graeser(x - 4, x + 4, y + 1.6 + Math.sin(w) * h * 0.6, 4.6, saat + i + 20, 0.6) }).join('')} f={GRAS.licht} />
    </g>
  )
}
const Steine = ({ l, saat }: { l: [number, number, number][]; saat: number }) => (
  <g>
    <Fl d={l.map(([x, y, r]) => `M${z(x - r)} ${z(y)}q${z(r * 0.2)} ${z(-r * 0.9)} ${z(r * 0.9)} ${z(-r)}q${z(r)} ${z(-r * 0.05)} ${z(r * 1.1)} ${z(r)}q${z(-r)} ${z(r * 0.3)} ${z(-2 * r)} 0z`).join('')} f={STEIN.schatten} />
    <Fl d={l.map(([x, y, r], i) => `M${z(x - r * 0.2)} ${z(y - r * 0.72)}q${z(r * 0.5)} ${z(-r * 0.24)} ${z(r * 0.8)} ${z(r * (0.1 + zufall(saat + i) * 0.1))}q${z(r * 0.24)} ${z(r * 0.3)} ${z(r * 0.26)} ${z(r * 0.36)}q${z(-r * 0.7)} ${z(-r * 0.2)} ${z(-r * 1.06)} ${z(-r * 0.46)}z`).join('')} f={STEIN.kante} />
  </g>
)
const Scheite = ({ n, b, saat }: { n: number; b: number; saat: number }) => (
  <g>{reihe(n, (i) => { const [x, y] = [zufall(saat + i) * b - b / 2, zufall(saat + i * 3) * 5]; const w = (zufall(saat + i * 7) - 0.5) * 50; return <g key={i} transform={`translate(${z(x)} ${z(y)}) rotate(${z(w)})`}><Fl d="M-4 0v-2.400h8v2.400z" f={HOLZ.licht} /><Fl d="M-4 0v-0.900h8v0.900z" f={HOLZ.schatten} /></g> })}</g>
)
const Klafter = ({ x, reihen, spalten, saat }: { x: number; reihen: number; spalten: number; saat: number }) => (
  <g transform={`translate(${x} 0)`}>
    {reihe(reihen * spalten, (i) => { const [r, c] = [Math.floor(i / spalten), i % spalten]; const [a, b] = [(c - spalten / 2 + (r % 2) * 0.5) * 6, -3 - r * 5]; const k = 2.6 + zufall(saat + i) * 0.6; return r === reihen - 1 && c > spalten - 2 - (saat % 2) ? null : <g key={i}><circle cx={z(a)} cy={b} r={z(k)} fill={HOLZ.schatten} /><circle cx={z(a + 0.3)} cy={b - 0.3} r={z(k * 0.74)} fill={(i + saat) % 3 ? HOLZ.licht : BAMBUS.licht} /><circle cx={z(a + 0.3)} cy={b - 0.3} r="0.8" fill={HOLZ.grund} /></g> })}
  </g>
)
const Sack = ({ x, y, f }: { x: number; y: number; f: string }) => (
  <g transform={`translate(${x} ${y})`}><Fl d="M-8.600 0q-2.600 -4.800 0 -9.200l1 -1.200q7.600 -1.200 15.400 0l1 1.200q2.600 4.600 0 9.200q-8.600 1.400 -17.400 0z" f={P.creme.licht} /><Fl d="M-8.600 0q-2.600 -4.800 0 -9.200l1 -1.200l3 -0.400q-3 5 -1 11.200q-1.600 -0.200 -3 -0.400z" f={P.creme.schatten} /><Fl d="M-3 -7.200h7.600v1.200h-7.600zM-3 -4.800h7.600v1.200h-7.600z" f={f} /></g>
)

/** Holzplatz: Stapel zwischen Pfosten, Hackklotz mit Axt, Scheite, Huhn */
export const holzplatz = (s: number): ReactNode => (
  <g>
    <Trittboden b={104} saat={s} />
    <Fl d="M-44 1h46l-5 2.400h-44z" f="#2c3a3a" o={0.25} />
    <Fl d={re(-44, -19, 2.4, 20) + re(-3, -16, 2.4, 17)} f={HOLZ.tief} /><Klafter x={-22} reihen={3} spalten={6} saat={s} />
    <Fl d="M-47 -19.500l50 3.500v2.400l-50 -3.500z" f={P.petrol.schatten} /><Fl d="M-47 -19.500l50 3.500v0.800l-50 -3.500z" f={P.petrol.licht} />
    <Fl d="M16 1v-8q6 -2 12 0v8q-6 2 -12 0z" f={HOLZ.grund} /><Fl d="M16 1v-8l3 -0.800v9.600z" f={HOLZ.schatten} /><ellipse cx="22" cy="-7" rx="6" ry="1.900" fill={HOLZ.kante} />
    <Li d="M23 -8l7 -11" f={BAMBUS.licht} b={1.500} /><Fl d="M20 -8.600l3.600 -4l3 2l-3.200 4.200z" f={EISEN.licht} />
    <g transform="translate(37 0)"><Scheite n={7} b={22} saat={s} /></g>
    {s % 2 === 0 ? <NurTag><Mensch x={9} y={2} hemd={HEMD[s % 5]} hose={P.holz.schatten} haar="kappe" pose="winkt" saat={s} /></NurTag> : <g transform="translate(9 3)"><Huhn f={P.terra.grund} /></g>}
  </g>
)
/** Reissäcke werden mit der Handkarre weggebracht */
export const reistransport = (s: number): ReactNode => {
  const f = [P.rot.grund, P.blau.grund, P.gruen.grund][s % 3]
  return (
    <g>
      <Trittboden b={116} saat={s + 4} />
      <Fl d="M-30 1h58l-6 2.600h-52z" f="#2c3a3a" o={0.26} />
      <Fl d={re(-26, -11, 46, 3)} f={HOLZ.grund} /><Fl d={re(-26, -11, 46, 0.900)} f={HOLZ.kante} /><Li d="M20 -10l20 -3" f={HOLZ.licht} b={1.600} />
      <Sack x={-15} y={-11} f={f} /><Sack x={5} y={-11} f={f} /><Sack x={-5} y={-20.5} f={f} />
      <circle cx="-4" cy="-6" r="7" fill={EISEN.dunkel} /><circle cx="-4" cy="-6" r="5.200" fill={P.rot.grund} /><Li d="M-4 -11v10M-9 -6h10M-7.500 -9.500l7 7M-0.500 -9.500l-7 7" f={P.ocker.licht} b={0.8} /><circle cx="-4" cy="-6" r="1.400" fill={EISEN.licht} />
      <NurTag><Mensch x={43} y={1} hemd={HEMD[(s + 2) % 5]} hose={P.blau.schatten} haar="hut" pose="geht" saat={s} spiegel /></NurTag>
      <Sack x={-44} y={1} f={f} />{s % 2 === 0 && <NurTag><Mensch x={-55} y={2} hemd={HEMD[(s + 3) % 5]} hose={P.petrol.schatten} haar="lang" pose="winkt" saat={s + 1} /></NurTag>}
    </g>
  )
}
/** Kokosplatz: Haufen, Schälspieß, leere Schalen, jemand schält */
export const kokosplatz = (s: number): ReactNode => (
  <g>
    <Trittboden b={96} saat={s + 9} />
    <Fl d="M-42 1h36l-4 2h-32z" f="#2c3a3a" o={0.25} />
    {[[-38, 0], [-31, 0], [-24, 0], [-17, 0], [-10, 0], [-34.6, -5], [-27.6, -5], [-20.6, -5], [-13.6, -5], [-31, -10], [-24, -10], [-17, -10], [-27, -14.6]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y - 3} r="3.800" fill={(i + s) % 3 ? P.gruen.grund : HOLZ.licht} /><path d={`M${x - 3.800} ${y - 3}a3.800 3.800 0 0 0 4.600 3.700a5 5 0 0 1 -2.600 -7.200a3.800 3.800 0 0 0 -2 3.500z`} fill={(i + s) % 3 ? P.gruen.schatten : HOLZ.schatten} /></g>)}
    <Li d="M7 2v-13" f={HOLZ.schatten} b={2} /><Fl d="M5.800 -10.500l1.200 -5l1.200 5z" f={EISEN.licht} />
    {s % 2 === 0 ? <NurTag><Mensch x={16} y={1} hemd={HEMD[(s + 1) % 5]} hose={P.holz.schatten} haar="hut" saat={s} spiegel /><circle cx="8.500" cy="-13" r="3.200" fill={HOLZ.licht} /></NurTag> : <g transform="translate(17 3)"><Huhn f={N.weiss} spiegel /></g>}
    <Fl d={reihe(9, (i) => `M${z(24 + zufall(s + i) * 20)} ${z(zufall(s + i * 3) * 5)}q3 -3 6 0q-3 1.800 -6 0z`).join('')} f={HOLZ.licht} /><Fl d={reihe(9, (i) => `M${z(25 + zufall(s + i) * 20)} ${z(zufall(s + i * 3) * 5)}q2 -1.600 4 0q-2 1 -4 0z`).join('')} f={N.weiss} />
  </g>
)
/** Kilometerstein am Wegrand, eingewachsen: Steine, Farn, Blumen */
export const steinecke = (s: number): ReactNode => (s % 3 === 1 ? stubben(s) : s % 3 === 2 ? kruege(s) : (
  <g>
    <g transform="translate(-15 -1)"><Busch b={26} h={13} saat={s} s={LAUB_KUEHL} bluete={[P.rot.licht, N.weiss, P.ocker.licht][s % 3]} /></g>
    <Fl d="M-7 0h15l-3 2h-14z" f="#2c3a3a" o={0.25} /><Fl d="M-6 0v-13q0 -5 6 -5t6 5v13z" f={P.ocker.licht} /><Fl d="M-6 0v-13q0 -5 6 -5q-3 1.400 -3 5v13z" f={P.ocker.grund} /><Fl d="M-6 -7h12v7h-12z" f={STEIN.kante} />
    <Text x={0.4} y={-9} g={5} f={N.dunkel} t="KM" />
    <Steine l={[[13, 1.6, 5], [21, 2.6, 3.4], [-26, 2.4, 3.8], [7, 3.4, 2.4]]} saat={s} />
    <Fl d={reihe(5, (k) => reihe(6, (j) => { const t = (j + 1) / 7; const v = k - 2; const [x, y] = [26 + v * 7 * t, 1 - 13 * t + v * v * 1.5 * t * t]; return blattAuf(x, y, 210 + v * 9, 3.400 * (1 - t * 0.6), 0.8) + blattAuf(x, y, 330 + v * 9, 3.400 * (1 - t * 0.6), 0.8) }).join('')).join('')} f={LAUB.schatten} />
    <Fl d={graeser(-34, 36, 3.6, 8, s, 0.7)} f={GRAS.schatten} /><Fl d={graeser(-32, 34, 4, 6, s + 4, 0.5)} f={GRAS.licht} />
  </g>
))
/** Alter Baumstumpf mit Pilzen, Trieben und einem Huhn darauf */
const stubben = (s: number): ReactNode => (
  <g>
    <Fl d="M-24 2q24 -5 48 0q-24 5 -48 0z" f="#2c3a3a" o={0.25} />
    <Fl d="M-19 3q7 -3 8 -14q11 -4 22 0q1 11 8 13q-19 5 -38 1z" f={HOLZ.schatten} /><Fl d="M-2 -13q8 -1 13 2q1 11 8 13q-10 3 -20 2.500q2 -8 -1 -17.500z" f={HOLZ.grund} /><ellipse cx="0" cy="-11.500" rx="11" ry="3" fill={HOLZ.kante} /><ellipse cx="0.500" cy="-11.500" rx="6.500" ry="1.600" fill="none" stroke={HOLZ.schatten} strokeWidth="0.700" />
    <Fl d="M-14 -3q0 -3 4 -3t4 3zM-17 1q0 -2.400 3 -2.400t3 2.400z" f={P.creme.licht} /><g transform="translate(1 -11) scale(0.900)"><Huhn f={s % 2 ? P.terra.grund : N.weiss} /></g>
    <Fl d={reihe(6, (i) => blattAuf(15, 0, 215 + i * 22, 13 - (i % 2) * 3, 2)).join('')} f={LAUB.licht} /><Fl d={reihe(4, (i) => blattAuf(-20, 2, 225 + i * 28, 10, 1.800)).join('')} f={LAUB_KUEHL.grund} />
    <Fl d={graeser(-32, 32, 4, 7, s, 0.8)} f={GRAS.schatten} /><Fl d={graeser(-30, 30, 4.600, 5, s + 4, 0.5)} f={GRAS.licht} />
  </g>
)
/** Tonkrüge, einer liegt, einer ist bepflanzt */
const kruege = (s: number): ReactNode => {
  const krug = (x: number, y: number, g: number, r = 0) => <g key={x} transform={`translate(${x} ${y}) rotate(${r}) scale(${g})`}><Fl d="M-4.500 0q-7 -6 -4 -12q2 -3.500 4.500 -5v-3h8v3q2.500 1.500 4.500 5q3 6 -4 12z" f={P.terra.grund} /><Fl d="M-4.500 0q-7 -6 -4 -12q2 -3.500 4.500 -5q-2.500 8 1.500 17z" f={P.terra.schatten} /><Fl d="M-5 -21.500h10v2h-10z" f={P.terra.licht} /><Fl d="M-8.600 -11h17v1.500h-17z" f={P.creme.grund} o={0.7} /></g>
  return (
    <g>
      <Fl d="M-32 2q32 -4 62 0q-30 4 -62 0z" f="#2c3a3a" o={0.25} />
      <Fl d={reihe(7, (i) => blattAuf(-16, -17, 212 + i * 19, 14 - (i % 2) * 4, 2.200)).join('')} f={LAUB.grund} /><Fl d={reihe(5, (i) => blattAuf(-16, -17, 226 + i * 22, 10, 1.600)).join('')} f={LAUB.licht} />
      {krug(-16, 2, 0.95)}{krug(2, 3, 0.7)}{krug(28, 1, 0.75, -78)}
      <Fl d={graeser(-34, 36, 4, 7, s, 0.7)} f={GRAS.schatten} /><Fl d={graeser(-30, 34, 4.600, 5, s + 4, 0.5)} f={GRAS.licht} />
    </g>
  )
}
/** Zaun mit Leben: Tor zum Feld, Kletterpflanze oder trocknende Matten */
export const zaunecke = (s: number): ReactNode => (
  <g>
    <Fl d={graeser(-60, 60, 1, 7, s, 0.6)} f={GRAS.schatten} />
    <Bambuszaun x0={-58} x1={s % 4 === 0 ? -14 : 14} h={14} saat={s} kreuz={s % 2 === 0} />
    {s % 4 === 0 ? (
      <>
        <Trittboden b={44} saat={s} y={3} /><Li d="M-14 1v-19M16 1v-19" f={HOLZ.schatten} b={2.200} /><Li d="M16 -15l-19 3v11l19 -2M-3 -7l19 -2M-3 -2l19 -12" f={BAMBUS.licht} b={1.400} />
        <Bambuszaun x0={16} x1={54} h={13} saat={s + 2} /><Mensch x={2} y={3} hemd={HEMD[s % 5]} hose={P.holz.schatten} haar="hut" last="korb" pose="geht" saat={s} />
      </>
    ) : s % 4 === 3 ? (
      <>
        {/* Fischernetz trocknet, Körbe und Schwimmer */}
        <Fl d="M-54 -15q12 5 24 0t24 1l3 11q-14 5 -27 2t-26 2z" f={P.petrol.licht} o={0.45} /><Li d={reihe(12, (i) => `M${-54 + i * 4.4} -14l5 11M${-50 + i * 4.4} -14l-5 11`).join('')} f={P.petrol.schatten} b={0.6} />
        <Fl d={reihe(8, (i) => { const [x, y] = [-52 + i * 6.6, -14 + Math.abs(Math.sin(i * 0.9)) * 2]; return `M${z(x - 1.6)} ${z(y)}a1.600 1.600 0 1 0 3.200 0a1.600 1.600 0 1 0 -3.200 0z` }).join('')} f={P.ocker.licht} />
        <Fl d="M22 2l-2.500 -9h14l-2.500 9zM38 3l-2 -7h12l-2 7z" f={BAMBUS.schatten} /><Fl d="M19 -8.500h15v1.900h-15zM35.500 -5h13v1.700h-13z" f={BAMBUS.kante} /><Li d="M21 -4h11M37 -0.500h9" f={BAMBUS.licht} b={0.8} />
      </>
    ) : s % 4 === 1 ? (
      <>
        {[-50, -30, -8].map((x, i) => <g key={x}><Fl d={`M${x} -13.500h16v11q-8 2 -16 0z`} f={[P.rot.licht, P.blau.licht, P.ocker.licht][(i + s) % 3]} /><Fl d={`M${x + 3} -13.500h2.400v12h-2.400zM${x + 9} -13.500h2.400v12.200h-2.400z`} f={N.weiss} /></g>)}
        <g transform="translate(30 3)"><Hund f={P.holz.licht} liegt /></g><g transform="translate(50 0)"><Busch b={24} h={13} saat={s} s={LAUB_WARM} /></g>
      </>
    ) : (
      <>
        <Fl d={reihe(26, (i) => { const x = -56 + i * 2.6; return blattAuf(x, -4 - Math.sin(i * 0.6 + s) * 5 - zufall(i + s) * 5, 200 + zufall(i * 3) * 140, 4.200, 1.800) }).join('')} f={LAUB.grund} /><Fl d={reihe(18, (i) => { const x = -55 + i * 3.6; return blattAuf(x, -6 - Math.sin(i * 0.8 + s) * 5, 220 + zufall(i * 5) * 100, 3.400, 1.400) }).join('')} f={LAUB.licht} />
        <Fl d={reihe(8, (i) => { const [x, y] = [-52 + i * 8, -9 - zufall(i + s) * 6]; return `M${z(x - 1.7)} ${z(y)}a1.700 1.700 0 1 0 3.400 0a1.700 1.700 0 1 0 -3.400 0z` }).join('')} f={mische(P.rot.licht, P.blau.licht, 0.4)} />
        <g transform="translate(30 2)"><Huhn hahn f={P.terra.grund} spiegel /></g><g transform="translate(46 3)"><Huhn f={N.weiss} /></g>
      </>
    )}
  </g>
)
/** Wasserstelle: Pumpe, Eimer, nasser Boden, Kind holt Wasser */
export const wasserstelle = (s: number): ReactNode => (
  <g>
    <Trittboden b={92} saat={s + 2} /><Fl d={fleck(8, 3, 34, 4, s, 12)} f={mische(P.petrol.licht, ERDE.grund, 0.55)} /><Fl d={fleck(10, 2.6, 22, 2.200, s + 1, 10)} f={mische(P.petrol.licht, N.glas, 0.5)} />
    <Wasserpumpe saat={s} />{s % 3 === 0 ? <NurTag><Mensch x={-24} y={2} g={0.8} hemd={HEMD[s % 5]} hose={P.blau.schatten} pose="geht" saat={s} haar="zopf" /></NurTag> : s % 3 === 1 ? <g transform="translate(-20 4)"><Huhn hahn f={P.terra.grund} /></g> : <Fl d="M-27 3q-4 -5 -1 -9q0 -3 3 -3.500v-1.500h5v1.500q3 0.500 3 3.500q3 4 -1 9z" f={P.terra.grund} />}
    <Fl d="M-39 2l-1 -7h8l-1 7zM28 3l-1.200 -8h10l-1.200 8z" f={P.blau.grund} /><Fl d="M-40 -5h8v1.200h-8zM26.800 -5h10v1.400h-10z" f={P.blau.licht} />
    <g transform="translate(47 0)"><Busch b={22} h={12} saat={s} s={LAUB_WARM} /></g>
  </g>
)
/** Schattiger Rastplatz: kleiner Baum, Bambusbank, jemand ruht */
export const rastplatz = (s: number): ReactNode => (
  <g>
    <Trittboden b={92} saat={s + 6} /><g transform="translate(-22 0)"><Baum h={43} b={50} saat={s} s={[LAUB, LAUB_WARM][s % 2]} /></g>
    <Fl d={re(-10, -8, 40, 2)} f={BAMBUS.licht} /><Fl d={re(-10, -6, 40, 0.900) + re(-7, -6, 1.800, 8) + re(25, -6, 1.800, 8)} f={BAMBUS.schatten} />
    {/* drei Besetzungen, damit nicht an jedem Halt dasselbe Paar sitzt */}
    <NurTag>
      {s % 3 === 0 ? <><Mensch x={2} y={-1} hemd={HEMD[(s + 1) % 5]} hose={P.blau.schatten} pose="sitzt" haar="hut" saat={s} /><Mensch x={16} y={-1} hemd={HEMD[(s + 3) % 5]} hose={P.holz.schatten} pose="sitzt" haar="lang" saat={s + 1} spiegel /></>
        : s % 3 === 1 ? <><Mensch x={10} y={-1} hemd={HEMD[(s + 2) % 5]} hose={P.petrol.schatten} pose="sitzt" haar="kappe" saat={s} /><Mensch x={38} y={3} g={0.72} hemd={HEMD[s % 5]} hose={P.blau.schatten} pose="winkt" haar="zopf" saat={s + 2} spiegel /></>
          : <Mensch x={-2} y={-1} hemd={HEMD[(s + 4) % 5]} hose={P.holz.schatten} pose="sitzt" haar="lang" saat={s} />}
    </NurTag>
    {s % 3 === 0 && <g transform="translate(40 3)"><Hund liegt f={P.creme.schatten} /></g>}
    {s % 3 === 2 && <><Fl d="M12 -8l-1.500 -6h12l-1.500 6z" f={BAMBUS.schatten} /><Fl d="M10 -14.500h13v1.700h-13z" f={BAMBUS.kante} /><Fl d="M12 -14.500q2 -3 4.500 0q2 -3 4.500 0z" f={P.ocker.licht} /></>}
  </g>
)
/** Findlinge mit Eidechse, Farn und Blüten */
export const findlinge = (s: number): ReactNode => (
  <g>
    <Fl d={graeser(-38, 38, 1, 9, s, 0.6)} f={LAUB_KUEHL.schatten} /><Steine l={[[-16, 2, 13], [6, 3, 9], [22, 3.6, 6], [-32, 3.4, 5]]} saat={s} />
    <Fl d={fleck(-18, -9, 9, 2, s, 8) + fleck(5, -4.500, 6, 1.600, s + 1, 8)} f={LAUB.licht} /><Li d="M-14 -11.500q4 -1.600 7 0.400q3 1.400 6 0.200" f={P.gruen.licht} b={1.200} rund />
    <Fl d={graeser(-40, 40, 5, 7, s + 3, 0.7)} f={GRAS.schatten} /><Fl d={graeser(-36, 36, 5.6, 5.500, s + 8, 0.5)} f={GRAS.licht} />
    <Fl d={reihe(7, (i) => { const [x, y] = [-34 + zufall(s + i) * 68, 3 + zufall(s + i * 3) * 4]; return `M${z(x - 1.2)} ${z(y)}a1.200 1.200 0 1 0 2.400 0a1.200 1.200 0 1 0 -2.400 0z` }).join('')} f={[P.rot.licht, P.ocker.licht, N.weiss][s % 3]} />
  </g>
)
