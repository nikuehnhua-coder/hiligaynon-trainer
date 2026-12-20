// Die Strecke als Seitenansicht: eine durchgehende Welt, in der alle Halte nebeneinander stehen.
// Sieben Ebenen (von hinten nach vorn) mit eigenem Parallax-Faktor: Himmel, Berge, Hinterland,
// Mitte (Wahrzeichen), Straße (Jeepney, Haltestellen), Strand, Vordergrund. Die Kamera wandert
// beim Fahren nach rechts; jede Ebene verschiebt sich dabei mit ihrem Faktor.
//
// Koordinaten in Szenen-Einheiten: Halt i steht bei x = i · abstand, y = 0 ist die Wasserkante,
// nach oben negativ. Auf dem iPhone entspricht eine Einheit knapp einem Bildpunkt.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import {
  Balustrade,
  Bangka,
  BahayNaBato,
  Busch,
  Carabao,
  Carinderia,
  F,
  Fels,
  Grasbuesche,
  Haltestelle,
  JeepneySeite,
  Laterne,
  Laubbaum,
  Mangobaum,
  NipaHuette,
  Palme,
  SariSari,
  Silhouette,
  Strommast,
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
const BODEN_NAH = -80 // Büsche gleich hinter dem Gehweg
const BODEN_MITTE = -114 // hier stehen Wahrzeichen und Deko (erhöht hinter der Straße)
const HORIZONT = -156
const JEEP_Y = (FAHRBAHN + MAUER) / 2 + 9

const MIN_HOEHE = 380 // so viel muss über dem Wasserstreifen mindestens sichtbar sein

// Aufstellung um jeden Halt (relativ zu seinem x)
const HALT_DX = -110 // Wartehäuschen
const JEEP_DX = 30 // Parkplatz des Jeepneys
const WAHRZEICHEN_DX = -4

const FAKTOR = { himmel: 0.06, berge: 0.22, hinterland: 0.5, mitte: 1, strasse: 1, strand: 1.15, vorn: 1.4 }

