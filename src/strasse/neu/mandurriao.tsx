// Mandurriao: das Geschäftsviertel am Fluss hinter der Esplanade (Vorbilder: referenzen/QUELLEN.md). Eine Gruppe ungleich hoher Häuser
// statt einzelner Türme: Wohnturm, gläsernes Bürohaus, Rohbau mit Kran, langer Bürobau, Kongresshalle; davor Grün, Gittertürme und Pergola.
import { mische, N, P, ton } from '../farben'
import { blatt, BETON, EISEN, Fahnen, Fl, HOLZ, INNEN_W, LAMPE, Li, re, reihe, stufen, Text, z, zufall, type Stufen } from '../bauten/teile'
import { Boden } from './bauteile-wz'
import { Gitter } from './hafenbauten'
import { Busch, graeser, LAUB, LAUB_KUEHL, Mensch, Palme, wolke } from './natur'
import { Zeit } from './schulteile'
import { NurNacht, NurTag } from './spaet'
import { Fahrrad } from './strasse'

const GL = stufen(mische(P.blau.licht, P.petrol.licht, 0.45)) // Fassadenglas
const HELL = stufen(ton(mische(P.creme.licht, N.weiss, 0.3), -0.03, 0.7))
const ANTH = stufen(mische(N.dunkel, N.asphaltS, 0.55))
const TERRA = stufen(mische(P.terra.licht, P.creme.grund, 0.42))
const SAND = stufen(mische(P.ocker.licht, P.creme.grund, 0.6))

/** Glasfläche im Raster: Felder verschieden hell, einige Räume beleuchtet, große Spiegelung */
const Glaswand = ({ x, y, b, h, nx, ny, saat, s = GL }: { x: number; y: number; b: number; h: number; nx: number; ny: number; saat: number; s?: Stufen }) => {
  const [w, t] = [b / nx, h / ny]
  const teil = (v: number, bis: number, k = 0) => reihe(nx * ny, (i) => { const q = zufall(saat + i * 3.7); return q >= v && q < bis ? re(x + (i % nx) * w, y + Math.floor(i / nx) * t + k, w, t - k) : '' }).join('')
  return (
    <>
      <Fl d={re(x, y, b, h)} f={s.grund} /><Fl d={teil(0, 0.3)} f={s.schatten} /><Fl d={teil(0.72, 0.92)} f={s.licht} /><NurNacht><Fl d={teil(0.84, 1, 0.800)} f={INNEN_W} /></NurNacht>
      <Fl d={`M${z(x + b * 0.46)} ${y}h${z(b * 0.34)}L${z(x + b * 0.5)} ${z(y + h * 0.62)}l${z(-b * 0.42)} ${z(h * 0.2)}z`} f={N.weiss} o={0.2} />
      <Fl d={reihe(ny, (i) => re(x, y + i * t, b, 0.800)).join('')} f={s.kante} /><Fl d={reihe(nx - 1, (i) => re(x + (i + 1) * w - 0.250, y, 0.500, h)).join('')} f={s.licht} />
    </>
  )
}
/** Balkonachse eines Wohnturms: tiefe Loggien, Glasbrüstung, hier und da Wäsche, Pflanzen, Klimageräte */
const Loggien = ({ x, y, b, n, t, s, saat }: { x: number; y: number; b: number; n: number; t: number; s: Stufen; saat: number }) => {
  const an = (p: number, d: (o: number, i: number) => string) => reihe(n, (i) => (zufall(saat + i * 2.3) < p ? d(y + i * t, i) : '')).join('')
  return (
    <>
      <Fl d={re(x, y, b, n * t)} f={s.dunkel} /><Fl d={reihe(n, (i) => re(x + b * 0.18, y + i * t + 1.600, b * 0.64, t - 2)).join('')} f={GL.tief} /><Fl d={an(0.3, (o) => re(x + b * 0.18, o + 1.600, b * 0.64, t - 2))} f={INNEN_W} />
      <Fl d={reihe(n, (i) => re(x + b * 0.48, y + i * t + 1.600, 0.700, t - 2)).join('')} f={s.kante} />
      <Fl d={reihe(n, (i) => re(x, y + i * t + t * 0.55, b, t * 0.45)).join('')} f={mische(GL.licht, s.licht, 0.35)} /><Fl d={reihe(n, (i) => re(x, y + i * t + t * 0.55, b, 0.600)).join('')} f={N.weiss} /><Fl d={reihe(n, (i) => re(x, y + (i + 1) * t - 1, b, 1.200)).join('')} f={s.licht} />
      <Fl d={an(0.22, (o) => re(x + 1.500, o + 2.200, 3, 3) + re(x + 5, o + 2.200, 2.200, 2.400))} f={P.rot.licht} /><Fl d={reihe(n, (i) => (zufall(saat * 2 + i * 4.1) > 0.72 ? `M${z(x + b - 4)} ${z(y + i * t + t * 0.55)}q0 -3 1.700 -3.200t1.700 3.200z` : '')).join('')} f={LAUB.licht} />
    </>
  )
}

