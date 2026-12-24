// Kleine Geschichten im Vordergrund: Pro Station steht eine davon gut sichtbar unterhalb der Straße. Jede ist etwa 100–130
// breit und höchstens 45 hoch (ragt nicht in die Fahrbahn), Fußlinie y = 0, Licht von oben rechts. Schilder nur englisch.
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { BAMBUS, BLECH, EISEN, Fl, HOLZ, LAMPE, Li, re, reihe, stufen, z, zufall } from '../bauten/teile'
import { Huhn, Ziege } from './dorfleben'
import { NurNacht } from './spaet'
import { Baum, Busch, graeser, GRAS, Hund, LAUB, LAUB_KUEHL, LAUB_WARM, Mensch } from './natur'

const HEMD = [P.rot.licht, P.ocker.licht, P.petrol.licht, P.blau.licht, N.weiss, P.terra.licht, P.gruen.licht]
const HOSE = [P.blau.schatten, P.holz.schatten, P.petrol.schatten]
const hemd = (i: number) => HEMD[((i % 7) + 7) % 7]
const hose = (i: number) => HOSE[((i % 3) + 3) % 3]
const Schatten = ({ b, x = 0, y = 0 }: { b: number; x?: number; y?: number }) => <ellipse cx={x} cy={y + 1} rx={b / 2} ry={2.4} fill="#26361f" opacity="0.26" />
const Kind = ({ x, y = 0, i, pose = 'geht', spiegel }: { x: number; y?: number; i: number; pose?: 'steht' | 'geht' | 'sitzt' | 'winkt'; spiegel?: boolean }) => <Mensch x={x} y={y} g={0.72} hemd={hemd(i)} hose={hose(i)} pose={pose} saat={i} haar={(['kurz', 'zopf', 'kappe', 'lang'] as const)[i % 4]} spiegel={spiegel} />
const Hocker = ({ x, y = 0, f }: { x: number; y?: number; f: string }) => { const s = stufen(f); return <g transform={`translate(${x} ${y})`}><Fl d="M-4 0l0.900 -7h6.200l0.900 7h-1.700l-0.600 -4.500h-3.400l-0.600 4.500z" f={s.schatten} /><Fl d="M-4.200 -8.500h8.400l-0.500 2h-7.400z" f={s.licht} /></g> }
const kreis = (x: number, y: number, r: number) => `M${z(x - r)} ${z(y)}a${z(r)} ${z(r)} 0 1 0 ${z(2 * r)} 0a${z(r)} ${z(r)} 0 1 0 ${z(-2 * r)} 0z`
const Boden = ({ b, saat }: { b: number; saat: number }) => <g className="g-gras"><Fl d={graeser(-b / 2, -b / 4, 3, 7, saat, 0.6) + graeser(b / 4, b / 2, 3, 7, saat + 3, 0.6)} f={GRAS.schatten} /><Fl d={graeser(-b / 2, b / 2, 5, 5, saat + 7, 0.25)} f={GRAS.kante} /></g>
const Ball = ({ x, y, r = 2.6, f = N.weiss }: { x: number; y: number; r?: number; f?: string }) => <><circle cx={x} cy={y} r={r} fill={f} /><Li d={`M${x - r * 0.9} ${y}q${r * 0.9} ${-r * 0.7} ${r * 1.8} 0M${x} ${y - r}q${r * 0.5} ${r} 0 ${r * 2}`} f={mische(f, N.dunkel, 0.4)} b={0.6} /></>

