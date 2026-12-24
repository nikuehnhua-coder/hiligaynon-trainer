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

// Alle Symbole wie in der Straßen-Szene: flache Fläche in `currentColor`, Licht von oben rechts, Schatten links unten.
const Schatten = ({ d }: { d: string }) => <path d={d} fill="#000" opacity="0.18" />
const Licht = ({ d, b = 1.3 }: { d: string; b?: number }) => (
  <path d={d} fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth={b} strokeLinecap="round" strokeLinejoin="round" />
)
const PAPIER = '#fffdf8'
const GOLD = '#dfae3d'

/** Aufgeschlagenes Buch mit hellen Seiten und Lesebändchen */
export const Buch = ({ className = '' }: P) => (
  <svg className={`symbol ${className}`} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M2.4 6.2c0-.7.5-1.2 1.2-1.2H12h8.4c.7 0 1.2.5 1.2 1.2v13c0 .7-.5 1.2-1.2 1.2H3.6c-.7 0-1.2-.5-1.2-1.2Z" fill="currentColor" />
    <Schatten d="M2.4 6.2c0-.7.5-1.2 1.2-1.2H4v15.4h-.4c-.7 0-1.2-.5-1.2-1.2ZM4 18.6h16v1.8H4Z" />
    <path d="M12 6C10 4.3 7.5 3.7 4.4 3.8v13.4c3.1 0 5.6.5 7.6 2Z" fill="#e9dfc9" />
    <path d="M12 6c2-1.7 4.5-2.3 7.6-2.2v13.4c-3.1 0-5.6.5-7.6 2Z" fill={PAPIER} />
    <path d="M6.3 7.5c1.4.1 2.7.4 3.8 1M6.3 10.5c1.4.1 2.7.4 3.8 1M13.9 8.5c1.1-.6 2.4-.9 3.8-1M13.9 11.5c1.1-.6 2.4-.9 3.8-1" fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.1" strokeLinecap="round" />
    <path d="M15.6 14.8v6.4l1.3-1.1 1.3 1.1v-6.8c-.9 0-1.8.2-2.6.4Z" fill="#9b2f3a" />
  </svg>
)

/** Holzstempel mit rundem Griff und farbigem Abdruck */
export const StempelSymbol = ({ className = '' }: P) => (
  <svg className={`symbol ${className}`} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M10.4 7.5h3.2l.9 5h-5Z" fill="#b8793f" />
    <circle cx="12" cy="5.2" r="3.5" fill="#cf9150" />
    <path d="M9.1 3.3A3.5 3.5 0 0 0 12.5 8.7a4.6 4.6 0 0 1-3.4-5.4Z" fill="#8f5a2c" opacity="0.7" />
    <Licht d="M12.7 3.2c.9.2 1.5.8 1.7 1.6" />
    <rect x="4.2" y="11.8" width="15.6" height="5.4" rx="1.6" fill="currentColor" />
    <Schatten d="M5.8 11.8h1.1v5.4H5.8a1.6 1.6 0 0 1-1.6-1.6v-2.2c0-.9.7-1.6 1.6-1.6ZM6.9 15.9h12.8a1.6 1.6 0 0 1-1.5 1.3H6.9Z" />
    <Licht d="M13.5 13.3h4.6" />
    <rect x="5.2" y="19.2" width="13.6" height="2.2" rx="1.1" fill="currentColor" opacity="0.4" />
  </svg>
)

export const Blitz = ({ className = '' }: P) => (
  <svg className={`symbol ${className}`} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M13.5 2.5 5 13.6h6l-1.2 7.9L19 10h-6.2Z" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <Schatten d="M11.9 4.5 5 13.6h6l-1.2 7.9 1.7-2.2 1.1-7.3H8Z" />
    <Licht d="M13 4.8l-.9 5.7h4.3" />
  </svg>
)

export const Wiederholen = ({ className = '' }: P) => (
  <svg className={`symbol ${className}`} viewBox="0 0 24 24" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="2.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 11a7.5 7.5 0 0 1 13-4.6" />
      <path d="M18.6 2.8v4.4h-4.4" />
      <g opacity="0.72">
        <path d="M19.5 13a7.5 7.5 0 0 1-13 4.6" />
        <path d="M5.4 21.2v-4.4h4.4" />
      </g>
    </g>
  </svg>
)

/** Zwei gefächerte Karten, die vordere mit Bild und Zeile */
export const KartenSymbol = ({ className = '' }: P) => (
  <svg viewBox="0 0 24 24" className={`symbol ${className}`} aria-hidden="true">
    <g transform="rotate(11 15 11)">
      <rect x="9.5" y="3" width="11" height="15" rx="2.2" fill={GOLD} />
      <path d="M18.3 3a2.2 2.2 0 0 1 2.2 2.2v10.6a2.2 2.2 0 0 1-2.2 2.2Z" fill="#fff" opacity="0.3" />
    </g>
    <rect x="3.5" y="4.8" width="11.5" height="15.6" rx="2.2" fill="currentColor" />
    <Schatten d="M5.7 4.8h.6v15.6h-.6a2.2 2.2 0 0 1-2.2-2.2V7c0-1.2 1-2.2 2.2-2.2Z" />
    <circle cx="9.7" cy="10" r="2.5" fill={PAPIER} />
    <path d="M7.3 15.6h4.8" stroke={PAPIER} strokeWidth="1.7" strokeLinecap="round" />
  </svg>
)

