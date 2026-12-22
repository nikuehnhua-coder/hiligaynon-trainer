// Häuser und Läden einer philippinischen Straße in Seitenansicht, als Baukasten: ein Haus entsteht
// aus Erdgeschoss (Laden oder Wohnung), Obergeschossen (Fenster, Klimaanlage, Wäsche) und Dach.
// Ursprung = Mitte des Fußpunkts, y nach oben negativ. Alle Namen auf Schildern sind erfunden.
import { licht, mische, P, schatten } from './farben'
import { Nische } from './wz-teile'
import { DachSpuren, Plane, Vordach, WandSpuren, type FensterLage, type Spuren } from './abnutzung'
import { Block, Bogen, F, Kreuz, Person, Schatten, Streifen } from './figuren'

export { mische }
// Licht kommt von oben rechts (Sonne): Kanten unten und links im Schatten, Flächen nach rechts/oben hell
const seite = schatten
const hell = licht

export const EG = 38 // Höhe Erdgeschoss (Tür ≈ 1,3 × Mensch)
export const OG = 31 // Höhe Obergeschoss

/* ---------------- Kleinteile ---------------- */

// Kleinere Schrift ist auf dem iPhone nicht mehr lesbar: dann lieber ein Symbol oder gar nichts
const MIN_SCHRIFT = 6

const schriftGroesse = (b: number, text: string, g: number) => Math.min(g, (b - 4) / (text.length * 0.58))

/** Schrift, die sich der verfügbaren Breite anpasst; zu kleine Schrift wird weggelassen. */
export function Schrift({
  x,
  y,
  b,
  text,
  f,
  g = 7,
  schraeg = 0,
}: {
  x: number
  y: number
  b: number
  text: string
  f: string
  g?: number
  schraeg?: number
}) {
  const groesse = schriftGroesse(b, text, g)
  if (groesse < MIN_SCHRIFT - 0.6) return null
  return (
    <text
      x={x}
      y={y + groesse * 0.36}
      fontSize={groesse}
      textAnchor="middle"
      className="laden-schrift"
      fill={f}
      transform={schraeg ? `rotate(${schraeg} ${x} ${y})` : undefined}
    >
      {text}
    </text>
  )
}

export type SymbolArt =
  | 'flasche'
  | 'brot'
  | 'kreuz'
  | 'schale'
  | 'ring'
  | 'muenze'
  | 'blume'
  | 'tropfen'
  | 'reifen'
  | 'hemd'
  | 'handy'
  | 'tasche'

/** Einfaches Ladensymbol in einem Kasten von g × g, Mitte bei (x, y). */
export function LadenSymbol({
  art,
  x,
  y,
  g,
  f,
}: {
  art: SymbolArt
  x: number
  y: number
  g: number
  f: string
}) {
  const k = g / 10
  const formen: Record<SymbolArt, React.ReactElement> = {
    flasche: <path d="M-1.4 -5h2.8v2.2l1.6 1.8v6h-6v-6l1.6-1.8z" fill={f} />,
    brot: (
      <g>
        <path d="M-5 2.5c0-4 2.4-6 5-6s5 2 5 6z" fill={f} />
        <path d="M-2.4 -2l1.2 3M0.4 -2.6l1.2 3M3 -1.6l0.8 2.6" stroke="#fff" strokeWidth="0.8" />
      </g>
    ),
    kreuz: <path d="M-1.6 -5h3.2v3.4h3.4v3.2h-3.4v3.4h-3.2v-3.4h-3.4v-3.2h3.4z" fill={f} />,
    schale: (
      <g>
        <path d="M-5 -0.6h10c0 3.4-2.2 5-5 5s-5-1.6-5-5z" fill={f} />
        <path d="M-1.6 -2.4q-1-1.4 0-2.8M1.6 -2.4q1-1.4 0-2.8" stroke={f} strokeWidth="0.9" fill="none" />
      </g>
    ),
    ring: (
      <g>
        <circle cy="1.4" r="3.4" fill="none" stroke={f} strokeWidth="1.4" />
        <path d="M-1.6 -2.2l1.6-2.6 1.6 2.6z" fill={f} />
      </g>
    ),
    muenze: (
      <g>
        <circle r="4.6" fill={f} />
        <circle r="3" fill="none" stroke="#fff" strokeWidth="0.8" />
      </g>
    ),
    blume: (
      <g fill={f}>
        {[0, 72, 144, 216, 288].map((w) => (
          <circle
            key={w}
            cx={Math.cos((w * Math.PI) / 180) * 2.6}
            cy={Math.sin((w * Math.PI) / 180) * 2.6}
            r="1.9"
          />
        ))}
        <circle r="1.3" fill="#fff" />
      </g>
    ),
    tropfen: <path d="M0 -5c2 3 3.6 4.6 3.6 6.4a3.6 3.6 0 0 1 -7.2 0c0-1.8 1.6-3.4 3.6-6.4z" fill={f} />,
    reifen: (
      <g>
        <circle r="4.6" fill={f} />
        <circle r="2" fill="#fff" />
      </g>
    ),
    hemd: (
      <path
        d="M-2 -4.6l-3.4 2 1.4 2.4 1.2-0.6v5.6h5.6v-5.6l1.2 0.6 1.4-2.4-3.4-2q-1 1.2-2 1.2t-2-1.2z"
        fill={f}
      />
    ),
    handy: (
      <g>
        <rect x="-2.6" y="-4.8" width="5.2" height="9.6" rx="1" fill={f} />
        <rect x="-1.8" y="-3.6" width="3.6" height="6" fill="#fff" />
      </g>
    ),
    tasche: (
      <g>
        <path d="M-4 -1.6h8l-0.8 6h-6.4z" fill={f} />
        <path d="M-2 -1.6v-1.4a2 2 0 0 1 4 0v1.4" stroke={f} strokeWidth="0.9" fill="none" />
      </g>
    ),
  }
  return <g transform={`translate(${x} ${y}) scale(${k})`}>{formen[art]}</g>
}

/** Ladenschild: Brett mit Rand und Schrift. Ist der Name zu lang zum Lesen, steht ein Symbol darauf. */
export function Schild({
  x,
  y,
  b,
  h = 9,
  text,
  grund = F.wand,
  schrift = F.trim,
  rand,
  schraeg = 0,
  symbol,
  alt = false,
}: {
  x: number
  y: number
  b: number
  h?: number
  text: string
  grund?: string
  schrift?: string
  rand?: string
  schraeg?: number
  symbol?: SymbolArt
  /** verblasst, Schrift von Hand und etwas schief */
  alt?: boolean
}) {
  if (alt) {
    const blass = (c: string) => mische(c, P.creme.licht, 0.38)
    rand = blass(rand ?? seite(grund))
    grund = blass(grund)
    schrift = mische(schrift, grund, 0.25)
    schraeg = schraeg || (text.length % 2 ? 1.4 : -1.1)
  }
  const kipp = alt ? ((text.length % 3) - 1) * 1.8 : 0
  const lesbar = text && schriftGroesse(b - 2, text, h * 0.62) >= MIN_SCHRIFT - 0.6
  return (
    <g transform={schraeg ? `rotate(${schraeg} ${x + b / 2} ${y + h / 2})` : undefined}>
      <rect x={x} y={y} width={b} height={h} rx="1.4" fill={rand ?? seite(grund)} />
      <rect x={x + 1} y={y + 1} width={b - 2} height={h - 2} rx="1" fill={grund} />
      {lesbar ? (
        <Schrift x={x + b / 2} y={y + h / 2} b={b - 2} text={text} f={schrift} g={h * 0.62} schraeg={kipp} />
      ) : (
        symbol && <LadenSymbol art={symbol} x={x + b / 2} y={y + h / 2} g={h * 0.78} f={schrift} />
      )}
    </g>
  )
}

type FensterArt = 'jalousie' | 'schiebe' | 'gitter'

