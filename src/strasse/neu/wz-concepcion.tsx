// Concepcion: Blick über die Bucht auf Pan de Azucar mit dem steilen Mount Manaphag (574 m). Nach Fotos vom Schiff und vom Ufer:
// spitzer, oben leicht gerundeter Kegel, links gleichmäßig steil, rechts eine Schulter mit nacktem Fels, am Fuß Palmen und Hütten;
// rechts dahinter ein zweiter, niedrigerer Gipfel, davor kleine dunkle Inseln. Die helle Sandbank liegt frei in der Bucht.
// Einzige Stelle, an der hinter der Häuserzeile Meer liegt (von Nikolas so bestellt).
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { BAMBUS, blattAuf, Fl, HOLZ, INNEN_W, LAMPE, Li, re, reihe, SCHEIN, stufen, z, zufall, type Stufen } from '../bauten/teile'
import { Bangka, MEER } from './boote'
import { Felsblock } from './fels'
import { Baum, Busch, graeser, GRAS, LAUB, LAUB_KUEHL, LAUB_WARM, Mensch, Palme } from './natur'
import { NurNacht, NurTag } from './spaet'

/** Wasserlinie am Horizont und Uferlinie vorn */
const [H, U] = [-62, -13]
const [L, R] = [-222, 222]
const SAND = stufen(mische(P.creme.grund, P.ocker.licht, 0.24))
const dunst = (s: Stufen, k: number): Stufen => stufen(mische(s.grund, mische(P.blau.licht, N.glas, 0.55), k))
const WALD = dunst(LAUB, 0.12)
const WALD_K = dunst(LAUB_KUEHL, 0.2)
const WALD_W = dunst(LAUB_WARM, 0.12)
const FERN = dunst(LAUB_KUEHL, 0.56)
const FELS = stufen(mische(mische(N.betonS, N.asphalt, 0.24), P.blau.licht, 0.16))
type P2 = [number, number]
const an = (x: number, y: number, k: ReactNode, g = 1) => <g transform={`translate(${x} ${y})${g === 1 ? '' : ` scale(${g})`}`}>{k}</g>
/** weiche Linie durch Punkte */
const weich = (p: P2[], start = 'M') => `${start}${z(p[0][0])} ${z(p[0][1])}` + p.slice(1, -1).map(([x, y], i) => `Q${z(x)} ${z(y)} ${z((x + p[i + 2][0]) / 2)} ${z((y + p[i + 2][1]) / 2)}`).join('') + `L${z(p[p.length - 1][0])} ${z(p[p.length - 1][1])}`

