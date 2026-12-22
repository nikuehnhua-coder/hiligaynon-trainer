// Boote und Hafentechnik für den Vordergrund (Wasser gibt es nur dort, nie in der Häuserzeile).
// Koordinaten: Ursprung = Mitte des Rumpfs auf der Wasserlinie, y nach oben negativ. Bug rechts, Licht von
// oben rechts: Bug und rechte Seitenflächen hell, Heck im Schatten.
import type { ReactNode } from 'react'
import { licht, mische, P, schatten, tief } from './farben'
import { Block, F, Person } from './figuren'
import { Container } from './wz-teile'

const WEISS = '#f6f1e4'
const BAMBUS = mische(P.ocker.licht, P.creme.grund, 0.25)
const TAU = '#cdbb94'
const ROST = mische(P.terra.schatten, P.holz.grund, 0.4)
const WASSER_TIEF = '#0f5c70'
const GISCHT = '#d9f1ec'

/** Spiegelung unter dem Rumpf und kleine Wellen an der Wasserlinie (über den Rumpf gezeichnet). */
function Wasserlinie({ von, bis, tiefe = 9 }: { von: number; bis: number; tiefe?: number }) {
  const n = Math.max(3, Math.round((bis - von) / 26))
  const b = (bis - von) / n
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <path
          key={i}
          d={`M${von + i * b + 2} ${2.8 + (i % 2) * 0.8}q${b * 0.22} -2 ${b * 0.44} 0t${b * 0.36} 0`}
          stroke={GISCHT}
          strokeWidth="1.3"
          strokeLinecap="round"
          fill="none"
          opacity="0.85"
        />
      ))}
      {[0.12, 0.42, 0.7].map((t, i) => (
        <path
          key={t}
          d={`M${von + (bis - von) * t} ${tiefe * 0.6 + 2 + i * 2}h${(bis - von) * 0.14}`}
          stroke="#7fd0cc"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.45"
        />
      ))}
    </g>
  )
}

const Spiegelung = ({ von, bis, tiefe = 9 }: { von: number; bis: number; tiefe?: number }) => (
  <path
    d={`M${von} 0H${bis}q-4 ${tiefe} ${-(bis - von) * 0.2} ${tiefe}H${von + (bis - von) * 0.12}q-6 0 ${-(bis - von) * 0.12} ${-tiefe}z`}
    fill={WASSER_TIEF}
    opacity="0.38"
  />
)

/** Boje bzw. Kugelfender. */
const Boje = ({ x, y, r = 3, f = P.terra.licht }: { x: number; y: number; r?: number; f?: string }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={f} />
    <path
      d={`M${x - r * 0.9} ${y + r * 0.2}a${r} ${r} 0 0 0 ${r * 1.8} 0z`}
      fill={schatten(f)}
      opacity="0.9"
    />
    <circle cx={x + r * 0.35} cy={y - r * 0.4} r={r * 0.28} fill={WEISS} />
  </g>
)

/** Schwimmende Markierungsboje mit Fähnchen (Netz darunter). */
export const NetzBoje = ({ f = P.terra.licht }: { f?: string }) => (
  <g>
    <ellipse cx="0" cy="1" rx="8" ry="1.8" fill={WASSER_TIEF} opacity="0.35" />
    <path d="M0 -4V-17" stroke={F.trim} strokeWidth="1.1" />
    <path d="M0 -17l8 2.6l-8 2.8z" fill={P.rot.grund} />
    <path d="M-4.6 0a4.6 4.6 0 0 1 9.2 0z" fill={f} />
    <path d="M-4.4 -1.4h8.8" stroke={WEISS} strokeWidth="1.4" />
    <path d="M-7 1.2q3 -1.4 5 0M3 1.4q3 -1.4 5 0" stroke={GISCHT} strokeWidth="1" fill="none" />
  </g>
)

