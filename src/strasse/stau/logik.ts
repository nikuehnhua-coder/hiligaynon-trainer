// Wie lang der Stau ist, wer darin steht und in welcher Laune: alles aus der Liste der Ereignisse berechnet, ohne eigenen
// Speicher. Gleiche Ereignisse ergeben auf jedem Gerät denselben Stau. Er ist nur Bild: nichts hier ändert den Lernstand.
import type { RollenName } from './rollen'

const STUNDE = 60 * 60 * 1000
export const TAG = 24 * STUNDE

export interface Ereignis {
  zeit: number
  /** `halt`: Lektion, mit der ein Stopp geschafft wurde */
  art: 'lektion' | 'halt' | 'wiederholung'
  /** Lerntag (lerntag.ts) */
  tag: string
}
export interface Wartender {
  /** bleibt gleich, solange dieses Fahrzeug steht */
  id: string
  rolle: RollenName
  saat: number
  /** steht schon so viele Tage */
  w: number
}
export interface Stau {
  seed: number
  /** Tage ohne Lektion (Wiederholungstage zählen nicht mit) */
  tage: number
  /** vorn zuerst */
  wagen: Wartender[]
}

/** Ankunft des 1., 2., 3. … Fahrzeugs in Tagen ohne Lektion */
export const ANKUNFT = [0.12, 0.7, 1, 1.9, 2.3, 2.8, 3.6, 4.2, 4.8, 5.4, 6, 6.6, 7.2, 8, 8.7, 9.4, 10.1, 10.8, 11.5, 12.2, 12.8, 13.4]
export const HOECHSTENS = ANKUNFT.length

