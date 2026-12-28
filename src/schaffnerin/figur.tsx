// Die Schaffnerin des ISLAND QUEEN, groß gezeichnet. Kopf, Rumpf und Kleidung sind immer dieselben; alles Bewegliche kommt als Zahlen aus puppe.ts.
import { memo } from 'react'
import { N, P, ton } from '../strasse/farben'
import { HAAR, Hand, HAUT, stueck, z, type HandForm, type Punkt } from './glieder'
import { SCHULTER, type Lage, type Stellung } from './puppe'

const [T, R, O, H] = [P.petrol, P.rot, P.ocker, P.holz]
const IRIS = '#3a221a'
// Lippen: oben etwas dunkler als unten, dazwischen eine feine Linie. Natürlich, kein Lippenstift
const LIPPE = { oben: '#a24f45', unten: '#b7655a', linie: '#74332f' }
const RACHEN = '#6f2b30'
const WANGE = '#cf6a52'
const ARM_SCHATTEN = '#a3654a'
const [SCHULTER_W, ELLBOGEN_W, GELENK_W] = [9.400, 8, 6.300]
/** Der Kopf sitzt etwas tiefer auf dem Hals als früher */
const KOPF_Y = 5

const rad = (g: number) => (g * Math.PI) / 180
const weiter = ([x, y]: Punkt, w: number, l: number): Punkt => [x + Math.cos(rad(w)) * l, y + Math.sin(rad(w)) * l]
interface Knochen { s: Punkt; b: Punkt; c: Punkt; hand: number }
function knochen(s: Stellung, links: boolean): Knochen {
  const [o, l, u, v, h] = links ? [s.lo, s.ll, s.lu, s.lv, s.lh] : [s.ro, s.rl, s.ru, s.rv, s.rh]
  // Geht der Arm hoch, hebt sich die Schulter mit
  const hoch = Math.max(0, -Math.sin(rad(o)) + 0.25)
  const a: Punkt = [SCHULTER[links ? 'l' : 'r'][0] + (links ? 3 : -3) * hoch, SCHULTER[links ? 'l' : 'r'][1] - 7 * hoch]
  const b = weiter(a, o, l)
  return { s: a, b, c: weiter(b, u, v), hand: u + 90 + h }
}

