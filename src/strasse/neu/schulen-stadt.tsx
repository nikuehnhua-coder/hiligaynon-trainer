// Stadtschulen nach echten Vorbildern (referenzen/QUELLEN.md, STIL.md §32). Fußlinie y = 0, Mitte x = 0, Licht von rechts oben.
import { mische, N, P, ton } from '../farben'
import { Balken, Baluster, BETON, bogenfeld, EISEN, blatt, Capiz, Fahnen, Fl, fleck, HOLZ, INNEN, INNEN_W, LAMPE, Li, re, reihe, stufen, Text, z, zufall } from '../bauten/teile'
import { Boden, Glocke, Uhr } from './bauteile-wz'
import { Lichtmast, Rolltor } from './hafenbauten'
import { Busch, graeser, Krone, LAUB, LAUB_KUEHL, Mensch } from './natur'
import { Fahne } from './provinz'
import { Bildmauer, Feger, Gang, GRUENE, Halle, Jalousien, Klasse, Korb, Lehrkraft, Nachtlampe, Reifen, rund, Schueler, Sitzgruppe, SPORT, STADT, Stuehle, Wachmann, Wassertank, Zeit, type Uniform } from './schulteile'
import { NurNacht, NurTag } from './spaet'
import { Kreuz } from './wahrzeichen'

const bogen = (x: number, u: number, b: number, h: number) => bogenfeld(x - b / 2, u - h, b, h, b / 2)
/** Kleine Flaggen an schrägen Stangen, in drei Pfaden */
const Flaggenreihe = ({ xs, y }: { xs: number[]; y: number }) => (
  <g>
    <Li d={xs.map((x) => `M${x} ${y}l1.500 -25`).join('')} f={EISEN.schatten} b={0.7} />
    <Fl d={xs.map((x) => `M${z(x + 1.500)} ${y - 25}q4 -1 7 0.800t5.500 0.600l-0.300 3.400q-3 0.600 -5.600 -0.700t-7 -0.700z`).join('')} f={P.blau.grund} /><Fl d={xs.map((x) => `M${z(x + 1.100)} ${y - 21.600}q4 -1 7 0.700t5.600 0.700l-0.300 3.400q-3 0.600 -5.600 -0.700t-7 -0.700z`).join('')} f={P.rot.grund} />
    <Fl d={xs.map((x) => `M${z(x + 1.500)} ${y - 25}l5 3.800l-5.700 3z`).join('')} f={N.weiss} />
  </g>
)

/* ---------------- La Paz: alte High School mit Bogengalerie ---------------- */

/** Lange, einstöckige High School der zwanziger Jahre auf hohem Sockel: Bogengalerie, doppelläufige Freitreppe, zwei ungleiche
 *  Flügel; dahinter der neuere Klassenbau aus Beton. */
