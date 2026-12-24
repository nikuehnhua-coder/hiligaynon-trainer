// Zehn weitere Schulen, jede nur einmal am Weg: Oberschule, altes Steinhaus, Inselkindergarten, Lesehalle, Maskenwerkstatt,
// Flussschule auf Pfeilern, Bergschule, Mangrovenschule, Containerschule, Glockenschule.
import { mische, N, P, ton } from '../farben'
import { Balken, BAMBUS, BETON, blattAuf, BLECH, Capiz, EISEN, Fl, HOLZ, INNEN, INNEN_W, LAMPE, Li, re, reihe, Steine, stufen, Topf, z } from '../bauten/teile'
import { Band, Boden, Dreieck, Glas, Glocke, Portal, Saeule, Stufenfuss, Uhr, Wand } from './bauteile-wz'
import { Baumrunde } from './dorfleben'
import { Watt } from './flusslauf'
import { Busch, LAUB, Mensch, Palme } from './natur'
import { Blechdach, Flagge, Nipadach } from './provinz'
import { Fahrrad } from './strasse'
import { Container, GOLD, Q, ROT } from './wahrzeichen'
import { NurTag } from './spaet'
import { Mangrove } from './ufer'

const C = stufen(ton(P.creme.licht, 0, 0.7))
export const Kind = ({ x, y = 5, i = 0, pose = 'steht', spiegel, halb }: { halb?: boolean; x: number; y?: number; i?: number; pose?: 'steht' | 'geht' | 'winkt' | 'sitzt'; spiegel?: boolean }) => (
  <NurTag><Mensch x={x} y={y} g={0.74 + (i % 3) * 0.05} hemd={N.weiss} hose={i % 2 ? P.blau.schatten : P.rot.schatten} haar={(['kurz', 'zopf', 'lang', 'kappe'] as const)[i % 4]} pose={pose} last={pose === 'geht' && i % 2 === 0 ? 'tasche' : undefined} saat={i} spiegel={spiegel} halb={halb} /></NurTag>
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
      <Kind x={74} i={3} /><Kind x={-60} i={2} pose="geht" /><Kind x={-74} i={1} pose="geht" />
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
      <g transform="translate(128 0)"><Palme h={104} neig={9} saat={4} /></g>
      <Fl d={re(94, -8, 50, 1.6) + re(94, -2.6, 50, 1.6)} f={HOLZ.schatten} />{reihe(7, (i) => <g key={i}><Fl d={`M${95 + i * 7} 4v-15l2.4 -4l2.4 4v15z`} f={[P.ocker.licht, P.rot.licht, P.petrol.licht][i % 3]} /><Fl d={`M${95 + i * 7} 4v-15l2.4 -4v19z`} f={[P.ocker.grund, P.rot.grund, P.petrol.grund][i % 3]} o={0.5} /></g>)}
      <Kind x={26} i={2} pose="geht" /><Kind x={36} i={5} /><Mensch x={14} y={5} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="lang" pose="winkt" saat={3} />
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
      <NurTag><Kind x={-138} i={1} /><Kind x={-90} i={2} pose="winkt" /><Kind x={104} i={3} pose="geht" /></NurTag>{[-81, -27, 27, 81].map((x) => <circle key={x} cx={x} cy="-53" r="1.900" fill={LAMPE} />)}<g transform="translate(122 3)"><Topf x={0} y={0} g={1.5} art="schwert" bluete={P.rot.licht} saat={3} /></g>
    </g>
  )
}

