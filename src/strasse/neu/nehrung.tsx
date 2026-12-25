// Ajuy und Concepcion: Die Straße läuft aus dem Land hinaus auf eine schmale Sandzunge mit Meer auf beiden Seiten (Vorbild Kurische
// Nehrung, Inseln nach Pan de Azucar vor Concepcion). Ajuy ist schon halb Wasser: eine weite, flache Teichlandschaft. Technik: weite.tsx.
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { BAMBUS, EISEN, Fl, HOLZ, LAMPE, Li, re, reihe, SCHEIN, stufen, z, zufall } from '../bauten/teile'
import { Bangka, MEER, Pfahlschaum } from './boote'
import { Reiher } from './dorfleben'
import { Insel } from './inseln'
import { Busch, graeser, GRAS, LAUB, LAUB_KUEHL, LAUB_WARM, Mensch, Palme } from './natur'
import { Fahne, Kubo } from './provinz'
import { NurNacht, NurTag } from './spaet'
import { SANDHELL, type Flach } from './weite'

const an = (x: number, y: number, k: ReactNode, g = 1) => <g key={`${x}/${y}`} transform={`translate(${x} ${y})${g === 1 ? '' : ` scale(${g})`}`}>{k}</g>
const HAFER = stufen(mische(P.ocker.grund, P.gruen.licht, 0.42))
const DAMM = stufen(mische(P.holz.licht, P.gruen.grund, 0.35))

/* ---------------- Kleines am Strand ---------------- */

/** Büschel Strandhafer: lange, zum Wind geneigte Halme auf einem kleinen Sandhügel */
export const Strandhafer = ({ b = 26, h = 13, saat = 1 }: { b?: number; h?: number; saat?: number }) => {
  const halm = (i: number, s: number) => { const x = -b / 2 + zufall(saat + i * 1.7 + s) * b; const l = h * (0.55 + zufall(saat + i * 3.1 + s) * 0.5) * (1 - (Math.abs(x) / b) * 0.7); const n = 3 + zufall(i + saat + s) * 6; return `M${z(x)} 0.500q${z(n * 0.2)} ${z(-l * 0.7)} ${z(n)} ${z(-l)}q${z(-n * 0.45)} ${z(l * 0.4)} ${z(-n + 1.1)} ${z(l)}z` }
  return <g><Fl d={`M${z(-b * 0.75)} 2q${z(b * 0.4)} -5 ${z(b * 0.8)} -4.200t${z(b * 0.7)} 4.200z`} f={SANDHELL.kante} /><Fl d={`M${z(-b * 0.75)} 2q${z(b * 0.3)} -4 ${z(b * 0.55)} -3.800q${z(-b * 0.1)} 2.500 ${z(b * 0.1)} 3.800z`} f={SANDHELL.schatten} /><Fl d={reihe(Math.round(b * 0.8), (i) => halm(i, 0)).join('')} f={HAFER.schatten} /><Fl d={reihe(Math.round(b * 0.7), (i) => halm(i, 40)).join('')} f={HAFER.grund} /><Fl d={reihe(Math.round(b * 0.35), (i) => halm(i, 80)).join('')} f={HAFER.kante} /></g>
}
/** Fischernetz zum Trocknen über Stangen */
const Netztrockner = ({ b = 62, saat = 1 }: { b?: number; saat?: number }) => {
  const n = Math.round(b / 20)
  const x = (i: number) => -b / 2 + (i * b) / n
  const f = stufen(mische(P.petrol.licht, N.weiss, 0.25))
  return (
    <g>
      <Fl d={`M${-b / 2 - 4} 1q${b / 2} -3 ${b + 4} 0q${-b / 2} 3 ${-b - 4} 0z`} f="#2c3a3a" o={0.25} />
      <Fl d={reihe(n, (i) => `M${z(x(i))} -23q${z(b / n / 2)} 6 ${z(b / n)} 0L${z(x(i + 1) - 1)} ${z(-5 - zufall(i + saat) * 4)}q${z(-b / n / 2)} 6 ${z(-b / n + 2)} ${z(zufall(i * 3 + saat) * 3)}z`).join('')} f={f.grund} o={0.5} />
      <Li d={reihe(n, (i) => reihe(5, (k) => `M${z(x(i) + (k * b) / n / 5)} ${z(-22 + Math.sin((k / 5) * Math.PI) * 3)}l${z(b / n / 5)} 14M${z(x(i) + ((k + 1) * b) / n / 5)} ${z(-22 + Math.sin(((k + 1) / 5) * Math.PI) * 3)}l${z(-b / n / 5)} 14`).join('')).join('')} f={f.licht} b={0.5} />
      <Li d={reihe(n, (i) => `M${z(x(i))} -23q${z(b / n / 2)} 6 ${z(b / n)} 0`).join('')} f={N.weiss} b={0.9} />
      <Li d={reihe(n + 1, (i) => `M${z(x(i))} 1l${i % 2 ? 1 : -1} -28`).join('')} f={BAMBUS.schatten} b={2} rund /><Li d={reihe(n + 1, (i) => `M${z(x(i) + 0.4)} 0l${i % 2 ? 1 : -1} -27`).join('')} f={BAMBUS.kante} b={0.8} rund />
      {reihe(3, (i) => <circle key={i} cx={z(x(0) + 9 + i * 13)} cy={z(-3 + (i % 2) * 1.5)} r="2.200" fill={[P.rot.grund, P.ocker.licht, N.weiss][i]} />)}
    </g>
  )
}
const Treibholz = ({ saat = 1 }: { saat?: number }) => <g transform={saat % 2 ? 'scale(-1 1)' : undefined}><Fl d="M-19 1.500q8 -5 20 -4q9 -1 17 -5q1 1.500 -3 4q3 -0.500 6 0.500q-6 2 -13 3.500q-13 4 -27 1z" f={HOLZ.kante} /><Fl d="M-19 1.500q12 1 24 -0.500t16 -4.500q-6 4 -13 5.500q-13 3 -27 -0.500z" f={HOLZ.licht} /></g>
const palmen = (l: [x: number, h: number, neig: number, saat: number, y?: number][]) => <g>{l.map(([x, h, n, s, y = 0]) => an(x, y, <Palme h={h} neig={n} saat={s} />))}</g>

