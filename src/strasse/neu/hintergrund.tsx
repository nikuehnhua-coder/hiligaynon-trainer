// Alles hinter der Häuserzeile, von hinten nach vorn immer dunkler und kräftiger: Himmel, Berge, Hügel mit
// Skyline, dunstige zweite Häuserreihe. Weniger Details als vorn, aber gleiche Formensprache und Lichtrichtung.
import type { ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { Fl, Li, re, reihe, stufen, z, zufall } from '../bauten/teile'
import type { Zone } from '../strassenzug'
import { graeser, LAUB, wolke } from './natur'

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
        <Fl d={kreis(0, 0, 1) + re(x - b * 0.42, y - b * 0.06, b * 0.86, b * 0.16)} f="#d3e6e8" />
        <Fl d={kreis(0.12, -0.1, 0.9)} f="#eef5f0" />
        <Fl d={kreis(0.24, -0.2, 0.74)} f="#fdfcf5" />
      </g>
      <Fl d={`M${z(x - b * 0.62)} ${z(y + b * 0.13)}h${z(b * 0.5)}q3 1.4 0 2.8h${z(-b * 0.5)}q-3 -1.4 0 -2.8zM${z(x + b * 0.1)} ${z(y + b * 0.16)}h${z(b * 0.44)}q3 1.2 0 2.4h${z(-b * 0.44)}q-3 -1.2 0 -2.4z`} f="#eef5f0" o={0.8} />
    </g>
  )
}

export function Himmel({ von, bis, oben, breite, abend }: { von: number; bis: number; oben: number; breite: number; abend?: ReactNode }) {
  const sx = breite * 0.3
  const sy = Math.max(-430, HORIZONT - 250)
  const wolken = reihe(4, (r) => reihe(Math.ceil((bis - von) / (250 + r * 60)) + 1, (i) => ({ x: von + (i + zufall(i * 7 + r * 13) * 0.5) * (250 + r * 60), y: HORIZONT - 120 - r * 105 - zufall(i + r * 5) * 40, b: 74 + zufall(i * 3 + r) * 50 - r * 4, s: i * 9 + r * 31 }))).flat()
  return (
    <g>
      <defs>
        <linearGradient id="neu-himmel" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={Math.min(oben, -560)} y2={HORIZONT + 50}>
          <stop offset="0" stopColor="#55b2d6" />
          <stop offset="0.45" stopColor="#8fd0e2" />
          <stop offset="0.8" stopColor="#c4e7e4" />
          <stop offset="1" stopColor="#ecefd6" />
        </linearGradient>
      </defs>
      <rect x={von} y={oben - 900} width={bis - von} height={HORIZONT + 120 - oben + 900} fill="url(#neu-himmel)" />
      {/* Sonne mit weichen Ringen statt Verlauf */}
      {[[104, 0.13], [74, 0.17], [49, 0.24]].map(([r, o]) => <circle key={r} cx={sx} cy={sy} r={r} fill="#fff3cc" opacity={o} />)}
      <circle cx={sx} cy={sy} r="28" fill="#fff6da" />
      {abend}
      <Fl d={reihe(Math.ceil((bis - von) / 190), (i) => { const [x, y] = [von + i * 190 + zufall(i) * 90, HORIZONT - 60 - zufall(i * 3) * 60]; const w = 60 + zufall(i * 5) * 70; return `M${z(x)} ${z(y)}h${z(w)}q3 1.6 0 3.2h${z(-w)}q-3 -1.6 0 -3.2z` }).join('')} f="#f4f6e8" o={0.7} />
      {wolken.map((w, i) => <Wolke key={i} x={w.x} y={w.y} b={w.b} saat={w.s} />)}
      {/* Vögel */}
      <Li d={reihe(Math.ceil((bis - von) / 260), (i) => { const [x, y] = [von + 90 + i * 260 + zufall(i * 2) * 60, HORIZONT - 96 - zufall(i * 4) * 70]; return reihe(3, (k) => `M${z(x + k * 11)} ${z(y - (k % 2) * 6)}q2.4 -2.6 4 0q1.8 -2.6 4.2 -0.4`).join('') }).join('')} f={mische(N.dunkel, '#8fd0e2', 0.35)} b={0.9} rund />
    </g>
  )
}

