// Regeln fürs Wischen, ohne Bildschirm und deshalb einzeln prüfbar (tests/wischen.test.ts): Ein Wisch geht genau einen Halt weiter.

/** Schwung (Bildpunkte je ms), ab dem ein kurzer Wisch zählt */
export const SCHWUNG = 0.28
/** So weit muss man langsam ziehen, damit es zum Nachbarn geht (Anteil am Abstand zweier Halte) */
export const WEIT = 0.17

/** Zielhalt nach dem Loslassen: der angepeilte Halt `von` oder einer seiner Nachbarn, nie mehr.
 *  `zug` = so weit wurde gezogen, in Halten (zu späteren positiv), `v` = Schwung in Bildpunkten je ms */
export function zielHalt({ von, zug, v, letzter }: { von: number; zug: number; v: number; letzter: number }) {
  // Wer am Ende zurückzieht, meint es nicht so: Dann geht es nicht weiter
  const schritt = Math.abs(v) >= SCHWUNG ? (Math.sign(v) === Math.sign(zug) ? Math.sign(v) : 0) : Math.abs(zug) >= WEIT ? Math.sign(zug) : 0
  return Math.max(0, Math.min(letzter, von + schritt))
}

/* ---------- Ausrollen ---------- */
/** Wie straff die Kamera am Halt einrastet (je ms). „früher“ ist das Gefühl, das Nikolas mag (2026-12-29): nimmt nach dem Loslassen Fahrt auf und läuft lang und weich aus */
export const GEFUEHLE = { frueher: 0.0085, straffer: 0.0105, weicher: 0.007 } as const
export type Gefuehl = keyof typeof GEFUEHLE
const NAME = 'wischgefuehl'
let gemerkt: Gefuehl | undefined
/** Seine Wahl auf der Messseite, gilt auf diesem Gerät */
export function gefuehl(): Gefuehl {
  if (!gemerkt) {
    gemerkt = 'frueher'
    try { const g = localStorage.getItem(NAME); if (g && g in GEFUEHLE) gemerkt = g as Gefuehl } catch { /* dann wie früher */ }
  }
  return gemerkt
}
export function gefuehlSetzen(g: Gefuehl) {
  gemerkt = g
  try { localStorage.setItem(NAME, g) } catch { /* gilt bis zum Schließen */ }
}
/** Weiter trägt ein sehr kräftiger Wisch nicht über den Halt hinaus (Einheiten) */
const DARUEBER_HINAUS = 34

/** So weit gibt die Straße am Ende der Linie und hinter dem Nachbarhalt dem Finger höchstens nach (Punkte); weiter hinaus hält der Rand weich dagegen */
export const NACHGEBEN = 84
const DARUEBER = 40
/** Schneller trägt der Schwung nicht über das Straßenende hinaus (Punkte je ms) */
export const HINAUS = 1
/** Stelle der Kamera (Punkte), an den Enden begrenzt: Mehrere kräftige Wische hintereinander schieben sie sonst weit über die Straße hinaus */
export const amRand = (k: number, links: number, rechts: number) => {
  const zu = k < links ? links - k : k > rechts ? k - rechts : 0
  if (zu <= NACHGEBEN) return k
  const weit = NACHGEBEN + DARUEBER * (1 - Math.exp((NACHGEBEN - zu) / DARUEBER))
  return k < links ? links - weit : rechts + weit
}

