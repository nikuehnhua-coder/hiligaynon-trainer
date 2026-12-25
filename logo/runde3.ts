// Logo, dritte Runde (2026-12-25): Meer und Spiegelung aus dem jetzigen Logo, Himmel als weicher Übergang statt Ringen, Sonne halb im Wasser.
// Die Sonne liegt zwischen „zu plump“ (alt) und „zu starr“ (Runde 2): Aufbau der Flagge (je Bündel ein großer und zwei kleine Strahlen), aber
// schlank, mit leicht geschwungenen Kanten und höchstens zwei nahen Gelbtönen. Fläche 1024 × 1024.
import { mische, P } from '../src/strasse/farben.ts'
import { GOLD, GOLD_L, HELL } from '../src/intro/alt/sonnenform.ts'

export interface Wahl { klein?: boolean; rand?: boolean }
const R = 1024
const z = (n: number) => String(Math.round(n * 10) / 10)
const rad = (g: number) => (g * Math.PI) / 180
const PETROL = '#0f5257'
const TIEF = '#0b3f45'

const welle = (y: number, a: number, l: number, v: number, f: string) => {
  let d = `M${-l + v} ${y}q${l / 2} ${-a} ${l} 0`
  for (let x = v; x < R + 2 * l; x += l) d += `t${l} 0`
  return `<path d="${d}V${R + 200}H${-l + v}z" fill="${f}"/>`
}
const linse = (x: number, y: number, b: number, h: number, f: string) => `<path d="M${z(x - b)} ${y}Q${x} ${y - h} ${z(x + b)} ${y}Q${x} ${y + h} ${z(x - b)} ${y}z" fill="${f}"/>`

/** Ein Strahl: Fuß, breiteste Stelle, Schulter und Spitze (Abstände und halbe Breiten in Scheibenradien) */
interface Strahl { fuss: [number, number]; bauch: [number, number]; spitze: number }
interface Sonne { gross: Strahl; klein: Strahl; /** Winkel der kleinen Strahlen zum großen */ winkel: number; /** Lücke zwischen Scheibe und Strahlen */ scheibe: number; /** Schattenseite der Strahlen */ zwei?: boolean; /** Strahlen werden nach außen dunkler */ verlauf?: boolean }

const halb = ({ fuss, bauch, spitze }: Strahl, s: number, r: number) => {
  const p = (l: number, b: number) => `${z(s * b * r)} ${z(-l * r)}`
  // Fuß → Bauch in einem flachen Bogen, Bauch → Spitze fast gerade mit einem Hauch Schwung
  return `M0 ${z(-fuss[0] * r)}L${p(fuss[0], fuss[1])}Q${p(fuss[0] + (bauch[0] - fuss[0]) * 0.55, fuss[1] + (bauch[1] - fuss[1]) * 0.4)} ${p(bauch[0], bauch[1])}Q${p(bauch[0] + (spitze - bauch[0]) * 0.42, bauch[1] * 0.78)} 0 ${z(-spitze * r)}z`
}

const HELLGELB = '#f8d97f'
const SCHATTEN = '#eab552'

