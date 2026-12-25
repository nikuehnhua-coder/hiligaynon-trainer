// Guimaras: Windpark von San Lorenzo und Salzgärten von Sibunag. Vorbilder: referenzen/QUELLEN.md („Guimaras“).
// Fußlinie y = 0, Mitte des Wahrzeichens x = 0. Vor der Mitte (etwa −83 bis 77, bis y −44) steht oft der Jeepney.
import type { ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { BAMBUS, EISEN, Fl, HOLZ, INNEN, LAMPE, Li, re, reihe, stufen, z, zufall } from '../bauten/teile'
import { Band, Boden } from './bauteile-wz'
import { Bangka, MEER, Pfahlschaum } from './boote'
import { Reiher } from './dorfleben'
import { DUNST } from './ferne'
import { Mangobaum } from './land'
import type { Motiv } from './motive'
import { Banane, Busch, graeser, GRAS, LAUB, LAUB_KUEHL, LAUB_WARM, Mensch, Palme } from './natur'
import { Holzhaus, Kubo, Nipadach } from './provinz'
import { NurNacht, NurTag } from './spaet'
import { Netzgestell } from './stuecke'
import { Mangrove } from './ufer'
import { ERDWEG } from './wege'
import type { Flach } from './weite'

const bei = (x: number, y: number, kind: ReactNode, g = 1) => <g transform={`translate(${z(x)} ${z(y)})${g === 1 ? '' : ` scale(${g})`}`}>{kind}</g>

/* ---------------- San Lorenzo: Windpark ---------------- */

type Linie = (x: number) => number
/** Hügel als Fläche unter einer Höhenlinie */
const huegel = (l: number, r: number, h: Linie, unten = 6) => 'M' + reihe(Math.ceil((r - l) / 4) + 1, (i) => { const x = Math.min(r, l + i * 4); return `${z(x)} ${z(Math.min(unten, h(x)))}` }).join('L') + `L${r} ${unten}H${l}z`
/** Hangfläche: v > 0 linke Hänge (Schatten), v < 0 rechte Hänge (Licht); je steiler, desto breiter, unten läuft sie aus */
const hang = (l: number, r: number, h: Linie, v: number) => {
  const xs = reihe(Math.ceil((r - l) / 4) + 1, (i) => Math.min(r, l + i * 4))
  return 'M' + xs.map((x) => `${z(x)} ${z(Math.min(6, h(x)))}`).join('L') + 'L' + [...xs].reverse().map((x) => `${z(x)} ${z(Math.min(6, Math.max(h(x), h(x - v))))}`).join('L') + 'z'
}
const wulst = (x: number, m: number, b: number) => Math.exp(-(((x - m) / b) ** 2))
const RAND = (x: number, l: number, r: number) => { const t = Math.min(1, Math.max(0, Math.min(x - l, r - x) / 58)); return t * t * (3 - 2 * t) }
const [WL, WR] = [-196, 226]
const FERNER: Linie = (x) => 6 - (62 + 10 * wulst(x, -90, 50) + 12 * wulst(x, 150, 60) + 4 * Math.sin(x * 0.03)) * RAND(x, WL, WR)
const MITTLERER: Linie = (x) => 6 - (34 + 27 * wulst(x, -48, 52) + 24 * wulst(x, 126, 50) + 3 * Math.sin(x * 0.05 + 1)) * RAND(x, WL + 8, WR - 8)
const VORDERER: Linie = (x) => 6 - (8 + 60 * wulst(x, 52, 72) + 6 * wulst(x, -110, 60)) * RAND(x, WL + 20, WR - 20)

/** Ein Windrad: Nabe bei (x, y), Fuß des Turms, Länge der Flügel, Dunst 0–1 nach Entfernung, Sekunden je Umdrehung, Anfangswinkel */
export interface Windrad { x: number; y: number; fuss: number; r: number; dunst: number; dauer: number; winkel: number }
/** Von hinten nach vorn. Die Flügel liegen als eigene, bewegte Ebenen über dem Bild (`Rotor`) */
export const WINDPARK: Windrad[] = [
  { x: -84, y: -112, fuss: FERNER(-84) + 1, r: 14, dunst: 0.46, dauer: 9, winkel: 20 },
  { x: 2, y: -104, fuss: FERNER(2) + 1, r: 13, dunst: 0.5, dauer: 9.5, winkel: 48 },
  { x: 86, y: -101, fuss: FERNER(86) + 1, r: 12, dunst: 0.52, dauer: 10, winkel: 75 },
  { x: 164, y: -112, fuss: FERNER(164) + 1, r: 14, dunst: 0.46, dauer: 10.5, winkel: 100 },
  { x: -46, y: -138, fuss: MITTLERER(-46) + 1, r: 32, dunst: 0.18, dauer: 11, winkel: 32 },
  { x: 126, y: -130, fuss: MITTLERER(126) + 1, r: 29, dunst: 0.2, dauer: 11.5, winkel: 88 },
  { x: 52, y: -156, fuss: VORDERER(52) + 2, r: 50, dunst: 0, dauer: 13, winkel: 12 },
]
const TURM = stufen(ton(N.weiss, -0.03, 0.8))
const matt = (f: string, d: number) => mische(f, DUNST, d)
/** Flügelstern, Mitte 0/0: drei schmale Blätter mit breiter Wurzel, eine Kante liegt im Schatten */
export const Fluegel = ({ r, dunst }: { r: number; dunst: number }) => {
  const b = r * 0.052
  return (
    <g>
      {[0, 120, 240].map((w) => (
        <g key={w} transform={`rotate(${w})`}>
          <path d={`M${z(-b * 0.7)} 0C${z(-b * 0.9)} ${z(-r * 0.1)} ${z(-b * 2.1)} ${z(-r * 0.16)} ${z(-b * 1.7)} ${z(-r * 0.3)}C${z(-b * 1.2)} ${z(-r * 0.6)} ${z(-b * 0.3)} ${z(-r * 0.9)} ${z(b * 0.3)} ${-r}Q${z(b * 0.75)} ${z(-r * 0.6)} ${z(b * 0.7)} 0z`} fill={matt(TURM.licht, dunst)} />
          <path d={`M${z(-b * 0.7)} 0C${z(-b * 0.9)} ${z(-r * 0.1)} ${z(-b * 2.1)} ${z(-r * 0.16)} ${z(-b * 1.7)} ${z(-r * 0.3)}C${z(-b * 1.2)} ${z(-r * 0.6)} ${z(-b * 0.3)} ${z(-r * 0.9)} ${z(b * 0.3)} ${-r}C${z(-b * 0.1)} ${z(-r * 0.7)} ${z(-b * 0.7)} ${z(-r * 0.4)} ${z(-b * 0.4)} 0z`} fill={matt(TURM.schatten, dunst)} />
        </g>
      ))}
      <circle r={z(r * 0.062)} fill={matt(TURM.grund, dunst)} /><circle cx={z(r * 0.014)} cy={z(-r * 0.014)} r={z(r * 0.036)} fill={matt(TURM.kante, dunst)} />
    </g>
  )
}
const Turm = ({ x, y, fuss, r, dunst: d }: Windrad) => {
  const [o, u] = [r * 0.034, r * 0.062]
  return (
    <g transform={`translate(${x} 0)`}>
      <Fl d={`M${z(-u)} ${fuss}L${z(-o)} ${y}H${z(o)}L${z(u)} ${fuss}z`} f={matt(TURM.grund, d)} />
      <Fl d={`M${z(-u)} ${fuss}L${z(-o)} ${y}H${z(-o * 0.1)}L${z(-u * 0.2)} ${fuss}z`} f={matt(TURM.tief, d)} /><Fl d={`M${z(u * 0.5)} ${fuss}L${z(o * 0.5)} ${y}H${z(o)}L${z(u)} ${fuss}z`} f={matt(TURM.kante, d)} />
      {r > 20 && <Fl d={reihe(2, (i) => { const t = 0.34 + i * 0.33; const w = u + (o - u) * t; return re(-w, fuss + (y - fuss) * t, w * 2, 0.6) }).join('')} f={matt(TURM.schatten, d)} />}
      {/* Gondel hinter der Nabe, darauf das rote Warnlicht */}
      <Fl d={`M${z(-r * 0.06)} ${z(y - r * 0.05)}h${z(r * 0.2)}q${z(r * 0.03)} 0 ${z(r * 0.03)} ${z(r * 0.04)}v${z(r * 0.05)}h${z(-r * 0.23)}z`} f={matt(TURM.schatten, d)} /><Fl d={`M${z(-r * 0.06)} ${z(y - r * 0.05)}h${z(r * 0.2)}l${z(r * 0.02)} ${z(r * 0.025)}h${z(-r * 0.22)}z`} f={matt(TURM.kante, d)} />
      <circle cx={z(r * 0.11)} cy={z(y - r * 0.07)} r={z(Math.max(0.7, r * 0.022))} fill={matt(P.rot.licht, d * 0.6)} />
      <NurNacht><circle cx={z(r * 0.11)} cy={z(y - r * 0.07)} r={z(Math.max(1, r * 0.034))} fill={LAMPE} /></NurNacht>
    </g>
  )
}
/** Waldkante auf einer Höhenlinie: Kronen in Gruppen, dazwischen frei */
const wald = (l: number, r: number, h: (x: number) => number, saat: number, g: number, dicht: number) => reihe(Math.floor((r - l) / (g * 1.150)), (i) => {
  const x = l + i * g * 1.150 + zufall(saat + i) * g * 0.6
  if (zufall(saat * 1.7 + Math.floor(i / 3)) > dicht) return ''
  const [q, y] = [g * (0.7 + zufall(saat + i * 3) * 0.6), h(x) + 1.500]
  return `M${z(x - q * 0.8)} ${z(y)}q${z(-q * 0.3)} ${z(-q * 0.6)} ${z(q * 0.25)} ${z(-q * 0.75)}q${z(q * 0.2)} ${z(-q * 0.6)} ${z(q * 0.7)} ${z(-q * 0.3)}q${z(q * 0.7)} ${z(q * 0.1)} ${z(q * 0.65)} ${z(q * 1.05)}z`
}).join('')

export function WindparkSanLorenzo() {
  const [f0, f1] = [matt(LAUB_KUEHL.licht, 0.46), matt(LAUB.grund, 0.2)]
  const W = ERDWEG
  /** Erdweg in Kehren vom Dorf bis zum Fuß des großen Windrads */
  const kehren = 'M22 4C28 -6 90 -6 92 -19C93 -31 26 -23 25 -37C25 -49 68 -43 56 -59'
  return (
    <g>
      {/* hinterster Rücken mit fünf kleinen Windrädern */}
      <Fl d={huegel(WL, WR, FERNER)} f={f0} /><Fl d={hang(WL, WR, FERNER, 26)} f={matt(LAUB_KUEHL.grund, 0.42)} /><Fl d={hang(WL, WR, FERNER, -22)} f={matt(LAUB_KUEHL.kante, 0.42)} /><Fl d={wald(WL + 24, WR - 24, FERNER, 5, 7, 0.55)} f={matt(LAUB_KUEHL.grund, 0.4)} />
      {WINDPARK.slice(0, 4).map((w) => <Turm key={w.x} {...w} />)}
      {/* mittlerer Rücken: Waldstücke und helle Weiden */}
      <Fl d={huegel(WL + 8, WR - 8, MITTLERER)} f={f1} /><Fl d={hang(WL + 8, WR - 8, MITTLERER, 24)} f={matt(LAUB.schatten, 0.22)} /><Fl d={hang(WL + 8, WR - 8, MITTLERER, -20)} f={matt(LAUB.licht, 0.2)} />
      {([[-84, -27, 44, 7], [-40, -40, 40, 7], [140, -34, 44, 7]] as const).map(([x, y, b, h]) => <Fl key={x} d={`M${x - b / 2} ${y}q${b * 0.2} ${-h} ${b * 0.55} ${-h * 0.9}q${b * 0.4} 1 ${b * 0.45} ${h * 0.7}q${-b * 0.3} ${h * 0.7} ${-b} ${h * 0.2}z`} f={matt(GRAS.licht, 0.16)} />)}
      <Fl d={wald(WL + 30, WR - 34, MITTLERER, 9, 10, 0.6)} f={matt(LAUB.schatten, 0.16)} /><Fl d={wald(WL + 34, WR - 38, (x) => MITTLERER(x) + 9, 13, 11, 0.42)} f={matt(LAUB_KUEHL.schatten, 0.18)} />
      {WINDPARK.slice(4, 6).map((w) => <Turm key={w.x} {...w} />)}
      <Fl d={wald(-92, -34, (x) => MITTLERER(x) + 14, 21, 9, 0.8) + wald(128, 186, (x) => MITTLERER(x) + 15, 25, 9, 0.8)} f={matt(LAUB.schatten, 0.1)} />
      {/* vorderer Hügel mit dem großen Windrad, dem Weg und dem Dorf am Hang */}
      <Fl d={huegel(WL + 20, WR - 20, VORDERER)} f={GRAS.grund} /><Fl d={hang(WL + 20, WR - 20, VORDERER, 20)} f={GRAS.schatten} o={0.6} /><Fl d={hang(WL + 20, WR - 20, VORDERER, -20)} f={GRAS.licht} o={0.7} />
      <Li d={kehren} f={W.schatten} b={4.6} rund /><Li d={kehren} f={W.licht} b={3.2} rund />
      <Fl d={reihe(26, (i) => { const x = -40 + zufall(i * 3.1) * 190; const y = VORDERER(x) + 7 + zufall(i * 1.7) * 30; return y < 0 ? graeser(x - 4, x + 5, y, 3.4, i, 1) : '' }).join('')} f={GRAS.tief} />
      {bei(18, -42, <Busch b={20} h={11} saat={4} s={LAUB} />)}{bei(82, -43, <Busch b={24} h={12} saat={6} s={LAUB_WARM} />)}
      {/* Betonteller, Tür und Zaun am Turmfuß */}
      <Turm {...WINDPARK[6]} />
      <g transform={`translate(52 ${z(VORDERER(52) + 2)})`}><Fl d="M-9 0.500q9 -3 18 0l1 2.500h-20z" f={N.betonS} /><Fl d="M-9 0.500q9 -3 18 0l0.300 0.800q-9 -2.400 -18.600 0z" f={N.weiss} /><Fl d="M-1.500 -1v-5q1.500 -1.500 3 0v5z" f={P.petrol.schatten} /></g>
      {/* Häuser am Hang, nach oben kleiner */}
      {bei(-26, -12, <Kubo b={56} dach={28} saat={5} blumen={P.rot.licht} />, 0.6)}{bei(0, -28, <Holzhaus b={60} saat={7} f={P.ocker.licht} dach={stufen(P.terra.grund)} />, 0.46)}{bei(102, -23, <Kubo b={58} dach={27} saat={10} frisch />, 0.56)}
      {bei(4, -10, <Banane h={30} saat={3} />, 0.8)}{bei(-48, -12, <Palme h={66} neig={-7} saat={4} />, 0.8)}{bei(-14, -34, <Palme h={62} neig={8} saat={9} />, 0.78)}
      {/* links große Mangobäume mit Leiter, rechts der Aussichtsplatz */}
      {bei(-128, 0, <Mangobaum b={76} saat={6} />)}{bei(-82, 2, <Busch b={34} h={16} saat={8} bluete={P.rot.licht} />)}
      {bei(-64, 3, <Busch b={26} h={12} saat={3} s={LAUB_WARM} />)}{bei(-160, 3, <Busch b={30} h={14} saat={12} s={LAUB_KUEHL} />)}
      <Aussicht />
      {bei(196, 2, <Mangobaum b={60} saat={11} />, 0.74)}
      <Fl d={graeser(-172, -54, 3, 7, 5, 0.5) + graeser(82, 206, 3, 7, 9, 0.5)} f={GRAS.schatten} />
    </g>
  )
}
/** Hölzerner Aussichtsplatz: Podest auf Pfosten, Treppe, Nipadach, Fernrohr und Leute, die zu den Windrädern schauen */
const Aussicht = () => (
  <g transform="translate(142 3)">
    <Fl d="M-36 0q36 -4 78 0q-36 4 -78 0z" f={GRAS.tief} o={0.5} />
    <Fl d={[-28, -8, 12, 31].map((x) => re(x, -18, 3, 18)).join('')} f={HOLZ.schatten} /><Li d="M-26 0L-8 -17M-7 0L13 -17M14 0L32 -17" f={HOLZ.tief} b={1.2} />
    <Fl d="M-44 0l10 -18h8l-8 18z" f={HOLZ.schatten} /><Li d={reihe(5, (i) => `M${z(-43 + i * 2)} ${z(-2 - i * 3.5)}h8.400`).join('')} f={HOLZ.kante} b={1.300} />
    {/* Dachpfosten hinter den Leuten */}
    <Fl d={re(-24, -48, 2.4, 30) + re(28, -48, 2.4, 30)} f={HOLZ.grund} />
    <NurTag><Mensch x={-10} y={-20} hemd={P.rot.licht} hose={P.blau.schatten} haar="lang" pose="winkt" saat={3} /><Mensch x={2} y={-20} g={0.72} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="kurz" saat={5} /><Mensch x={18} y={-20} hemd={N.weiss} hose={P.holz.schatten} haar="kappe" saat={8} spiegel /></NurTag>
    <NurNacht><Mensch x={-6} y={-20} hemd={P.petrol.licht} hose={P.blau.schatten} haar="lang" saat={3} /><Mensch x={5} y={-20} hemd={P.rot.licht} hose={P.holz.schatten} haar="kurz" saat={6} spiegel /><circle cx="2" cy="-45" r="1.900" fill={LAMPE} /></NurNacht>
    <Li d="M10.500 -20v-9M7.500 -20l3 -8l3 8" f={EISEN.grund} b={0.9} /><Fl d="M5 -31l9 -3l1 2.800l-9 3z" f={P.petrol.schatten} />
    <Fl d={re(-34, -20, 70, 3)} f={HOLZ.licht} /><Fl d={re(-34, -17, 70, 1.4)} f={HOLZ.tief} />
    <Li d={`M-26 -29H35M-26 -25H35` + reihe(7, (i) => `M${z(-25.500 + i * 10)} -19v-10.500`).join('')} f={HOLZ.kante} b={1.1} />
    <g transform="translate(3 -47)"><Nipadach b={72} h={19} first={14} saat={4} frisch /></g>
    <g transform="translate(4 -11.500)"><Fl d="M-17 -4.600h34v9h-34z" f={P.petrol.schatten} /><Fl d="M-17 -4.600h34v1h-34z" f={P.petrol.licht} /><text x="0" y="2.300" fontSize="6" fontWeight="700" textAnchor="middle" fill={N.weiss}>VIEW DECK</text></g>
  </g>
)

/* ---------------- Sibunag: Salzhaus und Salzbeete ---------------- */

const SALZ = stufen(ton(N.weiss, -0.01, 0.7))
const LEHM = stufen(mische(P.terra.schatten, P.holz.licht, 0.55))
const SOLE = stufen(mische(MEER.licht, N.glas, 0.55))
/** Salzhaufen: flacher Kegel mit rauer Kante, links im Schatten, rechts Licht, kleine Rutschen am Fuß */
const Haufen = ({ b, h, saat = 1 }: { b: number; h: number; saat?: number }) => {
  const n = 7
  const q = (i: number) => zufall(saat * 3.1 + i)
  const l = reihe(n, (i) => { const t = i / n; return `L${z(-b / 2 + (b / 2) * t + (q(i) - 0.5) * b * 0.035)} ${z(-h * t ** 0.9)}` }).join('')
  const r = reihe(n, (i) => { const t = 1 - (i + 1) / n; return `L${z(b / 2 - (b / 2) * t + (q(i + 9) - 0.5) * b * 0.035)} ${z(-h * t ** 0.9)}` }).join('')
  return (
    <g>
      <Fl d={`M${z(-b * 0.62)} 0.800q${z(b * 0.5)} -2 ${z(b * 1.2)} 0q${z(-b * 0.5)} 2 ${z(-b * 1.2)} 0z`} f={LEHM.tief} o={0.4} />
      <Fl d={`M${z(-b / 2)} 0${l}Q0 ${z(-h * 1.05)} ${z(b * 0.03)} ${z(-h * 0.97)}${r}z`} f={SALZ.grund} />
      <Fl d={`M${z(-b / 2)} 0${l}Q0 ${z(-h * 1.05)} ${z(b * 0.03)} ${z(-h * 0.97)}L${z(-b * 0.05)} ${z(-h * 0.6)}L${z(-b * 0.01)} ${z(-h * 0.42)}L${z(-b * 0.14)} ${z(-h * 0.16)}L${z(-b * 0.1)} 0z`} f={mische(SALZ.schatten, P.blau.licht, 0.35)} />
      <Fl d={`M${z(b * 0.05)} ${z(-h * 0.92)}L${z(b * 0.24)} ${z(-h * 0.5)}L${z(b * 0.2)} ${z(-h * 0.3)}L${z(b * 0.36)} ${z(-h * 0.1)}L${z(b * 0.46)} ${z(-h * 0.06)}z`} f={SALZ.kante} />
    </g>
  )
}
/** Weidenkorb voller Salz */
const Salzkorb = ({ g = 1 }: { g?: number }) => <g transform={`scale(${g})`} data-fuss="Salzkorb"><Fl d="M-7 -8q3 -5 7 -5t7 5z" f={SALZ.grund} /><Fl d="M-7 -8q3 -5 7 -5q-3 2 -3 5z" f={mische(SALZ.schatten, P.blau.licht, 0.3)} /><Fl d="M-8 -8h16l-2.200 8h-11.600z" f={BAMBUS.grund} /><Fl d="M-8 -8h4.400l1 8h-3.200z" f={BAMBUS.schatten} /><Li d="M-7.300 -5.400h14.600M-6.600 -2.800h13.200" f={BAMBUS.tief} b={0.7} /></g>
/** Salzbeete als flache, waagerechte Streifen: y = 0 ist das ferne Ufer, bei y = 30 beginnt der Weg an der Straße. Nach hinten werden
 *  sie schmaler, blasser und enger; alle Querdämme laufen auf einen Punkt knapp über dem Ufer zu */
const REIHEN = [1.6, 3.6, 6.6, 11, 17.2, 26, 38.6]
const gross = (y: number) => (y + 7.5) / 46
function Salzfeld() {
  const B = 900
  const x = (u: number, y: number) => u * gross(y)
  const kern = (k: number, art: number) => {
    const [o, un] = [REIHEN[k], REIHEN[k + 1]]
    const d = (un - o) * 0.13
    const n = Math.ceil(B / gross(o) / 74)
    return reihe(2 * n, (i) => { const u = (i - n) * 74 + k * 23; return { u, k: (Math.floor(zufall(i * 1.7 + k * 5.3) * 5) + k) % 3, i } }).filter((q) => q.k === art && Math.abs(x(q.u, un)) < B).map((q) => ({ ...q, a: q.u + 3.4, b: q.u + 70.6, o: o + d, un: un - d * 1.4 }))
  }
  const feld = (q: { a: number; b: number; o: number; un: number }) => `M${z(x(q.a, q.o))} ${z(q.o)}H${z(x(q.b, q.o))}L${z(x(q.b, q.un))} ${z(q.un)}H${z(x(q.a, q.un))}z`
  return (
    <g>
      <Fl d={`M${-B} 0.600H${B}V44H${-B}z`} f={mische(LEHM.licht, GRAS.grund, 0.22)} />
      {reihe(6, (k) => {
        const f = (c: string) => mische(c, DUNST, 0.42 * (1 - k / 5) ** 1.5)
        const [sole, kruste, weiss] = [kern(k, 0), kern(k, 1), kern(k, 2)]
        const h = REIHEN[k + 1] - REIHEN[k]
        return (
          <g key={k}>
            <Fl d={`M${-B} ${z(REIHEN[k + 1] - h * 0.18)}H${B}v${z(h * 0.22)}H${-B}z`} f={f(LEHM.schatten)} />
            <Fl d={sole.map(feld).join('')} f={f(SOLE.grund)} /><Fl d={kruste.map(feld).join('')} f={f(mische(SOLE.licht, SALZ.grund, 0.5))} /><Fl d={weiss.map(feld).join('')} f={f(SALZ.grund)} />
            {/* Glitzern und Kruste: kurze waagerechte Striche */}
            <Fl d={[...sole, ...kruste].flatMap((q) => reihe(3, (j) => { const y = q.o + (q.un - q.o) * (0.2 + zufall(q.i + j * 2.1) * 0.6); const w = (8 + zufall(q.i * 2 + j) * 14) * gross(y); return re(x(q.a + 8 + zufall(q.i * 3 + j) * 36, y), y, w, 0.12 + h * 0.07) })).join('')} f={N.weiss} o={0.85} />
            <Fl d={weiss.flatMap((q) => reihe(3, (j) => { const y = q.o + (q.un - q.o) * (0.25 + j * 0.26); return re(x(q.a + 6 + j * 13, y), y, 20 * gross(y), 0.1 + h * 0.05) })).join('')} f={f(mische(SALZ.schatten, P.blau.licht, 0.3))} />
            {/* zusammengeharkte Häufchen, hinten nur noch weiße Spitzen */}
            {k < 3 ? <Fl d={weiss.map((q) => { const [m, g] = [x(q.a + 34, q.un), gross(q.un)]; return `M${z(m - 9 * g)} ${z(q.un)}q${z(5 * g)} ${z(-10 * g)} ${z(9 * g)} ${z(-11 * g)}q${z(4 * g)} ${z(2 * g)} ${z(9 * g)} ${z(11 * g)}z` }).join('')} f={f(SALZ.kante)} /> : weiss.map((q) => [22, 48].map((v) => { const y = q.o + (q.un - q.o) * 0.74; return <g key={`${q.i}-${v}`} transform={`translate(${z(x(q.a + v, y))} ${z(y)}) scale(${z(gross(y))})`}><Haufen b={18} h={11 + zufall(q.i + v) * 3} saat={q.i + v} /></g> }))}
          </g>
        )
      })}
      <NurTag>
        {([[-196, 10.8, P.rot.licht, 3, 0], [-60, 6.5, N.weiss, 5, 1], [178, 10.8, P.petrol.licht, 7, 1], [236, 6.4, P.ocker.licht, 9, 0], [-330, 17, P.ocker.licht, 2, 1], [134, 17, N.weiss, 11, 0], [360, 17, P.rot.licht, 13, 1]] as const).map(([px, y, c, saat, art]) => <g key={px} transform={`translate(${px} ${y}) scale(${z(gross(y))})`}>{art ? <><Mensch hemd={c} hose={P.blau.schatten} haar="hut" saat={saat} spiegel /><Li d="M-4 -12L-18 0" f={HOLZ.licht} b={1.4} /><Fl d="M-22 -1.500h7v2.200h-7z" f={HOLZ.kante} /></> : <Mensch hemd={c} hose={P.holz.schatten} haar="hut" last="korb" pose="geht" saat={saat} />}</g>)}
      </NurTag>
      <NurNacht>{([[-240, 10.8], [152, 17], [330, 10.8]] as const).map(([px, y]) => <g key={px} transform={`translate(${px} ${y}) scale(${z(gross(y))})`}><circle cy="-24" r="22" fill={LAMPE} opacity="0.16" /><Li d="M0 0v-22" f={HOLZ.schatten} b={1.500} /><Fl d="M-2.400 -28h4.800v6h-4.800z" f={LAMPE} /></g>)}</NurNacht>
    </g>
  )
}
/** Salzträger mit Tragstange über der Schulter und zwei Körben */
const Traeger = ({ hemd, saat, spiegel }: { hemd: string; saat: number; spiegel?: boolean }) => (
  <g transform={spiegel ? 'scale(-1 1)' : undefined}>
    <Mensch x={0} y={0} hemd={hemd} hose={P.blau.schatten} haar="hut" pose="geht" saat={saat} />
    <Li d="M-17 -16.500Q0 -20 17 -16.500" f={BAMBUS.licht} b={1.5} rund /><Li d="M-16 -16.500l-4 9M-16 -16.500l4 9M16 -16.500l-4 9M16 -16.500l4 9" f={HOLZ.schatten} b={0.6} />
    {[-16, 16].map((x) => <g key={x} transform={`translate(${x} -1)`}><Salzkorb g={0.72} /></g>)}
  </g>
)

export function SalzSibunag() {
  const [l, r, traufe] = [-112, 44, -60]
  const mitte = (l + r) / 2
  return (
    <g transform="translate(0 25) scale(1.1)">
      {/* festgetretener Lehmplatz: flach, läuft seitlich in den Uferstreifen aus */}
      <Fl d={`M${l - 74} 9q30 -5 58 -9.500q${(r - l) / 2} -3 ${r - l + 34} 0q34 4 62 9.500z`} f={LEHM.licht} /><Fl d={`M${l - 60} 9q26 -3 48 -6h${r - l + 26}q26 3 50 6z`} f={LEHM.grund} />
      <Boden l={l - 12} r={r + 8} />
      {/* offenes Salzhaus: Rückwand aus Flechtwerk im Schatten, darin die großen Haufen */}
      <g data-dunkel=""><Fl d={re(l + 6, traufe - 6, r - l - 12, 66)} f={INNEN} /><Fl d={reihe(13, (i) => re(l + 9 + i * 11, traufe, 5.500, 58)).join('')} f={mische(INNEN, BAMBUS.dunkel, 0.45)} /><Fl d={re(l + 6, -4, r - l - 12, 4)} f={LEHM.tief} /></g>
      <Fl d={reihe(4, (i) => re(l + 27 + i * 33, traufe + 4, 15, 15)).join('')} f={mische(INNEN, SOLE.licht, 0.3)} /><Fl d={reihe(4, (i) => re(l + 34 + i * 33, traufe + 4, 1.4, 15) + re(l + 27 + i * 33, traufe + 11, 15, 1.2)).join('')} f={INNEN} />
      {bei(mitte - 38, -1, <Haufen b={78} h={30} saat={2} />)}{bei(mitte + 38, -1, <Haufen b={74} h={27} saat={7} />)}{bei(mitte + 1, 1, <Haufen b={92} h={40} saat={4} />)}
      {/* Planke auf den mittleren Haufen: Dort wird das Salz ausgekippt */}
      <Fl d={`M${mitte + 60} 0L${mitte + 14} -31l1.400 -2.200L${mitte + 65} -1z`} f={HOLZ.licht} /><Fl d={`M${mitte + 60} 0L${mitte + 14} -31v1.700L${mitte + 57} 0z`} f={HOLZ.tief} />
      <NurTag>{bei(mitte + 27, -23, <Mensch x={0} y={0} g={0.86} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="hut" last="korb" pose="geht" saat={2} spiegel />)}{bei(mitte - 62, 1, <><Mensch x={0} y={0} hemd={P.rot.licht} hose={P.holz.schatten} haar="hut" saat={4} /><Li d="M5 -13L18 -1" f={HOLZ.licht} b={1.3} /><Fl d="M15 -3.500l6 5l-1.500 1.800l-6 -5z" f={HOLZ.kante} /></>)}</NurTag>
      <NurNacht>{bei(mitte - 60, 1, <Mensch x={0} y={0} hemd={P.blau.licht} hose={P.holz.schatten} haar="kurz" saat={4} />)}</NurNacht>
      {/* Pfosten aus Mangrovenholz mit Streben, Lampen im Dachstuhl */}
      <Fl d={[l + 2, mitte - 42, mitte + 40, r - 6].map((x) => re(x, traufe - 4, 4, 64 + (x === l + 2 || x === r - 6 ? 1 : 2))).join('')} f={HOLZ.grund} /><Fl d={[l + 2, mitte - 42, mitte + 40, r - 6].map((x) => re(x, traufe - 4, 1.4, 64)).join('')} f={HOLZ.tief} />
      <Li d={[l + 4, mitte - 40, mitte + 42].map((x) => `M${x} ${traufe + 14}l13 -13`).join('') + [mitte - 40, mitte + 42, r - 4].map((x) => `M${x} ${traufe + 14}l-13 -13`).join('')} f={HOLZ.schatten} b={2} />
      <Li d={`M${mitte - 21} ${traufe - 3}v9M${mitte + 21} ${traufe - 3}v9`} f={EISEN.licht} b={0.5} />{[-21, 21].map((d) => <g key={d} transform={`translate(${mitte + d} ${traufe + 6})`}><Fl d="M-4 1.500q4 -5 8 0z" f={P.petrol.schatten} /><circle cy="2.600" r="1.700" fill={LAMPE} /></g>)}
      <Fl d={re(l - 2, traufe - 5, r - l + 4, 3.400)} f={HOLZ.licht} /><Fl d={re(l - 2, traufe - 1.600, r - l + 4, 1.500)} f={HOLZ.tief} />
      {/* Dach in zwei Stufen, dazwischen der Lüftungsspalt */}
      <g transform={`translate(${mitte} ${traufe})`}>
        <Nipadach b={r - l + 26} h={38} first={46} saat={4} frisch />
        <Fl d={re(-38, -47, 76, 11)} f={INNEN} /><Fl d={reihe(13, (i) => re(-37 + i * 6, -47, 2, 11)).join('')} f={BAMBUS.schatten} />
        <g transform="translate(0 -45)"><Nipadach b={98} h={21} first={26} saat={3} /></g>
        <Band x={0} y={-14} t="SIBUNAG SEA SALT" g={7.500} s={stufen(P.blau.schatten)} />
      </g>
      {/* Säcke zum Abholen, Körbe, Brennholz; rechts wird geharkt und getragen */}
      {bei(-128, 4, <g data-fuss="Säcke">{[[-14, 0], [0, 0], [14, 0], [-7, -9], [7, -9], [0, -18]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><Fl d="M-7 0q-1.500 -5 0 -9q7 -2 14 0q1.500 4 0 9q-7 1.500 -14 0z" f={i % 3 ? P.creme.licht : N.weiss} /><Fl d="M-7 0q-1.500 -5 0 -9q2.500 -0.900 5 -1q-2.600 5 -1 10.600q-2 0 -4 0.400z" f={P.creme.schatten} /><Fl d="M-2.500 -6h6v2.600h-6z" f={P.blau.licht} /></g>)}</g>)}
      {bei(-150, 6, <Salzkorb />)}{bei(-104, 7, <Salzkorb g={0.9} />)}
    </g>
  )
}

export const SIBUNAG: Flach = {
  art: 'salz', fern: 0.6, hinten: <Salzfeld />,
  ufer: [
    [-486, <Palme key="a" h={94} neig={9} saat={3} />], [-430, bei(0, -3, <Haufen b={40} h={20} saat={5} />)], [-388, bei(0, -1, <Salzkorb />)], [-330, bei(0, -2, <Kubo b={44} pfahl={6} wand={17} dach={21} first={7} saat={9} />)], [-282, <Palme key="b" h={100} neig={-10} saat={6} />], [-246, bei(0, -2, <Busch b={28} h={11} saat={4} s={LAUB_KUEHL} />)],
    [178, bei(0, -3, <Haufen b={34} h={17} saat={8} />)], [214, <Palme key="c" h={98} neig={11} saat={5} />], [292, bei(0, -3, <Haufen b={44} h={22} saat={11} />)], [326, bei(0, -1, <Salzkorb />)], [404, bei(0, -2, <Busch b={34} h={12} saat={7} s={LAUB} />)], [436, <Palme key="d" h={88} neig={-8} saat={9} />], [520, bei(0, -3, <Haufen b={36} h={18} saat={3} />)],
    [262, <NurTag key="e"><Traeger hemd={P.rot.licht} saat={3} /></NurTag>], [-206, <NurTag key="f"><Traeger hemd={N.weiss} saat={6} spiegel /></NurTag>], [158, <NurTag key="g"><Mensch hemd={P.petrol.licht} hose={P.holz.schatten} haar="hut" last="korb" saat={6} spiegel /></NurTag>],
    [148, <NurNacht key="h">{bei(0, 0, <><Li d="M0 0v-24" f={HOLZ.schatten} b={1.5} /><Fl d="M-2.400 -30h4.800v6h-4.800z" f={LAMPE} /><Fl d="M-3.600 -30h7.200l-3.600 -3z" f={EISEN.grund} /></>)}</NurNacht>],
  ],
}

/** Sibunag: Der Bach mündet zwischen Mangroven ins Meer, daneben ein Steg mit Fischerhütte und vertäute Auslegerboote */
export const flussmuendung: Motiv = (x) => {
  const B = x + 122 // Mitte der Mündung
  const [nass, tief] = [mische(P.ocker.schatten, P.holz.licht, 0.5), mische(MEER.licht, P.gruen.licht, 0.3)]
  return (
    <>
      {/* Bach: kommt aus dem Durchlass unter der Straße, wird zum Meer hin breit */}
      <Fl d={`M${B - 19} -25C${B - 22} -16 ${B - 30} -8 ${B - 50} 4Q${B - 66} 13 ${B - 82} 19H${B + 78}Q${B + 52} 12 ${B + 38} 2C${B + 24} -8 ${B + 20} -16 ${B + 19} -25z`} f={nass} />
      <Fl d={`M${B - 12} -25C${B - 15} -15 ${B - 22} -6 ${B - 40} 6Q${B - 54} 15 ${B - 68} 21H${B + 64}Q${B + 42} 14 ${B + 29} 4C${B + 17} -6 ${B + 13} -16 ${B + 12} -25z`} f={tief} />
      <Fl d={`M${B - 6} -20C${B - 8} -10 ${B - 13} -2 ${B - 26} 9Q${B - 34} 16 ${B - 42} 21H${B + 38}Q${B + 26} 14 ${B + 17} 5C${B + 9} -4 ${B + 7} -12 ${B + 6} -20z`} f={MEER.licht} />
      <g data-nass><Fl d={`M${B - 5} -13q6 1.200 11 0M${B - 12} -4q10 1.600 17 0.400`} f="none" /><Fl d={[[-4, -14, 9], [-13, -5, 14], [4, -1, 10], [-26, 6, 18], [6, 9, 20]].map(([a, y, b]) => `M${B + a} ${y}q${b / 2} -1.300 ${b} 0q${-b / 2} 1.300 ${-b} 0z`).join('')} f={N.weiss} o={0.75} /></g>
      {/* Durchlass aus Beton */}
      <Fl d={`M${B - 20} -30h40v7h-40z`} f={N.betonS} /><Fl d={`M${B - 20} -30h40v1.500h-40z`} f={N.weiss} /><Fl d={`M${B - 11} -21v-3.500q11 -6 22 0v3.500z`} f={INNEN} />
      {/* Mangroven: auf den Bänken Setzlinge, im Wasser große Bäume */}
      {bei(B - 60, 13, <Mangrove saat={2} g={0.86} />)}{bei(B + 62, 15, <Mangrove saat={5} g={1.150} />)}{bei(B + 96, 21, <Mangrove saat={8} g={0.92} />)}{bei(B + 34, 23, <Mangrove saat={11} g={0.6} />)}
      {bei(x - 196, 17, <Mangrove saat={6} g={1.100} />)}{bei(x - 168, 23, <Mangrove saat={3} g={0.74} />)}
      <g data-nass><Fl d={reihe(7, (i) => `M${z(B - 34 + i * 3.400)} ${z(2 - i * 2)}v-6l-2.400 -2.200l2.400 0.700l0.800 -2.800l0.800 2.800l2.400 -0.700l-2.400 2.200v6z`).join('')} f={LAUB.schatten} /></g>
      {/* Steg aus Bambus: beginnt auf trockenem Sand, am Ende die Hütte des Netzwächters */}
      <g data-nass transform="translate(0 9)">
        <Fl d={reihe(8, (i) => re(x - 134 + i * 14, 4, 2.4, 22)).join('')} f={HOLZ.schatten} /><Pfahlschaum an={reihe(8, (i) => [x - 132.800 + i * 14, 26])} b={2.600} />
        <Fl d={`M${x - 130} 1l6 -15h15l-4 15z`} f={BAMBUS.grund} /><Li d={reihe(4, (i) => `M${z(x - 128.500 + i * 1.500)} ${z(-2.600 - i * 3.400)}h16`).join('')} f={BAMBUS.tief} b={0.8} />
        <Fl d={re(x - 142, 0, 122, 4.600)} f={BAMBUS.licht} /><Fl d={re(x - 140, 4.600, 120, 2)} f={BAMBUS.tief} /><Li d={reihe(14, (i) => `M${z(x - 137 + i * 8.400)} 0v4.600`).join('')} f={BAMBUS.schatten} b={0.7} />
        <g transform={`translate(${x - 38} 1)`}><Fl d={re(-17, -20, 34, 20)} f={BAMBUS.schatten} /><Li d={reihe(9, (i) => `M${-15 + i * 3.800} -20v20`).join('')} f={BAMBUS.grund} b={1.500} /><Fl d={re(-11, -16, 11, 9)} f={INNEN} /><Fl d={re(5, -17, 8, 17)} f={INNEN} /><NurNacht><Fl d={re(-11, -16, 11, 9)} f={LAMPE} /></NurNacht><g transform="translate(0 -19)"><Nipadach b={46} h={15} first={8} saat={2} /></g></g>
        <g data-nass><Mensch x={x - 92} y={2} g={0.84} hemd={P.rot.licht} hose={P.blau.schatten} haar="hut" last="korb" pose="geht" saat={3} /><NurTag><Mensch x={x - 68} y={2} g={0.84} hemd={P.petrol.licht} hose={P.holz.schatten} haar="zopf" pose="winkt" saat={5} /></NurTag></g>
      </g>
      {bei(x + 22, 39, <Bangka f={P.gruen.schatten} streifen={P.ocker.licht} dach leute={1} name="MARIPOSA" />, 1.060)}{bei(x - 76, 45, <Bangka f={P.rot.grund} streifen={N.weiss} leute={0} />, 0.8)}
      {bei(B + 2, 8, <Reiher spiegel />, 0.9)}{bei(x + 14, -5, <Netzgestell b={36} saat={7} />)}
    </>
  )
}
