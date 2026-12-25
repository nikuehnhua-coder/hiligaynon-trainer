// Zwei echte Leuchttürme der Gegend, nach Fotos (referenzen/QUELLEN.md): Guisi auf Guimaras (rostiger Eisenturm der spanischen Zeit
// neben der überwachsenen Ruine des Wärterhauses) und Gigantes Norte vor Carles (schlanke weiße Betonsäule neben dem alten Wärterhaus).
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { BAMBUS, BETON, blattAuf, bogenfeld, EISEN, Fahnen, fleck, Fl, HOLZ, INNEN, INNEN_W, LAMPE, Li, re, reihe, stufen, Topf, z, zufall, type Stufen } from '../bauten/teile'
import { Boden } from './bauteile-wz'
import { Farn, Felsblock, FELS_HELL } from './fels'
import { Baum, Busch, graeser, GRAS, Krone, LAUB, LAUB_KUEHL, LAUB_WARM, Mensch, Palme } from './natur'
import { NurNacht, NurTag } from './spaet'
import { Leuchtturmfels } from './wz5b'

const ROST = stufen(mische(P.terra.schatten, P.holz.grund, 0.3))
const ALTWEISS = stufen(mische(P.creme.grund, BETON.licht, 0.42)) // verwitterter Kalkputz
const GRAUSTEIN = stufen(mische(BETON.grund, P.creme.schatten, 0.42))
const PFAD = stufen(mische(P.ocker.licht, P.holz.licht, 0.42))
const bogen = (x: number, u: number, b: number, h: number) => bogenfeld(x - b / 2, u - h, b, h, b / 2)

/** Mauer aus großen Quadern mit Rundbogenöffnungen, durch die man hindurchsieht (Löcher in der Fläche), Krone ausgebrochen */
function Quadermauer({ x, y, b, h, s, saat, loch, lage = 9, zinne = 5 }: { x: number; y: number; b: number; h: number; s: Stufen; saat: number; loch: [x: number, u: number, b: number, h: number][]; lage?: number; zinne?: number }) {
  const n = Math.round(b / 9)
  const krone = reihe(n, (i) => { const v = zufall(saat + i * 3.7); const o = v < 0.3 ? zinne * v * 3 : v > 0.86 ? -2 : 0; return `H${z(x + ((i + 1) * b) / n)}`.replace('H', `V${z(y - h + o)}H`) }).join('')
  const lagen = Math.floor(h / lage)
  const frei = (px: number, py: number, w: number) => loch.every(([lx, lu, lb, lh]) => px + w < lx - lb / 2 - 4 || px > lx + lb / 2 + 4 || py < lu - lh - 4 || py > lu + 2)
  return (
    <g>
      <path fillRule="evenodd" d={`M${x} ${y}${krone}V${y}z` + loch.map((l) => bogen(...l)).join('')} fill={s.grund} />
      <Fl d={reihe(lagen, (r) => reihe(Math.ceil(b / 17), (i) => { const w = 14 + zufall(saat + r * 7 + i) * 4, px = x + 1 + i * 17 + (r % 2) * 8, py = y - (r + 1) * lage + 1; return zufall(saat * 2 + r * 5 + i * 3) < 0.4 && px + w < x + b && frei(px, py, w) ? re(px, py, w, lage - 1.600) : '' }).join('')).join('')} f={s.licht} />
      <Fl d={reihe(lagen, (r) => reihe(Math.ceil(b / 17), (i) => { const w = 14, px = x + 1 + i * 17 + (r % 2) * 8, py = y - (r + 1) * lage + 1; return zufall(saat * 3 + r * 11 + i * 7) < 0.26 && px + w < x + b && frei(px, py, w) ? re(px, py, w, lage - 1.600) : '' }).join('')).join('')} f={s.schatten} />
      {/* waagrechte Schattenfugen der Quader, von den Öffnungen unterbrochen */}
      <Fl d={reihe(lagen, (r) => { const py = y - (r + 1) * lage; const nn = Math.round(b / 3); return reihe(nn, (i) => { const px = x + (i * b) / nn; return frei(px, py, b / nn) ? re(px, py, b / nn + 0.200, 1.100) : '' }).join('') }).join('')} f={s.tief} />
      <Fl d={re(x, y - h + zinne, 3, h - zinne)} f={s.schatten} />
      {loch.map(([lx, lu, lb, lh]) => <path key={lx} fillRule="evenodd" d={bogen(lx, lu, lb + 5, lh + 3) + bogen(lx, lu, lb, lh)} fill={s.kante} />)}
      {/* Laibung: sichtbare Mauerdicke links */}
      <Fl d={loch.map(([lx, lu, lb, lh]) => `M${z(lx - lb / 2)} ${lu}V${z(lu - lh + lb / 2)}Q${z(lx - lb / 2)} ${z(lu - lh)} ${lx} ${z(lu - lh)}Q${z(lx - lb / 2 + 3.500)} ${z(lu - lh + 2)} ${z(lx - lb / 2 + 3.500)} ${z(lu - lh + lb / 2 + 2)}V${lu}z`).join('')} f={s.tief} />
    </g>
  )
}
/** Sträucher und Ranken auf der Mauerkrone */
const Bewuchs = ({ l, saat }: { l: [x: number, y: number, b: number, h: number, ranke?: number][]; saat: number }) => (
  <g>
    <Fl d={l.map(([x, y, b, , r = 0], k) => reihe(r ? Math.round(b / 5) : 0, (i) => { const px = x - b * 0.42 + i * 5, t = r * (0.45 + zufall(saat + k * 9 + i) * 0.6); return `M${z(px)} ${y}q${z(-1.500)} ${z(t * 0.5)} ${z(0.500)} ${z(t)}q2.600 ${z(-t * 0.5)} 1.600 ${z(-t)}z` + reihe(Math.floor(t / 4.500), (q) => blattAuf(px + 0.500, y + 3 + q * 4.500, q % 2 ? 120 : 240, 5, 2.200)).join('') }).join('')).join('')} f={LAUB_KUEHL.grund} />
    {l.map(([x, y, b, h], k) => <g key={x} transform={`translate(${x} ${y + 3})`}><Busch b={b} h={h} saat={saat + k * 3} s={k % 2 ? LAUB : LAUB_WARM} /></g>)}
  </g>
)

