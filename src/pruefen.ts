// Prüft eingetippte Antworten tolerant: Groß/klein, Akzente, Bindestriche, Leerzeichen und
// Satzzeichen zählen nicht. "Fast richtig" bei vertauschten Vokalen e/i bzw. o/u (im Hiligaynon
// oft austauschbar) und bei kleinen Tippfehlern.
import { bedeutung, tx, type Sprache } from './sprache'
import type { Richtung } from './db'
import { alleWoerter, wortNachId, type Wort } from './vokabeln'
import { beziehung, gruppenVon, partnerVon, type Gruppe } from './aehnlich'

export type Ergebnis = 'richtig' | 'fast' | 'falsch'

export interface Pruefung {
  ergebnis: Ergebnis
  grund?: string // bei „richtig“: der Hinweis auf das andere, ebenso passende Wort
  /** Bei „falsch“: das andere echte Wort, das stattdessen geschrieben wurde */
  anderes?: Wort
}

const ARTIKEL = /^(der|die|das|ein|eine|to|the|a|an)\s+/

const normalCache = new Map<string, string>()
/** Kleinbuchstaben, ohne Akzente, ohne Bindestriche/Leerzeichen/Satzzeichen. */
export function normal(text: string): string {
  let n = normalCache.get(text)
  if (n === undefined) {
    if (normalCache.size > 20000) normalCache.clear()
    n = normalisiere(text)
    normalCache.set(text, n)
  }
  return n
}

function normalisiere(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // Akzente und Umlaut-Punkte
    .replace(/ß/g, 'ss')
    .trim()
    .replace(ARTIKEL, '')
    .replace(/[^a-z0-9ñ]/g, '')
}

const vokaleGleich = (s: string) => s.replace(/i/g, 'e').replace(/u/g, 'o')

/** Alle akzeptierten Schreibweisen: "Huhn; Hähnchen" → ["Huhn", "Hähnchen"],
 *  "(gekochter) Reis" → ["gekochter Reis", "Reis"]. */
export function varianten(text: string): string[] {
  // Ganze Sätze („Ti, kita mo na?“) nicht am Komma zerlegen – sonst würde schon „Ti“ als richtig gelten
  const satz = /[.?!]\s*$/.test(text.trim())
  const teile = text
    .split(satz ? /[;/]/ : /[;,/]/)
    .map((t) => t.trim())
    .filter(Boolean)
  const ergebnis = new Set<string>()
  for (const t of teile) {
    ergebnis.add(t.replace(/[()]/g, ''))
    ergebnis.add(t.replace(/\([^)]*\)/g, '').trim())
  }
  return [...ergebnis].filter(Boolean)
}

function abstand(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}

const erlaubteTippfehler = (laenge: number) => (laenge >= 9 ? 2 : laenge >= 4 ? 1 : 0)

/** Was als Antwort akzeptiert wird: in Richtung Ausgangssprache zählen Deutsch und Englisch. */
/** Einzelne Bedeutungen eines Worts („Geld; 50-Centavo-Münze“ → geld, 50centavomunze), ohne Klammerzusätze. */
export function bedeutungsTeile(w: Wort, sprache?: Sprache): string[] {
  const text = bedeutung(w, false, sprache)
  let teile = teileCache.get(text)
  if (!teile) {
    teile = text
      .split(/[;,]/)
      .map((t) => normal(t.replace(/\(.*?\)/g, '')))
      .filter(Boolean)
    teileCache.set(text, teile)
  }
  return teile
}
const teileCache = new Map<string, string[]>()

/** Bedeutungsteile mit Groß-/Kleinschreibung (arm ≠ Arm) und Klammerzusätzen (wir (mit dir) ≠ wir (ohne dich));
 * ganze Sätze werden nicht zerteilt. */
function teileGenau(text: string): string[] {
  const satz = /[.?!]\s*$/.test(text.trim())
  return (satz ? [text] : text.split(/[;,]/))
    .map((t) =>
      t
        .replace(/^(to|the|a|an)\s+/i, '')
        .replace(/[.?!]/g, '')
        .trim(),
    )
    .filter(Boolean)
}

