// Mambusao nach Fotos: die Kirche St. Catherine of Alexandria. Sehr breite, niedrige Front in verblasstem Gelb, darüber eine graue,
// verwitterte Mauer, deren Oberkante zwischen Pfeilern mit Steinspitzen in Bögen durchhängt wie ein Tuch. Aus der Mitte wächst ein
// schlanker, sechseckiger Glockenturm. Nischen mit spitzem Giebel und blau-weißen Heiligen, ein Portal in Terrakotta, davor ein
// Zaun in Wellenform, bunte Croton-Sträucher und abgestellte Motorräder.
import { mische, N, P } from '../farben'
import { blattAuf, EISEN, Fl, INNEN, INNEN_W, LAMPE, Li, re, reihe, SCHEIN, stufen, z, zufall } from '../bauten/teile'
import { Boden, Glocke } from './bauteile-wz'
import { Baum, graeser, HAUT, LAUB, LAUB_KUEHL, LAUB_WARM, Mensch } from './natur'
import { belag, putzflecken, ring, rundbogen, zungen } from './verwitterung'
import { Kreuz } from './wahrzeichen'

const GELB = stufen(mische(mische(P.ocker.licht, P.creme.licht, 0.52), P.gruen.licht, 0.05))
const GRAU = stufen(mische(mische(N.betonS, P.creme.grund, 0.42), P.blau.licht, 0.08))
const DUNKEL = mische(N.asphaltS, P.gruen.schatten, 0.24)
const TERRA = stufen(mische(P.terra.grund, P.terra.licht, 0.4))
const BLAU = stufen(mische(P.blau.licht, N.glas, 0.3))

/** Pfeiler der Front: Abstand von der Mitte und Höhe */
const PFEILER: [number, number][] = [[23, 112], [56, 92], [93, 74], [131, 58]]
const [W, U] = [134, -52]
/** Oberkante: zwischen den Pfeilern hängt die Mauer durch; k rückt sie nach unten */
const kante = (k = 0) => {
  const h = (v: 1 | -1) => PFEILER.slice(1).map(([x, y], i) => { const [a, b] = PFEILER[i]; const m = a + (x - a) * 0.56; return { x: v * x, y: -y + k, qx: v * m, qy: -y + k + (i === 2 ? 1 : 3) + 1, ax: v * a, ay: -b + k } })
  return { rechts: h(1), links: h(-1) }
}
const oben = (k = 0) => { const { rechts, links } = kante(k); return `M${z(links[2].x - 3)} ${z(links[2].y)}L${z(links[2].x)} ${z(links[2].y)}` + [...links].reverse().map((q) => `Q${z(q.qx)} ${z(q.qy)} ${z(q.ax)} ${z(q.ay)}`).join('') + `L${z(rechts[0].ax)} ${z(rechts[0].ay)}` + rechts.map((q) => `Q${z(q.qx)} ${z(q.qy)} ${z(q.x)} ${z(q.y)}`).join('') + `L${z(rechts[2].x + 3)} ${z(rechts[2].y)}` }

const Doppelpilaster = ({ x, o, u, f, saat }: { x: number; o: number; u: number; f: typeof GELB; saat: number }) => <>{[-5, 0.8].map((d) => <g key={d}><Fl d={re(x + d - 1, o, 1.200, u - o)} f={f.tief} o={0.5} /><Fl d={re(x + d, o, 4.200, u - o)} f={f.licht} /><Fl d={re(x + d, o, 1.200, u - o)} f={f.schatten} /><Fl d={re(x + d + 3.500, o, 0.700, u - o)} f={f.kante} /><Fl d={zungen(x + d, x + d + 4.200, o + 2, (u - o) * 0.75, saat + d)} f={DUNKEL} o={0.34} /></g>)}<Fl d={re(x - 6.200, u - 9, 12.400, 9)} f={f.grund} /><Fl d={re(x - 6.200, u - 9, 12.400, 1.400)} f={f.kante} /><Fl d={re(x - 6.200, u - 9, 2.400, 9)} f={f.schatten} /></>

