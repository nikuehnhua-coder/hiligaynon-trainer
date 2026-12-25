// Mit dem Finger, der Maus oder dem Trackpad die Straße entlang: Das Bild folgt direkt und rastet weich am nächsten Halt ein.
// Ein Wisch geht immer genau einen Halt weiter (wischregeln.ts), und erst, wenn der fertig gezeichnet ist.
// Senkrechtes Ziehen gehört der Seite (touch-action: pan-y), ein Wisch löst nie einen Tipp aus.
import { useEffect, useRef, type PointerEvent, type RefObject } from 'react'
import type { SzenenGriff } from './anschluss'
import { Nachlauf, SCHWUNG, WEIT, zielHalt } from './wischregeln'

/** Ab hier zählt eine Bewegung als Wisch (Bildpunkte) */
const SCHWELLE = 8
/** So weit gibt die Straße am Ende der Linie und hinter dem Nachbarhalt höchstens nach (Bildpunkte) */
const NACHGEBEN = 84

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
  /** Halt, der noch gezeichnet wird, bevor es dorthin weitergeht: höchstens einer */
  const wartet = useRef(0)
  const nichtWarten = () => { cancelAnimationFrame(wartet.current); wartet.current = 0 }
  // Mit Pfeil oder Schild woandershin: Das gilt, nicht der letzte Wisch
  useEffect(() => { if (blick.current !== w.blick) nichtWarten(); blick.current = w.blick }, [w.blick])
  useEffect(() => nichtWarten, [])

  /** So weit reicht ein Wisch, der bei `von` beginnt (Halte): bis zu den Nachbarn; am Stau vor dem ersten Halt frei bis zu dessen Ende */
  const grenzen = (von: number): [number, number] => {
    const { griff, letzter, links } = jetzt.current
    const l = Math.min(0, links()) / (griff.current?.bild()?.abstand ?? 1)
    return von < -0.05 ? [l, 0] : von < 0.5 ? [l, Math.min(letzter, 1)] : [von - 1, Math.min(letzter, von + 1)]
  }
  /** Kamera auf die Stelle, die der Finger verlangt: an den Grenzen zäh, nie in noch nicht Gezeichnetes */
  const setzen = (k: number, von: number) => {
    const g = jetzt.current.griff.current
    const m = g?.bild()
    if (!g || !m) return
    const [l, r] = grenzen(von).map((x) => x * m.abstand)
    const gummi = (weit: number) => (NACHGEBEN / m.s) * (1 - Math.exp((-weit * m.s) / (NACHGEBEN * 2.2)))
    const ziel = k < l ? l - gummi(l - k) : k > r ? r + gummi(k - r) : k
    // Über ein Ende der Straße hinaus ist immer etwas gezeichnet, sobald das Ende selbst fertig ist
    const [a, b] = g.gezeichnet()
    const [anfang, ende] = [Math.min(0, jetzt.current.links()), jetzt.current.letzter * m.abstand]
    g.zeige(Math.max(a <= anfang + 1 ? -Infinity : a, Math.min(b >= ende - 1 ? Infinity : b, ziel)))
  }
  const hin = (i: number, v: number) => {
    const { griff, onHalt, onRuhe } = jetzt.current
    const g = griff.current
    const m = g?.bild()
    if (!g || !m) return
    g.gleite(i * m.abstand, v / m.s, i, () => { if (!wartet.current) onRuhe?.(false) })
    if (i !== blick.current) { blick.current = i; onHalt(i) }
  }
  const steht = (i: number) => {
    const g = jetzt.current.griff.current
    const m = g?.bild()
    if (!g || !m) return false
    const [a, b] = g.gezeichnet()
    return i * m.abstand >= a - 1 && i * m.abstand <= b + 1
  }
  /** `zug`: so weit gezogen, in Halten */
  const loslassen = (von: number, zug: number, v: number) => {
    const { griff, letzter, links, onHalt, onRuhe } = jetzt.current
    const g = griff.current
    const m = g?.bild()
    if (!g || !m) return
    const k = g.kamera() / m.abstand
    const l = Math.min(0, links()) / m.abstand
    const amStau = (ziel: number) => {
      if (blick.current !== 0) { blick.current = 0; onHalt(0) }
      g.gleite(ziel * m.abstand, v / m.s, 0, () => onRuhe?.(true))
    }
    // Vor dem ersten Halt steht nur Stau: Dort bleibt das Bild stehen, wo es ausrollt
    if (l < -0.2 && von < 0.5 && k < 0) {
      const wurf = k + (v * 420) / m.s / m.abstand
      const ziel = Math.max(l, von < -0.05 || v > -SCHWUNG ? wurf : Math.min(wurf, k - 0.55))
      if (ziel < -WEIT) return amStau(ziel)
      if (von < -0.05 || v >= 0) return hin(0, v)
    }
    const start = Math.max(0, Math.round(von))
    const i = zielHalt({ von: start, zug, v, letzter })
    if (steht(i)) return hin(i, v)
    // Noch nicht fertig: erst zum angepeilten Halt zurück, dann weiter, sobald es etwas zu sehen gibt
    hin(start, 0)
    let n = 0
    const warten = () => {
      // Fährt der Jeepney inzwischen los oder kommt der Halt gar nicht, bleibt es beim jetzigen
      if (!jetzt.current.darf() || n > 900) { wartet.current = 0; return onRuhe?.(false) }
      if (steht(i)) { wartet.current = 0; return hin(i, 0) }
      if (n++ % 8 === 0) jetzt.current.griff.current?.vorzeichnen(i)
      wartet.current = requestAnimationFrame(warten)
    }
    wartet.current = requestAnimationFrame(warten)
  }
  /** Beginn eines Wischs: Kamera greifen. Wer schnell hintereinander wischt, blättert vom schon angepeilten Halt weiter */
  const greifen = (richtung: number) => {
    const g = jetzt.current.griff.current!
    const von = frei() ? g.kamera() / g.bild()!.abstand : blick.current
    nichtWarten()
    jetzt.current.onStart?.()
    g.fassen(richtung)
    return { von, k: g.kamera() }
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
      Object.assign(z, greifen(-dx))
      // Auch wenn der Browser zwischendurch keine Bewegung melden konnte, zählt der ganze Weg des Fingers
      z.x += Math.sign(dx) * SCHWELLE
    }
    const dt = e.timeStamp - z.t
    if (dt > 0) {
      const v = (z.vx - e.clientX) / dt
      z.v = z.v * Math.exp(-dt / 22) + v * (1 - Math.exp(-dt / 22))
      ;[z.vx, z.t] = [e.clientX, e.timeStamp]
    }
    setzen(z.k - (e.clientX - z.x) / m.s, z.von)
  }
  const oben = (e: PointerEvent) => {
    const z = zug.current
    if (!z || e.pointerId !== z.id) return
    zug.current = null
    if (!z.zieht) return
    gewischt.current = performance.now()
    const m = jetzt.current.griff.current?.bild()
    // Wer vor dem Loslassen anhält, hat keinen Schwung mehr
    if (m) loslassen(z.von, (z.x - z.vx) / m.s / m.abstand, e.timeStamp - z.t > 80 ? 0 : z.v)
  }
  /** Steht das Bild vor dem ersten Halt am Stau? */
  const frei = () => { const g = jetzt.current.griff.current; return !!g && blick.current === 0 && g.kamera() < -1 && !g.wischbar() && jetzt.current.darf() }

  // Trackpad: folgt den Fingern, zählt eine Bewegung einmal und überhört den Nachlauf des Systems
  useEffect(() => {
    const el = w.huelle.current
    if (!el) return
    let q: { von: number; k: number; k0: number; spitze: number; v: number } | null = null
    let [zuletzt, uhr] = [0, 0]
    const nachlauf = new Nachlauf()
    const fertig = (v: number) => {
      const m = jetzt.current.griff.current?.bild()
      if (!q || !m) return
      const [von, zug] = [q.von, (q.k - q.k0) / m.abstand]
      q = null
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
      const tempo = Math.abs(dx) / Math.max(8, Math.min(400, t - zuletzt))
      zuletzt = t
      // Eine Pause zählt erst, wenn wirklich nichts mehr ansteht: Stockt der Rechner, kommen die Meldungen verspätet
      window.clearTimeout(uhr)
      uhr = window.setTimeout(() => { uhr = window.setTimeout(() => { nachlauf.pause(); fertig(0) }, 30) }, q ? 90 : 170)
      if (nachlauf.schluckt(t, dx, tempo)) return
      if (!q) {
        if ((!g.wischbar() && !frei()) || !jetzt.current.darf()) return
        const { von, k } = greifen(dx)
        q = { von, k, k0: k, spitze: 0, v: 0 }
      }
      q.k += dx / m.s
      q.spitze = Math.max(q.spitze, tempo)
      q.v = Math.sign(dx) * tempo
      setzen(q.k, q.von)
      // Die Finger sind weg, sobald es deutlich langsamer wird. Zum Nachbarn geht es spätestens, wenn er fast erreicht ist
      const weit = Math.abs(q.k - q.k0) / m.abstand
      const [l] = grenzen(q.von)
      const amStau = l < -0.2 && q.k < 0 && q.von < 0.5
      if ((q.spitze > 0.9 && tempo < q.spitze * 0.6) || (weit > 0.7 && !amStau)) {
        nachlauf.sperren(t, dx, tempo)
        fertig(Math.sign(dx) * Math.min(1.6, Math.max(SCHWUNG + 0.02, tempo)))
      }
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
