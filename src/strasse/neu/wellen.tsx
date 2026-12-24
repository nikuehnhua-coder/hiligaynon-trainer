// Bewegtes Wasser, auf eine Zeichenfläche (Canvas) je Uferabschnitt gemalt. Es gibt keine einzelnen Wellen-Bilder: Für jede
// Stelle x und jede Zeit t sagt EINE Rechnung, wie hoch das Wasser auf dem Sand steht (`auflauf`). Jede Welle hat ihre
// eigene Größe und kommt an jeder Stelle etwas früher oder später an; treffen sich zwei, verschmelzen sie zu einer Kante.
// Alles hängt nur von x und t ab, deshalb passen benachbarte Zeichenflächen ohne Naht aneinander.
import { useEffect, useRef } from 'react'
import { mische, N } from '../farben'
import { zufall } from '../bauten/teile'
import { MEER } from './boote'
import { rausch } from './kontur'
import { glatt } from './raster'
import { NASS, SANDF } from './strand'
import type { Verlauf } from './ufer'

const TAKT = 5.4 // Sekunden zwischen zwei Wellen
const LAUF = 9.5 // so weit (Einheiten) läuft eine normale Welle den Sand hinauf
/** Höher als das (Einheiten) läuft auch die größte Welle nie: Bis dahin bleibt der Sand frei (tests/szene/strand.mjs) */
export const HOECHSTENS = 9
const gedeckelt = (h: number) => HOECHSTENS * Math.tanh(h / HOECHSTENS)
const ANLAUF = 6.2 // Sekunden, die eine Welle von draußen bis zum Strand braucht
const DRAUSSEN = 52 // dort entsteht sie
const HAUT = mische(MEER.licht, N.glas, 0.62)
const TIEFER = mische(MEER.licht, N.glas, 0.22)
const RUECKEN = mische(MEER.licht, N.glas, 0.32)
const FEUCHT = mische(SANDF.schatten, NASS, 0.55)

/** Größe der Welle n: meist mittel, manchmal klein, etwa jede siebte deutlich größer */
const groesse = (n: number) => (zufall(n * 4.7 + 3) > 0.86 ? 1.42 : 0.6 + zufall(n * 2.3) * 0.5)
/** Wann die Welle n die Stelle x erreicht */
const ankunft = (n: number, x: number) => n * TAKT + (zufall(n * 1.9) - 0.5) * 1.5 + (rausch(x, 240, n % 11) - 0.5) * 3.6 + (rausch(x, 74, (n % 7) + 20) - 0.5) * 0.9
/** Wie kräftig sie dort ist */
const kraft = (n: number, x: number) => groesse(n) * (0.42 + 0.5 * rausch(x, 118, (n % 13) + 40) + 0.24 * rausch(x, 41, (n % 5) + 60))
/** Höhe der Zunge zur Zeit τ nach der Ankunft (0–1): schießt hinauf, wird langsamer, zieht sich langsam zurück */
function zunge(tau: number, k: number) {
  const hin = 1.05 + 0.3 * k
  const her = 3.1 + 0.8 * k
  if (tau <= 0 || tau >= hin + her) return 0
  if (tau < hin) { const u = 1 - tau / hin; return 1 - u * u }
  const u = (tau - hin) / her
  return 1 - Math.pow(u, 1.55)
}

interface Punkt { /** Böschung neben einer Kaimauer: dort wächst Schilf, keine Schaumlinie */ schilf?: boolean; x: number; y: number; strand: number; kai: number; fluss: number; tief: number }
interface Feld { p: Punkt[]; von: number; bis: number; unten: number }

