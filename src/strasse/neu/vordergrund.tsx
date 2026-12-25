// Vordergrund unterhalb der Straße an Orten ohne Meer: Bänke, Beete, Wiese, Kiosk … und auf dem Land Reisfeldrand, Kanal,
// Zäune, Tiere. Jeder Halt bekommt eine eigene Folge; nichts steht zweimal nebeneinander. Fußlinie y = 0.
import type { ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { BAMBUS, BETON, blattAuf, fleck, EISEN, Fl, HOLZ, INNEN, INNEN_W, Li, re, reihe, STEIN, Steine, stufen, Text, Topf, z, zufall } from '../bauten/teile'
import { Bambuszaun, Carabao, Huhn, JUNGREIS, REIS, Reiher, Ziege } from './dorfleben'
import { Badende, Basketball, GESCHICHTEN, LAND_G, NACHT_G, Pfluecker, STADT_G, Teichfloss, VORORT_G, type Geschichte } from './geschichten'
import { Blumenkarren, Handtraktor, Reispause, Schmetterlinge } from './feldszenen'
import { TEICH } from './land'
import { pflanzen, Reiffeld, ROHR, Rohrfeld, Rohrreihe } from './rohr'
import { glatt, raster, vorn, zug } from './raster'
import { Stillwasser } from './wasserpflanzen'
import { Banane, Baum, Busch, graeser, GRAS, Hund, LAUB, LAUB_KUEHL, LAUB_WARM, Mensch, Palme } from './natur'
import { findlinge, holzplatz, kokosplatz, rastplatz, reistransport, steinecke, wasserstelle, zaunecke } from './vorngruppen'
import { Bank, ERDE, Fahrrad, Hydrant, Laterne, Tonne, Verkehrsschild } from './strasse'
import { NurTag } from './spaet'

interface Ding {
  b: number
  /** ragt über die Fahrbahn: nicht direkt vor dem Jeepney */
  hoch?: boolean
  /** Lage der Fußlinie unter der Straßenkante; Standard 13 */
  y?: number
  bild: (saat: number) => ReactNode
}
const Mauer = ({ b, saat, h = 9 }: { b: number; saat: number; h?: number }) => (
  <g>
    <Fl d={re(-b / 2, -h, b, h)} f={STEIN.schatten} />
    <Steine felder={[[-b / 2 + 0.4, -h + 0.6, b - 1, h - 1]]} saat={saat} s={STEIN} bs={8} hs={3} dichte={0.85} fuge={0.5} />
    <Fl d={re(-b / 2 - 2, -h - 2, b + 4, 2.8)} f={STEIN.licht} />
    <Fl d={re(-b / 2 - 2, -h - 2, b + 4, 0.9)} f={STEIN.kante} />
    <Fl d={graeser(-b / 2 - 2, b / 2 + 2, 1, 6, saat, 0.5)} f={GRAS.tief} />
  </g>
)
const tupfen = (b: number, n: number, saat: number, h0: number, h1: number, r: number) => reihe(n, (i) => { const [x, y] = [(zufall(saat + i * 3.1) - 0.5) * b, -h0 - zufall(saat + i * 1.7) * (h1 - h0)]; return `M${z(x - r)} ${z(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z` }).join('')

const kind = (x: number, y: number, s: number, pose?: 'winkt' | 'sitzt' | 'geht', spiegel?: boolean) => <Mensch x={x} y={y} g={0.68} hemd={[P.rot.licht, P.ocker.licht, P.petrol.licht, N.weiss][s % 4]} hose={[P.blau.schatten, P.holz.schatten, P.petrol.schatten][s % 3]} haar={(['kurz', 'zopf', 'kappe', 'lang'] as const)[s % 4]} pose={pose} saat={s} spiegel={spiegel} />
/** Wippe mit zwei Kindern, daneben ein Sandhaufen mit Eimer */
const wippe = (s: number) => (
  <g>
    <Fl d="M-36 1h74l-5 3h-74z" f={ERDE.licht} /><Fl d="M-9 1l6 -11h4l6 11z" f={P.rot.grund} /><Fl d="M-9 1l6 -11h1.6l-5 11z" f={P.rot.schatten} />
    <Li d="M-31 -4L29 -16" f={P.ocker.grund} b={2.6} rund /><Li d="M-31 -4.900L29 -16.900" f={P.ocker.licht} b={0.9} rund /><Li d="M-23 -6v-6M21 -15v-6" f={P.blau.grund} b={1.4} rund />
    <NurTag>{kind(-28, 1, s, 'sitzt')}{kind(26, -11, s + 1, 'sitzt', true)}</NurTag>
  </g>
)
/** Rutsche mit Leiter und Podest */
const rutsche = (s: number) => (
  <g>
    <Fl d="M-34 1h74l-5 3h-74z" f={ERDE.licht} />
    <Li d="M-24 1V-33M-10 1V-33" f={P.gruen.grund} b={2} /><Li d="M-24 -5h14M-24 -11h14M-24 -17h14" f={P.gruen.licht} b={1.4} /><Fl d="M-27 -23h20v2.400h-20z" f={P.ocker.grund} /><Li d="M-24 -29h14" f={P.gruen.licht} b={1.2} />
    <path d="M-8 -23q13 3 20 13q5 8.500 17 8v3.600q-16 1.600 -21.500 -8.600q-5 -9 -15.500 -12.600z" fill={P.rot.licht} /><path d="M-8 -23q13 3 20 13q5 8.500 17 8v1.300q-14 0.700 -19 -8.300q-6 -9.500 -18 -12.600z" fill={P.rot.grund} />
    <NurTag>{kind(-15, -23, s, 'winkt')}{kind(35, 2, s + 2, 'geht', true)}</NurTag>
  </g>
)

export const DINGE = {
  /* Stadt und Vorort */
  hecke: { b: 96, bild: (s) => <g><g transform="translate(-20 -8)"><Busch b={46} h={15} saat={s} bluete={[P.rot.licht, N.weiss, P.ocker.licht][s % 3]} /></g><g transform="translate(20 -7)"><Busch b={40} h={13} saat={s + 5} s={LAUB_KUEHL} /></g><Mauer b={86} saat={s} /></g> },
  bank: { b: 78, bild: (s) => <g><g transform="translate(-28 0)"><Busch b={20} h={13} saat={s} bluete={P.ocker.licht} /></g><Bank b={34} />{s % 2 === 0 && <Mensch x={5} y={2} hemd={P.petrol.licht} hose={P.holz.schatten} pose="sitzt" saat={s} haar="lang" />}<g transform="translate(28 1)"><Topf x={0} y={0} g={1.3} saat={s} art="schwert" /></g></g> },
  beet: { b: 88, y: 11, bild: (s) => <g><ellipse cx="0" cy="2" rx="40" ry="6" fill={STEIN.schatten} /><ellipse cx="0" cy="1" rx="38" ry="5" fill={P.holz.schatten} />{reihe(26, (i) => { const x = -34 + (i % 13) * 5.6; return <g key={i}><Fl d={blattAuf(x, 2 + (i > 12 ? 2 : 0), 250, 6, 2.4) + blattAuf(x, 2 + (i > 12 ? 2 : 0), 296, 6, 2.4)} f={LAUB.grund} /><circle cx={x} cy={(i > 12 ? 0 : -3) - (i % 3)} r="2" fill={[P.rot.licht, P.ocker.licht, N.weiss, P.terra.licht][(i + s) % 4]} /></g> })}</g> },
  baum: { b: 60, hoch: true, y: 18, bild: (s) => <g><Baum h={58} b={56} saat={s} frucht={s % 2 ? P.ocker.licht : undefined} s={[LAUB, LAUB_WARM, LAUB_KUEHL][s % 3]} scheibe /></g> },
  wiese: { b: 104, y: 14, bild: (s) => <g><Fl d={graeser(-50, 50, 2, 12, s, 0.55)} f={GRAS.schatten} /><Fl d={graeser(-48, 48, 4, 10, s + 3, 0.4)} f={GRAS.kante} /><Fl d={tupfen(94, 14, s, 3, 12, 1.5)} f={N.weiss} /><Fl d={tupfen(94, 11, s + 40, 4, 13, 1.4)} f={P.ocker.licht} /><Fl d={tupfen(94, 8, s + 80, 3, 11, 1.7)} f={P.rot.licht} />{[[-22, -15], [14, -17]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${i ? 18 : -14}) scale(0.42)`}><path d="M0 0q-1.500 -5 -5 -5.500q-3 0.500 -2 3.500q1 2.500 3.500 2.500q-2 2 -0.500 3.500q2.500 1 4 -4q1.500 5 4 4q1.500 -1.500 -0.500 -3.500q2.500 0 3.500 -2.500q1 -3 -2 -3.500q-3.500 0.500 -5 5.500z" fill={i ? P.ocker.licht : P.blau.licht} /></g>)}</g> },
  kiosk: { b: 62, hoch: true, y: 15, bild: (s) => { const a = stufen([P.rot.grund, P.petrol.grund, P.blau.grund][s % 3]); return <g><Fl d="M-22 1h48l-6 3h-46z" f="#2c3a3a" o={0.25} /><Fl d={re(-19, -40, 38, 40)} f={a.grund} /><Fl d={re(-19, -40, 6, 40)} f={a.schatten} /><Fl d={re(-14, -32, 29, 16)} f={INNEN} /><Fl d={re(0, -30, 13, 13)} f={INNEN_W} />{[P.ocker.licht, N.weiss, P.gruen.licht, P.rot.licht].map((c, i) => <Fl key={i} d={re(-12 + i * 3, -30, 2.2, 3) + re(-12 + i * 3, -25, 2.2, 3)} f={c} />)}<Mensch x={7} y={-13} g={0.8} hemd={P.ocker.licht} hose={INNEN} haar="lang" saat={s} /><Fl d={re(-17, -16, 35, 2.4)} f={HOLZ.licht} /><Fl d={re(-11, -12, 23, 9)} f={N.weiss} /><Text x={0.5} y={-5.4} g={5.4} f={a.schatten} t={['SNACKS', 'COFFEE', 'NEWS'][s % 3]} />{reihe(6, (i) => <Fl key={i} d={`M${z(-22 + i * 7.4)} -42h7.4l${z(0.8 * (i - 2))} 8q-3.7 3 -7.4 0z`} f={i % 2 ? N.weiss : a.licht} />)}<Fl d={re(-22, -44, 44.6, 2.6)} f={a.kante} /></g> } },
  laterne: { b: 26, hoch: true, y: 10, bild: (s) => <g><Laterne h={56} />{s % 2 === 0 && <g transform="translate(9 2)"><Topf x={0} y={0} g={1.1} saat={s} bluete={P.rot.licht} /></g>}</g> },
  raeder: { b: 58, bild: (s) => <g><Li d="M-24 0v-7h9v7M-11 0v-7h9v7M2 0v-7h9v7M15 0v-7h9v7" f={EISEN.licht} b={1.1} /><g transform="translate(-10 0)"><Fahrrad f={[P.rot.grund, P.gruen.grund][s % 2]} /></g><g transform="translate(13 1)"><Fahrrad f={[P.blau.grund, P.ocker.grund][s % 2]} /></g></g> },
  tonne: { b: 30, y: 4, bild: (s) => <g><Tonne f={[P.gruen.grund, P.blau.grund][s % 2]} /><g transform="translate(12 0)"><Hydrant /></g></g> },
  schild: { b: 20, y: 2, hoch: true, bild: (s) => <Verkehrsschild art={(['kinder', 'tempo', 'park'] as const)[s % 3]} /> },
  rabatte: { b: 84, bild: (s) => <g>{reihe(5, (i) => <Fl key={i} d={reihe(7, (k) => blattAuf(-34 + i * 17, 2, 206 + k * 21, 15 - Math.abs(k - 3) * 1.4, 2.6)).join('')} f={(i + s) % 2 ? LAUB_KUEHL.schatten : LAUB.schatten} />)}{reihe(5, (i) => <Fl key={i} d={reihe(4, (k) => blattAuf(-33.4 + i * 17, 2, 226 + k * 29, 12, 1.6)).join('')} f={(i + s) % 2 ? LAUB_KUEHL.licht : LAUB_WARM.licht} />)}<Li d={reihe(9, (i) => `M${-40 + i * 9} 2a4.5 4.4 0 0 1 9 0`).join('')} f={N.weiss} b={1.2} /></g> },
  hund: { b: 40, bild: (s) => <g><Hund liegt={s % 2 === 0} f={[P.ocker.grund, P.holz.licht][s % 2]} /><Fl d={graeser(-18, 18, 3, 6, s, 0.5)} f={GRAS.schatten} /></g> },
  spielplatz: { b: 74, hoch: true, y: 15, bild: (s) => (s % 3 === 1 ? wippe(s) : s % 3 === 2 ? rutsche(s) : <g><Fl d="M-34 1h70l-5 3h-70z" f={ERDE.licht} /><Li d="M-26 1l7 -36l7 36M14 1l7 -36l7 36M-20 -34H22" f={P.blau.grund} b={2} /><Li d="M-7 -34l-3 24M-1 -34l-3 24M9 -34v24M15 -34v24" f={EISEN.licht} b={0.6} /><Fl d="M-11 -10h8v1.8h-8zM8 -10h8v1.8h-8z" f={P.rot.grund} /><NurTag><Mensch x={-7} y={-3} g={0.72} hemd={P.ocker.licht} hose={P.blau.schatten} pose="sitzt" saat={s} /></NurTag></g>) },
  /* Provinz */
  zaun: { b: 90, bild: (s) => <g><Bambuszaun x0={-42} x1={42} h={14} saat={s} kreuz={s % 2 === 0} /><g transform="translate(26 -4)"><Busch b={24} h={14} saat={s} bluete={P.rot.licht} /></g></g> },
  reisrand: { b: 134, y: 20, bild: (s) => <g><Fl d="M-64 -4q4 -13 26 -14q30 -4 58 -1q32 0 43 11q4 9 -14 12q-46 5 -92 1q-20 -2 -21 -9z" f={mische(ERDE.grund, GRAS.schatten, 0.4)} /><Fl d="M-60 -4q5 -10 24 -11q28 -4 56 -1q28 0 38 9q3 6 -12 8q-44 4.6 -88 1q-17 -1.6 -18 -6z" f={mische(TEICH.licht, N.glas, 0.4)} /><Fl d="M-60 -4q5 -10 24 -11q28 -4 56 -1q28 0 38 9q-14 -6 -38 -6.6q-30 -2 -56 1q-16 1 -24 8.6z" f={mische(TEICH.grund, LAUB_KUEHL.licht, 0.4)} />{[0, 1, 2].map((r) => <Fl key={r} d={reihe([11, 13, 11][r], (i) => { const x = [-42, -51, -42][r] + i * 8.4; return graeser(x, x + 3, -7 + r * 4.6, 6.6 + r, s + i + r, 1) }).join('')} f={[LAUB_WARM.licht, GRAS.licht, GRAS.kante][r]} />)}<g transform="translate(34 -6)"><Reiher g={0.9} spiegel={s % 2 === 0} /></g><Fl d={graeser(-58, 56, 5.4, 6, s + 5, 0.5)} f={GRAS.schatten} /></g> },
  kanal: { b: 108, y: 20, bild: (s) => <g><Fl d="M-54 -3q12 -10 30 -10.6q26 -3 48 0q20 1 30 9.6q-10 7 -30 7.6q-26 2 -50 0q-20 -1 -28 -6.6z" f={mische(ERDE.grund, GRAS.schatten, 0.4)} /><Fl d="M-49 -3q11 -7 26 -7.8q25 -2.6 46 0q16 1 26 7.2q-10 5 -27 5.6q-24 1.6 -47 0q-17 -1 -24 -5z" f={TEICH.grund} /><Fl d="M-49 -3q11 -7 26 -7.8q25 -2.6 46 0q16 1 26 7.2q-10 -3.6 -27 -4.4q-22 -2.2 -45 0q-16 0.8 -26 5z" f={TEICH.tief} /><Li d="M-36 -1.6h13M22 -0.8h13M-8 1h10" f={TEICH.kante} b={0.8} /><Fl d="M-15 -14.6h26l2 3h-30zM-13 -11.6h3v13.6h-3zM7 -11.6h3v13.6H7z" f={HOLZ.licht} /><Fl d="M-17 -11.6h30v1.6h-30z" f={HOLZ.schatten} /><Fl d={graeser(-50, -22, 4, 8, s, 0.7) + graeser(18, 50, 4, 8, s + 3, 0.7)} f={GRAS.schatten} /></g> },
  bananen: { b: 52, hoch: true, y: 20, bild: (s) => <g><g transform="translate(-10 0)"><Banane h={50} saat={s} /></g><g transform="translate(13 3)"><Banane h={42} saat={s + 1} /></g></g> },
  palme: { b: 40, hoch: true, y: 20, bild: (s) => <g><Palme h={66} neig={s % 2 ? 7 : -7} saat={s} /><Fl d={graeser(-12, 12, 2, 9, s, 0.8)} f={GRAS.schatten} /></g> },
  carabao: { b: 76, y: 19, bild: (s) => <g><Carabao grast spiegel={s % 2 === 0} /><Fl d={graeser(-34, 34, 3, 8, s, 0.7)} f={GRAS.schatten} /></g> },
  huehner: { b: 66, bild: (s) => <g><g transform="translate(-18 0)"><Huhn f={N.weiss} /></g><g transform="translate(8 3)"><Huhn hahn f={P.terra.grund} spiegel /></g><Fl d={reihe(9, (i) => re(-10 + zufall(s + i) * 24, 1 + zufall(i * 3) * 4, 1.1, 0.8)).join('')} f={P.ocker.licht} /></g> },
  ziege: { b: 50, bild: (s) => <g><Ziege spiegel={s % 2 === 0} /><Li d="M-9 0v-6" f={HOLZ.licht} b={1.4} /><Fl d={graeser(-20, 20, 2, 7, s, 0.6)} f={GRAS.schatten} /></g> },
  meilenstein: { b: 28, y: 5, bild: (s) => <g><Fl d="M-7 0h15l-3 2h-14z" f="#2c3a3a" o={0.25} /><Fl d="M-6 0v-13q0 -5 6 -5t6 5v13z" f={P.ocker.licht} /><Fl d="M-6 0v-13q0 -5 6 -5q-3 1.4 -3 5v13z" f={P.ocker.grund} /><Fl d="M-6 -7h12v7h-12z" f={BETON.kante} /><Text x={0.4} y={-1.2} g={5.6} f={N.dunkel} t={String(12 + (s * 7) % 60)} /><Text x={0.4} y={-9} g={5} f={N.dunkel} t="KM" /></g> },
  wild: { b: 86, bild: (s) => <g><Fl d={graeser(-42, 42, 3, 15, s, 0.6)} f={GRAS.schatten} /><Fl d={graeser(-40, 40, 4, 12, s + 7, 0.5)} f={GRAS.licht} /><Fl d={reihe(5, (i) => { const x = -34 + i * 16; return `M${z(x)} 2q1 -10 ${z(1 + zufall(s + i) * 4)} -17l0.9 0.2q-3 8 -2.6 16.8z` }).join('')} f={LAUB.schatten} />{reihe(5, (i) => { const [x, y, g] = [-31.500 + i * 16 + zufall(s + i) * 4, -14.500 + zufall(s * 2 + i) * 4, 2.100 + zufall(i * 3 + s) * 0.6]; return <g key={i}><Fl d={reihe(5, (k) => blattAuf(x, y, 270 + k * 72 + i * 20, g * 1.9, g * 1.500)).join('')} f={[P.rot.licht, P.ocker.licht, P.terra.licht][s % 3]} /><circle cx={z(x)} cy={z(y)} r="0.900" fill={s % 3 === 1 ? P.terra.grund : P.ocker.licht} /></g> })}</g> },
  gemuese: { b: 92, y: 18, bild: (s) => <g>{[0, 1].map((r) => <g key={r} transform={`translate(${r * 5} ${r * 8 - 6})`}><Fl d="M-42 0q4 -5 10 -5h64q6 1 8 5z" f={ERDE.schatten} /><Fl d="M-34 -5h66q-2 2 -8 2h-52z" f={ERDE.licht} />{reihe(8, (i) => <Fl key={i} d={[200, 240, 270, 300, 340].map((w) => blattAuf(-32 + i * 9, -3, w, 7, 3)).join('')} f={(i + r + s) % 3 ? LAUB_WARM.grund : GRAS.licht} />)}</g>)}</g> },
  kokos: { b: 48, bild: (s) => <g><Fl d={tupfen(1, 1, s, 0, 0, 0.1)} f={HOLZ.grund} />{[[-10, 0], [-3, 0], [4, 0], [11, 0], [-6.6, -5], [0.4, -5], [7.4, -5], [-3, -10], [4, -10]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y - 3} r="3.8" fill={i % 3 ? P.gruen.grund : HOLZ.licht} /><path d={`M${x - 3.8} ${y - 3}a3.8 3.8 0 0 0 4.6 3.7a5 5 0 0 1 -2.6 -7.2a3.8 3.8 0 0 0 -2 3.5z`} fill={i % 3 ? P.gruen.schatten : HOLZ.schatten} /></g>)}</g> },
  rohrbund: { b: 76, y: 15, bild: (s) => <g>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${[-12, 12, 1][i]} ${[0, 0, -7][i]})`}><Fl d="M-20 0v-7h40v7z" f={ROHR.schatten} /><Li d="M-20 -1.2h40M-20 -3.4h40M-20 -5.6h40" f={ROHR.kante} b={1} /><Fl d={re(-9, -7.4, 2, 7.6) + re(8, -7.4, 2, 7.6)} f={P.terra.schatten} /></g>)}<Fl d={graeser(-36, 36, 2, 7, s, 0.5)} f={GRAS.schatten} /></g> },
  rohrrand: { b: 110, y: 26, bild: (s) => <g><Fl d={fleck(-62, 1, 126, 9, s, 16)} f={mische(ERDE.grund, GRAS.schatten, 0.3)} /><Fl d={fleck(-54, 2, 108, 5, s + 3, 14)} f={ERDE.grund} />{[0, 1, 2].map((r) => <Rohrreihe key={r} p={pflanzen(-52 + r * 2, 52 - r * 3, 8.500, s + r * 5, () => -3 + r * 4, () => 27 + r * 2)} stufe={r as 0 | 1 | 2} g={12.500} rispen={r ? 0.15 : 0.5} />)}<Fl d={graeser(-60, 60, 8, 6, s, 0.7)} f={GRAS.schatten} /></g> },
  mangokisten: { b: 70, bild: () => <g>{[[-20, 0], [0, 0], [20, 0], [-10, -9], [10, -9]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><Fl d={reihe(4, (k) => `M${-7.6 + k * 3.7} -8a2.4 2.2 0 1 0 4.8 0a2.4 2.2 0 1 0 -4.8 0z`).join('')} f={P.ocker.licht} /><Fl d="M-9 -8h18v8h-18z" f={HOLZ.licht} /><Fl d="M-9 -8h2.4v8h-2.4zM-9 -4.4h18v0.9h-18z" f={HOLZ.schatten} /></g>)}</g> },
  muscheln: { b: 64, bild: (s) => <g><Fl d="M-26 2q8 -14 24 -14.6q18 1 26 14.6z" f={P.creme.schatten} />{reihe(26, (i) => { const x = -20 + zufall(s + i) * 40; const y = 0 - zufall(i * 3 + s) * (12 - Math.abs(x) * 0.42); return <Fl key={i} d={`M${z(x - 3)} ${z(y)}q0 -4.4 3 -4.4t3 4.4q-3 1.6 -6 0z`} f={[N.weiss, P.creme.licht, ton(P.rot.licht, 0.12, 0.4), N.glas][i % 4]} /> })}<g transform="translate(26 2)"><Fl d="M-6 0l-1 -8h12l-1 8z" f={BAMBUS.grund} /><Fl d="M-7 -8h12v1.4h-12zM-6.4 -4.6h11v0.8h-11z" f={BAMBUS.schatten} /></g></g> },
  boot: { b: 84, y: 16, bild: (s) => { const a = stufen([P.blau.grund, P.rot.grund, P.gruen.grund][s % 3]); return <g><Fl d="M-38 1h80l-8 3h-70z" f="#2c3a3a" o={0.22} /><Fl d="M-40 -10q8 3 20 3h40q12 0 20 -3q-6 10 -16 11h-48q-10 -1 -16 -11z" f={a.grund} /><Fl d="M-40 -10q8 3 20 3h40q12 0 20 -3l-1.4 2.4q-8 2.6 -18.6 2.6h-40q-10 0 -18.6 -2.6z" f={N.weiss} /><Fl d="M-38 -7.4q4 7 14 8.4h10q-16 -2 -20 -7z" f={a.schatten} /><Li d="M-12 -12l32 6" f={HOLZ.licht} b={1.4} /></g> } },
  reismatte: { b: 104, y: 17, bild: (s) => <g><Fl d="M-46 -8h84l10 12h-98z" f={mische(P.blau.licht, N.weiss, 0.25)} /><Fl d="M-41 -6.6h75l7 9h-85z" f={REIS.licht} /><Li d="M-37 -4.6h69M-39 -2.2h73M-41 0.2h77" f={REIS.schatten} b={0.6} /><Fl d="M-50 4h98v1.2h-98z" f="#2c3a3a" o={0.2} /><Li d="M-2 -3l24 -20" f={HOLZ.licht} b={1.4} /><Fl d="M-9 -4.4l9 4l1.4 -2.4l-9 -4z" f={HOLZ.schatten} /><g transform="translate(30 -8)">{s % 2 === 0 && <Huhn f={P.terra.grund} />}</g></g> },
  reissaecke: { b: 62, bild: (s) => <g>{[[-15, 0], [3, 0], [-6, -9.4], [21, 0]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><Fl d="M-9 0q-3 -5 0 -10q9 -2 18 0q3 5 0 10q-9 1.6 -18 0z" f={P.creme.licht} /><Fl d="M-9 0q-3 -5 0 -10q2 -0.6 4 -0.8q-3 5 -1 11.4q-1.6 -0.2 -3 -0.6z" f={P.creme.schatten} /><Fl d="M-3 -7.4h8v1.2h-8zM-3 -5h8v1.2h-8z" f={[P.rot.grund, P.blau.grund, P.gruen.grund][(i + s) % 3]} /></g>)}<Fl d={graeser(-28, 30, 2, 6, s, 0.5)} f={GRAS.schatten} /></g> },
  brennholz: { b: 58, bild: (s) => <g><Fl d="M-23 0h46v-1.4h-46zM-24 0v-17h2.4v17zM21.6 0v-17h2.4v17z" f={HOLZ.schatten} />{reihe(20, (i) => { const [x, y] = [-18.6 + (i % 7) * 6.1 + (i > 6 && i < 14 ? 1.6 : 0), -3.6 - Math.floor(i / 7) * 5]; return <g key={i}><circle cx={x} cy={y} r="2.9" fill={HOLZ.schatten} /><circle cx={x + 0.3} cy={y - 0.2} r="2.1" fill={(i + s) % 3 ? HOLZ.licht : BAMBUS.licht} /><circle cx={x + 0.3} cy={y - 0.2} r="0.8" fill={HOLZ.grund} /></g> })}<Fl d={graeser(-27, 27, 2, 6, s, 0.5)} f={GRAS.schatten} /></g> },
  enten: { b: 72, y: 15, bild: (s) => <g><ellipse cx="0" cy="1.4" rx="33" ry="4.6" fill={ERDE.schatten} /><ellipse cx="1" cy="1.8" rx="30" ry="3.6" fill={mische(TEICH.licht, N.glas, 0.4)} />{[-18, -3, 13].map((x, i) => <g key={i} transform={`translate(${x} ${1 + (i % 2) * 1.6})${s % 2 ? ' scale(-1 1)' : ''}`}><Fl d="M-6 -3.4q-2 -1.6 -2 -3q5 1.4 8 0.4q1.4 -0.6 1.4 -3a2.7 2.7 0 1 1 4 2.4q0.8 6.4 -5 6.6q-5 0 -6.4 -3.4z" f={i === 1 ? P.holz.licht : N.weiss} /><Fl d="M-4 -3.2q3 -1.6 6 0q-2.4 2.6 -6 0z" f={i === 1 ? P.holz.schatten : P.creme.schatten} /><Fl d="M6 -9.4l3.4 0.8l-3.2 1z" f={P.ocker.grund} /><circle cx="4.4" cy="-9.4" r="0.5" fill={N.dunkel} /></g>)}<Fl d={graeser(-35, -20, 3, 9, s, 0.8) + graeser(24, 35, 3, 9, s + 4, 0.8)} f={GRAS.schatten} /></g> },
  bambusstapel: { b: 94, bild: (s) => <g>{[[-38, 0, 76], [-34, -4, 74], [-36, -8, 68], [-28, -12, 58]].map(([x, y, b], i) => <g key={i}><Fl d={re(x, y - 4, b, 4)} f={(i + s) % 2 ? BAMBUS.grund : BAMBUS.licht} /><Fl d={re(x, y - 1.2, b, 1.2)} f={BAMBUS.schatten} /><Fl d={reihe(5, (k) => re(x + 7 + k * 14 + i * 2, y - 4, 1, 4)).filter((_, k) => 8 + k * 14 + i * 2 < b).join('')} f={BAMBUS.schatten} /><circle cx={x + b} cy={y - 2} r="2" fill={BAMBUS.tief} /></g>)}<Fl d={re(-22, -16.4, 1.8, 17) + re(17, -16.4, 1.8, 17)} f={HOLZ.schatten} /><Fl d={graeser(-44, 44, 2, 7, s, 0.5)} f={GRAS.schatten} /></g> },
  /* zusammenhängende Gruppen (vorngruppen.tsx) */
  holzplatz: { b: 106, y: 15, bild: holzplatz },
  reistransport: { b: 124, y: 16, bild: reistransport },
  kokosplatz: { b: 98, y: 15, bild: kokosplatz },
  steinecke: { b: 74, y: 12, bild: steinecke },
  zaunecke: { b: 122, y: 12, bild: zaunecke },
  wasserstelle: { b: 98, y: 17, bild: wasserstelle },
  rastplatz: { b: 100, y: 19, bild: rastplatz },
  findlinge: { b: 86, y: 16, bild: findlinge },
} satisfies Record<string, Ding>
export type Vorn = keyof typeof DINGE

