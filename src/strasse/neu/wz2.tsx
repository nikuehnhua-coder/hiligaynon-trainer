// Wahrzeichen der Linie 2 (Panay und Guimaras). Formen nach echten Merkmalen, im Einzelnen frei gestaltet.
import { mische, N, P, ton } from '../farben'
import { Balken, Baluster, BAMBUS, blatt as blattform, blattAuf, EISEN, Fahnen, Fl, HOLZ, INNEN, INNEN_W, LAMPE, Li, re, reihe, Steine, stufen, Topf, z, zufall } from '../bauten/teile'
import { Band, Boden, Dreieck, Fassade, Haube, Lkw, Portal, Rosette, Saeule, spitz, Stufenfuss, Turm, Wand } from './bauteile-wz'
import { Baumrunde, Carabao, Huhn, JUNGREIS, Obststand, Reiher } from './dorfleben'
import { Mangobaum, Reisfeld, Zuckerrohr } from './land'
import { Farn, Felsblock, FELS_HELL, Wurzeln } from './fels'
import { Banane, Baum, Busch, graeser, GRAS, LAUB, LAUB_WARM, Mensch, Palme } from './natur'
import { NurNacht, NurTag } from './spaet'
import { Fahne, Kubo, Nipadach } from './provinz'
import { ERDE } from './strasse'
import { Bogen, GOLD, Kreuz, Pfeiler, Q, ROT, W, ZIEGEL } from './wahrzeichen'

/** Blatt mit Winkel ab der Waagrechten (270 = nach oben) */
const blatt = (x: number, y: number, w: number, l: number, b: number) => blattform(x, y, w + 90, l, b)
const SAND = stufen(mische(P.ocker.licht, P.creme.grund, 0.42)) // gelber Sandstein
const KORALLE = stufen(mische(P.creme.schatten, P.terra.licht, 0.22))
const PETROL = stufen(P.petrol.grund)
const GRAS_WEG = stufen(mische(P.ocker.licht, P.holz.licht, 0.42)) // Weg, gleiche Farbe wie Trampelpfad
const MANGO = stufen(mische(P.ocker.licht, '#f0a81c', 0.55))

/* ---------------- Pavia: Reisfelder ---------------- */
/** Flache Reisfelder bis zum Buschrand; das Haus steht auf einer aufgeschütteten Warft dazwischen */
export function PaviaReis() {
  const hoch = (x: number, b: number, h: number, y: number) => `M${x - b / 2} ${y}q${b * 0.05} ${-h * 0.7} ${b * 0.2} ${-h * 0.92}q${b * 0.3} ${-h * 0.2} ${b * 0.6} 0q${b * 0.15} ${h * 0.22} ${b * 0.2} ${h * 0.92}z`
  return (
    <g>
      {/* hinten: ein flaches Feld, das unter dem Haus hindurch bis zum Buschrand läuft */}
      <Fl d={hoch(4, 330, 40, 4)} f={mische(LAUB.grund, N.glas, 0.18)} />
      <g transform="translate(-86 -30)"><Palme h={96} neig={-10} saat={3} /></g><g transform="translate(112 -29)"><Palme h={104} neig={12} saat={7} /></g><g transform="translate(-122 -29)"><Busch b={38} h={18} saat={4} /></g><g transform="translate(132 -28)"><Busch b={44} h={20} saat={6} s={LAUB} /></g>
      <g transform="translate(2 -13) scale(0.94 0.86)"><Reisfeld b={318} art="gruen" saat={9} frei /></g>
      {/* Hügel unter dem Haus: Erde, Feldsteine, Gras */}
      <Fl d={hoch(4, 158, 27, -8)} f={ERDE.schatten} /><Fl d={hoch(8, 146, 26, -9)} f={ERDE.grund} />
      <Fl d="M-66 -21q8 -13 26 -14q44 -6 88 0q22 1 30 14q-12 -5 -24 -3q-14 4 -28 1q-20 -4 -38 0q-14 3 -28 -1q-14 -2 -26 3z" f={GRAS.grund} /><Fl d="M-56 -27q8 -7 20 -7.600q42 -5 84 0q14 1 22 7q-34 -5 -62 -4q-34 -1 -64 4.600z" f={GRAS.licht} />
      <Fl d={reihe(11, (i) => { const x = -58 + i * 12.4; return `M${x} -9q-1 -6 4 -7t6 2.500q1 4 -1 4.700z` }).join('')} f={mische(P.creme.schatten, N.asphalt, 0.35)} /><Fl d={reihe(11, (i) => { const x = -56.500 + i * 12.4; return `M${x} -13q3 -3.500 6.500 -1.500q-3 0 -6.500 1.500z` }).join('')} f={P.creme.schatten} />
      <g transform="translate(-46 -30)"><Palme h={128} neig={-9} saat={5} /></g>
      <g transform="translate(6 -30) scale(1.4)"><Kubo b={74} pfahl={15} wand={22} dach={36} first={14} blumen={P.rot.licht} saat={3} /></g>
      <Fl d={graeser(-62, 72, -23, 7, 5, 0.5)} f={GRAS.schatten} />
      <g transform="translate(70 -24)"><Banane h={44} saat={3} /></g>
      {/* vorn: junge Pflanzen im Wasser, zwei Felder; dazwischen liegt der Weg der Station (`wege` in ort2.tsx) */}
      <g transform="translate(-76 9)"><Reisfeld b={134} art="jung" saat={7} frei /></g>
      <g transform="translate(74 9)"><Reisfeld b={142} art="flut" saat={6} frei /></g>
      {[-116, -96, -74].map((x, i) => <g key={x} transform={`translate(${x} ${4 + i})`}><Fl d="M-6 -8q-1 -9 7 -11q7 0 8 5l1 6z" f={[P.rot.licht, P.ocker.licht, P.petrol.licht][i]} /><Fl d="M1 -8h6v8h-2.4l-0.6 -5l-1.4 5h-2z" f={P.holz.schatten} /><Li d="M-4 -14l-5 11" f={P.holz.schatten} b={1.8} rund /><Fl d="M-12 -17l6 -7l7 6q-6 3 -13 1z" f={BAMBUS.licht} /><Fl d={blatt(-9, -2, 270, 6, 1.6) + blatt(-9, -2, 300, 6, 1.6)} f={JUNGREIS.licht} /></g>)}
      <g transform="translate(88 6)"><NurTag><Carabao reiter /></NurTag><NurNacht><Carabao grast /></NurNacht></g><g transform="translate(130 -2)"><Reiher /></g><g transform="translate(-42 1)"><Reiher spiegel g={0.9} /></g>
    </g>
  )
}

/* ---------------- Santa Barbara: gelbe Steinkirche mit Kreuzgang und Golfgrün ---------------- */
export function SantaBarbara() {
  return (
    <g>
      <Boden l={-90} r={122} />
      <Turm x={78} s={SAND} haube="zelt" d={ROT} hh={26} kreuz ecken="quader" stein={7} saat={5} stock={[{ b: 44, h: 62, innen: 'rund', f: [17, 17] }, { b: 40, h: 42, innen: 'glocke', f: [15, 28] }, { b: 34, h: 30, innen: 'glocke', f: [12, 20], bruestung: true }]} />
      <Fassade l={-62} r={56} H={92} g={52} form="volute" s={SAND} d={ROT} schiff="keins" pfeiler={[-60, -26, 14, 48]} band={50} stein={7} saat={3}>
        <Rosette x={-3} y={-111} r={10} s={Q} n={6} f={P.petrol.licht} />
        {[-41, 34].map((x) => <g key={x}><Bogen x={x} y={-84} b={14} h={28} s={Q} auf={SAND.grund} /><Bogen x={x} y={-40} b={13} h={26} s={Q} auf={SAND.grund} innen="dunkel" /></g>)}
        <Bogen x={-3} y={-85} b={19} h={31} s={Q} auf={SAND.grund} /><Portal x={-3} b={28} h={43} s={Q} auf={SAND.grund} />
      </Fassade>
      <Kreuz x={-3} y={-146} h={14} />
      {/* Kreuzgang links */}
      <Fl d={re(-122, -40, 62, 40)} f={SAND.grund} /><Fl d={reihe(4, (i) => `M${-119 + i * 15} 0v-20a5.6 5.6 0 0 1 11.2 0v20z`).join('')} f={SAND.tief} /><Fl d={reihe(4, (i) => `M${-117 + i * 15} 0v-20a4.8 4.8 0 0 1 9.4 0v20z`).join('')} f={INNEN} /><Fl d="M-128 -38l8 -16h58v16z" f={ROT.grund} /><Fl d={reihe(10, (i) => re(-122 + i * 6, -53, 1, 15)).join('')} f={ROT.schatten} /><Fl d="M-121 -55h60v2h-60z" f={ROT.kante} />
      <Steine felder={[[-120, -38, 56, 9]]} saat={9} s={SAND} bs={7} hs={3.4} dichte={0.5} />
      <Fahnen l={[[-56, -88, 5, 20], [42, -88, 5, 14], [62, -58, 5, 16]]} auf={SAND.grund} o={0.3} />
      {/* ältester Golfplatz: Hügelgrün mit Fahne und Spieler */}
      <Fl d="M104 4q10 -18 38 -17q30 1 38 17z" f={LAUB.grund} /><Fl d="M112 0q10 -11 32 -11q22 1 30 11z" f={LAUB.kante} /><Fl d="M146 -3a6 2 0 1 0 12 0a6 2 0 1 0 -12 0z" f={P.creme.licht} />
      <Li d="M138 -10v-34" f={N.weiss} b={1.2} /><path className="weht-fahne" d="M138.6 -44l15 5l-15 5z" fill={P.rot.grund} /><Mensch x={164} y={2} hemd={P.petrol.licht} hose={P.creme.schatten} haar="kappe" saat={4} spiegel /><Li d="M157 -13l-7 14" f={EISEN.licht} b={1} /><circle cx="146" cy="0.4" r="1.2" fill={N.weiss} />
      <g transform="translate(-96 2)"><Busch b={28} h={13} saat={4} bluete={P.rot.licht} /></g><Mensch x={-74} y={5} hemd={P.blau.licht} hose={P.holz.schatten} haar="lang" pose="geht" saat={6} />
    </g>
  )
}

