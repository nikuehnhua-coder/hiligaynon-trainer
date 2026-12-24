// Dumangas (Fährhafen), Cadiz (Fischereihafen mit Eisfabrik), San Carlos (Fährterminal), Escalante (Bootswerft), Estancia (Fischhalle).
// Jedes mit eigener Silhouette und Blick ins Innere (STIL.md §31). Fußlinie y = 0, Mitte des Wahrzeichens x = 0.
import { mische, N, P, ton } from '../farben'
import { BLECH, EISEN, Fl, HOLZ, INNEN_W, LAMPE, Li, re, reihe, Spiegel, stufen, Text, z, zufall, type Stufen } from '../bauten/teile'
import { Band, Boden, Lkw, Uhr } from './bauteile-wz'
import { Gitter, Lichtmast, Rolltor, Wellblech } from './hafenbauten'
import { Mensch, Palme } from './natur'
import { Fahne } from './provinz'
import { GLAS, Rost, WEISS as W } from './schiffsteile'
import { NurNacht } from './spaet'
import { Dachfisch } from './wz5b'

const O = stufen(P.ocker.grund)
const B = stufen(P.blau.grund)
const R = stufen(P.rot.grund)
const BET = stufen(N.betonS)
const HEMD = [P.rot.licht, N.weiss, P.ocker.licht, P.petrol.licht, P.blau.licht, P.gruen.licht]
const M = (x: number, y: number, i: number, rest: Partial<Parameters<typeof Mensch>[0]> = {}) => <Mensch key={`${x}/${i}`} x={x} y={y} hemd={HEMD[i % 6]} hose={[P.blau.schatten, P.holz.schatten, P.petrol.schatten][i % 3]} haar={(['kappe', 'zopf', 'kurz', 'lang', 'hut'] as const)[i % 5]} saat={i} {...rest} />

/** Blick in eine tiefe Halle: Rückwand mit Lichtöffnungen, Seitenwände, Boden mit Fluchtlinien, Decke mit Trägern, hinten zwei Stützen.
 *  Vorderkante x, y (Fuß), b, h; `t` = wie weit die Rückwand nach innen rückt */
export function Tiefe({ x, y = 0, b, h, t = 0.17, s, boden = BET, fluchten = 6, stuetzen = 3, kipp = 0 }: { x: number; y?: number; b: number; h: number; t?: number; s: Stufen; boden?: Stufen; fluchten?: number; stuetzen?: number; kipp?: number }) {
  const [l, r, o, u] = [x + b * t + kipp, x + b * (1 - t) + kipp, y - h * 0.84, y - h * 0.27]
  return (
    <g data-dunkel="">
      <Fl d={re(x, y - h, b, h)} f={mische(s.dunkel, N.dunkel, 0.45)} />
      <Fl d={`M${z(x)} ${z(y - h)}L${z(l)} ${z(o)}V${z(u)}L${z(x)} ${z(y)}z`} f={mische(s.tief, N.dunkel, 0.38)} /><Fl d={`M${z(x + b)} ${z(y - h)}L${z(r)} ${z(o)}V${z(u)}L${z(x + b)} ${z(y)}z`} f={mische(s.tief, N.dunkel, 0.16)} />
      <Fl d={re(l, o, r - l, u - o)} f={mische(s.schatten, N.dunkel, 0.34)} /><Fl d={reihe(Math.floor((r - l) / 26), (i) => re(l + 7 + i * 26, o + (u - o) * 0.14, 16, (u - o) * 0.3)).join('')} f={mische(N.glas, s.schatten, 0.35)} /><Fl d={reihe(Math.floor((r - l) / 26), (i) => re(l + 14.500 + i * 26, o + (u - o) * 0.14, 1, (u - o) * 0.3)).join('') + re(l, u - 3, r - l, 3)} f={mische(s.tief, N.dunkel, 0.4)} />
      <Fl d={`M${z(x)} ${z(y)}L${z(l)} ${z(u)}H${z(r)}L${z(x + b)} ${z(y)}z`} f={mische(boden.schatten, N.dunkel, 0.18)} /><Fl d={`M${z(x + b * 0.32)} ${z(y)}L${z(l + (r - l) * 0.38)} ${z(u)}H${z(l + (r - l) * 0.62)}L${z(x + b * 0.68)} ${z(y)}z`} f={boden.schatten} o={0.7} />
      <Li d={reihe(fluchten + 1, (i) => `M${z(x + (b * i) / fluchten)} ${z(y)}L${z(l + ((r - l) * i) / fluchten)} ${z(u)}`).join('') + `M${z(x + b * t * 0.45)} ${z(y - h * 0.12)}H${z(x + b * (1 - t * 0.45))}`} f={mische(boden.tief, N.dunkel, 0.3)} b={0.5} />
      <Li d={reihe(4, (i) => { const q = i / 3; return `M${z(x + (l - x) * q)} ${z(y - h + (o - y + h) * q + 0.8)}H${z(x + b + (r - x - b) * q)}` }).join('')} f={mische(s.licht, N.dunkel, 0.35)} b={1.1} />
      <Fl d={reihe(stuetzen, (i) => { const q = l + ((r - l) * (i + 0.5)) / stuetzen; return re(q - 1.4, o, 2.8, u - o + h * 0.05) }).join('')} f={mische(s.schatten, N.dunkel, 0.1)} />
      <NurNacht><Fl d={re(x, y - h, b, h)} f={INNEN_W} o={0.42} /></NurNacht>
    </g>
  )
}
/** Hängelampen in zwei Reihen: hinten kleiner */
const Lampen = ({ l, f = P.gruen.grund }: { l: [number, number, number][]; f?: string }) => <>{l.map(([x, y, g]) => <g key={`${x}/${y}`}><Fl d={`M${z(x - 0.4)} ${z(y - 9 * g)}h0.800v${z(5 * g)}h-0.800z`} f={EISEN.licht} /><Fl d={`M${z(x - 4.6 * g)} ${z(y)}q${z(0.6 * g)} ${z(-4 * g)} ${z(3.2 * g)} ${z(-4.4 * g)}h${z(2.8 * g)}q${z(2.6 * g)} ${z(0.4 * g)} ${z(3.2 * g)} ${z(4.4 * g)}z`} f={f} /><circle cx={x} cy={z(y + 0.4 * g)} r={z(1.9 * g)} fill={LAMPE} /></g>)}</>
/** Betonleitwand in Gelb mit Schatten */
const Leitwand = ({ x, y, n = 1 }: { x: number; y: number; n?: number }) => <>{reihe(n, (i) => <g key={i} transform={`translate(${x + i * 17} ${y})`}><Fl d="M-8 0l1.500 -4.500l1 -6h11l1 6l1.500 4.500z" f={O.grund} /><Fl d="M-8 0l1.500 -4.500l1 -6h2.400l-0.900 6l-0.900 4.500z" f={O.schatten} /><Fl d="M-5.500 -10.500h11l0.300 1.500h-11.600z" f={O.kante} /><Fl d="M-5 0v-2.500h3v2.500zM3 0v-2.500h3v2.500z" f={O.tief} /></g>)}</>

/* ---------------- Dumangas ---------------- */

