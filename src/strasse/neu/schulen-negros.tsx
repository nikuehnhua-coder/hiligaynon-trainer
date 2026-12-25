// Schulen auf Negros und in Capiz (Bacolod, Silay, San Carlos, Kabankalan, Panay) nach echten Vorbildern
// (referenzen/QUELLEN.md, STIL.md §32). Fußlinie y = 0, Mitte x = 0.
import type { ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { BAMBUS, BETON, Capiz, EISEN, Fahnen, Fl, HOLZ, INNEN, INNEN_W, LAMPE, Li, re, reihe, Steine, stufen, Text, Topf, z } from '../bauten/teile'
import { Boden, Glocke } from './bauteile-wz'
import { Lichtmast } from './hafenbauten'
import { Baum, Busch, graeser, Krone, LAUB, LAUB_KUEHL, LAUB_WARM, Mensch } from './natur'
import { Flagge, Flechtwand, ROSTB } from './provinz'
import { kraut } from './schulen-insel'
import { DORF, Feger, GRUENE, Jalousien, Klasse, Lehrkraft, Nachtlampe, Rippendach, rund, Schueler, STADT, Wachmann, Wassertank, Zeit } from './schulteile'
import { NurNacht } from './spaet'
import { Container, GOLD, Kreuz, Q } from './wahrzeichen'

const C = stufen(ton(P.creme.licht, 0, 0.7))

/* ---------------- Bacolod: Bücherei ---------------- */

/** Art déco mit versetztem Turm: links der gestufte Turm mit Leserelief über dem Eingang, rechts der lange Lesesaal mit runder Ecke und
 *  hohen Fenstern, durch die man Regale, Tische und Leselampen sieht */
export function Buecherei() {
  const S = stufen(mische(P.ocker.licht, P.creme.grund, 0.45))
  const K = stufen(P.rot.schatten)
  const f = reihe(5, (i) => -14 + i * 24)
  return (
    <g>
      <Boden l={-130} r={134} />
      {/* ---- niedriger Kinderflügel links mit runder Ecke ---- */}
      <Fl d="M-128 0v-42q0 -14 14 -14h40V0z" f={S.grund} /><Fl d="M-128 0v-42q0 -14 14 -14h6q-12 2 -12 14V0z" f={S.schatten} /><Fl d={re(-128, -47, 54, 2) + re(-128, -43, 54, 2)} f={K.licht} />
      <Fl d={re(-116, -37, 30, 24)} f={C.licht} /><g data-dunkel=""><Fl d={re(-114, -35, 26, 20)} f={INNEN_W} /></g><Fl d={re(-113, -34, 10, 12)} f={HOLZ.licht} /><Fl d={reihe(3, (i) => re(-112 + i * 3, -33, 2, 4) + re(-112 + i * 3, -27.500, 2, 4)).join('')} f={P.petrol.licht} /><Zeit mittag={<Schueler l={[[-98, -6, 0.7, 'l'], [-92, -6, 0.66, '.']]} u={STADT} halb />} abend={<Schueler l={[[-97, -6, 0.7, 'l']]} u={STADT} halb />} /><Li d="M-101 -36v22" f={C.kante} b={1.400} /><Fl d={re(-118, -14, 34, 2.200)} f={C.kante} />
      <Fl d={re(-128, -58, 54, 3)} f={C.licht} /><Fl d={re(-128, -55, 54, 1.200)} f={S.tief} />
      {/* ---- Lesesaal rechts ---- */}
      <Fl d="M-34 0v-86h146q18 0 18 18V0z" f={S.grund} /><Fl d="M112 -86q18 0 18 18V0h-6v-68q0 -15 -12 -18z" f={S.licht} /><Fl d={re(-34, -86, 9, 86)} f={S.tief} o={0.7} />
      <Fl d="M-34 -90h148q19 0 20 18h-3q-1 -14 -17 -14h-148z" f={C.licht} /><Fl d="M-34 -86h146q15 0 17 12h-1.500q-3 -10 -15.500 -10h-146z" f={S.tief} />
      <Fl d={re(-20, -72, 132, 56)} f={C.licht} />
      <g data-dunkel=""><Fl d={re(-18, -70, 128, 52)} f={mische(HOLZ.dunkel, N.dunkel, 0.35)} /><Fl d={re(-18, -70, 128, 7)} f={mische(HOLZ.dunkel, N.dunkel, 0.65)} /></g>
      {/* Regale in zwei Ebenen, Galerie, Leselampen */}
      <Fl d={re(-15, -61, 122, 14) + re(-15, -41, 122, 15)} f={HOLZ.schatten} /><Fl d={reihe(40, (i) => (i % 3 === 0 ? re(-14 + i * 3, -60 + (i % 2), 2, 11 - (i % 2)) + re(-14 + i * 3, -40 + (i % 2), 2, 12 - (i % 2)) : '')).join('')} f={P.rot.licht} /><Fl d={reihe(40, (i) => (i % 3 === 1 ? re(-14 + i * 3, -59, 2, 10) + re(-14 + i * 3, -39, 2, 11) : '')).join('')} f={P.petrol.licht} /><Fl d={reihe(40, (i) => (i % 3 === 2 ? re(-14 + i * 3, -60, 2, 11) + re(-14 + i * 3, -40, 2, 12) : '')).join('')} f={P.ocker.licht} />
      <Fl d={re(-18, -48, 128, 2.200)} f={HOLZ.licht} /><Li d={`M-18 -54H110` + reihe(16, (i) => `M${-14 + i * 8} -54v6`).join('')} f={GOLD.licht} b={0.800} />
      <NurNacht><Fl d={re(-18, -63, 128, 45)} f={LAMPE} o={0.16} /></NurNacht><Li d={reihe(4, (i) => `M${6 + i * 27} -70v7`).join('')} f={GOLD.schatten} b={0.700} />{reihe(4, (i) => <Fl key={i} d={`M${2 + i * 27} -60q4 -6 8 0z`} f={LAMPE} />)}
      <Zeit
        morgen={<><Schueler l={[[30, -9, 0.78, 'l'], [84, -9, 0.78, 'L']]} u={STADT} halb /><Lehrkraft x={-6} y={-9} f={P.ocker.licht} i={1} halb /></>}
        mittag={<><Schueler l={[[14, -9, 0.78, 'l'], [24, -9, 0.78, 'L'], [58, -9, 0.78, 'l'], [92, -9, 0.78, 'L'], [40, -44, 0.66, 'l']]} u={STADT} halb /><Mensch x={74} y={-9} hemd={P.blau.licht} hose={N.dunkel} halb saat={3} g={0.85} /></>}
        abend={<><Schueler l={[[20, -9, 0.78, 'l'], [62, -9, 0.78, 'L']]} u={STADT} halb /><Mensch x={92} y={-9} hemd={P.rot.licht} hose={N.dunkel} haar="lang" halb saat={5} g={0.85} /></>}
      />
      <Fl d={re(6, -23, 34, 2.400) + re(52, -23, 50, 2.400)} f={HOLZ.licht} /><Fl d="M17 -23v-3h-2.500l1.500 -3h5l1.500 3h-2.500v3zM76 -23v-3h-2.500l1.500 -3h5l1.500 3h-2.500v3z" f={P.gruen.licht} />
      <Fl d={f.map((x) => re(x + 7, -72, 6, 56)).join('')} f={C.licht} /><Fl d={f.map((x) => re(x + 7, -72, 2, 56)).join('')} f={C.schatten} />
      <Fl d={re(-24, -17, 140, 3)} f={C.kante} /><Fl d={re(-24, -14, 140, 1.400)} f={S.tief} /><Fl d={re(-34, -9, 164, 2) + re(-34, -5, 164, 2)} f={K.licht} />
      <Fl d={re(18, -86, 88, 13)} f={K.grund} /><Fl d={re(18, -86, 88, 1.300)} f={K.licht} /><Text x={62} y={-76.300} g={8.600} f={N.weiss} t="PUBLIC LIBRARY" sperr={0.03} />
      <Fahnen l={[[-28, -70, 5, 26], [118, -78, 5, 22]]} auf={S.grund} o={0.32} />
      {/* Dachgarten zum Lesen */}
      <Li d="M52 -90v-15M96 -90v-15" f={C.schatten} b={1.800} /><Fl d="M46 -104h56l-5 -7H51z" f={P.petrol.licht} /><Fl d="M46 -104h56v1.500h-56z" f={P.petrol.schatten} /><Zeit mittag={<Schueler l={[[68, -90, 0.72, 'l'], [82, -90, 0.72, 'L']]} u={STADT} />} abend={<Schueler l={[[74, -90, 0.72, 'l']]} u={STADT} />} /><Li d="M34 -96h80M34 -96v7M54 -96v7M74 -96v7M94 -96v7M114 -96v7" f={C.kante} b={1.200} /><Topf x={42} y={-90} g={0.8} art="schwert" saat={3} /><Topf x={106} y={-90} g={0.8} bluete={P.rot.licht} saat={5} />
      {/* ---- Turm, zwei Stufen vor dem Lesesaal ---- */}
      <Fl d={re(-34, -90, 7, 90)} f={S.dunkel} o={0.35} />
      <Fl d={re(-88, -118, 54, 118)} f={S.grund} /><Fl d={re(-88, -118, 6, 118)} f={S.schatten} /><Fl d={re(-37, -118, 3, 118)} f={S.kante} /><Fl d={re(-80, -134, 38, 134)} f={C.grund} /><Fl d={re(-80, -134, 5, 134)} f={C.schatten} /><Fl d={re(-72, -148, 22, 30)} f={S.grund} /><Fl d={re(-72, -148, 4, 30)} f={S.schatten} /><Fl d={re(-53, -148, 3, 30)} f={S.kante} />
      <Fl d={re(-90, -120, 12, 3) + re(-44, -120, 12, 3) + re(-82, -136, 12, 3) + re(-52, -136, 12, 3) + re(-74, -151, 26, 4)} f={K.grund} /><Fl d={re(-74, -151, 26, 1.100) + re(-52, -136, 12, 0.900) + re(-44, -120, 12, 0.900)} f={K.licht} /><Fl d={re(-85.500, -110, 3, 64) + re(-39.500, -110, 3, 64)} f={K.licht} />
      <Fl d={re(-74, -130, 26, 54)} f={K.grund} /><Fl d={re(-74, -130, 26, 3)} f={K.tief} /><Fl d={reihe(7, (i) => { const w = Math.PI * (1.1 + i * 0.133); return `M-61 -102L${z(-61 + Math.cos(w - 0.07) * 24)} ${z(-102 + Math.sin(w - 0.07) * 24)}L${z(-61 + Math.cos(w + 0.07) * 24)} ${z(-102 + Math.sin(w + 0.07) * 24)}z` }).join('')} f={K.licht} /><circle cx="-61" cy="-106" r="5" fill={GOLD.licht} /><Fl d="M-69.500 -78q0 -20 8.500 -22q8.500 2 8.500 22z" f={GOLD.licht} /><Fl d="M-69.500 -78q0 -20 8.500 -22q-5 8 -4 22z" f={GOLD.schatten} /><Fl d="M-61 -86q-5 -3 -11 -1v-7q6 -2 11 1q5 -3 11 -1v7q-6 -2 -11 1z" f={N.weiss} />
      <Li d="M-61 -151v-14" f={EISEN.licht} b={1.200} /><circle cx="-61" cy="-166" r="2" fill={GOLD.licht} />
      <Fl d={re(-78, -52, 34, 52)} f={C.schatten} /><g data-dunkel=""><Fl d={re(-75, -49, 28, 49)} f={INNEN_W} /></g><Fl d="M-75 -36h28l-3 -7h-22z" f={HOLZ.schatten} /><Fl d={re(-72, -46, 22, 2)} f={LAMPE} /><Fl d={re(-75, -30, 7, 30) + re(-54, -30, 7, 30)} f={K.grund} /><Fl d={re(-73.500, -27, 4, 18) + re(-52.500, -27, 4, 18)} f={N.glasS} />
      <Fl d="M-94 -58h66q3 0 3 3v3h-72v-3q0 -3 3 -3z" f={C.licht} /><Fl d={re(-97, -52, 72, 2)} f={K.grund} /><Fl d={re(-90, -50, 58, 5)} f={S.tief} o={0.6} /><Nachtlampe x={-61} y={-48} h={44} />
      <Fl d={reihe(3, (i) => re(-84 - i * 3, -7 + i * 2.600, 46 + i * 6, 2.800)).join('')} f={Q.licht} /><Fl d={reihe(3, (i) => re(-84 - i * 3, -7 + i * 2.600, 46 + i * 6, 0.900)).join('')} f={Q.kante} />
      <Zeit
        morgen={<Schueler l={[[-61, 0, 0.84, '.'], [-46, 6, 0.86, 'W'], [30, 6, 0.86, '.']]} u={STADT} ranzen />}
        mittag={<Schueler l={[[-68, 1, 0.84, 'l'], [-54, 2, 0.84, '.'], [100, 6, 0.86, 'l']]} u={STADT} ranzen />}
        abend={<Schueler l={[[-58, 2, 0.84, '.'], [18, 6, 0.86, 'l'], [28, 6, 0.86, 'W']]} u={STADT} ranzen />}
        nacht={<Wachmann x={-36} y={4} spiegel />}
      />
    </g>
  )
}

/* ---------------- Silay: Maskenwerkstatt ---------------- */

/** Links das alte Holzhaus mit Masken am Balkon, rechts die offene Werkhalle: Kinder malen an langen Tischen, dahinter hängen Masken in
 *  Reihen, auf dem Gestell entsteht ein übergroßer Kopf für den Umzug */
export function MaskenWerkstatt() {
  const maske = (x: number, y: number, g: number, f: string, h: string, kranz = true): ReactNode => {
    const s = stufen(f)
    const art = Math.abs(Math.round(x + y)) % 4
    return (
      <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${g})`}>
        {kranz && art % 2 === 1 && <Fl d={reihe(7, (k) => { const w = Math.PI * (1.06 + k * 0.147); return `M${z(Math.cos(w - 0.1) * 9)} ${z(-3 + Math.sin(w - 0.1) * 9)}Q${z(Math.cos(w - 0.24) * 20)} ${z(-3 + Math.sin(w - 0.24) * 20)} ${z(Math.cos(w) * 25)} ${z(-3 + Math.sin(w) * 25)}Q${z(Math.cos(w + 0.24) * 20)} ${z(-3 + Math.sin(w + 0.24) * 20)} ${z(Math.cos(w + 0.1) * 9)} ${z(-3 + Math.sin(w + 0.1) * 9)}z` }).join('')} f={h} />}
        {kranz && art % 2 === 0 && <Fl d={reihe(9, (k) => { const w = Math.PI * (1.04 + k * 0.115); return `M${z(Math.cos(w - 0.14) * 11)} ${z(-3 + Math.sin(w - 0.14) * 11)}L${z(Math.cos(w) * (k % 2 ? 19 : 24))} ${z(-3 + Math.sin(w) * (k % 2 ? 19 : 24))}L${z(Math.cos(w + 0.14) * 11)} ${z(-3 + Math.sin(w + 0.14) * 11)}z` }).join('')} f={h} />}
        <Fl d="M-12 -8q12 -9 24 0q2 14 -5 20q-7 5 -14 0q-7 -6 -5 -20z" f={s.licht} /><Fl d="M-12 -8q4 -3 8 -4.400q-3 14 2 26q-3 0 -5 -1.600q-7 -6 -5 -20z" f={s.schatten} />
        {art === 1 && <Fl d="M-12 -7q12 -6 24 0l-1 7q-6 1 -11 -3q-5 4 -11 3z" f={h} />}{art === 2 && <Fl d="M-9.500 1.500a2 2 0 1 0 4 0a2 2 0 1 0 -4 0zM5.500 1.500a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z" f={P.rot.licht} />}{art === 3 && <Fl d="M0 -11l2.400 3.400l-2.400 3.400l-2.400 -3.400zM-1.400 -2h2.800l1.200 5h-5.200z" f={h} />}<Fl d={art === 1 ? 'M-8 -4a3 2 0 1 0 6 0a3 2 0 1 0 -6 0zM2 -4a3 2 0 1 0 6 0a3 2 0 1 0 -6 0z' : 'M-9 -3q4 -5 8 0q-4 -2 -8 0zM1 -3q4 -5 8 0q-4 -2 -8 0z'} f={N.dunkel} /><Fl d="M-8 3q8 5 16 0q-1 8 -8 8q-7 0 -8 -8z" f={P.rot.schatten} /><Fl d="M-6.600 4.400q6.600 3 13.200 0l-0.800 2q-5.800 2.400 -11.600 0z" f={N.weiss} />
      </g>
    )
  }
  const T = stufen(P.petrol.grund)
  const R = stufen(P.rot.grund)
  const W = stufen(mische(P.creme.grund, P.ocker.licht, 0.35))
  const H = stufen(mische(P.rot.licht, P.creme.licht, 0.45))
  const tisch = (x: number, b: number) => <g key={x}><Fl d={re(x, -13, b, 2.600)} f={HOLZ.licht} /><Fl d={re(x, -10.400, b, 1)} f={HOLZ.tief} /><Fl d={re(x + 2, -10, 2, 10) + re(x + b - 4, -10, 2, 10)} f={HOLZ.schatten} />{reihe(3, (i) => <Fl key={i} d={re(x + 4 + i * 5, -17, 3.600, 4)} f={[P.rot.licht, P.ocker.licht, P.petrol.licht][i]} />)}</g>
  return (
    <g>
      <Boden l={-138} r={138} />
      <g transform="translate(-30 0)"><Krone saat={7} s={LAUB} ballen={[[-14, -84, 24, 14], [14, -92, 26, 16]]} /></g>
      {/* ---- Werkhalle: Rückwand mit Maskenreihen ---- */}
      <Fl d={re(-38, -66, 172, 66)} f={mische(W.schatten, N.dunkel, 0.18)} /><Fl d={re(-38, -10, 172, 10)} f={T.schatten} /><Li d="M-34 -51H60M-34 -29H60" f={HOLZ.licht} b={1.400} />
      {[-26, -5, 16, 37].map((x, i) => maske(x, -41, 0.52, [P.ocker.licht, P.petrol.licht, P.rot.licht, P.blau.licht][i], [P.rot.licht, P.ocker.licht, P.petrol.licht, P.ocker.licht][i]))}{[-16, 5, 26, 48].map((x, i) => maske(x, -21, 0.46, [P.gruen.licht, P.creme.licht, P.ocker.licht, P.rot.licht][i], [P.ocker.licht, P.rot.licht, P.blau.licht, P.petrol.licht][i]))}
      <Fl d={re(-38, -66, 172, 11)} f={mische(HOLZ.dunkel, N.dunkel, 0.4)} o={0.75} />
      {/* der große Kopf auf dem Gestell */}
      <Li d="M76 0L84 -30M122 0L114 -30M80 -14h38" f={HOLZ.schatten} b={2.200} />{maske(99, -33, 1.62, P.ocker.licht, P.rot.licht)}
      <Li d="M126 0L130 -46M135 0L131 -46" f={BAMBUS.licht} b={1.500} /><Li d={reihe(7, (i) => `M${126.500 + i * 0.500} ${-6 - i * 6}h${z(8 - i * 0.900)}`).join('')} f={BAMBUS.licht} b={1.300} />
      <Zeit
        morgen={<><Lehrkraft x={12} y={0} f={P.petrol.licht} i={1} pose="winkt" /><Schueler l={reihe(5, (i): [number, number, number, string] => [26 + i * 9, 0, 0.8, 'W'])} u={STADT} ranzen /></>}
        mittag={<><Schueler l={[[-20, 0, 0.8, '.'], [-6, 0, 0.8, 'l'], [22, 0, 0.8, 'w'], [38, 0, 0.8, '.']]} u={{ hemd: P.ocker.licht, hose: P.blau.schatten, rock: P.rot.schatten }} /><Mensch x={129} y={-20} hemd={P.rot.licht} hose={P.petrol.schatten} pose="winkt" spiegel saat={4} g={0.85} /></>}
        abend={<><Schueler l={[[-10, 0, 0.8, '.']]} u={STADT} saat={1} /><Feger x={52} y={0} i={1} u={STADT} /></>}
      />
      {tisch(-34, 40)}{tisch(12, 42)}<Zeit mittag={<>{maske(-14, -17, 0.32, N.weiss, N.weiss, false)}{maske(42, -17, 0.32, P.creme.licht, N.weiss, false)}</>} abend={<>{maske(42, -17, 0.32, P.creme.licht, N.weiss, false)}</>} />
      {[-34, 18, 68, 132].map((x) => <g key={x}><Fl d={re(x, -68, 5, 68)} f={T.grund} /><Fl d={re(x, -68, 1.700, 68)} f={T.schatten} /><Fl d={re(x + 3.700, -68, 1.300, 68)} f={T.licht} /><Fl d={re(x - 1.500, -5, 8, 5)} f={T.schatten} /><Li d={`M${x + 2} -52l-10 -13M${x + 2} -52l10 -13`} f={T.licht} b={1.800} /></g>)}
      <Nachtlampe x={0} y={-56} h={44} /><Nachtlampe x={48} y={-56} h={44} />
      <Fl d={reihe(24, (i) => (i % 2 ? '' : `M${-38 + i * 7.300} -66h7.300l-3.600 6z`)).join('')} f={P.ocker.licht} /><Fl d={reihe(24, (i) => (i % 2 ? `M${-38 + i * 7.300} -66h7.300l-3.600 6z` : '')).join('')} f={P.rot.licht} />
      <Rippendach x={-46} y={-67} b={192} h={26} e={14} s={R} saat={5} rost={ROSTB.licht} />
      <Fl d={re(12, -87, 94, 13)} f={T.schatten} /><Fl d={re(12, -87, 94, 1.300)} f={T.licht} /><Text x={59} y={-77.200} g={8.600} f={N.weiss} t="MASK WORKSHOP" sperr={0.03} />
      {/* ---- altes Haus links, weiter vorn ---- */}
      <Fl d={re(-42, -100, 8, 100)} f={N.dunkel} o={0.28} />
      <Fl d={re(-132, -46, 90, 46)} f={W.grund} /><Fl d={re(-132, -46, 6, 46)} f={W.schatten} /><Fl d={re(-45, -46, 3, 46)} f={W.kante} /><Fl d={re(-132, -7, 90, 7)} f={T.grund} />
      <Fl d={re(-124, -36, 38, 30)} f={T.licht} /><Klasse x={-122} y={-8} b={34} h={26} saat={2} wand={P.rot.licht} u={STADT} tafel="" kinder={3} /><Li d="M-105 -35v27" f={T.licht} b={1.600} /><Fl d={re(-126, -8, 42, 2.400)} f={W.kante} /><Fl d={re(-76, -37, 22, 37)} f={C.licht} /><g data-dunkel=""><Fl d={re(-73.500, -34.500, 17, 34.500)} f={INNEN_W} /></g><Fl d={re(-73.500, -34.500, 5, 34.500) + re(-61.500, -34.500, 5, 34.500)} f={T.grund} /><Nachtlampe x={-65} y={-39} h={34} />
      <Fl d={re(-136, -94, 98, 46)} f={H.grund} /><Fl d={re(-136, -94, 6, 46)} f={H.schatten} /><Fl d={re(-41, -94, 3, 46)} f={H.kante} /><Fl d={reihe(9, (i) => re(-136, -90 + i * 5, 98, 0.800)).join('')} f={H.schatten} />
      {[-126, -98, -70].map((x, i) => <g key={x}><Fl d={re(x, -89, 24, 29)} f={HOLZ.schatten} />{i === 1 ? <><g data-dunkel=""><Fl d={re(x + 1.500, -87.500, 21, 27.500)} f={INNEN_W} /></g><circle cx={x + 12} cy="-83" r="1.700" fill={LAMPE} /></> : <Capiz x={x + 1.500} y={-87.500} b={21} h={26} nx={6} ny={7} s={C} saat={i + 4} luecken={0.05} />}</g>)}
      <Zeit morgen={<Schueler l={[[-88, -56, 0.8, 'w']]} u={STADT} halb />} mittag={<><Lehrkraft x={-90} y={-55} f={P.gruen.licht} i={3} halb /><Schueler l={[[-81, -55, 0.76, '.']]} u={STADT} halb /></>} abend={<Schueler l={[[-84, -56, 0.8, 'W']]} u={STADT} halb />} />
      <Fl d={re(-140, -62, 106, 12)} f={T.schatten} o={0.7} /><Fl d={reihe(26, (i) => re(-138.500 + i * 4, -61, 1.700, 11)).join('')} f={T.licht} /><Fl d={re(-141, -63, 108, 2.300)} f={C.licht} /><Fl d={re(-141, -50, 108, 4.500)} f={C.licht} /><Fl d={re(-141, -45.500, 108, 1.500)} f={W.tief} /><Fl d={re(-132, -44, 90, 5)} f={W.tief} o={0.55} />
      {[-128, -58].map((x, i) => maske(x, -55, 0.5, [P.ocker.licht, P.petrol.licht][i], [P.petrol.licht, P.rot.licht][i]))}
      <Rippendach x={-146} y={-94} b={118} h={32} e={28} s={T} saat={8} rost={ROSTB.licht} />
      <Fahnen l={[[-130, -40, 4, 20], [-48, -40, 4, 18]]} auf={W.grund} o={0.35} /><g transform="translate(-134 4)"><Busch b={20} h={12} saat={4} bluete={P.rot.licht} /></g>
      <Zeit morgen={<Schueler l={[[-64, 4, 0.84, '.'], [-52, 6, 0.84, 'W']]} u={STADT} ranzen />} mittag={<Schueler l={[[-108, 6, 0.84, 'r']]} u={STADT} />} abend={<Schueler l={[[-66, 5, 0.84, '.'], [-110, 6, 0.84, 'r']]} u={STADT} ranzen />} nacht={<Wachmann x={-84} y={4} />} />
    </g>
  )
}

/* ---------------- San Carlos: Tech School ---------------- */

/** Berufsschule am Hafen: links der Klassenbau mit Außentreppe, in der Mitte die Lehrwerkstatt unter dem Sägezahndach, in der Schüler
 *  einen Jeepney bauen, rechts zwei Container als Elektroniklabor mit Dachgarten */
export function TechSchule() {
  const S = stufen(mische(P.blau.licht, P.creme.licht, 0.5))
  const K = stufen(P.blau.schatten)
  const W = stufen(mische(P.creme.grund, P.ocker.licht, 0.2))
  const R = stufen(P.terra.grund)
  const blau = { hemd: P.blau.grund, hose: P.blau.schatten, rock: P.blau.schatten }
  return (
    <g>
      <Boden l={-140} r={140} />
      {/* ---- Lehrwerkstatt: Rückwand, Werkbänke, Kran ---- */}
      <Fl d={re(-56, -62, 126, 62)} f={mische(W.dunkel, N.dunkel, 0.22)} /><Fl d={re(-50, -50, 40, 17)} f={HOLZ.schatten} /><Li d="M-46 -47v9M-41 -47v7M-36 -47v11M-31 -47v6M-26 -47v9M-20 -47l3 8M-15 -47v7" f={EISEN.licht} b={1.300} /><Fl d={re(22, -52, 38, 20)} f={N.glasS} o={0.55} /><Li d="M34.500 -52v20M47.500 -52v20M22 -42h38" f={W.schatten} b={1.200} /><Fl d={re(-52, -18, 34, 3) + re(-50, -15, 2.500, 15) + re(-22, -15, 2.500, 15)} f={HOLZ.licht} /><Fl d="M-46 -18v-5h8v5zM-32 -18v-7h4v7z" f={P.rot.grund} />
      <Fl d={re(-56, -60, 126, 4)} f={P.ocker.grund} /><Fl d={re(-56, -60, 126, 1.200)} f={P.ocker.licht} /><Li d="M14 -56v14" f={EISEN.licht} b={0.900} /><Fl d="M10 -58h8v4h-8z" f={EISEN.grund} />
      {/* der Jeepney im Bau: Rahmen, Kotflügel, noch ohne Dachblech */}
      <g transform="translate(16 -2)"><Li d="M-34 -9H36" f={EISEN.grund} b={3} /><Fl d="M-34 -24h42v14h-42z" f={P.rot.licht} /><Fl d="M-34 -24h42v2.500h-42z" f={P.creme.licht} /><Fl d="M-34 -17h42v2h-42z" f={P.ocker.licht} /><Li d="M-33 -24v-17M-20 -24v-17M-7 -24v-17M7 -24v-17M-34 -41H9" f={BETON.licht} b={1.500} /><Fl d="M8 -24h14l4 5v9h-18z" f={BETON.licht} /><Fl d="M8 -24h14l1.500 2h-15.500z" f={N.weiss} /><Fl d="M26 -19h7v9h-7z" f={BETON.schatten} /><circle cx="29.500" cy="-14.500" r="2" fill={N.weiss} /><circle cx="-22" cy="-5" r="6" fill={N.dunkel} /><circle cx="-22" cy="-5" r="2.800" fill={BETON.licht} /><Fl d={re(18, -5, 7, 5)} f={HOLZ.licht} /><Li d="M21.500 -5v-5" f={EISEN.licht} b={2} /></g>
      <Fl d={re(-56, -4, 126, 5)} f={BETON.schatten} /><Fl d={re(-56, -4, 126, 1.200)} f={BETON.licht} />
      <Zeit
        morgen={<><Schueler l={reihe(5, (i): [number, number, number, string] => [-48 + i * 9, 0, 0.84, '.'])} u={blau} /><Lehrkraft x={2} y={1} f={P.ocker.licht} i={2} pose="winkt" spiegel /></>}
        mittag={<><Schueler l={[[-46, -1, 0.84, 'l'], [58, 0, 0.84, 'K'], [-2, 1, 0.84, 'w']]} u={blau} /><Li d="M46 -9l-8 5M46 -9l-5 8M46 -9l-10 1M46 -9l-2 8" f={P.ocker.licht} b={0.700} /><circle cx="46" cy="-9" r="1.500" fill={N.weiss} /></>}
        abend={<Feger x={-36} y={0} i={2} u={blau} />}
      />
      <Nachtlampe x={-32} y={-54} h={46} /><Nachtlampe x={42} y={-54} h={46} />
      <Fl d={[-56, -27, 65].map((x) => re(x, -62, 5, 62)).join('')} f={K.licht} /><Fl d={[-56, -27, 65].map((x) => re(x, -62, 1.700, 62)).join('')} f={K.schatten} />
      {/* Sägezahndach: Glas nach links, Blech nach rechts */}
      {reihe(4, (i) => { const x = -60 + i * 33.500; return <g key={i}><Fl d={`M${x} -74v-20l33.500 20z`} f={R.grund} /><Fl d={`M${x} -94l33.500 20h-4.500L${x} -91z`} f={R.kante} /><Fl d={`M${x} -92v18h6v-14.500z`} f={N.glasS} /><Fl d={reihe(4, (j) => `M${x + 11 + j * 5.500} ${z(-86 + j * 3.300)}V-74h1V${z(-85.400 + j * 3.300)}z`).join('')} f={R.schatten} /><NurNacht><Fl d={`M${x} -92v18h6v-14.500z`} f={INNEN_W} /></NurNacht></g> })}
      <Fl d={re(-62, -75, 138, 14)} f={K.grund} /><Fl d={re(-62, -75, 138, 1.400)} f={K.licht} /><Fl d={re(-62, -61, 138, 1.500)} f={K.tief} /><Text x={7} y={-64.500} g={9.400} f={N.weiss} t="TECH SCHOOL" sperr={0.08} />
      {/* ---- Klassenbau links ---- */}
      <Fl d="M-58 -92.500L-51 -88.500V0h-7z" f={N.dunkel} o={0.3} />
      <Fl d={re(-138, -100, 82, 100)} f={S.grund} /><Fl d={re(-138, -100, 6, 100)} f={S.schatten} /><Fl d={re(-59, -100, 3, 100)} f={S.kante} />
      <Fl d={re(-126, -90, 62, 24)} f={C.licht} /><Klasse x={-124} y={-68} b={27} h={20} saat={1} wand={P.gruen.licht} u={blau} tafel="U = R I" kinder={4} /><Jalousien x={-94} y={-88} b={28} h={20} n={3} s={C} saat={5} /><Fl d={re(-128, -67, 66, 2.400)} f={C.kante} />
      <Fl d={re(-138, -52, 82, 4)} f={C.licht} /><Fl d={re(-138, -48, 82, 1.500)} f={S.tief} />
      <Fl d={re(-124, -42, 26, 24)} f={C.schatten} /><Fl d={reihe(4, (j) => reihe(5, (i) => re(-122.500 + i * 4.900, -40.500 + j * 5.500, 3.200, 4)).join('')).join('')} f={INNEN} /><Fl d={re(-90, -36, 16, 36)} f={C.licht} /><g data-dunkel=""><Fl d={re(-88, -34, 12, 34)} f={INNEN_W} /></g><Fl d={re(-88, -34, 4, 34)} f={R.grund} /><Fl d="M-96 -40h28l3 5h-34z" f={R.grund} /><Nachtlampe x={-82} y={-33} h={30} />
      <Fl d={re(-138, -14, 46, 14) + re(-72, -14, 16, 14)} f={K.grund} /><Fl d={re(-138, -15, 46, 1.300) + re(-72, -15, 16, 1.300)} f={K.licht} />
      <Fl d={re(-142, -104, 90, 5)} f={C.licht} /><Fl d={re(-142, -99, 90, 1.600)} f={S.tief} /><Li d="M-126 -104v-3M-103 -104v-3M-92 -104v-3M-73 -104v-3M-121 -104v-15M-96 -104v-15M-87 -104v-15M-66 -104v-15" f={EISEN.licht} b={1.200} /><Fl d="M-128 -106l6 -14h28l-6 14zM-94 -106l6 -14h24l-6 14z" f={P.blau.schatten} /><Li d="M-119 -106l6 -14M-110 -106l6 -14M-86 -106l6 -14M-78 -106l6 -14M-125 -113h28M-91 -113h24" f={P.blau.licht} b={0.800} />
      <Fahnen l={[[-136, -94, 5, 28], [-62, -94, 4, 20], [-108, -64, 4, 10]]} auf={S.grund} o={0.34} />
      {/* ---- Container rechts, gestapelt ---- */}
      <Container x={76} y={0} b={62} f={P.ocker.grund} saat={5} h={36} /><Container x={82} y={-36} b={56} f={P.rot.grund} saat={7} h={35} />
      <Fl d={re(84, -28, 32, 18)} f={C.licht} /><g data-dunkel=""><Fl d={re(86, -26, 28, 14)} f={INNEN_W} /></g><Fl d={re(88, -17, 24, 2)} f={HOLZ.licht} /><Fl d="M91 -17v-6h6v6zM103 -17v-6h6v6z" f={N.glas} /><Fl d={re(120, -30, 13, 30)} f={C.licht} /><Fl d={re(121.500, -28.500, 10, 28.500)} f={P.petrol.grund} />
      <Fl d={re(90, -64, 30, 18)} f={C.licht} /><Klasse x={92} y={-48} b={26} h={14} saat={2} wand={P.ocker.licht} u={blau} kinder={3} /><Fl d="M88 -65h34l4 7h-42z" f={N.weiss} o={0.95} /><Fl d="M93 -65h6l-1 7h-7zM107 -65h6l3 7h-7z" f={P.petrol.licht} />
      <Li d="M82 -71v-11h56v11M96 -82v11M110 -82v11M124 -82v11" f={N.weiss} b={1.400} /><Topf x={90} y={-71} g={1} art="schwert" saat={3} /><Topf x={130} y={-71} g={0.95} bluete={P.rot.licht} saat={5} /><Fl d="M102 -71v-5h16v5z" f={HOLZ.grund} /><Fl d={graeser(103, 117, -76, 6, 4, 1)} f={LAUB.licht} /><Zeit mittag={<Schueler l={[[122, -71, 0.78, 'w']]} u={blau} />} abend={<Schueler l={[[98, -71, 0.78, '.']]} u={blau} />} />
      <Li d="M140 0v-88M136 -80h8M137 -86h6" f={EISEN.licht} b={1.200} /><Lichtmast x={74} h={98} />
      {/* ---- Hof: Reifen, Propangas, Fahrräder ---- */}
      <Fl d={re(62, -13, 5, 14) + re(69, -13, 5, 14)} f={P.petrol.licht} /><Fl d={re(62, -13, 1.700, 14) + re(69, -13, 1.700, 14)} f={P.petrol.grund} /><Fl d={re(63.500, -16, 2, 3) + re(70.500, -16, 2, 3)} f={EISEN.licht} />
      <Zeit
        morgen={<Schueler l={[[-82, 3, 0.86, '.'], [-70, 6, 0.86, 'W'], [100, 5, 0.86, '.'], [-120, 6, 0.86, '.']]} u={STADT} ranzen />}
        mittag={<Schueler l={[[-116, 6, 0.86, 'l'], [-104, 6, 0.86, 'W'], [126, 3, 0.86, '.']]} u={blau} />}
        abend={<Schueler l={[[-80, 4, 0.86, '.'], [92, 6, 0.86, '.'], [102, 6, 0.86, 'W']]} u={STADT} ranzen />}
        nacht={<Wachmann x={-66} y={4} />}
      />
    </g>
  )
}

/* ---------------- Kabankalan: Bergschule ---------------- */

/** Am Hang gebaut: drei Ebenen mit Feldsteinmauern und Treppen, unten der Gemüsegarten, links die Klasse aus Bambusgeflecht, rechts
 *  oben der helle Klassenbau, daneben das Baumhaus */
export function HangSchule() {
  const W = stufen(mische(P.gruen.licht, P.creme.licht, 0.5))
  const R = stufen(P.rot.grund)
  const G = stufen(ton(P.gruen.grund, 0.03, 1))
  const mauer = (x: number, y: number, b: number, h: number, saat: number) => <g key={`${x}${y}`}><Fl d={re(x, y, b, h)} f={Q.grund} /><Steine felder={[[x + 1, y + 2, b - 2, h - 2]]} saat={saat} s={Q} bs={9} hs={5} dichte={0.75} fuge={0.7} /><Fl d={re(x, y, 4, h)} f={Q.schatten} /><Fl d={re(x - 1, y - 1.500, b + 2, 3)} f={Q.kante} /></g>
  return (
    <g>
      <Boden l={-144} r={144} />
      {/* ---- der Hang ---- */}
      <Fl d="M-150 0q6 -22 30 -24L-6 -26q8 -30 34 -30h84q24 4 38 56z" f={G.grund} /><Fl d="M-6 -26q8 -30 34 -30h84q10 2 18 12q-60 -8 -104 -4q-20 4 -26 22z" f={G.licht} /><Fl d="M-150 0q6 -22 30 -24h20q-26 4 -34 24z" f={G.schatten} />
      <g transform="translate(-124 -18)"><Krone saat={4} s={LAUB_WARM} ballen={[[-4, -56, 22, 14], [14, -66, 22, 14]]} /></g>
      {/* ---- oben rechts: Klassenbau auf der höchsten Terrasse ---- */}
      <g transform="translate(118 -48)"><Baum h={92} b={74} saat={6} s={LAUB} frei /></g>
      {mauer(14, -56, 104, 26, 5)}
      <Fl d={re(18, -96, 88, 40)} f={W.schatten} /><Fl d={re(18, -66, 88, 10)} f={P.gruen.schatten} />
      <Fl d={re(24, -89, 28, 20)} f={C.licht} /><Klasse x={25.500} y={-70.500} b={25} h={17} saat={3} wand={P.ocker.licht} u={DORF} tafel="A B" kinder={4} /><Fl d={re(58, -89, 12, 33)} f={C.licht} /><Fl d={re(59.500, -87.500, 9, 31.500)} f={INNEN_W} /><Fl d={re(59.500, -87.500, 3.500, 31.500)} f={P.blau.grund} /><Jalousien x={77} y={-88} b={24} h={17} n={2} s={C} saat={4} />
      <Fl d={re(18, -96, 88, 7)} f={mische(W.dunkel, N.dunkel, 0.4)} o={0.7} />
      <Zeit morgen={<Schueler l={[[56, -56, 0.72, '.'], [74, -56, 0.72, 'W']]} u={DORF} ranzen />} mittag={<Schueler l={[[72, -56, 0.72, '.'], [81, -56, 0.72, 'W']]} u={DORF} />} abend={<Feger x={74} y={-56} i={1} />} />
      <Fl d={[18, 47, 74, 103].map((x) => re(x, -97, 3.200, 41)).join('')} f={C.licht} /><Fl d={[18, 47, 74, 103].map((x) => re(x, -97, 1.100, 41)).join('')} f={C.schatten} /><Li d="M20 -66h28M76 -66h28M20 -61.500h28M76 -61.500h28" f={BAMBUS.licht} b={1.400} /><Nachtlampe x={64} y={-90} h={30} />
      <Rippendach x={8} y={-96} b={108} h={25} e={18} s={R} saat={6} rost={ROSTB.licht} />
      <Fl d={re(20, -112, 84, 11.500)} f={P.gruen.schatten} /><Fl d={re(20, -112, 84, 1.200)} f={P.gruen.licht} /><Text x={62} y={-103.600} g={7.400} f={N.weiss} t="MOUNTAIN SCHOOL" />
      <Wassertank x={4} y={-27} h={57} f={stufen(P.blau.grund)} gestell={HOLZ.schatten} />
      {/* Treppe von der Mitte nach oben rechts */}
      <Fl d={reihe(7, (i) => re(-2 + i * 5.400, -30 - i * 4, 44 - i * 5.400, 4.200)).join('')} f={Q.licht} /><Fl d={reihe(7, (i) => re(-2 + i * 5.400, -30 - i * 4, 7, 1.300)).join('')} f={Q.kante} /><Li d="M-2 -42L36 -69M-2 -42v13M17 -55.500v13M36 -69v13" f={BAMBUS.licht} b={1.700} />
      {/* ---- mittlere Terrasse: Klasse aus Bambusgeflecht ---- */}
      {mauer(-138, -26, 256, 28, 8)}
      <Fl d={re(-128, -62, 98, 36)} f={BAMBUS.grund} /><Flechtwand x={-128} y={-62} b={98} h={24} s={BAMBUS} saat={5} /><Fl d={re(-128, -40, 98, 14)} f={W.grund} /><Fl d={re(-128, -41, 98, 1.800)} f={W.kante} /><Fl d={re(-128, -62, 5, 36)} f={BAMBUS.tief} o={0.6} />
      {[-118, -84].map((x, i) => <g key={x}><Fl d={re(x - 1.500, -57, 27, 17)} f={HOLZ.schatten} /><Klasse x={x} y={-41.500} b={24} h={14} saat={i + 4} wand={P.rot.licht} u={DORF} kinder={3} /><Fl d={re(x - 2.500, -41.500, 29, 2)} f={HOLZ.kante} /><Fl d={`M${x - 2} -57h28l3 6h-34z`} f={BAMBUS.licht} /><Fl d={`M${x - 5} -51h34v1.300h-34z`} f={BAMBUS.tief} /></g>)}
      <Fl d={re(-51, -57, 14, 31)} f={HOLZ.licht} /><Fl d={re(-49.500, -55.500, 11, 29.500)} f={INNEN_W} /><Fl d={re(-49.500, -55.500, 4, 29.500)} f={P.blau.grund} /><Nachtlampe x={-44} y={-58} h={30} />
      <Fl d={re(-128, -62, 98, 6)} f={mische(HOLZ.dunkel, N.dunkel, 0.3)} o={0.6} />
      <Zeit morgen={<><Schueler l={[[-24, -26, 0.78, 'h'], [-15, -26, 0.78, 'h'], [-6, -26, 0.78, 'h']]} u={DORF} /></>} mittag={<Schueler l={[[-56, -26, 0.78, '.'], [-22, -26, 0.78, 'w']]} u={DORF} />} abend={<Schueler l={[[-24, -26, 0.78, '.'], [8, -38, 0.76, 'W']]} u={DORF} ranzen />} nacht={<Wachmann x={-24} y={-26} spiegel />} />
      <Fl d={[-134, -98, -64, -31].map((x) => re(x, -62, 3.200, 36)).join('')} f={HOLZ.licht} /><Fl d={[-134, -98, -64, -31].map((x) => re(x, -62, 1.100, 36)).join('')} f={HOLZ.schatten} /><Li d="M-132 -37h34M-96 -37h33M-132 -32h34M-96 -32h33" f={BAMBUS.licht} b={1.500} />
      <Rippendach x={-144} y={-61} b={124} h={26} e={24} s={stufen(mische(P.terra.schatten, ROSTB.grund, 0.4))} saat={9} rost={ROSTB.licht} />
      <g transform="translate(-14 -26)"><Flagge x={0} h={104} /></g>
      {/* ---- unten: Gemüse auf Stufen, breite Treppe zum Weg ---- */}
      <Fl d={re(-136, -11, 96, 12) + re(2, -11, 112, 12)} f={Q.schatten} /><Fl d={re(-137, -12.500, 98, 2.600) + re(1, -12.500, 114, 2.600)} f={Q.kante} /><Fl d={re(-134, -14, 92, 2) + re(4, -14, 108, 2)} f={HOLZ.dunkel} /><Fl d={kraut(-128, -13, 10) + kraut(12, -13, 12, 8.500)} f={LAUB_KUEHL.licht} /><Fl d={kraut(-124, -13, 10, 8, 6, 2) + kraut(16, -13, 11, 8.500, 6, 2)} f={LAUB.licht} /><Fl d={reihe(6, (i) => `M${20 + i * 16} -17a1.800 1.800 0 1 0 3.600 0a1.800 1.800 0 1 0 -3.600 0z`).join('')} f={P.rot.licht} />
      <Fl d={reihe(7, (i) => re(-34 - i * 0.900, -26 + i * 4, 28 + i * 1.800, 4.200)).join('')} f={Q.licht} /><Fl d={reihe(7, (i) => re(-34 - i * 0.900, -26 + i * 4, 28 + i * 1.800, 1.300)).join('')} f={Q.kante} /><Li d="M-35 -38L-42 -12V2M-5 -38L2 -12V2" f={BAMBUS.licht} b={1.900} />
      <Zeit
        morgen={<Schueler l={[[-24, -8, 0.82, '.'], [-15, 3, 0.84, '.'], [40, 6, 0.84, 'W']]} u={DORF} ranzen />}
        mittag={<><Schueler l={[[-18, -10, 0.82, 'W'], [60, 6, 0.84, 'k'], [-92, 6, 0.84, 'k']]} u={GRUENE} /><Lehrkraft x={74} y={6} f={P.ocker.licht} i={2} spiegel /></>}
        abend={<Schueler l={[[-20, -4, 0.82, '.'], [48, 6, 0.84, 'r'], [62, 6, 0.84, 'r']]} u={DORF} ranzen />}
      />
    </g>
  )
}

/* ---------------- Panay: Schule mit Glockenturm ---------------- */

/** Auf einem Sockel aus Korallenstein: breite Treppe zum Bogengang, links der vorgezogene Saal mit Capiz-Fenstern, rechts frei
 *  daneben der alte gestufte Glockenturm */
export function TurmSchule() {
  const W = stufen(mische(P.creme.licht, P.rot.licht, 0.1))
  const T = stufen(P.petrol.grund)
  const D = stufen(mische(P.terra.grund, P.rot.grund, 0.2))
  const K = stufen(mische(Q.grund, P.creme.licht, 0.25))
  const F = -14
  const l = reihe(5, (i) => -43 + i * 21)
  return (
    <g>
      <Boden l={-134} r={132} />
      <g transform="translate(60 0)"><Krone saat={5} s={LAUB_KUEHL} ballen={[[-10, -72, 24, 15], [16, -80, 26, 16]]} /></g><g transform="translate(-120 0)"><Baum h={104} b={62} saat={8} s={LAUB} /></g>
      {/* ---- Bogengang: Klassen tief im Schatten ---- */}
      <Fl d={re(-52, F - 50, 102, 50)} f={W.schatten} /><Fl d={re(-52, F - 10, 102, 10)} f={T.schatten} />
      <Fl d={re(-46, F - 32, 24, 19)} f={C.licht} /><Klasse x={-44.500} y={F - 14.500} b={21} h={16} saat={3} wand={P.rot.licht} u={STADT} kinder={3} /><Fl d={re(-8, F - 34, 16, 34)} f={C.licht} /><g data-dunkel=""><Fl d={re(-6, F - 32, 12, 32)} f={INNEN_W} /></g><Fl d={re(-6, F - 32, 4, 32) + re(2, F - 32, 4, 32)} f={T.grund} /><Fl d={re(20, F - 32, 24, 19)} f={C.licht} /><Klasse x={21.500} y={F - 14.500} b={21} h={16} saat={2} wand={P.petrol.licht} u={STADT} kinder={3} />
      <Fl d={re(-52, F - 50, 102, 12)} f={mische(W.dunkel, N.dunkel, 0.35)} o={0.65} /><Fl d={re(-52, F - 50, 11, 50)} f={W.dunkel} o={0.5} /><Nachtlampe x={0} y={F - 38} h={36} />
      <Zeit
        morgen={<Schueler l={[[-26, F, 0.78, '.'], [14, F, 0.78, 'W'], [38, F, 0.78, '.']]} u={STADT} ranzen />}
        mittag={<><Schueler l={[[-18, F, 0.78, 'l'], [34, F, 0.78, 'W']]} u={STADT} /><Lehrkraft x={14} y={F} f={P.ocker.licht} i={1} /></>}
        abend={<Feger x={14} y={F} i={1} u={STADT} />}
      />
      {/* Bogenwand davor */}
      <path fillRule="evenodd" d={`M-54 ${F - 56}H52V${F}H-54z` + l.map((x) => rund(x, F, 16, 42)).join('')} fill={W.grund} /><Li d={l.map((x) => `M${x - 8} ${F}v-34a8 8 0 0 1 16 0V${F}`).join('')} f={W.kante} b={1.500} /><Fl d={l.map((x) => re(x + 8.300, F - 34, 4.400, 2.400)).join('')} f={W.licht} /><Fl d={l.map((x) => re(x + 8.300, F - 31.600, 1.500, 31.600)).join('')} f={W.schatten} />
      <Fl d={[l[0], l[4]].map((x) => re(x - 8, F - 11, 16, 1.800) + reihe(5, (i) => re(x - 7.500 + i * 3.500, F - 10, 1.500, 10)).join('')).join('')} f={T.licht} />
      <Rippendach x={-62} y={F - 55} b={122} h={26} e={12} er={18} s={D} saat={4} rost={ROSTB.schatten} />
      <Fl d={re(-41, F - 75, 86, 12.500)} f={T.schatten} /><Fl d={re(-41, F - 75, 86, 1.300)} f={T.licht} /><Text x={2} y={F - 66} g={7.400} f={N.weiss} t="BELL TOWER SCHOOL" />
      {/* ---- Saal links, weiter vorn ---- */}
      <Fl d={re(-52, F - 54, 7, 54)} f={N.dunkel} o={0.28} />
      <Fl d={re(-118, F - 58, 66, 58)} f={W.grund} /><Fl d={re(-118, F - 58, 5, 58)} f={W.schatten} /><Fl d={re(-55, F - 58, 3, 58)} f={W.kante} /><Fl d={re(-118, F - 10, 66, 10)} f={T.grund} /><Fl d={re(-118, F - 11, 66, 1.400)} f={T.kante} />
      <Fl d={re(-110, F - 47, 50, 34)} f={HOLZ.grund} /><Capiz x={-108.500} y={F - 45.500} b={15} h={31} nx={4} ny={8} s={stufen(N.weiss)} saat={3} luecken={0.04} /><Capiz x={-76.500} y={F - 45.500} b={15} h={31} nx={4} ny={8} s={stufen(N.weiss)} saat={6} luecken={0.04} /><Klasse x={-92.500} y={F - 14.500} b={15} h={31} saat={3} wand={P.ocker.licht} u={STADT} kinder={2} /><Fl d={re(-113, F - 14.500, 56, 2.400)} f={HOLZ.kante} />
      <Fl d={`M-126 ${F - 56}L-85 ${F - 88}L-44 ${F - 56}z`} f={W.licht} /><Fl d={`M-126 ${F - 56}L-85 ${F - 88}v8L-114 ${F - 56}z`} f={W.schatten} /><Fl d={`M-130 ${F - 53}L-85 ${F - 92}L-40 ${F - 53}h-9L-85 ${F - 84}L-121 ${F - 53}z`} f={D.grund} /><Fl d={`M-85 ${F - 92}L-40 ${F - 53}h-3.500L-85 ${F - 89}z`} f={D.kante} /><circle cx="-85" cy={F - 69} r="6.500" fill={C.licht} /><circle cx="-85" cy={F - 69} r="4.800" fill={INNEN} /><Li d={`M-85 ${F - 74}v10M-90 ${F - 69}h10`} f={C.kante} b={1} />
      <Fahnen l={[[-115, F - 52, 4, 26], [-58, F - 52, 4, 18]]} auf={W.grund} o={0.32} />
      {/* ---- Sockel und breite Treppe ---- */}
      <Fl d={re(-124, F, 180, 15)} f={K.grund} /><Steine felder={[[-122, F + 2, 176, 12]]} saat={6} s={K} bs={8} hs={4.600} dichte={0.7} fuge={0.6} /><Fl d={re(-125, F - 1.300, 182, 3)} f={K.kante} /><Fl d={re(-124, F, 4, 15)} f={K.schatten} />
      <Fl d={reihe(5, (i) => re(-21 - i * 2, F + i * 3.100, 38 + i * 4, 3.300)).join('')} f={K.licht} /><Fl d={reihe(5, (i) => re(-21 - i * 2, F + i * 3.100, 38 + i * 4, 1.100)).join('')} f={K.kante} /><Fl d={re(-29, F - 6, 7, 21) + re(18, F - 6, 7, 21)} f={K.grund} /><Fl d={re(-30, F - 8, 9, 2.600) + re(17, F - 8, 9, 2.600)} f={K.kante} /><Topf x={-25.500} y={F - 8} g={0.75} bluete={P.rot.licht} saat={2} /><Topf x={21.500} y={F - 8} g={0.75} bluete={P.rot.licht} saat={5} />
      {/* ---- Glockenturm aus Korallenstein ---- */}
      <Fl d={re(68, -46, 60, 46)} f={K.grund} /><Fl d="M68 0h-6l6 -40zM128 0h7l-7 -40z" f={K.schatten} /><Fl d={re(73, -86, 50, 40)} f={K.grund} /><Fl d={re(79, -120, 38, 34)} f={K.grund} />
      <Steine felder={[[70, -43, 56, 42], [75, -83, 46, 36], [81, -117, 34, 30]]} saat={7} s={K} bs={9} hs={5} dichte={0.55} fuge={0.6} /><Fl d={re(68, -46, 9, 46) + re(73, -86, 7, 40) + re(79, -120, 6, 34)} f={K.schatten} o={0.8} /><Fl d={re(125, -46, 3, 46) + re(120, -86, 3, 40) + re(114.500, -120, 2.500, 34)} f={K.kante} />
      <Fl d={re(65, -49, 66, 4) + re(70, -89, 56, 4) + re(76, -123, 44, 4)} f={K.licht} /><Fl d={re(65, -45, 66, 1.600) + re(70, -85, 56, 1.600) + re(76, -119, 44, 1.600)} f={K.tief} />
      <Fl d={rund(98, 0, 22, 34)} f={K.kante} /><g data-dunkel=""><Fl d={rund(98, 0, 17, 31)} f={INNEN_W} /></g><Fl d="M89.500 0v-21q1 -6 5 -8.500v29.500z" f={HOLZ.grund} /><Nachtlampe x={99} y={-25} h={24} />
      <Fl d={rund(98, -50, 26, 33)} f={K.kante} /><g data-dunkel=""><Fl d={rund(98, -50, 21, 30)} f={mische(K.dunkel, N.dunkel, 0.6)} /></g><Glocke x={98} y={-76} g={1.250} /><Li d="M88 -73h20" f={HOLZ.licht} b={2.200} /><Fl d={rund(98, -91, 17, 23)} f={K.kante} /><g data-dunkel=""><Fl d={rund(98, -91, 13, 20)} f={mische(K.dunkel, N.dunkel, 0.6)} /></g><Glocke x={98} y={-108} g={0.620} /><Li d="M99 -55V-12" f={BAMBUS.licht} b={0.900} />
      <Fl d="M77 -123q3 -17 21 -20q18 3 21 20z" f={D.grund} /><Fl d="M77 -123q3 -17 21 -20q-9 6 -10 20z" f={D.schatten} /><Fl d="M119 -123q-3 -17 -21 -20q11 6 13 20z" f={D.licht} /><Kreuz x={98} y={-142} h={13} />
      <Fl d={graeser(70, 78, -49, 6, 3, 0.8) + graeser(112, 124, -89, 5, 5, 0.8) + graeser(80, 88, -123, 5, 8, 0.7)} f={LAUB.grund} /><Fahnen l={[[84, -112, 4, 20], [110, -80, 5, 26], [78, -40, 5, 28]]} auf={K.grund} o={0.4} />
      <g transform="translate(-96 3)"><Busch b={28} h={13} saat={8} bluete={P.ocker.licht} /></g><g transform="translate(62 3)"><Busch b={22} h={12} saat={4} bluete={P.rot.licht} /></g>
      <Zeit
        morgen={<><Schueler l={[[-4, -4, 0.82, '.'], [6, 3, 0.84, '.'], [-60, 6, 0.84, 'W'], [96, 3, 0.84, 'w']]} u={STADT} ranzen /></>}
        mittag={<Schueler l={[[-10, -6, 0.82, 'l'], [44, 6, 0.84, 'r'], [-64, 6, 0.84, 'w'], [120, 5, 0.84, '.']]} u={STADT} />}
        abend={<><Schueler l={[[0, 0, 0.84, '.'], [44, 6, 0.84, 'r'], [102, 2, 0.84, 'w']]} u={STADT} ranzen /></>}
        nacht={<Wachmann x={40} y={4} spiegel />}
      />
    </g>
  )
}
