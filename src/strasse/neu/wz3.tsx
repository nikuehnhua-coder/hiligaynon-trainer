// Wahrzeichen der Linie 3 (Negros Occidental): Zucker, Herrenhäuser, Häfen. Im Einzelnen frei gestaltet.
import { mische, N, P, ton } from '../farben'
import { Baluster, Balken, BAMBUS, BETON, blatt as blattform, BLECH, Capiz, EISEN, Fahnen, Fl, HOLZ, INNEN, INNEN_W, LAMPE, Li, re, reihe, Steine, stufen, Topf, z, zufall } from '../bauten/teile'
import type { Stufen } from '../bauten/teile'
import { Arkade, Band, Boden, Glas, Haube, Lkw, Portal, Saeule, Stufenfuss, Turm, Wand } from './bauteile-wz'
import { Bangka } from './boote'
import { Bambus, Baumrunde, Bambuszaun, Carabao, Huhn, REIS } from './dorfleben'
import { Zuckerrohr } from './land'
import { Baum, Busch, graeser, LAUB, Mensch, Palme } from './natur'
import { Blechdach, Kubo, Nipadach } from './provinz'
import { Mangrove } from './ufer'
import { GOLD, Q, ROT, W, ZIEGEL } from './wahrzeichen'

/** Blatt mit Winkel ab der Waagrechten (270 = nach oben) */
const blatt = (x: number, y: number, w: number, l: number, b: number) => blattform(x, y, w + 90, l, b)
const PETROL = stufen(P.petrol.grund)
const BLAU = stufen(P.blau.grund)
const GRUEN = stufen(P.gruen.grund)
const ROHR = stufen(mische(P.gruen.licht, P.ocker.licht, 0.45))
const RAUCH = ton(N.weiss, -0.01, 0.6)

/* ---------------- Bacolod: Pavillon mit lachenden Masken ---------------- */
function Maske({ x, y, g, f, art }: { x: number; y: number; g: number; f: string; art: number }) {
  const s = stufen(f)
  const feder = [P.rot.licht, P.ocker.licht, P.petrol.licht, P.gruen.licht, P.blau.licht]
  return (
    <g transform={`translate(${x} ${y}) scale(${g})`}>
      {reihe(9, (i) => <Fl key={i} d={blatt(0, -5, 200 + i * 17.5, 23 + (i % 2) * 4, 6)} f={feder[(i + art) % 5]} />)}{reihe(9, (i) => { const w = ((200 + i * 17.5) * Math.PI) / 180; return <circle key={i} cx={z(Math.cos(w) * 19)} cy={z(-5 + Math.sin(w) * 19)} r="1.7" fill={feder[(i + art + 2) % 5]} /> })}
      <Fl d="M-13 -6q0 -11 13 -11t13 11q0 14 -13 21q-13 -7 -13 -21z" f={s.grund} /><Fl d="M-13 -6q0 -11 13 -11q-8 4 -8 13q0 12 8 19q-13 -7 -13 -21z" f={s.schatten} /><Fl d="M13 -6q0 -11 -13 -11q9 3 10 12q0 9 -5 16q8 -7 8 -17z" f={s.kante} />
      <Fl d="M-9 -4q3.6 -5 7.4 0q-3.8 -2 -7.4 0zM1.6 -4q3.8 -5 7.4 0q-3.6 -2 -7.4 0z" f={s.dunkel} /><Fl d="M-8 3q8 3.4 16 0q-1.6 8.4 -8 8.6q-6.6 -0.2 -8 -8.6z" f={P.rot.schatten} /><Fl d="M-7 3.6q7 2.6 14 0l-0.8 2.6q-6 2 -12.4 0z" f={N.weiss} />
      <circle cx="-9" cy="1.6" r="2" fill={P.rot.licht} opacity="0.7" /><circle cx="9" cy="1.6" r="2" fill={P.rot.licht} opacity="0.7" /><Fl d="M0 -15l2.6 3.4l-2.6 3.4l-2.6 -3.4z" f={GOLD.kante} />
    </g>
  )
}
export function BacolodMasken() {
  const s = stufen(ton(P.creme.licht, -0.01, 0.8))
  return (
    <g>
      <Boden l={-108} r={108} />
      {/* offene Flügel mit Arkaden */}
      {[-104, 50].map((x) => <g key={x}><Wand x={x} y={-52} b={54} h={52} s={s} /><Fl d={reihe(3, (i) => `M${x + 5 + i * 16} 0v-26a6.6 6.6 0 0 1 13.2 0v26z`).join('')} f={s.tief} /><Fl d={reihe(3, (i) => `M${x + 7 + i * 16} 0v-25a5.6 5.6 0 0 1 11.2 0v25z`).join('')} f={INNEN_W} />{reihe(3, (i) => <circle key={i} cx={x + 12.6 + i * 16} cy="-20" r="2.4" fill={LAMPE} />)}<Balken x={x - 3} y={-55} b={60} h={5} t={4} s={W} auf={s.grund} /><Baluster x={x} y={-64} b={54} h={9} s={W} schritt={4} /></g>)}
      {/* Rundbau mit Säulenkranz */}
      <Stufenfuss x={0} b={106} s={Q} n={4} />
      <Fl d={re(-46, -80, 92, 72)} f={INNEN_W} /><Fl d={re(-46, -80, 30, 72)} f={INNEN} o={0.6} /><Fl d={reihe(4, (i) => re(-34 + i * 20, -72, 9, 34)).join('')} f={mische(P.petrol.schatten, N.dunkel, 0.3)} /><Fl d={reihe(4, (i) => re(-33 + i * 20, -71, 7, 32)).join('')} f={mische(P.ocker.licht, N.dunkel, 0.25)} />
      {[-46, -28, -10, 10, 28, 46].map((x) => <Saeule key={x} x={x} y={-9} h={72} b={8} s={W} />)}
      <Balken x={-54} y={-94} b={108} h={14} t={5} s={W} auf={INNEN_W} /><Fl d={reihe(13, (i) => `M${-50 + i * 8} -84l4 -5l4 5z`).join('')} f={PETROL.licht} />
      <Fl d="M-48 -94v-10h96v10z" f={s.grund} /><Fl d="M-48 -94v-10h28v10z" f={s.schatten} /><Fl d={reihe(9, (i) => re(-42 + i * 10, -102, 5, 6)).join('')} f={LAMPE} />
      <Haube x={0} y={-103} b={98} art="kuppel" d={GRUEN} q={W} h={44} /><Fl d={re(-6, -164, 12, 12)} f={W.grund} /><Fl d={re(-6, -164, 4, 12)} f={W.schatten} /><Haube x={0} y={-163} b={16} art="kuppel" d={stufen(P.ocker.grund)} q={W} h={9} />
      <Fahnen l={[[-34, -140, 5, 26], [24, -136, 5, 22]]} auf={GRUEN.grund} o={0.3} />
      {/* Masken: große über dem Eingang, zwei an den Flügeln */}
      <Maske x={0} y={-104} g={1.55} f={P.ocker.licht} art={0} /><Maske x={-76} y={-76} g={1.12} f={P.rot.licht} art={2} /><Maske x={78} y={-76} g={1.12} f={P.petrol.licht} art={4} />
      {/* Tänzer im Kostüm vor dem Pavillon */}
      {[[-116, P.rot.grund, P.ocker.licht, 1], [-96, P.petrol.grund, P.rot.licht, 3], [100, P.ocker.grund, P.petrol.licht, 2], [122, P.blau.grund, P.ocker.licht, 0]].map(([x, a, b, k]) => <g key={x as number} transform={`translate(${x} 6)`}><Fl d="M-10 0q-1 -15 5 -21h10q6 6 5 21z" f={a as string} /><Fl d="M-10 0q0 -4 0.6 -7h18.8q0.6 3 0.6 7zM-7 -14h14l1 3h-16z" f={b as string} /><Li d="M-5 -20l-9 -8M5 -20l9 -8" f={P.holz.licht} b={2.4} rund /><g transform="translate(0 -28)"><Maske x={0} y={0} g={0.52} f={b as string} art={k as number} /></g></g>)}
      <Fl d={reihe(14, (i) => re(-120 + i * 18, -30 - zufall(i) * 90, 2.2, 2.2)).join('')} f={P.ocker.licht} /><Fl d={reihe(12, (i) => re(-112 + i * 20, -24 - zufall(i * 3) * 90, 2, 2)).join('')} f={P.rot.licht} />
    </g>
  )
}