/** Gleichmäßig verteilte Zufallszahl 0…1, immer gleich für die gleiche Eingabe. */
function zufall(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

interface Welt {
  breite: number // sichtbare Breite in Einheiten
  oben: number
  unten: number
  abstand: number // zwischen zwei Halten
  links: number // Weltgrenzen (bei Faktor 1)
  rechts: number
}

const xHalt = (w: Welt, i: number) => i * w.abstand

/** Bereich, den eine Ebene mit Faktor f über die ganze Fahrt überdecken muss. */
function bereich(w: Welt, f: number) {
  return { von: w.links * f - w.breite / 2 - 40, bis: w.rechts * f + w.breite / 2 + 40 }
}

/* ---------------- Ebenen-Gerüst ---------------- */

type Anmelden = (el: SVGSVGElement | null, faktor: number) => void

function Ebene({
  welt,
  faktor,
  name,
  anmelden,
  children,
}: {
  welt: Welt
  faktor: number
  name: string
  anmelden: Anmelden
  children: ReactNode
}) {
  return (
    <svg
      ref={(el) => anmelden(el, faktor)}
      className={`ebene ebene-${name}`}
      viewBox={`0 ${welt.oben} ${welt.breite} ${welt.unten - welt.oben}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

/* ---------------- 1. Himmel ---------------- */

function Himmel({ welt, anmelden }: { welt: Welt; anmelden: Anmelden }) {
  const { von, bis } = bereich(welt, FAKTOR.himmel)
  const wolken = []
  for (let r = 0; r < 4; r++) {
    const basis = HORIZONT - 165 - r * 120
    if (basis < welt.oben + 30) break
    const abstand = 230 + r * 50
    for (let i = Math.floor(von / abstand) - 1; i * abstand < bis; i++) {
      const z = zufall(i * 7 + r * 13)
      wolken.push({ x: i * abstand + z * 140, y: basis - zufall(i + r * 5) * 45, b: 70 + z * 70 - r * 8, r })
    }
  }
  return (
    <Ebene welt={welt} faktor={FAKTOR.himmel} name="himmel" anmelden={anmelden}>
      <defs>
        <linearGradient id="himmel" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#86cbd8" />
          <stop offset="0.5" stopColor="#bfe5e4" />
          <stop offset="0.85" stopColor="#e9f0da" />
          <stop offset="1" stopColor="#f6eccd" />
        </linearGradient>
        <radialGradient id="sonne">
          <stop offset="0" stopColor="#fffaea" />
          <stop offset="0.25" stopColor="#fff2c8" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff2c8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect
        x={von}
        y={welt.oben - 10}
        width={bis - von}
        height={HORIZONT - welt.oben + 80}
        fill="url(#himmel)"
      />
      <circle
        cx={welt.breite * 0.28}
        cy={Math.max(welt.oben + 80, HORIZONT - 270)}
        r="95"
        fill="url(#sonne)"
      />
      {/* Lichtstreifen im Dunst */}
      <path
        d={`M${von} ${HORIZONT - 60}H${bis}`}
        stroke="#fbf6e2"
        strokeWidth="14"
        opacity="0.45"
        strokeLinecap="round"
      />
      {wolken
        .sort((a, b) => b.r - a.r)
        .map((w, i) => (
          <g key={i} transform={`translate(${w.x} ${w.y})`}>
            {weich(<Wolke b={w.b} hell={0.95 - w.r * 0.12} />)}
          </g>
        ))}
    </Ebene>
  )
}

/* ---------------- 2. Berge ---------------- */

/** Bergkette aus einzelnen runden Gipfeln; jede Flanke links heller (Licht von oben links). */
function Kette({
  von,
  bis,
  basis,
  hoehe,
  abstand,
  saat,
  farbe,
  hell,
  dunkel,
}: {
  von: number
  bis: number
  basis: number
  hoehe: number
  abstand: number
  saat: number
  farbe: string
  hell: string
  dunkel: string
}) {
  const gipfel = []
  for (let i = Math.floor(von / abstand) - 1; i * abstand < bis + abstand; i++) {
    const z = zufall(i * 3.7 + saat)
    const h = hoehe * (0.55 + z * 0.45)
    gipfel.push({
      x: i * abstand + zufall(i + saat * 2) * abstand * 0.6,
      h,
      b: h * (1.7 + zufall(i * 1.3 + saat) * 0.8),
    })
  }
  return (
    <g>
      {gipfel.map((g, i) => {
        const l = g.x - g.b / 2
        const r = g.x + g.b / 2
        const top = basis - g.h
        return (
          <g key={i}>
            <path
              d={`M${l} ${basis + 2}C${l + g.b * 0.25} ${basis - g.h * 0.55} ${g.x - g.b * 0.14} ${top} ${g.x} ${top}C${g.x + g.b * 0.16} ${top} ${r - g.b * 0.25} ${basis - g.h * 0.5} ${r} ${basis + 2}z`}
              fill={farbe}
            />
            {/* helle Flanke */}
            <path
              d={`M${g.x - 2} ${top + 1}C${g.x - g.b * 0.12} ${top + 2} ${l + g.b * 0.2} ${basis - g.h * 0.45} ${l + g.b * 0.12} ${basis - g.h * 0.12}C${l + g.b * 0.28} ${basis - g.h * 0.3} ${g.x - g.b * 0.12} ${basis - g.h * 0.45} ${g.x - g.b * 0.02} ${basis - g.h * 0.62}z`}
              fill={hell}
            />
            {/* Schattenrinne rechts */}
            <path
              d={`M${g.x + g.b * 0.06} ${top + g.h * 0.12}C${g.x + g.b * 0.14} ${basis - g.h * 0.55} ${g.x + g.b * 0.1} ${basis - g.h * 0.3} ${g.x + g.b * 0.2} ${basis}H${g.x + g.b * 0.3}C${g.x + g.b * 0.22} ${basis - g.h * 0.4} ${g.x + g.b * 0.2} ${basis - g.h * 0.6} ${g.x + g.b * 0.06} ${top + g.h * 0.12}z`}
              fill={dunkel}
            />
          </g>
        )
      })}
    </g>
  )
}

function Berge({ welt, anmelden }: { welt: Welt; anmelden: Anmelden }) {
  const { von, bis } = bereich(welt, FAKTOR.berge)
  return (
    <Ebene welt={welt} faktor={FAKTOR.berge} name="berge" anmelden={anmelden}>
      <Kette
        von={von}
        bis={bis}
        basis={HORIZONT + 4}
        hoehe={120}
        abstand={170}
        saat={1}
        farbe="#a8d9cf"
        hell="#c6e8dd"
        dunkel="#97cdc3"
      />
      <Kette
        von={von}
        bis={bis}
        basis={HORIZONT + 4}
        hoehe={78}
        abstand={120}
        saat={7}
        farbe="#88c7ae"
        hell="#a5d8bf"
        dunkel="#76b8a0"
      />
      {/* Dunst am Fuß der Berge */}
      <rect x={von} y={HORIZONT - 22} width={bis - von} height="30" fill="#e3f0dc" opacity="0.55" />
    </Ebene>
  )
}

/* ---------------- 3. Hinterland: Baumreihe, Dächer, Palmen ---------------- */

function Hinterland({ welt, anmelden }: { welt: Welt; anmelden: Anmelden }) {
  const { von, bis } = bereich(welt, FAKTOR.hinterland)
  const kronen = []
  for (let x = Math.floor(von / 14) * 14; x < bis; x += 14) {
    const z = zufall(x * 0.37)
    kronen.push({ x: x + z * 6, r: 9 + z * 9, y: HORIZONT - 2 - zufall(x * 0.11) * 6 })
  }
  const haeuser = []
  for (let i = Math.floor(von / 46); i * 46 < bis; i++) {
    const z = zufall(i * 5.3)
    if (z < 0.42)
      haeuser.push({
        x: i * 46 + zufall(i) * 20,
        b: 22 + z * 30,
        h: 12 + zufall(i * 2.2) * 8,
        f: Math.floor(zufall(i * 9) * 4),
      })
  }
  const palmen = []
  for (let i = Math.floor(von / 31); i * 31 < bis; i++)
    if (zufall(i * 1.9) < 0.45) palmen.push({ x: i * 31 + zufall(i * 4) * 20, h: 34 + zufall(i * 3) * 22 })
  const dachFarben = ['#c9877a', '#b9a07c', '#8fb3ad', '#c6a06e']
  return (
    <Ebene welt={welt} faktor={FAKTOR.hinterland} name="hinterland" anmelden={anmelden}>
      {kronen.map((k, i) => (
        <circle key={i} cx={k.x} cy={k.y} r={k.r} fill={i % 3 ? '#7fbf7c' : '#8cc98a'} />
      ))}
      {palmen.map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${HORIZONT})`} fill="#76b574" stroke="#76b574">
          <path d={`M0 0Q2 ${-p.h / 2} 3 ${-p.h}`} strokeWidth="2" fill="none" />
          <path
            d={`M3 ${-p.h}q-10 -4 -16 3q8 -6 16 -1q-6 -8 1 -12q2 6 -1 12q9 -7 16 -1q-9 -3 -16 -1z`}
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </g>
      ))}
      {haeuser.map((h, i) => (
        <g key={i} transform={`translate(${h.x} ${HORIZONT + 2})`}>
          <rect x={-h.b / 2} y={-h.h} width={h.b} height={h.h} fill="#eef0dc" />
          <rect x={-h.b / 2 + 4} y={-h.h + 4} width="4" height="4" fill="#b8cfc4" />
          <rect x={h.b / 2 - 8} y={-h.h + 4} width="4" height="4" fill="#b8cfc4" />
          <path
            d={`M${-h.b / 2 - 3} ${-h.h + 1}L${-h.b / 2 + 5} ${-h.h - 8}H${h.b / 2 - 5}L${h.b / 2 + 3} ${-h.h + 1}z`}
            fill={dachFarben[h.f]}
          />
        </g>
      ))}
      {/* vordere, dunklere Kronenreihe */}
      {kronen
        .filter((_, i) => i % 2 === 0)
        .map((k, i) => (
          <circle key={i} cx={k.x + 7} cy={HORIZONT + 6} r={k.r * 0.7} fill="#6bb06a" />
        ))}
    </Ebene>
  )
}

