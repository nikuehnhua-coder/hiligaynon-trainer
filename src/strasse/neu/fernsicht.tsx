// Ganz hinten: die große Bergkette und der Kanlaon. Jeder Ort sieht, was man dort bei klarer Sicht wirklich sieht.
// Grundlage sind Lage und Höhe (km Luftlinie aus den Koordinaten): Kanlaon 2465 m (10,41 N 123,13 O), Mandalagan 1885 m
// (10,65 N 123,25 O), Mount Silay 1510 m, in Westpanay Madja-as 2117 m und Nangtud 2073 m. Von Cadiz und Sagay aus steht der
// Mandalagan genau vor dem Kanlaon, Sipalay und die Inseln im Norden (Estancia, Carles) liegen zu weit weg oder hinter Hügeln.
import { forwardRef, memo, useImperativeHandle, useRef, type ReactNode } from 'react'
import { mische, P, ton } from '../farben'
import { Fl, z, zufall } from '../bauten/teile'
import { DUNST, dunst, HORIZONT } from './ferne'
import { rausch } from './kontur'
import { glatt, raster } from './raster'

type Kettenart = 'negros' | 'mandalagan' | 'suednegros' | 'panay'
type Blick = 'west' | 'sued' | 'ost'
export interface Ausblick {
  /** Bergkette und ihre Höhe in Einheiten */
  kette?: [Kettenart, number]
  /** Entfernung in km, Blickrichtung, x = Platz des Gipfels ab Bildmitte (Handy, Desktop), hoch = um so viel angehoben */
  kanlaon?: { km: number; blick?: Blick; x?: [number, number]; hoch?: number }
}
const K = (km: number, hoch = 0, x: [number, number] = [118, 178], blick: Blick = 'west'): Ausblick['kanlaon'] => ({ km, hoch, x, blick })
/** Was von wo zu sehen ist. Schulen übernehmen den Ausblick des Halts davor */
const AUSBLICK: Record<string, Ausblick> = {
  // Iloilo City: über die Meerenge nach Osten auf das Rückgrat von Negros
  Jaro: { kette: ['negros', 146], kanlaon: K(71, 40, [84, 218]) }, Molo: { kette: ['negros', 142], kanlaon: K(72, 40) }, 'La Paz': { kette: ['negros', 146], kanlaon: K(69, 40) }, Mandurriao: { kette: ['negros', 144], kanlaon: K(72, 40, [-132, 226]) },
  Arevalo: { kette: ['negros', 140], kanlaon: K(74, 36) }, Lapuz: { kette: ['negros', 148], kanlaon: K(67, 40, [146, 236]) }, 'City Proper': { kette: ['negros', 146], kanlaon: K(69, 40, [-148, 244]) },
  // Panay: die westliche Bergkette kommt bis Janiuay immer näher, entlang der Südküste bis San Joaquin auch
  Pavia: { kette: ['panay', 128] }, 'Santa Barbara': { kette: ['panay', 138] }, Cabatuan: { kette: ['panay', 152] }, Janiuay: { kette: ['panay', 178] }, Passi: { kette: ['panay', 124] },
  Oton: { kette: ['panay', 128] }, Tigbauan: { kette: ['panay', 138] }, Guimbal: { kette: ['panay', 146] }, 'Miag-ao': { kette: ['panay', 158] }, 'San Joaquin': { kette: ['panay', 172] },
  Jordan: { kette: ['negros', 118], kanlaon: K(62, 30) }, Buenavista: { kette: ['negros', 120], kanlaon: K(63, 30) }, 'Nueva Valencia': { kette: ['negros', 116], kanlaon: K(65, 30) },
  Bacolod: { kette: ['mandalagan', 150], kanlaon: K(35, 26) }, Talisay: { kette: ['mandalagan', 164], kanlaon: K(40, 22) }, Silay: { kette: ['mandalagan', 170], kanlaon: K(46, 26) }, Victorias: { kette: ['mandalagan', 166], kanlaon: K(54, 30, undefined, 'ost') },
  Cadiz: { kette: ['mandalagan', 178] }, Sagay: { kette: ['mandalagan', 172] }, Escalante: { kette: ['mandalagan', 146], kanlaon: K(62, 30, undefined, 'ost') }, 'San Carlos': { kette: ['mandalagan', 124], kanlaon: K(32, 8, undefined, 'ost') },
  Bago: { kette: ['mandalagan', 122], kanlaon: K(35, 26) }, 'La Carlota': { kette: ['suednegros', 112], kanlaon: K(23) }, Himamaylan: { kette: ['suednegros', 128], kanlaon: K(45, 16, [32, 216], 'sued') }, Kabankalan: { kette: ['suednegros', 136], kanlaon: K(58, 22, undefined, 'sued') },
  Sipalay: {},
  // Capiz: dieselbe Kette von Osten, an der Küste weit weg, in Tapaz ganz nah
  'Roxas City': { kette: ['panay', 100] }, Panay: { kette: ['panay', 104] }, Pontevedra: { kette: ['panay', 106] }, Pilar: { kette: ['panay', 100] }, Mambusao: { kette: ['panay', 146] }, Sigma: { kette: ['panay', 138] }, Dao: { kette: ['panay', 134] }, Dumarao: { kette: ['panay', 134] }, Tapaz: { kette: ['panay', 180] },
  Pototan: { kette: ['panay', 126] }, Dingle: { kette: ['panay', 120] }, 'Barotac Nuevo': { kette: ['negros', 112], kanlaon: K(68, 34, [130, 178]) }, Dumangas: { kette: ['negros', 116], kanlaon: K(64, 34, [70, 232]) }, Anilao: { kette: ['negros', 114], kanlaon: K(73, 34) }, Banate: { kette: ['negros', 114], kanlaon: K(74, 34) }, 'Barotac Viejo': { kette: ['negros', 112], kanlaon: K(76, 34) }, Ajuy: { kette: ['negros', 112], kanlaon: K(85, 32, [130, 226]) }, Concepcion: { kette: ['negros', 104], kanlaon: K(88, 30) },
  Sara: {}, 'San Dionisio': {}, Estancia: {}, Carles: {},
}
export const ausblicke = (orte: string[]): Ausblick[] => {
  const l = orte.map((o) => AUSBLICK[o])
  return l.map((a, i) => a ?? l.slice(0, i).findLast(Boolean) ?? l.slice(i).find(Boolean) ?? {})
}

