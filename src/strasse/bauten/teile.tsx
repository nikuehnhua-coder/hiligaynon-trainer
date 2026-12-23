// Gemeinsame Bauteile der neuen Gebäude (Regeln: STIL.md). Alles ohne Konturen und ohne `weich`.
// Muster werden als ein zusammengefasster Pfad gezeichnet, damit die Szene schnell bleibt.
// Licht von oben rechts: Ein Teil, das um t vorsteht, wirft Schatten um 0,9·t nach unten und 0,5·t nach links.
import type { ReactNode } from 'react'
import { helligkeit, licht, mische, N, P, schatten, tief, ton } from '../farben'

/* ---------------- Rechnen und Pfade ---------------- */

export function zufall(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}
export const z = (n: number) => Math.round(n * 100) / 100
export type Feld = [x: number, y: number, b: number, h: number]
/** Rechteck als Pfadstück */
export const re = (x: number, y: number, b: number, h: number) => `M${z(x)} ${z(y)}h${z(b)}v${z(h)}h${z(-b)}z`
export const res = (l: Feld[]) => l.map((a) => re(...a)).join('')
export const reihe = <T,>(n: number, f: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(i))

export const Fl = ({ d, f, o }: { d: string; f: string; o?: number }) => <path d={d} fill={f} opacity={o} />
export const Li = ({ d, f, b = 0.7, o, rund }: { d: string; f: string; b?: number; o?: number; rund?: boolean }) => (
  <path d={d} fill="none" stroke={f} strokeWidth={b} opacity={o} strokeLinecap={rund ? 'round' : 'butt'} strokeLinejoin="round" />
)

/* ---------------- Tonstufen ---------------- */

export interface Stufen {
  kante: string
  licht: string
  grund: string
  schatten: string
  tief: string
  dunkel: string
}
/** Dunkler machen, aber nie bis Schwarz: unten bleibt immer etwas Farbe stehen */
const dunkler = (f: string, d: number, c: number) => ton(f, Math.max(0.27, helligkeit(f) - d) - helligkeit(f), c)
export const stufen = (f: string): Stufen => ({
  kante: ton(f, 0.13, 0.8),
  licht: licht(f),
  grund: f,
  schatten: schatten(f),
  tief: dunkler(f, 0.19, 1),
  dunkel: dunkler(f, 0.28, 0.95),
})

export const EISEN = stufen(ton(N.dunkel, 0.03, 0.8))
export const BLECH = stufen(ton(N.asphaltL, 0.06, 0.7))
export const BETON = stufen(ton(N.betonS, -0.03, 0.8))
export const STEIN = stufen(ton(P.creme.grund, -0.01, 0.75))
export const HOLZ = stufen(P.holz.grund)
export const BAMBUS = stufen(ton(P.ocker.licht, -0.02, 0.75))
/** dunkler Innenraum */
export const INNEN = ton(N.dunkel, -0.04, 0.8)
export const INNEN_L = ton(N.dunkel, 0.07, 0.9)
/** warm beleuchteter Innenraum */
export const INNEN_W = mische(N.dunkel, dunkler(P.holz.grund, 0.17, 1), 0.75)
export const LAMPE = ton(P.ocker.licht, 0.08, 1.1)
export const SCHEIN = ton(P.ocker.grund, -0.08, 1.15)

/* ---------------- Schatten und vorstehende Teile ---------------- */

/** Schlagschatten eines Rechtecks, das um t vorsteht. `links`/`unten` begrenzen ihn auf die Wand. */
export function wurf(x: number, y: number, b: number, h: number, t: number, links = -999, unten = 0, rechts = 999) {
  const dx = -0.5 * t
  const dy = 0.9 * t
  const p: [number, number][] = [
    [x, y],
    [x + dx, y + dy],
    [x + dx, y + h + dy],
    [x + b + dx, y + h + dy],
    [x + b, y + h],
  ]
  return 'M' + p.map(([a, c]) => `${z(Math.min(rechts, Math.max(links, a)))} ${z(Math.min(unten, c))}`).join('L') + 'z'
}
export const Wurf = ({ d, auf, o = 0.5 }: { d: string; auf: string; o?: number }) => (
  <path d={d} fill={ton(auf, -0.32, 1.05)} opacity={o} />
)