/* ---------------- Cabatuan: Ziegelkirche, zwei Türme mit roten Kuppeln, Hühnersuppenstand ---------------- */
export function Cabatuan() {
  const s = ZIEGEL
  return (
    <g>
      <Boden l={-92} r={92} />
      <Fl d="M-40 -96L0 -146L40 -96z" f={s.schatten} />
      <path d="M-28 -118q0 -30 28 -33q28 3 28 33z" fill={ROT.grund} /><path d="M-28 -118q0 -30 28 -33q-17 8 -17 33z" fill={ROT.schatten} /><path d="M28 -118q0 -30 -28 -33q20 9 20 33z" fill={ROT.licht} /><Kreuz x={0} y={-150} h={13} />
      {[-66, 66].map((x) => <Turm key={x} x={x} s={s} q={W} haube="kuppel" d={ROT} hh={22} kreuz ecken="pfeiler" stein={5.4} saat={x + 90} stock={[{ b: 46, h: 58, innen: 'rund', f: [20, 20] }, { b: 42, h: 40, innen: 'glas', f: [13, 24] }, { b: 36, h: 32, innen: 'glocke', f: [14, 22] }]} />)}
      <Fassade l={-43} r={43} H={88} g={34} form="rund" s={s} q={W} d={ROT} schiff="keins" pfeiler={[-42, -19, 12, 35]} band={48} stein={5.4} saat={8}>
        <Rosette x={0} y={-94} r={13} s={W} n={8} f={P.ocker.licht} g={P.petrol.licht} />
        {[-28, 28].map((x) => <g key={x}><Bogen x={x} y={-80} b={9} h={24} s={W} auf={s.grund} /><Fl d={re(x - 5, -38, 10, 22)} f={W.licht} /><Fl d={`M${x - 3.6} -18v-13a3.6 3.6 0 0 1 7.2 0v13z`} f={PETROL.schatten} /><Fl d={`M${x - 1.8} -18v-8l1.8 -3l1.8 3v8z`} f={N.weiss} /></g>)}
        <Portal x={0} b={26} h={42} s={W} auf={s.grund} d={PETROL} />
      </Fassade>
      <Stufenfuss x={0} b={62} s={Q} />
      {/* Stand mit dampfendem Topf: Hühnersuppe, dazu Hühner */}
      <g transform="translate(-122 3)"><Fl d={re(-22, -42, 2, 42) + re(20, -42, 2, 42)} f={BAMBUS.schatten} /><g transform="translate(0 -38)"><Nipadach b={62} h={18} first={16} saat={4} frisch wb={44} /></g><Fl d={re(-20, -15, 40, 15)} f={P.ocker.grund} /><Fl d={re(-20, -15, 40, 1.6)} f={P.ocker.licht} /><Fl d={reihe(5, (i) => re(-18 + i * 8, -13, 4, 13)).join('')} f={P.ocker.schatten} o={0.5} /><Fl d="M-15 -15v-7h14v7z" f={EISEN.licht} /><Fl d="M-16 -23h16v1.6h-16z" f={EISEN.kante} /><path d="M-11 -25q-2 -3 0 -6t0 -5M-5 -25q-2 -3 0 -6t0 -5" fill="none" stroke={N.weiss} strokeWidth="1.3" opacity="0.8" strokeLinecap="round" /><Mensch x={13} y={-3} hemd={P.rot.licht} hose={P.blau.schatten} haar="hut" saat={3} g={0.9} /></g>
      <g transform="translate(-92 6)"><Huhn f={N.weiss} /></g><g transform="translate(104 5)"><Huhn hahn f={P.terra.grund} spiegel /></g><Mensch x={116} y={5} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="zopf" last="korb" saat={6} />
    </g>
  )
}

/* ---------------- Janiuay: alter Friedhof mit gotischem Steintor ---------------- */
export function Janiuay() {
  const s = stufen(mische(P.creme.schatten, N.betonS, 0.42))
  const pfeiler = (x: number, h: number, b: number) => (
    <g key={x}><Wand x={x - b / 2} y={-h} b={b} h={h} s={s} k={3.4} stein={6} saat={x + 60} /><Fl d={reihe(3, (i) => spitz(x - b * 0.3, -h + 10 + i * (h - 12) / 3, b * 0.6, (h - 26) / 3)).join('')} f={s.tief} /><Fl d={reihe(3, (i) => spitz(x - b * 0.3 + 1.4, -h + 11.4 + i * (h - 12) / 3, b * 0.6 - 1.4, (h - 26) / 3 - 1.4)).join('')} f={s.schatten} /><Balken x={x - b / 2 - 2} y={-h - 3} b={b + 4} h={4} t={2} s={Q} auf={s.grund} /><Fl d={`M${x - b / 2 - 1} ${-h - 3}L${x} ${-h - 24}L${x + b / 2 + 1} ${-h - 3}z`} f={s.grund} /><Fl d={`M${x + 1} ${-h - 3}L${x} ${-h - 24}L${x + b / 2 + 1} ${-h - 3}z`} f={s.kante} /><circle cx={x} cy={-h - 25} r="2.4" fill={Q.kante} /></g>
  )
  return (
    <g>
      <Boden l={-134} r={140} />
      {/* Mauer mit Zinnen, dahinter Grabmäler, Frangipani */}
      <g transform="translate(-112 0)"><Baum h={104} b={70} saat={5} frucht={N.weiss} /></g><g transform="translate(118 0)"><Baum h={112} b={76} saat={8} frucht={N.weiss} /></g>
      {[-92, 88, 104].map((x, i) => <g key={x}><Fl d={re(x - 8, -44 - i * 4, 16, 44)} f={Q.licht} /><Fl d={re(x - 8, -44 - i * 4, 4, 44)} f={Q.schatten} /><Fl d={`M${x - 10} ${-44 - i * 4}L${x} ${-54 - i * 4}L${x + 10} ${-44 - i * 4}z`} f={Q.grund} /><Kreuz x={x} y={-53 - i * 4} h={11} f={s} /></g>)}
      {[[-134, 88], [48, 92]].map(([x, b]) => <g key={x}><Wand x={x} y={-30} b={b} h={30} s={s} k={3} stein={7} saat={x + 140} /><Fl d={reihe(9, (i) => re(x + 1 + i * (b / 9), -36, b / 14, 6.4)).join('')} f={s.licht} /><Fl d={reihe(9, (i) => re(x + 1 + i * (b / 9), -36, b / 14, 1)).join('') + re(x, -30.6, b, 1.2)} f={s.kante} /><Fl d={reihe(4, (i) => spitz(x + 9 + i * (b / 4.3), -23, 9, 17)).join('')} f={s.tief} /></g>)}
      {/* Tor: drei Spitzbögen, Treppengiebel, Rosette */}
      {pfeiler(-52, 78, 17)}{pfeiler(50, 78, 17)}
      <Fl d="M-45 0v-84L-24 -96v-14L0 -138L22 -110v14L43 -84V0z" f={s.grund} /><Fl d="M-45 0v-84L-24 -96v-14L0 -138v7L-19 -108v16L-39 -81V0z" f={s.schatten} />
      <Steine felder={[[-38, -78, 18, 40], [18, -84, 20, 44], [-14, -120, 26, 14]]} saat={4} s={s} bs={6} hs={3} dichte={0.6} fuge={0.5} />
      <Li d="M-47 -83L-25 -96v-14L0 -140L23 -110v14L45 -83" f={s.tief} b={5} /><Li d="M-47 -84.6L-25 -97.6v-14L0 -141.6L23 -111.6v14L45 -84.6" f={Q.kante} b={3} />
      <Rosette x={-1} y={-103} r={12} s={Q} n={6} f={P.petrol.licht} g={P.blau.licht} />
      <Fl d={spitz(-24, -82, 46, 82, 34)} f={Q.licht} /><Fl d={spitz(-21, -78, 41, 78, 32)} f={s.dunkel} /><Fl d={spitz(-18.6, -76, 38.6, 76, 31)} f={mische(P.gruen.schatten, N.glas, 0.35)} />
      <Fl d="M-18 -30q18 -12 38 0v30h-38z" f={LAUB.grund} o={0.6} /><Kreuz x={1} y={-34} h={22} f={Q} />
      {/* schmiedeeisernes Tor, halb offen */}
      <Li d={reihe(5, (i) => `M${-17 + i * 3.4} 0v${-44 - i * 2}`).join('') + 'M-18 -14h16M-18 -34h16'} f={EISEN.grund} b={1.1} /><Li d={reihe(3, (i) => `M${13 + i * 2.6} 0v${-52 + i * 3}`).join('') + 'M12 -14h7M12 -34h7'} f={EISEN.grund} b={1.1} />
      <Kreuz x={0} y={-140} h={16} f={Q} />
      <Fl d={graeser(-46, -30, -82, 8, 3, 0.8) + graeser(26, 42, -84, 7, 6, 0.8) + graeser(-60, -46, -80, 6, 9, 0.8)} f={LAUB.grund} /><Li d="M42 -83q-7 9 -3 19t-4 21" f={LAUB.tief} b={1} /><Fl d={reihe(9, (i) => blattAuf(40 - Math.sin(i * 0.7) * 2.6 - i * 0.4, -82 + i * 4.6, i % 2 ? 40 : 140, 7.6, 4.6)).join('')} f={LAUB.schatten} /><Fl d={reihe(5, (i) => blattAuf(40 - Math.sin(i * 1.4) * 2.6 - i * 0.8, -80 + i * 9, i % 2 ? 25 : 155, 5.6, 2.6)).join('')} f={LAUB.grund} />
      <Stufenfuss x={0} b={64} s={Q} n={4} />
      {[-34, 36].map((x, i) => <g key={x}>{reihe(3, (k) => <g key={k}><Fl d={re(x - 5 + k * 4.4, -13 - (k % 2) * 3, 2.4, 8.4 + (k % 2) * 3)} f={N.weiss} /><path d={`M${x - 3.8 + k * 4.4} ${-18 - (k % 2) * 3}q2 3 0 5q-2 -2 0 -5z`} fill={LAMPE} /></g>)}<Fl d={re(x - 8, -5.4, 17, 2)} f={s.kante} />{i === 0 && <Topf x={x - 12} y={0} g={0.7} bluete={N.weiss} saat={2} />}</g>)}
      <Mensch x={-80} y={5} hemd={N.weiss} hose={P.blau.schatten} haar="lang" last="schirm" saat={3} /><Mensch x={72} y={5} hemd={P.blau.licht} hose={P.holz.schatten} haar="hut" saat={7} spiegel />
    </g>
  )
}

