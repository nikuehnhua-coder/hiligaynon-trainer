// Die Strecke als Seitenansicht: eine durchgehende Welt, in der alle Halte nebeneinander stehen.
// Acht Ebenen (von hinten nach vorn) mit eigenem Parallax-Faktor: Himmel, Berge, Hinterland,
// zweite Häuserreihe, Häuserzeile mit Wahrzeichen, Straße (Jeepney, Haltestellen, Gehweg), Strand,
// Vordergrund. Die Bebauung ergibt sich aus dem Zonentyp jedes Halts (strassenzug.ts). Die Kamera wandert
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
  Person,
  Silhouette,
  Strommast,
  Tricycle,
  Wolke,
  weich,
} from './figuren'
import {
  Bambus,
  Banane,
  Basketball,
  Essensstand,
  Haus,
  HinterHaus,
  Hund,
  Kapilya,
  Mall,
  Muelltonne,
  Hydrant,
  Reisfeld,
  Sitzbank,
  Verkehrsschild,
  type SchildArt,
  TricycleWarte,
  Waesche,
  Zaun,
} from './gebaeude'
import {
  Namensliste,
  detailsVerteilen,
  entdoppeln,
  faerben,
  NIPA,
  fuelle,
  hinterreihe,
  zoneZwischen,
  type Bau,
  type LueckenInhalt,
  type Platz,
  type Seite,
  type Zone,
} from './strassenzug'
import { WAHRZEICHEN } from './wahrzeichen'
import { Patina, spurenFuer, StrassenSpuren, WandSpuren } from './abnutzung'
import { Abgas, AbgasWolken } from './abgas'
import { mische, P } from './farben'
import type { HaltInfo } from './szenen'

// Höhenlinien der Szene
const SAND = -22 // Strand von hier bis zur Wasserkante
const MAUER = -28 // Oberkante der Ufermauer
const FAHRBAHN = -64 // hintere Kante der Fahrbahn
const GEHWEG = -72 // hintere Kante des Gehwegs
const BODEN_MITTE = -114 // hier stehen Wahrzeichen und Deko (erhöht hinter der Straße)
const HORIZONT = -156
const JEEP_Y = (FAHRBAHN + MAUER) / 2 + 9

const MIN_HOEHE = 420 // so viel muss über dem Wasserstreifen mindestens sichtbar sein

// Aufstellung um jeden Halt (relativ zu seinem x)
const HALT_DX = -146 // Wartehäuschen
const JEEP_DX = 30 // Parkplatz des Jeepneys
const JEEP_GROESSE = 0.85 // bewusst groß (Hauptfigur), aber nicht übermächtig
const WAHRZEICHEN_DX = -4

const FAKTOR = {
  himmel: 0.06,
  berge: 0.22,
  hinterland: 0.5,
  hinterhaeuser: 0.78,
  mitte: 1,
  strasse: 1,
  strand: 1.15,
  vorn: 1.4,
}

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
  /** unsichtbarer Rand über und neben der Bühne (für das Gummiband in Safari), in Einheiten */
  randOben: number
  randSeite: number
}

// So weit reicht die Szene über den sichtbaren Rand hinaus (Pixel); muss zu .szene .ebene passen
const RAND_OBEN_PX = 360
const RAND_SEITE_PX = 160

const xHalt = (w: Welt, i: number) => i * w.abstand

/** Abnutzung an Stelle x: die des nächstgelegenen Halts. */
function patinaBei(welt: Welt, halte: HaltInfo[], x: number) {
  let best = 0
  let abstand = Infinity
  halte.forEach((h, i) => {
    const d = Math.abs(xHalt(welt, i) - x)
    if (d < abstand) {
      abstand = d
      best = h.szene.patina
    }
  })
  return best
}

