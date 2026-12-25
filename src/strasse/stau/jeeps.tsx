// Andere Jeepneys: acht eigene Wagen mit Chrom, Bemalung, Dachgepäck und Wimpeln. Der ISLAND QUEEN bleibt der größte (hier 118 lang, 54 hoch).
// Erfundene Namen, keine Marken. `saat % 8` bestimmt den Wagen; 0 und 1 gehören zu Geschichten im Stau und bleiben, wie sie heißen.
import { useContext, type ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { EISEN, Fl, INNEN, LAMPE, Li, re, reihe, stufen, Text, z, type Stufen } from '../bauten/teile'
import { Rad } from '../neu/tricycle'
import { CHROM, Dach, DUNKEL, Faehnchen, Faenger, Radhaus, Rahmen, Spiegel, Staub, Stoss, Unterboden, Wimpel, type Dachlast } from './wagenteile'
import { Gespiegelt, Insasse, type WagenProps } from './wagen'

type Bug = 'willys' | 'rund' | 'kasten'
type Bild = 'streifen' | 'flammen' | 'sonne' | 'sterne' | 'wellen' | 'blumen' | 'rauten' | 'berge'
interface Jeep { name: string; lack: string; zier: string; dritt: string; dach: string; bug: Bug; bild: Bild; last: Dachlast; /** Seitenblech aus geprägtem Chrom */ chrom?: boolean; wimpel?: boolean; plane?: boolean }
const JEEPS: Jeep[] = [
  { name: 'SAN ROQUE', lack: P.creme.licht, zier: P.gruen.schatten, dritt: P.ocker.grund, dach: P.gruen.schatten, bug: 'willys', bild: 'streifen', last: 'koerbe' },
  { name: 'BLUE MARLIN', lack: N.weiss, zier: P.blau.grund, dritt: P.petrol.licht, dach: P.blau.grund, bug: 'rund', bild: 'wellen', last: 'leer', wimpel: true },
  { name: 'LITTLE STAR', lack: P.blau.schatten, zier: P.ocker.licht, dritt: P.rot.grund, dach: P.ocker.grund, bug: 'willys', bild: 'sterne', last: 'koffer', chrom: true },
  { name: 'GOLDEN RICE', lack: P.gruen.grund, zier: P.ocker.licht, dritt: P.creme.licht, dach: P.creme.grund, bug: 'kasten', bild: 'berge', last: 'saecke' },
  { name: 'LUCKY SEVEN', lack: P.rot.grund, zier: P.ocker.licht, dritt: P.terra.licht, dach: DUNKEL, bug: 'rund', bild: 'flammen', last: 'leer', wimpel: true, chrom: true },
  { name: 'SEA BREEZE', lack: P.petrol.licht, zier: P.creme.licht, dritt: P.terra.licht, dach: P.creme.licht, bug: 'willys', bild: 'sonne', last: 'matratze', wimpel: true },
  { name: 'SILVER WIND', lack: CHROM.licht, zier: P.rot.grund, dritt: P.blau.grund, dach: P.rot.schatten, bug: 'kasten', bild: 'rauten', last: 'rad', chrom: true },
  { name: 'MORNING ROSE', lack: P.terra.licht, zier: P.creme.licht, dritt: P.rot.schatten, dach: P.petrol.schatten, bug: 'rund', bild: 'blumen', last: 'bananen', plane: true },
]
const stern = (x: number, y: number, r: number) => reihe(10, (i) => { const w = -1.57 + (i * Math.PI) / 5; const q = i % 2 ? r * 0.42 : r; return `${i ? 'L' : 'M'}${z(x + Math.cos(w) * q)} ${z(y + Math.sin(w) * q)}` }).join('') + 'z'

/** Bemalung des Seitenblechs: Feld x -57 … 22, y -28 … -13; die Mitte (-40 … 6) bleibt für das Namensschild ruhig */
function Malerei({ j }: { j: Jeep }) {
  const [a, b] = [j.zier, j.dritt]
  if (j.bild === 'streifen') return <><Fl d="M-57 -27H40v1.600H-57zM-57 -16.500H40v1.600H-57z" f={a} /><Fl d="M-57 -25H-46L-51 -17H-57zM24 -25H36L31 -17H19z" f={b} /><Fl d="M-44 -25h2.400l-5 8h-2.400zM15 -25h2.400l-5 8h-2.400z" f={a} /></>
  if (j.bild === 'wellen') return <><Fl d={`M-57 -14V-19${reihe(12, () => 'q2 -3.600 4 -1.200t4 1.200').join('')}V-14z`} f={a} /><Fl d={`M-57 -13V-16${reihe(12, () => 'q2 -2.800 4 -0.800t4 0.800').join('')}V-13z`} f={b} /><Fl d="M24 -22q5 -5 12 -3l4 -2.600l-1 4.200l1.400 3l-4.800 -1.800q-7 2.800 -11.600 0.200z" f={a} /><circle cx="26.500" cy="-22.600" r="0.600" fill={N.weiss} /></>
  if (j.bild === 'sterne') return <><Fl d={[[-52, -21, 4], [-44, -25, 1.8], [-45, -16, 1.6], [15, -25, 1.8], [23, -20.500, 4], [32, -25, 1.8], [33, -16, 2]].map(([x, y, r]) => stern(x, y, r)).join('')} f={a} /><Fl d="M-57 -28.500H40v1.200H-57zM-57 -14.500H40v1.200H-57z" f={b} /></>
  if (j.bild === 'berge') return <><Fl d="M-57 -14V-20l6 -6l5 4l6 -5l9 13zM12 -14l9 -11l5 5l5 -6l9 12z" f={P.gruen.schatten} /><Fl d="M-57 -14V-17q9 -3 20 0t24 0t24 -0.500t29 0.500v3z" f={a} /><Li d={reihe(20, (i) => `M${-55 + i * 5} -14.500l1 -3.500`).join('')} f={P.ocker.schatten} b={0.6} /></>
  if (j.bild === 'flammen') return <><Fl d="M40 -28.500H8q-8 0 -14 3q8 -0.800 13 0q-10 1.200 -17 5q10 -2.600 18 -1.400q-7 1.400 -11 4.600q9 -2.600 16 -1q8 1 27 1z" f={a} /><Fl d="M40 -26.500H14q-6 0.500 -9 1.800q7 -0.400 11 0.600q-7 1 -11 3.400q8 -1.600 14 -0.400q6 0.800 21 0.400z" f={b} /><Fl d="M-57 -14v-4q8 1 12 -3q-1 4 -4 5q8 0 13 -4q-3 5 -8 6z" f={a} /></>
  if (j.bild === 'sonne') return <><Fl d="M12 -14a11 11 0 0 1 22 0z" f={a} /><Fl d="M15.500 -14a7.500 7.500 0 0 1 15 0z" f={b} /><Li d="M23 -27.500v-1M14 -24.500l-2.500 -2.500M32 -24.500l2.500 -2.500M10 -18l-3.500 -1.500M36 -18l3 -1.200" f={a} b={1.2} /><Fl d={`M-57 -14V-18q6 -4 12 0t12 0V-14z`} f={a} /><Fl d="M-51 -18v-6q-4 -0.500 -5 2q1 -4.500 5 -3.600q3 -2.400 6 1q-3 -1.200 -5 0v6.600z" f={P.gruen.schatten} /></>
  if (j.bild === 'rauten') return <><Fl d={reihe(4, (i) => `M${-57 + i * 6} -21l3 -5l3 5l-3 5z`).join('') + reihe(5, (i) => `M${10 + i * 6} -21l3 -5l3 5l-3 5z`).join('')} f={a} /><Fl d={reihe(4, (i) => `M${-55.500 + i * 6} -21l1.500 -2.500l1.500 2.500l-1.500 2.500z`).join('') + reihe(5, (i) => `M${11.500 + i * 6} -21l1.500 -2.500l1.500 2.500l-1.500 2.500z`).join('')} f={b} /></>
  const bluete = (x: number, y: number, r: number) => reihe(5, (i) => { const w = (i * 6.283) / 5 - 1.57; return `M${z(x + Math.cos(w) * r - r * 0.6)} ${z(y + Math.sin(w) * r)}a${z(r * 0.6)} ${z(r * 0.6)} 0 1 0 ${z(r * 1.2)} 0a${z(r * 0.6)} ${z(r * 0.6)} 0 1 0 ${z(-r * 1.2)} 0z` }).join('')
  return <><Li d="M-57 -16q8 -9 14 -4M10 -17q8 -8 15 -3t14 -4" f={P.gruen.schatten} b={1.1} /><Fl d={bluete(-51, -21, 2.6) + bluete(18, -21, 2.6) + bluete(32, -21.500, 2.2)} f={a} /><Fl d={[[-51, -21], [18, -21], [32, -21.500]].map(([x, y]) => `M${x - 1.2} ${y}a1.200 1.200 0 1 0 2.400 0a1.200 1.200 0 1 0 -2.400 0z`).join('')} f={P.ocker.grund} /><Fl d="M-44 -19q3 -2.500 5 0q-3 1.800 -5 0zM25 -18.500q3 -2.500 5 0q-3 1.800 -5 0z" f={P.gruen.schatten} /></>
}
/** Motorhaube mit Kühlergrill, Kotflügel und Scheinwerfer; reicht von x = 37 bis 59 */
function Schnauze({ s, bug }: { s: Stufen; bug: Bug }) {
  const form = bug === 'rund' ? 'M37 -31H47Q57.500 -31 58.500 -22V-12H37z' : bug === 'kasten' ? 'M37 -33H56.500L58.500 -31V-12H37z' : 'M37 -31L57 -28.500V-12H37z'
  const kante = bug === 'rund' ? 'M37 -31H47Q56.500 -31 58.300 -23Q55 -29.300 47 -29.300H37z' : bug === 'kasten' ? 'M37 -33H56.500L58.500 -31v0.600H37z' : 'M37 -31L57 -28.500v1.500L37 -29.300z'
  return <>
    <Fl d={form} f={s.grund} /><Fl d="M37 -17h21.500v5H37z" f={s.schatten} /><Fl d={kante} f={s.kante} />
    <Li d="M40 -24.500h11M40 -22.500h11M40 -20.500h11" f={s.tief} b={0.8} /><Li d="M40 -24h11M40 -22h11M40 -20h11" f={s.licht} b={0.4} />
    <Li d="M38.200 -31v15" f={s.tief} b={0.7} /><Fl d="M54.500 -28h3.800v13h-3.800z" f={CHROM.grund} /><Li d="M55.500 -27.500v12M57 -27.500v12" f={DUNKEL} b={0.7} />
    <Fl d="M44 -32.800h1.600l2.400 -2.400l3.400 0.600l-2.600 0.800l-0.800 1.200z" f={CHROM.kante} />
    <Fl d="M57.200 -25.600h2.300a2.500 2.500 0 0 1 0 5h-2.300z" f={LAMPE} /><Fl d="M56 -26.200h1.700v6.200H56z" f={CHROM.licht} />
  </>
}
export function AndererJeep({ saat, leute = true, schlafen, raus, leer, dach, children }: WagenProps & { /** Gepäck und Wimpel auf dem Dach; im Stau sitzen dort Leute */ dach?: boolean; children?: ReactNode }) {
  const links = useContext(Gespiegelt)
  const j = JEEPS[((saat % 8) + 8) % 8]
  const [s, t] = [stufen(j.lack), stufen(j.dach)]
  const schrift = j.zier === P.ocker.licht || j.zier === P.creme.licht ? P.blau.schatten : N.weiss
  const blech = j.chrom ? CHROM : s
  return (
    <g>
      <path d="M-63 0.900q59 -3.200 125 -0.400l-8 3.200h-108z" fill="#26323a" opacity="0.32" />
      {dach && <g transform="translate(0 -53.500)"><Dach l={-52} r={20} art={j.last} saat={saat} /></g>}
      <Unterboden l={-57} r={56} /><Fl d="M-57 -13H54v4H-57z" f={EISEN.tief} />
      {/* offener Fahrgastraum: hinten dunkel, Sitzbank, gegenüberliegende Fensterreihe als heller Schimmer */}
      <Fl d="M-58 -50H38V-28H-58z" f={INNEN} /><Fl d={reihe(5, (i) => re(-50 + i * 15, -44, 9, 5)).join('')} f={mische(N.glas, INNEN, 0.62)} /><Fl d="M-56 -32.500H22v4.500H-56z" f={mische(j.dritt, INNEN, 0.6)} />
      {leute && !leer && [-45, -31, -17, -3, 11].map((x, i) => <Insasse key={x} x={x} y={-29.500} saat={saat + i * 4} schlaeft={schlafen && i !== 2} g={1.050} />)}
      {/* Seitenblech mit Bemalung, unten Zierkante */}
      <Fl d="M-59 -29.500H38.500V-12H-59z" f={blech.grund} />{j.chrom && <Fl d={reihe(16, (i) => re(-57 + i * 6, -28, 3, 15)).join('')} f={blech.licht} />}<Malerei j={j} />
      <Fl d="M-59 -29.500h2.800V-12H-59z" f={blech.schatten} /><Fl d="M-59 -13.400H38.500V-12H-59z" f={blech.tief} /><Fl d="M-59 -30.300H38.500v1.500H-59z" f={CHROM.licht} /><Fl d="M-59 -28.800H38.500v0.700H-59z" f={CHROM.tief} />
      {/* Namensschild mit Rahmen */}
      <Fl d="M-39 -26.600H6v10H-39z" f={CHROM.licht} /><Fl d="M-39 -17.400H6v0.800H-39z" f={CHROM.tief} /><Fl d="M-38 -25.700H5v8.300H-38z" f={j.zier} /><g transform={`translate(-16.500 -19.300)${links ? ' scale(-1 1)' : ''}`}><Text x={0} y={0} g={j.name.length > 10 ? 5.300 : 6} f={schrift} t={j.name} /></g>
      {/* Pfosten, Haltestange, Griffe */}
      <Fl d={reihe(5, (i) => re(-39 + i * 14, -50, 2, 20)).join('') + 'M-59 -50h3.200v20.500h-3.200z'} f={blech.grund} /><Fl d={reihe(5, (i) => re(-37.800 + i * 14, -50, 0.8, 20)).join('')} f={blech.kante} /><Li d="M-56 -46H22" f={CHROM.licht} b={0.8} />
      {j.plane && <><Fl d="M-56 -49H22v4.500H-56z" f={P.creme.grund} /><Fl d="M-56 -45.300H22v0.900H-56z" f={P.creme.schatten} /><Li d={reihe(7, (i) => `M${-50 + i * 11} -49v5`).join('')} f={P.rot.schatten} b={0.7} /></>}
      {!j.plane && <Fl d={`M-56 -49.500H22v1.500${reihe(13, () => 'q-1.500 2.600 -3 2.600t-3 -2.600').join('')}z`} f={j.zier} />}
      {/* Fahrerhaus mit schräger Scheibe */}
      <Rahmen d="M25 -46H34.800L38.300 -30H25z" s={blech} /><Fl d="M25 -46H34.800L38.300 -30H25z" f={INNEN} />{leute && !leer && !raus && <Insasse x={30} y={-29.800} saat={saat} haar="kappe" schlaeft={schlafen} g={1} />}<Fl d="M32.800 -46h2L38.300 -30h-2.600z" f={N.glas} o={0.750} /><Li d="M35.500 -47.500L39.500 -30.500" f={CHROM.licht} b={1.300} />
      <Fl d="M25 -27.500h11v13H25z" f={blech.licht} o={0.350} /><Li d="M24.300 -29V-13M37.300 -29V-13" f={blech.tief} b={0.700} /><Fl d="M26 -25h3.600v1.200h-3.600z" f={CHROM.kante} />
      <Schnauze s={s} bug={j.bug} />
      {/* Dach mit Vorsprung und Namensblende vorn */}
      <Fl d="M-61 -54.500Q-61 -55.500 -59 -55.500H37Q43 -55 45 -50.500V-48.800H-61z" f={t.grund} /><Fl d="M-61 -50.300H45v1.500H-61z" f={t.tief} /><Fl d="M-60.500 -55Q-60 -55.500 -59 -55.500H37Q41.500 -55 43.600 -52.500Q40 -54 36 -54H-60.500z" f={t.kante} /><Li d={reihe(8, (i) => `M${-48 + i * 12} -54v3.500`).join('')} f={t.schatten} b={0.700} /><Fl d={reihe(4, (i) => `M${-52 + i * 28} -52.300a0.900 0.900 0 1 0 1.800 0a0.900 0.900 0 1 0 -1.800 0z`).join('')} f={P.ocker.licht} />
      <Fl d="M38 -53.500l6.500 1v3h-6.500z" f={j.zier} />
      <Radhaus x={-36} r={9.300} s={blech} /><Fl d="M27.500 -10.500q0.500 -14.500 14.500 -14.500q13.500 0 14.500 12v2.500z" f={s.grund} /><Fl d="M27.500 -10.500q0.500 -14.500 14.500 -14.500q-10 2.500 -11 14.500z" f={s.schatten} /><Li d="M31.500 -20.500q4 -4 10.500 -4q12 0.200 14 10.500" f={s.kante} b={1.100} /><Radhaus x={42} r={9} s={s} />
      <Staub l={-58} r={30} y={-12} raeder={[-36]} saat={saat} o={0.300} /><Faenger x={-48} /><Faenger x={30} />
      <Fl d="M-60.500 -15h6v2.200h-6zM-62 -11.500h9v1.800h-9z" f={CHROM.licht} /><Li d="M-60 -48V-13" f={CHROM.licht} b={1.100} /><Stoss x={55} y={-13.500} b={7} h={4} />
      <Fl d="M-59.500 -25h2v3.500h-2z" f={P.rot.licht} /><Fl d="M-59.500 -21.500h2v2h-2z" f={P.ocker.licht} />
      <Spiegel x={37} y={-31} s={CHROM} /><Faehnchen x={52} y={j.bug === 'kasten' ? -33 : -30} h={8} f={j.dritt} />
      <Rad x={-36} r={7.600} /><Rad x={42} r={7.600} />
      {dach && j.wimpel && <Wimpel x0={-60} y0={-62} x1={42} y1={-60} n={13} farben={[j.zier, j.dritt, N.weiss]} />}{dach && j.wimpel && <Li d="M-60 -55v-8M42 -53v-8" f={CHROM.licht} b={0.800} />}
      {children}{raus && <Insasse x={31} y={-29.500} saat={saat} haar="kappe" raus arm={raus} />}
    </g>
  )
}
