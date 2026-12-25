// Weite, flache Landschaft hinter der Straße (STIL.md, Abschnitt 34): offenes Meer, Teiche, Salzbeete, Mangrovenwasser.
// Gegen den Eindruck eines aufgestellten Bildes: Die Fläche liegt als Folge waagerechter Streifen in den vorhandenen Ebenen,
// hinten langsam, vorn schnell. Der Horizont ist eine einzige Gerade und steht still. Zu den Nachbarhalten hin sinkt die Weite ab:
// Das ferne Ufer rückt näher, Hügel und Berge wachsen dahinter wieder auf ihre Größe. Ein Halt bekommt das über das Feld `flach`.
import { forwardRef, memo, useImperativeHandle, useRef, type ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { Fl, re, reihe, stufen, z, zufall, type Stufen } from '../bauten/teile'
import { MEER } from './boote'
import { DUNST } from './ferne'
import { STERN_X } from './himmel'
import { rausch } from './kontur'
import { graeser, GRAS } from './natur'
import { glatt, raster, zug } from './raster'

type Lampe = [x: number, y: number, r: number]
export type Flachart = 'teich' | 'meer' | 'salz' | 'mangrove'
export interface Flach {
  art: Flachart
  /** 0 = Land bis hinten, 1 = offenes Wasser bis zum Horizont */
  fern: number
  /** so weit reicht die Fläche links und rechts der Mitte; ohne Angabe über das ganze Bild */
  l?: number
  r?: number
  /** Inseln und Boote am Horizont; y = 0 ist der Horizont, x ab Bildmitte */
  inseln?: ReactNode
  /** Boote und Kleines im mittleren Wasser, y ab Horizont */
  mitte?: ReactNode
  /** Lampen bei Nacht zu Inseln, mittlerem Wasser und hinterem Teil: [x, y, Größe des Scheins] */
  lampen?: { inseln?: Lampe[]; mitte?: Lampe[]; hinten?: Lampe[] }
  /** Dämme, Beete: hinterer Teil der Fläche; y ab Horizont */
  hinten?: ReactNode
  /** vor den Bäumen der zweiten Reihe, fährt fast so schnell wie die Straße; y wie dort */
  nah?: ReactNode
  /** steht auf dem Uferstreifen neben dem Wahrzeichen; y = 0 ist die Gehwegkante, x ab Haltmitte */
  ufer?: [x: number, bild: ReactNode][]
}
export interface Flachzone { a: number; b: number; l: number; r: number; halte: { i: number; flach: Flach }[] }

/** Hier beginnt das Wasser, wenn das Land bis hinten reicht; hier liegt der offene Horizont */
const [FUSS, OFFEN] = [-84, -136]
export const SANDHELL = stufen(mische(P.creme.grund, P.ocker.licht, 0.3))
const SALZIG = stufen(mische(MEER.licht, P.creme.licht, 0.42))
const WATT = stufen(mische(MEER.grund, P.gruen.grund, 0.3))

export function flachzonen(halte: ({ flach?: Flach } | undefined)[], breite: number, abstand: number): Flachzone[] {
  const l: Flachzone[] = []
  const halb = breite / 2
  halte.forEach((h, i) => {
    if (!h?.flach) return
    const g = l.at(-1)
    const rechts = h.flach.r ?? Math.min(halb + 70, abstand - 290)
    if (g && g.b === i - 1) { g.b = i; g.r = rechts; g.halte.push({ i, flach: h.flach }) } else l.push({ a: i, b: i, l: h.flach.l ?? Math.min(halb + 40, abstand - 330), r: rechts, halte: [{ i, flach: h.flach }] })
  })
  return l
}
const kante = (q: Flachzone, abstand: number, f = 1): [number, number] => [q.a * abstand * f - q.l, q.b * abstand * f + q.r]
export const grenzen = kante
/** 1 = gewöhnliches Land, 0 = mitten in der Fläche */
export const landBei = (zonen: Flachzone[], abstand: number, f: number, weich = 60) => (x: number) => {
  let n = 1
  for (const q of zonen) { const [a, b] = kante(q, abstand, f); n = Math.min(n, Math.max(1 - glatt((x - a + weich) / (2 * weich)), glatt((x - b + weich) / (2 * weich)))) }
  return n
}
/** Wie weit offen es zwischen zwei Halten ist */
export const fernUm = (halte: { flach?: Flach }[], u: number) => {
  const i = Math.floor(u)
  const [a, b] = [halte[i]?.flach?.fern ?? 0, halte[Math.min(halte.length - 1, i + 1)]?.flach?.fern ?? 0]
  return a + (b - a) * glatt(u - i)
}
/** Höhe des fernen Ufers und Größe des Landes dahinter */
export const landLage = (fern: number): [y: number, k: number] => [FUSS + (OFFEN - FUSS) * fern, 1 - fern]
export const LANDFUSS = FUSS

/* ---------------- Uferstreifen neben der Straße ---------------- */

/** Anteil Sand 0–1: zwischen Teich und Meer kommt er allmählich, hinter dem Meer geht er wieder in Wiese über */
export const sandBei = (zonen: Flachzone[], abstand: number) => (x: number) => {
  let n = 0
  for (const q of zonen) for (const { i, flach } of q.halte) {
    if (flach.art !== 'meer') continue
    const [m, davor] = [i * abstand, q.halte.some((h) => h.i === i - 1)]
    const [a, b] = [davor ? m - q.r * 0.9 : m - q.l, m + q.r]
    n = Math.max(n, Math.min(glatt((x - a + 190) / 190), glatt((b + 60 - x) / 130)))
  }
  return n
}
/** Sanddecke 0–1: läuft nicht als glatter Keil aus, sondern in Zungen */
const deckeVon = (sand: (x: number) => number) => (x: number) => { const s = sand(x); return s < 0.02 ? 0 : Math.max(0, Math.min(1, s * 1.45 + (rausch(x, 26, 3) - 0.5) * 1.5 * Math.min(1, s * 3) * Math.max(0, 1 - s * 1.1))) }
const HOCH: Record<Flachart, number> = { teich: 7, meer: 13, salz: 6, mangrove: 7 }

/** Schmaler Streifen zwischen Straße und Wasser. y in Weltkoordinaten, `g` = Gehwegkante */
export function Uferstreifen({ von, bis, zonen, abstand, g }: { von: number; bis: number; zonen: Flachzone[]; abstand: number; g: number }) {
  const land = landBei(zonen, abstand, 1)
  const sand = sandBei(zonen, abstand)
  const art = (x: number) => { const l = zonen.flatMap((q) => q.halte); return l.reduce((m, h) => (Math.abs(h.i * abstand - x) < Math.abs(m.i * abstand - x) ? h : m), l[0]).flach.art }
  const grundhoehe = HOCH[art((von + bis) / 2)]
  // Nur dort, wo wirklich Fläche liegt; daneben übernimmt die Wiese der Häuserzeile
  const h = (x: number) => { const n = land(x); const s = sand(x); const flach = grundhoehe === HOCH.meer || s > 0 ? HOCH.teich + (HOCH.meer - HOCH.teich) * s : grundhoehe; return flach + (30 - flach) * n + (rausch(x, 34, 5) - 0.5) * (2.4 + n * 2) + (rausch(x, 9, 8) - 0.5) * 1.2 }
  const decke = deckeVon(sand)
  const teile: [number, number][] = zonen.map((q) => kante(q, abstand)).map(([a, b]): [number, number] => [Math.max(von, a - 70), Math.min(bis, b + 70)]).filter(([a, b]) => b > a)
  return (
    <g>
      {teile.map(([a, b]) => {
        const flaeche = (o: (x: number) => number, u: (x: number) => number) => zug(a, b, (x) => g - o(x), 5, 'M') + zug(b, a, (x) => g - u(x), 5) + 'z'
        const nass = raster(a, b, 23, 4, 0.7, 30)
        return (
          <g key={a}>
            {/* Wasser direkt am Ufer dunkler, dann Schaum oder feuchte Kante */}
            <Fl d={flaeche((x) => h(x) + 2.6 * (1 - land(x)), (x) => h(x) - 1)} f={MEER.licht} o={0.55} />
            <Fl d={flaeche((x) => h(x) + 1.1 * Math.min(1, sand(x) * 2) * (1 - land(x)), (x) => h(x) - 1)} f={N.weiss} />
            <Fl d={flaeche(h, () => -3)} f={GRAS.schatten} />
            <Fl d={flaeche((x) => h(x) - 1.4, () => -3)} f={GRAS.grund} />
            <Fl d={flaeche((x) => (sand(x) > 0.02 ? h(x) * decke(x) : -3), () => -3)} f={SANDHELL.schatten} />
            <Fl d={flaeche((x) => (sand(x) > 0.02 ? (h(x) - 2.4) * decke(x) : -3), () => -3)} f={SANDHELL.licht} />
            <Fl d={nass.filter((q) => sand(q.x) > 0.6).map((q) => `M${z(q.x)} ${z(g - 1 - q.r * 7)}q${z(6 + q.r * 5)} -1.500 ${z(14 + q.r * 9)} 0q${z(-7 - q.r * 4)} 1.300 ${z(-14 - q.r * 9)} 0z`).join('')} f={SANDHELL.grund} />
            <Fl d={raster(a, b, 9, 12, 0.85, 14).filter((q) => decke(q.x) > 0.08 && decke(q.x) < 0.97).map((q) => graeser(q.x, q.x + 9, g - h(q.x) * decke(q.x) + 2.5, 5.6, q.i + 2, 1)).join('')} f={GRAS.grund} />
            <Fl d={raster(a, b, 11, 6, 0.8, 14).filter((q) => sand(q.x) < 0.7).map((q) => graeser(q.x, q.x + 8, g - h(q.x) * (0.25 + q.r * 0.7), 4.6, q.i, 0.6)).join('')} f={GRAS.schatten} />
            <Fl d={raster(a, b, 13, 9, 0.7, 14).filter((q) => sand(q.x) < 0.6).map((q) => graeser(q.x, q.x + 9, g - h(q.x) * q.r * 0.6, 4.2, q.i + 5, 0.6)).join('')} f={GRAS.licht} />
          </g>
        )
      })}
    </g>
  )
}
/** Sand auf beiden Straßenrändern; einzelne Zungen wehen auf die Fahrbahn */
export function Sandrand({ von, bis, zonen, abstand, oben, unten }: { von: number; bis: number; zonen: Flachzone[]; abstand: number; /** Kanten der Fahrbahn */ oben: number; unten: number }) {
  const sand = sandBei(zonen, abstand)
  if (![0, 0.25, 0.5, 0.75, 1].some((t) => sand(von + (bis - von) * t) > 0.02)) return null
  const s = deckeVon(sand)
  const n1 = (x: number) => (rausch(x, 41, 3) - 0.35) * 6 + (rausch(x, 11, 6) - 0.5) * 1.6
  const n2 = (x: number) => (rausch(x, 47, 13) - 0.4) * 6 + (rausch(x, 12, 9) - 0.5) * 1.6
  const zungen = raster(von, bis, 58, 21, 0.72, 60).filter((q) => sand(q.x + 20) > 0.55)
  return (
    <g>
      <Fl d={zug(von, bis, () => oben - 18, 200, 'M') + zug(bis, von, (x) => oben - 18 + (17 + n1(x)) * s(x), 5) + 'z'} f={SANDHELL.grund} />
      <Fl d={zug(von, bis, () => oben - 18, 200, 'M') + zug(bis, von, (x) => oben - 18 + (15.4 + n1(x) * 0.8) * s(x), 5) + 'z'} f={SANDHELL.licht} />
      <Fl d={zug(von, bis, () => unten + 20, 200, 'M') + zug(bis, von, (x) => unten + 20 - (20 + n2(x)) * s(x), 5) + 'z'} f={SANDHELL.grund} />
      <Fl d={zug(von, bis, () => unten + 20, 200, 'M') + zug(bis, von, (x) => unten + 20 - (18.6 + n2(x) * 0.8) * s(x), 5) + 'z'} f={SANDHELL.licht} />
      {/* Gras wächst über den Rand der Sandzungen */}
      <Fl d={raster(von, bis, 8, 12, 0.9, 14).filter((q) => s(q.x) > 0.06 && s(q.x) < 0.96).map((q) => graeser(q.x, q.x + 8, oben - 15 + 17 * s(q.x), 5, q.i + 2, 1)).join('')} f={GRAS.schatten} /><Fl d={raster(von, bis, 11, 17, 0.8, 14).filter((q) => s(q.x) > 0.06 && s(q.x) < 0.96).map((q) => graeser(q.x, q.x + 8, oben - 14 + 15 * s(q.x), 4.4, q.i + 4, 1)).join('')} f={GRAS.licht} />
      <Fl d={zungen.map((q) => { const w = 34 + q.r * 44; const y = q.i % 2 ? oben + 1 + q.r * 5 : unten - 3 - q.r * 5; return `M${z(q.x)} ${z(y)}q${z(w * 0.3)} -2.600 ${z(w * 0.62)} -1q${z(w * 0.24)} 0.400 ${z(w * 0.38)} 1.400q${z(-w * 0.4)} 2.600 ${z(-w * 0.7)} 1.500q${z(-w * 0.2)} -0.300 ${z(-w * 0.3)} -1.900z` }).join('')} f={SANDHELL.licht} o={0.82} />
      <Fl d={raster(von, bis, 7, 31, 0.7).filter((q) => sand(q.x) > 0.5).map((q) => re(q.x, oben + 1 + zufall(q.i * 2.3) * (unten - oben - 2), 1.6 + q.r * 2.4, 0.7)).join('')} f={SANDHELL.licht} o={0.6} />
    </g>
  )
}

/* ---------------- Wellen zwischen Ufer und Ferne (Ebene der zweiten Häuserreihe) ---------------- */

export function Nahwasser({ von, bis, zonen, abstand, f }: { von: number; bis: number; zonen: Flachzone[]; abstand: number; f: number }) {
  return (
    <g>
      {zonen.map((q) => {
        const [a, b] = kante(q, abstand, f)
        const drin = (x: number) => x > a + 20 && x < b - 40
        const meer = (x: number) => q.halte.some((h) => h.flach.art === 'meer' && x > h.i * abstand * f - q.r * 0.8)
        return (
          <g key={q.a}>
            <Fl d={raster(von, bis, 31, 5, 0.85, 60).filter((w) => drin(w.x) && meer(w.x)).map((w) => { const [y, l] = [-88 - w.r * 15, 30 - w.r * 14]; return `M${z(w.x)} ${z(y)}q${z(l * 0.3)} -1.700 ${z(l * 0.6)} -0.600q${z(l * 0.2)} 0.300 ${z(l * 0.4)} 0.500q${z(-l * 0.4)} 1.300 ${z(-l * 0.66)} 0.900q${z(-l * 0.2)} -0.200 ${z(-l * 0.34)} -0.800z` }).join('')} f={MEER.kante} />
            <Fl d={raster(von, bis, 43, 9, 0.8, 60).filter((w) => drin(w.x) && meer(w.x)).map((w) => { const [y, l] = [-87 - w.r * 12, 24 - w.r * 10]; return `M${z(w.x)} ${z(y)}q${z(l * 0.4)} -1.500 ${z(l)} 0q${z(-l * 0.5)} -0.300 ${z(-l)} 0z` }).join('')} f={N.weiss} />
            {q.halte.map(({ i, flach }) => flach.nah && i * abstand * f > von - 700 && i * abstand * f < bis + 700 && <g key={i} transform={`translate(${z(i * abstand * f)} 0)`}>{flach.nah}</g>)}
          </g>
        )
      })}
    </g>
  )
}

/* ---------------- Ferne: Wasserfläche, Inseln, Boote ---------------- */

export interface WeiteGriff { zeige: (u: number, seite: number, senkung: number) => void }
const TIEFE = 56
/** Wasser von oben (Horizont) nach unten in ruhigen Streifen, hinten blass und dünn */
function Flaeche({ b, s }: { b: number; s: Stufen }) {
  const toene = [mische(s.licht, DUNST, 0.5), mische(s.licht, DUNST, 0.24), mische(s.licht, s.grund, 0.35), mische(s.licht, s.grund, 0.62), mische(s.licht, s.grund, 0.82)]
  const y = [0, 2.6, 7, 14.5, 26]
  return (
    <g>
      {toene.map((f, i) => <Fl key={i} d={`M-40 ${y[i]}` + (i ? zug(-40, b + 40, (x) => y[i] + (rausch(x, 90 + i * 30, i) - 0.5) * i * 0.7, 14, 'L') : `H${b + 40}`) + `V${TIEFE}H-40z`} f={f} />)}
      <Fl d={reihe(Math.round(b / 5), (i) => { const t = zufall(i * 1.9); const yy = 1.6 + t * t * 34; const l = 3 + yy * 0.62; return `M${z(zufall(i * 3.3) * b)} ${z(yy)}h${z(l)}l${z(-l * 0.2)} ${z(0.25 + yy * 0.022)}h${z(-l * 0.7)}z` }).join('')} f={mische(s.kante, N.weiss, 0.35)} o={0.7} />
    </g>
  )
}
/** Lampen auf Booten und Dämmen mit Lichtstreifen darunter; liegt über dem abgedunkelten Bild */
const Lampen = ({ l }: { l: Lampe[] }) => <g>{[1, 0.62, 0.34].map((k, i) => <Fl key={k} d={l.map(([x, y, r]) => `M${z(x - r * k)} ${z(y)}a${z(r * k)} ${z(r * k)} 0 1 0 ${z(2 * r * k)} 0a${z(r * k)} ${z(r * k)} 0 1 0 ${z(-2 * r * k)} 0z`).join('')} f="#ffc873" o={0.12 + i * 0.1} />)}<Fl d={l.map(([x, y, r]) => `M${z(x - r * 0.17)} ${z(y)}a${z(r * 0.17)} ${z(r * 0.17)} 0 1 0 ${z(r * 0.34)} 0a${z(r * 0.17)} ${z(r * 0.17)} 0 1 0 ${z(-r * 0.34)} 0z`).join('')} f="#ffe9b0" /><Fl d={l.map(([x, y, r]) => reihe(4, (i) => re(x - r * (0.24 - i * 0.03) + (i % 2 ? r * 0.08 : 0), y + r * (0.85 + i * 0.3), r * (0.48 - i * 0.06), r * 0.13)).join('')).join('')} f="#ffd98a" o={0.6} /></g>
/** Mondbahn: hinten schmal, vorn breit */
const Mondbahn = ({ x }: { x: number }) => <Fl d={reihe(40, (i) => { const t = i / 40; const y = 0.8 + t * t * 44; const w = 5 + t * 26; const v = (zufall(i * 2.7) - 0.5) * w * 1.1; const l = w * (0.4 + zufall(i) * 0.6); return `M${z(x + v - l / 2)} ${z(y)}q${z(l / 2)} -0.500 ${z(l)} 0q${z(-l / 2)} ${z(0.5 + t)} ${z(-l)} 0z` }).join('')} f="#f3ecc8" o={0.8} />

export const Fernflaeche = memo(forwardRef<WeiteGriff, { zonen: Flachzone[]; halte: { flach?: Flach }[]; breite: number; abstand: number; s: number; oben: number }>(function Weite({ zonen, halte, breite, abstand, s, oben }, ref) {
  const el = useRef(new Map<string, HTMLElement>())
  const merke = (n: string) => (e: HTMLElement | null) => { if (e) el.current.set(n, e); else el.current.delete(n) }
  useImperativeHandle(ref, () => ({
    zeige: (u, seite, senkung) => {
      const fern = fernUm(halte, u)
      const y = (landLage(fern)[0] - oben - senkung) * s
      const setze = (n: string, x: number, da: number) => {
        const e = el.current.get(n)
        if (!e) return
        e.style.opacity = da.toFixed(3)
        e.style.visibility = da < 0.004 ? 'hidden' : 'visible'
        if (da >= 0.004) e.style.transform = `translate3d(${(x * s + seite).toFixed(2)}px, ${y.toFixed(2)}px, 0)`
      }
      zonen.forEach((q, k) => {
        setze(`w${k}`, 0, u > q.a - 1 && u < q.b + 1 && fern > 0.002 ? 1 : 0)
        for (const { i } of q.halte) {
          // Inseln tauchen erst auf, wenn das Land dahinter fast weg ist; sonst schiene es durch sie hindurch
          const da = Math.abs(u - i) < 0.999 ? glatt((fern / Math.max(0.01, halte[i].flach?.fern ?? 1) - 0.74) / 0.24) : 0
          setze(`i${i}`, breite / 2 + (i - u) * abstand * 0.16, da)
          setze(`h${i}`, breite / 2 + (i - u) * abstand * 0.6, 1 - glatt((Math.abs(u - i) - 0.62) / 0.34))
          setze(`m${i}`, breite / 2 + (i - u) * abstand * 0.5, da)
        }
      })
    },
  }))
  const svg = (k: ReactNode) => <svg className="neu-bild" width={1} height={1} aria-hidden="true"><g transform={`scale(${s})`}>{k}</g></svg>
  const lichter = (l?: Lampe[]) => l && <svg width={1} height={1} style={{ opacity: 'var(--lampen)' }} aria-hidden="true"><g transform={`scale(${s})`}><Lampen l={l} /></g></svg>
  if (!zonen.length) return null
  return (
    <div className="neu-fernsicht">
      {zonen.map((q, k) => {
        const art = q.halte[0].flach.art
        return [
          <div key={`w${k}`} ref={merke(`w${k}`)}>{svg(<Flaeche b={breite} s={art === 'salz' ? SALZIG : art === 'mangrove' ? WATT : MEER} />)}<svg width={1} height={1} style={{ opacity: 'var(--lampen)' }} aria-hidden="true"><g transform={`scale(${s})`}><Mondbahn x={breite * STERN_X} /></g></svg></div>,
          ...q.halte.flatMap(({ i, flach }) => [
            flach.inseln && <div key={`i${i}`} ref={merke(`i${i}`)}>{svg(flach.inseln)}{lichter(flach.lampen?.inseln)}</div>,
            flach.hinten && <div key={`h${i}`} ref={merke(`h${i}`)}>{svg(flach.hinten)}{lichter(flach.lampen?.hinten)}</div>,
            flach.mitte && <div key={`m${i}`} ref={merke(`m${i}`)}>{svg(flach.mitte)}{lichter(flach.lampen?.mitte)}</div>,
          ]),
        ]
      })}
    </div>
  )
}))