/** Vorstehender Balken: Schlagschatten, Fläche, Licht oben und rechts, dunkle Unterkante. */
export function Balken({ x, y, b, h, t, s, auf, links, unten, rechts }: { x: number; y: number; b: number; h: number; t: number; s: Stufen; auf: string; links?: number; unten?: number; rechts?: number }) {
  const k = Math.min(1, h * 0.32)
  return (
    <>
      <Wurf d={wurf(x, y, b, h, t, links, unten, rechts)} auf={auf} />
      <Fl d={re(x, y, b, h)} f={s.grund} />
      <Fl d={re(x, y + h - k, b, k)} f={s.tief} />
      <Fl d={re(x, y, 0.8, h - k)} f={s.schatten} />
      <Fl d={re(x, y, b, k) + re(x + b - 0.8, y, 0.8, h - k)} f={s.kante} />
    </>
  )
}

/** Dunkler Fuß an der Wand und Schatten auf dem Boden: das Haus steht. */
export const Fuss = ({ x, b, auf }: { x: number; b: number; auf: string }) => (
  <>
    <path d={`M${x} 0l-7 3.4h${b - 1}l6 -3.4z`} fill="#4d4632" opacity="0.26" />
    <Fl d={re(x, -1.1, b, 1.1)} f={ton(auf, -0.28, 1)} o={0.6} />
  </>
)

/* ---------------- Wandstrukturen ---------------- */

/** Steingruppen (Ziegel oder Hohlblock) in den angegebenen Feldern; liefert Pfade für zwei Töne. */
export function steine(felder: Feld[], saat: number, bs = 4.6, hs = 1.9, dichte = 0.6, fuge = 0.35): [string, string] {
  let hell = ''
  let dunkel = ''
  felder.forEach(([fx, fy, fb, fh], n) => {
    const zeilen = Math.floor(fh / hs)
    for (let r = 0; r < zeilen; r++) {
      const y = fy + r * hs
      for (let x = fx - (Math.round(y / hs) % 2 ? bs / 2 : 0), i = 0; x < fx + fb; x += bs, i++) {
        const w = zufall(saat + n * 71 + r * 13.7 + i * 3.1)
        // zur Mitte des Feldes hin dünner, damit Gruppen ausfransen
        const rand = Math.min(1, Math.abs((r + 0.5) / zeilen - 0.5) * 1.1)
        if (w > dichte * (1 - rand * 0.6)) continue
        const a = Math.max(fx, x)
        const e = Math.min(fx + fb, x + bs - fuge)
        if (e - a < 0.9) continue
        const t = re(a, y, e - a, hs - fuge)
        if (zufall(w * 991 + n) > 0.5) hell += t
        else dunkel += t
      }
    }
  })
  return [hell, dunkel]
}
export function Steine({ felder, saat, s, bs, hs, dichte, fuge }: { felder: Feld[]; saat: number; s: Stufen; bs?: number; hs?: number; dichte?: number; fuge?: number }) {
  const [a, b] = steine(felder, saat, bs, hs, dichte, fuge)
  return (
    <>
      <Fl d={a} f={ton(s.grund, 0.045, 0.95)} />
      <Fl d={b} f={ton(s.grund, -0.055, 1.05)} />
    </>
  )
}

/** Waagrechte oder senkrechte Bretter: Fugen, einzelne Bretter in anderem Ton. */
export function Bretter({ x, y, b, h, d = 3, s, saat, stehend }: { x: number; y: number; b: number; h: number; d?: number; s: Stufen; saat: number; stehend?: boolean }) {
  const n = Math.round((stehend ? b : h) / d)
  const w = (stehend ? b : h) / n
  const feld = (i: number): Feld => (stehend ? [x + i * w, y, w, h] : [x, y + i * w, b, w])
  const teil = (von: number, bis: number) =>
    res(reihe(n, (i) => i).filter((i) => zufall(saat + i * 7.7) >= von && zufall(saat + i * 7.7) < bis).map(feld))
  const fugen = reihe(n - 1, (i) => (stehend ? re(x + (i + 1) * w - 0.2, y, 0.4, h) : re(x, y + (i + 1) * w - 0.2, b, 0.4))).join('')
  return (
    <>
      <Fl d={re(x, y, b, h)} f={s.grund} />
      <Fl d={teil(0, 0.2)} f={ton(s.grund, 0.035)} />
      <Fl d={teil(0.8, 1)} f={ton(s.grund, -0.035)} />
      <Fl d={fugen} f={s.schatten} />
    </>
  )
}

