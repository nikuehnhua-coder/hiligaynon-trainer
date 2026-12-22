// Vordergrund unterhalb der Straße an Orten ohne Meer: Bänke, Beete, Wiese, Kiosk … und auf dem Land Reisfeldrand, Kanal,
// Zäune, Tiere. Jeder Halt bekommt eine eigene Folge; nichts steht zweimal nebeneinander. Fußlinie y = 0.
import type { ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { BAMBUS, BETON, blatt, EISEN, Fl, HOLZ, INNEN, INNEN_W, Li, re, reihe, STEIN, Steine, stufen, Text, Topf, z, zufall } from '../bauten/teile'
import { Bambuszaun, Carabao, Huhn, Reiher, Ziege } from './dorfleben'
import { ROHR, TEICH } from './land'
import { Banane, Baum, Busch, graeser, GRAS, Hund, LAUB, LAUB_KUEHL, LAUB_WARM, Mensch, Palme } from './natur'
import { Bank, ERDE, Fahrrad, Hydrant, Laterne, Tonne, Verkehrsschild } from './strasse'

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

const DINGE = {
  /* Stadt und Vorort */
  hecke: { b: 96, bild: (s) => <g><g transform="translate(-20 -8)"><Busch b={46} h={15} saat={s} bluete={[P.rot.licht, N.weiss, P.ocker.licht][s % 3]} /></g><g transform="translate(20 -7)"><Busch b={40} h={13} saat={s + 5} s={LAUB_KUEHL} /></g><Mauer b={86} saat={s} /></g> },
  bank: { b: 78, bild: (s) => <g><g transform="translate(-28 0)"><Busch b={20} h={13} saat={s} bluete={P.ocker.licht} /></g><Bank b={34} />{s % 2 === 0 && <Mensch x={5} y={2} hemd={P.petrol.licht} hose={P.holz.schatten} pose="sitzt" saat={s} haar="lang" />}<g transform="translate(28 1)"><Topf x={0} y={0} g={1.3} saat={s} art="schwert" /></g></g> },
  beet: { b: 88, y: 11, bild: (s) => <g><ellipse cx="0" cy="2" rx="40" ry="6" fill={STEIN.schatten} /><ellipse cx="0" cy="1" rx="38" ry="5" fill={P.holz.schatten} />{reihe(26, (i) => { const x = -34 + (i % 13) * 5.6; return <g key={i}><Fl d={blatt(x, 2 + (i > 12 ? 2 : 0), 250, 6, 2.4) + blatt(x, 2 + (i > 12 ? 2 : 0), 296, 6, 2.4)} f={LAUB.grund} /><circle cx={x} cy={(i > 12 ? 0 : -3) - (i % 3)} r="2" fill={[P.rot.licht, P.ocker.licht, N.weiss, P.terra.licht][(i + s) % 4]} /></g> })}</g> },
  baum: { b: 60, hoch: true, y: 18, bild: (s) => <g><Baum h={70} b={62} saat={s} frucht={s % 2 ? P.ocker.licht : undefined} s={[LAUB, LAUB_WARM, LAUB_KUEHL][s % 3]} scheibe /></g> },
  wiese: { b: 104, y: 14, bild: (s) => <g><Fl d={graeser(-50, 50, 2, 12, s, 0.55)} f={GRAS.schatten} /><Fl d={graeser(-48, 48, 4, 10, s + 3, 0.4)} f={GRAS.kante} /><Fl d={tupfen(94, 14, s, 3, 12, 1.5)} f={N.weiss} /><Fl d={tupfen(94, 11, s + 40, 4, 13, 1.4)} f={P.ocker.licht} /><Fl d={tupfen(94, 8, s + 80, 3, 11, 1.7)} f={P.rot.licht} />{[[-22, -20], [14, -25]].map(([x, y], i) => <path key={i} d={`M${x} ${y}q-4 -4 -4.6 0q0.4 3 4.6 1q4.2 2 4.6 -1q-0.6 -4 -4.6 0z`} fill={i ? P.ocker.licht : P.blau.licht} />)}</g> },
  kiosk: { b: 62, hoch: true, y: 15, bild: (s) => { const a = stufen([P.rot.grund, P.petrol.grund, P.blau.grund][s % 3]); return <g><Fl d="M-22 1h48l-6 3h-46z" f="#2c3a3a" o={0.25} /><Fl d={re(-19, -40, 38, 40)} f={a.grund} /><Fl d={re(-19, -40, 6, 40)} f={a.schatten} /><Fl d={re(-14, -32, 29, 16)} f={INNEN} /><Fl d={re(0, -30, 13, 13)} f={INNEN_W} />{[P.ocker.licht, N.weiss, P.gruen.licht, P.rot.licht].map((c, i) => <Fl key={i} d={re(-12 + i * 3, -30, 2.2, 3) + re(-12 + i * 3, -25, 2.2, 3)} f={c} />)}<Mensch x={7} y={-13} g={0.8} hemd={P.ocker.licht} hose={INNEN} haar="lang" saat={s} /><Fl d={re(-17, -16, 35, 2.4)} f={HOLZ.licht} /><Fl d={re(-11, -12, 23, 9)} f={N.weiss} /><Text x={0.5} y={-5} g={6.4} f={a.schatten} t={['SNACKS', 'COFFEE', 'NEWS'][s % 3]} />{reihe(6, (i) => <Fl key={i} d={`M${z(-22 + i * 7.4)} -42h7.4l${z(0.8 * (i - 2))} 8q-3.7 3 -7.4 0z`} f={i % 2 ? N.weiss : a.licht} />)}<Fl d={re(-22, -44, 44.6, 2.6)} f={a.kante} /></g> } },
  laterne: { b: 26, hoch: true, y: 10, bild: (s) => <g><Laterne h={66} />{s % 2 === 0 && <g transform="translate(9 2)"><Topf x={0} y={0} g={1.1} saat={s} bluete={P.rot.licht} /></g>}</g> },
  raeder: { b: 58, bild: (s) => <g><Li d="M-24 0v-7h9v7M-11 0v-7h9v7M2 0v-7h9v7M15 0v-7h9v7" f={EISEN.licht} b={1.1} /><g transform="translate(-10 0)"><Fahrrad f={[P.rot.grund, P.gruen.grund][s % 2]} /></g><g transform="translate(13 1)"><Fahrrad f={[P.blau.grund, P.ocker.grund][s % 2]} /></g></g> },
  tonne: { b: 30, y: 4, bild: (s) => <g><Tonne f={[P.gruen.grund, P.blau.grund][s % 2]} /><g transform="translate(12 0)"><Hydrant /></g></g> },
  schild: { b: 20, y: 2, hoch: true, bild: (s) => <Verkehrsschild art={(['kinder', 'tempo', 'park'] as const)[s % 3]} /> },
  rabatte: { b: 84, bild: (s) => <g>{reihe(5, (i) => <Fl key={i} d={reihe(7, (k) => blatt(-34 + i * 17, 2, 206 + k * 21, 15 - Math.abs(k - 3) * 1.4, 2.6)).join('')} f={(i + s) % 2 ? LAUB_KUEHL.schatten : LAUB.schatten} />)}{reihe(5, (i) => <Fl key={i} d={reihe(4, (k) => blatt(-33.4 + i * 17, 2, 226 + k * 29, 12, 1.6)).join('')} f={(i + s) % 2 ? LAUB_KUEHL.licht : LAUB_WARM.licht} />)}<Li d={reihe(9, (i) => `M${-40 + i * 9} 2a4.5 4.4 0 0 1 9 0`).join('')} f={N.weiss} b={1.2} /></g> },
  hund: { b: 40, bild: (s) => <g><Hund liegt={s % 2 === 0} f={[P.ocker.grund, P.holz.licht][s % 2]} /><Fl d={graeser(-18, 18, 3, 6, s, 0.5)} f={GRAS.schatten} /></g> },
  spielplatz: { b: 74, hoch: true, y: 15, bild: (s) => <g><Fl d="M-34 1h70l-5 3h-70z" f={ERDE.licht} /><Li d="M-26 1l7 -36l7 36M14 1l7 -36l7 36M-20 -34H22" f={P.blau.grund} b={2} /><Li d="M-7 -34l-3 24M-1 -34l-3 24M9 -34v24M15 -34v24" f={EISEN.licht} b={0.6} /><Fl d="M-11 -10h8v1.8h-8zM8 -10h8v1.8h-8z" f={P.rot.grund} /><Mensch x={-7} y={-3} g={0.72} hemd={P.ocker.licht} hose={P.blau.schatten} pose="sitzt" saat={s} /></g> },
  /* Provinz */
  zaun: { b: 90, bild: (s) => <g><Bambuszaun x0={-42} x1={42} h={14} saat={s} kreuz={s % 2 === 0} /><g transform="translate(26 -4)"><Busch b={24} h={14} saat={s} bluete={P.rot.licht} /></g></g> },
  reisrand: { b: 134, y: 24, bild: (s) => <g><Fl d="M-66 -20q30 -7 66 -3t66 1l4 26H-70z" f={mische(ERDE.grund, GRAS.schatten, 0.4)} /><Fl d="M-63 -17q30 -6 64 -3t62 1l4 26H-67z" f={mische(TEICH.licht, N.glas, 0.4)} /><Fl d="M-63 -17q30 -6 64 -3t62 1l0.6 3q-30 1 -62 -1t-65 3z" f={mische(TEICH.grund, LAUB_KUEHL.licht, 0.4)} />{[0, 1, 2].map((r) => <Fl key={r} d={reihe(15 - r, (i) => graeser(-60 + i * (8.4 + r * 0.6), -57 + i * (8.4 + r * 0.6), -10 + r * 8, 7 + r * 1.6, s + i + r, 1)).join('')} f={[LAUB_WARM.licht, GRAS.licht, GRAS.kante][r]} />)}<g transform="translate(34 -7)"><Reiher g={0.9} spiegel={s % 2 === 0} /></g></g> },
  kanal: { b: 108, y: 22, bild: (s) => <g><Fl d="M-54 -14q26 -5 54 -1t54 -1v5H-54z" f={BETON.licht} /><Fl d="M-54 -10q26 -5 54 -1t54 -1v13H-54z" f={TEICH.grund} /><Fl d="M-54 -10q26 -5 54 -1t54 -1v3q-26 -3 -54 1t-54 1z" f={TEICH.tief} /><Li d="M-40 -3h16M-10 -1h20M22 -4h14" f={TEICH.kante} b={0.8} /><Fl d="M-14 -17h26v3h-26zM-13 -14h3v13h-3zM8 -14h3v13H8z" f={HOLZ.licht} /><Fl d="M-14 -14h26v1.4h-26z" f={HOLZ.schatten} /><Fl d={graeser(-54, 54, 3, 9, s, 0.6)} f={GRAS.schatten} /></g> },
  bananen: { b: 52, hoch: true, y: 20, bild: (s) => <g><g transform="translate(-10 0)"><Banane h={50} saat={s} /></g><g transform="translate(13 3)"><Banane h={42} saat={s + 1} /></g></g> },
  palme: { b: 40, hoch: true, y: 20, bild: (s) => <g><Palme h={92} neig={s % 2 ? 12 : -12} saat={s} /><Fl d={graeser(-12, 12, 2, 9, s, 0.8)} f={GRAS.schatten} /></g> },
  carabao: { b: 76, y: 19, bild: (s) => <g><Carabao grast spiegel={s % 2 === 0} /><Fl d={graeser(-34, 34, 3, 8, s, 0.7)} f={GRAS.schatten} /></g> },
  huehner: { b: 66, bild: (s) => <g><g transform="translate(-18 0)"><Huhn f={N.weiss} /></g><g transform="translate(8 3)"><Huhn hahn f={P.terra.grund} spiegel /></g><Fl d={reihe(9, (i) => re(-10 + zufall(s + i) * 24, 1 + zufall(i * 3) * 4, 1.1, 0.8)).join('')} f={P.ocker.licht} /></g> },
  ziege: { b: 50, bild: (s) => <g><Ziege spiegel={s % 2 === 0} /><Li d="M-9 0v-6" f={HOLZ.licht} b={1.4} /><Fl d={graeser(-20, 20, 2, 7, s, 0.6)} f={GRAS.schatten} /></g> },
  meilenstein: { b: 28, y: 5, bild: (s) => <g><Fl d="M-7 0h15l-3 2h-14z" f="#2c3a3a" o={0.25} /><Fl d="M-6 0v-13q0 -5 6 -5t6 5v13z" f={P.ocker.licht} /><Fl d="M-6 0v-13q0 -5 6 -5q-3 1.4 -3 5v13z" f={P.ocker.grund} /><Fl d="M-6 -7h12v7h-12z" f={BETON.kante} /><Text x={0.4} y={-1.2} g={5.6} f={N.dunkel} t={String(12 + (s * 7) % 60)} /><Text x={0.4} y={-9} g={5} f={N.dunkel} t="KM" /></g> },
  wild: { b: 86, bild: (s) => <g><Fl d={graeser(-42, 42, 3, 15, s, 0.6)} f={GRAS.schatten} /><Fl d={graeser(-40, 40, 4, 12, s + 7, 0.5)} f={GRAS.licht} /><Fl d={reihe(5, (i) => { const x = -34 + i * 16; return `M${z(x)} 2q1 -10 ${z(1 + zufall(s + i) * 4)} -17l0.9 0.2q-3 8 -2.6 16.8z` }).join('')} f={LAUB.schatten} /><Fl d={reihe(5, (i) => { const x = -34 + i * 16 + 1 + zufall(s + i) * 4; return `M${z(x - 2)} -14q2 -6 4 0q0.6 4 -2 4t-2 -4z` }).join('')} f={[P.rot.licht, P.ocker.licht, P.terra.licht][s % 3]} /></g> },
  gemuese: { b: 92, y: 18, bild: (s) => <g>{[0, 1].map((r) => <g key={r} transform={`translate(${r * 5} ${r * 8 - 6})`}><Fl d="M-42 0q4 -5 10 -5h64q6 1 8 5z" f={ERDE.schatten} /><Fl d="M-34 -5h66q-2 2 -8 2h-52z" f={ERDE.licht} />{reihe(8, (i) => <Fl key={i} d={[200, 240, 270, 300, 340].map((w) => blatt(-32 + i * 9, -3, w, 7, 3)).join('')} f={(i + r + s) % 3 ? LAUB_WARM.grund : GRAS.licht} />)}</g>)}</g> },
  kokos: { b: 48, bild: (s) => <g><Fl d={tupfen(1, 1, s, 0, 0, 0.1)} f={HOLZ.grund} />{[[-10, 0], [-3, 0], [4, 0], [11, 0], [-6.6, -5], [0.4, -5], [7.4, -5], [-3, -10], [4, -10]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y - 3} r="3.8" fill={i % 3 ? P.gruen.grund : HOLZ.licht} /><path d={`M${x - 3.8} ${y - 3}a3.8 3.8 0 0 0 4.6 3.7a5 5 0 0 1 -2.6 -7.2a3.8 3.8 0 0 0 -2 3.5z`} fill={i % 3 ? P.gruen.schatten : HOLZ.schatten} /></g>)}</g> },
  rohrbund: { b: 76, y: 15, bild: (s) => <g>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${[-12, 12, 1][i]} ${[0, 0, -7][i]})`}><Fl d="M-20 0v-7h40v7z" f={ROHR.schatten} /><Li d="M-20 -1.2h40M-20 -3.4h40M-20 -5.6h40" f={ROHR.kante} b={1} /><Fl d={re(-9, -7.4, 2, 7.6) + re(8, -7.4, 2, 7.6)} f={P.terra.schatten} /></g>)}<Fl d={graeser(-36, 36, 2, 7, s, 0.5)} f={GRAS.schatten} /></g> },
  rohrrand: { b: 110, y: 26, bild: (s) => <g>{[0, 1, 2].map((r) => <Fl key={r} d={reihe(16, (i) => { const x = -52 + i * 6.8 + r * 2; return re(x - 0.8, -26 + r * 4, 1.6, 30) + [0, 1, 2].map((k) => blatt(x, -14 - k * 5 + r * 4, (k + i) % 2 ? 200 + zufall(i + k + s) * 40 : 340 - zufall(i + k + s) * 40, 13, 1.8)).join('') }).join('')} f={[ROHR.tief, ROHR.grund, ROHR.licht][r]} />)}</g> },
  mangokisten: { b: 70, bild: () => <g>{[[-20, 0], [0, 0], [20, 0], [-10, -9], [10, -9]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><Fl d={reihe(4, (k) => `M${-7.6 + k * 3.7} -8a2.4 2.2 0 1 0 4.8 0a2.4 2.2 0 1 0 -4.8 0z`).join('')} f={P.ocker.licht} /><Fl d="M-9 -8h18v8h-18z" f={HOLZ.licht} /><Fl d="M-9 -8h2.4v8h-2.4zM-9 -4.4h18v0.9h-18z" f={HOLZ.schatten} /></g>)}</g> },
  muscheln: { b: 64, bild: (s) => <g><Fl d="M-26 2q8 -14 24 -14.6q18 1 26 14.6z" f={P.creme.schatten} />{reihe(26, (i) => { const x = -20 + zufall(s + i) * 40; const y = 0 - zufall(i * 3 + s) * (12 - Math.abs(x) * 0.42); return <Fl key={i} d={`M${z(x - 3)} ${z(y)}q0 -4.4 3 -4.4t3 4.4q-3 1.6 -6 0z`} f={[N.weiss, P.creme.licht, ton(P.rot.licht, 0.12, 0.4), N.glas][i % 4]} /> })}<g transform="translate(26 2)"><Fl d="M-6 0l-1 -8h12l-1 8z" f={BAMBUS.grund} /><Fl d="M-7 -8h12v1.4h-12zM-6.4 -4.6h11v0.8h-11z" f={BAMBUS.schatten} /></g></g> },
  boot: { b: 84, y: 16, bild: (s) => { const a = stufen([P.blau.grund, P.rot.grund, P.gruen.grund][s % 3]); return <g><Fl d="M-38 1h80l-8 3h-70z" f="#2c3a3a" o={0.22} /><Fl d="M-40 -10q8 3 20 3h40q12 0 20 -3q-6 10 -16 11h-48q-10 -1 -16 -11z" f={a.grund} /><Fl d="M-40 -10q8 3 20 3h40q12 0 20 -3l-1.4 2.4q-8 2.6 -18.6 2.6h-40q-10 0 -18.6 -2.6z" f={N.weiss} /><Fl d="M-38 -7.4q4 7 14 8.4h10q-16 -2 -20 -7z" f={a.schatten} /><Li d="M-12 -12l32 6" f={HOLZ.licht} b={1.4} /></g> } },
} satisfies Record<string, Ding>
export type Vorn = keyof typeof DINGE

const STADT: Vorn[] = ['hecke', 'laterne', 'bank', 'wiese', 'kiosk', 'beet', 'baum', 'raeder', 'rabatte', 'spielplatz', 'hund', 'tonne']
const VORORT: Vorn[] = ['wiese', 'bank', 'baum', 'hecke', 'hund', 'bananen', 'rabatte', 'laterne', 'huehner', 'beet', 'zaun', 'meilenstein']
const LAND: Vorn[] = ['reisrand', 'zaun', 'wild', 'carabao', 'palme', 'gemuese', 'huehner', 'meilenstein', 'kanal', 'bananen', 'ziege', 'kokos']
type Halt = { x: number; prov: number; saat: number; vorn?: Vorn[] }
type Kante = { kante: (x: number) => number; g: number[]; sand: (x: number) => number }
interface Gesetzt { name: Vorn; x: number; y: number; saat: number }

/** Plant die ganze Linie von links nach rechts: Es kommt immer das Ding, das am längsten nicht dran war. */
function plane(halte: Halt[], v: Kante): Gesetzt[] {
  const zuletzt = new Map<Vorn, number>()
  const aus: Gesetzt[] = []
  let n = 0
  halte.forEach((h, i) => {
    const [a, e] = [i ? v.g[i - 1] : h.x - 560, i < v.g.length ? v.g[i] : h.x + 560]
    const liste = h.prov > 0.6 ? LAND : h.prov > 0.08 ? VORORT : STADT
    const eigen = [...(h.vorn ?? [])]
    let x = a + 10 + zufall(h.saat) * 24
    while (x < e - 24) {
      const passt = (q: Vorn) => { const d: Ding = DINGE[q]; const m = x + d.b / 2; return x + d.b < e - 4 && !(d.hoch && Math.abs(m - h.x) < d.b / 2 + 142) }
      // eigene Wünsche der Station dort, wo man sie an der Haltestelle sieht
      const wunsch = x > h.x - 250 ? eigen.find(passt) : undefined
      const wahl = wunsch ?? liste.filter((q) => passt(q) && !eigen.includes(q)).sort((p, q) => (zuletzt.get(p) ?? -9 - zufall(h.saat + liste.indexOf(p)) * 9) - (zuletzt.get(q) ?? -9 - zufall(h.saat + liste.indexOf(q)) * 9))[0]
      if (!wahl) { x += 30; continue }
      if (wunsch) eigen.splice(eigen.indexOf(wunsch), 1)
      const d: Ding = DINGE[wahl]
      const m = x + d.b / 2
      const y = (d.y ?? 13) + (d.y === undefined ? (zufall(h.saat + n * 3) - 0.4) * 7 : 0)
      // nur auf festem Boden: genug Abstand zum Wasser
      if (Math.min(v.kante(m - d.b / 2), v.kante(m), v.kante(m + d.b / 2)) < y + 12 || v.sand(m) > 0.12) { x += 34; continue }
      aus.push({ name: wahl, x: m, y, saat: h.saat + n * 3 })
      zuletzt.set(wahl, ++n)
      x += d.b + 14 + zufall(h.saat + n * 5) * 46
    }
  })
  return aus
}
const PLAENE = new WeakMap<object, Gesetzt[]>()

export function Vordergrund({ halte, v, von, bis }: { halte: Halt[]; v: Kante; von: number; bis: number }) {
  let plan = PLAENE.get(halte)
  if (!plan) PLAENE.set(halte, (plan = plane(halte, v)))
  return <g>{plan.map((q, i) => q.x > von - 75 && q.x < bis + 75 && <g key={i} transform={`translate(${z(q.x)} ${z(q.y)})`}>{DINGE[q.name].bild(q.saat)}</g>)}</g>
}
