// Was an Strand, Fluss und Kai vor der Straße liegt: Boote, Netze, Leute im Sand. Eigene Motive je Ort stehen bei den Stationen.
import type { ReactNode } from 'react'
import { N, P } from '../farben'
import { BAMBUS, EISEN, Fl, HOLZ, Li, re, reihe, stufen, z } from '../bauten/teile'
import { Bangka, Frachter, Hafenkran, Kutter } from './boote'
import { Fischgestell, Netzgestell } from './stuecke'
import { graeser, LAUB, Mensch, Palme } from './natur'

const O = stufen(P.ocker.grund)
export type Motiv = (x: number) => ReactNode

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
    <g transform={`translate(${x + 212} -11)`}><Hafenkran /></g>
    <Li d={`M${x - 140} 38Q${x - 146} 12 ${x - 158} -14M${x + 132} 24Q${x + 136} 4 ${x + 106} -14`} f={O.licht} b={1.3} />
    <Mensch x={x + 62} y={-9} hemd={P.ocker.licht} hose={P.blau.schatten} haar="kappe" pose="winkt" saat={0} />
    <g transform={`translate(${x + 4} 66)`}><Frachter /></g>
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
      {v === 1 && <><g transform={`translate(${x + 142} -1)`}><Netzgestell b={50} saat={saat} /></g><g transform={`translate(${x - 96} 3) scale(0.86)`}><Bangka f={f(1)} leute={0} /></g><g transform={`translate(${x + 40} 40)`}><Bangka f={f(3)} leute={2} dach /></g></>}
      {v === 2 && <><Schirm x={x - 128} y={-4} f={P.rot.grund} /><Schirm x={x + 150} y={-5} f={P.blau.grund} /><Mensch x={x - 82} y={-3} g={0.8} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="zopf" pose="winkt" saat={saat} /><g transform={`translate(${x - 6} 36)`}><Bangka f={f(2)} leute={3} dach name="STELLA" /></g></>}
      {v === 3 && <><g transform={`translate(${x - 160} -6)`}><Palme h={78} neig={-24} saat={saat} /><Fl d={graeser(-12, 12, 1, 8, saat, 0.8)} f={LAUB.grund} /></g><g transform={`translate(${x + 118} 0) scale(0.9)`}><Bangka f={f(4)} leute={0} /></g><Mensch x={x - 104} y={-2} g={0.82} hemd={P.blau.licht} hose={P.holz.schatten} saat={saat} pose="geht" /><Mensch x={x - 90} y={-1} g={0.66} hemd={P.rot.licht} hose={P.petrol.schatten} saat={saat + 1} pose="winkt" /><g transform={`translate(${x - 40} 40) scale(0.94)`}><Bangka f={f(0)} leute={1} /></g></>}
      {v === 4 && <><g transform={`translate(${x - 124} -2)`}><Netzgestell b={46} saat={saat} /></g><g transform={`translate(${x + 138} -2)`}><Fischgestell b={44} saat={saat + 1} /></g><g transform={`translate(${x + 10} 30) scale(0.9)`}><Bangka f={f(5)} leute={2} /></g></>}
    </>
  )
}
export const kai = (saat: number): Motiv => (x) => (
  <>
    <Li d={`M${x - 60} 28Q${x - 70} 6 ${x - 88} -12`} f={O.licht} b={1.2} />
    <g transform={`translate(${x - 16} 34)`}><Kutter f={FARBEN[(saat + 1) % 6]} /></g>
    {saat % 2 === 0 && <g transform={`translate(${x + 158} 24) scale(0.8)`}><Kutter f={FARBEN[(saat + 3) % 6]} /></g>}
    <Mensch x={x + 82} y={-9} hemd={P.rot.licht} hose={P.petrol.schatten} haar="kappe" last="korb" pose="geht" saat={saat} />
    <Mensch x={x - 132} y={-9} hemd={P.ocker.licht} hose={P.blau.schatten} pose="winkt" saat={saat + 1} />
  </>
)
/** Fluss: Bambusfloß oder Einbaum ohne Ausleger, Angler am Ufer */
export const fluss = (saat: number): Motiv => (x) => (
  <>
    <g transform={`translate(${x + (saat % 2 ? 40 : -30)} 33)`}>
      {saat % 2 ? (
        <>
          <Fl d="M-36 0h72l2 3.4h-76z" f={BAMBUS.schatten} /><Li d="M-36 -1.4h72M-36 1h73" f={BAMBUS.licht} b={2} /><Fl d={re(-24, -3, 1.8, 6) + re(20, -3, 1.8, 6)} f={HOLZ.schatten} />
          <Mensch x={14} y={-2} hemd={P.rot.licht} hose={P.blau.schatten} haar="hut" saat={saat} /><Li d="M20 -22l10 28" f={BAMBUS.licht} b={1.3} />
          <Fl d="M-20 -2v-7h9v7zM-9 -2v-5h10v5z" f={HOLZ.licht} />
        </>
      ) : (
        <>
          <Fl d="M-34 -5q8 3 34 3t34 -3q-5 9 -13 9h-42q-8 0 -13 -9z" f={HOLZ.grund} /><Fl d="M-34 -5q8 3 34 3t34 -3l-1 2q-8 2.6 -33 2.6t-33 -2.6z" f={HOLZ.kante} />
          <Mensch x={-6} y={3} hemd={P.petrol.licht} hose={P.holz.schatten} haar="hut" pose="sitzt" saat={saat} /><Li d="M0 -10l16 14" f={HOLZ.licht} b={1.4} />
        </>
      )}
    </g>
    <Mensch x={x + 128} y={2} hemd={P.ocker.licht} hose={P.blau.schatten} pose="sitzt" haar="kappe" saat={saat} />
    <Li d={`M${x + 134} -9l26 -10l4 34`} f={EISEN.licht} b={0.6} />
    {[-150, 170].map((d, i) => <Fl key={d} d={graeser(x + d - 22, x + d + 22, 18, 26, saat + i, 0.5) + reihe(5, (k) => { const q = x + d - 14 + k * 7; return `M${z(q)} -4h1.8v7h-1.8z` }).join('')} f={LAUB.schatten} />)}
    {[-150, 170].map((d, i) => <Fl key={d} d={graeser(x + d - 20, x + d + 24, 20, 21, saat + i + 5, 0.4)} f={LAUB.licht} />)}
  </>
)
