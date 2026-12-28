// Drei selbst geschriebene Stücke für die Hörprobe. Noten: „C5:1.5“ = Ton und Länge in Vierteln, „r“ = Pause; ein Takt je Eintrag.
import { bass, einpegeln, faerben, filter, hall, hoehe, kalimba, klopfen, legen, marimba, rassel, saite, spur, zufall } from './klaenge.mjs'

/** Griffe der Ukulele (g C E A) */
export const UKE = {
  G: 'G4 D4 G4 B4', Em7: 'G4 D4 E4 B4', Cadd9: 'G4 D4 E4 C5', D: 'A4 D4 F#4 D5', Bm: 'B4 D4 F#4 B4', C: 'G4 C4 E4 C5', D7: 'A4 D4 F#4 C5', Em: 'G4 E4 G4 B4',
  Fmaj7: 'A4 C4 F4 C5', Dm7: 'A4 D4 F4 C5', Gm7: 'G4 D4 F4 Bb4', C7: 'G4 C4 E4 Bb4', Bbmaj7: 'Bb4 D4 F4 A4', Am7: 'G4 C4 E4 A4',
}
/** Griffe der Gitarre: Bass und drei Saiten darüber */
const GIT = {
  D: 'D3 A3 D4 F#4', AC: 'C#3 A3 C#4 E4', Bm7: 'B2 A3 D4 F#4', Fism: 'F#2 A3 C#4 F#4', G: 'G2 B3 D4 G4', DF: 'F#2 A3 D4 F#4', Em7: 'E2 B3 D4 G4', Asus: 'A2 G3 D4 E4', A: 'A2 A3 C#4 E4', Fism7: 'F#2 A3 C#4 E4',
}
export const liste = (s) => s.split(' ')

/** Baut ein Stück: Takte zählen, Spieler setzen Töne mit kleinen menschlichen Ungenauigkeiten */
export function stueck({ tempo, schlaege, takte, swing = 0, saat, raumklang = { menge: 0.24 }, oben = 7200, mehr }, spielen) {
  const viertel = 60 / tempo
  const dauer = takte * schlaege * viertel
  const [trocken, raum] = [spur(dauer), spur(dauer)]
  const rnd = zufall(saat)
  const vorrat = new Map()
  /** Ein paar Fassungen je Ton, damit kein Anschlag genau dem letzten gleicht */
  const ton = (name, f, machen) => {
    const k = `${name}${f}${Math.floor(rnd() * 3)}`
    if (!vorrat.has(k)) vorrat.set(k, machen(f))
    return vorrat.get(k)
  }
  const setzen = (t, schlag, klang, staerke, seite = 0, nass = 0.5, genau = 0.007) => {
    // Swing: Die zweite Achtel kommt etwas später
    const halb = Math.abs((schlag % 1) - 0.5) < 0.01 ? swing : 0
    const zeit = (t * schlaege + schlag + halb) * viertel + (rnd() - 0.5) * 2 * genau
    const s = staerke * (0.88 + rnd() * 0.24)
    legen(trocken, klang, zeit, s, seite)
    legen(raum, klang, zeit, s * nass, seite)
  }
  const spieler = {
    rnd, viertel, setzen,
    uke: (t, schlag, n, s, seite = -0.32) => setzen(t, schlag, ton('uke', hoehe(n), (f) => saite(f, { rnd })), s, seite, 0.45),
    gitarre: (t, schlag, n, s, seite = -0.2) => setzen(t, schlag, ton('git', hoehe(n), (f) => saite(f, { rnd, dauer: 3.2, weich: 2600, klang: 1.1, korpus: [[110, 1.2, 4], [220, 1.4, 3]] })), s, seite, 0.6),
    marimba: (t, schlag, n, s, seite = 0.22) => setzen(t, schlag, ton('mar', hoehe(n), (f) => marimba(f, rnd)), s, seite, 0.7),
    kalimba: (t, schlag, n, s, seite = 0.3) => setzen(t, schlag, ton('kal', hoehe(n), (f) => kalimba(f, rnd)), s, seite, 1),
    bass: (t, schlag, n, l, s) => setzen(t, schlag, ton(`bass${l}`, hoehe(n), (f) => bass(f, l * viertel)), s, 0, 0.12, 0.004),
    rassel: (t, schlag, s, seite = 0.45) => setzen(t, schlag, ton('ras', 0, () => rassel(rnd)), s, seite, 0.4, 0.005),
    klopfen: (t, schlag, s) => setzen(t, schlag, ton('klo', 0, () => klopfen(rnd)), s, -0.08, 0.3, 0.004),
    /** Melodie über mehrere Takte */
    melodie(ab, zeilen, wer, s, eins = 1.12) {
      zeilen.forEach((zeile, i) => {
        let schlag = 0
        for (const w of liste(zeile)) {
          const [n, l] = w.split(':')
          if (n !== 'r') spieler[wer](ab + i, schlag, n, s * (schlag === 0 ? eins : 1))
          schlag += Number(l)
        }
        if (Math.abs(schlag - schlaege) > 1e-6) throw new Error(`Takt ${ab + i + 1} hat ${schlag} Schläge: ${zeile}`)
      })
    },
  }
  if (mehr) Object.assign(spieler, mehr({ setzen, ton, rnd, viertel, schlaege }))
  spielen(spieler)
  const h = hall(raum, raumklang)
  const misch = trocken.map((a, c) => a.map((x, k) => x + h[c][k] - raum[c][k]))
  // Unten aufräumen, oben weich: nichts Schrilles
  const weich = faerben(faerben(misch, () => filter('hoch', 55)), () => filter('tief', oben, 0.6))
  return { dauer, spur: einpegeln(weich, -20) }
}

