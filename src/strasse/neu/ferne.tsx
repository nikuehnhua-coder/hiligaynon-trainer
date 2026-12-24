// Ganz hinten: Wolken und Berge. Jede Linie hat ihre eigene Landschaft, damit man schon am Horizont sieht, wo man ist:
// 1 Iloilo City flache Küstenebene, 2 Panay schroffe Ketten, 3 Negros breite Vulkanrücken, 4 Capiz runde Kuppen, 5 Nord-Iloilo Kegelberge.
import { mische, P, ton } from '../farben'
import { Fl, re, reihe, z, zufall } from '../bauten/teile'
import { rausch } from './kontur'
import { raster, zug } from './raster'

export const HORIZONT = -156
export const DUNST = '#cfeae6'
export const dunst = (f: string, t: number) => mische(f, DUNST, t)
export const kettenfarbe = (f: string, d: number): [string, string, string, string] => [dunst(ton(f, 0.05), d), dunst(f, d), dunst(ton(f, -0.06), d), dunst(ton(f, 0.03), d + 0.08)]

/* ---------------- Wolken ---------------- */

type Wolkenart = 'haufen' | 'turm' | 'lang' | 'schaefchen' | 'schleier' | 'fetzen'
/** Ballen [x, y, r] in Anteilen der Breite; y = 0 ist die flache Unterseite */
function ballen(art: Wolkenart, saat: number): number[][] {
  const q = (i: number) => zufall(saat * 1.31 + i * 3.7)
  if (art === 'turm') return [[-0.44, -0.03, 0.12], [-0.28, -0.08, 0.17], [-0.08, -0.14, 0.23], [0.16, -0.12, 0.23], [0.36, -0.05, 0.16], [-0.02, -0.31, 0.2], [0.14, -0.33, 0.17], [0.05 + q(1) * 0.08, -0.46 - q(2) * 0.05, 0.14], [-0.2, -0.24, 0.13]].map(([x, y, r], i) => [x + (q(i) - 0.5) * 0.08, y, r * (0.86 + q(i + 9) * 0.28)])
  if (art === 'lang') return reihe(14, (i) => { const t = i / 13; const m = 0.35 + q(3) * 0.3; return [t - 0.5 + (q(i) - 0.5) * 0.05, -0.01 - q(i + 4) * 0.035, (0.052 + 0.085 * Math.exp(-(((t - m) / 0.24) ** 2)) + 0.03 * q(i + 9)) * (t < 0.06 || t > 0.94 ? 0.8 : 1)] })
  if (art === 'fetzen') return [[-0.14, 0, 0.13], [0.06, -0.05, 0.19], [0.24, 0.01, 0.11]].map(([x, y, r], i) => [x, y, r * (0.8 + q(i) * 0.4)])
  const n = 4 + Math.floor(q(1) * 3)
  const gipfel = 0.3 + q(2) * 0.4
  return reihe(n, (i) => { const t = (i + 0.5) / n; const hoch = Math.exp(-(((t - gipfel) / 0.26) ** 2)); return [(t - 0.5) * 0.86 + (q(i + 5) - 0.5) * 0.05, -0.02 - hoch * 0.1, (0.1 + hoch * 0.13) * (0.86 + q(i + 11) * 0.28)] })
}
/** langgezogener Streif, an beiden Enden spitz auslaufend und leicht geschwungen */
const streif = (x: number, y: number, b: number, h: number, bogen = 0) => `M${z(x)} ${z(y)}C${z(x + b * 0.28)} ${z(y - h + bogen * 0.7)} ${z(x + b * 0.66)} ${z(y - h * 0.8 + bogen)} ${z(x + b)} ${z(y + bogen)}C${z(x + b * 0.7)} ${z(y + h * 0.35 + bogen)} ${z(x + b * 0.3)} ${z(y + h * 0.5 + bogen * 0.6)} ${z(x)} ${z(y)}z`

