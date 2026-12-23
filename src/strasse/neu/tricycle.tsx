// Tricycles nach Fotos aus Iloilo City, Santa Barbara und Bacolod (referenzen/QUELLEN.md): Beiwagen rechts am Motorrad.
// Gezeichnet wird immer mit Fahrtrichtung rechts, Boden y = 0. Fährt es nach links (`links`), steht das Motorrad vorn und der
// Beiwagen dahinter. Räder sind eigene Gruppen (.neu-rad), die sich nur in der Fahrt drehen.
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { BAMBUS, BLECH, EISEN, fleck, Fl, HOLZ, INNEN, LAMPE, Li, re, reihe, stufen, Text, z, zufall, type Stufen } from '../bauten/teile'

export type TricycleArt = 'iloilo' | 'fluegel' | 'ente' | 'land'
/** Fahrzeuge sind für sich gezeichnet und werden so verkleinert, dass Fahrer und Fußgänger zusammenpassen */
export const FAHRZEUG_GROESSE = 0.8
const GUMMI = '#22302f'
const CHROM = stufen(mische(BLECH.licht, N.glas, 0.25))
const GLAS = mische(N.glas, P.petrol.licht, 0.25)
const GOLD = stufen(P.ocker.licht)
const HAUT = ['#a4704e', '#8a5a3e', '#b98460']
const HAAR = '#2b211d'
const SCHATTEN = '#2c3a3a'
const HEMDEN = [P.rot.licht, P.ocker.licht, P.petrol.licht, P.blau.licht, N.weiss, P.terra.licht]

/** Rad mit Speichen und einem hellen Reflektor, damit man die Drehung sieht */
export const Rad = ({ x, y = 0, r = 6.8, f = CHROM.licht }: { x: number; y?: number; r?: number; f?: string }) => (
  <g transform={`translate(${z(x)} ${z(y - r)})`}>
    <circle r={r} fill={GUMMI} /><circle r={r * 0.8} fill="#43514f" /><circle r={r * 0.74} fill={f} /><circle r={r * 0.62} fill="#33413f" />
    <g className="neu-rad">
      <Li d={reihe(6, (i) => { const w = (i * Math.PI) / 6; const q = r * 0.66; return `M${z(-Math.cos(w) * q)} ${z(-Math.sin(w) * q)}L${z(Math.cos(w) * q)} ${z(Math.sin(w) * q)}` }).join('')} f={f} b={0.75} />
      <Fl d={`M${z(r * 0.3)} -0.900h${z(r * 0.32)}v1.800h${z(-r * 0.32)}z`} f={P.ocker.licht} />
    </g>
    <circle r={r * 0.24} fill={EISEN.grund} /><circle cx="0.3" cy="-0.3" r={r * 0.11} fill={CHROM.kante} />
  </g>
)

