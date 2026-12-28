// Die Schaffnerin des ISLAND QUEEN, groß. Kopf, Rumpf und Kleidung sind immer dieselben, eine Haltung ändert nur Arme, Hände, Kopfneigung, Augen und Mund.
// Bewegtes liegt in eigenen Gruppen (sch-atmet, sch-kopf, sch-lid, sch-mund, sch-winkt), bewegt wird es in schaffnerin.css.
import type { ReactNode } from 'react'
import { N, P, ton } from '../../strasse/farben'
import { HAAR, Hand, HAUT, schattenseite, umriss, type HandForm, type Punkt } from './glieder'

const [T, R, O, H] = [P.petrol, P.rot, P.ocker, P.holz]
const IRIS = '#3a221a'

export type Haltung = 'winken' | 'erklaeren' | 'zeigen' | 'lachen' | 'jubeln' | 'genervt' | 'ueberrascht' | 'nachdenken' | 'ruhig'
type Augen = 'offen' | 'warm' | 'gross' | 'zu' | 'halb' | 'hoch'
type Mund = 'laechelt' | 'lacht' | 'gross' | 'schief' | 'o' | 'spitz' | 'spricht'

interface Glied { b: Punkt; c: Punkt; hand?: HandForm; winkel?: number; spiegel?: boolean; /** Arm liegt vor dem Rumpf */ vorn?: boolean; winkt?: boolean; /** bewegt sich beim Reden */ redet?: boolean }
interface Bild { links: Glied; rechts: Glied; kopf: number; augen: Augen; blick?: Punkt; brauen: [number, number, number, number]; mund: Mund }

// Hand mit den Scheinen bleibt, wo es geht, dieselbe (rechts im Bild). „huefte“: Hand verschwindet an der Taille hinter dem Gürtel.
const HUEFTE: Glied = { b: [-88, 150], c: [-46, 190], hand: 'huefte' as HandForm, winkel: 90 }
const GELD: Glied = { b: [82, 134], c: [104, 84], hand: 'geld', winkel: 14, vorn: true }
const BILDER: Record<Haltung, Bild> = {
  ruhig: { links: HUEFTE, rechts: GELD, kopf: 0, augen: 'warm', brauen: [0, 0, 0, 0], mund: 'laechelt' },
  winken: { links: { b: [-92, 106], c: [-98, 48], hand: 'offen', winkel: -10, spiegel: true, vorn: true, winkt: true }, rechts: { b: [80, 150], c: [40, 176], hand: 'geld', winkel: -38, vorn: true }, kopf: -4, augen: 'warm', brauen: [-2, -2, 0, 0], mund: 'lacht' },
  erklaeren: { links: { b: [-80, 148], c: [-104, 104], hand: 'offen', winkel: -34, spiegel: true, vorn: true, redet: true }, rechts: GELD, kopf: 3, augen: 'warm', brauen: [0, -4, 0, 0], mund: 'spricht' },
  zeigen: { links: HUEFTE, rechts: { b: [92, 112], c: [106, 50], hand: 'zeigt', winkel: 16, vorn: true }, kopf: -5, augen: 'offen', blick: [3.5, -2], brauen: [-3, -4, 0, 0], mund: 'lacht' },
  lachen: { links: { b: [-78, 152], c: [-22, 156], hand: 'flach', winkel: 78, vorn: true }, rechts: GELD, kopf: 7, augen: 'zu', brauen: [-3, -3, 0, 0], mund: 'gross' },
  jubeln: { links: { b: [-92, 74], c: [-100, 14], hand: 'faust', winkel: -6, spiegel: true, vorn: true }, rechts: { b: [94, 78], c: [112, 18], hand: 'geld', winkel: 12, vorn: true }, kopf: -3, augen: 'zu', brauen: [-5, -5, 0, 0], mund: 'gross' },
  genervt: { links: HUEFTE, rechts: { b: [84, 150], c: [112, 112], hand: 'offen', winkel: 44, vorn: true }, kopf: 7, augen: 'halb', blick: [3, -2.5], brauen: [1, -6, 1, -1], mund: 'schief' },
  ueberrascht: { links: { b: [-84, 140], c: [-70, 82], hand: 'offen', winkel: -16, spiegel: true, vorn: true }, rechts: { b: [84, 136], c: [98, 80], hand: 'geld', winkel: 18, vorn: true }, kopf: -2, augen: 'gross', brauen: [-8, -8, 0, 0], mund: 'o' },
  nachdenken: { links: { b: [-58, 166], c: [-8, 92], hand: 'kinn', winkel: 14, vorn: true }, rechts: { b: [82, 156], c: [26, 170], hand: 'geld', winkel: -66, vorn: true }, kopf: 5, augen: 'hoch', blick: [4, -3.500], brauen: [-1, -6, 2, -1], mund: 'spitz' },
}