/** Fährhafen: lange, flache Halle mit weißen Rippen, blaues Vordach, Fahnenmasten; rechts das Fahrspurportal mit wartenden Fahrzeugen */
export function DumangasHafen() {
  const C = stufen(ton(P.creme.grund, 0.02, 0.95))
  return (
    <g>
      <Boden l={-150} r={158} />
      <Lichtmast x={60} h={128} g={0.95} />
      {/* Halle: Dach steigt nach rechts an, Wand mit weißen Lamellen */}
      <Fl d="M-140 0V-66L46 -104V0z" f={C.grund} /><Fl d="M-140 0V-66L-126 -68.900V0z" f={C.schatten} /><Fl d="M34 -101.500L46 -104V0H34z" f={C.licht} />
      <Fl d={reihe(5, (i) => { const [x0, x1] = [-124 + i * 15, 30 - i * 5]; const y = (x: number) => -66 - ((x + 140) / 186) * 38 + 10 + i * 6.400; return `M${x0} ${z(y(x0))}L${x1} ${z(y(x1))}v3.200L${x0} ${z(y(x0) + 3.2)}z` }).join('')} f={W.licht} />
      <Fl d={reihe(5, (i) => { const [x0, x1] = [-124 + i * 15, 30 - i * 5]; const y = (x: number) => -66 - ((x + 140) / 186) * 38 + 10 + i * 6.400; return `M${x0} ${z(y(x0) + 3.2)}L${x1} ${z(y(x1) + 3.2)}v1.700L${x0} ${z(y(x0) + 4.9)}z` }).join('')} f={C.tief} o={0.75} />
      <Fl d="M-148 -65L50 -106v-4.500L-148 -70z" f={B.licht} /><Fl d="M-148 -65L50 -106v1.800L-148 -63.200z" f={B.tief} /><Fl d="M-148 -70L50 -110.500v1L-148 -69z" f={B.kante} /><Rost l={[[-96, -72, 5, 17], [-30, -86, 5, 22], [20, -96, 4, 16]]} o={0.3} />
      {[-100, -60, 6].map((x) => { const y = -69 - ((x + 140) / 186) * 38; return <g key={x}><Fl d={re(x, y - 9, 15, 9)} f={BLECH.grund} /><Fl d={re(x, y - 9, 4, 9)} f={BLECH.schatten} /><Fl d={re(x + 6, y - 7, 7, 5)} f={BLECH.tief} /><Fl d={re(x, y - 9, 15, 1.200)} f={BLECH.kante} /></g> })}
      {/* Wartehalle hinter dem Vordach: tief, mit Schaltern und Bankreihen */}
      <Tiefe x={-132} b={132} h={41} t={0.13} s={C} stuetzen={4} /><Lampen l={[[-112, -30, 0.75], [-86, -30, 0.75], [-60, -30, 0.75], [-34, -30, 0.75]]} f={W.licht} />
      <Fl d={re(-104, -26, 26, 13) + re(-74, -26, 26, 13)} f={W.schatten} /><Fl d={re(-102, -24, 22, 6) + re(-72, -24, 22, 6)} f={GLAS} />{[-96, -86, -66, -56].map((x, i) => M(x, -13, i, { g: 0.55, halb: true }))}{M(-90, -5, 2, { g: 0.72 })}{M(-80, -5, 5, { g: 0.72, last: 'tasche' })}{M(-62, -5, 0, { g: 0.72 })}
      <Fl d={reihe(3, (i) => re(-42 + i * 12, -13, 10, 2) + re(-42 + i * 12, -8, 10, 2) + re(-41 + i * 12, -6, 1, 4) + re(-34 + i * 12, -6, 1, 4)).join('')} f={P.terra.licht} />{M(-36, -4, 3, { pose: 'sitzt', g: 0.75 })}{M(-25, -4, 1, { pose: 'sitzt', g: 0.75 })}
      {/* Rolltor der Frachtannahme */}
      <Rolltor x={8} b={30} h={34} s={B} wand={C} auf={0.45} /><Fl d={re(13, -12, 12, 12) + re(25, -8, 9, 8)} f={HOLZ.licht} /><Fl d={re(13, -12, 12, 1.500) + re(25, -8, 9, 1.300) + re(18, -12, 1.500, 12)} f={HOLZ.schatten} />
      {/* blaues Vordach auf weißen Pfosten */}
      <Fl d="M-146 -40L-138 -51H-2L4 -40z" f={B.grund} /><Fl d="M-146 -40L-138 -51h10L-134 -40z" f={B.schatten} /><Fl d={reihe(20, (i) => { const x = -140 + i * 7.200; return `M${z(x)} -40L${z(-133 + i * 6.600)} -51h0.800L${z(x + 1.2)} -40z` }).join('')} f={B.schatten} o={0.7} /><Fl d={re(-147, -41, 152, 4)} f={W.licht} /><Fl d={re(-147, -37.500, 152, 1.600)} f={W.tief} /><Fl d="M-60 -50.500l14 0.200l1 7l-16 0z" f={B.licht} o={0.8} />
      {[-143, -106, -69, -32, 0].map((x) => <g key={x}><Fl d={re(x - 1.800, -37, 3.600, 37)} f={W.grund} /><Fl d={re(x - 1.800, -37, 1.200, 37)} f={W.schatten} /><Fl d={re(x - 3, -5, 6, 5)} f={O.grund} /><Fl d={re(x - 3, -5, 2, 5)} f={O.schatten} /></g>)}
      <Band x={-68} y={-61} t="PORT OF DUMANGAS" g={8.500} s={B} />
      {/* gelbes Geländer, Palmen in Kübeln */}
      <Li d={'M-138 -9H-111M-138 -5H-111M-64 -9H-37M-64 -5H-37' + reihe(8, (i) => `M${-138 + i * 3.850} -10V0M${-64 + i * 3.850} -10V0`).join('')} f={O.grund} b={0.9} />
      {[-88, -14].map((x, i) => <g key={x} transform={`translate(${x} 4)`}><g transform="translate(0 -7)"><Palme h={34} g={0.62} neig={i ? 4 : -4} saat={i + 3} /></g><Fl d="M-6 -8h12l-1.600 8h-8.800z" f={P.terra.grund} /><Fl d="M-6 -8h4l0.500 8h-2.900z" f={P.terra.schatten} /><Fl d="M-7 -9.500h14v2.200h-14z" f={P.terra.licht} /></g>)}
      {/* Fahnenmasten auf Ziegelsockeln */}
      {[-140, -132].map((x, i) => <g key={x}><Fl d={re(x - 3.500, -6, 7, 8)} f={P.terra.grund} /><Fl d={re(x - 3.500, -6, 7, 1.600)} f={W.licht} /><Li d={`M${x} -6V${-126 + i * 12}`} f={W.tief} b={1.600} /><Li d={`M${x + 0.500} -6V${-126 + i * 12}`} f={W.licht} b={0.6} />{i === 0 ? <Fahne x={x + 0.800} y={-124} g={1.150} /> : <Fl d={`M${x + 1} -112q5 -1.500 10 0t9 0v10q-5 1.500 -9.500 0t-9.500 0z`} f={O.licht} />}</g>)}
      {/* Portal über den Fahrspuren: Fachwerk, Spurtafeln, Ampel, Häuschen, Schranke */}
      <Gitter x0={72} y0={0} x1={72} y1={-84} w={3.600} n={11} s={O} b={1.700} /><Gitter x0={152} y0={0} x1={152} y1={-84} w={3.600} n={11} s={O} b={1.700} /><Gitter x0={66} y0={-88} x1={158} y1={-88} w={5} n={13} s={O} b={1.900} />
      {[84, 112, 140].map((x, i) => <g key={x}><Li d={`M${x - 6} -83v4M${x + 6} -83v4`} f={EISEN.grund} b={1} /><Fl d={re(x - 12, -80, 24, 17)} f={B.schatten} /><Fl d={re(x - 11, -79, 22, 15)} f={B.grund} /><Text x={x} y={-68.200} g={12} f={N.weiss} t={`${i + 1}`} /><circle cx={x} cy="-59.500" r="2.600" fill={EISEN.dunkel} /><circle cx={x} cy="-59.500" r="1.700" fill={i === 1 ? P.rot.licht : P.gruen.licht} /></g>)}
      <Fl d={re(74, -106, 76, 13)} f={W.licht} /><Fl d={re(74, -106, 76, 1.600) + re(74, -94.600, 76, 1.600)} f={O.grund} /><Text x={112} y={-96.600} g={8.400} f={B.schatten} t="FERRY LANES" />
      <g transform="translate(124 -4) scale(0.98)"><Lkw f={P.terra.grund} ladung="plane" saat={6} /></g>
      <Fl d={re(58, -27, 17, 27)} f={W.grund} /><Fl d={re(58, -27, 5, 27)} f={W.schatten} /><Fl d={re(64, -23, 9, 9)} f={GLAS} /><Mensch x={68.500} y={-13.500} g={0.55} halb hemd={P.blau.licht} hose={P.blau.schatten} haar="kappe" saat={2} /><Fl d={re(56, -29.500, 21, 3)} f={B.grund} /><Fl d={re(56, -29.500, 21, 0.900)} f={B.kante} />
      <Fl d={re(78, -14, 4, 14)} f={EISEN.grund} /><Fl d="M79 -14.500L112 -26l0.800 2.200L80 -12.300z" f={W.licht} /><Fl d={reihe(4, (i) => `M${84 + i * 8} ${z(-16.300 - i * 2.790)}l4 -1.400l0.800 2.200l-4 1.400z`).join('')} f={P.rot.grund} />
      <Leitwand x={84} y={7} n={3} />
      {M(-104, 5, 4, { last: 'tasche', pose: 'geht' })}{M(-44, 5, 1, { last: 'tasche' })}{M(-36, 5, 3, { g: 0.72 })}{M(46, 4, 0, { pose: 'winkt', haar: 'kappe', hemd: P.ocker.licht })}
      <NurNacht>{[-124, -88, -50, -16].map((x) => <circle key={x} cx={x} cy="-35.500" r="1.500" fill={LAMPE} />)}{[74, 98, 126, 150].map((x) => <circle key={x} cx={x} cy="-82" r="1.400" fill={LAMPE} />)}</NurNacht>
    </g>
  )
}

