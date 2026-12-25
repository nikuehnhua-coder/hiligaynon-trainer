// Dao nach Fotos: Hauptmotiv ist ein mächtiger Dao-Baum (Dracontomelon dao), nach dem der Ort heißt: heller, glatter Stamm, hohe,
// dünne Brettwurzeln mit tiefem Schatten dazwischen, Krone weit oben. Dahinter die Kirche St. Thomas of Villanova: breit, niedrig,
// festungsartig aus gelblichem Korallenstein, vom Wetter geschwärzt, mit offenem Glockenstuhl unter rotem Blechdach.
import { mische, N, P } from '../farben'
import { blattAuf, Fl, HOLZ, INNEN, INNEN_W, Li, re, reihe, SCHEIN, Steine, stufen, z, zufall } from '../bauten/teile'
import { Boden, Glocke } from './bauteile-wz'
import { Huhn } from './dorfleben'
import { Farn } from './fels'
import { Busch, graeser, GRAS, HAUT, Hund, Krone, LAUB, LAUB_KUEHL, LAUB_WARM, Mensch, Palme, stamm } from './natur'
import { NurTag } from './spaet'
import { belag, putzflecken, rundbogen, zungen } from './verwitterung'

const KORALLE = stufen(mische(mische(P.ocker.licht, P.creme.schatten, 0.42), N.betonS, 0.14))
const SCHWARZ = mische(N.asphaltS, P.holz.schatten, 0.34)
const GIEBEL = stufen(mische(N.betonS, P.creme.grund, 0.42))
const ROTBLECH = stufen(mische(P.rot.grund, P.terra.grund, 0.35))

/** Rundsäule aus Trommeln auf hohem Sockel */
const Rundsaeule = ({ x, o, u, b = 5.2 }: { x: number; o: number; u: number; b?: number }) => (
  <g>
    <Fl d={re(x - b / 2 - 1.200, o, 1.600, u - o)} f={KORALLE.dunkel} o={0.5} />
    <Fl d={re(x - b / 2, o, b, u - o)} f={KORALLE.grund} /><Fl d={re(x - b / 2, o, b * 0.3, u - o)} f={KORALLE.schatten} /><Fl d={re(x + b * 0.1, o, b * 0.28, u - o)} f={KORALLE.licht} />
    <Fl d={reihe(Math.floor((u - o) / 6), (i) => re(x - b / 2, o + 5 + i * 6, b, 0.6)).join('')} f={KORALLE.tief} o={0.7} /><Fl d={zungen(x - b / 2, x + b / 2, o + 2, (u - o) * 0.7, x)} f={SCHWARZ} o={0.5} />
    <Fl d={re(x - b / 2 - 1, o - 2.500, b + 2, 2.800)} f={KORALLE.kante} /><Fl d={re(x - b / 2 - 1, o + 0.200, b + 2, 0.900)} f={KORALLE.tief} />
  </g>
)