/* ---------------- Talisay: ausgebranntes Herrenhaus mit Brunnen ---------------- */
export function TalisayRuine() {
  const s = stufen(mische(P.creme.schatten, P.terra.licht, 0.2))
  const oben = 'M-92 0V-58l4 -2v-32l7 5l5 -4l3 9h12l3 -7l8 2V-104l9 -4l3 6h9l3 -9l6 3v5h12l2 -12l8 -2l4 7h8l2 -6l9 5v14l9 -3l3 6l7 -4l4 7h10l5 -5l5 3v34l4 2V0z'
  return (
    <g>
      <Boden l={-100} r={106} />
      <g transform="translate(-112 0)"><Palme h={128} neig={-9} saat={4} /></g><g transform="translate(122 0)"><Palme h={142} neig={10} saat={6} /></g>
      <g transform="translate(0 0) scale(1.13)">
      <Fl d={oben} f={s.grund} /><Fl d="M-92 0V-58l4 -2v-32l5 3.6V0z" f={s.schatten} /><Steine felder={[[-84, -84, 22, 10], [44, -84, 40, 12], [-40, -100, 60, 8]]} saat={6} s={s} bs={6} hs={3} dichte={0.5} fuge={0.4} />
      {/* leere Fensterbögen: der Himmel scheint durch */}
      {[-80, -57, 40, 63].map((x) => <g key={x}><Fl d={`M${x - 1.6} -52v-14a9.6 9.6 0 0 1 19.2 0v14z`} f={s.tief} /><Fl d={`M${x + 1} -52v-13.4a7.6 7.6 0 0 1 15 0v13.4z`} f={mische(N.glas, P.creme.licht, 0.25)} /><Fl d={re(x - 2.6, -53, 21, 3)} f={W.licht} /></g>)}
      {[-21, 1].map((x) => <g key={x}><Fl d={`M${x} -56v-19a10 10 0 0 1 19 0v19z`} f={s.tief} /><Fl d={`M${x + 2.4} -56v-18.4a8 8 0 0 1 15 0v18.4z`} f={mische(N.glas, P.creme.licht, 0.25)} /></g>)}
      <Balken x={-96} y={-49} b={188} h={6} t={5} s={W} auf={s.grund} />
      {/* Säulenreihe unten, paarweise, mittig vorspringend */}
      <Fl d={re(-86, -43, 170, 43)} f={INNEN_W} /><Fl d={re(-86, -43, 170, 9)} f={INNEN} o={0.7} />{[-66, 48].map((x) => <g key={x}><Fl d={`M${x} 0v-24a9 9 0 0 1 18 0v24z`} f={mische(LAUB.licht, N.glas, 0.4)} /></g>)}
      {[-84, -76, -48, -40, -22, 20, 38, 46, 74, 82].map((x) => <Saeule key={x} x={x} y={-4} h={39} b={6} s={W} />)}<Portal x={-1} b={26} h={37} s={W} auf={s.tief} d={HOLZ} />
      <Baluster x={-30} y={-58} b={60} h={9} s={W} schritt={3.8} /><Stufenfuss x={0} b={188} s={Q} n={2} />
      {/* Grün wächst aus der Mauer, Rauchspuren */}
      <Fl d={graeser(-84, -70, -88, 9, 2, 0.8) + graeser(-26, -10, -104, 9, 5, 0.8) + graeser(56, 78, -86, 9, 8, 0.8)} f={LAUB.grund} /><Fl d={reihe(8, (i) => blatt(80, -84 + i * 9, i % 2 ? 40 : 140, 12, 5)).join('')} f={LAUB.schatten} /><Fl d={reihe(7, (i) => blatt(80, -80 + i * 9, i % 2 ? 150 : 30, 10, 4)).join('')} f={LAUB.licht} /><Fahnen l={[[-56, -90, 8, 14], [66, -88, 8, 12], [-14, -98, 8, 14]]} auf={s.grund} o={0.4} />
      </g>
      {/* Brunnen */}
      <g transform="translate(-122 6)"><Fl d="M-34 -10h68l-6 10h-56z" f={Q.grund} /><Fl d="M-34 -10h20l-1 10h-13z" f={Q.schatten} /><Fl d="M-37 -13h74v3.4h-74z" f={Q.kante} /><Fl d="M-33 -13q33 -5 66 0z" f={P.petrol.licht} /><Fl d={re(-3, -30, 6, 18)} f={Q.licht} /><Fl d="M-14 -31h28l-5 5h-18z" f={Q.grund} /><Fl d={re(-15, -33, 30, 2.4)} f={Q.kante} /><path d="M0 -34q-1 -13 -8 -11q-7 3 -8 30M0 -34q1 -13 8 -11q7 3 8 30M0 -34v-12M0 -34q-1 -10 -4 -9q-5 4 -5 9M0 -34q1 -10 4 -9q5 4 5 9" fill="none" stroke={N.weiss} strokeWidth="1.7" opacity="0.85" strokeLinecap="round" /></g>
      <Mensch x={-76} y={5} hemd={N.weiss} hose={N.weiss} haar="lang" pose="winkt" saat={2} /><Mensch x={-64} y={5} hemd={P.blau.schatten} hose={P.blau.schatten} saat={3} spiegel /><g transform="translate(100 3)"><Busch b={30} h={16} saat={5} bluete={P.rot.licht} /></g><Mensch x={82} y={5} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="kappe" saat={6} />
    </g>
  )
}

/* ---------------- Silay: Ahnenhaus ---------------- */
export function SilayHaus() {
  const s = stufen(mische(P.creme.grund, P.ocker.licht, 0.24))
  const h = stufen(P.holz.grund)
  return (
    <g>
      <Boden l={-104} r={104} />
      <g transform="translate(-112 0)"><Baum h={122} b={78} saat={3} /></g>
      {/* Erdgeschoss aus Stein mit Bogengang */}
      <Wand x={-96} y={-52} b={192} h={52} s={s} k={5} stein={7} saat={4} />
      <g><Arkade x={-90} b={60} n={3} h={46} s={W} innen={INNEN_W} renderFeld={(i, b) => <Fl d={re(3, -30, b - 6, 30)} f={[P.petrol.schatten, P.gruen.schatten, P.petrol.schatten][i]} />} /></g><g><Arkade x={30} b={60} n={3} h={46} s={W} innen={INNEN_W} renderFeld={(i, b) => <Fl d={re(3, -30, b - 6, 30)} f={[P.gruen.schatten, P.petrol.schatten, P.gruen.schatten][i]} />} /></g>
      <Portal x={0} b={34} h={46} s={W} auf={s.grund} d={h} />
      {/* Obergeschoss aus Holz, Capizfenster, Ventanillas */}
      <Balken x={-106} y={-58} b={212} h={6} t={5} s={h} auf={s.grund} /><Fl d={re(-102, -108, 204, 50)} f={h.grund} /><Fl d={re(-102, -108, 6, 50)} f={h.tief} /><Fl d={re(96, -108, 6, 50)} f={h.licht} />
      {reihe(6, (i) => { const x = -96 + i * 32.6; return <g key={i}><Fl d={re(x, -102, 28, 26)} f={h.tief} />{i === 2 || i === 4 ? <><Fl d={re(x + 7, -101, 21, 25)} f={INNEN_W} /><circle cx={x + 18} cy="-92" r="3" fill={LAMPE} /><Capiz x={x + 0.8} y={-101} b={7} h={25} nx={2} ny={6} s={h} saat={i} /></> : <Capiz x={x + 0.8} y={-101} b={26.4} h={25} nx={7} ny={6} s={h} saat={i} luecken={0.06} />}<Fl d={re(x, -73, 28, 13)} f={h.tief} /><Baluster x={x + 0.6} y={-72.6} b={26.8} h={12} s={h} schritt={3} /><Fl d={re(x - 1, -76, 30, 2.6)} f={h.kante} /></g> })}
      <Fl d={reihe(13, (i) => `M${-102 + i * 15.7} -108h12l-6 5z`).join('')} f={W.licht} />
      {/* Balkon in der Mitte */}
      <Fl d={re(-26, -61, 52, 4)} f={h.licht} /><Fl d="M-24 -57l5 8h4l-3 -8zM24 -57l-5 8h-4l3 -8z" f={h.schatten} /><Baluster x={-25} y={-74} b={50} h={13} s={W} schritt={3.6} /><Mensch x={-10} y={-61} hemd={P.rot.licht} hose={P.blau.schatten} haar="lang" pose="winkt" saat={5} />
      {/* rotes Walmdach mit Gaube */}
      <Fl d="M-116 -108L-72 -146H72L116 -108z" f={ROT.grund} /><Fl d="M-116 -108L-72 -146h14L-88 -108z" f={ROT.schatten} /><Fl d="M72 -146L116 -108H92L60 -146z" f={ROT.licht} /><Fl d={reihe(17, (i) => { const x = -84 + i * 10.5; return `M${z(x)} -108L${z(x * 0.8)} -146h0.9L${z(x + 1)} -108z` }).join('')} f={ROT.schatten} o={0.6} /><Fl d="M-118 -109.6h236v3.4h-236z" f={ROT.kante} /><Fl d="M-73 -148h146v3h-146z" f={ROT.kante} />
      <Fl d={re(-20, -138, 40, 22)} f={W.grund} /><Capiz x={-16} y={-134} b={32} h={16} nx={8} ny={4} s={h} saat={3} /><Fl d="M-28 -136L0 -156L28 -136z" f={ROT.grund} /><Fl d="M0 -156L28 -136H14L-3 -154z" f={ROT.licht} /><Fl d="M-29 -137h58v2.4h-58z" f={ROT.kante} /><Li d="M0 -156v-10" f={EISEN.grund} b={1.2} /><circle cx="0" cy="-167" r="2" fill={GOLD.licht} />
      <Topf x={-28} y={2} g={1.1} bluete={P.rot.licht} saat={2} /><Topf x={26} y={2} g={1.1} bluete={P.rot.licht} saat={5} />
      {/* Kutsche */}
      <g transform="translate(128 5)"><Fl d="M-18 -30h30l4 5h-38z" f={P.rot.schatten} /><Li d="M-15 -26v14M10 -26v14" f={EISEN.grund} b={1.4} /><Fl d="M-18 -14h32l-4 7h-24z" f={P.petrol.grund} /><Fl d="M-18 -14h32v1.6h-32z" f={GOLD.licht} />{[-11, 8].map((x) => <g key={x}><circle cx={x} cy="-5.6" r="6" fill="none" stroke={HOLZ.schatten} strokeWidth="1.8" /><Li d={`M${x} -11.4v11.6M${x - 5.8} -5.6h11.6`} f={HOLZ.licht} b={0.8} /></g>)}</g>
      <Mensch x={-70} y={5} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="hut" saat={4} /><Mensch x={76} y={5} hemd={P.blau.licht} hose={P.holz.schatten} haar="lang" last="schirm" saat={6} />
    </g>
  )
}

