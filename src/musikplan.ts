// Takte und Längen der beiden Lieder (scripts/musik/kai.mjs und stuecke.mjs). Nur Rechnung, geprüft in tests/musik.test.ts.
export const STUECKE = {
  /** „Morgens am Kai“, Fassung „Mit Schwung“: 44 Takte */
  lied: { dauer: 110, tempo: 96 },
  /** Das Thema aus „Mangoschatten“: 8 Takte */
  thema: { dauer: 19.2, tempo: 100 },
} as const
export type Stueck = keyof typeof STUECKE
/** Ein halber Takt; so lang ist auch der Überleiter in das jeweilige Lied */
export const ZWEI_SCHLAEGE = { lied: 120 / STUECKE.lied.tempo, thema: 120 / STUECKE.thema.tempo }

/** Der nächste halbe Takt ab `jetzt`. `null_`: Zeitpunkt, zu dem das Lied bei 0 war */
export function naechsterStrich(null_: number, jetzt: number, art: Stueck) {
  const halb = ZWEI_SCHLAEGE[art]
  return null_ + Math.ceil((jetzt - null_) / halb - 1e-6) * halb
}

/** Wo „Morgens am Kai“ nach einer Pause weitergeht: nur an Stellen, die auf G beginnen, denn dorthin führt der Überleiter.
 *  Takt 1, 9 und 25 (dort wird gepfiffen); wer mitten im Abschnitt war, hört ihn von vorn, wer weiter war, den nächsten */
export function liedAb(stelle: number) {
  const takt = (stelle % STUECKE.lied.dauer) / (2 * ZWEI_SCHLAEGE.lied)
  const ab = takt < 8 ? 0 : takt < 16 ? 8 : takt < 32 ? 24 : 0
  return ab * 2 * ZWEI_SCHLAEGE.lied
}
