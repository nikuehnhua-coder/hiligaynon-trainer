// Zehn weitere Schulen, jede nur einmal am Weg: Oberschule, altes Steinhaus, Inselkindergarten, Lesehalle, Maskenwerkstatt,
// zwei Klassenhäuser mit Laubengang, Bergschule, Mangrovenschule, Containerschule, Glockenschule.
import { mische, N, P, ton } from '../farben'
import { Balken, BAMBUS, BETON, Capiz, EISEN, Fl, HOLZ, INNEN, INNEN_W, LAMPE, Li, re, reihe, stufen, Topf, z } from '../bauten/teile'
import { Band, Boden, Dreieck, Glas, Glocke, Portal, Saeule, Stufenfuss, Uhr, Wand } from './bauteile-wz'
import { Bambuszaun, Baumrunde } from './dorfleben'
import { Busch, Mensch, Palme } from './natur'
import { Blechdach, Flagge, Nipadach } from './provinz'
import { FAHRZEUG_GROESSE, Tricycle } from './tricycle'
import { Container, GOLD, Q, ROT } from './wahrzeichen'
import { Mangrove } from './ufer'

const C = stufen(ton(P.creme.licht, 0, 0.7))
export const Kind = ({ x, y = 5, i = 0, pose = 'steht', spiegel }: { x: number; y?: number; i?: number; pose?: 'steht' | 'geht' | 'winkt' | 'sitzt'; spiegel?: boolean }) => (
  <Mensch x={x} y={y} g={0.74 + (i % 3) * 0.05} hemd={N.weiss} hose={i % 2 ? P.blau.schatten : P.rot.schatten} haar={(['kurz', 'zopf', 'lang', 'kappe'] as const)[i % 4]} pose={pose} last={pose === 'geht' && i % 2 === 0 ? 'tasche' : undefined} saat={i} spiegel={spiegel} />
)

/** Dreistöckige Oberschule mit bemaltem Mittelrisalit und Basketballkorb davor */
export function Oberschule() {
  const [s, k] = [stufen(mische(P.gruen.licht, P.creme.grund, 0.45)), stufen(P.gruen.schatten)]
  return (
    <g>
      <Boden l={-104} r={104} />
      {[-100, 28].map((x, q) => (
        <g key={x}>
          <Wand x={x} y={-104} b={72} h={104} s={s} />
          {reihe(3, (r) => <g key={r}><Fl d={re(x + 5, -28 - r * 33, 62, 17)} f={C.licht} />{reihe(3, (i) => <g key={i}><Fl d={re(x + 7 + i * 20, -26.6 - r * 33, 18, 14)} f={(i + r + q) % 3 === 1 ? INNEN_W : N.glasS} /><Fl d={reihe(3, (j) => re(x + 7 + i * 20, -24.6 - r * 33 + j * 4.4, 18, 1.2)).join('')} f={C.licht} /></g>)}<Fl d={re(x + 3, -11 - r * 33, 66, 2.4)} f={k.licht} /><Fl d={re(x + 3, -8.6 - r * 33, 66, 1)} f={s.tief} /></g>)}
          <Balken x={x - 3} y={-108} b={78} h={5} t={4} s={C} auf={s.grund} />
        </g>
      ))}
      <Wand x={-32} y={-126} b={64} h={126} s={C} k={6} />
      <Fl d={re(-24, -106, 48, 56)} f={k.grund} />
      {/* Wandbild: Fackel und Buch */}
      <Fl d={reihe(9, (i) => { const w = Math.PI * (1 + i / 8); return `M0 -72L${z(Math.cos(w - 0.08) * 30)} ${z(-72 + Math.sin(w - 0.08) * 30)}L${z(Math.cos(w + 0.08) * 30)} ${z(-72 + Math.sin(w + 0.08) * 30)}z` }).join('')} f={k.licht} />
      <Fl d="M-3 -58l-3 -18h12l-3 18z" f={GOLD.grund} /><Fl d="M-7 -78h14v3h-14z" f={GOLD.kante} /><Fl d="M0 -99q9 11 6 18q-2 4 -6 4q-5 0 -6 -5q-1 -6 6 -17z" f={P.rot.licht} /><Fl d="M0.4 -91q5 6 3 11q-1 2.6 -3.4 2.6q-3 0 -3 -3.6q0 -4 3.4 -10z" f={GOLD.kante} />
      <Fl d="M0 -52q-9 -6 -19 -2v-7q10 -3 19 2q9 -5 19 -2v7q-10 -4 -19 2z" f={N.weiss} />
      <Balken x={-36} y={-130} b={72} h={5.6} t={4} s={k} auf={C.grund} /><Uhr x={0} y={-117} r={7} s={k} wann={[9, 10]} />
      <Band x={0} y={-48} t="NATIONAL HIGH" g={6.6} s={stufen(P.rot.grund)} auf={C.grund} /><Portal x={0} b={32} h={33} s={k} auf={C.grund} form="gerade" d={k} />
      <g transform="translate(112 4)"><Li d="M0 0V-52l-9 -7" f={EISEN.grund} b={2.6} /><Fl d={re(-17, -72, 5, 22)} f={N.weiss} /><Fl d={re(-17, -64, 1.6, 9)} f={P.rot.grund} /><Li d="M-17 -54h-9" f={P.rot.licht} b={1.6} /><Li d="M-25 -53l2 9h5l1 -9M-22 -53l1 9" f={N.weiss} b={0.7} /></g>
      <Kind x={92} i={0} pose="winkt" /><circle cx="86" cy="-32" r="3.2" fill={P.terra.grund} /><Kind x={74} i={3} /><Kind x={-60} i={2} pose="geht" /><Kind x={-74} i={1} pose="geht" />
      <Li d={reihe(9, (i) => `M${-126 + i * 3} 2v-12`).join('') + 'M-128 -8h28M-128 -3h28'} f={k.licht} b={1.1} />
    </g>
  )
}