/** Netzhaufen auf Deck: gewölbt, mit Maschen und Schwimmern an der Leine. */
function Netzhaufen({ x, y, b, h, f }: { x: number; y: number; b: number; h: number; f: string }) {
  const form = `M${x} ${y}C${x + b * 0.06} ${y - h * 0.8} ${x + b * 0.26} ${y - h * 1.1} ${x + b * 0.45} ${y - h * 0.9}C${x + b * 0.62} ${y - h * 1.15} ${x + b * 0.92} ${y - h * 0.7} ${x + b} ${y}z`
  return (
    <g>
      <path d={form} fill={f} />
      <path
        d={`M${x + b * 0.45} ${y - h * 0.9}C${x + b * 0.62} ${y - h * 1.15} ${x + b * 0.92} ${y - h * 0.7} ${x + b} ${y}h${-b * 0.24}q${-b * 0.02} ${-h * 0.6} ${-b * 0.31} ${-h * 0.9}z`}
        fill={licht(f)}
      />
      {[0.14, 0.32, 0.5, 0.68].map((t) => (
        <path
          key={t}
          d={`M${x + b * t} ${y}q${b * 0.07} ${-h * 0.5} ${b * 0.17} ${-h * 0.72}M${x + b * (t + 0.18)} ${y}q${-b * 0.05} ${-h * 0.4} ${-b * 0.15} ${-h * 0.62}`}
          stroke={schatten(f)}
          strokeWidth="0.7"
          fill="none"
        />
      ))}
      {[0.12, 0.3, 0.5, 0.7, 0.88].map((t, i) => (
        <circle
          key={t}
          cx={x + b * t}
          cy={y - h * (0.42 + 0.26 * Math.sin(t * Math.PI)) + (i % 2)}
          r="1.5"
          fill={P.ocker.licht}
        />
      ))}
    </g>
  )
}

/** Alter Reifen als Fender an der Bordwand. */
const Reifen = ({ x, y }: { x: number; y: number }) => (
  <g>
    <path d={`M${x} ${y - 6}v3`} stroke={TAU} strokeWidth="0.8" />
    <circle cx={x} cy={y} r="3.6" fill={F.reifen} />
    <circle cx={x} cy={y} r="1.5" fill="#5e6a68" />
  </g>
)

/** Fensterreihe im Aufbau, mit dunklem Rahmen und schräger Spiegelung. */
const Fenster = ({ x, y, n, b, h, abstand }: Record<'x' | 'y' | 'n' | 'b' | 'h' | 'abstand', number>) => (
  <g>
    {Array.from({ length: n }, (_, i) => (
      <g key={i}>
        <rect x={x + i * abstand - 1} y={y - 1} width={b + 2} height={h + 2} fill={F.trim} />
        <rect x={x + i * abstand} y={y} width={b} height={h} fill={F.glas} />
        <path
          d={`M${x + i * abstand + b * 0.35} ${y + h}l${b * 0.4} ${-h}h${b * 0.25}l${-b * 0.4} ${h}z`}
          fill="#e3f5f1"
        />
      </g>
    ))}
  </g>
)

/** Rumpf eines Kutters mit Schanzkleid, Farbstreifen, Planken, Unterwasserfarbe und Rostspuren. */
function KutterRumpf({ f, streifen, band = WEISS }: { f: string; streifen: string; band?: string }) {
  const deck = 'C58 -25 40 -20 10 -18C-20 -16.5 -45 -17 -68 -20'
  return (
    <g>
      <path d={`M78 -35${deck}L-62 3H50C61 3 70 -9 78 -35z`} fill={f} />
      {/* Bug zur Sonne, Heck im Schatten */}
      <path d="M78 -35C70 -29 62 -25.6 54 -23.4C57 -13 55 -4 48 3H50C61 3 70 -9 78 -35z" fill={licht(f)} />
      <path d="M-68 -20L-62 3H-52L-57 -19.2z" fill={schatten(f)} />
      {/* Schanzkleid */}
      <path d={`M78 -35${deck}l1.6 6C-45 -11.4 -20 -11 10 -12.6C42 -14.6 60 -20 75.4 -27.4z`} fill={band} />
      <path d="M-68 -20l1.6 6l9.6 .7l-.4 -5.9z" fill={schatten(band)} />
      <path
        d="M-65.8 -11.6C-45 -9 -20 -8.6 10 -10.2C42 -12.2 60 -17.4 74 -24"
        stroke={streifen}
        strokeWidth="2.6"
        fill="none"
      />
      <path d={`M78 -35${deck}`} stroke={P.holz.grund} strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* Planken */}
      <path
        d="M-63.6 -6.6C-40 -4.8 10 -4.2 34 -6.4C50 -8 62 -12 69 -16.6"
        stroke={schatten(f)}
        strokeWidth="0.8"
        fill="none"
      />
      {/* Unterwasserschiff */}
      <path d="M-63.4 -2.6L-62 3H50C55.6 3 60.4 0.4 64 -4.6C58 -2.8 50 -2.6 40 -2.6z" fill={P.rot.schatten} />
      {/* Ankerklüse mit Rost, Speigatten mit Laufspuren */}
      <circle cx="62" cy="-15" r="1.7" fill={F.trim} />
      <path d="M61 -13.6h2.2l-0.7 8q-0.6 1 -1 0z" fill={ROST} opacity="0.75" />
      {[-44, -8, 28].map((x, i) => (
        <g key={x}>
          <rect x={x} y={-9.4 - (i === 2 ? 1 : 0)} width="4" height="1.4" rx="0.7" fill={F.trim} />
          <path d={`M${x + 0.6} -7.6h2.4l-0.6 ${4 + i}q-0.6 0.8 -1.1 0z`} fill={ROST} opacity="0.55" />
        </g>
      ))}
    </g>
  )
}