/** Echte Synonyme: dieselbe Bedeutung im Deutschen UND im Englischen (schließt arm/Arm, sieben/sieben aus). */
function gleicheBedeutung(a: Wort, b: Wort): boolean {
  if (normal(a.hil) === normal(b.hil)) return false
  const de = new Set(teileGenau(a.de))
  const en = new Set(teileGenau(a.en).map((t) => t.toLowerCase()))
  return teileGenau(b.de).some((t) => de.has(t)) && teileGenau(b.en).some((t) => en.has(t.toLowerCase()))
}

export function loesungen(wort: Wort, richtung: Richtung): string[] {
  return richtung === 'de-hil' ? varianten(wort.hil) : [...varianten(wort.de), ...varianten(wort.en)]
}

const formen: Partial<Record<Richtung, Map<string, Wort>>> = {}
/** Das Wort aus dem Wortschatz, dessen Lösung genau so geschrieben wird wie die Eingabe. */
function anderesWort(e: string, richtung: Richtung): Wort | undefined {
  let m = formen[richtung]
  if (!m) {
    m = new Map()
    for (const w of alleWoerter)
      for (const l of loesungen(w, richtung)) if (!m.has(normal(l))) m.set(normal(l), w)
    formen[richtung] = m
  }
  return m.get(e)
}

let klaenge: Map<string, Wort> | undefined
/** Wie `anderesWort`, aber e/i und o/u gelten als gleich. Nur, wenn genau ein Wort so klingt. */
function nachKlang(e: string): Wort | undefined {
  if (!klaenge) {
    const doppelt = new Set<string>()
    klaenge = new Map()
    for (const w of alleWoerter)
      for (const l of varianten(w.hil)) {
        const k = vokaleGleich(normal(l))
        if (klaenge.has(k) && klaenge.get(k) !== w) doppelt.add(k)
        klaenge.set(k, w)
      }
    for (const k of doppelt) klaenge.delete(k)
  }
  return klaenge.get(vokaleGleich(e))
}

/** Bedeutung für einen kurzen Hinweis: höchstens zwei Bedeutungen, ohne lange Zusätze. */
function kurzeBedeutung(w: Wort): string {
  const text = bedeutung(w)
  if (text.length <= 38) return text
  const [erste, zweite] = text.split(/;\s*/)
  const kurz = (t: string) => (t.length > 38 ? t.replace(/\s*\([^)]*\)/g, '') : t)
  return zweite && erste.length + zweite.length < 36 ? `${erste}; ${zweite}` : kurz(erste)
}

/** „utan heißt ‚Gemüse‘“: was das stattdessen gewählte Wort bedeutet. */
export const heisst = (w: Wort) => {
  const hil = w.hil.split(/[;/]/)[0].trim()
  return tx(`*${hil}* heißt „${kurzeBedeutung(w)}“.`, `*${hil}* means “${kurzeBedeutung(w)}”.`)
}

/** Hinweis nach einer falschen Antwort: nur einer, der Unterschied ähnlicher Wörter geht vor. */
export function statt(gesucht: Wort, gegeben: Wort): string {
  const g = beziehung(gesucht.id, gegeben.id)
  if (!g) return heisst(gegeben)
  // Höchstens zwei Zeilen: ganze Sätze, solange sie hineinpassen. Der volle Vergleich steht beim Wort selbst.
  const [erster, ...rest] = unterschied(g).split(/(?<=\p{L}{2}[*“”)]*[.!?][“”*]*)\s/u)
  let text = erster
  for (const s of rest) {
    if (text.length + s.length > 88) break
    text += ` ${s}`
  }
  return text
}

/** Unterschied zweier ähnlicher Wörter in der App-Sprache, *Wort* = Hiligaynon. */
export const unterschied = (g: Gruppe) => tx(g.de, g.en)

