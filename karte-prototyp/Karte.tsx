// Lernpfad als echte Karte: Iloilo, Iloilo Strait und Guimaras in schräger Vogelperspektive.
// Prototyp – noch ohne Anbindung an den Lernstand (Fortschritt wird hier simuliert).
import { useCallback, useEffect, useRef, useState } from 'react'
import { Jeepney } from '../src/Jeepney'
import { Wahrzeichen } from '../src/Landschaft'
import {
  BERGE,
  BOOTE,
  BREITE,
  BRUECKEN,
  BUESCHE,
  FELDER,
  GEBAEUDE,
  GEBIET,
  HAEUSER,
  HOEHE,
  HUETTEN,
  LAND,
  MUENDUNGEN,
  ORTE,
  PALMEN,
  SPIELFELD,
  WALD,
  WELLEN,
} from './geodaten'
import { FLUESSE, FLUSSFLAECHEN, KANAELE } from './fluessdaten'
import { FAEHREN, HALT_KNOTEN, HALT_KORREKTUR, NEBENSTRASSEN, NETZ, STRASSEN } from './strassendaten'
import { PALETTE, paletteVariablen } from './palette'
import reliefA from './relief-a.jpg'
import reliefB from './relief-b.jpg'
import { pruefeBild, pruefeDaten, type Verstoss } from './pruefung'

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

const MAX_ZOOM = 9
/** Relief aus SRTM-Höhen in zwei Varianten: a = weiche Höhenstufen, b = flächige Terrassen (?relief=b) */
const RELIEF = new URLSearchParams(location.search).get('relief') === 'b' ? reliefB : reliefA
/** Ausschnitt des Reliefbilds in Karteneinheiten (wie in werkzeuge/relief.py) */
const RELIEF_BOX = { x: -92, y: 30, b: 1625, h: 1465 }
/** Ab dieser Zoomstufe zeigt die Stadt ihre Stadtteile statt eines Sammelschilds */
const NAH_ZOOM = 5.5
const NEIGUNG = 40 // Grad, um die die Karte nach hinten kippt
const PERSPEKTIVE = 1100
const RAD = (NEIGUNG * Math.PI) / 180

// Halte: Linie 1 = Stadtteile von Iloilo City (kleiner gezeichnet), Linie 2 = Orte im Umland
const STADT = ['City Proper', 'Molo', 'La Paz', 'Arevalo', 'Mandurriao', 'Jaro', 'Lapuz']
const UMLAND = [
  'Oton',
  'Tigbauan',
  'Guimbal',
  'Miag-ao',
  'San Joaquin',
  'Pavia',
  'Santa Barbara',
  'Cabatuan',
  'Janiuay',
  'Passi',
  'Jordan',
  'Buenavista',
  'Nueva Valencia',
]
const HALTE: { ort: string; linie: number }[] = [
  ...STADT.map((ort) => ({ ort, linie: 1 })),
  ...UMLAND.map((ort) => ({ ort, linie: 2 })),
]

// Verzweigter Pfad: Start in der Stadt; wer einen Halt schafft, schaltet alle Nachbarn frei.
// Drei Richtungen: Südküste nach Westen, ins Inland nach Norden, mit der Fähre nach Guimaras.
const START = 'City Proper'
const PFAD: [string, string][] = [
  ['City Proper', 'Molo'],
  ['City Proper', 'La Paz'],
  ['City Proper', 'Jordan'],
  ['Molo', 'Arevalo'],
  ['Molo', 'Mandurriao'],
  ['La Paz', 'Jaro'],
  ['La Paz', 'Lapuz'],
  ['Arevalo', 'Oton'],
  ['Oton', 'Tigbauan'],
  ['Tigbauan', 'Guimbal'],
  ['Guimbal', 'Miag-ao'],
  ['Miag-ao', 'San Joaquin'],
  ['Jaro', 'Pavia'],
  ['Mandurriao', 'Pavia'],
  ['Pavia', 'Santa Barbara'],
  ['Santa Barbara', 'Cabatuan'],
  ['Cabatuan', 'Janiuay'],
  ['Santa Barbara', 'Passi'],
  ['Jordan', 'Buenavista'],
  ['Jordan', 'Nueva Valencia'],
]
const nachbarn = (ort: string) => PFAD.flatMap(([a, b]) => (a === ort ? [b] : b === ort ? [a] : []))
type Zustand = 'erreicht' | 'offen' | 'gesperrt'
const zustandVon = (ort: string, fertig: Set<string>): Zustand =>
  fertig.has(ort)
    ? 'erreicht'
    : ort === START || nachbarn(ort).some((n) => fertig.has(n))
      ? 'offen'
      : 'gesperrt'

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

// Aufrechte Wolken entlang des Rands: innen lockerer, durchscheinender Dunst, nach außen immer dichter.
// Zur Kamera hin (Süden) bleiben sie flach, damit sie das Meer nicht verdecken. [x, y, Größe, Form, Deckkraft]
const WOLKEN: [number, number, number, number, number][] = []
for (const [abstand, aussen, groesse, deckkraft] of [
  [26, 70, 2.4, 1],
  [22, 38, 1.9, 1],
  [18, 10, 1.4, 0.95],
] as const)
  for (const p of randpunkte(abstand)) {
    const d = aussen + zufall() * 14
    const vorne = Math.max(0, p.ny) // zeigt der Rand zur Kamera?
    if (vorne > 0.45 && aussen > 55) continue
    const g = (groesse + zufall() * 0.5) * (1 - 0.7 * vorne)
    const form = Math.floor(zufall() * 5)
    WOLKEN.push([p.x + p.nx * d, p.y + p.ny * d, g, form, deckkraft])
  }
WOLKEN.sort((a, b) => a[1] - b[1])

// Punkte knapp innerhalb des Rands: weiter darf die Bildmitte nicht hinaus
const KAMERA_RAND: [number, number][] = randpunkte(4)
  .map((p): [number, number] => [p.x - p.nx * 75, p.y - p.ny * 75])
  .filter(([x, y]) => imFeld(x, y) && imFeld(x, y - 60))

// Rand des Spielfelds als Pfad – für den Bodennebel, der sich zum Rand hin verdichtet
const FELDRAND = 'M' + FELD.map(([x, y]) => `${x} ${y}`).join('L') + 'Z'