function Fenster({
  x,
  y,
  b = 13,
  h = 15,
  art,
  rahmen,
}: {
  x: number
  y: number
  b?: number
  h?: number
  art: FensterArt
  rahmen: string
}) {
  const latten = []
  if (art === 'jalousie') for (let yy = y + 2.4; yy < y + h - 1; yy += 2.4) latten.push(yy)
  const staebe = []
  if (art === 'gitter') for (let xx = x + 2.6; xx < x + b - 1; xx += 2.6) staebe.push(xx)
  return (
    <g>
      <rect x={x - 1.4} y={y - 1.4} width={b + 2.8} height={h + 2.8} fill={rahmen} />
      <rect x={x} y={y} width={b} height={h} fill={F.glas} />
      {art === 'schiebe' && <rect x={x + b / 2} y={y} width={b / 2} height={h} fill="#b9dcdb" />}
      {art === 'schiebe' && <path d={`M${x + b / 2} ${y}v${h}`} stroke={rahmen} strokeWidth="1" />}
      {latten.length > 0 && (
        <path d={latten.map((yy) => `M${x} ${yy}h${b}`).join('')} stroke="#a7cfcd" strokeWidth="0.9" />
      )}
      {staebe.length > 0 && (
        <path
          d={staebe.map((xx) => `M${xx} ${y}v${h}`).join('') + `M${x} ${y + h / 2}h${b}`}
          stroke={F.trim}
          strokeWidth="0.7"
          opacity="0.8"
        />
      )}
      <rect x={x - 2.4} y={y + h + 1.2} width={b + 4.8} height="2" fill={seite(rahmen)} />
    </g>
  )
}

function Klimaanlage({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x} y={y} width="12" height="8" rx="1" fill="#e7ebe8" />
      <rect x={x + 1.4} y={y + 1.6} width="5.4" height="4.8" rx="0.6" fill="#c3cbc7" />
      <path
        d={`M${x + 8} ${y + 2}h2.6M${x + 8} ${y + 4}h2.6M${x + 8} ${y + 6}h2.6`}
        stroke="#aeb7b3"
        strokeWidth="0.6"
      />
      <path d={`M${x + 10} ${y + 8}v3`} stroke="#9aa39f" strokeWidth="0.6" />
    </g>
  )
}

function Ventilator({ x, y, r = 4.4 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="none" stroke="#6f7c78" strokeWidth="0.8" />
      {[0, 120, 240].map((w) => (
        <ellipse
          key={w}
          cx={x}
          cy={y - r * 0.45}
          rx={r * 0.28}
          ry={r * 0.45}
          fill="#89a7a3"
          transform={`rotate(${w} ${x} ${y})`}
        />
      ))}
      <circle cx={x} cy={y} r="0.9" fill="#55625e" />
    </g>
  )
}

const KLEIDER = [F.rose, '#f6f1e4', F.blau, F.gelb, F.teal, '#e58f6d', '#9a7bb0']

/** Wäscheleine mit Kleidung. */
export function Waesche({ x, y, b, saat = 0 }: { x: number; y: number; b: number; saat?: number }) {
  const n = Math.max(2, Math.floor(b / 9))
  return (
    <g>
      <path d={`M${x} ${y}q${b / 2} 3 ${b} 0`} stroke="#6f6a60" strokeWidth="0.6" fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const xx = x + 3 + (i * (b - 6)) / n
        const yy = y + 1.2 + Math.sin((i / n) * Math.PI) * 1.4
        const f = KLEIDER[(i + saat) % KLEIDER.length]
        return (i + saat) % 3 === 0 ? (
          <path key={i} d={`M${xx} ${yy}h6l1.6 2.4-1.4 1v4.6h-6.4v-4.6l-1.4-1z`} fill={f} />
        ) : (i + saat) % 3 === 1 ? (
          <rect key={i} x={xx} y={yy} width="4.6" height="7" fill={f} />
        ) : (
          <path key={i} d={`M${xx} ${yy}h5.4v3.6l-1 4h-1.4l-0.3-3.2-0.3 3.2h-1.4l-1-4z`} fill={f} />
        )
      })}
    </g>
  )
}

/** Blaue Wasserkanister, gestapelt. */
export function Kanister({ x, n = 2 }: { x: number; n?: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const xx = x + (i % 3) * 7 - (i >= 3 ? -3.5 : 0)
        const yy = i >= 3 ? -10 : 0
        return (
          <g key={i}>
            <rect x={xx} y={yy - 10} width="6.4" height="10" rx="1.6" fill="#5b9fc7" />
            <rect x={xx + 1.8} y={yy - 12} width="2.8" height="2.4" rx="0.6" fill="#3f7aa0" />
            <rect x={xx + 0.8} y={yy - 8} width="1.4" height="6" fill="#8fc2e0" />
          </g>
        )
      })}
    </g>
  )
}

/** Plastikstuhl (Monobloc) in Seitenansicht. */
function Stuhl({ x, f = '#e9e5dc', spiegel = false }: { x: number; f?: string; spiegel?: boolean }) {
  return (
    <path
      transform={`translate(${x} 0)${spiegel ? ' scale(-1 1)' : ''}`}
      d="M-3.4 0l0.8-6h5.6l0.6 6h-1.2l-0.6-4.6h-3.6l-0.6 4.6zM-3 -6.2l-0.6-8h1.4l1 7z"
      fill={f}
    />
  )
}

function Tisch({ x, b = 10, f = '#d9534f' }: { x: number; b?: number; f?: string }) {
  return (
    <g>
      <rect x={x - b / 2} y="-8" width={b} height="1.6" fill={f} />
      <path
        d={`M${x - b / 2 + 1.4} -6.4v6.4M${x + b / 2 - 1.4} -6.4v6.4`}
        stroke={seite(f)}
        strokeWidth="1"
      />
    </g>
  )
}

/** Topfpflanze vor dem Haus. */
function Topf({ x, h = 8 }: { x: number; h?: number }) {
  return (
    <g>
      <path d={`M${x - 2.6} -4.4h5.2l-0.8 4.4h-3.6z`} fill={F.terra} />
      <ellipse cx={x} cy={-4.4 - h * 0.4} rx={h * 0.45} ry={h * 0.5} fill={F.blatt} />
      <ellipse cx={x - h * 0.15} cy={-4.4 - h * 0.55} rx={h * 0.22} ry={h * 0.24} fill={F.blattH} />
    </g>
  )
}

export function Sitzbank({ x, leute = 1, saat = 0 }: { x: number; leute?: number; saat?: number }) {
  return (
    <g>
      <rect x={x - 9} y="-7" width="18" height="2" fill={F.holz} />
      <path d={`M${x - 7} -5v5M${x + 7} -5v5`} stroke={F.holzS} strokeWidth="1.4" />
      {leute > 0 && <Person x={x - 3} f={KLEIDER[saat % 7]} hose={F.trim} sitzt />}
      {leute > 1 && <Person x={x + 5} f={KLEIDER[(saat + 3) % 7]} hose={F.blauS} sitzt />}
    </g>
  )
}

/* ---------------- Erdgeschosse ---------------- */

export type Erdgeschoss =
  | 'wohnen'
  | 'laden'
  | 'sarisari'
  | 'carinderia'
  | 'panaderia'
  | 'botika'
  | 'pfandhaus'
  | 'bank'
  | 'garage'
  | 'blumen'

export type Ware = 'allerlei' | 'wasser' | 'reifen' | 'kleider' | 'handy'

interface EgProps {
  x: number
  b: number
  f: string
  name: string
  ware: Ware
  saat: number
  rahmen: string
  /** Abnutzung: verblasste Schilder, zusammengewürfelte Stühle */
  alt?: boolean
}

function Waren({ x, y, b, h, saat }: { x: number; y: number; b: number; h: number; saat: number }) {
  const reihen = Math.max(1, Math.floor(h / 6))
  const spalten = Math.max(2, Math.floor(b / 4))
  const teile = []
  for (let r = 0; r < reihen; r++)
    for (let s = 0; s < spalten; s++)
      if ((r * 7 + s * 3 + saat) % 5 !== 0)
        teile.push(
          <rect
            key={`${r}-${s}`}
            x={x + 1 + s * (b / spalten)}
            y={y + 1 + r * 6}
            width={b / spalten - 1.2}
            height={4}
            fill={KLEIDER[(r * 3 + s + saat) % KLEIDER.length]}
          />,
        )
  return (
    <g>
      {Array.from({ length: reihen }, (_, r) => (
        <rect key={r} x={x} y={y + 5.2 + r * 6} width={b} height="0.9" fill="#6b5a48" />
      ))}
      {teile}
    </g>
  )
}

const WARE_SYMBOL: Record<Ware, SymbolArt> = {
  wasser: 'tropfen',
  reifen: 'reifen',
  kleider: 'hemd',
  handy: 'handy',
  allerlei: 'tasche',
}