/** Schule am Fluss: hoch auf Betonpfeilern über dem Hochwasser, umlaufende Veranda, breites Walmdach; darunter das Schulboot */
export function Laubengang() {
  const [w, d, g] = [stufen(mische(P.ocker.licht, P.creme.licht, 0.45)), stufen(P.blau.grund), stufen(P.petrol.grund)]
  const F = -26 // Fußboden: hoch über dem Hochwasser
  return (
    <g>
      <Boden l={-126} r={120} />
      {/* offenes Untergeschoss: Betonpfeiler, Bänke, das Schulboot für die Regenzeit */}
      <Fl d={re(-112, F, 224, 26)} f={INNEN} o={0.42} />
      <g transform="translate(62 -6)"><Fl d="M-34 -6q9 3 34 3t34 -3q-5 9 -13 9h-42q-8 0 -13 -9z" f={P.rot.grund} /><Fl d="M-34 -6q9 3 34 3t34 -3l-1.200 2.400q-8 2.600 -32.800 2.600t-32.800 -2.600z" f={P.rot.licht} /><Fl d={re(-22, 2, 4, 4) + re(18, 2, 4, 4)} f={HOLZ.schatten} /></g>
      <Fl d={re(-92, -9, 44, 2.2) + re(-88, -7, 2.4, 7) + re(-54, -7, 2.4, 7)} f={HOLZ.licht} /><Kind x={-80} y={-1} i={3} pose="sitzt" /><Kind x={-64} y={-1} i={0} pose="sitzt" spiegel />
      {reihe(9, (i) => <g key={i}><Fl d={re(-112 + i * 27, F, 6, 27)} f={BETON.grund} /><Fl d={re(-112 + i * 27, F, 1.8, 27)} f={BETON.schatten} /><Fl d={re(-107.4 + i * 27, F, 1.4, 27) + re(-113.6 + i * 27, -2, 9, 3)} f={BETON.licht} /></g>)}
      {/* Pegellatte am Eckpfeiler */}
      <Fl d={re(-112, F + 1, 4, 24)} f={N.weiss} /><Fl d={reihe(4, (i) => re(-112, F + 3 + i * 6, 4, 2.6)).join('')} f={P.rot.grund} />
      {/* Klassenzimmer hinter der Veranda */}
      <Wand x={-104} y={-62} b={208} h={36} s={w} /><Fl d={re(-104, F - 11, 208, 11)} f={g.licht} /><Fl d={re(-104, F - 11, 208, 1.200)} f={g.kante} />
      {[-94, -62, 34, 66].map((x, i) => <g key={x}><Fl d={re(x - 1.6, -57, 29, 20)} f={HOLZ.schatten} /><Fl d={re(x, -55.6, 25.8, 17)} f={i === 1 ? INNEN_W : N.glasS} />{i === 1 && <><circle cx={x + 7} cy="-52" r="1.8" fill={LAMPE} /><Kind x={x + 17} y={-29.700} i={2} halb /></>}{i !== 1 && <Fl d={reihe(6, (q) => re(x, -55 + q * 2.8, 25.8, 1.500)).join('')} f={N.glas} />}<Fl d={re(x + 12, -55.6, 1.6, 17)} f={HOLZ.licht} /><Fl d={re(x - 2.6, -37, 31, 2)} f={HOLZ.kante} /></g>)}
      <Portal x={-22} y={F} b={14} h={29} s={C} auf={w.grund} form="gerade" d={g} /><Portal x={22} y={F} b={14} h={29} s={C} auf={w.grund} form="gerade" d={g} />
      <g transform="translate(-8.500 -53)"><Fl d="M0 0h17v13h-17z" f={HOLZ.schatten} /><Fl d="M1.200 1.200h14.600v10.600h-14.600z" f={P.gruen.schatten} /><Li d="M3.500 4.500h8M3.500 7h10M3.500 9.500h6" f={N.weiss} b={0.7} /></g>
      {/* Veranda: Boden, Geländer, Pfosten */}
      <Fl d={re(-116, F - 1, 232, 4)} f={HOLZ.licht} /><Fl d={re(-116, F + 2.6, 232, 1.800)} f={HOLZ.tief} />
      <Fl d={re(-114, F - 13, 100, 1.8) + re(14, F - 13, 100, 1.8)} f={C.licht} /><Fl d={reihe(15, (i) => re(-113 + i * 7, F - 12, 1.300, 11)).join('') + reihe(15, (i) => re(14.6 + i * 7, F - 12, 1.300, 11)).join('')} f={C.grund} />
      {[-114, -81, -48, -15, 12, 45, 78, 111].map((x) => <g key={x}><Fl d={re(x, -66, 3.4, 40)} f={C.licht} /><Fl d={re(x, -66, 1, 40)} f={C.schatten} /></g>)}
      <Kind x={-36} y={F} i={1} pose="winkt" /><Kind x={58} y={F} i={4} /><Kind x={70} y={F} i={2} spiegel />
      {/* breites Walmdach mit Lüftungsaufsatz */}
      <g transform="translate(0 -64)"><Blechdach b={254} h={30} first={92} s={d} saat={4} rost={0.14} wb={224} /></g>
      <Fl d={re(-66, -101, 132, 8)} f={INNEN} o={0.7} /><Fl d={reihe(17, (i) => re(-64 + i * 8, -101, 1.6, 8)).join('')} f={C.schatten} /><g transform="translate(0 -100)"><Blechdach b={152} h={15} first={58} s={d} saat={9} rost={0.1} wb={130} /></g>
      <Band x={0} y={-79} t="RIVERSIDE SCHOOL" g={6.4} s={stufen(P.rot.schatten)} />
      {/* Treppe in der Mitte */}
      <Fl d={reihe(7, (i) => re(-15 - i * 1.1, F + 1 + i * 3.8, 30 + i * 2.2, 4)).join('')} f={BETON.grund} /><Fl d={reihe(7, (i) => re(-15 - i * 1.1, F + 1 + i * 3.8, 30 + i * 2.2, 1.200)).join('')} f={BETON.kante} /><Li d={`M-15 ${F - 12}L-23 -11V1M15 ${F - 12}L23 -11V1`} f={C.licht} b={1.8} />
      {/* Glocke am Pfosten, Fahne */}
      <Li d="M-128 0v-40h12M-128 -32l8 -8" f={HOLZ.grund} b={2.6} /><Glocke x={-118} y={-36} g={0.7} /><g transform="translate(140 0)"><Flagge x={0} h={86} /></g>
      <Kind x={4} y={-8} i={2} pose="geht" /><Kind x={36} i={0} pose="geht" /><Kind x={-140} i={1} /><g transform="translate(-40 4)"><Busch b={20} h={10} saat={3} bluete={P.ocker.licht} /></g><g transform="translate(118 4)"><Busch b={24} h={13} saat={5} bluete={P.rot.licht} /></g>
    </g>
  )
}

