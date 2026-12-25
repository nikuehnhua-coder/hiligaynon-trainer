// Wahrzeichen der Linie 4 (Negros Occidental): Zucker, Herrenhäuser, Häfen. Im Einzelnen frei gestaltet.
import { mische, N, P, ton } from '../farben'
import { Baluster, Balken, BAMBUS, blatt as blattform, Capiz, EISEN, Fahnen, Fl, HOLZ, INNEN, INNEN_W, LAMPE, Li, re, reihe, Steine, stufen, Topf, z, zufall } from '../bauten/teile'
import { Arkade, Band, Boden, Haube, Portal, Saeule, Stufenfuss, Wand } from './bauteile-wz'
import { Baum, Busch, graeser, LAUB, Mensch, Palme } from './natur'
import { Kubo, Nipadach } from './provinz'
import { Ranke } from './fels'
import { GOLD, Q, ROT, W } from './wahrzeichen'

/** Blatt mit Winkel ab der Waagrechten (270 = nach oben) */
const blatt = (x: number, y: number, w: number, l: number, b: number) => blattform(x, y, w + 90, l, b)
const PETROL = stufen(P.petrol.grund)
const GRUEN = stufen(P.gruen.grund)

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
      <g data-dunkel=""><Fl d={re(-46, -80, 92, 72)} f={INNEN_W} /><Fl d={re(-46, -80, 30, 72)} f={INNEN} o={0.6} /></g>{[-37, -19, 0, 19, 37].map((x) => { const w = x ? 3.600 : 5.200; return <g key={x}><Fl d={`M${x - w - 1.200} -8v-44a${w + 1.200} ${w + 1.200} 0 0 1 ${2 * w + 2.400} 0v44z`} f={W.schatten} /><Fl d={`M${x - w} -8v-44a${w} ${w} 0 0 1 ${2 * w} 0v44z`} f={INNEN_W} /><Fl d={re(x - w, -52, 2 * w, 1) + re(x - 0.400, -52, 0.800, 44)} f={P.holz.schatten} /></g> })}{[-28, 28].map((x) => <circle key={x} cx={x} cy="-66" r="1.800" fill={LAMPE} />)}
      {[-46, -28, -10, 10, 28, 46].map((x) => <Saeule key={x} x={x} y={-9} h={72} b={8} s={W} />)}
      <Balken x={-54} y={-94} b={108} h={14} t={5} s={W} auf={INNEN_W} /><Fl d={reihe(13, (i) => `M${-50 + i * 8} -84l4 -5l4 5z`).join('')} f={PETROL.licht} />
      <Fl d="M-48 -94v-10h96v10z" f={s.grund} /><Fl d="M-48 -94v-10h28v10z" f={s.schatten} /><Fl d={reihe(9, (i) => re(-42 + i * 10, -102, 5, 6)).join('')} f={LAMPE} />
      <Haube x={0} y={-103} b={98} art="kuppel" d={GRUEN} q={W} h={44} /><Fl d={re(-6, -164, 12, 12)} f={W.grund} /><Fl d={re(-6, -164, 4, 12)} f={W.schatten} /><Haube x={0} y={-163} b={16} art="kuppel" d={stufen(P.ocker.grund)} q={W} h={9} />
      <Fahnen l={[[-34, -140, 5, 26], [24, -136, 5, 22]]} auf={GRUEN.grund} o={0.3} />
      {/* Masken: große über dem Eingang, zwei an den Flügeln */}
      {/* Träger: Rahmen am Kuppelfuß, zwei Ständer mit Füßen auf der Balustrade */}
      <Li d="M-31 -103v-15M31 -103v-15M-31 -116H31M-31 -104L-20 -116M31 -104L20 -116" f={EISEN.schatten} b={2.200} /><Li d="M-31 -103v-15M31 -103v-15M-31 -116.500H31" f={EISEN.licht} b={0.600} />
      {[-76, 78].map((x) => <g key={x}><Fl d={re(x - 13, -67, 26, 3.400)} f={EISEN.schatten} /><Fl d={re(x - 13, -67, 26, 1)} f={EISEN.licht} /><Li d={`M${x} -66v-18M${x - 11} -66l9 -13M${x + 11} -66l-9 -13`} f={EISEN.schatten} b={2.200} /></g>)}
      <Maske x={0} y={-106} g={1.45} f={P.ocker.licht} art={0} /><Maske x={-76} y={-92} g={1.08} f={P.rot.licht} art={2} /><Maske x={78} y={-92} g={1.08} f={P.petrol.licht} art={4} />
      {/* Tänzer im Kostüm vor dem Pavillon */}
      {[[-116, P.rot.grund, P.ocker.licht, 1], [-96, P.petrol.grund, P.rot.licht, 3], [100, P.ocker.grund, P.petrol.licht, 2], [122, P.blau.grund, P.ocker.licht, 0]].map(([x, a, b, k]) => <g key={x as number} transform={`translate(${x} 6)`}><Fl d="M-10 -1q10 3.500 20 0l1 2.500h-22z" f={INNEN} o={0.25} /><Fl d="M-5 -3h3.400v5h-4.800q0 -1.600 1.400 -1.800zM2 -3h3.400v3.200q1.400 0.200 1.400 1.800h-4.800z" f={P.holz.schatten} /><Fl d="M-10 -2.500q-1 -13 5 -18.500h10q6 5.500 5 18.500l-2.500 -1.200l-2.500 1.400l-2.500 -1.400l-2.500 1.400l-2.500 -1.400l-2.500 1.400z" f={a as string} /><Fl d="M-10 -4.500l0.500 -3.500h19l0.500 3.500l-2.500 1.200l-2.500 -1.200l-2.500 1.200l-2.500 -1.200l-2.500 1.200l-2.500 -1.200l-2.500 1.200zM-7 -14h14l1 3h-16z" f={b as string} /><Li d="M-5 -20l-9 -8M5 -20l9 -8" f={P.holz.licht} b={2.4} rund /><g transform="translate(0 -28)"><Maske x={0} y={0} g={0.52} f={b as string} art={k as number} /></g></g>)}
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
      <g data-dunkel=""><Fl d={re(-86, -43, 170, 43)} f={INNEN_W} /></g><Fl d={re(-86, -43, 170, 9)} f={INNEN} o={0.7} />{[-66, 48].map((x) => <g key={x}><Fl d={`M${x} 0v-24a9 9 0 0 1 18 0v24z`} f={mische(LAUB.licht, N.glas, 0.4)} /></g>)}
      {[-84, -76, -48, -40, -22, 20, 38, 46, 74, 82].map((x) => <Saeule key={x} x={x} y={-4} h={39} b={6} s={W} />)}<Portal x={-1} b={26} h={37} s={W} auf={s.tief} d={HOLZ} />
      {[-31, 29, 62, -66].map((x) => <g key={x}><Li d={`M${x} -43v5`} f={EISEN.licht} b={0.8} /><circle cx={x} cy="-36.500" r="1.900" fill={LAMPE} /></g>)}<Baluster x={-30} y={-58} b={60} h={9} s={W} schritt={3.8} /><Stufenfuss x={0} b={188} s={Q} n={2} />
      {/* Grün wächst aus der Mauer, Rauchspuren */}
      <Fl d={graeser(-84, -70, -88, 9, 2, 0.8) + graeser(-26, -10, -104, 9, 5, 0.8) + graeser(56, 78, -86, 9, 8, 0.8)} f={LAUB.grund} /><Ranke saat={4} g={0.68} wege={[[[78, 0], [77, -20], [80, -40], [77, -58], [79, -78]], [[77, -20], [69, -34], [70, -46]], [[80, -40], [83, -52], [82, -66]], [[77, -58], [66, -56], [58, -57]], [[79, -78], [72, -82]]]} /><Fahnen l={[[-56, -90, 8, 14], [66, -88, 8, 12], [-14, -98, 8, 14]]} auf={s.grund} o={0.4} />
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
      <Mensch x={-12} y={-122} hemd={P.ocker.licht} hose={P.blau.schatten} haar="kappe" saat={3} /><Li d="M-3 -141V-133" f={EISEN.schatten} b={1.400} /><Li d="M-7 -140l9 -3" f={EISEN.schatten} b={2.6} /><Mensch x={16} y={-122} hemd={P.rot.licht} hose={P.petrol.schatten} haar="lang" pose="winkt" saat={5} />
      <g transform="translate(1 -154)"><Nipadach b={104} h={34} first={18} saat={7} wb={72} frisch /></g><Li d="M1 -188v-15" f={EISEN.grund} b={1.2} /><path className="weht-fahne" d="M1.6 -203q8 2 16 0v10q-8 2 -16 0z" fill={P.petrol.grund} /><circle cx="9" cy="-198" r="2.4" fill={P.ocker.licht} />
      {/* Leiter, Tafel mit Seestern und Schildkröte */}
      <Li d="M-7 0L-4 -118M7 0L5 -118" f={BAMBUS.licht} b={1.7} /><Li d={reihe(17, (i) => `M${-6.6 + i * 0.12} ${-6 - i * 6.6}h${12.6 - i * 0.2}`).join('')} f={BAMBUS.kante} b={1.4} />
      <g transform="translate(-44 4)"><Fl d={re(-17, -22, 3, 22) + re(14, -22, 3, 22)} f={HOLZ.schatten} /><Fl d={re(-21, -44, 42, 25)} f={PETROL.schatten} /><Fl d={re(-19, -42, 38, 21)} f={PETROL.licht} /><Fl d="M-13 -30q0 -7 8 -7q8 0 8 7zM3 -31q4 -2 4 1q-1 2 -4 1zM-12 -30l-3 3l5 -0.6zM1 -30l3 3l-5 -0.6z" f={GRUEN.schatten} /><Fl d="M11 -40l1.6 3.4l3.6 0.4l-2.6 2.6l0.6 3.6l-3.2 -1.8l-3.2 1.8l0.6 -3.6l-2.6 -2.6l3.6 -0.4z" f={P.terra.licht} /></g>
      <g transform="translate(46 5)"><Fl d="M-14 -3q14 -5 30 0l-3 3h-24z" f={P.rot.grund} /><Li d="M-17 -10l36 9" f={BAMBUS.licht} b={1.4} /></g><Mensch x={28} y={6} hemd={P.petrol.licht} hose={P.ocker.schatten} last="tasche" haar="zopf" saat={8} />
    </g>
  )
}


export { Zuckerbahn } from './zuckerbahn'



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