/* ---------------- 4. Mitte: Wiese, Wahrzeichen, Deko ---------------- */

const DEKO_BREITE: Record<DekoArt, number> = {
  palme: 44,
  'palme-klein': 34,
  mango: 72,
  busch: 40,
  'busch-bluete': 44,
  sarisari: 78,
  nipa: 66,
  carabao: 58,
  bahay: 84,
  'bahay-teal': 74,
  laubbaum: 86,
  carinderia: 76,
}

function DekoFigur({ art }: { art: DekoArt }) {
  switch (art) {
    case 'palme':
      return <Palme h={122} neig={8} />
    case 'palme-klein':
      return <Palme h={92} neig={-6} />
    case 'mango':
      return <Mangobaum h={80} />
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
    case 'bahay':
      return <BahayNaBato b={70} />
    case 'bahay-teal':
      return <BahayNaBato b={60} dach={F.teal} holz="#9a6a45" />
    case 'laubbaum':
      return <Laubbaum h={112} b={86} />
    case 'carinderia':
      return <Carinderia b={64} />
  }
}

/** Reiht die Deko vom Wahrzeichen aus nach außen auf, höchstens bis zur Grenze des Halts. */
function reihe(arten: DekoArt[], start: number, richtung: 1 | -1, grenze: number) {
  let x = start
  const stellen = []
  for (const [i, art] of arten.entries()) {
    const b = DEKO_BREITE[art]
    const mitte = x + richtung * (b / 2 + 4)
    if ((mitte + richtung * b * 0.3 - grenze) * richtung > 0) break
    stellen.push({ art, x: mitte, hinten: i % 2 === 1 })
    x = mitte + richtung * (b / 2 + 4)
  }
  return stellen
}

