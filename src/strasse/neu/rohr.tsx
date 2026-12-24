// Zuckerrohr und reifer Reis aus der Nähe: Reihen aus gegliederten Halmen mit überhängenden Blättern und Blütenrispen.
// Wird für die Felder hinter den Häusern, die Wahrzeichen und das breite Feld im Vordergrund benutzt.
import { mische, N, P } from '../farben'
import { BAMBUS, EISEN, fleck, Fl, HOLZ, Li, re, reihe, stufen, z, zufall, type Stufen } from '../bauten/teile'
import { Carabao, REIS } from './dorfleben'
import { graeser, GRAS, LAUB, Mensch } from './natur'
import { NurTag } from './spaet'
import { ERDE } from './strasse'
import { vorn } from './raster'
import { Entenschar, Garbenschlitten } from './feldszenen'

export const ROHR = stufen(mische(P.gruen.licht, P.ocker.licht, 0.3))
const HALM = stufen(mische(P.ocker.licht, P.gruen.licht, 0.42))
const RISPE = stufen(mische(P.creme.grund, P.rot.licht, 0.16))
const DUNKEL = mische(ROHR.tief, LAUB.tief, 0.5)

/** Überhängendes Blatt: w = Richtung ab der Senkrechten (positiv nach rechts), l = Länge, b = halbe Breite */
export function sichel(x: number, y: number, w: number, l: number, b: number, haengt: number) {
  const a = (w * Math.PI) / 180
  const [cx, cy] = [x + Math.sin(a) * l * 0.55, y - Math.cos(a) * l * 0.72]
  const [ex, ey] = [x + Math.sin(a) * l * 1.02, y - Math.cos(a) * l + haengt * l]
  return `M${z(x)} ${z(y)}Q${z(cx - b * 0.5)} ${z(cy - b)} ${z(ex)} ${z(ey)}Q${z(cx + b * 0.3)} ${z(cy + b)} ${z(x)} ${z(y)}z`
}
export interface Pflanze { x: number; y: number; h: number; i: number }
/** Pflanzen zwischen x0 und x1 in festem Raster, damit Abschnitte nahtlos passen; h darf vom Ort abhängen (0 = keine) */
export function pflanzen(x0: number, x1: number, schritt: number, saat: number, y: (x: number) => number, h: (x: number) => number): Pflanze[] {
  const l: Pflanze[] = []
  for (let i = Math.floor(x0 / schritt); i * schritt < x1; i++) {
    const x = i * schritt + zufall(i * 3.1 + saat) * schritt * 0.8
    const hh = h(x) * (0.8 + zufall(i * 7.3 + saat) * 0.3)
    if (hh > 5) l.push({ x, y: y(x), h: hh, i: i + saat * 31 })
  }
  return l
}
const blaetter = (p: Pflanze[], g: number, seite: number, ab = 0.42) => p.map((q) => reihe(3, (k) => {
  const r = zufall(q.i * 1.7 + k * 5.1 + seite)
  const v = (k + seite) % 2 ? 1 : -1
  return sichel(q.x, q.y - q.h * (ab + k * 0.2), v * (22 + r * 34 - k * 5), g * (0.8 + r * 0.45), g * 0.075, 0.24 + r * 0.42)
}).join('')).join('')
const spitze = (p: Pflanze[], g: number) => p.map((q) => reihe(4, (k) => { const r = zufall(q.i * 2.3 + k); return sichel(q.x, q.y - q.h * 0.86, (k - 1.5) * 21 + (r - 0.5) * 18, g * (0.62 + r * 0.4), g * 0.07, 0.06 + r * 0.3) }).join('')).join('')