/** Bergschule: Feldsteinterrasse, Klassenzimmer aus Bambusgeflecht mit Blechdach, Regentonne, Baumhaus-Klasse daneben */
export function Bergschule() {
  const [w, d] = [stufen(mische(P.gruen.licht, P.creme.licht, 0.5)), stufen(P.rot.grund)]
  // geflochtene Bambuswand (Sawali): versetzte Rauten in zwei Tönen
  const flecht = (x: number, y: number, b: number, h: number) => reihe(Math.floor(h / 3), (r) => reihe(Math.floor(b / 6), (i) => `M${z(x + i * 6 + (r % 2) * 3)} ${z(y + r * 3)}h3l-1 2.600h-3z`).join('')).join('')
  // Klappläden, mit einem Stab offen gehalten
  const fenster = (x: number, warm: boolean, wer?: number) => <g key={x}><Fl d={re(x - 1.4, -55, 25.8, 18)} f={HOLZ.schatten} /><Fl d={re(x, -53.6, 23, 15.4)} f={warm ? INNEN_W : INNEN} />{warm && <circle cx={x + 6} cy="-50" r="1.700" fill={LAMPE} />}{wer !== undefined && <Kind x={x + 15} y={z(-38.200 + 10.600 * (0.74 + (wer % 3) * 0.05))} i={wer} halb />}<Li d={`M${x + 11.5} -53.600v15.400`} f={HOLZ.licht} b={1.2} /><Fl d={re(x - 2.6, -38.2, 28.2, 2)} f={HOLZ.kante} /><Fl d={`M${x - 1.4} -55h25.800l3 9.500h-31.800z`} f={BAMBUS.grund} /><Fl d={reihe(6, (i) => `M${z(x + 1 + i * 4.300)} -55h1l${z((i - 2.5) * 0.9)} 9.500h-1z`).join('')} f={BAMBUS.schatten} /><Fl d={`M${x - 4.4} -46.500h31.800v1.400h-31.800z`} f={BAMBUS.kante} /><Li d={`M${x + 2} -38l-2 -7.500M${x + 21} -38l2 -7.500`} f={HOLZ.licht} b={0.900} /></g>
  return (
    <g>
      <Boden l={-118} r={112} />
      {/* Stützmauer aus Feldsteinen, davor ein Gemüsebeet auf halber Höhe */}
      <Fl d="M-116 0v-20l8 -4h160l10 4V0z" f={Q.grund} /><Steine felder={[[-114, -20, 172, 20]]} saat={5} s={Q} bs={9} hs={5} dichte={0.7} fuge={0.6} /><Fl d={re(-116, -21.400, 178, 2)} f={Q.kante} />
      <Fl d="M-112 2v-9h54v9z" f={Q.schatten} /><Fl d="M-112 -7h54v1.500h-54z" f={Q.kante} /><Fl d={reihe(6, (i) => { const x = -106 + i * 9; return [-40, -14, 14, 40].map((a) => blattAuf(x, -6, 270 + a, 8, 3.2)).join('') }).join('')} f={LAUB.grund} /><Fl d={reihe(6, (i) => { const x = -106 + i * 9; return [-26, 4, 28].map((a) => blattAuf(x, -6, 270 + a, 6, 2)).join('') }).join('')} f={LAUB.licht} />
      <Fl d="M-34 0v-20h26V0z" f={Q.schatten} /><Fl d={reihe(5, (i) => re(-36 - i, -20 + i * 4, 30 + i * 2, 4)).join('')} f={Q.licht} /><Fl d={reihe(5, (i) => re(-36 - i, -20 + i * 4, 30 + i * 2, 1.100)).join('')} f={Q.kante} />
      {/* unten verputzter Sockel, oben Bambusgeflecht */}
      <Fl d={re(-100, -60, 142, 24)} f={BAMBUS.grund} /><Fl d={flecht(-99, -59, 140, 23)} f={BAMBUS.licht} /><Fl d={re(-100, -60, 5, 24)} f={BAMBUS.schatten} />
      <Wand x={-100} y={-37} b={142} h={16} s={w} /><Fl d={re(-100, -38, 142, 1.800)} f={w.kante} />{[-100, -38, -5, 38].map((x) => <Fl key={x} d={re(x, -60, 4, 39)} f={HOLZ.grund} />)}
      {fenster(-91, false)}{fenster(-63, true, 1)}{fenster(8, false, 4)}
      <Portal x={-21} y={-21} b={17} h={30} s={C} auf={BAMBUS.grund} form="gerade" d={stufen(P.blau.grund)} />
      {/* Veranda mit Rundholzpfosten und Wellblechdach */}
      <g transform="translate(-29 -60)"><Blechdach b={176} h={33} first={72} s={d} saat={6} rost={0.3} wb={146} /></g>
      {[-110, -74, -40, -2, 34].map((x) => <g key={x}><Fl d={re(x, -58, 3, 37)} f={HOLZ.licht} /><Fl d={re(x, -58, 1, 37)} f={HOLZ.schatten} /></g>)}
      <Fl d={re(-108, -33, 34, 1.500) + re(-72, -33, 33, 1.500) + re(1, -33, 33, 1.500) + re(-108, -28, 34, 1.200) + re(-72, -28, 33, 1.200) + re(1, -28, 33, 1.200)} f={BAMBUS.licht} />
      <Band x={-29} y={-74} t="MOUNTAIN SCHOOL" g={6.4} s={stufen(P.gruen.schatten)} />
      {/* Regenrinne in die Wassertonne */}
      <Li d="M-116 -57v24" f={BLECH.licht} b={2.2} /><Fl d={re(-125, -32, 17, 12)} f={P.blau.grund} /><Fl d={re(-125, -32, 4, 12)} f={P.blau.schatten} /><Fl d={re(-126, -33.500, 19, 2.200) + re(-125, -27, 17, 1)} f={P.blau.licht} /><Fl d="M-128 -20h22v20h-4v-16h-14v16h-4z" f={HOLZ.schatten} />
      {/* Baumhaus-Klasse */}
      <g transform="translate(100 0)"><Baumrunde h={128} b={100} saat={6} /></g>
      <Fl d={re(78, -46, 46, 3)} f={HOLZ.licht} /><Fl d={re(82, -68, 32, 22)} f={BAMBUS.grund} /><Fl d={flecht(83, -67, 30, 20)} f={BAMBUS.licht} /><Fl d={re(90, -65, 14, 19)} f={HOLZ.schatten} /><Fl d={re(91.4, -63.6, 11.2, 17.6)} f={INNEN_W} /><Kind x={97} y={-45.6} i={1} pose="winkt" /><Fl d="M76 -66L98 -82L120 -66z" f={HOLZ.schatten} /><Fl d="M98 -82L120 -66h-10z" f={HOLZ.licht} /><Li d="M82 -46V0M89 -46V0" f={HOLZ.schatten} b={1.6} /><Li d={reihe(7, (i) => `M82 ${-6 - i * 6}h7`).join('')} f={HOLZ.licht} b={1.4} />
      <Kind x={68} i={2} /><Kind x={-84} y={-21} i={3} /><Kind x={-52} i={0} pose="geht" />
    </g>
  )
}

