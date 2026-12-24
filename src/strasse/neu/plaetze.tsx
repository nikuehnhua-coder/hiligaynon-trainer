// Der Platz vor jedem Wahrzeichen in Stadt und Ort: je Station eigenes Pflaster, eigene Möbel, eigene Laternen und Zebrastreifen.
// Bausteine und Koordinaten: vorplaetze.tsx. Die Mitte (x −70 … 130) verdeckt im Stand der Jeepney; das Besondere steht daneben oder ist hoch.
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { Fl, GRUEN, HOLZ, LAMPE, Li, reihe, stufen } from '../bauten/teile'
import { Obststand } from './dorfleben'
import { kontur, rausch2 } from './kontur'
import { Hund, LAUB_WARM, Mensch } from './natur'
import { Flagge } from './provinz'
import type { Ortsbild } from './stationen'
import { Fahrrad, Karren } from './strasse'
import { NurTag } from './spaet'
import { Baumring, BELAG, Brunnen, Denkmal, Hopse, Kasten, Kleckse, Kompass, Kuebel, Litfass, Medaillon, Planetenweg, Poller, Rabatte, Radstaender, Schienen, Schultor, Sitz, Spielfeld, Spieltisch } from './vorplaetze'

type Platzteil = Pick<Ortsbild, 'vorplatz' | 'laternen' | 'zebraBei' | 'einfahrt'>
const G = (x: number, y: number, k: ReactNode, g = 1) => <g transform={`translate(${x} ${y})${g === 1 ? '' : ` scale(${g})`}`}>{k}</g>
/** Schulkind auf dem Hof */
const Kind = ({ x, y, i, pose = 'steht', spiegel }: { x: number; y: number; i: number; pose?: 'steht' | 'geht' | 'winkt' | 'sitzt'; spiegel?: boolean }) => <NurTag><Mensch x={x} y={y} g={0.8} hemd={N.weiss} hose={i % 2 ? P.blau.schatten : P.rot.schatten} haar={(['kurz', 'zopf', 'lang', 'kappe'] as const)[i % 4]} pose={pose} saat={i} spiegel={spiegel} /></NurTag>
/** weiche Bodenflecken aus Gummi auf dem Spielhof */
const Spielboden = ({ l }: { l: [number, number, number, string][] }) => <>{l.map(([x, y, r, f], i) => <g key={i}>{[[1.6, mische(f, N.dunkel, 0.3)], [0, f]].map(([d, c]) => <Fl key={d} d={kontur((a, b) => 1 - Math.hypot((a - x) / r, (b - y - Number(d)) / (r * 0.27)) + (rausch2(a, b, 13, 5, i) - 0.5) * 0.35, 0, x - r - 9, x + r + 9, 1, 37, 3, 1.5)} f={String(c)} />)}</g>)}</>

/** Fischkisten mit Eis, dazu ein Eisblock */
const Eiskisten = () => <g data-fuss="Eiskisten"><Fl d="M-22 0v-8h16v8zM-4 0v-8h16v8zM-14 -9v-8h16v8z" f={P.petrol.licht} /><Fl d="M-22 0v-8h4v8zM-4 0v-8h4v8zM-14 -9v-8h4v8z" f={P.petrol.grund} /><Fl d="M-21 -8q3 -3 7 -2t7 2zM-3 -8q3 -3 7 -2t7 2zM-13 -17q3 -3 7 -2t7 2z" f={N.weiss} /><Fl d="M16 0v-10l3 -2h9v10l-3 2z" f={mische(N.glas, N.weiss, 0.45)} /><Fl d="M16 -10l3 -2h9l-3 2z" f={N.weiss} /></g>
const Koerbe = () => <g data-fuss="Körbe">{[-14, 2, 17].map((x, i) => <g key={x} transform={`translate(${x} ${i % 2 ? 2 : 0})`}><Fl d="M-6 0l-2 -8h16l-2 8z" f={HOLZ.licht} /><Fl d="M-6 0l-2 -8h4l1 8z" f={HOLZ.schatten} /><Fl d="M-8 -8q8 -6 16 0z" f={N.betonS} /><Li d="M-5 -9.500l4 1M0 -10.500l4 1.500" f={P.blau.licht} b={1.200} /></g>)}</g>
const Koffer = () => <g data-fuss="Gepäck"><Fl d="M-9 0v-12h9v12z" f={P.rot.grund} /><Fl d="M-9 0v-12h2.500v12z" f={P.rot.schatten} /><Li d="M-6.500 -12v-4h4v4" f={N.dunkel} b={0.9} /><Fl d="M2 0v-8h11v8z" f={P.petrol.grund} /><Fl d="M2 -5h11v1.200h-11z" f={P.petrol.licht} /></g>
/** Pfeile und Wartelinien für die Fähre */
const Spuren = ({ von, bis, f }: { von: number; bis: number; f: string }) => <><Li d={`M${von} 8H${bis}M${von} 33H${bis}`} f={f} b={1.1} o={0.75} />{reihe(4, (i) => { const x = von + ((bis - von) * (i + 0.4)) / 4; return <Fl key={i} d={`M${x} 19h22v-3.600l12 5.600l-12 5.600v-3.600h-23z`} f={f} o={0.75} /> })}</>

