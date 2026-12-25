// Die Schulen am Weg („Eskwelahan“): zwölf Grundentwürfe, je nach Ort in anderer Form, Farbe und Umgebung.
// Schlüssel: Linie.laufende Nummer der Schule auf der Linie.
import { NurTag } from './spaet'
import type { ReactNode } from 'react'
import { flussSchule } from './motive'
import { mische, N, P, ton } from '../farben'
import { Balken, Baluster, BAMBUS, BETON, BLECH, EISEN, Fahnen, Fl, HOLZ, INNEN, INNEN_W, LAMPE, Li, re, reihe, stufen, Text, Topf, z } from '../bauten/teile'
import { Arkade, Band, Boden, Dreieck, Glas, Portal, Saeule, Stufenfuss, Turm, Uhr, Wand } from './bauteile-wz'
import { Bambuszaun, Baumrunde } from './dorfleben'
import { Busch, graeser, LAUB, Mensch, Palme } from './natur'
import { Blechdach, Dorfschule, Flagge, Nipadach } from './provinz'
import { Bergschule, Containerschule, Escuela, Glockenschule, Inselkinder, Laubengang, Lesehalle, Mangrovenschule, Maskenschule, Oberschule } from './schulen2'
import { fischzaun, regatta, sandbank, sandburg, seetang } from './strandmotive'
import { angler, badestelle, fischdampfer, schulkutter } from './hafenmotive'
import type { Ortsbild } from './stationen'
import { Fahrrad } from './strasse'
import { GOLD, Q } from './wahrzeichen'
import { Beet } from './wege'
import { ARTDECO, BETON as BETONHAUS, haus, land } from './zeile'

/** Schulkind: weißes Hemd, dunkle Hose oder Rock, Ranzen */
const Kind = ({ x, y = 5, i = 0, pose = 'steht', spiegel, halb }: { halb?: boolean; x: number; y?: number; i?: number; pose?: 'steht' | 'geht' | 'winkt' | 'sitzt'; spiegel?: boolean }) => (
  <NurTag><Mensch x={x} y={y} g={0.74 + (i % 3) * 0.05} hemd={N.weiss} hose={i % 2 ? P.blau.schatten : P.rot.schatten} haar={(['kurz', 'zopf', 'lang', 'kappe'] as const)[i % 4]} pose={pose} last={pose === 'geht' && i % 2 === 0 ? 'tasche' : undefined} saat={i} spiegel={spiegel} halb={halb} /></NurTag>
)
const Lehrer = ({ x, y = 5, f = P.ocker.licht, i = 1 }: { x: number; y?: number; f?: string; i?: number }) => <Mensch x={x} y={y} hemd={f} hose={P.petrol.schatten} haar={i % 2 ? 'lang' : 'kurz'} saat={i} pose="winkt" />
const Tafel = ({ x, y, b = 34, h = 17, t = 'A B C' }: { x: number; y: number; b?: number; h?: number; t?: string }) => (
  <g>
    <Fl d={re(x - b / 2 - 1.2, y - 1.2, b + 2.4, h + 2.4)} f={HOLZ.licht} /><Fl d={re(x - b / 2, y, b, h)} f={mische(P.gruen.schatten, N.dunkel, 0.35)} />
    <Text x={x} y={y + h * 0.52} g={7} f={N.weiss} t={t} /><Li d={`M${x - b * 0.36} ${y + h * 0.76}h${b * 0.5}`} f={N.weiss} b={0.7} o={0.7} />
  </g>
)

/** Zweistöckiger Betonbau mit offenen Gängen und Treppenhaus */
function Betonschule({ f, a, name, saat, b = 190 }: { f: string; a: string; name: string; saat: number; b?: number }) {
  const [s, c, k] = [stufen(f), stufen(ton(P.creme.licht, 0, 0.7)), stufen(a)]
  const [l, n, w] = [-b / 2, 5, (b - 40) / 5]
  const gang = (y: number, oben: boolean) => (
    <g>
      <Fl d={re(l, y - 36, b - 40, 36)} f={s.schatten} /><Fl d={re(l, y - 36, b - 40, 7)} f={s.tief} />
      {reihe(n, (i) => (
        <g key={i}>
          <Fl d={re(l + i * w + 4, y - 26, 8.4, 26)} f={k.grund} /><Fl d={re(l + i * w + 5.2, y - 24, 6, 7)} f={(i + saat) % 3 ? N.glasS : INNEN_W} /><Fl d={re(l + i * w + 11.6, y - 26, 0.8, 26)} f={k.kante} />
          <Fl d={re(l + i * w + 15, y - 25, w - 19, 13)} f={(i + saat) % 2 ? INNEN_W : N.glasS} /><Fl d={reihe(4, (j) => re(l + i * w + 15, y - 24 + j * 3.4, w - 19, 1.2)).join('')} f={c.licht} /><Fl d={re(l + i * w + 14, y - 12, w - 17, 1.6)} f={c.kante} />
        </g>
      ))}
      {oben && <><Kind x={l + 32} y={y} i={saat} /><Kind x={l + 88} y={y} i={saat + 1} pose="winkt" /></>}
      <Fl d={re(l, y - 10, b - 40, 10)} f={c.grund} /><Fl d={re(l, y - 10, b - 40, 1.4)} f={c.kante} /><Fl d={reihe(Math.floor((b - 44) / 5), (i) => re(l + 3 + i * 5, y - 7, 2.6, 5)).join('')} f={c.schatten} />
      {reihe(n + 1, (i) => <g key={i}><Fl d={re(l + i * w - 2 + (i ? 0 : 2), y - 36, 4.4, 36)} f={c.licht} /><Fl d={re(l + i * w - 2 + (i ? 0 : 2), y - 36, 1.4, 36)} f={c.schatten} /></g>)}
    </g>
  )
  return (
    <g>
      <Boden l={l} r={b / 2} />
      {gang(0, false)}{gang(-40, true)}
      <Balken x={l - 3} y={-40} b={b - 34} h={4.4} t={4} s={c} auf={s.schatten} /><Balken x={l - 5} y={-81} b={b - 30} h={6} t={5} s={c} auf={s.schatten} />
      <g transform={`translate(${l + (b - 40) / 2} -81)`}><Blechdach b={b - 26} h={17} first={(b - 40) / 2 - 8} s={k} saat={saat} rost={0.12} wb={b - 60} /></g>
      {/* Treppenhaus mit Uhr */}
      <Wand x={b / 2 - 42} y={-112} b={42} h={112} s={s} k={6} />
      <Balken x={b / 2 - 45} y={-115} b={48} h={5} t={4} s={c} auf={s.grund} />
      <Uhr x={b / 2 - 21} y={-95} r={9} s={c} wann={[7, 35]} />
      <Fl d={reihe(5, (i) => re(b / 2 - 32, -76 + i * 8, 22, 4.6)).join('')} f={N.glasS} /><Fl d={reihe(5, (i) => re(b / 2 - 32, -76 + i * 8, 22, 1)).join('')} f={s.dunkel} />
      <Portal x={b / 2 - 21} b={20} h={29} s={c} auf={s.grund} form="gerade" d={k} />
      <Band x={l + (b - 40) / 2} y={-99} t={name} g={7} s={k} />
      <Fahnen l={[[l + 3, -76, 4, 9], [b / 2 - 38, -106, 5, 18], [b / 2 - 8, -106, 4, 13]]} auf={s.grund} o={0.26} />
      <g transform={`translate(${l + 8} 2)`}><Busch b={24} h={12} saat={saat} bluete={P.rot.licht} /></g>
    </g>
  )
}