/** Mangrovenschule: Klassenplattform auf Stelzen mit Aussichtsturm und Hängebrücke */
export function Mangrovenschule() {
  const s = stufen(mische(P.petrol.licht, P.creme.licht, 0.4))
  return (
    <g>
      <Watt l={-134} r={146} saat={8} />
      <g transform="translate(-104 2)"><Mangrove saat={3} g={1.1} /></g><g transform="translate(-42 3)"><Mangrove saat={5} g={0.62} /></g>
      <Fl d={reihe(6, (i) => re(-80 + i * 19, -28, 3.6, 28)).join('')} f={HOLZ.schatten} /><Li d="M-78 -2l19 -24M-21 -2l-19 -24M-2 -26l19 24" f={HOLZ.grund} b={1.3} />
      <Fl d={re(-88, -31, 114, 4)} f={HOLZ.licht} /><Fl d={re(-88, -27.6, 114, 1.4)} f={HOLZ.tief} />
      <Fl d={re(-78, -66, 92, 35)} f={s.grund} /><Fl d={reihe(9, (i) => re(-78 + i * 10.4, -66, 1, 35)).join('')} f={s.schatten} /><Fl d={re(-78, -66, 5, 35)} f={s.schatten} />
      {[-64, -30].map((x, i) => <g key={x}><Fl d={re(x, -60, 24, 18)} f={C.licht} /><Fl d={re(x + 1.6, -58.4, 20.8, 15)} f={i ? INNEN_W : INNEN} />{i === 0 && <Kind x={x + 12} y={-34.500} i={2} halb />}<Li d={`M${x + 8} -58v15M${x + 16} -58v15`} f={C.kante} b={1} /></g>)}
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
      {/* Bohlentreppe von der Veranda und Steg über den Schlick bis zum Sandweg */}
      <Li d="M-6 -28L-9 30M14 -28L17 30" f={HOLZ.schatten} b={2} /><Fl d={reihe(7, (i) => re(-6.500 - i * 0.25, -27 + i * 4.300, 21 + i * 0.5, 2.600)).join('')} f={HOLZ.kante} /><Fl d={reihe(7, (i) => re(-6.500 - i * 0.25, -24.400 + i * 4.300, 21 + i * 0.5, 1.200)).join('')} f={HOLZ.tief} /><Fl d={reihe(8, (i) => re(-8 - i * 0.35, 3.500 + i * 3.500, 24 + i * 0.7, 2.900)).join('')} f={HOLZ.licht} /><Fl d={reihe(8, (i) => re(-8 - i * 0.35, 6.200 + i * 3.500, 24 + i * 0.7, 0.700)).join('')} f={HOLZ.schatten} /><Li d="M-7 -28v-13L-10 -4v13M15 -28v-13L18 -4v13" f={HOLZ.licht} b={1.500} />
      {/* Kinder pflanzen mit der Lehrerin Setzlinge auf dem Schlick */}<Fl d={reihe(5, (i) => `M${-68 + i * 11} 27v-6l-2.600 -2.400l2.600 0.800l0.800 -3l0.800 3l2.600 -0.800l-2.600 2.400v6z`).join('')} f={LAUB.grund} /><NurTag><Kind x={-94} y={27} i={0} pose="geht" /><Mensch x={-79} y={27} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="hut" pose="winkt" saat={2} /></NurTag><g transform="translate(124 3)"><Mangrove saat={8} g={0.85} /></g>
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
          {reihe(Math.floor(b / 28), (k) => (i === 9 && k === 1 ? null : <g key={k}><Glas x={x + 7 + k * 28} y={y - 27} b={19} h={16} s={C} nx={3} ny={1} warm={(k + i) % 3 === 0} />{(k + i) % 2 === 0 && <Fl d={`M${x + 5 + k * 28} ${y - 28}h23l3 5h-23z`} f={N.weiss} />}</g>))}
        </g>
      ))}
      <Portal x={-22} b={17} h={31} s={C} auf={P.petrol.schatten} form="gerade" d={stufen(P.rot.grund)} />
      {/* Treppe außen, Geländer, Dachgarten */}
      <Fl d={re(63, -64, 14, 28)} f={C.kante} /><Fl d={re(64.500, -62.500, 11, 26.500)} f={P.rot.grund} /><Fl d={re(66.500, -60, 7, 9)} f={N.glasS} /><circle cx="73.600" cy="-48" r="0.900" fill={EISEN.kante} />
      <Li d="M84 -34V0M62 -34V0" f={EISEN.schatten} b={1.800} /><Fl d={re(59, -36, 28, 3)} f={EISEN.licht} /><Li d="M120 0L86 -35" f={EISEN.licht} b={3} /><Li d={reihe(6, (i) => `M${116 - i * 5.6} ${-5 - i * 5.8}h7`).join('')} f={EISEN.kante} b={1.4} /><Li d="M122 -13L87 -48H59M120 0v-15M104 -17v-13M87 -35v-13M59 -35v-13" f={N.weiss} b={1.3} />
      <Li d="M-68 -72v-11h48M48 -72v-11h38v11M-56 -83v11M-44 -83v11M-32 -83v11M60 -83v11M72 -83v11" f={N.weiss} b={1.3} />
      <Kind x={-50} y={-71} i={1} pose="winkt" /><Kind x={-38} y={-71} i={2} /><Topf x={56} y={-72} g={1} art="schwert" saat={3} /><Topf x={76} y={-72} g={0.9} bluete={P.rot.licht} saat={5} /><Kind x={66} y={-71} i={3} />
      <Fl d="M-24 -109l4 -14h58l-4 14z" f={P.blau.schatten} /><Li d="M-22 -116h58M-8 -123l-4 14M8 -123l-4 14M24 -123l-4 14" f={P.blau.licht} b={0.8} />
      <Band x={13} y={-97} t="TECH SCHOOL" g={7} s={stufen(P.rot.schatten)} />
      <g transform="translate(-118 6)"><Fahrrad f={P.blau.grund} /></g><g transform="translate(-104 7)"><Fahrrad f={P.rot.grund} /></g><Kind x={-72} i={0} pose="geht" /><Kind x={134} i={2} pose="geht" spiegel /><g transform="translate(103 4)"><circle cx="0" cy="-5" r="6" fill={P.terra.grund} /><circle cx="0" cy="-5" r="2" fill={INNEN} /><Fl d={re(-7, -5, 14, 5)} f={HOLZ.schatten} /></g>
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
      {reihe(4, (i) => { const x = -91 + i * 37; return i === 2 ? null : <g key={i}><Fl d={re(x, -43, 30, 29)} f={HOLZ.grund} /><Capiz x={x + 1.6} y={-41.4} b={i === 1 ? 13 : 26.8} h={26} nx={i === 1 ? 4 : 8} ny={7} s={stufen(N.weiss)} saat={i + 2} luecken={0.04} />{i === 1 && <><Fl d={re(x + 14.6, -41.4, 14, 26)} f={INNEN_W} /><circle cx={x + 21} cy="-35" r="2" fill={LAMPE} /><Kind x={x + 21} y={-6.500} i={2} halb /></>}<Fl d={re(x - 1.4, -14.4, 32.8, 2)} f={HOLZ.kante} /></g> })}
      <Portal x={-2} b={18} h={37} s={k} auf={s.grund} d={k} />
      <g transform="translate(-24 -52)"><Blechdach b={170} h={34} first={52} s={k} saat={5} rost={0.12} wb={148} /></g>
      <Dreieck x={-2} y={-51} b={44} h={24} s={s} /><circle cx="-2" cy="-60" r="4" fill={GOLD.grund} />
      <Band x={-53} y={-63} t="BELL TOWN SCHOOL" g={5} s={stufen(P.rot.schatten)} />
      {/* Glockenstuhl */}
      <Fl d="M64 0h56l-5 -9H69z" f={Q.grund} /><Fl d="M69 -9h46v1.6h-46z" f={Q.kante} />
      <Fl d={re(71, -78, 5, 69) + re(108, -78, 5, 69)} f={HOLZ.grund} /><Fl d={re(74.6, -78, 1.4, 69) + re(111.6, -78, 1.4, 69)} f={HOLZ.kante} /><Fl d={re(66, -80, 52, 5)} f={HOLZ.licht} /><Li d="M76 -62l12 -13M108 -62l-12 -13" f={HOLZ.schatten} b={2} />
      <g transform="translate(92 -78)"><Nipadach b={74} h={30} first={8} saat={6} frisch wb={44} /></g>
      <Glocke x={92} y={-70} g={2.1} /><Li d="M92 -36v16" f={BAMBUS.licht} b={1.4} />
      <Kind x={96} y={-8} i={1} pose="winkt" /><Kind x={-40} i={3} pose="geht" /><Kind x={-54} i={0} pose="geht" /><Kind x={-112} i={2} /><g transform="translate(56 3)"><Busch b={24} h={13} saat={4} bluete={P.rot.licht} /></g><g transform="translate(-124 2)"><Busch b={28} h={18} saat={8} bluete={P.ocker.licht} /></g>
    </g>
  )
}
