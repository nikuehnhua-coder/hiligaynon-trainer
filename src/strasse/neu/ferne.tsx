// Ganz hinten: Wolken und Berge. Jede Linie hat ihre eigene Landschaft, damit man schon am Horizont sieht, wo man ist:
// 1 Iloilo City flache Küstenebene, 2 Panay klare Gipfel, 3 Negros breite Rücken, 4 Capiz runde Kuppen, 5 Nord-Iloilo Kegelberge,
// 6 Guimaras niedrige Inselhügel. Die Zahl ist die Landschaft (stationen.tsx, `landschaftVon`), nicht die Nummer der Linie.
// Der Kanlaon steht dahinter in fernsicht.tsx.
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
/** Bergkette aus Flächen: rechte Hänge in der Sonne, linke im Schatten, Rippen laufen vom Grat herab */
function Kette({ von, bis, basis, hoehe, schritt, saat, f }: { von: number; bis: number; basis: number; hoehe: number; schritt: number; saat: number; f: Farben4 }) {
  const r = (k: number) => zufall(k * 1.73 + saat * 9.1)
  const g = (i: number) => ({ x: (i + (r(i) - 0.5) * 0.5) * schritt, y: basis - hoehe * (0.42 + r(i * 3 + 1) * 0.58) })
  const tal = (i: number) => ({ x: g(i).x + (g(i + 1).x - g(i).x) * (0.36 + r(i * 5) * 0.28), y: basis - hoehe * (0.22 + r(i * 7 + 2) * 0.28) })
  const zack = (a: { x: number; y: number }, b: { x: number; y: number }, k: number) => {
    const p = [0.3, 0.62].map((t, j) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * (t + (r(k + j * 11) - 0.5) * 0.22) }))
    return p.map((q) => `L${z(q.x)} ${z(q.y)}`).join('') + `L${z(b.x)} ${z(b.y)}`
  }
  const [i0, i1] = [Math.floor(von / schritt) - 2, Math.ceil(bis / schritt) + 2]
  let grat = `M${z(g(i0).x)} ${basis}L${z(g(i0).x)} ${z(g(i0).y)}`
  let [licht, schatten, rippen] = ['', '', '']
  for (let i = i0; i < i1; i++) {
    const [a, t, d] = [g(i), tal(i), g(i + 1)]
    const ab = zack(a, t, i * 13)
    grat += ab + zack(t, d, i * 17)
    const ha = basis - a.y
    const hd = basis - d.y
    licht += `M${z(a.x)} ${z(a.y)}${ab}L${z(t.x + 6)} ${basis}L${z(a.x + schritt * 0.06)} ${basis}L${z(a.x + schritt * 0.1)} ${z(basis - ha * 0.4)}L${z(a.x - 3)} ${z(a.y + ha * 0.3)}z`
    schatten += `M${z(d.x)} ${z(d.y)}L${z(d.x - schritt * 0.09)} ${z(d.y + hd * 0.34)}L${z(d.x - schritt * 0.03)} ${z(basis - hd * 0.2)}L${z(d.x - schritt * 0.12)} ${basis}L${z(d.x - schritt * 0.24)} ${basis}L${z(d.x - schritt * 0.2)} ${z(d.y + hd * 0.62)}z`
    rippen += `M${z(a.x + schritt * 0.16)} ${z(a.y + (t.y - a.y) * 0.55)}l${z(schritt * 0.05)} ${z(hoehe * 0.2)}l${z(-schritt * 0.03)} ${z(hoehe * 0.16)}l${z(-schritt * 0.03)} ${z(-hoehe * 0.2)}z`
  }
  return (
    <g>
      <path d={`${grat}V${basis + 6}H${z(g(i0).x)}z`} fill={f[1]} />
      <Fl d={licht} f={f[0]} /><Fl d={schatten} f={f[2]} /><Fl d={rippen} f={f[1]} />
      <Fl d={re(von - 4, basis - 3, bis - von + 8, 60)} f={f[3]} />
    </g>
  )
}

