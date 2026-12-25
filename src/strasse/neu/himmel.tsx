// Himmel hinter allen Ebenen: Verlauf nach der Uhrzeit, Sonne oder Mond, Sterne.
import { useMemo } from 'react'
import { mische } from '../farben'
import { reihe, zufall } from '../bauten/teile'
import type { Licht } from './tageszeit'

/** Lage von Sonne und Mond als Anteil der Breite */
export const STERN_X = 0.72
/** Wo Sonne oder Mond stehen und wie der Verlauf liegt; braucht auch das Intro, dessen Sonne genau hier ankommt */
export const gestirn = (l: Licht, horizont: number, b: number, s: number, rand = 0) => ({
  x: b * STERN_X,
  // Mittags stünde sie auf dem Handy halb über dem Bildschirm: Sie bleibt ganz im Bild, unter der Uhrleiste
  y: Math.max(rand + 17 * s + 10, horizont - (60 + l.hoehe * 175) * s),
  r: 17 * s * (l.mond > 0.5 ? 0.86 : 1),
  oben: Math.max(0, horizont - 420 * s),
})
/** `horizont`: Pixel vom oberen Rand bis zum Horizont; b = Breite in Pixeln, s = Pixel je Einheit */
export function Himmel({ l, horizont, b, s, rand = 0, name = 'tag', flach }: { name?: string; /** Über dieser Höhe einfarbig: In Safari liegt darüber die Uhrleiste, und die hat immer nur eine Farbe */ flach?: { bis: number; farbe: string }; /** Pixel, die oben nicht zu sehen sind */ rand?: number; l: Licht; horizont: number; b: number; s: number }) {
  const sterne = useMemo(() => reihe(46, (i) => ({ x: zufall(i * 3.7) * 100, y: zufall(i * 5.1) * 82, r: 0.7 + zufall(i * 9) * 1.1 })), [])
  const [f0, f1, f2, f3] = l.himmel
  const { x: sx, y: sy, oben } = gestirn(l, horizont, b, s, rand)
  const r = 17 * s
  return (
    <svg className="neu-himmel" width="100%" height={horizont + 60 * s} aria-hidden="true">
      <defs>
        <linearGradient id={`neu-himmel-${name}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={oben} y2={horizont}>
          <stop offset="0" stopColor={f0} />
          <stop offset="0.42" stopColor={f1} />
          <stop offset="0.76" stopColor={f2} />
          <stop offset="1" stopColor={f3} />
        </linearGradient>
        <radialGradient id={`neu-sonne-${name}`}>
          <stop offset="0" stopColor={l.sonne} stopOpacity="0.75" />
          <stop offset="0.35" stopColor={l.sonne} stopOpacity="0.28" />
          <stop offset="1" stopColor={l.sonne} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill={`url(#neu-himmel-${name})`} />
      {flach && <rect width="100%" height={flach.bis + 0.5} fill={flach.farbe} />}
      {l.sterne > 0.02 && <g fill="#f4f1dd" opacity={l.sterne}>{sterne.map((q, i) => <circle key={i} cx={`${q.x}%`} cy={(horizont * q.y) / 100} r={q.r} />)}</g>}
      <circle cx={sx} cy={sy} r={r * (l.mond > 0.5 ? 3.4 : 5.4)} fill={`url(#neu-sonne-${name})`} />
      <circle cx={sx} cy={sy} r={l.mond > 0.5 ? r * 0.86 : r} fill={l.sonne} />
      {l.mond > 0.5 && <g fill={mische(l.sonne, f1, 0.32)}><circle cx={sx - r * 0.24} cy={sy - r * 0.2} r={r * 0.17} /><circle cx={sx + r * 0.3} cy={sy + r * 0.12} r={r * 0.22} /><circle cx={sx - r * 0.1} cy={sy + r * 0.4} r={r * 0.12} /></g>}
    </svg>
  )
}