/** Alte Escuela: Steinsockel, Holzgeschoss mit Muschelfenstern, weit ausladendes Walmdach, Außentreppe */
export function Escuela() {
  const [h, d] = [stufen(ton(P.holz.licht, -0.02, 0.9)), stufen(P.terra.schatten)]
  return (
    <g>
      <Boden l={-100} r={128} />
      <Wand x={-96} y={-44} b={192} h={44} s={Q} k={7} stein={8} saat={5} />
      {[-76, -44, 40, 72].map((x, i) => <g key={x}><Fl d={re(x - 8, -34, 16, 22)} f={Q.licht} /><Fl d={re(x - 6, -32, 12, 19)} f={i % 2 ? INNEN_W : INNEN} /><Li d={`M${x - 2} -32v19M${x + 2} -32v19M${x - 6} -23h12`} f={EISEN.grund} b={0.9} /></g>)}
      <Portal x={-2} b={34} h={36} s={C} auf={Q.grund} />
      <Fl d={re(-104, -92, 208, 46)} f={h.grund} /><Fl d={re(-104, -92, 6, 46)} f={h.schatten} /><Fl d={re(99, -92, 5, 46)} f={h.licht} />
      {reihe(7, (i) => <g key={i}><Fl d={re(-99 + i * 28.6, -87, 24, 22)} f={h.tief} /><Capiz x={-98 + i * 28.6} y={-86} b={i === 2 || i === 5 ? 10 : 22} h={20} nx={i === 2 || i === 5 ? 3 : 6} ny={5} s={C} saat={i} luecken={0.05} />{(i === 2 || i === 5) && <><Fl d={re(-88 + i * 28.6, -86, 12, 20)} f={INNEN_W} /><Kind x={-81 + i * 28.6} y={-60} i={i} /></>}<Fl d={re(-99 + i * 28.6, -65, 24, 15)} f={h.schatten} /><Fl d={reihe(5, (j) => re(-97 + i * 28.6 + j * 4.6, -63.6, 2.4, 12)).join('')} f={h.licht} /></g>)}
      <Fl d={reihe(8, (i) => re(-103.6 + i * 28.6, -92, 4, 46)).join('')} f={h.licht} />
      <Balken x={-107} y={-48} b={214} h={4} t={4} s={h} auf={Q.grund} />
      <g transform="translate(0 -92)"><Blechdach b={236} h={42} first={62} s={d} saat={4} rost={0.1} wb={208} /></g>
      <Fl d="M-30 -92L0 -126L30 -92z" f={h.licht} /><Li d="M-33 -91L0 -128L33 -91" f={d.kante} b={3} /><circle cx="0" cy="-104" r="7" fill={d.schatten} /><circle cx="0" cy="-104" r="5" fill={INNEN_W} /><Li d="M0 -109v10M-5 -104h10" f={C.kante} b={1} />
      <Band x={0} y={-58} t="ACADEMY 1896" g={6.4} s={stufen(P.rot.schatten)} />
      {/* Außentreppe rechts */}
      <Fl d="M96 -46h10L132 0H96z" f={Q.grund} /><Fl d={reihe(8, (i) => re(104 + i * 3.2, -46 + i * 5.8, 4, 1.4)).join('')} f={Q.kante} /><Li d="M104 -60L132 -12M104 -60v14M118 -36v14M132 -12v12" f={h.licht} b={2} /><Kind x={117} y={-20} i={2} spiegel />
      {[-86, 86].map((x, i) => <g key={x} transform={`translate(${x} 2)`}><Busch b={26} h={12} saat={i + 4} bluete={i ? P.ocker.licht : P.rot.licht} /></g>)}
      <Kind x={-58} i={1} pose="geht" /><Kind x={-112} i={3} pose="winkt" />
    </g>
  )
}

