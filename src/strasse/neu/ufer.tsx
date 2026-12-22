// Unterer Rand der Szene: Wasser, Strand, Kaimauer, Straßenrand und die Übergänge dazwischen.
// Grundregel: Es gibt nur EINE Wasserfläche mit gleicher Wasserlinie (y ≈ 6) über alle Halte. Darauf liegen die Ufer als
// Formen, die ineinander übergehen: Jede Grenze bekommt ein Übergangsstück (Felsen, Rampe, Mangroven, Wellenbrecher).
import type { ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { BETON, BLECH, EISEN, Fahnen, Fl, fleck, HOLZ, LAMPE, Li, re, reihe, STEIN, Steine, stufen, z, zufall } from '../bauten/teile'
import { Bangka, Boje, Frachter, Hafenkran, Kutter, MEER } from './boote'
import { Banane, Busch, graeser, GRAS, Krone, LAUB, LAUB_KUEHL, Mensch } from './natur'
import { Hydrant, MAUER, SAND, Tonne, Verkehrsschild, Bank } from './strasse'

export type Ufer = 'strand' | 'kai' | 'fluss' | null
export interface Uferhalt {
  ort: string
  /** Mitte in dieser Ebene */
  x: number
  ufer: Ufer
}
const LINIE = 6
const SANDF = stufen(mische(P.ocker.licht, P.creme.grund, 0.42))
const NASS = mische(P.ocker.grund, P.holz.licht, 0.35)
const O = stufen(P.ocker.grund)
const FELS = stufen(mische(P.creme.schatten, N.asphalt, 0.5))
const weich = (t: number) => t * t * (3 - 2 * t)

/* ---------------- Wasser ---------------- */

export function Wasser({ von, bis, unten, ruhig }: { von: number; bis: number; unten: number; ruhig: (x: number) => boolean }) {
  const b = bis - von
  const h = unten + 12
  const F = [mische(MEER.licht, N.glas, 0.3), MEER.licht, mische(MEER.licht, MEER.grund, 0.55), MEER.grund, mische(MEER.grund, MEER.schatten, 0.5), MEER.schatten]
  const t = [0, 0.13, 0.27, 0.44, 0.63, 0.82, 1]
  // Tiefenbänder mit welliger Kante statt Verlauf
  const band = (y: number, saat: number) => `M${von} ${z(y)}` + reihe(Math.ceil(b / 60), (i) => `q15 ${z(-2 - zufall(saat + i) * 2)} 30 0t30 0`).join('') + `V${unten + 4}H${von}z`
  const l: { x: number; y: number; w: number; k: number }[] = []
  for (let r = 0; r < 9; r++) {
    const y = 13 + r * 9 + r * r * 0.5
    if (y > unten) break
    const s = 58 + r * 13
    for (let i = Math.floor(von / s); i * s < bis; i++) {
      const q = zufall(i * 3.3 + r * 7.7)
      if (q < 0.72) l.push({ x: i * s + zufall(i + r * 5) * s * 0.6, y: y + (zufall(i * 1.7 + r) - 0.5) * 5, w: 12 + r * 2.4 + q * 16, k: Math.floor(q * 30) % 3 })
    }
  }
  const see = l.filter((w) => !ruhig(w.x))
  const hafen = l.filter((w) => ruhig(w.x))
  return (
    <g>
      <Fl d={re(von, -8, b, h)} f={F[0]} />
      {F.slice(1).map((f, i) => <Fl key={i} d={band(2 + t[i + 1] * unten * 0.86, i * 17)} f={f} />)}
      {/* Wellenkämme: helle Sichel oben, dunkler Bauch darunter */}
      <Fl d={see.map(({ x, y, w }) => `M${z(x)} ${z(y + 1.6)}q${z(w * 0.5)} 3.4 ${z(w)} 0q${z(-w * 0.5)} 1.4 ${z(-w)} 0z`).join('')} f={MEER.tief} o={0.4} />
      <Fl d={see.filter((w) => w.k < 2).map(({ x, y, w }) => `M${z(x)} ${z(y)}q${z(w * 0.16)} -2.6 ${z(w * 0.34)} -1.2q${z(w * 0.3)} 2 ${z(w * 0.66)} 1.2q${z(-w * 0.4)} 1.8 ${z(-w * 0.68)} 0.4q${z(-w * 0.16)} -0.8 ${z(-w * 0.32)} -0.4z`).join('')} f={N.weiss} />
      <Fl d={see.filter((w) => w.k === 2).map(({ x, y, w }) => `M${z(x)} ${z(y)}q${z(w * 0.5)} -1.6 ${z(w)} 0q${z(-w * 0.5)} 1.2 ${z(-w)} 0z`).join('')} f={mische(MEER.kante, N.glas, 0.5)} />
      {/* im Hafen nur ruhige Streifen */}
      <Fl d={hafen.map(({ x, y, w }) => `M${z(x)} ${z(y)}h${z(w)}l-2 1.3h${z(-w)}z`).join('')} f={mische(MEER.kante, MEER.grund, 0.25)} />
      <Fl d={hafen.filter((w) => w.k === 0).map(({ x, y, w }) => `M${z(x + 5)} ${z(y + 2.6)}h${z(w * 0.5)}l-2 1h${z(-w * 0.5)}z`).join('')} f={N.weiss} o={0.7} />
    </g>
  )
}

/* ---------------- Felsen, Mangroven, Stege ---------------- */

const stein = (x: number, y: number, r: number, saat: number) => {
  const p = reihe(7, (i) => { const w = (i / 7) * 6.283 + zufall(saat + i) * 0.5; const q = r * (0.82 + zufall(saat * 2 + i) * 0.3); return [x + Math.cos(w) * q, y + Math.sin(w) * q * 0.72] })
  return p
}
const vieleck = (p: number[][]) => 'M' + p.map(([a, b]) => `${z(a)} ${z(b)}`).join('L') + 'z'
/** Steinschüttung: Blöcke mit heller Oberseite rechts und dunkler Unterseite */
export function Steinwurf({ steine, saat = 1, s = FELS, gischt }: { steine: [number, number, number][]; saat?: number; s?: typeof FELS; gischt?: boolean }) {
  const l = steine.map(([x, y, r], i) => ({ x, y, r, p: stein(x, y, r, saat + i * 3.7) }))
  return (
    <g>
      {gischt && <Fl d={l.map(({ x, y, r }, i) => fleck(x - r * 1.3, y + r * 0.3, r * 2.6, r * 0.8, saat + i, 9)).join('')} f={N.weiss} />}
      {l.map(({ x, y, r, p }, i) => (
        <g key={i}>
          <path d={vieleck(p)} fill={i % 3 === 1 ? ton(s.grund, -0.03) : s.grund} />
          <path d={vieleck([...p.filter((q) => q[1] > y - r * 0.1), [x + r * 0.1, y + r * 0.12]])} fill={s.schatten} />
          <path d={vieleck([[x - r * 0.3, y - r * 0.62], [x + r * 0.42, y - r * 0.62], [x + r * 0.86, y - r * 0.12], [x + r * 0.2, y - r * 0.12]])} fill={s.licht} />
        </g>
      ))}
    </g>
  )
}

/** Mangrove: Stelzwurzeln im Wasser, niedrige breite Krone */
export function Mangrove({ g = 1, saat = 1 }: { g?: number; saat?: number }) {
  return (
    <g transform={`scale(${g})`}>
      <Fl d="M-26 3q26 -5 54 0q-26 5 -54 0z" f={MEER.tief} o={0.6} />
      <Li d="M0 -22Q-6 -10 -17 3M0 -20Q-3 -8 -8 4M1 -22Q8 -10 18 2M1 -20Q5 -8 9 4M0 -16V4M-5 -10Q-10 -8 -13 4M7 -10Q12 -8 14 4" f={HOLZ.schatten} b={2} rund />
      <Li d="M1.6 -22Q8.6 -10 18.6 2M0.6 -16V4M1.4 -20Q5.6 -8 9.6 4" f={HOLZ.licht} b={0.8} rund />
      <Fl d={reihe(6, (i) => `M${-20 + i * 7.4} 4q2 -1.6 5 0q-2.4 1.4 -5 0z`).join('')} f={N.weiss} />
      <Krone saat={saat} s={LAUB_KUEHL} lappen={4} ballen={[[-13, -27, 13, 9], [14, -27, 14, 9], [1, -34, 15, 10]]} />
    </g>
  )
}

/* ---------------- Strand ---------------- */

/** Vorderkante des Sandes; am rechten und linken Ende läuft er bis hinter die Uferbefestigung zurück */
function Strand({ x0, x1, links, rechts }: { x0: number; x1: number; links: boolean; rechts: boolean }) {
  const vorn = (x: number, d = 0) => {
    let y = LINIE - 1 + Math.sin(x * 0.031) * 1.8 + Math.sin(x * 0.083) * 0.8 + d
    if (rechts) y -= weich(Math.min(1, Math.max(0, (x - (x1 - 190)) / 170))) * 21
    if (links) y -= weich(Math.min(1, Math.max(0, (x0 + 120 - x) / 120))) * 12
    return y
  }
  const n = Math.ceil((x1 - x0) / 12)
  const kante = (d: number) => reihe(n + 1, (i) => `L${z(x0 + ((x1 - x0) * i) / n)} ${z(vorn(x0 + ((x1 - x0) * i) / n, d))}`).join('')
  const flaeche = (d: number) => `M${x0} ${SAND - 1}${kante(d)}L${x1} ${SAND - 1}z`
  const streu = (schritt: number, saat: number, dichte: number) => reihe(Math.floor((x1 - x0) / schritt), (i) => ({ x: x0 + (i + zufall(i + saat) * 0.8) * schritt, r: zufall(i * 3 + saat), i })).filter((s) => zufall(s.i * 7 + saat) < dichte && vorn(s.x) > -4)
  const n2 = Math.ceil((x1 - x0) / 17)
  return (
    <g>
      {/* auslaufende Welle */}
      <path d={flaeche(6.4)} fill={mische(MEER.licht, N.glas, 0.55)} />
      <path d={`M${x0} ${SAND}` + reihe(n2, (i) => { const [a, b] = [x0 + ((x1 - x0) * i) / n2, x0 + ((x1 - x0) * (i + 1)) / n2]; return `${i ? '' : `L${z(a)} ${z(vorn(a, 3))}`}Q${z((a + b) / 2)} ${z(vorn((a + b) / 2, 5.4 + zufall(i) * 1.8))} ${z(b)} ${z(vorn(b, 3))}` }).join('') + `L${x1} ${SAND}z`} fill={N.weiss} />
      <path d={flaeche(2)} fill={NASS} />
      <path d={flaeche(-1.6)} fill={SANDF.schatten} />
      <path d={flaeche(-4)} fill={SANDF.grund} />
      <Fl d={reihe(Math.floor((x1 - x0) / 34), (i) => { const x = x0 + i * 34 + zufall(i) * 16; return `M${z(x)} ${z(SAND + 6 + zufall(i * 2) * 6)}q9 -2.6 18 0q-9 1 -18 0z` }).join('')} f={SANDF.licht} />
      <Fl d={re(x0, SAND - 1, x1 - x0, 2.2)} f={SANDF.schatten} />
      <Fl d={streu(9, 3, 0.8).map((s) => `M${z(s.x)} ${z(SAND + 4 + s.r * 13)}h1.3v0.8h-1.3z`).join('')} f={SANDF.schatten} />
      {/* Muscheln, Seesterne, Treibholz, Fußspuren, Strandwinde */}
      <Fl d={streu(64, 5, 0.7).map((s) => `M${z(s.x)} ${z(SAND + 12 + s.r * 6)}a2.6 2.4 0 0 1 5.2 0z`).join('')} f={N.weiss} />
      <Fl d={streu(143, 9, 0.8).map((s) => { const [a, b] = [s.x, SAND + 11 + s.r * 6]; return reihe(10, (i) => { const w = -1.57 + (i * Math.PI) / 5; const q = i % 2 ? 1.4 : 3.2; return `${i ? 'L' : 'M'}${z(a + Math.cos(w) * q)} ${z(b + Math.sin(w) * q * 0.8)}` }).join('') + 'z' }).join('')} f={P.terra.licht} />
      <Fl d={streu(310, 14, 0.8).map((s) => `M${z(s.x)} ${z(SAND + 14)}q12 -4 26 -1.4l5 -3l-1 3.6l3 1.4q-18 1 -33 1.6z`).join('')} f={HOLZ.licht} />
      <Fl d={streu(310, 14, 0.8).map((s) => `M${z(s.x)} ${z(SAND + 14)}q18 0.6 33 -1l0 0.8q-18 1.4 -33 1.4z`).join('')} f={HOLZ.schatten} />
      <Fl d={streu(118, 23, 0.6).map((s) => reihe(5, (i) => `M${z(s.x + i * 5)} ${z(SAND + 15 - (i % 2) * 2.4)}h2.2v1h-2.2z`).join('')).join('')} f={SANDF.tief} o={0.6} />
      <Fl d={streu(74, 31, 0.6).map((s) => graeser(s.x, s.x + 15, SAND + 3.4, 8, s.i, 0.9)).join('')} f={LAUB.grund} />
      <Fl d={streu(74, 31, 0.6).map((s) => graeser(s.x + 2, s.x + 14, SAND + 3.8, 6, s.i + 4, 0.5)).join('')} f={LAUB.licht} />
    </g>
  )
}

/* ---------------- Kai ---------------- */

const Poller = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <Fl d="M-6 0.4h12l-3 1.6h-12z" f="#2c3a3a" o={0.25} />
    <Fl d="M-3 0v-6.4h6V0z" f={EISEN.grund} />
    <Fl d="M-3 0v-6.4h1.8V0z" f={EISEN.dunkel} />
    <Fl d="M-4.8 -6h9.6q0.8 -3.4 -2 -3.8h-5.6q-2.8 0.4 -2 3.8z" f={EISEN.licht} />
    <Fl d="M-4.4 -8q0.4 -1.6 1.6 -1.8h5.6q1.4 0.2 1.8 1.4z" f={EISEN.kante} />
  </g>
)

