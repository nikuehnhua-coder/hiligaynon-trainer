// Roxas City nach Fotos: die Kathedrale an der Plaza (achteckiger, dreistufiger Glockenturm links, zwei Geschosse, geschwungener
// Giebel) und rechts daneben das Museum Ang Panublion, ein niedriger, runder, weißer Wasserturm mit vorgesetztem Bogeneingang.
import { mische, N, P, ton } from '../farben'
import { bogenfeld, EISEN, Fl, HOLZ, INNEN, INNEN_L, INNEN_W, LAMPE, Li, re, reihe, SCHEIN, Steine, stufen, Text, z, type Stufen } from '../bauten/teile'
import { Boden, Glocke } from './bauteile-wz'
import { Marktschirm } from './markt'
import { Baum, Busch, graeser, LAUB, LAUB_WARM, Mensch } from './natur'
import { belag, putzflecken, ring, rundbogen, stichbogen, zungen } from './verwitterung'
import { Kreuz } from './wahrzeichen'

const PUTZ = stufen(mische(mische(P.ocker.licht, P.creme.grund, 0.52), P.terra.licht, 0.1))
const WEISS = stufen(mische(N.weiss, P.creme.grund, 0.42))
const HIMMELBLAU = mische(P.petrol.licht, N.weiss, 0.42)
const RUSS = mische(N.asphalt, P.holz.schatten, 0.42)
const GLAS = mische(N.glasS, P.petrol.schatten, 0.35)

/** Fenstergitter: dunkle Scheibe, helles Stabwerk, darin ein Streifen Himmel */
const Gitter = ({ x, u, b, h, nx = 3, ny = 5, bogen = true }: { x: number; u: number; b: number; h: number; nx?: number; ny?: number; bogen?: boolean }) => (
  <>
    <Fl d={bogen ? rundbogen(x, u, b, h) : re(x - b / 2, u - h, b, h)} f={GLAS} />
    <Fl d={`M${z(x + b * 0.1)} ${z(u - 1)}l${z(b * 0.3)} ${z(-h * 0.8)}h${z(b * 0.1)}V${z(u - 1)}z`} f={N.glas} o={0.5} />
    <Li d={reihe(nx - 1, (i) => `M${z(x - b / 2 + ((i + 1) * b) / nx)} ${z(u)}v${z(-h + (bogen ? 1.6 : 0))}`).join('') + reihe(ny - 1, (i) => `M${z(x - b / 2)} ${z(u - ((i + 1) * h) / (ny + (bogen ? 0.7 : 0)))}h${z(b)}`).join('')} f={WEISS.schatten} b={0.6} />
  </>
)
/** Pilaster mit Sockel und Kapitell, vom Regen gezeichnet */
const Pilaster = ({ x, o, u, b = 5.4, saat }: { x: number; o: number; u: number; b?: number; saat: number }) => (
  <g>
    <Fl d={re(x - b / 2 - 1.200, o, 1.200, u - o)} f={PUTZ.tief} o={0.55} />
    <Fl d={re(x - b / 2, o, b, u - o)} f={WEISS.licht} /><Fl d={re(x - b / 2, o, 1.300, u - o)} f={WEISS.schatten} /><Fl d={re(x + b / 2 - 0.900, o, 0.900, u - o)} f={WEISS.kante} />
    <Fl d={zungen(x - b / 2 + 0.500, x + b / 2 - 0.500, o + 3, (u - o) * 0.7, saat)} f={RUSS} o={0.2} />
    <Fl d={re(x - b / 2 - 1, o, b + 2, 3) + re(x - b / 2 - 1.200, u - 6, b + 2.400, 6)} f={WEISS.licht} /><Fl d={re(x - b / 2 - 1, o + 2.900, b + 2, 0.900) + re(x - b / 2 - 1.200, u - 6, 1.400, 6)} f={WEISS.tief} /><Fl d={re(x - b / 2 - 1.200, u - 6, b + 2.400, 1)} f={WEISS.kante} />
  </g>
)
/** Gesims in drei Lagen, darunter der blaue Zahnfries */
const Gesims = ({ l, r, y, fries, saat }: { l: number; r: number; y: number; fries?: boolean; saat: number }) => (
  <g>
    {fries && <><Fl d={re(l + 1, y + 3, r - l - 2, 4.600)} f={HIMMELBLAU} /><Fl d={reihe(Math.floor((r - l - 3) / 4.200), (i) => re(l + 2 + i * 4.200, y + 3.200, 2.200, 4)).join('')} f={WEISS.licht} /><Fl d={re(l + 1, y + 7.500, r - l - 2, 0.900)} f={PUTZ.tief} /></>}
    <Fl d={re(l, y - 1, r - l, 4.200)} f={WEISS.grund} /><Fl d={re(l - 1.500, y - 3.600, r - l + 3, 3)} f={WEISS.licht} /><Fl d={re(l - 1.500, y - 3.600, r - l + 3, 0.900)} f={WEISS.kante} /><Fl d={re(l - 1.500, y - 0.700, r - l + 3, 0.800) + re(l, y + 3, r - l, 1)} f={PUTZ.tief} />
    <Fl d={belag(l, r - 3, y - 3.600, saat)} f={RUSS} o={0.42} />
  </g>
)