/** Motorrad mit Fahrer; Hinterrad bei x = -15, Vorderrad bei 16 */
export function Krad({ f, saat = 1, fahrer = true, hut }: { f: string; saat?: number; fahrer?: boolean; hut?: boolean }) {
  const s = stufen(f)
  const h = stufen(HEMDEN[saat % 6])
  const j = stufen([P.blau.schatten, P.holz.schatten, P.petrol.schatten][saat % 3])
  const haut = HAUT[saat % 3]
  return (
    <g>
      <Rad x={-15} /><Rad x={16} />
      {/* Motor, Kühlrippen, Auspuff, Kettenkasten */}
      <Fl d="M-6 -14h12l3 5l-3 4h-11l-3 -4z" f={EISEN.schatten} /><Fl d="M0 -14.500h6l1.600 5h-7z" f={EISEN.licht} /><Fl d={reihe(4, (i) => re(0.6 + i * 0.2, -13.6 + i * 1.3, 6, 0.55)).join('')} f={EISEN.dunkel} /><circle cx="-2" cy="-8" r="2.500" fill={CHROM.grund} /><circle cx="-1.700" cy="-8.300" r="1.300" fill={CHROM.kante} />
      <Fl d="M-15 -8l10 -2.400v2.400l-10 2.400z" f={EISEN.grund} />
      <Li d="M6 -9q3 5 -3 5.200H-8" f={CHROM.grund} b={1.4} /><Fl d="M-8 -5.400l-13 -1.600q-1.400 1.800 0 3.400l13 1.400z" f={CHROM.licht} /><Fl d="M-8 -5.400l-13 -1.600l-0.500 0.900l13.500 1.800z" f={CHROM.kante} />
      {/* Gabel, Schutzbleche */}
      <Li d="M16 -6.800L10.600 -23" f={CHROM.licht} b={1.7} /><Li d="M16.700 -7.200L11.300 -23" f={EISEN.schatten} b={0.6} />
      <Fl d="M9 -9.600q2.400 -5.800 8.400 -5.400q5 0.600 6.400 5l-1.500 0.300q-1.700 -3.400 -5.200 -3.600q-4.300 -0.200 -6.600 4.100z" f={s.schatten} /><Fl d="M-23 -11q2.200 -4.600 8 -4.600q3.600 0.200 5.600 2.600l-1.400 0.900q-2 -1.800 -4.600 -1.800q-4.200 0 -6.100 3.300z" f={s.schatten} />
      {/* Sitzbank, Tank, Seitendeckel, Rücklicht */}
      <Fl d="M-21 -19.600l5 -1h11v5.600h-9z" f={s.grund} /><Fl d="M-21 -19.600l5 -1h2l1 5.600h-1z" f={s.schatten} /><Fl d="M-19.500 -21.400q8 -1.800 18 0.200l-1 2.600h-16z" f={N.dunkel} /><Fl d="M-19.500 -21.400q8 -1.800 18 0.200l-0.200 0.700q-9 -1.700 -17.800 -0.100z" f={EISEN.licht} />
      <Fl d="M-2 -20.400q4 -4.600 10 -3l3.400 5l-3 2.400h-10z" f={s.grund} /><Fl d="M-0.500 -21.800q3.800 -2.700 8.500 -1.600l1.200 1.800q-5 -1.400 -9.700 -0.200z" f={s.kante} /><Fl d="M-1 -17.800h10.500l-2 1.800h-8.500z" f={s.schatten} /><Fl d="M1 -19.800h6l1 1.200h-7z" f={N.weiss} />
      <Fl d="M-22.500 -19h2v2.400h-2z" f={P.rot.licht} />
      {/* Lenker, Lampe, Spiegel */}
      <Fl d="M9.500 -24.500q4.400 0 5.400 3l-1.600 3.500l-4.400 -1z" f={s.licht} /><circle cx="13.800" cy="-20.600" r="2.100" fill={CHROM.licht} /><circle cx="14.300" cy="-20.600" r="1.400" fill={LAMPE} />
      <Li d="M10.600 -24l-1.200 -2.600l-3.600 0.400" f={EISEN.dunkel} b={1.3} rund /><Li d="M9.400 -26.500l1.200 -5" f={EISEN.schatten} b={0.7} /><Fl d="M9 -34.400q3.200 -0.800 3.600 1.200q0 2 -3 1.800q-1.800 -1.600 -0.600 -3z" f={CHROM.schatten} />
      {fahrer && (
        <g>
          <path d="M-8 -21.500h7.500l5.400 4.600l-2.200 9h-3l0.600 -7.600l-8.600 -1.400q-1.600 -2.600 0.300 -4.600z" fill={j.grund} /><path d="M-8 -21.500h2.600l0.600 5l-2.500 -0.400q-2 -2.600 -0.700 -4.600z" fill={j.tief} /><Fl d="M-0.700 -8.200h4.500q1.200 0.600 1.200 1.900h-5.900z" f={HOLZ.dunkel} />
          <path d="M-8.600 -20.800q-1.400 -9 2 -12.600l5 -0.400q2.600 1.600 2.200 6.600l-1 6.400z" fill={h.grund} /><path d="M-8.600 -20.800q-1.400 -9 2 -12.600l1.800 -0.200q-2.200 5 -1 12.800z" fill={h.schatten} /><path d="M-1.600 -33.800q2.600 1.600 2.200 6.600l-0.400 2.400q-0.600 -6 -3.200 -8.900z" fill={h.licht} />
          <Li d="M-2.600 -30.600L2.600 -25.600L6.800 -26.400" f={haut} b={2} rund /><Li d="M-3 -31.200L-0.400 -28.500" f={h.licht} b={3.2} rund />
          <Fl d="M-4.500 -36h3v3h-3z" f={haut} /><circle cx="-2" cy="-37.400" r="3.400" fill={haut} /><Fl d="M1.200 -37.600l1.100 1.100l-1.200 0.600z" f={haut} />
          {hut ? <><Fl d="M-8.500 -38.800q6.500 -2.200 13 0l-3.400 -1.500q-0.600 -3.400 -3.200 -3.400t-3.200 3.400z" f={BAMBUS.licht} /><Fl d="M-5.200 -40.300h6.300v0.900h-6.300z" f={P.rot.grund} /></>
            : saat % 3 === 0 ? <><path d="M-6 -36q-0.800 -5.800 4 -6q4.400 0.200 4.300 4.300l-3.400 0.300l-0.600 2.900h-3z" fill={P.rot.grund} /><path d="M-2 -42q4.400 0.200 4.300 4.300l-1.800 0.200q0 -3 -2.500 -4.500z" fill={P.rot.licht} /></>
            : <><path d="M-5.600 -36.600q-0.800 -4.800 3.700 -5q3.800 0.100 3.900 3.600z" fill={saat % 2 ? P.blau.grund : P.petrol.schatten} /><Fl d="M1.200 -38.900l3.500 0.500l-0.200 0.900h-3.600z" f={stufen(P.blau.schatten).schatten} /></>}
        </g>
      )}
    </g>
  )
}

