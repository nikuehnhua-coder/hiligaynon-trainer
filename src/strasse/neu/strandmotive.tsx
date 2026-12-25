// Eigene Szene für jeden Strandort: was vor der Straße am Wasser passiert. Mitte x; Sand etwa y −22 bis 4, Wasser ab 6.
import { useContext } from 'react'
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { BAMBUS, BETON, blattAuf, EISEN, Fl, HOLZ, INNEN_W, LAMPE, Li, re, reihe, stufen, z, zufall } from '../bauten/teile'
import { Bangka, Boje, MEER, Pfahlschaum, Schwimmend } from './boote'
import { Kutter } from './fischerei'
import { Reiher } from './dorfleben'
import { Felsinsel } from './fels'
import { kontur, rausch2 } from './kontur'
import { Strandkrabbe } from './krabbe'
import { Kistentraeger } from './markt'
import { Feuer, Laternenboot, type Motiv } from './motive'
import { graeser, LAUB, Mensch, Palme } from './natur'
import { NurNacht, NurTag, Spaet } from './spaet'
import { Fischgestell, Netzgestell } from './stuecke'
import { Mangrove } from './ufer'

const bei = (x: number, y: number, kind: ReactNode, g = 1) => <g transform={`translate(${z(x)} ${y})${g === 1 ? '' : ` scale(${g})`}`}>{kind}</g>
const M = (x: number, y: number, i: number, rest: Partial<Parameters<typeof Mensch>[0]> = {}) => <Mensch x={x} y={y} g={0.84} hemd={[P.rot.licht, P.ocker.licht, P.petrol.licht, P.blau.licht, N.weiss][i % 5]} hose={[P.blau.schatten, P.holz.schatten, P.petrol.schatten][i % 3]} haar={(['hut', 'zopf', 'kurz', 'lang', 'kappe'] as const)[i % 5]} saat={i} {...rest} />
/** Schatten eines Bootes auf dem Sand und Rollhölzer darunter */
const Gezogen = ({ f, s, g = 0.9 }: { f: string; s?: string; g?: number }) => <g><Fl d="M-52 1q50 -4 104 0q-50 4 -104 0z" f="#6d5b35" o={0.25} />{[-24, 18].map((x) => <circle key={x} cx={x} cy="0" r="2.4" fill={HOLZ.schatten} />)}<g transform={`scale(${g})`}><Bangka f={f} streifen={s} leute={0} trocken /></g></g>

/** Auslegerboot mit Segel */
export const Segel = ({ f, a, b }: { f: string; a: string; b: string }) => (
  <Bangka f={f} leute={1} fahrt hinten={<>
    <Li d="M-2 -8v-50" f={HOLZ.schatten} b={1.6} />
    <Fl d="M0 -57Q30 -34 34 -10H0z" f={a} /><Fl d="M0 -41Q18 -30 28.6 -26.6Q32 -20 33 -16H0z" f={b} /><Fl d="M0 -57Q30 -34 34 -10h-4Q25 -34 0 -53z" f={N.weiss} o={0.35} /><Fl d="M-4 -52Q-22 -28 -24 -10h20z" f={b} /><Fl d="M-4 -52Q-22 -28 -24 -10h6Q-15 -30 -4 -46z" f={a} />
  </>} />
)