/** Inselkindergarten: runde Hütten mit Kegeldach, Holzboot als Klettergerüst */
export function Inselkinder() {
  const rund = (x: number, b: number, h: number, f: string, saat: number) => {
    const s = stufen(f)
    return (
      <g transform={`translate(${x} 0)`}>
        <Fl d={re(-b / 2, -h, b, h)} f={s.grund} /><Fl d={re(-b / 2, -h, b * 0.22, h)} f={s.schatten} /><Fl d={re(b * 0.28, -h, b * 0.22, h)} f={s.licht} />
        <Fl d={reihe(5, (i) => `M${z(-b / 2 + i * (b / 5))} -7q${z(b / 10)} -6 ${z(b / 5)} 0v7h${z(-b / 5)}z`).join('')} f={P.blau.licht} />
        {[-0.3, 0.3].map((q, i) => <g key={q}><circle cx={b * q} cy={-h * 0.56} r={b * 0.1} fill={C.licht} /><circle cx={b * q} cy={-h * 0.56} r={b * 0.075} fill={i ? INNEN_W : N.glasS} /></g>)}
        <Portal x={0} b={b * 0.22} h={h * 0.72} s={C} auf={s.grund} d={stufen(P.rot.grund)} />
        <g transform={`translate(0 ${-h})`}><Nipadach b={b * 1.36} h={b * 0.62} first={5} saat={saat} frisch wb={b} /></g>
        <Fl d={`M-3 ${z(-h - b * 0.62)}l3 -9l3 9z`} f={P.rot.grund} />
      </g>
    )
  }
  return (
    <g>
      <Boden l={-104} r={96} o={0.18} />
      {rund(62, 56, 34, mische(P.rot.licht, P.creme.licht, 0.35), 5)}{rund(-26, 92, 42, mische(P.petrol.licht, P.creme.licht, 0.3), 2)}
      <Li d="M22 -40q14 9 26 2" f={HOLZ.schatten} b={0.8} />{reihe(4, (i) => <Fl key={i} d={`M${22 + i * 6} ${-38 + (i % 3)}h4l-2 6z`} f={[P.ocker.licht, P.rot.licht, N.weiss, P.blau.licht][i]} />)}
      <Band x={-26} y={-52} t="ISLAND KINDERGARTEN" g={6} s={stufen(P.blau.schatten)} />
      {/* Boot zum Klettern */}
      <g transform="translate(-112 4)"><Fl d="M-32 -20h62q-4 20 -16 20h-30q-12 0 -16 -20z" f={P.rot.grund} /><Fl d="M-32 -20h62l-1 4h-60z" f={P.ocker.licht} /><Fl d="M-26 -8h50l-4 5h-42z" f={P.rot.schatten} />{[-14, 0, 14].map((x) => <circle key={x} cx={x} cy="-10.6" r="3" fill={P.ocker.licht} />)}<Li d="M-2 -20v-44" f={HOLZ.grund} b={2.2} /><Fl d="M1 -62q19 12 20 36h-20z" f={N.weiss} /><Fl d="M1 -46q13 1 17.6 6q1.6 4 2 7h-19.6z" f={P.petrol.licht} /><Fl d="M-5 -58q-13 14 -15 32h15z" f={P.ocker.licht} /><Kind x={-18} y={-16} i={3} pose="winkt" /><Kind x={13} y={-16} i={1} /></g>
      <Fl d={reihe(5, (i) => `M${98 + i * 9} 3v-12l2.6 -4l2.6 4v12z`).join('')} f={P.ocker.licht} /><Fl d={re(96, -7, 46, 1.6)} f={HOLZ.licht} />
      <Kind x={26} i={2} pose="geht" /><Kind x={36} i={5} /><Mensch x={14} y={5} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="lang" pose="winkt" saat={3} />
      <g transform="translate(128 0)"><Palme h={104} neig={9} saat={4} /></g>
    </g>
  )
}

/** Lesehalle im Art-déco-Stil: gestufte Mitte, hohe Fensterbahnen, Leserelief */
export function Lesehalle() {
  const [s, k] = [stufen(mische(P.ocker.licht, P.creme.grund, 0.45)), stufen(P.rot.schatten)]
  return (
    <g>
      <Boden l={-108} r={108} />
      <Fl d="M-104 0v-52q0 -14 16 -14h176q16 0 16 14V0z" f={s.grund} /><Fl d="M-104 0v-52q0 -14 16 -14h6q-14 2 -14 14V0z" f={s.schatten} /><Fl d="M104 0v-52q0 -14 -16 -14h-5q14 2 14 14V0z" f={s.licht} />
      <Fl d={re(-104, -57, 208, 2) + re(-104, -53, 208, 2)} f={k.licht} />
      {[-94, 44].map((x) => <g key={x}>{reihe(3, (i) => <Glas key={i} x={x + i * 17.4} y={-46} b={13} h={33} s={C} nx={2} ny={4} warm={i === 1} auf={s.grund} />)}</g>)}
      <Wand x={-40} y={-104} b={80} h={104} s={s} k={5} /><Wand x={-28} y={-120} b={56} h={120} s={C} k={4} /><Wand x={-16} y={-134} b={32} h={134} s={s} k={3} />
      {[-34, -22, 18, 30].map((x) => <Fl key={x} d={re(x, Math.abs(x) > 26 ? -98 : -114, 3.6, Math.abs(x) > 26 ? 60 : 76)} f={k.licht} />)}
      <Fl d={re(-42, -106, 14, 3) + re(28, -106, 14, 3) + re(-30, -122, 14, 3) + re(16, -122, 14, 3) + re(-18, -137, 36, 4)} f={k.grund} /><Fl d={re(-18, -137, 36, 1)} f={k.kante} />
      {/* Relief: lesende Figur */}
      <Fl d={re(-12, -126, 24, 52)} f={k.grund} /><Fl d={reihe(7, (i) => { const w = Math.PI * (1.1 + i * 0.133); return `M0 -100L${z(Math.cos(w - 0.07) * 24)} ${z(-100 + Math.sin(w - 0.07) * 24)}L${z(Math.cos(w + 0.07) * 24)} ${z(-100 + Math.sin(w + 0.07) * 24)}z` }).join('')} f={k.licht} /><circle cx="0" cy="-104" r="5" fill={GOLD.licht} /><Fl d="M-8 -76q0 -20 8 -22q8 2 8 22z" f={GOLD.licht} /><Fl d="M0 -84q-5 -3 -10 -1v-7q5 -2 10 1q5 -3 10 -1v7q-5 -2 -10 1z" f={N.weiss} />
      <Band x={0} y={-68} t="PUBLIC LIBRARY" g={7} s={k} auf={C.grund} /><Portal x={0} b={34} h={48} s={k} auf={C.grund} form="gerade" />
      <Fl d="M-32 -54h64v5h-64z" f={C.grund} /><Fl d="M-32 -54h64v1.4h-64z" f={C.kante} /><Fl d="M-32 -49h64l-3 3h-64z" f={s.tief} o={0.5} />
      <Stufenfuss x={0} b={74} s={Q} n={2} />
      {[-118, 122].map((x, i) => <g key={x} transform={`translate(${x} 3)`}><Fl d="M-13 0v-9h26v9z" f={Q.grund} /><Fl d="M-14 -10h28v2h-28z" f={Q.kante} /><g transform="translate(0 -9)"><Busch b={26} h={15} saat={i + 7} bluete={P.rot.licht} /></g></g>)}
      <Kind x={-70} i={1} pose="sitzt" /><Kind x={-52} i={2} pose="geht" /><Kind x={82} i={3} />
    </g>
  )
}