export function BogenHighSchool() {
  const W = stufen(ton(mische(P.creme.licht, N.weiss, 0.35), -0.03, 0.75)) // gekalkte Wand
  const O = stufen(ton(mische(P.ocker.licht, P.creme.grund, 0.35), 0, 1)) // ockergelbe Profile
  const T = stufen(mische(P.terra.grund, P.terra.schatten, 0.3)) // Rückwand der Galerie
  const H = stufen(mische(mische(P.petrol.licht, N.weiss, 0.35), N.betonS, 0.25)) // Neubau dahinter
  const [S, K, A] = [-21, -73, -99] // Sockel, Kämpfergesims, Attika
  const [L, n, w] = [-92.5, 7, 21.700]
  const mitte = L + (n * w) / 2 // −18
  const felder = reihe(n, (i) => L + (i + 0.5) * w)
  return (
    <g>
      <Boden l={-144} r={144} />
      {/* ---- hinten: Regenbäume und der dreistöckige Neubau mit offenen Gängen ---- */}
      <g transform="translate(-104 0)"><Krone saat={5} s={LAUB_KUEHL} ballen={[[-18, -112, 26, 15], [14, -122, 30, 17], [42, -110, 22, 13]]} /></g>
      <Fl d={re(8, -146, 118, 80)} f={H.grund} /><Fl d={re(8, -146, 7, 80)} f={H.schatten} />
      {[-142, -120].map((y, k) => (
        <g key={y}>
          <Fl d={re(15, y, 84, 17)} f={H.tief} /><Fl d={re(15, y, 84, 4)} f={H.dunkel} />
          <Fl d={reihe(4, (i) => re(19 + i * 21, y + 4, 5, 13)).join('')} f={P.petrol.schatten} /><Fl d={reihe(4, (i) => ((i + k) % 3 ? re(26 + i * 21, y + 5, 8, 6) : '')).join('')} f={N.glasS} /><Fl d={reihe(4, (i) => ((i + k) % 3 ? '' : re(26 + i * 21, y + 5, 8, 6))).join('')} f={INNEN_W} />
          <NurTag><Schueler l={k ? [[41, y + 22, 0.62, '.'], [47, y + 22, 0.62, 'W']] : [[84, y + 22, 0.62, '.']]} u={STADT} saat={k} halb /></NurTag>
          <Fl d={re(13, y + 12, 88, 5.500)} f={H.licht} /><Fl d={re(13, y + 12, 88, 1)} f={H.kante} /><Fl d={reihe(17, (i) => re(17 + i * 5, y + 14, 1.800, 2.600)).join('')} f={H.schatten} />
          <Fl d={reihe(5, (i) => re(14 + i * 21, y, 3, 17)).join('')} f={H.licht} /><Fl d={reihe(5, (i) => re(14 + i * 21, y, 1, 17)).join('')} f={H.schatten} />
        </g>
      ))}
      <Fl d={re(101, -152, 25, 86)} f={H.licht} /><Fl d={re(101, -152, 4, 86)} f={H.schatten} /><Fl d={reihe(9, (i) => re(108, -146 + i * 6, 12, 3)).join('')} f={H.tief} /><Fahnen l={[[107, -126, 5, 20], [30, -103, 6, 12]]} auf={H.grund} o={0.3} />
      <Fl d={re(5, -149.500, 97, 4) + re(98, -155, 31, 4)} f={H.kante} /><Fl d={re(5, -146, 97, 1.200) + re(98, -151.500, 31, 1.200)} f={H.tief} />
      <Fl d="M34 -150v-9h12v9z" f={P.blau.grund} /><Fl d="M34 -150v-9h4v9z" f={P.blau.schatten} /><Fl d="M33.500 -159q6.500 -4 13 0z" f={P.blau.licht} /><Li d="M58 -150v-13M54 -160h8M55 -157h6" f={EISEN.licht} b={0.8} />
      {/* flaches Dach des Altbaus: rostiges Blech, kaum zu sehen */}
      <Fl d={`M-88 ${A}l8 -9H48l8 9z`} f={stufen(P.gruen.schatten).licht} /><Fl d={reihe(27, (i) => `M${-84 + i * 5.200} ${A}l${z(4 - i * 0.300)} -9h1.200l${z(-4 + i * 0.300)} 9z`).join('')} f={stufen(P.gruen.schatten).schatten} /><Fl d="M-40 -104h22l-1 5h-24zM10 -107h9l2 8h-10z" f={P.terra.schatten} o={0.55} />

      {/* ---- Bogengalerie: Decke im Schatten, Türen und Aushänge an der farbigen Rückwand ---- */}
      <Fl d={re(L, A, n * w, -A)} f={W.grund} />
      <g data-dunkel=""><Fl d={felder.map((x) => bogen(x, S, 17.500, 46)).join('')} f={mische(T.tief, N.dunkel, 0.24)} /><Fl d={felder.map((x) => `M${x - 8.750} ${S}v-23l17.500 -8v31z`).join('')} f={T.schatten} /><Fl d={felder.map((x) => re(x - 8.750, S - 4, 17.500, 4)).join('')} f={T.grund} /></g>
      <Fl d={felder.filter((_, i) => i % 2 === 0).map((x) => bogen(x + 0.500, S - 1.500, 11, 34)).join('')} f={T.licht} />
      <g data-dunkel=""><Fl d={felder.filter((_, i) => i % 2 === 0).map((x) => bogen(x + 0.500, S - 1.500, 8.400, 32)).join('')} f={HOLZ.dunkel} /><Fl d={felder.filter((_, i) => i % 4 === 0).map((x) => re(x - 3.200, S - 27, 3.300, 25.500)).join('')} f={HOLZ.schatten} /></g>
      <Fl d={[2, 6].map((i) => bogen(felder[i] + 0.500, S - 1.500, 8.400, 32)).join('')} f={INNEN_W} /><Fl d={[2, 6].map((i) => re(felder[i] - 2, S - 18, 5, 5)).join('')} f={mische(P.gruen.schatten, N.dunkel, 0.3)} />
      <Fl d={[1, 3, 5].map((i) => re(felder[i] - 5.500, S - 27, 11, 11)).join('')} f={HOLZ.licht} /><Fl d={[1, 3, 5].map((i) => re(felder[i] - 4.700, S - 26.200, 4, 4) + re(felder[i] + 0.300, S - 21, 4, 3.600)).join('')} f={N.weiss} /><Fl d={[1, 3, 5].map((i) => re(felder[i] + 0.300, S - 26.200, 4, 4) + re(felder[i] - 4.700, S - 21, 4, 3.600)).join('')} f={P.ocker.licht} />
      {[1, 3, 5].map((i) => <Nachtlampe key={i} x={felder[i]} y={S - 37} h={30} />)}
      <Zeit
        morgen={<Schueler l={[[felder[1], S, 0.8, 'h'], [felder[4] - 3, S, 0.8, 'h'], [felder[4] + 4, S, 0.76, 'h'], [felder[6], S, 0.8, 'h']]} u={STADT} saat={2} />}
        mittag={<><Schueler l={[[felder[0] + 2, S, 0.8, 'r'], [felder[3] - 4, S, 0.8, '.'], [felder[3] + 4, S, 0.78, 'W'], [felder[5] - 1, S, 0.8, 'l']]} u={STADT} saat={1} ranzen /><Lehrkraft x={felder[2] + 1} y={S} f={P.petrol.licht} i={3} pose="geht" /></>}
        abend={<Schueler l={[[felder[4], S, 0.8, 'R'], [felder[6] - 2, S, 0.8, '.']]} u={STADT} saat={3} ranzen />}
      />
      {/* ockergelbe Bogenrahmen, Pfeiler, Schatten des rechten Flügels */}
      <Li d={felder.map((x) => `M${x - 9.700} ${S}V${S - 37.200}a9.700 9.700 0 0 1 19.400 0V${S}`).join('')} f={O.schatten} b={2.600} /><Li d={felder.map((x) => `M${x - 9.300} ${S}V${S - 37.400}a9.700 9.700 0 0 1 19.200 0V${S}`).join('')} f={O.licht} b={1.600} />
      <Fl d={felder.map((x) => `M${x - 2.200} ${S - 49.500}h4.400l-1 5h-2.400z`).join('')} f={O.grund} /><Fl d={reihe(n - 1, (i) => re(L + (i + 1) * w - 2.300, S - 38, 4.600, 2.200)).join('')} f={O.kante} />
      <Fl d={felder.map((x) => re(x - 8.700, S - 10.500, 17.400, 9.500)).join('')} f={O.tief} o={0.75} /><Baluster x={L + 2} y={S - 9.500} b={n * w - 4} h={8.500} s={O} schritt={3.200} />
      <Fl d={felder.map((x) => re(x - 9, S - 11, 18, 1.800)).join('')} f={O.licht} /><Fl d={felder.map((x) => re(x - 9, S - 9.400, 18, 0.600)).join('')} f={O.tief} />
      <Fl d={`M59 ${A + 3}v78h-7.500v-70z`} f={W.tief} o={0.4} />
      {/* Attika mit Schriftfeld, Gesims */}
      <Balken x={L} y={K - 2.500} b={n * w} h={3} t={3} s={O} auf={W.grund} /><Balken x={L - 1} y={A - 2} b={n * w + 2} h={4.500} t={5} s={O} auf={W.grund} />
      <Fl d={re(mitte - 48, -92, 96, 14)} f={O.schatten} /><Fl d={re(mitte - 47, -91.400, 95, 13)} f={W.licht} /><Fl d={re(mitte - 47, -91.400, 95, 1)} f={W.tief} o={0.5} /><Text x={mitte} y={-81.600} g={8.400} f={P.blau.schatten} t="CITY HIGH SCHOOL" sperr={0.04} />
      {[-83, 47].map((x) => <g key={x}><circle cx={x} cy={-85} r="4.600" fill={O.grund} /><circle cx={x + 0.400} cy={-85.400} r="3.300" fill={W.licht} /><Fl d={`M${x - 1.600} -84h3.200l-0.800 -3h-1.600z`} f={P.rot.grund} /></g>)}

      {/* ---- linker Flügel, vorgezogen: drei hohe Jalousiefenster unter geschweiftem Giebel ---- */}
      <Fl d={re(-141, A - 6, 49, -A + 6)} f={W.grund} /><Fl d={re(-141, A - 6, 6, -A + 6)} f={W.schatten} /><Fl d={re(-94.500, A - 6, 2.500, -A + 6)} f={W.kante} />
      <Fl d={`M-143 ${A - 6}v-5q10 0 12 -6q14 -7 29 0q2 6 12 6v5z`} f={W.licht} /><Fl d={`M-143 ${A - 6}v-5q10 0 12 -6q6 -3 14 -3.700q-12 5 -12 14.700z`} f={W.schatten} /><Li d={`M-143 ${A - 11}q10 0 12 -6q14 -7 29 0q2 6 12 6`} f={O.licht} b={2} /><circle cx="-116.500" cy={A - 11.500} r="3.600" fill={O.grund} /><circle cx="-116.500" cy={A - 11.500} r="2.200" fill={INNEN} />
      <Balken x={-143.500} y={A - 7.500} b={54} h={4} t={4} s={O} auf={W.grund} />
      <Fl d={re(-134.500, -83, 36, 55)} f={O.schatten} /><Fl d={re(-133.500, -84, 36, 55)} f={O.licht} />
      {[-131.500, -119.700, -107.900].map((x, i) => <Jalousien key={x} x={x} y={-81} b={8.400} h={43} n={1} s={W} saat={[1, 4, 3][i]} />)}
      <Fl d={re(-133.500, -84, 36, 2)} f={O.kante} /><Fahnen l={[[-138, -90, 6, 22], [-97, -84, 4, 26], [-126, -26, 7, 9]]} auf={W.grund} o={0.3} />

      {/* ---- rechter Flügel: offenes Klassenzimmer mit Tafel, Seitentür mit eigener Treppe ---- */}
      <Fl d={re(59, A - 1, 82, -A + 1)} f={W.grund} /><Fl d={re(59, A - 1, 5, -A + 1)} f={W.schatten} /><Fl d={re(138, A - 1, 3, -A + 1)} f={W.kante} />
      <Balken x={56.500} y={A - 5} b={87} h={5} t={5} s={O} auf={W.grund} /><Fl d={re(62, A - 9, 76, 4) + re(92, A - 13, 20, 5)} f={W.licht} /><Fl d={re(62, A - 9, 76, 1) + re(92, A - 13, 20, 1)} f={W.kante} />
      <Fl d={re(68, -79, 40, 40)} f={O.schatten} /><Fl d={re(69, -80, 40, 40)} f={O.licht} /><Klasse x={71.500} y={-42} b={35} h={35} saat={1} tafel="H₂O" wand={P.gruen.licht} u={STADT} />
      <Li d="M79 -77v35" f={W.kante} b={1.300} /><Fl d={re(71.500, -77, 35, 5)} f={N.glasS} /><Fl d={re(71.500, -72.500, 35, 1)} f={W.kante} /><Balken x={67} y={-42} b={44} h={2.400} t={3} s={O} auf={W.grund} />
      <Fl d={rund(125, S, 17, 45)} f={O.licht} /><g data-dunkel=""><Fl d={bogen(125, S, 13, 42)} f={INNEN} /></g><Fl d={re(118.500, S - 30, 5, 30)} f={HOLZ.grund} /><Fl d={re(118.500, S - 30, 1.200, 30) + re(118.500, S - 16, 5, 1)} f={HOLZ.schatten} /><Nachtlampe x={125} y={S - 47.500} h={26} />
      <Fahnen l={[[111, -92, 6, 26], [66, -40, 4, 16], [134, -92, 4, 20]]} auf={W.grund} o={0.3} />

      <Fl d={[[-124, -98, 20, 7], [-112, -34, 24, 5], [118, -88, 22, 8], [84, -31, 28, 7], [-60, -71, 18, 2.5], [22, -94, 16, 3]].map(([x, y, b, h], i) => fleck(x, y, b, h, i * 7 + 2)).join('')} f={W.schatten} o={0.32} />
      {/* ---- Sockel ringsum, von Feuchte dunkel ---- */}
      <Fl d={re(-142, S, 284, -S)} f={mische(W.schatten, BETON.grund, 0.35)} /><Fl d={re(-142, -6, 284, 6) + reihe(26, (i) => `M${z(-142 + i * 11)} -6q${z(3 + zufall(i) * 3)} ${z(-2 - zufall(i * 3) * 5)} 9 0z`).join('')} f={LAUB.tief} o={0.24} />
      <Balken x={-143.500} y={S - 1.500} b={287} h={3} t={3} s={O} auf={W.schatten} /><Fl d={reihe(4, (i) => re(-134 + i * 10.500, -14, 6, 5)).join('') + re(72, -14, 6, 5) + re(88, -14, 6, 5)} f={INNEN} />
      {/* Stufen zur Seitentür */}
      <Fl d={reihe(4, (i) => re(115 - i * 2, S + i * 5.200, 20 + i * 4, 5.400)).join('')} f={BETON.licht} /><Fl d={reihe(4, (i) => re(115 - i * 2, S + i * 5.200, 20 + i * 4, 1.200)).join('')} f={BETON.kante} /><Fl d={reihe(4, (i) => re(115 - i * 2, S + i * 5.200, 3, 5.400)).join('')} f={BETON.schatten} />

      {/* ---- doppelläufige Freitreppe um ein Beet mit Schulwappen ---- */}
      <Fl d={`M${mitte - 30} ${S}h60v${-S}h-60z`} f={W.schatten} /><Fl d={reihe(5, (j) => reihe(9, (i) => (zufall(i * 3 + j * 7) > 0.35 ? re(mitte - 26 + i * 6 + (j % 2) * 2.500, S + 3 + j * 3.400, 5, 2.800) : '')).join('')).join('')} f={mische(LAUB.schatten, BETON.schatten, 0.6)} />
      {[-1, 1].map((v) => (
        <g key={v} transform={`translate(${mitte} 0) scale(${v} 1)`}>
          <Fl d={`M28 ${S}h6L62 0H28z`} f={v > 0 ? W.licht : W.grund} /><Fl d={reihe(7, (i) => `M${36 + i * 3.900} ${S + i * 3}h3.900v3h-3.900z`).join('')} f={BETON.tief} />
          <Fl d={`M26 ${S - 10}h7.500L63 -11.500v2.500L33 ${S - 7.600}h-7z`} f={O.licht} /><Fl d={`M26 ${S + 0.500}h8L63 -1.500V1L33.500 ${S + 3}H26z`} f={O.grund} />
          <Fl d={reihe(9, (i) => re(35.500 + i * 3.100, S - 6.500 + i * 2.120, 1.500, 8)).join('') + reihe(2, (i) => re(27.500 + i * 3.200, S - 7.500, 1.500, 8)).join('')} f={O.licht} /><Fl d={reihe(9, (i) => re(35.500 + i * 3.100, S - 6.500 + i * 2.120, 0.600, 8)).join('')} f={O.tief} />
          <Fl d="M61 1v-14h6v14z" f={O.grund} /><Fl d={v > 0 ? 'M61 1v-14h2v14z' : 'M65 1v-14h2v14z'} f={O.schatten} /><Fl d="M60 -13h8v-2h-8z" f={O.kante} /><circle cx="64" cy="-17" r="2.400" fill={W.licht} />
        </g>
      ))}
      <Fl d={`M${mitte - 9} ${S + 2}v-4a9 9 0 0 1 18 0v4z`} f={O.licht} /><Fl d={`M${mitte - 7.300} ${S + 1}v-3a7.300 7.300 0 0 1 14.600 0v3z`} f={W.licht} /><Text x={mitte} y={S - 0.200} g={6} f={P.rot.schatten} t="1926" />
      {[-20, -7, 7, 20].map((x, i) => <g key={x} transform={`translate(${mitte + x} -3)`}><Busch b={17} h={9 + (i % 2) * 4} saat={i + 4} bluete={i % 2 ? P.rot.licht : undefined} /></g>)}<Fl d={re(mitte - 28, -4, 56, 5)} f={T.licht} /><Fl d={re(mitte - 28, -4, 56, 1.200)} f={T.kante} /><Fl d={re(mitte - 28, -0.500, 56, 1.500)} f={T.tief} />
      <NurTag><Flaggenreihe xs={[-92, -70, -48, -26, 18, 40]} y={S - 9} /></NurTag>
      <Fl d={graeser(-140, -98, 0, 6, 3, 0.7) + graeser(64, 108, 0, 6, 8, 0.7)} f={LAUB.grund} />{[-134, -118, -102, 72, 90].map((x, i) => <g key={x} transform={`translate(${x} 1)`}><Busch b={18} h={10 + (i % 2) * 3} saat={i + 9} bluete={i % 2 ? N.weiss : P.ocker.licht} /></g>)}

      {/* ---- Hof: morgens Appell, mittags Pause, abends Fegen, nachts Wachmann ---- */}
      <Zeit
        morgen={<Schueler l={reihe(16, (i): [number, number, number, string] => [-138 + (i % 8) * 8.500 + (i > 7 ? 4 : 0), 5 + (i > 7 ? 4 : 0), 0.78, 'h'])} u={STADT} ranzen />}
        mittag={<><Schueler l={[[-118, 6, 0.8, 'l'], [-109, 6, 0.78, 'W'], [-88, 7, 0.8, 'r'], [84, 6, 0.8, '.'], [92, 6, 0.8, 'W'], [mitte + 50, S + 14, 0.8, '.']]} u={STADT} saat={2} ranzen /></>}
        abend={<><Feger x={-116} y={6} i={1} u={STADT} /><Feger x={100} y={7} i={2} spiegel u={STADT} /><Lehrkraft x={-82} y={6} f={P.ocker.licht} i={5} /></>}
        nacht={<Wachmann x={98} y={5} spiegel />}
      />
    </g>
  )
}

/* ---------------- La Paz: Central School mit überdachtem Platz ---------------- */