const Arm = ({ s, g, seite }: { s: Punkt; g: Glied; seite: -1 | 1 }) => {
  const w: [number, number, number] = [14.500, 12, 8.500]
  // Der kurze Ärmel folgt dem Oberarm: bis kurz vor den Ellbogen, unten offen und etwas weiter als der Arm
  const [dx, dy] = [g.b[0] - s[0], g.b[1] - s[1]]
  const l = Math.hypot(dx, dy)
  const [ux, uy] = [dx / l, dy / l]
  const [nx, ny] = [-uy, ux]
  const p = (t: number, q: number) => `${(s[0] + ux * l * t + nx * q).toFixed(1)} ${(s[1] + uy * l * t + ny * q).toFixed(1)}`
  const [licht, grund, schatten] = seite > 0 ? [R.licht, R.grund, R.schatten] : [R.grund, R.grund, R.schatten]
  const dunkel = nx < 0 ? 1 : -1 // die Seite, die nach links zeigt
  const arm = (
    <>
      <path d={umriss(s, g.b, g.c, ...w)} fill={HAUT.grund} />
      <path d={schattenseite(s, g.b, g.c, ...w)} fill={HAUT.schatten} opacity="0.8" />
      {g.hand && (g.hand as string) !== 'huefte' && <Hand form={g.hand} x={g.c[0]} y={g.c[1]} winkel={g.winkel} spiegel={g.spiegel} g={1.08} />}
    </>
  )
  return (
    <g className={g.winkt ? 'sch-winkt' : g.redet ? 'sch-redet' : undefined} style={g.winkt || g.redet ? { transformOrigin: `${g.b[0]}px ${g.b[1]}px` } : undefined}>
      {arm}
      <path d={`M${p(0.02, -17)}C${p(-0.26, -14)} ${p(-0.26, 12)} ${p(0.02, 17)}Q${p(0.3, 21)} ${p(0.74, 19.500)}L${p(0.7, 0)}L${p(0.74, -19.500)}Q${p(0.3, -21)} ${p(0.02, -17)}z`} fill={seite > 0 ? licht : grund} />
      <path d={`M${p(-0.13, 9 * dunkel)}Q${p(-0.1, 15 * dunkel)} ${p(0.02, 17 * dunkel)}Q${p(0.3, 21 * dunkel)} ${p(0.74, 19.500 * dunkel)}L${p(0.72, 8 * dunkel)}Q${p(0.3, 8 * dunkel)} ${p(-0.13, 9 * dunkel)}z`} fill={seite > 0 ? grund : schatten} />
      <path d={`M${p(0.6, 20)}L${p(0.75, 19.500)}Q${p(0.8, 0)} ${p(0.75, -19.500)}L${p(0.6, -20)}Q${p(0.65, 0)} ${p(0.6, 20)}z`} fill={O.licht} />
    </g>
  )
}