/** Maskenwerkstatt: offener Pavillon, an der Wand trocknen große lachende Masken */
export function Maskenschule() {
  const maske = (x: number, y: number, g: number, f: string, h: string, i: number) => {
    const s = stufen(f)
    return (
      <g key={i} transform={`translate(${x} ${y}) scale(${g})`}>
        <Fl d={reihe(9, (k) => { const w = Math.PI * (1.04 + k * 0.115); return `M${z(Math.cos(w - 0.14) * 11)} ${z(-3 + Math.sin(w - 0.14) * 11)}L${z(Math.cos(w) * (k % 2 ? 21 : 26))} ${z(-3 + Math.sin(w) * (k % 2 ? 21 : 26))}L${z(Math.cos(w + 0.14) * 11)} ${z(-3 + Math.sin(w + 0.14) * 11)}z` }).join('')} f={h} />
        <Fl d="M-12 -8q12 -9 24 0q2 14 -5 20q-7 5 -14 0q-7 -6 -5 -20z" f={s.licht} /><Fl d="M-12 -8q4 -3 8 -4.4q-3 14 2 26q-3 0 -5 -1.6q-7 -6 -5 -20z" f={s.schatten} />
        <Fl d="M-9 -3q4 -5 8 0q-4 -2 -8 0zM1 -3q4 -5 8 0q-4 -2 -8 0z" f={N.dunkel} /><Fl d="M-8 3q8 5 16 0q-1 8 -8 8q-7 0 -8 -8z" f={P.rot.schatten} /><Fl d="M-6.6 4.4q6.6 3 13.2 0l-0.8 2q-5.8 2.4 -11.6 0z" f={N.weiss} /><Fl d="M-10.6 1.6a2 2 0 1 0 4 0a2 2 0 1 0 -4 0zM6.6 1.6a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z" f={P.rot.licht} />
      </g>
    )
  }
  const k = stufen(P.petrol.grund)
  return (
    <g>
      <Boden l={-100} r={100} />
      <Fl d={re(-90, -70, 180, 70)} f={mische(P.creme.grund, P.ocker.licht, 0.3)} /><Fl d={re(-90, -70, 180, 12)} f={P.creme.schatten} />
      {[[-66, -34, P.ocker.licht, P.rot.licht], [-22, -36, P.petrol.licht, P.ocker.licht], [22, -36, P.rot.licht, P.petrol.licht], [66, -34, P.blau.licht, P.ocker.licht]].map(([x, y, f, h], i) => maske(+x, +y, 0.98, String(f), String(h), i))}
      <Fl d={re(-90, -9, 180, 9)} f={k.schatten} />
      {[-88, -44, 0, 44, 88].map((x) => <Saeule key={x} x={x} y={0} h={70} b={6} s={k} />)}
      <Fl d={re(-98, -76, 196, 8)} f={k.grund} /><Fl d={re(-98, -76, 196, 1.6)} f={k.kante} /><Fl d={reihe(25, (i) => `M${-98 + i * 7.84} -68h7.84l-3.92 6z`).join('')} f={P.ocker.licht} /><Fl d={reihe(12, (i) => `M${-90.2 + i * 15.68} -68h7.84l-3.92 6z`).join('')} f={P.rot.licht} />
      <Fl d="M-104 -76Q-46 -86 0 -118Q46 -86 104 -76z" f={ROT.grund} /><Fl d="M-104 -76Q-46 -86 0 -118Q-26 -88 -44 -76z" f={ROT.schatten} /><Fl d="M104 -76Q46 -86 0 -118Q30 -90 60 -76z" f={ROT.licht} /><Fl d="M-104 -77.4h208v2.4h-208z" f={ROT.kante} />
      {maske(0, -96, 0.72, P.ocker.licht, P.petrol.licht, 9)}
      <Band x={0} y={-85} t="MASK WORKSHOP" g={6.6} s={k} />
      {/* Werkbank mit Farbtöpfen, Federn */}
      <g transform="translate(-114 4)"><Fl d={re(-20, -14, 40, 2.4)} f={HOLZ.licht} /><Fl d={re(-17, -12, 2.4, 12) + re(14, -12, 2.4, 12)} f={HOLZ.schatten} />{[P.rot.licht, P.ocker.licht, P.petrol.licht].map((f, i) => <g key={f}><Fl d={re(-16 + i * 8, -19, 6, 5)} f={f} /><Fl d={re(-16 + i * 8, -19, 6, 1.2)} f={N.weiss} /></g>)}{maske(13, -20, 0.42, N.weiss, P.creme.schatten, 11)}</g>
      <Kind x={-138} i={1} /><Kind x={-90} i={2} pose="winkt" /><Kind x={104} i={3} pose="geht" /><g transform="translate(122 3)"><Topf x={0} y={0} g={1.5} art="schwert" bluete={P.rot.licht} saat={3} /></g>
    </g>
  )
}

