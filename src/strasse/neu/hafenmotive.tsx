// Eigene Szenen für Kais und Flussufer: Fähren, Fischereiflotte, Schlepper, Angler, Badestelle.
// Kaikante liegt bei y etwa -9, Wasser darunter. Große Schiffe brauchen `tiefe` an der Station.
import type { ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { BAMBUS, EISEN, Fl, HOLZ, Li, re, reihe, stufen, z, zufall } from '../bauten/teile'
import { Bangka, Boje, Leine, MEER, Schwimmend } from './boote'
import { Carabao } from './dorfleben'
import { Felsblock } from './fels'
import type { Motiv } from './motive'
import { graeser, LAUB, Mensch } from './natur'
import { Basnig, Fischdampfer, Kutter, Schlepper, Zuckerkahn } from './fischerei'
import { Autofaehre, Gangway, Passagierschiff, Schnellfaehre } from './faehren'
import { Doppelpoller, Trosse } from './schiffsteile'
import { NurTag } from './spaet'

const W = stufen(ton(P.creme.licht, 0, 0.6))
const bei = (x: number, y: number, kind: ReactNode, g = 1) => <g transform={`translate(${z(x)} ${y})${g === 1 ? '' : ` scale(${g})`}`}>{kind}</g>
const M = (x: number, y: number, i: number, rest: Partial<Parameters<typeof Mensch>[0]> = {}) => <Mensch x={x} y={y} hemd={[P.rot.licht, P.ocker.licht, P.petrol.licht, P.blau.licht, N.weiss][i % 5]} hose={[P.blau.schatten, P.holz.schatten, P.petrol.schatten][i % 3]} haar={(['hut', 'zopf', 'kurz', 'lang', 'kappe'] as const)[i % 5]} saat={i} {...rest} />
const Kiste = ({ x, y, f }: { x: number; y: number; f: string }) => <g transform={`translate(${x} ${y})`}><Fl d="M-7 -9h14v9h-14z" f={f} /><Fl d="M-7 -9h14v1.8h-14zM-7 -5h14v0.9h-14z" f={N.weiss} o={0.6} /></g>

/** Schnellfähre legt an: Steg zum Achterdeck, Leute mit Gepäck */
export const schnellfaehre: Motiv = (x) => (
  <>
    <Trosse px={x - 158} py={-14} bx={x - 124} by={42} /><Trosse px={x + 164} py={-14} bx={x + 126} by={32} /><Doppelpoller x={x - 158} y={-8} /><Doppelpoller x={x + 164} y={-8} />
    <Gangway x0={x - 126} y0={-10} x1={x - 104} y1={13} />{bei(x, 66, <Schnellfaehre name="ILOILO EXPRESS" />)}
    {M(x - 134, -9, 1, { last: 'tasche', pose: 'geht' })}{M(x - 116, 0, 3, { pose: 'geht', g: 0.76 })}{M(x + 138, -9, 3, { pose: 'winkt' })}{M(x + 186, -9, 0, { last: 'korb' })}{bei(x + 214, 44, <Boje />)}
  </>
)
/** Großes Passagierschiff nach Cebu: füllt am Handy das ganze Bild */
export const passagierschiff: Motiv = (x) => (
  <>
    <Trosse px={x - 216} py={-14} bx={x - 186} by={30} b={2.4} /><Trosse px={x + 212} py={-14} bx={x + 160} by={28} b={2.4} teller /><Doppelpoller x={x - 216} y={-8} /><Doppelpoller x={x + 212} y={-8} />
    <Gangway x0={x - 194} y0={-10} x1={x - 164} y1={14} />{bei(x, 72, <Passagierschiff name="SAN CARLOS STAR" />)}
    {M(x - 204, -9, 1, { last: 'tasche', pose: 'geht' })}{M(x - 180, -1, 4, { pose: 'geht', g: 0.8 })}{M(x + 186, -9, 3, { pose: 'winkt' })}{M(x + 232, -9, 0, { last: 'korb' })}
  </>
)
/** Autofähre mit Bugrampe am Kai */
export const lkwFaehre: Motiv = (x) => (
  <>
    <Trosse px={x - 186} py={-14} bx={x - 152} by={40} /><Trosse px={x + 172} py={-14} bx={x + 126} by={34} /><Doppelpoller x={x - 186} y={-8} /><Doppelpoller x={x + 172} y={-8} />
    {bei(x, 66, <Autofaehre name="STRAIT RUNNER" />)}
    {M(x - 168, -9, 2, { pose: 'winkt' })}{M(x + 190, -9, 4)}{M(x + 206, -9, 1, { last: 'tasche' })}
  </>
)
/** Poller, an dem das Tau des Schiffes liegt */
const Pollerchen = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${z(x)} ${y})`}><Fl d="M-6 0.400h12l-3 1.600h-12z" f="#2c3a3a" o={0.25} /><Fl d="M-3 0v-6.400h6V0z" f={EISEN.grund} /><Fl d="M-3 0v-6.400h1.800V0z" f={EISEN.dunkel} /><Fl d="M-4.800 -6h9.600q0.800 -3.400 -2 -3.800h-5.600q-2.800 0.400 -2 3.800z" f={EISEN.licht} /></g>
/** Drei Kutter nebeneinander, Netze und Kisten am Kai */
export const kutterflotte: Motiv = (x) => (
  <>
    {bei(x - 150, 22, <Kutter f={P.gruen.schatten} art={1} />, 0.84)}{bei(x + 162, 23, <Kutter f={P.ocker.grund} art={2} />, 0.84)}{bei(x + 4, 38, <Kutter f={P.rot.grund} takt={7} />, 1.08)}
    <Leine px={x - 78} py={-13} bx={x - 42} by={27} art="kutter" takt={7} g={1.08} /><Pollerchen x={x - 78} y={-9} />
    {[[-104, 0], [-88, 1], [-96, 2]].map(([d, i]) => <Kiste key={d} x={x + d} y={i === 2 ? -18 : -9} f={[P.blau.licht, P.rot.licht, P.ocker.licht][i]} />)}
    <g transform={`translate(${x + 92} -9)`}><Fl d="M-22 0q2 -12 16 -13q18 -2 28 13z" f={mische(P.petrol.licht, P.gruen.licht, 0.4)} /><Li d="M-18 -4q12 -8 34 -1M-12 -9q12 -5 22 2M-8 0l4 -11M4 0l2 -11M14 0l-2 -9" f={P.petrol.schatten} b={0.7} /><Fl d={reihe(5, (i) => re(-15 + i * 8, -7 - (i % 2) * 3, 3, 3)).join('')} f={P.ocker.licht} /></g>
    {M(x - 66, -9, 0, { last: 'korb', pose: 'geht' })}{M(x + 66, -9, 2, { pose: 'sitzt' })}{M(x + 124, -9, 4, { last: 'korb', pose: 'geht', spiegel: true })}
  </>
)
/** Seefahrtsschule: Schulkutter mit Flaggen über die Toppen, Kadetten rudern, einer lernt Knoten am Kai */
export const schulkutter: Motiv = (x) => (
  <>
    {bei(x + 26, 40, <Kutter f={P.blau.grund} art={1} takt={9}><Li d="M-40 -14L-4 -52L46 -20" f={EISEN.licht} b={0.7} /><Fl d={reihe(4, (i) => `M${z(-35 + i * 9)} ${z(-19 - i * 9)}l7 -5l0.500 7z`).join('')} f={P.rot.licht} /><Fl d={reihe(5, (i) => `M${z(2 + i * 9)} ${z(-48 + i * 5.800)}l7 4l-6 3.500z`).join('')} f={P.ocker.licht} /></Kutter>, 1.14)}
    <Leine px={x - 46} py={-12} bx={x - 20} by={27} art="kutter" takt={9} g={1.14} />
    <NurTag>{bei(x - 128, 34, (
      <Schwimmend art="klein" von={-31} bis={31} f={N.weiss} tiefe={6}>
        <Fl d="M-44 -9q12 4 44 4t44 -4q-6 13 -16 13h-54q-11 0 -18 -13z" f={W.grund} /><Fl d="M-44 -9q12 4 44 4t44 -4l-1.400 3q-12 4 -42.600 4t-42.600 -4z" f={P.rot.grund} />
        {[-24, -4, 16].map((d, i) => <Mensch key={d} x={d} y={-1} g={0.84} hemd={N.weiss} hose={P.blau.schatten} pose="sitzt" haar="kappe" saat={i} />)}<Li d="M-20 -11l-13 17M0 -11l-13 17M20 -11l-13 17" f={HOLZ.licht} b={1.500} />
      </Schwimmend>
    ))}</NurTag>
    {/* Rettungsringe, Knotenübung */}
    <g transform={`translate(${x + 108} -9)`}><Li d="M-16 0v-19M16 0v-19M-18 -17h36" f={HOLZ.schatten} b={1.800} />{[-8, 8].map((d) => <circle key={d} cx={d} cy="-9.500" r="4.400" fill="none" stroke={d < 0 ? P.rot.licht : P.ocker.licht} strokeWidth="2.600" />)}</g>
    <NurTag>{M(x + 72, -9, 4, { hemd: N.weiss })}{M(x + 142, -9, 2, { hemd: N.weiss, pose: 'winkt', spiegel: true })}</NurTag>{M(x - 74, -9, 1, { hemd: N.weiss, pose: 'geht' })}<path d={`M${x + 77} -17q6 6 4 12`} fill="none" stroke={BAMBUS.licht} strokeWidth="1.200" />
    {bei(x + 186, 46, <Boje f={P.gruen.grund} />)}
  </>
)
/** Lastkahn mit Zuckersäcken, Schlepper davor */
export const zuckerkahn: Motiv = (x) => (
  <>
    <Trosse px={x - 196} py={-14} bx={x - 178} by={34} b={1.8} haengt={6} /><Doppelpoller x={x - 196} y={-8} /><Doppelpoller x={x + 166} y={-8} />
    {bei(x - 66, 60, <Zuckerkahn />)}{bei(x + 116, 61, <Schlepper />)}
    {M(x - 128, -9, 1, { last: 'korb', pose: 'geht' })}{M(x + 60, -9, 4)}{M(x + 188, -9, 2, { pose: 'winkt' })}
  </>
)
/** Kinder und Alte angeln vom Kai, kleines Ruderboot */
export const angler = (saat: number): Motiv => (x) => (
  <>
    {[-146, -108, 104, 148].map((d, i) => <g key={d}>{i !== 2 && <><Fl d={`M${x + d - 5} -8v${i % 2 ? -5 : -6.5}h9v${i % 2 ? 5 : 6.5}z`} f={[P.blau.grund, P.rot.grund, P.ocker.grund, P.petrol.grund][i]} /><Fl d={`M${x + d - 5.6} ${i % 2 ? -13.6 : -15}h10.2v1.6h-10.2z`} f={[P.blau.licht, P.rot.licht, P.ocker.licht, P.petrol.licht][i]} /></>}{M(x + d, -8, saat + i + (i > 1 ? 3 : 0), { pose: i === 2 ? 'steht' : 'sitzt', haar: i === 2 ? 'hut' : undefined, g: i % 2 ? 0.78 : 1 })}<Li d={`M${x + d + 6} -20l${22 + (i % 2) * 5} -9`} f={BAMBUS.licht} b={1.2} /><Li d={`M${x + d + 28 + (i % 2) * 5} -29v${46 + i * 3}`} f={N.weiss} b={0.5} /><circle cx={x + d + 28 + (i % 2) * 5} cy={18 + i * 3} r="1.7" fill={P.rot.licht} /></g>)}
    <Fl d={`M${x - 90} -9v-7h8v7z`} f={P.blau.licht} />
    <NurTag>{bei(x - 4, 34, <Schwimmend art="klein" von={-26} bis={26} f={P.petrol.grund} tiefe={5}><Fl d="M-38 -9q10 4 38 4t38 -4q-5 12 -14 12h-48q-9 0 -14 -12z" f={saat % 2 ? P.petrol.grund : P.ocker.grund} /><Fl d="M-38 -9q10 4 38 4t38 -4l-1.4 3q-10 3.4 -36.6 3.4t-36.6 -3.4z" f={N.weiss} />{M(-12, 0, saat + 1, { pose: 'sitzt' })}{M(14, 0, saat + 3, { pose: 'sitzt', spiegel: true })}<Li d="M-4 -12l26 17M4 -12l-28 17" f={HOLZ.licht} b={1.6} /></Schwimmend>)}</NurTag>
    {bei(x + 196, 34, <Boje f={P.gruen.grund} />)}
  </>
)
/** Großer Fischdampfer mit Lampenauslegern */
export const fischdampfer: Motiv = (x) => (
  <>
    <Trosse px={x - 136} py={-14} bx={x - 108} by={34} b={1.8} /><Trosse px={x + 158} py={-14} bx={x + 102} by={22} b={1.8} /><Doppelpoller x={x - 136} y={-8} /><Doppelpoller x={x + 158} y={-8} />
    {bei(x, 61, <Fischdampfer name="LUCKY CATCH" />)}
    {[[-150, 0], [-134, 1], [-142, 2], [130, 1]].map(([d, i]) => <Kiste key={d} x={x + d} y={i === 2 ? -18 : -9} f={[P.ocker.licht, P.blau.licht, P.rot.licht][i]} />)}{M(x - 168, -9, 3)}{M(x + 112, -9, 0, { last: 'korb', pose: 'geht' })}{bei(x + 178, 40, <Bangka f={P.gruen.schatten} leute={1} />, 0.8)}
  </>
)
/** Badestelle am Fluss: Wäsche waschen, Carabao im Wasser, springende Kinder */
export const badestelle: Motiv = (x) => (
  <>
    {bei(x - 26, 40, <><Carabao /><Fl d="M-34 -8q34 -7 68 0q7 6 -4 9.500q-30 4 -60 0q-11 -3.500 -4 -9.500z" f={MEER.grund} /><Fl d="M-42 -9q40 -8 82 0q-40 -3 -82 0z" f={N.weiss} o={0.7} /></>)}
    {[86, 116, 146].map((d, i) => <g key={d}><Felsblock x={x + d} y={9} b={17} h={9} saat={d} moos={0.3} /><NurTag>{M(x + d, 8, i, { pose: 'sitzt' })}</NurTag><Fl d={`M${x + d + 9} 10q7 -5 14 0q-7 4 -14 0z`} f={[N.weiss, P.rot.licht, P.ocker.licht][i]} /></g>)}<Li d={`M${x + 78} -22h92M${x + 80} -2v-22M${x + 168} -2v-22`} f={BAMBUS.schatten} b={1.4} /><NurTag><g className="waesche"><Fl d={re(x + 88, -22, 12, 13) + re(x + 134, -22, 11, 11)} f={P.petrol.licht} /><Fl d={re(x + 106, -22, 10, 15)} f={P.ocker.licht} /><Fl d={re(x + 150, -22, 12, 12)} f={P.rot.licht} /></g></NurTag>
    {bei(x - 128, 2, <><Fl d="M-26 0q3 -11 18 -12h20q12 4 14 12z" f={stufen(N.betonS).licht} /><Fl d="M-26 0q3 -11 18 -12q-8 5 -8 12z" f={N.betonS} /></>)}<NurTag>{M(x - 134, -9, 4, { pose: 'winkt', g: 0.74 })}{M(x - 112, -9, 1, { pose: 'winkt', g: 0.74, spiegel: true })}
    {[x - 96, x - 74].map((q) => <g key={q}><Fl d={`M${q - 4} 24a4 4 0 0 1 8 0z`} f={P.holz.schatten} /><Fl d={`M${q - 11} 24.6h22l-4 1.6h-14z`} f={N.weiss} o={0.8} /></g>)}</NurTag>
    <Fl d={graeser(x - 186, x - 150, 14, 22, 3, 0.5) + graeser(x + 176, x + 214, 14, 22, 6, 0.5)} f={LAUB.schatten} /><Fl d={reihe(10, (i) => re(x + 60 + zufall(i) * 120, 22 + zufall(i * 3) * 8, 7, 0.9)).join('')} f={N.weiss} o={0.5} />
  </>
)
/** Nachtfischer mit weiten Auslegern und Lampenketten, daneben Eisverladung (Estancia) */
export const lampenboot: Motiv = (x) => (
  <>
    <Trosse px={x + 176} py={-13} bx={x + 134} by={2} b={1.6} haengt={8} /><Pollerchen x={x + 176} y={-9} />
    {bei(x + 2, 56, <Basnig name="NIGHT STAR" />)}
    {/* Eisblöcke auf dem Kai */}
    {[[-150, 0], [-133, 0], [-142, 1]].map(([d, r]) => <g key={d} transform={`translate(${x + d} ${-9 - r * 10})`}><Fl d="M-8 -10h16v10h-16z" f={mische(N.glas, N.weiss, 0.45)} /><Fl d="M-8 -10h4v10h-4z" f={N.glas} /><Fl d="M-8 -10h16v2h-16z" f={N.weiss} /></g>)}{M(x - 168, -9, 2, { pose: 'winkt' })}{M(x - 114, -9, 4, { last: 'korb', pose: 'geht' })}{[128, 146].map((d, i) => <Kiste key={d} x={x + d} y={-9} f={[P.ocker.licht, P.rot.licht][i]} />)}
  </>
)
