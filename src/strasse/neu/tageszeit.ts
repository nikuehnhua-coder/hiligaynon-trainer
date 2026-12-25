// Licht nach der Uhr des Geräts: Himmelsfarben, Sonne oder Mond, Farbschleier über der Szene, Stärke der Lampen.
// Zwischen den Stützstellen wird weich gemischt. Die Sonne bleibt rechts, weil alle Schatten nach links fallen.
import { mische } from '../farben'
import { glatt } from './raster'

export interface Licht {
  himmel: [string, string, string, string]
  /** Wolken: Schatten, Grund, Licht */
  wolken: [string, string, string]
  /** Szene: Helligkeit, Sättigung, Wärme (CSS-Filter) */
  bild: [number, number, number]
  /** hauchdünner Farbton über allem und seine Deckkraft */
  hauch: string
  dunst: number
  /** 0 = Lampen aus, 1 = Nacht */
  lampen: number
  /** Höhe des Gestirns 0 (Horizont) bis 1 (hoch) und Farbe */
  hoehe: number
  sonne: string
  mond: number
  sterne: number
}
const L = (himmel: Licht['himmel'], wolken: Licht['wolken'], bild: Licht['bild'], hauch: string, dunst: number, lampen: number, hoehe: number, sonne: string, mond = 0, sterne = 0): Licht => ({ himmel, wolken, bild, hauch, dunst, lampen, hoehe, sonne, mond, sterne })

const NACHT = L(['#1d3a63', '#2d5583', '#4b78a0', '#7ba0b6'], ['#5f82a4', '#7d9db8', '#9db9cb'], [0.5, 0.74, 0], '#20407e', 0.2, 1, 0.86, '#f6efd2', 1, 1)
const MORGENROT = L(['#6fa3cf', '#a9c6d8', '#f3cdb0', '#fbdf9f'], ['#d9b9b4', '#f6dcc8', '#fff0d8'], [0.92, 0.96, 0.16], '#f7a58a', 0.1, 0.4, 0.1, '#ffe2a0')
const MORGEN = L(['#63b6da', '#9dd5e4', '#d3ebdf', '#f6ecca'], ['#d8e4e2', '#f4f3e8', '#fffdf4'], [1, 1, 0.04], '#ffd9a0', 0.04, 0, 0.42, '#fff0b8')
const MITTAG = L(['#55b2d6', '#8fd0e2', '#c4e7e4', '#ecefd6'], ['#d3e6e8', '#eef5f0', '#fdfcf5'], [1, 1, 0], '#ffffff', 0, 0, 0.9, '#fff6da')
const NACHMITTAG = L(['#5cabd0', '#9acbd9', '#e0dfc0', '#f8dfa4'], ['#dcd8cc', '#f7ecd6', '#fffaea'], [1, 1.02, 0.12], '#ffc46a', 0.08, 0, 0.42, '#ffe9a6')
const ABEND = L(['#5b7fb0', '#b793a8', '#f0a37c', '#fbcb7e'], ['#b98a92', '#eeb096', '#fbd2a4'], [0.88, 1, 0.24], '#ff8f55', 0.15, 0.45, 0.08, '#ffdc8c')
const DAEMMERUNG = L(['#33507f', '#6d6f9d', '#b98397', '#e6a987'], ['#6f6f95', '#a78a9f', '#cba39f'], [0.66, 0.84, 0.1], '#5a4a8c', 0.2, 0.9, 0.0, '#ffc27a', 0, 0.3)

const PLAN: [number, Licht][] = [
  [0, NACHT], [4.8, NACHT], [5.8, MORGENROT], [7.4, MORGEN], [10.5, MITTAG], [14, MITTAG], [16.4, NACHMITTAG], [17.8, ABEND], [18.7, DAEMMERUNG], [19.6, NACHT], [24, NACHT],
]
export const ZEITEN = { morgen: 6.6, mittag: 12, nachmittag: 16.3, abend: 17.8, nacht: 21 }

export function lichtUm(stunde: number): Licht {
  const s = ((stunde % 24) + 24) % 24
  const k = Math.max(0, PLAN.findIndex(([h], i) => i < PLAN.length - 1 && s >= h && s < PLAN[i + 1][0]))
  const [[h0, a], [h1, b]] = [PLAN[k], PLAN[k + 1]]
  const t = glatt((s - h0) / (h1 - h0))
  const z = (x: number, y: number) => x + (y - x) * t
  const f = <T extends string[]>(x: T, y: T) => x.map((c, i) => mische(c, y[i], t)) as T
  return { himmel: f(a.himmel, b.himmel), wolken: f(a.wolken, b.wolken), bild: [z(a.bild[0], b.bild[0]), z(a.bild[1], b.bild[1]), z(a.bild[2], b.bild[2])], hauch: mische(a.hauch, b.hauch, t), dunst: z(a.dunst, b.dunst), lampen: z(a.lampen, b.lampen), hoehe: z(a.hoehe, b.hoehe), sonne: mische(a.sonne, b.sonne, t), mond: z(a.mond, b.mond), sterne: z(a.sterne, b.sterne) }
}

// „Tag und Nacht nach Uhrzeit“ (Profil, Einstellung `tag-nacht`). Der Schalter liegt im Lernstand und zusätzlich im Browser: Intro und
// Ladebild brauchen ihn, bevor die Datenbank offen ist.
const MERKER = 'immer-tag'
let immerTag = (() => { try { return localStorage.getItem(MERKER) === '1' } catch { return false } })()
export const istImmerTag = () => immerTag
export const WECHSEL = 'tageszeit-schalter'
export function tagNachtSetzen(nachUhr: boolean) {
  if (immerTag === !nachUhr) return
  immerTag = !nachUhr
  try { if (immerTag) localStorage.setItem(MERKER, '1'); else localStorage.removeItem(MERKER) } catch { /* dann gilt es bis zum Schließen */ }
  window.dispatchEvent(new Event(WECHSEL))
}
export const stundeJetzt = () => { if (immerTag) return ZEITEN.mittag; const d = new Date(); return d.getHours() + d.getMinutes() / 60 }