/** Hinweis, wenn statt des gesuchten Worts ein ebenso passendes kam. */
export function andersRichtig(gegeben: string, gesucht: string, g?: Gruppe): string {
  const satz =
    g?.art === 'nah'
      ? tx(`*${gegeben}* passt fast – gemeint war *${gesucht}*.`, `*${gegeben}* is close – *${gesucht}* was meant.`)
      : tx(`*${gegeben}* stimmt auch. Es gibt außerdem *${gesucht}*.`, `*${gegeben}* is right too. There is also *${gesucht}*.`)
  if (!g) return satz
  // Bei Gleichbedeutenden genügt der erste Satz der Erklärung, der ganze Vergleich steht beim Wort selbst
  return `${satz} ${g.art === 'gleich' ? unterschied(g).split(/(?<=[.!?][“*]?)\s/)[0] : unterschied(g)}`
}

/** `synonyme: false`, wenn der Aufrufer ähnliche Wörter schon selbst behandelt hat (gebeugte Formen im Satz). */
export function pruefe(
  eingabe: string,
  wort: Wort,
  richtung: Richtung,
  { synonyme = true }: { synonyme?: boolean } = {},
): Pruefung {
  const e = normal(eingabe)
  if (!e) return { ergebnis: 'falsch' }
  const ziele = loesungen(wort, richtung).map(normal).filter(Boolean)

  if (ziele.includes(e)) return { ergebnis: 'richtig' }
  // Mehrere Bedeutungen auf einmal getippt („Guten Abend, gute Nacht“): richtig, wenn jede davon stimmt
  const teile = eingabe.split(/[;,/]/).map(normal).filter(Boolean)
  if (teile.length > 1 && teile.every((t) => ziele.includes(t))) return { ergebnis: 'richtig' }
  // Ein anderes Wort mit derselben Bedeutung (bayaw/hipag, gusto/luyag) ist richtig; mit einer Nuance (sine/pelikula)
  // „fast“. In beiden Fällen sagt der Hinweis, welches Wort es noch gibt.
  if (richtung === 'de-hil' && synonyme) {
    const synonym = synonymeVon(wort).find((w) => varianten(w.hil).some((v) => normal(v) === e))
    if (synonym) {
      const g = beziehung(wort.id, synonym.id)
      return { ergebnis: g?.art === 'nah' ? 'fast' : 'richtig', grund: andersRichtig(synonym.hil, wort.hil, g) }
    }
  }
  if (richtung === 'de-hil' && ziele.some((z) => vokaleGleich(z) === vokaleGleich(e)))
    return { ergebnis: 'fast', grund: tx('e/i oder o/u vertauscht', 'e/i or o/u swapped') }
  // „walo“ (acht) statt „wala“ (nichts) ist kein Tippfehler, sondern ein anderes Wort
  const anderes = anderesWort(e, richtung)
  if (anderes) return { ergebnis: 'falsch', anderes, grund: statt(wort, anderes) }
  if (ziele.some((z) => abstand(z, e) <= erlaubteTippfehler(z.length)))
    return { ergebnis: 'fast', grund: tx('kleiner Tippfehler', 'small typo') }
  // Ein anderes Wort in anderer Schreibweise („otan“ für „utan“)
  const fast = richtung === 'de-hil' ? nachKlang(e) : undefined
  if (fast && fast.id !== wort.id) return { ergebnis: 'falsch', anderes: fast, grund: statt(wort, fast) }
  return { ergebnis: 'falsch' }
}

// ---------- Multiple Choice ----------