/** Fahrgast im Beiwagen, sitzend, Blick nach rechts; Sitzhöhe bei y */
const Gast = ({ x, y, saat, kind }: { x: number; y: number; saat: number; kind?: boolean }) => {
  const h = stufen(HEMDEN[(saat + 2) % 6])
  const haut = HAUT[(saat + 1) % 3]
  return (
    <g transform={`translate(${z(x)} ${z(y)}) scale(${kind ? 0.78 : 1})`}>
      <path d="M-3.600 0h9.400q1.400 0.600 1.200 2.200l-0.600 5.400h-2.600l-0.200 -4.600h-7.600z" fill={[P.blau.schatten, P.petrol.schatten, P.holz.grund][saat % 3]} />
      <path d="M-4 1q-1.400 -7.600 1.400 -10.400h4q2.800 2 2 10.400z" fill={h.grund} /><path d="M-4 1q-1.400 -7.600 1.400 -10.400h1.200q-1.600 4 -0.900 10.400z" fill={h.schatten} />
      <Li d="M0.600 -6.600l2.600 4.400l3 0.200" f={haut} b={1.7} rund />
      <circle cx="-0.200" cy="-12.600" r="3.100" fill={haut} />
      {saat % 2 ? <path d="M-3.800 -8q-0.600 -7.800 3.800 -8q3.400 0 3.200 3.200q-3 -0.800 -4.400 0.400q0 3.400 -1 4.800z" fill={HAAR} /> : <path d="M-3.600 -12q-0.200 -4.200 3.500 -4.300q3 0.100 3.100 2.900q-3 -0.600 -4 0.400l-0.500 1.800z" fill={HAAR} />}
    </g>
  )
}
const Stern = ({ x, y, r, f }: { x: number; y: number; r: number; f: string }) => <Fl d={reihe(10, (i) => { const w = (i * Math.PI) / 5 - Math.PI / 2; const q = i % 2 ? r * 0.42 : r; return `${i ? 'L' : 'M'}${z(x + Math.cos(w) * q)} ${z(y + Math.sin(w) * q)}` }).join('') + 'z'} f={f} />
/** Riffelblech: helle Rauten auf Chrom */
const Riffel = ({ x, y, b, h }: { x: number; y: number; b: number; h: number }) => <Fl d={reihe(Math.floor(h / 1.6), (r) => reihe(Math.floor(b / 2.6), (i) => { const [a, c] = [x + 0.6 + i * 2.6 + (r % 2) * 1.3, y + 0.6 + r * 1.6]; return a + 1.4 > x + b ? '' : r % 2 ? `M${z(a)} ${z(c)}l1.300 0.700l-0.300 0.300l-1.300 -0.700z` : `M${z(a)} ${z(c + 0.7)}l1.300 -0.700l0.300 0.300l-1.300 0.700z` }).join('')).join('')} f={CHROM.schatten} />
/** Beiwagenrad mit Chrom-Kotflügel */
const Kotfluegel = ({ x, chrom = true, s }: { x: number; chrom?: boolean; s: Stufen }) => (
  <g>
    <Rad x={x} r={7} />
    <path d={`M${x - 10} -6.500a10 10 0 0 1 20 0h-2.600a7.400 7.400 0 0 0 -14.800 0z`} fill={chrom ? CHROM.grund : s.schatten} />
    <path d={`M${x - 10} -6.500a10 10 0 0 1 20 0h-0.900a9.100 9.100 0 0 0 -18.200 0z`} fill={chrom ? CHROM.kante : s.licht} />
    {chrom && <Fl d={reihe(7, (i) => { const w = Math.PI * (0.1 + i * 0.133); return re(x + Math.cos(w) * 8.300 - 0.5, -6.5 - Math.sin(w) * 8.300 - 0.5, 1, 1) }).join('')} f={CHROM.schatten} />}
  </g>
)
/** Gepäck auf dem Dach (Höhe y) */
const Dachlast = ({ x, y, saat }: { x: number; y: number; saat: number }) => {
  if (saat % 4 === 0) return <g transform={`translate(${x} ${y})`}><Fl d="M-9 0q-1.500 -5.500 1 -6.500q4 -1.400 8 0q1.400 3.500 0 6.500z" f={N.weiss} /><Fl d="M-9 0q-1.500 -5.500 1 -6.500l1.500 -0.400q-1.500 3.500 -0.500 6.900z" f={CHROM.licht} /><Fl d="M-5.500 -4h4v1.600h-4z" f={P.gruen.grund} /><Fl d="M2 0v-5h9v5z" f={BAMBUS.grund} /><Fl d="M1.500 -5.600h10v1.300h-10z" f={BAMBUS.kante} /><Fl d="M3 -5.600q1.500 -3 3.500 -1.500q2 -2.500 4 1.500z" f={P.gruen.licht} /></g>
  if (saat % 4 === 2) return <g transform={`translate(${x} ${y})`}><Fl d="M-10 0v-4.500h12v4.500z" f={P.terra.licht} /><Fl d="M-10 -4.500h12v1.200h-12zM-4.800 -4.500h1.600v4.500h-1.600z" f={P.terra.schatten} /><Fl d="M3 0q-0.500 -5 3 -5.500q4 0 4.500 5.500z" f={P.blau.licht} /></g>
  return null
}
const Reling = ({ x0, x1, y }: { x0: number; x1: number; y: number }) => <><Li d={`M${x0} ${y}v-1.800q0 -1.200 1.400 -1.200H${x1 - 1.4}q1.400 0 1.400 1.200v1.800${[0.33, 0.66].map((t) => `M${z(x0 + (x1 - x0) * t)} ${y}v-3`).join('')}`} f={CHROM.licht} b={0.9} rund /></>
/** Dach über dem Fahrer mit Rückwand */
const Fahrerdach = ({ s, blass }: { s: Stufen; blass?: boolean }) => (
  <g>
    <Li d="M23.500 -49.500L25 -25" f={CHROM.schatten} b={1.1} />
    <Fl d="M-6 -49l-3.600 15.500h5.600l3.600 -15z" f={s.grund} /><Fl d="M-6 -49l-3.600 15.500h1.600l3.600 -15.300z" f={s.schatten} /><Fl d="M-4.600 -46l-1.300 6h2.600l1.400 -6z" f={GLAS} />
    <Fl d="M-9.500 -49q14 -6.500 38 -1.800q1.800 0.600 1.800 2.600l-2 0.400q-19 -3.600 -37 1.200z" f={blass ? s.licht : s.grund} /><Fl d="M-9.500 -49q14 -6.500 38 -1.800q1 0.400 1.500 1.200q-22 -4.200 -39.700 1.800z" f={s.kante} /><Fl d="M-9.500 -47.700q18 -4.800 37.800 -0.900l0 0.800q-19 -3.600 -37 1.200z" f={s.tief} />
  </g>
)

