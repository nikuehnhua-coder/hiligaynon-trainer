// Wahrzeichen im neuen Stil: Jaro Cathedral mit freistehendem Glockenturm, Pfarrkirche von Arevalo mit Blumenständen,
// Hafen von Lapuz. Fußpunkt y = 0, Mitte x = 0. Bauformen nach echten Merkmalen (Treppen zur Candelaria, Ziegelturm
// in drei Geschossen), im Einzelnen frei gestaltet.
import type { ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import {
  Balken, Baluster, BLECH, bogenfeld, EISEN, Fahnen, Fl, GlasSchatten, HOLZ, INNEN, INNEN_W, Laibung, LAMPE, Li, re, reihe, SCHEIN, Spiegel,
  Steine, stufen, Text, Wurf, wurf, z, zufall, type Stufen,
} from '../bauten/teile'
import { Rollladen } from './laeden'
import { Busch, graeser, LAUB, Mensch, Palme } from './natur'

const W = stufen(ton(P.creme.grund, -0.005, 0.85)) // heller Putz der Kirchen
const Q = stufen(ton(P.creme.schatten, 0.03, 0.75)) // Kalkstein
const ZIEGEL = stufen(mische(P.terra.grund, P.rot.grund, 0.22))
const ROT = stufen(P.rot.grund)
const GOLD = stufen(P.ocker.licht)

/** Kreuz mit Kleeblattenden */
const Kreuz = ({ x, y, h = 15, f = EISEN }: { x: number; y: number; h?: number; f?: Stufen }) => (
  <>
    <Fl d={re(x - 0.8, y - h, 1.6, h) + re(x - h * 0.3, y - h * 0.72, h * 0.6, 1.6)} f={f.grund} />
    <Fl d={re(x + 0.2, y - h, 0.6, h) + re(x - h * 0.3, y - h * 0.72, h * 0.6, 0.6)} f={f.licht} />
    <Fl d={`M${z(x - 1.6)} ${z(y - h)}a1.6 1.2 0 1 0 3.2 0a1.6 1.2 0 1 0 -3.2 0zM${z(x - 2)} ${y}h4l-1 -1.6h-2z`} f={f.grund} />
  </>
)

/** Rundbogenfenster: Steinfassung, Laibung, Glas mit Sprossen; oder Schallöffnung mit Glocke bzw. Lamellen */
function Bogen({ x, y, b, h, s, r = 2.4, innen = 'glas', auf }: { x: number; y: number; b: number; h: number; s: Stufen; r?: number; innen?: 'glas' | 'glocke' | 'dunkel' | 'warm'; auf: string }) {
  const l = x - b / 2
  const t = Math.min(2.6, b * 0.16)
  const g = [l + t, y + t * 0.8, b - t * 1.3, h - t * 0.8] as const
  const gs = g[2] / 2
  const id = `bo-${Math.round(x * 10)}-${Math.round(-y * 10)}`
  return (
    <g>
      <Wurf d={bogenfeld(l - r - 1.6, y - r + 2.4, b + 2 * r, h + r - 1, b / 2 + r)} auf={auf} />
      <Fl d={bogenfeld(l - r, y - r, b + 2 * r, h + r, b / 2 + r)} f={s.grund} />
      <Fl d={re(l + b + r - 0.8, y + b / 2, 0.8, h - b / 2)} f={s.kante} />
      <Fl d={re(l - r, y + b / 2, 0.9, h - b / 2)} f={s.schatten} />
      <Fl d={bogenfeld(l, y, b, h, b / 2)} f={s.tief} />
      <Fl d={re(l, y + b / 2, t, h - b / 2)} f={s.licht} />
      <clipPath id={id}>
        <path d={bogenfeld(g[0], g[1], g[2], g[3], gs)} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <Fl d={re(g[0], g[1], g[2], g[3])} f={innen === 'glas' ? mische(N.glasS, P.petrol.grund, 0.35) : innen === 'warm' ? INNEN_W : INNEN} />
        {innen === 'glas' && (
          <>
            <Fl d={reihe(4, (i) => re(g[0], g[1] + g[3] * (0.12 + i * 0.24), g[2], g[3] * 0.1)).join('')} f={P.ocker.licht} o={0.45} />
            <Fl d={re(g[0], g[1] + g[3] * 0.36, g[2] / 2, g[3] * 0.2)} f={P.rot.licht} o={0.5} />
            <Spiegel x={g[0]} y={g[1]} b={g[2]} h={g[3]} o={0.24} />
          </>
        )}
        {innen === 'glocke' && (
          <>
            <Fl d={re(g[0], g[1] + gs * 0.9, g[2], 1.6)} f={HOLZ.grund} />
            <path d={`M${z(x - gs * 0.62)} ${z(y + h * 0.66)}q${z(gs * 0.24)} -2 ${z(gs * 0.2)} ${z(-h * 0.2)}q0.4 ${z(-h * 0.12)} ${z(gs * 0.5)} ${z(-h * 0.12)}q${z(gs * 0.5)} 0 ${z(gs * 0.5)} ${z(h * 0.12)}q0 ${z(h * 0.16)} ${z(gs * 0.24)} ${z(h * 0.2)}z`} fill={GOLD.schatten} />
            <path d={`M${z(x + gs * 0.12)} ${z(y + h * 0.66)}q0 ${z(-h * 0.2)} ${z(gs * 0.06)} ${z(-h * 0.31)}q${z(gs * 0.36)} 0 ${z(gs * 0.36)} ${z(h * 0.11)}q0 ${z(h * 0.16)} ${z(gs * 0.24)} ${z(h * 0.2)}z`} fill={GOLD.kante} />
            <circle cx={x} cy={y + h * 0.69} r={gs * 0.16} fill={GOLD.dunkel} />
          </>
        )}
        <Fl d={re(g[0], g[1], g[2], gs * 0.7) + re(g[0] + g[2] * 0.84, g[1], g[2] * 0.16, g[3])} f={ton(N.dunkel, -0.05)} o={0.4} />
      </g>
      {innen === 'glas' && <Fl d={re(x - 0.4 + t * 0.3, g[1], 0.8, g[3]) + reihe(Math.max(1, Math.round(h / 9)), (i) => re(g[0], y + b / 2 + i * 8, g[2], 0.7)).join('')} f={s.kante} />}
      <Balken x={l - r - 1.4} y={y + h} b={b + 2 * r + 2.8} h={2} t={2.6} s={s} auf={auf} unten={999} />
    </g>
  )
}

/** Wandpfeiler mit Basis, Kapitell und Schattenkante */
const Pfeiler = ({ x, y, b, h, s, auf, t = 3 }: { x: number; y: number; b: number; h: number; s: Stufen; auf: string; t?: number }) => (
  <>
    <Wurf d={wurf(x, y, b, h, t, -999, 0)} auf={auf} />
    <Fl d={re(x, y, b, h)} f={s.licht} />
    <Fl d={re(x, y, b * 0.24, h)} f={s.schatten} />
    <Fl d={re(x + b - 1, y, 1, h)} f={s.kante} />
    <Fl d={re(x - 1.2, y, b + 2.4, 3) + re(x - 1.2, y + h - 5, b + 2.4, 5)} f={s.grund} />
    <Fl d={re(x - 1.2, y, b + 2.4, 0.9) + re(x - 1.2, y + h - 5, b + 2.4, 0.9)} f={s.kante} />
    <Fl d={re(x - 1.2, y + 3, b + 2.4, 0.9)} f={s.tief} />
  </>
)
/** Rundbogenfries: hängende kleine Bögen unter einem Gesims */
const Fries = ({ x, y, b, r, s, steig = 0 }: { x: number; y: number; b: number; r: number; s: Stufen; steig?: number }) => {
  const n = Math.round(b / (r * 2.6))
  const w = b / n
  const d = (dy: number) => reihe(n, (i) => { const [a, c] = [x + (i + 0.5) * w, y + dy + steig * (i + 0.5) * w]; return `M${z(a - r)} ${z(c + r * 1.7)}v${z(-r * 0.7)}a${r} ${r} 0 0 1 ${z(r * 2)} 0v${z(r * 0.7)}z` }).join('')
  return (
    <>
      <Fl d={d(0)} f={s.tief} />
      <Fl d={d(0.9)} f={s.schatten} />
    </>
  )
}

/* ================= Jaro ================= */

function Glockenturm({ x, alt }: { x: number; alt: boolean }) {
  const s = ZIEGEL
  const geschosse = [
    { b: 54, h: 78, oh: 46, ob: 15 },
    { b: 45, h: 60, oh: 32, ob: 14 },
    { b: 36, h: 46, oh: 24, ob: 12 },
  ]
  let y = 0
  return (
    <g>
      <Fl d={`M${x - 30} 0l-16 5h56l14 -5z`} f="#4d4632" o={0.24} />
      {geschosse.map((g, i) => {
        const o = y - g.h
        const l = x - g.b / 2
        const teil = (
          <g key={i}>
            <Fl d={re(l, o, g.b, g.h)} f={s.grund} />
            <Fl d={`M${l} ${o}h${g.b * 0.13}v${g.h * 0.3}l2 5v${g.h * 0.34}l-2 4V${y}h${-g.b * 0.13}z`} f={s.schatten} />
            <Fl d={re(l + g.b * 0.86, o, g.b * 0.14, g.h)} f={s.licht} />
            <Steine felder={[[l + 1, o + 4, g.b * 0.3, g.h * 0.36], [l + g.b * 0.7, o + g.h * 0.3, g.b * 0.28, g.h * 0.3], [l + 1, y - g.h * 0.3, g.b * 0.3, g.h * 0.28], [l + g.b * 0.68, y - g.h * 0.2, g.b * 0.3, g.h * 0.18]]} saat={31 + i * 9} s={s} bs={5.2} hs={2.5} dichte={0.72} fuge={0.4} />
            {/* Eckquader aus Kalkstein */}
            {[l, l + g.b - 5].map((qx, k) => (
              <g key={qx}>
                <Fl d={reihe(Math.floor(g.h / 7), (j) => re(k ? qx + (j % 2 ? 0 : 1.6) : qx, y - 7 - j * 7, j % 2 ? 5 : 3.4, 6)).join('')} f={k ? Q.licht : Q.schatten} />
                <Fl d={reihe(Math.floor(g.h / 7), (j) => re(k ? qx + (j % 2 ? 0 : 1.6) : qx, y - 1.6 - j * 7, j % 2 ? 5 : 3.4, 0.7)).join('')} f={Q.tief} />
              </g>
            ))}
            <Bogen x={x} y={y - g.oh - (i === 0 ? 0 : 7)} b={g.ob} h={g.oh} s={Q} innen={i === 0 ? 'dunkel' : 'glocke'} auf={s.grund} />
            {i === 0 && (
              <>
                {/* Tor mit Beschlägen, Rundfenster darüber */}
                <Fl d={re(x - 5.6, -30, 11.6, 30)} f={HOLZ.schatten} />
                <Fl d={reihe(4, (j) => re(x - 5.2 + j * 2.9, -30, 2.4, 30)).join('')} f={HOLZ.grund} />
                <Fl d={re(x - 5.6, -30, 11.6, 3)} f={HOLZ.dunkel} />
                <Fl d={re(x - 5.6, -22, 11.6, 1) + re(x - 5.6, -9, 11.6, 1)} f={EISEN.licht} />
                <circle cx={x} cy={-61} r="5" fill={Q.grund} />
                <circle cx={x} cy={-61} r="3.4" fill={INNEN} />
                <path d={`M${x - 3.4} -61a3.4 3.4 0 0 1 5.8 -2.4a5 5 0 0 0 -5.4 3.4z`} fill={Q.licht} />
              </>
            )}
            {i === 1 && <Baluster x={x - 8} y={y - 6.6} b={16} h={5.4} s={Q} schritt={2.6} />}
            {alt && <Fahnen l={[[l + 6, o + 3, 5, g.h * 0.24], [l + g.b * 0.72, o + 3, 4, g.h * 0.3]]} auf={s.grund} o={0.42} />}
          </g>
        )
        const gesims = (
          <g key={`g${i}`}>
            <Fl d={re(l, o, g.b, 4.6)} f={s.tief} />
            <Fl d={reihe(Math.floor(g.b / 4), (j) => re(l + 1 + j * 4, o + 0.6, 2, 2.2)).join('')} f={Q.schatten} />
            <Balken x={l - 3.4} y={o - 4} b={g.b + 6.8} h={4.6} t={0} s={Q} auf={s.grund} unten={999} />
            <Fl d={re(l - 1.6, o - 6, g.b + 3.2, 2.2)} f={Q.grund} />
            <Fl d={re(l - 1.6, o - 6, g.b + 3.2, 0.8)} f={Q.kante} />
          </g>
        )
        y = o - 6
        return [teil, gesims]
      })}
      {/* Tambour und Kuppel */}
      <Fl d={re(x - 14, y - 6, 28, 6)} f={Q.grund} />
      <Fl d={re(x - 14, y - 6, 5, 6)} f={Q.schatten} />
      <Fl d={re(x + 10, y - 6, 4, 6)} f={Q.licht} />
      <path d={`M${x - 15} ${y - 6}q0.6 -17 15 -19q14.4 2 15 19z`} fill={ROT.grund} />
      <path d={`M${x - 15} ${y - 6}q0.6 -17 15 -19q-7.6 6 -8.4 19z`} fill={ROT.schatten} />
      <path d={`M${x + 3} ${y - 24.6}q11.4 3 12 18.6h-4.4q-0.6 -12 -7.6 -18.6z`} fill={ROT.licht} />
      <Fl d={re(x - 16, y - 7.4, 32, 1.8)} f={Q.kante} />
      <Fl d={re(x - 3, y - 29, 6, 4.4) + re(x - 3.8, y - 30, 7.6, 1.4)} f={Q.licht} />
      <Fl d={re(x - 3, y - 29, 1.6, 4.4)} f={Q.schatten} />
      <Kreuz x={x} y={y - 30} h={14} />
      {/* Farn in den Fugen */}
      <Fl d={graeser(x - 25, x - 14, -84, 6, 3, 0.8) + graeser(x + 12, x + 20, -150, 5, 8, 0.8)} f={LAUB.grund} />
    </g>
  )
}

/** Candelaria: helles, weites Gewand, goldener Saum, Krone und Strahlenkranz, Kind und Kerze */
const Candelaria = ({ x, y }: { x: number; y: number }) => (
  <g>
    <Fl d={reihe(12, (i) => { const w = -Math.PI + (i * Math.PI) / 11; return `M${z(x + Math.cos(w) * 4.4)} ${z(y - 20 + Math.sin(w) * 4.4)}L${z(x + Math.cos(w - 0.06) * 8.4)} ${z(y - 20 + Math.sin(w - 0.06) * 8.4)}L${z(x + Math.cos(w + 0.06) * 8.4)} ${z(y - 20 + Math.sin(w + 0.06) * 8.4)}z` }).join('')} f={GOLD.grund} />
    <Fl d={`M${x - 7.4} ${y}l4.4 -16q3 -3 6 0l4.4 16z`} f={N.weiss} />
    <Fl d={`M${x - 7.4} ${y}l4.4 -16q1 -1.2 2 -1.6l-2.4 17.6z`} f={P.blau.licht} />
    <Fl d={`M${x + 7.4} ${y}l-4.4 -16q-0.6 -0.8 -1.4 -1.2l3 17.2z`} f={ton(P.blau.licht, 0.09)} />
    <Fl d={`M${x - 7.4} ${y}h14.8l-0.5 -1.8h-13.8z`} f={GOLD.licht} />
    <Fl d={re(x - 0.5, y - 12, 1, 10)} f={GOLD.licht} />
    <circle cx={x} cy={y - 19.4} r="2.5" fill="#c99570" />
    <Fl d={`M${x - 3} ${y - 20.6}l-0.4 -3l1.6 1.2l1.8 -2l1.8 2l1.6 -1.2l-0.4 3z`} f={GOLD.kante} />
    <circle cx={x + 3.4} cy={y - 12.6} r="1.5" fill="#c99570" />
    <Fl d={`M${x + 2} ${y - 11.4}h3l0.8 4h-4.4z`} f={GOLD.licht} />
    <Fl d={re(x - 5.6, y - 15, 0.8, 7)} f={N.weiss} />
    <circle cx={x - 5.2} cy={y - 16} r="1" fill={LAMPE} />
  </g>
)

export function JaroCathedral({ alt = true }: { alt?: boolean }) {
  const [l, r] = [-78, 74]
  const m = -2
  const H = 120
  const g = 176 // Giebelspitze
  return (
    <g>
      <Fl d={`M${l} 0l-14 5h150l16 -5z`} f="#4d4632" o={0.22} />
      <Glockenturm x={136} alt={alt} />

      {/* Langhaus und Seitenschiffe hinter der Fassade */}
      <Fl d={re(r - 2, -96, 24, 96)} f={W.grund} />
      <Fl d={re(r - 2, -96, 9, 96)} f={W.schatten} />
      <Fl d={re(r + 19, -92, 3, 92)} f={W.licht} />
      <Fl d={re(r - 2, -60, 24, 1.6) + re(r - 2, -7, 24, 7)} f={W.schatten} />
      <Fl d={re(r - 2, -8, 24, 1.2) + re(r - 2, -61, 24, 1.2)} f={W.kante} />
      <Fl d={`M${r - 2} -96L${r + 22} -87v4L${r - 2} -90z`} f={W.tief} />
      <Fl d={`M${r - 2} -108L${r + 26} -92.4v4L${r - 2} -98z`} f={ROT.grund} />
      <Fl d={`M${r - 2} -108L${r + 26} -92.4v1.2L${r - 2} -106.6z`} f={ROT.licht} />
      <Bogen x={r + 11} y={-62} b={8} h={30} s={Q} r={1.6} auf={W.licht} />

      {/* Fassade */}
      <path d={`M${l} 0V${-H - 3}L${m} ${-g - 7}L${r} ${-H - 3}V0z`} fill={W.grund} />
      <Fl d={`M${l} 0V${-H}l9 -5V0z`} f={W.schatten} />
      <Fl d={re(r - 5, -H, 5, H)} f={W.licht} />
      {/* Quaderlinien nur im Sockelgeschoss */}
      <Fl d={reihe(6, (i) => re(l + 12, -14 - i * 7, 28, 0.6) + re(r - 38, -14 - i * 7, 28, 0.6)).join('')} f={W.schatten} />
      {/* Giebelfeld */}
      <path d={`M${l + 10} ${-H - 1}L${m} ${-g + 9}L${r - 10} ${-H - 1}z`} fill={W.licht} />
      <Fl d={`M${l + 10} ${-H - 1}L${m} ${-g + 9}v5L${l + 19} ${-H - 1}z`} f={W.schatten} />
      <Fries x={l + 17} y={-H - 1} b={56} r={2.6} s={W} steig={-0.72} />
      <Fries x={m + 5} y={-g + 18} b={56} r={2.6} s={W} steig={0.72} />
      {/* Rosette */}
      <Wurf d={`M${m - 18.4} ${-H - 17.6}a17 17 0 1 0 34 0a17 17 0 1 0 -34 0z`} auf={W.grund} />
      <circle cx={m} cy={-H - 21} r="16.6" fill={W.licht} />
      <path d={`M${m - 16.6} ${-H - 21}a16.6 16.6 0 0 1 23 -15.4l-1 2.4a14 14 0 0 0 -19.4 13z`} fill={W.schatten} />
      <circle cx={m} cy={-H - 21} r="13.4" fill={Q.tief} />
      <circle cx={m + 0.5} cy={-H - 20.5} r="12.4" fill={mische(N.glasS, P.petrol.grund, 0.45)} />
      {reihe(8, (i) => {
        const w = (i * Math.PI) / 4 + Math.PI / 8
        return <circle key={i} cx={z(m + Math.cos(w) * 8.4)} cy={z(-H - 21 + Math.sin(w) * 8.4)} r="2.7" fill={[P.rot.licht, P.ocker.licht, P.blau.licht, P.petrol.licht][i % 4]} />
      })}
      <circle cx={m} cy={-H - 21} r="4" fill={P.ocker.licht} />
      <Li d={reihe(8, (i) => { const w = (i * Math.PI) / 4; return `M${z(m + Math.cos(w) * 4)} ${z(-H - 21 + Math.sin(w) * 4)}L${z(m + Math.cos(w) * 13)} ${z(-H - 21 + Math.sin(w) * 13)}` }).join('') + `M${m - 4} ${-H - 21}a4 4 0 1 0 8 0a4 4 0 1 0 -8 0`} f={W.kante} b={1.2} />
      <path d={`M${m - 12} ${-H - 21}a12.4 12.4 0 0 1 21 -9l-2 2a10 10 0 0 0 -16 8z`} fill={ton(N.dunkel, -0.05)} opacity="0.3" />
      {/* Ortgang */}
      <Fl d={`M${l - 5} ${-H + 2}L${m} ${-g - 4}L${r + 5} ${-H + 2}v-6L${m} ${-g - 11}L${l - 5} ${-H - 4}z`} f={W.licht} />
      <Fl d={`M${l - 5} ${-H + 2}L${m} ${-g - 4}L${r + 5} ${-H + 2}v1.8L${m} ${-g - 2}L${l - 5} ${-H + 3.8}z`} f={W.tief} />
      <Fl d={`M${l - 5} ${-H - 4}L${m} ${-g - 11}L${r + 5} ${-H - 4}v1.6L${m} ${-g - 9.2}L${l - 5} ${-H - 2.4}z`} f={ROT.grund} />
      <Fl d={`M${m} ${-g - 11}L${r + 5} ${-H - 4}v1.6L${m} ${-g - 9.2}z`} f={ROT.licht} />
      <Fl d={re(m - 4, -g - 16, 8, 7) + re(m - 5, -g - 17, 10, 1.6)} f={W.licht} />
      <Fl d={re(m - 4, -g - 16, 2, 7)} f={W.schatten} />
      <Kreuz x={m} y={-g - 17} h={17} />

      {/* Hauptgesims mit Bogenfries */}
      <Fries x={l + 12} y={-H + 6} b={36} r={2.4} s={W} />
      <Fries x={r - 48} y={-H + 6} b={36} r={2.4} s={W} />
      <Balken x={l - 4} y={-H - 1} b={r - l + 8} h={5} t={4} s={W} auf={W.grund} />
      {/* Geschossgesims */}
      <Balken x={l - 2} y={-60} b={r - l + 4} h={4} t={4} s={W} auf={W.grund} />

      {/* Fenster der Seitenachsen */}
      <Bogen x={l + 30} y={-104} b={14} h={36} s={Q} auf={W.grund} />
      <Bogen x={r - 30} y={-104} b={14} h={36} s={Q} auf={W.grund} />
      <Bogen x={l + 24} y={-43} b={12} h={27} s={Q} auf={W.grund} />
      <Bogen x={r - 24} y={-43} b={12} h={27} s={Q} auf={W.grund} />

      {/* Pfeiler und Eckfialen */}
      {[l + 1, l + 44, r - 54, r - 11].map((x) => (
        <g key={x}>
          <Pfeiler x={x} y={-H + 4} b={10} h={56} s={W} auf={W.grund} />
          <Pfeiler x={x} y={-56} b={10} h={56} s={W} auf={W.grund} />
        </g>
      ))}
      {[l + 5, r - 5].map((x) => (
        <g key={x}>
          <Fl d={re(x - 6, -H - 18, 12, 18)} f={W.licht} />
          <Fl d={re(x - 6, -H - 18, 3.4, 18)} f={W.schatten} />
          <Fl d={bogenfeld(x - 1.8, -H - 14, 4, 11, 2)} f={W.tief} />
          <Fl d={re(x - 7.4, -H - 20, 14.8, 2.4)} f={W.kante} />
          <Fl d={`M${x - 7} ${-H - 20}L${x} ${-H - 36}L${x + 7} ${-H - 20}z`} f={ROT.grund} />
          <Fl d={`M${x} ${-H - 36}L${x + 7} ${-H - 20}h-4z`} f={ROT.licht} />
          <Fl d={`M${x - 7} ${-H - 20}L${x} ${-H - 36}l-2.4 16z`} f={ROT.schatten} />
          <circle cx={x} cy={-H - 37} r="1.6" fill={GOLD.licht} />
        </g>
      ))}

      {/* Nische mit der Candelaria über dem Portal */}
      <Wurf d={bogenfeld(m - 20, -109, 34, 52, 17)} auf={W.grund} />
      <Fl d={bogenfeld(m - 17, -112, 34, 54, 17)} f={W.licht} />
      <Fl d={re(m - 17, -95, 4, 37)} f={W.schatten} />
      <Fl d={re(m + 15.6, -95, 1.4, 37)} f={W.kante} />
      <Fl d={bogenfeld(m - 11.6, -106, 23.2, 48, 11.6)} f={Q.dunkel} />
      <Fl d={bogenfeld(m - 9.4, -104, 21, 46, 10.5)} f={mische(P.blau.schatten, N.dunkel, 0.35)} />
      <Fl d={re(m - 11.6, -94, 2.2, 36)} f={W.licht} />
      <circle cx={m} cy="-84" r="10" fill={SCHEIN} opacity="0.35" />
      <Candelaria x={m} y={-62} />
      <Fl d={reihe(9, (i) => `M${z(m - 9 + i * 2.2)} -62a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0z`).join('')} f={P.rot.licht} />

      {/* Portal */}
      <Fl d={bogenfeld(m - 15, -47, 30, 47, 15)} f={Q.licht} />
      <Fl d={bogenfeld(m - 12, -44, 24, 44, 12)} f={Q.tief} />
      <Fl d={bogenfeld(m - 9.6, -41.6, 21, 41.6, 10.5)} f={HOLZ.schatten} />
      <Fl d={re(m - 12, -32, 2.4, 32)} f={Q.licht} />
      <Fl d={re(m - 9.6, -31, 10, 31)} f={INNEN_W} />
      <Fl d={re(m - 9.6, -24, 10, 24)} f={SCHEIN} o={0.6} />
      <circle cx={m - 5} cy="-22" r="1.3" fill={LAMPE} />
      <Fl d={re(m + 0.4, -31, 11, 31)} f={HOLZ.grund} />
      <Fl d={re(m + 2, -28.6, 3.4, 11) + re(m + 6.8, -28.6, 3.4, 11) + re(m + 2, -14.6, 3.4, 11) + re(m + 6.8, -14.6, 3.4, 11)} f={HOLZ.schatten} />
      <Fl d={re(m + 2.5, -28, 2.9, 10.4) + re(m + 7.3, -28, 2.9, 10.4) + re(m + 2.5, -14, 2.9, 10.4) + re(m + 7.3, -14, 2.9, 10.4)} f={HOLZ.licht} />
      <Li d={reihe(5, (i) => `M${m + 0.9} -31.6L${z(m + 0.9 + Math.cos(Math.PI * (0.1 + i * 0.2)) * 9.6)} ${z(-31.6 - Math.sin(Math.PI * (0.1 + i * 0.2)) * 9.4)}`).join('')} f={HOLZ.kante} b={0.9} />
      <Fl d={re(m - 9.6, -32, 21, 1.4)} f={HOLZ.kante} />

      {/* Treppen: von beiden Seiten hinauf zur Candelaria */}
      {[-1, 1].map((v) => {
        const X = (u: number) => z(m + v * u)
        const n = 11
        const st = reihe(n, (i) => `L${X(46 - (i * 27) / n)} ${z(-4 - (i * 52) / n)}L${X(46 - (i * 27) / n)} ${z(-4 - ((i + 1) * 52) / n)}`).join('')
        const s = v > 0 ? W : stufen(ton(W.grund, -0.035))
        return (
          <g key={v}>
            <Fl d={`M${X(48 - v * 3)} 0L${X(46 - v * 3)} -4L${X(16)} -56V-44L${X(30)} 0z`} f={ton(W.grund, -0.3, 1)} o={0.35} />
            <Fl d={`M${X(46)} 0${st}L${X(15.5)} -56V-49L${X(27)} -20V0z`} f={s.schatten} />
            <Fl d={reihe(n, (i) => re(Math.min(+X(46 - (i * 27) / n), +X(46 - ((i + 1.25) * 27) / n)), -4 - ((i + 1) * 52) / n, 3.1, 1)).join('')} f={s.kante} />
            <Fl d={bogenfeld(Math.min(+X(27), +X(38)), -20, 11, 20, 5.5)} f={s.dunkel} />
            {/* Wange mit Balustern */}
            <Li d={reihe(9, (i) => `M${X(44.4 - i * 3)} ${z(-6 - i * 5.8)}v-7`).join('')} f={s.kante} b={1.3} />
            <Li d={`M${X(47)} -12L${X(17)} -69.6`} f={W.schatten} b={2.6} />
            <Li d={`M${X(47)} -12.8L${X(17)} -70.4`} f={W.kante} b={1.5} />
            <Fl d={re(+X(47.4) - 2.6, -16, 5.2, 16) + re(+X(47.4) - 3.4, -17.4, 6.8, 1.8)} f={W.licht} />
            <Fl d={re(+X(47.4) - 2.6, -15.6, 1.4, 15.6)} f={W.schatten} />
          </g>
        )
      })}
      {/* Balkon */}
      <Wurf d={re(m - 18, -52, 34, 6)} auf={Q.grund} />
      <Fl d={re(m - 18, -57.4, 36, 5.6)} f={W.licht} />
      <Fl d={re(m - 18, -52.8, 36, 1.2)} f={W.tief} />
      <Fl d={re(m - 18, -57.4, 36, 1)} f={W.kante} />
      <Baluster x={m - 16} y={-67} b={32} h={9.6} s={W} schritt={3.4} />
      <Balken x={m - 19} y={-69.4} b={38} h={2.6} t={0} s={W} auf={W.grund} />
      <Fl d={re(m - 19.4, -69, 3.6, 12) + re(m + 15.8, -69, 3.6, 12)} f={W.licht} />
      {/* Sockel und Stufen vor dem Portal */}
      <Fl d={re(l - 1, -7, 32, 7) + re(r - 31, -7, 32, 7)} f={Q.schatten} />
      <Steine felder={[[l, -6.6, 30, 6.4], [r - 30, -6.6, 30, 6.4]]} saat={5} s={stufen(Q.schatten)} bs={6} hs={3.2} dichte={0.85} fuge={0.5} />
      <Fl d={re(l - 1, -8, 32, 1.4) + re(r - 31, -8, 32, 1.4)} f={Q.kante} />
      <Fl d={re(m - 24, -3.4, 48, 3.4)} f={Q.grund} />
      <Fl d={re(m - 24, -3.4, 48, 0.9)} f={Q.kante} />
      <Fl d={re(m - 27, -0.4, 54, 3)} f={Q.licht} />

      {alt && (
        <>
          <Fahnen l={[[l + 14, -H + 14, 7, 16], [r - 24, -H + 14, 5, 22], [l + 52, -54, 5, 14], [r - 47, -54, 4, 18], [l + 24, -65, 9, 5]]} auf={W.grund} o={0.28} />
          <Steine felder={[[l + 12, -26, 8, 10], [r - 20, -72, 8, 8]]} saat={7} s={ZIEGEL} bs={3.6} hs={2} dichte={0.7} fuge={0.4} />
          <Fl d={graeser(l + 2, l + 14, -8, 5, 6, 0.8) + graeser(r - 10, r, -8, 4, 2, 0.8)} f={LAUB.grund} />
        </>
      )}
      <g transform={`translate(${l + 6} 2)`}><Palme h={74} neig={-7} saat={3} g={0.86} /></g>
      <g transform={`translate(${r + 26} 2)`}><Busch b={26} h={14} saat={8} bluete={P.rot.licht} /></g>
    </g>
  )
}

/* ================= Arevalo ================= */

/** Marktstand mit gestreifter Plane, Blumen auf drei Stufen, Verkäuferin */
export function Blumenstand({ x, saat, f, b = 42 }: { x: number; saat: number; f: string; b?: number }) {
  const s = stufen(f)
  const bl = [P.rot.licht, N.weiss, P.ocker.licht, ton(P.rot.licht, 0.13, 0.75), P.blau.licht]
  const n = 8
  return (
    <g transform={`translate(${x} 0)`}>
      <Fl d={`M${-b / 2} 1l-5 2.4h${b}l5 -2.4z`} f="#4d4632" o={0.24} />
      <Fl d={re(-b / 2 + 1, -38, 1.6, 38) + re(b / 2 - 2.6, -38, 1.6, 38)} f={HOLZ.schatten} />
      <Fl d={re(-b / 2 + 2.6, -33, b - 5.2, 20)} f={HOLZ.tief} o={0.75} />
      {/* Kränze */}
      {[-0.28, 0.26].map((k, i) => (
        <g key={k}>
          <circle cx={b * k} cy="-25" r="5" fill="none" stroke={P.gruen.grund} strokeWidth="2.8" />
          <circle cx={b * k + 0.4} cy="-25.4" r="5.2" fill="none" stroke={bl[(saat + i * 2) % 5]} strokeWidth="1.6" strokeDasharray="2 1.5" />
        </g>
      ))}
      <Mensch x={0} y={-3} hemd={[P.petrol.licht, P.ocker.licht][saat % 2]} hose={P.blau.schatten} haar="zopf" saat={saat} />
      {[0, 1].map((r) => (
        <g key={r}>
          {reihe(5, (i) => {
            const cx = -b / 2 + 5 + (i * (b - 10)) / 4
            const cy = -13.4 + r * 6.4
            const t = (q: number, g: number, d: number) => reihe(8, (k) => { const [a, c] = [cx + (zufall(saat + r * 7 + i * 3 + k + q) - 0.5) * 9 + d, cy - 1.6 + (zufall(saat + i + k * 2.3 + q) - 0.5) * 4.4 - d]; return `M${z(a - g)} ${z(c)}a${g} ${g} 0 1 0 ${2 * g} 0a${g} ${g} 0 1 0 ${-2 * g} 0z` }).join('')
            const c = bl[(i + r * 2 + saat) % 5]
            return (
              <g key={i}>
                <Fl d={`M${z(cx - 4.6)} ${cy + 1}q4.6 -5 9.2 0z`} f={P.gruen.schatten} />
                <Fl d={t(1, 1.3, -0.4)} f={ton(c, -0.09)} />
                <Fl d={t(1, 1.1, 0.5)} f={c} />
              </g>
            )
          })}
          <Fl d={re(-b / 2, -12.4 + r * 6.4, b, 1.4)} f={HOLZ.kante} />
          <Fl d={re(-b / 2 + 0.6, -11 + r * 6.4, b - 1.2, 5)} f={HOLZ[r ? 'schatten' : 'tief']} />
        </g>
      ))}
      <Fl d={re(-b / 2, -4.6, b, 4.6)} f={s.schatten} />
      <Fl d={re(-b / 2, -4.6, b, 0.8)} f={s.licht} />
      {/* Plane */}
      <path d={`M${-b / 2 - 1} -45h${b + 2}l3 8${reihe(n, () => `q${z(-(b + 8) / n / 2)} 2.8 ${z(-(b + 8) / n)} 0`).join('')}z`} fill={N.weiss} />
      <Fl d={reihe(n / 2, (i) => { const [o, u] = [(b + 2) / n, (b + 8) / n]; const k = i * 2 + 1; return `M${z(-b / 2 - 1 + k * o)} -45h${z(o)}L${z(-b / 2 - 4 + (k + 1) * u)} -37q${z(-u / 2)} 2.8 ${z(-u)} 0z` }).join('')} f={s.grund} />
      <Fl d={`M${-b / 2 - 1} -45h${b * 0.14}l-1 8h${-b * 0.14 - 2}z`} f={s.schatten} o={0.35} />
      <Fl d={re(-b / 2 - 1, -45.8, b + 2, 1.2)} f={s.kante} />
    </g>
  )
}

export function ArevaloKirche({ alt = true }: { alt?: boolean }) {
  const [l, r, H] = [-62, 62, 100]
  const D = stufen(P.petrol.grund)
  const T = -H - 26 // Ansatz des Turmgeschosses
  return (
    <g>
      <Fl d={`M${l} 0l-13 5h124l13 -5z`} f="#4d4632" o={0.22} />
      {/* Langhausdach und Seitenschiff */}
      <Fl d={`M${l + 6} ${-H + 3}L-8 ${-H - 34}h16L${r + 12} ${-H + 3}v4H${l + 6}z`} f={D.schatten} />
      <Fl d={re(r - 2, -86, 16, 86)} f={W.grund} />
      <Fl d={re(r - 2, -86, 7, 86) + re(r - 2, -6, 16, 6) + re(r - 2, -50, 16, 1.6)} f={W.schatten} />
      <Fl d={re(r + 12, -86, 2, 86) + re(r - 2, -7, 16, 1.2) + re(r - 2, -51, 16, 1.2)} f={W.licht} />
      <Fl d={`M${r - 2} -86h16v2l-16 5z`} f={W.tief} />
      <Fl d={`M${r - 6} -94l26 7v3.6l-26 -1z`} f={D.grund} />
      <Fl d={`M${r - 6} -94l26 7v1.2l-26 -7z`} f={D.kante} />
      <Bogen x={r + 7.4} y={-40} b={6} h={24} s={Q} r={1.2} auf={W.grund} />
      {/* Fassade mit geschwungenen Schultern */}
      <path d={`M${l} 0V${-H}q16 -1 22 -9q6 -9 16 -9q6 -10 13 -11h22q7 1 13 11q10 0 16 9q6 8 22 9V0z`} fill={W.grund} />
      <path d={`M${l} 0V${-H}q5 -0.3 9 -1.4V0z`} fill={W.schatten} />
      <Fl d={re(r - 4.6, -H + 1, 4.6, H - 1)} f={W.licht} />
      <Li d={`M${l - 1} ${-H - 1}q17 -1 23 -9q6 -9 16 -9q6 -10 13 -11`} f={W.tief} b={4.4} />
      <Li d={`M${l - 1} ${-H - 2.4}q17 -1 23 -9q6 -9 16 -9q6 -10 13 -11`} f={W.licht} b={3} />
      <Li d={`M${r + 1} ${-H - 1}q-17 -1 -23 -9q-6 -9 -16 -9q-6 -10 -13 -11`} f={W.tief} b={4.4} />
      <Li d={`M${r + 1} ${-H - 2.4}q-17 -1 -23 -9q-6 -9 -16 -9q-6 -10 -13 -11`} f={W.kante} b={3} />
      {/* Friese in Petrol */}
      <Fl d={re(l, -H + 5, r - l, 5)} f={D.licht} />
      <Fl d={reihe(20, (i) => `M${z(l + 3 + i * 6.2)} ${-H + 7.5}l1.8 -1.7l1.8 1.7l-1.8 1.7z`).join('')} f={W.kante} />
      <Balken x={l - 3} y={-H + 1} b={r - l + 6} h={4} t={4} s={W} auf={D.licht} />
      <Balken x={l - 2} y={-52} b={r - l + 4} h={3.6} t={4} s={W} auf={W.grund} />
      <Fl d={reihe(5, (i) => re(l + 10, -14 - i * 7, 26, 0.6) + re(r - 36, -14 - i * 7, 26, 0.6)).join('')} f={W.schatten} />
      {/* Fenster */}
      <Bogen x={-38} y={-88} b={13} h={30} s={Q} auf={W.grund} />
      <Bogen x={38} y={-88} b={13} h={30} s={Q} auf={W.grund} />
      <Bogen x={-38} y={-40} b={12} h={24} s={Q} auf={W.grund} />
      <Bogen x={38} y={-40} b={12} h={24} s={Q} auf={W.grund} />
      {[l + 1, -26, 17, r - 10].map((x) => (
        <g key={x}>
          <Pfeiler x={x} y={-H + 10} b={9} h={38} s={W} auf={W.grund} />
          <Pfeiler x={x} y={-48} b={9} h={48} s={W} auf={W.grund} />
        </g>
      ))}
      {[l + 5, r - 5].map((x) => (
        <g key={x}>
          <Fl d={re(x - 5, -H - 10, 10, 11)} f={W.licht} />
          <Fl d={re(x - 5, -H - 10, 2.8, 11)} f={W.schatten} />
          <Fl d={re(x - 6, -H - 11.6, 12, 2)} f={W.kante} />
          <path d={`M${x - 3} ${-H - 11.6}q-3 -6 3 -11q6 5 3 11z`} fill={D.grund} />
          <path d={`M${x + 0.6} ${-H - 22}q5.4 4.6 2.4 10.4h-1.8q1.6 -5 -0.6 -10.4z`} fill={D.licht} />
        </g>
      ))}
      {/* Rundfenster über dem Portal */}
      <circle cx="-1.6" cy={-H + 25} r="13" fill={ton(W.grund, -0.32)} opacity="0.4" />
      <circle cx="0" cy={-H + 22} r="13" fill={W.licht} />
      <path d={`M-13 ${-H + 22}a13 13 0 0 1 18 -12l-1 2.2a10.6 10.6 0 0 0 -14.6 9.8z`} fill={W.schatten} />
      <circle cx="0" cy={-H + 22} r="10" fill={Q.tief} />
      <circle cx="0.4" cy={-H + 22.4} r="9" fill={mische(N.glasS, P.petrol.grund, 0.4)} />
      <Fl d={reihe(6, (i) => { const w = (i * Math.PI) / 3; const [a, c] = [Math.cos(w) * 5.4, -H + 22 + Math.sin(w) * 5.4]; return `M${z(a - 2.2)} ${z(c)}a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0z` }).join('')} f={P.rot.licht} />
      <circle cx="0" cy={-H + 22} r="2.6" fill={P.ocker.licht} />
      <Li d={reihe(6, (i) => { const w = (i * Math.PI) / 3 + 0.52; return `M0 ${-H + 22}L${z(Math.cos(w) * 9.4)} ${z(-H + 22 + Math.sin(w) * 9.4)}` }).join('')} f={W.kante} b={1} />
      {/* Glockenturm */}
      <Fl d={re(-19, T - 52, 38, 54)} f={W.grund} />
      <Fl d={re(-19, T - 52, 6, 54)} f={W.schatten} />
      <Fl d={re(15.6, T - 52, 3.4, 54)} f={W.licht} />
      <Bogen x={0} y={T - 40} b={15} h={30} s={Q} innen="glocke" auf={W.grund} />
      <Pfeiler x={-19} y={T - 50} b={6} h={50} s={W} auf={W.grund} />
      <Pfeiler x={13} y={T - 50} b={6} h={50} s={W} auf={W.grund} />
      <Balken x={-22} y={T - 1} b={44} h={4} t={4} s={W} auf={W.grund} unten={999} />
      <Balken x={-22.4} y={T - 55} b={44.8} h={4.4} t={4} s={W} auf={W.grund} unten={999} />
      <Baluster x={-9} y={T - 8.4} b={18} h={6.4} s={W} schritt={3} />
      {/* Helm: achteckig, geschuppt */}
      <Fl d={`M-20 ${T - 55}L0 ${T - 92}L20 ${T - 55}z`} f={D.grund} />
      <Fl d={`M-20 ${T - 55}L0 ${T - 92}L-9 ${T - 55}z`} f={D.schatten} />
      <Fl d={`M20 ${T - 55}L0 ${T - 92}L10 ${T - 55}z`} f={D.licht} />
      <Fl d={reihe(6, (i) => { const y = T - 58 - i * 5.4; const w = 20 * ((T - 92 - y) / -37); return reihe(Math.max(1, Math.round(w / 2)), (k) => `M${z(-w * 0.9 + (k * w * 1.8) / Math.max(1, Math.round(w / 2)))} ${z(y)}q1.4 1.8 2.8 0z`).join('') }).join('')} f={D.tief} />
      <Fl d={re(-21, T - 56.6, 42, 1.8)} f={D.kante} />
      {[-18.6, 18.6].map((x) => (
        <Fl key={x} d={`M${x - 2} ${T - 55}l2 -10l2 10z`} f={x < 0 ? W.schatten : W.licht} />
      ))}
      <Kreuz x={0} y={T - 91} h={15} />
      {/* Portal mit Giebel */}
      <Wurf d={`M-22 -44L-2 -60L18 -44V0H-22z`} auf={W.grund} />
      <Fl d="M-19 0V-46L0 -62L19 -46V0z" f={W.licht} />
      <Fl d="M-19 0V-46L-13 -51V0z" f={W.schatten} />
      <Li d="M-21 -45.4L0 -63L21 -45.4" f={W.tief} b={3.6} />
      <Li d="M-21 -46.8L0 -64.4L21 -46.8" f={W.kante} b={2.4} />
      <circle cx="0" cy="-52.6" r="3" fill={D.grund} />
      <Fl d={bogenfeld(-13, -44, 26, 44, 13)} f={Q.grund} />
      <Fl d={bogenfeld(-10.6, -41.6, 21.2, 41.6, 10.6)} f={Q.dunkel} />
      <Fl d={bogenfeld(-8.6, -40, 19, 40, 9.5)} f={HOLZ.grund} />
      <Fl d={re(-10.6, -31, 2, 31)} f={Q.licht} />
      <Fl d={re(-8.6, -30, 9, 30)} f={INNEN_W} />
      <Fl d={re(-8.6, -22, 9, 22)} f={SCHEIN} o={0.6} />
      <circle cx="-4.4" cy="-20" r="1.2" fill={LAMPE} />
      <Fl d={re(2, -27, 3, 10) + re(6.4, -27, 3, 10) + re(2, -14, 3, 11) + re(6.4, -14, 3, 11)} f={HOLZ.schatten} />
      <Fl d={re(2.5, -26.4, 2.5, 9.4) + re(6.9, -26.4, 2.5, 9.4) + re(2.5, -13.4, 2.5, 10.4) + re(6.9, -13.4, 2.5, 10.4)} f={HOLZ.licht} />
      <Fl d={re(-8.6, -31, 19, 1.4)} f={HOLZ.kante} />
      <Fl d={bogenfeld(-8.6, -40, 19, 9, 9)} f={ton(N.dunkel, -0.05)} o={0.35} />
      {/* Girlande über dem Portal */}
      <path d="M-17 -45q8 10 17 1q9 9 17 -1" fill="none" stroke={P.gruen.grund} strokeWidth="2" />
      <path d="M-17 -45q8 10 17 1q9 9 17 -1" fill="none" stroke={P.rot.licht} strokeWidth="2.2" strokeDasharray="1.8 3" />
      <Fl d={re(-24, -3.4, 48, 3.4)} f={Q.grund} />
      <Fl d={re(-24, -3.4, 48, 0.9)} f={Q.kante} />
      <Fl d={re(l - 1, -6.4, 38, 6.4) + re(r - 37, -6.4, 38, 6.4)} f={Q.schatten} />
      <Fl d={re(l - 1, -7.2, 38, 1.2) + re(r - 37, -7.2, 38, 1.2)} f={Q.kante} />
      {alt && (
        <>
          <Fahnen l={[[l + 14, -H + 12, 6, 14], [r - 18, -H + 12, 5, 19], [-17, T - 48, 4, 12], [l + 26, -47, 6, 7]]} auf={W.grund} o={0.28} />
          <Steine felder={[[r - 21, -22, 9, 10], [l + 11, -72, 7, 8]]} saat={7} s={ZIEGEL} bs={3.6} hs={2} dichte={0.7} fuge={0.4} />
        </>
      )}
      <Fl d={graeser(l + 2, l + 34, 0, 5, 3, 0.7) + graeser(r - 34, r, 0, 5, 9, 0.7)} f={LAUB.grund} />
      <g transform={`translate(${l + 8} 2)`}><Busch b={22} h={13} saat={4} bluete={P.ocker.licht} /></g>
      <g transform={`translate(${r - 6} 2)`}><Busch b={24} h={14} saat={6} bluete={P.rot.licht} /></g>
      <Blumenstand x={l - 28} saat={1} f={P.petrol.grund} />
      <Blumenstand x={r + 40} saat={2} f={P.rot.grund} />
      <Mensch x={l - 2} y={5} hemd={P.ocker.licht} hose={P.blau.schatten} last="korb" haar="lang" saat={2} />
    </g>
  )
}

/* ================= Lapuz ================= */

/** Seecontainer mit Sicken, Eckbeschlägen, Rost; y = Unterkante */
export function Container({ x, y, b, f, saat = 1, h = 16.4, name }: { x: number; y: number; b: number; f: string; saat?: number; h?: number; name?: string }) {
  const s = stufen(f)
  const n = Math.floor((b - 4) / 2.6)
  return (
    <g>
      <Fl d={re(x, y - h, b, h)} f={s.grund} />
      <Fl d={reihe(n, (i) => re(x + 2.4 + i * 2.6, y - h + 1.8, 1.1, h - 3.6)).join('')} f={s.schatten} />
      <Fl d={reihe(n, (i) => re(x + 3.5 + i * 2.6, y - h + 1.8, 0.5, h - 3.6)).join('')} f={s.licht} />
      <Fl d={re(x, y - h, b, 1.3) + re(x + b - 1.2, y - h, 1.2, h)} f={s.kante} />
      <Fl d={re(x, y - 1.6, b, 1.6) + re(x, y - h + 1.3, 1.3, h - 1.3)} f={s.tief} />
      <Fl d={re(x, y - h, 1.8, 1.8) + re(x + b - 1.8, y - h, 1.8, 1.8) + re(x, y - 1.8, 1.8, 1.8) + re(x + b - 1.8, y - 1.8, 1.8, 1.8)} f={s.dunkel} />
      {name && (
        <>
          <Fl d={re(x + b * 0.2, y - h * 0.72, b * 0.6, h * 0.42)} f={s.grund} />
          <Text x={x + b / 2} y={y - h * 0.38} g={5.6} f={N.weiss} t={name} />
        </>
      )}
      <Fahnen l={[[x + 4 + zufall(saat) * (b - 14), y - h + 1.6, 3, h * 0.6]]} auf={ton(P.terra.grund, -0.03)} o={0.55} />
    </g>
  )
}

/** Lagerhalle mit Giebel, Blechdach, zwei Toren */
function Halle({ x, b, h, w, d, saat, offen, anker, alt }: { x: number; b: number; h: number; w: Stufen; d: Stufen; saat: number; offen?: 0 | 1; anker?: boolean; alt: boolean }) {
  const m = x + b / 2
  const g = 26
  const tb = (b - 26) / 2
  const tor = (tx: number, auf: boolean) => (
    <g key={tx}>
      <Laibung x={tx} y={-46} b={tb} h={46} t={2.4} s={w} />
      {auf ? (
        <>
          <Fl d={re(tx + 2.4, -43.6, tb - 2.4, 43.6)} f={INNEN_W} />
          <Fl d={re(tx + 2.4, -30, tb - 2.4, 30)} f={SCHEIN} o={0.4} />
          <Fl d={re(tx + 2.4, -43.6, tb - 2.4, 8)} f={BLECH.schatten} />
          <Fl d={reihe(3, (i) => re(tx + 2.4, -42 + i * 2.4, tb - 2.4, 0.8)).join('')} f={BLECH.licht} />
          {/* Säcke und Kisten auf Paletten */}
          <Fl d={re(tx + 5, -11, tb * 0.36, 9.6) + re(tx + 6, -20, tb * 0.28, 9)} f={HOLZ.licht} />
          <Fl d={re(tx + 5, -11, tb * 0.36, 1) + re(tx + 6, -20, tb * 0.28, 1) + re(tx + 5 + tb * 0.17, -10, 1, 8.6)} f={HOLZ.schatten} />
          <Fl d={reihe(3, (i) => `M${z(tx + tb * 0.52)} ${-2 - i * 4.4}q-1 -4.4 2 -4.4h${z(tb * 0.32)}q3 0 2 4.4z`).join('')} f={P.creme.schatten} />
          <Fl d={reihe(3, (i) => re(tx + tb * 0.54, -2.8 - i * 4.4, tb * 0.38, 0.8)).join('')} f={ton(P.creme.schatten, -0.1)} />
          <GlasSchatten x={tx + 2.4} y={-43.6} b={tb - 2.4} h={43.6} t={5} />
        </>
      ) : (
        <>
          <Rollladen x={tx + 2.4} y={-43.6} b={tb - 2.4} h={43.6} s={d} />
          <Fl d={re(tx + tb / 2 - 3, -6, 6, 1.4)} f={d.kante} />
          <GlasSchatten x={tx + 2.4} y={-43.6} b={tb - 2.4} h={43.6} t={3} />
        </>
      )}
      <Balken x={tx - 2} y={-50} b={tb + 4} h={3.4} t={3} s={w} auf={w.grund} />
      <Fl d={re(tx - 3.4, -12, 2.6, 12) + re(tx + tb + 0.8, -12, 2.6, 12)} f={P.ocker.licht} />
      <Fl d={re(tx - 3.4, -9, 2.6, 2.4) + re(tx - 3.4, -4, 2.6, 2.4) + re(tx + tb + 0.8, -9, 2.6, 2.4) + re(tx + tb + 0.8, -4, 2.6, 2.4)} f={N.dunkel} />
    </g>
  )
  return (
    <g>
      <path d={`M${x} 0V${-h - 2}L${m} ${-h - g - 6}L${x + b} ${-h - 2}V0z`} fill={w.grund} />
      <Fl d={re(x, -h, 3, h)} f={w.schatten} />
      <Fl d={re(x + b - 2, -h, 2, h)} f={w.kante} />
      <Fl d={re(x, -5, b, 5)} f={w.tief} />
      {/* Fachwerk des Giebels */}
      <Balken x={x} y={-h} b={b} h={3} t={2.6} s={w} auf={w.grund} />
      <Fl d={reihe(5, (i) => re(x + b * (0.18 + i * 0.16) - 1, -h - g * (1 - Math.abs(i - 2) * 0.32) + 6, 2, g * (1 - Math.abs(i - 2) * 0.32) - 6)).join('')} f={w.schatten} />
      <Fl d={re(x, -h + 10, b, 1)} f={w.schatten} />
      {anker ? (
        <>
          <circle cx={m - 0.8} cy={-h + 1.6} r="12.4" fill={ton(w.grund, -0.3)} opacity="0.4" />
          <circle cx={m} cy={-h} r="12.4" fill={P.blau.grund} />
          <path d={`M${m - 12.4} ${-h}a12.4 12.4 0 0 1 18 -11a14 14 0 0 0 -12 20z`} fill={P.blau.schatten} />
          <circle cx={m} cy={-h} r="12.4" fill="none" stroke={P.creme.licht} strokeWidth="1.4" />
          <path d={`M${m} ${-h - 7}v14M${m - 4.4} ${-h - 3.4}h8.8M${m - 7} ${-h + 2}q1.6 5.4 7 5.4t7 -5.4`} stroke={N.weiss} strokeWidth="2" fill="none" strokeLinecap="round" />
          <circle cx={m} cy={-h - 8} r="1.8" fill="none" stroke={N.weiss} strokeWidth="1.4" />
        </>
      ) : (
        <>
          <circle cx={m} cy={-h - 7} r="6.6" fill={w.licht} />
          <circle cx={m} cy={-h - 7} r="5" fill={INNEN} />
          <Fl d={reihe(4, (i) => re(m - 4.4, -h - 10.4 + i * 2.2, 8.8, 1.1)).join('')} f={w.kante} />
        </>
      )}
      {/* Blechdach mit Überstand */}
      <Fl d={`M${x + 2} ${-h + 4}L${m} ${-h - g + 5}L${x + b - 2} ${-h + 4}v4L${m} ${-h - g + 10}L${x + 2} ${-h + 8}z`} f={ton(w.grund, -0.32)} o={0.4} />
      <Fl d={`M${x - 6} ${-h + 3}L${m} ${-h - g - 4}L${x + b + 6} ${-h + 3}v-5.4L${m} ${-h - g - 10}L${x - 6} ${-h - 2.4}z`} f={d.grund} />
      <Fl d={`M${m} ${-h - g - 4}L${x + b + 6} ${-h + 3}v-5.4L${m} ${-h - g - 10}z`} f={d.licht} />
      <Fl d={`M${x - 6} ${-h + 3}L${m} ${-h - g - 4}L${x + b + 6} ${-h + 3}v1.4L${m} ${-h - g - 2.6}L${x - 6} ${-h + 4.4}z`} f={d.dunkel} />
      <Fl d={`M${x - 6} ${-h - 2.4}L${m} ${-h - g - 10}L${x + b + 6} ${-h - 2.4}v1.2L${m} ${-h - g - 8.8}L${x - 6} ${-h - 1.2}z`} f={d.kante} />
      <Fl d={re(m - 5, -h - g - 15, 10, 7) + `M${m - 7} ${-h - g - 14}l7 -5l7 5z`} f={d.schatten} />
      {tor(x + 8, offen === 0)}
      {tor(x + b - 8 - tb, offen === 1)}
      {alt && (
        <>
          <Fahnen l={[[x + 6, -h + 12, 5, 16], [x + b - 12, -h + 12, 4, 20], [m - 2, -48, 4, 12]]} auf={w.grund} o={0.34} />
          <Steine felder={[[x + 1, -15, 6, 12], [x + b - 7, -h + 14, 6, 10]]} saat={saat} s={ZIEGEL} bs={4} hs={2.2} dichte={0.75} />
        </>
      )}
    </g>
  )
}

export function LapuzHafen({ alt = true }: { alt?: boolean }) {
  const C = stufen(ton(P.creme.grund, 0.0, 0.85))
  const B = stufen(P.blau.grund)
  const tx = 47
  return (
    <g>
      <Fl d="M-150 0l-10 5h330l8 -5z" f="#4d4632" o={0.2} />
      {/* Lotsenturm: achteckiger Schaft, verglaste Kanzel mit Umgang */}
      <Fl d={`M${tx - 17} 0L${tx - 14} -158h28L${tx + 17} 0z`} f={C.grund} />
      <Fl d={`M${tx - 17} 0L${tx - 14} -158h8L${tx - 8} 0z`} f={C.schatten} />
      <Fl d={`M${tx + 17} 0L${tx + 14} -158h-7L${tx + 8} 0z`} f={C.licht} />
      <Fl d={`M${tx - 15.4} -84h30.8l0.5 14h-31.8z`} f={P.rot.grund} />
      <Fl d={`M${tx - 15.4} -84h7.6l-0.4 14h-7.7z`} f={P.rot.schatten} />
      <Fl d={`M${tx + 7.6} -84h7.8l0.5 14h-8z`} f={P.rot.licht} />
      {[-142, -112, -58].map((y, i) => (
        <g key={y}>
          <Laibung x={tx - 4} y={y} b={9} h={14} t={1.8} s={C} />
          <Fl d={re(tx - 2.2, y + 1.8, 6.7, 12.2)} f={i === 1 ? INNEN_W : mische(N.glasS, P.petrol.grund, 0.3)} />
          {i !== 1 && <Spiegel x={tx - 2.2} y={y + 1.8} b={6.7} h={12.2} o={0.4} />}
          <Fl d={re(tx - 5, y + 14, 11, 1.6)} f={C.kante} />
        </g>
      ))}
      <Fl d={`M${tx - 14} -158h28l0.3 9h-28.6z`} f={C.tief} />
      <Fl d={`M${tx - 25} -164h50l-9 8h-32z`} f={B.schatten} />
      <Fl d={re(tx - 28, -168, 56, 4.6)} f={B.grund} />
      <Fl d={re(tx - 28, -168, 56, 1.2)} f={B.kante} />
      <Fl d={`M${tx - 23} -168L${tx - 26} -188h52L${tx + 23} -168z`} f={N.dunkel} />
      <Fl d={reihe(5, (i) => `M${z(tx - 23 + i * 9.4)} -186.6h8.4l${z((2 - i) * 0.4)} 17.4h-7.6l${z((2 - i) * 0.4 - 0.6)} -17.4z`).join('')} f={mische(N.glas, P.petrol.licht, 0.25)} />
      <Fl d={`M${tx - 6} -186.6h5l-7 17.4h-5zM${tx + 14} -186.6h3l-6 17.4h-3z`} f={N.weiss} o={0.5} />
      <Fl d={re(tx - 25.6, -188, 51, 4)} f={N.dunkel} o={0.5} />
      <Li d={reihe(12, (i) => `M${z(tx - 27 + i * 4.9)} -168v-7`).join('') + `M${tx - 27.4} -175h54.8`} f={C.kante} b={0.9} />
      <Fl d={`M${tx - 31} -188L${tx - 18} -198h36l13 10z`} f={B.grund} />
      <Fl d={`M${tx - 31} -188L${tx - 18} -198h10l-6 10z`} f={B.schatten} />
      <Fl d={`M${tx + 31} -188L${tx + 18} -198h-10l6 10z`} f={B.licht} />
      <Fl d={re(tx - 31, -188.8, 62, 1.8)} f={B.dunkel} />
      <Fl d={re(tx - 18, -199, 36, 1.4)} f={B.kante} />
      <Li d={`M${tx} -198v-26M${tx - 7} -216h14M${tx - 4.6} -210h9.2M${tx} -222L${tx - 11} -198M${tx} -222L${tx + 11} -198`} f={EISEN.grund} b={0.9} />
      <circle cx={tx} cy="-225" r="2.6" fill={P.rot.licht} />
      <Fl d={`M${tx + 11} -207h7v-3l4 1.6v2.8l-4 1.6v-1.6h-7z`} f={P.rot.licht} />
      {/* Hallen */}
      <Halle x={-152} b={92} h={74} w={stufen(mische(P.ocker.licht, P.creme.grund, 0.25))} d={stufen(P.petrol.grund)} saat={4} offen={1} alt={alt} />
      <Halle x={-58} b={90} h={86} w={C} d={B} saat={9} offen={0} anker alt={alt} />
      {/* Container */}
      <Container x={78} y={0} b={48} f={P.gruen.grund} saat={2} />
      <Container x={82} y={-16.6} b={48} f={P.terra.grund} saat={3} name="PANAY" />
      <Container x={78} y={-33.2} b={48} f={P.petrol.grund} saat={4} />
      <Container x={129} y={0} b={48} f={P.blau.grund} saat={5} />
      <Container x={132} y={-16.6} b={40} f={P.rot.grund} saat={6} />
      <Fl d={re(77, -1, 100, 1)} f={N.dunkel} o={0.4} />
      {/* Gabelstapler */}
      <g transform="translate(20 0)">
        <Fl d="M-12 1q12 -2.4 24 0q-12 2 -24 0z" f="#3c3826" o={0.25} />
        <Fl d="M-9 -4v-7h7l3 -9h7v16z" f={P.ocker.grund} />
        <Fl d="M-9 -4v-7h3v7zM-9 -4h17v1.4h-17z" f={P.ocker.schatten} />
        <Fl d="M2 -18.6h5v6.6h-7z" f={INNEN} />
        <Li d="M-3 -11L0 -24h8.4V-4M10 -26V-2" f={EISEN.grund} b={1.3} />
        <Fl d={re(10, -2, 8, 1.2) + re(9.4, -26, 1.6, 25)} f={BLECH.licht} />
        <Fl d={re(11, -11, 8, 9)} f={HOLZ.licht} />
        <Fl d={re(11, -11, 8, 1) + re(14.6, -10, 0.9, 8)} f={HOLZ.schatten} />
        {[-5, 5].map((x) => (
          <g key={x}><circle cx={x} cy="-2.8" r="3" fill={EISEN.tief} /><circle cx={x} cy="-2.8" r="1.3" fill={BLECH.licht} /></g>
        ))}
      </g>
      <Mensch x={-64} y={2} hemd={P.ocker.licht} hose={P.blau.schatten} haar="kappe" saat={1} />
      <Mensch x={-108} y={2} hemd={P.blau.licht} hose={P.holz.schatten} haar="kappe" pose="geht" saat={0} last="tasche" />
    </g>
  )
}

export interface WahrzeichenNeu {
  links: number
  rechts: number
  bild: ReactNode
}
export const WAHRZEICHEN_NEU: Record<string, WahrzeichenNeu> = {
  Jaro: { links: -86, rechts: 168, bild: <JaroCathedral /> },
  Arevalo: { links: -114, rechts: 126, bild: <ArevaloKirche /> },
  Lapuz: { links: -160, rechts: 180, bild: <LapuzHafen /> },
}