/** Kindergarten: bunt, runde Fenster, Rutsche und Wippe */
function Kindergarten({ f, a, name, saat }: { f: string; a: string; name: string; saat: number }) {
  const [s, k, c] = [stufen(f), stufen(a), stufen(ton(P.creme.licht, 0, 0.7))]
  const g = stufen(P.gruen.grund)
  return (
    <g>
      <Boden l={-76} r={60} />
      <Wand x={-72} y={-46} b={130} h={46} s={s} k={6} />
      <Fl d="M-72 -14q8 -8 16 0t16 0t16 0t16 0t16 0t16 0t16 0t18 -2V0H-72z" f={g.licht} /><Fl d="M-72 -8q8 -7 16 0t16 0t16 0t16 0t16 0t16 0t16 0t18 -2V0H-72z" f={g.grund} />
      {[-54, -28, 36].map((x, i) => <g key={x}><circle cx={x - 1} cy="-27" r="11" fill={s.tief} /><circle cx={x} cy="-28.4" r="11" fill={[k, c, g][i].licht} /><circle cx={x} cy="-28.4" r="8.4" fill={i === 1 ? INNEN_W : N.glasS} /><Li d={`M${x - 8.4} -28.4h16.8M${x} -36.8v16.8`} f={c.kante} b={1.5} /><path d={`M${x - 8} -30a8.4 8.4 0 0 1 16 0z`} fill={N.dunkel} opacity="0.25" /></g>)}
      <Portal x={5} b={20} h={33} s={c} auf={s.grund} d={k} />
      <Fl d="M-16 -34h42l-5 -9h-32z" f={k.licht} /><Fl d={reihe(4, (i) => `M${-16 + i * 10.5} -34h5.2l-3 -9h-4z`).join('')} f={c.licht} />
      <g transform="translate(-7 -46)"><Blechdach b={146} h={28} first={48} s={k} saat={saat} rost={0.05} wb={130} /></g>
      <Fl d={re(-20, -92, 26, 22)} f={c.licht} /><Fl d={re(-20, -92, 4, 22)} f={c.schatten} /><Fl d="M-25 -91L-7 -108L11 -91z" f={g.grund} /><Fl d="M-7 -108L11 -91h-9z" f={g.licht} /><circle cx="-7" cy="-81" r="6" fill={k.grund} /><circle cx="-7" cy="-81" r="4.4" fill={P.ocker.licht} /><Fl d={reihe(8, (i) => { const w = (i * Math.PI) / 4; return `M${z(-7 + Math.cos(w) * 5)} ${z(-81 + Math.sin(w) * 5)}l${z(Math.cos(w) * 2)} ${z(Math.sin(w) * 2)}l0.6 -0.8z` }).join('')} f={P.ocker.licht} />
      <Band x={-7} y={-57} t={name} g={6.4} s={stufen(P.blau.grund)} />
      {/* Rutsche, Wippe, bunter Zaun */}
      <g transform="translate(92 4)">
        <Li d="M-15 0V-34M-6 0V-34" f={P.rot.grund} b={2} /><Li d={reihe(5, (i) => `M-15 ${-6 - i * 6}h9`).join('')} f={P.rot.licht} b={1.4} />
        <Fl d="M-18 -36h16v3h-16z" f={P.blau.grund} /><path d="M-4 -34q12 4 18 20q4 12 14 11v4q-14 2 -19 -11q-5 -14 -13 -19z" fill={P.ocker.licht} /><path d="M-4 -34q12 4 18 20q4 12 14 11v1.4q-12 1 -16 -11q-5 -14 -16 -20z" fill={P.ocker.grund} />
        <Fl d="M-20 -46l10 -9l10 9z" f={P.gruen.grund} /><Li d="M-18 -46v10M-2 -46v10" f={P.rot.grund} b={1.6} /><Kind x={-10} y={-36} i={1} pose="winkt" />
      </g>
      <Fl d={reihe(9, (i) => `M${-124 + i * 6} 2v-13l2 -3l2 3v13z`).join('')} f={P.ocker.licht} /><Fl d={reihe(4, (i) => `M${-118 + i * 12} 2v-13l2 -3l2 3v13z`).join('')} f={P.petrol.licht} /><Fl d={re(-125, -9, 54, 1.6) + re(-125, -3.4, 54, 1.6)} f={c.schatten} />
      <Kind x={-40} i={2} pose="geht" /><Kind x={-26} i={5} /><Lehrer x={48} f={P.rot.licht} i={3} />
    </g>
  )
}