interface BeiwagenProps { s: Stufen; s2: Stufen; saat: number; gast: boolean; links: boolean }
/** Iloilo City: runder Rücken, geschwungene Tür, schräge Scheibe, bemalte Nase mit Stern, Chrom und Riffelblech */
function Rundling({ s, s2, saat, gast, links }: BeiwagenProps) {
  return (
    <g>
      <path d="M-28 -6.500Q-34 -14 -33 -25Q-32 -36 -26 -39L-3 -40.500Q0.500 -40.500 2 -37.500L13 -16.500Q14.500 -12 14.500 -6.500z" fill={s.grund} />
      <path d="M-28 -6.500Q-34 -14 -33 -25Q-32 -36 -26 -39l3 -0.200Q-29 -34 -29.500 -24Q-29.800 -14 -24 -6.500z" fill={s.schatten} />
      <path d="M-26 -39L-3 -40.500Q0.500 -40.500 2 -37.500l0.700 1.400Q0 -38 -3 -38L-28.300 -36.700Q-27.400 -38.300 -26 -39z" fill={s.kante} />
      <Fl d="M-31.500 -12h20v5.500h-16.500q-2 -2.500 -3.500 -5.500z" f={s.schatten} />
      {/* zwei kleine Scheiben hinten */}
      <Fl d="M-29 -34.500q1.500 -2 4 -2h4v5.500h-8.800zM-30.300 -28.500h9v8h-9.200z" f={s.tief} /><Fl d="M-28 -34q1.200 -1.500 3 -1.500h3v3.500h-6.700zM-29.400 -27.600h7.200v6.200h-7.400z" f={GLAS} /><Fl d="M-25 -35.500h3l-2.500 3.500h-2.600zM-25 -27.600h2.800l-4.500 6.200h-2.500z" f={CHROM.kante} />
      {/* Türöffnung */}
      <path d={links ? 'M-17 -35.500L-2 -36L4.500 -23.500V-19H-19Q-19 -28 -17 -35.500z' : 'M-14.500 -36L-2 -36.500L6 -21L4 -8.500H-9Q-21 -20 -14.500 -36z'} fill={CHROM.licht} />
      <path d={links ? 'M-16 -34.500L-2.600 -35L3.500 -23V-20H-18Q-18 -28 -16 -34.500z' : 'M-13.700 -35L-2.600 -35.500L4.800 -20.800L3 -9.500H-8.500Q-19.500 -20.500 -13.700 -35z'} fill={INNEN} />
      {!links && <><Fl d="M-15 -17h14l1 3h-13z" f={P.terra.licht} /><Fl d="M-13 -14h12.800l0.200 4.500h-8.500q-3 -2 -4.500 -4.500z" f={P.terra.schatten} /></>}
      {gast && <Gast x={-7} y={-17.5} saat={saat} />}{gast && saat % 3 === 1 && <Gast x={-13} y={-17.5} saat={saat + 3} kind />}
      {links && <Fl d="M-19.500 -20h24.500v3h-24.500z" f={s.licht} />}
      {/* Scheibe und bemalte Nase */}
      <path d="M2 -37.500L10.200 -21.800L7.800 -21L0.500 -35.200z" fill={CHROM.licht} /><path d="M2.400 -36L9.300 -22.300L8.400 -22L1.700 -35z" fill={GLAS} />
      <path d="M6.500 -20.500L10.700 -21L13 -16.500Q14 -14 14.300 -11.500H4.800z" fill={s2.grund} /><path d="M10.700 -21L13 -16.500Q14 -14 14.300 -11.500H12.500Q12 -16 9 -20.800z" fill={s2.kante} /><Stern x={8.6} y={-15.8} r={3.1} f={N.weiss} />
      <Fl d="M-27.500 -17.600l12.500 -0.600l0.800 1.500l-13 0.500z" f={s2.licht} /><Fl d="M-28 -15l14.500 -0.600l0.500 0.900l-14.700 0.500z" f={GOLD.licht} />
      {/* Stoßstange aus Chrom, Trittbrett */}
      <Fl d="M3.800 -11.500h10.500q2.200 0.500 2.200 2.500v3.500h-13z" f={CHROM.grund} /><Fl d="M3.800 -11.500h10.500q1.600 0.400 2 1.500H3.700z" f={N.weiss} /><Riffel x={4} y={-9.600} b={12} h={4} /><Fl d="M-10 -7h27v2h-27z" f={CHROM.schatten} /><Fl d="M-10 -7h27v0.700h-27z" f={CHROM.kante} />
      <Kotfluegel x={-20} s={s} />
      <Reling x0={-25} x1={-4} y={-39.6} /><Dachlast x={-15} y={-40.500} saat={saat} />
      <Li d="M-28 -36.500v-15" f={EISEN.schatten} b={0.6} /><Fl d="M-28 -51.500l-7 1.800l7 2z" f={s2.licht} />
    </g>
  )
}
/** Kantiger Beiwagen mit Zierlinien, ovalem Fenster und Flügel (nach der Seitenansicht) */
function Kasten({ s, s2, saat, gast, links }: BeiwagenProps) {
  return (
    <g>
      <path d="M-29 -6.500L-32 -15L-28.500 -38L2.500 -39.500L15 -22L13.500 -6.500z" fill={s.grund} />
      <Fl d="M-29 -6.500L-32 -15L-28.500 -38l3 -0.100L-28.500 -15L-25.500 -6.500z" f={s.schatten} /><Fl d="M-31 -17.500L-31.700 -14.500L-29 -6.500H13.500L14.200 -14z" f={s.schatten} /><Fl d="M-28.500 -38L2.500 -39.500L4 -37.500L-28.800 -36z" f={s.kante} /><Fl d="M2.500 -39.500L15 -22l-0.200 1.800h-2.300L1 -37.500z" f={s.licht} />
      {/* Zierlinien */}
      <Li d="M-28.500 -18.500H-5.500L-1.500 -33.500L3 -34.500L12 -21.500" f={GOLD.licht} b={1.3} /><Li d="M-28.500 -16.900H-4.300L-0.300 -32" f={N.weiss} b={0.7} /><Li d="M-26.500 -35l-1.700 11M-25 -35l-1.700 11" f={s2.licht} b={0.9} />
      {/* ovales Oberfenster, großes Fenster */}
      <Fl d="M-19.500 -35.500h8.500q2 0 2 1.800t-2 1.800h-8.500q-2 0 -2 -1.800t2 -1.800z" f={CHROM.licht} /><Fl d="M-19 -34.900h7.600q1.300 0 1.300 1.200t-1.300 1.200h-7.600q-1.300 0 -1.300 -1.200t1.300 -1.200z" f={GLAS} />
      <Fl d="M-21.500 -30.300h11.500q1.800 0 1.500 1.800l-1 7q-0.300 1.700 -2 1.700h-11.500q-1.800 0 -1.500 -1.800l1.200 -7q0.300 -1.700 1.800 -1.700z" f={CHROM.licht} /><Fl d="M-21 -29.500h10.600q1.200 0 1 1.200l-0.900 6.500q-0.200 1.200 -1.300 1.200h-10.700q-1.200 0 -1 -1.200l1.100 -6.500q0.200 -1.200 1.200 -1.200z" f={INNEN} />
      {gast && saat % 2 === 0 && <><circle cx="-15" cy="-24.500" r="3" fill={HAUT[saat % 3]} /><path d="M-18.200 -23.500q-0.600 -5 3.200 -5q3.200 0.100 3.200 3q-3 -0.600 -4 0.400l-0.600 2.600z" fill={HAAR} /><Fl d="M-19 -20.600q0.500 -1.900 4 -1.900t4 1.900z" f={P.ocker.licht} /></>}
      {/* Tür vorn */}
      {links ? <><Fl d="M0.500 -32.500h3l7.500 11.500h-13z" f={CHROM.licht} /><Fl d="M1.300 -31.600h1.700l6.300 9.700h-10z" f={GLAS} /></> : <><Fl d="M0 -33h3l9 13l-1 11.500h-15.500l-0.500 -8z" f={INNEN} /><Fl d="M-4.500 -15.500h9v2.500h-9z" f={P.terra.licht} />{gast && <Gast x={1.500} y={-16} saat={saat + 1} />}<Fl d="M11.200 -20.500l3.500 -0.500l-1.200 14.500h-3.300z" f={s.licht} /><Fl d="M12 -13l2 -0.300l-0.200 2.300l-2 0.200z" f={N.weiss} /></>}
      {/* Flügel mit Ring */}
      <Fl d="M-27.500 -14.500q3 3.600 9 4.500l-0.500 1.200q-5.500 -0.600 -8 -3.300zM-27 -11.600q2.500 2.400 7.500 3l-0.500 1q-4.500 -0.500 -6.700 -2z" f={N.weiss} />
      <Fl d="M-8 -7h23v2h-23z" f={CHROM.schatten} /><Fl d="M-8 -7h23v0.700h-23z" f={CHROM.kante} /><Fl d="M13 -11h2.500v5h-2.500z" f={CHROM.licht} />
      <Kotfluegel x={-17} s={s} />
      <Reling x0={-26} x1={0} y={-38.6} /><Dachlast x={-14} y={-39.500} saat={saat} />
    </g>
  )
}
/** Bacolod und Negros: offener Rahmen, Stoffdach, langer flacher „Entenschnabel“ mit Gitter, Schild auf dem Dach */
function Ente({ s, s2, saat, gast, links }: BeiwagenProps) {
  return (
    <g>
      <Fl d="M-28 -39h28l8 18v5h-36z" f={INNEN} o={0.26} />
      <Li d="M-28.500 -40V-17M-10 -40V-17" f={s.schatten} b={1.3} /><Li d="M1 -40L9.500 -18" f={s.licht} b={1.4} /><Fl d="M-1 -37l1.800 0l6.200 15h-3.400z" f={GLAS} /><Fl d="M0 -37h0.800l6.200 15h-1.400z" f={CHROM.kante} />
      <Fl d="M-27 -29h14v12h-14z" f={mische(s.tief, INNEN, 0.4)} /><Fl d="M-27 -20h27v3.500h-27z" f={P.blau.grund} /><Fl d="M-27 -20h27v1h-27z" f={P.blau.licht} />
      {gast && <><Gast x={-19} y={-19.500} saat={saat} /><Gast x={-6} y={-19.500} saat={saat + 1} /></>}
      {/* Wanne und Schnabel */}
      <Fl d={links ? 'M-30 -23h33l5 8l15 2.500l1.500 5l-3 2h-51.500z' : 'M-30 -20h12l3 5h8l3 -3h11l2 3l15 2.500l1.500 5l-3 2h-52.500z'} f={s.grund} /><Fl d="M-30 -20h3v14.500h-3zM-30 -9h55.300l0.200 1.500l-3 2h-52.500z" f={s.schatten} />
      <Fl d={links ? 'M-30 -23h33l0.900 1.500h-33.900z' : 'M-30 -20h12l0.800 1.300h-12.800zM-4 -18h11l1 1.500h-12.500z'} f={s.kante} /><Fl d="M9 -15l15 2.500l0.400 1.400l-15.400 -2.300z" f={s.kante} />
      <Li d="M8.500 -17.300l15.500 2.500v2.300M12 -14.500v-2.300M16 -13.900v-2.300M20 -13.200v-2.300" f={CHROM.licht} b={0.8} />
      <Li d="M10 -11.500h13" f={GOLD.licht} b={0.9} /><Fl d="M22 -11.500h3v2.500h-3z" f={LAMPE} />
      <Li d="M25.500 -13.500q3 4 0 7.500" f={CHROM.licht} b={1.2} />
      <Kotfluegel x={-15} s={s} />
      {/* Stoffdach mit Fransen */}
      <Fl d="M-33 -40q1 -4 5 -4.200h28q4 0.200 6 4.200z" f={s2.grund} /><Fl d="M-33 -40q1 -4 5 -4.200h28q2 0 3.500 1.200H-30.500z" f={s2.kante} /><Fl d={`M-33 -40h39l0.500 1.200${reihe(13, () => 'q-1.500 2 -3 0').join('')}z`} f={GOLD.licht} /><Fl d="M-33 -40h4l1 -4.100q-3.900 0.400 -5 4.100z" f={s2.schatten} />
      <Li d="M-20 -44v-2M-6 -44v-2" f={EISEN.schatten} b={0.8} /><g transform={links ? 'translate(-13 0) scale(-1 1) translate(13 0)' : undefined}><Fl d="M-23.500 -53h21v7.500h-21z" f={N.weiss} /><Fl d="M-23.500 -46.500h21v1h-21z" f={CHROM.licht} /><Text x={-13} y={-47.400} g={6} f={P.rot.grund} t="TODA" /></g>
    </g>
  )
}
/** Auf dem Land: alter Rohrrahmen, Holzbank, verschossene Plane, Rost, Säcke und Bananen */
function Alt({ s, saat, gast }: BeiwagenProps) {
  const T = stufen(mische(s.grund, P.creme.schatten, 0.42))
  const R = stufen(mische(P.terra.grund, P.holz.grund, 0.4))
  return (
    <g>
      <Li d="M-27.500 -37V-10M-9 -38V-10M6 -37L9 -12M-27.500 -28H7M-27.500 -10H10" f={R.schatten} b={1.3} /><Li d="M-27 -37V-10M-8.500 -38V-10M6.500 -37L9.500 -12" f={R.licht} b={0.5} />
      <Fl d="M-27 -21h27v2.600h-27z" f={HOLZ.licht} /><Fl d="M-27 -18.900h27v0.900h-27z" f={HOLZ.schatten} />
      {gast && <Gast x={-4} y={-20.5} saat={saat} />}
      <Fl d="M-26.500 -21q-1 -8 2 -9q5 -1.200 7 0.200q2 4 0.500 8.800z" f={mische(N.weiss, P.creme.schatten, 0.4)} /><Fl d="M-26.500 -21q-1 -8 2 -9l1.500 -0.200q-1.800 4.500 -0.800 9.200z" f={P.creme.schatten} /><Fl d="M-24 -26h5v2h-5z" f={P.gruen.schatten} />
      <Fl d="M-29 -17h40l1.500 11h-41z" f={T.grund} /><Fl d="M-29 -17h40l0.200 1.300h-40.200z" f={T.kante} /><Fl d="M-29 -17h3.500v11h-3.300zM-29 -8.500h41.200l0.300 2.500h-41z" f={T.schatten} />
      <Fl d={fleck(-6, -10, 11, 4, saat, 9) + fleck(6, -13.500, 6, 3, saat + 2, 9)} f={R.licht} /><Fl d={fleck(-22, -8, 9, 3, saat + 4, 9)} f={R.grund} /><Li d="M-25 -13.500h34" f={N.weiss} b={0.8} o={0.7} />
      <Kotfluegel x={-15} chrom={false} s={R} />
      <path d="M-32 -36.500q3 -4 8 -4q6 1.600 13 -0.200q8 -1.600 13 0.400q4 0.800 7 4l-0.800 1.200q-7 -1.800 -13 -0.400q-8 1.600 -14 0q-6 -1 -12.600 0.400z" fill={T.grund} /><path d="M-32 -36.500q3 -4 8 -4q6 1.600 13 -0.200q8 -1.600 13 0.400q2 0.400 3.800 1.500q-9 -1.800 -17 0.200q-9 1.800 -19.500 0.800z" fill={T.kante} /><Fl d="M-19 -39.200h5.500v3.600h-5.500z" f={stufen(P.blau.licht).grund} /><Li d="M-19 -39.200h5.500v3.600h-5.500z" f={N.weiss} b={0.4} />
      {saat % 2 === 0 && <g transform="translate(-1 -41)"><Fl d="M-7 0q-1 -4 2 -4.500l0.500 3q0 -4 2.500 -4l0.300 3.500q0.700 -3.800 3 -3.500l0 3.500q1.500 -3 3 -2q0.500 2.500 -1 4z" f={P.gruen.licht} /><Fl d="M-7 0q-1 -4 2 -4.500l0.200 1q-1.500 1 -1 3.500z" f={P.gruen.schatten} /></g>}
    </g>
  )
}