/** Links der zweistöckige Klassenbau mit offenen Gängen und außen liegender Treppe, rechts die gewölbte Halle: Sport, Prüfung, Schulfest */
export function CentralSchool() {
  const S = stufen(mische(P.blau.licht, P.creme.grund, 0.42))
  const C = stufen(ton(mische(P.creme.licht, N.weiss, 0.2), -0.02, 0.8))
  const K = stufen(P.rot.grund)
  const D = stufen(mische(P.blau.grund, P.petrol.grund, 0.35))
  const T = stufen(mische(P.rot.grund, P.terra.grund, 0.4))
  return (
    <g>
      <Boden l={-140} r={140} />
      <g transform="translate(6 0)"><Krone saat={8} s={LAUB} ballen={[[-34, -96, 26, 15], [0, -104, 30, 17], [30, -94, 22, 14]]} /></g>
      <g transform="translate(-2 0)"><Wassertank x={0} h={84} f={stufen(P.blau.grund)} /></g>
      {/* ---- Klassenbau: Satteldach aus Blech mit Lüftungsgiebel, zwei Gänge ---- */}
      <Fl d="M-146 -84L-128 -112H-28L-10 -84z" f={K.grund} /><Fl d={reihe(26, (i) => `M${-143 + i * 5.200} -84L${z(-126 + i * 3.850)} -112h1L${z(-141.300 + i * 5.200)} -84z`).join('')} f={K.schatten} /><Fl d="M-112 -112h16l-3 28h-19zM-60 -100h14l3 16h-16z" f={K.licht} o={0.7} /><Fl d="M-129 -113.500h102v2.600h-102z" f={K.kante} />
      <Fl d="M-108 -91L-78 -110L-48 -91z" f={C.licht} /><Fl d="M-108 -91L-78 -110v5L-94 -91z" f={C.schatten} /><Fl d={reihe(4, (i) => re(-78 - (5 + i * 6), -105 + i * 3.600, 2 * (5 + i * 6), 1.700)).join('')} f={C.tief} /><Fl d="M-114 -89L-78 -113.500L-42 -89h-7L-78 -108L-107 -89z" f={K.grund} /><Fl d="M-78 -113.500L-42 -89h-3L-78 -111z" f={K.kante} />
      <Gang x={-138} y={-44} b={116} h={38} n={4} s={S} c={C} k={K} saat={3} kinder={[[-104, -44, 0.76, '.'], [-96, -44, 0.76, 'W'], [-40, -44, 0.76, 'l']]} uni={STADT} />
      <Gang x={-138} y={-3} b={116} h={38} n={4} s={S} c={C} k={K} saat={8} art="offen" kinder={[[-68, -3, 0.78, 'r']]} uni={STADT} />
      {/* unten zwei Klassen offen: Unterricht mit Tafel, Werkraum */}
      <Fl d={re(-122.500, -31.500, 22, 21)} f={C.schatten} /><Klasse x={-121} y={-12} b={19} h={18} saat={1} tafel="" wand={P.ocker.licht} u={STADT} kinder={3} /><Fl d={re(-123.500, -12, 24, 1.800)} f={C.kante} />
      <Balken x={-148} y={-85.500} b={140} h={3.500} t={5} s={C} auf={S.schatten} />
      <Fl d="M-103 -58h79v11h-79z" f={P.blau.schatten} /><Fl d="M-103 -58h79v1.200h-79z" f={P.blau.licht} /><Fl d="M-103 -48h79v1h-79z" f={P.blau.schatten} /><Text x={-63.500} y={-49.800} g={7.400} f={N.weiss} t="CENTRAL SCHOOL" sperr={0.01} />
      {/* Treppe außen am Bau, unten Stauraum mit Fahrrad */}
      <Fl d={re(-22, -84, 26, 84)} f={C.schatten} /><Fl d={re(-22, -84, 26, 6)} f={C.tief} /><Fl d="M-20 -3L2 -24V-30L-20 -9zM2 -24L-20 -45v-6L2 -30z" f={C.licht} /><Fl d={reihe(8, (i) => re(-19 + i * 2.700, -6 - i * 2.600, 2.700, 2.600) + re(0 - i * 2.700, -27 - i * 2.600, 2.700, 2.600)).join('')} f={BETON.tief} />
      <Li d="M-20 -18L2 -39L-20 -60M-9 -28.500v9M-9 -49.500v9M-20 -18v9M2 -39v9" f={K.licht} b={1.200} /><Schueler l={[[-8, -13, 0.74, '.'], [-12, -38, 0.74, 'W']]} u={STADT} saat={2} ranzen />
      <Fl d={re(1, -86, 5, 86)} f={C.licht} /><Fl d={re(1, -86, 1.600, 86)} f={C.schatten} /><Fl d={re(-24, -88, 31, 3.400)} f={C.kante} />
      <Fahnen l={[[-136, -80, 5, 18], [-24, -74, 4, 20], [-90, -34, 5, 8]]} auf={S.grund} o={0.35} />
      {/* ---- Halle ---- */}
      <Halle
        x={74} b={132} h={62} stich={19} d={D} t={T} wand={stufen(P.petrol.licht)} saat={4}
        innen={<>
          <Korb x={-56} y={-4} h={42} />
          <Zeit
            morgen={<><Schueler l={reihe(12, (i): [number, number, number, string] => [-34 + (i % 6) * 13, -9 + (i > 5 ? 5 : 0), 0.7, 'h'])} u={STADT} /><Lehrkraft x={0} y={-20} f={P.rot.licht} i={3} /></>}
            mittag={<><Schueler l={[[-30, -7, 0.78, 'w'], [-14, -4, 0.8, 'r'], [8, -8, 0.76, 'W'], [26, -5, 0.8, 'R']]} u={SPORT} /><circle cx="-23" cy="-27" r="2" fill={P.terra.licht} /><Stuehle l={[[40, -11], [47, -11], [42, -6], [50, -6]]} /></>}
            abend={<><Schueler l={[[-34, -6, 0.8, 'r'], [-10, -5, 0.8, 'w'], [18, -8, 0.78, '.']]} u={SPORT} saat={2} /><Stuehle l={[[38, -10], [45, -10], [52, -10]]} /></>}
            nacht={<Stuehle l={[[34, -10], [41, -10], [48, -10], [36, -5], [43, -5], [50, -5]]} />}
          />
        </>}
      />
      {/* ---- davor: bemalte Mauer, Reifenbeet, Sitzgruppe ---- */}
      <Bildmauer x={-136} y={4} b={46} h={13} art={2} /><Bildmauer x={-88} y={4} b={36} h={13} art={0} /><Reifen x={-48} y={4} n={3} saat={1} />
      <Zeit
        morgen={<Schueler l={[[-126, 8, 0.8, '.'], [-60, 9, 0.8, 'R'], [-30, 8, 0.8, '.']]} u={STADT} ranzen />}
        mittag={<Sitzgruppe x={-104} y={10} kinder={<Schueler l={[[-10, -7, 0.78, 's'], [10, -7, 0.78, 'S']]} u={STADT} />} />}
        abend={<><Feger x={-108} y={10} i={1} u={SPORT} /><Schueler l={[[-60, 9, 0.8, '.'], [-52, 9, 0.8, 'W']]} u={STADT} saat={3} ranzen /></>}
        nacht={<Wachmann x={-34} y={7} />}
      />
    </g>
  )
}

/* ---------------- Molo: altes College mit Kapelle ---------------- */

/** College aus den dreißiger Jahren: Eingangsbau mit hohen Pfeilern, Loggien zu beiden Seiten, links Kapelle mit Glockenturm, dahinter
 *  das neue Hochhaus der Universität. */
