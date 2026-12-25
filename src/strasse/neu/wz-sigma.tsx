// Sigma: die über hundert Jahre alte Plaza. Die Bodensterne in Rot, Ocker und Creme um den runden Brunnen, die weißen Lampensäulen
// im Kreis, das gestufte Rizal-Denkmal und die Schaukeln gibt es wirklich (Bilder nur angesehen). Die Kirche St. John the Baptist
// dahinter folgt einer Beschreibung: Mauern verschieden hoch, die Mitte wächst zum Glockenstuhl, Kreuzfenster, Vordächer über den
// Türen. Ihre Farbe ist frei gewählt (FRAGEN.md).
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { BETON, EISEN, Fl, HOLZ, INNEN, INNEN_W, LAMPE, Li, re, reihe, SCHEIN, stufen, z, zufall } from '../bauten/teile'
import { Glocke } from './bauteile-wz'
import { Huhn } from './dorfleben'
import { Busch, graeser, GRAS, Hund, Krone, LAUB, LAUB_KUEHL, LAUB_WARM, Mensch, stamm, STAMM } from './natur'
import { NurNacht, NurTag } from './spaet'
import { DINGE } from './vordergrund'
import { belag, putzflecken, ring, rundbogen, zungen } from './verwitterung'
import { BELAG, Brunnen, Medaillon, Sitz } from './vorplaetze'
import { Kreuz } from './wahrzeichen'

const WEISS = stufen(mische(N.weiss, P.creme.grund, 0.5))
const MINT = stufen(mische(mische(P.petrol.licht, P.gruen.licht, 0.45), N.weiss, 0.52))
const DACH = stufen(mische(P.gruen.schatten, P.petrol.grund, 0.3))
const RUSS = mische(N.asphaltS, P.gruen.schatten, 0.3)
const BRONZE = stufen(mische(P.petrol.schatten, P.ocker.schatten, 0.35))
const an = (x: number, y: number, k: ReactNode, g = 1) => <g transform={`translate(${x} ${y})${g === 1 ? '' : ` scale(${g})`}`}>{k}</g>
const K = (x: number, y: number, i: number, rest: Partial<Parameters<typeof Mensch>[0]> = {}) => <Mensch x={x} y={y} g={0.68} hemd={[P.rot.licht, P.ocker.licht, P.petrol.licht, P.blau.licht, N.weiss][i % 5]} hose={[P.blau.schatten, P.holz.schatten, P.petrol.schatten][i % 3]} haar={(['kurz', 'zopf', 'kappe', 'lang'] as const)[i % 4]} saat={i} {...rest} />

