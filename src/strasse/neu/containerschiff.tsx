// PANAY STAR in Lapuz: Containerschiff, rund 900 lang. Es liegt still am Kai (so große Schiffe bewegen sich im Hafen kaum) und reicht über mehrere
// Uferabschnitte; jeder Abschnitt zeichnet nur, was in ihm liegt (`von`, `bis`). x = Abstand von der Mitte des Halts, y = 0 ist die Wasserlinie.
import { useId, type ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { EISEN, Fl, HOLZ, LAMPE, Li, re, reihe, stufen, Text, z, zufall } from '../bauten/teile'
import { Anker, Bordwand, Doppelpoller, Fenster, GLAS, Inseln, Lichtspiegel, Luefter, Marken, Matrose, Reling, Rettungsboot, Rost, Rumpfspiegel, Saumlinie, Signalmast, Trosse, Wasserpass, WEISS } from './schiffsteile'
import { Fahne } from './provinz'
import { NurNacht, NurTag } from './spaet'

const RUMPF = stufen(ton(P.blau.schatten, -0.05, 0.95))
const O = stufen(P.ocker.grund)
const W = WEISS
const DECK = -44
/** Umriss der Bordwand: schräges Heck, langer gerader Rumpf, höhere Back, weit ausladender Bug, Wulst an der Wasserlinie */
const UMRISS = `M-306 -51H-246L-240 ${DECK}H508L514 -57Q566 -59 606 -70Q600 -44 582 -24Q572 -11 569 -4Q576 -4 577 0Q576 3 566 3H-286Q-297 -14 -300 -30Z`

/* ---------------- Container ---------------- */
type Kiste = { x: number; y: number; b: number; f: string; n: number }
const FARBE = [P.terra.grund, P.petrol.grund, ton(P.creme.schatten, 0.05), P.blau.licht, P.gruen.grund, P.ocker.grund, P.rot.grund]
const H = 17
/** Alle Container einer Bucht, je Farbe ein Pfad: Wellen, Rahmen, Eckbeschläge, Kantenlicht, Staub und Rost */
function Stapel({ l }: { l: Kiste[] }) {
  const farben = [...new Set(l.map((k) => k.f))]
  return (
    <g>
      {farben.map((f) => {
        const s = stufen(f)
        const k = l.filter((q) => q.f === f)
        const rippe = (dx: number, w: number) => k.map((q) => reihe(Math.floor((q.b - 4) / 2.9), (i) => re(q.x + 2.6 + i * 2.9 + dx, q.y - H + 2, w, H - 4)).join('')).join('')
        return (
          <g key={f}>
            <Fl d={k.map((q) => re(q.x, q.y - H, q.b, H)).join('')} f={s.grund} />
            <Fl d={rippe(0, 1.3)} f={s.schatten} /><Fl d={rippe(1.3, 0.5)} f={s.licht} />
            <Fl d={k.map((q) => re(q.x, q.y - H, q.b, 1.5) + re(q.x + q.b - 1.3, q.y - H, 1.3, H)).join('')} f={s.kante} />
            <Fl d={k.map((q) => re(q.x, q.y - 1.7, q.b, 1.7) + re(q.x, q.y - H + 1.5, 1.5, H - 1.5)).join('')} f={s.tief} />
            <Fl d={k.map((q) => [[0, -H], [q.b - 2, -H], [0, -2], [q.b - 2, -2]].map(([a, c]) => re(q.x + a, q.y + c, 2, 2)).join('')).join('')} f={s.dunkel} />
          </g>
        )
      })}
      {/* Zeichen der (erfundenen) Reedereien: Stern, Welle, Balken, Schriftzug */}
      {l.map((q) => {
        const m = q.x + q.b / 2
        const y = q.y - H / 2
        const hell = q.f === FARBE[2] ? P.blau.grund : N.weiss
        if (q.n === 1) return <g key={`${q.x}|${q.y}`}><Fl d={re(m - 20, y - 5, 40, 10)} f={q.f} /><Text x={m} y={y + 2.5} g={7} f={hell} t="VISAYAN" /></g>
        if (q.n === 2) return <g key={`${q.x}|${q.y}`}><Fl d={re(m - 15, y - 5, 30, 10)} f={q.f} /><Text x={m} y={y + 2.5} g={7} f={hell} t="PANAY" /></g>
        if (q.n === 3) return <Fl key={`${q.x}|${q.y}`} d={`M${z(q.x + 7)} ${z(y - 5)}l1.500 3.400l3.700 0.300l-2.800 2.400l0.900 3.600l-3.300 -2l-3.300 2l0.900 -3.600l-2.800 -2.400l3.700 -0.300z`} f={hell} />
        if (q.n === 4) return <Fl key={`${q.x}|${q.y}`} d={`M${z(q.x + q.b - 20)} ${z(y - 1)}q3.500 -4 7 0t7 0v3q-3.500 4 -7 0t-7 0z`} f={hell} />
        return null
      })}
      <Rost l={l.filter((q) => zufall(q.x * 0.7 + q.y) > 0.45).map((q) => [q.x + 4 + zufall(q.x + q.y * 2) * (q.b - 14), q.y - H + 1.5, 4, 6 + zufall(q.y) * 5])} o={0.5} />
      {/* Schatten der oberen auf die unteren, Fuge zwischen den Lagen */}
      <Fl d={l.map((q) => re(q.x, q.y - 0.3, q.b, 1.1)).join('')} f={N.dunkel} o={0.45} />
    </g>
  )
}
/** Bucht: Lagen von unten nach oben; 2 = ein langer, [a, b] = zwei kurze, null = leer. Zahl = Farbe + 10 × Zeichen */
type Lage = number | [number | null, number | null]
const bucht = (x: number, lagen: Lage[]): Kiste[] =>
  lagen.flatMap((l, r) => {
    const y = DECK - 5 - r * H
    const k = (n: number, dx: number, b: number): Kiste => ({ x: x + dx, y, b, f: FARBE[n % 10], n: Math.floor(n / 10) })
    return typeof l === 'number' ? [k(l, 0, 79)] : [l[0] === null ? null : k(l[0], 0, 39), l[1] === null ? null : k(l[1], 40, 39)].filter((q) => q !== null)
  })
const BUCHTEN: [number, Lage[]][] = [
  [-140, [10, [1, 35], 43]],
  [-54, [[35, 4], 11]],
  [32, [23, [0, 31], [6, null]]],
  [144, [[5, 1]]],
  [230, [44, 20]],
  [316, [[2, 6], 11, 30]],
  [428, [35, [4, null]]],
]
/** Laschbrücke zwischen zwei Buchten */
const Laschen = ({ x, n }: { x: number; n: number }) => <><Fl d={re(x, DECK - 5 - n * H - 3, 1.4, n * H + 8) + re(x + 3.2, DECK - 5 - n * H - 3, 1.4, n * H + 8)} f={EISEN.licht} /><Li d={reihe(n, (r) => `M${x} ${DECK - 6 - r * H}l4.600 ${-H + 2}M${x + 4.6} ${DECK - 6 - r * H}l-4.600 ${-H + 2}`).join('')} f={EISEN.grund} b={0.7} /><Fl d={reihe(n + 1, (r) => re(x - 1, DECK - 5 - r * H - 1, 6.6, 1.2)).join('')} f={EISEN.kante} /></>

/* ---------------- Bordkran ---------------- */
function Kran({ x, zx, zy, last }: { x: number; zx: number; zy: number; last?: ReactNode }) {
  const [ax, ay] = [x + 7, -94]
  const l = Math.hypot(zx - ax, zy - ay)
  const p = (t: number, q: number) => { const w = q * (3.6 - 2.4 * t); return `${z(ax + (zx - ax) * t - ((zy - ay) / l) * w)} ${z(ay + (zy - ay) * t + ((zx - ax) / l) * w)}` }
  const n = Math.round(l / 9)
  return (
    <g>
      <Fl d={re(x - 9, DECK - 7, 18, 7)} f={W.schatten} /><Fl d={re(x - 9, DECK - 7, 18, 1.2)} f={W.kante} />
      <Fl d={`M${x - 5.500} ${DECK - 7}L${x - 4.500} -86h9L${x + 5.500} ${DECK - 7}z`} f={O.grund} /><Fl d={`M${x - 5.500} ${DECK - 7}L${x - 4.500} -86h3L${x - 1.800} ${DECK - 7}z`} f={O.schatten} /><Fl d={`M${x + 3.400} ${DECK - 7}L${x + 2.800} -86h1.700L${x + 5.500} ${DECK - 7}z`} f={O.kante} />
      <Li d={reihe(4, (i) => `M${x - 6.8} ${DECK - 11 - i * 7}h2.600`).join('') + `M${x - 6.8} ${DECK - 7}v-28M${x - 5} ${DECK - 7}v-28`} f={EISEN.licht} b={0.6} />
      <Fl d={re(x - 8, -88, 16, 2.6)} f={EISEN.grund} />
      {/* Seile zur Auslegerspitze, Bock */}
      <Li d={`M${x - 5} -104L${x - 7} -118L${x + 4} -104`} f={O.schatten} b={2} /><Li d={`M${x - 7} -118L${zx} ${zy}M${x - 7} -116.500L${z(ax + (zx - ax) * 0.62)} ${z(ay + (zy - ay) * 0.62)}`} f={EISEN.grund} b={0.7} />
      <Li d={reihe(n + 1, (i) => `${i ? 'L' : 'M'}${p(i / n, i % 2 ? 1 : -1)}`).join('')} f={O.schatten} b={1} /><Li d={`M${p(0, 1)}L${p(1, 1)}`} f={O.schatten} b={1.900} /><Li d={`M${p(0, -1)}L${p(1, -1)}`} f={O.licht} b={1.900} />
      {/* Führerhaus */}
      <Fl d={`M${x - 9} -105h15l3 4v13h-18z`} f={O.grund} /><Fl d={re(x - 9, -105, 4.6, 17)} f={O.schatten} /><Fl d={`M${x + 1.500} -102.500h4l2 3v5h-6z`} f={GLAS} /><Fl d={`M${x + 3} -102.500h1.400l-1.600 8h-1.300v-1z`} f={N.glas} o={0.8} /><Fl d={re(x - 10, -106.6, 17, 1.8)} f={O.kante} /><Fl d={reihe(3, (i) => re(x - 7.6, -100 + i * 2.6, 5, 1.1)).join('')} f={O.tief} />
      <circle cx={zx} cy={zy} r="2.300" fill={EISEN.grund} /><circle cx={zx} cy={zy} r="0.900" fill={O.licht} />
      {last}
      <NurNacht><circle cx={x + 9} cy={-85} r="1.700" fill={LAMPE} /><circle cx={x - 8} cy={-85} r="1.400" fill={LAMPE} /><circle cx={zx} cy={zy - 3} r="1.300" fill={P.rot.licht} /></NurNacht>
    </g>
  )
}

/* ---------------- Aufbau ---------------- */
function Aufbau() {
  const [l, r, dh] = [-218, -150, 11.6]
  const b = r - l
  const oben = DECK - 6 * dh // Brückendeck
  return (
    <g>
      {/* Schornstein mit Stern, dahinter Lüfter */}
      <Luefter x={-243} y={DECK} h={13} /><Luefter x={-249} y={-51} h={9} />
      <Fl d={`M-241 ${DECK}V-112l3 -5h15V${DECK}z`} f={P.ocker.grund} /><Fl d={`M-241 ${DECK}V-112l3 -5h3.400V${DECK}z`} f={O.schatten} /><Fl d={re(-226, -117, 3, 73)} f={O.licht} /><Fl d="M-241 -104h18v13h-18z" f={P.rot.grund} /><Fl d="M-241 -104h6v13h-6z" f={P.rot.schatten} /><Fl d="M-231.500 -103l1.500 3.600l3.800 0.300l-2.900 2.500l0.900 3.700l-3.300 -2l-3.300 2l0.900 -3.700l-2.900 -2.500l3.800 -0.300z" f={N.weiss} />
      <Fl d="M-242 -119h20v4h-20z" f={EISEN.tief} /><Fl d="M-239 -124h3.400v6h-3.400zM-233.500 -126h4v8h-4zM-227.500 -123h3v5h-3z" f={EISEN.grund} /><Li d={`M-236 -89V${DECK}M-234 -89V${DECK}` + reihe(8, (i) => `M-236 ${-85 + i * 5}h2`).join('')} f={EISEN.grund} b={0.5} />
      <Rost l={[[-231, -114, 4, 8], [-226.500, -89, 3, 12]]} />
      {/* Kern des Hauses: Schattenkante links, Licht rechts */}
      <Fl d={re(l, oben, b, -oben + DECK)} f={W.grund} /><Fl d={re(l, oben, 13, -oben + DECK)} f={W.schatten} /><Fl d={re(r - 2.6, oben, 2.6, -oben + DECK)} f={W.kante} />
      {/* Fenster je Deck: Kabinen, Messe, Türen */}
      <Fenster saat={5} l={reihe(5, (d) => reihe(d === 0 ? 3 : 5, (i): [number, number, number, number] => [-200 + i * (d === 0 ? 15 : 10), DECK - (d + 1) * dh + 3.6, d === 0 ? 5.5 : 4.4, 4])).flat()} />
      <Fl d={re(-211.5, DECK - 9, 5, 9) + re(-157.5, DECK - 9, 5, 9) + re(-211.5, DECK - 3 * dh + 2.6, 5, 9) + re(-157.5, DECK - 2 * dh + 2.6, 5, 9)} f={P.blau.grund} /><Fl d={re(-211.5, DECK - 9, 1.6, 9) + re(-157.5, DECK - 9, 1.6, 9)} f={P.blau.schatten} />
      {/* Decks: Kante hell, darunter Schatten; Außentreppe im Zickzack links */}
      {reihe(5, (d) => { const y = DECK - (d + 1) * dh; return <g key={d}><Fl d={re(l - 5, y - 0.4, b + 8, 1.7)} f={W.kante} /><Fl d={re(l, y + 1.3, b, 1.9)} f={W.tief} /><Fl d={re(l, y + 3.2, 13, 1.2)} f={W.tief} o={0.6} /></g> })}
      <Reling an={[[l - 5, DECK - dh], [r + 3, DECK - dh]]} h={4} schritt={5} b={0.5} /><Reling an={[[l - 5, DECK - 3 * dh], [r + 3, DECK - 3 * dh]]} h={4} schritt={5} b={0.5} /><Reling an={[[l - 5, DECK - 5 * dh], [r + 3, DECK - 5 * dh]]} h={4} schritt={5} b={0.5} />
      <Li d={reihe(5, (d) => (d % 2 ? `M${l - 4} ${z(DECK - (d + 1) * dh)}l11 ${dh}` : `M${l + 7} ${z(DECK - (d + 1) * dh)}l-11 ${dh}`)).join('')} f={W.tief} b={1.500} /><Li d={reihe(5, (d) => (d % 2 ? `M${l - 4} ${z(DECK - (d + 1) * dh - 3)}l11 ${dh}` : `M${l + 7} ${z(DECK - (d + 1) * dh - 3)}l-11 ${dh}`)).join('')} f={W.kante} b={0.5} />
      {/* Brücke: Nocken zu beiden Seiten, schräge Fensterreihe */}
      <Fl d={`M${l - 11} ${z(oben)}h${b + 23}v-5.500h${-b - 23}z`} f={W.licht} /><Fl d={`M${l - 11} ${z(oben)}h${b + 23}v1.900h${-b - 23}z`} f={W.tief} /><Fl d={re(l - 11, oben - 5.6, 11, 5.6)} f={W.schatten} />
      <Fl d={`M${l + 6} ${z(oben - 5)}l-2 -11.500H${r + 2}l-3 11.500z`} f={W.grund} /><Fl d={`M${l + 6} ${z(oben - 5)}l-2 -11.500h11l1 11.500z`} f={W.schatten} />
      <Fl d={`M${l + 9} ${z(oben - 6)}l-1 -8H${r + 0.500}l-2 8z`} f={GLAS} /><NurNacht><Fl d={`M${l + 9} ${z(oben - 6)}l-1 -8H${r + 0.500}l-2 8z`} f={mische(P.petrol.licht, P.gruen.licht, 0.4)} /><Fl d={re(-176, oben - 9, 14, 3)} f={LAMPE} /></NurNacht>
      <NurTag><Fl d={[-202, -184, -170].map((x) => `M${x} ${z(oben - 6)}l5 -8h4l-5 8z`).join('')} f={N.glas} o={0.75} /></NurTag><Fl d={reihe(6, (i) => re(-201 + i * 8.6, oben - 14, 1, 8)).join('')} f={W.kante} />
      <Fl d={`M${l + 1} ${z(oben - 16)}H${r + 5}v-2.400H${l + 1}z`} f={W.kante} /><Fl d={re(l + 4, oben - 16.2, b - 1, 1.6)} f={W.tief} />
      <Reling an={[[l - 11, oben - 5], [l + 3, oben - 5]]} h={3.500} schritt={4.500} b={0.5} />
      {/* Oben: Mast, Radarkuppel, Peildeck */}
      <Reling an={[[l + 6, oben - 18], [r, oben - 18]]} h={3.600} schritt={6} b={0.5} /><Signalmast x={-188} y={oben - 18} h={18} /><Fl d={`M-166 ${z(oben - 18)}v-3.500a4 4 0 0 1 8 0v3.500z`} f={W.licht} /><Fl d={`M-166 ${z(oben - 18)}v-3.500a4 4 0 0 1 3 -3.900q-1.500 3 -0.500 7.400z`} f={W.tief} />
      {/* Rettungsboot und Inseln an den Seiten, Klimaanlagen, Rostläufer */}
      <Rettungsboot x={-172} y={DECK - 2 * dh} g={0.92} /><Inseln l={[[-198, DECK - 2 * dh], [-158, DECK - 4 * dh]]} g={0.9} />
      <Fl d={re(-186, DECK - 5 * dh + 7, 6, 3.4) + re(-170, DECK - 4 * dh + 7, 6, 3.4)} f={BL.licht} /><Fl d={re(-185, DECK - 5 * dh + 8, 4, 1.4) + re(-169, DECK - 4 * dh + 8, 4, 1.4)} f={BL.tief} />
      <Rost l={[[-163, DECK - 5 * dh + 2, 3, 9], [-214, DECK - 4 * dh + 2, 4, 12], [-190, DECK - dh + 2, 3, 8], [-153, DECK - 3 * dh + 2, 2.6, 10]]} o={0.42} />
      <Matrose x={l - 5} y={oben} i={3} pose="winkt" /><Matrose x={-166} y={z(DECK - 3 * dh)} i={1} /><Matrose x={-206} y={DECK} i={0} pose="geht" />
      <NurNacht><Fl d={reihe(5, (d) => re(-150 + 1, DECK - (d + 1) * dh + 2, 2, 1.6)).join('') + re(l - 3, DECK - 2 * dh + 2, 2, 1.6) + re(l - 3, DECK - 4 * dh + 2, 2, 1.6)} f={LAMPE} /><circle cx={r + 11} cy={z(oben - 7)} r="1.600" fill={P.gruen.licht} /></NurNacht>
    </g>
  )
}
const BL = stufen(ton(N.asphaltL, 0.12, 0.6))

export function Containerschiff({ von, bis }: { von: number; bis: number }) {
  const id = `rumpf${useId().replace(/\W/g, '')}`
  const da = (a: number, b: number) => b > von && a < bis
  const [v, b] = [Math.max(-286, von), Math.min(572, bis)]
  if (!da(-345, 660)) return null
  const teil: [number, number] = [von - 2, bis + 2]
  return (
    <g>
      <Rumpfspiegel von={Math.max(-284, von)} bis={Math.min(566, bis)} f={RUMPF.schatten} tiefe={17} />
      {/* ---- hinter der Bordwand: Buchten, Kräne, Aufbau ---- */}
      {da(-306, -240) && (
        <g>
          <Stapel l={[{ x: -286, y: DECK - 10, b: 39, f: FARBE[1], n: 0 }, { x: -286, y: DECK - 10 - H, b: 39, f: FARBE[6], n: 3 }]} />
          <Fl d={re(-288, -54, 43, 4)} f={W.tief} /><Li d="M-304 -51L-307 -82" f={W.licht} b={1.100} /><Fahne x={-307} y={-81} g={0.95} />
          <Matrose x={-296} y={-51} i={2} pose="winkt" />
        </g>
      )}
      {da(-262, -135) && <Aufbau />}
      {BUCHTEN.map(([x, lagen], i) => da(x - 8, x + 90) && (
        <g key={x}>
          {/* Lukensüll und Deckel */}
          <Fl d={re(x - 2, DECK - 5, 83, 5)} f={W.schatten} /><Fl d={re(x - 2, DECK - 5, 83, 1.2)} f={W.kante} /><Fl d={reihe(9, (k) => re(x + 4 + k * 9, DECK - 3.6, 1, 3.6)).join('')} f={W.tief} />
          <Stapel l={bucht(x, lagen)} />
          <NurNacht>{[8, 71].map((k) => <circle key={k} cx={x + k} cy={DECK - 1.6} r="1" fill={LAMPE} />)}</NurNacht>
          {![2, 5].includes(i) && <Laschen x={x + 80.500} n={Math.max(1, Math.min(lagen.length, BUCHTEN[i + 1]?.[1].length ?? 1))} />}
        </g>
      ))}
      {da(110, 300) && <Kran x={127} zx={291} zy={-88} />}
      {da(390, 560) && <Kran x={413} zx={530} zy={-128} last={<><Li d="M529 -126v21M531 -126v21" f={EISEN.grund} b={0.7} /><Fl d="M524 -106h12v4h-12z" f={O.grund} /><Li d="M530 -102L512 -94M530 -102L548 -94" f={EISEN.grund} b={0.8} /><Stapel l={[{ x: 510, y: -77, b: 39, f: FARBE[3], n: 3 }]} /></>} />}
      {/* Arbeiter auf der niedrigen Bucht und auf den Containern */}
      {da(140, 235) && <><Matrose x={190} y={DECK - 5 - H} i={0} pose="winkt" /><Matrose x={206} y={DECK - 5 - H} i={4} /><Matrose x={226.500} y={DECK} i={2} /></>}
      {da(-70, -20) && <Matrose x={-30} y={DECK - 5 - 2 * H} i={1} pose="geht" />}
      {da(90, 120) && <Matrose x={114.500} y={DECK} i={3} />}
      {/* Back: Ankerwinde, Vormast, Lüfter, Poller */}
      {da(505, 610) && (
        <g>
          <Li d="M548 -60v-46M541 -92h14M544 -80h8" f={W.licht} b={1.700} /><Li d="M548 -102L600 -71M548 -102L520 -58" f={EISEN.licht} b={0.6} /><circle cx="548" cy="-107" r="1.700" fill={LAMPE} />
          <Fl d="M522 -58v-8h16v8zM558 -61v-7h12v6z" f={P.gruen.schatten} /><circle cx="530" cy="-64" r="5" fill={EISEN.grund} /><circle cx="530" cy="-64" r="2" fill={EISEN.kante} /><circle cx="564" cy="-66" r="4" fill={EISEN.grund} /><circle cx="564" cy="-66" r="1.600" fill={EISEN.kante} />
          <Luefter x={516} y={-57} h={9} /><Matrose x={540} y={-58} i={0} /><Matrose x={579} y={-63} i={5} pose="winkt" />
          <Reling an={[[514, -57], [548, -59], [580, -63.500], [604, -69.500]]} h={5} schritt={6} />
        </g>
      )}
      {/* ---- Bordwand ---- */}
      <Bordwand id={id} umriss={UMRISS} s={RUMPF} von={-308} bis={608} oben={DECK} gang={11} platte={43} saat={4} teil={teil}>
        <Wasserpass von={v - 24} bis={b + 10} h={10} saat={3} />
        {/* Ausfall am Bug: Schatten unter der Back, helle Kante am Steven */}
        {da(500, 610) && <><Fl d="M508 -44Q556 -44 596 -58Q584 -28 569 -4H548Q552 -26 508 -34z" f={RUMPF.schatten} /><Fl d="M530 -42Q566 -42 590 -52Q580 -28 568 -8H562Q566 -28 530 -36z" f={RUMPF.tief} o={0.75} /><Fl d="M606 -70Q600 -44 582 -24Q572 -11 569 -4h-4Q572 -18 584 -34Q596 -50 599 -68z" f={RUMPF.kante} /></>}
        {da(-308, -240) && <><Fl d="M-306 -51H-292Q-290 -24 -276 3H-300z" f={RUMPF.tief} o={0.7} /><Fl d="M-306 -51h7Q-297 -24 -284 3h-10z" f={RUMPF.dunkel} o={0.7} /></>}
        {/* Scheuerleiste mit Schraubenköpfen */}
        <Fl d={re(v - 20, DECK + 8, b - v + 60, 1.6)} f={RUMPF.schatten} /><Fl d={re(v - 20, DECK + 7.2, b - v + 60, 0.9)} f={RUMPF.kante} o={0.7} />
        {/* Speigatten: Schlitze mit Wasser- und Rostfahnen, in Gruppen */}
        <Fl d={SPEI.filter((x) => da(x, x + 8)).map((x) => re(x, DECK + 2.6, 6, 1.8)).join('')} f={RUMPF.dunkel} />
        <Rost l={SPEI.filter((x, i) => i % 3 !== 1 && da(x, x + 8)).map((x, i) => [x + 0.6, DECK + 4.4, 4, 11 + zufall(i + x) * 16])} o={0.6} />
        <Fl d={SPEI.filter((x, i) => i % 3 === 1 && da(x, x + 8)).map((x) => `M${x + 1} ${DECK + 4.4}h4l-1 26h-2z`).join('')} f={N.weiss} o={0.16} />
        {/* Name groß mittschiffs, an Bug und Heck klein; Ladelinie, Tiefgang */}
        {da(-90, 170) && <g>{[...'PANAY STAR'].map((c, i) => c !== ' ' && <Text key={i} x={-72 + i * 25} y={-15.4} g={19} f={W.kante} t={c} />)}</g>}
        {da(520, 580) && <Text x={548} y={-49.600} g={6.400} f={W.kante} t="PANAY STAR" />}
        {da(-300, -250) && <><Text x={-268} y={-36} g={5.600} f={W.kante} t="PANAY STAR" /><Text x={-268} y={-29.500} g={4.400} f={W.schatten} t="ILOILO" /></>}
        {da(-290, -276) && <Marken x={-274} y={-24} n={5} />}{da(545, 560) && <Marken x={552} y={-26} n={6} />}
        {da(186, 214) && <><circle cx="200" cy="-18" r="4.200" fill="none" stroke={W.kante} strokeWidth="1" /><Fl d="M193 -18.500h14v1h-14zM210 -24h5v1h-5zM210 -21h5v1h-5zM210 -18.500h5v1h-5zM210 -24h1v7h-1z" f={W.kante} /></>}
        {da(560, 595) && <Anker x={574} y={-46} g={1.150} s={RUMPF} />}
        {/* Lotsenpforte, Ausbesserung mit frischer Farbe */}
        {da(232, 262) && <><Fl d={re(240, -38, 11, 15)} f={RUMPF.tief} /><Fl d={re(241, -37, 9, 14)} f={RUMPF.licht} /><Fl d={re(241, -37, 9, 1.2)} f={RUMPF.kante} /><circle cx="248" cy="-30" r="0.800" fill={O.licht} /><Fl d="M258 -36h7v3.500h-7zM258 -32.500h7v3.500h-7z" f={N.weiss} /><Fl d="M258 -32.500h7v3.500h-7z" f={P.rot.licht} /></>}
      </Bordwand>
      {/* Schandeckel und Reling entlang der ganzen Kante */}
      <Fl d={re(Math.max(-240, von), DECK - 0.8, Math.max(0, Math.min(508, bis) - Math.max(-240, von)), 1.7)} f={RUMPF.kante} />
      {da(-146, 512) && <Reling an={[[Math.max(-144, Math.floor(von / 7) * 7), DECK], [Math.min(508, Math.ceil(bis / 7) * 7), DECK]]} h={5.600} schritt={7} />}
      {da(-306, -240) && <Reling an={[[-305, -51], [-246, -51]]} h={5} schritt={6} />}
      {/* Fallreep an der Bordwand mit einem Matrosen */}
      {da(-215, -140) && <g><Li d="M-206 -42L-152 -9" f={EISEN.kante} b={3} /><Li d="M-206 -42L-152 -9" f={EISEN.grund} b={1.200} /><Li d={reihe(10, (i) => `M${z(-204 + i * 5.7)} ${z(-41 + i * 3.480)}v-5`).join('') + 'M-204 -46L-153 -14.800'} f={W.kante} b={0.6} /><Li d="M-156 -11V-44M-184 -29V-44" f={EISEN.licht} b={0.5} /><Fl d="M-155 -9.500h11v1.800h-11z" f={EISEN.kante} /><Matrose x={-181} y={-27.500} i={0} pose="geht" /><Matrose x={-148} y={-9.500} i={4} spiegel /></g>}
      {/* Zwei Maler auf der Stellage bessern den Rumpf links neben dem Namen aus */}
      {da(-215, -140) && <NurNacht>{[-196, -172, -151].map((k, i) => <circle key={k} cx={k} cy={[-43, -28, -15][i]} r="1.200" fill={LAMPE} />)}</NurNacht>}
      {da(-135, -85) && <NurTag><g transform="translate(-228 0)"><Fl d={re(106, -37, 17, 9) + re(116, -32, 13, 11)} f={RUMPF.kante} o={0.55} /><Li d="M103 -44V-12M133 -44V-12" f={HOLZ.licht} b={0.7} /><Fl d={re(100, -12, 36, 1.800)} f={HOLZ.licht} /><Fl d={re(100, -10.600, 36, 0.700)} f={HOLZ.tief} /><Matrose x={109} y={-12} i={1} g={0.56} pose="winkt" /><Matrose x={128} y={-12} i={3} g={0.56} pose="winkt" spiegel /><Fl d={re(117, -15, 3.600, 3)} f={P.rot.licht} /><Li d="M111 -20l3 -5" f={HOLZ.schatten} b={0.6} /></g></NurTag>}
      {b > v && <Saumlinie von={v} bis={b} />}
      {da(560, 620) && <Fl d="M560 1.500q9 -3 16 -1.500q9 -1 16 1.500q-14 2.500 -32 0z" f={N.weiss} />}
      <Lichtspiegel l={([[-150, 8, 18], [-176, 10, 16], [-204, 7, 14], [127, 6, 12], [548, 7, 16]] as [number, number, number][]).filter(([x]) => da(x - 8, x + 8))} />
    </g>
  )
}
const SPEI = [-222, -212, -128, -90, -42, -10, 64, 76, 162, 172, 226, 292, 304, 356, 432, 446, 492]

/** Kai in Lapuz mit dem Schiff davor. Leinen laufen zu großen Pollern vor Bug und Heck. */
export const kaiContainerschiff = (x: number, von = -9999, bis = 9999) => {
  const [v, b] = [von - x, bis - x]
  const da = (a: number, c: number) => c > v && a < b
  return (
    <g transform={`translate(${x} 0)`}>
      {da(-360, -290) && <><Doppelpoller x={-336} y={-13} /><Trosse px={-336} py={-19} bx={-300} by={36} teller /><Trosse px={-331} py={-19} bx={-292} by={34} b={1.700} haengt={6} /></>}
      {da(590, 670) && <Doppelpoller x={644} y={-13} />}
      <g transform="translate(0 80)"><Containerschiff von={v} bis={b} /></g>
      {da(560, 670) && <><Trosse px={644} py={-19} bx={586} by={22} teller /><Trosse px={638} py={-19} bx={572} by={24} b={1.700} haengt={5} /></>}
    </g>
  )
}