/** Zwei Klassenhäuser am Fluss, dazwischen ein überdachter Gang mit Schulglocke */
export function Laubengang() {
  const haus = (x: number, f: string, d: string, i: number) => {
    const [s, k] = [stufen(f), stufen(d)]
    return (
      <g transform={`translate(${x} 0)`}>
        <Fl d={re(-34, -8, 68, 8)} f={BETON.schatten} /><Fl d={re(-34, -8, 68, 1.4)} f={BETON.kante} />
        <Fl d={re(-32, -50, 64, 42)} f={s.grund} /><Fl d={reihe(8, (j) => re(-32, -46 + j * 4.6, 64, 0.8)).join('')} f={s.schatten} /><Fl d={re(-32, -50, 4, 42)} f={s.schatten} /><Fl d={re(29, -50, 3, 42)} f={s.licht} />
        <Fl d="M-38 -49L0 -86L38 -49z" f={s.licht} /><Fl d="M-38 -49L0 -86v8L-28 -49z" f={s.schatten} /><Li d="M-43 -46L0 -88L43 -46" f={k.tief} b={5.4} /><Li d="M-43 -47.6L0 -89.6L43 -47.6" f={k.licht} b={3.6} />
        <circle cx="0" cy="-64" r="7" fill={C.licht} /><circle cx="0" cy="-64" r="5.2" fill={i ? INNEN_W : N.glasS} /><Li d="M0 -69v10M-5 -64h10" f={C.kante} b={1} />
        <Glas x={-27} y={-41} b={17} h={20} s={C} nx={2} ny={3} warm={i === 1} auf={s.grund} /><Glas x={10} y={-41} b={17} h={20} s={C} nx={2} ny={3} warm={i === 0} auf={s.grund} /><Portal x={0} y={-8} b={12} h={29} s={C} auf={s.grund} form="gerade" d={k} />
        {[-18.5, 18.5].map((q) => <Topf key={q} x={q} y={-20.6} g={0.5} bluete={q > 0 ? P.rot.licht : P.ocker.licht} saat={i} />)}
      </g>
    )
  }
  return (
    <g>
      <Boden l={-118} r={118} />
      {haus(-80, mische(P.blau.licht, P.creme.grund, 0.25), P.rot.grund, 0)}{haus(80, mische(P.ocker.licht, P.creme.licht, 0.3), P.petrol.grund, 1)}
      <Fl d={re(-46, -8, 92, 8)} f={BETON.schatten} /><Fl d={re(-46, -8, 92, 1.4)} f={BETON.kante} />
      {[-40, -14, 14, 40].map((x) => <Fl key={x} d={re(x - 1.6, -44, 3.2, 36)} f={C.licht} />)}<Li d="M-40 -22h26M14 -22h26M-40 -15h26M14 -15h26" f={C.schatten} b={1.4} />
      <Fl d="M-50 -44L0 -56L50 -44v5L0 -51L-50 -39z" f={P.terra.grund} /><Fl d="M-50 -44L0 -56L50 -44v1.4L0 -54.6L-50 -42.6z" f={P.terra.licht} />
      <Li d="M-11 -53v-36M11 -53v-36" f={C.licht} b={3} /><Fl d="M-18 -88L0 -101L18 -88z" f={P.terra.grund} /><Fl d="M0 -101L18 -88h-9z" f={P.terra.licht} /><Glocke x={0} y={-84} g={1} />
      <Band x={0} y={-39} t="RIVERSIDE SCHOOL" g={5.6} s={stufen(P.blau.schatten)} />
      <g transform="translate(134 0)"><Flagge x={0} h={78} /></g>
      <Kind x={-4} y={-6} i={2} pose="winkt" /><Kind x={-26} i={0} pose="geht" /><Kind x={-126} i={1} /><Kind x={-138} i={3} spiegel /><Kind x={52} i={4} pose="geht" /><g transform="translate(-52 3)"><Busch b={20} h={11} saat={3} bluete={N.weiss} /></g><g transform="translate(118 3)"><Busch b={22} h={12} saat={5} bluete={P.rot.licht} /></g>
    </g>
  )
}

