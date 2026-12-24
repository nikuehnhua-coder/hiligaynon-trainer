// Wahrzeichen der Linie 4 (Capiz): Meer, Muscheln, Bambus, Hügelland. Im Einzelnen frei gestaltet.
import { mische, N, P } from '../farben'
import { Balken, Baluster, BAMBUS, Capiz, EISEN, Fahnen, Fl, HOLZ, INNEN, INNEN_W, LAMPE, Li, re, reihe, stufen, Text, z, zufall } from '../bauten/teile'
import { Band, Boden, Fassade, Glocke, Portal, Stufenfuss, Turm, Wand } from './bauteile-wz'
import { MEER } from './boote'
import { Bach, Becken, Farn, Felsblock, FELS_NASS, FELS_TROCKEN, Gischt, ImWasser, Spruehnebel, Stroemung, Wasserstrang, Wurzeln, type Strang } from './fels'
import { NurTag } from './spaet'
import { Bambus, Bambuszaun, Carabao, Huhn, Reiher } from './dorfleben'
import { Banane, Baum, Busch, graeser, GRAS, Krone, LAUB, LAUB_KUEHL, LAUB_WARM, Mensch, Palme } from './natur'
import { Flechtwand, Kubo, Nipadach } from './provinz'
import { Bogen, GOLD, Q, ROT, W } from './wahrzeichen'

const PETROL = stufen(P.petrol.grund)
const KORALLE = stufen(mische(P.creme.schatten, P.terra.licht, 0.3))
const FELS = stufen(mische(N.betonS, P.creme.schatten, 0.45))

/* ---------------- Roxas City: Meeresfrüchte-Pavillon mit großer Krabbe ---------------- */
export function RoxasKrabbe() {
  const k = stufen(mische(P.rot.grund, P.terra.grund, 0.45))
  const s = stufen(mische(P.petrol.licht, P.creme.licht, 0.5))
  const bein = (v: number, i: number) => { const x0 = v * (22 + i * 4); const y0 = -4 + i * 5; return `M${x0} ${y0}L${v * (44 + i * 5)} ${y0 - 9 + i * 7}L${v * (56 + i * 3)} ${y0 + 8 + i * 6}` }
  return (
    <g>
      <Boden l={-112} r={114} />
      <g transform="translate(-114 0)"><Palme h={112} neig={-8} saat={2} /></g><g transform="translate(118 0)"><Palme h={128} neig={9} saat={5} /></g>
      {/* offene Halle mit Wellendach */}
      <Fl d={re(-94, -66, 190, 66)} f={INNEN_W} /><Fl d={re(-94, -66, 190, 20)} f={INNEN} o={0.6} />
      {reihe(5, (i) => <g key={i}><Fl d={re(-86 + i * 37, -46, 28, 20)} f={mische(P.petrol.schatten, N.dunkel, 0.3)} /><Fl d={reihe(4, (q) => `M${-83 + i * 37 + q * 6.6} ${-38 + (q % 2) * 5}q3 -2.6 5 0l1.6 -1.2v2.4l-1.6 -1q-2 2 -5 -0.2z`).join('')} f={[P.ocker.licht, P.rot.licht, N.weiss][i % 3]} /></g>)}
      {reihe(6, (i) => <g key={i}><Li d={`M${-78 + i * 31} -66v12`} f={EISEN.licht} b={0.8} /><circle cx={-78 + i * 31} cy="-52" r="5.4" fill={P.ocker.licht} opacity="0.3" /><circle cx={-78 + i * 31} cy="-52" r="2.8" fill={LAMPE} /></g>)}
      <Fl d={reihe(6, (i) => re(-97 + i * 38, -68, 6, 68)).join('')} f={W.licht} /><Fl d={reihe(6, (i) => re(-97 + i * 38, -68, 2, 68)).join('')} f={W.schatten} />
      <Fl d={'M-110 -62' + reihe(6, (i) => `q18.4 -30 36.8 0`.replace('36.8 0', `36.8 ${i % 1}`)).join('') + 'v-3H-110z'} f={s.grund} /><Fl d={reihe(6, (i) => `M${-110 + i * 36.8} -62q18.4 -30 36.8 0h-7q-13 -20 -29.8 0z`).join('')} f={s.kante} /><Fl d={re(-112, -65, 226, 5)} f={PETROL.grund} /><Fl d={re(-112, -65, 226, 1.4)} f={PETROL.kante} />
      <Band x={0} y={-65.5} t="SEAFOOD CAPITAL" g={9} s={ROT} />
      {/* Krabbe auf Sockel */}
      <Fl d={re(-30, -82, 60, 8)} f={W.grund} /><Fl d={re(-34, -84, 68, 3)} f={W.kante} />
      <g transform="translate(0 -106) scale(1.12)">
        {[-1, 1].map((v) => <g key={v}><Li d={reihe(3, (i) => bein(v, i)).join('')} f={v < 0 ? k.schatten : k.grund} b={4.6} rund /><Li d={`M${v * 24} -10L${v * 44} -24L${v * 42} -40`} f={v < 0 ? k.schatten : k.grund} b={6.4} rund /><g transform={`translate(${v * 42} -42) scale(${v} 1)`}><Fl d="M-9 2q-9 -16 4 -30q3 10 6 14q3 -8 12 -13q6 16 -6 28q-8 7 -16 1z" f={k.grund} /><Fl d="M1 -14q3 -8 12 -13q6 16 -6 28q2 -10 -6 -15z" f={k.licht} /></g></g>)}
        <Fl d="M-32 -2q2 -20 32 -21q30 1 32 21q-8 18 -32 19q-24 -1 -32 -19z" f={k.grund} /><Fl d="M-32 -2q2 -20 32 -21q-20 6 -22 22q2 12 12 17.4q-16 -3 -22 -18.400z" f={k.schatten} /><Fl d="M0 -23q30 1 32 21l-5 7q-4 -20 -27 -28z" f={k.kante} /><Fl d="M-26 -8l-8 -4l7 -1zM26 -8l8 -4l-7 -1z" f={k.licht} />
        <Li d="M-9 -21v-9M9 -21v-9" f={k.schatten} b={2.2} /><circle cx="-9" cy="-32" r="4" fill={N.weiss} /><circle cx="9" cy="-32" r="4" fill={N.weiss} /><circle cx="-8" cy="-31.600" r="1.9" fill={N.dunkel} /><circle cx="10" cy="-31.600" r="1.9" fill={N.dunkel} /><Li d="M-9 5q9 6 18 0" f={k.dunkel} b={1.8} /><Fl d="M-14 -11a2.400 2.400 0 1 0 0.1 0zM15 -9a2 2 0 1 0 0.1 0zM0 -13a1.800 1.800 0 1 0 0.1 0z" f={k.licht} />
      </g>
      {/* Stände mit Muscheln, Eis, Grill */}
      {[-74, -36, 38, 76].map((x, i) => <g key={x} transform={`translate(${x} 0)`}><Fl d="M-15 -14h30l-3 14h-24z" f={[P.petrol.grund, P.ocker.grund, P.blau.grund, P.rot.grund][i]} /><Fl d="M-16 -16h32v3h-32z" f={W.kante} /><Fl d={reihe(6, (q) => `M${-14 + q * 4.7} -16a2.4 2.6 0 0 1 4.8 0z`).join('')} f={[P.creme.licht, k.grund, N.weiss, P.terra.licht][i]} /><Mensch x={2} y={-13} g={0.74} hemd={[P.ocker.licht, N.weiss, P.rot.licht, P.petrol.licht][i]} hose={P.blau.schatten} haar={(['hut', 'kappe', 'zopf', 'lang'] as const)[i]} saat={i + 1} /></g>)}
      <Mensch x={-100} y={5} hemd={P.rot.licht} hose={P.petrol.schatten} haar="lang" last="tasche" saat={3} /><Mensch x={100} y={5} hemd={P.ocker.licht} hose={P.blau.schatten} haar="kappe" pose="winkt" saat={7} />
    </g>
  )
}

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

