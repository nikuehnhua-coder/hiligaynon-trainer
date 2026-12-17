// Lernpfad als echte Karte: Iloilo, Iloilo Strait und Guimaras in schräger Vogelperspektive.
// Prototyp – noch ohne Anbindung an den Lernstand (Fortschritt wird hier simuliert).
import { useCallback, useEffect, useRef, useState } from 'react'
import { Jeepney } from '../src/Jeepney'
import { Wahrzeichen } from '../src/Landschaft'
import { BREITE, FELDER, GEBIET, HOEHE, LAND, ORTE, PALMEN, SPIELFELD, WALD, WELLEN } from './geodaten'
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

// Berge: Bergland im Westen (zur Grenze nach Antique, teils schon in den Wolken), Hügel an der
// Südwestspitze, bei Lambunao und auf Guimaras – Dekoration. [x, y, Größe, Art 0–2 = Berg, 3 = Hügel]
const BERGE: [number, number, number, number][] = [
  [196, 500, 1.6, 0],
  [292, 478, 1.5, 1],
  [392, 462, 1.4, 2],
  [470, 430, 1.3, 0],
  [540, 312, 1.3, 1],
  [566, 236, 1.2, 2],
  [130, 556, 1.2, 2],
  [250, 532, 1.0, 1],
  [344, 520, 0.9, 0],
  [440, 500, 0.8, 1],
  [88, 640, 0.9, 1],
  [124, 712, 0.75, 3],
  [168, 640, 0.8, 3],
  [104, 786, 0.6, 3],
  [600, 300, 0.7, 3],
  [774, 640, 0.6, 3],
  [736, 700, 0.55, 3],
  [812, 760, 0.6, 3],
  [800, 690, 0.5, 3],
]

// Rand des Spielfelds als Punktliste
const FELD: [number, number][] = []
for (let i = 0; i < SPIELFELD.length; i += 2) FELD.push([SPIELFELD[i], SPIELFELD[i + 1]])
const imFeld = (x: number, y: number) => {
  let drin = false
  for (let i = 0, j = FELD.length - 1; i < FELD.length; j = i++) {
    const [xi, yi] = FELD[i]
    const [xj, yj] = FELD[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) drin = !drin
  }
  return drin
}

// Kleiner fester Zufall, damit die Wolken bei jedem Laden gleich liegen
let saat = 11
const zufall = () => (saat = (saat * 16807) % 2147483647) / 2147483647

/** Gleichmäßig verteilte Punkte auf dem Rand, mit Normale nach außen */
function randpunkte(abstand: number) {
  const punkte: { x: number; y: number; nx: number; ny: number }[] = []
  let rest = 0
  for (let i = 0; i < FELD.length; i++) {
    const [ax, ay] = FELD[i]
    const [bx, by] = FELD[(i + 1) % FELD.length]
    const l = Math.hypot(bx - ax, by - ay)
    let nx = (by - ay) / l
    let ny = -(bx - ax) / l
    if (imFeld((ax + bx) / 2 + nx * 4, (ay + by) / 2 + ny * 4)) [nx, ny] = [-nx, -ny]
    for (let t = rest; t < l; t += abstand)
      punkte.push({ x: ax + ((bx - ax) * t) / l, y: ay + ((by - ay) * t) / l, nx, ny })
    rest = (rest - l) % abstand
    if (rest < 0) rest += abstand
  }
  return punkte
}

// Aufrechte Wolken in drei Reihen entlang des Rands; im Süden (vorne) flacher, damit sie nichts verdecken
const WOLKEN: [number, number, number, number][] = []
for (const [abstand, aussen, groesse] of [
  [26, 46, 2.3],
  [22, 22, 1.7],
  [19, 4, 1.15],
] as const)
  for (const p of randpunkte(abstand)) {
    const d = aussen + zufall() * 10
    const vorne = Math.max(0, p.ny) // zeigt der Rand zur Kamera?
    if (vorne > 0.45 && aussen > 40) continue // vorne keine hohe Wand, die das Meer verdeckt
    const g = (groesse + zufall() * 0.6) * (1 - 0.72 * vorne)
    WOLKEN.push([p.x + p.nx * d, p.y + p.ny * d, g, Math.floor(zufall() * 5)])
  }
