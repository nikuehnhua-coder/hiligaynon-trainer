// Gebäude der Provinz: Bahay Kubo, Holzhaus, Rohbau aus Hohlblock, Sari-Sari, Kapelle, Barangay Hall, Schule, Reismühle …
// Mitte bei x = 0, Fußlinie y = 0, Licht von oben rechts, Schatten nach links unten (Regeln: STIL.md).
import { mische, N, P, ton } from '../farben'
import { Baluster, BAMBUS, BETON, blattAuf, BLECH, Bretter, Capiz, EISEN, Fahnen, fleck, Fl, HOLZ, INNEN, INNEN_L, INNEN_W, LAMPE, Lamellen, Li, re, reihe, SCHEIN, Steine, stufen, Text, Topf, Vorhang, wurf, z, zufall, type Stufen } from '../bauten/teile'
import { Haengematte, Huhn, NIPA, Schatten } from './dorfleben'
import { Busch, graeser, GRAS, Hund, LAUB, Mensch } from './natur'

export const ROSTB = stufen(mische(P.terra.schatten, P.holz.grund, 0.45))

/* ---------------- Dächer ---------------- */

/** Nipadach: übereinanderliegende Blattlagen mit ausgefranster Kante, First mit Bambusstangen.
 *  first = halbe Firstbreite, b = Breite an der Traufe; giebel zeigt Lüftungsdreieck */
export function Nipadach({ b, h, first, saat, frisch, wb = b - 22 }: { b: number; h: number; first: number; saat: number; frisch?: boolean; /** Breite der Wand darunter, für den Schatten */ wb?: number }) {
  // frisch gedeckt, honigbraun, verwittert grau, rotbraun
  const s = frisch ? stufen(mische(P.ocker.licht, P.holz.licht, 0.35)) : [NIPA, stufen(mische(P.creme.schatten, P.holz.grund, 0.42)), stufen(mische(P.ocker.schatten, P.terra.grund, 0.45)), stufen(mische(P.creme.schatten, P.ocker.schatten, 0.5))][saat % 4]
  const n = Math.max(4, Math.round(h / 6.4))
  const halb = (y: number) => first + (b / 2 - first) * (1 + y / h) // y von −h (First) bis 0 (Traufe)
  const lage = (k: number) => {
    const o = -h + (h * k) / n
    const u = -h + (h * (k + 1)) / n
    const [a, e] = [halb(o) - 0.4, halb(u) + 0.6]
    const m = Math.max(6, Math.round((2 * e) / 2.7))
    return `M${z(-a)} ${z(o)}H${z(a)}L${z(e)} ${z(u)}${reihe(m, (i) => `l${z(-e / m)} ${z(1 + zufall(saat + k * 7 + i) * 1.7)}l${z(-e / m)} ${z(-1 - zufall(saat + k * 7 + i) * 1.7)}`).join('')}z`
  }
  const strich = (dichte: number, q: number) => reihe(Math.round(b * h * 0.022 * dichte), (i) => {
    const y = -h + 2 + zufall(saat + i * 3.1 + q) * (h - 5)
    const x = (zufall(saat + i * 1.7 + q) * 2 - 1) * (halb(y) - 3)
    return `M${z(x)} ${z(y)}l${z((x / halb(y)) * 1.6)} 4h0.6l${z((-x / halb(y)) * 1.6)} -4z`
  }).join('')
  return (
    <g>
      <path d={re(-wb / 2, 0.6, wb, 5)} fill={INNEN} opacity="0.4" />
      {reihe(n, (i) => n - 1 - i).map((k) => <Fl key={k} d={lage(k)} f={k % 2 ? s.grund : mische(s.grund, s.schatten, 0.42)} />)}
      <Fl d={strich(1, 1)} f={s.schatten} />
      <Fl d={strich(0.8, 5)} f={s.licht} />
      {/* linke Dachseite im Schatten, rechte im Licht */}
      <Fl d={`M${z(-first)} ${-h}L${z(-b / 2)} 0.6h${z((b / 2 - first) * 0.62)}L${z(-first + 2)} ${-h}z`} f={s.tief} o={0.36} />
      <Fl d={`M${z(first)} ${-h}L${z(b / 2)} 0.6h${z(-(b / 2 - first) * 0.5)}L${z(first - 1)} ${-h}z`} f={s.kante} o={0.36} />
      {/* gebundene Latten, First */}
      <Li d={reihe(2, (i) => { const y = -h * (0.34 + i * 0.32); return `M${z(-halb(y))} ${z(y)}H${z(halb(y))}` }).join('')} f={BAMBUS.schatten} b={0.7} o={0.75} />
      <Fl d={`M${z(-first - 2)} ${z(-h + 2.4)}q-0.6 -4 1.6 -4.2h${z(first * 2 + 0.8)}q2.2 0.2 1.6 4.2z`} f={s.tief} />
      <Fl d={`M${z(-first - 1)} ${z(-h - 1.8)}h${z(first * 2 + 2)}v1.5h${z(-first * 2 - 2)}z`} f={BAMBUS.licht} />
      <Li d={reihe(Math.max(2, Math.round(first / 5)), (i, ) => { const m = Math.max(2, Math.round(first / 5)); const x = -first + ((i + 0.5) * 2 * first) / m; return `M${z(x - 2.4)} ${z(-h + 3.4)}l3.4 -7M${z(x + 2.4)} ${z(-h + 3.4)}l-3.4 -7` }).join('')} f={BAMBUS.schatten} b={0.9} />
    </g>
  )
}

/** Wellblechdach als breites Band mit Flicken und Rost; y = Traufe, dx = Versatz des Firsts */
export function Blechdach({ b, h, dx = 0, first = b / 2 - 4, s = BLECH, rost = 0.4, saat = 1, wb = b - 16 }: { wb?: number; b: number; h: number; dx?: number; first?: number; s?: Stufen; rost?: number; saat?: number }) {
  const n = Math.round(b / 3.4)
  const r = (t: number, u: number) => [dx - first + 2 * first * t, -b / 2 + b * t][u]
  const streifen = (t0: number, t1: number, a = 0, e = 1) => { const p = (t: number, q: number) => z(r(t, 0) + (r(t, 1) - r(t, 0)) * q); return `M${p(t0, a)} ${z(-h * (1 - a))}L${p(t1, a)} ${z(-h * (1 - a))}L${p(t1, e)} ${z(-h * (1 - e))}L${p(t0, e)} ${z(-h * (1 - e))}z` }
  return (
    <g>
      <Fl d={re(-wb / 2, 0, wb, 4.6)} f={INNEN} o={0.4} />
      <Fl d={streifen(0, 1)} f={s.grund} />
      <Fl d={reihe(n, (i) => streifen(i / n, (i + 0.34) / n)).join('')} f={s.schatten} />
      <Fl d={reihe(n, (i) => streifen((i + 0.6) / n, (i + 0.76) / n)).join('')} f={s.kante} />
      {/* andere Tafeln, Rost von der Traufe her */}
      <Fl d={reihe(3, (i) => { const t = zufall(saat + i * 3) * 0.86; return streifen(t, t + 0.12, zufall(saat + i) * 0.4, 0.5 + zufall(i + saat * 2) * 0.5) }).join('')} f={s.licht} o={0.55} />
      <Fl d={reihe(Math.round(n * 0.8), (i) => { const t = zufall(saat * 2 + i * 1.3); return zufall(saat + i * 7) < rost ? streifen(t, Math.min(1, t + 0.03 + zufall(i) * 0.03), 0.4 + zufall(i * 3 + saat) * 0.4, 1) : '' }).join('')} f={ROSTB.grund} o={0.8} />
      <Fl d={reihe(4, (i) => { const t = 0.1 + zufall(saat + i * 11) * 0.8; return zufall(saat + i) < rost + 0.2 ? fleck(r(t, 0) * 0.5 + r(t, 1) * 0.5, -h * 0.5, 8, h * 0.4, saat + i, 10) : '' }).join('')} f={ROSTB.schatten} o={0.55} />
      <Fl d={`M${z(dx - first - 1)} ${z(-h - 1)}h${z(first * 2 + 2)}v2h${z(-first * 2 - 2)}z`} f={s.kante} />
      <Fl d={re(-b / 2, -0.6, b, 1.8)} f={s.tief} />
      <Fl d={re(-b / 2, -0.8, b, 0.7)} f={s.kante} />
      <Fl d={reihe(3, (i) => { const t = 0.16 + i * 0.3 + zufall(saat + i) * 0.1; return re(r(t, 0) + (r(t, 1) - r(t, 0)) * 0.5, -h * 0.5 - 2, 4.6, 2.6) }).join('')} f={saat % 2 ? BETON.schatten : HOLZ.schatten} />
    </g>
  )
}

/* ---------------- Wände, Öffnungen ---------------- */

/** Sawali: geflochtene Bambuswand im Fischgrätmuster */
export function Flechtwand({ x, y, b, h, s = BAMBUS, saat = 1, muster = 3 }: { x: number; y: number; b: number; h: number; s?: Stufen; saat?: number; muster?: number }) {
  const [n, m] = [Math.floor(b / muster), Math.floor(h / muster)]
  const [c, d] = [b / n, h / m]
  const zug = (t: number) => reihe(n * m, (k) => { const [i, j] = [k % n, Math.floor(k / n)]; return (i + j) % 2 === t && zufall(saat + k) < 0.86 ? (t ? re(x + i * c + 0.3, y + j * d + d * 0.3, c - 0.6, d * 0.26) : re(x + i * c + c * 0.36, y + j * d + 0.3, c * 0.26, d - 0.6)) : '' }).join('')
  return (
    <g>
      <Fl d={re(x, y, b, h)} f={s.grund} />
      <Fl d={zug(0)} f={s.schatten} />
      <Fl d={zug(1)} f={s.kante} />
      <Fl d={re(x, y, b * 0.12, h)} f={s.tief} o={0.35} />
    </g>
  )
}

