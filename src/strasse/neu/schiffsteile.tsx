// Bauteile für Schiffe: Bordwand mit Platten und Rost, Reling, Fenster, Rettungsinseln, Masten, Taue, Nachtlicht.
// Alles in Schiffskoordinaten: y = 0 ist die Wasserlinie, Bug rechts. Muster immer als ein Pfad.
import type { ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { BAMBUS, EISEN, Fl, INNEN_W, LAMPE, Li, re, reihe, stufen, z, zufall, type Stufen } from '../bauten/teile'
import { MEER } from './boote'
import { Mensch } from './natur'
import { NurNacht, NurTag } from './spaet'

export const WEISS = stufen(ton(P.creme.licht, 0.01, 0.55))
export const GLAS = mische(N.glasS, P.petrol.schatten, 0.55)
export const ROST = ton(P.terra.grund, -0.06, 1.05)
const HEMD = [P.ocker.licht, P.terra.licht, P.blau.licht, N.weiss, P.rot.licht, P.petrol.licht]
const HOSE = [P.blau.schatten, P.holz.schatten, P.petrol.schatten]

/** Kleiner Mensch an Bord (großes Schiff: 0.46, Fähre: 0.6) */
export const Matrose = ({ x, y, i = 0, g = 0.46, ...rest }: { x: number; y: number; i?: number; g?: number } & Partial<Parameters<typeof Mensch>[0]>) => (
  <Mensch x={x} y={y} g={g} hemd={HEMD[i % 6]} hose={HOSE[i % 3]} haar={(['kappe', 'kurz', 'hut', 'zopf', 'lang'] as const)[i % 5]} saat={i} {...rest} />
)

/** Bordwand: Umriss mit runder Wölbung (Bänder von oben hell nach unten dunkel), Plattenstößen, einzelnen anderen Platten und Spiegellicht vom Wasser.
 *  `oben`/`unten`: Höhe der Platten; `gang`: Höhe eines Plattengangs. Der Umriss schneidet alles ab. */
export function Bordwand({ id, umriss, s, von, bis, oben, unten = 2, gang = 11, platte = 46, saat = 1, teil, children }: { id: string; umriss: string; s: Stufen; von: number; bis: number; oben: number; unten?: number; gang?: number; platte?: number; saat?: number; /** nur dieser Ausschnitt wird gezeichnet */ teil?: [number, number]; children?: ReactNode }) {
  const h = unten - oben
  const [a, e] = teil ? [Math.max(von, teil[0]), Math.min(bis, teil[1])] : [von, bis]
  const b = e - a
  if (b <= 0) return null
  const gaenge = Math.max(1, Math.round(h / gang))
  const gh = h / gaenge
  const platten = reihe(gaenge, (r) => {
    const v = (r % 2) * platte * 0.5 + zufall(saat + r) * 9
    const k0 = Math.floor((a - v) / platte)
    return reihe(Math.ceil(b / platte) + 2, (i) => ({ x: (k0 + i) * platte + v, y: oben + r * gh, r, n: zufall((k0 + i) * 3.7 + r * 11 + saat) }))
  }).flat()
  const l0 = Math.floor(a / 13)
  return (
    <g>
      <clipPath id={id}><path d={umriss} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <Fl d={re(a, oben - 30, b, h + 30)} f={s.grund} />
        {/* Wölbung: oben Himmelslicht, zum Wasser hin dunkler */}
        <Fl d={re(a, oben - 30, b, 30 + h * 0.17)} f={mische(s.grund, s.licht, 0.55)} />
        <Fl d={re(a, oben + h * 0.56, b, h)} f={mische(s.grund, s.schatten, 0.55)} />
        <Fl d={re(a, oben + h * 0.76, b, h)} f={s.schatten} />
        {/* einzelne Platten: ausgebessert, verblichen, leicht eingedrückt */}
        <Fl d={platten.filter((q) => q.n > 0.82).map((q) => re(q.x, q.y, platte, gh)).join('')} f={s.licht} o={0.2} />
        <Fl d={platten.filter((q) => q.n < 0.16).map((q) => re(q.x, q.y, platte, gh)).join('')} f={s.tief} o={0.28} />
        <Fl d={platten.filter((q) => q.n > 0.4 && q.n < 0.56).map((q) => `M${z(q.x + 5)} ${z(q.y + gh * 0.25)}q${z(platte * 0.4)} ${z(gh * 0.4)} ${z(platte * 0.8)} 0q${z(-platte * 0.4)} ${z(gh * 0.75)} ${z(-platte * 0.8)} 0z`).join('')} f={s.tief} o={0.16} />
        {/* Schweißnähte: dunkle Fuge, darunter heller Grat */}
        <Fl d={reihe(gaenge - 1, (r) => re(a, oben + (r + 1) * gh - 0.3, b, 0.6)).join('') + platten.map((q) => re(q.x, q.y, 0.5, gh)).join('')} f={s.tief} o={0.55} />
        <Fl d={reihe(gaenge - 1, (r) => re(a, oben + (r + 1) * gh + 0.3, b, 0.4)).join('')} f={s.kante} o={0.35} />
        {/* Licht, das vom Wasser zurückkommt */}
        <Li d={reihe(Math.ceil(b / 13), (i) => { const n = l0 + i; const q = zufall(n * 2.3 + saat); return q < 0.42 ? '' : `M${z(n * 13 + q * 6)} ${z(unten - 9 - q * 7)}q3 -1.400 6 0t${z(4 + q * 5)} -0.300` }).join('')} f={s.kante} b={0.6} o={0.4} rund />
        {children}
      </g>
    </g>
  )
}

/** Unterwasserfarbe mit weißem Wasserpass, Bewuchs und Algenfransen */
export function Wasserpass({ von, bis, h = 9, f = P.rot.schatten, saat = 1 }: { von: number; bis: number; h?: number; f?: string; saat?: number }) {
  const s = stufen(f)
  const n0 = Math.floor(von / 5)
  const n = Math.ceil((bis - von) / 5)
  return (
    <g>
      <Fl d={re(von, -h, bis - von, h + 3)} f={s.grund} />
      <Fl d={re(von, -h, bis - von, 1.2)} f={WEISS.grund} />
      <Fl d={re(von, -h * 0.5, bis - von, h)} f={s.schatten} />
      <Fl d={`M${z(von)} 3V-1.600` + reihe(n, (i) => { const q = zufall((n0 + i) * 1.9 + saat); return `L${z((n0 + i) * 5 + 2)} ${z(-1 - q * q * 2.4)}` }).join('') + `L${z(bis)} -1.600V3z`} f={mische(mische(P.gruen.schatten, N.dunkel, 0.55), P.rot.schatten, 0.2)} />
      <Fl d={reihe(n, (i) => { const q = zufall((n0 + i) * 4.3 + saat); return q > 0.72 ? re((n0 + i) * 5, -h * 0.55 - q * 1.4, 2.4, 1) : '' }).join('')} f={P.creme.schatten} o={0.55} />
    </g>
  )
}

/** Rostfahnen: [x, y, Breite, Länge], oben breit und dunkel, nach unten ausgefranst */
export const Rost = ({ l, o = 0.62 }: { l: [number, number, number, number][]; o?: number }) => {
  // Blasser Hof, darin zwei bis drei dünne, ungleich lange Läufer mit runden Enden
  const lauf = (x: number, y: number, b: number, h: number) => `M${z(x)} ${z(y)}h${z(b)}l${z(-b * 0.12)} ${z(h * 0.8)}q${z(-b * 0.36)} ${z(h * 0.28)} ${z(-b * 0.74)} 0z`
  return (
    <>
      <Fl d={l.map(([x, y, b, h]) => lauf(x, y, b, h * 0.62)).join('')} f={ROST} o={o * 0.42} />
      <Fl d={l.map(([x, y, b, h]) => { const q = zufall(x * 1.7 + y); return lauf(x + b * 0.1, y, b * 0.17, h * (0.5 + q * 0.35)) + lauf(x + b * 0.44, y, b * 0.22, h) + (q > 0.35 ? lauf(x + b * 0.78, y, b * 0.14, h * (0.8 - q * 0.4)) : '') }).join('')} f={mische(ROST, P.terra.schatten, 0.4)} o={o} />
      <Fl d={l.map(([x, y, b]) => re(x, y - 0.3, b, 0.9)).join('')} f={P.terra.schatten} o={o} />
    </>
  )
}

/** Reling: Stützen alle `schritt`, drei Drähte. `an` = Punkte des Decks von links nach rechts */
export function Reling({ an, h = 5, schritt = 6, f = WEISS.kante, b = 0.6 }: { an: [number, number][]; h?: number; schritt?: number; f?: string; b?: number }) {
  let d = ''
  for (let i = 0; i + 1 < an.length; i++) {
    const [[x0, y0], [x1, y1]] = [an[i], an[i + 1]]
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / schritt))
    for (let k = i ? 1 : 0; k <= n; k++) d += `M${z(x0 + ((x1 - x0) * k) / n)} ${z(y0 + ((y1 - y0) * k) / n)}v${-h}`
  }
  const draht = (q: number) => an.map(([x, y], i) => `${i ? 'L' : 'M'}${z(x)} ${z(y - h * q)}`).join('')
  return <><Li d={d} f={f} b={b} /><Li d={draht(0.4) + draht(0.7)} f={f} b={b * 0.55} /><Li d={draht(1)} f={f} b={b * 1.15} /></>
}

