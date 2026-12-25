// Ganz hinten: Wolken und Berge. Jede Linie hat ihre eigene Landschaft, damit man schon am Horizont sieht, wo man ist:
// 1 Iloilo City flache Küstenebene, 2 Panay lange Grate, 3 Negros breite Vulkanrücken, 4 Capiz runde Kuppen, 5 Nord-Iloilo kurze Grate,
// 6 Guimaras niedrige Inselhügel. Die Zahl ist die Landschaft (stationen.tsx, `landschaftVon`), nicht die Nummer der Linie.
// Die hohe Kette dahinter und der Kanlaon stehen in fernsicht.tsx.
import { mische, P, ton } from '../farben'
import { Fl, re, z, zufall } from '../bauten/teile'
import { rausch } from './kontur'
import { raster, zug } from './raster'

export const HORIZONT = -156
export const DUNST = '#cfeae6'
export const dunst = (f: string, t: number) => mische(f, DUNST, t)
export const kettenfarbe = (f: string, d: number): [string, string, string, string] => [dunst(ton(f, 0.05), d), dunst(f, d), dunst(ton(f, -0.06), d), dunst(ton(f, 0.03), d + 0.08)]

/* ---------------- Berge ---------------- */

type Farben4 = [string, string, string, string]
type Form = 'sanft' | 'schild' | 'kuppen' | 'grat'
/** Höhenprofil 0–1 der weichen Bergformen */
function profil(form: Form, l: number, saat: number): (x: number) => number {
  if (form === 'sanft') return (x) => 0.18 + 0.62 * rausch(x, l, saat) + 0.2 * rausch(x, l * 0.36, saat + 3)
  // Grat: lange, zusammenhängende Rücken mit breiten Gipfeln und kleinen Schultern
  if (form === 'grat') return (x) => { const n = rausch(x, l, saat); return 0.2 + 0.5 * (n * 0.6 + (1 - Math.abs(2 * n - 1)) * 0.4) + 0.22 * rausch(x, l * 0.38, saat + 4) + 0.08 * rausch(x, l * 0.12, saat + 6) }
  const grund = (x: number) => 0.1 + 0.12 * rausch(x, l * 0.7, saat + 5)
  return (x) => {
    const i0 = Math.floor(x / l)
    let h = grund(x)
    for (let i = i0 - 2; i <= i0 + 2; i++) {
      const q = (k: number) => zufall(i * 3.7 + saat * 5.1 + k * 1.9)
      const [m, g] = [(i + 0.5 + (q(1) - 0.5) * 0.6) * l, 0.38 + q(2) * 0.62]
      const d = Math.abs(x - m) / (l * (form === 'kuppen' ? 0.46 + q(3) * 0.3 : 0.72 + q(3) * 0.4))
      if (d >= 1) continue
      // Kuppe: runde Flanken; Schild: flacher, breiter Rücken
      const f = form === 'kuppen' ? Math.pow(1 - d * d, 0.62) : Math.min(0.93, Math.pow(1 - d, 1.12))
      h = Math.max(h, 0.1 + g * 0.9 * f + (form === 'kuppen' ? 0 : (rausch(x, l * 0.09, saat + 9) - 0.5) * 0.045))
    }
    return h
  }
}
/** Weiche Bergform: Licht liegt als Sichel auf den rechten Hängen, Schatten links; Bewuchs als feine Rinnen */
function Ruecken({ von, bis, basis, hoehe, l, saat, f, form }: { von: number; bis: number; basis: number; hoehe: number; l: number; saat: number; f: Farben4; form: Form }) {
  const h = profil(form, l, saat)
  const y = (x: number) => basis - hoehe * h(x)
  const d = form === 'sanft' ? 4 : 3
  const [a, e] = [Math.floor(von / d) * d - 60, Math.ceil(bis / d) * d + 60]
  /** Fläche zwischen Grat und dem um v verschobenen, abgesenkten Grat, wo dieser tiefer liegt */
  const sichel = (v: number, ab: number) => {
    let [aus, lauf]: [string, number[]] = ['', []]
    const zu = () => { if (lauf.length > 2) aus += 'M' + lauf.map((x) => `${z(x)} ${z(y(x))}`).join('L') + 'L' + [...lauf].reverse().map((x) => `${z(x)} ${z(Math.min(basis, Math.max(y(x), basis - (basis - y(x + v)) * ab)))}`).join('L') + 'z'; lauf = [] }
    for (let x = a; x <= e; x += d) { if (basis - (basis - y(x + v)) * ab > y(x) + 0.8) lauf.push(x); else zu() }
    zu()
    return aus
  }
  return (
    <g>
      <path d={`${zug(a, e, y, d, 'M')}V${basis + 6}H${a}z`} fill={f[1]} />
      <Fl d={sichel(l * 0.16, 0.9)} f={f[0]} />
      <Fl d={sichel(-l * 0.13, 0.86)} f={f[2]} />
      {form !== 'sanft' && <Fl d={raster(von, bis, l * 0.19, saat, 0.75, l * 0.4).map((q) => { const o = y(q.x) + hoehe * 0.12 + q.r * hoehe * 0.18; const n = (h(q.x + 3) - h(q.x - 3)) * -26; const lg = (basis - o) * (0.4 + q.r * 0.3); return lg > 7 ? `M${z(q.x)} ${z(o)}q${z(n * 0.4 + 1.6)} ${z(lg * 0.5)} ${z(n)} ${z(lg)}q${z(-n * 0.5 - 2.4)} ${z(-lg * 0.45)} ${z(-n)} ${z(-lg)}z` : '' }).join('')} f={f[2]} o={0.7} />}
      <Fl d={re(von - 4, basis - 3, bis - von + 8, 60)} f={f[3]} />
    </g>
  )
}
/** Nebelband im Tal: drei übereinander liegende, unregelmäßige Schleier, die nach außen dünn auslaufen */
function Nebel({ von, bis, y, saat, dichte = 0.72 }: { von: number; bis: number; y: number; saat: number; dichte?: number }) {
  const dick = (x: number, k: number) => Math.max(0, (rausch(x, 170, saat) - (1 - dichte) - k * 0.1) * 2.1) * (0.7 + rausch(x, 47, saat + 3) * 0.6)
  return (
    <g fill="#eef6ea">
      {[0, 1, 2].map((k) => <path key={k} opacity="0.26" d={zug(von - 6, bis + 6, (x) => y - dick(x, k) * (11 - k * 2.4) + (rausch(x, 230, saat + 8) - 0.5) * 9, 9, 'M') + zug(bis + 6, von - 6, (x) => y + dick(x, k) * (7 - k * 1.8) + (rausch(x, 230, saat + 8) - 0.5) * 9, 9) + 'z'} />)}
    </g>
  )
}

