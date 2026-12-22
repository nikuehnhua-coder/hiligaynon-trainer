// Regeln rund um Sätze – ohne Abhängigkeiten, damit App, Tests und Datenprüfung dieselbe Logik benutzen.

export interface Satz {
  id: string // fest, wird nie geändert
  hil: string
  auch?: string[] // weitere richtige Reihenfolgen oder Formen
  de: string
  en: string
  halt: string // Halt, für den der Satz gedacht ist: spätestens dort muss alles bekannt sein
  woerter: string[] // Wort-IDs aus dem Wortschatz
  grammatik: string[] // IDs der Grammatik-Halte, die man dafür kennen muss
  formen?: Record<string, string> // gebeugte Form → Wort-ID, z. B. „magkaon“ → „kaon“
  schwierigkeit: 1 | 2 | 3
  quelle: string
  vertrauen: 'hoch' | 'mittel' | 'niedrig'
  muttersprachler_geprueft: boolean
}

/** Ein Wort im Satz zum Vergleichen: ohne Akzente, Satzzeichen, Groß-/Kleinschreibung; e = i, o = u. */
export function kern(wort: string): string {
  return wort
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-zñ]/g, '')
    .replace(/u/g, 'o')
    .replace(/e/g, 'i')
}

export interface Token {
  text: string // ohne Satzzeichen, wie im Satz geschrieben
  vor: string // Zeichen davor (z. B. „– “)
  nach: string // Satzzeichen danach
}

export function zerlege(satz: string): Token[] {
  const teile: Token[] = []
  let vor = ''
  for (const stueck of satz.split(/\s+/).filter(Boolean)) {
    const m = stueck.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u)!
    if (!m[2]) {
      vor += `${stueck} `
      continue
    }
    teile.push({ text: m[2], vor: vor + m[1], nach: m[3] })
    vor = ''
  }
  return teile
}

const kerne = (text: string) => zerlege(text).map((t) => kern(t.text))

/** Position (Index und Länge) eines Worts im Satz, als ganzes Wort, mehrteiliger Ausdruck oder gebeugte Form. */
export function stelleVon(
  satz: Pick<Satz, 'hil' | 'formen'>,
  wort: { id: string; hil: string },
): { von: number; laenge: number; gebeugt: boolean } | null {
  const s = kerne(satz.hil)
  for (const form of wort.hil.split(/[;/]/)) {
    const w = kerne(form)
    if (!w.length) continue
    for (let i = 0; i + w.length <= s.length; i++)
      if (w.every((x, j) => x === s[i + j])) return { von: i, laenge: w.length, gebeugt: false }
  }
  for (const [form, id] of Object.entries(satz.formen ?? {})) {
    if (id !== wort.id) continue
    const i = s.indexOf(kern(form))
    if (i >= 0) return { von: i, laenge: 1, gebeugt: true }
  }
  return null
}

/** Welche Wörter des Satzes sind weder durch `woerter`, `formen`, die Grammatik noch als Name erklärt? */
export function unbekannteTeile(
  satz: Satz,
  wortNachId: Map<string, { id: string; hil: string }>,
  hilfswoerter: Map<string, string[]>, // Grammatik-ID → bringt_bei
  namen: string[],
): string[] {
  const tokens = zerlege(satz.hil)
  const erklaert = new Set<number>()
  const formen = new Set(Object.keys(satz.formen ?? {}).map(kern))
  const erlaubt = new Set(
    [...namen, ...satz.grammatik.flatMap((g) => hilfswoerter.get(g) ?? [])].map((w) => kern(w)),
  )
  for (const id of satz.woerter) {
    const w = wortNachId.get(id)
    if (!w) continue
    const s = tokens.map((t) => kern(t.text))
    for (const form of w.hil.split(/[;/]/)) {
      const k = kerne(form)
      for (let i = 0; k.length && i + k.length <= s.length; i++)
        if (k.every((x, j) => x === s[i + j])) k.forEach((_, j) => erklaert.add(i + j))
    }
  }
  return tokens
    .filter((t, i) => !erklaert.has(i) && !erlaubt.has(kern(t.text)) && !formen.has(kern(t.text)))
    .map((t) => t.text)
}

// ---------- Antworten prüfen ----------

export interface SatzTeil {
  text: string
  art: 'ok' | 'falsch' | 'fehlt' | 'zuviel' | 'tippfehler'
  soll?: string // bei falsch/tippfehler: was dort stehen müsste
}

