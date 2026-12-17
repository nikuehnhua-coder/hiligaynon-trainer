// Lernpfad als echte Karte: Iloilo, Iloilo Strait und Guimaras in schräger Vogelperspektive.
// Prototyp – noch ohne Anbindung an den Lernstand (Fortschritt wird hier simuliert).
import { useCallback, useEffect, useRef, useState } from 'react'
import { Jeepney } from '../src/Jeepney'
import { Wahrzeichen } from '../src/Landschaft'
import { BREITE, FELDER, GEBIET, HOEHE, LAND, ORTE, PALMEN, WALD, WELLEN } from './geodaten'
import { FAEHREN, HALT_KNOTEN, HALT_KORREKTUR, NEBENSTRASSEN, NETZ, STRASSEN } from './strassendaten'

/** Halt-Positionen: Wikipedia-Koordinate, wo nötig an die Straße gerückt */
const POS: Record<string, [number, number]> = { ...ORTE, ...HALT_KORREKTUR }

/** Kürzester Weg im Straßennetz zwischen zwei Halten → Liste von Punkten */
function route(von: string, nach: string): [number, number][] {
  const start = HALT_KNOTEN[von]
  const ziel = HALT_KNOTEN[nach]
  const nachbarn = new Map<number, [number, number, number][]>()
  NETZ.forEach(([a, b, w], i) => {
    nachbarn.set(a, [...(nachbarn.get(a) ?? []), [b, w, i]])
    nachbarn.set(b, [...(nachbarn.get(b) ?? []), [a, w, i]])
  })
  const dist = new Map([[start, 0]])
  const vor = new Map<number, [number, number]>()
  const offen = new Set([start])
  while (offen.size) {
    let u = -1
    for (const k of offen) if (u < 0 || dist.get(k)! < dist.get(u)!) u = k
    offen.delete(u)
    if (u === ziel) break
    for (const [v, w, i] of nachbarn.get(u) ?? []) {
      const d = dist.get(u)! + w
      if (d < (dist.get(v) ?? Infinity)) {
        dist.set(v, d)
        vor.set(v, [u, i])
        offen.add(v)
      }
    }
  }
  const punkte: [number, number][] = []
  let v = ziel
  while (v !== start && vor.has(v)) {
    const [u, i] = vor.get(v)!
    const [a, , , , p] = NETZ[i]
    const stueck: [number, number][] = []
    for (let j = 0; j < p.length; j += 2) stueck.push([p[j], p[j + 1]])
    if (a !== u) stueck.reverse() // Kante läuft von u nach v
    punkte.unshift(...(punkte.length ? stueck.slice(0, -1) : stueck))
    v = u
  }
  return punkte.length ? punkte : [POS[von], POS[nach]]
}

const NEIGUNG = 40 // Grad, um die die Karte nach hinten kippt
const PERSPEKTIVE = 1100
const RAD = (NEIGUNG * Math.PI) / 180

// Halte in geografisch sinnvoller Reihenfolge: Runde durch Iloilo City, dann ins Inland,
// die Südküste entlang und mit dem Boot nach Guimaras
const HALTE: { ort: string; linie: number }[] = [
  ...['Lapuz', 'La Paz', 'City Proper', 'Molo', 'Arevalo', 'Mandurriao', 'Jaro'].map((ort) => ({
    ort,
    linie: 1,
  })),
  ...[
    'Pavia',
    'Santa Barbara',
    'Passi',
    'Janiuay',
    'Cabatuan',
    'Oton',
    'Tigbauan',
    'Guimbal',
    'Miag-ao',
    'San Joaquin',
    'Jordan',
    'Nueva Valencia',
    'Buenavista',
  ].map((ort) => ({ ort, linie: 2 })),
]