/** Insel am Horizont (Guimaras, Gigantes): flacher Rücken über dem Dunst */
function Insel({ x, s = 1 }: { x: number; s?: number }) {
  const [l, g, d] = kettenfarbe(mische(P.gruen.licht, P.petrol.licht, 0.45), 0.36)
  return (
    <g transform={`translate(${z(x)} ${HORIZONT + 40}) scale(${s} 1)`}>
      <path d="M-120 0Q-96 -24 -66 -28Q-44 -52 -14 -48Q14 -70 40 -46Q72 -42 90 -20Q112 -14 128 0z" fill={g} />
      <path d="M40 -46Q72 -42 90 -20Q112 -14 128 0H60Q56 -20 34 -30z" fill={l} />
      <path d="M-66 -28Q-44 -52 -14 -48Q-34 -30 -36 0H-120Q-96 -24 -66 -28z" fill={d} />
    </g>
  )
}

export type Horizont = 'insel' | 'muehle' | 'terrassen'
export interface Fernblick { x: number; art: Horizont }

export function Berge({ von, bis, fern, linie }: { von: number; bis: number; fern: Fernblick[]; linie: number }) {
  const w = { von, bis }
  const H = HORIZONT
  const mitte = mische(P.petrol.licht, P.gruen.licht, 0.25)
  const gruen = mische(P.petrol.licht, P.gruen.licht, 0.6)
  const F = kettenfarbe
  return (
    <g>
      {linie === 1 ? <>
        <Ruecken {...w} form="sanft" basis={H + 32} hoehe={50} l={230} saat={4} f={F(mitte, 0.6)} />
      </> : linie === 3 ? <>
        <Ruecken {...w} form="schild" basis={H + 32} hoehe={64} l={300} saat={13} f={F(mitte, 0.58)} />
      </> : linie === 4 ? <>
        <Ruecken {...w} form="kuppen" basis={H + 34} hoehe={72} l={132} saat={8} f={F(mitte, 0.57)} />
      </> : linie === 5 ? <>
        <Ruecken {...w} form="grat" basis={H + 34} hoehe={72} l={210} saat={12} f={F(mitte, 0.57)} />
      </> : linie === 6 ? <>
        <Ruecken {...w} form="sanft" basis={H + 32} hoehe={34} l={176} saat={23} f={F(mitte, 0.6)} />
      </> : <>
        <Ruecken {...w} form="grat" basis={H + 32} hoehe={92} l={280} saat={9} f={F(mitte, 0.58)} />
      </>}
      <Nebel {...w} y={H + 12} saat={linie * 5 + 1} dichte={0.7} />
      <Ruecken {...w} form={linie === 4 ? 'kuppen' : 'sanft'} basis={H + 44} hoehe={linie === 1 ? 36 : linie === 6 ? 40 : 50} l={linie === 4 ? 104 : 130} saat={15 + linie} f={F(gruen, 0.43)} />
      {fern.filter((f) => f.art === 'insel' && f.x > von - 160 && f.x < bis + 160).map((f) => <Insel key={f.x} x={f.x} />)}
    </g>
  )
}
