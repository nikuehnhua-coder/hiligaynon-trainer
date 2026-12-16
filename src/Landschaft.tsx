// Kleine Bilder am Straßenrand der Jeepney-Route: Wahrzeichen der Orte und Alltags-Deko.
// Stil wie der Jeepney: flache Flächen, mintfarbene Fenster, dunkle Zierleisten, gelb-weinrote
// Streifen. Gebäude bekommen eine schattige Seitenfläche (halb 2D, halb 3D), alles steht auf
// einem kleinen Sockel wie ein Diorama.
import { tx } from './sprache'
import {
  Children,
  cloneElement,
  isValidElement,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from 'react'

const FORMEN = new Set(['path', 'rect', 'circle', 'ellipse'])

/** Rundet alle Ecken etwas ab wie beim Jeepney: gefüllte Formen bekommen eine feine Kontur in
 *  ihrer eigenen Farbe mit runden Ecken. Eigene Bausteine werden dafür direkt ausgewertet. */
function weich(knoten: ReactNode): ReactNode {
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
      p.stroke === undefined &&
      p.opacity === undefined
    ) {
      neu.stroke = p.fill
      neu.strokeWidth = 0.9
      neu.strokeLinejoin = 'round'
    }
    if (p.children !== undefined && el.type !== 'clipPath' && el.type !== 'text')
      neu.children = weich(p.children as ReactNode)
    return Object.keys(neu).length ? cloneElement(el, neu) : el
  })
}

export const F = {
  wand: '#fbf6ea',
  wandS: '#e7dcc5',
  stein: '#ecdfc4',
  steinS: '#d2c09c',
  ocker: '#e3c182',
  ockerS: '#cda766',
  dach: '#9b2f3a',
  dachS: '#7f2833',
  teal: '#1b7a7f',
  tealS: '#15676b',
  trim: '#0b3d40',
  glas: '#d7eeee',
  gelb: '#dfae3d',
  gelbS: '#b98d2a',
  blau: '#3b5b8c',
  blauS: '#2b4468',
  terra: '#b8653a',
  terraS: '#8f4b2a',
  gras: '#cbd9a9',
  grasS: '#a2b47f',
  blatt: '#5f8a5e',
  blattS: '#44694a',
  holz: '#8a5a3b',
  holzS: '#6f4a33',
  wasser: '#93c2c2',
  wasserS: '#6c9fa1',
  sand: '#efe2c4',
  sandS: '#d3bf94',
  rauch: '#ddd5c6',
  rose: '#c97a8a',
}

const TIEFE = 0.55 // so steil laufen die Seitenflächen nach hinten

/* ---------------- Bausteine ---------------- */

function Sockel({
  art = 'gras',
  breit = 35,
}: {
  art?: 'gras' | 'sand' | 'wasser' | 'stein'
  breit?: number
}) {
  const [oben, rand] = {
    gras: [F.gras, F.grasS],
    sand: [F.sand, F.sandS],
    wasser: [F.wasser, F.wasserS],
    stein: [F.stein, F.steinS],
  }[art]
  return (
    <g>
      <ellipse cx="40" cy="58.5" rx={breit} ry="6" fill={rand} />
      <rect x={40 - breit} y="55" width={breit * 2} height="3.5" fill={rand} />
      <ellipse cx="40" cy="55" rx={breit} ry="6" fill={oben} />
      {art === 'wasser' && (
        <path
          d={`M${48 - breit} 54q3-2 6 0t6 0M28 57q3-2 6 0t6 0M${breit + 20} 54q3-2 6 0t6 0`}
          stroke="#e6f3f2"
          strokeWidth="1.1"
          fill="none"
          strokeLinecap="round"
        />
      )}
    </g>
  )
}

/** Quader: Vorderseite flach, rechts eine schattige Seitenfläche, optional Oberseite. */
function Quader({
  x,
  y,
  b,
  h,
  t = 8,
  f,
  s,
  o,
}: {
  x: number
  y: number
  b: number
  h: number
  t?: number
  f: string
  s: string
  o?: string
}) {
  const dy = t * TIEFE
  return (
    <g>
      {t > 0 && <path d={`M${x + b} ${y}l${t} ${-dy}v${h}l${-t} ${dy}z`} fill={s} />}
      {o && t > 0 && <path d={`M${x} ${y}l${t} ${-dy}h${b}l${-t} ${dy}z`} fill={o} />}
      <rect x={x} y={y} width={b} height={h} fill={f} />
    </g>
  )
}

type Dach = { x: number; y: number; b: number; r: number; t?: number; f?: string; s?: string }

/** Satteldach: Giebeldreieck vorne, Dachfläche nach hinten. */
function Giebel({ x, y, b, r, t = 8, f = F.dach, s = F.dachS }: Dach) {
  const dy = t * TIEFE
  return (
    <g>
      <path d={`M${x + b / 2} ${y - r}l${t} ${-dy}L${x + b + 2 + t} ${y - dy}L${x + b + 2} ${y}z`} fill={s} />
      <path d={`M${x - 2} ${y}L${x + b / 2} ${y - r}L${x + b + 2} ${y}z`} fill={f} />
    </g>
  )
}

/** Spitzhelm eines Turms. */
function Helm({ x, y, b, r, t = 5, f = F.dach, s = F.dachS }: Dach) {
  const dy = t * TIEFE
  const spitze = `${x + b / 2 + t / 2} ${y - r - dy / 2}`
  return (
    <g>
      <path d={`M${spitze}L${x + b + t + 1} ${y - dy}L${x + b + 1} ${y}z`} fill={s} />
      <path d={`M${x - 1} ${y}L${spitze}L${x + b + 1} ${y}z`} fill={f} />
    </g>
  )
}

/** Gelb-weinroter Zierstreifen wie am Jeepney. */
const Streifen = ({ x, y, b }: { x: number; y: number; b: number }) => (
  <g>
    <rect x={x} y={y} width={b} height="1.6" fill={F.gelb} />
    <rect x={x} y={y + 2.1} width={b} height="0.9" fill={F.dach} />
  </g>
)

const Bogen = ({
  x,
  y,
  b = 4,
  h = 7,
  f = F.glas,
}: {
  x: number
  y: number
  b?: number
  h?: number
  f?: string
}) => <path d={`M${x} ${y + h}v${-(h - b / 2)}a${b / 2} ${b / 2} 0 0 1 ${b} 0v${h - b / 2}z`} fill={f} />

const Kreuz = ({ x, y }: { x: number; y: number }) => (
  <path d={`M${x} ${y}v6M${x - 2} ${y + 2}h4`} stroke={F.trim} strokeWidth="1.3" strokeLinecap="round" />
)

/** Ein Palmwedel, nach rechts zeigend; `seite` spiegelt, `w` hebt ihn an. */
function Wedel({ seite, w, l, f, s }: { seite: number; w: number; l: number; f: string; s: string }) {
  return (
    <g transform={`scale(${seite} 1) rotate(${-w})`}>
      <path
        d={`M0 0C${l * 0.3} ${-l * 0.3} ${l * 0.72} ${-l * 0.26} ${l} ${l * 0.14}C${l * 0.68} ${-l * 0.02} ${l * 0.32} ${l * 0.06} 0 2.2Z`}
        fill={f}
      />
      <path
        d={`M0 1.2C${l * 0.3} ${-l * 0.14} ${l * 0.7} ${-l * 0.1} ${l} ${l * 0.14}`}
        stroke={s}
        strokeWidth="0.8"
        fill="none"
        strokeLinecap="round"
      />
      {[0.32, 0.5, 0.68, 0.84].map((k) => (
        <path
          key={k}
          d={`M${l * k} ${-l * 0.1 + l * 0.12 * k * k}l${l * 0.05} ${l * 0.12}`}
          stroke={s}
          strokeWidth="0.7"
          strokeLinecap="round"
        />
      ))}
    </g>
  )
}

function Palme({
  x,
  y,
  h = 30,
  s = 1,
  neig = 4,
}: {
  x: number
  y: number
  h?: number
  s?: number
  neig?: number
}) {
  const kx = neig * 0.7
  const punkt = (u: number) => ({
    x: 2 * (1 - u) * u * neig + u * u * kx,
    y: 2 * (1 - u) * u * (-h / 2) + u * u * -h,
  })
  const hell = '#7aa374'
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0.6" rx="4" ry="1.2" fill={F.grasS} />
      <path
        d={`M-2 0Q${neig - 0.4} ${-h / 2} ${kx - 1.2} ${-h}h2.4Q${neig + 2.8} ${-h / 2} 2 0z`}
        fill={F.holz}
      />
      <path
        d={`M0.4 0Q${neig + 1.4} ${-h / 2} ${kx + 0.2} ${-h}h1Q${neig + 2.8} ${-h / 2} 2 0z`}
        fill={F.holzS}
      />
      {[0.12, 0.26, 0.4, 0.54, 0.68, 0.82].map((u) => {
        const q = punkt(u)
        return (
          <path
            key={u}
            d={`M${q.x - 1.8} ${q.y}q1.9 1.1 3.9 0`}
            stroke="#5c3b28"
            strokeWidth="0.7"
            fill="none"
            strokeLinecap="round"
          />
        )
      })}
      <g transform={`translate(${kx} ${-h})`}>
        <Wedel seite={1} w={40} l={13} f={F.blattS} s="#36573c" />
        <Wedel seite={-1} w={40} l={13} f={F.blattS} s="#36573c" />
        <Wedel seite={1} w={78} l={11} f={F.blattS} s="#36573c" />
        <Wedel seite={1} w={8} l={17} f={F.blatt} s={F.blattS} />
        <Wedel seite={-1} w={8} l={17} f={F.blatt} s={F.blattS} />
        <circle cx="-1.8" cy="2.2" r="1.9" fill={F.holzS} />
        <circle cx="1.6" cy="2.6" r="1.9" fill={F.holz} />
        <circle cx="0" cy="3.8" r="1.7" fill={F.holzS} />
        <Wedel seite={1} w={-28} l={14} f={hell} s={F.blatt} />
        <Wedel seite={-1} w={-28} l={14} f={hell} s={F.blatt} />
        <Wedel seite={-1} w={70} l={11} f={F.blatt} s={F.blattS} />
      </g>
    </g>
  )
}