// Flache Wolkendecke: alles außerhalb des Spielfelds, mit bauschigem Rand
const kreis = (x: number, y: number, r: number) =>
  `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
const WOLKENDECKE =
  `M-900 -900H${BREITE + 900}V${HOEHE + 900}H-900Z` + 'M' + FELD.map(([x, y]) => `${x} ${y}`).join('L') + 'Z'
const WOLKENRAND = randpunkte(22)
  .map((p) => {
    const r = 19 + zufall() * 19
    return kreis(p.x + p.nx * (r * 0.6), p.y + p.ny * (r * 0.6), r)
  })
  .join('')
// Zweite, kleinere Wolkenreihe etwas weiter innen: weicher, geschichteter Übergang statt harter Kante
const WOLKENSAUM = randpunkte(17)
  .map((p) => {
    const r = 9 + zufall() * 9
    return kreis(p.x - p.nx * (r * 0.1), p.y - p.ny * (r * 0.1), r)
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
  // Simulierter Lernstand: geschaffte Halte und wo der Jeepney gerade steht
  const [fertig, setFertig] = useState<Set<string>>(() => new Set([START, 'Molo']))
  const [jeepBei, setJeepBei] = useState('Molo')
  const [unterwegs, setUnterwegs] = useState(false)
  const jeepRef = useRef(jeepBei)
  jeepRef.current = jeepBei
  // Zoomknöpfe: Grenzen anzeigen, Ziel mehrerer schneller Klicks aufaddieren
  const [grenze, setGrenze] = useState({ min: false, max: false })
  const grenzeRef = useRef(grenze)
  const zoomZiel = useRef<number | null>(null)
  const beschriften = useRef(0)
  const beschrifteRef = useRef(() => {})
  const [verstoesse, setVerstoesse] = useState<Verstoss[] | null>(null)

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
    const [x, y] = POS[jeepRef.current]
    return { x, y: y - 60, s: minZoom() }
  }, [minZoom])

  const zeichne = useCallback(() => {
    const e = ebene.current
    if (!e) return
    const k = kam.current
    k.s = Math.max(minZoom(), Math.min(MAX_ZOOM, k.s))
    // Die Bildmitte bleibt innerhalb der Wolkengrenze (etwas eingerückt)
    if (!imFeld(k.x, k.y) || !imFeld(k.x, k.y - 60)) {
      let best = KAMERA_RAND[0]
      for (const p of KAMERA_RAND)
        if ((p[0] - k.x) ** 2 + (p[1] - k.y) ** 2 < (best[0] - k.x) ** 2 + (best[1] - k.y) ** 2) best = p
      k.x = best[0]
      k.y = best[1]
    }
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
    e.classList.toggle('nah', k.s > NAH_ZOOM)
    e.classList.toggle('mittel', k.s > 1.7)
    e.classList.toggle('fern', k.s < 0.75)
    const g2 = { min: k.s <= minZoom() * 1.01, max: k.s >= MAX_ZOOM * 0.99 }
    if (g2.min !== grenzeRef.current.min || g2.max !== grenzeRef.current.max) {
      grenzeRef.current = g2
      setGrenze(g2)
    }
    // Beschriftungen neu verteilen, sobald die Karte zur Ruhe kommt
    window.clearTimeout(beschriften.current)
    beschriften.current = window.setTimeout(() => beschrifteRef.current(), 160)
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
      if (ziel.s) ziel = { ...ziel, s: Math.max(minZoom(), Math.min(MAX_ZOOM, ziel.s)) }
      zoomZiel.current = ziel.s ?? null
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
        else zoomZiel.current = null
      }
      fahrt.current = requestAnimationFrame(schritt)
    },
    [zeichne, minZoom],
  )
  const zoome = (faktor: number) => fliegeZu({ s: (zoomZiel.current ?? kam.current.s) * faktor }, 380)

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
      // Mausrad erkennt man an groben Rasterschritten (120er), Trackpads liefern feine Werte
      const wd = (e as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY ?? 0
      const maus = e.deltaMode !== 0 || (e.deltaX === 0 && wd !== 0 && Math.abs(wd) % 120 === 0)
      if (e.ctrlKey || maus) {
        // Zoomen: Trackpad-Pinch (kommt mit ctrlKey) oder Mausrad
        kam.current.s *= Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022))
        zeichne()
        halteFest(p, e.clientX, e.clientY)
      } else {
        // Trackpad: zwei Finger verschieben in alle Richtungen
        kam.current.x += e.deltaX / kam.current.s
        kam.current.y += e.deltaY / (kam.current.s * Math.cos(RAD))
      }
      zeichne()
    }

    let gestartet = false
    const beobachter = new ResizeObserver(() => {
      if (!el.clientWidth || !el.clientHeight) return
      if (!gestartet) {
        // Start: Übersicht mit dem Jeepney im Bild
        gestartet = true
        Object.assign(kam.current, uebersicht())
        // Nur zum Entwickeln: feste Kamera über ?kamera=x,y,zoom (für Vergleichs-Screenshots)
        const k = new URLSearchParams(location.search).get('kamera')?.split(',').map(Number)
        if (import.meta.env.DEV && k?.length === 3) Object.assign(kam.current, { x: k[0], y: k[1], s: k[2] })
        raster.current = kam.current.s
      }
      zeichne()
    })
    beobachter.observe(el)
    el.addEventListener('pointerdown', runter)
    el.addEventListener('pointermove', bewegt)
    el.addEventListener('pointerup', hoch)
    el.addEventListener('pointercancel', hoch)
    el.addEventListener('wheel', rad, { passive: false })
    return () => {
      beobachter.disconnect()
      el.removeEventListener('pointerdown', runter)
      el.removeEventListener('pointermove', bewegt)
      el.removeEventListener('pointerup', hoch)
      el.removeEventListener('pointercancel', hoch)
      el.removeEventListener('wheel', rad)
    }
  }, [kartenpunkt, halteFest, zeichne, fliegeZu, uebersicht])

  // Beschriftungen: Name an die erste freie Seite (rechts, links, oben, unten) neben das Schild;
  // passt keine Seite (anderes Schild, Gebäude, Jeepney, Bedienelemente, Bildrand), bleibt nur das Schild.
  const beschrifte = useCallback(() => {
    const e = ebene.current
    const b = buehne.current
    if (!e || !b) return
    // Wahrzeichen einheitlich groß: Zeichnung auf ihren tatsächlichen Inhalt zuschneiden
    e.querySelectorAll<SVGSVGElement>('.ort-gebaeude svg:not([data-gemessen])').forEach((svg) => {
      const r = svg.getBBox()
      if (!r.width) return
      svg.setAttribute('viewBox', `${r.x - 1} ${r.y - 1} ${r.width + 2} ${r.height + 2}`)
      svg.setAttribute('preserveAspectRatio', 'xMidYMax meet')
      svg.dataset.gemessen = '1'
    })
    const ansicht = b.getBoundingClientRect()
    const rand = 6
    type Box = { l: number; t: number; r: number; b: number }
    const box = (r: DOMRect): Box => ({ l: r.left, t: r.top, r: r.right, b: r.bottom })
    const sichtbar = (el: Element) => {
      const r = el.getBoundingClientRect()
      return r.width > 0 && r.height > 0 ? r : null
    }
    // Lesen
    const gruppen = [...e.querySelectorAll<HTMLElement>('.schild-gruppe')]
      .map((g) => {
        const stadt = g.dataset.anker === 'gebaeude'
        const schild = stadt ? e.querySelector('.ort-gebaeude.gross svg') : g.querySelector('.schild')
        const name = g.querySelector<HTMLElement>('.ortsname')
        const sr = schild && sichtbar(schild)
        const nr = name && sichtbar(name)
        const halt = g.parentElement!
        const rang = halt.classList.contains('stadt-sammel')
          ? 0
          : halt.classList.contains('offen')
            ? 1
            : halt.classList.contains('erreicht')
              ? 2
              : 3
        return sr && nr ? { g, sr, w: nr.width, h: nr.height, f: sr.width / (stadt ? 60 : 30), rang } : null
      })
      .filter((x) => x !== null)
      .sort((a, b2) => a.rang - b2.rang)
    const hindernisse: Box[] = [
      ...[...e.querySelectorAll('.ort-gebaeude svg')].map(sichtbar),
      ...gruppen.map((x) => x.sr),
      ...[...e.querySelectorAll('.jeep-innen')].map(sichtbar),
      ...[...document.querySelectorAll('.steuerung button, .prototyp-regler, .quelle, .pruef-plakette')].map(
        sichtbar,
      ),
    ]
      .filter((r): r is DOMRect => r !== null)
      .map(box)
    const frei = (k: Box, ohne: Box) =>
      k.l >= ansicht.left + rand &&
      k.r <= ansicht.right - rand &&
      k.t >= ansicht.top + ansicht.height * 0.15 &&
      k.b <= ansicht.bottom - rand &&
      !hindernisse.some((h) => h !== ohne && k.l < h.r - 1 && h.l < k.r - 1 && k.t < h.b - 1 && h.t < k.b - 1)
    // Rechnen
    const entscheidung: [HTMLElement, string][] = []
    for (const { g, sr, w, h, f } of gruppen) {
      const cx = sr.left + sr.width / 2
      const cy = sr.top + sr.height / 2
      const abst = 4 * f
      const seiten: Record<string, Box> = {
        r: { l: sr.right + abst, r: sr.right + abst + w, t: cy - h / 2, b: cy + h / 2 },
        l: { l: sr.left - abst - w, r: sr.left - abst, t: cy - h / 2, b: cy + h / 2 },
        o: { l: cx - w / 2, r: cx + w / 2, t: sr.top - abst - h, b: sr.top - abst },
        u: { l: cx - w / 2, r: cx + w / 2, t: sr.bottom + abst, b: sr.bottom + abst + h },
      }
      const jetzt = (g.className.match(/seite-(\w)/) ?? [])[1] ?? 'r'
      const eigen = box(sr)
      const wahl = [jetzt, 'r', 'l', 'o', 'u'].find((k) => frei(seiten[k], eigen))
      entscheidung.push([g, wahl ? `seite-${wahl}` : `seite-${jetzt} ohne-name`])
      if (wahl) hindernisse.push(seiten[wahl])
    }
    // Schreiben
    for (const [g, k] of entscheidung) g.className = `schild-gruppe ${k}`
    if (import.meta.env.DEV) setVerstoesse([...pruefeDaten(), ...pruefeBild(b)])
  }, [])
  beschrifteRef.current = beschrifte
  useEffect(() => {
    const t = window.setTimeout(beschrifte, 60)
    return () => window.clearTimeout(t)
  }, [fertig, jeepBei, unterwegs, beschrifte])
  useEffect(() => {
    if (!import.meta.env.DEV) return
    const w = window as unknown as { kartenPruefung: () => Verstoss[] }
    w.kartenPruefung = () => {
      const liste = [...pruefeDaten(), ...pruefeBild(buehne.current!)]
      console.table(liste)
      return liste
    }
  }, [])

  // Jeepney: steht an einem Halt; wählt man einen anderen offenen Halt, fährt er über die Straßen dorthin
  const jeep = useRef<HTMLDivElement>(null)
  const vorher = useRef(jeepBei)
  useEffect(() => {
    const el = jeep.current
    if (!el) return
    const setze = (p: [number, number], richtung?: number) => {
      el.style.left = `calc(${p[0]}px * var(--s))`
      el.style.top = `calc(${p[1]}px * var(--s))`
      if (richtung) el.style.setProperty('--richtung', String(richtung))
    }
    const alt = vorher.current
    vorher.current = jeepBei
    if (alt === jeepBei) {
      setze(POS[jeepBei])
      return
    }
    const punkte = route(alt, jeepBei)
    const laengen = [0]
    for (let i = 1; i < punkte.length; i++)
      laengen.push(
        laengen[i - 1] + Math.hypot(punkte[i][0] - punkte[i - 1][0], punkte[i][1] - punkte[i - 1][1]),
      )
    const gesamt = laengen[laengen.length - 1]
    const dauer = Math.min(8000, Math.max(1500, gesamt * 18))
    const zoomZiel = STADT.includes(jeepBei) ? 6.5 : 2.6
    let raf = 0
    const t0 = performance.now()
    el.classList.add('faehrt')
    setUnterwegs(true)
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
      else {
        el.classList.remove('faehrt')
        setUnterwegs(false)
      }
    }
    cancelAnimationFrame(fahrt.current)
    raf = requestAnimationFrame(schritt)
    return () => {
      cancelAnimationFrame(raf)
      el.classList.remove('faehrt')
      setUnterwegs(false)
    }
  }, [jeepBei, zeichne])

  const zumJeepney = () => {
    const [x, y] = POS[jeepBei]
    fliegeZu({ x, y, s: STADT.includes(jeepBei) ? 6.5 : 2.4 })
  }
  const waehle = (ort: string) => {
    const [x, y] = POS[ort]
    if (zustandVon(ort, fertig) === 'gesperrt' || ort === jeepBei)
      fliegeZu({ x, y, s: Math.max(kam.current.s, STADT.includes(ort) ? 6.5 : 2.4) }, 700)
    else setJeepBei(ort)
  }
  const hier = zustandVon(jeepBei, fertig)
  const stadtFertig = STADT.filter((o) => fertig.has(o)).length

  return (
    <div className="karten-seite" style={paletteVariablen}>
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
                <clipPath id="nur-land">
                  <path d={LAND} />
                </clipPath>
                {/* Flussmündung: Flusswasser läuft weich ins Meer aus */}
                <radialGradient id="muendung">
                  <stop offset="0" stopColor={PALETTE.fluss} stopOpacity="0.85" />
                  <stop offset="0.55" stopColor={PALETTE.fluss} stopOpacity="0.35" />
                  <stop offset="1" stopColor={PALETTE.fluss} stopOpacity="0" />
                </radialGradient>
                {/* Pflanzreihen auf den Feldern */}
                <pattern id="reihen" width="1.7" height="1.9" patternUnits="userSpaceOnUse">
                  <path
                    d="M0.85 1.6l-0.35-1M0.85 1.6l0.35-1M0.85 1.6v-1.1"
                    stroke="var(--k-reis-halm)"
                    strokeWidth="0.32"
                    strokeLinecap="round"
                    fill="none"
                  />
                </pattern>
                <pattern id="reihen-gold" width="1.7" height="1.9" patternUnits="userSpaceOnUse">
                  <path
                    d="M0.85 1.6l-0.35-1M0.85 1.6l0.35-1M0.85 1.6v-1.1"
                    stroke="var(--k-reis-gold-halm)"
                    strokeWidth="0.32"
                    strokeLinecap="round"
                    fill="none"
                  />
                </pattern>
              </defs>
              {/* 1 Meer: tiefes Blau-Türkis, in ruhigen flachen Stufen zur Küste heller, zwei feine Schaumlinien */}
              <rect x={-600} y={-600} width={BREITE + 1200} height={HOEHE + 1200} fill="var(--k-meer-tief)" />
              <g fill="none" strokeLinejoin="round">
                <path d={LAND} stroke="var(--k-meer)" strokeWidth={124} />
                <path
                  d={LAND}
                  stroke="var(--k-schaum)"
                  strokeWidth={70}
                  strokeDasharray="22 14"
                  opacity={0.3}
                />
                <path d={LAND} stroke="var(--k-meer-mitte)" strokeWidth={68} />
                <path d={LAND} stroke="var(--k-flach)" strokeWidth={34} />
                <path
                  d={LAND}
                  stroke="var(--k-schaum)"
                  strokeWidth={17.2}
                  strokeDasharray="10 7"
                  opacity={0.45}
                />
                <path d={LAND} stroke="var(--k-flach-hell)" strokeWidth={15.6} />
                <path d={LAND} stroke="var(--k-kuesten-licht)" strokeWidth={30} opacity={0.14} />
                <path d={LAND} stroke="var(--k-kuesten-licht)" strokeWidth={21} opacity={0.18} />
                <path d={LAND} stroke="var(--k-kuesten-licht)" strokeWidth={13} opacity={0.24} />
                <path d={LAND} stroke="var(--k-schaum)" strokeWidth={8} opacity={0.75} />
              </g>
              {MUENDUNGEN.map(([x, y, b], i) => (
                <circle key={`mu${i}`} cx={x} cy={y} r={b * 3.2} fill="url(#muendung)" />
              ))}
              {/* Land: flache Scholle mit Felskante und Strand */}
              <path d={LAND} transform="translate(0 3.5)" fill="var(--k-fels)" />
              <g fill="none" strokeLinejoin="round">
                <path d={LAND} stroke="var(--k-strand-nass)" strokeWidth={7} />
                <path d={LAND} stroke="var(--k-strand)" strokeWidth={5.2} />
              </g>
              <path
                d={LAND}
                fill="var(--k-land)"
                stroke="var(--k-land)"
                strokeWidth={0.9}
                strokeLinejoin="round"
              />
              {/* 2 Gelände: Relief aus echten Höhen (Licht von oben links), nach Höhe eingefärbt */}
              <image
                href={RELIEF}
                x={RELIEF_BOX.x}
                y={RELIEF_BOX.y}
                width={RELIEF_BOX.b}
                height={RELIEF_BOX.h}
                preserveAspectRatio="none"
                clipPath="url(#nur-land)"
              />
              {/* 3 Flüsse (OpenStreetMap, Verlauf unverändert): grüner Ufersaum, eigenes dunkleres Flussblau, große breiter */}
              <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                <g stroke="var(--k-ufer)" clipPath="url(#nur-land)">
                  <path d={FLUESSE} strokeWidth={11} />
                  <path d={KANAELE} strokeWidth={5.6} />
                  <path d={FLUSSFLAECHEN} fill="var(--k-ufer)" strokeWidth={5} />
                </g>
                <path d={FLUSSFLAECHEN} fill="var(--k-fluss)" stroke="var(--k-fluss)" strokeWidth={1.2} />
                <path d={FLUESSE} stroke="var(--k-fluss)" strokeWidth={5.6} />
                <path d={KANAELE} stroke="var(--k-fluss)" strokeWidth={2.6} />
                <path d={FLUESSE} stroke="var(--k-fluss-licht)" strokeWidth={1.3} opacity={0.6} />
              </g>
              {/* 6 Vegetation am Boden: Reisfelder entlang von Straßen und Flüssen, Wald an den Hängen */}
              {FELDER.map(([x, y, r, w], i) => (
                <Reisfeld key={`f${i}`} x={x} y={y} r={r} w={w} i={i} />
              ))}
              {WALD.map(([x, y, r], i) => (
                <g key={`w${i}`}>
                  <g fill="var(--k-schatten)" transform="translate(1.4 1.8)">
                    <circle cx={x} cy={y} r={r * 0.6} />
                    <circle cx={x + r * 0.55} cy={y + r * 0.15} r={r * 0.45} />
                    <circle cx={x - r * 0.5} cy={y + r * 0.2} r={r * 0.42} />
                  </g>
                  <g fill="var(--k-wald)">
                    <circle cx={x} cy={y} r={r * 0.6} />
                    <circle cx={x + r * 0.55} cy={y + r * 0.15} r={r * 0.45} />
                    <circle cx={x - r * 0.5} cy={y + r * 0.2} r={r * 0.42} />
                    <circle cx={x + r * 0.1} cy={y - r * 0.4} r={r * 0.4} />
                  </g>
                  <g fill="var(--k-wald-licht)">
                    <circle cx={x - r * 0.22} cy={y - r * 0.24} r={r * 0.24} />
                    <circle cx={x - r * 0.04} cy={y - r * 0.58} r={r * 0.14} />
                  </g>
                </g>
              ))}
              {/* Häuschen von oben: Dach mit First, Schatten nach rechts unten */}
              <g className="haeuser">
                {HAEUSER.map(([x, y, f], i) => (
                  <g key={`h${i}`}>
                    <rect x={x - 2} y={y - 0.9} width={5.2} height={3.6} rx={0.5} fill="var(--k-schatten)" />
                    <rect
                      x={x - 2.6}
                      y={y - 1.8}
                      width={5.2}
                      height={3.6}
                      rx={0.5}
                      fill={`var(--k-dach-${f})`}
                    />
                    <rect
                      x={x - 2.6}
                      y={y}
                      width={5.2}
                      height={1.8}
                      rx={0.4}
                      fill={`var(--k-dach-${f}-schatten)`}
                    />
                  </g>
                ))}
              </g>
              {/* 4 Straßen (OpenStreetMap, Verlauf unverändert): Betonplatten mit Fugen, eingebettet */}
              <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                <g opacity={0.45}>
                  <path d={NEBENSTRASSEN} stroke="var(--k-strasse-gras)" strokeWidth={5.4} />
                  <path d={STRASSEN} stroke="var(--k-strasse-gras)" strokeWidth={7.2} />
                </g>
                <path d={NEBENSTRASSEN} stroke="var(--k-strasse-bankett)" strokeWidth={3.8} />
                <path d={STRASSEN} stroke="var(--k-strasse-bankett)" strokeWidth={5.6} />
                <path d={NEBENSTRASSEN} stroke="var(--k-strasse-kante)" strokeWidth={3} />
                <path d={STRASSEN} stroke="var(--k-strasse-kante)" strokeWidth={4.7} />
                <path d={NEBENSTRASSEN} stroke="var(--k-strasse)" strokeWidth={2.6} />
                <path d={STRASSEN} stroke="var(--k-strasse)" strokeWidth={4.2} />
                <path
                  d={STRASSEN}
                  stroke="var(--k-strasse-fuge)"
                  strokeWidth={4.2}
                  strokeLinecap="butt"
                  strokeDasharray="0.22 4.4"
                />
                <path
                  d={NEBENSTRASSEN}
                  stroke="var(--k-strasse-fuge)"
                  strokeWidth={2.6}
                  strokeLinecap="butt"
                  strokeDasharray="0.2 3.8"
                />
                <path d={STRASSEN} stroke="var(--k-strasse-fuge)" strokeWidth={0.22} />
              </g>
              {/* Brücken: an jeder Stelle, an der eine Straße Wasser quert */}
              {BRUECKEN.map(([x, y, a, l, b], i) => (
                <g key={`br${i}`} transform={`translate(${x} ${y}) rotate(${a})`}>
                  <rect
                    x={-l / 2 + 0.7}
                    y={-b / 2 + 1.1}
                    width={l}
                    height={b}
                    rx={0.7}
                    fill="var(--k-schatten)"
                  />
                  <rect x={-l / 2} y={-b / 2} width={l} height={b} rx={0.7} fill="var(--k-bruecke)" />
                  <g fill="var(--k-bruecke-rand)">
                    <rect x={-l / 2} y={-b / 2} width={l} height={1} rx={0.5} />
                    <rect x={-l / 2} y={b / 2 - 1} width={l} height={1} rx={0.5} />
                    {[-l / 2, l / 2 - 1.4].map((px) => (
                      <g key={px}>
                        <rect x={px} y={-b / 2 - 0.5} width={1.4} height={1.6} rx={0.4} />
                        <rect x={px} y={b / 2 - 1.1} width={1.4} height={1.6} rx={0.4} />
                      </g>
                    ))}
                  </g>
                </g>
              ))}
              {/* Fähre Iloilo–Guimaras: gepunktete Linie über das Wasser (kein Straßenstil) */}
              <path
                d={FAEHREN}
                fill="none"
                stroke="var(--k-schaum)"
                strokeWidth={1.7}
                strokeDasharray="0.01 3.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.95}
              />
              {/* Gesperrte Gebiete: flache, geschichtete Wolkenbänder statt eines deckenden Blocks */}
              <g fill="none" stroke="var(--k-wolke)" strokeLinejoin="round">
                <path d={FELDRAND} strokeWidth={84} opacity={0.16} />
                <path d={FELDRAND} strokeWidth={46} opacity={0.22} />
              </g>
              <g transform="translate(0 7)" fill="var(--k-wolke-tief)">
                <path d={WOLKENDECKE} fillRule="evenodd" />
                <path d={WOLKENRAND} />
              </g>
              <g transform="translate(0 3)" fill="var(--k-wolke-schatten)">
                <path d={WOLKENSAUM} />
              </g>
              <g fill="var(--k-wolke)">
                <path d={WOLKENDECKE} fillRule="evenodd" />
                <path d={WOLKENRAND} />
                <path d={WOLKENSAUM} opacity={0.9} />
              </g>
            </svg>

            {WELLEN.map(([x, y], i) => (
              <div
                key={`we${i}`}
                className="welle"
                style={{ ...ort(x, y), animationDelay: `${-((i * 1.9) % 11)}s` }}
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

            {BERGE.filter((b) => b[3] !== 3).flatMap(([x, y, g], i) =>
              (['hinten', 'vorne'] as const).map((teil) => (
                <div
                  key={`kr${i}${teil}`}
                  className={`aufrecht kranz ${teil}`}
                  style={
                    {
                      ...ort(x, y + (teil === 'hinten' ? -1.5 : 1.5)),
                      '--g': g,
                      animationDelay: `${-i * 2.3}s`,
                    } as React.CSSProperties
                  }
                >
                  <img
                    src={KRANZ[teil]}
                    alt=""
                    draggable={false}
                    style={{ animationDelay: `${-i * 2.3}s` }}
                  />
                </div>
              )),
            )}

            {BUESCHE.map(([x, y, g], i) => (
              <div
                key={`bu${i}`}
                className="aufrecht busch schattig"
                style={{ ...ort(x, y), '--g': g, '--sw': 30 * g } as React.CSSProperties}
              >
                <img src={BUSCHBILDER[(i * 7) % 4]} alt="" draggable={false} />
              </div>
            ))}

            {HUETTEN.map(([x, y], i) => (
              <div
                key={`hu${i}`}
                className="aufrecht huette schattig"
                style={{ ...ort(x, y), '--sw': 16 } as React.CSSProperties}
              >
                <img src={HUETTE} alt="" draggable={false} />
              </div>
            ))}

            {PALMEN.map(([x, y, g], i) => (
              <div
                key={`p${i}`}
                className="aufrecht palme schattig"
                style={{ ...ort(x, y), '--g': g, '--sw': 16 * g } as React.CSSProperties}
              >
                <Palme spiegeln={i % 2 === 1} />
              </div>
            ))}

            {BOOTE.map(([x, y, r], i) => (
              <div
                key={`bo${i}`}
                className="aufrecht boot"
                style={{ ...ort(x, y), '--richtung': r } as React.CSSProperties}
              >
                <Faehre />
              </div>
            ))}

            {WOLKEN.map(([x, y, g, form, d], i) => (
              <div
                key={`c${i}`}
                className="aufrecht wolke"
                style={{ ...ort(x, y), '--g': g, opacity: d } as React.CSSProperties}
              >
                <Wolke form={form} spiegeln={i % 2 === 1} />
              </div>
            ))}

            {/* 5 Orte: Gebäude auf freier Fläche neben der Straße, einheitliche Größe */}
            {HALTE.map((h) => {
              const zustand = zustandVon(h.ort, fertig)
              return (
                <div
                  key={`g-${h.ort}`}
                  className={`aufrecht ort-gebaeude schattig linie-${h.linie} ${zustand} ${h.ort === START ? 'gross' : ''}`}
                  style={{ ...ort(...GEBAEUDE[h.ort]), '--sw': 46 } as React.CSSProperties}
                  onClick={() => waehle(h.ort)}
                >
                  <Wahrzeichen ort={h.ort} className="karten-wahrzeichen" />
                </div>
              )
            })}

            <div className="aufrecht jeep" ref={jeep}>
              <div className="jeep-innen">
                <Jeepney />
              </div>
            </div>

            {/* 7 Beschriftungen zuletzt: Schild am Halt, Name weicht automatisch auf eine freie Seite aus */}
            <div className="aufrecht stadt-sammel" style={ort(...GEBAEUDE[START])}>
              <div className="schild-gruppe seite-r" data-anker="gebaeude">
                <span className="ortsname">
                  <b className="zaehler">
                    {stadtFertig}/{STADT.length}
                  </b>
                  Iloilo City
                </span>
              </div>
            </div>

            {HALTE.map((h) => {
              const [x, y] = POS[h.ort]
              const zustand = zustandVon(h.ort, fertig)
              return (
                <div
                  key={h.ort}
                  className={`aufrecht halt linie-${h.linie} ${zustand}`}
                  style={ort(x, y)}
                  onClick={() => waehle(h.ort)}
                >
                  <div className="schild-gruppe seite-r">
                    <span key={zustand} className={`schild ${zustand}`}>
                      {zustand === 'erreicht' ? <Haken /> : zustand === 'offen' ? <Los /> : <Schloss />}
                    </span>
                    <span className="ortsname">{h.ort}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="steuerung">
        <button className="zoom" onClick={() => zoome(2)} disabled={grenze.max} aria-label="Hineinzoomen">
          +
        </button>
        <button className="zoom" onClick={() => zoome(0.5)} disabled={grenze.min} aria-label="Herauszoomen">
          −
        </button>
        <button onClick={() => fliegeZu(uebersicht())}>Übersicht</button>
        <button className="haupt-knopf" onClick={zumJeepney}>
          Zum Jeepney
        </button>
      </div>
      <div className="prototyp-regler">
        {unterwegs ? (
          <p>Unterwegs nach {jeepBei} …</p>
        ) : hier === 'offen' ? (
          <>
            <p>
              Lektion in <b>{jeepBei}</b> (Test)
            </p>
            <button onClick={() => setFertig((f) => new Set(f).add(jeepBei))}>Lektion abschließen</button>
          </>
        ) : (
          <p>Tippe einen offenen Ort an, der Jeepney fährt hin.</p>
        )}
        <div className="test-knoepfe">
          <button
            className="leise"
            onClick={() => {
              setFertig(new Set())
              setJeepBei(START)
            }}
          >
            Neu anfangen
          </button>
          <button className="leise" onClick={() => setFertig(new Set(HALTE.map((h) => h.ort)))}>
            Alles frei
          </button>
        </div>
      </div>
      {verstoesse && (
        <button
          className={`pruef-plakette ${verstoesse.length ? 'fehler' : ''}`}
          onClick={() => console.table(verstoesse)}
          title="Prüfung der Platzierungsregeln (nur im Entwicklungsmodus); Liste in der Konsole"
        >
          Prüfung: {verstoesse.length} {verstoesse.length === 1 ? 'Verstoß' : 'Verstöße'}
        </button>
      )}
      <p className="quelle">
        Kartendaten: geoBoundaries (NAMRIA, PSA, OCHA), CC BY 3.0 IGO · Höhen: SRTM (NASA) über AWS Terrain
        Tiles · Straßen und Flüsse: © OpenStreetMap-Mitwirkende, ODbL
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
type P = [number, number]
const bez = (a: P, b: P, c: P, d: P, t: number): P => {
  const u = 1 - t
  return [
    u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
    u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
  ]
}
const pfad = (pts: P[]) => 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z'
const fest = (i: number) => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1 // fester Zufall

/** Ein Gipfel: breiter, weich auslaufender Fuß, bewaldete Hänge, steinige Spitze mit Graten und Rinnen */
function Gipfel({
  x,
  oben,
  b,
  f,
  unten = 140,
  wald = true,
}: {
  x: number
  oben: number
  b: number
  f: Farben
  unten?: number
  wald?: boolean
}) {
  const h = unten - oben
  const y = (t: number) => oben + h * t
  // Flanken als Kurven: unten flach auslaufend, oben steil
  const L: [P, P, P, P] = [
    [x - b * 1.2, unten],
    [x - b * 0.72, unten - 6],
    [x - b * 0.5, oben],
    [x, oben],
  ]
  const R: [P, P, P, P] = [
    [x, oben],
    [x + b * 0.5, oben],
    [x + b * 0.72, unten - 6],
    [x + b * 1.2, unten],
  ]
  const links = (t: number) => bez(...L, t)
  const rechts = (t: number) => bez(...R, t)
  const stufen = (von: number, bis: number, n: number, fn: (t: number) => P) =>
    Array.from({ length: n + 1 }, (_, i) => fn(von + ((bis - von) * i) / n))
  // Breite des Bergs auf einer Höhe (für Bäume am Hang)
  const randX = (yy: number, seite: 'l' | 'r') => {
    const fn = seite === 'l' ? links : rechts
    let best = fn(0)
    for (let t = 0; t <= 1; t += 0.02) {
      const p = fn(t)
      if (Math.abs(p[1] - yy) < Math.abs(best[1] - yy)) best = p
    }
    return best[0]
  }
  const grat: P[] = [
    [x - b * 0.02, y(0.22)],
    [x + b * 0.1, y(0.45)],
    [x + b * 0.04, y(0.7)],
    [x + b * 0.12, unten],
  ]
  // Steinige Kappe mit gezackter Unterkante
  const kappeL = stufen(0.8, 1, 5, links)
  const kappeR = stufen(0, 0.2, 5, rechts)
  const [lx, ly] = kappeL[0]
  const [rx, ry] = kappeR[kappeR.length - 1]
  const zacken: P[] = [
    [rx, ry],
    [x + b * 0.2, y(0.2)],
    [x + b * 0.12, y(0.25)],
    [x + b * 0.04, y(0.21)],
    [x - b * 0.06, y(0.25)],
    [x - b * 0.14, y(0.2)],
    [lx + b * 0.04, ly + h * 0.03],
  ]
  const kappe = [...kappeR, ...zacken.slice(1), ...kappeL]
  const kappeSchatten: P[] = [
    ...kappeR,
    [x + b * 0.2, y(0.2)],
    [x + b * 0.12, y(0.25)],
    [x + b * 0.06, y(0.21)],
    [x + b * 0.02, y(0.12)],
  ]
  // Bäume in Reihen am Hang
  const baeume: [number, number, number, boolean][] = []
  if (wald)
    [0.5, 0.6, 0.7, 0.8, 0.9].forEach((t, r) => {
      const yy = y(t)
      const x0 = randX(yy, 'l') + 4
      const x1 = randX(yy, 'r') - 4
      for (let xx = x0, i = 0; xx < x1; xx += 7 + fest(r * 31 + i) * 4, i++)
        if (fest(r * 17 + i * 3) < 0.25 + t * 0.6)
          baeume.push([xx, yy + fest(i + r) * 3, 2.6 + t * 2.2, xx > x + b * 0.08])
    })
  return (
    <g>
      <path d={pfad([...stufen(0, 1, 16, links), ...stufen(0, 1, 16, rechts).slice(1)])} fill={f.licht} />
      <path d={pfad([...stufen(0, 1, 16, rechts), ...grat.reverse()])} fill={f.schatten} />
      {/* Grate und Rinnen */}
      <path
        d={pfad([
          [x - b * 0.12, y(0.3)],
          [x - b * 0.34, y(0.62)],
          [x - b * 0.22, y(0.5)],
        ])}
        fill={f.grat}
      />
      <path
        d={pfad([
          [x - b * 0.28, y(0.52)],
          [x - b * 0.48, y(0.86)],
          [x - b * 0.36, y(0.76)],
        ])}
        fill={f.grat}
      />
      <path
        d={pfad([
          [x - b * 0.2, y(0.42)],
          [x - b * 0.17, y(0.72)],
          [x - b * 0.24, y(0.6)],
        ])}
        fill={f.furche}
        opacity={0.5}
      />
      <path
        d={pfad([
          [x + b * 0.28, y(0.34)],
          [x + b * 0.42, y(0.76)],
          [x + b * 0.34, y(0.72)],
        ])}
        fill={f.furche}
      />
      <path
        d={pfad([
          [x + b * 0.46, y(0.6)],
          [x + b * 0.6, y(0.9)],
          [x + b * 0.53, y(0.9)],
        ])}
        fill={f.furche}
      />
      {/* Stein */}
      <path d={pfad(kappe)} fill="var(--k-fels-licht)" />
      <path d={pfad(kappeSchatten)} fill="var(--k-fels-schatten)" />
      <path
        d={`M${x - b * 0.16} ${y(0.1)}Q${x - b * 0.12} ${oben + 1} ${x - b * 0.01} ${oben + 1.2}`}
        stroke="var(--k-fels-glanz)"
        strokeWidth={2.4}
        strokeLinecap="round"
        fill="none"
      />
      <path
        d={`M${x - b * 0.1} ${y(0.2)}l${b * 0.04} ${h * 0.08}M${x + b * 0.13} ${y(0.16)}l${b * 0.03} ${h * 0.1}`}
        stroke="var(--k-fels-riss)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {baeume.map(([bx, by, r, schatten], i) => (
        <g key={i}>
          <circle cx={bx} cy={by} r={r} fill={schatten ? 'var(--k-wald-schatten)' : 'var(--k-wald)'} />
          {!schatten && (
            <circle cx={bx - r * 0.3} cy={by - r * 0.35} r={r * 0.38} fill="var(--k-wald-licht)" />
          )}
        </g>
      ))}
    </g>
  )
}

/** Reisfeld: Parzellen mit erhöhten Erddämmen, geflutet oder bepflanzt */
function Reisfeld({ x, y, r, w, i }: { x: number; y: number; r: number; w: number; i: number }) {
  const sp = r > 11 ? 3 : 2
  const breit = r * 2
  const hoch = r * 1.25
  const damm = Math.max(0.9, r * 0.09)
  const pw = (breit - damm * (sp + 1)) / sp
  const ph = (hoch - damm * 3) / 2
  const x0 = x - r
  const y0 = y - hoch / 2
  const parzellen: [number, number, number][] = []
  for (let zy = 0; zy < 2; zy++)
    for (let zx = 0; zx < sp; zx++) {
      const z = fest(i * 11 + zy * 5 + zx * 3)
      // 0 = geflutet, 1 = jung, 2 = reif
      parzellen.push([
        x0 + damm + zx * (pw + damm),
        y0 + damm + zy * (ph + damm),
        z < 0.38 ? 0 : z < 0.82 ? 1 : 2,
      ])
    }
  return (
    <g transform={`rotate(${w} ${x} ${y})`}>
      {/* Damm-Seitenfläche (Höhe) und Dammkrone */}
      <rect x={x0} y={y0 + 0.7} width={breit} height={hoch} rx={damm} fill="var(--k-damm-seite)" />
      <rect x={x0} y={y0} width={breit} height={hoch} rx={damm} fill="var(--k-damm)" />
      {parzellen.map(([px, py, art], k) => (
        <g key={k}>
          <rect x={px} y={py} width={pw} height={ph} rx={0.5} fill="var(--k-damm-seite)" />
          <rect
            x={px}
            y={py + 0.45}
            width={pw}
            height={ph - 0.45}
            rx={0.5}
            fill={art === 0 ? 'var(--k-reis-wasser)' : art === 1 ? 'var(--k-feld)' : 'var(--k-reis-gold)'}
          />
          {art === 0 ? (
            <path
              d={`M${px + pw * 0.18} ${py + ph * 0.4}h${pw * 0.3}M${px + pw * 0.55} ${py + ph * 0.72}h${pw * 0.22}`}
              stroke="var(--k-reis-glanz)"
              strokeWidth={0.45}
              strokeLinecap="round"
            />
          ) : (
            <rect
              x={px + 0.3}
              y={py + 0.6}
              width={pw - 0.6}
              height={ph - 0.9}
              fill={art === 1 ? 'url(#reihen)' : 'url(#reihen-gold)'}
            />
          )}
        </g>
      ))}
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
    const z = fest(i * 7 + saat * 13)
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

/** Vorberge: sanfte grüne Wellen vor dem Massiv, damit es weich ins Land übergeht */
function Vorberge({ saat }: { saat: number }) {
  return (
    <g>
      <path
        d="M0 140C16 128 40 122 64 125C86 117 116 119 136 125C160 118 192 120 212 128C224 131 234 135 240 140Z"
        fill="var(--k-huegel)"
      />
      <path
        d="M64 125C86 117 116 119 136 125C122 128 104 131 96 140L84 140C84 134 76 128 64 125Z"
        fill="var(--k-huegel-schatten)"
      />
      <path
        d="M212 128C224 131 234 135 240 140L214 140C216 135 216 131 212 128Z"
        fill="var(--k-huegel-schatten)"
      />
      <Baeume von={10} bis={230} unten={138} schritt={9} saat={saat} />
    </g>
  )
}

/** Bergmassiv in drei Varianten: runde Kappe, sanfte Kette, Gipfel mit Wolkenkragen und Bach */
function Berg({ variante }: { variante: number }) {
  const v = variante % 3
  return (
    <svg viewBox="0 0 240 150" aria-hidden="true">
      {v === 0 && (
        <>
          <Gipfel x={170} oben={46} b={62} f={FERN} wald={false} />
          <Gipfel x={104} oben={30} b={86} f={NAH} unten={138} />
          <Gipfel x={196} oben={84} b={40} f={NAH} unten={138} />
        </>
      )}
      {v === 1 && (
        <>
          <Gipfel x={60} oben={52} b={58} f={FERN} wald={false} />
          <Gipfel x={186} oben={60} b={56} f={NAH} unten={138} />
          <Gipfel x={52} oben={70} b={54} f={NAH} unten={138} />
          <Gipfel x={122} oben={34} b={74} f={NAH} unten={138} />
        </>
      )}
      {v === 2 && (
        <>
          <Gipfel x={176} oben={56} b={56} f={FERN} wald={false} />
          <Gipfel x={112} oben={22} b={90} f={NAH} unten={138} />
          {/* Bach vom Hang ins Flachland */}
          <path
            d="M124 70C120 84 128 94 122 108C118 118 122 128 128 136"
            stroke="var(--k-flach)"
            strokeWidth="3.6"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M124 70C120 84 128 94 122 108C118 118 122 128 128 136"
            stroke="var(--k-reis-glanz)"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeDasharray="3 4"
            fill="none"
          />
        </>
      )}
      <Vorberge saat={variante + 1} />
    </svg>
  )
}

/** Hügel: runde Kuppe mit Licht- und Schattenseite, Bäumen und weichem Fuß */
function Huegel() {
  return (
    <svg viewBox="0 0 240 150" aria-hidden="true">
      <path d="M10 140C40 120 66 64 120 60C174 64 200 120 230 140Z" fill="var(--k-huegel)" />
      <path
        d="M120 60C174 64 200 120 230 140L140 140C146 108 140 80 120 60Z"
        fill="var(--k-huegel-schatten)"
      />
      <path d="M58 98C72 78 92 66 114 63C96 72 80 84 68 102Z" fill="var(--k-berg-grat)" />
      <Baeume von={70} bis={170} unten={104} schritt={11} saat={7} />
      <Baeume von={46} bis={196} unten={122} schritt={10} saat={9} />
      <Vorberge saat={5} />
    </svg>
  )
}

/** Palme im Stil der Referenz: geschwungener Stamm, kräftige Wedel */
function Palme({ spiegeln }: { spiegeln: boolean }) {
  return (
    <svg viewBox="0 0 60 80" aria-hidden="true" style={spiegeln ? { transform: 'scaleX(-1)' } : undefined}>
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
const WOLKENFARBEN = { wolke: PALETTE.wolke, licht: '#ffffff', schatten: '#d6e7f0', tief: '#bcd6e4' }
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

// Büsche als fertige Bilder (Entwurf II: wolkig mit Kontur, Entwurf III: tropisch gemischt)
const BUSCHBILDER = [
  `<g transform="translate(50 34)"><path d="M-36 12C-44 -4 -30 -18 -16 -12C-14 -28 10 -30 16 -16C28 -24 44 -12 38 2C46 10 38 22 28 18H-30C-38 20 -40 16 -36 12Z" fill="${PALETTE.wald}"/><path d="M-34 8C-40 -6 -28 -16 -16 -10C-14 -24 8 -26 14 -14C26 -20 40 -10 34 2C40 8 34 16 26 14H-28C-34 14 -36 12 -34 8Z" fill="${PALETTE.gruenDunkel}"/><path d="M-20 -6C-16 -16 -4 -18 4 -12" fill="none" stroke="${PALETTE.gruenHell}" stroke-width="3" stroke-linecap="round"/><path d="M18 -8C24 -12 30 -8 30 -2" fill="none" stroke="${PALETTE.gruenHell}" stroke-width="2.5" stroke-linecap="round"/></g>`,
  `<g transform="translate(50 44)"><path d="M-16 8C-22 -2 -12 -12 -2 -8C2 -16 16 -14 16 -4C22 0 18 10 12 10H-12Z" fill="${PALETTE.wald}"/><path d="M-14 6C-18 -2 -10 -9 -2 -6C2 -12 14 -10 14 -2C18 2 14 8 10 8H-10Z" fill="${PALETTE.gruenDunkel}"/><path d="M-8 -3C-6 -7 -1 -8 2 -6" fill="none" stroke="${PALETTE.gruenHell}" stroke-width="2" stroke-linecap="round"/></g>`,
  `<g transform="translate(50 44)"><g fill="${PALETTE.wald}"><path d="M0 10C-6 -6 -24 -14 -36 -10C-24 -6 -12 2 0 10Z"/><path d="M0 10C4 -8 20 -18 34 -16C22 -10 10 0 0 10Z"/><path d="M0 10C-2 -10 2 -26 10 -34C8 -20 6 -4 0 10Z"/></g><g fill="${PALETTE.gruen}"><path d="M0 10C-10 -2 -26 -4 -34 2C-22 0 -10 4 0 10Z"/><path d="M0 10C10 -2 26 -2 34 4C22 2 10 4 0 10Z"/></g></g>`,
  `<g transform="translate(50 46)"><circle r="10" fill="${PALETTE.gruenDunkel}"/><circle cx="10" cy="4" r="7" fill="${PALETTE.gruen}"/><path d="M-6 -4C-4 -8 0 -9 3 -8" fill="none" stroke="${PALETTE.gruenHell}" stroke-width="2" stroke-linecap="round"/></g>`,
].map(
  (inhalt) =>
    'data:image/svg+xml,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 60" width="200" height="120">${inhalt}</svg>`,
    ),
)

