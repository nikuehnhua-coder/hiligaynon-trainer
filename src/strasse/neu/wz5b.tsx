// Wahrzeichen der Linie 5, zweiter Teil: Höhle von Dingle, Bronzepferd von Barotac Nuevo, Fischteiche von Ajuy,
// Dachfisch von Estancia, Leuchtturmfels von Carles. Frei gestaltet nach typischen Merkmalen.
import { mische, N, P } from '../farben'
import { BAMBUS, BETON, EISEN, Fl, HOLZ, INNEN, LAMPE, Li, re, reihe, stufen, z, zufall } from '../bauten/teile'
import { Band, Boden } from './bauteile-wz'
import { Reiher } from './dorfleben'
import { Farn, Felsblock, FELS_HELL, FELS_TROCKEN, Wurzeln } from './fels'
import { rausch } from './kontur'
import { TEICH } from './land'
import { Baum, Busch, graeser, GRAS, HAUT, LAUB, LAUB_KUEHL, LAUB_WARM, Mensch, Palme } from './natur'
import { Kubo } from './provinz'
import { NurNacht, NurTag } from './spaet'
import { ROT, W } from './wahrzeichen'
import { Trampelpfad } from './wz4b'

const ERDE = stufen(mische(P.holz.licht, P.ocker.grund, 0.4))
type P2 = [number, number]
/** geschlossene weiche Kurve durch die Kantenmitten */
const rund = (p: P2[]) => { const m = (i: number) => { const [a, b] = [p[i % p.length], p[(i + 1) % p.length]]; return `${z((a[0] + b[0]) / 2)} ${z((a[1] + b[1]) / 2)}` }; return `M${m(p.length - 1)}` + p.map((q, i) => `Q${z(q[0])} ${z(q[1])} ${m(i)}`).join('') + 'z' }

/* ---------------- Dingle: Höhle im Kalkfelsen ---------------- */
/** Tropfstein: Ansatz [x, y], Breite, Länge (negativ = wächst vom Boden nach oben) */
const zapfen = (x: number, y: number, b: number, l: number) => `M${z(x - b / 2)} ${z(y)}q${z(b * 0.34)} ${z(l * 0.2)} ${z(b * 0.4)} ${z(l * 0.55)}l${z(b * 0.1)} ${z(l * 0.45)}l${z(b * 0.1)} ${z(-l * 0.42)}q${z(b * 0.08)} ${z(-l * 0.38)} ${z(b * 0.4)} ${z(-l * 0.58)}z`
export function DingleHoehle() {
  const tief = mische(FELS_HELL.tief, INNEN, 0.72)
  return (
    <g>
      <Boden l={-136} r={140} o={0.16} />
      {[[-70, -120, 72, 78, 3], [2, -148, 66, 84, 5], [76, -134, 76, 84, 8]].map(([x, y, h, b, s]) => <g key={x} transform={`translate(${x} ${y})`}><Baum h={h} b={b} saat={s} frei /></g>)}
      {/* hintere Felsstufen */}
      <Felsblock x={0} y={-60} b={140} h={92} saat={11} s={FELS_HELL} moos={0.7} /><Felsblock x={-72} y={-30} b={104} h={94} saat={4} s={FELS_HELL} moos={0.75} /><Felsblock x={80} y={-34} b={112} h={102} saat={7} s={FELS_HELL} moos={0.7} />
      {[[-70, -120, 40, 30, 3], [2, -148, 38, 26, 5], [76, -132, 42, 30, 8]].map(([x, y, b, h, s]) => <g key={x} transform={`translate(${x} ${y})`}><Wurzeln b={b} h={h} saat={s} /></g>)}
      {/* Höhle: nach hinten gestaffelte Kammern */}
      <g data-dunkel="">
        <Fl d="M-56 6L-60 -34L-52 -62L-34 -86L-8 -97L24 -95L50 -78L63 -50L67 -20L62 6z" f={tief} />
        <Fl d="M-42 6L-46 -30L-36 -56L-18 -72L6 -80L30 -74L46 -54L52 -26L48 6z" f={INNEN} />
        <Fl d="M-26 6L-29 -22L-20 -42L-4 -54L16 -54L30 -42L36 -20L33 6z" f={mische(INNEN, P.ocker.schatten, 0.34)} /><Fl d="M-14 4L-16 -16L-8 -32L6 -40L18 -32L24 -14L22 4z" f={mische(INNEN, P.ocker.grund, 0.58)} />
        <Fl d={[[-24, -68, 7, 26], [-12, -76, 6, 18], [2, -80, 8, 30], [16, -78, 6, 20], [30, -72, 7, 28]].map(([x, y, b, l]) => zapfen(x, y, b, l)).join('') + [[-34, 4, 9, -26], [40, 4, 9, -30], [30, 4, 7, -14]].map(([x, y, b, l]) => zapfen(x, y, b, l)).join('')} f={mische(tief, FELS_HELL.schatten, 0.32)} />
      </g>
      {/* Boden der Höhle, Holzsteg mit Geländer und Lampen */}
      <Fl d="M-58 6q20 -12 60 -13t64 13z" f={mische(FELS_HELL.tief, INNEN, 0.35)} />
      <Fl d="M-14 -8h36l10 13h-56z" f={HOLZ.schatten} /><Fl d={reihe(5, (i) => re(-14 - i * 1.9, -7.600 + i * 2.6, 36 + i * 3.9, 1.700)).join('')} f={HOLZ.kante} />
      <Li d="M-16 -8v-13M-24 4v-17M24 -8v-13M32 4v-17M-16 -20l-8 8M24 -20l8 8" f={HOLZ.licht} b={1.600} />
      <Li d="M-34 -78Q-14 -58 8 -66T44 -62" f={EISEN.dunkel} b={0.7} />{[[-26, -70], [-13, -63.500], [2, -65], [17, -67], [32, -65.500]].map(([x, y]) => <circle key={x} cx={x} cy={y + 2.4} r="1.900" fill={LAMPE} />)}
      <Mensch x={0} y={-5} g={0.9} hemd={P.ocker.licht} hose={P.blau.schatten} haar="kappe" pose="winkt" saat={3} /><Mensch x={12} y={-4} g={0.9} hemd={P.rot.licht} hose={P.petrol.schatten} haar="zopf" saat={8} />
      {/* Felsrahmen vorn: Pfeiler links und rechts, darüber die überhängende Kante mit Tropfsteinen */}
      <Fl d={[[-46, -66, 13, 30], [-32, -76, 11, 20], [-20, -84, 15, 44], [-4, -86, 10, 24], [12, -87, 14, 36], [26, -84, 10, 20], [40, -76, 15, 40], [53, -66, 11, 24]].map(([x, y, b, l]) => zapfen(x, y, b, l)).join('')} f={FELS_HELL.schatten} />
      <Fl d={[[-44, -68, 6, 24], [-18, -86, 7, 36], [14.500, -88, 6, 28], [42.500, -78, 7, 32]].map(([x, y, b, l]) => zapfen(x, y, b, l)).join('')} f={FELS_HELL.licht} />
      <Felsblock x={-62} y={-54} b={62} h={48} saat={19} s={FELS_HELL} moos={0.6} /><Felsblock x={70} y={-52} b={62} h={48} saat={23} s={FELS_HELL} moos={0.55} /><Felsblock x={4} y={-80} b={112} h={34} saat={15} s={FELS_HELL} moos={0.8} />
      <Felsblock x={-74} y={5} b={54} h={72} saat={27} s={FELS_HELL} moos={0.5} /><Felsblock x={84} y={5} b={56} h={70} saat={31} s={FELS_HELL} moos={0.6} />
      <Felsblock x={-108} y={6} b={56} h={46} saat={35} s={FELS_HELL} moos={0.75} /><Felsblock x={118} y={6} b={54} h={40} saat={39} s={FELS_HELL} moos={0.7} />
      <Fl d={[[-49, 5, 9, -20], [-42, 6, 7, -11], [55, 5, 10, -24], [47, 6, 7, -12]].map(([x, y, b, l]) => zapfen(x, y, b, l)).join('')} f={FELS_HELL.grund} />
      <Felsblock x={-134} y={8} b={26} h={15} saat={41} s={FELS_TROCKEN} moos={0.8} /><Felsblock x={142} y={9} b={22} h={12} saat={43} s={FELS_TROCKEN} moos={0.7} />
      <Farn x={-60} y={-62} g={1.1} saat={3} v={-0.4} /><Farn x={64} y={-64} g={1.1} saat={5} v={0.5} /><Farn x={-104} y={-38} g={1} saat={8} /><Farn x={112} y={-32} g={0.9} saat={2} v={0.4} /><Farn x={36} y={-104} g={0.9} saat={6} v={0.4} />
      <g transform="translate(-124 7)"><Busch b={34} h={17} saat={4} s={LAUB_WARM} /></g><g transform="translate(130 7)"><Busch b={36} h={18} saat={6} bluete={P.rot.licht} s={LAUB_KUEHL} /></g>
      {/* Fledermäuse: ein lockerer Schwarm, der aus der Höhle zieht */}
      {[[-116, -140, 0.9], [-128, -154, 0.7], [-100, -156, 0.6], [124, -146, 0.8], [136, -158, 0.6]].map(([x, y, g]) => <path key={x} transform={`translate(${x} ${y}) scale(${g})`} d="M0 -2l1.600 -2l1 2.400q5 -5 12 -2q-4 1 -4 5q-3 -2 -5 1q-3 -2 -5.600 3q-2.600 -5 -5.600 -3q-2 -3 -5 -1q0 -4 -4 -5q7 -3 12 2l1 -2.400z" fill={N.dunkel} />)}
      <g transform="translate(-92 10)"><Fl d={re(-18, -28, 2.600, 28) + re(15, -28, 2.600, 28)} f={HOLZ.schatten} /><Band x={0} y={-36} t="CAVE PARK" g={7.400} s={stufen(P.gruen.schatten)} /></g>
      <Mensch x={104} y={12} hemd={P.rot.licht} hose={P.petrol.schatten} haar="hut" saat={5} spiegel /><Mensch x={117} y={12} hemd={P.blau.licht} hose={P.holz.schatten} haar="zopf" last="tasche" saat={6} spiegel />
    </g>
  )
}

