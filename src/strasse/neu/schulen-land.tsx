// Landschulen der Linie nach Norden und Süden (Cabatuan, Janiuay, Oton, Miag-ao) nach echten Vorbildern (referenzen/QUELLEN.md, STIL.md §32).
// Fußlinie y = 0, Mitte x = 0.
import { mische, N, P, ton } from '../farben'
import { BAMBUS, BETON, EISEN, Fahnen, Fl, HOLZ, INNEN, INNEN_W, LAMPE, Li, re, reihe, stufen, Text, Topf, z } from '../bauten/teile'
import { Boden, Glocke, Uhr } from './bauteile-wz'
import { Haengematte } from './dorfleben'
import { Busch, graeser, Krone, LAUB, LAUB_KUEHL, Mensch, Palme } from './natur'
import { Nipadach, ROSTB } from './provinz'
import { Ashoka, DORF, Feger, Gang, GRUENE, Halle, Klasse, Lehrkraft, Nachtlampe, Reifen, Rippendach, Schueler, SPORT, STADT, Wachmann, Wassertank, Zeit } from './schulteile'

/* ---------------- Cabatuan: Landwirtschaftsschule ---------------- */

/** Lange, niedrige Klassenreihe mit grünem Dach, auf das der Name gemalt ist, davor zweifarbige Baluster; rechts das Schattennetz
 *  mit Setzlingen auf Tischen und der Wassertank */