function Kai({ x0, x1, anfang, ende }: { x0: number; x1: number; anfang: boolean; ende: boolean }) {
  const b = x1 - x0
  const oben = -7
  const S = stufen(ton(BETON.grund, 0.03))
  return (
    <g>
      {/* Spiegelung der Mauer im Wasser */}
      <Fl d={re(x0 - (anfang ? 5 : 0), LINIE, b + (anfang ? 5 : 0), 9)} f={MEER.tief} o={0.62} />
      <Fl d={reihe(Math.floor(b / 26), (i) => re(x0 + i * 26 + zufall(i) * 8, LINIE + 9, 15, 1.4)).join('')} f={MEER.tief} o={0.5} />
      {/* Stirnwand am Anfang bzw. Ende */}
      {anfang && <Fl d={`M${x0} ${oben}v${LINIE - oben}h-7V${SAND + 4}L${x0} ${oben}z`} f={S.dunkel} />}
      <Fl d={re(x0, oben, b, LINIE - oben)} f={S.tief} />
      <Fl d={re(x0, oben, b, 2.6)} f={S.grund} />
      <Fl d={re(x0, oben + 2.6, b, 1)} f={S.dunkel} />
      <Fl d={re(x0, LINIE - 3.4, b, 3.4)} f={mische(S.dunkel, P.gruen.schatten, 0.5)} />
      <Fl d={reihe(Math.floor(b / 9), (i) => re(x0 + i * 9 + zufall(i) * 5, LINIE - 4.6 - zufall(i * 3) * 1.6, 4, 2)).join('')} f={mische(S.dunkel, P.gruen.schatten, 0.5)} />
      <Fl d={reihe(Math.floor(b / 46), (i) => re(x0 + 23 + i * 46, oben + 3, 0.8, 9)).join('')} f={S.dunkel} />
      <Fahnen l={reihe(Math.floor(b / 70), (i): [number, number, number, number] => [x0 + 30 + i * 70 + zufall(i) * 20, oben + 3, 5, 7])} auf={S.dunkel} o={0.5} />
      {/* Betonfläche */}
      <Fl d={re(x0, SAND - 1, b, oben - SAND + 1)} f={S.licht} />
      <Fl d={re(x0, SAND - 1, b, 2.2)} f={S.schatten} />
      <Fl d={reihe(Math.floor(b / 46), (i) => `M${x0 + 26 + i * 46} ${SAND}h0.8l-3.4 ${oben - SAND}h-0.8z`).join('')} f={S.schatten} />
      <Fl d={reihe(Math.ceil(b / 92), (i) => { const w = Math.min(43, x1 - x0 - i * 92 - 26); return w > 4 ? `M${x0 + 27 + i * 92} ${SAND + 1.4}h${z(w)}l-3 ${oben - SAND - 2}h${z(-w)}z` : '' }).join('')} f={mische(S.licht, S.grund, 0.45)} />
      <Fl d={reihe(Math.floor(b / 14), (i) => re(x0 + i * 14 + 2, oben - 3.4, 7, 1.8)).join('')} f={O.licht} />
      <Fl d={re(x0, oben - 0.4, b, 1.2)} f={S.kante} />
      {/* Fender, Leitern */}
      {reihe(Math.floor((b - 20) / 62), (i) => {
        const x = x0 + 34 + i * 62
        return (
          <g key={i}>
            <Li d={`M${x} ${oben + 1}v5`} f={EISEN.grund} b={0.8} />
            <circle cx={x - 1.2} cy={oben + 9} r="4.8" fill={S.dunkel} opacity="0.6" />
            <circle cx={x} cy={oben + 8} r="4.6" fill={EISEN.dunkel} />
            <circle cx={x} cy={oben + 8} r="2" fill={S.tief} />
            <path d={`M${x + 0.6} ${oben + 3.6}a4.6 4.6 0 0 1 3.8 3.4l-1 0.3a3.6 3.6 0 0 0 -2.9 -2.7z`} fill={EISEN.kante} />
          </g>
        )
      })}
      {reihe(Math.floor(b / 250), (i) => (
        <g key={i} transform={`translate(${x0 + 66 + i * 250} ${oben})`}>
          <Li d="M-3 -4v17M3 -4v17M-3 0h6M-3 3.4h6M-3 6.8h6M-3 10.2h6" f={O.schatten} b={1.2} />
          <Li d="M3.4 -4v17" f={O.kante} b={0.6} />
        </g>
      ))}
      {reihe(Math.floor((b - 10) / 88), (i) => <Poller key={i} x={x0 + 18 + i * 88} y={oben - 3} />)}
      {/* Fracht und Tau */}
      {reihe(Math.floor((b - 60) / 176), (i) => {
        const x = x0 + 62 + i * 176
        return (
          <g key={i} transform={`translate(${x} ${oben - 4})`}>
            <Fl d="M-13 1h29l-5 2h-29z" f="#2c3a3a" o={0.22} />
            <Fl d={re(-10, -10, 13, 10) + re(4, -7, 10, 7)} f={HOLZ.licht} />
            <Fl d={re(-10, -10, 3, 10) + re(4, -7, 2.4, 7) + re(-10, -5.4, 13, 0.8) + re(4, -3.8, 10, 0.7)} f={HOLZ.schatten} />
            <Fl d={re(-10, -10, 13, 1.2) + re(4, -7, 10, 1)} f={HOLZ.kante} />
            <Li d="M21 -1.6a5 2 0 1 0 10 0a5 2 0 1 0 -10 0M22 -2.8a4 1.6 0 1 0 8 0a4 1.6 0 1 0 -8 0" f={O.licht} b={1.1} />
          </g>
        )
      })}
      {ende && <Fl d={re(x1 - 2, SAND, 2, LINIE - SAND)} f={S.dunkel} />}
    </g>
  )
}