/** Bücherei: Säulenvorhalle, offenes Buch im Giebel, Leseplatz */
function Buecherei({ f, a, name, saat }: { f: string; a: string; name: string; saat: number }) {
  const [s, k, c] = [stufen(f), stufen(a), stufen(ton(P.creme.licht, 0, 0.7))]
  const buch = (x: number, y: number, g: number, r: string) => <g transform={`translate(${x} ${y}) scale(${g})`}><Fl d="M0 0q-7 -5 -15 -2v-12q8 -3 15 2q7 -5 15 -2v12q-8 -3 -15 2z" f={r} /><Fl d="M0 -1.6q-7 -4.6 -13.4 -2v-11q7 -2 13.4 2.4z" f={N.weiss} /><Fl d="M0 -1.6q7 -4.6 13.4 -2v-11q-7 -2 -13.4 2.4z" f={P.creme.licht} /><Li d="M-11 -11q5 -1 9 1M-11 -8q5 -1 9 1M2 -10q5 -2 9 -1M2 -7q5 -2 9 -1" f={P.creme.schatten} b={0.8} /></g>
  return (
    <g>
      <Boden l={-90} r={90} />
      {[-88, 40].map((x) => (
        <g key={x}>
          <Wand x={x} y={-66} b={48} h={66} s={s} />
          {[x + 6, x + 27].map((q, i) => <g key={q}><Glas x={q} y={-52} b={15} h={32} s={c} nx={2} ny={3} warm={i === 0} auf={s.grund} />{[0, 1, 2].map((r) => <g key={r}>{[0, 1, 2].map((f) => <Fl key={f} d={reihe(5, (j) => ((j + r + f + i) % 3 === 0 ? re(q + 1.4 + j * 2.5, -52 + (r + 1) * 10.67 - 1.9 - (5.2 + ((j * 2 + r) % 3) * 0.9), 2, 5.2 + ((j * 2 + r) % 3) * 0.9) : '')).join('')} f={[P.rot.licht, P.ocker.licht, P.petrol.schatten][f]} />)}<Fl d={re(q + 0.8, -52 + (r + 1) * 10.67 - 1.9, 13.4, 1)} f={HOLZ.licht} /></g>)}</g>)}
          <Fl d={re(x, -9, 48, 9)} f={c.schatten} /><Balken x={x - 3} y={-69} b={54} h={5} t={4} s={c} auf={s.grund} /><Baluster x={x + 2} y={-77} b={44} h={8} s={c} schritt={4} />
        </g>
      ))}
      <Wand x={-42} y={-78} b={84} h={78} s={s} k={4} />
      <Fl d={re(-38, -62, 76, 62)} f={s.tief} /><Portal x={0} b={24} h={44} s={c} auf={s.schatten} form="gerade" d={k} />
      {[-28, 28].map((x) => <Glas key={x} x={x - 6} y={-50} b={12} h={26} s={c} nx={2} ny={3} />)}
      <Stufenfuss x={0} b={86} s={Q} n={3} />
      {[-36, -17, 17, 36].map((x) => <Saeule key={x} x={x} y={-6} h={62} b={7} s={c} />)}
      <Balken x={-48} y={-78} b={96} h={11} t={5} s={c} auf={s.grund} /><Text x={0} y={-69.8} g={7} f={k.schatten} t={name} />
      <Dreieck x={0} y={-78} b={96} h={32} s={c} f={k.licht} />{buch(0, -82, 0.8, k.schatten)}
      {/* Leseplatz unter dem Baum, Bücherwagen */}
      <g transform="translate(120 0)"><Baumrunde h={88} b={70} saat={saat} /></g>
      <Kind x={108} i={1} pose="sitzt" /><Kind x={130} i={2} pose="sitzt" spiegel />
      <g transform="translate(-108 4)"><Fl d={re(-14, -20, 28, 16)} f={k.grund} /><Fl d={re(-14, -20, 28, 1.6) + re(-14, -12.6, 28, 1.4)} f={k.kante} /><Fl d={reihe(9, (i) => re(-12.6 + i * 2.9, -26 + (i % 3), 2.2, 6 - (i % 3))).join('')} f={P.ocker.licht} /><Fl d={reihe(4, (i) => re(-9.7 + i * 5.8, -25.4, 2.2, 5.4)).join('')} f={P.rot.licht} /><Fl d={reihe(8, (i) => re(-12 + i * 3, -11, 2, 6)).join('')} f={P.petrol.licht} />{[-9, 9].map((x) => <circle key={x} cx={x} cy="-2" r="2.6" fill={N.dunkel} />)}</g>
      <Kind x={-88} i={3} />
    </g>
  )
}

/** Unterricht im Freien unter einem großen Nipadach */
function Nipaklasse({ saat, name, f = P.petrol.grund }: { saat: number; name: string; f?: string }) {
  return (
    <g>
      <Boden l={-92} r={92} o={0.16} />
      <Fl d={re(-84, -6, 168, 6)} f={HOLZ.schatten} /><Fl d={re(-84, -6, 168, 1.6)} f={HOLZ.kante} /><Fl d={re(-78, -48, 156, 42)} f={ton(LAUB.grund, 0.06, 0.7)} o={0.5} />
      {[-76, -26, 26, 76].map((x) => <g key={x}><Fl d={re(x - 2, -52, 4, 46)} f={BAMBUS.grund} /><Fl d={re(x + 0.6, -52, 1.2, 46)} f={BAMBUS.kante} /><Li d={`M${x} -38l-10 -12M${x} -38l10 -12`} f={BAMBUS.schatten} b={1.8} /></g>)}
      <Tafel x={-49} y={-42} b={34} h={20} t="1 2 3" /><Li d="M-62 -21l-4 15M-36 -21l4 15" f={HOLZ.schatten} b={1.6} />
      <Mensch x={-24} y={-6} hemd={P.ocker.licht} hose={P.blau.schatten} haar="lang" pose="winkt" saat={saat} spiegel />
      {reihe(5, (i) => <g key={i}><Fl d={re(-6 + i * 16, -14, 12, 1.8)} f={HOLZ.licht} /><Li d={`M${-4 + i * 16} -12.4v6.4M${4 + i * 16} -12.4v6.4`} f={HOLZ.schatten} b={1.1} /><Kind x={i * 16 + 2} y={-6} i={i + saat} pose="sitzt" spiegel /></g>)}
      <Li d="M-70 -50q18 8 34 0t34 0t34 0t36 0" f={HOLZ.schatten} b={0.7} />{reihe(10, (i) => <Fl key={i} d={`M${-66 + i * 14.4} -48h5l-2.5 6z`} f={[P.rot.licht, P.ocker.licht, P.petrol.licht, N.weiss][i % 4]} />)}
      <g transform="translate(0 -50)"><Nipadach b={196} h={52} first={58} saat={saat} frisch wb={156} /></g>
      <g transform="translate(0 -58)"><Li d="M-26 4v-9M26 4v-9" f={HOLZ.schatten} b={1.2} /><Band x={0} y={0} t={name} g={6.6} s={stufen(f)} /></g>
      <Li d="M8 -72v10" f={HOLZ.schatten} b={0.1} />
      <g transform="translate(118 3)"><Fl d={re(-1.4, -28, 2.8, 28)} f={HOLZ.schatten} /><Fl d="M-9 -28L0 -35L9 -28z" f={BAMBUS.schatten} /><Fl d="M-4 -26h8l1.6 8h-11.2z" f={GOLD.grund} /><Fl d={re(-6, -18.6, 12, 1.6)} f={GOLD.kante} /></g>
      <g transform="translate(-116 3)"><Bambuszaun x0={-20} x1={18} saat={saat} kreuz /></g>
      <Kind x={104} i={4} pose="geht" spiegel />
    </g>
  )
}

/** Fahnenappell vor der langen Schule: Kinder in Reihen */
function Appell({ f, dach, name, saat }: { f: string; dach: string; name: string; saat: number }) {
  return (
    <g>
      <g transform="translate(-6 0)"><Dorfschule b={172} saat={saat} f={f} dach={dach} name={name} /></g>
      <Flagge x={106} h={92} />
      <Fl d="M92 2h30l-4 -7h-22z" f={BETON.licht} /><Fl d="M92 2h30l-0.8 -1.4h-28.4z" f={BETON.schatten} />
      {reihe(8, (i) => <Kind key={i} x={-118 + i * 11 + (i > 3 ? 110 : 0)} y={5 + (i % 2) * 3} i={i + saat} spiegel={i > 3} />)}
      <Lehrer x={92} y={6} f={P.petrol.licht} i={saat} />
    </g>
  )
}