/* ---------------- Barotac Nuevo: steigendes Bronzepferd vor der Tribüne ---------------- */
/** Zuschauer als Flächen nach Farben gesammelt: Köpfe, Haare, Oberkörper, gehobene Arme */
function Raenge({ x0, b, reihen, saat }: { x0: number; b: number; reihen: number; saat: number }) {
  const farben = [P.rot.licht, P.ocker.licht, P.petrol.licht, N.weiss, P.blau.licht, P.gruen.licht]
  const leute = reihe(reihen, (r) => reihe(Math.floor(b / 9.4), (i) => ({ x: x0 + 5 + i * 9.4 + (zufall(saat + i * 3 + r * 17) - 0.5) * 2.4, y: -15 - r * 11.500, q: zufall(saat * 2 + i * 7 + r * 13), k: Math.floor(zufall(saat + i * 5 + r * 11) * 6), i })))
  const da = leute.flat().filter((p) => p.q < 0.82 && Math.abs(((p.i + 1) % 8) - 4) > 0)
  const kopf = (l: typeof da) => l.map((p) => `M${z(p.x - 2.100)} ${z(p.y - 7.600)}a2.100 2.300 0 1 0 4.200 0a2.100 2.300 0 1 0 -4.200 0z`).join('')
  return (
    <g>
      {reihe(reihen, (r) => <g key={r}><Fl d={re(x0, -13 - r * 11.500, b, 8)} f={r % 2 ? BETON.licht : BETON.grund} /><Fl d={re(x0, -13 - r * 11.500, b, 1.300)} f={BETON.kante} /><Fl d={re(x0, -5.800 - r * 11.500, b, 1)} f={BETON.tief} /></g>)}
      <Fl d={reihe(Math.floor(b / 75), (i) => reihe(reihen, (r) => re(x0 + 33 + i * 75.2, -10 - r * 11.500, 8, 2.600)).join('')).join('')} f={BETON.schatten} />
      {farben.map((f, k) => <Fl key={f} d={da.filter((p) => p.k === k).map((p) => `M${z(p.x - 3.400)} ${z(p.y + 2)}v-4q0 -3.200 2.600 -3.400h1.600q2.600 0.200 2.600 3.400v4z`).join('')} f={f} />)}
      <Fl d={da.map((p) => `M${z(p.x - 3.400)} ${z(p.y + 2)}v-4q0 -3.200 2.600 -3.400q-1.200 2 -1 7.400z`).join('')} f={N.dunkel} o={0.18} />
      <Fl d={kopf(da.filter((p) => p.i % 2))} f={HAUT[0]} /><Fl d={kopf(da.filter((p) => !(p.i % 2)))} f={HAUT[1]} />
      <Fl d={da.map((p) => (p.q < 0.2 ? '' : `M${z(p.x - 2.400)} ${z(p.y - 7.400)}q-0.200 -3 2.400 -3.100t2.400 3.100q-1 -1.500 -2.400 -1.400t-2.400 1.400z` + (p.q > 0.6 ? `M${z(p.x - 2.500)} ${z(p.y - 7.800)}l0.200 4.200l1.100 -0.400v-3.400z` : ''))).join('')} f={HOLZ.dunkel} />
      <Fl d={da.filter((p) => p.q < 0.2).map((p) => `M${z(p.x - 3.700)} ${z(p.y - 8.300)}h7.400l-1.900 -1.100q-0.300 -1.700 -1.800 -1.700t-1.800 1.700z`).join('')} f={P.ocker.licht} />
      <Li d={da.filter((p) => p.q > 0.3 && p.q < 0.44).map((p) => `M${z(p.x - 3)} ${z(p.y - 3)}l-1.300 -5.500M${z(p.x + 3)} ${z(p.y - 3)}l1.300 -5.500`).join('')} f={HAUT[0]} b={1.200} rund />
      {/* kleine Fähnchen */}
      {[P.rot.grund, P.ocker.licht].map((f, k) => <Fl key={f} d={da.filter((p) => p.q > 0.5 && p.q < 0.57 && p.i % 2 === k).map((p) => `M${z(p.x + 3)} ${z(p.y - 2)}v-10h0.800v1l5 1.400l-5 1.800v5.800z`).join('')} f={f} />)}
    </g>
  )
}
/** Steigendes Pferd aus Bronze; Hinterhufe auf y = 0 */
function Bronzepferd() {
  const b = stufen(mische(P.holz.grund, P.ocker.schatten, 0.5))
  const glanz = mische(b.kante, P.ocker.licht, 0.5)
  const gruenspan = mische(P.petrol.licht, b.grund, 0.35)
  const hinten = 'M-27 -43C-30 -33 -27 -25 -23.500 -19C-23 -16 -23 -13.500 -21.500 -11.500L-18.500 -4L-20 0H-9.500L-10.500 -3L-14 -4.800L-14.600 -11C-10.500 -16 -3 -19.500 2.500 -27C6.500 -34 3 -43 -5 -47z'
  return (
    <g>
      {/* abgewandte Beine */}
      <g transform="translate(9 0) scale(0.88 0.96)"><Fl d={hinten} f={b.tief} /><Fl d="M-4 -47C3 -43 6.500 -34 2.500 -27C-3 -19.500 -10.500 -16 -14.600 -11L-14 -4.800l-2 -0.400l-0.600 -6.300C-12 -17 -5 -21 -1.500 -28C1 -34 -1 -42 -7 -46z" f={b.schatten} /></g>
      <Fl d="M20 -78C29 -80 37 -82 45 -85C49.500 -86 51 -82 49.800 -79.500L50.400 -69.500L53 -65.500L46.500 -63L45.800 -68.500L45 -77C38 -75 32 -69 25 -66z" f={b.schatten} /><Fl d="M50.400 -69.500L53 -65.500L46.500 -63L45.800 -68.500z" f={b.dunkel} />
      {/* Schweif */}
      <Fl d="M-24 -48C-37 -56 -47 -44 -43 -28C-41 -18 -45 -11 -52 -8C-41 -5 -33 -12 -33 -23C-33 -32 -31 -39 -24 -41z" f={b.schatten} /><Li d="M-27 -46C-38 -49 -42 -38 -39 -26C-37 -18 -40 -11 -46 -8.500M-26 -43C-35 -44 -37 -34 -35.500 -25C-35 -18 -37 -12 -41 -9" f={b.kante} b={1} />
      {/* Rumpf und Hals */}
      <Fl d="M-27 -41C-29 -54 -18 -61 -6 -63C2 -64.500 5.500 -70 8 -78C11 -91 19 -102 30 -104L36 -97C33 -91 31.500 -85 31.500 -79C33.500 -71 31 -62 24 -57C15 -51 8 -45 4 -37C0 -28 -11 -25 -18 -28C-24 -30.500 -26.500 -35 -27 -41z" f={b.grund} />
      <Fl d="M-27 -41C-29 -54 -18 -61 -6 -63C2 -64.500 5.500 -70 8 -78C10 -87 14 -95 20.500 -100C16 -90 15 -81 13 -74C10 -64 4 -59 -5 -56C-15 -53 -19 -46 -18 -36C-17 -30 -12 -27 -7 -27C-11 -26 -15 -27 -18 -28C-24 -30.500 -26.500 -35 -27 -41z" f={b.schatten} />
      <Fl d="M30 -91C28 -84 28 -78 29 -73C29.500 -66 26 -60 19 -56C13 -52 8 -46 5.500 -40C8 -45.500 15 -51 24 -57C31 -62 33.500 -71 31.500 -79C31.500 -85 33 -91 36 -97z" f={b.licht} />
      <Fl d="M16 -80C20 -76 23 -70 22 -63C20 -67 16 -71 11 -72zM-6 -55C0 -56 6 -54 9 -50C4 -51 -2 -50 -7 -47z" f={b.licht} o={0.75} /><Li d="M15 -84C21 -80 25 -73 24.500 -65M9 -61C12 -57 13 -53 11 -49M4 -59C7 -55 7.500 -51 6 -47M-1 -57C1.500 -53 2 -49 1 -45" f={b.tief} b={0.9} o={0.7} />
      {/* Vorderbein, dem Betrachter zu */}
      <Fl d="M15 -71C22 -73 28 -71 34 -70.500L45 -69.500C48.800 -69 49 -65.500 47 -63L43.500 -53L45.500 -48.500L38.500 -46.500L38.300 -52L40.500 -62C34 -60.500 28 -56 21 -55C15 -56 12 -65 15 -71z" f={b.grund} /><Fl d="M15 -71C22 -73 28 -71 34 -70.500L45 -69.500C47 -69 48 -68 48 -66.500C40 -68.500 32 -68 27 -66C22 -65 18 -67 15 -71z" f={b.licht} /><Fl d="M21 -55C28 -56 34 -60.500 40.500 -62L39.500 -57.500L40.500 -64C33 -63.500 27 -60 18.500 -58z" f={b.schatten} /><Fl d="M43.500 -53L45.500 -48.500L38.500 -46.500L38.300 -52z" f={b.tief} />
      {/* Hinterbein, dem Betrachter zu: kräftiger Schenkel, Sprunggelenk, Huf */}
      <Fl d={hinten} f={b.grund} /><Fl d="M-27 -43C-30 -33 -27 -25 -23.500 -19C-23 -16 -23 -13.500 -21.500 -11.500L-18.500 -4L-20 0h3L-16.500 -4L-18.500 -12C-19 -17 -22 -25 -21 -33C-20.500 -38 -18 -42 -14 -44z" f={b.schatten} /><Fl d="M-8 -44C0 -42 3.500 -35 0 -28.500C-4 -22 -10 -19 -13.500 -14.500L-14.600 -11C-10.500 -16 -3 -19.500 2.500 -27C6.500 -34 3 -43 -5 -47z" f={b.licht} /><Fl d="M-18.500 -4L-20 0H-9.500L-10.500 -3L-14 -4.800z" f={b.tief} /><Li d="M-12 -40C-7 -37 -5 -32 -7 -27M-20 -15.500L-14.500 -13" f={b.tief} b={0.9} o={0.75} />
      {/* Kopf */}
      <Fl d="M29 -103L30 -112L34.500 -104.500zM33 -103.500L36 -111L38 -102.500z" f={b.schatten} /><Fl d="M28 -103C33 -106.500 39 -104 41.500 -99L51.500 -85.500C54 -82 53 -78 49.500 -77.500L46 -78.500C43 -80 41 -83 38.500 -85.500C33 -86 28 -90.500 28 -96z" f={b.grund} /><Fl d="M35 -105C38 -104.500 40.500 -102 41.500 -99L51.500 -85.500C53 -83.500 53.300 -81.500 52.500 -80C49 -84 44 -90 40 -95C38 -98 36.500 -101 35 -105z" f={b.licht} /><Fl d="M28 -96C28 -90.500 33 -86 38.500 -85.500C41 -83 43 -80 46 -78.500l0.500 -1.600C42 -84 40 -87.500 37 -89C33 -89.500 30 -92 28 -96z" f={b.schatten} />
      <Fl d="M36.500 -97.500q2.200 -1.800 4 0.300q-2 1.600 -4 -0.300z" f={b.dunkel} /><Fl d="M49.600 -82.400q1.500 0 1.200 1.700q-1.400 0.200 -1.200 -1.700z" f={b.dunkel} /><Li d="M46 -80.500l4 0.700M34 -100l6 3.500M42 -90.500l-4 4" f={b.tief} b={0.8} />
      {/* Mähne im Wind */}
      <Fl d="M33 -106C21 -109 11 -101 6 -90C2 -84 -5 -83 -11 -86C-8 -79 -2 -76 4 -77C1 -72 -4 -70 -9 -71C-4 -65 5 -65 10 -71C13 -82 20 -93 31 -99z" f={b.tief} /><Li d="M30 -104C20 -104 13 -96 9 -87C6 -82 1 -80 -5 -81.500M29 -102C21 -100 15 -92 12 -83C9 -76 5 -72 -2 -70M31 -100.500C24 -98 18 -90 14.500 -80" f={b.kante} b={1} />
      {/* blankes Metall an Kanten, Grünspan in den Mulden, Gussnähte */}
      <Li d="M-19 -59C-14 -62 -9 -63 -5 -63.500M41.600 -98.500L50.500 -86.500M32 -80C33 -74 32.500 -68 30 -63.500M36 -71L45 -70" f={glanz} b={1.100} rund />
      <Fl d="M-12 -30q4 1 6 -1q-1 5 -5 4.500zM12 -62q3 2 3 6q-3 -1 -3 -6zM-20 -51q3 -4 7 -4.500q-3 2 -4.500 6zM30 -93q-2 4 -1.500 8q-2 -4 1.500 -8zM-19 -8l3 -0.500l0.500 3.500z" f={gruenspan} o={0.8} /><Li d="M-8 -62.500l1.500 7M22 -99l5 7" f={b.tief} b={0.6} />
    </g>
  )
}
export function BarotacPferd() {
  const b = stufen(mische(P.holz.grund, P.ocker.schatten, 0.4))
  const stein = stufen(mische(P.creme.grund, P.creme.schatten, 0.35))
  return (
    <g>
      <Boden l={-134} r={136} />
      {/* Flutlicht */}
      <Li d="M-124 0v-124M130 0v-124" f={EISEN.licht} b={3} /><Li d="M-124.800 0v-124M129.200 0v-124" f={EISEN.schatten} b={1} />{[-124, 130].map((x) => <g key={x}><Fl d={re(x - 13, -136, 26, 13)} f={EISEN.grund} /><Fl d={re(x - 13, -136, 26, 1.400)} f={EISEN.licht} /><Fl d={reihe(6, (i) => `M${x - 8 + (i % 3) * 8} ${-132 + Math.floor(i / 3) * 6}a2.200 2.200 0 1 0 0.1 0z`).join('')} f={LAMPE} /></g>)}
      {/* überdachte Tribüne: Stufen, Zuschauer, Stützen, Blechdach mit Unterseite */}
      <Fl d={re(-114, -66, 230, 62)} f={mische(BETON.tief, P.petrol.schatten, 0.3)} /><NurTag><Raenge x0={-112} b={226} reihen={4} saat={5} /></NurTag>
      <Fl d={re(-114, -66, 230, 9)} f={N.dunkel} o={0.3} /><Fl d={reihe(6, (i) => re(-114 + i * 45.400, -64, 3.200, 62)).join('')} f={W.schatten} /><Fl d={reihe(6, (i) => re(-112 + i * 45.400, -64, 1.200, 62)).join('')} f={W.kante} />
      <Fl d="M-122 -62h246l-12 -25h-222z" f={ROT.grund} /><Fl d="M-122 -62l12 -25h9l-10 25z" f={ROT.schatten} /><Fl d="M124 -62l-12 -25h-9l10 25z" f={ROT.licht} /><Fl d={reihe(24, (i) => { const x = -108 + i * 9.600; return `M${z(x)} -87h1l${z(x * 0.050)} 25h-1z` }).join('')} f={ROT.schatten} /><Fl d={re(-122, -64, 246, 3)} f={ROT.kante} /><Fl d={re(-122, -61, 246, 1.600)} f={ROT.tief} /><Band x={78} y={-80} t="FOOTBALL TOWN" g={6.6} s={W} f={ROT.schatten} />
      {/* Brüstung und Spielfeldrand */}
      <Fl d={re(-114, -9, 230, 8)} f={W.grund} /><Fl d={re(-114, -9, 230, 1.300)} f={W.kante} /><Fl d={reihe(8, (i) => re(-108 + i * 28.500, -6.800, 22, 4.600)).join('')} f={mische(P.petrol.grund, N.weiss, 0.25)} />
      <Fl d={`M-138 4L-128 -2H130L142 4z`} f={LAUB.licht} /><Fl d="M-138 4L-134 1.500H137L142 4z" f={LAUB.grund} /><Fl d={re(-132, 1, 268, 1)} f={N.weiss} />
      <Li d="M-128 2v-24h34v24M-128 -22l-6 6v18M96 2v-24h34v24M130 -22l6 6v18" f={N.weiss} b={2} /><Li d={reihe(6, (i) => `M${-124 + i * 5.600} -22v23M${100 + i * 5.600} -22v23`).join('') + 'M-128 -15h34M-128 -7h34M96 -15h34M96 -7h34'} f={N.weiss} b={0.500} o={0.700} />
      {/* gestufter Sockel aus Haustein mit Tafel und Kranz */}
      <Fl d="M-48 5h96l-3 -6h-90z" f={stein.schatten} /><Fl d={re(-45, -7, 90, 7)} f={stein.grund} /><Fl d={re(-45, -7, 90, 1.400)} f={stein.kante} /><Fl d={re(-38, -13, 76, 6)} f={stein.licht} /><Fl d={re(-38, -13, 76, 1.200)} f={stein.kante} />
      <Fl d={re(-30, -58, 60, 45)} f={stein.licht} /><Fl d={re(-30, -58, 8, 45)} f={stein.schatten} /><Fl d={re(24, -58, 6, 45)} f={stein.kante} /><Fl d={re(-30, -36, 60, 0.800) + re(-30, -24, 60, 0.800) + re(-6, -24, 0.800, 11) + re(12, -24, 0.800, 11) + re(-18, -36, 0.800, 12)} f={stein.schatten} /><Fl d={re(-36, -64, 72, 6.500)} f={stein.grund} /><Fl d={re(-36, -64, 72, 1.500)} f={stein.kante} /><Fl d={re(-30, -57.500, 60, 2)} f={stein.tief} o={0.5} />
      <Fl d={re(-15, -51, 30, 21)} f={b.schatten} /><Fl d={re(-13.500, -49.500, 27, 18)} f={b.grund} /><Li d="M-9 -45h18M-9 -41h18M-9 -37h12" f={b.kante} b={1.100} /><Fl d="M-15 -51h30v1h-30z" f={b.kante} />
      <g transform="translate(-4 -64) scale(1.220)"><Fl d="M-32 0.500q30 -5 66 0v2h-66z" f={b.tief} /><Fl d="M-32 0.500q30 -5 66 0q-34 -1.800 -66 0z" f={b.kante} /><Bronzepferd /></g>
      {/* Spieler */}
      <NurNacht>{[-124, 130].map((x) => <Fl key={x} d={re(x - 11, -134.500, 22, 10)} f={LAMPE} />)}</NurNacht><NurTag><Mensch x={-88} y={8} hemd={P.rot.grund} hose={N.weiss} pose="geht" saat={3} /><circle cx="-76" cy="5" r="3" fill={N.weiss} /><Fl d="M-77.600 4h2.600v2h-2.600z" f={N.dunkel} /><Mensch x={-61} y={8} hemd={P.blau.licht} hose={N.weiss} pose="geht" haar="kappe" saat={5} spiegel /><Mensch x={72} y={8} hemd={P.rot.grund} hose={N.weiss} pose="winkt" saat={6} /></NurTag>
    </g>
  )
}