export const PLAETZE: Record<string, Platzteil> = {
  /* Linie 1 */
  Jaro: {
    vorplatz: {
      belag: { art: 'granit', f: BELAG.hell }, achse: { art: 'ziegel', f: BELAG.ziegel, x: 4, b: 25 }, saat: 4,
      boden: <Medaillon x={4} y={22} r={31} />,
      bild: <><Kuebel x={-40} y={9} art="kugelbaum" /><Kuebel x={48} y={9} art="kugelbaum" saat={4} /><Sitz x={-52} y={27} f={P.gruen.schatten} leute={<Mensch x={-5} y={0} hemd={P.rot.licht} hose={P.blau.schatten} haar="lang" pose="sitzt" saat={2} />} /><Sitz x={84} y={27} f={P.gruen.schatten} /><Baumring x={164} y={19} h={74} b={56} saat={6} leute={<Mensch x={-7} y={0} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="hut" pose="sitzt" saat={5} />} /></>,
    },
    laternen: [{ art: 'schmiede', x: -84 }, { art: 'schmiede', x: 112 }], zebraBei: 142,
  },
  Molo: {
    vorplatz: {
      belag: { art: 'rasen' }, achse: { art: 'kopfstein', f: BELAG.warm, x: 4, b: 27 }, saat: 7,
      bild: <><Rabatte x={-62} y={12} b={56} hecke saat={3} /><Rabatte x={70} y={12} b={56} hecke saat={5} /><Denkmal x={-64} y={27} art="redner" f={BELAG.hell} /><Rabatte x={-64} y={34} b={58} t={7} saat={8} bluete={P.rot.licht} /><Rabatte x={72} y={34} b={58} t={7} saat={9} bluete={P.ocker.licht} /><Sitz x={130} y={22} art="stein" leute={<Mensch x={5} hemd={P.petrol.licht} hose={P.blau.schatten} haar="lang" pose="sitzt" saat={4} spiegel />} /></>,
    },
    laternen: [{ art: 'kugel', x: 112 }], zebraBei: 134,
  },
  'La Paz': {
    vorplatz: {
      belag: { art: 'beton', f: BELAG.grau }, achse: { art: 'schach', f: BELAG.hell, a: BELAG.rot, x: 30, b: 24 }, saat: 9,
      bild: <>{G(-64, 21, <Obststand frucht="melone" saat={3} />, 0.95)}{G(98, 20, <Obststand saat={6} />, 0.95)}{G(0, 28, <g data-fuss="Kisten"><Fl d="M-12 0v-9h12v9zM2 0v-7h11v7zM-7 -9v-8h11v8z" f={HOLZ.licht} /><Fl d="M-12 -6h12v1h-12zM2 -4h11v1h-11zM-7 -14h11v1h-11z" f={HOLZ.schatten} /><Fl d="M-11 -9q5 -4 10 0zM-6 -17q4.500 -4 9 0z" f={LAUB_WARM.licht} /><Fl d="M3 -7q4 -4 9 0z" f={P.rot.licht} /></g>)}<Mensch x={-34} y={28} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="hut" last="korb" pose="geht" saat={3} />{G(62, 33, <Hund f={P.creme.schatten} liegt />)}</>,
    },
    laternen: [{ art: 'holz', x: -84 }, { art: 'holz', x: 150 }], zebraBei: 158,
  },
  Mandurriao: {
    vorplatz: {
      belag: { art: 'wellen', f: BELAG.hell, a: BELAG.petrol }, saat: 2,
      bild: <>{G(-42, 28, <><Radstaender x={0} y={0} n={4} /><g transform="translate(-17 1)"><Fahrrad f={P.ocker.licht} /></g><g transform="translate(17 1)"><Fahrrad f={P.ocker.licht} /></g></>)}<Kasten x={20} y={10} b={62} h={8} f={HOLZ} art="farn" saat={4} /><Sitz x={92} y={18} b={34} art="mosaik" leute={<><Mensch x={-6} y={0} hemd={P.rot.licht} hose={P.petrol.schatten} haar="zopf" pose="sitzt" saat={3} /><Mensch x={6} y={0} hemd={P.blau.licht} hose={P.holz.schatten} pose="sitzt" saat={6} /></>} /><Litfass x={156} y={24} /></>,
    },
    laternen: [{ art: 'bogen', x: -72 }, { art: 'bogen', x: 178 }], zebraBei: 148,
  },
  Arevalo: {
    vorplatz: {
      belag: { art: 'kopfstein', f: BELAG.warm }, achse: { art: 'granit', f: BELAG.hell, x: 4, b: 17 }, saat: 5,
      bild: <><Kuebel x={-32} y={8} art="fass" bluete={P.rot.licht} /><Kuebel x={40} y={8} art="fass" bluete={P.ocker.licht} saat={5} /><Brunnen x={-56} y={29} g={0.9} /><Kuebel x={104} y={30} art="fass" bluete={P.rot.licht} saat={7} g={1.1} /><Kuebel x={122} y={33} art="fass" bluete={N.weiss} saat={8} /><Mensch x={86} y={30} hemd={P.gruen.licht} hose={P.blau.schatten} haar="hut" saat={4} spiegel /></>,
    },
    laternen: [{ art: 'schmiede', x: 134 }], zebraBei: 140,
  },
  Lapuz: {
    vorplatz: {
      belag: { art: 'beton', f: BELAG.dunkel }, saat: 8,
      boden: <><Schienen x0={-176} x1={236} y={25} /><Li d="M-120 12h60M-20 12h60M80 12h60" f={P.ocker.licht} b={1.2} o={0.8} /></>,
      bild: <><Poller x={-96} y={35} n={3} w={16} f={stufen(P.ocker.schatten)} />{G(176, 34, <g data-fuss="Fässer"><Fl d="M-14 0v-15h11v15zM0 0v-15h11v15z" f={P.blau.grund} /><Fl d="M-14 0v-15h3v15zM0 0v-15h3v15z" f={P.blau.schatten} /><Fl d="M-14 -10h11v1.200h-11zM0 -10h11v1.200h-11zM-14 -15h11v1.400h-11zM0 -15h11v1.400h-11z" f={P.blau.licht} /></g>)}</>,
    },
    laternen: [{ art: 'hafen', x: -92 }, { art: 'hafen', x: 196 }],
  },
  'City Proper': {
    vorplatz: {
      belag: { art: 'schach', f: BELAG.hell, a: BELAG.dunkel }, saat: 6,
      bild: <><Sitz x={-26} y={14} f={P.rot.schatten} /><Sitz x={98} y={14} f={P.rot.schatten} leute={<Mensch x={6} y={0} hemd={N.weiss} hose={P.blau.schatten} haar="hut" pose="sitzt" saat={3} />} /><Kuebel x={36} y={12} art="amphore" f={P.petrol.grund} g={1.15} /><Litfass x={-84} y={25} />{G(164, 27, <Karren f={P.petrol.grund} saat={3} />)}<Kuebel x={-50} y={31} art="amphore" f={P.petrol.grund} saat={4} /><Kuebel x={196} y={31} art="amphore" f={P.petrol.grund} saat={6} /></>,
    },
    laternen: [{ art: 'doppel', x: 140 }], zebraBei: 188,
  },
  '1.1': {
    vorplatz: {
      belag: { art: 'ziegel', f: BELAG.ziegel }, achse: { art: 'granit', f: BELAG.hell, x: 39, b: 22 }, saat: 3,
      bild: <><Rabatte x={-34} y={17} b={74} t={12} f={BELAG.hell} saat={3} bluete={P.ocker.licht} /><Rabatte x={112} y={17} b={74} t={12} f={BELAG.hell} saat={6} bluete={P.ocker.licht} />{G(-34, 13, <Flagge x={0} h={96} />)}<Denkmal x={-66} y={30} art="bueste" f={BELAG.warm} /><Sitz x={-20} y={31} art="stein" /><Kind x={-26} y={31} i={1} pose="sitzt" /></>,
    },
    laternen: [{ art: 'kugel', x: 182 }], zebraBei: 124,
  },
  '1.2': {
    vorplatz: {
      belag: { art: 'beton', f: BELAG.kuehl }, saat: 5,
      boden: <><Spielfeld x={0} b={84} zone={BELAG.petrol.grund} /><Hopse x={112} y={34} /></>,
      bild: <>{G(-46, 9, <Flagge x={0} h={88} />)}<Kind x={-24} y={16} i={0} pose="winkt" /><Kind x={14} y={24} i={3} pose="geht" spiegel /><circle cx="-4" cy="22" r="2.200" fill={P.terra.licht} /><Kind x={116} y={26} i={1} pose="winkt" /><Baumring x={140} y={16} h={58} b={40} saat={3} f={stufen(P.petrol.grund)} /></>,
    },
    laternen: [{ art: 'solar', x: -88 }], zebraBei: 138,
  },
  '1.3': {
    vorplatz: {
      belag: { art: 'rauten', f: BELAG.hell, a: BELAG.petrol }, saat: 4,
      bild: <><Kasten x={0} y={8} b={48} art="hecke" f={BELAG.petrol} saat={2} /><Kasten x={98} y={8} b={48} art="hecke" f={BELAG.petrol} saat={5} /><Denkmal x={-30} y={30} art="buch" f={BELAG.hell} g={1.1} /><Sitz x={44} y={27} b={34} art="mosaik" leute={<Mensch x={-4} y={0} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="lang" pose="sitzt" saat={2} />} /><Spieltisch x={152} y={31} saat={4} /></>,
    },
    laternen: [{ art: 'kugel', x: -64 }], zebraBei: 164,
  },
  '1.4': {
    vorplatz: {
      belag: { art: 'beton', f: BELAG.hell }, saat: 11,
      boden: <Kleckse x0={-84} x1={176} saat={2} />,
      bild: <><Denkmal x={-62} y={24} art="palette" f={BELAG.blau} g={1.1} /><Sitz x={16} y={28} b={36} art="mosaik" f={P.rot.grund} leute={<Kind x={5} y={0} i={2} pose="sitzt" />} />{G(152, 30, <g data-fuss="Farbeimer"><Fl d="M-14 0l-1 -8h9l-1 8zM-3 0l-1 -8h9l-1 8zM8 0l-1 -8h9l-1 8z" f={N.betonS} /><Fl d="M-15 -8h9v2.600q-2 2 -3 0t-3 1t-3 -1z" f={P.rot.licht} /><Fl d="M-4 -8h9v2q-2 3 -4 0t-5 1z" f={P.petrol.licht} /><Fl d="M7 -8h9v3q-3 2 -5 0t-4 0z" f={P.ocker.licht} /></g>)}</>,
    },
    laternen: [{ art: 'bogen', x: 186 }], zebraBei: 130,
  },
  '1.5': {
    vorplatz: {
      belag: { art: 'rasen' }, achse: { art: 'granit', f: BELAG.sand, x: 45, b: 15 }, saat: 6,
      boden: <Spielboden l={[[-26, 20, 44, P.terra.licht], [-62, 28, 24, P.ocker.licht], [106, 19, 42, P.rot.licht], [142, 28, 24, P.ocker.licht]]} />,
      bild: <>{G(-40, 24, <g data-fuss="Wippe"><Fl d="M-4 0l4 -8l4 8z" f={P.blau.grund} /><Li d="M-22 -12L22 -4" f={P.rot.grund} b={2.4} rund /><Li d="M-17 -11v-5M17 -5v-5" f={P.blau.grund} b={1.4} /></g>)}<Kind x={-58} y={13} i={3} pose="sitzt" /><Kind x={-21} y={20} i={1} pose="sitzt" spiegel />{reihe(3, (i) => <g key={i} transform={`translate(${104 + i * 15} ${22 + (i % 2) * 4})`} data-fuss="Hüpftier"><Li d="M0 0v-6" f={N.dunkel} b={2} /><Fl d="M-7 -6q0 -5 5 -5h4l3 -5q4 0 4 4q-1 6 -6 7z" f={[P.ocker.grund, P.petrol.grund, P.terra.grund][i]} /><circle cx="6" cy="-13.500" r="0.800" fill={N.dunkel} /></g>)}</>,
    },
    laternen: [{ art: 'solar', x: 176 }], zebraBei: 126,
  },
  '1.6': {
    vorplatz: {
      belag: { art: 'sechseck', f: BELAG.hell, a: BELAG.blau }, saat: 8,
      boden: <Planetenweg x={52} y={20} />,
      bild: <><Kasten x={2} y={8} b={52} art="farn" f={BELAG.blau} saat={4} /><Denkmal x={-38} y={31} art="globus" f={BELAG.kuehl} g={1.1} /><Kind x={-12} y={32} i={2} pose="winkt" spiegel /></>,
    },
    laternen: [{ art: 'solar', x: 128 }], zebraBei: 150,
  },
  '1.7': {
    vorplatz: {
      belag: { art: 'beton', f: BELAG.grau }, saat: 12,
      boden: <Kompass x={34} y={20} r={52} />,
      bild: <><Denkmal x={104} y={31} art="anker" f={BELAG.blau} g={1.15} /><Poller x={-84} y={34} n={4} w={16} /></>,
    },
    laternen: [{ art: 'hafen', x: 178 }], zebraBei: 126,
  },
  /* Linie 2 */
  '2.3': {
    vorplatz: {
      belag: { art: 'beton', f: BELAG.grau }, saat: 7,
      boden: <Spielfeld x={40} b={118} f={P.ocker.licht} zone={BELAG.ocker.grund} />,
      bild: <>{G(-62, 14, <Flagge x={0} h={96} />)}<Kasten x={-24} y={8} b={50} art="blumen" f={BELAG.hell} saat={3} bluete={P.ocker.licht} /><Kasten x={104} y={8} b={50} art="blumen" f={BELAG.hell} saat={6} bluete={P.ocker.licht} /><Kind x={-8} y={22} i={1} pose="geht" /><Kind x={4} y={22} i={2} pose="geht" /><Baumring x={150} y={20} h={72} b={54} saat={5} f={stufen(P.gruen.schatten)} /><Schultor l={-150} r={206} t={12} u={70} f={GRUEN} /></>,
    },
    einfahrt: [15, 67], laternen: [{ art: 'solar', x: -84 }], zebraBei: 134,
  },
  'Santa Barbara': {
    vorplatz: {
      belag: { art: 'kies', f: BELAG.sand }, achse: { art: 'granit', f: BELAG.warm, x: 30, b: 19 }, saat: 3,
      bild: <><Rabatte x={-52} y={16} b={66} hecke saat={2} f={BELAG.warm} /><Denkmal x={-48} y={31} art="glocke" f={BELAG.warm} /><Sitz x={104} y={23} f={P.rot.schatten} leute={<Mensch x={-5} y={0} hemd={P.petrol.licht} hose={P.blau.schatten} haar="lang" pose="sitzt" saat={3} />} /></>,
    },
    laternen: [{ art: 'schmiede', x: 142 }], zebraBei: 150,
  },
  Cabatuan: {
    vorplatz: {
      belag: { art: 'ziegel', f: BELAG.warm }, achse: { art: 'rauten', f: BELAG.hell, a: BELAG.rot, x: 15, b: 25 }, saat: 5,
      bild: <><Kasten x={-46} y={14} b={54} art="blumen" f={BELAG.ziegel} saat={3} /><Kasten x={78} y={14} b={54} art="blumen" f={BELAG.ziegel} saat={6} /><Baumring x={-86} y={26} h={64} b={48} saat={4} frucht={P.ocker.licht} /><Sitz x={128} y={28} art="stein" /></>,
    },
    laternen: [{ art: 'kugel', x: 96 }], zebraBei: 132,
  },
  Oton: {
    vorplatz: {
      belag: { art: 'sechseck', f: BELAG.sand, a: BELAG.ocker }, saat: 4,
      boden: <Medaillon x={22} y={22} r={38} f={BELAG.ocker} a={BELAG.petrol} n={12} />,
      bild: <><Kuebel x={-44} y={12} art="amphore" f={P.ocker.grund} g={1.2} /><Kuebel x={88} y={12} art="amphore" f={P.ocker.grund} g={1.2} saat={5} /><Poller x={-84} y={34} n={4} w={17} f={stufen(P.ocker.schatten)} /><Kind x={-30} y={30} i={2} pose="winkt" /></>,
    },
    laternen: [{ art: 'schmiede', x: -76 }], zebraBei: 176,
  },
  Tigbauan: {
    vorplatz: {
      belag: { art: 'kopfstein', f: BELAG.grau }, achse: { art: 'kopfstein', f: BELAG.sand, x: 9, b: 22 }, saat: 9,
      bild: <><Kasten x={-58} y={15} b={44} art="farn" f={BELAG.hell} saat={7} /><Denkmal x={-50} y={31} art="fischer" f={BELAG.kuehl} /><Baumring x={138} y={20} h={70} b={56} saat={8} leute={<Mensch x={-8} y={0} hemd={P.rot.licht} hose={P.blau.schatten} haar="hut" pose="sitzt" saat={2} />} /><Sitz x={88} y={18} art="stein" /></>,
    },
    laternen: [{ art: 'holz', x: -72 }], zebraBei: 138,
  },
  Guimbal: {
    vorplatz: {
      belag: { art: 'granit', f: BELAG.sand }, saat: 11, achse: { art: 'ziegel', f: BELAG.warm, x: 20, b: 26 },
      bild: <><Rabatte x={-52} y={13} b={52} saat={5} f={BELAG.sand} bluete={P.ocker.licht} /><Rabatte x={92} y={13} b={52} saat={8} f={BELAG.sand} bluete={P.ocker.licht} />{G(-60, 30, <g data-fuss="Kanone"><Fl d="M-11 0l5 -8h14l5 8z" f={HOLZ.schatten} /><Fl d="M-17 -15l31 5v7l-30 -6q-3 -2 -1 -6z" f={N.dunkel} /><Fl d="M-17 -15l31 5v1.600l-31 -4.800z" f={N.betonS} o={0.6} /><circle cx="-2" cy="-3" r="4" fill={HOLZ.grund} /></g>)}<Sitz x={-22} y={29} f={P.blau.schatten} /></>,
    },
    laternen: [{ art: 'doppel', x: 108 }], zebraBei: 118,
  },
  'Miag-ao': {
    vorplatz: {
      belag: { art: 'schach', f: BELAG.sand, a: BELAG.warm }, saat: 2,
      bild: <><Kuebel x={-26} y={9} art="kugelbaum" f={P.ocker.schatten} /><Kuebel x={86} y={9} art="kugelbaum" f={P.ocker.schatten} saat={6} /><Brunnen x={-54} y={29} g={0.85} f={BELAG.sand} /><Sitz x={102} y={27} art="stein" leute={<Mensch x={4} y={0} hemd={P.gruen.licht} hose={P.holz.schatten} haar="kappe" pose="sitzt" saat={4} />} /></>,
    },
    laternen: [{ art: 'kugel', x: 132 }], zebraBei: 158,
  },
  '2.6': {
    vorplatz: {
      belag: { art: 'kies', f: BELAG.warm }, achse: { art: 'granit', f: BELAG.hell, x: 41, b: 18 }, saat: 6,
      bild: <><Rabatte x={-26} y={17} b={62} saat={4} bluete={P.rot.licht} /><Rabatte x={108} y={17} b={62} saat={7} bluete={P.rot.licht} />{G(-58, 28, <Flagge x={0} h={84} />)}<Baumring x={168} y={24} h={60} b={46} saat={5} /></>,
    },
    laternen: [{ art: 'schmiede', x: 128 }], zebraBei: 144,
  },
  /* Linie 3 */
  Bacolod: {
    vorplatz: {
      belag: { art: 'granit', f: BELAG.hell }, saat: 8,
      boden: <><Medaillon x={32} y={21} r={46} f={BELAG.petrol} a={BELAG.rot} n={16} /><Medaillon x={-62} y={23} r={20} f={BELAG.ocker} a={BELAG.blau} n={8} /><Medaillon x={130} y={23} r={20} f={BELAG.ocker} a={BELAG.blau} n={8} /></>,
      bild: <><Mensch x={-62} y={24} hemd={P.ocker.licht} hose={P.rot.grund} haar="lang" pose="winkt" saat={3} /><Mensch x={-48} y={26} hemd={P.petrol.licht} hose={P.rot.grund} haar="zopf" pose="winkt" saat={5} spiegel /><Kasten x={160} y={14} b={30} art="blumen" f={BELAG.rot} saat={3} bluete={P.ocker.licht} /></>,
    },
    laternen: [{ art: 'bogen', x: 186 }], zebraBei: 146,
  },
  '3.1': {
    vorplatz: {
      belag: { art: 'rauten', f: BELAG.hell, a: BELAG.rot }, saat: 5,
      bild: <><Spieltisch x={-56} y={29} saat={2} /><Kasten x={98} y={12} b={42} art="hecke" f={BELAG.hell} saat={4} /><Kasten x={-22} y={12} b={42} art="hecke" f={BELAG.hell} saat={7} /><Sitz x={134} y={28} b={34} art="mosaik" f={P.rot.grund} leute={<Mensch x={-7} y={0} hemd={P.blau.licht} hose={P.petrol.schatten} haar="lang" pose="sitzt" saat={4} />} /></>,
    },
    laternen: [{ art: 'kugel', x: -74 }], zebraBei: 188,
  },
  Talisay: {
    vorplatz: {
      belag: { art: 'rasen' }, achse: { art: 'granit', f: BELAG.warm, x: 26, b: 21 }, saat: 9,
      bild: <><Rabatte x={-44} y={14} b={70} hecke saat={5} f={BELAG.warm} /><Rabatte x={96} y={14} b={70} hecke saat={8} f={BELAG.warm} /><Rabatte x={-48} y={33} b={62} t={8} saat={3} f={BELAG.warm} bluete={P.ocker.licht} /><Rabatte x={100} y={33} b={62} t={8} saat={6} f={BELAG.warm} bluete={P.ocker.licht} /><Sitz x={150} y={23} art="stein" /></>,
    },
  },
  Silay: {
    vorplatz: {
      belag: { art: 'kopfstein', f: BELAG.dunkel }, achse: { art: 'granit', f: BELAG.hell, x: 28, b: 22 }, saat: 7,
      bild: <><Kuebel x={-60} y={14} art="amphore" saat={3} g={1.2} /><Sitz x={-38} y={26} f={P.gruen.schatten} leute={<Mensch x={5} y={0} hemd={P.creme.licht} hose={P.holz.schatten} haar="hut" pose="sitzt" saat={5} />} /><Kuebel x={104} y={26} art="amphore" saat={6} g={1.2} /></>,
    },
    laternen: [{ art: 'schmiede', x: -76 }, { art: 'schmiede', x: 176 }], zebraBei: 134,
  },
  '3.2': {
    vorplatz: {
      belag: { art: 'beton', f: BELAG.warm }, saat: 10,
      boden: <><Spielboden l={[[-34, 21, 36, P.ocker.licht], [36, 24, 40, P.terra.licht], [104, 21, 36, P.rot.licht]]} /><Hopse x={-76} y={34} /></>,
      bild: <><Kind x={-36} y={24} i={1} pose="winkt" /><Kind x={-22} y={26} i={2} pose="winkt" spiegel /><Kind x={104} y={24} i={4} pose="winkt" /><Baumring x={164} y={22} h={62} b={46} saat={2} f={stufen(P.rot.grund)} /></>,
    },
    laternen: [{ art: 'solar', x: 132 }], zebraBei: 122,
  },
  Cadiz: {
    vorplatz: {
      belag: { art: 'beton', f: BELAG.kuehl }, saat: 14,
      boden: <Li d="M-120 30H190" f={P.ocker.licht} b={1.3} o={0.8} />,
      bild: <>{G(-58, 25, <Eiskisten />)}<Mensch x={-34} y={26} hemd={P.blau.licht} hose={P.petrol.schatten} haar="hut" last="korb" pose="geht" saat={4} /><Poller x={104} y={24} n={4} w={15} f={stufen(P.blau.schatten)} /></>,
    },
    laternen: [{ art: 'hafen', x: 142 }], zebraBei: 124,
  },
  'San Carlos': {
    vorplatz: {
      belag: { art: 'granit', f: BELAG.grau }, saat: 6,
      boden: <Spuren von={-60} bis={150} f={P.ocker.licht} />,
      bild: <><Sitz x={-52} y={25} b={34} art="mosaik" f={P.blau.grund} leute={<Mensch x={-6} y={0} hemd={P.rot.licht} hose={P.blau.schatten} haar="lang" pose="sitzt" saat={3} />} />{G(-26, 26, <Koffer />)}<Kasten x={104} y={12} b={40} art="farn" f={BELAG.blau} saat={5} /></>,
    },
    laternen: [{ art: 'bogen', x: 182 }], zebraBei: 132,
  },
  '3.6': {
    vorplatz: {
      belag: { art: 'beton', f: BELAG.dunkel }, saat: 15,
      boden: <Spielfeld x={34} b={98} f={P.ocker.licht} />,
      bild: <><Kasten x={-50} y={15} b={36} h={11} art="farn" f={stufen(P.rot.grund)} saat={3} /><Kasten x={132} y={15} b={36} h={11} art="farn" f={stufen(P.blau.grund)} saat={6} /><Kind x={8} y={24} i={3} pose="winkt" /><Kind x={36} y={20} i={1} pose="geht" spiegel /></>,
    },
    laternen: [{ art: 'hafen', x: 188 }], zebraBei: 142,
  },
  /* Linie 4 */
  'Roxas City': {
    vorplatz: {
      belag: { art: 'wellen', f: BELAG.sand, a: BELAG.rot }, saat: 3,
      bild: <><Denkmal x={-56} y={28} art="muschel" f={BELAG.hell} g={1.15} /><Sitz x={92} y={24} b={34} art="mosaik" f={P.petrol.grund} leute={<Mensch x={-6} y={0} hemd={P.ocker.licht} hose={P.blau.schatten} haar="zopf" pose="sitzt" saat={6} />} /><Kuebel x={150} y={16} art="fass" saat={4} bluete={P.rot.licht} /></>,
    },
    laternen: [{ art: 'bogen', x: 184 }], zebraBei: 140,
  },
  Panay: {
    vorplatz: {
      belag: { art: 'rasen' }, achse: { art: 'ziegel', f: BELAG.warm, x: 13, b: 23 }, saat: 5,
      bild: <><Rabatte x={-54} y={15} b={56} saat={6} bluete={N.weiss} f={BELAG.warm} /><Baumring x={-66} y={32} h={58} b={44} saat={7} s={LAUB_WARM} /><Rabatte x={86} y={15} b={56} saat={9} bluete={N.weiss} f={BELAG.warm} /><Sitz x={92} y={31} f={P.petrol.schatten} /></>,
    },
    laternen: [{ art: 'schmiede', x: 178 }], zebraBei: 152,
  },
  /* Linie 5 */
  Pototan: {
    vorplatz: {
      belag: { art: 'granit', f: BELAG.kuehl }, saat: 9,
      boden: <Medaillon x={-4} y={17} r={56} f={BELAG.rot} a={BELAG.ocker} n={16} />,
      bild: <>{[-72, -36, 36, 72].map((x, i) => <g key={x} transform={`translate(${x - 4} ${29 - (i % 3 ? 0 : 5)})`} data-fuss="Laternchen"><Fl d="M-4 0h8v-2h-8zM-0.600 -2h1.200v-6h-1.200z" f={HOLZ.schatten} /><Fl d="M0 -19l5 3.500l-1.500 7h-7l-1.500 -7z" f={[P.rot.licht, P.ocker.licht, P.petrol.licht][i % 3]} /><circle cx="0" cy="-12" r="2.200" fill={LAMPE} /></g>)}</>,
    },
    laternen: [{ art: 'kugel', x: -84 }], zebraBei: 164,
  },
  'Barotac Nuevo': {
    vorplatz: {
      belag: { art: 'sechseck', f: BELAG.grau, a: BELAG.rot }, achse: { art: 'granit', f: BELAG.hell, x: 29, b: 28 }, saat: 8,
      bild: <><Kasten x={-46} y={20} b={52} art="hecke" f={BELAG.rot} saat={3} /><Kasten x={106} y={20} b={52} art="hecke" f={BELAG.rot} saat={6} /><Radstaender x={-52} y={34} n={3} />{G(-60, 35, <Fahrrad f={P.rot.grund} />)}</>,
    },
    laternen: [{ art: 'solar', x: 146 }], zebraBei: 138,
  },
  Dumangas: {
    vorplatz: {
      belag: { art: 'beton', f: BELAG.grau }, saat: 16,
      boden: <Spuren von={-90} bis={210} f={N.weiss} />,
      bild: <Poller x={-96} y={34} n={5} w={15} f={stufen(P.ocker.schatten)} />,
    },
    laternen: [{ art: 'hafen', x: -92 }], zebraBei: 124,
  },
  Anilao: {
    vorplatz: {
      belag: { art: 'kies', f: BELAG.hell }, achse: { art: 'schach', f: BELAG.hell, a: BELAG.kuehl, x: 24, b: 22 }, saat: 7,
      bild: <><Rabatte x={-40} y={19} b={54} saat={3} bluete={P.rot.licht} f={BELAG.hell} /><Rabatte x={90} y={19} b={54} saat={5} bluete={P.rot.licht} f={BELAG.hell} /><Denkmal x={-72} y={31} art="bueste" f={BELAG.hell} /><Kuebel x={-8} y={9} art="kugelbaum" saat={3} f={P.gruen.schatten} /><Kuebel x={56} y={9} art="kugelbaum" saat={6} f={P.gruen.schatten} /></>,
    },
    laternen: [{ art: 'kugel', x: 152 }], zebraBei: 128,
  },
  Banate: {
    vorplatz: {
      belag: { art: 'kopfstein', f: BELAG.sand }, achse: { art: 'ziegel', f: BELAG.ziegel, x: 51, b: 30 }, saat: 4,
      bild: <><Brunnen x={-52} y={26} g={0.8} f={BELAG.warm} /><Kuebel x={104} y={13} art="fass" saat={5} bluete={P.ocker.licht} /><Kuebel x={-6} y={13} art="fass" saat={8} bluete={P.ocker.licht} /><Sitz x={128} y={27} art="stein" /></>,
    },
    laternen: [{ art: 'holz', x: 166 }], zebraBei: 136,
  },
  'Barotac Viejo': {
    vorplatz: {
      belag: { art: 'rauten', f: BELAG.sand, a: BELAG.warm }, saat: 6,
      bild: <><Kasten x={-40} y={13} b={48} art="blumen" f={BELAG.sand} saat={5} bluete={P.rot.licht} /><Kasten x={92} y={13} b={48} art="blumen" f={BELAG.sand} saat={8} bluete={P.rot.licht} /><Denkmal x={-48} y={32} art="redner" f={BELAG.warm} /><Sitz x={-14} y={30} f={P.holz.schatten} /></>,
    },
    laternen: [{ art: 'schmiede', x: -78 }], zebraBei: 182,
  },
  Sara: {
    vorplatz: {
      belag: { art: 'ziegel', f: BELAG.grau }, achse: { art: 'granit', f: BELAG.hell, x: 32, b: 24 }, saat: 12,
      bild: <>{G(-30, 17, <Flagge x={0} h={86} />)}<Rabatte x={-34} y={29} b={58} t={11} saat={4} bluete={P.blau.licht} f={BELAG.hell} /><Rabatte x={98} y={29} b={58} t={11} saat={7} bluete={P.blau.licht} f={BELAG.hell} /><Sitz x={150} y={22} f={P.blau.schatten} leute={<Mensch x={-4} y={0} hemd={P.ocker.licht} hose={P.petrol.schatten} pose="sitzt" saat={2} />} /></>,
    },
    laternen: [{ art: 'doppel', x: -74 }, { art: 'doppel', x: 136 }], zebraBei: 154,
  },
  Estancia: {
    vorplatz: {
      belag: { art: 'beton', f: BELAG.hell }, saat: 17,
      boden: <Li d="M-140 32H196" f={P.rot.licht} b={1.4} o={0.7} />,
      bild: <>{G(96, 24, <Eiskisten />)}{G(-58, 25, <Koerbe />)}<Mensch x={-32} y={27} hemd={P.rot.licht} hose={P.blau.schatten} haar="lang" last="korb" pose="geht" saat={5} /></>,
    },
    laternen: [{ art: 'hafen', x: 170 }], zebraBei: 132,
  },
}