/** Alte Klosterschule: Arkaden, Turm mit Kuppel, Ziegeldach */
function Kolleg({ f, a, name, saat }: { f: string; a: string; name: string; saat: number }) {
  const [s, k, c] = [stufen(f), stufen(a), stufen(ton(P.creme.licht, 0, 0.7))]
  return (
    <g>
      <Boden l={-112} r={112} />
      <g transform="translate(0 -88)"><Blechdach b={230} h={24} first={88} s={k} saat={saat} rost={0} wb={216} /></g>
      <Wand x={-108} y={-88} b={216} h={88} s={s} k={6} />
      <Arkade x={-108} b={84} n={3} h={44} s={c} renderFeld={(i) => (i === 1 ? <Kind x={0} y={0} i={saat} /> : <circle cx="0" cy="-26" r="1.7" fill={LAMPE} />)} /><Arkade x={24} b={84} n={3} h={44} s={c} renderFeld={(i) => (i === 2 ? <Kind x={0} y={0} i={saat + 1} pose="winkt" /> : <circle cx="0" cy="-26" r="1.7" fill={LAMPE} />)} />
      {[-94, -66, -38, 38, 66, 94].map((x, i) => <g key={x}><Glas x={x - 7} y={-76} b={14} h={24} s={c} nx={2} ny={3} warm={(i + saat) % 3 === 0} auf={s.grund} /><Fl d={`M${x - 9} -78q9 -7 18 0z`} f={c.licht} /></g>)}
      <Balken x={-111} y={-47} b={222} h={3.6} t={4} s={c} auf={s.grund} /><Balken x={-112} y={-91} b={224} h={5} t={4} s={c} auf={s.grund} />
      <Turm x={0} s={s} q={c} haube="kuppel" d={k} hh={20} kreuz ecken="pfeiler" saat={saat} stock={[{ b: 50, h: 96, innen: 'tor', f: [24, 42] }, { b: 36, h: 32, innen: 'glocke', f: [15, 24], bruestung: true }]} />
      <Uhr x={0} y={-80} r={9} s={c} wann={[8, 15]} />
      <Band x={0} y={-61} t={name} g={5.6} s={k} b={42} />
      <Fahnen l={[[-104, -84, 5, 20], [98, -84, 5, 16], [-20, -92, 4, 14]]} auf={s.grund} o={0.28} />
      {[-122, 124].map((x) => <g key={x} transform={`translate(${x} 2)`}><Palme h={78} neig={x > 0 ? 6 : -6} saat={x + saat} /></g>)}
      <Kind x={-60} i={2} pose="geht" /><Kind x={-46} i={3} pose="geht" />
    </g>
  )
}

/** Sternwarte und Labor: runde Kuppel mit Fernrohr */
function Wissenschaft({ f, a, name, saat }: { f: string; a: string; name: string; saat: number }) {
  const [s, k, c] = [stufen(f), stufen(a), stufen(ton(P.creme.licht, 0, 0.7))]
  return (
    <g>
      <Boden l={-100} r={96} />
      <Wand x={-96} y={-58} b={120} h={58} s={s} /><Fl d={re(-96, -10, 120, 10)} f={k.grund} /><Fl d={re(-96, -10, 120, 1.2)} f={k.kante} />
      {reihe(3, (i) => <Glas key={i} x={-88 + i * 36} y={-47} b={29} h={28} s={c} nx={3} ny={2} warm={(i + saat) % 2 === 0} auf={s.grund} />)}
      {/* Kolben und Modelle im Fenster */}
      <Fl d="M-78 -20l5 -9v-5h4v5l5 9z" f={P.petrol.licht} /><Fl d="M-41 -20v-10h4v10zM-34 -20v-14h4v14z" f={P.rot.licht} /><circle cx="-4" cy="-28" r="6" fill={P.blau.licht} /><Fl d="M-8 -31q4 -2 5 1q2 3 -2 4q-3 0 -3 -5z" f={P.gruen.licht} /><Fl d={re(-7, -21.6, 6, 1.8)} f={HOLZ.licht} />
      <Balken x={-99} y={-62} b={124} h={5} t={4} s={c} auf={s.grund} />
      <Band x={-36} y={-76} t={name} g={7} s={k} /><Li d="M-60 -65v3M-12 -65v3" f={EISEN.grund} b={1.2} />
      {/* Sonnenkollektoren und Antenne */}
      <Fl d="M-92 -62l5 -11h16l-3 11z" f={P.blau.schatten} /><Li d="M-88 -66h16M-86 -70h16M-84 -62l3 -11" f={P.blau.licht} b={0.7} />
      <Fl d={re(20, -84, 70, 84)} f={c.grund} /><Fl d={re(20, -84, 10, 84)} f={c.schatten} /><Fl d={re(82, -84, 8, 84)} f={c.kante} />
      <Portal x={55} b={22} h={34} s={k} auf={c.grund} />{[36, 74].map((x) => <Glas key={x} x={x - 4} y={-66} b={8} h={18} s={k} nx={1} ny={2} />)}
      <Balken x={16} y={-88} b={78} h={6} t={4} s={k} auf={c.grund} /><Baluster x={20} y={-96} b={70} h={8} s={c} schritt={5} />
      <path d="M22 -96q0 -36 33 -38q33 2 33 38z" fill={k.grund} /><path d="M22 -96q0 -36 33 -38q-20 8 -20 38z" fill={k.schatten} /><path d="M88 -96q0 -36 -33 -38q24 10 23 38z" fill={k.licht} />
      {/* offener Spalt: Rippen im Dunkeln, das Rohr steht auf seiner Gabel und schaut oben heraus */}
      <path d="M45 -97q-2 -24 6 -37q9 -1.500 16 0.400q11 11 12 36.600z" fill={INNEN} /><Fl d="M48 -97q-2 -22 5.500 -35l1.600 0q-7 13 -5 35zM70 -132.500q8 12 8.500 35.500h-1.600q-0.600 -23 -8.300 -35.600z" f={k.schatten} o={0.7} /><Li d="M49 -112h27M51 -123h21" f={mische(k.schatten, INNEN, 0.4)} b={1} />
      <Fl d="M55 -97l3 -13h4l3 13z" f={EISEN.grund} /><Fl d="M61 -110h1.500l2.500 13h-2z" f={EISEN.licht} />
      <g transform="translate(60 -110) rotate(-62)"><Fl d="M-9 -3h6v6h-6z" f={EISEN.licht} /><Fl d="M-4 -5h31v10h-31z" f={N.weiss} /><Fl d="M-4 -5h31v3.200h-31z" f={N.betonS} /><Fl d="M-4 -5h2.400v10h-2.400zM9 -5h2.400v10h-2.400z" f={k.grund} /><Fl d="M26 -6.200h5v12.400h-5z" f={EISEN.grund} /><Fl d="M31 -5q2.600 5 0 10z" f={P.petrol.licht} /></g>
      <Fl d="M41 -98q-3 -24 9 -36.500l3.400 -0.300q-9 13 -7 36.800zM78 -98q-1 -26 -12 -36l3 0.600q12 10 13 35.400z" f={k.kante} /><Fl d={re(42, -101, 39, 4)} f={k.grund} /><Fl d={re(42, -101, 39, 1.2)} f={k.kante} />
      <Fl d={re(20, -98, 70, 2.4)} f={c.kante} />
      <g transform="translate(-116 3)"><Li d="M0 0l-6 -18M0 -18L6 0M0 -18v18" f={HOLZ.schatten} b={1.5} /><g transform="translate(0 -20) rotate(-28)"><Fl d="M-9 -2.4h20v4.8h-20z" f={P.rot.grund} /><Fl d="M-9 -2.4h20v1.2h-20z" f={P.rot.licht} /></g></g>
      <Kind x={-104} i={saat} /><Kind x={-30} i={2} pose="geht" /><Lehrer x={106} f={N.weiss} i={2} /><g transform="translate(120 3)"><Busch b={26} h={14} saat={saat} bluete={P.ocker.licht} /></g>
    </g>
  )
}

