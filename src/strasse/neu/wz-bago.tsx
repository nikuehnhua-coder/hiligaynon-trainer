// Bago: Balay ni Tan Juan, das Haus von General Juan Araneta, heute Museum. Nach Fotos: unten weiß verputzter Korallenstein mit
// flachen Pilastern, vorgebauten Eisengittern und Lüftungsbögen am Sockel; oben ungestrichenes, vergrautes Hartholz mit breiten
// Öffnungen, Lamellenläden zum Schieben und Brüstungsgittern; ringsum ein weit vorstehendes Blechvordach an dünnen Eisenstangen,
// rotes Walmdach mit kleinem Lüftungsgiebel. Garten mit Fächerpalmen und Farnen hinter einem Eisenzaun zwischen bemoosten Pfosten.
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { blattAuf, EISEN, Fl, HOLZ, INNEN, INNEN_W, Li, re, reihe, SCHEIN, stufen, z, zufall } from '../bauten/teile'
import { Boden } from './bauteile-wz'
import { Farn } from './fels'
import { Baum, Busch, graeser, GRAS, LAUB, LAUB_KUEHL, LAUB_WARM, Mensch, Palme } from './natur'
import { Flagge } from './provinz'
import { belag, putzflecken, rundbogen, zungen } from './verwitterung'

const PUTZ = stufen(mische(mische(N.weiss, N.betonS, 0.3), P.creme.grund, 0.16))
const GELBPUTZ = mische(P.ocker.licht, PUTZ.grund, 0.45)
const ALTHOLZ = stufen(mische(mische(N.betonS, P.holz.licht, 0.3), P.creme.schatten, 0.24))
const DACH = stufen(mische(P.rot.grund, P.terra.grund, 0.25))
const TOR = stufen(mische(P.gruen.schatten, N.dunkel, 0.5))
const RUSS = mische(N.asphaltS, P.holz.schatten, 0.3)
const an = (x: number, y: number, k: ReactNode, g = 1) => <g transform={`translate(${x} ${y})${g === 1 ? '' : ` scale(${g})`}`}>{k}</g>

/** Schmiedeeiserne Ranken in einem Feld */
const ranken = (x: number, y: number, b: number, h: number, n: number) => reihe(n, (i) => { const [w, a] = [b / n, x + (i * b) / n]; return `M${z(a + w / 2)} ${z(y + h)}v${-h}M${z(a + w / 2)} ${z(y + h * 0.5)}q${z(-w * 0.5)} ${z(-h * 0.5)} ${z(-w * 0.42)} ${z(h * 0.1)}q${z(w * 0.2)} ${z(h * 0.3)} ${z(w * 0.42)} ${z(h * 0.1)}q${z(w * 0.5)} ${z(-h * 0.5)} ${z(w * 0.42)} ${z(h * 0.1)}q${z(-w * 0.2)} ${z(h * 0.3)} ${z(-w * 0.42)} ${z(h * 0.1)}` }).join('')

