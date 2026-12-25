// Unauffällige Fahrzeuge zwischen den großen Geschichten, Drängler neben dem Jeepney und Leute, die sich wirklich bewegen.
import { memo, type CSSProperties, type ReactNode } from 'react'
import { N, P } from '../farben'
import { BAMBUS, EISEN, Fl, HOLZ, Li, re } from '../bauten/teile'
import type { ZusatzBild } from '../neu/anschluss'
import { FAHRZEUG_GROESSE, FahrradFahrt, Krad, Tricycle } from '../neu/tricycle'
import { SPUR_VORN, type Fueller } from './anordnung'
import { Dampf, Figur, Hupen, Zzz, type FigurProps, type Haar, type Pose } from './figur'
import { AndererJeep } from './jeeps'
import { Auto, Kanister, Saecke, Van } from './wagen'

const V = 8
const HAARE: Haar[] = ['kappe', 'lang', 'kurz', 'hut', 'zopf', 'tuch', 'kurz']
export const KRADFARBEN = [P.rot.grund, P.blau.grund, P.petrol.grund, P.gruen.schatten, P.terra.grund, P.ocker.grund]
const Zwei = ({ a, b, t = 0 }: { a: ReactNode; b: ReactNode; t?: number }) => <><g className={`st-a t${t}`}>{a}</g><g className={`st-b t${t}`}>{b}</g></>
const Wechsel = ({ p, q, t, ...rest }: FigurProps & { p: Pose; q: Pose; t?: number }) => <Zwei t={t} a={<Figur {...rest} pose={p} />} b={<Figur {...rest} pose={q} />} />

const Koffer = ({ x, y, f, b = 11 }: { x: number; y: number; f: string; b?: number }) => <><Fl d={re(x, y - 7, b, 7)} f={f} /><Fl d={`${re(x, y - 7, 2, 7)}${re(x + b - 2.500, y - 7, 1, 7)}`} f={HOLZ.schatten} /></>
/** Gepäck auf dem Dach, mit Leine festgezurrt */
const Dachgepaeck = ({ x, y, saat }: { x: number; y: number; saat: number }) => <g transform={`translate(${x} ${y})`}><Koffer x={-13} y={0} f={P.terra.grund} /><Koffer x={-1} y={0} f={saat % 2 ? P.blau.licht : P.gruen.grund} b={9} /><Fl d="M-11 -7q0 -4.500 3 -4.500h12q3 0 3 4.500z" f={saat % 2 ? P.ocker.licht : P.petrol.licht} /><Li d="M-14 0L-6 -12M9 0L2 -12" f={P.creme.schatten} b={0.700} /></g>
/** Beule und Rost, nie über Fenster oder Schrift */
const Beule = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}><path d="M-5 0q2 -3.500 6 -2.500q4 1 3.500 3.500q-3 2.500 -6.500 1.800q-3 -0.500 -3 -2.800z" fill="#1d3040" opacity="0.2" /><Fl d="M-1 1.500q2 -1.500 3.500 0q0 1.600 -1.800 1.700q-1.800 0 -1.700 -1.700z" f={P.terra.schatten} /></g>

const Kraedchen = ({ f, saat, fahrer = true, g = FAHRZEUG_GROESSE }: { f: string; saat: number; fahrer?: boolean; g?: number }) => <g transform={`scale(${g})`}><path d="M-22 0.600q20 -2.400 44 0l-6 2.600h-32z" fill="#2c3a3a" opacity="0.26" /><Krad f={f} saat={saat} fahrer={fahrer} hut={saat % 3 === 0} /></g>