/** Nipa-Hütte auf Stelzen, die wirklich auf dem Boden stehen (auch hinten rechts). */
function NipaHuette({
  x,
  boden,
  b = 18,
  h = 9,
  t = 6,
  stelze = 9,
}: {
  x: number
  boden: number
  b?: number
  h?: number
  t?: number
  stelze?: number
}) {
  const dy = t * TIEFE
  const fl = boden - stelze
  const y = fl - h
  const r = h + 2
  const wand = '#dcbf86'
  const wandS = '#c2a067'
  const dach = '#c9a160'
  const dachS = '#a8843f'
  return (
    <g>
      <ellipse
        cx={x + b / 2 + t / 2}
        cy={boden - dy / 2}
        rx={b / 2 + t}
        ry={dy / 2 + 1.4}
        fill="#000"
        opacity="0.08"
      />
      {/* hintere Stelze */}
      <rect x={x + b + t - 2.6} y={fl - dy} width="1.8" height={stelze} rx="0.6" fill={F.holzS} />
      {[x + 0.4, x + b / 2 - 1, x + b - 2.4].map((sx) => (
        <rect key={sx} x={sx} y={fl} width="2" height={stelze} rx="0.6" fill={F.holz} />
      ))}
      <Quader x={x - 1} y={fl - 1.6} b={b + 2} h={2} t={t} f={F.holz} s={F.holzS} o="#a77653" />
      <Quader x={x} y={y} b={b} h={h - 1.6} t={t} f={wand} s={wandS} />
      {Array.from({ length: Math.floor(b / 2.4) }, (_, i) => (
        <path key={i} d={`M${x + 1.6 + i * 2.4} ${y + 0.5}v${h - 2.6}`} stroke="#c9a96f" strokeWidth="0.55" />
      ))}
      {[0.3, 0.6].map((k) => (
        <path
          key={k}
          d={`M${x + b + t * k} ${y - dy * k + 0.5}v${h - 2.6}`}
          stroke="#ad8c55"
          strokeWidth="0.55"
        />
      ))}
      <rect x={x + 2.5} y={y + 2} width={b * 0.24} height={h - 3.6} rx="0.4" fill={F.holzS} />
      <rect x={x + b * 0.56} y={y + 2} width={b * 0.28} height={h * 0.38} rx="0.4" fill={F.holzS} />
      <path d={`M${x + b * 0.54} ${y + 2.2 + h * 0.38}h${b * 0.32}`} stroke={F.holz} strokeWidth="0.9" />
      <Giebel x={x} y={y} b={b} r={r} t={t} f={dach} s={dachS} />
      {[0.3, 0.55, 0.78].map((k) => {
        const halb = (b / 2 + 2) * (1 - k)
        return (
          <path
            key={k}
            d={`M${x + b / 2 - halb + 0.6} ${y - r * k}h${2 * halb - 1.2}`}
            stroke="#b08a4c"
            strokeWidth="0.7"
            strokeDasharray="1.6 1.2"
          />
        )
      })}
      {[0.25, 0.5, 0.75].map((u) => {
        const vx = x + b + 2 - u * (b / 2 + 2) // entlang der Dachkante
        const vy = y - u * r
        return (
          <path
            key={u}
            d={`M${vx} ${vy}l${t} ${-dy}`}
            stroke="#8f6d33"
            strokeWidth="0.6"
            strokeLinecap="round"
          />
        )
      })}
      <path d={`M${x + 0.8} ${y}h${b - 1.6}`} stroke="#b08a4c" strokeWidth="1.2" strokeLinecap="round" />
      {/* Leiter */}
      <path
        d={`M${x + b * 0.18} ${fl + 0.4}l-3 ${stelze - 0.4}M${x + b * 0.18 + 3} ${fl + 0.4}l-3 ${stelze - 0.4}`}
        stroke={F.holz}
        strokeWidth="0.9"
      />
      {[0.3, 0.6].map((k) => (
        <path key={k} d={`M${x + b * 0.18 - 3 * k} ${fl + stelze * k}h3`} stroke={F.holz} strokeWidth="0.8" />
      ))}
    </g>
  )
}

const Dampf = ({ x, y }: { x: number; y: number }) => (
  <g stroke={F.rauch} strokeWidth="1.6" fill="none" strokeLinecap="round" className="dampf">
    <path d={`M${x} ${y}q-3-4 0-8q3-4 0-8`} />
    <path d={`M${x + 6} ${y + 1}q-3-4 0-8q3-4 0-8`} />
    <path d={`M${x + 12} ${y}q-3-4 0-8q3-4 0-8`} />
  </g>
)

const Rauch = ({ x, y }: { x: number; y: number }) => (
  <g className="rauch" fill={F.rauch}>
    <circle cx={x} cy={y} r="3" />
    <circle cx={x + 4} cy={y - 5} r="4" />
    <circle cx={x + 9} cy={y - 11} r="5" />
  </g>
)

/** Schüssel mit Zierstreifen; Inhalt als children (liegt auf der Suppenfläche). */
function Schale({
  id,
  cx,
  cy,
  r,
  suppe,
  children,
}: {
  id: string
  cx: number
  cy: number
  r: number
  suppe: string
  children?: ReactNode
}) {
  const h = r * 0.78
  const koerper = `M${cx - r} ${cy}A${r} ${h} 0 0 0 ${cx + r} ${cy}Z`
  return (
    <g>
      <rect x={cx - r * 0.35} y={cy + h - 2} width={r * 0.7} height="3.5" rx="1" fill={F.wandS} />
      <clipPath id={id}>
        <path d={koerper} />
      </clipPath>
      <path d={koerper} fill={F.wand} />
      <g clipPath={`url(#${id})`}>
        <rect x={cx - r} y={cy} width={2 * r} height={h + 2} fill={F.wandS} />
        <ellipse cx={cx - r * 0.2} cy={cy - h * 0.06} rx={r * 0.9} ry={h * 0.98} fill={F.wand} />
        <rect x={cx - r} y={cy + h * 0.32} width={2 * r} height={r * 0.1} fill={F.teal} />
        <rect x={cx - r} y={cy + h * 0.32 + r * 0.13} width={2 * r} height={r * 0.05} fill={F.dach} />
      </g>
      <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.24} fill={F.wandS} />
      <ellipse cx={cx} cy={cy + 0.4} rx={r * 0.86} ry={r * 0.18} fill={suppe} />
      {children}
    </g>
  )
}

/* ------------------------------------------------------------------ */
/* Wahrzeichen (viewBox 0 0 80 64)                                      */
/* ------------------------------------------------------------------ */