export function College() {
  const S = stufen(ton(mische(P.gruen.licht, P.creme.licht, 0.62), 0.01, 0.75)) // blassgrün
  const C = stufen(ton(mische(P.creme.licht, P.ocker.licht, 0.18), 0, 0.9))
  const R = stufen(mische(P.rot.grund, P.terra.schatten, 0.3))
  const H = stufen(mische(N.weiss, P.blau.licht, 0.22))
  const loggia = (x: number, n: number, oben: boolean) => {
    const w = 20.500, l = reihe(n, (i) => x + (i + 0.5) * w), y = oben ? -46 : 0
    return (
      <g>
        <g data-dunkel=""><Fl d={l.map((q) => (oben ? rund(q, y, 16.500, 33) : rund(q, y, 14, 36))).join('')} f={mische(S.dunkel, N.dunkel, 0.45)} /><Fl d={l.map((q) => `M${q - 7} ${y}v-20l14 -7v27z`).join('')} f={mische(S.tief, N.dunkel, 0.2)} /></g>
        <Fl d={l.map((q, i) => (i % 2 ? re(q - 4, y - 22, 8, 22) : re(q - 6, y - 22, 12, 11))).join('')} f={oben ? HOLZ.grund : HOLZ.schatten} /><Fl d={l.map((q, i) => (i % 2 ? re(q - 3, y - 21, 3, 10) : re(q - 5, y - 21, 10, 9))).join('')} f={oben ? N.glasS : INNEN_W} />
        <circle cx={l[0]} cy={y - 28} r="1.400" fill={LAMPE} />
        {oben && <Schueler l={[[l[n > 2 ? 2 : 1], y, 0.78, '.'], [l[0] - 2, y, 0.76, 'W']]} u={STADT} saat={n} />}
        <Li d={l.map((q) => (oben ? `M${q - 8.800} ${y}v-24.700a8.800 8.800 0 0 1 17.600 0V${y}` : `M${q - 7.500} ${y}v-28.500a7.500 7.500 0 0 1 15 0V${y}`)).join('')} f={C.kante} b={1.500} />
        {oben && <><Fl d={re(x, y - 9, n * w, 9)} f={S.tief} o={0.7} /><Fl d={reihe(Math.floor((n * w) / 4), (i) => re(x + 1 + i * 4, y - 8, 1.800, 7.500)).join('')} f={R.grund} /><Fl d={re(x, y - 10, n * w, 2)} f={R.licht} /><Fl d={reihe(n + 1, (i) => re(x + i * w - 2.200, y - 33, 4.400, 33)).join('')} f={S.licht} /><Fl d={reihe(n + 1, (i) => re(x + i * w - 2.200, y - 33, 1.500, 33)).join('')} f={S.schatten} /></>}
      </g>
    )
  }
  return (
    <g>
      <Boden l={-142} r={140} />
      {/* ---- hinten: neues Hochhaus mit Fensterbändern ---- */}
      <Fl d={re(-78, -176, 50, 100)} f={H.grund} /><Fl d={re(-78, -176, 9, 100)} f={H.schatten} /><Fl d={reihe(7, (i) => re(-66, -158 + i * 10, 38, 5.500)).join('')} f={mische(P.blau.licht, N.glasS, 0.5)} /><Fl d={reihe(7, (i) => re(-66 + ((i * 11) % 27), -158 + i * 10, 9, 5.500)).join('')} f={P.blau.schatten} /><Fl d={reihe(7, (i) => (i % 3 ? '' : re(-50 + i * 2, -158 + i * 10, 7, 5.500))).join('')} f={INNEN_W} /><Fl d={re(-80, -178, 54, 3)} f={H.kante} /><Fl d="M-58 -178v-7h20v7z" f={H.schatten} /><circle cx="-73.500" cy="-166" r="3.500" fill={R.grund} /><Li d="M-34 -178v-14" f={EISEN.licht} b={0.900} />
      <g transform="translate(112 0)"><Krone saat={12} s={LAUB_KUEHL} ballen={[[-22, -102, 24, 14], [6, -110, 28, 16], [28, -98, 18, 12]]} /></g>
      {/* ---- Flügel mit Loggien; drittes Geschoss mit Doppelbogenfenstern ---- */}
      {[[-84, 60, 3], [28, 106, 5]].map(([x, b, n]) => (
        <g key={x}>
          <Fl d={re(x, -118, b, 118)} f={S.grund} />{loggia(x + (b - n * 20.500) / 2, n, false)}{loggia(x + (b - n * 20.500) / 2, n, true)}
          <Fl d={reihe(n, (i) => { const q = x + (b - n * 20.500) / 2 + (i + 0.5) * 20.500; return rund(q - 4.300, -91, 7.500, 18) + rund(q + 4.300, -91, 7.500, 18) }).join('')} f={C.kante} /><Fl d={reihe(n, (i) => { const q = x + (b - n * 20.500) / 2 + (i + 0.5) * 20.500; return rund(q - 4.300, -91.500, 5.500, 16) + rund(q + 4.300, -91.500, 5.500, 16) }).join('')} f={N.glasS} /><Fl d={reihe(n, (i) => { const q = x + (b - n * 20.500) / 2 + (i + 0.5) * 20.500; return i % 2 ? rund(q + 4.300, -91.500, 5.500, 16) : re(q - 7, -98, 5.500, 6.500) }).join('')} f={INNEN} />
          <Balken x={x - 1} y={-44.500} b={b + 2} h={3.500} t={3.500} s={C} auf={S.grund} /><Balken x={x - 1} y={-87} b={b + 2} h={2.500} t={2.500} s={C} auf={S.grund} /><Balken x={x - 2} y={-119} b={b + 4} h={4} t={4} s={C} auf={S.grund} />
          <Fl d={re(x + 1, -125, b - 2, 6)} f={S.licht} /><Fl d={reihe(Math.floor(b / 7), (i) => re(x + 3 + i * 7, -123.500, 4, 3)).join('')} f={S.schatten} /><Fl d={re(x + 1, -125.500, b - 2, 1.300)} f={C.kante} />
          <Fahnen l={[[x + b - 9, -115, 5, 22], [x + 3, -84, 4, 14]]} auf={S.grund} o={0.35} />
        </g>
      ))}
      {/* ---- Eingangsbau: seitliche Pfeilertürme, vier hohe Säulen, drei Bogenfenster, gestufte Attika ---- */}
      <Fl d={re(-32, -120, 6, 120)} f={S.tief} o={0.45} />
      <Fl d={re(-27, -138, 58, 138)} f={S.grund} /><Fl d={re(-27, -128, 11, 128) + re(20, -128, 11, 128)} f={S.licht} /><Fl d={re(-27, -128, 3.500, 128) + re(20, -128, 3, 128)} f={S.schatten} /><Fl d={re(-20, -118, 2.500, 84) + re(26, -118, 2.500, 84)} f={N.glasS} /><Fl d={re(-20, -118, 2.500, 30) + re(26, -90, 2.500, 26)} f={INNEN} />
      <g data-dunkel=""><Fl d={re(-16, -82, 36, 82)} f={mische(S.dunkel, N.dunkel, 0.5)} /></g><Fl d={re(-13, -76, 8, 22) + re(-2, -76, 8, 22) + re(9, -76, 8, 22)} f={N.glasS} /><Fl d={re(-2, -76, 8, 22)} f={INNEN_W} /><Fl d={re(-16, -49, 36, 5)} f={C.schatten} /><Fl d={re(-13, -34, 8, 34) + re(9, -34, 8, 34)} f={HOLZ.schatten} /><Fl d={re(-3, -36, 10, 36)} f={INNEN_W} /><circle cx="2" cy="-40" r="1.600" fill={LAMPE} />
      <Fl d={[-15, -4.300, 6.300, 17].map((q) => re(q - 1.800, -84, 5, 84)).join('')} f={C.grund} /><Fl d={[-15, -4.300, 6.300, 17].map((q) => re(q - 1.800, -84, 1.700, 84)).join('')} f={C.schatten} /><Fl d={[-15, -4.300, 6.300, 17].map((q) => re(q + 2, -84, 1.200, 84)).join('')} f={C.kante} /><Fl d={[-15, -4.300, 6.300, 17].map((q) => `M${q - 3.500} -87h8.400l-1.500 6h-5.400z` + re(q - 3, -5, 7.400, 5)).join('')} f={C.licht} />
      <Balken x={-18} y={-92} b={40} h={6} t={4} s={C} auf={S.schatten} />
      <Fl d={[-10.500, 2, 14.500].map((q) => rund(q, -96, 9.500, 19)).join('')} f={C.kante} /><Fl d={[-10.500, 2, 14.500].map((q) => rund(q, -96.500, 7, 17)).join('')} f={INNEN} /><Fl d={rund(2, -96.500, 7, 17)} f={INNEN_W} /><Fl d={[-10.500, 14.500].map((q) => re(q - 3.500, -104, 7, 7)).join('')} f={N.glasS} />
      <Balken x={-29} y={-122} b={62} h={4.500} t={5} s={C} auf={S.grund} /><Fl d="M-19 -138v-5h9l4 -6h16l4 6h9v5z" f={S.licht} /><Fl d="M-19 -143h9l4 -6h16l4 6h9v1.200h-9.600l-4 -6h-14.800l-4 6h-9.600z" f={C.kante} /><path d="M-3 -145h10v5q0 5 -5 7q-5 -2 -5 -7z" fill={R.grund} /><Fl d="M1.300 -143h1.400v7h-1.400zM-1 -141h6v1.400h-6z" f={C.kante} />
      <Fl d={re(-23, -133.500, 50, 10.500)} f={R.schatten} /><Text x={2} y={-125.500} g={7.400} f={N.weiss} t="COLLEGE" sperr={0.1} />
      <Fl d={reihe(3, (i) => re(-22 - i * 2.500, -6 + i * 2.300, 48 + i * 5, 2.500)).join('')} f={BETON.licht} /><Fl d={reihe(3, (i) => re(-22 - i * 2.500, -6 + i * 2.300, 48 + i * 5, 0.800)).join('')} f={BETON.kante} />
      {/* ---- Kapelle links: Giebel, Rosenfenster, Glockenturm ---- */}
      <Fl d={re(-138, -78, 48, 78)} f={C.grund} /><Fl d={re(-138, -78, 5, 78)} f={C.schatten} /><Fl d="M-141 -76L-114 -104L-87 -76z" f={R.tief} /><Fl d="M-134 -77L-114 -98L-94 -77z" f={C.licht} /><Fl d="M-134 -77L-114 -98v7L-126 -77z" f={C.schatten} />
      <Fl d={re(-126, -150, 24, 66)} f={C.grund} /><Fl d={re(-126, -150, 6, 66)} f={C.schatten} /><Fl d={re(-104.500, -150, 2.500, 66)} f={C.kante} /><Fl d={rund(-114, -112, 13, 28)} f={C.kante} /><Fl d={rund(-114, -113, 10, 25)} f={INNEN} /><Fl d={rund(-112.500, -113, 6, 22)} f={INNEN_W} /><Glocke x={-114} y={-131} g={0.62} /><Fl d={re(-122, -113, 16, 1.800)} f={C.kante} />
      <Uhr x={-114} y={-98} r={5.600} s={C} wann={[7, 25]} /><Balken x={-128.500} y={-152} b={29} h={3.500} t={3} s={C} auf={C.grund} /><path d="M-125 -152q0 -12 11 -14q11 2 11 14z" fill={R.grund} /><path d="M-125 -152q0 -12 11 -14q-5 4 -5.500 14z" fill={R.schatten} /><path d="M-103 -152q0 -12 -11 -14q6 4 6.500 14z" fill={R.licht} /><Kreuz x={-114} y={-165} h={13} />
      <Fl d={rund(-114, 0, 22, 40)} f={C.schatten} /><Fl d={rund(-114, 0, 20, 39)} f={C.kante} /><Fl d={rund(-114, 0, 15, 35)} f={HOLZ.schatten} /><Fl d={re(-114, -28, 7.500, 28)} f={INNEN_W} /><Fl d={re(-120, -20, 5, 8) + re(-120, -10, 5, 8)} f={HOLZ.grund} /><circle cx="-114" cy="-58" r="8.500" fill={C.kante} /><circle cx="-114" cy="-58" r="6.500" fill={mische(N.glasS, P.blau.grund, 0.4)} /><Fl d={reihe(8, (i) => blatt(-114, -58, i * 45, 6, 1.700)).join('')} f={P.ocker.licht} />
      <Fahnen l={[[-134, -74, 5, 26], [-97, -74, 4, 18]]} auf={C.grund} o={0.3} />
      {/* ---- vorn: Hecken, Lampen, Leben ---- */}
      <Fl d={reihe(9, (i) => (i > 3 && i < 5 ? '' : `M${-78 + i * 24} 2v-8q9 -4 18 0v8z`)).join('')} f={LAUB.grund} /><Fl d={reihe(9, (i) => (i > 3 && i < 5 ? '' : `M${-78 + i * 24} -6q9 -4 18 0v2q-9 -4 -18 0z`)).join('')} f={LAUB.licht} />
      <Zeit
        morgen={<Schueler l={[[-6, 5, 0.86, '.'], [6, 6, 0.86, '.'], [-50, 6, 0.86, '.'], [-40, 6, 0.84, 'W'], [60, 6, 0.86, '.'], [-108, 5, 0.84, 'h'], [-98, 5, 0.84, 'H']]} u={STADT} ranzen />}
        mittag={<Schueler l={[[-46, 6, 0.86, 'l'], [44, 6, 0.86, '.'], [53, 6, 0.86, 'W'], [92, 6, 0.86, 'l'], [16, 5, 0.86, '.']]} u={STADT} saat={1} ranzen />}
        abend={<><Feger x={-60} y={6} i={2} u={STADT} /><Schueler l={[[12, 6, 0.86, '.'], [20, 6, 0.84, 'W'], [96, 6, 0.86, 'R']]} u={STADT} ranzen /></>}
        nacht={<Wachmann x={40} y={5} spiegel />}
      />
    </g>
  )
}

/* ---------------- Mandurriao: Kunst- und Musikschule ---------------- */

/** Um einen offenen Hof: links die Malwerkstatt mit großem Wandbild und Außentreppe, in der Mitte der Musikpavillon (Rondalla),
 *  rechts ein umgebautes altes Holzhaus mit Capiz-Fenstern */
