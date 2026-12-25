// Fahrzeuge für beide Spuren. Gezeichnet mit Fahrtrichtung rechts, Rollfläche y = 0, Licht von oben rechts, Tonstufen wie bei den Tricycles.
// Alle Maße sind Szenen-Einheiten (Mensch = 23). `links` spiegelt den Wagen, Schrift bleibt dabei lesbar.
import { createContext, useContext, type ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { BAMBUS, EISEN, Fl, HOLZ, INNEN, LAMPE, Li, re, reihe, stufen, Text, z, zufall, type Stufen } from '../bauten/teile'
import { ROHR } from '../neu/rohr'
import { Rad } from '../neu/tricycle'
import { HAUT, hemd, Kopf, type Haar } from './figur'
import { CHROM, Dach, DUNKEL, Faenger, Radhaus, Rahmen, Spiegel, Staub, Stoss, Unterboden } from './wagenteile'

const GLAS = mische(N.glas, P.petrol.licht, 0.25)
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
  /** Gepäck auf dem Dach (nur im fließenden Verkehr; im Stau legen die Geschichten selbst etwas darauf) */
  dach?: boolean
  children?: ReactNode
}
const LACK = [P.rot.grund, P.blau.grund, P.petrol.licht, P.creme.licht, P.gruen.schatten, P.terra.licht, P.ocker.grund]
export const lack = (saat: number) => LACK[((saat % 7) + 7) % 7]
const Licht = ({ x, y, h = 3.4 }: { x: number; y: number; h?: number }) => <><Fl d={re(x - 2.6, y, 2.9, h)} f={LAMPE} /><Fl d={re(x - 0.8, y, 1.1, h)} f={N.weiss} /></>
const Rueck = ({ x, y, h = 4 }: { x: number; y: number; h?: number }) => <><Fl d={re(x, y, 1.900, h)} f={P.rot.licht} /><Fl d={re(x, y + h * 0.6, 1.900, h * 0.4)} f={P.ocker.licht} /></>