/* ---------------- Ajuy: Fischteiche mit Wächterhaus ---------------- */
/** Punkt auf der flachen Teichebene: u = seitlich am vorderen Rand, y = Tiefe (24 vorn … −34 hinten) */
const eben = (u: number, y: number): P2 => [u * (0.62 + ((y + 34) / 58) * 0.38) + 4, y]
/** Teich zwischen zwei Dämmen; Ränder unregelmäßig, Ecken rund */
function Teich({ u0, u1, y0, y1, saat }: { u0: number; u1: number; y0: number; y1: number; saat: number }) {
  const g = (y1 + 40) / 64
  const form = (d: number, dy: number) => {
    const n = Math.max(6, Math.round((u1 - u0) / 12))
    const w = (i: number, k: number) => (rausch(i * 7 + k * 31, 9, saat) - 0.5) * 4.4 * g
    const oben = reihe(n + 1, (i): P2 => { const [x, y] = eben(u0 + ((u1 - u0) * i) / n, y0); return [x + (i === 0 ? -d : i === n ? d : 0), y - d * 0.5 + w(i, 1) * 0.5 + dy] })
    const unten = reihe(n + 1, (i): P2 => { const [x, y] = eben(u0 + ((u1 - u0) * i) / n, y1); return [x + (i === 0 ? -d : i === n ? d : 0), y + d * 0.6 + w(i, 2) * 0.6 + dy] })
    return rund([...oben, ...unten.reverse()])
  }
  const h = y1 - y0
  const xs = (t: number, y: number) => eben(u0 + (u1 - u0) * t, y)[0]
  return (
    <g>
      <Fl d={form(3.400 * g, 1.800 * g)} f={ERDE.schatten} /><Fl d={form(3 * g, 0)} f={mische(ERDE.licht, GRAS.licht, 0.45)} /><Fl d={form(0.6 * g, 0.300)} f={TEICH.tief} /><Fl d={form(-0.4 * g, 1.300 * g)} f={TEICH.grund} />
      <Fl d={reihe(4, (i) => { const y = y0 + h * (0.24 + i * 0.18); const a = xs(0.1 + zufall(saat + i) * 0.3, y); const w = (xs(0.9, y) - a) * (0.4 + zufall(saat + i * 3) * 0.5); return `M${z(a)} ${z(y)}q${z(w * 0.5)} ${z(-1.600 * g)} ${z(w)} 0q${z(-w * 0.5)} ${z(1.800 * g)} ${z(-w)} 0z` }).join('')} f={TEICH.licht} />
      <Fl d={reihe(7, (i) => { const y = y0 + h * (0.22 + zufall(saat + i * 5) * 0.6); const a = xs(0.08 + zufall(saat + i * 7) * 0.74, y); const w = (5 + zufall(i + saat) * 9) * g; return `M${z(a)} ${z(y)}q${z(w / 2)} ${z(-0.900 * g)} ${z(w)} 0q${z(-w / 2)} ${z(0.700 * g)} ${z(-w)} 0z` }).join('')} f={TEICH.kante} />
      <Fl d={reihe(Math.round((u1 - u0) / 9), (i) => { if (zufall(saat + i * 2.3) < 0.4) return ''; const [x, y] = eben(u0 + i * 9, y1); return graeser(x, x + 5 * g, y + 2.400 * g, 6 * g, i + saat, 0.9) }).join('')} f={GRAS.schatten} /><Fl d={reihe(Math.round((u1 - u0) / 12), (i) => { if (zufall(saat + i * 3.7) < 0.5) return ''; const [x, y] = eben(u0 + i * 12, y0); return graeser(x, x + 4 * g, y - 0.500, 4.500 * g, i + saat, 0.9) }).join('')} f={GRAS.licht} />
    </g>
  )
}
/** Schaufelrad, das Luft ins Teichwasser schlägt */
const Schaufelrad = ({ x, y, g }: { x: number; y: number; g: number }) => (
  <g transform={`translate(${x} ${y}) scale(${g})`}>
    <Fl d="M-13 2.500q13 -4 26 0q-13 3.500 -26 0z" f={N.weiss} /><Fl d="M-11 -1h22v3h-22z" f={P.blau.schatten} /><Fl d="M-11 -1h22v1h-22z" f={P.blau.licht} />
    {[-7, 7].map((a) => <g key={a}><circle cx={a} cy="-3" r="4.600" fill="none" stroke={P.ocker.grund} strokeWidth="1.300" /><Li d={`M${a} -8v10M${a - 5} -3h10M${a - 3.500} -6.500l7 7M${a + 3.500} -6.500l-7 7`} f={P.ocker.licht} b={1} /></g>)}
    <Fl d={re(-3, -6, 6, 5)} f={EISEN.schatten} /><Fl d={re(-3, -6, 6, 1.200)} f={EISEN.licht} /><Fl d="M-14 0q-2 -5 1 -8q1 4 2 8zM14 0q2 -6 -1 -9q-1 4 -2 9zM-17 1q-2 -2 -1 -4q1 2 3 4z" f={N.weiss} />
  </g>
)
export function AjuyTeiche() {
  return (
    <g>
      {/* hinten: Nipapalmen und Gebüsch in lockeren Gruppen, davor die flache Ebene bis zur Straße */}
      {[[-150, -22, 98, -12, 4], [-104, -32, 78, 7, 9], [92, -32, 86, -6, 3], [140, -24, 112, 10, 6]].map(([x, y, h, n, s]) => <g key={x} transform={`translate(${x} ${y})`}><Palme h={h} neig={n} saat={s} /></g>)}
      <Fl d={`M-176 6Q-168 -20 -146 -28Q-120 -38 -84 -37Q-40 -42 4 -39Q56 -43 96 -38Q132 -37 152 -26Q174 -16 184 6z`} f={GRAS.schatten} /><Fl d="M-172 12Q-150 -28 -92 -33Q-30 -38 30 -36Q110 -38 146 -24Q172 -12 182 12Q180 30 150 32H-140Q-170 32 -172 12z" f={GRAS.grund} />
      {[[-128, -27, 40, 19, 3], [-98, -31, 26, 12, 7], [-52, -34, 34, 14, 2], [40, -35, 28, 12, 8], [66, -34, 44, 18, 5], [118, -30, 30, 14, 9], [150, -21, 38, 19, 4]].map(([x, y, b, h, s], i) => <g key={x} transform={`translate(${x} ${y})`}><Busch b={b} h={h} saat={s} s={[LAUB_KUEHL, LAUB, LAUB_WARM][i % 3]} /></g>)}
      <Fl d={reihe(26, (i) => { const x = -140 + i * 11.400; return zufall(i * 3.1) < 0.3 ? '' : graeser(x, x + 7, -30 + Math.abs(x) * 0.030, 7, i, 0.8) }).join('')} f={GRAS.licht} />
      {/* fünf Reihen Tiefe: hinten schmal, vorn breit; Mitte bleibt als Damm frei */}
      <Teich u0={-168} u1={-22} y0={-30} y1={-23} saat={3} /><Teich u0={30} u1={176} y0={-30} y1={-23} saat={8} />
      <Teich u0={-176} u1={-92} y0={-18} y1={-7} saat={5} /><Teich u0={-82} u1={-34} y0={-18} y1={-7} saat={12} /><Teich u0={40} u1={112} y0={-18} y1={-7} saat={9} /><Teich u0={122} u1={174} y0={-18} y1={-7} saat={14} />
      <Teich u0={-164} u1={-34} y0={0} y1={21} saat={6} /><Teich u0={36} u1={166} y0={0} y1={21} saat={11} />
      {/* Damm in der Mitte, vorn der Weg zur Straße, hinten verbreitert als Hof unter dem Haus */}
      <Fl d="M-54 -11Q-44 -23 2 -24T62 -11Q56 -2 30 0H-24Q-48 -1 -54 -11z" f={mische(ERDE.schatten, GRAS.schatten, 0.35)} /><Fl d="M-51 -12.500Q-42 -22 2 -23T59 -12.500Q52 -5 28 -3.500H-22Q-46 -4 -51 -12.500z" f={mische(ERDE.grund, GRAS.grund, 0.3)} /><Fl d="M-38 -13Q-26 -19 4 -19.500T46 -13Q34 -8 6 -7.500T-38 -13z" f={ERDE.licht} />
      <Trampelpfad p={[[-34, -10, 9], [-6, 0, 11], [6, 16, 14], [8, 43, 20]]} saat={4} /><Fl d={graeser(-56, -40, -6, 7, 4, 0.8) + graeser(44, 62, -5, 8, 7, 0.8) + graeser(20, 30, 12, 7, 5, 0.8) + graeser(-22, -12, 18, 7, 9, 0.8)} f={GRAS.licht} />
      {/* Wächterhaus auf hohen Pfählen */}
      <Li d="M-32 -8L-25 -74M38 -8L30 -74" f={HOLZ.grund} b={4.200} /><Li d="M-14 -17v-56M20 -17v-56" f={HOLZ.schatten} b={3.600} /><Li d="M-30 -20L32 -62M36 -20L-28 -62" f={HOLZ.schatten} b={2} /><Li d="M-30.500 -8L-23.500 -74M39.500 -8L31.500 -74" f={HOLZ.kante} b={1} />
      <Fl d="M-37 -5.500h9v-4h-9zM33.500 -5.500h9v-4h-9z" f={BETON.licht} /><g data-frei="" transform="translate(3 -68) scale(1.420)"><Kubo b={56} pfahl={5} wand={22} dach={32} first={10} veranda="rechts" blumen={P.rot.licht} saat={7} /></g><NurNacht><Fl d="M-34 -58h5v6.500h-5zM33 -66h5v6.500h-5z" f={LAMPE} /></NurNacht><Li d="M-53 -7L-32 -70M-46 -7L-25 -70" f={BAMBUS.licht} b={1.800} /><Li d={reihe(10, (i) => `M${z(-51.500 + i * 2.050)} ${-12 - i * 6.100}h7`).join('')} f={BAMBUS.kante} b={1.600} />
      {/* unter dem Haus: Futtersäcke, Reusen, Netz an der Strebe */}
      <g transform="translate(6 -9)"><Fl d="M-9 0q-2 -7 1 -9h8q3 2 1 9z" f={P.creme.grund} /><Fl d="M-9 0q-2 -7 1 -9h2q-2 4 -0.500 9z" f={P.creme.schatten} /><Fl d="M3 0q-2 -6 1 -8h8q3 2 1 8z" f={P.creme.licht} /><Fl d="M4.500 -4.500h7v1.300h-7z" f={P.blau.grund} /></g>
      <Li d="M60 -150v141" f={EISEN.grund} b={1.600} /><path className="weht-fahne" d="M60.600 -150q7 2 14 0v9q-7 2 -14 0z" fill={P.rot.grund} />
      {/* Schleuse im Damm links, Schaufelräder rechts */}
      <g transform="translate(-88 1)"><Fl d={re(-10, -14, 4, 19) + re(6, -14, 4, 19)} f={BETON.licht} /><Fl d={re(-10, -14, 1.300, 19) + re(6, -14, 1.300, 19)} f={BETON.schatten} /><Fl d={re(-6, -10, 12, 12)} f={HOLZ.grund} /><Fl d={re(-6, -6, 12, 0.900) + re(-6, -2, 12, 0.900)} f={HOLZ.schatten} /><Fl d={re(-12, -16, 24, 2.600)} f={BETON.kante} /><Li d="M0 -16v-7M-4 -23h8" f={EISEN.licht} b={1.600} /><Fl d="M-7 4q7 -3 14 0q1 4 -7 4.600q-8 -0.600 -7 -4.600z" f={N.weiss} o={0.85} /></g>
      <Schaufelrad x={112} y={-12} g={0.7} /><Schaufelrad x={76} y={-13} g={0.62} />
      {/* Fischer im Boot auf dem vorderen Teich, Wurfnetz vom Damm aus */}
      <g transform="translate(128 12)"><Fl d="M-27 1.500q27 -5 56 0q-28 4.500 -56 0z" f={TEICH.tief} o={0.7} /><NurTag><Mensch x={6} y={-1} g={0.9} hemd={P.petrol.licht} hose={P.holz.schatten} pose="sitzt" haar="hut" saat={5} /><Li d="M12 -13L-6 5" f={BAMBUS.grund} b={1.300} /></NurTag><Fl d="M-27 -7q13 4.500 27 4.500t28 -4.500q-3 9 -11 9h-33q-8 0 -11 -9z" f={P.ocker.grund} /><Fl d="M-27 -7q13 4.500 27 4.500t28 -4.500l-0.700 2q-13 4.300 -27.300 4.300t-26 -4.300z" f={P.ocker.licht} /><Fl d="M-14 1.500q-1.500 0 -3 -1h34l-3 1z" f={P.ocker.schatten} /><NurNacht><Fl d="M-20 -13h5v7h-5z" f={LAMPE} /></NurNacht><Fl d="M-25 2.300q8 -1.500 14 0q12 1.400 24 0q8 -1.300 13 0q-8 1.700 -13 1.400t-38 -1.400z" f={N.weiss} o={0.8} /></g>
      <NurTag><Mensch x={-112} y={-3} hemd={P.rot.licht} hose={P.blau.schatten} haar="hut" pose="winkt" saat={3} spiegel /><g transform="translate(-140 -14)"><Li d="M23 -7Q14 -14 8 -9" f={N.weiss} b={0.7} /><Li d="M8 -9Q-6 -13 -17 -3Q-10 6 2 6T17 -1Q14 -7 8 -9M8 -9Q-2 -6 -12 3M8 -9Q2 -2 -4 6M8 -9Q7 0 5 6M8 -9Q12 -4 13 3M-6 -9.500Q0 -3 15 -5M-13 -6Q-2 2 16.500 0" f={N.weiss} b={0.7} /></g></NurTag>
      {/* springender Fisch mit Ringen */}
      <g transform="translate(-58 9)"><Fl d="M-9 3q9 -3 18 0q-9 3 -18 0z" f={TEICH.kante} /><Fl d="M-6 3q6 -1.800 12 0q-6 1.800 -12 0z" f={TEICH.grund} /><g transform="translate(0 -5) rotate(-38) scale(0.7)"><Fl d="M-6 0q6 -4.500 13 0q-7 4 -13 0l-4 -3v6z" f={mische(P.petrol.schatten, N.glasS, 0.4)} /><Fl d="M-5 0.500q6 1 12 -0.500q-6 4 -12 0.500z" f={N.weiss} /><circle cx="4.500" cy="-0.800" r="0.700" fill={N.dunkel} /></g></g>
      <g transform="translate(-74 -19)"><Reiher g={0.7} /></g><g transform="translate(150 -1)"><Reiher spiegel /></g><g transform="translate(-22 -22)"><Reiher g={0.7} spiegel /></g>
      <g transform="translate(-160 10)"><Busch b={36} h={18} saat={12} s={LAUB_WARM} /></g><Fl d={graeser(-176, -146, 14, 10, 6, 0.8) + graeser(154, 184, 14, 11, 8, 0.8)} f={GRAS.licht} />
    </g>
  )
}