/* ---------------- Straßenrand ohne Meer ---------------- */

/** Gehweg, Grünstreifen, niedrige Steinmauer mit Pflanzen; rechts/links als Landzunge auslaufend, wenn Wasser folgt */
function Strassenrand({ x0, x1, unten, links, rechts, mitte }: { x0: number; x1: number; unten: number; links: boolean; rechts: boolean; mitte: number }) {
  const S = stufen(ton(P.creme.schatten, 0.05, 0.62))
  const u = unten + 6
  const b = x1 - x0
  // Böschung zum Wasser: geschwungen, unten weiter zurückgesetzt
  const re1 = rechts ? `L${x1} ${SAND + 6}q-6 9 -24 14q-20 5 -30 18q-12 ${z((u - 16) * 0.4)} -46 ${z(u - 16)}` : `L${x1} ${u}`
  const li1 = links ? `L${x0 + 100} ${u}q-34 ${z(-(u - 16) * 0.6)} -46 ${z(-(u - 16))}q-10 -13 -30 -18q-18 -5 -24 -14z` : `L${x0} ${u}z`
  const land = `M${x0} ${MAUER}H${x1}${re1}${li1}`
  const id = `rand-${Math.round(x0)}`
  const [a, e] = [x0 + (links ? 60 : 0), x1 - (rechts ? 74 : 0)]
  const w = e - a
  return (
    <g>
      {[0, 1].map((i) => (i ? links : rechts) && (
        <g key={i} fill="none" strokeLinecap="round">
          <path d={`M${i ? `${x0 + 100} ${u}` : `${x1} ${SAND + 6}`}${i ? li1.slice(li1.indexOf('q')).replace('z', '') : re1.slice(re1.indexOf('q'))}`} transform="translate(0 4)" stroke={N.weiss} strokeWidth="9" />
          <path d={`M${i ? `${x0 + 100} ${u}` : `${x1} ${SAND + 6}`}${i ? li1.slice(li1.indexOf('q')).replace('z', '') : re1.slice(re1.indexOf('q'))}`} stroke={NASS} strokeWidth="6" />
        </g>
      ))}
      <clipPath id={id}><path d={land} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <Fl d={re(x0, MAUER, b, u - MAUER)} f={GRAS.grund} />
        <Fl d={reihe(Math.ceil(b / 80), (i) => `M${x0 + i * 80} ${z(12 + zufall(i) * 6)}q40 -7 80 0v5q-40 -7 -80 0zM${x0 + i * 80 - 30} ${z(34 + zufall(i + 3) * 6)}q40 -8 84 0v6q-40 -7 -84 0z`).join('')} f={GRAS.licht} />
        <Fl d={`M${x0} 56` + reihe(Math.ceil(b / 90), () => 'q22 -7 45 -2t45 2').join('') + `V${u}H${x0}z`} f={GRAS.schatten} />
        <Fl d={graeser(x0, x1, 10, 6, 3, 0.16) + graeser(x0, x1, 26, 7, 5, 0.18) + graeser(x0, x1, 44, 8, 9, 0.2)} f={GRAS.schatten} />
        <Fl d={graeser(x0, x1, 18, 6, 13, 0.14) + graeser(x0, x1, 36, 7, 15, 0.14)} f={GRAS.kante} />
        <Fl d={reihe(Math.floor(b / 8), (i) => { const [x, y] = [x0 + i * 8 + zufall(i) * 7, 6 + zufall(i * 3) * 44]; return zufall(i * 5) < 0.5 ? `M${z(x)} ${z(y)}a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0 -2.2 0z` : '' }).join('')} f={P.ocker.licht} />
        <Fl d={reihe(Math.floor(b / 11), (i) => { const [x, y] = [x0 + i * 11 + zufall(i + 9) * 7, 8 + zufall(i * 4) * 42]; return zufall(i * 6) < 0.4 ? `M${z(x)} ${z(y)}a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z` : '' }).join('')} f={N.weiss} />
      </g>
      {/* Gehweg und Bordstein */}
      <Fl d={re(x0, MAUER, b, 2)} f={BETON.kante} />
      <Fl d={re(x0, MAUER + 2, b, 1.2)} f={BETON.schatten} />
      <Fl d={re(x0, MAUER + 3.2, b, 15)} f={S.grund} />
      <Fl d={re(x0, MAUER + 10.4, b, 0.6) + reihe(Math.ceil(b / 17), (i) => `M${x0 + i * 17} ${MAUER + 3.2}h0.7l-5 15h-0.7z`).join('')} f={S.schatten} />
      <Fl d={reihe(Math.ceil(b / 17), (i) => (zufall(i * 2.9) < 0.3 ? `M${x0 + i * 17 + 0.4} ${MAUER + 3.2}h16.4l-2.2 7.2h-16.4z` : '')).join('')} f={S.licht} />
      <Fl d={re(x0, MAUER + 18.2, b, 1.2)} f={S.kante} />
      <Fl d={re(x0, MAUER + 19.4, b, 1.6)} f={S.tief} />
      {/* Hecke und Mäuerchen */}
      {reihe(Math.floor(w / 118), (i) => {
        const x = a + 14 + i * 118 + zufall(i + 2) * 20
        // Abwechslung: Mäuerchen mit Hecke, Bank unter freiem Himmel, Blumenbeet
        if (i % 4 === 1) return (
          <g key={i} transform={`translate(${x + 40} 0)`}>
            <g transform="translate(0 14)"><Bank b={34} /></g>
            <g transform="translate(-34 13)"><Busch b={24} h={15} saat={i + 30} bluete={P.ocker.licht} /></g>
            <g transform="translate(38 14)"><Busch b={28} h={17} saat={i + 31} s={LAUB_KUEHL} /></g>
          </g>
        )
        if (i % 4 === 3) return (
          <g key={i} transform={`translate(${x + 44} 11)`}>
            <ellipse cx="0" cy="2" rx="46" ry="6.4" fill={P.holz.schatten} />
            <ellipse cx="1" cy="1.2" rx="43" ry="5" fill={P.holz.grund} />
            {[-30, -10, 12, 32].map((d, k) => <g key={d} transform={`translate(${d} ${3 - (k % 2) * 2})`}><Busch b={22} h={12} saat={i * 5 + k} bluete={[P.rot.licht, N.weiss, P.ocker.licht, P.blau.licht][k]} /></g>)}
          </g>
        )
        return (
          <g key={i}>
            <g transform={`translate(${x + 24} 6)`}><Busch b={46} h={15} saat={i + 4} bluete={[P.rot.licht, N.weiss, P.ocker.licht][i % 3]} /></g>
            <g transform={`translate(${x + 62} 7)`}><Busch b={40} h={13} saat={i + 9} s={LAUB_KUEHL} /></g>
            <Fl d={re(x, 5, 92, 9)} f={STEIN.schatten} />
            <Steine felder={[[x + 0.4, 5.6, 91, 8]]} saat={i + 21} s={STEIN} bs={8} hs={3} dichte={0.85} fuge={0.5} />
            <Fl d={re(x - 2, 3, 96, 2.8)} f={STEIN.licht} />
            <Fl d={re(x - 2, 3, 96, 0.9)} f={STEIN.kante} />
            <Fl d={graeser(x - 2, x + 94, 15, 6, i, 0.5)} f={GRAS.tief} />
          </g>
        )
      })}
      <g transform={`translate(${mitte - 160} -8)`}><Verkehrsschild art="kinder" /></g>
      <g transform={`translate(${mitte + 132} -9)`}><Tonne /></g>
      <g transform={`translate(${mitte + 178} -9)`}><Bank /></g>
      <g transform={`translate(${mitte - 118} -9)`}><Hydrant /></g>
      {rechts && (
        <g>
          <g transform={`translate(${x1 - 92} 26)`}><Banane h={42} saat={4} /></g>
          <g transform={`translate(${x1 - 14} ${SAND + 13})`}><Busch b={34} h={14} saat={3} /></g>
          <Fl d={graeser(x1 - 34, x1 + 22, SAND + 15, 9, 4, 0.7)} f={LAUB.grund} />
          <Steinwurf saat={5} steine={[[x1 - 84, 44, 9], [x1 - 70, 33, 8], [x1 - 54, 21, 10], [x1 - 38, 15, 8], [x1 - 20, 7, 9], [x1 - 5, 0, 7], [x1 - 60, 32, 6], [x1 - 28, 14, 6], [x1 - 100, 66, 11], [x1 - 88, 56, 7]]} />
        </g>
      )}
      {links && <Steinwurf saat={8} steine={[[x0 + 84, 44, 9], [x0 + 70, 33, 8], [x0 + 54, 21, 10], [x0 + 38, 15, 8], [x0 + 20, 7, 9], [x0 + 5, 0, 7]]} />}
    </g>
  )
}