/* ---------------- Passi: Zuckerrohrernte ---------------- */
export function Passi() {
  const R = stufen(mische(P.gruen.licht, P.ocker.licht, 0.45))
  return (
    <g>
      <g transform="translate(-84 0)"><Zuckerrohr b={100} saat={3} h={94} /></g><g transform="translate(6 0)"><Zuckerrohr b={96} saat={6} h={112} /></g><g transform="translate(98 0)"><Zuckerrohr b={92} saat={9} h={100} /></g>
      <Boden l={-172} r={146} o={0.14} />
      {/* Verladeturm aus Holz mit Waage, Schriftband */}
      <Li d="M-40 0L-31 -112M34 0L25 -112" f={HOLZ.grund} b={4.4} /><Li d="M-38 -14L31 -50M32 -14L-35 -50M-35 -54L27 -92M29 -54L-32 -92" f={HOLZ.schatten} b={2} /><Fl d={re(-42, -54, 80, 4) + re(-40, -96, 74, 4)} f={HOLZ.licht} /><Fl d={re(-37, -112, 68, 3)} f={HOLZ.kante} />
      <g transform="translate(-3 -110)"><Nipadach b={104} h={34} first={22} saat={5} wb={62} /></g>
      <Band x={-3} y={-94} t="SUGAR CO-OP" g={7.6} s={ROT} />
      {/* Ausleger: Holzfachwerk mit Strebe, Laufkatze, Kette und Haken */}
      <Fl d="M22 -99h66v4h-66z" f={HOLZ.grund} /><Fl d="M22 -99h66v1.200h-66z" f={HOLZ.kante} /><Li d="M26 -84L60 -95.500M26 -110L84 -98.500" f={HOLZ.schatten} b={2.600} /><Li d="M42 -106.500v8M58 -103.500v5" f={HOLZ.schatten} b={1.600} />
      <Fl d="M66 -96h12v4h-12z" f={EISEN.grund} /><circle cx="69" cy="-91" r="2" fill={EISEN.licht} /><circle cx="75" cy="-91" r="2" fill={EISEN.licht} /><Li d="M70.500 -91v18M73.500 -91v18" f={EISEN.grund} b={0.900} /><Fl d="M68 -75h8v4h-8z" f={P.ocker.grund} /><Li d="M72 -71L62 -61M72 -71L82 -61" f={EISEN.grund} b={1.300} /><g transform="translate(72 -46)"><Fl d={reihe(9, (i) => re(-14, -14 + i * 2.6, 28, 2)).join('')} f={R.licht} /><Fl d={reihe(4, (i) => re(-14, -12.6 + i * 5.2, 28, 1)).join('')} f={R.tief} /><Fl d={re(-8, -15, 1.6, 25) + re(6, -15, 1.6, 25)} f={P.rot.grund} /></g>
      <Mensch x={-14} y={-54} hemd={P.ocker.licht} hose={P.blau.schatten} haar="hut" pose="winkt" saat={2} />
      <g transform="translate(94 3) scale(1.12)"><Lkw f={P.petrol.grund} ladung="rohr" saat={2} /></g>
      {/* Carabaokarren mit Rohr */}
      <g transform="translate(-116 4)"><g transform="translate(-34 0)"><Fl d={reihe(6, (r) => re(-26, -34 + r * 3.4, 46, 2.6)).join('')} f={R.licht} /><Fl d={reihe(6, (r) => re(-26, -32 + r * 3.4, 46, 0.9)).join('')} f={R.tief} /><Fl d={re(-28, -14, 52, 3)} f={HOLZ.licht} /><Li d="M24 -13L44 -19" f={HOLZ.schatten} b={1.8} /><circle cx="-4" cy="-8" r="8.6" fill={HOLZ.schatten} /><circle cx="-4" cy="-8" r="6.2" fill={HOLZ.licht} /><Li d="M-4 -14v12M-10 -8h12M-8 -12l8 8M0 -12l-8 8" f={HOLZ.schatten} b={1.2} /></g><g transform="translate(26 0)"><Carabao /></g></g>
      <Mensch x={-16} y={5} hemd={P.rot.licht} hose={P.petrol.schatten} haar="hut" saat={5} /><Li d="M-10 -10l5 -13" f={EISEN.kante} b={1.6} /><Mensch x={9} y={5} hemd={P.petrol.licht} hose={P.holz.schatten} haar="hut" last="korb" saat={8} spiegel />
      <Fl d={graeser(-140, -122, 0, 9, 2, 0.9) + graeser(136, 152, 0, 9, 4, 0.9)} f={LAUB.licht} />
    </g>
  )
}