/* ---------------- Victorias: Zuckermühle ---------------- */
export function Zuckermuehle() {
  const s = stufen(mische(P.petrol.licht, BLECH.licht, 0.45))
  const schlot = (x: number, h: number, b: number) => (
    <g key={x}><Fl d={`M${x - b / 2} 0L${x - b * 0.32} ${-h}h${b * 0.64}L${x + b / 2} 0z`} f={ZIEGEL.grund} /><Fl d={`M${x - b / 2} 0L${x - b * 0.32} ${-h}h${b * 0.18}L${x - b * 0.2} 0z`} f={ZIEGEL.schatten} /><Fl d={`M${x + b / 2} 0L${x + b * 0.32} ${-h}h${-b * 0.16}L${x + b * 0.24} 0z`} f={ZIEGEL.licht} /><Steine felder={[[x - b * 0.26, -h + 26, b * 0.5, h - 60]]} saat={x + 90} s={ZIEGEL} bs={4} hs={2} dichte={0.5} fuge={0.4} /><Fl d={re(x - b * 0.4, -h - 3, b * 0.8, 6)} f={ZIEGEL.kante} /><Fl d={re(x - b * 0.35, -h + 8, b * 0.7, 8)} f={W.licht} />
      <g className="rauch-fahne"><Fl d={`M${x - 3} ${-h - 4}q-3 -9 4 -13q-2 -11 9 -12q4 -11 17 -7q12 -6 20 3q9 0 9 8q-8 8 -20 5q-7 7 -16 3q-3 7 -11 6q-1 6 -5 7z`} f={RAUCH} o={0.8} /><Fl d={`M${x + 1} ${-h - 8}q0 -7 7 -8q2 -8 12 -7q10 -5 18 1q-12 1 -16 7q-8 -1 -11 4q-6 -1 -10 3z`} f={N.weiss} o={0.8} /></g></g>
  )
  return (
    <g>
      <Boden l={-116} r={132} />
      {schlot(-8, 158, 21)}{schlot(28, 138, 19)}
      {/* Kesselhaus mit Sheddach, Halle, Förderband */}
      <Wand x={-90} y={-66} b={176} h={66} s={s} k={5} /><Fl d={reihe(43, (i) => re(-86 + i * 4, -64, 1, 64)).join('')} f={s.schatten} o={0.5} />
      <Fl d={reihe(4, (i) => `M${-92 + i * 45} -66v-22l45 22z`).join('')} f={ROT.grund} /><Fl d={reihe(4, (i) => `M${-92 + i * 45} -66v-22l4 2v20z`).join('')} f={N.glasS} /><Fl d={reihe(4, (i) => `M${-92 + i * 45} -88l45 22v3l-45 -22z`).join('')} f={ROT.kante} />
      {reihe(7, (i) => <Glas key={i} x={-82 + i * 24} y={-54} b={16} h={15} s={EISEN} nx={3} ny={2} warm={i % 3 === 1} />)}
      <Band x={0} y={-37} t="SUGAR CENTRAL" g={8.4} s={ROT} /><Fl d={re(-76, -23, 30, 23) + re(-20, -23, 38, 23) + re(44, -23, 30, 23)} f={INNEN_W} /><Fl d={re(-76, -23, 30, 4) + re(-20, -23, 38, 4) + re(44, -23, 30, 4)} f={EISEN.schatten} /><Fl d="M-18 0q3 -14 17 -15q15 1 18 15z" f={ton(P.creme.licht, 0, 0.6)} /><Fl d="M-1 -15q15 1 18 15h-9q0 -9 -9 -15z" f={N.weiss} />
      {/* Silos */}
      {[100, 124].map((x, i) => <g key={x}><Fl d={re(x - 11, -84 + i * 8, 22, 84 - i * 8)} f={BLECH.grund} /><Fl d={re(x - 11, -84 + i * 8, 6, 84 - i * 8)} f={BLECH.schatten} /><Fl d={re(x + 5, -84 + i * 8, 4, 84 - i * 8)} f={BLECH.kante} /><Fl d={reihe(6, (k) => re(x - 11, -72 + i * 8 + k * 12, 22, 1)).join('')} f={BLECH.tief} /><Fl d={`M${x - 13} ${-84 + i * 8}q13 -15 26 0z`} f={BLECH.licht} /><Li d={`M${x + 9} ${-80 + i * 8}V0M${x + 12} ${-80 + i * 8}V0` + reihe(9, (k) => `M${x + 9} ${-70 + i * 8 + k * 8}h3`).join('')} f={EISEN.licht} b={0.7} /></g>)}
      <Li d="M-128 -14L-78 -74" f={EISEN.grund} b={8} /><Li d="M-130 -18L-80 -78" f={ROHR.licht} b={4} /><Li d="M-118 0v-26M-100 0v-46" f={EISEN.schatten} b={2.4} /><Li d="M84 -52h14M84 -46h14" f={BLECH.licht} b={2.4} />
      <Fahnen l={[[-88, -60, 6, 22], [30, -60, 6, 18], [104, -66, 4, 24]]} auf={s.grund} o={0.35} />
      <g transform="translate(-116 5)"><Lkw f={P.ocker.grund} ladung="rohr" saat={3} /></g>
      <Mensch x={-62} y={5} hemd={P.ocker.licht} hose={P.blau.schatten} haar="kappe" saat={2} /><Mensch x={94} y={5} hemd={P.petrol.licht} hose={P.blau.schatten} haar="kappe" last="korb" saat={5} />
    </g>
  )
}

