// La Carlota: Dampflok der Zuckermühle mit beladenen Rohrwaggons auf einem Bahndamm. Frei gestaltet nach den Schmalspurbahnen
// der Zuckerinsel Negros. Gleis liegt bei y = -17 (vorderes Schienenprofil), der Damm reicht bis y = 9.
import { mische, N, P, ton } from '../farben'
import { BETON, BLECH, EISEN, fleck, Fl, HOLZ, INNEN, LAMPE, Li, re, reihe, STEIN, stufen, Text, z, zufall } from '../bauten/teile'
import { Band } from './bauteile-wz'
import { Busch, graeser, GRAS, LAUB, LAUB_WARM, Mensch } from './natur'
import { Blechdach } from './provinz'
import { ROHR, sichel, Zuckerrohr } from './rohr'
import { GOLD, ROT } from './wahrzeichen'

const G = -17 // Schienenoberkante
const LOK = stufen(mische(P.gruen.schatten, P.petrol.schatten, 0.45))
const KESSEL = stufen(ton(N.dunkel, 0.035, 0.9))
const ROST = stufen(mische(P.terra.grund, P.holz.grund, 0.4))
const SCHOTTER = stufen(mische(STEIN.schatten, N.asphalt, 0.45))
const RAUCH = ton(N.weiss, -0.01, 0.6)
const HALM = stufen(mische(P.ocker.licht, P.gruen.licht, 0.35))
const PETROL = stufen(P.petrol.grund)
const kreis = (x: number, y: number, r: number) => `M${z(x - r)} ${z(y)}a${z(r)} ${z(r)} 0 1 0 ${z(2 * r)} 0a${z(r)} ${z(r)} 0 1 0 ${z(-2 * r)} 0z`

