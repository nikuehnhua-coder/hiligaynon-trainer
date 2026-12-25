// Schulen auf Guimaras und am Wasser von Negros (Jordan, Nueva Valencia, Escalante, Bago) nach echten Vorbildern
// (referenzen/QUELLEN.md, STIL.md §32). Fußlinie y = 0, Mitte x = 0.
import { mische, N, P, ton } from '../farben'
import { BAMBUS, BETON, blattAuf, Capiz, EISEN, Fahnen, Fl, HOLZ, INNEN, INNEN_W, LAMPE, Li, re, reihe, Steine, stufen, Text, Topf, z } from '../bauten/teile'
import { Boden, Glocke } from './bauteile-wz'
import { Watt } from './flusslauf'
import { Baum, Busch, LAUB, LAUB_KUEHL, Krone, Mensch, Palme } from './natur'
import { Flagge, Flechtwand, Nipadach, ROSTB } from './provinz'
import { DORF, Feger, Klasse, Lehrkraft, Nachtlampe, Reifen, Rippendach, rund, Schueler, SPORT, STADT, Wachmann, Zeit } from './schulteile'
import { Mangrove } from './ufer'
import { Q } from './wahrzeichen'

const C = stufen(ton(P.creme.licht, 0, 0.7))

/* ---------------- Jordan: Academy 1896 ---------------- */

/** Altes Steinhaus als Schule: unten Kalkstein mit tiefer Einfahrt in den Hof, darüber das auskragende Holzgeschoss mit Capiz-Läden,
 *  rechts zurückgesetzt der Terrassenflügel mit Außentreppe */