function Auge({ x, y, b, form, blick = [0, 0] }: { x: number; y: number; b: number; form: Augen; blick?: Punkt }) {
  const o = form === 'gross' ? 10 : form === 'halb' ? 3.500 : form === 'warm' ? 7 : 8 // wie weit das obere Lid offen steht
  const u = form === 'gross' ? 7.500 : form === 'warm' ? 5.200 : 6
  if (form === 'zu') return <path d={`M${x - b} ${y + 1}Q${x} ${y - 10} ${x + b} ${y + 1}`} stroke={HAAR.tief} strokeWidth="3.600" fill="none" strokeLinecap="round" />
  const id = `sch-a${x > 0 ? 'r' : 'l'}${form}`
  const offen = `M${x - b} ${y + 0.500}Q${x - b * 0.3} ${y - o * 1.350} ${x + b * 0.55} ${y - o * 0.65}Q${x + b * 0.95} ${y - o * 0.2} ${x + b} ${y + 0.800}Q${x + b * 0.2} ${y + u * 1.500} ${x - b} ${y + 0.500}z`
  return (
    <g>
      <clipPath id={id}><path d={offen} /></clipPath>
      <path d={offen} fill={N.weiss} />
      <g clipPath={`url(#${id})`}>
        <circle cx={x + 0.500 + blick[0]} cy={y - 0.800 + blick[1]} r={form === 'gross' ? 5.200 : 6.200} fill={IRIS} />
        <circle cx={x + 2.700 + blick[0]} cy={y - Math.min(3, o * 0.4) + Math.max(blick[1], -1.500)} r="1.700" fill="#fff" />
        <path d={`M${x - b} ${y - o * 1.5}h${b * 2}v${o * 0.95}q${-b} -4 ${-b * 2} 0z`} fill="#b7a596" opacity="0.5" />
      </g>
      <g className="sch-lid"><path d={`M${x - b - 0.600} ${y + 0.800}Q${x - b * 0.3} ${y - o * 1.350 - 1.500} ${x + b * 0.55} ${y - o * 0.65 - 1.500}Q${x + b} ${y - o * 0.2 - 1} ${x + b + 0.600} ${y + 1}Q${x + b * 0.2} ${y + u * 1.600} ${x - b - 0.600} ${y + 0.800}z`} fill={HAUT.grund} /></g>
      <path d={`M${x - b - 1.500} ${y + 1.500}Q${x - b * 0.3} ${y - o * 1.350 - 0.800} ${x + b * 0.55} ${y - o * 0.65 - 0.600}Q${x + b * 0.95} ${y - o * 0.2 - 0.500} ${x + b + 1.500} ${y + 1.200}`} stroke={HAAR.tief} strokeWidth="3.200" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}

const LIPPE = '#96423d'
const RACHEN = '#6f2b30'
const MUND: Record<Mund, ReactNode> = {
  laechelt: <><path d="M-2 25Q15 34 32 21.500" stroke={LIPPE} strokeWidth="3.600" fill="none" strokeLinecap="round" /><path d="M-5 23.500q1.500 2.500 4 2.300M34.500 19.500q-0.500 2.500 -3 3" stroke={HAUT.schatten} strokeWidth="2.200" fill="none" strokeLinecap="round" /></>,
  lacht: <><path d="M-2 23Q16 28 33 20Q32 38 17 40T-2 23z" fill={RACHEN} /><path d="M0.500 24.200Q16 28.300 31.500 21.300q-0.300 4 -2 6Q17 32 3.500 29.500z" fill="#fff" /><path d="M7 36.500q9 -5.500 17 -1q-8 6 -17 1z" fill="#c65f5a" /></>,
  gross: <><path d="M-5 21Q15 26 36 17Q36 42 18 45T-5 21z" fill={RACHEN} /><path d="M-2.500 22.300Q15 26.500 34.500 18.700q-0.300 5 -2 7Q17 31.500 1 29z" fill="#fff" /><path d="M5 39.500q12 -8 22 -2q-9 8.500 -22 2z" fill="#c65f5a" /></>,
  spricht: <><path d="M2 24Q16 27.500 30 21.500Q29 35 17 36.500T2 24z" fill={RACHEN} /><path d="M4 25Q16 28 28.500 22.800q-0.300 2.500 -1.500 4Q16.500 30 6 28.500z" fill="#fff" /></>,
  schief: <><path d="M2 30Q14 27.500 21 28T33 22.500" stroke={LIPPE} strokeWidth="3.600" fill="none" strokeLinecap="round" /><path d="M35.500 19.500q1.500 2.500 -0.500 5" stroke={HAUT.schatten} strokeWidth="2.200" fill="none" strokeLinecap="round" /></>,
  o: <><ellipse cx="17" cy="30" rx="7" ry="9" fill={LIPPE} /><ellipse cx="17" cy="30.500" rx="4.800" ry="6.800" fill={RACHEN} /></>,
  spitz: <path d="M8 28Q18 30.500 27 25" stroke={LIPPE} strokeWidth="4" fill="none" strokeLinecap="round" />,
}

function Kopf({ b }: { b: Bild }) {
  const [lh, rh, ln, rn] = b.brauen
  return (
    <g>
      <path d="M-38 -14C-40 -44 -16 -54 8 -52C34 -50 46 -34 44 -6C43 8 43 18 37 30C30 43 20 50 9 50C-10 49 -34 32 -38 -14z" fill={HAUT.grund} />
      <path d="M-38 -14C-39 -34 -30 -44 -18 -49C-25 -16 -25 20 0 49C-15 44 -34 26 -38 -14z" fill={HAUT.schatten} />
      <path d="M42 -22C45 0 43 18 37 30C33 37 28 43 22 46C36 28 38 2 33 -22z" fill={HAUT.licht} />
      <ellipse cx="-13" cy="17" rx="8" ry="4.600" fill="#c4674f" opacity="0.38" /><ellipse cx="36" cy="14" rx="5.500" ry="4.200" fill="#c4674f" opacity="0.38" />
      {/* Ohr, Ohrring, Schläfenhaar mit ein paar losen Strähnen */}
      <path d="M-39 -4q-12 -5 -12 9q1.500 14 15 13z" fill={HAUT.grund} /><path d="M-45 3q-3 7 4 10" stroke={HAUT.tief} strokeWidth="2.200" fill="none" strokeLinecap="round" />
      <circle cx="-42" cy="22" r="3.600" fill={O.licht} /><path d="M-44.500 20.500a3.600 3.600 0 0 0 1.500 4.800" stroke={O.schatten} strokeWidth="1.400" fill="none" />
      <path d="M-43 -26C-47 -12 -43 0 -38 9C-37 19 -35 24 -31 29C-33 16 -32 2 -21 -21z" fill={HAAR.grund} />
      <path d="M-33 8Q-33 22 -26 31Q-29 18 -28.500 3z" fill={HAAR.grund} />
      <path d="M-23 -24Q-6 -16 8 -22T44 -24L42 -31L-24 -34z" fill={HAAR.grund} />
      <path d="M41 -26Q46 -14 43.500 -2Q41 -12 37 -23z" fill={HAAR.grund} />
      {/* Gesicht */}
      <Auge x={-3} y={0} b={12.500} form={b.augen} blick={b.blick} /><Auge x={30} y={-1} b={9.800} form={b.augen} blick={b.blick} />
      <path d={`M-18 ${-13 + lh + ln * 0.3}Q-5 ${-22 + lh} 9 ${-14.500 + lh + ln}Q9.500 ${-12 + lh + ln} 8 ${-11 + lh + ln}Q-5 ${-17 + lh} -18 ${-13 + lh + ln * 0.3}z`} fill={HAAR.grund} />
      <path d={`M20.500 ${-14.500 + rh + rn}Q32 ${-22 + rh} 41.500 ${-12.500 + rh}Q31 ${-17 + rh} 21 ${-11 + rh + rn}Q19.500 ${-12.500 + rh + rn} 20.500 ${-14.500 + rh + rn}z`} fill={HAAR.grund} />
      <path d="M17.500 1C19.500 7 24 11.500 21.500 14.500Q17.500 17 13 14.500" stroke={HAUT.schatten} strokeWidth="2.600" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <g className="sch-mund">{MUND[b.mund]}</g>
      {/* Kappe */}
      <path d="M-44 -21C-50 -58 -22 -74 6 -72C36 -70 48 -48 45 -25Q4 -38 -44 -21z" fill={R.grund} />
      <path d="M-44 -21C-50 -54 -30 -69 -8 -71.500C-24 -55 -27 -42 -25 -27z" fill={R.schatten} />
      <path d="M22 -69C40 -62 47 -44 45 -25Q38 -28 30 -29.500C36 -44 34 -58 22 -69z" fill={R.licht} />
      <path d="M-44.500 -26Q4 -43 45.500 -30l-0.500 5Q4 -38 -44 -21z" fill={ton(R.schatten, -0.05)} />
      <circle cx="6" cy="-72" r="3.200" fill={R.schatten} />
      <path d="M2 -34Q48 -44 77 -19Q80 -12 72 -12Q46 -28 0 -25z" fill={R.licht} /><path d="M0 -25Q46 -28 72 -12Q42 -21 4 -20.500z" fill={ton(R.schatten, -0.08)} />
      <path d="M20 -61l3 6l6.500 0.800l-4.800 4.400l1.300 6.400l-6 -3.200l-5.800 3.200l1.200 -6.400l-4.700 -4.400l6.400 -0.800z" fill={O.licht} />
    </g>
  )
}

const Rumpf = () => (
  <g>
    <path d="M-17 34L-21 74Q3 92 27 70L20 34z" fill={HAUT.schatten} /><path d="M6 46Q16 44 21 38L27 70Q20 77 11 80z" fill={HAUT.grund} />
    <path d="M-52 250C-46 218 -46 206 -50 186C-56 150 -58 122 -50 98Q-44 80 -20 70Q3 90 26 68Q50 74 57 92C65 124 55 158 54 186C54 206 56 222 62 250z" fill={T.grund} />
    <path d="M-52 250C-46 218 -46 206 -50 186C-56 150 -58 122 -50 98Q-45 83 -29 74C-36 112 -34 150 -27 186Q-26 220 -28 250z" fill={T.schatten} />
    <path d="M36 71Q51 77 57 92C65 124 55 158 54 186C54 206 56 222 62 250H46C44 214 40 196 42 170C46 130 48 96 36 71z" fill={T.licht} />
    <path d="M-20 70Q3 90 26 68l5 3Q4 101 -26 73z" fill={O.licht} /><path d="M-20 70l-6 3Q-12 87 2 89.500l0.500 -8Q-10 80 -20 70z" fill={O.schatten} />
    <path d="M-54 128Q4 144 59 124l-0.500 12Q4 156 -54.500 141z" fill={R.grund} /><path d="M-54.500 145Q4 160 58 140v4.500Q4 165 -54 150z" fill={O.licht} />
    <path d="M-54 128Q-44 131 -34 132.500l0.500 13Q-44 144 -54.500 141z" fill={R.schatten} /><path d="M-54.500 145q10 2.800 21 4.600l0.500 4.700Q-44 152.500 -54 150z" fill={O.schatten} />
    <path d="M52 158Q36 172 18 174M53 170Q42 180 30 182M-46 168Q-34 178 -22 180" stroke={T.schatten} strokeWidth="2.400" fill="none" strokeLinecap="round" opacity="0.65" />
  </g>
)

/** Gürtel mit Bauchtasche: Reißverschluss, Kleingeldfach, ein paar Münzen schauen heraus */
const Tasche = () => (
  <g>
    <path d="M-49 194Q4 212 55 192l1 12Q4 226 -48 207z" fill={H.schatten} /><path d="M20 202Q42 199 55 192l1 12Q42 211 22 214z" fill={H.grund} />
    <g>{([[-8, 199], [3, 196.500], [14, 198.500]] as const).map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="6.500" fill={O.grund} /><path d={`M${x - 3} ${y - 5.800}a6.500 6.500 0 0 1 9.300 5`} stroke={O.licht} strokeWidth="2" fill="none" /></g>)}</g>
    <path d="M-32 203Q4 214 40 201Q48 226 38 244Q4 254 -30 245Q-40 226 -32 203z" fill={O.grund} />
    <path d="M-32 203Q-24 206 -16 207Q-22 228 -16 248Q-24 247 -30 245Q-40 226 -32 203z" fill={O.schatten} />
    <path d="M-32 203Q4 214 40 201l2 8Q4 223 -34 211z" fill={O.licht} /><path d="M-26 212Q4 220 34 210.500" stroke={H.schatten} strokeWidth="2" fill="none" strokeDasharray="3 2" />
    <path d="M-12 225Q8 230 30 223l-2 15Q8 243 -10 239z" fill={O.licht} opacity="0.7" /><path d="M31 211l5.500 6l-3.500 3l-4 -8z" fill={R.licht} />
  </g>
)

