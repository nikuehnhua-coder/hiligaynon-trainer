// Drei Entwürfe der Schaffnerin (28.12.2026), nur für die Vorschauseite. Jeder ist anders gebaut: Kopf, Haare, Haltung, Vereinfachung.
import { N, P, ton } from '../../strasse/farben'
import { Hand, HAAR, HAUT, schattenseite, umriss, type Punkt } from './glieder'

const [T, R, O] = [P.petrol, P.rot, P.ocker]
const Arm = ({ a, b, c, w = [15, 12, 8.5] }: { a: Punkt; b: Punkt; c: Punkt; w?: [number, number, number] }) => (
  <>
    <path d={umriss(a, b, c, ...w)} fill={HAUT.grund} />
    <path d={schattenseite(a, b, c, ...w)} fill={HAUT.schatten} opacity="0.85" />
  </>
)
const Handtuch = ({ d, streifen }: { d: string; streifen: string }) => (<><path d={d} fill={N.weiss} /><path d={streifen} stroke={P.blau.licht} strokeWidth="3" fill="none" /></>)

/** A: rund und weich. Großer Kopf, hoher Dutt, Knopfaugen, frontal mit der Hand in der Hüfte. */
export function EntwurfA() {
  return (
    <g>
      {/* Haar hinten, Dutt */}
      <circle cx="6" cy="-78" r="25" fill={HAAR.grund} />
      <path d="M8 -101q20 4 22 24q-4 12 -12 16q6 -22 -10 -40z" fill={HAAR.licht} />
      <path d="M-16 -62q22 -10 44 0l-3 9q-20 -7 -38 0z" fill={O.licht} />
      <path d="M-56 4C-62 -40 -34 -64 2 -64S62 -40 57 4q-2 24 -14 30h-86q-10 -8 -13 -30z" fill={HAAR.grund} />
      {/* Körper */}
      <path d="M-13 40h27v34h-27z" fill={HAUT.schatten} />
      <Arm a={[-46, 92]} b={[-84, 142]} c={[-50, 178]} />
      <path d="M-58 176C-56 130 -62 96 -46 76Q-30 66 -14 64Q2 78 16 64Q34 66 48 76C62 96 57 130 60 176Q62 206 66 226H-64Q-60 206 -58 176z" fill={T.licht} />
      <path d="M-58 176C-56 130 -62 96 -46 76Q-34 68 -26 66C-40 100 -34 160 -40 226H-64Q-60 206 -58 176z" fill={T.schatten} />
      <path d="M-14 64Q2 82 16 64l5 3Q2 92 -19 67z" fill={R.grund} />
      <path d="M-54 118Q2 128 57 118v12Q2 140 -55 130z" fill={R.licht} /><path d="M-55 134Q2 144 57.500 134v5Q2 149 -55.500 139z" fill={O.licht} />
      <path d="M-46 76q-18 8 -26 32l24 14q8 -16 12 -22z" fill={T.schatten} />
      <Hand form="faust" x={-50} y={178} winkel={112} />
      <Arm a={[50, 92]} b={[84, 128]} c={[72, 76]} />
      <Hand form="geld" x={72} y={74} winkel={6} />
      <path d="M48 76q20 10 32 34l-22 18q-10 -12 -16 -22z" fill={T.licht} /><path d="M80 110l-22 18l-3 -5l21 -17z" fill={O.licht} />
      <Handtuch d="M14 66l22 5q6 40 2 72l-20 -3q2 -44 -4 -74z" streifen="M19 126q9 3 19 2M20 119q9 3 19 2" />
      <path d="M-62 200Q2 214 65 200v10Q2 224 -63 210z" fill={P.holz.schatten} />
      <path d="M-34 200q30 -8 58 2q6 26 -4 36q-24 8 -50 -2q-8 -16 -4 -36z" fill={O.grund} /><path d="M-34 200q30 -8 58 2l-1 8q-28 -8 -57 -1z" fill={O.licht} /><path d="M-28 217q24 -6 46 1" stroke={O.schatten} strokeWidth="2.500" fill="none" />
      {/* Gesicht */}
      <circle cx="-51" cy="0" r="9" fill={HAUT.schatten} /><circle cx="53" cy="0" r="9" fill={HAUT.grund} />
      <path d="M-50 -14C-50 -44 -26 -54 2 -54S53 -44 53 -14C54 26 32 50 2 50S-51 26 -50 -14z" fill={HAUT.licht} />
      <path d="M-50 -14C-50 -40 -36 -50 -22 -53C-34 -20 -36 22 -8 49.500C-34 46 -51 24 -50 -14z" fill={HAUT.grund} />
      <path d="M-54 -6C-58 -44 -28 -62 2 -62S60 -44 57 -8C48 -16 44 -30 40 -38Q12 -22 -28 -34Q-46 -26 -54 -6z" fill={HAAR.grund} />
      <path d="M14 -58q28 4 36 26q-14 -14 -36 -16z" fill={HAAR.licht} />
      <ellipse cx="-20" cy="4" rx="6" ry="8" fill={HAAR.grund} /><ellipse cx="26" cy="4" rx="6" ry="8" fill={HAAR.grund} />
      <circle cx="-17.600" cy="0.800" r="2.200" fill="#fff" /><circle cx="28.400" cy="0.800" r="2.200" fill="#fff" />
      <path d="M-30 -14q9 -6 18 -1M18 -15q9 -5 18 1" stroke={HAAR.grund} strokeWidth="4" fill="none" strokeLinecap="round" />
      <ellipse cx="-33" cy="18" rx="8" ry="5" fill="#c9715a" opacity="0.5" /><ellipse cx="39" cy="18" rx="8" ry="5" fill="#c9715a" opacity="0.5" />
      <path d="M0 13q4 3 7 0" stroke={HAUT.schatten} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M-13 23Q3 28 20 23Q18 40 3 40T-13 23z" fill="#7a2f33" /><path d="M-10 24.500Q3 28.500 17 24.500q0 4 -1 5Q3 32 -9 29.500z" fill="#fff" />
    </g>
  )
}