const STADT: Vorn[] = ['hecke', 'laterne', 'bank', 'wiese', 'kiosk', 'beet', 'baum', 'raeder', 'rabatte', 'spielplatz', 'hund', 'tonne']
const VORORT: Vorn[] = ['wiese', 'bank', 'baum', 'hecke', 'hund', 'bananen', 'rabatte', 'huehner', 'beet', 'zaunecke', 'steinecke', 'rastplatz']
const LAND: Vorn[] = ['reisrand', 'zaunecke', 'wild', 'carabao', 'palme', 'gemuese', 'huehner', 'steinecke', 'bananen', 'ziege', 'kokosplatz', 'reismatte', 'enten', 'holzplatz', 'findlinge', 'reistransport', 'wasserstelle', 'rastplatz', 'bambusstapel']
type Halt = { spaet?: boolean; szene?: number; x: number; prov: number; saat: number; vorn?: Vorn[]; feld?: Feldart; /** eigene Vorderszene (wiesenszenen.tsx): dann streut dieser Plan nichts dazu */ vorne?: unknown }
export type Feldart = 'reis' | 'reif' | 'kanal' | 'teich' | 'rohr' | 'see' | 'blumen' | 'pflaster' | 'platz'
const STADTFELD: Feldart[] = ['see', 'blumen', 'pflaster', 'platz']
/** am Rand eines Feldes: nur kleine Dinge direkt an der Straße */
const AM_FELD: Vorn[] = ['steinecke', 'huehner', 'wild', 'findlinge', 'ziege', 'bananen', 'zaunecke', 'holzplatz', 'kokosplatz', 'wasserstelle']
/** gibt es nachts nicht: spielende Kinder, Vieh auf der Weide, Arbeit */
const TAGS = new Set<Vorn>(['spielplatz', 'huehner', 'carabao', 'ziege', 'enten', 'reismatte'])
type Kante = { kante: (x: number) => number; g: number[]; sand: (x: number) => number }
interface Gesetzt { name: Vorn | Geschichte; x: number; y: number; saat: number }

