// Logo, zweite Runde (2026-12-25): Grundlage „Klingen“ (rot, gelb, Türkis der App), Sonne nach der amtlichen Bauzeichnung der philippinischen
// Flagge, vier verschiedene Meere statt der Zacken. Flach, harte Kanten, kein Schriftzug. Fläche 1024 × 1024.
import type { Art, Farben } from './entwuerfe'

const W = 1024
const z = (n: number) => String(Math.round(n * 10) / 10)
const rad = (g: number) => (g * Math.PI) / 180

/* Executive Order 23 (1936): Scheibe 18 Einheiten, großer Strahl 10, kleine 8. Jedes Bündel ist 22,5° breit, geteilt in sechs gleiche Teile:
 * kleiner Strahl, Lücke, großer Strahl (zwei Teile), Lücke, kleiner Strahl. Die Kanten laufen auf die Mitte zu, die Enden sind von zwei
 * übereinandergelegten Quadraten gerade abgeschnitten. */
const T = 3.75
/** Abstand des Quadrats von der Mitte in Richtung `g` (Scheibenradius = 1, Spitze bei 19/9) */
const schnitt = (g: number) => 19 / 9 / (Math.cos(rad(Math.abs(g))) + Math.sin(rad(Math.abs(g))))
export interface Flaggensonne { x: number; y: number; r: number; f: string; /** Schattenseite; ohne: einfarbig wie auf der Flagge */ dunkel?: string; /** kleine Symbole: breitere Lücken, damit sie nicht zulaufen */ klein?: boolean; ganz?: boolean }
export function flaggensonne({ x, y, r, f, dunkel, klein, ganz }: Flaggensonne) {
  const p = (g: number, l: number) => `${z(Math.sin(rad(g)) * l * r)} ${z(-Math.cos(rad(g)) * l * r)}`
  // Lücken: in Klein auf Kosten der seitlichen Strahlen etwas weiter
  const [m, a, b] = klein ? [4.4, 10, 15] : [T, 2 * T, 3 * T]
  const von = 0.985
  let s = ''
  for (let w = 0; w < 360; w += 45) {
    if (!ganz && w > 90 && w < 270) continue
    const haupt = (l: number, rr: number) => `<path d="M${p(l, von)}L${p(l, schnitt(l))}L${p(0, 19 / 9)}L${p(rr, schnitt(rr))}L${p(rr, von)}z"`
    const neben = (v: number) => `<path d="M${p(v * a, von)}L${p(v * a, schnitt(a))}L${p(v * b, schnitt(b))}L${p(v * b, von)}z"`
    // Licht von oben rechts: Die abgewandte Hälfte jedes Bündels ist dunkler
    const teile = dunkel
      ? `${haupt(-m, m)} fill="${f}"/><path d="M${p(-m, von)}L${p(-m, schnitt(m))}L${p(0, 19 / 9)}L${p(0, von)}z" fill="${dunkel}"/>${neben(-1)} fill="${dunkel}"/>${neben(1)} fill="${f}"/>`
      : `${haupt(-m, m)} fill="${f}"/>${neben(-1)} fill="${f}"/>${neben(1)} fill="${f}"/>`
    s += `<g transform="translate(${x} ${y}) rotate(${w})">${teile}</g>`
  }
  return s + `<circle cx="${x}" cy="${y}" r="${z(r)}" fill="${f}"/>` + (dunkel ? `<path d="M${x} ${y - r}A${r} ${r} 0 0 0 ${x} ${y + r}z" fill="${dunkel}"/>` : '')
}

const flaeche = (f: string, y = -300, h = 1700) => `<rect x="-300" y="${z(y)}" width="1624" height="${z(h)}" fill="${f}"/>`