function Laden({ x, b, f, name, ware, saat, rahmen, alt }: EgProps) {
  const ob = b * 0.66
  const tor = 8
  return (
    <g>
      <Schild
        alt={alt}
        x={x + 3}
        y={-EG + 1.5}
        b={b - 6}
        h={9}
        text={name}
        symbol={WARE_SYMBOL[ware]}
        grund={hell(f)}
        schrift={F.trim}
        rand={rahmen}
      />
      {/* Rolltor halb offen, dahinter der Laden */}
      <rect x={x + 4} y={-EG + 13} width={ob} height={EG - 13} fill="#3a3a35" />
      <Waren x={x + 6} y={-EG + 20} b={ob - 4} h={EG - 22} saat={saat} />
      <rect x={x + 3} y={-EG + 12} width={ob + 2} height={tor} fill="#b8b5ab" />
      <path
        d={[2, 4, 6].map((d) => `M${x + 3} ${-EG + 12 + d}h${ob + 2}`).join('')}
        stroke="#9e9b91"
        strokeWidth="0.6"
      />
      <rect x={x + 8 + ob} y={-EG + 14} width={b - ob - 12} height={EG - 14} fill={F.holzS} />
      {ware === 'wasser' && <Kanister x={x + 6} n={5} />}
      {ware === 'reifen' &&
        [0, 1, 2].map((i) => (
          <g key={i}>
            <circle cx={x + 10 + i * 9} cy={-4.4} r="4.4" fill={F.reifen} />
            <circle cx={x + 10 + i * 9} cy={-4.4} r="1.8" fill="#55605d" />
          </g>
        ))}
      {ware === 'kleider' && (
        <g>
          <path d={`M${x + 6} ${-EG + 17}h${ob - 4}`} stroke="#8a857a" strokeWidth="0.8" />
          <Waesche x={x + 6} y={-EG + 17} b={ob - 4} saat={saat} />
        </g>
      )}
      {ware === 'handy' && (
        <g>
          <rect x={x + 6} y={-12} width={ob - 4} height="12" fill="#cfe6e4" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={x + 9 + i * 6} y={-10} width="3.4" height="6" rx="0.8" fill={F.trim} />
          ))}
        </g>
      )}
    </g>
  )
}

function SariSariEG({ x, b, name, saat, rahmen, alt }: EgProps) {
  const fb = b * 0.64
  const fx = x + 4
  const fy = -EG + 13
  const fh = 15
  const staebe = []
  for (let xx = fx + 2.4; xx < fx + fb; xx += 2.8) staebe.push(xx)
  return (
    <g>
      {/* handgemaltes Schild, etwas schief */}
      <Schild
        alt={alt}
        x={x + 3}
        y={-EG + 1}
        b={b - 6}
        h={10}
        text={name}
        symbol="flasche"
        grund="#f6f1e4"
        schrift={F.dach}
        rand="#c9443f"
        schraeg={saat % 2 ? -1.5 : 1.2}
      />
      {/* Verkaufsfenster mit Gitter, Snacks hängen in Streifen */}
      <rect x={fx - 1.4} y={fy - 1.4} width={fb + 2.8} height={fh + 2.8} fill={rahmen} />
      <rect x={fx} y={fy} width={fb} height={fh} fill="#2f3a36" />
      {Array.from({ length: Math.floor(fb / 4.4) }, (_, i) => (
        <g key={i}>
          {[0, 1, 2].map((k) => (
            <rect
              key={k}
              x={fx + 1 + i * 4.4}
              y={fy + 1 + k * 3.4}
              width="3.2"
              height="2.8"
              fill={KLEIDER[(i * 2 + k + saat) % KLEIDER.length]}
            />
          ))}
        </g>
      ))}
      {Array.from({ length: Math.floor(fb / 3.2) }, (_, i) => (
        <rect
          key={i}
          x={fx + 1 + i * 3.2}
          y={fy + fh - 4.6}
          width="2.2"
          height="4.2"
          rx="0.8"
          fill={i % 3 ? '#8fb7a8' : '#c9893f'}
        />
      ))}
      <path d={staebe.map((xx) => `M${xx} ${fy}v${fh}`).join('')} stroke="#d8dedb" strokeWidth="0.7" />
      <rect x={fx - 2} y={fy + fh} width={fb + 4} height="2.6" fill={F.holz} />
      {/* Tür */}
      <rect x={x + fb + 8} y={-EG + 14} width={b - fb - 12} height={EG - 14} fill={F.holzS} />
      <Kanister x={x + fb + 9 - 12} n={1} />
      {alt && <Stuhl x={x + fb * 0.18} f={saat % 2 ? '#4f8fbf' : '#d9534f'} />}
      {saat % 2 === 0 && <Sitzbank x={x + fb * 0.45} leute={saat % 4 === 0 ? 2 : 1} saat={saat} />}
    </g>
  )
}

function CarinderiaEG({ x, b, f, name, saat, alt }: EgProps) {
  return (
    <g>
      <rect x={x + 3} y={-EG + 4} width={b - 6} height={EG - 4} fill="#3b3631" />
      {/* Plane als Vordach */}
      <path
        d={`M${x - 3} ${-EG + 12}L${x + 1} ${-EG + 3}H${x + b - 1}L${x + b + 3} ${-EG + 12}z`}
        fill={F.terra}
      />
      {Array.from({ length: 6 }, (_, i) => (
        <path
          key={i}
          d={`M${x - 3 + ((b + 6) / 6) * i} ${-EG + 12}h${(b + 6) / 12}l1 -9h${-(b + 6) / 12}z`}
          fill="#f3e9d6"
          opacity="0.85"
        />
      ))}
      <Schild
        alt={alt}
        x={x + 4}
        y={-EG - 8}
        b={b - 8}
        h={9}
        text={name}
        symbol="schale"
        grund={F.gelb}
        schrift={F.trim}
        rand={F.gelbS}
      />
      {/* Theke mit Töpfen */}
      <rect x={x + 5} y={-14} width={b - 10} height="2.4" fill={F.chromS} />
      <rect x={x + 5} y={-11.6} width={b - 10} height="11.6" fill={hell(f)} />
      {Array.from({ length: Math.max(2, Math.floor((b - 12) / 10)) }, (_, i) => (
        <g key={i}>
          <rect x={x + 8 + i * 10} y={-20} width="7.4" height="6" rx="1.4" fill={F.chrom} />
          <rect x={x + 7.4 + i * 10} y={-21} width="8.6" height="1.8" rx="0.8" fill={F.chromS} />
        </g>
      ))}
      <g className="dampf" stroke="#f6f1e6" strokeWidth="1.2" fill="none" strokeLinecap="round">
        <path d={`M${x + 11} -23q-2-3 0-6`} />
        <path d={`M${x + 21} -23q-2-3 0-6`} />
      </g>
      {/* Tisch und Plastikstühle davor */}
      <Tisch x={x + b * 0.5} f={saat % 2 ? '#d9534f' : '#4f8fbf'} />
      <Stuhl x={x + b * 0.5 - 9} f={alt ? '#4f8fbf' : saat % 2 ? '#e9e5dc' : '#d9534f'} />
      <Stuhl x={x + b * 0.5 + 9} f={alt ? '#e9e5dc' : saat % 2 ? '#e9e5dc' : '#d9534f'} spiegel />
      {alt && <Stuhl x={x + b * 0.5 + 15} f={'#d9534f'} spiegel />}
      {saat % 3 === 0 && <Person x={x + b * 0.5 + 9} f={F.gelb} hose={F.trim} sitzt />}
    </g>
  )
}

function PanaderiaEG({ x, b, f, name, rahmen, alt }: EgProps) {
  const vb = b * 0.62
  return (
    <g>
      <Schild
        alt={alt}
        x={x + 3}
        y={-EG + 1.5}
        b={b - 6}
        h={9}
        text={name}
        symbol="brot"
        grund="#f4e3b5"
        schrift={F.terraS}
        rand={F.terra}
      />
      <rect x={x + 4} y={-EG + 14} width={vb} height="16" fill={rahmen} />
      <rect x={x + 5.2} y={-EG + 15.2} width={vb - 2.4} height="13.6" fill="#f6ecd6" />
      {[0, 1].map((r) =>
        Array.from({ length: Math.floor((vb - 4) / 4.4) }, (_, i) => (
          <ellipse
            key={`${r}-${i}`}
            cx={x + 8 + i * 4.4}
            cy={-EG + 20 + r * 5.4}
            rx="1.9"
            ry="1.5"
            fill={r ? '#c98b4f' : '#b5763f'}
          />
        )),
      )}
      <path d={`M${x + 5} ${-EG + 22.6}h${vb - 2}`} stroke={F.chromS} strokeWidth="0.6" />
      <rect x={x + 4} y={-4} width={vb} height="4" fill={seite(f)} />
      <rect x={x + vb + 8} y={-EG + 14} width={b - vb - 12} height={EG - 14} fill={F.glas} />
      <path
        d={`M${x + vb + 8} ${-EG + 14}h${b - vb - 12}v${EG - 14}`}
        stroke={rahmen}
        strokeWidth="1.2"
        fill="none"
      />
    </g>
  )
}