// Nipa-Hütte auf Stelzen (fertiges Bild), steht an manchen Reisfeldern
const HUETTE =
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="80" height="80"><path d="M11 26V37M29 26V37M20 28V37" stroke="#8a5a32" stroke-width="2"/><path d="M8 30H32" stroke="#8a5a32" stroke-width="1.4"/><rect x="9" y="16" width="22" height="12" fill="#d9a35b"/><path d="M9 20H31M9 24H31" stroke="#c48d48" stroke-width=".8"/><rect x="17" y="19" width="6" height="9" fill="#7a4e2a"/><path d="M4 17L20 4L36 17Z" fill="#c9a04a"/><path d="M20 4L36 17H24Z" fill="#a67f34"/><path d="M8 15L20 5.5" stroke="#e0c070" stroke-width="1" stroke-linecap="round"/></svg>`,
  )

// Wolkenkranz um einen Gipfel als zwei fertige Bilder: hinterer und vorderer Bogen einer flachen Ellipse,
// geschichtet in drei Tönen (Schatten, Wolke, Licht), ohne Konturen
const KRANZ = (() => {
  const bogen = (vorne: boolean) => {
    const kugeln: [number, number, number][] = []
    for (let k = 0; k <= 12; k++) {
      const w = Math.PI * (k / 12)
      const r = 7 + 4 * Math.sin(w) + (k % 3) * 1.2
      kugeln.push([75 - 60 * Math.cos(w), 26 + (vorne ? 1 : -1) * 11 * Math.sin(w), vorne ? r : r * 0.85])
    }
    const kreise = (dx: number, dy: number, m: number, farbe: string, deck = 1) =>
      kugeln
        .map(
          ([x, y, r]) =>
            `<circle cx="${(x + dx).toFixed(1)}" cy="${(y + dy).toFixed(1)}" r="${(r * m).toFixed(1)}" fill="${farbe}" opacity="${deck}"/>`,
        )
        .join('')
    return (
      'data:image/svg+xml,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 52" width="300" height="104">` +
          kreise(1.5, 3, 1, '#c3dbe7', 0.7) +
          kreise(0, 0, 1, '#f1f7fb', 0.82) +
          kreise(-1.6, -2.2, 0.55, '#ffffff', 0.75) +
          `</svg>`,
      )
    )
  }
  return { hinten: bogen(false), vorne: bogen(true) }
})()

