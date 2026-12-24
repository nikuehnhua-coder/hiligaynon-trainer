// Was an Strand, Fluss und Kai vor der Straße liegt: Boote, Netze, Leute im Sand. Eigene Motive je Ort stehen bei den Stationen.
import type { ReactNode } from 'react'
import { Strassenbruecke } from './flusslauf'
import { mische, N, P } from '../farben'
import { BAMBUS, EISEN, Fl, HOLZ, LAMPE, Li, re, reihe, stufen, z } from '../bauten/teile'
import { Container } from './wahrzeichen'
import { Bangka, Frachter, Kutter, Schwimmend, Pfahlschaum } from './boote'
import { Fischgestell, Netzgestell } from './stuecke'
import { graeser, Hund, LAUB, Mensch, Palme } from './natur'
import { NurNacht } from './spaet'

const O = stufen(P.ocker.grund)
const FELS = stufen(mische(P.creme.schatten, N.asphalt, 0.45))
/** `von`, `bis`: der Uferabschnitt, der gerade gezeichnet wird. Lange Motive (`weite` an der Station) lassen alles weg, was nicht hineinragt. */
export type Motiv = (x: number, von?: number, bis?: number) => ReactNode

/** Netze zum Trocknen, Kinder im Sand, zwei Bangkas */
export const strandArevalo: Motiv = (x) => (
  <>
    <g transform={`translate(${x - 118} -7)`}>
      <Li d="M-20 0v-17M20 0v-17M0 0v-15" f={HOLZ.grund} b={1.6} />
      <path d="M-21 -16q10 5 21 1q11 5 21 -1q-1 9 -5 12q-8 -3 -16 1q-9 -4 -17 -1z" fill={P.petrol.licht} opacity="0.75" />
      <Li d="M-20 -13q10 5 20 1q10 5 20 -1M-19 -9q10 4 19 1q10 4 18 -1M-15 -15l4 11M-7 -13l1 9M7 -13l-1 10M14 -14l-4 11" f={P.petrol.schatten} b={0.4} />
      <Fl d={reihe(5, (i) => re(-17 + i * 8, -16.4 + (i % 2) * 2, 2.6, 2.6)).join('')} f={P.ocker.licht} />
    </g>
    <Mensch x={x - 72} y={-2} hemd={P.rot.licht} hose={P.blau.schatten} g={0.82} pose="geht" saat={1} />
    <Mensch x={x + 74} y={-4} hemd={P.petrol.licht} hose={P.ocker.schatten} g={0.78} pose="winkt" saat={2} haar="lang" />
    <g transform={`translate(${x - 22} 37)`}><Bangka f={P.rot.grund} leute={2} name="ANGELINE" /></g>
    <g transform={`translate(${x + 146} 25) scale(0.84)`}><Bangka f={P.petrol.grund} streifen={P.rot.licht} leute={0} /></g>
  </>
)
export const kaiFrachter: Motiv = (x) => (
  <>
    {/* Kai: abgestellte Container, Gabelstapler bringt eine Palette */}
    <g transform={`translate(${x + 196} -9)`}><Container x={0} y={0} b={36} f={P.terra.grund} saat={2} h={15.4} /><Container x={38} y={0} b={36} f={P.petrol.grund} saat={5} h={15.4} /></g>
    <g data-fuss="Gabelstapler" transform={`translate(${x + 162} -8)`}>
      <Fl d="M-22 1q18 -3 38 0q-18 3 -38 0z" f="#26361f" o={0.24} /><Li d="M-7 -4v-19h13l3 14" f={HOLZ.schatten} b={1.600} /><Fl d="M-9 -4v-7h10l3 -4h8v11z" f={O.grund} /><Fl d="M-9 -4v-7h3.500v7z" f={O.schatten} /><Fl d="M4 -15h8v1.500h-8z" f={O.licht} />
      <Li d="M14 -1v-22M17 -1v-22" f={HOLZ.schatten} b={1.300} /><Fl d="M17 -5h15v1.600h-15z" f={HOLZ.schatten} /><Fl d="M19 -15h12v10h-12z" f={HOLZ.licht} /><Fl d="M19 -15h3.500v10h-3.500zM19 -10.600h12v1h-12z" f={HOLZ.grund} />
      <circle cx="-4" cy="-3" r="3.600" fill={N.dunkel} /><circle cx="8" cy="-3" r="3.600" fill={N.dunkel} /><circle cx="-4" cy="-3" r="1.500" fill={O.licht} /><circle cx="8" cy="-3" r="1.500" fill={O.licht} />
    </g>
    <Li d={`M${x - 118} 38Q${x - 126} 12 ${x - 140} -14M${x + 154} 24Q${x + 158} 4 ${x + 128} -14`} f={O.licht} b={1.3} />
    <Mensch x={x + 62} y={-9} hemd={P.ocker.licht} hose={P.blau.schatten} haar="kappe" pose="winkt" saat={0} />
    <g transform={`translate(${x + 26} 66)`}><Frachter /></g>
  </>
)
const FARBEN = [P.rot.grund, P.petrol.grund, P.blau.grund, P.gruen.grund, P.terra.grund, P.ocker.grund]
/** Schirm mit Liege */
const Schirm = ({ x, y, f }: { x: number; y: number; f: string }) => {
  const s = stufen(f)
  return (
    <g transform={`translate(${x} ${y})`}>
      <Fl d="M-14 1q14 -3 30 0q-14 3 -30 0z" f="#6d5b35" o={0.25} />
      <Li d="M0 0l2 -25" f={HOLZ.licht} b={1.3} />
      <path d="M-15 -20q4 -10 18 -9.4q12 1.6 14 12.4q-5 -3 -9 -1q-4 -3 -8 -1.2q-4 -3 -8 -0.6q-4 -2 -7 -0.2z" fill={s.grund} />
      <path d="M-15 -20q4 -10 18 -9.4q-7 2 -10 9.6q-4 -2 -8 -0.2zM3 -29.4q6 4 6 11.4q-4 -3 -8 -1.2q0.6 -6 2 -10.2z" fill={N.weiss} />
      <Fl d="M4 -3h17v1.6H4zM17 -3l5 -5l1.2 1l-4.6 5z" f={HOLZ.licht} />
    </g>
  )
}
/** Strandmotive im Wechsel, damit kein Strand dem anderen gleicht */
export const strand = (saat: number): Motiv => (x) => {
  const f = (i: number) => FARBEN[(saat + i) % 6]
  const v = saat % 5
  return (
    <>
      {v === 0 && <><g transform={`translate(${x - 130} -2)`}><Fischgestell b={50} saat={saat} /></g><Mensch x={x + 92} y={-4} hemd={P.rot.licht} hose={P.blau.schatten} g={0.84} haar="hut" last="korb" pose="geht" saat={saat} /><g transform={`translate(${x + 24} 34)`}><Bangka f={f(0)} leute={1} /></g></>}
      {v === 1 && <><g transform={`translate(${x + 142} -1)`}><Netzgestell b={50} saat={saat} /></g><g transform={`translate(${x - 96} -7) scale(0.86)`}><Bangka f={f(1)} leute={0} trocken /></g><g transform={`translate(${x + 40} 40)`}><Bangka f={f(3)} leute={2} dach /></g></>}
      {v === 2 && <><Schirm x={x - 128} y={-4} f={P.rot.grund} /><Schirm x={x + 150} y={-5} f={P.blau.grund} /><Mensch x={x - 82} y={-3} g={0.8} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="zopf" pose="winkt" saat={saat} /><g transform={`translate(${x - 6} 36)`}><Bangka f={f(2)} leute={3} dach name="STELLA" /></g></>}
      {v === 3 && <><g transform={`translate(${x - 160} -6)`}><Palme h={78} neig={-24} saat={saat} /><Fl d={graeser(-12, 12, 1, 8, saat, 0.8)} f={LAUB.grund} /></g><g transform={`translate(${x + 118} -8) scale(0.9)`}><Bangka f={f(4)} leute={0} trocken /></g><Mensch x={x - 104} y={-2} g={0.82} hemd={P.blau.licht} hose={P.holz.schatten} saat={saat} pose="geht" /><Mensch x={x - 90} y={-1} g={0.66} hemd={P.rot.licht} hose={P.petrol.schatten} saat={saat + 1} pose="winkt" /><g transform={`translate(${x - 40} 40) scale(0.94)`}><Bangka f={f(0)} leute={1} /></g></>}
      {v === 4 && <><g transform={`translate(${x - 124} -2)`}><Netzgestell b={46} saat={saat} /></g><g transform={`translate(${x + 138} -2)`}><Fischgestell b={44} saat={saat + 1} /></g><g transform={`translate(${x + 10} 30) scale(0.9)`}><Bangka f={f(5)} leute={2} /></g></>}
    </>
  )
}
export const kai = (saat: number): Motiv => (x) => (
  <>
    <Li d={`M${x - 60} 28Q${x - 70} 6 ${x - 88} -12`} f={O.licht} b={1.2} />
    <g transform={`translate(${x - 16} 34)`}><Kutter f={FARBEN[(saat + 1) % 6]} art={saat} /></g>
    {saat % 2 === 0 && <g transform={`translate(${x + 158} 24) scale(0.8)`}><Kutter f={FARBEN[(saat + 3) % 6]} art={saat + 1} /></g>}
    <Mensch x={x + 82} y={-9} hemd={P.rot.licht} hose={P.petrol.schatten} haar="kappe" last="korb" pose="geht" saat={saat} />
    <Mensch x={x - 132} y={-9} hemd={P.ocker.licht} hose={P.blau.schatten} pose="winkt" saat={saat + 1} />
  </>
)
/** Angler auf einem Stein direkt an der Wasserkante; die Schnur endet mit Schwimmer im Wasser */
const Angler = ({ x, saat, spiegel, steg }: { x: number; saat: number; spiegel?: boolean; steg?: boolean }) => (
  <g transform={`translate(${x} 14) scale(${spiegel ? -1 : 1} 1)`}>
    {steg ? <><Fl d="M-22 -2h40l6 5h-52z" f={HOLZ.licht} /><Fl d={reihe(6, (k) => `M${-22 + k * 7} -2h0.800l-1.500 5h-0.800z`).join('') + 'M-28 3h52v2h-52z'} f={HOLZ.schatten} /><Fl d="M-22 5h2.500v8h-2.500zM15 5h2.500v8h-2.500z" f={HOLZ.tief} /><Pfahlschaum an={[[-20.800, 12.500], [16.200, 12.500]]} b={2.400} /></> : <><Fl d="M-14 5l2 -7l8 -4h11l8 5l2 6z" f={FELS.schatten} /><Fl d="M-12 -2l8 -4h11l8 5l-7 1.500h-14z" f={FELS.licht} /><Fl d="M-4 -0.500h12l1 5.500h-11z" f={FELS.grund} /><Fl d="M-19 5q18 -3 39 0q-19 3 -39 0z" f={N.weiss} /></>}
    <Mensch x={0} y={steg ? 1 : -2} hemd={FARBEN[(saat + 2) % 6]} hose={P.blau.schatten} pose="sitzt" haar={saat % 2 ? 'hut' : 'kappe'} saat={saat} />
    <Li d="M5 -13L35 -28" f={BAMBUS.licht} b={0.9} /><Li d="M35 -28q3 20 4 43" f={N.weiss} b={0.35} /><circle cx="39" cy="15" r="1.5" fill={P.rot.licht} /><Li d="M34 16.500q5 -1.600 10 0" f={N.weiss} b={0.6} />
    <g transform={`translate(${steg ? -14 : -21} ${steg ? 1 : 0})`}><Fl d="M-4 0l-0.800 -6h9l-0.800 6z" f={P.blau.licht} /><Fl d="M-5.200 -6.800h9.800v1.200h-9.800z" f={N.weiss} /></g>
  </g>
)
const floss = (saat: number) => (
  <Schwimmend art="klein" von={-37} bis={38} f={BAMBUS.schatten} tiefe={5}>
    <Fl d="M-36 0h72l2 3.4h-76z" f={BAMBUS.schatten} /><Li d="M-36 -1.4h72M-36 1h73" f={BAMBUS.licht} b={2} /><Fl d={re(-24, -3, 1.8, 6) + re(20, -3, 1.8, 6)} f={HOLZ.schatten} />
    <Mensch x={14} y={-2} hemd={P.rot.licht} hose={P.blau.schatten} haar="hut" saat={saat} /><Li d="M20 -22l10 28" f={BAMBUS.licht} b={1.3} />
    <Fl d="M-20 -2v-7h9v7zM-9 -2v-5h10v5z" f={HOLZ.licht} />
  </Schwimmend>
)
const einbaum = (saat: number, f: string, ladung: boolean) => {
  const s = stufen(f)
  return (
    <Schwimmend art="klein" von={-28} bis={28} f={f} tiefe={6}>
      <Fl d="M-38 -6q9 3.500 38 3.500t38 -3.500q-5 10 -14 10h-48q-9 0 -14 -10z" f={s.grund} /><Fl d="M-38 -6q9 3.500 38 3.500t38 -3.500l-1.200 2.300q-9 3 -36.800 3t-36.800 -3z" f={s.kante} /><Fl d="M-34 -1q10 5 34 5h-24q-7 0 -10 -5z" f={s.schatten} />
      <Mensch x={-16} y={3} hemd={P.petrol.licht} hose={P.holz.schatten} haar="hut" pose="sitzt" saat={saat} /><Li d="M-10 -10l12 15" f={HOLZ.licht} b={1.4} />
      {ladung && <><Fl d={reihe(7, (i) => `M${2 + (i % 4) * 5.4 + (i > 3 ? 2.7 : 0)} ${-4 - (i > 3 ? 4 : 0)}a2.800 2.800 0 1 0 5.600 0a2.800 2.800 0 1 0 -5.600 0z`).join('')} f={P.gruen.grund} /><Fl d={reihe(7, (i) => `M${4 + (i % 4) * 5.4 + (i > 3 ? 2.7 : 0)} ${-5 - (i > 3 ? 4 : 0)}a1.200 1.200 0 1 0 2.400 0a1.200 1.200 0 1 0 -2.400 0z`).join('')} f={P.gruen.licht} /></>}
    </Schwimmend>
  )
}
const schilfstand = (x: number, saat: number) => <><Fl d={graeser(x - 22, x + 22, 18, 26, saat, 0.5) + reihe(5, (k) => { const q = x - 14 + k * 7; return `M${z(q)} -4h1.8v7h-1.8z` }).join('')} f={LAUB.schatten} /><Fl d={graeser(x - 20, x + 24, 20, 21, saat + 5, 0.4)} f={LAUB.licht} /></>
/** Fluss in Mandurriao (Promenade): Ausflugsboot mit Sonnendach, Angler auf dem Steg */
export const flussStadt: Motiv = (x) => (
  <>
    <g transform={`translate(${x - 24} 36)`}><Schwimmend art="kutter" von={-44} bis={42} f={P.petrol.grund} tiefe={7}>
      <Fl d="M-52 -8h100l8 -3q-5 16 -14 16h-84q-8 0 -10 -13z" f={N.weiss} /><Fl d="M-51 -3h103l-3 5h-98z" f={P.petrol.grund} /><Fl d="M-52 -8h12q0 8 8 13h-10q-8 0 -10 -13z" f={N.betonS} />
      {[-34, -18, -2, 14].map((d, k) => <Mensch key={d} x={d} y={-3} hemd={FARBEN[(k + 1) % 6]} hose={P.blau.schatten} pose="sitzt" haar={(['lang', 'hut', 'kurz', 'zopf'] as const)[k]} saat={k} spiegel={k % 2 === 1} />)}<Mensch x={33} y={-3} hemd={N.weiss} hose={P.blau.schatten} haar="kappe" saat={7} />
      <Fl d="M-52 -8h100v1.800h-100z" f={P.petrol.schatten} /><Fl d="M-46 -34h1.600v26h-1.600zM-12 -34h1.600v26h-1.600zM22 -34h1.600v26h-1.600z" f={EISEN.licht} /><Fl d="M-54 -34q46 -7 88 0v3q-5 3 -9.800 0q-5 3 -9.800 0q-5 3 -9.800 0q-5 3 -9.800 0q-5 3 -9.800 0q-5 3 -9.800 0q-5 3 -9.800 0q-5 3 -9.800 0q-5 3 -9.400 0z" f={P.rot.grund} /><Fl d="M-54 -34q46 -7 88 0v1q-46 -5 -88 0z" f={P.rot.licht} />
      <NurNacht>{[-42, -26, -8, 8, 26].map((d) => <circle key={d} cx={d} cy="-28.500" r="1.700" fill={LAMPE} />)}<circle cx="47" cy="-14" r="1.600" fill={LAMPE} /></NurNacht>
    </Schwimmend></g>
    <Angler x={x + 158} saat={4} steg />
    {schilfstand(x - 176, 6)}
  </>
)
/** Fluss auf dem Schulweg nach Mandurriao: Einbaum mit Kokosnüssen */
export const flussSchule: Motiv = (x) => <><g transform={`translate(${x + 34} 36)`}>{einbaum(3, P.rot.grund, true)}</g><Angler x={x - 128} saat={3} spiegel />{schilfstand(x + 172, 3)}</>
/** Fluss: Bambusfloß (Bago) oder Einbaum (Dao), Angler am Wasser */
export const fluss = (saat: number): Motiv => (x) => (
  <>
    <g transform={`translate(${x + (saat % 2 ? 40 : -30)} 33)`}>{saat % 2 ? floss(saat) : einbaum(saat, P.holz.grund, false)}</g>
    <Angler x={x + 142} saat={saat} />
    {schilfstand(x - 150, saat)}{schilfstand(x + 206, saat + 1)}
  </>
)
/** Bago: Der Fluss kommt unter der Straße hervor, Bambusfloß treibt vorbei, Angler am Ufer */
export const flussBruecke = (l: number, r: number, saat: number): Motiv => (x) => (
  <>
    <Strassenbruecke l={x + l} r={x + r} saat={saat} />
    <g transform={`translate(${x + (saat % 2 ? 24 : -12)} 34)`}>{saat % 2 ? floss(saat) : einbaum(saat, P.holz.grund, true)}</g>
    <Angler x={x + r + 62} saat={saat} />
    {schilfstand(x + l - 92, saat)}{schilfstand(x + r + 118, saat + 1)}
  </>
)

