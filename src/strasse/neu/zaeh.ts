// Anpassung an schwache Geräte. Gemessen wird, ob Bewegungen dauerhaft stocken; dann fallen Schritt für Schritt kleine Nebenbewegungen weg:
//   1  Glitzern, Dampf, Kräuseln und Spiegelungen an den Booten stehen still
//   2  dazu Wellen und Bewegtes in halbem Tempo der Bilder, weniger Verkehr
//   3  dazu ruhen auch Boote und Fahnen; Verkehr, Wellen und die Leute im Stau bleiben
// Es geht nur nach unten, nie hin und her. Am nächsten Lerntag fängt das Gerät eine Stufe höher wieder an, falls es nur ein schlechter Tag war.
import { lerntag } from '../../lerntag'

const NAME = 'zaeh'
const HOECHSTE = 3
/** So viele zähe Abschnitte (eine Bewegung der Kamera oder zehn Sekunden Ruhe) mehr als flüssige */
const GEDULD = 3
/** Nach dem Start und nach jeder Stufe erst einmal nicht werten */
const SCHONZEIT = 15_000

/** Stockt eine Kamerabewegung? Bilder über 45 ms zählen: Der Stromsparmodus zeigt gleichmäßig alle 33 ms eines, das ist nicht zäh */
export const stockt = (abstaende: number[]) => abstaende.length >= 12 && abstaende.filter((d) => d > 45).length / abstaende.length > 0.2
/** Kommt der Takt der Szene kaum hinterher? (Schläge sind 62 ms auseinander) */
export const schleppt = (abstaende: number[]) => abstaende.filter((d) => d > 125).length / abstaende.length > 0.25

/** Zählt zähe gegen flüssige Abschnitte; gibt den neuen Zählerstand und ob es eine Stufe hinuntergeht */
export const werten = (zaehler: number, zaeh: boolean): [number, boolean] => {
  const n = zaeh ? zaehler + 1 : Math.max(0, zaehler - 1)
  return n >= GEDULD ? [0, true] : [n, false]
}
export const startStufe = (gemerkt: { tag: string; stufe: number } | null, heute: string) =>
  !gemerkt ? 0 : Math.max(0, Math.min(HOECHSTE, gemerkt.tag === heute ? gemerkt.stufe : gemerkt.stufe - 1))

let [zaehler, schon, geladen] = [0, 0, false]
let jetztStufe = 0
export function stufe() {
  if (!geladen) {
    geladen = true
    schon = performance.now() + SCHONZEIT
    try { jetztStufe = startStufe(JSON.parse(localStorage.getItem(NAME) ?? 'null'), lerntag(Date.now())) } catch { /* dann volle Pracht */ }
  }
  return jetztStufe
}
function abschnitt(zaeh: boolean) {
  if (stufe() >= HOECHSTE || performance.now() < schon) return
  const [n, runter] = werten(zaehler, zaeh)
  zaehler = n
  if (!runter) return
  jetztStufe++
  schon = performance.now() + SCHONZEIT
  try { localStorage.setItem(NAME, JSON.stringify({ tag: lerntag(Date.now()), stufe: jetztStufe })) } catch { /* gilt bis zum Schließen */ }
}

let fahrt: number[] = []
/** Abstand zum vorigen Bild einer Kamerabewegung */
export const bildAbstand = (ms: number) => { fahrt.push(ms) }
export function bewegungVorbei() {
  if (fahrt.length >= 12) abschnitt(stockt(fahrt))
  fahrt = []
}
let takte: number[] = []
/** Abstand zum vorigen Schlag, solange die Szene wach ist */
export function schlagAbstand(ms: number) {
  if (takte.push(ms) < 160) return
  // Flüssige Ruhe sagt nichts über Bewegungen: Sie entlastet nicht, nur zähe Ruhe zählt
  if (schleppt(takte)) abschnitt(true)
  takte = []
}

const KLEIN = /^(neu-glitzern|neu-dampf|neu-nebelt|boot-(kraus|spiegel|schaum|ring|bug|kiel))$/
/** Steht diese Bewegung in der jetzigen Stufe still? */
export const faelltWeg = (name: string, s: number) => (s >= 1 && KLEIN.test(name)) || (s >= 3 && !name.startsWith('st-'))
