// Kleine Bildbausteine für die Jeepney-Route: der Jeepney selbst und die Stempel der Haltestellen.
import type { Einheit } from './lernpfad'
import { ortVon } from './route'
import { einheitTitel, tx } from './sprache'
import { ThemenBild } from './ThemenIcons'

export function Jeepney({ className = '' }: { className?: string }) {
  return (
    <svg className={`jeepney ${className}`} viewBox="0 0 64 40" aria-hidden="true">
      <rect x="11" y="0.5" width="30" height="6" rx="1.5" fill="#fffdf8" stroke="#0b3d40" strokeWidth="1" />
      <rect x="15" y="2.6" width="22" height="1.6" rx="0.8" fill="#9b2f3a" />
      <rect x="4" y="6.5" width="46" height="4" rx="2" fill="#0b3d40" />
      <path d="M4 10h46v20H6a2 2 0 0 1-2-2z" fill="#1b7a7f" />
      <path d="M50 13l7 3.5c1.3.7 2.5 2 2.5 3.5V30H50z" fill="#1b7a7f" />
      <path d="M50 13l6 3v5h-6z" fill="#d7eeee" />
      {[7, 17, 27, 37].map((x) => (
        <rect key={x} x={x} y="13" width="8" height="7" rx="1" fill="#d7eeee" />
      ))}
      <rect x="4" y="22" width="56" height="2.6" fill="#dfae3d" />
      <rect x="4" y="25.6" width="56" height="1.4" fill="#9b2f3a" />
      <circle cx="59" cy="21" r="1.4" fill="#dfae3d" />
      <path d="M55 12.5l3-3 1 1-2.6 2.8z" fill="#d9d9d9" />
      {[15, 47].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="31" r="5.5" fill="#1f2a2b" />
          <circle cx={cx} cy="31" r="2.2" fill="#c9c9c9" />
        </g>
      ))}
    </svg>
  )
}

// Je Linie eine kleine Landschaft in den Farben der Straßen-Szene: Himmel, Berge, Vordergrund, Schriftband
const LANDSCHAFT: Record<number, { himmel: string; berg: string; land: string; landS: string; band: string; bandS: string }> = {
  1: { himmel: '#f3d9a4', berg: '#dba98a', land: '#c9764f', landS: '#a85a3a', band: '#9b2f3a', bandS: '#7a2029' },
  2: { himmel: '#cfe6e4', berg: '#9cc4c0', land: '#5f9a66', landS: '#477c52', band: '#3b5b8c', bandS: '#2b456d' },
  3: { himmel: '#f7e3a8', berg: '#a8cdb0', land: '#e0a63e', landS: '#c08423', band: '#2f7d6d', bandS: '#1f5f52' },
  4: { himmel: '#f6dfb4', berg: '#a9bfae', land: '#8fa84c', landS: '#6f8836', band: '#b8653a', bandS: '#944c27' },
  5: { himmel: '#d3e8ee', berg: '#a3c3cf', land: '#3f94a0', landS: '#2b7682', band: '#4c7a50', bandS: '#375e3c' },
  6: { himmel: '#ecd9de', berg: '#c5aec6', land: '#4f8f86', landS: '#38716a', band: '#6d5690', bandS: '#523f70' },
}
const BERGE = [
  'M6 50 24 33l11 9 17-16 20 20 10-7 12 11v14H6Z',
  'M6 46c12-10 22-9 32 0 10-14 26-16 38-2 6-4 12-4 18 0v20H6Z',
  'M6 52l22-12 14 6 24-21 28 25v14H6Z',
]

/** Stempel einer Haltestelle: gezähnte Marke mit kleiner Landschaft, dem Thema und dem Ortsnamen. Leicht schräg aufgeklebt. */
export function Stempel({
  einheit,
  gesammelt = true,
  className = '',
}: {
  einheit: Einheit
  gesammelt?: boolean
  className?: string
}) {
  const ort = ortVon(einheit)
  const zahl = ort.length * 37 + einheit.nummer * 13
  const schraeg = (zahl % 9) - 4 // immer gleich, aber verschieden
  const f = LANDSCHAFT[einheit.linie] ?? LANDSCHAFT[1]
  const thema = einheitTitel(einheit)
  const passt = (text: string, groesse: number, breite: number) => Math.min(groesse, breite / (text.length * 0.6))
  return (
    <div
      className={`stempel ${gesammelt ? '' : 'leer'} ${className}`}
      style={{ '--schraeg': `${gesammelt ? schraeg : 0}deg` } as React.CSSProperties}
      role="img"
      aria-label={`${ort}, ${thema}${gesammelt ? '' : `, ${tx('noch offen', 'not yet')}`}`}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true">
        {/* Papier mit gezähntem Rand */}
        <rect className="stempel-papier" x="3" y="3" width="94" height="94" rx="2" />
        <rect className="stempel-zaehne" x="3" y="3" width="94" height="94" rx="2" />
        {gesammelt ? (
          <>
            <path d="M9 9h82v64H9Z" fill={f.himmel} />
            <circle cx={70 + (zahl % 3) * 5} cy="22" r="7" fill="#f2b84b" />
            <svg x="9" y="9" width="82" height="64" viewBox="9 9 82 64">
              <path d={BERGE[zahl % 3]} fill={f.berg} />
              <path d="M5 62c14-6 30-7 46-3s30 3 44-2v18H5Z" fill={f.land} />
              <path d="M5 68c18-3 34-2 50 1 14 2 28 1 40-1v8H5Z" fill={f.landS} />
            </svg>
            <ellipse cx="50" cy="68" rx="22" ry="3" fill="#000" opacity="0.16" />
            <svg className="stempel-bild" x="26" y="19" width="48" height="48" viewBox="0 0 40 40">
              <ThemenBild thema={einheit.thema} />
            </svg>
            <path d="M9 73h82v18H9Z" fill={f.band} />
            <path d="M9 73h82v1.8H9Z" fill="#dfae3d" />
            <path d="M9 88.5h82V91H9Z" fill={f.bandS} />
            <text className="stempel-ort" x="50" y="85.2" fontSize={passt(ort, 11.5, 76)} fill="#fffdf8">
              {ort}
            </text>
          </>
        ) : (
          <>
            <rect className="stempel-leerfeld" x="9" y="9" width="82" height="82" rx="2" />
            <path className="stempel-ahnung" d={BERGE[zahl % 3]} transform="translate(0 6)" />
            <text className="stempel-ort" x="50" y="85.2" fontSize={passt(ort, 11.5, 76)}>
              {ort}
            </text>
          </>
        )}
      </svg>
    </div>
  )
}