/** Nische mit spitzem Giebel; Heiliger in Blau und Weiß */
const Spitznische = ({ x, u, g = 1, v = 0 }: { x: number; u: number; g?: number; v?: number }) => {
  const haus = (b: number, h: number, s: number, dx = 0, dy = 0) => `M${dx - b / 2} ${dy}v${-h}L${dx} ${dy - h - s}L${dx + b / 2} ${dy - h}v${h}z`
  return (
    <g transform={`translate(${x} ${u}) scale(${g})`}>
      <Fl d={haus(17, 21, 9, -0.9, 1)} f={GELB.tief} o={0.6} /><Fl d={haus(16, 21, 9)} f={GELB.kante} /><Fl d={haus(12, 20, 6.500)} f={GELB.schatten} /><Fl d={haus(9.500, 19.500, 5, 1)} f={mische(BLAU.tief, GRAU.tief, 0.5)} />
      <Fl d="M-3 -1l0.600 -13q2.800 -2.600 5.600 0l0.800 13z" f={v % 2 ? N.weiss : BLAU.licht} /><Fl d="M-3 -1l0.600 -13q1.200 -1.200 2.400 -1.300q-2 6 -0.800 14.300z" f={v % 2 ? BLAU.grund : BLAU.schatten} /><Fl d="M1.200 -13l3 4l-0.600 1.600l-3 -3z" f={v % 2 ? BLAU.licht : N.weiss} /><circle cx="0.400" cy="-17" r="2" fill={HAUT[2]} /><circle cx="0.400" cy="-17.400" r="3.100" fill="none" stroke={P.ocker.licht} strokeWidth="0.700" />
      <Fl d={re(-9.500, -1, 19, 2.600)} f={GELB.kante} /><Fl d={re(-9, 1.600, 18, 1)} f={GELB.tief} />
    </g>
  )
}
/** Steinspitze auf einem Pfeiler: gefaltete Blattform auf Sockel */
const Spitze = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}><Fl d="M-6 0h12v-3.500h-12z" f={GRAU.licht} /><Fl d="M-6 -3.500h12v1.100h-12z" f={GRAU.kante} /><Fl d="M-4 -3.500q-1.500 -7 1.500 -10q1.600 -2 2.500 -7q0.900 5 2.500 7q3 3 1.500 10z" f={GRAU.grund} /><Fl d="M-4 -3.500q-1.500 -7 1.500 -10q1.600 -2 2.500 -7q-1.500 8 -0.600 17z" f={GRAU.tief} /><Li d="M1.800 -4q0.400 -6 0 -9" f={GRAU.kante} b={0.8} /></g>

/** Abgestelltes Motorrad, Hinterrad links */
const Motorrad = ({ x, y, f }: { x: number; y: number; f: string }) => <g transform={`translate(${x} ${y})`} data-fuss="Motorrad"><Fl d={ring(-8, -4, 4) + ring(9, -4, 4)} f={EISEN.schatten} /><Fl d={ring(-8, -4, 2) + ring(9, -4, 2)} f={N.betonS} /><Fl d="M-9 -6l3 -5h8l3 2l2 -3l1.500 1l-3 6h-7l-3 2z" f={f} /><Fl d="M-9 -11h9v2h-9z" f={N.dunkel} /><Li d="M9 -4l-3 -10l-3 -1M-4 -4h7" f={EISEN.licht} b={1.200} /></g>