/** Wellblech: Fläche als Pfad, Rippen als Paare aus Hell und Dunkel, gewellte Traufe. */
export function rippen(x0: number, x1: number, y0: number, y1: number, schritt: number, breite: number, schraeg = 0, mitte = 0) {
  let d = ''
  for (let x = x0; x < x1; x += schritt) {
    const v = (x - mitte) * schraeg
    d += `M${z(x)} ${z(y1)}h${z(breite)}L${z(x + breite - v)} ${z(y0)}h${z(-breite)}z`
  }
  return d
}

/* ---------------- Bögen ---------------- */

/** Öffnung mit Segmentbogen (s = Stich); s = b/2 ergibt einen Rundbogen. y = Oberkante des Bogens. */
export function bogenfeld(x: number, y: number, b: number, h: number, s: number) {
  const r = (b * b) / 8 / s + s / 2
  return `M${z(x)} ${z(y + h)}V${z(y + s)}A${z(r)} ${z(r)} 0 0 1 ${z(x + b)} ${z(y + s)}V${z(y + h)}z`
}
/** Die beiden Zwickel über einem Bogen (deckt die Ecken eines rechteckigen Fensters ab). */
export function zwickel(x: number, y: number, b: number, s: number) {
  const r = (b * b) / 8 / s + s / 2
  return `M${z(x)} ${z(y)}h${z(b)}v${z(s)}A${z(r)} ${z(r)} 0 0 0 ${z(x)} ${z(y + s)}z`
}

/* ---------------- Fenster ---------------- */

/** Laibung einer Öffnung: links trifft die Sonne, rechts und oben liegt Schatten. */
export function Laibung({ x, y, b, h, t = 1.6, s }: { x: number; y: number; b: number; h: number; t?: number; s: Stufen }) {
  return (
    <>
      <Fl d={re(x, y, b, h)} f={s.tief} />
      <Fl d={`M${x} ${y}l${t} ${t}V${y + h}h${-t}z`} f={s.licht} />
      <Fl d={`M${x} ${y}h${b}l${-t} ${t}h${-(b - 2 * t)}z`} f={s.dunkel} />
    </>
  )
}
/** Schatten der Laibung auf dem, was in der Öffnung sitzt. */
export const GlasSchatten = ({ x, y, b, h, t = 2 }: { x: number; y: number; b: number; h: number; t?: number }) => (
  <path d={`M${x} ${y}h${b}v${h}h${-t * 0.55}V${y + t}H${x}z`} fill={ton(N.dunkel, -0.05)} opacity="0.42" />
)
/** Schräge Spiegelung auf Glas */
export const Spiegel = ({ x, y, b, h, o = 0.4 }: { x: number; y: number; b: number; h: number; o?: number }) => (
  <Fl
    d={`M${z(x + b * 0.5)} ${y}h${z(b * 0.22)}L${z(x + b * 0.3)} ${z(y + h)}h${z(-b * 0.22)}zM${z(x + b * 0.82)} ${y}h${z(b * 0.08)}L${z(x + b * 0.48)} ${z(y + h)}h${z(-b * 0.08)}z`}
    f={N.weiss}
    o={o}
  />
)

const CAPIZ = ton(P.creme.grund, 0.005, 0.75)
/** Capiz-Fenster: Muschelscheiben im feinen Sprossenraster, einzelne wärmer oder dunkler, manche fehlen. */
export function Capiz({ x, y, b, h, nx, ny, s, saat, luecken = 0, matt }: { x: number; y: number; b: number; h: number; nx: number; ny: number; s: Stufen; saat: number; luecken?: number; matt?: boolean }) {
  const cb = b / nx
  const ch = h / ny
  const g = matt ? ton(CAPIZ, -0.2, 1.2) : CAPIZ
  const zellen = reihe(nx * ny, (i): [number, Feld] => [zufall(saat + i * 5.3), [x + (i % nx) * cb, y + Math.floor(i / nx) * ch, cb, ch]])
  const teil = (von: number, bis: number) => res(zellen.filter(([w]) => w >= von && w < bis).map(([, f]) => f))
  return (
    <>
      <Fl d={re(x, y, b, h)} f={g} />
      <Fl d={teil(0, 0.22)} f={ton(g, -0.05, 1.5)} />
      <Fl d={teil(0.22, 0.36)} f={ton(g, -0.1, 1.2)} />
      {luecken > 0 && <Fl d={teil(1 - luecken, 1)} f={INNEN} />}
      <Fl
        d={reihe(nx - 1, (i) => re(x + (i + 1) * cb - 0.16, y, 0.32, h)).join('') + reihe(ny - 1, (i) => re(x, y + (i + 1) * ch - 0.16, b, 0.32)).join('')}
        f={s.licht}
      />
    </>
  )
}