/** Kinder spielen Fußball; die Tore sind aus Badelatschen */
const fussball = (s: number) => (
  <g>
    <Schatten b={96} y={2} />
    {[-52, -44, 46, 54].map((x, i) => <g key={x}><Fl d={`M${x - 2.600} ${i % 2 ? 3 : 0}q0 -2 2.600 -2t2.600 2q-2.600 1.200 -5.200 0z`} f={[P.rot.licht, P.blau.licht][i > 1 ? 1 : 0]} /><Li d={`M${x - 1} ${i % 2 ? 1.600 : -1.400}l1 1l1 -1`} f={N.dunkel} b={0.5} /></g>)}
    <Kind x={-26} y={1} i={s} /><Kind x={-8} y={-5} i={s + 1} spiegel /><Kind x={20} y={3} i={s + 2} spiegel /><Kind x={38} y={-4} i={s + 3} pose="winkt" spiegel />
    <Ball x={3} y={0} /><Li d="M-6 -1q3 -1.500 5 0" f={P.creme.schatten} b={0.8} o={0.8} rund />
    <Boden b={120} saat={s} />
  </g>
)
/** Gummitwist: zwei halten das Band, ein Mädchen springt */
const gummitwist = (s: number) => (
  <g>
    <Schatten b={70} y={1} /><Kind x={-30} i={s} pose="steht" /><Kind x={30} i={s + 2} pose="steht" spiegel />
    <Li d="M-29 -7q14 3 27 -1t30 0.500M-29 -5.500q14 3 28 -0.500t29 0.500" f={P.rot.licht} b={0.9} /><g transform="translate(-1 -8)"><Kind x={0} i={1 + s * 4} pose="winkt" /></g><Kind x={50} y={3} i={s + 3} pose="winkt" spiegel /><Kind x={-52} y={4} i={s + 5} pose="winkt" />
    <Boden b={120} saat={s} />
  </g>
)
/** Eisverkäufer mit buntem Wagen, Glocke und wartenden Kindern */
const eiswagen = (s: number) => {
  const a = stufen([P.rot.grund, P.petrol.grund, P.blau.grund][s % 3])
  return (
    <g>
      <Schatten b={58} x={-8} />
      <Fl d={re(-9, -44, 1.6, 28)} f={BLECH.licht} />{reihe(6, (i) => <Fl key={i} d={`M-8.200 -47L${z(-30 + i * 7.3)} -38l7.300 0z`} f={i % 2 ? N.weiss : a.licht} />)}<Fl d="M-30 -38h44v1.400h-44z" f={a.schatten} />
      <Fl d="M-28 -20h40v14h-40z" f={a.grund} /><Fl d="M-28 -20h5v14h-5z" f={a.schatten} /><Fl d="M10.500 -20h1.500v14h-1.500z" f={a.kante} />
      <Fl d={reihe(4, (i) => `M${-22 + i * 8.500} -7l3 -10.500l3 10.500z`).join('')} f={P.ocker.licht} /><Fl d={reihe(4, (i) => kreis(-19 + i * 8.500, -16, 2.700)).join('')} f={[N.weiss, P.rot.licht, P.gruen.licht][s % 3]} />
      <Fl d="M-30 -22.500h44v3h-44z" f={N.weiss} />{[-22, -12, 0].map((x, i) => <g key={x}><Fl d={re(x - 3.6, -25.5, 7.2, 3)} f={BLECH.grund} /><Fl d={`M${x - 3.600} -25.500q3.600 -4 7.200 0z`} f={BLECH.kante} /><circle cx={x} cy={-28} r="0.9" fill={[P.rot.licht, P.ocker.licht, P.blau.licht][i]} /></g>)}
      <Li d="M13 -20l9 -2" f={EISEN.schatten} b={1.4} />{[-19, 4].map((x) => <g key={x}><circle cx={x} cy="-5" r="5" fill={EISEN.dunkel} /><circle cx={x} cy="-5" r="3.600" fill={BLECH.licht} /><Li d={`M${x - 3.600} -5h7.200M${x} -8.600v7.200`} f={EISEN.schatten} b={0.7} /></g>)}
      <Mensch x={24} hemd={N.weiss} hose={P.blau.schatten} haar="hut" spiegel saat={s} /><Kind x={-40} i={s + 1} pose="winkt" /><Kind x={-51} y={2} i={s + 2} pose="steht" /><Kind x={-61} y={0} i={s + 4} pose="steht" />
      <Boden b={130} saat={s} />
    </g>
  )
}
/** Karaoke am Nachmittag: Kasten, Tisch, Leute singen mit */
const karaoke = (s: number) => {
  const a = stufen(P.blau.grund)
  return (
    <g>
      <Schatten b={110} />
      <NurNacht><Li d="M-55 1v-46M58 1v-42M-55 -44q56 15 113 4" f={BAMBUS.schatten} b={0.9} />{reihe(9, (i) => <circle key={i} cx={-48 + i * 12.500} cy={-41 + Math.sin(((i + 0.500) / 9) * Math.PI) * 7} r="1.500" fill={LAMPE} />)}</NurNacht>
      <Fl d="M-52 0v-34h22v34z" f={a.grund} /><Fl d="M-52 0v-34h4v34z" f={a.schatten} /><Fl d="M-31.500 0v-34h1.500v34z" f={a.kante} /><Fl d="M-54 -36h26v3h-26z" f={P.rot.grund} /><Fl d="M-49 -31h16v11h-16z" f={N.dunkel} /><Fl d="M-48 -30h14v9h-14z" f={P.petrol.licht} /><Fl d="M-48 -24q4 -4 7 -1t7 -2v6h-14z" f={P.gruen.licht} /><Li d="M-46 -22h10" f={N.weiss} b={1} /><Fl d={kreis(-44.500, -11, 4.400) + kreis(-36, -11, 2.900)} f={N.dunkel} /><Fl d={kreis(-44.500, -11, 2.400) + kreis(-36, -11, 1.400)} f={EISEN.licht} />
      <Mensch x={-14} hemd={hemd(s)} hose={hose(s)} pose="winkt" haar="lang" saat={s} spiegel /><Li d="M-19 -15.500l-2 -2" f={N.dunkel} b={1.800} rund />
      <Fl d="M-34 -39a1.600 1.600 0 1 0 0 0.100zM-20 -31a1.600 1.600 0 1 0 0 0.100z" f={P.ocker.licht} /><Li d="M-34.300 -39v-6l5 -1.500v5.500M-20.300 -31v-5.500" f={P.ocker.licht} b={0.8} />
      <Fl d="M8 -12h30v2.200h-30z" f={HOLZ.licht} /><Fl d="M8 -9.800h30v0.900h-30zM11 -9.800h2v10h-2zM33 -9.800h2v10h-2z" f={HOLZ.schatten} /><Fl d="M14 -17h2.600v5h-2.600zM19 -16h3v4h-3z" f={P.terra.schatten} /><Fl d="M25 -13.500q4 -3 8 0v1.500h-8z" f={P.ocker.licht} />
      <Hocker x={3} f={P.rot.grund} /><Mensch x={2} y={-1} hemd={hemd(s + 2)} hose={hose(s + 1)} pose="sitzt" saat={s + 1} /><Hocker x={44} f={P.gruen.grund} /><Mensch x={45} y={-1} hemd={hemd(s + 3)} hose={hose(s + 2)} pose="sitzt" saat={s + 2} spiegel haar="kappe" /><Kind x={57} y={3} i={s + 4} pose="winkt" spiegel />
      <Boden b={124} saat={s} />
    </g>
  )
}
/** Mittagsschlaf: Hängematte zwischen zwei Bäumen, der Hund schläft darunter */
const haengematte = (s: number) => (
  <g>
    <Schatten b={120} />
    <g transform="translate(-42 0)"><Baum h={44} b={42} saat={s} s={LAUB} /></g><g transform="translate(44 1)"><Baum h={42} b={40} saat={s + 4} s={LAUB_WARM} frucht={P.ocker.licht} /></g>
    <Li d="M-41 -17L-24 -11M42 -17L26 -11" f={HOLZ.licht} b={0.9} /><Fl d="M-25 -11.500q25 13 52 0q-3 8 -12 9.500q-14 2.600 -28 0q-9 -2 -12 -9.500z" f={P.rot.licht} /><Fl d="M-25 -11.500q3 7.500 12 9.500l3 0.500q-8 -4 -10 -7.500z" f={P.rot.schatten} /><Li d="M-16 -7.600q16 7 34 0" f={P.ocker.licht} b={1.2} />
    <Fl d="M-14 -9q12 5 24 2l0 -3q-8 -3.500 -22 -1.500z" f={P.blau.licht} /><circle cx="14" cy="-10.500" r="3.200" fill="#a4704e" /><Fl d="M11 -12.500q7 -4 9 1.500l-9 0z" f={BAMBUS.licht} /><Fl d="M-14 -9l-5 -2.500l0.500 -1.500l6 2z" f="#a4704e" />
    <g transform="translate(2 4)"><Hund liegt f={P.ocker.grund} /></g><Li d="M20 -19h3l-3 3.500h3M26 -25h4l-4 4.500h4" f={N.weiss} b={0.9} />
    <Boden b={130} saat={s} />
  </g>
)
/** Zwei spielen am kleinen Tisch, andere schauen zu */
const brettspiel = (s: number) => (
  <g>
    <Schatten b={80} />
    <Mensch x={0} y={-5} hemd={hemd(s + 4)} hose={hose(s)} saat={s + 4} haar="hut" /><Mensch x={11} y={-4} hemd={hemd(s + 5)} hose={hose(s + 1)} saat={s + 5} spiegel />
    <Hocker x={-22} f={P.blau.grund} /><Mensch x={-23} y={-1} hemd={hemd(s)} hose={hose(s)} pose="sitzt" saat={s} haar="kappe" /><Hocker x={26} f={P.rot.grund} /><Mensch x={27} y={-1} hemd={hemd(s + 1)} hose={hose(s + 2)} pose="sitzt" saat={s + 1} spiegel />
    <Fl d="M-12 -13h28v2h-28z" f={HOLZ.licht} /><Fl d="M-12 -11h28v1h-28zM-9 -10h2v11h-2zM11 -10h2v11h-2z" f={HOLZ.schatten} /><Fl d="M-6 -14h16v1.200h-16z" f={N.weiss} /><Fl d="M-5 -16h1.800v2h-1.800zM-1 -16h1.800v2h-1.800zM6 -16h1.800v2h-1.800z" f={P.rot.grund} /><Fl d="M2.500 -16h1.800v2h-1.800z" f={N.dunkel} />
    <NurNacht><Fl d="M9.500 -20.500h5v6.500h-5z" f={LAMPE} /></NurNacht><g transform="translate(48 3)"><Hund liegt f={P.creme.schatten} /></g><Fl d="M-46 1v-8h12v8z" f={P.rot.grund} /><Fl d="M-46 -7h12v2h-12zM-41 -7h1.500v8h-1.500z" f={P.rot.licht} /><Fl d={reihe(4, (i) => re(-45 + i * 2.800, -10, 1.700, 3.500)).join('')} f={P.gruen.schatten} />
    <Boden b={120} saat={s} />
  </g>
)
/** Waschtag: Wanne mit Schaum, Leine, ein Kind badet in der Schüssel */
const waschtag = (s: number) => (
  <g>
    <Schatten b={110} />
    <Li d="M-56 1v-34M-4 1v-32" f={BAMBUS.schatten} b={2} /><Li d="M-56 -31q26 6 52 1" f={EISEN.licht} b={0.7} />
    {[-49, -38, -28, -17].map((x, i) => <g key={x} transform={`translate(${x} ${-28 + Math.sin((i + 0.5) * 0.8) * 1.6})`}>{i % 2 ? <Fl d="M-3.500 0h7l1 13h-3.400l-1.100 -8l-1.100 8h-3.400z" f={hose(i + s)} /> : <><Fl d="M-4 0h8l3 3.500l-2 2l-1.500 -1v8h-7v-8l-1.500 1l-2 -2z" f={hemd(i + s)} /><Fl d="M-4 0h2l0 12.500h-1.500v-8l-1.500 1l-2 -2z" f={stufen(hemd(i + s)).schatten} /></>}</g>)}
    <Mensch x={12} y={-1} hemd={hemd(s + 1)} hose={hose(s + 1)} pose="sitzt" haar="zopf" saat={s} /><Fl d="M16 -7h24l-3 8h-18z" f={P.blau.grund} /><Fl d="M16 -7h24l-0.500 1.500h-23z" f={P.blau.licht} /><Fl d={kreis(21, -8, 2.600) + kreis(26, -9, 3.200) + kreis(31, -8.400, 2.800) + kreis(35, -7.600, 2)} f={N.weiss} /><Li d="M16 -12l5 3" f="#8a5a3e" b={1.8} rund />
    <Fl d="M46 -3h20l-3 6h-14z" f={P.rot.grund} /><Fl d="M46 -3h20l-0.500 1.500h-19z" f={P.rot.licht} /><circle cx="56" cy="-10" r="2.800" fill="#a4704e" /><Fl d="M53 -10.500q0.500 -4 3.500 -3.600q2.800 0.300 2.600 3z" f="#2b211d" /><Fl d="M52.500 -3q0.500 -4.500 3.500 -4.500t3.500 4.500z" f="#a4704e" /><Fl d={kreis(51, -3.600, 1.600) + kreis(61, -3.600, 2)} f={N.weiss} /><Li d="M59 -6l5 -4M65 -14l1 -2M68 -11l2 -1" f={N.glas} b={1} rund />
    <Boden b={134} saat={s} />
  </g>
)
/** Straßengrill mit Spießen, Rauch und Kundschaft */
const grill = (s: number) => (
  <g>
    <Schatten b={76} />
    <NurNacht><Li d="M-46 1v-37M16 1v-37M-46 -35q31 11 62 0" f={BAMBUS.schatten} b={0.9} />{reihe(6, (i) => <circle key={i} cx={-41 + i * 10.500} cy={-33 + Math.sin(((i + 0.500) / 6) * Math.PI) * 4.500} r="1.400" fill={LAMPE} />)}<Fl d="M-17 -15h28v1.500h-28z" f={LAMPE} /></NurNacht>
    <Fl d="M-20 -14h34l-2 5h-30z" f={EISEN.grund} /><Fl d="M-20 -14h34v1.500h-34z" f={P.terra.licht} /><Li d="M-15 -9l-3 10M9 -9l3 10M-3 -9v10" f={EISEN.schatten} b={1.4} />
    {reihe(8, (i) => <g key={i}><Fl d={re(-18 + i * 4, -20, 0.8, 8)} f={BAMBUS.licht} /><Fl d={re(-19 + i * 4, -19, 2.8, 4.8)} f={i % 3 === s % 3 ? P.ocker.grund : P.terra.schatten} /></g>)}
    <g className="dampf"><Li d="M-12 -23q-4 -4 0 -8t0 -8M-1 -23q-3 -4 1 -8t-1 -9M8 -23q4 -4 1 -8" f={N.weiss} b={1.8} o={0.6} rund /></g>
    <Mensch x={24} hemd={hemd(s)} hose={hose(s)} haar="kappe" pose="winkt" saat={s} spiegel /><Fl d="M17 -21q-6 -1 -6 -5t7 -2z" f={BAMBUS.licht} />
    <Mensch x={-32} hemd={hemd(s + 2)} hose={hose(s + 1)} haar="lang" last="tasche" saat={s + 2} /><Kind x={-43} y={2} i={s + 3} pose="steht" /><g transform="translate(46 3)"><Hund f={P.holz.licht} /></g>
    <Fl d="M-60 1v-15h9v15z" f={P.blau.licht} /><Fl d="M-60 -14h9v3h-9z" f={N.weiss} /><Fl d="M-60 1v-15h2v15z" f={P.blau.schatten} />
    <Boden b={126} saat={s} />
  </g>
)
/** Picknickdecke liegt flach: Karos laufen perspektivisch mit, die vordere Ecke ist umgeschlagen */
export const Decke = ({ b = 86, h = 17, f = P.rot.grund }: { b?: number; h?: number; f?: string }) => {
  const X = (u: number, v: number) => (u - 0.5) * b * (0.8 + v * 0.24) + (0.5 - v) * 7
  const Y = (u: number, v: number) => -h / 2 + v * h + Math.sin(u * 9 + v * 3) * 0.5
  const feld = (u0: number, u1: number, v0: number, v1: number) => `M${z(X(u0, v0))} ${z(Y(u0, v0))}L${z(X(u1, v0))} ${z(Y(u1, v0))}L${z(X(u1, v1))} ${z(Y(u1, v1))}L${z(X(u0, v1))} ${z(Y(u0, v1))}z`
  const s = stufen(f)
  return <g><Fl d={`M${z(X(0, 1) - 2)} ${h / 2 + 1}q${b / 2} 3 ${b + 6} 0l-6 -3h${-b + 4}z`} f="#26361f" o={0.25} /><Fl d={feld(0, 1, 0, 1)} f={P.creme.licht} /><Fl d={reihe(5, (i) => feld(i / 5 + 0.03, i / 5 + 0.13, 0, 1)).join('') + reihe(3, (i) => feld(0, 1, i / 3 + 0.05, i / 3 + 0.2)).join('')} f={s.licht} o={0.55} /><Fl d={reihe(5, (i) => reihe(3, (k) => feld(i / 5 + 0.03, i / 5 + 0.13, k / 3 + 0.05, k / 3 + 0.2)).join('')).join('')} f={s.grund} /><Fl d={`M${z(X(1, 1))} ${z(Y(1, 1))}l-11 -0.500l8 -5z`} f={s.schatten} /><Li d={`M${z(X(0, 1))} ${z(Y(0, 1))}` + reihe(20, () => `l${z((X(1, 1) - X(0, 1) - 11) / 40)} 1.200l${z((X(1, 1) - X(0, 1) - 11) / 40)} -1.200`).join('')} f={P.creme.schatten} b={0.7} /></g>
}
/** Familie beim Picknick auf der Matte */
const picknick = (s: number) => (
  <g>
    <Decke b={98} h={15} />
    <Mensch x={-27} y={1} hemd={hemd(s)} hose={hose(s)} pose="sitzt" saat={s} haar="lang" /><Kind x={-10} y={2} i={s + 1} pose="sitzt" /><Mensch x={34} y={1} hemd={hemd(s + 3)} hose={hose(s + 2)} pose="sitzt" saat={s + 3} spiegel haar="kappe" />
    <Fl d="M1 2v-7h16v7z" f={BAMBUS.grund} /><Fl d="M0 -6h18v2h-18z" f={BAMBUS.kante} /><Li d="M3 -6q6 -9 12 0" f={BAMBUS.schatten} b={1.2} /><Fl d={kreis(5, -7, 2) + kreis(9, -8, 2.200)} f={P.ocker.licht} /><Fl d={kreis(13, -7, 2)} f={P.gruen.licht} />
    <Fl d="M-5 3.500q4 -2 8 0q-4 1.500 -8 0zM20 3.500q4 -2 8 0q-4 1.500 -8 0z" f={N.weiss} /><Kind x={58} y={0} i={s + 4} pose="winkt" spiegel /><g transform="translate(-58 3)"><Hund f={P.creme.schatten} /></g>
    <Boden b={136} saat={s} />
  </g>
)
/** Motorrad wird repariert: Werkzeug, Reifen, guter Rat */
const werkeln = (s: number) => (
  <g>
    <Schatten b={90} />
    <Fl d="M-50 4l5 -5h34l3 5z" f={P.blau.licht} /><Fl d="M-44 1h7v1.500h-7zM-34 0.500h9v1.200h-9zM-22 1.500h5v1.500h-5z" f={EISEN.schatten} />
    {[-6, 24].map((x, i) => <g key={x}>{i === 0 && <><circle cx={x} cy="-6.500" r="6.500" fill={N.dunkel} /><circle cx={x} cy="-6.500" r="4.600" fill={BLECH.licht} /><Li d={`M${x - 4.600} -6.500h9.200M${x} -11v9M${x - 3.200} -9.700l6.400 6.400M${x + 3.200} -9.700l-6.400 6.400`} f={EISEN.schatten} b={0.6} /></>}</g>)}
    <Fl d="M-9 -12l9 -3h9l5 -5l5 1l1 7l-7 4h-13z" f={stufen(hemd(s + 5)).schatten} /><Fl d="M-11 -16.500h17q1 2 -1 2.800h-15z" f={N.dunkel} /><Li d="M16 -19l-2.500 -5l-4 -0.600M18 -18l3 13" f={BLECH.licht} b={1.5} rund /><Fl d="M1 -10h9v6h-9z" f={EISEN.licht} /><Fl d="M12 1v-7h10v7z" f={HOLZ.schatten} />
    <Mensch x={31} y={0} hemd={hemd(s)} hose={hose(s)} pose="sitzt" saat={s} spiegel /><Fl d={kreis(47, -5.500, 6.500)} f={N.dunkel} /><Fl d={kreis(47, -5.500, 4)} f={GRAS.grund} />
    <Mensch x={-24} y={-3} hemd={hemd(s + 1)} hose={hose(s + 1)} saat={s + 1} haar="kappe" /><g transform="translate(-60 2)"><Huhn f={P.terra.grund} /></g>
    <Boden b={124} saat={s} />
  </g>
)
/** Junge führt Ziegen am Strick */
const ziegen = (s: number) => (
  <g>
    <Kind x={-44} y={1} i={s} /><g transform="translate(-14 0)"><Ziege spiegel /></g><g transform="translate(14 3) scale(0.8)"><Ziege spiegel /></g><g transform="translate(40 -1) scale(0.62)"><Ziege spiegel /></g><Li d="M-40 -9q8 6 18 -3M-40 -9q20 12 48 -1" f={HOLZ.licht} b={0.7} /><Li d="M-52 -1l5 -19" f={BAMBUS.schatten} b={1.1} />
    <g transform="translate(-66 2)"><Hund f={P.holz.licht} spiegel /></g><Boden b={130} saat={s} />
  </g>
)
/** Ballonverkäufer mit Kindern und Tauben (Stadt, Plaza) */
const ballons = (s: number) => {
  const l: [number, number, string][] = [[-10, -36, P.rot.licht], [-1, -41, P.ocker.licht], [8, -37, P.blau.licht], [-6, -29, P.petrol.licht], [4, -30, N.weiss], [13, -30, P.terra.licht]]
  return (
    <g>
      <Schatten b={64} />
      <Li d={l.map(([x, y]) => `M${x} ${y + 4}Q${x * 0.6} -20 -1.500 -14`).join('')} f={EISEN.licht} b={0.4} />{l.map(([x, y, f]) => <g key={`${x}`}><ellipse cx={x} cy={y} rx="4.200" ry="5" fill={f} /><ellipse cx={x + 1.500} cy={y - 1.800} rx="1.100" ry="1.500" fill={N.weiss} opacity="0.8" /><Fl d={`M${x - 3.800} ${y + 1.500}q1.500 3 3.800 3.500q-1.200 -1 -1.800 -3.700z`} f={stufen(f).schatten} /></g>)}
      <Mensch x={-5} hemd={hemd(s + 2)} hose={hose(s)} haar="hut" pose="winkt" saat={s} /><Kind x={-27} y={1} i={s} pose="winkt" /><Kind x={20} y={2} i={s + 1} pose="winkt" spiegel /><Mensch x={33} y={0} hemd={hemd(s + 4)} hose={hose(s + 1)} haar="lang" last="tasche" saat={s + 3} spiegel />
      {[-58, -49, -42, 50, 58].map((x, i) => <g key={x} transform={`translate(${x} ${2 + (i % 2) * 2}) scale(${i % 2 ? -1 : 1} 1)`}><Fl d="M-4 -2.500q1 -2.500 4 -2.400q1 -2.400 2.600 -2.200q1.600 0.200 1.500 1.600q-0.300 3.600 -3.100 4.200q-2.600 0.200 -5 -1.200z" f={i % 2 ? N.weiss : mische(P.blau.licht, N.betonS, 0.5)} /><Li d="M0 -1.200v1.600" f={P.terra.grund} b={0.6} /></g>)}
    </g>
  )
}
/** Großmutter füttert Tauben, der Enkel jagt sie */
const tauben = (s: number) => (
  <g>
    <Schatten b={90} />
    <Fl d="M-52 -7h30v2h-30zM-52 -14h30v2h-30zM-52 -11h30v1.500h-30z" f={HOLZ.licht} /><Fl d="M-49 -14h1.800v15h-1.800zM-27 -14h1.800v15h-1.800z" f={EISEN.schatten} /><Mensch x={-37} y={0} hemd={P.petrol.licht} hose={P.holz.schatten} haar="zopf" pose="sitzt" saat={s} /><Li d="M-31 -8l7 2" f="#a4704e" b={1.600} rund />
    {reihe(8, (i) => { const [x, y] = [-16 + i * 6.500 + zufall(s + i) * 3, 1 + zufall(i * 3) * 5]; return <g key={i} transform={`translate(${z(x)} ${z(y)}) scale(${i % 3 ? 1 : -1} 1)`}><Fl d="M-4 -2.500q1 -2.500 4 -2.400q1 -2.400 2.600 -2.200q1.600 0.200 1.500 1.600q-0.300 3.600 -3.100 4.200q-2.600 0.200 -5 -1.200z" f={i % 3 === 1 ? N.weiss : mische(P.blau.licht, N.betonS, 0.5)} /></g> })}
    {[[34, -18], [44, -27], [27, -28]].map(([x, y]) => <Fl key={x} d={`M${x} ${y}q-3 -5 -7 -5q2 4 4 6.500q-2 1.500 -4 1.500q5 2 8 -0.500l2 -1.500l3 0.500q2 -5 6 -7q-7 0 -9 5z`} f={N.weiss} />)}
    <Kind x={46} y={2} i={s + 1} pose="winkt" spiegel /><g transform="translate(62 1)"><Busch b={18} h={11} saat={s} s={LAUB_KUEHL} bluete={P.ocker.licht} /></g>
    <Boden b={132} saat={s} />
  </g>
)
/** Balut-Verkäufer mit Korb und Laterne, Kundschaft hockt daneben */
const balut = (s: number) => (
  <g>
    <Schatten b={74} />
    <Fl d="M-15 1l-2 -12h26l-2 12z" f={BAMBUS.grund} /><Fl d="M-15 1l-2 -12h5l1 12z" f={BAMBUS.schatten} /><Fl d="M-18 -12.500h28v2.200h-28z" f={BAMBUS.kante} /><Fl d="M-16 -12.500q3 -5 12 -5t12 5z" f={N.weiss} /><Fl d={kreis(-9, -15, 1.900) + kreis(-4, -16, 1.900) + kreis(1, -15, 1.900)} f={P.creme.licht} />
    <Li d="M14 1v-26l-5 -3" f={BAMBUS.schatten} b={1.300} /><Fl d="M6 -27h6v7h-6z" f={LAMPE} /><Fl d="M5 -28.500h8v1.700h-8zM5.500 -20h7v1.400h-7z" f={EISEN.schatten} />
    <Hocker x={-27} f={P.blau.grund} /><Mensch x={-28} y={-1} hemd={hemd(s)} hose={hose(s)} pose="sitzt" haar="hut" saat={s} /><Hocker x={28} f={P.rot.grund} /><Mensch x={29} y={-1} hemd={hemd(s + 2)} hose={hose(s + 1)} pose="sitzt" saat={s + 2} spiegel /><Mensch x={43} y={1} hemd={hemd(s + 4)} hose={hose(s)} haar="kappe" saat={s + 4} spiegel />
    <Boden b={120} saat={s} />
  </g>
)
/** Nachbarn mit Gitarre um eine Laterne */
const staendchen = (s: number) => (
  <g>
    <Schatten b={96} />
    <Fl d="M-4 0v-9h8v9z" f={HOLZ.licht} /><Fl d="M-4 0v-9h2.500v9z" f={HOLZ.schatten} /><Fl d="M-2.500 -17h5v7h-5z" f={LAMPE} /><Fl d="M-3.500 -18.500h7v1.700h-7zM-3.500 -10.500h7v1.500h-7z" f={EISEN.schatten} />
    {[-40, -22, 22, 40].map((x, i) => <g key={x}><Hocker x={x} f={[P.rot.grund, P.gruen.grund, P.blau.grund, P.ocker.grund][i]} /><Mensch x={x} y={-1} hemd={hemd(s + i)} hose={hose(s + i)} pose="sitzt" haar={(['lang', 'kappe', 'kurz', 'zopf'] as const)[(i + s) % 4]} saat={s + i} spiegel={i > 1} /></g>)}
    <g transform="translate(-19 -10) rotate(-20)"><Fl d="M-1 -4q4 0 4 4t-4 4q-2 -1 -4 -0.500q-4 0 -4 -3.500t4 -3.500q2 0.500 4 -0.500z" f={P.terra.licht} /><Fl d="M2.500 -0.800h13v1.600h-13z" f={HOLZ.schatten} /><circle cx="-1" cy="0" r="1.200" fill={HOLZ.dunkel} /></g>
    <Boden b={124} saat={s} />
  </g>
)
/** Drei Hunde schlafen auf einem Haufen, eine Katze wacht auf der Kiste */
const hundeschlaf = (s: number) => (
  <g>
    <Schatten b={84} />
    <g transform="translate(-24 0)"><Hund liegt f={P.ocker.grund} /></g><g transform="translate(-2 4)"><Hund liegt spiegel f={P.holz.licht} /></g><g transform="translate(18 0)"><Hund liegt f={P.creme.schatten} /></g>
    <Fl d="M38 1v-11h17v11z" f={HOLZ.licht} /><Fl d="M38 1v-11h4v11zM38 -6h17v1h-17z" f={HOLZ.schatten} /><Fl d="M41 -10q0 -6 5 -6.500l0.500 -3.500l2 1.700h1.500l2 -1.700q1.500 5 -0.500 6.500l0.500 3.500z" f={N.dunkel} /><Li d="M42 -10.500q-4 0.500 -4 4" f={N.dunkel} b={1.200} rund /><Fl d="M47.600 -16.500h1v0.800h-1zM50 -16.500h1v0.800h-1z" f={P.ocker.licht} />
    <Boden b={110} saat={s} />
  </g>
)
export const GESCHICHTEN = { balut, staendchen, hundeschlaf, fussball, gummitwist, eiswagen, karaoke, haengematte, brettspiel, waschtag, grill, picknick, werkeln, ziegen, ballons, tauben } satisfies Record<string, (s: number) => ReactNode>
export type Geschichte = keyof typeof GESCHICHTEN
export const STADT_G: Geschichte[] = ['tauben', 'eiswagen', 'brettspiel', 'picknick', 'ballons', 'grill']
/** nur abends und nachts */
export const NACHT_G: Geschichte[] = ['grill', 'balut', 'karaoke', 'hundeschlaf', 'staendchen', 'brettspiel']
export const VORORT_G: Geschichte[] = ['eiswagen', 'fussball', 'grill', 'karaoke', 'brettspiel', 'gummitwist', 'picknick', 'haengematte']
export const LAND_G: Geschichte[] = ['waschtag', 'haengematte', 'fussball', 'ziegen', 'karaoke', 'werkeln', 'gummitwist', 'grill']

