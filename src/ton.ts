// Rechnen mit Tonproben, ohne Browser und ohne Oberfläche: Anfang und Ende finden, zuschneiden, Lautstärke angleichen, langsamer abspielen.
// Benutzen die Prüfseite (Anhören gleich nach der Aufnahme), scripts/aufnahmen.mjs (Einarbeiten) und die Aussprache.
// Ob eine Aufnahme gut ist, entscheidet nur, wer sie hört: Hier wird nichts bewertet (Wunsch von Nikolas, 2026-12-25).

/** Wo in der Aufnahme gesprochen wird. Steht in der Aufnahme selbst, damit Anhören und Einarbeiten genau dieselbe Fassung ergeben */
export interface Schnitt {
  von: number // Sekunden, schon mit Rand
  bis: number
  schwelle: number // dB, ab hier zählt ein Abschnitt als Sprache (für die Lautstärke)
}

const SCHRITT = 0.01
const FENSTER = 0.02
const db = (wert: number) => 20 * Math.log10(Math.max(wert, 1e-6))
const anteil = (sortiert: number[], a: number) => sortiert[Math.min(sortiert.length - 1, Math.floor(a * sortiert.length))]

/** Brummen und Trittschall raus, sonst zählt es als Sprache */
function hochpass(x: Float32Array, rate: number): Float32Array {
  const a = Math.exp((-2 * Math.PI * 70) / rate)
  const y = new Float32Array(x.length)
  let [vorX, vorY] = [x[0] ?? 0, 0]
  for (let i = 0; i < x.length; i++) {
    vorY = a * (vorY + x[i] - vorX)
    vorX = x[i]
    y[i] = vorY
  }
  return y
}

function pegel(x: Float32Array, rate: number): number[] {
  const [schritt, fenster] = [Math.round(SCHRITT * rate), Math.round(FENSTER * rate)]
  const l: number[] = []
  for (let i = 0; i + fenster <= x.length; i += schritt) {
    let s = 0
    for (let j = i; j < i + fenster; j++) s += x[j] * x[j]
    l.push(db(Math.sqrt(s / fenster)))
  }
  return l
}

/** Rand vor und nach dem Gesprochenen: lieber etwas Stille zu viel als ein fehlender Laut */
const [VORN, HINTEN] = [0.25, 0.4]

/** Findet Anfang und Ende. `null` heißt: Es kam überhaupt kein Ton an. Im Zweifel bleibt die ganze Aufnahme. */
export function findeSchnitt(roh: Float32Array, rate: number): Schnitt | null {
  const l = pegel(hochpass(roh, rate), rate)
  if (l.length < 5) return null
  const sortiert = [...l].sort((a, b) => a - b)
  const [boden, spitze] = [anteil(sortiert, 0.1), anteil(sortiert, 0.98)]
  if (spitze < -60) return null
  const schwelle = Math.min(Math.max(boden + 6, spitze - 38), spitze - 12)
  // Zusammenhängende laute Stücke. Nur das kurze Antippen des Bildschirms zählt nicht mit
  const stuecke: [number, number][] = []
  l.forEach((p, i) => {
    if (p < schwelle) return
    const s = stuecke.at(-1)
    if (s && (i - s[1]) * SCHRITT <= 0.12) s[1] = i
    else stuecke.push([i, i])
  })
  const lang = stuecke.filter(([a, b]) => (b - a + 1) * SCHRITT >= 0.06)
  const ende = roh.length / rate
  if (!lang.length) return { von: 0, bis: ende, schwelle }
  return { von: Math.max(0, lang[0][0] * SCHRITT - VORN), bis: Math.min(ende, lang.at(-1)![1] * SCHRITT + FENSTER + HINTEN), schwelle }
}

const ZIEL_DB = -20 // so laut sind am Ende alle
const DECKEL = 0.89

/** Stille am Rand weg, gleiche Lautstärke, weicher Anfang und weiches Ende */
export function zuschneiden(roh: Float32Array, rate: number, { von, bis, schwelle }: Schnitt): Float32Array {
  const x = hochpass(roh, rate)
  const [a, b] = [Math.max(0, Math.round(von * rate)), Math.min(x.length, Math.round(bis * rate))]
  const y = x.slice(a, b)
  const laute = pegel(y, rate).filter((p) => p >= schwelle)
  const mittel = 10 * Math.log10(laute.reduce((s, p) => s + 10 ** (p / 10), 0) / Math.max(1, laute.length))
  const mal = Math.min(40, 10 ** ((ZIEL_DB - mittel) / 20)) // fast Unhörbares nicht zu reinem Rauschen aufblasen
  const knie = 0.6 * DECKEL
  const [ein, aus] = [Math.round(0.01 * rate), Math.round(0.05 * rate)]
  for (let i = 0; i < y.length; i++) {
    let v = y[i] * mal
    // Einzelne Spitzen weich abfangen statt abschneiden
    if (Math.abs(v) > knie) v = Math.sign(v) * (knie + (DECKEL - knie) * Math.tanh((Math.abs(v) - knie) / (DECKEL - knie)))
    y[i] = v * Math.min(1, i / ein, (y.length - 1 - i) / aus)
  }
  return y
}

/** Dieselbe Stimme in derselben Tonhöhe, nur langsamer (0.7 = 70 % Tempo): kurze Stücke, die mit Überlappung neu gelegt werden */
export function verlangsamt(x: Float32Array, rate: number, tempo: number): Float32Array {
  const halb = Math.round(0.018 * rate)
  const suche = Math.round(0.009 * rate)
  const y = new Float32Array(Math.ceil(x.length / tempo) + 2 * halb)
  const fenster = Float32Array.from({ length: 2 * halb }, (_, i) => 0.5 - 0.5 * Math.cos((Math.PI * (i + 0.5)) / halb))
  let vor = 0
  for (let ziel = 0; ziel + 2 * halb <= y.length; ziel += halb) {
    const soll = Math.round(ziel * tempo)
    if (soll >= x.length) break
    let quelle = soll
    if (ziel > 0) {
      // Das Stück so verschieben, dass seine Wellen zur Fortsetzung des vorigen passen
      const weiter = vor + halb
      let beste = -Infinity
      for (let v = Math.max(0, soll - suche); v <= soll + suche; v += 2) {
        let s = 0
        for (let i = 0; i < halb; i += 4) s += (x[weiter + i] ?? 0) * (x[v + i] ?? 0)
        if (s > beste) [beste, quelle] = [s, v]
      }
    }
    for (let i = 0; i < 2 * halb; i++) y[ziel + i] += (x[quelle + i] ?? 0) * (ziel === 0 && i < halb ? 1 : fenster[i])
    vor = quelle
  }
  return y
}