/** Ein Füllfahrzeug samt denen, die davor oder darauf sind. `ruhig`: fährt gerade oder alle steigen ein */
function Bild({ f, spaet, ruhig }: { f: Fueller; spaet: boolean; ruhig: boolean }) {
  const { saat, laune, art } = f
  const wut = !ruhig && !spaet && laune >= 2
  const voll = !ruhig && !spaet && laune >= 4
  const farbe = KRADFARBEN[saat % 6]
  if (art === 'krad') {
    // Abgestiegen, das Motorrad auf dem Ständer, oder weiter im Sattel und am Hupen
    const ab = voll && saat % 3 === 0
    return <><Kraedchen f={farbe} saat={saat} fahrer={!ab} />{ab && <Wechsel x={-15} y={3} saat={saat} haar={HAARE[saat % 7]} p="faust" q="ruft" mund t={saat % 2} />}{wut && !ab && saat % 2 === 0 && <Hupen x={18} y={-24} g={0.700} />}</>
  }
  if (art === 'trio') return <><g transform="translate(-19 -5)"><Kraedchen f={KRADFARBEN[(saat + 2) % 6]} saat={saat + 1} /></g><g transform="translate(-9 -2.300)"><Kraedchen f={KRADFARBEN[(saat + 4) % 6]} saat={saat + 3} /></g><Kraedchen f={farbe} saat={saat} />{wut && <Hupen x={18} y={-24} g={0.800} />}</>
  if (art === 'rad') return <g transform="scale(0.850)"><FahrradFahrt f={farbe} saat={saat} /></g>
  if (art === 'tri') return <><g transform={`scale(${FAHRZEUG_GROESSE})`}><Tricycle art={(['iloilo', 'fluegel', 'land', 'ente'] as const)[saat % 4]} saat={saat} gast={!voll} fahrer={!voll || saat % 2 === 0} /></g>{voll && (saat % 2 ? <Wechsel x={16} y={V - 3} saat={saat} haar="hut" p="hoch" q="ratlos" mund t={1} /> : <Figur x={-18} y={V - 2} saat={saat + 1} haar={HAARE[saat % 7]} pose="huefte" />)}</>
  if (art === 'auto' || art === 'kombi') {
    const haube = voll && saat % 5 === 0
    return <>
      <Auto saat={saat} kombi={art === 'kombi'} schlafen={spaet && laune > 0} leute={!haube} raus={wut && !haube ? (saat % 2 ? 'faust' : laune > 2 ? 'ab' : undefined) : undefined} />
      {saat % 3 !== 1 && <Beule x={-12} y={-13} />}
      {haube && <><Fl d="M20 -23L33 -38L35.500 -36.500L24 -21z" f={P.petrol.schatten} /><Dampf x={29} y={-24} /><Figur x={47} y={5} saat={saat} haar="kappe" pose="ratlos" spiegel /></>}
      {!haube && saat % 5 === 1 && voll && <><Figur x={-8} y={-32.500} saat={saat + 2} beine="sitzt" pose="faust" haar={HAARE[saat % 7]} mund g={1} /><Figur x={3} y={-32.500} saat={saat + 5} beine="sitzt" pose="isst" haar="lang" g={1} /></>}
      {(saat % 5 === 2 || (saat % 5 === 3 && !voll)) && <Dachgepaeck x={-3} y={-33.500} saat={saat} />}
    </>
  }
  if (art === 'van') return <><Van saat={saat} schlafen={spaet && laune > 0} raus={wut ? (saat % 2 ? 'winkt' : 'faust') : undefined} />{saat % 2 === 0 && <Dachgepaeck x={-14} y={-45.500} saat={saat} />}<Beule x={-30} y={-13} /></>
  return <><AndererJeep saat={2 + (saat % 6)} schlafen={spaet && laune > 0} raus={wut ? 'faust' : undefined} />{voll ? <><Figur x={-38} y={-53} saat={saat} beine="sitzt" pose="hoch" haar={HAARE[saat % 7]} mund g={1} /><Figur x={-24} y={-53} saat={saat + 2} beine="sitzt" pose="haengt" haar="lang" g={1} /><Dachgepaeck x={4} y={-53.500} saat={saat} /></> : <Dachgepaeck x={-20} y={-53.500} saat={saat} />}</>
}
/** Wo Rücklicht und Scheinwerfer sitzen */
export const LAMPEN: Record<Fueller['art'], [[number, number], [number, number]]> = { krad: [[15, -15], [-17, -12]], trio: [[15, -15], [-17, -12]], rad: [[13, -14], [-13, -9]], tri: [[19, -15], [-24, -7]], auto: [[40, -16], [-39, -16]], kombi: [[40, -16], [-39, -16]], van: [[45, -18], [-44, -21]], jeep: [[59, -23], [-59, -23]] }