/* ---------------- Cadiz: Fischerhafen mit blauer Halle und Eisturm ---------------- */
export function CadizHafen() {
  const s = stufen(mische(P.blau.licht, P.petrol.licht, 0.35))
  return (
    <g>
      <Boden l={-112} r={116} />
      {/* Eisturm */}
      <Wand x={52} y={-128} b={46} h={128} s={W} k={5} /><Fl d={re(52, -128, 46, 16)} f={BLAU.grund} /><Fl d={re(52, -128, 9, 16)} f={BLAU.schatten} /><Band x={75} y={-124} t="ICE" g={11} s={BLAU} /><g transform="translate(75 -92)"><Li d="M0 -13v26M-11 -6.5l22 13M-11 6.5l22 -13M-3.6 -11l3.6 4l3.6 -4M-3.6 11l3.6 -4l3.6 4M-11 -2l5 -1l-1.6 -5M11 -2l-5 -1l1.6 -5M-11 2l5 1l-1.6 5M11 2l-5 1l1.6 5" f={BLAU.licht} b={2} rund /></g>
      <Glas x={59} y={-66} b={13} h={13} s={EISEN} /><Glas x={78} y={-66} b={13} h={13} s={EISEN} warm /><Fl d={re(48, -132, 54, 5)} f={BLAU.kante} /><Li d="M93 -128v-16M60 -128v-10h10v10" f={EISEN.grund} b={1.6} /><circle cx="93" cy="-146" r="2.6" fill={P.rot.licht} />
      <Fl d="M52 -44L24 -14v8L52 -34z" f={BLECH.licht} /><Fl d="M52 -44L24 -14v3L52 -41z" f={N.weiss} />
      {/* Auktionshalle: Tonnendach auf Stahlstützen */}
      <Fl d={re(-104, -62, 152, 62)} f={INNEN_W} /><Fl d={re(-104, -62, 152, 18)} f={INNEN} o={0.7} /><Fl d={reihe(4, (i) => re(-94 + i * 37, -40, 26, 16)).join('')} f={mische(N.glasS, N.dunkel, 0.35)} />{reihe(5, (i) => <g key={i}><circle cx={-86 + i * 29} cy="-47" r="3" fill={LAMPE} /><Li d={`M${-86 + i * 29} -62v13`} f={EISEN.licht} b={0.7} /></g>)}
      <Fl d={reihe(5, (i) => re(-105 + i * 37.5, -62, 5, 62)).join('')} f={s.licht} /><Fl d={reihe(5, (i) => re(-105 + i * 37.5, -62, 1.6, 62)).join('')} f={s.schatten} /><Li d={reihe(4, (i) => `M${-100 + i * 37.5} -46l9 -13M${-68 + i * 37.5} -46l-9 -13`).join('')} f={s.grund} b={2.4} />
      <Fl d="M-114 -62Q-28 -128 58 -62z" f={s.grund} /><Fl d="M-114 -62Q-60 -104 -28 -95Q-70 -86 -92 -62z" f={s.schatten} /><Fl d="M58 -62Q12 -98 -14 -95Q26 -84 40 -62z" f={s.licht} /><Li d={reihe(9, (i) => `M${-100 + i * 18} -62Q${-64 + i * 9} ${-90 - 10 * Math.sin((i / 8) * Math.PI)} ${-28} -95`).join('')} f={s.tief} b={0.7} o={0.6} /><Fl d={re(-116, -65, 176, 5)} f={s.kante} />
      <Band x={-28} y={-80} t="FISH PORT" g={11} s={BLAU} /><Fl d={re(-33, -108, 2, 14) + re(-24, -108, 2, 14)} f={EISEN.grund} /><Fl d="M-52 -112q18 -16 36 0l11 -9v19l-11 -8q-18 15 -36 -2z" f={P.ocker.licht} /><Fl d="M-52 -112q18 6 36 1l11 -1v10l-11 -8q-18 15 -36 -2z" f={P.ocker.grund} /><circle cx="-43" cy="-113" r="1.7" fill={EISEN.schatten} /><Li d="M-34 -119q4 7 0 13" f={P.ocker.schatten} b={1.2} />
      {/* Marktstände */}
      {[-88, -50, -12].map((x, i) => <g key={x} transform={`translate(${x} 0)`}><Fl d="M-15 -28h30l4 8h-38z" f={[P.rot.grund, P.ocker.grund, P.gruen.grund][i]} /><Fl d="M-9 -28h6l-1 8h-7zM3 -28h6l2 8h-7z" f={N.weiss} /><Li d="M-15 -20v20M15 -20v20" f={HOLZ.schatten} b={1.4} /><Fl d="M-14 -11h28v11h-28z" f={P.creme.schatten} /><Fl d="M-15 -13h30v3h-30z" f={N.weiss} /><Fl d={reihe(4, (k) => `M${-12 + k * 6.4} -14q3 -2.6 5 0l1.4 -1.2v2.4l-1.4 -1q-2 2 -5 -0.2z`).join('')} f={[P.petrol.licht, P.rot.licht, P.blau.licht][i]} /><Mensch x={0} y={-12} g={0.72} hemd={[P.ocker.licht, P.petrol.licht, P.rot.licht][i]} hose={P.blau.schatten} haar={(['hut', 'zopf', 'kappe'] as const)[i]} saat={i + 2} /></g>)}
      {/* Kisten, Eis */}
      {[[104, 3], [118, 3], [111, -7]].map(([x, y], i) => <g key={x} transform={`translate(${x} ${y})`}><Fl d="M-7 -10h14v10h-14z" f={[P.blau.licht, P.ocker.grund, P.rot.grund][i]} /><Fl d="M-7 -10h14v2h-14z" f={N.weiss} /><Fl d="M-7 -5h14v1h-14z" f={INNEN} o={0.3} /></g>)}
      <Mensch x={-112} y={5} hemd={P.rot.licht} hose={P.petrol.schatten} haar="kappe" last="korb" pose="geht" saat={7} /><Mensch x={84} y={5} hemd={P.ocker.licht} hose={P.blau.schatten} haar="hut" saat={9} spiegel />
    </g>
  )
}

/* ---------------- Sagay: Wachturm des Schutzgebiets ---------------- */
export function SagayTurm() {
  return (
    <g>
      <Boden l={-112} r={116} o={0.16} />
      <g transform="translate(-76 0)"><Palme h={132} neig={-14} saat={3} /></g><g transform="translate(86 0)"><Palme h={146} neig={12} saat={5} /></g><g transform="translate(112 0)"><Palme h={104} neig={-6} saat={8} /></g>
      <g transform="translate(-86 2)"><Kubo b={62} pfahl={14} wand={22} dach={30} first={10} blumen={P.rot.licht} saat={5} /></g><g transform="translate(84 2)"><Kubo b={58} pfahl={12} wand={21} dach={28} first={9} veranda="rechts" saat={9} frisch /></g>
      {/* Turm */}
      <Li d="M-34 0L-20 -118M36 0L22 -118" f={HOLZ.grund} b={5} /><Li d="M-14 0L-9 -118M16 0L11 -118" f={HOLZ.schatten} b={3} /><Li d="M-32 -12L30 -46M34 -12L-28 -46M-28 -50L27 -84M30 -50L-24 -84M-24 -86L23 -114M26 -86L-20 -114" f={HOLZ.schatten} b={2} /><Fl d={re(-34, -49, 70, 4) + re(-30, -86, 62, 4)} f={HOLZ.licht} />
      <Fl d={re(-38, -120, 78, 5)} f={HOLZ.kante} /><Fl d={re(-38, -115, 78, 3)} f={HOLZ.tief} /><Fl d={re(-28, -144, 58, 24)} f={INNEN_W} /><Fl d={reihe(9, (i) => re(-36 + i * 9, -133, 5.6, 13)).join('')} f={PETROL.licht} /><Fl d={re(-38, -135, 78, 3)} f={PETROL.kante} /><Fl d={re(-36, -156, 3, 36) + re(35, -156, 3, 36)} f={HOLZ.licht} />
      <Mensch x={-12} y={-122} hemd={P.ocker.licht} hose={P.blau.schatten} haar="kappe" saat={3} /><Li d="M-7 -140l9 -3" f={EISEN.schatten} b={2.6} /><Mensch x={16} y={-122} hemd={P.rot.licht} hose={P.petrol.schatten} haar="lang" pose="winkt" saat={5} />
      <g transform="translate(1 -154)"><Nipadach b={104} h={34} first={18} saat={7} wb={72} frisch /></g><Li d="M1 -188v-15" f={EISEN.grund} b={1.2} /><path className="weht-fahne" d="M1.6 -203q8 2 16 0v10q-8 2 -16 0z" fill={P.petrol.grund} /><circle cx="9" cy="-198" r="2.4" fill={P.ocker.licht} />
      {/* Leiter, Tafel mit Seestern und Schildkröte */}
      <Li d="M-7 0L-4 -118M7 0L5 -118" f={BAMBUS.licht} b={1.7} /><Li d={reihe(17, (i) => `M${-6.6 + i * 0.12} ${-6 - i * 6.6}h${12.6 - i * 0.2}`).join('')} f={BAMBUS.kante} b={1.4} />
      <g transform="translate(-44 4)"><Fl d={re(-17, -22, 3, 22) + re(14, -22, 3, 22)} f={HOLZ.schatten} /><Fl d={re(-21, -44, 42, 25)} f={PETROL.schatten} /><Fl d={re(-19, -42, 38, 21)} f={PETROL.licht} /><Fl d="M-13 -30q0 -7 8 -7q8 0 8 7zM3 -31q4 -2 4 1q-1 2 -4 1zM-12 -30l-3 3l5 -0.6zM1 -30l3 3l-5 -0.6z" f={GRUEN.schatten} /><Fl d="M11 -40l1.6 3.4l3.6 0.4l-2.6 2.6l0.6 3.6l-3.2 -1.8l-3.2 1.8l0.6 -3.6l-2.6 -2.6l3.6 -0.4z" f={P.terra.licht} /></g>
      <g transform="translate(46 5)"><Fl d="M-14 -3q14 -5 30 0l-3 3h-24z" f={P.rot.grund} /><Li d="M-17 -10l36 9" f={BAMBUS.licht} b={1.4} /></g><Mensch x={28} y={6} hemd={P.petrol.licht} hose={P.ocker.schatten} last="tasche" haar="zopf" saat={8} />
    </g>
  )
}

