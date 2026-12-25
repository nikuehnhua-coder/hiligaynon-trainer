// Wolken: Haufen, Türme, Bänke, Schäfchen und Schleier. Jede hat ihre eigene Form aus dem Platz am Himmel; vorn groß, über den
// Bergen klein und blass. Licht kommt von oben rechts, Schatten liegt unten links und in den Falten. Farben folgen der Uhr
// (--wolke-0 … --wolke-4 in SzeneNeu.tsx).
import { memo } from 'react'
import { Fl, reihe, z, zufall } from '../bauten/teile'
import { HORIZONT } from './ferne'

type Art = 'haufen' | 'turm' | 'bank' | 'doppel' | 'keil' | 'flach'
type Ball = [number, number, number]
const T = (n: number) => `var(--wolke-${n})`

/** Umriss von oben: Glocken [Mitte, Breite, Höhe] in Anteilen der Wolkenbreite */
const GLOCKEN: Record<Art, [number, number, number][]> = {
  haufen: [[0.46, 0.2, 0.3], [0.74, 0.13, 0.17], [0.2, 0.12, 0.14]],
  turm: [[0.5, 0.2, 0.46], [0.3, 0.15, 0.26], [0.74, 0.14, 0.22]],
  bank: [[0.32, 0.13, 0.13], [0.6, 0.16, 0.17], [0.84, 0.09, 0.09]],
  doppel: [[0.28, 0.13, 0.27], [0.68, 0.15, 0.35], [0.48, 0.12, 0.14]],
  keil: [[0.68, 0.16, 0.33], [0.42, 0.17, 0.2], [0.18, 0.13, 0.09]],
  flach: [[0.5, 0.26, 0.13]],
}
/** Höhe je Art über der Unterseite, für den Abstand zum oberen Bildrand */
const HOCH: Record<Art, number> = { haufen: 0.44, turm: 0.62, bank: 0.28, doppel: 0.5, keil: 0.46, flach: 0.22 }

const oval = (x: number, y: number, rx: number, ry = rx) => `M${z(x - rx)} ${z(y)}a${z(rx)} ${z(ry)} 0 1 0 ${z(2 * rx)} 0a${z(rx)} ${z(ry)} 0 1 0 ${z(-2 * rx)} 0z`
/** langgezogener Streif, an beiden Enden spitz auslaufend und leicht geschwungen */
export const streif = (x: number, y: number, b: number, h: number, bogen = 0) => `M${z(x)} ${z(y)}C${z(x + b * 0.28)} ${z(y - h + bogen * 0.7)} ${z(x + b * 0.66)} ${z(y - h * 0.8 + bogen)} ${z(x + b)} ${z(y + bogen)}C${z(x + b * 0.7)} ${z(y + h * 0.35 + bogen)} ${z(x + b * 0.3)} ${z(y + h * 0.5 + bogen * 0.6)} ${z(x)} ${z(y)}z`

