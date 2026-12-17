// Prüffunktion für die Karte (nur im Entwicklungsmodus sichtbar): listet alle Verstöße gegen die
// Platzierungsregeln. Geodaten selbst (Küste, Fluss- und Straßenverläufe) zählen nie als Verstoß –
// geprüft wird nur, was darauf platziert ist.
import REGELN from './regeln.json'
import {
  BERGE,
  BOOTE,
  BRUECKEN,
  BUESCHE,
  FELDER,
  GEBAEUDE,
  HAEUSER,
  HUETTEN,
  LAND,
  PALMEN,
  SPIELFELD,
  WALD,
} from './geodaten'
import { FLUESSE, FLUSSFLAECHEN, KANAELE } from './fluessdaten'
import { NEBENSTRASSEN, STRASSEN } from './strassendaten'

export type Verstoss = { art: string; was: string; wo: [number, number]; detail?: string }

type P = [number, number]
type Seg = [P, P, number] // Punkt a, Punkt b, halbe Breite

/** "M x y L x y … Z M …" → Linienzüge */
function linien(d: string): P[][] {
  const out: P[][] = []
  for (const teil of d.split('M').slice(1)) {
    const pts = teil
      .replace(/Z/g, '')
      .split('L')
      .map((s) => s.trim().split(/\s+/).map(Number) as P)
      .filter((p) => p.length === 2 && !isNaN(p[0]))
    if (pts.length) out.push(pts)
  }
  return out
}

function imPolygon(x: number, y: number, pts: P[]) {
  let drin = false
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i]
    const [xj, yj] = pts[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) drin = !drin
  }
  return drin
}

function segAbstand(x: number, y: number, a: P, b: P) {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const l = dx * dx + dy * dy
  const t = l ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l)) : 0
  return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy)
}

function schnitt(a: P, b: P, c: P, d: P): P | null {
  const r = [b[0] - a[0], b[1] - a[1]]
  const s = [d[0] - c[0], d[1] - c[1]]
  const n = r[0] * s[1] - r[1] * s[0]
  if (Math.abs(n) < 1e-9) return null
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / n
  const u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / n
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [a[0] + t * r[0], a[1] + t * r[1]] : null
}

/** Raumindex über Segmente, Zellen 20×20 */
class Index {
  zellen = new Map<string, Seg[]>()
  constructor(segs: Seg[]) {
    for (const s of segs) {
      const [a, b] = s
      for (let cx = Math.floor(Math.min(a[0], b[0]) / 20); cx <= Math.floor(Math.max(a[0], b[0]) / 20); cx++)
        for (
          let cy = Math.floor(Math.min(a[1], b[1]) / 20);
          cy <= Math.floor(Math.max(a[1], b[1]) / 20);
          cy++
        ) {
          const k = cx + ',' + cy
          if (!this.zellen.has(k)) this.zellen.set(k, [])
          this.zellen.get(k)!.push(s)
        }
    }
  }
  nahe(x: number, y: number, r: number) {
    const out = new Set<Seg>()
    for (let cx = Math.floor((x - r) / 20); cx <= Math.floor((x + r) / 20); cx++)
      for (let cy = Math.floor((y - r) / 20); cy <= Math.floor((y + r) / 20); cy++)
        for (const s of this.zellen.get(cx + ',' + cy) ?? []) out.add(s)
    return out
  }
  /** Abstand zum Rand des nächsten Segments (Mittellinie minus halbe Breite) */
  abstand(x: number, y: number, r = 40) {
    let best = Infinity
    for (const [a, b, h] of this.nahe(x, y, r)) best = Math.min(best, segAbstand(x, y, a, b) - h)
    return best
  }
}

const segmente = (d: string, halb: number): Seg[] =>
  linien(d).flatMap((l) => l.slice(1).map((p, i): Seg => [l[i], p, halb]))

