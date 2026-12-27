// Verhalten wie eine native App auf dem iPhone: kein Zoom, Bildschirmtastatur, Farbe hinter der Statusleiste.

import { lichtUm, stundeJetzt } from './strasse/neu/tageszeit'
import { tastaturBeobachten } from './tastatur'

const FLAECHEN = { meer: '#0f5257', sand: '#f7f2e8' }

let [himmelOben, jetzt]: [string | null, string] = [null, 'himmel']
/** Die Szene meldet die Farbe ihrer Oberkante (mit Dunst und Verlauf), damit beim Dehnen keine Stufe zu sehen ist. */
export function himmelsrand(farbe: string) {
  himmelOben = farbe
  if (jetzt === 'himmel') randfarbe('himmel')
}

/** Farbe am oberen Rand (Statusleiste, Browserleiste), falls iOS die App nicht selbst darunter zeichnet. */
export function randfarbe(flaeche: keyof typeof FLAECHEN | 'himmel') {
  jetzt = flaeche
  // Der Himmel der Startseite richtet sich nach der Uhrzeit
  const farbe = flaeche === 'himmel' ? (himmelOben ?? lichtUm(stundeJetzt()).himmel[0]) : FLAECHEN[flaeche]
  document.documentElement.style.backgroundColor = farbe
  document.documentElement.style.setProperty('--rand', farbe) // Safari färbt die Leiste oben nach dem Seitenhintergrund (styles.css)
  // Solange das Intro läuft, gehört die Leiste ihm; es holt sich die Farbe am Ende aus --rand (intro/intro-spiel.ts)
  if (!document.querySelector('#intro:not(.oeffnet)')) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', farbe)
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

  tastaturBeobachten(volleHoehe)
}

/** Am Handy scrollen die vier Hauptseiten in einem eigenen Bereich (.rolle in styles.css), nicht die ganze Seite */
const rolle = () => { const r = document.querySelector<HTMLElement>('.rolle'); return r && getComputedStyle(r).overflowY === 'auto' ? r : null }
export const gescrollt = () => rolle()?.scrollTop ?? window.scrollY
export function scrollen(um: number) {
  ;(rolle() ?? window).scrollBy(0, um)
}
export function nachOben() {
  rolle()?.scrollTo(0, 0)
  window.scrollTo(0, 0)
}

let holtHoehe = false
/**
 * iOS lässt die App vom Homescreen nach dem Schließen der Tastatur zu niedrig stehen (unten bleibt ein Streifen in Höhe der
 * Statusleiste frei). Ein winziges Scrollen auf einer kurz zu hohen Seite holt die volle Höhe zurück.
 */
function volleHoehe() {
  if (holtHoehe || !(navigator as { standalone?: boolean }).standalone) return
  const quer = window.innerWidth > window.innerHeight
  const soll = quer ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height)
  if (window.innerHeight >= soll - 4) return
  holtHoehe = true
  const html = document.documentElement
  const y = window.scrollY
  html.style.height = '102lvh'
  window.setTimeout(() => window.scrollTo(0, y + 2), 60)
  window.setTimeout(() => {
    window.scrollTo(0, y)
    html.style.height = ''
  }, 260)
  window.setTimeout(() => (holtHoehe = false), 600)
}