export function FarmSchool() {
  const W = stufen(mische(P.ocker.licht, P.creme.licht, 0.42))
  const D = stufen(mische(P.gruen.grund, P.petrol.grund, 0.38))
  const G = stufen(P.gruen.grund)
  const C = stufen(ton(P.creme.licht, 0.01, 0.8))
  const F = -7
  const feld = (x: number, i: number, offen?: boolean) => (
    <g key={x}>
      <Fl d={re(x, F - 30, 9, 30)} f={C.licht} /><Fl d={re(x + 1.200, F - 28.800, 6.600, 28.800)} f={i % 2 ? INNEN_W : G.schatten} />
      <Fl d={re(x + 12, F - 28, 24, 18)} f={C.licht} />
      {offen ? <Klasse x={x + 13.300} y={F - 11.300} b={21.400} h={15.400} saat={i} wand={P.gruen.licht} u={DORF} kinder={3} /> : <><Fl d={re(x + 13.300, F - 26.700, 21.400, 15.400)} f={INNEN} /><Fl d={reihe(6, (j) => re(x + 13.300, F - 26.500 + j * 2.550, 10.200, 1.700) + re(x + 24.500, F - 26.500 + j * 2.550, 10.200, 1.200)).join('')} f={N.glasS} /></>}
      <Fl d={re(x + 11, F - 10.200, 26, 1.600)} f={C.kante} />
    </g>
  )
  return (
    <g>
      <Boden l={-136} r={134} />
      {/* ---- Baumreihe dahinter ---- */}
      <Krone saat={5} s={LAUB_KUEHL} ballen={[[-112, -78, 26, 16], [-78, -90, 30, 18], [-42, -82, 24, 15]]} /><Krone saat={8} s={LAUB} ballen={[[2, -86, 28, 17], [34, -76, 22, 14]]} />
      {/* ---- Klassenreihe: Rückwand im Schatten der Veranda ---- */}
      <Fl d={re(-128, -48, 172, 48)} f={W.schatten} /><Fl d={re(-128, F - 9, 172, 9)} f={G.schatten} />
      {[-124, -84, -14].map((x, i) => feld(x, i + 1, i !== 1))}
      {/* offener Durchgang in der Mitte: hinten der Hof */}
      <Fl d={re(-46, -46, 28, 40)} f={mische(P.gruen.licht, N.glas, 0.35)} /><Fl d="M-46 -7v-14q7 -7 14 -2q8 -6 14 1v15z" f={LAUB.grund} /><Fl d="M-46 -7l5 -5h18l5 5z" f={BETON.licht} /><Fl d={re(-47, -46, 3, 40) + re(-20, -46, 3, 40)} f={C.schatten} />
      <Fl d="M26 -7v-30h16v30z" f={C.licht} /><Fl d={re(28, -35, 12, 13)} f={HOLZ.schatten} /><Fl d={re(29.200, -33.800, 4, 5) + re(34.800, -33.800, 4, 4)} f={N.weiss} /><Fl d={re(29.200, -27.500, 5, 4) + re(35.600, -28, 3, 4.500)} f={P.ocker.licht} />
      <Fl d={re(-128, -48, 172, 9)} f={mische(W.tief, N.dunkel, 0.35)} o={0.75} /><Nachtlampe x={-68} y={-38} h={30} /><Nachtlampe x={18} y={-38} h={30} />
      <Fahnen l={[[-46, -38, 4, 14], [38, -36, 4, 18]]} auf={W.schatten} o={0.35} />
      <Fl d={re(-132, F, 180, 7)} f={BETON.licht} /><Fl d={re(-132, F, 180, 1.300)} f={BETON.kante} /><Fl d={re(-132, -1.500, 180, 1.500)} f={BETON.tief} />
      <Zeit
        morgen={<Schueler l={[[-104, F, 0.76, '.'], [-60, F, 0.76, 'W'], [0, F, 0.76, '.']]} u={DORF} ranzen />}
        mittag={<Schueler l={[[-90, F, 0.76, 'l'], [16, F, 0.76, 'W']]} u={DORF} />}
        abend={<Feger x={-6} y={F} i={1} />}
      />
      {/* Pfosten und Baluster, gelb und grün im Wechsel */}
      <Fl d={reihe(22, (i) => (i % 2 ? '' : re(-129 + i * 3.900, F - 10, 2.400, 10))).join('') + reihe(15, (i) => (i % 2 ? '' : re(-12 + i * 3.900, F - 10, 2.400, 10))).join('')} f={P.ocker.licht} /><Fl d={reihe(21, (i) => (i % 2 ? re(-129 + i * 3.900, F - 10, 2.400, 10) : '')).join('') + reihe(15, (i) => (i % 2 ? re(-12 + i * 3.900, F - 10, 2.400, 10) : '')).join('')} f={G.licht} /><Fl d={re(-131, F - 12, 85, 2.300) + re(-16, F - 12, 62, 2.300)} f={C.licht} /><Fl d={re(-131, F - 9.900, 85, 0.800) + re(-16, F - 9.900, 62, 0.800)} f={C.tief} />
      {[-131, -88.500, -48, -18, 13, 42.500].map((x) => <g key={x}><Fl d={re(x, -50, 4, 44)} f={G.licht} /><Fl d={re(x, -50, 1.400, 44)} f={G.schatten} /></g>)}
      {[-116, -74, 0, 30].map((x, i) => <Topf key={x} x={x} y={F - 12} g={0.62} bluete={[P.rot.licht, P.ocker.licht, N.weiss, P.rot.licht][i]} saat={i + 3} />)}
      {/* ---- Dach mit gemaltem Namen, Durchgang mit eigenem kleinen Giebel ---- */}
      <Rippendach x={-140} y={-48} b={194} h={29} e={20} s={D} saat={4} rost={ROSTB.grund} />
      <Text x={-82} y={-57} g={12} f={C.licht} t="FARM" sperr={0.1} /><Text x={12} y={-57} g={12} f={C.licht} t="SCHOOL" sperr={0.06} />
      <Fl d="M-56 -46L-32 -72L-8 -46z" f={W.licht} /><Fl d="M-56 -46L-32 -72v9L-47 -46z" f={W.schatten} /><Fl d="M-62 -44L-32 -76L-2 -44h-8L-32 -68L-54 -44z" f={D.schatten} /><Fl d="M-32 -76L-2 -44h-3L-32 -73z" f={D.kante} /><circle cx="-32" cy="-55" r="5.500" fill={P.ocker.licht} /><Fl d="M-32.600 -50.500v-7l-3 -2.500l3 1v-2.500h1.200v2.500l3 -1l-3 2.500v7z" f={G.schatten} />
      {/* ---- Schattennetz rechts: Tische mit Setzlingen, Kinder an der Arbeit ---- */}
      <Fl d={re(66, -44, 66, 40)} f={mische(LAUB.grund, N.glas, 0.3)} o={0.75} /><Fl d={reihe(5, (i) => re(68 + i * 13.500, -40, 1.400, 38)).join('')} f={G.schatten} />
      <Fl d={re(70, -24, 58, 2.200)} f={HOLZ.licht} /><Fl d={reihe(4, (i) => re(72 + i * 17, -22, 1.600, 12)).join('')} f={HOLZ.schatten} /><Fl d={reihe(11, (i) => `M${74 + i * 5} -24q-3.500 -5 -0.500 -8q1 4 1 8zM${74.500 + i * 5} -24q3 -4 2.500 -7q-3 2 -2.500 7z`).join('')} f={LAUB.licht} />
      <Zeit morgen={<Lehrkraft x={86} y={-4} f={P.rot.licht} i={2} />} mittag={<><Lehrkraft x={112} y={-6} f={P.ocker.licht} i={3} pose="winkt" spiegel /><Schueler l={[[80, -5, 0.8, 'w'], [94, -5, 0.8, '.']]} u={GRUENE} /></>} abend={<Schueler l={[[88, -5, 0.8, '.']]} u={GRUENE} />} />
      <Fl d={re(64, -13, 70, 2.600)} f={HOLZ.kante} /><Fl d={reihe(4, (i) => re(67 + i * 20.500, -10.500, 2, 10.500)).join('')} f={HOLZ.schatten} /><Fl d={reihe(10, (i) => re(67 + i * 6.500, -18, 5, 5)).join('')} f={P.terra.schatten} /><Fl d={reihe(10, (i) => (i % 3 === 2 ? '' : `M${69.500 + i * 6.500} -18q-4.500 -4 -2 -8q2.500 3 2.500 8zM${69.500 + i * 6.500} -18q4 -5 2.500 -9q-3 3 -2.500 9z`)).join('')} f={LAUB.grund} /><circle cx="87.500" cy="-21" r="2" fill={P.rot.licht} /><circle cx="107" cy="-21" r="2" fill={P.ocker.licht} /><circle cx="126.500" cy="-21" r="2" fill={P.rot.licht} />
      <Fl d={[62, 96, 130].map((x) => re(x, -50, 3.200, 50)).join('')} f={G.licht} /><Fl d={[62, 96, 130].map((x) => re(x, -50, 1.200, 50)).join('')} f={G.schatten} />
      <Fl d="M56 -46Q97 -78 138 -46z" f={D.tief} /><Fl d={reihe(10, (i) => { const k = (i + 1) / 11, x = 56 + 82 * k, h = 32 * 2 * k * (1 - k); return `M${z(x)} -46v${z(-h)}h1v${z(h)}z` }).join('')} f={D.dunkel} /><Fl d="M56 -46Q97 -78 138 -46h-4Q97 -74 60 -46z" f={D.licht} /><Fl d="M62 -54q35 -18 70 0v3q-35 -18 -70 0z" f={D.schatten} /><Fl d={re(55, -47, 84, 2.400)} f={G.licht} />
      <Wassertank x={54} h={70} f={stufen(P.blau.grund)} />
      {/* ---- vorn: Schubkarre, Säcke, Reifenbeet, Vogelscheuche ---- */}
      {/* Vogelscheuche: Pfahl statt Beinen, weit ausgestreckte Bambusarme mit Strohbüscheln, zerfranstes Hemd, ein Spatz auf dem Arm */}
      <g transform="translate(-122 7)"><Li d="M0 1v-33M-16 -25.500L16 -27" f={BAMBUS.schatten} b={1.900} /><Li d="M0 1v-14" f={BAMBUS.licht} b={0.800} /><Fl d="M-15 -25.600l-5.500 -3l1.600 2.800l-3.200 0.800l3.400 1l-1.600 2.800l5.500 -2.600zM15 -27l5.500 -3.200l-1.500 3l3.200 0.500l-3.200 1.200l1.700 2.600l-5.700 -2.300z" f={P.ocker.licht} /><Fl d="M-13 -28.500q13 -2.500 26 -1l0.500 5.300l-7.300 0.200l0.800 9l-2.400 -2l-1.800 3.200l-2.300 -2.600l-2 3l-2.200 -3l-2.300 2l0.500 -9.400l-7.800 0.400z" f={P.rot.licht} /><Fl d="M-13 -28.500q4 -0.900 8.500 -1.300l-0.700 14.900l-0.800 0.700l0.500 -9.400l-7.800 0.400z" f={P.rot.grund} /><Fl d="M1.500 -22.500h4v4h-4z" f={P.ocker.licht} /><Fl d="M-3.600 -29.500q-1.800 -7.500 3.600 -7.700q5.400 0.200 3.600 7.700l-1.500 1.800l-1 -1.200l-1.200 1.500l-1.200 -1.500l-1 1.200z" f={P.creme.grund} /><Li d="M-2 -34.200l1.300 1.300M-0.700 -34.200l-1.300 1.300M0.900 -34.200l1.300 1.300M2.200 -34.200l-1.300 1.300M-1.400 -31.200h2.800" f={HOLZ.dunkel} b={0.600} /><Fl d="M-9 -35.800q9 -3 18 0l-4.800 -1.800l-4 -5.500l-4.400 5.500z" f={BAMBUS.grund} /><Fl d="M8 -28.600q0.200 -3.200 3.200 -3.200l1.200 -1.300l1.100 1l1.400 0.400l-1.300 0.700q-0.300 2.600 -2.600 2.700l-3.700 1z" f={HOLZ.dunkel} /></g>
      <Reifen x={-104} y={4} n={3} saat={3} /><g transform="translate(24 4)"><Fl d="M-9 -7h16l-3 6h-9z" f={P.rot.grund} /><Li d="M7 -7l8 -2M-6 -1v3" f={EISEN.licht} b={1.200} /><circle cx="3" cy="0" r="2.600" fill={EISEN.dunkel} /><Fl d="M-7 -7q3 -5 6 -3q4 -3 6 3z" f={LAUB.licht} /></g>
      <Fl d="M112 5q-2 -9 4 -10q7 1 5 10zM120 5q-1 -8 5 -9q6 1 4 9z" f={BAMBUS.grund} /><Fl d="M112 5q-2 -9 4 -10q-3 4 -1.500 10z" f={BAMBUS.schatten} />
      <Zeit
        morgen={<Schueler l={[[-74, 6, 0.8, '.'], [-64, 6, 0.78, '.'], [-54, 6, 0.8, 'W'], [6, 6, 0.8, 'h'], [16, 6, 0.8, 'h']]} u={DORF} ranzen />}
        mittag={<Schueler l={[[-84, 6, 0.8, 'k'], [-70, 7, 0.8, 'w'], [38, 6, 0.8, '.']]} u={GRUENE} />}
        abend={<><Schueler l={[[36, 6, 0.8, 'r'], [-66, 6, 0.8, '.']]} u={DORF} ranzen /><Feger x={-90} y={6} i={2} /></>}
        nacht={<Wachmann x={-62} y={4} />}
      />
    </g>
  )
}