export function Akademie() {
  const H = stufen(ton(P.holz.licht, -0.02, 0.9))
  const D = stufen(mische(P.terra.schatten, P.rot.schatten, 0.25))
  const feld = (x: number, i: number) => {
    const offen = i === 1 || i === 4
    return (
      <g key={x}>
        <Fl d={re(x, -92, 24, 24)} f={H.tief} />
        {offen ? <><Klasse x={x + 5} y={-69} b={14} h={22} saat={i} wand={P.ocker.licht} u={STADT} kinder={2} /><Capiz x={x + 0.500} y={-91} b={5} h={22} nx={2} ny={6} s={C} saat={i} /><Capiz x={x + 18.500} y={-91} b={5} h={22} nx={2} ny={6} s={C} saat={i + 3} /></> : <Capiz x={x + 1} y={-91} b={22} h={22} nx={6} ny={6} s={C} saat={i} luecken={0.05} />}
        <Fl d={re(x, -67, 24, 15)} f={H.dunkel} /><Fl d={reihe(6, (j) => re(x + 1 + j * 4, -66, 2.200, 13)).join('')} f={H.licht} /><Fl d={re(x - 1, -68.500, 26, 2)} f={H.kante} />
      </g>
    )
  }
  return (
    <g>
      <Boden l={-112} r={134} />
      <g transform="translate(104 0)"><Krone saat={6} s={LAUB} ballen={[[-10, -92, 26, 16], [20, -100, 26, 16]]} /></g>
      {/* ---- Terrassenflügel rechts, zurückgesetzt ---- */}
      <Fl d={re(72, -48, 62, 48)} f={Q.schatten} /><Steine felder={[[74, -46, 58, 46]]} saat={9} s={Q} bs={9} hs={5} dichte={0.4} fuge={0.5} />
      <Fl d={rund(112, 0, 22, 32)} f={Q.kante} /><g data-dunkel=""><Fl d={rund(112, 0, 17, 29)} f={INNEN_W} /></g><Li d="M106 -25v25M112 -29v29M118 -25v25M104 -14h16" f={EISEN.grund} b={1} />
      <Fl d={re(70, -52, 66, 4)} f={Q.licht} /><Fl d={re(70, -48, 66, 1.500)} f={Q.tief} /><Fl d={reihe(11, (i) => `M${76 + i * 5.500} -52q-2 -4 0 -7h2.600q2 3 0 7z`).join('')} f={Q.licht} /><Fl d={re(74, -61.500, 62, 2.600)} f={Q.kante} />{[92, 126].map((x, i) => <Topf key={x} x={x} y={-61} g={0.75} bluete={i ? P.rot.licht : P.ocker.licht} saat={i + 2} />)}
      <Zeit mittag={<Schueler l={[[104, -52, 0.76, 'l'], [114, -52, 0.76, 'W']]} u={STADT} halb />} morgen={<Lehrkraft x={108} y={-52} f={P.petrol.licht} i={1} halb />} />
      <Fl d={re(64, -50, 10, 50)} f={Q.tief} o={0.6} />
      {/* ---- Erdgeschoss aus Kalkstein ---- */}
      <Fl d={re(-104, -50, 172, 50)} f={Q.grund} /><Steine felder={[[-102, -46, 78, 44], [28, -46, 38, 44]]} saat={5} s={Q} bs={10} hs={5.500} dichte={0.55} fuge={0.6} /><Fl d={re(-104, -50, 7, 50)} f={Q.schatten} /><Fl d={re(65, -50, 3, 50)} f={Q.kante} /><Fl d={re(-104, -5, 172, 5)} f={Q.tief} o={0.6} />
      {[-82, -50, 42].map((x, i) => <g key={x}><Fl d={re(x - 10, -39, 20, 27)} f={Q.licht} /><g data-dunkel=""><Fl d={re(x - 7.500, -36.500, 15, 22)} f={i === 1 ? INNEN_W : INNEN} /></g><Fl d={re(x - 7.500, -36.500, 15, 3)} f={N.dunkel} o={0.5} /><Li d={`M${x - 3.700} -37v23M${x} -37v23M${x + 3.700} -37v23M${x - 8} -29h16M${x - 8} -21h16`} f={EISEN.licht} b={0.900} /><Fl d={re(x - 11, -13, 22, 2.400)} f={Q.kante} /></g>)}
      {/* Einfahrt: tiefer Bogen, Blick durch bis in den hellen Hof */}
      <Fl d={rund(1, 0, 46, 47)} f={Q.licht} /><Fl d={rund(1, 0, 38, 42)} f={Q.tief} /><g data-dunkel=""><Fl d={rund(1, 0, 34, 40)} f={mische(HOLZ.dunkel, N.dunkel, 0.45)} /></g><Fl d={rund(3, -5, 18, 27)} f={mische(P.gruen.licht, N.glas, 0.3)} /><Fl d="M-6 -5v-8q5 -6 9 -1q5 -4 9 1v8z" f={LAUB.grund} /><Fl d="M-16 0L-6 -5H12L18 0z" f={Q.licht} /><Li d="M-10 0l5 -5M2 0v-5M12 0l-4 -5" f={Q.tief} b={0.700} />
      <Fl d="M-16 0v-28l7 4v21z" f={HOLZ.grund} /><Fl d="M18 0v-28l-6 4v21z" f={HOLZ.licht} /><Li d="M-16 -18l7 2M-16 -9l7 1.500M18 -18l-6 2M18 -9l-6 1.500" f={HOLZ.dunkel} b={0.900} /><Li d="M1 -40v5" f={EISEN.licht} b={0.800} /><Nachtlampe x={1} y={-34} h={32} /><path d="M-2.500 -47h7l-1.500 8h-4z" fill={Q.kante} />
      <Fahnen l={[[-100, -44, 6, 26], [-28, -44, 5, 20], [60, -44, 5, 24]]} auf={Q.grund} o={0.4} />
      {/* ---- Schatten unter dem auskragenden Holzgeschoss ---- */}
      <Fl d={re(-104, -50, 172, 9)} f={Q.dunkel} o={0.55} /><Fl d={reihe(15, (i) => re(-108 + i * 12.600, -52, 3.500, 5)).join('')} f={H.dunkel} />
      <Fl d={re(-112, -96, 188, 44)} f={H.grund} /><Fl d={re(-112, -96, 6, 44)} f={H.schatten} /><Fl d={re(73, -96, 3, 44)} f={H.kante} />{reihe(7, (i) => feld(-107 + i * 26, i))}
      <Fl d={reihe(8, (i) => re(-111.500 + i * 26, -96, 3.500, 44)).join('')} f={H.licht} /><Fl d={reihe(8, (i) => re(-111.500 + i * 26, -96, 1.200, 44)).join('')} f={H.schatten} /><Fl d={re(-114, -54, 192, 3.500)} f={H.licht} /><Fl d={re(-114, -50.500, 192, 1.400)} f={H.dunkel} /><Fl d={re(-112, -96, 188, 5)} f={H.dunkel} o={0.65} />
      <Fl d={re(-62, -62, 74, 11)} f={P.rot.schatten} /><Fl d={re(-62, -62, 74, 1.200)} f={P.rot.licht} /><Text x={-25} y={-53.800} g={7.400} f={N.weiss} t="ACADEMY 1896" sperr={0.02} />
      <Rippendach x={-126} y={-95} b={216} h={40} e={46} s={D} saat={4} rost={ROSTB.licht} />
      <Fl d="M-22 -112L2 -138L26 -112z" f={H.grund} /><Fl d="M-22 -112L2 -138v7L-14 -112z" f={H.schatten} /><Fl d="M-28 -110L2 -143L32 -110h-7L2 -135L-21 -110z" f={D.schatten} /><Fl d="M2 -143L32 -110h-3L2 -140z" f={D.kante} /><Fl d={rund(2, -112, 12, 15)} f={C.licht} /><Fl d={rund(2, -112, 9, 13)} f={INNEN} /><Glocke x={2} y={-122} g={0.42} />
      {/* Außentreppe vor dem Terrassenflügel */}
      <Fl d={reihe(8, (i) => re(74, -48 + i * 6, 10 + i * 2.100, 48 - i * 6)).join('')} f={Q.licht} /><Fl d={re(74, -48, 4, 48)} f={Q.schatten} /><Fl d={reihe(8, (i) => re(i ? 82 + i * 2.100 : 74, -46.500 + i * 6, 2, 4.500)).join('')} f={Q.tief} /><Fl d={reihe(8, (i) => re(i ? 80.500 + i * 2.100 : 74, -48 + i * 6, i ? 4 : 10, 1.600)).join('')} f={Q.kante} /><Li d="M84 -61L99 -17V-5M91.500 -39v12" f={H.licht} b={1.700} />
      {[-94, 60].map((x, i) => <g key={x} transform={`translate(${x} 3)`}><Busch b={24} h={13} saat={i + 4} bluete={i ? P.ocker.licht : P.rot.licht} /></g>)}
      <Zeit
        morgen={<Schueler l={[...reihe(6, (i): [number, number, number, string] => [-78 + i * 9, 6, 0.84, 'H']), [6, 1, 0.8, '.'], [89, -24, 0.78, '.']]} u={STADT} ranzen />}
        mittag={<Schueler l={[[-66, 6, 0.84, 'l'], [-56, 6, 0.84, '.'], [8, 1, 0.8, 'W'], [89, -24, 0.78, '.'], [36, 6, 0.84, 'r']]} u={STADT} />}
        abend={<><Feger x={-60} y={6} i={1} u={STADT} /><Schueler l={[[4, 2, 0.8, '.'], [38, 6, 0.84, '.'], [47, 6, 0.84, 'W']]} u={STADT} ranzen /></>}
        nacht={<Wachmann x={34} y={3} spiegel />}
      />
    </g>
  )
}

