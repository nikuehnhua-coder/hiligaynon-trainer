// Kleine Gruppen am Rand der Haltestelle: an jeder Station andere Leute, mit fester Reihenfolge je Linie (nie zweimal hintereinander).
import { useContext, type ReactNode } from 'react'
import { N, P } from '../farben'
import { BAMBUS, blattAuf, BLECH, EISEN, Fl, HOLZ, LAMPE, Li, re, reihe } from '../bauten/teile'
import { Huhn, Ziege } from './dorfleben'
import { Hund, LAUB, Mensch } from './natur'
import { Spaet } from './spaet'
import { Fahrrad } from './strasse'

const HEMD = [P.rot.licht, P.petrol.licht, P.ocker.licht, P.blau.licht, P.terra.licht, P.gruen.licht, N.weiss]
const HOSE = [P.blau.schatten, P.holz.schatten, P.petrol.schatten]
type P0 = Partial<Parameters<typeof Mensch>[0]>
const M = (x: number, i: number, p: P0 = {}) => <Mensch key={x} x={x} y={0} hemd={HEMD[((i % 7) + 7) % 7]} hose={HOSE[i % 3]} saat={i} {...p} />
const Hocker = ({ x, f }: { x: number; f: string }) => <Fl d={`M${x - 4} -5.600h8.500l0.800 5.600h-1.900l-0.700 -4h-5l-0.700 4h-1.900z`} f={f} />