/* 1 Ruhig: gerade Wasserlinie, drei Streifen, die nach vorn breiter werden */
const ruhig = (c: Farben, { klein }: Art) => {
  const [x, y, r] = [512, 640, 216]
  return flaeche(c.grund) + flaggensonne({ x, y, r, f: c.sonne, klein }) + flaeche(c.meer, y) +
    (klein ? flaeche(c.vorn, y + 170) : flaeche(c.vorn, y + 84, 34) + flaeche(c.vorn, y + 182, 60) + flaeche(c.vorn, y + 312))
}
/* 2 Dünung: zwei lange, runde Wellen */
const duenung = (c: Farben, { klein }: Art) => {
  const [x, y, r] = [512, 632, 212]
  const welle = (h: number, hoch: number, ab: number, f: string) => {
    const l = klein ? 512 : 420
    let d = `M${ab - 3 * l} ${h}`
    // Halbe Wellenlänge je Bogen, waagrechte Tangenten an Kamm und Tal: läuft ohne Knick durch
    for (let i = ab - 3 * l; i < 1500; i += l) d += `c${l * 0.19} 0 ${l * 0.31} ${-hoch} ${l * 0.5} ${-hoch}s${l * 0.31} ${hoch} ${l * 0.5} ${hoch}`
    return `<path d="${d}V1500H-900z" fill="${f}"/>`
  }
  return flaeche(c.grund) + flaggensonne({ x, y, r, f: c.sonne, dunkel: c.kante, klein }) + welle(y - 6, 66, klein ? 256 : 92, c.meer) + welle(y + 196, 74, klein ? 0 : 302, c.vorn)
}
/* 3 Spiegelung: gerade Linie, die Sonne liegt als Streifen im Wasser, nach vorn schmaler */
const spiegel = (c: Farben, { klein }: Art) => {
  const [x, y, r] = [512, 580, 214]
  const s = (dy: number, h: number, b: number) => `<rect x="${z(x - b)}" y="${z(y + dy)}" width="${z(2 * b)}" height="${h}" fill="${c.sonne}"/>`
  const b = (dy: number) => Math.sqrt(Math.max(0, r * r - (dy * 0.62) ** 2))
  return flaeche(c.grund) + flaggensonne({ x, y, r, f: c.sonne, klein }) + flaeche(c.meer, y) +
    (klein ? s(64, 62, b(80)) + s(196, 62, b(236)) : [[42, 34], [112, 34], [182, 34], [252, 34], [322, 26]].map(([d, h]) => s(d, h, b(d + 10))).join(''))
}
/* 5 Spiegelung groß: wie 3, die Sonne füllt das Bild, vier kräftige Streifen */
const spiegelGross = (c: Farben, { klein }: Art) => {
  const [x, y, r] = [512, 634, 272]
  const s = (dy: number, h: number, b: number) => `<rect x="${z(x - b)}" y="${z(y + dy)}" width="${z(2 * b)}" height="${h}" fill="${c.sonne}"/>`
  return flaeche(c.grund) + flaggensonne({ x, y, r, f: c.sonne, klein }) + flaeche(c.meer, y) +
    (klein ? s(74, 70, 236) + s(218, 70, 130) : s(48, 44, 262) + s(134, 40, 222) + s(216, 36, 166) + s(294, 32, 96))
}
/* 4 Klingen im Wasser: gerade Linie, darunter lange spitze Lichter in der Form der Klingen, größerer Ausschnitt */
const klingenmeer = (c: Farben, { klein }: Art) => {
  const [x, y, r] = [512, 690, 292]
  const k = (cx: number, dy: number, b: number, h: number, knick = 0.36) => `<path d="M${z(cx - b)} ${z(y + dy)}L${z(cx - b + 2 * b * knick)} ${z(y + dy - h / 2)}L${z(cx + b)} ${z(y + dy)}L${z(cx - b + 2 * b * knick)} ${z(y + dy + h / 2)}z" fill="${c.vorn}"/>`
  return flaeche(c.grund) + flaggensonne({ x, y, r, f: c.sonne, dunkel: c.kante, klein }) + flaeche(c.meer, y) +
    (klein ? k(300, 120, 420, 84) + k(730, 260, 460, 100, 0.64) : k(250, 80, 330, 40) + k(800, 134, 340, 46, 0.62) + k(330, 206, 420, 58, 0.6) + k(860, 280, 360, 62, 0.4) + k(200, 338, 420, 70, 0.42))
}

export const FARBEN: Farben = { grund: '#7b2632', sonne: '#f5d06a', kante: '#d9962f', meer: '#1b7a7f', vorn: '#0b3f45' }
const TINTE: Farben = { grund: '#ffffff', sonne: '#15292b', kante: '#15292b', meer: '#ffffff', vorn: '#15292b' }
export const RUNDE2 = [
  { id: 'ruhig', name: '1 · Ruhig', text: 'Gerade Wasserlinie, wenige klare Streifen. Sonne einfarbig wie auf der Flagge.', bild: ruhig },
  { id: 'duenung', name: '2 · Dünung', text: 'Zwei lange, runde Wellen. Sonne zweifarbig wie bei „Klingen“.', bild: duenung },
  { id: 'spiegel', name: '3 · Spiegelung', text: 'Gerade Linie, die Sonne liegt als Streifen im Wasser. Sonne einfarbig.', bild: spiegel },
  { id: 'klingenmeer', name: '4 · Klingen im Wasser', text: 'Gerade Linie, lange spitze Lichter statt Zacken. Größere Sonne, zweifarbig.', bild: klingenmeer },
  { id: 'spiegelgross', name: '5 · Spiegelung groß', text: 'Wie 3, aber die Sonne füllt das Bild und die Streifen sind kräftiger.', bild: spiegelGross },
] as const satisfies { id: string; name: string; text: string; bild: (c: Farben, a: Art) => string }[]

export const runde2 = (id: string, art: Art = {}) => {
  const e = RUNDE2.find((n) => n.id === id)!
  const b = e.bild(art.einfarbig ? TINTE : FARBEN, art)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${W}">${art.rand ? `<g transform="translate(512 512) scale(0.82) translate(-512 -512)">${b}</g>` : b}</svg>`
}