export interface SatzPruefung {
  ergebnis: 'richtig' | 'fast' | 'falsch'
  teile: SatzTeil[]
  loesung: string // die Reihenfolge, der die Antwort am nächsten kam
}

// Lang- und Kurzformen mit derselben Bedeutung
const GLEICH: Record<string, string> = { nakon: 'ko', nimo: 'mo' }
const vergleichsform = (t: string) => {
  const k = kern(t)
  return GLEICH[k] ?? k.replace(/^naga(?=.{3})/, 'ga')
}

function abstand(a: string, b: string): number {
  let zeile = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const neu = [i]
    for (let j = 1; j <= b.length; j++)
      neu[j] = Math.min(zeile[j] + 1, neu[j - 1] + 1, zeile[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    zeile = neu
  }
  return zeile[b.length]
}

/** Eingabe und Lösung Wort für Wort nebeneinanderlegen (wie ein kleiner Textvergleich). */
function vergleiche(ein: string[], soll: string[], istWort: (kern: string) => boolean) {
  const a = ein.map(vergleichsform)
  const b = soll.map(vergleichsform)
  const tipp = (x: string, y: string) =>
    x !== y && y.length >= 4 && !istWort(x) && abstand(x, y) <= (y.length >= 9 ? 2 : 1)
  // Kosten: gleich 0, Tippfehler 0.5, ersetzt 1.5, fehlt/zu viel 1
  const k: number[][] = [Array.from({ length: b.length + 1 }, (_, j) => j)]
  for (let i = 1; i <= a.length; i++) {
    k[i] = [i]
    for (let j = 1; j <= b.length; j++) {
      const w = a[i - 1] === b[j - 1] ? 0 : tipp(a[i - 1], b[j - 1]) ? 0.5 : 1.5
      k[i][j] = Math.min(k[i - 1][j - 1] + w, k[i - 1][j] + 1, k[i][j - 1] + 1)
    }
  }
  const teile: SatzTeil[] = []
  let i = a.length
  let j = b.length
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0) {
      const gleich = a[i - 1] === b[j - 1]
      const t = !gleich && tipp(a[i - 1], b[j - 1])
      if (k[i][j] === k[i - 1][j - 1] + (gleich ? 0 : t ? 0.5 : 1.5)) {
        teile.unshift(
          gleich
            ? { text: soll[j - 1], art: 'ok' }
            : { text: ein[i - 1], art: t ? 'tippfehler' : 'falsch', soll: soll[j - 1] },
        )
        i--
        j--
        continue
      }
    }
    if (i > 0 && k[i][j] === k[i - 1][j] + 1) teile.unshift({ text: ein[--i], art: 'zuviel' })
    else teile.unshift({ text: soll[--j], art: 'fehlt' })
  }
  return { teile, kosten: k[a.length][b.length] }
}

/**
 * Prüft einen ganzen Satz. Akzente, Groß-/Kleinschreibung, Satzzeichen sowie e/i und o/u zählen nicht.
 * `istWort` sagt, ob etwas ein echtes anderes Wort ist – das ist dann kein Tippfehler.
 */
export function pruefeSatz(
  eingabe: string,
  satz: Pick<Satz, 'hil' | 'auch'>,
  istWort: (kern: string) => boolean = () => false,
): SatzPruefung {
  const ein = zerlege(eingabe).map((t) => t.text)
  const ergebnisse = [satz.hil, ...(satz.auch ?? [])].map((loesung) => ({
    loesung,
    ...vergleiche(
      ein,
      zerlege(loesung).map((t) => t.text),
      istWort,
    ),
  }))
  const beste = ergebnisse.reduce((x, y) => (y.kosten < x.kosten ? y : x))
  // Falsch getrennt oder zusammengeschrieben („ma init“, „angisda“): alle Buchstaben stimmen
  if (beste.kosten > 0) {
    const zusammen = ein.map(kern).join('')
    const l = ergebnisse.find((e) => kern(e.loesung) === zusammen)
    if (l && zusammen)
      return {
        ergebnis: 'richtig',
        loesung: l.loesung,
        teile: zerlege(l.loesung).map((t) => ({ text: t.text, art: 'ok' })),
      }
  }
  const schlimm = beste.teile.some((t) => t.art !== 'ok' && t.art !== 'tippfehler')
  return {
    ergebnis: beste.kosten === 0 ? 'richtig' : schlimm ? 'falsch' : 'fast',
    teile: beste.teile,
    loesung: beste.loesung,
  }
}
