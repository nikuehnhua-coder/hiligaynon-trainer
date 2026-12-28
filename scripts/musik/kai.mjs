// „Morgens am Kai“, zweite Runde: drei Fassungen eines Stücks. Takte 1 bis 8 sind Note für Note die alten, danach geht es hell weiter und endet offen.
// Alle drei sind gleich lang und gleich schnell, damit man mittendrin umschalten kann.
import { bass, hoehe, marimba, pfeifen, rassel, rutschen, saite, weicherStab } from './klaenge.mjs'
import { liste, stueck, UKE } from './stuecke.mjs'

const TAKTE = 36
/** Griffe mit Sexte und großer Septime */
const G = {
  ...UKE, Gmaj7: 'G4 D4 F#4 B4', G6: 'G4 D4 E4 B4', Cmaj7: 'G4 C4 E4 B4', C6: 'A4 C4 E4 G4', D6: 'A4 D4 F#4 B4', Bm7: 'A4 D4 F#4 B4', GB: 'G4 D4 G4 B4',
}
const BASS = {
  G: ['G2', 'D3'], Gmaj7: ['G2', 'D3'], G6: ['G2', 'D3'], GB: ['B2', 'G2'], Em7: ['E2', 'B2'], Cadd9: ['C3', 'G2'], C: ['C3', 'G2'], Cmaj7: ['C3', 'G2'], C6: ['C3', 'G2'], D: ['D3', 'A2'], D6: ['D3', 'A2'], D7: ['D3', 'A2'], Bm: ['B2', 'F#2'], Bm7: ['B2', 'F#2'],
}
const ANFANG = 'G Em7 Cadd9 D G Bm C D7'
const HELL = 'Cmaj7 D6 Gmaj7 G6 C6 D GB D7'
const akkorde = (strand) => liste(
  strand
    ? `${ANFANG} G6 Em7 C6 D6 C6 D7 Gmaj7 G6 ${HELL} Gmaj7 GB C6 D7 G6 Bm7 C6 D7 Cmaj7 D6 C6 D`
    : `${ANFANG} G Em7 Cadd9 D C D G G ${HELL} G GB Cadd9 D G Bm C D7 Cmaj7 D C6 D`,
)
const THEMA = ['r:1 B4:.5 D5:.5 E5:1 D5:1', 'B4:2.5 r:1.5', 'r:1 G4:.5 A4:.5 D5:1 C5:1', 'A4:3 r:1', 'r:1 B4:.5 D5:.5 G5:1 E5:1', 'D5:2 F#5:.5 D5:1.5', 'E5:1 D5:.5 C5:.5 G4:1 C5:1', 'A4:3 r:1']
/** Takte 9 bis 16: in A wie bisher, in B und C mit mehr Quarte (C) und Septime (Fis) */
const WEITER_A = ['r:1 B4:.5 D5:.5 E5:1 D5:1', 'B4:2.5 r:1.5', 'r:1 G4:.5 A4:.5 D5:1 E5:1', 'F#5:1.5 E5:.5 D5:1 A4:1', 'E5:1 G5:.5 E5:.5 D5:1 C5:1', 'D5:1 F#5:.5 E5:.5 D5:1 A4:1', 'B4:3 r:1', 'r:2 G4:.5 A4:.5 B4:.5 D5:.5']
const WEITER_B = ['r:1 B4:.5 D5:.5 F#5:1 E5:1', 'D5:1.5 C5:.5 B4:2', 'r:1 G4:.5 B4:.5 D5:1 C5:1', 'A4:1 C5:.5 B4:.5 A4:2', 'E5:1 G5:.5 F#5:.5 E5:1 C5:1', 'D5:1 F#5:.5 E5:.5 D5:1 C5:1', 'B4:3 r:1', 'r:2 G4:.5 A4:.5 B4:.5 D5:.5']
/** Der fröhliche zweite Teil */
const FROH = ['E5:1.5 D5:.5 C5:.5 E5:.5 G5:1', 'F#5:1.5 E5:.5 D5:2', 'D5:.5 F#5:.5 G5:1 F#5:.5 D5:1.5', 'E5:.5 D5:.5 B4:2 r:1', 'C5:.5 E5:.5 G5:1 A5:1 G5:1', 'F#5:1.5 G5:.5 A5:2', 'G5:1 D5:.5 E5:.5 D5:1 B4:1', 'C5:.5 D5:.5 E5:.5 C5:.5 A4:2']
const WIEDER = ['r:1 B4:.5 D5:.5 E5:1 D5:1', 'B4:1.5 C5:.5 D5:1 r:1', 'r:1 G4:.5 A4:.5 D5:1 C5:1', 'A4:1.5 B4:.5 C5:1 D5:1', 'r:1 B4:.5 D5:.5 G5:1 F#5:1', 'F#5:1 E5:.5 D5:1.5 r:1', 'E5:1 G5:.5 E5:.5 D5:1 C5:1', 'D5:3 r:1']
/** Schluss: steigt und bleibt oben auf dem A über D stehen. Der Anfang (G) klingt danach wie die Antwort */
const SCHLUSS = ['G5:1 E5:.5 C5:.5 D5:1 E5:1', 'F#5:1.5 D5:.5 A5:2', 'G5:.5 F#5:.5 E5:1 D5:.5 E5:.5 G5:1', 'F#5:1 A5:3']