/** B: natürlicher gebaut. Kappe, langer Pferdeschwanz, Dreiviertelansicht, lehnt sich vor und ruft. */
export function EntwurfB() {
  return (
    <g>
      <path d="M-34 -40C-62 -46 -84 -20 -82 14C-80 44 -98 58 -108 66C-82 72 -56 50 -52 18C-50 0 -42 -10 -30 -14z" fill={HAAR.grund} />
      <path d="M-44 -34C-66 -30 -76 -8 -74 18C-73 36 -80 48 -88 56C-70 50 -62 30 -62 14C-62 -6 -56 -18 -40 -22z" fill={HAAR.licht} />
      {/* Körper leicht gedreht */}
      <Arm a={[-38, 98]} b={[-66, 158]} c={[-24, 196]} w={[14, 11, 8]} />
      <path d="M-14 34L-16 72Q4 84 22 68L18 40z" fill={HAUT.schatten} />
      <path d="M-50 240C-46 190 -56 130 -48 96Q-42 78 -18 70Q4 86 24 67Q46 74 54 92C62 130 50 180 58 240z" fill={T.grund} />
      <path d="M-50 240C-46 190 -56 130 -48 96Q-42 80 -26 73C-38 120 -28 190 -28 240z" fill={T.schatten} />
      <path d="M30 70Q48 76 54 92C61 126 51 172 57 232C44 190 50 120 30 70z" fill={T.licht} />
      <path d="M-18 70Q4 86 24 67l4 4Q4 95 -23 72z" fill={R.licht} />
      <path d="M-51 120L56 112v9L-51 129zM-51 134L56 126v4L-51 138z" fill={O.licht} />
      <path d="M-48 94q-14 14 -18 38l24 8q6 -20 10 -32z" fill={R.schatten} />
      <path d="M-52 206Q4 222 57 204v11Q4 233 -52 217z" fill={P.holz.schatten} />
      <path d="M-22 210q26 6 50 -2q8 18 2 36q-26 8 -50 2q-8 -18 -2 -36z" fill={P.holz.grund} /><path d="M-22 210q26 6 50 -2l1.500 8q-26 8 -53 2z" fill={P.holz.licht} /><circle cx="4" cy="222" r="3" fill={O.licht} />
      <Hand form="greift" x={-24} y={196} winkel={76} />
      <Arm a={[44, 96]} b={[86, 118]} c={[112, 72]} w={[13, 11, 8]} />
      <Hand form="geld" x={112} y={70} winkel={24} />
      <path d="M40 74q22 2 38 18l-6 30q-16 -6 -30 -4z" fill={R.licht} /><path d="M78 92l-6 30l-5 -1.500l5.500 -31z" fill={O.licht} />
      <Handtuch d="M-40 78l20 -8q8 44 2 78l-20 2q6 -40 -2 -72z" streifen="M-38 138l20 -2M-37 131l20 -2" />
      {/* Kopf */}
      <path d="M-38 -14C-40 -44 -16 -54 8 -52C34 -50 46 -34 44 -6C43 8 42 18 36 30C30 42 20 50 8 50C-10 49 -34 30 -38 -14z" fill={HAUT.grund} />
      <path d="M-38 -14C-39 -34 -30 -44 -18 -49C-22 -10 -20 24 4 50C-12 47 -34 28 -38 -14z" fill={HAUT.schatten} />
      <path d="M42 -20C45 0 42 18 36 30C33 36 29 41 24 44C36 26 38 2 34 -20z" fill={HAUT.licht} />
      <path d="M-40 -2q-12 -4 -11 9q2 14 14 13z" fill={HAUT.schatten} /><path d="M-44 5q-3 6 3 9" stroke={HAUT.tief} strokeWidth="2" fill="none" />
      <circle cx="-42" cy="23" r="3.400" fill={O.licht} />
      <path d="M-40 -26C-46 -10 -42 4 -36 16C-34 2 -30 -8 -24 -22z" fill={HAAR.grund} />
      {/* Kappe */}
      <path d="M-42 -20C-46 -56 -20 -72 8 -70C36 -68 46 -46 44 -24Q4 -36 -42 -20z" fill={R.grund} />
      <path d="M-42 -20C-46 -52 -28 -66 -8 -69C-22 -52 -24 -40 -22 -26z" fill={R.schatten} />
      <path d="M6 -30Q48 -40 78 -14Q80 -8 72 -8Q44 -26 4 -22z" fill={R.licht} /><path d="M4 -22Q44 -26 72 -8Q40 -18 6 -17z" fill={ton(R.schatten, -0.08)} />
      <path d="M18 -56l3 6l6.500 0.800l-4.800 4.400l1.300 6.400l-6 -3.200l-5.800 3.200l1.200 -6.400l-4.700 -4.400l6.400 -0.800z" fill={O.licht} />
      {/* Gesicht */}
      <path d="M-14 -4Q-4 -13 8 -5Q6 6 -3 6Q-11 5 -14 -4z" fill={N.weiss} /><circle cx="0" cy="-1.500" r="5.600" fill="#3a221a" /><circle cx="2" cy="-4" r="1.700" fill="#fff" />
      <path d="M22 -5Q31 -12 39 -4Q37 5 31 5.500Q25 5 22 -5z" fill={N.weiss} /><circle cx="32.500" cy="-1.500" r="5.200" fill="#3a221a" /><circle cx="34.300" cy="-4" r="1.600" fill="#fff" />
      <path d="M-16.500 -3Q-4 -15 9 -5.500M21 -5.500Q31 -14 40.500 -3" stroke={HAAR.tief} strokeWidth="3.200" fill="none" strokeLinecap="round" />
      <path d="M-14 -16Q-3 -22 9 -17l-0.500 4Q-3 -17 -14 -16zM22 -17Q32 -21 40 -14Q31 -17 22 -13z" fill={HAAR.grund} />
      <path d="M17 -2C19 8 24 13 21 16.500Q17 19 13 16.500" stroke={HAUT.schatten} strokeWidth="2.800" fill="none" strokeLinecap="round" />
      <path d="M1 25Q17 28 32 22Q30 40 17 41T1 25z" fill="#6f2b30" /><path d="M3.500 26Q17 28.500 30 24q-0.500 3.500 -2 5Q17 32 5.500 30z" fill="#fff" /><path d="M9 37q8 -5 16 -1q-8 7 -16 1z" fill="#c65f5a" />
    </g>
  )
}

