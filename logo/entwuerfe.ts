// Vier Logo-Entwürfe (2026-12-25), noch keiner eingebaut: Die philippinische Sonne geht über dem Meer unter. Flach, harte Kanten, höchstens
// vier Farben, kein Kreis hinter der Sonne, kein Schriftzug. Fläche 1024 × 1024. Das eingebaute Logo steht in varianten.ts.
export type Farben = Record<'grund' | 'sonne' | 'kante' | 'meer' | 'vorn', string>
export interface Art { klein?: boolean; rand?: boolean; einfarbig?: boolean }

const W = 1024
const z = (n: number) => String(Math.round(n * 10) / 10)
const flaeche = (f: string, x = -300, y = -300, b = 1624, h = 1624) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" fill="${f}"/>`
const kreis = (x: number, y: number, r: number, f: string) => `<circle cx="${x}" cy="${y}" r="${z(r)}" fill="${f}"/>`
/** Strahl nach oben als Vieleck: [Abstand von der Mitte, halbe Breite] vom Fuß bis zur Spitze */
type Umriss = [number, number][]
const vieleck = (u: Umriss, seite: 0 | 1 | -1 = 0) => {
  const [l, r] = [seite === 1 ? 0 : -1, seite === -1 ? 0 : 1]
  return `M${u.map(([y, b]) => `${z(b * l)} ${z(-y)}`).join('L')}L${[...u].reverse().map(([y, b]) => `${z(b * r)} ${z(-y)}`).join('L')}z`
}
/** Bündel zu je drei Strahlen, alle 45 Grad; nur was über dem Wasser steht */
const buendel = (x: number, y: number, haupt: Umriss, neben: Umriss, grad: number, f: string, dunkel?: string) => {
  let s = ''
  for (let a = -90; a <= 90; a += 45)
    for (const [d, u] of [[-grad, neben], [grad, neben], [0, haupt]] as const) {
      if (Math.abs(a + d) > 104) continue
      s += `<g transform="translate(${x} ${y}) rotate(${a + d})">${dunkel ? `<path d="${vieleck(u, -1)}" fill="${dunkel}"/><path d="${vieleck(u, 1)}" fill="${f}"/>` : `<path d="${vieleck(u)}" fill="${f}"/>`}</g>`
    }
  return s
}
/** Weiche Welle über die ganze Breite, darunter gefüllt */
const welle = (y: number, hoch: number, lang: number, ab: number, f: string) => {
  let d = `M${ab - 2 * lang} ${y}q${lang / 2} ${-hoch} ${lang} 0`
  for (let x = ab - lang; x < W + 400; x += lang) d += `t${lang} 0`
  return `<path d="${d}V1500H-600z" fill="${f}"/>`
}
/** Kantige Welle: flach ansteigend, steil abfallend */
const zacke = (y: number, hoch: number, lang: number, ab: number, f: string) => {
  let d = `M${ab - 2 * lang} ${y}`
  for (let x = ab - 2 * lang; x < W + 400; x += lang) d += `L${x + lang * 0.68} ${y - hoch}L${x + lang} ${y}`
  return `<path d="${d}V1500H-600z" fill="${f}"/>`
}