const TAXI = 'M-10 -37.500h12v4h-12z'
/** Limousine oder Kombi, 78 lang, 33 hoch */
export function Auto({ saat, leute = true, schlafen, raus, leer, farbe, kombi, dach }: WagenProps & { farbe?: string; kombi?: boolean }) {
  const s = stufen(farbe ?? lack(saat))
  const taxi = dach && !kombi && saat % 4 === 1
  const form = kombi ? 'M-39 -8Q-40 -21 -36.500 -23L-31 -32Q-30 -33.800 -27 -33.800H7Q10 -33.800 12 -31.800L21 -22.500L34 -20Q39.500 -18.500 39.800 -13V-6.500H-39z' : 'M-39 -8Q-40.500 -19 -37 -20.500L-26 -22L-17 -32Q-15.500 -33.800 -13 -33.800H7Q10 -33.800 12 -31.800L21 -22.500L34 -20Q39.500 -18.500 39.800 -13V-6.500H-39z'
  const hinten = kombi ? 'M-33 -22.300L-28.500 -30.800H-16V-22.300zM-14 -30.800H-3V-22.300H-14z' : 'M-22 -22.300L-14.800 -30.800H-3V-22.300z'
  const vorn = 'M-0.800 -30.800H7.500Q9 -30.800 10 -29.800L17 -22.300H-0.800z'
  return (
    <g>
      <Boden l={-39} r={39} />
      {dach && kombi && <g transform="translate(0 -33.500)"><Dach l={-27} r={5} art={(['koffer', 'rad', 'matratze', 'koerbe'] as const)[saat % 4]} saat={saat} /></g>}
      <Unterboden l={-39} r={39} />
      <Fl d={form} f={s.grund} />
      {/* Heck im Schatten, Tür nach unten dunkler, helle Schulter, zweite Sicke mit Schattenkante */}
      <Fl d="M-39 -8Q-40.500 -19 -37 -20.500l3 -0.400Q-36 -16 -35 -6.500h-4z" f={s.schatten} /><Fl d="M-39.300 -13.500Q0 -12 39.700 -13.500V-6.500H-39z" f={s.schatten} /><Fl d="M-39 -8.600H39.700V-6.500H-39z" f={s.tief} />
      <Fl d={kombi ? 'M-31 -32Q-30 -33.800 -27 -33.800H7Q10 -33.800 12 -31.800l0.800 0.900Q10 -32.400 7 -32.400H-27.500q-2 0 -3 1.400z' : 'M-17 -32Q-15.500 -33.800 -13 -33.800H7Q10 -33.800 12 -31.800l0.800 0.900Q10 -32.400 7 -32.400H-13.500q-2 0 -3.700 1.200z'} f={s.kante} />
      <Fl d="M21 -22.500L34 -20Q37.500 -19 39 -16.500Q30 -19.800 19 -20.600z" f={s.kante} /><Fl d="M-36.500 -20.300Q-10 -21.600 19 -20.600l10 1.600Q-4 -20 -37 -18.700z" f={s.licht} /><Li d="M-35 -13.900Q0 -12.500 33 -13.900" f={s.tief} b={0.6} /><Li d="M-35 -13.200Q0 -11.800 33 -13.200" f={s.licht} b={0.5} />
      {/* Scheiben mit Dichtung, Holmen und Spiegelung */}
      <Rahmen d={hinten + vorn} s={s} /><Fl d={hinten + vorn} f={INNEN} />
      <Fl d={kombi ? 'M-31 -25.500h13v3.200h-14.600zM-13 -25.500h8v3.200h-8z' : 'M-18.500 -25.500H-6v3.200H-21z'} f={mische(s.schatten, INNEN, 0.62)} />
      {leute && !leer && <>{!raus && <Insasse x={5} y={-22.300} saat={saat} schlaeft={schlafen} g={0.880} />}<Insasse x={-9} y={-22.300} saat={saat + 1} schlaeft={schlafen} g={0.880} />{kombi && <Insasse x={-23} y={-22.300} saat={saat + 5} schlaeft={schlafen} g={0.880} />}</>}
      <Fl d="M-0.800 -30.800H7.500Q9 -30.800 10 -29.800l1.500 1.600H-0.800z" f={INNEN} o={0.5} /><Fl d="M9 -30.300L10 -29.800L17 -22.300H14.500z" f={GLAS} o={0.8} /><Fl d={kombi ? 'M-33 -22.300L-28.500 -30.800h2l-4.500 8.500zM-12.500 -30.800h2.400l-3.900 7v-4.500z' : 'M-22 -22.300L-14.800 -30.800h2.500l-6.500 8.500zM-10.500 -30.800h1.600l-6 8.500h-1.600z'} f={GLAS} o={0.7} />
      <Fl d={kombi ? 'M-33.500 -22.300H17.800v0.900H-34z' : 'M-22.800 -22.300H17.800v0.900H-23.500z'} f={CHROM.licht} />
      {/* Türfugen, Griffe mit Schatten, Tankdeckel, Zierleiste, Haubenfuge */}
      <Li d="M-1.900 -21.400V-8.500M-22 -21q-1 6 2 12M17.500 -21.200V-9" f={s.tief} b={0.7} /><Li d="M-1.200 -21V-9M18.200 -20.800V-9" f={s.licht} b={0.4} /><Fl d="M-7 -17.200h4v1h-4zM11.500 -17.200h4v1h-4z" f={s.tief} /><Fl d="M-7 -18.300h4v1.200h-4zM11.500 -18.300h4v1.200h-4z" f={CHROM.kante} /><Fl d="M-32.500 -18h3.200v3h-3.200z" f={s.tief} /><Fl d="M-32 -17.600h2.400v2.200h-2.400z" f={s.grund} /><Fl d="M-14 -10.800H15v1.100H-14z" f={DUNKEL} />
      <Radhaus x={-24} s={s} /><Radhaus x={25} s={s} /><Staub l={-38} r={38} raeder={[-24, 25]} saat={saat} />
      <Stoss x={-40.300} y={-10.800} b={7} h={3.800} /><Stoss x={34.500} y={-10.800} b={6.600} h={3.800} /><Fl d="M36.500 -14h3.400v2.600h-3.400z" f={DUNKEL} />
      <Fl d="M34.200 -18.300q3 0.400 5 3.300h-4.200z" f={CHROM.tief} /><Licht x={39} y={-17.500} /><Rueck x={-39.300} y={-18.500} /><Fl d="M31 -15.500h2.200v1.200H31z" f={P.ocker.licht} />
      <Spiegel x={14.500} y={-21.600} s={s} g={0.9} /><Li d={kombi ? 'M-29 -33.500l-3.500 -8' : 'M-33 -21l-3 -10'} f={EISEN.grund} b={0.5} />
      {taxi && <><Fl d={TAXI} f={P.ocker.licht} /><Fl d="M-10 -34.300h12v0.800h-12z" f={P.ocker.schatten} /><Schrift x={-4} y={-34.500} g={3.400} f={DUNKEL} t="TAXI" /></>}
      <Rad x={-24} r={6.600} /><Rad x={25} r={6.600} />
      {raus && <Insasse x={6} y={-22} saat={saat} raus arm={raus} />}
    </g>
  )
}

