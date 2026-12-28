// Alle Klänge der App, passend zu „Morgens am Kai“ (C-Dur, Ukulele, Marimba, Kalimba, Pfeifen, Holz, Rassel) und echte Dinge der Straße:
// Blech, Münzen, Stempel, Hupe. Alles berechnet, keine Aufnahmen. Weich im Anschlag, kurz, warm.
import { bass, faerben, filter, hall, hoehe, klopfen, laut, lautheit, legen, marimba, pfeifen, RATE, rassel, saite, spitze, spur, weicherStab, zufall } from './klaenge.mjs'
import { meer } from './natur.mjs'

const rand = (s, ein, aus) => s.map((a) => a.map((x, k) => x * Math.min(1, k / (ein * RATE)) * Math.min(1, (a.length - 1 - k) / (aus * RATE))))
const mal = (s, g) => s.map((a) => a.map((x) => x * g))
/** Kurze Klänge nach der lautesten Stelle, nicht nach der Spitze: So wirken sie gleich laut */
const pegel = (s, lufs, grenze = -3) => {
  const lang = [0, 1].map((c) => { const a = new Float64Array(Math.max(s[c].length, RATE * 0.5)); a.set(s[c]); return a })
  return mal(s, Math.min(10 ** ((lufs - lautheit(lang)) / 20), 10 ** ((grenze - spitze(s)) / 20)))
}
/** Kalimba, weich angezupft */
const kali = (n, an = 0.006, hell = 0.55) => weicherStab(hoehe(n), { dauer: 1.6, an, hell, halb: 0.3, teile: [[1, 1, 1], [2.01, 0.1, 0.5], [5.4, 0.05, 0.14]] })
const uke = (n, r, dauer = 2) => saite(hoehe(n), { rnd: r, dauer, weich: 3200, an: 130 })
const holz = (r, f = 900, dauer = 0.12) => {
  const [n, b] = [Math.round(dauer * RATE), filter('band', f, 5)]
  return laut(Float64Array.from({ length: n }, (_, k) => (Math.min(1, k / 60) * (b(r() * 2 - 1) * 0.8 * Math.exp(-k / 240) + Math.sin((2 * Math.PI * f * k) / RATE) * Math.exp(-k / (0.012 * RATE)))) * Math.min(1, (n - k) / 500)))
}
/** Fläche Hand auf dem Blech des Jeepneys */
const blech = (r, f = 210) => {
  const n = Math.round(0.34 * RATE)
  const t = filter('tief', 2600)
  const teile = [[1, 1, 0.05], [1.58, 0.6, 0.045], [2.37, 0.42, 0.035], [3.61, 0.25, 0.024], [5.2, 0.13, 0.014]]
  return laut(Float64Array.from({ length: n }, (_, k) => {
    const s = k / RATE
    const ton = teile.reduce((e, [v, st, ab]) => e + st * Math.exp(-s / ab) * Math.sin(2 * Math.PI * f * v * s * (1 + 0.012 * Math.exp(-s * 40))), 0)
    return Math.min(1, k / 50) * (ton + t(r() * 2 - 1) * 0.8 * Math.exp(-s * 95)) * Math.min(1, (n - k) / 1500)
  }))
}
/** Eine Münze stößt an die andere */
const muenze = (r) => {
  const f = 3300 + r() * 1500
  const n = Math.round(0.3 * RATE)
  const teile = [[1, 1, 0.05], [1.47, 0.6, 0.035], [2.09, 0.3, 0.02]]
  return laut(Float64Array.from({ length: n }, (_, k) => Math.min(1, k / 40) * teile.reduce((e, [v, st, ab]) => e + st * Math.exp(-k / (ab * RATE)) * Math.sin((2 * Math.PI * f * v * k) / RATE), 0) * Math.min(1, (n - k) / 800)))
}
/** Papier: kurzes, weiches Wischen. `hoch` > 0 wird heller, < 0 dunkler */
const papier = (r, dauer, von, nach) => {
  const n = Math.round(dauer * RATE)
  let [a, b] = [0, 0]
  return laut(Float64Array.from({ length: n }, (_, k) => {
    const x = k / n
    const f = von + (nach - von) * x
    const w = 1 - Math.exp((-2 * Math.PI * f) / RATE)
    const roh = r() * 2 - 1
    a += (roh - a) * w
    b += (a - b) * w * 0.35
    return (a - b) * Math.sin(Math.PI * Math.min(1, x * 1.15)) ** 1.5 * (0.8 + 0.2 * Math.sin(k / 160))
  }))
}
/** Horn aus einigen Obertönen: Hupe, Bangka, Fähre */
const horn = (f, dauer, { hell = 0.5, an = 0.03, aus = 0.12, beben = 0 } = {}) => {
  const n = Math.round(dauer * RATE)
  const t = filter('tief', 900 + hell * 2400)
  let p = 0
  return laut(Float64Array.from({ length: n }, (_, k) => {
    const s = k / RATE
    p += (2 * Math.PI * f * (1 + beben * Math.sin(2 * Math.PI * 5 * s)) * (1 - 0.03 * Math.exp(-s * 30))) / RATE
    const y = [1, 0.7, 0.55, 0.4, 0.26, 0.16, 0.1].reduce((e, st, i) => e + st * Math.sin((i + 1) * p + i), 0)
    return t(y) * Math.min(1, s / an) * Math.min(1, (dauer - s) / aus)
  }))
}
function kurz(sekunden, saat, lufs, setzen, { raum = 0.14, dunkel = 7000 } = {}) {
  const rnd = zufall(saat)
  const ziel = spur(sekunden)
  setzen((ton, zeit, staerke, seite = 0) => legen(ziel, ton, zeit, staerke, seite, false), rnd)
  const s = faerben(raum ? hall(ziel, { menge: raum, laenge: 0.7, kreis: false }) : ziel, () => filter('tief', dunkel), false)
  return pegel(rand(s, 0.001, Math.min(0.25, sekunden / 4)), lufs)
}
const reihe = (name, liste, machen) => Object.fromEntries(liste.map((x, i) => [`${name}-${i + 1}`, () => machen(x, i)]))
const strich = (l, r, noten, t, st, seite = -0.2, abstand = 0.024) => noten.forEach((n, i) => l(uke(n, r), t + i * abstand, st, seite))
const [C, F, G, CO] = [['G4', 'C4', 'E4', 'C5'], ['A4', 'C4', 'F4', 'A4'], ['G4', 'D4', 'G4', 'B4'], ['G4', 'E4', 'C5', 'E5']]