/** Bemalte Kunst- und Musikschule: Wandbild mit Sonne und Meer */
function Kunstschule({ name, saat, a }: { name: string; saat: number; a: string }) {
  const [c, k] = [stufen(ton(P.creme.licht, 0, 0.7)), stufen(a)]
  return (
    <g>
      <Boden l={-94} r={94} />
      <Wand x={-90} y={-72} b={180} h={72} s={c} />
      <clipPath id={`bild-${saat}`}><path d={re(-90, -68, 118, 62)} /></clipPath>
      <g clipPath={`url(#bild-${saat})`}>
        <Fl d={re(-90, -70, 118, 66)} f={P.petrol.licht} /><circle cx="-38" cy="-36" r="18" fill={P.ocker.licht} /><Fl d={reihe(16, (i) => { const w = (i * Math.PI) / 8; const p = (r: number, d: number) => `${z(-38 + Math.cos(w + d) * r)} ${z(-36 + Math.sin(w + d) * r)}`; return `M${p(21, -0.1)}L${p(i % 2 ? 52 : 40, 0)}L${p(21, 0.1)}z` }).join('')} f={P.ocker.grund} o={0.8} />
        <Fl d="M-90 -26q14 -12 28 0t28 0t28 0t36 -2V0H-90z" f={P.blau.grund} /><Fl d="M-90 -18q14 -10 28 0t28 0t28 0t36 -2V0H-90z" f={P.petrol.grund} /><Fl d="M-88 -10q14 -8 28 0t28 0t28 0t36 -2V0H-90z" f={P.blau.schatten} />
        <Fl d="M-22 -20h32q-4 9 -9 9h-15q-5 0 -8 -9z" f={P.rot.grund} /><Fl d="M-6 -22v-28q14 10 16 28z" f={N.weiss} /><Fl d="M-8 -22v-24q-10 10 -11 24z" f={P.rot.licht} />
        <Li d="M-84 -58q4 -5 7 0q4 -5 7 0M-66 -50q3 -4 6 0q3 -4 6 0M12 -60q4 -5 7 0q4 -5 7 0" f={N.weiss} b={1.5} rund />
      </g>
      <Fl d={re(-90, -7, 118, 7)} f={k.grund} /><Fl d={re(-90, -7, 118, 1)} f={k.kante} />
      <Fl d={re(28, -72, 62, 72)} f={k.licht} /><Fl d={re(28, -72, 5, 72)} f={k.schatten} /><Fl d={re(86, -72, 4, 72)} f={k.kante} />
      <Portal x={49} b={20} h={38} s={c} auf={k.licht} /><Glas x={66} y={-46} b={17} h={24} s={c} warm auf={k.licht} />
      <Fl d="M70 -29a3 2.4 0 1 0 5 -1v-10l5 -1v7a3 2.4 0 1 0 1.6 2v-11.4l-8.2 2v10z" f={P.rot.licht} />
      {/* Sheddach mit Oberlichtern */}
      <Balken x={-93} y={-76} b={186} h={5} t={4} s={c} auf={c.grund} />
      {reihe(4, (i) => <g key={i}><Fl d={`M${-90 + i * 45} -76v-24l45 24z`} f={k.grund} /><Fl d={`M${-90 + i * 45} -76v-24l5 2.7v21.3z`} f={N.glasS} /><Fl d={`M${-90 + i * 45} -100l45 24h-3.4l-41.6 -22z`} f={k.kante} /></g>)}
      <Band x={-30} y={-88} t={name} g={7} s={stufen(P.rot.grund)} />
      {/* Straßenmusik */}
      <g transform="translate(-112 4)"><Fl d="M-6 0v-12h12v12z" f={P.rot.grund} /><Fl d={re(-6.6, -13, 13.2, 1.8) + re(-6.6, -1.6, 13.2, 1.6)} f={GOLD.licht} /></g>
      <Kind x={-124} i={saat} pose="winkt" /><Mensch x={-98} y={5} hemd={P.ocker.licht} hose={P.blau.schatten} haar="kappe" saat={4} /><g transform="translate(-97 -7) rotate(-24)"><Fl d="M-3 -2.4q3 -2 5 0q3 -2 5 0v4.8q-3 2 -5 0q-3 2 -5 0z" f={HOLZ.licht} /><Fl d={re(6, -0.8, 10, 1.6)} f={HOLZ.schatten} /></g>
      <Kind x={106} i={2} /><g transform="translate(118 3)"><Li d="M-8 0l7 -26M8 0l-7 -26M0 -26v26" f={HOLZ.schatten} b={1.4} /><Fl d={re(-10, -25, 20, 15)} f={N.weiss} /><Fl d="M-8 -12q4 -9 8 -4t8 -3v7z" f={P.gruen.licht} /><circle cx="4" cy="-20" r="2.2" fill={P.ocker.licht} /></g>
    </g>
  )
}

