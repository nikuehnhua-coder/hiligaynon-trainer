// Intro beim Öffnen der App. Die Fläche #intro steht schon in index.html, damit nie ein weißer Bildschirm zu sehen ist; ob es läuft,
// entscheidet das kleine Skript dort (einmal je Öffnen, nicht nach einem Update und nicht im Prüfmodus). Antippen oder eine Taste überspringt.
import { buehneHolen, introSteht, introVorbei, strahlenSitzen } from './buehne.ts'
import { spielen } from './intro-spiel.ts'

/** Erfüllt, sobald die App laden darf (siehe intro-spiel.ts), spätestens nach 0,7 Sekunden */
let los = () => {}
export const introLaeuft = new Promise<void>((f) => (los = f))

const flaeche = document.getElementById('intro')

if (flaeche && !document.documentElement.classList.contains('ohne-intro')) {
  const taste = (e: KeyboardEvent) => {
    if (!e.metaKey && !e.ctrlKey && !e.altKey && !/^(Shift|CapsLock|Fn)$/.test(e.key)) ueberspringen()
  }
  const { ueberspringen } = spielen(flaeche, {
    ruhig: matchMedia('(prefers-reduced-motion: reduce)').matches,
    // Steht statt des Lernen-Tabs etwas anderes da (Fehlermeldung), wird nicht auf die Szene gewartet
    bereit: () => buehneHolen() ?? (document.querySelector('.app') && !document.querySelector('.app.mit-tabs') ? 'einfach' : null),
    bedienbar: () => !!document.querySelector('.halt-info .haupt'),
    laeuft: los,
    ruht: introSteht,
    sitzt: strahlenSitzen,
    fertig() {
      window.removeEventListener('keydown', taste)
      flaeche.remove()
      introVorbei()
    },
  })
  window.setTimeout(los, 700)
  window.addEventListener('keydown', taste)
  flaeche.addEventListener('click', ueberspringen) // ein echter Tipp, nicht schon ein aufgelegter Finger
} else {
  flaeche?.remove()
  los()
}
