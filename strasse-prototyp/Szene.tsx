// Die Szene eines Halts als Seitenansicht in fünf Ebenen (von hinten nach vorn): Himmel, Ferne,
// Mitte, Straße, Strand. Jede Ebene ist eine eigene Komponente mit eigenem Parallax-Faktor; für die
// spätere Fahrt muss nur `kamera` wandern, dann verschieben sich die Ebenen verschieden schnell.
//
// Koordinaten in Szenen-Einheiten: x = 0 ist der aktuelle Halt, y = 0 ist die Wasserkante,
// nach oben negativ. Auf dem iPhone entspricht eine Einheit knapp einem Bildpunkt.
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import {
  Busch,
  Carabao,
  Haltestelle,
  JeepneySeite,
  Mangobaum,
  NipaHuette,
  Palme,
  SariSari,
  Tricycle,
  Wolke,
  weich,
} from './figuren'
import { WAHRZEICHEN } from './wahrzeichen'
import type { DekoArt, HaltInfo } from './szenen'

// Höhenlinien der Szene
const SAND = -22 // Strand von hier bis zur Wasserkante
const MAUER = -28 // Oberkante der Ufermauer
const FAHRBAHN = -64 // hintere Kante der Fahrbahn
const GEHWEG = -72 // hintere Kante des Gehwegs
const BODEN_MITTE = -114 // hier stehen Wahrzeichen und Deko (erhöht hinter der Straße)
const BODEN_NAH = -80 // Büsche gleich hinter dem Gehweg
const HORIZONT = -156

const MIN_HOEHE = 380

const mod = (a: number, n: number) => ((a % n) + n) % n // so viel muss über dem Wasserstreifen mindestens sichtbar sein

interface Blick {
  breite: number
  oben: number
  unten: number
  kamera: number
}

