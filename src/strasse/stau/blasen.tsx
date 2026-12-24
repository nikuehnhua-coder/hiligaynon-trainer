// Sprechblasen: eigene kleine Ablage, damit eine neue Blase nicht die ganze Szene neu zeichnet.
import { useSyncExternalStore } from 'react'
import type { ZusatzBild } from '../neu/anschluss'
import { GEHWEG } from '../neu/strasse'
import type { Spruch } from './sprueche'

/** Wer etwas sagen kann. Kopf in Einheiten der Szene */
export interface Sprecher { id: string; rolle: string; x: number; y: number; laune: number; w: number }
export interface Blase { nr: number; wer: Sprecher; spruch: Spruch; geht?: boolean }

export function blasenAblage() {
  let l: Blase[] = []
  let nr = 0
  const hoerer = new Set<() => void>()
  const melden = () => hoerer.forEach((f) => f())
  const uhren = new Set<number>()
  const spaeter = (f: () => void, ms: number) => { const id = window.setTimeout(() => { uhren.delete(id); f() }, ms); uhren.add(id) }
  const weg = (n: number) => {
    if (!l.some((b) => b.nr === n)) return
    l = l.map((b) => (b.nr === n ? { ...b, geht: true } : b))
    melden()
    spaeter(() => { l = l.filter((b) => b.nr !== n); melden() }, 220)
  }
  return {
    lesen: () => l,
    abonnieren: (f: () => void) => { hoerer.add(f); return () => void hoerer.delete(f) },
    zeigen(wer: Sprecher, spruch: Spruch, ms: number) {
      l = [...l.filter((b) => b.wer.id !== wer.id), { nr: ++nr, wer, spruch }]
      const n = nr
      melden()
      if (Number.isFinite(ms)) spaeter(() => weg(n), ms)
      return n
    },
    weg,
    leeren() { uhren.forEach(clearTimeout); uhren.clear(); if (l.length) { l = []; melden() } },
  }
}
export type Ablage = ReturnType<typeof blasenAblage>

/** Rechtecke in Einheiten, die frei bleiben: [links, oben, rechts, unten] */
export type Frei = [number, number, number, number]
export const HOEHE_PX = 31
/** ungefähre Breite einer Blase in Bildpunkten */
export const breitePx = (t: string) => Math.max(52, Math.round(t.length * 8.1 + 26))
const trifft = (a: Frei, b: Frei) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]

/** Sucht einen Platz über dem Kopf: im Bild, nicht über Ortstafel oder Wahrzeichen, nicht auf einer anderen Blase */
export function platzFuer(q: { x: number; y: number }, text: string, s: number, bild: [number, number], frei: Frei[]): { x: number; y: number } | null {
  const [b, h] = [breitePx(text) / s, HOEHE_PX / s]
  const spitze = 10 / s
  for (const dy of [0, 7, 14, 21]) for (const dx of [0, 14, -14, 26, -26, 40, -40, 56, -56]) {
    const x = Math.max(bild[0] + b / 2 + 8, Math.min(bild[1] - b / 2 - 13, q.x + dx))
    // die Spitze muss noch zum Kopf zeigen
    if (Math.abs(x - q.x) > b / 2 - 5) continue
    const r: Frei = [x - b / 2, q.y - spitze - h + dy, x + b / 2, q.y - spitze + dy]
    if (!frei.some((f) => trifft(r, f))) return { x, y: r[1] }
  }
  return null
}

/** Tafeln und Wahrzeichen aller Halte als Sperrflächen */
export function sperren(b: Pick<ZusatzBild, 'stationen' | 'abstand'>, tafelDx: number): Frei[] {
  return b.stationen.flatMap((o, i): Frei[] => [
    [i * b.abstand + tafelDx - 62, GEHWEG - 152, i * b.abstand + tafelDx + 100, GEHWEG - 72],
    [i * b.abstand + o.wz.links - 4, -420, i * b.abstand + o.wz.rechts - 4, GEHWEG - 38],
  ])
}

export function Blasen({ ablage, b, orte }: { ablage: Ablage; b: ZusatzBild; orte: Map<number, { x: number; y: number }> }) {
  const l = useSyncExternalStore(ablage.abonnieren, ablage.lesen)
  return <>{l.map((q) => {
    const o = orte.get(q.nr)
    if (!o) return null
    const breite = breitePx(q.spruch.hil)
    const spitze = Math.max(-breite / 2 + 13, Math.min(breite / 2 - 13, (q.wer.x - o.x) * b.s))
    return <button key={q.nr} type="button" className={`st-blase ${q.geht ? 'geht' : ''} ${q.spruch.derbheit >= 2 ? 'derb' : ''} ${q.spruch.froh ? 'froh' : ''}`} data-blase={q.wer.id} data-spruch={q.spruch.id} style={{ left: o.x * b.s - breite / 2, top: (o.y - b.oben) * b.s, width: breite, height: HOEHE_PX, ['--spitze' as string]: `${breite / 2 + spitze}px`, transformOrigin: `${breite / 2 + spitze}px 100%` }} aria-label={`${q.spruch.hil} Übersetzung zeigen`}>{q.spruch.hil}</button>
  })}</>
}