/** Fenster mit hochgestellter Klappe (Stab hält sie) */
export function Klappfenster({ x, y, b, h, s, mensch }: { x: number; y: number; b: number; h: number; s: Stufen; mensch?: boolean }) {
  return (
    <g>
      <Fl d={re(x - 1, y - 1, b + 2, h + 2)} f={HOLZ.schatten} />
      <Fl d={re(x, y, b, h)} f={INNEN} />
      <Fl d={re(x + b * 0.5, y + h * 0.3, b * 0.5, h * 0.7)} f={INNEN_W} />
      {mensch && (
        <>
          <circle cx={x + b * 0.4} cy={y + h * 0.5} r="2.2" fill="#8f5c3c" />
          <path d={`M${z(x + b * 0.4 - 2.4)} ${z(y + h * 0.5)}q0 -2.8 2.4 -2.8t2.4 2.8q-2.4 -1.4 -4.8 0z`} fill="#2a2320" />
          <path d={`M${z(x + b * 0.4 - 3.4)} ${z(y + h)}q0.4 -3.4 3.4 -3.4t3.4 3.4z`} fill={P.rot.licht} />
        </>
      )}
      <Fl d={`M${z(x - 1.4)} ${z(y - 0.6)}h${z(b + 2.8)}l1.6 5.4h${z(-b - 6)}z`} f={s.licht} />
      <Fl d={`M${z(x - 3)} ${z(y + 4.8)}h${z(b + 6)}v1.1h${z(-b - 6)}z`} f={s.tief} />
      <Li d={reihe(3, (i) => `M${z(x + (b * (i + 0.6)) / 3)} ${z(y - 0.4)}l${z((i - 1) * 0.6)} 5`).join('')} f={s.schatten} b={0.6} />
      <Li d={`M${z(x + b - 1)} ${z(y + h)}L${z(x + b + 1.4)} ${z(y + 5)}`} f={BAMBUS.kante} b={0.7} />
      <Fl d={re(x - 1.6, y + h, b + 3.2, 1.6)} f={HOLZ.licht} />
    </g>
  )
}

const Leiter = ({ x, y, d = 7 }: { x: number; y: number; d?: number }) => (
  <g>
    <Li d={`M${x} ${y}l${-d} ${-y}M${x + 6.4} ${y}l${-d} ${-y}`} f={BAMBUS.schatten} b={1.5} />
    <Li d={`M${x + 0.4} ${y}l${-d} ${-y}M${x + 6.8} ${y}l${-d} ${-y}`} f={BAMBUS.kante} b={0.5} />
    <Li d={reihe(Math.max(3, Math.round(-y / 3.8)), (i) => { const n = Math.max(3, Math.round(-y / 3.8)); const t = (i + 0.6) / n; return `M${z(x - d * t - 0.6)} ${z(y * (1 - t))}h7.6` }).join('')} f={BAMBUS.licht} b={1.3} />
  </g>
)

/* ---------------- Bahay Kubo ---------------- */

export interface KuboPlan {
  b?: number
  /** Höhe der Pfähle, der Wand, des Dachs */
  pfahl?: number
  wand?: number
  dach?: number
  first?: number
  stoff?: 'flecht' | 'nipa' | 'bretter' | 'bambus'
  farbe?: Stufen
  veranda?: 'links' | 'rechts'
  anbau?: 'links' | 'rechts'
  unten?: 'matte' | 'holz' | 'huhn' | 'boot' | 'netz' | 'leer'
  blumen?: string
  frisch?: boolean
  saat: number
}
/** Pfahlhaus mit Nipadach. Maße und Teile lassen sich mischen, so dass jede Hütte anders aussieht. */
export function Kubo({ b = 56, pfahl = 13, wand = 21, dach = 27, first = 9, stoff = 'flecht', farbe = BAMBUS, veranda, anbau, unten = 'leer', blumen, frisch, saat }: KuboPlan) {
  const [w, o] = [b - 14, -pfahl - wand]
  const vb = 15
  const [l, r] = [-w / 2, w / 2]
  const [il, ir] = [veranda === 'links' ? l + vb : l, veranda === 'rechts' ? r - vb : r] // geschlossene Wand
  const tuer = veranda === 'links' ? il + 3 : veranda === 'rechts' ? ir - 12 : saat % 2 ? il + 4 : ir - 13
  const fx = tuer < (il + ir) / 2 ? ir - 16 : il + 5
  const pf = (d: number) => reihe(4, (i) => re(l + 1.4 + (i * (w - 5)) / 3 + d, -pfahl, 2.2, pfahl)).join('')
  return (
    <g data-fuss="Kubo">
      <Schatten b={b} />
      {/* Raum unter dem Haus */}
      <Fl d={re(l + 1, -pfahl, w - 2, pfahl - 0.4)} f={mische(INNEN, HOLZ.tief, 0.55)} />
      <Fl d={`M${l + 1} 0v-3q${w / 2} -3 ${w - 2} 0v3z`} f={mische(HOLZ.tief, P.holz.grund, 0.3)} />
      {unten === 'matte' && <g transform={`translate(0 -0.6)`}><Haengematte b={w * 0.6} h={pfahl - 1} /></g>}
      {unten === 'holz' && <><Fl d={reihe(12, (i) => { const [x, y] = [l + 8 + (i % 6) * 3.6 + (i > 5 ? 1.8 : 0), -1.8 - (i > 5 ? 3.2 : 0)]; return `M${x - 1.8} ${y}a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0z` }).join('')} f={HOLZ.licht} /><Fl d={reihe(12, (i) => { const [x, y] = [l + 8 + (i % 6) * 3.6 + (i > 5 ? 1.8 : 0), -1.8 - (i > 5 ? 3.2 : 0)]; return `M${x - 0.8} ${y}a0.8 0.8 0 1 0 1.6 0a0.8 0.8 0 1 0 -1.6 0z` }).join('')} f={HOLZ.schatten} /></>}
      {unten === 'huhn' && <><Fl d={reihe(8, (i) => re(l + 7 + i * 2.6, -9, 0.9, 9)).join('') + re(l + 6, -9.6, 21, 1) + re(l + 6, -5, 21, 0.8)} f={BAMBUS.licht} /><g transform={`translate(${r - 11} 0) scale(0.9)`}><Huhn f={saat % 2 ? P.terra.grund : N.weiss} /></g></>}
      {unten === 'netz' && <><path d={`M${l + 6} 0q3 -8 11 -7q9 0 12 7z`} fill={P.petrol.licht} /><Li d={`M${l + 9} -2q8 -5 16 0M${l + 12} -4.6q5 -2 10 0`} f={P.petrol.schatten} b={0.5} /><Fl d={reihe(4, (i) => re(l + 9 + i * 4.6, -3 - (i % 2) * 2, 2, 2)).join('')} f={P.ocker.licht} /></>}
      <Fl d={pf(0)} f={HOLZ.schatten} />
      <Fl d={pf(1.4)} f={HOLZ.licht} />
      <Fl d={reihe(4, (i) => re(l + 0.6 + (i * (w - 5)) / 3, -1.8, 3.8, 2.2)).join('')} f={BETON.licht} />
      {/* Boden */}
      {/* Veranda: offener Raum hinter Geländer */}
      {veranda && <Fl d={re(veranda === 'links' ? l : ir, o, vb, wand)} f={mische(INNEN, HOLZ.tief, 0.4)} />}
      {/* Wand */}
      {stoff === 'flecht' && <Flechtwand x={il} y={o} b={ir - il} h={wand} s={farbe} saat={saat} />}
      {stoff === 'bretter' && <><Bretter x={il} y={o} b={ir - il} h={wand} d={3.4} s={farbe} saat={saat} stehend /><Fl d={re(il, o, 3, wand)} f={farbe.tief} o={0.35} /></>}
      {stoff === 'bambus' && <><Fl d={re(il, o, ir - il, wand)} f={farbe.grund} /><Fl d={reihe(Math.floor((ir - il) / 2.6), (i) => re(il + i * 2.6, o, 0.7, wand)).join('')} f={farbe.schatten} /><Fl d={reihe(Math.floor((ir - il) / 2.6), (i) => re(il + 1.6 + i * 2.6, o, 0.5, wand)).join('')} f={farbe.kante} /><Fl d={re(il, o + wand * 0.4, ir - il, 1.2)} f={farbe.tief} /></>}
      {stoff === 'nipa' && <>{[2, 1, 0].map((k) => <Fl key={k} d={`M${il} ${z(o + (wand * k) / 3)}H${ir}v${z(wand / 3)}${reihe(Math.round((ir - il) / 2.6), (i) => `l${z(-(ir - il) / Math.round((ir - il) / 2.6) / 2)} ${z(1 + zufall(i + k + saat))}l${z(-(ir - il) / Math.round((ir - il) / 2.6) / 2)} ${z(-1 - zufall(i + k + saat))}`).join('')}z`} f={k % 2 ? NIPA.licht : NIPA.grund} />)}<Fl d={reihe(16, (i) => re(il + 1 + zufall(i + saat) * (ir - il - 3), o + zufall(i * 3 + saat) * (wand - 4), 0.6, 3.4)).join('')} f={NIPA.schatten} /></>}
      {/* Türöffnung, Fenster */}
      <Fl d={re(tuer - 1, o + 2.6, 11, wand - 2.6)} f={HOLZ.schatten} />
      <Fl d={re(tuer, o + 3.6, 9, wand - 3.6)} f={INNEN} />
      <Fl d={re(tuer + 4, o + 9, 5, wand - 9)} f={INNEN_L} />
      {saat % 3 === 0 && <Vorhang x={tuer} y={o + 3.6} b={9} h={wand - 5} f={[P.rot.licht, P.petrol.licht, P.ocker.licht][saat % 5 % 3]} />}
      {ir - il > 30 && <Klappfenster x={fx} y={o + 5.4} b={10.5} h={8.6} s={stoff === 'bretter' ? farbe : BAMBUS} mensch={saat % 2 === 0} />}
      {blumen && ir - il > 30 && <><Fl d={re(fx - 1, o + 16.4, 13, 2)} f={P.terra.schatten} /><Fl d={reihe(7, (i) => blattAuf(fx + i * 1.8, o + 16.6, 250 + i * 7, 4, 2)).join('')} f={LAUB.licht} /><Fl d={reihe(5, (i) => re(fx + i * 2.6, o + 13.6 + (i % 2), 1.6, 1.6)).join('')} f={blumen} /></>}
      {/* Eckpfosten und Boden */}
      <Fl d={re(l, o, 1.8, wand) + re(r - 1.8, o, 1.8, wand) + (veranda ? re(veranda === 'links' ? il - 0.6 : ir - 1, o, 1.6, wand) : '')} f={HOLZ.schatten} />
      <Fl d={re(l + 1.2, o, 0.7, wand) + re(r - 0.7, o, 0.7, wand)} f={BAMBUS.kante} />
      {veranda && (() => { const x = veranda === 'links' ? l : ir; return (
        <>
          <Mensch x={x + vb / 2 + 1} y={-pfahl} g={0.78} hemd={[P.blau.licht, P.rot.licht, P.ocker.licht][saat % 3]} hose={P.holz.schatten} pose="sitzt" saat={saat} spiegel={veranda === 'links'} />
          <Fl d={reihe(5, (i) => re(x + 1 + i * 3, -pfahl - 7.4, 0.9, 7.4)).join('')} f={BAMBUS.grund} />
          <Fl d={re(x, -pfahl - 8.4, vb, 1.4)} f={BAMBUS.kante} />
          <Fl d={re(x, -pfahl - 4.4, vb, 0.9)} f={BAMBUS.schatten} />
        </>
      ) })()}
      <Fl d={re(l - 2, -pfahl - 0.4, w + 4, 2.4)} f={BAMBUS.licht} />
      <Fl d={re(l - 2, -pfahl + 1.6, w + 4, 1.1)} f={HOLZ.tief} />
      <Fl d={reihe(Math.floor(w / 5), (i) => re(l + i * 5, -pfahl - 0.4, 0.6, 2)).join('')} f={BAMBUS.schatten} />
      <Leiter x={veranda === 'links' ? l + 4 : veranda === 'rechts' ? r - 9 : tuer + 1} y={-pfahl} d={saat % 2 ? 7 : -7} />
      {/* Küchenanbau mit eigenem kleinen Dach */}
      {anbau && (
        <g transform={anbau === 'links' ? `translate(${l - 8} 0)` : `translate(${r + 8} 0) scale(-1 1)`}>
          <Fl d={re(-9, -20, 18, 20)} f={HOLZ.schatten} />
          <Bretter x={-9} y={-20} b={18} h={20} d={3.6} s={stufen(ton(P.holz.licht, 0.02, 0.8))} saat={saat} />
          <Fl d={re(-4, -15, 9, 6)} f={INNEN} />
          <Fl d={re(-4, -11, 9, 2)} f={SCHEIN} />
          <Fl d="M-12 -18l4 -7h18v7z" f={BLECH.grund} />
          <Fl d={reihe(6, (i) => `M${z(-11 + i * 3.4)} -18l${z(3 - i * 0.5)} -7h0.9l${z(-3 + i * 0.5)} 7z`).join('')} f={BLECH.schatten} />
          <Fl d="M-12 -18.6h22v1.4h-22z" f={BLECH.kante} />
        </g>
      )}
      <g transform={`translate(0 ${o + 4})`}><Nipadach b={b + 8} h={dach} first={first} saat={saat} frisch={frisch} /></g>
      <Fl d={graeser(-b / 2, -b * 0.2, 1, 6, saat, 0.6) + graeser(b * 0.24, b / 2, 1, 6, saat + 4, 0.6)} f={GRAS.schatten} />
    </g>
  )
}