/** Betonkirche der vierziger Jahre: fünf Mauerfelder, zur Mitte hin höher; Fuß bei y = 0 */
function StJohn() {
  // Felder: links, Breite, Höhe
  const felder: [number, number, number][] = [[-66, 20, 46], [-46, 26, 64], [20, 26, 64], [46, 20, 46]]
  const tuer = (x: number, b: number, h: number, mitte?: boolean) => <g><Fl d={rundbogen(x, 0, b + 5, h + 2.500)} f={WEISS.kante} /><Fl d={rundbogen(x, 0, b, h)} f={mitte ? INNEN_W : INNEN} />{mitte ? <><Fl d={rundbogen(x + 1, 0, b * 0.5, h * 0.62)} f={SCHEIN} o={0.45} /><Fl d={re(x - 0.500, -14, 1.400, 8) + re(x - 2.500, -11.500, 5.400, 1.400)} f={P.ocker.licht} /></> : <Fl d={reihe(3, (i) => re(x - b / 2 + 0.600 + (i * b) / 3, -h + b * 0.42, b / 3 - 0.900, h - b * 0.42)).join('')} f={HOLZ.grund} />}</g>
  const vordach = (x: number, y: number, b: number) => <><Fl d={`M${x - b / 2 + 2} ${y + 3}h${b - 4}l-2 5h${-b + 8}z`} f={MINT.dunkel} o={0.3} /><Fl d={re(x - b / 2, y, b, 3.400)} f={WEISS.licht} /><Fl d={re(x - b / 2, y, b, 1)} f={WEISS.kante} /><Fl d={re(x - b / 2, y + 3.400, b, 0.900)} f={MINT.tief} /></>
  return (
    <g>
      {/* Schiff schaut seitlich hinter der Front hervor */}
      <Fl d="M-62 -44L-30 -78H34L64 -44z" f={DACH.schatten} /><Fl d="M4 -78H34L64 -44H40z" f={DACH.grund} />
      {felder.map(([l, b, h], i) => <g key={l}><Fl d={re(l, -h, b, h)} f={MINT.grund} /><Fl d={putzflecken(l + 2, -h + 6, b - 4, h - 14, 3, i * 7 + 2)} f={MINT.licht} o={0.7} /><Fl d={re(l, -h, 3, h)} f={MINT.schatten} /><Fl d={re(l + b - 2, -h, 2, h)} f={MINT.kante} /><Fl d={zungen(l, l + b, -h + 2, h * 0.5, i * 9 + 5)} f={RUSS} o={0.26} /><Fl d={re(l - 1.500, -h - 3, b + 3, 4)} f={WEISS.licht} /><Fl d={re(l - 1.500, -h - 3, b + 3, 1.100)} f={WEISS.kante} /><Fl d={re(l - 1, -h + 1, b + 2, 1)} f={MINT.tief} /><Fl d={belag(l, l + b - 6, -h - 3, i + 51)} f={RUSS} o={0.45} /></g>)}
      {/* Mittelfeld, wächst zum Glockenstuhl */}
      <Fl d={re(-21, -92, 42, 92)} f={MINT.licht} /><Fl d={re(-21, -92, 5, 92)} f={MINT.schatten} /><Fl d={re(17, -92, 4, 92)} f={MINT.kante} /><Fl d={putzflecken(-15, -86, 30, 40, 4, 41)} f={MINT.kante} o={0.6} /><Fl d={zungen(-20, 20, -90, 34, 17)} f={RUSS} o={0.28} />
      <Fl d={re(-16, -128, 32, 34)} f={MINT.licht} /><Fl d={re(-16, -128, 4, 34)} f={MINT.schatten} /><Fl d={re(13, -128, 3, 34)} f={MINT.kante} /><Fl d={[-7.500, 7.500].map((x) => rundbogen(x, -98, 11, 25)).join('')} f={WEISS.kante} /><Fl d={[-7.500, 7.500].map((x) => rundbogen(x, -98, 8, 23)).join('')} f={INNEN} /><Glocke x={-7.500} y={-110} g={0.55} s={stufen(P.ocker.schatten)} /><Glocke x={7.500} y={-110} g={0.55} s={stufen(P.ocker.schatten)} /><Fl d={re(-14.500, -99, 29, 2)} f={WEISS.licht} />
      <Fl d={re(-23, -96, 46, 4)} f={WEISS.licht} /><Fl d={re(-23, -96, 46, 1.100)} f={WEISS.kante} /><Fl d={re(-22, -92, 44, 1)} f={MINT.tief} /><Fl d={belag(-22, 16, -96, 71)} f={RUSS} o={0.45} />
      <Fl d={re(-18, -131.500, 36, 4)} f={WEISS.licht} /><Fl d={re(-18, -131.500, 36, 1.100)} f={WEISS.kante} /><Fl d={re(-17, -127.500, 34, 1)} f={MINT.tief} /><Fl d="M-15 -131.500q3 -10 15 -11q12 1 15 11z" f={DACH.grund} /><Fl d="M-15 -131.500q3 -10 15 -11q-7 3 -8 11z" f={DACH.schatten} /><Fl d="M15 -131.500q-3 -10 -15 -11q8 3 9 11z" f={DACH.licht} /><Kreuz x={0} y={-142} h={13} f={EISEN} />
      {/* Pilaster an jeder Stufe */}
      <Fl d={[-46, -21, 21, 46].map((x) => re(x - 2.300, x === -21 || x === 21 ? -92 : -64, 4.600, x === -21 || x === 21 ? 92 : 64)).join('')} f={WEISS.licht} /><Fl d={[-46, -21, 21, 46].map((x) => re(x - 2.300, x === -21 || x === 21 ? -92 : -64, 1.300, x === -21 || x === 21 ? 92 : 64)).join('')} f={WEISS.schatten} />
      {/* Kreuzfenster aus buntem Glas */}
      <Fl d={re(-5, -84, 10, 37) + re(-13, -76, 26, 10)} f={WEISS.kante} /><Fl d={re(-3.200, -82, 6.400, 33) + re(-11, -74.200, 22, 6.400)} f={mische(P.blau.grund, N.glasS, 0.35)} /><Fl d={re(-3.200, -82, 6.400, 7) + re(-3.200, -60, 6.400, 5)} f={P.ocker.licht} /><Fl d={re(-11, -74.200, 5, 6.400) + re(6, -74.200, 5, 6.400) + re(-3.200, -55, 6.400, 6)} f={P.rot.licht} /><Li d="M-3.200 -75h6.400M-3.200 -67.500h6.400M-3.200 -60h6.400M-3.200 -55h6.400M-6 -74.200v6.400M6 -74.200v6.400" f={WEISS.licht} b={0.8} />
      {/* drei Eingänge, jeder mit eigenem Vordach; kleine Bogenfenster darüber */}
      {tuer(0, 17, 33, true)}{tuer(-33.500, 11, 25)}{tuer(33.500, 11, 25)}{vordach(0, -41, 34)}{vordach(-33.500, -32, 22)}{vordach(33.500, -32, 22)}
      {[-33.500, 33.500].map((x) => <g key={x}><Fl d={rundbogen(x, -41, 10, 16)} f={WEISS.kante} /><Fl d={rundbogen(x, -41.500, 7, 14)} f={mische(N.glasS, P.petrol.grund, 0.3)} /><Fl d={re(x - 6, -41.500, 12, 1.600)} f={WEISS.licht} /></g>)}
      {[-56.500, 56.500].map((x) => <g key={x}><Fl d={rundbogen(x, -14, 9, 20)} f={WEISS.kante} /><Fl d={rundbogen(x, -14.500, 6, 18)} f={mische(N.glasS, P.petrol.grund, 0.3)} /><Fl d={re(x - 5.500, -14.500, 11, 1.600)} f={WEISS.licht} /></g>)}
      <Fl d={re(-70, -2, 140, 3)} f={WEISS.grund} /><Fl d={re(-70, -2, 140, 1)} f={WEISS.kante} />
    </g>
  )
}