// Berge im Westen (Grenze zu Antique), Hügel im Inland und auf Guimaras – Dekoration.
// [x, y, Größe, 0 = Berg / 1 = Hügel]
const BERGE: [number, number, number, number][] = [
  [175, 180, 1.4, 0],
  [240, 135, 1.2, 0],
  [205, 300, 1.5, 0],
  [292, 228, 1.1, 0],
  [172, 420, 1.3, 0],
  [262, 380, 1.0, 0],
  [228, 500, 1.1, 0],
  [335, 125, 1.0, 0],
  [380, 205, 0.8, 1],
  [420, 335, 0.7, 1],
  [352, 452, 0.8, 1],
  [485, 160, 0.7, 1],
  [560, 235, 0.6, 1],
  [765, 640, 0.55, 1],
  [732, 700, 0.5, 1],
]

const imGebiet = (x: number, y: number, rand = 0) =>
  x > GEBIET.x0 + rand && x < GEBIET.x1 - rand && y > GEBIET.y0 + rand

// Kleiner fester Zufall, damit die Wolken bei jedem Laden gleich liegen
let saat = 11
const zufall = () => (saat = (saat * 16807) % 2147483647) / 2147483647

// Dichte Wolken an Nord-, West- und Ostgrenze (aufrecht) …
const WOLKEN: [number, number, number][] = []
for (let x = GEBIET.x0 - 40; x <= GEBIET.x1 + 40; x += 30 + zufall() * 16) {
  WOLKEN.push([x, GEBIET.y0 - 30 + zufall() * 10, 2.6 + zufall() * 1.2])
  WOLKEN.push([x + 15, GEBIET.y0 - 6 + zufall() * 10, 1.9 + zufall() * 0.9])
  WOLKEN.push([x + 8, GEBIET.y0 + 16 + zufall() * 8, 1.2 + zufall() * 0.6])
}
for (let y = GEBIET.y0 + 40; y <= GEBIET.y1 + 40; y += 30 + zufall() * 16) {
  WOLKEN.push([GEBIET.x0 - 16 + zufall() * 8, y, 1.6 + zufall() * 0.8])
  WOLKEN.push([GEBIET.x0 + 12 + zufall() * 8, y + 14, 1 + zufall() * 0.5])
  WOLKEN.push([GEBIET.x1 + 16 - zufall() * 8, y, 1.6 + zufall() * 0.8])
  WOLKEN.push([GEBIET.x1 - 12 - zufall() * 8, y + 14, 1 + zufall() * 0.5])
}
// … und eine flache Wolkendecke dahinter, mit gewelltem Rand
const WOLKENDECKE = (() => {
  const { x0, y0, x1, y1 } = GEBIET
  const teile = [
    `M-700 -700H${BREITE + 700}V${y0}H-700Z`,
    `M-700 ${y0 - 5}H${x0}V${HOEHE + 700}H-700Z`,
    `M${x1} ${y0 - 5}H${BREITE + 700}V${HOEHE + 700}H${x1}Z`,
  ]
  const kreis = (x: number, y: number, r: number) =>
    `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
  for (let x = x0 - 30; x <= x1 + 30; x += 22) teile.push(kreis(x, y0 + 4 + zufall() * 8, 16 + zufall() * 14))
  for (let y = y0; y <= y1 + 60; y += 22) {
    teile.push(kreis(x0 + 4 + zufall() * 8, y, 16 + zufall() * 14))
    teile.push(kreis(x1 - 4 - zufall() * 8, y, 16 + zufall() * 14))
  }
  return teile.join('')
})()

/** Position auf der Karte, mitwachsend mit dem Zoom */
const ort = (x: number, y: number) => ({ left: `calc(${x}px * var(--s))`, top: `calc(${y}px * var(--s))` })

type Kamera = { x: number; y: number; s: number }

/** Bildschirmpunkt (relativ zur Mitte) → Punkt auf der gekippten Ebene (ungezoomt, relativ zur Kamera). */
function aufEbene(u: number, v: number) {
  const b = (v * PERSPEKTIVE) / (PERSPEKTIVE * Math.cos(RAD) + v * Math.sin(RAD))
  const a = (u * (PERSPEKTIVE - b * Math.sin(RAD))) / PERSPEKTIVE
  return { a, b }
}

export function Karte() {
  const buehne = useRef<HTMLDivElement>(null)
  const ebene = useRef<HTMLDivElement>(null)
  const kam = useRef<Kamera>({ x: BREITE * 0.55, y: HOEHE * 0.55, s: 0.6 })
  const fahrt = useRef(0)
  const raster = useRef(0.6) // Zoomstufe, in der die Karte gerade gezeichnet ist
  const nachzeichnen = useRef(0)
  const zeichneRef = useRef(() => {})
  const [erreicht, setErreicht] = useState(9) // simulierter Fortschritt

  // Übersicht: alle Halte im Bild
  const uebersicht = useCallback(() => {
    const el = buehne.current
    const xs = HALTE.map((h) => POS[h.ort][0])
    const ys = HALTE.map((h) => POS[h.ort][1])
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    const s = el
      ? Math.min(el.clientWidth / (x1 - x0 + 120), el.clientHeight / ((y1 - y0 + 160) * Math.cos(RAD)))
      : 0.6
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2 + 30, s }
  }, [])

  const minZoom = useCallback(() => {
    const el = buehne.current
    const { x0, y0, x1, y1 } = GEBIET
    return el
      ? Math.max(0.55, Math.min(el.clientWidth / (x1 - x0), el.clientHeight / ((y1 - y0) * Math.cos(RAD))))
      : 0.6
  }, [])

  const zeichne = useCallback(() => {
    const e = ebene.current
    if (!e) return
    const k = kam.current
    k.s = Math.max(minZoom(), Math.min(9, k.s))
    k.x = Math.max(GEBIET.x0 + 40, Math.min(GEBIET.x1 - 40, k.x))
    k.y = Math.max(GEBIET.y0 + 110, Math.min(GEBIET.y1 - 30, k.y))
    // Scharf bleibt die Karte, weil sie in Zeichengröße R gerendert wird; während eine Geste
    // oder Kamerafahrt läuft, wird nur per CSS-scale nachgezogen und erst danach neu gezeichnet.
    const R = raster.current
    const rest = k.s / R
    e.style.transform = `rotateX(${NEIGUNG}deg) scale3d(${rest}, ${rest}, ${rest}) translate(${-k.x * R}px, ${-k.y * R}px)`
    e.style.setProperty('--s', String(R))
    // Wahrzeichen wachsen beim Hineinzoomen nur langsam mit
    const g = Math.min(1.5, Math.max(0.45, 0.35 + k.s * 0.32))
    e.style.setProperty('--m', String(g / rest))
    window.clearTimeout(nachzeichnen.current)
    if (Math.abs(rest - 1) > 0.002)
      nachzeichnen.current = window.setTimeout(() => {
        raster.current = Math.min(kam.current.s, 7)
        zeichneRef.current()
      }, 140)
    e.classList.toggle('nah', k.s > 4)
    e.classList.toggle('fern', k.s < 0.75)
  }, [minZoom])
  zeichneRef.current = zeichne

  /** Kartenpunkt unter einem Bildschirmpunkt */
  const kartenpunkt = useCallback((cx: number, cy: number) => {
    const r = buehne.current!.getBoundingClientRect()
    const { a, b } = aufEbene(cx - r.left - r.width / 2, cy - r.top - r.height / 2)
    const k = kam.current
    return { x: k.x + a / k.s, y: k.y + b / k.s, a, b }
  }, [])

  /** Kamera so setzen, dass Kartenpunkt p unter dem Bildschirmpunkt (cx, cy) liegt */
  const halteFest = useCallback((p: { x: number; y: number }, cx: number, cy: number) => {
    const r = buehne.current!.getBoundingClientRect()
    const { a, b } = aufEbene(cx - r.left - r.width / 2, cy - r.top - r.height / 2)
    const k = kam.current
    k.x = p.x - a / k.s
    k.y = p.y - b / k.s
  }, [])

  const fliegeZu = useCallback(
    (ziel: Partial<Kamera>, dauer = 900) => {
      cancelAnimationFrame(fahrt.current)
      const start = { ...kam.current }
      const t0 = performance.now()
      const schritt = (t: number) => {
        const f = Math.min(1, (t - t0) / dauer)
        const e = f < 0.5 ? 4 * f ** 3 : 1 - (-2 * f + 2) ** 3 / 2
        const k = kam.current
        // Zoom logarithmisch überblenden, damit es gleichmäßig wirkt
        if (ziel.s) k.s = Math.exp(Math.log(start.s) + (Math.log(ziel.s) - Math.log(start.s)) * e)
        if (ziel.x !== undefined) k.x = start.x + (ziel.x - start.x) * e
        if (ziel.y !== undefined) k.y = start.y + (ziel.y - start.y) * e
        zeichne()
        if (f < 1) fahrt.current = requestAnimationFrame(schritt)
      }
      fahrt.current = requestAnimationFrame(schritt)
    },
    [zeichne],
  )

  // Bedienung: Ziehen, Mausrad/Trackpad, zwei Finger, Doppeltippen
  useEffect(() => {
    const el = buehne.current!
    const zeiger = new Map<number, { x: number; y: number }>()
    let anker: { x: number; y: number } | null = null
    let pinch: { d0: number; s0: number; p: { x: number; y: number } } | null = null
    let tempo = { x: 0, y: 0, t: 0 }
    let letztes = { x: 0, y: 0, t: 0 }
    let letzterTipp = 0

    const mitte = () => {
      const ps = [...zeiger.values()]
      return {
        x: (ps[0].x + ps[1].x) / 2,
        y: (ps[0].y + ps[1].y) / 2,
        d: Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y),
      }
    }

    const runter = (e: PointerEvent) => {
      cancelAnimationFrame(fahrt.current)
      el.setPointerCapture(e.pointerId)
      zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (zeiger.size === 1) {
        anker = kartenpunkt(e.clientX, e.clientY)
        letztes = { x: e.clientX, y: e.clientY, t: performance.now() }
        tempo = { x: 0, y: 0, t: 0 }
        const jetzt = performance.now()
        if (jetzt - letzterTipp < 300) {
          const p = kartenpunkt(e.clientX, e.clientY)
          fliegeZu({ s: kam.current.s * 2, x: p.x, y: p.y }, 500)
        }
        letzterTipp = jetzt
      } else if (zeiger.size === 2) {
        const m = mitte()
        pinch = { d0: m.d, s0: kam.current.s, p: kartenpunkt(m.x, m.y) }
        anker = null
      }
      el.classList.add('zieht')
    }
    const bewegt = (e: PointerEvent) => {
      if (!zeiger.has(e.pointerId)) return
      zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (pinch && zeiger.size === 2) {
        const m = mitte()
        kam.current.s = pinch.s0 * (m.d / pinch.d0)
        zeichne()
        halteFest(pinch.p, m.x, m.y)
        zeichne()
      } else if (anker) {
        halteFest(anker, e.clientX, e.clientY)
        zeichne()
        const t = performance.now()
        const dt = Math.max(1, t - letztes.t)
        tempo = { x: (e.clientX - letztes.x) / dt, y: (e.clientY - letztes.y) / dt, t }
        letztes = { x: e.clientX, y: e.clientY, t }
      }
    }
    const hoch = (e: PointerEvent) => {
      zeiger.delete(e.pointerId)
      if (zeiger.size < 2) pinch = null
      if (zeiger.size === 1) {
        const [p] = [...zeiger.values()]
        anker = kartenpunkt(p.x, p.y)
        letztes = { x: p.x, y: p.y, t: performance.now() }
      }
      if (zeiger.size === 0) {
        el.classList.remove('zieht')
        // Ausrollen
        if (anker && performance.now() - tempo.t < 80) {
          let vx = tempo.x * 16
          let vy = tempo.y * 16
          let pos = { ...letztes }
          const a = anker
          const rollen = () => {
            vx *= 0.92
            vy *= 0.92
            pos = { ...pos, x: pos.x + vx, y: pos.y + vy }
            halteFest(a, pos.x, pos.y)
            zeichne()
            if (Math.hypot(vx, vy) > 0.3) fahrt.current = requestAnimationFrame(rollen)
          }
          fahrt.current = requestAnimationFrame(rollen)
        }
        anker = null
      }
    }
    const rad = (e: WheelEvent) => {
      e.preventDefault()
      cancelAnimationFrame(fahrt.current)
      const p = kartenpunkt(e.clientX, e.clientY)
      if (e.ctrlKey || Math.abs(e.deltaY) > Math.abs(e.deltaX) * 2 || e.deltaMode !== 0) {
        // Zoomen (Mausrad oder Trackpad-Pinch)
        kam.current.s *= Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022))
        zeichne()
        halteFest(p, e.clientX, e.clientY)
      } else {
        // Trackpad: zwei Finger verschieben seitlich
        kam.current.x += e.deltaX / kam.current.s
      }
      zeichne()
    }

    Object.assign(kam.current, uebersicht())
    raster.current = kam.current.s
    el.addEventListener('pointerdown', runter)
    el.addEventListener('pointermove', bewegt)
    el.addEventListener('pointerup', hoch)
    el.addEventListener('pointercancel', hoch)
    el.addEventListener('wheel', rad, { passive: false })
    const groesse = () => zeichne()
    window.addEventListener('resize', groesse)
    zeichne()
    return () => {
      el.removeEventListener('pointerdown', runter)
      el.removeEventListener('pointermove', bewegt)
      el.removeEventListener('pointerup', hoch)
      el.removeEventListener('pointercancel', hoch)
      el.removeEventListener('wheel', rad)
      window.removeEventListener('resize', groesse)
    }
  }, [kartenpunkt, halteFest, zeichne, fliegeZu, uebersicht])

  const aktuell = HALTE[Math.min(erreicht, HALTE.length - 1)]

  // Jeepney: steht am aktuellen Halt; ist ein Halt geschafft, fährt er über die Straßen zum nächsten
  const jeep = useRef<HTMLDivElement>(null)
  const vorher = useRef(erreicht)
  useEffect(() => {
    const el = jeep.current
    if (!el) return
    const name = (i: number) => HALTE[Math.min(i, HALTE.length - 1)].ort
    const setze = (p: [number, number], richtung?: number) => {
      el.style.left = `calc(${p[0]}px * var(--s))`
      el.style.top = `calc(${p[1]}px * var(--s))`
      if (richtung) el.style.setProperty('--richtung', String(richtung))
    }
    const alt = name(vorher.current)
    const neu = name(erreicht)
    const weiter = erreicht === vorher.current + 1 && alt !== neu
    vorher.current = erreicht
    if (!weiter) {
      setze(POS[neu])
      return
    }
    const punkte = route(alt, neu)
    const laengen = [0]
    for (let i = 1; i < punkte.length; i++)
      laengen.push(
        laengen[i - 1] + Math.hypot(punkte[i][0] - punkte[i - 1][0], punkte[i][1] - punkte[i - 1][1]),
      )
    const gesamt = laengen[laengen.length - 1]
    const dauer = Math.min(9000, Math.max(1800, gesamt * 28))
    const zoomZiel = HALTE[Math.min(erreicht, HALTE.length - 1)].linie === 1 ? 5 : 2.6
    let raf = 0
    const t0 = performance.now()
    el.classList.add('faehrt')
    const schritt = (t: number) => {
      const f = Math.min(1, (t - t0) / dauer)
      const e = f < 0.5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2
      const l = e * gesamt
      let i = 1
      while (i < laengen.length - 1 && laengen[i] < l) i++
      const a = punkte[i - 1]
      const b = punkte[i]
      const u = laengen[i] === laengen[i - 1] ? 0 : (l - laengen[i - 1]) / (laengen[i] - laengen[i - 1])
      const p: [number, number] = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]
      setze(p, Math.abs(b[0] - a[0]) > 0.2 ? (b[0] < a[0] ? -1 : 1) : undefined)
      // Kamera fährt weich mit
      const k = kam.current
      k.x += (p[0] - k.x) * 0.08
      k.y += (p[1] - k.y) * 0.08
      k.s += (zoomZiel - k.s) * 0.04
      zeichne()
      if (f < 1) raf = requestAnimationFrame(schritt)
      else el.classList.remove('faehrt')
    }
    cancelAnimationFrame(fahrt.current)
    raf = requestAnimationFrame(schritt)
    return () => {
      cancelAnimationFrame(raf)
      el.classList.remove('faehrt')
    }
  }, [erreicht, zeichne])
  const zumHalt = () => {
    const [x, y] = POS[aktuell.ort]
    fliegeZu({ x, y, s: aktuell.linie === 1 ? 6.5 : 2.4 })
  }

  return (
    <div className="karten-seite">
      <div className="buehne" ref={buehne} style={{ perspective: `${PERSPEKTIVE}px` }}>
        <div className="himmel" />
        <div className="ebene" ref={ebene}>
          <div className="karte">
            <svg
              className="boden"
              style={{ width: `calc(${BREITE}px * var(--s))`, height: `calc(${HOEHE}px * var(--s))` }}
              viewBox={`0 0 ${BREITE} ${HOEHE}`}
              aria-hidden="true"
            >
              <defs>
                {/* Lichtnetz im flachen Wasser wie in der Referenz */}
                <pattern id="kaustik" width="22" height="16" patternUnits="userSpaceOnUse">
                  <path
                    d="M0 8 Q5 3 11 6 T22 8 M11 6 Q12 12 8 16 M2 0 Q4 4 0 8 M20 0 Q17 4 22 8"
                    fill="none"
                    stroke="var(--k-licht)"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                  />
                </pattern>
              </defs>
              <rect x={-600} y={-600} width={BREITE + 1200} height={HOEHE + 1200} fill="var(--k-meer-tief)" />
              {/* Wasser wird zur Küste hin heller */}
              <path d={LAND} fill="none" stroke="var(--k-meer)" strokeWidth={56} strokeLinejoin="round" />
              <path d={LAND} fill="none" stroke="var(--k-flach)" strokeWidth={26} strokeLinejoin="round" />
              <path d={LAND} fill="none" stroke="url(#kaustik)" strokeWidth={26} strokeLinejoin="round" />
              <path d={LAND} fill="none" stroke="var(--k-schaum)" strokeWidth={10} strokeLinejoin="round" />
              {/* Kante: Land als dicke Scholle mit Fels-Rand */}
              <path
                d={LAND}
                transform="translate(0 3.5)"
                fill="var(--k-fels)"
                stroke="var(--k-fels)"
                strokeWidth={3}
                strokeLinejoin="round"
              />
              <path d={LAND} fill="none" stroke="var(--k-strand)" strokeWidth={5} strokeLinejoin="round" />
              <path
                d={LAND}
                fill="var(--k-land)"
                stroke="var(--k-land)"
                strokeWidth={0.9}
                strokeLinejoin="round"
              />
              {FELDER.map(([x, y, r, w], i) => (
                <rect
                  key={`f${i}`}
                  x={x - r}
                  y={y - r * 0.6}
                  width={r * 2}
                  height={r * 1.2}
                  rx={r * 0.45}
                  transform={`rotate(${w} ${x} ${y})`}
                  fill={i % 3 ? 'var(--k-feld)' : 'var(--k-feld2)'}
                />
              ))}
              {WALD.map(([x, y, r], i) => (
                <g key={`w${i}`} fill="var(--k-wald)">
                  <circle cx={x} cy={y} r={r * 0.6} />
                  <circle cx={x + r * 0.55} cy={y + r * 0.15} r={r * 0.45} />
                  <circle cx={x - r * 0.5} cy={y + r * 0.2} r={r * 0.42} />
                  <circle cx={x + r * 0.1} cy={y - r * 0.4} r={r * 0.4} />
                </g>
              ))}
              {/* Straßen (OpenStreetMap) und Fähren */}
              <path
                d={FAEHREN}
                fill="none"
                stroke="#fff"
                strokeWidth={1.4}
                strokeDasharray="3 3"
                strokeLinecap="round"
                opacity={0.9}
              />
              <path
                d={NEBENSTRASSEN}
                fill="none"
                stroke="var(--k-strasse-rand)"
                strokeWidth={1.7}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={STRASSEN}
                fill="none"
                stroke="var(--k-strasse-rand)"
                strokeWidth={2.6}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={NEBENSTRASSEN}
                fill="none"
                stroke="var(--k-strasse)"
                strokeWidth={0.9}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={STRASSEN}
                fill="none"
                stroke="var(--k-strasse)"
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Wolkendecke außerhalb des Spielfelds */}
              <path d={WOLKENDECKE} fill="var(--k-wolke-schatten)" transform="translate(0 6)" />
              <path d={WOLKENDECKE} fill="var(--k-wolke)" />
            </svg>

            {WELLEN.map(([x, y], i) => (
              <div
                key={`we${i}`}
                className="welle"
                style={{ ...ort(x, y), animationDelay: `${(i * 0.37) % 4}s` }}
              />
            ))}

            {BERGE.map(([x, y, g, art], i) => (
              <div
                key={`b${i}`}
                className="aufrecht berg"
                style={{ ...ort(x, y), '--g': g } as React.CSSProperties}
              >
                {art ? <Huegel /> : <Berg />}
              </div>
            ))}

            {PALMEN.filter(([x, y]) => imGebiet(x, y, 14)).map(([x, y, g], i) => (
              <div
                key={`p${i}`}
                className="aufrecht palme"
                style={{ ...ort(x, y), '--g': g } as React.CSSProperties}
              >
                <Palme spiegeln={i % 2 === 1} />
              </div>
            ))}

            {WOLKEN.map(([x, y, g], i) => (
              <div
                key={`c${i}`}
                className="aufrecht wolke"
                style={{ ...ort(x, y), '--g': g } as React.CSSProperties}
              >
                <Wolke variante={i % 3} />
              </div>
            ))}

            <div className="aufrecht jeep" ref={jeep}>
              <div className="jeep-innen">
                <Jeepney />
              </div>
            </div>

            <div className="aufrecht stadt-sammel" style={ort(...ORTE['Iloilo City'])}>
              <div className="schild-gruppe">
                <span className="schild erreicht">7</span>
                <span className="ortsname">Iloilo City</span>
              </div>
            </div>

            {HALTE.map((h, i) => {
              const [x, y] = POS[h.ort]
              const zustand = i < erreicht ? 'erreicht' : i === erreicht ? 'aktuell' : 'gesperrt'
              return (
                <div
                  key={h.ort}
                  className={`aufrecht halt linie-${h.linie} ${zustand}`}
                  style={ort(x, y)}
                  onClick={() =>
                    fliegeZu({ x, y, s: Math.max(kam.current.s, h.linie === 1 ? 6.5 : 2.4) }, 700)
                  }
                >
                  <Wahrzeichen ort={h.ort} className="karten-wahrzeichen" />
                  <div className="schild-gruppe">
                    <span className={`schild ${zustand}`}>{zustand === 'erreicht' ? '✓' : i + 1}</span>
                    <span className="ortsname">{h.ort}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="steuerung">
        <button onClick={() => fliegeZu({ s: kam.current.s * 1.8 }, 400)} aria-label="Hineinzoomen">
          +
        </button>
        <button onClick={() => fliegeZu({ s: kam.current.s / 1.8 }, 400)} aria-label="Herauszoomen">
          −
        </button>
        <button onClick={() => fliegeZu(uebersicht())}>Übersicht</button>
        <button className="haupt-knopf" onClick={zumHalt}>
          Zum nächsten Halt
        </button>
      </div>
      <div className="prototyp-regler">
        <label>
          Fortschritt (Test): {erreicht}/{HALTE.length}
          <input
            type="range"
            min={0}
            max={HALTE.length}
            value={erreicht}
            onChange={(e) => setErreicht(Number(e.target.value))}
          />
        </label>
        <button onClick={() => setErreicht((n) => Math.min(HALTE.length, n + 1))}>Halt geschafft</button>
      </div>
      <p className="quelle">
        Kartendaten: geoBoundaries (NAMRIA, PSA, OCHA), CC BY 3.0 IGO · Straßen: © OpenStreetMap-Mitwirkende,
        ODbL
      </p>
    </div>
  )
}

/** Großer Berg: kräftige, abstrakte Flächen in Violett/Blau mit grünem Fuß */
function Berg() {
  return (
    <svg viewBox="0 0 140 96" aria-hidden="true">
      <ellipse cx="70" cy="92" rx="64" ry="6" fill="#000" opacity=".12" />
      <path d="M4 92 C24 70 40 18 70 8 C100 18 116 70 136 92Z" fill="var(--k-berg)" />
      <path d="M70 8 C100 18 116 70 136 92 L78 92 C86 60 80 30 70 8Z" fill="var(--k-berg-schatten)" />
      <path
        d="M70 8 C62 16 56 26 52 36 C60 32 64 36 70 30 C74 36 80 32 86 36 C82 24 76 14 70 8Z"
        fill="var(--k-berg-licht)"
      />
      <path
        d="M4 92 C14 82 22 74 30 70 C38 76 44 70 52 74 C60 68 66 76 74 72 C84 78 92 70 100 76 C110 72 122 82 136 92Z"
        fill="var(--k-wald)"
      />
      <path d="M100 76 C110 72 122 82 136 92 L104 92 C106 86 104 80 100 76Z" fill="var(--k-wald-schatten)" />
    </svg>
  )
}

/** Kleiner grüner Hügel */
function Huegel() {
  return (
    <svg viewBox="0 0 140 96" aria-hidden="true">
      <ellipse cx="70" cy="92" rx="60" ry="5" fill="#000" opacity=".1" />
      <path d="M10 92 C24 60 50 44 70 44 C92 44 116 60 130 92Z" fill="var(--k-huegel)" />
      <path d="M70 44 C92 44 116 60 130 92 L84 92 C90 72 84 54 70 44Z" fill="var(--k-wald)" />
      <circle cx="46" cy="66" r="7" fill="var(--k-wald)" />
      <circle cx="58" cy="58" r="5" fill="var(--k-wald)" />
    </svg>
  )
}

/** Palme im Stil der Referenz: geschwungener Stamm, kräftige Wedel */
function Palme({ spiegeln }: { spiegeln: boolean }) {
  return (
    <svg viewBox="0 0 60 80" aria-hidden="true" style={spiegeln ? { transform: 'scaleX(-1)' } : undefined}>
      <ellipse cx="30" cy="77" rx="12" ry="3" fill="#000" opacity=".14" />
      <path d="M28 77 C26 60 30 44 38 30 L41 31 C34 46 31 60 33 77Z" fill="var(--k-stamm)" />
      <path d="M38 30 C30 22 18 22 8 30 C18 26 28 28 36 34Z" fill="var(--k-wedel)" />
      <path d="M38 30 C44 20 56 20 60 28 C52 24 46 28 40 34Z" fill="var(--k-wedel)" />
      <path d="M38 30 C36 18 30 10 20 8 C28 14 32 22 36 32Z" fill="var(--k-wedel-dunkel)" />
      <path d="M38 30 C42 18 50 12 58 12 C50 18 44 24 40 32Z" fill="var(--k-wedel-dunkel)" />
      <path d="M38 30 C30 32 22 40 20 50 C26 42 32 36 38 34Z" fill="var(--k-wedel-dunkel)" />
      <circle cx="37" cy="32" r="3" fill="var(--k-stamm)" />
    </svg>
  )
}

/** Dicke, weiche Wolke mit flacher Unterseite */
function Wolke({ variante }: { variante: number }) {
  const formen = [
    'M8 60 C2 60 0 50 8 46 C6 34 20 28 28 34 C32 18 54 14 62 28 C70 20 86 24 86 38 C96 36 102 48 96 54 C100 60 96 62 90 62Z',
    'M6 60 C0 58 2 48 10 48 C10 38 22 34 30 40 C36 26 52 26 56 38 C64 32 74 36 74 46 C82 44 88 52 82 60Z',
    'M10 60 C2 58 4 46 14 46 C14 30 34 22 46 32 C52 14 78 16 82 32 C94 28 104 42 98 50 C106 54 102 62 94 62Z',
  ]
  return (
    <svg viewBox="0 0 104 64" aria-hidden="true">
      <path d={formen[variante]} fill="var(--k-wolke)" />
      <path d="M4 54 C30 50 70 50 100 54 L98 62 L6 62Z" fill="var(--k-wolke-schatten)" opacity=".9" />
    </svg>
  )
}