/** Bergschule: Terrassenmauer, Holzhaus mit steilem Dach, Baumhaus-Klasse daneben */
export function Bergschule() {
  const [h, d] = [stufen(ton(P.holz.licht, 0.02, 0.9)), stufen(P.gruen.schatten)]
  return (
    <g>
      <Boden l={-110} r={112} />
      <Fl d="M-108 0v-20l8 -4h146l8 4V0z" f={Q.grund} /><Fl d={reihe(4, (r) => reihe(14, (i) => { const x = -106 + i * 11.4 + (r % 2) * 5; return x > 44 ? '' : `M${z(x)} ${-20 + r * 5}h${8 + (i % 3)}v3.6h${-8 - (i % 3)}z` }).join('')).join('')} f={Q.licht} /><Fl d={re(-108, -21, 162, 1.6)} f={Q.kante} />
      <Fl d="M-44 0v-20h26V0z" f={Q.schatten} /><Fl d={reihe(5, (i) => re(-46 - i, -20 + i * 4, 30 + i * 2, 4)).join('')} f={Q.licht} /><Fl d={reihe(5, (i) => re(-46 - i, -20 + i * 4, 30 + i * 2, 1.1)).join('')} f={Q.kante} />
      <Fl d={re(-86, -58, 112, 37)} f={h.grund} /><Fl d={reihe(9, (i) => re(-86, -56 + i * 4, 112, 0.9)).join('')} f={h.schatten} /><Fl d={re(-86, -58, 5, 37)} f={h.schatten} /><Fl d={reihe(9, (i) => `M-88 ${-56 + i * 4}a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0zM24.4 ${-56 + i * 4}a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0z`).join('')} f={h.licht} />
      {[-76, -4].map((x, i) => <g key={x}><Glas x={x} y={-50} b={24} h={18} s={C} nx={3} ny={2} warm={i === 0} auf={h.grund} /><Fl d={re(x - 1, -31, 26, 4)} f={d.grund} /><Fl d={reihe(6, (k) => `M${x + 1 + k * 4} -31a2 2 0 0 1 4 0z`).join('')} f={k3(i)} /></g>)}
      <Portal x={-31} y={-21} b={16} h={30} s={C} auf={h.grund} form="gerade" d={d} />
      <Fl d="M-98 -56L-62 -106H2L38 -56z" f={d.grund} /><Fl d="M-98 -56L-62 -106h12L-72 -56z" f={d.schatten} /><Fl d="M2 -106L38 -56H20L-8 -106z" f={d.licht} /><Fl d={reihe(7, (r) => { const t = (r + 0.6) / 7.4; const [a, e] = [-98 + 36 * t, 38 - 36 * t]; return reihe(Math.floor((e - a) / 7), (i) => `M${z(a + i * 7 + (r % 2) * 3)} ${z(-56 - 50 * t)}q2.6 2.6 5.2 0z`).join('') }).join('')} f={d.tief} o={0.6} /><Fl d={re(-64, -108, 68, 3) + re(-99, -57, 138, 2)} f={d.kante} />
      <Fl d={re(-78, -112, 9, 26)} f={Q.grund} /><Fl d={re(-78, -112, 3, 26)} f={Q.schatten} /><Fl d={re(-80, -114, 13, 3)} f={Q.kante} />
      <Band x={-30} y={-74} t="MOUNTAIN SCHOOL" g={6.4} s={stufen(P.rot.schatten)} />
      {/* Baumhaus */}
      <g transform="translate(96 0)"><Baumrunde h={128} b={104} saat={6} /></g>
      <Fl d={re(74, -46, 46, 3)} f={HOLZ.licht} /><Fl d={re(78, -68, 32, 22)} f={BAMBUS.grund} /><Fl d={reihe(8, (i) => re(78 + i * 4, -68, 1, 22)).join('')} f={BAMBUS.schatten} /><Fl d={re(86, -62, 14, 10)} f={INNEN_W} /><Kind x={93} y={-44} i={1} pose="winkt" /><Fl d="M72 -66L94 -82L116 -66z" f={HOLZ.schatten} /><Fl d="M94 -82L116 -66h-10z" f={HOLZ.licht} /><Li d="M78 -46V0M85 -46V0" f={HOLZ.schatten} b={1.6} /><Li d={reihe(7, (i) => `M78 ${-6 - i * 6}h7`).join('')} f={HOLZ.licht} b={1.4} />
      <Kind x={62} i={2} /><Kind x={-84} y={-20} i={3} pose="geht" /><Kind x={-60} i={0} pose="geht" /><g transform="translate(-122 3)"><Bambuszaun x0={-16} x1={14} saat={4} kreuz /></g>
    </g>
  )
}
const k3 = (i: number) => (i ? P.ocker.licht : P.rot.licht)