/** Glaslamellen (Jalousie): schräg gestellte Scheiben mit heller Oberkante. auf = 0 zu … 1 offen */
export function Lamellen({ x, y, b, h, n, auf = 0.3, f = N.glasS }: { x: number; y: number; b: number; h: number; n: number; auf?: number; f?: string }) {
  const d = h / n
  return (
    <>
      <Fl d={re(x, y, b, h)} f={INNEN_L} />
      <Fl d={reihe(n, (i) => re(x, y + i * d + d * auf * 0.7, b, d * (1 - auf * 0.7))).join('')} f={f} />
      <Fl d={reihe(n, (i) => re(x, y + i * d + d * auf * 0.7, b, d * 0.24)).join('')} f={ton(f, 0.1, 0.7)} />
      <Fl d={reihe(n, (i) => re(x, y + (i + 1) * d - d * 0.16, b, d * 0.16)).join('')} f={ton(f, -0.2)} />
    </>
  )
}

/** Vorhang: Stoffbahn mit Falten, unten gewellt */
export function Vorhang({ x, y, b, h, f }: { x: number; y: number; b: number; h: number; f: string }) {
  const n = Math.max(2, Math.round(b / 1.8))
  const w = b / n
  return (
    <>
      <path d={`M${x} ${y}h${b}V${z(y + h)}${reihe(n, () => `q${z(-w / 2)} 1 ${z(-w)} 0`).join('')}z`} fill={f} />
      <Fl d={reihe(n, (i) => re(x + i * w, y, w * 0.38, h)).join('')} f={schatten(f)} />
    </>
  )
}

/** Klimaanlage auf Konsole, mit Lüfter, Schlagschatten und Tropfspur */
export function Klima({ x, y, auf, spur = 8 }: { x: number; y: number; auf: string; spur?: number }) {
  const s = stufen(ton(N.beton, 0.05, 0.6))
  return (
    <>
      <Fl d={`M${x + 1.4} ${y + 6}h1.5l-0.3 ${spur}h-0.7z`} f={tief(auf)} o={0.45} />
      <Balken x={x} y={y} b={9} h={6} t={3.4} s={s} auf={auf} />
      <Fl d={re(x + 1, y + 1.4, 4.6, 3.4)} f={s.tief} />
      <Fl d={reihe(3, (i) => re(x + 1, y + 1.9 + i * 1.1, 4.6, 0.45)).join('')} f={s.licht} />
      <Fl d={re(x + 6.5, y + 1.5, 1.4, 0.8)} f={s.tief} />
      <Li d={`M${x + 0.6} ${y + 6.3}h7.8M${x + 1.4} ${y + 6.3}v2.2`} f={EISEN.grund} b={0.6} />
    </>
  )
}

/* ---------------- Geländer ---------------- */

/** Betonbaluster als ein Pfad; Schattenseite links als zweiter. */
export function Baluster({ x, y, b, h, s, schritt = 3 }: { x: number; y: number; b: number; h: number; s: Stufen; schritt?: number }) {
  const n = Math.floor(b / schritt)
  const w = b / n
  const k = h / 7
  const halb = (cx: number, v: 1 | -1) =>
    `M${z(cx)} ${y}h${z(v * 0.75)}v${z(0.7 * k)}h${z(v * -0.3)}C${z(cx + v * 0.4)} ${z(y + 2 * k)} ${z(cx + v * 1.25)} ${z(y + 2.8 * k)} ${z(cx + v * 1.1)} ${z(y + 4.4 * k)}C${z(cx + v)} ${z(y + 5.4 * k)} ${z(cx + v * 0.45)} ${z(y + 5.4 * k)} ${z(cx + v * 0.5)} ${z(y + 6 * k)}h${z(v * 0.35)}V${z(y + h)}H${z(cx)}z`
  const xs = reihe(n, (i) => x + (i + 0.5) * w)
  return (
    <>
      <Fl d={xs.map((c) => halb(c, 1) + halb(c, -1)).join('')} f={s.licht} />
      <Fl d={xs.map((c) => halb(c, -1)).join('')} f={s.schatten} />
    </>
  )
}

