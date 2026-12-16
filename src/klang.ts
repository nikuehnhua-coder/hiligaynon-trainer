// Kurze Töne für richtig, falsch und geschafft – direkt im Browser erzeugt, ohne Audiodateien.
import { holeEinstellung } from './db'

let ctx: AudioContext | null = null
let an = true
holeEinstellung('toene', true).then((w) => (an = w))

export function toeneSetzen(wert: boolean) {
  an = wert
}

/** Gemeinsamer Audio-Kontext; `immer` auch bei ausgeschalteten Tönen (z. B. Aussprache auf Knopfdruck). */
export function audioKontext(immer = false): AudioContext | null {
  if (!an && !immer) return null
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') ctx.resume()
    return ctx
  } catch {
    return null
  }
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

/** Diesel-Motor des Jeepneys: tuckernder Grundton, Anlasser, Gas geben, Hupe, Bremsen. */
export function motor() {
  const c = audio()
  if (!c) return null
  const jetzt = () => c.currentTime

  const aus = c.createGain()
  aus.gain.value = 0
  aus.connect(c.destination)
  const filter = c.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 320
  filter.Q.value = 3
  filter.connect(aus)

  // Tuckern: der Motorklang wird im Takt der Zylinder lauter und leiser
  const takt = c.createGain()
  takt.gain.value = 0.55
  takt.connect(filter)
  const lfo = c.createOscillator()
  lfo.type = 'triangle'
  lfo.frequency.value = 9
  const lfoStaerke = c.createGain()
  lfoStaerke.gain.value = 0.45
  lfo.connect(lfoStaerke).connect(takt.gain)

  const grund = c.createOscillator()
  grund.type = 'sawtooth'
  grund.frequency.value = 36
  grund.connect(takt)
  const unter = c.createOscillator()
  unter.type = 'square'
  unter.frequency.value = 18
  const unterLeise = c.createGain()
  unterLeise.gain.value = 0.3
  unter.connect(unterLeise).connect(takt)

  // Klappern: gefiltertes Rauschen
  const puffer = c.createBuffer(1, c.sampleRate, c.sampleRate)
  const daten = puffer.getChannelData(0)
  for (let i = 0; i < daten.length; i++) daten[i] = Math.random() * 2 - 1
  const rauschen = c.createBufferSource()
  rauschen.buffer = puffer
  rauschen.loop = true
  const band = c.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.value = 700
  band.Q.value = 1.2
  const rauschLeise = c.createGain()
  rauschLeise.gain.value = 0.07
  rauschen.connect(band).connect(rauschLeise).connect(takt)

  const quellen = [lfo, grund, unter, rauschen]
  quellen.forEach((q) => q.start())

  // Drehzahl ändern: Tonhöhe, Takt und Helligkeit zusammen
  const drehzahl = (anteil: number, nach: number) => {
    const t = jetzt() + nach
    grund.frequency.linearRampToValueAtTime(36 + anteil * 34, t)
    unter.frequency.linearRampToValueAtTime(18 + anteil * 17, t)
    lfo.frequency.linearRampToValueAtTime(9 + anteil * 10, t)
    filter.frequency.linearRampToValueAtTime(320 + anteil * 700, t)
  }
  const halten = () => {
    const t = jetzt()
    for (const p of [grund.frequency, unter.frequency, lfo.frequency, filter.frequency, aus.gain])
      p.setValueAtTime(p.value, t)
  }

  return {
    anlassen() {
      const t = jetzt()
      // Anlasser: schnelles Orgeln
      const anl = c.createOscillator()
      anl.type = 'sawtooth'
      anl.frequency.setValueAtTime(90, t)
      anl.frequency.linearRampToValueAtTime(140, t + 0.6)
      const anlTakt = c.createGain()
      anlTakt.gain.value = 0
      const anlLfo = c.createOscillator()
      anlLfo.frequency.value = 22
      const anlLfoG = c.createGain()
      anlLfoG.gain.value = 0.05
      anlLfo.connect(anlLfoG).connect(anlTakt.gain)
      anlTakt.gain.setValueAtTime(0.05, t)
      anlTakt.gain.linearRampToValueAtTime(0, t + 0.65)
      const anlFilter = c.createBiquadFilter()
      anlFilter.type = 'lowpass'
      anlFilter.frequency.value = 900
      anl.connect(anlTakt).connect(anlFilter).connect(c.destination)
      ;[anl, anlLfo].forEach((q) => {
        q.start(t)
        q.stop(t + 0.7)
      })
      // Motor springt an, heult kurz auf und fällt in den Leerlauf
      aus.gain.setValueAtTime(0, t + 0.5)
      aus.gain.linearRampToValueAtTime(0.2, t + 0.65)
      grund.frequency.setValueAtTime(36, t + 0.5)
      drehzahl(0.7, 0.9)
      drehzahl(0.05, 1.5)
    },
    fahren(sekunden: number) {
      halten()
      drehzahl(0.55, sekunden * 0.35)
      drehzahl(0.65, sekunden * 0.6)
      drehzahl(0.15, sekunden)
    },
    hupe() {
      ;[0, 0.22].forEach((s) => {
        ton(415, s, 0.16, 'square', 0.035)
        ton(523, s, 0.16, 'square', 0.03)
      })
    },
    bremsen() {
      halten()
      drehzahl(0, 0.4)
      // Zischen der Bremse
      const t = jetzt()
      const zisch = c.createBufferSource()
      zisch.buffer = puffer
      const hoch = c.createBiquadFilter()
      hoch.type = 'highpass'
      hoch.frequency.value = 2500
      const g = c.createGain()
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(0.05, t + 0.05)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5)
      zisch.connect(hoch).connect(g).connect(c.destination)
      zisch.start(t)
      zisch.stop(t + 0.55)
    },
    stopp() {
      halten()
      const t = jetzt()
      aus.gain.linearRampToValueAtTime(0, t + 0.6)
      quellen.forEach((q) => q.stop(t + 0.7))
    },
  }
}
