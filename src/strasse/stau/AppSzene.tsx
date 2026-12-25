// Die Szene der Startseite mit Stau. Geht am Stau etwas schief, steht dort die normale Szene: Das Lernen läuft immer weiter.
import { Component, memo, type ReactNode } from 'react'
import { SzeneNeu } from '../neu/SzeneNeu'
import { StauSzene, type StauSzeneProps } from './StauSzene'

class Grenze extends Component<{ children: ReactNode; ersatz: ReactNode; onFehler: () => void }, { kaputt: boolean }> {
  state = { kaputt: false }
  static getDerivedStateFromError() { return { kaputt: true } }
  componentDidCatch() { this.props.onFehler() }
  render() { return this.state.kaputt ? this.props.ersatz : this.props.children }
}

type Props = StauSzeneProps & { onFehler: () => void }
const kurz = (p: Props) => p.halte.map((h) => [h.ort, h.thema, h.zustand, h.geschafft, h.lektionen].join()).join('|')
/** Neu gezeichnet wird nur, wenn sich im Bild etwas ändert, nie mitten in der Kamerafahrt */
const gleich = (a: Props, b: Props) => {
  const namen = new Set([...Object.keys(a), ...Object.keys(b)]) as Set<keyof Props>
  namen.delete('halte')
  return [...namen].every((n) => Object.is(a[n], b[n])) && kurz(a) === kurz(b)
}

export const AppSzene = memo(function AppSzene({ onFehler, ...p }: Props) {
  const { linie, halte, position, blick, onHalt, onAngekommen, untenFrei, onEinfach, onBereit, jeep } = p
  return (
    <Grenze onFehler={onFehler} ersatz={<SzeneNeu {...{ linie, halte, position, blick, onHalt, onAngekommen, untenFrei, onEinfach, onBereit, jeep }} />}>
      <StauSzene {...p} />
    </Grenze>
  )
}, gleich)