function Mitte({ welt, halte, anmelden }: { welt: Welt; halte: HaltInfo[]; anmelden: Anmelden }) {
  const { von, bis } = bereich(welt, FAKTOR.mitte)
  // Grasstriche wie Pinselstriche
  const striche = []
  for (let i = Math.floor(von / 23); i * 23 < bis; i++) {
    const z = zufall(i * 2.1)
    striche.push({
      x: i * 23 + z * 15,
      y: HORIZONT + 10 + zufall(i * 0.7) * (GEHWEG - HORIZONT - 16),
      l: 8 + z * 14,
      hell: zufall(i * 4.4) < 0.4,
    })
  }
  // Büsche und Blumen gleich hinter dem Gehweg, nicht hinter den Wartehäuschen
  const sheds = halte.map((_, i) => xHalt(welt, i) + HALT_DX)
  const nah = []
  for (let i = Math.floor(von / 38); i * 38 < bis; i++) {
    const x = i * 38 + zufall(i * 6.1) * 18
    if (sheds.some((s) => Math.abs(s - x) < 44)) continue
    const z = zufall(i * 3.3)
    nah.push({ x, art: z < 0.35 ? 'bluete' : z < 0.7 ? 'busch' : 'gras', b: 26 + zufall(i) * 20 })
  }
  return (
    <Ebene welt={welt} faktor={FAKTOR.mitte} name="mitte" anmelden={anmelden}>
      <defs>
        <linearGradient id="wiese" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#8fca69" />
          <stop offset="1" stopColor="#7cbc57" />
        </linearGradient>
      </defs>
      <rect x={von} y={HORIZONT} width={bis - von} height={GEHWEG - HORIZONT + 2} fill="url(#wiese)" />
      <path d={`M${von} ${HORIZONT + 1}H${bis}`} stroke="#a7d77d" strokeWidth="3" />
      {striche.map((s, i) => (
        <path
          key={i}
          d={`M${s.x} ${s.y}q${s.l / 2} -3 ${s.l} -1`}
          stroke={s.hell ? '#a9da7e' : '#69a94a'}
          strokeWidth="2.6"
          strokeLinecap="round"
          fill="none"
        />
      ))}
      {halte.map((h, i) => {
        const x0 = xHalt(welt, i)
        const w = WAHRZEICHEN[h.ort]
        const lx = x0 + WAHRZEICHEN_DX + (w?.links ?? -40)
        const rx = x0 + WAHRZEICHEN_DX + (w?.rechts ?? 40)
        const deko = [
          ...reihe(h.deko.links, lx - 4, -1, x0 - welt.abstand / 2),
          ...reihe(h.deko.rechts, rx + 4, 1, x0 + welt.abstand / 2),
        ]
        return (
          <g key={h.einheit.id}>
            {deko
              .filter((d) => d.hinten)
              .map((d, j) => (
                <g key={`h${j}`} transform={`translate(${d.x} ${BODEN_MITTE - 12}) scale(0.86)`}>
                  {weich(<DekoFigur art={d.art} />)}
                </g>
              ))}
            {w && <g transform={`translate(${x0 + WAHRZEICHEN_DX} ${BODEN_MITTE})`}>{weich(w.bild)}</g>}
            {h.deko.plaza && w && (
              <g transform={`translate(0 ${BODEN_MITTE + 16})`}>
                <g transform={`translate(${(lx + rx) / 2} 0)`}>{weich(<Balustrade b={rx - lx + 20} />)}</g>
                {[lx - 4, rx + 4].map((x) => (
                  <g key={x} transform={`translate(${x} 0)`}>
                    {weich(<Laterne />)}
                  </g>
                ))}
              </g>
            )}
            {deko
              .filter((d) => !d.hinten)
              .map((d, j) => (
                <g key={`v${j}`} transform={`translate(${d.x} ${BODEN_MITTE})`}>
                  {weich(<DekoFigur art={d.art} />)}
                </g>
              ))}
          </g>
        )
      })}
      {nah.map((n, i) => (
        <g key={i} transform={`translate(${n.x} ${BODEN_NAH})`}>
          {weich(
            n.art === 'gras' ? <Grasbuesche b={n.b * 0.6} /> : <Busch b={n.b} bluete={n.art === 'bluete'} />,
          )}
        </g>
      ))}
    </Ebene>
  )
}

/* ---------------- 5. Straße mit Jeepney, Haltestellen und Strommasten ---------------- */