function male(c: CanvasRenderingContext2D, { p, von, bis, unten }: Feld, t: number) {
  const n = p.length
  const nr = Math.floor(t / TAKT)
  const strand = p.some((q) => q.strand > 0)
  const flaeche = (o: (i: number) => number, u: (i: number) => number, farbe: string, a = 1, da: (i: number) => boolean = () => true) => {
    c.globalAlpha = a
    c.fillStyle = farbe
    c.beginPath()
    for (let i = 0; i < n; i++) {
      if (!da(i)) continue
      let j = i
      while (j + 1 < n && da(j + 1)) j++
      if (j - i > 1) {
        c.moveTo(p[i].x, o(i))
        for (let k = i + 1; k <= j; k++) c.lineTo(p[k].x, o(k))
        for (let k = j; k >= i; k--) c.lineTo(p[k].x, u(k))
        c.closePath()
      }
      i = j
    }
    c.fill()
  }

  /* ---- offenes Wasser: Kämme entstehen, wandern Richtung Strand und vergehen ---- */
  c.globalAlpha = 1
  const kaemme: { x: number; y: number; w: number; h: number; q: number }[] = []
  for (let r = 0; r < 7; r++) {
    const s = 84 + r * 13
    const y0 = 13 + r * 10.5 + r * r * 0.5
    if (y0 > unten + 8) break
    for (let i = Math.floor(von / s) - 1; i * s < bis + s; i++) {
      const dauer = 6 + zufall(i * 1.3 + r) * 4
      const u = t / dauer + zufall(i * 3.1 + r * 5.3)
      const [e, f] = [Math.floor(u), u - Math.floor(u)]
      const z1 = zufall(i * 2.7 + r * 9.1 + e * 4.3)
      if (z1 > (r > 2 ? 0.76 : 0.62)) continue
      const x = (i + zufall(i + e * 2.9 + r)) * s
      const k = Math.min(n - 1, Math.max(0, Math.round((x - p[0].x) / (p[1].x - p[0].x))))
      const q = p[k]
      const auf = Math.sin(Math.PI * f)
      const ruhig = q.kai > 0.5 || q.fluss > 0.5 ? 0.62 : 1
      const w = (17 + r * 3.4 + z1 * 26) * (0.55 + 0.45 * auf) * ruhig
      const y = y0 + (z1 - 0.3) * 11 - f * 5 * (1 - q.fluss) * (1 - q.kai)
      const rechts = p[Math.min(n - 1, k + 6)].y
      if (y < Math.max(q.y, rechts) + 9 || y > unten + 3) continue
      kaemme.push({ x: x + f * (q.fluss > 0.5 ? 16 : 2), y, w, h: (2.1 + r * 0.3) * auf * ruhig, q: z1 })
    }
  }
  // Jeder Kamm: dunkles Tal davor, heller Rücken, der sich nach oben wölbt; nur kräftige tragen eine Schaumkrone
  const buckel = (l: typeof kaemme, o: number, u: number, a = -0.5, b = 0.5) => { c.beginPath(); for (const { x, y, w, h } of l) { c.moveTo(x + a * w, y); c.bezierCurveTo(x + (a + (b - a) * 0.28) * w, y - h * o, x + (a + (b - a) * 0.55) * w, y - h * o * 1.25, x + b * w, y); c.bezierCurveTo(x + (a + (b - a) * 0.62) * w, y - h * u, x + (a + (b - a) * 0.3) * w, y - h * u, x + a * w, y) } c.fill() }
  c.fillStyle = MEER.tief; c.globalAlpha = 0.3; buckel(kaemme, -0.2, -1.5, -0.42, 0.56)
  c.fillStyle = MEER.licht; c.globalAlpha = 0.75; buckel(kaemme, 1.3, -0.5)
  c.fillStyle = mische(MEER.kante, N.glas, 0.45); c.globalAlpha = 0.85; buckel(kaemme, 1.45, 0.75, -0.4, 0.42)
  c.fillStyle = N.weiss; c.globalAlpha = 0.95; buckel(kaemme.filter((k) => k.q < 0.24), 1.3, 0.55, -0.4, 0.36)

  if (strand) {
    /* ---- Wasserstand auf dem Sand ---- */
    const [hoehe, nass, feucht, frisch, hinauf] = [new Float32Array(n), new Float32Array(n), new Float32Array(n), new Float32Array(n), new Float32Array(n)]
    const wellen = Array.from({ length: 7 }, (_, i) => nr - 3 + i)
    const [an, kr] = [wellen.map((w) => p.map((q) => ankunft(w, q.x))), wellen.map((w) => p.map((q) => kraft(w, q.x)))]
    for (let i = 0; i < n; i++) {
      let [summe, weit1, weit2, neu, rauf] = [0, 0, 0, 0, 0]
      wellen.forEach((_, j) => {
        const tau = t - an[j][i]
        const k = kr[j][i]
        const h = zunge(tau, k) * k
        summe += h ** 5
        // Der nasse Sand merkt sich den höchsten Stand und trocknet langsam zum Wasser hin ab
        const seit = tau - (1.05 + 0.3 * k)
        if (seit > 0) { weit1 = Math.max(weit1, k * (1 - glatt(seit / 7) * 0.9)); weit2 = Math.max(weit2, k * (1 - glatt(seit / 17) * 0.85)) }
        if (tau > -0.5 && tau < 5) neu = Math.max(neu, (1 - glatt((tau - 0.7) / 3.6)) * Math.min(1, k))
        if (tau > 0 && seit < 0) rauf = Math.max(rauf, -seit)
      })
      hoehe[i] = gedeckelt(summe ** 0.2 * LAUF) * p[i].strand
      nass[i] = Math.max(hoehe[i], gedeckelt(weit1 * LAUF) * p[i].strand)
      feucht[i] = Math.max(nass[i], gedeckelt(weit2 * LAUF) * p[i].strand)
      frisch[i] = neu
      hinauf[i] = Math.min(1, rauf * 2)
    }
    const da = (i: number) => p[i].strand > 0.02
    const kante = (i: number) => p[i].y + 1.6 - hoehe[i] - 0.5 * Math.sin(p[i].x * 0.24) * Math.min(1, hoehe[i] / 5)
    const grund = (i: number) => p[i].y + 3
    flaeche((i) => p[i].y - feucht[i] - 0.6, grund, FEUCHT, 0.55, da)
    flaeche((i) => p[i].y - nass[i] - 0.4, grund, NASS, 0.8, da)
    // Himmel spiegelt sich im frisch verlassenen Sand
    flaeche((i) => p[i].y - hoehe[i] - Math.max(0, nass[i] - hoehe[i]) * 0.55, (i) => p[i].y - hoehe[i] - Math.max(0, nass[i] - hoehe[i]) * 0.1, HAUT, 0.32, (i) => da(i) && nass[i] - hoehe[i] > 1.4)

    /* ---- Wellen laufen heran: Rücken baut sich auf, bricht kurz vor dem Sand ---- */
    wellen.forEach((w, j) => {
      const lage = (i: number) => { const u = (an[j][i] - t) / ANLAUF; return u }
      // Der Kamm ist nie eine Linie über das ganze Bild: Er besteht aus Stücken, die an den Enden auslaufen
      const kamm = p.map((q) => glatt((rausch(q.x, 96, (((w % 17) + 17) % 17) + 80) * 0.75 + rausch(q.x, 37, (((w % 9) + 9) % 9) + 110) * 0.45 - 0.5) / 0.28))
      const da2 = (i: number) => { const u = lage(i); return p[i].strand > 0.05 && u > -0.05 && u < 1 && kamm[i] > 0.01 }
      if (!p.some((_, i) => da2(i))) return
      const y = (i: number) => p[i].y + 2 + DRAUSSEN * Math.pow(Math.max(0, lage(i)), 0.92)
      // Dicke: wächst beim Näherkommen, an den Enden des Kamms läuft sie auf null aus
      const dick = (i: number) => { const u = Math.max(0, lage(i)); return p[i].strand * kamm[i] * glatt((1 - u) / 0.45) * glatt((lage(i) + 0.05) / 0.09) * (0.5 + kr[j][i] * 0.7) }
      flaeche((i) => y(i) - 0.4, (i) => y(i) + 6.5 * dick(i), MEER.schatten, 0.3, da2)
      flaeche((i) => y(i) - 2.2 * dick(i), (i) => y(i) + 1.9 * dick(i), RUECKEN, 0.92, da2)
      flaeche((i) => y(i) - 2.6 * dick(i), (i) => y(i) - 1.5 * dick(i), HAUT, 1, da2)
      // Brecher: Der Kamm wird weiß, dahinter bleibt Schaum
      const bricht = (i: number) => glatt((0.34 + kr[j][i] * 0.14 - lage(i)) / 0.16) * dick(i)
      flaeche((i) => y(i) - (1.5 + rausch(p[i].x, 6, w % 9) * 2) * bricht(i), (i) => y(i) + (rausch(p[i].x, 8, (w % 9) + 9) * 2.4 - 0.5) * bricht(i), N.weiss, 1, (i) => da2(i) && bricht(i) > 0.03)
      // Dahinter bleibt eine weiche Schaumschleppe, die nach außen dünner wird und in Lappen endet
      const lappen = (i: number, g: number) => glatt((rausch(p[i].x, 27, (((w % 7) + 7) % 7) + g) - 0.34) / 0.4)
      flaeche((i) => y(i) + 0.4, (i) => y(i) + (2.2 + 5.5 * lappen(i, 130)) * bricht(i), N.weiss, 0.5, (i) => da2(i) && bricht(i) > 0.05)
      flaeche((i) => y(i) + 1, (i) => y(i) + (3 + 9 * lappen(i, 150)) * bricht(i), N.weiss, 0.24, (i) => da2(i) && bricht(i) > 0.05)
    })

    /* ---- Wasserfilm, Schaumnetz, Schaumkante ---- */
    const film = (i: number) => da(i)
    flaeche(kante, (i) => p[i].y + 7, HAUT, 0.72, film)
    flaeche((i) => kante(i) + 1.2 + hoehe[i] * 0.42, (i) => p[i].y + 8, TIEFER, 0.62, film)
    // Schaumteppich: weiche Flächen hinter der Kante, breit beim Auflaufen, beim Rücklauf dünner und in Zungen aufgelöst
    const zungeB = (i: number, g: number, lang: number) => glatt((rausch(p[i].x, lang, g) - 0.36) / 0.42)
    const teppich = (tiefe: number, g: number, lang: number, a: number) => flaeche((i) => kante(i) + 0.3, (i) => kante(i) + Math.min(hoehe[i] + 3, 1.2 + (hoehe[i] + 2) * tiefe * zungeB(i, g, lang) * (0.25 + 0.75 * frisch[i])) * Math.min(1, hoehe[i] / 4), N.weiss, a, (i) => da(i) && hoehe[i] > 0.6)
    teppich(0.85, 91, 46, 0.3)
    teppich(0.55, 97, 23, 0.42)
    const insel = (i: number) => glatt((rausch(p[i].x, 31, 103 + (((nr % 5) + 5) % 5)) - 0.52) / 0.3)
    // einzelne Schauminseln treiben mit dem Rücklauf hinaus
    flaeche((i) => kante(i) + hoehe[i] * 0.72 + 2.4 - 1.7 * insel(i) * frisch[i], (i) => kante(i) + hoehe[i] * 0.72 + 2.4 + 1.3 * insel(i) * frisch[i], N.weiss, 0.55, (i) => da(i) && hoehe[i] > 3 && insel(i) * frisch[i] > 0.02)
    const rand = (i: number) => (0.75 + 1.7 * hinauf[i] + rausch(p[i].x, 6, 3) * 1.1) * Math.min(1, 0.35 + hoehe[i] / 5) * p[i].strand
    flaeche((i) => kante(i) - rand(i) * 0.35, (i) => kante(i) + rand(i), N.weiss, 1, film)
    // Schatten der Schaumkante auf dem Sand gibt ihr Dicke
    flaeche((i) => kante(i) - rand(i) * 0.35 - 0.5, (i) => kante(i) - rand(i) * 0.35 + 0.1, SANDF.tief, 0.35, (i) => film(i) && hoehe[i] > 1.5)
    const kreise = (l: [number, number, number, number][]) => { c.beginPath(); for (const [x, y, rx, ry] of l) { c.moveTo(x + rx, y); c.ellipse(x, y, rx, ry, 0, 0, 6.3) } }
    const blasen: [number, number, number, number][] = []
    for (let i = 0; i < n; i += 3) if (hoehe[i] > 3 && hinauf[i] > 0.2) { const q = zufall(p[i].x * 1.7 + nr); blasen.push([p[i].x, kante(i) - 0.8 - q * 1.8, 0.4 + q * 0.4, 0.4 + q * 0.4]) }
    c.globalAlpha = 1; c.fillStyle = N.weiss; kreise(blasen); c.fill()
  }

  /* ---- Kaimauer: eine durchgehende, leise schwappende Linie ---- */
  if (p.some((q) => q.kai > 0)) {
    const h = (i: number) => (Math.sin(p[i].x * 0.05 + t * 1.1) + Math.sin(p[i].x * 0.083 - t * 0.8) * 0.8 + Math.sin(p[i].x * 0.19 + t * 1.7) * 0.35) * 0.95 * p[i].kai
    const da = (i: number) => p[i].kai > 0.02
    flaeche((i) => 6.4 - h(i), (i) => 11 + h(i) * 0.6, RUECKEN, 0.45, da)
    flaeche((i) => 6 - h(i), (i) => 6.4 - h(i) + (0.7 + rausch(p[i].x + t * 3, 16, 5) * 1.5) * p[i].kai, N.weiss, 0.95, da)
  }
  /* ---- Fluss und Grasufer: kleine Wellen laufen an der Böschung entlang ---- */
  if (p.some((q) => q.strand < 0.5 && q.kai < 0.5 && q.y < unten)) {
    const da = (i: number) => !p[i].schilf && p[i].strand < 0.6 && p[i].kai < 0.4 && p[i].y < unten + 4 && p[i].y > 8
    const h = (i: number) => 0.7 * Math.sin(p[i].x * 0.11 - t * 1.3) + 0.5 * Math.sin(p[i].x * 0.047 + t * 0.7)
    // zum Strand und zum Kai hin läuft die Linie spitz aus
    const m = (i: number) => glatt((0.6 - p[i].strand) / 0.45) * glatt((0.4 - p[i].kai) / 0.3) * glatt((p[i].y - 8) / 5)
    flaeche((i) => p[i].y + 3.6 + h(i), (i) => p[i].y + 3.6 + h(i) + (0.4 + rausch(p[i].x - t * 5, 21, 7) * 1.7) * m(i), N.weiss, 0.9, da)
    flaeche((i) => p[i].y + 8 + h(i), (i) => p[i].y + 8 + h(i) + Math.max(0, rausch(p[i].x - t * 4, 30, 8) - 0.45) * 2.4 * m(i), HAUT, 0.8, da)
  }
  c.globalAlpha = 1
}

