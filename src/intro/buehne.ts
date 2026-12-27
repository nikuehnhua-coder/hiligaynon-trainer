// Verbindung zwischen Intro und Straßen-Szene. Die Szene meldet, sobald sie fertig gezeichnet ist und wo Sonne oder Mond stehen;
// das Intro fährt genau dorthin. Hier hängt sich später auch die Kamerafahrt ein (nachIntro).

/** Alles, was das Intro über den Himmel der Szene wissen muss. Längen in Bildpunkten des Fensters. */
export interface Landeplatz {
  x: number
  y: number
  r: number
  /** Farbe von Sonne oder Mond; `mond`: mit Kratern */
  farbe: string
  mond: boolean
  /** Verlauf des Himmels: vier Farben bei 0, 0.42, 0.76 und 1 zwischen `oben` und `horizont` */
  himmel: readonly [string, string, string, string]
  oben: number
  horizont: number
}
export interface Buehne {
  landeplatz: () => Landeplatz | null
  /** Lässt die Ebenen der Szene weich an ihren Platz steigen; gibt die laufenden Bewegungen zurück */
  auftauchen: (dauer: number) => Animation[]
}
/** `einfach`: Die Szene kommt nicht (oder zu spät), es steht nur die einfache Ansicht da */
type Stand = Buehne | 'einfach' | null

let stand: Stand = null
export const buehneMelden = (b: Stand) => {
  stand = b
}
/** Solange gesperrt, wartet das Intro noch: Die Kamera wird gerade ans Ende des Staus gestellt */
let sperre = false
export const buehneSperren = (ja: boolean) => {
  sperre = ja
}
export const buehneHolen = () => (sperre && stand !== 'einfach' ? null : stand)

let vorbei = typeof document === 'undefined' || !document.getElementById('intro') || document.documentElement.classList.contains('ohne-intro')
const wartend = new Set<() => void>()
export const introLaeuftNoch = () => !vorbei
/** Erfüllt, sobald im Intro alles stillsteht (oder keines läuft). Erst dann wird die Straße aufgebaut: Das hält in Safari kurz das ganze Bild an,
 *  mitten im Flug der Strahlen sah man es stocken. Andere Browser zeichnen das Intro unabhängig davon weiter und warten nicht. Spätestens nach 5 Sekunden, falls das Intro hängt */
export let introSteht = () => {}
export const introRuht = new Promise<void>((f) => {
  introSteht = f
  if (vorbei || !navigator.vendor.startsWith('Apple')) f()
  else window.setTimeout(f, 5000)
})
/** Vor einer Kamerafahrt am Stau ist mehr aufzubauen: Dann geht es schon los, wenn die Strahlen sitzen und nur noch der Name kommt, sonst dauert der Start länger */
let eilig = false
export const introEilt = () => {
  eilig = true
}
export const strahlenSitzen = () => {
  if (eilig) introSteht()
}
/** Ruft `f` auf, sobald das Intro samt Übergang vorbei ist (sofort, wenn keines läuft). Gibt eine Funktion zum Abmelden zurück. */
export function nachIntro(f: () => void) {
  if (vorbei) {
    f()
    return () => {}
  }
  wartend.add(f)
  return () => void wartend.delete(f)
}
export function introVorbei() {
  vorbei = true
  introSteht()
  introRegelnWeg()
  for (const f of wartend) f()
  wartend.clear()
}
/** Seine Farbregeln für die Seite (html:has(#intro …)) braucht danach niemand mehr. Blieben sie, würde jede neue Sprechblase in der Szene
 *  die ganze Seite neu berechnen, und die Kamerafahrt ruckelt. */
function introRegelnWeg() {
  for (const blatt of document.styleSheets) {
    try {
      for (let i = blatt.cssRules.length - 1; i >= 0; i--) if ((blatt.cssRules[i] as CSSStyleRule).selectorText?.startsWith('html:has(#intro')) blatt.deleteRule(i)
    } catch { /* fremdes Stylesheet */ }
  }
}
