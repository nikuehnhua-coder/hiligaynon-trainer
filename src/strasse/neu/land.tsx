// Landschaft der Provinz: Felder, Kanal, Haine, Teiche. Jedes Stück ist `b` breit, Fußlinie y = 0 (Straßenrand), Felder
// ziehen sich bis etwa −40 nach hinten. Mitte bei x = 0, Licht von oben rechts (Regeln: STIL.md).
import { NurTag } from './spaet'
import type { ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { BAMBUS, BETON, blatt, Fl, HOLZ, INNEN, Li, re, reihe, stufen, z, zufall } from '../bauten/teile'
import { MEER } from './boote'
import { Bambus, Bambuszaun, Carabao, Huhn, JUNGREIS, NipaTraufe, REIS, Reiher, Schatten, Ziege } from './dorfleben'
import { Banane, Baum, Busch, graeser, GRAS, LAUB, LAUB_KUEHL, LAUB_WARM, Mensch, Palme } from './natur'
import { ERDE } from './strasse'

export const TEICH = stufen(mische(MEER.licht, P.gruen.grund, 0.34))
const FLUT = stufen(mische(MEER.licht, P.creme.grund, 0.36))
export const FELD_H = 40

/** Wiesenboden hinter der Zeile: fester Rand unten, oben ausgefranst in Büschen */
export function Wiese({ x0, x1, h = 34, saat = 1 }: { x0: number; x1: number; h?: number; saat?: number }) {
  const n = Math.max(8, Math.ceil((x1 - x0) / 5))
  const d = (x1 - x0) / n
  // an beiden Enden fällt die Wiese rund ab, damit nirgends eine senkrechte Kante steht
  const kante = (f: number, k: number) => (x: number) => { const t = Math.max(0, Math.min(1, Math.min(x - x0, x1 - x) / 20)); return -h * f * (0.52 + 0.48 * Math.sqrt(1 - (1 - t) ** 2)) - (Math.sin(x * 0.11 + saat + k) + Math.sin(x * 0.27 + saat * 2 + k)) * 1.3 }
  const lage = (f: number, k: number) => `M${z(x0)} 0` + reihe(n + 1, (i) => `L${z(x0 + i * d)} ${z(kante(f, k)(x0 + i * d))}`).join('') + 'V0z'
  const g = Math.ceil((x1 - x0) / 30)
  const w = (x1 - x0) / g
  return (
    <g>
      <Fl d={lage(1, 0)} f={GRAS.schatten} />
      <Fl d={lage(0.72, 2)} f={GRAS.grund} />
      <Fl d={reihe(g, (i) => (i && i < g - 1 ? `M${z(x0 + i * w)} ${z(-h * 0.36 + zufall(i + saat) * 6)}q${z(w * 0.5)} -5 ${z(w)} 0v3q${z(-w * 0.5)} -4 ${z(-w)} 0z` : '')).join('')} f={GRAS.licht} />
      <Fl d={graeser(x0 + 12, x1 - 12, -h * 0.8, 6, saat, 0.4) + graeser(x0, x1, -h * 0.3, 7, saat + 3, 0.3) + graeser(x0 - 3, x0 + 6, 0.4, 9, saat + 6, 0.9) + graeser(x1 - 6, x1 + 3, 0.4, 9, saat + 8, 0.9)} f={GRAS.tief} />
      <Fl d={graeser(x0 + 6, x1 - 6, -h * 0.5, 6, saat + 5, 0.3) + graeser(x0 - 2, x0 + 8, 0.6, 6, saat + 9, 0.7) + graeser(x1 - 8, x1 + 2, 0.6, 6, saat + 11, 0.7)} f={GRAS.kante} />
    </g>
  )
}

/** Büschelreihe einer Pflanzung; `y` darf geschwungen sein */
const buendel = (b: number, y: number | ((x: number) => number), h: number, d: number, saat: number, schmal = 0) => {
  const n = Math.floor((b - schmal * 2) / d)
  return reihe(n, (i) => {
    const x = -b / 2 + schmal + (i + 0.5) * ((b - schmal * 2) / n) + (zufall(saat + i) - 0.5) * d * 0.3
    const v = typeof y === 'number' ? y : y(x)
    return `M${z(x - 0.5)} ${z(v)}L${z(x - h * 0.34)} ${z(v - h * 0.8)}L${z(x - 0.1)} ${z(v - h * 0.5)}L${z(x + 0.2)} ${z(v - h)}L${z(x + 0.5)} ${z(v - h * 0.5)}L${z(x + h * 0.36)} ${z(v - h * 0.76)}L${z(x + 0.6)} ${z(v)}z`
  }).join('')
}
type Lauf = (x: number) => number
const band = ([l, r]: readonly [number, number], o: Lauf, u: Lauf) => {
  const n = Math.max(8, Math.round((r - l) / 6))
  const p = (i: number) => l + ((r - l) * i) / n
  return reihe(n + 1, (i) => `${i ? 'L' : 'M'}${z(p(i))} ${z(o(p(i)))}`).join('') + reihe(n + 1, (i) => `L${z(p(n - i))} ${z(u(p(n - i)))}`).join('') + 'z'
}
/** Flaches Reisfeld: Dämme quer zur Blickrichtung, nach hinten enger; beide Seiten laufen gerade auf denselben Punkt weit hinten zu */
const REIHEN = [0, -9.5, -16.4, -21.2, -24.6]
const reihenGrenze = (k: number, saat: number): Lauf => (x) => REIHEN[k] + (k ? (Math.sin(x * 0.021 + saat * 1.7 + k * 2.1) * 0.9 + Math.sin(x * 0.06 + saat + k) * 0.35) * (1 - k * 0.17) : 0)
const flur = (b: number, go: Lauf, gu: Lauf): { e: readonly [number, number]; o: Lauf; u: Lauf } => {
  const [yo, yu] = [go(0), gu(0)]
  const [aussen, innen] = [(b / 2 - 4) * (1 + yu / 88), (b / 2 - 4) * (1 + yo / 88)]
  const v = (x: number) => Math.max(0, Math.min(1, (aussen - Math.abs(x)) / (aussen - innen)))
  return { e: [-aussen, aussen], o: (x) => gu(x) + (go(x) - gu(x)) * v(x), u: gu }
}
/** Grund unter Feldern und Teichen: Wiese, die zu den Nachbarn hin abfällt */
const Feldgrund = ({ b, saat, h }: { b: number; saat: number; h: number }) => {
  const kante = (d: number, f: number): Lauf => (x) => { const t = Math.min(1, (b / 2 - Math.abs(x)) / (b * 0.22)); return -(Math.min(30, h * 0.8) + (h - Math.min(30, h * 0.8)) * t * t * (3 - 2 * t)) * f + d + Math.sin(x * 0.13 + saat) * 1.1 + Math.sin(x * 0.31 + saat * 2) * 0.7 }
  const e = [-b / 2, b / 2] as const
  return (
    <g>
      <Fl d={band(e, kante(0, 1), () => 0)} f={GRAS.schatten} />
      <Fl d={band(e, kante(3, 0.86), () => 0)} f={GRAS.grund} />
      <Fl d={graeser(-b / 2, b / 2, -Math.min(30, h * 0.8), 5, saat + 9, 0.5) + graeser(-b * 0.3, b * 0.3, -h + 2, 5, saat + 4, 0.6)} f={GRAS.schatten} />
    </g>
  )
}
/** Querdamm läuft auf einen gemeinsamen Punkt weit hinten zu */
const querdamm = (x: number, o: number, u: number, w: number) => { const f = (y: number) => x * (1 + y / 88); return `M${z(f(o) - w * 0.34)} ${z(o)}h${z(w * 0.68)}L${z(f(u) + w * 0.6)} ${z(u)}h${z(-w * 1.2)}z` }
/** Feldrain an beiden Enden: hohes Gras, Blumen, hier und da ein Busch in unterschiedlicher Tiefe; keine Säulen */
const Raine = ({ b, saat, h = 40 }: { b: number; saat: number; h?: number }) => (
  <g>
    {[-1, 1].map((v, k) => {
      const q = (i: number) => zufall(saat * 1.3 + i * 2.9 + k * 7)
      return (
        <g key={v}>
          {q(1) > 0.35 && <g transform={`translate(${z(v * (b / 2 - 8 - q(2) * 10))} ${z(-h * 0.76 + q(3) * 5)})`}><Busch b={17 + q(4) * 12} h={9 + q(5) * 6} saat={saat + k} s={q(6) > 0.5 ? LAUB : LAUB_WARM} /></g>}
          {[0.62, 0.38, 0.16].map((t, i) => <Fl key={t} d={graeser(v * (b / 2 - 5) - 6, v * (b / 2 - 5) + 6, -h * t, 5 + (1 - t) * 4, saat + i * 3 + k, 0.8)} f={[GRAS.schatten, LAUB.schatten, GRAS.licht][(i + saat) % 3]} />)}
          {q(7) > 0.45 && <Fl d={reihe(4, (i) => { const [x, y] = [v * (b / 2 - 7) + (q(i + 10) - 0.5) * 16, -h * (0.12 + q(i + 20) * 0.45)]; return `M${z(x - 1.2)} ${z(y)}a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0z` }).join('')} f={[N.weiss, P.ocker.licht, P.rot.licht][saat % 3]} />}
        </g>
      )
    })}
  </g>
)

/** Reisfeld mit Dämmen. jung: Setzlinge im Wasser; gruen: dichter Reis; reif: goldgelb mit Garben; flut: Wasserspiegel, Pflanzer */
export function Reisfeld({ b, art, saat = 1, leute, frei }: { b: number; art: 'jung' | 'gruen' | 'reif' | 'flut'; saat?: number; leute?: boolean; /** ohne eigenen Wiesengrund */ frei?: boolean }) {
  const sorten = { jung: ['jung', 'gruen', 'jung', 'gruen'], gruen: ['gruen', 'jung', 'gruen', 'flut'], reif: ['reif', 'reif', 'gruen', 'reif'], flut: ['flut', 'jung', 'flut', 'gruen'] }[art]
  return (
    <g>
      {!frei && <Feldgrund b={b} saat={saat} h={27} />}
      {[3, 2, 1, 0].map((k) => {
        const g = 1 - k * 0.2
        const [gu, go] = [reihenGrenze(k, saat), reihenGrenze(k + 1, saat)]
        const { e, o, u } = flur(b, (x) => go(x) + 1.1, (x) => gu(x) - (k ? 0 : 2.6))
        const w = e[1] - e[0]
        const mx = (e[0] + e[1]) / 2
        const m = sorten[k]
        const nass = m === 'jung' || m === 'flut'
        const s = m === 'reif' ? REIS : JUNGREIS
        const zeilen = nass ? 3 : 4
        const zw = (t: number) => (x: number) => o(x) + (u(x) - o(x)) * t
        const quer = [-0.72, 0.3, 1.1].map((q) => (q + (zufall(saat + k * 3) - 0.5) * 0.7) * b * 0.6)
        return (
          <g key={k}>
            {/* Damm rundum */}
            <Fl d={band([e[0] - 3 * g, e[1] + 3 * g], (x) => o(x) - 1.6 * g, (x) => u(x) + 2.6 * g)} f={mische(ERDE.grund, GRAS.schatten, 0.4)} />
            <Fl d={band([e[0] - 2.4 * g, e[1] + 2.4 * g], (x) => o(x) - 1.6 * g, (x) => u(x) + 0.8 * g)} f={GRAS.licht} />
            <Fl d={band(e, o, u)} f={nass ? FLUT.grund : m === 'reif' ? s.schatten : mische(s.schatten, GRAS.schatten, 0.3)} />
            {nass && <Fl d={band(e, o, zw(0.34))} f={FLUT.kante} />}
            {nass && <Fl d={band(e, zw(0.82), u)} f={mische(FLUT.schatten, LAUB_KUEHL.licht, 0.4)} />}
            {nass && <Fl d={reihe(Math.ceil(w / 34), (i) => { const x = e[0] + 8 + i * 34 + zufall(saat + i + k) * 12; return x < e[1] - 20 ? re(x, zw(0.4 + zufall(i + k) * 0.3)(x), 13, 0.7 * g) : '' }).join('')} f={N.weiss} o={0.7} />}
            {m !== 'flut' && reihe(zeilen, (r) => <g key={r} transform={`translate(${z(mx)} 0)`}><Fl d={buendel(w, (x) => zw((r + 1) / zeilen)(x + mx), (nass ? 3.4 : m === 'reif' ? 5.4 : 5) * g, (nass ? 4.6 : 2.9) * g, saat + r * 7 + k * 11, 3)} f={nass ? s.schatten : [s.grund, s.licht, s.grund, s.kante][(r + k) % 4]} /></g>)}
            {/* Dämme mit Gras */}
            {quer.map((x, i) => x > e[0] + 12 && x < e[1] - 12 && (
              <g key={i}>
                <Fl d={querdamm(x, o(x), u(x) + 1, 5 * g)} f={mische(ERDE.grund, GRAS.grund, 0.55)} />
                <Fl d={querdamm(x + 0.8 * g, o(x), u(x) + 1, 2.2 * g)} f={GRAS.licht} />
              </g>
            ))}
            <Fl d={reihe(Math.floor(w / 7), (i) => { const x = e[0] + i * 7 + zufall(saat + i + k) * 3; return zufall(saat + i * 3 + k) < 0.6 ? graeser(x, x + 3, u(x) + 1, 3.6 * g, i, 1) : '' }).join('')} f={GRAS.schatten} />
          </g>
        )
      })}
      {!frei && <Raine b={b} saat={saat} h={26} />}
      {art === 'reif' && reihe(Math.max(1, Math.floor(b / 58)), (i) => (
        <g key={i} transform={`translate(${z(-b / 2 + 24 + i * 58)} ${i % 2 ? -4 : -11.5}) scale(${i % 2 ? 1 : 0.8})`}>
          <Schatten b={15} />
          <Fl d="M-7 0q1 -7 3.6 -10h6.8q2.6 3 3.6 10z" f={REIS.grund} />
          <Fl d="M-7 0q1 -7 3.6 -10h2.2q-2.4 5 -2.4 10z" f={REIS.schatten} />
          <Fl d="M-6 -9l-1.6 -4.4l3 2l0.8 -3.4l2 3.2l2 -3.4l1.2 3.4l3 -2.6l-0.6 5.2z" f={REIS.kante} />
          <Fl d="M-4.4 -9.6h8.8l0.6 1.8h-10z" f={P.terra.grund} />
        </g>
      ))}
      {leute && (
        <NurTag>
          {[-0.28, -0.08, 0.22].map((q, i) => (
            <g key={q} transform={`translate(${z(b * q)} ${i === 2 ? -11.5 : -4}) scale(${i === 2 ? 0.8 : 0.95})`}>
              {/* gebückt beim Pflanzen */}
              <Fl d="M-2.4 0l0.4 -8h3.4l1 8h-1.8l-1 -5l-0.6 5z" f={[P.blau.schatten, P.petrol.schatten, P.holz.schatten][i]} />
              <path d="M-2.2 -7q-0.6 -5 3.6 -6.4q4 -0.6 6 2l-1.4 3q-3 -1 -4.4 2.4z" fill={[P.rot.licht, P.ocker.licht, P.petrol.licht][i]} />
              <Li d="M5.6 -10.4l1.6 7" f="#8f5c3c" b={1.3} rund />
              <path d="M3.6 -12.4l5.4 -3.4l4.4 5.8z" fill={BAMBUS.licht} />
              <path d="M3.6 -12.4l5.4 -3.4l1 1.2z" fill={BAMBUS.kante} />
            </g>
          ))}
        </NurTag>
      )}
      {!leute && saat % 2 === 0 && <g transform={`translate(${z(b * 0.18)} -4)`}><Reiher spiegel={saat % 4 === 0} g={0.9} /></g>}
      {!leute && saat % 3 === 0 && <g transform={`translate(${z(-b * 0.24)} -12)`}><Reiher g={0.68} /></g>}
    </g>
  )
}

/** Bewässerungskanal läuft auf die Straße zu; Steg oder Betonbrücke darüber */
export function Kanal({ b, saat = 1 }: { b: number; saat?: number }) {
  const w = Math.min(34, b * 0.5)
  return (
    <g>
      <Wiese x0={-b / 2} x1={b / 2} h={38} saat={saat} />
      <Fl d={`M${z(-w * 0.62)} 0L${z(-w * 0.2)} -25h${z(w * 0.34)}L${z(w * 0.62)} 0z`} f={BETON.schatten} />
      <Fl d={`M${z(-w * 0.46)} 0L${z(-w * 0.15)} -25h${z(w * 0.24)}L${z(w * 0.46)} 0z`} f={TEICH.grund} />
      <Fl d={`M${z(-w * 0.62)} 0L${z(-w * 0.2)} -25h${z(w * 0.05)}L${z(-w * 0.46)} 0z`} f={BETON.tief} />
      <Fl d={`M${z(w * 0.55)} 0L${z(w * 0.12)} -25h${z(w * 0.02)}L${z(w * 0.62)} 0z`} f={BETON.kante} />
      <Fl d={reihe(6, (i) => re(-w * 0.2 + zufall(i + saat) * w * 0.24, -4 - i * 3.4, w * (0.24 - i * 0.03), 0.8)).join('')} f={TEICH.kante} />
      {/* hinten verschwindet der Kanal zwischen Büschen */}
      <g transform={`translate(${z(-w * 0.34)} -21)`}><Busch b={24} h={12} saat={saat + 3} /></g><g transform={`translate(${z(w * 0.36)} -20)`}><Busch b={26} h={13} saat={saat + 6} s={LAUB_KUEHL} /></g><g transform={`translate(0 -23)`}><Busch b={22} h={9} saat={saat + 1} /></g>
      {/* vorn läuft das Wasser in einen gemauerten Durchlass unter der Straße */}
      <Fl d={`M${z(-w * 0.84)} 3v-6q0 -2.400 2.400 -2.400h${z(w * 1.68 - 4.8)}q2.400 0 2.400 2.400v6z`} f={BETON.grund} /><Fl d={`M${z(-w * 0.84)} -3q0 -2.400 2.400 -2.400h${z(w * 1.68 - 4.8)}q2.400 0 2.400 2.400v0.400h${z(-w * 1.68)}z`} f={BETON.kante} /><Fl d={`M${z(-w * 0.4)} 3q0 -6 ${z(w * 0.4)} -6t${z(w * 0.4)} 6z`} f={TEICH.tief} /><Fl d={`M${z(-w * 0.34)} 3q${z(w * 0.34)} -3 ${z(w * 0.68)} 0z`} f={TEICH.licht} />
      <g transform="translate(0 5)">
      {/* Brücke */}
      <Fl d={`M${z(-w * 0.72)} -19q${z(w * 0.7)} -7 ${z(w * 1.36)} 0v3q${z(-w * 0.66)} -7 ${z(-w * 1.36)} 0z`} f={saat % 2 ? HOLZ.licht : BETON.licht} />
      <Fl d={`M${z(-w * 0.72)} -16q${z(w * 0.7)} -7 ${z(w * 1.36)} 0v2.6q${z(-w * 0.66)} -7 ${z(-w * 1.36)} 0z`} f={saat % 2 ? HOLZ.schatten : BETON.tief} />
      <Li d={`M${z(-w * 0.66)} -19v-8M${z(-w * 0.2)} -21.6v-8M${z(w * 0.24)} -21.8v-8M${z(w * 0.6)} -19.4v-8`} f={BAMBUS.schatten} b={1.2} />
      <Li d={`M${z(-w * 0.7)} -26.6q${z(w * 0.68)} -7 ${z(w * 1.34)} 0`} f={BAMBUS.licht} b={1.2} />
      <Mensch x={-w * 0.1} y={-21} g={0.72} hemd={P.rot.licht} hose={P.blau.schatten} haar="zopf" pose="geht" saat={saat} />
      </g>
      <Fl d={graeser(-b / 2, -w * 0.5, 1, 9, saat, 0.6) + graeser(w * 0.5, b / 2, 1, 9, saat + 2, 0.6)} f={GRAS.schatten} />
      <g transform={`translate(${z(-b * 0.38)} -6)`}><Banane h={44} saat={saat} /></g>
      <g transform={`translate(${z(b * 0.38)} -3)`}><Busch b={22} h={12} saat={saat} bluete={P.ocker.licht} /></g>
    </g>
  )
}

export function Palmenhain({ b, saat = 1 }: { b: number; saat?: number }) {
  const n = Math.max(2, Math.round(b / 28))
  return (
    <g>
      <Wiese x0={-b / 2} x1={b / 2} saat={saat} />
      {reihe(n, (i) => {
        const hinten = i % 2
        const x = -b / 2 + 12 + ((i + 0.3) * (b - 20)) / n + zufall(saat + i) * 6
        return <g key={i} transform={`translate(${z(x)} ${hinten ? -22 : -6})`}><Palme h={(hinten ? 104 : 124) + zufall(saat + i * 5) * 26} neig={(zufall(saat + i * 7) - 0.42) * 30} saat={saat + i} s={hinten ? LAUB_KUEHL : i % 3 ? LAUB : LAUB_WARM} g={hinten ? 0.84 : 1} /></g>
      })}
      {/* abgefallene Nüsse, Unterholz */}
      <Fl d={reihe(5, (i) => { const [x, y] = [-b * 0.1 + i * 4.4 - (i > 2 ? 11 : 0), -3 - (i > 2 ? 3.6 : 0)]; return `M${z(x - 2.3)} ${y}a2.3 2.2 0 1 0 4.6 0a2.3 2.2 0 1 0 -4.6 0z` }).join('')} f={HOLZ.schatten} />
      <Fl d={reihe(5, (i) => { const [x, y] = [-b * 0.1 + i * 4.4 - (i > 2 ? 11 : 0), -3.5 - (i > 2 ? 3.6 : 0)]; return `M${z(x - 1)} ${y}a1.5 1.4 0 1 0 3 0a1.5 1.4 0 1 0 -3 0z` }).join('')} f={HOLZ.licht} />
      <g transform={`translate(${z(b * 0.3)} -2)`}><Busch b={24} h={11} saat={saat} /></g>
      {saat % 2 === 0 && <g transform={`translate(${z(b * 0.08)} -1)`}><Ziege /></g>}
      <Fl d={graeser(-b / 2, b / 2, 1, 6, saat, 0.5)} f={GRAS.schatten} />
    </g>
  )
}

export function Bananenhain({ b, saat = 1 }: { b: number; saat?: number }) {
  const n = Math.max(2, Math.round(b / 19))
  return (
    <g>
      <Wiese x0={-b / 2} x1={b / 2} saat={saat} />
      {[1, 0].map((r) => reihe(n, (i) => i % 2 === r && <g key={`${r}${i}`} transform={`translate(${z(-b / 2 + 10 + (i * (b - 20)) / (n - 1))} ${r ? -19 : -5})`}><Banane h={(r ? 50 : 58) + zufall(saat + i) * 14} saat={saat + i} /></g>))}
      <Fl d={reihe(4, (i) => blatt(-b * 0.3 + i * b * 0.19, -1, i % 2 ? 8 : 172, 11, 3)).join('')} f={ton(P.ocker.schatten, 0, 0.9)} />
      <g transform={`translate(${z(b * 0.1)} 0)`}><Huhn f={saat % 2 ? P.terra.grund : N.weiss} spiegel={saat % 3 === 0} /></g>
      <Fl d={graeser(-b / 2, b / 2, 1, 7, saat, 0.6)} f={GRAS.schatten} />
    </g>
  )
}

/** Mangoplantage: runde Kronen in Reihen, gekalkte Stämme, Früchte in Papiertüten, Leiter und Kisten */
export function Mangoplantage({ b, saat = 1 }: { b: number; saat?: number }) {
  const n = Math.max(1, Math.round(b / 58))
  const kiste = (x: number, y: number, k: number) => (
    <g key={k} transform={`translate(${z(x)} ${y})`}>
      <Fl d="M-6.6 -6q1.4 -3 3.4 -1.8q1.4 -2.4 3.2 -0.4q2 -2 3.4 0.4q2 -1 3.2 1.8z" f={P.ocker.licht} />
      <Fl d="M-6.6 -6h13.2v6h-13.2z" f={HOLZ.licht} />
      <Fl d="M-6.6 -6h2v6h-2zM-6.6 -3.4h13.2v0.8h-13.2z" f={HOLZ.schatten} />
    </g>
  )
  return (
    <g>
      <Wiese x0={-b / 2 - 12} x1={b / 2 + 12} h={38} saat={saat} />
      {reihe(n + 1, (i) => <g key={i} transform={`translate(${z(-b / 2 + (i * b) / n)} -27)`}><Baum h={74} b={56} saat={saat + i * 3} s={LAUB_KUEHL} frucht={P.ocker.licht} /></g>)}
      {reihe(n, (i) => (
        <g key={i} transform={`translate(${z(-b / 2 + ((i + 0.5) * b) / n)} -5)`}>
          <Baum h={96 + zufall(saat + i) * 10} b={68} saat={saat + i * 5 + 1} s={i % 2 ? LAUB : LAUB_WARM} frucht={P.ocker.licht} scheibe />
          {/* Papiertüten um die Früchte */}
          <Fl d={reihe(7, (k) => { const [x, y] = [(zufall(saat + k * 3 + i) - 0.5) * 46, -46 - zufall(k * 7 + i) * 28]; return `M${z(x)} ${z(y)}h3l0.6 4.6h-4.2z` }).join('')} f={P.creme.licht} />
        </g>
      ))}
      <Li d={`M${z(-b / 2 + b / n / 2 + 13)} -2l-8 -46M${z(-b / 2 + b / n / 2 + 19)} -2l-8 -46` + reihe(7, (i) => `M${z(-b / 2 + b / n / 2 + 12.2 - i * 1.02)} ${z(-7 - i * 6)}h6`).join('')} f={BAMBUS.licht} b={1.2} />
      <Mensch x={-b / 2 + b / n / 2 + 26} y={-1} hemd={P.petrol.licht} hose={P.holz.schatten} haar="hut" last="korb" saat={saat} />
      {[0, 1].map((i) => kiste(b * 0.24 + i * 14.4, 0, i))}
      {kiste(b * 0.24 + 7, -6, 2)}
      <Fl d={graeser(-b / 2, b / 2, 1, 6, saat, 0.45)} f={GRAS.schatten} />
    </g>
  )
}

export { Zuckerrohr } from './rohr'

/** Fischteich: flache, schmale Wasserstreifen (nicht höher als 15), seitlich hinter Schilf auslaufend; mit Erddämmen, Schleuse, Bambusreusen, Wächterhütte, Reiher */
export function Fischteich({ b, saat = 1, huette }: { b: number; saat?: number; huette?: boolean }) {
  const E = stufen(mische(ERDE.grund, P.holz.licht, 0.3))
  return (
    <g>
      <Feldgrund b={b} saat={saat} h={19} />
      <g transform="scale(1 0.6)">
      {([[4, 3, 0.55], [3, 1.4, 0.75], [1.4, 0, 1]] as const).map(([ko, ku, g], k) => {
        const f = (q: number) => { const [i, t] = [Math.floor(q), q % 1]; const [p, r] = [reihenGrenze(i, saat), reihenGrenze(Math.min(4, i + 1), saat)]; return (x: number) => p(x) * (1 - t) + r(x) * t }
        const { e, o, u } = flur(b, f(ko), (x) => f(ku)(x) - 2.6 * g)
        const zw = (t: number) => (x: number) => o(x) + (u(x) - o(x)) * t
        const quer = -b * 0.3 + b * 0.7 * zufall(saat + k * 5)
        return (
          <g key={k}>
            <Fl d={band([e[0] - 4 * g, e[1] + 4 * g], (x) => o(x) - 1.6 * g, (x) => u(x) + 3.2 * g)} f={E.schatten} />
            <Fl d={band([e[0] - 3.4 * g, e[1] + 3.4 * g], (x) => o(x) - 1.6 * g, (x) => u(x) + 1.1 * g)} f={mische(E.licht, GRAS.licht, 0.5)} />
            <Fl d={band(e, o, u)} f={TEICH.grund} />
            <Fl d={band(e, o, zw(0.3))} f={TEICH.licht} />
            <Fl d={band(e, zw(0.76), u)} f={TEICH.schatten} />
            <Fl d={reihe(Math.ceil((e[1] - e[0]) / 26), (i) => { const x = e[0] + 6 + i * 26 + zufall(i + k + saat) * 14; return x < e[1] - 17 ? re(x, zw(0.3 + zufall(i * 3 + k) * 0.45)(x), 10, 0.8 * g) : '' }).join('')} f={TEICH.kante} />
            <Fl d={querdamm(quer, o(quer), u(quer) + 1, 8 * g)} f={E.schatten} />
            <Fl d={querdamm(quer + g, o(quer), u(quer) + 1, 5 * g)} f={mische(E.licht, GRAS.licht, 0.4)} />
            <Fl d={reihe(Math.floor((e[1] - e[0]) / 7), (i) => { const x = e[0] + i * 7; return zufall(saat + i * 3 + k) < 0.5 ? graeser(x, x + 3, u(x) + 1, 4 * g, i, 1) : '' }).join('')} f={GRAS.schatten} />
          </g>
        )
      })}
      </g>
      <Raine b={b} saat={saat} h={20} />
      {/* Schilf an beiden Enden: Dahinter geht das Wasser weiter */}
      {[-1, 1].map((v) => <g key={v}><Fl d={graeser(v * (b / 2 - 9) - 9, v * (b / 2 - 9) + 9, -2, 15, saat + v, 0.8)} f={LAUB.schatten} /><Fl d={graeser(v * (b / 2 - 11) - 8, v * (b / 2 - 11) + 8, -1, 11, saat + v + 4, 0.7)} f={GRAS.licht} /></g>)}
      {/* Schleuse und Reuse aus Bambusstäben */}
      <g transform={`translate(${z(-b * 0.22)} -6)`}>
        <Fl d={re(-6, -8, 2.4, 12) + re(4, -8, 2.4, 12) + re(-7, -9.4, 14, 2)} f={BETON.licht} />
        <Fl d={re(-6, -8, 0.8, 12) + re(4, -8, 0.8, 12) + re(-7, -7.8, 14, 0.7)} f={BETON.tief} />
        <Fl d={re(-3.6, -7, 7.6, 7)} f={HOLZ.schatten} />
      </g>
      <Fl d={reihe(13, (i) => re(b * 0.12 + i * 2.1, -10 - (i % 2), 0.9, 9 + (i % 3))).join('')} f={BAMBUS.schatten} />
      <Li d={`M${z(b * 0.12)} -7.4h26`} f={BAMBUS.licht} b={0.8} />
      <g transform={`translate(${z(b * 0.34)} -5)`}><Reiher spiegel g={0.66} /></g>
      <g transform={`translate(${z(-b * 0.33)} -8)`}><Reiher g={0.46} /></g>
      {huette && (
        <g transform={`translate(${z(-b * 0.02)} -11) scale(0.86)`}>
          <Li d="M-13 6v-15M13 6v-15M-4 6v-15M5 6v-15M-13 -2l9 -7M13 -2l-8 -7" f={BAMBUS.schatten} b={1.4} />
          <Fl d={re(-15, -10, 30, 1.8)} f={BAMBUS.licht} />
          <Fl d={re(-13, -23, 26, 13)} f={BAMBUS.grund} />
          <Fl d={re(-13, -23, 5, 13) + reihe(6, (i) => re(-13, -21.4 + i * 2.1, 26, 0.5)).join('')} f={BAMBUS.schatten} />
          <Fl d={re(-3, -21, 8, 8)} f={INNEN} />
          <NipaTraufe b={36} y={-20} h={12} saat={saat} />
        </g>
      )}
    </g>
  )
}

/** Weide mit Carabao unter einem Baum, Zaun */
export function Weide({ b, saat = 1, tier = 'carabao' }: { b: number; saat?: number; tier?: 'carabao' | 'ziegen' }) {
  return (
    <g>
      <Wiese x0={-b / 2} x1={b / 2} h={38} saat={saat} />
      <g transform={`translate(${z(-b * 0.28)} -16)`}><Baum h={92} b={Math.min(78, b * 0.7)} saat={saat} s={saat % 2 ? LAUB_WARM : LAUB} /></g>
      {tier === 'carabao' ? (
        <>
          <Fl d={`M${z(b * 0.02)} -4q${z(b * 0.18)} -5 ${z(b * 0.4)} 0q${z(-b * 0.2)} 4 ${z(-b * 0.4)} 0z`} f={mische(ERDE.schatten, TEICH.schatten, 0.4)} />
          <g transform={`translate(${z(b * 0.2)} -5) scale(0.86)`}><Carabao grast={saat % 2 === 0} spiegel={saat % 3 === 0} /></g>
          <g transform={`translate(${z(b * 0.02)} -4)`}><Reiher g={0.6} /></g>
        </>
      ) : (
        <>
          <g transform={`translate(${z(b * 0.12)} -6)`}><Ziege /></g>
          <g transform={`translate(${z(b * 0.32)} -13) scale(0.8)`}><Ziege spiegel /></g>
          <g transform={`translate(${z(-b * 0.1)} -3)`}><Huhn /></g>
        </>
      )}
      <Bambuszaun x0={-b / 2} x1={b / 2} h={11} saat={saat} kreuz={saat % 2 === 0} />
    </g>
  )
}

/** Gemüsegarten: Beete in Reihen, Rankgerüst mit Bohnen und Flaschenkürbissen, Vogelscheuche */
export function Gemuesegarten({ b, saat = 1 }: { b: number; saat?: number }) {
  return (
    <g>
      <Wiese x0={-b / 2} x1={b / 2} h={38} saat={saat} />
      {[0, 1, 2].map((r) => (
        <g key={r}>
          <Fl d={`M${z(-b / 2 + 3 + r * 3)} ${-3 - r * 8}h${z(b - 6 - r * 6)}l-3 -4.4h${z(-(b - 12 - r * 6))}z`} f={ERDE.schatten} />
          <Fl d={buendel(b - 12 - r * 7, -4.6 - r * 8, 6.4 - r, 6.6 - r, saat + r, 1)} f={[GRAS.licht, LAUB_KUEHL.licht, JUNGREIS.grund][(r + saat) % 3]} />
        </g>
      ))}
      <g transform={`translate(${z(-b * 0.2)} -26)`}>
        <Li d="M-16 4v-22M16 4v-22M0 4v-22M-18 -18h36M-18 -13h36" f={BAMBUS.schatten} b={1.2} />
        <Laubdach saat={saat} />
      </g>
      <g transform={`translate(${z(b * 0.26)} -9)`}>
        <Li d="M0 8v-26M-9 -13h18" f={HOLZ.schatten} b={1.3} />
        <path d="M-8 -14.6h16v4l-4 -0.6v9h-8v-9l-4 0.6z" fill={P.rot.licht} />
        <path d="M-8 -14.6h5v13.4h-1v-9l-4 0.6z" fill={P.rot.schatten} />
        <circle cx="0" cy="-17.4" r="3" fill={P.creme.schatten} />
        <path d="M-5.4 -18.6l5.6 -4.8l5.4 4.8z" fill={BAMBUS.licht} />
      </g>
      <NurTag><Mensch x={b * 0.08} y={-1} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="hut" last="korb" saat={saat} /></NurTag>
      <Bambuszaun x0={-b / 2} x1={-b / 2 + b * 0.36} h={10} saat={saat} />
    </g>
  )
}
const Laubdach = ({ saat }: { saat: number }) => (
  <g>
    <Fl d={reihe(16, (i) => blatt(-16 + i * 2.1, -17 - (i % 3) * 1.6, 60 + zufall(saat + i) * 110, 7, 4)).join('')} f={LAUB.schatten} />
    <Fl d={reihe(16, (i) => blatt(-16 + i * 2.1, -19 - (i % 2) * 2, 10 + zufall(saat + i * 3) * 150, 6, 3.6)).join('')} f={LAUB_WARM.licht} />
    <Fl d={[-11, -3, 6, 12].map((x, i) => `M${x} ${-15 + (i % 2)}q-1.6 4 -1 6.6q1.6 2.4 3.2 0q0.6 -2.6 -1 -6.6z`).join('')} f={JUNGREIS.licht} />
  </g>
)

export function Bambushain({ b, saat = 1 }: { b: number; saat?: number }) {
  return (
    <g>
      <Wiese x0={-b / 2} x1={b / 2} saat={saat} />
      {b > 64 && <g transform={`translate(${z(b * 0.24)} -20)`}><Bambus h={104} b={b * 0.44} n={8} saat={saat + 4} /></g>}
      <g transform={`translate(${z(-b * (b > 64 ? 0.14 : 0))} -5)`}><Bambus h={132} b={Math.min(76, b * 0.8)} saat={saat} /></g>
      <Fl d={reihe(4, (i) => `M${z(b * 0.1)} ${z(-1 - i * 1.9)}h${z(b * 0.34)}v1.5h${z(-b * 0.34)}z`).join('')} f={BAMBUS.grund} />
      <Fl d={reihe(4, (i) => `M${z(b * 0.1)} ${z(-1 - i * 1.9)}h${z(b * 0.34)}v0.5h${z(-b * 0.34)}z`).join('')} f={BAMBUS.kante} />
    </g>
  )
}
/** Ein großer alter Mangobaum als ruhige Lücke */
export const Mangobaum = ({ b, saat = 1, kind }: { b: number; saat?: number; kind?: ReactNode }) => (
  <g>
    <Wiese x0={-b / 2} x1={b / 2} saat={saat} />
    <g transform="translate(0 -8)"><Baum h={122} b={Math.min(104, b * 1.02)} saat={saat} frucht={P.ocker.licht} s={saat % 2 ? LAUB : LAUB_KUEHL} /></g>
    {kind}
    <Fl d={graeser(-b / 2, b / 2, 1, 6, saat, 0.4)} f={GRAS.schatten} />
  </g>
)