/** Der kurze Ärmel: rund über der Schulter, unten offen und etwas weiter als der Arm, mit gelbem Saum und einer Falte an der Achsel */
function Aermel({ k, links }: { k: Knochen; links: boolean }) {
  const [dx, dy] = [k.b[0] - k.s[0], k.b[1] - k.s[1]]
  const l = Math.hypot(dx, dy)
  const [ux, uy] = [dx / l, dy / l]
  const lang = Math.max(28, l * 0.68)
  const p = (t: number, q: number) => `${z(k.s[0] + ux * lang * t - uy * q * 0.720)} ${z(k.s[1] + uy * lang * t + ux * q * 0.720)}`
  const d = uy > 0 ? 1 : -1 // die Seite, die nach links zeigt
  const [hell, dunkel] = links ? [R.grund, R.schatten] : [R.licht, R.grund]
  return (
    <>
      <path d={`M${p(0, -17)}A12.200 12.200 0 0 0 ${p(0, 17)}Q${p(0.5, 20)} ${p(1, 19)}Q${p(1.080, 0)} ${p(1, -19)}Q${p(0.5, -20)} ${p(0, -17)}z`} fill={hell} />
      <path d={`M${p(-0.3, 6 * d)}Q${p(-0.250, 15 * d)} ${p(0, 17 * d)}Q${p(0.5, 20 * d)} ${p(1, 19 * d)}L${p(1.040, 8 * d)}Q${p(0.5, 9 * d)} ${p(-0.3, 6 * d)}z`} fill={dunkel} />
      <path d={`M${p(0.3, -6 * d)}Q${p(0.55, -9 * d)} ${p(0.72, -15 * d)}M${p(0.45, 1 * d)}Q${p(0.62, 0)} ${p(0.76, -4 * d)}`} stroke={dunkel} strokeWidth="1.800" fill="none" strokeLinecap="round" />
      <path d={`M${p(0.84, 19.500)}L${p(1.010, 19.200)}Q${p(1.090, 0)} ${p(1.010, -19.200)}L${p(0.84, -19.500)}Q${p(0.920, 0)} ${p(0.84, 19.500)}z`} fill={O.licht} />
      <path d={`M${p(0.84, 19.500 * d)}L${p(1.010, 19.200 * d)}Q${p(1.045, 14 * d)} ${p(1.050, 8 * d)}L${p(0.88, 8 * d)}Q${p(0.875, 14 * d)} ${p(0.84, 19.500 * d)}z`} fill={O.schatten} />
    </>
  )
}
const Oberarm = ({ k }: { k: Knochen }) => (
  <>
    <path d={stueck(k.s, k.b, SCHULTER_W, ELLBOGEN_W)} fill={HAUT.grund} />
    <path d={stueck(k.s, k.b, SCHULTER_W, ELLBOGEN_W, true)} fill={ARM_SCHATTEN} />
  </>
)
/** Unterarm und Hand liegen vor Ärmel, Handtuch und Gesicht */
function Unterarm({ k, form, alt, neu, faecher, armband }: { k: Knochen; form: HandForm; alt?: HandForm; neu: number; faecher: number; armband?: boolean }) {
  const w = (Math.atan2(k.c[1] - k.b[1], k.c[0] - k.b[0]) * 180) / Math.PI
  const l = Math.hypot(k.c[0] - k.b[0], k.c[1] - k.b[1])
  return (
    <g>
      <path d={stueck(k.b, k.c, ELLBOGEN_W, GELENK_W)} fill={HAUT.grund} /><path d={stueck(k.b, k.c, ELLBOGEN_W, GELENK_W, true)} fill={ARM_SCHATTEN} />
      <g transform={`translate(${z(k.c[0])} ${z(k.c[1])}) rotate(${z(k.hand)}) scale(0.920)`}>
        {alt && <g opacity={z(Math.min(1, 2 - 2 * neu))}><Hand form={alt} faecher={faecher} /></g>}
        <g opacity={alt ? z(Math.min(1, neu * 2)) : undefined}><Hand form={form} faecher={faecher} /></g>
      </g>
      {armband && (
        <g transform={`translate(${z(k.b[0])} ${z(k.b[1])}) rotate(${z(w)})`}>
          <path d={`M${z(l - 5)} -9.200Q${z(l - 2.5)} 0 ${z(l - 5)} 9.200`} stroke={T.schatten} strokeWidth="4.200" fill="none" />
          {[-6.6, -2.2, 2.2, 6.6].map((y, i) => <circle key={y} cx={z(l - 3.9 + (Math.abs(y) > 5 ? -0.8 : 0))} cy={y} r="1.900" fill={i % 2 ? N.weiss : O.licht} />)}
        </g>
      )}
    </g>
  )
}