/** Kleinbus, 88 lang, 46 hoch */
export function Van({ saat, leute = true, schlafen, raus, leer, farbe, schild, tuerAuf, dach }: WagenProps & { farbe?: string; schild?: string; tuerAuf?: boolean }) {
  const s = stufen(farbe ?? [N.weiss, P.creme.grund, P.petrol.licht, P.blau.licht][saat % 4])
  const b = stufen(lack(saat + 2))
  const fenster = 'M-41 -38.500H-24V-26H-41zM-22 -38.500H-5V-26H-22zM-3 -38.500H11V-26H-3zM13 -38.500H20.500Q22 -38.500 23 -37L30 -26H13z'
  return (
    <g>
      <Boden l={-44} r={44} />
      {dach && <g transform="translate(0 -45.500)"><Dach l={-38} r={14} art={(['koffer', 'saecke', 'koerbe', 'matratze', 'bananen'] as const)[saat % 5]} saat={saat} /></g>}
      <Unterboden l={-44} r={44} />
      <Fl d="M-44 -7V-41Q-44 -46 -39 -46H18Q23 -46 26 -42L36 -26L42 -23.500Q45 -22 45 -18V-7z" f={s.grund} />
      <Fl d="M-44 -7V-41Q-44 -46 -39 -46h1.500q-2.500 2 -2.500 6V-7z" f={s.schatten} /><Fl d="M-44 -13.500H45V-7H-44z" f={s.schatten} /><Fl d="M-44 -8.600H45V-7H-44z" f={s.tief} /><Fl d="M-43 -43.500Q-42 -46 -39 -46H18Q23 -46 26 -42l0.900 1.500Q22 -44.400 18 -44.400H-39q-2.500 0 -4 0.900z" f={s.kante} /><Li d="M-41 -41.600H22.500" f={s.schatten} b={0.8} /><Fl d="M36 -26L42 -23.500Q44.500 -22.300 44.900 -20Q39 -23.300 34 -23.500z" f={s.kante} />
      <Rahmen d={fenster} s={s} /><Fl d={fenster} f={INNEN} /><Fl d="M-39 -30h13v4h-13zM-20 -30h13v4h-13zM-1 -30h10v4H-1z" f={mische(b.schatten, INNEN, 0.6)} />
      {leute && !leer && <><Insasse x={-32} y={-26} saat={saat + 2} schlaeft={schlafen} /><Insasse x={-13} y={-26} saat={saat + 3} schlaeft={schlafen} /><Insasse x={4} y={-26} saat={saat + 4} schlaeft={schlafen} />{!raus && <Insasse x={20} y={-26} saat={saat} schlaeft={schlafen} g={1} />}</>}
      <Fl d="M-41 -38.500h17v2h-17zM-22 -38.500h17v2h-17zM-3 -38.500h14v2H-3z" f={INNEN} o={0.5} /><Fl d="M-41 -38.500h3.500l-3.500 7zM-22 -38.500h4l-4 8zM-3 -38.500h4l-4 8zM21.500 -38.300Q22.500 -38 23 -37L30 -26h-2.600zM-33 -38.500h1.800l-6 12.500h-1.800z" f={GLAS} o={0.75} /><Fl d="M-41.500 -26H30.500v1H-41.500z" f={CHROM.licht} />
      {tuerAuf && <><Fl d="M-4 -41H12V-9H-4z" f={INNEN} /><Fl d="M-4 -22h14v4h-14z" f={P.rot.schatten} /></>}
      <Fl d="M-44 -20.500H-5v3.500H-44zM13 -20.500h31.800v3.500H13zM-5 -20.500H13v3.500H-5z" f={b.licht} /><Fl d="M-44 -17H44.900v0.900H-44z" f={b.schatten} />
      <Li d={tuerAuf ? 'M-4 -41V-9M12 -41V-9' : 'M-4 -41V-9M12 -41V-9M-42 -23.300H-4'} f={s.tief} b={0.7} /><Li d="M-3.300 -24V-9M12.700 -24V-9M-42 -22.600H-4" f={s.kante} b={0.4} /><Fl d="M7 -21.500h4v1.100h-4zM14 -21.500h4v1.100h-4z" f={EISEN.grund} /><Fl d="M-39 -15.300h4v3.400h-4z" f={s.tief} /><Fl d="M-38.500 -14.900h3v2.600h-3z" f={s.licht} />
      {schild && <><Fl d="M-40 -24.500h34v8.600h-34z" f={P.rot.grund} /><Fl d="M-40 -24.500h34v1h-34z" f={P.rot.licht} /><Schrift x={-23} y={-18} g={6.400} f={N.weiss} t={schild} /></>}
      <Radhaus x={-27} s={s} /><Radhaus x={29} s={s} /><Staub l={-43} r={43} y={-7} raeder={[-27, 29]} saat={saat} /><Fl d="M-7 -8.500H14v1.800H-7z" f={CHROM.schatten} />
      <Stoss x={-45} y={-10.200} b={7} /><Stoss x={39} y={-10.200} b={7} /><Li d="M-44.600 -41V-26M-46 -41V-26M-46 -38h2M-46 -34h2M-46 -30h2" f={EISEN.licht} b={0.7} />
      <Licht x={44.500} y={-20} h={4} /><Rueck x={-44.200} y={-24} h={6} /><Spiegel x={29} y={-25.500} s={s} g={1.05} /><Rad x={-27} r={6.800} /><Rad x={29} r={6.800} />
      {raus && <Insasse x={21} y={-25.500} saat={saat} raus arm={raus} />}
    </g>
  )
}