export function KunstMusikSchule() {
  const A = stufen(mische(P.ocker.licht, P.creme.grund, 0.3))
  const T = stufen(P.petrol.grund)
  const R = stufen(P.terra.grund)
  const W = stufen(ton(P.creme.licht, 0, 0.8))
  const spieler = (x: number, i: number, gross?: boolean) => <g key={x}><Fl d={re(x - 4, -16, 8, 1.500) + re(x - 3.500, -15, 1, 8) + re(x + 2.500, -15, 1, 8)} f={HOLZ.schatten} /><Mensch x={x} y={-7} hemd={[N.weiss, P.rot.licht, N.weiss, P.petrol.licht][i % 4]} hose={N.dunkel} haar={(['lang', 'kurz', 'zopf', 'kappe'] as const)[i % 4]} pose="sitzt" saat={i} g={0.9} /><g transform={`translate(${x + 1.500} -17.500) rotate(-28)`}><ellipse cx="0" cy="0" rx={gross ? 5 : 3.600} ry={gross ? 3.800 : 2.800} fill={HOLZ.licht} /><circle cx="0.500" cy="0" r="1" fill={HOLZ.dunkel} /><Fl d={re(gross ? 4 : 3, -0.700, gross ? 9 : 6.500, 1.400)} f={HOLZ.tief} /></g></g>
  return (
    <g>
      <Boden l={-138} r={138} />
      <g transform="translate(-6 0)"><Krone saat={3} s={LAUB} ballen={[[-32, -92, 26, 15], [6, -102, 32, 18], [40, -90, 24, 14]]} /></g>
      {/* ---- Malwerkstatt: zwei Geschosse, flaches Dach mit Sonnensegel, das Wandbild ---- */}
      <Fl d={re(-134, -98, 84, 98)} f={A.grund} /><Fl d={re(-134, -98, 6, 98)} f={A.schatten} /><Fl d={re(-53, -98, 3, 98)} f={A.kante} />
      <Fl d="M-130 -102l14 -20h50l14 20z" f={P.rot.licht} /><Fl d="M-130 -102l14 -20h12l-9 20zM-92 -102l3 -20h12l2 20z" f={N.weiss} /><Li d="M-129 -98v-5M-116 -98v-23M-66 -98v-23M-53 -98v-5" f={EISEN.licht} b={1.300} /><NurTag><Mensch x={-84} y={-91} hemd={P.petrol.licht} hose={N.dunkel} haar="lang" halb saat={2} /></NurTag><Fl d={re(-104, -111, 12, 10)} f={N.weiss} /><Fl d="M-103 -103l4 -5l3 3l3 -2v4z" f={P.gruen.grund} />
      <Balken x={-137} y={-101} b={90} h={5} t={5} s={W} auf={A.grund} links={-134} rechts={-50} />
      {/* Bild: Sonne, Kanlaon, Paraw, Reisfeld und tanzende Figuren */}
      <Fl d={re(-126, -90, 68, 56)} f={W.schatten} /><Fl d={re(-125, -91, 68, 56)} f={P.blau.licht} /><Fl d={re(-125, -91, 68, 14)} f={mische(P.ocker.licht, P.rot.licht, 0.35)} /><circle cx="-76" cy="-74" r="10" fill={P.ocker.licht} /><Li d={reihe(9, (i) => { const w = Math.PI + (i * Math.PI) / 8; return `M${z(-76 + Math.cos(w) * 12)} ${z(-74 + Math.sin(w) * 12)}L${z(-76 + Math.cos(w) * 16)} ${z(-74 + Math.sin(w) * 16)}` }).join('')} f={P.ocker.licht} b={1.500} />
      <Fl d="M-125 -60L-108 -80L-103 -78L-84 -58V-35H-125z" f={P.blau.grund} /><Fl d="M-103 -78L-84 -58h-14z" f={P.blau.schatten} /><Fl d="M-125 -58q17 -5 34 0t34 -1V-35H-125z" f={P.petrol.licht} /><Fl d="M-125 -48q17 -6 34 0t34 -1V-35H-125z" f={P.gruen.grund} /><Li d="M-125 -52q17 -5 34 0t34 -1" f={N.weiss} b={1} o={0.7} />
      <Fl d="M-79 -56h20l-3 4h-14z" f={HOLZ.schatten} /><Fl d="M-70 -57v-18l9 16z" f={P.rot.licht} /><Fl d="M-71.500 -57v-15l-6 14z" f={N.weiss} />
      <Fl d={[-117, -105, -93].map((x, i) => `M${x} -36l-2 -8l-3 -6l1.500 -1l3.500 4l3.500 -5l1.500 1l-2.500 7l1 8zM${x - 1.600} -52a2.200 2.200 0 1 0 4.400 0a2.200 2.200 0 1 0 -4.400 0z` + (i < 0 ? '' : '')).join('')} f={P.rot.grund} />
      <Fl d={re(-126, -34.500, 70, 1.500)} f={W.kante} /><Li d="M-125 -91h68v56h-68z" f={W.licht} b={1.300} />
      {/* unten: offenes Atelier mit Staffeleien */}
      <g data-dunkel=""><Fl d={re(-122, -30, 58, 30)} f={INNEN_W} /><Fl d={re(-122, -30, 58, 6)} f={mische(A.dunkel, N.dunkel, 0.5)} /></g><Fl d={[-114, -102, -90, -78].map((x, i) => re(x - 3, -27, 7, 6 - (i % 2))).join('')} f={W.schatten} /><Fl d={[-114, -90].map((x) => re(x - 2, -26, 5, 3)).join('')} f={P.petrol.licht} /><Fl d={[-102, -78].map((x) => re(x - 2, -26, 5, 3)).join('')} f={P.rot.licht} />
      {[-108, -84].map((x, i) => <g key={x}><Li d={`M${x - 5} 0l4.500 -20M${x + 5} 0l-4.500 -20M${x} -20v18`} f={HOLZ.licht} b={1.100} /><Fl d={re(x - 6, -19, 12, 11)} f={N.weiss} /><Fl d={i ? `M${x - 5} -9l3 -5l2 2l4 -5v8z` : `M${x - 4} -13a4 4 0 0 1 8 0z`} f={i ? P.gruen.licht : P.ocker.grund} /></g>)}
      <Zeit mittag={<Schueler l={[[-97, 0, 0.84, 'W'], [-73, 0, 0.84, 'W']]} u={{ hemd: P.ocker.licht, hose: P.blau.schatten, rock: P.rot.schatten }} />} abend={<Schueler l={[[-97, 0, 0.84, 'W']]} u={STADT} saat={1} />} morgen={<Schueler l={[[-72, 0, 0.84, '.']]} u={STADT} saat={1} ranzen />} />
      <Fl d={re(-124, -31, 62, 2)} f={W.licht} /><Fl d={re(-124, -30, 2.500, 30) + re(-64, -30, 2.500, 30)} f={W.licht} /><Nachtlampe x={-93} y={-25} h={24} />
      <Fahnen l={[[-132, -94, 5, 26], [-56, -30, 4, 16]]} auf={A.grund} o={0.32} />
      {/* ---- Musikpavillon ---- */}
      <Fl d={re(-46, -54, 88, 48)} f={mische(P.petrol.schatten, N.dunkel, 0.3)} /><Fl d={reihe(9, (i) => re(-44 + i * 10, -50, 8, 40)).join('')} f={T.schatten} /><Fl d={re(-20, -45, 36, 14)} f={W.licht} /><Li d={reihe(5, (i) => `M-18 ${-43 + i * 2.300}h32`).join('')} f={T.tief} b={0.500} /><Fl d={[[-13, -37], [-5, -40], [3, -35.500], [10, -39]].map(([x, y]) => `M${x} ${y}a1.600 1.200 0 1 0 3 0a1.600 1.200 0 1 0 -3 0M${x + 2.600} ${y}v-6h0.700v6z`).join('')} f={N.dunkel} />
      <Fl d={re(-50, -8, 96, 8)} f={BETON.licht} /><Fl d={re(-50, -8, 96, 1.400)} f={BETON.kante} /><Fl d={re(-50, -2, 96, 2)} f={BETON.tief} /><Fl d={re(-10, -4, 26, 4)} f={BETON.grund} /><Fl d={re(-10, -4, 26, 1)} f={BETON.kante} />
      <Zeit
        morgen={<><Schueler l={reihe(7, (i): [number, number, number, string] => [-32 + i * 11, -8, 0.8, 'l'])} u={STADT} /><Lehrkraft x={38} y={-7} f={P.rot.licht} i={3} pose="winkt" spiegel /></>}
        mittag={<>{[-32, -17, -2, 13].map((x, i) => spieler(x, i, i === 3))}<Lehrkraft x={32} y={-7} f={P.ocker.licht} i={2} pose="winkt" spiegel /></>}
        abend={<>{[-26, -4].map((x, i) => spieler(x, i + 1))}</>}
        nacht={<Fl d={[-32, -17, -2, 13].map((x) => re(x - 4, -17, 8, 1.500) + re(x - 3.500, -16, 1, 8) + re(x + 2.500, -16, 1, 8)).join('')} f={HOLZ.schatten} />}
      />
      {[-46, -17.500, 11, 39.500].map((x) => <g key={x}><Fl d={re(x, -56, 3.600, 48)} f={HOLZ.licht} /><Fl d={re(x, -56, 1.300, 48)} f={HOLZ.schatten} /><Li d={`M${x - 7} -55L${x + 1.800} -46L${x + 10.500} -55`} f={HOLZ.grund} b={1.300} /></g>)}
      <Fl d="M-56 -55L-34 -82H30L52 -55z" f={R.grund} /><Fl d={reihe(20, (i) => `M${z(-54 + i * 5.400)} -55L${z(-32.500 + i * 3.230)} -82h1.200L${z(-52 + i * 5.400)} -55z`).join('')} f={R.schatten} /><Fl d="M-22 -82h12l-2 27h-18zM12 -72h8l5 17h-11z" f={R.licht} o={0.7} /><Fl d="M-36 -83.500h68v2.500h-68z" f={R.kante} /><Fl d="M-58 -56h112v3h-112z" f={W.licht} /><Fl d="M-58 -53.500h112v1.200h-112z" f={R.dunkel} />
      <Nachtlampe x={-18} y={-47} h={34} /><Nachtlampe x={14} y={-47} h={34} />
      <Fl d={re(-34, -70, 60, 12)} f={P.rot.schatten} /><Fl d={re(-34, -70, 60, 1.200)} f={P.rot.licht} /><Text x={-4} y={-61} g={7.600} f={N.weiss} t="ART & MUSIC" sperr={0.03} />
      {/* ---- altes Holzhaus: unten Stein mit Instrumentenbau, oben Capiz und Balkon ---- */}
      <Fl d={re(56, -46, 76, 46)} f={BETON.licht} /><Fl d={re(56, -46, 5, 46)} f={BETON.schatten} /><Fl d={re(54, -92, 80, 47)} f={T.grund} /><Fl d={re(54, -92, 5, 47)} f={T.schatten} /><Fl d={re(131, -92, 3, 47)} f={T.kante} />
      <Fl d={re(62, -86, 64, 28)} f={HOLZ.schatten} />{[0, 1, 2, 3].map((i) => <Capiz key={i} x={64 + i * 15.500} y={-84} b={i === 1 ? 6 : 13} h={24} nx={i === 1 ? 2 : 4} ny={7} s={W} saat={i + 5} luecken={0.05} />)}<g data-dunkel=""><Fl d={re(86.500, -84, 7, 24)} f={INNEN_W} /></g><Mensch x={90} y={-50} hemd={P.rot.licht} hose={N.dunkel} haar="lang" halb saat={5} g={0.85} />
      <Balken x={51} y={-59} b={86} h={2.600} t={3} s={W} auf={T.grund} /><Fl d={reihe(16, (i) => re(56 + i * 5, -56, 2.600, 8)).join('')} f={HOLZ.schatten} /><Balken x={51} y={-48} b={86} h={3.500} t={5} s={HOLZ} auf={BETON.licht} />
      <Fl d="M46 -90L66 -116H122L142 -90z" f={R.schatten} /><Fl d={reihe(18, (i) => `M${z(48.500 + i * 5.200)} -90L${z(67.500 + i * 3.060)} -116h1.100L${z(50.300 + i * 5.200)} -90z`).join('')} f={R.tief} /><Fl d="M64 -117.500h60v2.600h-60z" f={R.licht} /><Fl d="M96 -104h16l4 14h-18z" f={R.licht} o={0.5} /><Fl d="M44 -91h100v2.800h-100z" f={W.licht} /><Fl d="M44 -88.700h100v1.200h-100z" f={R.dunkel} />
      <g data-dunkel=""><Fl d={re(64, -34, 34, 25)} f={INNEN_W} /><Fl d={rund(115, 0, 17, 37)} f={INNEN} /></g><Li d={reihe(3, (i) => `M${72 + i * 9} -34v5`).join('')} f={EISEN.licht} b={0.700} />{[0, 1, 2].map((i) => <g key={i} transform={`translate(${72 + i * 9} -20)`}><ellipse cx="0" cy="3" rx={2.900 + i * 0.300} ry="3.800" fill={[HOLZ.licht, P.ocker.schatten, P.terra.licht][i]} /><Fl d="M-0.700 -9h1.400v10h-1.400z" f={HOLZ.dunkel} /><circle cx="0" cy="2.500" r="0.900" fill={HOLZ.dunkel} /></g>)}
      <Li d="M64 -34h34v25h-34z" f={W.licht} b={2} /><Balken x={62} y={-9} b={38} h={2} t={2.500} s={W} auf={BETON.licht} /><Li d="M105.500 0v-28.500a9.500 9.500 0 0 1 19 0V0" f={W.licht} b={2.200} /><Fl d={re(106.500, -28, 6, 28)} f={HOLZ.grund} /><Fl d={re(106.500, -28, 1.300, 28)} f={HOLZ.tief} /><Nachtlampe x={115} y={-42} h={22} />
      <Fahnen l={[[58, -44, 4, 18], [126, -44, 5, 14]]} auf={BETON.licht} o={0.35} />
      <Reifen x={60} y={4} n={3} saat={3} /><g transform="translate(-54 3)"><Busch b={16} h={14} saat={4} bluete={P.rot.licht} /></g>
      <Zeit morgen={<Feger x={-56} y={8} i={1} spiegel u={STADT} />} mittag={<Schueler l={[[54, 6, 0.82, '.'], [102, 6, 0.82, 'W']]} u={STADT} saat={1} ranzen />} abend={<Feger x={58} y={9} i={2} u={STADT} />} nacht={<Wachmann x={100} y={5} spiegel />} />
    </g>
  )
}
export const KADETT: Uniform = { hemd: N.weiss, hose: N.weiss, rock: P.blau.schatten }

/* ---------------- Arevalo: Kindertagesstätte des Barangays ---------------- */

