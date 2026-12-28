// Meer, Möwen und die kurzen Klänge der App für die Hörprobe
import { bass, faerben, filter, hall, hoehe, kalimba, klopfen, legen, marimba, RATE, rassel, saite, spitze, spur, zufall } from './klaenge.mjs'

const weichRand = (s, ein, aus) =>
  s.map((a) => a.map((x, k) => x * Math.min(1, k / (ein * RATE)) * Math.min(1, (a.length - 1 - k) / (aus * RATE))))
const aufSpitze = (s, db) => {
  const g = 10 ** ((db - spitze(s)) / 20)
  return s.map((a) => a.map((x) => x * g))
}

/** Fernes Rauschen ohne Anfang und Ende (Schleife): Das Ende wird in den Anfang überblendet */
export function meer(saat = 5, dauer = 12) {
  const n = Math.round(dauer * RATE)
  const ueber = Math.round(2 * RATE)
  const rnd = zufall(saat)
  return aufSpitze([0, 1].map(() => {
    const [t1, t2, h] = [filter('tief', 700, 0.5), filter('tief', 3200, 0.5), filter('hoch', 140)]
    const roh = Float64Array.from({ length: n + ueber }, () => h(t2(t1(rnd() * 2 - 1))))
    return Float64Array.from({ length: n }, (_, k) => (k < ueber ? roh[k] * Math.sqrt(k / ueber) + roh[n + k] * Math.sqrt(1 - k / ueber) : roh[k]))
  }), -22)
}

/** Eine einzelne Welle: rollt an, bricht weich, zieht zischend ab. `gross` 0–1 */
export function welle(saat, gross) {
  const dauer = 6.5 + gross * 3
  const n = Math.round(dauer * RATE)
  const rnd = zufall(saat)
  const bricht = dauer * (0.34 + rnd() * 0.06)
  const s = [0, 1].map((c) => {
    let [tief1, tief2, zisch1, zisch2] = [0, 0, 0, 0]
    const hoch = filter('hoch', 80)
    return Float64Array.from({ length: n }, (_, k) => {
      const t = k / RATE - c * 0.03
      const an = Math.min(1, Math.max(0, t / bricht))
      const ab = Math.max(0, t - bricht)
      const kraft = t < bricht ? an ** 2.4 : Math.exp(-ab / (0.9 + gross * 0.5))
      const saum = t < bricht ? an ** 6 * 0.5 : 0.5 * Math.min(1, 1 + ab) * Math.exp(-ab / (1.7 + gross * 0.6))
      // Der Klang öffnet sich beim Brechen und wird beim Ablaufen wieder dumpfer
      const f = 220 + (700 + gross * 500) * kraft
      const w = 1 - Math.exp((-2 * Math.PI * f) / RATE)
      const wz = 1 - Math.exp((-2 * Math.PI * (1500 + 900 * saum)) / RATE)
      const roh = rnd() * 2 - 1
      tief1 += (roh - tief1) * w
      tief2 += (tief1 - tief2) * w
      zisch1 += (roh - zisch1) * wz
      zisch2 += (zisch1 - zisch2) * wz
      return hoch(tief2 * 2.4 * kraft + (zisch2 - tief1 * 0.5) * 0.42 * saum)
    })
  })
  return aufSpitze(weichRand(s, 0.4, 1.4), -5 - (1 - gross) * 3)
}