/** Fischkutter mit Kajüte achtern, Mast mit Ladebaum und Netz. Etwa 146 breit und 74 hoch. */
export function Kutter({ f = P.petrol.grund, streifen = P.rot.grund, netz = P.gruen.grund }) {
  const dach = P.terra.grund
  return (
    <g>
      <Spiegelung von={-64} bis={62} tiefe={11} />
      {/* Netz am Ladebaum, dahinter Mast und Stage */}
      <path d="M-4 -18V-74" stroke={P.holz.schatten} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M-3 -18V-74" stroke={P.holz.licht} strokeWidth="1" />
      <path d="M-4 -72L77 -34M-4 -72L-66 -21" stroke={F.trim} strokeWidth="0.8" />
      <path d="M-3 -30L44 -57" stroke={P.holz.grund} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M-4 -70L44 -57" stroke={F.trim} strokeWidth="0.7" />
      <path d="M42 -56C30 -46 16 -40 6 -34L12 -18H44C48 -30 46 -44 42 -56z" fill={netz} opacity="0.5" />
      <path
        d="M42 -56C38 -42 30 -28 22 -18M42 -56C44 -42 40 -28 36 -18M30 -48C24 -38 18 -28 13 -18M14 -36C24 -34 36 -34 46 -38M10 -27C22 -25 36 -25 46 -28"
        stroke={schatten(netz)}
        strokeWidth="0.8"
        fill="none"
      />
      {/* Kajüte mit Steuerstand */}
      <Block x={-56} y={-46} b={42} h={28} t={6} f={WEISS} />
      <rect x="-56" y="-24" width="42" height="3" fill={streifen} />
      <Fenster x={-52} y={-41} n={3} b={7} h={8} abstand={10.4} />
      <rect x="-21" y="-41" width="6" height="20" fill={P.holz.grund} />
      <path d="M-52 -30.6v5M-31 -30.6v4" stroke={ROST} strokeWidth="1" opacity="0.4" />
      <path d="M-60 -46h54l-5 -5h-45z" fill={dach} />
      <path d="M-12 -46h6l-5 -5h-4z" fill={licht(dach)} />
      <path d="M-60 -45.6h54" stroke={schatten(dach)} strokeWidth="1.6" />
      {/* Auf dem Dach: Auspuff, Rettungsring, Antenne */}
      <rect x="-50" y="-60" width="4" height="10" fill={F.trim} />
      <circle cx="-32" cy="-54.6" r="3.4" fill="none" stroke={P.rot.licht} strokeWidth="2.2" />
      <path d="M-32 -58v2M-32 -53.2v2M-35.4 -54.6h2M-30.6 -54.6h2" stroke={WEISS} strokeWidth="1.4" />
      <path d="M-20 -51v-12M-23 -60h6" stroke={F.trim} strokeWidth="0.9" />
      {/* Deck: Netzhaufen, Kisten, Fischer */}
      <g transform="translate(44 -22)">
        <Person f={P.ocker.licht} hose={P.blau.schatten} />
      </g>
      <KutterRumpf f={f} streifen={streifen} />
      <Netzhaufen x={2} y={-17} b={30} h={11} f={netz} />
      <Reifen x={-34} y={-7} />
      <Reifen x={18} y={-7} />
      {[-62, -57.4].map((x, i) => (
        <Boje key={x} x={x} y={-24 - i * 3} r={2.8} f={i ? P.ocker.licht : P.terra.licht} />
      ))}
      <Wasserlinie von={-64} bis={60} />
    </g>
  )
}