/** Bereich, den eine Ebene mit Faktor f über die ganze Fahrt überdecken muss. */
function bereich(w: Welt, f: number) {
  return {
    von: w.links * f - w.breite / 2 - 40 - w.randSeite,
    bis: w.rechts * f + w.breite / 2 + 40 + w.randSeite,
  }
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
      viewBox={`${-welt.randSeite} ${welt.oben - welt.randOben} ${welt.breite + 2 * welt.randSeite} ${welt.unten - welt.oben + welt.randOben}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

/* ---------------- 1. Himmel ---------------- */

/** Halte mit Abendhimmel: dort färbt sich der Himmel warm, je näher die Kamera kommt. */
const ABENDHALTE = new Set(['Sipalay'])

function Himmel({
  welt,
  anmelden,
  abendRef,
}: {
  welt: Welt
  anmelden: Anmelden
  abendRef: React.RefObject<SVGRectElement | null>
}) {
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
        <linearGradient
          id="himmel"
          gradientUnits="userSpaceOnUse"
          x1="0"
          x2="0"
          y1={welt.oben - 10}
          y2={HORIZONT + 70}
        >
          <stop offset="0" stopColor="#5dbde2" />
          <stop offset="0.5" stopColor="#9ad9ea" />
          <stop offset="0.85" stopColor="#cdeee6" />
          <stop offset="1" stopColor="#eef2d6" />
        </linearGradient>
        <radialGradient id="sonne">
          <stop offset="0" stopColor="#fffaea" />
          <stop offset="0.25" stopColor="#fff2c8" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff2c8" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id="abendrot"
          gradientUnits="userSpaceOnUse"
          x1="0"
          x2="0"
          y1={welt.oben - 10}
          y2={HORIZONT + 70}
        >
          <stop offset="0" stopColor="#7d86b8" />
          <stop offset="0.45" stopColor="#d99a8c" />
          <stop offset="0.8" stopColor="#f2b77e" />
          <stop offset="1" stopColor="#f8d49c" />
        </linearGradient>
      </defs>
      <rect
        x={von}
        y={welt.oben - welt.randOben - 10}
        width={bis - von}
        height={HORIZONT - welt.oben + welt.randOben + 80}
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
      <rect
        ref={abendRef}
        x={von}
        y={welt.oben - welt.randOben - 10}
        width={bis - von}
        height={HORIZONT - welt.oben + welt.randOben + 80}
        fill="url(#abendrot)"
        opacity="0"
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

/** Bergkette mit echtem Grat: Gipfel verschieden hoch, Sättel und Einkerbungen, Schultern und
 *  Nebengipfel, ungleiche Flanken. Licht von oben rechts: die nach rechts abfallenden Flächen liegen
 *  in der Sonne, die linken im Schatten; schmale Rinnen gliedern die Hänge. */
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
  type Pkt = { x: number; y: number; gipfel?: boolean; tal?: boolean }
  const r = (k: number) => zufall(k * 1.731 + saat * 9.13)
  const erster = Math.floor(von / abstand) - 1
  const letzter = Math.ceil(bis / abstand) + 1
  const sattel = (i: number) => basis - hoehe * (0.18 + r(i * 11 + 1) * 0.3)
  const pkte: Pkt[] = []
  for (let i = erster; i <= letzter; i++) {
    const x0 = i * abstand + (r(i * 11 + 9) - 0.5) * abstand * 0.2
    const x1 = (i + 1) * abstand + (r(i * 11 + 20) - 0.5) * abstand * 0.2
    const s0 = sattel(i)
    const s1 = sattel(i + 1)
    const gx = x0 + (x1 - x0) * (0.28 + r(i * 11 + 2) * 0.44)
    const gy = basis - hoehe * (0.5 + r(i * 11 + 3) * 0.5)
    pkte.push({ x: x0, y: s0, tal: true })
    // linke Flanke mit Schulter (mal gewölbt, mal eingezogen)
    const lk = r(i * 11 + 4)
    pkte.push({ x: x0 + (gx - x0) * (0.4 + lk * 0.25), y: s0 + (gy - s0) * (0.3 + lk * 0.45) })
    if (r(i * 11 + 5) < 0.4) {
      // Nebengipfel links mit Einkerbung davor
      pkte.push({ x: x0 + (gx - x0) * 0.72, y: s0 + (gy - s0) * 0.78, gipfel: true })
      pkte.push({ x: x0 + (gx - x0) * 0.82, y: s0 + (gy - s0) * 0.7, tal: true })
    }
    pkte.push({ x: gx, y: gy, gipfel: true })
    if (r(i * 11 + 6) < 0.5) {
      // Nebengipfel rechts: Kerbe, kleiner Gipfel, dann hinunter zum Sattel
      pkte.push({ x: gx + (x1 - gx) * 0.22, y: gy + (s1 - gy) * 0.38, tal: true })
      pkte.push({ x: gx + (x1 - gx) * 0.38, y: gy + (s1 - gy) * 0.26, gipfel: true })
      pkte.push({ x: gx + (x1 - gx) * 0.68, y: gy + (s1 - gy) * 0.75 })
    } else {
      const rk = r(i * 11 + 7)
      pkte.push({ x: gx + (x1 - gx) * (0.3 + rk * 0.3), y: gy + (s1 - gy) * (0.35 + rk * 0.4) })
    }
  }
  // Umriss: Gipfel spitz (gerade Linie hin), Sättel und Schultern weich gerundet
  const mitte = (a: Pkt, b: Pkt) => `${((a.x + b.x) / 2).toFixed(1)} ${((a.y + b.y) / 2).toFixed(1)}`
  let grat = `M${pkte[0].x.toFixed(1)} ${pkte[0].y.toFixed(1)}`
  for (let i = 1; i < pkte.length; i++) {
    const q = pkte[i]
    if (q.gipfel || i === pkte.length - 1) grat += `L${q.x.toFixed(1)} ${q.y.toFixed(1)}`
    else grat += `Q${q.x.toFixed(1)} ${q.y.toFixed(1)} ${mitte(q, pkte[i + 1])}`
  }
  const ende = pkte[pkte.length - 1].x
  const umriss = `${grat}L${ende} ${basis + 30}L${pkte[0].x} ${basis + 30}z`
  const clip = `berg-${saat}`
  // Sonnenseiten: vom Gipfel den Grat entlang bis zur nächsten Senke, dann über eine Rippe zurück hinauf
  const flaechen: ReactNode[] = []
  const rinnen: ReactNode[] = []
  pkte.forEach((g, i) => {
    if (!g.gipfel) return
    let j = i + 1
    while (j < pkte.length - 1 && !pkte[j].tal) j++
    const tal = pkte[j]
    const fuss = g.x + (tal.x - g.x) * (0.12 + r(i * 3 + 1) * 0.18)
    const tiefe = basis + 4
    const knick1 = { x: g.x + (fuss - g.x) * 0.35 + 3, y: g.y + (tiefe - g.y) * 0.3 }
    const knick2 = { x: g.x + (fuss - g.x) * 0.7 - 2, y: g.y + (tiefe - g.y) * 0.65 }
    let d = `M${g.x} ${g.y - 4}`
    for (let k = i + 1; k <= j; k++) d += `L${pkte[k].x.toFixed(1)} ${(pkte[k].y - 4).toFixed(1)}`
    d += `L${(tal.x + 6).toFixed(1)} ${tiefe}L${fuss.toFixed(1)} ${tiefe}`
    d += `L${knick2.x.toFixed(1)} ${knick2.y.toFixed(1)}L${knick1.x.toFixed(1)} ${knick1.y.toFixed(1)}z`
    flaechen.push(<path key={`h${i}`} d={d} fill={hell} />)
    // Rinne in der Sonnenseite: schmaler Keil vom Grat schräg hinunter
    if (j - i >= 1 && r(i * 3 + 2) < 0.75) {
      const a = pkte[Math.min(j, i + 1)]
      const sx = g.x + (a.x - g.x) * 0.55
      const sy = g.y + (a.y - g.y) * 0.55
      const l = (tiefe - sy) * (0.35 + r(i * 3 + 3) * 0.25)
      rinnen.push(
        <path
          key={`r${i}`}
          d={`M${sx.toFixed(1)} ${(sy + 2).toFixed(1)}q${-2} ${l * 0.5} ${-6} ${l}l3.4 0q1 ${-l * 0.5} ${-0.4 + 2.4} ${-l + 2}z`}
          fill={farbe}
          opacity="0.7"
        />,
      )
    }
    // Rinne in der Schattenseite links vom Gipfel
    if (r(i * 3 + 4) < 0.7) {
      const sx = g.x - (g.x - pkte[Math.max(0, i - 1)].x) * 0.5
      const sy = g.y + (pkte[Math.max(0, i - 1)].y - g.y) * 0.5
      const l = (tiefe - sy) * (0.5 + r(i * 3 + 5) * 0.35)
      rinnen.push(
        <path
          key={`s${i}`}
          d={`M${sx.toFixed(1)} ${(sy + 1).toFixed(1)}q-1.6 ${l * 0.45} ${-5} ${l}l4.6 0q-0.4 ${-l * 0.5} ${2.4} ${-l + 1}z`}
          fill={dunkel}
        />,
      )
    }
  })
  return (
    <g>
      <clipPath id={clip}>
        <path d={umriss} />
      </clipPath>
      <path d={umriss} fill={farbe} />
      <g clipPath={`url(#${clip})`}>
        {flaechen}
        {rinnen}
      </g>
    </g>
  )
}

function Berge({ welt, anmelden }: { welt: Welt; anmelden: Anmelden }) {
  const { von, bis } = bereich(welt, FAKTOR.berge)
  const himmel = '#bfe6ee'
  return (
    <Ebene welt={welt} faktor={FAKTOR.berge} name="berge" anmelden={anmelden}>
      {/* drei gestaffelte Ketten: hinten hoch, hell und bläulich, vorn niedriger und grüner */}
      <Kette
        von={von}
        bis={bis}
        basis={HORIZONT + 4}
        hoehe={138}
        abstand={260}
        saat={3}
        farbe={mische('#aedbe0', himmel, 0.35)}
        hell={mische('#c2e8e8', himmel, 0.3)}
        dunkel={mische('#9acfd8', himmel, 0.3)}
      />
      <Kette
        von={von}
        bis={bis}
        basis={HORIZONT + 4}
        hoehe={104}
        abstand={200}
        saat={1}
        farbe="#9fd6d3"
        hell="#b6e4dd"
        dunkel="#8bc8c8"
      />
      <Kette
        von={von}
        bis={bis}
        basis={HORIZONT + 4}
        hoehe={66}
        abstand={150}
        saat={7}
        farbe="#90d0bd"
        hell="#a8dfcc"
        dunkel="#7fc3b1"
      />
      {/* Dunst am Fuß der Berge */}
      <rect x={von} y={HORIZONT - 22} width={bis - von} height="30" fill="#e0f4ec" opacity="0.7" />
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
  const dachFarben = ['#e6b8a8', '#dcc79f', '#acd6d2', '#e2c49c']
  return (
    <Ebene welt={welt} faktor={FAKTOR.hinterland} name="hinterland" anmelden={anmelden}>
      {kronen.map((k, i) => (
        <circle key={i} cx={k.x} cy={k.y} r={k.r} fill={i % 3 ? '#9cd6ac' : '#a9dcb6'} />
      ))}
      {palmen.map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${HORIZONT})`} fill="#92d0a3" stroke="#92d0a3">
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
          <rect x={-h.b / 2} y={-h.h} width={h.b} height={h.h} fill="#f0f8f0" />
          <rect x={-h.b / 2 + 4} y={-h.h + 4} width="4" height="4" fill="#c4e2de" />
          <rect x={h.b / 2 - 8} y={-h.h + 4} width="4" height="4" fill="#c4e2de" />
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
          <circle key={i} cx={k.x + 7} cy={HORIZONT + 6} r={k.r * 0.7} fill="#8ccb9b" />
        ))}
    </Ebene>
  )
}

/* ---------------- 4. Zweite Häuserreihe: kleiner und blasser, für Tiefe ---------------- */

const REIHE_HINTEN = -100

/** Zone an einer Stelle der Strecke; zwischen zwei Halten fließend (w = Würfelwurf zum Mischen). */
function zoneBei(welt: Welt, halte: HaltInfo[], x: number, w: number): Zone {
  const p = x / welt.abstand
  if (p <= 0) return halte[0].szene.zone
  if (p >= halte.length - 1) return halte[halte.length - 1].szene.zone
  const i = Math.floor(p)
  return zoneZwischen(halte[i].szene.zone, halte[i + 1].szene.zone, p - i, w)
}

function Hinterhaeuser({ welt, halte, anmelden }: { welt: Welt; halte: HaltInfo[]; anmelden: Anmelden }) {
  const f = FAKTOR.hinterhaeuser
  const { von, bis } = bereich(welt, f)
  const reihe = hinterreihe(von, bis, (x, w) => zoneBei(welt, halte, x / f, w), 17)
  return (
    <Ebene welt={welt} faktor={f} name="hinterhaeuser" anmelden={anmelden}>
      <rect x={von} y={HORIZONT} width={bis - von} height={GEHWEG - HORIZONT + 2} fill="#b4e2b9" />
      {reihe.map((h, i) =>
        h.baum && h.palme ? (
          <g key={i} fill="#a6dcb0" stroke="#a6dcb0">
            <path
              d={`M${h.x} ${REIHE_HINTEN}Q${h.x + 2} ${REIHE_HINTEN - h.baum * 1.5} ${h.x + 4} ${REIHE_HINTEN - h.baum * 3}`}
              strokeWidth="2"
              fill="none"
            />
            <path
              d={`M${h.x + 4} ${REIHE_HINTEN - h.baum * 3}q-12 -4 -18 4q9 -7 18 -1q-7 -9 1 -14q2 7 -1 14q10 -8 18 -1q-10 -3 -18 -1z`}
              strokeWidth="1"
              strokeLinejoin="round"
            />
          </g>
        ) : h.baum ? (
          <g key={i}>
            <rect
              x={h.x - 1.5}
              y={REIHE_HINTEN - h.baum * 0.5}
              width="3"
              height={h.baum * 0.5}
              fill="#c6c3ad"
            />
            <circle cx={h.x} cy={REIHE_HINTEN - h.baum * 1.1} r={h.baum} fill="#a8dcb2" />
            <circle
              cx={h.x - h.baum * 0.35}
              cy={REIHE_HINTEN - h.baum * 1.4}
              r={h.baum * 0.5}
              fill="#c1e8c7"
            />
          </g>
        ) : (
          <g key={i} transform={`translate(${h.x} ${REIHE_HINTEN}) scale(0.9)`}>
            {weich(<HinterHaus b={h.b} h={h.h} f={h.f} dach={h.dach} form={h.form} />)}
          </g>
        ),
      )}
      <rect
        x={von}
        y={REIHE_HINTEN - 1}
        width={bis - von}
        height={GEHWEG - REIHE_HINTEN + 3}
        fill="#80c47a"
      />
    </Ebene>
  )
}

/* ---------------- 5. Häuserzeile an der Straße mit Wahrzeichen ---------------- */

// Platz zwischen Wahrzeichen und den Nachbarhäusern
const PLAZA_RAND: Record<Zone, number> = { stadt: 6, vorort: 16, provinz: 26 }

/** Inhalt einer Baulücke: kleiner Platz, Garten, Basketballkorb, Wiese … */
function Luecke({ b, inhalt, saat }: { b: number; inhalt: LueckenInhalt; saat: number }) {
  const gepflastert = inhalt === 'platz' || inhalt === 'gasse'
  const boden = gepflastert ? '#e3d8c2' : inhalt === 'korb' ? '#dcc8a0' : '#9fd07f'
  return (
    <g>
      <rect
        x={-b / 2}
        y={REIHE_HINTEN - GEHWEG - 2}
        width={b}
        height={GEHWEG - REIHE_HINTEN + 2}
        fill={boden}
      />
      {inhalt === 'gasse' && (
        <g>
          <rect x={-b / 2 + 1} y="-46" width={Math.max(0, b - 2)} height="46" fill="#b3a68f" />
          <rect x={-b / 2 + 1} y="-46" width={Math.max(0, b - 2)} height="6" fill="#9c8f78" />
          {b > 12 && <Waesche x={-b / 2 + 2} y={-36} b={b - 4} saat={saat} />}
        </g>
      )}
      {inhalt === 'platz' && (
        <g>
          <g transform="translate(0 -6)">
            <Laubbaum h={Math.min(140, b * 1.7)} b={Math.min(96, b * 1.1)} />
          </g>
          <Sitzbank x={b * 0.18} leute={1 + (saat % 2)} saat={saat} />
          <g transform={`translate(${-b / 2 + 6} 0)`}>
            <Laterne h={44} />
          </g>
        </g>
      )}
      {inhalt === 'mango' && (
        <g>
          <g transform="translate(0 -8)">
            <Mangobaum h={Math.min(124, b * 1.6)} />
          </g>
          {b > 46 && <Zaun b={b - 4} tor={saat % 2 === 0} />}
        </g>
      )}
      {inhalt === 'garten' && (
        <g>
          <g transform={`translate(${-b * 0.22} -10)`}>
            <Banane h={60} />
          </g>
          <g transform={`translate(${b * 0.2} -8)`}>
            <Busch b={30} bluete />
          </g>
          <path d={`M${-b / 2 + 4} -12v-24M${b / 2 - 4} -12v-24`} stroke={F.holzS} strokeWidth="1.4" />
          <Waesche x={-b / 2 + 4} y={-34} b={b - 8} saat={saat} />
          <Zaun b={b - 2} f={saat % 2 ? '#e9dfc9' : '#d9e8dc'} tor={b > 50} />
        </g>
      )}
      {inhalt === 'korb' && (
        <g>
          <g transform={`translate(${-b * 0.3} -2)`}>
            <Basketball />
          </g>
          <Person x={b * 0.05} f={F.gelb} hose={F.trim} />
          <Person x={b * 0.25} f={F.rose} hose={F.blauS} />
          <circle cx={b * 0.12} cy="-34" r="2.4" fill="#d9752f" />
        </g>
      )}
      {inhalt === 'banane' && (
        <g>
          {[-0.28, 0.05, 0.3].map((k, i) => (
            <g key={k} transform={`translate(${b * k} ${-6 - i * 3})`}>
              <Banane h={52 + ((saat + i) % 3) * 8} />
            </g>
          ))}
          <g transform="translate(0 0)">
            <Busch b={26} />
          </g>
        </g>
      )}
      {inhalt === 'wiese' && (
        <g>
          {b > 64 ? (
            <g transform="translate(0 -6)">
              <Carabao b={44} />
            </g>
          ) : (
            <g transform="translate(0 -8)">
              <Palme h={150} neig={6} />
            </g>
          )}
          <g transform={`translate(${-b * 0.36} 0)`}>
            <Grasbuesche b={12} />
          </g>
          <g transform={`translate(${b * 0.36} 0)`}>
            <Grasbuesche b={10} />
          </g>
        </g>
      )}
      {inhalt === 'reis' && (
        <g>
          <Reisfeld b={b} tiefe={GEHWEG - REIHE_HINTEN + 2} bauer={saat % 2 === 0} reif={saat % 3 === 0} />
          {b > 90 && saat % 2 === 1 && (
            <g transform={`translate(${b * 0.2} -10)`}>
              <Carabao b={42} />
            </g>
          )}
          <g transform={`translate(${-b / 2 + 8} -24)`}>
            <Palme h={150} neig={-6} />
          </g>
        </g>
      )}
      {inhalt === 'bambus' && (
        <g>
          <g transform="translate(0 -12)">
            <Bambus h={150 + (saat % 3) * 20} b={Math.min(70, b * 0.8)} saat={saat} />
          </g>
          <g transform={`translate(${b * 0.3} 0)`}>
            <Grasbuesche b={12} />
          </g>
        </g>
      )}
      {inhalt === 'palmen' && (
        <g>
          <g transform={`translate(${-b * 0.2} -10)`}>
            <Palme h={178} neig={8} />
          </g>
          <g transform={`translate(${b * 0.22} -4)`}>
            <Palme h={146} neig={-7} />
          </g>
        </g>
      )}
    </g>
  )
}

function BauFigur({ bau, patina = 0 }: { bau: Bau; patina?: number }) {
  // fester Zufallswert pro Gebäude, damit die Spuren jedes Mal gleich verteilt sind
  const spuren = spurenFuer(bau.art === 'haus' ? bau.plan.saat : bau.b * 7 + bau.art.length, patina)
  switch (bau.art) {
    case 'haus':
      return <Haus plan={bau.plan} spuren={spuren} />
    case 'holzhaus':
      return (
        <g>
          <BahayNaBato b={bau.b} dach={bau.dach} holz={bau.holz} />
          {spuren && (
            <WandSpuren
              x={-bau.b / 2}
              y={-bau.b * 0.36}
              b={bau.b}
              h={bau.b * 0.36}
              f={F.stein}
              spuren={{ ...spuren, wasser: false }}
            />
          )}
        </g>
      )
    case 'kapilya':
      return <Kapilya b={bau.b} spuren={spuren} />
    case 'mall':
      // die Mall ist neu und bleibt sauber
      return <Mall b={bau.b} name={bau.name} />
    case 'nipa':
      return <NipaHuette b={bau.b * 0.85} alt={!!spuren} />
    case 'luecke':
      return <Luecke b={bau.b} inhalt={bau.inhalt} saat={bau.saat} />
  }
}

/** Wo die Häuserzeile für das Wahrzeichen jedes Halts unterbrochen wird. */
function plazas(welt: Welt, halte: HaltInfo[]) {
  return halte.map((h, i) => {
    const x0 = xHalt(welt, i)
    const w = WAHRZEICHEN[h.ort]
    if (!w) return { l: x0, r: x0, x0, w }
    const rand = PLAZA_RAND[h.szene.zone]
    return { l: x0 + WAHRZEICHEN_DX + w.links - rand, r: x0 + WAHRZEICHEN_DX + w.rechts + rand, x0, w }
  })
}

/** Die vordere Häuserzeile, von rechts nach links (so liegt jede Seitenwand über dem rechten Nachbarn). */
function strassenzeile(
  welt: Welt,
  halte: HaltInfo[],
  von: number,
  bis: number,
  kanten = plazas(welt, halte),
) {
  const seite = (h: HaltInfo, s: 'links' | 'rechts'): Seite => ({
    zone: h.szene.zone,
    wuensche: h.szene[s] ?? [],
  })
  const n = halte.length
  const namen = new Namensliste()
  const saat = (i: number) => halte[i].szene.saat
  const zeile: Platz[] = (
    [
      ...fuelle(von, kanten[0].l, null, seite(halte[0], 'links'), saat(0) * 3 + 1, namen),
      ...halte
        .slice(0, -1)
        .flatMap((h, i) =>
          fuelle(
            kanten[i].r,
            kanten[i + 1].l,
            seite(h, 'rechts'),
            seite(halte[i + 1], 'links'),
            saat(i) * 5 + saat(i + 1),
            namen,
          ),
        ),
      ...fuelle(kanten[n - 1].r, bis, seite(halte[n - 1], 'rechts'), null, saat(n - 1) * 3 + 2, namen),
    ] as Platz[]
  ).sort((a, b) => a.x - b.x)
  faerben(zeile, saat(0))
  detailsVerteilen(
    zeile,
    halte.map((_, i) => xHalt(welt, i) + WAHRZEICHEN_DX),
    saat(0),
  )
  entdoppeln(zeile, saat(0))
  for (const p of zeile) p.patina = patinaBei(welt, halte, p.x)
  zeile.reverse() // von rechts nach links zeichnen, damit jede Seitenwand über dem rechten Nachbarn liegt
  return zeile
}

/** Das Wahrzeichen, an alten Orten mit Patina (gepflegt, aber alt) oder in seiner gealterten Fassung. */
function wahrzeichenBild(w: (typeof WAHRZEICHEN)[string], h: HaltInfo) {
  const staerke = h.szene.patina
  if (!staerke) return w.bild
  if (w.alt) return w.alt
  // Patina nur an Bauwerken (im Register markiert); Natur, Boote und Märkte bleiben, wie sie sind
  if (!w.patina) return w.bild
  return (
    <Patina
      id={`patina-${h.ort.replace(/\W/g, '')}-${h.nummer}`}
      bereich={w.patina === true ? { von: w.links, bis: w.rechts, oben: -280 } : w.patina}
      saat={h.szene.saat}
      staerke={staerke}
    >
      {w.bild}
    </Patina>
  )
}

function Mitte({ welt, halte, anmelden }: { welt: Welt; halte: HaltInfo[]; anmelden: Anmelden }) {
  const { von, bis } = bereich(welt, FAKTOR.mitte)
  const kanten = plazas(welt, halte)
  const zeile = strassenzeile(welt, halte, von, bis, kanten)
  return (
    <Ebene welt={welt} faktor={FAKTOR.mitte} name="mitte" anmelden={anmelden}>
      {kanten.map(
        (k, i) =>
          k.w && (
            <g key={i}>
              {/* Plaza vor dem Wahrzeichen */}
              <rect
                x={k.l}
                y={BODEN_MITTE}
                width={k.r - k.l}
                height={GEHWEG - BODEN_MITTE + 1}
                fill={halte[i].szene.zone === 'provinz' ? '#7cc062' : '#e8dcc0'}
              />
              <path
                d={Array.from(
                  { length: Math.floor((k.r - k.l) / 16) },
                  (_, j) => `M${k.l + 8 + j * 16} ${BODEN_MITTE + 2}l-4 ${GEHWEG - BODEN_MITTE - 2}`,
                ).join('')}
                stroke="#dcd0b6"
                strokeWidth="0.8"
              />
              <g transform={`translate(${k.x0 + WAHRZEICHEN_DX} ${BODEN_MITTE})`}>
                {weich(wahrzeichenBild(k.w, halte[i]))}
              </g>
              {halte[i].szene.zone !== 'provinz' && (
                <g>
                  <g transform={`translate(0 ${BODEN_MITTE + 16})`}>
                    <g transform={`translate(${(k.l + k.r) / 2} 0)`}>
                      {weich(<Balustrade b={k.r - k.l - 14} />)}
                    </g>
                  </g>
                  {[k.l + 4, k.r - 4].map((x) => (
                    <g key={x} transform={`translate(${x} ${GEHWEG - 1})`}>
                      {weich(<Laterne h={58} />)}
                    </g>
                  ))}
                </g>
              )}
            </g>
          ),
      )}
      {zeile.map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${GEHWEG})`}>
          {weich(<BauFigur bau={p.bau} patina={p.patina} />)}
        </g>
      ))}
    </Ebene>
  )
}