/** Eine Reihe Rohr. ton 0 = hinten dunkel, 2 = vorn hell */
export function Rohrreihe({ p, stufe, g = 15, rispen }: { p: Pflanze[]; stufe: 0 | 1 | 2; g?: number; rispen?: number }) {
  const [h1, h2, b1, b2]: string[] = [[HALM.tief, HALM.schatten, DUNKEL, ROHR.tief], [HALM.schatten, HALM.grund, ROHR.tief, ROHR.schatten], [HALM.grund, HALM.kante, ROHR.schatten, ROHR.grund]][stufe]
  const mit = p.filter((q) => rispen && zufall(q.i * 4.1) < rispen)
  return (
    <g>
      {mit.length > 0 && (
        <>
          <Li d={mit.map((q) => `M${z(q.x)} ${z(q.y - q.h * 0.8)}q${z((zufall(q.i) - 0.5) * 3)} ${z(-q.h * 0.2)} ${z((zufall(q.i) - 0.3) * 5)} ${z(-q.h * 0.2 - g * 1.1)}`).join('')} f={HALM.schatten} b={0.8} />
          <Fl d={mit.map((q) => { const [x, y] = [q.x + (zufall(q.i) - 0.3) * 5, q.y - q.h - g * 1.1]; return reihe(7, (k) => sichel(x - (k % 2) * 0.3, y + g * 0.16 * k + 2, (k % 2 ? -1 : 1) * (16 + k * 4) + 10, g * (0.34 + k * 0.03), g * 0.05, 0.12)).join('') + sichel(x, y + 3, 12, g * 0.5, g * 0.06, 0.1) }).join('')} f={RISPE.grund} />
          <Fl d={mit.map((q) => { const [x, y] = [q.x + (zufall(q.i) - 0.3) * 5, q.y - q.h - g * 1.1]; return reihe(4, (k) => sichel(x + 0.4, y + g * 0.26 * k + 2, 22 + k * 5, g * 0.32, g * 0.04, 0.1)).join('') }).join('')} f={RISPE.kante} />
        </>
      )}
      <Fl d={blaetter(p, g, 0)} f={b1} />
      <Fl d={p.map((q) => re(q.x - g * 0.065, q.y - q.h * 0.92, g * 0.13, q.h * 0.92)).join('')} f={h1} />
      <Fl d={p.map((q) => re(q.x + g * 0.01, q.y - q.h * 0.92, g * 0.05, q.h * 0.92)).join('')} f={h2} />
      <Fl d={p.map((q) => reihe(Math.floor((q.h * 0.8) / (g * 0.42)), (k) => re(q.x - g * 0.075, q.y - (k + 0.6) * g * 0.42, g * 0.15, 0.7)).join('')).join('')} f={DUNKEL} />
      <Fl d={blaetter(p, g, 3, 0.36)} f={b2} />
      <Fl d={spitze(p, g)} f={b2} />
      {stufe > 0 && <Fl d={blaetter(p.filter((q) => q.i % 2 === 0), g * 0.86, 7, 0.5) + spitze(p.filter((q) => q.i % 3 === 0), g * 0.8)} f={stufe === 2 ? ROHR.kante : ROHR.licht} />}
    </g>
  )
}
/** Dunkles Inneres des Feldes mit gezackter Oberkante und auslaufenden Seiten */
const inneres = (x0: number, x1: number, y: (x: number) => number, h: (x: number) => number, saat: number, s = 4) => {
  const n = Math.max(2, Math.round((x1 - x0) / s))
  const p = reihe(n + 1, (i) => { const x = x0 + ((x1 - x0) * i) / n; return `${z(x)} ${z(y(x) - h(x) * (0.66 + zufall(i * 1.9 + saat) * 0.2))}` })
  return `M${z(x0)} ${z(y(x0))}L${p.join('L')}L${z(x1)} ${z(y(x1))}` + reihe(8, (i) => { const x = x1 - ((x1 - x0) * i) / 7; return `L${z(x)} ${z(y(x))}` }).join('') + 'z'
}
/** Bündel geschnittener Stangen, quer liegend; Schnittflächen rechts */
export const Rohrbund = ({ x, y, b = 30, saat = 1 }: { x: number; y: number; b?: number; saat?: number }) => (
  <g transform={`translate(${z(x)} ${z(y)})`}>
    <Fl d={`M${-b / 2} 0q-2 -4 0 -8q${b / 2} -2 ${b} 0q2 4 0 8z`} f={HALM.tief} />
    <Fl d={reihe(4, (i) => re(-b / 2 - zufall(saat + i) * 3, -7.6 + i * 2, b + zufall(saat + i * 3) * 4, 1.5)).join('')} f={HALM.grund} />
    <Fl d={reihe(4, (i) => re(-b / 2, -7.6 + i * 2, b, 0.5)).join('')} f={HALM.kante} />
    <Fl d={reihe(4, (i) => reihe(3, (k) => re(-b / 2 + 4 + k * b * 0.3 + i * 1.5, -7.6 + i * 2, 0.7, 1.5)).join('')).join('')} f={HALM.tief} />
    <Fl d={reihe(6, (i) => sichel(-b / 2 + 1, -6 + i, -70 - i * 9, 8, 0.9, 0.3)).join('')} f={ROHR.grund} />
    <Fl d={re(-b * 0.22, -8.6, 1.6, 9) + re(b * 0.24, -8.6, 1.6, 9)} f={P.terra.schatten} />
  </g>
)
/** Stehendes Feld der Breite b, Fußlinie y = 0, Höhe h (Nachbarn in der Häuserzeile, Wahrzeichen) */
export function Zuckerrohr({ b, saat = 1, h = 50, ernte }: { b: number; saat?: number; h?: number; ernte?: boolean }) {
  const rand = (x: number) => Math.min(1, Math.max(0.42, 0.42 + (b / 2 - Math.abs(x)) / 26))
  const l = (schritt: number, k: number, y: number, hh: number) => pflanzen(-b / 2 + 2, b / 2 - 4, schritt, saat + k, () => y, (x) => h * hh * rand(x))
  const g = Math.max(11, Math.min(17, h * 0.27))
  return (
    <g>
      <Fl d={`M${-b / 2 - 3} 2q${b * 0.3} -2.6 ${b * 0.5} -1t${b * 0.5 + 6} 1q${-b * 0.5} 3 ${-b - 6} 0z`} f={ERDE.schatten} />
      <Fl d={inneres(-b / 2, b / 2, () => 0, (x) => h * rand(x), saat)} f={DUNKEL} />
      <Rohrreihe p={l(6.4, 1, -6, 0.98)} stufe={0} g={g} rispen={0.55} />
      <Rohrreihe p={l(7, 4, -3, 0.88)} stufe={1} g={g} rispen={0.12} />
      <Rohrreihe p={l(8.2, 7, 0, 0.72)} stufe={2} g={g} />
      <Fl d={graeser(-b / 2 - 3, b / 2 + 3, 1.6, 7, saat, 0.7)} f={GRAS.schatten} /><Fl d={graeser(-b / 2, b / 2, 2, 5.4, saat + 3, 0.4)} f={GRAS.licht} />
      {ernte && (
        <g transform={`translate(${z(b * 0.16)} 2)`}>
          <Fl d="M-26 1h52l-6 2.600h-44z" f="#2c3a3a" o={0.25} />
          <Rohrbund x={-12} y={0} b={24} saat={saat} /><Rohrbund x={13} y={0.6} b={24} saat={saat + 2} /><Rohrbund x={0} y={-7.6} b={24} saat={saat + 4} />
          <NurTag><Mensch x={-34} hemd={P.blau.licht} hose={P.holz.schatten} haar="hut" saat={saat} pose="geht" /><Li d="M-29 -13l5 -8" f={N.weiss} b={1.3} /></NurTag>
        </g>
      )}
    </g>
  )
}