/** Pick-up, 90 lang, 39 hoch; children liegen auf der Ladefläche (Boden dort y = -17, x -42 bis -6) */
export function Pickup({ saat, leute = true, schlafen, raus, leer, farbe, children }: WagenProps & { farbe?: string }) {
  const s = stufen(farbe ?? lack(saat))
  const fenster = 'M-2.800 -26L-1.300 -35.500H5.500V-26zM7.500 -35.500H13Q14.500 -35.500 15.500 -34.200L22 -26H7.500z'
  return (
    <g>
      <Boden l={-45} r={45} /><Unterboden l={-45} r={45} />
      {/* gegenüberliegende Bordwand, Überrollbügel mit Scheinwerfern */}
      <Fl d="M-43 -28H-7v11h-36z" f={s.tief} /><Li d="M-8.500 -25V-40.500H-13L-19 -25" f={CHROM.schatten} b={1.900} /><Li d="M-8 -25V-41H-13" f={CHROM.kante} b={0.600} /><Fl d="M-10.500 -44.500h3.500v3.500h-3.500z" f={EISEN.grund} /><Fl d="M-7.500 -44h1.300v2.600h-1.300z" f={LAMPE} />
      {children}
      <Fl d="M-45 -8V-25.500H-7L-5 -36.500Q-4.500 -39 -2 -39H13Q16 -39 18 -36.500L26 -26L40 -23.500Q45 -22.500 45.300 -17V-8z" f={s.grund} />
      <Fl d="M-45 -8V-25.500h3V-8zM-45 -14H45.200v6H-45z" f={s.schatten} /><Fl d="M-45 -9.600H45.200V-8H-45z" f={s.tief} /><Fl d="M-46 -26.500H-7v1.800H-46zM-4.800 -37.300Q-4.300 -39 -2 -39H13Q16 -39 18 -36.500l0.700 0.900Q16 -37.600 13 -37.600H-2q-1.800 0 -2.800 0.300zM26 -26L40 -23.500Q44 -22.700 44.900 -19.500Q38 -23.300 25 -24.300z" f={s.kante} /><Fl d="M-46 -24.700H-7v0.800H-46z" f={s.tief} />
      <Rahmen d={fenster} s={s} /><Fl d={fenster} f={INNEN} />
      {leute && !leer && !raus && <Insasse x={13} y={-26} saat={saat} schlaeft={schlafen} g={1} />}
      <Fl d="M14.500 -35.200L15.500 -34.200L22 -26h-2.600zM-2.800 -26L-1.300 -35.500h2l-1.500 9.500z" f={GLAS} o={0.8} /><Fl d="M-3.300 -26H22.800v0.900H-3.300z" f={CHROM.licht} />
      {/* Ladewand mit Sicken, Haken und Seil, Türfugen */}
      <Fl d="M-41 -22.500h9v7h-9zM-30 -22.500h9v7h-9zM-19 -22.500h9v7h-9z" f={s.schatten} /><Fl d="M-40.200 -22.500h8.200v0.800h-8.200zM-29.200 -22.500h8.200v0.800h-8.200zM-18.200 -22.500h8.200v0.800h-8.200z" f={s.tief} /><Fl d="M-40.300 -16.300h8.300v0.800h-8.300zM-29.300 -16.300h8.300v0.800h-8.300zM-18.300 -16.300h8.300v0.800h-8.300z" f={s.licht} />
      <Li d="M6.500 -36V-10M23.500 -25V-10M-6.500 -25V-10" f={s.tief} b={0.7} /><Li d="M7.200 -25V-10M24.200 -24V-10" f={s.licht} b={0.4} /><Fl d="M16.500 -21.500h4v1.200h-4z" f={CHROM.kante} /><Fl d="M16.500 -20.300h4v0.700h-4z" f={s.tief} /><Fl d="M-6 -18.600H44.900v2.300H-6z" f={s.licht} o={0.6} />
      <Radhaus x={-28} r={9} s={s} /><Radhaus x={31} r={9} s={s} /><Staub l={-44} r={44} y={-8} raeder={[-28, 31]} saat={saat} o={0.5} /><Fl d="M-14 -7.500H18v1.800H-14z" f={CHROM.schatten} /><Fl d="M-14 -7.500H18v0.600H-14z" f={CHROM.kante} />
      <Stoss x={-46} y={-11.500} b={7} h={4} /><Stoss x={40} y={-11.500} b={7} h={4} /><Fl d="M42.500 -16.500h2.900v3.800h-2.900z" f={DUNKEL} /><Licht x={45} y={-20.500} h={4} /><Rueck x={-45.200} y={-22} h={6} /><Spiegel x={20.500} y={-25.300} s={s} g={1.05} /><Faenger x={-40} /><Rad x={-28} r={7.400} /><Rad x={31} r={7.400} />
      {raus && <Insasse x={14} y={-25.500} saat={saat} raus arm={raus} />}
    </g>
  )
}