/* ---------------- Bergkörper ---------------- */

/** Rand eines Berges von oben nach unten: x nach außen, Höhe 0–1 */
type Rand = [number, number][]
const bei = (r: Rand, h: number) => {
  if (h >= r[0][1]) return r[0][0]
  const i = r.findIndex((p) => p[1] <= h)
  if (i < 1) return r[r.length - 1][0]
  const [[x0, h0], [x1, h1]] = [r[i - 1], r[i]]
  return x0 + ((x1 - x0) * (h0 - h)) / (h0 - h1 || 1)
}
/** Rippen fächern vom Gipfel auf, dazwischen Schluchten: links im Schatten, rechts in der Sonne. `g` = Höhe in Einheiten */
function koerper(l: Rand, r: Rand, g: number, saat: number, n: number, stark = 1) {
  const q = (i: number) => zufall(i * 2.7 + saat)
  /** u −1 linke Kante … 1 rechte Kante, h Höhe */
  const p = (u: number, h: number) => { const [a, b] = [bei(l, h), bei(r, h)]; return `${z((a + ((b - a) * (u + 1)) / 2) * g)} ${z(-h * g)}` }
  const strahl = (k: number) => -0.93 + (1.86 * (k + 0.5 + (q(k) - 0.5) * 0.55)) / n
  const facette = (k: number, v: number, breit: number, von: number, bis: number) => {
    const hs = Array.from({ length: 9 }, (_, i) => von - ((von - bis) * i) / 8)
    const grat = (i: number) => strahl(k) + (q(k * 9 + i) - 0.5) * 0.035 * stark * Math.min(1, i)
    return 'M' + hs.map((h, i) => p(grat(i), h)).join('L') + 'L' + [...hs].reverse().slice(0, -1).map((h, j) => { const i = 8 - j; return p(grat(i) + v * breit * Math.sin(Math.PI * Math.min(0.96, 0.1 + (i / 8) * 0.88)) * (0.75 + q(k * 5 + i) * 0.5), h) }).join('L') + 'z'
  }
  const reihe = (v: number, wahl: (u: number) => boolean, breit: number) => Array.from({ length: n }, (_, k) => k).filter((k) => wahl(strahl(k))).map((k) => facette(k, v, breit * (0.7 + q(k + 70) * 0.6), (k % 3 === 1 ? 0.6 : 0.95) - Math.abs(strahl(k)) * 0.1 - q(k + 30) * 0.22, 0.04 + q(k + 50) * 0.36)).join('')
  const flanke = (a: number, b: number, h0: number, h1: number) => { const hs = Array.from({ length: 14 }, (_, i) => h0 - ((h0 - h1) * i) / 13); return 'M' + hs.map((h) => p(b, h)).join('L') + 'L' + [...hs].reverse().map((h, i) => p(a + (q(i + 90) - 0.5) * 0.09, h)).join('L') + 'z' }
  return { q, p, reihe, flanke }
}