/** Eine Wolke; (x, y) = linkes Ende der Unterseite, b = Breite */
const Wolke = memo(function Wolke({ x, y, b, saat, art }: { x: number; y: number; b: number; saat: number; art: Art }) {
  const q = (i: number) => zufall(saat * 2.17 + i * 5.3)
  const glocken = GLOCKEN[art].map(([m, w, h], i): [number, number, number] => [m + (q(i) - 0.5) * 0.1, w * (0.88 + q(i + 3) * 0.26), h * (0.84 + q(i + 6) * 0.34)])
  const spiegel = q(9) > 0.5
  const huelle = (t: number) => { const u = spiegel ? 1 - t : t; const rand = Math.min(1, Math.min(t, 1 - t) / 0.16); return (0.05 + glocken.reduce((s, [m, w, h]) => Math.max(s, h * Math.exp(-(((u - m) / w) ** 2))), 0)) * (0.3 + 0.7 * Math.sqrt(rand)) }
  // Ballen auf dem Umriss: am Gipfel groß, zu den Enden klein; jeder überlappt den nächsten, keiner hängt frei
  const oben: Ball[] = []
  for (let t = 0.07, i = 0; t < 0.92 && i < 24; i++) {
    const h = huelle(t)
    const r = Math.max(t < 0.12 || t > 0.88 ? 0.022 : 0.034, Math.min(0.125, h * (0.34 + q(i + 20) * 0.16)))
    oben.push([t, -Math.max(r * 0.5, h - r), r])
    t += r * (0.92 + q(i + 40) * 0.36)
  }
  // steile Flanken auffüllen, damit kein Ballen wie eine Kugel obenauf sitzt
  for (let i = oben.length - 1; i > 0; i--) {
    const [a, c] = [oben[i - 1], oben[i]]
    const k = Math.floor(Math.hypot(a[0] - c[0], a[1] - c[1]) / (Math.min(a[2], c[2]) * 0.95))
    for (let j = 1; j <= k; j++) { const u = j / (k + 1); oben.splice(i, 0, [a[0] + (c[0] - a[0]) * (1 - u), a[1] + (c[1] - a[1]) * (1 - u), (a[2] + (c[2] - a[2]) * (1 - u)) * (0.84 + q(i * 3 + j) * 0.2)]) }
  }
  // kleinere Ballen davor, in halber Höhe
  const vorn: Ball[] = reihe(art === 'flach' ? 2 : art === 'bank' ? 5 : 6, (i) => { const t = 0.14 + ((i + 0.2 + q(i + 60) * 0.6) / (art === 'flach' ? 2 : art === 'bank' ? 5 : 6)) * 0.74; const h = huelle(t); return [t, -h * (0.3 + q(i + 70) * 0.26), Math.min(0.1, h * (0.27 + q(i + 80) * 0.12))] })
  const px = (t: number) => x + t * b
  const o = ([t, c, r]: Ball, dx = 0, dy = 0, f = 1, flach = 1) => oval(px(t + dx * r), y + (c + dy * r) * b, r * b * f, r * b * f * flach)
  const koerper = `M${z(px(0.05))} ${z(y)}` + oben.map(([t, c]) => `L${z(px(t))} ${z(y + c * b)}`).join('') + `L${z(px(0.95))} ${z(y)}z`
  // Unterseite: flache, ungleiche Bögen, zu den Enden angehoben
  const n = Math.max(4, Math.round(b / 17))
  const unten = reihe(n, (i): [number, number, number, number] => { const t = 0.09 + ((i + 0.5 + (q(i + 90) - 0.5) * 0.5) / n) * 0.82; const mitte = 1 - Math.abs(t - 0.5) * 2; return [t, -0.012 + (q(i + 100) - 0.5) * 0.018 - (1 - mitte) * 0.012, (0.5 / n) * (1.25 + q(i + 110) * 0.8), 0.022 + mitte * 0.016 + q(i + 120) * 0.012] })
  const bogen = (dy: number, f: number, g: number) => unten.map(([t, c, rx, ry]) => oval(px(t), y + (c + dy) * b, rx * b * f, ry * b * g)).join('')
  /** Schattenband der Unterseite mit welliger Oberkante; `k` = Anteil der Höhe */
  const band = (k: number, links: number, rechts: number, s: number) => {
    const m = Math.max(4, Math.round((b * (rechts - links)) / 15))
    const p = (i: number): [number, number] => { const t = links + ((rechts - links) * i) / m; return [px(t), y - Math.min(0.32, huelle(t)) * b * k * (0.7 + q(i + s) * 0.6) * (i === 0 || i === m ? 0.1 : 1)] }
    return `M${z(p(0)[0])} ${z(y)}` + reihe(m, (i) => { const [[ax, ay], [bx, by]] = [p(i), p(i + 1)]; return `${i ? '' : `L${z(ax)} ${z(ay)}`}Q${z((ax + bx) / 2)} ${z(Math.min(ay, by) - b * 0.026)} ${z(bx)} ${z(by)}` }).join('') + `L${z(p(m)[0])} ${z(y)}` + reihe(4, (i) => { const [ax, bx] = [p(m)[0], p(0)[0]]; const e = (k: number) => ax + ((bx - ax) * k) / 4 + (k % 4 ? (q(k + s) - 0.5) * b * 0.06 : 0); return `Q${z((e(i) + e(i + 1)) / 2)} ${z(y + b * (0.018 + q(i + s + 7) * 0.02))} ${z(e(i + 1))} ${z(y)}` }).join('') + 'z'
  }
  const vonHinten = [...oben].sort((c, d) => c[1] - d[1])
  // Ballen, die sich nicht berühren, teilen sich eine Schicht; wer einen anderen überdeckt, kommt in eine spätere
  const schichten: Ball[][] = []
  const lage = new Map<Ball, number>()
  for (const c of vonHinten) {
    let k = 0
    for (const [d, m] of lage) if (Math.hypot(c[0] - d[0], c[1] - d[1]) < (c[2] + d[2]) * 1.02) k = Math.max(k, m + 1)
    lage.set(c, k)
    ;(schichten[k] ??= []).push(c)
  }
  const gross = [...oben].sort((c, d) => d[2] - c[2])
  return (
    <g>
      <Fl d={koerper + oben.map((c) => o(c)).join('') + bogen(0, 1, 1)} f={T(2)} />
      {schichten.map((l, i) => <g key={i}><Fl d={l.map((c) => o(c, -0.03, 0.03, 0.97)).join('')} f={T(1)} /><Fl d={l.map((c) => o(c, 0.1, -0.07, 0.9)).join('')} f={T(3)} /></g>)}
      <Fl d={gross.slice(0, 5).map((c) => o(c, 0.3, -0.3, 0.56)).join('')} f={T(4)} />
      {/* Nachbarn abwechselnd in zwei Gruppen, so bleiben ihre Falten sichtbar und es sind trotzdem nur wenige Pfade */}
      {[1, 0].map((g) => { const l = vorn.filter((_, i) => i % 2 === g); const alle = (dx: number, dy: number, f: number) => l.map((c) => o(c, dx, dy, f)).join(''); return <g key={g}><Fl d={alle(-0.13, 0.12, 1.02)} f={T(1)} /><Fl d={alle(0, 0, 1)} f={T(2)} /><Fl d={alle(0.13, -0.12, 0.84)} f={T(3)} /><Fl d={alle(0.3, -0.3, 0.42)} f={T(4)} /></g> })}
      <Fl d={band(0.36, 0.05, 0.93, 130)} f={T(1)} /><Fl d={bogen(0.001, 1.01, 1.02)} f={T(1)} />
      <Fl d={band(0.13, 0.1, 0.8, 150)} f={T(0)} o={0.7} />
      {/* abgelöste Fetzen: flach und ausgefranst, nie eine Kugel */}
      {b > 90 && q(12) > 0.45 && <Fl d={streif(px(q(13) > 0.5 ? 0.98 : -0.2), y - b * (0.05 + q(14) * 0.08), b * 0.2, b * 0.03) + streif(px(q(13) > 0.5 ? 1.03 : -0.14), y - b * (0.02 + q(14) * 0.08), b * 0.16, b * 0.022)} f={T(2)} />}
    </g>
  )
})