/** Leute auf dem Basketballfeld; Mitte x = 0, Korb rechts */
export const Basketball = ({ saat }: { saat: number }) => (
  <g>
    {[[-58, 26, 0], [-12, 20, 1], [34, 32, 2], [84, 21, 3], [118, 31, 4], [146, 24, 5]].map(([x, y, i]) => <Mensch key={x} x={x} y={y} hemd={i % 2 ? P.ocker.licht : P.blau.licht} hose={i % 2 ? P.rot.schatten : N.weiss} pose={i === 1 || i === 3 ? 'winkt' : 'geht'} saat={saat + i} spiegel={i > 2} />)}
    <Ball x={104} y={-9} r={3} f={P.terra.licht} />
    <NurNacht>{[-226, 226].map((x) => <g key={x}><Li d={`M${x} 26v-44`} f={EISEN.licht} b={2} /><Fl d={re(x - 8, -26, 16, 8)} f={LAMPE} /></g>)}</NurNacht>
    {[1, -1].map((v) => <g key={v} transform={`scale(${v} 1) translate(58 0)`}>
    <Li d="M132 26v-42" f={EISEN.schatten} b={2.4} /><Li d="M133 26v-42" f={BLECH.licht} b={0.7} /><Li d="M132 -14l-9 0" f={EISEN.schatten} b={1.4} /><Fl d="M119.500 -27h4v17h-4z" f={N.weiss} /><Fl d="M119.500 -27h1.300v17h-1.300z" f={P.rot.grund} /><Li d="M119.500 -13h-9" f={P.terra.grund} b={1.400} /><Li d="M110.500 -13l2 7M114 -13l0.500 7M118.500 -13l-2 7M111 -10h7" f={N.weiss} b={0.5} /><ellipse cx="132" cy="27" rx="7" ry="1.700" fill="#26361f" opacity="0.3" />
    </g>)}
  </g>
)