/* ---------------- 6. Straße mit Jeepney, Haltestellen und Strommasten ---------------- */

function Strasse({
  welt,
  halte,
  anmelden,
  jeepRef,
  rauchRef,
  onHalt,
}: {
  welt: Welt
  halte: HaltInfo[]
  anmelden: Anmelden
  jeepRef: React.RefObject<SVGGElement | null>
  rauchRef: React.RefObject<SVGGElement | null>
  onHalt?: (i: number) => void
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
  // Auch vor der Mall keine Masten, damit ihr Name lesbar bleibt
  for (const p of strassenzeile(
    welt,
    halte,
    bereich(welt, FAKTOR.mitte).von,
    bereich(welt, FAKTOR.mitte).bis,
  ))
    if (p.bau.art === 'mall') frei.push([p.x - p.bau.b / 2 - 10, p.x + p.bau.b / 2 + 10])
  const imWeg = (a: number, b: number) => frei.some(([l, r]) => a < r && b > l)
  const masten: number[] = []
  // Weniger Masten, damit über der Straße nicht überall Kabel hängen
  for (let x = Math.floor(von / 230) * 230 + 40; x < bis; x += 230) {
    const nahe = sheds.find((s) => Math.abs(s - x) < 60)
    const m = nahe === undefined ? x : nahe - 64
    if (!imWeg(m - 16, m + 16)) masten.push(m)
  }
  const mastH = 150
  const leitungen = masten.slice(1).flatMap((x, i) => {
    const a = masten[i]
    if (x - a > 320 || imWeg(a, x)) return []
    // zwei klar geführte Leitungen pro Spannweite
    return [0, 1].map((k) => {
      const y = GEHWEG + 2 - mastH + 6
      const ax = a - 12 + k * 24
      const bx = x - 12 + k * 24
      return `M${ax} ${y}Q${(ax + bx) / 2} ${y + 20 + k * 4} ${bx} ${y}`
    })
  })
  const start = xHalt(welt, 0) - (welt.breite / 2 + 12)

  // Nur eine Wimpelkette pro feiernden Halt: über der freien Spannweite, die ihm am nächsten liegt
  const spannen = masten
    .slice(1)
    .map((x, i) => ({ a: masten[i], x, i }))
    .filter(({ a, x }) => x - a <= 320 && !imWeg(a, x))
  const mitWimpel = new Set(
    halte.flatMap((h, j) => {
      if (!h.szene.fiesta || !spannen.length) return []
      const ziel = xHalt(welt, j)
      const best = spannen.reduce((m, sp) =>
        Math.abs((sp.a + sp.x) / 2 - ziel) < Math.abs((m.a + m.x) / 2 - ziel) ? sp : m,
      )
      return Math.abs((best.a + best.x) / 2 - ziel) < welt.abstand * 0.6 ? [best.i] : []
    }),
  )
  const wimpel = spannen.flatMap(({ a, x, i }) => {
    if (!mitWimpel.has(i)) return []
    const y = GEHWEG - 92
    const n = Math.floor((x - a) / 12)
    const punkt = (t: number) => ({ x: a + (x - a) * t, y: y + 4 * 16 * t * (1 - t) })
    return [
      {
        schnur: `M${a} ${y}Q${(a + x) / 2} ${y + 32} ${x} ${y}`,
        fahnen: Array.from({ length: n }, (_, k) => {
          const p = punkt((k + 0.5) / n)
          return { ...p, f: WIMPEL[(k + i) % WIMPEL.length] }
        }),
      },
    ]
  })

  // Leben auf dem Gehweg zwischen dem geparkten Jeepney und dem nächsten Wartehäuschen
  const gehweg: { x: number; art: 'hund' | 'hund-liegt' | 'imbiss' | 'tricycles' | 'bank'; alt?: boolean }[] =
    []
  halte.forEach((h, i) => {
    const anfang = xHalt(welt, i) + JEEP_DX + 100
    const ende = i + 1 < halte.length ? xHalt(welt, i + 1) + HALT_DX - 40 : bis
    const wunsch: [(typeof gehweg)[number]['art'], number][] = [
      ['hund', 26],
      ...(h.szene.imbiss ? [['imbiss', 40] as [(typeof gehweg)[number]['art'], number]] : []),
      ...(h.szene.tricycles ? [['tricycles', 64] as [(typeof gehweg)[number]['art'], number]] : []),
      ['bank', 28],
      ['hund-liegt', 26],
    ]
    let x = anfang
    for (const [art, b] of wunsch) {
      if (x + b > ende) continue
      gehweg.push({ x: x + b / 2, art, alt: h.szene.patina > 0 })
      x += b + 14
    }
  })

  return (
    <Ebene welt={welt} faktor={FAKTOR.strasse} name="strasse" anmelden={anmelden}>
      {/* Gehweg mit Bordstein */}
      <rect x={von} y={GEHWEG} width={bis - von} height={FAHRBAHN - GEHWEG} fill="#e3d8c0" />
      <rect x={von} y={GEHWEG} width={bis - von} height="2" fill="#efe7d3" />
      <rect x={von} y={FAHRBAHN - 2.4} width={bis - von} height="3" fill="#b4a588" />
      {/* Fahrbahn aus Betonplatten */}
      <rect x={von} y={FAHRBAHN} width={bis - von} height={MAUER - FAHRBAHN} fill="#b3b4ac" />
      <rect x={von} y={FAHRBAHN} width={bis - von} height="6" fill="#a5a69e" />
      {fugen.map((x) => (
        <path
          key={x}
          d={`M${x} ${FAHRBAHN + 1}l-3 ${MAUER - FAHRBAHN - 1}`}
          stroke="#a2a39b"
          strokeWidth="1.2"
        />
      ))}
      {striche.map((x) => (
        <rect key={x} x={x} y={(FAHRBAHN + MAUER) / 2 - 1} width="15" height="2.6" rx="1.3" fill="#f6f1e6" />
      ))}
      {/* Ufermauer zum Strand */}
      <rect x={von} y={MAUER} width={bis - von} height="9" fill="#ddd0b3" />
      <rect x={von} y={MAUER} width={bis - von} height="2" fill="#ece3cf" />
      <rect x={von} y={MAUER + 6} width={bis - von} height="3" fill="#b8a685" />
      {/* Abnutzung an alten Orten: Risse, Flicken, Schlaglöcher, Pfützen, Kanaldeckel */}
      {halte.map((h, i) => {
        if (!h.szene.patina) return null
        const a = Math.max(von, xHalt(welt, i) - welt.abstand / 2)
        const e = Math.min(bis, xHalt(welt, i) + welt.abstand / 2)
        if (e <= a) return null
        return (
          <StrassenSpuren
            key={h.einheit.id}
            von={a}
            bis={e}
            saat={h.szene.saat}
            staerke={h.szene.patina}
            fahrbahn={FAHRBAHN}
            mauer={MAUER}
            gehweg={GEHWEG}
            asphalt="#b3b4ac"
            pflaster="#e3d8c0"
            himmel="#9ad9ea"
          />
        )
      })}

      {/* Strommasten mit durchhängenden Leitungen */}
      {masten.map((x) => (
        <g key={x} transform={`translate(${x} ${GEHWEG + 2})`}>
          {weich(<Strommast h={mastH} />)}
        </g>
      ))}
      {leitungen.map((d, i) => (
        <path key={i} d={d} stroke="#33474a" strokeWidth="0.9" fill="none" opacity="0.75" />
      ))}

      {wimpel.map((w, i) => (
        <g key={i}>
          <path d={w.schnur} stroke="#6f6a60" strokeWidth="0.6" fill="none" />
          {w.fahnen.map((p, k) => (
            <path key={k} d={`M${p.x - 3} ${p.y}h6l-3 6z`} fill={p.f} />
          ))}
        </g>
      ))}

      {gehweg.map((g, i) => (
        <g key={i} transform={`translate(${g.x} ${GEHWEG + 5})`}>
          {weich(
            g.art === 'hund' ? (
              <Hund f={i % 2 ? '#c9a072' : '#8a6a52'} />
            ) : g.art === 'hund-liegt' ? (
              <Hund liegt f="#e2cfa8" />
            ) : g.art === 'imbiss' ? (
              <Essensstand plane={g.alt} />
            ) : g.art === 'bank' ? (
              <Sitzbank x={0} leute={2} saat={i} />
            ) : (
              <g>
                <TricycleWarte />
                <g transform="translate(26 11)">
                  <Tricycle b={46} />
                </g>
              </g>
            ),
          )}
        </g>
      ))}

      {/* Anfang der Linie */}
      {halte[0].nummer === 1 && (
        <g transform={`translate(${start} ${GEHWEG + 4})`}>
          {weich(<Haltestelle ort="Start" zustand="fertig" start />)}
        </g>
      )}

      {halte.map((h, i) => (
        <g key={h.einheit.id}>
          <g
            transform={`translate(${xHalt(welt, i) + HALT_DX} ${GEHWEG + 4})`}
            className={`halt-schild ${h.zustand} ${onHalt ? 'klickbar' : ''}`}
            onClick={onHalt ? () => onHalt(i) : undefined}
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
        </g>
      ))}
      <AbgasWolken ref={rauchRef} />
      <g ref={jeepRef} className="jeep">
        {weich(<JeepneySeite route={(halte[0]?.linie ?? '').toUpperCase()} />)}
      </g>
    </Ebene>
  )
}

/* ---------------- 7. Strand und Meer ---------------- */

/** Abschnitte der vorderen Ebene: an Küstenhalten Strand und Meer, sonst Straßenrand. */
function abschnitte(welt: Welt, halte: HaltInfo[], f: number, von: number, bis: number) {
  const laeufe: { von: number; bis: number; kueste: boolean; kai: boolean; halt: HaltInfo; x0: number }[] = []
  halte.forEach((h, i) => {
    const a = i === 0 ? von : (xHalt(welt, i) - welt.abstand / 2) * f
    const e = i === halte.length - 1 ? bis : (xHalt(welt, i) + welt.abstand / 2) * f
    laeufe.push({
      von: a,
      bis: e,
      kueste: h.szene.kueste && !h.szene.kai,
      kai: h.szene.kai,
      halt: h,
      x0: xHalt(welt, i) * f,
    })
  })
  return laeufe
}

/** Straßenrand vorn, wo kein Meer ist: Rinne, Bürgersteig, Grasstreifen, Mäuerchen oder Zaun, Schilder. */
function Strassenrand({
  von,
  bis,
  unten,
  halt,
  x0,
}: {
  von: number
  bis: number
  unten: number
  halt: HaltInfo
  x0: number
}) {
  const provinz = halt.szene.zone === 'provinz'
  const saat = halt.szene.saat
  const fugen = []
  for (let x = Math.floor(von / 26) * 26; x < bis; x += 26) fugen.push(x)
  const gitter = []
  for (let x = Math.floor(von / 90) * 90 + 30; x < bis; x += 90) gitter.push(x)
  const halme = []
  for (let i = Math.floor(von / 17); i * 17 < bis; i++)
    halme.push({ x: i * 17 + zufall(i * 1.3 + saat) * 10, y: 8 + zufall(i * 2.9) * 12, l: 6 + zufall(i) * 8 })
  const art = provinz ? 'bambus' : saat % 3 === 0 ? 'zaun' : 'mauer'
  const wandY = 24
  const pfosten = []
  for (let x = Math.floor(von / 34) * 34; x < bis; x += 34) pfosten.push(x)
  const schilder: SchildArt[] =
    halt.ort === 'Eskwelahan'
      ? ['schule', 'fussgaenger']
      : halt.szene.zone === 'stadt'
        ? (['laden', 'parken', 'fussgaenger'] as SchildArt[]).filter((_, k) => k !== saat % 3)
        : halt.szene.zone === 'vorort'
          ? ['langsam', 'fussgaenger']
          : ['langsam']
  return (
    <g>
      {provinz ? (
        <g>
          {/* Graben mit Gras und ein Bankett aus Erde */}
          <rect x={von} y={SAND} width={bis - von} height="6" fill="#5fae55" />
          <rect x={von} y={SAND + 5} width={bis - von} height="18" fill="#d9b77e" />
          <path d={`M${von} ${SAND + 5}H${bis}`} stroke="#c09658" strokeWidth="1.4" />
        </g>
      ) : (
        <g>
          {/* Abflussrinne mit Gittern */}
          <rect x={von} y={SAND} width={bis - von} height="5" fill="#9aa19c" />
          <rect x={von} y={SAND + 1.6} width={bis - von} height="2" fill="#5b6764" />
          {gitter.map((x) => (
            <g key={x}>
              <rect x={x} y={SAND + 0.6} width="12" height="4" rx="0.6" fill="#4b5755" />
              <path
                d={`M${x + 2.4} ${SAND + 1}v3.2M${x + 4.8} ${SAND + 1}v3.2M${x + 7.2} ${SAND + 1}v3.2M${x + 9.6} ${SAND + 1}v3.2`}
                stroke="#86918d"
                strokeWidth="0.6"
              />
            </g>
          ))}
          {/* Bürgersteig */}
          <rect x={von} y={SAND + 5} width={bis - von} height="18" fill="#e3d8c0" />
          <rect x={von} y={SAND + 5} width={bis - von} height="1.6" fill="#efe7d3" />
          {fugen.map((x) => (
            <path key={x} d={`M${x} ${SAND + 6.6}l-3 16`} stroke="#d2c4a6" strokeWidth="0.9" />
          ))}
          <rect x={von} y={SAND + 22} width={bis - von} height="3" fill="#b9aa8b" />
        </g>
      )}
      {/* Grasstreifen */}
      <rect x={von} y={SAND + 24} width={bis - von} height={unten - SAND} fill="#4f9e48" />
      {halme.map((h, i) => (
        <path
          key={i}
          d={`M${h.x} ${h.y}q${h.l / 2} -3 ${h.l} -1`}
          stroke={i % 3 ? '#3f8a3d' : '#6cb85a'}
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      ))}
      {/* Mäuerchen, Maschendraht- oder Bambuszaun */}
      {art === 'mauer' && (
        <g>
          <rect x={von} y={wandY - 12} width={bis - von} height="12" fill={P.creme.grund} />
          <rect x={von} y={wandY - 3} width={bis - von} height="3" fill={P.creme.schatten} />
          <rect x={von} y={wandY - 14} width={bis - von} height="3" fill={P.terra.grund} />
          {pfosten.map((x) => (
            <rect
              key={x}
              x={x - 2}
              y={wandY - 16}
              width="4"
              height="16"
              fill={halt.szene.zone === 'stadt' ? P.petrol.grund : P.ocker.grund}
            />
          ))}
        </g>
      )}
      {art === 'zaun' && (
        <g>
          <rect x={von} y={wandY - 4} width={bis - von} height="4" fill={P.creme.schatten} />
          <path
            d={Array.from(
              { length: Math.ceil((bis - von) / 5) },
              (_, k) => `M${von + k * 5} ${wandY - 4}l5 -10M${von + k * 5 + 5} ${wandY - 4}l-5 -10`,
            ).join('')}
            stroke="#7f9590"
            strokeWidth="0.6"
          />
          {pfosten.map((x) => (
            <rect key={x} x={x - 1} y={wandY - 16} width="2" height="16" fill="#5f7a76" />
          ))}
          <path d={`M${von} ${wandY - 14}H${bis}`} stroke="#5f7a76" strokeWidth="1" />
        </g>
      )}
      {art === 'bambus' && (
        <g>
          {pfosten.map((x) => (
            <rect key={x} x={x - 1.4} y={wandY - 16} width="2.8" height="16" fill={NIPA} />
          ))}
          <path
            d={`M${von} ${wandY - 12}H${bis}M${von} ${wandY - 6}H${bis}`}
            stroke="#c9ad6e"
            strokeWidth="2"
          />
          {halme
            .filter((_, k) => k % 2 === 0)
            .map((h, i) => (
              <g key={i} transform={`translate(${h.x} ${wandY + 2})`}>
                <Grasbuesche b={12} f="#5fae55" s="#3f8f43" />
              </g>
            ))}
        </g>
      )}
      {/* Schilder, Hydrant, Mülltonne: links und rechts vom geparkten Jeepney */}
      {schilder.slice(0, 2).map((a, k) => (
        <g key={a} transform={`translate(${x0 + (k === 0 ? -150 : 168)} ${SAND + 20})`}>
          {weich(<Verkehrsschild art={a} />)}
        </g>
      ))}
      {!provinz && (
        <g>
          <g transform={`translate(${x0 - 108} ${SAND + 20})`}>{weich(<Hydrant />)}</g>
          <g transform={`translate(${x0 + 140} ${SAND + 20})`}>{weich(<Muelltonne />)}</g>
        </g>
      )}
    </g>
  )
}

/** Hafenort: Kai aus Beton mit Pollern, Fendern aus alten Reifen, Leiter und festgemachten Booten.
 *  Ruhiges Hafenwasser statt Brandung. */
function Kai({
  von,
  bis,
  unten,
  halt,
  x0,
}: {
  von: number
  bis: number
  unten: number
  halt: HaltInfo
  x0: number
}) {
  const saat = halt.szene.saat
  const alt = halt.szene.patina > 0
  const KANTE = -7 // Oberkante der Kaimauer
  const WASSER = 8
  const b = bis - von
  const fugen: number[] = []
  for (let x = Math.floor(von / 38) * 38; x < bis; x += 38) fugen.push(x)
  const reifen: number[] = []
  for (let x = Math.floor(von / 64) * 64 + 20; x < bis - 6; x += 64) if (x > von + 6) reifen.push(x)
  const poller: number[] = []
  for (let x = Math.floor(von / 150) * 150 + 60; x < bis - 8; x += 150) if (x > von + 8) poller.push(x)
  // Boote: eins mitten im Bild unter dem Jeepney, eins weiter links, je an einem Poller festgemacht
  const boote = [x0 + 50 + zufall(saat) * 40, x0 - 240 + zufall(saat * 3) * 40]
    .filter((x) => x > von + 40 && x < bis - 40)
    .map((x, i) => ({
      x,
      poller: poller.reduce((p, q) => (Math.abs(q - x) < Math.abs(p - x) ? q : p), poller[0] ?? x),
      i,
    }))
  const wellen: { x: number; y: number; l: number }[] = []
  for (let i = Math.floor(von / 23); i * 23 < bis; i++) {
    const y = WASSER + 6 + zufall(i * 2.3 + saat) * (unten - WASSER - 10)
    wellen.push({ x: i * 23 + zufall(i * 1.1) * 12, y, l: 6 + zufall(i * 3.7) * 10 })
  }
  const kisten = [x0 - 60, x0 + 96].filter((x) => x > von + 10 && x < bis - 30)
  const leiter = x0 + 40 > von + 10 && x0 + 40 < bis - 10 ? x0 + 40 : null
  return (
    <g>
      <defs>
        <linearGradient id={`hafen-${saat}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#2a9ba4" />
          <stop offset="1" stopColor="#156f89" />
        </linearGradient>
      </defs>
      {/* Wasser */}
      <rect x={von} y={WASSER} width={b} height={unten - WASSER + 10} fill={`url(#hafen-${saat})`} />
      <rect x={von} y={WASSER} width={b} height="5" fill="#16606f" opacity="0.45" />
      {wellen.map((w, i) => (
        <path
          key={i}
          d={`M${w.x} ${w.y}h${w.l}`}
          stroke="#7fd0cc"
          strokeWidth={1.2 + w.y / 80}
          strokeLinecap="round"
          opacity={0.5 - w.y / 500}
        />
      ))}
      {/* Kaimauer: dunkle Stirnseite, nasser Streifen an der Wasserlinie */}
      <rect x={von} y={KANTE} width={b} height={WASSER - KANTE} fill="#94938a" />
      {fugen.map((x) => (
        <path key={`m${x}`} d={`M${x + 12} ${KANTE + 2}V${WASSER}`} stroke="#7e7d75" strokeWidth="1" />
      ))}
      <rect x={von} y={WASSER - 3} width={b} height="3" fill="#5f6b67" />
      {/* Betondeck mit Fugen und heller Kante */}
      <rect x={von} y={SAND} width={b} height={KANTE - SAND} fill="#d5d0c4" />
      <rect x={von} y={SAND} width={b} height="1.6" fill="#e6e1d6" />
      {fugen.map((x) => (
        <path
          key={`d${x}`}
          d={`M${x} ${SAND + 1.6}l-2 ${KANTE - SAND - 1.6}`}
          stroke="#c2bcae"
          strokeWidth="0.9"
        />
      ))}
      <rect x={von} y={KANTE - 2} width={b} height="2.4" fill="#ece8de" />
      {/* Fender aus alten Reifen, darunter Rostspuren */}
      {reifen.map((x) => (
        <g key={`r${x}`}>
          <path d={`M${x} ${KANTE + 0.4}v3`} stroke="#6f6a60" strokeWidth="0.7" />
          {alt && (
            <path d={`M${x - 1.6} ${KANTE + 8}h3.2l-0.8 6q-0.8 1.2 -1.6 0z`} fill="#6e5a45" opacity="0.35" />
          )}
          <circle cx={x} cy={KANTE + 6} r="4" fill="#2d3533" />
          <circle cx={x} cy={KANTE + 6} r="1.6" fill="#6d7471" />
          <path
            d={`M${x + 1.4} ${KANTE + 2.6}a3.6 3.6 0 0 1 2.3 2.4`}
            stroke="#4c5552"
            strokeWidth="1"
            fill="none"
          />
        </g>
      ))}
      {leiter !== null && (
        <g>
          <path
            d={`M${leiter} ${KANTE - 2}V${WASSER + 6}M${leiter + 6} ${KANTE - 2}V${WASSER + 6}`}
            stroke="#4f5b58"
            strokeWidth="1.2"
          />
          {[0, 1, 2, 3].map((k) => (
            <path key={k} d={`M${leiter} ${KANTE + 1 + k * 3.6}h6`} stroke="#4f5b58" strokeWidth="0.9" />
          ))}
        </g>
      )}
      {/* Boote mit Leine zum Poller */}
      {boote.map((bt) => (
        <g key={`b${bt.i}`}>
          <path
            d={`M${bt.poller} ${SAND + 9}Q${(bt.poller + bt.x - 30) / 2} ${WASSER + 8} ${bt.x - 32} ${WASSER + 16}`}
            stroke="#c9b68e"
            strokeWidth="0.9"
            fill="none"
          />
          <g transform={`translate(${bt.x} ${Math.min(WASSER + 24, unten - 10)})`} className="bangka">
            {weich(<Bangka b={bt.i ? 70 : 60} />)}
          </g>
        </g>
      ))}
      {/* Poller */}
      {poller.map((x) => (
        <g key={`p${x}`}>
          <rect x={x - 2.6} y={SAND + 6} width="5.2" height="6" rx="1" fill={F.trim} />
          <ellipse cx={x} cy={SAND + 6} rx="4" ry="1.8" fill={F.trim} />
          <path d={`M${x + 0.8} ${SAND + 7}v4`} stroke="#3f6a6c" strokeWidth="1" />
        </g>
      ))}
      {/* Fischkisten und aufgeschossenes Tau */}
      {kisten.map((x, k) => (
        <g key={`k${x}`}>
          <rect x={x} y={SAND + 5} width="10" height="6" rx="0.8" fill={k ? P.blau.grund : P.rot.grund} />
          <rect x={x} y={SAND + 5} width="10" height="1.4" fill={k ? P.blau.licht : P.rot.licht} />
          <rect
            x={x + 2}
            y={SAND + 0.6}
            width="10"
            height="5"
            rx="0.8"
            fill={k ? P.rot.grund : P.ocker.grund}
          />
          <rect x={x + 2} y={SAND + 0.6} width="10" height="1.3" fill={k ? P.rot.licht : P.ocker.licht} />
          <ellipse
            cx={x + 20}
            cy={SAND + 9.4}
            rx="4.6"
            ry="1.9"
            fill="none"
            stroke="#c9b68e"
            strokeWidth="1.3"
          />
          <ellipse cx={x + 20} cy={SAND + 9.4} rx="2.6" ry="1" fill="none" stroke="#b39c6f" strokeWidth="1" />
        </g>
      ))}
      {alt &&
        fugen
          .filter((x) => zufall(x * 0.37 + saat) < 0.35)
          .map((x) => (
            <path
              key={`s${x}`}
              d={`M${x + 8} ${SAND + 4}l3 2l-1 3l3 2`}
              stroke="#a7a093"
              strokeWidth="0.8"
              fill="none"
              strokeLinecap="round"
            />
          ))}
    </g>
  )
}

function Strand({ welt, halte, anmelden }: { welt: Welt; halte: HaltInfo[]; anmelden: Anmelden }) {
  const { von, bis } = bereich(welt, FAKTOR.strand)
  const laeufe = abschnitte(welt, halte, FAKTOR.strand, von, bis)
  const grenzen = laeufe
    .slice(1)
    .filter((l, i) => l.kueste !== laeufe[i].kueste || l.kai !== laeufe[i].kai)
    .map((l) => l.von)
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
          <stop offset="0" stopColor="#45c3c0" />
          <stop offset="0.3" stopColor="#21a3ab" />
          <stop offset="1" stopColor="#137590" />
        </linearGradient>
        <linearGradient id="sand" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#dcb978" />
          <stop offset="0.25" stopColor="#f3d692" />
          <stop offset="1" stopColor="#e9c272" />
        </linearGradient>
        <clipPath id="clip-kueste">
          {laeufe
            .filter((l) => l.kueste)
            .map((l, i) => (
              <rect key={i} x={l.von} y={SAND - 2} width={l.bis - l.von} height={welt.unten - SAND + 30} />
            ))}
        </clipPath>
      </defs>
      {laeufe
        .filter((l) => !l.kueste && !l.kai)
        .map((l, i) => (
          <Strassenrand key={i} von={l.von} bis={l.bis} unten={welt.unten + 10} halt={l.halt} x0={l.x0} />
        ))}
      {laeufe
        .filter((l) => l.kai)
        .map((l, i) => (
          <Kai key={`k${i}`} von={l.von} bis={l.bis} unten={welt.unten + 10} halt={l.halt} x0={l.x0} />
        ))}
      <g clipPath="url(#clip-kueste)">
        <rect x={von} y={SAND} width={bis - von} height={-SAND + 1} fill="url(#sand)" />
        <rect x={von} y="-5" width={bis - von} height="6" fill="#d9b677" />
        {gras.map((g, i) => (
          <g key={i} transform={`translate(${g.x} ${SAND + 4})`}>
            {weich(<Grasbuesche b={g.b} f="#5fae55" s="#3f8f43" />)}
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
      </g>
      {/* Übergang: Ufermauer, wo Küste und Straßenrand aneinanderstoßen */}
      {grenzen.map((x) => (
        <g key={x}>
          <rect x={x - 4} y={SAND - 1} width="8" height={welt.unten - SAND + 20} fill="#d8ccb2" />
          <rect x={x - 4} y={SAND - 1} width="3" height={welt.unten - SAND + 20} fill="#e8dfcb" />
        </g>
      ))}
    </Ebene>
  )
}

/* ---------------- 8. Vordergrund: dunkle Pflanzen an den Bildrändern ---------------- */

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

const WIMPEL = [F.gelb, F.dach, F.teal, '#f6f1e4', F.blau, F.rose]

// Weiches Anfahren und Bremsen: Tempo und Beschleunigung starten und enden bei null, ohne Sprung
const sanft = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)

// Fahrt des Jeepneys: gemächlich anfahren (erstes Drittel), gleichmäßig rollen, lange ausbremsen.
const ANFAHREN = 0.34
const BREMSEN = 0.36
const FAHRPROFIL_FLAECHE = ANFAHREN / 2 + (1 - ANFAHREN - BREMSEN) + BREMSEN / 2
/** Weg (0–1), Tempo (0–1) und Beschleunigung (−1 bis 1) zum Zeitanteil p. */
function fahrprofil(p: number): [number, number, number] {
  const a = ANFAHREN
  const b = BREMSEN
  let weg: number
  let tempo: number
  let beschl: number
  if (p < a) {
    weg = p / 2 - (a / (2 * Math.PI)) * Math.sin((Math.PI * p) / a)
    tempo = 0.5 - 0.5 * Math.cos((Math.PI * p) / a)
    beschl = Math.sin((Math.PI * p) / a)
  } else if (p < 1 - b) {
    weg = a / 2 + (p - a)
    tempo = 1
    beschl = 0
  } else {
    const q = p - (1 - b)
    weg = a / 2 + (1 - a - b) + q / 2 + (b / (2 * Math.PI)) * Math.sin((Math.PI * q) / b)
    tempo = 0.5 + 0.5 * Math.cos((Math.PI * q) / b)
    beschl = -Math.sin((Math.PI * q) / b) * (a / b)
  }
  return [Math.min(1, weg / FAHRPROFIL_FLAECHE), tempo, beschl]
}

// Lage von Auspuff und Rädern in Jeepney-Einheiten (siehe JeepneySeite)
const AUSPUFF_X = -104
const AUSPUFF_Y = -14
const RAD_VORN = 58
const RAD_HINTEN = -54
const stufe = (a: number, b: number, x: number) => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return u * u * (3 - 2 * u)
}

/* ---------------- die ganze Szene ---------------- */

export function Szene({
  halte,
  position,
  onAngekommen,
  untenFrei = 0,
  massstab = 400,
  blick,
  onHalt,
}: {
  halte: HaltInfo[]
  /** Halt, an dem der Jeepney stehen soll. Ändert sich der Wert um eins, fährt er hin. */
  position: number
  onAngekommen?: () => void
  /** Halt, auf den die Kamera schaut (ohne dass der Jeepney fährt). Standard: der Halt des Jeepneys. */
  blick?: number
  /** Antippen eines Haltestellenschilds. */
  onHalt?: (i: number) => void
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
    const abstand = Math.max(340, breite / 2 - HALT_DX + 12)
    welt = {
      breite,
      unten,
      oben: unten - mass.h / s,
      abstand,
      links: -breite / 2 - 40,
      rechts: (halte.length - 1) * abstand + breite / 2 + 40,
      randOben: RAND_OBEN_PX / s,
      randSeite: RAND_SEITE_PX / s,
    }
  }

  // Kamera und Jeepney werden direkt am SVG gesetzt (kein Neuzeichnen pro Bild)
  const ebenen = useRef(new Map<SVGSVGElement, number>())
  const jeepRef = useRef<SVGGElement>(null)
  const rauchRef = useRef<SVGGElement>(null)
  const abgas = useRef<Abgas | null>(null)
  if (!abgas.current) abgas.current = new Abgas(() => rauchRef.current)
  useEffect(() => () => abgas.current?.stopp(), [])
  const abendRef = useRef<SVGRectElement>(null)
  const zustand = useRef({
    kamera: 0,
    jeep: 0,
    winkel: 0,
    halt: position,
    faehrt: false,
    blick: blick ?? position,
  })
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
        `${kamera * f - welt.breite / 2 - welt.randSeite} ${welt.oben - welt.randOben} ${welt.breite + 2 * welt.randSeite} ${welt.unten - welt.oben + welt.randOben}`,
      )
    }
    // Abendhimmel: weich ein- und ausblenden, je näher die Kamera einem Abendhalt ist
    const abend = abendRef.current
    if (abend) {
      let a = 0
      halte.forEach((h, i) => {
        if (!ABENDHALTE.has(h.ort)) return
        const u = Math.max(0, 1 - Math.abs(kamera - xHalt(welt, i)) / (welt.abstand * 0.75))
        a = Math.max(a, u * u * (3 - 2 * u))
      })
      abend.setAttribute('opacity', (a * 0.8).toFixed(3))
    }
    const g = jeepRef.current
    if (g) {
      z.winkel += ((jeep - z.jeep) / (13 * JEEP_GROESSE)) * (180 / Math.PI)
      g.setAttribute('transform', `translate(${jeep} ${JEEP_Y}) scale(${JEEP_GROESSE})`)
      g.querySelectorAll<SVGGElement>('.jeep-rad').forEach((r) =>
        r.setAttribute('transform', `rotate(${z.winkel} ${r.dataset.cx} ${r.dataset.cy})`),
      )
      g.querySelector('.jeep-koerper')?.setAttribute(
        'transform',
        `translate(0 ${huepf.toFixed(3)}) rotate(${neigung.toFixed(3)} 2 -13)`,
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
    zeichne(xHalt(welt, zustand.current.blick), x + JEEP_DX)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mass?.b, mass?.h, untenFrei])

  // Kamera schwenkt zu einem anderen Halt, der Jeepney bleibt stehen
  useEffect(() => {
    const ziel = blick ?? position
    const z = zustand.current
    if (!welt || z.faehrt || ziel === z.blick) return
    z.blick = ziel
    const w = welt
    const k0 = z.kamera
    const k1 = xHalt(w, ziel)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      zeichne(k1, z.jeep)
      return
    }
    const dauer = Math.min(900, 380 + Math.abs(k1 - k0) * 0.35)
    const t0 = performance.now()
    let id = 0
    const schritt = (jetzt: number) => {
      const p = Math.min(1, (jetzt - t0) / dauer)
      zeichne(k0 + (k1 - k0) * sanft(p), zustand.current.jeep)
      if (p < 1) id = requestAnimationFrame(schritt)
    }
    id = requestAnimationFrame(schritt)
    return () => cancelAnimationFrame(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blick, mass])

  // Fahrt zum neuen Halt
  useEffect(() => {
    if (!welt) return
    const z = zustand.current
    if (position === z.halt) return
    const w = welt
    const vonHalt = z.halt
    z.halt = position
    z.blick = position
    const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (ruhig || Math.abs(position - vonHalt) !== 1) {
      const x = xHalt(w, position)
      zeichne(x, x + JEEP_DX)
      onAngekommen?.()
      return
    }
    const k0 = xHalt(w, vonHalt)
    const k1 = xHalt(w, position)
    const strecke = k1 - k0
    const anlassen = 550 // Motor springt an, bevor er losrollt
    const dauer = 2900 + Math.abs(strecke) * 0.7 // gemütlich: etwa 3–3,5 Sekunden rollen
    const ausrollen = 900 // nach der Ankunft federt die Karosserie nach
    const t0 = performance.now()
    const g = jeepRef.current
    const rauch = abgas.current!
    g?.classList.add('faehrt')
    z.faehrt = true
    let angekommen = false
    let id = 0
    let zuletzt = 0
    let ausstoss = 0
    let vornAlt = NaN
    let hintenAlt = NaN
    const stoesse: { t: number; vorn: boolean }[] = []
    // Unebenheiten in festen Abständen auf der Straße (Weltkoordinaten)
    const BUCKEL = 150
    const buckel = (x: number) => Math.floor((x - 37) / BUCKEL)
    // Antwort der Federung auf einen Stoß: kurzer Ausschlag, schnell abklingend
    const stoss = (tau: number) => (tau < 0 ? 0 : Math.exp(-tau / 110) * Math.sin((Math.PI * tau) / 130))
    const ausstossen = (jeep: number, huepf: number, tempo: number, dichte: number) =>
      rauch.ausstossen(
        jeep + AUSPUFF_X * JEEP_GROESSE,
        JEEP_Y + (AUSPUFF_Y + huepf) * JEEP_GROESSE,
        tempo,
        dichte,
      )
    const schritt = (jetzt: number) => {
      const t = jetzt - t0
      const dt = zuletzt ? Math.min(0.05, (t - zuletzt) / 1000) : 0
      zuletzt = t
      const ende = anlassen + dauer
      const p = Math.min(1, Math.max(0, (t - anlassen) / dauer))
      const [weg, tempo, beschl] = fahrprofil(p)
      const jeep = k0 + JEEP_DX + strecke * weg
      const kamera = k0 + strecke * sanft(Math.max(0, (p - 0.05) / 0.95))
      const weltTempo = (tempo * strecke) / (dauer / 1000) / FAHRPROFIL_FLAECHE
      // Motor: springt rau an, läuft im Rollen gleichmäßig, wird nach der Ankunft ruhig
      const motor = stufe(0, 120, t) * (1 - stufe(ende, ende + ausrollen * 0.6, t))
      const anspringen = Math.sin(Math.PI * Math.min(1, t / anlassen)) * 0.55
      // Wippen: gleichmäßiges Auf und Ab, im Rollen etwas kräftiger, dazu ein leichtes Schaukeln
      let huepf = -(motor * (0.32 + 0.6 * tempo)) * (0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 190))
      huepf -= anspringen * (0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 110))
      let neigung = -beschl * 0.9 + Math.sin((2 * Math.PI * t) / 380) * 0.22 * tempo
      // Ruck beim Losfahren: die Nase hebt sich kurz, der Aufbau zuckt nach oben
      neigung -= 1.3 * stoss(t - anlassen)
      huepf -= 0.9 * stoss(t - anlassen)
      // Nachfedern beim Anhalten: erst nach vorn, dann sanft zurück
      const nach = t - ende
      if (nach > 0) neigung += 1.1 * Math.exp(-nach / 230) * Math.sin((2 * Math.PI * nach) / 420)
      // Unebenheiten: erst das Vorderrad, dann das Hinterrad
      const vornX = jeep + RAD_VORN * JEEP_GROESSE
      const hintenX = jeep + RAD_HINTEN * JEEP_GROESSE
      if (!Number.isNaN(vornAlt) && buckel(vornX) !== buckel(vornAlt)) stoesse.push({ t, vorn: true })
      if (!Number.isNaN(hintenAlt) && buckel(hintenX) !== buckel(hintenAlt)) stoesse.push({ t, vorn: false })
      vornAlt = vornX
      hintenAlt = hintenX
      for (const s of stoesse) {
        const k = stoss(t - s.t) * (0.4 + 0.6 * tempo)
        neigung += (s.vorn ? -0.9 : 0.9) * k
        huepf -= 1.1 * k
      }
      // Abgas: Husten beim Anlassen, dicke Wolke beim Losfahren, mäßig beim Rollen, kaum beim Bremsen
      let rate = 0
      let dichte = 0.3
      if (t < 160) {
        rate = 14
        dichte = 0.7
      } else if (t >= anlassen - 40 && t < anlassen + 260) {
        rate = 22
        dichte = 1
      } else if (p > 0 && p < 1) {
        rate = 2.5 + 9 * Math.max(0, beschl) + 2.5 * tempo
        dichte = 0.25 + 0.6 * Math.max(0, beschl)
      }
      ausstoss += rate * dt
      while (ausstoss >= 1) {
        ausstoss -= 1
        ausstossen(jeep, huepf, weltTempo, dichte)
      }
      zeichne(kamera, jeep, neigung, huepf)
      if (t >= ende && !angekommen) {
        angekommen = true
        onAngekommen?.()
      }
      if (t < ende + ausrollen) id = requestAnimationFrame(schritt)
      else {
        g?.classList.remove('faehrt')
        z.faehrt = false
        zeichne(k1, k1 + JEEP_DX)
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
    <div
      className="szene"
      ref={ref}
      style={
        { '--rand-oben': `${RAND_OBEN_PX}px`, '--rand-seite': `${RAND_SEITE_PX}px` } as React.CSSProperties
      }
    >
      {welt && (
        <>
          <Himmel welt={welt} anmelden={anmelden} abendRef={abendRef} />
          <Berge welt={welt} anmelden={anmelden} />
          <Hinterland welt={welt} anmelden={anmelden} />
          <Hinterhaeuser welt={welt} halte={halte} anmelden={anmelden} />
          <Mitte welt={welt} halte={halte} anmelden={anmelden} />
          <Strasse
            welt={welt}
            halte={halte}
            anmelden={anmelden}
            jeepRef={jeepRef}
            rauchRef={rauchRef}
            onHalt={onHalt}
          />
          <Strand welt={welt} halte={halte} anmelden={anmelden} />
          <Vordergrund welt={welt} halte={halte} anmelden={anmelden} />
        </>
      )}
    </div>
  )
}