/* ---------------- Janiuay: National High School hinter Mauer und Tor ---------------- */

/** Von der Straße sieht man zuerst Mauer und Betonbogen; dahinter links der alte Walmdachbau, in der Mitte die Halle, rechts der
 *  dreistöckige Neubau mit offenen Gängen und dem Treppenturm */
export function TorHighSchool() {
  const S = stufen(mische(P.creme.licht, P.gruen.licht, 0.2))
  const K = stufen(P.gruen.schatten)
  const C = stufen(ton(P.creme.licht, 0.01, 0.8))
  const A = stufen(mische(P.ocker.licht, P.creme.grund, 0.35))
  const R = stufen(ton(mische(P.terra.grund, P.rot.schatten, 0.3), 0, 0.95))
  const M = stufen(mische(P.creme.grund, P.gruen.licht, 0.16))
  return (
    <g>
      <Boden l={-136} r={138} />
      {/* ---- Halle in der Mitte, weit hinten ---- */}
      <g transform="translate(-8 -4) scale(0.86)"><Halle x={0} b={96} h={50} stich={20} d={stufen(P.blau.grund)} t={stufen(P.rot.licht)} wand={C} saat={5} /></g>
      {/* ---- Altbau links ---- */}
      <Ashoka x={-128} h={92} saat={3} />
      <Fl d={re(-122, -50, 84, 50)} f={A.grund} /><Fl d={re(-122, -50, 5, 50)} f={A.schatten} /><Fl d={re(-122, -50, 84, 9)} f={A.tief} o={0.8} />
      {[-114, -88, -62].map((x, i) => <g key={x}><Fl d={re(x - 1.500, -40, 23, 22)} f={C.licht} /><Fl d={re(x, -38.500, 20, 19)} f={i === 1 ? INNEN_W : INNEN} /><Fl d={reihe(3, (j) => `M${x + 0.500 + j * 6.700} -38h5.600v18h-5.600z`).join('')} f={i === 1 ? INNEN_W : N.glasS} o={0.95} /><Li d={`M${x + 6.700} -38.500v19M${x + 13.300} -38.500v19M${x} -29h20`} f={C.kante} b={1.200} /></g>)}
      <Zeit mittag={<Schueler l={[[-82, -13, 0.74, '.'], [-74, -13, 0.74, 'w']]} u={GRUENE} halb />} morgen={<Lehrkraft x={-78} y={-12} f={P.rot.licht} i={1} halb />} />
      <Rippendach x={-134} y={-48} b={106} h={32} e={26} s={R} saat={7} rost={ROSTB.licht} />
      <Fl d="M-92 -76L-81 -86L-70 -76z" f={A.licht} /><Li d="M-95 -74.500L-81 -88L-67 -74.500" f={R.kante} b={2.600} /><Uhr x={-81} y={-78.500} r={4} s={A} wann={[7, 25]} />
      {/* ---- Neubau rechts: drei Geschosse mit Gängen, Treppenturm innen ---- */}
      <Fl d={re(38, -124, 100, 124)} f={S.schatten} />
      {[-3, -40, -76].map((y, k) => <Gang key={y} x={50} y={y} b={88} n={3} h={35} s={S} c={C} k={K} saat={k + 4} art={k ? 'platte' : 'offen'} />)}
      <Zeit morgen={<Schueler l={[[70, -40, 0.74, '.'], [112, -76, 0.74, 'W']]} u={GRUENE} halb ranzen />} mittag={<Schueler l={[[66, -40, 0.74, '.'], [76, -40, 0.74, 'W'], [120, -40, 0.74, 'l'], [98, -76, 0.74, '.']]} u={GRUENE} halb />} abend={<Schueler l={[[104, -40, 0.74, 'W']]} u={GRUENE} halb />} />
      <Fl d={re(50, -51, 88, 11) + re(50, -87, 88, 11)} f={C.grund} /><Fl d={reihe(14, (i) => re(52 + i * 6.200, -48, 3.500, 4.600) + re(52 + i * 6.200, -84, 3.500, 4.600)).join('')} f={C.tief} /><Fl d={re(50, -52, 88, 2) + re(50, -88, 88, 2)} f={C.licht} /><Fl d={[78, 107].map((x) => re(x, -76, 4, 36) + re(x, -112, 4, 36)).join('')} f={C.licht} /><Fl d={[78, 107].map((x) => re(x, -76, 1.400, 36) + re(x, -112, 1.400, 36)).join('')} f={C.schatten} />
      <Fl d={re(28, -132, 24, 132)} f={K.grund} /><Fl d={re(28, -132, 6, 132)} f={K.schatten} /><Fl d={re(50, -132, 2, 132)} f={K.licht} /><Fl d={re(36, -108, 10, 24) + re(36, -74, 10, 24)} f={INNEN_W} /><Li d="M36 -92l10 -8M36 -84l10 -8M36 -58l10 -8M36 -50l10 -8M36 -96h10M36 -62h10" f={K.kante} b={1.200} /><circle cx="41" cy="-120" r="6" fill={P.ocker.licht} /><Fl d="M36.500 -118q2.500 -1.500 4.500 0q2 -1.500 4.500 0v-4q-2.500 -1.500 -4.500 0q-2 -1.500 -4.500 0z" f={N.weiss} />
      <Fl d={re(24, -135, 32, 4)} f={C.licht} /><Fl d={re(24, -131, 32, 1.300)} f={C.tief} /><Fl d={re(50, -116, 92, 4)} f={C.licht} /><Fl d={re(50, -112, 92, 1.300)} f={C.tief} /><Fl d="M54 -116L62 -127H132L140 -116z" f={R.grund} /><Fl d={reihe(15, (i) => re(62 + i * 5, -127, 1, 11)).join('')} f={R.schatten} /><Fl d={re(61, -128, 72, 1.800)} f={R.kante} />
      <Fahnen l={[[52, -108, 4, 16], [132, -72, 4, 14], [30, -128, 5, 24]]} auf={S.schatten} o={0.32} />
      {/* ---- Hof hinter dem Tor ---- */}
      <Fl d={re(-134, -3, 270, 4)} f={BETON.licht} />
      <Zeit
        morgen={<Schueler l={[...reihe(4, (i): [number, number, number, string] => [-16 + i * 8, -3, 0.72, 'h']), [22, -2, 0.76, 'h']]} u={GRUENE} />}
        mittag={<Schueler l={[[-14, -3, 0.74, 'r'], [2, -3, 0.74, 'W'], [14, -2, 0.76, '.']]} u={GRUENE} />}
        abend={<Feger x={6} y={-2} i={2} u={GRUENE} />}
      />
      {/* ---- Mauer mit Wandbild, Tor ---- */}
      {[[-134, 98], [38, 98]].map(([x, b], i) => (
        <g key={x}>
          <Fl d={re(x, -21, b, 23)} f={M.grund} /><Fl d={re(x + 3, -17, b - 6, 14)} f={i ? P.petrol.licht : P.blau.licht} />
          {i ? <><Fl d={`M${x + 3} -3v-5q12 -6 24 -2t26 -1t24 0t${b - 80} -2v10z`} f={P.gruen.grund} /><circle cx={x + 20} cy="-12" r="3.200" fill={P.ocker.licht} /><Fl d={reihe(5, (k) => `M${x + 36 + k * 11} -4v-6l-3 0l5 -5l5 5h-3v6z`).join('')} f={N.weiss} /></> : <><Fl d={reihe(7, (k) => { const f = x + 10 + k * 13; return `M${f - 2} -4l-1 -5l-3.500 -4l1 -0.800l3.500 3l3.500 -3l1 0.800l-3.500 4l-0.500 5z` }).join('')} f={P.ocker.licht} /><Fl d={reihe(7, (k) => `M${x + 8 + k * 13} -14.200a1.900 1.900 0 1 0 3.800 0a1.900 1.900 0 1 0 -3.800 0z`).join('')} f={HOLZ.licht} /></>}
          <Fl d={re(x, -21, 2.500, 23)} f={M.schatten} /><Fl d={re(x - 1, -23, b + 2, 3)} f={M.licht} /><Fl d={re(x - 1, -20, b + 2, 1)} f={M.tief} />
          <Li d={reihe(Math.floor(b / 5), (k) => `M${x + 3 + k * 5} -23v-7`).join('') + `M${x} -28h${b}`} f={K.licht} b={1.100} /><Fahnen l={[[x + b * 0.4, -20, 5, 12]]} auf={M.grund} o={0.35} />
        </g>
      ))}
      <Li d="M-24 -2v-24M-20 -2v-25M-16 -2v-26M24 -2v-24M20 -2v-25M16 -2v-26M-27 -6h13M27 -6h-13M-27 -22l13 -4M27 -22l-13 -4" f={K.licht} b={1.300} />
      {[-33, 33].map((x) => <g key={x}><Fl d={re(x - 5.500, -58, 11, 60)} f={C.grund} /><Fl d={re(x - 5.500, -58, 3.200, 60)} f={C.schatten} /><Fl d={re(x + 3.800, -58, 1.700, 60)} f={C.kante} /><Fl d={re(x - 7, -5, 14, 7)} f={K.grund} /><Fl d={re(x - 7, -5, 14, 1.200)} f={K.licht} /><Fl d={re(x - 6.500, -36, 13, 2)} f={C.licht} /></g>)}
      <path d="M-43 -54v-11h9q4 -11 34 -12q30 1 34 12h9v11z" fill={C.licht} /><path d="M-43 -65h9q4 -11 34 -12q30 1 34 12h9v1.600h-9.800q-4 -11 -33.200 -12q-29.200 1 -33.200 12h-9.800z" fill={C.kante} /><path d="M-43 -54h86v2.500h-24q-3 5 -19 5t-19 -5h-24z" fill={C.schatten} /><Fl d={re(-43, -55.500, 86, 1.500)} f={C.tief} />
      <Text x={0} y={-66.500} g={7.400} f={K.schatten} t="NATIONAL" sperr={0.08} /><Text x={0} y={-58} g={7.400} f={K.schatten} t="HIGH SCHOOL" sperr={0.02} /><Fahnen l={[[-41, -62, 5, 8], [32, -60, 6, 8]]} auf={C.licht} o={0.35} /><Nachtlampe x={0} y={-49} h={40} />
      {[-54, 56].map((x, i) => <g key={x} transform={`translate(${x} 4)`}><Busch b={26} h={12} saat={i + 4} bluete={i ? P.rot.licht : P.ocker.licht} /></g>)}
      <Zeit
        morgen={<Schueler l={[[-12, 8, 0.86, '.'], [12, 7, 0.86, 'W'], [-112, 7, 0.86, '.'], [-102, 7, 0.86, 'W']]} u={GRUENE} ranzen />}
        mittag={<Schueler l={[[-112, 7, 0.86, 'l'], [-6, 8, 0.86, '.'], [6, 8, 0.86, 'W']]} u={GRUENE} />}
        abend={<Schueler l={[[-8, 8, 0.86, '.'], [10, 7, 0.86, '.'], [-108, 7, 0.86, 'R']]} u={GRUENE} ranzen />}
        nacht={<Wachmann x={48} y={5} spiegel />}
      />
    </g>
  )
}