/** Kirche, Fassade von l bis l + 162, Bastion mit Glockenstuhl rechts */
function StThomas({ l }: { l: number }) {
  const [c, W, H] = [l + 55, 112, 82]
  const B = l + 136 // Mitte der Bastion
  const boegen = [c - 35, c, c + 35]
  return (
    <g>
      <Boden l={l} r={l + 164} />
      {/* ---- Mauerwerk ---- */}
      <Fl d={re(l, -H, W, H) + re(l + W - 2, -H - 3, 52, H + 3)} f={KORALLE.grund} />
      <Steine felder={[[l, -H + 2, W, H - 2], [l + W, -H, 48, H]]} saat={7} s={KORALLE} bs={8.500} hs={5} dichte={0.62} fuge={0.6} />
      <Fl d={putzflecken(l + 4, -H + 6, W - 8, H - 16, 7, 12)} f={KORALLE.kante} o={0.3} />
      {/* Bastion: dunkler verwittert */}
      <Fl d={putzflecken(l + W + 2, -H + 2, 44, H - 12, 9, 31)} f={SCHWARZ} o={0.3} /><Fl d={re(l + W - 2, -H - 3, 6, H + 3)} f={KORALLE.tief} o={0.55} /><Fl d={re(l + W + 46, -H - 3, 4, H + 3)} f={KORALLE.licht} />
      <Fl d={zungen(l, l + W, -H + 8, 34, 5)} f={SCHWARZ} o={0.44} /><Fl d={zungen(l + W, l + W + 49, -H + 2, 46, 9)} f={SCHWARZ} o={0.5} />
      <Fl d={reihe(19, (i) => `M${z(l + i * 8.600)} 0q${2 + (i % 3)} ${-5 - (i * 7) % 8} 8.600 0z`).join('')} f={SCHWARZ} o={0.36} />

      {/* ---- drei tiefe Rundbögen, darüber tief eingeschnittene Rechteckfenster ---- */}
      {boegen.map((x, i) => (
        <g key={x}>
          <Fl d={rundbogen(x, 0, 25, 47)} f={KORALLE.licht} /><Li d={`M${x - 12.500} 0v-34.500a12.500 12.500 0 0 1 25 0v34.500`} f={KORALLE.tief} b={0.900} /><Li d={reihe(7, (k) => { const w = (k + 0.5) * 0.449; return `M${z(x - Math.cos(w) * 9.600)} ${z(-34.500 - Math.sin(w) * 9.600)}L${z(x - Math.cos(w) * 12.300)} ${z(-34.500 - Math.sin(w) * 12.300)}` }).join('')} f={KORALLE.tief} b={0.700} />
          <Fl d={rundbogen(x, 0, 19, 44)} f={KORALLE.tief} /><Fl d={rundbogen(x + 2, 0, 15, 40)} f={i === 1 ? INNEN_W : HOLZ.schatten} />
          {i === 1 ? <><Fl d={rundbogen(x + 2.500, 0, 8, 26)} f={SCHEIN} o={0.5} /><Fl d={re(x + 1, -13, 3, 8) + re(x - 0.500, -11, 6, 1.400)} f={P.ocker.licht} /></> : <><Fl d={reihe(5, (k) => re(x - 5 + k * 2.900, -30 - (k > 0 && k < 4 ? 6 : 0), 2.500, 30 + (k > 0 && k < 4 ? 6 : 0))).join('')} f={mische(HOLZ.grund, P.terra.schatten, 0.4)} /><Fl d={re(x + 1.700, -38, 0.700, 38) + re(x - 5, -26, 14.500, 1)} f={HOLZ.dunkel} /></>}
          <Fl d={re(x - 10, -66, 20, 13)} f={KORALLE.tief} /><g data-dunkel=""><Fl d={re(x - 8, -64, 18, 9.500)} f={INNEN} /></g><Fl d={re(x - 10, -54.500, 20, 2)} f={KORALLE.kante} /><Fl d={re(x + 8, -64, 2, 9.500)} f={KORALLE.grund} />
        </g>
      ))}
      {[c - 55, c - 49, c - 20.500, c - 14.500, c + 14.500, c + 20.500, c + 49, c + 55].map((x) => <g key={x}><Rundsaeule x={x} o={-H + 9} u={-15} /></g>)}
      {[c - 52, c - 17.500, c + 17.500, c + 52].map((x) => <g key={x}><Fl d={re(x - 7.500, -15, 15, 15)} f={KORALLE.grund} /><Fl d={re(x - 7.500, -15, 3, 15)} f={KORALLE.schatten} /><Fl d={re(x + 5.500, -15, 2, 15)} f={KORALLE.licht} /><Fl d={re(x - 8.500, -16.500, 17, 2.200) + re(x - 8.500, -3, 17, 3)} f={KORALLE.kante} /><Fl d={re(x - 8.500, -14.300, 17, 0.900)} f={KORALLE.tief} /></g>)}

      {/* ---- schweres Gesims, flacher Giebel mit weißem Kreuz ---- */}
      <Fl d={re(l - 1, -H + 3, W + 2, 4)} f={KORALLE.schatten} /><Fl d={re(l - 3, -H - 1, W + 5, 4.500)} f={KORALLE.licht} /><Fl d={re(l - 3, -H - 1, W + 5, 1.200)} f={KORALLE.kante} /><Fl d={re(l - 3, -H + 3.400, W + 5, 1)} f={KORALLE.dunkel} />
      <Fl d={`M${c - 40} ${-H - 1}L${c} ${-H - 19}L${c + 40} ${-H - 1}z`} f={GIEBEL.licht} /><Fl d={`M${c - 40} ${-H - 1}L${c} ${-H - 19}v3L${c - 32} ${-H - 1}z`} f={GIEBEL.schatten} /><Li d={`M${c - 41} ${-H - 1.500}L${c} ${-H - 20}L${c + 41} ${-H - 1.500}`} f={GIEBEL.tief} b={1.800} /><Fl d={re(l, -H - 6, c - 36 - l, 5) + re(c + 36, -H - 6, l + W - c - 36, 5)} f={GIEBEL.grund} /><Fl d={re(l, -H - 6, c - 36 - l, 1.300) + re(c + 36, -H - 6, l + W - c - 36, 1.300)} f={GIEBEL.kante} />
      <Fl d={belag(l, l + W - 8, -H - 1, 21) + belag(l, l + 14, -H - 6, 33)} f={SCHWARZ} o={0.66} />
      <Fl d={re(c - 1.200, -H - 38, 2.400, 20) + re(c - 6, -H - 32.500, 12, 2.400)} f={N.weiss} /><Fl d={re(c - 1.200, -H - 38, 0.900, 20)} f={GIEBEL.schatten} />

      {/* ---- Bastion mit Nische und offenem, achteckigem Glockenstuhl ---- */}
      <Fl d={rundbogen(B, -17, 17, 31)} f={KORALLE.licht} /><Fl d={rundbogen(B, -18, 13, 27)} f={KORALLE.dunkel} /><Fl d={`M${B - 3.600} -18l1 -13q2.600 -3 5.200 0l1 13z`} f={N.weiss} /><Fl d={`M${B - 3.600} -18l1 -13q1.300 -1.500 2.600 -1.500q-2.400 6 -1.400 14.500z`} f={P.blau.licht} /><circle cx={B} cy={-33.500} r="2.100" fill={HAUT[0]} /><Fl d={re(B - 10, -18, 20, 2.600)} f={KORALLE.kante} />
      <Fl d={re(B - 26, -H - 6, 52, 5)} f={KORALLE.licht} /><Fl d={re(B - 26, -H - 6, 52, 1.300)} f={KORALLE.kante} /><Fl d={re(B - 26, -H - 1.200, 52, 1)} f={KORALLE.dunkel} /><Fl d={belag(B - 25, B + 18, -H - 6, 47)} f={SCHWARZ} o={0.66} />
      <Fl d={re(B - 20, -H - 13, 40, 7)} f={KORALLE.grund} /><Fl d={re(B - 20, -H - 13, 9, 7)} f={KORALLE.schatten} /><Fl d={re(B + 12, -H - 13, 8, 7)} f={KORALLE.licht} /><Fl d={zungen(B - 19, B + 19, -H - 13, 8, 3)} f={SCHWARZ} o={0.5} />
      <Fl d={re(B - 18, -H - 45, 36, 32)} f={mische(INNEN, N.glasS, 0.25)} o={0.42} />
      <Li d={`M${B} ${-H - 47}v6`} f={HOLZ.dunkel} b={1.500} /><Glocke x={B} y={-H - 31} g={0.85} s={stufen(P.ocker.schatten)} />
      <Fl d={[-19, -9, 6.500, 16.500].map((d) => re(B + d, -H - 45, 2.600, 32)).join('')} f={GIEBEL.licht} /><Fl d={[-19, -9, 6.500, 16.500].map((d) => re(B + d, -H - 45, 0.900, 32)).join('')} f={GIEBEL.tief} />
      <Fl d={re(B - 21, -H - 25, 42, 2)} f={GIEBEL.kante} /><Fl d={reihe(11, (i) => `M${B - 19 + i * 3.700} ${-H - 23}h1.500l0.700 5l-0.700 5h-1.500l-0.700 -5z`).join('')} f={GIEBEL.licht} /><Fl d={re(B - 21, -H - 14, 42, 1.600)} f={GIEBEL.grund} />
      <Fl d={`M${B - 27} ${-H - 44}L${B - 5} ${-H - 63}h10L${B + 27} ${-H - 44}z`} f={ROTBLECH.grund} /><Fl d={`M${B - 27} ${-H - 44}L${B - 5} ${-H - 63}h2L${B - 12} ${-H - 44}z`} f={ROTBLECH.schatten} /><Fl d={`M${B + 27} ${-H - 44}L${B + 5} ${-H - 63}h-2L${B + 12} ${-H - 44}z`} f={ROTBLECH.licht} /><Li d={`M${B - 6} ${-H - 46}L${B - 1.500} ${-H - 62}M${B + 6} ${-H - 46}L${B + 1.500} ${-H - 62}`} f={ROTBLECH.schatten} b={0.700} /><Fl d={re(B - 28, -H - 45, 56, 2.200)} f={ROTBLECH.kante} /><Fl d={re(B - 28, -H - 42.900, 56, 0.900)} f={ROTBLECH.dunkel} />
      <Fl d={re(B - 0.800, -H - 73, 1.600, 10) + re(B - 3.500, -H - 70, 7, 1.500)} f={GIEBEL.kante} />
      {/* Bewuchs in den Fugen */}
      <Fl d={graeser(l + W, l + W + 14, -H - 6, 7, 5, 1) + graeser(l + W + 34, l + W + 48, -H - 6, 6, 8, 0.9) + graeser(c + 40, c + 54, -H - 5.500, 5, 12, 0.8)} f={LAUB.grund} /><Farn x={l + W + 6} y={-52} g={0.700} saat={4} v={0.4} /><Farn x={l + W + 44} y={-66} g={0.800} saat={7} v={0.5} />
      {[[l + W + 9, 20], [l + W + 28, 26], [l + W + 46, 18]].map(([x, b], i) => <g key={x} transform={`translate(${x} 3)`}><Busch b={b} h={10} saat={i + 4} s={i % 2 ? LAUB_WARM : LAUB_KUEHL} bluete={i === 1 ? P.rot.licht : undefined} /></g>)}
    </g>
  )
}