function Wolke({ x, y, b, saat, art }: { x: number; y: number; b: number; saat: number; art: Wolkenart }) {
  const q = (i: number) => zufall(saat * 2.17 + i * 5.3)
  if (art === 'schleier')
    return <g opacity="0.7"><Fl d={reihe(4, (i) => streif(x - b * 0.9 + i * b * 0.24 + q(i) * 20, y + i * 7 - q(i + 3) * 5, b * (0.9 + q(i + 6) * 0.7), 2.6 + q(i + 9) * 2, -7 - i * 2)).join('')} f="var(--wolke-2)" /><Fl d={reihe(3, (i) => streif(x - b * 0.6 + i * b * 0.3, y - 1 + i * 7, b * (0.5 + q(i + 2) * 0.4), 1.8, -6 - i * 2)).join('')} f="var(--wolke-3)" /></g>
  if (art === 'schaefchen')
    return <g>{reihe(9, (i) => { const [r, c] = [Math.floor(i / 3), i % 3]; return <Wolke key={i} x={x + (c - 1) * b * 0.34 + r * b * 0.13 + (q(i) - 0.5) * 9} y={y + r * 13 + (q(i + 4) - 0.5) * 6} b={b * (0.24 + q(i + 7) * 0.13)} saat={saat * 11 + i} art="fetzen" /> })}</g>
  const k = ballen(art, saat).map(([a, c, r]) => [x + a * b, y + c * b, r * b])
  const kreis = (dx: number, dy: number, f: number) => k.map(([a, c, r]) => `M${z(a + dx * r - r * f)} ${z(c + dy * r)}a${z(r * f)} ${z(r * f)} 0 1 0 ${z(2 * r * f)} 0a${z(r * f)} ${z(r * f)} 0 1 0 ${z(-2 * r * f)} 0z`).join('')
  const id = `wo-${saat}`
  const boden = b * (art === 'lang' ? 0.016 : 0.045)
  const [l, r] = [Math.min(...k.map((o) => o[0])), Math.max(...k.map((o) => o[0]))]
  return (
    <g>
      <clipPath id={id}><path d={re(x - b * 1.2, y - b * 1.2, b * 2.4, b * 1.2 + boden)} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <Fl d={kreis(0, 0, 1) + re(l, y - b * (art === 'lang' ? 0.02 : 0.05), r - l, b * 0.12)} f="var(--wolke-1)" />
        <Fl d={kreis(0.12, -0.1, 0.9)} f="var(--wolke-2)" />
        <Fl d={kreis(0.24, -0.2, 0.74)} f="var(--wolke-3)" />
      </g>
      {/* ausgefranste Unterseite statt Lineal: ein paar flache, spitz endende Schleier */}
      {b > 44 && <Fl d={streif(l - b * 0.12, y + boden, (r - l) * 0.62, b * 0.028) + streif(l + (r - l) * 0.44, y + boden + b * 0.02, (r - l) * 0.7, b * 0.03)} f="var(--wolke-1)" />}
    </g>
  )
}
const WOLKEN: Wolkenart[][] = [
  ['haufen', 'lang', 'fetzen', 'haufen', 'schleier'],
  ['turm', 'haufen', 'fetzen', 'haufen', 'schleier', 'turm'],
  ['lang', 'schleier', 'haufen', 'fetzen', 'lang'],
  ['schaefchen', 'haufen', 'fetzen', 'lang', 'haufen'],
  ['lang', 'turm', 'fetzen', 'schaefchen', 'haufen'],
]
/** Wolken; der Himmel selbst (Farben, Sonne, Mond) liegt darunter und folgt der Uhrzeit */
export function Wolken({ von, bis, linie }: { von: number; bis: number; linie: number }) {
  const arten = WOLKEN[(linie - 1) % 5]
  const wolken = reihe(5, (r) => raster(von, bis, 236 + r * 58, r * 13 + linie * 7, r ? 0.86 : 1, 260).map(({ x, i }) => {
    const art = r === 4 && linie !== 4 ? 'schleier' : arten[Math.floor(zufall(i * 4.1 + r * 7.7 + linie) * arten.length)]
    const g = 0.85 + zufall(i * 3 + r + linie * 2) * 0.95
    return { x, y: HORIZONT - 104 - r * 84 - zufall(i + r * 5 + linie) * 56, b: (art === 'lang' ? 128 : art === 'schaefchen' ? 118 : art === 'fetzen' ? 58 : art === 'schleier' ? 104 : 88) * g, s: i * 9 + r * 31 + linie * 400, art }
  })).flat()
  // feine Dunststreifen knapp über den Bergen, spitz auslaufend
  const tief = raster(von, bis, 230, 1 + linie, 0.8, 240).map(({ x, i }) => { const y = HORIZONT - 64 - zufall(i * 3) * 44; const w = 90 + zufall(i * 5) * 110; return streif(x, y, w, 3.4, 1) + streif(x + w * 0.3, y + 6, w * 0.8, 2.6, -1) }).join('')
  return <g><Fl d={tief} f="var(--wolke-2)" o={0.6} />{wolken.map((w) => <Wolke key={`${w.s}/${w.y}`} x={w.x} y={w.y} b={w.b} saat={w.s} art={w.art} />)}</g>
}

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