/* ---------------- Pontevedra: Werkstatt für Capiz-Muscheln ---------------- */
export function CapizWerkstatt() {
  const h = stufen(P.holz.licht)
  const farbe = [P.creme.licht, P.petrol.licht, P.ocker.licht, P.rot.licht]
  const stern = (x: number, y: number, r: number, i: number) => (
    <g key={x} transform={`translate(${x} ${y})`}><circle r={r * 1.35} fill={P.ocker.licht} opacity="0.2" />
      <Fl d={reihe(5, (k) => { const w = ((k * 72 - 90) * Math.PI) / 180; const v = w + 0.63; const u = w - 0.63; return `M0 0L${z(Math.cos(u) * r * 0.42)} ${z(Math.sin(u) * r * 0.42)}L${z(Math.cos(w) * r)} ${z(Math.sin(w) * r)}L${z(Math.cos(v) * r * 0.42)} ${z(Math.sin(v) * r * 0.42)}z` }).join('')} f={farbe[i % 4]} /><Fl d={reihe(5, (k) => { const w = ((k * 72 - 90) * Math.PI) / 180; const v = w + 0.63; return `M0 0L${z(Math.cos(w) * r)} ${z(Math.sin(w) * r)}L${z(Math.cos(v) * r * 0.42)} ${z(Math.sin(v) * r * 0.42)}z` }).join('')} f={farbe[(i + 1) % 4]} o={0.75} /><circle r={r * 0.2} fill={LAMPE} />{[-1, 1].map((v) => <Fl key={v} d={`M${v * r * 0.52} ${r * 0.8}l${v * 2} ${r * 0.6}l${v * 3} ${-r * 0.1}l${v * 0.6} ${r * 0.4}l${-v * 7} ${-r * 0.4}z`} f={farbe[(i + 2) % 4]} />)}</g>
  )
  return (
    <g>
      <Boden l={-108} r={110} />
      {/* Haus: unten offene Werkstatt, oben eine ganze Wand aus Capizscheiben */}
      <Fl d={re(-84, -46, 168, 46)} f={INNEN_W} /><Fl d={re(-84, -46, 168, 13)} f={INNEN} o={0.6} />
      <Fl d={reihe(3, (i) => re(-74 + i * 54, -33, 40, 2)).join('')} f={h.licht} />{reihe(3, (i) => <g key={i}>{reihe(5, (k) => <circle key={k} cx={-69 + i * 54 + k * 7.6} cy="-36.600" r="3.400" fill={farbe[(i + k) % 4]} />)}</g>)}
      {[-60, -14, 32].map((x, i) => <g key={x}><Fl d={re(x - 14, -14, 32, 3)} f={h.kante} /><Fl d={re(x - 12, -11, 2, 11) + re(x + 14, -11, 2, 11)} f={h.tief} /><Mensch x={x - 4} y={-6} g={0.92} hemd={[P.rot.licht, P.petrol.licht, P.ocker.licht][i]} hose={P.blau.schatten} haar={(['zopf', 'hut', 'lang'] as const)[i]} pose="sitzt" saat={i + 3} /><Fl d={`M${x + 6} -14a4 4 0 0 1 8 0zM${x + 12} -14a3 3 0 0 1 6 0z`} f={N.weiss} /></g>)}
      <Fl d={re(-88, -48, 6, 48) + re(-34, -48, 5, 48) + re(24, -48, 5, 48) + re(82, -48, 6, 48)} f={h.grund} /><Fl d={re(-88, -48, 2, 48) + re(82, -48, 2, 48)} f={h.tief} />
      <Balken x={-98} y={-54} b={196} h={7} t={5} s={h} auf={INNEN_W} /><Fl d={re(-92, -106, 184, 52)} f={h.grund} /><Fl d={re(-92, -106, 5, 52)} f={h.tief} />
      {reihe(5, (i) => <g key={i}><Fl d={re(-86 + i * 35, -102, 32, 45)} f={h.tief} /><Capiz x={-85 + i * 35} y={-101} b={30} h={43} nx={6} ny={8} s={h} saat={i + 7} luecken={i === 2 ? 0 : 0.05} /></g>)}
      <Fl d={reihe(22, (i) => { const c = -83 + Math.floor(zufall(i * 3) * 5) * 35 + Math.floor(zufall(i * 5) * 6) * 5; return re(c, -100 + Math.floor(zufall(i * 7) * 8) * 5.4, 4, 4.4) }).join('')} f={P.petrol.licht} o={0.7} /><Fl d={reihe(16, (i) => { const c = -83 + Math.floor(zufall(i * 11) * 5) * 35 + Math.floor(zufall(i * 13) * 6) * 5; return re(c, -100 + Math.floor(zufall(i * 17) * 8) * 5.4, 4, 4.4) }).join('')} f={P.ocker.licht} o={0.8} />
      <Fl d="M-108 -106L-58 -146H58L108 -106z" f={PETROL.grund} /><Fl d="M-108 -106L-58 -146h13L-84 -106z" f={PETROL.schatten} /><Fl d="M58 -146L108 -106H86L46 -146z" f={PETROL.licht} /><Fl d={reihe(15, (i) => { const x = -84 + i * 12; return `M${z(x)} -106L${z(x * 0.66)} -146h1L${z(x + 1.2)} -106z` }).join('')} f={PETROL.tief} o={0.5} /><Fl d="M-110 -108h220v4h-220z" f={PETROL.kante} />
      {/* Riesenmuschel als Hausschild */}
      <g transform="translate(0 -138)"><Fl d="M-26 10q-6 -34 26 -38q32 4 26 38q-26 9 -52 0z" f={P.creme.grund} /><Fl d="M-26 10q-6 -34 26 -38q-20 10 -16 42q-6 -1 -10 -4z" f={P.creme.schatten} /><Li d={reihe(7, (i) => `M0 12L${z(-22 + i * 7.3)} ${z(-22 + Math.abs(i - 3) * 4)}`).join('')} f={P.creme.schatten} b={1.4} /><Fl d="M-7 14h14l-2 5h-10z" f={P.ocker.licht} /></g><Band x={0} y={-119} t="SHELL CRAFTS" g={8} s={ROT} />
      {[[-96, -84, 15], [97, -84, 15], [-58, -60, 0], [58, -60, 0]].filter((q) => q[2]).map(([x, y, r], i) => <g key={x}><Li d={`M${x} ${y - 24}v10`} f={EISEN.licht} b={0.8} />{stern(x, y, r, i)}</g>)}
      {/* Muschelhaufen, Körbe */}
      {[[-112, 1.1], [104, 0.9]].map(([x, g], q) => <g key={x} transform={`translate(${x} 4) scale(${g})`}><Fl d="M-22 0q4 -14 20 -17q16 2 23 17z" f={P.creme.schatten} /><Fl d={reihe(30, (i) => { const u = zufall(i + q * 40); const v = zufall(i * 3 + q); return `M${z(-18 + u * 36)} ${z(-1 - v * 13 * (1 - Math.abs(u - 0.5) * 1.7))}a2.7 2.5 0 0 1 5.4 0z` }).join('')} f={N.weiss} /><Fl d={reihe(14, (i) => { const u = zufall(i * 9 + q * 40); const v = zufall(i * 5 + q); return `M${z(-15 + u * 30)} ${z(-1 - v * 10 * (1 - Math.abs(u - 0.5) * 1.7))}a2.3 2.1 0 0 1 4.6 0z` }).join('')} f={P.petrol.licht} /></g>)}
      <Mensch x={-84} y={5} hemd={P.blau.licht} hose={P.petrol.schatten} haar="hut" last="korb" saat={8} /><Mensch x={84} y={5} hemd={N.weiss} hose={P.holz.schatten} haar="lang" saat={9} spiegel />
    </g>
  )
}

