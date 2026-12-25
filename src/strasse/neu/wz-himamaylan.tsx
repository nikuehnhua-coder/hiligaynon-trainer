// Himamaylan: die „Kota“, Rest eines spanischen Forts am Wasser, im heutigen Zustand: niedrige, schräg geböschte Steinmauern mit
// ausgebrochener Krone, von Gras, Farnen und einem Balete-Baum überwachsen. Es gibt kein freies Foto; belegt sind Fort, Lage und
// Verfall, die genaue Form (Ecke, Torbogen, Einsturz rechts) ist frei gezeichnet (FRAGEN.md).
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { blattAuf, EISEN, Fl, HOLZ, LAMPE, Li, re, reihe, SCHEIN, Steine, stufen, z, zufall } from '../bauten/teile'
import { Boden } from './bauteile-wz'
import { Ziege } from './dorfleben'
import { Farn, Felsblock } from './fels'
import { Busch, graeser, GRAS, Krone, LAUB, LAUB_KUEHL, LAUB_WARM, Mensch, Palme, stamm } from './natur'
import { NurNacht, NurTag } from './spaet'
import { putzflecken, rundbogen, zungen } from './verwitterung'

const STEIN = stufen(mische(mische(N.betonS, P.ocker.schatten, 0.24), P.holz.licht, 0.12))
const ALGE = mische(N.asphaltS, P.gruen.schatten, 0.42)
const BALETE = stufen(mische(mische(N.betonS, P.holz.licht, 0.5), P.creme.schatten, 0.2))
type P2 = [number, number]
const an = (x: number, y: number, k: ReactNode, g = 1) => <g transform={`translate(${x} ${y})${g === 1 ? '' : ` scale(${g})`}`}>{k}</g>
const zug = (p: P2[]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${z(x)} ${z(y)}`).join('')

/** Mauerkrone der langen Seite und der hellen Seite rechts der Ecke */
const LINKS: P2[] = [[-136, -39], [-126, -42], [-122, -57], [-108, -60], [-104, -75], [-88, -78], [-82, -87], [-60, -89], [-54, -80], [-44, -81], [-40, -68], [-30, -70], [-26, -84], [-12, -89], [-6, -100], [18, -103], [40, -105]]
const RECHTS: P2[] = [[40, -105], [56, -101], [60, -93], [78, -91], [82, -80], [92, -78], [95, -59], [106, -56], [110, -39], [122, -35], [126, -21], [140, -17], [146, 0]]
const krone = (p: P2[], x: number) => { const i = Math.max(1, p.findIndex((q) => q[0] >= x)); const [a, b] = [p[i - 1], p[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / Math.max(0.1, b[0] - a[0]) }
/** Steinfelder unter der gebrochenen Krone, Streifen für Streifen */
const streifen = (p: P2[], b: number): [number, number, number, number][] => { const [l, r] = [p[0][0], p[p.length - 1][0]]; return reihe(Math.floor((r - l) / b), (i) => { const x = l + i * b; const o = Math.max(krone(p, x + 1), krone(p, x + b - 1)) + 2; return [x, o, b, Math.max(4, -o)] }) }

/** Balete auf der Mauerecke: Wurzeln fließen über den Stein bis zum Boden */
function Balete() {
  const wurzeln: [number, number, number, number, number][] = [[62, 47, 1, 2.600, 1], [66, 60, 3, 3.400, 2], [70, 75, 1, 3.200, 3], [74, 89, 0, 2.600, 4], [60, 31, -34, 2.200, 6], [76, 101, -12, 1.800, 7], [68, 67, -38, 2, 8]]
  const lauf = (x0: number, x1: number, y1: number, s: number): P2[] => reihe(8, (k) => { const t = k / 7; return [x0 + (x1 - x0) * (t < 0.3 ? t * 2.300 : 0.69 + (t - 0.3) * 0.443) + Math.sin(t * 8 + s) * 2.600 * t, -97 + (y1 + 97) * t] })
  return (
    <g>
      {([-1, 0, 1] as const).map((v) => <Fl key={v} d={wurzeln.map(([a, b, y, w, s]) => { const p = lauf(a, b, y, s); const br = (k: number) => w * (1 - k * (y < -8 ? 0.136 : 0.085)); return v < 0 ? zug([...p.map(([x, q], k): P2 => [x - br(k) - 1.400, q]), ...[...p].reverse().map(([x, q], k): P2 => [x - br(7 - k) * 0.2, q])]) + 'z' : v ? zug([...p.map(([x, q], k): P2 => [x + br(k) * 0.35, q]), ...[...p].reverse().map(([x, q], k): P2 => [x + br(7 - k), q])]) + 'z' : zug([...p.map(([x, q], k): P2 => [x - br(k), q]), ...[...p].reverse().map(([x, q], k): P2 => [x + br(7 - k), q])]) + 'z' }).join('')} f={v < 0 ? STEIN.dunkel : v ? BALETE.kante : BALETE.grund} o={v < 0 ? 0.55 : 1} />)}
      <g transform="translate(68 -92) scale(0.62) translate(-48 88)">
      <Krone saat={4} s={LAUB_KUEHL} lappen={7} ballen={[[6, -146, 34, 19], [50, -172, 42, 23], [96, -146, 34, 20], [54, -138, 40, 15]]} />
      <Fl d={stamm([[48, -84, 13], [49, -104, 9], [46, -122, 7]]) + stamm([[44, -112, 6], [26, -132, 4], [6, -146, 2]]) + stamm([[52, -112, 6], [72, -132, 4], [96, -146, 2]]) + stamm([[48, -116, 6], [52, -146, 4], [50, -170, 2]])} f={BALETE.grund} /><Fl d={stamm([[39, -84, 4], [42, -104, 2.600], [40, -118, 2]]) + stamm([[40, -112, 2.400], [23, -131, 1.600], [6, -144, 0.8]])} f={BALETE.schatten} /><Fl d={stamm([[57, -84, 3], [55.500, -104, 2], [55, -112, 1.600]]) + stamm([[56, -113, 2], [74, -132, 1.400], [96, -146, 0.8]])} f={BALETE.kante} />
      <Li d="M46 -86q3 -14 0 -30M51 -86q1 -14 0 -28" f={BALETE.tief} b={1} />
      <Li d="M14 -140q-2 14 0 30M22 -134q2 12 0 24M78 -134q3 16 0 34M88 -140q-2 14 1 28M96 -140q2 10 0 20" f={BALETE.schatten} b={0.9} />
      <Krone saat={12} s={LAUB} lappen={6} ballen={[[-8, -152, 24, 13], [28, -174, 27, 14], [70, -178, 27, 14], [106, -154, 24, 13], [52, -156, 20, 10]]} /><Krone saat={19} s={LAUB_WARM} lappen={5} ballen={[[8, -162, 15, 7], [50, -186, 17, 8], [90, -166, 15, 7]]} />
      </g>
    </g>
  )
}

export function HimamaylanKota() {
  return (
    <g>
      {/* ---- hinter der Mauer: Palmen und Buschwerk ---- */}
      {an(-114, -4, <Palme h={118} neig={-10} saat={3} />)}{an(-66, -4, <Palme h={138} neig={9} saat={8} />)}{an(132, -2, <Palme h={104} neig={12} saat={5} g={0.92} />)}
      {([[-92, -40, 62, 34, 4], [-34, -44, 50, 30, 7], [104, -22, 56, 30, 9]] as const).map(([x, y, b, h, s]) => <g key={x}>{an(x, y, <Busch b={b} h={h} saat={s} s={LAUB_KUEHL} />)}</g>)}
      <Boden l={-136} r={146} />
      {/* ---- lange Mauer, Schattenseite ---- */}
      <Fl d={`${zug(LINKS)}L44 2H-146z`} f={STEIN.schatten} /><Steine felder={streifen(LINKS, 22)} saat={11} s={{ ...STEIN, grund: STEIN.schatten }} bs={11} hs={6.500} dichte={0.75} fuge={0.8} />
      <Fl d={putzflecken(-122, -44, 154, 34, 9, 6)} f={STEIN.grund} o={0.6} />
      {/* Quader der Ecke, abwechselnd lang und kurz */}
      <Fl d={reihe(11, (i) => re(40 - (i % 2 ? 9 : 15), -101 + i * 9.200, i % 2 ? 9 : 15, 8)).join('')} f={STEIN.grund} /><Fl d={reihe(11, (i) => re(40 - (i % 2 ? 9 : 15), -101 + i * 9.200, i % 2 ? 9 : 15, 1.200)).join('')} f={STEIN.licht} />
      {/* ---- Mauer im Licht, bricht nach rechts ab ---- */}
      <Fl d={`${zug(RECHTS)}V2H40z`} f={STEIN.licht} /><Steine felder={streifen(RECHTS.slice(0, 12), 16.500)} saat={23} s={{ ...STEIN, grund: STEIN.licht }} bs={10} hs={6.500} dichte={0.7} fuge={0.8} />
      <Fl d={reihe(11, (i) => re(40, -101 + i * 9.200, i % 2 ? 13 : 8, 8)).join('')} f={STEIN.kante} /><Li d={`M40 -104V2`} f={STEIN.kante} b={1.100} />
      {/* herausgefallene Steine: dunkle Löcher */}
      <Fl d={([[-96, -40], [-74, -58], [-58, -26], [12, -62], [-112, -22], [28, -34]] as P2[]).map(([x, y]) => `M${x} ${y}l9 -1.500l3 4l-2 5l-9 0.500l-2.500 -4z`).join('')} f={STEIN.dunkel} /><Fl d={([[72, -56], [96, -30], [62, -28]] as P2[]).map(([x, y]) => `M${x} ${y}l8 -1l2 4l-2 4l-8 0.500z`).join('')} f={STEIN.tief} />
      {/* Regen, Algen, feuchter Fuß */}
      <Fl d={reihe(9, (i) => { const l = -130 + i * 18.500; return zungen(l, l + 17, krone(LINKS, l + 8) + 5, 26 + zufall(i) * 14, i * 5 + 2) }).join('')} f={ALGE} o={0.42} /><Fl d={reihe(4, (i) => { const l = 44 + i * 16; return zungen(l, l + 15, krone(RECHTS, l + 10) + 5, 24, i * 5 + 61) }).join('')} f={ALGE} o={0.3} />
      <Fl d={reihe(28, (i) => `M${z(-142 + i * 10)} 2q${2 + (i % 3)} ${-6 - ((i * 7) % 9)} 10 0z`).join('')} f={ALGE} o={0.42} />

      {/* ---- Torbogen: man sieht hindurch ins Grüne ---- */}
      <Fl d={rundbogen(-20, 1, 41, 53)} f={STEIN.grund} /><Li d={reihe(11, (k) => { const w = (k + 0.5) * 0.2856; return `M${z(-20 - Math.cos(w) * 14.500)} ${z(-31.500 - Math.sin(w) * 14.500)}L${z(-20 - Math.cos(w) * 20.300)} ${z(-31.500 - Math.sin(w) * 20.300)}` }).join('') + 'M-40 -22h6M-40 -11h6M-6 -26h6M-6 -14h6'} f={STEIN.dunkel} b={1} />
      <Fl d={rundbogen(-20, 1, 29, 47)} f={STEIN.dunkel} /><Fl d={rundbogen(-17, 1, 22, 42)} f={mische(P.gruen.licht, N.glas, 0.55)} />
      <Fl d="M-28 1v-16q5 -7 11 -3q7 -5 11 3v16z" f={LAUB_KUEHL.licht} /><Fl d="M-28 1v-9q7 -5 12 -1q5 -3 10 1v9z" f={LAUB.grund} /><Fl d="M-28 1l6 -5h11l5 5z" f={GRAS.licht} />
      {/* ---- Bewuchs auf der Krone ---- */}
      <Fl d={reihe(16, (i) => { const x = -134 + i * 10.600; return graeser(x, x + 11, krone(LINKS, x + 5) + 1.500, 7 + zufall(i) * 6, i * 3 + 2, 0.9) }).join('')} f={GRAS.schatten} /><Fl d={reihe(9, (i) => { const x = 58 + i * 9; return graeser(x, x + 8, krone(RECHTS, x + 4) + 1.500, 7, i * 3 + 5, 0.8) }).join('')} f={GRAS.licht} />
      {([[-116, 28, 13, 3, LAUB, undefined], [-70, 36, 17, 5, LAUB_WARM, P.ocker.licht], [-34, 20, 11, 8, LAUB, undefined], [106, 24, 13, 6, LAUB, undefined]] as const).map(([x, b, h, s, f, bl]) => <g key={x}>{an(x, krone(x < 40 ? LINKS : RECHTS, x) + 4, <Busch b={b} h={h} saat={s} s={f} bluete={bl} />)}</g>)}
      <Balete />
      <Farn x={-94} y={-36} g={1.100} saat={3} v={-0.3} /><Farn x={-55} y={-22} g={0.95} saat={6} v={0.4} /><Farn x={-38} y={-52} g={1.050} saat={9} v={-0.6} /><Farn x={2} y={-50} g={1} saat={12} v={0.5} /><Farn x={99} y={-26} g={1} saat={15} v={0.5} />
      <Li d="M-84 -74q-4 18 0 40M-78 -74q3 12 0 26M-48 -68q-2 12 1 22" f={LAUB.schatten} b={1.100} /><Fl d={reihe(24, (i) => { const [x, y] = [[-85, -70 + i * 1.450], [-77.500, -70 + i * 0.900], [-48, -64 + i * 0.750]][i % 3]; return blattAuf(x, y, i % 2 ? 35 : 145, 6, 2.900) }).join('')} f={LAUB.licht} />

      {/* ---- Einsturz rechts, Trümmer im Gras ---- */}
      {([[118, 4, 26, 17, 4], [138, 6, 22, 13, 7], [104, 7, 17, 10, 9], [154, 8, 15, 8, 12], [-134, 6, 20, 11, 15], [84, 8, 11, 6, 17]] as const).map(([x, y, b, h, s]) => <Felsblock key={x} x={x} y={y} b={b} h={h} saat={s} s={STEIN} moos={0.55} />)}
      <Fl d={graeser(-148, -44, 9, 9, 4, 0.8) + graeser(8, 164, 10, 9, 8, 0.7)} f={GRAS.schatten} />
      {/* Gedenktafel auf einem Sockel, Bank im Schatten */}
      <Fl d="M4 9l2 -19h16l2 19z" f={mische(N.betonS, N.weiss, 0.4)} /><Fl d="M4 9l2 -19h4l-1 19z" f={N.betonS} /><Fl d={re(9, -8, 11, 10)} f={N.dunkel} /><Fl d={re(10.500, -6, 8, 0.8) + re(10.500, -4, 8, 0.8) + re(10.500, -2, 6, 0.8)} f={P.ocker.licht} />
      <Fl d={re(56, -4, 30, 2.400) + re(59, -2, 2, 10) + re(81, -2, 2, 10)} f={HOLZ.schatten} /><Fl d={re(56, -4, 30, 0.9)} f={HOLZ.licht} />
      {/* ---- Leben ---- */}
      <Mensch x={65} y={6} hemd={P.petrol.licht} hose={P.holz.schatten} haar="hut" pose="sitzt" saat={4} /><Mensch x={77} y={6} hemd={P.rot.licht} hose={P.blau.schatten} haar="zopf" pose="sitzt" saat={6} spiegel />
      <NurTag>{an(-98, 9, <Ziege />)}{an(-116, 11, <Ziege spiegel />, 0.7)}<Mensch x={-24} y={5} hemd={N.weiss} hose={P.blau.schatten} haar="kappe" pose="geht" saat={3} /><Mensch x={34} y={11} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="lang" saat={7} spiegel /><Mensch x={124} y={-12} g={0.7} hemd={P.rot.licht} hose={P.petrol.schatten} haar="kurz" pose="winkt" saat={9} /></NurTag>
      <NurNacht><circle cx="-12" cy="-15" r="13" fill={SCHEIN} opacity="0.4" /><Fl d="M-14 -18h4l0.800 6h-5.600z" f={LAMPE} /><Li d="M-12 -18v-10" f={EISEN.licht} b={0.7} /></NurNacht>
    </g>
  )
}