/** Ein Geschoss des achteckigen Turms: breite Vorderseite, links die Schatten-, rechts die Lichtseite */
function Stufe({ x, u, h, b, saat, offen }: { x: number; u: number; h: number; b: number; saat: number; offen?: boolean }) {
  const [l, r, k] = [x - b / 2, x + b / 2, b * 0.25]
  const bg = (cx: number, br: number, hh: number) => <><Fl d={rundbogen(cx, u - h * 0.2, br + 4, hh + 2)} f={WEISS.licht} /><Fl d={rundbogen(cx, u - h * 0.2, br, hh)} f={INNEN} /></>
  return (
    <g>
      <Fl d={re(l, u - h, b, h)} f={PUTZ.grund} /><Fl d={re(l, u - h, k, h)} f={PUTZ.schatten} /><Fl d={re(r - k, u - h, k, h)} f={PUTZ.licht} />
      <Fl d={putzflecken(l + k + 1, u - h + 4, b - 2 * k - 2, h - 8, 3, saat)} f={PUTZ.licht} o={0.5} />
      <Fl d={zungen(l + 1, r - 1, u - h + 5, h * 0.55, saat)} f={RUSS} o={0.24} />
      {/* Kantenpfeiler an den vier sichtbaren Ecken */}
      <Fl d={re(l, u - h, 2.200, h) + re(l + k - 1.300, u - h, 2.600, h)} f={WEISS.schatten} /><Fl d={re(r - k - 1.300, u - h, 2.600, h)} f={WEISS.licht} /><Fl d={re(r - 2.200, u - h, 2.200, h)} f={WEISS.kante} />
      {/* Schallöffnungen; seitlich schmal, weil die Wand wegläuft */}
      {bg(x, b * 0.24, h * 0.56)}
      {offen && <><Fl d={rundbogen(x + 1, u - h * 0.2, b * 0.18, h * 0.5)} f={INNEN_W} /><Glocke x={x} y={u - h * 0.46} g={0.62} s={stufen(P.ocker.schatten)} /></>}
      <Fl d={rundbogen(l + k * 0.52, u - h * 0.2, k * 0.42, h * 0.5) + rundbogen(r - k * 0.48, u - h * 0.2, k * 0.42, h * 0.5)} f={WEISS.schatten} /><Fl d={rundbogen(l + k * 0.56, u - h * 0.2, k * 0.24, h * 0.46) + rundbogen(r - k * 0.46, u - h * 0.2, k * 0.24, h * 0.46)} f={INNEN_L} />
      <Fl d={re(x - b * 0.17, u - h * 0.2, b * 0.34, 1.700)} f={WEISS.kante} /><Fl d={re(x - b * 0.17, u - h * 0.2 + 1.700, b * 0.34, 0.800)} f={PUTZ.tief} />
      <Gesims l={l - 1.500} r={r + 1.500} y={u - h} saat={saat + 7} fries={saat === 3} />
    </g>
  )
}

