// Mit dem Finger, der Maus oder dem Trackpad die Straße entlang: Das Bild folgt direkt und rastet weich am nächsten Halt ein.
// Ein Wisch geht immer genau einen Halt weiter und übernimmt das Tempo des Fingers (wischregeln.ts).
// Senkrechtes Ziehen gehört der Seite (touch-action: pan-y), ein Wisch löst nie einen Tipp aus.
import { useEffect, useRef, type PointerEvent, type RefObject } from 'react'
import { flushSync } from 'react-dom'
import type { SzenenGriff } from './anschluss'
import { melden as messMelden } from './messung'
import { NACHGEBEN, Nachlauf, SCHWUNG, WEIT, zielHalt } from './wischregeln'

/** Ab hier zählt eine Bewegung als Wisch (Bildpunkte) */
const SCHWELLE = 8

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
  /** Der neue Halt; gemeldet, sobald die Straße steht (oder jemand einen Knopf drückt) */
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
  /** Der neue Halt ist noch nicht gemeldet */
  const offen = useRef(false)
  // Mit Pfeil oder Schild woandershin: Das gilt, nicht der letzte Wisch
  useEffect(() => { blick.current = w.blick; offen.current = false }, [w.blick])

  /** So weit reicht ein Wisch, der bei `von` beginnt (Halte): bis zu den Nachbarn; am Stau vor dem ersten Halt frei bis zu dessen Ende */
  const grenzen = (von: number): [number, number] => {
    const { griff, letzter, links } = jetzt.current
    const l = Math.min(0, links()) / (griff.current?.bild()?.abstand ?? 1)
    return von < -0.05 ? [l, 0] : von < 0.5 ? [l, Math.min(letzter, 1)] : [von - 1, Math.min(letzter, von + 1)]
  }
  /** Kamera auf die Stelle, die der Finger verlangt: an den Grenzen zäh */
  const setzen = (k: number, von: number) => {
    const g = jetzt.current.griff.current
    const m = g?.bild()
    if (!g || !m) return
    const [l, r] = grenzen(von).map((x) => x * m.abstand)
    const gummi = (weit: number) => (NACHGEBEN / m.s) * (1 - Math.exp((-weit * m.s) / (NACHGEBEN * 2.2)))
    g.zeige(k < l ? l - gummi(l - k) : k > r ? r + gummi(k - r) : k)
  }
  /** Der neue Halt gilt sofort, gemeldet wird er erst, wenn die Straße steht: Die Seite darunter neu aufzubauen, kostet sonst mitten in der Fahrt Bilder */
  const merken = (i: number) => {
    if (i === blick.current) return
    blick.current = i
    offen.current = true
    // für die Prüfskripte: der Halt, zu dem es geht
    if (jetzt.current.huelle.current) jetzt.current.huelle.current.dataset.ziel = String(i + 1)
  }
  /** Immer in einem Zug: Käme er verspätet bei der Szene an, während schon der nächste Wisch läuft, hielte sie ihn für einen neuen Befehl, spränge zurück
   *  und räumte weg, was man gerade sieht (am Trackpad bei vollem Rechner) */
  const melden = () => {
    if (!offen.current) return
    offen.current = false
    messMelden('seite', true)
    flushSync(() => jetzt.current.onHalt(blick.current))
    messMelden('seite', false)
  }
  // Wer während der Fahrt einen Knopf drückt, meint den Halt, zu dem sie geht: Der muss dann schon gelten
  useEffect(() => {
    const gleich = (e: Event) => {
      const imBild = e.type !== 'keydown' && jetzt.current.huelle.current?.contains(e.target as Node)
      if (offen.current && !(imBild && (e.type === 'pointerdown' || performance.now() - gewischt.current < 300))) melden()
    }
    for (const art of ['pointerdown', 'click', 'keydown']) window.addEventListener(art, gleich, true)
    return () => { for (const art of ['pointerdown', 'click', 'keydown']) window.removeEventListener(art, gleich, true) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const hin = (i: number, v: number) => {
    const { griff, onRuhe } = jetzt.current
    const g = griff.current
    const m = g?.bild()
    if (!g || !m) return
    merken(i)
    g.gleite(i * m.abstand, v / m.s, i, () => { melden(); onRuhe?.(false) })
  }
  /** `zug`: so weit gezogen, in Halten */
  const loslassen = (von: number, zug: number, v: number) => {
    messMelden('finger', false)
    const { griff, letzter, links, onRuhe } = jetzt.current
    const g = griff.current
    const m = g?.bild()
    if (!g || !m) return
    const k = g.kamera() / m.abstand
    const l = Math.min(0, links()) / m.abstand
    const amStau = (ziel: number) => {
      merken(0)
      g.gleite(ziel * m.abstand, v / m.s, 0, () => { melden(); onRuhe?.(true) })
    }
    // Vor dem ersten Halt steht nur Stau: Dort bleibt das Bild stehen, wo es ausrollt
    if (l < -0.2 && von < 0.5 && k < 0) {
      const wurf = k + (v * 420) / m.s / m.abstand
      const ziel = Math.max(l, von < -0.05 || v > -SCHWUNG ? wurf : Math.min(wurf, k - 0.55))
      if (ziel < -WEIT) return amStau(ziel)
      if (von < -0.05 || v >= 0) return hin(0, v)
    }
    hin(zielHalt({ von: Math.max(0, Math.round(von)), zug, v, letzter }), v)
  }
  /** Beginn eines Wischs: Kamera greifen. Wer schnell hintereinander wischt, blättert vom schon angepeilten Halt weiter */
  const greifen = (richtung: number) => {
    const g = jetzt.current.griff.current!
    const von = frei() ? g.kamera() / g.bild()!.abstand : blick.current
    jetzt.current.onStart?.()
    messMelden('finger', true)
    return { von, k: g.fassen(richtung) }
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