/** Fahrerhaus der Laster: hinten bei x = 0, 32 lang, 48 hoch */
const Haube = ({ s, saat, leute, schlafen, raus }: { s: Stufen; saat: number; leute?: boolean; schlafen?: boolean; raus?: WagenProps['raus'] }) => (
  <g>
    <Fl d="M0 -9V-45Q0 -48.500 3.500 -48.500H20Q24 -48.500 25.300 -45L31 -27Q32 -24 32 -20V-9z" f={s.grund} /><Fl d="M0 -9V-45Q0 -48.500 3.500 -48.500h0.500q-1 1.500 -1 4V-9zM0 -16H32v7H0z" f={s.schatten} /><Fl d="M0 -10.500H32V-9H0z" f={s.tief} /><Fl d="M0.500 -46.500Q1.300 -48.500 3.500 -48.500H20Q24 -48.500 25.300 -45l0.500 1.500Q23 -46.900 20 -46.900H3.500q-1.700 0 -3 0.400z" f={s.kante} /><Fl d="M29 -30L31 -27Q32 -24 32 -20V-10h-1.500V-20z" f={s.kante} />
    <Rahmen d="M5 -42H20Q21 -42 21.500 -40.500L26 -27H5z" s={s} /><Fl d="M5 -42H20Q21 -42 21.500 -40.500L26 -27H5z" f={INNEN} />{leute && !raus && <Insasse x={14} y={-27} saat={saat} schlaeft={schlafen} />}<Fl d="M20.200 -42Q21 -42 21.500 -40.500L26 -27h-2.600zM5 -42h3l-3 7z" f={GLAS} o={0.8} /><Fl d="M4.500 -27h22v1h-22z" f={CHROM.licht} />
    {/* Sonnenblende, Türfuge, Trittstufe, Zierstreifen, Schriftband */}
    <Fl d="M20.500 -44.500l8.500 1.800v1.600l-8 -1z" f={s.tief} /><Li d="M4 -44V-12M27 -26V-12" f={s.tief} b={0.7} /><Li d="M4.700 -25V-12M27.700 -25V-12" f={s.licht} b={0.4} /><Fl d="M7 -23.500h4.500v1.300H7z" f={CHROM.kante} /><Fl d="M7 -22.200h4.500v0.700H7z" f={s.tief} />
    <Fl d="M4 -19.800H31.800v3H4z" f={P.ocker.licht} /><Fl d="M4 -16.800H31.900v0.900H4z" f={P.rot.grund} /><Fl d="M3 -9.300h10v2.600h-10z" f={CHROM.schatten} /><Fl d="M3 -9.300h10v0.800h-10z" f={CHROM.kante} />
    <Li d="M24.500 -44l5 -1v8" f={EISEN.grund} b={0.9} /><Fl d="M27.800 -41.500h3.200v8.500h-3.200z" f={EISEN.grund} /><Fl d="M30.200 -41h0.800v7.500h-0.800z" f={CHROM.kante} /><Li d="M8 -48.500v-3.400h7" f={CHROM.licht} b={1.200} /><Fl d="M15 -53.300l3 -0.800v4.400l-3 -0.800z" f={CHROM.licht} />
    <Fl d="M29.500 -24.500h2.600v8h-2.600z" f={DUNKEL} /><Stoss x={25} y={-12.500} b={9} h={5} /><Licht x={31.800} y={-23.500} h={4.500} /><Fl d="M29.800 -17.500h2.200v1.800h-2.200z" f={P.ocker.grund} />
    {raus && <Insasse x={16} y={-26.500} saat={saat} raus arm={raus} />}
  </g>
)