let daten: ReturnType<typeof vorbereiten> | null = null
function vorbereiten() {
  const land = linien(LAND)
  const fluesse = [
    ...segmente(FLUESSE, REGELN.fluss_gross_halb),
    ...segmente(KANAELE, REGELN.fluss_klein_halb),
  ]
  const flaechen = linien(FLUSSFLAECHEN).filter((p) => p.length > 2)
  const strassen = [
    ...segmente(STRASSEN, REGELN.strasse_halb),
    ...segmente(NEBENSTRASSEN, REGELN.nebenstrasse_halb),
  ]
  const feld: P[] = []
  for (let i = 0; i < SPIELFELD.length; i += 2) feld.push([SPIELFELD[i], SPIELFELD[i + 1]])
  return {
    land,
    flaechen,
    feld,
    fluesse,
    strassen,
    flussIdx: new Index(fluesse),
    strassenIdx: new Index(strassen),
  }
}

/** Geometrische Prüfung aller platzierten Objekte */
export function pruefeDaten(): Verstoss[] {
  daten ??= vorbereiten()
  const d = daten
  const v: Verstoss[] = []
  const anLand = (x: number, y: number) => d.land.some((l) => imPolygon(x, y, l))
  const imFlussFeld = (x: number, y: number) => d.flaechen.some((f) => imPolygon(x, y, f))
  const imFeld = (x: number, y: number) => imPolygon(x, y, d.feld)
  // Land besteht aus vielen Gemeindeflächen; Küste heißt: in dieser Entfernung beginnt Wasser
  const naheKueste = (x: number, y: number, abstand: number) => {
    for (const r of [abstand, abstand * 0.6, abstand * 0.3])
      for (let k = 0; k < 24; k++) {
        const w = (k * Math.PI) / 12
        if (!anLand(x + r * Math.cos(w), y + r * Math.sin(w))) return true
      }
    return false
  }

  // Objekt mit Kreis-Grundfläche: an Land, nicht auf Straße, Fluss oder Flussfläche
  const kreis = (was: string, x: number, y: number, r: number, i: number) => {
    const wo: P = [x, y]
    if (!imFeld(x, y)) return
    if (!anLand(x, y)) v.push({ art: 'im Wasser', was: `${was} ${i}`, wo })
    if (d.strassenIdx.abstand(x, y) < r) v.push({ art: 'auf Straße', was: `${was} ${i}`, wo })
    if (d.flussIdx.abstand(x, y) < r || imFlussFeld(x, y))
      v.push({ art: 'auf Fluss', was: `${was} ${i}`, wo })
  }
  PALMEN.forEach(([x, y], i) => kreis('Palme', x, y, REGELN.palme_r * 0.6, i))
  BUESCHE.forEach(([x, y, g], i) => kreis('Baumgruppe', x, y, REGELN.busch_r * g * 0.6, i))
  WALD.forEach(([x, y, r], i) => kreis('Wald', x, y, r * 0.6, i))
  HUETTEN.forEach(([x, y], i) => kreis('Hütte', x, y, REGELN.huette_r * 0.6, i))
  HAEUSER.forEach(([x, y], i) => kreis('Haus', x, y, REGELN.haus_r * 0.6, i))

  // Reisfelder: alle Ecken an Land und frei, keine Überlappung untereinander
  const ecken = (x: number, y: number, r: number, w: number): P[] => {
    const a = (w * Math.PI) / 180
    const c = Math.cos(a)
    const s = Math.sin(a)
    return [
      [-r, -r * 0.625],
      [r, -r * 0.625],
      [r, r * 0.625],
      [-r, r * 0.625],
    ].map(([dx, dy]): P => [x + c * dx - s * dy, y + s * dx + c * dy])
  }
  const felder = FELDER.map(([x, y, r, w]) => ecken(x, y, r, w))
  felder.forEach((e, i) => {
    const [x, y] = FELDER[i]
    const punkte = [...e, [x, y] as P]
    if (punkte.some(([px, py]) => !anLand(px, py)))
      v.push({ art: 'im Wasser', was: `Reisfeld ${i}`, wo: [x, y] })
    const kanten = e.flatMap((p, k): P[] => {
      const q = e[(k + 1) % 4]
      return [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]]
    })
    if (kanten.some(([px, py]) => d.strassenIdx.abstand(px, py) < 0))
      v.push({ art: 'auf Straße', was: `Reisfeld ${i}`, wo: [x, y] })
    if (kanten.some(([px, py]) => d.flussIdx.abstand(px, py) < 0 || imFlussFeld(px, py)))
      v.push({ art: 'auf Fluss', was: `Reisfeld ${i}`, wo: [x, y] })
  })
  const projiziert = (e: P[], ax: P) => {
    const w = e.map(([x, y]) => x * ax[0] + y * ax[1])
    return [Math.min(...w), Math.max(...w)]
  }
  for (let i = 0; i < felder.length; i++)
    for (let j = i + 1; j < felder.length; j++) {
      if (Math.hypot(FELDER[i][0] - FELDER[j][0], FELDER[i][1] - FELDER[j][1]) > 60) continue
      const achsen = [felder[i], felder[j]].flatMap((e) =>
        [0, 1].map((k): P => {
          const dx = e[k + 1][0] - e[k][0]
          const dy = e[k + 1][1] - e[k][1]
          const l = Math.hypot(dx, dy)
          return [-dy / l, dx / l]
        }),
      )
      const trennt = achsen.some((ax) => {
        const [a0, a1] = projiziert(felder[i], ax)
        const [b0, b1] = projiziert(felder[j], ax)
        return a1 <= b0 + 0.05 || b1 <= a0 + 0.05
      })
      if (!trennt)
        v.push({
          art: 'Reisfelder überlappen',
          was: `Reisfeld ${i} / ${j}`,
          wo: [FELDER[i][0], FELDER[i][1]],
        })
    }

  // Gebäude: an Land, nicht auf Straße/Fluss, Mindestabstand zu Fluss und Küste
  for (const [ort, [x, y]] of Object.entries(GEBAEUDE)) {
    if (!anLand(x, y)) v.push({ art: 'im Wasser', was: `Gebäude ${ort}`, wo: [x, y] })
    if (naheKueste(x, y, REGELN.gebaeude_min_kueste))
      v.push({ art: 'Gebäude zu nah an der Küste', was: ort, wo: [x, y] })
    if (d.flussIdx.abstand(x, y) < REGELN.gebaeude_min_fluss - REGELN.fluss_klein_halb || imFlussFeld(x, y))
      v.push({ art: 'Gebäude zu nah am Fluss', was: ort, wo: [x, y] })
    if (d.strassenIdx.abstand(x, y) < 1) v.push({ art: 'auf Straße', was: `Gebäude ${ort}`, wo: [x, y] })
  }

  // Vegetation nie auf Gebäuden
  const gebaeude = Object.entries(GEBAEUDE)
  const pflanzen: [string, number, number, number][] = [
    ...PALMEN.map(([x, y], i): [string, number, number, number] => [`Palme ${i}`, x, y, 2]),
    ...BUESCHE.map(([x, y, g], i): [string, number, number, number] => [`Baumgruppe ${i}`, x, y, 3 * g]),
    ...WALD.map(([x, y, r], i): [string, number, number, number] => [`Wald ${i}`, x, y, r * 0.6]),
  ]
  for (const [was, x, y, r] of pflanzen)
    for (const [ort, [gx, gy]] of gebaeude) {
      const rg = ['City Proper', 'Molo', 'La Paz', 'Arevalo', 'Mandurriao', 'Jaro', 'Lapuz'].includes(ort)
        ? REGELN.gebaeude_r_stadt
        : REGELN.gebaeude_r
      if (Math.hypot(x - gx, y - gy) < r + rg * 0.5)
        v.push({ art: 'Vegetation auf Gebäude', was: `${was} / ${ort}`, wo: [x, y] })
    }

  // Berge: Grundfläche an Land und im Spielfeld, Abstand zur Küste, keine Straße im verdeckten Bereich
  BERGE.forEach(([x, y, g], i) => {
    const w = REGELN.berg_halbbreite * g
    const fuss: P[] = Array.from({ length: 11 }, (_, k): P => [x - w + (2 * w * k) / 10, y])
    if (fuss.some(([px, py]) => !anLand(px, py)))
      v.push({ art: 'Berg im Wasser', was: `Berg ${i}`, wo: [x, y] })
    if (fuss.some(([px, py]) => !imFeld(px, py)))
      v.push({ art: 'Berg am Kartenrand', was: `Berg ${i}`, wo: [x, y] })
    if (naheKueste(x, y, REGELN.berg_kueste * (g < 0.75 ? 0.6 : 1) * 0.95))
      v.push({ art: 'Berg zu nah an der Küste', was: `Berg ${i}`, wo: [x, y] })
    const cy = y - REGELN.berg_verdeckt_tiefe * g * 0.5
    if (d.strassenIdx.abstand(x, cy, w) < w * 0.8 - REGELN.strasse_halb - 2)
      v.push({ art: 'Berg verdeckt Straße', was: `Berg ${i}`, wo: [x, y] })
  })

  // Straßen über Flüsse nur mit Brücke
  const brueckeBei = (p: P) =>
    BRUECKEN.some(([x, y, , l]) => Math.hypot(p[0] - x, p[1] - y) <= l / 2 + REGELN.strasse_halb + 1)
  for (const [a, b] of d.strassen)
    for (const [c, e] of d.flussIdx.nahe(
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      Math.hypot(b[0] - a[0], b[1] - a[1]),
    )) {
      const p = schnitt(a, b, c, e)
      if (p && imFeld(p[0], p[1]) && !brueckeBei(p))
        v.push({
          art: 'Straße über Fluss ohne Brücke',
          was: 'Straße',
          wo: [+p[0].toFixed(1), +p[1].toFixed(1)],
        })
    }

  // Boote im Wasser
  BOOTE.forEach(([x, y], i) => {
    if (anLand(x, y)) v.push({ art: 'Boot an Land', was: `Fährboot ${i}`, wo: [x, y] })
  })

  // Doppelte Meldungen derselben Stelle zusammenfassen
  const gesehen = new Set<string>()
  return v.filter((f) => {
    const k = f.art + f.was + Math.round(f.wo[0] / 3) + ',' + Math.round(f.wo[1] / 3)
    if (gesehen.has(k)) return false
    gesehen.add(k)
    return true
  })
}