/** Eckige Fenster mit Rahmen, Glas, schräger Spiegelung; nachts leuchten einzelne von selbst */
export function Fenster({ l, s = WEISS, hell = 0.45, saat = 1 }: { l: [number, number, number, number][]; s?: Stufen; hell?: number; saat?: number }) {
  const an = l.filter((_, i) => zufall(saat + i * 2.9) < hell)
  return (
    <>
      <Fl d={l.map(([x, y, b, h]) => re(x - 0.7, y - 0.7, b + 1.4, h + 1.4)).join('')} f={s.schatten} />
      <Fl d={l.map(([x, y, b, h]) => re(x - 0.7, y + h, b + 1.4, 0.7)).join('')} f={s.kante} />
      <Fl d={l.map(([x, y, b, h]) => re(x, y, b, h)).join('')} f={GLAS} />
      <NurTag><Fl d={l.map(([x, y, b, h]) => `M${z(x + b * 0.3)} ${z(y + h)}l${z(b * 0.4)} ${z(-h)}h${z(b * 0.24)}l${z(-b * 0.4)} ${z(h)}z`).join('')} f={N.glas} o={0.7} /></NurTag>
      <NurNacht><Fl d={an.map(([x, y, b, h]) => re(x, y, b, h)).join('')} f={LAMPE} /><Fl d={an.map(([x, y, b, h]) => re(x, y, b, h * 0.3)).join('')} f={P.ocker.grund} o={0.6} /></NurNacht>
    </>
  )
}
/** Bullaugen: Messingring, Glas, Lichtsichel */
export function Bullaugen({ l, r = 2, s = WEISS, hell = 0.5, saat = 1 }: { l: [number, number][]; r?: number; s?: Stufen; hell?: number; saat?: number }) {
  const kreis = (x: number, y: number, q: number) => `M${z(x - q)} ${z(y)}a${z(q)} ${z(q)} 0 1 0 ${z(2 * q)} 0a${z(q)} ${z(q)} 0 1 0 ${z(-2 * q)} 0z`
  return (
    <>
      <Fl d={l.map(([x, y]) => kreis(x, y, r * 1.4)).join('')} f={s.tief} />
      <Fl d={l.map(([x, y]) => kreis(x, y, r)).join('')} f={GLAS} />
      <NurTag><Fl d={l.map(([x, y]) => `M${z(x - r * 0.2)} ${z(y - r * 0.7)}a${z(r * 0.8)} ${z(r * 0.8)} 0 0 1 ${z(r * 0.8)} ${z(r * 0.9)}z`).join('')} f={N.glas} /></NurTag>
      <NurNacht><Fl d={l.filter((_, i) => zufall(saat + i * 3.3) < hell).map(([x, y]) => kreis(x, y, r)).join('')} f={LAMPE} /></NurNacht>
    </>
  )
}
/** Rettungsinsel in der weißen Tonne auf einem Gestell */
export const Inseln = ({ l, g = 1 }: { l: [number, number][]; g?: number }) => (
  <>
    <Li d={l.map(([x, y]) => `M${z(x + 1.6 * g)} ${z(y)}v${z(-2 * g)}M${z(x + 7.4 * g)} ${z(y)}v${z(-2 * g)}`).join('')} f={EISEN.licht} b={0.7} />
    <Fl d={l.map(([x, y]) => `M${z(x + g)} ${z(y - 6 * g)}h${z(7 * g)}q${z(1.4 * g)} ${z(2.2 * g)} 0 ${z(4.4 * g)}h${z(-7 * g)}q${z(-1.4 * g)} ${z(-2.2 * g)} 0 ${z(-4.4 * g)}z`).join('')} f={WEISS.licht} />
    <Fl d={l.map(([x, y]) => `M${z(x + 0.6 * g)} ${z(y - 3.4 * g)}h${z(7.8 * g)}q0 ${z(1.2 * g)} ${z(-0.8 * g)} ${z(1.8 * g)}h${z(-7 * g)}q${z(-0.6 * g)} ${z(-0.8 * g)} 0 ${z(-1.8 * g)}z`).join('')} f={WEISS.tief} />
    <Fl d={l.map(([x, y]) => re(x + 3 * g, y - 6 * g, 0.6 * g, 4.4 * g) + re(x + 5.6 * g, y - 6 * g, 0.6 * g, 4.4 * g)).join('')} f={P.blau.grund} />
  </>
)
/** Rettungsboot in seinen Davits; x, y = Mitte unten */
export const Rettungsboot = ({ x, y, g = 1, f = P.terra.grund }: { x: number; y: number; g?: number; f?: string }) => {
  const s = stufen(f)
  return (
    <g transform={`translate(${x} ${y})${g === 1 ? '' : ` scale(${g})`}`}>
      <Li d="M-9 0v-10q0 -3 4 -3M9 0v-10q0 -3 -4 -3" f={WEISS.tief} b={1.3} /><Li d="M-6 -13v5M6 -13v5" f={EISEN.licht} b={0.5} />
      <Fl d="M-12 -6h24q-1 6 -5 6h-14q-4 0 -5 -6z" f={s.grund} /><Fl d="M-11.400 -3h22.600q-1.600 3 -4.200 3h-14q-3 0 -4.400 -3z" f={s.schatten} /><Fl d="M-9.500 -6q1 -4.400 5 -4.400h8q5 0 6.500 4.400z" f={s.licht} /><Fl d="M-9.500 -6q1 -4.400 5 -4.400h1.500q-2.500 1.400 -3 4.400z" f={s.grund} /><Fl d={re(-6, -8.6, 2.4, 1.5) + re(-1.6, -8.6, 2.4, 1.5) + re(2.8, -8.6, 2.4, 1.5)} f={GLAS} /><Fl d={re(-12, -6.300, 24, 0.900)} f={WEISS.kante} />
    </g>
  )
}
/** Lüfterkopf, der zum Bug zeigt */
export const Luefter = ({ x, y, h = 8, f = WEISS.grund }: { x: number; y: number; h?: number; f?: string }) => (
  <><Fl d={`M${x - 1.4} ${y}v${-h + 2}q0 -3 4.400 -3.400v4q-1.400 0 -1.400 2v${h - 4.6}z`} f={f} /><Fl d={`M${x - 1.4} ${y}v${-h + 2}q0 -2 1.400 -2.800v${h + 0.8}z`} f={stufen(f).schatten} /><Fl d={`M${x + 3} ${y - h - 1.6}q1.600 2 0 4.400q-1.200 -2 0 -4.400z`} f={P.rot.grund} /></>
)
/** Signalmast: Rahen, Radarbalken, Funkantennen, Flagge; nachts Topplicht */
export const Signalmast = ({ x, y, h = 24, flagge = P.ocker.licht }: { x: number; y: number; h?: number; flagge?: string }) => (
  <g>
    <Li d={`M${x - 3} ${y}L${x} ${y - h}L${x + 3} ${y}`} f={WEISS.tief} b={1.1} /><Li d={`M${x} ${y}V${y - h - 3}`} f={WEISS.licht} b={1.4} />
    <Li d={`M${x - 7} ${z(y - h * 0.68)}h14M${x - 4.6} ${z(y - h * 0.86)}h9.200M${x - 6} ${z(y - h * 0.68)}v-5M${x + 6} ${z(y - h * 0.68)}v-3.500`} f={WEISS.tief} b={0.8} />
    <Fl d={re(x + 1, y - h * 0.48, 9, 1.5) + re(x - 7, y - h * 0.34, 7, 1.3)} f={WEISS.licht} /><Fl d={re(x + 4.4, y - h * 0.48 + 1.5, 1.8, 1.8)} f={EISEN.licht} />
    <Fl d={`M${x - 6} ${z(y - h * 0.68 + 1)}h-6.500l1.600 1.700l-1.600 1.700h6.500z`} f={flagge} />
    <circle cx={x} cy={y - h - 3.6} r="1.200" fill={LAMPE} />
  </g>
)
/** Tiefgangsmarken: Zahlenleiter am Rumpf */
export const Marken = ({ x, y, n = 6, f = WEISS.grund }: { x: number; y: number; n?: number; f?: string }) => <Fl d={reihe(n, (i) => re(x, y + i * 3.4, i % 2 ? 1.4 : 2.6, 1.3) + (i % 2 ? '' : re(x + 3.2, y + i * 3.4, 1, 1.3))).join('')} f={f} />
/** Anker in der Klüse, Rostfahne darunter */
export const Anker = ({ x, y, g = 1, s }: { x: number; y: number; g?: number; s: Stufen }) => (
  <g transform={`translate(${x} ${y}) scale(${g})`}>
    <Rost l={[[-3.4, 5, 7, 15], [2, 4, 3, 9]]} /><Fl d="M-4 -4h8.400l1 6h-10.400z" f={s.dunkel} /><Fl d="M-4 -4h8.400l0.300 1.400h-9z" f={s.kante} />
    <Li d="M0.400 -3v11M-5 3.500q1 6 5.400 6t5.400 -6" f={EISEN.dunkel} b={2} rund /><Li d="M0.900 -2v9" f={EISEN.kante} b={0.5} /><Fl d="M-6.400 4.800l0.600 -4.400l3 3zM7.200 4.800l-0.600 -4.400l-3 3z" f={EISEN.dunkel} />
  </g>
)
/** Dickes Festmachertau vom Poller an Land (px, py) zur Klüse (bx, by), hängt durch; `teller` = Rattenteller */
export const Trosse = ({ px, py, bx, by, b = 2, haengt = 9, teller }: { px: number; py: number; bx: number; by: number; b?: number; haengt?: number; teller?: boolean }) => {
  const [mx, my] = [(px + bx) / 2, (py + by) / 2 + haengt]
  const [tx, ty] = [px * 0.09 + mx * 0.42 + bx * 0.49, py * 0.09 + my * 0.42 + by * 0.49]
  const d = `M${z(px)} ${z(py)}Q${z(mx)} ${z(my)} ${z(bx)} ${z(by)}`
  return <><Li d={d} f={BAMBUS.tief} b={b + 0.9} rund /><Li d={d} f={BAMBUS.licht} b={b * 0.7} rund />{teller && <ellipse cx={z(tx)} cy={z(ty)} rx="1.500" ry="4.200" fill={P.ocker.grund} transform={`rotate(20 ${z(tx)} ${z(ty)})`} />}</>
}
/** Großer Doppelpoller am Kai */
export const Doppelpoller = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${z(x)} ${y})`}><Fl d="M-12 0.600h23l-3 2.200h-23z" f="#2c3a3a" o={0.3} /><Fl d={re(-10, -2, 20, 2.6)} f={EISEN.dunkel} />{[-5.500, 5.500].map((d) => <g key={d}><Fl d={re(d - 3, -9, 6, 8)} f={EISEN.grund} /><Fl d={re(d - 3, -9, 2, 8)} f={EISEN.dunkel} /><Fl d={`M${d - 4.4} -8.600h8.800q0.600 -3 -2 -3.400h-4.800q-2.600 0.400 -2 3.400z`} f={P.ocker.grund} /><Fl d={`M${d - 0.5} -12h2.900q2.600 0.400 2 3.400h-2.400z`} f={P.ocker.licht} /></g>)}</g>
)
/** Nachts: warme Spiegelung der Lampen auf dem Wasser, nach unten zerfallend. l = [x, Breite, Länge] */
export const Lichtspiegel = ({ l, f = ton(LAMPE, 0.06, 1.2) }: { l: [number, number, number][]; f?: string }) => (
  <NurNacht><Fl d={l.map(([x, b, h]) => reihe(Math.round(h / 3), (i) => { const w = b * (1 - (i * 3) / h) * (0.55 + zufall(x + i * 2.1) * 0.6); return re(x - w / 2 + (zufall(x * 1.3 + i) - 0.5) * 3, 3 + i * 3, w, 1.1) }).join('')).join('')} f={f} o={0.7} /></NurNacht>
)
/** Farbige Spiegelung des Rumpfes: gebrochene waagrechte Streifen, unten schmaler */
export const Rumpfspiegel = ({ von, bis, f, tiefe = 14 }: { von: number; bis: number; f: string; tiefe?: number }) => {
  const n = Math.round(tiefe / 3.2)
  const s0 = Math.floor(von / 34)
  return (
    <Fl d={reihe(n, (r) => { const y = 2 + r * 3.2; return reihe(Math.ceil((bis - von) / 34) + 1, (i) => { const q = zufall((s0 + i) * 2.3 + r * 7); const x = (s0 + i) * 34 + q * 12; const w = 34 * (1.06 - (r / n) * 0.75) * (0.7 + q * 0.5); return x + w < von || x > bis ? '' : `M${z(Math.max(von, x))} ${z(y)}h${z(Math.min(w, bis - Math.max(von, x)))}l-3 ${z(2.7 - r * 0.25)}h${z(-Math.max(1, Math.min(w, bis - Math.max(von, x)) - 7))}z` }).join('') }).join('')} f={mische(f, MEER.tief, 0.5)} o={0.62} />
  )
}
/** Schaumsaum an einem Rumpf, der sich nicht bewegt */
export const Saumlinie = ({ von, bis, saat = 1 }: { von: number; bis: number; saat?: number }) => {
  const n0 = Math.floor(von / 17)
  return <Fl d={reihe(Math.ceil((bis - von) / 17) + 1, (i) => { const q = zufall((n0 + i) * 3.1 + saat); const x = (n0 + i) * 17 + q * 5; const w = 7 + q * 13; return x < von || x + w > bis || q < 0.14 ? '' : `M${z(x)} 1.600q${z(w * 0.3)} ${z(-1 - q * 1.6)} ${z(w * 0.6)} -0.500q${z(w * 0.2)} -0.700 ${z(w * 0.4)} 0.700q${z(-w * 0.5)} 1.300 ${z(-w)} -0.200z` }).join('')} f={N.weiss} o={0.92} />
}
export { INNEN_W }
