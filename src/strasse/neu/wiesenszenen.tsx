// Vordergrund auf Wiesen: je Station EINE zusammenhängende Szene statt verstreuter Einzelteile (STIL.md, Regel „Vordergrund“).
// Wege, Zäune, Hecken und Baumschatten verbinden, was zusammengehört. Mitte x = 0 ist der Halt, sichtbar sind am Handy etwa ±115,
// am Desktop ±330. y = 0 ist die Straßenkante, der Bildrand liegt bei etwa 55. Wer nur tagsüber da ist, steht in `NurTag`.
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { BAMBUS, blattAuf, EISEN, fleck, Fl, HOLZ, INNEN, LAMPE, Li, re, reihe, STEIN, stufen, Text, Topf, z, zufall } from '../bauten/teile'
import { Bambuszaun, Carabao, Huhn, Ziege } from './dorfleben'
import { Blumenkarren, Ente } from './feldszenen'
import { Decke, GESCHICHTEN, type Geschichte } from './geschichten'
import { TEICH } from './land'
import { Banane, Baum, Busch, graeser, GRAS, Hund, LAUB, LAUB_KUEHL, LAUB_WARM, Mensch, Palme } from './natur'
import { NurNacht, NurTag } from './spaet'
import { Bank, ERDE, Fahrrad } from './strasse'
import { DINGE, type Vorn } from './vordergrund'

/** Teil einer Szene: Mitte, halbe Breite (für die Zellen), Bild */
interface Teil { x: number; b: number; bild: ReactNode; /** Fußlinie, für die Reihenfolge; Boden liegt immer ganz unten */ y: number }
export type Vorderszene = (saat: number) => Teil[]

const SCH = '#26361f'
const NIPA = stufen(mische(P.holz.licht, P.ocker.licht, 0.35))
const an = (x: number, y: number, kind: ReactNode, g = 1) => <g transform={`translate(${z(x)} ${z(y)})${g === 1 ? '' : ` scale(${g})`}`}>{kind}</g>
/** Vorn wird der Platz knapp: Tiefe ab y = 10 gestaucht, damit nichts am unteren Bildrand hängt */
const tief = (y: number) => (y > 10 ? 10 + (y - 10) * 0.66 : y)
const T = (x: number, y: number, b: number, bild: ReactNode, g = 1): Teil => ({ x, y, b, bild: an(x, tief(y), bild, g) })
const B = (x: number, y: number, b: number, bild: ReactNode): Teil => ({ x, y: -99, b, bild: an(x, tief(y), bild) })
const D = (name: Vorn, x: number, y: number, saat = 1): Teil => T(x, y, DINGE[name].b / 2 + 14, DINGE[name].bild(saat))
const G = (name: Geschichte, x: number, y: number, saat = 1): Teil => T(x, y, 100, <NurTag>{GESCHICHTEN[name](saat)}</NurTag>)
const Nacht = (name: Geschichte, x: number, y: number, saat = 1): Teil => T(x, y, 100, <NurNacht>{GESCHICHTEN[name](saat)}</NurNacht>)
const HEMD = [P.rot.licht, P.ocker.licht, P.petrol.licht, P.blau.licht, N.weiss, P.gruen.licht]
const HOSE = [P.blau.schatten, P.holz.schatten, P.petrol.schatten]
const L = (x: number, y: number, i: number, rest: Partial<Parameters<typeof Mensch>[0]> = {}) => <Mensch key={`${x}/${i}`} x={x} y={y} hemd={HEMD[i % 6]} hose={HOSE[i % 3]} haar={(['hut', 'zopf', 'kurz', 'lang', 'kappe'] as const)[i % 5]} saat={i} {...rest} />
const Kind = ({ x, y = 0, i, pose = 'geht', spiegel }: { x: number; y?: number; i: number; pose?: 'geht' | 'winkt' | 'sitzt' | 'steht'; spiegel?: boolean }) => L(x, y, i, { g: 0.7, pose, spiegel })

/* ---------------- Boden: Wege, Flächen, Hecken ---------------- */