WOLKEN.sort((a, b) => a[1] - b[1])

// Flache Wolkendecke: alles außerhalb des Spielfelds, mit bauschigem Rand
const kreis = (x: number, y: number, r: number) =>
  `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
const WOLKENDECKE =
  `M-900 -900H${BREITE + 900}V${HOEHE + 900}H-900Z` + 'M' + FELD.map(([x, y]) => `${x} ${y}`).join('L') + 'Z'
const WOLKENRAND = randpunkte(16)
  .map((p) => {
    const r = 12 + zufall() * 12
    return kreis(p.x + p.nx * (r * 0.45), p.y + p.ny * (r * 0.45), r)
  })
  .join('')

// Wolkenformen: Haufen aus Kugeln [x, y, r] in einem 120×72-Feld, Unterkante bei y = 62
const WOLKENFORMEN: [number, number, number][][] = [
  [
    [22, 50, 14],
    [42, 38, 20],
    [66, 32, 24],
    [90, 42, 18],
    [104, 52, 11],
    [56, 52, 14],
    [78, 52, 13],
  ],
  [
    [18, 52, 11],
    [36, 42, 16],
    [58, 40, 18],
    [80, 46, 15],
    [98, 52, 10],
    [48, 54, 10],
  ],
  [
    [20, 48, 15],
    [44, 30, 22],
    [70, 24, 22],
    [92, 36, 18],
    [106, 50, 11],
    [60, 50, 16],
    [32, 54, 9],
  ],
  [
    [26, 50, 13],
    [48, 36, 19],
    [72, 40, 17],
    [92, 50, 12],
    [60, 54, 10],
  ],
  [
    [16, 54, 9],
    [34, 44, 15],
    [56, 34, 21],
    [80, 30, 19],
    [100, 42, 14],
    [110, 54, 8],
    [66, 54, 12],
  ],
]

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
  const erreichtRef = useRef(erreicht)
  erreichtRef.current = erreicht

  // Weitester Zoom: deutlich näher als „alles im Bild“ – zum Anschauen muss man etwas wandern
  const minZoom = useCallback(() => {
    const el = buehne.current
    const { x0, y0, x1, y1 } = GEBIET
    if (!el) return 1
    const passt = Math.min(el.clientWidth / (x1 - x0), el.clientHeight / ((y1 - y0) * Math.cos(RAD)))
    return Math.max(0.95, passt * 1.6)
  }, [])

  // Übersicht: so weit raus wie erlaubt, rund um den aktuellen Halt
  const uebersicht = useCallback(() => {
    const [x, y] = POS[HALTE[Math.min(erreichtRef.current, HALTE.length - 1)].ort]
    return { x, y: y - 40, s: minZoom() }
  }, [minZoom])

  const zeichne = useCallback(() => {
    const e = ebene.current
    if (!e) return
    const k = kam.current
    k.s = Math.max(minZoom(), Math.min(9, k.s))
    k.x = Math.max(GEBIET.x0 + 70, Math.min(GEBIET.x1 - 70, k.x))
    k.y = Math.max(GEBIET.y0 + 150, Math.min(GEBIET.y1 - 150, k.y))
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

    Object.assign(kam.current, uebersicht(), { s: minZoom() * 1.25 })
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
              <g transform="translate(0 7)" fill="var(--k-wolke-tief)">
                <path d={WOLKENDECKE} fillRule="evenodd" />
                <path d={WOLKENRAND} />
              </g>
              <g fill="var(--k-wolke)">
                <path d={WOLKENDECKE} fillRule="evenodd" />
                <path d={WOLKENRAND} />
              </g>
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
                {art === 3 ? <Huegel /> : <Berg variante={art} />}
              </div>
            ))}

            {PALMEN.map(([x, y, g], i) => (
              <div
                key={`p${i}`}
                className="aufrecht palme"
                style={{ ...ort(x, y), '--g': g } as React.CSSProperties}
              >
                <Palme spiegeln={i % 2 === 1} />
              </div>
            ))}

            {WOLKEN.map(([x, y, g, form], i) => (
              <div
                key={`c${i}`}
                className="aufrecht wolke"
                style={{ ...ort(x, y), '--g': g } as React.CSSProperties}
              >
                <Wolke form={form} spiegeln={i % 2 === 1} />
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

type Farben = { licht: string; schatten: string; grat: string; furche: string }
const NAH: Farben = {
  licht: 'var(--k-berg-licht)',
  schatten: 'var(--k-berg-schatten)',
  grat: 'var(--k-berg-grat)',
  furche: 'var(--k-berg-furche)',
}
const FERN: Farben = {
  licht: 'var(--k-fern-licht)',
  schatten: 'var(--k-fern-schatten)',
  grat: 'var(--k-fern-grat)',
  furche: 'var(--k-fern-furche)',
}

/** Ein Gipfel aus flachen Facetten: Lichtseite links, Schattenseite rechts, Grate und Rinnen */
function Gipfel({
  x,
  oben,
  b,
  f,
  unten = 122,
}: {
  x: number
  oben: number
  b: number
  f: Farben
  unten?: number
}) {
  const h = unten - oben
  const y = (t: number) => oben + h * t
  return (
    <g>
      <path
        d={`M${x - b} ${unten}C${x - b * 0.55} ${y(0.62)} ${x - b * 0.2} ${y(0.12)} ${x} ${oben}C${x + b * 0.2} ${y(0.12)} ${x + b * 0.55} ${y(0.62)} ${x + b} ${unten}Z`}
        fill={f.licht}
      />
      <path
        d={`M${x} ${oben}C${x + b * 0.2} ${y(0.12)} ${x + b * 0.55} ${y(0.62)} ${x + b} ${unten}L${x + b * 0.16} ${unten}L${x + b * 0.06} ${y(0.62)}L${x + b * 0.12} ${y(0.4)}L${x - b * 0.02} ${y(0.2)}Z`}
        fill={f.schatten}
      />
      {/* Grate auf der Lichtseite */}
      <path d={`M${x} ${oben}L${x - b * 0.2} ${y(0.42)}L${x - b * 0.1} ${y(0.3)}Z`} fill={f.grat} />
      <path
        d={`M${x - b * 0.3} ${y(0.5)}L${x - b * 0.5} ${y(0.82)}L${x - b * 0.36} ${y(0.72)}Z`}
        fill={f.grat}
      />
      {/* Rinnen auf der Schattenseite */}
      <path
        d={`M${x + b * 0.28} ${y(0.3)}L${x + b * 0.4} ${y(0.72)}L${x + b * 0.33} ${y(0.68)}Z`}
        fill={f.furche}
      />
      <path
        d={`M${x + b * 0.52} ${y(0.55)}L${x + b * 0.7} ${y(0.9)}L${x + b * 0.6} ${y(0.88)}Z`}
        fill={f.furche}
      />
    </g>
  )
}

/** Runde Baumkronen als Waldsaum, mit kleinem Glanzpunkt */
function Baeume({
  von,
  bis,
  unten,
  schritt = 9,
  saat = 1,
}: {
  von: number
  bis: number
  unten: number
  schritt?: number
  saat?: number
}) {
  const kronen: [number, number, number][] = []
  for (let x = von, i = 0; x <= bis; x += schritt, i++) {
    const z = Math.abs(Math.sin((i + 1) * 12.9898 * saat)) // fester Zufall
    kronen.push([x + z * 3, unten - 3 - z * 5, 5.5 + z * 3.5])
  }
  return (
    <g>
      {kronen.map(([x, y, r], i) => (
        <circle key={`s${i}`} cx={x} cy={y} r={r} fill={i % 3 ? 'var(--k-wald)' : 'var(--k-wald-schatten)'} />
      ))}
      {kronen.map(([x, y, r], i) => (
        <circle key={`l${i}`} cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.35} fill="var(--k-wald-licht)" />
      ))}
    </g>
  )
}

/** Bergmassiv: hinten ein blaugrüner Gipfel im Dunst, vorne grüne Gipfel mit Waldsaum */
function Berg({ variante }: { variante: number }) {
  const formen = [
    {
      fern: [136, 20, 62],
      nah: [
        [78, 6, 74],
        [166, 64, 38],
      ],
    },
    {
      fern: [62, 26, 58],
      nah: [
        [124, 10, 72],
        [42, 64, 40],
      ],
    },
    { fern: [150, 34, 52], nah: [[96, 2, 82]] },
  ][variante % 3]
  const [fx, fo, fb] = formen.fern
  return (
    <svg viewBox="0 0 200 130" aria-hidden="true">
      <ellipse cx="100" cy="124" rx="96" ry="6" fill="#000" opacity=".12" />
      <Gipfel x={fx} oben={fo} b={fb} f={FERN} />
      {variante === 2 && (
        <g fill="var(--k-wolke)" opacity=".9">
          <ellipse cx="150" cy="58" rx="26" ry="7" />
          <ellipse cx="136" cy="54" rx="12" ry="6" />
        </g>
      )}
      {formen.nah.map(([x, o, b], i) => (
        <Gipfel key={i} x={x} oben={o} b={b} f={NAH} />
      ))}
      <Baeume von={6} bis={194} unten={124} saat={variante + 1} />
      <Baeume von={30} bis={80} unten={104} schritt={11} saat={variante + 3} />
    </svg>
  )
}

/** Hügel: runde Kuppe mit Licht- und Schattenseite, ein paar Bäumen */
function Huegel() {
  return (
    <svg viewBox="0 0 200 130" aria-hidden="true">
      <ellipse cx="100" cy="124" rx="86" ry="5" fill="#000" opacity=".1" />
      <path d="M16 122C34 70 70 52 100 52C130 52 166 70 184 122Z" fill="var(--k-huegel)" />
      <path d="M100 52C130 52 166 70 184 122L118 122C124 96 118 70 100 52Z" fill="var(--k-huegel-schatten)" />
      <path d="M46 80C60 64 78 57 96 56C80 62 64 72 52 86Z" fill="var(--k-berg-grat)" />
      <Baeume von={22} bis={178} unten={124} schritt={10} saat={5} />
      <Baeume von={70} bis={110} unten={84} schritt={12} saat={7} />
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

// Wolken als fertige Bilder: der Browser zeichnet jede Form nur einmal, statt hunderte Kugeln pro Bild
const WOLKENFARBEN = { wolke: '#f3f9fd', licht: '#ffffff', schatten: '#d2e6f3', tief: '#b5d3e8' }
const WOLKENBILDER = WOLKENFORMEN.map((kugeln) => {
  const f = WOLKENFARBEN
  const k = (dx: number, dy: number, m: number, farbe: string) =>
    kugeln
      .map(([x, y, r]) => `<circle cx="${x + dx * r}" cy="${y + dy * r}" r="${r * m}" fill="${farbe}"/>`)
      .join('')
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 72" width="240" height="144">` +
    `<ellipse cx="60" cy="63" rx="54" ry="6" fill="${f.tief}"/>` +
    kugeln
      .map(([x, y, r]) => `<circle cx="${x + 2}" cy="${y + 4}" r="${r}" fill="${f.schatten}"/>`)
      .join('') +
    k(0, 0, 1, f.wolke) +
    k(-0.2, -0.24, 0.6, f.licht) +
    `<rect x="6" y="57" width="108" height="7" rx="3.5" fill="${f.schatten}"/></svg>`
  return 'data:image/svg+xml,' + encodeURIComponent(svg)
})

/** Bauschige Wolke (fertiges Bild) */
function Wolke({ form, spiegeln }: { form: number; spiegeln: boolean }) {
  return (
    <img
      src={WOLKENBILDER[form]}
      alt=""
      draggable={false}
      style={spiegeln ? { transform: 'scaleX(-1)' } : undefined}
    />
  )
}
