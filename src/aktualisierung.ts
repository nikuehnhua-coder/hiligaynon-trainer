// Neue App-Versionen: Eine App auf dem Homescreen bleibt oft tagelang im Hintergrund offen und würde nie
// nachsehen. Deshalb: beim Zurückkehren und stündlich prüfen, im Hintergrund laden und erst wechseln, wenn es
// nicht stört (nie mitten in einer Lektion).
import { registerSW } from 'virtual:pwa-register'
import { introLaeuftNoch } from './intro/buehne'

const PRUEFEN_MS = 60 * 60 * 1000
const GLEICH_NACH_START_MS = 15_000

let bereit = false
let beschaeftigt = false
let wechseln: (() => Promise<void>) | null = null

/** Während Lektion, Test und Wiederholen wird nicht neu geladen. */
export function aktualisierungPausieren(pause: boolean) {
  beschaeftigt = pause
}

export function aktualisierungEinrichten() {
  const gestartet = Date.now()
  let registrierung: ServiceWorkerRegistration | undefined
  let zuletzt = Date.now()

  const versuchen = () => {
    if (bereit && !beschaeftigt && !document.querySelector('.blatt, .dialog, .sch')) wechseln?.()
  }
  const pruefen = () => {
    if (!registrierung || !navigator.onLine) return
    zuletzt = Date.now()
    registrierung.update().catch(() => {}) // offline: später wieder
  }

  wechseln = registerSW({
    immediate: true,
    onNeedRefresh() {
      bereit = true
      // Mitten in der Startanimation blitzte es: Dann kommt sie beim Weglegen oder beim nächsten Öffnen
      if (document.hidden || (!introLaeuftNoch() && Date.now() - gestartet < GLEICH_NACH_START_MS)) versuchen()
    },
    onRegisteredSW(_url, r) {
      registrierung = r
    },
  })

  document.addEventListener('visibilitychange', () => {
    versuchen()
    if (!document.hidden && Date.now() - zuletzt > 60_000) pruefen()
  })
  window.addEventListener('online', pruefen)
  window.setInterval(pruefen, PRUEFEN_MS)
}