/** Hochbeiniger Karren mit Zuckerrohr, davor ein Carabao; fährt nach links */
const Rohrkarren = ({ saat }: { saat: number }) => (
  <NurTag><g>
    <Fl d="M-34 1q40 -3 78 0q-38 4 -78 0z" f="#2c3a3a" o={0.28} />
    <g transform="translate(-34 0)"><Carabao spiegel /></g>
    <Li d="M-26 -19L18 -13" f={HOLZ.schatten} b={2} /><Li d="M-26 -20L18 -14" f={HOLZ.licht} b={0.8} />
    <Fl d={re(-4, -15, 46, 3.4)} f={HOLZ.grund} /><Fl d={re(-4, -15, 46, 1)} f={HOLZ.kante} /><Li d="M-2 -14v-21M40 -14v-21M12 -14v-18M27 -14v-18" f={HOLZ.schatten} b={1.8} />
    <Rohrbund x={19} y={-15} b={44} saat={saat} /><Rohrbund x={18} y={-22} b={42} saat={saat + 1} /><Rohrbund x={20} y={-29} b={36} saat={saat + 2} />
    <circle cx="20" cy="-8.500" r="9.500" fill={HOLZ.tief} /><circle cx="20" cy="-8.500" r="7.600" fill={HOLZ.grund} /><circle cx="20" cy="-8.500" r="6.200" fill={ERDE.schatten} /><Li d="M20 -15v13M13.500 -8.500h13M15.400 -13l9.200 9M24.600 -13l-9.200 9" f={HOLZ.licht} b={1.5} /><circle cx="20" cy="-8.500" r="2.200" fill={HOLZ.kante} />
    <Mensch x={-58} y={3} hemd={P.rot.licht} hose={P.blau.schatten} haar="hut" pose="geht" spiegel saat={saat} /><Li d="M-62 -12q6 4 11 -1" f={BAMBUS.schatten} b={0.7} />
  </g></NurTag>
)
/** Erntearbeiter mit Haumesser */
const Schnitter = ({ x, y, hemd, saat, v = 1 }: { x: number; y: number; hemd: string; saat: number; v?: number }) => (
  <NurTag><g transform={`translate(${x} ${y}) scale(${v} 1)`}><Mensch hemd={hemd} hose={P.holz.schatten} haar="hut" pose="winkt" saat={saat} /><Li d="M5 -22l1.500 -3" f={HOLZ.dunkel} b={1.6} /><Fl d="M5.600 -24.600l5.600 -7.400l1.600 1.800l-5 6.800z" f={N.weiss} /><Fl d="M5.600 -24.600l5.600 -7.400l0.500 0.600l-5.200 7.400z" f={EISEN.licht} /></g></NurTag>
)