function Glockenturm({ x }: { x: number }) {
  const [u, b] = [-181, 33]
  return (
    <g>
      {/* Sockelgeschoss */}
      <Fl d={re(x - 27, -58, 54, 58)} f={PUTZ.grund} /><Fl d={re(x - 27, -58, 9, 58)} f={PUTZ.schatten} /><Fl d={putzflecken(x - 17, -54, 40, 46, 5, 12)} f={PUTZ.licht} o={0.5} /><Fl d={zungen(x - 25, x + 26, -51, 26, 5)} f={RUSS} o={0.24} />
      <Fl d={rundbogen(x, -13, 17, 34)} f={PUTZ.tief} o={0.5} /><Fl d={rundbogen(x + 0.500, -14, 16, 33)} f={WEISS.licht} /><Gitter x={x + 0.500} u={-14} b={11.500} h={30} /><Fl d={re(x - 9, -14, 19, 2)} f={WEISS.kante} />
      <Pilaster x={x - 23.500} o={-51} u={0} saat={4} /><Pilaster x={x + 23} o={-51} u={0} saat={9} />
      <Gesims l={x - 28} r={x + 28} y={-58} saat={14} />
      <Stufe x={x} u={-61.500} h={44} b={48} saat={3} /><Stufe x={x} u={-109} h={38} b={42} saat={16} offen /><Stufe x={x} u={-150.500} h={30} b={35} saat={27} />
      {/* flache achteckige Haube */}
      <Fl d={`M${x - b / 2} ${u - 3}q3 -9 ${b * 0.3} -11h${b * 0.4}q${b * 0.24} 2 ${b * 0.3} 11z`} f={PUTZ.grund} /><Fl d={`M${x - b / 2} ${u - 3}q3 -9 ${b * 0.3} -11h2q-4 4 -4 11z`} f={PUTZ.schatten} /><Fl d={`M${x + b / 2} ${u - 3}q-3 -9 ${-b * 0.3} -11h-2q4 4 4 11z`} f={PUTZ.licht} />
      <Fl d={`M${x - 6} ${u - 13.500}h12l-1.500 -3h-9z`} f={WEISS.licht} /><Fl d={re(x - 7, u - 14, 14, 1)} f={WEISS.kante} /><Fl d={`M${x - 11} ${u - 6}q4 -5 9 -6l-3 6z`} f={RUSS} o={0.3} />
      <Kreuz x={x} y={u - 16} h={12} f={EISEN} />
    </g>
  )
}

/** Halber Giebelumriss nach rechts: runde Schulter, Kehle, dann der große flache Bogen */
const giebel = (c: number, w: number, y: number, k = 0) => {
  const h = (v: 1 | -1) => (v > 0 ? `L${z(c + w - k)} ${y}v${z(-9 + k * 0.4)}q-0.500 -7 -8 -7.500q-6 0.500 -8 -4.500q-1 -3 -0.500 -7l-3.500 -0.500Q${z(c + w * 0.34)} ${z(y - 47 + k)} ${z(c)} ${z(y - 47 + k)}` : `Q${z(c - w * 0.34)} ${z(y - 47 + k)} ${z(c - w + 20 - k * 0.2)} ${z(y - 28.500 + k * 0.4)}l-3.500 0.500q0.500 4 -0.500 7q-2 5 -8 4.500q-7.500 0.500 -8 7.500V${y}`)
  return `M${z(c)} ${y}${h(1)}${h(-1)}z`
}