function Turmaufsatz() {
  const stock = (u: number, h: number, b: number, offen: number) => {
    const [l, r, k] = [-b / 2, b / 2, b * 0.24]
    return (
      <g>
        <Fl d={re(l, u - h, b, h)} f={GRAU.licht} /><Fl d={re(l, u - h, k, h)} f={GRAU.schatten} /><Fl d={re(r - k, u - h, k, h)} f={GRAU.kante} /><Fl d={re(l + k - 0.500, u - h, 1, h) + re(r - k - 0.500, u - h, 0.800, h)} f={GRAU.tief} o={0.6} />
        <Fl d={zungen(l, r, u - h + 1, h * 0.7, u)} f={DUNKEL} o={0.42} />
        <Fl d={rundbogen(0, u - 5, b * 0.34, offen)} f={GRAU.tief} /><Fl d={rundbogen(0.500, u - 5, b * 0.26, offen - 1.500)} f={INNEN} /><Fl d={rundbogen(l + k * 0.5, u - 5, k * 0.44, offen - 2) + rundbogen(r - k * 0.5, u - 5, k * 0.44, offen - 2)} f={INNEN} />
        <Fl d={re(l - 2, u - h - 2, b + 4, 3.200)} f={GRAU.licht} /><Fl d={re(l - 2, u - h - 2, b + 4, 1)} f={GRAU.kante} /><Fl d={re(l - 1, u - h + 1.200, b + 2, 1)} f={GRAU.tief} /><Fl d={belag(l - 1, r - 4, u - h - 2, u + 7)} f={DUNKEL} o={0.6} />
      </g>
    )
  }
  return (
    <g>
      {stock(-108, 38, 31, 17)}{stock(-148, 32, 27, 23)}
      <Glocke x={0.500} y={-166} g={0.7} s={stufen(P.ocker.schatten)} />
      <Fl d="M-16 -182L0 -200L16 -182z" f={GRAU.grund} /><Fl d="M-16 -182L0 -200L-6 -182z" f={GRAU.tief} /><Fl d="M16 -182L0 -200L7 -182z" f={GRAU.licht} /><Fl d="M-9 -188q4 -3 7 -8l0 8z" f={DUNKEL} o={0.4} />
      <Kreuz x={0} y={-199} h={14} f={EISEN} />
    </g>
  )
}