function BotikaEG({ x, b, name }: EgProps) {
  const gruen = '#3f8f6b'
  return (
    <g>
      <rect x={x} y={-EG} width={b} height="11" fill={gruen} />
      <Schrift x={x + b / 2} y={-EG + 5.6} b={b - 14} text={name} f="#f6f1e4" g={6.4} />
      {/* Kreuz-Schild, das von der Wand absteht */}
      <rect x={x + b - 9} y={-EG - 9} width="11" height="11" rx="1.6" fill="#f6f1e4" />
      <path
        d={`M${x + b - 3.5} ${-EG - 6.5}v6M${x + b - 6.5} ${-EG - 3.5}h6`}
        stroke={gruen}
        strokeWidth="2.2"
      />
      <rect x={x + 4} y={-EG + 14} width={b * 0.5} height="14" fill={F.glas} />
      <path d={`M${x + 4 + b * 0.25} ${-EG + 14}v14`} stroke="#f6f1e4" strokeWidth="1" />
      <rect x={x + b * 0.6} y={-EG + 14} width={b * 0.3} height={EG - 14} fill="#bfe0df" />
      <path
        d={`M${x + b * 0.6} ${-EG + 14}h${b * 0.3}v${EG - 14}M${x + b * 0.75} ${-EG + 14}v${EG - 14}`}
        stroke="#f6f1e4"
        strokeWidth="1.1"
        fill="none"
      />
    </g>
  )
}

function PfandhausEG({ x, b, name, alt }: EgProps) {
  const fb = b * 0.5
  const staebe = []
  for (let xx = x + 6.5; xx < x + 4 + fb; xx += 2.4) staebe.push(xx)
  return (
    <g>
      <Schild
        alt={alt}
        x={x + 3}
        y={-EG + 1.5}
        b={b - 6}
        h={9.5}
        text={name}
        symbol="ring"
        grund={F.gelb}
        schrift={F.dach}
        rand={F.gelbS}
      />
      <rect x={x + 4} y={-EG + 14} width={fb} height="13" fill={F.glas} />
      <path d={staebe.map((xx) => `M${xx} ${-EG + 14}v13`).join('')} stroke={F.trim} strokeWidth="0.8" />
      <rect x={x + fb + 8} y={-EG + 13} width={b - fb - 12} height={EG - 13} fill="#5b6b68" />
      <path
        d={Array.from(
          { length: 4 },
          (_, i) => `M${x + fb + 9 + i * ((b - fb - 14) / 3)} ${-EG + 13}v${EG - 13}`,
        ).join('')}
        stroke="#d8dedb"
        strokeWidth="0.8"
      />
    </g>
  )
}

function BankEG({ x, b, name }: EgProps) {
  return (
    <g>
      <rect x={x} y={-EG} width={b} height="9" fill={F.trim} />
      <Schrift x={x + b / 2} y={-EG + 4.6} b={b - 6} text={name} f={F.gelb} g={5.6} />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={x + 2 + i * ((b - 8) / 3)} y={-EG + 9} width="4" height={EG - 9} fill="#f2ede2" />
      ))}
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={x + 6.4 + i * ((b - 8) / 3)}
          y={-EG + 12}
          width={(b - 8) / 3 - 4.8}
          height={EG - 12}
          fill="#9fcfcf"
        />
      ))}
      <rect x={x} y="-2" width={b} height="2" fill="#d5cfc2" />
    </g>
  )
}

function WohnenEG({ x, b, f, saat, rahmen }: EgProps) {
  const art: FensterArt = saat % 2 ? 'gitter' : 'jalousie'
  return (
    <g>
      <rect x={x + b * 0.62} y={-29} width="12" height="29" fill={saat % 3 ? F.holz : F.teal} />
      <rect x={x + b * 0.62 - 2} y={-31.5} width="16" height="2.6" fill={seite(f)} />
      <circle cx={x + b * 0.62 + 8.6} cy={-12} r="0.9" fill={F.gelb} />
      <Fenster x={x + 6} y={-24} b={Math.min(18, b * 0.4)} h={12} art={art} rahmen={rahmen} />
      <Topf x={x + 5} />
      {b > 50 && <Topf x={x + 12} h={6} />}
    </g>
  )
}

/** Blumenladen (Arevalo ist für seine Blumen bekannt): Eimer mit Schnittblumen, Kränze, Girlanden. */
function BlumenEG({ x, b, f, name, saat, alt }: EgProps) {
  const farben = [F.rose, '#e8d35c', '#f6f1e4', '#d9534f', '#b57ac9', '#f0a35e']
  return (
    <g>
      <Schild
        alt={alt}
        x={x + 3}
        y={-EG + 1.5}
        b={b - 6}
        h={9}
        text={name}
        symbol="blume"
        grund="#f6f1e4"
        schrift={F.blattD}
        rand={F.blatt}
      />
      <rect x={x + 3} y={-EG + 13} width={b - 6} height={EG - 13} fill="#3b3631" />
      {/* Girlande unter dem Schild */}
      <path
        d={`M${x + 3} ${-EG + 13}q${(b - 6) / 4} 5 ${(b - 6) / 2} 0q${(b - 6) / 4} 5 ${(b - 6) / 2} 0`}
        stroke={F.blatt}
        strokeWidth="2.4"
        fill="none"
      />
      {Array.from({ length: Math.floor((b - 6) / 6) }, (_, i) => (
        <circle
          key={i}
          cx={x + 6 + i * 6}
          cy={-EG + 15 + Math.abs(Math.sin(i * 1.3)) * 2}
          r="1.4"
          fill={farben[(i + saat) % farben.length]}
        />
      ))}
      {/* Kränze an der Wand */}
      {[0.3, 0.7].map((k, i) => (
        <g key={k}>
          <circle cx={x + b * k} cy={-EG + 24} r="5.4" fill="none" stroke={F.blatt} strokeWidth="2.6" />
          {[0, 60, 120, 180, 240, 300].map((w) => (
            <circle
              key={w}
              cx={x + b * k + Math.cos((w * Math.PI) / 180) * 5.4}
              cy={-EG + 24 + Math.sin((w * Math.PI) / 180) * 5.4}
              r="1.3"
              fill={farben[(i * 2 + w / 60 + saat) % farben.length]}
            />
          ))}
        </g>
      ))}
      {/* Eimer mit Schnittblumen auf dem Gehweg */}
      {Array.from({ length: Math.max(3, Math.floor(b / 11)) }, (_, i) => {
        const ex = x + 5 + i * ((b - 10) / Math.max(3, Math.floor(b / 11)))
        return (
          <g key={i}>
            <path
              d={`M${ex + 1.6} -10q-1 -4 -2 -7M${ex + 4} -10v-8M${ex + 6.4} -10q1 -4 2 -7`}
              stroke={F.blatt}
              strokeWidth="0.9"
            />
            <circle cx={ex - 0.4} cy={-17.4} r="2" fill={farben[(i + saat) % farben.length]} />
            <circle cx={ex + 4} cy={-18.6} r="2.2" fill={farben[(i + saat + 2) % farben.length]} />
            <circle cx={ex + 8.4} cy={-17.4} r="2" fill={farben[(i + saat + 4) % farben.length]} />
            <path d={`M${ex} -10h8l-1 10h-6z`} fill={i % 2 ? '#5b9fc7' : '#c9c3b5'} />
          </g>
        )
      })}
      <Person x={x + b - 8} f={f === '#f6f1e4' ? F.teal : F.rose} hose={F.trim} />
    </g>
  )
}

function GarageEG({ x, b, saat }: EgProps) {
  const gb = b * 0.62
  const tor = saat % 2 ? '#7f2833' : F.teal
  return (
    <g>
      <rect x={x + 4} y={-26} width={gb} height="26" fill={tor} />
      <path
        d={Array.from({ length: Math.floor(gb / 3) }, (_, i) => `M${x + 5.5 + i * 3} -25v24`).join('')}
        stroke={seite(tor)}
        strokeWidth="0.8"
      />
      <path d={`M${x + 4} -18h${gb}`} stroke={hell(tor)} strokeWidth="0.8" />
      <rect x={x + gb + 8} y={-22} width={b - gb - 12} height="22" fill={F.holzS} />
    </g>
  )
}

const ERDGESCHOSS: Record<Erdgeschoss, (p: EgProps) => React.ReactElement> = {
  wohnen: WohnenEG,
  laden: Laden,
  sarisari: SariSariEG,
  carinderia: CarinderiaEG,
  panaderia: PanaderiaEG,
  botika: BotikaEG,
  pfandhaus: PfandhausEG,
  bank: BankEG,
  garage: GarageEG,
  blumen: BlumenEG,
}

/* ---------------- Haus ---------------- */

