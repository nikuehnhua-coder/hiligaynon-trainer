// Wahrzeichen der Linie 4, zweite Fassung: Krabbenskulptur (Roxas City), Hängebrücke über dem Fluss (Dao), Weidehügel (Dumarao).
// Im Einzelnen frei gestaltet. Regeln: STIL.md, Abschnitte „Fels und Wasser“ und „Standfest“.
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { BAMBUS, BETON, EISEN, Fl, HOLZ, INNEN, INNEN_W, LAMPE, Li, re, reihe, stufen, z, zufall, type Stufen } from '../bauten/teile'
import { Band, Boden } from './bauteile-wz'
import { Schwimmend } from './boote'
import { Bambus, Bambuszaun, Reiher } from './dorfleben'
import { Farn, Felsblock, FELS_NASS, FELS_TROCKEN } from './fels'
import { Brueckengelaender, Flusslauf } from './flusslauf'
import { rausch } from './kontur'
import { Banane, Baum, Busch, GRAS, graeser, LAUB, LAUB_KUEHL, Mensch, Palme } from './natur'
import { Kubo } from './provinz'
import { NurTag } from './spaet'
import { ROT, W } from './wahrzeichen'

const PETROL = stufen(P.petrol.grund)
const WEG = stufen(mische(P.ocker.licht, P.holz.licht, 0.42))
type P3 = [number, number, number]

/** Trampelpfad als Band: Stützpunkte [x, y, Breite], von oben nach unten; Ränder ausgefranst, Gras wächst hinein */
export function Trampelpfad({ p, saat = 1 }: { p: P3[]; saat?: number }) {
  const m = p.slice(1).flatMap((b, i) => reihe(8, (k): P3 => { const a = p[i]; const t = k / 8; const u = t * t * (3 - 2 * t); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] })).concat([p[p.length - 1]])
  const rand = (v: number, d: number) => m.map(([x, y, w], i): [number, number] => [x + v * (w / 2 + d + (rausch(i * 3.1, 5, saat + v) - 0.5) * w * 0.42), y])
  const band = (d: number) => 'M' + [...rand(-1, d), ...rand(1, d).reverse()].map(([x, y]) => `${z(x)} ${z(y)}`).join('L') + 'z'
  return (
    <g>
      <Fl d={band(1.6)} f={mische(WEG.schatten, GRAS.schatten, 0.45)} /><Fl d={band(0)} f={WEG.grund} /><Fl d={band(-2.4)} f={WEG.licht} />
      <Fl d={m.filter((_, i) => i % 3 === 1).map(([x, y, w], i) => re(x - w * 0.3 + zufall(saat + i) * w * 0.4, y, 1.6 + w * 0.09, 0.9)).join('')} f={WEG.schatten} />
      <Fl d={m.filter((_, i) => i % 2 === 0).map(([x, y, w], i) => { const v = i % 2 ? 1 : -1; return graeser(x + v * (w / 2 + 1) - 3.5, x + v * (w / 2 + 1) + 3.5, y + 1.4, 3 + w * 0.16, saat + i, 0.9) }).join('')} f={GRAS.schatten} />
    </g>
  )
}

