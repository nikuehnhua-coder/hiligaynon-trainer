// Sonnenaufgang zum Intro. Darf der Browser noch keinen Ton machen (auf dem iPhone immer), bleibt es still, und die erste Berührung bringt eine kurze Fassung.
import { introLaeuftNoch, nachIntro } from './intro/buehne'
import { zuhoeren } from './hoerzeit'
import { klaengeSichern, klaengeVorladen, klangLaden, spielen } from './klang'

/** Danach gehört der erste Tipp nicht mehr zum Öffnen der App */
const NOCH_START_MS = 25_000

/** Fertig gebaut ist die Datei auf den Beginn des Flugs gelegt; `intro los` setzt intro-spiel.ts */
const flugzeit = () => {
  const m = performance.getEntriesByName('intro los')[0]
  return m ? (performance.now() - m.startTime) / 1000 : 0
}
export function startklangEinrichten() {
  zuhoeren(() => {}) // schon jetzt merken, wann zum ersten Mal getippt wurde
  nachIntro(() => {
    // Erst wenn die Straße steht, damit der Start nicht langsamer wird
    window.setTimeout(() => void klaengeVorladen(['beginn', 'klick', 'muenzen']), 3500)
    window.setTimeout(() => void klaengeSichern(), 15_000)
  })
  if (!introLaeuftNoch()) return
  let fertig = false
  // Nur Chrome lässt Ton manchmal ohne Tipp zu (viel genutzte Seiten). Anderswo gar nicht erst versuchen, das kostet mitten im Flug Zeit
  if (navigator.vendor.startsWith('Google') && !navigator.userActivation?.hasBeenActive) {
    try {
      const probe = new AudioContext()
      if (probe.state === 'running') {
        fertig = true
        void klangLaden('start').then((b) => { const ab = flugzeit(); if (b && introLaeuftNoch() && ab < 2) spielen('start', { ab, ohneTipp: true }) })
      }
      void probe.close()
    } catch { /* dann eben still */ }
  }
  if (fertig) return
  nachIntro(() => void klangLaden('start-kurz'))
  const weg = () => { for (const e of ['click', 'touchend', 'keydown']) window.removeEventListener(e, tipp, true) }
  const tipp = () => {
    weg()
    if (performance.now() < NOCH_START_MS) spielen('start-kurz', { warten: 700 })
  }
  for (const e of ['click', 'touchend', 'keydown']) window.addEventListener(e, tipp, { capture: true, passive: true })
}