/** Kleines Haus mit gemaltem Giebel und Gitterfenster, daneben die überdachte Spielveranda, hinten Wohnhaus der Betreuerin mit Wäsche */
export function Tagesstaette() {
  const G = stufen(mische(P.ocker.licht, P.creme.licht, 0.35))
  const B = stufen(P.petrol.grund)
  const D = stufen(mische(P.gruen.schatten, P.petrol.grund, 0.4))
  const R = stufen(P.rot.grund)
  const klein: Uniform = { hemd: P.ocker.licht, hose: P.rot.schatten, rock: P.rot.grund }
  const buchstaben = [['A', P.rot.grund], ['B', P.petrol.grund], ['C', P.blau.grund]] as const
  return (
    <g>
      <Boden l={-136} r={134} />
      <g transform="translate(82 0)"><Krone saat={9} s={LAUB} ballen={[[-22, -88, 24, 14], [10, -98, 30, 17], [38, -86, 20, 12]]} /></g>
      {/* ---- hinten rechts: Haus aus Hohlblocksteinen mit Wellblech, Wäscheleine, Wassertank ---- */}
      <Fl d={re(56, -56, 70, 56)} f={BETON.licht} /><Fl d={reihe(7, (j) => reihe(9, (i) => re(57 + i * 8 + (j % 2) * 3, -54 + j * 8, 6.500, 6.500)).join('')).join('')} f={BETON.grund} /><Fl d={re(56, -56, 8, 56)} f={BETON.schatten} o={0.7} /><Fl d="M50 -54L62 -76H132L130 -54z" f={R.schatten} /><Fl d={reihe(15, (i) => `M${52 + i * 5.300} -54L${z(63.500 + i * 4.600)} -76h1.200L${z(54 + i * 5.300)} -54z`).join('')} f={R.tief} /><Fl d="M84 -76h14l2 22h-15z" f={R.licht} o={0.7} />
      <Jalousien x={90} y={-42} b={24} h={17} n={2} s={stufen(P.creme.licht)} saat={6} /><g data-dunkel=""><Fl d={re(68, -34, 13, 34)} f={INNEN_W} /></g><Fl d={re(68, -34, 5, 34)} f={B.licht} /><Fl d={re(66.500, -35.500, 16, 1.800)} f={BETON.kante} />
      <Wassertank x={126} h={66} f={stufen(P.blau.grund)} gestell={EISEN.licht} />
      {/* ---- Spielveranda links: Blechdach auf bunten Pfosten, Matten, Regal mit Spielzeug, Mobile ---- */}
      <Fl d={re(-126, -52, 84, 46)} f={B.licht} /><Fl d={re(-126, -52, 84, 12)} f={B.tief} o={0.7} /><Fl d={re(-126, -18, 84, 12)} f={B.grund} />
      <circle cx="-108" cy="-31" r="8" fill={P.ocker.licht} /><Fl d={reihe(8, (i) => blatt(-108, -31, i * 45, 13, 1.500)).join('')} f={P.ocker.licht} /><Fl d="M-94 -18q4 -14 13 -13t10 13z" f={P.gruen.licht} /><Fl d="M-84 -18q5 -10 11 -8t8 8z" f={P.gruen.grund} /><Fl d="M-64 -20v-9l8 -7l8 7v9z" f={N.weiss} /><Fl d="M-66 -28l10 -9l10 9z" f={P.rot.licht} />
      <Fl d={re(-132, -7, 92, 7)} f={BETON.licht} /><Fl d={re(-132, -7, 92, 1.300)} f={BETON.kante} /><Fl d={reihe(6, (i) => (i % 2 ? '' : re(-124 + i * 12, -6.600, 12, 2))).join('')} f={P.rot.licht} /><Fl d={reihe(6, (i) => (i % 2 ? re(-124 + i * 12, -6.600, 12, 2) : '')).join('')} f={P.ocker.licht} />
      <Fl d={re(-52, -30, 10, 23)} f={HOLZ.licht} /><Fl d={re(-51, -29, 8, 6) + re(-51, -22, 8, 6) + re(-51, -15, 8, 6)} f={HOLZ.tief} /><Fl d={re(-50, -26, 3, 3) + re(-47, -19, 3, 3) + re(-50, -12, 3, 3)} f={P.rot.licht} /><Fl d={re(-46, -26, 2.500, 3) + re(-51, -19, 3, 3) + re(-46.500, -12, 3, 3)} f={P.petrol.licht} />
      <Zeit
        morgen={<><Schueler l={[[-112, -7, 0.62, 'h'], [-101, -7, 0.6, 'h'], [-90, -7, 0.62, 'h']]} u={klein} /><Lehrkraft x={-72} y={-7} f={P.rot.licht} i={3} spiegel /></>}
        mittag={<><Schueler l={[[-114, -6, 0.62, 's'], [-103, -6, 0.6, 's'], [-92, -6, 0.62, 's'], [-81, -6, 0.6, 's']]} u={klein} /><Lehrkraft x={-64} y={-6} f={P.petrol.schatten} i={1} pose="sitzt" spiegel /><Fl d="M-72 -17l5 -1l5 1v5l-5 -1l-5 1z" f={N.weiss} /></>}
        abend={<Schueler l={[[-104, -7, 0.62, 'r']]} u={klein} />}
      />
      <Li d="M-98 -50v7M-90 -50v10M-82 -50v6" f={N.weiss} b={0.500} /><Fl d="M-100 -43h4v4h-4z" f={P.rot.licht} /><circle cx="-90" cy="-38" r="2.300" fill={P.ocker.licht} /><Fl d="M-84.500 -40l2.500 -4.500l2.500 4.500z" f={P.petrol.schatten} />
      {[-130, -103, -73, -45].map((x, i) => <g key={x}><Fl d={re(x, -56, 3.600, 50)} f={[P.rot.licht, P.ocker.licht, P.blau.licht, P.rot.licht][i]} /><Fl d={re(x, -56, 1.300, 50)} f={[P.rot.grund, P.ocker.grund, P.blau.grund, P.rot.grund][i]} /></g>)}
      <Fl d="M-140 -53L-126 -70H-30V-53z" f={D.grund} /><Fl d={reihe(21, (i) => `M${-138 + i * 5.200} -53L${z(-124.500 + i * 4.600)} -70h1.200L${z(-136.200 + i * 5.200)} -53z`).join('')} f={D.schatten} /><Fl d="M-104 -70h15l-2 17h-17z" f={D.licht} o={0.8} /><Fl d="M-141 -54h111v2.600h-111z" f={D.licht} /><Fl d="M-141 -51.600h111v1h-111z" f={D.dunkel} /><Nachtlampe x={-88} y={-48} h={36} />
      {/* ---- Haus mit bemaltem Giebel ---- */}
      <Fl d={re(-46, -52, 6, 52)} f={B.dunkel} o={0.4} />
      <Fl d="M-40 0V-56L8 -90L56 -56V0z" f={G.grund} /><Fl d="M-40 0V-56L-34 -60V0z" f={G.schatten} /><Fl d={re(53, -56, 3, 56)} f={G.kante} /><Fl d={re(-40, -13, 96, 13)} f={B.grund} /><Fl d={re(-40, -13, 6, 13)} f={B.schatten} /><Fl d={re(-40, -14, 96, 1.600)} f={G.kante} />
      <Fl d="M-52 -50L8 -93L68 -50h-11L8 -85L-41 -50z" f={D.grund} /><Fl d="M8 -93L68 -50h-3.500L8 -90.300z" f={D.kante} /><Fl d="M-41 -50L8 -85L57 -50h-5L8 -81.500L-36 -50z" f={G.tief} o={0.65} />
      <Text x={8} y={-59} g={8.600} f={P.rot.schatten} t="DAY CARE" sperr={0.05} /><Text x={8} y={-50} g={6.600} f={P.blau.schatten} t="CENTER" sperr={0.2} /><circle cx="8" cy="-73" r="4.200" fill={P.ocker.licht} /><Fl d="M6 -72q2 2.500 4 0l0.500 0.800q-2.500 3 -5 0zM6 -75h1.300v1.300h-1.300zM8.800 -75h1.300v1.300h-1.300z" f={HOLZ.tief} />
      {/* Gitterfenster mit Gardine, Tür in zwei Hälften, Buchstabenklötze an der Wand */}
      <Fl d={re(-32, -42, 26, 23)} f={G.kante} /><Klasse x={-30} y={-20.500} b={22} h={20} saat={3} tafel="" wand={P.rot.licht} u={klein} kinder={3} /><Li d={reihe(6, (i) => `M${-28 + i * 3.700} -40.500v20`).join('') + 'M-30 -34h22M-30 -27h22'} f={B.schatten} b={0.700} /><Balken x={-34} y={-20} b={30} h={2.200} t={2.500} s={G} auf={G.grund} />
      <Fl d={re(0, -38, 18, 38)} f={G.kante} /><g data-dunkel=""><Fl d={re(1.500, -36, 15, 36)} f={INNEN_W} /></g><Fl d={re(1.500, -16, 15, 16)} f={R.grund} /><Fl d={re(1.500, -16, 15, 1.400)} f={R.kante} /><Fl d={re(3.500, -12, 11, 9)} f={R.schatten} /><Fl d={re(16.500, -36, 5, 20)} f={R.licht} /><Nachtlampe x={9} y={-41} h={26} />
      <Zeit morgen={<Lehrkraft x={9} y={-5} f={P.petrol.licht} i={1} halb pose="winkt" />} mittag={<Schueler l={[[9, 0, 0.72, 'w']]} u={klein} halb />} />
      {buchstaben.map(([t, f], i) => <g key={t}><Fl d={re(26 + i * 9, -36 + (i % 2) * 2, 8, 8)} f={N.weiss} /><Text x={30 + i * 9} y={-29.500 + (i % 2) * 2} g={7} f={f} t={t} /></g>)}<Fl d={re(26, -24, 5, 5) + `M35 -19l3 -5.500l3 5.500zM45 -21.500a2.600 2.600 0 1 0 5.200 0a2.600 2.600 0 1 0 -5.200 0z`} f={P.petrol.licht} />
      <Fahnen l={[[46, -52, 4, 14], [-38, -52, 4, 20]]} auf={G.grund} o={0.3} />
      {/* Schuhe vor der Tür, bemalte Mauer, Reifen */}
      <Fl d={re(-4, -2, 26, 3.500)} f={BETON.licht} /><Fl d={re(-4, -2, 26, 1)} f={BETON.kante} /><Fl d="M-9 1h3v-1.500h-3zM-13 1.500h3v-1.500h-3zM24 1h3v-1.500h-3z" f={P.blau.grund} /><Fl d="M-17 1h3v-1.500h-3zM28 1.500h3v-1.500h-3z" f={P.rot.grund} />
      <Bildmauer x={60} y={4} b={50} h={12} art={1} /><Reifen x={-124} y={4} n={4} saat={2} bluete={P.ocker.licht} /><Reifen x={112} y={5} n={2} saat={4} />
      <Zeit
        morgen={<><Mensch x={34} y={6} hemd={P.gruen.licht} hose={P.blau.schatten} haar="lang" saat={3} /><Schueler l={[[27, 6, 0.6, '.']]} u={klein} ranzen /></>}
        mittag={<Schueler l={[[38, 6, 0.62, 'r'], [50, 7, 0.6, 'w'], [-62, 7, 0.62, '.']]} u={klein} saat={1} />}
        abend={<><Mensch x={30} y={6} hemd={P.blau.licht} hose={N.dunkel} pose="geht" saat={2} /><Schueler l={[[38, 6, 0.6, '.']]} u={klein} saat={1} ranzen /><Feger x={-60} y={7} i={1} u={{ ...STADT, hemd: P.rot.licht }} /></>}
      />
    </g>
  )
}

/* ---------------- Lapuz: Science High ---------------- */

/** Schmaler, vierstöckiger Betonbau mit Sonnenblenden und Dachstation (Wettermast, Solarmodule, Teleskop unter dem Sonnensegel),
 *  daneben der offene Laborflügel mit Gewächshaus auf dem Dach */
