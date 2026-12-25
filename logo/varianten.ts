// Entwürfe für das App-Logo (2026-12-24) auf einer Fläche von 1024 × 1024. Eingebaut ist der Entwurf in `GEWAEHLT`;
// neu erzeugen mit `node scripts/icons.mjs`, ansehen unter http://localhost:5173/logo/
import { mische, P, schatten, tief } from '../src/strasse/farben.ts'
import { GOLD, GOLD_L, GOLD_S, HELL, sonne, umriss } from '../src/intro/alt/sonnenform.ts'

const R = 1024
/** `klein`: vereinfachte Fassung für Browser-Tabs; `rand`: Motiv verkleinert für Android (Maske schneidet außen weg) */
export interface Wahl { klein?: boolean; rand?: boolean }
const kreis = (x: number, y: number, r: number, f: string, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${o < 1 ? ` opacity="${o}"` : ''}/>`
const an = (x: number, y: number, g: number, s: string) => `<g transform="translate(${x} ${y}) scale(${g})">${s}</g>`

/** Wellenkante über die ganze Breite, unten gefüllt */
const welle = (y: number, a: number, l: number, v: number, f: string) => {
  let d = `M${-l + v} ${y}q${l / 2} ${-a} ${l} 0`
  for (let x = v; x < R + 2 * l; x += l) d += `t${l} 0`
  return `<path d="${d}V${R + 200}H${-l + v}z" fill="${f}"/>`
}
type Welle = [y: number, a: number, l: number, v: number]
/** Höhe der Wellenkante an der Stelle x (gleiche Kurve wie in `welle`) */
const kante = ([y, a, l, v]: Welle, x: number) => {
  const n = (x + l - v) / l
  const t = n - Math.floor(n)
  return y + (Math.floor(n) % 2 ? 2 : -2) * a * t * (1 - t)
}
/** Licht auf einer Welle: Oberkante folgt der Wellenkante (`ab` darunter), Bauch nach unten, läuft an beiden Enden spitz aus */
const glanz = (w: Welle, x: number, b: number, h: number, ab: number, f: string) => {
  const N = 40
  const oben: string[] = []
  const unten: string[] = []
  for (let i = 0; i <= N; i++) {
    const u = (2 * i) / N - 1
    const [px, py] = [x + u * b, kante(w, x + u * b) + ab]
    oben.push(`${px.toFixed(1)} ${py.toFixed(1)}`)
    unten.unshift(`${px.toFixed(1)} ${(py + h * (1 - u * u) ** 1.25).toFixed(1)}`)
  }
  return `<path d="M${oben.join('L')}L${unten.join('L')}z" fill="${f}"/>`
}
const linse = (x: number, y: number, b: number, h: number, f: string) => `<path d="M${x - b} ${y}Q${x} ${y - h} ${x + b} ${y}Q${x} ${y + h} ${x - b} ${y}z" fill="${f}"/>`

const PETROL = '#0f5257'
const TIEF = '#0b3f45'

/* ---------------- 1 Sonne über Meer ---------------- */
function meer({ klein, rand }: Wahl) {
  const g = rand ? 0.8 : 1
  const [x, y, r] = [512, rand ? 452 : 424, 186 * g]
  const H = rand ? 690 : 712
  const [oben, mitte, unten] = ['#8f2f38', '#bb4a3c', '#dd7446']
  const meerL = mische(P.petrol.licht, GOLD_L, 0.18)
  return (
    `<rect x="-200" y="-200" width="1424" height="1424" fill="${oben}"/>` +
    kreis(x, y, 640 * g, mische(oben, mitte, 0.5)) + kreis(x, y, 520 * g, mitte) + kreis(x, y, 405 * g, klein ? mische(mitte, unten, 0.35) : unten) +
    (klein ? '' : an(x - 14, y + 18, 1, umriss({ r }, mische(mitte, oben, 0.35), 0.5))) +
    an(x, y, 1, sonne({ r, fein: !klein, dick: klein ? 1 : 1.08 })) +
    welle(H, 16, 190, 40, meerL) + welle(H + 66, 26, 236, -60, P.petrol.grund) + welle(H + 156, 34, 290, 30, PETROL) + welle(H + 258, 36, 330, -110, TIEF) +
    linse(x + 6, H + 26, 210 * g, 17, GOLD_L) + linse(x - 14, H + 84, 150 * g, 17, HELL) + linse(x + 16, H + 142, 116 * g, 17, GOLD_L) + (klein ? '' : linse(x - 6, H + 200, 66 * g, 14, GOLD) )
  )
}

/* ---------------- 1b Wie 1, Sonne halb untergegangen, Meer höher (Wunsch von Nikolas, 2026-12-25) ---------------- */
function untergang({ klein, rand }: Wahl) {
  const g = rand ? 0.8 : 1
  const H = rand ? 616 : 606
  const [x, y, r] = [512, H + 40 * g, 218 * g]
  const [oben, mitte, unten] = ['#8f2f38', '#bb4a3c', '#dd7446']
  const meerL = mische(P.petrol.licht, GOLD_L, 0.18)
  // Unter Wasser wird die Sonne abgeschnitten, auch die waagrechten großen Strahlen: Ihre Reste sähen aus wie Sandbänke
  const k = `u${klein ? 'k' : ''}${rand ? 'r' : ''}`
  const [b, t] = [r * 1.1, Math.tan((6.4 * Math.PI) / 180)]
  const schnitt = `<clipPath id="${k}"><path d="M-900-900H900V${-900 * t}L${b} ${-b * t}V12H${-b}V${-b * t}L-900 ${-900 * t}z"/></clipPath>`
  const ueber = (s: string) => `<g clip-path="url(#${k})">${s}</g>`
  // Jede Welle hat ihren Kamm unter der Sonne, dort liegt ihr Licht
  const [w1, w2, w3, w4]: Welle[] = [[H, 16, 190, -153], [H + 90, 28, 236, -326], [H + 192, 36, 290, 100], [H + 304, 38, 330, -8]]
  return (
    schnitt +
    `<rect x="-200" y="-200" width="1424" height="1424" fill="${oben}"/>` +
    kreis(x, y, 750 * g, mische(oben, mitte, 0.5)) + kreis(x, y, 610 * g, mitte) + kreis(x, y, 475 * g, klein ? mische(mitte, unten, 0.35) : unten) +
    (klein ? '' : an(x - 16, y + 20, 1, ueber(umriss({ r }, mische(mitte, oben, 0.35), 0.5)))) +
    an(x, y, 1, ueber(sonne({ r, dick: klein ? 1.2 : 1.08 }))) +
    welle(...w1, meerL) + glanz(w1, 512, 190 * g, 15, 26, GOLD_L) +
    welle(...w2, P.petrol.grund) + glanz(w2, 506, 176 * g, 20, 0, HELL) +
    welle(...w3, PETROL) + glanz(w3, 530, 142 * g, 21, 0, GOLD_L) +
    welle(...w4, TIEF) + (klein ? '' : glanz(w4, 494, 100 * g, 18, 0, GOLD))
  )
}

/* ---------------- 2 Sonne mit Jeepney ---------------- */
/** Jeepney als Silhouette von der Seite, fährt nach rechts; Räder stehen bei y = 0 */
function jeepney(f: string, kante: string, glas: string, klein?: boolean) {
  const rad = (x: number) => kreis(x, -50, 62, f) + kreis(x, -50, 36, glas) + kreis(x, -50, 17, f)
  return (
    // Aufbau hinten, lange Haube, senkrechter Kühlergrill, Trittbrett am Heck
    `<path d="M-430-84V-318Q-430-360-392-360H70Q104-360 116-330L150-240L352-228Q384-226 386-196V-84Q386-62 364-62H-452V-84z" fill="${f}"/>` +
    // Dach mit Überstand nach vorn, darunter die Blende
    `<path d="M-462-352Q-462-396-420-398L108-406Q176-404 196-352L188-338H-462z" fill="${f}"/><path d="M-440-386Q-430-398-412-398L108-406Q158-404 180-370L-440-364z" fill="${kante}"/>` +
    (klein ? '' : `<path d="M-396-400v-34H40v34M-310-434v34M-222-434v34M-134-434v34M-46-434v34" stroke="${f}" stroke-width="12" fill="none"/><path d="M-372-440v-40q0-12 12-12h96q12 0 12 12v40zM-232-440v-26q0-10 10-10h120q10 0 10 10v26z" fill="${f}"/><path d="M330-228v-54M330-282l44 13l-44 14z" stroke="${f}" stroke-width="7" stroke-linejoin="round" fill="${f}"/>`) +
    // Offene Fenster in einer Reihe, schräge Frontscheibe
    [-398, -312, -226, -140, -54].map((x) => `<path d="M${x}-322h64v80h-64z" fill="${glas}"/>`).join('') + `<path d="M34-322H76Q90-322 94-310L118-242H34z" fill="${glas}"/>` +
    // Zierstreifen, Grill, Licht
    `<path d="M-430-206H386V-172H-430z" fill="${kante}"/><path d="M362-222Q382-220 384-196V-108H362z" fill="${glas}"/>` + kreis(330, -132, 24, HELL) +
    // Kotflügel
    `<path d="M-350-62A92 92 0 0 1-166-62zM170-62A92 92 0 0 1 354-62z" fill="${kante}"/><path d="M386-92h34v26h-34z" fill="${kante}"/>` + rad(-258) + rad(262)
  )
}
function fahrt({ klein, rand }: Wahl) {
  const g = rand ? 0.8 : 1
  const [x, y, r] = [512, rand ? 440 : 420, 196 * g]
  const B = rand ? 806 : 850
  return (
    `<rect x="-200" y="-200" width="1424" height="1424" fill="#b8493b"/>` +
    kreis(x, y, 660 * g, '#cd5f40') + kreis(x, y, 540 * g, '#df7d48') + kreis(x, y, 420 * g, '#ea9a58') +
    an(x, y, 1, sonne({ r, fein: !klein, dick: 1.08 })) +
    `<rect x="-200" y="${B - 26}" width="1424" height="600" fill="${PETROL}"/><rect x="-200" y="${B - 26}" width="1424" height="16" fill="${P.petrol.grund}"/><rect x="-200" y="${B + 78}" width="1424" height="500" fill="${TIEF}"/>` +
    an(x - 4, B + 20, 0.86 * g, jeepney(TIEF, PETROL, mische(GOLD, P.terra.licht, 0.25), klein))
  )
}

/* ---------------- 3 Sonne allein ---------------- */
function allein({ klein, rand }: Wahl) {
  const g = rand ? 0.76 : 1
  const r = 210 * g
  const ring = (n: number, t: number) => kreis(512, 512, n * g, mische(PETROL, P.petrol.licht, t))
  // Langer Schatten nach links unten, in einem Ton
  let lang = ''
  for (let i = 1; i <= (klein ? 0 : 9); i++) lang += an(512 - i * 4.2 * g, 512 + i * 5.4 * g, 1, umriss({ r, dick: 1.1 }, schatten(PETROL)))
  return (
    `<rect x="-200" y="-200" width="1424" height="1424" fill="${tief(PETROL)}"/>` + kreis(512, 512, 700 * g, schatten(PETROL)) + ring(600, 0) + ring(500, 0.28) + ring(380, 0.5) +
    lang + an(512, 512, 1, sonne({ r, fein: !klein, dick: klein ? 1 : 1.1 }))
  )
}

export const ENTWUERFE = [
  { id: 'meer', name: 'Sonne über Meer', bild: meer },
  { id: 'untergang', name: 'Sonne halb im Meer', bild: untergang },
  { id: 'jeepney', name: 'Sonne mit Jeepney', bild: fahrt },
  { id: 'allein', name: 'Sonne allein', bild: allein },
] as const
export const GEWAEHLT = 'untergang'

export const svg = (id: string, wahl: Wahl = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${R} ${R}">${ENTWUERFE.find((e) => e.id === id)!.bild(wahl)}</svg>`