/* ---------------- Oton: Museum der Goldmaske ---------------- */
export function OtonMaske() {
  const s = stufen(mische(P.petrol.licht, P.creme.licht, 0.62))
  return (
    <g>
      <Boden l={-98} r={98} />
      {[-94, 40].map((x) => <g key={x}><Wand x={x} y={-68} b={54} h={68} s={s} />{[x + 9, x + 31].map((q, i) => <g key={q}><Bogen x={q + 7} y={-54} b={13} h={34} s={W} auf={s.grund} innen={i ? 'warm' : 'glas'} /></g>)}<Balken x={x - 3} y={-71} b={60} h={5} t={4} s={W} auf={s.grund} /><Baluster x={x + 2} y={-80} b={50} h={9} s={W} schritt={4} /></g>)}
      <Wand x={-46} y={-82} b={92} h={82} s={s} k={4} /><Fl d={re(-42, -76, 84, 76)} f={s.tief} />
      {/* schwarze Nische mit der Goldmaske im warmen Licht */}
      <Fl d={re(-19, -73, 38, 64)} f={ton(N.dunkel, -0.03)} /><circle cx="0" cy="-46" r="19" fill={P.ocker.grund} opacity="0.2" /><circle cx="0" cy="-46" r="14" fill={P.ocker.licht} opacity="0.22" />
      {[-36, -22, 22, 36].map((x) => <Saeule key={x} x={x} y={-5} h={73} b={8} s={W} />)}
      <Balken x={-52} y={-86} b={104} h={12} t={5} s={W} auf={s.grund} /><Dreieck x={0} y={-86} b={104} h={36} s={W} f={PETROL.licht} t={4} />
      {/* Goldmaske groß im Giebel und auf dem Dach */}
      <g transform="translate(0 -122)">
        <Fl d={reihe(15, (i) => { const w = Math.PI * (1 + i / 14); return `M${z(Math.cos(w - 0.08) * 21)} ${z(-10 + Math.sin(w - 0.08) * 21)}L${z(Math.cos(w) * (i % 2 ? 30 : 36))} ${z(-10 + Math.sin(w) * (i % 2 ? 30 : 36))}L${z(Math.cos(w + 0.08) * 21)} ${z(-10 + Math.sin(w + 0.08) * 21)}z` }).join('')} f={GOLD.schatten} />
        <Fl d="M-21 -14q0 -21 21 -21q21 0 21 21q0 22 -21 34q-21 -12 -21 -34z" f={GOLD.grund} /><Fl d="M-21 -14q0 -21 21 -21q-14 4 -14 22q0 18 14 33q-21 -12 -21 -34z" f={GOLD.schatten} /><Fl d="M21 -14q0 -21 -21 -21q15 5 16 22q0 14 -8 28q13 -11 13 -29z" f={GOLD.kante} />
        <Fl d="M-15 -14q6 -6 12 0q-6 5 -12 0zM3 -14q6 -6 12 0q-6 5 -12 0z" f={GOLD.dunkel} /><Fl d="M-2 -13h4l2.6 13q-4.6 3.4 -9.2 0z" f={GOLD.kante} /><Fl d="M-8 6q8 -4 16 0q-8 6 -16 0z" f={GOLD.dunkel} /><Li d="M-15 -20q6 -5 12 -1M15 -20q-6 -5 -12 -1" f={GOLD.dunkel} b={1.3} />
      </g>
      <Band x={0} y={-83.4} t="GOLD MASK MUSEUM" g={6.6} s={W} f={PETROL.schatten} b={90} />
      <Portal x={0} b={24} h={44} s={W} auf={s.tief} form="gerade" d={PETROL} /><Stufenfuss x={0} b={98} s={Q} n={3} />
      {/* Banner und Vitrine */}
      {[-67, 67].map((x, i) => <g key={x}><Fl d={re(x - 1, -112, 1.6, 44)} f={EISEN.grund} /><path className="weht" d={`M${x} -110h16v34l-8 -5l-8 5z`} fill={i ? P.ocker.grund : P.rot.grund} /><circle cx={x + 8} cy="-97" r="4.6" fill={i ? P.rot.grund : GOLD.licht} /></g>)}
      <g transform="translate(-114 3)"><Fl d={re(-8, -14, 16, 14)} f={HOLZ.schatten} /><Fl d={re(-7, -30, 14, 16)} f={N.glas} /><Fl d="M-3.4 -16q-2 -6 0 -8.4q3.4 -2 6.8 0q2 2.4 0 8.4z" f={P.terra.grund} /><Fl d={re(-8, -31, 16, 1.6) + re(-8, -15, 16, 1.6)} f={HOLZ.licht} /></g>
      <Mensch x={-130} y={5} hemd={P.rot.licht} hose={P.blau.schatten} haar="zopf" saat={2} /><Mensch x={-84} y={5} hemd={P.ocker.licht} hose={P.petrol.schatten} saat={3} spiegel /><Mensch x={108} y={5} hemd={P.blau.licht} hose={P.holz.schatten} haar="lang" pose="winkt" saat={5} /><g transform="translate(124 2)"><Palme h={86} neig={7} saat={4} /></g>
    </g>
  )
}

/* ---------------- Tigbauan: Kirche mit reich verziertem Portal ---------------- */
export function Tigbauan() {
  const s = KORALLE
  const ranke = (x: number, y: number, h: number) => <g key={`${x}${y}`}><Li d={`M${x} ${y}` + reihe(Math.floor(h / 8), (i) => `q${i % 2 ? 4 : -4} -4 0 -8`).join('')} f={Q.kante} b={1.3} /><Fl d={reihe(Math.floor(h / 8), (i) => blatt(x + (i % 2 ? 2 : -2), y - 4 - i * 8, i % 2 ? 330 : 210, 5, 2.4)).join('')} f={Q.licht} /></g>
  return (
    <g>
      <Boden l={-70} r={128} />
      {/* wuchtiger, freistehender Turm rechts */}
      <Turm x={102} s={s} haube="flach" d={ROT} ecken="quader" stein={7} saat={9} stock={[{ b: 48, h: 46, innen: 'schlitz' }, { b: 44, h: 38, innen: 'dunkel', f: [13, 22] }, { b: 38, h: 34, innen: 'glocke', f: [16, 24] }]} /><g transform="translate(102 -132)"><Fl d="M-14 0v-8h28v8z" f={s.grund} /><Haube x={0} y={-7} b={26} art="zelt" d={ROT} q={Q} h={17} kreuz /></g>
      <Fassade l={-66} r={62} H={86} g={60} form="glocke" s={s} d={ROT} pfeiler={[-64, 53]} stein={7} saat={6}>
        {/* Portalwand im Barock: Säulen, Ranken, Nische mit Heiligem */}
        <Fl d={re(-34, -86, 66, 86)} f={Q.grund} /><Fl d={re(-34, -86, 4, 86)} f={Q.schatten} />
        {[-26, 24].map((x) => <g key={x}>{ranke(x, -48, 32)}{ranke(x, -8, 32)}</g>)}
        {[-34, -18, 15, 31].map((x) => <Saeule key={x} x={x} y={-4} h={44} b={5.4} s={W} />)}{[-34, -18, 15, 31].map((x) => <Saeule key={`o${x}`} x={x} y={-51} h={32} b={4.6} s={W} />)}
        <Balken x={-39} y={-51} b={76} h={4} t={3} s={W} auf={Q.grund} /><Balken x={-39} y={-88} b={76} h={5} t={4} s={W} auf={s.grund} />
        <Fl d="M-9 -54v-20a7.5 7.5 0 0 1 15 0v20z" f={PETROL.schatten} /><Fl d="M-5.4 -54l2 -12q2 -3 4 0l2 12z" f={P.ocker.licht} /><circle cx="-1.4" cy="-69" r="2.4" fill={P.creme.licht} />
        <Portal x={-1.5} b={26} h={41} s={W} auf={Q.grund} d={stufen(P.rot.schatten)} />
        {/* Sonne und Ranken im Giebel */}
        <circle cx="-2" cy="-114" r="11" fill={Q.licht} /><circle cx="-2" cy="-114" r="8" fill={PETROL.grund} /><Fl d={reihe(12, (i) => { const w = (i * Math.PI) / 6; return `M${z(-2 + Math.cos(w - 0.2) * 3)} ${z(-114 + Math.sin(w - 0.2) * 3)}L${z(-2 + Math.cos(w) * 7.4)} ${z(-114 + Math.sin(w) * 7.4)}L${z(-2 + Math.cos(w + 0.2) * 3)} ${z(-114 + Math.sin(w + 0.2) * 3)}z` }).join('')} f={GOLD.licht} />
        <Fl d={reihe(4, (i) => blatt(-16 - i * 5, -106 + i * 4, 200 - i * 6, 8, 3) + blatt(12 + i * 5, -106 + i * 4, 340 + i * 6, 8, 3)).join('')} f={Q.licht} />
        {[-50, 46].map((x) => <g key={x}><Bogen x={x} y={-74} b={11} h={24} s={Q} auf={s.grund} /><Bogen x={x} y={-36} b={11} h={24} s={Q} auf={s.grund} innen="dunkel" /></g>)}
      </Fassade>
      <Kreuz x={-2} y={-146} h={14} /><Fahnen l={[[-60, -80, 5, 18], [54, -80, 5, 22], [84, -44, 5, 14]]} auf={s.grund} o={0.32} />
      {/* Fischreusen aus Bambus zum Trocknen */}
      {[-98, -80].map((x, i) => <g key={x} transform={`translate(${x} 3)`}><Fl d="M-8 0q-3 -14 2 -26h12q5 12 2 26z" f={BAMBUS.grund} /><Li d="M-9 -7h18M-10 -14h20M-8 -21h16M-3 0q-2 -14 0 -26M3 0q2 -14 0 -26" f={BAMBUS.tief} b={0.9} /><Fl d="M-6 -27h12v2h-12z" f={BAMBUS.kante} />{i === 1 && <Fl d="M-5 -4q5 -4 10 0q-5 4 -10 0z" f={P.petrol.licht} />}</g>)}
      <Mensch x={-114} y={5} hemd={P.ocker.licht} hose={P.blau.schatten} haar="hut" saat={2} /><Mensch x={144} y={5} hemd={P.rot.licht} hose={P.petrol.schatten} haar="lang" pose="geht" saat={7} spiegel />
    </g>
  )
}