/** Regatta mit bunten Segeln */
export const regatta: Motiv = (x) => <>{bei(x - 128, 33, <Segel f={P.blau.grund} a={P.ocker.licht} b={P.rot.licht} />, 0.8)}{bei(x + 26, 42, <Segel f={P.rot.grund} a={N.weiss} b={P.petrol.licht} />)}{bei(x + 168, 33, <Segel f={P.gruen.schatten} a={P.rot.licht} b={N.weiss} />, 0.74)}{M(x - 40, -3, 1, { pose: 'winkt' })}{M(x - 54, -3, 4)}</>
/** Fische trocknen in langen Reihen */
export const trockenplatz: Motiv = (x) => <>{bei(x - 150, -3, <Fischgestell b={56} saat={3} />)}{bei(x - 78, -2, <Fischgestell b={50} saat={6} />)}{bei(x + 128, -2, <Fischgestell b={60} saat={9} />)}{M(x - 112, 2, 0, { last: 'korb' })}{M(x + 76, -2, 3, { last: 'korb', pose: 'geht' })}{bei(x + 36, 38, <Bangka f={P.petrol.grund} streifen={P.rot.licht} leute={1} />)}</>
/** Offene Fischkiste mit Eis */
const Fischkiste = ({ f = P.petrol.licht }: { f?: string }) => { const s = stufen(f); return <g data-fuss="Fischkiste"><Fl d="M-8 0v-7h16v7z" f={s.grund} /><Fl d="M-8 0v-7h3v7zM-8 -3.600h16v0.900h-16z" f={s.schatten} /><Fl d="M-7 -7q3 -3 7 -2t7 2z" f={N.weiss} /><Fl d="M-5 -8q3 -2.600 6 0q-3 2.400 -6 0l-1.800 -1.300v2.600zM2 -7.600q2.500 -2 5 0q-2.500 1.800 -5 0l-1.500 -1.100v2.200z" f={P.blau.licht} /></g> }
/** Oton: Der Morgenfang kommt an Land. Boote laufen ein, am Strand wird umgeladen, Träger bringen die Kisten über die Straße zum Markt */
export const fischfang: Motiv = (x) => (
  <>
    {bei(x - 158, -4, <Fischgestell b={54} saat={3} />)}
    {bei(x - 92, 24, <Bangka f={P.blau.grund} streifen={P.ocker.licht} leute={0} name="MARITES"><Fl d="M-14 -9q4 -7 12 -6t13 6z" f={P.gruen.schatten} /><Fl d="M-9 -10q4 -4 9 -3t8 3z" f={P.gruen.grund} /></Bangka>, 0.92)}
    {bei(x - 26, -3, <Fischkiste />)}{bei(x - 9, -2, <Fischkiste f={P.rot.licht} />)}{bei(x - 18, -10, <Fischkiste f={P.blau.licht} />)}
    {M(x - 42, 0, 1, { spiegel: true })}{bei(x + 20, -8, <Kistentraeger x={0} y={0} saat={2} />, 0.88)}{bei(x + 70, -2, <Kistentraeger x={0} y={0} saat={1} f={P.rot.licht} spiegel />, 0.88)}
    {bei(x + 62, 40, <Bangka f={P.rot.grund} streifen={P.ocker.licht} leute={2} name="ESTRELLA" />)}
    {bei(x + 178, 30, <Bangka f={P.petrol.grund} streifen={P.rot.licht} leute={1} />, 0.7)}
    {bei(x + 208, -5, <Netzgestell b={48} saat={4} />)}{M(x + 176, -3, 3, { spiegel: true })}
  </>
)
/** Reusen stapeln, eine wird ins Boot geladen */
export const reusen: Motiv = (x) => {
  const reuse = (i: number, dx: number, dy: number) => <g key={i} transform={`translate(${x + dx} ${dy})`}><Fl d="M-9 0v-9q9 -6 18 0v9z" f={BAMBUS.schatten} /><Li d="M-9 -3h18M-9 -6.6h18M-5 0v-11M0 0v-12M5 0v-11" f={BAMBUS.licht} b={0.8} /><Fl d="M-2.6 0v-5a2.6 2.6 0 0 1 5.2 0v5z" f={HOLZ.dunkel} /></g>
  return <>{[[-150, 0], [-131, 0], [-140, -11], [-112, 0], [122, -1], [141, -1], [131, -12]].map(([a, b], i) => reuse(i, a, b))}{M(x - 86, 0, 2)}{M(x + 96, -1, 0, { last: 'korb' })}{bei(x + 10, 36, <><Bangka f={P.gruen.schatten} streifen={P.ocker.licht} leute={1} /></>)}{reuse(9, 30, 32)}</>
}
/** Kinder bauen eine Sandburg, Ball und Drachen */
export const sandburg: Motiv = (x) => {
  const S = stufen(mische(P.ocker.licht, P.creme.grund, 0.3))
  return (
    <>
      {bei(x - 108, 1, <><Fl d="M-24 0q4 -6 10 -6v-9h2v2h2v-2h2v2h2v-2h2v9h6v-15h2.4v2h2.4v-2h2.4v2h2.4v-2h2.4v15h5v-8h2v2h2v-2h2v8q6 0 9 6z" f={S.grund} /><Fl d="M-14 -6v-9h2v9zM4 -6v-15h2.4v15z" f={S.schatten} /><Fl d="M-2 -1v-4a2.4 2.4 0 0 1 4.8 0v4z" f={S.dunkel} /><Li d="M9 -21v-9" f={HOLZ.schatten} b={0.9} /><Fl d="M9 -30l8 2.6l-8 2.6z" f={P.rot.grund} /></>)}
      <Mensch x={x - 142} y={0} g={0.62} hemd={P.rot.licht} hose={P.blau.schatten} pose="sitzt" haar="zopf" saat={1} /><Mensch x={x - 72} y={-1} g={0.6} hemd={P.ocker.licht} hose={P.petrol.schatten} pose="sitzt" haar="kappe" saat={2} spiegel />
      <Mensch x={x + 112} y={-2} g={0.66} hemd={P.petrol.licht} hose={P.rot.schatten} pose="winkt" saat={3} /><Mensch x={x + 158} y={-2} g={0.66} hemd={N.weiss} hose={P.blau.schatten} pose="winkt" haar="lang" saat={4} spiegel />
      <circle cx={x + 134} cy="-13" r="4" fill={P.rot.licht} /><path d={`M${x + 130.4} -14.6q3.6 -4 7 0z`} fill={N.weiss} />{bei(x + 30, 38, <Bangka f={P.ocker.grund} streifen={P.blau.grund} leute={0} />)}
    </>
  )
}
/** Drei Boote auf den Sand gezogen, eins wird gestrichen */
export const bootsreihe: Motiv = (x) => <>{bei(x - 158, -11, <Gezogen f={P.rot.grund} s={N.weiss} />)}{bei(x + 84, -10, <Gezogen f={P.ocker.licht} s={P.blau.grund} />)}{bei(x + 200, -11, <Gezogen f={P.blau.grund} s={P.rot.licht} />)}{M(x - 96, 0, 0, { pose: 'winkt' })}<g transform={`translate(${x - 84} 0)`}><Fl d="M-3 0v-6h6v6z" f={P.petrol.grund} /><Fl d="M-3 -6h6v1.4h-6z" f={P.petrol.licht} /></g>{bei(x - 14, 42, <Bangka f={P.petrol.grund} leute={2} name="STELLA" />)}</>
/** Ein neues Boot wird über Rollhölzer ins Wasser geschoben */
export const stapellauf: Motiv = (x) => (
  <>
    <Fl d={reihe(5, (i) => `M${x - 66 + i * 26} ${11 + i * 1.6}a3 3 0 1 0 0.1 0z`).join('')} f={HOLZ.schatten} />
    <g transform={`translate(${x + 6} 12) rotate(5)`}><Bangka f={P.rot.grund} streifen={P.ocker.licht} leute={0} name="NEW HOPE" /></g><Li d={`M${x - 38} -9q34 9 84 4`} f={P.petrol.licht} b={0.9} /><Fl d={reihe(8, (i) => `M${x - 34 + i * 10} ${-7.6 + Math.sin(i / 2.4) * 3}l5 0.6l-3 5z`).join('')} f={P.ocker.licht} />
    {[0, 1, 2].map((i) => <g key={i}>{M(x - 72 - i * 13, 2 - (i % 2) * 4, i, { pose: 'geht' })}</g>)}{M(x - 24, -6, 3, { pose: 'winkt' })}{M(x + 72, 22, 4, { pose: 'winkt', spiegel: true })}<Fl d={`M${x + 58} 21q14 -3 28 0l-4 5h-20z`} f={MEER.grund} /><Fl d={`M${x + 56} 20.6q15 -3 31 0q-15 -0.6 -31 0z`} f={N.weiss} o={0.8} />
    {bei(x + 158, -9, <Gezogen f={P.gruen.schatten} s={N.weiss} />)}{M(x + 126, 0, 1, { last: 'korb' })}
  </>
)
/** Volleyball auf einem breiten Strandstück: Feld mit Linien, Netz zwischen den Mannschaften, Zuschauer unter Schirmen */
export const volleyball: Motiv = (x) => {
  const [a, b, o, u] = [x - 176, x - 32, -8, 11]
  return (
    <>
      <Fl d={`M${a + 5} ${o}H${b - 5}L${b + 5} ${u}H${a - 5}z`} f={mische(P.ocker.licht, P.creme.licht, 0.5)} o={0.7} />
      <Li d={`M${a + 5} ${o}H${b - 5}L${b + 5} ${u}H${a - 5}z`} f={P.blau.grund} b={0.9} />
      {/* Netz läuft von hinten nach vorn über die Feldmitte */}
      <Fl d={`M${x - 104} ${u + 1}l-6 1.400h-16l8 -2z`} f="#6d5b35" o={0.25} />
      <Li d={`M${x - 97} ${o}v-22`} f={HOLZ.schatten} b={1.700} />
      <Fl d={`M${x - 97} ${o - 22}L${x - 111} ${u - 24}v10L${x - 97} ${o - 13}z`} f={N.weiss} o={0.6} />
      <Li d={reihe(6, (i) => `M${z(x - 97 - i * 2.8)} ${z(o - 22 + i * 3.4)}v${z(9 + i * 0.2)}`).join('')} f={N.weiss} b={0.6} />
      <Li d={`M${x - 97} ${o - 22}L${x - 111} ${u - 24}M${x - 97} ${o - 13}L${x - 111} ${u - 14}`} f={P.ocker.grund} b={1} />
      <Li d={`M${x - 111} ${u}v-24`} f={HOLZ.grund} b={1.900} />
      {M(x - 158, 0, 0, { haar: 'kurz' })}{M(x - 128, 7, 3, { pose: 'winkt' })}{M(x - 80, 1, 2, { pose: 'winkt', spiegel: true })}{M(x - 52, 8, 4, { spiegel: true })}
      <circle cx={x - 92} cy="-27" r="3" fill={P.ocker.licht} /><path d={`M${x - 94.600} -28q3 -2.400 5.400 0`} stroke={P.blau.grund} strokeWidth="0.800" fill="none" />
      {[6, 46].map((d, i) => <g key={d} transform={`translate(${x + d} ${i ? 3 : 0})`}><Fl d="M-16 2q18 -4 36 0q-18 3.400 -36 0z" f="#6d5b35" o={0.25} /><Li d="M0 1v-25" f={HOLZ.licht} b={1.500} /><Fl d="M-18 -21q3 -11 18 -12q15 1 18 12q-4.500 -2.600 -9 0q-4.500 -2.600 -9 0q-4.500 -2.600 -9 0q-4.500 -2.600 -9 0z" f={i ? P.petrol.grund : P.rot.grund} /><Fl d="M-9 -21q1 -9 9 -12q8 3 9 12q-4.500 -2.600 -9 0q-4.500 -2.600 -9 0z" f={N.weiss} />{M(9, 2, i + 1, { pose: 'sitzt' })}</g>)}
      {bei(x + 178, 40, <Bangka f={P.rot.grund} dach leute={3} name="SUNNY" />)}
    </>
  )
}
/** Alle ziehen gemeinsam das große Netz an Land */
export const netzzug: Motiv = (x) => (
  <>
    {reihe(5, (i) => <g key={i}>{M(x - 160 + i * 16, 0, i, { pose: 'geht', spiegel: true })}</g>)}
    <path d={`M${x - 164} -9L${x - 84} -7Q${x - 30} 2 ${x + 6} 24`} fill="none" stroke={BAMBUS.tief} strokeWidth="1.3" />
    {/* Netz: Schwimmerleine im Halbkreis, die Maschen schimmern nur unter Wasser durch */}
    <Li d={reihe(7, (i) => `M${x + 8 + i * 12} ${25 - Math.sin((i / 6) * Math.PI) * 6}q${(3 - i) * 1.4} 9 ${(3 - i) * 3} ${19 + Math.sin((i / 6) * Math.PI) * 5}`).join('') + [31, 37, 43].map((y, k) => `M${x + 8 + k * 4} ${y}q${36 - k * 4} ${4 + k} ${72 - k * 8} 0`).join('')} f={mische(MEER.grund, MEER.licht, 0.72)} b={0.6} />
    <Li d={`M${x + 4} 25q42 -15 84 0q8 12 -8 20q-34 9 -68 0q-16 -8 -8 -20`} f={BAMBUS.schatten} b={0.7} />
    <Fl d={reihe(17, (i) => { const w = (i / 17) * 2 * Math.PI; return `M${z(x + 44 + Math.cos(w) * 45)} ${z(33 + Math.sin(w) * 14)}a2 1.6 0 1 0 4 0a2 1.6 0 1 0 -4 0z` }).join('')} f={P.rot.licht} />
    <Fl d={reihe(6, (i) => `M${x + 20 + i * 9} ${32 + (i % 3) * 4}q4 -3 7 0l2 -1.6v3.2l-2 -1.4q-3 2.6 -7 -0.2z`).join('')} f={mische(MEER.licht, N.glas, 0.5)} />
    {bei(x + 158, 26, <Bangka f={P.blau.grund} leute={1} />, 0.82)}{M(x + 116, -3, 6, { last: 'korb' })}
  </>
)
/** Anleger: Bambussteg, überdachtes Fährboot */
export const anleger = (name: string, f: string = P.petrol.grund): Motiv => (x) => (
  <>
    {/* Der Steg beginnt auf dem trockenen Sand und steht mit den Pfählen im Wasser */}
    <g data-nass transform="translate(0 9)"><Fl d={reihe(7, (i) => re(x - 132 + i * 14, 4, 2.4, 22 - i)).join('')} f={HOLZ.schatten} /><Pfahlschaum an={reihe(7, (i) => [x - 130.800 + i * 14, 25 - i])} b={2.600} /><Fl d={`M${x - 128} 1l7 -15h15l-5 15z`} f={BAMBUS.grund} /><Li d={reihe(4, (i) => `M${z(x - 126.4 + i * 1.7)} ${-2.6 - i * 3.4}h16`).join('')} f={BAMBUS.tief} b={0.8} /><Fl d={`M${x - 140} 0h98l8 5h-104z`} f={BAMBUS.licht} /><Fl d={re(x - 138, 5, 104, 2.4)} f={BAMBUS.tief} /><Li d={reihe(12, (i) => `M${x - 134 + i * 8.4} 0l1 5`).join('')} f={BAMBUS.schatten} b={0.7} /><Li d={`M${x - 136} -12h8M${x - 110} -12h68` + reihe(5, (i) => `M${x - 134 + i * 22} 1v-13`).join('')} f={BAMBUS.schatten} b={1.2} />
    <g data-nass>{M(x - 116, 3, 1, { last: 'tasche' })}{M(x - 98, 3, 0, { last: 'korb', pose: 'geht' })}{M(x - 58, 3, 4, { pose: 'winkt' })}</g></g>
    {bei(x + 34, 42, <Bangka f={f} dach leute={3} name={name} />, 1.25)}{bei(x + 178, 30, <Boje />)}{bei(x + 144, -1, <Netzgestell b={40} saat={4} />)}
  </>
)
/** Seetang-Ernte: Leinen mit Schwimmern im flachen Wasser, Boot voller Tang, Trockengestell am Strand */
export const seetang: Motiv = (x) => {
  const tang = (a: number, y: number, n: number, d: number, l: number, saat: number) => reihe(n, (i) => { const q = zufall(saat + i * 2.3); return `M${z(a + i * d)} ${y}q${z(-2 - q * 2)} ${z(l * 0.5)} ${z(-0.6 + q)} ${z(l * (0.7 + q * 0.4))}q${z(1.6 + q)} ${z(-l * 0.3)} ${z(1 + q)} ${z(-l * 0.75)}z` }).join('')
  const [rot, gruen] = [mische(P.rot.schatten, P.holz.schatten, 0.45), mische(P.gruen.schatten, P.holz.schatten, 0.3)]
  return (
    <>
      {/* Gestell mit Tang zum Trocknen */}
      {bei(x - 128, -2, <><Fl d="M-34 1h74l-6 3h-74z" f="#6d5b35" o={0.25} /><Fl d={[-32, -11, 10, 31].map((q) => re(q, -13, 1.6, 14)).join('')} f={BAMBUS.schatten} /><Fl d="M-36 -13h72l4 3h-80z" f={BAMBUS.licht} /><Fl d="M-40 -10h80v1.4h-80z" f={BAMBUS.schatten} /><Fl d={tang(-35, -13, 22, 3.2, 6, 3)} f={rot} /><Fl d={tang(-34, -14, 15, 4.6, 5, 9)} f={gruen} /><Fl d={reihe(9, (i) => `M${-35 + i * 7.8} -12.6q4 -4.4 8.4 0z`).join('')} f={mische(rot, P.rot.licht, 0.3)} /></>)}
      {M(x - 80, 0, 2, { last: 'korb', spiegel: true })}
      {/* Leinen mit Schwimmern, der Tang hängt unter der Oberfläche */}
      {[[20, 0], [31, 9], [43, 20]].map(([y, d]) => <g key={y}><Li d={`M${x - 92 + d} ${y}q46 3 92 0t92 0`} f={mische(MEER.licht, N.glas, 0.5)} b={0.6} /><Fl d={tang(x - 88 + d, y + 1, 30, 6, 5, y)} f={mische(MEER.schatten, gruen, 0.4)} /><Fl d={reihe(12, (i) => `M${z(x - 90 + d + i * 16)} ${y}a2.2 1.8 0 1 0 4.4 0a2.2 1.8 0 1 0 -4.4 0z`).join('')} f={y === 31 ? P.ocker.licht : N.weiss} /></g>)}
      {bei(x + 142, 34, <><Fl d="M-40 -9q10 4 40 4t40 -4q-5 12 -15 12h-50q-10 0 -15 -12z" f={P.gruen.grund} /><Fl d="M-40 -9q10 4 40 4t40 -4l-1.4 3q-10 3.400 -38.600 3.400t-38.600 -3.400z" f={P.creme.licht} /><Fl d="M-6 -5.500q4 -8 14 -8.500q12 0 16 8q-14 2 -30 0.500z" f={rot} /><Fl d={tang(-4, -9, 9, 3.2, 6, 5)} f={gruen} />{M(-18, 0, 1, { pose: 'sitzt' })}<Fl d="M-36 3q36 -3.400 74 0q-36 3 -74 0z" f={N.weiss} o={0.75} /></>)}
      {M(x + 92, -4, 5, { pose: 'geht' })}
    </>
  )
}
/** Felsen im Wasser, Schnorchler, kleine Höhle */
export const felsbucht: Motiv = (x) => (
  <>
    {bei(x - 142, 24, <Felsinsel b={98} h={47} saat={4} hoehle />)}{bei(x + 158, 32, <Felsinsel b={66} h={34} saat={9} />)}
    <NurTag>{[x - 60, x - 34].map((q, i) => <g key={q}><Fl d={`M${q - 5} 33a5 5 0 0 1 10 0z`} f={P.holz.schatten} /><Fl d={re(q - 5.4, 30, 9, 2.4)} f={P.blau.licht} /><Li d={`M${q + 4.6} 32v-9`} f={i ? P.rot.licht : P.ocker.licht} b={1.4} /><Fl d={`M${q - 11} 33.4h22l-3 1.6h-16z`} f={N.weiss} o={0.8} /></g>)}</NurTag>
    {bei(x + 58, 44, <Gaesteboot f={P.ocker.licht} streifen={P.petrol.grund} leute={1} />)}<NurTag>{M(x + 100, -4, 3, { last: 'schirm' })}</NurTag>
  </>
)
/** Ausflugsboot mit Sonnendach: Nachts liegt es leer da */
const Gaesteboot = ({ leute, ...b }: { f: string; streifen?: string; leute: number; name?: string }) => <Bangka {...b} dach leute={useContext(Spaet) ? 0 : leute} />
/** Sandbank mit Hütte und Palme draußen im Wasser */
export const sandbank: Motiv = (x) => (
  <>
    <Fl d={`M${x - 128} 40q30 -13 76 -12q48 0 80 12q-30 7 -78 7t-78 -7z`} f={mische(MEER.licht, N.glas, 0.6)} /><Fl d={`M${x - 112} 38q28 -9 60 -9q38 0 64 9q-26 5 -62 5t-62 -5z`} f={mische(P.ocker.licht, P.creme.licht, 0.45)} /><Fl d={`M${x - 112} 38q28 -9 60 -9q-22 3 -30 9q8 4 32 5q-36 0 -62 -5z`} f={mische(P.ocker.licht, P.creme.grund, 0.2)} />
    {bei(x - 34, 36, <Palme h={58} neig={12} saat={3} />)}{bei(x - 74, 37, <><Fl d={re(-14, -16, 2, 16) + re(12, -16, 2, 16)} f={BAMBUS.schatten} /><Fl d="M-20 -15L0 -29L20 -15z" f={mische(P.ocker.schatten, P.holz.licht, 0.5)} /><Fl d="M0 -29L20 -15h-9z" f={mische(P.ocker.licht, P.holz.licht, 0.5)} /><Fl d={re(-12, -6, 24, 2)} f={BAMBUS.licht} /></>)}
    <NurTag>{M(x - 56, 38, 1, { pose: 'winkt' })}</NurTag>{bei(x + 88, 36, <Gaesteboot f={P.blau.grund} streifen={P.ocker.licht} leute={2} />)}{M(x + 150, -4, 0, { pose: 'geht' })}{M(x + 164, -4, 3, { pose: 'geht' })}
  </>
)
/** Reusenzaun aus Bambus und Austernflöße in der Bucht */
export const fischzaun = (saat: number): Motiv => (x) => (
  <>
    <Fl d={reihe(24, (i) => re(x - 168 + i * 5, 22 - Math.sin(i / 5) * 5, 1.4, 19)).join('')} f={BAMBUS.schatten} /><Fl d={reihe(9, (i) => re(x - 48 + i * 4.6, 13 + Math.sin(i / 2.7) * 5, 1.4, 21)).join('')} f={BAMBUS.licht} /><Li d={`M${x - 168} 27q30 -6 60 0t60 -4q18 -9 42 0`} f={BAMBUS.licht} b={1.2} />
    <Pfahlschaum an={[...reihe(12, (i): [number, number] => [x - 167 + i * 10, 40 - Math.sin((i * 2) / 5) * 5]), ...reihe(5, (i): [number, number] => [x - 47 + i * 9.2, 33 + Math.sin((i * 2) / 2.7) * 5])]} b={1.8} />
    {[96, 158].map((d, i) => <g key={d} transform={`translate(${x + d} ${30 + i * 4})`}><Fl d="M-26 0h52l5 5h-62z" f={BAMBUS.grund} /><Li d="M-24 1.6h48M-27 3.6h54M-14 0l-3 5M0 0v5M14 0l3 5" f={BAMBUS.tief} b={0.8} />{reihe(6, (k) => <Li key={k} d={`M${-22 + k * 9} 5v7`} f={HOLZ.tief} b={1} />)}<Pfahlschaum an={reihe(6, (k) => [-22 + k * 9, 12])} b={1.500} />{i === saat % 2 && <Mensch x={2} y={2} g={0.8} hemd={P.ocker.licht} hose={P.blau.schatten} haar="hut" saat={saat} />}</g>)}
    {bei(x - 124, 20, <Reiher />)}{bei(x + 20, 44, <Bangka f={saat % 2 ? P.rot.grund : P.gruen.schatten} leute={1} />)}{M(x - 86, -3, saat, { last: 'korb', pose: 'geht' })}
  </>
)
/** Hebenetz auf einem Bambusfloß: Zwei gekreuzte Bögen halten das Netz, ein Mann senkt es über den langen Hebel ab */
export const hebenetz: Motiv = (x) => (
  <>
    {bei(x + 10, 42, (
      <g transform="scale(0.88)"><Schwimmend art="kutter" von={-60} bis={60} f={BAMBUS.schatten} tiefe={7}>
        <Fl d="M-56 -4h112l6 8h-124z" f={BAMBUS.schatten} /><Fl d={reihe(5, (i) => re(-58 - i * 0.8, -4 + i * 1.7, 116 + i * 1.6, 1.1)).join('')} f={BAMBUS.licht} /><Li d="M-40 -5v10M-10 -5v10M20 -5v10M46 -5v10" f={HOLZ.schatten} b={1.6} />
        {/* Bock und Hebel, hinten mit Steinen beschwert */}
        <Li d="M-14 -4L-4 -40M8 -4L-4 -40M-9 -20h9" f={BAMBUS.schatten} b={2.4} /><Li d="M-52 -20L-4 -39L66 -72" f={BAMBUS.licht} b={2.6} /><Li d="M-50 -20v7" f={EISEN.schatten} b={0.9} /><Fl d="M-57 -13q1 -4 7 -4t7 4q0 5 -7 5t-7 -5z" f={BETON.schatten} /><Fl d="M-55 -14q2 -2.400 6 -2.200q-3 1.400 -3 4z" f={BETON.licht} />
        {/* Netz an den Bögen */}
        <Li d="M66 -72Q36 -58 32 -22M66 -72Q96 -58 102 -22" f={BAMBUS.schatten} b={1.6} /><Li d="M66 -72Q56 -50 54 -30M66 -72Q80 -50 82 -30" f={BAMBUS.grund} b={1.3} />
        <Fl d="M32 -22L54 -30H82L102 -22Q84 -2 66 0Q48 -2 32 -22z" f={N.weiss} o={0.32} /><Li d={reihe(8, (i) => `M${z(36 + i * 8.600)} ${z(-23 - (i > 1 && i < 6 ? 5 : 1.500))}Q${z(50 + i * 4.600)} -10 66 0`).join('') + 'M36 -17Q66 -8 98 -17M43 -10Q66 -3 90 -10M32 -22L54 -30H82L102 -22Q66 -16 32 -22'} f={N.weiss} b={0.7} /><Fl d="M58 -5q4 -3 8 0l3 -2v4l-3 -1.500q-4 2.500 -8 -0.500zM67 -8q3 -2.400 6 0l2 -1.400v3l-2 -1.200q-3 2 -6 -0.400z" f={mische(N.betonS, P.blau.licht, 0.3)} />
        <NurTag>{M(-36, -4, 0, { pose: 'winkt', haar: 'hut' })}</NurTag><Fl d="M22 -5h13l-2 -8h-9z" f={HOLZ.licht} /><Fl d="M23 -13h11l1 1.600h-13z" f={HOLZ.kante} />
      </Schwimmend></g>
    ))}
    {bei(x - 116, 30, <Bangka f={P.gruen.grund} leute={1} />, 0.92)}
    {/* Fischfalle aus Bambus weiter draußen, Reiher, Körbe am Strand */}
    <Fl d={reihe(11, (i) => re(x + 132 + i * 4.6, 24 - Math.sin(i / 3.2) * 6, 1.4, 17)).join('')} f={BAMBUS.schatten} /><Li d={`M${x + 131} 28q25 -11 48 0`} f={BAMBUS.licht} b={1.2} /><Pfahlschaum an={reihe(6, (i): [number, number] => [x + 133 + i * 9.200, 40 - Math.sin((i * 2) / 3.200) * 6])} b={1.800} />
    {bei(x + 156, 21, <Reiher />)}{M(x - 56, -4, 3, { last: 'korb', pose: 'geht' })}
  </>
)
/** Muscheln werden sortiert: große Haufen und Körbe */
export const muschelplatz: Motiv = (x) => (
  <>
    {[-146, -108, 134].map((d, i) => <g key={d} transform={`translate(${x + d} 2)`}><Fl d="M-20 0q4 -13 18 -15q14 1 20 15z" f={P.creme.schatten} /><Fl d={reihe(26, (k) => { const u = zufall(k + i * 31); const h = zufall(k * 3 + i); return `M${z(-15 + u * 30)} ${z(-1 - h * 11 * (1 - Math.abs(u - 0.5) * 1.6))}a2.6 2.4 0 0 1 5.2 0z` }).join('')} f={N.weiss} /><Fl d={reihe(12, (k) => { const u = zufall(k * 7 + i * 13); const h = zufall(k * 5 + i); return `M${z(-13 + u * 26)} ${z(-1 - h * 9 * (1 - Math.abs(u - 0.5) * 1.6))}a2.2 2 0 0 1 4.4 0z` }).join('')} f={mische(P.rot.licht, P.creme.licht, 0.5)} /></g>)}
    {M(x - 127, 2, 0, { pose: 'sitzt' })}{M(x - 80, 1, 1, { last: 'korb' })}{M(x + 106, 1, 3, { pose: 'sitzt' })}{bei(x + 4, 40, <><Bangka f={P.petrol.grund} streifen={N.weiss} leute={2} /></>)}{bei(x + 176, 30, <Boje f={P.ocker.grund} />)}
  </>
)
/** Fischmarkt am Wasser (Roxas City): Kisten, Käufer, die Krabbenskulptur, ein Kutter kommt an */
export const fischmarkt: Motiv = (x) => (
  <>
    {[-156, -122, 118].map((d, i) => <g key={d} transform={`translate(${x + d} -4)`}><Li d="M-15 0v-27M15 0v-27" f={HOLZ.schatten} b={1.4} /><Fl d="M-20 -25l5 -8h30l5 8z" f={[P.rot.grund, P.petrol.grund, P.ocker.grund][i]} /><Fl d="M-10 -25l2.6 -8h7l-0.6 8zM6 -25l-0.6 -8h7l2.6 8z" f={N.weiss} /><Fl d="M-15 -10h30v10h-30z" f={P.blau.grund} /><Fl d="M-15 -10h30v1.4h-30z" f={P.blau.licht} /><NurTag><Fl d={reihe(4, (k) => `M${-13 + k * 7} -11.4q3 -2.6 5 0l1.6 -1.2v2.4l-1.6 -1q-2 2 -5 -0.2z`).join('')} f={k3(i)} /></NurTag></g>)}
    <Strandkrabbe x={x + 34} y={0} />
    <NurTag>{M(x - 139, -7, 1)}{M(x - 98, -3, 0, { last: 'tasche', spiegel: true })}{M(x + 142, -3, 3, { last: 'korb' })}{M(x + 92, -3, 4)}{bei(x - 14, 36, <Kutter f={P.rot.grund} />)}{bei(x + 122, 43, <Bangka f={P.ocker.licht} streifen={P.rot.grund} leute={1} />, 0.8)}</NurTag>
    {/* nachts sind die Stände leer, zwei sortieren noch Netze im Lampenschein */}
    <NurNacht>{M(x - 100, -3, 1, { pose: 'sitzt' })}{M(x - 84, -3, 3, { pose: 'sitzt', spiegel: true })}{bei(x - 92, -3, <><Fl d="M-4 0q0 -4 4 -5t5 5z" f={P.petrol.schatten} /></>)}<Li d={`M${x - 107} -4v-24h8`} f={HOLZ.schatten} b={1.2} /><circle cx={x - 98} cy={-25} r="2.4" fill={LAMPE} />{bei(x - 20, 40, <Laternenboot f={P.rot.grund} leute={2} />)}{bei(x + 130, 34, <Laternenboot f={P.ocker.grund} />, 0.72)}</NurNacht>
  </>
)
const k3 = (i: number) => [N.weiss, P.rot.licht, P.ocker.licht][i]
/** Mangrovensteg mit Leuten, Reiher und Paddelboot */
export const mangrovensteg = (saat: number): Motiv => (x) => (
  <>
    {bei(x - 214, 12, <Mangrove saat={saat + 1} g={1.32} />)}{bei(x - 176, 25, <Mangrove saat={saat + 4} g={0.7} />)}{bei(x + 86, 13, <Mangrove saat={saat + 5} g={0.56} />)}{bei(x + 152, 15, <Mangrove saat={saat + 3} g={0.96} />)}{bei(x + 193, 24, <Mangrove saat={saat + 2} g={1.28} />)}{bei(x + 122, 31, <Mangrove saat={saat + 7} g={0.42} />)}
    <g data-nass transform="translate(0 9)"><Fl d={reihe(8, (i) => re(x - 136 + i * 24, 6, 2.6, 22)).join('')} f={HOLZ.schatten} /><Pfahlschaum an={reihe(8, (i) => [x - 134.700 + i * 24, 27])} b={2.600} /><Fl d={`M${x - 62} 3l7 -17h16l-5 17z`} f={HOLZ.grund} /><Li d={reihe(5, (i) => `M${z(x - 60.6 + i * 1.4)} ${-0.8 - i * 3.2}h17`).join('')} f={HOLZ.tief} b={0.8} /><Fl d={re(x - 142, 2, 182, 3.4)} f={HOLZ.licht} /><Fl d={re(x - 142, 5.4, 182, 1.6)} f={HOLZ.tief} /><Li d={`M${x - 142} -9h80M${x - 43} -9h83` + reihe(8, (i) => `M${x - 138 + i * 25} 2v-11`).join('')} f={HOLZ.grund} b={1.3} />
    <g data-nass>{M(x - 96, 2, saat, { pose: 'geht' })}{M(x - 80, 2, saat + 1, { pose: 'geht' })}{M(x + 26, 2, saat + 2, { pose: 'winkt' })}</g></g>{bei(x + 62, 24, <Reiher spiegel />)}
    {bei(x - 20, 42, <Schwimmend art="klein" von={-24} bis={24} f={P.rot.grund} tiefe={5}><Fl d="M-32 -5q8 3 32 3t32 -3q-5 9 -13 9h-38q-8 0 -13 -9z" f={P.rot.grund} /><Fl d="M-32 -5q8 3 32 3t32 -3l-1 2q-8 2.6 -31 2.6t-31 -2.6z" f={P.rot.licht} /><Mensch x={-8} y={3} hemd={P.ocker.licht} hose={P.holz.schatten} pose="sitzt" haar="hut" saat={saat} /><Li d="M2 -12l20 18" f={HOLZ.licht} b={1.4} /></Schwimmend>)}
  </>
)
/** Abends am Strand: Liegen, Palmen, Lagerfeuer */
export const abendstrand: Motiv = (x) => (
  <>
    {bei(x - 216, -4, <Palme h={74} neig={-16} saat={2} />)}{bei(x + 214, -9, <Palme h={66} neig={14} saat={5} />)}
    {[-128, -100].map((d) => <g key={d} transform={`translate(${x + d} 0)`}><Fl d="M-10 -4h15l7 -7l1.6 1.2l-7 8h-16.6z" f={HOLZ.licht} /><Li d="M-7 -2.4v3M5 -2.4v3" f={HOLZ.schatten} b={1.2} /></g>)}{M(x - 128, -3, 1, { pose: 'sitzt' })}
    {bei(x + 112, -2, <Feuer />, 0.9)}{M(x + 92, 1, 0, { pose: 'sitzt' })}{M(x + 134, 1, 3, { pose: 'sitzt', spiegel: true })}
    {bei(x + 16, 38, <Segel f={P.rot.grund} a={P.ocker.licht} b={P.terra.licht} />)}
  </>
)
/** Ausflugsboote liegen in einer Reihe und warten auf Gäste */
export const inselboote: Motiv = (x) => <>{bei(x - 150, 28, <Bangka f={P.blau.grund} dach leute={0} name="CORAL" />, 0.84)}{bei(x + 172, 30, <Bangka f={P.gruen.schatten} dach leute={0} name="PEARL" />, 0.86)}{bei(x + 14, 42, <Gaesteboot f={P.rot.grund} leute={3} name="ISLA" />, 1.1)}<NurTag>{M(x - 86, -2, 4, { last: 'tasche' })}{M(x - 70, -2, 3, { last: 'tasche' })}{M(x + 74, -2, 0, { pose: 'winkt' })}</NurTag><Li d={`M${x + 100} 0v-26`} f={HOLZ.schatten} b={1.5} /><Fl d={`M${x + 90} -27h26l5 4l-5 4h-26z`} f={P.ocker.licht} /><Fl d={`M${x + 94} -21.500h11l-2 2.200h-7zM${x + 99} -22.200v-3.600l4 3.600zM${x + 109} -25l4.500 2l-4.500 2z`} f={P.petrol.schatten} /></>
/** Riff unter klarem Wasser: helle Sandflächen und Korallenstöcke mit unregelmäßigem Rand, vom Wasser gefärbt, je tiefer desto blasser */
function Riffgrund({ x }: { x: number }) {
  const feld = (a: number, y: number) => 1 - Math.abs((a - x - 6) / 196) ** 2.6 - Math.abs((y - 40) / 21) ** 2 * 0.8 + (rausch2(a, y, 44, 9, 5) - 0.5) * 1.3 + (rausch2(a, y, 15, 4.5, 8) - 0.5) * 0.6
  const insel = (t: number) => kontur(feld, t, x - 230, x + 240, 18, 66, 5, 2.4)
  const nass = (f: string, t = 0.42) => mische(f, MEER.licht, t)
  const p = reihe(64, (i) => ({ a: x - 186 + zufall(i * 1.9) * 384, y: 26 + zufall(i * 3.3) * 32, i })).map((q) => ({ ...q, f: feld(q.a, q.y) })).filter((q) => q.f > 0.5).sort((a, b) => a.y - b.y)
  const art = (k: number) => p.filter((q) => q.i % 4 === k)
  // Hirnkoralle, Tischkoralle, Fächer, Geweih
  const form = [
    (a: number, y: number, g: number) => `M${z(a - 5 * g)} ${z(y)}q0 ${z(-6 * g)} ${z(5.4 * g)} ${z(-6 * g)}t${z(5.4 * g)} ${z(6 * g)}z`,
    (a: number, y: number, g: number) => `M${z(a - 7 * g)} ${z(y - 4.6 * g)}q${z(7 * g)} ${z(-2.6 * g)} ${z(14 * g)} 0q${z(-3 * g)} ${z(2.4 * g)} ${z(-5.4 * g)} ${z(2 * g)}l${z(-0.6 * g)} ${z(2.6 * g)}h${z(-2.2 * g)}l${z(-0.6 * g)} ${z(-2.6 * g)}q${z(-3 * g)} ${z(0.4 * g)} ${z(-5.2 * g)} ${z(-2 * g)}z`,
    (a: number, y: number, g: number) => reihe(5, (k) => blattAuf(a, y, 270 + (k - 2) * 22, 8 * g, 2.4 * g)).join(''),
    (a: number, y: number, g: number) => reihe(4, (k) => blattAuf(a + (k - 1.5) * 1.6 * g, y, 270 + (k - 1.5) * 17, (6 + (k % 2) * 2.6) * g, 1.500 * g)).join(''),
  ]
  const farbe = [P.ocker.licht, P.rot.licht, mische(P.blau.licht, P.rot.licht, 0.45), P.terra.licht]
  return (
    <g>
      <Fl d={insel(0.16)} f={mische(MEER.grund, MEER.licht, 0.55)} /><Fl d={insel(0.42)} f={MEER.licht} /><Fl d={insel(0.74)} f={mische(MEER.licht, N.glas, 0.22)} />
      <Fl d={p.map((q) => `M${z(q.a - 8)} ${z(q.y + 0.6)}q8 -2.600 17 0q-8 2.200 -17 0z`).join('')} f={MEER.grund} o={0.7} />
      {form.map((f, k) => <Fl key={k} d={art(k).map((q) => f(q.a, q.y, 0.7 + (q.y - 24) / 62)).join('')} f={nass(farbe[k])} />)}
      <Fl d={art(0).map((q) => { const g = 0.7 + (q.y - 24) / 62; return `M${z(q.a - 1 * g)} ${z(q.y - 5.4 * g)}q${z(4.6 * g)} ${z(0.2 * g)} ${z(5 * g)} ${z(4.4 * g)}q${z(-2 * g)} ${z(-3 * g)} ${z(-5 * g)} ${z(-4.4 * g)}z` }).join('')} f={nass(P.creme.licht, 0.35)} />
      <Fl d={reihe(9, (i) => `M${z(x - 150 + i * 36 + zufall(i * 5) * 14)} ${z(31 + (i % 4) * 6)}q3.400 -2.800 6 0l2 -1.400v2.800l-2 -1.200q-2.600 2.400 -6 -0.200z`).join('')} f={nass(P.ocker.licht, 0.2)} />
      <Fl d={reihe(12, (i) => { const [a, y] = [x - 170 + zufall(i * 7.1) * 350, 27 + zufall(i * 2.7) * 28]; return `M${z(a)} ${z(y)}q7 -1.400 15 0q-7 1.200 -15 0z` }).join('')} f={mische(MEER.licht, N.weiss, 0.5)} />
    </g>
  )
}
/** Riff unter klarem Wasser, Taucherboot mit Flagge */
export const riff: Motiv = (x) => (
  <>
    <Riffgrund x={x} />
    {bei(x - 74, 26, <Bangka f={N.weiss} streifen={P.rot.grund} dach leute={2} />)}<g data-nass transform={`translate(${x - 28} 0)`}><Li d="M0 14v-22" f={EISEN.grund} b={1} /><path className="weht-fahne" d="M0.4 -8h13v9h-13z" fill={P.rot.grund} /><Fl d="M0.4 -8h3l10 7v2h-3l-10 -7z" f={N.weiss} /></g>
    {bei(x + 146, 28, <Boje />)}{M(x + 96, -4, 1, { pose: 'winkt' })}<Fl d={graeser(x + 120, x + 150, -14, 9, 4, 0.8)} f={LAUB.grund} />
  </>
)
/** Der Fang wird angelandet: Boot am Ufer, Trägerkette mit Körben, Waage unter einem Sonnendach (Banate) */
export const fangtag: Motiv = (x) => (
  <>
    {bei(x + 64, 20, <Bangka f={P.rot.grund} streifen={N.weiss} leute={2} />, 1.06)}{bei(x - 104, 36, <Bangka f={P.ocker.grund} streifen={P.blau.grund} leute={1} />, 0.86)}
    {bei(x - 46, -9, <><Li d="M-26 0v-28M26 0v-28M-26 -10h52" f={BAMBUS.schatten} b={1.8} /><Fl d="M-33 -26Q0 -40 33 -26l-3 4Q0 -34 -30 -22z" f={P.petrol.grund} /><Fl d="M2 -33.4Q18 -32 33 -26l-3 4Q14 -30 2 -30z" f={P.petrol.licht} /><Fl d="M-20 -10h16v10h-16zM4 -10h16v10h-16z" f={BAMBUS.grund} /><Fl d={reihe(6, (i) => `M${-19 + (i % 3) * 5 + Math.floor(i / 3) * 24} -11q2.4 -2.400 4.600 0z`).join('')} f={mische(P.blau.licht, N.weiss, 0.5)} /><Li d="M0 -28v9M-5 -19h10" f={EISEN.grund} b={1.1} /></>)}
    {M(x - 62, -6, 1)}{M(x - 30, -6, 4, { pose: 'winkt' })}{[0, 1, 2].map((i) => <g key={i}>{M(x + 2 + i * 21, -5 - i * 0.6, i + 2, { last: 'korb', pose: 'geht' })}</g>)}
    {[118, 130, 124].map((d, i) => <g key={d} transform={`translate(${x + d} ${i === 2 ? -15 : -7})`}><Fl d="M-6 -8h12l-1.400 8h-9.200z" f={BAMBUS.licht} /><Fl d="M-7 -9h14v2h-14z" f={BAMBUS.tief} /></g>)}{M(x + 146, -7, 0)}
  </>
)
/** Schwimmende Netzkäfige mit Wächterhütte auf Fässern (Ajuy) */
export const netzkaefige: Motiv = (x) => {
  const kaefig = (kx: number, y: number, b: number, i: number) => {
    const rahmen = `M${-b / 2 + 3} -3h${b - 6}l3 4.600h${-b}z`
    return (
      <g key={kx} transform={`translate(${x + kx} ${y})`}>
        <Fl d={`M${-b / 2 - 4} 4.400q${b / 2 + 4} -3 ${b + 8} 0q${-b / 2 - 4} 3 ${-b - 8} 0z`} f={MEER.schatten} o={0.5} /><Fl d={reihe(5, (k) => `M${z(-b / 2 + 1 + (k * (b - 6)) / 4)} 1.500h5v3h-5z`).join('')} f={[P.blau.licht, P.ocker.licht][i % 2]} />
        <Fl d={rahmen} f={MEER.schatten} /><Fl d={`M${-b / 2 + 6} -1.800q${b / 5} -0.900 ${b / 2.6} 0q${-b / 5} 0.900 ${-b / 2.6} 0zM${b / 12} 0q${b / 6} -0.900 ${b / 3} 0q${-b / 6} 0.900 ${-b / 3} 0z`} f={MEER.licht} o={0.8} />
        <Li d={`M${-b / 2 + 3} -3h${b - 6}M${-b / 6} -3l-0.800 4.600M${b / 6} -3l0.800 4.600`} f={BAMBUS.grund} b={1.200} rund /><Li d={`M${-b / 2 + 3} -3l-3 4.600h${b}l-3 -4.600`} f={BAMBUS.licht} b={1.900} rund />
      </g>
    )
  }
  return (
    <>
      {kaefig(-150, 26, 54, 0)}{kaefig(-90, 26, 54, 1)}{kaefig(-122, 41, 60, 1)}{bei(x - 156, 63, <Boje f={P.ocker.grund} />, 0.9)}{kaefig(38, 24, 52, 1)}{kaefig(96, 24, 52, 0)}
      {bei(x - 38, 33, <><Fl d={reihe(4, (i) => re(-25 + i * 13, -1, 10, 6)).join('')} f={P.blau.grund} /><Fl d={re(-29, -4, 58, 4)} f={HOLZ.licht} /><Fl d={re(-29, -1, 58, 1.600)} f={HOLZ.tief} /><Fl d={re(-17, -22, 30, 18)} f={BAMBUS.grund} /><Fl d={re(-17, -22, 4, 18)} f={BAMBUS.schatten} /><Fl d={re(-7, -17, 9, 13)} f={HOLZ.dunkel} /><NurNacht><Fl d={re(-7, -17, 9, 13)} f={INNEN_W} /><Fl d={re(17, -17, 4.500, 6)} f={LAMPE} /></NurNacht><Fl d="M-24 -20L-14 -33H10L20 -20z" f={mische(P.ocker.schatten, P.holz.licht, 0.5)} /><Fl d="M10 -33L20 -20H9L3 -33z" f={mische(P.ocker.licht, P.holz.licht, 0.5)} />{M(21, -4, 1, { g: 0.76 })}</>)}
      <g data-nass>{M(x + 60, 20, 3, { pose: 'winkt', g: 0.76 })}</g>{bei(x + 158, 38, <Bangka f={P.blau.grund} streifen={P.ocker.licht} leute={1}><NurNacht><Fl d="M36 -24h6v7h-6zM38.500 -17h1.200v10h-1.200z" f={LAMPE} /></NurNacht></Bangka>, 0.84)}{bei(x + 6, -2, <Netzgestell b={50} saat={8} />)}{M(x + 128, -3, 0, { last: 'korb', pose: 'geht' })}{bei(x - 172, -1, <Reiher />)}
    </>
  )
}
/** Kajaks und Badefloß mit Sprungturm (Concepcion) */
export const kajaks: Motiv = (x) => {
  const kajak = (kx: number, y: number, f: string, i: number, v = 1) => <g key={kx} transform={`translate(${x + kx} ${y})`}><g transform={`scale(${v} 1)`}><Schwimmend art="klein" von={-22} bis={22} f={f} tiefe={5} fahrt><Mensch x={-1} y={3} g={0.78} pose="sitzt" hemd={[P.ocker.licht, N.weiss, P.rot.licht][i]} hose={P.blau.schatten} haar={(['kappe', 'zopf', 'hut'] as const)[i]} saat={i + 4} /><Fl d="M-32 -3q14 4 32 4t32 -4q-6 9 -18 9h-28q-12 0 -18 -9z" f={f} /><Fl d="M-32 -3q14 4 32 4t32 -4q-1.600 2.200 -3.600 3.800q-14 2.600 -28.400 2.600t-28.400 -2.600z" f={N.weiss} o={0.5} /><Li d="M-15 5L15 -17" f={HOLZ.licht} b={1.300} /><Fl d="M12 -17l7 -5l1 3l-6 5zM-14 4l-6 5l-1.600 -2.600l6 -4.400z" f={P.ocker.licht} /></Schwimmend></g></g>
  return (
    <>
      {kajak(-146, 24, P.rot.grund, 0)}{kajak(-72, 39, P.ocker.grund, 1)}{kajak(152, 32, P.gruen.grund, 2, -1)}
      {bei(x + 48, 34, <Schwimmend art="kutter" von={-36} bis={36} f={P.petrol.schatten} tiefe={6}><Fl d={reihe(5, (i) => `M${-36 + i * 15} 0h11v5h-11z`).join('')} f={P.petrol.schatten} /><Fl d={re(-39, -4, 78, 4)} f={HOLZ.kante} /><Fl d={re(-39, 0, 78, 1.600)} f={HOLZ.tief} /><Li d="M12 -4v-26M30 -4v-26M12 -10h18M12 -16h18M12 -22h18" f={N.weiss} b={1.800} /><Fl d={re(4, -31, 30, 3)} f={P.rot.grund} />{M(12, -31, 1, { pose: 'winkt', g: 0.76 })}{M(-24, -4, 3, { g: 0.76 })}{M(-10, -4, 0, { g: 0.76, pose: 'winkt' })}</Schwimmend>)}
      {[-26, -10, 6].map((d, i) => <g key={d} transform={`translate(${x + d} ${-1})`}><Fl d="M-3 0q-3 -18 3 -33q6 15 3 33z" f={[P.petrol.licht, P.rot.licht, P.ocker.licht][i]} /><Fl d="M0 -33q6 15 3 33h-3z" f={N.weiss} o={0.35} /></g>)}<Li d={`M${x - 34} -14h48`} f={BAMBUS.schatten} b={2} />{M(x + 24, -2, 4)}{M(x + 122, -3, 2, { pose: 'geht' })}
    </>
  )
}
/** Zwei Felsinseln, verbunden durch eine helle Sandbank (Carles) */
export const zwillingsinseln: Motiv = (x) => {
  const sand = mische(P.ocker.licht, P.creme.licht, 0.5)
  return (
    <>
      <Fl d={`M${x - 160} 40q40 -11 150 -9q100 -3 158 9q-50 8 -154 8t-154 -8z`} f={mische(MEER.licht, N.glas, 0.6)} /><Fl d={`M${x - 128} 39q36 -9 122 -7q80 -2 118 7q-40 5 -120 5t-120 -5z`} f={sand} /><Fl d={`M${x - 128} 39q36 -9 122 -7q-60 3 -66 11q-36 -1 -56 -4z`} f={mische(P.ocker.licht, P.creme.grund, 0.2)} />
      {bei(x - 86, 38, <Felsinsel b={76} h={44} saat={3} />)}{bei(x + 82, 38, <Felsinsel b={92} h={54} saat={12} />)}
      {bei(x + 24, 39, <Palme h={46} neig={-9} saat={4} />)}<NurTag>{M(x - 12, 41, 1, { pose: 'winkt', g: 0.9 })}{M(x + 3, 42, 3, { g: 0.9 })}</NurTag>{bei(x - 34, 44, <Bangka f={P.petrol.grund} streifen={P.ocker.licht} leute={0} />, 0.62)}
      {bei(x + 168, 22, <Bangka f={P.rot.grund} streifen={N.weiss} dach leute={2}><NurNacht><Fl d="M37 -20h6v7h-6z" f={LAMPE} /></NurNacht></Bangka>, 0.74)}{M(x - 150, -4, 0, { pose: 'geht' })}{M(x - 136, -4, 4, { pose: 'geht' })}
    </>
  )
}
