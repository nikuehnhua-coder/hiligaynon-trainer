// Wahrzeichen der Linie 5 (Capiz): Meer, Muscheln, Bambus, Hügelland. Im Einzelnen frei gestaltet.
import { mische, N, P } from '../farben'
import { Balken, Baluster, BAMBUS, Capiz, EISEN, Fahnen, Fl, HOLZ, INNEN, INNEN_W, LAMPE, Li, re, reihe, stufen, z, zufall } from '../bauten/teile'
import { Band, Boden, Fassade, Glocke, Portal, Stufenfuss, Turm } from './bauteile-wz'
import { NurNacht } from './spaet'
import { Bambus, Huhn } from './dorfleben'
import { Baum, Busch, graeser, LAUB, Mensch } from './natur'
import { Flechtwand } from './provinz'
import { Bogen, GOLD, Q, ROT } from './wahrzeichen'

const PETROL = stufen(P.petrol.grund)
const KORALLE = stufen(mische(P.creme.schatten, P.terra.licht, 0.3))

/* ---------------- Panay: Korallensteinkirche mit der größten Glocke ---------------- */
export function PanayGlocke() {
  const s = KORALLE
  return (
    <g>
      <Boden l={-80} r={134} />
      <Fassade l={-76} r={40} H={92} g={44} form="rund" s={s} d={ROT} schiff="links" pfeiler={[-74, -48, 4, 31]} band={48} stein={7} saat={5}>
        <Bogen x={-18} y={-120} b={15} h={24} s={Q} auf={s.grund} />
        {[-61, 24].map((x) => <g key={x}><Bogen x={x} y={-84} b={12} h={27} s={Q} auf={s.grund} /><Bogen x={x} y={-38} b={12} h={25} s={Q} auf={s.grund} innen="dunkel" /></g>)}<Bogen x={-18} y={-86} b={22} h={31} s={Q} auf={s.grund} />
        {[-38, 2].map((x) => <g key={x}><Fl d={re(x - 3, -44, 6, 40)} f={Q.licht} /><Fl d={re(x - 3, -44, 2, 40)} f={Q.schatten} /></g>)}<Portal x={-18} b={28} h={42} s={Q} auf={s.grund} />
        <circle cx="-18" cy="-128" r="1" fill={Q.kante} />
      </Fassade>
      {/* fünfstöckiger Turm, mittleres Geschoss offen für die Riesenglocke */}
      <Turm x={86} s={s} haube="kuppel" d={ROT} hh={20} kreuz ecken="pfeiler" stein={7} saat={8} stock={[{ b: 72, h: 44, innen: 'dunkel', f: [15, 25] }, { b: 68, h: 66, innen: 'leer' }, { b: 50, h: 28, innen: 'glocke', f: [13, 20] }, { b: 38, h: 22, innen: 'glocke', f: [10, 15] }]} />
      <Fl d="M62 -50v-34a24 24 0 0 1 48 0v34z" f={Q.licht} /><Fl d="M65 -50v-33a21 21 0 0 1 42 0v33z" f={INNEN} /><Fl d="M65 -50v-33a21 21 0 0 1 8 -15v48z" f={INNEN_W} />
      <Li d="M66 -98h40" f={HOLZ.licht} b={4} /><g transform="translate(86 -97) scale(2.700)"><Glocke x={0} y={0} g={1} /></g><Fl d={re(60, -51, 52, 3)} f={Q.kante} /><Baluster x={62} y={-59} b={48} h={8} s={Q} schritt={4} />
      <Fl d={graeser(52, 70, -44, 8, 3, 0.8) + graeser(104, 120, -110, 7, 6, 0.8) + graeser(-74, -64, -91, 7, 9, 0.8)} f={LAUB.grund} /><Fahnen l={[[-70, -84, 5, 22], [34, -84, 4, 16], [54, -106, 5, 26], [114, -100, 4, 20]]} auf={s.grund} o={0.34} />
      <Stufenfuss x={-18} b={70} s={Q} />
      {/* Glockengießer-Denkmal: Münzen und Tafel */}
      <g transform="translate(26 5)"><Fl d={re(-11, -11, 22, 11)} f={Q.grund} /><Fl d={re(-13, -13, 26, 3)} f={Q.kante} /><g transform="translate(0 -29)"><Glocke x={0} y={0} g={1.1} s={GOLD} /></g></g>
      <Mensch x={-94} y={5} hemd={P.ocker.licht} hose={P.blau.schatten} haar="hut" saat={2} /><Mensch x={46} y={6} hemd={P.rot.licht} hose={P.petrol.schatten} haar="lang" pose="winkt" saat={4} /><Mensch x={132} y={5} hemd={P.blau.licht} hose={P.holz.schatten} haar="zopf" last="schirm" saat={6} spiegel /><g transform="translate(-112 3)"><Busch b={30} h={17} saat={3} bluete={P.rot.licht} /></g>
    </g>
  )
}