/** Kleines Handtuch, weich über die Schulter gelegt: oben schmiegt es sich an, unten fällt es schräg auseinander */
const Handtuch = () => (
  <g>
    <path d="M-49 88C-46 76 -33 69 -22 71C-15 74 -13 84 -12 96C-11 112 -9 124 -13 139C-20 144 -27 140 -33 142C-38 143 -42 139 -44 136C-39 118 -44 104 -49 88z" fill={N.weiss} />
    <path d="M-49 88C-46 77 -38 72 -31 71C-35 82 -31 96 -30 108C-29 122 -32 132 -33 142C-38 143 -42 139 -44 136C-39 118 -44 104 -49 88z" fill="#d3dcd8" />
    <path d="M-20 76C-23 90 -19 104 -20 118" stroke="#d3dcd8" strokeWidth="2.600" fill="none" strokeLinecap="round" />
    <path d="M-41 124C-34 129 -27 125 -11.500 126M-42 130.500C-35 135 -27 131 -12 132" stroke={P.blau.licht} strokeWidth="2.400" fill="none" />
  </g>
)

const Zopf = () => (
  <g className="sch-zopf">
    <path d="M-34 -44C-62 -50 -86 -24 -84 10C-83 38 -98 52 -112 58C-88 70 -58 50 -53 18C-51 0 -44 -8 -32 -14z" fill={HAAR.grund} />
    <path d="M-46 -38C-66 -36 -77 -14 -75 14C-74 36 -84 50 -95 56C-76 54 -65 34 -65 14C-65 -4 -58 -18 -44 -26z" fill={HAAR.licht} />
    <path d="M-60 -30C-69 -20 -71 -4 -70 12" stroke={HAAR.glanz} strokeWidth="2.600" fill="none" strokeLinecap="round" />
    <path d="M-47 -42q-7 10 -3 24l8 -3q-3 -10 2 -20z" fill={O.grund} />
  </g>
)

