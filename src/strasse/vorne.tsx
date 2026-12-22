// Vordergrund am Wasser: Kai, Flussufer und die Motive im Wasser vor der Straße (Boote, Fels, Sandbank …).
// Regel: Wasser und Boote gibt es nur hier unten, nie in der Häuserzeile. Gehört ein Wahrzeichen zum Meer,
// liegt sein Wasserteil hier und nur der Landteil steht als Wahrzeichen in der Zeile.
// Koordinaten: x relativ zur Mitte des Halts, y = 0 ist die Wasserkante, nach unten positiv.
import type { ReactNode } from 'react'
import {
  Bangka,
  BANGKA_FARBEN,
  Faehrschiff,
  Frachter,
  Hafenkran,
  Kutter,
  Lampenboot,
  NetzBoje,
  Segelbangka,
} from './boote'
import { licht, mische, P, schatten, tief } from './farben'
import { Block, F, Fels, Grasbuesche, NipaHuette, Palme, Person, weich } from './figuren'
import type { HaltInfo } from './szenen'
import { Mangrove } from './wz-linie3'

const SAND = -22 // Oberkante des vorderen Streifens (wie in Szene.tsx)
const KANTE = -7 // Oberkante der Kaimauer
const WASSER = 8 // Wasserlinie am Kai
const GISCHT = '#d9f1ec'
const tiefesGruen = tief(P.gruen.grund)