/** Aufgefächerte Muschel aus bemaltem Holz: Rippen, gewellter Rand, Schloss unten */
function Riesenmuschel() {
  const n = 9
  const c = stufen(P.creme.grund)
  const p = (i: number, r: number): [number, number] => { const w = ((-90 + (i / n - 0.5) * 168) * Math.PI) / 180; return [Math.cos(w) * r, Math.sin(w) * r * 0.98] }
  const rippe = (i: number, r: number, von = 0, bis = 1) => { const [a, b, m] = [p(i + von, r), p(i + bis, r), p(i + (von + bis) / 2, r * 1.13)]; return `M0 4L${z(a[0])} ${z(a[1])}Q${z(m[0])} ${z(m[1])} ${z(b[0])} ${z(b[1])}z` }
  return (
    <g>
      <Li d="M-20 9L-9 -2M20 9L9 -2M0 9v-6" f={EISEN.grund} b={2} />
      <Fl d={reihe(n, (i) => rippe(i, 36)).join('')} f={c.grund} /><Fl d={reihe(n, (i) => rippe(i, 36, 0, 0.36)).join('')} f={c.schatten} /><Fl d={reihe(n, (i) => rippe(i, 36, 0.66, 1)).join('')} f={c.licht} /><Fl d={reihe(3, (i) => rippe(i, 36)).join('')} f={c.schatten} o={0.55} />
      <Li d={[15, 23, 30].map((r) => reihe(n, (i) => { const [a, b, m] = [p(i, r), p(i + 1, r), p(i + 0.5, r * 1.1)]; return `${i ? 'L' : 'M'}${z(a[0])} ${z(a[1])}Q${z(m[0])} ${z(m[1])} ${z(b[0])} ${z(b[1])}` }).join('')).join('')} f={mische(P.terra.licht, P.creme.schatten, 0.4)} b={1} o={0.8} />
      <Fl d="M-15 6q-2 -7 5 -8h20q7 1 5 8z" f={c.schatten} /><Fl d="M-15 6q-2 -7 5 -8h20q3 0.500 4 2h-22q-5 1 -5 6z" f={c.licht} />
    </g>
  )
}