/** Eine Ebene: ein eigenes SVG, das sich mit `faktor` gegen die Kamera verschiebt. */
function Ebene({
  blick,
  faktor,
  name,
  children,
}: {
  blick: Blick
  faktor: number
  name: string
  children: ReactNode
}) {
  const links = blick.kamera * faktor - blick.breite / 2
  return (
    <svg
      className={`ebene ebene-${name}`}
      viewBox={`${links} ${blick.oben} ${blick.breite} ${blick.unten - blick.oben}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

/* ---------------- 1. Himmel ---------------- */

function Himmel({ blick }: { blick: Blick }) {
  const links = blick.kamera * 0.05 - blick.breite / 2
  // Wolken in lockeren Reihen; je höher der Himmel (Vollbild), desto mehr Reihen
  const wolken = []
  for (let r = 0; r < 4; r++) {
    const basis = HORIZONT - 150 - r * 125
    if (basis < blick.oben + 40) break
    const abstand = 250 + r * 40
    for (let i = Math.floor(links / abstand) - 1; i * abstand < links + blick.breite + abstand; i++)
      wolken.push({
        x: i * abstand + mod(i * 97 + r * 61, 120),
        y: basis - mod(i * 53 + r * 17, 50),
        b: 60 + mod(i * 41 + r * 29, 55) - r * 6,
        hell: 0.9 - r * 0.12,
      })
  }
  return (
    <Ebene blick={blick} faktor={0.05} name="himmel">
      <defs>
        <linearGradient id="himmel" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#bcdcd8" />
          <stop offset="0.55" stopColor="#d7e9e2" />
          <stop offset="1" stopColor="#f3ecd9" />
        </linearGradient>
        <radialGradient id="sonne">
          <stop offset="0" stopColor="#fff6dc" />
          <stop offset="0.35" stopColor="#fbeec8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fbeec8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect
        x={links - 10}
        y={blick.oben - 10}
        width={blick.breite + 20}
        height={HORIZONT - blick.oben + 60}
        fill="url(#himmel)"
      />
      <circle
        cx={links + blick.breite * 0.78}
        cy={Math.max(blick.oben + 70, HORIZONT - 250)}
        r="70"
        fill="url(#sonne)"
      />
      {wolken.map((w, i) => (
        <g key={i} transform={`translate(${w.x} ${w.y})`}>
          {weich(<Wolke b={w.b} hell={w.hell} />)}
        </g>
      ))}
    </Ebene>
  )
}

/* ---------------- 2. Ferne Landschaft ---------------- */

/** Weiche Hügellinie aus überlagerten Sinuswellen, immer gleich für die gleiche Stelle. */
function huegel(links: number, breite: number, basis: number, hoehe: number, welle: number, phase: number) {
  const punkte: string[] = []
  for (let x = links - 20; x <= links + breite + 20; x += 6) {
    const y =
      basis -
      hoehe *
        (0.55 +
          0.3 * Math.sin(x / welle + phase) +
          0.15 * Math.sin(x / (welle * 0.43) + phase * 2.1) +
          0.08 * Math.sin(x / (welle * 0.19) + phase * 0.7))
    punkte.push(`${x.toFixed(1)} ${y.toFixed(1)}`)
  }
  return `M${links - 20} ${basis + 4}L${punkte.join('L')}L${links + breite + 20} ${basis + 4}z`
}

function Ferne({ blick }: { blick: Blick }) {
  const f = 0.3
  const links = blick.kamera * f - blick.breite / 2
  const palmen = []
  for (let i = Math.floor(links / 37) - 1; i * 37 < links + blick.breite + 40; i++)
    if ((i * 7) % 5 < 2) palmen.push({ x: i * 37 + ((i * 23) % 17), h: 16 + ((i * 11) % 9) })
  return (
    <Ebene blick={blick} faktor={f} name="ferne">
      <path d={huegel(links, blick.breite, HORIZONT + 2, 92, 150, 0.4)} fill="#cfe0d6" />
      <path d={huegel(links, blick.breite, HORIZONT + 2, 58, 95, 2.2)} fill="#bcd5c3" />
      {/* Baumreihe am Horizont mit kleinen Palmen */}
      <path d={huegel(links, blick.breite, HORIZONT + 4, 13, 22, 1.3)} fill="#abc9a6" />
      {palmen.map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${HORIZONT - 6})`} fill="#a3c29e" stroke="#a3c29e">
          <path d={`M0 0q1-${p.h / 2} 2-${p.h}`} strokeWidth="1.6" fill="none" />
          <path
            d={`M2 -${p.h}q-6 -3 -10 2q5 -4 10 -1q-4 -5 0 -8q2 4 0 8q6 -5 11 -1q-6 -2 -11 0z`}
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
        </g>
      ))}
    </Ebene>
  )
}

/* ---------------- 3. Mittlerer Hintergrund ---------------- */

const DEKO_BREITE: Record<DekoArt, number> = {
  palme: 46,
  'palme-klein': 34,
  mango: 74,
  busch: 40,
  'busch-bluete': 44,
  sarisari: 78,
  nipa: 66,
  carabao: 58,
}

function DekoFigur({ art }: { art: DekoArt }) {
  switch (art) {
    case 'palme':
      return <Palme h={118} neig={8} />
    case 'palme-klein':
      return <Palme h={88} neig={-6} />
    case 'mango':
      return <Mangobaum h={78} />
    case 'busch':
      return <Busch b={40} />
    case 'busch-bluete':
      return <Busch b={44} bluete />
    case 'sarisari':
      return <SariSari b={62} />
    case 'nipa':
      return <NipaHuette b={54} />
    case 'carabao':
      return <Carabao b={52} />
  }
}

/** Reiht die Deko vom Wahrzeichen aus nach außen auf. Kleine Stufen in der Tiefe lockern die Reihe auf. */
function reihe(arten: DekoArt[], start: number, richtung: 1 | -1) {
  let x = start
  return arten.map((art, i) => {
    const b = DEKO_BREITE[art]
    x += richtung * (b / 2 + 6)
    const stelle = { art, x, tiefe: i % 2 ? -12 : 0 }
    x += richtung * (b / 2 + 6)
    return stelle
  })
}

