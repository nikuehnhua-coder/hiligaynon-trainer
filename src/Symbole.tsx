// Eigene kleine Symbole statt Emojis in Leisten und Kacheln.
import { useId } from 'react'
type P = { className?: string }

/** Flamme im Jeepney-Stil: rundlich, mit Schattenseite und Glanzlicht, goldener Mitte, hellem Kern
 *  und zwei Funken. Die Konturen sind mit gleichfarbigem Rand weich gerundet. */
export const Flamme = ({ className = '' }: P) => {
  const id = useId()
  const aussen =
    'M12.6 3.2c.4 2.4-.8 4-2.3 5.5C8.6 10.4 6.7 12.3 6.7 15.2c0 3.2 2.4 5.6 5.5 5.6s5.7-2.5 5.7-5.7c0-2.2-.9-3.7-1.8-4.9-.4 1-1 1.7-1.7 2.1.3-3.4-.5-6.6-1.8-9.1Z'
  const weich = { strokeWidth: 1.8, strokeLinejoin: 'round' as const }
  return (
    <svg className={`symbol flamme ${className}`} viewBox="0 0 24 24" aria-hidden="true">
      <clipPath id={id}>
        <path d={aussen} stroke="#000" {...weich} />
      </clipPath>
      <path d={aussen} fill="currentColor" stroke="currentColor" {...weich} />
      <g clipPath={`url(#${id})`}>
        <path d="M13.4 0h11v24h-11c2.4-2.2 3.2-5.4 1.9-9-.7-1.9-.4-3.6.2-5Z" fill="#000" opacity="0.16" />
        <ellipse cx="12.2" cy="22.6" rx="6.4" ry="2.6" fill="#000" opacity="0.1" />
      </g>
      <path
        d="M10.8 6.6C9.6 8.1 8 9.8 7.9 12.3"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.4"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        className="fl-mitte"
        d="M12.3 20.2a3.6 3.6 0 0 1-3.7-3.7c0-2.1 1.6-3.4 2.7-4.8.5 1.2 1.2 1.9 2.1 2.4 1.1.6 2.4 1.5 2.4 2.7a3.6 3.6 0 0 1-3.5 3.4Z"
        fill="#dfae3d"
        stroke="#dfae3d"
        {...weich}
      />
      <path
        className="fl-mitte-schatten"
        d="M14 14.3c1 .6 1.9 1.4 1.9 2.5a3.5 3.5 0 0 1-3.2 3.4c1.3-1.2 1.9-3.2 1.3-5.9Z"
        fill="#b8862b"
        opacity="0.5"
      />
      <path
        className="fl-kern"
        d="M12.3 20.1a2 2 0 0 1-2-2.1c0-1.1.9-1.8 1.5-2.6.3.7.7 1.1 1.2 1.4.6.4 1.2.8 1.2 1.5a2 2 0 0 1-1.9 1.8Z"
        fill="#fbecc0"
        stroke="#fbecc0"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <circle className="fl-funke" cx="17.9" cy="4.6" r="1.05" fill="#dfae3d" />
      <circle className="fl-funke" cx="19.7" cy="7.9" r="0.65" fill="#dfae3d" opacity="0.75" />
    </svg>
  )
}

export const Buch = ({ className = '' }: P) => (
  <svg className={`symbol ${className}`} viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M12 6.5C10.2 5 7.6 4.4 3.5 4.5v13.2c4 0 6.6.6 8.5 2 1.9-1.4 4.5-2 8.5-2V4.5c-4.1-.1-6.7.5-8.5 2Z"
      fill="currentColor"
    />
    <path d="M12 6.5v13.2" stroke="#fffdf8" strokeWidth="1.4" />
  </svg>
)

export const StempelSymbol = ({ className = '' }: P) => (
  <svg className={`symbol ${className}`} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M9.5 3.5h5l-1 7h-3Z" fill="currentColor" />
    <rect x="4" y="11" width="16" height="5" rx="1.5" fill="currentColor" />
    <rect x="5" y="18" width="14" height="2.4" rx="1.2" fill="currentColor" opacity="0.45" />
  </svg>
)

export const Blitz = ({ className = '' }: P) => (
  <svg className={`symbol ${className}`} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M13.5 2.5 5 13.6h6l-1.2 7.9L19 10h-6.2Z" fill="currentColor" />
  </svg>
)

export const Wiederholen = ({ className = '' }: P) => (
  <svg className={`symbol ${className}`} viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M4.5 11a7.5 7.5 0 0 1 13-4.6M19.5 13a7.5 7.5 0 0 1-13 4.6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M18.6 2.8v4.4h-4.4M5.4 21.2v-4.4h4.4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

/** Zwei gefächerte Karten */
export const KartenSymbol = ({ className = '' }: P) => (
  <svg viewBox="0 0 24 24" className={`symbol ${className}`} aria-hidden="true">
    <rect x="9" y="3.5" width="11" height="15" rx="2.4" fill="currentColor" opacity="0.4" transform="rotate(10 14 11)" />
    <rect x="4" y="5" width="11" height="15" rx="2.4" fill="currentColor" />
    <path d="M7 10.5h5M7 14h3.2" stroke="#fffdf8" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
)

/** Klemmbrett mit Häkchen */
export const TestSymbol = ({ className = '' }: P) => (
  <svg viewBox="0 0 24 24" className={`symbol ${className}`} aria-hidden="true">
    <rect x="4.5" y="4" width="15" height="17" rx="2.6" fill="currentColor" />
    <rect x="8.5" y="2.2" width="7" height="4" rx="1.6" fill="currentColor" stroke="#fffdf8" strokeWidth="1.2" />
    <path d="m8.4 13.4 2.6 2.6 4.8-5.2" fill="none" stroke="#fffdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/** Stoppuhr */
export const UhrSymbol = ({ className = '' }: P) => (
  <svg viewBox="0 0 24 24" className={`symbol ${className}`} aria-hidden="true">
    <path d="M9.5 1.8h5v2.4h-5zM18.2 5.2l1.7 1.6-1.6 1.7-1.7-1.6z" fill="currentColor" />
    <circle cx="12" cy="13.4" r="8.4" fill="currentColor" />
    <path d="M12 8.6v4.9l3 2" fill="none" stroke="#fffdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