/** Fangboot mit Auslegern und Lampenreihe (Nachtfang): Deckshaus in der Mitte, zwei Masten. */
export function Lampenboot({ f = P.blau.grund, streifen = P.ocker.grund }) {
  const lampen = Array.from({ length: 9 }, (_, i) => {
    const t = i / 8
    return { x: -46 + 92 * t, y: -62 + 4 * 7 * t * (1 - t) }
  })
  return (
    <g>
      <Spiegelung von={-64} bis={62} tiefe={11} />
      {/* hinterer Ausleger */}
      <path d="M-58 -10H60" stroke={schatten(BAMBUS)} strokeWidth="2.6" strokeLinecap="round" />
      {/* Masten, Lichterkette */}
      {[-46, 46].map((x) => (
        <g key={x}>
          <path d={`M${x} -18V-66`} stroke={P.holz.schatten} strokeWidth="2.8" strokeLinecap="round" />
          <path d={`M${x + 0.8} -18V-66`} stroke={P.holz.licht} strokeWidth="0.9" />
        </g>
      ))}
      <path
        d="M-46 -62Q0 -48 46 -62M46 -64L77 -34M-46 -64L-67 -21"
        stroke={F.trim}
        strokeWidth="0.8"
        fill="none"
      />
      {lampen.map((l) => (
        <g key={l.x}>
          <path d={`M${l.x - 2} ${l.y + 1}h4l1 2.4h-6z`} fill={F.trim} />
          <circle cx={l.x} cy={l.y + 5} r="2" fill="#fbe7ae" />
        </g>
      ))}
      {/* Deckshaus */}
      <Block x={-26} y={-42} b={48} h={24} t={6} f={P.creme.grund} />
      <rect x="-26" y="-24" width="48" height="3" fill={streifen} />
      <Fenster x={-22} y={-37.6} n={3} b={7} h={7} abstand={10.6} />
      <rect x="12" y="-37" width="7" height="18" fill={P.petrol.schatten} />
      <path d="M-31 -42h62l-5 -4.6h-52z" fill={P.rot.grund} />
      <path d="M24 -42h7l-5 -4.6h-5z" fill={P.rot.licht} />
      <path d="M-31 -41.6h62" stroke={P.rot.schatten} strokeWidth="1.6" />
      <path d="M-22 -29v4M-1 -29.4v5" stroke={ROST} strokeWidth="1" opacity="0.4" />
      <g transform="translate(-37 -18)">
        <Person f={P.rot.licht} hose={F.trim} />
      </g>
      <KutterRumpf f={f} streifen={streifen} />
      <Netzhaufen x={26} y={-19} b={22} h={9} f={P.petrol.licht} />
      {[-60, 58].map((x, i) => (
        <Boje key={x} x={x} y={i ? -30 : -24} r={2.8} f={i ? P.terra.licht : P.ocker.licht} />
      ))}
      {/* Auslegerarme und vorderer Schwimmer aus Bambus */}
      {[-34, 38].map((x) => (
        <path
          key={x}
          d={`M${x} -18C${x - 1} -22 ${x - 4} -6 ${x - 5} 8`}
          stroke={BAMBUS}
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
        />
      ))}
      <Wasserlinie von={-64} bis={60} />
      <Schwimmer von={-66} bis={64} y={9} />
    </g>
  )
}

/** Vorderer Schwimmer eines Auslegerboots: Bambusrohr mit Knoten, Enden leicht hochgebogen. */
function Schwimmer({ von, bis, y }: { von: number; bis: number; y: number }) {
  const n = Math.round((bis - von) / 14)
  const d = `M${von} ${y - 2}Q${von + 6} ${y} ${von + 14} ${y}H${bis - 14}Q${bis - 6} ${y} ${bis} ${y - 2.4}`
  return (
    <g>
      <path
        d={`M${von + 6} ${y + 3}H${bis - 6}`}
        stroke={WASSER_TIEF}
        strokeWidth="2.6"
        opacity="0.35"
        strokeLinecap="round"
      />
      <path d={d} stroke={schatten(BAMBUS)} strokeWidth="3.8" fill="none" strokeLinecap="round" />
      <path
        d={d}
        stroke={BAMBUS}
        strokeWidth="2.6"
        fill="none"
        strokeLinecap="round"
        transform="translate(0 -0.7)"
      />
      {Array.from({ length: n - 1 }, (_, i) => (
        <path
          key={i}
          d={`M${von + (i + 1) * 14} ${y - 2}v3.4`}
          stroke={tief(BAMBUS)}
          strokeWidth="0.8"
          opacity="0.6"
        />
      ))}
      <path
        d={`M${von + 4} ${y + 2.6}q5 -1.8 10 0M${(von + bis) / 2 - 8} ${y + 2.8}q6 -1.8 12 0M${bis - 20} ${y + 2.6}q5 -1.8 10 0`}
        stroke={GISCHT}
        strokeWidth="1.1"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  )
}

export interface BangkaFarben {
  rumpf: string
  streifen: string
  bug: string
}

export const BANGKA_FARBEN: BangkaFarben[] = [
  { rumpf: WEISS, streifen: P.rot.grund, bug: P.blau.grund },
  { rumpf: P.rot.grund, streifen: P.ocker.licht, bug: WEISS },
  { rumpf: P.ocker.licht, streifen: P.petrol.grund, bug: P.rot.grund },
  { rumpf: WEISS, streifen: P.blau.grund, bug: P.terra.licht },
]