/** Mangrovenschule: Klassenplattform auf Stelzen mit Aussichtsturm und Hängebrücke */
export function Mangrovenschule() {
  const s = stufen(mische(P.petrol.licht, P.creme.licht, 0.4))
  return (
    <g>
      <Boden l={-100} r={110} o={0.16} />
      <Fl d="M-110 0q8 -9 40 -8h130q38 0 48 8z" f={mische(P.petrol.licht, P.creme.grund, 0.3)} o={0.6} />
      <g transform="translate(-104 2)"><Mangrove saat={3} g={1.1} /></g><g transform="translate(4 3)"><Mangrove saat={5} g={0.7} /></g>
      <Fl d={reihe(6, (i) => re(-80 + i * 19, -28, 3.6, 28)).join('')} f={HOLZ.schatten} /><Li d="M-78 -2l19 -24M-21 -2l-19 -24M-2 -26l19 24" f={HOLZ.grund} b={1.3} />
      <Fl d={re(-88, -31, 114, 4)} f={HOLZ.licht} /><Fl d={re(-88, -27.6, 114, 1.4)} f={HOLZ.tief} />
      <Fl d={re(-78, -66, 92, 35)} f={s.grund} /><Fl d={reihe(9, (i) => re(-78 + i * 10.4, -66, 1, 35)).join('')} f={s.schatten} /><Fl d={re(-78, -66, 5, 35)} f={s.schatten} />
      {[-64, -30].map((x, i) => <g key={x}><Fl d={re(x, -60, 24, 18)} f={C.licht} /><Fl d={re(x + 1.6, -58.4, 20.8, 15)} f={i ? INNEN_W : INNEN} />{i === 0 && <Kind x={x + 12} y={-37} i={2} />}<Li d={`M${x + 8} -58v15M${x + 16} -58v15`} f={C.kante} b={1} /></g>)}
      <Portal x={4} y={-31} b={13} h={28} s={C} auf={s.grund} form="gerade" d={stufen(P.blau.grund)} />
      <g transform="translate(-32 -66)"><Nipadach b={128} h={38} first={36} saat={7} wb={92} /></g>
      <Band x={-32} y={-76} t="MANGROVE SCHOOL" g={6} s={stufen(P.blau.schatten)} />
      <Li d="M-88 -42h12M-88 -42v11M14 -42h12M26 -42v11" f={HOLZ.licht} b={1.6} />
      {/* Hängebrücke zum Turm */}
      <path d="M26 -31q18 12 38 -13" fill="none" stroke={HOLZ.licht} strokeWidth="3" /><path d="M26 -42q18 12 38 -14" fill="none" stroke={HOLZ.schatten} strokeWidth="0.9" /><Li d="M34 -36.6v9M42 -35.4v9M50 -39v9" f={HOLZ.schatten} b={0.7} />
      <Li d="M64 0L70 -92M104 0L98 -92" f={HOLZ.grund} b={3.4} /><Li d="M66 -8L102 -40M102 -8L66 -40M68 -44L100 -78M100 -44L68 -78" f={HOLZ.schatten} b={1.3} />
      <Fl d={re(60, -46, 48, 3.4) + re(60, -88, 48, 3.4)} f={HOLZ.licht} /><Fl d={re(62, -100, 44, 2) + reihe(7, (i) => re(63 + i * 6.8, -99, 1.3, 12)).join('')} f={HOLZ.kante} /><Li d="M66 -88v-30M102 -88v-30" f={HOLZ.schatten} b={2} />
      <Kind x={77} y={-88} i={1} pose="winkt" /><Kind x={91} y={-88} i={4} /><g transform="translate(84 -116)"><Nipadach b={60} h={24} first={6} saat={3} wb={36} frisch /></g>
      <Li d="M74 0V-44M82 0V-44" f={HOLZ.licht} b={1.4} /><Li d={reihe(7, (i) => `M74 ${-5 - i * 6}h8`).join('')} f={HOLZ.licht} b={1.2} />
      <Kind x={-50} i={0} pose="geht" /><Mensch x={-34} y={5} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="hut" pose="winkt" saat={2} /><g transform="translate(124 3)"><Mangrove saat={8} g={0.85} /></g>
    </g>
  )
}