export type Dachform = 'wellblech' | 'giebel' | 'walm' | 'flach'

export interface HausPlan {
  b: number
  stock: number
  farbe: string
  dachFarbe: string
  dach: Dachform
  unten: Erdgeschoss
  name: string
  ware: Ware
  klima: boolean
  waesche: boolean
  ventilator: boolean
  tank: boolean
  korb: boolean
  saat: number
}

/** Ein Haus aus dem Baukasten: Erdgeschoss, Obergeschosse, Dach. */
/** `spuren`: Abnutzung (siehe abnutzung.tsx); ohne bleibt das Haus wie neu. */
export function Haus({ plan, spuren }: { plan: HausPlan; spuren?: Spuren }) {
  const { b, stock, farbe: f, dachFarbe: d, saat } = plan
  const x = -b / 2
  const H = EG + (stock - 1) * OG
  const rahmen = mische(f, '#ffffff', 0.6)
  const fensterArt: FensterArt = (['jalousie', 'schiebe', 'gitter'] as const)[saat % 3]
  const n = Math.max(1, Math.floor((b - 6) / 21))
  const Eg = ERDGESCHOSS[plan.unten]
  const fenster: FensterLage[] = []
  for (let k = 0; k < stock - 1; k++)
    for (let i = 0; i < n; i++)
      fenster.push({ x: x + (b / n) * (i + 0.5) - 9, y: -EG - (k + 1) * OG + 5, b: 17, h: 18 })
  const vordach = spuren?.vordach && ['wohnen', 'sarisari', 'laden', 'garage'].includes(plan.unten)
  return (
    <g>
      <Schatten b={b * 1.05} d={0.08} />
      <Block x={x} y={-H} b={b} h={H} t={5} f={f} />
      {/* Obergeschosse */}
      {Array.from({ length: stock - 1 }, (_, k) => {
        const oben = -EG - (k + 1) * OG
        const letzte = k === stock - 2
        return (
          <g key={k}>
            <rect x={x} y={oben + OG - 2} width={b} height="2.4" fill={seite(f)} />
            {Array.from({ length: n }, (_, i) => {
              const fx = x + (b / n) * (i + 0.5) - 7
              return (
                <g key={i}>
                  <Fenster x={fx} y={oben + 6} art={fensterArt} rahmen={rahmen} />
                  {plan.ventilator && i === 0 && k === 0 && <Ventilator x={fx + 6.5} y={oben + 13.5} />}
                  {plan.klima && (i + k + saat) % 2 === 0 && <Klimaanlage x={fx + 15.5} y={oben + 10} />}
                </g>
              )
            })}
            {letzte && plan.waesche && (
              <g>
                <Waesche x={x + 4} y={oben + 18} b={Math.min(b - 8, 34)} saat={saat} />
                <rect x={x + 2} y={oben + OG - 6} width={Math.min(b - 4, 38)} height="1.4" fill={F.trim} />
                <path
                  d={Array.from(
                    { length: 8 },
                    (_, i) => `M${x + 3 + i * (Math.min(b - 6, 36) / 7)} ${oben + OG - 5}v4`,
                  ).join('')}
                  stroke={F.trim}
                  strokeWidth="0.8"
                />
              </g>
            )}
          </g>
        )
      })}
      {plan.korb && stock === 1 && (
        <g>
          <rect x={x + b - 20} y={-H - 2} width="14" height="9" fill="#f6f1e4" />
          <rect
            x={x + b - 16}
            y={-H + 1}
            width="6"
            height="4"
            fill="none"
            stroke={F.dach}
            strokeWidth="0.8"
          />
          <path d={`M${x + b - 18} ${-H + 7}h10`} stroke="#d9752f" strokeWidth="1.4" />
          <path
            d={`M${x + b - 17} ${-H + 7}l1.4 5h5.2l1.4-5`}
            stroke="#f6f1e4"
            strokeWidth="0.6"
            fill="none"
          />
        </g>
      )}
      {spuren && <WandSpuren x={x} y={-H} b={b} h={H} f={f} spuren={spuren} fenster={fenster} />}
      <Eg
        x={x}
        b={b}
        f={f}
        name={plan.name}
        ware={plan.ware}
        saat={saat}
        rahmen={rahmen}
        alt={spuren?.verblasst}
      />
      {vordach && <Vordach x={x + 3} b={Math.min(28, b * 0.45)} y={-EG + 17} saat={saat} />}
      <Dach form={plan.dach} x={x} b={b} y={-H} f={d} wand={f} tank={plan.tank} saat={saat} spuren={spuren} />
    </g>
  )
}

function Dach({
  form,
  x,
  b,
  y,
  f,
  wand,
  tank,
  saat,
  spuren,
}: {
  form: Dachform
  x: number
  b: number
  y: number
  f: string
  wand: string
  tank: boolean
  saat: number
  spuren?: Spuren
}) {
  if (form === 'flach')
    return (
      <g>
        <rect x={x - 1} y={y - 5} width={b + 2} height="5" fill={hell(wand)} />
        <path d={`M${x + b + 1} ${y - 5}l5 -2.5v5l-5 2.5z`} fill={licht(hell(wand))} />
        {/* herausstehende Bewehrung: typisch für Häuser, die irgendwann aufgestockt werden */}
        {saat % 2 === 0 && (
          <path
            d={`M${x + 2} ${y - 5}v-6M${x + 4} ${y - 5}v-5M${x + b - 3} ${y - 5}v-6`}
            stroke="#7a6f62"
            strokeWidth="0.7"
          />
        )}
        {tank && (
          <g>
            <path
              d={`M${x + b * 0.62} ${y - 5}v-6M${x + b * 0.62 + 12} ${y - 5}v-6`}
              stroke="#7a6f62"
              strokeWidth="1"
            />
            <rect x={x + b * 0.62 - 1} y={y - 24} width="14" height="13" rx="2" fill="#3b7fae" />
            <rect x={x + b * 0.62 - 1} y={y - 24} width="14" height="3" rx="1.4" fill="#2f6a92" />
            <rect x={x + b * 0.62 + 1.6} y={y - 20} width="2.4" height="8" fill="#6aa7cf" />
          </g>
        )}
      </g>
    )
  if (form === 'wellblech') {
    const h = 8
    const rippen = []
    for (let xx = x - 2; xx < x + b + 4; xx += 3) rippen.push(xx)
    return (
      <g>
        <path d={`M${x - 4} ${y + 1}L${x - 2} ${y - h}H${x + b + 4}L${x + b + 7} ${y + 1}z`} fill={f} />
        <path
          d={rippen.map((xx) => `M${xx} ${y - h + 0.6}v${h}`).join('')}
          stroke={seite(f)}
          strokeWidth="0.7"
          opacity="0.7"
        />
        <rect x={x - 4} y={y} width={b + 11} height="1.6" fill={seite(f)} />
        {saat % 3 === 0 && (
          <rect x={x + b * 0.3} y={y - h} width="9" height={h} fill={mische(f, '#7a4a33', 0.35)} />
        )}
        {spuren && <DachSpuren x={x - 2} y={y - h} b={b + 6} h={h} f={f} spuren={spuren} />}
      </g>
    )
  }
  if (form === 'giebel') {
    const h = Math.min(26, b * 0.32)
    return (
      <g>
        <path d={`M${x - 4} ${y + 1}L${x + b / 2} ${y - h}L${x + b + 4} ${y + 1}z`} fill={f} />
        <path
          d={`M${x - 4} ${y + 1}L${x + b / 2} ${y - h}L${x + b / 2 - 3} ${y - h + 3}L${x - 1} ${y + 1}z`}
          fill={seite(f)}
        />
        <path d={`M${x + 1} ${y}L${x + b / 2} ${y - h + 4}L${x + b - 1} ${y}z`} fill={hell(wand)} />
        <circle cx={x + b / 2} cy={y - h * 0.35} r="2.6" fill={F.trim} />
        <path
          d={`M${x + b / 2} ${y - h}L${x + b + 4} ${y + 1}h4L${x + b / 2 + 3} ${y - h - 1}z`}
          fill={licht(f)}
        />
      </g>
    )
  }
  // Walmdach
  const h = 15
  return (
    <g>
      <path d={`M${x - 6} ${y + 1}L${x + 8} ${y - h}H${x + b - 6}L${x + b + 8} ${y + 1}z`} fill={f} />
      <path d={`M${x - 6} ${y + 1}L${x + 8} ${y - h}h3L${x + 1} ${y + 1}z`} fill={seite(f)} />
      <path d={`M${x + b - 6} ${y - h}L${x + b + 8} ${y + 1}h-12z`} fill={licht(f)} />
      <rect x={x - 6} y={y} width={b + 14} height="1.6" fill={seite(f)} />
      {spuren && (
        <DachSpuren x={x + 10} y={y - h} b={b - 18} h={h} f={f} spuren={{ ...spuren, flicken: false }} />
      )}
    </g>
  )
}