/* ---------------- Pilar: Fischerdorf auf Stelzen ---------------- */
export function PilarBucht() {
  const haus = (x: number, y: number, b: number, saat: number, f: ReturnType<typeof stufen>, d: ReturnType<typeof stufen> | null, dh = 26) => (
    <g key={x} transform={`translate(${x} ${y})`}>
      <Li d={reihe(5, (i) => `M${z(-b / 2 + 3 + (i * (b - 6)) / 4)} 0V${-y}`).join('')} f={HOLZ.schatten} b={2.8} /><Li d={`M${-b / 2 + 4} ${-y - 3}L${b / 2 - 4} 4M${b / 2 - 4} ${-y - 3}L${-b / 2 + 4} 4`} f={HOLZ.tief} b={1.4} />
      <Fl d={re(-b / 2 - 9, -3, b + 18, 4)} f={HOLZ.licht} /><Fl d={re(-b / 2 - 9, 1, b + 18, 2)} f={HOLZ.tief} />
      <Flechtwand x={-b / 2} y={-28} b={b} h={25} s={f} saat={saat} /><Fl d={re(-b / 2, -28, 3, 25)} f={f.tief} o={0.6} /><Fl d={re(-6, -23, 12, 20)} f={INNEN_W} /><Fl d={re(-b / 2 + 6, -22, 12, 11) + re(b / 2 - 19, -22, 12, 11)} f={INNEN_W} /><Fl d={`M${b / 2 - 20} -22h14l3 -5h-14z`} f={f.kante} /><circle cx="0" cy="-19" r="2" fill={LAMPE} />
      <g transform="translate(0 -26)">{d ? <><Fl d={`M${-b / 2 - 9} 0L${-b / 2 + 8} ${-dh}H${b / 2 - 8}L${b / 2 + 9} 0z`} f={d.grund} /><Fl d={`M${-b / 2 - 9} 0L${-b / 2 + 8} ${-dh}h7L${-b / 2 + 2} 0z`} f={d.schatten} /><Fl d={reihe(9, (i) => re(-b / 2 + 6 + (i * (b - 12)) / 8, -dh, 0.9, dh)).join('')} f={d.schatten} /><Fl d={re(-b / 2 - 10, -1.6, b + 20, 2.6)} f={d.kante} /></> : <Nipadach b={b + 22} h={dh} first={b * 0.24} saat={saat} />}</g>
      <Li d={`M${-b / 2 - 8} -12h12M${-b / 2 - 8} -3v-9M${b / 2 + 8} -3v-9M${b / 2 - 2} -12h10`} f={BAMBUS.licht} b={1.4} />
    </g>
  )
  return (
    <g>
      <Boden l={-126} r={126} o={0.12} />
      <Fl d="M-140 2q28 -9 70 -8t80 -2t74 3t54 7z" f={mische(P.ocker.licht, P.creme.grund, 0.35)} /><Fl d="M-96 0q50 -7 120 -5q50 0 86 5q-90 5 -206 0z" f={mische(MEER.licht, N.glas, 0.35)} />
      <g transform="translate(-112 0)"><Palme h={128} neig={-12} saat={4} /></g><g transform="translate(20 -8)"><Palme h={176} neig={14} saat={6} /></g>
      {haus(-26, -74, 54, 3, stufen(P.blau.licht), null, 32)}{haus(58, -92, 50, 5, BAMBUS, ROT, 26)}
      {haus(-82, -40, 52, 7, BAMBUS, null, 30)}{haus(18, -38, 56, 9, stufen(P.petrol.licht), stufen(P.ocker.schatten), 24)}{haus(96, -44, 48, 11, stufen(P.rot.licht), null, 28)}
      {/* Stege verbinden die Häuser */}
      <Li d="M-52 -41L-18 -39M50 -39L70 -44M-52 -75L-64 -44M34 -92L8 -76" f={HOLZ.licht} b={4} /><Li d="M-52 -38.600L-18 -36.600M50 -36.600L70 -41.600" f={HOLZ.tief} b={1.4} />
      <Li d="M-50 -84h-18M88 -104l16 26" f={BAMBUS.licht} b={0.8} /><Fl d={re(-66, -84, 5, 7) + re(-54, -84, 4, 6)} f={P.rot.licht} /><Fl d={re(-60, -84, 5, 8)} f={P.ocker.licht} />
      <Mensch x={-34} y={-41} hemd={P.rot.licht} hose={P.blau.schatten} haar="lang" pose="geht" saat={4} /><Mensch x={-108} y={-43} hemd={P.ocker.licht} hose={P.petrol.schatten} pose="sitzt" haar="kappe" saat={6} /><Li d="M-116 -56l-10 -8v46" f={BAMBUS.licht} b={1} /><Mensch x={30} y={-95} hemd={P.petrol.licht} hose={P.holz.schatten} haar="zopf" saat={3} />
      {/* Netz, kleines Boot */}
      <path d="M44 -36q12 14 26 6" fill="none" stroke={P.petrol.licht} strokeWidth="1.2" /><Fl d="M44 -36q12 14 26 6l-2 10q-14 4 -22 -4z" f={P.petrol.licht} o={0.6} />
      <g transform="translate(-22 2)"><Fl d="M-24 -7q12 4 24 4t24 -4q-4 9 -10 9h-28q-6 0 -10 -9z" f={P.rot.grund} /><Fl d="M-24 -7q12 4 24 4t24 -4l-1 2.400q-11 3 -23 3t-23 -3z" f={P.ocker.licht} /></g><g transform="translate(62 0)"><Reiher /></g><g transform="translate(-60 0)"><Reiher spiegel /></g>
    </g>
  )
}