function Kathedrale({ c }: { c: number }) {
  const [W, U, T] = [56, -58, -108]
  const [l, r] = [c - W, c + W]
  const achsen = [-W + 5, -18, 18, W - 5].map((d) => c + d)
  const seiten = [c - 34.500, c + 34.500]
  return (
    <g>
      {/* Langhausdach blitzt hinter dem Giebel hervor */}
      <Fl d={`M${l - 4} ${T - 3}l16 -15h${2 * W - 30}l18 15z`} f={mische(P.petrol.schatten, N.asphalt, 0.3)} />
      <Fl d={re(l, T, 2 * W, -T)} f={PUTZ.grund} />
      <Fl d={putzflecken(l + 6, T + 8, 2 * W - 14, 38, 9, 31) + putzflecken(l + 6, U + 6, 2 * W - 14, 44, 9, 44)} f={PUTZ.licht} o={0.55} /><Fl d={putzflecken(l + 4, T + 12, 2 * W - 20, 84, 6, 61)} f={PUTZ.schatten} o={0.4} />
      <Fl d={re(l, T, 6, -T) + `M${l + 6} ${T + 8}l9 9v${U - T - 20}h-9zM${l + 6} ${U + 4}l9 9v45h-9z`} f={PUTZ.tief} o={0.5} />
      <Fl d={zungen(l + 2, r - 2, T + 8, 26, 21) + zungen(l + 2, r - 2, U + 4, 26, 33)} f={RUSS} o={0.24} /><Fl d={reihe(13, (i) => `M${z(l + i * 8.600)} 0q${2 + (i % 3)} ${-4 - (i * 7) % 6} 8.600 0z`).join('')} f={RUSS} o={0.28} />

      {/* ---- Giebel ---- */}
      <Fl d={giebel(c, W + 1, T - 3)} f={WEISS.grund} /><Fl d={giebel(c, W + 1, T - 3, 3)} f={PUTZ.schatten} /><Fl d={giebel(c + 1.200, W - 0.500, T - 3, 4.600)} f={PUTZ.grund} />
      <Li d={`M${c} ${T - 49}Q${z(c + (W + 1) * 0.34)} ${T - 49} ${c + W - 18} ${T - 32}`} f={WEISS.kante} b={1.400} /><Fl d={putzflecken(c - 30, T - 34, 58, 28, 5, 71)} f={PUTZ.licht} o={0.55} />
      <Fl d={`M${c - 36} ${T - 30}q14 -14 30 -14q-10 6 -15 14q-3 7 -8 6q-6 0 -7 -6zM${c + 12} ${T - 43}q12 2 21 10q-2 3 -6 0t-8 1q-4 -5 -7 -11z`} f={RUSS} o={0.2} />
      {/* Voluten an den Schultern */}
      {[-1, 1].map((v) => <Li key={v} d={`M${c + v * (W - 14)} ${T - 7}q${v * 9} 1 ${v * 9} -5q0 -5 ${-v * 5} -5q${-v * 4} 0 ${-v * 4} 3.500q0 2.500 ${v * 3} 2.500`} f={WEISS.licht} b={1.500} rund />)}
      {/* Bogenfenster mit Ranken, darunter die Tafel mit der Jahreszahl */}
      <Fl d={rundbogen(c - 0.600, T - 15.500, 14, 24)} f={PUTZ.tief} o={0.6} /><Fl d={rundbogen(c, T - 16, 13, 23)} f={WEISS.licht} /><Fl d={rundbogen(c, T - 17, 8, 19)} f={INNEN} /><Fl d={rundbogen(c + 1, T - 17, 5, 17)} f={INNEN_W} /><Fl d={re(c - 8, T - 17, 16, 1.700)} f={WEISS.kante} />
      <Li d={[-1, 1].map((v) => `M${c + v * 8.500} ${T - 17}q${v * 6} -1 ${v * 5} -6q${-v * 1} -3 ${-v * 3} -1.500M${c + v * 8.500} ${T - 25}q${v * 4} -1 ${v * 3} -5`).join('')} f={HIMMELBLAU} b={1.300} rund />
      <Fl d={re(c - 15, T - 12, 30, 5.600)} f={WEISS.licht} /><Fl d={re(c - 15, T - 6.600, 30, 0.800)} f={PUTZ.tief} /><Li d={`M${c - 11} ${T - 9.200}h5M${c - 4} ${T - 9.200}h3M${c + 1} ${T - 9.200}h10`} f={PUTZ.tief} b={1.200} />

      {/* ---- oben: drei Fenster unter flachen Bogenverdachungen ---- */}
      {[c - 34.500, c, c + 34.500].map((x, i) => (
        <g key={x}>
          <Fl d={`M${x - 11} ${T + 21}q11 -14 22 0l-1 2.500q-10 -9 -20 0z`} f={PUTZ.tief} o={0.55} /><Fl d={`M${x - 11} ${T + 20}q11 -14 22 0l-2 1.600q-9 -9.500 -18 0z`} f={WEISS.licht} />
          <Fl d={re(x - 8.700, T + 20, 17, 23)} f={PUTZ.tief} o={0.5} /><Fl d={re(x - 8, T + 19, 16, 23)} f={WEISS.licht} /><Fl d={re(x - 8, T + 19, 1.300, 23)} f={WEISS.schatten} />
          <Gitter x={x} u={T + 39.500} b={10} h={18} nx={2} ny={4} bogen={false} />{i === 1 && <Fl d={re(x - 5, T + 21.500, 4, 18)} f={P.rot.licht} o={0.45} />}
          <Fl d={re(x - 10, T + 41, 20, 2.200)} f={WEISS.kante} /><Fl d={re(x - 9, T + 43.200, 18, 0.900)} f={PUTZ.tief} />
        </g>
      ))}

      {/* ---- unten: großes Portal unter einem Segmentgiebel, seitlich hohe vergitterte Bogenfenster ---- */}
      {seiten.map((x) => <g key={x}><Fl d={rundbogen(x - 0.700, -11, 15, 35)} f={PUTZ.tief} o={0.5} /><Fl d={rundbogen(x, -12, 14, 34)} f={WEISS.licht} /><Gitter x={x} u={-12} b={9.600} h={31} ny={6} /><Fl d={re(x - 8.500, -12, 17, 2)} f={WEISS.kante} /><Fl d={re(x - 7.500, -10, 15, 0.900)} f={PUTZ.tief} /></g>)}
      <Fl d={rundbogen(c - 1, 0, 27, 44)} f={PUTZ.tief} o={0.6} /><Fl d={rundbogen(c, 0, 26, 43)} f={WEISS.licht} /><Li d={`M${c - 11.200} 0v-30a11.200 11.200 0 0 1 22.400 0v30`} f={WEISS.schatten} b={1} />
      <Fl d={rundbogen(c, 0, 19, 39)} f={INNEN} /><Fl d={bogenfeld(c - 6, -36, 15.500, 36, 8)} f={INNEN_W} />
      <Fl d={rundbogen(c + 1, 0, 9, 25)} f={SCHEIN} o={0.42} /><Fl d={re(c - 2, -12, 6, 6) + re(c + 0.300, -20, 1.300, 7) + re(c - 1.600, -18, 5.100, 1.200)} f={P.ocker.licht} /><Fl d={ring(c - 4.500, -26, 1.100) + ring(c + 6, -26, 1.100)} f={LAMPE} />
      {/* offene Türflügel, Fächer im Bogen */}
      <Fl d={`M${c - 9.500} 0v-28l4 1.500v26.500zM${c + 9.500} 0v-28l-4 1.500v26.500z`} f={HOLZ.grund} /><Fl d={`M${c - 9.500} 0v-28l1.200 0.400v27.600z`} f={HOLZ.schatten} /><Li d={`M${c - 9.500} -29h19M${c} -29v-9M${c - 6} -29l3 -7M${c + 6} -29l-3 -7`} f={WEISS.schatten} b={1} />
      <Fl d={stichbogen(c, U + 11, 38, 9.500, 6)} f={PUTZ.tief} o={0.5} /><Fl d={stichbogen(c, U + 10, 38, 9.500, 6)} f={WEISS.licht} /><Fl d={stichbogen(c, U + 9, 30, 6, 4.400)} f={PUTZ.licht} /><Fl d={ring(c, U + 5.800, 2)} f={HIMMELBLAU} />

      {achsen.map((x, i) => <g key={x}><Pilaster x={x} o={T + 8} u={U - 3} saat={i * 5 + 2} /><Pilaster x={x} o={U + 4} u={0} b={6.400} saat={i * 7 + 40} /></g>)}
      <Gesims l={l - 1} r={r + 1} y={U} saat={81} /><Gesims l={l - 1} r={r + 1} y={T} fries saat={91} />
      <Fl d={re(r - 2.600, T + 8, 2.600, U - T - 12) + re(r - 2.600, U + 5, 2.600, 47)} f={PUTZ.licht} />
      <Fl d={`M${c - 4} ${T - 49}h8l1 -3h-10z`} f={WEISS.licht} /><Kreuz x={c} y={T - 51} h={16} f={stufen(mische(P.blau.licht, N.asphaltL, 0.3))} />
      <Fl d={graeser(r - 14, r - 3, T - 18, 5, 5, 1) + graeser(l + 3, l + 9, T - 19, 4, 8, 1)} f={LAUB.grund} />
      <Fl d={re(c - 18, -1.600, 36, 2.200) + re(c - 21, 0.600, 42, 2.400)} f={WEISS.licht} /><Fl d={re(c - 18, -1.600, 36, 0.800) + re(c - 21, 0.600, 42, 0.800)} f={WEISS.kante} /><Fl d={re(c - 21, 3, 42, 0.900)} f={WEISS.tief} />
    </g>
  )
}