/* ---------------- Cadiz ---------------- */

/** Fischereihafen: offene Auktionshalle mit Sägezahndach, rechts die hohe Eisfabrik mit Rohren, Kühlturm und Eisrutsche in den Lastwagen */
export function CadizHafen() {
  const C = stufen(ton(P.creme.grund, 0, 0.85))
  const T = stufen(mische(P.petrol.licht, P.blau.licht, 0.45))
  const EIS = stufen(mische(N.glas, N.weiss, 0.55))
  const fisch = (x: number, y: number, g = 1) => `M${z(x)} ${z(y)}q${z(5 * g)} ${z(-3.6 * g)} ${z(11 * g)} ${z(-0.6 * g)}l${z(3 * g)} ${z(-2.4 * g)}l${z(-0.8 * g)} ${z(3 * g)}l${z(0.8 * g)} ${z(3 * g)}l${z(-3 * g)} ${z(-2.4 * g)}q${z(-6 * g)} ${z(3 * g)} ${z(-11 * g)} ${z(-0.6 * g)}z`
  return (
    <g>
      <Boden l={-122} r={128} />
      {/* ---- Eisfabrik ---- */}
      <Li d="M44 -132V-150M52 -132V-150M98 -132v-22" f={EISEN.grund} b={2.200} />
      <Fl d={re(32, -132, 82, 132)} f={C.grund} /><Fl d={re(32, -132, 13, 132)} f={C.schatten} /><Fl d={re(107, -132, 7, 132)} f={C.kante} />
      <Wellblech x={32} y={-132} b={82} h={38} s={T} /><Fl d={re(32, -132, 13, 38)} f={T.schatten} o={0.6} /><Fl d={re(29, -135, 88, 3.600)} f={T.tief} /><Fl d={re(29, -135, 88, 1.200)} f={T.kante} /><Fl d={re(32, -94, 82, 2)} f={C.tief} /><Fl d="M86 -128l15 0.500l-0.500 13l-15 -0.300z" f={P.terra.licht} o={0.8} />
      <Rost l={[[52, -130, 6, 26], [76, -130, 5, 18], [106, -92, 5, 30], [47, -92, 5, 24], [70, -46, 5, 16]]} o={0.45} /><Fl d="M96 -66l9 -3l4 5l-3 7l-9 1l-4 -5z" f={C.tief} /><Fl d={re(97, -66, 4, 2) + re(101.500, -63, 4, 2) + re(96.500, -60.500, 4.500, 2)} f={P.terra.grund} />
      <Fl d={re(48, -124, 32, 26)} f={B.schatten} /><Fl d={re(49, -123, 30, 24)} f={B.grund} /><Text x={64} y={-105} g={15} f={N.weiss} t="ICE" />
      <Li d={reihe(3, (i) => { const [c, q] = [Math.cos((i * Math.PI) / 3 + Math.PI / 6), Math.sin((i * Math.PI) / 3 + Math.PI / 6)]; return `M${z(73 - c * 13)} ${z(-72 - q * 13)}L${z(73 + c * 13)} ${z(-72 + q * 13)}` }).join('') + reihe(6, (i) => { const w = (i * Math.PI) / 3 + Math.PI / 6; const p = (r: number, d: number) => `${z(73 + Math.cos(w + d) * r)} ${z(-72 + Math.sin(w + d) * r)}`; return `M${p(12, 0.36)}L${p(7.4, 0)}L${p(12, -0.36)}` }).join('')} f={B.licht} b={2.200} rund />
      {/* Kühlturm und Rohre auf dem Dach, bereifte Leitungen an der Wand */}
      <Fl d="M80 -135l2 -21h22l2 21z" f={BLECH.grund} /><Fl d="M80 -135l2 -21h6l-1.500 21z" f={BLECH.schatten} /><Fl d={reihe(4, (i) => re(82, -152 + i * 4, 22, 1.600)).join('')} f={BLECH.tief} /><Fl d={re(80, -159, 26, 3.600)} f={BLECH.kante} /><Li d="M84 -160.500h18" f={EISEN.grund} b={1.600} />
      <Fl d={re(38, -156, 20, 9)} f={P.rot.grund} /><Fl d={re(38, -156, 20, 2)} f={P.rot.licht} /><Fl d={re(38, -156, 5, 9)} f={P.rot.schatten} /><Fl d="M36 -156l12 -5l12 5z" f={EISEN.grund} />
      <Li d="M37 -92V-8M41 -92V-20H52" f={EIS.schatten} b={2.600} /><Li d="M36.500 -92V-8M40.500 -92V-20.500H52" f={EIS.kante} b={1} /><Fl d={reihe(9, (i) => `M${36 + (i % 2) * 4} ${-84 + i * 8}h2.600l-0.800 ${z(3 + zufall(i) * 2)}z`).join('')} f={N.weiss} />
      <Fl d={re(49, -62, 11, 13) + re(88, -86, 13, 11)} f={C.tief} /><Fl d={re(50, -61, 9, 11) + re(89, -85, 11, 9)} f={GLAS} /><Spiegel x={50} y={-61} b={9} h={11} /><NurNacht><Fl d={re(89, -85, 11, 9)} f={LAMPE} o={0.85} /></NurNacht>
      {/* Tor zum Eislager: gestapelte Blöcke, davor die Rutsche */}
      <Tiefe x={50} b={34} h={38} t={0.2} s={T} stuetzen={0} fluchten={4} /><Fl d={reihe(9, (i) => re(53 + (i % 3) * 9.400, -10 - Math.floor(i / 3) * 9, 8.600, 8.200)).join('')} f={EIS.grund} /><Fl d={reihe(9, (i) => re(53 + (i % 3) * 9.400, -10 - Math.floor(i / 3) * 9, 8.600, 1.800)).join('')} f={N.weiss} /><Fl d={reihe(9, (i) => re(53 + (i % 3) * 9.400, -10 - Math.floor(i / 3) * 9, 2, 8.200)).join('')} f={EIS.tief} /><Fl d={re(48, -41, 38, 3.600)} f={T.tief} /><Fl d={reihe(6, (i) => re(50.500 + i * 5.600, -38, 4.800, 10 + zufall(i) * 5)).join('')} f={EIS.licht} o={0.5} />
      <Fl d="M88 -44h15v8h-15z" f={EISEN.grund} /><Fl d="M97 -42L126 -27v5L97 -36z" f={BLECH.grund} /><Fl d="M97 -42L126 -27v1.300L97 -40.500z" f={BLECH.kante} /><Li d="M106 -34V0M120 -26.500V0M106 -14L120 -8" f={EISEN.grund} b={1.500} /><Fl d="M104 -45l7.500 3.900l-3 6l-7.500 -3.900z" f={EIS.grund} /><Fl d="M104 -45l7.500 3.900l-0.800 1.600l-7.500 -3.900z" f={N.weiss} />
      {/* ---- Auktionshalle: drei Sägezähne ---- */}
      <Tiefe x={-114} b={146} h={52} t={0.14} s={T} boden={stufen(mische(N.betonS, P.petrol.licht, 0.3))} stuetzen={3} /><Lampen l={[[-88, -38, 0.7], [-62, -38, 0.7], [-36, -38, 0.7], [-10, -38, 0.7], [-96, -39, 1.050], [-42, -39, 1.050], [10, -39, 1.050]]} />
      <Li d="M-100 -36H12" f={EISEN.licht} b={1.400} />{[-78, -52, -24].map((x) => <g key={x}><Li d={`M${x} -36v4q2 1.500 0 3`} f={EISEN.licht} b={0.9} /><Fl d={`M${x} -29q-4.500 6 -1.600 14l-2.400 4l4 -1.500l4 1.500l-2.400 -4q2.900 -8 -1.600 -14z`} f={B.schatten} /><Fl d={`M${x + 0.6} -27.500q2 5 0.800 11.500q-1.600 -5 -0.800 -11.500z`} f={BLECH.kante} /></g>)}
      {[-94, -66, -38, -6, 14].map((x, i) => M(x, -9, i, { g: 0.7 }))}
      {/* Wannen und Tische voller Fisch */}
      {[-104, -72, -40, -8].map((x, i) => { const s = stufen([P.blau.grund, P.terra.grund, P.petrol.grund, P.ocker.grund][i]); return <g key={x}><Fl d={re(x - 1, -11, 27, 3.600)} f={EIS.licht} /><Fl d={reihe(4, (k) => fisch(x + (k % 2) * 11, -10.500 - Math.floor(k / 2) * 2.600, 0.95)).join('')} f={BLECH.licht} /><Fl d={reihe(4, (k) => fisch(x + 0.500 + (k % 2) * 11, -11 - Math.floor(k / 2) * 2.600, 0.62)).join('')} f={B.licht} /><Fl d={`M${x - 2} -8h29l-2.500 9h-24z`} f={s.grund} /><Fl d={`M${x - 2} -8h8l-1 9h-4.500z`} f={s.schatten} /><Fl d={re(x - 2.500, -9, 30, 2)} f={s.kante} /></g> })}
      <Fl d={reihe(4, (i) => { const x = -118 + i * 39; return `M${x} -54V-83L${x + 38} -57V-54z` }).join('')} f={T.grund} /><Fl d={reihe(4, (i) => { const x = -118 + i * 39; return reihe(8, (k) => `M${z(x + 3 + k * 4.400)} -54V${z(-81 + k * 3.010)}h1.500V-54z`).join('') }).join('')} f={T.schatten} o={0.6} />
      <Fl d={reihe(4, (i) => { const x = -118 + i * 39; return `M${x - 1.500} -88L${x + 40} -59.500V-55.500L${x - 1.500} -84z` }).join('')} f={R.grund} /><Fl d={reihe(4, (i) => { const x = -118 + i * 39; return `M${x - 1.500} -88L${x + 40} -59.500v1.300L${x - 1.500} -86.700z` }).join('')} f={R.kante} />
      <Fl d={reihe(3, (i) => re(-79 + i * 39 - 4.500, -81, 5, 21)).join('') + re(-122.500, -81, 5, 21)} f={GLAS} /><Fl d={reihe(4, (i) => re(-122.500 + i * 39, -74, 5, 1) + re(-122.500 + i * 39, -67, 5, 1)).join('')} f={W.schatten} />
      <Fl d={re(-122, -57, 156, 5)} f={W.licht} /><Fl d={re(-122, -52.600, 156, 1.800)} f={W.tief} /><Rost l={[[-109, -78, 4, 16], [-31, -78, 5, 17], [8, -78, 4, 14]]} o={0.55} />
      {[-116, -80, -43, -6, 28].map((x) => <g key={x}><Fl d={re(x - 2, -52, 4.400, 52)} f={W.grund} /><Fl d={re(x - 2, -52, 1.500, 52)} f={W.schatten} /><Fl d={re(x - 2.800, -11, 6, 11)} f={B.grund} /><Fl d={re(x - 2.800, -11, 2, 11)} f={B.schatten} /><Li d={`M${x + 2} -45l7 -7M${x - 2} -45l-7 -7`} f={W.tief} b={1.500} /></g>)}
      <Band x={-44} y={-60} t="CADIZ FISH PORT" g={8.500} s={B} />
      {/* Hof: Eiswagen, Waage, Träger */}
      <g transform="translate(-101 5)"><Fl d={re(-3, -15, 26, 3)} f={HOLZ.licht} /><Li d="M-3 -14l-10 -7" f={HOLZ.schatten} b={1.800} /><circle cx="10" cy="-6" r="6.400" fill={EISEN.schatten} /><circle cx="10" cy="-6" r="3.600" fill={BLECH.licht} /><circle cx="10" cy="-6" r="1.200" fill={EISEN.dunkel} /><Fl d={re(0, -24, 9, 9) + re(10, -24, 9, 9)} f={EIS.grund} /><Fl d={re(0, -24, 9, 2) + re(10, -24, 9, 2)} f={N.weiss} /></g>
      {M(-117, 5, 0, { pose: 'geht', haar: 'hut' })}{M(-58, 6, 3, { last: 'korb', pose: 'geht' })}{M(94, 4, 5, { haar: 'kappe', pose: 'winkt' })}<Fl d={re(16, -4, 14, 5)} f={EISEN.grund} /><Li d="M23 -4v-17" f={EISEN.licht} b={1.600} /><circle cx="23" cy="-23" r="5" fill={W.licht} /><circle cx="23" cy="-23" r="5" fill="none" stroke={P.rot.grund} strokeWidth="1.200" /><Li d="M23 -23l2.500 -2.500" f={EISEN.dunkel} b={0.8} />
      <NurNacht>{[-99, -61, -24, 12].map((x) => <circle key={x} cx={x} cy="-50" r="1.400" fill={LAMPE} />)}<circle cx="97" cy="-48" r="1.700" fill={LAMPE} /><circle cx="67" cy="-44" r="1.700" fill={LAMPE} /></NurNacht>
    </g>
  )
}