/** Zebu-Rind; Füße bei y = 0 */
const Rind = ({ x, y, g, f, v = 1, frisst }: { x: number; y: number; g: number; f: string; v?: 1 | -1; frisst?: boolean }) => {
  const s = stufen(f)
  return (
    <g transform={`translate(${x} ${y}) scale(${g * v} ${g})`}>
      <Fl d="M-17 0.600q17 -3 33 0l-5 1.800h-24z" f={LAUB.tief} o={0.45} />
      <Fl d="M-9 -9h3.200l-0.600 9h-2.400zM7 -9h3.200l-0.500 9h-2.400z" f={s.tief} /><Fl d="M-14.500 -11h4.200l-1 5l0.500 6h-2.700l-0.300 -6zM10.500 -10h3.600l-0.400 10h-2.700z" f={s.schatten} /><Fl d="M-13.500 -1.200h2.700v1.200h-2.700zM11 -1.200h2.700v1.200h-2.700zM-9 -1.200h2.400v1.200h-2.400zM7.300 -1.200h2.400v1.200h-2.400z" f={HOLZ.dunkel} />
      <Fl d="M-16 -19q2 -3 8 -3q8 1 14 -1q3 -4.500 7 -2q3 2 3.500 6q0 7 -4 10.500q-9 2.500 -18 0.500q-7 1 -9.500 -3q-2 -4 -1 -8z" f={s.grund} /><Fl d="M-16 -19q2 -3 8 -3q8 1 14 -1q3 -4.500 7 -2q1.500 1 2.400 2.800q-4 -1.600 -7 1.400q-10 2 -18 0.800q-4 0 -6.900 3.400q0 -1.200 0.500 -2.400z" f={s.licht} /><Fl d="M-15.500 -11q12 5 28 0.500l-0.500 2q-9 2.500 -18 0.500q-7 1 -9.500 -3z" f={s.schatten} />
      {frisst ? <g transform="rotate(62 14 -17)"><RindKopf s={s} /></g> : <RindKopf s={s} />}
      <Li d="M-16 -19q-3.600 3 -2.600 11" f={s.schatten} b={1.100} /><Fl d="M-19.600 -9h2.200l-0.600 4.400z" f={HOLZ.dunkel} />
    </g>
  )
}
const RindKopf = ({ s }: { s: Stufen }) => <g><Fl d="M12 -22q3 -3 6 -3.500q4 0 5 2l3.500 5.500q0 2.500 -2.500 2.800q-3 0 -5 -2q-2.500 4 -5.500 5.500z" f={s.grund} /><Fl d="M23.500 -17l3 -1q0 2.500 -2.500 2.800q-1.800 0 -3.200 -0.700z" f={s.tief} /><Fl d="M17 -25q-1 -4 1.500 -6q0 3.500 2 5.400zM21 -25q1.500 -3 4 -3.600q-1.500 2.500 -1.800 4.600z" f={P.creme.licht} /><Fl d="M16.500 -23.500l-5 0.800q2.500 2.800 5.500 1.500z" f={s.schatten} /><circle cx="21" cy="-20.600" r="0.800" fill={N.dunkel} /></g>