/** Kleinlaster mit Holzpritsche, 106 lang; children stehen auf der Ladefläche (Boden y = -21, x -52 bis 16) */
export function Kleinlaster({ saat, leute = true, schlafen, raus, leer, farbe, plane, children }: WagenProps & { farbe?: string; plane?: string }) {
  const s = stufen(farbe ?? lack(saat + 1))
  const t = stufen(plane ?? P.petrol.grund)
  return (
    <g>
      <Boden l={-53} r={53} /><Unterboden l={-53} r={52} />
      <Fl d="M-53 -15H24v5H-53z" f={EISEN.tief} /><Fl d="M-14 -13h13v7h-13z" f={CHROM.schatten} /><Fl d="M-14 -13h13v1.600h-13z" f={CHROM.licht} /><Li d="M-10.500 -13v7M-4.500 -13v7" f={EISEN.grund} b={0.9} /><circle cx="8" cy="-9.500" r="4.600" fill={DUNKEL} /><circle cx="8" cy="-9.500" r="2" fill={EISEN.licht} />
      {plane ? <>
        <Fl d="M-53 -21V-52Q-53 -57 -48 -57H13Q18 -57 18 -52V-21z" f={t.grund} /><Fl d="M-53 -21V-52Q-53 -57 -48 -57h2.500q-2.500 2 -2.500 6V-21z" f={t.schatten} /><Fl d="M-52.500 -54Q-51 -57 -48 -57H13Q18 -57 18 -52l-1 -0.500q-1 -2.700 -4 -2.700H-48q-3 0 -4.500 1.200z" f={t.kante} />
        {/* Falten zwischen den Spriegeln, Ösen mit Seil */}
        <Fl d={[-37, -20, -2].map((x) => `M${x} -55.500q-3.500 9 -2.600 18t-0.600 13h2.600q1.400 -8 1 -16t0.600 -15z`).join('')} f={t.schatten} /><Fl d={[-34, -17, 1].map((x) => `M${x} -55.500q2.600 8 1.800 17t0.800 14h-1.600q-1.600 -9 -1.400 -16t0.400 -15z`).join('')} f={t.licht} /><Li d="M-53 -29q4 4 8.500 0t8.500 0t8.500 0t8.500 0t8.500 0t8.500 0t8.500 0t8.500 0" f={P.creme.schatten} b={0.7} /><Fl d="M-53 -24.500H18v1.200H-53z" f={t.tief} />
      </> : <><Fl d="M-53 -33H17v12h-70z" f={HOLZ.tief} />{children}</>}
      <Fl d="M-54 -26H18v11H-54z" f={HOLZ.grund} /><Fl d="M-54 -26H18v1.300H-54z" f={HOLZ.kante} /><Fl d="M-54 -21.200H18v1.100H-54zM-54 -16.200H18v1.400H-54z" f={HOLZ.tief} /><Fl d="M-54 -20.100H18v0.600H-54z" f={HOLZ.licht} /><Fl d={reihe(6, (i) => re(-52 + i * 13.400, -28, 2.6, 13.500)).join('')} f={HOLZ.schatten} /><Fl d={reihe(6, (i) => re(-50.200 + i * 13.400, -28, 0.8, 13.500)).join('')} f={HOLZ.licht} />
      <g transform="translate(21 0)"><Haube s={s} saat={saat} leute={leute && !leer} schlafen={schlafen} raus={raus} /></g>
      <Radhaus x={-33} r={9.500} s={EISEN} /><Radhaus x={37} r={9.500} s={s} /><Staub l={-53} r={20} y={-14.500} raeder={[-33]} saat={saat} o={0.35} /><Faenger x={-46} /><Rueck x={-54} y={-14} h={3.600} /><Rad x={-33} r={7.800} /><Rad x={37} r={7.800} />
    </g>
  )
}

/** Zuckerrohr-Laster, 142 lang; `ladung` 1 = voll, 0 = leer gekaut */
export function Rohrlaster({ saat, leute = true, schlafen, raus, leer, ladung = 1, children }: WagenProps) {
  const lagen = Math.round(ladung * 8)
  const s = stufen(P.gruen.schatten)
  return (
    <g>
      <Boden l={-72} r={70} /><Unterboden l={-72} r={68} /><Fl d="M-20 -14h15v7.500h-15z" f={CHROM.schatten} /><Fl d="M-20 -14h15v1.700h-15z" f={CHROM.licht} />
      <Fl d="M-70 -16H40v5.500H-70z" f={EISEN.tief} />
      <Li d="M-68 -20V-64M-45 -20V-64M-22 -20V-64M1 -20V-64M24 -20V-64" f={HOLZ.tief} b={1.800} />
      {reihe(lagen, (i) => { const y = -20 - (i + 1) * 4.700; const f = [ROHR.grund, ROHR.licht, ROHR.schatten][i % 3]; const [l, r] = [-74 + zufall(saat + i) * 6, 27 + zufall(saat + i * 3) * 6]; return <g key={i}><Fl d={re(l, y, r - l, 4.900)} f={f} /><Fl d={re(l, y, r - l, 1.100)} f={ROHR.kante} /><Fl d={re(l, y + 2.300, r - l, 0.700) + re(l, y + 4.200, r - l, 0.700)} f={ROHR.tief} /><Fl d={reihe(9, (k) => re(l + 6 + k * 11 + (i % 2) * 5, y, 0.800, 4.900)).join('')} f={ROHR.schatten} /><Fl d={`M${z(l)} ${z(y + 0.200)}h2v4.500h-2z`} f={P.creme.licht} /></g> })}
      {lagen > 4 && <Li d={reihe(9, (i) => `M${-70 + i * 11} ${-20 - lagen * 4.700}q-4 -5 -10 -4M${-66 + i * 11} ${-20 - lagen * 4.700}q3 -5 9 -5`).join('')} f={P.gruen.licht} b={1.300} rund />}
      {children}
      <Li d="M-68 -20V-62M-45 -20V-62M-22 -20V-62M1 -20V-62M24 -20V-62" f={HOLZ.licht} b={1} /><Li d="M-70 -34H26M-70 -50H26" f={EISEN.schatten} b={0.700} o={0.700} />
      <Fl d="M-72 -24H30v8.500H-72z" f={s.grund} /><Fl d="M-72 -24H30v1.200H-72z" f={s.kante} /><Fl d="M-72 -17.500H30v2H-72zM-72 -24h2.500v8.500H-72z" f={s.schatten} />
      <g transform="translate(38 0)"><Haube s={s} saat={saat} leute={leute && !leer} schlafen={schlafen} raus={raus} /></g><Fl d="M31 -40h6v26h-6z" f={EISEN.schatten} /><Li d="M34.500 -14V-54" f={CHROM.grund} b={1.600} />
      <Radhaus x={-54} r={9.500} s={EISEN} /><Radhaus x={-36} r={9.500} s={EISEN} /><Radhaus x={54} r={9.500} s={s} /><Staub l={-70} r={34} y={-15.500} raeder={[-54, -36]} saat={saat} o={0.35} /><Faenger x={-67} /><Rueck x={-72} y={-15} h={3.600} />{[-54, -36, 54].map((x) => <Rad key={x} x={x} r={7.900} />)}
    </g>
  )
}