/** Philippinische Bangka, leicht von oben gesehen: schmaler Rumpf mit hochgezogenem Bug, geschwungene
 *  Querarme und auf beiden Seiten ein Bambus-Schwimmer. Etwa 132 breit und 45 hoch. */
export function Bangka({
  farben = BANGKA_FARBEN[0],
  fischer = true,
  plane = false,
}: {
  farben?: BangkaFarben
  fischer?: boolean
  /** Sonnendach aus Stoff über der Mitte */
  plane?: boolean
}) {
  const { rumpf, streifen, bug } = farben
  const arme = [-30, 26]
  return (
    <g>
      <Spiegelung von={-50} bis={50} tiefe={7} />
      {/* hinterer Schwimmer: liegt jenseits des Rumpfs, deshalb höher im Bild */}
      <path d="M-42 -23.4H46" stroke={WASSER_TIEF} strokeWidth="2.4" opacity="0.35" strokeLinecap="round" />
      <path
        d="M-52 -28.4Q-46 -26 -38 -26H44Q52 -26 57 -29"
        stroke={schatten(BAMBUS)}
        strokeWidth="3.6"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M-52 -29Q-46 -26.7 -38 -26.7H44Q52 -26.7 57 -29.6"
        stroke={BAMBUS}
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M-30 -23.6q5 -1.8 10 0M12 -23.4q5 -1.8 10 0"
        stroke={GISCHT}
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
      />
      {/* Innenseite des Rumpfs mit Sitzbrettern */}
      <path d="M-58 -13C-40 -17 40 -17 60 -14C44 -8.6 -40 -8.6 -58 -13z" fill={schatten(P.holz.grund)} />
      {[-14, 8].map((x) => (
        <rect key={x} x={x} y="-15" width="4" height="4.6" fill={P.holz.licht} />
      ))}
      {plane && (
        <g>
          {[-14, 18].map((x) => (
            <path key={x} d={`M${x} -12V-34`} stroke={BAMBUS} strokeWidth="1.8" />
          ))}
          <path d="M-22 -32Q2 -40 28 -33L25 -29.6Q2 -36 -19 -29z" fill={streifen} />
          <path d="M14 -36.4Q22 -35 28 -33L25 -29.6Q18 -31.6 11 -32.8z" fill={licht(streifen)} />
        </g>
      )}
      {fischer && (
        <g>
          <g transform={`translate(${plane ? 2 : -4} -2)`}>
            <Person f={P.terra.licht} hose={P.blau.schatten} sitzt />
          </g>
          {/* Paddel */}
          {!plane && (
            <g>
              <path d="M-7 -25L11 -2" stroke={P.holz.licht} strokeWidth="1.6" strokeLinecap="round" />
              <path d="M9.4 -5.4l5.4 6.4l-2.6 2l-4.4 -7z" fill={P.holz.licht} />
            </g>
          )}
        </g>
      )}
      {/* Rumpf: vorn und hinten schlank hochgezogen */}
      <path
        d="M-68 -24C-60 -15 -52 -12.4 -40 -11.2C-14 -8.8 16 -8.8 40 -11.6C54 -13.4 62 -17.6 74 -29C70 -14 58 -1 40 2H-36C-52 0 -62 -9 -68 -24z"
        fill={rumpf}
      />
      <path
        d="M-68 -24C-60 -15 -52 -12.4 -44 -11.6C-46 -6 -44 -1 -38 1.6C-52 -1 -62 -9 -68 -24z"
        fill={schatten(rumpf)}
      />
      {/* bemalter Bug, Bordkante und Streifen */}
      <path d="M74 -29C64 -19.6 56 -14.8 46 -12.4C50 -7 48 -2 42 1.6C59 -1.6 70 -14 74 -29z" fill={bug} />
      <path
        d="M74 -29C68 -23.2 62.6 -19 57 -16C60 -11 58 -6 54 -3.4C64 -9 71 -18 74 -29z"
        fill={licht(bug)}
      />
      <circle cx="54" cy="-9.4" r="2" fill={WEISS} />
      <circle cx="54.5" cy="-9.3" r="0.9" fill={F.trim} />
      <path
        d="M-63 -15C-52 -7.4 -40 -6 -20 -5.2C6 -4.4 28 -5 45.6 -7.6"
        stroke={streifen}
        strokeWidth="2.8"
        fill="none"
      />
      <path
        d="M-56 -7.6C-46 -2.8 -36 -2 -18 -1.6C6 -1 26 -1.4 45.6 -3"
        stroke={bug}
        strokeWidth="1.4"
        fill="none"
      />
      <path
        d="M-68 -24C-60 -15 -52 -12.4 -40 -11.2C-14 -8.8 16 -8.8 40 -11.6C54 -13.4 62 -17.6 74 -29"
        stroke={P.holz.schatten}
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
      <Wasserlinie von={-46} bis={44} tiefe={6} />
      {/* Querarme: vom hinteren Schwimmer über den Rumpf zum vorderen, wie ein flacher Bogen */}
      {arme.map((x) => (
        <g key={x} fill="none" strokeLinecap="round">
          <path
            d={`M${x + 11} -27C${x + 9} -34 ${x + 4} -31 ${x + 1} -20C${x - 2} -8 ${x - 6} 4 ${x - 8} 13`}
            stroke={schatten(BAMBUS)}
            strokeWidth="3.4"
          />
          <path
            d={`M${x + 11} -27C${x + 9} -34 ${x + 4} -31 ${x + 1} -20C${x - 2} -8 ${x - 6} 4 ${x - 8} 13`}
            stroke={licht(BAMBUS)}
            strokeWidth="2"
          />
          <path
            d={`M${x - 3} -9.6l3.6 1M${x + 7.6} -26.4l4.6 -0.4M${x - 10} 11.4l4.4 1`}
            stroke={P.rot.grund}
            strokeWidth="1.6"
          />
        </g>
      ))}
      <Schwimmer von={-58} bis={54} y={14} />
    </g>
  )
}

