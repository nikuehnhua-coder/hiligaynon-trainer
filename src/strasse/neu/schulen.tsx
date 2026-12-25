// Die Schulen am Weg („Eskwelahan“): zwölf Grundentwürfe, je nach Ort in anderer Form, Farbe und Umgebung.
// Schlüssel: Linie.laufende Nummer der Schule auf der Linie.
import { NurTag } from './spaet'
import { BogenHighSchool, CentralSchool, College, KunstMusikSchule, ScienceHigh, Seefahrtschule, Tagesstaette } from './schulen-stadt'
import { GabaldonSchule } from './schulen-dorf'
import type { ReactNode } from 'react'
import { flussSchule } from './motive'
import { mische, N, P, ton } from '../farben'
import { BAMBUS, EISEN, Fl, HOLZ, INNEN, INNEN_W, Li, re, reihe, stufen, Text, Topf } from '../bauten/teile'
import { Band, Boden, Glas, Portal, Wand } from './bauteile-wz'
import { Bambuszaun, Baumrunde } from './dorfleben'
import { Busch, graeser, LAUB, Mensch, Palme } from './natur'
import { Blechdach, Nipadach } from './provinz'
import { Bergschule, Containerschule, Escuela, Glockenschule, Inselkinder, Laubengang, Lesehalle, Mangrovenschule, Maskenschule, Oberschule } from './schulen2'
import { fischzaun, regatta, sandbank, sandburg, seetang, trockenplatz } from './strandmotive'
import { angler, badestelle, fischdampfer, schulkutter } from './hafenmotive'
import type { Ortsbild } from './stationen'
import { GOLD } from './wahrzeichen'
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

const bild = (b: number, k: ReactNode, rest: Partial<Ortsbild> = {}): Ortsbild => ({ wz: { links: -b, rechts: b, bild: k }, platz: 'garten', ...rest })
const spiel: Ortsbild['vorn'] = ['spielplatz', 'bank', 'beet', 'raeder']

