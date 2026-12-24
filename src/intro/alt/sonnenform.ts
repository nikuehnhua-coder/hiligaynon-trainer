// Alte runde Form (bis 2026-12-25): nur noch für das jetzige App-Symbol und den Vergleich auf der Prüfseite. Neu: ../sonnenform.ts
// Die philippinische Sonne der App: acht Bündel aus je drei Strahlen. Ein Maß für Logo (logo/varianten.ts) und Intro (intro/zeichner.ts),
// und für die Sonne am Ende einer Lektion (Sonne.tsx): schmaler Fuß, breiter runder Kopf, eine Hälfte im Licht.
import { licht, mische, P } from '../../strasse/farben.ts'

export const GOLD = mische(P.ocker.grund, '#f6c445', 0.62)
export const GOLD_L = licht(GOLD)
export const GOLD_S = mische(GOLD, P.terra.licht, 0.45)
export const HELL = mische(GOLD_L, '#fffaf0', 0.6)

/** Alle Längen in Vielfachen des Scheibenradius; `b` = halbe Breite am Kopf, `fuss` = Anteil davon am Fuß, `grad` = Abstand von der Mitte */
export const MASS = {
  von: 1.1,
  mitte: { bis: 2.12, b: 0.15, fuss: 0.52, grad: 0 },
  seite: { bis: 1.78, b: 0.098, fuss: 0.6, grad: 11.8 },
}
/** Richtung zur Sonne-über-der-Sonne: Licht kommt wie in der Szene von oben rechts */
export const LICHT = [0.6, -0.8] as const

const z = (n: number) => String(Math.round(n * 100) / 100)
const stufe = (t: number) => (t < 0.5 ? mische(GOLD_S, GOLD, Math.max(0, t) * 2) : mische(GOLD, GOLD_L, Math.min(1, t * 2 - 1)))

export interface Sonnenbild {
  /** Radius der Scheibe */
  r: number
  /** 1 = drei Strahlen je Bündel, 0 = Bündel zu einer Form verschmolzen (für ganz kleine Icons) */
  fein?: boolean
  /** Drehung in Grad */
  dreh?: number
  /** Breitere Strahlen für kleine Größen */
  dick?: number
}

/** Halber Strahl; s = -1 links, 1 rechts (nach oben gezeichnet) */
const halb = (s: number, von: number, bis: number, b: number, f: number) =>
  `M0 ${z(-von)}L${z(s * b * f)} ${z(-von)}L${z(s * b)} ${z(-bis + b * 1.7)}Q${z(s * b * 0.82)} ${z(-bis + b * 0.62)} 0 ${z(-bis)}z`

/** Umriss aller Strahlen als ein Pfad je Drehung, für Schatten und Silhouetten */
export function umriss({ r, fein = true, dreh = 0, dick = 1 }: Sonnenbild, f: string, o = 1) {
  let s = `<circle r="${z(r)}"/>`
  for (const [w, teil] of strahlen(fein)) {
    const [von, bis, b] = [MASS.von * r, teil.bis * r, teil.b * r * dick]
    s += `<path transform="rotate(${z(w + dreh)})" d="${halb(-1, von * 0.8, bis, b, teil.fuss)}${halb(1, von * 0.8, bis, b, teil.fuss)}"/>`
  }
  return `<g fill="${f}"${o < 1 ? ` opacity="${o}"` : ''}>${s}</g>`
}

function strahlen(fein: boolean) {
  const { mitte, seite } = MASS
  const liste: [number, typeof mitte][] = []
  for (let i = 0; i < 8; i++) {
    if (fein) liste.push([i * 45 - seite.grad, seite], [i * 45 + seite.grad, seite])
    liste.push([i * 45, fein ? mitte : { ...mitte, b: 0.36, fuss: 0.72, bis: 2.06 }])
  }
  return liste
}

/** Die Sonne als SVG-Text, Mitte bei 0/0 */
export function sonne(bild: Sonnenbild) {
  return strahlbilder(bild).map((t) => `<g transform="rotate(${z(t.grad)})"><path d="${t.links}" fill="${t.dunkel}"/><path d="${t.rechts}" fill="${t.hell}"/></g>`).join('') + scheibe(bild.r)
}

/** Jeder Strahl einzeln (für die Sonne am Lektionsende, deren Strahlen aufklappen): Drehung, beide Hälften und ihre Farben */
export function strahlbilder(bild: Sonnenbild) {
  const { r, fein = true, dreh = 0, dick = 1 } = bild
  return strahlen(fein).map(([w, teil]) => {
    const a = ((w + dreh) * Math.PI) / 180
    const [von, bis, b] = [MASS.von * r, teil.bis * r, teil.b * r * dick]
    // Seite zum Licht hell, abgewandte Seite dunkler; dazu sind Strahlen oben rechts insgesamt heller
    const quer = Math.cos(a) * LICHT[0] + Math.sin(a) * LICHT[1]
    const zu = Math.sin(a) * LICHT[0] - Math.cos(a) * LICHT[1]
    const [l, rr] = [stufe(0.56 - quer * 0.5 + zu * 0.16), stufe(0.56 + quer * 0.5 + zu * 0.16)]
    return { grad: w + dreh, haupt: teil !== MASS.seite, links: halb(-1, von, bis, b, teil.fuss), rechts: halb(1, von, bis, b, teil.fuss), dunkel: l, hell: rr }
  })
}

/** Scheibe: Schattensichel links unten, Glanz rechts oben (wie in Sonne.tsx) */
export function scheibe(r: number) {
  const k = (dx: number, dy: number, f: number, farbe: string) => `<circle cx="${z(r * dx)}" cy="${z(r * dy)}" r="${z(r * f)}" fill="${farbe}"/>`
  return (
    k(0, 0, 1, GOLD_S) +
    k(0.03, -0.035, 0.95, GOLD) +
    k(0.06, -0.07, 0.82, GOLD_L) +
    k(0.09, -0.1, 0.58, mische(GOLD_L, HELL, 0.4)) +
    `<path d="M${z(r * 0.3)} ${z(-r * 0.8)}A${z(r * 0.86)} ${z(r * 0.86)} 0 0 1 ${z(r * 0.82)} ${z(-r * 0.26)}" stroke="${HELL}" stroke-width="${z(r * 0.065)}" stroke-linecap="round" fill="none"/>`
  )
}