/** Zug kleiner, flacher Wölkchen, zu einer Seite hin dünner */
const Schaefchen = ({ x, y, b, saat }: { x: number; y: number; b: number; saat: number }) => {
  const q = (i: number) => zufall(saat * 1.7 + i * 3.9)
  // jede Herde anders: Neigung, Zahl der Reihen und Größe wechseln, in der Mitte dicht und groß, außen klein
  const [reihen, schief, dicht] = [2 + Math.floor(q(90) * 3), (q(91) - 0.5) * 0.34, 0.8 + q(92) * 0.4]
  const l = reihe(14, (i) => { const [r, c] = [i % reihen, Math.floor(i / reihen)]; const u = (c + 0.5) / Math.ceil(14 / reihen); const w = b * dicht * (0.06 + q(i) * 0.13) * (0.55 + 0.75 * Math.sin(Math.PI * Math.min(0.95, u * 0.8 + 0.16))); return { x: x + u * b + r * b * 0.05 + (q(i + 20) - 0.5) * b * 0.13, y: y + r * b * 0.09 + (u - 0.5) * b * schief + (q(i + 40) - 0.5) * b * 0.06, w } }).filter((_, i) => q(i + 60) > 0.14)
  const lage = (dx: number, dy: number, f: number) => l.map((p, i) => reihe(3, (k) => oval(p.x + (k - 1) * p.w * 0.3 + dx * p.w, p.y - (k === 1 ? p.w * 0.07 : 0) + dy * p.w, p.w * (0.25 + q(i * 3 + k) * 0.09) * f, p.w * (k === 1 ? 0.17 : 0.12) * f)).join('')).join('')
  return <g><Fl d={lage(0, 0.03, 1)} f={T(1)} /><Fl d={lage(0.02, -0.02, 0.9)} f={T(3)} /><Fl d={lage(0.06, -0.05, 0.5)} f={T(4)} /></g>
}
/** Federwolke: wenige lange Fasern, die sich an einer Seite aufbiegen */
const Schleier = ({ x, y, b, saat }: { x: number; y: number; b: number; saat: number }) => {
  const q = (i: number) => zufall(saat * 2.3 + i * 4.7)
  return <g opacity="0.75"><Fl d={reihe(5, (i) => streif(x + i * b * 0.13 + q(i) * b * 0.1, y + i * 5.500 - q(i + 3) * 4, b * (0.5 + q(i + 6) * 0.4), 2.4 + q(i + 9) * 1.8, -8 - i * 1.500)).join('')} f={T(2)} /><Fl d={reihe(3, (i) => streif(x + b * 0.18 + i * b * 0.17, y - 1 + i * 6, b * (0.3 + q(i + 2) * 0.26), 1.7, -6 - i * 2)).join('')} f={T(4)} /></g>
}