/** Höhe im Bild als Reihenfolge: Wer weiter vorn steht, verdeckt. Leute (dy + 8) liegen über ihrem Fahrzeug */
export const ebene = (dy: number) => 100 + Math.round(dy * 4)
export const FuellWagen = memo(function FuellWagen({ f, s, oben, spaet, ruhig }: { f: Fueller; s: number; oben: number; spaet: boolean; ruhig: boolean }) {
  const k = { x: f.l - 14, y: -f.h - 26, b: f.r - f.l + 36, h: f.h + 26 + 14 }
  return <svg className="st-bild st-fuell" data-stau={f.id} data-lage={f.lage} style={{ left: (f.x + k.x) * s, top: (SPUR_VORN + f.dy + k.y - oben) * s, zIndex: ebene(f.dy) }} width={k.b * s} height={k.h * s} viewBox={`${k.x} ${k.y} ${k.b} ${k.h}`} aria-hidden="true"><Bild f={f} spaet={spaet} ruhig={ruhig} /></svg>
})

type Lage = { b: ZusatzBild; x: number; dy?: number }
const Rahmen = ({ b, x, dy = 0, k, z, children, klasse = '', stil, stau }: Lage & { stau?: string; k: [number, number, number, number]; z?: number; children: ReactNode; klasse?: string; stil?: CSSProperties }) => <svg className={`st-bild st-leute ${klasse}`} data-stau={stau} style={{ left: (x + k[0]) * b.s, top: (SPUR_VORN + dy + k[1] - b.oben) * b.s, zIndex: z ?? ebene(dy + 8), ...stil }} width={k[2] * b.s} height={k[3] * b.s} viewBox={k.join(' ')} aria-hidden="true">{children}</svg>

/** Fußgänger auf einem besetzten Zebrastreifen: zwängen sich genervt zwischen den Stoßstangen durch */
export const Gaenger = ({ b, x, nr }: Lage & { nr: number }) => <Rahmen b={b} x={x} k={[-26, -34, 52, 50]}><Wechsel x={-12} y={V + 1} saat={nr + 2} haar="lang" beine="geht" p="ratlos" q="traegt" mund /><Figur x={2} y={V + 3} saat={nr + 5} haar="kappe" beine="geht" pose="faust" mund neigung={8} /><Figur x={15} y={V + 1} saat={nr + 1} g={0.800} haar="zopf" beine="geht" pose="traegt" /></Rahmen>

/** Dicht am Heck des Jeepneys: Bei sehr langem Stau stehen sie hier Schulter an Schulter, einer grillt */
export function Gedraenge({ b, x, stufe, spaet }: Lage & { stufe: number; spaet: boolean }) {
  if (spaet || stufe < 3) return null
  if (stufe === 3) return <Rahmen b={b} x={x} k={[-20, -38, 40, 54]}><Wechsel x={-2} y={V} saat={3} haar="kappe" p="faust" q="ratlos" mund neigung={8} /></Rahmen>
  return <>
    <Rahmen b={b} x={x} k={[-40, -38, 66, 54]}>
      <Wechsel x={8} y={V} saat={3} haar="kappe" p="faust" q="ruft" mund neigung={8} />
      <Wechsel x={-4} y={V + 2} saat={6} haar="lang" p="hoch" q="hochB" mund t={1} />
      {stufe >= 5 && <><Figur x={-16} y={V + 1} saat={8} haar="tuch" pose="ruft" mund neigung={5} /><Figur x={-27} y={V + 3} saat={5} g={0.850} haar="kurz" pose="faustB" mund /></>}
    </Rahmen>
    {stufe >= 5 && <Rahmen b={b} x={x - 58} k={[-22, -60, 48, 76]} z={ebene(18)}>
      <Fl d={`M-9 ${V}l2 -10h1.400l-1.500 10zM9 ${V}l-2 -10h-1.400l1.500 10z`} f={EISEN.schatten} /><Fl d={`M-11 ${V - 13}h22l-2 4.500h-18z`} f={EISEN.grund} /><Fl d={`M-11 ${V - 13.800}h22v1.200h-22z`} f={EISEN.licht} />
      {[-7, -2, 3].map((q, i) => <g key={q}><Li d={`M${q} ${V - 14}l6 -3`} f={BAMBUS.licht} b={0.800} /><circle cx={q + 3.500} cy={V - 15.800} r="1.700" fill={i % 2 ? P.terra.grund : P.terra.schatten} /></g>)}
      <g transform="scale(1.250)"><Dampf x={-1} y={-9} /><Dampf x={3} y={-21} /></g><Figur x={18} y={V - 1} saat={4} haar="hut" pose="traegt" spiegel />
    </Rahmen>}
  </>
}
/** Zwängen sich seitlich am Jeepney vorbei, unterhalb der Fenster und neben dem Namen */
export function Draengler({ b, x, stufe, spaet }: Lage & { stufe: number; spaet: boolean }) {
  if (stufe < 4) return null
  return <>
    <Rahmen stau="d0" b={b} x={x - 45} dy={9} k={[-26, -44, 58, 58]}><Kraedchen f={P.ocker.grund} saat={4} />{spaet ? <Zzz x={2} y={-34} /> : <g className="st-immer"><Hupen x={19} y={-22} g={0.750} /></g>}</Rahmen>
    {stufe >= 5 && !spaet && <Rahmen stau="d1" b={b} x={x + 58} dy={9} k={[-26, -40, 62, 56]}><Kraedchen f={P.blau.grund} saat={7} /><Figur x={-27} y={1} saat={9} g={0.900} haar="zopf" beine="geht" pose="traegt" /></Rahmen>}
  </>
}