/* ---------------- Bago: blaue Bogenbrücke ---------------- */
export function BagoBruecke() {
  const y = (x: number) => -48 - 88 * (1 - (x / 124) ** 2)
  const s = stufen(mische(P.blau.grund, P.petrol.licht, 0.25))
  return (
    <g>
      <Boden l={-132} r={132} o={0.16} />
      <Fl d="M-140 2q26 -30 56 -34h170q30 6 56 34z" f={LAUB.grund} /><Fl d="M-140 2q26 -30 56 -34h24q-34 10 -50 34z" f={LAUB.schatten} /><Fl d={graeser(-122, -80, -8, 9, 3, 0.7) + graeser(84, 124, -8, 9, 6, 0.7) + graeser(-30, 30, -20, 9, 9, 0.5)} f={LAUB.licht} />
      {/* Widerlager, Pfeiler */}
      {[-124, 104].map((x) => <g key={x}><Wand x={x} y={-50} b={20} h={50} s={BETON} k={4} stein={7} saat={x + 130} /></g>)}{[-42, 40].map((x) => <g key={x}><Fl d={`M${x - 7} -44h14l4 44h-22z`} f={BETON.grund} /><Fl d={`M${x - 7} -44h5l-3 44h-6z`} f={BETON.schatten} /><Fl d={re(x - 10, -47, 20, 4)} f={BETON.kante} /></g>)}
      {/* hinterer Bogen, vorderer Bogen, Hänger */}
      <path d={'M' + reihe(33, (i) => { const x = -124 + i * 7.75; return `${z(x + 8)} ${z(y(x) - 4)}` }).join('L')} fill="none" stroke={s.tief} strokeWidth="6" /><Li d={reihe(13, (i) => { const x = -106 + i * 17.7; return `M${z(x + 8)} -54V${z(y(x) - 4)}` }).join('')} f={s.tief} b={1.6} />
      <Fl d={re(-134, -60, 268, 5)} f={ton(N.asphaltL, 0.02)} /><g transform="translate(-40 -55) scale(0.62)"><Lkw f={P.ocker.grund} ladung="rohr" saat={4} /></g><g transform="translate(46 -55) scale(0.62)"><Lkw f={P.rot.grund} ladung="kisten" saat={6} /></g><Mensch x={4} y={-55} g={0.8} hemd={P.petrol.licht} hose={P.blau.schatten} pose="geht" saat={3} />
      <Li d={reihe(13, (i) => { const x = -106 + i * 17.7; return `M${z(x)} -54V${z(y(x))}` }).join('')} f={s.grund} b={2.4} /><Li d={reihe(12, (i) => { const a = -106 + i * 17.7; const b = a + 17.7; return i < 6 ? `M${z(a)} -54L${z(b)} ${z(y(b))}` : `M${z(a)} ${z(y(a))}L${z(b)} -54` }).join('')} f={s.schatten} b={1.2} />
      <path d={'M' + reihe(33, (i) => { const x = -124 + i * 7.75; return `${z(x)} ${z(y(x))}` }).join('L')} fill="none" stroke={s.grund} strokeWidth="9" /><path d={'M' + reihe(33, (i) => { const x = -124 + i * 7.75; return `${z(x + 0.6)} ${z(y(x) - 3.2)}` }).join('L')} fill="none" stroke={s.kante} strokeWidth="2.4" /><path d={'M' + reihe(33, (i) => { const x = -124 + i * 7.75; return `${z(x - 0.4)} ${z(y(x) + 3.4)}` }).join('L')} fill="none" stroke={s.tief} strokeWidth="1.8" /><Fl d={reihe(25, (i) => { const x = -112 + i * 9.4; return re(x - 0.8, y(x) - 0.8, 1.7, 1.7) }).join('')} f={s.dunkel} />
      <Fl d={re(-134, -55, 268, 9)} f={s.grund} /><Fl d={re(-134, -55, 268, 2)} f={s.kante} /><Fl d={re(-134, -47.4, 268, 2)} f={s.tief} /><Li d={`M-134 -65h268M-134 -60.4h268` + reihe(34, (i) => `M${-132 + i * 8} -55v-10`).join('')} f={W.licht} b={1.1} />
      {[-88, 0, 88].map((x) => <g key={x}><Li d={`M${x} -56v-28q0 -4 5 -4`} f={EISEN.licht} b={1.3} /><circle cx={x + 6} cy="-87" r="2.4" fill={LAMPE} /></g>)}
      <g transform="translate(-104 2)"><Bambus h={98} b={42} n={7} saat={5} /></g><g transform="translate(2 2)"><Busch b={34} h={18} saat={4} /></g><Mensch x={-16} y={3} hemd={P.ocker.licht} hose={P.petrol.schatten} pose="sitzt" haar="hut" saat={2} /><Li d="M-8 -14l26 -10v20" f={BAMBUS.licht} b={1} /><g transform="translate(76 3)"><Carabao grast /></g>
    </g>
  )
}

/* ---------------- La Carlota: alte Dampflok der Zuckerbahn ---------------- */
export function Zuckerbahn() {
  const L = stufen(mische(P.gruen.schatten, P.petrol.schatten, 0.4))
  const rad = (x: number, r: number) => <g key={x}><circle cx={x} cy={-r - 9} r={r} fill={P.rot.schatten} /><circle cx={x} cy={-r - 9} r={r - 2} fill={P.rot.grund} /><circle cx={x} cy={-r - 9} r={r - 4.4} fill={EISEN.schatten} /><Li d={reihe(4, (i) => { const w = (i * Math.PI) / 4; return `M${z(x + Math.cos(w) * (r - 2))} ${z(-r - 9 + Math.sin(w) * (r - 2))}L${z(x - Math.cos(w) * (r - 2))} ${z(-r - 9 - Math.sin(w) * (r - 2))}` }).join('')} f={P.rot.grund} b={1.7} /><circle cx={x} cy={-r - 9} r="2.6" fill={GOLD.licht} /></g>
  const wagen = (x: number, i: number) => <g key={x} transform={`translate(${x} 0)`}><Fl d={re(-30, -22, 60, 5)} f={HOLZ.grund} /><Fl d={re(-30, -22, 60, 1.6)} f={HOLZ.kante} /><Li d="M-29 -22v-38M29 -22v-38M-10 -22v-34M10 -22v-34" f={HOLZ.schatten} b={2} /><Fl d={reihe(10, (r) => re(-32 + (r % 2) * 2, -25 - r * 3.7, 62, 3)).join('')} f={ROHR.grund} /><Fl d={reihe(10, (r) => re(-32 + (r % 2) * 2, -25 - r * 3.7, 62, 1)).join('')} f={ROHR.kante} /><Fl d={reihe(16, (r) => `M${-31 + zufall(r + i) * 58} ${-26 - zufall(r * 3 + i) * 34}h1v3h-1z`).join('')} f={ROHR.tief} /><Fl d={graeser(-30, 30, -60, 11, i, 0.7)} f={ROHR.licht} /><circle cx="-18" cy="-14" r="6" fill={EISEN.schatten} /><circle cx="18" cy="-14" r="6" fill={EISEN.schatten} /><circle cx="-18" cy="-14" r="3" fill={EISEN.licht} /><circle cx="18" cy="-14" r="3" fill={EISEN.licht} /></g>
  return (
    <g>
      <g transform="translate(-52 0)"><Zuckerrohr b={150} saat={4} h={82} /></g><g transform="translate(94 0)"><Zuckerrohr b={92} saat={8} h={90} /></g>
      <Boden l={-146} r={146} />
      {/* Bahnsteigdach */}
      <Fl d={re(-126, -98, 4, 98) + re(-46, -98, 4, 98)} f={P.petrol.grund} /><Li d="M-124 -84l16 -12M-44 -84l-16 -12M-44 -84l14 -12" f={P.petrol.grund} b={2.4} /><g transform="translate(-84 -96)"><Blechdach b={128} h={20} s={ROT} rost={0.25} saat={4} wb={100} /></g><Band x={-84} y={-94} t="SUGAR LINE" g={8} s={PETROL} />
      {/* Gleis */}
      <Fl d="M-150 -1h300l6 6h-312z" f={mische(BETON.schatten, P.holz.licht, 0.35)} /><Fl d={reihe(26, (i) => re(-148 + i * 11.6, -5, 7, 4)).join('')} f={HOLZ.schatten} /><Fl d={re(-150, -8, 300, 3)} f={EISEN.grund} /><Fl d={re(-150, -8, 300, 1)} f={BLECH.kante} />
      {wagen(-112, 2)}{wagen(-44, 6)}<Li d="M-78 -16h6M-12 -16h12" f={EISEN.grund} b={3} />
      {/* Lok */}
      <Fl d={re(-8, -30, 122, 9)} f={P.rot.grund} /><Fl d={re(-8, -30, 122, 2)} f={P.rot.licht} />
      <Fl d={re(-4, -80, 34, 51)} f={L.grund} /><Fl d={re(-4, -80, 7, 51)} f={L.schatten} /><Fl d={re(5, -73, 19, 20)} f={INNEN_W} /><Fl d={re(-1, -47, 28, 12)} f={GOLD.grund} /><Fl d={re(0, -46, 26, 10)} f={L.schatten} /><Fl d="M-10 -80q23 -14 46 0v4h-46z" f={L.tief} /><Fl d="M-10 -80q23 -14 46 0v1.4q-23 -13 -46 0z" f={L.kante} /><Mensch x={14} y={-46} hemd={P.blau.licht} hose={P.blau.schatten} haar="kappe" pose="winkt" saat={4} />
      <Fl d="M30 -68h66q8 4 8 17t-8 17H30z" f={L.grund} /><Fl d="M30 -68h66q4 2 6 7H30z" f={L.kante} /><Fl d="M30 -42h72q-2 6 -6 8H30z" f={L.tief} /><Fl d={re(40, -68, 3, 34) + re(60, -68, 3, 34) + re(82, -68, 3, 34)} f={GOLD.licht} />
      <Fl d="M80 -68v-22l-6 -14h24l-6 14v22z" f={EISEN.schatten} /><Fl d="M72 -106h28v4h-28z" f={P.rot.grund} /><Fl d="M46 -68q0 -14 10 -14t10 14z" f={GOLD.grund} /><Fl d="M56 -82q10 0 10 14h-5q0 -10 -5 -14z" f={GOLD.kante} /><Fl d="M34 -68v-7h7v7z" f={GOLD.licht} />
      <Fl d="M96 -30h18l12 22h-16z" f={P.rot.grund} /><Li d="M101 -28l13 20M107 -28l12 20" f={P.rot.schatten} b={1.4} /><circle cx="107" cy="-60" r="6" fill={EISEN.grund} /><circle cx="108.6" cy="-60" r="4" fill={LAMPE} />
      {rad(12, 11)}{rad(40, 13)}{rad(70, 13)}{rad(95, 8)}<Li d="M12 -18L40 -17L70 -17" f={BLECH.licht} b={3} rund /><Fl d={re(78, -26, 20, 9)} f={L.grund} /><Fl d={re(78, -26, 20, 2)} f={L.kante} />
      <g className="rauch-fahne"><Fl d="M84 -108q-8 -10 2 -16q-4 -14 -18 -14q-4 -14 -20 -10q-14 -8 -22 3q-12 2 -9 11q12 9 24 4q7 9 18 5q2 9 11 9q1 7 8 8z" f={RAUCH} o={0.85} /><Fl d="M82 -118q-2 -10 -13 -11q-3 -10 -18 -8q-12 -6 -20 1q14 1 18 8q9 -1 13 5q8 -1 13 5z" f={N.weiss} o={0.85} /></g>
      <Mensch x={-138} y={6} hemd={P.rot.licht} hose={P.petrol.schatten} haar="hut" saat={2} /><Mensch x={134} y={6} hemd={P.ocker.licht} hose={P.blau.schatten} haar="lang" pose="winkt" saat={6} spiegel />
    </g>
  )
}

