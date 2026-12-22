// Alles hinter der Häuserzeile, von hinten nach vorn immer dunkler und kräftiger: Himmel, Berge, Hügel mit
// Skyline, dunstige zweite Häuserreihe. Weniger Details als vorn, aber gleiche Formensprache und Lichtrichtung.
import { mische, N, P, ton } from '../farben'
import { Fl, Li, re, reihe, stufen, z, zufall } from '../bauten/teile'
import type { Zone } from '../strassenzug'
import { graeser, LAUB, wolke } from './natur'
import { raster } from './raster'

export const HORIZONT = -156
const DUNST = '#cfeae6'
const dunst = (f: string, t: number) => mische(f, DUNST, t)

/* ---------------- Himmel ---------------- */

/** Haufenwolke: flache Unterseite, Licht oben rechts, Schatten unten links in zwei Stufen */
function Wolke({ x, y, b, saat }: { x: number; y: number; b: number; saat: number }) {
  const k = [[-0.34, 0.1, 0.17], [-0.17, 0.02, 0.21], [0.04, -0.05, 0.26], [0.24, 0.03, 0.19], [0.38, 0.11, 0.13]].map(([a, c, r], i) => [x + a * b, y + (c - 0.1) * b * 0.9, r * b * (0.88 + zufall(saat + i) * 0.24)])
  const kreis = (dx: number, dy: number, f: number) => k.map(([a, c, r]) => `M${z(a + dx * r - r * f)} ${z(c + dy * r)}a${z(r * f)} ${z(r * f)} 0 1 0 ${z(2 * r * f)} 0a${z(r * f)} ${z(r * f)} 0 1 0 ${z(-2 * r * f)} 0z`).join('')
  const id = `wo-${saat}`
  return (
    <g>
      <clipPath id={id}><path d={re(x - b, y - b, b * 2, b + b * 0.1)} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <Fl d={kreis(0, 0, 1) + re(x - b * 0.42, y - b * 0.06, b * 0.86, b * 0.16)} f="var(--wolke-1)" />
        <Fl d={kreis(0.12, -0.1, 0.9)} f="var(--wolke-2)" />
        <Fl d={kreis(0.24, -0.2, 0.74)} f="var(--wolke-3)" />
      </g>
      <Fl d={`M${z(x - b * 0.62)} ${z(y + b * 0.13)}h${z(b * 0.5)}q3 1.4 0 2.8h${z(-b * 0.5)}q-3 -1.4 0 -2.8zM${z(x + b * 0.1)} ${z(y + b * 0.16)}h${z(b * 0.44)}q3 1.2 0 2.4h${z(-b * 0.44)}q-3 -1.2 0 -2.4z`} f="var(--wolke-2)" o={0.8} />
    </g>
  )
}

/** Wolken und Vögel; der Himmel selbst (Farben, Sonne, Mond) liegt darunter und folgt der Uhrzeit */
export function Wolken({ von, bis }: { von: number; bis: number }) {
  const wolken = reihe(4, (r) => raster(von, bis, 250 + r * 60, r * 13).map(({ x, i }) => ({ x, y: HORIZONT - 112 - r * 105 - zufall(i + r * 5) * 40, b: 74 + zufall(i * 3 + r) * 50 - r * 4, s: i * 9 + r * 31 }))).flat()
  return (
    <g>
      <Fl d={raster(von, bis, 190, 1).map(({ x, i }) => { const y = HORIZONT - 60 - zufall(i * 3) * 60; const w = 60 + zufall(i * 5) * 70; return `M${z(x)} ${z(y)}h${z(w)}q3 1.6 0 3.2h${z(-w)}q-3 -1.6 0 -3.2z` }).join('')} f="var(--wolke-2)" o={0.6} />
      {wolken.map((w) => <Wolke key={`${w.s}/${w.y}`} x={w.x} y={w.y} b={w.b} saat={w.s} />)}
    </g>
  )
}

/* ---------------- Berge ---------------- */