const halbton = (n) => Math.round(12 * Math.log2(hoehe(n) / 440))
/** Zweite Stimme: der höchste Akkordton eine Terz bis Sexte unter der Melodie */
function darunter(n, akkord) {
  const klasse = new Set(liste(G[akkord]).map((x) => ((halbton(x) % 12) + 12) % 12))
  for (let d = 3; d <= 9; d++) if (klasse.has((((halbton(n) - d) % 12) + 12) % 12)) return hoehe(n) * 2 ** (-d / 12)
  return null
}

const KALIMBA = { an: 0.032, halb: 0.4, teile: [[1, 1, 1], [2.01, 0.14, 0.5], [3.02, 0.035, 0.3]] }
const MARIMBA = { an: 0.028, halb: 0.24, teile: [[1, 1, 1], [2, 0.05, 0.6], [3.98, 0.07, 0.3]] }
const instrumente = ({ setzen, ton, rnd, viertel }) => {
  const stufe = (s) => Math.min(3, Math.max(0, Math.round(s * 7))) / 3 // leise gespielt heißt auch dunkler
  const saitenton = (art, f, s, o) => ton(`${art}${stufe(s)}`, f, () => saite(f, { rnd, an: 1150, weich: 2300 + stufe(s) * 1500, ...o }))
  const stab = (art, o) => (t, schlag, f, s, seite, nass = 0.8) => setzen(t, schlag, ton(`${art}${stufe(s)}`, typeof f === 'string' ? hoehe(f) : f, (x) => weicherStab(x, { ...o, hell: stufe(s) })), s, seite, nass, 0.009)
  const gitarre = { dauer: 3.2, klang: 1, an: 1150, korpus: [[110, 1.2, 4], [220, 1.4, 3]] }
  return {
    bass: (t, schlag, n, l, s) => setzen(t, schlag, ton(`wb${l}`, hoehe(n), (f) => bass(f, l * viertel, 0.035)), s, 0, 0.1, 0.005),
    kali: stab('wk', KALIMBA),
    mari: stab('wm', MARIMBA),
    zupf: (t, schlag, n, s, seite = -0.32) => setzen(t, schlag, saitenton('wu', hoehe(n), s), s, seite, 0.4, 0.009),
    /** Weiche Gitarre; `von`: so viele Halbtöne daneben beginnen und hineinrutschen */
    git: (t, schlag, f, s, { von = 0, seite = -0.12 } = {}) => {
      const x = typeof f === 'string' ? hoehe(f) : f
      const k = saitenton('wg', x, s, gitarre)
      setzen(t, schlag, von ? ton(`rutsch${von}${stufe(s)}`, x, () => rutschen(k, von)) : k, s, seite, 0.5, 0.008)
    },
    /** Locker über die Saiten gestrichen, auf oder ab */
    streichen(t, schlag, griff, s, { auf = false, breite = 0.03, seite = -0.3 } = {}) {
      const g = liste(griff)
      ;(auf ? g.toReversed().slice(0, 3) : g).forEach((n, i) => setzen(t, schlag + i * breite * (0.8 + rnd() * 0.4), saitenton('ws', hoehe(n), s, { dauer: 1.3, klang: 0.32, weich: 3300 }), s * (1 - i * 0.07), seite, 0.35, 0.004))
    },
    sand: (t, schlag, s, seite = 0.4) => setzen(t, schlag, ton('sand', 0, () => rassel(rnd, 0.13)), s, seite, 0.3, 0.006),
  }
}