export const SCHULEN: Record<string, Ortsbild> = {
  // Linie 1: Stadt
  'Schule Molo': bild(144, <College />, { feld: 'blumen', szene: 2, platz: 'plaza', links: [haus(58, 'baeckerei', ['wohnen'], 'volute', 'blau', 'rot', 44, { name: 'Snack House', text: '1940' })], rechts: [haus(64, 'eisenwaren', ['band', 'band'], 'terrasse', 'gelb', 'petrol', 45, { name: 'School Supplies' })] }),
  'Schule La Paz': bild(146, <CentralSchool />, { feld: 'platz', platz: 'plaza', vorn: spiel, links: [{ art: 'mauer', b: 48, saat: 7 }], rechts: [haus(60, 'garkueche', ['balkone'], 'blech', 'mint', 'terra', 46, { name: 'Tapsi Corner' })] }),
  'Schule La Paz 2': bild(146, <BogenHighSchool />, { feld: 'see', links: [ARTDECO], rechts: [{ art: 'garten', b: 44, saat: 6 }] }),
  'Schule Mandurriao': bild(144, <KunstMusikSchule />, { motiv: flussSchule, platz: 'plaza', links: [BETONHAUS], rechts: [haus(62, 'kleider', ['loggia'], 'walm', 'rose', 'petrol', 47, { name: 'Dance Wear' })] }),
  'Schule Arevalo': bild(142, <Tagesstaette />, { motiv: regatta, vorn: spiel, links: [land('mango', 3)], rechts: [haus(58, 'baeckerei', [], 'walm', 'mint', 'rot', 48, { name: 'Sweet Buns' })] }),
  'Schule Lapuz': bild(142, <ScienceHigh />, { motiv: angler(1), platz: 'plaza', rechts: [{ art: 'mauer', b: 46, saat: 5 }] }),
  'Schule City Proper': bild(146, <Seefahrtschule />, { motiv: schulkutter, platz: 'hafen', zebra: true }),
  // Linie 2 und 3: rund um Iloilo und Guimaras (Schlüssel: Ort davor)
  'Schule Pavia': bild(144, <GabaldonSchule />, { platz: 'wiese', wege: [{ art: 'beton', x: 34, y: -1, b: 13, bu: 23, fuss: 30, schwung: 2, rand: 'blumensteine', saat: 5 }], prov: 0.6, links: [land('mango', 5)], rechts: [land('holzB', 4)] }),
  'Schule Cabatuan': bild(132, <Gartenschule f={mische(P.ocker.licht, P.creme.grund, 0.25)} a={P.terra.grund} name="FARM SCHOOL" saat={3} />, { platz: 'wiese', wege: [{ art: 'erde', x: 8, b: 9, bu: 21, fuss: 14, schwung: -4, pfuetze: [0.62, 0.9], saat: 7, neben: <><Beet x={-40} y={18} b={62} g={0.85} art="bohnen" saat={5} /><Beet x={-46} y={27} b={66} g={1.05} art="salat" saat={3} /><Beet x={-54} y={36} b={72} g={1.25} art="kohl" saat={4} /><Beet x={62} y={18} b={64} g={0.85} art="mais" saat={2} /><Beet x={72} y={27} b={66} g={1.05} art="kohl" saat={8} /><Beet x={78} y={36} b={60} g={1.2} art="salat" saat={9} /></> }], prov: 0.7, vorn: ['gemuese', 'beet', 'zaun', 'huehner'], links: [land('bananen', 2)], rechts: [land('gemuese', 6)] }),
  'Schule Janiuay': bild(128, <Oberschule />, { prov: 0.22, platz: 'plaza', vorn: ['raeder', 'spielplatz', 'baum'], links: [land('sari', 4)], rechts: [{ art: 'garten', b: 50, saat: 9 }] }),
  'Schule Oton': bild(130, <Nipaklasse saat={4} name="OPEN AIR CLASS" />, { motiv: trockenplatz, platz: 'erde', wege: [{ art: 'trampel', x: 40, b: 10, bu: 18, fuss: 34, schwung: 6, hof: [{ x: 42, b: 72, von: -8, bis: 15 }], saat: 4, neben: <><g transform="translate(-62 16)"><Baumrunde h={118} b={92} saat={5} /></g><g transform="translate(142 19)"><Baumrunde h={108} b={84} saat={8} /></g></> }], prov: 0.8, links: [land('kuboB', 3)], rechts: [land('bambus', 5)] }),
  'Schule Miag-ao': bild(128, <Kuestenschule f={mische(P.petrol.licht, P.creme.licht, 0.2)} a={P.rot.grund} name="BEACH SCHOOL" saat={5} />, { motiv: sandburg, platz: 'sand', wege: [{ art: 'sand', x: 37, b: 12, bu: 23, fuss: 31, schwung: 4, rand: 'muscheln', saat: 6 }], prov: 0.7, links: [land('palmen', 3)], rechts: [land('fischerA', 4)] }),
  'Schule Jordan': bild(136, <Escuela />, { motiv: seetang, platz: 'garten', prov: 0.5, links: [land('holzC', 9)], rechts: [land('mango', 7)] }),
  'Schule Nueva Valencia': bild(146, <Inselkinder />, { motiv: sandbank, platz: 'sand', wege: [{ art: 'sand', x: 14, b: 13, bu: 24, fuss: 24, schwung: -4, hof: [{ x: 52, b: 80, von: -8, bis: 14 }], rand: 'feldsteine', saat: 3 }], links: [land('bootsbock', 4)], rechts: [land('kuboD', 6)] }),
  // Linie 4: Negros
  'Schule Bacolod': bild(138, <Lesehalle />, { motiv: angler(2), platz: 'plaza', links: [haus(60, 'baeckerei', ['erker'], 'walm', 'petrol', 'rot', 51, { name: 'Napoleones' })], rechts: [ARTDECO] }),
  'Schule Silay': bild(146, <Maskenschule />, { links: [land('holzD', 3)], rechts: [{ art: 'garten', b: 50, saat: 5 }], vorn: ['spielplatz', 'rabatte', 'bank'] }),
  'Schule Bago': bild(148, <Laubengang />, { motiv: badestelle, platz: 'wiese', wege: [{ art: 'beton', x: 40, b: 17, bu: 25, fuss: 36, schwung: -2, saat: 8 }], prov: 0.5, links: [land('holzC', 6)], rechts: [land('rohr', 4)] }),
  'Schule Kabankalan': bild(144, <Bergschule />, { platz: 'wiese', wege: [{ art: 'trampel', x: 19, b: 11, bu: 20, fuss: 27, schwung: -6, rand: 'feldsteine', saat: 9 }], prov: 0.7, vorn: ['rohrrand', 'gemuese', 'ziege', 'rohrbund'], links: [land('rohr', 7)], rechts: [land('kuboC', 5)] }),
  'Schule Escalante': bild(138, <Mangrovenschule />, { motiv: fischzaun(3), platz: 'sand', wege: [{ art: 'sand', x: 44, y: 29, b: 14, bu: 21, fuss: 43, schwung: 0, saat: 12 }], prov: 0.7, links: [land('fischerC', 3)], rechts: [land('netze', 5), land('palmen', 8)] }),
  'Schule San Carlos': bild(140, <Containerschule />, { motiv: fischdampfer, tiefe: 46, platz: 'hafen', links: [haus(58, 'eisenwaren', ['wohnen'], 'blech', 'terra', 'blau', 53, { name: 'Marine Parts' })] }),
  // Linie 5: Capiz
  'Schule Panay': bild(136, <Glockenschule />, { platz: 'gras', wege: [{ art: 'platten', x: 38, b: 19, bu: 26, fuss: 34, schwung: 3, rand: 'blumensteine', saat: 11 }], prov: 0.6, links: [land('teich', 4)], rechts: [land('holzA', 8)] }),
}