function Strasse({
  welt,
  halte,
  anmelden,
  jeepRef,
}: {
  welt: Welt
  halte: HaltInfo[]
  anmelden: Anmelden
  jeepRef: React.RefObject<SVGGElement | null>
}) {
  const { von, bis } = bereich(welt, FAKTOR.strasse)
  const striche = []
  for (let x = Math.floor(von / 30) * 30; x < bis; x += 30) striche.push(x)
  const fugen = []
  for (let x = Math.floor(von / 64) * 64; x < bis; x += 64) fugen.push(x)
  // Strommasten zwischen den Halten: nie vor einem Wahrzeichen und nie hinter einem Schild.
  // Leitungen nur zwischen Masten, deren Spannweite kein Wahrzeichen kreuzt.
  const sheds = halte.map((_, i) => xHalt(welt, i) + HALT_DX)
  const frei = halte.map((h, i) => {
    const w = WAHRZEICHEN[h.ort]
    const x0 = xHalt(welt, i) + WAHRZEICHEN_DX
    return [x0 + (w?.links ?? -40) - 30, x0 + (w?.rechts ?? 40) + 30]
  })
  const imWeg = (a: number, b: number) => frei.some(([l, r]) => a < r && b > l)
  const masten: number[] = []
  for (let x = Math.floor(von / 150) * 150 + 40; x < bis; x += 150) {
    const nahe = sheds.find((s) => Math.abs(s - x) < 60)
    const m = nahe === undefined ? x : nahe - 64
    if (!imWeg(m - 16, m + 16)) masten.push(m)
  }
  const mastH = 128
  const leitungen = masten.slice(1).flatMap((x, i) => {
    const a = masten[i]
    if (x - a > 320 || imWeg(a, x)) return []
    return [0, 1, 2].map((k) => {
      const y = GEHWEG + 2 - mastH + 6 + k * 2
      const ax = a - 12 + k * 8
      const bx = x - 12 + k * 8
      return `M${ax} ${y}Q${(ax + bx) / 2} ${y + 22 + k * 3} ${bx} ${y}`
    })
  })
  const start = xHalt(welt, 0) - (welt.breite / 2 + 12)
  return (
    <Ebene welt={welt} faktor={FAKTOR.strasse} name="strasse" anmelden={anmelden}>
      {/* Gehweg mit Bordstein */}
      <rect x={von} y={GEHWEG} width={bis - von} height={FAHRBAHN - GEHWEG} fill="#e8dfcb" />
      <rect x={von} y={GEHWEG} width={bis - von} height="2" fill="#f4eddd" />
      <rect x={von} y={FAHRBAHN - 2.4} width={bis - von} height="3" fill="#c7bba2" />
      {/* Fahrbahn aus Betonplatten */}
      <rect x={von} y={FAHRBAHN} width={bis - von} height={MAUER - FAHRBAHN} fill="#d6cfc0" />
      <rect x={von} y={FAHRBAHN} width={bis - von} height="6" fill="#cbc3b2" />
      {fugen.map((x) => (
        <path
          key={x}
          d={`M${x} ${FAHRBAHN + 1}l-3 ${MAUER - FAHRBAHN - 1}`}
          stroke="#c2b9a6"
          strokeWidth="1.2"
        />
      ))}
      {striche.map((x) => (
        <rect key={x} x={x} y={(FAHRBAHN + MAUER) / 2 - 1} width="15" height="2.6" rx="1.3" fill="#f6f1e6" />
      ))}
      {/* Ufermauer zum Strand */}
      <rect x={von} y={MAUER} width={bis - von} height="9" fill="#e2d6bf" />
      <rect x={von} y={MAUER} width={bis - von} height="2" fill="#efe6d4" />
      <rect x={von} y={MAUER + 6} width={bis - von} height="3" fill="#c3b598" />

      {/* Strommasten mit durchhängenden Leitungen */}
      {masten.map((x) => (
        <g key={x} transform={`translate(${x} ${GEHWEG + 2})`}>
          {weich(<Strommast h={mastH} />)}
        </g>
      ))}
      {leitungen.map((d, i) => (
        <path key={i} d={d} stroke="#4a4f4c" strokeWidth="0.9" fill="none" opacity="0.7" />
      ))}

      {/* Anfang der Linie */}
      <g transform={`translate(${start} ${GEHWEG + 4})`}>
        {weich(<Haltestelle ort="Start" zustand="fertig" start />)}
      </g>

      {halte.map((h, i) => (
        <g key={h.einheit.id}>
          <g
            transform={`translate(${xHalt(welt, i) + HALT_DX} ${GEHWEG + 4})`}
            className={`halt-schild ${h.zustand}`}
          >
            {weich(
              <Haltestelle
                ort={h.ort}
                thema={h.zustand === 'gesperrt' ? undefined : h.thema}
                stand={`${h.geschafft}/${h.lektionen}`}
                zustand={h.zustand}
                leute={h.zustand === 'aktuell'}
              />,
            )}
          </g>
          {h.deko.strassenrand === 'tricycle' && (
            <g transform={`translate(${xHalt(welt, i) + HALT_DX - 150} ${FAHRBAHN + 16})`}>
              {weich(<Tricycle b={50} />)}
            </g>
          )}
        </g>
      ))}
      <g ref={jeepRef} className="jeep">
        {weich(<JeepneySeite route={(halte[0]?.linie ?? '').toUpperCase()} />)}
      </g>
    </Ebene>
  )
}