/* ---------------- Guimbal: gelbe Sandsteinkirche mit Stufengiebel, Turm links ---------------- */
export function Guimbal() {
  const s = stufen(mische(P.ocker.licht, P.creme.grund, 0.18))
  return (
    <g>
      <Boden l={-86} r={92} />
      <Turm x={-62} s={s} haube="zinnen" d={ROT} stein={8} saat={4} ecken="quader" stock={[{ b: 46, h: 50, innen: 'schlitz' }, { b: 42, h: 40, innen: 'glas', f: [12, 24] }, { b: 38, h: 36, innen: 'glocke', f: [16, 26] }, { b: 26, h: 22, innen: 'glocke', f: [10, 15] }]} />
      <Li d="M-62 -168v-16" f={EISEN.grund} b={1.2} /><Fahne x={-61.6} y={-184} g={0.85} />
      <Fassade l={-36} r={78} H={86} g={48} form="stufen" s={s} d={ROT} pfeiler={[-34, -8, 44, 69]} band={46} stein={8} saat={7}>
        {[-0.72, -0.42, 0.42, 0.72].map((t) => <g key={t}><Fl d={re(21 + t * 57 - 3, -86 - (Math.abs(t) > 0.5 ? 23 : 36.5) - 9, 6, 9)} f={Q.grund} /><circle cx={21 + t * 57} cy={-86 - (Math.abs(t) > 0.5 ? 23 : 36.5) - 11} r="3.4" fill={Q.kante} /></g>)}
        <Fl d={spitz(12, -122, 18, 26)} f={Q.licht} /><Fl d={spitz(14, -119, 14, 23)} f={PETROL.schatten} /><Fl d="M17 -97l2.4 -11q1.6 -2.4 3.4 0l2.4 11z" f={N.weiss} />
        {[9, 33].map((x) => <Bogen key={x} x={x} y={-79} b={11} h={25} s={Q} auf={s.grund} />)}{[-19, 60].map((x) => <g key={x}><Bogen x={x} y={-79} b={11} h={25} s={Q} auf={s.grund} /><Bogen x={x} y={-36} b={11} h={23} s={Q} auf={s.grund} innen="dunkel" /></g>)}
        <Portal x={21} b={28} h={38} s={Q} auf={s.grund} />
      </Fassade>
      <Kreuz x={21} y={-134} h={14} />
      <Fahnen l={[[-80, -46, 5, 22], [-30, -82, 4, 16], [66, -82, 5, 20]]} auf={s.grund} o={0.3} /><Fl d={graeser(-46, -34, -96, 6, 3, 0.8)} f={LAUB.grund} />
      <g transform="translate(112 2)"><Palme h={118} neig={12} saat={3} /></g><g transform="translate(126 2)"><Palme h={88} neig={-4} saat={6} /></g>
      <g transform="translate(-100 3)"><Fl d={re(-10, -11, 20, 2)} f={HOLZ.licht} /><Fl d={re(-8, -9, 2, 9) + re(6, -9, 2, 9)} f={HOLZ.schatten} /><Mensch x={-2} y={1} hemd={P.petrol.licht} hose={P.holz.schatten} pose="sitzt" haar="hut" saat={3} /></g>
      <Mensch x={100} y={5} hemd={P.rot.licht} hose={P.blau.schatten} haar="lang" last="schirm" saat={5} />
    </g>
  )
}

/* ---------------- Miag-ao: Festungskirche mit Palmenrelief ---------------- */
export function Miagao() {
  const s = stufen(mische(P.ocker.grund, P.creme.grund, 0.34))
  const r = stufen(mische(P.creme.licht, P.ocker.licht, 0.35))
  return (
    <g>
      <Boden l={-98} r={98} />
      {/* Strebepfeiler wie bei einer Festung */}
      <Fl d="M-104 0L-88 -54V0z" f={s.schatten} /><Fl d="M106 0L90 -54V0z" f={s.licht} />
      <Turm x={-66} s={s} q={r} haube="zelt" d={s} hh={22} stein={7} saat={3} kreuz stock={[{ b: 50, h: 52, innen: 'dunkel', f: [11, 20] }, { b: 48, h: 36, innen: 'glas', f: [11, 20] }, { b: 46, h: 30, innen: 'glocke', f: [13, 21] }, { b: 40, h: 26, innen: 'glocke', f: [12, 18] }]} />
      <Turm x={68} s={s} q={r} haube="zelt" d={s} hh={16} stein={7} saat={8} kreuz stock={[{ b: 50, h: 52, innen: 'dunkel', f: [11, 20] }, { b: 48, h: 36, innen: 'glas', f: [11, 20] }, { b: 44, h: 32, innen: 'glocke', f: [14, 22] }]} />
      <Fl d="M-42 0V-92L1 -146L44 -92V0z" f={s.grund} /><Steine felder={[[-40, -88, 22, 34], [20, -80, 22, 26], [-40, -44, 20, 30], [22, -40, 20, 30]]} saat={6} s={s} bs={7} hs={3.4} dichte={0.55} fuge={0.5} />
      {/* Giebelrelief: Kokospalme, Christophorus, Früchte */}
      <Fl d="M-33 -92L1 -137L35 -92z" f={s.tief} /><Fl d="M-30 -93.4L1.6 -134L33 -93.4z" f={s.schatten} />
      <Li d="M1 -94q-1.6 -14 0.6 -27" f={r.licht} b={2.8} /><Fl d={[205, 235, 262, 285, 310, 336, 180, 0].map((w) => blatt(1.6, -120, w, 13, 4)).join('')} f={r.kante} /><Fl d="M-1.4 -117a2 2 0 1 0 4 0a2 2 0 1 0 -4 0zM2 -115a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z" f={r.grund} />
      <Fl d="M-9 -94q-1 -8 1 -10q-1.6 -4 1.4 -4.4q3 0 1.6 4.4q2 3 1 10z" f={r.licht} /><Li d="M-10.6 -94v-16" f={r.licht} b={1} /><Fl d={reihe(3, (i) => blatt(12 + i * 6, -94, 262 + i * 8, 11 - i * 2.4, 3.6)).join('') + reihe(3, (i) => blatt(-15 - i * 5, -94, 278 - i * 8, 9 - i * 2, 3.4)).join('')} f={r.licht} />
      <Li d="M-46 -90L1 -148.6L48 -90" f={s.tief} b={5} /><Li d="M-46 -92L1 -150.6L48 -92" f={r.kante} b={3.2} />
      <Balken x={-46} y={-93} b={93} h={5} t={4} s={r} auf={s.grund} /><Balken x={-44} y={-52} b={89} h={3.8} t={3.4} s={r} auf={s.grund} />
      {[-42, 34].map((x) => <Pfeiler key={x} x={x} y={-88} b={8.4} h={88} s={r} auf={s.grund} />)}
      {[-23, 25].map((x) => <Bogen key={x} x={x} y={-81} b={11} h={24} s={r} auf={s.grund} />)}<Fl d="M-6 -57v-18a7 7 0 0 1 14 0v18z" f={r.licht} /><Fl d="M-4 -58v-16a5 5 0 0 1 10 0v16z" f={s.dunkel} /><Fl d="M-2 -58l1.6 -11q1.4 -2 2.8 0l1.6 11z" f={r.kante} />
      <Portal x={1} b={30} h={44} s={r} auf={s.grund} />{[-26, 28].map((x) => <g key={x}>{reihe(4, (k) => <Fl key={k} d={blatt(x, -12 - k * 7, 225, 7, 2.8) + blatt(x, -12 - k * 7, 315, 7, 2.8)} f={r.licht} />)}<Fl d={re(x - 0.7, -42, 1.4, 34)} f={r.licht} /></g>)}
      <Kreuz x={1} y={-149} h={13} />
      <Fahnen l={[[-86, -86, 5, 18], [80, -86, 5, 14], [-34, -46, 4, 14], [48, -46, 5, 18]]} auf={s.grund} o={0.32} /><Fl d={graeser(-90, -76, -92, 7, 3, 0.8) + graeser(80, 92, -92, 6, 5, 0.8)} f={LAUB.grund} />
      <Stufenfuss x={1} b={96} s={r} n={3} />
      <Mensch x={-112} y={5} hemd={P.blau.licht} hose={P.petrol.schatten} pose="winkt" haar="kappe" saat={2} /><Mensch x={118} y={5} hemd={P.rot.licht} hose={P.holz.schatten} haar="zopf" last="schirm" saat={5} /><g transform="translate(-124 2)"><Busch b={26} h={16} saat={4} bluete={P.rot.licht} /></g>
    </g>
  )
}

