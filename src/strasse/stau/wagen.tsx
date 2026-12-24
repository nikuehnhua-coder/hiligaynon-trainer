// Fahrzeuge für beide Spuren. Gezeichnet mit Fahrtrichtung rechts, Rollfläche y = 0, Licht von oben rechts, Tonstufen wie bei den Tricycles.
// Alle Maße sind Szenen-Einheiten (Mensch = 23). `links` spiegelt den Wagen, Schrift bleibt dabei lesbar.
import { createContext, useContext, type ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { BAMBUS, BLECH, EISEN, Fl, HOLZ, INNEN, LAMPE, Li, re, reihe, stufen, Text, z, zufall, type Stufen } from '../bauten/teile'
import { ROHR } from '../neu/rohr'
import { Rad } from '../neu/tricycle'
import { HAUT, hemd, Kopf, type Haar } from './figur'

const GLAS = mische(N.glas, P.petrol.licht, 0.25)
const CHROM = stufen(mische(BLECH.licht, N.glas, 0.25))
const DUNKEL = '#22302f'
export const Gespiegelt = createContext(false)
const Schrift = ({ x, y, g = 6, f, t }: { x: number; y: number; g?: number; f: string; t: string }) => {
  const links = useContext(Gespiegelt)
  return <g transform={`translate(${x} ${y})${links ? ' scale(-1 1)' : ''}`}><Text x={0} y={0} g={g} f={f} t={t} /></g>
}
const Boden = ({ l, r }: { l: number; r: number }) => <path d={`M${l - 3} 0.900q${(r - l) / 2} -3.200 ${r - l + 6} -0.400l-8 3.200h${-(r - l) + 10}z`} fill="#26323a" opacity="0.32" />

/** Kopf und Schultern hinter einer Scheibe; y = Unterkante des Fensters. `raus` lehnt sich heraus */
export function Insasse({ x, y, saat, haar = saat % 3 === 0 ? 'lang' : saat % 3 === 1 ? 'kurz' : 'kappe', schlaeft, raus, arm, g = 1.12, hemdfarbe }: { x: number; y: number; saat: number; haar?: Haar; schlaeft?: boolean; raus?: boolean; arm?: 'faust' | 'ab' | 'winkt'; g?: number; hemdfarbe?: string }) {
  const h = stufen(hemdfarbe ?? hemd(saat))
  const haut = HAUT[saat % 3]
  return (
    <g transform={`translate(${z(x)} ${z(y)}) scale(${g})${raus ? ' rotate(14)' : ''}`}>
      <Fl d="M-4 0q-0.200 -4.600 2 -5.600h4q2.200 1 2 5.600z" f={h.grund} /><Fl d="M-4 0q-0.200 -4.600 2 -5.600h1q-1.300 2.500 -1.200 5.600z" f={h.schatten} />
      <g transform={`translate(0 12.600)${schlaeft ? ' rotate(24 0 -19)' : ''}`}><Fl d="M-0.800 -19.600h1.800v1.800h-1.800z" f={ton(haut, -0.09)} /><Kopf haut={haut} haar={haar} saat={saat} schlaeft={schlaeft} mund={raus && arm === 'faust'} /></g>
      {arm === 'faust' && <><Li d="M2.400 -3.600L6.200 -6.500L6.600 -11" f={haut} b={1.700} rund /><Li d="M2.400 -3.600l2.400 -1.900" f={h.licht} b={2.500} rund /></>}
      {arm === 'winkt' && <><Li d="M2.400 -3.600L5.600 -7.500L4 -11.500" f={haut} b={1.700} rund /><Li d="M2.400 -3.600l2 -2.400" f={h.licht} b={2.500} rund /></>}
      {arm === 'ab' && <Li d="M2 -2.500L5 0.600L4.600 5" f={haut} b={1.700} rund />}
    </g>
  )
}

export interface WagenProps {
  saat: number
  /** Leute hinter den Scheiben */
  leute?: boolean
  schlafen?: boolean
  /** wer sich hinauslehnt */
  raus?: 'faust' | 'ab' | 'winkt'
  leer?: boolean
  /** Ladung 0–1 */
  ladung?: number
  children?: ReactNode
}
const LACK = [P.rot.grund, P.blau.grund, P.petrol.licht, P.creme.licht, P.gruen.schatten, P.terra.licht, P.ocker.grund]
export const lack = (saat: number) => LACK[((saat % 7) + 7) % 7]
const Licht = ({ x, y, h = 3.4 }: { x: number; y: number; h?: number }) => <><Fl d={re(x - 2.6, y, 2.9, h)} f={LAMPE} /><Fl d={re(x - 0.8, y, 1.1, h)} f={N.weiss} /></>
const Rueck = ({ x, y, h = 4 }: { x: number; y: number; h?: number }) => <><Fl d={re(x, y, 1.900, h)} f={P.rot.licht} /><Fl d={re(x, y + h * 0.6, 1.900, h * 0.4)} f={P.ocker.licht} /></>
const Kasten = ({ x, r = 8.4 }: { x: number; r?: number }) => <path d={`M${z(x - r)} -5.500a${r} ${r} 0 0 1 ${2 * r} 0z`} fill={DUNKEL} />

/** Limousine oder Kombi, 78 lang, 33 hoch */
export function Auto({ saat, leute = true, schlafen, raus, leer, farbe, kombi }: WagenProps & { farbe?: string; kombi?: boolean }) {
  const s = stufen(farbe ?? lack(saat))
  const dach = kombi ? 'M-39 -8Q-40 -21 -36.500 -23L-31 -32Q-30 -33.800 -27 -33.800H7Q10 -33.800 12 -31.800L21 -22.500L34 -20Q39.500 -18.500 39.800 -13V-6.500H-39z' : 'M-39 -8Q-40.500 -19 -37 -20.500L-26 -22L-17 -32Q-15.500 -33.800 -13 -33.800H7Q10 -33.800 12 -31.800L21 -22.500L34 -20Q39.500 -18.500 39.800 -13V-6.500H-39z'
  return (
    <g>
      <Boden l={-39} r={39} />
      <Fl d={dach} f={s.grund} />
      <Fl d="M-39 -8Q-40.500 -19 -37 -20.500l3 -0.400Q-36 -16 -35 -6.500h-4zM-39 -11.500H39.700V-6.500H-39z" f={s.schatten} />
      <Fl d={kombi ? 'M-31 -32Q-30 -33.800 -27 -33.800H7Q10 -33.800 12 -31.800l0.800 0.900Q10 -32.400 7 -32.400H-27.500q-2 0 -3 1.400z' : 'M-17 -32Q-15.500 -33.800 -13 -33.800H7Q10 -33.800 12 -31.800l0.800 0.900Q10 -32.400 7 -32.400H-13.500q-2 0 -3.700 1.200z'} f={s.kante} />
      <Fl d="M21 -22.500L34 -20Q37.500 -19 39 -16.500Q30 -19.800 19 -20.600z" f={s.kante} /><Fl d="M-36 -19.500H19v1.100H-36.800z" f={s.licht} />
      {/* Scheiben */}
      <Fl d={kombi ? 'M-33 -22.300L-28.500 -30.800H-16V-22.300zM-14 -30.800H-3V-22.300H-14z' : 'M-22 -22.300L-14.800 -30.800H-3V-22.300z'} f={INNEN} /><Fl d="M-0.800 -30.800H7.500Q9 -30.800 10 -29.800L17 -22.300H-0.800z" f={INNEN} />
      {leute && !leer && <>{!raus && <Insasse x={5} y={-22.300} saat={saat} schlaeft={schlafen} />}<Insasse x={-9} y={-22.300} saat={saat + 1} schlaeft={schlafen} />{kombi && <Insasse x={-23} y={-22.300} saat={saat + 5} schlaeft={schlafen} />}</>}
      <Fl d="M-0.800 -30.800H7.500Q9 -30.800 10 -29.800l1.500 1.600H-0.800z" f={INNEN} o={0.5} /><Fl d="M9 -30.300L10 -29.800L17 -22.300H14.500z" f={GLAS} o={0.8} /><Fl d={kombi ? 'M-33 -22.300L-28.500 -30.800h2l-4.500 8.500z' : 'M-22 -22.300L-14.800 -30.800h2.500l-6.500 8.500z'} f={GLAS} o={0.7} />
      {/* Türen, Griffe, Spiegel */}
      <Li d="M-1.900 -21.800V-9M-22 -21.500q-1 6 2 12.500M17.500 -21.500V-9" f={s.tief} b={0.6} /><Fl d="M-7 -18.300h4v1.100h-4zM11.500 -18.300h4v1.100h-4z" f={CHROM.licht} /><Fl d="M16 -25.500h3.500l0.500 3h-3.500z" f={s.licht} />
      <Kasten x={-24} /><Kasten x={25} />
      <Fl d="M-40.300 -10.500h6v3.600h-6zM33 -10.500h7.300v3.600H33z" f={EISEN.licht} /><Fl d="M-40.300 -10.500h6v1h-6zM33 -10.500h7.300v1H33z" f={CHROM.licht} />
      <Licht x={39} y={-17.500} /><Rueck x={-39.300} y={-18.500} />
      <Rad x={-24} r={6.600} /><Rad x={25} r={6.600} />
      {raus && <Insasse x={6} y={-22} saat={saat} raus arm={raus} />}
    </g>
  )
}

/** Kleinbus, 88 lang, 46 hoch */
export function Van({ saat, leute = true, schlafen, raus, leer, farbe, schild, tuerAuf }: WagenProps & { farbe?: string; schild?: string; tuerAuf?: boolean }) {
  const s = stufen(farbe ?? [N.weiss, P.creme.grund, P.petrol.licht, P.blau.licht][saat % 4])
  return (
    <g>
      <Boden l={-44} r={44} />
      <Fl d="M-44 -7V-41Q-44 -46 -39 -46H18Q23 -46 26 -42L36 -26L42 -23.500Q45 -22 45 -18V-7z" f={s.grund} />
      <Fl d="M-44 -7V-41Q-44 -46 -39 -46h1.500q-2.500 2 -2.500 6V-7zM-44 -12.500H45V-7H-44z" f={s.schatten} /><Fl d="M-43 -43.500Q-42 -46 -39 -46H18Q23 -46 26 -42l0.900 1.500Q22 -44.400 18 -44.400H-39q-2.500 0 -4 0.900z" f={s.kante} /><Fl d="M36 -26L42 -23.500Q44.500 -22.300 44.900 -20Q39 -23.300 34 -23.500z" f={s.kante} />
      <Fl d="M-41 -38.500H-24V-26H-41zM-22 -38.500H-5V-26H-22zM-3 -38.500H11V-26H-3z" f={INNEN} /><Fl d="M13 -38.500H20.500Q22 -38.500 23 -37L30 -26H13z" f={INNEN} />
      {leute && !leer && <><Insasse x={-32} y={-26} saat={saat + 2} schlaeft={schlafen} /><Insasse x={-13} y={-26} saat={saat + 3} schlaeft={schlafen} /><Insasse x={4} y={-26} saat={saat + 4} schlaeft={schlafen} />{!raus && <Insasse x={20} y={-26} saat={saat} schlaeft={schlafen} g={1} />}</>}
      <Fl d="M-41 -38.500h3.500l-3.500 7zM-22 -38.500h4l-4 8zM-3 -38.500h4l-4 8zM21.500 -38.300Q22.500 -38 23 -37L30 -26h-2.600z" f={GLAS} o={0.75} />
      {tuerAuf && <><Fl d="M-4 -41H12V-9H-4z" f={INNEN} /><Fl d="M-4 -22h14v4h-14z" f={P.rot.schatten} /></>}
      <Li d={tuerAuf ? 'M-4 -41V-9M12 -41V-9' : 'M-4 -41V-9M12 -41V-9M-41 -23H11'} f={s.tief} b={0.6} /><Fl d="M7 -20.500h4v1.100h-4zM14 -20.500h4v1.100h-4z" f={EISEN.grund} />
      <Fl d="M-44 -19H-5v3H-44zM13 -19h31.800v3H13z" f={stufen(lack(saat + 2)).licht} />
      {schild && <><Fl d="M-40 -24.500h34v8.600h-34z" f={P.rot.grund} /><Fl d="M-40 -24.500h34v1h-34z" f={P.rot.licht} /><Schrift x={-23} y={-18} g={6.400} f={N.weiss} t={schild} /></>}
      <Fl d="M29 -30h4l0.600 3.600h-4z" f={EISEN.licht} />
      <Kasten x={-27} /><Kasten x={29} /><Fl d="M-45 -10h7v3.700h-7zM38 -10h7.500v3.700H38z" f={EISEN.licht} /><Fl d="M-45 -10h7v1h-7zM38 -10h7.500v1H38z" f={CHROM.licht} />
      <Licht x={44.500} y={-20} h={4} /><Rueck x={-44.200} y={-24} h={6} /><Rad x={-27} r={6.800} /><Rad x={29} r={6.800} />
      {raus && <Insasse x={21} y={-25.500} saat={saat} raus arm={raus} />}
    </g>
  )
}

/** Pick-up, 90 lang, 39 hoch; children liegen auf der Ladefläche (Boden dort y = -17, x -42 bis -6) */
export function Pickup({ saat, leute = true, schlafen, raus, leer, farbe, children }: WagenProps & { farbe?: string }) {
  const s = stufen(farbe ?? lack(saat))
  return (
    <g>
      <Boden l={-45} r={45} />
      <Fl d="M-43 -27h2.500v10h-2.500zM-10 -27h4v10h-4z" f={s.tief} />
      {children}
      <Fl d="M-45 -8V-25.500H-7L-5 -36.500Q-4.500 -39 -2 -39H13Q16 -39 18 -36.500L26 -26L40 -23.500Q45 -22.500 45.300 -17V-8z" f={s.grund} />
      <Fl d="M-45 -8V-25.500h3V-8zM-45 -13H45.200v5H-45z" f={s.schatten} /><Fl d="M-45 -25.500H-7v1.300H-45zM-4.800 -37.300Q-4.300 -39 -2 -39H13Q16 -39 18 -36.500l0.700 0.900Q16 -37.600 13 -37.600H-2q-1.800 0 -2.800 0.300zM26 -26L40 -23.500Q44 -22.700 44.900 -19.500Q38 -23.300 25 -24.300z" f={s.kante} />
      <Fl d="M-2.800 -26L-1.300 -35.500H5.500V-26zM7.500 -35.500H13Q14.500 -35.500 15.500 -34.200L22 -26H7.500z" f={INNEN} />
      {leute && !leer && !raus && <Insasse x={13} y={-26} saat={saat} schlaeft={schlafen} g={1} />}
      <Fl d="M14.500 -35.200L15.500 -34.200L22 -26h-2.600zM-2.800 -26L-1.300 -35.500h2l-1.500 9.500z" f={GLAS} o={0.8} /><Li d="M6.500 -36V-10M23.500 -25V-10M-6.500 -25V-10M-41 -19H-10" f={s.tief} b={0.6} /><Fl d="M16.500 -21.500h4v1.100h-4z" f={CHROM.licht} /><Fl d="M22 -29.500h3.600v3.300H22z" f={s.licht} />
      <Kasten x={-28} r={9} /><Kasten x={31} r={9} /><Fl d="M-46 -11.500h7v4h-7zM39 -11.500h7v4h-7z" f={CHROM.grund} /><Fl d="M-46 -11.500h7v1.200h-7zM39 -11.500h7v1.200h-7z" f={CHROM.kante} />
      <Licht x={45} y={-20.500} h={4} /><Rueck x={-45.200} y={-22} h={6} /><Rad x={-28} r={7.400} /><Rad x={31} r={7.400} />
      {raus && <Insasse x={14} y={-25.500} saat={saat} raus arm={raus} />}
    </g>
  )
}

/** Fahrerhaus der Laster: hinten bei x = 0, 32 lang, 48 hoch */
const Haube = ({ s, saat, leute, schlafen, raus }: { s: Stufen; saat: number; leute?: boolean; schlafen?: boolean; raus?: WagenProps['raus'] }) => (
  <g>
    <Fl d="M0 -9V-45Q0 -48.500 3.500 -48.500H20Q24 -48.500 25.300 -45L31 -27Q32 -24 32 -20V-9z" f={s.grund} /><Fl d="M0 -9V-45Q0 -48.500 3.500 -48.500h0.500q-1 1.500 -1 4V-9zM0 -15H32v6H0z" f={s.schatten} /><Fl d="M0.500 -46.500Q1.300 -48.500 3.500 -48.500H20Q24 -48.500 25.300 -45l0.500 1.500Q23 -46.900 20 -46.900H3.500q-1.700 0 -3 0.400z" f={s.kante} />
    <Fl d="M5 -42H20Q21 -42 21.500 -40.500L26 -27H5z" f={INNEN} />{leute && !raus && <Insasse x={14} y={-27} saat={saat} schlaeft={schlafen} />}<Fl d="M20.200 -42Q21 -42 21.500 -40.500L26 -27h-2.600zM5 -42h3l-3 7z" f={GLAS} o={0.8} />
    <Li d="M4 -44V-12M27 -26V-12" f={s.tief} b={0.6} /><Fl d="M7 -22.500h4.500v1.200H7z" f={CHROM.licht} /><Li d="M24.500 -44l4.500 -1v7" f={EISEN.grund} b={0.9} /><Fl d="M27.600 -40.500h2.700v7h-2.700z" f={EISEN.licht} />
    <Fl d="M4 -19H31.800v2H4z" f={s.licht} /><Fl d="M25 -12h8v4.500h-8z" f={CHROM.grund} /><Fl d="M25 -12h8v1.300h-8z" f={CHROM.kante} /><Licht x={31.800} y={-23.500} h={4.500} />
    {raus && <Insasse x={16} y={-26.500} saat={saat} raus arm={raus} />}
  </g>
)

/** Kleinlaster mit Holzpritsche, 106 lang; children stehen auf der Ladefläche (Boden y = -21, x -52 bis 16) */
export function Kleinlaster({ saat, leute = true, schlafen, raus, leer, farbe, plane, children }: WagenProps & { farbe?: string; plane?: string }) {
  const s = stufen(farbe ?? lack(saat + 1))
  const t = stufen(plane ?? P.petrol.grund)
  return (
    <g>
      <Boden l={-53} r={53} />
      <Fl d="M-53 -15H24v5H-53z" f={EISEN.tief} />
      {plane ? <><Fl d="M-53 -21V-52Q-53 -57 -48 -57H13Q18 -57 18 -52V-21z" f={t.grund} /><Fl d="M-53 -21V-52Q-53 -57 -48 -57h2.500q-2.500 2 -2.500 6V-21z" f={t.schatten} /><Fl d="M-52.500 -54Q-51 -57 -48 -57H13Q18 -57 18 -52l-1 -0.500q-1 -2.700 -4 -2.700H-48q-3 0 -4.500 1.200z" f={t.kante} /><Li d="M-37 -56.500V-21M-20 -56.500V-21M-2 -56.500V-21" f={t.schatten} b={1.100} /><Li d="M-36 -56.500V-21M-19 -56.500V-21M-1 -56.500V-21" f={t.licht} b={0.700} /></> : children}
      <Fl d="M-54 -26H18v11H-54z" f={HOLZ.grund} /><Fl d="M-54 -26H18v1.200H-54z" f={HOLZ.kante} /><Fl d="M-54 -20.800H18v0.900H-54zM-54 -16H18v1.200H-54z" f={HOLZ.tief} /><Fl d={reihe(6, (i) => re(-52 + i * 13.400, -27, 2, 12.500)).join('')} f={HOLZ.schatten} />
      <g transform="translate(21 0)"><Haube s={s} saat={saat} leute={leute && !leer} schlafen={schlafen} raus={raus} /></g>
      <Kasten x={-33} r={9.500} /><Kasten x={37} r={9.500} /><Rueck x={-54} y={-14} h={3.600} /><Rad x={-33} r={7.800} /><Rad x={37} r={7.800} />
    </g>
  )
}

/** Zuckerrohr-Laster, 142 lang; `ladung` 1 = voll, 0 = leer gekaut */
export function Rohrlaster({ saat, leute = true, schlafen, raus, leer, ladung = 1, children }: WagenProps) {
  const lagen = Math.round(ladung * 8)
  const s = stufen(P.gruen.schatten)
  return (
    <g>
      <Boden l={-72} r={70} />
      <Fl d="M-70 -16H40v5.500H-70z" f={EISEN.tief} />
      <Li d="M-68 -20V-64M-45 -20V-64M-22 -20V-64M1 -20V-64M24 -20V-64" f={HOLZ.tief} b={1.800} />
      {reihe(lagen, (i) => { const y = -20 - (i + 1) * 4.700; const f = [ROHR.grund, ROHR.licht, ROHR.schatten][i % 3]; const [l, r] = [-74 + zufall(saat + i) * 6, 27 + zufall(saat + i * 3) * 6]; return <g key={i}><Fl d={re(l, y, r - l, 4.900)} f={f} /><Fl d={re(l, y, r - l, 1.100)} f={ROHR.kante} /><Fl d={re(l, y + 2.300, r - l, 0.700) + re(l, y + 4.200, r - l, 0.700)} f={ROHR.tief} /><Fl d={reihe(9, (k) => re(l + 6 + k * 11 + (i % 2) * 5, y, 0.800, 4.900)).join('')} f={ROHR.schatten} /><Fl d={`M${z(l)} ${z(y + 0.200)}h2v4.500h-2z`} f={P.creme.licht} /></g> })}
      {lagen > 4 && <Li d={reihe(9, (i) => `M${-70 + i * 11} ${-20 - lagen * 4.700}q-4 -5 -10 -4M${-66 + i * 11} ${-20 - lagen * 4.700}q3 -5 9 -5`).join('')} f={P.gruen.licht} b={1.300} rund />}
      {children}
      <Li d="M-68 -20V-62M-45 -20V-62M-22 -20V-62M1 -20V-62M24 -20V-62" f={HOLZ.licht} b={1} /><Li d="M-70 -34H26M-70 -50H26" f={EISEN.schatten} b={0.700} o={0.700} />
      <Fl d="M-72 -24H30v8.500H-72z" f={s.grund} /><Fl d="M-72 -24H30v1.200H-72z" f={s.kante} /><Fl d="M-72 -17.500H30v2H-72zM-72 -24h2.500v8.500H-72z" f={s.schatten} />
      <g transform="translate(38 0)"><Haube s={s} saat={saat} leute={leute && !leer} schlafen={schlafen} raus={raus} /></g><Fl d="M31 -40h6v26h-6z" f={EISEN.schatten} /><Li d="M34.500 -14V-54" f={CHROM.grund} b={1.600} />
      {[-54, -36, 54].map((x) => <Kasten key={x} x={x} r={9.500} />)}<Rueck x={-72} y={-15} h={3.600} />{[-54, -36, 54].map((x) => <Rad key={x} x={x} r={7.900} />)}
    </g>
  )
}

/** Reisebus, 150 lang, 64 hoch */
export function Bus({ saat, leute = true, schlafen, raus, leer, viele }: WagenProps & { /** mehrere lehnen sich hinaus */ viele?: boolean }) {
  const s = stufen([P.creme.licht, N.weiss][saat % 2])
  const a = stufen([P.blau.grund, P.rot.grund, P.gruen.schatten][saat % 3])
  return (
    <g>
      <Boden l={-75} r={75} />
      <Fl d="M-75 -8V-59Q-75 -64 -70 -64H62Q69 -64 71 -58L75 -34V-8z" f={s.grund} /><Fl d="M-75 -8V-59Q-75 -64 -70 -64h1.500q-3 2 -3 7V-8z" f={s.schatten} /><Fl d="M-74.500 -61Q-73 -64 -70 -64H62Q69 -64 71 -58l0.300 1.500Q67 -62.200 62 -62.200H-70q-3 0 -4.500 1.200z" f={N.weiss} />
      <Fl d="M-75 -30H40Q58 -30 74.900 -22V-8H-75z" f={a.grund} /><Fl d="M-75 -33.500H42Q60 -33 75 -26.500V-23.500Q58 -31.500 40 -31.500H-75z" f={P.ocker.licht} /><Fl d="M-75 -14H75v6H-75z" f={a.schatten} /><Fl d="M-75 -30H40Q58 -30 74.900 -22v1.500Q58 -28.700 40 -28.700H-75z" f={a.kante} />
      <Fl d="M-70 -55H48V-37H-70z" f={INNEN} /><Fl d="M51 -56H62.500Q65.500 -56 66.300 -53L70 -36Q60 -37.500 51 -37.500z" f={INNEN} />
      {leute && !leer && <>{[-60, -43, -26, -9, 8, 25, 40].map((x, i) => (viele && (i === 1 || i === 4) ? null : <Insasse key={x} x={x} y={-37} saat={saat + i * 2} schlaeft={schlafen && i % 3 !== 1} />))}{!raus && <Insasse x={58} y={-37} saat={saat} haar="kappe" schlaeft={schlafen} />}</>}
      <Fl d={reihe(6, (i) => re(-52.500 + i * 17, -55, 1.700, 18)).join('')} f={s.schatten} /><Fl d={reihe(7, (i) => `M${-70 + i * 17} -55h5l-5 9z`).join('')} f={GLAS} o={0.600} /><Fl d="M63.500 -55.900Q65.500 -55.500 66.300 -53L70 -36l-3 -0.500z" f={GLAS} o={0.850} />
      <Schrift x={-28} y={-18.500} g={9} f={N.weiss} t="SUNRISE TOURS" /><Li d="M46 -30V-10M61 -27V-10" f={a.tief} b={0.700} />
      <Kasten x={-46} r={10} /><Kasten x={47} r={10} /><Fl d="M-76 -10h9v4h-9zM67 -10.500h9.500v4.500h-9.500z" f={EISEN.licht} /><Licht x={74.800} y={-19.500} h={5} /><Rueck x={-75.200} y={-24} h={8} /><Fl d="M70 -52h6v9h-3.500v-6H70z" f={EISEN.grund} />
      <Rad x={-46} r={8.200} /><Rad x={47} r={8.200} />
      {viele && <><Insasse x={-43} y={-36} saat={saat + 2} raus arm="faust" /><Insasse x={8} y={-36} saat={saat + 7} raus arm="ab" haar="lang" /></>}{raus && <Insasse x={59} y={-36.500} saat={saat} haar="kappe" raus arm={raus} />}
    </g>
  )
}

/** Eiswagen: kleiner Laster mit buntem Kasten, Markise und großer Waffel. `schmelz` 0–1 */
export function Eiswagen({ saat, leute = true, schlafen, leer, schmelz = 0, schild = 'ICE CREAM', offen, children }: WagenProps & { schmelz?: number; schild?: string; offen?: boolean }) {
  const s = stufen(P.petrol.licht)
  const r = stufen(P.rot.licht)
  return (
    <g>
      <Boden l={-40} r={38} />
      <Fl d="M-40 -8V-44H14V-8z" f={N.weiss} /><Fl d="M-40 -8V-44h3V-8zM-40 -44H14v1.500H-40z" f={P.creme.grund} /><Fl d="M-40 -16H14v8H-40z" f={r.grund} /><Fl d="M-40 -16H14v1.200H-40z" f={r.kante} /><Fl d="M-40 -10.500H14v2.500H-40z" f={r.schatten} />
      <Fl d="M-33 -37H6v15H-33z" f={INNEN} />{offen && <><Fl d="M-31 -36h35v2h-35z" f={LAMPE} />{reihe(3, (i) => <g key={i}><Fl d={re(-31 + i * 6.500, -26, 5.500, 4)} f={CHROM.grund} /><path d={`M${-31 + i * 6.500} -26q2.700 -3.500 5.500 0z`} fill={[P.rot.licht, P.ocker.licht, P.gruen.licht][i]} /></g>)}</>}
      {children}
      <Fl d="M-35 -22.500H8v2.200H-35z" f={HOLZ.licht} /><Fl d="M-35 -20.300H8v0.900H-35z" f={HOLZ.schatten} />
      {/* Markise */}
      <Fl d="M-34 -41H7l4 6.500H-38z" f={N.weiss} /><Fl d={reihe(5, (i) => { const a = -34 + i * 9.200; return `M${z(a)} -41h4.600l${z((i - 2) * 0.900 + 0.450)} 6.500h-5.200z` }).join('')} f={r.grund} /><Fl d={`M-38 -34.500H11${reihe(8, () => 'q-3.060 3.400 -6.125 0').join('')}z`} f={r.schatten} />
      {/* Schild und Waffel */}
      <Fl d="M-39 -53H-2v9H-39z" f={P.blau.grund} /><Fl d="M-39 -53H-2v1H-39z" f={P.blau.licht} /><Schrift x={-20.500} y={-46.300} g={5.800} f={N.weiss} t={schild} />
      <g transform={`translate(5 -44) rotate(${z(schmelz * 13)}) scale(1 ${z(1 - schmelz * 0.150)})`}><Fl d="M-4.500 -8.500h9l-4.500 9.500z" f={P.ocker.grund} /><Li d="M-3 -8.500l3.500 6M0.500 -8.500l2 3.500M3 -8.500l-4 7" f={P.ocker.schatten} b={0.600} /><circle cx="-2.300" cy="-11" r="4" fill={P.rot.licht} /><circle cx="2.600" cy="-11.500" r="4" fill={P.creme.licht} /><circle cx="0.300" cy="-16" r="4" fill={P.gruen.licht} /><circle cx="1.500" cy="-17.300" r="1.200" fill={N.weiss} opacity="0.700" /><circle cx="0.300" cy="-20.600" r="1.300" fill={P.rot.grund} />{schmelz > 0.300 && <Fl d="M-5 -10q-0.500 5 -1 6.500q1.700 1 2.200 -0.500l0.300 -4zM3.500 -9q0.300 6 0.600 9q1.800 0.600 1.900 -1.200l-0.200 -8z" f={P.rot.licht} />}</g>
      <g transform="translate(13 0)"><Fl d="M0 -8V-35Q0 -38 3 -38H12Q15 -38 16.300 -35.500L22 -23.500Q24.500 -22.500 24.500 -18V-8z" f={s.grund} /><Fl d="M0 -13H24.500v5H0zM0 -8V-35q0 -2 1.200 -2.700l1.300 2.700V-8z" f={s.schatten} /><Fl d="M0.500 -36.500Q1.300 -38 3 -38H12Q15 -38 16.300 -35.500l0.600 1.300Q14.500 -36.600 12 -36.600H3z" f={s.kante} /><Fl d="M4 -33.500H12.500L18 -22.500H4z" f={INNEN} />{leute && !leer && <Insasse x={9.500} y={-22.500} saat={saat} haar="hut" schlaeft={schlafen} g={0.950} />}<Fl d="M11.300 -33.500h1.200L18 -22.500h-2.200z" f={GLAS} o={0.800} /><Licht x={24.300} y={-18.500} h={3.600} /><Fl d="M18.500 -10h7v3.400h-7z" f={EISEN.licht} /></g>
      {schmelz > 0.150 && <><path d={`M-30 1.500q12 ${-2 - schmelz * 2} ${28 + schmelz * 16} 0q-8 ${2 + schmelz * 2} ${-16 - schmelz * 6} 1.700q-10 0.600 ${-12 - schmelz * 10} -1.700z`} fill={P.rot.licht} /><path d="M-20 1.500q8 -1.400 16 0q-8 1.600 -16 0z" fill={P.creme.licht} /><Li d="M-24 -19V0M-10 -19V1M-2 -19V-4" f={P.rot.licht} b={1.500} rund /></>}
      <Kasten x={-24} /><Kasten x={24} /><Rueck x={-40.200} y={-15} h={4} /><Rad x={-24} r={6.400} /><Rad x={24} r={6.400} />
    </g>
  )
}

const JEEPS: [string, string, string][] = [
  [P.creme.licht, P.gruen.schatten, 'SAN ROQUE'], [N.weiss, P.blau.grund, 'BLUE MARLIN'], [P.ocker.grund, P.blau.schatten, 'LITTLE STAR'], [P.gruen.grund, P.creme.licht, 'GOLDEN RICE'], [P.blau.licht, P.ocker.licht, 'LUCKY SEVEN'],
]
/** Andere Jeepneys: kleiner, glatter und ruhiger als der Island Queen, ohne Dachgepäck, Pferde und Lämpchen. 118 lang, 54 hoch */
export function AndererJeep({ saat, leute = true, schlafen, raus, leer, children }: WagenProps) {
  const [a, b, name] = JEEPS[saat % 5]
  const [s, t] = [stufen(a), stufen(b)]
  return (
    <g>
      <Boden l={-60} r={58} />
      <Fl d="M-57 -15H52v5H-57z" f={EISEN.tief} />
      <Fl d="M-59 -13V-50H36L40 -31H54Q58.500 -30 58.500 -25V-13z" f={s.grund} /><Fl d="M-59 -13V-50h3.500V-13zM-59 -18H58.500v5H-59z" f={s.schatten} />
      <Fl d="M-52 -43H22V-30H-52z" f={INNEN} />{leute && !leer && [-43, -30, -17, -4, 10].map((x, i) => <Insasse key={x} x={x} y={-30} saat={saat + i * 3} schlaeft={schlafen && i !== 2} g={1.050} />)}
      <Fl d={reihe(4, (i) => re(-37.500 + i * 14.800, -43, 1.700, 13)).join('')} f={s.licht} />
      <Fl d="M-61 -54H36Q41 -53.500 43 -49.500H-61z" f={t.grund} /><Fl d="M-61 -54H36Q38.500 -53.700 40.300 -52.600H-61z" f={t.kante} /><Fl d="M-61 -50.500H42.700l0.300 1H-61z" f={t.tief} />
      <Fl d="M24.500 -43H34.800L37.800 -30H24.500z" f={INNEN} />{leute && !leer && !raus && <Insasse x={30} y={-30} saat={saat} haar="kappe" schlaeft={schlafen} g={0.980} />}<Fl d="M33.500 -43h1.300L37.800 -30h-2.200z" f={GLAS} o={0.850} />
      <Fl d="M-59 -28.500H40v1.800H-59z" f={t.grund} /><Fl d="M-50 -25.500H20v7.500H-50z" f={t.grund} /><Fl d="M-50 -25.500H20v0.900H-50z" f={t.licht} /><Schrift x={-15} y={-19.700} g={6.200} f={helleSchrift(b)} t={name} />
      <Fl d="M40 -31H54Q58.500 -30 58.500 -25l-1 0Q57 -29.500 53 -29.500H40z" f={s.kante} /><Fl d="M43 -26.500h10v6.500H43z" f={s.schatten} /><Fl d={reihe(4, (i) => re(43.800 + i * 2.400, -25.600, 1.200, 4.700)).join('')} f={s.tief} />
      <Fl d="M54.500 -15.500h7v3.800h-7zM-62 -15.500h9v3h-9z" f={CHROM.grund} /><Fl d="M54.500 -15.500h7v1.100h-7zM-62 -15.500h9v1h-9z" f={CHROM.kante} />
      <Kasten x={-36} r={9.300} /><Kasten x={40} r={9.300} /><Licht x={59} y={-24.500} h={4.300} /><Rueck x={-59.200} y={-25} h={5} /><Rad x={-36} r={7.600} /><Rad x={40} r={7.600} />
      {children}{raus && <Insasse x={31} y={-29.500} saat={saat} haar="kappe" raus arm={raus} />}
    </g>
  )
}
const helleSchrift = (f: string) => (f === P.creme.licht || f === P.ocker.licht ? P.blau.schatten : N.weiss)

/** Säcke, Kisten und Kanister für Ladeflächen (Boden y = 0) */
export const Saecke = ({ n = 5, saat = 1, breit = 11 }: { n?: number; saat?: number; breit?: number }) => <>{reihe(n, (i) => { const [x, y] = [(i % 4) * breit - (i >= 4 ? -breit / 2 : 0), i >= 4 ? -8 : 0]; const f = [P.creme.grund, N.weiss, P.creme.schatten][(i + saat) % 3]; return <g key={i} transform={`translate(${x} ${y})`}><Fl d="M0 0q-1.500 -7 1.500 -9h8q3 2 1.500 9z" f={f} /><Fl d="M0 0q-1.500 -7 1.500 -9h2q-2 3 -1.300 9z" f={ton(f, -0.090)} /><Fl d="M3.500 -6h4.500v2.500h-4.500z" f={[P.rot.licht, P.gruen.grund, P.blau.licht][i % 3]} /></g> })}</>
export const Kanister = ({ n = 6 }: { n?: number }) => <>{reihe(n, (i) => <g key={i} transform={`translate(${i * 8.600} 0)`}><Fl d="M0 0V-9q0 -1.500 2 -1.800V-13h3.400v2.200q2 0.300 2 1.800V0z" f={P.blau.licht} /><Fl d="M0 0V-9q0 -1.200 1.300 -1.600V0zM0 -4.500h7.400v0.700H0z" f={P.blau.grund} /><Fl d="M5.200 -9h1.200v7H5.200z" f={N.glas} /></g>)}</>
export const Melonen = () => <>{reihe(9, (i) => { const [x, y] = i < 5 ? [i * 7 + 3, -3.300] : [(i - 5) * 7 + 6.500, -8.500]; return <g key={i}><circle cx={x} cy={y} r="3.900" fill={P.gruen.schatten} /><path d={`M${x - 1.500} ${y - 3.500}q-1.500 3.500 0 7M${x + 1.600} ${y - 3.500}q1.500 3.500 0 7`} stroke={P.gruen.licht} strokeWidth="0.900" fill="none" /></g> })}</>
export const Bambusstange = ({ x, h }: { x: number; h: number }) => <Li d={`M${x} 0V${-h}`} f={BAMBUS.licht} b={1.300} />