/* ---------------- Nueva Valencia: Leuchtturm von Guisi ---------------- */
export function GuisiTurm() {
  const Y = -34 // Höhe der Kuppe
  // Eisenturm in eigenen Koordinaten: Fuß y = 0, oben −142, achteckig mit drei sichtbaren Seiten
  const k = (t: number) => [-19 + t * 4.500, -7 + t * 1.500, 9 - t * 2, 19 - t * 4.500] // Kanten bei Höhe t (0 unten … 1 oben)
  const seite = (a: number, b: number, u = 0, o = 1) => `M${z(k(u)[a])} ${z(-142 * u)}L${z(k(o)[a])} ${z(-142 * o)}L${z(k(o)[b])} ${z(-142 * o)}L${z(k(u)[b])} ${z(-142 * u)}z`
  const ringe = [0.02, 0.24, 0.46, 0.68, 0.9]
  const pfosten = (x: number) => <g key={x}><Fl d={re(x - 4.500, -30, 9, 32)} f={GRAUSTEIN.grund} /><Fl d={re(x - 4.500, -30, 3, 32)} f={GRAUSTEIN.schatten} /><Fl d={`M${x - 6} -30h12l-3 -4h-6z`} f={GRAUSTEIN.kante} /><Fl d={re(x - 4.500, -11, 9, 13)} f={ROST.licht} o={0.35} /></g>
  const zaun = (x0: number, x1: number) => <g key={x0}><Fl d={re(x0, -9, x1 - x0, 11)} f={GRAUSTEIN.schatten} /><Fl d={re(x0, -9, x1 - x0, 1.600)} f={GRAUSTEIN.kante} /><Li d={reihe(Math.round((x1 - x0) / 4), (i) => `M${z(x0 + 2 + i * 4)} -9v-15`).join('') + `M${x0} -21h${x1 - x0}M${x0} -12h${x1 - x0}`} f={EISEN.schatten} b={1} /></g>
  return (
    <g>
      <Boden l={-130} r={140} o={0.16} />
      {/* Kuppe mit Grasrand; rechts bricht der Fels ab */}
      <Fl d={`M-142 3C-128 -20 -122 ${Y - 1} -100 ${Y - 1}H92C112 ${Y} 126 -20 142 3z`} f={GRAS.grund} /><Fl d={`M-142 3C-128 -20 -122 ${Y - 1} -100 ${Y - 1}H-70C-96 -26 -108 -12 -112 3z`} f={GRAS.schatten} /><Fl d={`M-60 ${Y - 1}H92C104 ${Y} 114 -26 122 -18C96 -28 20 -30 -60 ${Y - 1}z`} f={GRAS.licht} />
      <Felsblock x={112} y={5} b={56} h={36} saat={5} s={FELS_HELL} moos={0.7} /><Felsblock x={76} y={6} b={34} h={27} saat={9} s={FELS_HELL} moos={0.8} />
      <g transform={`translate(-116 ${Y + 14})`}><Baum h={104} b={76} saat={9} frei /></g>
      {/* Ruine des Wärterhauses */}
      <Fl d={re(-101, Y - 4, 118, 6)} f={GRAUSTEIN.schatten} /><Fl d={re(-101, Y - 4, 118, 1.600)} f={GRAUSTEIN.kante} />
      <Quadermauer x={-98} y={Y - 4} b={112} h={62} s={GRAUSTEIN} saat={6} loch={[[-78, Y - 12, 14, 36], [-42, Y - 4, 17, 41], [-6, Y - 12, 14, 36]]} />
      <Fl d={[-60, -24].map((x) => re(x - 3.500, Y - 66, 7, 62)).join('')} f={GRAUSTEIN.licht} /><Fl d={[-60, -24].map((x) => re(x - 3.500, Y - 66, 2, 62)).join('')} f={GRAUSTEIN.schatten} /><Fl d={[-60, -24].map((x) => re(x - 5, Y - 67, 10, 3)).join('')} f={GRAUSTEIN.kante} />
      {/* rostige Tür, halb offen; Blick auf den Hof mit Grün */}
      <Fl d={bogen(-42, Y - 4, 17, 41)} f={mische(INNEN, LAUB.schatten, 0.4)} /><Fl d={`M-50.500 ${Y - 4}V${Y - 36.500}q1 -6 5 -7.500V${Y - 4}z`} f={ROST.grund} /><Li d={`M-48 ${Y - 5}v-34M-45.700 ${Y - 5}v-38`} f={ROST.tief} b={0.900} /><Fl d={`M-45 ${Y - 4}v-15q5 -5 11.500 -2v17z`} f={LAUB_WARM.grund} />
      <Bewuchs saat={4} l={[[-88, Y - 62, 22, 14, 20], [-58, Y - 66, 26, 16, 26], [-32, Y - 64, 34, 21, 24], [2, Y - 63, 22, 13, 22]]} />
      <Fahnen l={[[-92, Y - 54, 5, 30], [-20, Y - 56, 5, 26], [6, Y - 50, 4, 26]]} auf={GRAUSTEIN.grund} o={0.42} />
      {[-92, -68, -54, -30, -16, 6].map((x, i) => <Topf key={x} x={x} y={Y - 1} g={0.72} bluete={i % 2 ? P.rot.licht : undefined} saat={i} />)}
      <Fl d={[0, 1, 2].map((i) => re(-53 - i * 2, Y - 4 + i * 2.600, 22 + i * 4, 2.600)).join('')} f={GRAUSTEIN.kante} /><Fl d={[0, 1, 2].map((i) => re(-53 - i * 2, Y - 2.600 + i * 2.600, 22 + i * 4, 1.200)).join('')} f={GRAUSTEIN.tief} />
      {/* Eisenturm auf gestuftem Steinsockel, leicht geneigt */}
      <Fl d={re(28, Y - 13, 62, 15)} f={GRAUSTEIN.grund} /><Fl d={re(28, Y - 13, 10, 15)} f={GRAUSTEIN.schatten} /><Fl d={re(25, Y - 15, 68, 3.600)} f={GRAUSTEIN.kante} /><Fl d={re(34, Y - 21, 50, 6.400)} f={GRAUSTEIN.licht} /><Fl d={re(34, Y - 21, 9, 6.400)} f={GRAUSTEIN.schatten} /><Fl d={re(34, Y - 21, 50, 1.400)} f={GRAUSTEIN.kante} /><Fl d={fleck(66, Y - 8, 16, 8, 4) + fleck(48, Y - 17, 14, 4, 7)} f={ROST.licht} o={0.5} />
      <g transform={`translate(59 ${Y - 21}) rotate(1.800) scale(0.920)`}>
        <Fl d={seite(0, 1)} f={ROST.tief} /><Fl d={seite(1, 2)} f={ROST.schatten} /><Fl d={seite(2, 3)} f={ROST.grund} />
        <Fl d={fleck(1, -112, 9, 18, 3) + fleck(12, -84, 8, 26, 6) + fleck(0, -62, 11, 12, 11) + fleck(12, -128, 6, 12, 14)} f={ROST.licht} o={0.75} /><Fl d={fleck(-12, -98, 7, 20, 8) + fleck(2, -90, 6, 16, 17)} f={ROST.dunkel} o={0.55} />
        {/* aufgerissene Stelle: Wendeltreppe im Dunkeln, hinten blitzt der Himmel durch */}
        <Fl d="M-5 -2V-40l3 -7l2 3l3 -6l4 4l2 -3l2 6l5 2l2 9l-1 8l2 10V-2z" f={ROST.dunkel} /><Fl d={reihe(9, (i) => `M5 ${z(-5 - i * 4.600)}L${i % 2 ? 15.500 : -4.500} ${z(-7 - i * 4.600)}v2L5 ${z(-3 - i * 4.600)}z`).join('')} f={ROST.licht} /><Fl d={re(4, -44, 2, 42)} f={ROST.grund} />
        <Fl d="M11.500 -30l3 1l0.600 9l-3.200 -1.500zM-3 -16l3 0.500v6l-2.600 -0.600z" f={mische(N.glas, N.weiss, 0.35)} />
        <Fl d="M-5 -40l3 -7l2 3l3 -6l4 4l2 -3l2 6l5 2v1.500l-5.500 -2l-2 -5.500l-2 3l-4 -4l-3 6l-2 -3l-2.500 6z" f={ROST.kante} />
        {/* Fenster, durch die man den Himmel sieht */}
        <Fl d="M10 -106h5v9h-5zM10.800 -72h5v9h-5zM-3 -124h5.500v9H-3z" f={ROST.dunkel} /><Fl d="M11.500 -105h3.500v7.500h-3.500zM-1.600 -123h4v7.500h-4z" f={mische(N.glas, N.weiss, 0.35)} />
        {/* genietete Rippen und Ringe */}
        {[0, 1, 2, 3].map((i) => <g key={i}><Li d={`M${k(0)[i]} 0L${k(1)[i]} -142`} f={i < 2 ? ROST.tief : ROST.grund} b={3.200} /><Li d={`M${k(0)[i] + 0.900} 0L${k(1)[i] + 0.900} -142`} f={i < 1 ? ROST.schatten : ROST.kante} b={0.900} /></g>)}
        {ringe.map((t) => <g key={t}><Fl d={re(k(t)[0] - 2, -142 * t - 2, k(t)[3] - k(t)[0] + 4, 3.200)} f={ROST.grund} /><Fl d={re(k(t)[0] - 2, -142 * t - 2, k(t)[3] - k(t)[0] + 4, 1)} f={ROST.licht} /><Fl d={reihe(8, (i) => re(k(t)[0] + 0.500 + (i * (k(t)[3] - k(t)[0])) / 8, -142 * t - 0.600, 1.100, 1.100)).join('')} f={ROST.dunkel} /></g>)}
        {/* Reste der Galerie: gebogene Träger, ein hängendes Blech */}
        <Fl d="M-16.500 -146h33v5h-33z" f={ROST.schatten} /><Fl d="M-16.500 -146h33v1.400h-33z" f={ROST.kante} /><Li d="M-14 -138q-10 -1 -13 -10l-5 -1M-14 -144l-9 -9l1.500 -5M13 -138q8 -1 11 -8" f={ROST.schatten} b={2.200} /><Fl d="M12 -141l17 -6l2 -17l-9 3l-9 9z" f={ROST.schatten} /><Fl d="M22 -161l9 -3l-2 17l-6 2z" f={ROST.grund} /><Fl d="M-9 -146v-7l2 -9h2.500l-1 9v7zM1 -146l-1 -12h2.200l1.400 12z" f={ROST.grund} />
        <Fl d={graeser(-15, -5, 1, 10, 4, 0.9) + graeser(8, 18, 1, 8, 7, 0.9)} f={LAUB.grund} />
      </g>
      <NurTag><Mensch x={24} y={Y + 2} hemd={P.ocker.licht} hose={P.blau.schatten} haar="lang" last="tasche" pose="winkt" saat={5} /><Mensch x={98} y={Y + 5} hemd={P.rot.licht} hose={P.petrol.schatten} haar="kappe" saat={2} spiegel /></NurTag>
      {/* Weg mit Steinstufen vom Tor zur Ruine */}
      <Fl d={`M-58 5Q-54 -16 -50 ${Y + 3}H-32Q-26 -14 -22 5z`} f={PFAD.schatten} /><Fl d={`M-55 5Q-51 -16 -48 ${Y + 3}H-34Q-29 -14 -25 5z`} f={PFAD.grund} />{reihe(5, (i) => <g key={i}><Fl d={re(-48 - i * 1.500, Y + 6 + i * 6, 15 + i * 3.200, 2.600)} f={GRAUSTEIN.kante} /><Fl d={re(-48 - i * 1.500, Y + 8.600 + i * 6, 15 + i * 3.200, 1.500)} f={GRAUSTEIN.tief} /></g>)}
      <Farn x={12} y={-14} g={0.9} saat={4} /><g transform="translate(20 0)"><Busch b={34} h={15} saat={7} s={LAUB_WARM} /></g><g transform="translate(-86 -4)"><Busch b={28} h={13} saat={5} bluete={P.rot.licht} /></g>
      {/* altes Hoftor mit eisernem Bogen und Zaun */}
      <g transform="translate(0 4)">{zaun(-122, -66)}{zaun(-15, 34)}{pfosten(-124)}{pfosten(-62)}{pfosten(-19)}{pfosten(38)}<Li d="M-62 -34Q-40 -56 -19 -34M-62 -31Q-40 -51 -19 -31M-52 -40v5M-40.500 -45v5M-29 -40v5" f={EISEN.schatten} b={1.300} /><Fl d="M-42.500 -45q2 -7 4 0l-2 3z" f={EISEN.licht} /></g>
      <NurNacht><circle cx="-40.500" cy="-36" r="2.400" fill={LAMPE} /></NurNacht>
      <Fl d={graeser(-122, -66, 6, 7, 5, 0.6) + graeser(-14, 38, 6, 7, 8, 0.6) + graeser(-96, 88, Y + 1, 5, 3, 0.25)} f={LAUB.licht} />
      <g transform="translate(126 -8)"><Palme h={104} neig={16} saat={5} /></g><g transform="translate(130 6)"><Busch b={30} h={15} saat={8} /></g>
    </g>
  )
}

