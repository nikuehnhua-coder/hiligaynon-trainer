// Figuren der Straßen-Szene in Seitenansicht. Stil wie die Symbole im Lernpfad (src/Landschaft.tsx):
// flache Flächen, weiche Ecken, mintfarbene Fenster, dunkle Zierleisten, gelb-weinrote Streifen.
// Koordinaten: Ursprung = Mitte des Fußpunkts, y nach oben negativ, 1 Einheit ≈ 1 px auf dem iPhone.
import { licht, N, P, schatten, tief } from './farben'
import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react'

// Grundfarben der Figuren, aus der festen Palette (farben.ts)
const WAND = '#faf1dc'
export const F = {
  wand: WAND,
  wandS: schatten(WAND),
  stein: P.creme.grund,
  steinS: P.creme.schatten,
  ziegel: P.terra.licht,
  ziegelS: P.terra.grund,
  ziegelD: P.terra.schatten,
  dach: P.rot.grund,
  dachS: P.rot.schatten,
  teal: P.petrol.grund,
  tealS: P.petrol.schatten,
  trim: N.dunkel,
  glas: N.glas,
  gelb: P.ocker.grund,
  gelbS: P.ocker.schatten,
  blau: P.blau.grund,
  blauS: P.blau.schatten,
  terra: P.terra.grund,
  terraS: P.terra.schatten,
  rose: P.rot.licht,
  gras: P.gruen.licht,
  grasS: P.gruen.grund,
  blatt: P.gruen.grund,
  blattS: P.gruen.schatten,
  blattH: P.gruen.licht,
  blattD: tief(P.gruen.grund),
  holz: P.holz.grund,
  holzS: P.holz.schatten,
  chrom: '#d8dedb',
  chromS: '#a9b4b0',
  chromL: '#f7faf8',
  reifen: '#26302f',
  sand: P.creme.grund,
  sandS: P.creme.schatten,
}

const FORMEN = new Set(['path', 'rect', 'circle', 'ellipse', 'polygon'])

/** Rundet alle Ecken etwas ab wie im Lernpfad: gefüllte Formen bekommen eine feine Kontur in ihrer
 *  eigenen Farbe mit runden Ecken. Eigene Bausteine werden dafür direkt ausgewertet. */
export function weich(knoten: ReactNode): ReactNode {
  return Children.map(knoten, (k) => {
    if (!isValidElement(k)) return k
    const el = k as ReactElement<Record<string, unknown>>
    if (typeof el.type === 'function') return weich((el.type as (p: unknown) => ReactNode)(el.props))
    const p = el.props
    const neu: Record<string, unknown> = {}
    if (
      typeof el.type === 'string' &&
      FORMEN.has(el.type) &&
      typeof p.fill === 'string' &&
      p.fill !== 'none' &&
      !p.fill.startsWith('url') &&
      p.stroke === undefined &&
      p.opacity === undefined
    ) {
      neu.stroke = p.fill
      neu.strokeWidth = 1
      neu.strokeLinejoin = 'round'
    }
    if (p.children !== undefined && el.type !== 'clipPath' && el.type !== 'text' && el.type !== 'tspan')
      neu.children = weich(p.children as ReactNode)
    return Object.keys(neu).length ? cloneElement(el, neu) : el
  })
}

/* ---------------- Bausteine ---------------- */

/** Fläche mit schmaler, schattiger Seitenfläche rechts (wie die Symbole im Lernpfad). */
/** Quader in 2.5D: Vorderseite im Grundton, rechte Seitenfläche zur Sonne hin heller,
 *  links eine schmale Schattenkante, damit sich Nachbarn klar trennen. */
export function Block({
  x,
  y,
  b,
  h,
  t = 6,
  f,
}: {
  x: number
  y: number
  b: number
  h: number
  t?: number
  f: string
}) {
  return (
    <g>
      {t > 0 && <path d={`M${x + b} ${y}l${t} ${-t * 0.5}v${h}l${-t} ${t * 0.5}z`} fill={licht(f)} />}
      <rect x={x} y={y} width={b} height={h} fill={f} />
      <rect x={x} y={y} width={Math.min(2.2, b * 0.06)} height={h} fill={schatten(f)} />
    </g>
  )
}

export const Streifen = ({ x, y, b, d = 1 }: { x: number; y: number; b: number; d?: number }) => (
  <g>
    <rect x={x} y={y} width={b} height={2 * d} fill={F.gelb} />
    <rect x={x} y={y + 2.6 * d} width={b} height={1.1 * d} fill={F.dach} />
  </g>
)

export const Bogen = ({
  x,
  y,
  b,
  h,
  f = F.glas,
}: {
  x: number
  y: number
  b: number
  h: number
  f?: string
}) => <path d={`M${x} ${y + h}v${-(h - b / 2)}a${b / 2} ${b / 2} 0 0 1 ${b} 0v${h - b / 2}z`} fill={f} />

export const Kreuz = ({ x, y, g = 1 }: { x: number; y: number; g?: number }) => (
  <path
    d={`M${x} ${y}v${-12 * g}M${x - 4 * g} ${y - 8 * g}h${8 * g}`}
    stroke={F.trim}
    strokeWidth={1.8 * g}
    strokeLinecap="round"
  />
)

/** Schlagschatten am Boden. */
export const Schatten = ({
  b,
  x = 0,
  y = 0,
  d = 0.12,
}: {
  b: number
  x?: number
  y?: number
  d?: number
}) => <ellipse cx={x} cy={y} rx={b / 2} ry={Math.max(2, b * 0.05)} fill="#0b3d40" opacity={d} />

/* ---------------- Pflanzen ---------------- */

function Wedel({ seite, w, l, f, s }: { seite: number; w: number; l: number; f: string; s: string }) {
  return (
    <g transform={`scale(${seite} 1) rotate(${-w})`}>
      <path
        d={`M0 0C${l * 0.3} ${-l * 0.3} ${l * 0.72} ${-l * 0.26} ${l} ${l * 0.14}C${l * 0.68} ${-l * 0.02} ${l * 0.32} ${l * 0.06} 0 ${l * 0.13}Z`}
        fill={f}
      />
      <path
        d={`M0 ${l * 0.07}C${l * 0.3} ${-l * 0.14} ${l * 0.7} ${-l * 0.1} ${l} ${l * 0.14}`}
        stroke={s}
        strokeWidth={l * 0.04}
        fill="none"
        strokeLinecap="round"
      />
      {[0.32, 0.5, 0.68, 0.84].map((k) => (
        <path
          key={k}
          d={`M${l * k} ${-l * 0.1 + l * 0.12 * k * k}l${l * 0.05} ${l * 0.12}`}
          stroke={s}
          strokeWidth={l * 0.035}
          strokeLinecap="round"
        />
      ))}
    </g>
  )
}

