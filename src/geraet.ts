// Verhalten wie eine native App auf dem iPhone: kein Zoom, Bildschirmtastatur, Farbe hinter der Statusleiste.

import { lichtUm, stundeJetzt } from './strasse/neu/tageszeit'

const FLAECHEN = { meer: '#0f5257', sand: '#f7f2e8' }

/** Farbe am oberen Rand (Statusleiste, Browserleiste), falls iOS die App nicht selbst darunter zeichnet. */
export function randfarbe(flaeche: keyof typeof FLAECHEN | 'himmel') {
  // Der Himmel der Startseite richtet sich nach der Uhrzeit
  const farbe = flaeche === 'himmel' ? lichtUm(stundeJetzt()).himmel[0] : FLAECHEN[flaeche]
  document.documentElement.style.backgroundColor = farbe
  document.documentElement.style.setProperty('--rand', farbe) // Safari färbt die Leiste oben nach dem Seitenhintergrund (styles.css)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', farbe)
}

export function geraetEinrichten() {
  // Safari ignoriert user-scalable=no im Browser-Tab; dort die Zoom-Geste selbst abfangen
  for (const art of ['gesturestart', 'gesturechange', 'gestureend'])
    document.addEventListener(art, (e) => e.preventDefault(), { passive: false })

  // Kontextmenü beim langen Drücken: auf dem Handy nur dort, wo man Text markieren kann
  if (window.matchMedia('(pointer: coarse)').matches)
    document.addEventListener('contextmenu', (e) => {
      if (!(e.target as Element).closest?.('input, textarea, .wb-details, .details, .beispiel')) e.preventDefault()
    })

  tastaturBeobachten()
}

/** Safari verkleinert die Seite nicht, wenn die Tastatur aufgeht. Ihre Höhe steht deshalb in --tastatur. */
function tastaturBeobachten() {
  const sicht = window.visualViewport
  if (!sicht || !window.matchMedia('(pointer: coarse)').matches) return
  const html = document.documentElement
  const messen = () => {
    // Seit iOS 27 schrumpft innerHeight mit; clientHeight bleibt die Höhe ohne Tastatur
    const hoehe = Math.round(Math.max(window.innerHeight, html.clientHeight) - sicht.height)
    const offen = hoehe > 120 // kleinere Unterschiede sind Browserleisten
    html.classList.toggle('tastatur-offen', offen)
    html.style.setProperty('--tastatur', offen ? `${hoehe}px` : '0px')
    // iOS schiebt die Seite beim Fokussieren hoch. Passt das Eingabefeld auch ohne Scrollen über die
    // Tastatur, zurück an den Anfang (im Querformat ist dafür zu wenig Platz, dort bleibt es wie es ist).
    const feld = document.querySelector('.lektion .eingabe, .lernen .eingabe')
    if (offen && feld && feld.getBoundingClientRect().bottom + window.scrollY < sicht.height - 8)
      window.scrollTo(0, 0)
  }
  sicht.addEventListener('resize', messen)
}
