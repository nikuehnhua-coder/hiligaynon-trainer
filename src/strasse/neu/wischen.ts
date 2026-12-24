// Mit dem Finger, der Maus oder dem Trackpad die Straße entlang: Das Bild folgt direkt und rastet weich am nächsten Halt ein.
// Senkrechtes Ziehen gehört der Seite (touch-action: pan-y), ein Wisch löst nie einen Tipp aus.
import { useEffect, useRef, type PointerEvent, type RefObject } from 'react'
import type { SzenenGriff } from './anschluss'

/** Ab hier zählt eine Bewegung als Wisch (Bildpunkte) */
const SCHWELLE = 8
/** Schwung (Bildpunkte je ms), ab dem ein, zwei oder drei Halte weitergeblättert wird */
const SCHWUNG = [0.28, 1.8, 3.1]
/** So weit muss man langsam ziehen, damit es zum Nachbarn geht (Anteil am Abstand zweier Halte) */
const WEIT = 0.17
/** So weit gibt die Straße am Ende der Linie höchstens nach (Bildpunkte) */
const NACHGEBEN = 84

/** Zielhalt nach dem Loslassen. Alles in Halten, zu späteren Halten positiv: `von` = angepeilter Halt, als der Wisch begann, `k` = Kamera jetzt,
 *  `zug` = so weit hat der Finger gezogen, `v` = Schwung in Bildpunkten je ms */
export function zielHalt({ von, k, zug, v, letzter }: { von: number; k: number; zug: number; v: number; letzter: number }) {
  const weit = k - von
  const schwung = Math.abs(v) >= SCHWUNG[2] ? 3 : Math.abs(v) >= SCHWUNG[1] ? 2 : Math.abs(v) >= SCHWUNG[0] ? 1 : 0
  // Wer am Ende zurückzieht, meint es nicht so: Dann geht es nicht weiter
  const mit = schwung && Math.sign(v) === Math.sign(zug) ? Math.sign(v) * schwung : 0
  const gezogen = Math.abs(weit) < WEIT || (schwung && !mit) ? 0 : Math.sign(weit) * Math.max(1, Math.round(Math.abs(weit)))
  const schritt = mit ? Math.sign(mit) * Math.max(Math.abs(mit), Math.floor(Math.sign(mit) * weit)) : gezogen
  return Math.max(0, Math.min(letzter, von + schritt))
}

interface Wunsch {
  griff: RefObject<SzenenGriff | null>
  huelle: RefObject<HTMLElement | null>
  /** Halt, der gerade gezeigt wird (auch wenn die Kamera noch hingleitet) */
  blick: number
  letzter: number
  /** Linkes Ende der Straße in Einheiten (≤ 0): Vor dem ersten Halt kann noch Stau stehen */
  links: () => number
  darf: () => boolean
  onStart?: () => void
  /** Der Halt steht fest, das Bild gleitet noch */
  onHalt: (i: number) => void
  /** Zur Ruhe gekommen; `frei`: neben dem ersten Halt, am Stau */
  onRuhe?: (frei: boolean) => void
}

