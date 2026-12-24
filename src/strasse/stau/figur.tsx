// Leute im Stau: gleiche Maße und Farben wie `Mensch`, aber mit frei beweglichen Armen, damit man Gesten auch klein erkennt.
import type { ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { BAMBUS, EISEN, Fl, HOLZ, Li, z } from '../bauten/teile'

export const HAUT = ['#a4704e', '#8a5a3e', '#b98560']
export const HAAR = '#2b211d'
export const HEMDEN = [P.rot.licht, P.ocker.licht, P.petrol.licht, P.blau.licht, N.weiss, P.terra.licht, P.gruen.licht]
export const HOSEN = [P.blau.schatten, P.holz.schatten, P.petrol.schatten]
export const hemd = (i: number) => HEMDEN[((i % 7) + 7) % 7]
export const hose = (i: number) => HOSEN[((i % 3) + 3) % 3]

/** Winkel je Arm: Oberarm, Unterarm; 0 = hängt, 90 = nach vorn (rechts), 180 = nach oben, negativ = nach hinten */
type Arm = [number, number]
const ARME = {
  haengt: [[-6, 0], [6, 4]],
  huefte: [[-48, 42], [48, -42]],
  uhr: [[-6, 0], [28, 128]],
  faust: [[-40, 40], [128, 186]],
  faustB: [[-40, 40], [108, 158]],
  hoch: [[-150, -172], [150, 172]],
  hochB: [[-128, -160], [128, 160]],
  zeigt: [[-42, 40], [84, 92]],
  ruft: [[62, 148], [70, 152]],
  ratlos: [[-34, -112], [34, 112]],
  traegt: [[48, 88], [52, 90]],
  isst: [[-6, 0], [40, 158]],
  winkt: [[-8, 0], [142, 170]],
  winktB: [[-8, 0], [142, 206]],
  stop: [[-8, 0], [96, 178]],
  weiter: [[-20, -10], [70, 130]],
  weiterB: [[-20, -10], [96, 100]],
  fleht: [[58, 118], [64, 122]],
  offen: [[-80, -100], [80, 100]],
} satisfies Record<string, [Arm, Arm]>
export type Pose = keyof typeof ARME
export type Haar = 'kurz' | 'lang' | 'zopf' | 'kappe' | 'hut' | 'oma' | 'braut' | 'polizei' | 'glatze' | 'tuch'
export interface FigurProps {
  x?: number; y?: number; g?: number; spiegel?: boolean; saat?: number
  hemd?: string; hose?: string
  pose?: Pose
  beine?: 'steht' | 'geht' | 'sitzt' | 'springt' | 'kniet'
  haar?: Haar
  /** langes Kleid in dieser Farbe statt Hose */
  kleid?: string
  mund?: boolean
  neigung?: number
  kopf?: number
  nummer?: boolean; schlaeft?: boolean
  halb?: boolean
  children?: ReactNode
}
const arm = (x: number, y: number, [o, u]: Arm) => {
  const r = Math.PI / 180
  const [ex, ey] = [x + Math.sin(o * r) * 4.1, y + Math.cos(o * r) * 4.1]
  return { ex, ey, hx: ex + Math.sin(u * r) * 4.2, hy: ey + Math.cos(u * r) * 4.2 }
}
/** Hand der Pose, um etwas hineinzulegen: [x, y] im Maß der Figur */
export const hand = (pose: Pose, seite: 0 | 1 = 1): [number, number] => {
  const a = arm(seite ? 2.2 : -2.2, -17, ARME[pose][seite] as Arm)
  return [a.hx, a.hy]
}

export function Figur({ x = 0, y = 0, g = 1.12, spiegel, saat = 0, hemd: h = hemd(saat), hose: ho = hose(saat), pose = 'haengt', beine = 'steht', haar = 'kurz', kleid, mund, neigung = 0, kopf = 0, nummer, schlaeft, halb, children }: FigurProps) {
  const haut = HAUT[saat % 3]
  const hs = ton(haut, -0.09)
  const s = ton(kleid ?? h, -0.1, 1.05)
  const [l, r] = ARME[pose]
  const [al, ar] = [arm(-2.2, -17, l as Arm), arm(2.2, -17, r as Arm)]
  const tief = beine === 'sitzt' ? 0 : beine === 'kniet' ? 5 : 0
  const Arm_ = ({ a, x0, hinten }: { a: typeof al; x0: number; hinten?: boolean }) => (
    <>
      <Li d={`M${z(x0)} -17L${z(a.ex)} ${z(a.ey)}L${z(a.hx)} ${z(a.hy)}`} f={hinten ? hs : haut} b={1.75} rund />
      <Li d={`M${z(x0)} -17L${z(x0 + (a.ex - x0) * 0.72)} ${z(-17 + (a.ey + 17) * 0.72)}`} f={hinten ? s : ton(kleid ?? h, 0.05)} b={2.5} rund />
    </>
  )
  return (
    <g className="person" data-fuss={halb || beine === 'sitzt' || beine === 'springt' ? undefined : 'Figur'} transform={`translate(${x} ${y}) scale(${spiegel ? -g : g} ${g})`}>
      {beine !== 'sitzt' && !halb && <path d="M-7.4 0.900q5 -1.700 10.600 -0.300q-4.600 1.700 -10.600 0.300z" fill="#2c3440" opacity="0.26" />}
      <g transform={beine === 'springt' ? 'translate(0 -5)' : tief ? `translate(0 ${tief})` : undefined}>
        {halb || kleid ? null : beine === 'sitzt' ? <><Fl d="M-2.800 -10.200h6.600q1.200 0.200 1.100 1.600l-0.300 7h-1.900l-0.500 -5.600h-5z" f={ho} /><Fl d="M2.500 -1.800h3.400v1.400h-3.400z" f={HOLZ.schatten} /></>
          : beine === 'geht' ? <><Fl d="M-2.400 -11h3.400l-1 5.600l-2.800 5l-1.700 -0.800l1.700 -4.600z" f={ton(ho, -0.07)} /><Fl d="M-1.600 -11h4.200l0.700 4.600l1 5.600h-1.900l-1.600 -5.400z" f={ho} /><Fl d="M2.300 -1.200h2.900q0.400 0.900 0 1.200h-2.900zM-5 -1.300l2 0.900l-0.300 0.800l-2.200 -0.900z" f={HOLZ.tief} /></>
          : beine === 'springt' ? <><Fl d="M-2.600 -11h2.600l-1.400 5l-3.200 3.400l-1.400 -1.400l2.400 -3z" f={ton(ho, -0.07)} /><Fl d="M0 -11h2.600l1.600 5l3 2.800l-1.300 1.500l-3.600 -3.300z" f={ho} /></>
          : beine === 'kniet' ? <><Fl d="M-2.600 -11h3l-0.400 6h-6v-1.900h3.400z" f={ton(ho, -0.07)} /><Fl d="M-0.500 -11h3.100l2 1.200v4.800h-1.900l-0.200 -3h-3z" f={ho} /></>
          : <><Fl d="M-2.600 -11h5.200l-0.300 10.200h-1.900l-0.400 -7.400l-0.500 7.400h-1.900z" f={ho} /><Fl d="M-2.600 -11h1.700l-0.500 10.200h-1z" f={ton(ho, -0.07)} /><Fl d="M-2.700 -1h2.300v1h-2.600zM0.300 -1h2.300l0.300 1h-2.600z" f={HOLZ.tief} /></>}
        <g transform={neigung ? `rotate(${neigung} 0 -11)` : undefined}>
          <Arm_ a={al} x0={-2.2} hinten />
          {kleid && !halb && (beine === 'sitzt' ? <Fl d="M-3 -11h6q2.500 0.500 2.600 3l0.800 7h-5l-0.600 -4h-3.800z" f={kleid} /> : <><Fl d="M-2.700 -12h5.400q2.400 6 3.800 11.800q-6.500 1.600 -13 0q1.400 -6 3.800 -11.800z" f={kleid} /><Fl d="M-2.700 -12h1.900q-2 6 -2.500 12.400l-3.200 -0.600q1.400 -6 3.800 -11.800z" f={s} /></>)}
          <Fl d="M-3 -10.600q-0.500 -5 0.400 -6.900q0.900 -1.300 2.600 -1.300t2.600 1.300q0.900 1.900 0.400 6.900z" f={kleid ?? h} />
          <Fl d="M-3 -10.600q-0.500 -5 0.400 -6.900q0.500 -0.800 1.200 -1.100q-0.800 3 -0.200 8z" f={s} />
          {nummer && <Fl d="M-0.600 -16.200h2v0.900l-1.100 2.600h-1l1 -2.400h-0.900z" f={N.weiss} />}
          <Fl d="M-0.800 -19.600h1.800v1.800h-1.800z" f={hs} />
          <g transform={kopf ? `rotate(${kopf} 0 -19)` : undefined}><Kopf haut={haut} hs={hs} haar={haar} saat={saat} mund={mund} schlaeft={schlaeft} /></g>
          <Arm_ a={ar} x0={2.2} />
          {children}
        </g>
      </g>
    </g>
  )
}

/** Kopf im Maß der Figur: Mitte (0.2, -21.4), Blick nach rechts */
export function Kopf({ haut, hs = ton(haut, -0.09), haar, saat = 0, mund, schlaeft }: { haut: string; hs?: string; haar: Haar; saat?: number; mund?: boolean; schlaeft?: boolean }) {
  const f = haar === 'oma' ? mische(N.betonS, N.weiss, 0.35) : HAAR
  return (
    <g>
      <circle cx="0.200" cy="-21.400" r="2.700" fill={haut} />
      <path d="M-2.100 -20.200a2.600 2.600 0 0 1 0.400 -3l1.400 0.400q-0.800 1.600 0 4.400a2.600 2.600 0 0 1 -1.800 -1.800z" fill={hs} />
      {schlaeft ? <Li d="M1.100 -21.200q0.500 0.500 1.100 0" f={HAAR} b={0.400} /> : <circle cx="1.700" cy="-21.500" r="0.360" fill={HAAR} />}
      {mund && <ellipse cx="1.900" cy="-19.900" rx="0.750" ry="0.850" fill="#4a1f1f" />}
      {haar === 'kappe' ? <><Fl d="M-2.700 -21.800q0 -3.300 2.900 -3.300t2.700 2.900h1.600v0.800h-4.600z" f={hemd(saat + 4)} /><Fl d="M-2.700 -21.800q0 -3.300 2.900 -3.300q-1.600 1 -1.600 3.200z" f={ton(hemd(saat + 4), -0.1)} /></>
        : haar === 'polizei' ? <><Fl d="M-3.400 -23.200q0.400 -3 3.800 -3t4 2.600l-0.600 0.800h-6.800z" f={P.blau.schatten} /><Fl d="M-2.800 -23.200h6.300l1.300 1.100h-3.300l-0.300 -0.400h-4z" f={N.dunkel} /><circle cx="1.800" cy="-24.300" r="0.700" fill={P.ocker.licht} /></>
        : haar === 'hut' ? <><Fl d="M-5 -22.400q5 -1.600 10.200 0l-0.400 0.900q-4.800 -1 -9.400 0zM-2.400 -22.800q0.200 -3 2.600 -3t2.600 3z" f={P.ocker.licht} /><Fl d="M-5 -22.400q2 -0.800 3.600 -0.900l0.300 1.200q-2 0 -3.500 0.400zM-2.400 -22.800q0.200 -2.400 1.600 -2.900l-0.200 2.800z" f={P.ocker.schatten} /></>
        : haar === 'glatze' ? <path d="M-2.500 -20.800q-0.300 -1.500 0.300 -2.300l1 0.300q-0.200 1.300 -0.900 2.300z" fill={f} />
        : <>
          <path d={haar === 'lang' || haar === 'braut' ? 'M-3 -17.400q-0.600 -3 0 -5q0.600 -2.500 3.200 -2.500t2.900 2.500q-2 0 -3.700 -0.600q-0.400 2.600 -0.600 5.600z' : 'M-2.700 -20.600q-0.500 -4.300 2.900 -4.300t2.900 2.900q-1.600 -1 -3.900 -0.600q-0.400 1.400 -1.900 2z'} fill={f} />
          {haar === 'zopf' && <path d="M-2.400 -22.600q-3 0.200 -2.600 4.400q1.800 -0.600 2.400 -2.800z" fill={f} />}
          {haar === 'oma' && <circle cx="-2.900" cy="-22.900" r="1.500" fill={f} />}
          {haar === 'tuch' && <Fl d="M-2.900 -22.300q3 -1.400 5.900 0l-0.100 1q-2.900 -1.200 -5.700 0l-1.600 1.600l0.200 -2.200z" f={P.rot.licht} />}
          {haar === 'braut' && <><Fl d="M-1.800 -24.600q-4.200 1.500 -5 12.600q3 1.200 4.600 0.200q-0.800 -7 1.500 -11.800z" f={N.weiss} o={0.92} /><Fl d="M-2 -24.900q2.200 -1.500 4.200 0.200l-0.400 1q-1.800 -1 -3.600 0z" f={P.rot.licht} /></>}
        </>}
    </g>
  )
}

/* ---------------- Dinge in der Hand und daneben ---------------- */

export const Schirm = ({ x, y, f = P.rot.licht, zu, winkel = 0 }: { x: number; y: number; f?: string; zu?: boolean; winkel?: number }) => (
  <g transform={`translate(${z(x)} ${z(y)}) rotate(${winkel})`}>
    {zu ? <><Li d="M0 2.500v-15" f={HOLZ.schatten} b={0.8} /><Fl d="M-1.300 -2l0.900 -9.500h0.800l0.900 9.500z" f={f} /><Fl d="M-1.300 -2l0.900 -9.500h0.300l-0.200 9.500z" f={ton(f, -0.1)} /></>
      : <><Li d="M0 2v-14" f={HOLZ.schatten} b={0.7} /><Fl d="M-9 -10.500q1.800 -5.800 9 -6.200q7.200 0.400 9 6.200q-2.200 -1.300 -4.500 0q-2.200 -1.300 -4.500 0q-2.300 -1.300 -4.500 0q-2.300 -1.300 -4.500 0z" f={f} /><Fl d="M-9 -10.500q1.800 -5.800 9 -6.200q-3.800 2 -4.500 6.200q-2.300 -1.300 -4.500 0z" f={ton(f, -0.1)} /></>}
  </g>
)
export const Korb = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${z(x)} ${z(y)})`}><Li d="M-3.200 0q3.200 -5 6.400 0" f={BAMBUS.schatten} b={0.8} /><Fl d="M-4 0h8l-1 4.800h-6z" f={BAMBUS.grund} /><Fl d="M-4 0h2.600l0.300 4.800h-1.900zM-4 0h8v0.900h-8z" f={BAMBUS.schatten} /><Fl d="M-3 0q0.500 -2.400 2 -1.700q1.200 -1.600 2.300 0q1.400 -0.600 2 1.700z" f={P.gruen.licht} /></g>
export const Hocker = ({ x, y = 0, f = P.rot.grund }: { x: number; y?: number; f?: string }) => <g transform={`translate(${x} ${y})`}><Fl d="M-4 0l0.900 -8h6.200l0.900 8h-1.700l-0.600 -5.500h-3.400l-0.600 5.500z" f={ton(f, -0.1)} /><Fl d="M-4.300 -9.300h8.600l-0.500 2h-7.600z" f={ton(f, 0.07)} /></g>
/** Eis in der Waffel */
export const Eis = ({ x, y, g = 1, f = P.rot.licht }: { x: number; y: number; g?: number; f?: string }) => <g transform={`translate(${z(x)} ${z(y)}) scale(${g})`}><Fl d="M-1.500 -1.500h3l-1.500 4.500z" f={P.ocker.grund} /><circle cy="-2.600" r="1.900" fill={f} /><circle cx="0.600" cy="-3.100" r="0.700" fill={N.weiss} opacity="0.7" /></g>
/** Hahn im Maß 1: Füße bei y = 0, Blick nach rechts */
export const Hahn = ({ x = 0, y = 0, g = 1, spiegel, kraeht }: { x?: number; y?: number; g?: number; spiegel?: boolean; kraeht?: boolean }) => (
  <g transform={`translate(${z(x)} ${z(y)}) scale(${spiegel ? -g : g} ${g})`}>
    <Li d="M-0.500 0v-3.200M1.500 0v-3.200" f={P.ocker.grund} b={0.7} />
    <Fl d="M-3 -5q-5.500 -1 -6.300 -6.500q2.600 0.600 3.700 2.500q-0.600 -3 1 -5q1.700 2.200 2.600 5.500z" f={P.petrol.schatten} /><Fl d="M-3.500 -6q-3.600 -2 -4.200 -5q2 1 2.800 2.500z" f={P.petrol.licht} />
    <Fl d={kraeht ? 'M-4.500 -5q0.300 -4 4 -4.200q2 -0.200 2.600 -3l0.500 -4.500q1.800 -1.200 2.900 0.500l-0.200 4q-0.300 6.500 -3.600 8.700q-3.800 1.500 -6.200 -1.500z' : 'M-4.500 -5q0.300 -4 4 -4.200q2 -0.200 2.900 -2.500l0.800 -2.800q1.800 -1.200 2.900 0.500l0.200 2.500q-0.300 6 -4 7.700q-4.400 1.800 -6.800 -1.200z'} f={P.terra.grund} />
    <Fl d={kraeht ? 'M2.100 -12.200l0.500 -4.500q1.800 -1.200 2.900 0.500l-0.200 4q-0.200 2.500 -0.900 4.200q-2 -1 -2.300 -4.200z' : 'M2.400 -11.700l0.800 -2.800q1.800 -1.200 2.900 0.500l0.200 2.500q-0.200 2 -0.900 3.500q-2.300 -0.700 -3 -3.700z'} f={P.ocker.licht} />
    <Fl d="M-3 -5.500q1.800 -2.600 5 -1.500q-1 2.800 -3.400 3.200z" f={P.terra.schatten} />
    {kraeht ? <><Fl d="M2.800 -16.700l-0.600 -2.200l1.500 0.800l0.500 -1.700l1 1.500l1.500 -0.600l-0.500 2.600z" f={P.rot.licht} /><Fl d="M5.500 -16.200l2.600 -1.700l-1 2l1.200 0.700l-2.900 0.300z" f={P.ocker.grund} /><circle cx="4.400" cy="-15.500" r="0.450" fill={HAAR} /></>
      : <><Fl d="M3.300 -14.600l-0.500 -2.200l1.400 0.800l0.600 -1.600l0.900 1.500l1.500 -0.500l-0.700 2.400z" f={P.rot.licht} /><Fl d="M6.100 -13.400l2.500 0.800l-2.500 0.900z" f={P.ocker.grund} /><Fl d="M5.700 -11.500q0.700 1.500 -0.100 2.300q-1 -0.700 -0.900 -2.100z" f={P.rot.licht} /><circle cx="4.900" cy="-13.300" r="0.450" fill={HAAR} /></>}
  </g>
)
/** Schallstriche einer Hupe (nur gezeichnet) */
export const Hupen = ({ x, y, g = 1 }: { x: number; y: number; g?: number }) => <g className="st-hupt" transform={`translate(${z(x)} ${z(y)}) scale(${g})`}><Li d="M0 -4.500l5 -3.500M1.500 0h7M0 4.500l5 3.500" f={P.ocker.licht} b={1.700} rund /><Li d="M9 -7l3.500 -2.400M12 0h4.500M9 7l3.500 2.400" f={P.rot.licht} b={1.500} rund /></g>
/** Schlaf: drei kleine z */
export const Zzz = ({ x, y }: { x: number; y: number }) => <g className="st-zzz" transform={`translate(${z(x)} ${z(y)})`}><Li d="M0 0h3l-3 3.200h3M4.500 -5h3.800l-3.800 4h3.800M10 -11.500h4.600l-4.600 5h4.600" f={N.weiss} b={1} rund /></g>
export const Dampf = ({ x, y, f = N.weiss }: { x: number; y: number; f?: string }) => <g className="st-dampf" transform={`translate(${z(x)} ${z(y)})`}><Li d="M-3 0q-3 -3.500 0 -7t0 -7M2 -1q-2.500 -3.500 0.500 -7t0 -8M7 0q3 -3.500 0.500 -7" f={f} b={1.700} o={0.75} rund /></g>
export const Kochtopf = () => <g><Fl d="M-7 -6h14l-1.500 6h-11z" f={EISEN.grund} /><Fl d="M-8 -7.300h16v1.700h-16z" f={EISEN.licht} /><Fl d="M-6 -7.300q6 -3 12 0z" f={P.ocker.licht} /></g>