/* ---------------- Oton: Unterricht im Freien ---------------- */

/** Großes Nipadach über einem Bambusboden: vorn Stufen, hinten Geländer und Blick aufs Reisfeld, rechts die angebaute Kochstelle,
 *  links das Bücherregal; man sieht unter das Dach bis zu den Sparren */
export function FreiluftKlasse() {
  const F = -10
  const H = stufen(BAMBUS.grund)
  return (
    <g>
      <Boden l={-110} r={118} o={0.18} />
      {/* ---- Anbau rechts: Kochstelle unter eigenem kleinen Dach ---- */}
      <Fl d={re(86, -34, 38, 34)} f={mische(BAMBUS.schatten, N.dunkel, 0.3)} /><Fl d={reihe(9, (i) => re(87 + i * 4.200, -34, 2.600, 34)).join('')} f={BAMBUS.schatten} /><Fl d={re(92, -14, 26, 3) + re(94, -11, 2.400, 11) + re(114, -11, 2.400, 11)} f={HOLZ.licht} /><Fl d="M97 -14v-6h9v6zM109 -14v-4h7v4z" f={EISEN.grund} /><Fl d="M96 -20h11v1.400h-11z" f={EISEN.licht} /><Fl d="M99 -11l1.500 -3l1.500 3zM103 -11l1 -2.500l1.500 2.500z" f={P.ocker.licht} /><Li d="M92 -28h28" f={HOLZ.licht} b={1} /><Fl d="M95 -28v5h3v-5zM102 -28v7h2v-7zM109 -28v4h5v-4z" f={EISEN.licht} />
      <Fl d={re(120, -36, 3, 36)} f={BAMBUS.licht} /><g transform="translate(104 -34)"><Nipadach b={56} h={20} first={22} saat={8} wb={38} /></g>
      {/* ---- Blick hinaus: Reisfeld, hintere Pfosten und Geländer ---- */}
      <Fl d={re(-84, -64, 168, 54)} f={mische(N.glas, P.gruen.licht, 0.25)} /><Fl d="M-84 -36q22 -12 44 -4t42 -3t40 2t42 -3v34h-168z" f={mische(P.gruen.schatten, N.glas, 0.25)} /><Fl d="M-84 -29h168v19h-168z" f={P.gruen.licht} /><Fl d={reihe(4, (i) => re(-84, -27 + i * 4, 168, 0.900)).join('')} f={P.gruen.grund} />
      <Fl d={[-62, -22, 22, 62].map((x) => re(x, -58, 2.600, 42)).join('')} f={BAMBUS.schatten} /><Fl d={re(-72, -24, 144, 1.500) + re(-72, -19.500, 144, 1.300)} f={BAMBUS.schatten} />
      {/* Boden in Aufsicht */}
      <Fl d={`M-86 ${F}L-70 -17H70L86 ${F}z`} f={BAMBUS.grund} /><Fl d={reihe(17, (i) => `M${z(-80 + i * 10)} ${F}L${z(-65 + i * 8.140)} -17h0.700L${z(-79 + i * 10)} ${F}z`).join('')} f={BAMBUS.schatten} />
      {/* Tafel, Weltkugel, Bücherregal */}
      <Li d="M-56 -46l-4 34M-20 -46l4 34M-38 -46v30" f={HOLZ.schatten} b={2} /><Fl d={re(-61, -49, 46, 25)} f={HOLZ.licht} /><Fl d={re(-59, -47, 42, 21)} f={mische(P.gruen.schatten, N.dunkel, 0.35)} /><Text x={-38} y={-36.500} g={8.500} f={N.weiss} t="1 2 3" /><Li d="M-52 -31.500h22M-52 -29h14" f={N.weiss} b={0.800} o={0.7} />
      <Fl d={re(-82, -34, 16, 22)} f={HOLZ.licht} /><Fl d={re(-80.500, -32.500, 13, 8.500) + re(-80.500, -22.500, 13, 8.500)} f={HOLZ.tief} /><Fl d={re(-79.500, -31, 2.200, 7) + re(-74, -30, 2, 6) + re(-77, -21, 2.200, 7)} f={P.rot.licht} /><Fl d={re(-77, -31.500, 2, 7.500) + re(-71.500, -31, 2.200, 7) + re(-79.500, -20.500, 2, 6.500)} f={P.petrol.licht} /><Fl d={re(-74, -21, 5.500, 2) + re(-73.500, -18.800, 5, 2)} f={P.ocker.licht} /><circle cx="-74" cy="-38" r="3.600" fill={P.blau.licht} /><Fl d="M-76 -39.500q2 -2 3 0q-1 2 -2.500 1.500z" f={P.gruen.grund} />
      <Zeit
        morgen={<><Lehrkraft x={-1} y={-13} f={P.ocker.licht} i={1} pose="winkt" spiegel /><Schueler l={reihe(6, (i): [number, number, number, string] => [14 + i * 11, -14 + (i % 2) * 2, 0.72, 'H'])} u={DORF} /></>}
        mittag={<><Lehrkraft x={-3} y={-13} f={P.ocker.licht} i={1} pose="winkt" spiegel /><Fl d={reihe(4, (i) => re(9 + i * 17, -21, 12, 1.600) + re(10 + i * 17, -19.400, 1.200, 5) + re(18.500 + i * 17, -19.400, 1.200, 5)).join('')} f={HOLZ.schatten} /><Schueler l={reihe(4, (i): [number, number, number, string] => [15 + i * 17, -14, 0.68, 'S'])} u={DORF} /><Fl d={reihe(4, (i) => re(2 + i * 19, -17, 13, 1.900) + re(3 + i * 19, -15, 1.400, 5) + re(12.500 + i * 19, -15, 1.400, 5)).join('')} f={HOLZ.licht} /><Schueler l={reihe(4, (i): [number, number, number, string] => [8.500 + i * 19, F, 0.76, 'S'])} u={DORF} saat={3} /></>}
        abend={<><Fl d={reihe(4, (i) => re(2 + i * 19, -17, 13, 1.900) + re(3 + i * 19, -15, 1.400, 5) + re(12.500 + i * 19, -15, 1.400, 5)).join('')} f={HOLZ.licht} /><Feger x={-6} y={F} i={1} /></>}
        nacht={<Fl d={reihe(4, (i) => re(2 + i * 19, -17, 13, 1.900) + re(3 + i * 19, -15, 1.400, 5) + re(12.500 + i * 19, -15, 1.400, 5)).join('')} f={HOLZ.licht} />}
      />
      {/* Unterseite des Dachs: Sparren, Lampen, Wimpel */}
      <Fl d="M-92 -52L-70 -66H70L92 -52v2H-92z" f={mische(HOLZ.dunkel, N.dunkel, 0.35)} /><Fl d={reihe(15, (i) => `M${z(-84 + i * 12)} -51L${z(-64 + i * 9.150)} -66h1.400L${z(-82 + i * 12)} -51z`).join('')} f={BAMBUS.tief} />
      <Nachtlampe x={-36} y={-51} h={38} /><Nachtlampe x={36} y={-51} h={38} />
      {/* vordere Pfosten, Bodenrand, Stufen */}
      <Fl d={re(-90, F, 180, 4)} f={HOLZ.licht} /><Fl d={re(-90, F, 180, 1.300)} f={HOLZ.kante} /><Fl d={re(-86, F + 4, 172, 6)} f={mische(HOLZ.dunkel, N.dunkel, 0.3)} /><Fl d={reihe(8, (i) => re(-88 + i * 24.700, F + 4, 3, 7)).join('')} f={HOLZ.schatten} />
      <Fl d={re(-14, -6.500, 28, 3.500) + re(-16, -2.500, 32, 3.500)} f={BAMBUS.licht} /><Fl d={re(-14, -3.200, 28, 0.900) + re(-16, 0.800, 32, 0.900)} f={BAMBUS.tief} />
      {[-86, -14, 34, 83].map((x) => <g key={x}><Fl d={re(x, -58, 4.200, 48)} f={BAMBUS.grund} /><Fl d={re(x, -58, 1.400, 48)} f={BAMBUS.schatten} /><Fl d={re(x + 3, -58, 1.200, 48)} f={BAMBUS.kante} /><Fl d={re(x - 0.400, -44, 5, 1) + re(x - 0.400, -28, 5, 1)} f={BAMBUS.tief} /><Li d={`M${x + 2} -41l-11 -12M${x + 2} -41l11 -12`} f={BAMBUS.schatten} b={2} /></g>)}
      <Li d="M-84 -50q28 9 56 1q28 9 57 0q28 9 55 0" f={HOLZ.schatten} b={0.700} /><Fl d={reihe(12, (i) => (i % 2 ? '' : `M${-78 + i * 13.500} -47.500h5l-2.500 6.500z`)).join('')} f={P.rot.licht} /><Fl d={reihe(12, (i) => (i % 2 ? `M${-78 + i * 13.500} -47.500h5l-2.500 6.500z` : '')).join('')} f={P.ocker.licht} />
      <Topf x={-58} y={-40} g={0.7} art="haengend" saat={4} /><Topf x={57} y={-40} g={0.7} art="haengend" saat={6} bluete={P.rot.licht} />
      {/* großes Dach, zweite Lage als Lüftungshaube */}
      <g transform="translate(0 -52)"><Nipadach b={204} h={48} first={76} saat={4} frisch wb={166} /></g><g transform="translate(0 -97)"><Nipadach b={96} h={18} first={52} saat={9} frisch wb={74} /></g>
      <Li d="M-30 -65v-8M30 -65v-8" f={HOLZ.schatten} b={1.300} /><Fl d={re(-39, -66, 78, 12)} f={HOLZ.schatten} /><Fl d={re(-38, -67, 76, 11.500)} f={P.petrol.grund} /><Fl d={re(-38, -67, 76, 1.200)} f={P.petrol.licht} /><Text x={0} y={-58.700} g={7.200} f={N.weiss} t="OPEN AIR CLASS" sperr={0.02} />
      {/* links: Schulglocke, Schuhe vor den Stufen, Hängematte */}
      <g transform="translate(-112 3)"><Fl d={re(-10, -36, 2.400, 36) + re(8, -36, 2.400, 36) + re(-12, -36, 24, 2.400)} f={HOLZ.licht} /><Fl d="M-15 -36L0 -46L15 -36z" f={H.schatten} /><Fl d="M0 -46L15 -36h-6z" f={H.licht} /><Glocke x={0} y={-33} g={0.850} /></g>
      <Fl d={reihe(5, (i) => re(-30 + i * 2.800, 1.500 + (i % 2), 2.200, 1.200)).join('') + reihe(4, (i) => re(20 + i * 2.900, 2 - (i % 2), 2.200, 1.200)).join('')} f={P.rot.grund} /><g transform="translate(136 0)"><Haengematte b={30} h={18} /></g>
      <Zeit
        morgen={<Schueler l={[[-46, 7, 0.82, '.'], [-37, 7, 0.8, 'W'], [58, 7, 0.82, '.']]} u={DORF} ranzen />}
        mittag={<Mensch x={108} y={3} hemd={P.rot.licht} hose={P.petrol.schatten} haar="lang" saat={6} />}
        abend={<Schueler l={[[-44, 7, 0.82, 'r'], [-60, 7, 0.82, '.'], [60, 7, 0.82, 'w']]} u={DORF} ranzen />}
      />
    </g>
  )
}

