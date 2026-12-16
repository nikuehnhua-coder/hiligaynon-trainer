// Kleine Bildbausteine für die Jeepney-Route: der Jeepney selbst und die Stempel der Haltestellen.
import type { Einheit } from './lernpfad'
import { ortVon } from './route'
import { einheitTitel, tx } from './sprache'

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

/** Leicht schräg aufgedrückter Stempel einer Haltestelle. */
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
  const schraeg = ((ort.length * 37 + einheit.nummer * 13) % 17) - 8 // immer gleich, aber verschieden
  return (
    <div
      className={`stempel linie-${einheit.stufe} ${gesammelt ? '' : 'leer'} ${className}`}
      style={{ '--schraeg': `${gesammelt ? schraeg : 0}deg` } as React.CSSProperties}
    >
      <span className="stempel-linie">
        {tx('Linie', 'Route')} {einheit.stufe}
      </span>
      <strong className={ort.length > 9 ? 'lang' : ''}>{ort}</strong>
      <span className={`stempel-thema ${einheitTitel(einheit).length > 11 ? 'lang' : ''}`}>
        {einheitTitel(einheit)}
      </span>
    </div>
  )
}