/** Plant die ganze Linie von links nach rechts: Es kommt immer das Ding, das am längsten nicht dran war. */
function plane(halte: Halt[], v: Kante): Gesetzt[] {
  const zuletzt = new Map<Vorn, number>()
  const mal = new Map<Vorn, number>()
  const aus: Gesetzt[] = []
  let n = 0
  const erzaehlt = new Map<Geschichte, number>()
  halte.forEach((h, i) => {
    if (h.vorne) return
    const [a, e] = [i ? v.g[i - 1] : h.x - 560, i < v.g.length ? v.g[i] : h.x + 560]
    const amFeld = !!h.feld && !STADTFELD.includes(h.feld)
    const liste = (amFeld ? AM_FELD : h.prov > 0.6 ? LAND : h.prov > 0.08 ? VORORT : STADT).filter((q) => !h.spaet || !TAGS.has(q))
    const eigen = [...(h.vorn ?? [])].filter((q) => !h.spaet || !TAGS.has(q))
    // Eine kleine Geschichte gut sichtbar neben der Mitte; es kommt immer die, die am längsten nicht dran war
    const plaetze: { x: number; b: number }[] = []
    if (!amFeld) {
      const vorrat = h.spaet ? NACHT_G : (h.prov > 0.6 ? LAND_G : h.prov > 0.08 ? VORORT_G : STADT_G).filter((q) => h.feld !== 'pflaster' || q === 'ballons' || q === 'eiswagen' || q === 'brettspiel')
      const orte = [h.x + (h.saat % 2 ? -92 : 92), h.x + (h.saat % 2 ? 300 : -300)]
      const y = h.feld ? 26 : 27
      if (h.feld !== 'see' && h.feld !== 'blumen' && h.feld !== 'platz')
        orte.forEach((x, k) => {
          if (x - 86 < a || x + 86 > e || [-86, -42, 0, 42, 86].some((d) => v.kante(x + d) < y + 9 || v.sand(x + d) > 0.12)) return
          const wahl = [...vorrat].sort((p, q) => (erzaehlt.get(p) ?? -9) + zufall(h.saat + vorrat.indexOf(p)) * 1.5 - (erzaehlt.get(q) ?? -9) - zufall(h.saat + vorrat.indexOf(q)) * 1.5)[0]
          erzaehlt.set(wahl, i * 2 + k)
          aus.push({ name: wahl, x, y, saat: h.saat + k * 5 })
          plaetze.push({ x, b: 166 })
        })
    }
    let x = a + 10 + zufall(h.saat) * 24
    while (x < e - 24) {
      const besetzt = plaetze.find((q) => x > q.x - q.b / 2 - 16 && x < q.x + q.b / 2)
      if (besetzt) { x = besetzt.x + besetzt.b / 2 + 4; continue }
      const passt = (q: Vorn) => { const d: Ding = DINGE[q]; const m = x + d.b / 2; return x + d.b < e - 4 && !plaetze.some((p) => x + d.b > p.x - p.b / 2 && x < p.x + p.b / 2) && !(d.hoch && Math.abs(m - h.x) < d.b / 2 + 205) }
      // eigene Wünsche der Station dort, wo man sie an der Haltestelle sieht
      const wunsch = x > h.x - 250 ? eigen.find(passt) : undefined
      // je länger nicht gesehen, desto eher; der Zufall verhindert, dass sich ganze Folgen wiederholen
      const rang = (q: Vorn) => (zuletzt.get(q) ?? -4) + zufall(h.saat * 1.3 + liste.indexOf(q) * 5.7 + n * 2.9) * liste.length * 0.55
      const wahl = wunsch ?? liste.filter((q) => passt(q) && !eigen.includes(q) && !(zuletzt.has(q) && n - zuletzt.get(q)! < 4)).sort((p, q) => rang(p) - rang(q))[0]
      if (!wahl) { x += 30; continue }
      if (wunsch) eigen.splice(eigen.indexOf(wunsch), 1)
      const d: Ding = DINGE[wahl]
      const m = x + d.b / 2
      // Im hohen Rohr stünde alles verdeckt, und in der Mitte der Felder arbeiten Leute
      if (amFeld && (h.feld === 'rohr' ? m > a + 130 && m < e - 130 : Math.abs(m - h.x) < d.b / 2 + 120)) { x += 40; continue }
      const y = amFeld ? Math.min(d.y ?? 5, 6) : h.feld ? Math.min(d.y ?? 4, 5) : (d.y ?? 13) + (d.y === undefined ? (zufall(h.saat + n * 3) - 0.4) * 7 : 0)
      // nur auf festem Boden: genug Abstand zum Wasser
      if (Math.min(v.kante(m - d.b / 2), v.kante(m), v.kante(m + d.b / 2)) < y + 12 || v.sand(m) > 0.12) { x += 34; continue }
      // Zaun und Wegstein haben mehrere Ausführungen: der Reihe nach, damit nie zweimal dieselbe folgt
      mal.set(wahl, (mal.get(wahl) ?? h.saat) + 1)
      aus.push({ name: wahl, x: m, y, saat: wahl === 'zaunecke' || wahl === 'steinecke' ? n * 12 + (mal.get(wahl)! % 12) : h.saat + n * 3 })
      zuletzt.set(wahl, ++n)
      x += d.b + 14 + zufall(h.saat + n * 5) * (amFeld ? 130 : 46)
    }
  })
  return aus
}
const PLAENE = new WeakMap<object, Gesetzt[]>()