/** Melodie mit Atem: Jede Zeile schwillt an und ab, hohe Töne tragen, Durchgangstöne treten zurück */
function singen(s, ab, zeilen, spielen, staerke, griffe) {
  const alle = []
  zeilen.forEach((zeile, i) => {
    let schlag = 0
    for (const w of liste(zeile)) {
      const [n, l] = w.split(':')
      if (n !== 'r') alle.push([ab + i, schlag, n, Number(l), ((i % 4) + schlag / 4) / 4])
      schlag += Number(l)
    }
    if (Math.abs(schlag - 4) > 1e-6) throw new Error(`Takt ${ab + i + 1} hat ${schlag} Schläge: ${zeile}`)
  })
  for (const [t, schlag, n, l, ort] of alle) {
    const bogen = 0.76 + 0.34 * Math.sin(Math.PI * Math.min(1, ort * 1.15))
    const gewicht = (l >= 1 ? 1 : 0.7) * (schlag % 1 ? 0.88 : 1) * (0.92 + 0.012 * (halbton(n) - 2))
    spielen(t, schlag, n, staerke * bogen * gewicht, l, griffe[t])
  }
}

function kai(fassung) {
  const strand = fassung !== 'a'
  const mutig = fassung === 'c'
  const griffe = akkorde(strand)
  if (griffe.length !== TAKTE) throw new Error(`${griffe.length} Akkorde`)
  return stueck({ tempo: 84, schlaege: 4, takte: TAKTE, swing: mutig ? 0.13 : strand ? 0.11 : 0.09, saat: 11, raumklang: { menge: strand ? 0.1 : 0.13, laenge: 0.7, dumpf: 0.55 }, oben: 7600, mehr: instrumente }, (s) => {
    griffe.forEach((akkord, t) => {
      const [g, [tief, quinte]] = [liste(G[akkord]), BASS[akkord]]
      const [ruhig, froh, ende] = [t < 8, t >= 16 && t < 24, t >= 32]
      const letzter = t === TAKTE - 1
      // Bis Takt 8 genau wie bisher gezupft; in B und C übernimmt danach die geschlagene Ukulele
      if (ruhig || !strand) {
        const muster = t % 4 === 3 && !froh ? [1, 2, 3, 0, 1, 2, 3, null] : [1, 2, 3, 0, 1, 3, 2, 0]
        muster.forEach((k, i) => k !== null && !(letzter && i > 4) && s.zupf(t, i / 2, g[k], (i === 0 ? 0.36 : i % 2 ? 0.18 : 0.26) * (froh ? 1.12 : 1)))
      } else {
        const schlaege = mutig
          ? [[0, 0.13], [1, 0.17], [1.5, 0.12, 1], [2.5, 0.16, 1], [3, 0.17], [3.5, 0.11, 1]]
          : [[0, 0.14], [1.5, 0.16, 1], [2.5, 0.13, 1], [3, 0.17]]
        schlaege.filter(([x]) => !letzter || x < 2).forEach(([x, st, auf]) => s.streichen(t, x, G[akkord], st * (froh || ende ? 1.15 : 1), { auf: !!auf }))
      }
      // Bass: anfangs zwei ruhige Töne, am Strand federt er kurz vor der Drei nach
      if (ruhig || !strand) {
        s.bass(t, 0, tief, 1.8, 0.3)
        if (t % 4 !== 3 || froh) s.bass(t, 2, quinte, 1.4, 0.21)
      } else {
        s.bass(t, 0, tief, 1.1, 0.28)
        s.bass(t, 1.5, tief, 0.4, 0.16)
        s.bass(t, 2, quinte, 0.9, 0.23)
        if (!letzter) s.bass(t, 3.5, t % 2 ? quinte : tief, 0.4, 0.14)
      }
      if (!ruhig) {
        const [stark, schwach] = strand ? [0.05, 0.022] : [0.036, 0.015]
        for (let i = 0; i < 8; i++) if (!letzter || i < 5) s.sand(t, i / 2, (i % 2 ? stark : schwach) * (froh ? 1.15 : 0.9))
      }
      // Leise Hand auf dem Holz, nur in der mutigen Fassung
      if (mutig && !ruhig && !letzter) { s.klopfen(t, 0, 0.07); s.klopfen(t, 2.5, 0.05) }
      // Gitarre: ein warmer Grundton unter allem, dazu kleine Rutscher in Sexten am Ende jeder zweiten Zeile
      if (strand && !ruhig) {
        s.git(t, 0, hoehe(g[1]) / 2, 0.12)
        s.git(t, 2, hoehe(g[2]) / 2, 0.09)
      }
      if (strand && [11, 15, 19, 23, 27, 31].includes(t)) {
        const oben = { 11: 'F#4', 15: 'B4', 19: 'B4', 23: 'F#4', 27: 'F#4', 31: 'A4' }[t]
        const x = [15, 19, 31].includes(t) ? 1 : 3
        s.git(t, x, oben, 0.15, { von: -2 })
        const z = darunter(oben, akkord)
        if (z) s.git(t, x + 0.03, z, 0.11, { von: -2 })
      }
    })
    const kalimba = (t, schlag, n, st) => s.kali(t, schlag, n, st, 0.24, strand ? 0.55 : 0.7)
    /** Zweite Stimme in Terzen und Sexten, viel leiser */
    const zweite = (wer, anteil, seite) => (t, schlag, n, st, l, akkord) => { const f = l >= 0.5 && darunter(n, akkord); if (f) wer(t, schlag + 0.02, f, st * anteil, seite) }
    const beide = (...w) => (...x) => w.forEach((f) => f(...x))
    const gitarrenstimme = zweite((t, schlag, f, st) => s.git(t, schlag, f, st, { seite: 0.02 }), 0.5)
    singen(s, 0, THEMA, mutig ? beide(kalimba, (t, schlag, n, st) => s.git(t, schlag, n, st * 0.3, { seite: 0.12 })) : kalimba, 0.36, griffe)
    singen(s, 8, strand ? WEITER_B : WEITER_A, strand ? beide(kalimba, gitarrenstimme) : kalimba, 0.36, griffe)
    const marimba = (t, schlag, n, st) => s.mari(t, schlag, n, st, 0.2, 0.5)
    const terzen = zweite((t, schlag, f, st, seite) => s.kali(t, schlag, f, st, seite, 0.5), 0.45, 0.4)
    singen(s, 16, FROH, beide(marimba, terzen), mutig ? 0.24 : 0.36, griffe)
    singen(s, 24, WIEDER, beide(kalimba, strand ? gitarrenstimme : terzen), 0.36, griffe)
    singen(s, 32, SCHLUSS, beide(kalimba, terzen, (t, schlag, n, st) => s.mari(t, schlag, n, st * 0.4, 0.1, 0.5)), 0.29, griffe)
    if (mutig) {
      // Im fröhlichen Teil pfeift jemand die Melodie mit
      const toene = []
      singen(s, 16, FROH, (t, schlag, n, st, l) => toene.push([((t - 16) * 4 + schlag + (schlag % 1 ? 0.13 : 0)) * s.viertel + 0.05, l * s.viertel, hoehe(n), st]), 0.5, griffe)
      s.setzen(16, 0, pfeifen(toene, 8 * 4 * s.viertel + 0.5, s.rnd), 0.3, 0.05, 0.9, 0)
    }
  })
}
export const kaiA = () => kai('a')
export const kaiB = () => kai('b')
export const kaiC = () => kai('c')