function Mitte({ blick, halt, wahrzeichenX }: { blick: Blick; halt: HaltInfo; wahrzeichenX: number }) {
  const f = 1 // für die Fahrt später etwas kleiner (z. B. 0,8)
  const links = blick.kamera * f - blick.breite / 2
  const w = WAHRZEICHEN[halt.ort]
  const alle = [
    ...reihe(halt.deko.links, wahrzeichenX + (w?.links ?? -30) - 4, -1),
    ...reihe(halt.deko.rechts, wahrzeichenX + (w?.rechts ?? 30) + 4, 1),
  ]
  const nah = alle.filter((d) => d.art.startsWith('busch'))
  const deko = alle.filter((d) => !d.art.startsWith('busch')).sort((a, b) => a.tiefe - b.tiefe)
  return (
    <Ebene blick={blick} faktor={f} name="mitte">
      <defs>
        <linearGradient id="wiese" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#c3d6a6" />
          <stop offset="1" stopColor="#cfdcab" />
        </linearGradient>
      </defs>
      <rect
        x={links - 10}
        y={HORIZONT}
        width={blick.breite + 20}
        height={GEHWEG - HORIZONT + 2}
        fill="url(#wiese)"
      />
      <path d={`M${links - 10} ${HORIZONT}h${blick.breite + 20}`} stroke="#b7cc9a" strokeWidth="2" />
      {deko
        .filter((d) => d.tiefe < 0)
        .map((d, i) => (
          <g key={`h${i}`} transform={`translate(${d.x} ${BODEN_MITTE + d.tiefe}) scale(0.88)`}>
            {weich(<DekoFigur art={d.art} />)}
          </g>
        ))}
      {w && <g transform={`translate(${wahrzeichenX} ${BODEN_MITTE})`}>{weich(w.bild)}</g>}
      {deko
        .filter((d) => d.tiefe >= 0)
        .map((d, i) => (
          <g key={`v${i}`} transform={`translate(${d.x} ${BODEN_MITTE + d.tiefe})`}>
            {weich(<DekoFigur art={d.art} />)}
          </g>
        ))}
      {nah.map((d, i) => (
        <g key={`n${i}`} transform={`translate(${d.x} ${BODEN_NAH})`}>
          {weich(<DekoFigur art={d.art} />)}
        </g>
      ))}
    </Ebene>
  )
}

/* ---------------- 4. Straße mit Jeepney und Haltestelle ---------------- */