/** C: grafisch. Kurze Haare hinters Ohr, Stirnband, klare Halbschattenkante im Gesicht, lässig, eine Augenbraue hoch. */
export function EntwurfC() {
  return (
    <g>
      <path d="M-44 -20C-56 10 -54 34 -42 48L-6 42L-10 -40z" fill={HAAR.tief} />
      <path d="M-10 34v42l34 2V38z" fill={HAUT.schatten} />
      <Arm a={[-44, 100]} b={[-90, 126]} c={[-104, 66]} w={[14, 11.500, 8.500]} />
      <Hand form="offen" x={-104} y={64} winkel={-14} spiegel />
      <path d="M-54 240L-50 104Q-44 82 -14 72Q8 90 30 72Q56 80 62 102L62 240z" fill={R.grund} />
      <path d="M-54 240L-50 104Q-44 84 -22 75L-20 240z" fill={R.schatten} />
      <path d="M-14 72Q8 90 30 72l6 2Q8 104 -21 74z" fill={O.licht} />
      <path d="M-50 104q8 -20 34 -30l4 166h-42zM62 102Q56 84 36 75l-2 165h28z" fill={T.grund} /><path d="M-50 104q6 -16 22 -24l-4 160h-22z" fill={T.schatten} />
      <path d="M-46 90q-22 0 -40 18l12 26q18 -10 32 -8z" fill={T.schatten} /><path d="M-86 108l12 26l5 -3l-12 -25z" fill={O.licht} />
      <path d="M-54 206h116v12h-116z" fill={HAAR.licht} /><path d="M-6 202h54q4 22 -4 38h-46q-8 -16 -4 -38z" fill={T.licht} /><path d="M-6 202h54l0.500 9h-55z" fill={T.schatten} /><path d="M2 222h38" stroke={T.schatten} strokeWidth="2.500" />
      <Arm a={[52, 102]} b={[90, 158]} c={[50, 196]} w={[14, 11, 8]} />
      <path d="M48 78q20 8 30 36l-22 18q-10 -14 -16 -20z" fill={T.licht} /><path d="M78 114l-22 18l-3.500 -5l22 -18z" fill={O.licht} />
      <Hand form="geld" x={52} y={194} winkel={-58} g={0.95} />
      <Handtuch d="M30 74l22 6q4 34 -2 66l-20 -4q4 -36 0 -68z" streifen="M31 130l20 4M32 123l20 4" />
      <path d="M-36 -10C-38 -42 -14 -54 10 -52C36 -50 48 -30 46 -4L42 20Q38 40 14 50Q-10 46 -26 28Q-36 12 -36 -10z" fill={HAUT.licht} />
      <path d="M-36 -10C-38 -42 -14 -54 10 -52L6 -20L16 6L4 18L10 30L14 50Q-10 46 -26 28Q-36 12 -36 -10z" fill={HAUT.grund} />
      <path d="M-34 0q-12 -4 -12 9q2 12 14 12z" fill={HAUT.schatten} />
      <path d="M-42 -4C-54 -46 -24 -66 12 -64C44 -62 58 -38 48 -8C46 -24 36 -34 24 -38C6 -26 -16 -24 -24 -22C-26 -10 -30 4 -28 14C-24 34 -36 52 -50 44C-58 30 -46 16 -42 -4z" fill={HAAR.grund} />
      <path d="M8 -58Q38 -56 44 -30Q32 -46 8 -46z" fill={HAAR.licht} />
      <path d="M-43 -26C-34 -52 -8 -60 14 -58L44 -44L48 -32C30 -48 -6 -50 -36 -12z" fill={O.grund} /><path d="M14 -58L44 -44L48 -32Q36 -44 12 -47z" fill={O.licht} />
      <path d="M-14 0L6 -4Q6 7 -4 7Q-12 6 -14 0zM22 -4L41 -1Q38 7 31 7Q24 6 22 -4z" fill={N.weiss} /><path d="M-6 -2.500a5 5 0 1 0 10 -1.500zM28 -3.500a5 5 0 1 0 10 2z" fill="#3a221a" />
      <path d="M-17 0L8 -5M20 -5L43 -1" stroke={HAAR.tief} strokeWidth="3.600" strokeLinecap="round" />
      <path d="M-15 -11L7 -15l0.500 4.500L-14 -7zM20 -20Q32 -26 43 -16l-2 3.500Q31 -20 21 -15.500z" fill={HAAR.grund} />
      <path d="M16 6L22 16L12 18z" fill={HAUT.schatten} />
      <path d="M0 28Q16 34 34 22Q34 30 26 34Q12 40 0 28z" fill="#fff" /><path d="M-3 27Q16 34 36 20" stroke="#7a2f33" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  )
}
export const ENTWUERFE = [['A', 'rund und weich', EntwurfA], ['B', 'mit Kappe, natürlicher gebaut', EntwurfB], ['C', 'grafisch, kurze Haare', EntwurfC]] as const