/* ---------------- Pontevedra: Werkstatt für Capiz-Muscheln ---------------- */
export function CapizWerkstatt() {
  const h = stufen(P.holz.licht)
  const farbe = [P.creme.licht, P.petrol.licht, P.ocker.licht, P.rot.licht]
  const stern = (x: number, y: number, r: number, i: number) => (
    <g key={x} transform={`translate(${x} ${y})`}><NurNacht><circle r={r * 1.35} fill={P.ocker.licht} opacity="0.2" /></NurNacht>
      <Fl d={reihe(5, (k) => { const w = ((k * 72 - 90) * Math.PI) / 180; const v = w + 0.63; const u = w - 0.63; return `M0 0L${z(Math.cos(u) * r * 0.42)} ${z(Math.sin(u) * r * 0.42)}L${z(Math.cos(w) * r)} ${z(Math.sin(w) * r)}L${z(Math.cos(v) * r * 0.42)} ${z(Math.sin(v) * r * 0.42)}z` }).join('')} f={farbe[i % 4]} /><Fl d={reihe(5, (k) => { const w = ((k * 72 - 90) * Math.PI) / 180; const v = w + 0.63; return `M0 0L${z(Math.cos(w) * r)} ${z(Math.sin(w) * r)}L${z(Math.cos(v) * r * 0.42)} ${z(Math.sin(v) * r * 0.42)}z` }).join('')} f={farbe[(i + 1) % 4]} o={0.75} /><circle r={r * 0.2} fill={LAMPE} />{[-1, 1].map((v) => <Fl key={v} d={`M${v * r * 0.52} ${r * 0.8}l${v * 2} ${r * 0.6}l${v * 3} ${-r * 0.1}l${v * 0.6} ${r * 0.4}l${-v * 7} ${-r * 0.4}z`} f={farbe[(i + 2) % 4]} />)}</g>
  )
  return (
    <g>
      <Boden l={-108} r={110} />
      {/* Haus: unten offene Werkstatt, oben eine ganze Wand aus Capizscheiben */}
      <g data-dunkel=""><Fl d={re(-84, -46, 168, 46)} f={INNEN_W} /><Fl d={re(-84, -46, 168, 13)} f={INNEN} o={0.6} /></g>
      <Fl d={reihe(3, (i) => re(-74 + i * 54, -33, 40, 2)).join('')} f={h.licht} />{reihe(3, (i) => <g key={i}>{reihe(5, (k) => <circle key={k} cx={-69 + i * 54 + k * 7.6} cy="-36.600" r="3.400" fill={farbe[(i + k) % 4]} />)}</g>)}
      {[-60, -8, 48].map((x, i) => <g key={x}><Mensch halb x={x - 5} y={-3.400} g={0.92} hemd={[P.rot.licht, P.petrol.licht, P.ocker.licht][i]} hose={P.blau.schatten} haar={(['zopf', 'hut', 'lang'] as const)[i]} saat={i + 3} /><Fl d={re(x - 14, -14, 32, 3)} f={h.kante} /><Fl d={re(x - 12, -11, 2, 11) + re(x + 14, -11, 2, 11)} f={h.tief} /><Fl d={`M${x + 6} -14a4 4 0 0 1 8 0zM${x + 12} -14a3 3 0 0 1 6 0z`} f={N.weiss} /></g>)}
      {[-58, -4, 52].map((x) => <g key={x}><Li d={`M${x} -46v7`} f={EISEN.licht} b={0.8} /><circle cx={x} cy="-37" r="2.400" fill={LAMPE} /></g>)}
      <Fl d={re(-88, -48, 6, 48) + re(-34, -48, 5, 48) + re(24, -48, 5, 48) + re(82, -48, 6, 48)} f={h.grund} /><Fl d={re(-88, -48, 2, 48) + re(82, -48, 2, 48)} f={h.tief} />
      <Balken x={-98} y={-54} b={196} h={7} t={5} s={h} auf={INNEN_W} /><Fl d={re(-92, -106, 184, 52)} f={h.grund} /><Fl d={re(-92, -106, 5, 52)} f={h.tief} />
      {reihe(5, (i) => <g key={i}><Fl d={re(-86 + i * 35, -102, 32, 45)} f={h.tief} /><Capiz x={-85 + i * 35} y={-101} b={30} h={43} nx={6} ny={8} s={h} saat={i + 7} luecken={i === 2 ? 0 : 0.05} /></g>)}
      <Fl d={reihe(22, (i) => { const c = -83 + Math.floor(zufall(i * 3) * 5) * 35 + Math.floor(zufall(i * 5) * 6) * 5; return re(c, -100 + Math.floor(zufall(i * 7) * 8) * 5.4, 4, 4.4) }).join('')} f={P.petrol.licht} o={0.7} /><Fl d={reihe(16, (i) => { const c = -83 + Math.floor(zufall(i * 11) * 5) * 35 + Math.floor(zufall(i * 13) * 6) * 5; return re(c, -100 + Math.floor(zufall(i * 17) * 8) * 5.4, 4, 4.4) }).join('')} f={P.ocker.licht} o={0.8} />
      <Fl d="M-108 -106L-58 -146H58L108 -106z" f={PETROL.grund} /><Fl d="M-108 -106L-58 -146h13L-84 -106z" f={PETROL.schatten} /><Fl d="M58 -146L108 -106H86L46 -146z" f={PETROL.licht} /><Fl d={reihe(15, (i) => { const x = -84 + i * 12; return `M${z(x)} -106L${z(x * 0.66)} -146h1L${z(x + 1.2)} -106z` }).join('')} f={PETROL.tief} o={0.5} /><Fl d="M-110 -108h220v4h-220z" f={PETROL.kante} />
      {/* Riesenmuschel als Hausschild */}
      <g transform="translate(0 -124)"><Riesenmuschel /></g><Band x={0} y={-119} t="SHELL CRAFTS" g={8} s={ROT} />
      {[[-96, -84, 15], [97, -84, 15], [-58, -60, 0], [58, -60, 0]].filter((q) => q[2]).map(([x, y, r], i) => <g key={x}><Li d={`M${x} ${y - 24}v10`} f={EISEN.licht} b={0.8} />{stern(x, y, r, i)}</g>)}
      {/* Muschelhaufen, Körbe */}
      {[[-112, 1.1], [104, 0.9]].map(([x, g], q) => <g key={x} transform={`translate(${x} 4) scale(${g})`}><Fl d="M-22 0q4 -14 20 -17q16 2 23 17z" f={P.creme.schatten} /><Fl d={reihe(30, (i) => { const u = zufall(i + q * 40); const v = zufall(i * 3 + q); return `M${z(-18 + u * 36)} ${z(-1 - v * 13 * (1 - Math.abs(u - 0.5) * 1.7))}a2.7 2.5 0 0 1 5.4 0z` }).join('')} f={N.weiss} /><Fl d={reihe(14, (i) => { const u = zufall(i * 9 + q * 40); const v = zufall(i * 5 + q); return `M${z(-15 + u * 30)} ${z(-1 - v * 10 * (1 - Math.abs(u - 0.5) * 1.7))}a2.3 2.1 0 0 1 4.6 0z` }).join('')} f={P.petrol.licht} /></g>)}
      <Mensch x={-84} y={5} hemd={P.blau.licht} hose={P.petrol.schatten} haar="hut" last="korb" saat={8} /><Mensch x={84} y={5} hemd={N.weiss} hose={P.holz.schatten} haar="lang" saat={9} spiegel />
    </g>
  )
}