/* ---------------- Himamaylan: Aussichtsplattform über den Mangroven ---------------- */
export function HimamaylanMangroven() {
  // zwei Baumplattformen, dazwischen eine Hängebrücke über den Kronen
  const turm = (x: number, h: number, b: number, d: Stufen, k: number) => (
    <g key={x}>
      <Li d={`M${x - b / 2 + 4} 0V${-h - 34}M${x + b / 2 - 4} 0V${-h - 34}`} f={HOLZ.grund} b={4.4} /><Li d={`M${x - b / 2 + 4} -14L${x + b / 2 - 4} ${-h * 0.52}M${x + b / 2 - 4} -14L${x - b / 2 + 4} ${-h * 0.52}M${x - b / 2 + 4} ${-h * 0.55}L${x + b / 2 - 4} ${-h + 4}M${x + b / 2 - 4} ${-h * 0.55}L${x - b / 2 + 4} ${-h + 4}`} f={HOLZ.schatten} b={2} />
      <Fl d={re(x - b / 2 - 5, -h, b + 10, 5)} f={HOLZ.kante} /><Fl d={re(x - b / 2 - 5, -h + 5, b + 10, 2.6)} f={HOLZ.tief} /><Li d={`M${x - b / 2 - 4} ${-h - 13}h${b + 8}` + reihe(6, (i) => `M${z(x - b / 2 - 3 + (i * (b + 6)) / 5)} ${-h}v-13`).join('')} f={HOLZ.licht} b={1.6} />
      <Fl d={`M${x - b / 2 - 12} ${-h - 32}L${x} ${-h - 32 - k}L${x + b / 2 + 12} ${-h - 32}v3H${x - b / 2 - 12}z`} f={d.grund} /><Fl d={`M${x - b / 2 - 12} ${-h - 32}L${x} ${-h - 32 - k}L${x - b * 0.14} ${-h - 32}z`} f={d.schatten} /><Fl d={`M${x + b / 2 + 12} ${-h - 32}L${x} ${-h - 32 - k}L${x + b * 0.2} ${-h - 32}z`} f={d.licht} /><Fl d={re(x - b / 2 - 12, -h - 32, b + 24, 1.8)} f={d.kante} /><Li d={`M${x} ${-h - 32 - k}v-9`} f={EISEN.grund} b={1.4} />
    </g>
  )
  const seil = (t: number) => { const u = t; return [-44 + u * 82, -62 - u * 34 + 60 * u * (1 - u)] }
  return (
    <g>
      <Boden l={-126} r={128} o={0.16} />
      {[[-108, 1.55, 2], [-20, 1.7, 5], [18, 1.5, 9], [112, 1.75, 8], [-66, 1.2, 4]].map(([x, g, s]) => <g key={x} transform={`translate(${x} 0)`}><Mangrove g={g} saat={s} /></g>)}
      {turm(-66, 62, 44, GRUEN, 24)}{turm(64, 98, 50, stufen(P.ocker.grund), 30)}
      {/* Hängebrücke */}
      <Li d={reihe(15, (i) => { const [x, y] = seil(i / 14); return `M${z(x)} ${z(y)}v-14` }).join('')} f={BAMBUS.tief} b={0.9} /><path d={'M' + reihe(21, (i) => seil(i / 20).map(z).join(' ')).join('L')} fill="none" stroke={HOLZ.tief} strokeWidth="5" /><path d={'M' + reihe(21, (i) => { const [x, y] = seil(i / 20); return `${z(x)} ${z(y - 1)}` }).join('L')} fill="none" stroke={HOLZ.licht} strokeWidth="3" strokeDasharray="5 1.4" /><path d={'M' + reihe(21, (i) => { const [x, y] = seil(i / 20); return `${z(x)} ${z(y - 14)}` }).join('L')} fill="none" stroke={BAMBUS.licht} strokeWidth="1.6" />
      <Mensch x={-14} y={-60} hemd={P.rot.licht} hose={P.blau.schatten} haar="lang" pose="geht" saat={5} /><Mensch x={10} y={-68} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="kappe" pose="geht" saat={7} />
      <Mensch x={-74} y={-62} hemd={P.petrol.licht} hose={P.holz.schatten} haar="hut" saat={2} /><Mensch x={54} y={-98} hemd={P.blau.licht} hose={P.blau.schatten} haar="kappe" saat={3} /><Li d="M59 -116l10 -3" f={EISEN.schatten} b={2.6} /><Mensch x={76} y={-98} hemd={P.rot.licht} hose={P.petrol.schatten} haar="zopf" pose="winkt" saat={4} />
      {/* Wendeltreppe rechts, Holzsteg am Boden */}
      <Fl d={reihe(13, (i) => re(88 + (i % 2) * 3 + i * 1.6, -96 + i * 6.6, 16, 2.4)).join('')} f={HOLZ.kante} /><Li d="M88 -98L112 -14M104 -98L128 -14" f={HOLZ.schatten} b={1.8} /><Li d="M104 -110L128 -26" f={HOLZ.licht} b={1.4} />
      <Fl d={reihe(14, (i) => re(-126 + i * 19, -12, 3, 14)).join('')} f={HOLZ.schatten} /><Fl d={re(-130, -16, 262, 5)} f={HOLZ.licht} /><Fl d={re(-130, -11, 262, 1.8)} f={HOLZ.tief} /><Li d={`M-130 -29h78M4 -29h34` + reihe(4, (i) => `M${-128 + i * 24} -16v-13`).join('')} f={HOLZ.grund} b={1.7} />
      <Band x={-6} y={-40} t="MANGROVE PARK" g={7} s={GRUEN} /><Fl d={re(-34, -30, 2.4, 14) + re(20, -30, 2.4, 14)} f={HOLZ.schatten} /><Mensch x={-100} y={-16} hemd={P.ocker.licht} hose={P.blau.schatten} haar="zopf" pose="geht" saat={8} /><Mensch x={50} y={-16} hemd={P.rot.licht} hose={P.petrol.schatten} haar="kurz" pose="geht" saat={9} />
      {reihe(4, (i) => <path key={i} d={`M${-70 + i * 40} ${-134 - (i % 2) * 16}q4 -5 7 0q3 -5 7 0q-4 -2 -7 2q-3 -4 -7 -2z`} fill={N.weiss} />)}
    </g>
  )
}

