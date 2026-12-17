// Lernpfad als echte Karte: Iloilo, Iloilo Strait und Guimaras in schräger Vogelperspektive.
// Prototyp – noch ohne Anbindung an den Lernstand (Fortschritt wird hier simuliert).
import { useCallback, useEffect, useRef, useState } from 'react'
import { Wahrzeichen } from '../src/Landschaft'
import { BREITE, HOEHE, LAND, ORTE } from './geodaten'

const NEIGUNG = 40 // Grad, um die die Karte nach hinten kippt
const PERSPEKTIVE = 1100
const RAD = (NEIGUNG * Math.PI) / 180

// Projektion wie in geodaten.ts (1 Breitengrad = 1000 Einheiten)
const projiziere = (lon: number, lat: number): [number, number] => [
  (lon - 121.85) * Math.cos((10.8 * Math.PI) / 180) * 1000,
  (11.25 - lat) * 1000,
]

// Reihenfolge der Halte wie in src/route.ts (Linie 1 und 2)
const HALTE: { ort: string; linie: number }[] = [
  ...['Jaro', 'Molo', 'La Paz', 'Mandurriao', 'Arevalo', 'Lapuz', 'City Proper'].map((ort) => ({
    ort,
    linie: 1,
  })),
  ...[
    'Pavia',
    'Santa Barbara',
    'Cabatuan',
    'Janiuay',
    'Passi',
    'Oton',
    'Tigbauan',
    'Guimbal',
    'Miag-ao',
    'San Joaquin',
    'Jordan',
    'Buenavista',
    'Nueva Valencia',
  ].map((ort) => ({ ort, linie: 2 })),
]