/* ---------------- Große Kette ---------------- */

const FERN = mische(P.blau.licht, P.petrol.licht, 0.34)
const BASIS = HORIZONT + 34
/** Gipfel des Kanlaon je Halt (Platz ab Bildmitte, Höhe), damit dort keine Wolke steht */
export const gipfel = (orte: string[], handy: boolean): ([number, number] | null)[] => ausblicke(orte).map(({ kanlaon: k }) => (k ? [(k.x ?? [118, 178])[handy ? 0 : 1], BASIS - GH * groesse(k.km) - (k.hoch ?? 0)] : null))
const KH = 180 // gezeichnete Höhe; die Station staucht sie
const SAAT: Record<Kettenart, number> = { negros: 3, mandalagan: 8, suednegros: 14, panay: 21 }
/** Ein breiter Berg der Kette: runder Gipfel, unruhige Flanken mit Schultern, mindestens dreimal so breit wie hoch */
const Kettenberg = ({ x, h, l, r, saat, d }: { x: number; h: number; l: number; r: number; saat: number; d: number }) => {
  const q = (i: number) => zufall(i * 4.3 + saat * 1.9)
  const rand = (v: number, b: number, k: number): Rand => {
    let vor = 1
    return Array.from({ length: 13 }, (_, i) => {
      const t = i / 12
      // Kosinus oben rund, unten lang auslaufend; Schultern, indem einzelne Stücke flacher fallen
      const soll = (0.5 + 0.5 * Math.cos(Math.PI * t ** 0.8)) * 0.72 + (1 - t) * 0.28
      vor = i ? Math.min(vor - 0.002, soll + (q(i + k) - 0.5) * 0.09 * Math.min(1, i / 2) * (i < 11 ? 1 : 0)) : 1
      return [(v * (0.03 + t) * b) / h, i === 12 ? 0 : Math.max(0.004, vor)]
    })
  }
  const [a, b] = [rand(-1, l, 0), rand(1, r, 30)]
  const { reihe, flanke } = koerper(a, b, h, saat, 9, 1.6)
  const f = (q1: number) => dunst(ton(FERN, q1, 1.12), d)
  const punkte = (e: Rand) => e.map(([u, v]) => `${z(u * h)} ${z(-v * h)}`)
  const hell = flanke(0.1, 1, 0.99, 0)
  return (
    <g transform={`translate(${z(x)} 0)`}>
      <path d={`M${punkte(a).reverse().join('L')}Q0 ${z(-h * 1.02)} ${punkte(b).join('L')}z`} fill={f(0)} />
      <Fl d={hell} f={f(0.05)} /><Fl d={reihe(-1, () => true, 0.15)} f={f(-0.085)} /><Fl d={reihe(1, (u) => u > -0.5, 0.11)} f={f(0.1)} />
      <g className="neu-glut"><path d={`M${punkte(a).reverse().join('L')}Q0 ${z(-h * 1.02)} ${punkte(b).join('L')}z`} fill="#6d5a92" opacity="0.4" /><Fl d={hell} f="#ffab74" o={0.55} /></g>
    </g>
  )
}
/** Die große Kette: hinten wenige hohe Berge, davor ein niedrigerer, etwas klarerer Zug; alles überlappt, dazwischen liegt Dunst */
const Grosskette = memo(function Grosskette({ von, bis, art }: { von: number; bis: number; art: Kettenart }) {
  const s = SAAT[art]
  const zug = (schritt: number, k: number, tief: number, hoch: number, breit: number, d: number) => raster(von, bis, schritt, s + k, 1, 260)
    .map((q) => ({ q, h: KH * (tief + (hoch - tief) * (0.62 * rausch(q.x, 380, s + k) + 0.38 * q.r)) }))
    .sort((a, b) => b.h - a.h)
    .map(({ q, h }) => <Kettenberg key={`${k}${q.i}`} x={q.x} h={h} l={breit * (0.8 + zufall(q.i * 7.1 + s) * 0.6)} r={breit * (0.8 + zufall(q.i * 3.7 + s) * 0.6)} saat={q.i * 11 + s * 5 + k} d={d} />)
  // durchgehender Grat dahinter: füllt die Sättel, damit keine einzelnen Hügel nebeneinander stehen
  const grat = (x: number) => KH * (0.5 + 0.2 * rausch(x, 260, s + 4) + 0.09 * rausch(x, 70, s + 6) + 0.03 * rausch(x, 17, s + 8))
  const punkte = Array.from({ length: Math.ceil((bis - von + 80) / 7) + 1 }, (_, i) => von - 40 + i * 7)
  return (
    <g>
      <path d={`M${z(von - 40)} 4L${punkte.map((x) => `${z(x)} ${z(-grat(x))}`).join('L')}V4z`} fill={dunst(ton(FERN, 0, 1.12), 0.54)} />
      <path d={`M${punkte.map((x) => `${z(x)} ${z(-grat(x))}`).join('L')}L${[...punkte].reverse().map((x) => `${z(x)} ${z(-Math.min(grat(x), grat(x + 26) - 3))}`).join('L')}z`} fill={dunst(ton(FERN, 0.08, 1.12), 0.52)} />
      {zug(178, 0, 0.6, 1, 330, 0.46)}
      <rect x={z(von - 40)} y={-KH * 0.62} width={z(bis - von + 80)} height={KH * 0.62 + 4} fill="url(#neu-fern)" opacity="0.7" />
      {zug(136, 2, 0.3, 0.58, 235, 0.36)}
      <rect x={z(von - 40)} y={-KH * 0.5} width={z(bis - von + 80)} height={KH * 0.5 + 4} fill="url(#neu-fern)" />
    </g>
  )
})
/** Flache Wolke, die am Hang hängt */
const schwade = (x: number, y: number, b: number, i: number, dick: number) => {
  const n = 7
  const oben = Array.from({ length: n + 1 }, (_, k) => { const u = k / n; return `${k ? 'L' : 'M'}${z(x + u * b)} ${z(y - Math.sin(Math.PI * u) ** 0.7 * dick * (0.55 + zufall(i * 3 + k * 1.3) * 0.7))}` }).join('')
  return `${oben.replace(/L([-\d.]+) ([-\d.]+)/g, (_, a, c) => `T${a} ${c}`).replace(/^M([-\d.]+) ([-\d.]+)T/, (_, a, c) => `M${a} ${c}Q${z(Number(a) + b * 0.04)} ${z(Number(c) - dick * 0.5)} `)}Q${z(x + b * 0.5)} ${z(y + dick * 0.34)} ${z(x)} ${z(y)}z`
}
/** Schwaden an den Hängen, in den Wolkenfarben der Tageszeit */
const Hangwolken = ({ von, bis, s, h }: { von: number; bis: number; s: number; h: number }) => {
  const l = raster(von, bis, 210, s + 2, 0.8, 90)
  return <g><Fl d={l.map((q) => schwade(q.x, -h * (0.3 + q.r * 0.26), 58 + q.r * 50, q.i, 6 + q.r * 4)).join('')} f="var(--wolke-2)" o={0.8} /><Fl d={l.map((q) => schwade(q.x + 12, -h * (0.3 + q.r * 0.26) - 1.6, 34 + q.r * 26, q.i + 9, 5)).join('')} f="var(--wolke-3)" o={0.9} /></g>
}