/** Offener Unterstand auf dem Feld: vier Pfosten, Bambusbank, jemand ruht aus */
export const Payag = ({ saat = 1 }: { saat?: number }) => (
  <g data-fuss="Payag">
    <Schatten b={36} />
    <Fl d={re(-14, -27, 28, 14)} f={mische(HOLZ.tief, GRAS.tief, 0.5)} o={0.5} />
    <Fl d={re(-15, -28, 2, 28) + re(13, -28, 2, 28) + re(-6, -28, 1.4, 28) + re(6, -28, 1.4, 28)} f={BAMBUS.schatten} />
    <Fl d={re(-13.8, -28, 0.7, 28) + re(14.2, -28, 0.7, 28)} f={BAMBUS.kante} />
    <Mensch x={-3} y={-7} g={0.9} hemd={[P.rot.licht, P.petrol.licht, P.blau.licht][saat % 3]} hose={P.holz.schatten} pose="sitzt" haar="hut" saat={saat} />
    <Fl d={re(-17, -10.4, 34, 2)} f={BAMBUS.licht} />
    <Fl d={re(-17, -8.4, 34, 1.2)} f={HOLZ.schatten} />
    <Fl d={reihe(11, (i) => re(-16 + i * 3.1, -10.4, 0.6, 2)).join('')} f={BAMBUS.schatten} />
    <g transform="translate(9 -10.4)"><Fl d="M-3 0v-4h5v4z" f={EISEN.licht} /><Fl d="M-3 -4h5v0.9h-5zM2 -3h1.6v2H2z" f={EISEN.kante} /></g>
    <g transform="translate(0 -25)"><Nipadach b={42} wb={26} h={19} first={5} saat={saat} /></g>
  </g>
)

/* ---------------- Holzhaus mit Wellblech ---------------- */

export function Holzhaus({ b = 72, saat, f = P.petrol.licht, dach = BLECH, hoch }: { b?: number; saat: number; f?: string; dach?: Stufen; hoch?: boolean }) {
  const s = stufen(f)
  const u = hoch ? 25 : 7 // Sockel bzw. offenes Untergeschoss
  const wand = 29
  const o = -u - wand
  const [l, r] = [-b / 2 + 5, b / 2 - 5]
  const w = r - l
  const vr = w * 0.42 // Veranda rechts
  return (
    <g data-fuss="Holzhaus">
      <Schatten b={b} />
      {hoch ? (
        <>
          <Fl d={re(l, -u, w, u)} f={BETON.licht} />
          <Fl d={re(l, -u, 4, u)} f={BETON.schatten} />
          <Fl d={re(l + 7, -u + 5, w * 0.36, u - 5)} f={INNEN} />
          <Fl d={re(l + 7, -u + 5, w * 0.36, 2.6)} f={INNEN_L} />
          <Fl d={reihe(5, (i) => re(l + 9 + (i * w * 0.36) / 5, -u + 5, 1, u - 5)).join('')} f={EISEN.licht} />
          <Fl d={re(l + w * 0.56, -u + 7, 13, 9)} f={INNEN} />
          <Lamellen x={l + w * 0.56} y={-u + 7} b={13} h={9} n={4} />
          <Fl d={fleck(r - 9, -6, 11, 8, saat, 11)} f={BETON.schatten} />
        </>
      ) : (
        <>
          <g data-dunkel=""><Fl d={re(l - 1, -u, w + 2, u)} f={INNEN} /></g>
          <Fl d={reihe(5, (i) => re(l + (i * (w - 5)) / 4, -u, 5, u)).join('')} f={BETON.licht} />
          <Fl d={reihe(5, (i) => re(l + (i * (w - 5)) / 4, -u, 1.6, u)).join('')} f={BETON.schatten} />
        </>
      )}
      {/* Wand aus stehenden Brettern, Farbe abgeblättert */}
      <Bretter x={l} y={o} b={w} h={wand} d={3.2} s={s} saat={saat} stehend />
      <Fl d={reihe(9, (i) => re(l + Math.floor(zufall(saat + i * 3) * (w / 3.2)) * 3.2 + 0.4, o + wand - 3 - zufall(i + saat) * 8, 2.4, 3 + zufall(i + saat) * 8)).join('')} f={HOLZ.licht} o={0.8} />
      <Fl d={re(l, o, 3, wand)} f={s.tief} o={0.4} />
      {/* Veranda */}
      <Fl d={re(r - vr, o + 2, vr, wand - 2)} f={mische(INNEN, s.tief, 0.45)} />
      <Fl d={re(r - vr + 6, o + 6, 10, wand - 6)} f={HOLZ.schatten} />
      <Fl d={re(r - vr + 7.4, o + 7.6, 7.2, 8) + re(r - vr + 7.4, o + 17, 7.2, 9)} f={HOLZ.grund} />
      <Fl d={re(r - 11, o + 9, 7, 8)} f={INNEN_W} />
      {saat % 4 !== 3 && <Mensch x={r - 8 - (saat % 4) * 3} y={-u} g={0.86} hemd={[P.ocker.licht, P.rot.licht, P.blau.licht, P.gruen.licht, N.weiss][(saat * 3) % 5]} hose={[P.holz.schatten, P.blau.schatten][saat % 2]} pose={(['sitzt', 'steht', 'winkt'] as const)[saat % 4]} saat={saat} spiegel haar={(['kurz', 'zopf', 'hut', 'lang', 'kappe'] as const)[(saat * 2) % 5]} />}
      <Baluster x={r - vr} y={-u - 10} b={vr} h={10} s={stufen(N.weiss)} schritt={3.4} />
      <Fl d={re(r - vr, o, 2.4, wand) + re(r - 2.4, o, 2.4, wand)} f={N.weiss} />
      <Fl d={re(r - vr, o, 0.9, wand) + re(r - 2.4, o, 0.9, wand)} f={P.creme.schatten} />
      {/* Jalousiefenster mit weißem Rahmen */}
      <Fl d={wurf(l + 7, o + 7, w - vr - 15, 13, 1.6)} f={s.schatten} />
      <Fl d={re(l + 6, o + 6, w - vr - 13, 15)} f={N.weiss} />
      <Fl d={re(l + 7.6, o + 7.6, w - vr - 16.2, 11.8)} f={INNEN} />
      {saat % 2 ? <Lamellen x={l + 7.6} y={o + 7.6} b={w - vr - 16.2} h={11.8} n={5} /> : <Capiz x={l + 7.6} y={o + 7.6} b={w - vr - 16.2} h={11.8} nx={5} ny={3} s={HOLZ} saat={saat} luecken={0.12} />}
      <Fl d={re(l + 5, o + 21, w - vr - 11, 1.8)} f={P.creme.schatten} />
      <Fl d={re(l - 1.4, -u - 1.4, w + 2.8, 2.4)} f={HOLZ.licht} />
      <Fl d={re(l - 1.4, -u + 1, w + 2.8, 1.2)} f={HOLZ.dunkel} />
      {/* Treppe */}
      <Fl d={reihe(hoch ? 6 : 2, (i) => { const n = hoch ? 6 : 2; return re(r - vr + 3 - i * (hoch ? 2.4 : 1.4), -u + (i * u) / n, 15, u / n + 0.2) }).join('')} f={BETON.grund} />
      <Fl d={reihe(hoch ? 6 : 2, (i) => { const n = hoch ? 6 : 2; return re(r - vr + 3 - i * (hoch ? 2.4 : 1.4), -u + (i * u) / n, 15, 1) }).join('')} f={BETON.kante} />
      <g transform={`translate(0 ${o + 2})`}><Blechdach b={b + 6} h={20} first={b / 2 - 13} s={dach} saat={saat} rost={0.5} /></g>
      <Topf x={l + 5} y={0} g={1} saat={saat} bluete={P.rot.licht} />
      <Topf x={l + 14} y={0} g={0.85} saat={saat + 2} art="schwert" />
    </g>
  )
}