/** Großes Auslegerboot mit Mast und gerefftem Segel (Escalante). */
export function Segelbangka() {
  return (
    <g>
      <path d="M-20 -14V-54" stroke={P.holz.schatten} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M-20 -52L50 -18M-20 -52L-50 -16" stroke={F.trim} strokeWidth="0.6" />
      <path d="M-20 -46L22 -30" stroke={P.holz.grund} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M-18 -44Q2 -31 22 -28.6L22 -31Q4 -40 -18 -47.6z" fill={WEISS} />
      <path d="M-10 -43l-0.6 3.6M0 -39.4l-0.6 4.4M10 -35.4l-0.6 4" stroke={P.rot.grund} strokeWidth="1.4" />
      <Bangka farben={BANGKA_FARBEN[1]} />
    </g>
  )
}

/** Frachter mit Containern, Aufbau achtern und Kranmast. Etwa 300 breit; Bug rechts. */
export function Frachter() {
  const f = P.rot.grund
  const stapel = [P.petrol.grund, P.ocker.grund, P.blau.grund, P.terra.grund, P.gruen.grund]
  return (
    <g>
      <Spiegelung von={-146} bis={128} tiefe={14} />
      {/* Container auf Deck */}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <Container x={-82 + i * 37} y={-46} b={34} f={stapel[i]} />
          {i !== 3 && <Container x={-82 + i * 37} y={-62.6} b={34} f={stapel[(i + 2) % 5]} />}
        </g>
      ))}
      {/* Aufbau */}
      <Block x={-140} y={-66} b={48} h={38} t={6} f={WEISS} />
      <Fenster x={-135} y={-58} n={4} b={6} h={6} abstand={10.6} />
      <Fenster x={-135} y={-45} n={4} b={6} h={6} abstand={10.6} />
      <path d="M-140 -49.6h48" stroke={P.creme.schatten} strokeWidth="1.4" />
      <Block x={-136} y={-84} b={36} h={18} t={5} f={WEISS} />
      <rect x="-133" y="-80" width="31" height="7" fill={F.trim} />
      <path d="M-131 -78.6h27v4.4h-27z" fill={F.glas} />
      <path d="M-124 -74l4 -4.6h4l-4 4.6zM-110 -74l4 -4.6h2.6l-4 4.6z" fill="#e3f5f1" />
      <rect x="-142" y="-68" width="54" height="2.6" fill={F.trim} />
      {/* Schornstein, Radarmast */}
      <Block x={-134} y={-100} b={13} h={16} t={3} f={P.blau.grund} />
      <rect x="-134" y="-95" width="13" height="4" fill={WEISS} />
      <rect x="-135" y="-101" width="15" height="3" fill={F.trim} />
      <path d="M-108 -84v-18M-113 -97h10M-111 -92h6" stroke={F.trim} strokeWidth="1.4" />
      <path d="M-128 -64v8M-108 -40v7" stroke={ROST} strokeWidth="1.4" opacity="0.4" />
      {/* Rumpf */}
      <path
        d="M-150 -30H104C120 -32 134 -38 150 -46C146 -26 138 -8 124 4H-138C-146 -4 -150 -16 -150 -30z"
        fill={f}
      />
      <path
        d="M104 -30C120 -32 134 -38 150 -46C146 -26 138 -8 124 4H112C120 -8 116 -22 104 -30z"
        fill={licht(f)}
      />
      <path d="M-150 -30C-150 -16 -146 -4 -138 4H-122C-131 -4 -134 -16 -134 -30z" fill={schatten(f)} />
      <path d="M-150 -30H104C120 -32 134 -38 150 -46" stroke={WEISS} strokeWidth="3.4" fill="none" />
      <path
        d="M-149 -22H108C124 -24 136 -29 146 -34"
        stroke={WEISS}
        strokeWidth="1.4"
        fill="none"
        opacity="0.75"
      />
      <path d="M-145.4 -6H132.6C130 -2 127 1.4 124 4H-138C-141.4 .8 -144 -2.6 -145.4 -6z" fill={F.trim} />
      {/* Plattenstöße, Rost, Tiefgangsmarken, Anker */}
      <path d="M-90 -28V-7M-40 -28V-7M10 -28V-7M60 -28V-7" stroke={schatten(f)} strokeWidth="0.9" />
      {[-104, -58, -12, 38, 80].map((x, i) => (
        <path key={x} d={`M${x} -20h3l-0.8 ${8 + (i % 3) * 3}q-0.7 1 -1.4 0z`} fill={ROST} opacity="0.6" />
      ))}
      <circle cx="124" cy="-24" r="2.6" fill={F.trim} />
      <path
        d="M124 -22v8M120 -16q4 4 8 0"
        stroke={F.trim}
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M96 -10h3M96 -13h3M96 -16h3" stroke={WEISS} strokeWidth="0.9" />
      {/* Reling am Bug */}
      <path
        d="M108 -36.6C122 -39 136 -45 149 -52M112 -32v-5M124 -34v-6M136 -39v-7"
        stroke={WEISS}
        strokeWidth="1.1"
        fill="none"
      />
      <Wasserlinie von={-140} bis={124} tiefe={11} />
    </g>
  )
}

