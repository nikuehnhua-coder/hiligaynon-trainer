// Die eine Zahl für „fällig“ in der ganzen App (gezählt wird in lernen.ts).
import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { heuteZaehlen, type Heute } from './lernen'

/** Zählt neu, sobald sich etwas ändert: eine Antwort, die Richtung, ein anderes Gerät oder nur die Uhr (Karten werden zu
 *  einer Uhrzeit fällig, ohne dass jemand etwas speichert). */
export function useHeute(): Heute | undefined {
  const [takt, setTakt] = useState(0)
  const heute = useLiveQuery(heuteZaehlen, [takt])
  useEffect(() => {
    if (!heute) return
    const neu = () => setTakt((n) => n + 1)
    const uhr = setTimeout(neu, Math.min(2 ** 31 - 1, Math.max(1000, heute.bis - Date.now() + 500)))
    // Im Hintergrund stehen die Uhren still
    const zurueck = () => document.visibilityState === 'visible' && Date.now() >= heute.bis && neu()
    document.addEventListener('visibilitychange', zurueck)
    return () => {
      clearTimeout(uhr)
      document.removeEventListener('visibilitychange', zurueck)
    }
  }, [heute])
  return heute
}