/** Reisebus, 150 lang, 64 hoch */
export function Bus({ saat, leute = true, schlafen, raus, leer, viele, dach }: WagenProps & { /** mehrere lehnen sich hinaus */ viele?: boolean }) {
  const s = stufen([P.creme.licht, N.weiss][saat % 2])
  const a = stufen([P.blau.grund, P.rot.grund, P.gruen.schatten][saat % 3])
  const vorn = 'M51 -56H62.500Q65.500 -56 66.300 -53L70 -36Q60 -37.500 51 -37.500z'
  return (
    <g>
      <Boden l={-75} r={75} /><Unterboden l={-75} r={74} />
      {/* Klimakästen auf dem Dach */}
      <Fl d="M-52 -68.500h24l2 5h-28zM8 -68.500h18l2 5H6z" f={s.schatten} /><Fl d="M-52 -68.500h24l0.600 1.500h-25.200zM8 -68.500h18l0.600 1.500H7.400z" f={s.kante} /><Li d="M-48 -66v2M-44 -66v2M-40 -66v2M-36 -66v2M12 -66v2M16 -66v2M20 -66v2" f={s.tief} b={0.900} />{dach && <g transform="translate(0 -64)"><Dach l={-22} r={2} art="koffer" saat={saat} /></g>}
      <Fl d="M-75 -8V-59Q-75 -64 -70 -64H62Q69 -64 71 -58L75 -34V-8z" f={s.grund} /><Fl d="M-75 -8V-59Q-75 -64 -70 -64h1.500q-3 2 -3 7V-8z" f={s.schatten} /><Fl d="M-74.500 -61Q-73 -64 -70 -64H62Q69 -64 71 -58l0.300 1.500Q67 -62.200 62 -62.200H-70q-3 0 -4.500 1.200z" f={N.weiss} /><Li d="M-71 -58.500H66" f={s.schatten} b={0.900} />
      <Fl d="M-75 -30H40Q58 -30 74.900 -22V-8H-75z" f={a.grund} /><Fl d="M-75 -33.500H42Q60 -33 75 -26.500V-23.500Q58 -31.500 40 -31.500H-75z" f={P.ocker.licht} /><Fl d="M-75 -15H75v7H-75z" f={a.schatten} /><Fl d="M-75 -9.600H75V-8H-75z" f={a.tief} /><Fl d="M-75 -30H40Q58 -30 74.900 -22v1.500Q58 -28.700 40 -28.700H-75z" f={a.kante} />
      {/* Fensterband mit Dichtung, Kopfstützen, Vorhängen */}
      <Rahmen d={'M-70 -55H48V-37H-70z' + vorn} s={s} b={2} /><Fl d="M-70 -55H48V-37H-70z" f={INNEN} /><Fl d={vorn} f={INNEN} /><Fl d={reihe(7, (i) => `M${-66 + i * 17} -37v-7q0 -1.600 1.600 -1.600h4.800q1.600 0 1.600 1.600v7z`).join('')} f={mische(a.schatten, INNEN, 0.550)} />
      {leute && !leer && <>{[-60, -43, -26, -9, 8, 25, 40].map((x, i) => (viele && (i === 1 || i === 4) ? null : <Insasse key={x} x={x} y={-37} saat={saat + i * 2} schlaeft={schlafen && i % 3 !== 1} />))}{!raus && <Insasse x={58} y={-37} saat={saat} haar="kappe" schlaeft={schlafen} />}</>}
      <Fl d={reihe(7, (i) => `M${-70 + i * 17} -55h3.500q0.500 7 -1.500 11q-1.500 3 -2 3z`).join('')} f={P.creme.schatten} o={0.900} /><Fl d={reihe(6, (i) => re(-52.500 + i * 17, -55, 1.700, 18)).join('')} f={s.schatten} /><Fl d={reihe(6, (i) => re(-51.300 + i * 17, -55, 0.500, 18)).join('')} f={s.kante} /><Fl d={reihe(7, (i) => `M${-62 + i * 17} -55h4l-6 18h-3.500z`).join('')} f={GLAS} o={0.300} /><Fl d="M63.500 -55.900Q65.500 -55.500 66.300 -53L70 -36l-3 -0.500z" f={GLAS} o={0.850} /><Fl d="M-70.500 -37H48.500v1H-70.500z" f={CHROM.licht} />
      {/* Gepäckklappen, Türen, Tankdeckel */}
      <Li d="M-32 -14.500V-9M-12 -14.500V-9M8 -14.500V-9M28 -14.500V-9M-32 -14.500H28" f={a.tief} b={0.700} /><Fl d="M-24 -12.500h4v0.900h-4zM-4 -12.500h4v0.900h-4zM16 -12.500h4v0.900h-4z" f={CHROM.kante} />
      <Schrift x={-28} y={-18.500} g={9} f={N.weiss} t="SUNRISE TOURS" /><Li d="M50 -57V-10M61 -36V-10" f={a.tief} b={0.900} /><Fl d="M52 -34h7.500v10.500H52z" f={INNEN} /><Fl d="M52 -34h2.500l-2.500 5z" f={GLAS} o={0.700} /><Fl d="M59.200 -22h1.200v6h-1.200z" f={CHROM.kante} />
      <Radhaus x={-46} r={10} s={a} /><Radhaus x={41} r={10} s={a} /><Staub l={-74} r={73} y={-8} raeder={[-46, 41]} saat={saat} o={0.450} /><Stoss x={-76} y={-10.500} b={9} h={4.500} /><Stoss x={68} y={-10.500} b={9} h={4.500} /><Licht x={74.800} y={-19.500} h={5} /><Rueck x={-75.200} y={-24} h={8} />
      <Li d="M66 -58q7 -2 8.500 3" f={EISEN.grund} b={1.300} /><Fl d="M72.800 -55.500h3.600v9.500h-3.600z" f={EISEN.grund} /><Fl d="M75.600 -55h0.800v8.500h-0.800z" f={CHROM.kante} />
      <Rad x={-46} r={8.200} /><Rad x={41} r={8.200} />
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
      <Boden l={-40} r={38} /><Unterboden l={-40} r={37} />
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
      <Radhaus x={-24} s={r} /><Radhaus x={24} s={s} /><Staub l={-39} r={36} y={-8} raeder={[-24, 24]} saat={saat} /><Spiegel x={16.500} y={-22.500} s={s} g={0.900} /><Rueck x={-40.200} y={-15} h={4} /><Rad x={-24} r={6.400} /><Rad x={24} r={6.400} />
    </g>
  )
}