/** Lautheiten: häufig = leise, selten = etwas lauter */
export const KLAENGE = {
  /* ---- Lektion ---- */
  beginn: () => kurz(0.8, 11, -21, (l, r) => { l(blech(r, 292), 0, 0.8, -0.05); l(blech(r, 316), 0.19, 0.7, 0.05); l(holz(r, 760), 0, 0.3); l(holz(r, 820), 0.19, 0.26) }, { raum: 0.1 }),
  // Fünf Stufen: Wer mehrere hintereinander richtig hat, steigt hinauf
  ...reihe('richtig', [['G4', 'C5'], ['A4', 'D5'], ['C5', 'E5'], ['D5', 'G5'], ['E5', 'A5']], ([a, b], i) => kurz(1, 20 + i, -22, (l) => { l(kali(a), 0, 0.55, -0.1); l(kali(b), 0.085, 0.75, 0.1) })),
  ...reihe('fast', [['E5', 'D5'], ['E5', 'C5']], ([a, b], i) => kurz(0.9, 30 + i, -24, (l) => { l(kali(a), 0, 0.55); l(kali(b), 0.12, 0.45) })),
  ...reihe('falsch', [['A4', 'F4'], ['G4', 'E4'], ['A4', 'E4']], ([a, b], i) => kurz(0.9, 40 + i, -24, (l, r) => { const hoch = (n) => n.replace('4', '5'); l(marimba(hoehe(a), r), 0, 0.5); l(kali(hoch(a), 0.012, 0.25), 0.004, 0.2); l(marimba(hoehe(b), r), 0.15, 0.45); l(kali(hoch(b), 0.012, 0.25), 0.154, 0.2) }, { dunkel: 4500 })),
  ...reihe('paar', ['C5', 'D5', 'E5', 'G5', 'A5'], (n, i) => kurz(0.7, 50 + i, -25, (l, r) => { l(marimba(hoehe(n), r), 0, 0.6); l(kali(n), 0.02, 0.3, 0.1) })),
  ...reihe('neu', ['C5', 'D5', 'E5'], (n, i) => kurz(0.8, 60 + i, -32, (l) => l(kali(n, 0.02, 0.2), 0, 0.5))),
  geschafft: () => kurz(3, 5, -19, (l, r) => {
    strich(l, r, C, 0, 0.4); strich(l, r, F, 0.42, 0.36); strich(l, r, CO, 0.84, 0.44)
    ;[['E5', 0.1], ['G5', 0.28], ['A5', 0.5], ['G5', 0.68], ['C6', 0.92]].forEach(([n, t]) => l(kali(n), t, 0.4, 0.25))
    l(bass(hoehe('C3'), 1.4), 0.84, 0.5)
  }),
  fehlerfrei: () => kurz(4.4, 6, -18.5, (l, r) => {
    strich(l, r, C, 0, 0.38); strich(l, r, F, 0.42, 0.36); strich(l, r, G, 0.84, 0.36); strich(l, r, CO, 1.26, 0.44)
    ;[['E5', 0.1], ['G5', 0.28], ['A5', 0.5], ['C6', 0.68], ['B5', 0.94], ['D6', 1.1], ['C6', 1.36]].forEach(([n, t]) => l(kali(n), t, 0.38, 0.25))
    ;[['C4', 1.26], ['E4', 1.41], ['G4', 1.56], ['C5', 1.71], ['E5', 1.86]].forEach(([n, t]) => l(marimba(hoehe(n), r), t, 0.34, -0.3))
    ;[0.42, 0.63, 0.84, 1.05, 1.26].forEach((t) => l(rassel(r), t, 0.07, 0.4))
    l(bass(hoehe('C3'), 0.4), 0, 0.4); l(bass(hoehe('F3'), 0.4), 0.42, 0.4); l(bass(hoehe('G2'), 0.4), 0.84, 0.45); l(bass(hoehe('C3'), 1.8), 1.26, 0.5)
  }),
  /* ---- Halt und Linie ---- */
  // Satter Aufdruck: Holz auf Papier auf Tisch
  stempel: () => kurz(0.7, 7, -18, (l, r) => { l(klopfen(r), 0, 0.7); l(holz(r, 330, 0.2), 0.004, 0.45); l(holz(r, 720, 0.16), 0.002, 0.6); l(papier(r, 0.2, 2400, 1000), 0.03, 0.3, 0.2) }, { raum: 0.08, dunkel: 4600 }),
  halt: () => kurz(2.8, 8, -19, (l, r) => {
    ;[['D4', 0], ['G4', 0.16], ['B4', 0.32], ['D5', 0.56]].forEach(([n, t], i) => l(marimba(hoehe(n), r), t, 0.5 + i * 0.05, -0.2 + i * 0.13))
    strich(l, r, CO, 0.94, 0.42); l(kali('E5'), 0.94, 0.35, 0.3); l(kali('G5'), 1.1, 0.35, 0.3); l(bass(hoehe('G2'), 0.36), 0.56, 0.42); l(bass(hoehe('C3'), 1.2), 0.94, 0.45)
  }),
  // Der größte Moment der App: erst sammelt sich alles, dann pfeift jemand die Melodie über der ganzen Kapelle
  linie: () => kurz(8, 9, -17.5, (l, r) => {
    const s = 60 / 104
    ;[C, F, G, C, F, G, CO].forEach((a, i) => { strich(l, r, a, i * s * 2, 0.34, -0.25); if (i < 6) strich(l, r, a, (i * 2 + 1.5) * s, 0.2, -0.25, 0.012) })
    ;[['C3', 0], ['F2', 2], ['G2', 4], ['C3', 6], ['F2', 8], ['G2', 10]].forEach(([n, t]) => l(bass(hoehe(n), 1.7 * s), t * s, 0.5))
    l(bass(hoehe('C3'), 2.2), 12 * s, 0.6)
    for (let i = 0; i < 24; i++) l(rassel(r), (i * s) / 2, i % 2 ? 0.045 : 0.075, 0.45)
    ;[['C4', 0], ['E4', 0.5], ['G4', 1], ['C5', 1.5], ['A4', 2], ['F4', 2.5], ['C5', 3], ['A4', 3.5], ['B4', 4], ['D5', 4.5], ['G4', 5], ['B4', 5.5]].forEach(([n, t]) => l(marimba(hoehe(n), r), t * s, 0.34, 0.2))
    l(pfeifen([[6 * s, s, hoehe('E5'), 1], [7 * s, s * 0.5, hoehe('G5'), 1], [7.5 * s, s * 0.5, hoehe('E5'), 0.9], [8 * s, s * 1.5, hoehe('A5'), 1], [9.5 * s, s * 0.5, hoehe('G5'), 0.9], [10 * s, s, hoehe('G5'), 1], [11 * s, s, hoehe('D5'), 0.9], [12 * s, s * 2.4, hoehe('C6'), 1]], 8, r), 0, 0.17)
    ;['C5', 'E5', 'G5', 'C6'].forEach((n, i) => l(kali(n), 12 * s + i * 0.08, 0.36, 0.3))
  }),
  // Anreise zu einer neuen Linie
  boot: () => kurz(1.9, 71, -22, (l) => { l(horn(262, 0.5, { hell: 0.2, aus: 0.16 }), 0, 0.5); l(horn(262, 0.95, { hell: 0.2, aus: 0.4 }), 0.68, 0.5) }, { raum: 0.3, dunkel: 2400 }),
  faehre: () => kurz(3.2, 72, -21, (l) => { l(horn(131, 2.3, { hell: 0.1, an: 0.12, aus: 0.7 }), 0, 0.6, -0.1); l(horn(196, 2.3, { hell: 0.1, an: 0.16, aus: 0.7 }), 0.02, 0.4, 0.1) }, { raum: 0.4, dunkel: 1700 }),
  flugzeug: () => {
    const [n, r] = [Math.round(4.2 * RATE), zufall(73)]
    const s = [0, 1].map((c) => {
      let [a, b, p] = [0, 0, 0]
      return Float64Array.from({ length: n }, (_, k) => {
        const x = k / n
        const nah = Math.exp(-(((x - 0.42) / 0.2) ** 2))
        const w = 1 - Math.exp((-2 * Math.PI * (260 + 1100 * nah)) / RATE)
        a += (r() * 2 - 1 - a) * w
        b += (a - b) * w
        p += (2 * Math.PI * (196 - 36 / (1 + Math.exp(-(x - 0.42) * 16)))) / RATE
        return (b * 2.2 + 0.05 * Math.sin(p) + 0.03 * Math.sin(2 * p)) * nah * (c ? 0.4 + 0.6 * x : 1 - 0.6 * x)
      })
    })
    return pegel(rand(s, 0.3, 0.6), -23)
  },
  /* ---- Wiederholen ---- */
  ...reihe('links', [0, 1, 2], (i) => kurz(0.42, 80 + i, -28, (l, r) => { l(papier(r, 0.16, 2600, 900), 0, 0.6, -0.4); l(marimba(hoehe('A4'), r), 0.03, 0.16, -0.3) }, { raum: 0.06, dunkel: 4000 })),
  ...reihe('rechts', [0, 1, 2], (i) => kurz(0.42, 90 + i, -28, (l, r) => { l(papier(r, 0.16, 1000, 3000), 0, 0.55, 0.4); l(kali('E5'), 0.03, 0.2, 0.3) }, { raum: 0.06, dunkel: 5000 })),
  ...reihe('umdrehen', [0, 1, 2], (i) => kurz(0.26, 100 + i, -31, (l, r) => { l(papier(r, 0.1, 1400, 2600), 0, 0.5); l(holz(r, 760 + i * 40), 0.07, 0.22) }, { raum: 0.04, dunkel: 4200 })),
  rueckgaengig: () => kurz(0.7, 110, -28, (l) => { l(kali('G5'), 0, 0.36, 0.15); l(kali('C5'), 0.09, 0.42, -0.15) }, { raum: 0.08 }),
  tagfertig: () => kurz(3.4, 111, -20, (l, r) => {
    strich(l, r, F, 0, 0.36); strich(l, r, G, 0.5, 0.36); strich(l, r, CO, 1, 0.42)
    l(pfeifen([[0, 0.24, hoehe('A5'), 1], [0.25, 0.24, hoehe('C6'), 1], [0.5, 0.42, hoehe('B5'), 1], [1, 1.1, hoehe('G5'), 1]], 3, r), 0, 0.16); l(bass(hoehe('C3'), 1.5), 1, 0.45)
  }),
  ...reihe('muenzen', [5, 7, 6], (n, i) => kurz(0.9, 120 + i, -27, (l, r) => { let t = 0; for (let k = 0; k < n; k++) { l(muenze(r), t, 0.3 + r() * 0.4, r() * 0.6 - 0.3); t += 0.03 + r() * 0.07 } }, { raum: 0.08, dunkel: 6500 })),
  /* ---- Straße ---- */
  ...reihe('klick', [820, 880, 780], (f, i) => kurz(0.16, 130 + i, -36, (l, r) => l(holz(r, f, 0.09), 0, 0.5), { raum: 0, dunkel: 3200 })),
  hupe: () => kurz(0.8, 140, -26, (l) => { for (const t of [0, 0.24]) { l(horn(392, 0.17, { hell: 0.45 }), t, 0.4, -0.05); l(horn(494, 0.17, { hell: 0.45 }), t, 0.34, 0.05) } }, { raum: 0.12, dunkel: 3400 }),
  // Leises Durcheinander am Stau: ferne Hupen, Dreiräder, Motoren
  stau: () => {
    const [ziel, r] = [spur(9), zufall(141)]
    ;[[392, 0.2], [440, 0.14], [330, 0.32], [523, 0.1], [294, 0.4], [466, 0.12], [349, 0.24], [587, 0.08], [415, 0.16], [262, 0.45], [494, 0.12], [370, 0.2]].forEach(([f, d], i) => {
      const t = 0.3 + i * 0.6 + r() * 0.35
      const mal2 = r() > 0.55
      for (const x of mal2 ? [0, d + 0.09] : [0]) legen(ziel, horn(f, d, { hell: 0.35 + r() * 0.3 }), t + x, 0.1 + r() * 0.14, r() * 1.6 - 0.8, false)
    })
    const grund = [0, 1].map((c) => {
      const t = filter('tief', 260)
      let p = 0
      return Float64Array.from({ length: ziel[0].length }, (_, k) => { const s = k / RATE; p += (2 * Math.PI * (42 + 4 * Math.sin(s * 1.3 + c))) / RATE; return t((r() * 2 - 1) * 0.9 + Math.sin(p) * 0.5 + 0.4 * Math.sin(2 * p)) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 9.5 * s + c)) * 0.16 })
    })
    const s = faerben(hall(ziel.map((a, c) => a.map((x, k) => x + grund[c][k])), { menge: 0.3, laenge: 0.74, kreis: false }), () => filter('tief', 2200), false)
    return pegel(rand(s, 0.8, 1.6), -29)
  },
  /* ---- Start ---- */
  // Sonnenaufgang, im Takt der Startanimation (intro/zeichner.ts): Strahlen sitzen ab 1,62 s, der Name kommt bei 2,4 s
  start: () => {
    const [ziel, r] = [spur(5.6), zufall(150)]
    const l = (ton, t, st, seite = 0) => legen(ziel, ton, t, st, seite, false)
    ;['C4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5'].forEach((n, i) => { l(kali(n, 0.012, 0.4), 1.5 + i * 0.1, 0.24 + i * 0.03, -0.4 + i * 0.11); l(marimba(hoehe(n), r), 1.5 + i * 0.1, 0.12, 0.4 - i * 0.11) })
    strich(l, r, CO, 2.4, 0.42, -0.15, 0.035); l(bass(hoehe('C3'), 2.2), 2.4, 0.5); l(kali('C6', 0.012, 0.4), 2.56, 0.26, 0.3)
    const see = meer(6, 12)
    ziel.forEach((a, c) => { for (let k = 0; k < a.length; k++) { const t = k / RATE; a[k] += see[c][k] * 0.8 * Math.min(1, t / 1) * (0.5 + 0.5 * Math.sin(Math.min(1, t / 2.4) * Math.PI * 0.5)) * Math.min(1, Math.max(0, (5.4 - t) / 2)) } })
    return pegel(rand(hall(ziel, { menge: 0.2, laenge: 0.76, kreis: false }), 0.01, 0.8), -22)
  },
  'start-kurz': () => kurz(2.4, 151, -23, (l, r) => { ;['G4', 'C5', 'E5'].forEach((n, i) => l(kali(n, 0.01, 0.4), i * 0.08, 0.3)); strich(l, r, CO, 0.24, 0.38); l(bass(hoehe('C3'), 1.2), 0.24, 0.4) }, { raum: 0.2 }),
}

