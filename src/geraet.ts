// Verhalten wie eine native App auf dem iPhone: kein Zoom, Bildschirmtastatur, Farbe hinter der Statusleiste.

import { lichtUm, stundeJetzt } from './strasse/neu/tageszeit'
import { tastaturBeobachten } from './tastatur'

const FLAECHEN = { meer: '#0f5257', sand: '#f7f2e8' }

let [himmelOben, jetzt, dunkel]: [string | null, keyof typeof FLAECHEN | 'himmel', boolean] = [null, 'himmel', false]
const SCHLEIER = [10, 32, 35, 0.58] // wie .sch-ring in schaffnerin/schaffnerin.css
/** Die Szene meldet die Farbe ihrer Oberkante (mit Dunst und Verlauf), damit beim Dehnen keine Stufe zu sehen ist. */
export function himmelsrand(farbe: string) {
  himmelOben = farbe
  if (jetzt === 'himmel') randfarbe('himmel')
}

/** Vollbild mit eigenem Himmel (Lektionsende): Der Rand nimmt dessen Farbe an, bis wieder `randfarbe` gerufen wird. */
export function randMalen(farbe: string) {
  document.documentElement.style.backgroundColor = farbe
  document.documentElement.style.setProperty('--rand', farbe)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', farbe)
}

/** Farbe am oberen Rand (Statusleiste, Browserleiste), falls iOS die App nicht selbst darunter zeichnet. */
export function randfarbe(flaeche: keyof typeof FLAECHEN | 'himmel') {
  jetzt = flaeche
  // Der Himmel der Startseite richtet sich nach der Uhrzeit
  const hell = flaeche === 'himmel' ? (himmelOben ?? lichtUm(stundeJetzt()).himmel[0]) : FLAECHEN[flaeche]
  const farbe = dunkel ? abgedunkelt(hell) : hell
  document.documentElement.style.backgroundColor = farbe
  document.documentElement.style.setProperty('--rand', farbe) // Safari färbt die Leiste oben nach dem Seitenhintergrund (styles.css)
  // Solange das Intro läuft, gehört die Leiste ihm; es holt sich die Farbe am Ende aus --rand (intro/intro-spiel.ts)
  if (!document.querySelector('#intro:not(.oeffnet)')) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', farbe)
}

/** Dieselbe Farbe unter dem dunklen Schleier der Einführung */
function abgedunkelt(farbe: string) {
  const stift = document.createElement('canvas').getContext('2d')
  if (!stift) return farbe
  stift.fillStyle = farbe
  const hex = stift.fillStyle
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return farbe
  return `#${[1, 3, 5].map((i, n) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - SCHLEIER[3]) + SCHLEIER[n] * SCHLEIER[3]).toString(16).padStart(2, '0')).join('')}`
}
/** Solange die Einführung den Schirm abdunkelt, wird auch die Leiste mit der Uhr dunkel */
export function randAbdunkeln(an: boolean) {
  if (an === dunkel) return
  dunkel = an
  randfarbe(jetzt)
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