/** Damm mit Schotterbett, Schwellen und zwei Schienen; links Schattenseite, vorn Böschung mit Durchlass */
function Damm({ l, r }: { l: number; r: number }) {
  const b = r - l
  const n = Math.round(b / 9.5)
  return (
    <g>
      <Fl d={`M${l - 14} 9q${b * 0.5} 5 ${b + 28} 0l-6 3q${-b * 0.5} 4 ${-b - 20} 0z`} f="#2f2a1c" o={0.28} />
      {/* Böschung aus Erde und Gras */}
      <Fl d={`M${l - 8} -13H${r + 8}L${r + 20} 9q${-b * 0.5} 3 ${-b - 40} 0z`} f={GRAS.schatten} />
      <Fl d={reihe(Math.round(b / 26), (i) => { const x = l + i * 26 + zufall(i) * 9; return `M${z(x)} -11h18l9 19h-24z` }).join('')} f={GRAS.grund} />
      <Fl d={reihe(9, (i) => fleck(l + 14 + (i * (b - 20)) / 9 + zufall(i * 3) * 14, -4 + zufall(i) * 9, 24 + zufall(i * 5) * 16, 4.4, i, 11)).join('')} f={mische(P.holz.licht, P.ocker.schatten, 0.45)} />
      <Fl d={reihe(24, (i) => graeser(l - 4 + (i * b) / 24, l + 8 + (i * b) / 24, -1 + zufall(i) * 9, 6, i, 0.6)).join('')} f={LAUB.schatten} /><Fl d={reihe(24, (i) => graeser(l + (i * b) / 24, l + 10 + (i * b) / 24, zufall(i * 3) * 9, 5, i + 9, 0.5)).join('')} f={GRAS.licht} />
      {/* Schotterbett: Schulter, Oberseite, einzelne Steine */}
      <Fl d={`M${l - 6} -27H${r + 6}L${r + 13} -9q-14 2 -30 0.600t-34 0.800t-40 -0.400t-38 0.900t-44 -0.500t-40 0.600t-42 -0.600t${z(-(b + 26) + 268)} -0.400z`} f={SCHOTTER.schatten} />
      <Fl d={re(l - 5, -27, b + 10, 11)} f={SCHOTTER.grund} />
      <Fl d={reihe(Math.round(b / 2.6), (i) => { const [x, y] = [l - 8 + i * 2.6 + zufall(i) * 2, -14.500 + zufall(i * 3.7) * 6]; const g = 1 + zufall(i * 5) * 0.8; return `M${z(x)} ${z(y)}l${z(g)} ${z(-g)}h${z(g)}l${z(g * 0.8)} ${z(g)}l${z(-g)} ${z(g * 0.7)}z` }).join('')} f={SCHOTTER.grund} />
      <Fl d={reihe(Math.round(b / 4.4), (i) => re(l - 6 + i * 4.4 + zufall(i * 7) * 3, -15.500 + zufall(i * 2.3) * 6, 1.8, 0.9)).join('') + reihe(Math.round(b / 5), (i) => re(l - 4 + i * 5 + zufall(i * 3) * 3, -26 + zufall(i * 9) * 8, 1.6, 0.8)).join('')} f={SCHOTTER.kante} />
      <Fl d={reihe(Math.round(b / 5), (i) => re(l - 6 + i * 5 + zufall(i * 4) * 4, -25 + zufall(i * 6) * 16, 1.8, 0.9)).join('')} f={SCHOTTER.tief} />
      {/* hintere Schiene, Schwellen, vordere Schiene */}
      <Fl d={re(l - 6, -24.6, b + 12, 1.8)} f={ROST.schatten} /><Fl d={re(l - 6, -25.2, b + 12, 0.8)} f={BLECH.licht} />
      {reihe(n, (i) => { const x = l - 2 + (i * b) / n + zufall(i) * 1.6; return <g key={i}><Fl d={`M${z(x)} -26h4.600l-2.200 12.400h-5.400z`} f={i % 5 === 2 ? HOLZ.grund : HOLZ.schatten} /><Fl d={`M${z(x + 3)} -26h1.600l-2.200 12.400h-1.800z`} f={i % 5 === 2 ? HOLZ.kante : HOLZ.licht} /><Fl d={`M${z(x - 3)} -13.600h5.400v2h-5.400z`} f={HOLZ.dunkel} /></g> })}
      <Fl d={re(l - 8, G + 2.6, b + 16, 1.4)} f="#241d14" o={0.4} />
      <Fl d={re(l - 8, G, b + 16, 3)} f={ROST.grund} /><Fl d={re(l - 8, G + 1.900, b + 16, 1.1)} f={ROST.tief} /><Fl d={re(l - 8, G - 0.5, b + 16, 1.1)} f={BLECH.kante} />
      <Fl d={reihe(n, (i) => re(l - 2.4 + (i * b) / n + zufall(i) * 1.6, G + 1.400, 3.4, 1.4)).join('')} f={EISEN.schatten} />
    </g>
  )
}
/** Gemauerter Durchlass mit Rinnsal */
const Durchlass = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 9)`}>
    <Fl d="M-17 0v-13q0 -2 2 -2h30q2 0 2 2v13z" f={STEIN.schatten} /><Fl d="M-19 -14.600h38v-3h-38z" f={STEIN.licht} /><Fl d="M-19 -17.600h38v0.900h-38z" f={STEIN.kante} />
    <Fl d={reihe(10, (i) => re(-16 + (i % 5) * 6.600 + (i > 4 ? 2 : 0), -13 + Math.floor(i / 5) * 9, 4.600, 2.600)).join('')} f={STEIN.grund} />
    <Fl d="M-9 0v-4q0 -8 9 -8t9 8v4z" f={INNEN} /><Fl d="M-9 0v-4q0 -8 9 -8q-6.600 1.400 -6.600 8v4z" f={STEIN.tief} />
    <Fl d="M-7 0q7 -2 14 0l5 4h-22z" f={mische(P.petrol.licht, N.glas, 0.4)} /><Fl d="M-3 1h8l1 0.900h-10z" f={N.weiss} o={0.8} />
  </g>
)
/** Speichenrad mit Spurkranz und Gegengewicht */
const Rad = ({ x, r, gewicht }: { x: number; r: number; gewicht?: boolean }) => {
  const y = G - r
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={EISEN.dunkel} /><circle cx={x} cy={y} r={r - 1} fill={BLECH.schatten} /><circle cx={x} cy={y} r={r - 2} fill={ROT.schatten} /><circle cx={x} cy={y} r={r - 3} fill={KESSEL.dunkel} />
      <Li d={reihe(5, (i) => { const w = (i * Math.PI) / 5 + 0.3; const q = r - 2.4; return `M${z(x + Math.cos(w) * q)} ${z(y + Math.sin(w) * q)}L${z(x - Math.cos(w) * q)} ${z(y - Math.sin(w) * q)}` }).join('')} f={ROT.grund} b={1.5} />
      {gewicht && <Fl d={`M${z(x - r * 0.68)} ${z(y - r * 0.32)}A${z(r * 0.75)} ${z(r * 0.75)} 0 0 1 ${z(x + r * 0.2)} ${z(y - r * 0.72)}z`} f={ROT.grund} />}
      <path d={`M${z(x + 1)} ${z(y - r + 1.4)}A${z(r - 1.4)} ${z(r - 1.4)} 0 0 1 ${z(x + r - 1.4)} ${z(y)}`} fill="none" stroke={ROT.licht} strokeWidth="1.100" />
      <circle cx={x} cy={y} r={r * 0.24} fill={ROT.licht} /><circle cx={x} cy={y} r={r * 0.11} fill={EISEN.schatten} />
    </g>
  )
}
const Kupplung = ({ x }: { x: number }) => (
  <g><Fl d={re(x - 7, G - 13.4, 14, 3)} f={EISEN.dunkel} /><Li d={`M${x - 3.400} ${G - 12}a2.200 1.900 0 1 0 4.400 0a2.200 1.900 0 1 0 -4.400 0M${x - 0.400} ${G - 12}a2.200 1.900 0 1 0 4.400 0a2.200 1.900 0 1 0 -4.400 0`} f={BLECH.licht} b={1} /><Li d={`M${x - 6} ${G - 10}q6 6.500 12 0`} f={EISEN.licht} b={0.8} /><Fl d={re(x - 0.8, G - 16, 1.600, 4)} f={ROST.licht} /></g>
)
/** Rungenwagen, quer beladen: Man sieht die Schnittflächen der Stangen */
function Wagen({ x, saat, b = 58, h = 40 }: { x: number; saat: number; b?: number; h?: number }) {
  const y = G - 13
  const reihen = Math.floor(h / 3.3)
  const enden: [number, number][] = reihe(reihen, (r) => reihe(Math.floor((b - 6 - r * r * 0.16) / 3.7), (i): [number, number] => [-(b - 6 - r * r * 0.16) / 2 + 1.8 + i * 3.7 + (r % 2) * 1.5 + zufall(saat + r * 9 + i) * 0.7, y - 5.4 - r * 3.2 + zufall(saat + i * 3 + r) * 0.8])).flat()
  return (
    <g transform={`translate(${x} 0)`}>
      <Fl d={re(-b / 2 - 2, G - 6, b + 4, 6)} f="#1f1b16" o={0.5} />
      {/* Ladung: hängendes Laub hinten, Stangenenden, einzelne vorstehende Halme */}
      <Fl d={reihe(16, (i) => sichel(-b / 2 + 2 + (i * (b - 4)) / 15, y - h + 5 + zufall(saat + i) * 4, (i - 7.5) * 8 + zufall(i) * 20 - 10, 13, 1.1, 0.4)).join('')} f={ROHR.schatten} />
      <Fl d={`M${-b / 2 + 2} ${y - 2}V${z(y - h * 0.72)}Q${z(-b * 0.3)} ${z(y - h - 1)} 0 ${z(y - h - 2)}Q${z(b * 0.32)} ${z(y - h - 1)} ${b / 2 - 2} ${z(y - h * 0.72)}V${y - 2}z`} f={HALM.tief} />
      <Fl d={enden.map(([a, c]) => kreis(a, c, 1.75)).join('')} f={HALM.schatten} />
      <Fl d={enden.map(([a, c]) => kreis(a + 0.25, c - 0.2, 1.3)).join('')} f={HALM.licht} />
      <Fl d={enden.filter((_, i) => zufall(saat + i * 1.7) < 0.42).map(([a, c]) => kreis(a + 0.25, c - 0.2, 1.3)).join('')} f={HALM.kante} />
      <Fl d={enden.filter((_, i) => zufall(saat + i * 2.9) < 0.16).map(([a, c]) => kreis(a + 0.25, c - 0.2, 1.3)).join('')} f={ROST.licht} />
      <Fl d={enden.map(([a, c]) => re(a, c - 0.4, 0.7, 0.7)).join('')} f={HALM.schatten} />
      <Fl d={reihe(13, (i) => sichel(-b / 2 + 4 + (i * (b - 8)) / 12, y - h + 6 + zufall(saat + i * 3) * 9, (zufall(saat + i) - 0.5) * 150, 11, 0.95, 0.55)).join('')} f={ROHR.grund} />
      <Fl d={reihe(9, (i) => sichel(-b / 2 + 6 + (i * (b - 10)) / 8, y - h + 4 + zufall(saat + i * 5) * 6, 20 + (zufall(saat + i * 2) - 0.5) * 90, 9, 0.8, 0.5)).join('')} f={ROHR.kante} />
      {/* Schatten links auf der Ladung, Ketten, Rungen */}
      <Fl d={`M${-b / 2 + 2} ${y - 2}V${z(y - h * 0.72)}Q${z(-b * 0.36)} ${z(y - h * 0.9)} ${z(-b * 0.3)} ${z(y - h * 0.94)}Q${z(-b * 0.36)} ${z(y - h * 0.5)} ${z(-b * 0.33)} ${y - 2}z`} f="#3a3414" o={0.32} />
      <Li d={`M${-b * 0.2} ${y - 1}V${z(y - h - 1)}M${b * 0.2} ${y - 1}V${z(y - h - 1)}`} f={EISEN.schatten} b={1.1} /><Li d={`M${-b * 0.2 + 0.500} ${y - 1}V${z(y - h - 1)}M${b * 0.2 + 0.500} ${y - 1}V${z(y - h - 1)}`} f={BLECH.licht} b={0.5} />
      {[-b / 2, -b / 6, b / 6, b / 2 - 3].map((a, i) => (i === 0 || i === 3) && <g key={a}><Fl d={re(a, y - h * 0.82, 3, h * 0.82)} f={ROST.grund} /><Fl d={re(a, y - h * 0.82, 1, h * 0.82)} f={ROST.tief} /><Fl d={re(a + 2.300, y - h * 0.82, 0.7, h * 0.82)} f={ROST.kante} /></g>)}
      {/* Rahmen: rostiger Träger mit Nieten, Federn, Räder */}
      <Rad x={-b * 0.29} r={6.6} /><Rad x={b * 0.29} r={6.600} />
      <Fl d={re(-b / 2 - 1, y - 2, b + 2, 6)} f={ROST.grund} /><Fl d={re(-b / 2 - 1, y - 2, b + 2, 1.4)} f={ROST.kante} /><Fl d={re(-b / 2 - 1, y + 2.400, b + 2, 1.600)} f={ROST.tief} /><Fl d={re(-b / 2 - 1, y - 2, 4, 6)} f={ROST.schatten} />
      <Fl d={fleck(-b * 0.1, y + 1, 12, 3, saat, 9) + fleck(b * 0.36, y + 0.600, 9, 3, saat + 2, 9)} f={ROST.licht} /><Fl d={fleck(b * 0.08, y + 1.200, 14, 2.600, saat + 5, 9)} f={ROST.tief} />
      <Fl d={reihe(Math.floor(b / 5), (i) => re(-b / 2 + 2 + i * 5, y + 0.200, 0.9, 0.9)).join('')} f={ROST.dunkel} />
      <Text x={0} y={y + 2} g={4.2} f={N.weiss} t={`LC ${10 + saat}`} />
      {[-0.29, 0.29].map((q) => <g key={q} transform={`translate(${z(b * q)} ${G - 7})`}><Fl d="M-8 -3h16l-3.600 5.600h-8.800z" f={EISEN.schatten} /><Fl d="M-7.400 -3h14.800l-0.700 1h-13.400zM-5.600 -1.200h11.200l-0.600 0.900h-10z" f={EISEN.licht} /><Fl d="M-2 0h4v3h-4z" f={EISEN.dunkel} /></g>)}
    </g>
  )
}
function Lok({ x }: { x: number }) {
  const y = G - 30 // Unterkante Kessel
  const [ka, ke, d] = [28, 92, 29] // Kessel von, bis, Durchmesser
  const lang = (o: number, h: number) => re(ka, y - d + d * o, ke - ka, d * h)
  return (
    <g transform={`translate(${x} 0)`}>
      <Fl d={re(-12, G - 7, 128, 7)} f="#1b1815" o={0.6} />
      {/* Rahmen und Räder */}
      <Fl d={re(-10, G - 20, 116, 8)} f={KESSEL.dunkel} />
      <Rad x={-2} r={7.4} /><Rad x={24} r={12.4} gewicht /><Rad x={51} r={12.400} gewicht /><Rad x={78} r={12.400} gewicht /><Rad x={99} r={6.8} />
      {/* Triebwerk: Zylinder, Kolben-, Treib- und Kuppelstange */}
      <Fl d={re(88, G - 21, 20, 12)} f={LOK.grund} /><Fl d={re(88, G - 21, 20, 2)} f={LOK.kante} /><Fl d={re(88, G - 11.6, 20, 2.6)} f={LOK.tief} /><Fl d={re(88, G - 21, 2, 12) + re(105.600, G - 21, 2.400, 12)} f={GOLD.grund} /><Fl d={re(94, G - 24, 9, 3)} f={KESSEL.licht} />
      <Fl d={re(70, G - 16, 19, 1.800)} f={BLECH.kante} /><Fl d={re(68, G - 18, 4, 6)} f={BLECH.licht} />
      <Li d={`M24 ${G - 8}H78`} f={EISEN.schatten} b={4} rund /><Li d={`M24 ${G - 8.600}H78`} f={BLECH.licht} b={2} rund /><Li d={`M51 ${G - 8}L70 ${G - 15}`} f={EISEN.schatten} b={3.4} rund /><Li d={`M51 ${G - 8.500}L70 ${G - 15.500}`} f={BLECH.kante} b={1.600} rund />
      <Fl d={[24, 51, 78].map((a) => kreis(a, G - 8.2, 1.9)).join('')} f={GOLD.licht} />
      {/* Kessel als Rolle: sechs Tonbänder */}
      <Fl d={lang(0, 1)} f={KESSEL.grund} /><Fl d={lang(0.02, 0.1)} f={KESSEL.licht} /><Fl d={lang(0.12, 0.13)} f={BLECH.grund} /><Fl d={lang(0.16, 0.05)} f={BLECH.kante} /><Fl d={lang(0.25, 0.14)} f={KESSEL.licht} /><Fl d={lang(0.66, 0.2)} f={KESSEL.tief} /><Fl d={lang(0.84, 0.16)} f={KESSEL.dunkel} />
      <Fl d={[38, 54, 70].map((a) => re(a, y - d, 2.6, d)).join('')} f={GOLD.grund} /><Fl d={[38, 54, 70].map((a) => re(a, y - d + 3, 2.600, 5)).join('')} f={GOLD.kante} /><Fl d={[38, 54, 70].map((a) => re(a, y - 9, 2.600, 9)).join('')} f={GOLD.tief} />
      {/* Rauchkammer mit Nieten, Tür und Rost */}
      <Fl d={re(ke - 14, y - d - 1, 17, d + 3)} f={EISEN.schatten} /><Fl d={re(ke - 14, y - d + 3, 17, 4)} f={EISEN.licht} /><Fl d={re(ke - 14, y - 7, 17, 9)} f={EISEN.dunkel} /><Fl d={re(ke - 14, y - d - 1, 1.6, d + 3)} f={EISEN.dunkel} />
      <Fl d={fleck(ke - 5, y - 4, 10, 6, 3, 10) + fleck(ke - 9, y - d + 11, 5, 4, 5, 9)} f={ROST.schatten} />
      <Fl d={reihe(9, (i) => kreis(ke - 11.600, y - d + 2 + i * 3.4, 0.6)).join('')} f={BLECH.schatten} />
      <Fl d={`M${ke + 3} ${y - d + 2}q6 ${d * 0.5 - 1} 0 ${d - 2}z`} f={EISEN.grund} /><Fl d={`M${ke + 3} ${y - d + 2}q5 6 3 12l-3 -1z`} f={BLECH.licht} />
      {/* Laufblech mit Leiter, Rohrleitung, Handlauf */}
      <Fl d={re(18, y + 1, 90, 3)} f={ROT.grund} /><Fl d={re(18, y + 1, 90, 1)} f={ROT.licht} /><Fl d={re(18, y + 4, 90, 1.200)} f={ROT.tief} />
      <Li d={`M30 ${y - 9.500}H${ke - 2}`} f={BLECH.kante} b={1.1} /><Fl d={[34, 50, 66, 82].map((a) => kreis(a, y - 9.500, 1)).join('')} f={BLECH.licht} />
      <Li d={`M44 ${y - 1}q6 -5 14 -4t14 4`} f={mische(P.terra.licht, GOLD.licht, 0.4)} b={1.6} rund />
      <Fl d={re(58, y - 5, 12, 7)} f={KESSEL.licht} /><Fl d={re(58, y - 5, 12, 1.6)} f={BLECH.licht} /><Fl d={re(58, y, 12, 2)} f={KESSEL.dunkel} />
      {/* Führerhaus: Seitenwand, Fenster mit Lokführer, Dach mit Überstand */}
      <Fl d={re(-10, y - 45, 38, 49)} f={LOK.grund} /><Fl d={re(-10, y - 45, 8, 49)} f={LOK.schatten} /><Fl d={re(26, y - 45, 2, 49)} f={LOK.licht} /><Fl d={re(-10, y - 44, 38, 5)} f={LOK.tief} />
      <Fl d={re(-3, y - 37, 23, 19)} f={INNEN} /><Fl d={re(-3, y - 37, 23, 4)} f={KESSEL.dunkel} /><Mensch x={11} y={y - 13} hemd={P.blau.licht} hose={P.blau.schatten} haar="kappe" pose="winkt" saat={4} /><Fl d={re(-4.400, y - 18.6, 26, 2.400)} f={LOK.kante} /><Fl d={re(-10, y - 16.400, 38, 21)} f={LOK.grund} /><Fl d={re(-10, y - 16.400, 8, 21)} f={LOK.schatten} /><Fl d={re(26, y - 16.400, 2, 21)} f={LOK.licht} />
      <Li d={`M-6 ${y - 13}h30v13h-30z`} f={GOLD.licht} b={0.900} /><Text x={9} y={y - 2.800} g={11} f={GOLD.licht} t="5" />
      <Fl d={re(-10, y + 2.400, 38, 1.600)} f={LOK.dunkel} /><Fl d={fleck(-4, y + 0.500, 9, 4, 8, 9)} f={ROST.grund} />
      <Fl d={`M-17 ${y - 45}q26 -11 52 0v3.6h-52z`} f={ROT.grund} /><Fl d={`M-17 ${y - 45}q26 -11 52 0v1q-26 -10 -52 0z`} f={ROT.kante} /><Fl d={`M-17 ${y - 45}q8 -4 17 -5l-1 8.600h-16z`} f={ROT.schatten} /><Fl d={re(-17, y - 42.400, 52, 1.400)} f={ROT.tief} />
      <Li d={`M-9 ${y + 5}v12M-2 ${y + 5}v12M-9 ${y + 9}h7M-9 ${y + 14}h7`} f={EISEN.licht} b={1.1} /><Li d={`M29.500 ${y - 34}v32`} f={GOLD.licht} b={1} />
      {/* Dom, Sandkasten, Pfeife, Schornstein */}
      <Fl d={`M42 ${y - d + 1}v-7q0 -7 8 -7t8 7v7z`} f={GOLD.grund} /><Fl d={`M52 ${y - d - 12.600}q6 1.400 6 6.600v7h-3.400v-7q0 -4 -2.600 -6.600z`} f={GOLD.kante} /><Fl d={`M42 ${y - d + 1}v-7q0 -3 1.600 -4.800q-0.200 6 0.400 11.800z`} f={GOLD.schatten} /><Fl d={re(40.600, y - d - 0.500, 18.800, 2)} f={GOLD.tief} />
      <Fl d={`M63 ${y - d + 1}v-6q0 -4 5 -4t5 4v6z`} f={LOK.grund} /><Fl d={`M70 ${y - d - 8.400}q3 1 3 3.400v6h-2.400z`} f={LOK.kante} />
      <Fl d={re(33.400, y - d - 6, 2.200, 7) + re(32.200, y - d - 7.500, 4.600, 2)} f={GOLD.licht} />
      <Fl d={`M79.500 ${y - d}l1 -15l-4.500 -9h18l-4.500 9l1 15z`} f={KESSEL.grund} /><Fl d={`M79.500 ${y - d}l1 -15l-4.500 -9h5l3 9l-1 15z`} f={KESSEL.dunkel} /><Fl d={`M87.500 ${y - d}l0.500 -15l3 -9h3l-4.500 9l1 15z`} f={BLECH.grund} /><Fl d={re(74.500, y - d - 26.500, 21, 3)} f={ROT.grund} /><Fl d={re(74.500, y - d - 26.500, 21, 1)} f={ROT.kante} /><Fl d={re(79, y - d - 3, 13, 3)} f={GOLD.grund} />
      {/* Stirn: Pufferbohle, Laterne, Bahnräumer */}
      <Fl d={re(104, G - 20, 7, 9)} f={ROT.grund} /><Fl d={re(104, G - 20, 7, 1.600)} f={ROT.licht} /><Fl d={re(104, G - 13, 7, 2)} f={ROT.tief} />
      <Fl d={`M105 ${G - 11}h8l11 10.400h-19z`} f={ROT.schatten} /><Li d={`M106.500 ${G - 11}v10M109.500 ${G - 11}l3 10M112 ${G - 11}l6 10M105 ${G - 1}h19`} f={ROT.licht} b={1.2} />
      <Fl d={re(93, y - d - 9, 8, 9)} f={GOLD.schatten} /><circle cx="101" cy={y - d - 4.500} r="4.400" fill={GOLD.licht} /><circle cx="101.600" cy={y - d - 4.500} r="3" fill={LAMPE} />
      {/* Dampf am Zylinder */}
      <Fl d={`M106 ${G - 8}q6 -5 10 -1q7 -3 9 2q7 0 5 5q-8 4 -14 1q-9 1 -10 -7z`} f={N.weiss} o={0.8} />
    </g>
  )
}
export function Zuckerbahn() {
  return (
    <g>
      <g transform="translate(-86 -22)"><Zuckerrohr b={128} saat={4} h={62} /></g><g transform="translate(112 -22)"><Zuckerrohr b={104} saat={8} h={66} /></g><g transform="translate(16 -22)"><Zuckerrohr b={96} saat={11} h={50} /></g>
      {/* Bahnsteigdach hinter dem Zug */}
      <Fl d={re(-128, -104, 4, 82) + re(-44, -104, 4, 82)} f={PETROL.grund} /><Fl d={re(-125.400, -104, 1.400, 82) + re(-41.400, -104, 1.400, 82)} f={PETROL.licht} /><Li d="M-126 -90l16 -13M-42 -90l-16 -13M-42 -90l14 -13" f={PETROL.grund} b={2.4} />
      <g transform="translate(-84 -103)"><Blechdach b={132} h={21} s={ROT} rost={0.35} saat={4} wb={104} /></g><Band x={-84} y={-101} t="SUGAR LINE" g={8} s={PETROL} />
      <Damm l={-158} r={152} />
      <Wagen x={-126} saat={7} b={54} h={38} /><Kupplung x={-95.500} /><Wagen x={-62} saat={3} h={42} /><Kupplung x={-28} />
      <Lok x={-14} />
      <g className="rauch-fahne">
        <Fl d="M72 -106q-10 -10 2 -17q-4 -15 -20 -15q-5 -14 -22 -9q-15 -8 -24 4q-13 2 -9 12q13 9 26 4q8 9 20 5q2 9 12 9q1 7 15 7z" f={RAUCH} o={0.86} /><Fl d="M71 -118q-2 -10 -14 -11q-3 -11 -20 -8q-13 -6 -21 1q15 1 19 8q10 -1 14 5q9 -1 14 5q4 0 8 0z" f={N.weiss} o={0.9} /><Fl d="M66 -108q-10 -1 -14 -7q-9 1 -15 -5q-9 3 -18 -2q10 0 14 -3q8 5 15 3q6 6 15 6z" f={mische(N.glas, BETON.schatten, 0.35)} o={0.6} />
      </g>
      <Durchlass x={118} />
      {/* Arbeiter mit Öl, Kind winkt, Weichenlaterne */}
      <g transform="translate(-150 12)"><Mensch hemd={P.rot.licht} hose={P.petrol.schatten} haar="hut" last="korb" saat={2} pose="geht" /></g>
      <g transform="translate(84 12)"><Mensch hemd={P.ocker.licht} hose={P.blau.schatten} haar="kappe" pose="winkt" saat={6} spiegel /></g><g transform="translate(97 13)"><Mensch g={0.7} hemd={P.rot.licht} hose={P.petrol.schatten} haar="zopf" pose="winkt" saat={5} spiegel /></g>
      <g transform="translate(146 6)"><Fl d={re(-1, -26, 2, 26)} f={EISEN.schatten} /><Fl d={re(-4, -34, 8, 8)} f={EISEN.grund} /><circle cx="0" cy="-30" r="2.600" fill={LAMPE} /><Fl d="M-5 -34h10l-5 -4z" f={ROT.schatten} /></g>
      {/* Das Gleis verschwindet auf beiden Seiten im Gebüsch, statt in der Luft zu enden */}
      <g transform="translate(-164 10)"><Busch b={54} h={42} saat={5} /></g><g transform="translate(-144 13)"><Busch b={34} h={20} saat={8} s={LAUB_WARM} /></g><g transform="translate(160 10)"><Busch b={56} h={44} saat={11} /></g><g transform="translate(142 13)"><Busch b={32} h={19} saat={14} s={LAUB_WARM} /></g>
    </g>
  )
}