function Strasse({
  blick,
  halt,
  vorher,
  nachher,
  haltX,
  jeepX,
}: {
  blick: Blick
  halt: HaltInfo
  vorher?: HaltInfo
  nachher?: HaltInfo
  haltX: number
  jeepX: number
}) {
  const links = blick.kamera - blick.breite / 2
  const rechts = links + blick.breite
  // Nachbarhalte stehen knapp außerhalb des Bildes und sind nur angeschnitten zu sehen
  const nachbarAbstand = blick.breite / 2 + 12
  const striche = []
  for (let x = Math.floor(links / 30) * 30; x < rechts; x += 30) striche.push(x)
  return (
    <Ebene blick={blick} faktor={1} name="strasse">
      {/* Gehweg */}
      <rect x={links - 10} y={GEHWEG} width={blick.breite + 20} height={FAHRBAHN - GEHWEG} fill="#e6ddca" />
      <rect x={links - 10} y={FAHRBAHN - 2} width={blick.breite + 20} height="2.4" fill="#cbbfa6" />
      {/* Fahrbahn aus Beton mit Fugen */}
      <rect x={links - 10} y={FAHRBAHN} width={blick.breite + 20} height={MAUER - FAHRBAHN} fill="#d8d1c2" />
      <rect x={links - 10} y={FAHRBAHN} width={blick.breite + 20} height="5" fill="#cec6b5" />
      {striche.map((x) => (
        <rect key={x} x={x} y={(FAHRBAHN + MAUER) / 2 - 1} width="15" height="2.6" rx="1.3" fill="#f6f1e6" />
      ))}
      {/* Ufermauer zum Strand */}
      <rect x={links - 10} y={MAUER} width={blick.breite + 20} height="9" fill="#e4dac6" />
      <rect x={links - 10} y={MAUER + 6} width={blick.breite + 20} height="3" fill="#cbbfa6" />

      {/* Nachbarhalte, angeschnitten */}
      {vorher ? (
        <g transform={`translate(${-nachbarAbstand} ${GEHWEG + 4})`}>
          {weich(<Haltestelle ort={vorher.ort} zustand={vorher.zustand} />)}
        </g>
      ) : (
        <g transform={`translate(${-nachbarAbstand} ${GEHWEG + 4})`}>
          {weich(<Haltestelle ort="Start" zustand="fertig" start />)}
        </g>
      )}
      {nachher && (
        <g transform={`translate(${nachbarAbstand} ${GEHWEG + 4})`}>
          {weich(<Haltestelle ort={nachher.ort} zustand={nachher.zustand} />)}
        </g>
      )}

      {/* der aktuelle Halt */}
      <g transform={`translate(${haltX} ${GEHWEG + 4})`}>
        {weich(
          <Haltestelle
            ort={halt.ort}
            thema={halt.thema}
            stand={`${halt.geschafft}/${halt.lektionen}`}
            zustand={halt.zustand}
          />,
        )}
      </g>
      {halt.deko.strassenrand === 'tricycle' && (
        <g transform={`translate(${haltX - 150} ${FAHRBAHN + 16})`}>{weich(<Tricycle b={50} />)}</g>
      )}
      <g transform={`translate(${jeepX} ${(FAHRBAHN + MAUER) / 2 + 9})`}>
        {weich(<JeepneySeite route={halt.linie.toUpperCase()} />)}
      </g>
    </Ebene>
  )
}

/* ---------------- 5. Vordergrund: Strand und Meer ---------------- */

