// Wege und Höfe vor den Wahrzeichen (Regeln: STIL.md 20). Jeder Weg ist ein einziges Stück von der Tür bis an die Fahrbahn.
// Er wird als Feld beschrieben (innen groß, außen klein): Aus demselben Feld entstehen Rand, Übergang, Trittspur und die Lage der
// Büschel, deshalb gibt es nirgends eine Kante, die nicht zum Rest passt. Koordinaten: Mitte des Wahrzeichens, Hausfuß y = 0,
// Straße bei y ≈ 50 (je nach Ort). Gezeichnet wird derselbe Weg zweimal: unter dem Wahrzeichen und, unten abgeschnitten, auf dem
// Straßenrand (`Wegende`), der sonst darüberläge.
import type { ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { BETON, blatt, fleck, Fl, Li, reihe, STEIN, stufen, z, zufall } from '../bauten/teile'
import { kontur, rausch, rausch2 } from './kontur'
import { graeser, GRAS, LAUB, LAUB_WARM } from './natur'

export type Wegart = 'erde' | 'sand' | 'trampel' | 'beton' | 'platten' | 'altstein'
export interface Weg {
  art: Wegart
  /** Mitte vor Tür, Treppe oder Tor (mit Versatz `dx` der Station) */
  x: number
  /** Beginn: Fuß der Treppe */
  y?: number
  /** halbe Breite an der Tür und an der Straße */
  b?: number
  bu?: number
  /** Mitte an der Straße und Schwung unterwegs */
  fuss?: number
  schwung?: number
  /** festgetretene Fläche vor dem Gebäude: Mitte, halbe Breite, Höhe von–bis; der Weg führt von dort weiter */
  hof?: { x: number; b: number; von?: number; bis: number }[]
  /** Rand: weiß gekalkte Steine mit Blumen, Muscheln oder Feldsteine */
  rand?: 'blumensteine' | 'muscheln' | 'feldsteine'
  spur?: boolean
  /** liegt vor dem Wahrzeichen statt darunter (Damm zwischen Feldern) */
  vorn?: boolean
  pfuetze?: [t: number, seite: number]
  /** steht neben dem Weg (Beete, Bäume), Fußlinie zwischen 0 und 34 */
  neben?: ReactNode
  saat?: number
}

export const ERDWEG = stufen(ton(mische(P.ocker.schatten, P.holz.licht, 0.42), 0.02, 0.92))
export const SANDWEG = stufen(mische(P.ocker.licht, P.creme.grund, 0.36))
const PFAD = stufen(mische(P.ocker.licht, P.holz.licht, 0.46))
/** gleiche Farbe wie der Erdstreifen am Straßenrand (`ERDE` in strasse.tsx) */
const ERDSTREIFEN = mische(P.ocker.schatten, P.holz.licht, 0.5)
const ZEMENT = stufen(mische(BETON.licht, P.creme.schatten, 0.32))
const PLATTE = stufen(ton(mische(P.creme.schatten, N.betonS, 0.3), 0.045, 0.85))
const ALT = stufen(mische(STEIN.schatten, N.betonS, 0.55))
const MOOS = mische(GRAS.schatten, P.ocker.grund, 0.22)
const boden = (a: Wegart) => (a === 'sand' ? SANDWEG : a === 'trampel' ? PFAD : ERDWEG)

type Punkt = [number, number]
/** Vieleck mit leicht gerundeten, unregelmäßigen Ecken */
const stein = (p: Punkt[], r = 0.22) => {
  const n = p.length
  const t = (a: Punkt, b: Punkt, k: number) => `${z(a[0] + (b[0] - a[0]) * k)} ${z(a[1] + (b[1] - a[1]) * k)}`
  return `M${t(p[0], p[1], r)}` + reihe(n, (i) => { const [a, b, c] = [p[i], p[(i + 1) % n], p[(i + 2) % n]]; return `L${t(a, b, 1 - r)}Q${z(b[0])} ${z(b[1])} ${t(b, c, r)}` }).join('') + 'z'
}
const oval = (x: number, y: number, rx: number, ry: number) => `M${z(x - rx)} ${z(y)}a${z(rx)} ${z(ry)} 0 1 0 ${z(2 * rx)} 0a${z(rx)} ${z(ry)} 0 1 0 ${z(-2 * rx)} 0z`

function zeichne(w: Weg, ende: number): ReactNode {
  const saat = w.saat ?? Math.round(Math.abs(w.x) * 3 + ende)
  const [y0, b, bu] = [w.y ?? 0, w.b ?? 9, w.bu ?? 22]
  const fuss = w.fuss ?? w.x - 5
  const fest = w.art === 'beton' || w.art === 'platten' || w.art === 'altstein'
  const E = boden(w.art)
  const hoehe = ende - y0
  const t = (y: number) => Math.max(0, Math.min(1, (y - y0) / hoehe))
  const weich = (u: number) => u * u * (3 - 2 * u)
  // An der Straße läuft der Weg breit in den Erdstreifen aus, ohne Knick
  const halb = (u: number) => b + (bu - b) * Math.pow(u, 1.25) + 14 * Math.pow(Math.max(0, (u - 0.7) / 0.3), 2.4)
  const mitte = (u: number) => w.x + (fuss - w.x) * weich(u) + (w.schwung ?? 5) * Math.sin(u * Math.PI * 1.5)
  const rau = (x: number, y: number, m = 1) => (rausch2(x, y, 14, 5, saat % 17) - 0.5) * 9 * m + (rausch2(x, y, 4.6, 2.1, (saat % 11) + 3) - 0.5) * 5 * m
  /** Abstand zum Rand in Einheiten, innen positiv, ohne Unregelmäßigkeit */
  const abstand = (x: number, y: number) => {
    const u = t(y)
    let a = halb(u) - Math.abs(x - mitte(u))
    for (const h of w.hof ?? []) {
      const [v, e] = [h.von ?? -3, h.bis]
      const d = Math.hypot((x - h.x) / h.b, (y - (v + e) / 2) / ((e - v) / 2))
      const c = 24 * (1 - d)
      a = Math.max(a, c) + 3 * Math.max(0, 1 - Math.abs(a - c) / 6)
    }
    return a
  }
  const werte = new Map<number, number>()
  const feld = (x: number, y: number) => {
    const k = Math.round(x * 20) * 10000 + Math.round((y + 60) * 20)
    let v = werte.get(k)
    if (v === undefined) {
      // Unten endet die Erde krümelig auf der Fahrbahn, nicht an einer Linie; der grüne Saum hört schon vorher auf
      const rest = ende + 0.2 + (rausch(x, 8, saat % 5) - 0.5) * 1.7 - y
      v = Math.min(abstand(x, y) + rau(x, y, fest ? 0.9 : 0.55 + 0.45 * t(y)), rest * 3)
      werte.set(k, v)
    }
    return v
  }
  const [l, r] = [Math.min(w.x, fuss) - bu - 44, Math.max(w.x, fuss) + bu + 44]
  const [x0, x1] = [Math.min(l, ...(w.hof ?? []).map((h) => h.x - h.b - 26)), Math.max(r, ...(w.hof ?? []).map((h) => h.x + h.b + 26))]
  // Der ausgetretene Saum im Gras hört vor dem Erdstreifen der Straße auf
  const saumfeld = (x: number, y: number) => Math.min(feld(x, y), (ende - 6.5 - y) * 1.6 + (rausch(x, 5, 3) - 0.5) * 5)
  // Fuß: Der Weg geht breit in den Erdstreifen über, in dessen Farbe
  const fussfeld = (x: number, y: number) => { const u = Math.max(0, (y - ende + 13) / 13); return Math.min(halb(t(y)) + 26 * u * u - 2 - Math.abs(x - mitte(t(y))) + rau(x, y, 1.1), (y - ende + 11) * 3, (ende + 0.4 + (rausch(x, 8, saat % 5) - 0.5) * 1.6 - y) * 3) }
  const flaeche = (s: number) => kontur(s < 0 ? saumfeld : feld, s, x0, x1, y0 - (w.hof ? 3 : 0), ende + 3, x1 - x0 > 190 ? 3.6 : 2.4, 1.6)
  // Streupunkte über der ganzen Fläche, mit ihrem Feldwert
  const streu = (n: number, k: number) => reihe(n, (i) => { const y = y0 + 1 + Math.pow(zufall(saat + k + i * 1.73), 0.8) * (hoehe - 2); const x = x0 + zufall(saat * 1.3 + k + i * 2.91) * (x1 - x0); return { x, y, u: t(y), f: feld(x, y), r: zufall(saat + k * 3 + i * 5.3) } })
  const dichte = Math.round((x1 - x0) * 1.9)
  // Büschel sitzen auf dem Rand und hängen in den Weg
  const saum = streu(dichte * 3, 40).filter((q) => q.f > -4 && q.f < (fest ? 2.2 : 3.4) && q.y > y0 + 2 && q.y < ende - 2)
  const bueschel = (q: { x: number; y: number; u: number }, i: number, g = 1) => { const m = 2.4 + q.u * 3.4; return graeser(q.x - m * g, q.x + m * g, q.y + 1, (3.2 + q.u * 3.2) * g, i + saat, 1) }
  const spur = (s: number, br: number) => {
    const p = reihe(18, (i) => { const u = i / 17; return [mitte(u) + s * (halb(Math.min(u, 0.86)) * 0.5 + 1.5), y0 + 2 + u * (hoehe - 1.5), br * (0.45 + u * 0.75)] as const })
    return p.slice(1).map(([x, y, q], i) => (rausch(i * 3 + s, 2.4, saat % 9) < 0.3 ? '' : `M${z(p[i][0] - p[i][2])} ${z(p[i][1])}L${z(x - q)} ${z(y)}h${z(2 * q)}L${z(p[i][0] + p[i][2])} ${z(p[i][1])}z`)).join('')
  }

  /* Belag: Platten in Reihen, nach hinten schmaler und niedriger */
  const reihen: number[] = [0]
  for (let h = w.art === 'beton' ? 5.4 : 3; reihen[reihen.length - 1] < hoehe - h * 0.5; h *= w.art === 'beton' ? 1.3 : 1.13) reihen.push(reihen[reihen.length - 1] + h)
  reihen[reihen.length - 1] = hoehe + 1
  const ort = (s: number, y: number): Punkt => [mitte(t(y)) + s * halb(Math.min(t(y), 0.93)), y]
  const platten = w.art === 'platten' || w.art === 'altstein'
    ? reihen.slice(1).flatMap((yb, k) => {
        const ya = y0 + reihen[k]
        const alt = w.art === 'altstein'
        const n = alt ? 3 + (zufall(saat + k * 3) > 0.45 ? 1 : 0) : 2 + (k % 2)
        const schnitte = [-1, ...reihe(n - 1, (i) => -1 + (2 * (i + 1 + (zufall(saat + k * 7 + i) - 0.5) * 0.44)) / n), 1]
        return reihe(n, (i) => {
          const j = (q: number, m: number) => (zufall(saat + k * 13 + i * 5 + q) - 0.5) * m
          const d = alt ? 0.75 : 0.5
          const [a, c, e, f] = [ort(schnitte[i] + j(1, 0.06), ya), ort(schnitte[i + 1] + j(2, 0.06), ya), ort(schnitte[i + 1] + j(3, 0.06), y0 + yb), ort(schnitte[i] + j(4, 0.06), y0 + yb)]
          const m = alt ? 1.3 : 0.5
          const p: Punkt[] = [[a[0] + d, a[1] + 0.4 + j(5, m)], [c[0] - d, c[1] + 0.4 + j(6, m)], [e[0] - d, e[1] - 0.5 + j(7, m)], [f[0] + d, f[1] - 0.5 + j(8, m)]]
          return { p, w: zufall(saat + k * 5 + i * 11), rand: i === 0 || i === n - 1, k, y: (ya + y0 + yb) / 2, x: (a[0] + e[0]) / 2 }
        })
      }).filter((q) => w.art === 'platten' ? !(q.rand && q.w > 0.93) : q.w < (q.rand ? 0.6 : 0.88) )
    : []
  const S = w.art === 'platten' ? PLATTE : ALT
  const heben = (p: Punkt[], d: number): Punkt[] => p.map(([x, y]) => [x - d * 0.5, y + d])
  // Betonweg: gegossene Bahn, Kanten ausgebrochen, Fugen quer
  const betonFeld = (x: number, y: number) => {
    const u = t(y)
    const rand = halb(Math.min(u, 0.9)) - 1.2 - Math.abs(x - mitte(u)) + (rausch2(x, y, 6, 3, saat % 13) - 0.5) * 2
    const k = rausch2(x, y, 9, 4.4, (saat % 7) + 5)
    return rand - Math.max(0, k - 0.66) * 26 * Math.max(0, 1 - rand / 7)
  }
  const bahn = (d: number) => kontur((x, y) => betonFeld(x + d * 0.5, y - d), 0, x0, x1, y0, ende + 1, 1.7, 1.2)

  /* Randsteine: gekalkt mit Blumen, Muscheln oder Feldsteine; nach vorn größer, einzelne fehlen */
  const kanten = w.rand ? ([-1, 1] as const).flatMap((s) => { const l: { x: number; y: number; g: number; i: number; s: number }[] = []; for (let y = y0 + 3, i = 0; y < ende - 7; i++) { const u = t(y); l.push({ x: mitte(u) + s * (halb(Math.min(u, 0.8)) + 2.2 + (zufall(saat + i * 3 + s) - 0.5) * 3), y: y + (s > 0 ? 2.2 : 0), g: 0.62 + u * 0.72, i, s }); y += (w.rand === 'muscheln' ? 3 : 5.2) * (0.8 + u * 0.9) } return l }).filter((q) => zufall(saat + q.i * 7.7 + q.s * 3) > 0.14).sort((a, c) => a.y - c.y) : []

  return (
    <g>
      {/* Übergang: ausgetretenes Gras, dünne Erde, dann der Weg selbst */}
      <Fl d={flaeche(-6.2)} f={mische(GRAS.grund, E.grund, fest ? 0.2 : 0.27)} />
      <Fl d={flaeche(-2.6)} f={mische(GRAS.grund, E.grund, fest ? 0.42 : 0.56)} />
      <Fl d={streu(Math.round(dichte * 0.09), 71).filter((q) => q.f < -8 && q.f > -30 && q.y > y0 + 5 && q.y < ende - 6).map((q, i) => fleck(q.x, q.y, 5 + q.r * 9 + q.u * 5, 1.6 + q.u * 1.8, i + saat, 11)).join('')} f={mische(GRAS.grund, E.grund, 0.5)} />
      <Fl d={kontur(fussfeld, 0, fuss - bu - 50, fuss + bu + 50, ende - 14, ende + 3, 3, 1.4)} f={ERDSTREIFEN} />
      <Fl d={flaeche(0.6)} f={fest ? mische(E.grund, GRAS.schatten, 0.12) : E.grund} />
      {!fest && <>
        <Fl d={flaeche(w.hof ? 6 : 4.6)} f={mische(E.grund, E.licht, 0.55)} />
        <Fl d={kontur((x, y) => feld(x, y) * 0.55 + (rausch2(x, y, 26, 3.2, 5) - 0.5) * 12, w.hof ? 7.4 : 5.6, x0, x1, y0 + 1, ende - 1, 3, 1.6)} f={mische(E.licht, E.kante, 0.35)} />
        {/* Trittmulden: flach, unten mit hellem Rand, links und rechts im Wechsel */}
        {(() => { const m = reihe(13, (i) => { const u = Math.pow((i + 0.7) / 13.5, 1.1); return { x: mitte(u) + (i % 2 ? 1 : -1) * (halb(Math.min(u, 0.8)) * 0.2 + zufall(saat + i) * 2), y: y0 + u * hoehe, g: 0.7 + u * 1.1 } }).filter((_, i) => zufall(saat + i * 3) > 0.16); return <><Fl d={m.map((q) => oval(q.x, q.y + 0.35, 2 * q.g, 0.72 * q.g)).join('')} f={E.kante} /><Fl d={m.map((q) => oval(q.x - 0.2, q.y, 1.9 * q.g, 0.6 * q.g)).join('')} f={mische(E.grund, E.schatten, 0.6)} /></> })()}
      </>}
      {w.spur && <><Fl d={spur(-1, 1.9) + spur(1, 1.9)} f={mische(E.grund, E.schatten, 0.55)} /><Fl d={spur(-1.16, 0.5) + spur(0.86, 0.5)} f={E.licht} /></>}
      <Fl d={streu(dichte, 3).filter((q) => q.f > -3.4 && q.f < 5 && q.r < 0.8).map((q) => `M${z(q.x)} ${z(q.y)}h${z(0.9 + q.r * 1.6)}l-0.500 0.800h${z(-0.9 - q.r)}z`).join('')} f={E.schatten} />
      <Fl d={streu(dichte, 13).filter((q) => q.f > -5 && q.f < 2).map((q) => `M${z(q.x)} ${z(q.y)}h${z(1 + q.r * 1.8)}l-0.500 0.700h${z(-1 - q.r)}z`).join('')} f={E.licht} />

      <Fl d={reihe(16, (i) => { const x = fuss + (zufall(saat + i * 3.1) - 0.5) * bu * 3; return `M${z(x)} ${z(ende + 0.8 + zufall(saat + i * 7) * 3.4)}h${z(1 + zufall(i) * 2.2)}l-0.600 0.800h${z(-0.8 - zufall(i))}z` }).join('')} f={E.grund} />
      {w.art === 'beton' && (
        <>
          <Fl d={bahn(1.3)} f={mische(ZEMENT.tief, E.schatten, 0.4)} />
          <Fl d={bahn(0)} f={ZEMENT.grund} />
          {/* festgetretene, hellere Mitte und einzelne nachgedunkelte Felder */}
          <Fl d={kontur((x, y) => betonFeld(x, y) * 0.5 + (rausch2(x, y, 20, 4, 9) - 0.5) * 7, 4, x0, x1, y0, ende - 2, 2.6, 1.5)} f={mische(ZEMENT.licht, ZEMENT.grund, 0.3)} />
          <Fl d={reihen.slice(1, -1).filter((_, k) => k % 3 === 1).map((q, k) => { const [a, c] = [ort(-0.84, y0 + q + 0.8), ort(0.1 + k * 0.3, y0 + q + 0.8)]; const h = 3.4 + t(q) * 3; return stein([a, c, [c[0] + 1.6, c[1] + h], [a[0] - 1.4, a[1] + h]], 0.2) }).join('')} f={mische(ZEMENT.schatten, ZEMENT.grund, 0.55)} />
          {/* Fugen, Risse mit heller Kante */}
          <Li d={reihen.slice(1, -1).map((q, k) => { const [a, c] = [ort(-0.93, y0 + q), ort(0.93, y0 + q + 0.6)]; return `M${z(a[0])} ${z(a[1])}L${z((a[0] + c[0]) / 2)} ${z(a[1] + 0.2 + (k % 2) * 0.4)}L${z(c[0])} ${z(c[1])}` }).join('')} f={ZEMENT.tief} b={0.7} />
          {(() => { const risse = reihe(4, (i) => { const u = 0.16 + i * 0.22; let [x, y] = ort(i % 2 ? 0.86 : -0.86, y0 + u * hoehe); let d = `M${z(x)} ${z(y)}`; const v = i % 2 ? -1 : 1; for (let k = 0; k < 5 + i; k++) { x += v * (1.7 + zufall(saat + i * 9 + k) * 2.6); y += (zufall(saat + i * 5 + k * 3) - 0.36) * 2.6; d += `L${z(x)} ${z(y)}`; if (k === 2) d += `l${z(v * 1.6)} 1.900l${z(v * 2)} 0.500M${z(x)} ${z(y)}` } return d }).join(''); return <><g transform="translate(0.3 0.55)"><Li d={risse} f={ZEMENT.kante} b={0.5} /></g><Li d={risse} f={ZEMENT.tief} b={0.65} /></> })()}
          <Fl d={reihen.slice(1, -1).flatMap((q, k) => [-0.7, -0.1, 0.62].filter((_, i) => zufall(saat + k * 3 + i) > 0.45).map((s) => { const [x, y] = ort(s + (zufall(k + s) - 0.5) * 0.3, y0 + q); return graeser(x - 1.6, x + 1.6, y + 0.9, 2.6 + t(q) * 1.6, k + saat, 1.6) })).join('')} f={GRAS.schatten} />
        </>
      )}
      {platten.length > 0 && (
        <>
          <Fl d={platten.map((q) => stein(heben(q.p, 0.9))).join('')} f={mische(S.tief, E.schatten, 0.35)} />
          {[S.grund, mische(S.grund, S.licht, 0.6), mische(S.grund, S.schatten, 0.45)].map((f, c) => <Fl key={c} d={platten.filter((q) => Math.floor(q.w * 97) % 3 === c).map((q) => stein(q.p)).join('')} f={f} />)}
          {/* Licht auf Oberkante und rechter Kante */}
          <Li d={platten.map(({ p: [a, c, e] }) => `M${z(a[0] + 1)} ${z(a[1] + 0.35)}L${z(c[0] - 0.7)} ${z(c[1] + 0.35)}L${z(e[0] - 0.45)} ${z(e[1] - 0.8)}`).join('')} f={S.kante} b={0.55} />
          <Li d={platten.filter((q) => q.w > 0.3 && q.w < 0.52).map(({ p: [a, c, e, f] }) => `M${z(a[0] + (c[0] - a[0]) * 0.55)} ${z(a[1])}L${z((a[0] + e[0]) / 2)} ${z((a[1] + e[1]) / 2)}L${z(f[0] + (e[0] - f[0]) * 0.35)} ${z(f[1])}`).join('')} f={S.tief} b={0.5} />
          {w.art === 'altstein' && <><Fl d={platten.filter((q) => q.w > 0.2 && q.w < 0.66).map((q, i) => { const [x, y] = q.p[q.rand ? 3 : 2]; return fleck(x + (q.rand ? 2 : -2), y - 0.9, 5.4 + t(y) * 3, 2.1 + t(y), i, 9) }).join('')} f={MOOS} /><Fl d={platten.filter((q) => q.w > 0.34 && q.w < 0.6).map((q, i) => { const [x, y] = q.p[0]; return fleck(x + 2.4, y + 0.9, 3.4, 1.3, i + 4, 8) }).join('')} f={GRAS.licht} /></>}
          <Fl d={platten.filter((_, i) => i % (w.art === 'altstein' ? 2 : 4) === 0).map((q, i) => { const [x, y] = q.p[i % 2 ? 3 : 0]; return graeser(x - 1.8, x + 2, y + 1.1, (w.art === 'altstein' ? 3.6 : 2.4) + t(y) * 2, i + saat, 1.5) }).join('')} f={GRAS.schatten} />
          {w.art === 'altstein' && <Fl d={platten.filter((_, i) => i % 3 === 1).map((q, i) => { const [x, y] = q.p[2]; return graeser(x - 1.6, x + 1.6, y + 0.9, 3 + t(y) * 1.8, i + saat + 5, 1.4) }).join('')} f={GRAS.licht} />}
        </>
      )}
      {w.pfuetze && (() => { const u = w.pfuetze[0]; const [x, y] = [mitte(u) + w.pfuetze[1] * halb(u) * 0.4, y0 + u * hoehe]; const g = 0.8 + u * 0.6; return <><path d={fleck(x, y, 17 * g, 3.9 * g, saat, 13)} fill={E.schatten} /><path d={fleck(x + 0.3, y + 0.25, 14.6 * g, 2.8 * g, saat, 13)} fill={mische(N.glas, E.schatten, 0.3)} /><path d={`M${z(x - 4.6 * g)} ${z(y - 0.2)}q${z(3.6 * g)} -0.900 ${z(7 * g)} -0.200l-1 0.500q-3 -0.300 -6 -0.300z`} fill={N.weiss} opacity="0.75" /></> })()}

      {/* Steinchen und trockenes Laub */}
      {(() => { const s = streu(Math.round(dichte * 0.3), 23).filter((q) => q.f > -3 && q.r > 0.35); const d = (o: number, m: number) => s.map((q) => { const g = (0.55 + q.r * 0.7) * (0.7 + q.u * 0.6) * m; return stein([[q.x - g + o, q.y - o], [q.x - g * 0.3 + o, q.y - g * 0.9 - o], [q.x + g * 0.9, q.y - g * 0.6 - o], [q.x + g, q.y + g * 0.2 - o], [q.x, q.y + g * 0.45 - o]], 0.3) }).join(''); return <><Fl d={d(-0.25, 1.15)} f={E.tief} /><Fl d={d(0, 1)} f={mische(N.betonS, E.licht, 0.3)} /><Fl d={d(0.25, 0.55)} f={N.beton} /></> })()}
      {[P.ocker.schatten, P.terra.licht, LAUB_WARM.licht].map((f, c) => <Fl key={c} d={streu(Math.round(dichte * 0.1), 31 + c * 7).filter((q) => q.f > -2).map((q) => blatt(q.x, q.y, 60 + q.r * 240, 2.1 + q.u * 1.4, 0.75)).join('')} f={f} />)}

      {/* Gras wächst vom Rand herein: dunkel hinten, hell davor */}
      <Fl d={saum.filter((_, i) => i % 2 === 0).map((q, i) => bueschel(q, i, w.art === 'altstein' ? 1.25 : 1)).join('')} f={GRAS.schatten} />
      <Fl d={saum.filter((_, i) => i % 5 === 1).map((q, i) => bueschel({ ...q, y: q.y + 0.6 }, i + 30, 0.9)).join('')} f={GRAS.grund} />
      <Fl d={saum.filter((_, i) => i % 5 === 3).map((q, i) => bueschel({ ...q, y: q.y + 1 }, i + 60, 0.82)).join('')} f={GRAS.licht} />

      {w.rand === 'blumensteine' && kanten.map((q, i) => (
        <g key={i} transform={`translate(${z(q.x)} ${z(q.y)}) scale(${z(q.g)})`}>
          {i % 3 !== 1 && <><Fl d={graeser(-4 + q.s, 4 + q.s, -0.6, 6.4, i + saat, 0.9)} f={LAUB.schatten} /><Fl d={reihe(4, (k) => oval(-3 + k * 2.1 + q.s * 1.4, -5.2 - zufall(i * 3 + k) * 2.8, 1.15, 1.15)).join('')} f={[P.rot.licht, P.ocker.licht, N.weiss, P.terra.licht][(i + saat) % 4]} /></>}
          <Fl d="M-3.400 1.300q3 1 6.600 0l-0.600 -1.400h-6z" f={E.tief} /><Fl d="M-3 0.800q-0.700 -3.500 2.200 -4q3.400 -0.200 3.800 2.600q0.200 1.500 -0.500 1.600q-3 0.600 -5.500 -0.200z" f={N.weiss} /><Fl d="M-3 0.800q-0.700 -3.500 2.200 -4q-1.500 1.500 -0.900 4.100q-0.700 0 -1.300 -0.100z" f={P.creme.schatten} />
        </g>
      ))}
      {w.rand === 'feldsteine' && kanten.map((q, i) => { const s = i % 3 ? STEIN : ALT; return <g key={i} transform={`translate(${z(q.x)} ${z(q.y)}) scale(${z(q.g * (0.85 + zufall(i) * 0.4))} ${z(q.g)})`}><Fl d="M-4 1.200q4 1 7.600 0l-1 -1.600h-6z" f={E.tief} /><Fl d="M-3.400 0.700l-0.400 -2.400l1.800 -1.900l3 -0.300l2.200 1.800l0.300 2.500q-3.500 0.800 -6.900 0.300z" f={s.grund} /><Fl d="M-3.400 0.700l-0.400 -2.400l1.800 -1.900l0.600 1.600l-0.500 2.700z" f={s.schatten} /><Fl d="M-2 -3.600l3 -0.300l2.200 1.800l-3.200 0.300z" f={s.kante} /></g> })}
      {w.rand === 'muscheln' && kanten.map((q, i) => { const c = [N.weiss, P.creme.licht, ton(P.rot.licht, 0.14, 0.45), N.weiss, STEIN.licht][i % 5]; return <g key={i} transform={`translate(${z(q.x)} ${z(q.y)}) rotate(${z((zufall(i + saat) - 0.5) * 40)}) scale(${z(q.g * 0.9)})`}><Fl d="M-3 1h6l-0.800 0.900h-5.400z" f={E.tief} />{i % 5 === 4 ? <Fl d="M-2.600 1l-0.200 -1.800l1.500 -1.200l2.400 0.100l1.500 1.600l-0.300 1.300z" f={c} /> : <><Fl d="M-0.900 1l-2 -2.200q0.200 -2.600 3 -2.700q2.700 0.100 2.900 2.700l-2 2.200z" f={c} /><Li d="M0 0.700v-4M-0.500 0.700l-1.500 -2.900M0.500 0.700l1.500 -2.900" f={ton(c, -0.13)} b={0.42} /></>}</g> })}
    </g>
  )
}

const BILDER = new WeakMap<Weg, Map<number, ReactNode>>()
const wegBild = (w: Weg, ende: number) => {
  const m = BILDER.get(w) ?? new Map<number, ReactNode>()
  BILDER.set(w, m)
  if (!m.has(ende)) m.set(ende, zeichne(w, ende))
  return m.get(ende)
}
/** Fahrbahnkante in den Koordinaten des Weges */
export const wegEnde = (prov: number) => Math.round((49.8 + prov * 4.4) * 10) / 10
export const WegHinten = ({ w, prov }: { w: Weg; prov: number }) => <>{wegBild(w, wegEnde(prov))}</>
/** derselbe Weg, nur das Stück auf dem Straßenrand */
export const Wegende = ({ w, prov, id }: { w: Weg; prov: number; id: string }) => (
  <g>
    <clipPath id={id}><rect x="-400" y="35.5" width="800" height="32" /></clipPath>
    <g clipPath={`url(#${id})`}>{wegBild(w, wegEnde(prov))}</g>
  </g>
)

/** Gemüsebeet neben dem Weg: Erdrücken mit Pflanzreihe, Einfassung aus Bambus */
export function Beet({ x, y, b, g = 1, art, saat }: { x: number; y: number; b: number; g?: number; art: 'salat' | 'bohnen' | 'mais' | 'kohl'; saat: number }) {
  const n = Math.round(b / ({ salat: 5.4, bohnen: 7, mais: 6, kohl: 7 }[art] * g))
  const p = reihe(n, (i) => ({ x: -b / 2 + ((i + 0.5) * b) / n, r: zufall(saat + i * 3) }))
  return (
    <g transform={`translate(${x} ${y})`}>
      <Fl d={graeser(-b / 2 - 5, b / 2 + 5, 1.6, 4.6 * g, saat, 0.8)} f={GRAS.schatten} />
      <Fl d={`M${z(-b / 2 - 2)} 1q${z(b * 0.2)} 1.600 ${z(b * 0.5)} 1.200t${z(b * 0.5 + 4)} -1l-3 ${z(-5 * g)}q${z(-b * 0.3)} -1.600 ${z(-b * 0.5)} -0.800t${z(-b * 0.5 + 2)} 0.800z`} f={ERDWEG.schatten} />
      <Fl d={`M${z(-b / 2 + 1)} ${z(-3.2 * g)}q${z(b * 0.25)} -1.900 ${z(b * 0.5)} -1.100t${z(b * 0.5 - 1)} 0.600q${z(-b * 0.3)} 1.900 ${z(-b * 0.5)} 1.300t${z(-b * 0.5 + 1)} -0.800z`} f={ERDWEG.licht} />
      <Fl d={reihe(Math.round(b / 5), (i) => `M${z(-b / 2 + i * 5 + zufall(i + saat) * 3)} ${z(-0.6 - zufall(i * 3) * 1.6)}h2.200l-0.600 0.900h-1.600z`).join('')} f={ERDWEG.tief} />
      {art === 'salat' && <><Fl d={p.map((q) => [205, 235, 262, 290, 320, 338].map((w) => blatt(q.x, -2.6 * g, w + 90, 4.2 * g, 1.7 * g)).join('')).join('')} f={LAUB_WARM.grund} /><Fl d={p.map((q) => [240, 272, 304].map((w) => blatt(q.x + 0.3, -2.9 * g, w + 90, 3 * g, 1.1 * g)).join('')).join('')} f={LAUB_WARM.kante} /></>}
      {art === 'kohl' && <><Fl d={p.map((q) => oval(q.x, -4 * g, 3.3 * g, 2.5 * g)).join('')} f={LAUB.schatten} /><Fl d={p.map((q) => oval(q.x + 0.3, -4.6 * g, 2.3 * g, 1.8 * g)).join('')} f={GRAS.licht} /><Fl d={p.map((q) => oval(q.x + 0.8, -5.2 * g, 1.1 * g, 0.8 * g)).join('')} f={GRAS.kante} /></>}
      {art === 'mais' && <><Li d={p.map((q) => `M${z(q.x)} ${z(-2.6 * g)}q${z((q.r - 0.5) * 2)} ${z(-6 * g)} ${z((q.r - 0.5) * 3)} ${z(-(11 + q.r * 3) * g)}`).join('')} f={LAUB.grund} b={1.2} /><Fl d={p.map((q) => [214, 244, 298, 330, 262].map((w, i) => blatt(q.x, -(4 + i * 1.7) * g, w + 90, 7.4 * g, 1.3 * g)).join('')).join('')} f={LAUB_WARM.schatten} /><Fl d={p.map((q) => [232, 312].map((w, i) => blatt(q.x, -(6 + i * 2) * g, w + 90, 6 * g, 0.8 * g)).join('')).join('')} f={LAUB_WARM.licht} /></>}
      {art === 'bohnen' && <><Li d={p.map((q) => `M${z(q.x - 2.4 * g)} ${z(-2 * g)}L${z(q.x + 0.6)} ${z(-15 * g)}M${z(q.x + 2.6 * g)} ${z(-2 * g)}L${z(q.x - 0.4)} ${z(-15 * g)}`).join('') + `M${z(-b / 2 + 2)} ${z(-13.4 * g)}H${z(b / 2 - 2)}`} f={P.ocker.grund} b={0.8} /><Fl d={p.flatMap((q) => reihe(8, (i) => blatt(q.x + (zufall(saat + i + q.x) - 0.5) * 5.4 * g, -(3 + i * 1.5) * g, zufall(i * 3 + q.x) * 360, 3.4 * g, 1.3 * g))).join('')} f={LAUB.grund} /><Fl d={p.flatMap((q) => reihe(3, (i) => blatt(q.x + (zufall(saat + i * 7 + q.x) - 0.4) * 4 * g, -(5 + i * 3) * g, zufall(i * 5 + q.x) * 360, 2.8 * g, 1.1 * g))).join('')} f={LAUB.licht} /><Fl d={p.map((q) => `M${z(q.x + 1.4)} ${z(-7 * g)}q1.200 2 0.400 4.400h-0.900q0.500 -2.200 -0.400 -4.200z`).join('')} f={P.rot.licht} /></>}
      <Fl d={graeser(-b / 2 - 3, b / 2 + 3, 2.6, 3 * g, saat + 7, 0.35)} f={GRAS.licht} />
    </g>
  )
}