const ueberlappt = (a: DOMRect, b: DOMRect, rand = 0) =>
  a.left < b.right - rand && b.left < a.right - rand && a.top < b.bottom - rand && b.top < a.bottom - rand

/** Prüfung im Bild: Beschriftungen überlappen nicht und sind nicht abgeschnitten */
export function pruefeBild(wurzel: HTMLElement): Verstoss[] {
  const v: Verstoss[] = []
  const sichtbar = (el: Element) => {
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden' ? r : null
  }
  const ansicht = wurzel.getBoundingClientRect()
  const namen = [...wurzel.querySelectorAll<HTMLElement>('.ortsname')]
    .map((el) => ({ el, r: sichtbar(el), ort: el.textContent ?? '' }))
    .filter((n) => n.r && Number(getComputedStyle(n.el).opacity) > 0.1) as {
    el: HTMLElement
    r: DOMRect
    ort: string
  }[]
  const hindernisse = [
    ...[...wurzel.querySelectorAll('.ort-gebaeude svg')].map((el) => ({ was: 'Gebäude', r: sichtbar(el) })),
    ...[...wurzel.querySelectorAll('.schild')].map((el) => ({ was: 'Schild', r: sichtbar(el) })),
    ...[...wurzel.querySelectorAll('.jeep-innen')].map((el) => ({ was: 'Jeepney', r: sichtbar(el) })),
    ...[...document.querySelectorAll('.steuerung button, .prototyp-regler, .quelle')].map((el) => ({
      was: 'Bedienelement',
      r: sichtbar(el),
    })),
  ].filter((h) => h.r) as { was: string; r: DOMRect }[]
  namen.forEach((n, i) => {
    const r = n.r
    if (
      r.left < ansicht.left ||
      r.right > ansicht.right ||
      r.top < ansicht.top + ansicht.height * 0.15 ||
      r.bottom > ansicht.bottom
    )
      v.push({ art: 'Beschriftung abgeschnitten oder im Dunst', was: n.ort, wo: [0, 0] })
    for (let j = i + 1; j < namen.length; j++)
      if (ueberlappt(r, namen[j].r, 1))
        v.push({ art: 'Beschriftungen überlappen', was: `${n.ort} / ${namen[j].ort}`, wo: [0, 0] })
    for (const h of hindernisse)
      if (ueberlappt(r, h.r, 2)) v.push({ art: `Beschriftung über ${h.was}`, was: n.ort, wo: [0, 0] })
  })
  return v
}
