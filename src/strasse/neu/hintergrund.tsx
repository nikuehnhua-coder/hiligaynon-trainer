// Alles zwischen Bergen (ferne.tsx) und Häuserzeile, von hinten nach vorn immer dunkler und kräftiger: Hügel mit
// Skyline, dunstige zweite Häuserreihe. Weniger Details als vorn, aber gleiche Formensprache und Lichtrichtung.
import { mische, N, P, ton } from '../farben'
import { Fl, Li, re, reihe, stufen, z, zufall } from '../bauten/teile'
import type { Zone } from '../strassenzug'
import { graeser, LAUB, wolke } from './natur'
import { dunst, HORIZONT, type Fernblick } from './ferne'
import { raster, zug } from './raster'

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

/** `nass`: Davor liegt Wasser (weite.tsx). Dort keine Häuser, sonst gucken in sehr breiten Fenstern nur ihre Dächer heraus */
export function Hinterland({ von, bis, zone, fern, nass = () => false }: { von: number; bis: number; zone: (x: number) => Zone; fern: Fernblick[]; nass?: (x: number) => boolean }) {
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
        if (zufall(i * 4.4) < (prov ? 0.55 : 0.28) || nass(x0)) return null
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

/** `land`: 1 = Land, 0 = offene Fläche (weite.tsx): Dort läuft das Land flach aus, Bäume werden kleiner, Häuser hören vorher auf */
export function Hinterhaeuser({ von, bis, zone, land = () => 1 }: { von: number; bis: number; zone: (x: number) => Zone; land?: (x: number) => number }) {
  const boden = (x: number) => FUSS - 1 + (1 - land(x)) * 26
  return (
    <g>
      {/* Baumgürtel auf ganzer Länge: In der Provinz füllt er, was in der Stadt Häuser füllen */}
      {raster(von, bis, 36, 3, 1, 50).filter((q) => zone(q.x0) !== 'stadt').map(({ x, i, r }) => {
        const n = land(x)
        if (n < 0.22) return null
        const h = (zone(x) === 'provinz' ? 46 + r * 26 : 38 + r * 20) * (0.35 + 0.65 * n)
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
        if (land(x0 - 20) < 0.99 || land(x0 + 70) < 0.99) return null
        if (zufall(i * 7.1) < (q === 'stadt' ? 0.04 : q === 'vorort' ? 0.34 : 0.8)) return null
        return <Hinterhaus key={i} x={x0 + (q === 'stadt' ? 0 : r * 12)} w={q === 'stadt' ? 58 : 38 + r * 14} i={i + 400} q={q} />
      })}
      <Fl d={land(von) === 1 && land(bis) === 1 && land((von + bis) / 2) === 1 ? re(von - 2, FUSS - 1, bis - von + 4, 60) : `${zug(von - 2, bis + 2, boden, 6, 'M')}V${FUSS + 59}H${von - 2}z`} f={dunst(LAUB.grund, 0.3)} />
      <Fl d={raster(von, bis, 40).filter(({ x0 }) => land(x0) > 0.97 && land(x0 + 40) > 0.97).map(({ x0, i }) => graeser(x0, x0 + 40, FUSS, 7, i, 0.12)).join('')} f={dunst(LAUB.schatten, 0.3)} />
    </g>
  )
}

/* ---------------- Vordergrund ---------------- */