/** Holzschule am Wasser auf niedrigen Pfählen, mit Steg-Veranda und Fischmobile */
function Kuestenschule({ f, a, name, saat }: { f: string; a: string; name: string; saat: number }) {
  const [s, k, c] = [stufen(f), stufen(a), stufen(ton(P.creme.licht, 0, 0.7))]
  const u = 16
  return (
    <g>
      <Boden l={-96} r={96} />
      <Fl d={re(-86, -u, 172, u)} f={ton(N.dunkel, 0.02)} o={0.5} />
      <Fl d={reihe(9, (i) => re(-88 + i * 21.4, -u, 5, u + 1)).join('')} f={HOLZ.schatten} /><Fl d={reihe(9, (i) => re(-85 + i * 21.4, -u, 2, u + 1)).join('')} f={HOLZ.licht} /><Li d={reihe(4, (i) => `M${-84 + i * 42.8} -2l20 -12`).join('')} f={HOLZ.grund} b={1.4} />
      <Fl d={re(-82, -u - 42, 164, 42)} f={s.grund} /><Fl d={reihe(9, (i) => re(-82, -u - 40 + i * 4.6, 164, 0.8)).join('')} f={s.schatten} /><Fl d={re(-82, -u - 42, 5, 42)} f={s.schatten} /><Fl d={re(78, -u - 42, 4, 42)} f={s.licht} />
      {[-66, -36, 30, 60].map((x, i) => <g key={x}><Fl d={re(x - 10, -u - 34, 20, 20)} f={c.licht} /><Fl d={re(x - 8.4, -u - 32.4, 16.8, 17)} f={i % 2 ? INNEN_W : INNEN} />{i % 2 === 1 && <Kind x={x} y={-u - 7} i={i + saat} pose="winkt" halb />}{i % 2 === 1 && <><Fl d={re(x - 9, -u - 14.6, 18, 8)} f={s.grund} /><Fl d={re(x - 9, -u - 12.4, 18, 0.8) + re(x - 9, -u - 7.8, 18, 0.8)} f={s.schatten} /></>}<Fl d={re(x - 10, -u - 15.6, 20, 1.8)} f={c.kante} /><Fl d={`M${x - 10.6} ${-u - 34}h21.2l3 7h-21z`} f={k.licht} /><Fl d={`M${x - 10.6} ${-u - 34}h21.2l0.6 1.4h-21.4z`} f={k.kante} /></g>)}
      <Portal x={-3} y={-u} b={18} h={32} s={c} auf={s.grund} form="gerade" d={k} />
      <Fl d={re(-92, -u - 1, 184, 3)} f={HOLZ.licht} /><Fl d={re(-92, -u + 1.2, 184, 1)} f={HOLZ.tief} />
      <Fl d={[...reihe(11, (i) => re(-91 + i * 7, -u - 11, 1.3, 10)), ...reihe(11, (i) => re(18 + i * 7, -u - 11, 1.3, 10))].join('') + re(-92, -u - 12, 76, 1.8) + re(16, -u - 12, 76, 1.8)} f={N.weiss} />
      <Fl d={`M-13 ${-u + 1}h20l4 ${u}h-28z`} f={HOLZ.grund} /><Fl d={reihe(4, (i) => re(-14 - i, -u + 2 + i * 4, 22 + i * 2, 1.2)).join('')} f={HOLZ.kante} />
      <g transform={`translate(0 ${-u - 42})`}><Blechdach b={188} h={32} first={62} s={k} saat={saat} rost={0.4} wb={164} /></g>
      <Fl d={`M-34 ${-u - 42}L-3 ${-u - 78}L28 ${-u - 42}z`} f={s.licht} /><Li d={`M-36 ${-u - 41}L-3 ${-u - 79}L30 ${-u - 41}`} f={k.licht} b={3} />
      <g transform={`translate(-3 ${-u - 55})`}><Fl d="M-9 0q7 -7 15 0l5 -4v8l-5 -4q-8 7 -15 0z" f={P.blau.grund} /><circle cx="-5" cy="-0.6" r="0.9" fill={N.weiss} /></g>
      <Band x={-3} y={-u - 49} t={name} g={6} s={stufen(P.blau.schatten)} />
      <Li d="M94 -14h26M96 -14v14M118 -14v14" f={HOLZ.schatten} b={1.4} />{reihe(4, (i) => <g key={i}><Li d={`M${98 + i * 6} -14v3`} f={EISEN.grund} b={0.4} /><Fl d={`M${97 + i * 6} -11q2 -1 2.4 3q0 4 -1.4 6l1.6 2h-3l1 -2q-2 -5 -0.6 -9z`} f={[P.petrol.licht, P.rot.licht, P.ocker.licht, P.blau.licht][i]} /></g>)}
      <Kind x={-30} i={saat} pose="geht" /><Kind x={-104} i={3} pose="winkt" /><g transform="translate(-118 2)"><Palme h={92} neig={-9} saat={saat} /></g>
    </g>
  )
}

/** Schulgarten: kleine Schule mit Hochbeeten, Gewächshaus und Vogelscheuche */
function Gartenschule({ f, a, name, saat }: { f: string; a: string; name: string; saat: number }) {
  const [s, k, c] = [stufen(f), stufen(a), stufen(ton(P.creme.licht, 0, 0.7))]
  const gl = stufen(mische(N.glas, P.petrol.licht, 0.3))
  return (
    <g>
      <Boden l={-108} r={106} o={0.18} />
      <Wand x={-104} y={-44} b={112} h={44} s={s} /><Fl d={re(-104, -11, 112, 11)} f={k.grund} /><Fl d={re(-104, -11, 112, 1.2)} f={k.kante} />
      {[-92, -66, -18].map((x, i) => <g key={x}><Glas x={x} y={-35} b={18} h={19} s={c} nx={3} ny={2} warm={i === 1} auf={s.grund} /><Topf x={x + 9} y={-15.6} g={0.5} bluete={[P.rot.licht, P.ocker.licht, N.weiss][i]} saat={i + saat} /></g>)}
      <Portal x={-32} b={16} h={31} s={c} auf={s.grund} form="gerade" d={k} />
      <g transform="translate(-48 -44)"><Blechdach b={128} h={27} first={42} s={k} saat={saat} rost={0.2} wb={112} /></g>
      <Band x={-48} y={-54} t={name} g={6.2} s={stufen(P.gruen.schatten)} />
      {/* Gewächshaus */}
      <Fl d="M26 0v-40l34 -22l34 22V0z" f={gl.grund} /><Fl d="M26 0v-40l34 -22v62z" f={gl.schatten} o={0.5} />
      {reihe(4, (i) => <g key={i} transform={`translate(${35 + i * 16} -3)`}><Busch b={15} h={14 + (i % 2) * 8} saat={saat + i} bluete={i % 2 ? P.rot.licht : undefined} /></g>)}
      <Fl d={re(28, -20, 64, 2)} f={HOLZ.licht} />{reihe(5, (i) => <Topf key={i} x={34 + i * 13} y={-20} g={0.6} art={i % 2 ? 'schwert' : 'busch'} saat={i} />)}
      <Fl d="M52 0v-40l10 -1v41z" f={N.weiss} o={0.22} /><Li d="M26 0v-40l34 -22l34 22V0M26 -40h68M43 0v-51M77 0v-51M60 0v-62" f={N.weiss} b={1.8} />
      {/* Hochbeete, Vogelscheuche */}
      {[-122, 122].map((x, i) => <g key={x} transform={`translate(${x} 4)`}><Fl d={re(-15, -8, 30, 8)} f={HOLZ.grund} /><Fl d={re(-15, -8, 30, 1.2) + re(-15, -4, 30, 0.8)} f={HOLZ.kante} /><Fl d={graeser(-14, 14, -8, 11, saat + i, 1)} f={LAUB.licht} />{reihe(4, (j) => <circle key={j} cx={-10 + j * 7} cy={-12 - (j % 2) * 3} r="2" fill={i ? P.rot.licht : P.ocker.licht} />)}</g>)}
      <g transform="translate(-121 -5) scale(0.92)"><Fl d={re(-0.8, -34, 1.6, 34) + re(-11, -25, 22, 1.5)} f={HOLZ.schatten} /><Fl d="M-6 -27h12l2 14h-16z" f={P.blau.licht} /><circle cx="0" cy="-31" r="3.8" fill={P.creme.grund} /><Fl d="M-7 -33.4h14l-3 -1.4l-1.6 -4h-5l-1.6 4z" f={BAMBUS.grund} /></g>
      <Kind x={-82} i={saat} /><Kind x={104} i={saat + 1} spiegel /><Lehrer x={-6} f={P.gruen.licht} i={saat} />
    </g>
  )
}