/* ---------------- 6. Strand und Meer ---------------- */

function Strand({ welt, anmelden }: { welt: Welt; anmelden: Anmelden }) {
  const { von, bis } = bereich(welt, FAKTOR.strand)
  const kleinkram = []
  for (let i = Math.floor(von / 19); i * 19 < bis; i++) {
    const z = zufall(i * 1.7)
    if (z < 0.45)
      kleinkram.push({
        x: i * 19 + zufall(i * 3) * 12,
        y: SAND + 7 + zufall(i * 5) * 11,
        art: Math.floor(z * 6.7),
      })
  }
  const gras = []
  for (let i = Math.floor(von / 41); i * 41 < bis; i++)
    if (zufall(i * 8.1) < 0.5) gras.push({ x: i * 41 + zufall(i) * 20, b: 10 + zufall(i * 2) * 8 })
  const felsen = []
  for (let i = Math.floor(von / 260); i * 260 < bis; i++)
    felsen.push({
      x: i * 260 + zufall(i * 4.2) * 160,
      y: 14 + zufall(i * 2.6) * 16,
      b: 16 + zufall(i * 7) * 16,
    })
  const boote: { x: number }[] = []
  for (let i = Math.floor(von / 640); i * 640 < bis; i++) boote.push({ x: i * 640 + 200 + zufall(i) * 200 })
  const felsenFrei = felsen.filter((f) => !boote.some((b) => Math.abs(b.x - f.x) < 60))
  const kaemme = []
  const zeilen = [11, 22, 36, 53, 75, 101, 133, 171, 215, 265]
  for (const [z, y] of zeilen.entries()) {
    if (y > welt.unten) break
    const abstand = 64 + z * 20
    for (let i = Math.floor(von / abstand) - 1; i * abstand < bis; i++)
      kaemme.push({
        x: (i + zufall(i * 3 + z * 7)) * abstand,
        y: y + zufall(i + z) * 4 - 2,
        b: 14 + z * 5 + zufall(i * 5 + z) * 16,
      })
  }
  const schaum = []
  for (let x = Math.floor(von / 16) * 16 - 16; x < bis + 16; x += 16) schaum.push(x)
  return (
    <Ebene welt={welt} faktor={FAKTOR.strand} name="strand" anmelden={anmelden}>
      <defs>
        <linearGradient id="meer" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#57c4bb" />
          <stop offset="0.3" stopColor="#36a8a8" />
          <stop offset="1" stopColor="#1f8090" />
        </linearGradient>
        <linearGradient id="sand" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#d9c08f" />
          <stop offset="0.25" stopColor="#f1d9a0" />
          <stop offset="1" stopColor="#e8c785" />
        </linearGradient>
      </defs>
      <rect x={von} y={SAND} width={bis - von} height={-SAND + 1} fill="url(#sand)" />
      <rect x={von} y="-5" width={bis - von} height="6" fill="#d9b677" />
      {gras.map((g, i) => (
        <g key={i} transform={`translate(${g.x} ${SAND + 4})`}>
          {weich(<Grasbuesche b={g.b} f="#86b85a" s="#6a9e47" />)}
        </g>
      ))}
      {kleinkram.map((s, i) =>
        s.art === 0 ? (
          <g key={i} transform={`translate(${s.x} ${s.y + 3})`}>
            {weich(<Fels b={11} />)}
          </g>
        ) : s.art === 1 ? (
          <g key={i}>
            <path d={`M${s.x - 3} ${s.y + 1.5}a3 3 0 0 1 6 0z`} fill="#f6e6d6" />
            <path
              d={`M${s.x} ${s.y + 1.5}v-2.6M${s.x - 1.6} ${s.y + 1.5}l-0.8-2M${s.x + 1.6} ${s.y + 1.5}l0.8-2`}
              stroke="#dcbca8"
              strokeWidth="0.6"
            />
          </g>
        ) : s.art === 2 ? (
          <path
            key={i}
            d={`M${s.x} ${s.y - 3}l1 2.4 2.6.2-2 1.7.7 2.6-2.3-1.4-2.3 1.4.7-2.6-2-1.7 2.6-.2z`}
            fill="#e79a6c"
          />
        ) : s.art === 3 ? (
          <path
            key={i}
            d={`M${s.x - 7} ${s.y}q7 -3 14 0`}
            stroke="#b08a63"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
        ) : (
          <ellipse key={i} cx={s.x} cy={s.y} rx="2.2" ry="1.3" fill="#cfb38a" />
        ),
      )}
      <rect x={von} y="0" width={bis - von} height={welt.unten + 10} fill="url(#meer)" />
      {/* helle Streifen im flachen Wasser */}
      {kaemme
        .filter((_, i) => i % 3 === 0)
        .map((k, i) => (
          <path
            key={`s${i}`}
            d={`M${k.x - 20} ${k.y + 4}h${k.b * 2.2}`}
            stroke="#7fd6cb"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.45"
          />
        ))}
      <path
        d={`M${schaum[0]} 4${schaum.map(() => `q4 -5 8 0q4 4 8 0`).join('')}V-1H${schaum[0]}z`}
        fill="#f2faf4"
      />
      {kaemme.map((k, i) => (
        <path
          key={i}
          d={`M${k.x} ${k.y}q${k.b * 0.12} ${-3 - k.y / 60} ${k.b * 0.26} 0h${k.b * 0.74}`}
          stroke="#e6f6f1"
          strokeWidth={1.6 + k.y / 70}
          fill="none"
          strokeLinecap="round"
          opacity={0.85 - k.y / 600}
        />
      ))}
      {felsenFrei
        .filter((f) => f.y < welt.unten - 4)
        .map((f, i) => (
          <g key={i} transform={`translate(${f.x} ${f.y})`}>
            {weich(<Fels b={f.b} gischt />)}
          </g>
        ))}
      {boote
        .filter(() => welt.unten > 36)
        .map((b, i) => (
          <g key={i} transform={`translate(${b.x} ${Math.min(30, welt.unten - 8)})`} className="bangka">
            {weich(<Bangka b={64} />)}
          </g>
        ))}
    </Ebene>
  )
}