/** Bergkette aus Flächen: rechte Hänge in der Sonne, linke im Schatten, Rippen laufen vom Grat herab */
function Kette({ von, bis, basis, hoehe, schritt, saat, f }: { von: number; bis: number; basis: number; hoehe: number; schritt: number; saat: number; f: [string, string, string, string] }) {
  const r = (k: number) => zufall(k * 1.73 + saat * 9.1)
  const g = (i: number) => ({ x: (i + (r(i) - 0.5) * 0.4) * schritt, y: basis - hoehe * (0.55 + r(i * 3 + 1) * 0.45) })
  const tal = (i: number) => ({ x: g(i).x + (g(i + 1).x - g(i).x) * (0.4 + r(i * 5) * 0.2), y: basis - hoehe * (0.32 + r(i * 7 + 2) * 0.26) })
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
    licht += `M${z(a.x)} ${z(a.y)}${ab}L${z(t.x + 6)} ${basis}L${z(a.x + schritt * 0.06)} ${basis}L${z(a.x + schritt * 0.1)} ${z(basis - hoehe * 0.3)}L${z(a.x - 3)} ${z(a.y + hoehe * 0.26)}z`
    schatten += `M${z(d.x)} ${z(d.y)}L${z(d.x - schritt * 0.09)} ${z(d.y + hoehe * 0.3)}L${z(d.x - schritt * 0.03)} ${z(basis - hoehe * 0.16)}L${z(d.x - schritt * 0.12)} ${basis}L${z(d.x - schritt * 0.24)} ${basis}L${z(d.x - schritt * 0.2)} ${z(d.y + hoehe * 0.36)}z`
    rippen += `M${z(a.x + schritt * 0.16)} ${z(a.y + (t.y - a.y) * 0.55)}l${z(schritt * 0.05)} ${z(hoehe * 0.24)}l${z(-schritt * 0.03)} ${z(hoehe * 0.2)}l${z(-schritt * 0.03)} ${z(-hoehe * 0.24)}z`
  }
  return (
    <g>
      <path d={`${grat}V${basis + 6}H${z(g(i0).x)}z`} fill={f[1]} />
      <Fl d={licht} f={f[0]} />
      <Fl d={schatten} f={f[2]} />
      <Fl d={rippen} f={f[1]} />
      <Fl d={re(von - 4, basis - 3, bis - von + 8, 60)} f={f[3]} />
    </g>
  )
}

const kettenfarbe = (f: string, d: number): [string, string, string, string] => [dunst(ton(f, 0.05), d), dunst(f, d), dunst(ton(f, -0.06), d), dunst(ton(f, 0.03), d + 0.08)]