export function Vordergrund({ halte, v, von, bis }: { halte: Halt[]; v: Kante; von: number; bis: number }) {
  let plan = PLAENE.get(halte)
  if (!plan) PLAENE.set(halte, (plan = plane(halte, v)))
  return <g>{plan.map((q, i) => q.x > von - 75 && q.x < bis + 75 && !(q.name in GESCHICHTEN) && <g key={i} data-ding transform={`translate(${z(q.x)} ${z(q.y)})`}>{DINGE[q.name as Vorn].bild(q.saat)}</g>)}</g>
}

/** Drei pflanzen gebückt Setzlinge in einer Reihe */
const Reispflanzer = ({ x, y, saat }: { x: number; y: number; saat: number }) => (
  <g transform={`translate(${z(x)} ${y}) scale(1.15)`}>
    {[-28, 0, 27].map((d, i) => {
      const f = stufen([P.rot.licht, P.ocker.licht, P.petrol.licht][(i + saat) % 3])
      return (
        <g key={d} transform={`translate(${d} ${i * 2})`}>
          <Fl d="M-3 1l0.500 -10h5.500l1 10h-2.200l-1.200 -7l-1.300 7z" f={[P.blau.schatten, P.holz.schatten][i % 2]} />
          <path d="M3 -8.500q-1.500 -5 -7 -6q-6 -0.500 -9 3l1.500 3.500q3 -2 6 -1l4 2.500z" fill={f.grund} /><path d="M3 -8.500q-1.500 -5 -7 -6q-3 -0.200 -5 0.800q6 0 9 5.700z" fill={f.licht} />
          <Li d="M-10 -9.500l-1 8" f="#8a5a3e" b={1.7} rund /><circle cx="-14.500" cy="-10.500" r="2.800" fill="#8a5a3e" /><Fl d="M-20 -10.500q3 -6 9 -4.500l1.500 4.500q-5 -2.200 -10.500 0z" f={BAMBUS.licht} />
          <Fl d={blattAuf(-11.500, 0, 250, 6, 1.4) + blattAuf(-11.500, 0, 275, 7, 1.4) + blattAuf(-11.500, 0, 300, 6, 1.4)} f={GRAS.kante} /><Li d="M-16 1.500q4 -1.500 8 0M-4 2q4 -1.500 8 0" f={N.weiss} b={0.7} />
        </g>
      )
    })}
  </g>
)