/** Müll, Kisten und Tiere am Straßenrand zwischen den Wagen */
const KRAM: ReactNode[] = [
  <g key="muell"><Fl d="M-8 0q-3 -7 2 -9l1 -3h2.500l1 3q5 2 2.500 9z" f={N.dunkel} /><Fl d="M2 0q-2 -5 1.500 -7l0.800 -2.500h2l0.800 2.500q3.800 2 1.900 7z" f={P.blau.schatten} /><Fl d="M-5.500 -7q1 -1.500 2.500 -1.600q-1.500 1.500 -1.800 4z" f={P.blau.licht} /></g>,
  <g key="kisten"><Fl d="M-9 0v-8h11v8z" f={HOLZ.licht} /><Fl d="M-9 -4.500h11v1h-11zM-9 0v-8h2v8z" f={HOLZ.schatten} /><Fl d="M-6 -8v-6h9v6z" f={P.creme.schatten} /><g transform="translate(5 0) scale(0.800)"><Kanister n={1} /></g></g>,
  <g key="hocker"><Fl d="M-8 0l0.900 -8h6.200l0.900 8h-1.700l-0.600 -5.500h-3.400l-0.600 5.500z" f={P.rot.grund} /><Fl d="M-8.300 -9.300h8.600l-0.500 2h-7.600z" f={P.rot.licht} /><Fl d="M5 0v-6h6v6z" f={P.gruen.grund} /><Li d="M8 -6v-5M8 -11q-3 0 -3 -3" f={EISEN.licht} b={0.800} /></g>,
  <g key="saecke" transform="scale(0.800)"><Saecke n={2} /></g>,
]
export const Kram = ({ b, x, nr }: Lage & { nr: number }) => <Rahmen b={b} x={x} k={[-14, -20, 34, 34]} z={ebene(8)}><g transform={`translate(0 ${V + 1.500})`}>{KRAM[nr % KRAM.length]}</g></Rahmen>

/** Plane zwischen zwei hohen Wagen, Leine mit Wäsche zwischen niedrigen */
export function Leine({ b, von, bis, nr }: { b: ZusatzBild; von: [number, number]; bis: [number, number]; nr: number }) {
  const [x0, y0, x1, y1] = [...von, ...bis]
  const weit = x1 - x0
  const y = (t: number) => y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * 7
  const stueck = (t: number, i: number) => { const [px, py] = [x0 + weit * t, y(t)]; const f = [P.rot.licht, N.weiss, P.ocker.licht, P.petrol.licht, P.blau.licht][(i + nr) % 5]; return (i + nr) % 2 ? <Fl key={t} d={`M${px - 3} ${py}h6l2.200 3l-1.700 1.400l-1 -1v6.500h-5v-6.500l-1 1l-1.700 -1.400z`} f={f} /> : <Fl key={t} d={`M${px - 2.500} ${py}h5l0.700 9h-2.300l-0.900 -6l-0.900 6h-2.300z`} f={f} /> }
  return <svg className="st-bild" style={{ left: x0 * b.s, top: (SPUR_VORN - 90 - b.oben) * b.s, zIndex: ebene(3) }} width={weit * b.s} height={80 * b.s} viewBox={`${x0} -90 ${weit} 80`} aria-hidden="true">
    <Li d={`M${x0} ${y0}${[0.2, 0.4, 0.6, 0.8, 1].map((t) => `L${(x0 + weit * t).toFixed(1)} ${y(t).toFixed(1)}`).join('')}`} f={P.holz.schatten} b={0.700} />{(weit > 55 ? [0.18, 0.4, 0.62, 0.84] : [0.3, 0.68]).map(stueck)}
  </svg>
}

