// Eigene kleine Symbole statt Emojis in Leisten und Kacheln.
type P = { className?: string }

export const Flamme = ({ className = '' }: P) => (
  <svg className={`symbol ${className}`} viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M12.6 2.2c.4 3-1.2 4.6-2.6 6.2C8.6 10 7 11.8 7 14.6A5 5 0 0 0 12 19.8a5.2 5.2 0 0 0 5.2-5.3c0-2.2-1-3.6-1.8-4.7-.2 1.3-.9 2.2-1.8 2.6.6-3.6-.1-7.4-1-10.2Z"
      fill="currentColor"
    />
    <path
      d="M12.2 19.8a2.6 2.6 0 0 1-2.6-2.7c0-1.7 1.4-2.6 2.2-3.8.4 1 1 1.5 1.7 1.8.8.4 1.3 1.1 1.3 2a2.6 2.6 0 0 1-2.6 2.7Z"
      fill="#fcd116"
    />
  </svg>
)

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