/* ---------------- Berge ---------------- */

/** Bergkette aus Flächen: rechte Hänge in der Sonne, linke im Schatten, Rippen laufen vom Grat herab */
function Kette({ von, bis, basis, hoehe, schritt, saat, f }: { von: number; bis: number; basis: number; hoehe: number; schritt: number; saat: number; f: [string, string, string, string] }) {
  const n = Math.ceil((bis - von) / schritt) + 2
  const r = (k: number) => zufall(k * 1.73 + saat * 9.1)
  const g = reihe(n, (i) => ({ x: von + (i - 0.5 + (r(i) - 0.5) * 0.4) * schritt, y: basis - hoehe * (0.55 + r(i * 3 + 1) * 0.45) }))
  const tal = (i: number) => ({ x: g[i].x + (g[i + 1].x - g[i].x) * (0.4 + r(i * 5) * 0.2), y: basis - hoehe * (0.32 + r(i * 7 + 2) * 0.26) })
  const zack = (a: { x: number; y: number }, b: { x: number; y: number }, k: number) => {
    const p = [0.3, 0.62].map((t, j) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * (t + (r(k + j * 11) - 0.5) * 0.22) }))
    return p.map((q) => `L${z(q.x)} ${z(q.y)}`).join('') + `L${z(b.x)} ${z(b.y)}`
  }
  let grat = `M${von - 60} ${basis}L${z(g[0].x)} ${z(g[0].y)}`
  let licht = ''
  let schatten = ''
  let rippen = ''
  for (let i = 0; i < n - 1; i++) {
    const t = tal(i)
    const ab = zack(g[i], t, i * 13)
    const auf = zack(t, g[i + 1], i * 17)
    grat += ab + auf
    const d = g[i + 1]
    licht += `M${z(g[i].x)} ${z(g[i].y)}${ab}L${z(t.x + 6)} ${basis}L${z(g[i].x + schritt * 0.06)} ${basis}L${z(g[i].x + schritt * 0.1)} ${z(basis - hoehe * 0.3)}L${z(g[i].x - 3)} ${z(g[i].y + hoehe * 0.26)}z`
    schatten += `M${z(d.x)} ${z(d.y)}L${z(d.x - schritt * 0.09)} ${z(d.y + hoehe * 0.3)}L${z(d.x - schritt * 0.03)} ${z(basis - hoehe * 0.16)}L${z(d.x - schritt * 0.12)} ${basis}L${z(d.x - schritt * 0.24)} ${basis}L${z(d.x - schritt * 0.2)} ${z(d.y + hoehe * 0.36)}z`
    rippen += `M${z(g[i].x + schritt * 0.16)} ${z(g[i].y + (t.y - g[i].y) * 0.55)}l${z(schritt * 0.05)} ${z(hoehe * 0.24)}l${z(-schritt * 0.03)} ${z(hoehe * 0.2)}l${z(-schritt * 0.03)} ${z(-hoehe * 0.24)}z`
  }
  return (
    <g>
      <path d={`${grat}V${basis + 6}H${von - 60}z`} fill={f[1]} />
      <Fl d={licht} f={f[0]} />
      <Fl d={schatten} f={f[2]} />
      <Fl d={rippen} f={f[1]} />
      <Fl d={re(von - 60, basis - 3, bis - von + 160, 60)} f={f[3]} />
    </g>
  )
}