/* ---------------- Übergang Strand → Kai ---------------- */

/** g = Grenze. Sand wird schmal, dann Steinschüttung, Bootsrampe, Stirnseite des Kais; davor ein Wellenbrecher mit Leuchtfeuer. */
function StrandZuKai({ g }: { g: number }) {
  const S = stufen(ton(BETON.grund, 0.02))
  const schuettung = reihe(26, (i): [number, number, number] => {
    const r = Math.floor(i / 9)
    const x = g - 92 + (i % 9) * 11.6 + r * 5
    return [x + zufall(i) * 3, -13 + r * 8.2 + zufall(i * 3) * 2 - Math.max(0, (g - 62 - x) * 0.16), 7.6 + zufall(i * 5) * 2]
  })
  return (
    <g>
      {/* Ufermauer aus Naturstein hinter der Schüttung */}
      <Fl d={re(g - 104, SAND - 1, 190, 15)} f={STEIN.schatten} />
      <Steine felder={[[g - 104, SAND + 1.6, 190, 12]]} saat={12} s={STEIN} bs={8} hs={3.2} dichte={0.85} fuge={0.5} />
      <Fl d={re(g - 106, SAND - 1.6, 180, 2.8)} f={STEIN.kante} />
      <Fl d={re(g - 106, SAND + 1.2, 180, 1)} f={STEIN.tief} />
      <Steinwurf steine={schuettung} saat={3} gischt />
      <Fl d={graeser(g - 100, g - 40, SAND + 4, 7, 5, 0.4)} f={LAUB.grund} />
      {/* Bootsrampe */}
      <Fl d={`M${g + 22} ${SAND - 1}h46l-10 34h-46z`} f={S.grund} />
      <Fl d={`M${g + 22} ${SAND - 1}h5l-10 34h-5z`} f={S.kante} />
      <Fl d={`M${g + 68} ${SAND - 1}l-10 34h-5l10 -34z`} f={S.tief} />
      <Fl d={reihe(7, (i) => `M${z(g + 25.4 - i * 1.3)} ${SAND + 3 + i * 4.4}h36l-0.4 1.2h-36z`).join('')} f={S.schatten} />
      <Fl d={`M${z(g + 17)} ${SAND + 24}h46l-2.7 9h-46z`} f={mische(S.schatten, P.gruen.schatten, 0.35)} />
      <Fl d={`M${g + 8} ${LINIE + 5}q6 -3 12 -0.6q7 2 13 -0.4q7 -2 13 0.6q7 1.8 14 -0.6l2 2.6q-26 3.4 -55 0.8z`} f={N.weiss} />
      {/* Beiboot auf der Rampe */}
      <g transform={`translate(${g + 40} ${SAND + 15}) rotate(-7)`}>
        <path d="M-17 -6H17q-3 8 -9 9H-9q-6 -1 -8 -9z" fill={P.blau.grund} />
        <path d="M-17 -6H17l-0.6 2H-16.4z" fill={N.weiss} />
        <path d="M-17 -6h6q0 6 4 9h-2q-6 -1 -8 -9z" fill={P.blau.schatten} />
        <Fl d={re(-9, -8, 5, 2) + re(3, -8, 5, 2)} f={HOLZ.licht} />
      </g>
    </g>
  )
}