/* ---------------- Nueva Valencia: Inselkindergarten ---------------- */

/** Zwischen Mangobaum und Palmen: offenes Haus aus Korallenstein und Bambus mit steilem Nipadach, rechts das Rutschenhaus auf Stelzen,
 *  links ein altes Auslegerboot als Kletterschiff */
export function InselKindergarten() {
  const S = stufen(mische(P.creme.grund, P.blau.licht, 0.2)) // Korallenstein
  const T = stufen(mische(P.petrol.licht, P.creme.licht, 0.15))
  const klein = { hemd: P.ocker.licht, hose: P.petrol.schatten, rock: P.rot.grund }
  const F = -6
  return (
    <g>
      <Boden l={-140} r={136} o={0.18} />
      <g transform="translate(-120 0)"><Palme h={122} neig={-12} saat={3} /></g><g transform="translate(134 0)"><Palme h={112} neig={10} saat={6} /></g>
      <g transform="translate(52 0)"><Baum h={116} b={104} saat={7} s={LAUB_KUEHL} frucht={P.ocker.licht} /></g>
      {/* ---- Haus: Rückwand mit Malereien, Boden, Kinder ---- */}
      <Fl d={re(-78, -52, 104, 46)} f={mische(BAMBUS.schatten, N.dunkel, 0.28)} /><Fl d={reihe(17, (i) => re(-77 + i * 6.100, -52, 4, 46)).join('')} f={mische(BAMBUS.schatten, N.dunkel, 0.14)} />
      <Fl d={re(-68, -43, 30, 20)} f={P.blau.licht} /><Fl d="M-68 -29q8 -4 15 0t15 -1v7h-30z" f={P.petrol.grund} /><circle cx="-45" cy="-37" r="3.500" fill={P.ocker.licht} /><Fl d="M-63 -30h12l-2 3h-8zM-57.500 -31v-9l6 8z" f={N.weiss} />
      <Fl d={re(8, -42, 14, 17)} f={HOLZ.licht} /><Fl d={re(9.500, -40.500, 11, 6) + re(9.500, -33, 11, 6)} f={HOLZ.tief} /><Fl d={re(10, -38, 3, 3.500) + re(16, -30.500, 3, 3.500)} f={P.rot.licht} /><Fl d={re(15, -38.500, 3, 4) + re(10.500, -31, 3, 4)} f={P.petrol.licht} />
      <Zeit
        morgen={<><Lehrkraft x={-28} y={F} f={P.rot.licht} i={3} pose="winkt" /><Schueler l={reihe(5, (i): [number, number, number, string] => [-18 + i * 8.500, F, 0.6, 'W'])} u={klein} /></>}
        mittag={<><Lehrkraft x={-30} y={F} f={P.rot.licht} i={3} pose="sitzt" /><Schueler l={[[-62, F, 0.6, 'S'], [-52, F, 0.6, 's'], [-14, F, 0.6, 'S'], [-4, F, 0.6, 'S'], [6, F, 0.6, 'W']]} u={klein} /></>}
        abend={<Schueler l={[[-50, F, 0.6, '.']]} u={klein} />}
      />
      <Fl d={re(-86, F, 120, 6)} f={S.licht} /><Fl d={re(-86, F, 120, 1.300)} f={S.kante} /><Fl d={re(-86, -1.200, 120, 1.200)} f={S.tief} />
      {/* Brüstung aus Korallenstein, offen in der Mitte beim Weg */}
      {[[-84, 42], [-10, 42]].map(([x, b], i) => <g key={x}><Fl d={re(x, F - 15, b, 15)} f={S.grund} /><Steine felder={[[x + 1, F - 14, b - 2, 13]]} saat={i + 3} s={S} bs={7} hs={4.200} dichte={0.8} fuge={0.7} /><Fl d={re(x, F - 15, 3, 15)} f={S.schatten} /><Fl d={re(x - 1, F - 17, b + 2, 2.600)} f={BAMBUS.licht} /><Fl d={re(x - 1, F - 14.500, b + 2, 0.900)} f={BAMBUS.tief} /></g>)}
      <Fl d={[[-74, 0], [-60, 1], [2, 1], [18, 0]].map(([x, i]) => `M${x} ${F - 4}q-5 -1 -4 -5q3 -3 4 1q1 -4 4 -1q1 4 -4 5z` + (i ? '' : '')).join('')} f={P.rot.licht} o={0.85} />
      <Fl d={re(-86, -54, 120, 9)} f={mische(HOLZ.dunkel, N.dunkel, 0.3)} o={0.8} />
      {[-85, -45, -11, 29].map((x) => <g key={x}><Fl d={re(x, -54, 4.400, 48)} f={BAMBUS.grund} /><Fl d={re(x, -54, 1.500, 48)} f={BAMBUS.schatten} /><Fl d={re(x + 3.200, -54, 1.200, 48)} f={BAMBUS.kante} /><Fl d={re(x - 0.500, -40, 5.400, 1) + re(x - 0.500, -30, 5.400, 1)} f={BAMBUS.tief} /><Li d={`M${x + 2} -42l-9 -10M${x + 2} -42l9 -10`} f={BAMBUS.schatten} b={1.900} /></g>)}
      {/* Muschelketten und Fische aus Holz */}
      <Li d="M-38 -48v14M-30 -48v18M-22 -48v12" f={N.weiss} b={0.500} /><Fl d={reihe(3, (i) => [0, 1, 2].map((k) => `M${-39.500 + i * 8} ${-43 + k * 4 + (i === 1 ? 2 : 0)}a1.500 1.500 0 1 0 3 0a1.500 1.500 0 1 0 -3 0z`).join('')).join('')} f={P.creme.licht} />
      <g transform="translate(-26 -52)"><Nipadach b={146} h={56} first={26} saat={5} frisch wb={112} /></g>
      <Li d="M-42 -104L-34 -120M-34 -104L-42 -120M-18 -104L-10 -120M-10 -104L-18 -120" f={BAMBUS.licht} b={2.200} /><Nachtlampe x={-28} y={-46} h={36} />
      <Fl d={re(-78, -67, 104, 12)} f={HOLZ.schatten} /><Fl d={re(-77, -68, 102, 11.500)} f={P.blau.grund} /><Fl d={re(-77, -68, 102, 1.200)} f={P.blau.licht} /><Text x={-26} y={-59.800} g={7} f={N.weiss} t="ISLAND KINDERGARTEN" />
      {/* ---- Rutschenhaus auf Stelzen ---- */}
      <Fl d={re(72, -30, 40, 30)} f={mische(HOLZ.dunkel, N.dunkel, 0.4)} o={0.55} /><Fl d={[70, 90, 110].map((x) => re(x, -32, 3.400, 32)).join('')} f={BAMBUS.schatten} /><Li d="M72 -2l19 -26M111 -2l-19 -26" f={BAMBUS.grund} b={1.500} />
      <Flechtwand x={72} y={-56} b={40} h={25} s={T} saat={4} /><g data-dunkel=""><Fl d={re(78, -52, 13, 13)} f={INNEN_W} /><Fl d={re(97, -54, 11, 23)} f={INNEN} /></g><Li d="M78 -52h13v13h-13zM97 -31v-23h11v23" f={BAMBUS.kante} b={1.400} /><Fl d={re(67, -32, 52, 3.400)} f={BAMBUS.licht} /><Fl d={re(67, -28.600, 52, 1.200)} f={BAMBUS.tief} />
      <Zeit mittag={<><Schueler l={[[103, -32, 0.6, '.']]} u={klein} /><Schueler l={[[84.500, -33, 0.62, 'w']]} u={klein} halb /><Fl d={re(77, -40, 15, 2)} f={BAMBUS.kante} /></>} abend={<Schueler l={[[103, -32, 0.6, 'w']]} u={klein} saat={2} />} />
      <g transform="translate(92 -55)"><Nipadach b={64} h={36} first={8} saat={8} frisch wb={44} /></g>
      <path d="M112 -31q8 2 13 16t15 14h5v-4h-4q-9 -1 -13 -14t-14 -16z" fill={P.rot.licht} /><path d="M112 -31q8 2 13 16t15 14h5v-1.500h-5q-10 -1 -14.500 -14.500t-12 -15.500z" fill={stufen(P.rot.licht).kante} /><Li d="M62 0L69 -32M70 0L76 -32" f={BAMBUS.licht} b={1.600} /><Li d={reihe(5, (i) => `M${63.500 + i * 1.200} ${-5 - i * 5.500}h7.500`).join('')} f={BAMBUS.licht} b={1.300} />
      {/* Schaukel am Mangoast */}
      <Li d="M44 -62L42 -13M53 -62L52 -13" f={BAMBUS.kante} b={0.900} /><Fl d={re(39, -13, 16, 2)} f={HOLZ.licht} /><Zeit mittag={<Schueler l={[[47, -5, 0.64, 's']]} u={klein} saat={1} />} abend={<Schueler l={[[47, -5, 0.64, 's']]} u={klein} saat={2} />} />
      {/* ---- Kletterschiff: Auslegerboot im Sand ---- */}
      <g transform="translate(-112 5)"><Li d="M-32 -2h58M-16 -14l-6 12M12 -14l4 12" f={BAMBUS.licht} b={1.700} /><Fl d="M-34 -19q30 8 62 -2q-4 17 -14 18h-34q-9 0 -14 -16z" f={T.grund} /><Fl d="M-34 -19q30 8 62 -2l-1 4q-30 9 -59.500 2z" f={N.weiss} /><Fl d="M-30 -10q26 7 54 -1l-1.500 3q-25 7 -51 1z" f={P.rot.licht} /><circle cx="17" cy="-12.500" r="1.800" fill={N.dunkel} /><Li d="M-4 -14v-52" f={BAMBUS.grund} b={2.200} /><Fl d="M-2.500 -64q22 14 23 40h-23z" f={P.ocker.licht} /><Fl d="M-2.500 -47q14 2 19.500 8q2.500 5 3 9h-22.500z" f={P.rot.licht} /><Li d="M-4 -60L-30 -18" f={N.weiss} b={0.600} />
        <Zeit morgen={<Schueler l={[[8, -9, 0.6, '.']]} u={klein} halb />} mittag={<Schueler l={[[-18, -9, 0.62, 'w'], [8, -9, 0.6, 'W']]} u={klein} halb />} abend={<Schueler l={[[-16, -9, 0.6, 'w']]} u={klein} halb />} /></g>
      <Reifen x={-72} y={4} n={2} saat={5} /><g transform="translate(66 4)"><Busch b={20} h={11} saat={5} bluete={P.rot.licht} /></g>
      <Zeit
        morgen={<><Mensch x={-44} y={7} hemd={P.gruen.licht} hose={P.blau.schatten} haar="lang" saat={5} /><Schueler l={[[-36, 7, 0.62, '.']]} u={klein} ranzen /></>}
        mittag={<Schueler l={[[2, 7, 0.62, 'r'], [16, 8, 0.6, 'k'], [24, 8, 0.6, 'K']]} u={klein} />}
        abend={<><Mensch x={-2} y={7} hemd={P.blau.licht} hose={N.dunkel} pose="geht" saat={3} /><Schueler l={[[7, 7, 0.6, '.']]} u={klein} ranzen /><Feger x={-60} y={6} i={1} u={{ ...klein, hemd: N.weiss }} /></>}
      />
    </g>
  )
}