/* ---------------- Concepcion ---------------- */

function Inselwelt() {
  return (
    <g>
      {/* ganz hinten, fast im Dunst */}
      {an(-430, 0, <Insel ruecken={[[0, 70, 15], [52, 46, 9]]} fern={0.72} saat={21} />)}
      {an(352, 0, <Insel ruecken={[[-30, 80, 17], [44, 60, 24], [86, 40, 10]]} fern={0.68} saat={14} />)}
      {an(-262, 0, <Insel ruecken={[[-40, 62, 24], [22, 54, 17], [70, 40, 8]]} fern={0.58} saat={8} />)}
      {an(176, 0, <Insel ruecken={[[0, 58, 36], [42, 46, 23], [-40, 34, 11]]} fern={0.46} saat={5} fels={[[8, 18, 9, 8]]} strand={[-40, 4]} />)}
      {/* steiler Felsen allein im Wasser */}
      {an(-172, 0, <Insel ruecken={[[0, 15, 18], [9, 12, 10]]} fern={0.36} saat={17} fels={[[3, 9, 6, 8]]} />)}
      {/* Pan de Azucar: steiler, runder Gipfel, rechts eine Schulter, unten lange Ausläufer */}
      {an(24, 0, <Insel ruecken={[[0, 66, 84], [42, 62, 50], [-54, 52, 23], [98, 48, 15], [-94, 38, 8]]} fern={0.12} saat={3} fels={[[-16, 47, 8, 13], [22, 55, 9, 11], [48, 33, 8, 8]]} strand={[34, 128]}>
        {([[-66, 6], [-60, 7.5], [52, 7], [58, 9], [66, 7], [74, 8], [96, 7], [102, 6], [110, 7]] as const).map(([x, h], i) => an(x, 0.5, <Palme h={62} neig={i % 2 ? 6 : -6} saat={i + 2} />, h / 62))}
        {([[62, P.rot.grund], [70, BAMBUS.grund], [84, P.petrol.licht], [90, BAMBUS.grund]] as const).map(([x, f]) => <g key={x}><Fl d={re(x - 1.8, -3.6, 3.6, 2.6)} f={SANDHELL.schatten} /><Fl d={`M${x - 2.6} -3.300l1.200 -2h2.800l1.200 2z`} f={f} /></g>)}
        <NurNacht>{[62, 70, 84, 90].map((x) => <g key={x}><circle cx={x} cy="-2" r="4" fill={SCHEIN} opacity="0.35" /><circle cx={x} cy="-2.400" r="0.900" fill={LAMPE} /><Fl d={re(x - 0.5, 1.5, 1, 7)} f={SCHEIN} o={0.45} /></g>)}</NurNacht>
      </Insel>)}
      {/* ferne Boote: nur Rumpf und Ausleger als Strich, nachts ein Licht */}
      {([[-318, 3.5, 0.8], [-206, 5, 1], [-104, 4, 0.9], [150, 4.4, 0.9], [268, 5.5, 1.1], [452, 4, 0.9]] as const).map(([x, y, g], i) => an(x, y, <><Fl d="M-7 -1.400q7 2 14 0q-2 2.400 -5 2.400h-5q-3 0 -4 -2.400z" f={i % 2 ? N.weiss : P.rot.grund} /><Li d="M-6 1.400h11M-1 -1v-5" f={HOLZ.schatten} b={0.6} />{i % 3 === 0 && <Fl d="M-0.500 -9.500l5.500 7.500h-5.500z" f={N.weiss} />}<NurNacht><circle cx="-1" cy="-6" r="5" fill={SCHEIN} opacity="0.4" /><circle cx="-1" cy="-6" r="1.200" fill={LAMPE} /><Fl d="M-1.500 2h1v9h-1z" f={SCHEIN} o={0.5} /></NurNacht></>, g))}
    </g>
  )
}
/** Boote zwischen Strand und Horizont: je näher, desto größer */
const Meerboote = () => (
  <g>
    {an(-236, 17, <Bangka f={N.weiss} streifen={P.blau.grund} leute={1} dach takt={2} />, 0.24)}
    {an(-88, 12, <Bangka f={N.weiss} streifen={P.rot.grund} leute={1} takt={5} />, 0.17)}
    {an(152, 19, <Bangka f={P.petrol.licht} streifen={P.ocker.licht} leute={1} dach takt={8} />, 0.27)}
    {an(304, 13, <Bangka f={N.weiss} streifen={P.petrol.grund} leute={1} takt={11} />, 0.19)}
    {an(430, 20, <Bangka f={P.rot.grund} streifen={P.ocker.licht} leute={1} takt={13} />, 0.28)}
    <NurNacht>{([[-236, 17, 7], [-88, 12, 5], [152, 19, 8], [304, 13, 5], [430, 20, 8]] as const).map(([x, y, h]) => <g key={x}><circle cx={x} cy={y - h} r={h * 1.5} fill={SCHEIN} opacity="0.34" /><circle cx={x} cy={y - h} r="1.500" fill={LAMPE} /><Fl d={reihe(4, (i) => re(x - 2 + (i % 2), y + 2 + i * 3, 3.4 - i * 0.4, 1.4)).join('')} f={SCHEIN} o={0.55} /></g>)}</NurNacht>
  </g>
)
export const CONCEPCION: Flach = {
  art: 'meer', fern: 1,
  inseln: <Inselwelt />, mitte: <Meerboote />,
  ufer: [
    [-468, palmen([[-14, 96, 12, 4], [10, 74, -8, 9, 1]])], [-440, <Strandhafer key="a" b={34} h={14} saat={3} />],
    [-392, <Netztrockner key="b" b={64} saat={2} />], [-330, an(0, -3, <Bangka f={P.rot.grund} streifen={N.weiss} leute={0} trocken />, 0.56)],
    [-276, palmen([[-12, 112, -14, 2], [14, 88, 10, 7, 1]])], [-250, <Strandhafer key="c" b={26} h={12} saat={8} />],
    [282, <Strandhafer key="d" b={36} h={14} saat={5} />], [318, an(0, -3, <Bangka f={N.weiss} streifen={P.petrol.grund} leute={0} trocken />, 0.58)],
    [378, palmen([[-14, 104, 14, 5], [8, 80, -10, 8, 1], [26, 92, 8, 11]])], [404, <Strandhafer key="e" b={30} h={13} saat={9} />],
    [452, <Treibholz key="f" saat={3} />], [492, <Strandhafer key="g" b={40} h={15} saat={12} />],
  ],
}
/** Hinterer Strand am Halt. y = 0 ist die Gehwegkante (die Szene setzt ihn 38 tiefer als ein Haus) */
export const NehrungStrand = () => (
  <g transform="translate(0 38)">
    {palmen([[-214, 108, 12, 3], [-196, 82, -9, 6, 1]])}
    {an(-178, 0, <Strandhafer b={30} h={13} saat={2} />)}
    {an(-96, -1, <Strandhafer b={22} h={10} saat={6} />)}
    {an(-74, 1, <Treibholz saat={2} />)}
    {/* Fischerhütte unter Palmen, davor Netze */}
    {an(136, -4, <Palme h={122} neig={-16} saat={9} />)}
    {an(174, -4, <Kubo b={54} pfahl={12} wand={19} dach={25} first={8} veranda="links" blumen={P.rot.licht} saat={5} />)}
    {an(212, -2, <Palme h={92} neig={13} saat={12} />)}
    {an(124, 1, <Strandhafer b={24} h={12} saat={11} />)}{an(222, 1, <Strandhafer b={30} h={13} saat={14} />)}
    <NurTag><Mensch x={142} y={1} hemd={P.ocker.licht} hose={P.blau.schatten} haar="hut" last="tasche" saat={8} spiegel /></NurTag>
    <NurNacht><Fl d="M150 -30h5v6.500h-5z" f={LAMPE} /></NurNacht>
  </g>
)