export const mischen = <T>(a: T[]) => {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

const antwortText = (w: Wort, richtung: Richtung) => (richtung === 'de-hil' ? w.hil : bedeutung(w))

/** Vier Antworten: die richtige plus drei Ablenker – bevorzugt aus demselben Thema bzw. derselben Wortart. */
export function auswahl(
  wort: Wort,
  richtung: Richtung,
  alle: Wort[],
  { mit, zahl = 4 }: { mit?: Wort; zahl?: number } = {}, // `mit`: dieser Ablenker ist immer dabei
): { id: string; text: string }[] {
  const richtig = antwortText(wort, richtung)
  const gesehen = new Set([normal(richtig)])
  // Wörter, die auf der Frageseite gleich aussehen (z. B. siya = er/sie und siya = Stuhl), nie als Ablenker
  const frage = (w: Wort) => normal(richtung === 'de-hil' ? bedeutung(w) : w.hil)
  // Auch Wörter mit einer gemeinsamen Teilbedeutung (salapi = „Geld; 50-Centavo-Münze“, kwarta = „Geld“)
  // wären ebenfalls richtig und taugen deshalb nicht als Ablenker
  const teile = bedeutungsTeile
  const eigeneTeile = new Set(teile(wort))
  const andere = alle.filter(
    (w) => w.id !== wort.id && frage(w) !== frage(wort) && !beziehung(wort.id, w.id) && !teile(w).some((t) => eigeneTeile.has(t)),
  )
  const sortiert = [
    ...mischen(andere.filter((w) => w.thema === wort.thema)),
    ...mischen(andere.filter((w) => w.thema !== wort.thema && w.wortart === wort.wortart)),
    ...mischen(andere.filter((w) => w.thema !== wort.thema && w.wortart !== wort.wortart)),
  ]
  const ablenker: { id: string; text: string }[] = mit ? [{ id: mit.id, text: antwortText(mit, richtung) }] : []
  if (mit) gesehen.add(normal(ablenker[0].text))
  // Ablenker sollen sich auch untereinander unterscheiden („laut; lärmend“ und „laut; kräftig“ nicht zusammen);
  // nur wenn es nicht anders reicht, wird diese Regel im zweiten Durchgang gelockert
  const benutzteTeile = new Set<string>(mit ? teile(mit) : [])
  for (const streng of [true, false]) {
    for (const w of sortiert) {
      if (ablenker.length >= zahl - 1) break
      const t = antwortText(w, richtung)
      if (gesehen.has(normal(t))) continue
      if (streng && teile(w).some((x) => benutzteTeile.has(x))) continue
      gesehen.add(normal(t))
      teile(w).forEach((x) => benutzteTeile.add(x))
      ablenker.push({ id: w.id, text: t })
    }
  }
  return mischen([{ id: wort.id, text: richtig }, ...ablenker])
}

/** Gleichbedeutende Wörter, die die Frage allein nicht unterscheidet – außer ein Merkmal verrät, welches gemeint ist. */
export function gemeint(wort: Wort): { merkmal?: string; nicht: Wort[] } {
  const m = gruppenVon(wort.id).find((g) => g.merkmal?.[wort.id])?.merkmal?.[wort.id]
  // Steht es schon in der Bedeutung („arm (spanisches Wort)“), muss es nicht zweimal dastehen
  if (m) return { merkmal: /spanisch|einheimisch/.test(bedeutung(wort)) ? undefined : tx(m.de, m.en), nicht: [] }
  return {
    nicht: synonymeVon(wort).filter(
      (w) => beziehung(wort.id, w.id)?.art === 'gleich' || gleicheBedeutung(wort, w),
    ),
  }
}

const synonymCache = new Map<string, Wort[]>()
/** Andere Wörter, die (teilweise) dasselbe bedeuten – z. B. daguob und dalogdog für „Donner“. */
export function synonymeVon(wort: Wort): Wort[] {
  const schluessel = wort.id
  let liste = synonymCache.get(schluessel)
  if (!liste) {
    const partner = partnerVon(wort.id).map((p) => wortNachId.get(p.id)!)
    liste = [
      ...partner,
      ...alleWoerter.filter(
        (w) => w.id !== wort.id && !beziehung(wort.id, w.id) && gleicheBedeutung(wort, w),
      ),
    ].filter(Boolean)
    synonymCache.set(schluessel, liste)
  }
  return liste
}

/** Überschneiden sich zwei Wörter in Form oder Bedeutung? Dann taugen sie nicht für dieselbe Zuordnen-Runde. */
export function verwechselbar(a: Wort, b: Wort): boolean {
  if (normal(a.hil) === normal(b.hil) || beziehung(a.id, b.id)) return true
  const teileA = bedeutungsTeile(a)
  return bedeutungsTeile(b).some((t) => teileA.includes(t))
}