export function ScienceHigh() {
  const S = stufen(mische(mische(P.petrol.licht, N.weiss, 0.42), P.gruen.licht, 0.12))
  const C = stufen(ton(mische(P.creme.licht, N.weiss, 0.45), -0.02, 0.6))
  const K = stufen(P.blau.grund)
  const O = stufen(mische(P.terra.licht, P.ocker.licht, 0.35))
  const stock = [-6, -44, -80, -116]
  return (
    <g>
      <Boden l={-136} r={138} />
      {/* ---- Dachstation ---- */}
      <Fl d={re(-104, -170, 30, 20)} f={S.schatten} /><Fl d={re(-82, -170, 8, 20)} f={S.licht} /><Fl d={re(-107, -172, 36, 3)} f={C.kante} /><Fl d={re(-98, -165, 9, 14)} f={K.grund} />
      <Li d="M-90 -172v-26M-97 -190h14M-90 -198l-3 26M-90 -198l3 26" f={EISEN.licht} b={0.900} /><Fl d="M-99.500 -192.500a2.200 2.200 0 1 0 4.400 0a2.200 2.200 0 1 0 -4.400 0zM-85 -194l7 2l-7 2z" f={P.rot.licht} />
      <Fl d="M-60 -154l5 -13h22l-5 13zM-32 -154l5 -13h22l-5 13z" f={P.blau.schatten} /><Li d="M-52.500 -154l5 -13M-45.500 -154l5 -13M-24.500 -154l5 -13M-17.500 -154l5 -13M-57.500 -160.500h22M-29.500 -160.500h22" f={P.blau.licht} b={0.700} /><Li d="M-37 -154v3M-9 -154v3M-58 -154v3M-30 -154v3" f={EISEN.licht} b={1} />
      <Fl d="M0 -168l24 -7l3 3l-26 8z" f={P.ocker.licht} /><Li d="M2 -166v15M24 -173v22" f={EISEN.licht} b={1} /><Li d="M12 -151l4 -9l4 9M16 -160v3" f={EISEN.grund} b={1.200} /><Fl d="M9 -158l13 -7l1.800 3.300l-13 7z" f={N.weiss} /><Fl d="M22 -165.500l3 -1.500l2.200 4l-3 1.600z" f={K.grund} />
      {/* ---- Hauptbau: Raster aus Pfeilern, Bändern und Sonnenblenden, Treppenhaus links mit Lochsteinen ---- */}
      <Fl d={re(-112, -150, 144, 150)} f={S.grund} /><Fl d={re(-112, -150, 26, 150)} f={C.schatten} /><Fl d={re(-90, -150, 4, 150)} f={C.licht} /><Fl d={reihe(17, (j) => reihe(4, (i) => re(-107.500 + i * 4, -143 + j * 7.200, 2.500, 5)).join('')).join('')} f={mische(S.dunkel, N.dunkel, 0.3)} />
      {stock.map((y, k) => (
        <g key={y}>
          {k > 0 && <><Fl d={re(-84, y - 27, 116, 22)} f={S.schatten} /><Fl d={re(-84, y - 27, 116, 3)} f={S.tief} /></>}
          {k > 0 && reihe(4, (i) => <Jalousien key={i} x={-80 + i * 28.500} y={y - 23} b={21} h={13} n={3} s={C} saat={k * 5 + i} />)}
          {k > 0 && <><Fl d={reihe(4, (i) => re(-81.500 + i * 28.500, y - 27.500, 24, 2.200)).join('')} f={O.licht} /><Fl d={reihe(4, (i) => re(-81.500 + i * 28.500, y - 25.400, 24, 1)).join('')} f={O.tief} /></>}
          {k > 0 && <Balken x={-87} y={y - 4} b={120} h={4} t={3} s={C} auf={S.grund} />}
        </g>
      ))}
      <Fl d={reihe(5, (i) => re(-86 + i * 28.500, -148, 5, 148)).join('')} f={C.licht} /><Fl d={reihe(5, (i) => re(-86 + i * 28.500, -148, 1.700, 148)).join('')} f={C.schatten} />
      <Balken x={-115} y={-152} b={150} h={5} t={5} s={C} auf={S.grund} links={-112} rechts={32} /><Fl d={re(-36, -160, 42, 8)} f={S.licht} />
      <Fahnen l={[[-84, -145, 5, 20], [24, -110, 5, 18], [-40, -75, 5, 12], [-108, -148, 6, 10]]} auf={S.grund} o={0.36} />
      <Fl d={re(-78, -52, 100, 11)} f={K.schatten} /><Fl d={re(-78, -52, 100, 1.200)} f={K.licht} /><Fl d="M-70 -46.500a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" f={P.ocker.licht} /><Li d="M-74 -46.500a6 2.500 0 1 0 12 0a6 2.500 0 1 0 -12 0M-71 -51q4 2 6 9" f={N.weiss} b={0.600} /><Text x={-23} y={-43.700} g={8} f={N.weiss} t="SCIENCE HIGH" sperr={0.05} />
      {/* Erdgeschoss: offene Halle mit Vitrinen, Modell des Sonnensystems, Treppe */}
      <g data-dunkel=""><Fl d={re(-81, -38, 113, 38)} f={mische(S.dunkel, N.dunkel, 0.4)} /><Fl d={re(-81, -38, 113, 7)} f={N.dunkel} /></g><Fl d={re(-74, -30, 20, 22) + re(-46, -30, 20, 22)} f={INNEN_W} /><Fl d={re(-72, -20, 16, 1) + re(-44, -20, 16, 1)} f={HOLZ.licht} /><Fl d="M-70 -20v-5h3v5zM-64 -20l2 -6l2 6zM-42 -20v-4h5v4zM-34 -20v-7h2v7z" f={P.petrol.licht} /><Fl d="M-70 -10v-6h4v6zM-62 -10v-4h5v4zM-40 -10l3 -7l3 7z" f={P.rot.licht} />
      <Fl d={re(-12, -34, 20, 34)} f={mische(S.schatten, N.dunkel, 0.2)} /><Fl d={reihe(6, (i) => re(-12 + i * 3.300, -4 - i * 4, 20 - i * 3.300, 4)).join('')} f={BETON.schatten} /><circle cx="-22" cy="-32" r="1.500" fill={LAMPE} /><circle cx="20" cy="-32" r="1.500" fill={LAMPE} />
      <Zeit morgen={<Schueler l={[[-52, 0, 0.84, 'h'], [-30, 0, 0.84, 'h'], [16, 0, 0.84, 'h']]} u={GRUENE} ranzen />} mittag={<Schueler l={[[-52, 0, 0.84, '.'], [-22, 0, 0.84, 'W'], [18, 0, 0.84, 'l']]} u={GRUENE} ranzen />} abend={<Schueler l={[[-20, 0, 0.84, '.'], [16, 0, 0.84, 'W']]} u={GRUENE} saat={1} ranzen />} />
      <Fl d={re(-88, -4, 124, 5)} f={BETON.licht} /><Fl d={re(-88, -4, 124, 1.200)} f={BETON.kante} />
      {/* ---- Laborflügel rechts: Gewächshaus auf dem Dach, große Fenster, Versuchstische ---- */}
      <Fl d="M52 -72v-19l16 -12h42l16 12v19z" f={N.glas} o={0.55} /><Fl d={reihe(6, (i) => `M${57 + i * 12} -72q-5 -10 1 -14q6 4 1 14zM${60 + i * 12} -72q5 -8 4 -13q-6 3 -4 13z`).join('')} f={LAUB.grund} /><Fl d={reihe(5, (i) => `M${63 + i * 12} -78a1.400 1.400 0 1 0 2.800 0a1.400 1.400 0 1 0 -2.800 0z`).join('')} f={P.rot.licht} /><Li d="M52 -72v-19l16 -12h42l16 12v19M52 -91h74M66 -72v-31M81 -72v-31M97 -72v-31M112 -72v-31" f={N.weiss} b={1.200} />
      <Fl d={re(27, -70, 7, 70)} f={S.tief} o={0.4} /><Fl d={re(32, -70, 100, 70)} f={O.grund} /><Fl d={re(32, -70, 6, 70)} f={O.schatten} /><Fl d={re(128, -70, 4, 70)} f={O.kante} /><Balken x={29} y={-73} b={106} h={5} t={5} s={C} auf={O.grund} links={32} rechts={132} />
      <Fl d={re(41, -56, 84, 32)} f={C.licht} /><g data-dunkel=""><Fl d={re(43, -54, 80, 28)} f={mische(P.petrol.licht, N.dunkel, 0.32)} /><Fl d={re(43, -54, 80, 5)} f={mische(P.petrol.schatten, N.dunkel, 0.4)} /><Fl d={re(48, -47, 22, 11)} f={mische(P.gruen.schatten, N.dunkel, 0.45)} /></g><Text x={59} y={-39} g={6.500} f={N.weiss} t="E=mc²" />
      <Fl d={reihe(4, (j) => reihe(6 - j, (i) => re(78 + i * 5 + j * 2.500, -46 + j * 3, 4, 2.400)).join('')).join('')} f={P.ocker.licht} o={0.9} /><NurNacht><Fl d={re(43, -54, 80, 28)} f={INNEN_W} o={0.5} /></NurNacht><circle cx="66" cy="-51" r="1.500" fill={LAMPE} /><circle cx="100" cy="-51" r="1.500" fill={LAMPE} />
      <Zeit mittag={<><Schueler l={[[56, -19, 0.8, 'l'], [76, -19, 0.8, '.'], [112, -19, 0.8, 'L']]} u={GRUENE} halb /><Lehrkraft x={92} y={-18} f={N.weiss} i={3} halb /></>} abend={<Schueler l={[[100, -19, 0.8, 'L']]} u={GRUENE} halb saat={1} />} morgen={<Lehrkraft x={92} y={-18} f={N.weiss} i={3} halb />} />
      <Fl d={re(43, -30, 80, 4)} f={HOLZ.licht} /><Fl d="M62 -30l3 -5v-3h2v3l3 5zM84 -30v-7h1.800v7zM87 -30v-6h1.800v6zM104 -30l2.500 -4v-3h2v3l2.500 4z" f={N.glas} /><Fl d="M63.200 -30l1.800 -3h2l1.800 3zM105 -30l1.500 -2.500h2l1.500 2.500z" f={P.rot.licht} /><Fl d="M84 -30v-4h1.800v4zM87 -30v-3h1.800v3z" f={P.gruen.licht} />
      <Li d="M70 -54v28M97 -54v28" f={C.kante} b={1.400} /><Balken x={39} y={-25} b={88} h={2.600} t={3} s={C} auf={O.grund} /><Fl d={re(48, -17, 12, 10) + re(66, -17, 12, 10)} f={O.tief} /><Fl d={reihe(4, (i) => re(48.500, -16 + i * 2.500, 11, 1.200) + re(66.500, -16 + i * 2.500, 11, 1.200)).join('')} f={O.licht} />
      <Fl d={re(100, -21, 14, 21)} f={K.schatten} /><Fl d={re(101.500, -19.500, 11, 19.500)} f={K.grund} /><Fahnen l={[[40, -66, 5, 20], [118, -22, 5, 12]]} auf={O.grund} o={0.32} />
      <g transform="translate(86 1)"><Busch b={20} h={10} saat={4} bluete={P.ocker.licht} /></g><g transform="translate(122 1)"><Busch b={16} h={9} saat={7} /></g><g transform="translate(-122 1)"><Busch b={22} h={15} saat={2} bluete={P.rot.licht} /></g>
      <Zeit morgen={<Schueler l={reihe(8, (i): [number, number, number, string] => [40 + i * 10, 6 + (i % 2) * 2, 0.84, 'H'])} u={GRUENE} ranzen />} mittag={<Schueler l={[[60, 7, 0.86, 'w'], [72, 7, 0.86, 'W'], [-100, 6, 0.84, 'l']]} u={GRUENE} />} abend={<><Feger x={58} y={7} i={1} u={GRUENE} /><Schueler l={[[-104, 6, 0.84, 'R']]} u={GRUENE} ranzen /></>} nacht={<Wachmann x={44} y={4} />} />
    </g>
  )
}

/* ---------------- City Proper: Seefahrtschule ---------------- */

/** Links das weiße Schulhaus, dessen Kopf eine Schiffsbrücke zum Üben trägt, in der Mitte die Maschinenhalle, rechts Rettungsboot im
 *  Davit und Flaggenmast */
