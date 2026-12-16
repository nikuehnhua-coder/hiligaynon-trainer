// Gemeinsame Einstellung „Wie wird abgefragt?“ – gilt in Lektionen und beim Wiederholen gleichermaßen.
import { useLiveQuery } from 'dexie-react-hooks'
import { holeEinstellung, setzeEinstellung } from './db'
import { STANDARD_RICHTUNG, type RichtungsWahl } from './lernen'

export type Lernmodus = 'gemischt' | 'aufdecken' | 'auswahl' | 'tippen'
export const STANDARD_MODUS: Lernmodus = 'gemischt'

export const MODI: { wert: Lernmodus; text: string }[] = [
  { wert: 'gemischt', text: 'Gemischt' },
  { wert: 'aufdecken', text: 'Aufdecken' },
  { wert: 'auswahl', text: 'Auswahl' },
  { wert: 'tippen', text: 'Tippen' },
]

export const RICHTUNGEN: { wert: RichtungsWahl; text: string }[] = [
  { wert: 'beide', text: 'Beide' },
  { wert: 'hil-de', text: 'Hil → De' },
  { wert: 'de-hil', text: 'De → Hil' },
]

/** Aktuelle Abfrage-Einstellung (undefined, solange sie noch lädt). */
export function useAbfrage(): { modus: Lernmodus; richtung: RichtungsWahl } | undefined {
  return useLiveQuery(async () => ({
    modus: await holeEinstellung<Lernmodus>('lernmodus', STANDARD_MODUS),
    richtung: await holeEinstellung<RichtungsWahl>('richtung', STANDARD_RICHTUNG),
  }))
}

export function AbfrageSchalter({ gesperrt = false }: { gesperrt?: boolean }) {
  const abfrage = useAbfrage()
  if (!abfrage) return null
  return (
    <div className={`schalter ${gesperrt ? 'gesperrt' : ''}`}>
      <Segmente werte={MODI} aktiv={abfrage.modus} onWahl={(m) => setzeEinstellung('lernmodus', m)} />
      <Segmente werte={RICHTUNGEN} aktiv={abfrage.richtung} onWahl={(r) => setzeEinstellung('richtung', r)} />
    </div>
  )
}

export function Segmente<T extends string>({
  werte,
  aktiv,
  onWahl,
}: {
  werte: { wert: T; text: string }[]
  aktiv: T
  onWahl: (w: T) => void
}) {
  return (
    <div className="segmente" role="radiogroup">
      {werte.map((w) => (
        <button
          key={w.wert}
          type="button"
          role="radio"
          aria-checked={w.wert === aktiv}
          className={w.wert === aktiv ? 'aktiv' : ''}
          onClick={(e) => {
            e.currentTarget.blur() // sonst lösen Leertaste/Enter später wieder diesen Knopf aus
            onWahl(w.wert)
          }}
        >
          {w.text}
        </button>
      ))}
    </div>
  )
}