/** Taho-Verkäufer: zwei Blecheimer an der Tragstange, ein Kind wartet mit Becher */
const eimer = (i: number) => (
  <g><Li d="M-17 -19q17 -3 34 0" f={BAMBUS.schatten} b={1.6} />{M(0, i, { haar: 'kappe' })}{[-17, 17].map((x) => <g key={x}><Li d={`M${x} -19l-3.500 7M${x} -19l3.500 7`} f={EISEN.schatten} b={0.6} /><Fl d={re(x - 4.6, -12, 9.200, 10.500)} f={BLECH.grund} /><Fl d={re(x - 4.6, -12, 2.600, 10.500)} f={BLECH.schatten} /><Fl d={re(x + 2.400, -12, 1.400, 10.500)} f={BLECH.kante} /><Fl d={re(x - 5, -13, 10, 1.600)} f={BLECH.licht} /></g>)}{M(33, i + 2, { g: 0.72, pose: 'winkt', spiegel: true })}</g>
)
/** Schulkinder in Uniform mit Rucksack */
const schueler = (i: number) => <g>{[-12, 0, 13].map((x, k) => <g key={x}><Fl d={`M${x - 5} -14h3.400v7h-3.400z`} f={HEMD[(i + k * 2) % 6]} />{M(x, i + k, { g: 0.8, hemd: N.weiss, hose: P.blau.schatten, pose: k === 1 ? 'winkt' : 'geht', haar: (['zopf', 'kurz', 'lang'] as const)[k] })}</g>)}</g>
/** Alter Mann auf dem Hocker liest Zeitung, der Hund schläft daneben */
const zeitung = (i: number) => <g><g transform="translate(-20 1)"><Hund liegt f={[P.creme.schatten, P.holz.grund][i % 2]} /></g><Hocker x={4} f={P.rot.grund} />{M(3, i, { pose: 'sitzt', haar: 'hut' })}<Fl d="M6 -16l8 -1.500v8.500l-8 1.500z" f={N.weiss} /><Fl d="M7.400 -14.300l5 -0.900v0.800l-5 0.900zM7.400 -12.300l5 -0.900v0.700l-5 0.900zM7.400 -10.500l5 -0.900v0.700l-5 0.900z" f={EISEN.licht} /></g>
const zeitungNacht = (i: number) => <g><g transform="translate(-14 1)"><Hund liegt f={[P.creme.schatten, P.holz.grund][i % 2]} /></g><Hocker x={10} f={P.rot.grund} />{M(9, i, { pose: 'sitzt', haar: 'kappe' })}<Fl d="M19 0v-3h6v3zM20 -3h4v-6h-4z" f={LAMPE} /></g>
/** Mutter mit Kind an der Hand, Einkauf */
const einkauf = (i: number) => <g>{M(0, i, { haar: 'lang', last: 'tasche', pose: 'geht' })}{M(11, i + 3, { g: 0.62, pose: 'geht' })}<Li d="M4 -11l5 2" f="#8a5a3e" b={1.4} rund /></g>
/** Straßenfeger mit Reisigbesen und Laubhaufen */
const besen = (i: number) => <g>{M(0, i, { haar: 'hut' })}<Li d="M5 -18l7 14" f={BAMBUS.licht} b={1.3} /><Fl d={reihe(7, (k) => blattAuf(11.500, -5, 58 + k * 11, 7, 1)).join('')} f={HOLZ.licht} /><Fl d={reihe(11, (k) => blattAuf(19 + (k % 6) * 2.400, 0.500 - (k % 3) * 1.200, 200 + k * 29, 3.600, 1.300)).join('')} f={P.ocker.grund} /><Fl d={reihe(6, (k) => blattAuf(20 + k * 2.200, -0.500, 210 + k * 23, 3, 1)).join('')} f={LAUB.licht} /></g>
/** Jemand schiebt das Rad, jemand grüßt */
const radler = (i: number) => <g><g transform="translate(3 1)"><Fahrrad f={HEMD[(i + 2) % 6]} /></g>{M(-4, i, { pose: 'geht', haar: 'kappe' })}{M(34, i + 3, { pose: 'winkt', haar: 'lang', spiegel: true })}</g>
/** Paar unter einem Schirm */
const paar = (i: number) => <g>{M(-3, i, { last: 'schirm', haar: 'zopf', pose: 'geht' })}{M(6, i + 1, { pose: 'geht' })}</g>
/** Reisende mit Kisten und Bündeln */
const gepaeck = (i: number) => <g>{M(-6, i, { haar: 'kurz' })}<Fl d="M4 0v-9h12v9z" f={BAMBUS.licht} /><Fl d="M4 0v-9h3v9z" f={BAMBUS.schatten} /><Fl d="M9 -9h2v9h-2z" f={P.rot.grund} /><Fl d="M17 0q-1 -8 4 -9q-1 -2 1.500 -2.500q2.500 0.500 1.500 2.500q5 1 4 9z" f={P.petrol.grund} /><Fl d="M17 0q-1 -8 4 -9q-2 5 -1 9z" f={P.petrol.schatten} /><Fl d="M5 -9v-6h9v6z" f={P.rot.licht} /><Fl d="M5 -9v-6h9v1.500h-9z" f={N.weiss} />{M(37, i + 2, { haar: 'lang', pose: 'winkt', spiegel: true })}</g>
/** Losverkäuferin mit Tisch und kleinem Schirm */
const lose = (i: number) => <g><Li d="M14 0v-31" f={HOLZ.licht} b={1.200} /><Fl d="M-4 -26q4 -10 18 -10t18 10q-4.500 -2 -9 0q-4.500 -2 -9 0q-4.500 -2 -9 0q-4.500 -2 -9 0z" f={P.petrol.grund} /><Fl d="M8 -35.400q-4 3 -3 9.400q-4.500 -2 -9 0q3 -7.400 12 -9.400zM18 -35.400q5 3 5 9.400q4.500 -2 9 0q-4 -7.400 -14 -9.400z" f={P.ocker.licht} /><Hocker x={-1} f={P.blau.grund} />{M(-2, i, { pose: 'sitzt', haar: 'lang' })}<Fl d="M6 -10h20v2h-20zM8 -8h1.600v8h-1.600zM22.400 -8h1.600v8h-1.600z" f={HOLZ.schatten} /><Fl d={reihe(4, (k) => re(7.500 + k * 4.500, -12.800, 3.600, 2.800)).join('')} f={N.weiss} /><Fl d={reihe(4, (k) => re(7.500 + k * 4.500, -12.800, 3.600, 1)).join('')} f={P.rot.licht} />{M(35, i + 3, { spiegel: true, haar: 'kappe' })}</g>
/** Bauer mit Stock und Ziege */
const hirte = (i: number) => <g>{M(-8, i, { haar: 'hut', pose: 'geht' })}<Li d="M-3 -18l-3 18" f={BAMBUS.licht} b={1.100} /><g transform="translate(17 0)"><Ziege /></g><Li d="M-3 -11q7 4 13 -1" f={HOLZ.licht} b={0.600} /></g>
/** Hühner, jemand streut Futter */
const futter = (i: number) => <g>{M(-10, i, { haar: 'zopf', last: 'korb' })}<g transform="translate(9 1)"><Huhn f={N.weiss} /></g><g transform="translate(25 0)"><Huhn hahn f={P.terra.grund} spiegel /></g><Fl d={reihe(9, (k) => re(2 + k * 3, 0.400 + (k % 3), 0.900, 0.700)).join('')} f={LAMPE} /></g>
/** Kinder spielen Fangen */
const fangen = (i: number) => <g>{M(-13, i, { g: 0.7, pose: 'winkt' })}{M(3, i + 2, { g: 0.66, pose: 'geht' })}{M(18, i + 4, { g: 0.72, pose: 'geht', haar: 'zopf' })}</g>

const STADT = [schueler, zeitung, eimer, paar, lose, besen, einkauf, radler, gepaeck]
/** nachts: Heimkehrer, Losverkauf bei Lampenlicht, schlafender Hund */
const NACHT = [paar, zeitungNacht, gepaeck, lose, einkauf]
const LAND = [futter, einkauf, hirte, gepaeck, fangen, paar, radler, besen, eimer]
/** Nummer der Station + Versatz je Linie */
export function Wartegruppe({ i, linie, land }: { i: number; linie: number; land: boolean }): ReactNode {
  const l = useContext(Spaet) ? NACHT : land ? LAND : STADT
  const n = i + linie * 2
  return l[n % l.length](n)
}