/** Ein Auge aus zwei Bögen: oberes und unteres Lid. Lacht sie, hebt sich das untere, bis nur ein Bogen bleibt; beim Blinzeln sinkt das obere */
function Auge({ x, y, b, s, zu, id }: { x: number; y: number; b: number; s: Stellung; zu: number; id: string }) {
  const o = s.lid * (1 - zu) + -s.unter * 0.72 * zu
  const u = s.unter
  const oben = `Q${z(x - b * 0.3)} ${z(y - o * 1.350)} ${z(x + b * 0.55)} ${z(y - o * 0.65)}Q${z(x + b * 0.95)} ${z(y - o * 0.2)} ${z(x + b)} ${z(y + 0.8)}`
  const offen = o * 0.9 + u * 0.75 > 1.6
  return (
    <g>
      {offen && (
        <>
          <clipPath id={id}><path d={`M${x - b} ${y + 0.500}${oben}Q${z(x + b * 0.2)} ${z(y + u * 1.500)} ${x - b} ${y + 0.500}z`} /></clipPath>
          <g clipPath={`url(#${id})`}>
            <path d={`M${x - b - 1} ${y - 18}h${b * 2 + 2}v36h${-b * 2 - 2}z`} fill="#fbf7ee" />
            <circle cx={z(x + 0.5 + s.bx)} cy={z(y - 0.8 + s.by)} r="6.200" fill={IRIS} /><circle cx={z(x + 0.5 + s.bx)} cy={z(y - 0.8 + s.by)} r="2.900" fill={HAAR.tief} />
            <circle cx={z(x + 2.700 + s.bx)} cy={z(y - Math.min(3, Math.max(0, o) * 0.4) + Math.max(s.by, -1.500))} r="1.700" fill="#fff" />
            <path d={`M${x - b - 1} ${z(y - o * 1.350 - 2)}h${b * 2 + 2}v${z(Math.max(0, o) * 0.8 + 2)}q${-b} -3.500 ${-b * 2 - 2} 0z`} fill="#8d6f62" opacity="0.420" />
          </g>
        </>
      )}
      {s.lid > 3 && <path d={`M${z(x - b * 0.8)} ${z(y - s.lid * 0.55 - 3.4)}Q${z(x - b * 0.1)} ${z(y - s.lid * 1.050 - 4)} ${z(x + b * 0.8)} ${z(y - s.lid * 0.35 - 3.2)}`} stroke={HAUT.schatten} strokeWidth="1.300" fill="none" strokeLinecap="round" opacity="0.800" />}
      <path d={`M${z(x - b - (x < 10 ? 2.4 : 0.6))} ${z(y + (x < 10 ? 0.4 : 1))}L${x - b} ${y + 0.500}${oben}${x > 10 ? 'l2 -1.200' : ''}`} stroke={HAAR.tief} strokeWidth="2.700" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}

/** Zwei Lippen, die in den Winkeln spitz zusammenlaufen; dazwischen geht der Mund auf. Nichts an den Winkeln, das sähe wie Schmutz aus */
function Mund({ s, id }: { s: Stellung; id: string }) {
  const { mxl: l, myl: ly, mxr: r, myr: ry, mk: k, mo, mu, ml } = s
  const mitte = (l + r) / 2 + 1
  const ym = (ly + ry) / 8 + mo * 0.75 // Mitte der Oberlippe, untere Kante
  const oben = `M${z(l)} ${z(ly)}C${z(l + k)} ${z(mo)} ${z(r - k)} ${z(mo)} ${z(r)} ${z(ry)}`
  const zurueck = `C${z(r - k)} ${z(mu)} ${z(l + k)} ${z(mu)} ${z(l)} ${z(ly)}`
  const auf = mu - mo
  return (
    <g>
      <path d={`M${z(l)} ${z(ly)}C${z(l + k)} ${z(mu)} ${z(r - k)} ${z(mu)} ${z(r)} ${z(ry)}C${z(r - k * 0.9)} ${z(mu + ml * 2.4)} ${z(l + k * 0.9)} ${z(mu + ml * 2.4)} ${z(l)} ${z(ly)}z`} fill={LIPPE.unten} />
      {auf > 0.8 && (
        <>
          <clipPath id={id}><path d={`${oben}${zurueck}z`} /></clipPath>
          <g clipPath={`url(#${id})`}>
            <path d={`M${z(l - 2)} ${z(Math.min(mo, ry) - 6)}H${z(r + 2)}V${z(mu + 4)}H${z(l - 2)}z`} fill={RACHEN} />
            <ellipse cx={z(mitte)} cy={z((ly + ry) / 8 + mu * 0.75 + 1)} rx={z((r - l) * 0.28)} ry={z(Math.min(5, auf * 0.24))} fill="#c65f5a" />
            <path d={oben} stroke="#fffaf2" strokeWidth={z(Math.min(s.mz, auf * 0.36) * 2)} fill="none" />
          </g>
        </>
      )}
      {/* Runder Mund („oh“): ein gleichmäßiger Lippenring statt der geschwungenen Oberlippe */}
      {(ly + ry) / 2 - mo > 4
        ? <path d={`${oben}${zurueck}z`} fill="none" stroke={LIPPE.oben} strokeWidth={z(ml * 1.3)} strokeLinejoin="round" />
        : <path d={`M${z(l)} ${z(ly)}Q${z(l + (mitte - l) * 0.45)} ${z((ly + ym) / 2 - ml * 0.3)} ${z(mitte - 2.6)} ${z(ym - ml)}Q${z(mitte)} ${z(ym - ml * 0.5)} ${z(mitte + 2.6)} ${z(ym - ml)}Q${z(r - (r - mitte) * 0.45)} ${z((ry + ym) / 2 - ml * 0.3)} ${z(r)} ${z(ry)}C${z(r - k)} ${z(mo)} ${z(l + k)} ${z(mo)} ${z(l)} ${z(ly)}z`} fill={LIPPE.oben} stroke={LIPPE.oben} strokeWidth="0.700" strokeLinejoin="round" />}
      {(ly + ry) / 2 - mo <= 4 && <path d={oben} stroke={LIPPE.linie} strokeWidth={auf > 1.5 ? 0.9 : 1.7} fill="none" strokeLinecap="round" />}
    </g>
  )
}

const Schaedel = memo(() => (
  <g>
    <path d="M-38 -14C-40 -44 -16 -54 8 -52C34 -50 46 -34 44 -6C43 8 43 18 37 30C30 43 20 50 9 50C-10 49 -34 32 -38 -14z" fill={HAUT.grund} />
    <path d="M-38 -14C-39 -34 -30 -44 -18 -49C-25 -16 -25 20 0 49C-15 44 -34 26 -38 -14z" fill={HAUT.schatten} />
    <path d="M42 -22C45 0 43 18 37 30C33 37 28 43 22 46C36 28 38 2 33 -22z" fill={HAUT.licht} />
    {/* Schatten der Kappe auf Stirn und Schläfe */}
    <path d="M-38 -26Q4 -42 45 -28L43 -10Q20 -21 0 -17Q-20 -14 -36 -2z" fill={HAUT.tief} opacity="0.260" />
    {/* Ohr, Ohrring */}
    <path d="M-39 -4q-12 -5 -12 9q1.500 14 15 13z" fill={HAUT.grund} /><path d="M-45 3q-3 7 4 10" stroke={HAUT.tief} strokeWidth="2" fill="none" strokeLinecap="round" />
    <circle cx="-42" cy="22" r="3.600" fill={O.licht} /><path d="M-44.500 20.500a3.600 3.600 0 0 0 1.500 4.800" stroke={O.schatten} strokeWidth="1.400" fill="none" />
  </g>
))
/** Haar an Schläfe und Stirn, unter der Kappe; einzelne Strähnen lösen sich */
const Haar = memo(() => (
  <g>
    <path d="M-43 -26C-47 -12 -43 0 -38 9C-37 19 -35 24 -31 29C-33 16 -32 2 -21 -21z" fill={HAAR.grund} />
    <path d="M-33 8Q-33 22 -26 31Q-29 18 -28.500 3z" fill={HAAR.grund} />
    <path d="M-36 -16Q-39 -4 -35.500 6M-29 -18Q-34 -6 -32 8" stroke={HAAR.licht} strokeWidth="1.700" fill="none" strokeLinecap="round" />
    <path d="M-23 -24Q-6 -16 8 -22T44 -24L42 -31L-24 -34z" fill={HAAR.grund} />
    <path d="M41 -26Q46 -14 43.500 -2Q41 -12 37 -23z" fill={HAAR.grund} />
    <path d="M-20 -22Q-17 -12 -22 -5" stroke={HAAR.grund} strokeWidth="2" fill="none" strokeLinecap="round" />
  </g>
))
const Kappe = memo(({ dx, dy }: { dx: number; dy: number }) => (
  <g>
    <path d="M-44 -21C-50 -58 -22 -74 6 -72C36 -70 48 -48 45 -25Q4 -38 -44 -21z" fill={R.grund} />
    <path d="M-44 -21C-50 -54 -30 -69 -8 -71.500C-24 -55 -27 -42 -25 -27z" fill={R.schatten} />
    <path d="M22 -69C40 -62 47 -44 45 -25Q38 -28 30 -29.500C36 -44 34 -58 22 -69z" fill={R.licht} />
    <path d="M4 -71.500C-6 -60 -9 -46 -8 -33" stroke={R.schatten} strokeWidth="1.500" fill="none" />
    <path d="M-44.500 -26Q4 -43 45.500 -30l-0.500 5Q4 -38 -44 -21z" fill={ton(R.schatten, -0.05)} />
    <circle cx="6" cy="-72" r="3.200" fill={R.schatten} />
    {/* Kugelschreiber, unter den Rand gesteckt */}
    <path d="M-37 -56L-31.500 -15" stroke={N.weiss} strokeWidth="4" strokeLinecap="round" /><path d="M-37 -56L-35 -41" stroke={P.blau.grund} strokeWidth="4" strokeLinecap="round" /><path d="M-34.500 -53.500l2 13" stroke={O.licht} strokeWidth="1.500" strokeLinecap="round" />
    <g transform={`translate(${z(dx)} ${z(dy)})`}>
      <path d="M2 -34Q48 -44 77 -19Q80 -12 72 -12Q46 -28 0 -25z" fill={R.licht} /><path d="M0 -25Q46 -28 72 -12Q42 -21 4 -20.500z" fill={ton(R.schatten, -0.08)} />
      <path d="M8 -29.500Q46 -36.500 71 -17" stroke={R.grund} strokeWidth="1.300" fill="none" strokeDasharray="3 2.400" />
    </g>
    <path transform={`translate(${z(dx * 0.7)} ${z(dy * 0.5)})`} d="M20 -61l3 6l6.500 0.800l-4.800 4.400l1.300 6.400l-6 -3.200l-5.800 3.200l1.200 -6.400l-4.700 -4.400l6.400 -0.800z" fill={O.licht} />
  </g>
))

function Kopf({ s, zu, id }: { s: Stellung; zu: number; id: string }) {
  const [lh, rh, ln, rn] = [s.bl, s.br, s.bli, s.bri]
  return (
    <g>
      <Schaedel />
      {/* Das Gesicht wandert ein Stück mit, wenn sie sich dreht, hoch- oder herunterschaut */}
      <g transform={`translate(${z(s.dreh)} ${z(s.nick * 0.9)})`}>
        <ellipse cx="-13" cy="17.500" rx="8.600" ry="5.200" fill={WANGE} opacity="0.400" /><ellipse cx={z(34.5 - s.dreh)} cy="14.500" rx="5.400" ry="4.700" fill={WANGE} opacity="0.400" />
        <Auge x={-3} y={0} b={12.500} s={s} zu={zu} id={`${id}l`} /><Auge x={30} y={-1} b={9.800} s={s} zu={zu} id={`${id}r`} />
        <path d={`M-18 ${z(-13 + lh + ln * 0.3)}Q-5 ${z(-22 + lh)} 9 ${z(-14.500 + lh + ln)}Q9.500 ${z(-12.300 + lh + ln)} 8 ${z(-11.500 + lh + ln)}Q-5 ${z(-17.300 + lh)} -18 ${z(-13 + lh + ln * 0.3)}z`} fill={HAAR.grund} />
        <path d={`M20.500 ${z(-14.500 + rh + rn)}Q32 ${z(-22 + rh)} 41.500 ${z(-12.500 + rh)}Q31 ${z(-17.300 + rh)} 21 ${z(-11.500 + rh + rn)}Q19.500 ${z(-12.500 + rh + rn)} 20.500 ${z(-14.500 + rh + rn)}z`} fill={HAAR.grund} />
        <path d="M18.500 2.500C20 7.500 23.400 11 21.600 13.600Q18.500 15.800 14.600 14" stroke={HAUT.schatten} strokeWidth="2.100" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M19.800 9.500q1.600 1.600 1.500 3" stroke={HAUT.kante} strokeWidth="1.300" fill="none" strokeLinecap="round" opacity="0.700" />
        <Mund s={s} id={`${id}m`} />
      </g>
      <Haar />
      <g transform={`rotate(${z(s.kappe)} 4 -30)`}><Kappe dx={z(s.dreh * 0.7)} dy={z(s.nick * 0.5)} /></g>
    </g>
  )
}

const UMRISS_L = 'C-48 212 -37 194 -37 178C-37 166 -40 158 -43 146C-46 136 -47 126 -46 118'
/** Zierlich: Der ganze Oberkörper ist schmaler als der Kopf mit Kappe */
const ZIERLICH = { x: 0.88, b: 0.780 }
const Rumpf = memo(() => (
  <g transform={`translate(${ZIERLICH.x} 0) scale(${ZIERLICH.b} 1)`}>
    {/* Hals: schmal, läuft weich in die Schultern aus, oben der Schatten vom Kinn */}
    <path d="M-8 38C-8 56 -12 65 -25 72L4 92L24 69.500C18 64 14 56 14 38z" fill={HAUT.grund} />
    <path d="M-8 38C-8 56 -12 65 -25 72L-6 85C-3 72 1 62 14 57V38z" fill={HAUT.schatten} />
    <path d="M-6 78Q0 82 4 81" stroke={HAUT.schatten} strokeWidth="1.800" fill="none" strokeLinecap="round" />
    {/* Rumpf: schmale Schultern, sanfte Rundung, Taille, Hüfte. Alles unter lockerem Stoff, nichts betont */}
    <path d={`M-52 250${UMRISS_L}C-50 100 -45 84 -34 79Q-28 76 -21 71Q3 89 26 69Q33 74 40 77.500C52 83 56 100 52 116C53 126 52 136 50 146C46 158 44 166 44 178C44 194 56 212 60 250z`} fill={T.grund} />
    <path d={`M-52 250${UMRISS_L}L-31 114C-32 134 -25 158 -22 178Q-24 212 -29 250z`} fill={T.schatten} />
    <path d="M52 116C53 126 52 136 50 146C46 158 44 166 44 178C43 194 56 212 60 250H45C42 214 32 194 32 176Q42 146 39 112z" fill={T.licht} />
    <path d="M-28 154Q-10 165 6 161Q26 163 43 150Q34 170 14 169Q-12 172 -28 154z" fill={T.schatten} opacity="0.220" />
    {/* Raglanärmel: Das Weinrot beginnt schon am Kragen, darum wächst der Ärmel aus der Schulter */}
    <path d="M-21 71Q-28 76 -34 79C-45 84 -50 100 -47 120Q-37 116 -32 105Q-27 91 -15 79z" fill={R.schatten} />
    <path d="M26 69Q33 74 40 77.500C52 83 57 100 53 120Q44 116 38 105Q32 89 20 77z" fill={R.licht} />
    <path d="M-15 79Q-27 91 -32 105Q-35 113 -42 118M20 77Q32 89 38 105Q42 113 49 118" stroke={ton(R.schatten, -0.04)} strokeWidth="1.400" fill="none" strokeLinecap="round" />
    <path d="M-21 71Q3 90 26 69l5 3.500Q4 101 -26.500 74.500z" fill={O.licht} /><path d="M-21 71l-5.500 3.500Q-12 87 2 89.500l0.500 -8Q-11 80 -21 71z" fill={O.schatten} />
    {/* Die Streifen folgen der Rundung */}
    <path d="M-46.100 128Q4 148 52.300 126Q52.300 133 51.200 139.500Q4 162 -44.700 140.500Q-45.900 134 -46.100 128z" fill={R.grund} /><path d="M-43.700 144Q4 165.500 50.500 143.500L49.300 148.300Q4 170.500 -42.300 149z" fill={O.licht} />
    <path d="M-46.100 128Q-39 131 -31 133L-29.500 145.800Q-37 143.600 -44.700 140.500Q-45.900 134 -46.100 128z" fill={R.schatten} /><path d="M-43.700 144Q-36 147.300 -28.500 149.300L-27 154Q-35 152 -42.300 149z" fill={O.schatten} />
    {/* Falten: zur Taille hin und an der Achsel */}
    <path d="M42 171Q32 181 18 183M43 182Q36 187 29 189M-35 172Q-27 182 -15 185" stroke={T.schatten} strokeWidth="1.700" fill="none" strokeLinecap="round" opacity="0.500" />
    <path d="M48 121Q41 123 36 129" stroke={T.schatten} strokeWidth="1.700" fill="none" strokeLinecap="round" opacity="0.500" />
    {/* Namensschild: zwei Striche statt Schrift */}
    <g transform="translate(-3 -4) rotate(-5 20 116)"><path d="M9 109h23q2 0 2 2v9q0 2 -2 2h-23q-2 0 -2 -2v-9q0 -2 2 -2z" fill={N.weiss} /><path d="M7 111q0 -2 2 -2h23q2 0 2 2v1.500H7z" fill={R.grund} /><path d="M11 116h15M11 119h9" stroke={T.grund} strokeWidth="1.600" strokeLinecap="round" /></g>
  </g>
))

/** Eine Münze, die aus der Tasche schaut: Rand, Fläche, innerer Ring, Glanz */
const Muenze = ({ x, y, r, w, gold }: { x: number; y: number; r: number; w: number; gold?: boolean }) => {
  const [hell, grund, dunkel] = gold ? ['#f6dc92', '#dba83c', '#9a6a22'] : ['#eef1ec', '#aebab9', '#66757a']
  return (
    <g transform={`translate(${x} ${y}) rotate(${w})`}>
      <circle cx="-0.900" cy="0.500" r={r} fill={dunkel} /><circle r={r} fill={hell} /><circle r={z(r - 1.5)} fill={grund} />
      <circle r={z(r - 3.4)} fill={gold ? '#b9c3c1' : grund} stroke={hell} strokeWidth="0.900" />
      <path d={`M${z(-r * 0.62)} ${z(-r * 0.5)}A${z(r * 0.8)} ${z(r * 0.8)} 0 0 1 ${z(r * 0.2)} ${z(-r * 0.780)}`} stroke="#fffdf4" strokeWidth="1.400" fill="none" strokeLinecap="round" />
    </g>
  )
}
/** Gürtel mit Bauchtasche: Das Kleingeldfach steht offen, drei Münzen schauen heraus */
const Tasche = memo(() => (
  <g transform={`translate(${ZIERLICH.x} 0) scale(${ZIERLICH.b} 1)`}>
    <path d="M-37.300 188Q4 205 44.600 186.500Q45.500 193 48.300 200Q4 221 -41 202Q-38.500 195 -37.300 188z" fill={H.schatten} /><path d="M20 197Q35 193 44.600 186.500Q45.500 193 48.300 200Q38 206 22 209z" fill={H.grund} />
    <g transform="translate(-0.200 34) scale(1.030 0.840)">
    <path d="M-31 197Q4 208 39 195Q47 218 38 237Q4 247 -30 238Q-39 218 -31 197z" fill={O.grund} />
    <path d="M-31 197Q-24 199.500 -16 201Q-22 220 -16 241Q-24 240 -30 238Q-39 218 -31 197z" fill={O.schatten} />
    <path d="M-28 200Q4 210 36 198.500Q38 203 38.500 207Q4 219 -31 208.500Q-30 204 -28 200z" fill={ton(H.schatten, -0.1)} />
    <Muenze x={-11} y={205} r={8.400} w={-14} /><Muenze x={20} y={204} r={8} w={18} /><Muenze x={5} y={206} r={9} w={4} gold />
    <path d="M-32 207Q4 221 39.500 206Q44 222 38 237Q4 247 -30 238Q-37 222 -32 207z" fill={O.grund} />
    <path d="M-32 207Q-24 210.500 -15 212Q-21 226 -16 241Q-24 240 -30 238Q-37 222 -32 207z" fill={O.schatten} />
    <path d="M-32 207Q4 221 39.500 206l0.900 3.800Q4 225 -33 211z" fill={O.licht} /><path d="M-28 214Q4 226.500 37 212.500" stroke={H.schatten} strokeWidth="1.600" fill="none" strokeDasharray="3 2.200" />
    <path d="M37 206.500l5 7l-3.400 2.600l-3.800 -8z" fill={R.licht} />
    </g>
  </g>
))

/** Kleines Handtuch, weich über die Schulter gelegt: oben schmiegt es sich an, unten fällt es schräg auseinander */
const Handtuch = memo(() => (
  <g transform="translate(2 12) scale(0.780 0.860)">
    <path d="M-47 86C-44 77 -34 73 -23 72C-16 75 -14 85 -13 96C-12 112 -10 124 -14 139C-21 144 -28 140 -33 142C-38 143 -42 139 -44 136C-39 118 -43 104 -47 86z" fill={N.weiss} />
    <path d="M-47 86C-44 77 -37 74 -31 73C-35 84 -31 96 -30 108C-29 122 -32 132 -33 142C-38 143 -42 139 -44 136C-39 118 -43 104 -47 86z" fill="#d3dcd8" />
    <path d="M-21 77C-24 90 -20 104 -21 118" stroke="#d3dcd8" strokeWidth="2.400" fill="none" strokeLinecap="round" />
    <path d="M-41 124C-34 129 -27 125 -12.500 126M-42 130.500C-35 135 -27 131 -13 132" stroke={P.blau.licht} strokeWidth="2.400" fill="none" />
  </g>
))

const Zopf = memo(({ w }: { w: number }) => (
  <g transform={`rotate(${w} -40 -30)`}>
    <path d="M-34 -44C-62 -50 -86 -24 -84 10C-83 38 -98 52 -112 58C-88 70 -58 50 -53 18C-51 0 -44 -8 -32 -14z" fill={HAAR.grund} />
    <path d="M-46 -38C-66 -36 -77 -14 -75 14C-74 36 -84 50 -95 56C-76 54 -65 34 -65 14C-65 -4 -58 -18 -44 -26z" fill={HAAR.licht} />
    <path d="M-60 -30C-69 -20 -71 -4 -70 12M-48 -24C-56 -14 -59 -2 -60 14C-61 28 -66 40 -76 48" stroke={HAAR.glanz} strokeWidth="1.900" fill="none" strokeLinecap="round" />
    <path d="M-80 -8C-82 10 -80 30 -92 46M-84 57C-92 63 -102 63 -110 61" stroke={HAAR.grund} strokeWidth="2.200" fill="none" strokeLinecap="round" />
    <path d="M-47 -42q-7 10 -3 24l8 -3q-3 -10 2 -20z" fill={O.grund} /><path d="M-47 -42q-7 10 -3 24l3 -1.200q-3.500 -11 2.500 -21.500z" fill={O.schatten} />
  </g>
))

/** viewBox der ganzen Figur; unten endet sie an der Brüstung, die Tasche ist gerade noch zu sehen */
export const RAHMEN = '-128 -84 262 326'
export const SEITEN = 326 / 262

export function Schaffnerin({ lage, id = 'sch' }: { lage: Lage; id?: string }) {
  const s = lage.s
  const [l, r] = [knochen(s, true), knochen(s, false)]
  const kopf = `rotate(${z(s.kopf)} 4 ${44 + KOPF_Y}) translate(0 ${KOPF_Y})`
  return (
    <g transform={`rotate(${z(s.neig)} 0 246)`}>
      <g className="sch-atmet">
        <g transform={kopf}><Zopf w={z(lage.zopf)} /></g>
        <Oberarm k={l} /><Oberarm k={r} />
        <Rumpf />
        <Tasche />
        <Aermel k={r} links={false} />
        <Aermel k={l} links />
        <Handtuch />
        <g transform={kopf}><Kopf s={s} zu={lage.zu} id={id} /></g>
        <Unterarm k={r} form={lage.handR} alt={lage.altR} neu={lage.neuR} faecher={s.faecher} />
        <Unterarm k={l} form={lage.handL} alt={lage.altL} neu={lage.neuL} faecher={1} armband />
      </g>
    </g>
  )
}

/** Das Seitenfenster des Island Queen, aus dem sie sich bei kurzen Sprüchen lehnt: dahinter der dunkle Innenraum mit Haltestange, oben die aufgerollte Regenplane */
export const Fenster = memo(() => (
  <g>
    <path d="M-106 -50H112Q128 -50 128 -34V242H-122V-34Q-122 -50 -106 -50z" fill={T.grund} />
    <path d="M112 -50Q128 -50 128 -34V242H121V-34Q121 -43 112 -43H-106Q-113 -43 -115 -38Q-114 -50 -106 -50z" fill={T.licht} />
    <path d="M-106 -50Q-122 -50 -122 -34V242H-113V-34Q-113 -43 -106 -43z" fill={T.schatten} />
    <path d="M-98 -34H104Q112 -34 112 -26V242H-106V-26Q-106 -34 -98 -34z" fill="#163d42" />
    <path d="M-106 60L112 -20V-26Q112 -34 104 -34H-98Q-106 -34 -106 -26z" fill="#1d4b50" />
    <path d="M-106 -2H112" stroke="#8fa9a6" strokeWidth="4.500" /><path d="M-106 -3.200H112" stroke="#d5e2dd" strokeWidth="1.400" />
    <path d="M-106 168Q4 158 112 168V242H-106z" fill={R.schatten} /><path d="M-106 168Q4 158 112 168v5Q4 163 -106 173z" fill={R.grund} />
    <path d="M-104 -46H110Q117 -46 117 -37.500T110 -29H-104Q-111 -29 -111 -37.500T-104 -46z" fill={O.grund} /><path d="M-104 -46H110Q115 -46 116.500 -41H-110.500Q-109 -46 -104 -46z" fill={O.licht} /><path d="M-104 -29q-6 0 -7 -6H117q-1 6 -7 6z" fill={O.schatten} />
    <path d="M-74 -47V-28M82 -47V-28" stroke={R.grund} strokeWidth="6" />
  </g>
))
/** Unterkante des Fensters: Chromleiste, darunter das Blech mit den gelb-weinroten Streifen des Jeepneys */
export const Sims = memo(() => (
  <g>
    <path d="M-122 5H128V27Q128 36 119 36H-113Q-122 36 -122 27z" fill={T.grund} />
    <path d="M-122 5h24V36H-113Q-122 36 -122 27z" fill={T.schatten} />
    <path d="M-122 14H128v6.500H-122z" fill={O.licht} /><path d="M-122 20.500H128v6H-122z" fill={R.grund} />
    <path d="M-124 0H130q3 0 3 4t-3 4H-124q-3 0 -3 -4t3 -4z" fill="#b9c9c5" /><path d="M-124 0H130q2.600 0 3 3H-127q0.400 -3 3 -3z" fill="#eef4ef" /><path d="M-126.500 6H132.500q-0.700 2 -2.500 2H-124q-1.800 0 -2.500 -2z" fill="#7f9694" />
    {[-108, -36, 42, 114].map((x) => <circle key={x} cx={x} cy="31" r="1.900" fill={T.licht} />)}
  </g>
))
