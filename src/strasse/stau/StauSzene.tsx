// Die Straßen-Szene mit Stau. Alles hängt am Anschluss der Szene (neu/anschluss.ts); die echte App lädt nichts davon.
import { useMemo, useRef, useState, type RefObject } from 'react'
import './stau.css'
import type { SzenenGriff, Zusatz } from '../neu/anschluss'
import { SzeneNeu, type SzeneNeuProps } from '../neu/SzeneNeu'
import type { Station } from '../neu/stationen'
import { aufstellen, type Strecke } from './anordnung'
import { Gegenverkehr, type VerkehrsGriff } from './gegenverkehr'
import { stufeVon, type Stau } from './logik'
import { Reihe, ReihenLicht, type Phase } from './reihe'
import { Vorne, type Polizeistand } from './vorne'

/** Längster Stau samt Lücken, damit auch vor dem ersten Halt genug Straße da ist */
export const VORLAUF = 3100
const HALT_DX = -146
const streckeVon = (stationen: Station[], abstand: number, halt: number): Strecke => ({
  halt: halt * abstand,
  zebras: stationen.flatMap((o, i) => (o.zebra !== false && o.prov < 0.5 ? [i * abstand + (o.zebraBei ?? 128)] : [])),
  haeuschen: stationen.map((_, i) => i * abstand + HALT_DX),
})

/** Der Polizist und der Mann an der Haube stehen neben dem Zebrastreifen, nie darauf */
const plaetzeVorn = (o: Station) => { const z = o.zebra !== false && o.prov < 0.5 ? (o.zebraBei ?? 128) : 999; return z < 148 ? { x: z + 36, fahrer: Math.min(106, z - 26) } : { x: Math.min(150, z - 33), fahrer: 104 } }

export interface StauSzeneProps extends Omit<SzeneNeuProps, 'zusatz' | 'still'> { stau: Stau; an: boolean; /** Kamera für Prüfskripte */ griff?: RefObject<SzenenGriff | null> }
export function StauSzene({ stau, an, griff: aussen, ...szene }: StauSzeneProps) {
  const eigener = useRef<SzenenGriff | null>(null)
  const griff = aussen ?? eigener
  const verkehr = useRef<VerkehrsGriff | null>(null)
  const [phase] = useState<Phase>('steht')
  const [befehl] = useState<Polizeistand>(null)
  const halt = szene.position
  const gemerkt = useRef<{ schluessel: string; auf: ReturnType<typeof aufstellen> } | null>(null)
  const zusatz = useMemo((): Zusatz => {
    const auf = (b: { stationen: Station[]; abstand: number }) => {
      const schluessel = [b.abstand, halt, an, stau.seed, stau.tage, ...stau.wagen.map((q) => q.id)].join()
      if (gemerkt.current?.schluessel !== schluessel) gemerkt.current = { schluessel, auf: aufstellen(an ? stau : { ...stau, wagen: [] }, streckeVon(b.stationen, b.abstand, halt)) }
      return gemerkt.current.auf
    }
    const stufe = an && stau.wagen.length ? stufeVon(Math.max(stau.tage, stau.wagen[0].w)) : 0
    const ausschau = stau.wagen.length >= 5
    return {
      vorlauf: VORLAUF,
      griff,
      verkehr: (b) => <Gegenverkehr b={b} griff={verkehr} />,
      hinten: (b) => <Reihe auf={auf(b)} b={b} tage={stau.tage} phase={phase} ausschau={ausschau} />,
      davor: (b) => <Vorne {...plaetzeVorn(b.stationen[halt])} b={b} halt={halt * b.abstand} stufe={stufe} befehl={befehl} haube={stufe >= 3 && phase === 'steht'} />,
      lichter: (b) => <ReihenLicht auf={auf(b)} b={b} tage={stau.tage} phase={phase} ausschau={ausschau} />,
    }
  }, [stau, an, halt, phase, befehl, griff])
  return <SzeneNeu {...szene} zusatz={zusatz} />
}