/** Uralter Regenbaum: kurzer, dicker Stamm, weit ausladende flache Krone, rundherum eine gemauerte Bank */
function Plazabaum({ x, y, saat, v, g = 1 }: { x: number; y: number; saat: number; v: 1 | -1; g?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${v * g} ${g})`} data-fuss="Regenbaum">
      <Fl d="M-46 4q30 -7 66 -5t40 7q-30 6 -62 5t-44 -7z" f="#4d4632" o={0.24} />
      <Krone saat={saat} s={LAUB_KUEHL} lappen={8} ballen={[[-52, -96, 34, 17], [0, -112, 44, 20], [50, -98, 36, 17], [-10, -92, 38, 13]]} />
      <Fl d={stamm([[0, 0, 11], [1, -18, 8], [0, -44, 7]]) + stamm([[-2, -38, 6], [-18, -62, 4.200], [-42, -82, 2.600], [-58, -92, 1.200]]) + stamm([[3, -38, 6], [20, -60, 4.200], [40, -78, 2.600], [58, -90, 1.200]]) + stamm([[0, -42, 5], [2, -76, 3.200], [-4, -104, 1.600]])} f={STAMM.grund} />
      <Fl d={stamm([[-7, 0, 4], [-4.500, -18, 2.800], [-4, -40, 2.400]]) + stamm([[-6, -44, 2], [-21, -64, 1.600], [-43, -83, 1]])} f={v > 0 ? STAMM.schatten : STAMM.licht} /><Fl d={stamm([[8, 0, 2.400], [6.500, -18, 1.500], [5, -40, 1.300]]) + stamm([[7, -42, 1.600], [23, -61, 1.300], [42, -79, 0.800]])} f={v > 0 ? STAMM.kante : STAMM.schatten} />
      <Li d="M-3 -4q2 -14 0 -30M2 -2q3 -16 1 -34" f={STAMM.tief} b={0.9} />
      <Krone saat={saat + 9} s={LAUB} lappen={6} ballen={[[-68, -104, 24, 12], [-28, -120, 30, 14], [22, -124, 30, 13], [64, -106, 25, 12]]} /><Krone saat={saat + 17} s={LAUB_WARM} lappen={5} ballen={[[-46, -114, 16, 7], [4, -128, 18, 7], [44, -116, 17, 7], [-6, -100, 16, 6]]} />
      <Li d="M-34 -84q-2 16 1 30M30 -82q3 14 0 26M46 -88q2 12 0 20" f={LAUB.schatten} b={0.9} />
      {/* Ringbank */}
      <Fl d="M-23 -7q23 7 46 0v7q-23 7 -46 0z" f={WEISS.grund} /><Fl d="M-23 -7q6 2 12 2.800v7q-7 -0.800 -12 -2.800z" f={v > 0 ? WEISS.tief : WEISS.kante} /><Fl d="M-24 -9q24 8 48 0v2.500q-24 8 -48 0z" f={BELAG.rot.grund} /><Fl d="M-24 -9q24 -7 48 0q-24 8 -48 0z" f={BELAG.rot.kante} /><Fl d="M-13 -9q13 -3.500 26 0q-13 4 -26 0z" f={P.holz.schatten} />
      <Fl d={stamm([[0, -8, 9.500], [0.500, -16, 8]])} f={STAMM.grund} /><Fl d={stamm([[-6, -8, 3.500], [-5, -16, 2.800]])} f={v > 0 ? STAMM.schatten : STAMM.licht} />
    </g>
  )
}

/** Rizal in Bronze auf weißem Stufensockel */
const Rizal = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`} data-fuss="Denkmal">
    <Fl d="M-24 3h46l-8 4h-46z" f="#4d4632" o={0.22} />
    {([[24, 0, 5], [18, -5, 5], [12, -10, 18]] as const).map(([b, u, h]) => <g key={b}><Fl d={re(-b, u - h, 2 * b, h)} f={WEISS.licht} /><Fl d={re(-b, u - h, b * 0.5, h)} f={WEISS.schatten} /><Fl d={re(b * 0.76, u - h, b * 0.24, h)} f={WEISS.kante} /><Fl d={re(-b - 0.800, u - h - 0.800, 2 * b + 1.600, 1.500)} f={WEISS.kante} /></g>)}
    <Fl d={re(-7, -24, 14, 8)} f={P.ocker.schatten} /><Li d="M-5 -21.500h10M-5 -18.700h7" f={P.ocker.licht} b={0.8} />
    <g transform="translate(0 -29) scale(1.15)"><Fl d="M-4.500 0q-0.600 -9 0.400 -15q-1.600 -4 -0.400 -7.500q4.500 -3 9 0q1.200 4 0 8q1 6 0.500 14.500z" f={BRONZE.grund} /><Fl d="M-4.500 0q-0.600 -9 0.400 -15q-1.600 -4 -0.400 -7.500q1.500 -1.200 3.200 -1.500q-1.200 9 -0.800 24z" f={BRONZE.schatten} /><Fl d="M4 -21q2.500 4 1.200 9l-5 2l-0.600 -2l3.400 -2z" f={BRONZE.licht} /><Fl d="M-3 -13h6v4h-6z" f={BRONZE.kante} /><circle cx="0" cy="-26.500" r="3.100" fill={BRONZE.grund} /><Fl d="M-3.200 -27q0.400 -3.300 3.300 -3.200t3.200 2.700q-3 -1.200 -6.500 0.500z" f={BRONZE.dunkel} /></g>
  </g>
)
/** Weiße, schlanke Lampensäule */
const Lampensaeule = ({ x, y, h = 46 }: { x: number; y: number; h?: number }) => <g transform={`translate(${x} ${y})`} data-fuss="Lampe"><Fl d={re(-3, -4, 6, 4)} f={WEISS.schatten} /><Fl d={re(-1.700, -h, 3.400, h - 4)} f={WEISS.licht} /><Fl d={re(-1.700, -h, 1.200, h - 4)} f={WEISS.tief} /><Fl d={re(-3, -h - 1.500, 6, 2)} f={WEISS.kante} /><circle cx="0" cy={-h - 5} r="4" fill={LAMPE} /><Fl d={`M-3.600 ${-h - 6}a4 4 0 0 1 5 -2.800q-3.400 1.200 -5 2.800z`} f={N.weiss} /></g>
/** Eisverkäufer mit Handwagen und Schirm */
const Eiswagen = () => <g data-fuss="Eiswagen"><Fl d="M-18 1h36l-4 2.500h-34z" f="#4d4632" o={0.22} /><Li d="M0 -16v-26" f={HOLZ.schatten} b={1.300} /><Fl d="M-19 -36q3 -11 19 -12q16 1 19 12q-3.500 -2.500 -6.300 0q-3 -2.500 -6.300 0q-3 -2.500 -6.300 0q-3 -2.500 -6.300 0q-3 -2.500 -6.500 0q-3 -2.500 -7.300 0z" f={P.rot.licht} /><Fl d="M-6 -36q0 -9 6 -12q6 3 6 12q-3 -2.500 -6 0q-3 -2.500 -6 0z" f={N.weiss} /><Fl d="M-19 -36q3 -11 19 -12q-10 3 -12.500 12q-3 -2.500 -6.500 0z" f={P.rot.schatten} /><Fl d={re(-15, -17, 28, 12)} f={P.ocker.licht} /><Fl d={re(-15, -17, 6, 12)} f={P.ocker.schatten} /><Fl d={re(-16, -18.500, 30, 2)} f={N.weiss} /><Fl d="M-8 -7l4 -7l4 7zM3 -7l3 -6l3 6z" f={P.rot.licht} /><Fl d={ring(-9, -4, 4) + ring(8, -4, 4)} f={EISEN.grund} /><Fl d={ring(-9, -4, 2.200) + ring(8, -4, 2.200)} f={N.betonS} /><Fl d="M-9 -18.500q1 -4 4 -4t4 4z" f={BETON.kante} /></g>

