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
/** So lange rollt ein gewöhnlicher Wisch aus (ms) */
const ROLLT = 650
/** Länger darf es nicht dauern: Wer so langsam loslässt, wird zum Halt hin angeschoben */
const ZU_LANG = 2600
/** Wie straff die Kamera ohne eigenen Schwung einrastet (je ms) */
const FEDER = 0.0085
/** So viele ms vor dem Rand des Gezeichneten beginnt sie zu bremsen */
const VORHER = 140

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

/** Bewegung der Kamera zu einem Ziel. `rest`: Weg bis dorthin mit Vorzeichen, `v`: Tempo je ms (positiv = zum Ziel, wenn `rest` positiv ist).
 *  Mit Schwung wird sie nur langsamer, nie schneller: Rest = d·(1 − t/T)^n. Ohne Schwung (Pfeil, langsam gezogen) zieht eine Feder ohne Nachschwingen. */
export class Rollen {
  rest: number
  v: number
  private n: number
  constructor(rest: number, v: number) {
    ;[this.rest, this.v] = [rest, v]
    this.n = rest * v > 0 ? Math.min(4, Math.max(1.5, (v * ROLLT) / rest)) : 0
  }
  private bremsen(rest: number, n: number, dt: number): number {
    const T = (n * rest) / this.v
    if (dt >= T) { this.v = 0; return 0 }
    const neu = rest * (1 - dt / T) ** n
    this.v = (n * neu) / (T - dt)
    return neu
  }
  /** `dt` ms weiter; `frei`: Weg bis zum Rand des Gezeichneten in Richtung Ziel (ohne Vorzeichen). Dort bremst sie weich, statt anzustoßen */
  schritt(dt: number, frei = Infinity) {
    const seite = Math.sign(this.rest)
    const hin = this.v * seite
    const weit = Math.abs(this.rest)
    if (this.n && (hin <= 0 || (this.n * weit) / hin > ZU_LANG)) this.n = 0
    if (this.n) {
      if (frei < weit - 0.01 && frei < hin * VORHER + 0.5) this.rest -= seite * Math.max(0, frei) - (frei > 0 ? this.bremsen(seite * frei, 2, dt) : (this.v = 0))
      else this.rest = this.bremsen(this.rest, this.n, dt)
      return
    }
    // Feder, genau gerechnet: gleich weich bei 60 und 120 Bildern. Ist noch nicht alles gezeichnet, zieht sie nur bis zu dessen Rand und folgt ihm
    const d = seite * Math.max(0, Math.min(weit, frei))
    const [e, c] = [Math.exp(-FEDER * dt), FEDER * d - this.v]
    let neu = (d + c * dt) * e
    this.v = (this.v + FEDER * c * dt) * e
    if (frei < weit && neu * seite < 0) [neu, this.v] = [0, 0]
    this.rest -= d - neu
  }
  get da() { return Math.abs(this.rest) < 0.35 && Math.abs(this.v) < 0.02 }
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