/** Reihenfolge der großen Wolken je Linie; Nachbarn haben immer verschiedene Formen */
const FOLGE: (Art | 'schaefchen' | 'schleier')[][] = [
  ['haufen', 'schleier', 'doppel', 'bank', 'keil', 'schaefchen', 'turm', 'flach'],
  ['turm', 'bank', 'schleier', 'keil', 'haufen', 'flach', 'doppel', 'schaefchen'],
  ['bank', 'doppel', 'schleier', 'flach', 'turm', 'keil', 'schaefchen', 'haufen'],
  ['schaefchen', 'keil', 'bank', 'haufen', 'schleier', 'doppel', 'flach', 'turm'],
  ['doppel', 'schaefchen', 'turm', 'schleier', 'bank', 'haufen', 'keil', 'flach'],
  ['keil', 'schleier', 'haufen', 'schaefchen', 'doppel', 'flach', 'bank', 'turm'],
]
const BREIT = { haufen: 150, turm: 132, bank: 196, doppel: 164, keil: 152, flach: 96, schaefchen: 160, schleier: 190 }
const mod = (a: number, n: number) => ((a % n) + n) % n

/** `oben` = oberster sichtbarer Punkt: Jede Wolke bleibt ganz darunter */
export function Wolken({ von, bis, linie, oben, frei = [] }: { von: number; bis: number; linie: number; oben: number; /** Gipfel, um die herum keine Wolke steht */ frei?: [number, number][] }) {
  const folge = FOLGE[(linie - 1) % 6]
  const im = (schritt: number, rand: number) => reihe(Math.ceil((bis - von + 2 * rand) / schritt) + 1, (k) => Math.floor((von - rand) / schritt) + k)
  const spanne = HORIZONT - 120 - (oben + 14)
  // Über den Bergen klein und blass, dann die großen in wechselnder Höhe
  const fern = im(118, 90).filter((i) => zufall(i * 3.3 + linie * 5) > 0.3).map((i) => ({ i, x: i * 118 + zufall(i * 5.1 + linie) * 60, y: HORIZONT - 66 - zufall(i * 7.7 + linie) * 40, b: 34 + zufall(i * 2.9 + linie) * 34, art: (['bank', 'haufen', 'flach', 'doppel', 'keil'] as const)[mod(i * 3 + linie, 5)] }))
  const nah = im(172, 260).map((i) => {
    const art = folge[mod(i, 8)]
    const g = (0.72 + zufall(i * 3.7 + linie * 2) * 0.62) * Math.min(1, 0.55 + spanne / 520)
    const b = BREIT[art] * g
    const h = art === 'schaefchen' || art === 'schleier' ? 12 : HOCH[art] * b
    const stufe = [0.62, 0.12, 0.84, 0.34][mod(i, 4)] + (zufall(i * 6.1 + linie) - 0.5) * 0.2 + (art === 'flach' || art === 'schaefchen' ? 0.4 : 0) // dünne Wolken nicht quer vor Sonne und Mond
    return { i, art, b, x: i * 172 + (zufall(i * 4.3 + linie * 3) - 0.5) * 54, y: oben + 14 + h + Math.max(0, Math.min(1, stufe)) * Math.max(0, spanne - h) }
  }).flatMap((w) => {
    // Am Gipfel des Kanlaon: Wolke höher hängen, und wo kein Platz ist, weglassen
    const g = frei.find(([x, y]) => w.x < x + 96 && w.x + w.b > x - 78 && w.y > y - 46)
    if (!g) return [w]
    const h = w.art === 'schaefchen' || w.art === 'schleier' ? 12 : HOCH[w.art] * w.b
    return g[1] - 50 - h > oben + 8 ? [{ ...w, y: g[1] - 50 }] : []
  })
  // nur, was wirklich in diesen Abschnitt ragt: sonst stünde jede Wolke mehrfach da
  const drin = (w: { x: number; b: number }) => w.x + w.b * 1.65 > von && w.x - w.b * 0.45 < bis
  return (
    <g>
      <g opacity="0.62">{fern.filter(drin).filter((w) => !frei.some(([x, y]) => w.x < x + 90 && w.x + w.b > x - 70 && w.y - w.b * 0.4 < y + 70)).map((w) => <Wolke key={w.i} x={w.x} y={w.y} b={w.b} saat={w.i * 13 + linie * 71 + 5} art={w.art} />)}</g>
      {nah.filter(drin).map((w) => { const p = { x: w.x, y: w.y, b: w.b, saat: w.i * 9 + linie * 400 }; return w.art === 'schaefchen' ? <Schaefchen key={w.i} {...p} /> : w.art === 'schleier' ? <Schleier key={w.i} {...p} /> : <Wolke key={w.i} {...p} art={w.art} /> })}
    </g>
  )
}