/** Geschichten stehen vor den Feldern und dem Pflaster, die Dinge an der Straße dahinter */
export function Geschichten({ halte, von, bis }: { halte: Halt[]; von: number; bis: number }) {
  const leute = halte.filter((h) => h.x > von - 220 && h.x < bis + 220)
  return <g>{leute.map((h) => (h.spaet ? null : h.feld === 'teich' ? <g key={h.x} transform={`translate(${z(h.x + (h.saat % 2 ? 70 : -80))} 34)`}><Teichfloss saat={h.saat} /></g> : h.feld === 'blumen' ? <g key={h.x} transform={`translate(${z(h.x + (h.saat % 2 ? 90 : -84))} 27)`}>{h.szene === 1 ? <Blumenkarren saat={h.saat} /> : h.szene === 2 ? <Schmetterlinge saat={h.saat} /> : <Pfluecker saat={h.saat} />}</g> : null))}{(PLAENE.get(halte) ?? []).map((q, i) => q.name in GESCHICHTEN && q.x > von - 80 && q.x < bis + 80 && <g key={i} className={halte.some((h) => h.feld === 'pflaster' && Math.abs(h.x - q.x) < 400) ? 'g-stein' : undefined} data-ding transform={`translate(${z(q.x)} ${z(q.y)}) scale(1.2)`}>{GESCHICHTEN[q.name as Geschichte](q.saat)}</g>)}</g>
}