/** Fähre mit zwei Passagierdecks, Schornstein und Rettungsbooten. Etwa 300 breit; Bug rechts. */
export function Faehrschiff() {
  const f = P.blau.grund
  return (
    <g>
      <Spiegelung von={-146} bis={128} tiefe={14} />
      {/* Decks */}
      <Block x={-128} y={-48} b={218} h={20} t={7} f={WEISS} />
      <Fenster x={-122} y={-43} n={17} b={7} h={7} abstand={12.4} />
      <Block x={-112} y={-65} b={176} h={17} t={6} f={WEISS} />
      <rect x="-116" y="-67" width="186" height="2.6" fill={P.creme.schatten} />
      <rect x="-108" y="-61" width="120" height="9" fill={mische(F.trim, P.blau.grund, 0.35)} />
      {Array.from({ length: 11 }, (_, i) => (
        <rect key={i} x={-108 + i * 11.7} y="-65" width="2.4" height="17" fill={WEISS} />
      ))}
      <path d="M-108 -53.4h120" stroke={WEISS} strokeWidth="1.4" />
      {/* Brücke */}
      <Block x={22} y={-81} b={36} h={16} t={5} f={WEISS} />
      <rect x="25" y="-77" width="31" height="7" fill={F.trim} />
      <rect x="26.4" y="-75.8" width="28.4" height="4.6" fill={F.glas} />
      <path d="M34 -71l4 -4.8h4l-4 4.8zM48 -71l4 -4.8h2.8l-4 4.8z" fill="#e3f5f1" />
      <path d="M40 -81v-15M35 -92h10M37 -88h6" stroke={F.trim} strokeWidth="1.4" />
      <Fenster x={22} y={-60} n={3} b={7} h={7} abstand={12.4} />
      {/* Schornstein */}
      <path d="M-76 -65l3 -24h20l3 24z" fill={P.rot.grund} />
      <path d="M-58 -65l1.6 -24h3.4l3 24z" fill={P.rot.licht} />
      <path d="M-74 -80h22.6l0.8 6h-24.2z" fill={WEISS} />
      <rect x="-75" y="-91" width="24" height="3.4" fill={F.trim} />
      {/* Rettungsboote */}
      {[-40, -14].map((x) => (
        <g key={x}>
          <path d={`M${x} -73h20l-3 6h-14z`} fill={P.terra.licht} />
          <path d={`M${x - 1} -73.6h22`} stroke={WEISS} strokeWidth="1.8" />
          <path d={`M${x + 2} -65v-14h3M${x + 18} -65v-14h-3`} stroke={F.trim} strokeWidth="1" fill="none" />
        </g>
      ))}
      {/* Rumpf */}
      <path
        d="M-150 -28H98C116 -30 132 -36 150 -44C146 -26 138 -8 124 4H-138C-146 -4 -150 -14 -150 -28z"
        fill={WEISS}
      />
      <path
        d="M-149.4 -20H112C126 -22 138 -27 147 -32C142 -18 134 -4 124 4H-138C-145 -3 -148.6 -11 -149.4 -20z"
        fill={f}
      />
      <path
        d="M112 -20C126 -22 138 -27 147 -32C142 -18 134 -4 124 4H114C121 -4 120 -13 112 -20z"
        fill={licht(f)}
      />
      <path d="M-149.4 -20C-148.6 -11 -145 -3 -138 4H-124C-131 -3 -134 -11 -134 -20z" fill={schatten(f)} />
      <path
        d="M-149.8 -23.4H106C122 -25.4 136 -31 148.4 -37"
        stroke={P.ocker.grund}
        strokeWidth="2.4"
        fill="none"
      />
      <path d="M-142.6 -1.4H128.6L124 4H-138z" fill={P.rot.schatten} />
      {/* Heckrampe, Bullaugen, Rost */}
      <path d="M-128 -20v16M-108 -20v16M-128 -12h20" stroke={schatten(f)} strokeWidth="1.2" />
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={-84 + i * 20} cy="-13" r="2" fill={F.glas} stroke={F.trim} strokeWidth="1" />
      ))}
      {[-94, -26, 34, 88].map((x, i) => (
        <path key={x} d={`M${x} -9h2.6l-0.7 ${5 + (i % 2) * 2}q-0.6 0.8 -1.2 0z`} fill={ROST} opacity="0.6" />
      ))}
      <circle cx="126" cy="-18" r="2.4" fill={F.trim} />
      <Wasserlinie von={-140} bis={124} tiefe={11} />
    </g>
  )
}