export function MambusaoKirche() {
  const seiten = [-1, 1] as const
  return (
    <g>
      <g transform="translate(-152 3)"><Baum h={128} b={80} saat={5} s={LAUB_KUEHL} /></g><g transform="translate(163 3)"><Baum h={96} b={56} saat={9} s={LAUB_WARM} /></g>
      <Boden l={-W} r={W} />
      <Turmaufsatz />
      {/* ---- obere graue Mauer mit durchhängender Kante ---- */}
      <Fl d={`${oben()}V${U}H${-W}z`} f={GRAU.grund} />
      <Fl d={putzflecken(-90, -76, 180, 24, 9, 4) + putzflecken(-50, -92, 100, 38, 7, 14)} f={GRAU.licht} o={0.7} /><Fl d={putzflecken(-120, -66, 240, 14, 8, 24) + putzflecken(-54, -94, 108, 30, 5, 34)} f={DUNKEL} o={0.16} />
      {/* Regenspuren laufen von der Kante herab */}
      <Fl d={seiten.flatMap((v) => PFEILER.slice(1).map(([x, y], i) => { const a = PFEILER[i][0]; const [l, r] = v > 0 ? [a + 7, x - 7] : [-x + 7, -a - 7]; return zungen(l, r, -y + 1.500 + (i === 2 ? 2 : 3), (y - 50) * 0.8, x + v * 7) })).join('')} f={DUNKEL} o={0.42} />
      <Li d={oben(2.600)} f={GRAU.tief} b={1.200} /><Li d={oben(0.500)} f={GRAU.licht} b={3} /><Li d={oben(-0.900)} f={GRAU.kante} b={1} />
      <Fl d={[kante().rechts, kante().links].flat().flatMap((k, i) => [0.2, 0.42, 0.62, 0.8].map((t0, j) => { const t = t0 + zufall(i * 4 + j) * 0.1; const pkt = (q: number) => [(1 - q) ** 2 * k.ax + 2 * q * (1 - q) * k.qx + q * q * k.x, (1 - q) ** 2 * k.ay + 2 * q * (1 - q) * k.qy + q * q * k.y]; const [x0, y0] = pkt(t); const [x1, y1] = pkt(t + 0.09 + zufall(i + j * 3) * 0.07); return `M${z(x0)} ${z(y0 - 0.600)}L${z(x1)} ${z(y1 - 0.600)}l0.500 3q${z((x0 - x1) * 0.5)} ${z((y0 - y1) * 0.5 + 1.600)} ${z(x0 - x1)} ${z(y0 - y1)}z` })).join('')} f={DUNKEL} o={0.6} />
      {/* kleine Spitzfenster */}
      {[-74, -40, 40, 74].map((x, i) => { const u = i % 3 ? -62 : -57; const h = i % 3 ? 16 : 11; return <g key={x}><Fl d={`M${x - 5.500} ${u}v${-h}l5.500 -5l5.500 5v${h}z`} f={GRAU.kante} /><Fl d={`M${x - 3.800} ${u}v${-h + 0.500}l3.800 -3.500l3.800 3.500v${h - 0.500}z`} f={mische(N.glasS, P.blau.licht, 0.35)} /><Li d={`M${x} ${u}v${-h - 3}M${x - 3.800} ${u - h * 0.5}h7.600`} f={GRAU.licht} b={0.8} /><Fl d={re(x - 6.500, u, 13, 1.800)} f={GRAU.licht} /></g> })}
      {/* ---- untere gelbe Mauer ---- */}
      <Fl d={re(-W, U, 2 * W, -U)} f={GELB.grund} />
      <Fl d={putzflecken(-W + 4, U + 6, 2 * W - 16, 36, 16, 41)} f={GELB.kante} o={0.6} /><Fl d={putzflecken(-W + 4, U + 8, 2 * W - 16, 34, 9, 57)} f={GELB.schatten} o={0.5} />
      <Fl d={re(-W, U, 5, -U)} f={GELB.schatten} /><Fl d={re(W - 3, U, 3, -U)} f={GELB.kante} />
      <Fl d={zungen(-W, W, U + 5, 26, 63)} f={DUNKEL} o={0.32} /><Fl d={reihe(28, (i) => `M${z(-W + i * 9.500)} 0q${2 + (i % 3)} ${-4 - (i * 7) % 8} 9.500 0z`).join('')} f={DUNKEL} o={0.36} />
      <Fl d={re(-W - 2, U - 2.500, 2 * W + 4, 5)} f={GELB.licht} /><Fl d={re(-W - 2, U - 2.500, 2 * W + 4, 1.200)} f={GELB.kante} /><Fl d={re(-W - 1, U + 2.500, 2 * W + 2, 1)} f={GELB.tief} /><Fl d={belag(-W, W - 6, U - 2.500, 77)} f={DUNKEL} o={0.5} />
      {seiten.flatMap((v) => PFEILER.map(([x, y], i) => <g key={`${v}${x}`}><Doppelpilaster x={v * (i === 3 ? x - 3 : x)} o={-y + 2} u={U - 2.500} f={GRAU} saat={x + v} /><Doppelpilaster x={v * (i === 3 ? x - 3 : x)} o={U + 3.500} u={0} f={GELB} saat={x + v * 3} /><Spitze x={v * (i === 3 ? x - 3 : x)} y={-y + 1} /></g>))}
      {[-112, -74, -40, 40, 74, 112].map((x, i) => <Spitznische key={x} x={x} u={-11} v={i} />)}

      {/* ---- Mitte: Katharina mit dem Rad, darunter das Terrakotta-Portal ---- */}
      <Spitznische x={0} u={-68} g={1.080} v={1} /><circle cx="7" cy="-73" r="3" fill="none" stroke={P.holz.grund} strokeWidth="1.100" /><Li d="M7 -76v6M4 -73h6" f={P.holz.grund} b={0.7} />
      <Fl d={rundbogen(-1, 0, 38, 59)} f={GELB.tief} o={0.6} /><Fl d={rundbogen(0, 0, 37, 58)} f={TERRA.grund} /><Li d="M-15.800 0v-39.500a15.800 15.800 0 0 1 31.600 0v39.500" f={TERRA.licht} b={2} /><Li d="M-13 0v-39a13 13 0 0 1 26 0v39" f={TERRA.tief} b={1.200} /><Fl d={re(-18.500, -39, 6, 2) + re(12.500, -39, 6, 2) + re(-19, -4, 7, 4) + re(12, -4, 7, 4)} f={TERRA.kante} /><Fl d={re(-18.500, -37, 2, 33)} f={TERRA.schatten} />
      <Fl d={rundbogen(0, 0, 24, 50)} f={INNEN} /><Fl d={re(-8, -34, 18, 34)} f={INNEN_W} /><Fl d={rundbogen(1.500, 0, 9, 25)} f={SCHEIN} o={0.45} /><Fl d={re(-1, -11, 5, 5) + re(0.900, -18, 1.300, 6) + re(-0.900, -16, 4.900, 1.200)} f={P.ocker.licht} /><Fl d={ring(-4, -28, 1.200) + ring(7, -28, 1.200)} f={LAMPE} />
      <Fl d={re(-12, -37, 24, 2.200)} f={TERRA.grund} /><Li d="M0 -37v-12.500M-4.500 -37l-3 -9.500M4.500 -37l3 -9.500M-8.500 -37l-3 -5M8.500 -37l3 -5" f={GELB.licht} b={0.9} />
      <Fl d="M-12 0v-34l5 2v32zM12 0v-34l-5 2v32z" f={P.holz.grund} /><Fl d="M-12 0v-34l1.500 0.600v33.400z" f={P.holz.schatten} />
      <Fl d={re(-20, -1.500, 40, 2.200) + re(-23, 0.700, 46, 2.300)} f={GRAU.licht} /><Fl d={re(-20, -1.500, 40, 0.800) + re(-23, 0.700, 46, 0.800)} f={GRAU.kante} /><Fl d={re(-23, 3, 46, 0.900)} f={GRAU.tief} />

      {/* ---- davor: Croton-Hecke hinter dem Wellenzaun, Motorräder ---- */}
      {seiten.map((v) => { const [l, r] = v < 0 ? [-130, -30] : [30, 130]; return (
        <g key={v}>
          <Fl d={graeser(l, r, 4, 13, 7 + v, 1.100)} f={LAUB.schatten} />
          <Fl d={reihe(42, (i) => blattAuf(l + zufall(i * 1.3 + v) * (r - l), 3 - zufall(i * 2.7) * 4, 270 + (zufall(i) - 0.5) * 80, 9 + zufall(i * 3) * 4, 3)).join('')} f={P.rot.grund} /><Fl d={reihe(26, (i) => blattAuf(l + zufall(i * 2.3 + v) * (r - l), 3 - zufall(i * 1.7) * 4, 270 + (zufall(i + 4) - 0.5) * 80, 8 + zufall(i * 3) * 4, 2.600)).join('')} f={LAUB_WARM.licht} /><Fl d={reihe(14, (i) => blattAuf(l + zufall(i * 3.3 + v) * (r - l), 2 - zufall(i) * 4, 270 + (zufall(i + 9) - 0.5) * 80, 9, 2.400)).join('')} f={P.ocker.licht} />
          <Fl d={`M${l} 9V1` + reihe(5, () => 'q10 9 20 0').join('') + 'V9z'} f={GELB.licht} /><Li d={`M${l} 1` + reihe(5, () => 'q10 9 20 0').join('')} f={GELB.kante} b={1.300} /><Fl d={re(l, 7.500, r - l, 1.500)} f={GELB.tief} /><Fl d={reihe(6, (i) => `M${l + i * 20 - 2.500} 9l0.800 -11l1.700 -2l1.700 2l0.800 11z`).join('')} f={GELB.licht} /><Fl d={reihe(6, (i) => `M${l + i * 20 - 2.500} 9l0.800 -11l1 -1.200v12.200z`).join('')} f={GELB.schatten} /><Fl d={zungen(l, r, 5, 5, 5 + v)} f={DUNKEL} o={0.3} />
        </g>
      ) })}
      <Motorrad x={104} y={15} f={P.blau.grund} /><Motorrad x={128} y={16} f={P.rot.grund} /><Motorrad x={-108} y={15} f={P.petrol.grund} />
      <Mensch x={-9} y={9} hemd={N.weiss} hose={P.blau.schatten} haar="zopf" saat={3} /><Mensch x={8} y={10} hemd={BLAU.licht} hose={P.holz.schatten} saat={5} spiegel /><Mensch x={150} y={12} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="lang" last="tasche" pose="geht" saat={4} />
    </g>
  )
}
