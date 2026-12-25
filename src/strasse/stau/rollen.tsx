// Wer im Stau steht: Jede Rolle ist ein Fahrzeug mit Leuten und einer Geschichte, die mit der Wartezeit weitergeht.
// Koordinaten: Mitte des Fahrzeugs x = 0, Rollfläche y = 0. Wer aussteigt, steht vorn am Straßenrand (y = V), nie auf der Gegenspur.
import type { ReactNode } from 'react'
import { N, P, ton } from '../farben'
import { BAMBUS, BLECH, EISEN, Fl, HOLZ, LAMPE, Li, re, reihe } from '../bauten/teile'
import { Huhn, Ziege } from '../neu/dorfleben'
import { ROHR } from '../neu/rohr'
import { Karren } from '../neu/strasse'
import { FAHRZEUG_GROESSE, FahrradFahrt, Krad, Tricycle } from '../neu/tricycle'
import { Dampf, Eis, Figur, Hahn, hand, HAUT, Hocker, Hupen, Kochtopf, Kopf, Korb, Schirm, Zzz, type FigurProps, type Pose } from './figur'
import { AndererJeep } from './jeeps'
import { Auto, Bus, Eiswagen, Insasse, Kanister, Kleinlaster, Melonen, Pickup, Rohrlaster, Saecke, Van } from './wagen'

/** Straßenrand vorn, gemessen von der Rollfläche */
export const V = 8
export interface Zustand {
  /** Laune 0 gerade angekommen, 1 Blick auf die Uhr, 2 genervt, 3 ausgestiegen, 4 richtet sich ein, 5 wohnt hier */
  l: number
  /** Tage, die dieses Fahrzeug schon steht */
  w: number
  /** es ist dunkel: viele schlafen */
  spaet: boolean
  saat: number
}
export interface Bild {
  wagen: ReactNode
  /** Leute und Dinge davor */
  leute?: ReactNode
  /** Lampen, die nachts leuchten: [x, y, Radius des Scheins] */
  lampen?: [number, number, number][]
  /** Kopf der Person, die spricht: [x, y] */
  mund: [number, number]
}
export interface Rolle {
  /** Ausdehnung nach links und rechts, Höhe des Fahrzeugs */
  l: number
  r: number
  h: number
  vorn: [number, number]
  heck: [number, number]
  bild: (z: Zustand) => Bild
}

/** Zwei Haltungen im Wechsel */
const Zwei = ({ a, b, t = 0 }: { a: ReactNode; b: ReactNode; t?: number }) => <><g className={`st-a t${t}`}>{a}</g><g className={`st-b t${t}`}>{b}</g></>
/** Figur, die zwischen zwei Posen wechselt */
const Wechsel = ({ p, q, t, ...rest }: FigurProps & { p: Pose; q: Pose; t?: number }) => <Zwei t={t} a={<Figur {...rest} pose={p} />} b={<Figur {...rest} pose={q} />} />
const kopfhoehe = (y = V, g = 1.12) => y - 25 * g
const Uhr = ({ x, saat, t, spiegel, y = V, haar }: { x: number; saat: number; t?: number; spiegel?: boolean; y?: number; haar?: FigurProps['haar'] }) => <Zwei t={t} a={<Figur x={x} y={y} saat={saat} pose="uhr" kopf={12} haar={haar} spiegel={spiegel} />} b={<Figur x={x} y={y} saat={saat} pose="huefte" haar={haar} spiegel={spiegel} />} />
const Schimpft = ({ x, saat, t, spiegel, y = V, haar, kleid }: { x: number; saat: number; t?: number; spiegel?: boolean; y?: number; haar?: FigurProps['haar']; kleid?: string }) => <Wechsel x={x} y={y} saat={saat} p="faust" q="faustB" t={t} mund haar={haar} kleid={kleid} neigung={5} spiegel={spiegel} />
const Kind = (p: FigurProps) => <Figur g={0.8} {...p} />
const sitzend = (x: number, saat: number, p: FigurProps = {}, f = P.blau.grund) => <><Hocker x={x} y={V} f={f} /><Figur x={x + 0.5} y={V - 0.500} saat={saat} beine="sitzt" {...p} /></>
/** Ball, der auf und ab springt */
const Ball = ({ x, y, k = 'st-ball' }: { x: number; y: number; k?: string }) => <g className={k}><circle cx={x} cy={y} r="2.700" fill={P.terra.licht} /><Li d={`M${x - 2.600} ${y}h5.200M${x} ${y - 2.600}v5.200`} f={P.terra.schatten} b={0.500} /></g>
const Notenzeichen = ({ x, y }: { x: number; y: number }) => <g className="st-note"><Fl d={`M${x} ${y}a1.700 1.700 0 1 0 0 0.100z`} f={P.ocker.licht} /><Li d={`M${x - 0.300} ${y}v-6.500l5 -1.500`} f={P.ocker.licht} b={0.900} /></g>
const Schildchen = ({ x, y, b, t, f = P.rot.grund }: { x: number; y: number; b: number; t: string; f?: string }) => <g transform={`translate(${x} ${y})`}><Fl d="M-0.700 0h1.400v-12h-1.400z" f={HOLZ.schatten} /><Fl d={re(-b / 2, -21, b, 10)} f={N.weiss} /><Fl d={re(-b / 2, -12, b, 1)} f={P.creme.schatten} /><text x="0" y="-13.700" textAnchor="middle" fontSize="6.200" className="laden-schrift" fill={f}>{t}</text></g>

const tri = (saat: number, p: { fahrer?: boolean; gast?: boolean }, art?: 'iloilo' | 'fluegel' | 'land') => <g transform={`scale(${FAHRZEUG_GROESSE})`}><Tricycle saat={saat} art={art} {...p} /></g>