/* ---------------- Kabankalan: Reisernte ---------------- */
export function KabankalanErnte() {
  const garbe = (x: number, y: number, g: number) => <g key={`${x}${y}`} transform={`translate(${x} ${y}) scale(${g})`}><Fl d="M-7 0q3 -7 1 -13q-5 -6 -6 -12q8 -4 13 0q4 -3 8 1q-2 7 -6 11q-2 6 1 13z" f={REIS.grund} /><Fl d="M-7 0q3 -7 1 -13q-5 -6 -6 -12q4 -2 7 -1q0 9 3 13q-1 7 -1 13z" f={REIS.schatten} /><Fl d={re(-6.4, -14.6, 9.6, 2.4)} f={P.terra.grund} /></g>
  const schober = (x: number, g: number) => {
    const breite = (y: number) => 35 * Math.sin(Math.min(1, (84 + y) / 62) * 1.45) + 1
    const halme = (n: number, sa: number, von: number, bis: number) => reihe(n, (i) => { const y = -4 - zufall(i * 7 + sa) * 74; const u = von + zufall(i * 3 + sa) * (bis - von); const w = breite(y); return `M${z(u * w)} ${z(y)}l${z(u * 4 + zufall(i) * 1.6 - 0.8)} ${z(5 + zufall(i * 5) * 5)}` }).join('')
    const rand = (v: number) => reihe(16, (i) => { const y = -80 + i * 5; return `L${z(v * (breite(y) + (i % 2 ? 2.6 : -0.6)))} ${z(y + (i % 2 ? 2.4 : 0))}` })
    return (
      <g key={x} transform={`translate(${x} 0) scale(${g})`}>
        <Li d="M0 -20v-76" f={BAMBUS.schatten} b={2.4} /><Fl d="M-38 1q38 9 80 0q-40 -5 -80 0z" f="#4d4632" o={0.3} />
        <Fl d={'M0 -86' + rand(1).join('') + 'L0 3' + rand(-1).reverse().join('') + 'z'} f={REIS.grund} />
        <Fl d={'M0 -86' + reihe(16, (i) => { const y = -80 + i * 5; return `L${z(-breite(y) * 0.34 + (i % 2) * 2)} ${y}` }).join('') + 'L-10 2' + rand(-1).reverse().join('') + 'z'} f={REIS.schatten} />
        <Li d={halme(60, x + 200, 0.5, 0.98)} f={REIS.kante} b={1.1} /><Li d={halme(70, x + 300, -0.3, 0.9)} f={REIS.schatten} b={0.9} /><Li d={halme(34, x + 400, -0.98, -0.36)} f={REIS.tief} b={1} /><Li d={halme(26, x + 500, -0.96, -0.4)} f={REIS.grund} b={1} />
        <Li d="M-29 -26q29 9 58 0M-21 -52q21 7 42 0" f={BAMBUS.tief} b={1.7} /><Fl d="M-6 -80q6 -9 12 0l3 7q-9 4 -18 0z" f={REIS.kante} />
      </g>
    )
  }
  return (
    <g>
      <g transform="translate(66 0)"><Baumrunde h={150} b={140} saat={4} /></g>
      <Fl d="M-156 3Q-140 -20 -112 -30Q-60 -40 10 -37T122 -32Q146 -20 158 3z" f={REIS.grund} /><Fl d="M-130 -23Q-122 -27 -112 -30Q-60 -40 10 -37T122 -32Q130 -28 136 -24Q60 -32 6 -31T-130 -23z" f={REIS.schatten} /><Fl d={reihe(9, (i) => graeser(-138 + i * 30, -108 + i * 30, -14 + (i % 3) * 5, 7, i, 0.6)).join('')} f={REIS.tief} /><Fl d={reihe(9, (i) => graeser(-136 + i * 30, -106 + i * 30, -6 + (i % 2) * 5, 7, i + 9, 0.5)).join('')} f={REIS.kante} />
      <Boden l={-130} r={130} o={0.14} />
      {schober(-86, 1.05)}{schober(-26, 1.42)}{garbe(-112, 4, 1)}{garbe(26, -6, 1)}{garbe(44, -4, 1.1)}{garbe(-54, 5, 1.05)}
      <Li d="M27 2L-4 -92M34 2L3 -92" f={BAMBUS.grund} b={2} /><Li d={reihe(12, (i) => `M${z(25 - i * 2.4)} ${-6 - i * 7.2}h7`).join('')} f={BAMBUS.kante} b={1.6} /><Mensch x={8} y={-54} hemd={P.rot.licht} hose={P.blau.schatten} haar="hut" pose="winkt" saat={3} />
      {/* Dreschplatz: Garben auf den Bock schlagen, Worfeln */}
      <Fl d="M8 5q54 -11 116 0q-60 6 -116 0z" f={P.blau.licht} /><Fl d="M20 4q42 -13 86 0q-44 4 -86 0z" f={P.ocker.licht} />
      <Fl d="M44 0l5 -17h22l5 17h-3.4l-4 -13H51l-4 13z" f={HOLZ.schatten} /><Fl d={reihe(5, (i) => re(48 + i * 5, -18.6, 3.4, 3)).join('')} f={BAMBUS.licht} /><Mensch x={36} y={4} hemd={P.petrol.licht} hose={P.holz.schatten} haar="hut" pose="winkt" saat={5} /><g transform="translate(47 -20) rotate(64)">{garbe(0, 0, 0.7)}</g>
      <Mensch x={104} y={4} hemd={P.ocker.grund} hose={P.petrol.schatten} haar="zopf" pose="winkt" saat={7} spiegel /><Fl d="M84 -26q12 -5 22 0q-10 5 -22 0z" f={BAMBUS.schatten} /><Fl d={reihe(16, (i) => re(80 + zufall(i) * 20, -22 + i * 1.5, 1.4, 1.4)).join('')} f={P.ocker.licht} />
      {/* Säcke, Hängematte im Schatten */}
      {[[118, 3], [131, 3], [124, -7]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><Fl d="M-7 0q-2 -8 1 -11h11q3 3 2 11z" f={P.creme.schatten} /><Fl d="M-7 0q-2 -8 1 -11h3q-2 4 -1 11z" f={P.holz.licht} o={0.6} /><Fl d="M-4 -11l2 -4h5l2 4z" f={P.creme.licht} /></g>)}
      <g transform="translate(-122 5)"><Carabao /></g><g transform="translate(76 8)"><Huhn hahn /></g><g transform="translate(92 8)"><Huhn f={N.weiss} spiegel /></g>
    </g>
  )
}

/* ---------------- Sipalay: Strandhütten in der Abendsonne ---------------- */
export function SipalayAbend() {
  return (
    <g>
      <Boden l={-116} r={120} o={0.16} />
      <g transform="translate(-96 0)"><Palme h={146} neig={-18} saat={3} /></g><g transform="translate(-70 0)"><Palme h={118} neig={10} saat={5} /></g><g transform="translate(108 0)"><Palme h={156} neig={16} saat={7} /></g>
      {/* große Strandbar mit zwei Ebenen */}
      <Li d="M-46 0v-118M50 0v-118M-14 0v-62M18 0v-62" f={BAMBUS.schatten} b={4.6} /><Li d="M-44.6 0v-118M51.4 0v-118" f={BAMBUS.kante} b={1.2} />
      <Fl d={re(-44, -54, 92, 54)} f={INNEN_W} /><Fl d={re(-44, -54, 92, 12)} f={INNEN} o={0.5} />{reihe(5, (i) => <g key={i}><circle cx={-34 + i * 18} cy={-40 + (i % 2) * 4} r="6.6" fill={P.ocker.licht} opacity="0.3" /><circle cx={-34 + i * 18} cy={-40 + (i % 2) * 4} r="3.4" fill={LAMPE} /></g>)}
      <Fl d={reihe(4, (i) => re(-36 + i * 8, -30, 3, 7)).join('')} f={P.petrol.licht} /><Fl d={reihe(4, (i) => re(8 + i * 8, -30, 3, 7)).join('')} f={P.rot.licht} /><Fl d={re(-40, -23, 84, 3)} f={HOLZ.licht} /><Fl d={re(-48, -18, 100, 18)} f={BAMBUS.grund} /><Fl d={reihe(17, (i) => re(-47 + i * 6, -18, 1.2, 18)).join('')} f={BAMBUS.schatten} /><Fl d={re(-51, -21, 106, 4)} f={HOLZ.kante} />
      <Fl d={re(-56, -64, 116, 6)} f={HOLZ.licht} /><Fl d={re(-56, -58, 116, 3)} f={HOLZ.tief} /><Li d="M-54 -78h112M-54 -64L-42 -78L-30 -64L-18 -78L-6 -64L6 -78L18 -64L30 -78L42 -64L54 -78" f={BAMBUS.licht} b={1.8} />
      <Mensch x={-26} y={-64} hemd={P.rot.licht} hose={P.blau.schatten} haar="lang" saat={2} /><Mensch x={2} y={-64} hemd={P.ocker.licht} hose={P.petrol.schatten} saat={3} /><Mensch x={34} y={-64} hemd={P.petrol.licht} hose={P.holz.schatten} haar="zopf" pose="winkt" saat={5} />
      <g transform="translate(2 -114)"><Nipadach b={148} h={48} first={26} saat={9} wb={100} /></g>
      <path d="M-58 -100q30 14 60 6t62 -4" fill="none" stroke={HOLZ.schatten} strokeWidth="0.8" />{reihe(9, (i) => <g key={i}><circle cx={-50 + i * 13} cy={-94 + Math.sin(i * 0.9) * 3} r="4" fill={P.ocker.licht} opacity="0.35" /><circle cx={-50 + i * 13} cy={-94 + Math.sin(i * 0.9) * 3} r="2" fill={LAMPE} /></g>)}
      <g transform="translate(-92 2)"><Kubo b={56} pfahl={12} wand={21} dach={28} first={9} saat={4} blumen={P.rot.licht} /></g><g transform="translate(92 2)"><Kubo b={54} pfahl={14} wand={20} dach={27} first={9} veranda="rechts" saat={11} /></g>
      {/* Surfbretter, Schild */}
      {[62, 71, 80].map((x, i) => <Fl key={x} d={`M${x} 3q-6 -22 0 -42q6 20 0 42z`} f={[P.rot.licht, P.ocker.licht, P.petrol.licht][i]} />)}<Band x={2} y={-67} t="SUNSET BAR" g={7.4} s={ROT} /><Mensch x={-58} y={5} hemd={N.weiss} hose={P.rot.schatten} haar="lang" saat={7} pose="geht" />
    </g>
  )
}