/** Früherer Wassertank: Zylinder mit waagrechten Rillen, davor der Eingangsblock mit tiefem Rundbogen */
function Panublion({ x }: { x: number }) {
  const s: Stufen = { ...stufen(mische(N.weiss, N.betonS, 0.26)), kante: N.weiss }
  const [R, H] = [37, 48]
  // Rillen des Zylinders: unten nach unten, oben nach oben gewölbt
  const lage = (y: number) => { const w = 3.600 * (1 + (y + 16) / 26); return `q${R} ${z(w)} ${2 * R} 0` }
  const zylinder = (a: number, o: number, u: number) => `M${x - a} ${u}q${a} 7 ${2 * a} 0V${o}q${-a} -5 ${-2 * a} 0z`
  return (
    <g>
      <Fl d={`M${x - R - 9} 4q${R + 6} 9 ${2 * R + 14} 0l-6 -3h${-2 * R}z`} f="#4d4632" o={0.24} />
      <Fl d={zylinder(R, -H, 0)} f={s.grund} />
      {/* Rundung: links Schatten in zwei Stufen, rechts Licht */}
      <Fl d={`M${x - R} 0q7 2 15 2.600V${-H - 2}q-8 0.600 -15 2z`} f={s.schatten} /><Fl d={`M${x - R} 0q3 1 6 1.500V${-H - 1}l-6 1z`} f={s.tief} /><Fl d={`M${x + R - 14} 2.300q8 -0.800 14 -2.300V${-H}q-7 -1.500 -14 -2z`} f={s.licht} />
      <Li d={reihe(8, (i) => `M${x - R} ${-5 - i * 5.300}${lage(-5 - i * 5.300)}`).join('')} f={s.tief} b={1.200} /><Li d={reihe(8, (i) => `M${x - R} ${-3.900 - i * 5.300}${lage(-3.900 - i * 5.300)}`).join('')} f={s.kante} b={0.600} />
      <Fl d={zungen(x - R + 2, x + R - 2, -H + 5, 30, 17)} f={RUSS} o={0.24} /><Fl d={reihe(9, (i) => `M${z(x - R + i * 8)} ${z(1 + Math.sin((i / 8) * 3.14) * 2.500)}q3 ${-4 - (i * 5) % 4} 8 0z`).join('')} f={mische(LAUB.schatten, RUSS, 0.4)} o={0.3} />
      {/* schmale Lüftungsschlitze, Dachplatte mit Rand */}
      <Fl d={[-28, -21, 20, 27].map((d) => re(x + d, -32, 3, 13)).join('')} f={GLAS} /><Fl d={[-28, -21, 20, 27].map((d) => re(x + d - 0.500, -19, 4, 1)).join('')} f={s.kante} />
      <Fl d={`M${x - R - 3} ${-H + 1}q${R + 3} 5 ${2 * R + 6} 0v-5.500q${-R - 3} -6 ${-2 * R - 6} 0z`} f={s.licht} /><Fl d={`M${x - R - 3} ${-H + 1}q${R + 3} 5 ${2 * R + 6} 0v1.400q${-R - 3} 5 ${-2 * R - 6} 0z`} f={s.tief} /><Fl d={`M${x - R - 3} ${-H - 4.500}q${R + 3} -6 ${2 * R + 6} 0q${-R - 3} -3.500 ${-2 * R - 6} 0z`} f={s.kante} /><Fl d={`M${x - R - 3} ${-H + 1}q6 1.300 12 1.900v-5.800l-12 -1.600z`} f={s.schatten} />
      <Li d={`M${x} ${-H - 7}v-24`} f={EISEN.licht} b={1.200} /><Fl d={`M${x + 0.600} ${-H - 30.500}q5 -2 9 0t8 -0.500v4.500q-4 1.500 -8 0.500t-9 0z`} f={P.blau.grund} /><Fl d={`M${x + 0.600} ${-H - 26}q5 -1 9 0t8 -0.500v4.500q-4 1.500 -8 0.500t-9 0z`} f={P.rot.grund} /><Fl d={`M${x + 0.600} ${-H - 30.500}l6 4.500l-6 4.500z`} f={N.weiss} />
      {/* Eingangsblock */}
      <Fl d={`M${x - 25} -36l8 -6v45h-8z`} f={s.dunkel} o={0.45} /><Fl d={re(x - 17, -42, 34, 45)} f={s.licht} /><Fl d={re(x - 17, -42, 3, 45)} f={s.schatten} /><Fl d={re(x + 14.500, -42, 2.500, 45)} f={s.kante} />
      <Fl d={re(x - 19, -45, 38, 4)} f={s.licht} /><Fl d={re(x - 19, -45, 38, 1.100)} f={s.kante} /><Fl d={re(x - 17, -41, 34, 1.200)} f={s.tief} /><Fl d={zungen(x - 15, x + 16, -40, 18, 9)} f={RUSS} o={0.16} />
      <Text x={x} y={-32.500} g={6.600} f={P.petrol.schatten} t="MUSEUM" sperr={0.08} />
      <Fl d={rundbogen(x, 3, 22, 32)} f={s.schatten} /><Fl d={rundbogen(x + 0.700, 3, 19, 30.500)} f={s.tief} /><Fl d={rundbogen(x + 1.500, 2, 15.500, 28)} f={GLAS} /><Fl d={rundbogen(x + 1.500, 2, 8, 20)} f={INNEN_W} /><Fl d={rundbogen(x + 1.500, 2, 5, 14)} f={SCHEIN} o={0.7} />
      <Li d={`M${x - 6.200} -18h15.500M${x + 1.500} 2v-28M${x - 3} -18l2 -7M${x + 6} -18l-2 -7`} f={s.licht} b={0.900} />
      <Fl d={`M${x - 20} 5.500h40v-2.500h-40z`} f={s.licht} /><Fl d={`M${x - 20} 3h40v0.900h-40z`} f={s.kante} /><Fl d={`M${x - 20} 5.500h40v1h-40z`} f={s.tief} />
      {[-28, 28].map((d, i) => <g key={d} transform={`translate(${x + d} 6)`}><Busch b={18} h={9} saat={i + 5} s={i ? LAUB : LAUB_WARM} bluete={i ? P.rot.licht : N.weiss} /></g>)}
    </g>
  )
}