interface FeldProps { /** eigene Szene des Ortes: 1 Garbenschlitten, 2 Entenschar, sonst Vogelscheuche */ szene?: number; hx: number; saat: number; a: number; e: number; x0: number; x1: number; u: number; da: (x: number) => number }
/** Rohrfeld im Vordergrund: hohe Reihen, in der Mitte eine frisch geerntete Lichtung mit Karren und Leuten, davor ein Graben */
export function Rohrfeld({ hx, saat, a, e, x0, x1, u, da }: FeldProps) {
  const [l, r] = [hx - 96 - (saat % 3) * 14, hx + 118 - (saat % 2) * 20]
  // Fahrwege durch das Feld, im gleichen Abstand vom Halt
  const wege = [l - 236, r + 226].filter((x) => x > a + 120 && x < e - 120)
  const zurSeite = (x: number, m: number, w: number) => Math.min(1, Math.max(0, (Math.abs(x - m) - w) / 26))
  const mitte = (l + r) / 2
  // Wege und Lichtung werden zum Betrachter hin breiter
  const frei = (x: number, y: number) => Math.min(zurSeite(x, mitte, (r - l) / 2 + (y - 14) * 0.16), ...wege.map((w) => zurSeite(x, w, 12 + ((y - 5) / (u - 5)) * 17)))
  const hoehe = (h: number, y = 30) => (x: number) => { const f = frei(x, y); return da(x) < 0.25 || f <= 0 ? 0 : h * Math.min(1, da(x) * 1.15) * (0.5 + 0.5 * f) }
  const boden = (d: number) => (x: number) => u - (u - 4 - d - Math.sin(x * 0.021 + saat) * 1.6) * Math.min(1, da(x) * 1.3)
  const streifen = (o: (x: number) => number, d: number) => { const n = Math.ceil((x1 - x0) / 9); return `M${z(x0)} ${u}` + reihe(n + 1, (i) => { const x = x0 + ((x1 - x0) * i) / n; return `L${z(x)} ${z(o(x) + d)}` }).join('') + `L${z(x1)} ${u}z` }
  const nah = (x: number, w = 90) => x > x0 - w && x < x1 + w
  const stoppeln = (y: number, s: number) => { const p: Pflanze[] = []; for (let i = Math.floor(Math.max(x0, l - 6) / s); i * s < Math.min(x1, r + 6); i++) p.push({ x: i * s + zufall(i + y) * 3, y: y + zufall(i * 3) * 2, h: 4, i }); return p }
  const F = stufen(mische(ERDE.grund, P.terra.schatten, 0.2))
  // Reihen bis unter den Bildrand: Fuß, Abstand, Tonstufe, Saat, Anteil Rispen, Höhe, Blattlänge. Die vordersten laufen unten hinaus.
  const reihen: [number, number, 0 | 1 | 2, number, number, number, number][] = [[14, 7, 0, 31, 0.5, 34, 16], [24, 8, 1, 32, 0.16, 37, 17.6], [36, 9.4, 2, 33, 0.05, 40, 19.2]]
  for (let [y, k] = [50, 3]; y - 34 < u; k++, y += 13 + k * 1.6) reihen.push([y, 10 + (k - 2) * 1.7, k % 2 ? 1 : 2, 31 + k, 0, 40 + (k - 2) * 5, 19.6 + (k - 2) * 2.2])
  return (
    <g>
      <Fl d={streifen(boden(-1.6), 0)} f={GRAS.schatten} />
      <Fl d={streifen(boden(0), 0)} f={F.schatten} /><Fl d={streifen(boden(2.6), 0)} f={F.grund} />
      {/* Lichtung: Furchen, Spuren, abgefallenes Laub, Stoppeln */}
      {nah(mitte, (r - l) / 2) && (
        <>
          <Fl d={reihe(Math.ceil((u - 10) / 6), (i) => { const y = 10 + i * 4.6 + i * i * 0.2; const b = (r - l) * (0.72 + zufall(saat + i) * 0.2); return `M${z(mitte - b / 2 + (i % 2) * 14)} ${z(y)}q${z(b * 0.25)} -2 ${z(b * 0.5)} -0.400t${z(b * 0.5)} 0.400q${z(-b * 0.3)} 1.800 ${z(-b * 0.5)} 1.200t${z(-b * 0.5)} -1.200z` }).join('')} f={F.licht} />
          <Fl d={reihe(34, (i) => fleck(l + 8 + zufall(saat + i) * (r - l - 16), 10 + zufall(i * 3 + saat) * (u - 14), 9 + zufall(i) * 9, 1.8, i, 8)).join('')} f={HALM.schatten} />
          <Fl d={reihe(64, (i) => sichel(l + 6 + zufall(saat + i * 1.3) * (r - l - 12), 9 + zufall(i * 5 + saat) * (u - 12), 60 + zufall(i) * 70, 8, 0.7, 0.05)).join('')} f={HALM.licht} />
          {vorn(9, u).map((y, k) => { const p = stoppeln(y, 9 + k); return <g key={y}><Fl d={p.map((q) => re(q.x, q.y - 4, 1.3, 4) + re(q.x + 2, q.y - 3, 1.2, 3)).join('')} f={HALM.schatten} /><Fl d={p.map((q) => re(q.x, q.y - 4.200, 1.3, 0.8) + re(q.x + 2, q.y - 3.200, 1.2, 0.8)).join('')} f={HALM.kante} /></g> })}
          {(saat % 7) % 3 === 1 ? (
            <><g transform={`translate(${z(mitte + 34)} 33)`}><Rohrkarren saat={saat} /></g><Schnitter x={l + 20} y={24} hemd={P.ocker.licht} saat={saat} v={-1} /></>
          ) : (saat % 7) % 3 === 2 ? (
            <><Rohrbund x={mitte - 30} y={30} saat={2} /><Rohrbund x={mitte + 4} y={31} saat={4} /><Rohrbund x={mitte - 13} y={23} saat={6} /><Schnitter x={l + 16} y={22} hemd={P.petrol.licht} saat={saat} v={-1} /><NurTag><g transform={`translate(${z(mitte + 58)} 30)`}><Carabao grast /></g><Mensch x={mitte + 12} y={40} hemd={P.rot.licht} hose={P.blau.schatten} haar="hut" last="korb" pose="geht" saat={saat} /></NurTag></>
          ) : (
            <><g transform={`translate(${z(mitte - 16)} 34)`}><Rohrkarren saat={saat} /></g><Rohrbund x={mitte + 62} y={27} saat={3} /><Rohrbund x={mitte + 66} y={20} b={26} saat={5} /><Schnitter x={r - 12} y={20} hemd={P.blau.licht} saat={saat} /></>
          )}
        </>
      )}
      {/* Wege: führen zum Betrachter hin breiter werdend durch das Feld */}
      {wege.filter((w) => nah(w, 60)).map((w) => (
        <g key={w}>
          <Fl d={`M${z(w - 10)} 5h20l16 ${u - 5}h-52z`} f={F.licht} /><Fl d={`M${z(w - 6)} 5h3l-6 ${u - 5}h-8zM${z(w + 3)} 5h3l11 ${u - 5}h-8z`} f={F.grund} />
          <Fl d={graeser(w - 3, w + 3, 14, 4, saat, 1) + graeser(w - 4, w + 5, 26, 5, saat + 2, 1) + graeser(w - 5, w + 6, 42, 6, saat + 4, 1) + graeser(w - 6, w + 7, 56, 7, saat + 6, 1) + graeser(w - 7, w + 8, 71, 8, saat + 8, 1)} f={GRAS.grund} />
        </g>
      ))}
      <Fl d={inneres(x0, x1, () => u, (x) => { const h = hoehe(38)(x); return h > 22 ? h + (u - 14) * Math.min(1, (h - 22) / 10) : 0 }, saat, 3.4)} f={DUNKEL} />
      {reihen.map(([y, s, k, q, ri, h, g]) => {
        const p = pflanzen(x0 - 14, x1 + 14, s, saat + q, (x) => boden(y)(x) + 4, hoehe(h, y))
        // Fuß jeder Reihe: aufgehäufelte Erde, Wurzelansätze, trockenes Laub
        return (
          <g key={y}>
            <Fl d={p.map((c) => fleck(c.x, c.y + 0.6, s * 1.9, 3.4, c.i, 8)).join('')} f={F.schatten} />
            <Fl d={p.map((c) => `M${z(c.x - g * 0.16)} ${z(c.y + 1)}q${z(g * 0.1)} ${z(-g * 0.22)} ${z(g * 0.16)} ${z(-g * 0.3)}q${z(g * 0.08)} ${z(g * 0.1)} ${z(g * 0.18)} ${z(g * 0.3)}z`).join('')} f={F.licht} />
            <Rohrreihe p={p} stufe={k} g={g} rispen={ri} />
            <Fl d={p.filter((c) => c.i % 2 === 0).map((c) => { const v = zufall(c.i * 2.9) > 0.5 ? 1 : -1; return sichel(c.x, c.y - c.h * 0.34, v * (104 + zufall(c.i) * 34), g * (0.6 + zufall(c.i * 3) * 0.3), g * 0.05, 0.16) }).join('')} f={k === 0 ? HALM.schatten : HALM.grund} />
          </g>
        )
      })}
      {/* Gras am oberen Rand des Feldes */}
      <Fl d={reihe(Math.ceil((x1 - x0) / 7), (i) => { const x = x0 + i * 7; return da(x) > 0.2 ? graeser(x, x + 7, boden(1.6)(x), 6, i + saat, 0.7) : '' }).join('')} f={GRAS.schatten} />
    </g>
  )
}