/* ---------------- Tapaz: großes Versammlungshaus der Berge ---------------- */
export function TapazHaus() {
  const muster = (x: number, y: number, b: number, h: number, i: number) => { const f = [P.rot.grund, P.ocker.grund, P.rot.schatten][i % 3]; const n = Math.round(b / 9); const d = b / n; return <g key={`${x}${y}`}><Fl d={re(x, y, b, h)} f={f} /><Fl d={reihe(n, (k) => `M${z(x + k * d)} ${z(y + h / 2)}l${z(d / 2)} ${z(-h * 0.36)}l${z(d / 2)} ${z(h * 0.36)}l${z(-d / 2)} ${z(h * 0.36)}z`).join('')} f={i % 3 === 1 ? P.rot.schatten : P.ocker.licht} /><Fl d={reihe(n, (k) => `M${z(x + k * d + d * 0.3)} ${z(y + h / 2)}l${z(d * 0.2)} ${z(-h * 0.14)}l${z(d * 0.2)} ${z(h * 0.14)}l${z(-d * 0.2)} ${z(h * 0.14)}z`).join('')} f={N.dunkel} /><Fl d={re(x, y, b, 1.2) + re(x, y + h - 1.2, b, 1.2)} f={N.weiss} /></g> }
  const D = stufen(mische(P.ocker.schatten, P.holz.licht, 0.45))
  return (
    <g>
      <g transform="translate(-122 0)"><Baum h={122} b={78} saat={5} /></g><g transform="translate(128 0)"><Bambus h={132} b={50} n={9} saat={7} /></g>
      <Boden l={-104} r={108} />
      {/* Pfähle, Boden, offene Galerie */}
      <Li d={reihe(7, (i) => `M${-78 + i * 26} 0v-32`).join('')} f={HOLZ.schatten} b={6} /><Li d={reihe(7, (i) => `M${-76.400 + i * 26} 0v-32`).join('')} f={HOLZ.licht} b={1.400} /><Fl d={reihe(7, (i) => re(-83 + i * 26, -26, 10, 3)).join('')} f={HOLZ.kante} />
      <Fl d={re(-92, -36, 184, 6)} f={HOLZ.kante} /><Fl d={re(-92, -30, 184, 3)} f={HOLZ.tief} /><g data-dunkel=""><Fl d={re(-80, -72, 160, 36)} f={INNEN_W} /><Fl d={re(-80, -72, 160, 14)} f={INNEN} o={0.6} /></g>
      <Flechtwand x={-80} y={-70} b={38} h={34} saat={3} /><Flechtwand x={42} y={-70} b={38} h={34} saat={6} /><Fl d={re(-70, -62, 18, 16) + re(52, -62, 18, 16)} f={INNEN_W} /><Fl d="M-72 -62h22l4 -6h-22zM50 -62h22l4 -6h-22z" f={BAMBUS.kante} />
      {muster(-80, -45, 38, 8, 0)}{muster(42, -45, 38, 8, 2)}
      <Fl d={reihe(5, (i) => re(-42 + i * 20.500, -72, 4, 36)).join('')} f={HOLZ.grund} />
      {/* Gong und Trommel */}
      {[-50, 4, 50].map((x) => <circle key={x} cx={x} cy="-66" r="2.200" fill={LAMPE} />)}
      <Li d="M-24 -60v6" f={EISEN.licht} b={1} /><circle cx="-24" cy="-47" r="7.400" fill={GOLD.schatten} /><circle cx="-23.400" cy="-47.600" r="6.400" fill={GOLD.grund} /><circle cx="-23" cy="-48" r="2.600" fill={GOLD.kante} /><Fl d="M20 -36q-3 -9 0 -18h12q3 9 0 18z" f={P.rot.grund} /><Fl d="M19 -54h14v3h-14zM19 -39h14v3h-14z" f={P.creme.licht} /><Li d="M20 -51l6 12l6 -12" f={P.ocker.licht} b={0.9} />
      <Mensch x={-6} y={-36} g={0.8} hemd={P.rot.grund} hose={P.rot.schatten} haar="lang" pose="winkt" saat={3} /><Fl d="M-9 -45.500h7v1.500h-7z" f={P.ocker.licht} /><Mensch x={11} y={-36} g={0.8} hemd={P.rot.grund} hose={N.dunkel} haar="kurz" pose="winkt" saat={5} spiegel /><Fl d="M8.500 -54.300q2.600 -2.600 5.400 0v1h-5.400z" f={P.ocker.licht} />
      {/* hohes, steiles Nipadach mit gekreuzten Giebelhörnern */}
      <Fl d="M-108 -64Q-66 -96 -40 -164H40Q66 -96 108 -64v6H-108z" f={D.grund} /><Fl d="M-108 -64Q-66 -96 -40 -164h16Q-44 -96 -70 -58h-38z" f={D.schatten} /><Fl d="M108 -64Q66 -96 40 -164H26Q46 -96 76 -58h32z" f={D.licht} />
      {reihe(6, (r) => { const y = -146 + r * 15; const w = 45 + r * 9 + r * r * 0.7; return <g key={r}><Fl d={`M${-w} ${y}` + reihe(18, (i) => `l${z(w / 18)} ${3 + zufall(i + r * 20) * 4}l${z(w / 18)} ${-3 - zufall(i + r * 20) * 4}`).join('') + `v-2H${-w}z`} f={D.tief} o={0.7} /><Li d={reihe(26, (i) => { const x = -w + 4 + zufall(i * 3 + r * 7) * (2 * w - 8); return `M${z(x)} ${z(y - 2)}l${z(x * 0.03)} ${-6 - zufall(i + r) * 5}` }).join('')} f={r % 2 ? D.kante : D.licht} b={0.9} /></g> })}
      <Fl d={'M-108 -61' + reihe(36, (i) => `l3 ${3 + zufall(i) * 4}l3 ${-3 - zufall(i) * 4}`).join('') + 'v-4H-108z'} f={D.schatten} />
      <Fl d={re(-43, -168, 86, 7)} f={BAMBUS.grund} /><Fl d={re(-43, -168, 86, 2)} f={BAMBUS.kante} /><Li d="M-46 -160L-32 -184M-34 -160L-48 -184M46 -160L32 -184M34 -160L48 -184" f={HOLZ.licht} b={3.4} rund />{muster(-30, -128, 60, 13, 1)}
      {/* breite Treppe, Webstuhl, Leute */}
      <Fl d="M-15 -36h30L24 0h-48z" f={HOLZ.schatten} /><Fl d={reihe(6, (i) => re(-16 - i * 1.500, -35 + i * 6, 32 + i * 3, 2.800)).join('')} f={HOLZ.kante} />
      <g transform="translate(-104 4)"><Li d="M-16 0v-36M16 0v-36M-18 -34h36M-18 -6h36" f={HOLZ.grund} b={2.4} />{muster(-13, -31, 26, 9, 0)}{muster(-13, -22, 26, 8, 1)}<Li d={reihe(9, (i) => `M${-12 + i * 3} -14v8`).join('')} f={P.creme.licht} b={0.7} /></g>
      <Mensch x={-78} y={5} hemd={P.rot.grund} hose={P.rot.schatten} haar="zopf" saat={4} spiegel /><Mensch x={56} y={5} hemd={P.ocker.grund} hose={P.rot.schatten} haar="hut" saat={6} /><Mensch x={82} y={5} hemd={N.weiss} hose={P.rot.grund} haar="lang" saat={8} /><g transform="translate(104 6)"><Huhn hahn spiegel /></g>
    </g>
  )
}