export function RoxasKathedrale() {
  return (
    <g>
      <g transform="translate(-103 2)"><Baum h={92} b={56} saat={4} s={LAUB_WARM} /></g>
      <Boden l={-90} r={80} />
      <Glockenturm x={-62} /><Kathedrale c={21} /><Panublion x={117} />
      <Steine felder={[[-88, -4, 52, 4]]} saat={3} s={PUTZ} bs={7} hs={2} dichte={0.4} />
      {/* Händler auf der Plaza, nach der Messe */}
      <Marktschirm x={-43} y={9} h={33} b={34} /><Mensch x={-49} y={9} hemd={P.rot.licht} hose={P.blau.schatten} haar="lang" pose="sitzt" saat={2} /><Fl d="M-45 9v-8h15v8z" f={HOLZ.grund} /><Fl d="M-45 9v-8h4v8z" f={HOLZ.schatten} /><Fl d="M-44 1q3 -4 6 0q3 -4 7 0z" f={P.ocker.licht} /><Fl d="M-39 1q2 -3 4 0z" f={P.rot.licht} />
      <Mensch x={2} y={9} hemd={N.weiss} hose={P.petrol.schatten} haar="lang" last="schirm" saat={5} /><Mensch x={36} y={8} hemd={ton(P.ocker.licht, 0.02)} hose={P.blau.schatten} saat={3} /><Mensch x={44} y={8.500} g={0.7} hemd={P.rot.licht} hose={P.blau.grund} haar="zopf" saat={1} spiegel />
      <Mensch x={136} y={10} hemd={P.petrol.licht} hose={P.holz.schatten} haar="kappe" pose="geht" saat={4} spiegel /><Mensch x={98} y={10} hemd={P.blau.licht} hose={P.petrol.schatten} haar="zopf" saat={7} />
    </g>
  )
}