/* ---- gemeinsamer Takt für alle Zeichenflächen: 30 Bilder je Sekunde, nur solange etwas zu sehen ist ---- */
const maler = new Set<(t: number) => void>()
let [laeuft, zuletzt] = [0, 0]
function schritt(jetzt: number) {
  laeuft = maler.size ? requestAnimationFrame(schritt) : 0
  if (jetzt - zuletzt < 30) return
  zuletzt = jetzt
  for (const m of maler) m(jetzt / 1000)
}
const RUHIG = 63.4 // ein schöner Augenblick für Standbilder und „Bewegung reduzieren“

export interface BrandungProps {
  v: Verlauf
  von: number
  bis: number
  unten: number
  /** Pixel je Einheit, Gerätepixel je Pixel */
  s: number
  dichte: number
  lage: { left: number; top: number; width: number; height: number }
  oben: number
  kai: (x: number) => boolean
  /** Stege aus dem Ufer: dort bleibt das Bild frei */
  frei?: number[][][]
  /** Standbild (Prüfseite) */
  still: boolean
}
export function Brandung({ v, von, bis, unten, s, dichte, lage, oben, kai, frei, still }: BrandungProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = ref.current
    const c = el?.getContext('2d')
    if (!el || !c) return
    const D = 3
    const i0 = Math.floor(von / D) - 2
    const p = Array.from({ length: Math.ceil(bis / D) + 3 - i0 }, (_, i): Punkt => {
      const x = (i0 + i) * D
      const y = v.kante(x)
      const amKai = [-12, -6, 0, 6, 12].reduce((a, d) => a + (kai(x + d) ? 0.2 : 0), 0)
      const nahKai = [-130, -110, -90, -70, -50, -30, 30, 50, 70, 90, 110, 130].reduce((a, d) => a + (kai(x + d) ? 1 / 6 : 0), 0)
      // An schrägen Ufern und zum Gras hin laufen die Wellen flacher aus
      const steil = Math.abs(v.kante(x + 9) - v.kante(x - 9)) / 18
      return { x, y, schilf: v.sand(x) < 0.1 && [-300, -250, -200, -150, -100, -50, 50, 100, 150, 200, 250, 300].some((d) => kai(x + d)), kai: amKai, fluss: v.fluss(x), strand: glatt((v.sand(x) - 0.42) / 0.4) * (1 - Math.min(1, amKai * 1.6)) * (1 - Math.min(1, nahKai * 1.15)) * Math.max(0.3, 1 - steil * 1.4) * (y < unten + 6 ? 1 : 0) * glatt((y + 7) / 7), tief: 0 }
    })
    if (!p.some((q) => q.y < unten + 4)) return
    // Für die Prüfung: höchster Wasserstand mit Schaumkante, je Stelle [x, y, Landkante]
    Object.assign(el, { hoechststand: () => p.filter((q) => q.strand > 0.05).map((q) => [q.x, q.y - HOECHSTENS * q.strand - 0.6, q.y]) })
    // Mehr als doppelte Dichte sieht man bei weichen Flächen nicht, sie kostet nur
    const q = Math.min(2, dichte)
    el.width = Math.round(lage.width * q)
    el.height = Math.round(lage.height * q)
    const feld = { p, von, bis, unten }
    const zeichne = (t: number) => {
      c.setTransform(1, 0, 0, 1, 0, 0)
      c.clearRect(0, 0, el.width, el.height)
      c.setTransform(el.width / (bis - von), 0, 0, s * q, (-von * el.width) / (bis - von), -oben * s * q)
      male(c, feld, t)
      if (!frei?.length) return
      c.globalCompositeOperation = 'destination-out'
      c.globalAlpha = 1
      for (const f of frei) { c.beginPath(); f.forEach(([x, y]) => c.lineTo(x, y)); c.fill() }
      c.globalCompositeOperation = 'source-over'
    }
    zeichne(RUHIG)
    if (still) {
      const stelle = (e: Event) => zeichne((e as CustomEvent<number>).detail)
      window.addEventListener('wellen-zeit', stelle)
      return () => window.removeEventListener('wellen-zeit', stelle)
    }
    const ruhe = matchMedia('(prefers-reduced-motion: reduce)')
    let sichtbar = false
    const pruefe = () => {
      if (sichtbar && !ruhe.matches) maler.add(zeichne)
      else { maler.delete(zeichne); if (ruhe.matches) zeichne(RUHIG) }
      if (maler.size && !laeuft) laeuft = requestAnimationFrame(schritt)
    }
    const io = new IntersectionObserver((e) => { sichtbar = e[e.length - 1].isIntersecting; pruefe() })
    io.observe(el)
    ruhe.addEventListener('change', pruefe)
    return () => { io.disconnect(); ruhe.removeEventListener('change', pruefe); maler.delete(zeichne) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v, von, bis, unten, s, dichte, lage.width, lage.height, still])
  return <canvas ref={ref} style={lage} aria-hidden="true" />
}