/* ---------------- Umgebung ---------------- */
/** Ende in den Anfang überblenden: Schleife ohne Naht */
const schleife = (dauer, ueber, machen) => [0, 1].map((c) => {
  const [n, u] = [Math.round(dauer * RATE), Math.round(ueber * RATE)]
  const roh = machen(c, n + u)
  return Float64Array.from({ length: n }, (_, k) => (k < u ? roh[k] * Math.sqrt(k / u) + roh[n + k] * Math.sqrt(1 - k / u) : roh[k]))
})
/** Kleiner Vogel: ein paar kurze, gleitende Töne. Jede Saat ein anderer */
function vogel(saat, art) {
  const r = zufall(saat)
  const ziel = spur(2.2)
  const f0 = { hoch: 3400, mittel: 2300, taube: 520 }[art] * (0.92 + r() * 0.16)
  const rufe = art === 'taube' ? 3 : 3 + Math.floor(r() * 3)
  let t = 0.03
  for (let i = 0; i < rufe; i++) {
    const d = art === 'taube' ? 0.26 + (i === 1 ? 0.16 : 0) : 0.06 + r() * 0.08
    const [n, hin] = [Math.round(d * RATE), art === 'taube' ? 0.05 : (r() - 0.35) * 0.45]
    let p = 0
    legen(ziel, Float64Array.from({ length: n }, (_, k) => { const x = k / n; p += (2 * Math.PI * f0 * (1 + hin * Math.sin(Math.PI * x) + (art === 'mittel' ? 0.03 * Math.sin(x * 60) : 0))) / RATE; return Math.sin(Math.PI * x) ** 1.3 * (Math.sin(p) + 0.12 * Math.sin(2 * p)) }), t, 0.5 * (1 - i * 0.08), 0, false)
    t += d + (art === 'taube' ? 0.16 : 0.05 + r() * 0.09)
  }
  return pegel(rand(hall(ziel, { menge: 0.3, laenge: 0.8, kreis: false }), 0.002, 0.5), -35)
}
export const UMGEBUNG = {
  // Wind im Zuckerrohr: trockenes Rascheln, das an- und abschwillt
  rohr: () => pegel(schleife(14, 2.5, (c, n) => {
    const [r, b1, t1, h] = [zufall(160 + c), filter('band', 2600, 0.5), filter('tief', 5200), filter('hoch', 300)]
    return Float64Array.from({ length: n }, (_, k) => { const s = k / RATE; const boe = 0.45 + 0.35 * Math.sin((2 * Math.PI * s) / 7 + c * 0.7) + 0.2 * Math.sin((2 * Math.PI * s) / 2.33 + c); return h(t1(b1(r() * 2 - 1))) * (0.25 + 0.75 * Math.max(0, boe) ** 1.6) })
  }), -34),
  // Grillen: zwei Gruppen in verschiedenem Takt, ganz weich
  grillen: () => pegel(schleife(12, 2, (c, n) => Float64Array.from({ length: n }, (_, k) => {
    const s = k / RATE
    const zirpt = (f, takt, puls, ab, an) => { const x = ((s + ab) % takt) / takt; return x < an ? Math.sin((Math.PI * x) / an) ** 0.7 * Math.max(0, Math.sin(2 * Math.PI * puls * s)) * Math.sin(2 * Math.PI * f * s) : 0 }
    return 0.5 * zirpt(4100, 1, 34, c * 0.01, 0.5) + 0.35 * zirpt(3650, 1.5, 28, 0.6 + c * 0.012, 0.42) + 0.18 * zirpt(4700, 0.75, 46, 0.2, 0.36)
  })), -36),
  // Wasserfall: dichtes, tiefes Rauschen
  wasserfall: () => pegel(schleife(10, 2, (c, n) => {
    const [r, t1, t2, h] = [zufall(170 + c), filter('tief', 1500, 0.6), filter('tief', 4200), filter('hoch', 120)]
    return Float64Array.from({ length: n }, (_, k) => h(t2(t1(r() * 2 - 1))) * (0.9 + 0.1 * Math.sin((2 * Math.PI * k) / RATE / 2.5)))
  }), -33),
  ...reihe('vogel', ['hoch', 'mittel', 'taube', 'hoch', 'mittel'], (art, i) => vogel(180 + i * 7, art)),
  // Hahn in der Ferne: vier Silben, die letzte lang
  hahn: () => {
    const [ziel, r] = [spur(3), zufall(190)]
    ;[[0, 0.16, 620, 760], [0.2, 0.14, 760, 800], [0.38, 0.2, 860, 980], [0.62, 0.85, 940, 560]].forEach(([t, d, a, b], i) => {
      const n = Math.round(d * RATE)
      let p = 0
      legen(ziel, Float64Array.from({ length: n }, (_, k) => {
        const x = k / n
        p += (2 * Math.PI * (a + (b - a) * x ** (i === 3 ? 2 : 1)) * (1 + 0.012 * Math.sin(k / 260) + 0.01 * (r() - 0.5))) / RATE
        return Math.min(1, x / 0.08) * Math.min(1, (1 - x) / 0.25) * [0.5, 0.9, 1, 0.7, 0.4, 0.2].reduce((e, st, j) => e + st * Math.sin((j + 1) * p), 0)
      }), t, 0.4, 0, false)
    })
    return pegel(rand(faerben(faerben(hall(ziel, { menge: 0.5, laenge: 0.84, kreis: false }), () => filter('tief', 2300), false), () => filter('hoch', 420), false), 0.002, 0.8), -33)
  },
  // Gecko (Tuko): kurzes Knarren, dann mehrmals zwei Silben, die langsamer und tiefer werden
  gecko: () => {
    const [ziel, r] = [spur(4.6), zufall(191)]
    let t = 0.45
    for (let i = 0; i < 9; i++) legen(ziel, holz(r, 520, 0.05), i * 0.04, 0.1 + i * 0.012, 0, false)
    for (let i = 0; i < 5; i++) {
      for (const [f, d, ab, st] of [[640, 0.09, 0, 0.5], [470, 0.2, 0.15, 0.6]]) {
        const n = Math.round(d * RATE)
        let p = 0
        legen(ziel, Float64Array.from({ length: n }, (_, k) => { const x = k / n; p += (2 * Math.PI * f * (1 - i * 0.02) * (1 - 0.16 * x)) / RATE; return Math.sin(Math.PI * x) * (Math.sin(p) + 0.5 * Math.sin(2 * p) + 0.3 * Math.sin(3 * p)) }), t + ab, st, 0, false)
      }
      t += 0.62 + i * 0.05
    }
    return pegel(rand(faerben(hall(ziel, { menge: 0.3, laenge: 0.8, kreis: false }), () => filter('tief', 2600), false), 0.002, 0.6), -35)
  },
  // Kirchenglocke, zweimal, weit weg
  glocke: () => {
    const ziel = spur(6)
    for (const [t, st] of [[0, 1], [2.1, 0.8]]) {
      const n = Math.round(3.8 * RATE)
      legen(ziel, Float64Array.from({ length: n }, (_, k) => { const s = k / RATE; return Math.min(1, s / 0.006) * [[0.5, 0.5, 1.9], [1, 1, 1.4], [1.19, 0.6, 1], [1.5, 0.4, 0.8], [2, 0.5, 0.6], [2.74, 0.2, 0.3]].reduce((e, [v, a, ab]) => e + a * Math.exp(-s / ab) * Math.sin(2 * Math.PI * 494 * v * s), 0) * Math.min(1, (3.8 - s) / 0.5) }), t, 0.3 * st, 0, false)
    }
    return pegel(rand(faerben(hall(ziel, { menge: 0.4, laenge: 0.84, kreis: false }), () => filter('tief', 1900), false), 0.002, 1), -34)
  },
}
/** Hintergrund in der Schleife */
export const SCHLEIFEN = ['rohr', 'grillen', 'wasserfall']
