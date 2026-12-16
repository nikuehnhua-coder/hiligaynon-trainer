// Eigene kleine Symbole statt Emojis in Leisten und Kacheln.
import { useId } from 'react'
type P = { className?: string }

/** Flamme im Jeepney-Stil: äußere Flamme in der Grundfarbe mit Schattenseite und Glanzlicht,
 *  darin eine goldene und eine helle Kernflamme, dazu zwei Funken. */
export const Flamme = ({ className = '' }: P) => {
  const id = useId()
  const aussen =
    'M12.5 1.6c.7 3.3-.9 5.2-2.6 7C8.2 10.4 6.3 12.4 6.3 15.3a5.7 5.7 0 0 0 5.7 5.7 5.9 5.9 0 0 0 5.9-6c0-2.6-1.1-4.2-2-5.4-.3 1.5-1.1 2.5-2.1 3 .7-4.1-.1-8.4-1.3-11Z'
  return (
    <svg className={`symbol flamme ${className}`} viewBox="0 0 24 24" aria-hidden="true">
      <clipPath id={id}>
        <path d={aussen} />
      </clipPath>
      <path d={aussen} fill="currentColor" />
      <g clipPath={`url(#${id})`}>
        <path d="M13.2 0h11v24h-11c2.6-2.2 3.4-5.6 2-9.4-.7-1.9-.4-3.6.2-5.1Z" fill="#000" opacity="0.17" />
        <ellipse cx="12" cy="22.4" rx="6" ry="2.2" fill="#000" opacity="0.12" />
      </g>
      <path
        d="M10.9 5.6C9.6 7.4 7.6 9.4 7.5 12.3"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.38"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        className="fl-mitte"
        d="M12.3 20.7a4 4 0 0 1-4-4.1c0-2.4 1.8-3.9 3-5.5.5 1.4 1.3 2.3 2.3 2.8 1.2.6 2.6 1.7 2.6 3.1a4 4 0 0 1-3.9 3.7Z"
        fill="#dfae3d"
      />
      <path
        className="fl-mitte-schatten"
        d="M14 13.9c1.2.6 2.2 1.6 2.2 2.9a4 4 0 0 1-3.9 3.9c1.6-1.3 2.4-3.6 1.7-6.8Z"
        fill="#b8862b"
        opacity="0.55"
      />
      <path
        className="fl-kern"
        d="M12.3 20.7a2.2 2.2 0 0 1-2.2-2.3c0-1.3 1-2.1 1.7-3 .3.8.8 1.3 1.3 1.6.7.4 1.3 1 1.3 1.7a2.2 2.2 0 0 1-2.1 2Z"
        fill="#fbecc0"
      />
      <path
        className="fl-funke"
        d="M18.2 3.4c.5.6.6 1.3.1 1.8-.5.4-1.2.2-1.3-.4-.1-.5.4-.9 1.2-1.4Z"
        fill="#dfae3d"
      />
      <circle className="fl-funke" cx="19.6" cy="7.6" r="0.6" fill="#dfae3d" opacity="0.75" />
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
