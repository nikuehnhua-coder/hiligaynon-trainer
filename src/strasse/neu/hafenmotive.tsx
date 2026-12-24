// Eigene Szenen für Kais und Flussufer: Fähren, Fischereiflotte, Schlepper, Angler, Badestelle.
// Kaikante liegt bei y etwa -9, Wasser darunter. Große Schiffe brauchen `tiefe` an der Station.
import type { ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { BAMBUS, EISEN, Fl, HOLZ, INNEN_W, LAMPE, Li, re, reihe, stufen, z, zufall } from '../bauten/teile'
import { Lkw } from './bauteile-wz'
import { Bangka, Boje, Kutter, Leine, MEER, Schwimmend } from './boote'
import { Carabao } from './dorfleben'
import { Felsblock } from './fels'
import type { Motiv } from './motive'
import { graeser, LAUB, Mensch } from './natur'
import { NurNacht, NurTag } from './spaet'

const W = stufen(ton(P.creme.licht, 0, 0.6))
const bei = (x: number, y: number, kind: ReactNode, g = 1) => <g transform={`translate(${z(x)} ${y})${g === 1 ? '' : ` scale(${g})`}`}>{kind}</g>
const M = (x: number, y: number, i: number, rest: Partial<Parameters<typeof Mensch>[0]> = {}) => <Mensch x={x} y={y} hemd={[P.rot.licht, P.ocker.licht, P.petrol.licht, P.blau.licht, N.weiss][i % 5]} hose={[P.blau.schatten, P.holz.schatten, P.petrol.schatten][i % 3]} haar={(['hut', 'zopf', 'kurz', 'lang', 'kappe'] as const)[i % 5]} saat={i} {...rest} />
const Kiste = ({ x, y, f }: { x: number; y: number; f: string }) => <g transform={`translate(${x} ${y})`}><Fl d="M-7 -9h14v9h-14z" f={f} /><Fl d="M-7 -9h14v1.8h-14zM-7 -5h14v0.9h-14z" f={N.weiss} o={0.6} /></g>
const Tau = ({ d }: { d: string }) => <Li d={d} f={BAMBUS.licht} b={1.3} />

/** Passagierfähre mit Autodeck; y = Wasserlinie */
export function Faehre({ name, f = P.blau.grund }: { name: string; f?: string }) {
  const s = stufen(f)
  return (
    <Schwimmend art="gross" takt={3} von={-104} bis={96} f={f} tiefe={12}>
      <Fl d={re(-66, -96, 14, 22)} f={s.grund} /><Fl d={re(-66, -96, 4.4, 22)} f={s.schatten} /><Fl d={re(-66, -90, 14, 5)} f={P.ocker.licht} /><Fl d={re(-68, -98, 18, 3)} f={EISEN.grund} />
      <Li d="M58 -78v-22M50 -92h16" f={EISEN.licht} b={1.4} /><circle cx="58" cy="-101" r="1.8" fill={P.rot.licht} />
      <Fl d="M-92 -60h142l8 14H-92z" f={W.grund} /><Fl d="M36 -80h32l7 20H36z" f={W.licht} /><Fl d="M36 -80h7v20h-7z" f={W.schatten} /><Fl d="M46 -76h22l3 8H46z" f={mische(N.glasS, P.petrol.grund, 0.4)} /><Fl d="M34 -82h36v3h-36z" f={s.grund} />
      <Fl d={re(-90, -76, 118, 3)} f={s.licht} /><Li d={reihe(8, (i) => `M${-88 + i * 16.4} -74v14`).join('')} f={EISEN.licht} b={1.2} /><Fl d={reihe(16, (i) => `M${-86 + i * 7} -61v-6a2 2.6 0 0 1 4 0v6z`).join('')} f={P.holz.schatten} /><Fl d={reihe(16, (i) => re(-86.6 + i * 7, -61, 5.2, 4)).join('')} f={[P.rot.licht, P.ocker.licht, P.petrol.licht][0]} /><Fl d={reihe(5, (i) => re(-79.6 + i * 21, -61, 5.2, 4)).join('')} f={P.ocker.licht} />
      <Li d="M-92 -65h122" f={W.kante} b={1.1} />
      <Fl d="M-104 -46h178l10 18h-188z" f={W.grund} /><Fl d="M-104 -46h178l1 2.4h-179z" f={W.kante} /><Fl d={reihe(12, (i) => re(-92 + i * 13.4, -41, 9, 7.4)).join('')} f={mische(N.glasS, P.petrol.grund, 0.45)} /><Fl d={reihe(12, (i) => `M${-92 + i * 13.4} -36l5 -5h2.6l-7.6 7z`).join('')} f={N.glas} o={0.6} />
      <Fl d="M-108 -28h196q12 -2 22 -11q-3 22 -20 41H-98q-9 -8 -10 -30z" f={s.grund} /><Fl d="M-108 -28h14q0 18 8 30h-12q-9 -8 -10 -30z" f={s.schatten} /><Fl d="M88 -28q12 -2 22 -11q-3 22 -20 41h-10q9 -13 8 -30z" f={s.licht} /><Fl d="M-108 -28h196q12 -2 22 -11l-0.8 4q-9 9 -21 11h-196z" f={W.kante} />
      <Fl d="M-104 -9H100q-2.4 4 -5 7H-101q-2 -3 -3 -7z" f={P.rot.schatten} /><text x="-8" y="-13.4" fontSize="9" fontWeight="800" fill={N.weiss} textAnchor="middle" letterSpacing="1.4">{name}</text>
      {[-70, 64].map((x) => <g key={x}><circle cx={x} cy="-17" r="4" fill="none" stroke={P.ocker.licht} strokeWidth="2" /></g>)}<Fl d={re(-34, -54, 18, 5)} f={P.terra.grund} /><Fl d={re(4, -54, 18, 5)} f={P.terra.grund} />
      <NurNacht><Fl d={reihe(12, (i) => (i % 5 === 3 ? '' : re(-92 + i * 13.4, -41, 9, 7.4))).join('') + 'M46 -76h22l3 8H46z'} f={INNEN_W} /><Fl d={reihe(4, (i) => re(-78 + i * 30, -73, 4, 1.8)).join('')} f={LAMPE} /><circle cx="58" cy="-101" r="2" fill={LAMPE} /></NurNacht>
    </Schwimmend>
  )
}
/** Fähre legt an, Autos und Leute warten */
export const faehrhafen = (name: string, f?: string): Motiv => (x) => <><Leine px={x - 140} py={-14} bx={x - 108} by={40} art="gross" takt={3} /><Leine px={x + 146} py={-14} bx={x + 96} by={34} art="gross" takt={3} />{bei(x - 6, 66, <Faehre name={name} f={f} />)}{M(x - 150, -9, 1, { last: 'tasche' })}{M(x + 138, -9, 3, { pose: 'winkt' })}{M(x + 158, -9, 0, { last: 'korb' })}{bei(x + 214, 44, <Boje />)}</>

/** Offenes Landungsschiff mit Lastwagen, Rampe am Kai */
/** Poller, an dem das Tau des Schiffes liegt */
const Pollerchen = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${z(x)} ${y})`}><Fl d="M-6 0.400h12l-3 1.600h-12z" f="#2c3a3a" o={0.25} /><Fl d="M-3 0v-6.400h6V0z" f={EISEN.grund} /><Fl d="M-3 0v-6.400h1.800V0z" f={EISEN.dunkel} /><Fl d="M-4.800 -6h9.600q0.800 -3.400 -2 -3.800h-5.600q-2.800 0.400 -2 3.800z" f={EISEN.licht} /></g>
export const lkwFaehre: Motiv = (x) => {
  const s = stufen(P.gruen.schatten)
  return (
    <>
      <Leine px={x + 150} py={-13} bx={x + 112} by={40} art="gross" takt={5} /><Pollerchen x={x + 150} y={-9} />
      {bei(x - 8, 66, (
        <Schwimmend art="gross" takt={5} von={-99} bis={104} f={P.gruen.schatten} tiefe={12}>
          <Fl d={re(72, -82, 34, 52)} f={W.grund} /><Fl d={re(72, -82, 9, 52)} f={W.schatten} /><Fl d={re(84, -76, 20, 9)} f={mische(N.glasS, P.petrol.grund, 0.4)} /><Fl d={re(84, -58, 8, 7) + re(95, -58, 8, 7)} f={mische(N.glasS, P.petrol.grund, 0.4)} /><Fl d={re(69, -85, 40, 4)} f={s.licht} /><Li d="M90 -85v-24M82 -101h16" f={EISEN.licht} b={1.4} /><Fl d={re(74, -98, 9, 14)} f={P.rot.grund} />
          <Li d="M-116 -30L-160 -64" f={EISEN.grund} b={6} /><Li d="M-116 -33L-160 -67" f={P.ocker.licht} b={1.6} /><Li d="M-100 -62L-150 -60M-100 -62v34" f={EISEN.licht} b={1.4} />
          {bei(-72, -28, <Lkw f={P.rot.grund} ladung="kisten" saat={3} />, 0.86)}{bei(8, -28, <Lkw f={P.ocker.grund} ladung="plane" saat={5} />, 0.86)}
          <Fl d="M-118 -31H112q8 0 14 -5q-2 22 -14 38H-104q-11 -12 -14 -33z" f={s.grund} /><Fl d="M-118 -31h16q2 20 12 33h-14q-11 -12 -14 -33z" f={s.schatten} /><Fl d="M112 -31q8 0 14 -5q-2 22 -14 38h-10q10 -14 10 -33z" f={s.licht} /><Fl d="M-118 -31H112q8 0 14 -5l-0.6 4q-6 5 -13 5H-117z" f={P.ocker.licht} /><Fl d="M-112 -9H116q-2 4 -4 7H-106q-4 -3 -6 -7z" f={P.rot.schatten} /><text x="0" y="-13.6" fontSize="8.6" fontWeight="800" fill={N.weiss} textAnchor="middle" letterSpacing="1.6">STRAIT RUNNER</text>
          <NurNacht><Fl d={re(84, -76, 20, 9) + re(84, -58, 8, 7) + re(95, -58, 8, 7)} f={INNEN_W} /><circle cx="90" cy="-110" r="2" fill={LAMPE} /><circle cx="-116" cy="-36" r="1.800" fill={LAMPE} /></NurNacht>
        </Schwimmend>
      ))}
      {M(x - 176, -9, 2, { pose: 'winkt' })}{M(x + 172, -9, 4)}
    </>
  )
}
/** Drei Kutter nebeneinander, Netze und Kisten am Kai */
export const kutterflotte: Motiv = (x) => (
  <>
    {bei(x - 150, 22, <Kutter f={P.gruen.schatten} art={1} />, 0.84)}{bei(x + 162, 23, <Kutter f={P.ocker.grund} art={2} />, 0.84)}{bei(x + 4, 38, <Kutter f={P.rot.grund} takt={7} />, 1.08)}
    <Leine px={x - 78} py={-13} bx={x - 42} by={27} art="kutter" takt={7} g={1.08} />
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
    {bei(x - 128, 34, (
      <Schwimmend art="klein" von={-31} bis={31} f={N.weiss} tiefe={6}>
        <Fl d="M-44 -9q12 4 44 4t44 -4q-6 13 -16 13h-54q-11 0 -18 -13z" f={W.grund} /><Fl d="M-44 -9q12 4 44 4t44 -4l-1.400 3q-12 4 -42.600 4t-42.600 -4z" f={P.rot.grund} />
        {[-24, -4, 16].map((d, i) => <Mensch key={d} x={d} y={-1} g={0.84} hemd={N.weiss} hose={P.blau.schatten} pose="sitzt" haar="kappe" saat={i} />)}<Li d="M-20 -11l-13 17M0 -11l-13 17M20 -11l-13 17" f={HOLZ.licht} b={1.500} />
      </Schwimmend>
    ))}
    {/* Rettungsringe, Knotenübung */}
    <g transform={`translate(${x + 108} -9)`}><Li d="M-16 0v-19M16 0v-19M-18 -17h36" f={HOLZ.schatten} b={1.800} />{[-8, 8].map((d) => <circle key={d} cx={d} cy="-9.500" r="4.400" fill="none" stroke={d < 0 ? P.rot.licht : P.ocker.licht} strokeWidth="2.600" />)}</g>
    {M(x + 72, -9, 4, { hemd: N.weiss })}{M(x + 142, -9, 2, { hemd: N.weiss, pose: 'winkt', spiegel: true })}{M(x - 74, -9, 1, { hemd: N.weiss, pose: 'geht' })}<path d={`M${x + 77} -17q6 6 4 12`} fill="none" stroke={BAMBUS.licht} strokeWidth="1.200" />
    {bei(x + 186, 46, <Boje f={P.gruen.grund} />)}
  </>
)
/** Lastkahn mit Zuckersäcken, Schlepper davor */
export const zuckerkahn: Motiv = (x) => (
  <>
    {bei(x - 60, 58, (
      <Schwimmend art="mittel" takt={11} von={-94} bis={74} f={P.holz.grund} tiefe={9}>
        {reihe(3, (r) => <g key={r}>{reihe(11 - r * 2, (i) => <g key={i} transform={`translate(${-74 + r * 13 + i * 13} ${-16 - r * 8})`}><Fl d="M-6 0q-2 -5 0 -8h12q2 3 0 8z" f={W.grund} /><Fl d="M-6 0q-2 -5 0 -8h3q-1 4 0 8z" f={W.schatten} /><Fl d="M-1.6 -6h4v3h-4z" f={P.rot.licht} /></g>)}</g>)}
        <Fl d="M-100 -16h178l-7 18H-92z" f={P.holz.grund} /><Fl d="M-100 -16h178l-1 3H-99z" f={P.holz.licht} /><Fl d="M-100 -16h13l5 18h-10z" f={P.holz.schatten} /><Fl d={reihe(6, (i) => `M${-76 + i * 27} -11a3.6 3.6 0 1 0 0.1 0z`).join('')} f={EISEN.schatten} />
        <Mensch x={-88} y={-15} hemd={P.rot.licht} hose={P.blau.schatten} haar="hut" saat={3} />
        <Li d="M72 -16v-13" f={EISEN.schatten} b={1.200} /><circle cx="72" cy="-30" r="1.800" fill={LAMPE} />
      </Schwimmend>
    ))}
    {bei(x + 108, 58, (
      <Schwimmend art="mittel" takt={12} von={-44} bis={46} f={P.petrol.grund} tiefe={8}>
        {/* Schlepptau zum Kahn */}
        <Tau d="M-92 -13q20 9 44 0" />
        <Fl d={re(-14, -54, 12, 20)} f={P.rot.grund} /><Fl d={re(-14, -48, 12, 5)} f={W.kante} /><Fl d={re(-16, -56, 16, 3)} f={EISEN.grund} /><Fl d={re(4, -50, 26, 20)} f={W.grund} /><Fl d={re(4, -50, 7, 20)} f={W.schatten} /><NurTag><Fl d={re(12, -46, 16, 8)} f={mische(N.glasS, P.petrol.grund, 0.4)} /></NurTag><NurNacht><Fl d={re(12, -46, 16, 8)} f={LAMPE} /></NurNacht><Li d="M17 -53v-9" f={EISEN.schatten} b={1.200} /><circle cx="17" cy="-63" r="1.900" fill={LAMPE} /><Fl d={re(1, -53, 32, 4)} f={P.petrol.grund} /><Fl d={re(-24, -34, 62, 17)} f={W.grund} /><Fl d={re(-24, -34, 14, 17)} f={W.schatten} /><Fl d={reihe(5, (i) => `M${-6 + i * 9} -26a2.4 2.4 0 1 0 0.1 0z`).join('')} f={EISEN.schatten} />
        <Fl d="M-50 -17h92q8 -2 14 -8q-2 16 -11 27H-42q-7 -7 -8 -19z" f={P.petrol.grund} /><Fl d="M-50 -17h12q1 11 7 19h-11q-7 -7 -8 -19z" f={P.petrol.schatten} /><Fl d="M-50 -17h92q8 -2 14 -8l-0.6 3.4q-6 6 -13 7H-49.6z" f={P.ocker.licht} />{[-26, 0, 26].map((q) => <circle key={q} cx={q} cy="-7" r="3.6" fill="none" stroke={EISEN.dunkel} strokeWidth="2" />)}
      </Schwimmend>
    ))}
    {M(x - 128, -9, 1, { last: 'korb', pose: 'geht' })}{M(x + 60, -9, 4)}{M(x + 180, -9, 2, { pose: 'winkt' })}
  </>
)
/** Kinder und Alte angeln vom Kai, kleines Ruderboot */
export const angler = (saat: number): Motiv => (x) => (
  <>
    {[-146, -108, 104, 148].map((d, i) => <g key={d}>{i !== 2 && <><Fl d={`M${x + d - 5} -8v${i % 2 ? -5 : -6.5}h9v${i % 2 ? 5 : 6.5}z`} f={[P.blau.grund, P.rot.grund, P.ocker.grund, P.petrol.grund][i]} /><Fl d={`M${x + d - 5.6} ${i % 2 ? -13.6 : -15}h10.2v1.6h-10.2z`} f={[P.blau.licht, P.rot.licht, P.ocker.licht, P.petrol.licht][i]} /></>}{M(x + d, -8, saat + i + (i > 1 ? 3 : 0), { pose: i === 2 ? 'steht' : 'sitzt', haar: i === 2 ? 'hut' : undefined, g: i % 2 ? 0.78 : 1 })}<Li d={`M${x + d + 6} -20l${22 + (i % 2) * 5} -9`} f={BAMBUS.licht} b={1.2} /><Li d={`M${x + d + 28 + (i % 2) * 5} -29v${46 + i * 3}`} f={N.weiss} b={0.5} /><circle cx={x + d + 28 + (i % 2) * 5} cy={18 + i * 3} r="1.7" fill={P.rot.licht} /></g>)}
    <Fl d={`M${x - 90} -9v-7h8v7z`} f={P.blau.licht} />
    {bei(x - 4, 34, <Schwimmend art="klein" von={-26} bis={26} f={P.petrol.grund} tiefe={5}><Fl d="M-38 -9q10 4 38 4t38 -4q-5 12 -14 12h-48q-9 0 -14 -12z" f={saat % 2 ? P.petrol.grund : P.ocker.grund} /><Fl d="M-38 -9q10 4 38 4t38 -4l-1.4 3q-10 3.4 -36.6 3.4t-36.6 -3.4z" f={N.weiss} />{M(-12, 0, saat + 1, { pose: 'sitzt' })}{M(14, 0, saat + 3, { pose: 'sitzt', spiegel: true })}<Li d="M-4 -12l26 17M4 -12l-28 17" f={HOLZ.licht} b={1.6} /></Schwimmend>)}
    {bei(x + 196, 34, <Boje f={P.gruen.grund} />)}
  </>
)
/** Großer Fischdampfer mit Lampenauslegern */
export const fischdampfer: Motiv = (x) => (
  <>
    <Leine px={x - 122} py={-14} bx={x - 88} by={33} art="mittel" takt={13} />
    {bei(x, 60, (
      <Schwimmend art="mittel" takt={13} von={-86} bis={76} f={P.blau.grund} tiefe={11}>
        <Li d="M-20 -52v-36M-20 -86L-86 -34M-20 -86L62 -34M-20 -80h-54M-20 -80h60" f={EISEN.grund} b={1.6} />{reihe(8, (i) => <g key={i}><Li d={`M${-72 + i * 16} -80v5`} f={EISEN.licht} b={0.8} /><circle cx={-72 + i * 16} cy="-73" r="2.800" fill={i === 3 ? P.rot.licht : P.ocker.licht} /></g>)}
        <Fl d={re(-6, -76, 38, 24)} f={W.grund} /><Fl d={re(-6, -76, 10, 24)} f={W.schatten} /><Fl d={re(6, -71, 24, 9)} f={mische(N.glasS, P.petrol.grund, 0.4)} /><Fl d={re(-10, -79, 46, 4)} f={P.rot.grund} /><Fl d={re(-28, -52, 74, 22)} f={W.grund} /><Fl d={re(-28, -52, 16, 22)} f={W.schatten} /><Fl d={reihe(4, (i) => `M${-4 + i * 14} -45a3.2 3.2 0 1 0 0.1 0z`).join('')} f={EISEN.schatten} />
        <path d="M-84 -30q2 -16 18 -15q16 -8 30 3q8 2 8 12z" fill={mische(P.petrol.licht, P.gruen.licht, 0.4)} /><Li d="M-80 -34q22 -10 50 0M-72 -42q14 -5 30 2" f={P.petrol.schatten} b={0.7} /><Fl d={reihe(5, (i) => re(-78 + i * 10, -38 - (i % 2) * 4, 3.4, 3.4)).join('')} f={P.ocker.licht} />
        <Fl d="M-96 -30H70q14 -3 26 -14q-4 24 -22 46H-82q-12 -12 -14 -32z" f={P.blau.grund} /><Fl d="M-96 -30h16q1 20 12 32h-14q-12 -12 -14 -32z" f={P.blau.schatten} /><Fl d="M70 -30q14 -3 26 -14q-4 24 -22 46h-12q10 -16 8 -32z" f={P.blau.licht} /><Fl d="M-96 -30H70q14 -3 26 -14l-0.8 5q-12 10 -25 12.6H-95.6z" f={W.kante} /><Fl d="M-92 -8H80q-3 6 -6 10H-82q-7 -4 -10 -10z" f={P.rot.schatten} /><text x="-6" y="-13.6" fontSize="8.6" fontWeight="800" fill={N.weiss} textAnchor="middle" letterSpacing="1.4">LUCKY CATCH</text>
        {M(56, -30, 0)}{M(-34, -30, 4, { pose: 'winkt' })}
      </Schwimmend>
    ))}
    {[[-150, 0], [-134, 1], [-142, 2], [130, 1]].map(([d, i]) => <Kiste key={d} x={x + d} y={i === 2 ? -18 : -9} f={[P.ocker.licht, P.blau.licht, P.rot.licht][i]} />)}{M(x - 168, -9, 3)}{M(x + 112, -9, 0, { last: 'korb', pose: 'geht' })}{bei(x + 178, 40, <Bangka f={P.gruen.schatten} leute={1} />, 0.8)}
  </>
)
/** Badestelle am Fluss: Wäsche waschen, Carabao im Wasser, springende Kinder */
export const badestelle: Motiv = (x) => (
  <>
    {bei(x - 26, 40, <><Carabao /><Fl d="M-34 -8q34 -7 68 0q7 6 -4 9.500q-30 4 -60 0q-11 -3.500 -4 -9.500z" f={MEER.grund} /><Fl d="M-42 -9q40 -8 82 0q-40 -3 -82 0z" f={N.weiss} o={0.7} /></>)}
    {[86, 116, 146].map((d, i) => <g key={d}><Felsblock x={x + d} y={9} b={17} h={9} saat={d} moos={0.3} />{M(x + d, 8, i, { pose: 'sitzt' })}<Fl d={`M${x + d + 9} 10q7 -5 14 0q-7 4 -14 0z`} f={[N.weiss, P.rot.licht, P.ocker.licht][i]} /></g>)}<Li d={`M${x + 78} -22h92M${x + 80} -2v-22M${x + 168} -2v-22`} f={BAMBUS.schatten} b={1.4} /><g className="waesche"><Fl d={re(x + 88, -22, 12, 13) + re(x + 134, -22, 11, 11)} f={P.petrol.licht} /><Fl d={re(x + 106, -22, 10, 15)} f={P.ocker.licht} /><Fl d={re(x + 150, -22, 12, 12)} f={P.rot.licht} /></g>
    {bei(x - 128, 2, <><Fl d="M-26 0q3 -11 18 -12h20q12 4 14 12z" f={stufen(N.betonS).licht} /><Fl d="M-26 0q3 -11 18 -12q-8 5 -8 12z" f={N.betonS} /></>)}{M(x - 134, -9, 4, { pose: 'winkt', g: 0.74 })}{M(x - 112, -9, 1, { pose: 'winkt', g: 0.74, spiegel: true })}
    {[x - 96, x - 74].map((q) => <g key={q}><Fl d={`M${q - 4} 24a4 4 0 0 1 8 0z`} f={P.holz.schatten} /><Fl d={`M${q - 11} 24.6h22l-4 1.6h-14z`} f={N.weiss} o={0.8} /></g>)}
    <Fl d={graeser(x - 186, x - 150, 14, 22, 3, 0.5) + graeser(x + 176, x + 214, 14, 22, 6, 0.5)} f={LAUB.schatten} /><Fl d={reihe(10, (i) => re(x + 60 + zufall(i) * 120, 22 + zufall(i * 3) * 8, 7, 0.9)).join('')} f={N.weiss} o={0.5} />
  </>
)
/** Nachtfischer mit weiten Auslegern und Lampenketten, daneben Eisverladung (Estancia) */
export const lampenboot: Motiv = (x) => (
  <>
    <Leine px={x + 140} py={-13} bx={x + 108} by={30} art="mittel" takt={15} /><Pollerchen x={x + 140} y={-9} />
    {bei(x + 6, 52, (
      <Schwimmend art="mittel" takt={15} davor={<><Li d="M-76 -22q-6 10 -4 30M62 -22q-4 10 -2 30" f={BAMBUS.grund} b={2.8} /><Li d="M-118 9h232" f={BAMBUS.licht} b={3.8} rund /><Li d="M-118 8h232" f={BAMBUS.kante} b={1} rund /></>} von={-84} bis={86} f={P.gruen.grund} tiefe={10}>
        {/* hintere Ausleger, Masten, Lampen */}
        <Li d="M-116 -34h232" f={BAMBUS.schatten} b={3} /><Li d="M-62 -26q0 -14 -14 -20M10 -26q0 -14 -14 -20M72 -26q0 -14 -14 -20" f={BAMBUS.grund} b={2.6} />
        <Li d="M-46 -28v-48M44 -28v-48" f={HOLZ.schatten} b={3.2} /><Li d="M-46 -74L-118 -42M-46 -74L44 -74M44 -74L118 -42" f={EISEN.grund} b={1.2} />
        {reihe(14, (i) => { const t = i / 13; const lx = -112 + t * 224; const ly = Math.abs(lx) < 45 ? -69 : -69 + ((Math.abs(lx) - 45) / 72) * 29; return <g key={i}><circle cx={z(lx)} cy={z(ly)} r="5" fill={P.ocker.licht} opacity="0.24" /><circle cx={z(lx)} cy={z(ly)} r="2.4" fill={i % 4 === 1 ? P.rot.licht : i % 4 === 3 ? P.petrol.licht : LAMPE} /></g> })}
        {/* Aufbau und schmaler Rumpf */}
        <Fl d={re(-30, -52, 58, 28)} f={W.grund} /><Fl d={re(-30, -52, 9, 28)} f={W.schatten} /><Fl d={re(-16, -46, 11, 9) + re(-1, -46, 11, 9) + re(14, -46, 10, 9)} f={mische(N.glasS, P.petrol.grund, 0.4)} /><NurNacht><Fl d={re(-16, -46, 11, 9) + re(-1, -46, 11, 9) + re(14, -46, 10, 9)} f={INNEN_W} /></NurNacht><Fl d={re(-36, -56, 70, 5)} f={P.gruen.schatten} /><Fl d={re(-36, -56, 70, 1.6)} f={P.gruen.licht} />
        <Fl d="M-122 -38q24 10 60 10H66q34 0 60 -14q-10 26 -40 38H-84q-26 -10 -38 -34z" f={P.gruen.grund} /><Fl d="M-122 -38q24 10 60 10h4q-6 16 4 32h-30q-26 -10 -38 -34z" f={P.gruen.schatten} /><Fl d="M-122 -38q24 10 60 10H66q34 0 60 -14l-2.600 5.400q-24 13 -57.400 13.600H-62q-34 0 -58 -10z" f={P.ocker.licht} /><text x="4" y="-10" fontSize="7.6" fontWeight="800" fill={N.weiss} textAnchor="middle" letterSpacing="1.4">NIGHT STAR</text>
        {M(-74, -27, 0, { pose: 'winkt' })}{M(-92, -30, 3)}{M(78, -28, 1)}
      </Schwimmend>
    ))}
    {/* Eisblöcke auf dem Kai */}
    {[[-150, 0], [-133, 0], [-142, 1]].map(([d, r]) => <g key={d} transform={`translate(${x + d} ${-9 - r * 10})`}><Fl d="M-8 -10h16v10h-16z" f={mische(N.glas, N.weiss, 0.45)} /><Fl d="M-8 -10h4v10h-4z" f={N.glas} /><Fl d="M-8 -10h16v2h-16z" f={N.weiss} /></g>)}{M(x - 168, -9, 2, { pose: 'winkt' })}{M(x - 114, -9, 4, { last: 'korb', pose: 'geht' })}{[128, 146].map((d, i) => <Kiste key={d} x={x + d} y={-9} f={[P.ocker.licht, P.rot.licht][i]} />)}
  </>
)
