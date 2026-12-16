// Kleine Bilder am Straßenrand der Jeepney-Route: Wahrzeichen der Orte und Alltags-Deko.
// Stil wie der Jeepney: flache Flächen, mintfarbene Fenster, dunkle Zierleisten, gelb-weinrote
// Streifen. Gebäude bekommen eine schattige Seitenfläche (halb 2D, halb 3D), alles steht auf
// einem kleinen Sockel wie ein Diorama.
import type { CSSProperties, ReactNode } from 'react'

export const F = {
  wand: '#fbf6ea',
  wandS: '#e0d4ba',
  stein: '#ecdfc4',
  steinS: '#c8b48d',
  ocker: '#e3c182',
  ockerS: '#c19a57',
  dach: '#9b2f3a',
  dachS: '#74212b',
  teal: '#1b7a7f',
  tealS: '#125a5e',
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
  holzS: '#664029',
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
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d={`M-1.8 0Q${neig} ${-h / 2} ${kx - 1.1} ${-h}h2.2Q${neig + 2.6} ${-h / 2} 1.8 0z`}
        fill={F.holz}
      />
      <path
        d={`M0.6 0Q${neig + 2} ${-h / 2} ${kx + 1.1} ${-h}`}
        stroke={F.holzS}
        strokeWidth="1.2"
        fill="none"
      />
      <g transform={`translate(${kx} ${-h})`}>
        <path d="M0 0C-5-7-13-6-17 1C-11-2-6-1 0 1Z" fill={F.blattS} />
        <path d="M0 0C5-7 13-6 17 1C11-2 6-1 0 1Z" fill={F.blattS} />
        <path d="M0 0C-7-3-13 1-15 8C-10 3-5 2 0 1Z" fill={F.blatt} />
        <path d="M0 0C7-3 13 1 15 8C10 3 5 2 0 1Z" fill={F.blatt} />
        <path d="M0 0C-2-6 2-11 6-12C3-8 2-4 0 0Z" fill={F.blatt} />
        <circle cx="-1.6" cy="2" r="1.8" fill={F.holzS} />
        <circle cx="1.4" cy="2.4" r="1.8" fill={F.holz} />
      </g>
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
        <rect x={cx + r * 0.35} y={cy} width={r} height={h + 2} fill={F.wandS} opacity="0.7" />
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

const WAHRZEICHEN: Record<string, { name: string; bild: ReactNode }> = {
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
    name: 'Blumen von Arevalo',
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
    name: 'Hafen',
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
    name: 'Reisfelder',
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
        <path d="M44 46V36M60 46V36M50 46V37" stroke={F.holzS} strokeWidth="1.6" />
        <Quader x={42} y={27} b={18} h={9} t={6} f="#d8b77d" s="#b9955c" />
        <rect x="48" y="29" width="6" height="7" fill={F.holzS} />
        <Giebel x={42} y={27} b={18} r={10} t={6} f="#c9a160" s="#a6823f" />
        <Palme x={20} y={46} h={30} />
      </>
    ),
  },
  'Santa Barbara': {
    name: 'Kirche & Golfplatz',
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
  Passi: {
    name: 'Zuckerrohr',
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
    name: 'Goldmaske von Oton',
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
    name: 'Fischerei',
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
    name: 'Strand & Bangka',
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
    name: 'Guimaras-Mangos',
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
    name: 'Guisi-Leuchtturm',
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
    name: 'Ahnenhäuser',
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
    name: 'Zuckermühle',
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
        {w.bild}
      </svg>
      <figcaption>{w.name}</figcaption>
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
    <Palme x={26} y={44} h={34} />
    <Palme x={42} y={44} h={24} s={0.85} neig={-3} />
  </>,
  // Sari-sari-Laden
  <>
    <KleinerSockel breit={26} />
    <Quader x={12} y={22} b={34} h={22} t={8} f={F.wand} s={F.wandS} />
    <path d="M48 22l7-4-3-7-4 0z" fill={F.tealS} />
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
    <path d="M37 34h12l4-7h-6" stroke={F.trim} strokeWidth="2" fill="none" strokeLinejoin="round" />
    <path d="M38 31h10v4H38z" fill={F.dach} />
    {[16, 50].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy="40" r="5" fill={F.trim} />
        <circle cx={cx} cy="40" r="1.9" fill={F.stein} />
      </g>
    ))}
  </>,
  // Bananenstaude
  <>
    <KleinerSockel breit={16} />
    <path d="M30.5 44V20h3v24z" fill="#9db36a" />
    <path d="M32 44V20h1.5v24z" fill="#86a058" />
    <path d="M32 22q-14-6-20 6q10-6 20-2z" fill={F.blatt} />
    <path d="M32 22q14-8 22 2q-10-4-22 2z" fill={F.blattS} />
    <path d="M32 24q-6-14 4-20q-2 10-2 18z" fill={F.blatt} />
    <path d="M32 30q12-2 16 10q-8-8-16-6z" fill={F.blattS} />
    <path d="M30 26q2 6 0 10q-3-2-3-6z" fill={F.gelb} />
    <path d="M30 26q2 6 0 10q-1-5 0-10z" fill={F.gelbS} />
    <circle cx="29" cy="37.5" r="1.8" fill={F.dach} />
  </>,
  // Wasserbüffel mit Reiher
  <>
    <KleinerSockel breit={24} />
    <path d="M14 26q2-5 10-5h16q8 0 8 8v6H16q-4 0-4-6z" fill="#77716a" />
    <path d="M14 30q2 5 6 5h28v-4q-10 3-34-1z" fill="#615c56" />
    <path d="M18 35v8M24 35v8M38 35v8M44 35v8" stroke="#56514c" strokeWidth="3" strokeLinecap="round" />
    <path d="M47 24q7-2 9 4q-2 7-9 5z" fill="#77716a" />
    <path
      d="M49 24q-4-6 2-8M54 24q6-4 4-9"
      stroke={F.stein}
      strokeWidth="2"
      fill="none"
      strokeLinecap="round"
    />
    <circle cx="52.5" cy="28" r="0.9" fill={F.wand} />
    <path d="M12 27q-3 4-1 9" stroke="#77716a" strokeWidth="1.4" fill="none" />
    <path d="M28 21q-1-4 2-5q3 0 3 3z" fill={F.wand} />
    <path d="M33 18l3-1" stroke={F.gelb} strokeWidth="1" />
    <path d="M29 21v2M31 21v2" stroke={F.gelbS} strokeWidth="0.7" />
  </>,
  // Nipa-Hütte
  <>
    <KleinerSockel breit={24} />
    <path d="M17 44V31M43 44V31M30 44V32" stroke={F.holzS} strokeWidth="1.8" />
    <Quader x={14} y={22} b={26} h={10} t={7} f="#d8b77d" s="#b9955c" />
    <path d="M14 26h26M14 29h26" stroke="#b9955c" strokeWidth="0.7" />
    <rect x="23" y="24" width="8" height="8" fill={F.holzS} />
    <Giebel x={14} y={22} b={26} r={13} t={7} f="#c9a160" s="#a6823f" />
    <path d="M36 44l6-9" stroke={F.holz} strokeWidth="1.4" />
  </>,
  // Mangobaum
  <>
    <KleinerSockel breit={18} />
    <path d="M30.5 44V28h3v16z" fill={F.holz} />
    <path d="M32 33l-6-5M32 31l6-5" stroke={F.holz} strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="22" cy="21" r="10" fill={F.blatt} />
    <circle cx="43" cy="21" r="10" fill={F.blattS} />
    <circle cx="32" cy="14" r="11" fill={F.blatt} />
    <circle cx="35" cy="24" r="9" fill={F.blattS} />
    {[
      [22, 25],
      [38, 16],
      [45, 26],
      [28, 11],
    ].map(([x, y]) => (
      <ellipse key={x} cx={x} cy={y} rx="2" ry="2.8" fill={F.gelb} />
    ))}
  </>,
  // Bougainvillea
  <>
    <KleinerSockel breit={20} />
    <path d="M14 44q0-20 18-22q18 2 18 22z" fill={F.blatt} />
    <path d="M32 22q18 2 18 22H38q2-14-6-22z" fill={F.blattS} />
    {[
      [20, 34],
      [26, 28],
      [34, 26],
      [41, 30],
      [45, 38],
      [30, 36],
      [38, 40],
      [22, 41],
    ].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r="3" fill={i % 3 === 0 ? F.dach : F.rose} />
    ))}
  </>,
]

export function Deko({ nummer, style }: { nummer: number; style?: CSSProperties }) {
  return (
    <svg className="deko" viewBox="0 0 64 48" aria-hidden="true" style={style}>
      {DEKO[nummer % DEKO.length]}
    </svg>
  )
}