export function SigmaPlaza() {
  return (
    <g>
      {/* ---- Kirche am hinteren Rand der Plaza ---- */}
      <Fl d={graeser(-60, 170, -31, 5, 3, 0.4)} f={GRAS.schatten} />
      {an(52, -33, <StJohn />)}
      {[[-30, 24], [126, 26], [146, 20]].map(([x, b], i) => <g key={x}>{an(x, -31, <Busch b={b} h={14} saat={i + 3} s={i ? LAUB : LAUB_KUEHL} bluete={i === 1 ? P.rot.licht : undefined} />)}</g>)}
      {/* ---- Platzfläche steigt nach hinten an ---- */}
      <Fl d="M-176 2L-150 -33H188L214 2z" f={BELAG.hell.grund} /><Fl d="M-150 -33H188l1.500 2H-151.500z" f={BELAG.hell.schatten} />
      <Fl d={reihe(26, (i) => { const y = -30 + zufall(i * 3.1) * 28; const x = -150 + zufall(i * 1.7) * 340; const b = 14 + zufall(i) * 22; return `M${z(x)} ${z(y)}h${z(b)}l${z(1.500)} 3.500h${z(-b - 2)}z` }).join('')} f={BELAG.hell.licht} /><Li d={[-26, -18, -9].map((y) => `M${-155 - (y + 26)} ${y}H${193 + (y + 26)}`).join('') + reihe(15, (i) => `M${z(-150 + i * 24)} -33L${z(-172 + i * 27.300)} 2`).join('')} f={BELAG.hell.schatten} b={0.6} o={0.8} />
      <Medaillon x={-8} y={-13} r={62} n={12} />
      {/* ---- Bäume, Brunnen, Lampen, Denkmal ---- */}
      <Plazabaum x={-98} y={-12} saat={5} v={1} g={1.120} />
      {an(166, -20, <g><Krone saat={51} s={LAUB_KUEHL} ballen={[[14, -40, 16, 12]]} /></g>)}
      <Lampensaeule x={-46} y={-20} /><Lampensaeule x={30} y={-20} /><Lampensaeule x={104} y={-22} />
      <Brunnen x={-8} y={-9} g={0.96} f={WEISS} />
      <Rizal x={122} y={-8} />
      <Plazabaum x={186} y={-10} saat={12} v={-1} g={1.060} />
      {an(158, 7, DINGE.spielplatz.bild(3))}
      {/* ---- Leben ---- */}
      <Sitz x={64} y={-9} b={28} art="stein" leute={<><Mensch x={-6} y={0} g={0.9} hemd={P.petrol.licht} hose={P.holz.schatten} haar="hut" pose="sitzt" saat={2} /><Mensch x={6} y={0} g={0.9} hemd={P.rot.licht} hose={P.blau.schatten} haar="zopf" pose="sitzt" saat={5} spiegel /></>} />
      <NurTag>
        {an(-62, 2, <Eiswagen />)}<Mensch x={-80} y={2} hemd={N.weiss} hose={P.blau.schatten} haar="kappe" saat={3} />{K(-40, 3, 1, { pose: 'winkt', spiegel: true })}{K(-31, 4, 3)}
        {K(24, -2, 0, { pose: 'geht' })}{K(37, -4, 1, { pose: 'geht' })}{K(47, 1, 2, { pose: 'winkt', spiegel: true })}
        {/* Luftballons */}
        <Li d="M87 -10L80 -42M87 -10L87 -47M87 -10L94 -41M87 -10L84 -36" f={EISEN.licht} b={0.4} />{([[80, -46, P.rot.licht], [87, -52, P.ocker.licht], [94, -45, P.blau.licht], [84, -39, P.petrol.licht]] as const).map(([x, y, f]) => <g key={x}><ellipse cx={x} cy={y} rx="4.200" ry="5" fill={f} /><Fl d={`M${x + 0.600} ${y - 3}q1.800 0.200 1.900 2.200q-1.700 0 -1.900 -2.200z`} f={N.weiss} /></g>)}<Mensch x={90} y={4} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="hut" pose="winkt" saat={6} spiegel />{K(76, 4, 4, { pose: 'winkt' })}
      </NurTag>
      <NurNacht><Mensch x={-52} y={0} hemd={P.rot.licht} hose={P.blau.schatten} haar="lang" saat={3} /><Mensch x={-43} y={0.500} hemd={N.weiss} hose={P.petrol.schatten} saat={6} spiegel /></NurNacht>
      {an(-118, 6, <Hund f={P.ocker.grund} liegt />)}{an(200, 6, <Huhn f={N.weiss} />)}
    </g>
  )
}