/* ---------------- Pflanzen ---------------- */

/** Ein Blatt vom Stielansatz (x, y) in Richtung w (Grad, 0 = oben), Länge l, Breite b */
export function blatt(x: number, y: number, w: number, l: number, b: number) {
  const a = (w * Math.PI) / 180
  const [sx, sy] = [Math.sin(a), -Math.cos(a)]
  const [px, py] = [-sy * b, sx * b]
  const [mx, my] = [x + sx * l * 0.45, y + sy * l * 0.45]
  return `M${z(x)} ${z(y)}Q${z(mx + px)} ${z(my + py)} ${z(x + sx * l)} ${z(y + sy * l)}Q${z(mx - px)} ${z(my - py)} ${z(x)} ${z(y)}z`
}
/** Wie `blatt`, aber 270 = nach oben, 180 = nach links, 0 = nach rechts */
export const blattAuf = (x: number, y: number, w: number, l: number, b: number) => blatt(x, y, w + 90, l, b)
export const GRUEN = stufen(ton(P.gruen.grund, -0.02, 0.95))

/** Topfpflanze: aufrecht, buschig oder hängend. y = Standfläche */
export function Topf({ x, y, g = 1, art = 'busch', f = P.terra.grund, bluete, saat = 1 }: { x: number; y: number; g?: number; art?: 'busch' | 'schwert' | 'haengend'; f?: string; bluete?: string; saat?: number }) {
  const s = stufen(f)
  const n = art === 'schwert' ? 6 : 9
  const blaetter = (von: number, bis: number, l: number) =>
    reihe(n, (i) => {
      const w = von + ((bis - von) * (i + zufall(saat + i))) / n
      return blatt(x + (i / n - 0.5) * 2 * g, y - 3.6 * g, w, g * l * (0.75 + 0.45 * zufall(saat * 3 + i)), g * (art === 'schwert' ? 0.7 : 1.25))
    })
  const l = art === 'haengend' ? blaetter(-150, 150, 5.4) : art === 'schwert' ? blaetter(-38, 38, 8.5) : blaetter(-82, 82, 5.2)
  return (
    <>
      <Fl d={l.filter((_, i) => i % 2 === 0).join('')} f={GRUEN.tief} />
      <Fl d={`M${z(x - 2 * g)} ${z(y - 3.6 * g)}h${z(4 * g)}l${z(-0.6 * g)} ${z(3.6 * g)}h${z(-2.8 * g)}z`} f={s.grund} />
      <Fl d={`M${z(x - 2 * g)} ${z(y - 3.6 * g)}h${z(1.4 * g)}l${z(-0.2 * g)} ${z(3.6 * g)}h${z(-0.6 * g)}z`} f={s.schatten} />
      <Fl d={re(x - 2.3 * g, y - 4 * g, 4.6 * g, 0.9 * g)} f={s.kante} />
      <Fl d={l.filter((_, i) => i % 2 === 1).join('')} f={GRUEN.grund} />
      <Fl d={l.filter((_, i) => i % 4 === 3).join('')} f={GRUEN.licht} />
      {bluete && (
        <path
          d={reihe(5, (i) => {
            const [a, c] = [x + (zufall(saat + i * 9) - 0.5) * 6.5 * g, y - (5.4 + zufall(saat + i * 4) * 3.4) * g]
            return `M${z(a - 0.8 * g)} ${z(c)}a${z(0.8 * g)} ${z(0.8 * g)} 0 1 0 ${z(1.6 * g)} 0a${z(0.8 * g)} ${z(0.8 * g)} 0 1 0 ${z(-1.6 * g)} 0z`
          }).join('')}
          fill={bluete}
        />
      )}
    </>
  )
}

