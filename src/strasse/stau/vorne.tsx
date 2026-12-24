// Rund um den Jeepney: der Verkehrspolizist, der mit jedem Tag verzweifelter wird, und ein Fahrer unter der Motorhaube.
import { memo } from 'react'
import { N, P } from '../farben'
import { EISEN, Fl, Li, stufen } from '../bauten/teile'
import type { ZusatzBild } from '../neu/anschluss'
import { SPUR_VORN } from './anordnung'
import { Dampf, Figur, hand, Hocker, Hupen, Zzz, type FigurProps, type Pose } from './figur'

export type Polizeistand = 'stop' | 'weiter' | null
const Zwei = ({ a, b }: { a: React.ReactNode; b: React.ReactNode }) => <><g className="st-a">{a}</g><g className="st-b">{b}</g></>
const Polizist = (p: FigurProps) => <Figur hemd={P.blau.licht} hose={P.blau.schatten} haar="polizei" g={1.18} saat={1} {...p} />
const mitPfeife = (pose: Pose, q: FigurProps = {}) => <Polizist pose={pose} {...q}><Fl d="M4 -21.500h3v1.600h-3z" f={N.weiss} /></Polizist>

function Schutzmann({ stufe, spaet, befehl }: { stufe: number; spaet: boolean; befehl: Polizeistand }) {
  if (befehl === 'stop') return <>{mitPfeife('stop')}<Hupen x={12} y={-25} g={0.600} /></>
  if (befehl === 'weiter') return <Zwei a={mitPfeife('weiter', { spiegel: true })} b={mitPfeife('weiterB', { spiegel: true })} />
  if (stufe < 2) return null
  if (spaet && stufe >= 4) return <><Hocker x={0} f={P.blau.grund} /><Polizist beine="sitzt" y={-0.500} pose="haengt" kopf={18} schlaeft spiegel /><Zzz x={-3} y={-26} /></>
  if (stufe === 2) return <Zwei a={mitPfeife('weiter', { spiegel: true })} b={mitPfeife('weiterB', { spiegel: true })} />
  if (stufe === 3) return <Zwei a={<Polizist pose="ratlos" mund spiegel />} b={mitPfeife('weiterB', { spiegel: true })} />
  if (stufe === 4) return <Zwei a={<Polizist pose="hoch" mund spiegel neigung={-5} />} b={<Polizist pose="fleht" mund spiegel />} />
  return <><Hocker x={0} f={P.blau.grund} /><Zwei a={<Polizist beine="sitzt" y={-0.500} pose="ratlos" kopf={14} spiegel />} b={<Polizist beine="sitzt" y={-0.500} pose="fleht" kopf={-12} mund spiegel />} /></>
}

/** Offene Haube und jemand, der hineinschaut */
function UnterDerHaube({ spaet, x }: { spaet: boolean; x: number }) {
  const t = stufen(P.petrol.schatten)
  const [hx, hy] = hand('zeigt')
  return <g>
    <Fl d="M84 -38.500L85.500 -40.500L105 -57.500L107.500 -55.500L88 -37.500z" f={t.grund} /><Fl d="M85.500 -40.500L105 -57.500L106 -56.600L86.500 -39.500z" f={t.kante} /><Li d="M99 -37.500L100.500 -53" f={EISEN.licht} b={0.900} />
    <Fl d="M86 -38.800h22v2.200h-22z" f={N.dunkel} />
    <Dampf x={95} y={-41} />
    {!spaet && <Zwei a={<Figur x={x} y={8} saat={4} pose="zeigt" neigung={16} haar="kappe" spiegel mund><Li d={`M${hx} ${hy}l4 1`} f={EISEN.licht} b={1.600} rund /></Figur>} b={<Figur x={x} y={8} saat={4} pose="ratlos" haar="kappe" spiegel />} />}
  </g>
}

export const Vorne = memo(function Vorne({ b, halt, stufe, befehl, haube, x, fahrer }: { fahrer: number; /** Platz des Polizisten, rechts neben dem Zebrastreifen */ x: number; b: ZusatzBild; halt: number; stufe: number; befehl: Polizeistand; haube: boolean }) {
  const { s, oben, spaet } = b
  const lage = (l: number, y: number, w: number, h: number) => ({ style: { left: (halt + l) * s, top: (SPUR_VORN + y - oben) * s }, width: w * s, height: h * s, viewBox: `${l} ${y} ${w} ${h}` })
  return <>
    {haube && <svg className="st-bild st-leute" data-wer="fahrer" {...lage(74, -75, 60, 90)} aria-hidden="true"><UnterDerHaube spaet={spaet} x={fahrer} /></svg>}
    <svg className="st-bild st-leute" data-wer="polizist" {...lage(x - 22, -40, 44, 60)} aria-hidden="true"><g transform={`translate(${x} 9)`}><Schutzmann stufe={stufe} spaet={spaet} befehl={befehl} /></g></svg>
  </>
})
