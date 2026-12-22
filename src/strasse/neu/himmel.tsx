// Himmel hinter allen Ebenen: Verlauf nach der Uhrzeit, Sonne oder Mond, Sterne. Dazu der Ladebildschirm.
import { useMemo } from 'react'
import { mische } from '../farben'
import { reihe, zufall } from '../bauten/teile'
import type { Licht } from './tageszeit'

/** `horizont`: Pixel vom oberen Rand bis zum Horizont; b = Breite in Pixeln, s = Pixel je Einheit */
export function Himmel({ l, horizont, b, s, name = 'tag' }: { name?: string; l: Licht; horizont: number; b: number; s: number }) {
  const sterne = useMemo(() => reihe(46, (i) => ({ x: zufall(i * 3.7) * 100, y: zufall(i * 5.1) * 82, r: 0.7 + zufall(i * 9) * 1.1 })), [])
  const [f0, f1, f2, f3] = l.himmel
  const [sx, r] = [b * 0.72, 17 * s]
  const sy = horizont - (60 + l.hoehe * 175) * s
  return (
    <svg className="neu-himmel" width="100%" height={horizont + 60 * s} aria-hidden="true">
      <defs>
        <linearGradient id={`neu-himmel-${name}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={Math.max(0, horizont - 420 * s)} y2={horizont}>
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
      {l.sterne > 0.02 && <g fill="#f4f1dd" opacity={l.sterne}>{sterne.map((q, i) => <circle key={i} cx={`${q.x}%`} cy={(horizont * q.y) / 100} r={q.r} />)}</g>}
      <circle cx={sx} cy={sy} r={r * (l.mond > 0.5 ? 3.4 : 5.4)} fill={`url(#neu-sonne-${name})`} />
      <circle cx={sx} cy={sy} r={l.mond > 0.5 ? r * 0.86 : r} fill={l.sonne} />
      {l.mond > 0.5 && <g fill={mische(l.sonne, f1, 0.32)}><circle cx={sx - r * 0.24} cy={sy - r * 0.2} r={r * 0.17} /><circle cx={sx + r * 0.3} cy={sy + r * 0.12} r={r * 0.22} /><circle cx={sx - r * 0.1} cy={sy + r * 0.4} r={r * 0.12} /></g>}
    </svg>
  )
}

/** Liegt beim Start über der Szene, bis die sichtbaren Abschnitte gezeichnet sind */
export const Laden = ({ weg }: { weg: boolean }) => (
  <div className={`neu-laden ${weg ? 'weg' : ''}`} aria-hidden="true">
    <svg viewBox="0 0 120 66">
      <g className="wippt">
        <path d="M10 46V22q0 -8 8 -8h62q6 0 9 5l7 11h12q5 0 5 5v11z" fill="#1b7a7f" />
        <path d="M10 46V22q0 -8 8 -8h5q-6 2 -6 10v22z" fill="#0f5257" />
        <path d="M10 38h103v4H10z" fill="#dfae3d" />
        <path d="M10 42h103v2H10z" fill="#9b2f3a" />
        <path d="M22 20h13v10H22zM39 20h13v10H39zM56 20h13v10H56zM73 20h7q3 0 5 3l4 7H73z" fill="#d6efe6" />
        <path d="M16 10h68v4H16z" fill="#0f5257" />
        <circle cx="110" cy="35" r="2.6" fill="#f6ecca" />
      </g>
      {[32, 92].map((x) => <g key={x}><circle cx={x} cy="48" r="8.6" fill="#20393b" /><circle cx={x} cy="48" r="3.6" fill="#d9ddd2" /></g>)}
      <path className="strich" d="M-14 60H134" stroke="#0f5257" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="22 14" fill="none" />
    </svg>
  </div>
)