/** Liegt weiter vorn als Strand und Kai, deshalb eigene Zeichnung zum Schluss */
function Wellenbrecher({ g }: { g: number }) {
  return (
    <g>
      <g transform={`translate(${g - 128} 17)`}><Mangrove saat={2} g={0.92} /></g>
      <g transform={`translate(${g - 92} 24)`}><Mangrove saat={6} g={0.74} /></g>
      <Steinwurf saat={11} gischt steine={[...reihe(11, (i): [number, number, number] => [g - 34 + i * 12, 45 + zufall(i) * 3, 8.6 + zufall(i * 2) * 2.4]), ...reihe(9, (i): [number, number, number] => [g - 26 + i * 12.6, 38 + zufall(i + 5) * 2.4, 7 + zufall(i * 4) * 2])]} />
      {/* Leuchtfeuer */}
      <g transform={`translate(${g - 20} 35)`}>
        <Fl d={re(-6, -3, 12, 5)} f={BETON.licht} />
        <Fl d="M-4 -3l1 -22h6l1 22z" f={N.weiss} />
        <Fl d="M-3.7 -10l0.3 -7h6.8l0.3 7z" f={P.rot.grund} />
        <Fl d="M-4 -3l1 -22h1.8l-0.8 22z" f={ton(P.creme.schatten, -0.05)} o={0.8} />
        <Fl d={re(-4.4, -27, 8.8, 2)} f={EISEN.grund} />
        <Fl d={re(-2.4, -32, 4.8, 5)} f={LAMPE} />
        <Fl d="M-3.8 -32h7.6l-3.8 -3.6z" f={P.rot.schatten} />
      </g>
      {[[44, 30, 1], [58, 33, -1]].map(([d, y, v]) => (
        <g key={d} transform={`translate(${g + d} ${y}) scale(${v} 1)`}>
          <path d="M-5 -4q2 -3 6 -2.6q1 -2.4 3 -1.8l1.8 1l-1.8 0.6q0 4 -4 4.4q-4 0.2 -7.4 -0.6z" fill={N.weiss} />
          <path d="M-7.4 -3q4 -2.4 8 -1.4q-2 2.4 -8 1.4z" fill={BLECH.schatten} />
          <Li d="M0 -2.6v2.8M1.6 -2.8v2.8" f={O.grund} b={0.6} />
        </g>
      ))}
      {/* Boote und Bojen über die Grenze hinweg */}
      <g transform={`translate(${g + 116} 27) scale(0.86)`}><Kutter /></g>
      <g transform={`translate(${g + 6} 72)`}><Bangka f={P.blau.grund} dach leute={1} /></g>
      {[[-168, 52, P.rot.grund], [-92, 58, P.ocker.grund], [104, 57, P.rot.grund], [172, 50, P.gruen.schatten]].map(([d, y, f]) => (
        <g key={d} transform={`translate(${g + (d as number)} ${y})`}><Boje f={f as string} g={0.9} /></g>
      ))}
    </g>
  )
}