/* ---------------- besondere Gebäude ---------------- */

/** Kleine Kapelle mit Glockengiebel. */
export function Kapilya({ b = 56, spuren }: { b?: number; spuren?: Spuren }) {
  const x = -b / 2
  const h = 42
  return (
    <g>
      <Schatten b={b * 1.1} d={0.08} />
      <Block x={x} y={-h} b={b} h={h} t={6} f={F.wand} />
      <path d={`M${x - 3} ${-h + 1}L${x + b / 2} ${-h - 20}L${x + b + 3} ${-h + 1}z`} fill={F.teal} />
      {/* Glockengiebel */}
      <path d={`M${x + b / 2 - 9} ${-h - 14}v-14q9 -8 18 0v14z`} fill={F.wand} />
      <Bogen x={x + b / 2 - 4} y={-h - 27} b={8} h={10} f={F.trim} />
      <path d={`M${x + b / 2 - 2.6} ${-h - 19}a2.6 2.6 0 0 1 5.2 0v2h-5.2z`} fill={F.gelb} />
      <Kreuz x={x + b / 2} y={-h - 32} g={0.7} />
      <Nische x={x + b / 2 - 7} y={-26} b={14} h={26} wand={F.wand} innen={F.holzS} rahmen={licht(F.wand)} />
      <Nische x={x + 7} y={-30} b={7} h={12} wand={F.wand} />
      <Nische x={x + b - 14} y={-30} b={7} h={12} wand={F.wand} />
      <rect x={x - 1} y={-6} width={b + 2} height="6" fill={F.stein} />
      <rect x={x - 1} y={-7} width={b + 2} height="1" fill={licht(F.stein)} />
      <Streifen x={x} y={-h + 2} b={b} d={0.7} />
      {spuren && (
        <WandSpuren
          x={x}
          y={-h}
          b={b}
          h={h}
          f={F.wand}
          spuren={{ ...spuren, abblaettern: false }}
          fenster={[
            { x: x + 7, y: -30, b: 7, h: 12 },
            { x: x + b - 14, y: -30, b: 7, h: 12 },
          ]}
        />
      )}
    </g>
  )
}

/** Große Mall mit erfundenem Namen. */
export function Mall({ b = 280, name = 'Mabuhay Mall' }: { b?: number; name?: string }) {
  const x = -b / 2
  const h = 134
  const mitte = 76
  const fins = []
  for (let xx = x + 8; xx < x + (b - mitte) / 2 - 6; xx += 10) fins.push(xx)
  for (let xx = x + (b + mitte) / 2 + 6; xx < x + b - 6; xx += 10) fins.push(xx)
  return (
    <g>
      <Schatten b={b * 1.04} d={0.08} />
      <Block x={x} y={-h} b={b} h={h} t={8} f={P.creme.grund} />
      <rect x={x} y={-h} width={b} height="20" fill={F.teal} />
      <Schrift x={x + b / 2} y={-h + 10} b={b * 0.6} text={name.toUpperCase()} f="#f6f1e4" g={12} />
      <circle cx={x + b / 2 - b * 0.33} cy={-h + 10} r="6" fill={F.gelb} />
      <circle cx={x + b / 2 + b * 0.33} cy={-h + 10} r="6" fill={F.gelb} />
      {fins.map((xx) => (
        <rect key={xx} x={xx} y={-h + 26} width="4" height={h - 46} fill="#e0d5bf" />
      ))}
      {/* Plakate */}
      <rect x={x + 18} y={-h + 34} width="30" height="38" fill={F.rose} />
      <Schrift x={x + 33} y={-h + 50} b={28} text="SALE" f="#f6f1e4" g={9} />
      <rect x={x + b - 48} y={-h + 34} width="30" height="38" fill={F.gelb} />
      <circle cx={x + b - 33} cy={-h + 50} r="8" fill="#f6f1e4" />
      {/* Glasfront in der Mitte */}
      <rect x={x + (b - mitte) / 2} y={-h + 20} width={mitte} height={h - 20} fill="#a9d6d4" />
      <path
        d={
          Array.from(
            { length: 6 },
            (_, i) => `M${x + (b - mitte) / 2 + (i * mitte) / 6} ${-h + 20}v${h - 20}`,
          ).join('') +
          Array.from({ length: 5 }, (_, i) => `M${x + (b - mitte) / 2} ${-h + 34 + i * 14}h${mitte}`).join('')
        }
        stroke="#e9f4f2"
        strokeWidth="1.2"
      />
      <path d={`M${x + (b - mitte) / 2 - 8} -24h${mitte + 16}l-4 -6h${-mitte - 8}z`} fill={F.trim} />
      <rect x={x + (b - mitte) / 2 + 14} y="-22" width={mitte - 28} height="22" fill="#3e5f5e" />
      <rect x={x} y="-6" width={b} height="6" fill="#d5cfc2" />
      {/* Bäumchen in Pflanzkübeln und Leute */}
      {[0.12, 0.3, 0.7, 0.88].map((k) => (
        <g key={k}>
          <rect x={x + b * k - 4} y="-6" width="8" height="6" fill="#bfb6a3" />
          <circle cx={x + b * k} cy="-14" r="7" fill={F.blatt} />
          <circle cx={x + b * k - 2} cy="-16" r="3.4" fill={F.blattH} />
        </g>
      ))}
      <Person x={x + b * 0.42} f={F.rose} hose={F.trim} />
      <Person x={x + b * 0.58} f={F.blau} hose={F.trim} />
      <Person x={x + b * 0.21} f={F.gelb} hose={F.blauS} />
    </g>
  )
}

/** Schule: zweistöckig mit offenen Gängen, Klassenzimmertüren und Fahnenmast. */
export function Schule({ b = 180, name = 'Central School' }: { b?: number; name?: string }) {
  const x = -b / 2
  const st = 32
  const h = st * 2
  const zimmer = Math.floor(b / 30)
  const zb = b / zimmer
  return (
    <g>
      <Schatten b={b * 1.1} d={0.08} />
      <Block x={x} y={-h} b={b} h={h} t={7} f={P.creme.grund} />
      {[0, 1].map((s) => (
        <g key={s}>
          {Array.from({ length: zimmer }, (_, i) => (
            <g key={i}>
              <rect x={x + i * zb + 4} y={-st * (s + 1) + 9} width="7" height={st - 11} fill={F.teal} />
              <Fenster
                x={x + i * zb + 14}
                y={-st * (s + 1) + 10}
                b={11}
                h={11}
                art="jalousie"
                rahmen="#f9f5ea"
              />
            </g>
          ))}
          {/* Gang mit Geländer */}
          <rect x={x} y={-st * s - 6} width={b} height="1.6" fill={F.teal} />
          <path
            d={Array.from(
              { length: Math.floor(b / 4) },
              (_, i) => `M${x + 2 + i * 4} ${-st * s - 5}v${s ? 5 : 0}`,
            ).join('')}
            stroke={F.teal}
            strokeWidth="0.8"
          />
          <rect x={x} y={-st * (s + 1)} width={b} height="3" fill="#e2d6bc" />
        </g>
      ))}
      {Array.from({ length: zimmer + 1 }, (_, i) => (
        <rect key={i} x={x + i * zb - 1.6} y={-h} width="3.2" height={h} fill="#e8dcc2" />
      ))}
      {/* Dach und Name */}
      <path d={`M${x - 8} ${-h + 1}L${x} ${-h - 12}H${x + b}L${x + b + 10} ${-h + 1}z`} fill={F.dach} />
      <path d={`M${x + b} ${-h - 12}L${x + b + 10} ${-h + 1}h-12z`} fill={F.dachS} />
      <rect x={x + b / 2 - 46} y={-h - 9} width="92" height="13" rx="2" fill={F.teal} />
      <Schrift x={x + b / 2} y={-h - 2.5} b={88} text={name.toUpperCase()} f="#f6f1e4" g={8} />
      {/* Fahnenmast */}
      <rect x={x + b + 18} y="-96" width="1.8" height="96" fill={F.chromS} />
      <g transform={`translate(${x + b + 19.8} -95)`}>
        <rect width="22" height="7" fill="#3b5b8c" />
        <rect y="7" width="22" height="7" fill="#b8323c" />
        <path d="M0 0l9 7-9 7z" fill="#f6f1e4" />
        <circle cx="3.4" cy="7" r="1.4" fill={F.gelb} />
      </g>
      <rect x={x + b + 14} y="-4" width="10" height="4" fill="#d8ccb2" />
    </g>
  )
}