/** Möwe: ein paar Rufe, jeder steigt kurz an und fällt dann ab. Klar zu erkennen, aber ohne schrille Höhen */
export function moewe(saat, rufe) {
  const rnd = zufall(saat)
  const ziel = spur(1.2 + rufe * 0.62 + 2.4)
  let zeit = 0.1
  const grund = 860 + rnd() * 190
  for (let r = 0; r < rufe; r++) {
    const dauer = 0.3 + rnd() * 0.2 + (r === 0 ? 0.14 : 0)
    const n = Math.round(dauer * RATE)
    const [f0, rau] = [grund * (1 - r * 0.025) * (0.98 + rnd() * 0.04), 24 + rnd() * 10]
    let p = 0
    const ton = Float64Array.from({ length: n }, (_, k) => {
      const x = k / n
      // Rasch hinauf, dann in weitem Bogen hinunter
      const f = f0 * (x < 0.18 ? 0.8 + 0.36 * Math.sin((x / 0.18) * (Math.PI / 2)) : 1.16 - 0.42 * ((x - 0.18) / 0.82) ** 1.4)
      p += (2 * Math.PI * f) / RATE
      const huelle = Math.sin(Math.PI * Math.min(1, x / 0.24) * 0.5) * (1 - x) ** 0.8
      const zittern = 1 - 0.22 * (0.5 + 0.5 * Math.sin((2 * Math.PI * rau * k) / RATE))
      return huelle * zittern * (Math.sin(p) + 0.62 * Math.sin(2 * p + 0.4) + 0.38 * Math.sin(3 * p + 1) + 0.14 * Math.sin(4 * p + 2) + 0.03 * (rnd() * 2 - 1))
    })
    legen(ziel, ton, zeit, 0.5 * (1 - r * 0.09), 0, false)
    zeit += dauer + 0.09 + rnd() * 0.16
  }
  const fern = faerben(faerben(ziel, () => filter('tief', 3400), false), () => filter('hoch', 500), false)
  const nass = hall(fern, { menge: 0.4, laenge: 0.84, dumpf: 0.5, kreis: false })
  return aufSpitze(weichRand(nass, 0.01, 0.8), -9)
}

/* ---------------- Kurze Klänge ---------------- */
function kurz(sekunden, saat, db, setzen) {
  const rnd = zufall(saat)
  const ziel = spur(sekunden)
  setzen((ton, zeit, staerke, seite = 0) => legen(ziel, ton, zeit, staerke, seite, false), rnd)
  const s = faerben(hall(ziel, { menge: 0.14, laenge: 0.7, kreis: false }), () => filter('tief', 7000), false)
  return aufSpitze(weichRand(s, 0.001, 0.25), db)
}
export const kurze = {
  /** Zwei Zungen der Kalimba, nach oben */
  richtig: () => kurz(1.1, 3, -7, (l, r) => { l(kalimba(hoehe('G4'), r), 0, 0.6, -0.1); l(kalimba(hoehe('D5'), r), 0.095, 0.75, 0.1) }),
  /** Zwei gedämpfte Schläge abwärts: kein Buzzer, eher ein „hm“. Nicht tiefer, sonst verschluckt ihn der Lautsprecher am Handy */
  falsch: () => kurz(1.0, 4, -12, (l, r) => { l(marimba(hoehe('F4'), r), 0, 0.7); l(marimba(hoehe('D4'), r), 0.15, 0.6); l(klopfen(r), 0, 0.2) }),
  /** Ukulele angestrichen, die Kalimba läuft hinauf */
  geschafft: () => kurz(3.2, 5, -6, (l, r) => {
    ;['G4', 'C4', 'E4', 'C5'].forEach((n, i) => l(saite(hoehe(n), { rnd: r }), i * 0.03, 0.42, -0.25))
    ;['F4', 'A4', 'C5'].forEach((n, i) => l(saite(hoehe(n), { rnd: r }), 0.42 + i * 0.03, 0.4, -0.25))
    ;['G4', 'C4', 'E4', 'C5'].forEach((n, i) => l(saite(hoehe(n), { rnd: r }), 0.84 + i * 0.035, 0.5, -0.25))
    ;[['E5', 0.1], ['G5', 0.28], ['A5', 0.5], ['G5', 0.68], ['C6', 0.92]].forEach(([n, t]) => l(kalimba(hoehe(n), r), t, 0.4, 0.25))
    l(bass(hoehe('C3'), 1.4), 0.84, 0.5)
  }),
  /** Der Jeepney hält: zwei Klopfer aufs Blech wie von der Schaffnerin, dann vier Töne Marimba */
  halt: () => kurz(2.6, 6, -7, (l, r) => {
    l(klopfen(r), 0, 0.5); l(klopfen(r), 0.17, 0.42); l(rassel(r), 0.17, 0.08, 0.3)
    ;[['D4', 0.42], ['G4', 0.58], ['B4', 0.74], ['D5', 0.98]].forEach(([n, t], i) => l(marimba(hoehe(n), r), t, 0.5 + i * 0.05, -0.2 + i * 0.13))
    l(bass(hoehe('G2'), 1.1), 0.98, 0.42)
  }),
}