/** Vulkan Kanlaon: breiter Kegel mit eingesunkenem Krater, Lavarinnen und kleiner Dampffahne */
export function Kanlaon({ x }: { x: number }) {
  const [, g, s, u] = kettenfarbe(mische(P.blau.licht, P.petrol.licht, 0.35), 0.52)
  const l = dunst(ton(mische(P.blau.licht, P.petrol.licht, 0.35), 0.08), 0.5)
  const y = HORIZONT + 34
  return (
    <g transform={`translate(${z(x)} ${y})`}>
      <path d="M8 -178q-10 -14 4 -22q-4 -16 14 -17q8 -12 24 -6q16 -4 18 8q-18 -2 -24 8q-16 -2 -18 12q-12 2 -14 17z" fill="var(--wolke-3)" opacity="0.75" />
      <path d="M-230 0Q-120 -34 -66 -108L-24 -170L-12 -176L-4 -170L10 -172L20 -178L32 -168Q74 -84 126 -48Q176 -16 250 0z" fill={g} />
      <path d="M20 -178L32 -168Q74 -84 126 -48Q176 -16 250 0H120Q60 -50 40 -104L24 -140L28 -160z" fill={l} />
      <path d="M-24 -170L-12 -176L-4 -170L-10 -150L-30 -112L-38 -70L-70 -36L-120 0H-230Q-120 -34 -66 -108z" fill={s} />
      <path d="M-4 -170L10 -172L20 -178L15 -166L4 -163z" fill={u} />
      <path d="M4 -160l8 30l-6 26l12 34l-4 40l-14 -36l4 -30l-10 -34zM44 -112l14 26l4 34l20 30l-28 -22l-10 -36zM-46 -92l4 30l-18 34l4 -34z" fill={s} opacity="0.8" />
      <path d="M-250 4Q-150 -22 -90 -14Q0 -34 96 -16Q170 -20 270 4z" fill={u} opacity="0.8" />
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

export type Horizont = 'kanlaon' | 'insel' | 'muehle' | 'terrassen'
export interface Fernblick { x: number; art: Horizont }

export function Berge({ von, bis, fern, linie }: { von: number; bis: number; fern: Fernblick[]; linie: number }) {
  const w = { von, bis }
  const H = HORIZONT
  const blau = mische(P.petrol.licht, P.blau.licht, 0.5)
  const mitte = mische(P.petrol.licht, P.gruen.licht, 0.25)
  const gruen = mische(P.petrol.licht, P.gruen.licht, 0.6)
  const F = kettenfarbe
  return (
    <g>
      {linie === 1 ? <>
        <Ruecken {...w} form="sanft" basis={H + 26} hoehe={96} l={270} saat={4} f={F(blau, 0.76)} />
        <Nebel {...w} y={H + 2} saat={5} />
        <Ruecken {...w} form="sanft" basis={H + 36} hoehe={52} l={190} saat={9} f={F(mitte, 0.58)} />
      </> : linie === 3 ? <>
        <Ruecken {...w} form="schild" basis={H + 28} hoehe={112} l={420} saat={6} f={F(blau, 0.72)} />
        <Nebel {...w} y={H - 4} saat={11} />
        <Ruecken {...w} form="schild" basis={H + 36} hoehe={62} l={250} saat={13} f={F(mitte, 0.56)} />
      </> : linie === 4 ? <>
        <Ruecken {...w} form="sanft" basis={H + 26} hoehe={88} l={250} saat={21} f={F(blau, 0.74)} />
        <Nebel {...w} y={H + 1} saat={14} dichte={0.8} />
        <Ruecken {...w} form="kuppen" basis={H + 34} hoehe={104} l={104} saat={8} f={F(mitte, 0.57)} />
      </> : linie === 5 ? <>
        <Ruecken {...w} form="kegel" basis={H + 26} hoehe={138} l={250} saat={3} f={F(blau, 0.73)} />
        <Nebel {...w} y={H - 2} saat={17} dichte={0.8} />
        <Ruecken {...w} form="kegel" basis={H + 34} hoehe={74} l={168} saat={12} f={F(mitte, 0.57)} />
      </> : <>
        <Kette {...w} basis={H + 26} hoehe={142} schritt={176} saat={4} f={F(blau, 0.72)} />
        <Nebel {...w} y={H - 12} saat={2} dichte={0.76} />
        <Kette {...w} basis={H + 32} hoehe={90} schritt={126} saat={9} f={F(mitte, 0.56)} />
      </>}
      <Nebel {...w} y={H + 12} saat={linie * 5 + 1} dichte={0.7} />
      {linie === 2 ? <Kette {...w} basis={H + 44} hoehe={58} schritt={104} saat={15} f={F(gruen, 0.42)} /> : <Ruecken {...w} form={linie === 4 ? 'kuppen' : 'sanft'} basis={H + 44} hoehe={linie === 1 ? 36 : 50} l={linie === 4 ? 86 : 130} saat={15 + linie} f={F(gruen, 0.43)} />}
      {fern.filter((f) => f.art === 'insel' && f.x > von - 160 && f.x < bis + 160).map((f) => <Insel key={f.x} x={f.x} />)}
    </g>
  )
}
