// Fischdampfer, Lampenboot (Basnig), Schlepper mit Zuckerkahn, Ausflugsboot und die kleinen Kutter (STIL.md §30).
// y = 0 ist die Wasserlinie, Bug rechts. Jedes Boot hat seinen eigenen Rumpf.
import type { ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { BAMBUS, BLECH, EISEN, Fl, HOLZ, LAMPE, Li, re, reihe, stufen, Text, z, zufall } from '../bauten/teile'
import { MEER, Schwimmend } from './boote'
import { Reifen } from './faehren'
import { Anker, Bordwand, Bullaugen, Fenster, GLAS, Inseln, Lichtspiegel, Marken, Matrose, Reling, Rost, Wasserpass, WEISS as W } from './schiffsteile'
import { NurNacht, NurTag } from './spaet'

const O = stufen(P.ocker.grund)
const R = stufen(P.rot.grund)
const NETZ = stufen(mische(P.petrol.licht, P.gruen.licht, 0.4))
/** Netzhaufen: runde Wülste, Maschen, Schwimmer. Fuß bei y */
const Netz = ({ x, y, b, h, s = NETZ }: { x: number; y: number; b: number; h: number; s?: typeof NETZ }) => (
  <g transform={`translate(${x} ${y})`}>
    <Fl d={`M0 0q${z(b * 0.02)} ${z(-h * 0.8)} ${z(b * 0.24)} ${z(-h * 0.8)}q${z(b * 0.2)} ${z(-h * 0.45)} ${z(b * 0.44)} 0q${z(b * 0.28)} ${z(-h * 0.05)} ${z(b * 0.32)} ${z(h * 0.8)}z`} f={s.grund} />
    <Fl d={`M0 0q${z(b * 0.02)} ${z(-h * 0.8)} ${z(b * 0.24)} ${z(-h * 0.8)}q${z(-b * 0.08)} ${z(h * 0.5)} ${z(b * 0.1)} ${z(h * 0.8)}z`} f={s.schatten} /><Fl d={`M${z(b * 0.3)} ${z(-h * 0.88)}q${z(b * 0.18)} ${z(-h * 0.24)} ${z(b * 0.36)} ${z(h * 0.06)}q${z(-b * 0.18)} ${z(-h * 0.06)} ${z(-b * 0.36)} ${z(-h * 0.06)}z`} f={s.licht} />
    <Li d={reihe(6, (i) => `M${z(b * (0.08 + i * 0.13))} -0.500q${z(b * 0.08)} ${z(-h * 0.6)} ${z(b * 0.2)} ${z(-h * 0.7)}`).join('') + reihe(5, (i) => `M${z(b * (0.3 + i * 0.13))} -0.500q${z(-b * 0.02)} ${z(-h * 0.5)} ${z(-b * 0.16)} ${z(-h * 0.62)}`).join('')} f={s.schatten} b={0.5} />
    {reihe(5, (i) => <circle key={i} cx={z(b * (0.14 + i * 0.17))} cy={z(-h * (0.34 + zufall(i * 3 + x) * 0.4))} r="1.500" fill={i % 2 ? P.ocker.licht : P.terra.licht} />)}
  </g>
)
/** Fischkisten, gefüllt: silberne Fische schauen heraus */
const Fischkisten = ({ l }: { l: [number, number, string][] }) => (
  <>{l.map(([x, y, f]) => { const s = stufen(f); return <g key={`${x}/${y}`}><Fl d={reihe(4, (i) => `M${z(x + 1 + i * 2.6)} ${y - 6}q1.300 -2.600 3.400 -1.600l1.400 -1l-0.300 2.600z`).join('')} f={BLECH.kante} /><Fl d={re(x, y - 6, 12, 6)} f={s.grund} /><Fl d={re(x, y - 6, 12, 1.3)} f={s.kante} /><Fl d={re(x + 2, y - 3.6, 8, 1)} f={s.schatten} /></g> })}</>
)

/** LUCKY CATCH: Fischkutter aus Stahl. Hoher Bug, tiefes Arbeitsdeck, Netztrommel am Heckgalgen, Ladebaum, viel Rost */
export function Fischdampfer({ name }: { name: string }) {
  const B = stufen(P.blau.grund)
  const rumpf = 'M-112 -30Q-60 -23 -8 -25Q40 -28 68 -40Q92 -50 118 -60Q108 -24 86 3H-98Q-110 -10 -112 -30z'
  return (
    <>
      <Schwimmend art="mittel" takt={13} von={-102} bis={88} f={P.blau.grund} tiefe={12}>
        {/* Heckgalgen mit Netztrommel */}
        <Li d="M-104 -28L-97 -66M-66 -26L-73 -66" f={O.schatten} b={4} /><Li d="M-102.500 -28L-95.500 -66M-64.500 -26L-71.500 -66" f={O.licht} b={1.200} /><Fl d={re(-101, -69, 33, 4.5)} f={O.grund} /><Fl d={re(-101, -69, 33, 1.300)} f={O.kante} /><Li d="M-90 -65v12M-79 -65v9" f={EISEN.grund} b={0.9} /><circle cx="-90" cy="-52" r="2" fill={EISEN.grund} />
        <circle cx="-84" cy="-38" r="14" fill={EISEN.schatten} /><circle cx="-84" cy="-38" r="11.800" fill={NETZ.grund} /><path d="M-95 -42a11.800 11.800 0 0 0 5 14a13 13 0 0 1 -5 -14z" fill={NETZ.schatten} /><path d="M-84 -49.800a11.800 11.800 0 0 1 11.500 9.500a14 14 0 0 0 -11.500 -9.500z" fill={NETZ.licht} /><Li d="M-94 -44q10 -5 20 0M-95.500 -38q11 -5 23 0M-94 -32q10 -4 20 0M-90 -47q-3 9 0 19M-84 -49.500v23M-78 -47q3 9 0 19" f={NETZ.schatten} b={0.6} /><circle cx="-84" cy="-38" r="3" fill={EISEN.grund} /><circle cx="-84" cy="-38" r="1.200" fill={EISEN.kante} />
        {/* Mast, Ladebaum mit vollem Netz, Drähte */}
        <Li d="M-2 -90L-97 -66M-2 -90L112 -58M-2 -78L-52 -70" f={EISEN.grund} b={0.7} /><Li d="M0 -30L-52 -70" f={HOLZ.schatten} b={3} /><Li d="M0.500 -31L-51 -71" f={HOLZ.kante} b={0.8} /><Li d="M-2 -26V-92" f={EISEN.grund} b={3.400} /><Li d="M-1 -26V-92" f={EISEN.licht} b={0.9} /><Li d="M-12 -80h20" f={EISEN.grund} b={1.500} />
        <Li d="M-51.500 -70v10" f={EISEN.grund} b={0.8} /><Fl d="M-53 -61q-9 8 -8 17q5 7 10 7t9 -7q0 -10 -9 -17z" f={BLECH.licht} /><Fl d="M-53 -61q-9 8 -8 17q3 4 5 5.500q-3 -13 3 -22.500z" f={BLECH.schatten} /><Fl d={reihe(9, (i) => `M${z(-58 + (i % 3) * 5)} ${z(-52 + Math.floor(i / 3) * 5)}q2 -1.800 4 0q-2 1.800 -4 0z`).join('')} f={N.weiss} /><Li d="M-59 -48l14 8M-60 -43l9 5.500M-56 -55l13 9M-46 -55l-13 9M-44 -48l-14 9" f={NETZ.schatten} b={0.6} />
        {/* Arbeitsdeck: Kisten, sortierende Leute */}
        <Fischkisten l={[[-62, -23, P.petrol.licht], [-49, -23, P.terra.licht], [-30, -23.500, P.blau.licht], [-30, -30, P.ocker.licht], [-17, -23.500, P.terra.licht]]} />
        <Matrose x={-66} y={-20} i={3} g={0.78} pose="winkt" /><Matrose x={-38} y={-20} i={0} g={0.78} /><Matrose x={-22} y={-20} i={2} g={0.78} spiegel />
        {/* Deckshaus mit Tür und Bullaugen, darüber schmaleres Steuerhaus mit schrägen Scheiben */}
        <Fl d="M8 -26V-51H62V-36z" f={W.grund} /><Fl d={re(8, -51, 9, 26)} f={W.schatten} /><Fl d="M56 -51h6v15h-6z" f={W.kante} /><Fl d={re(20, -47, 8, 19)} f={B.grund} /><Fl d={re(20, -47, 2, 19)} f={B.schatten} /><Fl d={re(22.500, -44.500, 4, 5)} f={GLAS} /><Bullaugen l={[[36, -43], [45, -43], [54, -43]]} r={2.500} saat={2} />
        <Fl d={re(4, -53.500, 62, 2.800)} f={R.grund} /><Fl d={re(4, -53.500, 62, 0.9)} f={R.kante} /><Fl d={re(8, -50.700, 54, 1.300)} f={W.tief} />
        <Fl d="M18 -53V-73H54L58 -53z" f={W.grund} /><Fl d={re(18, -73, 7, 20)} f={W.schatten} /><Fl d="M50 -73h4l4 20h-4z" f={W.kante} /><Fl d="M28 -69.500H52l1.800 9H28z" f={GLAS} /><Fl d="M32 -60.500l4.500 -9h3.500l-4.500 9zM45 -60.500l4 -9h2l-3.500 9z" f={N.glas} o={0.8} /><Li d="M36 -69.500v9M44.500 -69.500l0.600 9" f={W.schatten} b={1.200} /><NurNacht><Fl d="M28 -69.500h7.500v9h-7.500zM37 -69.500h7l0.500 9h-7.500z" f={LAMPE} o={0.85} /></NurNacht>
        <Fl d="M12 -76.500H60l2.500 3.300H12z" f={R.grund} /><Fl d="M12 -76.500H60l0.700 1H12z" f={R.kante} /><Fl d={re(17, -73.300, 38, 1.400)} f={W.tief} /><Reling an={[[8, -53.500], [18, -53.500]]} h={5} schritt={5} />
        <Li d="M24 -76.500v-9M20 -85.500h10M50 -76.500v-13" f={EISEN.licht} b={1.200} /><Fl d={re(17.500, -87.500, 13, 1.800)} f={W.licht} /><circle cx="50" cy="-90" r="1.300" fill={LAMPE} /><Inseln l={[[33, -76.500]]} g={0.95} />
        {/* Schornstein und Wäscheleine */}
        <Fl d="M9 -53.500V-70h7v16.500z" f={EISEN.grund} /><Fl d={re(9, -66, 7, 3.500)} f={O.grund} /><Fl d={re(8.300, -71.300, 8.400, 1.800)} f={EISEN.dunkel} />
        <Li d="M61 -56Q82 -54 103 -58" f={N.weiss} b={0.5} /><g className="waesche"><Fl d="M68 -55.500h6.500v7h-6.500z" f={P.rot.licht} /><Fl d="M78 -55h6l-0.500 8h-5z" f={P.blau.licht} /><Fl d="M88 -55.500h7v6.500h-7z" f={P.ocker.licht} /></g>
        <Bordwand id="fischdampfer" umriss={rumpf} s={B} von={-114} bis={120} oben={-34} gang={9} platte={31} saat={21}>
          <Fl d="M-114 -32h18Q-96 -10 -86 3H-104z" f={B.tief} o={0.6} /><Fl d="M118 -60Q108 -24 86 3h-6Q100 -26 109 -56z" f={B.licht} /><Fl d="M44 -34Q74 -42 100 -52Q92 -28 76 -10Q74 -28 44 -34z" f={B.schatten} o={0.7} />
          <Wasserpass von={-114} bis={104} h={8} saat={14} />
          <Rost l={[[-102, -23, 6, 16], [-70, -19, 5, 14], [-44, -18, 4, 10], [-14, -18, 7, 17], [18, -20, 5, 13], [46, -25, 6, 19], [64, -32, 4, 14]]} o={0.75} />
          <Fl d={[-68, -42, -12, 20].map((x) => re(x, -20, 5, 1.800)).join('')} f={B.dunkel} />
        </Bordwand>
        <Li d="M-112 -30Q-60 -23 -8 -25Q40 -28 68 -40Q92 -50 118 -60" f={W.schatten} b={3.600} /><Li d="M-112 -30.800Q-60 -23.800 -8 -25.800Q40 -28.800 68 -40.800Q92 -50.800 118 -60.800" f={W.kante} b={1.400} />
        <Text x={-20} y={-10.500} g={8.600} f={N.weiss} t={name} /><Anker x={92} y={-33} g={0.95} s={B} /><Marken x={78} y={-22} n={4} /><Reifen an={[[-88, -14], [-62, -13], [32, -14], [58, -18]]} r={4.200} />
        <Reling an={[[70, -42], [94, -52], [116, -61]]} h={5.500} schritt={6} /><Matrose x={84} y={-46} i={1} g={0.78} />
        <NurNacht>{[-97, -84, -72].map((x) => <circle key={x} cx={x} cy="-63.500" r="1.500" fill={LAMPE} />)}<circle cx="-10" cy="-78" r="1.700" fill={LAMPE} /><circle cx="6" cy="-78" r="1.700" fill={LAMPE} /></NurNacht>
      </Schwimmend>
      <Lichtspiegel l={[[-84, 20, 18], [-6, 14, 18], [40, 16, 14]]} />
    </>
  )
}

/** NIGHT STAR: Basnig, das Lampenfischerboot der Visayas. Schmaler Holzrumpf mit steilem Bug, weite Bambusausleger, Lampen mit Schirmen, Senknetz */
export function Basnig({ name }: { name: string }) {
  const G = stufen(P.gruen.grund)
  const kante = 'M-140 -38Q-96 -25 -40 -23H44Q96 -25 146 -62'
  const rumpf = 'M-140 -38Q-96 -25 -40 -23H44Q96 -25 146 -62Q132 -16 98 3H-106Q-130 -10 -140 -38z'
  const masten: [number, number][] = [[-52, -80], [16, -86], [74, -76]]
  // Lampen unter den beiden Querbäumen, nach außen tiefer
  const lampen = reihe(15, (i) => { const x = -126 + i * 18; return [x, -58 + Math.abs(x - 6) * 0.075] as [number, number] })
  const baum = `M-134 -46Q6 -71 138 -47`
  return (
    <>
      <Schwimmend art="mittel" takt={15} von={-104} bis={98} f={P.gruen.grund} tiefe={11} davor={
        <>
          {/* vordere Ausleger: gebogene Arme, doppelter Schwimmer */}
          <Li d="M-84 -26Q-98 -20 -94 13M-28 -24Q-42 -18 -38 13M32 -24Q18 -18 22 13M84 -28Q72 -20 76 13" f={BAMBUS.tief} b={3.600} rund /><Li d="M-84 -26.600Q-97.400 -20 -93.400 13M-28 -24.600Q-41.400 -18 -37.400 13M32 -24.600Q18.600 -18 22.600 13M84 -28.600Q72.600 -20 76.600 13" f={BAMBUS.licht} b={1.500} rund />
          <Li d="M-124 18.500H108" f={MEER.tief} b={3} o={0.55} rund /><Li d="M-128 14.600H112q14 -0.500 22 -6" f={BAMBUS.tief} b={4.600} rund /><Li d="M-128 13.600H112q14 -0.500 22 -6" f={BAMBUS.grund} b={3.600} rund /><Li d="M-128 12.700H112" f={BAMBUS.kante} b={1} rund /><Li d={reihe(14, (i) => `M${-118 + i * 17} 12v3.600`).join('')} f={BAMBUS.tief} b={0.8} /><Li d="M-97 11l6 5M-91 11l-6 5M-41 11l6 5M-35 11l-6 5M19 11l6 5M25 11l-6 5M73 11l6 5M79 11l-6 5" f={P.rot.licht} b={1.200} /><Li d="M-88 -30l7 6M-81 -30l-7 6M-32 -28l7 6M-25 -28l-7 6M28 -28l7 6M35 -28l-7 6M80 -32l7 6M87 -32l-7 6" f={P.rot.licht} b={1.300} /><Fl d={reihe(15, (i) => { const q = zufall(i * 2.7); const x = -128 + i * 16 + q * 5; const w = 7 + q * 7; return `M${z(x)} 16.800q${z(w * 0.4)} ${z(-1.4 - q)} ${z(w)} 0.200q${z(-w * 0.5)} 1.500 ${z(-w)} -0.200z` }).join('')} f={N.weiss} />
        </>
      }>
        {/* hinterer Ausleger */}
        <Li d="M-130 -31H118q12 -1 18 -5" f={BAMBUS.schatten} b={3} rund /><Li d="M-130 -31.700H118" f={BAMBUS.licht} b={0.8} rund />
        {/* Masten und Drähte bis zu den Enden der Bäume */}
        <Li d={masten.map(([x, y]) => `M${x} ${y + 3}L-134 -46M${x} ${y + 3}L138 -47`).join('') + 'M16 -84L146 -61M-52 -78L-139 -38'} f={EISEN.grund} b={0.6} />
        {masten.map(([x, y], i) => <g key={x}><Li d={`M${x} -22V${y}`} f={HOLZ.schatten} b={3.600} /><Li d={`M${x + 1} -22V${y}`} f={HOLZ.kante} b={1} /><Li d={`M${x} ${y + 12}v5M${x} ${y + 22}v5`} f={[P.rot.grund, P.ocker.licht, P.blau.licht][i]} b={3.700} /></g>)}
        <Fl d="M16 -88l15 3.500l-15 3.500z" f={P.rot.licht} />
        <Li d={baum} f={BAMBUS.tief} b={3} rund /><Li d="M-134 -46.700Q6 -71.700 138 -47.700" f={BAMBUS.licht} b={1.200} rund />
        {/* Senknetz, zum Trocknen zwischen den Masten gerafft */}
        <Fl d="M-50 -56Q-18 -40 14 -58V-52Q-18 -28 -50 -48z" f={NETZ.grund} o={0.9} /><Fl d="M-50 -50Q-18 -32 14 -54V-52Q-18 -28 -50 -48z" f={NETZ.schatten} /><Li d={reihe(9, (i) => `M${-48 + i * 7} ${z(-55 + Math.sin((i / 8) * Math.PI) * 7)}l4 ${z(6 + Math.sin((i / 8) * Math.PI) * 4)}`).join('')} f={NETZ.tief} b={0.5} />
        {/* Lampen mit Blechschirm */}
        <Li d={lampen.map(([x, y]) => `M${x} ${z(y - 6)}v5`).join('')} f={EISEN.grund} b={0.8} /><Fl d={lampen.map(([x, y]) => `M${z(x - 5.4)} ${z(y + 3)}q1 -4.400 3.600 -4.800h3.600q2.600 0.400 3.600 4.800z`).join('')} f={BLECH.licht} /><Fl d={lampen.map(([x, y]) => `M${z(x - 5.4)} ${z(y + 3)}q1 -4.400 3.600 -4.800h1.200q-1.200 1.500 -1.400 4.800z`).join('')} f={BLECH.schatten} /><NurTag><Fl d={lampen.map(([x, y]) => `M${z(x - 2)} ${z(y + 3)}h4q0.300 2.600 -2 2.800q-2.300 -0.200 -2 -2.800z`).join('')} f={N.glas} /></NurTag>
        <NurNacht>{lampen.map(([x, y]) => <circle key={x} cx={x} cy={z(y + 3.6)} r="2.300" fill={LAMPE} />)}</NurNacht><NurNacht>{lampen.map(([x, y]) => <circle key={x} cx={x} cy={z(y + 4)} r="6" fill={LAMPE} opacity="0.3" />)}</NurNacht>
        {/* Deckshaus hinten, davor Netz, Eiskiste, Leute */}
        <Fl d={re(-106, -51, 42, 26)} f={W.grund} /><Fl d={re(-106, -51, 8, 26)} f={W.schatten} /><Fl d={re(-68, -51, 4, 26)} f={W.kante} /><Fl d={re(-106, -34, 42, 4)} f={P.terra.licht} /><Fenster l={[[-94, -46, 8, 7], [-82, -46, 8, 7]]} hell={0.9} saat={3} /><Fl d="M-112 -54.500q26 -5 52 0v3q-26 -4 -52 0z" f={R.grund} /><Fl d="M-112 -54.500q26 -5 52 0v1q-26 -4.600 -52 0z" f={R.kante} /><Li d="M-100 -56v-7M-104 -63h8" f={EISEN.grund} b={1} />
        <Netz x={34} y={-21} b={34} h={13} /><Fl d={re(-30, -32, 15, 10)} f={mische(P.blau.licht, N.weiss, 0.4)} /><Fl d={re(-31, -33.400, 17, 2.400)} f={N.weiss} /><Fl d={re(-30, -32, 3, 10)} f={P.blau.licht} />
        <Matrose x={-42} y={-20} i={4} g={0.8} pose="winkt" /><Matrose x={-6} y={-20} i={0} g={0.8} last="korb" /><Matrose x={26} y={-20} i={2} g={0.8} /><Matrose x={92} y={-26} i={3} g={0.8} />
        {/* Holzrumpf mit bunten Streifen */}
        <Bordwand id="basnig" umriss={rumpf} s={G} von={-142} bis={148} oben={-30} gang={5} platte={70} saat={31}>
          <path d={kante} transform="translate(0 4)" fill="none" stroke={O.licht} strokeWidth="4.400" /><path d={kante} transform="translate(0 7.400)" fill="none" stroke={R.grund} strokeWidth="2.800" /><path d={kante} transform="translate(0 9.500)" fill="none" stroke={W.licht} strokeWidth="1.400" />
          <Fl d="M-142 -40h18Q-112 -10 -92 3H-112z" f={G.tief} o={0.45} /><Fl d="M146 -62Q132 -16 98 3h-8Q122 -18 136 -56z" f={N.weiss} o={0.28} />
          <Fl d="M-142 -3.500H126L110 3H-124z" f={mische(P.gruen.schatten, N.dunkel, 0.45)} /><Fl d="M-142 -4.300H126v0.900H-142z" f={W.grund} />
        </Bordwand>
        <Li d={kante} f={HOLZ.schatten} b={3} /><Li d="M-140 -38.700Q-96 -25.700 -40 -23.700H44Q96 -25.700 146 -62.700" f={HOLZ.kante} b={1} /><Text x={-10} y={-6.600} g={6.200} f={N.weiss} t={name} />
        <path d="M112 -27q3.400 -2.600 7.500 -2.600q-0.500 4.600 -4 5.600q-2.800 0.200 -3.500 -3z" fill={N.weiss} /><circle cx="116.200" cy="-27" r="1.200" fill={N.dunkel} />
      </Schwimmend>
      <Lichtspiegel l={[[-100, 14, 20], [-64, 12, 16], [-28, 14, 20], [8, 14, 18], [44, 14, 20], [80, 12, 16], [112, 12, 16]]} />
    </>
  )
}

/** Zuckerkahn ohne Antrieb: langer Kasten mit schrägen Enden, Lukendeckel, Säcke, zum Teil unter Plane */
export function Zuckerkahn() {
  const K = stufen(mische(P.terra.schatten, EISEN.grund, 0.35))
  const S = stufen(P.creme.licht)
  const G = stufen(P.gruen.grund)
  const sack = (x: number, y: number) => `M${z(x + 0.8)} ${z(y)}q-1.800 -2.800 0 -5.600h10q1.800 2.800 0 5.600z`
  const saecke = reihe(4, (r) => reihe(7 - r, (i) => [-20 + r * 5.500 + i * 11.500, -27 - r * 5.400] as [number, number])).flat()
  return (
    <Schwimmend art="mittel" takt={11} von={-100} bis={98} f={P.terra.schatten} tiefe={11}>
      {/* Luken: Plane, offene Ladung, Deckel */}
      <Fl d={reihe(6, (i) => sack(-98 + i * 11.200, -26)).join('')} f={S.grund} /><Fl d={reihe(6, (i) => re(-94.500 + i * 11.200, -30, 4.500, 1.900)).join('')} f={P.rot.licht} /><Fl d="M-99 -31l3 -9l7 -1.500l2 -6l8 -1l2 -4.500h23l2.500 4.500l8 1l2 6l7 1.500l3.500 9l-6 1.500l-6 -2l-7 2.500l-7 -2l-8 2l-7 -2.500l-8 2.500l-7 -2l-7 2z" f={G.grund} /><Fl d="M-99 -31l3 -9l7 -1.500l2 -6l8 -1l-2 8l-5 9.500l-2 1l-5 -3z" f={G.schatten} /><Fl d="M-77 -53h23l2.500 4.500l8 1l-8 1.500l-23 -2z" f={G.licht} /><Li d="M-79 -48.500l-4 18M-66 -53l-1 24M-51.500 -48.500l4 18M-96 -40q31 -4 62 0" f={BAMBUS.licht} b={0.9} />
      <Fl d={saecke.map(([x, y]) => sack(x, y)).join('')} f={S.grund} /><Fl d={saecke.map(([x, y]) => `M${z(x + 0.8)} ${z(y)}q-1.100 -1.600 -0.700 -2.200h11.400q0.400 0.600 -0.700 2.200z`).join('')} f={S.schatten} /><Fl d={saecke.filter((_, i) => i % 3 !== 2).map(([x, y]) => re(x + 3.600, y - 4.200, 4.500, 1.900)).join('')} f={P.rot.licht} />
      <Fl d={re(67, -30, 26, 4)} f={P.blau.schatten} /><Fl d={re(67, -34, 26, 4)} f={P.blau.grund} /><Fl d={re(67, -38, 26, 4)} f={P.blau.licht} /><Fl d={reihe(3, (r) => re(67, -38 + r * 4, 26, 0.800)).join('')} f={stufen(P.blau.grund).kante} />
      <Fl d={re(-98, -26, 194, 6)} f={K.licht} /><Fl d={re(-98, -26, 194, 1.200)} f={K.kante} /><Fl d={reihe(16, (i) => re(-94 + i * 12.300, -25, 1.400, 5)).join('')} f={K.schatten} />
      <Matrose x={-104} y={-19} i={0} g={0.84} /><Matrose x={12} y={-42.500} i={3} g={0.84} pose="winkt" /><Matrose x={58} y={-26} i={1} g={0.84} last="korb" />
      <Bordwand id="zuckerkahn" umriss="M-116 -20H114L112 -12L96 3H-98L-114 -12z" s={K} von={-118} bis={116} oben={-20} gang={8} platte={29} saat={41}>
        <Fl d="M-118 -20h8L-92 3H-104z" f={K.tief} o={0.6} /><Fl d="M116 -20H106L88 3H100z" f={K.licht} o={0.7} /><Wasserpass von={-118} bis={116} h={5} saat={22} f={mische(P.rot.schatten, N.dunkel, 0.3)} />
        <Rost l={[[-96, -15, 6, 12], [-52, -15, 5, 10], [-8, -15, 7, 13], [40, -15, 5, 10], [78, -15, 6, 12]]} o={0.8} />
      </Bordwand>
      <Fl d="M-117 -22H115v3.600H-117z" f={EISEN.grund} /><Fl d="M-117 -22H115v1H-117z" f={EISEN.kante} /><Reifen an={[[-78, -10], [-34, -10], [14, -10], [60, -10]]} r={4.400} /><Marken x={98} y={-15} n={3} /><Marken x={-104} y={-15} n={3} />
      {[-110, 104].map((x) => <g key={x}><Fl d={re(x - 2, -27, 2.400, 5) + re(x + 2, -27, 2.400, 5) + re(x - 3, -28.300, 8.400, 1.800)} f={EISEN.dunkel} /></g>)}
      <Li d="M108 -22v-15" f={EISEN.schatten} b={1.200} /><circle cx="108" cy="-38" r="1.800" fill={LAMPE} /><Li d="M-112 -22v-15" f={EISEN.schatten} b={1.200} /><circle cx="-112" cy="-38" r="1.800" fill={LAMPE} />
    </Schwimmend>
  )
}
/** Schlepper: kurz und bullig, dicker Gummiwulst, Reifenreihe, hohes Steuerhaus mit Rundumsicht, zwei Schornsteine, Schlepphaken */
export function Schlepper() {
  const T = stufen(P.petrol.grund)
  return (
    <Schwimmend art="mittel" takt={12} von={-50} bis={54} f={P.petrol.grund} tiefe={9}>
      <Li d="M-92 -20Q-70 -9 -38 -27" f={BAMBUS.tief} b={2.600} rund /><Li d="M-92 -20.400Q-70 -9.400 -38 -27.400" f={BAMBUS.licht} b={1.300} rund />
      <Fl d="M-44 -22v-6h12v6z" f={EISEN.grund} /><Fl d="M-42 -28v-5h8v5z" f={O.grund} /><Fl d="M-42 -33h8v1.200h-8z" f={O.kante} /><circle cx="-26" cy="-27" r="5" fill={EISEN.schatten} /><circle cx="-26" cy="-27" r="3" fill={BAMBUS.grund} />
      <Fl d="M-18 -39v-23h7v23zM-9 -39v-23h7v23z" f={R.grund} /><Fl d="M-18 -39v-23h2.600v23zM-9 -39v-23h2.600v23z" f={R.schatten} /><Fl d={re(-18, -57, 7, 3.400) + re(-9, -57, 7, 3.400)} f={W.kante} /><Fl d={re(-18.700, -63.500, 8.400, 2) + re(-9.700, -63.500, 8.400, 2)} f={EISEN.dunkel} />
      <Fl d="M-18 -22V-40H36L40 -24z" f={W.grund} /><Fl d={re(-18, -40, 9, 18)} f={W.schatten} /><Fl d="M31 -40h5l4 16h-5z" f={W.kante} /><Fl d={re(-4, -37, 7, 15)} f={T.grund} /><Fl d={re(-2.500, -35, 4, 4)} f={GLAS} /><Bullaugen l={[[12, -32], [21, -32], [30, -32]]} r={2.400} saat={6} hell={0.8} />
      <Fl d={re(-21, -42, 62, 2.600)} f={O.grund} /><Fl d={re(-21, -42, 62, 0.8)} f={O.kante} />
      <Fl d="M4 -42V-61H32L35 -42z" f={W.grund} /><Fl d={re(4, -61, 5, 19)} f={W.schatten} /><Fl d="M7 -58H30.500l1.600 9H7z" f={GLAS} /><Fl d="M11 -49l4.500 -9h3l-4.500 9zM24 -49l3.500 -9h2l-3.500 9z" f={N.glas} o={0.85} /><Li d="M14.500 -58v9M22.500 -58l0.500 9" f={W.kante} b={1.300} /><NurNacht><Fl d="M7 -58h6.800v9h-6.800zM15.200 -58h6.700l0.500 9h-7.200z" f={LAMPE} o={0.85} /></NurNacht>
      <Fl d="M0 -64H37l1.500 3H0z" f={O.grund} /><Fl d="M0 -64H37l0.500 0.900H0z" f={O.kante} /><Li d="M18 -64v-15M12 -74h12" f={EISEN.grund} b={1.400} /><Fl d={re(12, -69, 12, 1.600)} f={W.licht} /><circle cx="18" cy="-80" r="1.600" fill={LAMPE} /><Fl d="M29 -64v-4h6v4z" f={EISEN.grund} /><Fl d="M35 -68l3 -1.500v7l-3 -1.500z" f={LAMPE} />
      <Matrose x={-30} y={-18} i={2} g={0.84} pose="winkt" /><Matrose x={46} y={-24} i={0} g={0.84} />
      <Bordwand id="schlepper" umriss="M-54 -24H16Q42 -26 64 -40Q62 -14 50 3H-46Q-53 -8 -54 -24z" s={T} von={-56} bis={66} oben={-26} gang={9} platte={27} saat={51}>
        <Fl d="M-56 -26h12Q-42 -8 -36 3H-50z" f={T.tief} o={0.6} /><Fl d="M64 -40Q62 -14 50 3h-6Q56 -16 57 -36z" f={T.kante} o={0.7} /><Wasserpass von={-56} bis={62} h={6} saat={17} /><Rost l={[[-34, -13, 4, 9], [2, -13, 5, 9], [30, -14, 4, 10]]} o={0.5} />
      </Bordwand>
      {/* Gummiwulst mit Wulstringen, am Bug ein dickes Kissen */}
      <Li d="M-54 -21H16Q42 -23 64 -37" f={EISEN.dunkel} b={6} rund /><Li d="M-54 -22.700H16Q42 -24.700 63 -38" f={EISEN.licht} b={1} rund /><Li d={reihe(12, (i) => `M${-48 + i * 6.600} -24v6`).join('')} f={EISEN.grund} b={0.8} /><Fl d="M58 -41q9 -3 9 4q0 13 -7 21q-4 -1 -3 -6q3 -10 1 -19z" f={EISEN.dunkel} /><Li d="M61 -36.500h5.500M61 -31h5M60.500 -25.500h5" f={EISEN.licht} b={0.8} />
      <Reifen an={[[-42, -10], [-26, -10], [-10, -10], [6, -10], [22, -11], [38, -14]]} r={4} /><NurNacht><circle cx="38" cy="-46" r="1.400" fill={P.gruen.licht} /></NurNacht>
    </Schwimmend>
  )
}

/** Ausflugsboot auf dem Fluss: flacher Holzrumpf, Fransendach auf gedrechselten Stützen, Bänke, Rettungsringe, Steuermann vorn */
export function Ausflugsboot() {
  const T = stufen(P.petrol.grund)
  const D = stufen(P.rot.grund)
  const gaeste = [-58, -46, -30, -18, -2, 10]
  return (
    <>
      <Schwimmend art="kutter" von={-74} bis={70} f={P.petrol.grund} tiefe={8}>
        <Fl d={re(-84, -12, 8, 11)} f={EISEN.grund} /><Fl d={re(-84, -12, 8, 2)} f={EISEN.licht} /><Li d="M-80 -2v5" f={EISEN.dunkel} b={2} />
        {gaeste.map((x, i) => <g key={x}><Fl d={re(x - 6, -17, 1.600, 12) + re(x - 6, -11, 9, 1.600)} f={HOLZ.licht} /><Matrose x={x} y={-6} i={i} g={0.86} pose="sitzt" spiegel={i % 3 === 1} /></g>)}
        <Matrose x={40} y={-7} i={3} g={0.92} /><Fl d="M46 -8v-9l8 -1.500v10.500z" f={HOLZ.grund} /><Fl d="M46 -17l8 -1.500v1.600l-8 1.500z" f={HOLZ.kante} /><circle cx="50" cy="-20" r="4" fill="none" stroke={HOLZ.licht} strokeWidth="1.300" /><Li d="M46 -20h8M50 -24v8" f={HOLZ.licht} b={0.8} />
        {/* Dach mit Fransen, Laternen, Girlande */}
        {[-68, -38, -10, 20, 48].map((x) => <g key={x}><Fl d={re(x - 1, -41, 2, 32)} f={W.grund} /><Fl d={re(x - 1, -41, 0.7, 32)} f={W.schatten} /><Fl d={re(x - 1.700, -30, 3.400, 1.400) + re(x - 1.700, -18, 3.400, 1.400)} f={O.grund} /></g>)}
        <Fl d="M-78 -42Q-12 -53 58 -42l3 1.500H-80z" f={D.grund} /><Fl d="M-78 -42Q-12 -53 58 -42Q-12 -50 -78 -42z" f={D.kante} /><Fl d={reihe(6, (i) => { const x = -66 + i * 22; const y = (q: number) => -42 - 5.300 * (1 - ((q + 10) / 68) ** 2); return `M${x} ${z(y(x))}h11V-41h-11z` }).join('')} f={W.licht} /><Fl d={reihe(17, (i) => `M${z(-80 + i * 8.300)} -41h8.300v1.500q-4.150 5.500 -8.300 0z`).join('')} f={D.grund} /><Fl d={reihe(8, (i) => `M${z(-71.700 + i * 16.600)} -41h8.300v1.500q-4.150 5.500 -8.300 0z`).join('')} f={W.licht} />
        <Fl d="M-6 -47v-9h1.200v9z" f={HOLZ.schatten} /><Fl d="M-5 -56l11 2.500l-11 2.500z" f={O.licht} />{[-53, -24, 5, 34].map((x, i) => <g key={x}><Li d={`M${x} -37v3`} f={EISEN.grund} b={0.6} /><Fl d={`M${x - 2.400} -34h4.800l0.800 2.500l-0.800 2.500h-4.800l-0.800 -2.500z`} f={i % 2 ? P.rot.licht : LAMPE} /></g>)}
        <Bordwand id="ausflugsboot" umriss="M-80 -12H56Q74 -13 90 -22Q82 -5 70 3H-70Q-79 -3 -80 -12z" s={W} von={-82} bis={92} oben={-14} gang={4} platte={52} saat={61}>
          <Fl d="M-82 -6.500H92V3H-82z" f={T.grund} /><Fl d="M-82 -2H92V3H-82z" f={T.schatten} /><Fl d="M-82 -7.500H92v1.300H-82z" f={O.grund} /><Fl d="M-82 -14h11Q-70 -3 -62 3H-76z" f={T.tief} o={0.35} /><Fl d="M90 -22Q82 -5 70 3h-5Q78 -8 84 -20z" f={N.weiss} o={0.5} />
        </Bordwand>
        <Li d="M-80 -12.500H56Q74 -13.500 90 -22.500" f={HOLZ.schatten} b={2.600} /><Li d="M-80 -13.200H56Q74 -14.200 90 -23.200" f={HOLZ.kante} b={0.9} />
        {[-53, 5].map((x) => <g key={x}><circle cx={x} cy="-6.500" r="4" fill="none" stroke={W.licht} strokeWidth="2.600" /><path d={`M${x - 4} -6.500a4 4 0 0 1 4 -4M${x + 4} -6.500a4 4 0 0 1 -4 4`} fill="none" stroke={P.rot.licht} strokeWidth="2.600" /></g>)}
        <Reling an={[[56, -14], [72, -16], [88, -23]]} h={6} schritt={7} />
        <NurNacht>{[-53, -24, 5, 34].map((x) => <circle key={x} cx={x} cy="-31.500" r="2" fill={LAMPE} />)}<Li d="M-78 -40.500H60" f={LAMPE} b={0.9} o={0.7} /></NurNacht>
      </Schwimmend>
      <Lichtspiegel l={[[-52, 12, 15], [-22, 12, 12], [8, 12, 15], [36, 10, 12]]} />
    </>
  )
}

/** Drei kleine Kutter mit eigenen Rümpfen: 0 Schleppnetz (Haus hinten, hoher Bug), 1 Lampenboot (Haus vorn, Spiegelheck), 2 Holzboot mit Sonnendach */
export function Kutter({ f = P.petrol.grund, art = 0, takt, fahrt, children }: { f?: string; art?: number; takt?: number; fahrt?: boolean; children?: ReactNode }) {
  const s = stufen(f)
  const v = art % 3
  const dach = stufen(f === P.rot.grund ? [P.petrol.grund, P.blau.grund, P.petrol.grund][v] : [P.rot.grund, P.petrol.grund, P.ocker.grund][v])
  const rumpf = ['M-46 -15Q-10 -12 14 -14Q34 -17 54 -28Q50 -8 38 3H-38Q-45 -4 -46 -15z', 'M-46 -20L-42 3H36Q48 -6 53 -25Q40 -19 20 -17.500Q-14 -15.500 -46 -20z', 'M-52 -23Q-34 -13 -6 -12.500Q26 -13 56 -29Q48 -5 32 3H-32Q-46 -6 -52 -23z'][v]
  const kante = ['M-46 -15Q-10 -12 14 -14Q34 -17 54 -28', 'M-46 -20Q-14 -15.500 20 -17.500Q40 -19 53 -25', 'M-52 -23Q-34 -13 -6 -12.500Q26 -13 56 -29'][v]
  const id = `kutter${v}`
  return (
    <g data-fuss="Kutter"><Schwimmend art="kutter" takt={takt} von={-40} bis={40} f={f} tiefe={8} fahrt={fahrt}>
      {v === 0 && (
        <>
          <Li d="M2 -14V-60M2 -58L-45 -18M2 -58L52 -28M3 -18L30 -44" f={EISEN.grund} b={0.8} /><Li d="M2 -13V-61" f={HOLZ.schatten} b={2.200} /><Li d="M4 -17L30 -43" f={HOLZ.licht} b={1.700} /><Li d="M30 -43v9" f={EISEN.grund} b={0.7} /><circle cx="30" cy="-33" r="1.500" fill={EISEN.grund} /><Fl d="M2 -61l10 2.400l-10 2.400z" f={O.licht} />
          <Fl d={re(-34, -36, 27, 23)} f={W.grund} /><Fl d={re(-34, -36, 6, 23)} f={W.schatten} /><Fl d={re(-10, -36, 3, 23)} f={W.kante} /><Fenster l={[[-20, -32, 10, 7]]} hell={1} saat={2} /><Fl d={re(-31, -33, 8, 20)} f={dach.schatten} /><Fl d={re(-31, -33, 2, 20)} f={dach.tief} /><Fl d={re(-28.500, -30.500, 4, 5)} f={GLAS} /><Fl d={re(-37, -39, 33, 3.200)} f={dach.grund} /><Fl d={re(-37, -39, 33, 0.9)} f={dach.kante} /><Fl d={re(-32, -48, 5, 9)} f={EISEN.grund} /><Fl d={re(-32, -46, 5, 2.400)} f={O.licht} /><Li d="M-14 -39v-8M-18 -45h8" f={EISEN.grund} b={0.9} /><Fl d={re(-23, -41, 7, 2.200)} f={P.terra.licht} />
          <Netz x={9} y={-13} b={24} h={11} s={stufen(P.gruen.grund)} />
          <Matrose x={-1} y={-9} i={4} g={0.86} /><Matrose x={39} y={-17} i={0} g={0.86} />
        </>
      )}
      {v === 1 && (
        <>
          <Li d="M-40 -20V-46M-2 -18V-50M-40 -46L-2 -50L50 -26" f={EISEN.grund} b={0.9} /><Li d="M-40 -18V-47M-2 -17V-51" f={HOLZ.schatten} b={1.900} /><Li d="M-46 -45L6 -50.500" f={BAMBUS.grund} b={2} rund />
          {[-34, -25, -16, -7].map((x) => { const y = -45 - (x + 40) * 0.105; return <g key={x}><Li d={`M${x} ${z(y)}v3`} f={EISEN.grund} b={0.7} /><Fl d={`M${x - 3.200} ${z(y + 6)}q0.600 -3 2.200 -3.200h2q1.600 0.200 2.200 3.200z`} f={BLECH.licht} /><circle cx={x} cy={z(y + 6.500)} r="1.700" fill={LAMPE} /></g> })}
          <Fl d="M4 -18V-38H29L33 -18z" f={W.grund} /><Fl d={re(4, -38, 5, 20)} f={W.schatten} /><Fl d="M26 -38h3l4 20h-3z" f={W.kante} /><Fenster l={[[11, -34, 6, 7], [19.500, -34, 6, 7]]} hell={0.9} saat={5} /><Fl d="M1 -41H32l3 3H1z" f={dach.grund} /><Fl d="M1 -41H32l1 1H1z" f={dach.kante} /><Fl d={re(12, -47, 6, 6)} f={EISEN.grund} /><Fl d={re(11, -48, 8, 1.600)} f={EISEN.dunkel} />
          <Fl d={re(-20, -28, 10, 10) + re(-9, -26, 9, 8)} f={mische(P.blau.licht, N.weiss, 0.35)} /><Fl d={re(-20.500, -29, 11, 2.200) + re(-9.500, -27, 10, 2.200)} f={N.weiss} /><Matrose x={-31} y={-14} i={2} g={0.86} pose="winkt" /><Matrose x={42} y={-18} i={1} g={0.86} />
        </>
      )}
      {v === 2 && (
        <>
          <Li d="M8 -36V-58M8 -57L-50 -24M8 -57L54 -30" f={EISEN.grund} b={0.8} /><Li d="M-26 -14V-36M8 -12V-59M30 -16V-36" f={HOLZ.schatten} b={2} /><Li d="M8 -46v4M8 -54v4" f={O.licht} b={2.200} /><Fl d="M8 -59l10 2.500l-10 2.500z" f={P.blau.licht} />
          <Fl d="M-32 -36Q2 -45 36 -36v3.400q-3 2.400 -5.700 0q-2.800 2.400 -5.700 0q-2.800 2.400 -5.700 0q-2.800 2.400 -5.700 0q-2.800 2.400 -5.700 0q-2.800 2.400 -5.700 0q-2.800 2.400 -5.700 0q-2.800 2.400 -5.700 0q-2.800 2.400 -5.700 0q-2.800 2.400 -5.700 0q-2.800 2.400 -5.700 0q-2.800 2.400 -5.300 0z" f={dach.grund} /><Fl d="M-32 -36Q2 -45 36 -36Q2 -42.500 -32 -36z" f={dach.kante} />
          <circle cx="-19" cy="-19" r="6.400" fill={EISEN.schatten} /><circle cx="-19" cy="-19" r="5" fill={NETZ.grund} /><Li d="M-23.500 -21q4.500 -2.400 9 0M-24 -17.500q5 -2.400 10 0M-19 -24v10M-22 -23q-1.400 4 0 8M-16 -23q1.400 4 0 8" f={NETZ.schatten} b={0.5} /><circle cx="-19" cy="-19" r="1.500" fill={EISEN.dunkel} />
          <Fischkisten l={[[-4, -12, P.blau.licht], [-4, -18, P.terra.licht], [9, -12, P.petrol.licht]]} /><Matrose x={25} y={-10} i={1} g={0.86} /><Matrose x={-35} y={-13} i={5} g={0.86} /><circle cx="42" cy="-24" r="2.400" fill={P.terra.licht} /><circle cx="46.500" cy="-25.500" r="2.400" fill={O.licht} />
        </>
      )}
      <Bordwand id={`${id}${f.slice(1)}`} umriss={rumpf} s={s} von={-54} bis={58} oben={-22} gang={v === 2 ? 4 : 7} platte={v === 2 ? 48 : 24} saat={70 + v}>
        <path d={kante} transform="translate(0 4.500)" fill="none" stroke={[W.grund, O.grund, W.licht][v]} strokeWidth={v === 2 ? 3.4 : 2} />{v === 2 && <path d={kante} transform="translate(0 7.400)" fill="none" stroke={O.licht} strokeWidth="1.800" />}
        <Fl d="M-54 -24h13Q-39 -6 -32 3H-46z" f={s.tief} o={0.5} /><Fl d="M57 -30Q50 -8 38 3h-6Q46 -10 50 -28z" f={s.kante} o={0.55} />
        <Wasserpass von={-54} bis={54} h={4.500} saat={v * 7 + 3} f={f === P.rot.grund ? P.petrol.schatten : P.rot.schatten} /><Rost l={v === 2 ? [] : [[-28, -11, 3, 8], [4, -10, 4, 7], [30, -13, 3, 9]]} o={0.55} />
      </Bordwand>
      <Li d={kante} f={v === 2 ? HOLZ.schatten : W.schatten} b={2.400} /><Li d={kante} f={v === 2 ? HOLZ.kante : W.kante} b={0.9} />
      <Reifen an={v === 2 ? [[-22, -6], [16, -6]] : [[-24, -7], [-2, -7], [20, -8]]} r={3.200} />
      {children}
    </Schwimmend></g>
  )
}