/* ---------------- Escalante: Mangrovenschule ---------------- */

/** Klassenhaus auf Stelzen über dem Watt mit offener Vorderseite und Steg rundherum, dahinter eine zweite Hütte und der Ausguck;
 *  Mangroven in drei Tiefen */
export function MangrovenKlasse() {
  const S = stufen(mische(P.petrol.licht, P.creme.licht, 0.4))
  const B = stufen(P.blau.grund)
  const F = -30
  return (
    <g>
      <Watt l={-134} r={146} saat={8} />
      {/* ---- hinten: kleinere, kühlere Mangroven und die Bücherhütte ---- */}
      <Fl d="M-140 -22q2 -14 16 -13q6 -11 20 -7q12 -8 22 2q8 6 4 18zM26 -24q4 -14 16 -13q14 -4 20 13zM104 -24q4 -16 18 -15q18 -4 24 15z" f={LAUB_KUEHL.grund} /><Fl d="M-128 -33q8 -6 18 -4q-8 4 -18 4zM-98 -41q10 -4 18 2q-10 2 -18 -2zM114 -36q8 -6 18 -2q-8 4 -18 2z" f={LAUB_KUEHL.licht} />
      <Fl d={re(-128, -30, 3, 30) + re(-104, -30, 3, 30)} f={HOLZ.schatten} /><Flechtwand x={-130} y={-56} b={34} h={26} s={BAMBUS} saat={3} /><Fl d={re(-122, -51, 12, 11)} f={INNEN_W} /><Li d="M-122 -51h12v11h-12z" f={HOLZ.licht} b={1.300} /><g transform="translate(-113 -55)"><Nipadach b={52} h={27} first={8} saat={4} wb={36} /></g><Fl d={re(-134, -31, 50, 2.800)} f={HOLZ.licht} /><Fl d={re(-134, -28.200, 50, 1.200)} f={HOLZ.dunkel} />
      <g transform="translate(-112 3)"><Mangrove saat={3} g={1} /></g>
      {/* ---- Pfähle und Schatten unter dem Klassenhaus ---- */}
      <Fl d="M-84 -27H30V4H-78z" f={mische(P.petrol.schatten, N.dunkel, 0.45)} o={0.5} /><Fl d={reihe(5, (i) => re(-76 + i * 22, F, 3, 28)).join('')} f={HOLZ.dunkel} />
      <Fl d={reihe(6, (i) => re(-84 + i * 21.500, F, 4.200, 34)).join('')} f={HOLZ.schatten} /><Fl d={reihe(6, (i) => re(-81.500 + i * 21.500, F, 1.500, 34)).join('')} f={HOLZ.licht} /><Fl d={reihe(6, (i) => re(-84.500 + i * 21.500, -2, 5.200, 5)).join('')} f={LAUB_KUEHL.schatten} /><Li d="M-80 0l19 -24M-20 0l-19 -24" f={HOLZ.grund} b={1.500} />
      {/* ---- Klasse: links geschlossen, in der Mitte ganz offen ---- */}
      <Fl d={re(-80, -70, 100, 40)} f={S.grund} /><Fl d={reihe(17, (i) => re(-80 + i * 6, -70, 0.900, 40)).join('')} f={S.schatten} /><Fl d={re(-80, -70, 5, 40)} f={S.schatten} />
      <Fl d={re(-72, -64, 52, 27)} f={C.licht} /><Klasse x={-70} y={-39} b={48} h={23.500} saat={3} wand={P.ocker.licht} u={DORF} tafel="H₂O" kinder={6} /><Li d="M-32 -63v24" f={C.licht} b={1.600} /><Fl d={re(-74, -38.500, 56, 2.200)} f={C.kante} />
      <Fl d={re(1, -62, 15, 32)} f={C.licht} /><Fl d={re(2.500, -60.500, 12, 30.500)} f={INNEN_W} /><Fl d={re(2.500, -60.500, 4.500, 30.500)} f={B.grund} /><Fl d={re(-14, -57, 11, 13)} f={HOLZ.schatten} /><Fl d={re(-13, -56, 9, 11)} f={N.weiss} /><Fl d="M-11 -47q2 -6 4 -6t2 6z" f={P.gruen.grund} />
      <Fl d={re(-80, -70, 100, 10)} f={mische(S.dunkel, N.dunkel, 0.4)} o={0.7} /><Nachtlampe x={-8} y={-60} h={28} />
      <Fl d={re(-92, F - 1, 124, 3.600)} f={HOLZ.licht} /><Fl d={re(-92, F - 1, 124, 1.200)} f={HOLZ.kante} /><Fl d={re(-92, F + 2.600, 124, 1.600)} f={HOLZ.dunkel} />
      <Zeit
        morgen={<Schueler l={[[-52, F, 0.76, 'h'], [-42, F, 0.76, 'h'], [-32, F, 0.76, 'h'], [22, F, 0.76, 'H']]} u={DORF} ranzen />}
        mittag={<Schueler l={[[-10, F, 0.76, 'l'], [24, F, 0.76, 'W']]} u={DORF} />}
        abend={<><Feger x={-30} y={F} i={2} /><Schueler l={[[24, F, 0.76, '.']]} u={DORF} ranzen /></>}
      />
      <Li d={`M-91 ${F - 11}H-9M-91 ${F - 5.500}H-9` + reihe(8, (i) => `M${-90 + i * 11.500} ${F}v-12`).join('') + `M19 ${F - 11}h12v11`} f={HOLZ.kante} b={1.500} /><circle cx="-62" cy={F - 6} r="4" fill="none" stroke={P.rot.licht} strokeWidth="2.200" />
      <Fl d={[-88, -14, 26].map((x) => re(x, -72, 3, 42)).join('')} f={HOLZ.licht} /><Fl d={[-88, -14, 26].map((x) => re(x, -72, 1, 42)).join('')} f={HOLZ.schatten} />
      <g transform="translate(-30 -69)"><Nipadach b={138} h={40} first={42} saat={7} wb={112} /></g>
      <Li d="M-58 -82v-5M-4 -82v-5" f={HOLZ.schatten} b={1.200} /><Fl d={re(-74, -83, 86, 11.500)} f={B.schatten} /><Fl d={re(-74, -83, 86, 1.200)} f={B.licht} /><Text x={-31} y={-74.700} g={7} f={N.weiss} t="MANGROVE SCHOOL" />
      {/* ---- Hängebrücke und Ausguck ---- */}
      <path d="M31 -30q18 12 34 -14" fill="none" stroke={HOLZ.schatten} strokeWidth="3.600" /><path d="M31 -31q18 12 34 -14" fill="none" stroke={HOLZ.licht} strokeWidth="1.800" strokeDasharray="2.400 0.900" /><path d="M31 -41q18 12 34 -15" fill="none" stroke={BAMBUS.licht} strokeWidth="0.900" /><Li d="M38 -37.500v10M45 -35.500v10M52 -37.500v9M59 -44v9" f={BAMBUS.licht} b={0.600} />
      <Li d="M72 -2L76 -92M98 -2L94 -92" f={HOLZ.dunkel} b={2.600} /><Li d="M64 0L70 -92M106 2L100 -92" f={HOLZ.grund} b={3.600} /><Li d="M66 -8L103 -42M104 -8L68 -42M68 -48L101 -80M102 -48L69 -80" f={HOLZ.schatten} b={1.400} />
      <Fl d={re(59, -47, 52, 3.400) + re(59, -90, 52, 3.400)} f={HOLZ.licht} /><Fl d={re(59, -43.600, 52, 1.300) + re(59, -86.600, 52, 1.300)} f={HOLZ.dunkel} />
      <Fl d={re(66, -116, 38, 26)} f={mische(HOLZ.dunkel, N.dunkel, 0.3)} o={0.45} />
      <Zeit morgen={<Schueler l={[[84, -90, 0.76, '.']]} u={DORF} />} mittag={<Schueler l={[[76, -90, 0.76, 'w'], [94, -90, 0.76, '.']]} u={DORF} />} abend={<Schueler l={[[92, -90, 0.76, 'W']]} u={DORF} />} nacht={<><circle cx="85" cy="-108" r="1.800" fill={LAMPE} /><Wachmann x={85} y={-90} sitzt={false} /></>} />
      <Fl d={re(61, -102, 48, 2.200) + reihe(8, (i) => re(62 + i * 6.300, -101, 1.400, 12)).join('')} f={HOLZ.kante} /><Li d="M65 -90v-30M105 -90v-30" f={HOLZ.schatten} b={2.300} /><g transform="translate(85 -117)"><Nipadach b={64} h={25} first={6} saat={3} wb={40} frisch /></g>
      <Li d="M80 2V-46M89 2V-46" f={HOLZ.licht} b={1.600} /><Li d={reihe(8, (i) => `M80 ${-3 - i * 5.700}h9`).join('')} f={HOLZ.licht} b={1.300} />
      {/* ---- Bohlentreppe und Steg bis zum Sandweg ---- */}
      <Li d="M-7 -28L-10 30M15 -28L18 30" f={HOLZ.dunkel} b={2.200} /><Fl d={reihe(7, (i) => re(-7.500 - i * 0.250, -27 + i * 4.300, 23 + i * 0.500, 2.600)).join('')} f={HOLZ.kante} /><Fl d={reihe(7, (i) => re(-7.500 - i * 0.250, -24.400 + i * 4.300, 23 + i * 0.500, 1.300)).join('')} f={HOLZ.tief} /><Fl d={reihe(11, (i) => re(-9 - i * 0.350, 3.500 + i * 3.500, 26 + i * 0.700, 2.900)).join('')} f={HOLZ.licht} /><Fl d={reihe(11, (i) => re(-9 - i * 0.350, 6.200 + i * 3.500, 26 + i * 0.700, 0.700)).join('')} f={HOLZ.schatten} /><Li d="M-8 -30v-13L-12 -5v14M16 -30v-13L20 -5v14" f={HOLZ.licht} b={1.700} />
      {/* ---- Vordergrund: Einbaum, Setzlinge, große Mangrove ---- */}
      <g transform="translate(66 20)"><Fl d="M-26 -5q26 6 52 0q-4 8 -10 8h-32q-6 0 -10 -8z" f={P.rot.grund} /><Fl d="M-26 -5q26 6 52 0l-1.500 2.600q-25 5 -49 0z" f={P.rot.licht} /><Li d="M-10 -2L-2 -14" f={BAMBUS.licht} b={1.200} /></g>
      <Fl d={reihe(5, (i) => `M${-74 + i * 11} 27v-6l-2.600 -2.400l2.600 0.800l0.800 -3l0.800 3l2.600 -0.800l-2.600 2.400v6z`).join('')} f={LAUB.grund} />
      <Zeit mittag={<><Schueler l={[[-100, 26, 0.8, 'k'], [-90, 27, 0.8, '.']]} u={SPORT} /><Lehrkraft x={-81} y={27} f={P.ocker.licht} i={2} pose="winkt" spiegel /></>} morgen={<Schueler l={[[4, 8, 0.84, '.'], [4, 24, 0.86, '.']]} u={DORF} ranzen />} abend={<Schueler l={[[4, 20, 0.86, '.'], [-88, 27, 0.8, 'k']]} u={DORF} ranzen />} />
      <g transform="translate(126 5)"><Mangrove saat={8} g={0.95} /></g>
    </g>
  )
}