type Punkt = [number, number, number]
const lage = (p: Punkt[], t: number): Punkt => { const u = Math.min(p.length - 1.001, Math.max(0, t * (p.length - 1))); const i = Math.floor(u); const f = u - i; const w = f * f * (3 - 2 * f); return [p[i][0] + (p[i + 1][0] - p[i][0]) * f, p[i][1] + (p[i + 1][1] - p[i][1]) * w, p[i][2] + (p[i + 1][2] - p[i][2]) * w] }
const BODEN = { erde: [ERDE.grund, ERDE.licht, ERDE.schatten], kies: [mische(mische(P.creme.schatten, STEIN.grund, 0.5), GRAS.grund, 0.08), mische(P.creme.schatten, STEIN.licht, 0.4), STEIN.schatten], sand: [mische(P.ocker.licht, P.creme.grund, 0.45), mische(P.ocker.licht, P.creme.licht, 0.6), mische(P.ocker.grund, P.holz.licht, 0.35)] }
/** Weg quer durch die Wiese: helle Mitte, ausgefranste Ränder; Punkte = [x, y, Breite] */
function Pfad({ p, saat = 1, art = 'erde' }: { p: Punkt[]; saat?: number; art?: keyof typeof BODEN }) {
  // Enden, die oben an der Straße ankommen, laufen dort breit und flach aus
  const muendung = [p[0], p[p.length - 1]].filter(([, y]) => y < -1)
  const n = Math.round(Math.abs(p[p.length - 1][0] - p[0][0]) / 7) + 6
  const q = reihe(n + 1, (i) => lage(p, i / n))
  const [grund, hell, tief] = BODEN[art]
  const auf = (i: number, v: 1 | -1, f: number): [number, number] => { const [a, b] = [q[Math.max(0, i - 1)], q[Math.min(n, i + 1)]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const w = q[i][2] * f * (0.44 + (zufall(saat + i * 1.7 + v) - 0.5) * 0.26); return [q[i][0] - ((b[1] - a[1]) / l) * w * v * 1.6, q[i][1] + ((b[0] - a[0]) / l) * w * v] }
  const band = (f: number, von = 0, bis = n) => { const o = reihe(bis - von + 1, (i) => auf(von + i, -1, f)); const u = reihe(bis - von + 1, (i) => auf(bis - i, 1, f)); const w = [...o, ...u]; return w.map(([x, y], i) => { const m = w[(i + 1) % w.length]; return `${i ? 'Q' : 'M'}${i ? `${z(x)} ${z(y)} ` : ''}${z((x + m[0]) / 2)} ${z((y + m[1]) / 2)}` }).join('') + 'z' }
  return (
    <g>
      <Fl d={q.filter(([, y], i) => i % 2 === 0 && y > 5).map(([x, y, b], i) => fleck(x, y + (zufall(saat + i) - 0.5) * b * 0.9, b * 2.1, b * 0.62, saat + i, 10)).join('')} f={mische(grund, GRAS.grund, 0.58)} />
      <Fl d={band(1) + muendung.map(([x, y, b]) => fleck(x, y + 0.5, b * 3.8, b * 0.44, saat, 16)).join('')} f={grund} />
      <Fl d={reihe(Math.floor(n / 9), (k) => band(0.5, k * 9 + 1, Math.min(n, k * 9 + 6 + Math.round(zufall(saat + k) * 3)))).join('')} f={hell} o={0.75} />
      <Fl d={reihe(n * 2, (i) => { const [x, y, b] = q[i % (n + 1)]; return re(x + (zufall(saat + i * 3) - 0.5) * 10, y + (zufall(saat + i * 5) - 0.5) * b * 0.7, 1.500, 0.900) }).join('')} f={tief} o={0.6} />
      {([[-1, GRAS.schatten, 0], [1, GRAS.licht, 1]] as const).map(([v, f, k]) => <Fl key={k} d={q.filter((_, i) => zufall(saat + i * 2.3 + k) > 0.42).map((_, i) => { const j = Math.min(n, Math.round((i / n) * n * 1.7) % (n + 1)); const [x, y] = auf(j, (i % 2 ? v : -v) as 1 | -1, 1.05); return graeser(x - 4, x + 4, y + 1.6, 4.6, saat + i, 0.8) }).join('')} f={f} />)}
    </g>
  )
}
/** Unregelmäßige Fläche: Spielsand, Hof, gestampfter Platz */
const Hof = ({ b, h, saat, art = 'erde' }: { b: number; h: number; saat: number; art?: keyof typeof BODEN }) => {
  const [grund, hell, tief] = BODEN[art]
  return (
    <g>
      <Fl d={fleck(0, 0, b + 14, h + 5, saat, 22)} f={mische(grund, GRAS.grund, 0.58)} /><Fl d={fleck(0, 0, b, h, saat + 3, 22)} f={grund} /><Fl d={fleck(-b * 0.03, -h * 0.05, b * 0.66, h * 0.56, saat + 5, 18)} f={hell} o={0.65} />
      <Fl d={reihe(Math.round(b / 5), (i) => re((zufall(saat + i) - 0.5) * b * 0.8, (zufall(saat + i * 3) - 0.5) * h * 0.6, 1.600, 0.900)).join('')} f={tief} o={0.55} />
      <Fl d={reihe(Math.round(b / 7), (i) => { const w = (i / Math.round(b / 7)) * 6.283; return zufall(saat + i * 7) < 0.3 ? '' : graeser(Math.cos(w) * b * 0.5 - 4, Math.cos(w) * b * 0.5 + 4, Math.sin(w) * h * 0.52 + 2, 5, saat + i, 0.8) }).join('')} f={GRAS.schatten} />
    </g>
  )
}
/** Geschnittene Hecke: Buckel an Buckel, oben rechts hell, Enden rund */
const Hecke = ({ b, h = 9, saat, bluete }: { b: number; h?: number; saat: number; bluete?: string }) => {
  const n = Math.max(3, Math.round(b / 13))
  const w = b / n
  const ballen = (d: number, k: number, dx = 0, dy = 0) => reihe(n, (i) => { const [x, hh, r] = [-b / 2 + (i + 0.5) * w + dx, h * (0.86 + zufall(saat + i * 2.7) * 0.34) * k, w * 0.66 * d]; return `M${z(x - r)} ${z(1 + dy)}q${z(-r * 0.16)} ${z(-hh)} ${z(r * 0.92)} ${z(-hh)}q${z(r * 1.12)} ${z(-hh * 0.02)} ${z(r * 1.12)} ${z(hh)}z` }).join('')
  return (
    <g>
      <Fl d={`M${-b / 2 - 9} 2q${b / 2 + 6} -3.500 ${b + 11} -0.500q-${b / 2} 4 -${b + 11} 0.500z`} f={SCH} o={0.24} />
      <Fl d={ballen(1.06, 1.06)} f={LAUB.schatten} /><Fl d={ballen(0.86, 0.94, 1.4, -0.6)} f={LAUB.grund} />
      <Fl d={reihe(n * 5, (i) => { const [x, y] = [-b / 2 + 2 + ((i + zufall(saat + i)) * (b - 4)) / (n * 5), -h * (0.18 + zufall(saat + i * 3) * 0.7)]; return blattAuf(x, y, 215 + zufall(saat + i * 7) * 110, 3.600, 1.700) }).join('')} f={LAUB.schatten} />
      <Fl d={reihe(n * 4, (i) => { const [x, y] = [-b / 2 + 4 + ((i + zufall(saat + i * 5)) * (b - 6)) / (n * 4), -h * (0.55 + zufall(saat + i * 11) * 0.42)]; return blattAuf(x, y, 235 + zufall(saat + i) * 80, 3.400, 1.700) }).join('')} f={LAUB.licht} />
      {bluete && <Fl d={reihe(n * 2, (i) => { const [x, y] = [-b / 2 + 4 + ((i + zufall(saat + i)) * (b - 8)) / (n * 2), -h * (0.3 + zufall(saat + i * 7) * 0.6)]; return `M${z(x - 1.400)} ${z(y)}a1.400 1.300 0 1 0 2.800 0a1.400 1.300 0 1 0 -2.800 0z` }).join('')} f={bluete} />}
      <Fl d={graeser(-b / 2 - 4, b / 2 + 4, 3, 5, saat, 0.45)} f={GRAS.schatten} />
    </g>
  )
}
const Baumschatten = ({ b }: { b: number }) => <Fl d={fleck(-b * 0.12, 1, b * 1.1, b * 0.15, Math.round(b), 14)} f={mische(GRAS.schatten, GRAS.tief, 0.55)} o={0.62} />
const Schattenbaum = ({ h = 58, b = 62, saat = 1, s = LAUB, frucht }: { h?: number; b?: number; saat?: number; s?: typeof LAUB; frucht?: string }) => <g><Baumschatten b={b * 1.35} /><Baum h={h} b={b} saat={saat} s={s} frucht={frucht} frei /></g>

/* ---------------- kleine Bauten ---------------- */

/** Offene Laube mit Nipadach; darunter ist Platz für Bank oder Tisch */
const Laube = ({ b = 70, h = 44, kind, saat = 1 }: { b?: number; h?: number; kind?: ReactNode; saat?: number }) => (
  <g>
    <Fl d={fleck(0, 1, b * 1.25, 9, saat, 14)} f={mische(ERDE.grund, GRAS.schatten, 0.25)} />
    <Fl d={re(-b / 2 + 6, -h + 12, 2.200, h - 14) + re(b / 2 - 8, -h + 12, 2.200, h - 14)} f={HOLZ.schatten} />
    {kind}
    <Fl d={re(-b / 2, -h + 14, 3, h - 13) + re(b / 2 - 3, -h + 14, 3, h - 13)} f={HOLZ.grund} /><Fl d={re(-b / 2 + 2, -h + 14, 1, h - 13) + re(b / 2 - 1, -h + 14, 1, h - 13)} f={HOLZ.kante} />
    <Fl d={`M${-b / 2 - 9} ${-h + 18}L${-b * 0.26} ${-h - 2}h${b * 0.52}L${b / 2 + 9} ${-h + 18}` + reihe(12, (i) => `l${z(-(b + 18) / 24)} ${1.5 + zufall(saat + i) * 2.500}l${z(-(b + 18) / 24)} ${-1.500 - zufall(saat + i) * 2.500}`).join('') + 'z'} f={NIPA.grund} />
    <Fl d={`M${-b / 2 - 9} ${-h + 18}L${-b * 0.26} ${-h - 2}h${b * 0.13}L${-b * 0.24} ${-h + 18}z`} f={NIPA.schatten} />
    <Li d={reihe(9, (i) => `M${z(-b * 0.22 + (i * b * 0.46) / 8)} ${-h}L${z(-b / 2 + 2 + (i * (b - 4)) / 8)} ${-h + 18}`).join('')} f={NIPA.schatten} b={0.7} /><Li d={`M${-b * 0.36} ${-h + 5}H${b * 0.36}M${-b * 0.46} ${-h + 11.500}H${b * 0.46}`} f={NIPA.kante} b={0.8} /><Fl d={`M${-b * 0.28} ${-h - 4}h${b * 0.56}l2 3.500h${-b * 0.56 - 4}z`} f={NIPA.licht} />
  </g>
)
/** Marktstand mit gestreiftem Dach; Ware als Punkte in Kisten */
const Stand = ({ f, ware, saat, b = 46, leute = true }: { f: string; ware: string[]; saat: number; b?: number; leute?: boolean }) => {
  const s = stufen(f)
  return (
    <g>
      <Fl d={`M${-b / 2 - 5} 2h${b + 14}l-6 3h${-b - 10}z`} f={SCH} o={0.24} /><Fl d={re(-b / 2 + 2, -38, 2, 38) + re(b / 2 - 4, -38, 2, 38)} f={HOLZ.schatten} />
      {leute && <NurTag>{L(-4, -2, saat, { halb: true })}</NurTag>}
      <Fl d={re(-b / 2, -13, b, 15)} f={HOLZ.grund} /><Fl d={re(-b / 2, -13, b * 0.14, 15)} f={HOLZ.schatten} /><Li d={`M${-b / 2} -6h${b}M${-b / 2} -1h${b}`} f={HOLZ.schatten} b={0.7} />
      {ware.map((w, i) => { const [x, br] = [-b / 2 + (i * b) / ware.length, b / ware.length]; return <g key={i}><Fl d={`M${z(x + 0.600)} -12l1.200 -5h${z(br - 3.600)}l1.200 5z`} f={BAMBUS.schatten} /><Fl d={reihe(9, (k) => { const [a, c] = [x + 3 + ((k % 5) * (br - 6)) / 4, -17 - (k > 4 ? 2.600 : 0) + zufall(k + i) * 0.8]; return `M${z(a - 2)} ${z(c)}a2 1.900 0 1 0 4 0a2 1.900 0 1 0 -4 0z` }).join('')} f={w} /><Fl d={reihe(4, (k) => { const [a, c] = [x + 3.800 + (k * (br - 6)) / 4, -18.500]; return `M${z(a - 0.800)} ${z(c)}a0.800 0.700 0 1 0 1.600 0a0.800 0.700 0 1 0 -1.600 0z` }).join('')} f={mische(w, N.weiss, 0.55)} /></g> })}
      <Fl d={`M${-b / 2 - 4} -34l5 -9h${b - 2}l5 9v3` + reihe(6, () => `q${z(-(b + 8) / 12)} 4 ${z(-(b + 8) / 6)} 0`).join('') + 'z'} f={s.grund} /><Fl d={reihe(3, (i) => { const w = (b + 8) / 6; const x = -b / 2 - 4 + (i * 2 + 1) * w; const o = -b / 2 + 1 + (i * 2 + 1) * ((b - 2) / 6); return `M${z(o)} -43h${z((b - 2) / 6)}L${z(x + w)} -34v3q${z(-w / 2)} 4 ${z(-w)} 0v-3z` }).join('')} f={P.creme.licht} /><Fl d={`M${-b / 2 + 1} -43h${b - 2}l0.600 1.400h${-b + 0.800}z`} f={s.licht} />
      <circle cx={b / 2 - 7} cy="-28" r="1.800" fill={LAMPE} />
    </g>
  )
}
const Tisch = ({ b = 28, f = HOLZ.licht }: { b?: number; f?: string }) => <g><Fl d={`M${-b / 2 + 3} 0l-3 0l3 -11h2.400zM${b / 2 - 3} 0l3 0l-3 -11h-2.400z`} f={HOLZ.schatten} /><Fl d={re(-b / 2, -13, b, 2.600)} f={f} /><Fl d={re(-b / 2, -11, b, 1)} f={HOLZ.schatten} /></g>
/** Baumstamm als Sitzbank */
const Stamm = ({ b = 44 }: { b?: number }) => <g><Fl d={`M${-b / 2 - 2} 1.500h${b + 8}l-5 2h${-b}z`} f={SCH} o={0.24} /><Fl d={re(-b / 2, -7, b, 8)} f={HOLZ.grund} /><Fl d={re(-b / 2, -7, b, 2.400)} f={HOLZ.licht} /><Fl d={re(-b / 2, -1.400, b, 2.400)} f={HOLZ.schatten} /><ellipse cx={b / 2} cy="-3" rx="2.600" ry="4" fill={HOLZ.kante} /><ellipse cx={b / 2} cy="-3" rx="1.300" ry="2.200" fill={HOLZ.licht} /></g>
const Gewaechshaus = ({ saat }: { saat: number }) => (
  <g>
    <Fl d="M-42 2h90l-7 3h-86z" f={SCH} o={0.24} /><Fl d="M-38 0v-22l38 -17l38 17v22z" f={mische(N.glas, N.weiss, 0.35)} o={0.85} />
    <Fl d={reihe(6, (i) => { const x = -31 + i * 12.400; return reihe(7, (k) => blattAuf(x, -5, 222 + k * 16, 10 + zufall(saat + i + k) * 5, 2.200)).join('') }).join('')} f={LAUB.grund} /><Fl d={reihe(12, (i) => { const [x, y] = [-32 + i * 6, -9 - zufall(saat + i) * 7]; return `M${z(x)} ${z(y)}a1.700 1.700 0 1 0 3.400 0a1.700 1.700 0 1 0 -3.400 0z` }).join('')} f={P.rot.licht} />
    <Fl d={reihe(6, (i) => `M${z(-35 + i * 12.400)} 0l1 -5h7l1 5z`).join('')} f={P.terra.grund} />
    <Li d="M-38 0v-22L0 -39L38 -22V0M-38 -22H38M-19 0v-30.500M0 0v-39M19 0v-30.500" f={N.weiss} b={1.600} /><Fl d="M4 -22h13l-9 20h-4z" f={N.weiss} o={0.35} /><Fl d="M-40 0h80v2h-80z" f={STEIN.grund} />
  </g>
)
const Huehnerstall = () => <g><Fl d="M-26 2h60l-7 3h-55z" f={SCH} o={0.24} /><Fl d={re(-20, -7, 2.400, 8) + re(17, -7, 2.400, 8)} f={HOLZ.schatten} /><Fl d={re(-23, -27, 46, 21)} f={HOLZ.grund} /><Li d={reihe(8, (i) => `M${-18 + i * 5.600} -27v21`).join('')} f={HOLZ.schatten} b={0.7} /><Fl d={re(-18, -22, 16, 12)} f={INNEN} /><Li d="M-18 -18h16M-18 -14h16M-14 -22v12M-10 -22v12M-6 -22v12" f={EISEN.licht} b={0.6} /><Fl d="M5 -6v-10q0 -5 5 -5t5 5v10z" f={INNEN} /><Fl d="M4 -6h12l6 8h-10z" f={HOLZ.licht} /><Li d="M7 -3.500h11M9 -1h11" f={HOLZ.schatten} b={0.8} /><Fl d="M-28 -25l12 -13h38l8 13z" f={P.rot.schatten} /><Fl d="M-16 -38h38l8 13h-34z" f={P.rot.grund} /><Li d="M-8 -38l-4 13M2 -38v13M12 -38l3 13" f={P.rot.schatten} b={0.8} /></g>
const Tor = ({ spiegel }: { spiegel?: boolean }) => <g transform={spiegel ? 'scale(-1 1)' : undefined}><Li d="M-12 6v-27M12 -3v-27M-12 -21L12 -30" f={BAMBUS.licht} b={2.200} rund /><Li d={reihe(5, (i) => `M${-12 + i * 6} ${z(-21 - i * 2.250)}l-9 6v${z(19 - i * 0.500)}`).join('') + 'M-21 -15l24 -9M-21 -8l24 -9M-21 -1l24 -9M-21 4l24 -9'} f={N.weiss} b={0.6} /></g>
const Tribuene = ({ saat }: { saat: number }) => <g><Fl d="M-48 2h104l-8 3h-98z" f={SCH} o={0.24} />{[2, 1, 0].map((r) => <g key={r}><Fl d={re(-46 + r * 2, -5 - r * 7, 92 - r * 4, 3)} f={r % 2 ? P.petrol.licht : P.ocker.licht} /><Fl d={re(-46 + r * 2, -2.500 - r * 7, 92 - r * 4, 3.500)} f={EISEN.schatten} />{r < 3 && <NurTag>{reihe(6 - r, (i) => <Kind key={i} x={-34 + r * 7 + i * 14 + zufall(saat + i + r) * 4} y={0.5 - r * 7} i={saat + i * 3 + r} pose={(i + r) % 4 ? 'sitzt' : 'winkt'} />)}</NurTag>}</g>)}</g>
const Regal = () => <g><Fl d="M-18 1h42l-6 3h-36z" f={SCH} o={0.24} /><Fl d="M-19 0v-34l19 -9l19 9v34z" f={P.petrol.grund} /><Fl d={re(-15, -31, 30, 29)} f={P.petrol.schatten} />{[0, 1, 2].map((r) => <g key={r}>{reihe(9, (i) => <Fl key={i} d={re(-14 + i * 3.200, -4 - r * 9.500 - 5 - zufall(i + r * 3) * 2, 2.600, 5 + zufall(i + r * 3) * 2)} f={[P.rot.licht, P.ocker.licht, P.creme.licht, P.blau.licht, P.gruen.licht][(i * 2 + r) % 5]} />)}<Fl d={re(-15, -4 - r * 9.500, 30, 1.600)} f={HOLZ.licht} /></g>)}<Fl d="M-23 -33l23 -11l23 11l-2 3l-21 -10l-21 10z" f={P.rot.grund} /></g>
const Rankbogen = ({ saat }: { saat: number }) => <g><Li d="M-15 2v-28q1 -13 15 -13t15 13v28M-11 2v-27q1 -10 11 -10t11 10v27" f={N.weiss} b={1.400} /><Li d={reihe(6, (i) => `M-15 ${-3 - i * 5}h4M11 ${-3 - i * 5}h4`).join('')} f={N.weiss} b={0.900} /><Fl d={reihe(44, (i) => { const w = Math.PI * (i / 43); return blattAuf(-Math.cos(w) * 14, -24 - Math.sin(w) * 14, zufall(saat + i) * 360, 6, 2.600) }).join('')} f={LAUB.grund} /><Fl d={reihe(17, (i) => { const w = Math.PI * (i / 16); const [x, y] = [-Math.cos(w) * 14 + zufall(saat + i) * 3, -25 - Math.sin(w) * 14]; return `M${z(x - 1.800)} ${z(y)}a1.800 1.800 0 1 0 3.600 0a1.800 1.800 0 1 0 -3.600 0z` }).join('')} f={P.rot.licht} /></g>
const Schubkarre = ({ f = P.gruen.grund }: { f?: string }) => <g><Fl d="M-9 1h22l-4 2h-20z" f={SCH} o={0.22} /><circle cx="10" cy="-3" r="3.600" fill={N.dunkel} /><circle cx="10" cy="-3" r="1.400" fill={EISEN.licht} /><Fl d="M-11 -13h22l-5 8h-13z" f={f} /><Li d="M-20 -11l9 -2M-7 -5l-2 6M4 -5l6 2" f={HOLZ.schatten} b={1.500} /><Fl d="M-8 -13q4 -6 9 -4q5 -1 8 4z" f={ERDE.schatten} /></g>
/** Tümpel mit weichem Ufer */
const Tuempel = ({ b, h, saat }: { b: number; h: number; saat: number }) => <g><Fl d={fleck(0, 0, b + 12, h + 6, saat, 20)} f={mische(ERDE.grund, GRAS.schatten, 0.4)} /><Fl d={fleck(0, 0.500, b, h, saat + 1, 20)} f={TEICH.grund} /><Fl d={fleck(-b * 0.04, -h * 0.12, b * 0.6, h * 0.42, saat + 3, 16)} f={TEICH.licht} o={0.7} /><Fl d={reihe(11, (i) => { const w = (i / 11) * 6.283 + zufall(saat + i) * 0.3; return graeser(Math.cos(w) * b * 0.5 - 4, Math.cos(w) * b * 0.5 + 5, Math.sin(w) * h * 0.5 + 2, 8, saat + i, 0.9) }).join('')} f={LAUB.schatten} /></g>
/** Lange Beetreihen mit Gemüse, zwei Sorten im Wechsel */
const Beete = ({ b, reihen, saat }: { b: number; reihen: number; saat: number }) => <g>{reihe(reihen, (r) => { const [y, l] = [r * 9, b + r * 5]; return <g key={r}><Fl d={`M${-l / 2} ${y + 2}q4 -6 11 -6h${l - 22}q8 0 11 6q-${z(l / 2)} 3 -${l} 0z`} f={ERDE.schatten} /><Fl d={`M${-l / 2 + 7} ${y - 2.500}q${z(l / 2 - 7)} -3 ${l - 14} 0q-${z(l / 2 - 7)} 2 -${l - 14} 0z`} f={ERDE.licht} /><Fl d={reihe(Math.round(l / 11), (i) => { const x = -l / 2 + 9 + i * 11; return reihe(5, (k) => blattAuf(x, y - 1, 226 + k * 22, (r % 2 ? 6 : 8.500) + zufall(saat + i + k), r % 2 ? 3 : 1.900)).join('') }).join('')} f={r % 2 ? LAUB_KUEHL.licht : LAUB_WARM.grund} />{r % 2 === 0 && <Fl d={reihe(Math.round(l / 11), (i) => { const x = -l / 2 + 10 + i * 11; return `M${x} ${y - 4}a1.500 2 0 1 0 3 0a1.500 2 0 1 0 -3 0z` }).join('')} f={(r + saat) % 4 ? P.rot.licht : P.ocker.licht} />}</g> })}</g>
const Picknick = ({ s, f }: { s: number; f?: string }) => (
  <g>
    <Decke f={f} b={92} h={19} />
    <g transform="translate(6 -1)"><Fl d="M-8 0v-7h15v7z" f={BAMBUS.grund} /><Fl d="M-9 -8h17v2h-17z" f={BAMBUS.kante} /><Li d="M-6 -8q6 -9 11 0" f={BAMBUS.schatten} b={1.200} /></g>
    <Fl d="M-14 5q5 -2 10 0q-5 2 -10 0zM18 4q5 -2 10 0q-5 2 -10 0z" f={N.weiss} /><Fl d="M-12 4a1.600 1.400 0 1 0 3.200 0a1.600 1.400 0 1 0 -3.200 0zM20 3a1.600 1.400 0 1 0 3.200 0a1.600 1.400 0 1 0 -3.200 0zM23 3.200a1.400 1.300 0 1 0 2.800 0a1.400 1.300 0 1 0 -2.800 0z" f={P.ocker.licht} />
    <NurTag>{L(-30, 3, s, { pose: 'sitzt', haar: 'lang' })}<Kind x={-13} y={-1} i={s + 1} pose="sitzt" />{L(35, 4, s + 3, { pose: 'sitzt', spiegel: true })}</NurTag>
  </g>
)

/* ---------------- Szenen ---------------- */

/** Eingezäuntes Stück Garten: Zaun mit Beet davor, an beiden Enden ein Strauch als Abschluss */
const Gartenstueck = ({ b, saat, bluete }: { b: number; saat: number; bluete?: string }) => (
  <g>
    <Bambuszaun x0={-b / 2 + 8} x1={b / 2 - 8} h={12} saat={saat} />
    {bluete ? <Blumenreihe b={b - 26} saat={saat} f={bluete} /> : <g transform="translate(0 5)"><Beete b={b - 26} reihen={1} saat={saat} /></g>}
    {an(-b / 2, 1, <Busch b={32} h={17} saat={saat + 3} s={LAUB} />)}{an(b / 2, 1, <Busch b={28} h={15} saat={saat + 6} s={LAUB_WARM} />)}
  </g>
)

const Haengematte = ({ i }: { i: number }) => <g><path d="M-32 -22Q0 4 32 -22" fill="none" stroke={P.rot.licht} strokeWidth="5" /><path d="M-32 -22Q0 1 32 -22" fill="none" stroke={P.ocker.licht} strokeWidth="1.600" /><NurTag><Fl d="M-14 -13q14 7 27 1l1 4q-14 7 -28 0z" f={HEMD[i % 6]} /><circle cx="16" cy="-15" r="3.400" fill="#8a5a3a" /><Fl d="M13 -17q3 -3.500 6.500 0.500l-1 1.500z" f={N.dunkel} /><Fl d="M-4 -19l7 -3l3 5l-7 3z" f={P.creme.licht} /></NurTag></g>
const Blumenreihe = ({ b, saat, f }: { b: number; saat: number; f: string }) => <g><Fl d={reihe(Math.round(b / 3), (i) => blattAuf(-b / 2 + i * 3, 1, 250 + zufall(saat + i) * 40, 7, 1.400)).join('')} f={LAUB.schatten} /><Fl d={reihe(Math.round(b / 5), (i) => { const [x, y] = [-b / 2 + i * 5 + zufall(saat + i) * 2, -6 - zufall(saat + i * 3) * 2.500]; return `M${z(x - 1.900)} ${z(y)}a1.900 1.700 0 1 0 3.800 0a1.900 1.700 0 1 0 -3.800 0z` }).join('')} f={f} /></g>

const musikpavillon: Vorderszene = (s) => [B(0, 0, 330, <Pfad art="kies" saat={s} p={[[-310, 32.6, 8], [-160, 26.6, 14], [0, 28.6, 22], [160, 24.6, 14], [300, 32.6, 8]]} />), T(-206, 4, 70, <Hecke b={110} saat={s} bluete={N.weiss} />), T(160, 5, 50, <Hecke b={70} saat={s + 3} bluete={N.weiss} />), T(-24, 22, 76, <><Fl d="M-46 2h100l-7 4h-92z" f={SCH} o={0.22} /><Fl d={re(-44, -7, 88, 9)} f={STEIN.schatten} /><Fl d={re(-46, -9, 92, 3)} f={STEIN.kante} /><Li d="M-38 -9v-27M38 -9v-27M-19 -9v-29M19 -9v-29" f={N.weiss} b={2.200} /><NurTag>{L(-22, -9, 2, { haar: 'kurz' })}<Fl d="M-27 -22l10 -3l1 6l-9 3z" f={HOLZ.licht} />{L(2, -9, 3, { pose: 'winkt' })}{L(23, -9, 0, { pose: 'sitzt' })}<Fl d="M17 -9v-8h11v8z" f={P.rot.grund} /><Fl d="M16 -18h13v2h-13z" f={P.creme.licht} /></NurTag><Fl d="M-50 -35l24 -15h52l24 15z" f={P.petrol.grund} /><Fl d="M-50 -35l24 -15h14l-12 15z" f={P.petrol.schatten} /><Fl d="M-52 -36h104v3.500h-104z" f={P.creme.licht} /><Fl d="M-4 -50l4 -6l4 6z" f={P.ocker.licht} />{[-30, -10, 10, 30].map((x) => <circle key={x} cx={x} cy="-30" r="1.700" fill={LAMPE} />)}</>), T(76, 34, 50, <NurTag><Kind x={-12} i={2} pose="winkt" />{L(6, 2, 1)}{L(20, 0, 5, { spiegel: true })}</NurTag>), T(-128, 34, 40, <><Bank b={36} /><NurTag>{L(-6, 0, 4, { pose: 'sitzt' })}{L(8, 0, 3, { pose: 'sitzt' })}</NurTag></>), T(250, 22, 50, <Schattenbaum h={58} b={60} saat={s} />), Nacht('staendchen', 96, 34, s)]

/* ---------------- Pavia: Carabao-Carroza-Rennen ---------------- */

/** Bambusschlitten (Carroza): zwei hochgebogene Kufen, Plattform, Bogen mit Blumen und Bändern; Ursprung an der Deichsel vorn */
const Schlitten = ({ f, bunt, fahrer = true, saat }: { f: string; bunt: string[]; fahrer?: boolean; saat: number }) => {
  const s = stufen(f)
  const rund = (t: number): [number, number] => { const w = Math.PI * (1 - t); return [-27 + Math.cos(w) * 12.500, -13 - Math.sin(w) * 21] }
  return (
    <g>
      <Fl d="M-46 1.500h44l-4 2.600h-38z" f={SCH} o={0.26} />
      <Li d="M-46 -1H-9Q-3 -1.500 1 -7M-44 1.500H-7Q-1 1 3 -5" f={BAMBUS.schatten} b={2} rund /><Li d="M-46 -1.700H-9Q-3 -2.200 1 -7.700" f={BAMBUS.kante} b={0.700} rund />
      <Li d="M-40 -1v-8M-27 -1v-8M-14 -1v-8" f={BAMBUS.schatten} b={1.600} /><Fl d="M-44 -11.500h34v3.400h-34z" f={s.grund} /><Fl d="M-44 -11.500h34v1h-34z" f={s.kante} /><Fl d={reihe(6, (i) => `M${-44 + i * 5.700} -8.100h5.600l-2.800 3.600z`).join('')} f={bunt[0]} /><Fl d={reihe(3, (i) => `M${-41.200 + i * 11.400} -8.100h5.600l-2.800 3.600z`).join('')} f={bunt[1]} />
      {/* Bogen aus Palmblättern mit Blumen */}
      <Li d="M-39.500 -11V-15Q-39 -34 -27 -34T-14.500 -15V-11" f={LAUB.schatten} b={2.600} />
      <Fl d={reihe(13, (i) => { const [x, y] = rund(i / 12); return blattAuf(x, y, 200 + i * 12, 7, 3) }).join('')} f={LAUB.licht} />
      {bunt.map((c, k) => <Fl key={c} d={reihe(5, (i) => { const [x, y] = rund((i * 3 + k + 0.5) / 14.500); return `M${z(x - 1.700)} ${z(y)}a1.700 1.700 0 1 0 3.400 0a1.700 1.700 0 1 0 -3.400 0z` }).join('')} f={c} />)}
      <path className="weht-fahne" d="M-41 -30l-13 -3l3 4l-4 4l14 -0.500z" fill={bunt[0]} /><path className="weht-fahne" d="M-41 -24l-11 0l2.500 3l-3 3.500l11.500 -2z" fill={bunt[1]} />
      {fahrer && <><g transform="translate(-24 -11.500)"><Mensch x={0} y={0} hemd={f} hose={P.blau.schatten} haar="kappe" pose="geht" saat={saat} /></g><Li d="M-19 -25L6 -20" f={EISEN.schatten} b={0.600} /></>}
      {/* Deichsel zum Joch */}
      <Li d="M-11 -9L34 -16" f={BAMBUS.grund} b={1.600} rund /><Li d="M-11 -9.500L34 -16.500" f={BAMBUS.kante} b={0.500} />
    </g>
  )
}
/** Ein Gespann in voller Fahrt: Büffel vorn, Schlitten dahinter, Staub von Hufen und Kufen */
const Gespann = ({ f, bunt, saat }: { f: string; bunt: string[]; saat: number }) => (
  <g>
    <Fl d={reihe(8, (i) => { const [x, r] = [-50 - i * 6 + zufall(saat + i) * 6, 2.500 + zufall(saat + i * 3) * 3 + i * 0.300]; return `M${z(x - r)} ${z(1 - i * 0.700)}a${z(r)} ${z(r * 0.7)} 0 1 0 ${z(2 * r)} 0a${z(r)} ${z(r * 0.7)} 0 1 0 ${z(-2 * r)} 0z` }).join('')} f={ERDE.licht} o={0.75} />
    <Schlitten f={f} bunt={bunt} saat={saat} />
    <g transform="translate(34 1.500)"><Carabao rennt /><Fl d="M4 -27.500l5 -1.500l2 9l-4 1.500z" f={HOLZ.licht} /><Fl d="M-14 -26q9 -2.500 17 -0.500l-1 9q-8 2 -15 0z" f={f} /><Fl d="M-14 -19.500q8 2 15.500 0l-0.500 2.500q-7 2 -15 0z" f={bunt[1]} /></g>
    <Fl d={reihe(5, (i) => { const [x, r] = [4 + i * 9 + zufall(saat + i * 7) * 5, 1.500 + zufall(saat + i) * 2]; return `M${z(x - r)} 3a${z(r)} ${z(r * 0.7)} 0 1 0 ${z(2 * r)} 0a${z(r)} ${z(r * 0.7)} 0 1 0 ${z(-2 * r)} 0z` }).join('')} f={ERDE.licht} o={0.8} />
  </g>
)
const [ROSA, GELB, WEISS] = [P.rot.licht, P.ocker.licht, N.weiss]
/** Seil mit Wimpeln zwischen Bambuspfosten, dahinter die Zuschauer */
const Absperrung = ({ von, bis }: { von: number; bis: number }) => { const n = Math.round((bis - von) / 44); const w = (bis - von) / n; return <><Fl d={reihe(n + 1, (i) => re(von + i * w - 0.900, -13, 1.800, 14)).join('')} f={BAMBUS.schatten} /><Li d={reihe(n, (i) => `M${z(von + i * w)} -11.500q${z(w / 2)} 5 ${z(w)} 0`).join('')} f={EISEN.licht} b={0.600} />{[ROSA, GELB, P.petrol.licht].map((f, k) => <Fl key={f} d={reihe(n * 5, (i) => { if (i % 3 !== k) return ''; const t = (i % 5 + 0.500) / 5; const x = von + (Math.floor(i / 5) + t) * w; const y = -11.500 + 10 * t * (1 - t); return `M${z(x - 2.600)} ${z(y)}h5.200l-2.600 5z` }).join('')} f={f} />)}</> }
/** Zieltor: Die Bahn biegt hier zum Betrachter ab, deshalb steht das Tor gerade von vorn darüber, ein Pfosten je Seite, dazwischen die Ziellinie */
const Zieltor = () => (
  <>
    <Fl d={reihe(14, (i) => re(-35 + i * 5, i % 2 ? 0.600 : -1.800, 5, 2.400)).join('')} f={N.weiss} o={0.85} />
    <Fl d="M-44 1.200h11l-4 2.600h-10zM32 1.200h11l-4 2.600h-10z" f={SCH} o={0.24} />
    <Li d="M-37 2v-49M37 2v-49" f={BAMBUS.schatten} b={2.800} />
    <Li d="M-36.300 2v-49M37.700 2v-49" f={BAMBUS.kante} b={0.900} />
    <Li d="M-38 -8h2.600M-38 -20h2.600M36 -8h2.600M36 -20h2.600M36 -31h2.600M-38 -31h2.600" f={BAMBUS.schatten} b={0.800} />
    <Li d="M-41 -46h82" f={BAMBUS.schatten} b={2.200} />
    <Fl d={re(-33, -46, 66, 12.500)} f={P.rot.grund} />
    <Fl d={re(-33, -46, 66, 1.400)} f={P.rot.licht} />
    <Fl d={re(-33, -46, 2.600, 12.500)} f={P.rot.schatten} />
    <Text x={0} y={-36.800} g={9} f={N.weiss} t="FINISH" />
    <Fl d={reihe(11, (i) => `M${z(-33 + i * 6)} -33.500h6l-3 5z`).join('')} f={GELB} />
    <Fl d={reihe(5, (i) => blattAuf(-37, -46, 200 + i * 35, 12, 4) + blattAuf(37, -46, 200 + i * 35, 12, 4)).join('')} f={LAUB.grund} />
  </>
)
const carroza: Vorderszene = (s) => [
  B(-10, 24, 330, <><Pfad saat={s} p={[[60, 0, 30], [110, -3, 28], [160, -5, 28], [192, 2, 40], [203, 14, 62], [205, 32, 74], [205, 54, 84]]} /><Fl d={fleck(196, 5, 84, 24, s + 3, 16)} f={ERDE.grund} /><Fl d={fleck(204, 24, 58, 20, s + 5, 14)} f={ERDE.licht} o={0.6} /><Hof b={400} h={30} saat={s} /><Li d="M-190 -3q95 -4 190 -1q90 1 150 -4q56 -3 68 42M-186 6q90 -3 180 0q100 2 140 -2q44 -3 54 34" f={ERDE.schatten} b={1} /></>),
  T(-60, 3, 230, <Absperrung von={-236} bis={132} />), T(-60, 2, 230, <NurTag>{([[-232, 1], [-216, 4], [-198, 0], [-184, 3], [-116, 5], [-100, 2], [-52, 4], [-36, 0], [-18, 1], [54, 5], [72, 3], [88, 0], [110, 2]] as const).map(([x, i], k) => L(x + 60, k % 2 ? -1 : 0, i, { pose: k % 3 === 0 ? 'winkt' : 'steht', spiegel: k % 4 === 1, g: k % 5 === 2 ? 0.72 : 0.94 }))}</NurTag>),
  T(192, 41, 50, <Zieltor />),
  T(-122, 17, 100, <NurTag><Gespann f={P.petrol.licht} bunt={[ROSA, WEISS, GELB]} saat={s + 1} /></NurTag>, 0.92),
  T(48, 34, 110, <NurTag><Gespann f={P.ocker.licht} bunt={[P.rot.grund, WEISS, ROSA]} saat={s + 4} /></NurTag>),
  T(262, 24, 30, <NurTag>{L(-6, 0, 5, { pose: 'winkt', spiegel: true })}{L(10, 2, 1, { spiegel: true })}</NurTag>),
  T(-190, 26, 60, <NurNacht><Schlitten f={P.petrol.licht} bunt={[ROSA, WEISS, GELB]} saat={s} fahrer={false} /></NurNacht>),
]

export const VORDERSZENEN = {
  carroza,
  /* Stadt */
  blumenmarkt: (s) => [B(0, 0, 330, <Pfad art="kies" saat={s} p={[[-310, 31.2, 9], [-160, 25.2, 13], [-10, 22.2, 17], [140, 27.2, 14], [290, 33.2, 9]]} />), T(-228, 3, 60, <Hecke b={96} saat={s} bluete={P.rot.licht} />), T(300, 4, 50, <Hecke b={70} saat={s + 4} bluete={P.ocker.licht} />),
    T(-172, 20, 50, <Schattenbaum saat={s} />), T(-90, 20, 34, <Stand f={P.rot.grund} ware={[P.rot.licht, N.weiss, P.ocker.licht]} saat={2} />), T(-28, 18, 34, <Stand f={P.petrol.grund} ware={[P.ocker.licht, mische(P.rot.licht, P.blau.licht, 0.5), N.weiss]} saat={5} />), T(114, 25, 60, <NurTag><Blumenkarren saat={s} /></NurTag>), T(4, 34, 24, <NurTag>{L(-6, 0, 3, { last: 'tasche' })}{L(10, 3, 1, { spiegel: true, pose: 'winkt' })}</NurTag>), T(244, 20, 50, <Schattenbaum saat={s + 5} s={LAUB_WARM} />), T(200, 30, 30, <Bank b={34} />), T(-150, 40, 90, <Blumenreihe b={120} saat={s} f={P.rot.licht} />), T(130, 42, 90, <Blumenreihe b={110} saat={s + 2} f={P.ocker.licht} />), Nacht('balut', 90, 27, s)],
  teichpromenade: (s) => [B(0, 0, 330, <Pfad art="kies" saat={s} p={[[-310, 4, 6], [-150, 2, 8], [0, 3, 8], [160, 2, 8], [310, 4, 6]]} />), T(-206, 1, 46, <Schattenbaum h={52} b={56} saat={s + 1} s={LAUB_KUEHL} />), T(-150, 3, 30, <Bank b={34} />), T(-150, 3, 30, <NurTag>{L(6, 0, 4, { pose: 'sitzt' })}</NurTag>), T(238, 1, 46, <Schattenbaum h={54} b={58} saat={s + 6} />), T(122, 3, 30, <><Bank b={34} /><NurTag>{L(-6, 0, 1, { pose: 'sitzt' })}{L(8, 0, 2, { pose: 'sitzt', spiegel: true })}</NurTag></>), T(16, 5, 40, <NurTag><Kind x={-10} y={0} i={3} pose="winkt" /><Kind x={6} y={1} i={5} spiegel />{L(20, 0, 3, { last: 'tasche' })}</NurTag>), Nacht('brettspiel', 60, 8, s)],
  gaertnerei: (s) => [T(-190, 6, 56, <Gewaechshaus saat={s} />), T(-120, 7, 26, <><Schubkarre />{[18, 26].map((x, i) => <Topf key={x} x={x} y={1} g={1.1} saat={i + s} bluete={P.rot.licht} />)}</>), T(0, 4, 110, <Bambuszaun x0={-78} x1={36} h={11} saat={s} />), B(62, 0, 40, <Pfad saat={s + 7} p={[[2, -4, 17], [0, 8, 12], [-3, 26, 11], [-8, 44, 10]]} />), T(62, 7, 24, <Rankbogen saat={s} />), T(178, 4, 46, <Hecke b={76} saat={s + 2} bluete={P.rot.licht} />), T(-84, 7, 16, <NurTag>{L(0, 0, 0, { last: 'korb' })}</NurTag>)],
  marktallee: (s) => [...[-236, -96, 78, 244].map((x, i) => T(x, 1, 42, <Baum h={48} b={46} saat={s + i * 3} s={i % 2 ? LAUB : LAUB_WARM} scheibe frei />)), T(-166, 2, 30, <><Bank b={34} /><NurTag>{L(5, 0, 1, { pose: 'sitzt' })}</NurTag></>), T(-10, 3, 36, <Stand f={P.ocker.grund} ware={[P.ocker.licht, P.gruen.licht, P.rot.licht]} saat={4} b={42} />), T(146, 2, 30, <Bank b={34} />), T(-58, 26, 60, <NurTag>{L(-14, 0, 2, { last: 'tasche' })}<Kind x={0} y={2} i={3} spiegel /></NurTag>), G('ballons', 60, 30, s), T(-196, 28, 40, <><Bank b={34} /><NurTag>{L(-7, 0, 4, { pose: 'sitzt' })}{L(8, 0, 0, { pose: 'sitzt', spiegel: true })}</NurTag></>), T(190, 30, 60, <NurTag>{L(-10, 0, 5, { last: 'korb' })}{L(12, 2, 1, { spiegel: true, pose: 'winkt' })}</NurTag>), Nacht('staendchen', 70, 32, s)],
  tribuene: (s) => [T(-254, 5, 60, <Tribuene saat={s} />), T(-108, 4, 34, <><Fl d={re(-14, -34, 2, 36) + re(12, -34, 2, 36)} f={EISEN.schatten} /><Fl d={re(-20, -44, 40, 20)} f={N.dunkel} /><Fl d={re(-16, -40, 14, 12) + re(2, -40, 14, 12)} f={P.petrol.schatten} /><Fl d="M-11 -38h5v8h-2v-6h-3zM6 -38h7v2h-5v1.500h5v4.500h-7v-1.800h5v-1.200h-5z" f={LAMPE} /></>), T(118, 4, 40, <><Fl d={re(-10, -14, 20, 15)} f={P.blau.grund} /><Fl d={re(-10, -14, 20, 4)} f={N.weiss} /><Fl d={re(-10, -14, 3, 15)} f={P.blau.schatten} /><NurTag><Kind x={18} i={2} /></NurTag></>), T(258, 4, 60, <><Li d="M-30 0v-7h9v7M-14 0v-7h9v7M2 0v-7h9v7M18 0v-7h9v7" f={EISEN.licht} b={1.100} />{an(-18, 0, <Fahrrad f={P.rot.grund} />)}{an(14, 1, <Fahrrad f={P.petrol.grund} />)}</>)],
  leseteich: (s) => [B(0, 0, 300, <Pfad saat={s} p={[[-280, 2, 5], [-130, 3, 8], [0, 2, 8], [150, 3, 8], [280, 2, 5]]} />), T(-196, 2, 46, <Schattenbaum h={54} b={54} saat={s} />), T(-132, 2, 46, <Schattenbaum h={50} b={50} saat={s + 4} s={LAUB_WARM} />), T(-164, 3, 40, <Haengematte i={2} />), T(-88, 4, 26, <Regal />), T(-58, 5, 14, <NurTag><Kind x={0} i={3} pose="winkt" spiegel /></NurTag>), T(110, 4, 40, <><Bank b={34} /><NurTag>{L(-5, 0, 3, { pose: 'sitzt' })}</NurTag></>), T(176, 3, 60, <Hecke b={84} saat={s} />)],
  /* Vorort und Land: ganze Wiese */
  spielplatz: (s) => [B(-10, 30, 190, <Hof art="sand" b={250} h={30} saat={s} />), B(0, 0, 330, <Pfad saat={s} p={[[-306, -21, 19], [-272, 13.2, 13], [-216, 23.2, 13], [-120, 27.2, 14]]} />), T(-206, 24, 56, <Schattenbaum h={64} b={70} saat={s} frucht={P.ocker.licht} />), T(-176, 30, 30, <><Bank b={34} /><NurTag>{L(5, 0, 1, { pose: 'sitzt' })}</NurTag></>), D('spielplatz', -84, 28, 3), D('spielplatz', 12, 26, 5), D('spielplatz', 82, 38, 1), T(166, 12, 70, <Bambuszaun x0={-34} x1={60} h={13} saat={s} />), T(-20, 7, 100, <Hecke b={150} h={7} saat={s} />), T(156, 32, 40, <Schattenbaum h={50} b={52} saat={s + 5} s={LAUB_KUEHL} />), Nacht('hundeschlaf', -30, 34, s)],
  picknickpark: (s) => [B(0, 0, 330, <Pfad saat={s} p={[[-320, 33.2, 7], [-170, 21.2, 12], [-20, 17.2, 14], [110, 23.2, 13], [214, 24.2, 13], [262, -2, 18]]} />), T(-160, 6, 80, <Hecke b={128} saat={s} bluete={P.rot.licht} />), T(-92, 20, 70, <Schattenbaum h={72} b={84} saat={s} frucht={P.rot.licht} />), T(-60, 40, 66, <NurTag><Picknick s={s} /></NurTag>), T(130, 24, 60, <Laube saat={s} b={76} kind={<><Tisch b={42} /><NurTag>{L(-27, 1, 2, { pose: 'sitzt' })}{L(28, 1, 5, { pose: 'sitzt', spiegel: true })}</NurTag><Fl d="M-9 -13q4 -5 8 0zM5 -13v-5h5v5z" f={P.rot.licht} /></>} />), T(56, 38, 26, <NurTag><Kind x={-6} i={4} pose="winkt" /><Hund f={P.creme.schatten} /></NurTag>), T(220, 38, 50, <Busch b={40} h={18} saat={s} bluete={P.ocker.licht} />), Nacht('grill', 30, 34, s)],
  gemuesegarten: (s) => [B(0, 0, 330, <Pfad saat={s} p={[[-262, -2, 18], [-228, 16.3, 12], [-176, 20.3, 13], [-124, 25.3, 15], [-96, 31.3, 9]]} />), T(10, 26, 160, <Beete b={210} reihen={4} saat={s} />), T(6, 11, 140, <Bambuszaun x0={-118} x1={122} h={13} saat={s} />), T(-176, 24, 56, <Laube saat={s} b={56} h={42} kind={<><Fl d="M-18 0v-10h13v10zM-4 0v-8h11v8zM-15 -10v-7h11v7z" f={BAMBUS.grund} /><Fl d="M-18 -10h13v1.600h-13zM-4 -8h11v1.600h-11zM-15 -17h11v1.600h-11z" f={BAMBUS.kante} /><Fl d="M-14 -17q4 -4 9 0z" f={P.rot.licht} /></>} />), T(-126, 38, 20, <NurTag>{L(0, 0, 0, { last: 'korb' })}</NurTag>), T(60, 30, 22, <NurTag>{L(0, 0, 2, { pose: 'geht' })}</NurTag>), D('wasserstelle', 178, 26, s), T(228, 22, 44, <><Banane h={50} saat={s} />{an(18, 4, <Banane h={40} saat={s + 2} />)}</>), Nacht('balut', -90, 40, s)],
  gefluegelhof: (s) => [B(-20, 30, 190, <Hof b={260} h={26} saat={s} />), T(-126, 24, 50, <Huehnerstall />), T(-20, 10, 180, <Bambuszaun x0={-150} x1={140} h={13} saat={s} />), T(74, 32, 66, <Tuempel b={96} h={17} saat={s} />), T(74, 32, 60, <><Ente x={-22} y={0} wasser /><Ente x={4} y={3} wasser spiegel /><Ente x={24} y={-2} wasser f={P.ocker.licht} /></>), T(-56, 34, 60, <>{([[-24, 0, 0], [-6, 5, 1], [16, -2, 0], [30, 5, 0]] as const).map(([x, y, h], i) => <g key={i}>{an(x, y, <Huhn hahn={!!h} f={i % 2 ? P.terra.grund : N.weiss} spiegel={i > 1} />)}</g>)}<NurTag>{L(-44, 2, 3, { last: 'korb' })}</NurTag><Fl d={reihe(16, (i) => re(-20 + zufall(s + i) * 50, 2 + zufall(s + i * 3) * 7, 1.200, 0.800)).join('')} f={P.ocker.licht} /></>), T(184, 22, 60, <Schattenbaum h={62} b={66} saat={s} frucht={P.ocker.licht} />), T(-218, 24, 44, <><Banane h={52} saat={s} />{an(20, 3, <Banane h={42} saat={s + 1} />)}</>), Nacht('hundeschlaf', 0, 42, s)],
  pausenhof: (s) => [B(0, 0, 330, <Pfad art="kies" saat={s} p={[[-300, 30.6, 8], [-170, 24.6, 14], [0, 24.6, 20], [150, 20.6, 14], [218, 22.6, 14], [262, -2, 18]]} />), T(-190, 5, 70, <Hecke b={118} saat={s} />), T(-128, 20, 56, <Schattenbaum h={64} b={70} saat={s} />), T(-92, 32, 46, <><Stamm b={52} /><NurTag><Kind x={-15} y={-1} i={1} pose="sitzt" /><Kind x={0} y={-1} i={4} pose="sitzt" /><Kind x={15} y={-1} i={2} pose="sitzt" spiegel /></NurTag></>), G('eiswagen', 18, 27, s), T(116, 24, 60, <><Li d="M-30 0v-7h9v7M-14 0v-7h9v7M2 0v-7h9v7M18 0v-7h9v7" f={EISEN.licht} b={1.100} />{an(-20, 0, <Fahrrad f={P.gruen.grund} />)}{an(12, 1, <Fahrrad f={P.blau.grund} />)}</>), T(262, 24, 56, <Schattenbaum h={56} b={60} saat={s + 4} s={LAUB_WARM} />), Nacht('brettspiel', 10, 30, s)],
  bambuswerkstatt: (s) => [B(-10, 30, 180, <Hof b={250} h={24} saat={s} />), B(0, 0, 330, <Pfad saat={s} p={[[96, 29.2, 14], [176, 23.2, 13], [232, 13.2, 13], [262, -21, 19]]} />), T(-70, 24, 66, <Laube saat={s} b={86} h={48} kind={<><Tisch b={46} /><Li d="M-26 -15h52M-20 -17h44" f={BAMBUS.licht} b={2.200} /><NurTag>{L(-14, -5, 0, { halb: true })}</NurTag></>} />), T(-168, 26, 60, DINGE.bambusstapel.bild(s)), T(18, 32, 50, <>{[0, 26].map((x, i) => <g key={x} transform={`translate(${x} ${i * 3})`}><Li d="M-7 0v-20M-7 -9h14v9M-7 0v-9M7 -9v9" f={BAMBUS.schatten} b={2} /><Li d="M-7 -20q4 2 5 0M-7 -9.500h14M-6 -14h3M-6 -17h3" f={BAMBUS.licht} b={1.500} /></g>)}<NurTag>{L(48, 2, 2, { pose: 'geht', spiegel: true })}</NurTag></>), T(156, 22, 60, <Schattenbaum h={66} b={72} saat={s} />), T(-226, 20, 40, <Busch b={46} h={24} saat={s} s={LAUB_WARM} />), Nacht('balut', 60, 34, s)],
  obstgarten: (s) => [B(0, 0, 330, <Pfad saat={s} p={[[-300, -2, 18], [-230, 23.2, 12], [-60, 31.2, 13], [90, 29.2, 13], [250, 35.2, 8]]} />), ...[-226, -120, 118, 214].map((x, i) => T(x, i % 2 ? 16 : 22, 54, <Schattenbaum h={60} b={62} saat={s + i * 4} frucht={[P.ocker.licht, P.ocker.licht, P.rot.licht, P.ocker.licht][i]} s={i % 2 ? LAUB : LAUB_WARM} />)), T(-14, 23, 54, <><Li d="M-6 2l5 -44M6 2l-1 -44" f={BAMBUS.licht} b={1.600} /></>), T(-14, 20, 44, <Schattenbaum h={66} b={76} saat={s + 9} frucht={P.ocker.licht} />), T(-40, 34, 44, DINGE.mangokisten.bild()), T(30, 36, 26, <NurTag>{L(-6, 0, 0, { last: 'korb' })}{L(12, 3, 3, { spiegel: true })}</NurTag>), T(170, 40, 40, DINGE.huehner.bild(s)), Nacht('karaoke', 60, 34, s)],
  musikpavillon,
  maltisch: (s) => [B(0, 32, 180, <Hof b={230} h={24} saat={s} />), B(0, 0, 330, <Pfad saat={s} p={[[-270, -2, 18], [-216, 24.2, 12], [-110, 28.2, 14]]} />), T(-26, 24, 90, <><Li d="M-62 2v-46M62 2v-46" f={HOLZ.schatten} b={2} /><Fl d="M-66 -44q66 9 132 0l-8 -6q-58 6 -116 0z" f={P.ocker.licht} /><Fl d="M-66 -44q66 9 132 0v2.500q-66 9 -132 0z" f={P.ocker.schatten} />{[-30, 26].map((x, i) => <g key={x}>{an(x, 4, <Tisch b={42} f={[P.petrol.licht, P.rot.licht][i]} />)}<Fl d={`M${x - 14} -9v-5h4v5zM${x - 8} -9v-4h4v4zM${x + 10} -9v-5h4v5z`} f={[P.rot.grund, P.blau.grund][i]} /><Fl d={`M${x - 1} -10q-1 -8 5 -8.500q6 0.500 5 8.500q-5 3 -10 0z`} f={[P.ocker.licht, N.weiss][i]} /><Li d={`M${x + 1.500} -14.500h1.500M${x + 5.500} -14.500h1.500M${x + 2} -11.500q2.500 1.500 4.500 0`} f={N.dunkel} b={0.7} /></g>)}<NurTag><Kind x={-46} y={6} i={1} pose="sitzt" /><Kind x={-6} y={6} i={3} pose="sitzt" spiegel /><Kind x={8} y={6} i={5} pose="sitzt" /><Kind x={47} y={6} i={0} pose="winkt" spiegel /></NurTag></>), T(-172, 24, 56, <Schattenbaum h={64} b={70} saat={s} />), T(130, 18, 80, <><Bambuszaun x0={-40} x1={64} h={14} saat={s} />{[-20, 8, 36].map((x, i) => <g key={x} transform={`translate(${x} -12)`}><Fl d="M-6 -6q6 -4 12 0q0 11 -6 13q-6 -2 -6 -13z" f={[P.rot.licht, P.ocker.licht, P.petrol.licht][i]} /><Fl d="M-3.500 -3h2.600v2h-2.600zM1 -3h2.600v2h-2.600zM-2.500 2q2.500 2 5 0z" f={N.dunkel} /></g>)}</>), T(212, 28, 44, <Busch b={42} h={20} saat={s} bluete={P.rot.licht} />), Nacht('karaoke', 40, 36, s)],
  fussballwiese: (s) => [B(0, 28, 220, <><Hof b={330} h={25} saat={s} /><Li d="M-150 -9H128L146 13H-162zM-8 -9.500V13" f={N.weiss} b={1} /><ellipse cx="-8" cy="2" rx="21" ry="6" fill="none" stroke={N.weiss} strokeWidth="1" /></>), T(-152, 30, 30, <Tor />), T(138, 30, 30, <Tor spiegel />), T(-8, 28, 130, <NurTag><Kind x={-92} y={0} i={1} pose="winkt" /><Kind x={-38} y={6} i={3} /><Kind x={-12} y={-1} i={5} spiegel /><Kind x={34} y={7} i={0} /><Kind x={76} y={0} i={4} pose="winkt" spiegel /><circle cx="6" cy="4" r="2.600" fill={N.weiss} /><Fl d="M4.500 3.500l1.500 -1l1.500 1l-0.600 1.600h-1.800z" f={N.dunkel} /></NurTag>), T(-60, 9, 60, <><Stamm b={56} /><NurTag>{L(-14, -1, 2, { pose: 'sitzt' })}{L(8, -1, 0, { pose: 'sitzt' })}</NurTag></>), T(-224, 20, 56, <Schattenbaum h={66} b={70} saat={s} />), T(216, 18, 44, <Palme h={62} neig={-7} saat={s} />), Nacht('hundeschlaf', 0, 30, s)],
  /* auf gepflastertem Platz: Konzert ohne Wiesenweg */
  platzkonzert: (s) => musikpavillon(s).filter((t) => t.y > -90 && t.x < 240),
  /* am Feldrand: schmale Szenen direkt an der Straße */
  feldlager: (s) => [T(-150, 5, 56, <Laube b={58} h={40} saat={s} kind={DINGE.reissaecke.bild(s)} />), T(-92, 6, 20, <NurTag>{L(0, 0, 0, { last: 'korb' })}</NurTag>), T(170, 4, 100, <Gartenstueck b={124} saat={s} />)],
  blumenstand: (s) => [T(-146, 5, 60, <Stand f={P.rot.grund} ware={[P.rot.licht, N.weiss, P.ocker.licht]} saat={s} />), T(-106, 6, 20, <NurTag>{L(0, 0, 1, { last: 'tasche', spiegel: true })}</NurTag>), B(-196, 0, 50, <Pfad saat={s + 7} p={[[3, -17, 19], [2, -4, 14], [0, 6, 12], [6, 16, 11], [40, 20, 10], [84, 17, 8]]} />), T(-196, 5, 30, <Rankbogen saat={s} />), T(156, 4, 100, <Gartenstueck b={140} saat={s} bluete={mische(P.rot.licht, P.blau.licht, 0.5)} />)],
  ziegenhirt: (s) => [T(-206, 5, 30, <Busch b={34} h={18} saat={s + 2} s={LAUB} />), T(-74, 5, 30, <Busch b={30} h={15} saat={s + 5} s={LAUB_WARM} />), T(-140, 4, 90, <Bambuszaun x0={-62} x1={62} h={12} saat={s} />), T(-140, 8, 70, <><g transform="translate(-26 0)"><Ziege /></g><g transform="translate(6 1)"><Ziege spiegel /></g><NurTag><Kind x={34} i={1} /></NurTag></>), T(186, 2, 50, <Schattenbaum h={52} b={56} saat={s} s={LAUB_WARM} />)],
  bananenhain: (s) => [T(-176, 4, 80, <>{[-44, -20, 6, 30].map((x, i) => <g key={x}>{an(x, i % 2 ? 2 : -1, <Banane h={44 + (i % 3) * 6} saat={s + i} />)}</g>)}</>), T(-116, 6, 30, <><Fl d="M-9 0v-8h18v8z" f={BAMBUS.grund} /><Fl d="M-10 -9h20v2h-20z" f={BAMBUS.kante} /><Fl d="M-7 -9q3 -6 6 -5q4 -2 8 5z" f={P.ocker.licht} /><NurTag>{L(18, 0, 2, { spiegel: true })}</NurTag></>), T(160, 4, 46, DINGE.wasserstelle.bild(s))],
  rastbaum: (s) => [T(-150, 3, 60, <Schattenbaum h={54} b={64} saat={s} frucht={P.ocker.licht} />), T(-118, 6, 40, <><Stamm b={40} /><NurTag>{L(-8, -1, 0, { pose: 'sitzt' })}{L(9, -1, 3, { pose: 'sitzt', spiegel: true })}</NurTag></>), T(170, 4, 60, DINGE.brennholz.bild(s)), T(206, 6, 24, <Huhn f={P.terra.grund} />)],
  bueffelrast: (s) => [T(156, 7, 60, <><Carabao spiegel /><NurTag>{L(-44, 0, 3, { pose: 'winkt' })}</NurTag></>), T(204, 3, 40, <Palme h={56} neig={7} saat={s} />), T(-160, 4, 90, <Hecke b={110} h={7} saat={s} bluete={P.rot.licht} />)],
  nichts: () => [],
  kokoslager: (s) => [T(-176, 3, 44, <Palme h={58} neig={-6} saat={s} />), T(-140, 6, 60, DINGE.kokos.bild(s)), T(-104, 6, 20, <NurTag>{L(0, 0, 4, { spiegel: true })}</NurTag>), T(168, 4, 90, <Gartenstueck b={104} saat={s} />)],
} satisfies Record<string, Vorderszene>
export type Vorderbild = keyof typeof VORDERSZENEN

/** Ruhige Stücke zwischen zwei Szenen: eine Baumgruppe, ein paar Steine, hohes Gras */
const RUHE: Vorderszene[] = [
  (s) => [T(-26, 18, 50, <Schattenbaum h={58} b={62} saat={s} />), T(24, 28, 40, <Busch b={34} h={16} saat={s} />)],
  (s) => [T(0, 24, 60, DINGE.wild.bild(s))],
  (s) => [T(-14, 22, 40, <Palme h={62} neig={-8} saat={s} />), T(16, 27, 40, <Palme h={48} neig={7} saat={s + 2} />)],
  (s) => [T(0, 26, 60, DINGE.findlinge.bild(s))],
  (s) => [T(-20, 26, 40, <Busch b={44} h={22} saat={s} s={LAUB_WARM} />), T(18, 20, 40, <Schattenbaum h={50} b={50} saat={s + 3} s={LAUB_KUEHL} />)],
]

/** Wer weiter vorn steht, wird später gezeichnet */
const reihenfolge = (l: Teil[]) => [...l].sort((p, q) => p.y - q.y)
interface Halt { x: number; saat: number; vorne?: Vorderbild; prov: number; ufer: unknown }
interface Kante { kante: (x: number) => number; g: number[]; sand: (x: number) => number }
/** `teil`: Szenen auf der Wiese liegen vor allem, was am Feldrand steht */
export function Vorderszenen({ halte, v, von, bis }: { halte: Halt[]; v: Kante; von: number; bis: number }) {
  const nah = (x: number, b: number) => x + b > von && x - b < bis
  const trocken = (x: number) => [-60, -30, 0, 30, 60].every((d) => v.kante(x + d) > 46 && v.sand(x + d) < 0.1)
  return (
    <g data-ding>
      {halte.map((h, i) => h.vorne && nah(h.x, 420) && <g key={`v${i}`} transform={`translate(${z(h.x)} 0)`}>{reihenfolge(VORDERSZENEN[h.vorne](h.saat)).map((t, k) => nah(h.x + t.x, t.b + 8) && <g key={k}>{t.bild}</g>)}</g>)}
      {halte.map((h, i) => { const x = v.g[i]; const n = halte[i + 1]; if (x === undefined || !h.vorne || !n?.vorne || !nah(x, 110) || !trocken(x)) return null; return <g key={`r${i}`} transform={`translate(${z(x)} 0)`}>{RUHE[(i * 2 + halte.length) % RUHE.length](h.saat + 2).map((t, k) => <g key={k}>{t.bild}</g>)}</g> })}
    </g>
  )
}

/** Welche Szene zu welcher Station gehört; auf einer Linie jede nur einmal */
export const VORNE: Record<string, Vorderbild> = {
  Jaro: 'blumenmarkt', Molo: 'teichpromenade', 'Schule Molo': 'gaertnerei', 'La Paz': 'marktallee', 'Schule La Paz': 'tribuene', 'Schule La Paz 2': 'leseteich',
  Pavia: 'carroza', 'Schule Pavia': 'spielplatz', 'Santa Barbara': 'picknickpark', Cabatuan: 'gemuesegarten', 'Schule Cabatuan': 'gefluegelhof', Janiuay: 'blumenstand', 'Schule Janiuay': 'pausenhof',
  'San Lorenzo': 'ziegenhirt',
  Talisay: 'obstgarten', Silay: 'musikpavillon', Bago: 'feldlager', 'Schule Silay': 'maltisch', 'Schule Kabankalan': 'kokoslager',
  'Schule Pan-ay': 'fussballwiese', 'Pan-ay': 'bueffelrast', Sigma: 'platzkonzert', Dao: 'bananenhain', Mambusao: 'gaertnerei', Tapaz: 'rastbaum',
  'Barotac Nuevo': 'leseteich', Dingle: 'bueffelrast', Anilao: 'feldlager', 'San Dionisio': 'rastbaum', Sara: 'platzkonzert',
}
/** Felder ohne eigenen Eintrag bekommen der Reihe nach eine Szene am Feldrand */
export const AM_FELDRAND: Vorderbild[] = ['rastbaum', 'feldlager', 'bananenhain', 'ziegenhirt', 'kokoslager', 'bueffelrast', 'gaertnerei']