const sonne = (s: Sonne, id: string, x: number, y: number, r: number, klein?: boolean) => {
  const f = s.verlauf ? `url(#${id}s)` : HELLGELB
  const strahl = (w: number, st: Strahl) => {
    // Licht von oben, eine Spur von rechts: Die nach oben gewandte Seite ist hell
    const rechtsHell = Math.cos(rad(w + 90 - 20)) > 0
    const [li, re] = s.zwei && !klein ? (rechtsHell ? [SCHATTEN, f] : [f, SCHATTEN]) : [f, f]
    if (li === re) return `<g transform="rotate(${z(w)})"><path d="${halb(st, -1, r)}${halb(st, 1, r)}" fill="${f}" stroke="${f}" stroke-width="1.5"/></g>`
    return `<g transform="rotate(${z(w)})"><path d="${halb(st, -1, r)}" fill="${li}"/><path d="${halb(st, 1, r)}" fill="${re}"/></g>`
  }
  let t = ''
  // winzig: kleine Strahlen kürzer und alles kräftiger, damit die Bündel nicht zulaufen
  const dick = (st: Strahl, d: number, l = 1): Strahl => klein ? { fuss: [st.fuss[0] + 0.04, st.fuss[1] * d], bauch: [st.bauch[0] * l, st.bauch[1] * d], spitze: st.spitze * l } : st
  const [gross, neben, winkel] = [dick(s.gross, 1.12), dick(s.klein, 1.15, 0.94), s.winkel + (klein ? 2 : 0)]
  // Die waagrechten Bündel stecken im Wasser, von ihnen ragt nur der obere kleine Strahl heraus
  t += strahl(-90 + winkel, neben) + strahl(90 - winkel, neben)
  for (const w of [-45, 0, 45]) t += strahl(w - winkel, neben) + strahl(w + winkel, neben) + strahl(w, gross)
  return `<g transform="translate(${x} ${y})">${t}<circle r="${z(r * s.scheibe)}" fill="${klein ? HELLGELB : `url(#${id}k)`}"/></g>`
}

const SONNEN: Record<string, Sonne> = {
  /* Schlanke Klingen, zwei nahe Töne */
  klinge: { gross: { fuss: [1.1, 0.075], bauch: [1.78, 0.15], spitze: 2.2 }, klein: { fuss: [1.1, 0.04], bauch: [1.62, 0.075], spitze: 1.9 }, winkel: 11.5, scheibe: 0.98, zwei: true },
  /* Weiche Klingen in einem Ton, nach außen wärmer */
  glut: { gross: { fuss: [0.9, 0.12], bauch: [1.7, 0.155], spitze: 2.18 }, klein: { fuss: [0.9, 0.06], bauch: [1.55, 0.08], spitze: 1.86 }, winkel: 11.5, scheibe: 1, verlauf: true },
  /* Näher an der Flagge: breite Schultern, kurze Spitze */
  flagge: { gross: { fuss: [1.08, 0.08], bauch: [1.98, 0.17], spitze: 2.16 }, klein: { fuss: [1.08, 0.045], bauch: [1.76, 0.085], spitze: 1.9 }, winkel: 11.8, scheibe: 0.98, zwei: true },
}

function bild(id: string, { klein, rand }: Wahl) {
  const g = rand ? 0.8 : 1
  const H = rand ? 660 : 664
  const [x, y, r] = [512, H + 34 * g, 252 * g]
  const k = `${id}${klein ? 'k' : ''}${rand ? 'r' : ''}`
  const meerL = mische(P.petrol.licht, GOLD_L, 0.18)
  return (
    `<defs><radialGradient id="${k}h" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${z(800 * g)}"><stop offset="0" stop-color="#ea9450"/><stop offset=".3" stop-color="#dc7044"/><stop offset=".62" stop-color="#b8453a"/><stop offset="1" stop-color="#842a35"/></radialGradient>` +
    `<radialGradient id="${k}s" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${z(r * 2.2)}"><stop offset=".42" stop-color="#f9dc85"/><stop offset="1" stop-color="#f0b24c"/></radialGradient>` +
    `<linearGradient id="${k}k" x1=".7" y1="0" x2=".35" y2=".6"><stop offset="0" stop-color="#fbe49a"/><stop offset="1" stop-color="#f3c661"/></linearGradient></defs>` +
    `<rect x="-200" y="-200" width="1424" height="1424" fill="url(#${k}h)"/>` + sonne(SONNEN[id], k, x, y, r, klein) +
    // Meer und Spiegelung wie im jetzigen Logo, nur etwas höher
    welle(H, 16, 190, 40, meerL) + welle(H + 72, 26, 236, -60, P.petrol.grund) + welle(H + 172, 34, 290, 30, PETROL) + welle(H + 284, 36, 330, -110, TIEF) +
    linse(x + 6, H + 30, 226 * g, 18, GOLD_L) + linse(x - 14, H + 94, 164 * g, 18, HELL) + linse(x + 16, H + 158, 124 * g, 18, GOLD_L) + (klein ? '' : linse(x - 6, H + 224, 72 * g, 15, GOLD))
  )
}

export const RUNDE3 = [
  { id: 'klinge', name: 'A · Schlanke Klingen' }, { id: 'glut', name: 'B · Glut' }, { id: 'flagge', name: 'C · Nah an der Flagge' },
] as const
export const runde3 = (id: string, wahl: Wahl = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${R} ${R}">${bild(id, wahl)}</svg>`