/* ---------------- Mambusao: Bambushain mit Werkstatt ---------------- */
export function MambusaoBambus() {
  return (
    <g>
      <g transform="translate(-92 0)"><Bambus h={172} b={74} n={15} saat={3} /></g><g transform="translate(-30 0)"><Bambus h={150} b={56} n={10} saat={9} /></g><g transform="translate(102 0)"><Bambus h={186} b={80} n={16} saat={6} /></g>
      <Boden l={-124} r={130} o={0.16} />
      {/* lange Bambushalle mit geschwungenem Dach */}
      <Li d="M-54 0v-60M-18 0v-60M30 0v-60M66 0v-60" f={BAMBUS.grund} b={5} /><Li d="M-52.600 0v-60M-16.600 0v-60M31.400 0v-60M67.400 0v-60" f={BAMBUS.kante} b={1.2} /><Li d="M-54 -46l12 -13M-18 -46l-12 -13M-18 -46l12 -13M30 -46l-12 -13M30 -46l12 -13M66 -46l-12 -13" f={BAMBUS.schatten} b={2.4} />
      <Fl d={re(-50, -26, 112, 26)} f={INNEN_W} o={0.72} /><Flechtwand x={-52} y={-25} b={30} h={25} saat={4} /><Flechtwand x={34} y={-25} b={30} h={25} saat={8} />
      <Fl d="M-84 -54Q-46 -72 -34 -104Q6 -112 46 -104Q58 -72 98 -54v5Q6 -64 -84 -49z" f={stufen(mische(P.ocker.schatten, P.holz.licht, 0.5)).grund} /><Fl d="M-84 -54Q-46 -72 -34 -104l16 -2Q-26 -70 -46 -55q-22 2 -38 6z" f={stufen(mische(P.ocker.schatten, P.holz.licht, 0.5)).schatten} /><Fl d="M98 -54Q58 -72 46 -104l-14 -2Q38 -72 62 -56q20 2 36 7z" f={stufen(mische(P.ocker.schatten, P.holz.licht, 0.5)).licht} />
      <Li d={reihe(56, (i) => { const u = i / 55; const t = 0.15 + zufall(i * 3) * 0.8; const xo = -30 + u * 72; const xu = -80 + u * 174; const x = xo + (xu - xo) * t * t; const y = -106 + t * 50; return `M${z(x)} ${z(y)}l${z((u - 0.5) * 6)} 7` }).join('')} f={stufen(mische(P.ocker.schatten, P.holz.licht, 0.5)).tief} b={0.9} /><Fl d="M-36 -106Q6 -115 48 -106v5Q6 -109 -36 -101z" f={BAMBUS.licht} /><Li d="M-38 -110l10 12M50 -110l-10 12M6 -114v12" f={BAMBUS.schatten} b={2} />
      <Band x={6} y={-52} t="BAMBOO CRAFTS" g={7.400} s={stufen(P.gruen.schatten)} />
      {/* Handwerker: Stühle, Körbe, Rohre */}
      <Mensch x={-6} y={0} hemd={P.rot.licht} hose={P.blau.schatten} pose="sitzt" haar="hut" saat={3} /><Mensch x={18} y={0} hemd={P.petrol.licht} hose={P.holz.schatten} haar="zopf" saat={5} /><Li d="M-2 -8l22 -6" f={BAMBUS.licht} b={3} />
      {[-40, 50].map((x, i) => <g key={x} transform={`translate(${x} 4)`}><Li d="M-7 0v-23M7 0v-11M-7 -11h14M-7 -22h0M-9 -21h4M-7 -17h5M-7 -13h5" f={BAMBUS.licht} b={2} />{i === 1 && <Fl d="M12 0q-2 -9 1 -12h11q3 3 1 12z" f={BAMBUS.grund} />}</g>)}
      <g transform="translate(94 4)"><Li d={reihe(7, (i) => `M${-34 + (i % 2) * 3} ${-2 - i * 3.300}h66`).join('')} f={BAMBUS.grund} b={3} /><Li d={reihe(7, (i) => `M${-34 + (i % 2) * 3} ${-3 - i * 3.300}h66`).join('')} f={BAMBUS.kante} b={0.8} /><Fl d={reihe(7, (i) => `M${32 + (i % 2) * 3} ${-3.600 - i * 3.300}a1.600 1.600 0 1 0 0.1 0z`).join('')} f={HOLZ.dunkel} /></g>
      <g transform="translate(-96 5)"><Carabao reiter /></g><Fl d={graeser(-126, -104, 0, 9, 3, 0.8) + graeser(116, 140, 0, 9, 7, 0.8)} f={LAUB.licht} /><g transform="translate(70 7)"><Huhn f={N.weiss} /></g>
    </g>
  )
}