/** 1: Ukulele gezupft, Kalimba singt, in der Mitte übernimmt die Marimba. Sonnig, gemächlich */
export const morgen = () =>
  stueck({ tempo: 84, schlaege: 4, takte: 24, swing: 0.09, saat: 11 }, (s) => {
    const A = 'G Em7 Cadd9 D G Bm C D7'
    const A2 = 'G Em7 Cadd9 D C D G G'
    const B = 'Em C G D Em C Am7 D7'
    const grund = { G: ['G2', 'D3'], Em7: ['E2', 'B2'], Em: ['E2', 'B2'], Cadd9: ['C3', 'G2'], C: ['C3', 'G2'], D: ['D3', 'A2'], D7: ['D3', 'A2'], Bm: ['B2', 'F#2'], Am7: ['A2', 'E3'] }
    liste(`${A} ${A2} ${B}`).forEach((akkord, t) => {
      const g = liste(UKE[akkord])
      const muster = t % 4 === 3 ? [1, 2, 3, 0, 1, 2, 3, null] : [1, 2, 3, 0, 1, 3, 2, 0]
      muster.forEach((k, i) => k !== null && s.uke(t, i / 2, g[k], i === 0 ? 0.42 : i % 2 ? 0.25 : 0.32))
      s.bass(t, 0, grund[akkord][0], 1.8, 0.42)
      if (t % 4 !== 3) s.bass(t, 2, grund[akkord][1], 1.4, 0.3)
      if (t >= 8) for (const x of [1, 3]) s.rassel(t, x, 0.045)
      if (t >= 16) for (const x of [0.5, 1.5, 2.5, 3.5]) s.rassel(t, x, 0.022)
    })
    s.melodie(0, ['r:1 B4:.5 D5:.5 E5:1 D5:1', 'B4:2.5 r:1.5', 'r:1 G4:.5 A4:.5 D5:1 C5:1', 'A4:3 r:1', 'r:1 B4:.5 D5:.5 G5:1 E5:1', 'D5:2 F#5:.5 D5:1.5', 'E5:1 D5:.5 C5:.5 G4:1 C5:1', 'A4:3 r:1'], 'kalimba', 0.36)
    s.melodie(8, ['r:1 B4:.5 D5:.5 E5:1 D5:1', 'B4:2.5 r:1.5', 'r:1 G4:.5 A4:.5 D5:1 E5:1', 'F#5:1.5 E5:.5 D5:1 A4:1', 'E5:1 G5:.5 E5:.5 D5:1 C5:1', 'D5:1 F#5:.5 E5:.5 D5:1 A4:1', 'B4:3 r:1', 'r:4'], 'kalimba', 0.36)
    s.melodie(16, ['G4:1.5 B4:.5 E5:2', 'D5:.5 C5:.5 G4:3', 'D5:1.5 B4:.5 D5:1 G5:1', 'F#5:1 E5:.5 D5:.5 A4:2', 'G4:1.5 B4:.5 E5:2', 'G5:.5 E5:.5 D5:1 C5:2', 'r:1 C5:.5 D5:.5 E5:1 C5:1', 'D5:1 C5:.5 A4:.5 F#4:2'], 'marimba', 0.4)
  })