/* ---------------- San Joaquin: Campo Santo mit achteckiger Kapelle und Freitreppe ---------------- */
export function CampoSanto() {
  const s = stufen(mische(P.creme.schatten, P.terra.licht, 0.34))
  return (
    <g>
      <Boden l={-100} r={104} />
      <Fl d="M-104 0Q-60 -30 -30 -42H34Q70 -28 108 0z" f={LAUB.grund} /><Fl d="M-104 0Q-60 -30 -30 -42h8Q-56 -26 -84 0z" f={LAUB.schatten} /><Fl d="M108 0Q70 -28 34 -42h-10Q60 -26 84 0z" f={LAUB.licht} />
      {/* Kapelle: achteckig, Laterne, Kreuz */}
      <Fl d="M-40 -42v-52l16 -7h52l16 7v52z" f={s.grund} /><Fl d="M-40 -42v-52l16 -7v59z" f={s.schatten} /><Fl d="M28 -101l16 7v52h-16z" f={s.licht} /><Steine felder={[[-22, -96, 18, 20], [8, -64, 18, 18], [30, -88, 12, 40]]} saat={5} s={s} bs={6} hs={3} dichte={0.55} fuge={0.5} />
      <Balken x={-44} y={-98} b={92} h={5} t={4} s={W} auf={s.grund} />{[-26, 26].map((x) => <Pfeiler key={x} x={x - 3} y={-94} b={7} h={52} s={W} auf={s.grund} />)}
      <Fl d="M-42 -98q4 -34 44 -40q40 6 44 40z" f={ROT.grund} /><Fl d="M-42 -98q4 -34 44 -40q-20 12 -24 40z" f={ROT.schatten} /><Fl d="M46 -98q-4 -34 -44 -40q24 12 28 40z" f={ROT.licht} /><Li d="M-22 -98q2 -28 24 -40M30 -98q-4 -28 -28 -40" f={ROT.tief} b={0.9} />
      <Fl d={re(-7, -150, 18, 13)} f={W.grund} /><Fl d={re(-7, -150, 5, 13)} f={W.schatten} /><Fl d="M-1 -138v-7a3 3 0 0 1 6 0v7z" f={INNEN_W} /><Haube x={2} y={-149} b={14} art="kuppel" d={ROT} q={W} h={8} kreuz />
      <Portal x={2} y={-42} b={21} h={40} s={W} auf={s.grund} d={stufen(P.petrol.schatten)} />{[-33, 37].map((x) => <Bogen key={x} x={x} y={-82} b={8} h={26} s={W} auf={s.grund} />)}
      {/* lange Treppe mit Wangen, Urnen */}
      <Fl d="M-22 -42h48L44 0h-84z" f={Q.grund} /><Fl d={reihe(9, (i) => re(-23 - i * 2, -41.4 + i * 4.7, 50 + i * 4, 1.5)).join('')} f={Q.kante} /><Fl d={reihe(9, (i) => re(-24 - i * 2, -38.4 + i * 4.7, 52 + i * 4, 1.4)).join('')} f={Q.schatten} />
      <Fl d="M-30 -46h9L-37 0h-13z" f={s.grund} /><Fl d="M-30 -46h9l-1 3h-9z" f={s.kante} /><Fl d="M26 -46h9L54 0H42z" f={s.licht} /><Fl d="M26 -46h9l1 3h-9z" f={s.kante} />
      {[[-44, -2], [-27, -47], [31, -47], [48, -2]].map(([x, y]) => <g key={`${x}${y}`}><Fl d={re(x - 5, y - 12, 10, 12)} f={W.grund} /><Fl d={re(x - 5, y - 12, 3, 12)} f={W.schatten} /><Fl d={re(x - 6, y - 13.6, 12, 2)} f={W.kante} /><Fl d={`M${x - 3} ${y - 13.6}q-3 -5 1 -7h4q4 2 1 7z`} f={Q.licht} /></g>)}
      {/* Friedhofsmauer, weiße Kreuze */}
      {[-104, 60].map((x) => <g key={x}><Wand x={x} y={-22} b={48} h={22} s={s} k={3} stein={6} saat={x + 120} /><Balken x={x - 2} y={-25} b={52} h={4} t={2} s={W} auf={s.grund} /><Fl d={reihe(4, (i) => `M${x + 5 + i * 11} -4v-9a3.4 3.4 0 0 1 6.8 0v9z`).join('')} f={s.tief} /></g>)}
      {[-86, -68, 72, 90].map((x, i) => <g key={x}><Fl d={re(x - 1.2, -44 - (i % 2) * 5, 2.4, 21 + (i % 2) * 5) + re(x - 5, -39 - (i % 2) * 5, 10, 2.2)} f={N.weiss} /></g>)}
      <Fl d={graeser(-42, -28, -96, 6, 2, 0.8) + graeser(36, 48, -96, 6, 7, 0.8)} f={LAUB.grund} /><g transform="translate(-124 0)"><Baum h={96} b={62} saat={7} frucht={N.weiss} /></g>
      <Mensch x={-10} y={-10} hemd={N.weiss} hose={P.blau.schatten} haar="lang" saat={3} /><Mensch x={68} y={5} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="hut" saat={6} spiegel />
    </g>
  )
}

/* ---------------- Jordan: Mangos aus Guimaras ---------------- */
export function JordanMangos() {
  // Carabao-Mango: länglich, leicht gebogen, unten spitz zulaufend, goldgelb mit grünlichem Schimmer am Stiel
  const mango = (x: number, y: number, g: number, w = 0) => (
    <g key={`${x}${y}`} transform={`translate(${x} ${y}) rotate(${w}) scale(${g})`}>
      <Fl d="M-1 -17c7 -1.500 11.500 4 11.500 12c0 9 -5 17.500 -12 21c-3.500 1.700 -5.500 0.500 -6.500 -2.500c-2 -6 -3.500 -11.500 -2.500 -18c1 -7 4.500 -11.500 9.500 -12.500z" f={MANGO.grund} />
      <Fl d="M-1 -17c-5 1 -8.500 5.500 -9.500 12.500c-1 6.500 0.500 12 2.500 18c1 3 3 4.200 6.500 2.500c0.800 -0.400 1.600 -0.900 2.400 -1.500c-5.500 -1.500 -7 -8 -6.400 -15.500c0.500 -7 2 -12 6 -15.900z" f={MANGO.schatten} />
      <Fl d="M4 -14.500c4 2 5 6.500 4.300 11.500c-0.800 5.500 -3.300 10 -6.300 13c1.500 -5 3 -9 3.200 -14c0.200 -4 -0.200 -7.500 -1.200 -10.500z" f={MANGO.licht} />
      <Fl d="M-1 -17c3 -0.600 5.600 0.200 7.500 2c-3 0 -5.500 1.500 -8 3.500c-1.500 1.200 -4 1.500 -5.500 1c1.200 -3.500 3.300 -5.900 6 -6.500z" f={P.gruen.licht} o={0.6} />
      <Fl d="M5.500 -11c1.600 1.500 1.800 4 1.300 6.200c-1.200 -0.200 -1.800 -3.700 -1.300 -6.200z" f={MANGO.kante} />
      <Fl d="M-4 2a0.700 0.700 0 1 0 1.400 0a0.700 0.700 0 1 0 -1.400 0zM-1 8a0.600 0.600 0 1 0 1.200 0a0.600 0.600 0 1 0 -1.200 0zM1 -4a0.600 0.600 0 1 0 1.200 0a0.600 0.600 0 1 0 -1.200 0zM-6 -5a0.600 0.600 0 1 0 1.200 0a0.600 0.600 0 1 0 -1.200 0z" f={MANGO.tief} o={0.7} />
      <Li d="M0 -16.500q0.500 -3.500 2.500 -6" f={HOLZ.schatten} b={1.6} /><Fl d={blatt(1.500, -20, 338, 15, 4.4) + blatt(1.500, -20, 205, 11, 3.6)} f={LAUB.grund} /><Fl d={blatt(2, -20.500, 336, 13, 1.6)} f={LAUB.licht} />
    </g>
  )
  return (
    <g>
      <g transform="translate(-62 0)"><Mangobaum b={128} saat={3} /></g><g transform="translate(88 0)"><Mangobaum b={124} saat={7} /></g><g transform="translate(14 0)"><Baumrunde h={148} b={128} saat={5} frucht={P.ocker.licht} /></g>
      <Boden l={-104} r={112} />
      {/* großer Festbogen mit Riesenmango */}
      <Fl d={re(-58, -96, 11, 96) + re(66, -96, 11, 96)} f={BAMBUS.grund} /><Fl d={re(-58, -96, 3.4, 96) + re(66, -96, 3.4, 96)} f={BAMBUS.schatten} /><Fl d={reihe(7, (i) => re(-59, -90 + i * 13, 13, 2) + re(65, -90 + i * 13, 13, 2)).join('')} f={BAMBUS.kante} />
      <Fl d="M-66 -94Q10 -126 84 -94v18Q10 -106 -66 -76z" f={P.gruen.schatten} /><Fl d="M-66 -94Q10 -126 84 -94v2.4Q10 -123 -66 -91.6z" f={P.gruen.licht} />
      {mango(13, -132, 1.55, 14)}{mango(-60, -108, 0.82, -10)}{mango(-49, -104, 0.66, 14)}{mango(80, -108, 0.82, 16)}{mango(69, -104, 0.66, -12)}
      <Fl d={reihe(12, (i) => blatt(-60 + i * 12.6, -80 - 14 * (1 - ((i - 5.5) / 6) ** 2), 80 + (i % 3) * 14, 13, 4)).join('')} f={LAUB.grund} />
      <Band x={10} y={-104} t="MANGO COUNTRY" g={9} s={stufen(P.gruen.schatten)} />
      <g transform="translate(-92 4)"><Obststand frucht="mango" saat={2} /></g><g transform="translate(106 4)"><Obststand frucht="mango" saat={5} name="SWEET" /></g>
      {/* Kisten voller Mangos */}
      {[[-34, 4], [-14, 4], [-24, -9], [42, 4]].map(([x, y]) => <g key={`${x}${y}`} transform={`translate(${x} ${y})`}><Fl d={reihe(4, (i) => `M${-9 + i * 4.4} -11a2.6 3 0 0 1 5.2 0v2h-5.2z`).join('')} f={P.ocker.licht} /><Fl d={re(-10, -11, 20, 11)} f={HOLZ.licht} /><Fl d={re(-10, -7.8, 20, 1) + re(-10, -4, 20, 1)} f={HOLZ.schatten} /></g>)}
      <Mensch x={26} y={5} hemd={P.rot.licht} hose={P.petrol.schatten} haar="hut" last="korb" saat={4} /><Mensch x={60} y={5} hemd={P.blau.licht} hose={P.holz.schatten} haar="zopf" pose="winkt" saat={7} />
    </g>
  )
}