const RINDE = stufen(mische(mische(N.betonS, P.creme.schatten, 0.5), P.holz.licht, 0.14))
/** Brettwurzel: dünne, hohe Platte; Ansatz am Stamm (tx, −h), läuft in weitem Schwung zum Boden bei (ex, ey) */
function Brettwurzel({ tx, h, ex, ey, innen, hell, saat }: { tx: number; h: number; ex: number; ey: number; innen: number; hell: number; saat: number }) {
  const d = ex - tx
  const v = Math.sign(d) || 1
  const f = hell > 0.6 ? RINDE.licht : hell > 0.3 ? RINDE.grund : RINDE.schatten
  const oben = `M${z(tx)} ${z(-h)}C${z(tx + d * 0.06)} ${z(-h * 0.52)} ${z(tx + d * 0.3)} ${z(-h * 0.2)} ${z(ex)} ${z(ey - 1.500)}`
  return (
    <g>
      <Fl d={`${oben}L${z(ex + v * 2)} ${z(ey + 0.600)}Q${z((ex + innen) / 2)} ${z(ey + 2.500)} ${z(innen)} ${z(ey * 0.4)}L${z(tx - v * 4)} ${z(-h * 0.8)}z`} f={f} />
      {/* unten im Schatten, Falten folgen dem Schwung */}
      <Fl d={`M${z(ex)} ${z(ey + 0.600)}Q${z((ex + innen) / 2)} ${z(ey + 2.500)} ${z(innen)} ${z(ey * 0.4)}L${z(innen + d * 0.05)} ${z(-h * 0.34)}Q${z(tx + d * 0.4)} ${z(-h * 0.06)} ${z(ex)} ${z(ey + 0.600)}z`} f={hell > 0.6 ? RINDE.grund : RINDE.tief} o={0.75} />
      <Li d={[0.24, 0.46, 0.66].map((t, i) => `M${z(tx + (innen - tx) * t)} ${z(-h * (0.82 - i * 0.1))}Q${z(tx + (innen - tx) * t + d * 0.12)} ${z(-h * 0.3)} ${z(innen + (ex - innen) * (0.7 - t * 0.7) + zufall(saat + i) * 3)} ${z(ey * 0.7)}`).join('')} f={hell > 0.6 ? RINDE.schatten : RINDE.dunkel} b={0.8} o={0.6} />
      {/* scharfe, helle Oberkante */}
      <Li d={oben} f={hell > 0.3 ? RINDE.kante : RINDE.grund} b={1.700} rund />
    </g>
  )
}