/** 2: Marimba vorn, Bass tänzelt, die Ukulele tupft dazwischen. Das munterste */
const mango = (takte) =>
  stueck({ tempo: 100, schlaege: 4, takte, saat: 23 }, (s) => {
    const A = 'Fmaj7 Fmaj7 Gm7 C7 Fmaj7 Dm7 Bbmaj7 C7'
    const B = 'Bbmaj7 Am7 Gm7 Fmaj7 Bbmaj7 Am7 Gm7 C7'
    const grund = { Fmaj7: ['F2', 'C3', 'A2'], Gm7: ['G2', 'D3', 'Bb2'], C7: ['C3', 'G2', 'E2'], Dm7: ['D3', 'A2', 'F2'], Bbmaj7: ['Bb2', 'F2', 'D3'], Am7: ['A2', 'E3', 'C3'] }
    liste(`${A} ${B} ${A} Fmaj7 Dm7 Gm7 C7`).slice(0, takte).forEach((akkord, t) => {
      const g = liste(UKE[akkord])
      const teilB = t >= 8 && t < 16
      if (teilB) [1, 2, 3, 2, 0, 2, 3, 2].forEach((k, i) => s.uke(t, i / 2, g[k], i % 4 ? 0.2 : 0.28))
      // Getupft: kurz nacheinander angerissen
      else for (const x of t % 2 ? [1, 2.5] : [1, 2.5, 3.5]) g.forEach((n, i) => s.uke(t, x + i * 0.022, n, 0.17))
      ;[[0, 1.4], [1.5, 1.2], [3, 0.9]].forEach(([x, l], i) => s.bass(t, x, grund[akkord][i], l, i ? 0.32 : 0.44))
      for (let i = 0; i < 8; i++) s.rassel(t, i / 2, i % 2 ? 0.04 : 0.024)
      s.klopfen(t, 0, 0.13)
      if (!teilB) s.klopfen(t, 2.5, 0.09)
    })
    const thema = ['C5:.75 D5:.75 C5:.5 A4:2', 'r:.5 F4:.5 A4:.5 C5:2.5', 'D5:.75 F5:.75 D5:.5 Bb4:2', 'r:.5 G4:.5 Bb4:.5 C5:2.5', 'C5:.75 D5:.75 C5:.5 F5:2', 'r:.5 D5:.5 F5:.5 E5:.5 D5:.5 C5:.5 A4:1', 'D5:1 Bb4:.5 D5:1 C5:.5 Bb4:1', 'C5:1.5 G4:2.5']
    s.melodie(0, thema, 'marimba', 0.42)
    if (takte === thema.length) return
    s.melodie(8, ['F5:1.5 D5:.5 A4:2', 'C5:1.5 E5:.5 C5:2', 'Bb4:1 D5:1 F5:1.5 D5:.5', 'C5:3 r:1', 'F5:1.5 G5:.5 F5:1 D5:1', 'E5:1.5 C5:.5 A4:2', 'Bb4:1 D5:1 G5:1 F5:1', 'E5:2 r:2'], 'kalimba', 0.34)
    s.melodie(16, thema, 'marimba', 0.42)
    s.melodie(24, ['r:4', 'A4:.75 C5:.75 D5:2.5', 'r:4', 'Bb4:.75 A4:.75 G4:2.5'], 'kalimba', 0.32)
  })
export const mittag = () => mango(28)
/** Nur das Thema (8 Takte, 19,2 s), endlos: Es endet auf C7 und fällt von selbst zurück auf F. In der App die Musik der Schaffnerin */
export const mangoThema = () => mango(8)

/** 3: Gitarre im Dreivierteltakt, kein Schlagwerk, viel Raum. Abend am Wasser */
export const abend = () =>
  stueck({ tempo: 76, schlaege: 3, takte: 32, saat: 37 }, (s) => {
    const A = 'D AC Bm7 Fism G DF Em7 Asus'
    liste(`${A} D AC Bm7 Fism G A D D G A Fism7 Bm7 Em7 A D D ${A}`).forEach((akkord, t) => {
      const g = liste(GIT[akkord])
      const muster = t % 8 === 7 ? [0, 1, 2, 3, null, null] : [0, 1, 2, 3, 2, 1]
      muster.forEach((k, i) => k !== null && s.gitarre(t, i / 2, g[k], i === 0 ? 0.46 : 0.27))
      s.bass(t, 0, g[0], 2.6, 0.2)
    })
    s.melodie(0, ['F#5:2 E5:1', 'E5:2 C#5:1', 'D5:2 F#5:1', 'C#5:3', 'B4:1 D5:1 G5:1', 'F#5:2 D5:1', 'E5:1 D5:1 B4:1', 'D5:2 E5:1'], 'kalimba', 0.3, 1)
    s.melodie(8, ['F#5:2 A5:1', 'E5:2 C#5:1', 'D5:2 F#5:1', 'C#5:3', 'B4:1 D5:1 G5:1', 'E5:2 C#5:1', 'D5:3', 'r:3'], 'kalimba', 0.3, 1)
    s.melodie(16, ['D5:2 B4:1', 'C#5:2 E5:1', 'A4:2 C#5:1', 'D5:3', 'G4:1 B4:1 E5:1', 'C#5:2 A4:1', 'A4:3', 'r:3'], 'marimba', 0.34, 1)
    s.melodie(24, ['F#5:3', 'E5:3', 'D5:3', 'C#5:3', 'B4:3', 'D5:3', 'E5:2 B4:1', 'r:3'], 'kalimba', 0.24, 1)
  })