/* ---------------- Dritte Runde: wieder vom Original aus ---------------- */
// Wunsch von Nikolas (2026-12-28): Klang wie in den ersten Stücken. Ukulele genau wie im Original, die Marimba aus „Mangoschatten“ statt der Kalimba,
// Bass, Rassel und Hand wie dort, dazu das Pfeifen aus Fassung C. Deshalb hier nur die Instrumente aus stuecke.mjs und derselbe Raum.
// Übergänge (sein Einwand: „erzwungen, klingen falsch“): nur die einfachen Griffe des Originals, jeder Teil schließt erst auf G und leitet mit G7
// und den Tönen H C D in den nächsten über. Nie von D oder D7 direkt nach C springen.
const G3 = { ...UKE, G7: 'G4 D4 F4 B4' }
const BASS3 = {
  G: ['G2', 'D3', 'B2'], G7: ['D3', 'B2', 'B2'], Em7: ['E2', 'B2', 'G2'], Cadd9: ['C3', 'G2', 'E2'], C: ['C3', 'G2', 'E2'], D: ['D3', 'A2', 'F#2'], D7: ['D3', 'F#2', 'F#2'], Bm: ['B2', 'F#2', 'D3'], Am7: ['A2', 'E3', 'C3'],
}
/** „C/D7“: Der Griff wechselt in der Taktmitte */
const GRIFFE3 = liste(`${ANFANG} G Em7 Cadd9 D G Bm C/D7 G/G7 C D Bm Em7 C D G D7 G Em7 Cadd9 D G Bm C/D7 G/G7 C D Bm Em7 C D G D7 Em7 Cadd9 Am7 D7`)
const griff3 = (t, schlag) => { const [a, b = a] = GRIFFE3[t].split('/'); return schlag >= 2 ? b : a }
/** Zweiter Durchgang: Note für Note das Original, nur die letzten zwei Takte schließen ab und führen weiter */
const NOCHMAL = [...THEMA.slice(0, 6), 'E5:1 D5:.5 C5:.5 D5:1 A4:1', 'G4:1.5 r:.5 B4:.5 C5:.5 D5:1']
/** Der fröhliche Teil über einfachen Griffen; im dritten Takt A statt G, sonst reibt es am Fis der Ukulele */
const FROH3 = FROH.with(2, 'D5:.5 F#5:.5 A5:1 F#5:.5 D5:1.5')
/** Dritter Durchgang mit Pfeifen: in der Mitte steigt die Melodie, statt noch einmal tief zu beginnen */
const MIT_PFEIFEN = [...THEMA.slice(0, 2), 'r:1 E5:.5 D5:.5 G5:1 E5:1', 'D5:2 A4:1 r:1', ...THEMA.slice(4, 6), 'E5:1 D5:.5 C5:.5 D5:1 C5:1', 'B4:1.5 r:.5 B4:.5 C5:.5 D5:1']
/** Ausklang: kommt auf dem A zur Ruhe wie die erste Strophe, danach klingt der Anfang wie die Antwort */
const AUSKLANG = ['G5:1 E5:.5 D5:.5 B4:1 D5:1', 'E5:1.5 D5:.5 G5:2', 'A5:1 G5:.5 E5:.5 D5:1 C5:1', 'D5:1 A4:2 r:1']
/** Beim zweiten Mal steigt der letzte Takt des fröhlichen Teils mit dem Fis hinauf in den Ausklang, statt unten zu enden und dann hochzuspringen */
const FROH_WEITER = FROH3.with(7, 'C5:.5 D5:.5 E5:.5 D5:.5 F#5:2')
/** Zupfmuster des Originals. Folgt auf C ein D mit Fis in der Melodie, ist der letzte Ton E statt G, sonst klingt das G in das Fis hinein */
const ukeMuster = (t) => (t % 4 === 3 ? [1, 2, 3, 0, 1, 2, 3, null] : [1, 2, 3, 0, 1, 3, 2, GRIFFE3[t] === 'C' && GRIFFE3[t + 1] === 'D' ? 2 : 0])
export const PLAN3 = { ukeMuster, griff: griff3, griffe: G3, takte: GRIFFE3.length, melodie: [...THEMA, ...NOCHMAL, ...FROH3, ...MIT_PFEIFEN, ...FROH_WEITER, ...AUSKLANG] }
/** Zweite Stimme: der höchste Ton des Griffs eine Terz bis Sexte unter der Melodie */
function darunter3(n, akkord) {
  const klasse = new Set(liste(G3[akkord]).map((x) => ((halbton(x) % 12) + 12) % 12))
  for (let d = 3; d <= 9; d++) if (klasse.has((((halbton(n) - d) % 12) + 12) % 12)) return hoehe(n) * 2 ** (-d / 12)
  return null
}
function kaiVomOriginal(tempo) {
  const { takte, melodie } = PLAN3
  if (melodie.length !== takte) throw new Error(`${takte} Akkorde, ${melodie.length} Takte Melodie`)
  return stueck({ tempo, schlaege: 4, takte, swing: 0.09, saat: 11 }, (s) => {
    for (let t = 0; t < takte; t++) {
      const letzter = t === takte - 1
      // Ukulele: Muster und Stärke wie im Original
      ukeMuster(t).forEach((k, i) => k !== null && s.uke(t, i / 2, liste(G3[griff3(t, i / 2)])[k], i === 0 ? 0.42 : i % 2 ? 0.25 : 0.32))
      // Bass, Rassel und Hand wie in Mangoschatten; sie kommen nach und nach dazu. Wechselt der Griff, geht der Bass genau mit
      const [eins, zwei] = [BASS3[griff3(t, 0)], BASS3[griff3(t, 2)]]
      const bassgang = eins === zwei ? [[0, eins[0], 1.4], [1.5, eins[1], 1.2], [3, eins[2], 0.9]] : [[0, eins[0], 1.8], [2, zwei[0], 0.9], [3, zwei[1], 0.9]]
      bassgang.forEach(([x, n, l], i) => !(letzter && i === 2) && s.bass(t, x, n, l, i ? 0.23 : 0.36))
      if (t >= 4) for (let i = 0; i < 8; i++) if (!letzter || i < 5) s.rassel(t, i / 2, (i % 2 ? 0.04 : 0.022) * (t < 6 ? 0.6 : 1))
      if (t >= 8 && !letzter) { s.klopfen(t, 0, 0.12); s.klopfen(t, 2.5, 0.08) }
    }
    s.melodie(0, melodie.slice(0, 16), 'marimba', 0.47)
    s.melodie(16, melodie.slice(16, 24), 'marimba', 0.43)
    // Zur Hälfte pfeift jemand mit, erst zusammen mit der Marimba. Im fröhlichen Teil führt das Pfeifen, die Marimba geht leise eine Terz oder Sexte darunter
    s.melodie(24, melodie.slice(24, 32), 'marimba', 0.3)
    const toene = []
    const merken = (t, schlag, n, st, l) => toene.push([((t - 24) * 4 + schlag + (schlag % 1 ? 0.09 : 0)) * s.viertel + 0.05, l * s.viertel, hoehe(n), st])
    singen(s, 24, melodie.slice(24, 32), merken, 0.42, [])
    singen(s, 32, melodie.slice(32), (t, schlag, n, st, l) => {
      merken(t, schlag, n, st, l)
      const f = l >= 0.5 && darunter3(n, griff3(t, schlag))
      if (f) s.setzen(t, schlag, marimba(f, s.rnd), 0.22, 0.22, 0.7)
    }, 0.5, [])
    s.setzen(24, 0, pfeifen(toene, 20 * 4 * s.viertel + 0.3, s.rnd), 0.4, 0.05, 0.45, 0)
  })
}
export const kaiGemuetlich = () => kaiVomOriginal(88)
export const kaiSchwung = () => kaiVomOriginal(96)