const ZWEITFARBE: [string, string][] = [
  [P.terra.licht, P.petrol.licht], [P.blau.grund, P.ocker.licht], [P.gruen.schatten, P.ocker.licht], [P.rot.grund, P.gruen.licht], [P.petrol.grund, P.rot.licht], [P.ocker.grund, P.blau.grund], [N.weiss, P.rot.grund],
]
/** Welche Bauart fährt wo: Panay rund oder kantig, Negros mit Entenschnabel, auf dem Land auch alte einfache */
export const tricycleArt = (linie: number, saat: number, prov: number): TricycleArt => {
  if (prov > 0.5 && zufall(saat * 3.3) < 0.45) return 'land'
  if (linie === 3) return zufall(saat * 1.9) < 0.72 ? 'ente' : 'fluegel'
  return zufall(saat * 2.3) < 0.66 ? 'iloilo' : 'fluegel'
}
export function Tricycle({ art = 'iloilo', saat = 1, gast = true, fahrer = true, links = false, licht }: { art?: TricycleArt; saat?: number; gast?: boolean; fahrer?: boolean; links?: boolean; licht?: ReactNode }) {
  const [a, b] = ZWEITFARBE[saat % ZWEITFARBE.length]
  const [s, s2] = [stufen(a), stufen(b)]
  const Wagen = { iloilo: Rundling, fluegel: Kasten, ente: Ente, land: Alt }[art]
  const krad = (
    <g transform={`translate(11 ${links ? 0 : -1.5})`}>
      {art !== 'land' && art !== 'ente' && <g transform="translate(-11 0)"><Fahrerdach s={s} /></g>}
      {art === 'ente' && <><Li d="M-14 -20l-2 -28M14 -24l2 -24" f={s.schatten} b={1.1} /><Fl d="M-19 -48.500q17 -4 38 0l1 1.600q-20 -3 -40 0z" f={s2.grund} /><Fl d="M-19 -48.500q17 -4 38 0l0.300 0.500q-20 -3.400 -38.600 0.300z" f={s2.kante} /></>}
      <Krad f={links || art !== 'land' ? a : mische(a, P.creme.schatten, 0.3)} saat={saat} fahrer={fahrer} hut={art === 'land'} />
      {licht}
    </g>
  )
  return (
    <g data-fuss="Tricycle" transform={links ? 'scale(-1 1)' : undefined}>
      <path d="M-36 0.800q26 -3 74 -0.600l-9 3.400h-58z" fill={SCHATTEN} opacity="0.28" />
      {links ? <><g transform="translate(-4 -3)"><Wagen s={s} s2={s2} saat={saat} gast={gast} links /></g><Li d="M-14 -8l12 2M2 -10l10 3" f={EISEN.schatten} b={1.4} />{krad}</> : <>{krad}<Wagen s={s} s2={s2} saat={saat} gast={gast} links={false} /></>}
    </g>
  )
}
/** Fahrrad mit Fahrer */
export function FahrradFahrt({ f, saat = 1 }: { f: string; saat?: number }) {
  const h = stufen(HEMDEN[(saat + 1) % 6])
  const haut = HAUT[saat % 3]
  return (
    <g data-fuss="FahrradFahrt">
      <Fl d="M-18 0.800q16 -2 38 0l-5 2h-28z" f={SCHATTEN} o={0.24} />
      {[-11, 13].map((x) => <g key={x} transform={`translate(${x} -7)`}><circle r="6.500" fill="none" stroke={GUMMI} strokeWidth="1.300" /><circle r="5.600" fill="none" stroke={CHROM.licht} strokeWidth="0.600" /><g className="neu-rad"><Li d={reihe(5, (i) => { const w = (i * Math.PI) / 5; return `M${z(-Math.cos(w) * 5.600)} ${z(-Math.sin(w) * 5.600)}L${z(Math.cos(w) * 5.600)} ${z(Math.sin(w) * 5.600)}` }).join('')} f={CHROM.schatten} b={0.4} /><Fl d="M2.500 -0.700h2v1.400h-2z" f={P.ocker.licht} /></g></g>)}
      <Li d="M-11 -7L-5 -17L7 -18.500L0 -6.500H-11M-6 -19L0 -6.500M13 -7L6.500 -21" f={f} b={1.5} rund />
      <Fl d="M-9.500 -20.500h7l-1 1.900h-5z" f={N.dunkel} /><Li d="M6.500 -21l-1 -2.500l4 0.500" f={EISEN.dunkel} b={1.2} rund /><circle cx="0" cy="-6.500" r="2" fill={EISEN.licht} />
      <Fl d="M7.500 -19h7.500l-1 5.500h-5.500z" f={BAMBUS.grund} /><Fl d="M7.500 -19h7.500v1.100h-7.500z" f={BAMBUS.kante} />
      <path d="M-8 -21h5.500l5.500 5l-2 10h-2.500l0.600 -8.600l-6.500 -2.400q-1.400 -2 -0.600 -4z" fill={P.blau.schatten} /><Fl d="M-1.500 -6.500h4.500q0.800 0.500 0.800 1.500h-5.300z" f={HOLZ.dunkel} />
      <path d="M-8.300 -20.500q-0.800 -8.500 3 -12l4.300 -0.200q2.200 1.800 1.500 6.200l-2.500 6z" fill={h.grund} /><path d="M-8.300 -20.500q-0.800 -8.500 3 -12l1.500 -0.100q-2.700 5 -2.200 12.100z" fill={h.schatten} />
      <Li d="M-1.500 -30L3.500 -25L7 -23.500" f={haut} b={1.800} rund /><circle cx="-0.500" cy="-36" r="3.200" fill={haut} />
      <Fl d="M-7 -37.200q6.500 -2.200 13 0l-3.400 -1.500q-0.600 -3.200 -3.200 -3.200t-3.200 3.200z" f={BAMBUS.licht} />
    </g>
  )
}