/** Kokospalme; `neig` biegt den Stamm. */
export function Palme({ h = 120, neig = 10 }: { h?: number; neig?: number }) {
  const k = h / 30 // Maßstab gegenüber der kleinen Palme im Lernpfad
  const kx = neig * 0.7
  const punkt = (u: number) => ({
    x: 2 * (1 - u) * u * neig + u * u * kx,
    y: 2 * (1 - u) * u * (-h / 2) + u * u * -h,
  })
  const d = 2.2 * k * 0.55
  return (
    <g>
      <Schatten b={h * 0.34} d={0.1} />
      <path
        d={`M${-d} 0Q${neig - d * 0.2} ${-h / 2} ${kx - d * 0.55} ${-h}h${d * 1.1}Q${neig + d * 1.3} ${-h / 2} ${d} 0z`}
        fill={F.holz}
      />
      <path
        d={`M${d * 0.2} 0Q${neig + d * 0.7} ${-h / 2} ${kx + 0.1 * d} ${-h}h${d * 0.45}Q${neig + d * 1.3} ${-h / 2} ${d} 0z`}
        fill={F.holzS}
      />
      {[0.1, 0.22, 0.34, 0.46, 0.58, 0.7, 0.82].map((u) => {
        const q = punkt(u)
        return (
          <path
            key={u}
            d={`M${q.x - d * 0.85} ${q.y}q${d * 0.9} ${d * 0.5} ${d * 1.8} 0`}
            stroke="#5c3b28"
            strokeWidth={0.28 * k}
            fill="none"
            strokeLinecap="round"
          />
        )
      })}
      <g transform={`translate(${kx} ${-h}) scale(${k * 0.85})`}>
        <Wedel seite={1} w={40} l={13} f={F.blattS} s={F.blattD} />
        <Wedel seite={-1} w={40} l={13} f={F.blattS} s={F.blattD} />
        <Wedel seite={1} w={78} l={11} f={F.blattS} s={F.blattD} />
        <Wedel seite={1} w={8} l={17} f={F.blatt} s={F.blattS} />
        <Wedel seite={-1} w={8} l={17} f={F.blatt} s={F.blattS} />
        <circle cx="-1.8" cy="2.2" r="1.9" fill={F.holzS} />
        <circle cx="1.6" cy="2.6" r="1.9" fill={F.holz} />
        <circle cx="0" cy="3.8" r="1.7" fill={F.holzS} />
        <Wedel seite={1} w={-28} l={14} f={F.blattH} s={F.blatt} />
        <Wedel seite={-1} w={-28} l={14} f={F.blattH} s={F.blatt} />
        <Wedel seite={-1} w={70} l={11} f={F.blatt} s={F.blattS} />
      </g>
    </g>
  )
}

/** Mangobaum mit runder Krone und ein paar Früchten. */
export function Mangobaum({ h = 90 }: { h?: number }) {
  const k = h / 44
  return (
    <g transform={`scale(${-k} ${k}) translate(-32 -44)`}>
      <ellipse cx="32" cy="44" rx="15" ry="1.6" fill="#0b3d40" opacity="0.1" />
      <path d="M30 44C30.6 38 30.6 33 29.6 28H34.4C33.4 33 33.4 38 34 44Z" fill={F.holz} />
      <path d="M32.4 44C32.8 38 32.8 33 32.4 28H34.4C33.4 33 33.4 38 34 44Z" fill={F.holzS} />
      <path d="M31 32l-6-5.4M33 30.6l6-5" stroke={F.holz} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="20.5" cy="22" r="9.5" fill={F.blattS} />
      <circle cx="43.5" cy="22" r="9.5" fill={F.blattD} />
      <circle cx="36" cy="25.6" r="8.6" fill={F.blattD} />
      <circle cx="31" cy="14.6" r="11" fill={F.blatt} />
      <circle cx="24" cy="25" r="7.6" fill={F.blatt} />
      <circle cx="27" cy="10.6" r="5.4" fill={F.blattH} />
      <circle cx="18.6" cy="18.6" r="4" fill={F.blattH} />
      {[
        [22, 13],
        [35, 9],
        [40, 17],
        [27, 20],
        [16, 24],
        [33, 21],
        [45, 25],
      ].map(([x, y]) => (
        <path
          key={`${x}-${y}`}
          d={`M${x} ${y}q1.4-1.4 2.8 0`}
          stroke={F.blattD}
          strokeWidth="0.7"
          fill="none"
          strokeLinecap="round"
        />
      ))}
      {[
        [22, 27],
        [39, 18],
        [45, 27.4],
        [29, 23],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <ellipse cx={x} cy={y} rx="2.1" ry="2.9" fill={F.gelb} />
          <path d={`M${x + 0.6} ${y - 2.6}a2.1 2.9 0 0 1 0 5.6a1.2 2.9 0 0 0 0-5.6z`} fill={F.gelbS} />
        </g>
      ))}
    </g>
  )
}

/** Niedriger Busch in zwei Grüntönen. */
export function Busch({ b = 40, bluete = false }: { b?: number; bluete?: boolean }) {
  const h = b * 0.45
  return (
    <g>
      <path
        d={`M${-b / 2} 0C${-b / 2} ${-h * 0.9} ${-b * 0.2} ${-h * 1.1} 0 ${-h}C${b * 0.25} ${-h * 1.15} ${b / 2} ${-h * 0.8} ${b / 2} 0Z`}
        fill={F.blattS}
      />
      <path
        d={`M${-b * 0.42} 0C${-b * 0.42} ${-h * 0.7} ${-b * 0.18} ${-h * 0.95} ${b * 0.02} ${-h * 0.85}C${b * 0.2} ${-h * 0.95} ${b * 0.32} ${-h * 0.6} ${b * 0.3} 0Z`}
        fill={F.blatt}
      />
      <path
        d={`M${b * 0.3} ${-h * 0.45}C${b * 0.25} ${-h * 0.75} ${b * 0.1} ${-h * 0.85} ${-b * 0.02} ${-h * 0.8}`}
        stroke={F.blattH}
        strokeWidth={b * 0.05}
        fill="none"
        strokeLinecap="round"
      />
      {bluete &&
        [
          [-0.3, -0.5],
          [-0.05, -0.75],
          [0.22, -0.55],
          [0.36, -0.25],
          [-0.38, -0.15],
          [0.05, -0.35],
        ].map(([u, v], i) => (
          <circle key={i} cx={u * b} cy={v * h} r={b * 0.045} fill={i % 3 ? F.rose : F.dach} />
        ))}
    </g>
  )
}

/* ---------------- Häuser ---------------- */

/** Sari-sari-Laden: kleiner Laden mit Vordach und bunten Waren im Fenster. */
export function SariSari({ b = 62 }: { b?: number }) {
  const h = b * 0.6
  const x = -b / 2
  return (
    <g>
      <Schatten b={b * 1.15} d={0.08} />
      <Block x={x} y={-h} b={b} h={h} t={7} f={F.wand} />
      {/* flaches Dach */}
      <rect x={x - 3} y={-h - 5} width={b + 10} height="5" fill={F.terraS} />
      {/* Vordach */}
      <path
        d={`M${x - 4} ${-h * 0.62}L${x + 2} ${-h + 2}H${x + b - 2}L${x + b + 4} ${-h * 0.62}z`}
        fill={F.teal}
      />
      {Array.from({ length: 6 }, (_, i) => (
        <path
          key={i}
          d={`M${x - 4 + ((b + 8) / 6) * i} ${-h * 0.62}h${(b + 8) / 12}l1.2 ${-h * 0.36 + 2}h${-(b + 8) / 12}z`}
          fill={F.wand}
          opacity="0.9"
        />
      ))}
      <Streifen x={x - 4} y={-h * 0.62} b={b + 8} d={0.9} />
      {/* Fenster mit Gitter und Waren */}
      <rect x={x + 6} y={-h * 0.5} width={b * 0.58} height={h * 0.3} fill={F.trim} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect
          key={i}
          x={x + 8 + i * ((b * 0.58 - 4) / 6)}
          y={-h * 0.44}
          width={(b * 0.58 - 4) / 6 - 1.5}
          height={h * 0.12}
          fill={[F.dach, F.gelb, F.wand, F.terra, F.blau, F.rose][i]}
        />
      ))}
      <path
        d={`M${x + 6} ${-h * 0.5}v${h * 0.3}M${x + 6 + b * 0.19} ${-h * 0.5}v${h * 0.3}M${x + 6 + b * 0.39} ${-h * 0.5}v${h * 0.3}M${x + 6 + b * 0.58} ${-h * 0.5}v${h * 0.3}`}
        stroke={F.chromS}
        strokeWidth="0.9"
      />
      <rect x={x + 4} y={-h * 0.2} width={b * 0.62} height="2.4" fill={F.holz} />
      {/* Tür */}
      <rect x={x + b * 0.74} y={-h * 0.52} width={b * 0.17} height={h * 0.52} fill={F.holzS} />
    </g>
  )
}