/** Werkstattschule: Sägezahn, offenes Rolltor, Motorrad in Arbeit */
function Werkschule({ f, a, name, saat }: { f: string; a: string; name: string; saat: number }) {
  const [s, k] = [stufen(f), stufen(a)]
  return (
    <g>
      <Boden l={-98} r={98} />
      <Fl d={re(-94, -60, 188, 60)} f={s.grund} /><Fl d={re(-94, -60, 6, 60)} f={s.schatten} /><Fl d={re(90, -60, 4, 60)} f={s.licht} /><Fl d={reihe(3, (i) => re(-94, -16 - i * 14, 188, 0.7)).join('')} f={s.schatten} />
      <path d="M-98 -60q98 -52 196 0z" fill={k.grund} /><path d="M-98 -60q98 -52 196 0h-8q-90 -44 -180 0z" fill={k.kante} /><path d="M-84 -60q84 -38 168 0z" fill={s.licht} /><Fl d={reihe(9, (i) => { const x = -56 + i * 14; const h = 17 * (1 - (x / 84) ** 2); return re(x - 5, -61 - h, 10, h - 1) }).join('')} f={N.glasS} />
      {[-86, -20].map((x, i) => (
        <g key={x}>
          <Fl d={re(x, -46, 56, 46)} f={INNEN_W} /><Fl d={re(x, -46, 56, 9)} f={BLECH.grund} /><Fl d={reihe(4, (j) => re(x, -45 + j * 2.2, 56, 0.8)).join('')} f={BLECH.kante} /><circle cx={x + 28} cy="-33" r="2" fill={LAMPE} />
          <Fl d={re(x + 4, -31, 20, 1.4)} f={HOLZ.licht} /><Li d={reihe(5, (j) => `M${x + 6 + j * 4} -30v${4 + (j % 3) * 2}`).join('')} f={BLECH.licht} b={1.2} />
          <Fl d={re(x + 32, -14, 20, 2)} f={HOLZ.licht} /><Fl d={re(x + 34, -12, 2, 12) + re(x + 48, -12, 2, 12)} f={HOLZ.schatten} /><Fl d={re(x + 37, -20, 9, 6)} f={i ? P.rot.grund : P.ocker.grund} />
          <Kind x={x + 14} y={0} i={i + saat} />
        </g>
      ))}
      <Glas x={48} y={-42} b={30} h={20} s={stufen(P.creme.licht)} nx={3} auf={s.grund} /><Portal x={63} b={15} h={18} s={k} auf={s.grund} form="gerade" offen={false} d={k} />
      <Band x={0} y={-58} t={name} g={7} s={stufen(P.blau.schatten)} />
      <g transform="translate(112 5)">{[0, -4.600].map((y) => <g key={y}><Fl d={`M-8 ${y - 2.600}a8 2.700 0 0 1 16 0v0.600a8 2.700 0 0 1 -16 0z`} f={N.asphaltL} /><Fl d={`M-8 ${y - 2.600}a8 2.700 0 0 0 16 0v2.600a8 2.700 0 0 1 -16 0z`} f={N.dunkel} /><Fl d={`M-4 ${y - 2.800}a4 1.300 0 1 0 8 0a4 1.300 0 1 0 -8 0z`} f={EISEN.dunkel} /></g>)}</g>
      <g transform="translate(-110 5)"><Fahrrad f={P.rot.grund} /></g><Kind x={-126} i={2} /><Lehrer x={92} f={P.blau.licht} i={2} />
    </g>
  )
}

const bild = (b: number, k: ReactNode, rest: Partial<Ortsbild> = {}): Ortsbild => ({ wz: { links: -b, rechts: b, bild: k }, platz: 'garten', ...rest })
const spiel: Ortsbild['vorn'] = ['spielplatz', 'bank', 'beet', 'raeder']