/** viewBox der ganzen Figur; was darüber hinausragt (Hände, Scheine), bleibt sichtbar. Unten steht sie hinter der Brüstung */
export const RAHMEN = '-128 -84 262 330'

export function Schaffnerin({ haltung, spricht }: { haltung: Haltung; spricht?: boolean }) {
  const b = BILDER[haltung]
  const [l, r] = [<Arm key="l" s={[-42, 98]} g={b.links} seite={-1} />, <Arm key="r" s={[49, 97]} g={b.rechts} seite={1} />]
  return (
    <g className={`sch-figur${spricht ? ' spricht' : ''}`}>
      <g className="sch-atmet">
        <g transform={`rotate(${b.kopf} 4 44)`}><g className="sch-kopf"><Zopf /></g></g>
        {!b.links.vorn && l}{!b.rechts.vorn && r}
        <Rumpf />
        <Tasche />
        {b.rechts.vorn && r}
        {b.links.vorn && haltung !== 'nachdenken' && l}
        <Handtuch />
        <g transform={`rotate(${b.kopf} 4 44)`}><g className="sch-kopf"><Kopf b={b} /></g></g>
        {haltung === 'nachdenken' && l}
      </g>
    </g>
  )
}
export const HALTUNGEN = Object.keys(BILDER) as Haltung[]