// Bergland im Westen Panays (Zentralkordillere) und kleine Hügel auf Guimaras – nur Dekoration
const BERGE: [number, number, number][] = [
  [122.02, 10.86, 1.2],
  [122.1, 10.97, 1],
  [122.17, 11.07, 1.15],
  [122.24, 10.8, 0.85],
  [122.08, 10.74, 0.9],
  [122.28, 11.16, 0.95],
  [121.98, 11.02, 1.05],
  [122.2, 10.9, 0.8],
  [122.36, 11.02, 0.7],
  [122.62, 10.62, 0.55],
  [122.12, 11.2, 0.9],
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

  // Übersicht: alle Halte im Bild
  const uebersicht = useCallback(() => {
    const el = buehne.current
    const xs = HALTE.map((h) => ORTE[h.ort][0])
    const ys = HALTE.map((h) => ORTE[h.ort][1])
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    const s = el
      ? Math.min(el.clientWidth / (x1 - x0 + 120), el.clientHeight / ((y1 - y0 + 160) * Math.cos(RAD)))
      : 0.6
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2 + 30, s }
  }, [])

  const minZoom = useCallback(() => {
    const el = buehne.current
    return el ? Math.min(el.clientWidth / BREITE, el.clientHeight / HOEHE) * 0.8 : 0.3
  }, [])

  const zeichne = useCallback(() => {
    const e = ebene.current
    if (!e) return
    const k = kam.current
    k.s = Math.max(minZoom(), Math.min(9, k.s))
    k.x = Math.max(0, Math.min(BREITE, k.x))
    k.y = Math.max(HOEHE * 0.1, Math.min(HOEHE, k.y))
    // Scharf bleibt die Karte, weil sie in Zeichengröße R gerendert wird; während eine Geste
    // oder Kamerafahrt läuft, wird nur per CSS-scale nachgezogen und erst danach neu gezeichnet.
    const R = raster.current
    const rest = k.s / R
    e.style.transform = `rotateX(${NEIGUNG}deg) scale(${rest}) translate(${-k.x * R}px, ${-k.y * R}px)`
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
  const zumHalt = () => {
    const [x, y] = ORTE[aktuell.ort]
    fliegeZu({ x, y, s: aktuell.linie === 1 ? 6.5 : 2.4 })
  }

  // Straße: weiche Kurve durch alle Halte (Catmull-Rom → Bézier)
  const punkte = HALTE.map((h) => ORTE[h.ort])
  const strasse = punkte
    .map((p, i) => {
      if (i === 0) return `M${p[0]} ${p[1]}`
      const p0 = punkte[i - 2] ?? punkte[i - 1]
      const p1 = punkte[i - 1]
      const p3 = punkte[i + 1] ?? p
      const c1 = [p1[0] + (p[0] - p0[0]) / 6, p1[1] + (p[1] - p0[1]) / 6]
      const c2 = [p[0] - (p3[0] - p1[0]) / 6, p[1] - (p3[1] - p1[1]) / 6]
      return `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p[0]} ${p[1]}`
    })
    .join('')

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
              {/* Wasser wird zur Küste hin heller: zwei weiche Ringe */}
              <path d={LAND} fill="none" stroke="var(--k-meer)" strokeWidth={34} strokeLinejoin="round" />
              <path d={LAND} fill="none" stroke="var(--k-flach)" strokeWidth={12} strokeLinejoin="round" />
              {/* Kante: das Land bekommt etwas Dicke */}
              <path
                d={LAND}
                transform="translate(0 3.5)"
                fill="var(--k-kante)"
                stroke="var(--k-kante)"
                strokeWidth={1}
              />
              <path d={LAND} fill="none" stroke="var(--k-strand)" strokeWidth={3.2} strokeLinejoin="round" />
              <path
                d={LAND}
                fill="var(--k-land)"
                stroke="var(--k-land)"
                strokeWidth={0.9}
                strokeLinejoin="round"
              />
              {/* Straße */}
              <path
                d={strasse}
                fill="none"
                stroke="var(--k-strasse-rand)"
                strokeWidth={5}
                strokeLinecap="round"
              />
              <path
                d={strasse}
                fill="none"
                stroke="var(--k-strasse)"
                strokeWidth={3.6}
                strokeLinecap="round"
              />
              <path
                d={strasse}
                fill="none"
                stroke="#fffdf8"
                strokeWidth={0.6}
                strokeDasharray="3 3"
                strokeLinecap="round"
              />
            </svg>

            {BERGE.map(([lon, lat, g], i) => {
              const [x, y] = projiziere(lon, lat)
              return (
                <div
                  key={`b${i}`}
                  className="aufrecht berg"
                  style={{ ...ort(x, y), '--g': g } as React.CSSProperties}
                >
                  <Berg />
                </div>
              )
            })}

            <div className="aufrecht stadt-sammel" style={ort(...ORTE['Iloilo City'])}>
              <div className="schild-gruppe">
                <span className="schild erreicht">7</span>
                <span className="ortsname">Iloilo City</span>
              </div>
            </div>

            {HALTE.map((h, i) => {
              const [x, y] = ORTE[h.ort]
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
      </div>
      <p className="quelle">Kartendaten: geoBoundaries (NAMRIA, PSA, OCHA), CC BY 3.0 IGO</p>
    </div>
  )
}

/** Flacher, matter Berg mit Licht- und Schattenseite */
function Berg() {
  return (
    <svg viewBox="0 0 120 70" aria-hidden="true">
      <ellipse cx="60" cy="66" rx="56" ry="5" fill="var(--k-kante)" opacity=".55" />
      <path d="M6 66 C26 50 40 14 60 10 C80 14 94 50 114 66Z" fill="var(--k-berg)" />
      <path d="M60 10 C80 14 94 50 114 66 L60 66 C66 44 64 24 60 10Z" fill="var(--k-berg-schatten)" />
      <path
        d="M48 26 C54 18 58 12 60 10 C62 12 66 18 72 26 C66 24 62 28 60 26 C58 28 54 24 48 26Z"
        fill="#f3ecd9"
      />
    </svg>
  )
}