/* ---------------- Kanlaon ---------------- */

const GH = 236 // gezeichnete Höhe
/** Umriss je Blickrichtung, Gipfel bei (0, 1): x nach außen, Höhe 0–1. Breites Massiv mit langen Flanken; neben dem aktiven Krater
 *  liegt nördlich die flache Schulter der alten Caldera (von Westen links, von Osten rechts), von Süden verdeckt der Kegel sie halb */
const WEST: { l: Rand; r: Rand } = {
  l: [[-0.05, 0.99], [-0.09, 0.945], [-0.15, 0.875], [-0.2, 0.842], [-0.29, 0.832], [-0.4, 0.846], [-0.47, 0.825], [-0.56, 0.745], [-0.69, 0.63], [-0.8, 0.56], [-0.95, 0.5], [-1.14, 0.385], [-1.42, 0.255], [-1.8, 0.13], [-2.3, 0.04], [-2.8, 0]],
  r: [[0.08, 1], [0.12, 0.95], [0.2, 0.862], [0.31, 0.75], [0.43, 0.645], [0.53, 0.595], [0.65, 0.56], [0.8, 0.46], [1.02, 0.335], [1.32, 0.215], [1.72, 0.11], [2.25, 0.03], [2.8, 0]],
}
const spiegel = (q: { l: Rand; r: Rand }) => ({ l: q.r.map(([x, h]): [number, number] => [-x, h]), r: q.l.map(([x, h]): [number, number] => [-x, h]) })
const SUED: { l: Rand; r: Rand } = {
  l: [[-0.06, 1], [-0.115, 0.94], [-0.18, 0.855], [-0.25, 0.815], [-0.35, 0.8], [-0.43, 0.735], [-0.57, 0.6], [-0.75, 0.46], [-0.9, 0.32], [-1.25, 0.19], [-1.7, 0.08], [-2.4, 0]],
  r: [[0.06, 0.975], [0.11, 0.915], [0.21, 0.8], [0.34, 0.68], [0.46, 0.615], [0.6, 0.53], [0.82, 0.365], [1.1, 0.215], [1.5, 0.11], [2, 0.03], [2.5, 0]],
}
const UMRISS: Record<Blick, { l: Rand; r: Rand }> = { west: WEST, ost: spiegel(WEST), sued: SUED }
const umrissVon = (blick: Blick) => {
  const { l, r } = UMRISS[blick]
  const s = blick === 'west' ? 1 : blick === 'ost' ? 5 : 9
  const rauh = (e: Rand, i0: number) => e.map(([x, h], i) => `${z((x + (zufall((i + i0) * 2.7 + s) - 0.5) * 0.012) * GH)} ${z(-h * GH)}`)
  return { links: rauh(l, 0), rechts: rauh(r, 40), weg: `M${rauh(l, 0).reverse().join('L')}L${z(-0.008 * GH)} ${z(-0.955 * GH)}L${z(0.035 * GH)} ${z(-0.95 * GH)}L${rauh(r, 40).join('L')}z` }
}
export const Kanlaon = memo(function Kanlaon({ blick }: { blick: Blick }) {
  const { l, r } = UMRISS[blick]
  const { q, p, reihe, flanke } = koerper(l, r, GH, blick === 'west' ? 1 : blick === 'ost' ? 5 : 9, 12)
  const f = (hell: number, d = 0.16) => dunst(ton(mische(P.blau.grund, P.petrol.licht, 0.36), 0.1 + hell, 0.92), d)
  const { links, rechts, weg } = umrissVon(blick)
  const licht = flanke(0.16, 1, 0.985, 0)
  return (
    <g>
      <path d={weg} fill={f(0)} />
      <Fl d={licht} f={f(0.07)} />
      <Fl d={flanke(-1, -0.42, 1, 0)} f={f(-0.055)} />
      {/* kahler, aschgrauer Gipfel mit ausgefranstem Rand */}
      <Fl d={'M' + Array.from({ length: 19 }, (_, i) => p(-1 + i / 9, 0.72 + q(i + 200) * 0.13 - (i % 2) * 0.09)).join('L') + `L${rechts.filter((_, i) => r[i][1] > 0.78).reverse().join('L')}L${z(0.035 * GH)} ${z(-0.95 * GH)}L${z(-0.008 * GH)} ${z(-0.955 * GH)}L${links.filter((_, i) => l[i][1] > 0.78).join('L')}z`} f={dunst(mische(P.terra.licht, P.blau.licht, 0.62), 0.2)} o={0.55} />
      <Fl d={reihe(-1, () => true, 0.1)} f={f(-0.1)} o={0.85} />
      <Fl d={reihe(1, (u) => u > -0.35, 0.074)} f={f(0.135)} o={0.9} />
      <g className="neu-glut"><path d={weg} fill="#5d4c86" opacity="0.5" /><Fl d={licht} f="#ff9f63" o={0.55} /><Fl d={reihe(1, (u) => u > -0.35, 0.074)} f="#ffc58c" /></g>
      {/* Krater: eingesunkener Rand, dunkle Innenwand */}
      <path d={`M${z(l[0][0] * GH)} ${z(-l[0][1] * GH)}L${z(-0.008 * GH)} ${z(-0.955 * GH)}L${z(0.035 * GH)} ${z(-0.95 * GH)}L${z(r[0][0] * GH)} ${z(-r[0][1] * GH)}L${z(0.052 * GH)} ${z(-0.93 * GH)}L${z(0.01 * GH)} ${z(-0.915 * GH)}L${z(-0.03 * GH)} ${z(-0.945 * GH)}z`} fill={f(-0.17, 0.1)} />
      <rect x={-2.7 * GH} y={-0.5 * GH} width={5.4 * GH} height={0.5 * GH + 3} fill="url(#neu-fern)" />
    </g>
  )
})
/** Feine Dampffahne: steigt aus dem Krater und zieht mit dem Wind nach rechts */
const Dampf = () => <><Fl d={schwade(-0.98 * GH, -0.36 * GH, 92, 3, 8) + schwade(0.5 * GH, -0.42 * GH, 74, 8, 7)} f="var(--wolke-2)" o={0.8} /><Fl d={schwade(-0.9 * GH, -0.367 * GH, 56, 5, 6) + schwade(0.55 * GH, -0.427 * GH, 44, 11, 5)} f="var(--wolke-3)" o={0.9} /><g transform={`translate(${z(0.012 * GH)} ${z(-0.955 * GH)})`}><path className="neu-dampf" d="M-3 1q-5 -9 1 -15q-2 -9 8 -12q5 -8 15 -7q9 -6 21 -3q13 -4 27 1q-14 1 -24 5q-12 -1 -19 5q-10 0 -13 7q-7 2 -8 9q-4 4 -3 10z" fill="var(--wolke-3)" opacity="0.8" /><path d="M-1 1q-2 -8 3 -13q1 -7 9 -9q5 -6 14 -5q-9 3 -11 8q-8 2 -9 9q-4 4 -3 10z" fill="var(--wolke-2)" opacity="0.75" /></g></>