/* ---------------- 7. Vordergrund: dunkle Pflanzen an den Bildrändern ---------------- */

function Vordergrund({ welt, halte, anmelden }: { welt: Welt; halte: HaltInfo[]; anmelden: Anmelden }) {
  const f = FAKTOR.vorn
  const stellen = []
  for (let i = -1; i <= halte.length; i++) {
    const mitte = xHalt(welt, Math.max(0, Math.min(halte.length - 1, i))) * f
    if (i < 0 || i >= halte.length) continue
    stellen.push({ x: mitte - welt.breite / 2 - 6, spiegel: false, b: 74 + zufall(i) * 24 })
    stellen.push({ x: mitte + welt.breite / 2 + 6, spiegel: true, b: 68 + zufall(i * 3) * 24 })
  }
  return (
    <Ebene welt={welt} faktor={f} name="vorn" anmelden={anmelden}>
      {stellen.map((s, i) => (
        <g key={i} transform={`translate(${s.x} ${welt.unten + 4})`}>
          <Silhouette b={s.b} spiegel={s.spiegel} />
        </g>
      ))}
    </Ebene>
  )
}

/* ---------------- Fahrt ---------------- */

const sanft = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/* ---------------- die ganze Szene ---------------- */

export function Szene({
  halte,
  position,
  onAngekommen,
  untenFrei = 0,
  massstab = 400,
}: {
  halte: HaltInfo[]
  /** Halt, an dem der Jeepney stehen soll. Ändert sich der Wert um eins, fährt er hin. */
  position: number
  onAngekommen?: () => void
  /** Bildpunkte unten, die von Bedienelementen verdeckt werden: dort ist nur Meer. */
  untenFrei?: number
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

  let welt: Welt | null = null
  if (mass) {
    let s = Math.min(Math.max(mass.b / massstab, 0.8), 1.7)
    s = Math.min(s, (mass.h - untenFrei) / MIN_HOEHE)
    const unten = (untenFrei + 34) / s
    const breite = mass.b / s
    // Abstand so, dass der nächste Halt am rechten Rand gerade angeschnitten ist
    const abstand = Math.max(320, breite / 2 + 122)
    welt = {
      breite,
      unten,
      oben: unten - mass.h / s,
      abstand,
      links: -breite / 2 - 40,
      rechts: (halte.length - 1) * abstand + breite / 2 + 40,
    }
  }

  // Kamera und Jeepney werden direkt am SVG gesetzt (kein Neuzeichnen pro Bild)
  const ebenen = useRef(new Map<SVGSVGElement, number>())
  const jeepRef = useRef<SVGGElement>(null)
  const zustand = useRef({ kamera: 0, jeep: 0, winkel: 0, halt: position, faehrt: false })
  const anmelden: Anmelden = (el, faktor) => {
    if (el) ebenen.current.set(el, faktor)
  }

  const zeichne = (kamera: number, jeep: number, neigung = 0, huepf = 0) => {
    if (!welt) return
    const z = zustand.current
    for (const [el, f] of ebenen.current) {
      if (!el.isConnected) {
        ebenen.current.delete(el)
        continue
      }
      el.setAttribute(
        'viewBox',
        `${kamera * f - welt.breite / 2} ${welt.oben} ${welt.breite} ${welt.unten - welt.oben}`,
      )
    }
    const g = jeepRef.current
    if (g) {
      z.winkel += ((jeep - z.jeep) / 13) * (180 / Math.PI)
      g.setAttribute('transform', `translate(${jeep} ${JEEP_Y})`)
      g.querySelectorAll<SVGGElement>('.jeep-rad').forEach((r) =>
        r.setAttribute('transform', `rotate(${z.winkel} ${r.dataset.cx} ${r.dataset.cy})`),
      )
      g.querySelector('.jeep-koerper')?.setAttribute(
        'transform',
        `translate(0 ${huepf}) rotate(${neigung} -54 -13)`,
      )
    }
    z.kamera = kamera
    z.jeep = jeep
  }

  // Beim ersten Zeichnen und nach Größenänderung: Kamera auf den aktuellen Halt
  useLayoutEffect(() => {
    if (!welt || zustand.current.faehrt) return
    const x = xHalt(welt, zustand.current.halt)
    zustand.current.jeep = x + JEEP_DX
    zeichne(x, x + JEEP_DX)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mass?.b, mass?.h, untenFrei])

  // Fahrt zum neuen Halt
  useEffect(() => {
    if (!welt) return
    const z = zustand.current
    if (position === z.halt) return
    const w = welt
    const vonHalt = z.halt
    z.halt = position
    const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (ruhig || Math.abs(position - vonHalt) !== 1) {
      const x = xHalt(w, position)
      zeichne(x, x + JEEP_DX)
      onAngekommen?.()
      return
    }
    const k0 = xHalt(w, vonHalt)
    const k1 = xHalt(w, position)
    const anlassen = 450
    const dauer = 2600 + Math.abs(k1 - k0) * 1.2
    const t0 = performance.now()
    const g = jeepRef.current
    g?.classList.add('faehrt')
    z.faehrt = true
    let vorher = 0
    let tempoVorher = 0
    let id = 0
    const schritt = (jetzt: number) => {
      const t = jetzt - t0
      if (t < anlassen) {
        // Motor springt an: kurzes Rütteln
        zeichne(k0, k0 + JEEP_DX, 0, Math.sin(t / 18) * 0.6)
        id = requestAnimationFrame(schritt)
        return
      }
      const p = Math.min(1, (t - anlassen) / dauer)
      const jeepP = sanft(Math.min(1, p * 1.07))
      const kamP = sanft(Math.max(0, (p - 0.06) / 0.94))
      const jeep = k0 + JEEP_DX + (k1 - k0) * jeepP
      const kamera = k0 + (k1 - k0) * kamP
      const tempo = jeepP - vorher
      const beschl = tempo - tempoVorher
      vorher = jeepP
      tempoVorher = tempo
      const neigung = Math.max(-2, Math.min(2, -beschl * 9000))
      const huepf = -Math.abs(Math.sin(jeep / 11)) * Math.min(1.4, tempo * 400)
      zeichne(kamera, jeep, neigung, huepf)
      if (p < 1) id = requestAnimationFrame(schritt)
      else {
        g?.classList.remove('faehrt')
        z.faehrt = false
        zeichne(k1, k1 + JEEP_DX)
        onAngekommen?.()
      }
    }
    id = requestAnimationFrame(schritt)
    return () => {
      cancelAnimationFrame(id)
      g?.classList.remove('faehrt')
      z.faehrt = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [position, mass])

  return (
    <div className="szene" ref={ref}>
      {welt && (
        <>
          <Himmel welt={welt} anmelden={anmelden} />
          <Berge welt={welt} anmelden={anmelden} />
          <Hinterland welt={welt} anmelden={anmelden} />
          <Mitte welt={welt} halte={halte} anmelden={anmelden} />
          <Strasse welt={welt} halte={halte} anmelden={anmelden} jeepRef={jeepRef} />
          <Strand welt={welt} anmelden={anmelden} />
          <Vordergrund welt={welt} halte={halte} anmelden={anmelden} />
        </>
      )}
    </div>
  )
}