/** Wohnturm: zwei Bauteile in Hell und Anthrazit, Loggien, zurückgesetztes Dachgeschoss mit Technik */
const Wohnturm = ({ x, h }: { x: number; h: number }) => {
  const [t, n] = [8.200, Math.floor((h - 22) / 8.200)]
  return (
    <g transform={`translate(${x} 0)`}>
      <Fl d={re(-13, -h - 11, 24, 13)} f={ANTH.schatten} /><Fl d={re(5, -h - 11, 6, 13)} f={ANTH.licht} /><Fl d={re(-14.500, -h - 12.500, 27, 2)} f={HELL.kante} /><Li d={`M-6 ${-h - 12}v-10M2 ${-h - 12}v-6`} f={EISEN.licht} b={0.8} /><circle cx="-6" cy={-h - 22.500} r="1.100" fill={P.rot.licht} />
      <Fl d={re(-25, -h + 6, 22, h - 6)} f={HELL.grund} /><Fl d={re(-25, -h + 6, 3.500, h - 6)} f={HELL.schatten} /><Loggien x={-20} y={-h + 12} b={13} n={n} t={t} s={HELL} saat={3} />
      <Fl d={reihe(n, (i) => re(-6, -h + 13.500 + i * t, 2, 4.500)).join('')} f={GL.schatten} />
      {/* vorderer Bauteil, wirft Schatten nach links */}
      <Fl d={re(-6.500, -h + 3, 4, h - 3)} f={HELL.tief} o={0.6} /><Fl d={re(-3, -h, 28, h)} f={ANTH.grund} /><Fl d={re(-3, -h, 3, h)} f={ANTH.schatten} /><Fl d={re(23, -h, 2, h)} f={ANTH.licht} /><Loggien x={2} y={-h + 7} b={10} n={n} t={t} s={HELL} saat={9} /><Loggien x={14} y={-h + 7} b={8} n={n} t={t} s={HELL} saat={14} />
      <Fl d={re(12, -h + 5, 2, h - 16)} f={HELL.licht} /><Fl d={re(-4.500, -h - 1.500, 31, 3)} f={HELL.licht} /><Fl d={re(-26, -h + 4.500, 23, 2.400)} f={HELL.kante} />
    </g>
  )
}
/** Gläsernes Bürohaus: abgeschrägte Krone, Versatz auf halber Höhe, helle Eckschiene */
const Glasturm = ({ x, h }: { x: number; h: number }) => (
  <g transform={`translate(${x} 0)`}>
    <Fl d={`M-23 ${-h + 14}L23 ${-h}V${-h + 24}H-23z`} f={GL.grund} /><Fl d={`M-23 ${-h + 14}L6 ${-h + 5.200}L-6 ${-h + 24}H-23z`} f={GL.schatten} /><Fl d={reihe(9, (i) => re(-23 + i * 5.100, -h + 14.500 - i * 1.550, 0.500, 10 + i * 1.500)).join('')} f={GL.licht} /><Fl d={`M-24 ${-h + 14.500}L24 ${-h - 0.500}v2.400L-24 ${-h + 16.800}z`} f={HELL.kante} />
    <Li d={`M14 ${-h + 2}v-15`} f={EISEN.licht} b={1} /><circle cx="14" cy={-h - 13.500} r="1.100" fill={P.rot.licht} />
    <Glaswand x={-23} y={-h + 24} b={46} h={h - 24} nx={9} ny={Math.round((h - 24) / 7)} saat={5} />
    <Fl d={re(-23, -h + 24, 5, h - 24)} f={GL.tief} o={0.5} /><Fl d={re(20.500, -h + 1, 2.500, h)} f={HELL.licht} />
    <Fl d={re(-23, -h + 66, 46, 7)} f={HELL.grund} /><Fl d={re(-23, -h + 66, 46, 1.200)} f={HELL.kante} /><Fl d={re(-21, -h + 68.200, 42, 3)} f={GL.dunkel} /><Fl d={reihe(6, (i) => `M${-19 + i * 7} ${-h + 71.500}q1.800 -4 3.600 0z`).join('')} f={LAUB.licht} />
  </g>
)
/** Rohbau mit Netzen, darüber der gelbe Turmdrehkran */
const Rohbau = ({ x, h }: { x: number; h: number }) => {
  const [n, O] = [Math.floor(h / 9.500), stufen(P.ocker.grund)]
  return (
    <g transform={`translate(${x} 0)`}>
      <Gitter x0={-13} y0={-h + 20} x1={-13} y1={-h - 42} w={1.700} n={12} s={O} b={0.8} />
      <Fl d={re(-19, -h, 38, h)} f={mische(BETON.tief, N.dunkel, 0.35)} /><Fl d={reihe(n, (i) => reihe(3, (k) => (zufall(i * 3 + k * 5) > 0.55 ? re(-16 + k * 12, -h + 3 + i * 9.500, 10, 6.500) : '')).join('')).join('')} f={mische(P.terra.grund, BETON.schatten, 0.5)} />
      <Fl d={reihe(n + 1, (i) => re(-20.500, -h + i * 9.500, 41, 2.400)).join('')} f={BETON.licht} /><Fl d={reihe(n + 1, (i) => re(-20.500, -h + 1.700 + i * 9.500, 41, 0.700)).join('')} f={BETON.tief} /><Fl d={reihe(4, (k) => re(-19 + k * 12, -h, 2.200, h)).join('')} f={BETON.grund} /><Fl d={reihe(4, (k) => re(-18.500 + k * 12, -h - 5 + (k % 2) * 2, 0.600, 5) + re(-17.400 + k * 12, -h - 4, 0.600, 4)).join('')} f={P.terra.schatten} />
      <Fl d={`M6 ${-h + 21}h14.500v39q-6 2 -14.500 0z`} f={P.gruen.licht} o={0.85} /><Fl d={reihe(4, (i) => `M${8 + i * 3.500} ${-h + 21}q1 20 0 39h-0.900q0.900 -20 0 -39z`).join('')} f={P.gruen.schatten} o={0.7} />
      {/* Ausleger, Gegengewicht, Kabine, Last */}
      <Gitter x0={-13} y0={-h - 43} x1={34} y1={-h - 43} w={1.500} e={0.900} n={11} s={O} b={0.7} /><Gitter x0={-13} y0={-h - 43} x1={-31} y1={-h - 43} w={1.300} n={4} s={O} b={0.7} /><Fl d={re(-32, -h - 42, 7, 6)} f={BETON.schatten} /><Li d={`M-13 ${-h - 55}L20 ${-h - 44.500}M-13 ${-h - 55}L-29 ${-h - 44.500}M-14.500 ${-h - 44}L-13 ${-h - 55}L-11.500 ${-h - 44}M24 ${-h - 42}v17`} f={O.schatten} b={0.7} />
      <Fl d={re(-11, -h - 42, 5, 5)} f={HELL.licht} /><Fl d={re(-9, -h - 41, 3, 2.600)} f={GL.schatten} /><Fl d={re(18.500, -h - 25, 11, 1.600)} f={P.terra.schatten} /><circle cx="-13" cy={-h - 56} r="1.100" fill={P.rot.licht} />
    </g>
  )
}
/** Langes Bürohaus mit Fensterbändern, Sonnenblenden und Eckrundung */
const Buerobau = ({ x, b, h }: { x: number; b: number; h: number }) => {
  const [n, t] = [Math.floor((h - 8) / 11), 11]
  return (
    <g transform={`translate(${x} 0)`}>
      <Fl d={re(0, -h, b, h)} f={TERRA.grund} /><Fl d={re(0, -h, 4, h)} f={TERRA.schatten} />
      {reihe(n, (i) => <g key={i}><Fl d={re(5, -h + 7 + i * t, b - 5, 6)} f={GL.tief} /><Fl d={reihe(Math.floor((b - 6) / 5), (k) => (zufall(i * 7 + k * 3) > 0.62 ? re(6 + k * 5, -h + 7 + i * t, 4.300, 6) : '')).join('')} f={GL.grund} /><NurNacht><Fl d={reihe(Math.floor((b - 6) / 5), (k) => (zufall(i * 5 + k * 9) > 0.6 ? re(6 + k * 5, -h + 7.500 + i * t, 4.300, 5.500) : '')).join('')} f={INNEN_W} /></NurNacht><Fl d={re(3, -h + 5.600 + i * t, b - 1.500, 1.900)} f={HELL.licht} /><Fl d={re(5, -h + 7.500 + i * t, b - 5, 1.300)} f={N.dunkel} o={0.45} /></g>)}
      <Fl d={re(b * 0.6, -h - 7, 8, h + 7)} f={TERRA.licht} /><Fl d={re(b * 0.6 - 2, -h, 2, h)} f={TERRA.tief} o={0.7} /><Fl d={re(b * 0.6 + 2, -h + 3, 3.500, h - 10)} f={GL.schatten} /><Fl d={re(-1.500, -h - 2, b + 3, 3)} f={HELL.kante} />
      <Fl d={re(9, -h - 8, 12, 6) + re(24, -h - 6, 7, 4)} f={BETON.schatten} /><Fl d={re(18, -h - 8, 3, 6)} f={BETON.licht} /><Fahnen l={[[b - 9, -h + 2, 5, 14]]} auf={TERRA.grund} o={0.3} />
    </g>
  )
}
/** Kongresshalle: gefaltete Glasfront wie aufgestellte Segel */
const Kongresshalle = () => (
  <g>
    <Fl d="M-44 -30L-30 -58L-12 -40L6 -66L26 -42L44 -60L58 -30V0H-44z" f={HELL.schatten} />
    {[[-44, -30, -30, -58, -12], [-12, -40, 6, -66, 26], [26, -42, 44, -60, 58]].map(([l, y, m, o, r], i) => <g key={i}><Fl d={`M${l} 0V${y}L${m} ${o}L${m + 5} 0z`} f={GL.schatten} /><Fl d={`M${m} ${o}L${r} ${i === 1 ? -42 : i ? -30 : -40}V0H${m + 5}z`} f={GL.licht} /><Li d={reihe(4, (k) => { const q = (k + 1) / 5; return `M${z(l + (m - l) * q)} ${z(y + (o - y) * q)}L${z(l + (m + 5 - l) * q)} 0` }).join('') + reihe(4, (k) => `M${l} ${z((y * (k + 1)) / 5)}L${z(m + 4 - k)} ${z((o * (k + 1)) / 5)}`).join('')} f={GL.kante} b={0.5} /><Li d={`M${l} ${y}L${m} ${o}L${r} ${i === 1 ? -42 : i ? -30 : -40}`} f={HELL.kante} b={2.200} /></g>)}
    <NurNacht><Fl d="M-44 -24L58 -24V0H-44z" f={LAMPE} o={0.3} /></NurNacht>
  </g>
)
/** Gitterturm am Eingang der Promenade, unten von Bougainvillea bewachsen */
const Gitterturm = ({ x, h, saat }: { x: number; h: number; saat: number }) => (
  <g transform={`translate(${x} 0)`}>
    <Fl d={re(-4.500, -h + 3, 9, h - 3)} f={BETON.schatten} /><Fl d={reihe(5, (i) => re(-3, -h + 7 + i * ((h - 8) / 5), 6, (h - 8) / 5 - 5)).join('')} f={mische(LAUB.schatten, N.dunkel, 0.35)} />
    <Fl d={re(-6.500, -h, 2, h) + re(4.500, -h, 2, h) + reihe(6, (i) => re(-6.500, -h + i * ((h - 3) / 5), 13, 1.800)).join('')} f={EISEN.grund} /><Fl d={re(5.700, -h, 0.800, h) + reihe(6, (i) => re(-6.500, -h + i * ((h - 3) / 5), 13, 0.600)).join('')} f={EISEN.kante} />
    {/* Ranken: am Fuß dicht, nach oben in einzelnen Büscheln um die Streben */}
    <Fl d={[[-1, -6, 12, 8], [-5, -18, 6, 8], [4, -30, 5.500, 7], [-4, -44, 4.500, 6], [4, -56, 3, 4]].map(([a, b, c, d], i) => wolke(a, b, c, d, saat + i, 6)).join('')} f={LAUB.schatten} /><Fl d={[[2, -8, 8, 6], [-3, -20, 4, 6], [5.500, -32, 3.500, 5], [-3, -46, 3, 4]].map(([a, b, c, d], i) => wolke(a, b, c, d, saat + i + 7, 6)).join('')} f={LAUB.grund} /><Fl d={wolke(5, -10, 4, 3, saat, 5) + wolke(6.500, -34, 2, 3, saat + 3, 5)} f={LAUB.licht} />
    <Fl d={reihe(16, (i) => { const [a, b, c, d] = [[-1, -7, 11, 7], [-5, -19, 5, 7], [4, -31, 5, 6], [-4, -45, 4, 5]][i % 4]; const [q, r] = [a - c + zufall(saat + i * 1.7) * 2 * c, b - d + zufall(saat + i * 3.1) * 2 * d]; return `M${z(q - 1.100)} ${z(r)}a1.100 1.100 0 1 0 2.200 0a1.100 1.100 0 1 0 -2.200 0z` }).join('')} f={mische(P.rot.licht, N.weiss, 0.12)} />
    <circle cx="0" cy={-h - 2} r="2" fill={LAMPE} />
  </g>
)
const Laterne = ({ x }: { x: number }) => <g transform={`translate(${x} 0)`}><Fl d="M-3 0v-11h6v11z" f={HELL.licht} /><Fl d="M-3 0v-11h2v11z" f={HELL.schatten} /><Fl d="M-0.700 -11v-27h1.400v27z" f={EISEN.grund} /><Fl d="M-2.600 -38h5.200l0.900 -7h-7z" f={LAMPE} /><Fl d="M-4.200 -45h8.400l-4.200 -4zM-3 -38.500h6v1.500h-6z" f={EISEN.schatten} /><NurNacht><circle cx="0" cy="-41" r="13" fill={LAMPE} opacity="0.16" /></NurNacht></g>