function Strand({ blick }: { blick: Blick }) {
  const f = 1.15
  const links = blick.kamera * f - blick.breite / 2
  const rechts = links + blick.breite
  const steine = []
  for (let i = Math.floor(links / 23) - 1; i * 23 < rechts + 23; i++) {
    const r = (i * 37) % 11
    if (r < 3) steine.push({ x: i * 23 + ((i * 17) % 13), y: SAND + 8 + ((i * 7) % 9), art: r })
  }
  const kaemme = []
  const zeilen = [10, 21, 35, 52, 74, 100, 132, 170, 214, 264]
  for (const [z, y] of zeilen.entries()) {
    if (y > blick.unten) break
    const abstand = 70 + z * 22
    for (let i = Math.floor(links / abstand) - 1; i * abstand < rechts + abstand; i++) {
      const versatz = ((i * 37 + z * 53) % 100) / 100
      kaemme.push({
        x: (i + versatz) * abstand,
        y: y + ((i * 13) % 5) - 2,
        b: 14 + z * 5 + ((i * 31) % 3) * 8,
      })
    }
  }
  const schaum = []
  for (let x = Math.floor(links / 16) * 16 - 16; x < rechts + 16; x += 16) schaum.push(x)
  return (
    <Ebene blick={blick} faktor={f} name="strand">
      <defs>
        <linearGradient id="meer" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#5fb0aa" />
          <stop offset="0.25" stopColor="#3f9693" />
          <stop offset="1" stopColor="#1e6f72" />
        </linearGradient>
        <linearGradient id="sand" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ecd8a8" />
          <stop offset="1" stopColor="#e2c58e" />
        </linearGradient>
      </defs>
      <rect x={links - 10} y={SAND} width={blick.breite + 20} height={-SAND + 1} fill="url(#sand)" />
      <rect x={links - 10} y="-5" width={blick.breite + 20} height="6" fill="#d6b87f" />
      {steine.map((s, i) =>
        s.art === 0 ? (
          <g key={i}>
            <ellipse cx={s.x} cy={s.y} rx="5" ry="3" fill="#b9ad97" />
            <ellipse cx={s.x - 1} cy={s.y - 1} rx="3.2" ry="1.6" fill="#cfc4ae" />
          </g>
        ) : s.art === 1 ? (
          <g key={i}>
            <path d={`M${s.x - 3} ${s.y + 1.5}a3 3 0 0 1 6 0z`} fill="#f1e3d3" />
            <path
              d={`M${s.x} ${s.y + 1.5}v-2.6M${s.x - 1.6} ${s.y + 1.5}l-0.8-2M${s.x + 1.6} ${s.y + 1.5}l0.8-2`}
              stroke="#d8b9a6"
              strokeWidth="0.6"
            />
          </g>
        ) : (
          <ellipse key={i} cx={s.x} cy={s.y} rx="2.4" ry="1.5" fill="#c9b493" />
        ),
      )}
      <rect x={links - 10} y="0" width={blick.breite + 20} height={blick.unten + 10} fill="url(#meer)" />
      {/* Schaumkante */}
      <path
        d={`M${schaum[0]} 4${schaum.map((x) => `q4 -5 8 0q4 4 8 0`).join('')}V-1H${schaum[0]}z`}
        fill="#eef6f1"
      />
      {kaemme.map((k, i) => (
        <path
          key={i}
          d={`M${k.x} ${k.y}q${k.b * 0.12} ${-3 - k.y / 60} ${k.b * 0.26} 0h${k.b * 0.74}`}
          stroke="#e4f2ee"
          strokeWidth={1.6 + k.y / 70}
          fill="none"
          strokeLinecap="round"
          opacity={0.85 - k.y / 600}
        />
      ))}
    </Ebene>
  )
}

/* ---------------- die ganze Szene ---------------- */

export function Szene({
  halt,
  vorher,
  nachher,
  untenFrei = 0,
  obenFrei = 0,
  massstab = 400,
}: {
  halt: HaltInfo
  vorher?: HaltInfo
  nachher?: HaltInfo
  /** Bildpunkte unten, die von Bedienelementen verdeckt werden: dort ist nur Meer. */
  untenFrei?: number
  /** Bildpunkte oben für eine Überschrift im Himmel. */
  obenFrei?: number
  /** So viele Einheiten soll die Szene auf einem schmalen Bildschirm breit sein. */
  massstab?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [mass, setMass] = useState<{ b: number; h: number } | null>(null)
  useLayoutEffect(() => {
    const el = ref.current!
    const ro = new ResizeObserver(() => setMass({ b: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  let blick: Blick | null = null
  if (mass) {
    // Bildpunkte pro Einheit: auf dem iPhone knapp 1, auf großen Bildschirmen größer (höchstens 1,7)
    let s = Math.min(Math.max(mass.b / massstab, 0.8), 1.7)
    s = Math.min(s, (mass.h - untenFrei - obenFrei) / MIN_HOEHE)
    const unten = (untenFrei + 34) / s
    blick = { breite: mass.b / s, unten, oben: unten - mass.h / s, kamera: 0 }
  }

  // Aufstellung um den Halt: Wartehäuschen links, Jeepney rechts daneben mit dem Heck zum Halt
  const haltX = -110
  const jeepX = 30
  const wahrzeichenX = -4

  return (
    <div className="szene" ref={ref}>
      {blick && (
        <>
          <Himmel blick={blick} />
          <Ferne blick={blick} />
          <Mitte blick={blick} halt={halt} wahrzeichenX={wahrzeichenX} />
          <Strasse blick={blick} halt={halt} vorher={vorher} nachher={nachher} haltX={haltX} jeepX={jeepX} />
          <Strand blick={blick} />
        </>
      )}
    </div>
  )
}