/* ---------------- Sigma: Wasserfall ---------------- */
/** Wasserläufe von oben nach unten, sie teilen sich an Felsnasen und laufen auf jedem Absatz wieder zusammen */
const SIGMA_WASSER: Strang[] = [
  // obere Stufe: breiter Strang links, schmaler rechts neben der Felsnase
  [[-12, -152, 9], [-14, -136, 9.5], [-13, -112, 12]], [[13, -150, 5], [16, -132, 5], [20, -112, 7]],
  // mittlere Stufe
  [[-30, -108, 4], [-34, -92, 4], [-33, -72, 6]], [[-6, -107, 10], [-6, -90, 11], [-9, -71, 13]], [[26, -108, 6], [32, -92, 6], [31, -72, 8]],
  // untere Stufe: Kaskaden bis ins Becken
  [[-42, -68, 6], [-46, -54, 6], [-47, -36, 8]], [[-13, -68, 9], [-13, -52, 10], [-16, -34, 13]], [[16, -68, 5], [19, -54, 5], [18, -34, 7]], [[42, -69, 6], [47, -54, 6], [49, -36, 8]],
]
export function SigmaWasserfall() {
  const [T, W2] = [FELS_TROCKEN, FELS_NASS]
  return (
    <g>
      {/* Wald dahinter */}
      <Krone saat={3} s={LAUB_KUEHL} lappen={6} ballen={[[-92, -128, 30, 20], [-58, -150, 28, 20], [-20, -166, 30, 17], [22, -166, 30, 17], [62, -154, 30, 20], [98, -134, 30, 22]]} />
      {/* Baumstämme stehen auf dem Fels, ihre Wurzeln greifen über die Kante (weiter unten) */}
      <g transform="translate(-76 -121)"><Baum h={74} b={78} saat={4} frei /></g><g transform="translate(74 -132)"><Baum h={66} b={80} saat={9} s={LAUB_WARM} frei /></g><g transform="translate(112 -92)"><Palme h={92} neig={10} saat={5} /></g>
      {/* Felswand, von hinten nach vorn; am Wasser nass und dunkel */}
      <Felsblock x={-6} y={-60} b={84} h={92} saat={5} s={W2} moos={0.3} />
      <Felsblock x={-52} y={-50} b={56} h={92} saat={8} s={T} moos={0.8} /><Felsblock x={52} y={-52} b={58} h={90} saat={12} s={T} moos={0.85} />
      <Felsblock x={-88} y={-22} b={58} h={102} saat={15} s={T} moos={0.8} /><Felsblock x={92} y={-24} b={62} h={78} saat={19} s={T} moos={0.8} />
      <Felsblock x={3} y={-104} b={17} h={50} saat={23} s={W2} moos={0.9} />
      <Felsblock x={-3} y={-34} b={104} h={77} saat={27} s={W2} moos={0.25} />
      <Felsblock x={-23} y={-70} b={13} h={36} saat={31} s={W2} moos={0.8} /><Felsblock x={13} y={-70} b={15} h={33} saat={33} s={W2} moos={0.7} />
      <Felsblock x={-1} y={-10} b={132} h={61} saat={37} s={W2} moos={0.25} />
      {SIGMA_WASSER.slice(0, 2).map((p, i) => <Wasserstrang key={i} p={p} saat={i * 5 + 2} />)}<Gischt x={2} y={-108} b={56} saat={3} h={5} />
      {SIGMA_WASSER.slice(2, 5).map((p, i) => <Wasserstrang key={i} p={p} saat={i * 5 + 21} />)}<Gischt x={0} y={-68} b={92} saat={8} h={5.500} />
      <Felsblock x={-31} y={-32} b={16} h={31} saat={41} s={W2} moos={0.9} /><Felsblock x={4} y={-31} b={14} h={26} saat={44} s={W2} moos={0.6} /><Felsblock x={32} y={-32} b={18} h={32} saat={47} s={W2} moos={0.9} />
      {SIGMA_WASSER.slice(5).map((p, i) => <Wasserstrang key={i} p={p} saat={i * 5 + 52} />)}
      {/* seitliche Vorsprünge */}
      <Felsblock x={-112} y={2} b={44} h={62} saat={51} s={T} moos={0.8} /><Felsblock x={-78} y={-4} b={40} h={46} saat={54} s={T} moos={0.7} /><Felsblock x={114} y={2} b={46} h={56} saat={57} s={T} moos={0.8} /><Felsblock x={80} y={-4} b={40} h={44} saat={60} s={T} moos={0.75} />
      <g transform="translate(-76 -119)"><Wurzeln b={38} h={42} saat={4} /></g><g transform="translate(74 -129)"><Wurzeln b={36} h={46} saat={9} /></g><g transform="translate(112 -92)"><Wurzeln b={24} h={22} saat={6} /></g>
      {([[-38, -118, 1, -1], [38, -120, 1, 1], [-55, -84, 0.9, -1], [57, -86, 1, 1], [-96, -58, 1.1, -1], [98, -52, 1, 1], [-62, -40, 0.9, 0], [66, -38, 0.9, 0], [2, -84, 0.7, 0], [-120, -26, 1, 0], [122, -20, 1, 0]] as const).map(([x, y, g, v], i) => <Farn key={i} x={x} y={y} g={g} v={v} saat={i * 3 + 2} />)}
      <Fl d={graeser(-130, -98, -57, 8, 3, 0.7) + graeser(98, 132, -51, 8, 6, 0.7)} f={LAUB.grund} />
      {/* Böschung: Der Fels steckt an den Seiten in Erde und Gebüsch */}
      <Fl d="M-158 6q8 -4 14 -13q6 -12 16 -13q9 2 12 12q10 6 14 14z" f={GRAS.schatten} /><Fl d="M-150 6q8 -2 13 -11q4 -8 11 -8q6 5 9 12q6 3 9 7z" f={GRAS.grund} /><Fl d="M166 6q-8 -4 -13 -12q-6 -12 -17 -12q-9 3 -12 12q-9 5 -12 12z" f={GRAS.grund} /><Fl d="M160 6q-8 -3 -12 -10q-5 -9 -12 -9q-1 8 5 12q6 4 9 7z" f={GRAS.licht} />
      <Krone saat={41} s={LAUB} lappen={4} ballen={[[-134, -12, 15, 10], [-120, -2, 14, 8], [-146, -2, 12, 7]]} /><Krone saat={47} s={LAUB_WARM} lappen={4} ballen={[[138, -10, 15, 10], [126, -1, 12, 7], [150, -1, 12, 7]]} />
      {/* Becken: hinten Gischt, zur Mitte tief, vorn über die Schwelle in den Bach */}
      <Bach p={[[34, 0, 9], [44, 14, 11], [40, 26, 13], [56, 37, 15]]} saat={4} />
      <Becken x={0} y0={-38} y1={6} l={80} r={82} saat={6} />
      <Gischt x={-46} y={-32} b={26} saat={12} /><Gischt x={-14} y={-30} b={40} saat={15} h={8} /><Gischt x={18} y={-30} b={24} saat={18} /><Gischt x={49} y={-32} b={26} saat={21} />
      <Spruehnebel x={0} y={-36} b={120} saat={3} />
      {/* Badende stehen bis zur Brust im Wasser */}
      <NurTag>{([[-34, -14, P.rot.licht, 'winkt'], [22, -9, P.ocker.licht, 'steht'], [54, -17, P.blau.licht, 'winkt']] as const).map(([x, y, f, pose], i) => <ImWasser key={i} id={`sigma-${i}`} x={x} y={y}><Mensch g={0.8} hemd={f} hose={f} pose={pose} haar={i === 1 ? 'lang' : 'kurz'} saat={i + 4} /></ImWasser>)}</NurTag>
      {/* Ufersteine; links sitzt jemand mit den Füßen im Wasser */}
      {([[-86, 6, 34, 20], [-62, 11, 26, 12], [-36, 12, 20, 9], [-12, 13, 22, 8], [14, 12, 18, 9], [66, 11, 24, 13], [88, 7, 32, 21]] as const).map(([x, y, b, h], i) => <Felsblock key={i} x={x} y={y} b={b} h={h} saat={i * 7 + 70} s={i % 2 ? W2 : T} moos={i % 2 ? 0.3 : 0.7} />)}
      <Mensch x={-84} y={-12} hemd={P.petrol.licht} hose={P.holz.schatten} pose="sitzt" haar="hut" saat={7} />
      {/* Pfad von der Straße ans Ufer, Rastbank aus Bambus, Schild */}
      <Fl d="M-96 39q-2 -12 14 -18q12 -5 16 -10l12 1q-2 9 -15 15q-9 5 -5 12z" f={mische(P.ocker.licht, P.holz.licht, 0.35)} /><Fl d="M-90 39q0 -10 13 -15q12 -5 15 -11l4 0.500q-2 8 -14 14q-10 5 -8 11.500z" f={mische(P.ocker.licht, P.creme.grund, 0.4)} />
      {/* Der Bach verschwindet in einem gemauerten Durchlass unter der Straße */}
      <Fl d="M32 42v-9q0 -6 6 -6h36q6 0 6 6v9z" f={FELS_TROCKEN.grund} /><Fl d="M32 33q0 -6 6 -6h36q6 0 6 6l-2 0.500q-1 -3.500 -5 -3.500h-34q-4 0 -5 3.500z" f={FELS_TROCKEN.kante} /><Fl d="M40 42q0 -11 16 -11t16 11z" f={FELS_NASS.tief} /><Fl d="M43 42q2 -4 13 -4t13 4z" f={mische(MEER.licht, N.glas, 0.3)} /><Li d="M36 36h4M34 40h5M73 36h5M72 40h7M46 29v2.500M66 29v2.500M56 27.500v3" f={FELS_TROCKEN.schatten} b={0.8} />
      <Fl d={graeser(-104, -90, 38, 7, 5, 0.8) + graeser(-60, -48, 34, 6, 8, 0.8) + graeser(72, 100, 30, 8, 9, 0.7) + graeser(10, 28, 32, 6, 4, 0.7) + graeser(-100, -74, 40, 5, 12, 0.9) + graeser(-66, -36, 15, 4, 14, 0.7)} f={GRAS.schatten} />
      <g transform="translate(104 24)"><Fl d="M-18 -8h36v2.400h-36zM-15 -6h2.400v9h-2.400zM12.600 -6h2.400v9h-2.400z" f={BAMBUS.schatten} /><Fl d="M-18 -8.500h36v1.300h-36z" f={BAMBUS.licht} /><Mensch x={-5} y={0} hemd={P.rot.licht} hose={P.blau.schatten} pose="sitzt" haar="zopf" saat={3} /><Fl d="M6 -8.500v-5h8v5z" f={P.ocker.grund} /><Fl d="M5.400 -14h9.200v1.400h-9.200z" f={P.ocker.licht} /></g>
      <g transform="translate(-116 26)"><Fl d="M-1.500 0v-24h3v24z" f={HOLZ.schatten} /><Fl d="M-15 -25h27l5 4.500l-5 4.500h-27z" f={HOLZ.licht} /><Fl d="M-15 -17h27l-1.200 1.200h-25.800z" f={HOLZ.schatten} /><Text x={-1.500} y={-18.500} t="FALLS" g={6} f={HOLZ.tief} /></g>
    </g>
  )
}
export const SigmaStroemung = () => <Stroemung straenge={SIGMA_WASSER} saat={4} />