/** Technische Schule aus gestapelten, bunten Schiffscontainern mit Dachterrasse */
export function Containerschule() {
  return (
    <g>
      <Boden l={-104} r={104} />
      {([[-96, 0, 84, P.petrol.grund, 3], [-8, 0, 100, P.ocker.grund, 5], [-68, -36, 92, P.rot.grund, 7], [28, -36, 58, P.blau.grund, 9], [-20, -72, 66, P.gruen.grund, 11]] as const).map(([x, y, b, f, i]) => (
        <g key={i}>
          <Container x={x} y={y} b={b} f={f} saat={i} h={35} />
          {reihe(Math.floor(b / 28), (k) => <g key={k}><Glas x={x + 7 + k * 28} y={y - 27} b={19} h={16} s={C} nx={3} ny={1} warm={(k + i) % 3 === 0} />{(k + i) % 2 === 0 && <Fl d={`M${x + 5 + k * 28} ${y - 28}h23l3 5h-23z`} f={N.weiss} />}</g>)}
        </g>
      ))}
      <Portal x={-22} b={17} h={31} s={C} auf={P.petrol.schatten} form="gerade" d={stufen(P.rot.grund)} />
      {/* Treppe außen, Geländer, Dachgarten */}
      <Li d="M94 0L60 -36" f={EISEN.licht} b={3} /><Li d={reihe(6, (i) => `M${91 - i * 5.6} ${-4 - i * 6}h7`).join('')} f={EISEN.kante} b={1.4} /><Li d="M98 -12L64 -48" f={N.weiss} b={1.4} />
      <Li d="M-68 -72v-11h48M48 -72v-11h38v11M-56 -83v11M-44 -83v11M-32 -83v11M60 -83v11M72 -83v11" f={N.weiss} b={1.3} />
      <Kind x={-50} y={-71} i={1} pose="winkt" /><Kind x={-38} y={-71} i={2} /><Topf x={56} y={-72} g={1} art="schwert" saat={3} /><Topf x={76} y={-72} g={0.9} bluete={P.rot.licht} saat={5} /><Kind x={66} y={-71} i={3} />
      <Fl d="M-24 -109l4 -14h58l-4 14z" f={P.blau.schatten} /><Li d="M-22 -116h58M-8 -123l-4 14M8 -123l-4 14M24 -123l-4 14" f={P.blau.licht} b={0.8} />
      <Band x={13} y={-97} t="TECH SCHOOL" g={7} s={stufen(P.rot.schatten)} />
      <g transform="translate(-120 6)"><g transform={`scale(${FAHRZEUG_GROESSE})`}><Tricycle saat={5} fahrer={false} gast={false} /></g></g><Kind x={-72} i={0} pose="geht" /><Kind x={110} i={2} pose="geht" spiegel /><g transform="translate(124 4)"><circle cx="0" cy="-5" r="6" fill={P.terra.grund} /><circle cx="0" cy="-5" r="2" fill={INNEN} /><Fl d={re(-7, -5, 14, 5)} f={HOLZ.schatten} /></g>
    </g>
  )
}

/** Glockenschule in Capiz: weiße Schule mit großen Muschelfenstern, davor ein Glockenstuhl */
export function Glockenschule() {
  const [s, k] = [C, stufen(P.petrol.grund)]
  return (
    <g>
      <Boden l={-104} r={104} />
      <Wand x={-98} y={-52} b={148} h={52} s={s} /><Fl d={re(-98, -9, 148, 9)} f={k.grund} /><Fl d={re(-98, -9, 148, 1.2)} f={k.kante} />
      {reihe(4, (i) => { const x = -91 + i * 37; return i === 2 ? null : <g key={i}><Fl d={re(x, -43, 30, 29)} f={HOLZ.grund} /><Capiz x={x + 1.6} y={-41.4} b={i === 1 ? 13 : 26.8} h={26} nx={i === 1 ? 4 : 8} ny={7} s={stufen(N.weiss)} saat={i + 2} luecken={0.04} />{i === 1 && <><Fl d={re(x + 14.6, -41.4, 14, 26)} f={INNEN_W} /><circle cx={x + 21} cy="-35" r="2" fill={LAMPE} /><Kind x={x + 21} y={-11} i={2} /></>}<Fl d={re(x - 1.4, -14.4, 32.8, 2)} f={HOLZ.kante} /></g> })}
      <Portal x={-2} b={18} h={37} s={k} auf={s.grund} d={k} />
      <g transform="translate(-24 -52)"><Blechdach b={170} h={34} first={52} s={k} saat={5} rost={0.12} wb={148} /></g>
      <Dreieck x={-2} y={-51} b={44} h={24} s={s} /><circle cx="-2" cy="-60" r="4" fill={GOLD.grund} />
      <Band x={-58} y={-63} t="BELL TOWN SCHOOL" g={5.8} s={stufen(P.rot.schatten)} />
      {/* Glockenstuhl */}
      <Fl d="M64 0h56l-5 -9H69z" f={Q.grund} /><Fl d="M69 -9h46v1.6h-46z" f={Q.kante} />
      <Fl d={re(71, -78, 5, 69) + re(108, -78, 5, 69)} f={HOLZ.grund} /><Fl d={re(74.6, -78, 1.4, 69) + re(111.6, -78, 1.4, 69)} f={HOLZ.kante} /><Fl d={re(66, -80, 52, 5)} f={HOLZ.licht} /><Li d="M76 -62l12 -13M108 -62l-12 -13" f={HOLZ.schatten} b={2} />
      <g transform="translate(92 -86)"><Nipadach b={72} h={28} first={8} saat={6} frisch wb={44} /></g>
      <Glocke x={92} y={-70} g={2.1} /><Li d="M92 -36v16" f={BAMBUS.licht} b={1.4} />
      <Kind x={96} y={-8} i={1} pose="winkt" /><Kind x={-40} i={3} pose="geht" /><Kind x={-54} i={0} pose="geht" /><Kind x={-112} i={2} /><g transform="translate(56 3)"><Busch b={24} h={13} saat={4} bluete={P.rot.licht} /></g><g transform="translate(-124 2)"><Busch b={28} h={18} saat={8} bluete={P.ocker.licht} /></g>
    </g>
  )
}