const REIF = [stufen(mische(REIS.schatten, P.gruen.grund, 0.3)), REIS, stufen(mische(REIS.licht, P.ocker.licht, 0.4))]
/** Büschel mit hängenden Ähren */
const Aehren = ({ p, s, g }: { p: Pflanze[]; s: Stufen; g: number }) => (
  <g>
    <Fl d={p.map((q) => reihe(4, (k) => sichel(q.x, q.y, (k - 1.5) * 15 + zufall(q.i + k) * 10 - 5, g * (0.8 + zufall(q.i * k) * 0.3), g * 0.055, 0.08)).join('')).join('')} f={s.schatten} />
    <Fl d={p.map((q) => reihe(3, (k) => { const v = (q.i + k) % 2 ? 1 : -1; const [x, y] = [q.x + v * (1 + k * 1.6), q.y - g * (0.92 - k * 0.12)]; return `M${z(x)} ${z(y)}q${z(v * g * 0.2)} ${z(-g * 0.12)} ${z(v * g * 0.34)} ${z(g * 0.22)}q${z(v * 0.6)} ${z(g * 0.12)} ${z(-v * 0.4)} ${z(g * 0.16)}q${z(-v * 1.8)} ${z(-g * 0.06)} ${z(-v * g * 0.34 + v * 0.4)} ${z(-g * 0.38)}z` }).join('')).join('')} f={s.grund} />
    <Fl d={p.map((q) => { const v = q.i % 2 ? 1 : -1; const [x, y] = [q.x + v, q.y - g * 0.92]; return `M${z(x)} ${z(y)}q${z(v * g * 0.2)} ${z(-g * 0.12)} ${z(v * g * 0.34)} ${z(g * 0.22)}l${z(-v * 0.9)} 0.300q${z(-v * g * 0.12)} ${z(-g * 0.2)} ${z(-v * g * 0.3)} ${z(-g * 0.22)}z` }).join('')} f={s.kante} />
  </g>
)
const Vogelscheuche = ({ x, y, f }: { x: number; y: number; f: string }) => {
  const s = stufen(f)
  return (
    <g transform={`translate(${x} ${y})`}>
      <Li d="M0 4v-36M-13 -24.500h26" f={HOLZ.schatten} b={1.8} />
      <Fl d="M-12 -27q12 -2 24 0l0.600 5l-6 -0.400l1 13l-3 -1.600l-2.400 2l-2.400 -2l-2.600 2l-2 -2l-3 1.400l0.600 -12.800l-5.800 0.800z" f={s.grund} /><Fl d="M-12 -27q4 -0.700 8 -0.900l-1 18l-2.800 1.300l0.600 -12.800l-5.800 0.800z" f={s.schatten} />
      <circle cx="0" cy="-31" r="4" fill={REIS.licht} /><Fl d="M-8.600 -32.600q8.600 -2.600 17.200 0l-4.600 -1.600q-0.600 -4.200 -4 -4.200t-4 4.200z" f={BAMBUS.grund} /><Fl d="M-15.600 -24l3 -1.600v3.600zM15.600 -24l-3 -1.600v3.600z" f={REIS.kante} />
      <Li d="M-1.600 -31h0.800M1 -31h0.800M-1 -29.200q1 0.600 2 0" f={HOLZ.dunkel} b={0.7} rund />
    </g>
  )
}
/** Reifer Reis im Vordergrund: Büschel mit Ähren in Reihen, dazwischen Dämme, Vogelscheuche und Leute bei der Ernte */
export function Reiffeld({ hx, saat, a, e, x0, x1, u, da, szene }: FeldProps) {
  const boden = (d: number) => (x: number) => u - (u - 9 - d - Math.sin(x * 0.021 + saat) * 2) * Math.min(1, da(x) * 1.15)
  const flaeche = (d: number) => { const n = Math.ceil((x1 - x0) / 7); return `M${z(x0)} ${u}` + reihe(n + 1, (i) => { const x = x0 + ((x1 - x0) * i) / n; return `L${z(x)} ${z(boden(d)(x))}` }).join('') + `L${z(x1)} ${u}z` }
  // abgeerntetes Stück rechts vom Halt
  const w = szene ? 32 : 0
  const [l, r] = [hx + 10 - w - (saat % 2) * 130, hx + 128 + w - (saat % 2) * 130]
  const damm = (n: number) => hx - 330 + n * 226 + (saat % 5) * 8
  const amDamm = (x: number, y: number) => [0, 1, 2, 3].some((n) => Math.abs(x - (damm(n) - (y - 10) * 0.5)) < 7)
  const leer = (x: number, y = 14) => x > l - (y - 14) * 0.12 && x < r + (y - 14) * 0.12
  const hoch = (y: number, h: number) => (x: number) => (da(x) < 0.3 || leer(x, y) || amDamm(x, y) ? 0 : h)
  const nah = (x: number, w = 80) => x > x0 - w && x < x1 + w
  // Fuß, Abstand, Farbe, Höhe; bis unter den Bildrand, nach vorn größer
  const reihen = [[12, 5.4, 0, 13], [20, 6, 1, 14], [29, 6.6, 0, 15.5], [39, 7.4, 2, 17], [51, 8.4, 1, 19]]
  for (let k = 5; reihen[k - 1][0] - 18 < u; k++) reihen.push([reihen[k - 1][0] + 8 + k, 8.4 + (k - 4) * 1.1, [0, 2, 1][k % 3], 19 + (k - 4) * 2.4])
  return (
    <g>
      <Fl d={flaeche(-3)} f={GRAS.schatten} /><Fl d={flaeche(-1)} f={GRAS.grund} />
      <Fl d={flaeche(1.6)} f={mische(REIS.tief, P.gruen.schatten, 0.35)} />
      {nah((l + r) / 2) && (
        <g>
          <Fl d={`M${z(l - 6)} 12q60 -3 ${z(r - l + 12)} 0l14 ${u - 12}h${z(l - r - 40)}z`} f={mische(REIS.schatten, ERDE.licht, 0.4)} />
{/* Stoppeln in versetzten Reihen, nach vorn größer; dazwischen loses Stroh, dunklere Erde und Grasnester */}
          <Fl d={reihe(18, (i) => fleck(l + zufall(saat + i * 2.1) * (r - l), 15 + zufall(i * 3.7 + saat) * (u - 16), 20 + zufall(i) * 16, 2.8, i, 9)).join('')} f={mische(REIS.schatten, ERDE.grund, 0.6)} />
          <Fl d={reihe(60, (i) => sichel(l - 4 + zufall(saat + i * 1.7) * (r - l + 8), 15 + zufall(i * 4.3 + saat) * (u - 16), 55 + zufall(i) * 75, 8, 0.6, 0.06)).join('')} f={REIS.licht} />
          {reihe(Math.ceil((u - 10) / 7), (k) => 15 + k * 6 + k * k * 0.24).filter((y) => y < u + 6).map((y, k) => { const [g, b] = [0.85 + (y - 14) / 70, r - l + (y - 14) * 0.24]; const s = 6.4 * g; const n = Math.floor(b / s); const x = (i: number) => l - (y - 14) * 0.12 + (i + 0.5 + (k % 2) * 0.5) * s; return <g key={k}><Fl d={reihe(n, (i) => fleck(x(i), y + 0.8, 5.4 * g, 1.3 * g, i, 6)).join('')} f={REIS.tief} o={0.6} /><Fl d={reihe(n, (i) => [-20, -7, 8, 21].map((w, q) => sichel(x(i) + (q - 1.5) * 0.9 * g, y + 1, w, (4 + zufall(i * 3 + q + k) * 2.4) * g, 0.8 * g, 0)).join('')).join('')} f={REIS.schatten} /><Fl d={reihe(n, (i) => [-13, 2, 15].map((w, q) => sichel(x(i) + (q - 0.7) * 1.1 * g, y + 1.2, w, (3.6 + zufall(i * 5 + q + k) * 2) * g, 0.7 * g, 0)).join('')).join('')} f={REIS.kante} /></g> })}
          <Fl d={reihe(9, (i) => { const x = l + zufall(saat * 3 + i * 5.1) * (r - l); return graeser(x - 4, x + 5, 20 + zufall(i * 2.9 + saat) * (u - 22), 5, i, 1) }).join('')} f={GRAS.licht} />
          {(szene ? [] : [[0.3, 26], [0.52, 19], [0.86, 33]]).map(([q, y], i) => <g key={i} transform={`translate(${z(l + (r - l) * q)} ${y})`}><Fl d="M-9 1q9 3 18 0l-6 1.600h-8z" f="#2c3a3a" o={0.25} /><Fl d="M-3 -5l-7 -9q9 -5 20 0l-7 9l5 6q-8 2 -16 0z" f={REIS.grund} /><Fl d="M-3 -5l-7 -9q4 -2.200 8 -2.800l1 11.800l-3 7l-1 -1z" f={REIS.schatten} /><Fl d="M1 -5l3 -12q3.600 0.600 6 2l-7 9z" f={REIS.kante} /><Fl d={re(-3.6, -6, 7.2, 2)} f={P.terra.grund} /></g>)}
          {szene ? <NurTag><g transform={`translate(${z((l + r) / 2)} 27)`}>{szene === 1 ? <Garbenschlitten saat={saat} /> : <Entenschar saat={saat} />}</g></NurTag> : <NurTag><Mensch x={l + 18} y={27} hemd={P.rot.licht} hose={P.petrol.schatten} haar="hut" last="korb" pose="geht" saat={saat} />
          <Mensch x={l + (r - l) * 0.68} y={24} hemd={P.blau.licht} hose={P.holz.schatten} haar="hut" pose="winkt" saat={saat + 1} spiegel /></NurTag>}
        </g>
      )}
      {reihen.map(([y, s, k, h], i) => (
        <g key={y}>
          {/* Dämme zwischen den Feldern */}
          {i === 2 && [0, 1, 2, 3].map(damm).filter((x) => nah(x) && x > a + 110 && x < e - 110 && !leer(x)).map((x) => <g key={x}><Fl d={`M${z(x - 2)} 9h7l${z((9 - u) * 0.5 + 7)} ${u - 9}h-18z`} f={GRAS.schatten} /><Fl d={`M${z(x)} 9h5l${z((9 - u) * 0.5 + 5)} ${u - 9}h-11z`} f={GRAS.licht} /></g>)}
          <Aehren p={pflanzen(x0 - 6, x1 + 6, s, saat + i * 3, (x) => boden(y - 6)(x), hoch(y, h))} s={REIF[k]} g={h} />
        </g>
      ))}
      {!szene && nah(hx - 100) && <Vogelscheuche x={hx - 104 + (saat % 2) * 200} y={28} f={[P.blau.grund, P.rot.grund, P.petrol.grund][saat % 3]} />}
      <Fl d={reihe(4, (i) => { const [x, y] = [hx - 60 + i * 17 + (saat % 2) * 90, 3 - (i % 2) * 5]; return `M${x - 4} ${y}q2.600 -2 4 1.400q1.600 -3 4.400 -1.200q-3 0 -4.400 3q-1.400 -2.600 -4 -3.200z` }).join('')} f={HOLZ.tief} />
    </g>
  )
}