/** Oberes Fenster: Öffnung zwischen zwei Lamellenläden, unten Brüstung mit Ranken */
const Schiebefenster = ({ x, licht, leute }: { x: number; licht?: boolean; leute?: ReactNode }) => (
  <g>
    <Fl d={re(x - 17, -95, 34, 38)} f={ALTHOLZ.tief} /><Fl d={re(x - 15.500, -93, 31, 25)} f={licht ? INNEN_W : INNEN} />{licht && <Fl d={re(x - 5, -91, 10, 23)} f={SCHEIN} o={0.4} />}
    {leute}
    {[-15.500, 7].map((d, i) => <g key={d}><Fl d={re(x + d, -93, 8.500, 25)} f={i ? ALTHOLZ.licht : ALTHOLZ.grund} /><Fl d={reihe(9, (k) => re(x + d + 1.300, -91.500 + k * 2.550, 5.900, 1)).join('')} f={ALTHOLZ.tief} /><Fl d={re(x + d, -93, 1, 25)} f={ALTHOLZ.kante} /></g>)}
    <Fl d={re(x - 17, -68.500, 34, 2)} f={ALTHOLZ.kante} /><Fl d={re(x - 15.500, -66.500, 31, 8.500)} f={INNEN} /><Li d={ranken(x - 15.500, -66.500, 31, 8.500, 5)} f={ALTHOLZ.licht} b={0.9} />
    <Fl d={re(x - 18, -58, 36, 2)} f={ALTHOLZ.licht} />
  </g>
)
/** Holzfelder zwischen zwei Fenstern */
const Felder = ({ x, b }: { x: number; b: number }) => <g><Fl d={re(x - b / 2, -93, b, 24) + re(x - b / 2, -66, b, 7.500)} f={ALTHOLZ.schatten} /><Fl d={re(x - b / 2 + 1.200, -91.800, b - 1.800, 22.800) + re(x - b / 2 + 1.200, -65, b - 1.800, 6.500)} f={ALTHOLZ.licht} /><Fl d={re(x - 0.500, -92, 1, 23)} f={ALTHOLZ.schatten} /></g>
/** Unteres Fenster mit vorgebautem Eisenkorb und Rankenkrone */
const Korbfenster = ({ x, licht }: { x: number; licht?: boolean }) => (
  <g>
    <Fl d={re(x - 11, -43.500, 22, 3) + re(x - 13, -41.500, 4, 4) + re(x + 9, -41.500, 4, 4)} f={PUTZ.kante} /><Fl d={re(x - 11, -40.500, 22, 1)} f={PUTZ.tief} />
    <Fl d={re(x - 8.500, -39.500, 17, 28)} f={licht ? INNEN_W : INNEN} /><Fl d={re(x - 8.500, -39.500, 3, 28)} f={PUTZ.tief} />
    <Li d={reihe(7, (i) => `M${z(x - 9 + i * 3)} -40V-12`).join('') + `M${x - 10} -40h20M${x - 10} -20h20M${x - 10} -12h20`} f={EISEN.schatten} b={0.900} /><Li d={ranken(x - 9, -19.500, 18, 7, 3)} f={EISEN.schatten} b={0.700} /><Li d={`M${x - 9} -40.500q3 -5 5 -1.500q1.500 -4 4 -4t4 4q2 -3.500 5 1.500`} f={EISEN.licht} b={0.8} />
    <Fl d={`M${x - 9} -12h18l-3 4h-18z`} f={PUTZ.schatten} o={0.8} /><Fl d={re(x - 10.500, -11.500, 21, 1.800)} f={PUTZ.licht} />
  </g>
)

