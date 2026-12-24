// Symbole der unteren Leiste: drei Sätze, eingebaut ist GEWAEHLT, die anderen zeigt die Prüfseite (/logo/symbole.html).
// Jeder Satz nutzt nur drei Farben: --ts-form (Grundform), --ts-akzent (zweite Farbe) und --ts-grund (Aussparung, wie die Leiste).
// Gruppen mit der Klasse „ts-beweg“ bewegen sich kurz, wenn man den Punkt auswählt (wiederholen.css).
import type { ReactNode } from 'react'

export type TabName = 'lernen' | 'vokabeln' | 'woerterbuch' | 'profil'
export type SymbolSatz = Record<TabName, ReactNode>

const form = 'var(--ts-form)'
const akzent = 'var(--ts-akzent)'
const grund = 'var(--ts-grund)'

/** A „Straße“: flächige Formen aus der Szene. Jeepney von der Seite, zwei Karten, Buch mit A und Lesezeichen, Person mit Strohhut. */
const strasse: SymbolSatz = {
  lernen: (
    <>
      <g className="ts-beweg">
        <path d="M4.2 3h3.4v1.9H4.2ZM8.7 2.2h4v2.7h-4Z" fill={akzent} />
        <path d="M1.7 5.4h17.6c.7 0 1.2.5 1.2 1.1s-.5 1.1-1.2 1.1h-.6l.8 4.2 2.2.4c.7.1 1.1.7 1.1 1.3v3.4c0 .6-.4 1-1 1H1.6c-.6 0-1-.4-1-1V6.5c0-.6.5-1.1 1.1-1.1Z" fill={form} />
        <path d="M2.7 8.5h2.8v3H2.7ZM6.6 8.5h2.8v3H6.6ZM10.5 8.5h2.8v3h-2.8ZM14.4 8.5h2.3l.7 3h-3Z" fill={grund} />
        <path d="M.6 13.3h22.2v1.7H.6Z" fill={akzent} />
      </g>
      <circle cx="5.6" cy="18.3" r="2.7" fill={form} stroke={grund} strokeWidth="1.3" />
      <circle cx="17.9" cy="18.3" r="2.7" fill={form} stroke={grund} strokeWidth="1.3" />
    </>
  ),
  vokabeln: (
    <>
      <g className="ts-beweg">
        <rect x="8.6" y="3.8" width="10.4" height="14.6" rx="2" transform="rotate(12 13.8 11)" fill={akzent} />
      </g>
      <rect x="2.3" y="5.6" width="11.6" height="16" rx="2.4" fill={form} stroke={grund} strokeWidth="1.3" />
      <path d="M5.6 11.3h5M5.6 14.9h3" stroke={grund} strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  woerterbuch: (
    <>
      <path d="M6.8 2.8h11.4c.9 0 1.6.7 1.6 1.6v15.2c0 .9-.7 1.6-1.6 1.6H6.8a2.8 2.8 0 0 1-2.8-2.8V5.6a2.8 2.8 0 0 1 2.8-2.8Z" fill={form} />
      <path d="M7 16.8h11.2v2.2H7a1.1 1.1 0 0 1 0-2.2Z" fill={grund} />
      <path d="M6.7 13.4 9.4 6.2l2.7 7.2M7.7 11.1h3.4" fill="none" stroke={grund} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <g className="ts-beweg">
        <path d="M14.2 2.8h3.6v7.8L16 9.1l-1.8 1.5Z" fill={akzent} />
      </g>
    </>
  ),
  profil: (
    <>
      <path d="M8 9.6h8v.9a4 4 0 0 1-8 0Z" fill={form} />
      <path d="M4 21.2c.4-3.7 3.6-5.6 8-5.6s7.6 1.9 8 5.6Z" fill={form} />
      <g className="ts-beweg">
        <path d="M7.9 7.2C8 4.4 9.6 2.8 12 2.8s4 1.6 4.1 4.4Z" fill={akzent} />
        <rect x="3.6" y="7" width="16.8" height="2.5" rx="1.25" fill={akzent} />
      </g>
    </>
  ),
}

const strich = { fill: 'var(--ts-fuell)', stroke: form, strokeWidth: 1.9, strokeLinejoin: 'round', strokeLinecap: 'round' } as const

/** B „Kontur“: gleich starke Linien, ausgewählt mit Gold gefüllt. Jeepney von vorn. */
const kontur: SymbolSatz = {
  lernen: (
    <g className="ts-beweg">
      <path d="M6.6 18.2v2.6M17.4 18.2v2.6" {...strich} strokeWidth="3" />
      <path d="M5.6 5h12.8c.9 0 1.6.6 1.7 1.5l.8 5.6v4.9c0 .7-.5 1.2-1.2 1.2H4.3c-.7 0-1.2-.5-1.2-1.2v-4.9l.8-5.6C4 5.6 4.7 5 5.6 5Z" {...strich} />
      <path d="M3.4 11.7h17.2M12 5v6.7M9.7 15.1h4.6M8.2 2.5h7.6" {...strich} fill="none" />
      <circle cx="6.5" cy="15" r="1.2" fill={form} />
      <circle cx="17.5" cy="15" r="1.2" fill={form} />
    </g>
  ),
  vokabeln: (
    <>
      <g className="ts-beweg">
        <path d="M9.8 3.2h8.4c1.1 0 2 .9 2 2v10.2c0 1.1-.9 2-2 2" {...strich} fill="none" />
      </g>
      <rect x="3.6" y="6.6" width="11.6" height="14.2" rx="2" {...strich} />
      <path d="M6.9 11.6h5M6.9 15.2h2.8" {...strich} fill="none" />
    </>
  ),
  woerterbuch: (
    <>
      <path d="M7 3h12.4v18H7a2.4 2.4 0 0 1-2.4-2.4V5.4A2.4 2.4 0 0 1 7 3Z" {...strich} />
      <path d="M4.7 18.4c.2-1.2 1.1-2 2.3-2h12.4" {...strich} fill="none" />
      <g className="ts-beweg">
        <path d="M12 3.2h3.8v7.4l-1.9-1.5-1.9 1.5Z" fill={form} stroke={form} strokeWidth="1" strokeLinejoin="round" />
      </g>
    </>
  ),
  profil: (
    <>
      <path d="M8.2 9.2v1a3.8 3.8 0 0 0 7.6 0v-1" {...strich} fill="none" />
      <path d="M4.4 21c.4-3.5 3.4-5 7.6-5s7.2 1.5 7.6 5Z" {...strich} />
      <g className="ts-beweg">
        <path d="M8 8.2c0-3 1.5-5 4-5s4 2 4 5" {...strich} />
        <path d="M3.8 8.4h16.4" {...strich} fill="none" />
      </g>
    </>
  ),
}

/** C „Reise“: Jeepney von vorn, Karte mit Sprechblase, offenes Buch mit Lesebändchen, Stempelheft. */
const reise: SymbolSatz = {
  lernen: (
    <>
      <rect x="4.8" y="17" width="3.6" height="4.4" rx="1.2" fill={form} />
      <rect x="15.6" y="17" width="3.6" height="4.4" rx="1.2" fill={form} />
      <g className="ts-beweg">
        <rect x="6.8" y="2" width="10.4" height="2.8" rx="1" fill={akzent} />
        <path d="M5.6 4.8h12.8c.9 0 1.7.7 1.8 1.6l.9 6v5c0 .8-.6 1.4-1.4 1.4H4.3c-.8 0-1.4-.6-1.4-1.4v-5l.9-6c.1-.9.9-1.6 1.8-1.6Z" fill={form} />
        <path d="M6.2 6.8h5v4.2H5.6ZM12.8 6.8h5l.6 4.2h-5.6Z" fill={grund} />
        <circle cx="6.5" cy="14.9" r="1.5" fill={akzent} />
        <circle cx="17.5" cy="14.9" r="1.5" fill={akzent} />
        <path d="M10 14h4M10 16.2h4" stroke={grund} strokeWidth="1.2" strokeLinecap="round" />
      </g>
    </>
  ),
  vokabeln: (
    <>
      <rect x="2.8" y="7.4" width="12.4" height="13.8" rx="2.4" fill={form} />
      <path d="M6 16.8h5.6" stroke={grund} strokeWidth="1.8" strokeLinecap="round" />
      <g className="ts-beweg">
        <path d="M11.4 2.6h8c1.2 0 2.2 1 2.2 2.2v4.8c0 1.2-1 2.2-2.2 2.2h-3.8l-3.2 2.8v-2.8h-1c-1.2 0-2.2-1-2.2-2.2V4.8c0-1.2 1-2.2 2.2-2.2Z" fill={akzent} stroke={grund} strokeWidth="1.3" />
      </g>
    </>
  ),
  woerterbuch: (
    <>
      <path d="M11.3 6.4C9.2 4.7 6.4 4 3 4c-.6 0-1 .4-1 1v12.6c0 .6.4 1 1 1 3.4 0 6.2.7 8.3 2.4Z" fill={form} />
      <path d="M12.7 6.4C14.8 4.7 17.6 4 21 4c.6 0 1 .4 1 1v12.6c0 .6-.4 1-1 1-3.4 0-6.2.7-8.3 2.4Z" fill={form} />
      <g className="ts-beweg">
        <path d="M15.4 4.5c1.1-.3 2.3-.5 3.5-.5v8.3l-1.8-1.3-1.7 1.7Z" fill={akzent} />
      </g>
    </>
  ),
  profil: (
    <>
      <path d="M5.8 2.6h12.6c1 0 1.8.8 1.8 1.8v15.2c0 1-.8 1.8-1.8 1.8H5.8c-1.2 0-2.2-1-2.2-2.2V4.8c0-1.2 1-2.2 2.2-2.2Z" fill={form} />
      <path d="M7.2 2.6v18.8" stroke={grund} strokeWidth="1.2" />
      <g className="ts-beweg">
        <circle cx="13.7" cy="10.2" r="4" fill={akzent} />
        <path d="m11.9 10.3 1.3 1.3 2.4-2.7" fill="none" stroke={form} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <path d="M11 17.4h5.4" stroke={grund} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
}

export const SAETZE = { strasse, kontur, reise }
export type SatzName = keyof typeof SAETZE
export const GEWAEHLT: SatzName = 'strasse'

export const TabSymbol = ({ name, satz = GEWAEHLT }: { name: TabName; satz?: SatzName }) => (
  <svg viewBox="0 0 24 24" className={`tab-symbol ts-${name}`} aria-hidden="true">
    {SAETZE[satz][name]}
  </svg>
)