/* ---------------- San Carlos ---------------- */

/** Fährterminal: zwei Geschosse mit blauen Blechbändern, Säulengang mit Bänken, Flügeldach, Uhrenpfeiler, verglaste Brücke zum Schiff */
export function FaehreTerminal() {
  const T = stufen(mische(P.petrol.licht, P.blau.licht, 0.55))
  const C = stufen(P.creme.licht)
  return (
    <g>
      <Boden l={-126} r={134} />
      {/* Uhrenpfeiler: schlanke Betonscheibe mit Anker */}
      <Fl d="M-92 0V-150L-66 -164V0z" f={C.grund} /><Fl d="M-92 0V-150l7 -3.800V0z" f={C.schatten} /><Fl d="M-70 -161.900l4 -2.100V0h-4z" f={C.kante} /><Fl d="M-94 -149.500l30 -16.200v4l-30 16.200z" f={T.grund} /><Fl d="M-94 -149.500l30 -16.200v1.200l-30 16.200z" f={T.kante} />
      <Uhr x={-79} y={-134} r={9.500} s={T} wann={[10, 10]} /><Li d="M-79 -115v17M-85 -110h12M-88 -105q1 8.500 9 8.500t9 -8.500" f={T.schatten} b={2.200} rund /><circle cx="-79" cy="-117.500" r="2.400" fill="none" stroke={T.schatten} strokeWidth="1.600" /><Rost l={[[-86, -124, 3, 14], [-74, -124, 3, 11]]} o={0.3} />
      <Li d="M-79 -157v-15" f={EISEN.licht} b={1.200} /><Fahne x={-78.400} y={-171} g={1} />
      {/* Flügeldach: steigt nach beiden Seiten an */}
      <Fl d="M-66 -95L-2 -86L126 -112v-7L-2 -93L-70 -102z" f={W.licht} /><Fl d="M-66 -95L-2 -86L126 -112v2.500L-2 -83.500L-66 -92.500z" f={T.tief} /><Fl d="M-70 -102L-2 -93L126 -119v1.500L-2 -91.500L-70 -100.500z" f={W.kante} />
      <Li d="M-40 -88V-78M20 -87V-78M60 -95V-78M100 -103V-78M60 -95L74 -78M60 -95L46 -78M100 -103L112 -78M100 -103L88 -78" f={W.tief} b={1.800} />
      {/* Obergeschoss: Fensterband mit Wartenden, dazwischen helle Pfeiler */}
      <Fl d={re(-66, -80, 184, 32)} f={C.grund} /><Fl d={re(-66, -80, 8, 32)} f={C.schatten} /><Fl d={re(-54, -71, 168, 15)} f={GLAS} /><NurNacht><Fl d={re(-54, -71, 168, 15)} f={LAMPE} o={0.7} /></NurNacht>
      {[-46, -34, -20, 2, 9, 30, 41, 58, 82, 94, 104].map((x, i) => M(x, -56, i, { g: 0.62, halb: true }))}<Fl d={reihe(7, (i) => `M${-46 + i * 23} -56l8 -15h${i % 2 ? 4 : 7}l-8 15z`).join('')} f={N.glas} o={0.42} /><Fl d={reihe(13, (i) => re(-55 + i * 14, -71, 1.600, 15)).join('') + re(-54, -64, 168, 0.900)} f={W.licht} /><Fl d={re(-56, -56.500, 172, 1.800)} f={W.kante} />
      <Wellblech x={-70} y={-82} b={192} h={9} s={T} schritt={3} /><Fl d={re(-70, -73.400, 192, 1.600)} f={T.tief} /><Fl d={re(-70, -82.800, 192, 1.600)} f={W.licht} />
      {/* Säulengang: tiefe Wartehalle mit Schaltern, Abfahrtstafel, Bänken */}
      <Tiefe x={-64} b={180} h={42} t={0.1} s={C} stuetzen={5} fluchten={9} /><Lampen l={[[-40, -31, 0.7], [-10, -31, 0.7], [22, -31, 0.7], [54, -31, 0.7], [86, -31, 0.7]]} f={W.licht} />
      <Fl d={re(-44, -29, 44, 17)} f={T.schatten} /><Fl d={reihe(3, (i) => re(-41 + i * 14, -25, 11, 7)).join('')} f={mische(LAMPE, C.licht, 0.45)} />{[-36, -22, -8].map((x, i) => M(x, -16.500, i + 1, { g: 0.52, halb: true }))}<Fl d={re(-45, -17, 46, 2)} f={W.licht} />
      <Fl d={re(32, -33, 25, 15)} f={N.dunkel} /><Fl d={re(32, -33, 25, 1.200)} f={EISEN.licht} /><Fl d={reihe(3, (k) => re(34, -30 + k * 3.800, 11, 1.700)).join('')} f={N.weiss} /><Fl d={reihe(3, (k) => re(48, -30 + k * 3.800, 7, 1.700)).join('')} f={O.licht} />
      {M(-32, -6, 0, { g: 0.74, last: 'tasche' })}{M(-19, -6, 3, { g: 0.74 })}{M(10, -7, 4, { g: 0.7, pose: 'geht' })}{M(62, -7, 1, { g: 0.7 })}{M(72, -7, 2, { g: 0.7, last: 'tasche', pose: 'geht' })}
      {/* Vordach als blaues Blechband mit Schrift */}
      <Wellblech x={-74} y={-54} b={200} h={13} s={T} schritt={3} /><Fl d={re(-74, -41.500, 200, 2)} f={T.tief} /><Fl d={re(-74, -55, 200, 1.800)} f={W.licht} /><Fl d={re(-18, -56, 88, 14)} f={W.licht} /><Fl d={re(-18, -43, 88, 1.300)} f={T.tief} /><Text x={26} y={-45.700} g={9.600} f={B.schatten} t="FERRY TO CEBU" /><Rost l={[[-52, -52, 5, 14], [94, -52, 5, 16], [112, -80, 4, 12]]} o={0.45} />
      {[-68, -36, -4, 28, 60, 92, 118].map((x) => <g key={x}><Fl d={re(x - 2.800, -40, 5.600, 40)} f={C.licht} /><Fl d={re(x - 2.800, -40, 1.900, 40)} f={C.schatten} /><Fl d={re(x - 3.800, -4, 7.600, 4) + re(x - 3.800, -40, 7.600, 2.400)} f={C.tief} /></g>)}
      {/* Bänke mit Reisenden, Gepäck, Kofferkarre */}
      {[-20, 76].map((x, i) => <g key={x} transform={`translate(${x} 3)`}><Fl d={re(-13, -14, 26, 1.500) + re(-13, -11, 26, 1.500) + re(-14, -7, 28, 2)} f={HOLZ.licht} /><Li d="M-11 -14V0M11 -14V0" f={HOLZ.schatten} b={1.400} />{M(-6, 1, i + 2, { pose: 'sitzt' })}{M(6, 1, i + 4, { pose: 'sitzt', spiegel: true })}</g>)}
      <g transform="translate(43 5)"><Fl d={re(-9, -5, 21, 1.600)} f={EISEN.grund} /><Li d="M12 -4.500V-22h5" f={EISEN.licht} b={1.400} /><circle cx="-6" cy="-1.500" r="1.900" fill={EISEN.dunkel} /><circle cx="9" cy="-1.500" r="1.900" fill={EISEN.dunkel} /><Fl d={re(-8, -14, 11, 9)} f={P.rot.grund} /><Fl d={re(-8, -14, 11, 1.500)} f={P.rot.licht} /><Fl d={re(3.500, -12, 8, 7)} f={P.ocker.grund} /><Fl d={re(-6, -20, 13, 6)} f={B.licht} /></g>{M(66, 5, 0, { haar: 'kappe', hemd: P.petrol.licht, pose: 'geht' })}
      {/* Kleinbus mit Gepäck auf dem Dach */}
      <g transform="translate(-99 5)" data-fuss="Kleinbus"><Fl d="M-32 0h62l-5 3h-62z" f="#2c3a3a" o={0.28} /><Fl d="M-30 -4v-24q0 -4 4 -4h38q4 0 6 3.500l6 11q5 1 5 5v8.500z" f={W.grund} /><Fl d="M-30 -4v-24q0 -4 4 -4h3v28z" f={W.schatten} /><Fl d="M-30 -13h58.600v4h-58.600z" f={T.grund} /><Fl d={re(-25, -28, 10, 9) + re(-13, -28, 10, 9) + re(-1, -28, 10, 9)} f={GLAS} /><Fl d="M11 -28h2.500q2 0 3 2l4 7h-9.500z" f={GLAS} /><Fl d="M-22 -19l5 -9h2.500l-5 9zM2 -19l5 -9h2l-5 9z" f={N.glas} o={0.7} /><Fl d={re(-28, -34, 38, 1.500)} f={EISEN.grund} /><Fl d={re(-25, -41, 13, 7)} f={P.terra.grund} /><Fl d={re(-10, -40, 10, 6)} f={P.gruen.grund} /><Fl d={re(1, -39, 8, 5)} f={O.grund} /><circle cx="-17" cy="-4" r="5" fill={EISEN.dunkel} /><circle cx="-17" cy="-4" r="2.200" fill={BLECH.licht} /><circle cx="15" cy="-4" r="5" fill={EISEN.dunkel} /><circle cx="15" cy="-4" r="2.200" fill={BLECH.licht} /><Fl d={re(26, -11, 3, 3)} f={LAMPE} /></g>
      <NurNacht>{[-52, -20, 12, 44, 76, 105].map((x) => <circle key={x} cx={x} cy="-38.500" r="1.500" fill={LAMPE} />)}<circle cx="-79" cy="-151" r="1.700" fill={LAMPE} /></NurNacht>
    </g>
  )
}