/* ---------------- Motive je Ort ---------------- */

const MOTIVE: Record<string, (x: number) => ReactNode> = {
  Arevalo: (x) => (
    <>
      {/* Netze zum Trocknen, Kinder im Sand */}
      <g transform={`translate(${x - 118} -7)`}>
        <Li d="M-20 0v-17M20 0v-17M0 0v-15" f={HOLZ.grund} b={1.6} />
        <path d="M-21 -16q10 5 21 1q11 5 21 -1q-1 9 -5 12q-8 -3 -16 1q-9 -4 -17 -1z" fill={P.petrol.licht} opacity="0.75" />
        <Li d="M-20 -13q10 5 20 1q10 5 20 -1M-19 -9q10 4 19 1q10 4 18 -1M-15 -15l4 11M-7 -13l1 9M7 -13l-1 10M14 -14l-4 11" f={P.petrol.schatten} b={0.4} />
        <Fl d={reihe(5, (i) => re(-17 + i * 8, -16.4 + (i % 2) * 2, 2.6, 2.6)).join('')} f={P.ocker.licht} />
      </g>
      <Mensch x={x - 72} y={-2} hemd={P.rot.licht} hose={P.blau.schatten} g={0.82} pose="geht" saat={1} />
      <Mensch x={x + 74} y={-4} hemd={P.petrol.licht} hose={P.ocker.schatten} g={0.78} pose="winkt" saat={2} haar="lang" />
      <g transform={`translate(${x - 22} 37)`}><Bangka f={P.rot.grund} leute={2} name="ANGELINE" /></g>
      <g transform={`translate(${x + 146} 25) scale(0.84)`}><Bangka f={P.petrol.grund} streifen={P.rot.licht} leute={0} /></g>
    </>
  ),
  Lapuz: (x) => (
    <>
      <g transform={`translate(${x + 212} -11)`}><Hafenkran /></g>
      <Li d={`M${x - 140} 38Q${x - 146} 12 ${x - 158} -14M${x + 132} 24Q${x + 136} 4 ${x + 106} -14`} f={O.licht} b={1.3} />
      <Mensch x={x + 62} y={-9} hemd={P.ocker.licht} hose={P.blau.schatten} haar="kappe" pose="winkt" saat={0} />
      <g transform={`translate(${x + 4} 66)`}><Frachter /></g>
    </>
  ),
}