export function Berge({ von, bis }: { von: number; bis: number }) {
  const t = (f: string, d: number): [string, string, string, string] => [dunst(ton(f, 0.05), d), dunst(f, d), dunst(ton(f, -0.06), d), dunst(ton(f, 0.03), d + 0.08)]
  const kuehl = mische(P.petrol.licht, P.blau.licht, 0.5)
  return (
    <g>
      <Kette von={von} bis={bis} basis={HORIZONT + 26} hoehe={128} schritt={190} saat={4} f={t(kuehl, 0.72)} />
      <Kette von={von} bis={bis} basis={HORIZONT + 32} hoehe={86} schritt={132} saat={9} f={t(mische(P.petrol.licht, P.gruen.licht, 0.25), 0.56)} />
      <Fl d={reihe(Math.ceil((bis - von) / 210), (i) => { const x = von + i * 210 + zufall(i) * 60; return `M${z(x)} ${HORIZONT - 6}h150q5 3 0 6h-150q-5 -3 0 -6z` }).join('')} f="#eef6ea" o={0.5} />
      <Kette von={von} bis={bis} basis={HORIZONT + 44} hoehe={56} schritt={104} saat={15} f={t(mische(P.petrol.licht, P.gruen.licht, 0.6), 0.42)} />
    </g>
  )
}

/* ---------------- Hügel, Palmen, Skyline ---------------- */

const palme = (x: number, y: number, h: number, s: number) => {
  const [a, c] = [x + h * 0.1, y - h]
  const w = (dx: number, dy: number) => `M${z(a)} ${z(c)}q${z(dx * 0.4)} ${z(dy - h * 0.1)} ${z(dx)} ${z(dy + h * 0.12)}q${z(-dx * 0.4)} ${z(-h * 0.06)} ${z(-dx)} ${z(-dy - h * 0.12)}z`
  const l = h * (0.3 + zufall(s) * 0.06)
  return `M${z(x - 1.1)} ${y}Q${z(x)} ${z(y - h * 0.6)} ${z(a - 0.6)} ${z(c)}h1.4Q${z(x + 2)} ${z(y - h * 0.6)} ${z(x + 1.3)} ${y}z` + w(l, 0) + w(-l, 0) + w(l * 0.8, -h * 0.13) + w(-l * 0.8, -h * 0.13) + w(l * 0.55, h * 0.12) + w(-l * 0.55, h * 0.12)
}