/* ---------------- San Carlos: Fährterminal mit Uhrturm ---------------- */
export function FaehreTerminal() {
  const s = stufen(ton(P.creme.licht, 0, 0.7))
  return (
    <g>
      <Boden l={-118} r={122} />
      <Turm x={-34} s={s} q={W} haube="zelt" d={BLAU} hh={24} stock={[{ b: 40, h: 70, innen: 'leer' }, { b: 36, h: 40, innen: 'uhr' }, { b: 32, h: 26, innen: 'glas', f: [14, 14] }]} /><Li d="M-34 -160v-16" f={EISEN.grund} b={1.3} /><path className="weht-fahne" d="M-33.4 -176q8 2 16 0v10q-8 2 -16 0z" fill={P.ocker.grund} />
      {/* Halle mit geschwungenem Dach */}
      <Wand x={-14} y={-62} b={126} h={62} s={s} /><Wand x={-110} y={-48} b={58} h={48} s={s} />
      <Fl d={re(-6, -52, 110, 36)} f={EISEN.schatten} />{reihe(6, (i) => <Glas key={i} x={-4 + i * 18} y={-50} b={16} h={32} s={BLAU} nx={2} ny={3} warm={i === 1 || i === 4} />)}<Fl d={re(-14, -16, 126, 3)} f={BLAU.grund} />
      <Fl d="M-26 -62Q40 -106 126 -74v8Q42 -94 -26 -55z" f={BLAU.grund} /><Fl d="M-26 -62Q40 -106 126 -74v2.6Q40 -103 -26 -59.4z" f={BLAU.kante} /><Fl d="M-14 -61Q42 -92 112 -72v10H-14z" f={s.schatten} /><Band x={48} y={-77} t="FERRY TO CEBU" g={9} s={BLAU} />
      <Fl d={re(-114, -54, 66, 6)} f={BLAU.grund} /><Fl d={re(-114, -54, 66, 1.6)} f={BLAU.kante} />{[-102, -80].map((x, i) => <g key={x}><Fl d={re(x - 1, -38, 18, 20)} f={EISEN.schatten} /><Fl d={re(x, -37, 16, 18)} f={i ? INNEN_W : N.glasS} /><Fl d={re(x - 3, -19, 22, 3)} f={HOLZ.licht} /></g>)}<Band x={-82} y={-46.4} t="TICKETS" g={6} s={stufen(P.ocker.grund)} f={N.dunkel} /><Mensch x={-72} y={-18} g={0.72} hemd={P.blau.licht} hose={P.blau.schatten} haar="lang" saat={3} />
      <Fl d={re(-46, -30, 24, 30)} f={BLAU.schatten} /><Fl d={re(-44, -28, 9.6, 28) + re(-33.6, -28, 9.6, 28)} f={N.glasS} /><Fl d="M-52 -34h36v4h-36z" f={BLAU.kante} />
      {/* Wartende mit Koffern, Rampe, Poller */}
      {[[-100, 0], [-90, 3], [-62, 1], [-12, 2], [20, 4], [62, 3], [84, 0]].map(([x, i]) => <Mensch key={x} x={x} y={5} hemd={[P.rot.licht, P.ocker.licht, P.petrol.licht, P.blau.licht, N.weiss][i]} hose={[P.blau.schatten, P.holz.schatten][i % 2]} haar={(['hut', 'lang', 'kurz', 'zopf', 'kappe'] as const)[i]} last={i % 2 ? 'tasche' : undefined} pose={i === 3 ? 'geht' : 'steht'} saat={x + 110} />)}
      {[[-112, P.rot.grund], [-52, P.petrol.grund], [30, P.ocker.grund], [72, P.blau.grund]].map(([x, f]) => <g key={x as number} transform={`translate(${x} 5)`}><Fl d="M-4 -11h8v11h-8z" f={f as string} /><Li d="M-2 -11v-4h4v4M-4 -7.6h8M-4 -4h8" f={EISEN.schatten} b={0.8} /></g>)}
      <g transform="translate(116 5)"><Li d="M0 0v-40" f={EISEN.grund} b={2} /><Fl d={re(-15, -46, 30, 17)} f={BLAU.schatten} /><Fl d="M-9 -34h18l-3 3.6h-12zM-5 -38h9v3.4h-9zM-1 -41h3v3h-3z" f={N.weiss} /></g>
      <Topf x={-116} y={3} g={1} art="schwert" saat={4} /><Fahnen l={[[-10, -46, 4, 16], [104, -58, 5, 20], [-108, -40, 4, 16]]} auf={s.grund} o={0.32} />
    </g>
  )
}

/* ---------------- Escalante: Werft für Auslegerboote ---------------- */
export function BootsWerft() {
  const D = stufen(mische(P.gruen.schatten, P.petrol.grund, 0.3))
  return (
    <g>
      <Boden l={-124} r={130} />
      <g transform="translate(120 0)"><Palme h={118} neig={12} saat={3} /></g><g transform="translate(-118 0)"><Palme h={102} neig={-10} saat={6} /></g>
      {/* offene Halle mit Holzbindern */}
      <Fl d={re(-98, -92, 200, 92)} f={INNEN_W} /><Fl d={re(-98, -92, 200, 26)} f={INNEN} o={0.6} /><Fl d={reihe(10, (i) => re(-94 + i * 20, -62, 16, 36)).join('')} f={mische(HOLZ.grund, N.dunkel, 0.3)} /><Fl d={reihe(4, (i) => re(-84 + i * 49, -58, 26, 18)).join('')} f={mische(N.glas, LAUB.licht, 0.3)} /><Li d={reihe(4, (i) => `M${-71 + i * 49} -58v18M${-84 + i * 49} -49h26`).join('')} f={HOLZ.schatten} b={1.4} />{reihe(4, (i) => <g key={i}><Li d={`M${-46 + i * 32} -90v14`} f={EISEN.licht} b={0.8} /><circle cx={-46 + i * 32} cy="-74" r="3" fill={LAMPE} /></g>)}
      <Li d={reihe(5, (i) => `M${-96 + i * 49} 0v-92`).join('')} f={HOLZ.grund} b={5.4} /><Li d={reihe(4, (i) => `M${-94 + i * 49} -72l15 -18M${-49 + i * 49} -72l-15 -18`).join('') + 'M-98 -90h200'} f={HOLZ.licht} b={3} />
      <Fl d="M-116 -88L-56 -138H62L122 -88z" f={D.grund} /><Fl d="M-116 -88L-56 -138h15L-90 -88z" f={D.schatten} /><Fl d="M62 -138L122 -88H98L48 -138z" f={D.licht} /><Fl d={reihe(19, (i) => { const x = -92 + i * 10.4; return `M${z(x)} -88L${z(x * 0.62)} -138h1L${z(x + 1.2)} -88z` }).join('')} f={D.tief} o={0.5} /><Fl d="M-30 -138l-6 20h22l3 -20zM30 -112l9 24h20l-11 -24z" f={stufen(P.terra.grund).licht} o={0.55} /><Fl d="M-118 -90h242v4h-242z" f={D.kante} /><Fl d="M-57 -140h120v3h-120z" f={D.kante} />
      <Band x={3} y={-106} t="BOAT BUILDERS" g={10} s={ROT} />
      {/* fertiges Boot, daneben ein Rumpf im Rohbau */}
      <g transform="translate(-42 -14) scale(1.1)"><Bangka f={P.rot.grund} streifen={P.ocker.licht} leute={0} name="NORTH STAR" /></g><Fl d="M-84 0l5 -14h5l5 14zM-12 0l5 -14h5l5 14z" f={HOLZ.schatten} />
      <g transform="translate(68 -12)"><Fl d="M-42 -14q42 12 84 -2q-6 15 -18 16h-46q-14 0 -20 -14z" f={HOLZ.licht} /><Li d={reihe(9, (i) => `M${-32 + i * 8} -10q-3 -10 -1 -15`).join('')} f={HOLZ.kante} b={1.7} /><Li d="M-38 -8q38 9 74 -1M-32 -4q32 6 62 0" f={HOLZ.schatten} b={0.9} /><Fl d="M-28 12l5 -13h4l5 13zM18 12l5 -13h4l5 13z" f={HOLZ.schatten} /></g>
      <Mensch x={24} y={2} hemd={P.petrol.licht} hose={P.blau.schatten} haar="kappe" pose="winkt" saat={3} /><Li d="M31 -25l5 -6" f={EISEN.licht} b={2.4} /><Mensch x={-96} y={4} hemd={P.ocker.licht} hose={P.holz.schatten} haar="hut" saat={5} /><Fl d="M-89 -14l8 -3l1 3l-8 3z" f={P.rot.licht} /><Mensch x={112} y={5} hemd={P.rot.licht} hose={P.petrol.schatten} saat={6} spiegel />
      {/* Bretterstapel, Farbeimer */}
      <Fl d={reihe(4, (i) => re(88 + (i % 2) * 2, -3 - i * 3.6 + 4, 40, 3)).join('')} f={HOLZ.kante} /><Fl d={reihe(4, (i) => re(88 + (i % 2) * 2, -0.8 - i * 3.6 + 4, 40, 0.8)).join('')} f={HOLZ.schatten} />{[-110, -101].map((x, i) => <g key={x}><Fl d={re(x, -5, 7, 9)} f={BLECH.licht} /><Fl d={re(x, -5, 7, 2.4)} f={[P.rot.grund, P.petrol.licht][i]} /></g>)}
      <g transform="translate(-52 6)"><Bambuszaun x0={-20} x1={2} saat={4} /></g>
    </g>
  )
}