const WAHRZEICHEN: Record<string, { name: string | [string, string]; bild: ReactNode }> = {
  Jaro: {
    name: 'Jaro Cathedral',
    bild: (
      <>
        <Sockel />
        {/* freistehender Glockenturm */}
        <Quader x={9} y={22} b={12} h={34} t={5} f={F.stein} s={F.steinS} />
        <path d="M9 33h12M9 44h12" stroke={F.steinS} strokeWidth="1.2" />
        <Bogen x={13} y={24} b={4} h={7} f={F.trim} />
        <Bogen x={13} y={35} b={4} h={7} f={F.trim} />
        <Helm x={9} y={22} b={12} r={10} t={5} />
        <Kreuz x={17.5} y={6} />
        {/* Kathedrale */}
        <Quader x={29} y={33} b={34} h={23} t={9} f={F.wand} s={F.wandS} />
        <Giebel x={29} y={33} b={34} r={14} t={9} />
        <Streifen x={29} y={33.5} b={34} />
        <circle cx="46" cy="25" r="3" fill={F.glas} stroke={F.trim} strokeWidth="1" />
        <Bogen x={41.5} y={46} b={9} h={10} f={F.trim} />
        <Bogen x={33} y={40} b={4} h={8} />
        <Bogen x={55} y={40} b={4} h={8} />
        <Kreuz x={46} y={12} />
      </>
    ),
  },
  Molo: {
    name: 'Pancit Molo',
    bild: (
      <>
        <Sockel />
        {/* gotische Kirche mit zwei Spitztürmen */}
        <Quader x={18} y={36} b={16} h={20} t={7} f={F.wand} s={F.wandS} />
        <Giebel x={18} y={36} b={16} r={9} t={7} />
        <Quader x={9} y={26} b={9} h={30} t={4} f={F.wand} s={F.wandS} />
        <Quader x={34} y={26} b={9} h={30} t={4} f={F.wand} s={F.wandS} />
        <Helm x={9} y={26} b={9} r={15} t={4} />
        <Helm x={34} y={26} b={9} r={15} t={4} />
        <Streifen x={9} y={27} b={9} />
        <Streifen x={34} y={27} b={9} />
        <Bogen x={11.5} y={33} b={4} h={8} />
        <Bogen x={36.5} y={33} b={4} h={8} />
        <Bogen x={23} y={47} b={6} h={9} f={F.trim} />
        {/* Schüssel Pancit Molo */}
        <Schale id="schale-molo" cx={62} cy={44} r={12} suppe="#e8c77a">
          <ellipse cx="57.5" cy="44" rx="2.8" ry="1.8" fill={F.wand} />
          <ellipse cx="64" cy="43.6" rx="2.8" ry="1.8" fill={F.wand} />
          <ellipse cx="68" cy="45" rx="1.8" ry="1.2" fill={F.wand} />
          <circle cx="61" cy="45.6" r="0.9" fill={F.blatt} />
          <circle cx="66.5" cy="46" r="0.9" fill={F.blatt} />
        </Schale>
        <Dampf x={56} y={37} />
      </>
    ),
  },
  'La Paz': {
    name: 'La Paz Batchoy',
    bild: (
      <>
        <Sockel art="stein" breit={30} />
        <Schale id="schale-batchoy" cx={40} cy={32} r={24} suppe="#e2ad5a">
          <path
            d="M22 32q3-2.4 6 0t6 0t6 0t6 0t6 0t6 0"
            stroke="#f4dc9c"
            strokeWidth="1.8"
            fill="none"
            strokeLinecap="round"
          />
          <ellipse cx="31" cy="31" rx="5" ry="2.6" fill={F.wand} />
          <ellipse cx="31" cy="30.8" rx="2" ry="1.3" fill={F.gelb} />
          <path d="M42 29.5l5-1.5 4 2.2-4.4 1.8z" fill={F.holz} />
          <path d="M48 32.6l4-1 3 1.6-3 1.2z" fill={F.terra} />
          <circle cx="38" cy="33.4" r="1" fill={F.blatt} />
          <circle cx="54" cy="31" r="1" fill={F.blatt} />
          <circle cx="25" cy="32.6" r="1" fill={F.blatt} />
          <circle cx="44" cy="34" r="0.9" fill="#c38a5c" />
        </Schale>
        <path d="M58 30l10-12" stroke={F.wandS} strokeWidth="3" strokeLinecap="round" />
        <Dampf x={30} y={22} />
      </>
    ),
  },
  Mandurriao: {
    name: 'Esplanade',
    bild: (
      <>
        <Sockel art="wasser" />
        <Quader x={8} y={45} b={58} h={4} t={8} f={F.steinS} s="#b39f78" o={F.stein} />
        <path
          d="M10 45V39M20 45V39M30 45V39M40 45V39M50 45V39M60 45V39M9 39h53"
          stroke={F.trim}
          strokeWidth="1.2"
        />
        <Palme x={20} y={42} h={30} />
        <Palme x={58} y={42} h={24} s={0.9} neig={-3} />
        <path d="M40 42V15" stroke={F.trim} strokeWidth="1.8" />
        <path d="M36 15h8l-1.5 5h-5z" fill={F.trim} />
        <rect x="37.4" y="16" width="5.2" height="3.4" fill={F.gelb} />
        <circle cx="40" cy="17.6" r="6" fill={F.gelb} opacity="0.2" />
      </>
    ),
  },
  Arevalo: {
    name: ['Blumen von Arevalo', 'Arevalo flowers'],
    bild: (
      <>
        <Sockel />
        {/* Blumenkarren */}
        <Quader x={14} y={38} b={42} h={12} t={8} f={F.teal} s={F.tealS} o={F.holz} />
        <Streifen x={14} y={43} b={42} />
        <path d="M56 46l16-4" stroke={F.holz} strokeWidth="2" strokeLinecap="round" />
        {[
          [20, 28, F.dach],
          [28, 24, F.gelb],
          [37, 27, F.rose],
          [46, 23, F.wand],
          [54, 28, F.dach],
          [24, 33, F.rose],
          [42, 33, F.gelb],
          [33, 33, F.wand],
          [51, 33, F.rose],
        ].map(([x, y, f], i) => (
          <g key={i}>
            <path d={`M${x} ${y}v${38 - (y as number)}`} stroke={F.blatt} strokeWidth="1.2" />
            {[0, 72, 144, 216, 288].map((w) => (
              <circle
                key={w}
                cx={(x as number) + 2.6 * Math.cos((w * Math.PI) / 180)}
                cy={(y as number) + 2.6 * Math.sin((w * Math.PI) / 180)}
                r="2.2"
                fill={f as string}
              />
            ))}
            <circle cx={x as number} cy={y as number} r="1.3" fill={f === F.gelb ? F.terra : F.gelb} />
          </g>
        ))}
        {[22, 50].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="52" r="5" fill={F.trim} />
            <circle cx={cx} cy="52" r="2" fill={F.stein} />
          </g>
        ))}
      </>
    ),
  },
  Lapuz: {
    name: ['Hafen', 'Port'],
    bild: (
      <>
        <Sockel art="wasser" />
        {/* Kran */}
        <path d="M66 50V12M66 12H46M66 19l-7-7M60 12v9" stroke={F.gelb} strokeWidth="2.4" fill="none" />
        <path d="M68 50V14" stroke={F.gelbS} strokeWidth="1.4" />
        <rect x="57" y="21" width="6" height="4" fill={F.trim} />
        {/* Schiff */}
        <path d="M8 42h46l-5 9H13z" fill={F.dach} />
        <path d="M54 42l5-3-4 9-6 3z" fill={F.dachS} />
        <path d="M8 42h46l5-3H13z" fill={F.wandS} />
        <Quader x={16} y={31} b={20} h={10} t={5} f={F.wand} s={F.wandS} o={F.wand} />
        <Quader x={20} y={25} b={11} h={6} t={4} f={F.wand} s={F.wandS} o={F.wand} />
        <rect x="18.5" y="34" width="4" height="3" fill={F.glas} />
        <rect x="24.5" y="34" width="4" height="3" fill={F.glas} />
        <rect x="30.5" y="34" width="4" height="3" fill={F.glas} />
        <rect x="23" y="20" width="4" height="5" fill={F.gelb} />
        <rect x="23" y="21.5" width="4" height="1.2" fill={F.dach} />
        <Quader x={39} y={35} b={8} h={6} t={4} f={F.blau} s={F.blauS} o="#5b7aa8" />
        <Quader x={48} y={37} b={6} h={4} t={3} f={F.teal} s={F.tealS} o="#3d9599" />
        <Streifen x={9} y={45} b={42} />
      </>
    ),
  },
  'City Proper': {
    name: 'Calle Real',
    bild: (
      <>
        <Sockel art="stein" breit={36} />
        {[
          [6, 24, F.wand, F.wandS],
          [28, 18, F.ocker, F.ockerS],
          [50, 26, F.glas, '#b5d3d3'],
        ].map(([x, top, f, s], i) => {
          const xx = x as number
          const tt = top as number
          return (
            <g key={i}>
              <Quader x={xx} y={tt} b={22} h={56 - tt} t={i === 2 ? 7 : 0} f={f as string} s={s as string} />
              <rect x={xx - 1} y={tt - 2} width="24" height="3" fill={F.trim} />
              <Streifen x={xx} y={tt + 1.5} b={22} />
              <path d={`M${xx + 1} ${tt + 15}h20`} stroke={F.trim} strokeWidth="1.2" />
              <path
                d={`M${xx + 2} ${tt + 15}v-3M${xx + 8} ${tt + 15}v-3M${xx + 14} ${tt + 15}v-3M${xx + 20} ${tt + 15}v-3M${xx + 1} ${tt + 12}h20`}
                stroke={F.trim}
                strokeWidth="0.7"
              />
              {[3, 9.5, 16].map((dx) => (
                <Bogen key={dx} x={xx + dx} y={tt + 6} b={3.4} h={6} f={F.teal} />
              ))}
              {[2.5, 9, 15.5].map((dx) => (
                <Bogen key={dx} x={xx + dx} y={48} b={4.4} h={8} f={F.trim} />
              ))}
            </g>
          )
        })}
      </>
    ),
  },
  Pavia: {
    name: ['Reisfelder', 'Rice fields'],
    bild: (
      <>
        <Sockel art="gras" breit={36} />
        {[49, 53, 57].map((y, r) =>
          Array.from({ length: 9 }, (_, i) => {
            const x = 10 + i * 7 + (r % 2) * 3
            return (
              <path
                key={`${r}-${i}`}
                d={`M${x} ${y}l-1.5-4M${x} ${y}l1.5-4M${x} ${y}v-4.5`}
                stroke={r === 1 ? F.blattS : F.blatt}
                strokeWidth="1.1"
                strokeLinecap="round"
              />
            )
          }),
        )}
        {/* Nipa-Hütte auf Stelzen */}
        <NipaHuette x={42} boden={56} b={18} h={10} t={6} stelze={9} />
        <Palme x={20} y={46} h={30} />
      </>
    ),
  },
  'Santa Barbara': {
    name: ['Kirche & Golfplatz', 'Church & golf course'],
    bild: (
      <>
        <Sockel />
        <path d="M44 55q14-12 30-2" fill="#b4ca8c" />
        <path d="M62 48V22" stroke={F.trim} strokeWidth="1.3" />
        <path d="M62 22l11 4-11 4z" fill={F.dach} />
        <ellipse cx="57" cy="50" rx="2" ry="0.9" fill={F.trim} />
        <circle cx="53" cy="51" r="1.3" fill={F.wand} />
        <Quader x={8} y={30} b={28} h={26} t={8} f={F.ocker} s={F.ockerS} />
        <Giebel x={8} y={30} b={28} r={13} t={8} f={F.terra} s={F.terraS} />
        <Streifen x={8} y={30.5} b={28} />
        <Bogen x={18} y={46} b={8} h={10} f={F.trim} />
        <circle cx="22" cy="39" r="2.6" fill={F.glas} stroke={F.trim} strokeWidth="0.8" />
        <Kreuz x={22} y={10} />
      </>
    ),
  },
  Cabatuan: {
    name: 'Tinu-om',
    bild: (
      <>
        <Sockel art="stein" breit={32} />
        {/* Bilao (geflochtenes Tablett) */}
        <ellipse cx="40" cy="50" rx="30" ry="6.5" fill={F.ockerS} />
        <ellipse cx="40" cy="48.5" rx="28" ry="5.5" fill={F.ocker} />
        <path d="M16 48.5h48M20 46h40M20 51h40" stroke={F.ockerS} strokeWidth="0.6" strokeDasharray="2 2" />
        {[
          [27, -4],
          [52, 5],
        ].map(([x, d]) => (
          <g key={x} transform={`translate(${x} 0) rotate(${d} 0 48)`}>
            <path d="M-12 48q-1-17 12-21q13 4 12 21z" fill={F.blatt} />
            <path d="M0 27q13 4 12 21h-5q1-14-7-21z" fill={F.blattS} />
            <path d="M-8 40q8 3 16 0M-10 45q10 3 20 0" stroke={F.blattS} strokeWidth="0.9" fill="none" />
            <path d="M-11.5 43q11.5 3 23 0" stroke={F.holz} strokeWidth="1.6" fill="none" />
            <path d="M0 27q-3-4 1-7" stroke={F.blatt} strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </g>
        ))}
        <Dampf x={34} y={21} />
      </>
    ),
  },
  Janiuay: {
    name: ['Alter Friedhof', 'Old cemetery'],
    bild: (
      <>
        <Sockel art="stein" breit={32} />
        {/* breite Treppe */}
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={24 + i * 2}
            y={53 - i * 3}
            width={32 - i * 4}
            height="3"
            fill={i % 2 ? F.steinS : F.stein}
          />
        ))}
        {/* Tor mit Spitzbögen */}
        <Quader x={20} y={22} b={40} h={22} t={6} f={F.stein} s={F.steinS} />
        <path d="M20 22l20-10 20 10z" fill={F.steinS} />
        <path d="M33 44V33q7-10 14 0v11z" fill={F.trim} />
        <path d="M23 40v-6q3-5 6 0v6zM51 40v-6q3-5 6 0v6z" fill="#cdbd98" />
        <path d="M20 26h40" stroke={F.steinS} strokeWidth="1" />
        <Kreuz x={40} y={4} />
        {/* Zinnen */}
        {[21, 28, 49, 56].map((x) => (
          <rect key={x} x={x} y="18" width="3" height="4" fill={F.stein} />
        ))}
      </>
    ),
  },
  Passi: {
    name: ['Zuckerrohr', 'Sugarcane'],
    bild: (
      <>
        <Sockel />
        {/* Karren voller Zuckerrohr */}
        <Quader x={34} y={38} b={28} h={9} t={7} f={F.holz} s={F.holzS} o="#a77653" />
        <Streifen x={34} y={41} b={28} />
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            d={`M${33 + i * 1.5} ${36 - i * 1.6}h32`}
            stroke={i % 2 ? '#9db36a' : '#86a058'}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        ))}
        <circle cx="42" cy="50" r="5.5" fill={F.trim} />
        <circle cx="42" cy="50" r="2" fill={F.stein} />
        <circle cx="58" cy="50" r="5.5" fill={F.trim} />
        <circle cx="58" cy="50" r="2" fill={F.stein} />
        {/* Zuckerrohr-Feld */}
        {[8, 13, 18, 23, 28].map((x, i) => (
          <g key={x}>
            <path
              d={`M${x} 56V${18 + (i % 2) * 7}`}
              stroke={i % 2 ? '#9db36a' : '#86a058'}
              strokeWidth="2.4"
            />
            <path
              d={`M${x - 1.2} 46h2.4M${x - 1.2} 38h2.4M${x - 1.2} 30h2.4`}
              stroke={F.blattS}
              strokeWidth="1"
            />
            <path
              d={`M${x} ${20 + (i % 2) * 7}q-7 1-9 8M${x} ${23 + (i % 2) * 7}q7 0 9 7`}
              stroke={i % 2 ? F.blatt : F.blattS}
              strokeWidth="1.6"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        ))}
      </>
    ),
  },
  Oton: {
    name: ['Goldmaske von Oton', 'Oton gold mask'],
    bild: (
      <>
        <Sockel art="stein" breit={26} />
        {/* Sockel im Museum */}
        <Quader x={24} y={44} b={28} h={12} t={7} f={F.wand} s={F.wandS} o={F.stein} />
        <Streifen x={24} y={47} b={28} />
        <path d="M27 14h24v7q0 18-12 22q-12-4-12-22z" fill={F.gelb} />
        <path d="M39 14h12v7q0 18-12 22z" fill={F.gelbS} />
        <path d="M30 24q3.5-2.6 7 0q-3.5 2.6-7 0zM41 24q3.5-2.6 7 0q-3.5 2.6-7 0z" fill={F.holzS} />
        <path d="M37.5 28q1.5 6 3 0" stroke={F.holzS} strokeWidth="1" fill="none" />
        <path d="M34 36q5 3 10 0" stroke={F.holzS} strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <path d="M28 17h22" stroke="#f1d792" strokeWidth="1.3" />
      </>
    ),
  },
  Tigbauan: {
    name: ['Fischerei', 'Fishing'],
    bild: (
      <>
        <Sockel art="wasser" />
        {/* Fischfalle aus Bambus */}
        <path d="M10 54V30M18 54V26M26 54V30M34 54V26" stroke={F.holz} strokeWidth="1.8" />
        <path d="M9 34h26M9 42h26" stroke={F.ocker} strokeWidth="1.3" />
        {/* springender Fisch */}
        <g transform="translate(55 30) rotate(-25)">
          <path d="M-12 0q8-8 19 0q-11 8-19 0z" fill={F.blau} />
          <path d="M-12 0q8 8 19 0z" fill={F.blauS} />
          <path d="M7 0l6-5v10z" fill={F.blauS} />
          <circle cx="-7" cy="-1" r="1.1" fill={F.wand} />
          <path d="M-2-4q2 4 0 8" stroke={F.glas} strokeWidth="0.9" fill="none" />
        </g>
        <path
          d="M46 50q4-6 8 0M60 48q3-4 6 0"
          stroke={F.wand}
          strokeWidth="1.4"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="50" cy="45" r="1" fill={F.wand} />
        <circle cx="63" cy="43" r="1.3" fill={F.wand} />
      </>
    ),
  },
  Guimbal: {
    name: ['Strand & Bangka', 'Beach & bangka'],
    bild: (
      <>
        <Sockel art="sand" />
        {/* Auslegerboot */}
        <path d="M18 52h46" stroke={F.holz} strokeWidth="1.6" />
        <path d="M14 46h48l-6 6H20z" fill={F.wand} />
        <path d="M14 46h48l4-3H18z" fill={F.wandS} />
        <rect x="16" y="47.5" width="44" height="1.4" fill={F.teal} />
        <rect x="17" y="49.4" width="42" height="0.8" fill={F.dach} />
        <path d="M26 46l-3 6M50 46l3 6" stroke={F.holz} strokeWidth="1.1" />
        <path d="M38 44V18" stroke={F.holz} strokeWidth="1.5" />
        <path d="M38 19l13 20H38z" fill={F.gelb} />
        <path d="M38 19l13 20h-4z" fill={F.gelbS} />
        <Palme x={68} y={52} h={32} s={0.9} neig={-4} />
      </>
    ),
  },
  'Miag-ao': {
    name: 'Miag-ao Church',
    bild: (
      <>
        <Sockel breit={37} />
        <Quader x={4} y={20} b={14} h={36} t={5} f={F.ocker} s={F.ockerS} o="#ecd09b" />
        <Quader x={6} y={14} b={10} h={6} t={4} f={F.ocker} s={F.ockerS} o="#ecd09b" />
        <Quader x={18} y={30} b={42} h={26} t={9} f="#ebcf96" s={F.ockerS} />
        <Giebel x={18} y={30} b={42} r={13} t={9} f={F.ocker} s={F.ockerS} />
        <Quader x={60} y={27} b={12} h={29} t={4} f={F.ocker} s={F.ockerS} o="#ecd09b" />
        <Streifen x={18} y={31} b={42} />
        <Bogen x={33} y={44} b={12} h={12} f={F.trim} />
        {/* Kokospalme als Relief */}
        <path d="M39 42V30" stroke={F.holzS} strokeWidth="1.6" />
        <path
          d="M39 30q-6-2-9 2M39 30q6-2 9 2M39 30q-3-4-7-4M39 30q3-4 7-4"
          stroke={F.blatt}
          strokeWidth="1.6"
          fill="none"
        />
        <Bogen x={9} y={25} b={4} h={7} f={F.trim} />
        <Bogen x={9} y={38} b={4} h={7} f={F.trim} />
        <Bogen x={64} y={33} b={4} h={7} f={F.trim} />
        <Kreuz x={39} y={12} />
      </>
    ),
  },
  'San Joaquin': {
    name: 'Campo Santo',
    bild: (
      <>
        <Sockel />
        <Quader x={14} y={50} b={50} h={5} t={8} f={F.stein} s={F.steinS} o="#f3e9d4" />
        <Quader x={20} y={45} b={38} h={5} t={7} f={F.stein} s={F.steinS} o="#f3e9d4" />
        <Quader x={26} y={24} b={26} h={21} t={6} f={F.wand} s={F.wandS} />
        <path d="M26 24q13-15 26 0z" fill={F.wand} />
        <Streifen x={26} y={24} b={26} />
        <Bogen x={35} y={34} b={8} h={11} f={F.trim} />
        <circle cx="39" cy="18" r="2.2" fill={F.ocker} />
        <path d="M29 30v10M49 30v10" stroke={F.ocker} strokeWidth="2" />
        <Kreuz x={39} y={4} />
        <Kreuz x={9} y={44} />
        <Kreuz x={71} y={44} />
      </>
    ),
  },
  Jordan: {
    name: ['Guimaras-Mangos', 'Guimaras mangoes'],
    bild: (
      <>
        <Sockel />
        {/* Holzkiste */}
        <Quader x={16} y={38} b={40} h={16} t={9} f={F.holz} s={F.holzS} o="#6d4630" />
        <path d="M16 43.5h40M16 49h40" stroke={F.holzS} strokeWidth="1" />
        <Streifen x={16} y={40} b={40} />
        {[
          [24, 33, -15],
          [36, 32, 10],
          [48, 33, -5],
          [30, 27, 20],
          [43, 27, -20],
          [56, 30, 8],
        ].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
            <path d="M-8 0q0-7 8-7q9 0 8 6q-1 6-8 6q-8 0-8-5z" fill={F.gelb} />
            <path d="M8-1q-1 6-8 6q-8 0-8-5q5 3 16-1z" fill={F.gelbS} />
            <path d="M4-5q2 1 2 3" stroke="#f3d58a" strokeWidth="1.2" fill="none" strokeLinecap="round" />
          </g>
        ))}
      </>
    ),
  },
  Buenavista: {
    name: 'Roca Encantada',
    bild: (
      <>
        <Sockel art="wasser" />
        <path d="M12 53q2-16 13-21q14-5 25 0q13 5 17 21z" fill={F.steinS} />
        <path d="M40 30q16 3 27 23H50q2-14-10-23z" fill="#a8946d" />
        <path d="M20 46q6-5 11-4M47 40q5 2 8 7" stroke="#a8946d" strokeWidth="1.2" fill="none" />
        <Quader x={27} y={21} b={18} h={11} t={6} f={F.wand} s={F.wandS} />
        <Giebel x={27} y={21} b={18} r={8} t={6} />
        <Streifen x={27} y={21.5} b={18} />
        <rect x="30" y="26" width="4" height="5" fill={F.glas} />
        <rect x="38" y="26" width="4" height="5" fill={F.glas} />
        <Palme x={60} y={42} h={18} s={0.8} />
      </>
    ),
  },
  'Nueva Valencia': {
    name: ['Guisi-Leuchtturm', 'Guisi lighthouse'],
    bild: (
      <>
        <Sockel />
        <path d="M30 56l2-36h14l2 36z" fill={F.wand} />
        <path d="M39 20h7l2 36h-9z" fill={F.wandS} />
        <path d="M31.3 32h15.4M30.6 44h16.8" stroke={F.dach} strokeWidth="3" />
        <path d="M30 20h18v-3H30z" fill={F.trim} />
        <rect x="33" y="10" width="12" height="7" fill={F.gelb} />
        <path d="M33 13.5h12" stroke={F.trim} strokeWidth="0.8" />
        <path d="M31 10l8-6 8 6z" fill={F.dach} />
        <path d="M46 11l24-7v16z" fill={F.gelb} opacity="0.3" />
        <Bogen x={37} y={48} b={4} h={8} f={F.trim} />
      </>
    ),
  },
  Bacolod: {
    name: 'MassKara',
    bild: (
      <>
        <Sockel breit={24} />
        <path d="M40 56V44" stroke={F.holz} strokeWidth="2.4" />
        {[F.dach, F.gelb, F.teal, F.blau, F.terra, F.gelb, F.dach].map((f, i) => (
          <path
            key={i}
            d="M0 0q-4.5-14 0-25q4.5 11 0 25z"
            fill={f}
            transform={`translate(40 25) rotate(${-54 + i * 18})`}
          />
        ))}
        <circle cx="40" cy="31" r="15" fill={F.wand} />
        <path d="M40 16a15 15 0 0 1 0 30a12 15 0 0 0 0-30z" fill={F.wandS} opacity="0.6" />
        <circle cx="40" cy="31" r="15" fill="none" stroke={F.gelb} strokeWidth="2.2" />
        <path
          d="M30 28q3.5-4 7 0M43 28q3.5-4 7 0"
          stroke={F.trim}
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M31 35q9 9 18 0q-9 3.5-18 0z" fill={F.dach} />
        <path d="M33 36.4h14" stroke={F.wand} strokeWidth="1.2" />
        <circle cx="28.5" cy="33" r="2.2" fill={F.rose} />
        <circle cx="51.5" cy="33" r="2.2" fill={F.rose} />
      </>
    ),
  },
  Talisay: {
    name: 'The Ruins',
    bild: (
      <>
        <Sockel />
        <Quader x={10} y={24} b={52} h={32} t={8} f={F.stein} s={F.steinS} o="#f1e6cf" />
        {[13, 30, 47].map((x) => (
          <g key={x}>
            <Bogen x={x} y={42} b={10} h={14} f="#f6f0e2" />
            <Bogen x={x} y={28} b={10} h={10} f="#f6f0e2" />
          </g>
        ))}
        <path d="M10 40h52" stroke={F.steinS} strokeWidth="1.8" />
        <path d="M10 24h52" stroke={F.steinS} strokeWidth="1" />
        <path
          d="M64 24q5 9 2 18M12 24q-3 9 1 14"
          stroke={F.blatt}
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="66" cy="30" r="1.6" fill={F.blatt} />
      </>
    ),
  },
  Silay: {
    name: ['Ahnenhäuser', 'Ancestral houses'],
    bild: (
      <>
        <Sockel breit={36} />
        {/* unten Stein, oben Holz mit Capiz-Fenstern */}
        <Quader x={10} y={42} b={52} h={14} t={9} f={F.stein} s={F.steinS} />
        {[15, 32, 49].map((x) => (
          <Bogen key={x} x={x} y={47} b={7} h={9} f={F.trim} />
        ))}
        <Quader x={7} y={27} b={58} h={15} t={9} f={F.holz} s={F.holzS} />
        {[10, 21, 32, 43, 54].map((x) => (
          <g key={x}>
            <rect x={x} y="30" width="9" height="9" fill="#f3ead6" />
            <path d={`M${x} 34.5h9M${x + 4.5} 30v9`} stroke={F.holz} strokeWidth="0.6" />
          </g>
        ))}
        <path d="M65 27l9-5-11-9-4 3z" fill={F.dachS} />
        <path d="M3 28l12-12h44l7 12z" fill={F.dach} />
        <Streifen x={7} y={41} b={58} />
      </>
    ),
  },
  Victorias: {
    name: ['Zuckermühle', 'Sugar mill'],
    bild: (
      <>
        <Sockel />
        <Quader x={10} y={34} b={40} h={22} t={9} f={F.stein} s={F.steinS} />
        <path d="M10 34l10-8v8l10-8v8l10-8v8l10-8v8z" fill={F.terra} />
        <path d="M50 34l9-5v-6l-9 3z" fill={F.terraS} />
        <Streifen x={10} y={35} b={40} />
        <rect x="15" y="42" width="7" height="6" fill={F.glas} />
        <rect x="27" y="42" width="7" height="6" fill={F.glas} />
        <rect x="39" y="42" width="7" height="6" fill={F.glas} />
        <rect x="58" y="12" width="8" height="44" fill={F.steinS} />
        <rect x="62" y="12" width="4" height="44" fill="#ad9870" />
        <rect x="58" y="16" width="8" height="2.4" fill={F.dach} />
        <rect x="58" y="19" width="8" height="1.2" fill={F.gelb} />
        <Rauch x={64} y={8} />
      </>
    ),
  },
  Cadiz: {
    name: ['Fischerhafen', 'Fishing port'],
    bild: (
      <>
        <Sockel art="wasser" breit={33} />
        {/* Steg */}
        <path d="M14 50h40l4-3H18z" fill={F.holz} />
        <path d="M14 50h40v2.4H14z" fill={F.holzS} />
        {[18, 30, 42, 52].map((x) => (
          <rect key={x} x={x} y="52" width="2" height="5" fill={F.holzS} />
        ))}
        {/* Fischkisten */}
        <Quader x={20} y={41} b={10} h={7} t={4} f={F.terra} s={F.terraS} />
        <Quader x={32} y={43} b={9} h={5} t={4} f={F.blau} s={F.blauS} />
        <path d="M21.5 41q2-2.4 4 0q-2 2.4-4 0zM26 40.6q2-2.4 4 0q-2 2.4-4 0z" fill="#c9d5d6" />
        {/* Laterne */}
        <path d="M50 47V24" stroke={F.trim} strokeWidth="1.4" />
        <path d="M50 24h4" stroke={F.trim} strokeWidth="1.2" />
        <rect x="52.4" y="25" width="3.2" height="4.6" rx="0.8" fill={F.gelb} />
        {/* Boot am Steg */}
        <path d="M58 54q8 3 17-3l-3 0q-6 2-14 1z" fill={F.wand} />
        <path d="M58 54q8 3 17-3" stroke={F.teal} strokeWidth="1.4" fill="none" />
        <path d="M66 51V40l6 9z" fill={F.wandS} />
      </>
    ),
  },
  Sagay: {
    name: 'Carbin Reef',
    bild: (
      <>
        <Sockel art="wasser" breit={34} />
        {/* Sandbank mitten im Meer */}
        <ellipse cx="38" cy="52" rx="20" ry="4.2" fill={F.sandS} />
        <ellipse cx="38" cy="51" rx="19" ry="3.6" fill={F.sand} />
        <ellipse cx="38" cy="54" rx="26" ry="5" fill="none" stroke="#b7dcd9" strokeWidth="1.2" />
        {/* Hütte auf Stelzen */}
        <path d="M44 50v-8M54 50v-8" stroke={F.holzS} strokeWidth="1.4" />
        <path d="M42 42h14l-7-7z" fill={F.ockerS} />
        <path d="M42 42h7v-7z" fill={F.ocker} />
        {/* Wegweiser */}
        <path d="M27 50V36" stroke={F.holz} strokeWidth="1.6" />
        <path d="M27 37h10l2 2-2 2H27z" fill={F.wand} stroke={F.holzS} strokeWidth="0.6" />
        {/* Seestern */}
        <path
          d="M34 50.5l1 -2 1 2 2 .3-1.5 1.4.4 2-1.9-1-1.9 1 .4-2-1.5-1.4z"
          fill={F.terra}
          transform="translate(-2 -1)"
        />
      </>
    ),
  },
  Sipalay: {
    name: ['Abendsonne', 'Sunset'],
    bild: (
      <>
        <Sockel art="sand" breit={32} />
        {/* Sonne hinter dem Meer */}
        <clipPath id="sipalay-sonne">
          <rect x="0" y="0" width="80" height="47" />
        </clipPath>
        <circle cx="42" cy="47" r="15" fill={F.gelb} opacity="0.85" clipPath="url(#sipalay-sonne)" />
        <path d="M14 47h52" stroke={F.wasserS} strokeWidth="2.2" />
        <path d="M22 50h36" stroke={F.wasser} strokeWidth="1.6" />
        <path d="M30 44h24M33 41h18" stroke="#f3d890" strokeWidth="0.9" />
        <Palme x={18} y={55} h={30} s={0.9} neig={6} />
      </>
    ),
  },
  'Roxas City': {
    name: ['Meeresfrüchte', 'Seafood'],
    bild: (
      <>
        <Sockel art="sand" breit={30} />
        {/* flacher Flechtkorb (bilao) */}
        <ellipse cx="40" cy="49" rx="27" ry="8" fill={F.ockerS} />
        <ellipse cx="40" cy="46.5" rx="27" ry="8" fill={F.ocker} />
        <ellipse cx="40" cy="46.5" rx="22" ry="5.8" fill="none" stroke={F.ockerS} strokeWidth="0.8" />
        <ellipse cx="40" cy="46.5" rx="16" ry="4" fill="none" stroke={F.ockerS} strokeWidth="0.6" />
        {/* Muscheln */}
        {[
          [24, 45, -12],
          [56, 46, 14],
          [50, 49.5, 4],
        ].map(([x, y, w], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${w})`}>
            <path d="M-5 1q5-9 10 0z" fill={F.wand} stroke={F.steinS} strokeWidth="0.6" />
            <path d="M0 1v-6M-2.6 1l-1-4.6M2.6 1l1-4.6" stroke={F.steinS} strokeWidth="0.5" />
          </g>
        ))}
        {/* Garnelen */}
        {[
          [31, 49.5, 0],
          [46, 42.5, 180],
        ].map(([x, y, w], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${w})`}>
            <path d="M-6 0q1-6 7-5q5 1 4 5q-1 2-3 1q0-3-3-3q-3 0-3 2z" fill={F.terra} />
            <path d="M-2-4.2v3M1-4.5v3" stroke={F.terraS} strokeWidth="0.6" />
          </g>
        ))}
        {/* Krabbe obenauf */}
        <g transform="translate(40 36)">
          <path
            d="M-9 1l-5-4M-9 3l-6-1M9 1l5-4M9 3l6-1"
            stroke={F.dachS}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path d="M-7-3q-6-7-2-10q0 4 3 5zM7-3q6-7 2-10q0 4-3 5z" fill={F.dach} />
          <ellipse cx="0" cy="1" rx="10" ry="6.5" fill={F.dach} />
          <path d="M-8 0q8-5 16 0" stroke="#b9505b" strokeWidth="1.2" fill="none" />
          <circle cx="-3" cy="-4.6" r="1.3" fill={F.trim} />
          <circle cx="3" cy="-4.6" r="1.3" fill={F.trim} />
        </g>
      </>
    ),
  },
  'La Carlota': {
    name: ['Zuckerrohr', 'Sugarcane'],
    bild: (
      <>
        <Sockel breit={34} />
        {/* Zuckerrohrfeld */}
        {[14, 20, 26, 32, 38, 44].map((x, i) => (
          <g key={x}>
            <path d={`M${x} 55V${22 + (i % 3) * 3}`} stroke={F.blatt} strokeWidth="2.2" />
            <path
              d={`M${x} 55V${22 + (i % 3) * 3}`}
              stroke={F.blattS}
              strokeWidth="2.2"
              strokeDasharray="0.8 5"
            />
            <path
              d={`M${x} ${26 + (i % 3) * 3}q-6-3-9 1M${x} ${30 + (i % 3) * 3}q6-4 9 0M${x} ${37 + (i % 3) * 3}q-5-2-8 2`}
              stroke={F.blatt}
              strokeWidth="1.4"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        ))}
        {/* Karren mit geschnittenem Rohr */}
        <path d="M50 46h22v5H50z" fill={F.holz} />
        <path d="M50 46h22v1.6H50z" fill={F.holzS} />
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            d={`M49 ${44.5 - i * 1.6}h24`}
            stroke={i % 2 ? F.blattS : '#b8a35a'}
            strokeWidth="1.6"
          />
        ))}
        <circle cx="55" cy="53" r="3.6" fill={F.holzS} />
        <circle cx="55" cy="53" r="1.2" fill={F.holz} />
        <circle cx="67" cy="53" r="3.6" fill={F.holzS} />
        <circle cx="67" cy="53" r="1.2" fill={F.holz} />
      </>
    ),
  },
  'San Carlos': {
    name: ['Fähre nach Cebu', 'Ferry to Cebu'],
    bild: (
      <>
        <Sockel art="wasser" breit={34} />
        {/* Rumpf */}
        <path d="M14 46h50l-5 9H19z" fill={F.wand} />
        <path d="M14 46h50l-1 2H15z" fill={F.wandS} />
        <path d="M17.5 51h43" stroke={F.blau} strokeWidth="2.2" />
        {/* Aufbauten */}
        <rect x="22" y="36" width="32" height="10" rx="1.5" fill={F.wand} />
        <rect x="22" y="36" width="32" height="2" fill={F.teal} />
        {[25, 31, 37, 43, 49].map((x) => (
          <rect key={x} x={x} y="40" width="3.5" height="3" rx="0.6" fill={F.glas} />
        ))}
        <rect x="28" y="29" width="18" height="7" rx="1.5" fill={F.wand} />
        <rect x="31" y="31" width="12" height="2.4" rx="0.6" fill={F.glas} />
        {/* Schornstein */}
        <path d="M47 29v-7h5v14h-5z" fill={F.dach} />
        <path d="M47 24h5" stroke={F.gelb} strokeWidth="1.4" />
        <Rauch x={50} y={17} />
        <path d="M8 57q3-1.6 6 0M66 56q3-1.6 6 0" stroke="#e6f3f2" strokeWidth="1.1" fill="none" />
      </>
    ),
  },
  Pontevedra: {
    name: ['Capiz-Muscheln', 'Capiz shells'],
    bild: (
      <>
        <Sockel art="sand" breit={30} />
        {/* Fenster mit Capiz-Scheiben */}
        <rect x="20" y="16" width="40" height="34" rx="2" fill={F.holz} />
        <rect x="22.5" y="18.5" width="35" height="29" fill="#f4ecd8" />
        {[0, 1, 2, 3, 4].map((r) =>
          [0, 1, 2, 3, 4, 5].map((c) => (
            <rect
              key={`${r}-${c}`}
              x={23 + c * 5.8}
              y={19 + r * 5.7}
              width="5"
              height="4.9"
              fill={(r + c) % 3 === 0 ? '#efe3c6' : '#f8f2e4'}
            />
          )),
        )}
        <path d="M40 18.5v29M22.5 33h35" stroke={F.holz} strokeWidth="1.6" />
        {/* lose Muscheln im Sand */}
        {[
          [16, 54, -10],
          [64, 55, 12],
          [56, 57, -4],
        ].map(([x, y, w], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${w})`}>
            <ellipse cx="0" cy="0" rx="4" ry="3.2" fill="#f7f0e0" stroke={F.steinS} strokeWidth="0.6" />
            <path
              d="M-2.4 -1.2q2.4 1 4.8 0M-2.8 0.8q2.8 1 5.6 0"
              stroke="#e4d6b6"
              strokeWidth="0.5"
              fill="none"
            />
          </g>
        ))}
      </>
    ),
  },
  Bago: {
    name: ['Flussbrücke', 'River bridge'],
    bild: (
      <>
        <Sockel art="wasser" breit={35} />
        {/* Ufer links und rechts */}
        <path d="M5 56q4-8 14-8h3v10H5z" fill={F.gras} />
        <path d="M75 56q-4-8-14-8h-3v10h17z" fill={F.gras} />
        {/* Bogenbrücke */}
        <path d="M14 40h52v4H14z" fill={F.stein} />
        <path d="M14 43.4h52" stroke={F.steinS} strokeWidth="1.2" />
        <path d="M22 44v12h6v-4q12-10 24 0v4h6V44z" fill={F.stein} />
        <path d="M28 52q12-10 24 0" stroke={F.steinS} strokeWidth="1.2" fill="none" />
        {/* Geländer */}
        <path d="M14 36h52M14 36v4M66 36v4" stroke={F.trim} strokeWidth="1.1" />
        {[20, 26, 32, 38, 44, 50, 56, 62].map((x) => (
          <path key={x} d={`M${x} 36v4`} stroke={F.trim} strokeWidth="0.8" />
        ))}
        <Palme x={10} y={50} h={24} />
      </>
    ),
  },
  Himamaylan: {
    name: ['Mangroven', 'Mangroves'],
    bild: (
      <>
        <Sockel art="wasser" breit={34} />
        {[
          [22, 40, 12],
          [42, 34, 15],
          [60, 42, 11],
        ].map(([x, y, r], i) => (
          <g key={i}>
            {/* Stelzwurzeln */}
            {[-6, -3, 0, 3, 6].map((d) => (
              <path
                key={d}
                d={`M${x} ${y + 8}q${d * 0.6} 4 ${d * 1.2} ${56 - y - 8}`}
                stroke={F.holzS}
                strokeWidth="1.1"
                fill="none"
                strokeLinecap="round"
              />
            ))}
            <path d={`M${x} ${y + 9}V${y + 2}`} stroke={F.holz} strokeWidth="1.8" />
            <ellipse cx={x} cy={y} rx={r} ry={r * 0.62} fill={F.blattS} />
            <ellipse cx={x - r * 0.2} cy={y - r * 0.15} rx={r * 0.8} ry={r * 0.45} fill={F.blatt} />
          </g>
        ))}
      </>
    ),
  },
  Kabankalan: {
    name: ['Reisernte', 'Rice harvest'],
    bild: (
      <>
        <Sockel breit={34} />
        {/* Garbenbündel: unten gespreizt, in der Mitte gebunden, oben hängende Ähren */}
        {[16, 29].map((x) => (
          <g key={x}>
            {[-4, -2, 0, 2, 4].map((d) => (
              <path
                key={d}
                d={`M${x + d * 1.1} 55Q${x + d * 0.15} 44 ${x + d * 0.9} 32q${d * 0.6 + (d >= 0 ? 2 : -2)} -1 ${d * 0.6 + (d >= 0 ? 3.5 : -3.5)} 4`}
                stroke={d % 4 === 0 ? F.gelbS : F.gelb}
                strokeWidth="1.3"
                fill="none"
                strokeLinecap="round"
              />
            ))}
            <path d={`M${x - 2.6} 45h5.2`} stroke={F.holz} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        ))}
        {/* Reissäcke */}
        {[
          [46, 50],
          [58, 50],
          [52, 41],
        ].map(([x, y], i) => (
          <g key={i}>
            <rect x={x - 6} y={y - 4} width="12" height="9" rx="3.5" fill={F.wand} />
            <path d={`M${x - 6} ${y + 2.5}h12`} stroke={F.wandS} strokeWidth="1.4" />
            <path d={`M${x - 3} ${y - 0.5}h6`} stroke={F.teal} strokeWidth="1.1" />
          </g>
        ))}
      </>
    ),
  },
  Escalante: {
    name: ['Auslegerboot', 'Outrigger boat'],
    bild: (
      <>
        <Sockel art="wasser" breit={35} />
        {/* Ausleger */}
        <path d="M10 53h60" stroke={F.holzS} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M24 46l-6 7M56 46l6 7" stroke={F.holz} strokeWidth="1.3" />
        <path d="M24 46l-10 7M56 46l10 7" stroke={F.holz} strokeWidth="1" />
        {/* Rumpf */}
        <path d="M14 44q26 8 52 0l-3 6q-23 5-46 0z" fill={F.wand} />
        <path d="M15.5 47q24.5 6 49 0" stroke={F.teal} strokeWidth="1.6" fill="none" />
        <path d="M15 44q25 7.5 50 0" stroke={F.dach} strokeWidth="1.1" fill="none" />
        {/* Mast und Segel */}
        <path d="M40 46V16" stroke={F.holz} strokeWidth="1.4" />
        <path d="M41 18q14 12 4 26H41z" fill={F.ocker} />
        <path d="M41 25h7M41 33h9" stroke={F.ockerS} strokeWidth="0.8" />
      </>
    ),
  },
  Pilar: {
    name: ['Bucht', 'Bay'],
    bild: (
      <>
        <Sockel art="wasser" breit={35} />
        {/* Landzungen links und rechts */}
        <path d="M5 56q0-14 12-18q8 2 10 12q-2 5-8 6z" fill={F.blatt} />
        <path d="M5 56q2-9 10-12q6 1 8 8" fill={F.blattS} opacity="0.45" />
        <path d="M75 56q0-10-9-13q-7 1-9 9q2 4 8 5z" fill={F.blatt} />
        {/* kleines Boot in der Bucht */}
        <path d="M33 50q7 3 14 0l-1.5 3h-11z" fill={F.wand} />
        <path d="M34 51.2q6 2 12 0" stroke={F.dach} strokeWidth="0.9" fill="none" />
        <path d="M40 50v-9" stroke={F.holz} strokeWidth="0.9" />
        <path d="M40.5 41.5l6 7h-6z" fill={F.wand} />
        <circle cx="58" cy="20" r="5" fill={F.gelb} opacity="0.85" />
      </>
    ),
  },
  Mambusao: {
    name: ['Bambushain', 'Bamboo grove'],
    bild: (
      <>
        <Sockel breit={33} />
        {[18, 24, 31, 38, 46, 53, 60].map((x, i) => {
          const top = 12 + ((i * 7) % 11)
          const neig = i % 2 ? 2 : -2
          return (
            <g key={x}>
              <path
                d={`M${x} 55Q${x + neig * 0.3} 35 ${x + neig} ${top}`}
                stroke={i % 3 ? F.blatt : F.grasS}
                strokeWidth="2"
                fill="none"
              />
              {[0.35, 0.6, 0.8].map((t) => (
                <path
                  key={t}
                  d={`M${x + neig * t - 1.4} ${55 - (55 - top) * t}h2.8`}
                  stroke={F.blattS}
                  strokeWidth="0.9"
                />
              ))}
              <path
                d={`M${x + neig} ${top + 2}q-5 1-7 5M${x + neig} ${top + 4}q5 0 7 4M${x + neig * 0.8} ${top + 12}q-4 0-6 4`}
                stroke={F.blatt}
                strokeWidth="1.3"
                fill="none"
                strokeLinecap="round"
              />
            </g>
          )
        })}
      </>
    ),
  },
  Sigma: {
    name: ['Wasserfall', 'Waterfall'],
    bild: (
      <>
        <Sockel art="wasser" breit={33} />
        {/* Felsen */}
        <path d="M14 54q-2-24 10-32q8-4 12 2v30z" fill={F.steinS} />
        <path d="M66 54q2-22-9-30q-8-3-11 3v27z" fill={F.steinS} />
        <path d="M18 50q0-16 8-24" stroke={F.stein} strokeWidth="2" fill="none" strokeLinecap="round" />
        {/* fallendes Wasser */}
        <path d="M36 24h10v28H36z" fill={F.wasser} />
        <path d="M38.5 25v26M41 25v27M43.5 25v26" stroke="#e6f3f2" strokeWidth="0.9" />
        <ellipse cx="41" cy="53" rx="9" ry="2.6" fill="#e6f3f2" opacity="0.9" />
        {/* Grün oben */}
        <ellipse cx="24" cy="22" rx="9" ry="4.5" fill={F.blatt} />
        <ellipse cx="58" cy="24" rx="8" ry="4" fill={F.blatt} />
        <ellipse cx="41" cy="22.5" rx="7" ry="2.6" fill={F.blattS} />
      </>
    ),
  },
  Dao: {
    name: ['Hängebrücke', 'Hanging bridge'],
    bild: (
      <>
        <Sockel art="wasser" breit={35} />
        <path d="M5 56v-6q4-6 10-6v12zM75 56v-6q-4-6-10-6v12z" fill={F.gras} />
        {/* Pfosten */}
        <path d="M13 44V28M67 44V28" stroke={F.holz} strokeWidth="2.2" />
        {/* Tragseile */}
        <path d="M13 28q27 16 54 0" stroke={F.trim} strokeWidth="1" fill="none" />
        {/* Laufsteg */}
        <path d="M13 44q27 8 54 0" stroke={F.holz} strokeWidth="2.4" fill="none" />
        {Array.from({ length: 11 }, (_, i) => {
          const x = 17.5 + i * 4.5
          const t = (x - 13) / 54
          const yo = 28 + 16 * 4 * t * (1 - t) * 0.5
          const yu = 44 + 8 * 4 * t * (1 - t) * 0.5
          return <path key={i} d={`M${x} ${yo}V${yu}`} stroke={F.trim} strokeWidth="0.6" />
        })}
      </>
    ),
  },
  Dumarao: {
    name: ['Hügelland', 'Hill country'],
    bild: (
      <>
        <Sockel breit={35} />
        <path d="M6 55q10-22 22-20t20 4q10-14 26 16z" fill={F.grasS} />
        <path d="M10 55q12-16 24-12t18 2q10-8 22 10z" fill={F.gras} />
        <path d="M14 55q8-8 18-6" stroke={F.grasS} strokeWidth="1" fill="none" />
        <Palme x={20} y={46} h={18} />
        <Palme x={66} y={50} h={12} />
        {/* Hütte am Hang */}
        <NipaHuette x={46} boden={50} b={10} h={6} t={4} stelze={4} />
      </>
    ),
  },
  Panay: {
    name: 'Dakong Lingganay',
    bild: (
      <>
        <Sockel art="stein" breit={26} />
        {/* Holzgestell */}
        <path d="M17 56l6-40M63 56l-6-40" stroke={F.holz} strokeWidth="3.4" strokeLinecap="round" />
        <path d="M17 56l6-40" stroke={F.holzS} strokeWidth="1.2" strokeLinecap="round" />
        <rect x="15" y="12" width="50" height="6" rx="1.5" fill={F.holz} />
        <rect x="15" y="16" width="50" height="2" fill={F.holzS} />
        {/* große Glocke */}
        <rect x="37.5" y="18" width="5" height="4" fill={F.trim} />
        <path d="M27 48q0-6 3-12q1-14 10-14t10 14q3 6 3 12z" fill={F.gelbS} />
        <path d="M30 36q1-14 10-14q-6 4-6 16q-1 6-1 10h-6q0-6 3-12z" fill={F.gelb} />
        <path d="M26 48h28v2.6H26z" fill={F.gelbS} />
        <path d="M29.5 38h21" stroke="#9c7622" strokeWidth="0.9" />
        <path d="M28 44h24" stroke="#9c7622" strokeWidth="0.9" />
        <circle cx="40" cy="53" r="2.4" fill={F.trim} />
      </>
    ),
  },
}

export function Wahrzeichen({
  ort,
  className = '',
  style,
}: {
  ort: string
  className?: string
  style?: CSSProperties
}) {
  const w = WAHRZEICHEN[ort]
  if (!w) return null // lieber nichts als ein erfundenes Wahrzeichen
  return (
    <figure className={`wahrzeichen ${className}`} style={style}>
      <svg viewBox="0 0 80 64" aria-hidden="true">
        {weich(w.bild)}
      </svg>
      <figcaption>{typeof w.name === 'string' ? w.name : tx(...w.name)}</figcaption>
    </figure>
  )
}

/* ------------------------------------------------------------------ */
/* Deko am Straßenrand (viewBox 0 0 64 48)                              */
/* ------------------------------------------------------------------ */

const KleinerSockel = ({ breit = 22 }: { breit?: number }) => (
  <g>
    <ellipse cx="32" cy="45.5" rx={breit} ry="3.4" fill={F.grasS} />
    <ellipse cx="32" cy="43.5" rx={breit} ry="3.4" fill={F.gras} />
  </g>
)

const DEKO: ReactNode[] = [
  // Palmen
  <>
    <KleinerSockel />
    <Palme x={24} y={44} h={34} />
    <Palme x={42} y={44} h={24} s={0.85} neig={-3} />
  </>,
  // Sari-sari-Laden
  <>
    <KleinerSockel breit={26} />
    <Quader x={12} y={22} b={34} h={22} t={8} f={F.wand} s={F.wandS} />
    <path d="M48 22l8-4.4-4-11-8 4.4z" fill={F.tealS} />
    <path d="M10 22h38l-4-11H14z" fill={F.teal} />
    <Streifen x={10} y={22} b={38} />
    <rect x="16" y="26" width="26" height="9" fill={F.trim} />
    {[18, 23, 28, 33, 38].map((x, i) => (
      <rect
        key={x}
        x={x}
        y="28.5"
        width="3"
        height="3.5"
        fill={[F.dach, F.gelb, F.wand, F.terra, F.blau][i]}
      />
    ))}
    <path d="M16 35h26v2H16z" fill={F.holz} />
  </>,
  // Tricycle in Jeepney-Farben
  <>
    <ellipse cx="32" cy="45" rx="24" ry="2.6" fill={F.grasS} opacity="0.6" />
    <path d="M10 21h24v17H10z" fill={F.teal} />
    <path d="M34 21l3-2v17l-3 2z" fill={F.tealS} />
    <path d="M8 21q14-8 28 0z" fill={F.trim} />
    <rect x="13" y="24" width="10" height="6" rx="1" fill={F.glas} />
    <rect x="10" y="32" width="24" height="1.6" fill={F.gelb} />
    <rect x="10" y="34.1" width="24" height="0.9" fill={F.dach} />
    <path d="M50 40L46.6 25" stroke={F.trim} strokeWidth="2" strokeLinecap="round" />
    <path d="M44.4 25.4l4.6-1.2" stroke={F.trim} strokeWidth="1.8" strokeLinecap="round" />
    <path d="M36 35.5h12.4l1.6-4.6c-3-1.4-8-1.6-12.4-0.4z" fill={F.dach} />
    <path d="M44 35.5h4.4l1.6-4.6c-1.6-0.6-3.6-0.9-5.4-1z" fill={F.dachS} />
    <rect x="35.4" y="29.4" width="6.4" height="2" rx="1" fill={F.trim} />
    <circle cx="48.8" cy="28.6" r="1.6" fill={F.gelb} />
    {[16, 50].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy="40" r="5" fill={F.trim} />
        <circle cx={cx} cy="40" r="1.9" fill={F.stein} />
      </g>
    ))}
  </>,
  // Bananenstaude
  <>
    <KleinerSockel breit={17} />
    <path d="M29.6 44V19h4.8v25z" fill="#93ab62" />
    <path d="M32.4 44V19h2v25z" fill="#7d9852" />
    <path d="M30 26h4M30 32h4M30 38h4" stroke="#7d9852" strokeWidth="0.7" />
    {/* hintere Blätter */}
    <path d="M32 21C24 12 13 13 8 19C15 18 24 19 32 23Z" fill={F.blattS} />
    <path d="M32 21C24 12 13 13 8 19" stroke="#36573c" strokeWidth="0.7" fill="none" />
    <path d="M14 15.4l1.4 3M20 14.4l0.6 3.4" stroke="#36573c" strokeWidth="0.6" />
    <path d="M33 20C38 6 48 5 53 9C46 10 38 14 33 22Z" fill={F.blattS} />
    {/* vordere Blätter */}
    <path d="M33 23C42 15 54 17 58 25C50 22 41 23 33 26Z" fill={F.blatt} />
    <path d="M33 24.4C42 18 52 19 58 25" stroke="#8fb487" strokeWidth="0.8" fill="none" />
    <path d="M44 19.6l-0.6 3.4M51 20.4l-1.6 3" stroke={F.blattS} strokeWidth="0.7" />
    <path d="M31 25C25 21 15 25 12 33C19 28 25 28 31 29Z" fill={F.blatt} />
    <path d="M31 26.4C24 24 16 27 12 33" stroke="#8fb487" strokeWidth="0.8" fill="none" />
    <path d="M33 21C33 10 38 4 43 3C40 9 37 15 34 23Z" fill="#7aa374" />
    <path d="M33.6 21C34 11 38 6 43 3" stroke={F.blatt} strokeWidth="0.7" fill="none" />
    {/* Bananenstaude mit Blüte */}
    <path d="M30 27q3 1 3 6q-1 5-4 6q-3-3-2-8q1-3 3-4z" fill={F.gelb} />
    <path d="M30 27q3 1 3 6q-1 5-4 6q2-4 1-12z" fill={F.gelbS} />
    <path d="M28.4 30q1 1 3 0.4M28 34q1.4 1 3.6 0.2" stroke={F.gelbS} strokeWidth="0.6" fill="none" />
    <path d="M28.6 40.4q-1.6 1.6-1 4.2q2.4-0.6 2.6-3z" fill={F.dach} />
  </>,
  // Wasserbüffel mit Reiher
  <>
    <KleinerSockel breit={25} />
    <ellipse cx="32" cy="43.4" rx="18" ry="2" fill="#000" opacity="0.08" />
    {/* hintere Beine */}
    <rect x="20.5" y="33" width="3.4" height="10" rx="1.5" fill="#57524c" />
    <rect x="40.5" y="33" width="3.4" height="10" rx="1.5" fill="#57524c" />
    {/* Schwanz */}
    <path d="M13.6 27q-2.6 5-1.4 10" stroke="#6b665f" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    <ellipse cx="12.4" cy="37.4" rx="1.1" ry="1.8" fill="#4d4944" />
    {/* Körper */}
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
    <path d="M22 25q4 2 8 0M34 24.4q3 1.6 6 0" stroke="#6b665f" strokeWidth="0.7" fill="none" />
    {/* vordere Beine mit Hufen */}
    <rect x="17" y="33" width="3.6" height="10.4" rx="1.6" fill="#6f6a63" />
    <rect x="37" y="33" width="3.6" height="10.4" rx="1.6" fill="#6f6a63" />
    <rect x="17" y="41.6" width="3.6" height="1.8" rx="0.8" fill={F.trim} />
    <rect x="37" y="41.6" width="3.6" height="1.8" rx="0.8" fill={F.trim} />
    <rect x="20.5" y="41.6" width="3.4" height="1.8" rx="0.8" fill={F.trim} />
    <rect x="40.5" y="41.6" width="3.4" height="1.8" rx="0.8" fill={F.trim} />
    {/* Kopf */}
    <path
      d="M45 24C49 22 54 23.6 55.6 27.6C57 31.6 55 35 51.6 35C48.4 35 46 32.6 45.6 29.4Z"
      fill="#7d776f"
    />
    <path d="M51 34.6C54 35 56.6 32.6 55.6 28.6C55 31.6 53 33.6 50 33.8Z" fill="#67625b" />
    <ellipse cx="53.6" cy="32.4" rx="2.6" ry="2" fill="#5a554f" />
    <circle cx="53" cy="32.2" r="0.45" fill={F.trim} />
    <circle cx="54.6" cy="32.4" r="0.45" fill={F.trim} />
    <ellipse cx="46.6" cy="25.4" rx="2.4" ry="1.2" fill="#67625b" transform="rotate(-20 46.6 25.4)" />
    <circle cx="51" cy="27" r="0.9" fill={F.trim} />
    <circle cx="51.3" cy="26.7" r="0.3" fill={F.wand} />
    {/* Hörner */}
    <path d="M48.6 23.4C44 21.6 41.6 17.6 43.4 13.6C44.4 17 47 19.6 51.4 21.6Z" fill={F.stein} />
    <path d="M48.6 23.4C45 21.8 43 19 43.4 13.6C44 17.6 46.4 20.6 50.4 22.4Z" fill={F.steinS} />
    <path d="M52.4 22C56 20 57 16.4 55.4 13C55.2 16.6 53.6 19 50.6 20.6Z" fill={F.steinS} />
    {/* Reiher auf dem Rücken */}
    <path
      d="M27 18.4C26 15.6 27.6 13 30.4 13.2C32.6 13.4 33.6 15.4 32.6 17.6C31.6 19 29 19.4 27 18.4Z"
      fill={F.wand}
    />
    <path d="M27 18.4C29 19.2 31.4 18.8 32.6 17.6C31 18 29 18 27.6 17.2Z" fill={F.wandS} />
    <path
      d="M31.6 13.6C32 11.6 33 10.6 34.4 10.6"
      stroke={F.wand}
      strokeWidth="1.4"
      fill="none"
      strokeLinecap="round"
    />
    <path d="M34.4 10.4l2.8 0.6-2.8 0.6z" fill={F.gelb} />
    <circle cx="34.2" cy="10.6" r="0.35" fill={F.trim} />
  </>,
  // Nipa-Hütte
  <>
    <KleinerSockel breit={25} />
    <NipaHuette x={14} boden={44.5} b={24} h={11} t={7} stelze={9} />
  </>,
  // Mangobaum
  <>
    <KleinerSockel breit={18} />
    <ellipse cx="32" cy="43.4" rx="12" ry="2" fill="#000" opacity="0.08" />
    <path d="M30 44C30.6 38 30.6 33 29.6 28H34.4C33.4 33 33.4 38 34 44Z" fill={F.holz} />
    <path d="M32.4 44C32.8 38 32.8 33 32.4 28H34.4C33.4 33 33.4 38 34 44Z" fill={F.holzS} />
    <path d="M31 32l-6-5.4M33 30.6l6-5" stroke={F.holz} strokeWidth="2.2" strokeLinecap="round" />
    {/* Laubkrone in drei Tönen */}
    <circle cx="20.5" cy="22" r="9.5" fill={F.blattS} />
    <circle cx="43.5" cy="22" r="9.5" fill="#3f6444" />
    <circle cx="36" cy="25.6" r="8.6" fill="#3f6444" />
    <circle cx="31" cy="14.6" r="11" fill={F.blatt} />
    <circle cx="24" cy="25" r="7.6" fill={F.blatt} />
    <circle cx="27" cy="10.6" r="5.4" fill="#79a274" />
    <circle cx="18.6" cy="18.6" r="4" fill="#79a274" />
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
        stroke="#36573c"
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
        <path d={`M${x} ${y - 3.4}v1`} stroke={F.blattS} strokeWidth="0.6" />
        <ellipse cx={x} cy={y} rx="2.1" ry="2.9" fill={F.gelb} />
        <path d={`M${x + 0.6} ${y - 2.6}a2.1 2.9 0 0 1 0 5.6a1.2 2.9 0 0 0 0-5.6z`} fill={F.gelbS} />
        <circle cx={x - 0.7} cy={y - 1.1} r="0.55" fill="#f1d78f" />
      </g>
    ))}
  </>,
  // Bougainvillea
  <>
    <KleinerSockel breit={20} />
    <ellipse cx="32" cy="43.4" rx="15" ry="2" fill="#000" opacity="0.08" />
    <path d="M14 44C14 31 21 22 32 21C43 22 50 31 50 44Z" fill={F.blattS} />
    <path d="M16 44C16 33 22 25 31 24C39 25 44 32 44 44Z" fill={F.blatt} />
    <path d="M20 33C21 28 25 25 29 24.6C26 27 23 30 22 34Z" fill="#79a274" />
    {[
      [19, 37],
      [24, 30],
      [31, 26.4],
      [39, 28.6],
      [45, 36],
      [28, 35],
      [37, 38.6],
      [23, 41],
      [42, 31],
      [33, 31.4],
    ].map(([x, y], i) => {
      const f = i % 3 === 0 ? F.dach : F.rose
      return (
        <g key={i}>
          <circle cx={x - 1.3} cy={y + 0.6} r="1.8" fill={f} />
          <circle cx={x + 1.3} cy={y + 0.6} r="1.8" fill={f} />
          <circle cx={x} cy={y - 1} r="1.8" fill={f} />
          <circle cx={x - 0.4} cy={y - 1.3} r="0.6" fill="#e6b1bd" />
          <circle cx={x} cy={y + 0.2} r="0.45" fill={F.wand} />
        </g>
      )
    })}
  </>,
]

export function Deko({ nummer, style }: { nummer: number; style?: CSSProperties }) {
  return (
    <svg className="deko" viewBox="0 0 64 48" aria-hidden="true" style={style}>
      {weich(DEKO[nummer % DEKO.length])}
    </svg>
  )
}
