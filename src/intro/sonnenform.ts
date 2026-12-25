// Die philippinische Sonne der App: acht Bündel aus je drei Strahlen, als flache, kantige Klingen mit scharfem Grat.
// Wie auf der Flagge und im App-Logo: an der Scheibe schmal, nach außen breiter, am Ende eine kurze Spitze. Ein Maß für Intro
// (zeichner.ts), Ladebild (Ladesonne.tsx) und Lektionsende (Sonne.tsx). Vier Tonstufen mit harter Grenze, keine Glanzpunkte, keine Verläufe.
import { licht, mische, P } from '../strasse/farben.ts'

export const GOLD = mische(P.ocker.grund, '#f6c445', 0.62)
export const GOLD_L = licht(GOLD)
export const GOLD_S = mische(GOLD, P.terra.licht, 0.45)
export const HELL = mische(GOLD_L, '#fffaf0', 0.6)
/** Von der Schattenseite zum Licht */
export const TOENE = [mische(GOLD_S, P.terra.schatten, 0.34), GOLD_S, GOLD, GOLD_L] as const

/** Alle Längen in Vielfachen des Scheibenradius: `b` = halbe Breite an der dicksten Stelle, `fuss` = Anteil davon am Fuß, `knick` = wo die
 *  dickste Stelle sitzt (Anteil der Länge), `grad` = Abstand von der Mitte des Bündels */
export const MASS = {
  von: 1.14,
  mitte: { bis: 2.3, b: 0.152, fuss: 0.5, knick: 0.76, grad: 0 },
  seite: { bis: 1.84, b: 0.1, fuss: 0.54, knick: 0.76, grad: 13.4 },
}
export type Klinge = typeof MASS.mitte
/** Licht kommt wie in der Szene von oben rechts */
export const LICHT = [0.6, -0.8] as const

const z = (n: number) => String(Math.round(n * 100) / 100)
/** Stufe 0–3 einer Fläche. `quer`: wie sehr sie seitlich zum Licht schaut (−1 bis 1), `zu`: wie sehr der ganze Strahl zum Licht zeigt */
export const tonstufe = (quer: number, zu: number) => Math.min(3, Math.max(0, Math.floor((0.56 + quer * 0.46 + zu * 0.14) * 4)))

export interface Sonnenbild {
  /** Radius der Scheibe */
  r: number
}
/** Halber Strahl; s = -1 links, 1 rechts (nach oben gezeichnet) */
const halb = (s: number, r: number, t: Klinge) => {
  const [von, bis] = [MASS.von * r, t.bis * r]
  return `M0 ${z(-von)}L${z(s * t.b * t.fuss * r)} ${z(-von)}L${z(s * t.b * r)} ${z(-von - (bis - von) * t.knick)}L0 ${z(-bis)}z`
}

/** Jeder Strahl einzeln: Bündel 0–7, Drehung, beide Hälften und ihre Farben */
export function strahlbilder({ r }: Sonnenbild) {
  return Array.from({ length: 8 }, (_, buendel) =>
    ([[-1, MASS.seite], [1, MASS.seite], [0, MASS.mitte]] as const).map(([seite, teil]) => {
      const grad = buendel * 45 + seite * teil.grad
      const a = (grad * Math.PI) / 180
      const quer = Math.cos(a) * LICHT[0] + Math.sin(a) * LICHT[1]
      const zu = Math.sin(a) * LICHT[0] - Math.cos(a) * LICHT[1]
      return { buendel, grad, haupt: !seite, links: halb(-1, r, teil), rechts: halb(1, r, teil), dunkel: TOENE[tonstufe(-quer, zu)], hell: TOENE[tonstufe(quer, zu)] }
    }),
  ).flat()
}

/** Scheibe in zwei flachen Tönen: helle Fläche, Schattensichel links unten mit harter Grenze. Kein Fleck in der Mitte, sonst sieht sie aus wie eine glänzende Kugel */
export function scheibe(r: number) {
  const bogen = (dx: number, dy: number, f: number, farbe: string) => `<circle cx="${z(r * dx)}" cy="${z(r * dy)}" r="${z(r * f)}" fill="${farbe}"/>`
  return bogen(0, 0, 1, GOLD_S) + bogen(SICHEL.x, SICHEL.y, SICHEL.r, GOLD_L)
}
export const SICHEL = { x: 0.084, y: -0.112, r: 0.86 }

/** Die ganze Sonne als SVG-Text, Mitte bei 0/0 */
export const sonne = (bild: Sonnenbild) => strahlbilder(bild).map((t) => `<g transform="rotate(${z(t.grad)})"><path d="${t.links}" fill="${t.dunkel}"/><path d="${t.rechts}" fill="${t.hell}"/></g>`).join('') + scheibe(bild.r)