/* ---------------- Buenavista: Roca Encantada, Sommerhaus auf dem Felsen ---------------- */
export function RocaEncantada() {
  const s = stufen(ton(P.creme.licht, 0, 0.7))
  return (
    <g>
      <Boden l={-112} r={118} o={0.18} />
      {/* Felskuppe aus gestapelten Blöcken; der Fuß steckt in Erde und Gebüsch */}
      <Felsblock x={6} y={-14} b={150} h={38} saat={2} s={FELS_HELL} moos={0} /><Felsblock x={-62} y={-20} b={74} h={34} saat={3} s={FELS_HELL} moos={0.3} /><Felsblock x={76} y={-16} b={70} h={36} saat={8} s={FELS_HELL} moos={0.35} />
      <Felsblock x={-18} y={-4} b={84} h={48} saat={5} s={FELS_HELL} moos={0.25} /><Felsblock x={44} y={-3} b={78} h={49} saat={11} s={FELS_HELL} moos={0.3} />
      <Felsblock x={-88} y={3} b={62} h={33} saat={14} s={FELS_HELL} moos={0.7} /><Felsblock x={-42} y={5} b={56} h={27} saat={17} s={FELS_HELL} moos={0.6} /><Felsblock x={14} y={6} b={64} h={25} saat={21} s={FELS_HELL} moos={0.7} /><Felsblock x={66} y={6} b={48} h={24} saat={24} s={FELS_HELL} moos={0.5} /><Felsblock x={112} y={4} b={44} h={28} saat={27} s={FELS_HELL} moos={0.7} />
      {/* Terrassenmauer mit Bögen */}
      <Wand x={-66} y={-78} b={140} h={34} s={KORALLE} k={5} stein={7} saat={4} /><Fl d={reihe(5, (i) => `M${-56 + i * 26} -46v-13a8 8 0 0 1 16 0v13z`).join('')} f={KORALLE.tief} /><Fl d={reihe(5, (i) => `M${-53.6 + i * 26} -46v-12.6a6.8 6.8 0 0 1 13.6 0v12.6z`).join('')} f={INNEN} /><Balken x={-70} y={-81} b={148} h={4.4} t={4} s={s} auf={KORALLE.grund} /><Baluster x={-68} y={-90} b={144} h={9} s={s} schritt={4.4} />
      {/* Pavillon mit rotem Walmdach und Dachreiter */}
      <Fl d={re(-42, -124, 92, 44)} f={mische(P.petrol.licht, P.creme.licht, 0.5)} /><Fl d={reihe(6, (i) => re(-38 + i * 15, -117, 11, 26)).join('')} f={INNEN_W} /><Fl d={reihe(6, (i) => re(-38 + i * 15, -117, 11, 7)).join('')} f={N.glasS} /><Fl d={reihe(3, (i) => re(-38 + i * 30, -110, 5, 19)).join('')} f={P.rot.licht} />
      {reihe(7, (i) => <Saeule key={i} x={-42 + i * 15.3} y={-81} h={43} b={4.2} s={s} />)}<Baluster x={-44} y={-91} b={96} h={9} s={s} schritt={3.6} />
      <Fl d="M-60 -122L-26 -146H34L68 -122v4H-60z" f={ROT.grund} /><Fl d="M-60 -122L-26 -146h9L-34 -122z" f={ROT.schatten} /><Fl d="M34 -146L68 -122H48L26 -146z" f={ROT.licht} /><Fl d="M-60 -122.6h128v2.2h-128z" f={ROT.kante} />
      <Fl d={re(-14, -162, 36, 17)} f={s.grund} /><Fl d={reihe(4, (i) => re(-11 + i * 8, -159, 6, 11)).join('')} f={N.glasS} /><Haube x={4} y={-161} b={38} art="zelt" d={ROT} q={s} h={19} /><Li d="M4 -179v-13" f={EISEN.grund} b={1.1} /><Fahne x={4.4} y={-192} g={0.85} />
      {/* Treppe: drei Läufe am Fels entlang, Absätze auf gemauerten Pfeilern, unten eine Steinplatte am Weg */}
      {([[86, -52, 26, 34], [46, -27, 22, 24]] as const).map(([x, y, b, h], i) => <g key={x}><Fl d={re(x + 2, y, b - 4, h)} f={KORALLE.grund} /><Steine felder={[[x + 2, y + 4, b - 4, h - 4]]} saat={i + 3} s={KORALLE} bs={6} hs={3.2} dichte={0.85} fuge={0.5} /><Fl d={re(x + 2, y, 4, h)} f={KORALLE.schatten} /><Fl d={`M${x + b / 2 - 5} ${y + h}v${-h * 0.45}a5 5 0 0 1 10 0v${h * 0.45}z`} f={KORALLE.tief} /></g>)}
      {([[68, -80, 92, -52], [90, -52, 64, -27], [50, -27, 24, 3]] as const).map(([x0, y0, x1, y1], i) => {
        const n = Math.round((y1 - y0) / 3.6)
        const [dx, dy] = [(x1 - x0) / n, (y1 - y0) / n]
        const v = Math.sign(dx)
        const pfosten = [0.12, 0.5, 0.88].map((q) => [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q])
        return (
          <g key={i}>
            <Fl d={`M${x0 - 3} ${y0 + 7}L${x1 - 3} ${y1 + 7}v5L${x0 - 3} ${y0 + 14}z`} f={FELS_HELL.tief} o={0.45} />
            <Fl d={`M${x0} ${y0}` + reihe(n, () => `h${z(dx)}v${z(dy)}`).join('') + `v3.500L${z(x0 - v * 1)} ${y0 + 8}z`} f={Q.grund} />
            <Fl d={reihe(n, (k) => re(Math.min(x0 + k * dx, x0 + (k + 1) * dx), y0 + k * dy, Math.abs(dx), 1.300)).join('')} f={Q.kante} />
            <Fl d={`M${x0} ${y0 + 5}L${x1} ${y1 + 1.500}v2.500L${z(x0 - v * 1)} ${y0 + 9}z`} f={Q.schatten} />
            <Li d={pfosten.map(([x, y]) => `M${z(x)} ${z(y)}v-12`).join('') + `M${x0} ${y0 - 12}L${x1} ${y1 - 12}M${x0} ${y0 - 6.500}L${x1} ${y1 - 6.500}`} f={N.weiss} b={1.200} />
          </g>
        )
      })}
      {([[84, -52, 30], [44, -27, 26], [8, 3, 24]] as const).map(([x, y, b], i) => <g key={x}><Fl d={re(x, y, b, 4)} f={Q.grund} /><Fl d={re(x, y, b, 1.500)} f={Q.kante} /><Fl d={re(x, y + 3, b, 1.400)} f={Q.schatten} />{i < 2 && <Li d={i ? `M${x} ${y - 12}v12M${x} ${y - 12}h5M${x} ${y - 6.500}h5` : `M${x + b} ${y - 12}v12M${x + b} ${y - 12}h-24M${x + b} ${y - 6.500}h-24M${x + b / 2 + 2} ${y - 12}v12`} f={N.weiss} b={1.200} />}</g>)}
      <Mensch x={74} y={-37} g={0.92} hemd={P.gruen.licht} hose={P.blau.schatten} haar="hut" pose="geht" saat={4} spiegel />
      <Mensch x={-52} y={-80} hemd={P.ocker.licht} hose={P.blau.schatten} haar="lang" pose="winkt" saat={3} /><Mensch x={50} y={-80} hemd={P.rot.licht} hose={P.petrol.schatten} saat={5} />
      <Farn x={-66} y={-24} g={1} saat={3} v={-0.4} /><Farn x={-14} y={-20} g={1.1} saat={5} /><Farn x={122} y={-20} g={0.9} saat={8} v={0.4} /><Farn x={-104} y={-22} g={0.9} saat={9} v={-0.5} />
      <g transform="translate(-82 -29)"><Busch b={30} h={13} saat={3} /></g><g transform="translate(-2 -20)"><Busch b={24} h={11} saat={4} bluete={P.rot.licht} /></g>
      <g transform="translate(-112 5)"><Busch b={36} h={17} saat={7} s={LAUB_WARM} /></g><g transform="translate(-26 9)"><Busch b={26} h={10} saat={9} /></g><g transform="translate(132 5)"><Busch b={34} h={17} saat={6} /></g><g transform="translate(58 9)"><Busch b={24} h={10} saat={12} s={LAUB_WARM} /></g>
      <Fl d={graeser(-126, 140, 7, 7, 4, 0.5)} f={LAUB.schatten} /><Fl d={graeser(-120, 136, 9, 5, 8, 0.4)} f={LAUB.licht} />
      <g transform="translate(-101 -27)"><Palme h={84} neig={-13} saat={4} /><Wurzeln b={24} h={14} saat={4} /></g>
    </g>
  )
}

