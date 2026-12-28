// Ganz hinten: der Kanlaon und, von Guimaras aus, Iloilo City am anderen Ufer. Den Kanlaon gibt es nur auf Negros und klein auf
// Guimaras, wo man nach Negros schaut; auf ganz Panay nicht (Entscheidung von Nikolas, 2026-12-25). Die Bergketten stehen in ferne.tsx.
import { forwardRef, memo, useImperativeHandle, useRef, type ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { Fl, z, zufall } from '../bauten/teile'
import { DUNST, dunst, HORIZONT } from './ferne'
import { glatt } from './raster'

type Blick = 'west' | 'sued' | 'ost'
export interface Ausblick {
  /** Iloilo City jenseits der Meerenge */
  stadt?: boolean
  /** g = Größe (1 = ganz nah), x = Platz des Gipfels ab Bildmitte (Handy, Desktop) */
  kanlaon?: { g: number; x: [number, number]; blick: Blick }
}
const K = (g: number, handy: number, desktop: number, blick: Blick = 'west'): Ausblick => ({ kanlaon: { g, x: [handy, desktop], blick } })
/** Was von wo zu sehen ist; Größe, Platz und Blickrichtung wechseln. Schulen übernehmen den Ausblick des Halts davor. Von Cadiz und
 *  Sagay aus steht der Mandalagan genau davor, Sipalay liegt hinter Hügeln, in Kabankalan verdeckt ihn die Schlucht */
const AUSBLICK: Record<string, Ausblick> = {
  Jordan: { stadt: true }, Buenavista: { stadt: true }, 'San Lorenzo': K(0.42, 134, 244), Sibunag: K(0.46, 146, 232), 'Nueva Valencia': {},
  Bacolod: K(0.74, -122, 246), Talisay: K(0.7, 134, -318), Silay: K(0.64, 152, 252), Victorias: K(0.62, -136, 274, 'ost'), Cadiz: {}, Sagay: {},
  Escalante: K(0.66, -140, 258, 'ost'), 'San Carlos': K(0.86, 136, 268, 'ost'), Bago: K(0.8, 118, -300), 'La Carlota': K(1, 112, 236), Himamaylan: K(0.74, -138, 262, 'sued'), Kabankalan: {}, Sipalay: {},
}
export const ausblicke = (orte: string[]): Ausblick[] => {
  const l = orte.map((o) => AUSBLICK[o])
  return l.map((a, i) => a ?? l.slice(0, i).findLast(Boolean) ?? {})
}
const BASIS = HORIZONT + 34
/** Gipfel des Kanlaon je Halt (Platz ab Bildmitte, Höhe), damit dort keine Wolke steht */
export const gipfel = (orte: string[], handy: boolean): ([number, number] | null)[] => ausblicke(orte).map(({ kanlaon: k }) => (k ? [k.x[handy ? 0 : 1], BASIS - GH * k.g] : null))
const FERN = mische(P.blau.licht, P.petrol.licht, 0.34)

/* ---------------- Bergkörper ---------------- */

/** Rand eines Berges von oben nach unten: x nach außen, Höhe 0–1 */
type Rand = [number, number][]
const bei = (r: Rand, h: number) => {
  if (h >= r[0][1]) return r[0][0]
  const i = r.findIndex((p) => p[1] <= h)
  if (i < 1) return r[r.length - 1][0]
  const [[x0, h0], [x1, h1]] = [r[i - 1], r[i]]
  return x0 + ((x1 - x0) * (h0 - h)) / (h0 - h1 || 1)
}
/** Rippen fächern vom Gipfel auf, dazwischen Schluchten: links im Schatten, rechts in der Sonne. `g` = Höhe in Einheiten */
function koerper(l: Rand, r: Rand, g: number, saat: number, n: number, stark = 1) {
  const q = (i: number) => zufall(i * 2.7 + saat)
  /** u −1 linke Kante … 1 rechte Kante, h Höhe */
  const p = (u: number, h: number) => { const [a, b] = [bei(l, h), bei(r, h)]; return `${z((a + ((b - a) * (u + 1)) / 2) * g)} ${z(-h * g)}` }
  const strahl = (k: number) => -0.93 + (1.86 * (k + 0.5 + (q(k) - 0.5) * 0.55)) / n
  const facette = (k: number, v: number, breit: number, von: number, bis: number) => {
    const hs = Array.from({ length: 9 }, (_, i) => von - ((von - bis) * i) / 8)
    const grat = (i: number) => strahl(k) + (q(k * 9 + i) - 0.5) * 0.035 * stark * Math.min(1, i)
    return 'M' + hs.map((h, i) => p(grat(i), h)).join('L') + 'L' + [...hs].reverse().slice(0, -1).map((h, j) => { const i = 8 - j; return p(grat(i) + v * breit * Math.sin(Math.PI * Math.min(0.96, 0.1 + (i / 8) * 0.88)) * (0.75 + q(k * 5 + i) * 0.5), h) }).join('L') + 'z'
  }
  const reihe = (v: number, wahl: (u: number) => boolean, breit: number) => Array.from({ length: n }, (_, k) => k).filter((k) => wahl(strahl(k))).map((k) => facette(k, v, breit * (0.7 + q(k + 70) * 0.6), (k % 3 === 1 ? 0.6 : 0.95) - Math.abs(strahl(k)) * 0.1 - q(k + 30) * 0.22, 0.04 + q(k + 50) * 0.36)).join('')
  const flanke = (a: number, b: number, h0: number, h1: number) => { const hs = Array.from({ length: 14 }, (_, i) => h0 - ((h0 - h1) * i) / 13); return 'M' + hs.map((h) => p(b, h)).join('L') + 'L' + [...hs].reverse().map((h, i) => p(a + (q(i + 90) - 0.5) * 0.09, h)).join('L') + 'z' }
  return { q, p, reihe, flanke }
}

/* ---------------- Iloilo City von Guimaras aus ---------------- */

/** Iloilo City von Guimaras aus: blasse Silhouette am anderen Ufer. x ab Bildmitte, Fuß hinter den Inselhügeln. `licht` = Fenster bei Nacht */
const FerneStadt = memo(function FerneStadt({ licht }: { licht?: boolean }) {
  const q = (i: number) => zufall(i * 5.3 + 2.7)
  const haeuser = (n: number, k: number, grund: number, hoch: number) => Array.from({ length: n }, (_, i) => {
    const x = -330 + (660 * (i + 0.5 + (q(i + k) - 0.5) * 0.5)) / n
    // zwei dichte Viertel, nach außen flacher
    const mitte = Math.max(Math.exp(-(((x + 128) / 62) ** 2)), 0.85 * Math.exp(-(((x - 150) / 74) ** 2)))
    return { x, b: (660 / n) * (0.62 + q(i * 3 + k) * 0.5), h: grund + hoch * mitte * (0.45 + q(i * 7 + k) * 0.75) + q(i + k * 3) * 5, i }
  })
  const [hinten, vorn] = [haeuser(36, 40, 46, 46), haeuser(28, 90, 38, 32)]
  const w = mische(P.creme.schatten, FERN, 0.42)
  const [f0, f1] = [dunst(ton(w, -0.02), 0.36), dunst(ton(w, -0.07), 0.2)]
  const kasten = (l: typeof hinten, a: number, e: number) => l.map((g) => `M${z(g.x + g.b * a)} 6V${z(-g.h)}H${z(g.x + g.b * e)}V6z`).join('')
  const fenster = (l: typeof hinten, dicht: number) => l.flatMap((g) => Array.from({ length: Math.floor((g.h - 8) / 5) * 3 }, (_, k) => (q(g.i * 11 + k * 1.7) > dicht ? '' : `M${z(g.x + g.b * (0.16 + (k % 3) * 0.26))} ${z(-g.h + 3 + Math.floor(k / 3) * 5)}h${z(g.b * 0.15)}v1.8h${z(-g.b * 0.15)}z`))).join('')
  return (
    <g>
      {licht ? <><Fl d={fenster(hinten, 0.42)} f="#f6cf7a" o={0.75} /><Fl d={fenster(vorn, 0.5)} f="#ffe09a" /></> : <>
        <Fl d={kasten(hinten, 0, 1)} f={f0} /><Fl d={kasten(hinten, 0, 0.32)} f={dunst(ton(w, -0.08), 0.34)} />
        {/* Kirchtürme, Wassertank, Sendemast */}
        <Fl d="M-46 6V-60h9V6zM-47 -60l5.500 -12l5.500 12zM60 6V-58h8V6zM59 -58l5 -10l5 10zM74 6V-58h8V6zM73 -58l5 -10l5 10zM68 6V-48h6V6z" f={f1} /><Fl d="M214 6V-84h1.600V6zM209 -68h11.600v1.200h-11.600zM211 -76h7.600v1h-7.600z" f={f1} />
        <Fl d={kasten(vorn, 0, 1)} f={f1} /><Fl d={kasten(vorn, 0.68, 1)} f={dunst(ton(w, 0.02), 0.2)} /><Fl d={fenster(vorn, 0.7)} f={dunst(ton(w, -0.16), 0.2)} o={0.6} />
      </>}
    </g>
  )
})
/** Flache Wolke, die am Hang hängt */
const schwade = (x: number, y: number, b: number, i: number, dick: number) => {
  const n = 7
  const oben = Array.from({ length: n + 1 }, (_, k) => { const u = k / n; return `${k ? 'L' : 'M'}${z(x + u * b)} ${z(y - Math.sin(Math.PI * u) ** 0.7 * dick * (0.55 + zufall(i * 3 + k * 1.3) * 0.7))}` }).join('')
  return `${oben.replace(/L([-\d.]+) ([-\d.]+)/g, (_, a, c) => `T${a} ${c}`).replace(/^M([-\d.]+) ([-\d.]+)T/, (_, a, c) => `M${a} ${c}Q${z(Number(a) + b * 0.04)} ${z(Number(c) - dick * 0.5)} `)}Q${z(x + b * 0.5)} ${z(y + dick * 0.34)} ${z(x)} ${z(y)}z`
}

/* ---------------- Kanlaon ---------------- */

const GH = 236 // gezeichnete Höhe
const HOEHEN = [1, 0.955, 0.9, 0.84, 0.77, 0.69, 0.6, 0.51, 0.42, 0.335, 0.255, 0.185, 0.125, 0.075, 0.035, 0]
/** Flanke wie beim Fuji: oben steil, nach unten immer flacher und sehr lang. l = Länge, p = Schwung, buckel = [Höhe, Breite] der alten
 *  Caldera, die als flache Schulter neben dem Gipfel liegt */
const flankeVon = (l: number, p: number, buckel?: [number, number]): Rand => HOEHEN.map((h) => [0.055 + l * (1 - h ** (1 / p)) + (buckel ? buckel[1] * glatt((buckel[0] + 0.05 - h) / 0.09) * (0.35 + 0.65 * h) : 0), h])
const links = (r: Rand): Rand => r.map(([x, h]) => [-x, h])
const UMRISS: Record<Blick, { l: Rand; r: Rand }> = {
  west: { l: links(flankeVon(3.9, 2.35, [0.84, 0.12])), r: flankeVon(3.7, 2.45) },
  ost: { l: links(flankeVon(3.5, 2.4)), r: flankeVon(4.1, 2.35, [0.8, 0.15]) },
  sued: { l: links(flankeVon(3.6, 2.6, [0.9, 0.07])), r: flankeVon(3.8, 2.3) },
}
const SAAT: Record<Blick, number> = { west: 1, ost: 5, sued: 9 }
const umrissVon = (blick: Blick) => {
  const rauh = (e: Rand, i0: number) => e.map(([x, h], i): [number, number] => [(x + (i && h ? (zufall((i + i0) * 2.7 + SAAT[blick]) - 0.5) * 0.014 : 0)) * GH, -h * GH])
  /** weiche Kurve durch die Punkte, damit der Hang schwingt statt zu knicken */
  const weich = (p: [number, number][]) => p.slice(1).map((q, i) => { const n = p[i + 2]; return n ? `Q${z(q[0])} ${z(q[1])} ${z((q[0] + n[0]) / 2)} ${z((q[1] + n[1]) / 2)}` : `L${z(q[0])} ${z(q[1])}` }).join('')
  const [a, b] = [rauh(UMRISS[blick].l, 0).reverse(), rauh(UMRISS[blick].r, 40)]
  return `M${z(a[0][0])} ${z(a[0][1])}${weich(a)}L${z(-0.012 * GH)} ${z(-0.965 * GH)}L${z(0.026 * GH)} ${z(-0.96 * GH)}L${z(b[0][0])} ${z(b[0][1])}${weich(b)}z`
}
export const Kanlaon = memo(function Kanlaon({ blick }: { blick: Blick }) {
  const { l, r } = UMRISS[blick]
  const { q, p, reihe, flanke } = koerper(l, r, GH, SAAT[blick], 13)
  // unten bewaldet und grün, nach oben kühler; ganz oben kahl und aschgrau
  const wald = mische(P.gruen.grund, P.petrol.licht, 0.42)
  const f = (hell: number, d = 0.36) => dunst(ton(wald, hell, 0.95), d)
  const asche = mische(mische(N.betonS, P.terra.licht, 0.32), P.blau.licht, 0.3)
  const kahl = (saat: number, tief: number, u0 = -1, u1 = 1) => { const n = 20; const hs = Array.from({ length: n + 1 }, (_, i) => tief + q(i + saat) * 0.07 - (i % 2) * (0.05 + q(i * 3 + saat) * 0.08)); const um = (i: number) => u0 + ((u1 - u0) * i) / n; return 'M' + hs.map((h, i) => p(um(i), h)).join('L') + 'L' + [0.9, 0.95, 1].map((h) => p(u1, h)).join('L') + 'L' + [1, 0.95, 0.9].map((h) => p(u0, h)).join('L') + 'z' }
  const weg = umrissVon(blick)
  const licht = flanke(0.14, 1, 0.985, 0)
  return (
    <g>
      <path d={weg} fill={f(0)} />
      <Fl d={licht} f={f(0.065)} />
      <Fl d={flanke(-1, -0.45, 1, 0)} f={f(-0.05)} />
      <Fl d={kahl(200, 0.79)} f={dunst(asche, 0.3)} /><Fl d={kahl(260, 0.81, 0.14, 1)} f={dunst(ton(asche, 0.09), 0.3)} />
      <Fl d={reihe(-1, () => true, 0.085)} f={f(-0.09)} o={0.8} />
      <Fl d={reihe(1, (u) => u > -0.35, 0.062)} f={f(0.125)} o={0.85} />
      <g className="neu-glut"><path d={weg} fill="#5d4c86" opacity="0.45" /><Fl d={licht} f="#ff9f63" o={0.5} /><Fl d={reihe(1, (u) => u > -0.35, 0.062)} f="#ffc58c" /></g>
      {/* Krater: eingesunkener Rand, dunkle Innenwand */}
      <path d={`M${z(l[0][0] * GH)} ${z(-GH)}L${z(-0.012 * GH)} ${z(-0.965 * GH)}L${z(0.026 * GH)} ${z(-0.96 * GH)}L${z(r[0][0] * GH)} ${z(-GH)}L${z(0.04 * GH)} ${z(-0.944 * GH)}L${z(0.004 * GH)} ${z(-0.932 * GH)}L${z(-0.03 * GH)} ${z(-0.95 * GH)}z`} fill={dunst(ton(asche, -0.2), 0.22)} />
      {/* Dunst am Fuß: folgt dem Umriss, sonst steht seine Seitenkante als Linie vor dem Himmel */}
      <path d={weg} fill="url(#neu-fern-fuss)" />
    </g>
  )
})
/** Wolkenschwaden an den Hängen */
const Schwaden = () => <><Fl d={schwade(-0.86 * GH, -0.4 * GH, 92, 3, 8) + schwade(0.5 * GH, -0.46 * GH, 74, 8, 7)} f="var(--wolke-2)" o={0.8} /><Fl d={schwade(-0.78 * GH, -0.407 * GH, 56, 5, 6) + schwade(0.55 * GH, -0.467 * GH, 44, 11, 5)} f="var(--wolke-3)" o={0.9} /></>
/** Dampffahne: steigt aus dem Krater und zieht mit dem Wind nach rechts. Zwei fertige Bilder, die nur verschoben werden (strasse.css) */
const Dampf = ({ teil }: { teil: 0 | 1 }) => <g transform={`translate(${z(0.006 * GH)} ${z(-0.955 * GH)})`}>{teil ? <path d="M-1 1q-2 -8 3 -13q1 -7 9 -9q5 -6 14 -5q-9 3 -11 8q-8 2 -9 9q-4 4 -3 10z" fill="var(--wolke-2)" opacity="0.8" /> : <path d="M-3 1q-5 -9 1 -15q-2 -9 8 -12q5 -8 15 -7q9 -6 21 -3q13 -4 27 1q-14 1 -24 5q-12 -1 -19 5q-10 0 -13 7q-7 2 -8 9q-4 4 -3 10z" fill="var(--wolke-3)" opacity="0.85" />}</g>

/* ---------------- Ebene ---------------- */

/** Stelle eines Dings der Szene: `da` = wie deutlich es zu sehen ist (undefined: immer ganz) */
export interface Lage { el: HTMLElement | SVGElement; transform: string; da?: number }
export interface FernsichtGriff { lage: (u: number, seite: number) => Lage[] }
interface Props { orte: string[]; breite: number; abstand: number; s: number; oben: number; handy: boolean }
/** `lage(u, …)`: u = Kamera in Halten. Benachbarte Ausblicke gleiten ineinander oder blenden im Dunst über */
export const Fernsicht = memo(forwardRef<FernsichtGriff, Props>(function Fernsicht({ orte, breite, s, oben, handy }, ref) {
  const l = ausblicke(orte)
  const stadt = l.some((q) => q.stadt)
  const blicke = [...new Set(l.flatMap((q) => (q.kanlaon ? [q.kanlaon.blick] : [])))]
  const el = useRef(new Map<string, HTMLElement>())
  const merke = (n: string) => (e: HTMLElement | null) => { if (e) el.current.set(n, e); else el.current.delete(n) }
  const mitte = breite / 2
  const basis = (BASIS - oben) * s
  useImperativeHandle(ref, () => ({
    lage: (u, seite) => {
      const stellen: Lage[] = []
      const i = Math.max(0, Math.min(l.length - 1, Math.floor(u)))
      const [a, b, t] = [l[i] ?? {}, l[Math.min(l.length - 1, i + 1)] ?? {}, glatt((u - i - 0.15) / 0.7)]
      const setze = (n: string, x: number, g: number, da: number) => {
        const e = el.current.get(n)
        if (!e) return
        stellen.push({ el: e, da, transform: `translate3d(${(x * s + seite).toFixed(2)}px, ${basis.toFixed(2)}px, 0) scale(${g.toFixed(4)})` })
      }
      setze('stadt', mitte - (u - l.findIndex((q) => q.stadt)) * 60, 1, (a.stadt ? 1 - t : 0) + (b.stadt ? t : 0))
      const [ka, kb] = [a.kanlaon, b.kanlaon]
      for (const w of blicke) {
        const da = (ka?.blick === w ? 1 - t : 0) + (kb?.blick === w ? t : 0)
        const [p, q] = [ka ?? kb, kb ?? ka]
        if (!p || !q) { setze(w, 0, 1, 0); continue }
        // Wechselt der freie Platz auf die andere Seite, verschwindet er kurz im Dunst, statt quer über den Himmel zu gleiten
        const [xa, xb] = [p, q].map((k) => k.x[handy ? 0 : 1])
        const weit = Math.abs(xa - xb) > 70
        const x = weit ? (t < 0.5 ? xa : xb) : xa + (xb - xa) * t
        const g = weit ? (t < 0.5 ? p.g : q.g) : p.g + (q.g - p.g) * t
        setze(w, mitte + x - (u - Math.max(0, Math.min(l.length - 1, u))) * 14, g, weit ? da * Math.abs(2 * t - 1) : da)
      }
      return stellen
    },
  }))
  const svg = (k: ReactNode, klasse = 'neu-bild') => <svg className={klasse} width={1} height={1} aria-hidden="true"><g transform={`scale(${s})`}>{k}</g></svg>
  if (!stadt && !blicke.length) return null
  return (
    <div className="neu-fernsicht">
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><defs><linearGradient id="neu-fern-fuss" x1="0" x2="0" y1="0" y2="1"><stop offset="0.42" stopColor={DUNST} stopOpacity="0" /><stop offset="0.86" stopColor={DUNST} stopOpacity="0.72" /></linearGradient></defs></svg>
      {stadt && <div ref={merke('stadt')}>{svg(<FerneStadt />)}<svg width={1} height={1} style={{ opacity: 'var(--lampen)' }} aria-hidden="true"><g transform={`scale(${s})`}><FerneStadt licht /></g></svg></div>}
      {blicke.map((w) => <div key={w} ref={merke(w)} data-fern="kanlaon">{svg(<Kanlaon blick={w} />)}{svg(<Schwaden />, '')}{svg(<Dampf teil={0} />, 'neu-dampf')}{svg(<Dampf teil={1} />, 'neu-dampf zwei')}</div>)}
    </div>
  )
}))