/** Klemmbrett mit Häkchen */
export const TestSymbol = ({ className = '' }: P) => (
  <svg viewBox="0 0 24 24" className={`symbol ${className}`} aria-hidden="true">
    <rect x="4" y="3.8" width="16" height="17.6" rx="2.6" fill="currentColor" />
    <Schatten d="M6.6 3.8h.4v17.6h-.4A2.6 2.6 0 0 1 4 18.8V6.4a2.6 2.6 0 0 1 2.6-2.6Z" />
    <rect x="6.6" y="6.4" width="10.8" height="12.6" rx="1.2" fill={PAPIER} />
    <rect x="8.4" y="2.2" width="7.2" height="4.2" rx="1.5" fill={GOLD} />
    <path d="m8.9 13 2.3 2.3 4-4.5" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/** Stoppuhr */
export const UhrSymbol = ({ className = '' }: P) => (
  <svg viewBox="0 0 24 24" className={`symbol ${className}`} aria-hidden="true">
    <path d="M9.7 1.6h4.6v2.6H9.7zM18.2 5l1.9 1.8-1.7 1.8-1.9-1.8z" fill="currentColor" />
    <circle cx="12" cy="13.2" r="8.8" fill="currentColor" />
    <Schatten d="M9 4.9a8.8 8.8 0 1 0 9.5 14.2A9.7 9.7 0 0 1 9 4.9Z" />
    <circle cx="12" cy="13.2" r="6" fill={PAPIER} />
    <path d="M12 13.2V7.2a6 6 0 0 1 5.2 9Z" fill={GOLD} />
    <path d="M12 9.4v3.9l2.5 1.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/** Zwei Pfeile, die sich kreuzen: verwechselte Wörter */
export const TauschSymbol = ({ className = '' }: P) => (
  <svg viewBox="0 0 24 24" className={`symbol ${className}`} aria-hidden="true">
    <g fill="none" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 17.5h3.2c3.8 0 5.8-11 9.8-11h3.3M17 3.3l3.3 3.2L17 9.7" stroke={GOLD} />
      <path d="M3.5 6.5h3.2c3.8 0 5.8 11 9.8 11h3.3M17 14.3l3.3 3.2-3.3 3.2" stroke="currentColor" />
    </g>
  </svg>
)

/** Hängematte zwischen zwei Palmen: der Pausentag */
export const PausenSymbol = ({ className = '' }: P) => (
  <svg viewBox="0 0 24 24" className={`symbol ${className}`} aria-hidden="true">
    <path d="M4.6 21.5C5.3 16 5 11 4 6.8M19.4 21.5c-.7-5.5-.4-10.5.6-14.7" fill="none" stroke="#8f5a2c" strokeWidth="1.9" strokeLinecap="round" />
    <g fill="#2f7d5b">
      <path d="M4 7C2.9 5.5 1.7 5 .6 5.4 1.7 3.5 3.3 3.9 4 5.3 4 3.5 5.3 2.3 7.4 2.9 6.2 3.5 5.7 4.4 5.3 5.5c1.5-.7 3 0 3.5 1.9C7.6 6.3 5.7 6.1 4 7Z" />
      <path d="M20 7c1.1-1.5 2.3-2 3.4-1.6-1.1-1.9-2.7-1.5-3.4-.1 0-1.8-1.3-3-3.4-2.4 1.2.6 1.7 1.5 2.1 2.6-1.5-.7-3 0-3.5 1.9C16.4 6.3 18.3 6.1 20 7Z" />
    </g>
    <path d="M4.7 11.5c2 5.6 12.6 5.6 14.6 0-1.2 8.6-13.4 8.6-14.6 0Z" fill="currentColor" stroke="currentColor" strokeWidth="0.8" strokeLinejoin="round" />
    <path d="M8 15.6c2.5 1.1 5.5 1.1 8 0" fill="none" stroke={GOLD} strokeWidth="1.1" strokeLinecap="round" />
  </svg>
)

export const ZahnradSymbol = ({ className = '' }: P) => (
  <svg viewBox="0 0 24 24" className={`symbol ${className}`} aria-hidden="true">
    {[0, 45, 90, 135].map((w) => (
      <rect key={w} x="9.9" y="1.8" width="4.2" height="20.4" rx="1.4" fill="currentColor" transform={`rotate(${w} 12 12)`} />
    ))}
    <circle cx="12" cy="12" r="7.4" fill="currentColor" />
    <circle cx="12" cy="12" r="3.1" className="zahnrad-loch" />
  </svg>
)

/** Richtig, fast oder falsch: an der Form erkennbar, nicht nur an der Farbe. */
export const ErgebnisZeichen = ({ art }: { art: 'richtig' | 'fast' | 'falsch' }) => (
  <svg viewBox="0 0 24 24" className={`zeichen z-${art}`} aria-hidden="true">
    {art === 'falsch' ? (
      <rect x="2.6" y="2.6" width="18.8" height="18.8" rx="5.4" fill="currentColor" />
    ) : (
      <circle cx="12" cy="12" r="10" fill="currentColor" />
    )}
    <path
      d={{ richtig: 'm7.4 12.6 3.2 3.2 6.2-7', fast: 'M7 13.4c1.6-2.6 3.3-2.6 5-1.2s3.4 1.4 5-1.2', falsch: 'm8.2 8.2 7.6 7.6m0-7.6-7.6 7.6' }[art]}
      fill="none"
      stroke="#fffdf8"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)