/** Feld, Kanal oder Teich läuft als breites Band unter der Straße entlang; an beiden Enden taucht es sanft auf und ab */
export function Feldrand({ halte, v, von, bis, unten }: { halte: Halt[]; v: Kante; von: number; bis: number; unten: number }) {
  return (
    <g>
      {halte.map((h, i) => {
        if (!h.feld) return null
        let [a, e] = [(i ? v.g[i - 1] : h.x - 900) + 20, (i < v.g.length ? v.g[i] : h.x + 900) - 20]
        // erst hinter der Uferböschung: solange dort noch Wasser steht, beginnt kein Feld
        while (a < h.x - 230 && v.kante(a) < unten + 12) a += 10
        while (e > h.x + 230 && v.kante(e) < unten + 12) e -= 10
        const [x0, x1] = [Math.max(a, von), Math.min(e, bis)]
        if (x1 <= x0) return null
        const u = unten + 8
        const da = (x: number) => glatt((x - a) / 170) * glatt((e - x) / 170)
        const oben = (d = 0) => (x: number) => u - (u - 11 - d - Math.sin(x * 0.021 + h.saat) * 2.4 - Math.sin(x * 0.057) * 0.8) * da(x)
        const flaeche = (o: (x: number) => number, n?: (x: number) => number) => zug(x0, x1, o, 9, 'M') + (n ? zug(x1, x0, n, 9) : `L${z(x1)} ${u}L${z(x0)} ${u}`) + 'z'
        const st = (schritt: number, saat: number, dichte = 1) => raster(x0, x1, schritt, saat, dichte, 0).filter((q) => da(q.x) > 0.75)
        const E = stufen(mische(ERDE.grund, GRAS.schatten, 0.35))
        if (STADTFELD.includes(h.feld)) return <g key={i}>{stadtfeld(h.feld, { h, a, e, x0, x1, u, da, oben, flaeche, st })}</g>
        if (h.feld === 'rohr' || h.feld === 'reif') { const Feld = h.feld === 'rohr' ? Rohrfeld : Reiffeld; return <g key={i} data-ding><Feld szene={h.szene} hx={h.x} saat={h.saat} a={a} e={e} x0={x0} x1={x1} u={u} da={da} /></g> }
        const w = h.feld === 'reis' ? stufen(mische(TEICH.licht, N.glas, 0.45)) : TEICH
        const kanalU = (d: number) => (x: number) => Math.min(u, oben()(x) + 19 + d)
        return (
          <g key={i}>
            <Fl d={flaeche(oben(-2.4))} f={GRAS.schatten} />
            <Fl d={flaeche(oben(-0.6))} f={h.feld === 'kanal' ? BETON.licht : E.licht} />
            <Fl d={flaeche(oben(1.6))} f={h.feld === 'kanal' ? BETON.tief : E.schatten} />
            {(
              <>
                <Fl d={flaeche(oben(4))} f={w.schatten} />
                <Fl d={flaeche(oben(7))} f={w.grund} />
                <Fl d={flaeche(oben(12), oben(16))} f={w.licht} />
                {h.feld === 'teich' ? <Stillwasser von={x0} bis={x1} u={u} kante={oben()} s={TEICH} art="teich" saat={h.saat} frei={(x) => Math.abs(x - h.x) > 150} /> : <Fl d={st(31, 3).map((q) => re(q.x, oben(10 + q.r * 24)(q.x), 9 + q.r * 12, 0.9)).join('')} f={N.weiss} o={0.65} />}
              </>
            )}
            {h.feld === 'reis' && (
              <>
                {reihe(Math.ceil((u - 12) / 8.4) + 1, (r) => <Fl key={r} d={st(6.4 + r * 0.8, r * 7).map((q) => { const y = oben(10 + r * 8.4)(q.x); const l = 6 + r * 1.3; return [-28, -8, 12, 30].map((k) => blattAuf(q.x, y, 270 + k + (q.r - 0.5) * 12, l * (1 - Math.abs(k) / 110), 1.1)).join('') }).join('')} f={[JUNGREIS.schatten, JUNGREIS.grund, JUNGREIS.licht, JUNGREIS.kante, JUNGREIS.licht, JUNGREIS.kante][r < 6 ? r : 4 + (r % 2)]} />)}
                {st(236, 5).map((q) => { const y = oben(0)(q.x); return <g key={q.i}><Fl d={`M${z(q.x)} ${z(y)}h7l-26 ${z(u - y)}h-15z`} f={E.schatten} /><Fl d={`M${z(q.x + 1.4)} ${z(y)}h5l-26 ${z(u - y)}h-9z`} f={GRAS.licht} /></g> })}
                {st(330, 8).filter((q) => h.spaet || Math.abs(q.x - h.x) > 190).map((q) => <g key={q.i} transform={`translate(${z(q.x)} ${z(oben(15)(q.x))})`}><Reiher spiegel={q.r > 0.5} /></g>)}
                {!h.spaet && h.szene !== 1 && h.x > von - 160 && h.x < bis + 160 && (h.szene ? <g data-ding transform={`translate(${z(h.x + (h.saat % 2 ? 70 : -76))} 30)`}>{h.szene === 2 ? <Handtraktor saat={h.saat} /> : <Reispause saat={h.saat} />}</g> : <Reispflanzer x={h.x + (h.saat % 2 ? 74 : -78)} y={26} saat={h.saat} />)}
                {!h.spaet && (h.szene ?? 0) < 2 && h.x > von - 300 && h.x < bis + 300 && <g transform={`translate(${z(h.x + (h.saat % 2 ? -110 : 120))} 32)`}><Carabao spiegel={h.saat % 2 === 0} /><Li d={h.saat % 2 ? 'M-22 -14L-44 -10l-6 10M-44 -10l-4 -7' : 'M22 -14L44 -10l6 10M44 -10l4 -7'} f={HOLZ.licht} b={1.6} /><Mensch x={h.saat % 2 ? -56 : 56} y={2} hemd={P.blau.licht} hose={P.holz.schatten} haar="hut" pose="geht" saat={h.saat} spiegel={h.saat % 2 === 0} /><Li d="M-34 2q6 -2 12 0M10 3q6 -2 12 0" f={N.weiss} b={0.8} /></g>}
              </>
            )}
            {h.feld === 'kanal' && (
              <>
                <Fl d={flaeche(kanalU(0))} f={BETON.kante} />
                <Fl d={flaeche(kanalU(2.4))} f={BETON.schatten} />
                <Fl d={flaeche(kanalU(4))} f={GRAS.grund} />
                <Fl d={st(13, 2).map((q) => graeser(q.x, q.x + 13, kanalU(6)(q.x), 8, q.i, 0.6)).join('')} f={GRAS.schatten} />
                <Fl d={st(17, 6).map((q) => graeser(q.x, q.x + 13, kanalU(12)(q.x), 9, q.i, 0.5)).join('')} f={GRAS.licht} />
                <Kanalufer st={st} u={u} oben={kanalU(9)} />
                {!h.spaet && (() => { const bruecken = st(290, 4).map((q) => q.x + 14); const x = [84, -76, 120, -120, 160].map((d) => h.x + (h.saat % 2 ? d : -d)).find((k) => bruecken.every((b) => Math.abs(b - k) > 82)) ?? h.x; return x > von - 80 && x < bis + 80 && <g data-ding transform={`translate(${z(x)} ${z(oben(11)(x))})`}><Badende saat={h.saat} /></g> })()}
                {st(290, 4).map((q) => { const y = oben()(q.x + 14); return <g key={q.i} transform={`translate(${z(q.x + 14)} ${z(y)})`}><Fl d={fleck(1, -6, 46, 8, q.i, 14) + fleck(5, -11, 30, 8, q.i + 2, 12) + fleck(-13, 24, 48, 8, q.i + 4, 14) + fleck(-18, 31, 34, 9, q.i + 5, 12)} f={mische(ERDE.licht, GRAS.grund, 0.22)} /><Fl d="M-15 -3h34l-6 25h-34z" f={HOLZ.licht} /><Fl d={reihe(7, (k) => `M${z(-16 - k * 0.86)} ${z(0.4 + k * 3.4)}h34v0.9h-34z`).join('')} f={HOLZ.schatten} /><Fl d="M-15 -3h2l-6 25h-2z" f={HOLZ.tief} /></g> })}
              </>
            )}
            {h.feld === 'teich' && (
              <>
                {st(210, 7).map((q) => { const y = (k: number) => oben(21)(q.x + k * 2.6); const leiste = (d: number) => reihe(8, (k) => `${k ? 'L' : 'M'}${z(q.x - 1 + k * 7.7)} ${z(y(k * 2.9) + d)}`).join(''); return <g key={q.i}><Fl d={reihe(20, (k) => re(q.x + k * 2.6, y(k) - 9 + (k % 3), 1.1, 15)).join('')} f={BAMBUS.schatten} /><Li d={leiste(-4) + leiste(1)} f={BAMBUS.licht} b={0.9} /></g> })}
                {st(270, 12).map((q) => <g key={q.i} transform={`translate(${z(q.x)} ${z(oben(17)(q.x))})`}><Reiher spiegel={q.r > 0.4} /></g>)}
              </>
            )}
          </g>
        )
      })}
    </g>
  )
}