/* ---------------- Ebene ---------------- */

/** Größe nach Entfernung: 23 km = volle Höhe */
export const groesse = (km: number) => (23 / km) ** 0.52
export interface FernsichtGriff { zeige: (u: number, seite: number) => void }
interface Props { orte: string[]; breite: number; abstand: number; s: number; oben: number; handy: boolean }
const F = 0.09
/** `zeige(u, …)`: u = Kamera in Halten. Gleiche Ketten benachbarter Halte sind ein Bild; andere blenden im Dunst über */
export const Fernsicht = memo(forwardRef<FernsichtGriff, Props>(function Fernsicht({ orte, breite, abstand, s, oben, handy }, ref) {
  const l = ausblicke(orte)
  const gruppen: { art: Kettenart; a: number; b: number }[] = []
  l.forEach((q, i) => { const g = gruppen.at(-1); if (q.kette && g?.art === q.kette[0] && g.b === i - 1) g.b = i; else if (q.kette) gruppen.push({ art: q.kette[0], a: i, b: i }) })
  const blicke = [...new Set(l.flatMap((q) => (q.kanlaon ? [q.kanlaon.blick ?? 'west'] : [])))]
  const el = useRef(new Map<string, HTMLElement>())
  const merke = (n: string) => (e: HTMLElement | null) => { if (e) el.current.set(n, e); else el.current.delete(n) }
  const dunstEl = useRef(new Map<string, SVGSVGElement>())
  const mitte = breite / 2
  const basis = (BASIS - oben) * s
  useImperativeHandle(ref, () => ({
    zeige: (u, seite) => {
      const i = Math.floor(u)
      const [a, b, t] = [l[i] ?? {}, l[Math.min(l.length - 1, i + 1)] ?? {}, glatt((u - i - 0.15) / 0.7)]
      const setze = (n: string, x: number, y: number, sx: number, sy: number, da: number) => {
        const e = el.current.get(n)
        if (!e) return
        e.style.opacity = da.toFixed(3)
        e.style.visibility = da < 0.004 ? 'hidden' : 'visible'
        if (da >= 0.004) e.style.transform = `translate3d(${(x * s + seite).toFixed(2)}px, ${(basis - y * s).toFixed(2)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`
      }
      gruppen.forEach((g, k) => {
        const h = (q: Ausblick, j: number) => (q.kette && j >= g.a && j <= g.b ? q.kette[1] : 0)
        const [ha, hb] = [h(a, i), h(b, Math.min(l.length - 1, i + 1))]
        const da = (ha ? 1 - t : 0) + (hb ? t : 0)
        setze(`k${k}`, mitte - (u - g.a) * abstand * F, 0, 1, ((ha || hb) + ((hb || ha) - (ha || hb)) * t) / KH, da)
      })
      const [ka, kb] = [a.kanlaon, b.kanlaon]
      for (const w of blicke) {
        const da = (ka && (ka.blick ?? 'west') === w ? 1 - t : 0) + (kb && (kb.blick ?? 'west') === w ? t : 0)
        const [p, q] = [ka ?? kb, kb ?? ka]
        if (!p || !q) { setze(w, 0, 0, 1, 1, 0); continue }
        const m = (f: (k: NonNullable<typeof p>) => number) => f(p) + (f(q) - f(p)) * t
        const g = m((k) => groesse(k.km))
        // je weiter weg, desto mehr Luft davor
        const luft = dunstEl.current.get(w)
        if (luft) luft.style.opacity = m((k) => Math.max(0, Math.min(0.5, (k.km - 25) * 0.0095))).toFixed(3)
        // Wechselt der freie Platz auf die andere Seite, verschwindet er kurz im Dunst, statt quer über den Himmel zu gleiten
        const [xa, xb] = [p, q].map((k) => (k.x ?? [118, 178])[handy ? 0 : 1])
        const weit = Math.abs(xa - xb) > 70
        const x = weit ? (t < 0.5 ? xa : xb) : xa + (xb - xa) * t
        setze(w, mitte + x - (u - Math.round(u)) * 14, m((k) => k.hoch ?? 0), g, g, weit ? da * Math.abs(2 * t - 1) : da)
      }
    },
  }))
  const svg = (k: ReactNode, i: number, r?: (e: SVGSVGElement | null) => void) => <svg key={i} ref={r} className={i === 2 ? undefined : 'neu-bild'} width={1} height={1} aria-hidden="true"><g transform={`scale(${s})`}>{k}</g></svg>
  return (
    <div className="neu-fernsicht">
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><defs><linearGradient id="neu-fern" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={DUNST} stopOpacity="0" /><stop offset="1" stopColor={DUNST} stopOpacity="0.82" /></linearGradient></defs></svg>
      {gruppen.map((g, k) => { const [von, bis] = [-mitte - 30, mitte + 30 + (g.b - g.a + 1) * abstand * F]; return <div key={`${g.art}${g.a}`} ref={merke(`k${k}`)} data-fern={g.art}>{svg(<Grosskette von={von - abstand * F} bis={bis} art={g.art} />, 0)}{svg(<Hangwolken von={von} bis={bis} s={SAAT[g.art] + g.a} h={KH} />, 2)}</div> })}
      {blicke.map((w) => <div key={w} ref={merke(w)} data-fern="kanlaon">{svg(<Kanlaon blick={w} />, 0)}{svg(<path d={umrissVon(w).weg} fill={DUNST} />, 1, (e) => { if (e) dunstEl.current.set(w, e) })}{svg(<Dampf />, 2)}</div>)}
    </div>
  )
}))