/** Nipa-Hütte auf Stelzen. */
/** `alt`: verwittertes Dach mit einem Flicken aus frischem Nipa und dunklem Rand unten. */
export function NipaHuette({ b = 56, alt = false }: { b?: number; alt?: boolean }) {
  const x = -b / 2
  const stelze = b * 0.3
  const h = b * 0.38
  const fl = -stelze
  const y = fl - h
  const r = h * 1.1
  const wand = '#dcbf86'
  return (
    <g>
      <Schatten b={b * 1.2} d={0.08} />
      {[x + 2, x + b / 2 - 1.5, x + b - 5].map((sx) => (
        <rect key={sx} x={sx} y={fl} width="3" height={stelze} rx="1" fill={F.holz} />
      ))}
      <rect x={x - 2} y={fl - 3} width={b + 4} height="3.4" fill={F.holz} />
      <Block x={x} y={y} b={b} h={h - 3} t={6} f={wand} />
      {Array.from({ length: Math.floor(b / 4.5) }, (_, i) => (
        <path key={i} d={`M${x + 3 + i * 4.5} ${y + 1}v${h - 5}`} stroke="#c9a96f" strokeWidth="0.8" />
      ))}
      <rect x={x + b * 0.12} y={y + 4} width={b * 0.22} height={h - 8} rx="0.6" fill={F.holzS} />
      <rect x={x + b * 0.56} y={y + 4} width={b * 0.28} height={h * 0.42} rx="0.6" fill={F.holzS} />
      {/* Nipa-Dach */}
      <path d={`M${x - 6} ${y + 2}L${x + b / 2} ${y - r}L${x + b + 6} ${y + 2}z`} fill="#c9a160" />
      <path d={`M${x + b / 2} ${y - r}L${x + b + 6} ${y + 2}h${-b * 0.22}z`} fill="#a8843f" />
      {alt && (
        <g>
          {/* ausgeblichener, dunkler gewordener Rand und ein frischer Flicken */}
          <path
            d={`M${x - 6} ${y + 2}L${x - 3} ${y - 2}H${x + b + 3}L${x + b + 6} ${y + 2}z`}
            fill="#8f7240"
            opacity="0.45"
          />
          <path
            d={`M${x + b * 0.18} ${y - r * 0.18}L${x + b * 0.3} ${y - r * 0.52}L${x + b * 0.44} ${y - r * 0.46}L${x + b * 0.36} ${y - r * 0.12}z`}
            fill="#dcbf86"
          />
          <path
            d={`M${x + b * 0.2} ${y - r * 0.26}l${b * 0.17} ${-r * 0.02}M${x + b * 0.25} ${y - r * 0.38}l${b * 0.15} ${-r * 0.02}`}
            stroke="#c9a96f"
            strokeWidth="0.8"
          />
        </g>
      )}
      {[0.3, 0.55, 0.78].map((k) => {
        const halb = (b / 2 + 6) * (1 - k)
        return (
          <path
            key={k}
            d={`M${x + b / 2 - halb + 1} ${y + 2 - (r + 2) * k}h${2 * halb - 2}`}
            stroke="#b08a4c"
            strokeWidth="1"
            strokeDasharray="2.4 1.8"
          />
        )
      })}
      {/* Leiter */}
      <path
        d={`M${x + b * 0.2} ${fl}l-5 ${stelze}M${x + b * 0.2 + 5} ${fl}l-5 ${stelze}`}
        stroke={F.holz}
        strokeWidth="1.4"
      />
      {[0.33, 0.66].map((k) => (
        <path key={k} d={`M${x + b * 0.2 - 5 * k} ${fl + stelze * k}h5`} stroke={F.holz} strokeWidth="1.2" />
      ))}
    </g>
  )
}

/* ---------------- Tiere und Fahrzeuge ---------------- */

/** Wasserbüffel (Carabao) mit Reiher, Blick nach rechts. */
export function Carabao({ b = 60 }: { b?: number }) {
  const k = b / 44
  return (
    <g transform={`scale(${k}) translate(-33 -43.4)`}>
      <ellipse cx="32" cy="43.4" rx="20" ry="1.8" fill="#0b3d40" opacity="0.1" />
      <rect x="20.5" y="33" width="3.4" height="10" rx="1.5" fill="#57524c" />
      <rect x="40.5" y="33" width="3.4" height="10" rx="1.5" fill="#57524c" />
      <path d="M13.6 27q-2.6 5-1.4 10" stroke="#6b665f" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <ellipse cx="12.4" cy="37.4" rx="1.1" ry="1.8" fill="#4d4944" />
      <path
        d="M14 28C14 21 19 18 26 18H37C43 18 47 20 48 25V32C48 35 46 36 43 36H19C16 36 14 34 14 31Z"
        fill="#7d776f"
      />
      <path
        d="M14 30C17 33 24 34 33 33.6C40 33.4 45 32 48 29V32C48 35 46 36 43 36H19C16 36 14 34 14 31Z"
        fill="#67625b"
      />
      <path
        d="M18 20.6C21 18.8 25 18.4 30 18.6"
        stroke="#958e84"
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
      <rect x="17" y="33" width="3.6" height="10.4" rx="1.6" fill="#6f6a63" />
      <rect x="37" y="33" width="3.6" height="10.4" rx="1.6" fill="#6f6a63" />
      <path
        d="M45 24C49 22 54 23.6 55.6 27.6C57 31.6 55 35 51.6 35C48.4 35 46 32.6 45.6 29.4Z"
        fill="#7d776f"
      />
      <ellipse cx="53.6" cy="32.4" rx="2.6" ry="2" fill="#5a554f" />
      <circle cx="51" cy="27" r="0.9" fill={F.trim} />
      <path d="M48.6 23.4C44 21.6 41.6 17.6 43.4 13.6C44.4 17 47 19.6 51.4 21.6Z" fill={F.stein} />
      <path d="M52.4 22C56 20 57 16.4 55.4 13C55.2 16.6 53.6 19 50.6 20.6Z" fill={F.steinS} />
      <path
        d="M27 18.4C26 15.6 27.6 13 30.4 13.2C32.6 13.4 33.6 15.4 32.6 17.6C31.6 19 29 19.4 27 18.4Z"
        fill={F.wand}
      />
      <path
        d="M31.6 13.6C32 11.6 33 10.6 34.4 10.6"
        stroke={F.wand}
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M34.4 10.4l2.8 0.6-2.8 0.6z" fill={F.gelb} />
    </g>
  )
}