/** Feder ohne Nachschwingen, genau gerechnet: gleich weich bei jeder Bildrate. `rest`: Weg bis zum Ziel, `v`: Tempo je ms in Richtung `rest`, nach `t` ms */
export const feder = (rest: number, v: number, t: number, f = GEFUEHLE[gefuehl()]): [rest: number, v: number] => {
  const [e, c] = [Math.exp(-f * t), f * rest - v]
  return [(rest + c * t) * e, (v + f * c * t) * e]
}
/** So viel Schwung verträgt die Feder, ohne den Halt weit zu überfahren */
export const zahm = (rest: number, v: number, f = GEFUEHLE[gefuehl()]) => {
  const zuWeit = (w: number) => {
    const c = Math.abs(w) - f * Math.abs(rest)
    return c > 0 && (c / f) * Math.exp(-1 - (f * Math.abs(rest)) / c) > DARUEBER_HINAUS
  }
  if (rest * v < 0 || !zuWeit(v)) return v
  let [a, b] = [0, Math.abs(v)]
  for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (zuWeit(m)) b = m; else a = m }
  return Math.sign(v) * a
}
export const angekommen = (rest: number, v: number) => Math.abs(rest) < 0.35 && Math.abs(v) < 0.02

/** Bewegung der Kamera zu einem Ziel, Bild für Bild: solange der Finger die Straße hält oder dort, wo sie hinsoll, noch nicht alles gezeichnet ist */
export class Rollen {
  rest: number
  v: number
  constructor(rest: number, v: number) { [this.rest, this.v] = [rest, zahm(rest, v)] }
  /** `dt` ms weiter; `frei`: Weg bis zum Rand des Gezeichneten in Richtung Ziel (ohne Vorzeichen). Ist noch nicht alles gezeichnet, zieht sie nur bis dorthin und folgt ihm */
  schritt(dt: number, frei = Infinity) {
    const seite = Math.sign(this.rest)
    const weit = Math.abs(this.rest)
    const d = seite * Math.max(0, Math.min(weit, frei))
    let [neu, v] = feder(d, this.v, dt)
    if (frei < weit && neu * seite < 0) [neu, v] = [0, 0]
    this.v = v
    this.rest -= d - neu
  }
  get da() { return angekommen(this.rest, this.v) }
}

/** Erkennt am Trackpad, wann nach einem gezählten Wisch wirklich ein neuer beginnt. Der Browser meldet nicht, wann die Finger weg sind, und das
 *  System schickt danach noch bis zu zwei Sekunden Nachlauf. Der wird nur langsamer und wechselt nie die Richtung; ein neuer Wisch beginnt nach einer
 *  Pause, in die andere Richtung, oder er wird nach fast völligem Stillstand wieder deutlich schneller. Verglichen wird das Tempo, nicht die
 *  einzelne Meldung: Stockt der Rechner, fasst der Browser mehrere zusammen, und die sieht dann groß aus. */
export class Nachlauf {
  private an = false
  private seite = 0
  private hoch = 0
  private tief = 0
  private steigt = 0
  private anders = 0
  private vorher = 0
  private seit = 0

  get gesperrt() { return this.an }
  /** Ein Wisch ist gezählt; `dx`, `tempo`: seine letzte Bewegung */
  sperren(t: number, dx: number, tempo: number) {
    ;[this.an, this.seite, this.hoch, this.tief, this.steigt, this.anders, this.vorher, this.seit] = [true, Math.sign(dx), tempo, tempo, 0, 0, tempo, t]
  }
  /** Es kam eine Weile gar nichts mehr */
  pause() { this.an = false }
  /** Gehört diese Bewegung noch zum gezählten Wisch? `tempo` in Bildpunkten je ms */
  schluckt(t: number, dx: number, tempo: number) {
    if (!this.an) return false
    if (Math.sign(dx) !== this.seite && Math.abs(dx) >= 2) {
      if (++this.anders >= 2) this.an = false
      return this.an
    }
    this.anders = 0
    this.hoch = Math.max(this.hoch, tempo)
    this.tief = Math.min(this.tief, tempo)
    this.steigt = tempo > this.vorher * 1.08 ? this.steigt + 1 : 0
    this.vorher = tempo
    if (t - this.seit > 250 && this.tief < this.hoch * 0.25 && this.steigt >= 3 && tempo > this.tief * 3 + 0.25) this.an = false
    return this.an
  }
}