export function useWischen(w: Wunsch) {
  const jetzt = useRef(w)
  useEffect(() => { jetzt.current = w })
  const zug = useRef<{ id: number; x: number; y: number; k: number; von: number; zieht: boolean; aus: boolean; v: number; t: number; vx: number } | null>(null)
  const gewischt = useRef(-1e9)
  const blick = useRef(w.blick)
  useEffect(() => { blick.current = w.blick }, [w.blick])

  /** Kamera auf die Stelle, die der Finger verlangt: am Ende der Linie zäh, nie in noch nicht Gezeichnetes */
  const setzen = (k: number) => {
    const g = jetzt.current.griff.current
    const m = g?.bild()
    if (!g || !m) return
    const [l, r] = [Math.min(0, jetzt.current.links()), jetzt.current.letzter * m.abstand]
    const gummi = (weit: number) => (NACHGEBEN / m.s) * (1 - Math.exp((-weit * m.s) / (NACHGEBEN * 2.2)))
    if (k < l) return g.zeige(l - gummi(l - k))
    if (k > r) return g.zeige(r + gummi(k - r))
    const [a, b] = g.gezeichnet()
    g.zeige(Math.max(a, Math.min(b, k)))
  }
  const loslassen = (von: number, zug: number, v: number) => {
    const { griff, letzter, links, onHalt, onRuhe } = jetzt.current
    const g = griff.current
    const m = g?.bild()
    if (!g || !m) return
    const k = g.kamera() / m.abstand
    const l = Math.min(0, links()) / m.abstand
    // Vor dem ersten Halt steht nur Stau: Dort bleibt das Bild stehen, wo es ausrollt
    if (k < -WEIT && l < -0.2 && !(v > SCHWUNG[0])) {
      const ziel = Math.max(l, Math.min(0, k + (v * 260) / m.s / m.abstand))
      if (ziel < -WEIT) {
        if (blick.current !== 0) { blick.current = 0; onHalt(0) }
        return g.gleite(ziel * m.abstand, v / m.s, 0, () => onRuhe?.(true))
      }
    }
    const ganz = von <= 0 && l < -0.2 && v < -SCHWUNG[0] && Math.round(von) === 0
    if (ganz) return g.gleite(Math.max(l, k - 0.55) * m.abstand, v / m.s, 0, () => onRuhe?.(true))
    const i = zielHalt({ von: Math.max(0, Math.round(von)), k, zug, v, letzter })
    g.gleite(i * m.abstand, v / m.s, i, () => onRuhe?.(false))
    if (i !== blick.current) { blick.current = i; onHalt(i) }
  }

  const unten = (e: PointerEvent) => {
    if (!e.isPrimary || e.button !== 0) return
    zug.current = { id: e.pointerId, x: e.clientX, y: e.clientY, k: 0, von: 0, zieht: false, aus: false, v: 0, t: e.timeStamp, vx: e.clientX }
  }
  const bewegt = (e: PointerEvent) => {
    const z = zug.current
    if (!z || z.aus || e.pointerId !== z.id) return
    const g = jetzt.current.griff.current
    const m = g?.bild()
    if (!g || !m) return
    if (!z.zieht) {
      const [dx, dy] = [e.clientX - z.x, e.clientY - z.y]
      if (Math.max(Math.abs(dx), Math.abs(dy)) < SCHWELLE) return
      if (Math.abs(dy) >= Math.abs(dx) || !g.wischbar() && !frei() || !jetzt.current.darf()) { z.aus = true; return }
      z.zieht = true
      try { jetzt.current.huelle.current?.setPointerCapture(z.id) } catch { /* der Finger ist schon weg */ }
      // Wer schnell hintereinander wischt, blättert vom schon angepeilten Halt weiter
      z.von = frei() ? g.kamera() / m.abstand : blick.current
      jetzt.current.onStart?.()
      g.fassen(-dx)
      z.k = g.kamera()
      // Auch wenn der Browser zwischendurch keine Bewegung melden konnte, zählt der ganze Weg des Fingers
      z.x += Math.sign(dx) * SCHWELLE
    }
    const dt = e.timeStamp - z.t
    if (dt > 0) {
      const v = (z.vx - e.clientX) / dt
      z.v = z.v * Math.exp(-dt / 22) + v * (1 - Math.exp(-dt / 22))
      ;[z.vx, z.t] = [e.clientX, e.timeStamp]
    }
    setzen(z.k - (e.clientX - z.x) / m.s)
  }
  const oben = (e: PointerEvent) => {
    const z = zug.current
    if (!z || e.pointerId !== z.id) return
    zug.current = null
    if (!z.zieht) return
    gewischt.current = performance.now()
    // Wer vor dem Loslassen anhält, hat keinen Schwung mehr
    loslassen(z.von, z.x - z.vx, e.timeStamp - z.t > 80 ? 0 : z.v)
  }
  /** Steht das Bild vor dem ersten Halt am Stau? */
  const frei = () => { const g = jetzt.current.griff.current; return !!g && blick.current === 0 && g.kamera() < -1 && !g.wischbar() && jetzt.current.darf() }

  // Trackpad: folgt den Fingern; der Nachlauf, den das System danach noch schickt, blättert nicht weiter
  useEffect(() => {
    const el = w.huelle.current
    if (!el) return
    let q: { von: number; k: number; spitze: number; v: number } | null = null
    let [gesperrt, zuletzt, vorher, uhr] = [false, 0, 0, 0]
    const fertig = (v: number, nachlauf: boolean) => {
      window.clearTimeout(uhr)
      if (!q) return
      const [von, zug] = [q.von, q.v]
      q = null
      gesperrt = nachlauf
      gewischt.current = performance.now()
      loslassen(von, zug, v)
    }
    const rad = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || e.ctrlKey) return
      e.preventDefault()
      const g = jetzt.current.griff.current
      const m = g?.bild()
      if (!g || !m) return
      const [t, dx] = [e.timeStamp, e.deltaMode ? e.deltaX * 16 : e.deltaX]
      const pause = t - zuletzt
      const mehr = Math.abs(dx) > Math.abs(vorher) * 1.7 + 6
      ;[zuletzt, vorher] = [t, dx]
      if (gesperrt && pause < 140 && !mehr) return
      gesperrt = false
      if (!q) {
        if ((!g.wischbar() && !frei()) || !jetzt.current.darf()) return
        jetzt.current.onStart?.()
        q = { von: frei() ? g.kamera() / m.abstand : blick.current, k: 0, spitze: 0, v: 0 }
        g.fassen(dx)
        q.k = g.kamera()
      }
      q.k += dx / m.s
      q.spitze = Math.max(q.spitze, Math.abs(dx))
      q.v = dx / Math.max(8, Math.min(40, pause))
      setzen(q.k)
      window.clearTimeout(uhr)
      const weit = Math.abs(q.k / m.abstand - q.von)
      // Die Finger sind weg, sobald es deutlich langsamer wird
      if ((q.spitze > 14 && Math.abs(dx) < q.spitze * 0.6) || weit > 0.9) return fertig(Math.sign(dx) * Math.min(q.spitze > 130 ? 2.4 : 1.6, Math.max(0.3, Math.abs(q.v))), true)
      // Stehen noch Bewegungen an, die der Browser nicht zustellen konnte, zählen die zuerst
      uhr = window.setTimeout(() => { uhr = window.setTimeout(() => fertig(0, false), 30) }, 90)
    }
    el.addEventListener('wheel', rad, { passive: false })
    return () => { window.clearTimeout(uhr); el.removeEventListener('wheel', rad) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return {
    /** Gerade erst gewischt: Ein Klick, der jetzt kommt, gehört noch zum Wisch */
    ebenGewischt: () => performance.now() - gewischt.current < 300,
    zieher: { onPointerDown: unten, onPointerMove: bewegt, onPointerUp: oben, onPointerCancel: oben },
  }
}
