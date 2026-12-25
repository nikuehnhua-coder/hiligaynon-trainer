// Tasten für alles, was sich als Blatt über die Seite legt: Esc schließt es, und solange es offen ist, kommt keine Taste bei der Aufgabe dahinter an.
import { useEffect, useRef } from 'react'

/** Gibt den Ref für das Blatt zurück: Beim Öffnen geht der Fokus hinein, beim Schließen dorthin zurück, wo er war */
export function useBlattTasten<T extends HTMLElement>(zu: () => void) {
  const blatt = useRef<T>(null)
  const ref = useRef(zu)
  useEffect(() => {
    ref.current = zu
  })
  useEffect(() => {
    const davor = document.activeElement as HTMLElement | null
    if (!blatt.current?.contains(davor)) blatt.current?.focus({ preventScroll: true })
    // In der Einfangphase und vor allen anderen. Enter, Leertaste und Tab wirken trotzdem: Das macht der Browser selbst
    const taste = (e: KeyboardEvent) => {
      e.stopImmediatePropagation()
      if (e.key === 'Escape' && !e.repeat) ref.current()
    }
    window.addEventListener('keydown', taste, true)
    return () => {
      window.removeEventListener('keydown', taste, true)
      if (davor?.isConnected) davor.focus({ preventScroll: true })
    }
  }, [])
  return blatt
}
