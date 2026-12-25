// Eigene kleine Symbole statt Emojis in Leisten und Kacheln.
type P = { className?: string }

/** Flamme: eine Form mit goldener Mitte. Wächst mit der Serie nicht, wird aber grau, solange heute nichts geübt ist. */
export const Flamme = ({ className = '' }: P) => (
  <svg className={`symbol flamme ${className}`} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M13 1.6c.5 3.4-1 5.2-3 7.2-2.3 2.3-4.8 4.3-4.8 7.7 0 3.7 3 6.3 6.9 6.3s6.9-2.7 6.9-6.5c0-2.9-1.2-4.9-2.5-6.5-.3 1.3-1 2.2-1.9 2.7.6-4.2.4-8.2-1.6-10.9Z" fill="currentColor" />
    <path className="fl-mitte" d="M12.1 21c-2.1 0-3.6-1.4-3.6-3.4 0-2.2 1.7-3.4 3-5.3.4 1.6 1.3 2.3 2.2 3 1 .7 1.9 1.3 1.9 2.7 0 1.8-1.5 3-3.5 3Z" fill="#dfae3d" />
  </svg>
)

// Alle Symbole wie die der unteren Leiste (TabSymbole.tsx): flache Fläche in `currentColor`, höchstens eine zweite Farbe, kein Glanz.
const PAPIER = '#fffdf8'
const GOLD = '#dfae3d'

/** Buch mit Lesezeichen, wie in der unteren Leiste */
export const Buch = ({ className = '' }: P) => (
  <svg className={`symbol ${className}`} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6.8 2h11.8c.9 0 1.6.7 1.6 1.6v16.8c0 .9-.7 1.6-1.6 1.6H6.8A2.8 2.8 0 0 1 4 19.2V4.8A2.8 2.8 0 0 1 6.8 2Z" fill="currentColor" />
    <path d="M7 17.5h11.6v2.3H7a1.15 1.15 0 0 1 0-2.3Z" fill={PAPIER} />
    <path d="M12.4 2h4.2v9l-2.1-1.8L12.4 11Z" fill={GOLD} />
  </svg>
)

/** Holzstempel mit rundem Griff und farbigem Abdruck */
export const StempelSymbol = ({ className = '' }: P) => (
  <svg className={`symbol ${className}`} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M10.4 7.5h3.2l.9 5h-5Z" fill="#b8793f" />
    <circle cx="12" cy="5.2" r="3.5" fill="#cf9150" />
    <rect x="4.2" y="11.8" width="15.6" height="5.4" rx="1.6" fill="currentColor" />
    <rect x="5.2" y="19.2" width="13.6" height="2.2" rx="1.1" fill="currentColor" opacity="0.4" />
  </svg>
)

export const Blitz = ({ className = '' }: P) => (
  <svg className={`symbol ${className}`} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M13.5 2.5 5 13.6h6l-1.2 7.9L19 10h-6.2Z" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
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

/** Pfeil zurück: letzte Antwort zurücknehmen */
export const Zurueck = ({ className = '' }: P) => (
  <svg className={`symbol ${className}`} viewBox="0 0 24 24" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="2.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 4.2 4.4 8.8 9 13.4" />
      <path d="M4.8 8.8h9a5.6 5.6 0 0 1 0 11.2H9.4" />
    </g>
  </svg>
)

/** Kopfhörer */
export const HoerSymbol = ({ className = '' }: P) => (
  <svg viewBox="0 0 24 24" className={`symbol ${className}`} aria-hidden="true">
    <path d="M4.6 14.5v-2.1a7.4 7.4 0 0 1 14.8 0v2.1" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    <rect x="2.8" y="13" width="5" height="8" rx="2.2" fill={GOLD} />
    <rect x="16.2" y="13" width="5" height="8" rx="2.2" fill={GOLD} />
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
    <circle cx="9.7" cy="10" r="2.5" fill={PAPIER} />
    <path d="M7.3 15.6h4.8" stroke={PAPIER} strokeWidth="1.7" strokeLinecap="round" />
  </svg>
)

/** Klemmbrett mit Häkchen */
export const TestSymbol = ({ className = '' }: P) => (
  <svg viewBox="0 0 24 24" className={`symbol ${className}`} aria-hidden="true">
    <rect x="4" y="3.8" width="16" height="17.6" rx="2.6" fill="currentColor" />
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