/* ---------------- Rohbau aus Hohlblock ---------------- */

export function Hohlblock({ b = 70, saat }: { b?: number; saat: number }) {
  const s = stufen(ton(BETON.grund, 0.02))
  const [l, w, h] = [-b / 2 + 4, b - 8, 42]
  const stufe = (i: number) => h - [0, 0, 4.4, 13][i] // abgetreppter Rohbau rechts
  return (
    <g data-fuss="Hohlblock">
      <Schatten b={b} />
      <Fl d={re(l, -h, w * 0.62, h) + re(l + w * 0.62, -stufe(2), w * 0.2, stufe(2)) + re(l + w * 0.82, -stufe(3), w * 0.18, stufe(3))} f={s.grund} />
      <Steine felder={[[l, -h, w * 0.62, h], [l + w * 0.62, -stufe(2), w * 0.2, stufe(2)], [l + w * 0.82, -stufe(3), w * 0.18, stufe(3)]]} saat={saat} s={s} bs={8.4} hs={4.4} dichte={0.5} fuge={0.5} />
      <Fl d={re(l, -h, 3.4, h)} f={s.tief} o={0.45} />
      {/* verputzter Teil mit Anstrich: der vordere Raum ist schon fertig */}
      <Fl d={`M${l} ${-h * 0.62}q8 -3 15 1q9 3 ${z(w * 0.3)} -2V0H${l}z`} f={mische(s.licht, P.creme.licht, 0.5)} />
      {/* Stützen und Ringbalken in dunklerem Beton, Bewehrung */}
      <Fl d={re(l, -h - 3, 5, h + 3) + re(l + w * 0.57, -h - 3, 5, h + 3) + re(l + w - 5, -h - 1, 5, h + 1)} f={s.licht} />
      <Fl d={re(l, -h - 3, 1.6, h + 3) + re(l + w * 0.57, -h - 3, 1.6, h + 3) + re(l + w - 5, -h - 1, 1.6, h + 1)} f={s.schatten} />
      <Li d={[l, l + w * 0.57, l + w - 5].map((x, i) => `M${z(x + 1)} ${-h - 2}v${-12 - i * 1.5}M${z(x + 2.6)} ${-h - 2}v-14M${z(x + 4)} ${-h - 2}v${-11 + i}`).join('')} f={ROSTB.schatten} b={0.7} />
      <Li d={[l, l + w * 0.57, l + w - 5].map((x) => `M${z(x + 0.6)} ${-h - 7}h4`).join('')} f={ROSTB.grund} b={0.5} />
      {/* Öffnungen: Tür mit Stoff, Fenster mit Sperrholz, leere Öffnung mit Durchblick */}
      <Fl d={re(l + 9, -29, 11, 29)} f={INNEN} />
      <Vorhang x={l + 9} y={-28} b={11} h={24} f={[P.blau.licht, P.rot.licht, P.gruen.licht][saat % 3]} />
      <Fl d={re(l + 8, -31, 13, 2.4)} f={s.schatten} />
      <Fl d={re(l + 25, -28, 13, 13)} f={INNEN} />
      <Bretter x={l + 25} y={-28} b={13} h={7} d={2.4} s={HOLZ} saat={saat} />
      <Fl d={re(l + 24, -15, 15, 1.8)} f={s.kante} />
      <Fl d={re(l + w * 0.68, -27, 12, 14)} f={mische(P.petrol.licht, N.glas, 0.6)} />
      <Fl d={re(l + w * 0.68, -27, 12, 2.4) + re(l + w * 0.68, -27, 2, 14)} f={s.tief} />
      {/* Blechdach über dem bewohnten Teil */}
      <g transform={`translate(${z(l + w * 0.27)} ${-h + 1})`}><Blechdach b={w * 0.62} wb={w * 0.54} h={13} first={w * 0.27} saat={saat} rost={0.7} /></g>
      <Fl d={re(l + 6, -h - 11, 6, 3) + re(l + 20, -h - 8, 4, 3.4)} f={BETON.schatten} />
      {/* Baustelle: Sandhaufen, Steinstapel, Schubkarre */}
      <Fl d={`M${z(l + w * 0.56)} 1q6 -9 12 -9.6q7 1 12 9.6z`} f={stufen(ton(P.creme.schatten, -0.02)).grund} />
      <Fl d={`M${z(l + w * 0.56)} 1q6 -9 12 -9.6q-3 5 -3 9.6z`} f={stufen(ton(P.creme.schatten, -0.02)).schatten} />
      <Li d={`M${z(l + w * 0.56 + 13)} -6l5 -13`} f={HOLZ.licht} b={1.1} />
      <Fl d={reihe(6, (i) => re(l + w - 17 + (i % 3) * 6 + (i > 2 ? 3 : 0), -4 - (i > 2 ? 4 : 0), 5.6, 3.7)).join('')} f={s.licht} />
      <Fl d={reihe(6, (i) => re(l + w - 17 + (i % 3) * 6 + (i > 2 ? 3 : 0), -4 - (i > 2 ? 4 : 0), 1.4, 3.7)).join('')} f={s.schatten} />
      <Fl d={graeser(l - 4, l + 8, 1, 6, saat, 0.8)} f={GRAS.schatten} />
    </g>
  )
}

/* ---------------- Sari-Sari aus Holz ---------------- */

export function HolzSari({ saat, name = 'LORNA STORE', f = P.gruen.grund, b = 54 }: { saat: number; name?: string; f?: string; b?: number }) {
  const s = stufen(f)
  const [l, w, h] = [-b / 2 + 5, b - 10, 36]
  const sb = name.length * 4.2 + 5
  const bunt = [P.rot.licht, P.ocker.licht, P.blau.licht, N.weiss, P.gruen.licht, P.terra.licht]
  return (
    <g data-fuss="HolzSari">
      <Schatten b={b} />
      <Bretter x={l} y={-h} b={w} h={h} d={3.6} s={s} saat={saat} stehend />
      <Fl d={re(l, -h, 3, h)} f={s.tief} o={0.4} />
      {/* Verkaufsöffnung mit Gitter, Regale, hängende Tütchen */}
      <Fl d={re(l + 4, -28, w - 8, 15)} f={INNEN} />
      <Fl d={re(l + 4, -20, w - 8, 7)} f={INNEN_W} />
      {[0, 1].map((k) => <g key={k}>{bunt.map((_, i) => <Fl key={i} d={reihe(Math.ceil((w - 10) / 18), (j) => { const x = l + 5.4 + (j * 6 + i) * 2.9; return x < l + w - 7 ? re(x, -22.6 + k * 6.6 - (i % 2), 2.2, 4 + (i % 2)) : '' }).join('')} f={bunt[(i + k * 2) % 6]} />)}<Fl d={re(l + 4, -18.4 + k * 6, w - 8, 0.8)} f={HOLZ.licht} /></g>)}
      {[0, 1, 2].map((k) => <Fl key={k} d={reihe(Math.floor((w - 12) / 6.6), (i) => (i % 3 === k ? re(l + 6 + i * 6.6, -28, 1.6, 2.4) + re(l + 6 + i * 6.6, -25.2, 1.6, 2.4) + re(l + 8 + i * 6.6, -28, 1.6, 2.4) : '')).join('')} f={bunt[(k * 2 + saat) % 6]} />)}
      <Mensch x={l + w * 0.68} y={-9} g={0.8} hemd={P.petrol.licht} hose={INNEN} haar="lang" saat={saat} spiegel />
      <Li d={reihe(Math.floor((w - 8) / 4), (i) => `M${z(l + 6 + i * 4)} -28v15`).join('')} f={EISEN.kante} b={0.45} o={0.8} />
      <Fl d={re(l + 1, -13.4, w - 2, 2.6)} f={HOLZ.licht} />
      <Fl d={re(l + 1, -10.8, w - 2, 1.2)} f={HOLZ.dunkel} />
      <Fl d={re(l + 7, -17.6, 5, 4.2) + re(l + 13.6, -17, 4.4, 3.6)} f={N.glas} />
      <Fl d={re(l + 7.6, -15.6, 3.8, 2.2) + re(l + 14.2, -15.2, 3.2, 1.8)} f={P.ocker.licht} />
      <Fl d={re(l + 7, -18.4, 5, 1) + re(l + 13.6, -17.8, 4.4, 1)} f={P.rot.grund} />
      {/* Klappe, hochgestellt */}
      <Fl d={`M${l + 1} -31h${w - 2}l5 8h${-w - 8}z`} f={s.licht} />
      <Fl d={reihe(Math.floor(w / 5), (i) => { const t = (i + 0.4) / (w / 5); return `M${z(l + 1 + (w - 2) * t)} -31h0.7l${z((t - 0.5) * 10)} 8h-0.7z` }).join('')} f={s.schatten} />
      <Fl d={`M${l - 4} -23h${w + 8}v1.4h${-w - 8}z`} f={s.tief} />
      <Li d={`M${l + 2} -13L${l - 2} -22M${l + w - 2} -13L${l + w + 2} -22`} f={BAMBUS.kante} b={1} />
      {/* Schild auf dem Dach */}
      <g transform={`translate(0 ${-h})`}><Blechdach b={b + 2} wb={w} h={9} first={b / 2 - 3} s={stufen(ton(P.terra.grund, 0.02, 0.8))} saat={saat} rost={0.6} /></g>
      <Li d={`M${-w * 0.3} ${-h - 8}v-3M${w * 0.3} ${-h - 8}v-3`} f={HOLZ.schatten} b={1.4} />
      <Fl d={re(-sb / 2, -h - 21, sb, 11)} f={P.ocker.licht} />
      <Fl d={re(-sb / 2, -h - 21, sb, 1.1)} f={P.ocker.grund} />
      <Fl d={re(-sb / 2, -h - 11.2, sb, 1.2)} f={P.rot.grund} />
      <Text x={0} y={-h - 13} g={6} f={P.rot.schatten} t={name} />
      {/* Bank mit Kundschaft, Getränkekisten */}
      <Fl d={re(l - 3, -6, 17, 1.8) + re(l - 1, -4.2, 1.6, 4.2) + re(l + 10, -4.2, 1.6, 4.2)} f={HOLZ.schatten} />
      <Mensch x={l + 3} y={2.4} hemd={P.rot.licht} hose={P.blau.schatten} pose="sitzt" saat={saat + 1} haar="kappe" />
      <Fl d={re(l + w - 13, -5, 11, 5) + re(l + w - 13, -10, 11, 4.6)} f={P.rot.grund} />
      <Fl d={re(l + w - 13, -5, 3, 5) + re(l + w - 13, -10, 3, 4.6)} f={P.rot.schatten} />
      <Fl d={reihe(4, (i) => re(l + w - 12 + i * 2.5, -11.6, 1.3, 1.8)).join('')} f={P.gruen.schatten} />
      <g transform={`translate(${l + w + 6} 1)`}><Hund liegt f={P.ocker.licht} /></g>
    </g>
  )
}