/** Teichwirt stakt ein Bambusfloß und wirft ein Netz; Fußlinie = Wasserlinie */
export const Teichfloss = ({ saat }: { saat: number }) => (
  <g transform={saat % 2 ? 'scale(-1.15 1.15)' : 'scale(1.15)'}>
    <ellipse cx="0" cy="4" rx="42" ry="3" fill="#163c3f" opacity="0.3" />
    <Fl d={reihe(4, (i) => re(-36 + i * 1.5, -2 + i * 1.6, 72, 1.5)).join('')} f={BAMBUS.licht} /><Fl d={reihe(4, (i) => re(-36 + i * 1.5, -1 + i * 1.6, 72, 0.5)).join('')} f={BAMBUS.schatten} /><Fl d="M-26 -2.500h2v7.500h-2zM22 -2.500h2v7.500h-2z" f={HOLZ.schatten} />
    <Mensch x={-24} y={1} hemd={hemd(saat)} hose={hose(saat)} haar="hut" pose="winkt" saat={saat} /><Li d="M-15 -26l-9 33" f={BAMBUS.grund} b={1.3} />
    <Mensch x={18} y={1} hemd={hemd(saat + 2)} hose={hose(saat + 1)} pose="winkt" saat={saat + 1} /><Li d="M24 -17q16 -13 30 0M24 -17q12 -4 18 20M24 -17q20 -2 27 16M54 -17q6 8 1 19M30 -21q10 14 6 24M42 -23q8 12 6 26M30 -9q14 -4 27 0M34 -2q12 -3 24 0" f={N.weiss} b={0.5} o={0.85} />
    <Fl d="M0 0v-7h11v7z" f={BAMBUS.schatten} /><Fl d="M-1 -8h13v1.500h-13z" f={BAMBUS.kante} /><Li d="M-46 6q6 -2 12 0M34 7q6 -2 14 0M44 3q5 -2 10 0" f={N.weiss} b={0.8} />
  </g>
)
/** Kinder baden: eins springt, zwei planschen */
export const Badende = ({ saat }: { saat: number }) => (
  <g transform="scale(1.15)">
    {[-30, 14].map((x, i) => <g key={x} transform={`translate(${x} ${i * 3})`}><circle cx="0" cy="-5" r="2.700" fill={['#a4704e', '#8a5a3e'][i]} /><Fl d="M-2.800 -5.200q0.200 -4 3 -3.800q2.700 0.100 2.700 3z" f="#2b211d" /><Li d="M-3 -1l-4 -5M3 -1l4 -5" f={['#a4704e', '#8a5a3e'][i]} b={1.500} rund /><Fl d="M-4 0q0 -2.800 4 -2.800t4 2.800z" f={hemd(saat + i)} /><Li d="M-9 0.500q9 -2.500 18 0M-12 2q12 2 24 0" f={N.weiss} b={0.9} /><Li d="M-9 -5l-2 -2M-11 -2l-3 -1M9 -5l2 -2M11 -2l3 -1" f={N.glas} b={1} rund /></g>)}
    <g transform="translate(-6 -17) rotate(-14)"><Mensch g={0.7} hemd={hemd(saat + 3)} hose={hose(saat)} pose="winkt" saat={saat + 3} /></g><Kind x={42} y={-10.5} i={saat + 4} pose="winkt" spiegel />
  </g>
)
/** Blumenpflücker mit Körben */
export const Pfluecker = ({ saat }: { saat: number }) => (
  <g transform="scale(1.15)">
    <Mensch x={-30} y={0} hemd={hemd(saat + 1)} hose={hose(saat)} haar="hut" last="korb" pose="geht" saat={saat} /><Mensch x={24} y={3} hemd={hemd(saat + 3)} hose={hose(saat + 1)} haar="hut" pose="winkt" saat={saat + 1} spiegel /><Kind x={8} y={4} i={saat + 2} pose="geht" spiegel />
    <g transform="translate(-6 5)"><Fl d="M-8 0l-1.500 -7h19l-1.500 7z" f={BAMBUS.grund} /><Fl d="M-10 -8h20v1.600h-20z" f={BAMBUS.kante} /><Fl d={reihe(8, (i) => kreis(-7 + i * 2, -9 - (i % 3) * 1.4, 1.700)).join('')} f={P.rot.licht} /><Fl d={reihe(5, (i) => kreis(-5 + i * 2.600, -10 + (i % 2) * 1.500, 1.300)).join('')} f={P.ocker.licht} /></g>
  </g>
)