/** Läuft hin und her, auf eigener Ebene: ein Verkäufer, ein Wütender, Kinder beim Fangen. Nur bei erlaubter Bewegung */
function Lauf({ b, von, bis, dauer, dy, start = 0, art, k, children }: { b: ZusatzBild; von: number; bis: number; dauer: number; dy: number; start?: number; art: 'pendel' | 'schimpf'; k: [number, number, number, number]; children: ReactNode }) {
  return <div className={`st-lauf l-${art}`} style={{ left: von * b.s, top: (SPUR_VORN + dy - b.oben) * b.s, zIndex: ebene(dy), '--weg': `${(bis - von) * b.s}px`, '--t': `${dauer}s`, '--ab': `${-start}s` } as CSSProperties}>
    <svg className="st-bild st-leute st-dreht" style={{ left: k[0] * b.s, top: k[1] * b.s }} width={k[2] * b.s} height={k[3] * b.s} viewBox={k.join(' ')} aria-hidden="true">{children}</svg>
  </div>
}
const Geht = (p: FigurProps) => <><g className="st-schritt-a"><Figur {...p} beine="geht" /></g><g className="st-schritt-b"><Figur {...p} beine="steht" /></g></>
/** `x`: Heck des Jeepneys, `ende`: linkes Ende des Staus */
export function Laeufer({ b, x, ende, stufe, spaet }: Lage & { ende: number; stufe: number; spaet: boolean }) {
  if (spaet || stufe < 3) return null
  const weit = x - ende
  return <>
    <Lauf b={b} art="pendel" von={x - 26} bis={x - Math.min(380, weit * 0.700)} dauer={30} start={4} dy={11} k={[-14, -34, 30, 38]}><Geht saat={2} haar="hut" pose="traegt" /><Fl d="M2 -20h11v5h-11z" f={HOLZ.licht} /><Fl d="M2 -16.500h11v1.500h-11z" f={HOLZ.schatten} /><Fl d="M3 -23.500h2.200v3.500h-2.200zM6 -24h2.200v4h-2.200zM9.200 -23.200h2.200v3.200h-2.200z" f={P.blau.licht} /></Lauf>
    {stufe >= 4 && <Lauf b={b} art="schimpf" von={x - 330} bis={x - 20} dauer={17} start={9} dy={9.500} k={[-14, -36, 30, 40]}><g className="st-rennt"><Geht saat={4} haar="kappe" pose="offen" mund neigung={12} /></g><g className="st-tobt"><Wechsel saat={4} haar="kappe" p="faust" q="hoch" mund neigung={6} /></g></Lauf>}
    {stufe >= 4 && [0, 1].map((i) => <Lauf key={i} b={b} art="pendel" von={x - 410} bis={x - 590} dauer={7.500} start={i * 0.550} dy={12} k={[-12, -28, 24, 32]}><Geht saat={i * 4 + 1} g={0.800} haar={i ? 'zopf' : 'kurz'} pose={i ? 'hoch' : 'offen'} mund neigung={10} /></Lauf>)}
    {stufe >= 5 && weit > 1500 && <Lauf b={b} art="pendel" von={x - 1050} bis={x - 1420} dauer={27} start={12} dy={11} k={[-14, -34, 30, 38]}><Geht saat={6} haar="tuch" pose="traegt" /><Fl d="M3 -19h9l-1.500 6h-6z" f={BAMBUS.grund} /><Fl d="M4 -21h7v2h-7z" f={P.ocker.licht} /></Lauf>}
  </>
}

/** Alle rennen zu ihren Fahrzeugen und springen auf */
export const Rennen = ({ b, x, dy, breite, saat }: Lage & { breite: number; saat: number }) => <Rahmen b={b} x={x} dy={dy} k={[-breite / 2 - 30, -44, breite + 60, 60]}>
  {[-1, 1].map((r, i) => <g key={r} className="st-spurt" style={{ '--her': `${r * (22 + (saat % 4) * 5)}px`, animationDelay: `${((saat * 7 + i * 3) % 5) * 0.050}s` } as CSSProperties}><Geht x={r * breite * 0.200} y={V} saat={saat + i * 2} haar={HAARE[(saat + i) % 7]} pose="offen" mund neigung={10} spiegel={r > 0} /></g>)}
</Rahmen>