/* ---------------- Roxas City: Fischmarkthalle, auf dem Dach eine geschweißte, bemalte Krabbe ---------------- */
const seg = (x0: number, y0: number, w0: number, x1: number, y1: number, w1: number) => { const l = Math.hypot(x1 - x0, y1 - y0) || 1; const [nx, ny] = [-(y1 - y0) / l / 2, (x1 - x0) / l / 2]; return `M${z(x0 + nx * w0)} ${z(y0 + ny * w0)}L${z(x1 + nx * w1)} ${z(y1 + ny * w1)}L${z(x1 - nx * w1)} ${z(y1 - ny * w1)}L${z(x0 - nx * w0)} ${z(y0 - ny * w0)}z` }
function Krabbenskulptur() {
  const k = stufen(mische(P.rot.grund, P.terra.grund, 0.5))
  const rost = mische(P.terra.schatten, P.holz.schatten, 0.5)
  // Beine: Ansatz, Knie, Fuß auf dem Dach
  const beine = [[33, -101, 60, -117, 92, -78], [30, -97, 52, -108, 73, -68], [24, -93, 40, -100, 55, -78]]
  const panzer = 'M0 -128L9 -129L13 -125L20 -128L24 -123.500L31 -125L34 -120L41 -120.500L43 -115.500L55 -113L44 -106Q38 -95 20 -91Q8 -89 0 -89Q-8 -89 -20 -91Q-38 -95 -44 -106L-55 -113L-43 -115.500L-41 -120.500L-34 -120L-31 -125L-24 -123.500L-20 -128L-13 -125L-9 -129z'
  return (
    <g>
      {/* Stahlgestell: Schwelle auf dem Dachfirst, Stützen, Streben */}
      <Fl d={re(-46, -80, 92, 5)} f={EISEN.schatten} /><Fl d={re(-46, -80, 92, 1.300)} f={EISEN.licht} /><Fl d={re(-28, -96, 4, 17) + re(24, -96, 4, 17) + re(-2, -92, 4, 13)} f={EISEN.grund} /><Li d="M-26 -80L0 -92L26 -80M-26 -92L-44 -79M26 -92L44 -79" f={EISEN.schatten} b={1.500} /><Fl d={re(-31, -77, 10, 5) + re(21, -77, 10, 5)} f={BETON.grund} />
      {/* Abspannseile */}
      <Li d="M-46 -112L-104 -66M46 -112L108 -66" f={EISEN.grund} b={0.7} />
      {([-1, 1] as const).map((v) => {
        const s = v < 0 ? { a: k.schatten, b: k.tief, c: k.grund } : { a: k.grund, b: k.schatten, c: k.licht }
        return (
          <g key={v}>
            {beine.map(([x0, y0, x1, y1, x2, y2], i) => <g key={i}><Fl d={seg(v * x0, y0, 7, v * x1, y1, 5.4) + seg(v * x1, y1, 5.6, v * x2, y2, 1.8)} f={s.a} /><Fl d={seg(v * x0, y0 + 1.8, 2.6, v * x1, y1 + 1.6, 1.800) + seg(v * (x1 - 1.4), y1 + 1, 2, v * (x2 - 0.6), y2, 0.6)} f={s.b} /><circle cx={v * x1} cy={y1} r="3.300" fill={s.c} /><circle cx={v * x1} cy={y1} r="1.100" fill={EISEN.schatten} /><Fl d={re(v * x2 - 4, y2 - 0.6, 8, 2.4)} f={EISEN.grund} /></g>)}
            {/* Scherenarm: zwei Glieder mit Schraubgelenk, darauf die Schere */}
            <Fl d={seg(v * 34, -113, 10, v * 60, -127, 9) + seg(v * 60, -127, 10, v * 57, -141, 9)} f={s.a} /><Fl d={seg(v * 34, -110, 3.400, v * 60, -124, 3)} f={s.b} /><circle cx={v * 60} cy="-128" r="5" fill={s.c} /><circle cx={v * 60} cy="-128" r="1.700" fill={EISEN.schatten} />
            <g transform={`translate(${v * 56} -140) scale(${v * (v > 0 ? 1.08 : 0.94)} ${v > 0 ? 1.08 : 0.94}) rotate(-20)`}>
              <Fl d="M-7 2Q-14 -10 -8 -22Q-4 -34 8 -42Q8 -33 4.500 -26L6 -24L3 -21.500L4.500 -18L2 -16Q8 -18 10 -24L12.500 -23.500L12 -28L15 -28.500Q16 -35 14 -40Q22 -30 19 -16Q15 -1 4 3Q-2 5 -7 2z" f={s.a} /><Fl d="M-7 2Q-14 -10 -8 -22Q-4 -34 8 -42Q-2 -28 -3.500 -16Q-4 -5 1 3.600Q-4 4 -7 2z" f={s.b} /><Fl d="M14 -40Q22 -30 19 -16Q15 -1 4 3Q13 -6 14.500 -18Q16.500 -30 14 -40z" f={s.c} />
              <Fl d="M8 -42Q8 -37 6.600 -33L3 -36zM14 -40Q16.600 -36 17.300 -32L15.300 -31Q15.400 -36 14 -40z" f={P.creme.schatten} /><Li d="M-9.500 -10Q2 -6 15 -9" f={k.tief} b={0.8} /><circle cx="3" cy="-3" r="1.200" fill={EISEN.schatten} />
            </g>
          </g>
        )
      })}
      {/* Panzer aus gewölbten Blechen: Nähte, Nieten, Furchen, ausgeblichene Stellen */}
      <Fl d={panzer} f={k.grund} /><Fl d="M0 -89Q-8 -89 -20 -91Q-38 -95 -44 -106L-55 -113L-43 -115.500L-41 -120.500L-34 -120L-31 -125Q-38 -108 -20 -99Q0 -93 30 -96Q26 -92.500 20 -91Q8 -89 0 -89z" f={k.schatten} /><Fl d="M13 -125L20 -128L24 -123.500L31 -125L34 -120L41 -120.500L43 -115.500L55 -113L44 -106Q36 -117 13 -120.500z" f={k.licht} /><Fl d="M9 -129L13 -125L20 -128L24 -123.500L31 -125L34 -120L41 -120.500L43 -115.500L55 -113L44.500 -113.600L39.500 -118.600L32.600 -118.400L29.600 -122.800L23 -121.600L19 -125.800L12.600 -123z" f={k.kante} />
      <Li d="M-15 -117Q-9 -108 -13 -100M15 -117Q9 -108 13 -100M-11 -108.500Q0 -105 11 -108.500M-34 -113Q-26 -109 -22 -102M34 -113Q26 -109 22 -102" f={k.tief} b={1.300} /><Li d="M0 -127V-109M-42 -108H-24M24 -108H42" f={k.schatten} b={0.7} />
      <Fl d={reihe(9, (i) => `M${z(-36 + i * 9)} ${z(-97.500 + Math.abs(i - 4) * -1.500)}a0.900 0.900 0 1 0 0.100 0z`).join('')} f={k.dunkel} /><Fl d="M20 -114l8 -1.500l3 3l-4 3.500l-7 -1zM-29 -119l6 -1l2 3l-5 1.500z" f={mische(k.licht, P.creme.licht, 0.45)} /><Fl d="M-24 -91.500v6.500l1.600 -1v-5zM25 -92v7.500l1.500 -2v-6zM5 -89.500v4l1.300 0v-4z" f={rost} /><Fl d="M-41 -106l5 2l-1 3zM40 -104l-6 2.500l1.500 1.500z" f={rost} />
      {/* Mundplatten und kurze Stielaugen aus dunklem Glas */}
      <Fl d="M-8 -92h16l-2 5h-12z" f={k.tief} /><Li d="M0 -92v5" f={k.dunkel} b={0.8} />{[-1, 1].map((v) => <g key={v}><Fl d={`M${v * 5} -127l${v * 1.500} -6h${v * 3}l${v * 0.500} 6z`} f={k.schatten} /><Fl d={`M${v * 5.500} -133q0 -3.600 ${v * 2.800} -3.600t${v * 2.600} 3.600z`} f={N.dunkel} /><Fl d={re(v * 8 - 0.200, -135.600, 1.200, 1)} f={N.glas} /></g>)}
      {/* Strahler, die nachts an der Skulptur hinaufleuchten */}
      {[-38, 38].map((x) => <g key={x}><Fl d={re(x - 3, -83.500, 6, 4)} f={EISEN.dunkel} /><Fl d={re(x - 2.200, -84.400, 4.400, 1.400)} f={LAMPE} /></g>)}
    </g>
  )
}
export function RoxasKrabbe() {
  const k = stufen(mische(P.rot.grund, P.terra.grund, 0.45))
  const s = stufen(mische(P.petrol.licht, P.creme.licht, 0.5))
  return (
    <g>
      <Boden l={-112} r={114} />
      <g transform="translate(-122 0)"><Palme h={108} neig={-12} saat={2} /></g><g transform="translate(126 0)"><Palme h={120} neig={12} saat={5} /></g>
      {/* offene Halle mit Wellendach */}
      <g data-dunkel=""><Fl d={re(-94, -66, 190, 66)} f={INNEN_W} /><Fl d={re(-94, -66, 190, 20)} f={INNEN} o={0.6} /></g>
      {reihe(5, (i) => <g key={i}><Fl d={re(-86 + i * 37, -46, 28, 20)} f={mische(P.petrol.schatten, N.dunkel, 0.3)} /><Fl d={reihe(4, (q) => `M${-83 + i * 37 + q * 6.6} ${-38 + (q % 2) * 5}q3 -2.6 5 0l1.6 -1.2v2.4l-1.6 -1q-2 2 -5 -0.2z`).join('')} f={[P.ocker.licht, P.rot.licht, N.weiss][i % 3]} /></g>)}
      {reihe(6, (i) => <g key={i}><Li d={`M${-78 + i * 31} -66v12`} f={EISEN.licht} b={0.8} /><circle cx={-78 + i * 31} cy="-52" r="2.8" fill={LAMPE} /></g>)}
      <Fl d={reihe(6, (i) => re(-97 + i * 38, -68, 6, 68)).join('')} f={W.licht} /><Fl d={reihe(6, (i) => re(-97 + i * 38, -68, 2, 68)).join('')} f={W.schatten} />
      <Fl d={reihe(6, (i) => `M${z(-110 + i * 36.8)} -62q18.4 -30 36.8 0z`).join('')} f={s.grund} /><Fl d={reihe(6, (i) => `M${z(-110 + i * 36.8)} -62q18.4 -30 36.8 0h-7q-13 -20 -29.8 0z`).join('')} f={s.kante} /><Fl d={reihe(6, (i) => reihe(3, (q) => `M${z(-100 + i * 36.8 + q * 8.400)} -62v${[-9, -13, -10][q]}h1v${[9, 13, 10][q]}z`).join('')).join('')} f={s.schatten} o={0.7} />
      <Krabbenskulptur />
      <Fl d={re(-112, -65, 226, 5)} f={PETROL.grund} /><Fl d={re(-112, -65, 226, 1.4)} f={PETROL.kante} />
      <Band x={0} y={-65.5} t="SEAFOOD CAPITAL" g={9} s={ROT} />
      {/* Stände mit Muscheln, Eis, Grill */}
      {[-74, -36, 38, 76].map((x, i) => <g key={x} transform={`translate(${x} 0)`}><Fl d="M-15 -14h30l-3 14h-24z" f={[P.petrol.grund, P.ocker.grund, P.blau.grund, P.rot.grund][i]} /><Fl d="M-16 -16h32v3h-32z" f={W.kante} /><Fl d={reihe(6, (q) => `M${-14 + q * 4.7} -16a2.4 2.6 0 0 1 4.8 0z`).join('')} f={[P.creme.licht, k.grund, N.weiss, P.terra.licht][i]} /><Mensch halb x={2} y={-8.200} g={0.74} hemd={[P.ocker.licht, N.weiss, P.rot.licht, P.petrol.licht][i]} hose={P.blau.schatten} haar={(['hut', 'kappe', 'zopf', 'lang'] as const)[i]} saat={i + 1} /></g>)}
      <Mensch x={-100} y={5} hemd={P.rot.licht} hose={P.petrol.schatten} haar="lang" last="tasche" saat={3} /><Mensch x={100} y={5} hemd={P.ocker.licht} hose={P.blau.schatten} haar="kappe" pose="winkt" saat={7} />
    </g>
  )
}

