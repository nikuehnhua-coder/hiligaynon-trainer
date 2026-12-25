// Dorfschulen auf dem Festland nach echten Vorbildern (referenzen/QUELLEN.md, STIL.md §32). Fußlinie y = 0, Mitte x = 0.
import { mische, N, P, ton } from '../farben'
import { BETON, Fahnen, Fl, HOLZ, Li, re, reihe, stufen, Text, Topf, z, zufall } from '../bauten/teile'
import { Boden } from './bauteile-wz'
import { graeser, LAUB } from './natur'
import { Flagge, ROSTB } from './provinz'
import { Ashoka, DORF, Feger, Kantenbeet, Klasse, Lehrkraft, Nachtlampe, Reifen, Schueler, SPORT, Wachmann, Zeit } from './schulteile'

/* ---------------- Pavia: Gabaldon-Schule mit umlaufender Veranda ---------------- */

/** Hölzerne Gabaldon-Schule auf Pfosten: sehr langes, flaches Dach mit Rostflecken, tiefe Veranda mit Bogenfeld über den Stufen;
 *  rechts springt der Quertrakt mit Capiz-Schiebefenstern vor. Davor der Fahnenplatz. */
export function GabaldonSchule() {
  const G = stufen(mische(P.gruen.licht, P.creme.grund, 0.22)) // grüne Bretter
  const C = stufen(ton(mische(P.creme.grund, P.ocker.licht, 0.2), 0.01, 0.9)) // helle Bretter
  const D = stufen(ton(mische(P.terra.schatten, P.rot.grund, 0.25), 0.02, 0.9)) // Dach
  const [L, R, F, T] = [-134, 74, -15, -60] // Veranda links, rechts, Boden, Traufe
  const pf = reihe(9, (i) => L + 4 + i * 25.4)
  const m = -6 // Mitte der Stufen, dort endet der Weg
  const tuer = (x: number, innen: string) => <g key={x}><Fl d={re(x - 6.500, F - 33, 13, 33)} f={C.licht} /><g data-dunkel=""><Fl d={re(x - 5, F - 31, 10, 31)} f={innen} /></g><Fl d={re(x - 11.500, F - 30, 5.500, 29) + re(x + 6, F - 30, 5.500, 29)} f={C.schatten} /><Fl d={reihe(4, (i) => re(x - 10.500, F - 28 + i * 7, 3.500, 5) + re(x + 7, F - 28 + i * 7, 3.500, 5)).join('')} f={G.schatten} /></g>
  const feld = (x: number, b: number, saat: number, t: string) => <g key={x}><Fl d={re(x - 1.500, F - 30, b + 3, 20)} f={C.licht} /><Klasse x={x} y={F - 11.500} b={b} h={17} saat={saat} tafel={t} wand={P.ocker.licht} u={DORF} kinder={Math.round(b / 7)} /><Fl d={re(x - 1.500, F - 12, b + 3, 2)} f={C.kante} /></g>
  return (
    <g>
      <Boden l={-140} r={136} />
      {[[-146, 96, 3], [58, 104, 5]].map(([x, h, s]) => <Ashoka key={x} x={x} h={h} saat={s} />)}
      {/* Pfosten auf Steinen, darunter dunkler Kriechraum mit einem Hund, der dort schläft */}
      <Fl d={re(L + 3, F, R - L - 3, -F)} f={mische(N.dunkel, HOLZ.dunkel, 0.45)} /><Fl d={reihe(18, (i) => re(L + 4 + i * 11.500, F, 3.200, -F)).join('')} f={HOLZ.schatten} /><Fl d={pf.map((x) => re(x - 3, -5, 7, 5)).join('')} f={BETON.schatten} /><Fl d={pf.map((x) => re(x - 3, -5, 7, 1.200)).join('')} f={BETON.licht} />
      <Fl d={graeser(L, -40, 0, 7, 3, 0.8) + graeser(28, R, 0, 7, 8, 0.8)} f={LAUB.schatten} />

      {/* ---- Verandawand im Schatten des Dachs: stehende Bretter, Fensterfelder, Türen, Karte und Anschläge ---- */}
      <Fl d={re(L + 4, T, R - L - 4, F - T)} f={G.schatten} /><Fl d={reihe(40, (i) => re(L + 6 + i * 5.200, T, 0.600, F - T)).join('')} f={G.tief} o={0.55} /><Fl d={re(L + 4, F - 10, R - L - 4, 10)} f={C.schatten} /><Fl d={re(L + 4, F - 10.500, R - L - 4, 1.200)} f={C.licht} />
      {feld(-124, 30, 1, 'A B C')}{feld(-82, 22, 2, '')}{feld(24, 30, 3, '7 + 5')}
      {tuer(-47, mische(N.dunkel, HOLZ.dunkel, 0.3))}{tuer(m, HOLZ.dunkel)}
      <Fl d={re(-32, F - 30, 11, 13)} f={N.weiss} /><Fl d="M-30 -31q3 -5 4 -9q3 2 2.500 6q-1 5 -4 8z" f={P.gruen.grund} /><Fl d={re(10, F - 29, 10, 11)} f={HOLZ.licht} /><Fl d="M11.200 -43h3.600v4h-3.600zM15.800 -41h3v5h-3z" f={N.weiss} /><Fl d="M11.200 -38h3.600v3h-3.600z" f={P.rot.licht} />
      <Fl d={re(L + 4, T, R - L - 4, 13)} f={mische(G.tief, N.dunkel, 0.45)} o={0.75} />
      {/* Verandaboden und Leute */}
      <Fl d={re(L - 2, F - 1.500, R - L + 2, 4)} f={HOLZ.licht} /><Fl d={re(L - 2, F - 1.500, R - L + 2, 1.100)} f={HOLZ.kante} /><Fl d={re(L - 2, F + 1.700, R - L + 2, 1)} f={HOLZ.tief} />
      <Nachtlampe x={-68} y={-49} h={32} /><Nachtlampe x={m} y={-49} h={34} />
      <Zeit
        morgen={<Lehrkraft x={m + 9} y={F} f={P.rot.licht} i={3} />}
        mittag={<><Schueler l={[[-92, F, 0.8, 'r'], [-60, F, 0.78, '.'], [-53, F, 0.76, 'W'], [15, F, 0.8, 'R']]} u={DORF} saat={1} /><Lehrkraft x={m} y={F} f={P.petrol.licht} i={1} /></>}
        abend={<><Schueler l={[[-88, F, 0.8, 'l']]} u={SPORT} saat={2} /></>}
      />
      {/* Holzgeländer, Blumentöpfe darauf, Pfosten mit Kopfbändern */}
      <Fl d={reihe(52, (i) => { const x = L + 1 + i * 4; return x > m - 24 && x < m + 22 ? '' : re(x, F - 11, 1.500, 10.500) }).join('')} f={C.grund} /><Fl d={re(L - 1, F - 12.500, m - 22 - L, 2.200) + re(m + 23, F - 12.500, R - m - 23, 2.200)} f={C.licht} /><Fl d={re(L - 1, F - 10.500, m - 22 - L, 0.800) + re(m + 23, F - 10.500, R - m - 23, 0.800)} f={C.tief} />
      {pf.filter((x) => Math.abs(x - m) > 16).map((x) => <g key={x}><Fl d={re(x - 1.700, T, 3.600, F - T)} f={HOLZ.grund} /><Fl d={re(x - 1.700, T, 1.300, F - T)} f={HOLZ.tief} /><Li d={`M${x - 7} ${T + 2}L${x} ${T + 11}L${x + 7.500} ${T + 2}`} f={HOLZ.schatten} b={1.500} /></g>)}
      {[[-116, P.rot.licht], [-104, P.ocker.licht], [-70, P.rot.licht], [32, N.weiss], [44, P.rot.licht]].map(([x, f], i) => <g key={x} transform={`translate(${x} ${F - 12.500})`}><Topf x={0} y={0} g={0.62} saat={i + 3} bluete={String(f)} f={i % 2 ? P.ocker.grund : P.terra.grund} /></g>)}

      {/* ---- Dach: sehr lang und flach, Bahnen aus verschiedenen Jahren ---- */}
      <Fl d={`M${L - 9} ${T + 2}L${L + 34} -92H102V${T + 2}z`} f={D.grund} /><Fl d={reihe(38, (i) => { const x = L - 6 + i * 6; const o = Math.max(L + 34, x + 5); const y = Math.max(-92, T + 2 - ((x + 4 - (L - 9)) / 43) * 34); return x + 4 > L + 34 ? `M${z(x)} ${T + 2}L${z(o)} -92h1.500L${z(x + 1.700)} ${T + 2}z` : `M${z(x)} ${T + 2}L${z(x + 3)} ${z(y)}h1.400L${z(x + 1.700)} ${T + 2}z` }).join('')} f={D.schatten} />
      <Fl d="M-82 -92h27l-4 34h-28zM20 -92h16l-2 20h-17z" f={D.licht} o={0.75} /><Fl d="M-52 -76h20l-1 18h-21zM-14 -92h11l-1 15h-12zM44 -80h15v22h-16z" f={ROSTB.grund} o={0.8} /><Fl d={reihe(22, (i) => { const x = L + 6 + i * 9 + zufall(i) * 5; return `M${z(x)} -58l${z(1.500)} ${z(-4 - zufall(i * 3) * 11)}h2.600l0.600 ${z(4 + zufall(i * 3) * 11)}z` }).join('')} f={ROSTB.schatten} o={0.6} />
      <Fl d={`M${L - 9} ${T + 2}L${L + 34} -92h3L${L - 3} ${T + 2}z`} f={D.tief} o={0.6} /><Fl d={re(L + 33, -93.500, 102 - L - 33, 2.600)} f={D.kante} /><Fl d={re(L - 11, T, 88 - L + 11, 2.600)} f={C.licht} /><Fl d={re(L - 11, T + 2.400, 88 - L + 11, 1.200)} f={D.dunkel} />
      {/* Lüftungsgaube und Bogenfeld mit dem Namen über den Stufen */}
      <Fl d="M-92 -88v-11h20v11z" f={C.schatten} /><Fl d={reihe(3, (i) => re(-90, -97 + i * 3, 16, 1.600)).join('')} f={C.dunkel} /><Fl d="M-96 -98l14 -9l14 9z" f={D.licht} /><Fl d="M-96 -98l14 -9l-5 9z" f={D.schatten} />
      <Fl d={`M${m - 38} ${T + 4}L${m} -88L${m + 36} ${T + 4}z`} f={D.tief} /><Fl d={`M${m - 33} ${T + 4}L${m} -84L${m + 33} ${T + 4}z`} f={C.licht} /><Fl d={`M${m - 33} ${T + 4}L${m} -84v6L${m - 18} ${T + 4}z`} f={C.schatten} /><Fl d={reihe(9, (i) => { const x = m - 26 + i * 6.500; const h = 24 * (1 - Math.abs(x - m) / 33); return re(x, T + 3 - h + 2, 0.700, h - 2) }).join('')} f={C.tief} o={0.5} />
      <Fl d={`M${m - 40} ${T + 5}L${m} -91L${m + 40} ${T + 5}h-6.500L${m} -85.500L${m - 33.500} ${T + 5}z`} f={D.grund} /><Fl d={`M${m} -91L${m + 40} ${T + 5}h-3L${m} -88.500z`} f={D.kante} /><circle cx={m} cy="-73" r="4.200" fill={G.grund} /><circle cx={m} cy="-73" r="2.800" fill={N.weiss} />
      <Fl d={`M${m - 22} ${F}V${T + 6}h44V${F}h-3V-44q-19 -11 -38 0V${F}z`} f={C.grund} /><Fl d={`M${m - 22} ${F}V${T + 6}h1.600V${F}z`} f={C.tief} /><Fl d={`M${m + 20.400} ${F}V${T + 6}h1.600V${F}z`} f={C.kante} /><Li d={`M${m - 19} -44q19 -11 38 0`} f={C.schatten} b={1.200} />
      <Fl d={re(m - 43, T + 1.500, 86, 10)} f={stufen(P.gruen.schatten).grund} /><Fl d={re(m - 43, T + 1.500, 86, 1)} f={G.licht} /><Fl d={re(m - 43, T + 10.700, 86, 1)} f={G.dunkel} /><Text x={m} y={T + 9.100} g={7} f={N.weiss} t="ELEMENTARY SCHOOL" />
      {/* breite Stufen */}
      <Fl d={reihe(4, (i) => re(m - 22 - i * 2, F + i * 3.800, 44 + i * 4, 4)).join('')} f={BETON.licht} /><Fl d={reihe(4, (i) => re(m - 22 - i * 2, F + i * 3.800, 44 + i * 4, 1.100)).join('')} f={BETON.kante} /><Fl d={reihe(4, (i) => re(m - 22 - i * 2, F + i * 3.800 + 3, 44 + i * 4, 1)).join('')} f={BETON.tief} />

      {/* ---- Quertrakt, kommt nach vorn: Bretterwand, breite Capiz-Schiebefenster, Giebel mit Lattenwerk ---- */}
      <Fl d={`M72 -58h-9v56h9z`} f={mische(G.dunkel, N.dunkel, 0.4)} o={0.42} />
      <Fl d={re(70, -8, 64, 9)} f={mische(BETON.schatten, P.petrol.licht, 0.25)} /><Fl d={reihe(9, (i) => re(71 + i * 7, -6 + (i % 2) * 2, 5, 3)).join('')} f={BETON.licht} />
      <Fl d={re(70, -62, 64, 55)} f={C.grund} /><Fl d={reihe(13, (i) => re(70, -59 + i * 4, 64, 0.600)).join('')} f={C.schatten} /><Fl d={re(70, -62, 5, 55)} f={C.schatten} /><Fl d={re(131, -62, 3, 55)} f={C.kante} /><Fl d={re(68.500, -9, 67, 2.200)} f={C.kante} /><Fl d={re(68.500, -7, 67, 0.900)} f={C.tief} />
      <Fl d={re(79, -50, 46, 31)} f={HOLZ.schatten} /><Fl d={re(80.500, -48.500, 14, 28)} f={HOLZ.licht} /><Fl d={re(109.500, -48.500, 14, 28)} f={HOLZ.licht} />
      <Fl d={reihe(28, (i) => (zufall(i * 3.1) > 0.12 ? re(81.500 + (i % 4) * 3.200, -47.500 + Math.floor(i / 4) * 3.800, 2.600, 3.200) : '') + re(110.500 + (i % 4) * 3.200, -47.500 + Math.floor(i / 4) * 3.800, 2.600, 3.200)).join('')} f={ton(P.creme.grund, 0.01, 0.8)} />
      <Klasse x={95} y={-20.500} b={14} h={28} saat={4} tafel="" wand={P.petrol.licht} u={DORF} kinder={2} /><Fl d={re(77, -20, 50, 2)} f={C.kante} /><Fl d={re(77, -18, 50, 1)} f={C.tief} />
      <Fl d="M64 -60L102 -92L140 -60z" f={D.tief} /><Fl d="M71 -60L102 -86L133 -60z" f={G.grund} /><Fl d="M71 -60L102 -86v7L84 -60z" f={G.schatten} /><Fl d={reihe(11, (i) => { const x = 77 + i * 5; const h = 26 * (1 - Math.abs(x - 102) / 31) - 2; return h > 2 ? re(x - 0.600, -60 - h, 1.200, h) : '' }).join('')} f={G.licht} /><Fl d={re(74, -67, 56, 1.300)} f={G.licht} />
      <Fl d="M60 -58L102 -95L144 -58h-7L102 -88.500L67 -58z" f={D.grund} /><Fl d="M102 -95L144 -58h-3L102 -92.300z" f={D.kante} /><Fl d="M118 -78l7 6l-2 3l-7 -6z" f={ROSTB.grund} /><Fl d={re(69, -60, 66, 2)} f={C.tief} o={0.7} />
      <Fahnen l={[[125, -58, 5, 18], [72, -56, 4, 12]]} auf={C.grund} o={0.3} />

      {/* ---- davor: Beete mit bemalten Kanten, Reifen, Fahnenmast auf Sockel ---- */}
      <Kantenbeet x={-130} y={4} b={52} saat={3} f={P.petrol.licht} /><Kantenbeet x={74} y={5} b={34} saat={6} f={P.petrol.licht} bluete={P.ocker.licht} /><Reifen x={112} y={6} n={2} saat={2} />
      <g transform="translate(46 4)"><Fl d="M-16 0h32v-4h-32zM-11 -4h22v-4h-22z" f={BETON.licht} /><Fl d="M-16 -4h32v1h-32zM-11 -8h22v1h-22z" f={BETON.kante} /><Fl d="M-16 0h32v-1h-32zM-11 -4h22v-1h-22z" f={BETON.tief} /><g transform="translate(0 -8)"><Flagge x={0} h={106} /></g></g>
      <Fl d={graeser(-72, -34, 4, 6, 5, 0.6)} f={LAUB.licht} />
      <Zeit
        morgen={<><Schueler l={reihe(14, (i): [number, number, number, string] => [-126 + (i % 7) * 12 + (i > 6 ? 5 : 0), 9 + (i > 6 ? 4 : 0), 0.8, 'h'])} u={DORF} /><Schueler l={reihe(5, (i): [number, number, number, string] => [74 + i * 11, 11, 0.8, 'H'])} u={DORF} saat={1} /><Lehrkraft x={62} y={8} f={P.petrol.licht} i={2} spiegel /></>}
        mittag={<><Schueler l={[[-64, 9, 0.8, 'r'], [-50, 11, 0.78, 'r'], [-38, 9, 0.8, 'W'], [64, 9, 0.8, 'w'], [120, 10, 0.8, '.']]} u={DORF} /><Li d="M-63 -2q12 -13 26 -1" f={N.weiss} b={0.7} /></>}
        abend={<><Feger x={-60} y={9} i={1} u={SPORT} /><Schueler l={[[-110, 10, 0.8, 'k'], [92, 11, 0.8, 'W'], [100, 11, 0.76, '.']]} u={SPORT} saat={1} /></>}
        nacht={<Wachmann x={22} y={6} />}
      />
    </g>
  )
}