/* ---------------- Kapelle ---------------- */

export function Kapelle({ saat, f = P.blau.licht, b = 58 }: { saat: number; f?: string; b?: number }) {
  const s = stufen(ton(P.creme.licht, 0.0, 0.6))
  const a = stufen(f)
  const [l, w, h] = [-b / 2 + 7, b - 14, 35]
  const kerzen = [-6, 0, 6]
  return (
    <g data-fuss="Kapelle">
      <Schatten b={b} />
      <Fl d={re(l - 3, -3, w + 6, 3)} f={BETON.licht} />
      <Fl d={re(l - 3, -1.2, w + 6, 1.4)} f={BETON.tief} />
      <Fl d={`M${l} -3V${-h}L0 ${-h - 21}L${l + w} ${-h}V-3z`} f={s.grund} />
      <Fl d={`M${l} -3V${-h}L0 ${-h - 21}l0 5L${l + 4} ${-h + 1}V-3z`} f={s.schatten} />
      {/* offener Innenraum: Bänke, Altar im Kerzenlicht */}
      <Fl d={`M-12 -3v-22a12 11 0 0 1 24 0v22z`} f={a.schatten} />
      <Fl d={`M-10.4 -3v-21.6a10.4 9.8 0 0 1 20.8 0v21.6z`} f={INNEN} />
      <Fl d="M-7 -3v-17a7 8 0 0 1 14 0v17z" f={INNEN_W} />
      <Fl d="M-2.4 -21h4.8v9h-4.8zM-6 -11h12v3h-12z" f={SCHEIN} />
      <Fl d="M-0.7 -20h1.4v6h-1.4zM-2 -18.4h4v1.3h-4z" f={N.weiss} />
      <Fl d={kerzen.map((x) => re(x * 0.8 - 0.5, -13.6, 1, 2.6)).join('')} f={LAMPE} />
      <Fl d={re(-10, -7, 7.6, 1.6) + re(2.4, -7, 7.6, 1.6) + re(-10, -5.4, 1.2, 2.4) + re(8.8, -5.4, 1.2, 2.4)} f={HOLZ.schatten} />
      {/* Fenster mit Sprossen */}
      {[-1, 1].map((v) => (
        <g key={v} transform={`translate(${v * (w / 2 - 5)} 0)`}>
          <Fl d="M-2.6 -12v-9a2.6 3 0 0 1 5.2 0v9z" f={a.grund} />
          <Fl d="M-1.6 -13v-8a1.6 2 0 0 1 3.2 0v8z" f={P.ocker.licht} />
          <Fl d="M-0.3 -13v-10h0.6v10zM-1.6 -18h3.2v0.6h-3.2z" f={a.schatten} />
        </g>
      ))}
      <Fl d={re(l, -h + 0.5, w, 2.2)} f={a.grund} />
      <Fl d={re(l, -h + 2.7, w, 1)} f={s.tief} o={0.6} />
      {/* Rundfenster, Giebel, Blechdach */}
      <circle cx="0" cy={-h - 7} r="4.4" fill={a.grund} />
      <circle cx="0" cy={-h - 7} r="3.1" fill={P.ocker.licht} />
      <Fl d={re(-0.35, -h - 10, 0.7, 6) + re(-3, -h - 7.3, 6, 0.7)} f={a.schatten} />
      <Fl d={`M${l - 5} ${-h + 3}L0 ${-h - 24}V${-h - 19}L${l - 2} ${-h + 5}z`} f={a.schatten} />
      <Fl d={`M${l + w + 5} ${-h + 3}L0 ${-h - 24}V${-h - 19}L${l + w + 2} ${-h + 5}z`} f={a.licht} />
      <Fl d={`M${l + w + 5} ${-h + 3}L0 ${-h - 24}v1.4L${l + w + 4} ${-h + 4}z`} f={a.kante} />
      {/* Glockenstuhl mit Kreuz */}
      <Fl d={re(-5, -h - 33, 1.8, 13) + re(3.2, -h - 33, 1.8, 13)} f={N.weiss} />
      <Fl d={`M-8 ${-h - 32}L0 ${-h - 39}L8 ${-h - 32}z`} f={a.grund} />
      <Fl d={`M0 ${-h - 39}L8 ${-h - 32}h-4z`} f={a.kante} />
      <Fl d={`M-2.4 ${-h - 24}q0.6 -1 0.6 -3.4q0 -2.4 1.8 -2.4t1.8 2.4q0 2.4 0.6 3.4z`} f={P.ocker.grund} />
      <Fl d={re(-0.7, -h - 48, 1.4, 10) + re(-3, -h - 45, 6, 1.4)} f={N.weiss} />
      {/* Bänder, Blumen */}
      <Li d={`M${l - 8} ${-h - 4}Q${l * 0.5} ${-h + 1} 0 ${-h - 13}Q${-l * 0.5} ${-h + 1} ${l + w + 8} ${-h - 4}`} f={EISEN.licht} b={0.4} />
      {[P.rot.licht, P.ocker.licht, P.petrol.licht].map((c, k) => <Fl key={k} d={reihe(12, (i) => { if (i % 3 !== k) return ''; const t = i / 11; const x = l - 8 + (w + 16) * t; const u = Math.abs(t - 0.5) * 2; const y = -h - 13 + 9 * u + Math.sin(u * Math.PI) * 5; return `M${z(x)} ${z(y)}h3.4l-1.7 4z` }).join('')} f={c} />)}
      <g transform={`translate(${l - 3} 0)`}><Busch b={17} h={12} saat={saat} bluete={P.rot.licht} /></g>
      <g transform={`translate(${l + w + 4} 0)`}><Busch b={18} h={13} saat={saat + 3} bluete={N.weiss} /></g>
      <Mensch x={14} y={1} hemd={N.weiss} hose={P.blau.schatten} haar="lang" saat={saat} />
    </g>
  )
}

/* ---------------- Öffentliche Gebäude ---------------- */