/* ---------------- Lückenfüller und Straßenleben ---------------- */

/** Mauer aus Hohlblocksteinen mit Tor. */
export function Zaun({ b, f = '#e9dfc9', tor = true }: { b: number; f?: string; tor?: boolean }) {
  return (
    <g>
      <rect x={-b / 2} y="-15" width={b} height="15" fill={f} />
      <rect x={-b / 2 - 1} y="-17" width={b + 2} height="2.6" fill={seite(f)} />
      {Array.from({ length: Math.floor(b / 14) + 1 }, (_, i) => (
        <rect key={i} x={-b / 2 + i * 14 - 1.6} y="-18" width="3.2" height="18" fill={hell(f)} />
      ))}
      {tor && (
        <g>
          <rect x={b * 0.12 - 9} y="-16" width="18" height="16" fill={F.teal} />
          <path
            d={Array.from({ length: 6 }, (_, i) => `M${b * 0.12 - 7.5 + i * 3} -15v14`).join('')}
            stroke={F.tealS}
            strokeWidth="0.8"
          />
        </g>
      )}
    </g>
  )
}

/** Basketballkorb auf einem Pfahl (steht in fast jedem Barangay). */
export function Basketball() {
  return (
    <g>
      <rect x="-1.4" y="-56" width="2.8" height="56" fill={F.chromS} />
      <path d="M0 -50l6 0" stroke={F.chromS} strokeWidth="2" />
      <rect x="5" y="-62" width="3" height="18" fill="#f6f1e4" />
      <path d="M7 -48h8" stroke="#d9752f" strokeWidth="1.6" />
      <path d="M8 -48l1.4 6h3.6l1.4-6" stroke="#f6f1e4" strokeWidth="0.6" fill="none" />
    </g>
  )
}

/** Bananenstaude. */
export function Banane({ h = 50 }: { h?: number }) {
  return (
    <g>
      <path d={`M-2 0L-1.4 ${-h * 0.6}h3L2 0z`} fill="#8aa65a" />
      {[-60, -25, 15, 50, 80].map((w, i) => (
        <path
          key={w}
          transform={`translate(0 ${-h * 0.58}) rotate(${w})`}
          d={`M0 0C${h * 0.12} ${-h * 0.15} ${h * 0.1} ${-h * 0.4} 0 ${-h * 0.5}C${-h * 0.12} ${-h * 0.4} ${-h * 0.1} ${-h * 0.15} 0 0z`}
          fill={i % 2 ? '#7fae58' : '#94c06a'}
        />
      ))}
    </g>
  )
}

/** Straßenhund (Askal), stehend oder liegend. */
export function Hund({ liegt = false, f = '#c9a072' }: { liegt?: boolean; f?: string }) {
  const s = mische(f, '#5a4030', 0.3)
  if (liegt)
    return (
      <g>
        <ellipse cx="0" cy="-3" rx="8" ry="3" fill={f} />
        <ellipse cx="7" cy="-4.6" rx="3" ry="2.4" fill={f} />
        <path d="M7.6 -6.6l1.4 -2.4 1 2z" fill={s} />
        <path d="M-8 -2.6q-3 0 -4 1.4" stroke={f} strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <path d="M2 -0.4h6" stroke={s} strokeWidth="1.4" strokeLinecap="round" />
      </g>
    )
  return (
    <g>
      <path d="M-6 -4v4M-3.6 -4v4M3.6 -4v4M6 -4v4" stroke={s} strokeWidth="1.4" strokeLinecap="round" />
      <ellipse cx="0" cy="-6.6" rx="7.4" ry="3.4" fill={f} />
      <path d="M5 -8l3 -4h3.6l1 2.6-2 1.4h-2z" fill={f} />
      <path d="M8.6 -12l0.4 -3 1.8 2.4z" fill={s} />
      <path d="M-7 -7.6q-3 -2 -3.4 -5.4" stroke={f} strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </g>
  )
}

/** Fischbällchen-Wagen mit Sonnenschirm und Verkäufer. */
/** `plane`: statt Sonnenschirm eine durchhängende Plane auf zwei Stangen (an alten Orten). */
export function Essensstand({ plane = false }: { plane?: boolean }) {
  return (
    <g>
      {plane && <Plane x={-20} b={40} y={-40} />}
      <Person x={-10} f={F.teal} hose={F.trim} />
      {!plane && (
        <g>
          <path d="M2 -26v-14" stroke={F.chromS} strokeWidth="1" />
          <path d="M-14 -38q16 -10 32 0z" fill={F.gelb} />
          <path d="M-6 -42.6q8 -3 8 4.6l-4 0z" fill={F.dach} opacity="0.9" />
          <path d="M10 -42.6q-8 -3 -8 4.6l4 0z" fill={F.dach} opacity="0.9" />
        </g>
      )}
      <rect x="-6" y="-20" width="20" height="14" rx="1.4" fill={F.chrom} />
      <rect x="-6" y="-20" width="20" height="3" fill={F.chromS} />
      <ellipse cx="2" cy="-21" rx="6" ry="1.6" fill="#3a3a35" />
      <path d="M10 -20v-5M11.2 -20v-6M12.4 -20v-5" stroke="#c9a072" strokeWidth="0.6" />
      <circle cx="0" cy="-3.6" r="3.6" fill={F.reifen} />
      <circle cx="10" cy="-3.6" r="3.6" fill={F.reifen} />
      <circle cx="0" cy="-3.6" r="1.2" fill={F.chromS} />
      <circle cx="10" cy="-3.6" r="1.2" fill={F.chromS} />
    </g>
  )
}

/** Wartehäuschen der Tricycle-Fahrer. */
export function TricycleWarte() {
  return (
    <g>
      <path d="M-20 -30v30M20 -30v30" stroke={F.holzS} strokeWidth="2.4" />
      <path d="M-25 -30h50l-4 -6h-42z" fill={F.blau} />
      <rect x="-12" y="-44" width="24" height="9" rx="1.4" fill={F.gelb} />
      <Schrift x={0} y={-39.5} b={22} text="TODA" f={F.trim} g={6.4} />
      <path d="M0 -36v-0" stroke={F.trim} />
      <Sitzbank x={0} leute={2} saat={2} />
    </g>
  )
}

/** Einfaches Haus für die blasse zweite Reihe. */
export function HinterHaus({
  b,
  h,
  f,
  dach,
  form,
}: {
  b: number
  h: number
  f: string
  dach: string
  form: 'flach' | 'schraeg' | 'giebel'
}) {
  const x = -b / 2
  // Fast eine Silhouette: nur hohe Häuser bekommen schmale, blasse Fensterbänder
  const fenster = []
  if (h > 56) for (let yy = -h + 8; yy < -10; yy += 16) fenster.push(yy)
  const glas = mische(f, '#a9d3d3', 0.3)
  return (
    <g>
      <rect x={x} y={-h} width={b} height={h} fill={f} />
      {fenster.map((yy, i) => (
        <rect key={i} x={x + 4} y={yy} width={b - 8} height="4" fill={glas} />
      ))}
      {form === 'flach' && <rect x={x - 1} y={-h - 3} width={b + 2} height="3" fill={dach} />}
      {form === 'schraeg' && <path d={`M${x - 3} ${-h + 1}L${x} ${-h - 6}H${x + b + 3}l2 7z`} fill={dach} />}
      {form === 'giebel' && (
        <path d={`M${x - 3} ${-h + 1}L${x + b / 2} ${-h - b * 0.28}L${x + b + 3} ${-h + 1}z`} fill={dach} />
      )}
    </g>
  )
}

/* ---------------- Provinz ---------------- */