/* 1 Wie früher: schmale Flaggenstrahlen, zwei ruhige Wellen */
const frueher = (c: Farben, { klein }: Art) => {
  const [x, y, r] = [512, 616, 200]
  const d = klein ? 1.45 : 1
  return flaeche(c.grund) +
    buendel(x, y, [[r + 14, 40 * d], [r + 176, 26 * d], [r + 232, 0]], [[r + 14, 19 * d], [r + 150, 12 * d], [r + 176, 0]], klein ? 15.5 : 13.6, c.sonne) + kreis(x, y, r, c.sonne) +
    welle(y + 20, 62, 342, 0, c.meer) + welle(y + 190, 62, 342, 171, c.vorn)
}
/* 2 Klingen: dieselbe Sonne wie im neuen Intro, zweifarbig geknickt, kantige See */
const klingen = (c: Farben, { klein }: Art) => {
  const [x, y, r] = [512, 604, 206]
  const d = klein ? 1.3 : 1
  return flaeche(c.grund) +
    buendel(x, y, [[r + 26, 20 * d], [r + 100, 42 * d], [r + 318, 0]], [[r + 26, 13 * d], [r + 74, 27 * d], [r + 196, 0]], 14.5, c.sonne, c.kante) +
    kreis(x, y, r, c.sonne) + `<path d="M${x} ${y - r}A${r} ${r} 0 0 0 ${x} ${y + r}z" fill="${c.kante}"/>` +
    zacke(y + 34, 44, klein ? 342 : 256, 0, c.meer) + zacke(y + 190, 52, klein ? 342 : 256, 128, c.vorn)
}
/* 3 Papierschnitt: helle Fläche, breite Strahlenblöcke, die Sonne spiegelt sich in Streifen */
const papier = (c: Farben, { klein }: Art) => {
  const [x, y, r] = [512, 560, 196]
  // Je Bündel drei gerade Balken mit schräg geschnittenen Enden
  const [dick, luft, m] = klein ? [58, 12, 250] : [50, 15, 236]
  const balken = (dx: number, lang: number, s: number) => `M${dx - dick / 2} ${-(r + 40)}V${-(r + lang - (s < 0 ? 0 : 26) - (s ? 0 : 6))}${s ? '' : `L${dx} ${-(r + lang + 18)}`}L${dx + dick / 2} ${-(r + lang - (s > 0 ? 0 : 26) - (s ? 0 : 6))}V${-(r + 40)}z`
  let strahlen = ''
  for (let a = -90; a <= 90; a += 45) strahlen += `<path transform="translate(${x} ${y}) rotate(${a})" d="${balken(0, m, 0)}${balken(-dick - luft, m - 84, 1)}${balken(dick + luft, m - 84, -1)}" fill="${c.sonne}"/>`
  const streifen = (dy: number, h: number, b: number, dx = 0) => `<path d="M${x - b + dx} ${y + dy}H${x + b + dx - h * 0.9}L${x + b + dx} ${y + dy + h}H${x - b + dx + h * 0.9}z" fill="${c.sonne}"/>`
  return flaeche(c.grund) + strahlen + kreis(x, y, r, c.sonne) + flaeche(c.meer, -300, y + 26) +
    (klein ? streifen(96, 58, 200) + streifen(212, 58, 128) : streifen(84, 40, 218, 6) + streifen(160, 40, 168, -14) + streifen(236, 40, 116, 10) + streifen(312, 40, 60, -4))
}
/* 4 Großer Ausschnitt: Die Sonne füllt das Bild, die Strahlen laufen über den Rand, eine einzige große Welle */
const gross = (c: Farben, { klein }: Art) => {
  const [x, y, r] = [512, 690, 292]
  return flaeche(c.grund) +
    buendel(x, y, [[r + 40, klein ? 62 : 50], [r + 560, klein ? 118 : 98]], [[r + 40, klein ? 26 : 22], [r + 560, klein ? 54 : 46]], 14.6, c.sonne) + kreis(x, y, r, c.sonne) +
    `<path d="M-300 ${y + 40}C-60 ${y + 40} 60 ${y - 86} 262 ${y - 86}C470 ${y - 86} 560 ${y + 86} 770 ${y + 86}C930 ${y + 86} 1000 ${y + 10} 1324 ${y + 10}V1500H-300z" fill="${c.vorn}"/>` +
    `<path d="M-300 ${y + 116}C-60 ${y + 116} 60 ${y - 10} 262 ${y - 10}C470 ${y - 10} 560 ${y + 162} 770 ${y + 162}C930 ${y + 162} 1000 ${y + 86} 1324 ${y + 86}V1500H-300z" fill="${c.meer}"/>`
}

const GOLD = '#f0c14b'
export const NEUE = [
  { id: 'frueher', name: '1 · Wie früher', text: 'Schmale Strahlen wie auf der Flagge, zwei ruhige Wellen, Türkis und Creme.', bild: frueher, farben: { grund: '#0f5257', sonne: GOLD, kante: GOLD, meer: '#2f8a8c', vorn: '#f7efdc' } },
  { id: 'klingen', name: '2 · Klingen', text: 'Dieselbe Sonne wie im neuen Intro: spitz, zweifarbig, kantige See.', bild: klingen, farben: { grund: '#7b2632', sonne: '#f5d06a', kante: '#d9962f', meer: '#1b7a7f', vorn: '#0b3f45' } },
  { id: 'papier', name: '3 · Papierschnitt', text: 'Helle Fläche, breite Balkenstrahlen, die Sonne spiegelt sich in Streifen.', bild: papier, farben: { grund: '#f6ead0', sonne: '#d9743a', kante: '#d9743a', meer: '#0f5257', vorn: '#0f5257' } },
  { id: 'gross', name: '4 · Großer Ausschnitt', text: 'Die Sonne füllt das Bild, Strahlen bis zum Rand, eine große Welle. Matte Flaggenfarben.', bild: gross, farben: { grund: '#34568b', sonne: GOLD, kante: GOLD, meer: '#9b2f3a', vorn: '#f7efdc' } },
] as const satisfies { id: string; name: string; text: string; bild: (c: Farben, a: Art) => string; farben: Farben }[]

/** Einfarbig: dunkle Tinte auf Papier; das vordere Wasser bleibt durch einen hellen Saum von der Sonne getrennt */
const TINTE: Record<string, Farben> = Object.fromEntries(NEUE.map((e) => [e.id, { grund: '#ffffff', sonne: '#15292b', kante: '#15292b', meer: e.id === 'gross' ? '#15292b' : e.id === 'papier' ? '#ffffff' : '#ffffff', vorn: e.id === 'gross' ? '#ffffff' : '#15292b' }]))

export const neu = (id: string, art: Art = {}) => {
  const e = NEUE.find((n) => n.id === id)!
  const b = e.bild(art.einfarbig ? TINTE[id] : e.farben, art)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${W}">${art.rand ? `<g transform="translate(512 512) scale(0.82) translate(-512 -512)">${b}</g>` : b}</svg>`
}