export function Hinterland({ von, bis, zone }: { von: number; bis: number; zone: (x: number) => Zone }) {
  const b = bis - von
  const y0 = HORIZONT + 44
  const G = (d: number, l = 0) => dunst(ton(P.gruen.licht, l), d)
  const huegel = (y: number, w: number, h: number, s: number) => `M${von} ${y + 80}V${y}` + reihe(Math.ceil(b / w) + 1, (i) => `q${z(w * 0.5)} ${z(-h * (0.6 + zufall(i + s) * 0.8))} ${w} 0`).join('') + 'v80z'
  const stadt = reihe(Math.ceil(b / 21), (i) => ({ x: von + i * 21, i })).filter((q) => zone(q.x) === 'stadt' && zufall(q.i * 2.7) < 0.74)
  return (
    <g>
      <Fl d={huegel(y0, 210, 40, 2)} f={G(0.5)} />
      <Fl d={reihe(Math.ceil(b / 210) + 1, (i) => `M${z(von + i * 210 + 105)} ${z(y0 - 14)}q60 2 105 16h-90z`).join('')} f={G(0.5, 0.045)} />
      {/* Hochhäuser im Dunst: Lichtseite rechts, Fensterbänder, Dachaufbauten */}
      {stadt.map(({ x, i }) => {
        const h = 46 + zufall(i * 5.1) * 74
        const w = 15 + zufall(i * 3.3) * 13
        const y = y0 + 20
        const f = [mische(P.petrol.licht, P.blau.licht, 0.4), P.creme.schatten, P.blau.licht, P.terra.licht][i % 4]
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
      <Fl d={reihe(Math.ceil(b / 27), (i) => (zufall(i * 3.9) < 0.6 ? palme(von + i * 27 + zufall(i) * 14, y0 + 16 + zufall(i * 2) * 8, 34 + zufall(i * 6) * 22, i) : '')).join('')} f={G(0.28, -0.06)} />
      {/* Baumreihe, darunter Dächer */}
      <Fl d={reihe(Math.ceil(b / 30), (i) => wolke(von + i * 30 + zufall(i) * 12, y0 + 36, 24, 14 + zufall(i * 3) * 9, i, 7)).join('')} f={G(0.3, -0.06)} />
      <Fl d={reihe(Math.ceil(b / 30), (i) => wolke(von + i * 30 + 7 + zufall(i) * 12, y0 + 31, 15, 8 + zufall(i * 3) * 6, i + 5, 6)).join('')} f={G(0.3, 0.02)} />
      {reihe(Math.ceil(b / 74), (i) => {
        if (zufall(i * 4.4) < 0.28) return null
        const [x, w, h] = [von + i * 74 + zufall(i) * 26, 30 + zufall(i * 2) * 16, 15 + zufall(i * 6) * 6]
        const y = y0 + 46
        const [d, wd] = [dunst([P.terra.licht, P.rot.licht, P.petrol.licht, P.ocker.grund][i % 4], 0.32), dunst(P.creme.grund, 0.24)]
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
      <Fl d={reihe(Math.ceil(b / 24), (i) => wolke(von + i * 24 + zufall(i + 40) * 10, y0 + 54, 20, 11 + zufall(i * 5) * 6, i + 60, 6)).join('') + re(von, y0 + 54, b, 60)} f={G(0.16, -0.1)} />
      <Fl d={reihe(Math.ceil(b / 24), (i) => wolke(von + i * 24 + 6 + zufall(i + 40) * 10, y0 + 49, 11, 6 + zufall(i * 5) * 4, i + 70, 5)).join('')} f={G(0.16, -0.03)} />
    </g>
  )
}

/* ---------------- zweite Häuserreihe ---------------- */

export function Hinterhaeuser({ von, bis, zone }: { von: number; bis: number; zone: (x: number) => Zone }) {
  const fuss = -84
  const teile: ReactNode[] = []
  let x = von
  let i = 0
  const T = 0.3
  while (x < bis) {
    const q = zone(x)
    const r = (k: number) => zufall(i * 5.3 + k * 2.1)
    if (r(1) < (q === 'stadt' ? 0.08 : q === 'vorort' ? 0.36 : 0.7)) {
      const w = q === 'stadt' ? 26 : 44
      const m = x + w / 2
      teile.push(
        <g key={i}>
          <Fl d={wolke(m, fuss - 42, w * 0.62, 26, i, 7) + wolke(m - w * 0.3, fuss - 24, w * 0.5, 22, i + 3, 7) + re(x, fuss - 26, w, 26)} f={dunst(LAUB.schatten, 0.32)} />
          <Fl d={wolke(m + 5, fuss - 47, w * 0.4, 15, i + 8, 6) + wolke(m - w * 0.22, fuss - 28, w * 0.28, 11, i + 5, 6)} f={dunst(LAUB.grund, 0.28)} />
          <Fl d={wolke(m + 9, fuss - 52, w * 0.22, 8, i + 9, 5)} f={dunst(LAUB.licht, 0.28)} />
        </g>,
      )
      x += w
    } else {
      const st = q === 'stadt' ? 2 + Math.floor(r(2) * 2.6) : 1 + Math.floor(r(2) * 1.7)
      const w = 40 + r(3) * 30
      const h = 26 + st * 25
      const y = fuss - h
      const f = [P.creme.schatten, P.petrol.licht, P.ocker.licht, P.blau.licht, P.terra.licht, P.gruen.licht, P.rot.licht][(i * 3 + Math.floor(r(4) * 2)) % 7]
      const s = stufen(mische(ton(f, 0.02, 0.8), P.creme.grund, 0.3))
      const nf = Math.max(2, Math.round(w / 17))
      const art = Math.floor(r(5) * 4)
      const dach = stufen([P.terra.grund, P.rot.grund, P.petrol.grund, P.blau.grund][Math.floor(r(6) * 4)])
      const X = x
      const fenster = (dx: number, dy: number, bb: number, hh: number) => reihe(st + 1, (k) => reihe(nf, (j) => (zufall(i + k * 3 + j * 7) < 0.9 ? re(X + (w / nf) * (j + 0.5) - bb / 2 + dx, y + 8 + k * 25 + dy, bb, hh) : '')).join('')).join('')
      teile.push(
        <g key={i}>
          <Fl d={re(X, y, w, h)} f={dunst(s.grund, T)} />
          <Fl d={re(X, y, w * 0.12, h)} f={dunst(s.schatten, T)} />
          <Fl d={re(X + w - 2, y, 2, h)} f={dunst(s.kante, T)} />
          <Fl d={reihe(st, (k) => re(X, y + 25 + k * 25 - 2, w, 1.6)).join('')} f={dunst(s.licht, T)} />
          <Fl d={fenster(-0.6, -0.6, 9.4, 13)} f={dunst(s.schatten, T)} />
          <Fl d={fenster(0, 0, 8, 11.6)} f={dunst(mische(N.dunkel, P.petrol.grund, 0.6), 0.42)} />
          <Fl d={fenster(1.4, 1.4, 3, 8.6)} f={dunst(N.glasS, 0.3)} />
          <Fl d={fenster(0, 12, 10.4, 1.6)} f={dunst(s.kante, T)} />
          {art === 0 ? (
            <>
              <Fl d={`M${z(X - 4)} ${z(y)}l9 -15h${z(w - 10)}l9 15z`} f={dunst(dach.grund, T)} />
              <Fl d={`M${z(X + w - 5)} ${z(y - 15)}l9 15h-14z`} f={dunst(dach.licht, T)} />
              <Fl d={reihe(Math.floor(w / 6), (k) => re(X + 5 + k * 6, y - 14, 1, 14)).join('') + re(X - 4, y - 1, w + 8, 1.6)} f={dunst(dach.schatten, T)} />
            </>
          ) : art === 1 ? (
            <>
              <Fl d={re(X - 1, y - 5, w + 2, 5.4)} f={dunst(s.licht, T)} />
              <Fl d={re(X + w * 0.56, y - 19, 11, 12)} f={dunst(P.blau.grund, T)} />
              <Fl d={re(X + w * 0.56, y - 19, 3, 12)} f={dunst(P.blau.schatten, T)} />
              <Fl d={re(X + w * 0.56 + 1, y - 7, 1.4, 3) + re(X + w * 0.56 + 8, y - 7, 1.4, 3) + re(X + w * 0.26, y - 24, 1, 19) + re(X + w * 0.26 - 4, y - 21, 9, 1) + re(X + w * 0.26 - 3, y - 17, 7, 1)} f={dunst(N.asphaltS, T)} />
            </>
          ) : art === 2 ? (
            <>
              <Fl d={re(X, y - 4, w, 4.4) + `M${z(X + w * 0.24)} ${z(y - 4)}q2 -9 ${z(w * 0.26)} -9.6q${z(w * 0.24)} 0.6 ${z(w * 0.26)} 9.6z`} f={dunst(s.licht, T)} />
              <Fl d={re(X - 1, y - 0.6, w + 2, 1.8)} f={dunst(s.tief, T)} />
            </>
          ) : (
            <>
              <Fl d={re(X + w * 0.4, y - 17, w * 0.5, 17)} f={dunst(s.schatten, T)} />
              <Fl d={re(X + w * 0.4 - 2, y - 19, w * 0.5 + 4, 2.4)} f={dunst(dach.grund, T)} />
              <Fl d={re(X - 1, y - 2.4, w + 2, 3)} f={dunst(s.kante, T)} />
              <Fl d={re(X + w * 0.56, y - 12, 6, 8)} f={dunst(N.asphaltS, T)} />
            </>
          )}
        </g>,
      )
      x += w + (q === 'stadt' ? 0 : r(7) * 14)
    }
    i++
  }
  return (
    <g>
      {teile}
      <Fl d={re(von, fuss - 1, bis - von, 40)} f={dunst(LAUB.grund, 0.3)} />
      <Fl d={graeser(von, bis, fuss, 7, 3, 0.12)} f={dunst(LAUB.schatten, 0.3)} />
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