/* ---------------- Nacht am Strand ---------------- */

/** Fischerboot mit Drucklampe am Ausleger: helle Laterne, Schein auf dem Wasser */
const Laternenboot = ({ f, leute = 1 }: { f: string; leute?: number }) => (
  <Bangka f={f} leute={leute}><Li d="M34 -8v-22M34 -29l9 -3" f={BAMBUS.schatten} b={1.4} /><Li d="M43 -32v4" f={EISEN.schatten} b={0.8} /><Fl d="M40 -28h6v6.500h-6z" f={LAMPE} /><Fl d="M39 -29h8v1.500h-8zM39.500 -21.500h7v1.400h-7z" f={EISEN.schatten} /></Bangka>
)
/** Brennendes Feuer auf gekreuzten Scheiten: Die Flammen leuchten auch nachts */
export const Feuer = () => <><Fl d="M-9 2l16 -4l1 2l-15 4zM-7 -2l16 4l-1 2l-16 -4z" f={HOLZ.schatten} /><Fl d="M-6 0q-3 -7 1 -11q1 3 2 3q-1 -6 4 -10q0 5 3 7q1 -2 1 -4q4 5 1 15z" f={P.terra.licht} /><Fl d="M-3 0q-2 -5 1 -7q1 -4 3 -6q0 4 2 6q3 3 0 7z" f={LAMPE} /></>
const Lagerfeuer = ({ saat }: { saat: number }) => (
  <g>
    <Feuer />
    {[[-30, false], [-18, false], [22, true], [35, true]].map(([x, s], i) => <Mensch key={i} x={x as number} y={3 + (i % 2)} hemd={FARBEN[(saat + i * 2) % 6]} hose={P.blau.schatten} pose="sitzt" haar={(['lang', 'kurz', 'kappe', 'zopf'] as const)[(i + saat) % 4]} saat={saat + i} spiegel={s as boolean} />)}
    <g transform="translate(24 -8) rotate(-24)"><Fl d="M-5 0q0 -4 4 -3.500q2 0.500 3.500 -0.500q4 0 4 4t-4 4q-1.500 -1 -3.500 -0.500q-4 0.500 -4 -3.500z" f={HOLZ.licht} /><Fl d="M-15 -0.800h12v1.600h-12z" f={HOLZ.schatten} /><circle cx="1" cy="0" r="1.200" fill={HOLZ.dunkel} /></g>
  </g>
)
const Lichterkette = ({ b, h = 26 }: { b: number; h?: number }) => <g><Li d={`M${-b / 2} 2v${-h}M${b / 2} 2v${-h}`} f={BAMBUS.schatten} b={1.8} /><Li d={`M${-b / 2} ${1 - h}Q0 ${10 - h} ${b / 2} ${1 - h}`} f={EISEN.schatten} b={0.6} />{reihe(7, (i) => { const t = (i + 0.5) / 7; return <circle key={i} cx={z((t - 0.5) * b)} cy={z(1 - h + 18 * t * (1 - t) + 2)} r="1.500" fill={LAMPE} /> })}</g>
const Liegehund = ({ f }: { f: string }) => <Hund liegt f={f} />
/** Nachts am Strand: Fischer mit Lampen, Lagerfeuer, kleiner Grilltisch, schlafende Hunde. Niemand badet. */
export const strandNacht = (saat: number): Motiv => (x) => {
  const v = saat % 4
  const f = (i: number) => FARBEN[(saat + i) % 6]
  const an = (dx: number, y: number, kind: ReactNode, g = 1) => <g transform={`translate(${x + dx} ${y}) scale(${g})`}>{kind}</g>
  return (
    <>
      {v === 0 && <>{an(128, -3, <Lagerfeuer saat={saat} />)}{an(-110, -10, <Bangka f={f(1)} leute={0} trocken />, 0.82)}{an(-52, -2, <Liegehund f={P.ocker.grund} />)}{an(8, 40, <Laternenboot f={f(0)} />)}{an(212, 30, <Laternenboot f={f(3)} />, 0.72)}</>}
      {v === 1 && <>{an(-122, -4, <Netzgestell b={50} saat={saat} />)}{an(150, 0, <Lichterkette b={78} h={23} />)}{an(150, 1, <><Fl d="M-17 -9h34v2h-34zM-14 -7h2v8h-2zM12 -7h2v8h-2z" f={HOLZ.schatten} /><Fl d="M-29 1l1 -7h8l1 7zM20 1l1 -7h8l1 7z" f={P.rot.schatten} /><Fl d="M-29 -8h10v2.200h-10zM20 -8h10v2.200h-10z" f={P.rot.licht} /><Fl d="M-13 -10.500q4 -2.600 8 0l-1 1.500h-6zM4 -10.500q4 -2.600 8 0l-1 1.500h-6z" f={N.weiss} /><Fl d="M-1.500 -14h3v5h-3z" f={P.petrol.licht} /><Mensch x={-24} hemd={f(2)} hose={P.blau.schatten} pose="sitzt" saat={saat} /><Mensch x={25} hemd={f(4)} hose={P.holz.schatten} pose="sitzt" haar="lang" saat={saat + 1} spiegel /></>)}{an(-40, 38, <Laternenboot f={f(1)} leute={2} />)}{an(74, 52, <Laternenboot f={f(5)} />, 0.8)}</>}
      {v === 2 && <>{an(-134, -3, <Lagerfeuer saat={saat + 1} />)}{an(112, -10, <Bangka f={f(4)} leute={0} trocken />, 0.86)}{an(176, -3, <Liegehund f={P.creme.schatten} />)}{an(26, 34, <Laternenboot f={f(2)} />)}{an(-206, 44, <Laternenboot f={f(0)} />, 0.78)}</>}
      {v === 3 && <>{an(118, -4, <><Mensch x={-5} hemd={f(1)} hose={P.blau.schatten} pose="sitzt" saat={saat} /><Mensch x={6} hemd={f(3)} hose={P.petrol.schatten} pose="sitzt" haar="lang" saat={saat + 1} /></>)}{an(-126, -10, <Bangka f={f(0)} leute={0} trocken />, 0.8)}{an(-82, 1, <Liegehund f={P.holz.grund} />)}{an(-24, 42, <Laternenboot f={f(3)} />, 0.94)}{an(64, 28, <Laternenboot f={f(5)} />, 0.62)}{an(186, 46, <Laternenboot f={f(2)} />, 0.9)}</>}
    </>
  )
}