/* ---------------- Escalante ---------------- */

/** Bootswerft: hohe offene Halle mit Oberlicht, darin ein großes Holzboot mit offenen Spanten auf Pallen, Gerüst, Kettenzug, Zimmerleute */
export function BootsWerft() {
  const D = stufen(ton(P.terra.grund, -0.01, 0.85))
  const V = stufen(HOLZ.grund)
  const T = stufen(P.petrol.grund)
  // Rumpf im Bau: links beplankt und gestrichen, rechts nur Spanten
  const rumpf = 'M-84 -56Q-40 -44 4 -44Q52 -45 92 -70Q82 -30 50 -14H-48Q-74 -24 -84 -56z'
  return (
    <g>
      <Boden l={-132} r={138} />
      <g transform="translate(130 0)"><Palme h={124} neig={12} saat={3} /></g><g transform="translate(-130 0)"><Palme h={106} neig={-12} saat={6} /></g>
      {/* Halle: Giebel von vorn, Oberlicht auf dem First */}
      <Tiefe x={-108} b={222} h={84} t={0.15} s={V} boden={stufen(mische(P.ocker.licht, HOLZ.licht, 0.4))} stuetzen={4} fluchten={8} /><g data-dunkel=""><Fl d="M-108 -84V-90L-25 -126V-134H31V-126L114 -90V-84z" f={mische(V.dunkel, N.dunkel, 0.5)} /></g>
      <Li d="M-104 -84H110M-52 -84V-106M58 -84V-106M3 -84V-126M-52 -84L3 -124L58 -84M-104 -84L-52 -104M110 -84L58 -104M-52 -106L-80 -84M58 -106L86 -84" f={V.licht} b={2.800} /><Li d="M-104 -83H110" f={V.kante} b={0.9} />
      <Lampen l={[[-66, -72, 0.9], [-20, -72, 0.9], [34, -72, 0.9], [80, -72, 0.9]]} />
      {/* Laufkatze mit Kettenzug hebt eine Planke */}
      <Li d="M-100 -79H106" f={O.grund} b={2.600} /><Fl d={re(56, -80, 12, 6)} f={EISEN.grund} /><Li d="M62 -74V-62" f={EISEN.kante} b={0.9} /><Fl d="M34 -62.500l56 -3v2.600l-56 3z" f={HOLZ.kante} /><Li d="M62 -66L46 -61M62 -66L78 -63.500" f={EISEN.licht} b={0.7} />
      {/* Boot: Kiel auf Pallen, Spanten offen, Beplankung */}
      <Fl d={reihe(6, (i) => { const x = -54 + i * 20; return re(x - 6, -4, 12, 4) + re(x - 4.500, -8, 9, 4) + re(x - 3.500, -12, 7, 4) }).join('')} f={HOLZ.schatten} /><Fl d={reihe(6, (i) => { const x = -54 + i * 20; return re(x - 6, -4, 12, 1) + re(x - 4.500, -8, 9, 1) + re(x - 3.500, -12, 7, 1) }).join('')} f={HOLZ.kante} />
      <clipPath id="werftrumpf"><path d={rumpf} /></clipPath>
      <g clipPath="url(#werftrumpf)">
        <Fl d={re(-90, -76, 190, 66)} f={mische(HOLZ.schatten, N.dunkel, 0.3)} />
        <Li d={reihe(9, (i) => `M${18 + i * 9} -72Q${17 + i * 8} -34 ${10 + i * 6} -12`).join('')} f={HOLZ.kante} b={2.600} /><Li d="M10 -36Q56 -38 92 -58M10 -25Q50 -27 80 -42" f={HOLZ.licht} b={2} />
        <Fl d="M-90 -76H8L20 -54L13 -44L24 -34L12 -26L18 -10H-90z" f={T.grund} /><Fl d="M-90 -30H16L12 -26L18 -10H-90z" f={T.schatten} /><Fl d="M-90 -76H8L14 -64Q-30 -58 -90 -72z" f={T.licht} />
        <Fl d="M-90 -50Q-40 -39 14 -40L18 -37.500Q-40 -34 -90 -44z" f={O.licht} /><Fl d="M-90 -44Q-40 -34 18 -36L21 -34Q-40 -31.500 -90 -41z" f={R.grund} />
        <Fl d="M-22 -30L14 -31L24 -34L12 -26L18 -10H-26z" f={HOLZ.licht} /><Li d="M-90 -36Q-40 -26 18 -28M-90 -28Q-40 -20 18 -21M-90 -21Q-40 -15 18 -15.500" f={T.tief} b={0.7} /><Li d="M-22 -26h36M-24 -21h40M-25 -16h42" f={HOLZ.schatten} b={0.8} />
        <Fl d="M-90 -80h12Q-66 -26 -44 -10H-80z" f={T.tief} o={0.5} />
      </g>
      <Li d="M-84 -56Q-40 -44 4 -44Q52 -45 92 -70" f={HOLZ.schatten} b={3} /><Li d="M-84 -56.700Q-40 -44.700 4 -44.700Q52 -45.700 92 -70.700" f={HOLZ.kante} b={1.100} /><Li d="M92 -70Q82 -30 50 -14H-48" f={HOLZ.schatten} b={2.600} />
      {/* Gerüst mit Leuten: einer streicht, einer hämmert, zwei auf Deck */}
      <Li d="M-70 0V-34M-34 0V-34M-74 -20H-30M-74 -31H-30M-70 -20L-34 0" f={HOLZ.licht} b={1.800} /><Fl d={re(-78, -22, 52, 2.400)} f={HOLZ.kante} /><Mensch x={-58} y={-22} g={0.86} hemd={P.ocker.licht} hose={P.blau.schatten} haar="kappe" pose="winkt" saat={1} /><Fl d={re(-46, -26, 5, 4.500)} f={T.licht} />
      {M(-20, -44, 0, { g: 0.82, haar: 'hut' })}{M(30, -44, 2, { g: 0.82, pose: 'winkt' })}<Fl d={re(-6, -50, 13, 6)} f={HOLZ.licht} /><Fl d={re(-6, -50, 13, 1.400)} f={HOLZ.kante} />
      <Li d="M66 0L76 -40M75 0L81 -40M67.500 -6h8.500M69 -13h8.500M70.800 -20h8M72.500 -27h7.500M74.200 -34h6.500" f={HOLZ.kante} b={1.300} />
      {/* Pfosten und Dach */}
      {[-106, 112].map((x) => <g key={x}><Fl d={re(x - 3.500, -86, 7, 86)} f={V.grund} /><Fl d={re(x - 3.500, -86, 2.300, 86)} f={V.schatten} /><Fl d={re(x + 2, -86, 1.500, 86)} f={V.kante} /><Fl d={re(x - 5, -6, 10, 6)} f={BET.licht} /></g>)}
      <Fl d="M-128 -80L-24 -124V-134L-132 -88z" f={D.schatten} /><Fl d="M134 -80L30 -124V-134L138 -88z" f={D.licht} /><Fl d="M-132 -88L-24 -134v2L-131.500 -86.200z" f={D.kante} /><Fl d="M138 -88L30 -134v2L137.500 -86.200z" f={D.kante} /><Rost l={[[-92, -100, 4, 8], [70, -112, 4, 9], [104, -98, 4, 9]]} o={0.6} />
      <Fl d={re(-26, -146, 58, 14)} f={GLAS} /><NurNacht><Fl d={re(-26, -146, 58, 14)} f={LAMPE} o={0.7} /></NurNacht><Fl d={reihe(8, (i) => re(-26 + i * 8.150, -146, 1.400, 14)).join('')} f={W.licht} /><Fl d="M-20 -132l6 -14h4l-6 14zM12 -132l6 -14h6l-6 14z" f={N.glas} o={0.5} /><Fl d="M-36 -144L3 -160L42 -144v3.500L3 -156L-36 -140.500z" f={D.grund} /><Fl d="M-36 -144L3 -160L42 -144v1.200L3 -158.600L-36 -142.800z" f={D.kante} /><Fl d="M-26 -146h58L3 -156z" f={D.tief} />
      <Band x={3} y={-97} t="BOAT BUILDERS" g={10} s={B} />
      {/* Hof: Brettersäge mit Spänen, Holzstapel, kleines Auslegerboot auf Böcken */}
      <g transform="translate(-112 5)"><Fl d={reihe(5, (i) => re(-20 + (i % 2) * 2, -4 - i * 4, 38, 3.200)).join('')} f={HOLZ.licht} /><Fl d={reihe(5, (i) => re(-20 + (i % 2) * 2, -1.700 - i * 4, 38, 0.9)).join('')} f={HOLZ.schatten} /><Fl d={reihe(5, (i) => re(15 + (i % 2) * 2, -4 - i * 4, 3, 3.200)).join('')} f={HOLZ.kante} /></g>
      <g transform="translate(100 4)"><Fl d={re(-14, -13, 28, 2.600)} f={EISEN.licht} /><Li d="M-11 -11L-13 0M11 -11L13 0M-12 -5h24" f={EISEN.grund} b={1.500} /><path d="M-5 -13a6 6 0 0 1 12 0z" fill={BLECH.kante} /><Fl d="M-26 -16h34v2.600h-34z" f={HOLZ.kante} /><Fl d="M-10 2q8 -5 24 0z" f={P.ocker.licht} /></g>{M(82, 5, 5, { haar: 'hut' })}{M(-84, 5, 3, { pose: 'geht' })}
      <NurNacht>{[-96, 102].map((x) => <circle key={x} cx={x} cy="-78" r="1.900" fill={LAMPE} />)}</NurNacht>
    </g>
  )
}