/** Vulkan Kanlaon: breiter Kegel mit eingesunkenem Krater, Lavarinnen und kleiner Dampffahne */
function Kanlaon({ x }: { x: number }) {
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

export function Berge({ von, bis, fern }: { von: number; bis: number; fern: Fernblick[] }) {
  const kuehl = mische(P.petrol.licht, P.blau.licht, 0.5)
  return (
    <g>
      <Kette von={von} bis={bis} basis={HORIZONT + 26} hoehe={128} schritt={190} saat={4} f={kettenfarbe(kuehl, 0.72)} />
      {fern.filter((f) => f.art === 'kanlaon' && f.x > von - 280 && f.x < bis + 280).map((f) => <Kanlaon key={f.x} x={f.x} />)}
      <Kette von={von} bis={bis} basis={HORIZONT + 32} hoehe={86} schritt={132} saat={9} f={kettenfarbe(mische(P.petrol.licht, P.gruen.licht, 0.25), 0.56)} />
      <Fl d={raster(von, bis, 210, 2).map(({ x }) => `M${z(x)} ${HORIZONT - 6}h150q5 3 0 6h-150q-5 -3 0 -6z`).join('')} f="#eef6ea" o={0.5} />
      <Kette von={von} bis={bis} basis={HORIZONT + 44} hoehe={56} schritt={104} saat={15} f={kettenfarbe(mische(P.petrol.licht, P.gruen.licht, 0.6), 0.42)} />
      {fern.filter((f) => f.art === 'insel' && f.x > von - 160 && f.x < bis + 160).map((f) => <Insel key={f.x} x={f.x} />)}
    </g>
  )
}

/* ---------------- Hügel, Palmen, Skyline ---------------- */

const palme = (x: number, y: number, h: number, s: number) => {
  const [a, c] = [x + h * 0.1, y - h]
  const w = (dx: number, dy: number) => `M${z(a)} ${z(c)}q${z(dx * 0.4)} ${z(dy - h * 0.1)} ${z(dx)} ${z(dy + h * 0.12)}q${z(-dx * 0.4)} ${z(-h * 0.06)} ${z(-dx)} ${z(-dy - h * 0.12)}z`
  const l = h * (0.3 + zufall(s) * 0.06)
  return `M${z(x - 1.1)} ${z(y)}Q${z(x)} ${z(y - h * 0.6)} ${z(a - 0.6)} ${z(c)}h1.4Q${z(x + 2)} ${z(y - h * 0.6)} ${z(x + 1.3)} ${z(y)}z` + w(l, 0) + w(-l, 0) + w(l * 0.8, -h * 0.13) + w(-l * 0.8, -h * 0.13) + w(l * 0.55, h * 0.12) + w(-l * 0.55, h * 0.12)
}

/** Zuckermühle im Dunst: Hallen, zwei Schornsteine mit Rauchfahne */
function Muehle({ x, y }: { x: number; y: number }) {
  const T = 0.4
  const [z1, h1, d1] = [stufen(mische(P.terra.grund, P.rot.grund, 0.3)), stufen(P.creme.schatten), stufen(P.petrol.licht)]
  return (
    <g transform={`translate(${z(x)} ${y})`}>
      <path d="M-13 -134q6 -16 26 -14q10 -14 32 -10q16 -10 40 -2q22 -4 40 6q-24 0 -36 8q-20 -4 -32 6q-20 -4 -32 6q-16 -4 -24 6zM17 -112q8 -12 24 -10q18 -10 38 -2q16 -2 26 4q-20 2 -30 8q-18 -2 -28 6q-14 -4 -20 4z" fill="var(--wolke-3)" opacity="0.8" />
      {[[-14, 134, 10], [14, 112, 9]].map(([a, h, b]) => (
        <g key={a}>
          <path d={`M${a - b / 2} 0L${a - b / 2 + 2} ${-h}h${b - 4}L${a + b / 2} 0z`} fill={dunst(z1.grund, T)} />
          <path d={`M${a - b / 2} 0L${a - b / 2 + 2} ${-h}h2L${a - 1} 0z`} fill={dunst(z1.schatten, T)} />
          <Fl d={re(a - b / 2 + 1, -h + 4, b - 2, 5) + re(a - b / 2 + 0.8, -h + 18, b - 1.6, 5)} f={dunst(h1.kante, T)} />
        </g>
      ))}
      <path d="M-74 0v-34l20 -14l20 14v-6l22 -14l22 14v-8h48l10 10v38z" fill={dunst(h1.grund, T)} />
      <path d="M-78 -32l24 -18l24 18v-4l22 -16l24 16l-2 3l-22 -14l-22 15v4l-24 -16l-22 16zM8 -46h54l12 12h-66z" fill={dunst(d1.grund, T)} />
      <Fl d={reihe(9, (i) => re(-68 + i * 14.6, -22, 6, 7)).join('')} f={dunst(h1.dunkel, T)} />
      <path d="M44 -34L96 -4h-10L38 -30z" fill={dunst(d1.schatten, T)} />
    </g>
  )
}

export function Hinterland({ von, bis, zone, fern }: { von: number; bis: number; zone: (x: number) => Zone; fern: Fernblick[] }) {
  const b = bis - von
  const y0 = HORIZONT + 44
  const G = (d: number, l = 0) => dunst(ton(P.gruen.licht, l), d)
  const huegel = (y: number, w: number, h: number, s: number) => { const i0 = Math.floor(von / w) - 1; return `M${i0 * w} ${y + 80}V${y}` + reihe(Math.ceil(b / w) + 3, (i) => `q${z(w * 0.5)} ${z(-h * (0.6 + zufall(i + i0 + s) * 0.8))} ${w} 0`).join('') + 'v80z' }
  const stadt = raster(von, bis, 21, 0, 1, 30).filter((q) => zone(q.x0) === 'stadt' && zufall(q.i * 2.7) < 0.74)
  // Felder am Hang: nur draußen, wo keine Hochhäuser stehen
  const land = raster(von, bis, 96, 7, 1, 100).filter((q) => zone(q.x0) !== 'stadt')
  return (
    <g>
      <Fl d={huegel(y0, 210, 40, 2)} f={G(0.5)} />
      <Fl d={raster(von, bis, 210).map(({ x0 }) => `M${z(x0 + 105)} ${z(y0 - 14)}q60 2 105 16h-90z`).join('')} f={G(0.5, 0.045)} />
      {/* Hochhäuser im Dunst: Lichtseite rechts, Fensterbänder, Dachaufbauten */}
      {stadt.map(({ x0: x, i }) => {
        const h = 46 + zufall(i * 5.1) * 74
        const w = 15 + zufall(i * 3.3) * 13
        const y = y0 + 20
        const f = [mische(P.petrol.licht, P.blau.licht, 0.4), P.creme.schatten, P.blau.licht, P.terra.licht][((i % 4) + 4) % 4]
        const d = 0.56
        const art = Math.floor(zufall(i * 9.7) * 3)
        return (
          <g key={i}>
            <Fl d={re(x, y - h, w, h)} f={dunst(f, d)} />
            <Fl d={re(x, y - h, w * 0.3, h)} f={dunst(ton(f, -0.07), d)} />
            <Fl d={re(x + w - 2, y - h, 2, h)} f={dunst(ton(f, 0.09), d)} />
            <Fl d={art === 0 ? reihe(Math.floor(h / 7) - 1, (k) => re(x + 2, y - h + 5 + k * 7, w - 4, 2.6)).join('') : reihe(Math.floor(h / 7) - 1, (k) => reihe(3, (j) => (zufall(i + k * 3 + j) < 0.85 ? re(x + w * (0.14 + j * 0.27), y - h + 5 + k * 7, w * 0.17, 3.6) : '')).join('')).join('')} f={dunst(ton(f, -0.13), d)} />
            <Fl d={art === 1 ? re(x + w * 0.25, y - h - 6, w * 0.5, 6) + re(x + w * 0.48, y - h - 18, 1, 12) : art === 2 ? `M${x} ${z(y - h)}l${z(w)} -7v7z` : re(x - 1, y - h - 1.6, w + 2, 2.4)} f={dunst(ton(f, -0.04), d)} />
          </g>
        )
      })}
      <Fl d={huegel(y0 + 22, 150, 34, 8)} f={G(0.36, -0.02)} />
      {/* Feldstücke in wechselnden Grüntönen mit hellen Rainen */}
      {land.map(({ x, i, r }) => {
        const y = y0 + 8 + r * 5
        const w = 58 + r * 34
        const f = [G(0.34, 0.07), dunst(P.ocker.licht, 0.42), G(0.34, 0.02)][((i % 3) + 3) % 3]
        return (
          <g key={i}>
            <path d={`M${z(x)} ${z(y + 26)}l${z(w * 0.2)} ${z(-25)}q${z(w * 0.3)} -8 ${z(w * 0.6)} -1l${z(w * 0.2)} 26z`} fill={f} />
            <Li d={reihe(4, (k) => `M${z(x + w * (0.05 + k * 0.03) + 1)} ${z(y + 20 - k * 6)}q${z(w * (0.42 - k * 0.03))} -7 ${z(w * (0.88 - k * 0.06))} -0.6`).join('')} f={G(0.3, -0.05)} b={0.9} />
          </g>
        )
      })}
      {fern.filter((f) => f.art === 'muehle' && f.x > von - 140 && f.x < bis + 140).map((f) => <Muehle key={f.x} x={f.x} y={y0 + 40} />)}
      <Fl d={raster(von, bis, 27, 0, 1, 40).map(({ x, i, x0 }) => (zufall(i * 3.9) < (zone(x0) === 'stadt' ? 0.5 : 0.8) ? palme(x, y0 + 16 + zufall(i * 2) * 8, 34 + zufall(i * 6) * 22, i) : '')).join('')} f={G(0.28, -0.06)} />
      {/* Baumreihe, darunter Dächer */}
      <Fl d={raster(von, bis, 30, 0, 1, 40).map(({ x0, i }) => wolke(x0 + zufall(i) * 12, y0 + 36, 24, 14 + zufall(i * 3) * 9, i, 7)).join('')} f={G(0.3, -0.06)} />
      <Fl d={raster(von, bis, 30, 0, 1, 40).map(({ x0, i }) => wolke(x0 + 7 + zufall(i) * 12, y0 + 31, 15, 8 + zufall(i * 3) * 6, i + 5, 6)).join('')} f={G(0.3, 0.02)} />
      {raster(von, bis, 74, 0, 1, 80).map(({ x0, i }) => {
        const prov = zone(x0) === 'provinz'
        if (zufall(i * 4.4) < (prov ? 0.55 : 0.28)) return null
        const [x, w, h] = [x0 + zufall(i) * 26, 30 + zufall(i * 2) * 16, 15 + zufall(i * 6) * 6]
        const y = y0 + 46
        const dach = prov ? P.ocker.schatten : [P.terra.licht, P.rot.licht, P.petrol.licht, P.ocker.grund][((i % 4) + 4) % 4]
        const [d, wd] = [dunst(dach, 0.32), dunst(prov ? P.ocker.licht : P.creme.grund, 0.24)]
        return (
          <g key={i}>
            <Fl d={re(x, y - h, w, h)} f={wd} />
            <Fl d={re(x, y - h, w * 0.22, h)} f={ton(wd, -0.06)} />
            <Fl d={re(x + w * 0.32, y - h + 5, 4.6, 5) + re(x + w * 0.62, y - h + 5, 4.6, 5)} f={ton(wd, -0.2)} />
            <Fl d={`M${z(x - 4)} ${z(y - h)}l8 -10h${z(w - 8)}l8 10z`} f={d} />
            <Fl d={`M${z(x + w - 4)} ${z(y - h - 10)}l8 10h-13z`} f={ton(d, 0.05)} />
          </g>
        )
      })}
      <Fl d={raster(von, bis, 24, 0, 1, 30).map(({ x0, i }) => wolke(x0 + zufall(i + 40) * 10, y0 + 54, 20, 11 + zufall(i * 5) * 6, i + 60, 6)).join('') + re(von - 2, y0 + 54, b + 4, 60)} f={G(0.16, -0.1)} />
      <Fl d={raster(von, bis, 24, 0, 1, 30).map(({ x0, i }) => wolke(x0 + 6 + zufall(i + 40) * 10, y0 + 49, 11, 6 + zufall(i * 5) * 4, i + 70, 5)).join('')} f={G(0.16, -0.03)} />
    </g>
  )
}

/* ---------------- zweite Häuserreihe ---------------- */

const T = 0.3
const FUSS = -84

function Hinterhaus({ x, w, i, q }: { x: number; w: number; i: number; q: Zone }) {
  const r = (k: number) => zufall(i * 5.3 + k * 2.1)
  const st = q === 'stadt' ? 2 + Math.floor(r(2) * 2.6) : 1 + Math.floor(r(2) * (q === 'vorort' ? 1.7 : 0.4))
  const h = (q === 'provinz' ? 12 : 26) + st * 25
  const y = FUSS - h
  const f = [P.creme.schatten, P.petrol.licht, P.ocker.licht, P.blau.licht, P.terra.licht, P.gruen.licht, P.rot.licht][(i * 3 + Math.floor(r(4) * 2)) % 7]
  const s = stufen(mische(ton(f, 0.02, 0.8), P.creme.grund, 0.3))
  const nf = Math.max(2, Math.round(w / 17))
  const art = q === 'stadt' ? Math.floor(r(5) * 4) : q === 'vorort' ? [0, 0, 1, 3][Math.floor(r(5) * 4)] : 0
  const dach = stufen(q === 'provinz' && r(6) < 0.5 ? P.ocker.schatten : [P.terra.grund, P.rot.grund, P.petrol.grund, P.blau.grund][Math.floor(r(6) * 4)])
  const fenster = (dx: number, dy: number, bb: number, hh: number) => reihe(st + (q === 'provinz' ? 0 : 1), (k) => reihe(nf, (j) => (zufall(i + k * 3 + j * 7) < 0.9 ? re(x + (w / nf) * (j + 0.5) - bb / 2 + dx, y + 8 + k * 25 + dy, bb, hh) : '')).join('')).join('')
  return (
    <g>
      <Fl d={re(x, y, w, h)} f={dunst(s.grund, T)} />
      <Fl d={re(x, y, w * 0.12, h)} f={dunst(s.schatten, T)} />
      <Fl d={re(x + w - 2, y, 2, h)} f={dunst(s.kante, T)} />
      <Fl d={reihe(st, (k) => re(x, y + 25 + k * 25 - 2, w, 1.6)).join('')} f={dunst(s.licht, T)} />
      <Fl d={fenster(-0.6, -0.6, 9.4, 13)} f={dunst(s.schatten, T)} />
      <Fl d={fenster(0, 0, 8, 11.6)} f={FERNFENSTER} />
      <Fl d={fenster(1.4, 1.4, 3, 8.6)} f={dunst(N.glasS, 0.3)} />
      <Fl d={fenster(0, 12, 10.4, 1.6)} f={dunst(s.kante, T)} />
      {art === 0 ? (
        <>
          <Fl d={`M${z(x - 4)} ${z(y)}l9 -15h${z(w - 10)}l9 15z`} f={dunst(dach.grund, T)} />
          <Fl d={`M${z(x + w - 5)} ${z(y - 15)}l9 15h-14z`} f={dunst(dach.licht, T)} />
          <Fl d={reihe(Math.floor(w / 6), (k) => re(x + 5 + k * 6, y - 14, 1, 14)).join('') + re(x - 4, y - 1, w + 8, 1.6)} f={dunst(dach.schatten, T)} />
        </>
      ) : art === 1 ? (
        <>
          <Fl d={re(x - 1, y - 5, w + 2, 5.4)} f={dunst(s.licht, T)} />
          <Fl d={re(x + w * 0.56, y - 19, 11, 12)} f={dunst(P.blau.grund, T)} />
          <Fl d={re(x + w * 0.56, y - 19, 3, 12)} f={dunst(P.blau.schatten, T)} />
          <Fl d={re(x + w * 0.56 + 1, y - 7, 1.4, 3) + re(x + w * 0.56 + 8, y - 7, 1.4, 3) + re(x + w * 0.26, y - 24, 1, 19) + re(x + w * 0.26 - 4, y - 21, 9, 1) + re(x + w * 0.26 - 3, y - 17, 7, 1)} f={dunst(N.asphaltS, T)} />
        </>
      ) : art === 2 ? (
        <>
          <Fl d={re(x, y - 4, w, 4.4) + `M${z(x + w * 0.24)} ${z(y - 4)}q2 -9 ${z(w * 0.26)} -9.6q${z(w * 0.24)} 0.6 ${z(w * 0.26)} 9.6z`} f={dunst(s.licht, T)} />
          <Fl d={re(x - 1, y - 0.6, w + 2, 1.8)} f={dunst(s.tief, T)} />
        </>
      ) : (
        <>
          <Fl d={re(x + w * 0.4, y - 17, w * 0.5, 17)} f={dunst(s.schatten, T)} />
          <Fl d={re(x + w * 0.4 - 2, y - 19, w * 0.5 + 4, 2.4)} f={dunst(dach.grund, T)} />
          <Fl d={re(x - 1, y - 2.4, w + 2, 3)} f={dunst(s.kante, T)} />
          <Fl d={re(x + w * 0.56, y - 12, 6, 8)} f={dunst(N.asphaltS, T)} />
        </>
      )}
    </g>
  )
}
/** eigene Farbe, damit die Lampen am Abend diese Fenster finden */
export const FERNFENSTER = dunst(mische(N.dunkel, P.petrol.grund, 0.6), 0.42)

export function Hinterhaeuser({ von, bis, zone }: { von: number; bis: number; zone: (x: number) => Zone }) {
  return (
    <g>
      {/* Baumgürtel auf ganzer Länge: In der Provinz füllt er, was in der Stadt Häuser füllen */}
      {raster(von, bis, 36, 3, 1, 50).filter((q) => zone(q.x0) !== 'stadt').map(({ x, i, r }) => {
        const h = zone(x) === 'provinz' ? 46 + r * 26 : 38 + r * 20
        return zufall(i * 2.3) < 0.24 ? (
          <Fl key={i} d={palme(x, FUSS, h * 1.7, i)} f={dunst(LAUB.schatten, 0.3)} />
        ) : (
          <g key={i}>
            <Fl d={wolke(x, FUSS - h * 0.62, 25, h * 0.4, i, 7) + wolke(x - 10, FUSS - h * 0.3, 21, h * 0.36, i + 3, 7) + re(x - 20, FUSS - h * 0.3, 40, h * 0.3)} f={dunst(LAUB.schatten, 0.34)} />
            <Fl d={wolke(x + 5, FUSS - h * 0.7, 17, h * 0.26, i + 8, 6) + wolke(x - 9, FUSS - h * 0.36, 12, h * 0.18, i + 5, 6)} f={dunst(LAUB.grund, 0.3)} />
            <Fl d={wolke(x + 9, FUSS - h * 0.8, 9, h * 0.13, i + 9, 5)} f={dunst(LAUB.licht, 0.3)} />
          </g>
        )
      })}
      {raster(von, bis, 57, 5, 1, 90).map(({ x0, i, r }) => {
        const q = zone(x0)
        if (zufall(i * 7.1) < (q === 'stadt' ? 0.04 : q === 'vorort' ? 0.34 : 0.8)) return null
        return <Hinterhaus key={i} x={x0 + (q === 'stadt' ? 0 : r * 12)} w={q === 'stadt' ? 58 : 38 + r * 14} i={i + 400} q={q} />
      })}
      <Fl d={re(von - 2, FUSS - 1, bis - von + 4, 60)} f={dunst(LAUB.grund, 0.3)} />
      <Fl d={raster(von, bis, 40).map(({ x0, i }) => graeser(x0, x0 + 40, FUSS, 7, i, 0.12)).join('')} f={dunst(LAUB.schatten, 0.3)} />
    </g>
  )
}

/* ---------------- Vordergrund ---------------- */

/** Dunkle Blätter an den Bildrändern: drei Töne, Licht auf der rechten Blatthälfte */
export function Randpflanze({ b, spiegel, saat }: { b: number; spiegel?: boolean; saat: number }) {
  const s = [mische(N.dunkel, P.gruen.schatten, 0.3), mische(N.dunkel, P.gruen.schatten, 0.55), mische(N.dunkel, P.gruen.grund, 0.8)]
  const blatt = (w: number, l: number, br: number, x: number) => {
    const [c, d] = [Math.sin((w * Math.PI) / 180), -Math.cos((w * Math.PI) / 180)]
    const q = (t: number, v: number) => `${z(x + c * l * t - d * br * v)} ${z(d * l * t + c * br * v)}`
    return { ganz: `M${q(0, 0.1)}C${q(0.3, 1)} ${q(0.7, 0.8)} ${q(1, 0)}C${q(0.7, -0.8)} ${q(0.3, -1)} ${q(0, -0.1)}z`, halb: `M${q(0, 0)}C${q(0.3, 1)} ${q(0.7, 0.8)} ${q(1, 0)}z`, ader: `M${q(0.04, 0)}L${q(0.94, 0)}` }
  }
  const l = reihe(8, (i) => blatt(-34 + i * 15 + zufall(saat + i) * 9, b * (0.62 + zufall(saat + i * 3) * 0.42), b * 0.12, (i - 2) * b * 0.05))
  const hinten = l.filter((_, i) => i % 2)
  const vorn = l.filter((_, i) => i % 2 === 0)
  return (
    <g transform={spiegel ? 'scale(-1 1)' : undefined}>
      <Fl d={hinten.map((k) => k.ganz).join('')} f={s[0]} />
      <Fl d={vorn.map((k) => k.ganz).join('')} f={s[1]} />
      <Fl d={vorn.map((k) => k.halb).join('')} f={s[2]} />
      <Li d={l.map((k) => k.ader).join('')} f={s[0]} b={0.9} />
    </g>
  )
}