export const SCHULEN: Record<string, Ortsbild> = {
  // Linie 1: Stadt
  'Schule Molo': bild(132, <Kolleg f={ton(P.creme.grund, -0.01, 0.9)} a={P.rot.grund} name="COLLEGE" saat={3} />, { feld: 'blumen', szene: 2, platz: 'plaza', links: [haus(58, 'baeckerei', ['wohnen'], 'volute', 'blau', 'rot', 44, { name: 'Snack House', text: '1940' })], rechts: [haus(64, 'eisenwaren', ['band', 'band'], 'terrasse', 'gelb', 'petrol', 45, { name: 'School Supplies' })] }),
  'Schule La Paz': bild(100, <Betonschule f={mische(P.blau.licht, P.creme.grund, 0.3)} a={P.rot.grund} name="CENTRAL SCHOOL" saat={5} />, { feld: 'platz', platz: 'plaza', vorn: spiel, links: [{ art: 'mauer', b: 48, saat: 7 }], rechts: [haus(60, 'garkueche', ['balkone'], 'blech', 'mint', 'terra', 46, { name: 'Tapsi Corner' })] }),
  'Schule La Paz 2': bild(140, <Buecherei f={mische(P.petrol.licht, P.creme.grund, 0.45)} a={P.petrol.grund} name="CITY LIBRARY" saat={4} />, { feld: 'see', links: [ARTDECO], rechts: [{ art: 'garten', b: 44, saat: 6 }] }),
  'Schule Mandurriao': bild(134, <Kunstschule name="ART & MUSIC" saat={6} a={P.ocker.grund} />, { motiv: flussSchule, platz: 'plaza', links: [BETONHAUS], rechts: [haus(62, 'kleider', ['loggia'], 'walm', 'rose', 'petrol', 47, { name: 'Dance Wear' })] }),
  'Schule Arevalo': bild(130, <Kindergarten f={mische(P.ocker.licht, P.creme.licht, 0.3)} a={P.petrol.grund} name="DAY CARE CENTER" saat={7} />, { motiv: regatta, vorn: spiel, links: [land('mango', 3)], rechts: [haus(58, 'baeckerei', [], 'walm', 'mint', 'rot', 48, { name: 'Sweet Buns' })] }),
  'Schule Lapuz': bild(128, <Wissenschaft f={mische(P.terra.licht, P.creme.grund, 0.35)} a={P.blau.grund} name="SCIENCE HIGH" saat={8} />, { motiv: angler(1), platz: 'plaza', rechts: [{ art: 'mauer', b: 46, saat: 5 }] }),
  'Schule City Proper': bild(130, <Werkschule f={mische(P.ocker.licht, P.creme.grund, 0.4)} a={P.petrol.grund} name="MARITIME & TECH SCHOOL" saat={9} />, { motiv: schulkutter, platz: 'hafen', zebra: true }),
  // Linie 2: Panay und Guimaras
  'Schule Pavia': bild(128, <Appell f={P.gruen.licht} dach={P.terra.schatten} name="ELEMENTARY SCHOOL" saat={2} />, { platz: 'wiese', wege: [{ art: 'beton', x: 34, y: -1, b: 13, bu: 23, fuss: 30, schwung: 2, rand: 'blumensteine', saat: 5 }], prov: 0.6, links: [land('mango', 5)], rechts: [land('holzB', 4)] }),
  'Schule Cabatuan': bild(132, <Gartenschule f={mische(P.ocker.licht, P.creme.grund, 0.25)} a={P.terra.grund} name="FARM SCHOOL" saat={3} />, { platz: 'wiese', wege: [{ art: 'erde', x: 8, b: 9, bu: 21, fuss: 14, schwung: -4, pfuetze: [0.62, 0.9], saat: 7, neben: <><Beet x={-40} y={18} b={62} g={0.85} art="bohnen" saat={5} /><Beet x={-46} y={27} b={66} g={1.05} art="salat" saat={3} /><Beet x={-54} y={36} b={72} g={1.25} art="kohl" saat={4} /><Beet x={62} y={18} b={64} g={0.85} art="mais" saat={2} /><Beet x={72} y={27} b={66} g={1.05} art="kohl" saat={8} /><Beet x={78} y={36} b={60} g={1.2} art="salat" saat={9} /></> }], prov: 0.7, vorn: ['gemuese', 'beet', 'zaun', 'huehner'], links: [land('bananen', 2)], rechts: [land('gemuese', 6)] }),
  'Schule Janiuay': bild(128, <Oberschule />, { prov: 0.22, platz: 'plaza', vorn: ['raeder', 'spielplatz', 'baum'], links: [land('sari', 4)], rechts: [{ art: 'garten', b: 50, saat: 9 }] }),
  'Schule Oton': bild(130, <Nipaklasse saat={4} name="OPEN AIR CLASS" />, { platz: 'erde', wege: [{ art: 'trampel', x: 40, b: 10, bu: 18, fuss: 34, schwung: 6, hof: [{ x: 42, b: 72, von: -8, bis: 15 }], saat: 4, neben: <><g transform="translate(-62 16)"><Baumrunde h={118} b={92} saat={5} /></g><g transform="translate(142 19)"><Baumrunde h={108} b={84} saat={8} /></g></> }], prov: 0.8, links: [land('kuboB', 3)], rechts: [land('bambus', 5)] }),
  'Schule Miag-ao': bild(128, <Kuestenschule f={mische(P.petrol.licht, P.creme.licht, 0.2)} a={P.rot.grund} name="BEACH SCHOOL" saat={5} />, { motiv: sandburg, platz: 'sand', wege: [{ art: 'sand', x: 37, b: 12, bu: 23, fuss: 31, schwung: 4, rand: 'muscheln', saat: 6 }], prov: 0.7, links: [land('palmen', 3)], rechts: [land('fischerA', 4)] }),
  'Schule Jordan': bild(136, <Escuela />, { motiv: seetang, platz: 'garten', links: [haus(62, 'baeckerei', ['loggia'], 'volute', 'gelb', 'gruen', 77, { name: 'Pandesal House', text: '1938' })], rechts: [land('mango', 7)] }),
  'Schule Nueva Valencia': bild(146, <Inselkinder />, { motiv: sandbank, platz: 'sand', wege: [{ art: 'sand', x: 14, b: 13, bu: 24, fuss: 24, schwung: -4, hof: [{ x: 52, b: 80, von: -8, bis: 14 }], rand: 'feldsteine', saat: 3 }], links: [land('mangostand', 4)], rechts: [land('kuboD', 6)] }),
  // Linie 3: Negros
  'Schule Bacolod': bild(138, <Lesehalle />, { motiv: angler(2), platz: 'plaza', links: [haus(60, 'baeckerei', ['erker'], 'walm', 'petrol', 'rot', 51, { name: 'Napoleones' })], rechts: [ARTDECO] }),
  'Schule Silay': bild(146, <Maskenschule />, { links: [land('hacienda', 3)], rechts: [{ art: 'garten', b: 50, saat: 5 }], vorn: ['spielplatz', 'rabatte', 'bank'] }),
  'Schule Bago': bild(148, <Laubengang />, { motiv: badestelle, platz: 'wiese', wege: [{ art: 'beton', x: 40, b: 17, bu: 25, fuss: 36, schwung: -2, saat: 8 }], prov: 0.5, links: [land('holzC', 6)], rechts: [land('rohr', 4)] }),
  'Schule Kabankalan': bild(144, <Bergschule />, { platz: 'wiese', wege: [{ art: 'trampel', x: 19, b: 11, bu: 20, fuss: 27, schwung: -6, rand: 'feldsteine', saat: 9 }], prov: 0.7, vorn: ['rohrrand', 'gemuese', 'ziege', 'rohrbund'], links: [land('rohr', 7)], rechts: [land('kuboC', 5)] }),
  'Schule Escalante': bild(138, <Mangrovenschule />, { motiv: fischzaun(3), platz: 'sand', wege: [{ art: 'sand', x: 44, y: 29, b: 14, bu: 21, fuss: 43, schwung: 0, saat: 12 }], prov: 0.7, links: [land('fischerC', 3)], rechts: [land('netze', 5), land('palmen', 8)] }),
  'Schule San Carlos': bild(140, <Containerschule />, { motiv: fischdampfer, tiefe: 46, platz: 'hafen', links: [haus(58, 'eisenwaren', ['wohnen'], 'blech', 'terra', 'blau', 53, { name: 'Marine Parts' })] }),
  // Linie 4: Capiz
  'Schule Panay': bild(136, <Glockenschule />, { platz: 'gras', wege: [{ art: 'platten', x: 38, b: 19, bu: 26, fuss: 34, schwung: 3, rand: 'blumensteine', saat: 11 }], prov: 0.6, links: [land('teich', 4)], rechts: [land('holzA', 8)] }),
}