/** Tricycle (Motorrad mit Beiwagen), Blick nach rechts. */
export function Tricycle({ b = 54 }: { b?: number }) {
  const k = b / 46
  return (
    <g transform={`scale(${k}) translate(-31 -45)`}>
      <ellipse cx="31" cy="45" rx="24" ry="1.8" fill="#0b3d40" opacity="0.14" />
      <path d="M10 21h24v17H10z" fill={F.dach} />
      <path d="M34 21l3-2v17l-3 2z" fill={F.dachS} />
      <path d="M8 21q14-8 28 0z" fill={F.trim} />
      <rect x="13" y="24" width="10" height="6" rx="1" fill={F.glas} />
      <rect x="10" y="32" width="24" height="1.6" fill={F.gelb} />
      <rect x="10" y="34.1" width="24" height="0.9" fill={F.teal} />
      <path d="M50 40L46.6 25" stroke={F.trim} strokeWidth="2" strokeLinecap="round" />
      <path d="M44.4 25.4l4.6-1.2" stroke={F.trim} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M36 35.5h12.4l1.6-4.6c-3-1.4-8-1.6-12.4-0.4z" fill={F.teal} />
      <rect x="35.4" y="29.4" width="6.4" height="2" rx="1" fill={F.trim} />
      <circle cx="48.8" cy="28.6" r="1.6" fill={F.gelb} />
      {[16, 50].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="40" r="5" fill={F.reifen} />
          <circle cx={cx} cy="40" r="2.1" fill={F.chrom} />
        </g>
      ))}
    </g>
  )
}

/** Flache Wolke aus drei Bögen. */
export function Wolke({ b = 90, hell = 1 }: { b?: number; hell?: number }) {
  const h = b * 0.32
  return (
    <g opacity={hell}>
      <path
        d={`M${-b / 2} 0C${-b / 2} ${-h * 0.5} ${-b * 0.3} ${-h * 0.75} ${-b * 0.16} ${-h * 0.6}C${-b * 0.1} ${-h * 1.15} ${b * 0.18} ${-h * 1.2} ${b * 0.2} ${-h * 0.62}C${b * 0.36} ${-h * 0.8} ${b / 2} ${-h * 0.45} ${b / 2} 0Z`}
        fill="#fffdf8"
      />
      <path
        d={`M${-b / 2} 0H${b / 2}C${b * 0.4} ${h * 0.12} ${-b * 0.4} ${h * 0.12} ${-b / 2} 0Z`}
        fill="#e9eeea"
      />
    </g>
  )
}

/* ---------------- Jeepney ---------------- */

/** Kleines Chrompferd auf der Motorhaube (typischer Jeepney-Schmuck). */
const Pferd = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path
      d="M0 0l1.4-4.4 2.6-2.2 4.2 0.2 2-3.6 1.2-1.6 2.4 0.2-0.6 1.6 1.6 1.4-1.2 1-2-0.4-1.2 2.6 0.6 2.4 1.6 2.6-1.6 0.4-1.8-2.4-3.4 0.2-0.4 2.6-1.6 0.2-0.2-2.6-1.4-0.6-0.6 2.2z"
      fill={F.chrom}
      stroke={F.chromS}
      strokeWidth="0.5"
      strokeLinejoin="round"
    />
    <path d="M4.6-5.6q2-0.8 3.6 0" stroke={F.chromL} strokeWidth="0.8" fill="none" strokeLinecap="round" />
  </g>
)

/** Jeepney in Seitenansicht, Fahrtrichtung rechts. Ursprung: Mitte zwischen den Rädern am Boden.
 *  Lang, bunt, mit Chrom, offenem Heckeinstieg und Dachgepäckträger. */