/* ---------------- Miag-ao: Schule am Strand ---------------- */

/** Holzschule auf Pfählen: rechts springt der Giebelbau mit dem großen Fenster zum Meer vor, links die tiefe Veranda, darunter Schatten
 *  mit Boot und Netzen */
export function StrandSchule() {
  const S = stufen(mische(P.petrol.licht, P.creme.licht, 0.2))
  const V = stufen(mische(P.petrol.licht, P.creme.licht, 0.42))
  const R = stufen(P.rot.grund)
  const C = stufen(ton(P.creme.licht, 0, 0.7))
  const F = -20
  const bretter = (x: number, y: number, b: number, h: number, s: typeof S) => <><Fl d={re(x, y, b, h)} f={s.grund} /><Fl d={reihe(Math.floor(h / 4.600), (i) => re(x, y + 4 + i * 4.600, b, 0.900)).join('')} f={s.schatten} /></>
  return (
    <g>
      <Boden l={-112} r={100} />
      <g transform="translate(-92 0)"><Palme h={118} neig={-10} saat={3} /></g>
      {/* ---- unter dem Boden: Schatten, Boot, Netze, Bojen ---- */}
      <Fl d={re(-104, F, 196, 20)} f={mische(HOLZ.dunkel, N.dunkel, 0.45)} /><Fl d={reihe(8, (i) => re(-98 + i * 26, F, 3, 18)).join('')} f={HOLZ.tief} />
      <Fl d="M-88 -10q24 5 56 0q-5 9 -11 9h-34q-7 0 -11 -9z" f={P.ocker.grund} /><Fl d="M-88 -10q24 5 56 0l-1.500 3q-26 4 -53 0z" f={P.ocker.licht} /><Li d="M-92 -3h64M-78 -9v6M-46 -9v6" f={BAMBUS.licht} b={1.300} /><Fl d="M40 0q2 -9 12 -9t13 9z" f={P.petrol.schatten} /><Li d="M42 -1l10 -8M47 0l10 -8M53 0l8 -6M44 -5l12 5M50 -8l12 7" f={P.petrol.licht} b={0.600} /><circle cx="72" cy="-4" r="4" fill={P.rot.licht} /><circle cx="80" cy="-3" r="3" fill={P.ocker.licht} />
      {/* ---- Veranda links: Klassenwand tief im Schatten ---- */}
      {bretter(-98, -64, 116, 44, stufen(S.schatten))}
      <Fl d={re(-92, -56, 34, 24)} f={C.licht} /><Klasse x={-90.500} y={-33.500} b={31} h={21} saat={3} wand={P.ocker.licht} u={STADT} tafel="A B C" kinder={4} /><Fl d={re(-94, -33, 38, 2)} f={C.kante} />
      <Fl d={re(-50, -54, 15, 34)} f={C.licht} /><Fl d={re(-48.500, -52.500, 12, 32.500)} f={INNEN_W} /><Fl d={re(-48.500, -52.500, 4.500, 32.500)} f={R.grund} />
      <Fl d={re(-29, -50, 16, 17)} f={C.licht} /><Fl d={re(-27.500, -48.500, 13, 14)} f={mische(P.gruen.schatten, N.dunkel, 0.3)} /><Fl d={re(-26, -47, 4, 5) + re(-20, -46, 4, 6)} f={N.weiss} /><Fl d={re(-25, -40, 8, 3.500)} f={P.ocker.licht} />
      <Fl d={re(-98, -64, 116, 12)} f={mische(S.tief, N.dunkel, 0.4)} o={0.7} /><Nachtlampe x={-54} y={-54} h={34} /><Fl d={re(6, -64, 12, 44)} f={S.tief} o={0.7} />
      <Li d="M-26 -60v5M-20 -60v8M-14 -60v5" f={EISEN.licht} b={0.500} />{[-26, -20, -14].map((x, i) => <Fl key={x} d={`M${x - 3} ${i === 1 ? -50 : -53}q3 -3.500 6 0q-3 3.500 -6 0zM${x + 3} ${i === 1 ? -50 : -53}l2.600 -2v4z`} f={[P.ocker.licht, P.rot.licht, P.blau.licht][i]} />)}
      {/* Boden, Geländer mit Rettungsring, Leute */}
      <Fl d={re(-104, F, 126, 3.600)} f={HOLZ.licht} /><Fl d={re(-104, F, 126, 1.200)} f={HOLZ.kante} /><Fl d={re(-104, F + 3.600, 126, 1.500)} f={HOLZ.tief} />
      <Zeit
        morgen={<Schueler l={[[-72, F, 0.78, '.'], [-42, F, 0.78, 'W'], [-24, F, 0.78, '.']]} u={STADT} ranzen />}
        mittag={<><Lehrkraft x={-44} y={F} f={P.ocker.licht} i={3} pose="winkt" /><Schueler l={[[-30, F, 0.78, 'l'], [8, F, 0.78, 'W']]} u={STADT} /></>}
        abend={<><Feger x={-78} y={F} i={1} u={STADT} /><Schueler l={[[-30, F, 0.78, '.']]} u={STADT} ranzen /></>}
        nacht={<Fl d={re(-88, F - 6, 26, 1.800) + re(-86, F - 4.500, 1.600, 4.500) + re(-66, F - 4.500, 1.600, 4.500)} f={HOLZ.licht} />}
      />
      <Fl d={reihe(12, (i) => re(-101 + i * 6.900, F - 11, 1.500, 11)).join('') + re(-103, F - 13, 84, 2.200)} f={N.weiss} /><Fl d={re(-103, F - 10.900, 84, 0.700)} f={C.tief} /><circle cx="-62" cy={F - 6} r="5" fill="none" stroke={P.rot.licht} strokeWidth="2.600" /><Li d={`M-66 ${F - 9}l2 1.500M-60 ${F - 3}l2 1.500`} f={N.weiss} b={2} />
      {[-103, -61, -19].map((x) => <g key={x}><Fl d={re(x, -66, 3.800, 46)} f={C.licht} /><Fl d={re(x, -66, 1.300, 46)} f={C.schatten} /><Li d={`M${x + 2} -52l-8 -10M${x + 2} -52l8 -10`} f={C.licht} b={1.500} /></g>)}
      <Rippendach x={-110} y={-62} b={150} h={33} e={24} er={8} s={R} saat={5} rost={ROSTB.licht} />
      {/* ---- Giebelbau rechts, eine Raumtiefe weiter vorn ---- */}
      <Fl d="M16 -20v-52l-7 7v45z" f={S.dunkel} o={0.55} />
      {bretter(17, -70, 78, 50, V)}<Fl d={re(17, -70, 5, 50)} f={V.schatten} /><Fl d={re(92, -70, 3, 50)} f={V.kante} />
      <Fl d="M17 -70L56 -104L95 -70z" f={V.licht} /><Fl d="M17 -70L56 -104v8L28 -70z" f={V.schatten} /><Fl d="M8 -66L56 -109L104 -66h-9L56 -100L17 -66z" f={R.grund} /><Fl d="M56 -109L104 -66h-3.500L56 -105.500z" f={R.kante} /><Fl d="M17 -66L56 -100L95 -66h-4L56 -96L21 -66z" f={V.tief} o={0.55} />
      <circle cx="56" cy="-85" r="9" fill={C.licht} /><circle cx="56" cy="-85" r="7.200" fill={P.blau.licht} /><Fl d="M50 -85q5 -5 10 0l3 -2.600v5.200l-3 -2.600q-5 5 -10 0z" f={P.blau.schatten} />
      <Fl d={re(22, -72, 68, 10.500)} f={P.blau.schatten} /><Fl d={re(22, -72, 68, 1.200)} f={P.blau.licht} /><Text x={56} y={-64.200} g={7.200} f={N.weiss} t="BEACH SCHOOL" sperr={0.02} />
      {/* großes Fenster mit hochgestellten Läden */}
      <Fl d={re(27, -54, 58, 25)} f={C.licht} /><Klasse x={29} y={-30.500} b={54} h={22} saat={2} wand={P.petrol.licht} u={STADT} tafel="" kinder={6} /><Li d="M47 -54v24M65 -54v24" f={C.licht} b={1.800} /><Fl d="M25 -55h62l5 8h-72z" f={R.licht} /><Fl d="M25 -55h62l0.700 1.300h-63.400z" f={R.kante} /><Fl d="M20 -47h72v1.300h-72z" f={R.tief} /><Li d="M29 -30l-6 -16M83 -30l6 -16" f={HOLZ.licht} b={1} /><Fl d={re(24, -30, 64, 2.300)} f={C.kante} /><Fl d={re(24, -27.700, 64, 1)} f={V.tief} />
      {[36, 56, 76].map((x, i) => <Topf key={x} x={x} y={-30} g={0.500} bluete={[P.rot.licht, P.ocker.licht, N.weiss][i]} saat={i} />)}
      <Fl d={re(12, F, 88, 4)} f={HOLZ.licht} /><Fl d={re(12, F, 88, 1.300)} f={HOLZ.kante} /><Fl d={re(12, F + 4, 88, 1.500)} f={HOLZ.dunkel} />{[16, 42, 68, 92].map((x) => <g key={x}><Fl d={re(x, F + 4, 5, 17)} f={HOLZ.grund} /><Fl d={re(x + 3.400, F + 4, 1.600, 17)} f={HOLZ.licht} /></g>)}<Li d="M20 -1l22 -14M72 -14l21 13" f={HOLZ.grund} b={1.500} />
      {reihe(5, (i) => <Fl key={i} d={re(-102 + i * 24, F + 4, 4, 17)} f={HOLZ.grund} />)}
      {/* Treppe, dort endet der Sandweg */}
      <Fl d={reihe(5, (i) => re(-15 - i * 0.800, F + 1 + i * 4, 24 + i * 1.600, 4)).join('')} f={HOLZ.grund} /><Fl d={reihe(5, (i) => re(-15 - i * 0.800, F + 1 + i * 4, 24 + i * 1.600, 1.400)).join('')} f={HOLZ.kante} /><Li d={`M-16 ${F - 12}L-20 -11V1M10 ${F - 12}L14 -11V1`} f={N.weiss} b={1.800} />
      {/* rechts: Fische am Trockengestell, Paddel */}
      <Li d="M102 -24h34M104 -24v25M134 -24v25" f={HOLZ.licht} b={1.700} />{reihe(5, (i) => <Fl key={i} d={`M${107 + i * 6} -23q2.500 1 2.600 5q0 4 -1.500 6l1.800 2.400h-3.600l1 -2.400q-2.200 -6 -0.300 -11z`} f={[P.petrol.licht, P.rot.licht, P.ocker.licht, P.blau.licht, P.petrol.licht][i]} />)}<Li d="M99 1L104 -34" f={HOLZ.licht} b={1.500} /><Fl d="M102.500 -34l1.500 -10q3 1 2.500 6l-1.500 5z" f={P.ocker.licht} />
      <Zeit
        morgen={<Schueler l={[[-3, -7, 0.82, '.'], [-34, 6, 0.82, 'W'], [30, 6, 0.82, '.']]} u={STADT} ranzen />}
        mittag={<Schueler l={[[-40, 6, 0.82, 'k'], [-52, 7, 0.82, 'K'], [36, 6, 0.82, 'r']]} u={SPORT} />}
        abend={<Schueler l={[[-1, -3, 0.82, '.'], [30, 6, 0.82, 'r'], [44, 6, 0.82, 'r']]} u={STADT} ranzen />}
        nacht={<Wachmann x={30} y={4} spiegel />}
      /><circle cx={56} cy={-58} r="1.500" fill={LAMPE} /><Fl d={graeser(-120, -100, 3, 9, 4, 0.8)} f={LAUB.licht} />
    </g>
  )
}