/** Umriss des Manaphag, Fuß auf der Wasserlinie */
const BERG: P2[] = [[-100, H], [-86, -74], [-74, -92], [-62, -112], [-52, -124], [-40, -146], [-30, -160], [-18, -180], [-8, -190], [0, -201], [10, -207], [20, -208], [30, -203], [39, -193], [48, -180], [58, -170], [66, -156], [80, -147], [92, -140], [102, -126], [114, -114], [126, -96], [142, -84], [156, -74], [172, H]]
const kamm = (x: number) => { const i = Math.max(1, BERG.findIndex((q) => q[0] >= x)); const [a, b] = [BERG[i - 1], BERG[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / Math.max(0.1, b[0] - a[0]) }
/** Baumkronen als gewellter Saum */
const saum = (von: number, bis: number, y: (x: number) => number, g: number, saat: number) => reihe(Math.round((bis - von) / (g * 1.3)), (i) => { const x = von + i * g * 1.3; const r = g * (0.8 + zufall(saat + i) * 0.5); return `M${z(x - r)} ${z(y(x) + r * 0.5)}a${z(r)} ${z(r * 0.86)} 0 0 1 ${z(2 * r)} 0z` }).join('')

function Manaphag() {
  // Schlucht: beginnt spitz, wird nach unten breiter und windet sich
  const schlucht = (p: P2[], b: number) => { const n = p.length - 1; return weich([p[0], ...p.slice(1).map(([x, y], i): P2 => [x - (b * (i + 1)) / n, y])]) + weich([...p.slice(1).map(([x, y], i): P2 => [x + (b * (i + 1)) / n, y]).reverse(), p[0]], 'L') + 'z' }
  // Baumkronen am Hang: Reihen kleiner Bögen, nach unten größer
  const kronen = (von: number, bis: number, n: number, saat: number) => reihe(n, (i) => { const x = von + zufall(saat + i * 1.37) * (bis - von); const o = kamm(x) + 7; const y = o + zufall(saat * 2 + i * 2.11) * (H - 8 - o); const r = 2 + (1 - (H - y) / 150) * 2.200; return y > H - 8 ? '' : `M${z(x - r)} ${z(y)}a${z(r)} ${z(r * 0.9)} 0 0 1 ${z(2 * r)} 0q${z(-r)} ${z(r * 0.6)} ${z(-2 * r)} 0z` }).join('')
  /** Felswand: senkrecht zerklüftet, oben Licht, unten vom Wald verdeckt */
  const wand = (x: number, y: number, b: number, h: number, saat: number, dunkel = false) => { const n = Math.max(3, Math.round(b / 6)); const o = reihe(n + 1, (i): P2 => [x + (i * b) / n, y + zufall(saat + i) * h * 0.4 + (i * h * 0.5) / n]); const u = reihe(n + 1, (i): P2 => [x + (i * b) / n - 2, y + h * (0.7 + zufall(saat * 3 + i) * 0.36) + (i * h * 0.5) / n]); return <g key={x}><Fl d={o.map(([a, c], i) => `${i ? 'L' : 'M'}${z(a)} ${z(c)}`).join('') + [...u].reverse().map(([a, c]) => `L${z(a)} ${z(c)}`).join('') + 'z'} f={dunkel ? FELS.schatten : FELS.grund} /><Fl d={reihe(n, (i) => (i % 2 ? '' : `M${z(o[i][0])} ${z(o[i][1])}L${z(o[i + 1][0] - 1)} ${z(o[i + 1][1])}L${z(u[i + 1][0] - 2)} ${z(u[i + 1][1])}L${z(u[i][0])} ${z(u[i][1])}z`)).join('')} f={dunkel ? FELS.tief : FELS.schatten} /><Li d={reihe(n, (i) => `M${z(o[i][0])} ${z(o[i][1])}L${z(o[i + 1][0])} ${z(o[i + 1][1])}`).join('')} f={dunkel ? FELS.grund : FELS.licht} b={1.100} /><Fl d={reihe(n + 1, (i) => { const r = 2.600 + zufall(saat + i * 7) * 1.600; return `M${z(u[i][0] - r)} ${z(u[i][1] + 1)}a${z(r)} ${z(r)} 0 0 1 ${z(2 * r)} 0q${z(-r)} 3 ${z(-2 * r)} 0z` }).join('')} f={dunkel ? WALD_K.grund : WALD.grund} /></g> }
  return (
    <g>
      <Fl d={weich(BERG) + 'z'} f={WALD.grund} />
      {/* Schattenseite links, ausgefranst entlang des Grats */}
      <Fl d={`${weich(BERG.slice(0, 12))}Q14 -190 21 -182T9 -160Q20 -146 8 -136T16 -112Q-4 -102 4 -90T-6 ${H}z`} f={WALD_K.schatten} />
      {/* breite Rücken im Licht, dazwischen Schluchten */}
      <Fl d={schlucht([[24, -204], [38, -170], [34, -138], [46, -104], [42, H]], 15) + schlucht([[72, -151], [82, -126], [94, -104], [98, H]], 14) + schlucht([[108, -120], [128, -92], [140, H]], 11)} f={WALD.licht} />
      <Fl d={schlucht([[30, -178], [22, -146], [28, -112], [18, H]], 5) + schlucht([[60, -152], [64, -122], [74, -96], [70, H]], 5) + schlucht([[100, -124], [108, -98], [120, H]], 4)} f={WALD.schatten} />
      <Fl d={schlucht([[-8, -186], [-22, -148], [-18, -112], [-36, H]], 9) + schlucht([[-40, -144], [-54, -108], [-66, H]], 8)} f={WALD_K.grund} /><Fl d={schlucht([[-2, -170], [-6, -136], [2, -106], [-8, H]], 4) + schlucht([[-34, -140], [-42, -108], [-50, H]], 3.500)} f={WALD_K.tief} />
      {/* Baumkronen, links kühl, rechts warm; dazwischen trockenes Gras */}
      <Fl d={kronen(-88, 8, 70, 3)} f={WALD_K.grund} /><Fl d={kronen(-80, 4, 40, 19)} f={WALD_K.tief} /><Fl d={kronen(16, 160, 80, 7)} f={WALD.schatten} /><Fl d={kronen(20, 160, 80, 23)} f={WALD_W.licht} o={0.75} /><Fl d={kronen(22, 160, 50, 41)} f={WALD.kante} o={0.6} />
      {wand(44, -170, 25, 21, 5)}{wand(80, -138, 28, 20, 9)}{wand(48, -126, 17, 14, 14)}{wand(112, -106, 19, 12, 17)}{wand(-30, -146, 13, 15, 21, true)}{wand(84, -98, 14, 10, 27)}
      {/* Waldsaum auf den Kanten */}
      <Fl d={saum(-92, 8, (x) => kamm(x) + 1, 2.200, 4)} f={WALD_K.schatten} /><Fl d={saum(12, 162, (x) => kamm(x) + 1, 2.100, 9)} f={WALD.licht} />
      {/* Fuß: dichter Wald, Kokospalmen, Strand, Hütten */}
      <Fl d={saum(-88, 162, (x) => H - 9 - Math.sin((x + 90) / 80) * 3, 6, 14)} f={WALD_K.schatten} /><Fl d={saum(-86, 160, () => H - 5, 5, 25)} f={WALD.grund} /><Fl d={saum(-20, 158, () => H - 4, 3.600, 33)} f={WALD.licht} />
      {([[-70, 15], [-58, 18], [-6, 17], [4, 20], [12, 16], [62, 18], [74, 15], [118, 17], [128, 14], [142, 12]] as const).map(([x, h], i) => <g key={x}>{an(x, H + 1, <Palme h={62} neig={i % 2 ? 6 : -6} saat={i + 2} />, h / 62)}</g>)}
      <Fl d={`M-96 ${H + 0.500}q20 -3 60 -2.400q40 -2 90 -0.400q60 -1.400 116 2.800z`} f={SAND.licht} />
      {([[-34, P.terra.grund], [-24, BAMBUS.grund], [28, P.petrol.licht], [38, BAMBUS.grund], [48, P.rot.grund], [94, BAMBUS.grund], [104, P.blau.licht]] as const).map(([x, f]) => <g key={x}><Fl d={re(x - 3, H - 5, 6, 4)} f={SAND.schatten} /><Fl d={re(x - 0.8, H - 4, 1.800, 2.600)} f={INNEN_W} /><Fl d={`M${x - 4.200} ${H - 4.600}l2 -3.200h4.400l2 3.200z`} f={f} /></g>)}
      {/* Wolkenfetzen am Gipfel */}
      <Fl d="M34 -186q8 -6 16 -2q8 -5 15 0q9 -1 11 4q-12 3 -22 2q-13 1 -20 -4z" f={N.weiss} o={0.86} /><Fl d="M-34 -160q7 -4 13 -1q7 -3 11 1q-8 4 -14 3q-7 1 -10 -3z" f={N.weiss} o={0.6} />
    </g>
  )
}
/** Flache bewaldete Insel am Horizont */
const Nebeninsel = ({ l, r, h, saat, s, spitz }: { l: number; r: number; h: number; saat: number; s: Stufen; spitz?: number }) => { const m = spitz ?? (l + r) / 2; const y = (x: number) => { const t = x < m ? (x - l) / (m - l) : (r - x) / (r - m); return H - h * (spitz === undefined ? Math.sqrt(Math.max(0, t)) : Math.max(0, t) ** 0.9) }; const p = reihe(13, (i): P2 => { const x = l + ((r - l) * i) / 12; return [x, y(x)] }); return <g><Fl d={weich(p) + `L${r} ${H}L${l} ${H}z`} f={s.grund} /><Fl d={weich(p.slice(0, 7)) + `L${z(p[6][0] - 6)} ${H}L${l} ${H}z`} f={s.schatten} /><Fl d={saum(l + 2, r - 2, y, 2.800, saat)} f={s.grund} /><Fl d={saum(m, r - 4, (x) => y(x) + 4, 3, saat + 7)} f={s.licht} /></g> }

export function PanDeAzucar() {
  return (
    <g>
      {/* ---- Ferne: Igbon und weitere Inseln ---- */}
      <Nebeninsel l={92} r={244} h={88} saat={3} s={FERN} spitz={172} /><Nebeninsel l={-246} r={-62} h={42} saat={8} s={FERN} />
      <Manaphag />
      <Nebeninsel l={-196} r={-92} h={25} saat={12} s={WALD_K} /><Fl d={`M-200 ${H + 0.500}q50 -3 112 0z`} f={SAND.licht} />
      {/* ---- Meer: hinten hell und dunstig, zum Ufer flach und türkis ---- */}
      <Fl d={re(L, H, R - L, 1 + U - H + 6)} f={MEER.grund} /><Fl d={re(L, H, R - L, 5)} f={mische(MEER.licht, N.glas, 0.3)} /><Fl d={re(L, H + 5, R - L, 6)} f={mische(MEER.licht, MEER.grund, 0.5)} />
      <Fl d={weich([[L, -26], [-170, -29], [-110, -25], [-50, -29], [20, -26], [90, -29], [160, -25], [R, -28]]) + `V${U + 6}H${L}z`} f={mische(MEER.licht, N.glas, 0.25)} /><Fl d={weich([[L, -19], [-160, -21], [-80, -18.500], [0, -21], [90, -18.500], [170, -21], [R, -19]]) + `V${U + 6}H${L}z`} f={mische(MEER.licht, N.glas, 0.6)} />
      {/* Spiegelung des Bergs, Glitzern */}
      <Fl d={reihe(11, (i) => { const b = (118 - i * 9) * (0.8 + zufall(i) * 0.3); return `M${z(24 - b)} ${z(H + 2 + i * 2.100)}h${z(b * 1.900)}l-4 1.300h${z(-b * 1.800)}z` }).join('')} f={MEER.tief} o={0.34} />
      <Li d={reihe(44, (i) => `M${z(L + zufall(i * 1.7) * (R - L))} ${z(H + 4 + zufall(i * 2.9) * 42)}h${z(5 + zufall(i) * 9)}`).join('')} f={N.weiss} b={0.7} o={0.6} rund />
      {/* ---- Sandbank mit Sonnenschirmen ---- */}
      <Fl d="M-60 -37q26 -6 70 -6.500q60 -2 118 3q30 2 34 4.500q-20 4 -76 4.500q-90 2 -130 -1.500q-16 -1.500 -16 -4z" f={mische(MEER.licht, N.glas, 0.75)} /><Fl d="M-48 -38q26 -5 66 -5q56 -2 106 2.500q24 2 24 3.500q-20 2.500 -66 2.500q-80 1.500 -114 -0.8q-14 -1 -16 -2.700z" f={SAND.schatten} /><Fl d="M-48 -38.500q26 -5 66 -5q56 -2 106 2.500q24 2 24 3.200q-22 1 -66 0.700q-80 1.600 -114 0.400q-14 -0.600 -16 -1.800z" f={SAND.licht} /><Fl d="M-10 -41q40 -2.500 96 0q-40 2 -96 0z" f={SAND.kante} />
      {([[4, P.rot.licht, 1], [104, P.ocker.licht, 0.9]] as const).map(([x, f, g]) => <g key={x} transform={`translate(${x} -39.500) scale(${g})`}><Li d="M0 1V-14" f={HOLZ.licht} b={1} /><Fl d="M-10 -12q2 -7 10 -7.500q8 0.500 10 7.500q-3.300 -1.800 -6.600 0q-3.400 -1.800 -6.800 0q-3.300 -1.800 -6.600 0z" f={f} /><Fl d="M-3.400 -12q0.500 -5 3.400 -7.500q3 2.500 3.400 7.500q-3.400 -1.800 -6.800 0z" f={N.weiss} /></g>)}
      <NurTag><Mensch x={15} y={-38} g={0.46} hemd={P.ocker.licht} hose={P.blau.schatten} saat={2} /><Mensch x={21} y={-38} g={0.46} hemd={N.weiss} hose={P.petrol.schatten} haar="lang" saat={4} spiegel /><Mensch x={66} y={-37.500} g={0.46} hemd={P.rot.licht} hose={P.blau.schatten} haar="zopf" pose="winkt" saat={5} /><Mensch x={118} y={-38} g={0.44} hemd={P.petrol.licht} hose={P.holz.schatten} haar="hut" saat={7} /></NurTag>
      {/* ---- Ufer: heller Sand, Spülsaum, Boot an Land ---- */}
      <Fl d={weich([[L, U], [-150, U - 2], [-90, U + 1], [-20, U - 2], [60, U + 0.5], [130, U - 2], [R, U]]) + `L${R} 6L${L} 6z`} f={N.weiss} /><Fl d={weich([[L, U + 2.200], [-150, U + 0.600], [-90, U + 3.500], [-20, U + 0.500], [60, U + 3], [130, U + 0.600], [R, U + 2.400]]) + `L${R} 12q-60 8 -210 7q-160 1 ${L - R + 210} -7z`} f={SAND.schatten} /><Fl d={weich([[L, U + 5.200], [-150, U + 3.600], [-90, U + 6.500], [-20, U + 3.500], [60, U + 6], [130, U + 3.600], [R, U + 5.400]]) + `L${R} 11q-60 7 -210 6q-160 1 ${L - R + 210} -6z`} f={SAND.licht} />
      <Fl d={reihe(28, (i) => `M${z(L + 16 + zufall(i * 1.9) * (R - L - 40))} ${z(-5 + zufall(i * 3.7) * 16)}q5 -1.500 11 0q-5 1.300 -11 0z`).join('')} f={SAND.grund} /><Fl d={reihe(14, (i) => { const [x, y] = [L + 20 + zufall(i * 2.7) * (R - L - 40), -2 + zufall(i * 4.1) * 12]; return `M${z(x)} ${z(y)}q1.500 -2.200 3 0z` }).join('')} f={P.terra.licht} />
      {/* ---- links Felsen mit Palmen, rechts Palmen und Hütte: hier schließt sich die Bucht ---- */}
      <Fl d="M-268 6q4 -30 26 -44q20 -10 34 -2q18 10 26 30l8 16zM268 6q-4 -28 -24 -42q-18 -10 -32 -1q-16 10 -24 28l-8 15z" f={LAUB.schatten} />
      {([[-240, -12, 78, 64, 21, LAUB_KUEHL], [-214, -20, 62, 52, 24, LAUB], [-252, 2, 50, 48, 27, LAUB], [240, -10, 82, 66, 31, LAUB_KUEHL], [216, -18, 62, 50, 34, LAUB], [254, 2, 52, 46, 37, LAUB_WARM]] as const).map(([x, y, h, b, q, f]) => <g key={x}>{an(x, y, <Baum h={h} b={b} saat={q} s={f} />)}</g>)}
      {([[-246, 2, 50, 26, 41, LAUB], [-226, -14, 44, 28, 43, LAUB_KUEHL], [-190, -10, 34, 18, 45, LAUB_WARM], [246, 2, 50, 26, 47, LAUB], [226, -12, 44, 28, 49, LAUB_KUEHL], [192, -8, 30, 16, 51, LAUB]] as const).map(([x, y, b, h, q, f]) => <g key={x}>{an(x, y, <Busch b={b} h={h} saat={q} s={f} />)}</g>)}
      <Felsblock x={-196} y={-4} b={62} h={36} saat={5} moos={0.7} /><Felsblock x={-162} y={-3} b={30} h={18} saat={8} moos={0.6} /><Felsblock x={-218} y={4} b={36} h={24} saat={11} moos={0.6} />
      {an(-206, -28, <Palme h={104} neig={10} saat={4} />)}{an(-186, -20, <Palme h={78} neig={-6} saat={7} g={0.9} />)}{an(-178, -30, <Busch b={34} h={18} saat={5} s={LAUB} />)}{an(-214, -4, <Busch b={34} h={20} saat={9} s={LAUB_KUEHL} />)}
      {an(204, 1, <Palme h={112} neig={-14} saat={9} />)}{an(188, 3, <Palme h={82} neig={-20} saat={12} g={0.92} />)}{an(206, 2, <Busch b={42} h={24} saat={14} s={LAUB} bluete={P.rot.licht} />)}{an(178, 4, <Busch b={22} h={12} saat={17} s={LAUB_WARM} />)}
      <Fl d={graeser(L - 6, -128, 13, 10, 5, 1) + graeser(158, R + 6, 13, 10, 9, 1)} f={GRAS.schatten} /><Fl d={graeser(-132, 104, 19, 6, 15, 0.7) + graeser(146, 164, 17, 6, 19, 0.8)} f={GRAS.grund} />{an(-214, 13, <Busch b={34} h={13} saat={53} s={LAUB} />)}{an(214, 13, <Busch b={34} h={13} saat={57} s={LAUB_WARM} />)}<Fl d={reihe(9, (i) => blattAuf(-150 + i * 9, 13, i % 2 ? 20 : 160, 8, 3.500)).join('') + reihe(7, (i) => blattAuf(112 + i * 9, 14, i % 2 ? 24 : 156, 8, 3.500)).join('')} f={LAUB.licht} />
      {an(140, 9, <Bangka f={N.weiss} streifen={P.petrol.grund} leute={0} trocken />, 0.72)}
      <Mensch x={-34} y={9} hemd={P.rot.licht} hose={P.blau.schatten} haar="lang" last="tasche" saat={3} /><Mensch x={-22} y={10} g={0.72} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="kurz" pose="winkt" saat={6} /><Mensch x={176} y={13} hemd={N.weiss} hose={P.holz.schatten} haar="hut" last="tasche" saat={8} spiegel />
      <NurNacht>{[[-34, H - 3], [28, H - 3], [48, H - 3], [104, H - 3]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="7" fill={SCHEIN} opacity="0.35" /><circle cx={x} cy={y} r="1.500" fill={LAMPE} /><Fl d={re(x - 1, H + 3, 2, 10)} f={SCHEIN} o={0.4} /></g>)}</NurNacht>
    </g>
  )
}
/** Auslegerboote in der Bucht; eigene Ebene, weil sie schaukeln */
export function BuchtBoote() {
  return (
    <g>
      {an(-126, -40, <Bangka f={N.weiss} streifen={P.blau.grund} leute={0} dach takt={2} />, 0.4)}
      {an(-22, -47, <Bangka f={N.weiss} streifen={P.rot.grund} leute={2} dach takt={5} />, 0.46)}
      {an(136, -25, <Bangka f={P.petrol.licht} streifen={P.ocker.licht} leute={1} takt={8} />, 0.6)}
      {an(74, -49, <Bangka f={N.weiss} streifen={P.petrol.grund} leute={0} takt={11} />, 0.36)}
    </g>
  )
}