function Daobaum({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`} data-fuss="Dao-Baum">
      <Fl d="M-84 5q40 -9 92 -8t84 10q-40 8 -96 7t-80 -9z" f="#4d4632" o={0.28} />
      {/* ---- hintere Kronenteile, dann Äste und Stamm ---- */}
      <Krone saat={5} s={LAUB_KUEHL} lappen={8} ballen={[[-82, -150, 34, 21], [-46, -186, 38, 23], [10, -198, 40, 22], [62, -180, 36, 23], [90, -148, 30, 19], [0, -160, 46, 18]]} />
      <Fl d={stamm([[3, -122, 8], [14, -146, 5.500], [34, -164, 3.600], [58, -174, 2]]) + stamm([[-3, -124, 8], [-16, -146, 5.500], [-38, -162, 3.500], [-62, -168, 2]]) + stamm([[0, -120, 9], [3, -152, 6], [-3, -184, 3]]) + stamm([[8, -134, 4], [34, -146, 3], [70, -150, 1.600]]) + stamm([[-8, -136, 4], [-34, -144, 2.800], [-74, -146, 1.500]])} f={RINDE.schatten} />
      <Fl d={stamm([[8, -124, 2.400], [18, -146, 1.700], [37, -165, 1.100], [58, -175, 0.600]]) + stamm([[4, -122, 2.200], [6, -152, 1.600], [-1, -184, 0.800]]) + stamm([[-1, -126, 1.800], [-13, -147, 1.400], [-36, -163, 0.900]])} f={RINDE.kante} />
      <Fl d={`M-15 -58C-13 -84 -12 -104 -13 -130h26C12 -104 14 -84 17 -58L20 -10h-38z`} f={RINDE.grund} /><Fl d="M-15 -58C-13 -84 -12 -104 -13 -130h7C-6 -100 -6 -70 -8 -40z" f={RINDE.schatten} /><Fl d="M7 -130h6C12 -104 14 -84 17 -58l-1 14Q9 -80 7 -130z" f={RINDE.licht} />
      {/* fleckige Rinde: helle Schuppen, dunkle Narben */}
      <Fl d={reihe(16, (i) => { const [a, c, w] = [-10 + zufall(i * 3.1) * 20, -126 + zufall(i * 1.7) * 66, 2.400 + zufall(i) * 3.400]; return `M${z(a)} ${z(c)}q${z(w * 0.4)} -1.800 ${z(w)} -0.300q0.600 2.400 ${z(-w * 0.4)} 3q${z(-w * 0.8)} 0 ${z(-w * 0.6)} -2.700z` }).join('')} f={RINDE.kante} o={0.75} /><Fl d={reihe(11, (i) => { const [a, c] = [-11 + zufall(i * 5.3) * 21, -122 + zufall(i * 2.9) * 66]; return `M${z(a)} ${z(c)}q2.200 -1.200 3.600 0.200q-1.400 1.700 -3.600 -0.200z` }).join('')} f={RINDE.tief} o={0.8} />

      {/* ---- Brettwurzeln von hinten nach vorn, dazwischen tiefer Schatten ---- */}
      <Fl d="M-14 -80L-10 -58L-5 -76L0 -54L5 -78L10 -56L16 -82L32 -20L52 1H-46L-30 -20z" f={RINDE.dunkel} />
      <Brettwurzel tx={-14} h={84} ex={-74} ey={-1} innen={-26} hell={0.2} saat={3} /><Brettwurzel tx={16} h={88} ex={80} ey={-1} innen={30} hell={0.8} saat={5} />
      <Brettwurzel tx={-10} h={70} ex={-48} ey={5} innen={-14} hell={0.45} saat={7} /><Brettwurzel tx={13} h={72} ex={52} ey={5} innen={18} hell={0.9} saat={9} />
      <Fl d="M-9 -66Q-13 -26 -20 3L-10 5Q-4 -20 -3 -56z" f={RINDE.dunkel} /><Fl d="M10 -66Q14 -26 24 3L12 5Q6 -20 4 -56z" f={RINDE.tief} />
      <Brettwurzel tx={-3} h={78} ex={-18} ey={8} innen={0} hell={0.5} saat={11} /><Brettwurzel tx={3} h={64} ex={21} ey={8} innen={1} hell={0.8} saat={13} />
      <Fl d={graeser(-78, -44, 5, 6, 3, 0.6) + graeser(46, 84, 5, 6, 5, 0.6) + graeser(-16, 14, 10, 5, 9, 0.4)} f={GRAS.schatten} />
      {/* Moos an den Wurzeln, Farne in der Astgabel, Lianen */}
      <Fl d={reihe(16, (i) => { const [a, c] = [[-60, -6], [-52, -12], [-40, -5], [-34, -22], [-28, -2], [36, -20], [46, -3], [60, -9], [66, -4], [28, -34], [-24, -36], [-10, -4], [10, -2], [24, -8], [-44, -2], [40, -10]][i]; return blattAuf(a, c, zufall(i) * 360, 5, 3) }).join('')} f={LAUB_WARM.grund} o={0.8} />
      <Farn x={-10} y={-120} g={1.100} saat={5} v={-0.5} /><Farn x={11} y={-126} g={1} saat={8} v={0.5} /><Li d="M-52 -150q-3 30 1 54M36 -150q4 26 0 46M64 -152q2 18 -1 32" f={LAUB.schatten} b={1} /><Fl d={reihe(15, (i) => { const [a, c] = [[-52, -140 + i * 2.800], [37, -142 + i * 2.300], [64, -148 + i * 1.700]][i % 3]; return blattAuf(a, c, i % 2 ? 40 : 140, 5, 2.400) }).join('')} f={LAUB.licht} />
      {/* ---- vordere Krone, mit Lücken, durch die man die Äste sieht ---- */}
      <Krone saat={17} s={LAUB} lappen={6} ballen={[[-94, -160, 24, 14], [-62, -174, 26, 15], [-26, -200, 28, 15], [28, -206, 28, 14], [74, -190, 25, 15], [100, -160, 22, 13], [40, -178, 18, 10]]} /><Krone saat={29} s={LAUB_WARM} lappen={5} ballen={[[-44, -204, 17, 9], [54, -200, 17, 9], [88, -172, 14, 8], [-84, -170, 14, 8], [6, -190, 16, 8]]} />
    </g>
  )
}

export function DaoBaumKirche() {
  return (
    <g>
      <g transform="translate(206 2)"><Palme h={82} neig={9} saat={5} g={0.86} /></g>
      <StThomas l={30} />
      <Fl d="M-104 8q20 -10 90 -11t112 8q-20 10 -104 11t-98 -8z" f={GRAS.schatten} o={0.55} />
      <Daobaum x={-14} />
      {/* gefallenes Laub, Kinder zwischen den Wurzeln, einer misst den Stamm mit den Armen */}
      <Fl d={reihe(26, (i) => blattAuf(-96 + zufall(i * 3.7) * 170, 5 + zufall(i * 1.9) * 10, zufall(i) * 360, 3.600, 1.700)).join('')} f={P.ocker.schatten} o={0.8} /><Fl d={reihe(12, (i) => blattAuf(-90 + zufall(i * 2.3 + 4) * 160, 6 + zufall(i * 5.9) * 9, zufall(i + 7) * 360, 3.400, 1.600)).join('')} f={P.terra.licht} o={0.8} />
      <NurTag><Mensch x={-46} y={1} g={0.7} hemd={P.rot.licht} hose={P.blau.schatten} haar="zopf" saat={3} /><Mensch x={29} y={3} g={0.7} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="kappe" pose="winkt" saat={5} spiegel /></NurTag>
      <Mensch x={-14} y={10} hemd={N.weiss} hose={P.blau.schatten} haar="hut" saat={4} />
      <Mensch x={96} y={8} hemd={P.petrol.licht} hose={P.holz.schatten} haar="lang" last="schirm" saat={6} /><Mensch x={112} y={9} hemd={N.weiss} hose={P.petrol.schatten} saat={2} spiegel />
      <Mensch x={150} y={9} hemd={P.rot.licht} hose={P.blau.schatten} haar="zopf" pose="geht" saat={7} /><g transform="translate(166 11)"><Hund f={P.ocker.grund} /></g><g transform="translate(-84 9)"><Huhn f={N.weiss} /></g>
    </g>
  )
}