/** Bambushorst: schlanke, nach außen überhängende Halme mit Knoten und Büscheln schmaler Blätter. */
export function Bambus({ h = 150, b = 50, saat = 0 }: { h?: number; b?: number; saat?: number }) {
  const halme = Math.max(5, Math.round(b / 7))
  const blattFarben = ['#58a848', '#7ebd5b', '#3f8f3a', '#93cc66']
  const blatt = (x: number, y: number, w: number, l: number, f: string, k: string) => (
    <path
      key={k}
      d={`M0 0q${l * 0.45} ${-l * 0.14} ${l} ${l * 0.12}q${-l * 0.55} ${l * 0.06} ${-l} ${-l * 0.12}z`}
      transform={`translate(${x} ${y}) rotate(${w})`}
      fill={f}
    />
  )
  const teile = Array.from({ length: halme }, (_, i) => {
    const t = i / (halme - 1)
    const x0 = -b * 0.18 + t * b * 0.36
    const neig = (t - 0.5) * b * 1.3 + Math.sin(i * 2.3 + saat) * 5
    const hh = h * (0.72 + 0.28 * Math.abs(Math.sin(i * 1.7 + saat)))
    // Punkt auf dem Halm (quadratische Kurve)
    const p = (k: number) => {
      const cx = x0 + neig * 0.15
      const cy = -hh * 0.62
      const ex = x0 + neig
      const ey = -hh
      return {
        x: (1 - k) * (1 - k) * x0 + 2 * (1 - k) * k * cx + k * k * ex,
        y: 2 * (1 - k) * k * cy + k * k * ey,
      }
    }
    const f = i % 3 === 0 ? '#9cb83c' : i % 3 === 1 ? '#b5cc4c' : '#7f9c2e'
    const richtung = neig >= 0 ? 1 : -1
    const bueschel = [0.34, 0.44, 0.54, 0.63, 0.72, 0.8, 0.87, 0.94, 1].map((k, n) => {
      const q = p(k)
      const anzahl = 4 + ((n + i) % 3)
      return Array.from({ length: anzahl }, (_, m) => {
        const w = richtung > 0 ? 18 + m * 24 - n * 2 : 162 - m * 24 + n * 2
        return blatt(
          q.x,
          q.y,
          w,
          15 + ((m + n + i) % 3) * 4,
          blattFarben[(m + n + i + saat) % 4],
          `${n}-${m}`,
        )
      })
    })
    return { x0, neig, hh, f, p, bueschel }
  })
  return (
    <g>
      {teile.map((t, i) => (
        <g key={i}>
          <path
            d={`M${t.x0} 0Q${t.x0 + t.neig * 0.15} ${-t.hh * 0.62} ${t.x0 + t.neig} ${-t.hh}`}
            stroke={t.f}
            strokeWidth="2.4"
            fill="none"
            strokeLinecap="round"
          />
          {[0.12, 0.24, 0.36, 0.48].map((k) => {
            const q = t.p(k)
            return <rect key={k} x={q.x - 1.6} y={q.y - 0.5} width="3.2" height="1" fill="#5e7f26" />
          })}
        </g>
      ))}
      {teile.map((t, i) => (
        <g key={`b${i}`}>{t.bueschel}</g>
      ))}
    </g>
  )
}

/** Reisfeld mit Dämmen, Setzlingen in Reihen und Wasserglanz; optional ein Bauer mit Salakot. */
export function Reisfeld({
  b,
  tiefe = 28,
  bauer = true,
  reif = false,
}: {
  b: number
  tiefe?: number
  bauer?: boolean
  reif?: boolean
}) {
  const grund = reif ? '#d9c36a' : '#8fc45f'
  const reihen = 5
  return (
    <g>
      <rect x={-b / 2} y={-tiefe} width={b} height={tiefe} fill={reif ? '#e2cf7c' : '#a9cf7c'} />
      {/* Wasserglanz zwischen den Reihen */}
      {Array.from({ length: reihen }, (_, i) => (
        <rect
          key={`w${i}`}
          x={-b / 2 + 2}
          y={-tiefe + 3 + i * (tiefe / reihen)}
          width={b - 4}
          height="1.4"
          fill="#cfe8e0"
          opacity="0.7"
        />
      ))}
      {Array.from({ length: reihen }, (_, i) =>
        Array.from({ length: Math.floor(b / 5) }, (_, k) => (
          <path
            key={`${i}-${k}`}
            d={`M${-b / 2 + 3 + k * 5 + (i % 2) * 2} ${-tiefe + 4.6 + i * (tiefe / reihen)}l-1 -3.4M${-b / 2 + 3 + k * 5 + (i % 2) * 2} ${-tiefe + 4.6 + i * (tiefe / reihen)}l1 -3.6`}
            stroke={grund}
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        )),
      )}
      {/* Damm (Pilapil) */}
      <path d={`M${-b / 2} ${-tiefe * 0.45}h${b}`} stroke="#b9a273" strokeWidth="1.6" opacity="0.8" />
      {bauer && (
        <g transform={`translate(${b * 0.15} ${-tiefe * 0.55})`}>
          <path d="M-2.4 0l0.6 -7h3.6l0.8 7z" fill="#3b5b8c" />
          <path d="M-3 -7c-1 -4 1 -8 5 -9l2 4c-2 1 -3 3 -3 5z" fill="#c97a8a" />
          <circle cx="4.6" cy="-13.4" r="2.6" fill="#a36a46" />
          <path d="M0 -14.6l4.6 -4 4.6 4z" fill="#d9bf7c" />
          <path d="M6 -10l3 6" stroke="#a36a46" strokeWidth="1" />
        </g>
      )}
    </g>
  )
}

/* ---------------- Straßenrand (Halte ohne Küste) ---------------- */

export type SchildArt = 'langsam' | 'parken' | 'laden' | 'fussgaenger' | 'schule'

/** Verkehrsschild auf einer Stange, im Stil philippinischer Straßenschilder (ohne Marken). */
export function Verkehrsschild({ art }: { art: SchildArt }) {
  const h = 50
  return (
    <g>
      <rect x="-1" y={-h} width="2" height={h} fill={F.chromS} />
      {art === 'langsam' && (
        <g transform={`translate(0 ${-h})`}>
          <path d="M0 -11l11 11-11 11-11-11z" fill={F.gelb} />
          <path d="M0 -9l9 9-9 9-9-9z" fill="none" stroke={F.trim} strokeWidth="0.8" />
          {/* Ausrufezeichen statt winziger Schrift */}
          <rect x="-1.1" y="-6" width="2.2" height="7.4" rx="1" fill={F.trim} />
          <circle cy="4" r="1.3" fill={F.trim} />
        </g>
      )}
      {art === 'parken' && (
        <g transform={`translate(0 ${-h - 2})`}>
          <circle r="9" fill="#c9443f" />
          <circle r="7" fill="#3b5b8c" />
          <path d="M-5 -5l10 10" stroke="#c9443f" strokeWidth="2" />
        </g>
      )}
      {art === 'laden' && (
        <g transform={`translate(0 ${-h - 6})`}>
          <rect
            x="-13"
            y="-8"
            width="26"
            height="17"
            rx="1.4"
            fill="#f6f1e4"
            stroke={F.blau}
            strokeWidth="1.2"
          />
          {/* Lieferwagen statt winziger Schrift (Be- und Entladezone) */}
          <rect x="-9" y="-3.4" width="11" height="7" rx="0.8" fill={F.blau} />
          <path d="M2.6 -1h3.4l2.4 2.6v2.6h-5.8z" fill={F.blau} />
          <circle cx="-5.6" cy="4.6" r="1.8" fill={F.trim} />
          <circle cx="5" cy="4.6" r="1.8" fill={F.trim} />
        </g>
      )}
      {art === 'fussgaenger' && (
        <g transform={`translate(0 ${-h - 2})`}>
          <rect x="-9" y="-9" width="18" height="18" rx="1.6" fill="#3b5b8c" />
          <path d="M-7 7l7 -13 7 13z" fill="#f6f1e4" />
          <circle cx="0" cy="-1" r="1.4" fill={F.trim} />
          <path d="M0 0.4v3.6l-1.6 2.4M0 4l1.6 2.4" stroke={F.trim} strokeWidth="0.9" fill="none" />
        </g>
      )}
      {art === 'schule' && (
        <g transform={`translate(0 ${-h})`}>
          <path d="M0 -12l10 6v12h-20v-12z" fill={F.gelb} />
          {/* zwei Schulkinder statt winziger Schrift */}
          <circle cx="-3" cy="-4.4" r="1.6" fill={F.trim} />
          <circle cx="3.2" cy="-3.6" r="1.4" fill={F.trim} />
          <path d="M-4.8 4l0.6-6.4h2.4l0.6 6.4zM1.6 4l0.6-5.4h2.2l0.6 5.4z" fill={F.trim} />
        </g>
      )}
    </g>
  )
}

export function Hydrant() {
  return (
    <g>
      <rect x="-3" y="-11" width="6" height="11" rx="1.4" fill="#d9534f" />
      <rect x="-4.4" y="-12.6" width="8.8" height="2.4" rx="1" fill={F.gelb} />
      <rect x="-5.4" y="-8" width="10.8" height="2.4" rx="1" fill="#b8423e" />
    </g>
  )
}

export function Muelltonne() {
  return (
    <g>
      <path d="M-5 -13h10l-1 13h-8z" fill="#4f8a6a" />
      <rect x="-6" y="-14.6" width="12" height="2.4" rx="1" fill="#3f6f55" />
    </g>
  )
}