export const ROLLEN = {
  /** Tricyclefahrer mit Kampfhahn: erst gelassen, dann schläft er im Beiwagen, und der Hahn sitzt am Steuer */
  hahn: { l: -31, r: 32, h: 42, vorn: [22, -18], heck: [-28, -8], bild: ({ l, spaet }) => {
    const pennt = l >= 3 || (spaet && l > 0)
    return {
      wagen: <>{tri(8, { fahrer: l < 1 || (l === 2 && !pennt), gast: false }, 'fluegel')}{pennt ? <><g transform="translate(-9 -18)"><g transform="rotate(-62) translate(0 12)"><Kopf haut={HAUT[1]} haar="hut" schlaeft /></g><Li d="M-2 2.500L9 1.500L15 6" f={P.blau.schatten} b={3} rund /><Fl d="M13 5.500l4.500 -1l0.800 1.400l-4.500 2z" f={HOLZ.schatten} /></g><Hahn x={4} y={-17.500} g={1.150} kraeht={l > 3} /></> : <Hahn x={-13} y={-34.500} g={0.950} />}</>,
      leute: <>{l === 1 && !pennt && <Uhr x={-14} saat={1} haar="hut" />}{pennt && <Zzz x={-20} y={-24} />}{pennt && <Hupen x={22} y={-27} g={0.800} />}{l >= 4 && !spaet && <><g transform={`translate(-22 ${V})`}><Huhn f={N.weiss} /></g><g transform={`translate(-6 ${V + 1})`}><Huhn f={P.ocker.grund} spiegel /></g></>}</>,
      mund: pennt ? [6, -36] : l === 1 ? [-14, kopfhoehe()] : [8, -34],
    }
  } },
  /** Lola mit Schirm und Einkaufskorb schimpft am lautesten */
  lola: { l: -31, r: 40, h: 42, vorn: [22, -18], heck: [-28, -8], bild: ({ l, spaet }) => {
    const kleid = P.rot.licht
    const da = l >= 1 && !(spaet && l < 5)
    const [hx, hy] = hand('faust')
    const [ax, ay] = hand('faustB')
    return {
      wagen: <>{tri(2, { fahrer: !(spaet && l > 0), gast: false }, 'iloilo')}{!da && <g transform="translate(-7 -15) scale(0.900)"><Insasse x={0} y={0} saat={0} haar="oma" hemdfarbe={kleid} schlaeft={spaet} /></g>}</>,
      leute: <>{da && l === 1 && <Figur x={32} y={V} kleid={kleid} haar="oma" pose="uhr" kopf={12}><Schirm x={-4} y={-12} f={P.petrol.licht} /></Figur>}{da && l > 1 && <Zwei a={<Figur x={32} y={V} kleid={kleid} haar="oma" pose="faust" mund neigung={6}><Schirm x={hx} y={hy} f={P.petrol.licht} zu winkel={35} /></Figur>} b={<Figur x={32} y={V} kleid={kleid} haar="oma" pose="faustB" mund neigung={-4}><Schirm x={ax} y={ay} f={P.petrol.licht} zu winkel={78} /></Figur>} />}{da && <Korb x={19} y={V - 5} />}{!da && spaet && <Zzz x={-6} y={-36} />}{l >= 3 && !spaet && <Figur x={-22} y={V} saat={2} haar="kappe" pose="ratlos" />}</>,
      mund: da ? [32, kopfhoehe()] : [-6, -30],
    }
  } },
  /** Hochzeitsauto: Die Braut steigt nach zwei Tagen aus, irgendwann heiraten sie im Stau */
  hochzeit: { l: -52, r: 42, h: 40, vorn: [40, -16], heck: [-39, -16], bild: ({ l, spaet, saat }) => {
    const heirat = l >= 4
    const anzug = P.blau.schatten
    const drin = l < 2 || (spaet && !heirat)
    return {
      wagen: <>
        <Auto saat={saat} farbe={P.creme.licht} leute={false} />
        {drin && <><Insasse x={5} y={-22.300} saat={0} hemdfarbe={anzug} haar="kurz" schlaeft={spaet} /><Insasse x={-10} y={-22.300} saat={1} hemdfarbe={N.weiss} haar="braut" schlaeft={spaet} /></>}
        {!drin && !heirat && l < 3 && <Insasse x={6} y={-22} saat={0} hemdfarbe={anzug} haar="kurz" raus arm="ab" />}
        <Li d="M20 -22.300L39 -16.500M22 -21L36 -13.500M-16 -33.500Q-4 -30 10 -33.500" f={P.rot.licht} b={1.300} /><Fl d="M23 -24.500l3 -2.500l1.500 2.500l2 -2l1 3l-3 1.500l-3.500 -0.500z" f={P.rot.licht} /><circle cx="26.500" cy="-24.500" r="1.500" fill={P.ocker.licht} />
        {[-12, -6, 0, 6].map((x, i) => <g key={x}><circle cx={x} cy="-34.800" r="2" fill={[P.rot.licht, N.weiss, P.ocker.licht][i % 3]} /><circle cx={x + 2.800} cy="-35.300" r="1.300" fill={P.gruen.licht} /></g>)}
        <Li d="M-39 -8L-46 -1M-39 -9L-50 -2" f={EISEN.licht} b={0.500} /><Fl d="M-49 -3h3.500v3h-3.500zM-54 -3.500h3.500v3.500h-3.500z" f={BLECH.licht} /><Fl d="M-49 -2h3.500v1h-3.500zM-54 -2.500h3.500v1h-3.500z" f={P.rot.licht} />
      </>,
      leute: heirat ? <>
        {/* Blumenbogen, Pfarrer, Paar, Gäste */}
        <Li d={`M-30 ${V}V-16Q-30 -32 -12 -32T6 -16V${V}`} f={BAMBUS.licht} b={1.600} />{reihe(13, (i) => { const w = Math.PI + (i * Math.PI) / 12; const [x, y] = [-12 + Math.cos(w) * 18, -15 + Math.sin(w) * 17]; return <g key={i}><circle cx={x} cy={y} r="2.600" fill={P.gruen.licht} /><circle cx={x + 0.800} cy={y - 0.600} r="1.700" fill={[P.rot.licht, N.weiss, P.ocker.licht][i % 3]} /></g> })}
        <Figur x={-12} y={V - 3} kleid={N.weiss} saat={1} haar="glatze" pose="offen" /><Fl d={`M-13.200 ${V - 23}h2.600v14h-2.600z`} f={P.ocker.licht} />
        <Figur x={-21} y={V} saat={1} kleid={N.weiss} haar="braut" pose="fleht" /><Figur x={-3} y={V} saat={0} hemd={anzug} hose={anzug} pose="fleht" spiegel />
        <Wechsel x={17} y={V} saat={3} p="hoch" q="hochB" mund haar="lang" spiegel /><Kind x={27} y={V + 1} saat={5} pose="winkt" spiegel /><g className="st-reis"><Fl d={reihe(16, (i) => re(-20 + ((i * 17) % 40), -24 + ((i * 11) % 26), 0.900, 1.300)).join('')} f={N.weiss} /></g>
      </> : drin ? null : l >= 3 ? <><Schimpft x={-22} saat={1} kleid={N.weiss} haar="braut" t={1} spiegel={false} /><Figur x={-5} y={V} saat={0} hemd={anzug} hose={anzug} beine="kniet" pose="fleht" spiegel /></> : <Zwei t={1} a={<Figur x={-20} y={V} saat={1} kleid={N.weiss} haar="braut" pose="huefte" />} b={<Figur x={-20} y={V} saat={1} kleid={N.weiss} haar="braut" pose="uhr" kopf={12} />} />,
      lampen: heirat ? [[-28, -14, 16], [-12, -31, 20], [4, -14, 16]] : undefined,
      mund: drin ? [-10, -40] : heirat ? [17, kopfhoehe()] : l >= 3 ? [-22, kopfhoehe()] : [-20, kopfhoehe()],
    }
  } },
  /** Dem Eisverkäufer schmilzt das Eis, am Ende verschenkt er es */
  eis: { l: -44, r: 40, h: 68, vorn: [37, -17], heck: [-40, -13], bild: ({ l, w, spaet, saat }) => {
    const schenkt = l >= 3 && !spaet
    return {
      wagen: <Eiswagen saat={saat} offen={!spaet} schmelz={Math.min(1, w / 4.500)} leer={l >= 2 && !spaet} schlafen={spaet}>{schenkt && <Insasse x={-14} y={-22.300} saat={saat} haar="hut" arm="winkt" />}</Eiswagen>,
      leute: <>{l === 1 && !spaet && <Uhr x={-28} saat={saat} haar="hut" />}{l === 2 && !spaet && <Zwei a={<Figur x={-27} y={V} saat={saat} haar="hut" pose="ratlos" mund />} b={<Figur x={-27} y={V} saat={saat} haar="hut" pose="huefte" kopf={16} />} />}{schenkt && <><Schildchen x={-36} y={V} b={24} t="FREE!" /><Kind x={-22} y={V} saat={2} pose="winkt" /><Kind x={-11} y={V + 1} saat={4} haar="zopf" pose="isst"><Eis x={5} y={-19} f={P.gruen.licht} /></Kind><Figur x={2} y={V} saat={6} haar="lang" pose="isst"><Eis x={5} y={-18} /></Figur>{l > 3 && <Figur x={24} y={V} saat={3} haar="kappe" pose="isst" spiegel><Eis x={5} y={-18} f={P.creme.licht} /></Figur>}</>}{spaet && <Zzz x={26} y={-42} />}</>,
      lampen: spaet && l > 2 ? [[-14, -36, 20]] : undefined,
      mund: l < 1 || spaet ? [22, -42] : schenkt ? [-14, -48] : [-27, kopfhoehe()],
    }
  } },
  /** Basketballteam im Van, das neben der Straße zu trainieren anfängt */
  team: { l: -66, r: 46, h: 46, vorn: [45, -18], heck: [-44, -21], bild: ({ l, spaet, saat }) => {
    const spielt = l >= 3 && !spaet
    const S = (p: FigurProps) => <Figur hemd={P.rot.grund} hose={N.weiss} nummer {...p} />
    return {
      wagen: <><Van saat={saat} farbe={N.weiss} schild="TIGERS" leer={spielt} schlafen={spaet} raus={l >= 1 && l < 3 && !spaet ? 'winkt' : undefined} />{l >= 3 && <><Li d="M-44 -40h-7M-44 -34l-7 -6" f={EISEN.schatten} b={1.400} /><Fl d="M-54 -54h3.500v19h-3.500z" f={N.weiss} /><Fl d="M-54 -46h1v7h-1z" f={P.rot.licht} /><Li d="M-54 -39h-9" f={P.terra.grund} b={1.500} /><Li d="M-62.500 -38.500l2 7M-59 -38.500l0.500 7M-54.500 -38.500l-2 7M-62 -35h7" f={N.weiss} b={0.500} /></>}</>,
      leute: spaet ? <Zzz x={-10} y={-52} /> : l === 2 ? <><S x={-20} y={V} saat={1} pose="zeigt" /><Ball x={-9.500} y={V - 6} /></> : spielt ? <><Wechsel x={-46} y={V} saat={0} hemd={P.rot.grund} hose={N.weiss} nummer p="hoch" q="ruft" mund spiegel /><Ball x={-57} y={-46} k="st-korb" /><S x={-26} y={V} saat={1} pose="offen" beine="geht" spiegel haar="zopf" /><Wechsel x={-7} y={V} saat={2} hemd={P.rot.grund} hose={N.weiss} nummer p="winkt" q="hoch" haar="kappe" spiegel t={1} />{l > 3 && <><Schildchen x={28} y={V} b={26} t="42 : 40" f={P.blau.grund} /><Kind x={13} y={V} saat={3} pose="hoch" mund spiegel /></>}</> : l === 1 ? <Uhr x={-24} saat={2} /> : null,
      mund: l === 1 ? [-24, kopfhoehe()] : l === 2 ? [-20, kopfhoehe()] : spielt ? [-26, kopfhoehe()] : [20, -45],
    }
  } },
  /** Zuckerrohr-Laster: Die Ladung wird weniger, weil alle daran kauen */
  rohr: { l: -78, r: 72, h: 68, vorn: [70, -20], heck: [-72, -13], bild: ({ l, w, spaet, saat }) => {
    const Rohr = ({ x, y, d = 60 }: { x: number; y: number; d?: number }) => <g transform={`translate(${x} ${y}) rotate(${d})`}><Fl d="M-1 -9h2v18h-2z" f={ROHR.licht} /><Fl d="M-1 -9h0.700v18h-0.700zM-1 -3h2v0.700h-2zM-1 3h2v0.700h-2z" f={ROHR.schatten} /></g>
    const kaut = (x: number, i: number, spiegel?: boolean, g?: number) => <Zwei t={i % 2} a={<Figur x={x} y={V} saat={saat + i} g={g} pose="isst" spiegel={spiegel} haar={(['kappe', 'lang', 'kurz', 'tuch'] as const)[i % 4]}><Rohr x={4.500} y={-18} /></Figur>} b={<Figur x={x} y={V} saat={saat + i} g={g} pose="traegt" spiegel={spiegel} haar={(['kappe', 'lang', 'kurz', 'tuch'] as const)[i % 4]}><Rohr x={6.500} y={-15} d={75} /></Figur>} />
    return {
      wagen: <Rohrlaster saat={saat} ladung={Math.max(0.130, 1 - Math.max(0, w - 0.800) / 9)} raus={!spaet && l === 2 ? 'faust' : undefined} schlafen={spaet} leer={l > 2 && !spaet} />,
      leute: spaet ? <Zzz x={56} y={-54} /> : <>{l === 1 && <Uhr x={44} saat={saat} haar="kappe" />}{l >= 2 && kaut(-40, 1)}{l >= 3 && <>{kaut(-22, 2, true)}{kaut(20, 3)}</>}{l >= 4 && <>{kaut(4, 5, true, 0.800)}{kaut(-58, 4, false, 0.800)}</>}{l >= 3 && <Fl d={reihe(14, (i) => re(-34 + (i * 13) % 42, V + 0.500 - (i % 3) * 0.900, 4.500, 1.100)).join('')} f={ROHR.licht} />}</>,
      mund: spaet || l === 2 || l === 0 ? [54, -50] : l === 1 ? [44, kopfhoehe()] : [-22, kopfhoehe()],
    }
  } },
  /** Anderer Jeepney: Die Fahrgäste steigen aus, irgendwann läuft Karaoke */
  karaoke: { l: -62, r: 60, h: 54, vorn: [58, -23], heck: [-59, -23], bild: ({ l, spaet }) => {
    const singt = l >= 4
    return {
      wagen: <AndererJeep saat={1} schlafen={spaet && !singt} raus={l === 2 && !spaet ? 'faust' : undefined} />,
      leute: singt ? <>
        <g transform={`translate(-44 ${V})`}><Fl d="M-9 0v-29h18v29z" f={P.rot.grund} /><Fl d="M-9 0v-29h3v29z" f={P.rot.schatten} /><Fl d="M-9 -29h18v1.200h-18z" f={P.rot.licht} /><Fl d="M-6.500 -26h13v9h-13z" f={P.petrol.licht} /><Fl d="M-6.500 -20q3 -3.500 6 -1t7 -2v6h-13z" f={P.ocker.licht} /><Li d="M-4 -18.500h8" f={N.weiss} b={1} /><circle cx="0" cy="-8" r="5" fill={N.dunkel} /><circle cx="0" cy="-8" r="2.600" fill={EISEN.licht} /></g>
        <Zwei a={<Figur x={-26} y={V} saat={3} haar="lang" pose="isst" mund neigung={-8} hemd={P.ocker.licht}><Fl d="M4 -20l3 -1.500l0.700 1.400l-2.800 1.600z" f={N.dunkel} /></Figur>} b={<Figur x={-26} y={V} saat={3} haar="lang" pose="faust" mund neigung={8} hemd={P.ocker.licht} />} />
        <Notenzeichen x={-15} y={-24} /><Notenzeichen x={-4} y={-32} />
        <Wechsel x={-4} y={V} saat={1} p="hoch" q="hochB" haar="kappe" spiegel t={1} /><Wechsel x={9} y={V} saat={5} p="hochB" q="hoch" haar="zopf" spiegel />{sitzend(25, 2, { spiegel: true, pose: 'ratlos' }, P.gruen.grund)}
      </> : spaet ? <Zzz x={-30} y={-58} /> : l === 3 ? <>{sitzend(-34, 2, { pose: 'uhr' })}<Figur x={-14} y={V} saat={4} haar="lang" pose="huefte" /><Schimpft x={6} saat={1} haar="kappe" /></> : l === 1 ? <Uhr x={-20} saat={3} haar="lang" /> : null,
      lampen: singt ? [[-44, -10, 26], [-26, -24, 14]] : undefined,
      mund: singt ? [-26, kopfhoehe()] : l === 3 ? [6, kopfhoehe()] : l === 1 ? [-20, kopfhoehe()] : [32, -48],
    }
  } },
  /** Reisebus: Alle hängen aus den Fenstern, später sitzen sie auf ihren Koffern */
  bus: { l: -77, r: 77, h: 64, vorn: [74, -17], heck: [-75, -20], bild: ({ l, spaet, saat }) => {
    const Koffer = ({ x, f }: { x: number; f: string }) => <g transform={`translate(${x} ${V})`}><Fl d="M-5.500 0v-9h11v9z" f={f} /><Fl d="M-5.500 0v-9h2v9z" f={ton(f, -0.100)} /><Li d="M-2 -9v-1.800h4v1.800M-2.500 -9v9M2.500 -9v9" f={HOLZ.dunkel} b={0.700} /></g>
    return {
      wagen: <><Bus saat={saat} viele={l >= 2 && !spaet} schlafen={spaet} raus={l >= 2 && !spaet ? 'ab' : undefined} />{l >= 4 && !spaet && <><Li d="M-66 -52Q-40 -45 -14 -52" f={N.weiss} b={0.700} /><Fl d="M-60 -50.500h8v9h-8zM-34 -47.500h9v8h-9z" f={P.rot.licht} /><Fl d="M-48 -48.500h10v7l-2 0v4h-6v-4h-2z" f={P.ocker.licht} /></>}</>,
      leute: spaet ? <Zzz x={10} y={-68} /> : l === 1 ? <Uhr x={52} saat={saat} haar="kappe" /> : l >= 3 ? <><Koffer x={-44} f={P.rot.grund} /><Figur x={-44} y={V + 0.500} saat={3} beine="sitzt" pose="ratlos" haar="lang" /><Koffer x={-26} f={P.petrol.grund} /><Figur x={-26} y={V + 0.500} saat={2} beine="sitzt" pose="isst" haar="kappe" />{l >= 4 && <><Kind x={-10} y={V} saat={5} pose="hoch" beine="springt" /><Li d={`M-14 ${V - 14}Q-10 ${V + 9} -6 ${V - 14}`} f={N.weiss} b={0.600} /></>}<Schimpft x={42} saat={saat + 1} haar="kappe" t={1} /></> : null,
      mund: l >= 3 && !spaet ? [42, kopfhoehe()] : l === 1 && !spaet ? [52, kopfhoehe()] : [6, -56],
    }
  } },
  /** Laster mit Plane: später hängt die Wäsche bis zum nächsten Laster */
  waesche: { l: -106, r: 55, h: 57, vorn: [53, -21], heck: [-54, -12], bild: ({ l, spaet, saat }) => ({
    wagen: <Kleinlaster saat={saat} farbe={P.blau.grund} plane={P.creme.schatten} schlafen={spaet} raus={l === 2 && !spaet ? 'faust' : undefined} leer={l > 2 && !spaet} />,
    leute: <>
      {l >= 3 ? <><Li d="M-53 -50Q-80 -41 -108 -47" f={N.weiss} b={0.900} />{([[-62, -47, 9, 13, P.rot.licht], [-74, -44.800, 10, 11, N.weiss], [-86, -44.300, 8, 14, P.ocker.licht], [-97, -45.300, 9, 10, P.blau.licht]] as const).map(([x, y, b, h, f], i) => <g key={x} className="weht"><Fl d={i % 2 ? `M${x} ${y}h${b}v${h}h${-b}z` : `M${x - 2.500} ${y}h${b + 5}l1 4.500l-3.200 0.800v${h - 5}h${-b}v${-h + 5}l-3.200 -0.800z`} f={f} /><Fl d={`M${x} ${y}h${b * 0.250}v${h}h${-b * 0.250}z`} f={ton(f, -0.080)} /></g>)}</> : <g transform="translate(-80 -3) scale(0.800)"><Krad f={P.gruen.schatten} saat={4} fahrer={l < 2 && !spaet} /></g>}
      {l >= 3 && !spaet && <Zwei a={<Figur x={-80} y={V} saat={1} haar="tuch" pose="hoch" />} b={<Figur x={-80} y={V} saat={1} haar="tuch" pose="traegt" />} />}{l >= 3 && <g transform={`translate(-93 ${V})`}><Fl d="M-6 -5.500h12l-1.500 5.500h-9z" f={P.petrol.licht} /><Fl d="M-6.500 -6.500h13v1.500h-13z" f={P.petrol.grund} /><Fl d="M-4.500 -6.500q2 -3.500 4.500 -1.500q2.500 -2 4.500 1.500z" f={N.weiss} /></g>}{l === 1 && !spaet && <Uhr x={20} saat={3} />}{spaet && <Zzz x={38} y={-54} />}
    </>,
    mund: l >= 3 && !spaet ? [-80, kopfhoehe()] : l === 1 && !spaet ? [20, kopfhoehe()] : [37, -50],
  }) },
  /** Auf der Ladefläche wird gekocht */
  koch: { l: -56, r: 55, h: 52, vorn: [53, -21], heck: [-54, -12], bild: ({ l, spaet, saat }) => {
    const kocht = l >= 4
    return {
      wagen: <Kleinlaster saat={saat} farbe={P.gruen.schatten} schlafen={spaet} leer={l > 2 && !spaet} raus={l === 2 && !spaet ? 'ab' : undefined}><g transform="translate(-51 -21)"><Saecke n={kocht ? 2 : 7} breit={14} /></g>{l === 3 && <Figur x={-6} y={-24} saat={saat} beine="sitzt" pose="ratlos" haar="hut" />}{kocht && <><Zwei a={<Figur x={-14} y={-21} saat={2} hemd={N.weiss} haar="tuch" pose="traegt" />} b={<Figur x={-14} y={-21} saat={2} hemd={N.weiss} haar="tuch" pose="zeigt" />} /><g transform="translate(2 -28)"><Fl d="M-6 0h12v5h-12z" f={EISEN.schatten} /><Fl d="M-4 1q2 -3 3 0q2 -4 3.500 0q1.500 -2 2 0v2h-8.500z" f={P.ocker.licht} /><Kochtopf /></g><Dampf x={2} y={-37} /></>}</Kleinlaster>,
      leute: <>{kocht && <><Schildchen x={-46} y={V} b={27} t="LUNCH" f={P.gruen.schatten} />{sitzend(-24, 5, { pose: 'isst', haar: 'lang' }, P.rot.grund)}{sitzend(-8, 3, { pose: 'isst', haar: 'kappe', spiegel: true }, P.ocker.grund)}<Figur x={12} y={V} saat={6} pose="winkt" spiegel /></>}{l === 1 && !spaet && <Uhr x={22} saat={saat} haar="hut" />}{spaet && !kocht && <Zzz x={38} y={-54} />}</>,
      lampen: kocht ? [[2, -30, 26], [-24, -16, 14]] : undefined,
      mund: kocht ? [-14, -48] : l === 1 && !spaet ? [22, kopfhoehe()] : l === 3 ? [-6, -52] : [37, -50],
    }
  } },
  /** Schachpartie auf der Kühlerhaube */
  schach: { l: -42, r: 58, h: 34, vorn: [40, -16], heck: [-39, -16], bild: ({ l, spaet, saat }) => {
    const spielt = l >= 3
    return {
      wagen: <><Auto saat={saat} farbe={P.ocker.grund} leer={spielt} schlafen={spaet} raus={l === 2 && !spaet ? 'faust' : undefined} />{spielt && <g transform="translate(29 -21.500)"><Fl d="M-7.500 0.500l1.500 -2h12.500l1.500 2z" f={HOLZ.schatten} /><Fl d="M-6 -1.500h12.500l0.700 1h-14z" f={N.weiss} /><Fl d="M-4.500 -1.500v-3.500h1.500v3.500zM3.500 -1.500v-4h1.500v4zM-1.500 -1.500v-2.500h1.300v2.500z" f={N.dunkel} /><Fl d="M1 -1.500v-3.500h1.400v3.500zM-3 -1.500v-2.500h1.200v2.500z" f={P.rot.grund} /></g>}</>,
      leute: spielt ? <><Zwei a={<Figur x={15} y={V} saat={saat} haar="hut" pose="uhr" kopf={14} />} b={<Figur x={15} y={V} saat={saat} haar="hut" pose="zeigt" kopf={14} />} /><Figur x={48} y={V - 2} saat={saat + 1} haar="glatze" pose="huefte" kopf={14} spiegel />{l >= 4 && <><Figur x={-4} y={V} saat={saat + 3} haar="kappe" pose="ruft" /><Figur x={-17} y={V} saat={saat + 5} haar="lang" pose="huefte" /></>}</> : l === 1 && !spaet ? <Uhr x={-20} saat={saat} haar="hut" t={1} /> : spaet ? <Zzz x={2} y={-38} /> : null,
      lampen: spielt ? [[31, -28, 18]] : undefined,
      mund: spielt ? [15, kopfhoehe()] : l === 1 && !spaet ? [-20, kopfhoehe()] : [8, -39],
    }
  } },
  /** Ein Hahn wohnt auf dem Autodach, der Besitzer bekommt ihn nicht herunter */
  dachhahn: { l: -42, r: 43, h: 36, vorn: [40, -16], heck: [-39, -16], bild: ({ l, spaet, saat }) => ({
    wagen: <><Auto saat={saat} farbe={P.blau.licht} kombi leer={l >= 3 && !spaet} schlafen={spaet} raus={l === 2 && !spaet ? 'faust' : undefined} />{l >= 2 && <Hahn x={-12} y={-33.500} g={1.150} kraeht={!spaet} />}{l >= 4 && <><g transform="translate(-27 -33.500) scale(0.900)"><Huhn f={N.weiss} /></g><g transform="translate(4 -33.500) scale(0.900)"><Huhn f={P.terra.licht} spiegel /></g></>}</>,
    leute: spaet ? <Zzz x={4} y={-38} /> : l === 1 ? <Uhr x={18} saat={saat} /> : l >= 3 ? <><Wechsel x={-26} y={V} saat={saat} p="hoch" q="faust" mund /><Kind x={14} y={V} saat={3} pose="zeigt" spiegel haar="zopf" /></> : null,
    mund: l >= 3 && !spaet ? [-26, kopfhoehe()] : l === 1 && !spaet ? [18, kopfhoehe()] : [8, -39],
  }) },
  /** Pick-up mit Ziegen: Eine steht irgendwann auf dem Dach */
  ziegen: { l: -48, r: 48, h: 40, vorn: [46, -19], heck: [-45, -19], bild: ({ l, spaet, saat }) => ({
    wagen: <><Pickup saat={saat} farbe={P.rot.grund} leer={l >= 3 && !spaet} schlafen={spaet} raus={l === 2 && !spaet ? 'faust' : undefined}><g transform="translate(-34 -17)"><Ziege /></g>{l < 3 && <g transform="translate(-17 -17)"><Ziege spiegel /></g>}<Li d="M-43 -17v-17M-8 -17v-17M-43 -31h35" f={BAMBUS.schatten} b={1.100} /></Pickup>{l >= 3 && <g transform="translate(5 -39)"><Ziege /></g>}</>,
    leute: spaet ? <Zzz x={16} y={-44} /> : l === 1 ? <Uhr x={-24} saat={saat} haar="hut" /> : l >= 3 ? <><Wechsel x={26} y={V} saat={saat} p="fleht" q="hoch" haar="hut" spiegel mund />{l >= 4 && <g transform={`translate(-22 ${V})`}><Ziege spiegel /></g>}</> : null,
    mund: l >= 3 && !spaet ? [26, kopfhoehe()] : l === 1 && !spaet ? [-24, kopfhoehe()] : [16, -45],
  }) },
  /** Pick-up mit Melonen: verkauft sie gleich ab Ladefläche */
  melonen: { l: -48, r: 48, h: 40, vorn: [46, -19], heck: [-45, -19], bild: ({ l, spaet, saat }) => ({
    wagen: <Pickup saat={saat} farbe={P.petrol.licht} leer={l >= 3 && !spaet} schlafen={spaet} raus={l === 2 && !spaet ? 'faust' : undefined}>{l < 5 && <g transform="translate(-43 -17)"><Melonen /></g>}</Pickup>,
    leute: spaet ? <Zzz x={16} y={-44} /> : l === 1 ? <Uhr x={14} saat={saat} haar="kappe" /> : l >= 3 ? <><Schildchen x={-40} y={V} b={28} t="MELON" f={P.gruen.schatten} /><Figur x={-20} y={V} saat={saat} haar="hut" pose="traegt"><circle cx="7" cy="-15" r="3.700" fill={P.gruen.schatten} /></Figur><Figur x={0} y={V} saat={4} haar="lang" pose="isst" spiegel><Fl d="M3 -20q1 4 5 3.500l-1 -4z" f={P.rot.licht} /></Figur></> : null,
    mund: l >= 3 && !spaet ? [-20, kopfhoehe()] : l === 1 && !spaet ? [14, kopfhoehe()] : [16, -45],
  }) },
  /** Zwei Fahrer streiten, wer schuld ist; später schläft einer mit den Füßen aus dem Fenster */
  streit: { l: -42, r: 43, h: 34, vorn: [40, -16], heck: [-39, -16], bild: ({ l, spaet, saat }) => ({
    wagen: <><Auto saat={saat} farbe={P.gruen.schatten} schlafen={spaet} raus={l === 2 && !spaet ? 'faust' : undefined} leer={l >= 3} />{(l >= 4 || (spaet && l >= 3)) && <><Fl d="M-1 -26h9v3.600h-9z" f={P.blau.schatten} /><Fl d="M7 -28.500l3.500 -1l0.600 6.500l-3.600 0.500z" f={HAUT[1]} /></>}</>,
    leute: spaet ? <Zzz x={6} y={-36} /> : l === 1 ? <Uhr x={-16} saat={saat} t={1} /> : l >= 3 ? <><Wechsel x={-24} y={V} saat={saat + 1} p="faust" q="zeigt" mund neigung={4} /><Wechsel x={-7} y={V} saat={saat + 3} p="zeigt" q="ratlos" mund neigung={4} spiegel haar="kappe" t={1} />{l >= 4 && sitzend(22, saat + 4, { pose: 'isst', spiegel: true }, P.gruen.grund)}</> : l === 2 ? <Hupen x={45} y={-20} /> : null,
    mund: l >= 3 && !spaet ? [-24, kopfhoehe()] : l === 1 && !spaet ? [-16, kopfhoehe()] : [8, -39],
  }) },
  /** Fahrgäste aus dem Express-Van tanzen Zumba */
  zumba: { l: -47, r: 47, h: 46, vorn: [45, -18], heck: [-44, -21], bild: ({ l, spaet, saat }) => ({
    wagen: <Van saat={saat} farbe={P.blau.licht} schild="EXPRESS" schlafen={spaet} leer={l >= 4 && !spaet} raus={l >= 2 && !spaet && l < 4 ? 'faust' : undefined} />,
    leute: spaet ? <Zzz x={-4} y={-52} /> : l === 1 ? <Uhr x={-24} saat={saat} haar="lang" /> : l === 3 ? <><Schimpft x={-26} saat={4} haar="lang" /><Figur x={-10} y={V} saat={1} pose="ratlos" haar="kappe" /></> : l >= 4 ? <>{[-30, -12, 6].map((x, i) => <Wechsel key={x} x={x} y={V} saat={i * 2 + 1} p="hoch" q="offen" beine={i === 1 ? 'springt' : 'steht'} haar={(['zopf', 'tuch', 'lang'] as const)[i]} />)}<Notenzeichen x={20} y={-10} /><g transform={`translate(24 ${V})`}><Fl d="M-6 0v-8h13v8z" f={N.dunkel} /><circle cx="-2.500" cy="-4" r="2.500" fill={EISEN.licht} /><circle cx="3.500" cy="-4" r="2.500" fill={EISEN.licht} /></g></> : null,
    mund: l >= 4 && !spaet ? [-30, kopfhoehe()] : l === 3 && !spaet ? [-26, kopfhoehe()] : l === 1 && !spaet ? [-24, kopfhoehe()] : [20, -46],
  }) },
  /** Wasserlieferung: verkauft kaltes Wasser an die Wartenden */
  wasser: { l: -56, r: 55, h: 50, vorn: [53, -21], heck: [-54, -12], bild: ({ l, spaet, saat }) => ({
    wagen: <Kleinlaster saat={saat} farbe={P.petrol.licht} schlafen={spaet} leer={l > 2 && !spaet} raus={l === 2 && !spaet ? 'faust' : undefined}><g transform="translate(-51 -21)"><Kanister n={Math.max(3, 7 - Math.max(0, l - 2))} /></g><g transform="translate(-47 -33)"><Kanister n={Math.max(0, 6 - l)} /></g></Kleinlaster>,
    leute: spaet ? <Zzz x={38} y={-54} /> : l === 1 ? <Uhr x={18} saat={saat} haar="kappe" /> : l >= 3 ? <><Schildchen x={-42} y={V} b={27} t="WATER" f={P.blau.grund} /><Figur x={-22} y={V} saat={saat} haar="kappe" pose="traegt"><g transform="translate(5 -9) scale(0.700)"><Kanister n={1} /></g></Figur><Figur x={-2} y={V} saat={5} haar="lang" pose="isst" spiegel /><Kind x={9} y={V} saat={2} pose="winkt" spiegel /></> : null,
    mund: l >= 3 && !spaet ? [-22, kopfhoehe()] : l === 1 && !spaet ? [18, kopfhoehe()] : [37, -50],
  }) },
  /** Friseur am Straßenrand: Zeit genug für einen Haarschnitt */
  friseur: { l: -42, r: 43, h: 34, vorn: [40, -16], heck: [-39, -16], bild: ({ l, spaet, saat }) => ({
    wagen: <Auto saat={saat} farbe={P.terra.licht} kombi schlafen={spaet} leer={l >= 3 && !spaet} raus={l === 2 && !spaet ? 'ab' : undefined} />,
    leute: spaet ? <Zzz x={4} y={-38} /> : l === 1 ? <Uhr x={-22} saat={saat} haar="lang" /> : l === 3 ? <Zwei a={<Figur x={-20} y={V} saat={saat} haar="lang" pose="ruft" mund />} b={<Figur x={-20} y={V} saat={saat} haar="lang" pose="huefte" />} /> : l >= 4 ? <><Schildchen x={-34} y={V} b={31} t="BARBER" f={P.blau.grund} />{sitzend(-4, saat + 1, { hemd: N.weiss, pose: 'haengt' }, P.rot.grund)}<Zwei a={<Figur x={-14} y={V - 2} saat={saat} haar="lang" pose="uhr" />} b={<Figur x={-14} y={V - 2} saat={saat} haar="lang" pose="zeigt" />} />{sitzend(18, saat + 3, { pose: 'uhr', haar: 'kappe', spiegel: true }, P.gruen.grund)}</> : null,
    mund: l >= 3 && !spaet ? [l >= 4 ? -14 : -20, kopfhoehe()] : l === 1 && !spaet ? [-22, kopfhoehe()] : [8, -39],
  }) },
  /** Zweiter fremder Jeepney: Kartenrunde, Hängematte zwischen den Pfosten */
  karten: { l: -62, r: 60, h: 54, vorn: [58, -23], heck: [-59, -23], bild: ({ l, spaet }) => ({
    wagen: <AndererJeep saat={0} schlafen={spaet} raus={l === 2 && !spaet ? 'winkt' : undefined} leer={l >= 4 && !spaet} />,
    leute: spaet ? <Zzz x={-30} y={-58} /> : l === 1 ? <Uhr x={12} saat={0} haar="kappe" /> : l >= 3 ? <>{sitzend(-30, 1, { pose: 'uhr' })}{sitzend(-6, 4, { pose: 'uhr', spiegel: true, haar: 'lang' }, P.rot.grund)}<Fl d={`M-24 ${V - 11}h13v1.800h-13zM-22 ${V - 9}h1.500v9h-1.500zM-14.500 ${V - 9}h1.500v9h-1.500z`} f={HOLZ.licht} /><Fl d={`M-22 ${V - 12.200}h3v1.300h-3zM-17 ${V - 12.200}h3v1.300h-3z`} f={N.weiss} />{l >= 4 && <Figur x={12} y={V} saat={5} pose="huefte" haar="hut" spiegel />}</> : null,
    mund: l >= 3 && !spaet ? [-30, kopfhoehe() + 1] : l === 1 && !spaet ? [12, kopfhoehe()] : [32, -48],
  }) },
  /** Paar auf dem Motorrad */
  paar: { l: -20, r: 24, h: 35, vorn: [15, -17], heck: [-18, -14], bild: ({ l, spaet, saat }) => ({
    wagen: <g transform="scale(0.850)"><path d="M-22 0.600q20 -2.400 44 0l-6 2.600h-32z" fill="#2c3a3a" opacity="0.26" /><Krad f={P.rot.grund} saat={saat} fahrer={l < 1 || spaet} /></g>,
    leute: spaet ? <Zzz x={2} y={-38} /> : l >= 1 ? <><Uhr x={-10} saat={saat} haar="kappe" /><Schimpft x={12} saat={saat + 4} haar="zopf" t={1} spiegel={l > 3} /></> : null,
    mund: l >= 1 && !spaet ? [12, kopfhoehe()] : [0, -38],
  }) },
  /** Brötchenverkäufer mit dem Fahrrad */
  rad: { l: -20, r: 24, h: 34, vorn: [12, -16], heck: [-14, -10], bild: ({ l, saat }) => ({
    wagen: <g transform="scale(0.900)"><FahrradFahrt f={P.blau.grund} saat={saat} /></g>,
    leute: l >= 2 ? <Kind x={18} y={V} saat={saat + 1} pose="fleht" spiegel /> : null,
    mund: [0, -38],
  }) },
  /** Fischbällchen: kommt erst, wenn der Stau zum Dorf wird */
  karren: { l: -26, r: 26, h: 56, vorn: [0, 0], heck: [0, 0], bild: ({ saat, spaet }) => ({ wagen: <Karren saat={saat} />, leute: <Figur x={-24} y={6} saat={saat + 2} haar="lang" pose="isst" />, lampen: spaet ? [[-5, -39, 20]] : undefined, mund: [15, -26] }) },
} satisfies Record<string, Rolle>
export type RollenName = keyof typeof ROLLEN

