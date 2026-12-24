// Misst die Lernzeit: nur, solange die App zu sehen ist, und höchstens eine Minute je Antwort (sonst zählt die Kaffeepause mit).
import { useMemo } from 'react'

const HOECHSTENS_MS = 60_000

export function lernUhr(jetzt = () => performance.now(), sichtbar = () => !document.hidden) {
  let seit = sichtbar() ? jetzt() : null
  let bisher = 0
  return {
    /** Beim Wechsel zwischen sichtbar und verdeckt aufrufen. */
    wechsel() {
      if (seit !== null) bisher += jetzt() - seit
      seit = sichtbar() ? jetzt() : null
    },
    /** Zeit seit dem letzten Abholen (ms), ohne sie zurückzusetzen. */
    stand: () => bisher + (seit === null ? 0 : jetzt() - seit),
    /** Zeit seit dem letzten Abholen, gedeckelt; danach beginnt die Messung von vorn. */
    abholen() {
      const ms = Math.min(HOECHSTENS_MS, Math.round(this.stand()))
      bisher = 0
      seit = sichtbar() ? jetzt() : null
      return ms
    },
  }
}

export function useLernUhr() {
  return useMemo(() => {
    const uhr = lernUhr()
    let aktiv = false
    return {
      ...uhr,
      abholen: () => uhr.abholen(),
      /** In einem Effekt aufrufen; gibt die Funktion zum Aufräumen zurück. */
      beobachten() {
        if (!aktiv) document.addEventListener('visibilitychange', uhr.wechsel)
        aktiv = true
        return () => {
          document.removeEventListener('visibilitychange', uhr.wechsel)
          aktiv = false
        }
      },
    }
  }, [])
}