export function Seefahrtschule() {
  const W = stufen(ton(mische(N.weiss, P.blau.licht, 0.08), -0.03, 0.9))
  const B = stufen(P.blau.grund)
  const H = stufen(mische(P.ocker.licht, P.creme.grund, 0.35))
  const O = stufen(mische(P.terra.licht, P.ocker.grund, 0.3))
  const D = stufen(mische(P.petrol.grund, P.blau.grund, 0.3))
  return (
    <g>
      <Boden l={-136} r={140} />
      {/* ---- Übungsbrücke auf dem Dach: schräge Fenster, Nock, Radarmast ---- */}
      <Li d="M-86 -146v-34M-96 -168h20M-91 -146l5 -30l5 30" f={B.licht} b={1.500} /><Fl d="M-98 -181h24v3h-24z" f={N.weiss} /><Fl d="M-87.500 -186h3v5h-3z" f={B.licht} /><circle cx="-96" cy="-164.500" r="2" fill={P.rot.licht} /><circle cx="-76" cy="-164.500" r="2" fill={P.gruen.licht} />
      <Fl d={[[-70, -173], [-61, -165], [-52, -157]].map(([x, y]) => re(x, y, 6, 5)).join('')} f={P.rot.licht} /><Fl d={[[-65.500, -169], [-56.500, -161]].map(([x, y]) => re(x, y, 6, 5)).join('')} f={P.ocker.licht} /><Li d="M-76 -179L-42 -149" f={EISEN.licht} b={0.600} />
      <Fl d="M-126 -146h84l-5 24h-74z" f={W.grund} /><Fl d="M-126 -146h7l3 24h-5z" f={W.schatten} /><Fl d="M-128 -149h88v4h-88z" f={B.grund} /><Fl d="M-128 -149h88v1.200h-88z" f={B.kante} />
      <g data-dunkel=""><Fl d="M-121 -142h74l-3 11h-68z" f={mische(P.petrol.schatten, N.dunkel, 0.4)} /></g><Fl d="M-108 -142h12l-6 11h-12zM-72 -142h9l-6 11h-9z" f={N.glas} o={0.5} /><Li d={reihe(6, (i) => `M${-109 + i * 12} -142l${z(0.6 - i * 0.200)} 11`).join('')} f={W.kante} b={1.600} />
      <NurTag><Mensch x={-90} y={-122} hemd={N.weiss} hose={N.dunkel} haar="kappe" halb saat={2} g={0.8} /><Mensch x={-66} y={-122} hemd={N.weiss} hose={N.dunkel} halb saat={3} g={0.8} /></NurTag><Fl d="M-121 -131h71l-0.500 2h-70z" f={W.kante} />
      <Li d="M-134 -122v-8h10M-46 -130h12v8M-134 -126h8M-46 -126h12" f={W.kante} b={1.200} /><Fl d={re(-136, -122, 104, 4)} f={W.licht} /><Fl d={re(-136, -118.500, 104, 1.500)} f={W.tief} />
      {/* Schulhaus: drei Geschosse, Bullaugen am Treppenhaus, Umlauf mit Reling */}
      <Fl d={re(-130, -117, 92, 117)} f={W.grund} /><Fl d={re(-130, -117, 7, 117)} f={W.schatten} /><Fl d={re(-41, -117, 3, 117)} f={W.kante} /><Fl d={re(-130, -20, 92, 20)} f={B.grund} /><Fl d={re(-130, -20, 7, 20)} f={B.schatten} /><Fl d={re(-130, -21.500, 92, 2)} f={P.rot.licht} />
      <Fl d={[-104, -84, -64, -44].map((y) => `M-120 ${y}a5 5 0 1 0 10 0a5 5 0 1 0 -10 0z`).join('')} f={W.tief} /><Fl d={[-104, -84, -64, -44].map((y) => `M-118.500 ${y - 0.400}a3.600 3.600 0 1 0 7.200 0a3.600 3.600 0 1 0 -7.200 0z`).join('')} f={N.glasS} /><Fl d="M-118.500 -64.400a3.600 3.600 0 1 0 7.200 0a3.600 3.600 0 1 0 -7.200 0z" f={INNEN_W} />
      {[-76, -42].map((y, k) => <g key={y}><Fl d={re(-104, y - 33, 63, 30)} f={W.schatten} /><Fl d={re(-104, y - 33, 63, 5)} f={W.tief} />{[0, 1].map((i) => <Jalousien key={i} x={-99 + i * 30} y={y - 25} b={24} h={14} n={3} s={W} saat={k * 4 + i + 2} />)}<NurTag><Schueler l={k ? [[-71, y + 1, 0.78, '.']] : [[-86, y + 1, 0.78, 'l'], [-49, y + 1, 0.78, 'W']]} u={KADETT} halb /></NurTag><Li d={`M-105 ${y - 11}H-38M-105 ${y - 7}H-38` + reihe(8, (i) => `M${-104 + i * 9.300} ${y - 11}v9`).join('')} f={B.licht} b={1.100} /><Balken x={-107} y={y - 2.500} b={71} h={3.600} t={3.500} s={W} auf={W.schatten} /></g>)}
      <g data-dunkel=""><Fl d={re(-82, -32, 20, 32)} f={INNEN_W} /></g><Li d="M-83 0v-33h22v33" f={W.kante} b={2} /><Fl d={re(-81, -30, 6, 30)} f={B.licht} /><Fl d="M-88 -38h32l3 5h-38z" f={P.rot.grund} /><Fl d="M-88 -38h32l0.600 1h-33.200z" f={P.rot.licht} /><Nachtlampe x={-72} y={-28} h={24} />
      <Fahnen l={[[-128, -112, 5, 26], [-108, -94, 3, 10], [-50, -16, 5, 9]]} auf={W.grund} o={0.4} />
      {/* ---- Maschinenhalle: Tonnendach, offenes Tor mit Schiffsdiesel und Kran, daneben Schweißerplatz ---- */}
      <Fl d={re(-38, -62, 104, 62)} f={H.grund} /><Fl d={re(-38, -62, 8, 62)} f={H.schatten} /><Fl d={re(63, -62, 3, 62)} f={H.kante} /><path d="M-42 -60Q14 -106 70 -60z" fill={D.grund} /><path d="M-42 -60Q14 -106 70 -60h-6Q14 -98 -36 -60z" fill={D.licht} /><path d="M-36 -60Q14 -98 64 -60z" fill={H.schatten} /><Fl d={reihe(9, (i) => { const x = -26 + i * 9; const h = 18 * (1 - ((x - 14 + 2) / 48) ** 2); return re(x, -62 - h, 5, Math.max(0, h - 1)) }).join('')} f={N.glasS} /><Fl d={reihe(3, (i) => { const x = -17 + i * 27; const h = 18 * (1 - ((x - 14 + 2) / 48) ** 2); return re(x, -62 - h, 5, Math.max(0, h - 1)) }).join('')} f={INNEN_W} />
      <Balken x={-42} y={-62} b={112} h={13} t={4} s={B} auf={H.grund} /><Text x={14} y={-52.500} g={7.600} f={N.weiss} t="MARITIME & TECH" sperr={0.03} />
      <Fl d={re(-26, -44, 54, 44)} f={H.kante} /><g data-dunkel=""><Fl d={re(-24, -42, 50, 42)} f={mische(HOLZ.dunkel, N.dunkel, 0.5)} /><Fl d="M-24 0L-14 -10H16L26 0z" f={BETON.tief} /><Fl d={re(-14, -34, 30, 24)} f={mische(D.schatten, N.dunkel, 0.35)} /></g>
      <Li d="M-24 -37h50M4 -37v9" f={O.licht} b={1.600} /><Fl d="M1.500 -28h5v2.500h-5z" f={O.schatten} />
      <Fl d="M-14 -5v-13h26v13zM-11 -18v-5h5v5zM-3 -18v-5h5v5zM5 -18v-5h5v5z" f={P.gruen.schatten} /><Fl d="M-14 -18h26v2h-26zM-11 -23h5v1.300h-5zM-3 -23h5v1.300h-5zM5 -23h5v1.300h-5z" f={P.gruen.licht} /><path d="M10 -11a6 6 0 1 0 12 0a6 6 0 1 0 -12 0" fill={EISEN.licht} /><path d="M13 -11a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" fill={EISEN.dunkel} /><Fl d={re(-16, -5, 38, 3)} f={EISEN.grund} />
      <circle cx="-12" cy="-33" r="1.600" fill={LAMPE} /><circle cx="18" cy="-33" r="1.600" fill={LAMPE} />
      <Zeit mittag={<><Schueler l={[[-19, -1, 0.84, 'l'], [4, 0, 0.84, '.']]} u={{ hemd: B.grund, hose: B.schatten, rock: B.schatten }} /><Lehrkraft x={-6} y={0} f={P.ocker.licht} i={2} pose="winkt" /></>} abend={<Schueler l={[[-18, -1, 0.84, 'l']]} u={{ hemd: B.grund, hose: B.schatten, rock: B.schatten }} />} />
      <Rolltor x={47} b={26} h={36} s={B} auf={0.150} wand={H} /><Fahnen l={[[-34, -46, 4, 18], [58, -46, 4, 12]]} auf={H.grund} o={0.32} />
      {/* ---- Rettungsboot im Davit ---- */}
      <Fl d={re(74, -5, 58, 5)} f={BETON.licht} /><Fl d={re(74, -5, 58, 1.200)} f={BETON.kante} /><Li d="M82 -5v-44q0 -10 9 -11M124 -5v-44q0 -10 -9 -11" f={W.schatten} b={4} /><Li d="M83 -5v-44q0 -9 8 -10M125 -5v-44q0 -10 -9 -11" f={W.kante} b={1.400} /><Li d="M91 -60v18M115 -60v18" f={EISEN.licht} b={0.900} />
      <Fl d="M82 -42q21 4 42 0q-1 13 -9 17h-24q-8 -4 -9 -17z" f={O.grund} /><Fl d="M82 -42q21 4 42 0q-0.500 5 -2 8q-19 3 -38 0q-1.500 -3 -2 -8z" f={O.licht} /><Fl d="M89 -42q2 -9 14 -9.500q12 0.500 14 9.500q-14 2.500 -28 0z" f={O.schatten} /><Fl d="M94 -46h5v3h-5zM101 -46.500h5v3h-5zM108 -46h5v3h-5z" f={N.glasS} /><Li d="M84 -33q19 4 38 0" f={N.weiss} b={1.300} /><Fl d="M99 -25h8v3h-8z" f={O.tief} />
      <circle cx="78" cy="-15" r="5" fill={P.rot.licht} /><circle cx="78" cy="-15" r="2.400" fill={BETON.schatten} /><Li d="M73.500 -17l3 1M79.500 -11l1.500 -3" f={N.weiss} b={1.600} />
      <g transform="translate(134 0)"><Fl d={re(-1, -104, 2, 104)} f={W.licht} /><Fl d={re(-1, -104, 0.800, 104)} f={W.schatten} /><Li d="M-14 -82h28" f={W.kante} b={1.300} /><Fahne x={1} y={-102} /><Li d="M-12 -82v8" f={EISEN.licht} b={0.600} /><Fl d="M-12 -80l7 2.500l-7 2.500z" f={P.ocker.licht} /></g><Lichtmast x={70} h={78} />
      {/* Kadetten in Weiß */}
      <Zeit
        morgen={<><Schueler l={reihe(12, (i): [number, number, number, string] => [-118 + (i % 6) * 10, 6 + (i > 5 ? 5 : 0), 0.9, '.'])} u={KADETT} /><Schueler l={reihe(4, (i): [number, number, number, string] => [84 + i * 10, 6, 0.9, 'h'])} u={KADETT} /><Mensch x={-52} y={8} hemd={N.weiss} hose={N.dunkel} haar="kappe" saat={5} spiegel pose="winkt" /></>}
        mittag={<><Schueler l={[[88, 3, 0.9, 'w'], [102, 4, 0.9, '.'], [118, 3, 0.9, 'W'], [-100, 6, 0.9, '.'], [-52, 6, 0.9, 'l']]} u={KADETT} /></>}
        abend={<><Schueler l={[[92, 4, 0.9, '.'], [-60, 6, 0.9, '.'], [-50, 6, 0.9, 'W']]} u={KADETT} saat={1} /><Feger x={-108} y={6} i={1} u={KADETT} /></>}
        nacht={<Wachmann x={-52} y={4} />}
      />
    </g>
  )
}