/** Das nahe Ufer des Kanals: feuchte Erde, Trampelpfad, Taro, Blumen und Gras bis unter den Bildrand */
function Kanalufer({ st, u, oben }: { st: Flaeche['st']; u: number; oben: (x: number) => number }) {
  const zeilen = vorn(6, u - 26)
  const y = (x: number, d: number) => oben(x) + d
  return (
    <g>
      {zeilen.map((d, r) => (
        <g key={d}>
          <Fl d={st(71 + r * 9, 21 + r * 7, 0.85).map((q) => { const b = 38 + q.r * 40; return `M${z(q.x)} ${z(y(q.x, d + q.r * 6))}q${z(b * 0.4)} ${z(-4 - r)} ${z(b)} -0.6q${z(-b * 0.4)} ${z(4 + r)} ${z(-b)} 0.6z` }).join('')} f={r % 2 ? GRAS.schatten : mische(GRAS.grund, GRAS.schatten, 0.45)} />
          <Fl d={st(23 + r * 4, 33 + r * 5, 0.8).map((q) => graeser(q.x, q.x + 10 + r * 3, y(q.x, d + 7 + q.r * 5), 7 + r * 1.8, q.i, 0.8)).join('')} f={r % 2 ? GRAS.tief : GRAS.schatten} />
          <Fl d={st(29 + r * 4, 47 + r * 5, 0.6).map((q) => graeser(q.x, q.x + 9 + r * 3, y(q.x, d + 8 + q.r * 5), 6 + r * 1.6, q.i, 0.6)).join('')} f={GRAS.licht} />
        </g>
      ))}
      <Fl d={st(19, 91, 0.8).map((q) => fleck(q.x, y(q.x, 8 + Math.sin(q.x * 0.013) * 3), 19 + q.r * 10, 3.6, q.i, 10)).join('')} f={mische(ERDE.licht, GRAS.grund, 0.25)} />
      {/* Taro mit großen Herzblättern */}
      {st(118, 63, 0.75).map((q) => { const [x, b, g] = [q.x, y(q.x, 19 + q.r * 14), 0.9 + q.r * 0.6]; return <g key={q.i} data-fuss="Taro" transform={`translate(${z(x)} ${z(b)}) scale(${z(g)})`}><Li d="M0 0Q-3 -8 -9 -12M0 0Q0 -9 1 -16M0 0Q4 -7 10 -11M0 0Q-6 -3 -13 -5" f={GRAS.licht} b={1} /><Fl d="M-9 -12q-8 -1 -9 5q5 0 9 -5q1 -5 -3 -7q-2 3 3 7zM10 -11q8 -1 9 6q-6 0 -9 -6q-1 -5 4 -7q2 4 -4 7zM-13 -5q-7 0 -7 5q5 0 7 -5z" f={LAUB.schatten} /><Fl d="M1 -16q-8 -2 -7 -9q3 1 6 4q4 -5 8 -4q0 8 -7 9z" f={LAUB.grund} /><Fl d="M1 -16q0 -4 0 -5q4 -5 8 -4q0 8 -8 9z" f={LAUB.licht} /></g> })}
      {[P.rot.licht, N.weiss, P.ocker.licht].map((f, c) => <Fl key={c} d={st(43, 71 + c, 0.6).flatMap((q) => reihe(6, (k) => { const [x, b, w] = [q.x + (zufall(q.i + k) - 0.5) * 26, y(q.x, 12 + zufall(q.i * 3 + c) * (u - 46) + (zufall(q.i + k * 5) - 0.5) * 8), 1.2]; return `M${z(x - w)} ${z(b)}a${w} ${w} 0 1 0 ${2 * w} 0a${w} ${w} 0 1 0 ${-2 * w} 0z` })).join('')} f={f} />)}
    </g>
  )
}