function zufall(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

interface Motiv {
  x: number
  y: number
  bild: ReactNode
  /** Leine zum Kai: Stelle am Boot (relativ), an der sie festgemacht ist */
  leinen?: [number, number][]
}

interface Vorne {
  /** So weit senkt sich die Kamera hier, damit unten mehr Wasser zu sehen ist. */
  tiefe: number
  motive: Motiv[]
}

const kutter = (x: number, y: number, bild: ReactNode): Motiv => ({
  x,
  y,
  bild,
  leinen: [
    [-64, -19],
    [72, -31],
  ],
})
const schiff = (x: number, y: number, bild: ReactNode): Motiv => ({
  x,
  y,
  bild,
  leinen: [
    [-140, -29],
    [130, -36],
  ],
})

/** Orte mit eigenem Motiv im Wasser. Alle anderen bekommen Boote nach Art des Ufers (siehe vorneFuer). */
const ORTE: Record<string, Vorne> = {
  Lapuz: { tiefe: 54, motive: [schiff(6, 66, <Frachter />)] },
  'San Carlos': { tiefe: 54, motive: [schiff(6, 66, <Faehrschiff />)] },
  Dumangas: { tiefe: 54, motive: [schiff(6, 66, <Faehrschiff />)] },
  Concepcion: {
    tiefe: 56,
    motive: [
      { x: 74, y: 62, bild: <Kegelinsel /> },
      { x: -92, y: 54, bild: <Bangka farben={BANGKA_FARBEN[2]} plane fischer={false} /> },
    ],
  },
  Carles: {
    tiefe: 50,
    motive: [
      { x: 96, y: 54, bild: <Kalkinseln /> },
      { x: -72, y: 50, bild: <Bangka farben={BANGKA_FARBEN[0]} plane fischer={false} /> },
    ],
  },
  Cadiz: {
    tiefe: 36,
    motive: [
      kutter(-72, 46, <Lampenboot f={P.petrol.grund} streifen={P.rot.grund} />),
      kutter(92, 48, <Kutter f={P.blau.grund} streifen={P.ocker.grund} netz={P.petrol.licht} />),
    ],
  },
  Buenavista: {
    tiefe: 62,
    motive: [
      { x: -8, y: 72, bild: <RocaEncantada /> },
      { x: 190, y: 66, bild: <Bangka farben={BANGKA_FARBEN[1]} /> },
    ],
  },
  Sagay: {
    tiefe: 34,
    motive: [
      { x: 62, y: 46, bild: <Sandbank /> },
      { x: -96, y: 40, bild: <Bangka farben={BANGKA_FARBEN[3]} plane /> },
    ],
  },
  Himamaylan: {
    tiefe: 32,
    motive: [{ x: 0, y: 40, bild: <MangrovenSteg /> }],
  },
  Pilar: {
    tiefe: 30,
    motive: [
      { x: -96, y: 34, bild: <Fischreuse /> },
      { x: 52, y: 34, bild: <Bangka farben={BANGKA_FARBEN[2]} /> },
      { x: 140, y: 40, bild: <NetzBoje /> },
    ],
  },
  Escalante: {
    tiefe: 34,
    motive: [
      { x: -52, y: 42, bild: <Segelbangka /> },
      { x: 118, y: 38, bild: <Bangka farben={BANGKA_FARBEN[3]} fischer={false} /> },
    ],
  },
}

/** Was vor diesem Halt im Wasser liegt. Bangkas nur in Fischer- und Provinzorten, nie in der Großstadt;
 *  an jedem Anleger ein bis zwei Kutter. */
export function vorneFuer(h: HaltInfo): Vorne {
  const eigen = ORTE[h.ort]
  if (eigen) return eigen
  const { ufer, zone, saat } = h.szene
  if (ufer === 'kai') {
    const kuehl = saat % 2 === 0
    const a = (
      <Kutter f={kuehl ? P.blau.grund : P.petrol.grund} streifen={kuehl ? P.ocker.grund : P.rot.grund} />
    )
    const b = (
      <Lampenboot
        f={kuehl ? P.terra.grund : P.blau.grund}
        streifen={kuehl ? P.petrol.grund : P.ocker.grund}
      />
    )
    return {
      tiefe: 36,
      motive: [
        ...(h.grammatik
          ? [kutter(-20, 46, b)]
          : saat % 3 === 0
            ? [kutter(-78, 46, b), kutter(94, 48, a)]
            : [kutter(-72, 46, a), kutter(96, 48, b)]),
        { x: 186, y: 62, bild: <NetzBoje /> },
      ],
    }
  }
  if (ufer === 'strand') {
    if (zone === 'stadt') return { tiefe: 12, motive: [] }
    const farbe = (i: number) => BANGKA_FARBEN[(saat + i) % BANGKA_FARBEN.length]
    const versatz = zufall(saat) * 34
    return {
      tiefe: 20,
      motive: [
        { x: -46 + versatz, y: 34, bild: <Bangka farben={farbe(0)} plane={saat % 3 === 0} /> },
        ...(h.grammatik
          ? []
          : [{ x: 170 + versatz / 3, y: 28, bild: <Bangka farben={farbe(1)} fischer={false} /> }]),
      ],
    }
  }
  if (ufer === 'fluss')
    return {
      tiefe: 20,
      motive: zone === 'stadt' ? [] : [{ x: -40, y: 36, bild: <Bangka farben={BANGKA_FARBEN[saat % 4]} /> }],
    }
  return { tiefe: 0, motive: [] }
}

/** Zeichnet die Motive eines Halts ins Wasser. */
export function Motive({ halt, x0 }: { halt: HaltInfo; x0: number }) {
  return (
    <g>
      {vorneFuer(halt).motive.map((m, i) => (
        <g key={i} transform={`translate(${x0 + m.x} ${m.y})`}>
          {weich(m.bild)}
        </g>
      ))}
    </g>
  )
}

/* ---------------- Motive im Wasser ---------------- */

/** Roca Encantada: Sommerhaus auf einem Felsen draußen im Meer. Etwa 190 breit, 104 hoch. */
function RocaEncantada() {
  const fels = '#a68f73'
  const haus = '#f6f1e4'
  return (
    <g>
      <ellipse cx="0" cy="3" rx="112" ry="9" fill="#0f5c70" opacity="0.32" />
      <g transform="translate(-74 -34)">
        <Palme h={52} neig={-7} />
      </g>
      {/* Haus: Erdgeschoss mit Bögen, Obergeschoss mit umlaufendem Balkon */}
      <g transform="translate(4 -46)">
        <Block x={-44} y={-22} b={88} h={24} t={6} f={schatten(haus)} />
        {[-38, -22, -6, 10, 26].map((x) => (
          <g key={x}>
            <path d={`M${x} 2v-11a6 6 0 0 1 12 0v11z`} fill={F.trim} />
            <path d={`M${x + 1.6} 2v-10.6a4.4 4.4 0 0 1 8.8 0v10.6z`} fill="#2f5558" />
          </g>
        ))}
        <Block x={-36} y={-42} b={72} h={20} t={6} f={haus} />
        {[-30, -14, 2, 18].map((x) => (
          <g key={x}>
            <rect x={x - 1} y="-39" width="12" height="14" fill={F.trim} />
            <rect x={x} y="-38" width="10" height="13" fill={F.glas} />
            <path d={`M${x + 5} -38v13`} stroke={F.trim} strokeWidth="0.9" />
          </g>
        ))}
        <rect x="-48" y="-23" width="98" height="3" fill={licht(haus)} />
        <path
          d={Array.from({ length: 20 }, (_, i) => `M${-46 + i * 5} -23v-6`).join('')}
          stroke={haus}
          strokeWidth="1.3"
        />
        <path d="M-48 -29.6H50" stroke={haus} strokeWidth="1.8" />
        <path d="M-44 -42L-24 -58H24L46 -42z" fill={P.rot.grund} />
        <path d="M24 -58L46 -42H34L16 -58z" fill={P.rot.licht} />
        <path d="M-44 -41.6H46" stroke={P.rot.schatten} strokeWidth="2" />
      </g>
      {/* Fels: Schattenseite links, Sonnenseite rechts, dunkler Saum an der Wasserlinie */}
      <path
        d="M-104 4C-100 -16 -92 -30 -76 -38C-60 -46 -46 -46 -30 -47H46C66 -46 82 -38 90 -24C96 -14 100 -4 104 4z"
        fill={fels}
      />
      <path
        d="M46 -47C66 -46 82 -38 90 -24C96 -14 100 -4 104 4H62C68 -14 62 -34 46 -47z"
        fill={licht(fels)}
      />
      <path
        d="M-104 4C-100 -16 -92 -30 -76 -38C-68 -42 -60 -44 -54 -45C-70 -30 -76 -14 -76 4z"
        fill={schatten(fels)}
      />
      <path
        d="M-40 -34l12 10l-4 12M-6 -38l-6 14l8 10M30 -30l10 8l-2 14M72 -26l8 10"
        stroke={schatten(fels)}
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M-103 0C-60 -7 60 -7 103 0L104 5H-104z" fill={schatten(schatten(fels))} opacity="0.75" />
      {/* Treppe zum Anleger */}
      <path
        d="M52 -46l10 8h-7l10 9h-7l10 9h-7l11 10"
        stroke="#f6f1e4"
        strokeWidth="2.6"
        fill="none"
        strokeLinejoin="round"
      />
      {[-88, -62, -46, 78].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i === 0 ? -26 : i === 3 ? -34 : -40})`}>
          <circle cx="0" cy="-3" r={6 + (i % 2) * 2} fill={P.gruen.grund} />
          <circle cx="4" cy="-5" r={4 + (i % 2)} fill={P.gruen.licht} />
        </g>
      ))}
      <path
        d="M-108 5q7 -4 14 0t14 0t14 0M-40 6q7 -4 14 0t14 0M20 6q7 -4 14 0t14 0t14 0M80 5q7 -4 14 0t14 0"
        stroke={GISCHT}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  )
}

/** Concepcion: steile, grüne Kegelinsel vor der Küste (nach Pan de Azucar), mit kleinem Strand. */
function Kegelinsel() {
  const g = P.gruen.grund
  return (
    <g>
      <ellipse cx="0" cy="3" rx="104" ry="8" fill="#0f5c70" opacity="0.32" />
      <path d="M-92 2C-70 -8 -52 -20 -36 -44C-24 -64 -14 -88 2 -92C16 -88 22 -62 36 -44C52 -24 74 -10 94 2z" fill={g} />
      <path d="M2 -92C16 -88 22 -62 36 -44C52 -24 74 -10 94 2H40C36 -30 20 -62 2 -92z" fill={P.gruen.licht} />
      <path d="M2 -92C-14 -88 -24 -64 -36 -44C-52 -20 -70 -8 -92 2H-54C-34 -20 -14 -52 2 -92z" fill={schatten(g)} />
      <path d="M-6 -70l8 12 -4 14M14 -62l4 14M-20 -40l8 10M34 -30l8 10" stroke={tiefesGruen} strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M-4 -80l6 10 5 -12 -5 -10z" fill="#b8a184" />
      <path d="M-14 3C0 -8 60 -9 100 2C70 7 10 8 -14 3z" fill="#f3d692" />
      <g transform="translate(34 -2)">
        <NipaHuette b={26} />
      </g>
      <g transform="translate(62 -2)">
        <Palme h={34} neig={5} />
      </g>
      <g transform="translate(8 -1)">
        <Palme h={30} neig={-5} />
      </g>
      <path d="M-96 5q7 -4 14 0t14 0t14 0M-30 6q7 -4 14 0t14 0M60 6q7 -4 14 0t14 0" stroke={GISCHT} strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
  )
}

/** Carles: Kalkfelsen der Gigantes-Inseln, unten vom Wasser ausgewaschen, dazwischen ein Streifen Sand. */
function Kalkinseln() {
  const f = '#cdbf9f'
  const fels = (x: number, k: number) => (
    <g transform={`translate(${x} 0) scale(${k})`}>
      <path d="M-34 -10L-30 -34L-14 -52L8 -56L28 -38L36 -12L26 -6L22 3H-22L-26 -6z" fill={f} />
      <path d="M8 -56L28 -38L36 -12L26 -6L22 3H8L16 -24z" fill={licht(f)} />
      <path d="M-34 -10L-30 -34L-14 -52L-16 -26L-22 3L-26 -6z" fill={schatten(f)} />
      <path d="M-34 -10L-26 -6L-22 3H22L26 -6L36 -12L30 -3L24 4H-24L-30 -2z" fill={schatten(schatten(f))} opacity="0.8" />
      <path d="M-4 -46l4 16 -6 10M14 -36l-2 14" stroke={schatten(f)} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      {[-24, -8, 10, 24].map((dx, i) => (
        <g key={dx}>
          <circle cx={dx} cy={[-38, -53, -55, -41][i]} r={[8, 9, 9, 8][i]} fill={P.gruen.grund} />
          <circle cx={dx + 3} cy={[-40, -55, -58, -43][i]} r="5" fill={P.gruen.licht} />
        </g>
      ))}
    </g>
  )
  return (
    <g>
      <ellipse cx="8" cy="4" rx="116" ry="8" fill="#0f5c70" opacity="0.3" />
      <path d="M-84 5C-50 -5 60 -6 110 3C70 9 -50 10 -84 5z" fill="#7fd6cb" opacity="0.7" />
      <path d="M-30 4C-10 -5 40 -6 66 1C40 6 -6 7 -30 4z" fill="#f3d692" />
      {fels(-44, 1.15)}
      {fels(72, 0.86)}
      <g transform="translate(14 0)">
        <Person f={P.rot.licht} hose={P.ocker.licht} />
      </g>
      <path d="M-92 6q7 -4 14 0t14 0t14 0M40 7q7 -4 14 0t14 0t14 0" stroke={GISCHT} strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
  )
}

/** Sagay: Sandbank am Riff mit Hütte, Sonnenschirm und Korallen im flachen Wasser. */
function Sandbank() {
  return (
    <g>
      <path d="M-104 6C-70 -8 80 -10 128 4C90 18 -70 20 -104 6z" fill="#7fd6cb" opacity="0.6" />
      {[
        [-78, 13],
        [-30, 18],
        [40, 19],
        [96, 13],
      ].map(([x, y], i) => (
        <g key={x} opacity="0.75">
          <path
            d={`M${x} ${y}q-6 -2 -5 -6M${x} ${y}q0 -4 1 -8M${x} ${y}q6 -2 6 -6`}
            stroke={i % 2 ? P.rot.licht : P.terra.licht}
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      ))}
      <path d="M-74 2C-46 -10 50 -14 92 0C60 8 -46 10 -74 2z" fill="#f3d692" />
      <path d="M10 -9.6C46 -9.6 74 -6 92 0C78 3.6 58 5.4 36 6C50 0 36 -6 10 -9.6z" fill="#fae6b4" />
      <g transform="translate(-18 -4)">
        <NipaHuette b={46} />
      </g>
      <g transform="translate(46 -4)">
        <path d="M0 0V-24" stroke={P.holz.licht} strokeWidth="1.6" />
        <path d="M-15 -20Q0 -36 15 -20z" fill={P.rot.grund} />
        <path d="M-5 -20Q-3 -29 0 -28Q3 -29 5 -20z" fill="#f6f1e4" />
        <path d="M5 -20Q3 -29 0 -28Q9 -28 15 -20z" fill={P.rot.licht} />
      </g>
      <g transform="translate(62 -2)">
        <Person f={P.blau.licht} hose={P.ocker.licht} />
      </g>
      <path
        d="M-78 5q6 -3 12 0t12 0M20 8q6 -3 12 0t12 0M70 4q6 -3 12 0"
        stroke="#f2faf4"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  )
}

/** Himamaylan: Mangroven im flachen Wasser mit Holzsteg dazwischen. */
function MangrovenSteg() {
  return (
    <g>
      {[-168, -86, 158, 238].map((x, i) => (
        <g key={x}>
          <ellipse cx={x} cy="1" rx="24" ry="4" fill="#0f5c70" opacity="0.35" />
          <Mangrove x={x} h={[66, 72, 74, 68][i]} />
          <path
            d={`M${x - 20} 1.6q5 -2.4 10 0t10 0t10 0t10 0`}
            stroke={GISCHT}
            strokeWidth="1.3"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={-54 + i * 22} y="-9" width="3.4" height={12} fill={F.holzS} />
      ))}
      <rect x="-60" y="-13" width="196" height="4.6" fill={F.holz} />
      <rect x="-60" y="-13" width="196" height="1.4" fill={licht(F.holz)} />
      <path
        d={Array.from({ length: 10 }, (_, i) => `M${-58 + i * 21} -13v-11`).join('')}
        stroke={F.holzS}
        strokeWidth="1.6"
      />
      <path d="M-60 -23.4H133" stroke={F.holz} strokeWidth="1.8" />
      <g transform="translate(-22 -13)">
        <Person f={P.ocker.licht} hose={P.blau.schatten} />
      </g>
      <g transform="translate(104 -13)">
        <Person f={P.rot.licht} hose={F.trim} />
      </g>
    </g>
  )
}

/** Pilar: Fischreuse (Zaun aus Bambusstangen mit Netz) im flachen Wasser. */
function Fischreuse() {
  const bambus = mische(P.ocker.licht, P.creme.grund, 0.25)
  return (
    <g>
      <path d="M-56 -2H46V-20H-56z" fill={P.petrol.licht} opacity="0.35" />
      <path
        d={Array.from({ length: 12 }, (_, i) => `M${-56 + i * 9} -2l9 -18M${-56 + i * 9 + 9} -2l-9 -18`).join(
          '',
        )}
        stroke={P.petrol.schatten}
        strokeWidth="0.6"
        opacity="0.6"
      />
      {Array.from({ length: 13 }, (_, i) => (
        <g key={i}>
          <path
            d={`M${-56 + i * 8.5} 4V${-30 - (i % 3) * 5}`}
            stroke={schatten(bambus)}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d={`M${-55.4 + i * 8.5} 3V${-30 - (i % 3) * 5}`}
            stroke={bambus}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      ))}
      <path d="M-60 -22H50M-60 -8H50" stroke={bambus} strokeWidth="2" />
      <path
        d="M-58 5q5 -2.4 10 0t10 0M-14 5q5 -2.4 10 0t10 0M26 5q5 -2.4 10 0t10 0"
        stroke={GISCHT}
        strokeWidth="1.3"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  )
}

/* ---------------- Ufer ---------------- */

interface Abschnitt {
  von: number
  bis: number
  unten: number
  halt: HaltInfo
  x0: number
}

/** Hafenort: Kai aus Beton mit Pollern, Reifenfendern und Leiter; davor die festgemachten Boote.
 *  Ruhiges Hafenwasser statt Brandung. */
export function Kai({ von, bis, unten, halt, x0 }: Abschnitt) {
  const saat = halt.szene.saat
  const alt = halt.szene.patina > 0
  const b = bis - von
  const { motive } = vorneFuer(halt)
  const reihe = (schritt: number, start: number, rand: number) => {
    const xs: number[] = []
    for (let x = Math.floor(von / schritt) * schritt + start; x < bis - rand; x += schritt)
      if (x > von + rand) xs.push(x)
    return xs
  }
  const fugen = reihe(38, 0, 0)
  const reifen = reihe(64, 20, 6)
  const poller = reihe(75, 30, 8)
  const wellen: { x: number; y: number; l: number }[] = []
  for (let i = Math.floor(von / 23); i * 23 < bis; i++)
    wellen.push({
      x: i * 23 + zufall(i * 1.1) * 12,
      y: WASSER + 6 + zufall(i * 2.3 + saat) * (unten - WASSER - 10),
      l: 6 + zufall(i * 3.7) * 10,
    })
  const naechster = (x: number) =>
    poller.reduce((p, q) => (Math.abs(q - x) < Math.abs(p - x) ? q : p), poller[0] ?? x)
  const kisten = [x0 - 60, x0 + 96].filter((x) => x > von + 10 && x < bis - 30)
  return (
    <g>
      <defs>
        <linearGradient id={`hafen-${saat}-${halt.nummer}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#2a9ba4" />
          <stop offset="1" stopColor="#156f89" />
        </linearGradient>
      </defs>
      <rect
        x={von}
        y={WASSER}
        width={b}
        height={unten - WASSER + 10}
        fill={`url(#hafen-${saat}-${halt.nummer})`}
      />
      <rect x={von} y={WASSER} width={b} height="5" fill="#16606f" opacity="0.45" />
      {wellen.map((w, i) => (
        <path
          key={i}
          d={`M${w.x} ${w.y}h${w.l}`}
          stroke="#7fd0cc"
          strokeWidth={1.2 + w.y / 80}
          strokeLinecap="round"
          opacity={Math.max(0.15, 0.5 - w.y / 300)}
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
      {alt &&
        fugen
          .filter((x) => zufall(x * 0.37 + saat) < 0.35)
          .map((x) => (
            <path
              key={`s${x}`}
              d={`M${x + 8} ${SAND + 4}l3 2l-1 3l3 2`}
              stroke="#b9b3a6"
              strokeWidth="0.7"
              fill="none"
              strokeLinecap="round"
            />
          ))}
      {/* Fender aus alten Reifen, darunter Rostspuren */}
      {reifen.map((x) => (
        <g key={`r${x}`}>
          <path d={`M${x} ${KANTE + 0.4}v3`} stroke="#6f6a60" strokeWidth="0.7" />
          {alt && (
            <path d={`M${x - 1.6} ${KANTE + 8}h3.2l-0.8 6q-0.8 1.2 -1.6 0z`} fill="#6e5a45" opacity="0.35" />
          )}
          <circle cx={x} cy={KANTE + 6} r="4" fill="#2d3533" />
          <circle cx={x} cy={KANTE + 6} r="1.6" fill="#6d7471" />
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
      {/* Hafenkran rechts neben dem Jeepney */}
      {halt.ort === 'Lapuz' && (
        <g transform={`translate(${x0 + 166} ${KANTE - 3})`}>{weich(<Hafenkran />)}</g>
      )}
      <Motive halt={halt} x0={x0} />
      {/* Leinen von Bug und Heck zu den Pollern (über dem Rumpf, sie liegen davor an) */}
      {motive.flatMap((m, i) =>
        (m.leinen ?? []).map(([lx, ly], k) => {
          const bx = x0 + m.x + lx
          const by = m.y + ly
          const px = naechster(bx + (k ? 34 : -34))
          return (
            <path
              key={`l${i}${k}`}
              d={`M${px} ${SAND + 7}Q${(px + bx) / 2} ${(SAND + by) / 2 + 9} ${bx} ${by}`}
              stroke="#d8c79f"
              strokeWidth="1"
              fill="none"
            />
          )
        }),
      )}
    </g>
  )
}

/** Fluss vor der Straße: in der Stadt eine Promenade mit Geländer, sonst eine grüne Böschung. */
export function Flussufer({ von, bis, unten, halt, x0 }: Abschnitt) {
  const stadt = halt.szene.zone === 'stadt'
  const saat = halt.szene.saat
  const b = bis - von
  const kante = 4
  const wellen = []
  for (let i = Math.floor(von / 31); i * 31 < bis; i++)
    wellen.push({
      x: i * 31 + zufall(i * 1.7) * 18,
      y: kante + 9 + zufall(i * 2.9 + saat) * (unten - kante - 14),
      l: 10 + zufall(i * 3.1) * 16,
    })
  const buesche = []
  for (let i = Math.floor(von / 27); i * 27 < bis; i++)
    buesche.push({ x: i * 27 + zufall(i * 2.1) * 16, r: zufall(i * 5.3) })
  const pfosten = []
  for (let x = Math.floor(von / 17) * 17; x < bis; x += 17) pfosten.push(x)
  return (
    <g>
      <defs>
        <linearGradient id={`fluss-${saat}-${halt.nummer}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#4fa89c" />
          <stop offset="1" stopColor="#2a7f84" />
        </linearGradient>
      </defs>
      <rect
        x={von}
        y={kante - 2}
        width={b}
        height={unten - kante + 12}
        fill={`url(#fluss-${saat}-${halt.nummer})`}
      />
      {wellen.map((w, i) => (
        <path
          key={i}
          d={`M${w.x} ${w.y}q${w.l * 0.3} -1.6 ${w.l * 0.6} 0h${w.l * 0.4}`}
          stroke="#a5dccf"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
          opacity="0.55"
        />
      ))}
      {stadt ? (
        <g>
          <rect x={von} y={SAND} width={b} height={kante - SAND} fill="#a9a698" />
          <rect x={von} y={SAND} width={b} height="13" fill="#e3d8c0" />
          <rect x={von} y={SAND + 12} width={b} height="2.4" fill="#f0e8d4" />
          {pfosten.map((x) => (
            <path key={x} d={`M${x} ${SAND + 15}v${kante - SAND - 16}`} stroke="#918e81" strokeWidth="0.8" />
          ))}
          <rect x={von} y={kante - 2.4} width={b} height="2.8" fill="#6d7a72" />
          <path d={pfosten.map((x) => `M${x} ${SAND + 12}v-13`).join('')} stroke={F.trim} strokeWidth="1.5" />
          <path d={`M${von} ${SAND}H${bis}M${von} ${SAND + 6}H${bis}`} stroke={F.trim} strokeWidth="1.5" />
        </g>
      ) : (
        <g>
          <rect x={von} y={SAND} width={b} height={kante - SAND - 3} fill={P.gruen.licht} />
          <path
            d={`M${von} ${SAND + 9}${pfosten.map((x, i) => `L${x + 8} ${SAND + 8 + (i % 2) * 3}`).join('')}V${kante}${[
              ...pfosten,
            ]
              .reverse()
              .map((x, i) => `L${x + 4} ${kante + (i % 2) * 2.4}`)
              .join('')}z`}
            fill={P.gruen.grund}
          />
          {buesche.map((g, i) => (
            <g key={i} transform={`translate(${g.x} ${g.r < 0.5 ? kante + 1 : SAND + 8})`}>
              {g.r < 0.25 ? (
                weich(<Fels b={13} />)
              ) : (
                <Grasbuesche b={12 + g.r * 8} f={P.gruen.licht} s={P.gruen.schatten} />
              )}
            </g>
          ))}
        </g>
      )}
      <Motive halt={halt} x0={x0} />
    </g>
  )
}