/* ---------------- Ajuy ---------------- */

/** Niedriger Erddamm, quer durchs Bild: `y` Oberkante, `d` Dicke; endet flach im Wasser */
function Damm({ von, bis, y, d, saat, frei = [] }: { von: number; bis: number; y: number; d: number; saat: number; /** Lücken (Schleusen) */ frei?: number[] }) {
  const w = (x: number) => Math.sin(x * 0.021 + saat) * d * 0.16 + Math.sin(x * 0.057 + saat * 2) * d * 0.12
  const n = Math.round((bis - von) / 12)
  const rand = (t: number) => Math.min(1, Math.min(t, 1 - t) * 14)
  const form = (o: number, u: number) => `M${z(von)} ${z(y + d)}` + reihe(n + 1, (i) => { const x = von + ((bis - von) * i) / n; return `L${z(x)} ${z(y + d + (o - d) * rand(i / n) + w(x))}` }).join('') + reihe(n + 1, (i) => { const x = bis - ((bis - von) * i) / n; return `L${z(x)} ${z(y + d + (u - d) * rand(i / n) + w(x))}` }).join('') + 'z'
  return (
    <g>
      <Fl d={form(d, d * 2.4)} f={MEER.tief} o={0.35} />
      <Fl d={form(0, d * 1.25)} f={DAMM.schatten} /><Fl d={form(0, d * 0.72)} f={mische(GRAS.grund, DAMM.licht, 0.35)} /><Fl d={form(0, d * 0.3)} f={GRAS.licht} />
      <Fl d={reihe(Math.round((bis - von) / (d * 4.5)), (i) => { const x = von + 10 + i * d * 4.5 + zufall(i + saat) * d * 2; return zufall(i * 2.3 + saat) < 0.45 || x > bis - 12 ? '' : graeser(x, x + d * 1.8, y + w(x) + d * 0.3, d * 1.5, i + saat, 1.2 / d) }).join('')} f={GRAS.schatten} />
      {frei.map((x) => <g key={x}><Fl d={re(x - d * 1.3, y - d * 0.7 + w(x), d * 2.6, d * 2)} f={HOLZ.schatten} /><Fl d={re(x - d * 1.7, y - d + w(x), d * 0.6, d * 2.5) + re(x + d * 1.1, y - d + w(x), d * 0.6, d * 2.5)} f={N.betonS} /><Fl d={`M${z(x - d * 1.4)} ${z(y + d * 1.3 + w(x))}q${z(d * 1.4)} ${z(-d * 0.4)} ${z(d * 2.8)} 0v${z(d * 0.6)}q${z(-d * 1.4)} ${z(d * 0.5)} ${z(-d * 2.8)} 0z`} f={N.weiss} o={0.8} /></g>)}
    </g>
  )
}
/** Schilfsaum am fernen Ufer, davor zwei dünne Dämme */
const Teichferne = () => (
  <g>
    <Fl d={reihe(190, (i) => { const x = -620 + i * 6.6 + zufall(i) * 4; const h = 2.4 + zufall(i * 2.7) * 2.6 + (zufall(Math.floor(i / 7) * 3.1) > 0.6 ? 2 : 0); return `M${z(x - 3)} 0.800q1 ${z(-h)} 3 ${z(-h)}t4.500 ${z(h)}z` }).join('')} f={mische(LAUB.schatten, '#cfeae6', 0.34)} />
    <Damm von={-560} bis={210} y={4.6} d={1.1} saat={3} frei={[-120]} /><Damm von={290} bis={640} y={5.2} d={1} saat={9} />
    <Damm von={-600} bis={-190} y={11.2} d={1.7} saat={6} frei={[-300]} /><Damm von={-130} bis={470} y={11.4} d={1.7} saat={12} frei={[150]} />
    {/* Schaufelräder und ein Fischer, klein in der Ferne */}
    {[[-64, 9], [-52, 9.4], [204, 9], [330, 9.6]].map(([x, y]) => <g key={x}><Fl d={`M${x - 4} ${y}q4 -1.200 8 0q-4 1.100 -8 0z`} f={N.weiss} /><Fl d={re(x - 2.4, y - 1.8, 4.8, 1.4)} f={P.blau.grund} /></g>)}
    <NurTag>{an(96, 11.4, <Mensch hemd={P.rot.licht} hose={P.blau.schatten} haar="hut" saat={3} />, 0.3)}{an(-236, 11.2, <Mensch hemd={N.weiss} hose={P.holz.schatten} haar="hut" saat={6} />, 0.3)}</NurTag>
  </g>
)
const nahY = (y: number) => y
/** Vorderer Teich, Ebene der zweiten Häuserreihe; y in Weltkoordinaten */
const Teichnah = () => (
  <g>
    <Damm von={-520} bis={-60} y={nahY(-94)} d={2.6} saat={4} frei={[-210]} /><Damm von={-8} bis={330} y={nahY(-94.4)} d={2.6} saat={8} frei={[232]} />
    {an(-128, -95, <Palme h={62} neig={7} saat={4} />, 0.62)}{an(-116, -95, <Palme h={62} neig={-8} saat={8} />, 0.5)}{an(262, -95, <Palme h={62} neig={-6} saat={3} />, 0.6)}{an(-330, -95, <Palme h={62} neig={8} saat={11} />, 0.64)}
    {an(-172, -95, <Busch b={24} h={8} saat={5} s={LAUB_KUEHL} />)}{an(286, -95, <Busch b={28} h={9} saat={7} s={LAUB} />)}
    {an(-76, -89, <Reiher g={0.52} />)}{an(120, -95, <Reiher g={0.5} spiegel />)}
    <NurTag>{an(-150, -94.6, <><Mensch hemd={P.rot.licht} hose={P.blau.schatten} haar="hut" pose="winkt" saat={3} /></>, 0.56)}</NurTag>
    {/* Netzkäfige an Stangen */}
    {[[-270, 44], [206, 50]].map(([x, b]) => <g key={x}><Li d={reihe(5, (i) => `M${z(x + (i * b) / 4)} -86v-9`).join('')} f={BAMBUS.schatten} b={1.1} /><Li d={`M${x} -92.500q${b / 8} 2 ${b / 4} 0t${b / 4} 0t${b / 4} 0t${b / 4} 0`} f={N.weiss} b={0.8} /></g>)}
  </g>
)
/** Wächterhaus auf Stelzen im Teich: y = 0 ist die Wasserlinie an den Pfosten */
const Waechterhaus = () => (
  <g>
    {/* Spiegelung der Pfosten und des Bodens */}
    <Fl d={[-32, -13, 13, 32].map((x, k) => reihe(4, (i) => `M${z(x - 2.2 + (i % 2 ? 1.4 : -1) + i * 0.2)} ${z(1 + i * 2.6)}h${z(4.4 - i * 0.5)}l${k % 2 ? -1 : 1} 1.700h${z(-4 + i * 0.5)}z`).join('')).join('')} f={MEER.tief} o={0.6} />
    <Fl d={reihe(3, (i) => `M${z(-30 + i * 4)} ${z(5 + i * 2.2)}q30 -1.500 ${z(60 - i * 8)} 0q-30 1.800 ${z(-60 + i * 8)} 0z`).join('')} f={MEER.schatten} o={0.4} />
    <Li d="M-13 1v-56M13 1v-56" f={HOLZ.schatten} b={3} /><Li d="M-30 -8L30 -46M30 -8L-30 -46" f={HOLZ.schatten} b={1.800} />
    <Li d="M-33 2L-27 -56M33 2L27 -56" f={HOLZ.grund} b={4} /><Li d="M-31.800 2L-25.800 -56M34.200 2L28.200 -56" f={HOLZ.kante} b={1} />
    <Li d="M-32 -20H32" f={HOLZ.licht} b={1.600} />
    <Pfahlschaum an={[[-33, 1], [-13, 0], [13, 0], [33, 1]]} b={1.9} />
    <g data-frei="" transform="translate(0 -52) scale(1.240)"><Kubo b={56} pfahl={5} wand={22} dach={32} first={10} veranda="links" blumen={P.rot.licht} saat={7} /></g>
    <Li d="M-49 3L-33 -52M-43 3L-27 -52" f={BAMBUS.licht} b={1.600} /><Li d={reihe(9, (i) => `M${z(-47.500 + i * 1.750)} ${z(-3 - i * 6)}h6`).join('')} f={BAMBUS.kante} b={1.400} />
    <NurNacht><Fl d="M-33 -46h5v6.500h-5zM29 -48h5v6.500h-5z" f={LAMPE} /><Fl d={reihe(4, (i) => re(-32 + (i % 2) * 1.5, 4 + i * 2.6, 4 - i * 0.6, 1.3) + re(29 + (i % 2) * 1.5, 4 + i * 2.6, 4 - i * 0.6, 1.3)).join('')} f={SCHEIN} o={0.6} /></NurNacht>
  </g>
)
/** Teich am Halt: Wächterhaus im Wasser, Steg vom Ufer, Fischer im Boot, Wurfnetz, Reiher. y = 0 ist die Fußlinie der Häuser (−110) */
export const AjuyTeiche = () => (
  <g>
    {/* der Teich reicht hier bis an den Uferstreifen (y ≈ 30) */}
    {an(154, 24, <Waechterhaus />)}
    <Li d="M104 34L112 25M100 34L108 25" f={HOLZ.schatten} b={1.6} /><Fl d="M92 33l9 -9h22l-5 9z" f={HOLZ.schatten} /><Fl d="M92 32l9 -9h22l-5 9z" f={HOLZ.licht} /><Li d="M97 27.500h23M94.500 30h24.500" f={HOLZ.grund} b={0.7} />
    <Li d="M206 -72V31" f={EISEN.grund} b={1.500} /><Fahne x={206.6} y={-72} g={0.8} />
    {/* Fischer im Boot */}
    <g transform="translate(-86 25) scale(0.8)"><Fl d="M-27 1.500q27 -5 56 0q-28 4.500 -56 0z" f={MEER.tief} o={0.7} /><NurTag><Mensch x={6} y={-1} g={0.9} hemd={P.petrol.licht} hose={P.holz.schatten} pose="sitzt" haar="hut" saat={5} /><Li d="M12 -13L-6 5" f={BAMBUS.grund} b={1.3} /></NurTag><Fl d="M-27 -7q13 4.500 27 4.500t28 -4.500q-3 9 -11 9h-33q-8 0 -11 -9z" f={P.ocker.grund} /><Fl d="M-27 -7q13 4.500 27 4.500t28 -4.500l-0.700 2q-13 4.300 -27.300 4.300t-26 -4.300z" f={P.ocker.licht} /><NurNacht><Fl d="M-20 -13h5v7h-5z" f={LAMPE} /></NurNacht><Fl d="M-25 2.300q8 -1.500 14 0q12 1.400 24 0q8 -1.300 13 0q-8 1.700 -13 1.400t-38 -1.400z" f={N.weiss} o={0.8} /></g>
    {an(68, 27, <Reiher g={0.8} />)}
  </g>
)
const schilf = (b: number, h: number, saat: number) => <g><Fl d={graeser(-b / 2, b / 2, 1, h, saat, 1)} f={LAUB_KUEHL.schatten} /><Fl d={graeser(-b / 2 + 2, b / 2 - 2, 1, h * 0.8, saat + 4, 0.8)} f={LAUB_WARM.grund} /><Li d={reihe(Math.round(b / 7), (i) => `M${z(-b / 2 + 4 + i * 7)} 0l${i % 2 ? 1.5 : -1} ${z(-h * (0.9 + zufall(i + saat) * 0.3))}`).join('')} f={HOLZ.licht} b={0.8} /><Li d={reihe(Math.round(b / 7), (i) => { const l = h * (0.9 + zufall(i + saat) * 0.3); return `M${z(-b / 2 + 4 + i * 7 + (i % 2 ? 1.5 : -1))} ${z(-l)}v4.500` }).join('')} f={HOLZ.schatten} b={2} rund /></g>
export const AJUY: Flach = {
  art: 'teich', fern: 0.5,
  hinten: <Teichferne />, nah: <Teichnah />,
  ufer: [
    [-500, palmen([[0, 96, 9, 5], [20, 78, -8, 9]])], [-440, schilf(40, 17, 3)], [-372, <Netztrockner key="a" b={60} saat={4} />],
    [-300, palmen([[0, 104, -10, 3]])], [-270, schilf(34, 16, 8)], [-226, an(0, 0, <Busch b={34} h={14} saat={6} s={LAUB} />)],
    [252, schilf(38, 17, 5)], [306, palmen([[-8, 98, 11, 7], [14, 74, -7, 10]])], [366, <Netztrockner key="b" b={56} saat={7} />],
    [430, schilf(30, 15, 11)], [500, <Strandhafer key="c" b={34} h={13} saat={4} />], [560, palmen([[0, 90, -9, 6]])],
  ],
}