/** Hafenkran auf dem Kai: Portal, Kanzel und Gittermast. Fuß bei y = 0, etwa 150 hoch. */
export function Hafenkran() {
  const f = P.ocker.grund
  const steg: ReactNode[] = []
  // Gittermast von (4, −62) nach (−34, −150)
  const punkt = (t: number, s: number) => [4 - 38 * t + s * (3.6 - 2.4 * t), -62 - 88 * t + s * 1.6 * (1 - t)]
  for (let i = 0; i < 10; i++) {
    const a = punkt(i / 10, i % 2 ? 1 : -1)
    const b = punkt((i + 1) / 10, i % 2 ? -1 : 1)
    steg.push(<path key={i} d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`} stroke={schatten(f)} strokeWidth="1.2" />)
  }
  const linie = (s: number) => {
    const a = punkt(0, s)
    const b = punkt(1, s)
    return `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`
  }
  return (
    <g>
      {/* Portal */}
      <path d="M-18 0L-13 -34M20 0L15 -34" stroke={schatten(f)} strokeWidth="5" />
      <path d="M-16.6 0L-11.6 -34M21.4 0L16.4 -34" stroke={f} strokeWidth="2.8" />
      <path d="M-16 -10L16 -30M18 -10L-13 -30" stroke={schatten(f)} strokeWidth="1.4" />
      <rect x="-23" y="-3.6" width="11" height="4" rx="1" fill={F.trim} />
      <rect x="15" y="-3.6" width="11" height="4" rx="1" fill={F.trim} />
      <rect x="-19" y="-39" width="40" height="6" fill={f} />
      <rect x="-19" y="-39" width="40" height="1.8" fill={licht(f)} />
      {/* Drehkranz, Maschinenhaus, Kanzel */}
      <rect x="-9" y="-43" width="20" height="5" fill={F.trim} />
      <Block x={-6} y={-64} b={28} h={21} t={5} f={f} />
      <path d="M2 -58h14M2 -54h14M2 -50h14" stroke={schatten(f)} strokeWidth="1.2" />
      <rect x="-14" y="-62" width="11" height="15" fill={P.creme.grund} />
      <rect x="-12.6" y="-60" width="8.2" height="8" fill={F.glas} />
      {/* Gittermast mit Seilen und Haken */}
      {steg}
      <path d={linie(-1)} stroke={f} strokeWidth="2.6" />
      <path d={linie(1)} stroke={licht(f)} strokeWidth="2" />
      <path d="M18 -64L20 -84L-34 -150M20 -84L6 -64" stroke={F.trim} strokeWidth="1" fill="none" />
      <circle cx="-34" cy="-150" r="2.8" fill={F.trim} />
      <path d="M-34 -150V-96" stroke={F.trim} strokeWidth="1" />
      <path d="M-34 -96L-44 -84M-34 -96L-24 -84" stroke={F.trim} strokeWidth="0.9" />
      <Container x={-47} y={-84} b={26} f={P.blau.licht} />
    </g>
  )
}
