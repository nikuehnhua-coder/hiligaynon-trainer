// Rechnen mit Tonproben, ohne Browser und ohne Oberfläche: Aufnahme prüfen, zuschneiden, Lautstärke angleichen, langsamer abspielen.
// Benutzen die Prüfseite (Hinweis gleich nach der Aufnahme), scripts/aufnahmen.mjs (Einarbeiten) und die Aussprache.

export type Mangel = 'leer' | 'uebersteuert' | 'rauschen' | 'kurz' | 'leise' | 'abgeschnitten' | 'mehrere'
export interface Befund {
  mangel?: Mangel
  von: number // Sekunden: wo die Sprache anfängt und aufhört
  bis: number
  schwelle: number // dB, ab hier zählt ein Abschnitt als Sprache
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

/** Klingt es hier nach Stimme? Vokale wiederholen sich im Takt der Stimmbänder, Rascheln nicht. */
function stimmhaft(x: Float32Array, rate: number, mitte: number): boolean {
  const teiler = Math.max(1, Math.round(rate / 8000))
  const r = rate / teiler
  const n = Math.round(0.03 * r)
  const start = Math.round(mitte * rate) - Math.round((n * teiler) / 2)
  const lang = Math.round(r / 70)
  if (start < 0 || start + (n + lang) * teiler >= x.length) return false
  const y = new Float32Array(n + lang)
  for (let i = 0; i < y.length; i++) {
    let s = 0
    for (let j = 0; j < teiler; j++) s += x[start + i * teiler + j]
    y[i] = s / teiler
  }
  let beste = 0
  for (let v = Math.round(r / 420); v <= lang; v++) {
    let [ab, aa, bb] = [0, 1e-9, 1e-9]
    for (let i = 0; i < n; i++) {
      ab += y[i] * y[i + v]
      aa += y[i] * y[i]
      bb += y[i + v] * y[i + v]
    }
    beste = Math.max(beste, ab / Math.sqrt(aa * bb))
  }
  return beste > 0.6
}

const buchstaben = (text: string) => text.replace(/[^\p{L}]/gu, '').length

/** Prüft, ob in der Aufnahme wirklich dieses eine Wort oder dieser Satz stecken kann. Ob es das richtige ist, hört nur ein Mensch. */
export function pruefeTon(roh: Float32Array, rate: number, text: string): Befund {
  const x = hochpass(roh, rate)
  const l = pegel(x, rate)
  const nichts: Befund = { mangel: 'leer', von: 0, bis: roh.length / rate, schwelle: 0 }
  if (l.length < 5) return nichts
  const sortiert = [...l].sort((a, b) => a - b)
  const [boden, spitze] = [anteil(sortiert, 0.1), anteil(sortiert, 0.97)]
  if (spitze < -58) return nichts
  const schwelle = Math.min(Math.max(boden + 9, spitze - 32), spitze - 12)

  // Zusammenhängende laute Stücke; kurze Pausen (Knacklaut, Verschluss vor t/k/p) gehören zum Wort
  let stuecke: { a: number; b: number; laut: number }[] = []
  l.forEach((p, i) => {
    if (p < schwelle) return
    const s = stuecke.at(-1)
    if (s && i - s.b <= 0.28 / SCHRITT) {
      s.b = i
      s.laut = Math.max(s.laut, p)
    } else stuecke.push({ a: i, b: i, laut: p })
  })
  // Das Antippen des Bildschirms und leises Nachatmen sind keine eigenen Geräusche
  stuecke = stuecke.filter((s) => (s.b - s.a + 1) * SCHRITT >= 0.08 && s.laut > spitze - 20)
  if (!stuecke.length) return { ...nichts, mangel: 'kurz', schwelle }
  const [erste, letzte] = [stuecke[0], stuecke.at(-1)!]
  const [von, bis] = [erste.a * SCHRITT, letzte.b * SCHRITT + FENSTER]
  const b: Befund = { von, bis, schwelle }

  let [laut, amAnschlag] = [0, 0]
  for (let i = Math.floor(von * rate); i < Math.min(roh.length, bis * rate); i++) {
    laut++
    if (Math.abs(roh[i]) > 0.97) amAnschlag++
  }
  if (amAnschlag / laut > 0.002) return { ...b, mangel: 'uebersteuert' }

  let [viele, stimme] = [0, 0]
  for (const s of stuecke)
    for (let i = s.a; i <= s.b; i++)
      if (l[i] >= schwelle) {
        viele++
        if (stimmhaft(x, rate, i * SCHRITT + FENSTER / 2)) stimme++
      }
  if (stimme * SCHRITT < 0.05 || stimme / viele < 0.15) return { ...b, mangel: 'rauschen' }

  const n = buchstaben(text)
  if (viele * SCHRITT < Math.max(0.12, 0.03 * n)) return { ...b, mangel: 'kurz' }
  if (spitze < -42) return { ...b, mangel: 'leise' }
  // Läuft die Sprache schon, bevor die Aufnahme beginnt (oder noch, wenn sie endet), fehlt ein Stück
  if (l[0] > spitze - 10 || l.at(-1)! > spitze - 10) return { ...b, mangel: 'abgeschnitten' }
  // Im Satz darf man Luft holen, zwischen zwei Wörtern („maayong aga“) höchstens stocken
  const woerter = text.trim().split(/\s+/).length
  const pause = woerter > 3 || /[,;/]/.test(text) ? 1.4 : woerter > 1 ? 0.7 : 0.45
  const luecken = stuecke.slice(1).some((s, i) => (s.a - stuecke[i].b) * SCHRITT > pause)
  if (luecken || bis - von > 1.5 + 0.13 * n) return { ...b, mangel: 'mehrere' }
  return b
}

const ZIEL_DB = -20 // so laut sind am Ende alle
const DECKEL = 0.89

/** Stille am Rand weg, gleiche Lautstärke, weicher Anfang und weiches Ende */
export function zuschneiden(roh: Float32Array, rate: number, { von, bis, schwelle }: Befund): Float32Array {
  const x = hochpass(roh, rate)
  const [a, b] = [Math.max(0, Math.round((von - 0.08) * rate)), Math.min(x.length, Math.round((bis + 0.16) * rate))]
  const y = x.slice(a, b)
  const laute = pegel(y, rate).filter((p) => p >= schwelle)
  const mittel = 10 * Math.log10(laute.reduce((s, p) => s + 10 ** (p / 10), 0) / Math.max(1, laute.length))
  const mal = 10 ** ((ZIEL_DB - mittel) / 20)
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