/* ---------------- Dao: Hängebrücke zwischen zwei Hügeln ---------------- */
export function DaoBruecke() {
  const y = (x: number) => -64 + 22 * (1 - (x / 74) ** 2)
  const pfeiler = (x: number) => <g key={x}><Wand x={x - 13} y={-74} b={26} h={74} s={FELS} k={5} stein={7} saat={x + 90} /><Fl d={re(x - 13, -150, 8, 78) + re(x + 5, -150, 8, 78)} f={P.rot.grund} /><Fl d={re(x - 13, -150, 2.600, 78) + re(x + 5, -150, 2.600, 78)} f={P.rot.schatten} /><Fl d={re(x - 16, -152, 32, 6) + re(x - 13, -124, 26, 4)} f={P.rot.licht} /><Li d={`M${x - 7} -120l14 24M${x + 7} -120l-14 24`} f={P.rot.schatten} b={1.8} /><Fl d={`M${x - 18} -152L${x} -163L${x + 18} -152z`} f={PETROL.grund} /><Fl d={`M${x} -163L${x + 18} -152h-9z`} f={PETROL.licht} /></g>
  return (
    <g>
      <g transform="translate(-116 -30)"><Baum h={98} b={72} saat={6} frei /></g><g transform="translate(120 -32)"><Bambus h={118} b={50} n={9} saat={4} /></g>
      <Boden l={-136} r={136} o={0.16} />
      <Fl d="M-146 3q4 -46 34 -60q24 -12 40 -12q-8 34 6 72zM148 3q-4 -46 -34 -60q-24 -12 -40 -12q8 34 -6 72z" f={LAUB.grund} /><Fl d="M-146 3q4 -46 34 -60q-16 26 -12 60z" f={LAUB.schatten} /><Fl d="M148 3q-4 -46 -34 -60q18 26 12 60z" f={LAUB.licht} /><Fl d="M-72 -69q-8 34 6 72h10q-14 -34 -8 -70zM72 -69q8 34 -6 72h-10q14 -34 8 -70z" f={FELS.grund} />
      <Fl d={graeser(-138, -90, -34, 9, 3, 0.6) + graeser(92, 138, -34, 9, 6, 0.6) + graeser(-120, -84, -8, 9, 8, 0.6)} f={LAUB.kante} />
      {/* Schlucht mit Bach */}
      <Fl d="M-58 3q-6 -10 2 -16q56 -9 112 0q8 6 2 16z" f={mische(MEER.licht, N.glas, 0.3)} /><Fl d="M-40 -6q36 -4 66 -1l-4 1.600q-30 -2 -58 1zM-10 0h44l-4 1.600h-40z" f={N.weiss} o={0.75} />
      {pfeiler(-76)}{pfeiler(76)}
      {/* Tragseile, Hänger, Bohlen */}
      <path d="M-134 -58L-76 -148Q0 -34 76 -148L134 -58" fill="none" stroke={EISEN.schatten} strokeWidth="2.6" /><Li d={reihe(15, (i) => { const x = -63 + i * 9; const o = -148 + 2 * 57 * ((x + 76) / 152) * (1 - (x + 76) / 152) * 2; return `M${z(x)} ${z(o)}V${z(y(x))}` }).join('')} f={EISEN.grund} b={1.1} />
      <path d={'M' + reihe(23, (i) => { const x = -74 + i * 6.727; return `${z(x)} ${z(y(x) + 3)}` }).join('L')} fill="none" stroke={HOLZ.tief} strokeWidth="4" /><path d={'M' + reihe(23, (i) => { const x = -74 + i * 6.727; return `${z(x)} ${z(y(x))}` }).join('L')} fill="none" stroke={HOLZ.licht} strokeWidth="4" strokeDasharray="5 1.300" /><path d={'M' + reihe(23, (i) => { const x = -74 + i * 6.727; return `${z(x)} ${z(y(x) - 14)}` }).join('L')} fill="none" stroke={BAMBUS.licht} strokeWidth="1.400" />
      <Fl d={re(-134, -66, 60, 4) + re(74, -66, 60, 4)} f={HOLZ.licht} /><Fl d={re(-134, -62, 60, 2) + re(74, -62, 60, 2)} f={HOLZ.tief} />
      <Mensch x={-42} y={y(-42) - 1} hemd={P.ocker.licht} hose={P.blau.schatten} haar="hut" last="korb" pose="geht" saat={3} /><Mensch x={6} y={y(6) - 1} hemd={P.rot.licht} hose={P.petrol.schatten} haar="lang" pose="winkt" saat={5} /><Mensch x={34} y={y(34) - 1} g={0.8} hemd={P.petrol.licht} hose={P.blau.schatten} pose="geht" saat={7} /><Mensch x={-102} y={-66} hemd={P.blau.licht} hose={P.holz.schatten} haar="kappe" pose="geht" saat={9} />
      <g transform="translate(-14 2)"><Reiher /></g><g transform="translate(106 -14)"><Busch b={32} h={16} saat={3} bluete={P.ocker.licht} /></g><g transform="translate(-104 -6)"><Banane h={44} saat={5} /></g>
    </g>
  )
}