/* ---------------- Carles: Leuchtturm von Gigantes Norte ---------------- */
export function GigantesTurm() {
  const w = stufen(mische(N.weiss, P.creme.licht, 0.3))
  const Y = -42
  const tuer = (x: number, inhalt: ReactNode, k: number) => <g key={k}><Fl d={bogen(x, Y - 3, 15, 33)} f={INNEN} />{inhalt}</g>
  return (
    <g>
      <Boden l={-134} r={136} o={0.140} />
      <g transform="translate(-116 -30)"><Baum h={82} b={62} saat={12} frei /></g>
      <Leuchtturmfels />
      {/* Betonsäule: schlank, oben zum Kelch verbreitert, Plattform, kleine Laterne mit Solartafeln */}
      <Fl d={`M30 ${Y}V-163Q30 -173 22 -181H62Q54 -173 54 -163V${Y}z`} f={w.grund} /><Fl d={`M30 ${Y}V-163Q30 -173 22 -181h9Q36.500 -173 36.500 -163V${Y}z`} f={w.schatten} /><Fl d={`M54 ${Y}V-163Q54 -173 62 -181h-6Q50 -173 50 -163V${Y}z`} f={w.kante} />
      <Fl d={reihe(6, (i) => re(30, -66 - i * 19, 24, 0.900)).join('')} f={w.tief} /><Fl d={reihe(7, (i) => `M${z(33 + zufall(i + 3) * 17)} ${z(-60 - i * 17)}h1.700l-0.500 ${z(9 + zufall(i) * 8)}z`).join('') + 'M26 -177l3 16l0.500 -16zM44 -180l1 20l2 -20z'} f={mische(w.schatten, ROST.licht, 0.45)} o={0.65} />
      <Fl d={re(39, -146, 6, 10) + re(39, -108, 6, 10)} f={w.tief} /><Fl d={re(40.500, -145, 4.500, 9) + re(40.500, -107, 4.500, 9)} f={INNEN} /><Fl d={bogen(42, Y, 13, 25)} f={w.tief} /><Fl d={bogen(42.700, Y, 11, 23.500)} f={P.petrol.schatten} /><circle cx="46" cy={Y - 10} r="0.900" fill={P.ocker.licht} />
      <Li d={reihe(17, (i) => `M55 ${z(Y - 26 - i * 5.400)}h4.400`).join('') + `M55 ${Y - 22}V-160M59.400 ${Y - 22}V-160`} f={BETON.schatten} b={0.900} />
      <g transform="translate(0 23)"><Fl d={re(18, -208, 48, 4.600)} f={w.licht} /><Fl d={re(18, -208, 48, 1.300)} f={w.kante} /><Fl d={re(18, -204.600, 48, 1.200)} f={w.tief} /><Li d={'M19 -219h46M19 -213.500h46' + reihe(9, (i) => `M${19 + i * 5.750} -208v-11`).join('')} f={BETON.licht} b={1.100} />
      <Fl d={re(35, -224, 14, 16)} f={BETON.schatten} /><Fl d={re(37, -222, 10, 12)} f={N.glasS} /><circle cx="42" cy="-216" r="3.600" fill={LAMPE} /><Fl d="M33 -224q9 -10 18 0z" f={w.licht} /><Li d="M42 -229v-9" f={EISEN.grund} b={1.200} />
      <Fl d="M20 -221l10 -7l2 6l-10 7z" f={P.blau.schatten} /><Li d="M23.500 -223.500l2 6M27 -226l2 6" f={P.blau.licht} b={0.700} /><Li d="M27 -218v9" f={EISEN.grund} b={1.200} />
      <NurNacht><circle cx="42" cy="-216" r="11" fill={LAMPE} opacity="0.35" /><circle cx="42" cy="-216" r="6" fill={LAMPE} /></NurNacht></g>
      {/* altes Wärterhaus: lange Quadermauer mit vier Bogentüren, Bäumchen auf der Krone */}
      <Fl d={re(-104, Y - 3, 124, 5)} f={ALTWEISS.schatten} /><Fl d={re(-104, Y - 3, 124, 1.400)} f={ALTWEISS.kante} />
      {tuer(-86, <><Fl d={bogen(-86, Y - 3, 15, 33)} f={mische(P.petrol.licht, BETON.grund, 0.5)} /><Li d={`M-86 ${Y - 3}v-32M-93 ${Y - 28}h14`} f={BETON.tief} b={1.100} /></>, 1)}
      {tuer(-58, <><Fl d={bogen(-58, Y - 3, 15, 33)} f={INNEN_W} /><Fl d={`M-65.500 ${Y - 3}v-26l6 1.500V${Y - 3}z`} f={HOLZ.licht} /></>, 2)}
      {tuer(-29, <><Fl d={bogen(-29, Y - 3, 15, 33)} f={HOLZ.grund} /><Li d={`M-29 ${Y - 3}v-32M-33 ${Y - 3}v-31M-25 ${Y - 3}v-31`} f={HOLZ.schatten} b={1} /></>, 3)}
      {tuer(0, <><Fl d={bogen(0, Y - 3, 15, 33)} f={mische(N.glas, LAUB.licht, 0.35)} /><Fl d={`M-7.500 ${Y - 3}v-10q7 -6 15 -1v11z`} f={LAUB.grund} /></>, 4)}
      <Quadermauer x={-102} y={Y - 3} b={118} h={50} s={ALTWEISS} saat={11} lage={8} zinne={3} loch={[[-86, Y - 3, 15, 33], [-58, Y - 3, 15, 33], [-29, Y - 3, 15, 33], [0, Y - 3, 15, 33]]} />
      <Fl d={re(-105, Y - 57, 92, 5)} f={ALTWEISS.licht} /><Fl d={re(-105, Y - 57, 92, 1.400)} f={ALTWEISS.kante} /><Fl d={re(-105, Y - 52, 92, 1.400)} f={ALTWEISS.tief} />
      {/* abgeplatzter Putz: darunter rote Ziegel */}
      <Fl d={fleck(-72, Y - 14, 11, 9, 5) + fleck(-14, Y - 34, 11, 12, 8) + fleck(-44, Y - 44, 10, 7, 12)} f={mische(P.terra.licht, ALTWEISS.schatten, 0.3)} /><Fahnen l={[[-98, Y - 50, 5, 26], [-46, Y - 50, 4, 22], [10, Y - 44, 4, 26]]} auf={ALTWEISS.grund} o={0.45} />
      <Bewuchs saat={9} l={[[-92, Y - 56, 26, 17, 12], [-38, Y - 55, 20, 12, 16], [4, Y - 48, 30, 19, 18]]} /><g transform={`translate(-44 ${Y - 55})`}><Krone saat={5} s={LAUB} ballen={[[-6, -12, 11, 9], [7, -15, 12, 10], [1, -24, 10, 8]]} /><Li d="M0 0q-1 -8 2 -14" f={HOLZ.schatten} b={1.800} /></g>
      {/* Garten, Wäsche, Besuch */}
      {[-74, -44, -15].map((x, i) => <Topf key={x} x={x} y={Y + 1} g={0.8} bluete={[P.rot.licht, N.weiss, P.ocker.licht][i]} saat={i + 2} />)}
      <NurTag><Mensch x={-57} y={Y - 2} g={0.96} hemd={P.rot.licht} hose={P.creme.schatten} haar="lang" saat={5} /><Mensch x={16} y={Y + 3} hemd={P.blau.licht} hose={P.blau.schatten} haar="kappe" pose="winkt" saat={3} /><Mensch x={72} y={Y + 7} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="zopf" last="tasche" saat={6} spiegel /></NurTag>
      <Li d="M76 -34v-26M112 -26v-32M76 -58q18 6 36 2" f={BAMBUS.schatten} b={1.300} /><Fl d="M81 -56.500l9 1.500v11l-9 -1z" f={P.rot.licht} /><Fl d="M93 -54.600l7 0.200v9l-7 0z" f={N.weiss} /><Fl d="M103 -54.800l6 -0.500v10l-6 1z" f={P.petrol.licht} />
      <g transform="translate(94 -28)"><Palme h={92} neig={15} saat={4} /></g>
    </g>
  )
}