/** Säcke, Kisten und Kanister für Ladeflächen (Boden y = 0) */
export const Saecke = ({ n = 5, saat = 1, breit = 11 }: { n?: number; saat?: number; breit?: number }) => <>{reihe(n, (i) => { const [x, y] = [(i % 4) * breit - (i >= 4 ? -breit / 2 : 0), i >= 4 ? -8 : 0]; const f = [P.creme.grund, N.weiss, P.creme.schatten][(i + saat) % 3]; return <g key={i} transform={`translate(${x} ${y})`}><Fl d="M0 0q-1.500 -7 1.500 -9h8q3 2 1.500 9z" f={f} /><Fl d="M0 0q-1.500 -7 1.500 -9h2q-2 3 -1.300 9z" f={ton(f, -0.090)} /><Fl d="M3.500 -6h4.500v2.500h-4.500z" f={[P.rot.licht, P.gruen.grund, P.blau.licht][i % 3]} /></g> })}</>
export const Kanister = ({ n = 6 }: { n?: number }) => <>{reihe(n, (i) => <g key={i} transform={`translate(${i * 8.600} 0)`}><Fl d="M0 0V-9q0 -1.500 2 -1.800V-13h3.400v2.200q2 0.300 2 1.800V0z" f={P.blau.licht} /><Fl d="M0 0V-9q0 -1.200 1.300 -1.600V0zM0 -4.500h7.400v0.700H0z" f={P.blau.grund} /><Fl d="M5.200 -9h1.200v7H5.200z" f={N.glas} /></g>)}</>
export const Melonen = () => <>{reihe(9, (i) => { const [x, y] = i < 5 ? [i * 7 + 3, -3.300] : [(i - 5) * 7 + 6.500, -8.500]; return <g key={i}><circle cx={x} cy={y} r="3.900" fill={P.gruen.schatten} /><path d={`M${x - 1.500} ${y - 3.500}q-1.500 3.500 0 7M${x + 1.600} ${y - 3.500}q1.500 3.500 0 7`} stroke={P.gruen.licht} strokeWidth="0.900" fill="none" /></g> })}</>
export const Bambusstange = ({ x, h }: { x: number; h: number }) => <Li d={`M${x} 0V${-h}`} f={BAMBUS.licht} b={1.300} />