/* ---------------- Dumarao: Hügelland mit Viehweiden ---------------- */
export function DumaraoHuegel() {
  const rind = (x: number, y: number, g: number, f: string, v = 1) => { const s = stufen(f); return <g key={x} transform={`translate(${x} ${y}) scale(${g * v} ${g})`}><Fl d="M-14 -4h3v10h-3zM-8 -4h3v10h-3zM6 -4h3v10h-3zM11 -4h3v10h-3z" f={s.schatten} /><Fl d="M-16 -15q8 -3 26 -2q7 1 6 8q-2 8 -9 8h-18q-7 -4 -5 -14z" f={s.grund} /><Fl d="M-16 -15q8 -3 26 -2q3 1 5 3q-18 -2 -31 2z" f={s.licht} /><Fl d="M12 -18q6 -4 11 0l4 5q-1 4 -6 3l-8 -2z" f={s.grund} /><Fl d="M14 -18l-2 -5l5 3zM20 -19l3 -4l0 5z" f={P.creme.licht} /><circle cx="20" cy="-15" r="0.9" fill={N.dunkel} /><Li d="M-16 -14q-4 6 -2 13" f={s.schatten} b={1.3} /></g> }
  return (
    <g>
      <Boden l={-140} r={142} o={0.12} />
      {/* gestaffelte Hügel, der höchste mit Gipfelhütte */}
      <Fl d="M-60 3Q-10 -72 40 -100Q56 -106 74 -96Q122 -56 156 3z" f={LAUB.licht} /><Fl d="M-60 3Q-10 -72 40 -100Q18 -56 22 3z" f={LAUB.grund} /><Fl d="M74 -96Q122 -56 156 3h-34Q106 -52 62 -102z" f={stufen(P.gruen.licht).licht} />
      <Fl d="M-152 3Q-126 -52 -88 -66Q-60 -70 -30 -38Q-8 -14 0 3z" f={LAUB.grund} /><Fl d="M-152 3Q-126 -52 -88 -66Q-106 -36 -108 3z" f={LAUB.schatten} /><Fl d="M-72 -65Q-52 -62 -30 -38Q-8 -14 0 3h-26Q-40 -44 -72 -65z" f={LAUB.licht} />
      {/* Höhenlinien als Trampelpfade, Weg zum Gipfel */}
      <Fl d="M34 3q-16 -14 6 -24q30 -9 22 -24q-14 -12 0 -26q10 -10 2 -26h7q12 16 1 28q-10 12 2 24q12 18 -18 30q-18 8 0 18z" f={mische(P.ocker.licht, P.creme.grund, 0.3)} /><Li d="M-124 -24q30 -9 60 -2t44 2M-112 -42q24 -7 58 0M88 -58q18 6 30 20M96 -34q20 4 34 14" f={LAUB.schatten} b={1.2} o={0.7} />
      <Fl d={reihe(20, (i) => { const x = -140 + i * 15; const h = x < -10 ? 60 * Math.exp(-(((x + 80) / 44) ** 2)) : 92 * Math.exp(-(((x - 58) / 50) ** 2)); return graeser(x, x + 14, -h * zufall(i * 3) * 0.85 - 2, 8, i, 0.6) }).join('')} f={LAUB.kante} />
      {/* Gipfel: Hütte, Fahne, einzelner Baum */}
      <g transform="translate(58 -99) scale(1.080)"><Kubo b={58} pfahl={11} wand={21} dach={30} first={10} veranda="rechts" blumen={P.rot.licht} saat={5} /></g><g transform="translate(102 -78)"><Baum h={62} b={50} saat={8} frei /></g><g transform="translate(16 -78)"><Palme h={84} neig={-8} saat={4} /></g>
      <g transform="translate(-86 -64)"><Baum h={92} b={96} saat={3} frei /></g><Mensch x={-74} y={-60} hemd={P.rot.licht} hose={P.blau.schatten} haar="hut" saat={2} />
      <g transform="translate(-100 -4)"><Bambuszaun x0={-40} x1={96} saat={5} /></g>
      {rind(-52, -34, 0.9, P.terra.licht)}{rind(-112, -26, 0.95, P.creme.schatten, -1)}{rind(110, -30, 0.86, P.holz.licht)}{rind(-18, -8, 1.050, P.creme.grund, -1)}
      <Mensch x={48} y={-12} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="hut" pose="geht" saat={6} /><Mensch x={62} y={-46} g={0.86} hemd={P.blau.licht} hose={P.holz.schatten} last="korb" pose="geht" saat={7} /><g transform="translate(130 0)"><Busch b={34} h={17} saat={4} bluete={P.ocker.licht} /></g>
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
      <Fl d={re(-92, -36, 184, 6)} f={HOLZ.kante} /><Fl d={re(-92, -30, 184, 3)} f={HOLZ.tief} /><Fl d={re(-80, -72, 160, 36)} f={INNEN_W} /><Fl d={re(-80, -72, 160, 14)} f={INNEN} o={0.6} />
      <Flechtwand x={-80} y={-70} b={38} h={34} saat={3} /><Flechtwand x={42} y={-70} b={38} h={34} saat={6} /><Fl d={re(-70, -62, 18, 16) + re(52, -62, 18, 16)} f={INNEN_W} /><Fl d="M-72 -62h22l4 -6h-22zM50 -62h22l4 -6h-22z" f={BAMBUS.kante} />
      {muster(-80, -45, 38, 8, 0)}{muster(42, -45, 38, 8, 2)}
      <Fl d={reihe(5, (i) => re(-42 + i * 20.500, -72, 4, 36)).join('')} f={HOLZ.grund} />
      {/* Gong und Trommel */}
      <Li d="M-22 -70v11" f={EISEN.licht} b={1} /><circle cx="-22" cy="-52" r="8.4" fill={GOLD.schatten} /><circle cx="-21.400" cy="-52.600" r="7.4" fill={GOLD.grund} /><circle cx="-21" cy="-53" r="3" fill={GOLD.kante} /><Fl d="M20 -36q-3 -9 0 -18h12q3 9 0 18z" f={P.rot.grund} /><Fl d="M19 -54h14v3h-14zM19 -39h14v3h-14z" f={P.creme.licht} /><Li d="M20 -51l6 12l6 -12" f={P.ocker.licht} b={0.9} />
      <Mensch x={-8} y={-36} hemd={P.rot.grund} hose={P.rot.schatten} haar="lang" pose="winkt" saat={3} /><Fl d="M-13 -48h10v2h-10z" f={P.ocker.licht} /><Mensch x={10} y={-36} hemd={P.rot.grund} hose={N.dunkel} haar="kurz" pose="winkt" saat={5} spiegel /><Fl d="M5 -58q5 -4 10 0v2h-10z" f={P.rot.grund} />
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