/** Laub aus vielen kleinen Blättern in den Kreisen [x, y, r]: dunkel unten links, hell oben rechts, Blüten in Gruppen. */
export function Laub({ kreise, saat, bluete, dichte = 1, g = 1 }: { kreise: [number, number, number][]; saat: number; bluete?: string; dichte?: number; g?: number }) {
  let [t, m, h, bl, bh] = ['', '', '', '', '']
  kreise.forEach(([cx, cy, r], k) => {
    const n = Math.round(r * r * 1.5 * dichte + 6)
    for (let i = 0; i < n; i++) {
      const q = saat + k * 53 + i * 2.17
      const rad = r * (0.25 + 0.8 * Math.sqrt(zufall(q)))
      const w = zufall(q + 0.7) * 6.283
      const [x, y] = [cx + rad * Math.cos(w), cy + rad * Math.sin(w)]
      const hell = (Math.cos(w) - Math.sin(w)) * (rad / r) + (zufall(q + 1.3) - 0.5) * 1.1
      const b = blatt(x, y, zufall(q + 2.1) * 360, g * (2.4 + zufall(q + 3) * 1.6), g * 1.25)
      if (bluete && zufall(q + 4.4) < 0.42 && hell > -0.5) {
        if (hell > 0.4) bh += b
        else bl += b
      } else if (hell < -0.25) t += b
      else if (hell < 0.6) m += b
      else h += b
    }
  })
  return (
    <>
      <path d={kreise.map(([x, y, r]) => `M${z(x - r * 0.7)} ${y}a${z(r * 0.7)} ${z(r * 0.7)} 0 1 0 ${z(r * 1.4)} 0a${z(r * 0.7)} ${z(r * 0.7)} 0 1 0 ${z(-r * 1.4)} 0z`).join('')} fill={GRUEN.tief} />
      <Fl d={t} f={GRUEN.schatten} />
      <Fl d={m} f={GRUEN.grund} />
      <Fl d={h} f={GRUEN.licht} />
      {bluete && (
        <>
          <Fl d={bl} f={bluete} />
          <Fl d={bh} f={licht(bluete)} />
        </>
      )}
    </>
  )
}

/* ---------------- Schrift und Spuren ---------------- */

export const Text = ({ x, y, g, f, t, sperr = 0 }: { x: number; y: number; g: number; f: string; t: string; sperr?: number }) => (
  <text x={x} y={y} fontSize={g} textAnchor="middle" className="laden-schrift" fill={f} style={sperr ? { letterSpacing: `${sperr}em` } : undefined}>
    {t}
  </text>
)

/** Wasserfahnen unter Kanten [x, y, Breite, Länge]: mehrere dünne Läufe verschiedener Länge */
export const Fahnen = ({ l, auf, o = 0.32 }: { l: Feld[]; auf: string; o?: number }) => (
  <Fl
    d={l
      .map(([x, y, b, h], k) => {
        const n = Math.max(2, Math.round(b / 0.75))
        return reihe(n, (i) => {
          const w = b / n
          const lang = h * (0.35 + 0.65 * zufall(k * 17 + i * 5 + x))
          return `M${z(x + i * w)} ${z(y)}h${z(w * 0.8)}l${z(-w * 0.2)} ${z(lang)}h${z(-w * 0.35)}z`
        }).join('')
      })
      .join('')}
    f={tief(auf)}
    o={o}
  />
)

/** Unregelmäßiger Fleck (abgeplatzter Putz, Flicken) mit Zacken und Buchten um (x, y) */
export function fleck(x: number, y: number, b: number, h: number, saat: number, n = 15) {
  return (
    'M' +
    reihe(n, (i) => {
      const w = ((i + (zufall(saat + i * 1.7) - 0.5) * 0.6) / n) * 6.283
      const r = (i % 4 === 1 ? 0.78 : 0.92) + zufall(saat + i * 3.3) * 0.2
      return `${z(x + (Math.cos(w) * b * r) / 2)} ${z(y + (Math.sin(w) * h * r) / 2)}`
    }).join('L') +
    'z'
  )
}

/** Abgeplatzter Putz: dunkle Bruchkante oben rechts, darunter Mauersteine in einigen Reihen */
export function Abplatzung({ x, y, b, h, saat, s, bs = 3.4, hs = 1.7 }: { x: number; y: number; b: number; h: number; saat: number; s: Stufen; bs?: number; hs?: number }) {
  return (
    <>
      <Fl d={fleck(x + 0.4, y - 0.5, b, h, saat)} f={s.dunkel} o={0.75} />
      <Fl d={fleck(x, y, b, h, saat)} f={s.grund} />
      <Steine felder={[[x - b * 0.3, y - h * 0.28, b * 0.6, h * 0.56]]} saat={saat} s={s} bs={bs} hs={hs} dichte={0.95} />
    </>
  )
}

export const Gruppe = ({ x = 0, y = 0, children }: { x?: number; y?: number; children: ReactNode }) => <g transform={`translate(${x} ${y})`}>{children}</g>