/** Philippinische Fahne an einem vorhandenen Mast; (x, y) = oberer Befestigungspunkt */
const Fahne = ({ x, y, g = 1 }: { x: number; y: number; g?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${g})`}>
    <g className="weht-fahne">
      <path d="M0 0q5 -1.400 9 0t8 0v5q-4 1.200 -8 0t-9 0z" fill={P.blau.grund} />
      <path d="M0 5q5 -1.400 9 0t8 0v5q-4 1.200 -8 0t-9 0z" fill={P.rot.grund} />
      <path d="M0 0l7 5l-7 5z" fill={N.weiss} />
      <circle cx="2.300" cy="5" r="1.200" fill={P.ocker.licht} />
    </g>
  </g>
)
const Flagge = ({ x, h }: { x: number; h: number }) => (
  <g transform={`translate(${x} 0)`}>
    <Fl d={re(-4, -3, 8, 3)} f={BETON.licht} />
    <Fl d={re(-0.7, -h, 1.4, h)} f={N.weiss} />
    <Fl d={re(-0.7, -h, 0.5, h)} f={BLECH.schatten} />
    <circle cx="0" cy={-h - 0.8} r="1.3" fill={P.ocker.licht} />
    <g className="weht-fahne">
      <path d={`M0.8 ${-h + 1}q5 -1.4 9 0t8 0v5q-4 1.2 -8 0t-9 0z`} fill={P.blau.grund} />
      <path d={`M0.8 ${-h + 6}q5 -1.4 9 0t8 0v5q-4 1.2 -8 0t-9 0z`} fill={P.rot.grund} />
      <path d={`M0.8 ${-h + 1}l7 5l-7 5z`} fill={N.weiss} />
      <circle cx="3" cy={-h + 6} r="1.1" fill={P.ocker.licht} />
    </g>
  </g>
)
export { Fahne, Flagge }

/** Barangay Hall: flacher Bau mit Säulenvorhalle, Schriftzug, Lautsprecher, Aushang, Fahne */
export function BarangayHall({ b = 92, saat, f = P.gruen.grund }: { b?: number; saat: number; f?: string }) {
  const a = stufen(f)
  const s = stufen(ton(P.creme.licht, -0.01, 0.8))
  const [l, w, h] = [-b / 2 + 5, b - 24, 40]
  const m = l + w / 2
  return (
    <g data-fuss="BarangayHall">
      <Schatten b={b} />
      <Fl d={re(l, -h, w, h)} f={s.grund} />
      <Fl d={re(l, -h, 4, h)} f={s.schatten} />
      <Fl d={re(l, -9, w, 9)} f={a.grund} />
      <Fl d={re(l, -9, w, 1.2)} f={a.kante} />
      {[l + 6, l + w - 17].map((x, i) => <g key={i}><Fl d={re(x - 1, -29, 13, 14)} f={a.schatten} /><Fl d={re(x, -28, 11, 12)} f={INNEN} /><Lamellen x={x} y={-28} b={11} h={12} n={5} auf={i ? 0.5 : 0.2} /><Fl d={re(x - 2, -15, 15, 1.6)} f={s.kante} /></g>)}
      <Fl d={re(m - 7, -29, 14, 29)} f={a.schatten} />
      <Fl d={re(m - 5.6, -27.6, 11.2, 27.6)} f={INNEN_W} />
      <Fl d={re(m - 5.6, -27.6, 4.6, 27.6)} f={INNEN} />
      <Fl d={re(m + 1.6, -13, 4, 6)} f={HOLZ.licht} />
      {/* Vorhalle */}
      <Fl d={wurf(m - 18, -35, 36, 4, 5)} f={s.schatten} />
      <Fl d={`M${m - 21} -34L${m} -48L${m + 21} -34z`} f={s.licht} />
      <Fl d={`M${m - 21} -34L${m} -48v3L${m - 17} -34z`} f={s.schatten} />
      <Fl d={`M${m - 23} -33L${m} -49.6L${m + 23} -33l-3 0L${m} -46.6L${m - 20} -33z`} f={a.grund} />
      <Fl d={`M${m} -49.6L${m + 23} -33h-1.6L${m} -48.4z`} f={a.kante} />
      <circle cx={m} cy="-39" r="3.6" fill={P.ocker.licht} />
      <circle cx={m} cy="-39" r="2" fill={a.grund} />
      <Fl d={re(m - 21, -34, 42, 3)} f={s.kante} />
      <Fl d={re(m - 21, -31, 42, 1)} f={s.tief} />
      {[-18, -11.4, 9, 15.4].map((d) => <g key={d}><Fl d={re(m + d, -31, 3, 31)} f={N.weiss} /><Fl d={re(m + d, -31, 1.1, 31)} f={s.schatten} /><Fl d={re(m + d - 0.7, -2.4, 4.4, 2.4) + re(m + d - 0.7, -31, 4.4, 1.4)} f={s.kante} /></g>)}
      <Fl d={re(m - 22, -1.6, 44, 2.4)} f={BETON.licht} />
      {/* Dach, Schrift */}
      <g transform={`translate(${m} ${-h})`}><Fl d={`M${-w / 2 - 3} 1L${-w / 2 + 8} -11H-14L0 -9.6L14 -11H${w / 2 - 8}L${w / 2 + 3} 1h${-w / 2 + 19}L0 -9L-22 1z`} f={ton(P.terra.schatten, 0, 0.9)} /><Fl d={`M14 -11H${w / 2 - 8}L${w / 2 + 3} 1h${-w / 2 + 19}L6 -9.6z`} f={P.terra.grund} /></g>
      <Fl d={re(m - 28, -h - 22, 56, 9.6)} f={N.weiss} />
      <Fl d={re(m - 28, -h - 13.4, 56, 1)} f={a.schatten} />
      <Li d={`M${m - 22} ${-h - 12.4}v4M${m + 22} ${-h - 12.4}v4`} f={EISEN.licht} b={1} />
      <Text x={m} y={-h - 15} g={6} f={a.schatten} t="BARANGAY HALL" />
      {/* Lautsprecher, Aushang, Beete */}
      <g transform={`translate(${l + w - 6} ${-h - 9})`}><Fl d="M-1 0v-8h1.4v8z" f={EISEN.licht} /><Fl d="M-1 -9l8 -3.4v7.6l-8 -2.4z" f={BLECH.licht} /><Fl d="M7 -12.4h1.2v7.6H7z" f={BLECH.kante} /></g>
      <g transform={`translate(${l + w + 6} 0)`}><Fl d={re(-6, -17, 1.4, 17) + re(6, -17, 1.4, 17)} f={HOLZ.schatten} /><Fl d={re(-7, -21, 15.4, 11)} f={a.grund} /><Fl d={re(-6, -20, 5, 6) + re(0.4, -20, 6.6, 4) + re(0.4, -15, 6.6, 4)} f={N.weiss} /></g>
      <Flagge x={b / 2 - 5} h={62} />
      <Mensch x={m + 27} hemd={P.blau.licht} hose={P.holz.schatten} haar="kappe" saat={saat} />
      <g transform={`translate(${l + 9} 0)`}><Busch b={20} h={10} saat={saat} bluete={P.ocker.licht} /></g>
    </g>
  )
}

/** Gesundheitsstation: weiß mit grünem Kreuz, Rampe, Wartebank mit Müttern */
export function Gesundheitsstation({ b = 74, saat }: { b?: number; saat: number }) {
  const s = stufen(ton(P.creme.licht, 0.01, 0.4))
  const a = stufen(P.petrol.licht)
  const [l, w, h] = [-b / 2 + 4, b - 8, 36]
  return (
    <g data-fuss="Gesundheitsstation">
      <Schatten b={b} />
      <Fl d={re(l, -h, w, h)} f={s.grund} />
      <Fl d={re(l, -h, 3.6, h) + re(l, -h, w, 2.6)} f={s.schatten} />
      <Fl d={re(l, -11, w, 11)} f={a.grund} />
      <Fl d={re(l, -11, w, 1.1)} f={a.kante} />
      <Fl d={re(l + 7, -27, 15, 12)} f={a.schatten} />
      <Fl d={re(l + 8, -26, 13, 10)} f={INNEN_L} />
      <Lamellen x={l + 8} y={-26} b={13} h={10} n={4} auf={0.2} />
      <Fl d={re(l + 27, -28, 13, 28)} f={a.schatten} />
      <Fl d={re(l + 28.2, -26.8, 10.6, 26.8)} f={N.glasS} />
      <Fl d={re(l + 33, -26.8, 1, 26.8) + re(l + 28.2, -14, 10.6, 1)} f={N.weiss} />
      <Fl d={re(l + 45, -27, 14, 12)} f={a.schatten} />
      <Fl d={re(l + 46, -26, 12, 10)} f={INNEN_W} />
      <Vorhang x={l + 46} y={-26} b={5} h={10} f={N.weiss} />
      <Fl d={wurf(l + 23, -33, 22, 3, 5)} f={s.schatten} />
      <Fl d={re(l + 22, -34, 24, 3.2)} f={a.grund} />
      <Fl d={re(l + 22, -34, 24, 1)} f={a.kante} />
      <Fl d={re(l + 23, -31, 1.6, 31) + re(l + 43.4, -31, 1.6, 31)} f={N.weiss} />
      {/* Attika mit Kreuz und Schrift */}
      <Fl d={re(l - 1.5, -h - 13, w + 3, 13)} f={s.licht} />
      <Fl d={re(l - 1.5, -h - 13, w + 3, 1.6)} f={s.kante} />
      <Fl d={re(l - 1.5, -h - 0.4, w + 3, 1.4)} f={s.tief} />
      <Fl d={re(l + 5, -h - 10.4, 2.6, 8) + re(l + 2.3, -h - 7.7, 8, 2.6)} f={P.gruen.grund} />
      <Text x={l + w / 2 + 5} y={-h - 3.8} g={6} f={P.petrol.schatten} t={['HEALTH CENTER', 'DENTAL CLINIC', 'BIRTHING HOME', 'FAMILY CLINIC'][saat % 4]} />
      {/* Rampe, Bank */}
      <Fl d={`M${l + 24} 0h36l-16 -3.6h-20z`} f={BETON.licht} />
      <Fl d={`M${l + 24} -3.6h20v0.9h-20z`} f={BETON.kante} />
      <Li d={`M${l + 46} -3v-9l13 3.4V-0.4`} f={BLECH.kante} b={1} />
      <Fl d={re(l + 3, -6.4, 19, 1.6) + re(l + 5, -4.8, 1.4, 4.8) + re(l + 18, -4.8, 1.4, 4.8)} f={HOLZ.licht} />
      <Mensch x={l + 8} y={2} hemd={P.rot.licht} hose={P.petrol.schatten} pose="sitzt" haar="lang" saat={saat} />
      <Mensch x={l + 16} y={2} g={0.8} hemd={P.ocker.licht} hose={P.blau.grund} pose="sitzt" saat={saat + 1} />
      <Topf x={l + w - 5} y={0} g={1.2} saat={saat} bluete={P.rot.licht} />
    </g>
  )
}

/** Reismühle: hoher Blechbau mit Oberlicht, Staubabzug, Sackstapel, Reisspreu */
export function Reismuehle({ b = 104, saat, name = 'RICE MILL' }: { b?: number; saat: number; name?: string }) {
  const s = stufen(mische(BLECH.licht, P.petrol.licht, 0.32))
  const [l, w, h] = [-b / 2 + 6, b - 12, 54]
  const n = Math.round(w / 3.2)
  const sack = (x: number, y: number) => `M${z(x)} ${z(y)}q-1.6 -2.8 0.6 -4.8h7.4q2 2 0.4 4.8z`
  return (
    <g data-fuss="Reismuehle">
      <Schatten b={b} />
      <Fl d={re(l, -h, w, h)} f={s.grund} />
      <Fl d={reihe(n, (i) => re(l + (i * w) / n, -h, 0.9, h)).join('')} f={s.schatten} />
      <Fl d={reihe(n, (i) => re(l + (i * w) / n + 1.8, -h, 0.5, h)).join('')} f={s.kante} />
      <Fl d={re(l, -h, 4, h)} f={s.tief} o={0.4} />
      <Fl d={re(l, -7, w, 7)} f={BETON.licht} />
      <Fl d={reihe(9, (i) => (zufall(saat + i) < 0.7 ? `M${z(l + 6 + i * (w / 9.4))} -7v${z(-4 - zufall(i * 3 + saat) * 12)}h3.6v${z(4 + zufall(i * 3 + saat) * 12)}z` : '')).join('')} f={ROSTB.grund} o={0.7} />
      {/* Giebel mit Oberlicht */}
      <Fl d={`M${l - 4} ${-h + 2}L0 ${-h - 18}L${l + w + 4} ${-h + 2}z`} f={s.schatten} />
      <Fl d={`M${l - 4} ${-h + 2}L0 ${-h - 18}v3.4L${l + 2} ${-h + 4}z`} f={ROSTB.schatten} />
      <Fl d={`M${l + w + 4} ${-h + 2}L0 ${-h - 18}v3.4L${l + w - 2} ${-h + 4}z`} f={ROSTB.licht} />
      <Fl d={re(-13, -h - 23, 26, 9)} f={s.tief} />
      <Lamellen x={-12} y={-h - 22} b={24} h={7} n={3} f={s.licht} />
      <Fl d={`M-17 ${-h - 22}L0 ${-h - 31}L17 ${-h - 22}z`} f={ROSTB.grund} />
      <Fl d={`M0 ${-h - 31}L17 ${-h - 22}h-6z`} f={ROSTB.kante} />
      {/* großes Tor, Mühle im Halbdunkel */}
      <Fl d={re(-19, -36, 38, 36)} f={s.tief} />
      <Fl d={re(-17, -34, 34, 34)} f={INNEN} />
      <Fl d={re(0, -26, 17, 26)} f={INNEN_W} />
      <Fl d="M2 -24h12l-3 8h-6zM5 -16h6v8h-6zM3 -8h10v8h-10z" f={P.gruen.schatten} />
      <Fl d="M11 -24h3l-3 8h-1.6zM9.4 -16h1.6v8h-1.6zM11 -8h2v8h-2z" f={P.gruen.licht} />
      <circle cx="8" cy="-4" r="2.6" fill={EISEN.licht} />
      <Fl d={re(-33, -34, 13.4, 34)} f={s.licht} />
      <Li d="M-32 -33l11.4 32M-20.6 -33l-11.4 32" f={s.schatten} b={0.9} />
      <Fl d={re(-34, -36, 55, 1.8)} f={EISEN.licht} />
      {/* Schild */}
      <Fl d={re(-name.length * 2.5 - 4, -h - 5, name.length * 5 + 8, 12)} f={N.weiss} />
      <Fl d={re(-name.length * 2.5 - 4, -h + 5.4, name.length * 5 + 8, 1.6)} f={P.gruen.grund} />
      <Text x={0} y={-h + 3} g={7} f={P.gruen.schatten} t={name} />
      {/* Staubabzug rechts */}
      <Fl d={`M${l + w - 10} -64h8l3 9l-5 12h-4l-5 -12z`} f={BLECH.licht} />
      <Fl d={`M${l + w - 10} -64h3l-2 9l3 12h-1l-5 -12z`} f={BLECH.schatten} />
      <Fl d={re(l + w - 7.6, -43, 3.4, 30) + re(l + w - 9, -76, 6, 12)} f={BLECH.grund} />
      <Fl d={re(l + w - 7.6, -43, 1.2, 30) + re(l + w - 9, -76, 2, 12)} f={BLECH.schatten} />
      <Fl d={`M${l + w - 12} -76h12l-6 -4z`} f={BLECH.kante} />
      {/* Säcke, Arbeiter, Spreuhaufen */}
      <Fl d={reihe(9, (i) => { const [r0, c] = i < 4 ? [0, i] : i < 7 ? [1, i - 4] : [2, i - 7]; return sack(l + 3 + c * 9 + r0 * 4.5, -r0 * 4.7) }).join('')} f={P.creme.grund} />
      <Fl d={reihe(9, (i) => { const [r0, c] = i < 4 ? [0, i] : i < 7 ? [1, i - 4] : [2, i - 7]; const [x, y] = [l + 3 + c * 9 + r0 * 4.5, -r0 * 4.7]; return `M${z(x)} ${z(y)}q-1.6 -2.8 0.6 -4.8h1.6q-1.4 2.4 -0.4 4.8z` + re(x + 3, y - 3.4, 3, 1.2) }).join('')} f={P.creme.schatten} />
      <Mensch x={-7} y={0} hemd={P.blau.licht} hose={P.holz.schatten} last="korb" pose="geht" saat={saat} />
      <Fl d={`M${l + w - 26} 1q8 -11 14 -11.6q8 1 13 11.6z`} f={stufen(P.ocker.licht).schatten} />
      <Fl d={`M${l + w - 18} 1q4 -9 7 -10.4q6 2 11 10.4z`} f={P.ocker.licht} />
    </g>
  )
}

/** Überdachter Basketballplatz: Bogendach auf Stahlstützen, Bühne, Körbe, Spieler */
export function Sporthalle({ b = 150, saat, f = P.blau.grund }: { b?: number; saat: number; f?: string }) {
  const a = stufen(f)
  const st = stufen(P.rot.licht)
  const [l, w, h] = [-b / 2 + 6, b - 12, 47]
  const n = Math.round(w / 34)
  const bogen = (x: number) => -h - 21 * Math.sin(Math.PI * Math.min(1, Math.max(0, (x - l) / w)))
  const kurve = (d: number) => reihe(25, (i) => { const x = l + (w * i) / 24; return `${i ? 'L' : 'M'}${z(x)} ${z(bogen(x) + d)}` }).join('')
  const zurueck = (d: number) => reihe(25, (i) => { const x = l + w - (w * i) / 24; return `L${z(x)} ${z(bogen(x) + d)}` }).join('')
  const korb = (v: number) => (
    <g transform={`translate(${v * (w / 2 - 13)} -4) scale(${-v * 1.25} 1.3)`}>
      <Fl d={re(-3, -30, 2, 30)} f={BLECH.licht} />
      <Li d="M-2 -28h7" f={BLECH.kante} b={1.2} />
      <Fl d="M4 -36l3 1v12l-3 -1z" f={N.weiss} />
      <Fl d="M4.8 -30l1.6 0.6v4l-1.6 -0.6z" f={P.rot.grund} />
      <Li d="M6.6 -25h6" f={P.terra.grund} b={1.1} />
      <Li d="M7.4 -24.4l1 5M9.6 -24.4v5M12 -24.4l-1 5M8 -22h4" f={N.weiss} b={0.5} />
    </g>
  )
  return (
    <g data-fuss="Sporthalle">
      <Schatten b={b} />
      {/* Rückwand mit Palmen dahinter, Bühne */}
      <Fl d={re(l + 4, -h + 4, w - 8, h - 8)} f={mische(LAUB.tief, INNEN_L, 0.45)} />
      <Fl d={re(l + 4, -20, w - 8, 14)} f={mische(P.creme.grund, a.schatten, 0.3)} />
      <Fl d={re(l + 4, -20, w - 8, 1.4)} f={P.creme.licht} />
      <Fl d={re(-24, -35, 48, 25)} f={a.schatten} />
      <Fl d={re(-22, -33, 44, 21)} f={a.grund} />
      <Fl d="M-22 -33h9q-1 13 -5 21h-4zM22 -33h-9q1 13 5 21h4z" f={P.rot.schatten} />
      <Fl d={re(-15, -30, 30, 8)} f={N.weiss} />
      <Text x={0} y={-24} g={6} f={a.schatten} t={['LIGA', 'HOOPS', 'GYM', 'TEAMS'][saat % 4]} />
      <Fl d={re(-26, -12, 52, 6)} f={HOLZ.schatten} />
      <Fl d={re(-26, -12, 52, 1.2)} f={HOLZ.kante} />
      {/* Spielfeld */}
      <Fl d={`M${l - 2} 0L${l + 6} -8H${l + w - 6}L${l + w + 2} 0z`} f={mische(P.gruen.grund, BETON.grund, 0.4)} />
      <Fl d={`M${l - 2} 0h${w + 4}v2.6h${-w - 4}z`} f={BETON.tief} />
      <Li d={`M${l + 6} -1.4L${l + 12} -7H${l + w - 12}L${l + w - 6} -1.4zM0 -7l-0.4 5.6M-9 -4.2a9 2.2 0 1 0 18 0a9 2.2 0 1 0 -18 0`} f={N.weiss} b={0.7} />
      {korb(-1)}
      {korb(1)}
      <Mensch x={-34} y={-2} hemd={P.rot.licht} hose={P.rot.schatten} pose="winkt" saat={saat} />
      <Mensch x={-19} y={-3.4} hemd={P.ocker.licht} hose={P.blau.schatten} pose="geht" saat={saat + 1} />
      <Mensch x={28} y={-2} hemd={P.ocker.licht} hose={P.blau.schatten} pose="geht" spiegel saat={saat + 2} />
      <circle cx="-24" cy="-33" r="2.5" fill={P.terra.licht} />
      <path d="M-28.4 -29.6q2.4 1.4 4.8 0M-26 -31.4v5" fill="none" stroke={P.terra.schatten} strokeWidth="0.4" />
      {/* Dach mit Fachwerkbogen */}
      <Fl d={`${kurve(0)}${zurueck(9)}z`} f={INNEN} o={0.55} />
      <Li d={`${kurve(8)}`} f={BLECH.licht} b={1} />
      <Li d={reihe(24, (i) => { const [x, y] = [l + (w * i) / 24, l + (w * (i + 1)) / 24]; return i % 2 ? `M${z(x)} ${z(bogen(x) + 1)}L${z(y)} ${z(bogen(y) + 8)}` : `M${z(x)} ${z(bogen(x) + 8)}L${z(y)} ${z(bogen(y) + 1)}` }).join('')} f={BLECH.licht} b={0.7} />
      <Fl d={`${kurve(-7)}${zurueck(1.4)}z`} f={st.grund} />
      <Fl d={reihe(Math.round(w / 6), (i) => { const x = l + 2 + i * 6; return x < l + w - 2 ? `M${z(x)} ${z(bogen(x) - 6.8)}h1.4v8h-1.4z` : '' }).join('')} f={st.schatten} />
      <Fl d={`${kurve(-7)}${zurueck(-5.4)}z`} f={st.kante} />
      <Fl d={`${kurve(0.4)}${zurueck(1.8)}z`} f={st.tief} />
      {reihe(n + 1, (i) => { const x = l + 1 + (i * (w - 5)) / n; return i === 0 || i === n ? <g key={i}><Fl d={re(x, bogen(x) + 1, 3.4, -bogen(x) - 1)} f={BLECH.licht} /><Fl d={re(x, bogen(x) + 1, 1.2, -bogen(x) - 1)} f={BLECH.schatten} /><Fl d={re(x - 1.4, -4, 6.2, 4)} f={BETON.licht} /></g> : null })}
      {[-0.26, 0, 0.26].map((q) => <g key={q}><Li d={`M${z(q * w)} ${z(bogen(q * w) + 9)}v4`} f={EISEN.schatten} b={0.6} /><circle cx={z(q * w)} cy={z(bogen(q * w) + 14.4)} r="1.9" fill={LAMPE} /></g>)}
      {/* Zuschauer auf dem Mäuerchen */}
      <Mensch x={l + 19} y={3} hemd={P.petrol.licht} hose={P.holz.schatten} pose="sitzt" saat={saat + 3} />
      <Fl d={re(l + 10, -4.4, 18, 1.6) + re(l + 12, -2.8, 1.4, 4) + re(l + 25, -2.8, 1.4, 4)} f={HOLZ.licht} />
    </g>
  )
}

/** Alte Dorfschule: langer Bau mit hohem Walmdach, Fensterbänder, Vorbau (Gabaldon) */
export function Dorfschule({ b = 132, saat, f = P.gruen.licht, dach = P.terra.schatten, name = 'ELEMENTARY SCHOOL' }: { b?: number; saat: number; f?: string; dach?: string; name?: string }) {
  const a = stufen(f)
  const d = stufen(dach)
  const s = stufen(ton(P.creme.licht, -0.01, 0.8))
  const [l, w, u, h] = [-b / 2 + 6, b - 12, 7, 36]
  const n = Math.floor((w / 2 - 18) / 13)
  const fenster = (x: number, k: number) => (
    <g key={x}>
      <Fl d={re(x, -u - 25, 11, 15)} f={a.schatten} />
      <Fl d={re(x + 1, -u - 24, 9, 13)} f={(k + saat) % 3 === 0 ? INNEN_W : INNEN} />
      <Capiz x={x + 1} y={-u - 24} b={(k + saat) % 3 === 0 ? 4 : 9} h={13} nx={(k + saat) % 3 === 0 ? 2 : 4} ny={5} s={stufen(N.weiss)} saat={saat + k} luecken={0.06} />
      <Fl d={re(x - 0.8, -u - 10, 12.6, 1.6)} f={s.kante} />
    </g>
  )
  return (
    <g data-fuss="Dorfschule">
      <Schatten b={b} />
      <Fl d={re(l + 2, -u, w - 4, u)} f={INNEN} />
      <Fl d={reihe(Math.round(w / 11), (i) => re(l + (i * w) / Math.round(w / 11), -u, 5, u)).join('')} f={BETON.licht} />
      <Fl d={reihe(Math.round(w / 11), (i) => re(l + (i * w) / Math.round(w / 11), -u, 1.6, u)).join('')} f={BETON.schatten} />
      <Fl d={re(l, -u - h + 8, w, h - 8)} f={s.grund} />
      <Fl d={re(l, -u - h + 8, 4, h - 8)} f={s.schatten} />
      <Fl d={re(l, -u - 9, w, 9)} f={a.grund} />
      <Fl d={re(l, -u - 9, w, 1)} f={a.kante} />
      <Fl d={re(l, -u - h + 8, w, 4)} f={s.tief} o={0.5} />
      {reihe(n, (i) => [fenster(l + 5 + i * 13, i), fenster(l + w - 16 - i * 13, i + 1)])}
      <Fl d={re(l - 1.6, -u - 0.8, w + 3.2, 2)} f={BETON.kante} />
      {/* Walmdach mit Blechbahnen */}
      <g transform={`translate(0 ${-u - h + 9})`}><Blechdach b={w + 14} wb={w} h={25} first={w / 2 - 17} s={d} saat={saat} rost={0.25} /></g>
      {/* Mittelbau mit Treppe */}
      <Fl d={wurf(-17, -u - h + 6, 34, h - 6, 3)} f={s.schatten} />
      <Fl d={re(-17, -u - h + 5, 34, h - 5)} f={s.licht} />
      <Fl d={re(-17, -u - h + 5, 3, h - 5)} f={s.schatten} />
      <Fl d={re(-10, -u - 25, 20, 25)} f={a.schatten} />
      <Fl d={re(-8.6, -u - 23.6, 17.2, 23.6)} f={INNEN} />
      <Fl d={re(-1, -u - 20, 9.6, 14)} f={mische(P.gruen.schatten, INNEN, 0.35)} />
      <Li d={`M1 ${-u - 16}h5M1 ${-u - 13}h6.4M1 ${-u - 10}h4`} f={N.weiss} b={0.6} o={0.8} />
      <Fl d={`M-23 ${-u - h + 7}L0 ${-u - h - 15}L23 ${-u - h + 7}z`} f={s.licht} />
      <Fl d={`M-23 ${-u - h + 7}L0 ${-u - h - 15}v5L-16 ${-u - h + 7}z`} f={s.schatten} />
      <Fl d={`M-26 ${-u - h + 8}L0 ${-u - h - 18}L26 ${-u - h + 8}h-5L0 ${-u - h - 13}L-21 ${-u - h + 8}z`} f={d.grund} />
      <Fl d={`M0 ${-u - h - 18}L26 ${-u - h + 8}h-2.4L0 ${-u - h - 16}z`} f={d.kante} />
      <circle cx="0" cy={-u - h - 2.4} r="4.6" fill={a.grund} />
      <circle cx="0" cy={-u - h - 2.4} r="3.4" fill={N.weiss} />
      <Li d={`M0 ${-u - h - 4.6}v2.4l1.6 1`} f={N.dunkel} b={0.6} />
      <Fl d={re(-name.length * 2.15, -u - h + 6.4, name.length * 4.3, 8.6)} f={a.tief} />
      <Fl d={re(-name.length * 2.15, -u - h + 6.4, name.length * 4.3, 1)} f={a.kante} />
      <Text x={0} y={-u - h + 13} g={6} f={N.weiss} t={name} />
      <Fl d={reihe(3, (i) => re(-12 - i * 1.6, -u + i * 2.4, 24 + i * 3.2, 2.5)).join('')} f={BETON.licht} />
      <Fl d={reihe(3, (i) => re(-12 - i * 1.6, -u + i * 2.4, 24 + i * 3.2, 0.8)).join('')} f={BETON.kante} />
      <Fahnen l={[[l + w - 9, -u - 6, 4, 6], [l + 9, -u - 7, 3, 6]]} auf={a.grund} />
      <g transform={`translate(${l + 12} 0)`}><Busch b={20} h={11} saat={saat} bluete={P.rot.licht} /></g>
      <g transform={`translate(${l + w - 14} 0)`}><Busch b={22} h={12} saat={saat + 3} bluete={P.ocker.licht} /></g>
    </g>
  )
}

/** Hacienda-Haus: Steinsockel, breites Obergeschoss mit Schiebefenstern aus Capiz, Freitreppe, großes Walmdach */
export function Hacienda({ b = 122, saat, f = P.creme.grund, a: af = P.gruen.schatten }: { b?: number; saat: number; f?: string; a?: string }) {
  const s = stufen(f)
  const a = stufen(af)
  const d = stufen(ton(P.terra.schatten, 0.01, 0.95))
  const [l, w] = [-b / 2 + 8, b - 16]
  const n = 5
  const c = (w - 8) / n
  return (
    <g data-fuss="Hacienda">
      <Schatten b={b} />
      {/* Sockelgeschoss aus Bruchstein mit Bögen */}
      <Fl d={re(l, -36, w, 36)} f={s.schatten} />
      <Steine felder={[[l, -36, w, 36]]} saat={saat} s={stufen(ton(f, -0.05, 0.9))} bs={7} hs={3.4} dichte={0.6} />
      <Fl d={re(l, -36, 4, 36)} f={s.tief} o={0.5} />
      {[0, 1, 3, 4].map((i) => { const x = l + 4 + i * c + c / 2; return (
        <g key={i}>
          <Fl d={`M${z(x - 7)} ${i === 1 || i === 3 ? -8 : 0}v${i === 1 || i === 3 ? -13 : -21}a7 6 0 0 1 14 0v${i === 1 || i === 3 ? 13 : 21}z`} f={s.licht} />
          <Fl d={`M${z(x - 5.4)} ${i === 1 || i === 3 ? -9 : 0}v${i === 1 || i === 3 ? -12 : -21}a5.4 4.8 0 0 1 10.8 0v${i === 1 || i === 3 ? 12 : 21}z`} f={INNEN} />
          <Li d={reihe(4, (k) => `M${z(x - 3.8 + k * 2.6)} ${i === 1 || i === 3 ? -9 : 0}V-24`).join('')} f={EISEN.licht} b={0.7} />
        </g>
      ) })}
      {/* Freitreppe zur Mitte */}
      <Fl d={re(-10, -74, 20, 38)} f={a.schatten} />
      {/* Obergeschoss: Holz mit durchlaufendem Capizband */}
      <Fl d={re(l - 3, -71, w + 6, 35)} f={a.grund} />
      <Fl d={re(l - 3, -71, 4, 35)} f={a.tief} o={0.6} />
      {reihe(n, (i) => { const x = l + 4 + i * c; return i === 2 ? null : (
        <g key={i}>
          <Fl d={re(x + 1, -66, c - 2, 17)} f={INNEN} />
          <Fl d={re(x + c * 0.4, -62, c * 0.3, 13)} f={INNEN_W} />
          <Capiz x={x + 1} y={-66} b={c * 0.36} h={17} nx={3} ny={6} s={a} saat={saat + i} luecken={0.05} />
          <Capiz x={x + c * 0.62} y={-66} b={c * 0.36 - 1} h={17} nx={3} ny={6} s={a} saat={saat + i + 7} luecken={0.05} />
          <Baluster x={x + 1} y={-47} b={c - 2} h={8} s={stufen(N.weiss)} schritt={2.8} />
          <Fl d={re(x, -49, c, 1.6)} f={a.kante} />
        </g>
      ) })}
      <Fl d={reihe(n + 1, (i) => re(l + 3 + i * c, -70, 2, 34)).join('')} f={a.licht} />
      <Fl d={reihe(n + 1, (i) => re(l + 3 + i * c, -70, 0.8, 34)).join('')} f={a.tief} />
      <Fl d={re(l - 4, -38, w + 8, 3)} f={a.licht} />
      <Fl d={re(l - 4, -35, w + 8, 1.6)} f={s.tief} />
      {/* Eingang oben, Treppe */}
      <Fl d={re(-8, -64, 16, 28)} f={INNEN_W} />
      <Fl d={re(-8, -64, 5, 28) + re(3, -64, 5, 28)} f={HOLZ.grund} />
      <Fl d={re(-7, -62, 3, 10) + re(-7, -50, 3, 11) + re(4, -62, 3, 10) + re(4, -50, 3, 11)} f={HOLZ.schatten} />
      <Fl d="M-9 -36h18l7 36h-32z" f={BETON.licht} />
      <Fl d={reihe(9, (i) => `M${z(-9 - i * 0.8)} ${-36 + i * 4}h${z(18 + i * 1.6)}v1.6h${z(-18 - i * 1.6)}z`).join('')} f={BETON.schatten} />
      <Fl d="M-9 -44l-9 44h-3.4l9 -44zM9 -44l9 44h3.4l-9 -44z" f={s.licht} />
      <Fl d="M-9 -44l-9 44h-1.4l9 -44zM12.4 -44l9 44h-1.2l-9 -44z" f={s.tief} />
      <Fl d={re(-23, -6, 6, 6) + re(17, -6, 6, 6)} f={s.kante} />
      <Topf x={-20} y={-6} g={1} saat={saat} bluete={P.rot.licht} />
      <Topf x={20} y={-6} g={1} saat={saat + 1} bluete={P.rot.licht} />
      {/* Dach mit Gaube */}
      <g transform="translate(0 -70)"><Blechdach b={w + 22} wb={w + 6} h={28} first={w / 2 - 16} s={d} saat={saat} rost={0.2} /></g>
      <Fl d="M-14 -84L0 -96L14 -84z" f={a.licht} />
      <Fl d="M-9 -85L0 -92.6L9 -85z" f={INNEN} />
      <Li d="M-6 -86v-2.4M-3 -86v-5M0 -86v-7M3 -86v-5M6 -86v-2.4" f={a.kante} b={0.8} />
      <Fl d="M-17 -83L0 -98.6L17 -83h-3L0 -95.6L-14 -83z" f={d.kante} />
      <g transform={`translate(${l + 4} 0)`}><Busch b={20} h={13} saat={saat} bluete={P.rot.licht} /></g>
      <g transform={`translate(${l + w - 6} 0)`}><Busch b={22} h={14} saat={saat + 5} bluete={P.rot.licht} /></g>
    </g>
  )
}