/* ---------------- Nueva Valencia: Ruine des Leuchtturms von Guisi auf dem Hügel ---------------- */
export function GuisiLeuchtturm() {
  const s = stufen(mische(P.creme.grund, P.terra.licht, 0.16))
  return (
    <g>
      <Boden l={-120} r={120} o={0.16} />
      <Fl d="M-128 2Q-70 -18 -40 -46Q0 -62 44 -48Q80 -24 132 2z" f={LAUB.grund} /><Fl d="M-128 2Q-70 -18 -40 -46Q-20 -54 0 -56Q-44 -34 -70 2z" f={LAUB.schatten} /><Fl d="M132 2Q80 -24 44 -48q30 24 34 50z" f={LAUB.licht} />
      <Fl d={reihe(16, (i) => graeser(-112 + i * 14.6, -100 + i * 14.6, -5 - 38 * Math.exp(-(((i - 7.5) / 4.4) ** 2)), 8, i, 0.7)).join('')} f={LAUB.kante} />
      <Fl d="M12 8q9 -4 5 -6q-6 -18 14 -26q12 -8 3 -26h13q12 20 -2 31q-13 8 -3 21q4 18 -4 38z" f={mische(GRAS_WEG.schatten, LAUB.schatten, 0.45)} /><Fl d="M14 8q8 -4 5 -6q-6 -18 14 -26q12 -8 2 -26h9q12 20 -2 30q-13 8 -3 22q4 18 -4 38z" f={GRAS_WEG.grund} /><Fl d="M18 8q7 -4 6 -6q-5 -16 11 -23q-5 9 -2 23q2 20 -5 38z" f={GRAS_WEG.licht} /><Fl d={reihe(14, (i) => re(17 + zufall(i) * 13, -4 + i * 3.1, 2, 0.9)).join('')} f={GRAS_WEG.schatten} /><Fl d={reihe(7, (i) => graeser(i % 2 ? 6 : 31, i % 2 ? 12 : 38, 2 + i * 6, 5, i, 1)).join('')} f={LAUB.schatten} />
      <Fl d={reihe(13, (i) => graeser(-34 + i * 11, -24 + i * 11, -4 - (i % 4) * 8, 6, i + 5, 0.6)).join('')} f={LAUB.schatten} /><Fl d={reihe(9, (i) => graeser(-26 + i * 14, -18 + i * 14, -9 - (i % 3) * 9, 5, i + 9, 0.6)).join('')} f={LAUB.licht} /><g transform="translate(-14 1)"><Busch b={22} h={10} saat={5} /></g><g transform="translate(96 2)"><Busch b={34} h={15} saat={7} s={LAUB_WARM} /></g><Farn x={4} y={-10} g={0.8} saat={4} />
      {/* Ruine des Wärterhauses: steht waagerecht auf einem Felssockel am Hang */}
      <Felsblock x={-92} y={3} b={44} h={24} saat={6} s={FELS_HELL} moos={0.7} /><Felsblock x={-58} y={-1} b={66} h={33} saat={3} s={FELS_HELL} moos={0.5} />
      <Fl d="M-84 -27v-37h4v-5h5v-3h7v4h5v7h5v4h7v-5h6v-8h5v6h4v37z" f={ZIEGEL.grund} /><Fl d="M-84 -27v-37h4v-5h3v42z" f={ZIEGEL.schatten} /><Fl d="M-40 -65v-5h4v6h0.800v37h-4.800z" f={ZIEGEL.licht} />
      <Fl d="M-80 -69h5v-3h7v1.400h-6v3h-5v5h-5v-1.400h4zM-63 -61h5v4h7v-5h6v1.400h-5v5h-9v-4h-4zM-45 -70h5v1.400h-5z" f={ZIEGEL.kante} />
      <Steine felder={[[-76, -66, 10, 38], [-60, -55, 8, 26], [-46, -60, 7, 32]]} saat={6} s={ZIEGEL} bs={5} hs={2.4} dichte={0.6} fuge={0.5} />
      <Fl d="M-74 -34v-13a5.500 5.500 0 0 1 11 0v13zM-54 -27v-17a5 5 0 0 1 10 0v17z" f={ZIEGEL.tief} /><Fl d="M-72.600 -34v-12.600a4.600 4.600 0 0 1 9.200 0v12.600zM-52.800 -27v-16.600a4.200 4.200 0 0 1 8.400 0v16.600z" f={mische(LAUB.schatten, N.glas, 0.3)} /><Fl d={re(-75, -34, 13, 1.8)} f={ZIEGEL.kante} />
      <Fl d="M-90 -26l5 -4l6 1l3 4zM-66 -25l3 -3h5l2 3zM-42 -25l4 -4l6 2l1 3z" f={ZIEGEL.schatten} />
      <Fl d={graeser(-82, -66, -70, 6, 5, 0.8) + graeser(-58, -48, -56, 5, 8, 0.8) + graeser(-90, -32, -25, 6, 9, 0.5)} f={LAUB.licht} /><Fl d={blatt(-80, -64, 95, 17, 4) + blatt(-76, -62, 82, 13, 4) + blatt(-41, -62, 96, 15, 3.6)} f={LAUB.schatten} />
      {/* Turm, leicht konisch, mit Galerie und offener Laterne */}
      <Fl d="M-22 -52L-13 -160h32L28 -52z" f={s.grund} /><Fl d="M-22 -52L-13 -160h9L-8 -52z" f={s.schatten} /><Fl d="M28 -52L19 -160h-6L18 -52z" f={s.licht} />
      <Fl d="M-19.6 -80h45.4l0.8 9h-47zM-16 -124h38l0.8 9h-39.6z" f={ROT.licht} o={0.85} />
      <Steine felder={[[-6, -152, 16, 18], [2, -110, 16, 18], [-12, -70, 20, 14]]} saat={3} s={ZIEGEL} bs={4.4} hs={2.2} dichte={0.75} fuge={0.4} />
      {[-140, -102].map((y) => <Bogen key={y} x={3} y={y} b={8} h={15} s={Q} auf={s.grund} innen="dunkel" />)}<Portal x={3} y={-53} b={15} h={25} s={Q} auf={s.grund} />
      <Balken x={-20} y={-165} b={46} h={6} t={4} s={Q} auf={s.grund} /><Li d={reihe(8, (i) => `M${-18 + i * 6} -165v-9`).join('') + 'M-19 -174h44'} f={EISEN.licht} b={1.2} />
      <Li d="M-9 -166v-24M3 -166v-26M15 -166v-24" f={EISEN.grund} b={2} /><Fl d="M-14 -189h34L3 -204z" f={EISEN.licht} /><Fl d="M3 -204L20 -189h-9z" f={EISEN.kante} /><circle cx="3" cy="-178" r="5" fill={P.ocker.licht} /><circle cx="3" cy="-178" r="3" fill={LAMPE} />
      <Fl d={graeser(-18, -8, -164, 8, 4, 0.9) + graeser(14, 22, -120, 7, 8, 0.8)} f={LAUB.grund} /><Fahnen l={[[-10, -154, 4, 20], [14, -98, 4, 16]]} auf={s.grund} o={0.34} />
      <g transform="translate(-116 4)"><Busch b={30} h={15} saat={8} /></g><g transform="translate(92 -10)"><Palme h={92} neig={16} saat={5} /></g><g transform="translate(66 -26)"><Busch b={30} h={14} saat={6} bluete={P.rot.licht} /></g>
      <Mensch x={42} y={-29} g={0.92} hemd={P.rot.licht} hose={P.blau.schatten} haar="kappe" pose="geht" saat={3} /><Mensch x={26} y={8} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="lang" pose="geht" saat={5} />
    </g>
  )
}