/* ---------------- alles zusammen ---------------- */

export function Uferlauf({ halte, von, bis, unten }: { halte: Uferhalt[]; von: number; bis: number; unten: number }) {
  const g = halte.slice(1).map((h, i) => (h.x + halte[i].x) / 2)
  const art = (i: number): Ufer => halte[Math.max(0, Math.min(halte.length - 1, i))].ufer
  const teil = halte.map((h, i) => ({ h, x0: i ? g[i - 1] : von, x1: i < g.length ? g[i] : bis }))
  // Lage im Hafen (ruhiges Wasser) ab dem Kai
  const ruhig = (x: number) => { const i = g.findIndex((q) => x < q); return art(i < 0 ? halte.length - 1 : i) === 'kai' }
  return (
    <g>
      <Wasser von={von} bis={bis} unten={unten} ruhig={ruhig} />
      {/* Bordstein und schmaler Randstreifen zwischen Fahrbahn und Ufer, über alle Uferarten durchgehend */}
      <Fl d={re(von, MAUER, bis - von, 8)} f={BETON.grund} />
      <Fl d={re(von, MAUER, bis - von, 1.6)} f={BETON.kante} />
      <Fl d={re(von, MAUER + 1.6, bis - von, 1.2) + reihe(Math.floor((bis - von) / 22), (i) => re(von + i * 22, MAUER, 0.7, 6)).join('')} f={BETON.schatten} />
      {teil.map((t, i) => t.h.ufer === 'strand' && <Strand key={i} x0={i && art(i - 1) === null ? t.x0 - 60 : t.x0} x1={i < g.length && art(i + 1) === 'kai' ? t.x1 - 20 : t.x1} links={i > 0 && art(i - 1) !== 'strand'} rechts={i < g.length && art(i + 1) === 'kai'} />)}
      {teil.map((t, i) => t.h.ufer === null && <Strassenrand key={i} x0={t.x0} x1={t.x1} unten={unten} mitte={t.h.x} links={i > 0 && art(i - 1) !== null} rechts={i < g.length && art(i + 1) !== null} />)}
      {g.map((x, i) => art(i) === 'strand' && art(i + 1) === 'kai' && <StrandZuKai key={i} g={x} />)}
      {teil.map((t, i) => t.h.ufer === 'kai' && <Kai key={i} x0={i ? t.x0 + 74 : t.x0} x1={t.x1} anfang={i > 0 && art(i - 1) !== 'kai'} ende={false} />)}
      {teil.map((t, i) => <g key={i}>{MOTIVE[t.h.ort]?.(t.h.x)}</g>)}
      {g.map((x, i) => art(i) === 'strand' && art(i + 1) === 'kai' && <Wellenbrecher key={i} g={x} />)}
    </g>
  )
}
export { BLECH }