export function JeepneySeite({ route }: { route: string }) {
  const L = -92 // Heck
  const R = 94 // vordere Stoßstange
  const rad = 13
  const hinten = -54
  const vorn = 58
  const dachU = -76 // Unterkante Dach
  return (
    <g>
      <ellipse cx="2" cy="1" rx="96" ry="4" fill="#0b3d40" opacity="0.16" />
      {/* Leerlauf: ab und zu ein kleines Wölkchen am Auspuff (die Fahrt-Wolken zeichnet abgas.tsx) */}
      <g className="jeep-leerlauf" transform={`translate(${L - 13} -14)`}>
        <circle r="2.2" fill="#ece7dd" opacity="0.9" />
        <circle cx="-1.8" cy="0.6" r="1.6" fill="#ece7dd" opacity="0.9" />
      </g>
      <g className="jeep-koerper">
        {/* Auspuff: Rohr unter dem Heck, verrußtes Ende */}
        <rect x={L - 12} y="-16" width="20" height="3.6" rx="1.6" fill={F.chromS} />
        <rect x={L - 12} y="-16" width="20" height="1.1" rx="0.55" fill={F.chrom} />
        <rect x={L - 12} y="-16" width="5" height="3.6" rx="1.4" fill="#3b3936" />
        <ellipse cx={L - 12} cy="-14.2" rx="1.1" ry="1.8" fill="#1f2422" />

        {/* Gepäck auf dem Dach (hinter dem Gitter) */}
        <rect x={L + 12} y={dachU - 20} width="26" height="13" rx="5" fill={F.sand} />
        <path
          d={`M${L + 18} ${dachU - 19}v11M${L + 30} ${dachU - 19}v11`}
          stroke={F.sandS}
          strokeWidth="1.2"
        />
        <rect x={L + 44} y={dachU - 18} width="22" height="11" rx="1.5" fill={F.terra} />
        <path d={`M${L + 44} ${dachU - 13}h22`} stroke={F.terraS} strokeWidth="1.2" />
        <rect x={L + 72} y={dachU - 15} width="34" height="8" rx="4" fill={F.gelb} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${L + 79 + i * 7} ${dachU - 15}v8`} stroke={F.dach} strokeWidth="1.4" />
        ))}

        {/* Dachgepäckträger */}
        <path
          d={`M${L + 6} ${dachU - 12}H${L + 120}`}
          stroke={F.chromS}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {[6, 34, 62, 90, 118].map((d) => (
          <path
            key={d}
            d={`M${L + d} ${dachU - 3}v-9`}
            stroke={F.chromS}
            strokeWidth="2"
            strokeLinecap="round"
          />
        ))}

        {/* Aufbau (Fahrgastraum) */}
        <path d={`M${L} -22V${dachU + 2}H${vorn - 18}V-22z`} fill={F.teal} />
        {/* Dach mit Schirm vorne */}
        <path d={`M${L - 3} ${dachU + 4}V${dachU - 3}H${vorn - 8}c6 0 10 2 12 7H${L - 3}z`} fill={F.wand} />
        <rect x={L - 3} y={dachU + 1} width={vorn - 8 - L + 15} height="2" fill={F.dach} />
        {[-82, -64, -46, -28, -10, 8, 26, 44, 58].map((x) => (
          <circle key={x} cx={x} cy={dachU + 6.5} r="1.4" fill={F.gelb} />
        ))}

        {/* Fensterband mit offenen Fenstern; Planen eingerollt darüber */}
        <rect x={L + 16} y={dachU + 9} width={vorn - 18 - L - 20} height="4.5" rx="2" fill={F.blau} />
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M${L + 19 + i * 13} ${dachU + 9}v4.5`} stroke={F.blauS} strokeWidth="1" />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={L + 17 + i * 21} y={dachU + 15} width="17" height="16" rx="2" fill={F.trim} />
        ))}
        {/* Fahrgäste als Schatten im Inneren */}
        {[
          [L + 25, 0],
          [L + 67, 1],
          [L + 109, 0],
        ].map(([x, n]) => (
          <path
            key={x}
            d={`M${x - 5} ${dachU + 31}v-5a5 5 0 0 1 10 0v5zM${x} ${dachU + 20}m-3.4 0a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0-6.8 0`}
            fill={n ? '#1e5558' : '#174a4d'}
          />
        ))}

        {/* offener Heckeinstieg */}
        <rect x={L + 1} y={dachU + 8} width="14" height={-22 - dachU - 8} rx="2.5" fill={F.trim} />
        <rect x={L + 3} y={dachU + 30} width="10" height="3.4" rx="1.2" fill={F.rose} />
        <rect x={L + 3} y={dachU + 33.4} width="10" height="6" fill="#174a4d" />
        <path d={`M${L + 14} ${dachU + 12}V-28`} stroke={F.chrom} strokeWidth="2" strokeLinecap="round" />
        <path d={`M${L + 14} ${dachU + 12}V-28`} stroke={F.chromL} strokeWidth="0.7" strokeLinecap="round" />
        <rect x={L - 8} y="-24" width="16" height="4" rx="1.6" fill={F.chrom} />
        <rect x={L - 8} y="-24" width="16" height="1.4" rx="0.7" fill={F.chromL} />

        {/* bemalte Flanke */}
        <rect x={L} y={dachU + 32} width={vorn - 18 - L} height="3" fill={F.gelb} />
        <rect x={L} y={dachU + 36} width={vorn - 18 - L} height="1.6" fill={F.dach} />
        {/* Rauten am Fahrerhaus */}
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M${vorn - 14 + i * 6} ${dachU + 45}l3 -3.4 3 3.4 -3 3.4z`}
            fill={[F.rose, F.gelb, F.wand][i]}
          />
        ))}
        <rect x={-40} y={dachU + 39} width="80" height="12" rx="3" fill={F.wand} />
        <text x={0} y={dachU + 48.2} textAnchor="middle" className="jeep-schrift" fill={F.dach}>
          {route}
        </text>
        {/* Chromleiste unten */}
        <rect x={L} y="-25" width={R - L - 4} height="3" fill={F.chrom} />
        <rect x={L} y="-25" width={R - L - 4} height="1" fill={F.chromL} />

        {/* Fahrerhaus */}
        <path d={`M${vorn - 18} -22V${dachU + 4}H${vorn + 2}V-22z`} fill={F.teal} />
        <path d={`M${vorn - 14} ${dachU + 9}H${vorn - 2}V${dachU + 28}H${vorn - 14}z`} fill={F.glas} />
        <path d={`M${vorn - 12} ${dachU + 11}l5 0-6 9z`} fill="#f3fbfb" opacity="0.7" />
        <rect x={vorn - 18} y={dachU + 32} width="20" height="3" fill={F.gelb} />
        <rect x={vorn - 18} y={dachU + 36} width="20" height="1.6" fill={F.dach} />
        {/* Spiegel */}
        <path
          d={`M${vorn + 1} ${dachU + 20}l6-5`}
          stroke={F.chromS}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <ellipse cx={vorn + 8} cy={dachU + 13} rx="2.2" ry="3.6" fill={F.chrom} />

        {/* Motorhaube mit Chrompferden */}
        <path d={`M${vorn + 2} -22V-46H${R - 8}c4 0 6 2 6 6V-22z`} fill={F.teal} />
        <path d={`M${vorn + 2} -46H${R - 8}c4 0 6 2 6 6`} stroke={F.chrom} strokeWidth="2.2" fill="none" />
        <path
          d={`M${vorn + 6} -40h24M${vorn + 6} -36h24M${vorn + 6} -32h24`}
          stroke={F.tealS}
          strokeWidth="1.2"
        />
        <Pferd x={vorn + 8} y={-47} />
        <Pferd x={vorn + 20} y={-47} />
        {/* Scheinwerfer und Kühlergrill */}
        <rect x={R - 4} y="-44" width="5" height="22" rx="1.5" fill={F.chrom} />
        <circle cx={R - 6} cy="-37" r="4.4" fill={F.chrom} />
        <circle cx={R - 6} cy="-37" r="2.8" fill="#f4e3b0" />
        {/* Kotflügel */}
        <path d={`M${vorn - 17} -20c0-11 7-16 17-16s17 5 17 16z`} fill={F.tealS} />
        <path d={`M${hinten - 17} -20c0-11 7-16 17-16s17 5 17 16z`} fill={F.tealS} />
        {/* Stoßstange */}
        <rect x={R - 10} y="-22" width="14" height="5" rx="2" fill={F.chrom} />
        <rect x={R - 10} y="-22" width="14" height="1.6" rx="0.8" fill={F.chromL} />
        {/* Schmutzfänger */}
        <rect x={hinten - 22} y="-20" width="4" height="13" rx="1" fill={F.dach} />
      </g>
      {/* Räder: die Felge dreht sich während der Fahrt (data-cx/-cy = Drehpunkt) */}
      {[hinten, vorn].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={-rad} r={rad} fill={F.reifen} />
          <circle cx={cx} cy={-rad} r={rad - 2.2} fill="#323d3c" />
          <g className="jeep-rad" data-cx={cx} data-cy={-rad}>
            {/* Profil am Reifen und Speichen, damit man das Drehen sieht */}
            {Array.from({ length: 10 }, (_, k) => (
              <path
                key={k}
                d={`M${cx} ${-rad - rad + 0.4}v2`}
                stroke="#323d3c"
                strokeWidth="1.6"
                transform={`rotate(${k * 36} ${cx} ${-rad})`}
              />
            ))}
            <circle cx={cx} cy={-rad} r={rad * 0.56} fill={F.chrom} />
            {[0, 72, 144, 216, 288].map((w) => (
              <path
                key={`s${w}`}
                d={`M${cx} ${-rad}l${Math.cos((w * Math.PI) / 180) * rad * 0.52} ${Math.sin((w * Math.PI) / 180) * rad * 0.52}`}
                stroke={F.chromS}
                strokeWidth="1.1"
                transform={`rotate(36 ${cx} ${-rad})`}
              />
            ))}
            {[0, 72, 144, 216, 288].map((w) => (
              <circle
                key={w}
                cx={cx + Math.cos((w * Math.PI) / 180) * rad * 0.34}
                cy={-rad + Math.sin((w * Math.PI) / 180) * rad * 0.34}
                r="1.1"
                fill={F.chromS}
              />
            ))}
            <circle cx={cx} cy={-rad} r={rad * 0.18} fill={F.chromS} />
          </g>
          {/* Glanzlicht bleibt stehen, während sich die Felge dreht */}
          <path
            d={`M${cx - rad * 0.4} ${-rad - rad * 0.18}a${rad * 0.45} ${rad * 0.45} 0 0 1 ${rad * 0.38} -${rad * 0.26}`}
            stroke={F.chromL}
            strokeWidth="1.3"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      ))}
    </g>
  )
}

/* ---------------- Haltestelle ---------------- */

/** Wartehäuschen mit Schild. Text kommt aus den Lektionsdaten. `gesperrt` graut alles aus. */
export function Haltestelle({
  ort,
  thema,
  stand,
  zustand,
  start = false,
  leute = false,
}: {
  ort: string
  thema?: string
  stand?: string
  zustand: 'aktuell' | 'fertig' | 'gesperrt'
  start?: boolean
  /** Wartende Fahrgäste unter dem Dach (nur am aktuellen Halt). */
  leute?: boolean
}) {
  const grau = zustand === 'gesperrt'
  const dachF = grau ? '#c9c2b4' : F.teal
  const dachS = grau ? '#b3ab9c' : F.tealS
  const pfosten = grau ? '#b8b0a2' : F.trim
  const schild = grau ? '#ece6da' : F.wand
  const rand = grau ? '#cfc6b4' : F.dach
  const schrift = grau ? '#a39b8c' : F.trim
  // Schildbreite grob nach Textlänge (Anzeigeschrift: ~9 px pro Zeichen im Ortsnamen, ~5.4 im Thema)
  const themaText = thema ? `${thema}${stand ? ` · ${stand}` : ''}` : ''
  // Lange Themen auf zwei Zeilen umbrechen, damit das Schild nicht zu breit wird
  let zeilen = themaText ? [themaText] : []
  if (thema && themaText.length > 21) {
    const worte = thema.split(' ')
    let besser = 1
    for (let k = 1; k < worte.length; k++)
      if (
        Math.abs(worte.slice(0, k).join(' ').length - thema.length / 2) <
        Math.abs(worte.slice(0, besser).join(' ').length - thema.length / 2)
      )
        besser = k
    zeilen = [worte.slice(0, besser).join(' '), worte.slice(besser).join(' ') + (stand ? ` · ${stand}` : '')]
  }
  const extra = zeilen.length > 1 ? 11 : 0
  const sb = Math.max(80, ort.length * 9.6 + 24, ...zeilen.map((z) => z.length * 5.4 + 20))
  return (
    <g>
      <Schatten b={64} d={0.1} />
      {/* Wartehäuschen */}
      <rect x="-26" y="-46" width="3" height="46" fill={pfosten} />
      <rect x="23" y="-46" width="3" height="46" fill={pfosten} />
      <rect
        x="-22"
        y="-44"
        width="44"
        height="22"
        rx="1"
        fill={grau ? '#e4ddd0' : '#cfe6e4'}
        opacity="0.75"
      />
      <rect x="-22" y="-14" width="44" height="3" rx="1" fill={grau ? '#c7bfb0' : F.holz} />
      <path d="M-18 -11v11M18 -11v11" stroke={grau ? '#c7bfb0' : F.holzS} strokeWidth="2" />
      <path d="M-32 -46h64l-4-8h-56z" fill={dachF} />
      <path d="M-32 -46h64v3h-64z" fill={dachS} />
      {!grau && <Streifen x={-32} y={-45.4} b={64} d={0.7} />}
      {leute && (
        <g>
          <Person x={-10} f={F.rose} hose={F.blauS} />
          <Person x={8} f={F.gelb} hose={F.trim} sitzt />
        </g>
      )}
      {/* Schild auf Stange */}
      <rect x="-1.6" y="-96" width="3.2" height="42" fill={pfosten} />
      <rect x={-sb / 2} y={-120 - extra} width={sb} height={(thema ? 46 : 34) + extra} rx="9" fill={rand} />
      <rect
        x={-sb / 2 + 3}
        y={-117 - extra}
        width={sb - 6}
        height={(thema ? 40 : 28) + extra}
        rx="7"
        fill={schild}
      />
      <text x="0" y={(thema ? -99 : -97) - extra} textAnchor="middle" className="schild-ort" fill={schrift}>
        {ort}
      </text>
      {thema && (
        <text textAnchor="middle" className="schild-thema" fill={grau ? schrift : F.dach}>
          {zeilen.map((z, k) => (
            <tspan key={k} x="0" y={-86 - extra + k * 11}>
              {z}
            </tspan>
          ))}
        </text>
      )}
      {zustand === 'fertig' && !start && (
        <g transform={`translate(${sb / 2 - 9} ${-121 - extra})`}>
          <circle r="9" fill={F.teal} />
          <path
            d="M-4 0.2l2.8 2.8 5.2-5.6"
            stroke="#fff"
            strokeWidth="2.2"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
      {grau && !start && (
        <g transform={`translate(${sb / 2 - 11} ${-121 - extra})`}>
          <circle r="8" fill="#d8d0c1" />
          <rect x="-3.6" y="-1.6" width="7.2" height="5.6" rx="1.2" fill="#a39b8c" />
          <path d="M-2.2 -1.6v-1.6a2.2 2.2 0 0 1 4.4 0v1.6" stroke="#a39b8c" strokeWidth="1.4" fill="none" />
        </g>
      )}
    </g>
  )
}

/* ---------------- Leute ---------------- */

/** Kleine Figur im Stil der Szene: runder Kopf, Hemd, Hose. */
export function Person({
  x = 0,
  f,
  hose,
  sitzt = false,
}: {
  x?: number
  f: string
  hose: string
  sitzt?: boolean
}) {
  // Menschen sind etwa 23 Einheiten groß: kleiner als Türen (≈ 29), passend zu Tricycle und Häusern
  const y = sitzt ? -9 : 0
  return (
    <g transform={`translate(${x} ${y}) scale(0.8)`} className="person">
      {sitzt ? (
        <path d="M-3 -8h7v3h4v5h-3v-3h-8z" fill={hose} />
      ) : (
        <path d="M-3.2 -12h6.4l-0.6 12h-2l-0.6-8-0.6 8h-2z" fill={hose} />
      )}
      <path d="M-4.2 -12c0-6 1.6-9 4.2-9s4.2 3 4.2 9z" fill={f} />
      <circle cx="0" cy="-24.4" r="3.6" fill="#a36a46" />
      <path d="M-3.7 -25c0-3 1.6-4.2 3.7-4.2s3.8 1.4 3.6 4c-1.4-1.2-4-1.6-7.3 0.2z" fill="#2a2320" />
    </g>
  )
}

/* ---------------- Straßenrand ---------------- */

/** Strommast aus Beton mit Querträger und Isolatoren; die Leitungen zieht die Szene dazwischen. */
export function Strommast({ h = 128 }: { h?: number }) {
  // Licht von rechts: helle Kante rechts. Nur ein aufgerollter Kabelrest und ein Hausanschluss.
  return (
    <g>
      <rect x="-2.6" y={-h} width="5.2" height={h} fill="#b5b4aa" />
      <rect x="0.8" y={-h} width="1.8" height={h} fill="#d3d3ca" />
      <rect x="-15" y={-h + 8} width="30" height="3.4" rx="1" fill="#7c7f78" />
      {[-12, 12].map((x) => (
        <rect key={x} x={x - 1.2} y={-h + 4} width="2.4" height="4.4" rx="1" fill="#e8e6dc" />
      ))}
      <rect x="4" y={-h + 26} width="10" height="12" rx="2" fill="#8e9a97" />
      <rect x="11" y={-h + 26} width="3" height="12" rx="1" fill="#a9b4b0" />
      <g fill="none" stroke="#33474a" strokeWidth="0.8" opacity="0.8">
        <ellipse cx="-6" cy={-h + 22} rx="5" ry="2.8" />
        <path d={`M13 ${-h + 12}q4 16 16 22`} />
      </g>
    </g>
  )
}

/** Bahay na Bato: Erdgeschoss aus Stein, Obergeschoss aus Holz mit Capiz-Schiebefenstern. */
export function BahayNaBato({
  b = 70,
  dach = F.dach,
  holz = F.holz,
}: {
  b?: number
  dach?: string
  holz?: string
}) {
  const x = -b / 2
  const unten = b * 0.36
  const oben = b * 0.34
  const fenster = Math.max(3, Math.round(b / 16))
  const fb = (b - 10) / fenster
  return (
    <g>
      <Schatten b={b * 1.1} d={0.08} />
      <Block x={x} y={-unten} b={b} h={unten} t={7} f={F.stein} />
      {/* Erdgeschoss aus Haustein: angedeutete Quader an den Kanten, Bögen als Nischen */}
      {Array.from({ length: Math.floor(unten / 6) }, (_, r) => (
        <g key={r}>
          <rect
            x={x}
            y={-6 - r * 6 + 0.3}
            width={r % 2 ? 7 : 11}
            height="5.2"
            fill={licht(F.stein)}
            opacity="0.8"
          />
          <rect
            x={x + b - (r % 2 ? 9 : 13)}
            y={-6 - r * 6 + 0.3}
            width={r % 2 ? 9 : 13}
            height="5.2"
            fill={schatten(F.stein)}
            opacity="0.5"
          />
        </g>
      ))}
      {[0.2, 0.5, 0.8].map((k) => {
        const bx = x + b * k - 5
        const by = -unten + 6
        const innen = k === 0.5 ? F.holzS : '#5c4a3a'
        return (
          <g key={k}>
            <Bogen x={bx} y={by} b={10} h={unten - 6} f={tief(F.stein)} />
            <Bogen x={bx + 1.6} y={by + 1.4} b={7.6} h={unten - 7.4} f={innen} />
            <rect x={bx} y={by + 5} width="1.6" height={unten - 11} fill={licht(F.stein)} />
          </g>
        )
      })}
      <Block x={x - 4} y={-unten - oben} b={b + 8} h={oben} t={7} f={holz} />
      {Array.from({ length: Math.floor(oben / 5) }, (_, i) => (
        <rect
          key={i}
          x={x - 4}
          y={-unten - oben + 4 + i * 5}
          width={b + 8}
          height="0.7"
          fill={schatten(holz)}
          opacity="0.4"
        />
      ))}
      <rect x={x - 4} y={-unten - 3} width={b + 8} height="3" fill={F.holzS} />
      {Array.from({ length: fenster }, (_, i) => (
        <g key={i}>
          <rect
            x={x + 1 + i * fb + 1.5}
            y={-unten - oben + 4}
            width={fb - 3}
            height={oben - 10}
            fill="#f3ead2"
          />
          <path
            d={`M${x + 1 + i * fb + 1.5 + (fb - 3) / 2} ${-unten - oben + 4}v${oben - 10}M${x + 1 + i * fb + 1.5} ${-unten - oben + 4 + (oben - 10) / 2}h${fb - 3}`}
            stroke={F.holzS}
            strokeWidth="0.9"
          />
          <rect x={x + 1 + i * fb + 1.5} y={-unten - 9} width={fb - 3} height="4" fill="#5c4a3a" />
        </g>
      ))}
      {/* Walmdach mit weitem Überstand */}
      <path
        d={`M${x - 10} ${-unten - oben + 1}L${x + 8} ${-unten - oben - b * 0.26}H${x + b - 8}L${x + b + 10} ${-unten - oben + 1}z`}
        fill={dach}
      />
      <path
        d={`M${x + b - 8} ${-unten - oben - b * 0.26}L${x + b + 10} ${-unten - oben + 1}h-14z`}
        fill="#000"
        opacity="0.14"
      />
      <path d={`M${x - 8} ${-unten - oben - 1}H${x + b + 8}`} stroke="#fff" strokeWidth="1" opacity="0.25" />
    </g>
  )
}

/** Garküche (Carinderia) mit dampfendem Topf und Vordach. */
export function Carinderia({ b = 64 }: { b?: number }) {
  const x = -b / 2
  const h = b * 0.5
  return (
    <g>
      <Schatten b={b * 1.1} d={0.08} />
      <Block x={x} y={-h} b={b} h={h} t={6} f={P.ocker.licht} />
      <path d={`M${x - 6} ${-h + 2}L${x} ${-h - 10}H${x + b}L${x + b + 6} ${-h + 2}z`} fill={F.terra} />
      {Array.from({ length: 5 }, (_, i) => (
        <path
          key={i}
          d={`M${x - 6 + ((b + 12) / 5) * i} ${-h + 2}h${(b + 12) / 10}l1 -12h${-(b + 12) / 10}z`}
          fill="#f3e9d6"
          opacity="0.85"
        />
      ))}
      <rect x={x + 4} y={-h + 8} width={b - 8} height={h * 0.32} fill={F.trim} />
      <rect x={x + 2} y={-h * 0.42} width={b - 4} height="4" fill={F.holz} />
      {/* großer Topf mit Dampf */}
      <rect x={x + 8} y={-h * 0.42 - 12} width="18" height="12" rx="2.5" fill={F.chromS} />
      <rect x={x + 6} y={-h * 0.42 - 13} width="22" height="3" rx="1.4" fill={F.chrom} />
      <g className="dampf" stroke="#f6f1e6" strokeWidth="1.8" fill="none" strokeLinecap="round">
        <path d={`M${x + 12} ${-h * 0.42 - 15}q-3-4 0-8q3-4 0-8`} />
        <path d={`M${x + 18} ${-h * 0.42 - 15}q-3-4 0-8q3-4 0-8`} />
        <path d={`M${x + 24} ${-h * 0.42 - 15}q-3-4 0-8q3-4 0-8`} />
      </g>
      {/* Schalen */}
      {[34, 42, 50].map((d) => (
        <path key={d} d={`M${x + d} ${-h * 0.42}a4 3 0 0 0 8 0z`} fill={F.wand} />
      ))}
      <rect x={x + b * 0.78} y={-h * 0.42} width="3" height={h * 0.42} fill={F.holzS} />
      <rect x={x + 4} y={-h * 0.42} width="3" height={h * 0.42} fill={F.holzS} />
    </g>
  )
}

/** Auslegerboot (Bangka) mit Bambusauslegern. */
export function Bangka({ b = 70 }: { b?: number }) {
  const k = b / 70
  return (
    <g transform={`scale(${k})`}>
      <ellipse cx="0" cy="1" rx="40" ry="2.6" fill="#0b3d40" opacity="0.12" />
      <path d="M-46 -12h92" stroke="#8a6a48" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M-20 -12l-6 10M20 -12l6 10" stroke="#8a6a48" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M-38 -10C-30 -1 30 -1 38 -10L34 -12H-34z" fill={F.blau} />
      <path d="M-38 -10C-30 -1 30 -1 38 -10L36 -8C24 -4 -24 -4 -36 -8z" fill={F.blauS} />
      <path d="M-35 -11.5H35" stroke={F.wand} strokeWidth="2" />
      <path d="M-33 -9.4H33" stroke={F.dach} strokeWidth="1" />
      <path d="M-38 -10l-6 -6M38 -10l6 -6" stroke={F.blau} strokeWidth="3" strokeLinecap="round" />
    </g>
  )
}

/** Fels im Wasser oder am Strand, Licht von oben links, optional mit Gischt. */
export function Fels({ b = 26, gischt = false }: { b?: number; gischt?: boolean }) {
  const h = b * 0.5
  return (
    <g>
      <path
        d={`M${-b / 2} 0L${-b * 0.3} ${-h * 0.8}L${-b * 0.05} ${-h}L${b * 0.32} ${-h * 0.7}L${b / 2} 0z`}
        fill="#9c8670"
      />
      <path
        d={`M${-b / 2} 0L${-b * 0.3} ${-h * 0.8}L${-b * 0.05} ${-h}L${b * 0.05} ${-h * 0.4}L${-b * 0.12} 0z`}
        fill="#bba48a"
      />
      <path d={`M${b * 0.32} ${-h * 0.7}L${b / 2} 0H${b * 0.2}z`} fill="#85715e" />
      {gischt && (
        <g fill="none" stroke="#f4fbf6" strokeLinecap="round">
          <path
            d={`M${-b * 0.75} 1.5q${b * 0.25} -4 ${b * 0.5} 0q${b * 0.25} 3 ${b * 0.5} 0q${b * 0.25} -3 ${b * 0.5} 0`}
            strokeWidth="2.4"
          />
          <path d={`M${b * 0.5} 4q${b * 0.2} 2 ${b * 0.42} 0`} strokeWidth="1.6" />
          <path d={`M${-b * 0.62} 5q${b * 0.2} 2 ${b * 0.4} 0`} strokeWidth="1.4" />
        </g>
      )}
    </g>
  )
}

/** Grasbüschel am Strand oder an der Mauer. */
export function Grasbuesche({
  b = 14,
  f = '#6aa947',
  s = '#4f8d3a',
}: {
  b?: number
  f?: string
  s?: string
}) {
  return (
    <g>
      <path
        d={`M${-b / 2} 0q${b * 0.1} ${-b * 0.6} ${-b * 0.2} ${-b * 0.9}q${b * 0.4} ${b * 0.3} ${b * 0.45} ${b * 0.7}q${b * 0.1} ${-b * 0.8} ${b * 0.25} ${-b * 1.1}q${b * 0.1} ${b * 0.6} ${b * 0.05} ${b * 1.05}q${b * 0.25} ${-b * 0.5} ${b * 0.55} ${-b * 0.7}q${-b * 0.1} ${b * 0.4} ${-b * 0.25} ${b * 0.85}z`}
        fill={f}
      />
      <path
        d={`M${-b * 0.05} 0q${b * 0.05} ${-b * 0.6} ${b * 0.25} ${-b * 0.95}q0 ${b * 0.5} ${b * 0.05} ${b * 0.95}z`}
        fill={s}
      />
    </g>
  )
}

/** Dunkle Pflanzen-Silhouette für den Vordergrund (wie in den Referenzen). */
export function Silhouette({
  b = 120,
  spiegel = false,
  f = '#18463a',
  h = '#215a49',
}: {
  b?: number
  spiegel?: boolean
  f?: string
  h?: string
}) {
  const blatt = (x: number, w: number, l: number, farbe: string) => (
    <path
      key={`${x}-${w}`}
      transform={`translate(${x} 0) rotate(${w})`}
      d={`M0 0C${l * 0.18} ${-l * 0.3} ${l * 0.14} ${-l * 0.75} 0 ${-l}C${-l * 0.14} ${-l * 0.75} ${-l * 0.18} ${-l * 0.3} 0 0z`}
      fill={farbe}
    />
  )
  return (
    <g transform={spiegel ? 'scale(-1 1)' : undefined}>
      {blatt(b * 0.05, -38, b * 0.55, h)}
      {blatt(b * 0.18, -12, b * 0.75, f)}
      {blatt(b * 0.3, 14, b * 0.6, h)}
      {blatt(b * 0.42, -26, b * 0.5, f)}
      {blatt(b * 0.55, 30, b * 0.45, f)}
      {blatt(b * 0.12, 40, b * 0.4, f)}
      <path d={`M${-b * 0.2} 2C${-b * 0.1} ${-b * 0.22} ${b * 0.5} ${-b * 0.26} ${b * 0.75} 2z`} fill={f} />
      {/* Strandgras dazwischen */}
      {[0.6, 0.66, 0.72, 0.8].map((k, i) => (
        <path
          key={k}
          d={`M${b * k} 2q${b * 0.02} ${-b * (0.3 + i * 0.06)} ${b * (0.08 + i * 0.03)} ${-b * (0.42 + i * 0.05)}q${-b * 0.02} ${b * 0.25} ${-b * 0.05} ${b * 0.42}z`}
          fill={h}
        />
      ))}
    </g>
  )
}

/** Laubbaum mit dreistufiger Krone (Licht von oben links), z. B. Akazie auf der Plaza. */
export function Laubbaum({ h = 110, b = 90 }: { h?: number; b?: number }) {
  const kr = h * 0.42
  return (
    <g>
      <Schatten b={b * 0.8} d={0.1} />
      <path
        d={`M-4 0C-3 ${-h * 0.3} -5 ${-h * 0.45} -12 ${-h * 0.6}M4 0C3 ${-h * 0.3} 6 ${-h * 0.5} 14 ${-h * 0.62}M0 ${-h * 0.3}V${-h * 0.66}`}
        stroke={F.holz}
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d={`M2 0C2 ${-h * 0.3} 4 ${-h * 0.45} 13 ${-h * 0.6}`}
        stroke={F.holzS}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      {[
        [-b * 0.32, -h + kr * 0.85, kr * 0.62, F.blattS],
        [b * 0.3, -h + kr * 0.9, kr * 0.6, F.blattS],
        [0, -h + kr * 0.65, kr * 0.8, F.blatt],
        [b * 0.18, -h + kr * 0.45, kr * 0.5, F.blattH],
        [-b * 0.16, -h + kr * 0.6, kr * 0.5, F.blatt],
        [b * 0.26, -h + kr * 0.55, kr * 0.3, licht(F.blattH)],
      ].map(([x, y, r, f], i) => (
        <ellipse
          key={i}
          cx={x as number}
          cy={y as number}
          rx={(r as number) * 1.25}
          ry={r as number}
          fill={f as string}
        />
      ))}
      <path
        d={`M${-b * 0.45} ${-h + kr * 1.1}C${-b * 0.2} ${-h + kr * 1.35} ${b * 0.25} ${-h + kr * 1.35} ${b * 0.5} ${-h + kr * 1.05}`}
        stroke={F.blattD}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        opacity="0.5"
      />
    </g>
  )
}

/** Straßenlaterne im alten Plaza-Stil. */
export function Laterne({ h = 54 }: { h?: number }) {
  return (
    <g>
      <rect x="-1.6" y={-h} width="3.2" height={h} fill={F.trim} />
      <rect x="-4" y="-4" width="8" height="4" rx="1" fill={F.trim} />
      <path d={`M-5 ${-h - 2}h10l-2 -9h-6z`} fill="#f6e7b8" />
      <path d={`M-6 ${-h - 11}h12l-6 -5z`} fill={F.trim} />
      <rect x="-6" y={-h - 2} width="12" height="2.4" fill={F.trim} />
    </g>
  )
}

/** Niedrige weiße Plaza-Balustrade. */
export function Balustrade({ b = 80 }: { b?: number }) {
  return (
    <g>
      <rect x={-b / 2} y="-12" width={b} height="3" fill={F.wand} />
      <rect x={-b / 2} y="-2" width={b} height="2" fill={F.wandS} />
      {Array.from({ length: Math.floor(b / 6) }, (_, i) => (
        <rect key={i} x={-b / 2 + 2 + i * 6} y="-9" width="2.6" height="7" rx="1.2" fill="#efe6d2" />
      ))}
      {[-b / 2, b / 2].map((x) => (
        <rect key={x} x={x - 3} y="-15" width="6" height="15" fill={F.wand} />
      ))}
    </g>
  )
}