/* ---------------- Estancia: der Dachfisch ---------------- */
/** Makrele aus geschweißten Blechen auf einem Stahlgestell; Dachfirst bei y = 0 */
export function Dachfisch() {
  const f = stufen(mische(P.petrol.grund, P.blau.licht, 0.45))
  const bauch = stufen(mische(P.creme.grund, N.glasS, 0.3))
  const rost = mische(P.terra.schatten, P.holz.schatten, 0.5)
  const rumpf = 'M-68 3C-54 -13 -24 -24 8 -21.500C32 -19.500 50 -9 60 -3L60 4C47 11 28 20 4 21C-26 22 -54 14 -68 3z'
  return (
    <g>
      {/* Gestell: Schwelle, Böcke, Streben, Seile */}
      <Fl d={re(-42, -4, 84, 5)} f={EISEN.schatten} /><Fl d={re(-42, -4, 84, 1.300)} f={EISEN.licht} /><Li d="M-30 -3L-23 -18M-16 -3L-23 -18M18 -3L25 -18M32 -3L25 -18" f={EISEN.grund} b={2.400} /><Li d="M-23 -4L25 -18M25 -4L-23 -18" f={EISEN.schatten} b={1.200} /><Fl d={re(-34, -1, 9, 4) + re(26, -1, 9, 4)} f={BETON.grund} /><Li d="M-50 -30L-74 18M52 -32L74 18" f={EISEN.grund} b={0.700} />
      <g transform="translate(0 -36) rotate(-3)">
        {/* Schwanz, Rückenflossen, Afterflosse: Bleche mit Strahlen */}
        <Fl d="M57 -3C65 -11 72 -23 84 -31C78 -17 74.500 -7 75.500 0C75 9 79 19 85 29C72 23 64 13 57 5z" f={f.schatten} /><Fl d="M57 -3C65 -11 72 -23 84 -31C76 -17 70 -5 62 0z" f={f.licht} /><Li d="M61 -3L79 -24M62 -1L75 -12M62 2L75 11M61 4L79 23" f={f.tief} b={0.8} />
        <Fl d="M-14 -21C-9 -29 1 -35 12 -36C10 -30 12 -25 19 -20z" f={f.schatten} /><Fl d="M-14 -21C-9 -29 1 -35 12 -36C4 -31 0 -26 -2 -21z" f={f.grund} /><Li d="M-6 -23L5 -33M1 -22L9 -33M8 -21L11 -30" f={f.tief} b={0.8} />
        <Fl d="M29 -17C33 -24 38 -28 44 -29C42 -23 43 -17 46 -11zM26 16C31 23 37 26 43 26C41 21 41 15 43 11z" f={f.schatten} /><Fl d="M49 -9l3 -4.500l2 6.500zM54 -6.500l3 -4l1.500 5.500zM49 9.500l3 4.500l2 -6.500z" f={f.schatten} />
        {/* Rumpf: Rücken, Flanke, Bauch */}
        <Fl d={rumpf} f={f.grund} /><Fl d="M-68 3C-54 -13 -24 -24 8 -21.500C32 -19.500 50 -9 60 -3L60 -0.500C46 -6 30 -10 8 -10.500C-20 -11 -48 -5 -68 3z" f={f.schatten} /><Fl d="M8 -21.500C32 -19.500 50 -9 60 -3C48 -7 30 -15 6 -17.500C-14 -19 -32 -16 -44 -11C-28 -19 -10 -23 8 -21.500z" f={f.licht} />
        <Fl d="M-68 3C-48 7 -26 9 0 8.500C26 8 46 5 60 2.500L60 4C47 11 28 20 4 21C-26 22 -54 14 -68 3z" f={bauch.licht} /><Fl d="M-60 8.500C-40 14 -16 16 6 15.500C26 15 42 10.500 54 7C42 13.500 24 20.300 4 21C-22 21.800 -46 15.500 -60 8.500z" f={bauch.schatten} />
        <Li d={reihe(12, (i) => { const x = -22 + i * 6; const o = -19.500 + Math.abs(x - 4) * 0.12 + Math.max(0, x - 14) * 0.16; return `M${z(x)} ${z(o)}q3 3 0 5.500t0.500 ${z(5 - i * 0.150)}` }).join('')} f={f.tief} b={1.900} />
        {/* Kopf: Kiemendeckel, Maul, Auge aus dunklem Glas im Metallring */}
        <Li d="M-34 -14.500C-28 -6 -28 7 -35 15.500M-39 -12.500C-34 -5 -34 5 -39.500 12" f={f.tief} b={1.200} /><Fl d="M-68 3L-52 5.500L-53.500 7L-65 5.200z" f={N.dunkel} /><circle cx="-49" cy="-3" r="4.300" fill={EISEN.licht} /><circle cx="-49" cy="-3" r="3.100" fill={N.dunkel} /><Fl d="M-49.500 -5l1.800 0.200l-0.400 1.100l-1.500 -0.300z" f={N.glas} />
        <Fl d="M-27 5C-17 4 -7 9 -3 17C-14 17 -23 13 -28 9z" f={f.schatten} /><Fl d="M-27 5C-17 4 -7 9 -3 17C-10 11 -18 8 -27 7.500z" f={f.licht} /><Li d="M-24 8L-9 15M-24 10L-15 14" f={f.tief} b={0.7} />
        {/* Blechstöße, Nieten, ausgeblichene Stellen, Rostläufer */}
        <Li d="M-8 -21v42M22 -19.500v37M44 -11.500v21" f={f.tief} b={0.7} o={0.7} /><Fl d={reihe(9, (i) => `M-9.700 ${z(-17 + i * 4.400)}a0.700 0.700 0 1 0 0.100 0zM20.300 ${z(-15.500 + i * 3.900)}a0.700 0.700 0 1 0 0.100 0z`).join('')} f={f.dunkel} />
        <Fl d="M12 -8l9 1l-2 4l-8 -1zM-22 -3l7 -1l1 4l-6 1z" f={mische(f.licht, P.creme.licht, 0.35)} o={0.8} /><Fl d="M-7 9l1.500 0.200l-0.600 8zM23 8l1.400 0l-0.300 6.500zM45 4l1.200 -0.200l-0.300 4.500zM-37 13l1.300 -1l0.200 5z" f={rost} />
        {/* Spannbänder über dem Gestell */}
        <Li d="M-25 -17.500C-21 -4 -21 10 -24.500 19.500M24 -19C27.500 -6 27.500 8 24.500 18" f={EISEN.schatten} b={2.200} /><Li d="M-24.300 -17.500C-20.300 -4 -20.300 10 -23.800 19.500M24.700 -19C28.200 -6 28.200 8 25.200 18" f={EISEN.licht} b={0.700} />
      </g>
      {[-52, 52].map((x) => <g key={x}><Fl d={re(x - 3, -4, 6, 4)} f={EISEN.dunkel} /><Fl d={re(x - 2.200, -5, 4.400, 1.400)} f={LAMPE} /></g>)}
    </g>
  )
}