export function MandurriaoEsplanade() {
  return (
    <g>
      <Boden l={-134} r={144} o={0.14} />
      {/* ---- das Viertel: hinten nach vorn gestaffelt ---- */}
      <Rohbau x={-104} h={94} />
      <Fl d={re(-86, -112, 26, 112)} f={SAND.grund} /><Fl d={re(-86, -112, 4, 112)} f={SAND.schatten} /><Fl d={reihe(9, (i) => re(-79, -106 + i * 9, 5, 5) + re(-70, -106 + i * 9, 5, 5)).join('')} f={GL.schatten} /><Fl d={re(-88, -114, 30, 3)} f={SAND.kante} />
      <Glasturm x={14} h={184} /><Wohnturm x={-37} h={158} /><Buerobau x={72} b={68} h={104} />
      <Fl d={re(39, -132, 34, 132)} f={HELL.grund} /><Fl d={re(39, -132, 5, 132)} f={HELL.schatten} /><Fl d={reihe(13, (i) => reihe(3, (k) => re(47 + k * 8.500, -126 + i * 9, 5.500, 5)).join('')).join('')} f={GL.schatten} /><Fl d={reihe(13, (i) => reihe(3, (k) => (zufall(i * 3 + k * 11) > 0.7 ? re(47 + k * 8.500, -126 + i * 9, 5.500, 2 + zufall(i + k) * 2) : '')).join('')).join('')} f={HELL.schatten} /><NurNacht><Fl d={reihe(13, (i) => reihe(3, (k) => (zufall(i * 3 + k * 11) > 0.62 ? re(47 + k * 8.500, -126 + i * 9, 5.500, 5) : '')).join('')).join('')} f={INNEN_W} /></NurNacht><Fl d={reihe(13, (i) => reihe(3, (k) => re(46.300 + k * 8.500, -121 + i * 9, 7, 1)).join('')).join('')} f={HELL.kante} /><Fl d={re(37, -135, 38, 3.500)} f={P.blau.licht} /><Fl d={re(37, -135, 38, 1)} f={GL.kante} /><Fl d={re(50, -142, 11, 7)} f={HELL.schatten} />
      <Kongresshalle />
      <g data-davor="">
        {/* ---- Mangroven und Bäume zwischen Viertel und Promenade ---- */}
        <Fl d={re(-136, -19, 280, 19)} f={LAUB_KUEHL.schatten} />{reihe(9, (i) => <g key={i} transform={`translate(${-122 + i * 32} -6)`}><Busch b={44} h={22 + ((i * 5) % 4) * 5} saat={i + 21} s={i % 3 === 1 ? LAUB : LAUB_KUEHL} /></g>)}
        {[[-128, 104, -6], [134, 92, 7]].map(([x, h, g]) => <g key={x} transform={`translate(${x} 0)`}><Palme h={h} neig={g} saat={x} /></g>)}
        {/* ---- Tor der Promenade: zwei Gittertürme, dazwischen die geschwungene Pergola ---- */}
        <Fl d={reihe(6, (i) => re(-62 + i * 27.400, -50 + Math.abs(i - 2.500) * 1.600, 6.500, 50)).join('')} f={HELL.grund} /><Fl d={reihe(6, (i) => re(-62 + i * 27.400, -50 + Math.abs(i - 2.500) * 1.600, 2.200, 50)).join('')} f={HELL.schatten} /><Fl d={reihe(6, (i) => re(-63.500 + i * 27.400, -4, 9.500, 4)).join('')} f={HELL.licht} />
        <Fl d={reihe(29, (i) => { const x = -76 + i * 5.900; const y = -52 - 8 * (1 - ((x - 9) / 92) ** 2); return `M${z(x)} ${z(y - 4)}l2 -1l0.800 8h-1.900z` }).join('')} f={HOLZ.licht} /><Fl d="M-82 -48Q9 -68 100 -48v4.500Q9 -63 -82 -43.500z" f={HOLZ.grund} /><Fl d="M-82 -48Q9 -68 100 -48v1.300Q9 -66.700 -82 -46.700z" f={HOLZ.kante} /><Fl d="M-82 -44.500Q9 -64 100 -44.500v1Q9 -63 -82 -43.500z" f={HOLZ.dunkel} />
        <Fl d={reihe(4, (k) => { const x = [-58, -30, 52, 78][k]; const y = -50 - 8 * (1 - ((x - 9) / 92) ** 2); return wolke(x, y - 1, 13, 5, k + 3, 6) + reihe(4, (i) => blatt(x - 9 + i * 6, y, 180 + (i - 1.500) * 8, 6 + zufall(i + k * 3) * 7, 1.300)).join('') }).join('')} f={LAUB.grund} /><Fl d={reihe(28, (i) => { const x = [-58, -30, 52, 78][i % 4] - 12 + zufall(i * 2.7) * 24; const y = -57 - 5 * (1 - ((x - 9) / 92) ** 2) + zufall(i * 1.3) * 12; return `M${z(x - 1.200)} ${z(y)}a1.200 1.200 0 1 0 2.400 0a1.200 1.200 0 1 0 -2.400 0z` }).join('')} f={P.rot.licht} />
        <Gitterturm x={-88} h={86} saat={4} /><Gitterturm x={106} h={86} saat={11} />
        <Fl d="M-34 -73h86v11h-86z" f={P.petrol.schatten} /><Fl d="M-34 -73h86v1h-86z" f={P.petrol.licht} /><Fl d="M-30 -62h1.600v4h-1.600zM46 -62h1.600v4h-1.600z" f={EISEN.grund} /><Text x={9} y={-64.500} g={7} f={N.weiss} t="RIVER ESPLANADE" sperr={0.03} />
        <NurNacht><Li d="M-80 -45Q-60 -30 -40 -49Q-20 -34 9 -55Q38 -34 58 -49Q78 -30 98 -45" f={EISEN.licht} b={0.4} />{reihe(17, (i) => { const x = -74 + i * 10.400; return <circle key={i} cx={z(x)} cy={z(-41 - 5 * Math.abs(Math.sin(i * 0.9)))} r="1.200" fill={LAMPE} /> })}</NurNacht>
        {/* Betonpoller mit Geländer, Laternen auf weißen Sockeln */}
        <Fl d={re(-134, -9, 278, 1.300) + re(-134, -5.500, 278, 1)} f={EISEN.licht} /><Fl d={reihe(15, (i) => re(-134 + i * 19.500, -11.500, 4.500, 11.500)).join('')} f={HELL.licht} /><Fl d={reihe(15, (i) => re(-134 + i * 19.500, -11.500, 1.500, 11.500)).join('')} f={HELL.schatten} /><Fl d={graeser(-134, 140, 0, 5, 6, 0.35)} f={LAUB.licht} />
        {[-112, -46, 64, 126].map((x) => <Laterne key={x} x={x} />)}
      </g>
      {/* ---- Leben auf der Promenade ---- */}
      <Zeit
        morgen={<><Mensch x={-70} y={5} hemd={P.rot.licht} hose={N.dunkel} pose="geht" haar="zopf" saat={2} /><Mensch x={-57} y={6} hemd={P.gruen.licht} hose={P.blau.schatten} pose="geht" haar="kappe" saat={3} /><Mensch x={118} y={6} hemd={P.ocker.licht} hose={P.petrol.schatten} pose="geht" spiegel haar="lang" saat={5} /></>}
        mittag={<><Mensch x={-66} y={5} hemd={P.petrol.licht} hose={P.blau.schatten} pose="geht" haar="lang" last="schirm" saat={2} /><Mensch x={120} y={6} hemd={N.weiss} hose={N.dunkel} pose="geht" spiegel saat={4} last="tasche" /></>}
        abend={<><Mensch x={-70} y={5} hemd={P.rot.licht} hose={N.dunkel} pose="geht" haar="zopf" saat={2} /><Mensch x={-52} y={6} hemd={P.blau.licht} hose={P.holz.schatten} pose="winkt" saat={7} /><Mensch x={-44} y={6} hemd={P.ocker.licht} hose={P.rot.schatten} haar="lang" saat={8} spiegel /><Mensch x={118} y={6} hemd={P.gruen.licht} hose={N.dunkel} pose="geht" spiegel haar="kappe" saat={5} /></>}
        nacht={<><Mensch x={-68} y={5} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="lang" saat={2} /><Mensch x={-60} y={5} hemd={P.blau.licht} hose={N.dunkel} saat={3} spiegel /></>}
      />
      <NurTag><g transform="translate(-116 6)"><Fahrrad f={P.ocker.grund} /></g></NurTag>
    </g>
  )
}