/* ---------------- Estancia ---------------- */

/** Fischhalle: breite, tiefe Markthalle unter gestuftem Dach, darauf der große Fisch; vorn schräge Tische mit Eis, hinten Reihen von Ständen */
export function EstanciaHalle() {
  const C = stufen(mische(P.ocker.licht, P.creme.licht, 0.35))
  const EIS = stufen(mische(N.glas, N.weiss, 0.6))
  const fische = (x: number, y: number, n: number, q: number) => reihe(n, (i) => { const a = x + i * q; return `M${z(a)} ${z(y)}q-1.500 -4 0.600 -8.500l-1.600 -2.200h4.400l-1.600 2.200q2.100 4.500 0.600 8.500q-1.200 1.600 -2.400 0z` }).join('')
  return (
    <g>
      <Boden l={-128} r={126} />
      {/* Inneres: Fluchten, hintere Standreihe, Leute in zwei Tiefen */}
      <Tiefe x={-114} b={228} h={60} t={0.15} s={C} boden={stufen(mische(N.betonS, P.petrol.licht, 0.35))} stuetzen={5} fluchten={10} />
      <Fl d={reihe(5, (i) => re(-74 + i * 31, -25, 24, 9)).join('')} f={B.schatten} /><Fl d={reihe(5, (i) => re(-74 + i * 31, -26.500, 24, 2.400)).join('')} f={EIS.schatten} /><Fl d={reihe(5, (i) => reihe(5, (k) => re(-72 + i * 31 + k * 4.300, -28, 3, 1.800)).join('')).join('')} f={BLECH.licht} />{[-68, -42, -30, -6, 6, 26, 50, 62].map((x, i) => M(x, i % 3 ? -25 : -12, i, { g: i % 3 ? 0.55 : 0.68, halb: !!(i % 3) }))}
      <Lampen l={[[-62, -44, 0.65], [-31, -44, 0.65], [0, -44, 0.65], [31, -44, 0.65], [62, -44, 0.65], [-88, -43, 1.150], [-44, -43, 1.150], [0, -43, 1.150], [44, -43, 1.150], [88, -43, 1.150]]} />
      {/* nasser Boden: Lichtstreifen */}
      <Fl d={reihe(9, (i) => re(-100 + i * 24 + zufall(i) * 8, -3 - zufall(i * 2) * 8, 11, 0.900)).join('')} f={N.glas} o={0.45} />
      {/* vordere Tische: schräg gestellt, Eis, Fische in Reihen, Preisschilder; dahinter Händler */}
      {[-88, -44, 0, 44, 88].map((x, i) => { const s = stufen([P.blau.grund, P.petrol.grund, P.rot.grund, P.gruen.grund, P.blau.grund][i]); return (
        <g key={x} transform={`translate(${x} 0)`}>
          <Mensch halb x={(i % 2) * 8 - 4} y={-13} g={0.95} hemd={HEMD[(i + 1) % 6]} hose={P.blau.schatten} haar={(['kappe', 'zopf', 'hut', 'lang', 'kurz'] as const)[i]} pose={i === 2 || i === 4 ? 'winkt' : 'steht'} saat={i + 3} />
          <Fl d="M-16 -20H16L18.500 -7H-18.500z" f={EIS.licht} /><Fl d="M-16 -20H16l0.500 2.500H-16.500z" f={N.weiss} /><Fl d={fische(-14, -8.500, i % 2 ? 5 : 7, i % 2 ? 6.600 : 4.500)} f={i % 2 ? P.terra.licht : BLECH.schatten} /><Fl d={fische(-13.400, -9.500, i % 2 ? 5 : 7, i % 2 ? 6.600 : 4.500).replace(/2\.400 0z/g, '1.100 0z')} f={i % 2 ? O.kante : BLECH.kante} o={0.8} />
          <Fl d="M-18.500 -7H18.500V0H-18.500z" f={s.grund} /><Fl d={re(-18.500, -7, 9, 7)} f={s.schatten} /><Fl d={re(-19.500, -8, 39, 2)} f={s.kante} /><Li d="M10 -20v-6" f={HOLZ.schatten} b={0.8} /><Fl d={re(5.500, -31, 9, 6)} f={N.weiss} /><Fl d={re(7, -29, 6, 1) + re(7, -27, 4, 0.900)} f={P.rot.grund} />
        </g>) })}
      {/* Säulen: gelb, unten blau gekachelt, Kratzer */}
      {[-114, -66, -22, 22, 66, 114].map((x) => <g key={x}><Fl d={re(x - 3.500, -62, 7, 62)} f={C.grund} /><Fl d={re(x - 3.500, -62, 2.400, 62)} f={C.schatten} /><Fl d={re(x + 2, -62, 1.500, 62)} f={C.kante} /><Fl d={re(x - 4.200, -15, 8.400, 15)} f={B.grund} /><Fl d={re(x - 4.200, -15, 2.800, 15)} f={B.schatten} /><Li d={`M${x - 4.200} -10h8.400M${x - 4.200} -5h8.400`} f={B.licht} b={0.5} /><Fl d={`M${x - 3.500} -62l-6 0l6 8zM${x + 3.500} -62h6l-6 8z`} f={C.schatten} /></g>)}
      {/* unteres Dach: Blechbahnen, ausgebesserte Platten, Regenrinne */}
      <Fl d="M-130 -58L-88 -88H88L130 -58z" f={R.grund} /><Fl d="M-130 -58L-88 -88h12L-108 -58z" f={R.schatten} /><Fl d="M88 -88L130 -58H108L78 -88z" f={R.licht} /><Fl d={reihe(41, (i) => { const x = -124 + i * 6.200; return `M${z(x)} -58L${z(x * 0.677)} -88h1L${z(x + 1.6)} -58z` }).join('')} f={R.tief} o={0.5} />
      <Fl d="M-70 -80l15 0l-2 11h-16z" f={P.terra.licht} o={0.85} /><Fl d="M52 -74l13 0l3 9h-14z" f={BLECH.licht} o={0.8} /><Rost l={[[-34, -86, 5, 24], [14, -86, 4, 18], [84, -80, 5, 20], [-96, -78, 4, 17]]} o={0.5} />
      <Fl d={re(-132, -60, 264, 3.400)} f={W.schatten} /><Fl d={re(-132, -60, 264, 1.100)} f={W.kante} /><Li d="M-119 -57V0M119 -57V0" f={W.schatten} b={2} />
      {/* Lüftungsband mit Lamellen, oberes Dach */}
      <Fl d={re(-64, -101, 128, 14)} f={C.schatten} /><Fl d={reihe(4, (i) => re(-62 + i * 31.300, -99.500, 29, 11)).join('')} f={mische(C.dunkel, N.dunkel, 0.4)} /><NurNacht><Fl d={reihe(4, (i) => re(-62 + i * 31.300, -99.500, 29, 11)).join('')} f={LAMPE} o={0.7} /></NurNacht><Fl d={reihe(4, (r) => reihe(4, (i) => re(-62 + i * 31.300, -99 + r * 2.900, 29, 1.400)).join('')).join('')} f={C.licht} />
      <Fl d="M-80 -99L-54 -117H54L80 -99z" f={R.grund} /><Fl d="M-80 -99L-54 -117h9L-64 -99z" f={R.schatten} /><Fl d="M54 -117L80 -99H64L46 -117z" f={R.licht} /><Fl d={reihe(23, (i) => { const x = -74 + i * 6.700; return `M${z(x)} -99L${z(x * 0.675)} -117h0.900L${z(x + 1.4)} -99z` }).join('')} f={R.tief} o={0.45} /><Fl d={re(-82, -101, 164, 3)} f={W.schatten} /><Fl d={re(-82, -101, 164, 1)} f={W.kante} />
      <g transform="translate(0 -116)"><Dachfisch /></g><Band x={0} y={-82} t="FISH MARKET" g={10} s={B} />
      {/* Hof: Handkarren mit Kisten, Körbe, Träger, Motorrad-Kühlbox */}
      <g transform="translate(-124 5)"><Fl d={re(-16, -14, 30, 3)} f={HOLZ.licht} /><Li d="M14 -13l11 -9" f={HOLZ.schatten} b={1.800} /><circle cx="-3" cy="-6" r="6.400" fill={EISEN.schatten} /><circle cx="-3" cy="-6" r="3.600" fill={BLECH.licht} /><circle cx="-3" cy="-6" r="1.200" fill={EISEN.dunkel} />{[-8, 5].map((x, i) => <g key={x}><Fl d={fische(x - 4, -22, 3, 4)} f={BLECH.licht} /><Fl d={re(x - 6, -23, 12, 9)} f={[P.ocker.licht, P.blau.licht][i]} /><Fl d={re(x - 6, -23, 12, 2)} f={N.weiss} /></g>)}</g>{M(-96, 5, 0, { pose: 'geht', haar: 'hut' })}{M(-26, 6, 3, { last: 'korb', pose: 'geht' })}{M(120, 5, 4, { last: 'korb' })}
      <NurNacht>{[-110, -66, -22, 22, 66, 110].map((x) => <circle key={x} cx={x} cy="-55.500" r="1.500" fill={LAMPE} />)}</NurNacht>
    </g>
  )
}