/* ---------------- Carles: Felssockel des Leuchtturms ---------------- */
/** Kalkfelsen mit Grasdecke und eingehauener Treppe; oben stehen Haus und Turm auf y = −40 … −44 */
export function Leuchtturmfels() {
  const w = stufen(mische(P.creme.schatten, N.betonS, 0.4))
  return (
    <g>
      <Fl d="M-118 -34Q-96 -52 -40 -54T70 -54Q104 -52 122 -32L118 -18H-112z" f={GRAS.schatten} />
      <Felsblock x={-100} y={5} b={66} h={46} saat={5} s={FELS_HELL} moos={0.9} /><Felsblock x={106} y={5} b={62} h={44} saat={9} s={FELS_HELL} moos={0.9} />
      <Felsblock x={-54} y={6} b={80} h={52} saat={13} s={FELS_HELL} moos={0.85} /><Felsblock x={78} y={6} b={52} h={50} saat={17} s={FELS_HELL} moos={0.8} /><Felsblock x={6} y={6} b={66} h={53} saat={21} s={FELS_HELL} moos={0.85} />
      {/* Grasdecke: greift unregelmäßig über die Kante */}
      <Fl d={`M-122 -30Q-104 -45 -62 -48T10 -50T78 -48Q108 -46 124 -30` + reihe(25, (i) => { const x = 124 - (i + 1) * 9.840; return `Q${z(x + 4.900)} ${z(-22 - rausch(i * 9, 14, 6) * 12)} ${z(x)} ${z(-31 + (rausch(i * 9 + 4, 10, 3) - 0.5) * 6 - (1 - Math.abs(x) / 124) * 5)}` }).join('') + 'z'} f={GRAS.grund} />
      <Fl d={`M-104 -38Q-60 -47 10 -48.500T100 -40Q60 -43.500 0 -43T-104 -38z`} f={GRAS.licht} /><Fl d={graeser(-118, 122, -29, 7, 5, 0.35)} f={GRAS.schatten} /><Fl d={graeser(-112, 116, -33, 7, 9, 0.35)} f={GRAS.licht} />
      {/* Treppe: Einschnitt mit Schattenwange, breite Stufen, Handlauf */}
      <Fl d="M25 -43h20l25 49H40z" f={FELS_HELL.tief} />{reihe(10, (i) => { const y = -43 + i * 4.900; const x = 28 + i * 1.500; const b = 15 + i * 1.100; return <g key={i}><Fl d={re(x, y, b, 2.400)} f={w.kante} /><Fl d={re(x, y + 2.400, b, 2.500)} f={w.schatten} /></g> })}
      <Li d="M48 -58l25 52M48 -58v16M60.500 -32v15M73 -6v12" f={W.licht} b={1.500} />
      <Farn x={-26} y={-20} g={1} saat={3} v={-0.4} /><Farn x={92} y={-18} g={1} saat={7} v={0.4} /><Farn x={-88} y={-16} g={0.9} saat={5} />
      <g transform="translate(-122 7)"><Busch b={34} h={17} saat={4} s={LAUB_WARM} /></g><g transform="translate(126 7)"><Busch b={36} h={18} saat={6} s={LAUB_KUEHL} bluete={P.rot.licht} /></g><g transform="translate(-20 8)"><Busch b={26} h={12} saat={8} /></g>
      <Felsblock x={-74} y={10} b={20} h={11} saat={33} s={FELS_TROCKEN} moos={0.7} /><Felsblock x={96} y={10} b={18} h={9} saat={37} s={FELS_TROCKEN} moos={0.6} />
      <Trampelpfad p={[[56, 5, 22], [58, 16, 17], [60, 26, 18], [60, 43, 21]]} saat={6} />
    </g>
  )
}
