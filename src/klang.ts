// Kurze Töne für richtig, falsch und geschafft – direkt im Browser erzeugt, ohne Audiodateien.
import { holeEinstellung } from './db'

let ctx: AudioContext | null = null
let an = true
holeEinstellung('toene', true).then((w) => (an = w))

export function toeneSetzen(wert: boolean) {
  an = wert
}

function audio(): AudioContext | null {
  if (!an) return null
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function ton(freq: number, start: number, dauer: number, typ: OscillatorType = 'sine', lautstaerke = 0.12) {
  const c = audio()
  if (!c) return
  const t = c.currentTime + start
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = typ
  osc.frequency.setValueAtTime(freq, t)
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(lautstaerke, t + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dauer)
  osc.connect(gain).connect(c.destination)
  osc.start(t)
  osc.stop(t + dauer + 0.02)
}

export const klang = {
  richtig() {
    ton(784, 0, 0.14) // G5
    ton(1175, 0.09, 0.22) // D6
  },
  fast() {
    ton(659, 0, 0.18) // E5
  },
  falsch() {
    ton(220, 0, 0.22, 'triangle', 0.14)
    ton(196, 0.12, 0.28, 'triangle', 0.12)
  },
  paar() {
    ton(988, 0, 0.1, 'sine', 0.08)
  },
  geschafft() {
    ;[523, 659, 784, 1047].forEach((f, i) => ton(f, i * 0.11, 0.3, 'sine', 0.11)) // C-E-G-C
    ton(1319, 0.48, 0.5, 'sine', 0.08)
  },
}