/** Kleine Fähre Iloilo–Guimaras: weißer Rumpf, flaches Deck, sanftes Schaukeln */
function Faehre() {
  return (
    <svg viewBox="0 0 44 26" aria-hidden="true">
      <path d="M4 17H40L35 24H9Z" fill="var(--k-schiff-rumpf-schatten)" />
      <path d="M4 17H40L37.5 20.5H6.5Z" fill="var(--k-schiff-rumpf)" />
      <rect x="11" y="9" width="21" height="8" rx="1.5" fill="var(--k-schiff-deck)" />
      <rect x="23" y="9" width="9" height="8" rx="1.5" fill="var(--k-schiff-deck-schatten)" />
      <path
        d="M13 12.5H29"
        stroke="var(--k-schiff-fenster)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="2.2 1.6"
      />
      <rect x="15" y="4" width="9" height="5" rx="1" fill="var(--k-schiff-rumpf)" />
      <rect x="20" y="1.5" width="2.6" height="3" fill="var(--k-schiff-deck-schatten)" />
    </svg>
  )
}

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

/** Kleine Symbole für die Ortsschilder (keine Emojis) */
function Haken() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-label="geschafft">
      <path
        d="M3 8.5l3.2 3L13 4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
function Los() {
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" aria-label="offen">
      <path
        d="M5 3.2v9.6c0 .6.6.9 1.1.6l7.3-4.8c.5-.3.5-.9 0-1.2L6.1 2.6C5.6 2.3 5 2.6 5 3.2Z"
        fill="currentColor"
      />
    </svg>
  )
}
function Schloss() {
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" aria-label="noch im Nebel">
      <rect x="3" y="7" width="10" height="7.5" rx="2" fill="currentColor" />
      <path d="M5.3 7V5.2a2.7 2.7 0 0 1 5.4 0V7" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}