/** Kleine neue Szenen ab zwei Wochen, stehen vor einem Fahrzeug am Straßenrand */
export const SPAETE_SZENEN: ReactNode[] = [
  // Gemüsebeet in alten Reifen
  <g key="beet">{[-14, 2, 18].map((x, i) => <g key={x} transform={`translate(${x} ${V})`}><Fl d="M-6.500 0q-1 -5 2 -5.500h9q3 0.500 2 5.500z" f={N.dunkel} /><Fl d="M-5 -5.500h10v1.200h-10z" f={HOLZ.schatten} /><Fl d="M-3.500 -5q-2 -5 -3 -5.500q3.500 0 3.900 3q0.300 -5 2.100 -6.500q1.700 2 1.500 6q1.500 -3 4 -2.500q-1.500 1 -2.500 5.500z" f={P.gruen.licht} />{i === 1 && <><circle cx="-2" cy="-9" r="1.300" fill={P.rot.licht} /><circle cx="2.500" cy="-10.500" r="1.300" fill={P.rot.licht} /></>}</g>)}</g>,
  // Geburtstag mit Torte
  <g key="torte"><Fl d={`M-9 ${V - 10}h20v1.800h-20zM-7 ${V - 8.500}h1.600v8.500h-1.600zM7.500 ${V - 8.500}h1.600v8.500h-1.600z`} f={HOLZ.licht} /><Fl d={`M-4 ${V - 16}h10v6h-10z`} f={N.weiss} /><Fl d={`M-4 ${V - 16}h10v1.800h-10z`} f={P.rot.licht} /><Fl d={`M-2 ${V - 19}h0.900v3h-0.900zM0.700 ${V - 19}h0.900v3h-0.900zM3.500 ${V - 19}h0.900v3h-0.900z`} f={P.blau.licht} /><Fl d={`M-2.200 ${V - 21}l0.700 -1.500l0.700 1.500zM0.500 ${V - 21}l0.700 -1.500l0.700 1.500zM3.300 ${V - 21}l0.700 -1.500l0.700 1.500z`} f={LAMPE} /><Kind x={-15} y={V} saat={2} pose="hoch" mund /><Figur x={18} y={V} saat={4} pose="hoch" mund spiegel /></g>,
  // Freiluftschule
  <g key="schule"><Li d={`M-16 ${V}l4 -26M2 ${V}l-4 -26`} f={HOLZ.schatten} b={1.300} /><Fl d={`M-19 ${V - 29}h24v16h-24z`} f={HOLZ.licht} /><Fl d={`M-17.500 ${V - 27.500}h21v13h-21z`} f={P.gruen.schatten} /><text x="-7" y={V - 18.500} textAnchor="middle" fontSize="7" className="laden-schrift" fill={N.weiss}>1+1=2</text><Kind x={13} y={V} saat={1} pose="winkt" spiegel /><Kind x={22} y={V} saat={3} haar="zopf" pose="huefte" spiegel /></g>,
  // Katzenfamilie auf einer Kiste
  <g key="katzen"><Fl d={`M-10 ${V}v-8h20v8z`} f={HOLZ.licht} /><Fl d={`M-10 ${V}v-8h4v8zM-10 ${V - 4}h20v0.900h-20z`} f={HOLZ.schatten} />{[-4, 5].map((x, i) => <g key={x} transform={`translate(${x} ${V - 8}) scale(${i ? 0.700 : 1})`}><Fl d="M-4 0q-0.500 -5.500 3 -6.500l0 -4l1.700 1.500h1.500l1.700 -1.500q1.200 4.500 -0.500 6.500q1 2 0.600 4z" f={i ? P.ocker.grund : N.dunkel} /><Li d="M-3.500 -0.500q-4 0 -3.500 -4" f={i ? P.ocker.grund : N.dunkel} b={1.200} rund /></g>)}</g>,
  // Angler im Gully
  <g key="angler"><Hocker x={-8} y={V} f={P.gruen.grund} /><Figur x={-7.500} y={V - 0.500} saat={1} beine="sitzt" pose="traegt" haar="hut" /><Li d={`M0 ${V - 15}L18 ${V - 27}V${V - 1}`} f={BAMBUS.licht} b={0.900} /><ellipse cx="18" cy={V + 0.500} rx="7" ry="1.900" fill={N.dunkel} /></g>,
]