/* ---------------- Dao: Hängebrücke von Steilufer zu Steilufer, darunter der Fluss ---------------- */
export function DaoBruecke() {
  const OBEN = -62
  const y = (x: number) => OBEN + 9 * (1 - (x / 68) ** 2)
  const seil = (x: number) => OBEN - 26 - 58 * (x / 68) ** 2
  const bohle = (d: number) => 'M' + reihe(18, (i) => { const x = -68 + i * 8; return `${z(x)} ${z(y(x) + d)}` }).join('L')
  const turm = (x: number) => (
    <g key={x}>
      <Fl d={re(x - 17, OBEN - 5, 34, 12)} f={BETON.grund} /><Fl d={re(x - 17, OBEN - 5, 34, 2)} f={BETON.kante} /><Fl d={re(x - 17, OBEN - 5, 5, 12)} f={BETON.schatten} />
      <Fl d={re(x - 12, -148, 7, 82) + re(x + 5, -148, 7, 82)} f={P.rot.grund} /><Fl d={re(x - 12, -148, 2.400, 82) + re(x + 5, -148, 2.400, 82)} f={P.rot.schatten} /><Fl d={re(x - 3 - 3, -148, 1.200, 82) + re(x + 10.800, -148, 1.200, 82)} f={P.rot.licht} />
      <Li d={`M${x - 6} -122l12 20M${x + 6} -122l-12 20`} f={P.rot.schatten} b={1.800} /><Fl d={re(x - 14, -126, 28, 4) + re(x - 14, -101, 28, 4)} f={P.rot.licht} /><Fl d={re(x - 14, -122.600, 28, 1) + re(x - 14, -97.600, 28, 1)} f={P.rot.schatten} />
      <Fl d={re(x - 15, -150, 30, 5)} f={P.rot.licht} /><Fl d={`M${x - 17} -150L${x} -160L${x + 17} -150z`} f={PETROL.grund} /><Fl d={`M${x} -160L${x + 17} -150h-9z`} f={PETROL.licht} />
      <circle cx={x} cy="-92" r="1.900" fill={LAMPE} />
    </g>
  )
  // Verankerung: Betonblock steckt im Hang, Seil läuft in den Schuh
  const anker = (v: number) => <g key={v}><Fl d={`M${v * 120} -60h${v * 16}l${v * 4} 17h${v * -24}z`} f={BETON.grund} /><Fl d={`M${v * 120} -60h${v * 16}l${v * 0.600} 2.200h${v * -17.200}z`} f={BETON.kante} /><Fl d={`M${v * 124} -63h${v * 7}v4h${v * -7}z`} f={EISEN.schatten} /><Fl d={graeser(v * 128 - 13, v * 128 + 13, -42, 7, 4 + v, 1.200)} f={LAUB.schatten} /></g>
  return (
    <g>
      <Fl d="M-120 -20q10 -20 40 -20h160q30 2 40 20z" f={LAUB_KUEHL.grund} />
      {[[-46, 44, 3], [-8, 40, 7], [30, 46, 5]].map(([x, b, k]) => <g key={x} transform={`translate(${x} -24)`}><Busch b={b} h={15 + (k % 3) * 3} saat={k} /></g>)}
      <g transform="translate(-112 -58)"><Baum h={82} b={74} saat={6} frei /></g><g transform="translate(116 -56)"><Bambus h={92} b={42} n={8} saat={4} /></g>
      {/* Steilufer: oben Gras, zum Fluss hin Fels */}
      <Fl d="M-172 8q2 -14 12 -26q8 -16 24 -26q14 -13 34 -16q24 -4 50 -2q6 30 2 70z" f={LAUB.grund} /><Fl d="M-172 8q2 -14 12 -26q8 -16 24 -26q10 -9 22 -13q-16 18 -22 34q-6 14 -6 31z" f={LAUB.schatten} />
      <Fl d="M174 8q-2 -14 -12 -26q-8 -16 -24 -26q-14 -13 -34 -16q-24 -4 -50 -2q-6 30 -2 70z" f={LAUB.grund} /><Fl d="M174 8q-2 -14 -12 -26q-8 -16 -24 -26q-14 -13 -34 -16q18 14 26 32q8 16 8 36z" f={LAUB.licht} />
      <Flusslauf saat={7} links={[[-44, -28], [-50, -12], [-60, 6], [-94, 37]]} rechts={[[42, -28], [50, -12], [64, 6], [126, 37]]} />
      {([[-60, -6, 34, 57, 5], [-80, 4, 44, 58, 9], [-98, 10, 30, 36, 13]] as const).map(([x, fy, b, h, k]) => <Felsblock key={k} x={x} y={fy} b={b} h={h} saat={k} s={k === 5 ? FELS_NASS : FELS_TROCKEN} moos={0.8} />)}
      {([[60, -6, 34, 57, 6], [81, 5, 46, 60, 11], [102, 12, 32, 38, 15]] as const).map(([x, fy, b, h, k]) => <Felsblock key={k} x={x} y={fy} b={b} h={h} saat={k} s={k === 6 ? FELS_NASS : FELS_TROCKEN} moos={0.8} />)}
      {([[-64, -40, 0.9, 1], [-84, -26, 1, -1], [66, -36, 0.9, -1], [92, -28, 1, 1], [-100, -8, 0.9, 0], [104, -8, 0.9, 0]] as const).map(([x, fy, g, v], i) => <Farn key={i} x={x} y={fy} g={g} v={v} saat={i * 3 + 1} />)}
      <Fl d={graeser(-126, -52, OBEN + 3, 8, 3, 1) + graeser(52, 126, OBEN + 3, 8, 6, 1)} f={LAUB.kante} />
      <Fl d={graeser(-114, -58, 11, 9, 12, 0.7) + graeser(62, 120, 13, 9, 15, 0.7)} f={GRAS.schatten} /><Fl d={graeser(-112, -66, 13, 7, 22, 0.8) + graeser(72, 118, 15, 7, 25, 0.8)} f={GRAS.licht} />
      {/* Wege: von den Brückenenden über die Hügel hinunter zur Straße */}
      <Trampelpfad saat={3} p={[[-84, -61, 7], [-112, -50, 8], [-132, -34, 9], [-124, -14, 11], [-134, 11, 14]]} /><Trampelpfad saat={8} p={[[84, -61, 7], [114, -48, 8], [140, -32, 9], [132, -12, 11], [146, 13, 14]]} />
      {anker(-1)}{anker(1)}
      {[-68, 68].map(turm)}
      {/* Tragseile, Hänger, Bohlen */}
      <path d={'M-128 -61L-68 -148' + reihe(35, (i) => { const x = -68 + i * 4; return `L${z(x)} ${z(seil(x) - 2)}` }).join('') + 'L68 -148L128 -61'} fill="none" stroke={EISEN.schatten} strokeWidth="2.400" /><Li d={reihe(15, (i) => { const x = -58.800 + i * 8.400; return `M${z(x)} ${z(seil(x) - 1)}V${z(y(x))}` }).join('')} f={EISEN.grund} b={1} />
      <Fl d={re(-92, OBEN - 2.500, 26, 4.500) + re(66, OBEN - 2.500, 26, 4.500)} f={HOLZ.licht} /><Fl d={re(-92, OBEN + 1.200, 26, 1.600) + re(66, OBEN + 1.200, 26, 1.600)} f={HOLZ.tief} />
      <path d={bohle(3)} fill="none" stroke={HOLZ.tief} strokeWidth="3.600" /><path d={bohle(0)} fill="none" stroke={HOLZ.licht} strokeWidth="4" strokeDasharray="5 1.300" /><path d={bohle(-14)} fill="none" stroke={BAMBUS.licht} strokeWidth="1.300" /><path d={bohle(-8)} fill="none" stroke={BAMBUS.schatten} strokeWidth="0.800" />
      <Mensch x={-38} y={y(-38) - 1} hemd={P.ocker.licht} hose={P.blau.schatten} haar="hut" last="korb" pose="geht" saat={3} /><Mensch x={10} y={y(10) - 1} hemd={P.rot.licht} hose={P.petrol.schatten} haar="lang" pose="winkt" saat={5} /><Mensch x={34} y={y(34) - 1} g={0.8} hemd={P.petrol.licht} hose={P.blau.schatten} pose="geht" saat={7} /><Mensch x={-126} y={-14} g={0.95} hemd={P.blau.licht} hose={P.holz.schatten} haar="kappe" pose="geht" saat={9} />
      {/* Einbaum im Fluss, Reiher im Flachen, Bananen am Hang */}
      <NurTag><g transform="translate(10 2) scale(0.720)"><Schwimmend art="klein" von={-26} bis={26} f={P.holz.grund} tiefe={6}><Mensch x={12} y={-3} hemd={P.rot.licht} hose={P.petrol.schatten} haar="hut" pose="winkt" saat={8} /><Li d="M15.500 -33l11 41" f={HOLZ.licht} b={1.500} /><Fl d="M-40 -9q8 4 40 4t40 -4q-6 11 -14 11h-50q-10 0 -16 -11z" f={P.holz.grund} /><Fl d="M-40 -9q8 4 40 4t40 -4l-1.500 2.600q-8 4 -38.500 4t-38.500 -4z" f={P.holz.licht} /></Schwimmend></g></NurTag>
      <g transform="translate(-52 20)"><Reiher /></g><g transform="translate(-152 2)"><Banane h={42} saat={5} /></g><g transform="translate(118 6)"><Busch b={28} h={14} saat={3} bluete={P.ocker.licht} /></g>
      <Brueckengelaender l={-96} r={126} />
    </g>
  )
}

