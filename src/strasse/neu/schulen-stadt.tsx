// Stadtschulen nach echten Vorbildern (referenzen/QUELLEN.md, STIL.md §32). Fußlinie y = 0, Mitte x = 0, Licht von rechts oben.
import { mische, N, P, ton } from '../farben'
import { Balken, Baluster, BETON, bogenfeld, EISEN, Fahnen, Fl, fleck, HOLZ, INNEN, INNEN_W, Li, re, reihe, stufen, Text, z, zufall } from '../bauten/teile'
import { Boden } from './bauteile-wz'
import { Busch, graeser, Krone, LAUB, LAUB_KUEHL } from './natur'
import { Feger, Jalousien, Klasse, Lehrkraft, Nachtlampe, Schueler, STADT, Wachmann, Zeit } from './schulteile'
import { NurTag } from './spaet'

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
      <Fl d={bogen(125, S, 17, 45)} f={O.licht} /><g data-dunkel=""><Fl d={bogen(125, S, 13, 42)} f={INNEN} /></g><Fl d={re(118.500, S - 30, 5, 30)} f={HOLZ.grund} /><Fl d={re(118.500, S - 30, 1.200, 30) + re(118.500, S - 16, 5, 1)} f={HOLZ.schatten} /><Nachtlampe x={125} y={S - 47.500} h={26} />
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
