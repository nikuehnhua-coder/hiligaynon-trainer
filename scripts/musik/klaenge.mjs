// Werkzeug für die Hörprobe (?musik): Instrumente, Hall und Mischung. Alles wird berechnet, keine Aufnahmen, nichts Fremdes.
// Eine Spur ist ein Paar Float64Array (links, rechts). Was über das Ende eines Stücks hinausklingt, läuft am Anfang weiter: So hört man die Schleife nicht.
export const RATE = 44100
/** Zufall mit festem Anfang: Jeder Lauf ergibt genau dieselbe Datei */
export function zufall(saat) {
  let a = saat >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const STUFE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
/** „F#4“ → Frequenz */
export function hoehe(name) {
  const [, n, v, o] = /^([A-G])([#b]?)(\d)$/.exec(name)
  return 440 * 2 ** ((STUFE[n] + (v === '#' ? 1 : v === 'b' ? -1 : 0) + (Number(o) + 1) * 12 - 69) / 12)
}
/** Filter nach dem „Audio EQ Cookbook“; gibt eine Funktion zurück, die Wert für Wert rechnet */
export function filter(art, f, q = Math.SQRT1_2, db = 0) {
  const w = (2 * Math.PI * f) / RATE
  const [c, al, A] = [Math.cos(w), Math.sin(w) / (2 * q), 10 ** (db / 40)]
  const [b0, b1, b2, a0, a1, a2] = {
    tief: [(1 - c) / 2, 1 - c, (1 - c) / 2, 1 + al, -2 * c, 1 - al],
    hoch: [(1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + al, -2 * c, 1 - al],
    band: [al, 0, -al, 1 + al, -2 * c, 1 - al],
    glocke: [1 + al * A, -2 * c, 1 - al * A, 1 + al / A, -2 * c, 1 - al / A],
  }[art]
  let [x1, x2, y1, y2] = [0, 0, 0, 0]
  return (x) => {
    const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0
    x2 = x1; x1 = x; y2 = y1; y1 = y
    return y
  }
}

/* ---------------- Instrumente: geben je einen Ton zurück ---------------- */
/** Gezupfte Saite (Karplus-Strong): ein kurzes Rauschen läuft im Kreis und wird dabei immer weicher */
export function saite(f, { dauer = 2.2, weich = 4000, korpus = [[380, 1.4, 5], [760, 1.6, 3]], klang = 0.55, rnd }) {
  const n = Math.round(dauer * RATE)
  const aus = new Float64Array(n)
  const umlauf = RATE / f - 0.5
  const ganz = Math.floor(umlauf)
  const rest = umlauf - ganz
  const kreis = new Float64Array(ganz + 1)
  const [t1, t2] = [filter('tief', weich), filter('tief', weich * 1.6)]
  const roh = Array.from({ length: ganz + 1 }, () => t2(t1(rnd() * 2 - 1)))
  const mitte = roh.reduce((a, b) => a + b, 0) / roh.length
  // Gezupft bei einem Viertel der Saite: nimmt das Näseln heraus
  const zupf = Math.round((ganz + 1) * 0.27)
  for (let i = 0; i <= ganz; i++) kreis[i] = roh[i] - mitte - 0.7 * (roh[(i + zupf) % (ganz + 1)] - mitte)
  const halten = 0.001 ** (1 / (f * (klang + 160 / f) * 2.4)) // nach so vielen Umläufen ist er verklungen
  const koerper = korpus.map(([kf, q, db]) => filter('glocke', kf, q, db))
  let [i, vor] = [0, 0]
  for (let k = 0; k < n; k++) {
    const j = (i + 1) % (ganz + 1)
    const wert = kreis[i] * rest + kreis[j] * (1 - rest)
    kreis[i] = halten * 0.5 * (wert + vor)
    vor = wert
    i = j
    let y = wert
    for (const g of koerper) y = g(y)
    aus[k] = y * Math.min(1, k / 60) * Math.min(1, (n - k) / 2200)
  }
  return laut(aus)
}
/** Klangstab: ein Grundton und wenige Obertöne, die schnell verschwinden */
function stab(f, dauer, teile, anschlag, tock, rnd) {
  const n = Math.round(dauer * RATE)
  const aus = new Float64Array(n)
  const t = filter('tief', 1400)
  for (const [vielfach, staerke, halb] of teile) {
    if (f * vielfach > 7000) continue
    const w = (2 * Math.PI * f * vielfach) / RATE
    const ab = 0.5 ** (1 / (halb * RATE))
    let a = staerke
    for (let k = 0; k < n; k++, a *= ab) aus[k] += a * Math.sin(w * k)
  }
  for (let k = 0; k < n; k++) {
    const klopf = k < 1300 ? t(rnd() * 2 - 1) * tock * Math.exp(-k / 260) : 0
    aus[k] = (aus[k] * Math.min(1, k / anschlag) + klopf) * Math.min(1, (n - k) / 2000)
  }
  return laut(aus)
}
export const marimba = (f, rnd) => stab(f, 1.9, [[1, 1, 0.21 * (330 / f) ** 0.5], [3.98, 0.15, 0.045], [9.6, 0.03, 0.015]], 130, 0.35, rnd)
export const kalimba = (f, rnd) => stab(f, 2.4, [[1, 1, 0.34 * (440 / f) ** 0.4], [2.01, 0.1, 0.16], [5.4, 0.09, 0.05]], 90, 0.22, rnd)
export function bass(f, dauer) {
  const n = Math.round((dauer + 0.25) * RATE)
  const aus = new Float64Array(n)
  const w = (2 * Math.PI * f) / RATE
  for (let k = 0; k < n; k++) {
    const s = k / RATE
    const huelle = Math.min(1, s / 0.014) * Math.exp(-s * 1.5) * Math.min(1, Math.max(0, (dauer + 0.25 - s) / 0.25))
    aus[k] = huelle * (Math.sin(w * k) + 0.34 * Math.exp(-s * 2) * Math.sin(2 * w * k) + 0.12 * Math.exp(-s * 5) * Math.sin(3 * w * k))
  }
  return laut(aus)
}
/** Rassel: kurzes, gedämpftes Rauschen, das weich anschwillt */
export function rassel(rnd, dauer = 0.09) {
  const n = Math.round(dauer * RATE)
  const [b, t] = [filter('band', 3600, 0.9), filter('tief', 5200)]
  return laut(Float64Array.from({ length: n }, (_, k) => t(b(rnd() * 2 - 1)) * Math.sin((Math.PI * k) / n) ** 1.6))
}
/** Handfläche auf Holz */
export function klopfen(rnd) {
  const n = Math.round(0.22 * RATE)
  const t = filter('tief', 700)
  let p = 0
  return laut(Float64Array.from({ length: n }, (_, k) => {
    const s = k / RATE
    p += (2 * Math.PI * (88 + 70 * Math.exp(-s * 45))) / RATE
    return Math.min(1, k / 90) * (Math.sin(p) * Math.exp(-s * 22) + 0.5 * t(rnd() * 2 - 1) * Math.exp(-s * 55)) * Math.min(1, (n - k) / 900)
  }))
}
/** Auf Spitze 1 bringen */
export function laut(a) {
  let m = 0
  for (const x of a) m = Math.max(m, Math.abs(x))
  return m ? a.map((x) => x / m) : a
}

/* ---------------- Mischen ---------------- */
export const spur = (sekunden) => [0, 1].map(() => new Float64Array(Math.round(sekunden * RATE)))
/** Legt einen Ton in die Spur; hinter dem Ende geht es vorne weiter (`kreis`) */
export function legen(ziel, ton, zeit, staerke, seite = 0, kreis = true) {
  const n = ziel[0].length
  const ab = Math.round(zeit * RATE)
  const [l, r] = [Math.cos(((seite + 1) * Math.PI) / 4) * staerke, Math.sin(((seite + 1) * Math.PI) / 4) * staerke]
  for (let k = 0; k < ton.length; k++) {
    let i = ab + k
    if (i < 0) i += n
    if (i >= n) {
      if (!kreis) break
      i %= n
    }
    ziel[0][i] += ton[k] * l
    ziel[1][i] += ton[k] * r
  }
}
/** Kleiner, warmer Raum (acht Kammfilter je Seite, dann Allpässe). Im Kreis wird zweimal gerechnet, damit der Nachhall vom Ende schon am Anfang liegt */
export function hall([l, r], { menge = 0.2, laenge = 0.78, dumpf = 0.45, kreis = true } = {}) {
  const n = l.length
  const seite = (versatz) => {
    const kamm = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map((d) => ({ b: new Float64Array(d + versatz), i: 0, t: 0 }))
    const all = [556, 441, 341, 225].map((d) => ({ b: new Float64Array(d + versatz), i: 0 }))
    return (x) => {
      let y = 0
      for (const k of kamm) {
        const w = k.b[k.i]
        k.t = w * (1 - dumpf) + k.t * dumpf
        k.b[k.i] = x * 0.03 + k.t * laenge
        k.i = (k.i + 1) % k.b.length
        y += w
      }
      for (const a of all) {
        const w = a.b[a.i]
        a.b[a.i] = y + w * 0.5
        a.i = (a.i + 1) % a.b.length
        y = w - y
      }
      return y
    }
  }
  const [hl, hr] = [seite(0), seite(23)]
  const aus = [Float64Array.from(l), Float64Array.from(r)]
  for (let runde = kreis ? 0 : 1; runde < 2; runde++)
    for (let k = 0; k < n; k++) {
      const x = l[k] + r[k]
      const [a, b] = [hl(x), hr(x)]
      if (runde) {
        aus[0][k] += a * menge * 4
        aus[1][k] += b * menge * 4
      }
    }
  return aus
}
/** Filter über beide Seiten, im Kreis eingeschwungen */
export function faerben(s, machen, kreis = true) {
  return s.map((a) => {
    const f = machen()
    if (kreis) for (let k = Math.max(0, a.length - RATE); k < a.length; k++) f(a[k])
    return a.map((x) => f(x))
  })
}
/** Lautheit nach ITU-R BS.1770 (K-Bewertung, mit Schwelle), in LUFS */
export function lautheit(s) {
  const k = faerben(faerben(s, () => filter('glocke', 2600, 0.6, 3.2), false), () => filter('hoch', 38, 0.5), false)
  const [fenster, schritt] = [Math.round(0.4 * RATE), Math.round(0.1 * RATE)]
  const werte = []
  for (let i = 0; i + fenster <= k[0].length; i += schritt) {
    let e = 0
    for (const a of k) for (let j = i; j < i + fenster; j++) e += a[j] * a[j]
    werte.push(e / fenster)
  }
  if (!werte.length) return -70
  const db = (e) => -0.691 + 10 * Math.log10(e + 1e-12)
  const mittel = (w) => w.reduce((a, b) => a + b, 0) / Math.max(1, w.length)
  const grob = werte.filter((e) => db(e) > -70)
  const schwelle = db(mittel(grob)) - 10
  return db(mittel(grob.filter((e) => db(e) > schwelle)))
}
export const spitze = (s) => 20 * Math.log10(Math.max(...s.map((a) => a.reduce((m, x) => Math.max(m, Math.abs(x)), 0))) + 1e-9)
/** Auf eine Lautheit bringen; einzelne Spitzen über der Grenze werden weich gerundet statt abgeschnitten */
export function einpegeln(s, ziel, grenze = 0.63) {
  const g = 10 ** ((ziel - lautheit(s)) / 20)
  const rund = (x) => {
    const a = Math.abs(x)
    const knie = grenze * 0.7
    return a <= knie ? x : Math.sign(x) * (knie + (grenze - knie) * Math.tanh((a - knie) / (grenze - knie)))
  }
  return s.map((a) => a.map((x) => rund(x * g)))
}
/** 16-Bit-WAV mit feinem Rauschen gegen Stufen */
export function wav(s, rnd = zufall(9)) {
  const n = s[0].length
  const b = Buffer.alloc(44 + n * 4)
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22)
  b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40)
  for (let k = 0; k < n; k++) for (const c of [0, 1]) b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(s[c][k] * 32767 + rnd() - rnd()))), 44 + k * 4 + c * 2)
  return b
}
