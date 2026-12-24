// Vorplätze der Wahrzeichen (Regeln: STIL.md 21): Jede Station hat eigenes Pflaster, eigene Möbel und eigene Laternen.
// Koordinaten wie bei den Wegen: Mitte der Station x = 0, Hausfuß y = 0, Gehwegkante y = 38. Fugen laufen nach hinten zusammen.
import type { ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { BETON, BLECH, EISEN, fleck, Fl, GRUEN, HOLZ, LAMPE, Li, re, reihe, STEIN, stufen, type Stufen, Topf, z, zufall } from '../bauten/teile'
import { kontur, rausch2 } from './kontur'
import { Baum, Busch, graeser, GRAS, LAUB, LAUB_KUEHL, LAUB_WARM, Mensch } from './natur'

const [OBEN, UNTEN] = [-2, 38.4]
const TIEFE = UNTEN - OBEN
export type Belagart = 'granit' | 'ziegel' | 'schach' | 'kopfstein' | 'wellen' | 'rauten' | 'beton' | 'kies' | 'sechseck' | 'rasen'
export interface Belag { art: Belagart; f?: Stufen; a?: Stufen }
export interface Platzbild {
  belag: Belag
  /** Streifen von der Tür zur Straße in anderem Pflaster: Mitte, halbe Breite */
  achse?: Belag & { x: number; b: number }
  /** liegt flach auf dem Boden (Linien, Mosaik) */
  boden?: ReactNode
  /** steht auf dem Platz, von hinten nach vorn */
  bild?: ReactNode
  saat?: number
}

const HELL = stufen(ton(P.creme.schatten, 0.065, 0.62))
const GRAU = stufen(mische(BETON.licht, P.creme.schatten, 0.3))
export const BELAG = {
  hell: HELL,
  grau: GRAU,
  warm: stufen(mische(P.creme.schatten, P.terra.licht, 0.3)),
  ziegel: stufen(mische(P.terra.grund, P.creme.schatten, 0.34)),
  sand: stufen(mische(P.ocker.licht, P.creme.grund, 0.55)),
  kuehl: stufen(mische(GRAU.grund, P.petrol.licht, 0.2)),
  petrol: stufen(mische(P.petrol.grund, P.creme.schatten, 0.42)),
  rot: stufen(mische(P.rot.grund, P.creme.schatten, 0.42)),
  blau: stufen(mische(P.blau.grund, P.creme.schatten, 0.45)),
  ocker: stufen(mische(P.ocker.grund, P.creme.schatten, 0.35)),
  dunkel: stufen(mische(N.asphalt, P.creme.schatten, 0.42)),
}

/** Punkt auf dem Platz: nach hinten rückt alles zur Mitte zusammen */
const px = (m: number, x: number, y: number) => m + (x - m) * (0.86 + (0.14 * (y - OBEN)) / TIEFE)
const zeilen = (n: number, w: number) => { const l = reihe(n, (i) => Math.pow(w, i)); const s = l.reduce((a, b) => a + b, 0); let y = OBEN; return [OBEN, ...l.map((q) => (y += (q / s) * TIEFE))] }

/** Pflaster zwischen xa und xb; m = Fluchtpunkt */
function Pflaster({ art, f = HELL, a = STEIN, xa, xb, m, saat }: Belag & { xa: number; xb: number; m: number; saat: number }) {
  // Randfelder werden am Rand abgeschnitten, nicht überstehen lassen
  const viereck = (l: number, r: number, o: number, u: number, d = 0.35) => { const [a0, a1] = [Math.max(l, xa), Math.min(r, xb)]; return a1 - a0 < 1 ? '' : `M${z(px(m, a0, o) + d)} ${z(o + d)}L${z(px(m, a1, o) - d)} ${z(o + d)}L${z(px(m, a1, u) - d)} ${z(u - d)}L${z(px(m, a0, u) + d)} ${z(u - d)}z` }
  const grund = (c: string) => <Fl d={viereck(xa, xb, OBEN, UNTEN, 0)} f={c} />
  const toene = [f.grund, mische(f.grund, f.licht, 0.6), mische(f.grund, f.schatten, 0.38), mische(f.grund, f.licht, 0.25)]
  const verband = (n: number, w: number, b: number, versatz: number, d: number) => {
    const y = zeilen(n, w)
    const l: { d: string; r: number }[] = []
    for (let k = 0; k < n; k++) for (let i = Math.floor((xa - m) / b) - 1; m + i * b < xb; i++) { const x = m + (i + (k % 2) * versatz) * b; const v = viereck(x, x + b, y[k], y[k + 1], d); if (v) l.push({ d: v, r: zufall(saat + k * 17.3 + i * 5.1) }) }
    return l
  }
  if (art === 'granit' || art === 'ziegel') {
    const l = art === 'granit' ? verband(5, 1.3, 27, 0.5, 0.4) : verband(10, 1.09, 9.4, 0.5, 0.35)
    return <g>{grund(mische(f.schatten, f.tief, 0.25))}{toene.map((c, k) => <Fl key={k} d={l.filter((q) => Math.floor(q.r * 4) === k).map((q) => q.d).join('')} f={c} />)}</g>
  }
  if (art === 'schach') {
    const y = zeilen(6, 1.22)
    const d = (k0: number) => reihe(6, (k) => reihe(Math.ceil((xb - xa) / 15) + 3, (i) => { const j = Math.floor((xa - m) / 15) + i - 1; return (((j + k) % 2) + 2) % 2 === k0 ? viereck(m + j * 15, m + j * 15 + 15, y[k], y[k + 1], 0.2) : '' }).join('')).join('')
    return <g>{grund(f.schatten)}<Fl d={d(0)} f={f.licht} /><Fl d={d(1)} f={a.grund} /><Fl d={reihe(26, (i) => { const x = xa + zufall(saat + i) * (xb - xa); const v = 1 + zufall(saat + i * 3) * 35; return fleck(px(m, x, v), v, 7 + zufall(i) * 9, 1.8, i, 9) }).join('')} f={f.grund} o={0.35} /></g>
  }
  if (art === 'kopfstein') {
    // Segmentbögen: Reihen wölben sich, jeder Stein leicht anders
    const y = zeilen(13, 1.09)
    const l = reihe(13, (k) => reihe(Math.ceil((xb - xa) / 6.6), (i) => { const x = xa + (i + 0.5 + (k % 2) * 0.5) * 6.6; if (x > xb - 2) return null; const h = y[k + 1] - y[k]; const cy = (y[k] + y[k + 1]) / 2 + h * 0.3 - Math.abs(Math.sin(((x - m) * Math.PI) / 46)) * h * 0.7; if (cy + h * 0.4 > UNTEN || cy - h * 0.4 < OBEN - 0.6) return null; const [bx, by] = [px(m, x, cy), h * 0.4]; const r = zufall(saat + k * 9 + i * 2.3); const w = 2.5 + r * 0.45; return { r, d: `M${z(bx - w)} ${z(cy)}q0 ${z(-by)} ${z(w * 0.8)} ${z(-by)}h${z(w * 0.5)}q${z(w * 0.7)} 0 ${z(w * 0.7)} ${z(by)}q0 ${z(by)} ${z(-w * 0.8)} ${z(by)}h${z(-w * 0.5)}q${z(-w * 0.7)} 0 ${z(-w * 0.7)} ${z(-by)}z` } }).filter((q) => q !== null)).flat()
    return <g>{grund(mische(f.schatten, f.grund, 0.35))}{toene.map((c, k) => <Fl key={k} d={l.filter((q) => Math.floor(q.r * 4) === k).map((q) => q.d).join('')} f={c} />)}</g>
  }
  if (art === 'wellen') {
    const y = zeilen(7, 1.2)
    const kante = (k: number, zurueck: boolean) => { const n = Math.ceil((xb - xa) / 5); const l = reihe(n + 1, (i) => { const x = Math.min(xb, xa + i * 5); const h = (y[Math.min(k + 1, 7)] - y[Math.max(0, k - 1)]) * 0.27; const v = Math.max(OBEN, Math.min(UNTEN, y[k] + Math.sin((x - m) * 0.155) * h)); return `${z(px(m, x, v))} ${z(v)}` }); return (zurueck ? l.reverse() : l).join('L') }
    return <g>{grund(f.licht)}<Fl d={reihe(4, (i) => `M${kante(i * 2, false)}L${kante(Math.min(7, i * 2 + 1), true)}z`).join('')} f={a.grund} /><Fl d={reihe(Math.round((xb - xa) * 0.9), (i) => { const v = OBEN + 1 + zufall(saat + i * 3.1) * (TIEFE - 2); return re(px(m, xa + zufall(saat + i) * (xb - xa), v), v, 2.4, 0.5) }).join('')} f={f.schatten} o={0.4} /></g>
  }
  if (art === 'rauten') {
    const y = zeilen(5, 1.26)
    const l = reihe(5, (k) => reihe(Math.ceil((xb - xa) / 24) + 2, (i) => { const x = m + (Math.floor((xa - m) / 24) + i + (k % 2) * 0.5) * 24; if (x - 11 < xa || x + 11 > xb) return ''; const [o, u] = [y[k], y[k + 1]]; const c = (o + u) / 2; return `M${z(px(m, x, o))} ${z(o + 0.6)}L${z(px(m, x + 10.5, c))} ${z(c)}L${z(px(m, x, u))} ${z(u - 0.6)}L${z(px(m, x - 10.5, c))} ${z(c)}z` }))
    return <g>{grund(f.grund)}<Fl d={verband(5, 1.26, 24, 0.5, 0.3).filter((q) => q.r > 0.55).map((q) => q.d).join('')} f={toene[1]} /><Li d={y.slice(1, -1).map((v) => `M${z(px(m, xa, v))} ${z(v)}L${z(px(m, xb, v))} ${z(v)}`).join('')} f={f.schatten} b={0.6} /><Fl d={l.flat().join('')} f={a.grund} /><Fl d={l.flatMap((q, k) => q.filter((_, i) => (i + k) % 3 === 0)).join('')} f={a.licht} /></g>
  }
  if (art === 'sechseck') {
    const n = 6
    const y = zeilen(n, 1.18)
    const l = reihe(n, (k) => reihe(Math.ceil((xb - xa) / 17) + 2, (i) => { const x = m + (Math.floor((xa - m) / 17) + i + (k % 2) * 0.5) * 17; if (x - 8 < xa || x + 8 > xb) return null; const [o, u] = [y[k], y[k + 1]]; const h = u - o; const p = ([[0, -0.16], [8.1, 0.16], [8.1, 0.84], [0, 1.16], [-8.1, 0.84], [-8.1, 0.16]] as const).map(([dx, t]) => { const v = Math.max(OBEN, Math.min(UNTEN, o + h * t)); return `${z(px(m, x + dx, v))} ${z(v)}` }).join('L'); return { d: `M${p}z`, r: zufall(saat + k * 7 + i * 3.3) } }).filter((q) => q !== null)).flat()
    return <g>{grund(f.schatten)}{toene.map((c, k) => <Fl key={k} d={l.filter((q) => q.r < 0.86 && Math.floor((q.r / 0.86) * 4) === k).map((q) => q.d).join('')} f={c} />)}<Fl d={l.filter((q) => q.r >= 0.86).map((q) => q.d).join('')} f={a.grund} /></g>
  }
  if (art === 'kies') {
    const punkte = reihe(Math.round((xb - xa) * 2.4), (i) => { const v = OBEN + 0.8 + zufall(saat + i * 3.7) * (TIEFE - 1.8); return { x: px(m, xa + 1 + zufall(saat + i * 1.9) * (xb - xa - 3), v), y: v, r: zufall(i * 7.1 + saat), g: 0.6 + (v / TIEFE) * 0.7 } })
    return <g>{grund(f.grund)}<Fl d={kontur((x, v) => rausch2(x, v, 34, 7, saat) - 0.56, 0, xa + 4, xb - 4, OBEN + 1, UNTEN - 1, 5, 2)} f={mische(f.grund, f.licht, 0.6)} />{[f.schatten, f.licht, a.schatten].map((c, k) => <Fl key={k} d={punkte.filter((q) => (k === 2 ? q.r > 0.9 : k === 0 ? q.r < 0.5 : q.r >= 0.5 && q.r <= 0.9)).map((q) => re(q.x, q.y, 1.7 * q.g, 0.8 * q.g)).join('')} f={c} />)}</g>
  }
  if (art === 'rasen') {
    return <g>{grund(GRAS.grund)}<Fl d={kontur((x, v) => rausch2(x, v, 40, 6, saat) - 0.54, 0, xa + 3, xb - 3, OBEN + 1, UNTEN - 1, 5, 2)} f={mische(GRAS.licht, GRAS.grund, 0.35)} /><Fl d={reihe(Math.round((xb - xa) / 9), (i) => { const v = 3 + zufall(saat + i * 3) * 33; const x = px(m, xa + 4 + zufall(saat + i * 1.7) * (xb - xa - 14), v); return graeser(x, x + 8, v, 3.6 + v * 0.05, i + saat, 0.8) }).join('')} f={GRAS.schatten} /><Fl d={reihe(Math.round((xb - xa) / 14), (i) => { const v = 4 + zufall(saat + i * 5) * 31; return `M${z(px(m, xa + 5 + zufall(saat + i * 2.3) * (xb - xa - 10), v))} ${z(v)}a0.900 0.900 0 1 0 1.800 0a0.900 0.900 0 1 0 -1.800 0z` }).join('')} f={N.weiss} /></g>
  }
  // Beton: gegossene Felder mit Fugen, Flecken, wenigen Rissen
  const l = verband(3, 1.5, 42, 0, 0.3)
  return (
    <g>
      {grund(mische(f.schatten, f.tief, 0.2))}
      {toene.map((c, k) => <Fl key={k} d={l.filter((q) => Math.floor(q.r * 4) === k).map((q) => q.d).join('')} f={c} />)}
      <Fl d={reihe(9, (i) => { const v = 3 + zufall(saat + i * 3) * 32; return fleck(px(m, xa + 12 + zufall(saat + i * 5) * (xb - xa - 24), v), v, 12 + zufall(i) * 20, 2.4 + v * 0.06, i + saat, 12) }).join('')} f={mische(f.grund, f.schatten, 0.32)} />
      <Li d={reihe(5, (i) => { let [x, v] = [xa + 16 + zufall(saat + i * 7) * (xb - xa - 60), 6 + zufall(saat + i * 11) * 24]; let d = `M${z(x)} ${z(v)}`; for (let k = 0; k < 5; k++) { x += 3 + zufall(saat + i + k * 3) * 5; v += (zufall(saat + i * 3 + k) - 0.45) * 3.6; d += `L${z(x)} ${z(v)}` } return d }).join('')} f={f.tief} b={0.55} />
    </g>
  )
}

export function Platz({ p, x0, x1 }: { p: Platzbild; x0: number; x1: number }) {
  const m = (x0 + x1) / 2
  const saat = p.saat ?? 3
  const S = p.belag.art === 'rasen' ? HELL : (p.belag.f ?? HELL)
  return (
    <g>
      {/* unter den Fluchtlinien: gleiche Farbe bis an die Seiten */}
      <Fl d={re(x0, OBEN, x1 - x0, TIEFE)} f={p.belag.art === 'rasen' ? GRAS.grund : S.grund} />
      <Pflaster {...p.belag} xa={x0 - 24} xb={x1 + 24} m={m} saat={saat} />
      {p.achse && (() => { const { x, b, ...r } = p.achse; const rand = (v: number) => `M${z(px(m, x + v * b, OBEN) - 0.9)} ${OBEN}h1.800L${z(px(m, x + v * b, UNTEN) + 1.4)} ${UNTEN}h-2.800z`; return <><Pflaster {...r} xa={x - b} xb={x + b} m={m} saat={saat + 5} /><Fl d={rand(-1) + rand(1)} f={(r.f ?? HELL).kante} /></> })()}
      <Fl d={re(x0, OBEN, x1 - x0, 2.2)} f={p.belag.art === 'rasen' ? GRAS.schatten : S.schatten} o={0.7} />
      {p.boden}
      <Fl d={re(x0, UNTEN - 1, x1 - x0, 1)} f={S.kante} />
    </g>
  )
}

/* ---------------- Flach auf dem Boden ---------------- */

const oval = (x: number, y: number, rx: number, ry: number) => `M${z(x - rx)} ${z(y)}a${z(rx)} ${z(ry)} 0 1 0 ${z(2 * rx)} 0a${z(rx)} ${z(ry)} 0 1 0 ${z(-2 * rx)} 0z`
const ZU = 0.3 // so flach liegt ein Kreis auf dem Platz

/** Rundes Mosaik mit Stern */
export const Medaillon = ({ x, y, r, f = BELAG.rot, a = BELAG.ocker, n = 8 }: { x: number; y: number; r: number; f?: Stufen; a?: Stufen; n?: number }) => (
  <g>
    <Fl d={oval(x, y, r, r * ZU)} f={f.grund} /><Fl d={oval(x, y, r * 0.88, r * 0.88 * ZU)} f={HELL.licht} /><Fl d={oval(x, y, r * 0.8, r * 0.8 * ZU)} f={a.grund} /><Fl d={oval(x, y, r * 0.74, r * 0.74 * ZU)} f={HELL.grund} />
    <Fl d={reihe(n, (i) => { const w = (i / n) * Math.PI * 2 - Math.PI / 2; const e = (d: number, q: number) => `${z(x + Math.cos(w + d) * r * q)} ${z(y + Math.sin(w + d) * r * q * ZU)}`; return `M${e(0, 0.7)}L${e(0.3, 0.26)}L${z(x)} ${z(y)}z` }).join('')} f={f.grund} />
    <Fl d={reihe(n, (i) => { const w = (i / n) * Math.PI * 2 - Math.PI / 2; const e = (d: number, q: number) => `${z(x + Math.cos(w + d) * r * q)} ${z(y + Math.sin(w + d) * r * q * ZU)}`; return `M${e(0, 0.7)}L${e(-0.3, 0.26)}L${z(x)} ${z(y)}z` }).join('')} f={f.licht} />
    <Fl d={oval(x, y, r * 0.14, r * 0.14 * ZU)} f={a.licht} />
  </g>
)
/** Hüpfkästen mit Kreide */
export const Hopse = ({ x, y }: { x: number; y: number }) => {
  const k = (l: number, b: number, v: number) => { const s = v * 0.35; return `M${z(x + l + s)} ${z(y - v)}h${b}l-1.400 -4h${-b}z` }
  return <g><Fl d={k(0, 9, 0) + k(-4, 9, 4.4) + k(5.4, 9, 4.4)} f={P.rot.licht} o={0.75} /><Fl d={k(0, 9, 8.8) + k(-4, 9, 13.2) + k(5.4, 9, 13.2) + k(0, 9, 17.6)} f={P.ocker.licht} o={0.85} /><Li d={[[0, 9, 0], [-4, 9, 4.4], [5.4, 9, 4.4], [0, 9, 8.8], [-4, 9, 13.2], [5.4, 9, 13.2], [0, 9, 17.6]].map(([l, b, v]) => k(l, b, v)).join('')} f={N.weiss} b={0.9} /></g>
}
/** Spielfeldlinien auf dem Schulhof */
export const Spielfeld = ({ x, b, f = N.weiss, zone }: { x: number; b: number; f?: string; zone?: string }) => {
  const [o, u, k] = [6, 33, 0.9]
  return <g>{zone && <Fl d={`M${z(x - b * k)} ${o}H${z(x + b * k)}L${z(x + b)} ${u}H${z(x - b)}z`} f={zone} o={0.55} />}<Li d={`M${z(x - b * k)} ${o}H${z(x + b * k)}L${z(x + b)} ${u}H${z(x - b)}zM${x} ${o}V${u}` + oval(x, 18, 17, 5.2) + `M${z(x - b * 0.93)} 11h${z(b * 0.24)}l-${z(b * 0.015)} 15h${z(-b * 0.25)}M${z(x + b * 0.93)} 11h${z(-b * 0.24)}l${z(b * 0.015)} 15h${z(b * 0.25)}`} f={f} b={1.1} o={0.85} /></g>
}
/** Farbkleckse und Fußspuren vor der Kunstschule */
export const Kleckse = ({ x0, x1, saat = 1 }: { x0: number; x1: number; saat?: number }) => {
  const f = [P.rot.licht, P.petrol.licht, P.ocker.licht, P.blau.licht, P.gruen.licht]
  const p = reihe(13, (i) => ({ x: x0 + ((i + 0.2 + zufall(saat + i) * 0.7) * (x1 - x0)) / 13, y: 5 + zufall(saat + i * 3.3) * 27, g: 0.6 + zufall(saat + i * 5) * 0.9, f: f[(i * 2 + saat) % 5] }))
  return (
    <g>
      {p.map((q, i) => <Fl key={i} d={fleck(q.x, q.y, 13 * q.g * (0.7 + q.y * 0.012), 4.2 * q.g * (0.7 + q.y * 0.012), i + saat, 10) + reihe(5, (k) => oval(q.x + (zufall(i * 5 + k) - 0.5) * 30 * q.g, q.y + (zufall(i * 7 + k) - 0.5) * 9 * q.g, 0.7 + zufall(k + i) * 1.2, 0.4 + zufall(k + i) * 0.5)).join('')} f={q.f} />)}
      {/* bunte Schuhabdrücke führen von der Straße zur Tür */}
      {reihe(11, (i) => { const t = i / 10; return <Fl key={i} d={oval(x0 + (x1 - x0) * (0.5 + t * 0.24) + (i % 2 ? 2.4 : -2.4), 34 - t * 31, 1.7 - t * 0.6, 0.9 - t * 0.3)} f={f[i < 5 ? 1 : 0]} /> })}
    </g>
  )
}
/** Planeten als Messingscheiben im Pflaster, auf gemeinsamen Bahnen */
export const Planetenweg = ({ x, y }: { x: number; y: number }) => {
  const p: [number, number, number, string][] = [[34, 0.7, 2.4, P.terra.licht], [52, 2.6, 3, P.ocker.licht], [72, 5.6, 3.4, P.petrol.grund], [92, 3.7, 2.8, P.rot.grund], [116, 0.35, 5.6, P.ocker.grund]]
  return <g><Li d={p.map(([r]) => oval(x, y, r, r * 0.17)).join('')} f={BELAG.blau.licht} b={0.9} /><Fl d={oval(x, y, 15, 3.6)} f={P.ocker.grund} /><Fl d={oval(x, y, 12, 2.8)} f={P.ocker.licht} />{p.map(([r, w, g, f], i) => { const [a, b] = [x + Math.cos(w) * r, y + Math.sin(w) * r * 0.17]; return <g key={i}><Fl d={oval(a, b, g * 1.4, g * 0.6)} f={BELAG.dunkel.grund} /><Fl d={oval(a, b, g * 1.1, g * 0.45)} f={f} /></g> })}</g>
}
/** Windrose als Bodenbild */
export const Kompass = ({ x, y, r }: { x: number; y: number; r: number }) => {
  const e = (w: number, q: number) => `${z(x + Math.cos(w) * r * q)} ${z(y + Math.sin(w) * r * q * ZU)}`
  return <g><Fl d={oval(x, y, r, r * ZU)} f={BELAG.blau.schatten} /><Fl d={oval(x, y, r * 0.93, r * 0.93 * ZU)} f={HELL.licht} /><Li d={oval(x, y, r * 0.7, r * 0.7 * ZU)} f={BELAG.blau.grund} b={1} />{[1, 0].map((h) => <g key={h}><Fl d={reihe(4, (i) => { const w = (i * Math.PI) / 2 + (h * Math.PI) / 4; return `M${e(w, h ? 0.66 : 0.9)}L${e(w + 0.6, 0.2)}L${z(x)} ${z(y)}z` }).join('')} f={h ? BELAG.ocker.grund : P.blau.grund} /><Fl d={reihe(4, (i) => { const w = (i * Math.PI) / 2 + (h * Math.PI) / 4; return `M${e(w, h ? 0.66 : 0.9)}L${e(w - 0.6, 0.2)}L${z(x)} ${z(y)}z` }).join('')} f={h ? BELAG.ocker.licht : P.blau.licht} /></g>)}</g>
}
/** Rillenschienen quer über den Platz */
export const Schienen = ({ x0, x1, y }: { x0: number; x1: number; y: number }) => <g><Fl d={re(x0, y, x1 - x0, 2) + re(x0, y + 7, x1 - x0, 2.4)} f={BELAG.dunkel.schatten} /><Fl d={re(x0, y + 0.3, x1 - x0, 0.7) + re(x0, y + 7.4, x1 - x0, 0.9)} f={BLECH.kante} /></g>
/** Rosenbeet oder Rasenstück mit niedriger Einfassung, liegt flach */
export const Rabatte = ({ x, y, b, t = 9, saat = 1, bluete = P.rot.licht, f = STEIN, hecke }: { x: number; y: number; b: number; t?: number; saat?: number; bluete?: string; f?: Stufen; hecke?: boolean }) => (
  <g transform={`translate(${x} ${y})`} data-fuss="Beet">
    <Fl d={`M${z(-b / 2 - 2)} 1l3.400 ${-t}h${z(b - 2.8)}l3.400 ${t}v1.600H${z(-b / 2 - 2)}z`} f={f.schatten} /><Fl d={`M${z(-b / 2 - 2)} 1l3.400 ${-t}h${z(b - 2.8)}l3.400 ${t}z`} f={f.kante} /><Fl d={`M${z(-b / 2 + 0.6)} -0.400l2.200 ${-t + 2}h${z(b - 5.6)}l2.200 ${t - 2}z`} f={GRAS.schatten} />
    {hecke
      ? <><Fl d={`M${z(-b / 2 + 2)} -1v-7q3 -2.600 7 -1.400t8 0` + reihe(Math.floor((b - 20) / 8), () => 't8 0').join('') + `q3 0 3 1.600V-1z`} f={LAUB.grund} /><Fl d={graeser(-b / 2 + 3, b / 2 - 3, -1.4, 6, saat, 0.8)} f={LAUB.schatten} /><Fl d={graeser(-b / 2 + 4, b / 2 - 4, -6, 3.4, saat + 3, 0.7)} f={LAUB.kante} /></>
      : <><Fl d={graeser(-b / 2 + 3, b / 2 - 3, -1, 6.4, saat, 1)} f={LAUB.grund} /><Fl d={graeser(-b / 2 + 4, b / 2 - 4, -2.6, 5, saat + 4, 0.8)} f={GRAS.licht} /><Fl d={reihe(Math.round(b * 0.42), (i) => oval(-b / 2 + 4 + zufall(saat + i * 3) * (b - 8), -4 - zufall(saat + i * 5) * 4.6, 1.3, 1.2)).join('')} f={bluete} /><Fl d={reihe(Math.round(b * 0.16), (i) => oval(-b / 2 + 5 + zufall(saat + i * 7) * (b - 10), -4.6 - zufall(saat + i * 9) * 4, 0.9, 0.8)).join('')} f={N.weiss} /></>}
  </g>
)

/* ---------------- Möbel ---------------- */

const An = ({ x, y, g = 1, n, children }: { x: number; y: number; g?: number; n?: string; children: ReactNode }) => <g transform={`translate(${x} ${y})${g === 1 ? '' : ` scale(${g})`}`} data-fuss={n}>{children}</g>
const WASSER = stufen(mische(P.petrol.licht, N.glas, 0.4))
export function Brunnen({ x, y, g = 1, f = STEIN }: { x: number; y: number; g?: number; f?: Stufen }) {
  return (
    <An x={x} y={y} g={g} n="Brunnen">
      <Fl d="M-31 1.500q31 6 62 0l-5 3h-62z" f="#4d4632" o={0.2} />
      <Fl d="M-30 -8q30 9 60 0v7q-30 9.500 -60 0z" f={f.grund} /><Fl d="M-30 -8q30 9 60 0v7q-30 9.500 -60 0z" f={f.grund} /><Fl d="M-30 -8q6 3 13 4v7.200q-9 -1.200 -13 -4.200z" f={f.schatten} /><Fl d="M17 -4q9 -1.400 13 -4v7q-5 3 -13 4.200z" f={f.licht} />
      <Fl d={oval(0, -8, 30, 5.6)} f={f.kante} /><Fl d={oval(0, -8, 26.6, 4.4)} f={WASSER.schatten} /><Fl d={oval(1, -7.400, 24, 3.4)} f={WASSER.grund} /><Li d="M-17 -7.500q6 -1.600 11 0M5 -6q6 -1.500 12 -0.400" f={N.weiss} b={0.7} o={0.8} />
      <Fl d="M-3.400 -7l1.400 -14h4l1.400 14z" f={f.grund} /><Fl d="M-3.400 -7l1.400 -14h1.200l-0.800 14z" f={f.schatten} />
      <Fl d="M-13 -23q13 6 26 0q-3 6 -10 7h-6q-7 -1 -10 -7z" f={f.grund} /><Fl d="M-13 -23q5 2.400 9 2.900l0.600 4.100q-6.600 -1 -9.600 -7z" f={f.schatten} /><Fl d={oval(0, -23, 13, 2.3)} f={f.kante} /><Fl d={oval(0, -22.800, 11, 1.6)} f={WASSER.grund} />
      <Fl d="M-1.600 -23l0.600 -9h2l0.600 9z" f={f.licht} />
      {/* Wasser: aus der Spitze, über den Rand der Schale */}
      <Li d="M0 -33q-1 -7 -5 -7t-6 15M0 -33q1 -7 5 -7t6 15M0 -33v-6" f={N.weiss} b={1} o={0.9} /><Li d="M-12.600 -22q-3 6 -3.400 14M-7 -20.600q-1 6 -1.400 13M7 -20.600q1 6 1.400 13M12.600 -22q3 6 3.400 14" f={WASSER.kante} b={1.2} o={0.9} /><Fl d={[-16, -8.400, 8.400, 16].map((v) => oval(v, -7.500, 2.8, 0.9)).join('')} f={N.weiss} o={0.8} />
    </An>
  )
}
const Sockel = ({ b, h, f }: { b: number; h: number; f: Stufen }) => <><Fl d={`M${-b / 2 - 5} 0h${b + 10}l-3 -3h${-b - 4}z`} f={f.kante} /><Fl d={re(-b / 2 - 5, 0, b + 10, 2)} f={f.schatten} /><Fl d={re(-b / 2, -h, b, h - 3)} f={f.grund} /><Fl d={re(-b / 2, -h, b * 0.24, h - 3)} f={f.schatten} /><Fl d={re(b / 2 - b * 0.16, -h, b * 0.16, h - 3)} f={f.licht} /><Fl d={re(-b / 2 - 1.6, -h - 2.4, b + 3.2, 2.6)} f={f.kante} /><Fl d={re(-b * 0.27, -h * 0.68, b * 0.54, h * 0.3)} f={P.ocker.schatten} /></>
const BRONZE = stufen(mische(P.petrol.schatten, P.ocker.schatten, 0.35))
/** Denkmäler und Skulpturen, alle frei erfunden */
export function Denkmal({ x, y, art, g = 1, f = STEIN }: { x: number; y: number; art: 'redner' | 'bueste' | 'buch' | 'globus' | 'palette' | 'anker' | 'muschel' | 'glocke' | 'fischer'; g?: number; f?: Stufen }) {
  const h = { redner: 22, bueste: 24, buch: 10, globus: 14, palette: 8, anker: 9, muschel: 10, glocke: 10, fischer: 16 }[art]
  return (
    <An x={x} y={y} g={g} n="Denkmal">
      <Fl d="M-16 2h30l-6 2.600h-32z" f="#4d4632" o={0.2} />
      <Sockel b={art === 'buch' ? 24 : 16} h={h} f={f} />
      <g transform={`translate(0 ${-h - 2.4})`}>
        {art === 'redner' && <><Fl d="M-5 0q0 -9 1.400 -14q-1 -5 0 -8q3 -2.600 6 -0.600l6.600 -7l1.800 1.400l-5.800 9.600q1 9 1.400 18.600z" f={BRONZE.grund} /><Fl d="M-5 0q0 -9 1.400 -14q-1 -5 0 -8l1.800 -1q-0.600 11 -0.400 23z" f={BRONZE.schatten} /><circle cx="-0.500" cy="-26.500" r="3" fill={BRONZE.grund} /><Fl d="M1 -28.800a3 3 0 0 1 1.400 3.400q-1.600 0.600 -1.400 -3.400z" f={BRONZE.kante} /><Fl d="M-6.500 -15l3 -4l1.600 1l-2.200 6z" f={BRONZE.licht} /></>}
        {art === 'bueste' && <><Fl d="M-6.500 0q0 -5 5 -6v-3h3v3q5 1 5 6z" f={BRONZE.grund} /><Fl d="M-6.500 0q0 -5 5 -6v-3h1q-0.600 5 -1.600 9z" f={BRONZE.schatten} /><ellipse cx="0" cy="-12.500" rx="4" ry="5" fill={BRONZE.grund} /><Fl d="M2 -16.600q2.600 1.600 1.800 5.600q-1.400 1 -1.800 -5.600z" f={BRONZE.kante} /><Fl d="M-4 -13q0 -6 4.600 -5.400q4 0.400 3.400 4q-4 -2 -8 1.400z" f={BRONZE.schatten} /></>}
        {art === 'buch' && <><Fl d="M-15 -3q8 -3 15 1q7 -4 15 -1v-12q-8 -3 -15 1q-7 -4 -15 -1z" f={N.weiss} /><Fl d="M-15 -3q8 -3 15 1v-12q-7 -4 -15 -1z" f={P.creme.licht} /><Li d="M-12 -11q5 -1.600 10 0.600M-12 -7.600q5 -1.600 10 0.600M2 -10.400q5 -2.200 10 -0.600M2 -7q5 -2.200 10 -0.600" f={f.schatten} b={0.8} /><Fl d="M-16 -2q8 -3 16 1q8 -4 16 -1v1.600q-8 -2 -16 1.400q-8 -3.400 -16 -1.400z" f={BRONZE.grund} /></>}
        {art === 'globus' && <><Li d="M-7 0q7 -5 14 0" f={BRONZE.schatten} b={2.4} /><circle cx="0" cy="-13" r="10" fill={mische(P.blau.licht, N.glas, 0.3)} /><Fl d="M-7 -18q5 -5 9 -3q0 4 -4 5t-1 5q-5 1 -4 -7zM2 -11q5 -2 7 0q-1 6 -5 7q-3 -3 -2 -7z" f={P.gruen.grund} /><g fill="none" stroke={P.ocker.grund} strokeWidth="1.300"><circle cx="0" cy="-13" r="11.600" /><ellipse cx="0" cy="-13" rx="11.600" ry="3.400" transform="rotate(-24 0 -13)" /></g></>}
        {art === 'palette' && <><Fl d="M-14 -13q1 -11 14 -11t14 10q0 6 -6 5t-6 4q1 5 -5 5q-12 -1 -11 -13z" f={P.ocker.licht} /><Fl d="M-14 -13q1 -11 14 -11q-9 3 -10 12t8 12q-13 0 -12 -13z" f={P.ocker.schatten} /><circle cx="5" cy="-11.500" r="2" fill={BELAG.dunkel.grund} />{([[-7, -15, P.rot.grund], [-1, -19.500, P.blau.grund], [6, -19, P.petrol.licht], [-6, -8, P.gruen.licht]] as const).map(([a, b, c]) => <circle key={a} cx={a} cy={b} r="2.200" fill={c} />)}<Li d="M14 -2L-2 -34" f={HOLZ.licht} b={2} /><Fl d="M-3.600 -33.400l3 -1.400l-1.600 -7q-3.400 3 -1.400 8.400z" f={P.rot.licht} /></>}
        {art === 'anker' && <><Li d="M0 -4v-27M-7 -26h14" f={EISEN.licht} b={3} /><circle cx="0" cy="-34" r="3.200" fill="none" stroke={EISEN.licht} strokeWidth="2" /><Li d="M-13 -13q1 11 13 11t13 -11" f={EISEN.licht} b={3.2} /><Fl d="M-17 -11l4 -7l4 8zM17 -11l-4 -7l-4 8z" f={EISEN.licht} /><Li d="M0.900 -4v-26M13 -10q-2 7 -9 8" f={BLECH.kante} b={0.8} /></>}
        {art === 'muschel' && <><Fl d="M-4 0L-17 -14q-1 -13 17 -14t17 14L4 0z" f={P.creme.licht} /><Fl d="M-4 0L-17 -14q-0.600 -8 6 -11.600L-1 0z" f={P.creme.schatten} /><Li d="M0 -1v-26M-2 -1L-9 -25M2 -1L9 -25M-3 -1L-14.500 -19M3 -1L14.500 -19" f={P.terra.licht} b={1} /></>}
        {art === 'glocke' && <><Li d="M-12 0v-24M12 0v-24M-14 -24h28" f={HOLZ.grund} b={2.6} /><Fl d="M-8 -4q2.400 -4 2.400 -10q0 -7 5.600 -7t5.600 7q0 6 2.400 10z" f={P.ocker.grund} /><Fl d="M-8 -4q2.400 -4 2.400 -10q0 -6 3.600 -7q-2 8 -2.600 17z" f={P.ocker.schatten} /><circle cx="0" cy="-3.200" r="1.800" fill={EISEN.grund} /></>}
        {art === 'fischer' && <><Fl d="M-5 0q-0.600 -9 1 -14q-1 -5 0 -8q4 -2.600 7 0q2 9 2 22z" f={BRONZE.grund} /><Fl d="M-5 0q-0.600 -9 1 -14q-1 -5 0 -8l2 -1q-0.800 11 -0.400 23z" f={BRONZE.schatten} /><circle cx="0" cy="-26" r="3" fill={BRONZE.grund} /><Fl d="M-6.500 -27.500l6.500 -4.500l6.500 4.500z" f={BRONZE.licht} /><Li d="M9 2V-34" f={BRONZE.schatten} b={1.4} /><Li d="M3 -19l6 2" f={BRONZE.licht} b={2} rund /><Fl d="M-14 0q4 -8 9 -3l1 3z" f={BRONZE.licht} /></>}
      </g>
    </An>
  )
}
/** Schattenbaum mit runder Bank */
export const Baumring = ({ x, y, h = 78, b = 66, saat = 1, s, frucht, f = HOLZ, leute }: { x: number; y: number; h?: number; b?: number; saat?: number; s?: Stufen; frucht?: string; f?: Stufen; leute?: ReactNode }) => (
  <An x={x} y={y}>
    <Baum h={h} b={b} saat={saat} s={s} frucht={frucht} />
    <Fl d={oval(0, -5.500, 17, 3.4)} f={f.schatten} /><Fl d={oval(0, -6.500, 17, 3.4)} f={f.licht} /><Fl d={oval(0, -6.800, 11, 2)} f={mische(P.holz.schatten, GRAS.schatten, 0.4)} /><Li d="M-15 -4v5M-8 -2.500v5M0 -2v5.200M8 -2.500v5M15 -4v5" f={f.tief} b={1.6} /><Fl d="M-17 -6.500q0 3.400 17 3.400t17 -3.400v1.200q0 3.400 -17 3.400t-17 -3.400z" f={f.grund} />
    {leute}
  </An>
)
/** Pflanzkasten; Material und Bewuchs verschieden */
export const Kasten = ({ x, y, b = 40, h = 9, f = STEIN, saat = 1, art = 'blumen', bluete = P.rot.licht }: { x: number; y: number; b?: number; h?: number; f?: Stufen; saat?: number; art?: 'blumen' | 'hecke' | 'farn'; bluete?: string }) => (
  <An x={x} y={y} n="Kasten">
    <Fl d={`M${-b / 2} 0.600h${b}l-4 2h${-b}z`} f="#4d4632" o={0.2} />
    {art === 'blumen' && reihe(Math.max(2, Math.round(b / 17)), (i, ) => { const n = Math.max(2, Math.round(b / 17)); return <g key={i} transform={`translate(${z(-b / 2 + ((i + 0.5) * b) / n)} ${-h + 1.6})`}><Busch b={(b / n) * 1.16} h={9 + (i % 2) * 3} saat={saat + i} s={i % 2 ? LAUB_WARM : LAUB} bluete={i % 2 ? N.weiss : bluete} /></g> })}
    {art === 'hecke' && <><Fl d={`M${-b / 2 + 1} ${-h}v-9q0 -3 3 -3h${b - 8}q3 0 3 3v9z`} f={LAUB.grund} /><Fl d={`M${-b / 2 + 1} ${-h}v-9q0 -3 3 -3h2v12z`} f={LAUB.schatten} /><Fl d={graeser(-b / 2 + 3, b / 2 - 3, -h - 5, 4, saat, 0.6)} f={LAUB.licht} /><Fl d={graeser(-b / 2 + 2, b / 2 - 2, -h - 10, 3.4, saat + 3, 0.9)} f={LAUB.kante} /></>}
    {art === 'farn' && <><Fl d={reihe(Math.round(b / 3.4), (i) => graeser(-b / 2 + i * 3.4, -b / 2 + i * 3.4 + 4, -h + 1, 14 + zufall(saat + i) * 6, saat + i, 0.5)).join('')} f={LAUB_KUEHL.licht} /><Fl d={graeser(-b / 2 + 1, b / 2 - 1, -h + 1, 10, saat + 9, 0.5)} f={LAUB_WARM.licht} /></>}
    <Fl d={re(-b / 2, -h, b, h)} f={f.grund} /><Fl d={re(-b / 2, -h, 3, h)} f={f.schatten} /><Fl d={re(b / 2 - 2, -h, 2, h)} f={f.licht} /><Fl d={re(-b / 2 - 1, -h - 1, b + 2, 2)} f={f.kante} /><Fl d={re(-b / 2, -1.4, b, 1.4)} f={f.schatten} />
  </An>
)
/** Bänke: Gusseisen, Betonbank mit Mosaik, Steinbank */
export const Sitz = ({ x, y, b = 26, art = 'guss', f = P.petrol.grund, leute }: { x: number; y: number; b?: number; art?: 'guss' | 'mosaik' | 'stein'; f?: string; leute?: ReactNode }) => {
  const s = stufen(f)
  return (
    <An x={x} y={y} n="Bank">
      <Fl d={`M${-b / 2} 0.400h${b}l-3 1.600h${-b}z`} f="#4d4632" o={0.2} />
      {art === 'guss' && <><Li d={`M${-b / 2 + 1} 0q1 -5 0 -8t-2 -9M${b / 2 - 1} 0q-1 -5 0 -8t2 -9M${-b / 2 + 1} -8h${b - 2}`} f={s.schatten} b={1.6} /><Fl d={re(-b / 2 - 0.6, -17.5, b + 1.2, 1.7) + re(-b / 2 - 0.3, -14.6, b + 0.6, 1.7) + re(-b / 2, -11.7, b, 1.7) + re(-b / 2 + 0.6, -8.4, b - 1.2, 2)} f={s.licht} /><Fl d={re(-b / 2 + 0.6, -6.6, b - 1.2, 0.8)} f={s.tief} /></>}
      {art === 'mosaik' && <><Fl d={`M${-b / 2} 0v-6h5v6zM${b / 2 - 5} 0v-6h5v6z`} f={GRAU.schatten} /><Fl d={re(-b / 2 - 2, -9, b + 4, 3.4)} f={GRAU.kante} /><Fl d={re(-b / 2 - 2, -6.4, b + 4, 1)} f={GRAU.schatten} /><Fl d={reihe(Math.floor(b / 3.4), (i) => re(-b / 2 - 1 + i * 3.4, -8.6, 2.6, 1.9)).filter((_, i) => i % 3 === 0).join('')} f={s.licht} /><Fl d={reihe(Math.floor(b / 3.4), (i) => re(-b / 2 - 1 + i * 3.4, -8.6, 2.6, 1.9)).filter((_, i) => i % 3 === 1).join('')} f={P.ocker.licht} /></>}
      {art === 'stein' && <><Fl d={`M${-b / 2 + 2} 0l1 -6h5l1 6zM${b / 2 - 9} 0l1 -6h5l1 6z`} f={STEIN.tief} /><Fl d={re(-b / 2, -9, b, 3.4)} f={STEIN.grund} /><Fl d={re(-b / 2, -9, b, 1.1)} f={STEIN.licht} /><Fl d={re(-b / 2 + 1, -5.7, b - 2, 0.9)} f={STEIN.dunkel} /></>}
      {leute}
    </An>
  )
}
/** Tisch mit Brettspiel, zwei Leute */
export const Spieltisch = ({ x, y, saat = 1 }: { x: number; y: number; saat?: number }) => (
  <An x={x} y={y} n="Tisch"><Mensch x={-11} y={0} hemd={P.ocker.licht} hose={P.blau.schatten} haar="kappe" pose="sitzt" saat={saat} /><Mensch x={11} y={0} hemd={P.petrol.licht} hose={P.holz.schatten} pose="sitzt" saat={saat + 1} spiegel /><Fl d="M-1.600 0v-9h3.200v9zM-4 0h8v1.400h-8z" f={GRAU.schatten} /><Fl d="M-8 -11h16v2h-16z" f={GRAU.kante} /><Fl d={reihe(5, (i) => re(-5 + i * 2.2, -11 - (i % 2) * 0.5, 1.2, 1)).join('')} f={P.rot.schatten} /></An>
)
export const Radstaender = ({ x, y, n = 3 }: { x: number; y: number; n?: number }) => (
  <An x={x} y={y} n="Radständer"><Li d={reihe(n + 1, (i) => `M${i * 13 - n * 6.5} 0v-8q0 -3.400 3.400 -3.400t3.400 3.400v8`).join('')} f={BLECH.licht} b={1.6} /></An>
)
/** Poller mit Ketten */
export const Poller = ({ x, y, n, w, f = EISEN }: { x: number; y: number; n: number; w: number; f?: Stufen }) => (
  <An x={x} y={y} n="Poller"><Li d={reihe(n - 1, (i) => `M${i * w} -9q${w / 2} 6 ${w} 0`).join('')} f={f.licht} b={0.9} /><Fl d={reihe(n, (i) => `M${i * w - 2.2} 0l0.600 -10h3.200l0.600 10z`).join('')} f={f.grund} /><Fl d={reihe(n, (i) => oval(i * w, -11, 2.2, 1.9)).join('')} f={f.kante} /></An>
)
/** Säule mit Plakaten ohne Schrift */
export const Litfass = ({ x, y }: { x: number; y: number }) => (
  <An x={x} y={y} n="Säule"><Fl d="M-9 1h18l-3 2h-18z" f="#4d4632" o={0.2} /><Fl d={re(-8, -36, 16, 36)} f={P.creme.grund} /><Fl d={re(-8, -36, 4, 36)} f={P.creme.schatten} /><Fl d={re(-6, -32, 8, 12)} f={P.rot.licht} /><Fl d={re(1, -18, 6.4, 11)} f={P.petrol.licht} /><Fl d={re(-7, -17, 7, 9)} f={P.ocker.licht} /><Fl d={re(3, -32, 4.6, 11)} f={P.blau.licht} /><circle cx="-2" cy="-27" r="2.200" fill={P.creme.licht} /><Fl d="M-10 -36q10 -9 20 0z" f={GRUEN.schatten} /><Fl d={re(-10, -37, 20, 2) + re(-9, -3, 18, 3)} f={GRUEN.grund} /></An>
)
/** Große Kübel: Amphore, Fass, Kegel mit Formbäumchen */
export const Kuebel = ({ x, y, art, g = 1, saat = 1, f = P.terra.grund, bluete }: { x: number; y: number; art: 'amphore' | 'fass' | 'kugelbaum'; g?: number; saat?: number; f?: string; bluete?: string }) => {
  const s = stufen(f)
  return (
    <An x={x} y={y} g={g} n="Kübel">
      <Fl d="M-7 0.600h14l-3 1.600h-14z" f="#4d4632" o={0.2} />
      {art === 'amphore' && <><Topf x={0} y={-11} g={1.7} saat={saat} bluete={bluete} art="schwert" /><Fl d="M-4 0q-6 -7 -3 -12h14q3 5 -3 12z" f={s.grund} /><Fl d="M-4 0q-6 -7 -3 -12h3q-2 6 1.600 12z" f={s.schatten} /><Fl d={re(-8, -13.4, 16, 2.2)} f={s.kante} /></>}
      {art === 'fass' && <><g transform="translate(0 -10)"><Busch b={20} h={13} saat={saat} bluete={bluete} /></g><Fl d="M-7 0q-2.400 -6 0 -11h14q2.400 5 0 11z" f={HOLZ.grund} /><Fl d="M-7 0q-2.400 -6 0 -11h3q-1.800 5 0 11z" f={HOLZ.schatten} /><Li d="M-8 -8.500h16M-8 -2.500h16" f={BLECH.schatten} b={1.2} /></>}
      {art === 'kugelbaum' && <><Fl d={re(-1, -27, 2, 18)} f={HOLZ.schatten} /><g transform="translate(0 -20)"><Busch b={19} h={20} saat={saat} s={LAUB} bluete={bluete} /></g><Fl d="M-7 0l-1.600 -10h17.200L7 0z" f={s.grund} /><Fl d="M-7 0l-1.600 -10h4L-3.500 0z" f={s.schatten} /><Fl d={re(-9.4, -11.4, 18.8, 2.2)} f={s.kante} /></>}
    </An>
  )
}

/** Schulmauer mit Gittern und zweiflügeligem Tor, das offen steht. l..r = Mauer, t..u = Durchfahrt */
export function Schultor({ l, r, t, u, y = 37, f = GRUEN, w = HELL }: { l: number; r: number; t: number; u: number; y?: number; f?: Stufen; w?: Stufen }) {
  const mauer = (a: number, b: number) => {
    const n = Math.max(1, Math.round((b - a) / 30))
    return <g key={a}><Fl d={re(a, -7, b - a, 7)} f={w.grund} /><Fl d={re(a, -2, b - a, 2)} f={f.grund} /><Fl d={re(a, -8, b - a, 1.6)} f={w.kante} /><Li d={`M${a} -16.500H${b}` + reihe(Math.floor((b - a) / 3.6), (i) => `M${z(a + 1.8 + i * 3.6)} -8v-10.500`).join('')} f={f.schatten} b={0.8} />{reihe(n + 1, (i) => { const x = a + ((b - a) * i) / n; return <g key={i}><Fl d={re(x - 2, -19, 4, 19)} f={w.licht} /><Fl d={re(x - 2, -19, 1.3, 19)} f={w.schatten} /><Fl d={re(x - 2.8, -20.4, 5.6, 1.8)} f={f.grund} /></g> })}</g>
  }
  const pfeiler = (x: number) => <g key={x}><Fl d={re(x - 4.5, -30, 9, 30)} f={w.licht} /><Fl d={re(x - 4.5, -30, 2.6, 30)} f={w.schatten} /><Fl d={re(x - 4.5, -5, 9, 5)} f={f.grund} /><Fl d={re(x - 6, -32, 12, 2.6)} f={f.licht} /><circle cx={x} cy="-34.500" r="2.600" fill={LAMPE} /></g>
  // Torflügel nach innen aufgeklappt, verkürzt
  const fluegel = (x: number, v: number) => <Li d={`M${x} -2V-22L${x + v * 12} -25V-10L${x} -2M${x + v * 3} -4V-22.700M${x + v * 6} -6V-23.400M${x + v * 9} -8V-24.200M${x} -13L${x + v * 12} -18`} f={f.grund} b={1.1} />
  return <g transform={`translate(0 ${y})`} data-fuss="Schultor"><Fl d={re(l, 0, t - l, 1.4) + re(u, 0, r - u, 1.4)} f="#4d4632" o={0.25} />{mauer(l, t - 4)}{mauer(u + 4, r)}{fluegel(t + 4, 1)}{fluegel(u - 4, -1)}{pfeiler(t)}{pfeiler(u)}</g>
}
/** Abgesenkter Bordstein: Rampe über den Gehweg. y = 0 an der Gehweg-Hinterkante, y = 8 an der Fahrbahn */
export const Einfahrt = ({ l, r, f = GRAU }: { l: number; r: number; f?: Stufen }) => (
  <g>
    <Fl d={`M${l} -1.500H${r}L${r + 5} 10H${l - 5}z`} f={f.grund} /><Fl d={`M${l} -1.500L${l - 5} 10h-6L${l - 3} 0zM${r} -1.500L${r + 5} 10h6L${r + 3} 0z`} f={f.schatten} />
    <Fl d={`M${l + 5} 0H${r - 5}l2 4H${l + 3}z`} f={f.licht} /><Fl d={re(l - 5, 9.2, r - l + 10, 1.4)} f={f.kante} /><Fl d={re(l - 5, 10.4, r - l + 10, 0.8)} f={f.tief} />
    <Li d={reihe(5, (i) => `M${z(l + ((r - l) * (i + 1)) / 6)} 0.500l${z((i - 2) * 0.8)} 8.500`).join('')} f={f.schatten} b={0.6} />
    <Fl d={reihe(Math.floor((r - l) / 4), (i) => oval(l + 2 + i * 4, 7, 0.8, 0.5) + oval(l + 4 + i * 4, 5.400, 0.8, 0.5)).join('')} f={P.ocker.grund} />
  </g>
)

/* ---------------- Laternen ---------------- */

export type Lampenart = 'doppel' | 'kugel' | 'bogen' | 'schmiede' | 'holz' | 'solar' | 'hafen'
/** Laternen außer der doppelarmigen (die steht in strasse.tsx) */
export function Lampe({ art, saat = 1 }: { art: Exclude<Lampenart, 'doppel'>; saat?: number }) {
  const E = stufen(P.petrol.schatten)
  const S = stufen(ton(N.asphaltL, -0.02, 0.8))
  if (art === 'kugel') return <g data-fuss="Laterne"><Fl d="M-4.500 0l1 -5h7l1 5zM-1.300 -5v-55h2.600v55z" f={WEISSBETON.grund} /><Fl d="M-4.500 0l1 -5h2l-0.600 5zM-1.300 -5v-55h0.900v55z" f={WEISSBETON.schatten} /><Li d="M-9 -54q0 -6 9 -6t9 6" f={WEISSBETON.grund} b={1.5} /><Fl d="M-2.600 -34h5.200v1.600h-5.200z" f={WEISSBETON.licht} />{[[-9, -51.500, 4], [9, -51.500, 4], [0, -65, 5]].map(([x, y, r]) => <g key={x}><circle cx={x} cy={y} r={r} fill={LAMPE} /><path d={`M${x - r * 0.9} ${y + 1}a${r} ${r} 0 0 1 ${r * 0.7} ${-r * 0.95}a${r * 1.2} ${r * 1.2} 0 0 0 ${r * 0.3} ${r * 1.7}z`} fill={P.ocker.licht} opacity="0.700" /></g>)}</g>
  if (art === 'bogen') return <g data-fuss="Laterne"><Fl d="M-3 0l0.600 -4h4.800l0.600 4z" f={S.schatten} /><path d="M0 -3V-58Q0 -78 -20 -79" fill="none" stroke={S.grund} strokeWidth="2.600" /><path d="M0.900 -3V-58Q0.900 -77 -18 -79.600" fill="none" stroke={S.kante} strokeWidth="0.800" /><Fl d="M-35 -80.500l16 -1.600v3.600h-15q-2 -0.600 -1 -2z" f={S.schatten} /><Fl d="M-33 -78.600h13v1.700h-13z" f={LAMPE} /></g>
  if (art === 'schmiede') return <g data-fuss="Laterne"><Fl d="M-6 0l2 -4h8l2 4zM-3 -4l1 -10h4l1 10zM-1.200 -14v-46h2.400v46z" f={E.grund} /><Fl d="M-6 0l2 -4h2l-1 4zM-3 -4l1 -10h1.200l-0.500 10zM-1.200 -14v-46h0.800v46z" f={E.schatten} /><Li d="M0 -46q-8 1 -9 7M0 -46q8 1 9 7" f={E.licht} b={1.1} />{[-9, 9].map((x) => <g key={x}><Li d={`M${x} -39v3`} f={E.schatten} b={0.7} /><g transform={`translate(${x} -29)`}><Busch b={13} h={9} saat={saat + x} bluete={x < 0 ? P.rot.licht : N.weiss} /></g></g>)}<Fl d="M-4.600 -60h9.200l1.800 -13h-12.800z" f={LAMPE} /><Li d="M-4.600 -60l-1.800 -13M4.600 -60l1.800 -13M0 -60v-13" f={E.grund} b={1} /><Fl d="M-8.500 -73h17l-6 -6h-5zM-1 -79h2v-4h-2zM-5.600 -61h11.200v2h-11.200z" f={E.grund} /><Fl d="M2 -79h0.500l6 6h-4z" f={E.licht} /></g>
  if (art === 'holz') return <g data-fuss="Laterne"><Fl d="M-2 0v-60h4V0z" f={HOLZ.licht} /><Fl d="M-2 0v-60h1.300V0z" f={HOLZ.schatten} /><Li d="M0 -55h-15M-1 -46L-9 -55" f={HOLZ.schatten} b={1.6} /><Li d="M-14 -55v4" f={EISEN.grund} b={0.8} /><circle cx="-14" cy="-46" r="2.200" fill={LAMPE} /><Fl d="M-21 -46q1 -5 7 -5t7 5z" f={BLECH.grund} /><Fl d="M-21 -46q1 -5 7 -5q-3 2 -3 5z" f={BLECH.schatten} /></g>
  if (art === 'solar') return <g data-fuss="Laterne"><Fl d="M-3.400 0l0.800 -3h5.200l0.800 3zM-1.100 -3v-62h2.200v62z" f={BLECH.licht} /><Fl d="M-1.100 -3v-62h0.800v62z" f={BLECH.schatten} /><Fl d="M-10 -64l17 -9l3 2.600l-17 9z" f={P.blau.schatten} /><Li d="M-5 -66.500l3 2.600M1 -69.700l3 2.600" f={P.blau.licht} b={0.6} /><Li d="M0 -55h13" f={BLECH.licht} b={1.6} /><Fl d="M8 -57.500h13l1.600 2.600h-14.600z" f={BLECH.grund} /><Fl d="M9 -54.900h12v1.600h-12z" f={LAMPE} /></g>
  return <g data-fuss="Laterne"><Fl d="M-4 0l1.600 -6h4.800l1.600 6z" f={P.ocker.schatten} /><Fl d="M-1.800 -6v-74h3.600v74z" f={BLECH.grund} /><Fl d="M-1.800 -6v-74h1.200v74z" f={BLECH.schatten} /><Fl d="M-1.800 -18h3.600v5h-3.600zM-1.800 -29h3.600v5h-3.600z" f={P.ocker.grund} /><Fl d="M-14 -84h28v3.600h-28z" f={BLECH.schatten} />{[-11, 0, 11].map((x) => <g key={x}><Fl d={`M${x - 4} -80.500h8l1 6h-10z`} f={BLECH.schatten} /><Fl d={re(x - 3.6, -75.4, 7.2, 2)} f={LAMPE} /></g>)}</g>
}
const WEISSBETON = stufen(ton(P.creme.schatten, -0.03, 0.55))