export function BagoHaus() {
  const [L, R] = [-92, 126]
  const achsen = [-69, -26, 17, 60, 103]
  const wand = (l: number, r: number, saat: number) => (
    <>
      <Fl d={re(l, -56, r - l, 56)} f={PUTZ.grund} /><Fl d={putzflecken(l + 3, -52, r - l - 6, 36, Math.round((r - l) / 24), saat)} f={PUTZ.licht} o={0.8} />
      <Fl d={zungen(l, r, -53, 17, saat + 3)} f={RUSS} o={0.16} /><Fl d={re(l, -9, r - l, 9)} f={PUTZ.licht} /><Fl d={re(l, -9, r - l, 1.300)} f={PUTZ.kante} />
      <Fl d={putzflecken(l + 2, -7, r - l - 10, 5, Math.round((r - l) / 18), saat + 9)} f={GELBPUTZ} o={0.8} /><Fl d={reihe(Math.round((r - l) / 11), (i) => `M${z(l + i * 11)} 0q${2 + (i % 3)} ${-3 - ((i * 7) % 5)} 11 0z`).join('')} f={RUSS} o={0.34} />
      <Fl d={re(l, -104, r - l, 48)} f={ALTHOLZ.grund} />
      <Fl d={re(l - 1, -57.500, r - l + 2, 3)} f={ALTHOLZ.kante} /><Fl d={re(l - 1, -54.500, r - l + 2, 1.300)} f={PUTZ.tief} />
    </>
  )
  return (
    <g>
      {/* mächtige Regenbäume hinter dem Haus */}
      {an(-128, 2, <Baum h={146} b={104} saat={6} s={LAUB_KUEHL} />)}{an(156, 2, <Baum h={158} b={96} saat={14} s={LAUB_KUEHL} />)}
      <Boden l={L - 40} r={R} />
      {/* ---- Schattenseite links, schräg nach hinten ---- */}
      <g transform={`translate(${L} 0) skewY(6) scale(0.46 1) translate(${-L} 0)`}>
        {wand(L - 88, L, 31)}
        {[-68, -23].map((d) => <g key={d}><Schiebefenster x={L + d} /><Korbfenster x={L + d} /></g>)}<Felder x={L - 45} b={8} />
        <Fl d={re(L - 88, -104, 88, 104)} f={mische(P.blau.schatten, N.asphaltS, 0.5)} o={0.34} />
      </g>
      {/* ---- Straßenseite ---- */}
      {wand(L, R, 5)}
      {[-91, -47.500, -4.500, 38.500, 81.500, 124.500].map((x, i) => <g key={x}><Fl d={re(x - (i ? 3.500 : 1), -52, i % 5 ? 7 : 4.500, 43)} f={PUTZ.licht} /><Fl d={re(x - (i ? 3.500 : 1), -52, 1.500, 43)} f={PUTZ.schatten} /></g>)}
      {[-47.500, -4.500, 38.500, 81.500].map((x) => <Felder key={x} x={x} b={8} />)}<Fl d={re(L, -104, 3, 48)} f={ALTHOLZ.schatten} /><Fl d={re(R - 3, -104, 3, 48)} f={ALTHOLZ.kante} />
      <Schiebefenster x={-69} /><Schiebefenster x={-26} licht /><Schiebefenster x={17} licht leute={<Mensch x={17} y={-62} g={0.9} hemd={N.weiss} hose={P.holz.schatten} haar="lang" halb saat={4} />} /><Schiebefenster x={60} /><Schiebefenster x={103} licht />
      {achsen.filter((x) => x !== 17).map((x, i) => <g key={x}><Korbfenster x={x} licht={i === 1} /><Fl d={rundbogen(x, 0, 11, 6)} f={RUSS} /></g>)}
      {/* Tür mit vergittertem Oberlicht, ein Flügel offen; schwarze Gedenktafel */}
      <Fl d={re(4, -48, 26, 48)} f={PUTZ.kante} /><Fl d={re(4, -48, 2, 48)} f={PUTZ.schatten} /><Fl d={re(7, -45, 20, 7)} f={INNEN} /><Li d={reihe(8, (i) => `M${9 + i * 2.300} -45v7`).join('')} f={EISEN.licht} b={0.7} /><Fl d={re(7, -36.500, 20, 36.500)} f={INNEN_W} /><Fl d={re(18, -30, 7, 30)} f={SCHEIN} o={0.4} />
      <Fl d={re(7, -36.500, 10, 36.500)} f={TOR.grund} /><Li d="M8.500 -29l7 -6M8.500 -23l7 -6M8.500 -17l7 -6M8.500 -11l7 -5" f={TOR.licht} b={0.8} /><Fl d={re(8.200, -9, 7.600, 7)} f={TOR.schatten} /><Fl d={re(16.300, -36.500, 0.900, 36.500)} f={TOR.kante} />
      <Fl d={re(2, -1, 30, 2) + re(-1, 1, 36, 2.200)} f={mische(P.terra.grund, PUTZ.schatten, 0.3)} /><Fl d={re(2, -1, 30, 0.700) + re(-1, 1, 36, 0.700)} f={P.terra.licht} />
      <Fl d={re(33.500, -34, 8.500, 13)} f={N.dunkel} /><Fl d={re(35, -29, 5.500, 0.800) + re(35, -27, 5.500, 0.800) + re(35, -25, 5.500, 0.800) + re(36.500, -32.500, 2.500, 2)} f={P.ocker.licht} />
      {/* ---- Schatten unter dem Vordach, Vordach an Eisenstangen, Dach ---- */}
      <Fl d={re(L, -104, R - L, 13)} f={RUSS} o={0.42} /><Fl d={re(L, -91, R - L, 5)} f={RUSS} o={0.16} />
      <Li d={reihe(6, (i) => `M${z(-90 + i * 42.800)} -71L${z(-95 + i * 44.800)} -100`).join('') + 'M-130 -78L-139 -103'} f={EISEN.schatten} b={0.900} />
      <Fl d={`M${L - 53} -105L${L - 14} -100H${R + 14}L${R + 3} -113H${L - 34}z`} f={DACH.grund} /><Fl d={`M${L - 53} -105L${L - 14} -100L${L + 4} -113H${L - 34}z`} f={DACH.tief} /><Li d={reihe(20, (i) => `M${z(L + 6 + i * 10.600)} -113L${z(L - 6 + i * 12)} -100.500`).join('')} f={DACH.schatten} b={0.700} />
      <Fl d={`M${L - 53} -105L${L - 14} -100.500V-97.500L${L - 53} -102.500z`} f={PUTZ.schatten} /><Fl d={re(L - 14, -100.500, R - L + 28, 3)} f={PUTZ.kante} /><Fl d={re(L - 14, -97.500, R - L + 28, 0.900)} f={RUSS} /><Fl d={belag(L - 10, R + 6, -100.500, 13)} f={mische(P.terra.schatten, P.holz.grund, 0.4)} o={0.5} />
      <Fl d={`M${L - 34} -113L${L - 2} -145H${R - 46}L${R + 3} -113z`} f={DACH.licht} /><Fl d={`M${L - 34} -113L${L - 2} -145H${L + 18}L${L + 4} -113z`} f={DACH.schatten} /><Fl d={`M${R + 3} -113L${R - 46} -145h-12L${R - 24} -113z`} f={DACH.kante} o={0.7} />
      <Li d={reihe(17, (i) => `M${z(L + 24 + i * 9.200)} -145L${z(L + 12 + i * 11.800)} -113`).join('')} f={DACH.grund} b={0.900} /><Fl d={putzflecken(L + 30, -140, 160, 22, 8, 71)} f={mische(P.terra.schatten, DACH.schatten, 0.5)} o={0.34} />
      <Fl d={re(L - 3, -147, R - L - 42, 2.500)} f={DACH.kante} /><Fl d={`M${L - 34} -114h${R - L + 37}v1.500h${-(R - L + 37)}z`} f={DACH.dunkel} o={0.6} />
      {/* Lüftungsgiebel */}
      <Fl d="M-10 -128L17 -154L44 -128z" f={ALTHOLZ.schatten} /><Fl d={reihe(6, (i) => { const w = 4 + i * 3.900; return re(17 - w, -146.500 + i * 3, 2 * w, 1.400) }).join('')} f={ALTHOLZ.dunkel} /><Li d="M-14 -126L17 -156L48 -126" f={DACH.kante} b={3} /><Li d="M-14 -124.500L17 -154.500L48 -124.500" f={PUTZ.kante} b={1.100} />
      <Fl d="M48 -126L17 -156l3 -0.500L60 -126z" f={DACH.schatten} />

      {/* ---- Garten ---- */}
      <Fl d="M-140 4q60 -5 130 -3L-14 16H-146zM46 1q50 -2 96 1l8 14H52z" f={GRAS.schatten} o={0.8} />
      {an(134, 4, <Baum h={92} b={50} saat={21} s={LAUB} />)}{an(-112, 5, <Palme h={74} neig={-8} saat={5} g={0.84} />)}
      {([[-86, 0.95, 3], [-34, 0.8, 5], [66, 0.9, 9]] as const).map(([x, g, s]) => <g key={x} transform={`translate(${x} 7) scale(${g})`}><Li d="M-2 0Q-5 -12 -9 -20M0 0Q0 -14 1 -26M2 0Q6 -12 11 -19" f={HOLZ.schatten} b={1.200} />{([[-9, -20, -112], [1, -26, -90], [11, -19, -64]] as const).map(([a, c, w]) => <g key={a}><Fl d={reihe(9, (i) => blattAuf(a, c, w - 88 + i * 22, 14, 2.600)).join('')} f={LAUB_KUEHL.grund} /><Fl d={reihe(6, (i) => blattAuf(a, c, w - 40 + i * 20 + zufall(s + i) * 6, 12, 1.700)).join('')} f={LAUB.licht} /></g>)}</g>)}
      <Farn x={-58} y={8} g={1.300} saat={4} /><Farn x={90} y={8} g={1.350} saat={7} /><Farn x={-10} y={8} g={1.050} saat={9} v={-0.3} />
      {([[-128, 30, 14, 3, LAUB_KUEHL, undefined], [-72, 24, 11, 6, LAUB, P.rot.licht], [106, 26, 13, 9, LAUB_WARM, undefined], [46, 18, 10, 12, LAUB, P.terra.licht]] as const).map(([x, b, h, s, f, bl]) => <g key={x}>{an(x, 9, <Busch b={b} h={h} saat={s} s={f} bluete={bl} />)}</g>)}
      <Fl d={reihe(16, (i) => blattAuf(118 + (i % 8) * 2.600, 9, 270 + (zufall(i) - 0.5) * 70, 15 + zufall(i * 3) * 5, 2.200)).join('')} f={P.ocker.licht} /><Fl d={reihe(9, (i) => blattAuf(119 + i * 2.200, 9, 270 + (zufall(i + 4) - 0.5) * 60, 12, 1.600)).join('')} f={LAUB_WARM.licht} />
      {an(156, 8, <Flagge x={0} h={104} />)}
      {/* Eisenzaun zwischen bemoosten Pfosten, Tor steht offen */}
      {([[-146, -84], [-84, -14], [50, 104], [104, 164]] as const).map(([l, r]) => <g key={l}><Fl d={re(l, 14, r - l, 4)} f={PUTZ.schatten} /><Fl d={re(l, 14, r - l, 1.100)} f={PUTZ.licht} /><Li d={reihe(Math.round((r - l) / 4) - 1, (i) => `M${z(l + 4 + i * 4)} 14v-20`).join('') + `M${l} -3H${r}M${l} 8H${r}`} f={EISEN.schatten} b={0.900} /><Li d={reihe(3, (i) => { const c = l + ((i + 0.5) * (r - l)) / 3; return `M${z(c - 5)} 2.500a5 5 0 1 0 10 0a5 5 0 1 0 -10 0` }).join('')} f={EISEN.grund} b={1} /></g>)}
      <Li d="M-14 14L-30 21V1L-14 -6zM-19 16V-4M-24 18V-2M50 14L64 21V1L50 -6zM55 16V-4M59 18V-2" f={EISEN.schatten} b={1.100} />
      {[-146, -84, -14, 50, 104, 164].map((x, i) => <g key={x}><Fl d={re(x - 3.500, -9, 7, 28)} f={PUTZ.tief} /><Fl d={re(x - 0.500, -9, 4, 28)} f={PUTZ.schatten} /><Fl d={re(x - 5, -11.500, 10, 3)} f={PUTZ.grund} /><Fl d={re(x - 5, -11.500, 10, 1)} f={PUTZ.kante} /><Fl d={`M${x - 5} -11.500h${5 + (i % 3) * 2}q-1.500 3.500 -4 2.600q-1.500 2 -3 0.200z` + `M${x - 3.500} 19v-7q3 -2 4 1t3 6z`} f={LAUB_WARM.grund} /></g>)}
      <Fl d={graeser(-146, -18, 19, 5, 5, 0.5) + graeser(54, 164, 19, 5, 7, 0.5)} f={GRAS.schatten} />
      {/* Besucher */}
      <Mensch x={36} y={6} hemd={N.weiss} hose={P.blau.schatten} saat={3} /><Mensch x={2} y={12} hemd={P.rot.licht} hose={P.petrol.schatten} haar="lang" last="tasche" saat={5} /><Mensch x={-7} y={13} g={0.72} hemd={P.ocker.licht} hose={P.blau.schatten} haar="zopf" pose="winkt" saat={8} />
    </g>
  )
}