/* ---------------- Dumarao: Weidehügel in Stufen; jedes Tier steht auf der Kante einer Wiese ---------------- */
export function DumaraoHuegel() {
  // Kuppe mit flacher Oberkante: [Umriss, Schattenseite links, Lichtseite rechts]
  const huegel = (d: string, links: string, rechts: string, s = LAUB, gras?: ReactNode) => <g><Fl d={d} f={s.grund} /><Fl d={links} f={s.schatten} /><Fl d={rechts} f={s.licht} />{gras}</g>
  const halme = (p: [number, number][], k: number) => p.map(([x, y], i) => graeser(x - 7, x + 7, y, 6, k + i, 0.8)).join('')
  return (
    <g>
      <Boden l={-140} r={142} o={0.12} />
      <g transform="translate(24 -92)"><Palme h={80} neig={-8} saat={4} /></g><g transform="translate(108 -84)"><Baum h={60} b={52} saat={8} frei /></g>
      {/* höchster Hügel mit ebener Kuppe */}
      {huegel('M-104 6C-84 -10 -66 -20 -46 -34C-28 -47 -18 -60 0 -74C12 -84 24 -95 40 -97L88 -96Q104 -94 118 -82C136 -66 146 -52 164 -38C184 -22 200 -10 214 6z', 'M-104 6C-84 -10 -66 -20 -46 -34C-28 -47 -18 -60 0 -74C12 -84 24 -95 40 -97Q22 -76 6 -52Q-14 -26 -26 6z', 'M88 -96Q104 -94 118 -82C136 -66 146 -52 164 -38C184 -22 200 -10 214 6H160C146 -30 118 -68 88 -96z', LAUB, <Fl d={halme([[2, -62], [-14, -40], [22, -72], [34, -44], [118, -56], [130, -36], [112, -28], [18, -26]], 3)} f={LAUB.kante} />)}
      <Li d="M-22 -44Q0 -54 26 -52M-34 -26Q-4 -38 34 -34M-44 -8Q-6 -20 40 -16M14 -76Q26 -80 42 -79M104 -66Q118 -64 128 -56M108 -46Q126 -44 144 -34M106 -26Q124 -26 134 -20" f={LAUB.schatten} b={1.800} rund /><Li d="M-20 -45.600Q0 -55.600 24 -53.600M-32 -27.600Q-4 -39.600 32 -35.600M-42 -9.600Q-6 -21.600 38 -17.600M110 -47.600Q126 -45.600 142 -36" f={LAUB.kante} b={0.8} rund />{([[-6, -30, 26, 13, 3], [30, -58, 22, 11, 6], [128, -40, 24, 12, 9], [22, -10, 28, 14, 12]] as const).map(([x, y, b, h, k]) => <g key={x} transform={`translate(${x} ${y})`}><Busch b={b} h={h} saat={k} s={k % 2 ? LAUB_KUEHL : LAUB} /></g>)}<Felsblock x={6} y={-60} b={15} h={8} saat={5} moos={0.6} /><Felsblock x={112} y={-32} b={18} h={9} saat={8} moos={0.6} />
      <Trampelpfad saat={5} p={[[80, -96, 6], [92, -82, 7], [60, -64, 8], [92, -44, 10], [80, -20, 12], [90, 9, 16]]} />
      <g transform="translate(60 -96) scale(1.080)"><Kubo b={58} pfahl={11} wand={21} dach={30} first={10} veranda="rechts" blumen={P.rot.licht} saat={5} /></g>
      <Fl d={graeser(22, 98, -94, 5, 5, 1)} f={LAUB.kante} />
      {/* rechte Schulter */}
      {huegel('M106 10Q116 -20 132 -29Q142 -34 158 -34Q178 -32 196 10z', 'M106 10Q116 -20 132 -29Q142 -34 158 -34Q138 -20 130 10z', 'M158 -34Q178 -32 196 10H178Q174 -18 158 -34z', LAUB, <Fl d={graeser(132, 166, -31, 5, 4, 1) + halme([[146, -14], [164, -8]], 31)} f={LAUB.kante} />)}
      <Rind x={152} y={-32} g={0.84} f={P.holz.licht} v={-1} />
      {/* linker Hügel: breite, ebene Weide unter dem Regenbaum */}
      <g transform="translate(-92 -60)"><Baum h={88} b={98} saat={3} frei /></g>
      {huegel('M-172 8Q-164 -34 -140 -52Q-126 -62 -108 -62L-54 -61Q-38 -60 -26 -46Q-6 -22 12 8z', 'M-172 8Q-164 -34 -140 -52Q-126 -62 -108 -62Q-130 -34 -132 8z', 'M-54 -61Q-38 -60 -26 -46Q-6 -22 12 8H-14Q-30 -36 -54 -61z', LAUB, <Fl d={halme([[-120, -38], [-88, -44], [-60, -40], [-36, -34]], 21)} f={LAUB.kante} />)}
      <Fl d={graeser(-116, -48, -59, 5, 9, 1)} f={LAUB.kante} />
      <NurTag><Mensch x={-76} y={-60} hemd={P.rot.licht} hose={P.blau.schatten} haar="hut" saat={2} /></NurTag><Rind x={-54} y={-60} g={0.86} f={P.terra.licht} frisst />
      {/* untere Weide mit Zaun */}
      {huegel('M-166 10Q-160 -16 -142 -23Q-130 -27 -112 -27L-44 -25Q-22 -23 -8 -8Q0 0 4 10z', 'M-166 10Q-160 -16 -142 -23Q-130 -27 -112 -27Q-134 -12 -138 10z', 'M-44 -25Q-22 -23 -8 -8Q0 0 4 10H-18Q-28 -12 -44 -25z', GRAS)}
      <Rind x={-90} y={-25} g={0.92} f={P.creme.schatten} v={-1} /><Rind x={-48} y={-23} g={0.8} f={P.holz.licht} />
      <Fl d={graeser(-140, -30, -22, 5, 13, 0.9)} f={GRAS.licht} />
      <g transform="translate(-116 6)"><Bambuszaun x0={-40} x1={82} saat={5} /></g>
      <Rind x={-8} y={9} g={1.04} f={P.creme.grund} v={-1} frisst />
      <Fl d={graeser(-172, -96, 9, 7, 3, 1) + graeser(-60, 12, 11, 7, 6, 0.8) + graeser(20, 70, 8, 7, 8, 0.8) + graeser(128, 194, 11, 8, 9, 1)} f={GRAS.schatten} />
      {/* Leute auf dem Weg, Busch am Fuß */}
      <NurTag><Mensch x={80} y={-18} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="hut" pose="geht" saat={6} /><Mensch x={68} y={-60} g={0.86} hemd={P.blau.licht} hose={P.holz.schatten} last="korb" pose="geht" saat={7} /></NurTag><g transform="translate(154 9)"><Busch b={34} h={17} saat={4} bluete={P.ocker.licht} /></g>
    </g>
  )
}