/* ---------------- Bago: Schule am Fluss ---------------- */

/** Hoch auf Betonpfeilern über dem Hochwasser: tiefe Veranda mit blauem Doppeldach, rechts der vorgezogene Klassenflügel; unten das
 *  Schulboot, Bänke im Schatten und die Pegellatte */
export function Flussschule() {
  const W = stufen(mische(P.ocker.licht, P.creme.licht, 0.45))
  const D = stufen(P.blau.grund)
  const G = stufen(P.petrol.grund)
  const F = -30
  return (
    <g>
      <Boden l={-134} r={134} />
      <Li d="M-136 0v-42h13M-136 -34l8 -8" f={HOLZ.grund} b={2.800} /><Glocke x={-125} y={-38} g={0.75} />
      {/* ---- offenes Untergeschoss ---- */}
      <Fl d={re(-114, F, 236, 30)} f={mische(W.dunkel, N.dunkel, 0.5)} /><Fl d={re(-114, -10, 236, 10)} f={mische(BETON.tief, N.dunkel, 0.25)} /><Fl d={reihe(8, (i) => re(-104 + i * 30, F, 4, 24)).join('')} f={BETON.tief} />
      <g transform="translate(-68 -5)"><Li d="M-34 -21v13M30 -21v13" f={EISEN.licht} b={0.900} /><Fl d="M-40 -11q10 4 38 4t38 -4q-5 11 -14 11h-48q-9 0 -14 -11z" f={P.rot.grund} /><Fl d="M-40 -11q10 4 38 4t38 -4l-1.500 3q-9 3 -36.500 3t-36.500 -3z" f={P.rot.licht} /><Fl d="M-22 -8h8v4h-8zM-2 -7h8v4h-8zM16 -8h7v4h-7z" f={P.ocker.licht} /></g>
      <Fl d={re(30, -10, 24, 2.400) + re(33, -8, 2.400, 8) + re(48, -8, 2.400, 8)} f={HOLZ.licht} /><Zeit mittag={<Schueler l={[[37, -2, 0.8, 's'], [47, -2, 0.8, 'S']]} u={STADT} />} abend={<Schueler l={[[40, -2, 0.8, 's']]} u={STADT} />} />
      <Fl d={reihe(6, (i) => re(-116 + i * 27, F, 6.500, 31)).join('')} f={BETON.grund} /><Fl d={reihe(6, (i) => re(-116 + i * 27, F, 2.200, 31)).join('')} f={BETON.schatten} /><Fl d={reihe(6, (i) => re(-111 + i * 27, F, 1.500, 31) + re(-117.500 + i * 27, -2, 9.500, 3)).join('')} f={BETON.licht} />
      <Fl d={re(-115, F + 2, 4, 27)} f={N.weiss} /><Fl d={reihe(5, (i) => re(-115, F + 4 + i * 5.500, 4, 2.700)).join('')} f={P.rot.grund} />
      {/* ---- Veranda: Klassenwand tief im Schatten ---- */}
      <Fl d={re(-106, -72, 168, 42)} f={W.schatten} /><Fl d={re(-106, F - 11, 168, 11)} f={G.schatten} />
      {[-98, -58].map((x, i) => <g key={x}><Fl d={re(x, F - 33, 28, 21)} f={HOLZ.schatten} /><Klasse x={x + 1.500} y={F - 13.500} b={25} h={18} saat={i + 1} wand={P.gruen.licht} u={STADT} tafel="A B" kinder={4} /><Fl d={re(x + 13.500, F - 31.500, 1.300, 18)} f={HOLZ.licht} /><Fl d={re(x - 1, F - 13, 30, 2)} f={HOLZ.kante} /></g>)}
      {[-26, 12].map((x, i) => <g key={x}><Fl d={re(x, F - 33, 14, 33)} f={C.licht} /><g data-dunkel=""><Fl d={re(x + 1.500, F - 31.500, 11, 31.500)} f={INNEN_W} /></g><Fl d={re(x + (i ? 1.500 : 8.500), F - 31.500, 4, 31.500)} f={G.grund} /></g>)}
      <Fl d={re(-9, F - 29, 18, 14)} f={HOLZ.schatten} /><Fl d={re(-7.800, F - 27.800, 15.600, 11.600)} f={P.gruen.schatten} /><Li d={`M-5 ${F - 24}h9M-5 ${F - 21.500}h11M-5 ${F - 19}h6`} f={N.weiss} b={0.800} />
      <Fl d={re(-106, -72, 168, 11)} f={mische(W.dunkel, N.dunkel, 0.4)} o={0.75} /><Fl d={re(50, -72, 12, 42)} f={W.dunkel} o={0.6} /><Nachtlampe x={-34} y={-62} h={32} /><Nachtlampe x={34} y={-62} h={32} />
      <Fl d={re(-118, F - 1, 184, 4)} f={BETON.licht} /><Fl d={re(-118, F - 1, 184, 1.300)} f={BETON.kante} /><Fl d={re(-118, F + 3, 184, 2)} f={BETON.tief} />
      <Zeit
        morgen={<Schueler l={[...reihe(4, (i): [number, number, number, string] => [-94 + i * 9, F, 0.78, 'h']), [-34, F, 0.78, '.'], [32, F, 0.78, 'W']]} u={STADT} ranzen />}
        mittag={<><Schueler l={[[-44, F, 0.78, 'l'], [32, F, 0.78, '.'], [42, F, 0.78, 'W']]} u={STADT} /><Lehrkraft x={-34} y={F} f={P.rot.licht} i={1} spiegel /></>}
        abend={<><Feger x={-80} y={F} i={1} u={STADT} /><Schueler l={[[36, F, 0.78, 'W']]} u={STADT} ranzen /></>}
        nacht={<Wachmann x={30} y={F} spiegel />}
      />
      <Fl d={re(-116, F - 13, 98, 2) + re(18, F - 13, 42, 2)} f={C.licht} /><Fl d={reihe(17, (i) => re(-115 + i * 6, F - 11, 1.400, 11)).join('') + reihe(7, (i) => re(19.500 + i * 6, F - 11, 1.400, 11)).join('')} f={C.grund} />
      {[-116, -84, -52, -20, 16, 46].map((x) => <g key={x}><Fl d={re(x, -74, 3.800, 45)} f={C.licht} /><Fl d={re(x, -74, 1.300, 45)} f={C.schatten} /></g>)}
      {[-100, -68, 30].map((x, i) => <Topf key={x} x={x} y={F - 13} g={0.6} bluete={[P.rot.licht, P.ocker.licht, P.rot.licht][i]} saat={i} />)}
      {/* ---- Doppeldach mit Lüftungsaufsatz ---- */}
      <Rippendach x={-128} y={-72} b={200} h={27} e={30} er={14} s={D} saat={4} rost={ROSTB.grund} />
      <Fl d={re(-72, -109, 108, 10)} f={INNEN} /><Fl d={reihe(18, (i) => re(-71 + i * 6.200, -109, 2, 10)).join('')} f={C.schatten} /><Rippendach x={-84} y={-108} b={132} h={15} e={18} s={D} saat={9} />
      {/* ---- Flügel rechts, eine Raumtiefe weiter vorn ---- */}
      <Fl d={re(54, F, 10, 30)} f={N.dunkel} o={0.35} /><Fl d={[62, 90, 120].map((x) => re(x, F + 2, 7, 30)).join('')} f={BETON.grund} /><Fl d={[62, 90, 120].map((x) => re(x, F + 2, 2.300, 30)).join('')} f={BETON.schatten} /><Fl d={[62, 90, 120].map((x) => re(x + 5.500, F + 2, 1.500, 30) + re(x - 1.500, -1, 10, 3)).join('')} f={BETON.licht} />
      <Fl d={re(60, -76, 68, 46)} f={W.grund} /><Fl d={re(60, -76, 5, 46)} f={W.schatten} /><Fl d={re(125, -76, 3, 46)} f={W.kante} /><Fl d={re(60, F - 12, 68, 12)} f={G.grund} /><Fl d={re(60, F - 13, 68, 1.600)} f={G.kante} /><Fl d={re(60, -76, 68, 7)} f={W.tief} o={0.7} />
      <Fl d={re(68, F - 36, 53, 23)} f={C.licht} /><Klasse x={70} y={F - 14.500} b={49} h={19.500} saat={2} wand={P.petrol.licht} u={STADT} tafel="B = 5 m" kinder={6} /><Li d={`M104 ${F - 35}v21`} f={C.licht} b={1.800} /><Fl d={re(66, F - 14, 57, 2.200)} f={C.kante} /><Fahnen l={[[62, F - 10, 5, 8], [121, F - 34, 4, 18]]} auf={W.grund} o={0.35} />
      <Fl d={re(57, F - 1, 74, 4.500)} f={BETON.licht} /><Fl d={re(57, F - 1, 74, 1.400)} f={BETON.kante} /><Fl d={re(57, F + 3.500, 74, 2)} f={BETON.tief} />
      <Rippendach x={50} y={-75} b={88} h={30} e={30} s={D} saat={7} rost={ROSTB.licht} />
      <Fl d={re(-76, -86, 96, 12)} f={P.rot.schatten} /><Fl d={re(-76, -86, 96, 1.300)} f={P.rot.licht} /><Text x={-28} y={-77.300} g={7.600} f={N.weiss} t="RIVERSIDE SCHOOL" sperr={0.02} />
      {/* ---- breite Treppe, dort endet der Weg ---- */}
      <Fl d={reihe(8, (i) => re(-16 - i * 1.100, F + 1 + i * 3.900, 32 + i * 2.200, 4)).join('')} f={BETON.grund} /><Fl d={reihe(8, (i) => re(-16 - i * 1.100, F + 1 + i * 3.900, 32 + i * 2.200, 1.400)).join('')} f={BETON.kante} /><Li d={`M-17 ${F - 13}L-26 -11V2M17 ${F - 13}L26 -11V2M-21.500 -14v-12M21.500 -14v-12`} f={C.licht} b={2} />
      <g transform="translate(146 0)"><Flagge x={0} h={92} /></g><g transform="translate(-46 4)"><Busch b={22} h={11} saat={3} bluete={P.ocker.licht} /></g><g transform="translate(112 4)"><Busch b={24} h={12} saat={5} bluete={P.rot.licht} /></g>
      <Zeit
        morgen={<Schueler l={[[-4, -10, 0.84, '.'], [6, 3, 0.86, '.'], [76, 6, 0.84, 'W']]} u={STADT} ranzen />}
        mittag={<Schueler l={[[2, -14, 0.82, 'W'], [-88, 6, 0.84, 'r'], [60, 7, 0.84, 'w']]} u={STADT} />}
        abend={<Schueler l={[[-3, -6, 0.84, '.'], [66, 6, 0.84, 'r'], [80, 6, 0.84, 'r']]} u={STADT} ranzen />}
      />
    </g>
  )
}
export const kraut = (x: number, y: number, n: number, w = 8, l = 8, b = 3) => reihe(n, (i) => [-40, -14, 14, 40].map((a) => blattAuf(z(x + i * w), y, 270 + a, l, b)).join('')).join('')
