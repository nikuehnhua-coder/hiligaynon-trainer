// Abgaswolken des Jeepneys: ein kleiner Vorrat an Wölkchen in Weltkoordinaten (Ebene der Straße).
// Jede Wolke kommt dicht und dunkel aus dem Auspuff, wird größer, heller und durchsichtiger und treibt
// nach hinten und oben. Gesteuert wird direkt am SVG (kein Neuzeichnen durch React).
import { forwardRef } from 'react'
import { mische, P } from './farben'

const ANZAHL = 26
const DUNKEL = mische(P.holz.schatten, '#8a8a80', 0.62)
const HELL = '#ece7dd'
const WIND_X = -9 // langsame Drift nach hinten (Fahrtrichtung ist rechts)
const AUFTRIEB = -11

/** Feste, unregelmäßige Wolkenform je Platz im Vorrat: 4 überlappende Kreise. */
function form(i: number) {
  const z = (k: number) => {
    const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453
    return v - Math.floor(v)
  }
  return [
    { x: 0, y: 0, r: 3 + z(1) * 0.6 },
    { x: -2.4 - z(2), y: 0.7 + z(3) * 0.6, r: 2.1 + z(4) * 0.5 },
    { x: 2 + z(5) * 0.8, y: 0.5, r: 1.9 + z(6) * 0.6 },
    { x: -0.4 + z(7), y: -1.8 - z(8) * 0.6, r: 1.8 + z(9) * 0.5 },
  ]
}

/** Der Vorrat an Wölkchen; anfangs alle unsichtbar. */
export const AbgasWolken = forwardRef<SVGGElement>(function AbgasWolken(_, ref) {
  return (
    <g ref={ref} className="jeep-abgas" aria-hidden="true">
      {Array.from({ length: ANZAHL }, (_, i) => (
        <g key={i} opacity="0">
          {form(i).map((k, j) => (
            <circle key={j} cx={k.x} cy={k.y} r={k.r} />
          ))}
        </g>
      ))}
    </g>
  )
})

interface Wolke {
  x: number
  y: number
  vx: number
  vy: number
  alter: number
  leben: number
  dichte: number
  g0: number
  g1: number
  dreh0: number
  dreh: number
  aktiv: boolean
}

/** Steuerung der Wölkchen. `ausstossen` setzt neue frei; ein eigener Bildtakt läuft, solange welche leben. */
export class Abgas {
  private wolken: Wolke[] = []
  private naechste = 0
  private takt = 0
  private zuletzt = 0
  private zaehler = 0
  constructor(private gruppe: () => SVGGElement | null) {}

  ausstossen(x: number, y: number, jeepTempo: number, dichte: number) {
    const el = this.gruppe()
    if (!el) return
    const n = el.children.length
    if (!n) return
    const r = (k: number) => {
      const v = Math.sin((this.zaehler + 1) * 91.17 + k * 37.71) * 24634.63
      return v - Math.floor(v)
    }
    this.zaehler++
    const i = this.naechste
    this.naechste = (i + 1) % n
    this.wolken[i] = {
      x,
      y,
      vx: jeepTempo - (34 + r(1) * 22),
      vy: -2 - r(2) * 5,
      alter: 0,
      leben: 0.9 + r(3) * 0.6 + dichte * 0.7,
      dichte,
      g0: 0.42 + r(4) * 0.18,
      g1: 1.7 + r(5) * 1.0 + dichte * 0.7,
      dreh0: r(6) * 360,
      dreh: (r(7) - 0.5) * 70,
      aktiv: true,
    }
    if (!this.takt) {
      this.zuletzt = performance.now()
      this.takt = requestAnimationFrame(this.schritt)
    }
  }

  private schritt = (jetzt: number) => {
    const el = this.gruppe()
    const dt = Math.min(0.05, (jetzt - this.zuletzt) / 1000)
    this.zuletzt = jetzt
    let lebend = 0
    if (el) {
      this.wolken.forEach((w, i) => {
        if (!w?.aktiv) return
        const g = el.children[i] as SVGGElement | undefined
        if (!g) return
        w.alter += dt
        const k = w.alter / w.leben
        if (k >= 1) {
          w.aktiv = false
          g.setAttribute('opacity', '0')
          return
        }
        lebend++
        // Luftwiderstand: der Ausstoß verliert schnell an Fahrt, dann treibt die Wolke langsam weg
        w.vx += (WIND_X - w.vx) * (1 - Math.exp(-dt * 2.6))
        w.vy += (AUFTRIEB - w.vy) * (1 - Math.exp(-dt * 1.4))
        w.x += w.vx * dt
        w.y += w.vy * dt
        const groesse = w.g0 + (w.g1 - w.g0) * (1 - (1 - k) * (1 - k))
        const sicht = (k < 0.07 ? k / 0.07 : Math.pow(1 - k, 1.5)) * (0.45 + 0.5 * w.dichte)
        const farbe = mische(DUNKEL, HELL, Math.min(1, k * 1.5 + (1 - w.dichte) * 0.45))
        g.setAttribute(
          'transform',
          `translate(${w.x.toFixed(1)} ${w.y.toFixed(1)}) rotate(${(w.dreh0 + k * w.dreh).toFixed(1)}) scale(${groesse.toFixed(3)})`,
        )
        g.setAttribute('opacity', sicht.toFixed(3))
        g.setAttribute('fill', farbe)
      })
    }
    this.takt = lebend ? requestAnimationFrame(this.schritt) : 0
  }

  /** Ist gerade Rauch zu sehen? */
  get lebt() { return this.takt !== 0 }

  stopp() {
    if (this.takt) cancelAnimationFrame(this.takt)
    this.takt = 0
  }
}