interface Flaeche {
  h: Halt
  a: number
  e: number
  x0: number
  x1: number
  u: number
  da: (x: number) => number
  oben: (d?: number) => (x: number) => number
  flaeche: (o: (x: number) => number, n?: (x: number) => number) => string
  st: (schritt: number, saat: number, dichte?: number) => { x0: number; i: number; x: number; r: number }[]
}
/** Parks der Stadt: Teich mit Seerosen, Blumenwiese, Schachbrettpflaster oder Sportplatz */
function stadtfeld(art: Feldart, { h, a, e, x0, x1, u, da, oben, flaeche, st }: Flaeche) {
  if (art === 'see') {
    const S = stufen(mische(P.creme.schatten, N.betonS, 0.4))
    return (
      <>
        <Fl d={flaeche(oben(4))} f={S.licht} /><Fl d={flaeche(oben(6))} f={S.schatten} /><Fl d={flaeche(oben(8))} f={TEICH.schatten} /><Fl d={flaeche(oben(11))} f={TEICH.grund} /><Fl d={flaeche(oben(17), oben(21))} f={TEICH.licht} />
        {st(16, 2).map((q) => <Fl key={q.i} d={re(q.x, oben(4)(q.x), 0.9, 2.4)} f={S.tief} />)}
        <Stillwasser von={x0} bis={x1} u={u} kante={oben(4)} s={TEICH} art="see" saat={h.saat} />
        {st(470, 9).map((q) => { const y = Math.max(...[-12, 0, 12, 34].map((d) => oben(21)(q.x + d))) + 2; return <g key={q.i}>{[0, 13, 23].map((d, k) => <g key={d} transform={`translate(${z(q.x + d)} ${z(y + (k % 2) * 3)}) scale(${k ? 0.72 : 1})`}><Fl d="M-7 -1q1 -4 6 -4q3 0 4 -4q1 -2 3.4 -1.4l2.6 1.4l-2.6 0.6q0 8 -7 8.4q-5 0 -6.4 -1z" f={k ? P.ocker.licht : N.weiss} /><Fl d="M7.4 -9.6l3.4 1l-3.2 0.8z" f={P.terra.grund} /><circle cx="5.6" cy="-9" r="0.6" fill={N.dunkel} /></g>)}</g> })}
      </>
    )
  }
  if (art === 'blumen') {
    const farben = [P.rot.licht, P.ocker.licht, N.weiss, mische(P.rot.licht, P.blau.licht, 0.5), P.terra.licht]
    // zum Rand hin werden die Blumen einzeln und verlieren sich in der Wiese
    const beet = (r: number) => raster(x0, x1, 7, r * 9 + 1, 1, 0).filter((q) => da(q.x) > 0.22 + zufall(q.i * 3.7 + r * 1.9) * 0.6)
    return (
      <>
        <Fl d={flaeche(oben(4))} f={mische(GRAS.schatten, GRAS.grund, 0.55)} />
        {reihe(Math.max(6, Math.ceil((u - 6) / 9)), (r) => r).map((r) => <g key={r}><Fl d={beet(r).map((q) => { const y = oben(11 + r * 9)(q.x); return blattAuf(q.x, y, 262 + q.r * 16, 9 + r, 1.2) + blattAuf(q.x + 2, y, 285 - q.r * 30, 7, 1.2) }).join('')} f={[GRAS.grund, LAUB.grund, GRAS.licht][r % 3]} />{farben.map((f, k) => <Fl key={k} d={beet(r).filter((q) => Math.floor((q.x + r * 40) / 58) % 5 === k && q.r > 0.15).map((q) => { const y = oben(2 + r * 9)(q.x) + q.r * 3; const w = 1.5 + r * 0.35; return `M${z(q.x - w)} ${z(y)}a${z(w)} ${z(w)} 0 1 0 ${z(w * 2)} 0a${z(w)} ${z(w)} 0 1 0 ${z(-w * 2)} 0z` }).join('')} f={f} />)}</g>)}
        {st(120, 4).map((q) => <Fl key={q.i} d={`M${z(q.x)} ${z(oben(-7)(q.x))}q-3 -4 -4.6 -1q0 3 4.6 1q3 -4 4.6 -1q0 3 -4.6 1z`} f={q.r > 0.5 ? P.ocker.licht : N.weiss} />)}
      </>
    )
  }
  const S = art === 'pflaster' ? stufen(mische(P.creme.schatten, P.terra.licht, 0.25)) : stufen(mische(P.gruen.schatten, P.petrol.grund, 0.35))
  // nicht breiter als der Platz selbst: davor und dahinter bleibt Wiese
  const halb = art === 'pflaster' ? 396 : 316
  const [l, r] = [Math.max(a + 90, h.x - halb), Math.min(e - 90, h.x + halb)]
  if (x1 < l - 90 || x0 > r + 90) return null
  const y0 = 5
  const schraeg = (x: number, y: number) => x + (x - h.x) * ((y - y0) / 260)
  const L = (x: number, y: number) => `${z(schraeg(x, y))} ${z(y)}`
  const kachel = (r0: number, r1: number, i: number, n: number) => `M${L(i, r0)}L${L(i + n, r0)}L${L(i + n, r1)}L${L(i, r1)}z`
  const zeilen = [8, 12.5, 18.5, 26.5, 37, 50, 66]
  const [i0, i1] = [Math.floor((l - h.x) / 22) - 1, Math.ceil((r - h.x) / 22) + 1]
  /** Gras wächst in Zungen über den Rand, damit er nicht wie abgeschnitten aussieht */
  const saum = [l, r].map((k, n) => {
    const d = n ? 1 : -1
    return (
      <g key={n}>
        {[4, 10, 17, 25, 34, 44, 55].map((y, j) => <Fl key={y} d={fleck(schraeg(k, y + 5) + d * (4 + zufall(j * 2.3 + n) * 7), y + 5, 10 + zufall(j + n * 3) * 12, 3.2 + j * 0.45, h.saat + j)} f={[GRAS.grund, mische(GRAS.grund, GRAS.licht, 0.4)][j % 2]} />)}
        {[4, 9, 15, 22, 30, 39, 49, 60].map((y, j) => <Fl key={y} d={graeser(schraeg(k, y + 5) - 13, schraeg(k, y + 5) + 13, y + 7, 6 + j * 0.7, h.saat + j * 3 + n, 0.75)} f={j % 2 ? GRAS.schatten : GRAS.licht} />)}
      </g>
    )
  })
  if (art === 'pflaster') {
    // Jede Plattenreihe endet an einer anderen Stelle: So läuft das Pflaster in die Wiese aus
    const ende = (k: number, n: number) => (n ? r - 22 : l + 22) + (n ? 1 : -1) * Math.round(zufall(k * 3.1 + n * 7 + h.saat) * 4) * 11
    const reihen = zeilen.slice(0, -1).map((y, k) => ({ y, y1: zeilen[k + 1], k, l: ende(k, 0), r: ende(k, 1) }))
    return (
      <>
        <Fl d={reihen.map((q) => `M${L(q.l - 3, q.y)}L${L(q.r + 3, q.y)}L${L(q.r + 3, q.y1 + 1.6)}L${L(q.l - 3, q.y1 + 1.6)}z`).join('')} f={S.tief} o={0.5} />
        <Fl d={reihen.map((q) => `M${L(q.l, q.y)}L${L(q.r, q.y)}L${L(q.r, q.y1)}L${L(q.l, q.y1)}z`).join('')} f={S.grund} />
        <Fl d={reihen.map((q) => Array.from({ length: i1 - i0 }, (_, j) => { const x = h.x + (i0 + j) * 22; const [p, w] = [Math.max(x, q.l), Math.min(x + 22, q.r)]; return w > p && (i0 + j + q.k + 40) % 2 ? kachel(q.y, q.y1, p, w - p) : '' }).join('')).join('')} f={S.licht} />
        <Fl d={`M${L(reihen[0].l, 7)}L${L(reihen[0].r, 7)}L${L(reihen[0].r, 8.6)}L${L(reihen[0].l, 8.6)}z`} f={S.kante} />
        {/* Zugänge vom Gehweg, dazwischen ein Grünstreifen */}
        {[-176, -22, 132].map((d) => <g key={d}><Fl d={`M${L(h.x + d, -4)}h44L${L(h.x + d + 44, 8.8)}L${L(h.x + d, 8.8)}z`} f={S.grund} /><Fl d={`M${L(h.x + d + 22, -4)}h22L${L(h.x + d + 44, 2)}L${L(h.x + d + 22, 2)}zM${L(h.x + d, 2)}h22L${L(h.x + d + 22, 8.8)}L${L(h.x + d, 8.8)}z`} f={S.licht} /></g>)}
        {saum}
      </>
    )
  }
  // Sportplatz mit Linien; der Boden darf glatt sein (data-glatt: die Lückenprüfung lässt ihn aus)
  return (
    <g data-glatt>
      <Fl d={`M${L(l, 7)}L${L(r, 7)}L${L(r, u)}L${L(l, u)}z`} f={S.licht} />
      {/* Rand des Platzes: hellere Bahnen, Außenlinie, Büsche und Gras in den Fugen */}
      <Fl d={[[7, 13], [22, 33], [46, 62]].map(([o, n]) => `M${L(l, o)}L${L(r, o)}L${L(r, n)}L${L(l, n)}z`).join('')} f={mische(S.licht, S.grund, 0.35)} />
      <Li d={`M${L(h.x - 214, u)}L${L(h.x - 214, 9)}L${L(h.x + 214, 9)}L${L(h.x + 214, u)}`} f={P.ocker.licht} b={1.1} />
      <Fl d={raster(x0, x1, 23, 5, 0.7, 0).filter((q) => Math.abs(q.x - h.x) > 226 && q.x > l && q.x < r).map((q) => graeser(q.x, q.x + 7, 14 + q.r * 42, 5, q.i, 0.8)).join('')} f={GRAS.licht} />
      {[-262, 262].map((d, k) => h.x + d > l && h.x + d < r && <g key={d} data-ding transform={`translate(${z(h.x + d)} 27)`}><Fl d="M-32 -7h64v2.400h-64zM-32 -13h64v2h-64z" f={HOLZ.licht} /><Fl d="M-28 -13h2v14h-2zM26 -13h2v14h-2z" f={HOLZ.schatten} />{[-19, -4, 14].map((x, j) => <Mensch key={x} x={x} y={0} hemd={[P.rot.licht, P.ocker.licht, P.blau.licht, N.weiss][(j + k + h.saat) % 4]} hose={P.blau.schatten} pose="sitzt" saat={h.saat + j + k * 3} haar={(['kappe', 'lang', 'kurz'] as const)[j]} />)}</g>)}
      <Fl d={`M${L(Math.max(l, h.x - 190), 11)}L${L(Math.min(r, h.x + 190), 11)}L${L(Math.min(r, h.x + 190), u)}L${L(Math.max(l, h.x - 190), u)}z`} f={P.terra.grund} />
      <Fl d={[-190, 125.4].map((d) => `M${L(h.x + d, 17)}L${L(h.x + d + 64.6, 17)}L${L(h.x + d + 64.6, 44)}L${L(h.x + d, 44)}z`).join('')} f={P.petrol.grund} />
      <Fl d={raster(Math.max(x0, h.x - 180), Math.min(x1, h.x + 180), 19, 8, 0.8, 0).filter((q) => Math.abs(q.x - h.x) < 172).map((q) => `M${L(q.x, 15 + q.r * 44)}q9 -1.200 19 0.200q-8 1.400 -19 -0.200z`).join('')} f={P.terra.licht} o={0.55} />
      <Li d={`M${L(Math.max(l, h.x - 190), 11)}L${L(Math.min(r, h.x + 190), 11)}M${L(h.x, 11)}L${L(h.x, u)}`} f={N.weiss} b={1.3} />
      {Math.abs(h.x - (l + r) / 2) < 900 && <ellipse cx={h.x} cy="31" rx="46" ry="13" fill="none" stroke={N.weiss} strokeWidth="1.3" />}
      {[-190, 190].map((d) => <Li key={d} d={`M${L(h.x + d, 11)}L${L(h.x + d, u)}M${L(h.x + d, 17)}L${L(h.x + d * 0.66, 17)}L${L(h.x + d * 0.66, 44)}L${L(h.x + d, 44)}`} f={N.weiss} b={1.3} />)}
      {saum}
      <g data-ding transform={`translate(${z(h.x)} 4)`}><Basketball saat={h.saat} /></g>
    </g>
  )
}