type Form = 'sanft' | 'schild' | 'kuppen' | 'kegel'
/** Höhenprofil 0–1 der weichen Bergformen */
function profil(form: Form, l: number, saat: number): (x: number) => number {
  if (form === 'sanft') return (x) => 0.18 + 0.62 * rausch(x, l, saat) + 0.2 * rausch(x, l * 0.36, saat + 3)
  const grund = (x: number) => 0.1 + 0.12 * rausch(x, l * 0.7, saat + 5)
  return (x) => {
    const i0 = Math.floor(x / l)
    let h = grund(x)
    for (let i = i0 - 2; i <= i0 + 2; i++) {
      const q = (k: number) => zufall(i * 3.7 + saat * 5.1 + k * 1.9)
      const [m, g] = [(i + 0.5 + (q(1) - 0.5) * 0.6) * l, 0.38 + q(2) * 0.62]
      const d = Math.abs(x - m) / (l * (form === 'kuppen' ? 0.36 + q(3) * 0.26 : form === 'kegel' ? 0.42 + q(3) * 0.34 : 0.72 + q(3) * 0.4))
      if (d >= 1) continue
      // Kuppe: steile runde Flanken; Kegel: hohl geschwungen mit schmaler Spitze; Schild: flacher, breiter Vulkanrücken
      const f = form === 'kuppen' ? Math.pow(1 - d * d, 0.62) : form === 'kegel' ? Math.min(0.96, Math.pow(1 - d, 1.55)) : Math.min(0.93, Math.pow(1 - d, 1.12))
      h = Math.max(h, 0.1 + g * 0.9 * f + (form === 'kuppen' ? 0 : (rausch(x, l * 0.09, saat + 9) - 0.5) * 0.045))
    }
    return h
  }
}
/** Weiche Bergform: Licht liegt als Sichel auf den rechten Hängen, Schatten links; Bewuchs als feine Rinnen */
function Ruecken({ von, bis, basis, hoehe, l, saat, f, form }: { von: number; bis: number; basis: number; hoehe: number; l: number; saat: number; f: Farben4; form: Form }) {
  const h = profil(form, l, saat)
  const y = (x: number) => basis - hoehe * h(x)
  const d = form === 'kegel' ? 3 : form === 'kuppen' ? 3 : 4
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

/** Bergfarben: am Tag grün und dunstig, Licht und Schatten etwas weiter auseinander als bei Inseln */
const F = (f: string, d: number): Farben4 => [dunst(ton(f, 0.085), d), dunst(f, d), dunst(ton(f, -0.085), d), dunst(ton(f, 0.03), d + 0.08)]
export function Berge({ von, bis, fern, linie }: { von: number; bis: number; fern: Fernblick[]; linie: number }) {
  const w = { von, bis }
  const H = HORIZONT
  const hinten = mische(P.petrol.licht, P.gruen.licht, 0.34)
  const mitte = mische(P.petrol.licht, P.gruen.licht, 0.5)
  const gruen = mische(P.petrol.licht, P.gruen.licht, 0.72)
  return (
    <g>
      {linie === 1 ? <>
        <Ruecken {...w} form="sanft" basis={H + 26} hoehe={96} l={270} saat={4} f={F(hinten, 0.74)} />
        <Nebel {...w} y={H + 2} saat={5} />
        <Ruecken {...w} form="sanft" basis={H + 36} hoehe={52} l={190} saat={9} f={F(mitte, 0.56)} />
      </> : linie === 3 ? <>
        <Ruecken {...w} form="schild" basis={H + 28} hoehe={112} l={420} saat={6} f={F(hinten, 0.66)} />
        <Nebel {...w} y={H - 4} saat={11} />
        <Ruecken {...w} form="schild" basis={H + 36} hoehe={62} l={250} saat={13} f={F(mitte, 0.52)} />
      </> : linie === 4 ? <>
        <Ruecken {...w} form="sanft" basis={H + 26} hoehe={88} l={250} saat={21} f={F(hinten, 0.68)} />
        <Nebel {...w} y={H + 1} saat={14} dichte={0.8} />
        <Ruecken {...w} form="kuppen" basis={H + 34} hoehe={104} l={104} saat={8} f={F(mitte, 0.53)} />
      </> : linie === 5 ? <>
        <Ruecken {...w} form="kegel" basis={H + 26} hoehe={138} l={250} saat={3} f={F(hinten, 0.66)} />
        <Nebel {...w} y={H - 2} saat={17} dichte={0.8} />
        <Ruecken {...w} form="kegel" basis={H + 34} hoehe={74} l={168} saat={12} f={F(mitte, 0.53)} />
      </> : linie === 6 ? <>
        <Ruecken {...w} form="schild" basis={H + 26} hoehe={66} l={300} saat={23} f={F(hinten, 0.68)} />
        <Nebel {...w} y={H + 4} saat={9} />
        <Ruecken {...w} form="sanft" basis={H + 36} hoehe={50} l={176} saat={27} f={F(mitte, 0.54)} />
      </> : <>
        <Kette {...w} basis={H + 26} hoehe={142} schritt={176} saat={4} f={F(hinten, 0.66)} />
        <Nebel {...w} y={H - 12} saat={2} dichte={0.76} />
        <Kette {...w} basis={H + 32} hoehe={90} schritt={126} saat={9} f={F(mitte, 0.52)} />
      </>}
      <Nebel {...w} y={H + 12} saat={linie * 5 + 1} dichte={0.7} />
      {linie === 2 ? <Kette {...w} basis={H + 44} hoehe={58} schritt={104} saat={15} f={F(gruen, 0.4)} /> : <Ruecken {...w} form={linie === 4 ? 'kuppen' : 'sanft'} basis={H + 44} hoehe={linie === 1 ? 36 : linie === 6 ? 42 : 50} l={linie === 4 ? 86 : 130} saat={15 + linie} f={F(gruen, 0.41)} />}
      {fern.filter((f) => f.art === 'insel' && f.x > von - 160 && f.x < bis + 160).map((f) => <Insel key={f.x} x={f.x} />)}
    </g>
  )
}