export function wuerfel(seed: number) {
  let a = (seed ^ 0x9e3779b9) >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const mischen = <T,>(l: readonly T[], w: () => number) => {
  const a = [...l]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(w() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

const NIEDRIG: RollenName[] = ['hochzeit', 'schach', 'streit', 'dachhahn', 'friseur', 'ziegen', 'melonen']
/** ähnliche Fahrzeuge stehen nicht hintereinander, zwei ganz hohe auch nicht */
const FORM: Record<RollenName, string> = { hahn: 'tri', lola: 'tri', hochzeit: 'auto', schach: 'auto', streit: 'auto', dachhahn: 'auto', friseur: 'auto', ziegen: 'pick', melonen: 'pick', team: 'van', zumba: 'van', eis: 'eis', rohr: 'lang', bus: 'lang', waesche: 'laster', koch: 'laster', wasser: 'laster', karaoke: 'jeep', karten: 'jeep', paar: 'krad', rad: 'krad', karren: 'karren' }

/** Feste Reihenfolge eines Staus: vorn etwas Niedriges, jedes Mal etwas anderes, danach die großen Geschichten, bunt gemischt */
export function reihenfolge(seed: number): RollenName[] {
  const w = wuerfel(seed)
  const tri = mischen<RollenName>(['hahn', 'lola'], w)
  const niedrig = mischen(NIEDRIG, w)
  // Mal ein Tricycle, mal ein Auto oder Pickup, mal das Motorradpaar gleich hinter dem Jeepney
  const [erster, zweiter] = [[tri[0], niedrig[0]], [niedrig[0], tri[0]], [niedrig[0], niedrig.find((r) => FORM[r] !== FORM[niedrig[0]])!], ['paar' as const, niedrig[0]]][Math.floor(w() * 4)]
  const weg = new Set<RollenName>([erster, zweiter])
  const frueh = mischen<RollenName>([...tri, 'hochzeit', 'eis', 'team', 'rohr', 'paar'].filter((r): r is RollenName => !weg.has(r as RollenName)), w)
  const spaet = mischen<RollenName>([...(['karaoke', 'koch', 'bus', 'waesche', 'zumba', 'karten', 'rad'] as const), ...NIEDRIG.filter((r) => !weg.has(r) && r !== 'hochzeit')], w)
  // Karaoke, Küche und Wäsche gehören zum Dorf und stehen deshalb spätestens in der Mitte
  const istDorf = (r: RollenName) => r === 'karaoke' || r === 'koch' || r === 'waesche'
  const dorf = spaet.filter(istDorf)
  const rest = spaet.filter((r) => !istDorf(r))
  const vorrat = [...frueh, ...dorf.flatMap((r, i) => [rest[i], r]), ...rest.slice(dorf.length), 'paar' as const]
  const l: RollenName[] = [erster, zweiter]
  while (l.length < HOECHSTENS && vorrat.length) {
    const vor = l[l.length - 1]
    // An der Wäscheleine hängt hinten immer der Wasserlaster
    if (vor === 'waesche') { l.push('wasser'); continue }
    l.push(...vorrat.splice(Math.max(0, vorrat.findIndex((r) => FORM[r] !== FORM[vor])), 1))
  }
  return l
}

/** So viele fahren nach einer Lektion los: die Hälfte, mindestens drei */
export const abfahrt = (anzahl: number) => Math.min(anzahl, Math.max(3, Math.ceil(anzahl / 2)))
/** aus einem Zeitpunkt eine Zahl, mit der sich der nächste Stau von diesem unterscheidet */
const saatAus = (zeit: number) => Math.floor(zeit / 1000) % 2147483647

/** Der Stau zum Zeitpunkt `jetzt`. Es zählt jede Lektion, egal auf welcher Linie. */
export function berechneStau(ereignisse: Ereignis[], jetzt: number): Stau {
  const l = ereignisse.filter((e) => e.zeit <= jetzt).sort((a, b) => a.zeit - b.zeit)
  const start = l.findIndex((e) => e.art !== 'wiederholung')
  // Wer noch nie eine Lektion gemacht hat, steht auch niemandem im Weg
  if (start < 0) return { seed: 0, tage: 0, wagen: [] }
  let [seed, uhr, seit, frei, gezogen] = [saatAus(l[start].zeit), 0, l[start].zeit, l[start].zeit, 0]
  let schlange: { nr: number; da: number }[] = []
  // `uhr` = Wartezeit ohne Pausen seit Beginn dieses Staus, `basis` = Stand bei der letzten Lektion
  let basis = 0
  let nachgerueckt = 0
  const weiter = (bis: number) => {
    const von = Math.max(seit, frei)
    if (bis > von) uhr += (bis - von) / TAG
    seit = bis
    while (schlange.length < HOECHSTENS && nachgerueckt < HOECHSTENS && uhr - basis >= ANKUNFT[nachgerueckt]) { schlange.push({ nr: gezogen++, da: basis + ANKUNFT[nachgerueckt]}); nachgerueckt++ }
  }
  let ruhetag = ''
  for (const e of l.slice(start)) {
    weiter(e.zeit)
    if (e.art === 'wiederholung') {
      // Ein Tag mit Wiederholung bringt genau 24 Stunden Stillstand: Nichts wächst, nichts verschwindet
      if (e.tag !== ruhetag) { ruhetag = e.tag; frei = Math.max(frei, e.zeit) + TAG }
      continue
    }
    schlange = e.art === 'halt' ? [] : schlange.slice(abfahrt(schlange.length))
    if (!schlange.length) { seed = saatAus(e.zeit); uhr = 0; gezogen = 0 }
    ;[basis, nachgerueckt, frei] = [uhr, 0, e.zeit]
  }
  weiter(jetzt)
  const rollen = reihenfolge(seed)
  return { seed, tage: uhr - basis, wagen: schlange.map(({ nr, da }) => ({ id: `${seed}-${nr}`, rolle: rollen[nr % rollen.length], saat: 1 + ((seed + nr * 7) % 97), w: uhr - da })) }
}

/** Allgemeine Stimmung nach Tagen ohne Lektion: 0 frei … 5 Dorf */
export const stufeVon = (tage: number) => (tage < 0.7 ? 0 : tage < 1.8 ? 1 : tage < 3.6 ? 2 : tage < 6.8 ? 3 : tage < 10 ? 4 : 5)
/** Laune eines Fahrzeugs: aus seiner eigenen Wartezeit, aber nie schlimmer als die allgemeine Stimmung */
export const launeVon = (w: number, tage: number, laengster: number) => Math.min(stufeVon(Math.max(tage, laengster)), w < 0.25 ? 0 : w < 0.9 ? 1 : w < 1.7 ? 2 : w < 2.6 ? 3 : w < 8 ? 4 : 5)

/** Ab so vielen Fahrzeugen lohnt sich die Kamerafahrt am Handy */
export const KAMERAFAHRT_AB = 5
/** Beim ersten Öffnen am Lerntag, wenn der Stau nicht ins Bild passt und heute noch nicht gelernt wurde */
export function kamerafahrtFaellig({ an, laenge, platz, wagen, heute, zuletztGezeigt, ereignisse }: { an: boolean; laenge: number; platz: number; wagen: number; heute: string; zuletztGezeigt?: string; ereignisse: Ereignis[] }) {
  return an && wagen >= KAMERAFAHRT_AB && laenge > platz && zuletztGezeigt !== heute && !ereignisse.some((e) => e.tag === heute)
}
