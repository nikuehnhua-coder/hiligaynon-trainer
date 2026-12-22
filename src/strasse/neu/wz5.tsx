// Wahrzeichen der Linie 5 (Nord-Iloilo). Formen nach echten Merkmalen, im Einzelnen frei gestaltet.
import { mische, N, P, ton } from '../farben'
import { Balken, Baluster, BAMBUS, BETON, blatt as blattform, BLECH, EISEN, Fahnen, Fl, HOLZ, INNEN, INNEN_W, LAMPE, Li, re, reihe, Steine, stufen, z, zufall } from '../bauten/teile'
import { Band, Boden, Fassade, Fels, Glas, Haube, Lkw, Portal, Rosette, spitz, Spitzfenster, Stufenfuss, Turm, Wand } from './bauteile-wz'
import { Haengematte, Huhn, Reiher } from './dorfleben'
import { TEICH } from './land'
import { Baum, Busch, graeser, LAUB, Mensch, Palme, STAMM } from './natur'
import { Kubo } from './provinz'
import { Bogen, GOLD, Kreuz, Q, ROT, W, ZIEGEL } from './wahrzeichen'

/** Blatt mit Winkel ab der Waagrechten (270 = nach oben) */
const blatt = (x: number, y: number, w: number, l: number, b: number) => blattform(x, y, w + 90, l, b)
const PETROL = stufen(P.petrol.grund)
const BLAU = stufen(P.blau.grund)
const GELB = stufen(mische(P.ocker.licht, P.creme.licht, 0.35))
const ROSA = stufen(mische(P.rot.licht, P.creme.grund, 0.56))
const FELS = stufen(mische(N.betonS, P.creme.schatten, 0.5))

/* ---------------- Pototan: Lichterfest ---------------- */
export function PototanLichter() {
  const bunt = [P.ocker.licht, P.rot.licht, P.petrol.licht, P.gruen.licht, P.blau.licht]
  const punkt = (x: number, y: number, i: number, r = 2) => <g key={`${z(x)}${z(y)}`}><circle cx={z(x)} cy={z(y)} r={r * 2.3} fill={bunt[i % 5]} opacity="0.25" /><circle cx={z(x)} cy={z(y)} r={r} fill={i % 3 ? bunt[i % 5] : LAMPE} /></g>
  const s = stufen(ton(P.creme.licht, 0, 0.7))
  return (
    <g>
      <Boden l={-112} r={114} />
      {/* offener Pavillon rechts */}
      <Stufenfuss x={56} b={94} s={Q} n={3} /><Fl d={re(18, -58, 76, 52)} f={mische(LAUB.grund, N.dunkel, 0.45)} />{[18, 37, 56, 75, 94].map((x) => <g key={x}><Fl d={re(x - 3, -60, 6, 54)} f={s.grund} /><Fl d={re(x - 3, -60, 2, 54)} f={s.schatten} /></g>)}<Baluster x={20} y={-17} b={72} h={10} s={s} schritt={4} />
      <Balken x={8} y={-66} b={96} h={7} t={5} s={s} auf={s.grund} /><Fl d="M4 -66L36 -96H76L108 -66z" f={PETROL.grund} /><Fl d="M4 -66L36 -96h10L24 -66z" f={PETROL.schatten} /><Fl d="M76 -96L108 -66H90L68 -96z" f={PETROL.licht} /><Fl d={re(44, -112, 24, 16)} f={s.grund} /><Fl d={re(47, -109, 7, 10) + re(58, -109, 7, 10)} f={INNEN_W} /><Haube x={56} y={-111} b={34} art="zelt" d={PETROL} q={s} h={18} />
      {reihe(11, (i) => punkt(8 + i * 9.6, -61 + Math.sin(i * 1.5) * 2, i, 1.7))}{reihe(7, (i) => punkt(8 + i * 5, -70 - i * 4.3, i + 2, 1.5))}{reihe(7, (i) => punkt(104 - i * 5, -70 - i * 4.3, i + 4, 1.5))}
      <Mensch x={48} y={-7} hemd={P.rot.licht} hose={P.blau.schatten} haar="lang" pose="winkt" saat={3} /><Mensch x={66} y={-7} hemd={P.ocker.licht} hose={P.petrol.schatten} saat={5} />
      {/* großer Lichterbaum */}
      <Fl d="M-52 0h22l-3 -14h-16z" f={ROT.grund} /><Fl d="M-52 0h9l1 -14h-7z" f={ROT.schatten} /><Fl d={re(-44, -24, 6, 12)} f={HOLZ.grund} />
      {reihe(5, (r) => { const y = -20 - r * 27; const w = 60 - r * 10.5; return <g key={r}><Fl d={`M${-41 - w} ${y}Q${-41 - w * 0.4} ${y - 12} -41 ${y - 46}Q${-41 + w * 0.4} ${y - 12} ${-41 + w} ${y}` + reihe(6, () => `q${z(-w / 6)} 7 ${z(-w / 3)} 0`).join('') + 'z'} f={LAUB.grund} /><Fl d={`M${-41 - w} ${y}Q${-41 - w * 0.4} ${y - 12} -41 ${y - 46}Q${-41 - w * 0.2} ${y - 12} ${-41 - w * 0.34} ${y + 2}z`} f={LAUB.schatten} /><Fl d={`M${-41 + w} ${y}Q${-41 + w * 0.4} ${y - 12} -41 ${y - 46}Q${-41 + w * 0.3} ${y - 16} ${-41 + w * 0.5} ${y}z`} f={LAUB.licht} />{reihe(9 - r, (i) => { const n = 9 - r; const u = i / (n - 1); return punkt(-41 - w * 0.86 + u * w * 1.72, y - 5 + Math.sin(u * Math.PI) * 6, i + r, 2.1) })}{reihe(5 - Math.floor(r / 2), (i) => { const n = 5 - Math.floor(r / 2); return punkt(-41 - w * 0.34 + (i * w * 0.68) / Math.max(1, n - 1), y - 17, i + r * 2 + 1, 1.7) })}</g> })}
      <circle cx="-41" cy="-180" r="17" fill={P.ocker.licht} opacity="0.28" /><Fl d={reihe(5, (k) => { const w = ((k * 72 - 90) * Math.PI) / 180; const v = w + 0.63; const u = w - 0.63; return `M-41 -180L${z(-41 + Math.cos(u) * 5)} ${z(-180 + Math.sin(u) * 5)}L${z(-41 + Math.cos(w) * 12.5)} ${z(-180 + Math.sin(w) * 12.5)}L${z(-41 + Math.cos(v) * 5)} ${z(-180 + Math.sin(v) * 5)}z` }).join('')} f={LAMPE} />
      {/* Lichterbogen, Rentier aus Draht, Besucher */}
      <path d="M-24 -92Q20 -70 56 -100M-60 -92Q-96 -74 -116 -98" fill="none" stroke={EISEN.schatten} strokeWidth="0.9" />{reihe(9, (i) => { const t = (i + 0.5) / 9; return punkt(-24 * (1 - t) ** 2 + 40 * t * (1 - t) + 56 * t * t, -92 * (1 - t) ** 2 - 140 * t * (1 - t) - 100 * t * t + 2, i, 1.6) })}<Li d="M-116 0v-100" f={EISEN.grund} b={2.4} />
      <g transform="translate(-96 3)"><Li d="M-14 0v-13l3 -5h17l3 5v13M6 -18l7 -13h7l-6 6M13 -31l-3 -9l5 4M13 -31l5 -9l1 5" f={LAMPE} b={2} rund />{[[-14, -2], [-14, -11], [-6, -18], [4, -18], [9, -3], [15, -30], [11, -38]].map(([x, y], i) => punkt(x, y, i, 1.4))}</g>
      <Mensch x={-6} y={5} hemd={P.petrol.licht} hose={P.blau.schatten} haar="kappe" saat={7} /><Mensch x={4} y={5} g={0.7} hemd={P.rot.licht} hose={P.petrol.schatten} haar="zopf" pose="winkt" saat={8} /><Mensch x={108} y={5} hemd={N.weiss} hose={P.holz.schatten} haar="lang" saat={9} spiegel />
    </g>
  )
}

/* ---------------- Dingle: Höhle im Kalkfelsen ---------------- */
export function DingleHoehle() {
  return (
    <g>
      <g transform="translate(-70 -106)"><Baum h={74} b={76} saat={3} frei /></g><g transform="translate(6 -112)"><Baum h={72} b={76} saat={5} frei /></g><g transform="translate(84 -90)"><Baum h={90} b={86} saat={8} frei /></g>
      <Boden l={-132} r={136} o={0.16} />
      <g transform="translate(0 2)"><Fels b={262} h={150} saat={11} s={FELS} gruen={false} /></g><Steine felder={[[-96, -84, 30, 40], [66, -96, 34, 40]]} saat={7} s={FELS} bs={14} hs={8} dichte={0.4} fuge={0.5} />
      {/* Höhleneingang mit Tropfsteinen, warmes Licht innen */}
      <Fl d="M-60 3q-8 -52 14 -80q22 -30 52 -28q36 4 48 38q10 30 4 70z" f={FELS.schatten} /><Fl d="M-52 3q-8 -48 12 -74q20 -26 46 -25q30 3 42 34q8 28 4 65z" f={INNEN} /><Fl d="M-34 3q-4 -36 10 -56q16 -20 34 -18q20 4 26 28q4 22 2 46z" f={mische(INNEN, P.ocker.schatten, 0.35)} /><Fl d="M-18 3q-2 -24 8 -38q10 -12 20 -10q12 4 14 20q2 14 0 28z" f={mische(P.ocker.schatten, P.ocker.grund, 0.4)} /><Fl d="M-6 3q0 -16 6 -24q6 -6 12 -2q6 6 6 26z" f={P.ocker.licht} o={0.8} />
      <Fl d="M-42 -70l5 26l6 -34zM-26 -86l6 38l7 -44zM-6 -96l4 26l6 -26zM12 -96l6 42l7 -36zM30 -84l5 26l6 -16zM42 -64l3 20l4 -8z" f={FELS.grund} /><Fl d="M-39 -73l2 29l6 -34zM-22 -88l2 40l7 -44zM15 -95l3 41l7 -36z" f={FELS.licht} o={0.7} /><Fl d="M-46 3l5 -22l7 22zM-32 3l4 -13l6 13zM38 3l5 -26l7 26zM28 3l3 -11l5 11z" f={FELS.licht} />
      {/* Fledermäuse */}
      {[[-30, -108, 1.1], [24, -110, 0.9], [-112, -122, 1.1], [-124, -146, 0.8], [130, -128, 1], [-4, -60, 0.8]].map(([x, y, g]) => <path key={x} transform={`translate(${x} ${y}) scale(${g})`} d="M0 -2l1.600 -2l1 2.400q5 -5 12 -2q-4 1 -4 5q-3 -2 -5 1q-3 -2 -5.600 3q-2.600 -5 -5.600 -3q-2 -3 -5 -1q0 -4 -4 -5q7 -3 12 2l1 -2.400z" fill={N.dunkel} />)}
      {/* Holztreppe, Geländer, Führer mit Lampe */}
      <Fl d="M-30 3l12 -12h34l12 12z" f={HOLZ.schatten} /><Fl d={reihe(4, (i) => re(-20 - i * 3, -9 + i * 3.200, 38 + i * 6, 2)).join('')} f={HOLZ.kante} /><Li d="M-34 4v-18l14 -10v14M34 4v-18l-14 -10v14" f={HOLZ.licht} b={1.8} />
      <Mensch x={-4} y={-8} hemd={P.ocker.licht} hose={P.blau.schatten} haar="kappe" pose="winkt" saat={3} /><circle cx="-0.500" cy="-31" r="6" fill={P.ocker.licht} opacity="0.4" /><circle cx="-0.500" cy="-31" r="2" fill={LAMPE} />
      <Fl d={reihe(8, (i) => blatt(-60 + i * 2, -62 + i * 3, 90 + (i % 3) * 16, 17, 5)).join('') + reihe(8, (i) => blatt(56 + (i % 3) * 3, -74 + i * 5, 84 + (i % 3) * 14, 16, 5)).join('')} f={LAUB.grund} />{[[-104, -30], [-82, -84], [90, -44], [118, -14], [-42, -118], [52, -128], [-124, -4]].map(([x, y], i) => <g key={x} transform={`translate(${x} ${y})`}><Busch b={30 + (i % 3) * 5} h={16} saat={i + 1} bluete={i === 3 ? P.rot.licht : undefined} /></g>)}
      <g transform="translate(-92 5)"><Fl d={re(-18, -20, 2.600, 20) + re(15, -20, 2.600, 20)} f={HOLZ.schatten} /><Band x={0} y={-36} t="CAVE PARK" g={7.400} s={stufen(P.gruen.schatten)} /></g><Mensch x={84} y={5} hemd={P.rot.licht} hose={P.petrol.schatten} haar="hut" saat={5} spiegel /><Mensch x={98} y={5} hemd={P.blau.licht} hose={P.holz.schatten} haar="zopf" last="tasche" saat={6} spiegel />
    </g>
  )
}

/* ---------------- Barotac Nuevo: Reiterstandbild und Fußballplatz ---------------- */
export function BarotacPferd() {
  const b = stufen(mische(P.holz.grund, P.ocker.schatten, 0.4))
  const stein = stufen(mische(P.creme.grund, P.creme.schatten, 0.35))
  return (
    <g>
      <Boden l={-134} r={136} />
      {/* Tribüne hinten rechts, Flutlicht */}
      <Li d="M-122 0v-124M128 0v-124" f={EISEN.licht} b={3} />{[-122, 128].map((x) => <g key={x}><Fl d={re(x - 13, -136, 26, 13)} f={EISEN.grund} /><Fl d={reihe(6, (i) => `M${x - 8 + (i % 3) * 8} ${-132 + Math.floor(i / 3) * 6}a2.200 2.200 0 1 0 0.1 0z`).join('')} f={LAMPE} /></g>)}
      <Fl d="M-112 -10h226v-46h-226z" f={BETON.schatten} />{reihe(4, (r) => <g key={r}><Fl d={re(-112, -22 - r * 11, 226, 12)} f={[BETON.grund, BETON.licht][r % 2]} />{reihe(23, (i) => zufall(i * 3 + r * 7) < 0.8 ? <g key={i}><circle cx={-106 + i * 9.700} cy={-24 - r * 11} r="2.500" fill={P.holz.schatten} /><Fl d={re(-109 + i * 9.700, -21.600 - r * 11, 6, 6)} f={[P.rot.licht, P.ocker.licht, P.petrol.licht, N.weiss, P.blau.licht][Math.floor(zufall(i + r * 11) * 5)]} /></g> : null)}</g>)}
      <Fl d="M-120 -62h242l-10 -24h-222z" f={ROT.grund} /><Fl d="M-120 -62h242v3h-242z" f={ROT.kante} /><Fl d={reihe(24, (i) => re(-108 + i * 9.600, -86, 1, 24)).join('')} f={ROT.schatten} /><Fl d={reihe(5, (i) => re(-110 + i * 54, -60, 3, 50)).join('')} f={W.schatten} /><Band x={74} y={-79} t="FOOTBALL TOWN" g={6.6} s={W} f={ROT.schatten} />
      <Fl d={re(-134, -11, 268, 14)} f={LAUB.licht} /><Fl d={re(-134, -11, 268, 1.500)} f={N.weiss} /><Li d="M-128 0v-24h34v24M-128 -24l-5 5v18M94 0v-24h34v24M128 -24l5 5v18" f={N.weiss} b={2} /><Li d={reihe(6, (i) => `M${-124 + i * 5.600} -24v24M${98 + i * 5.600} -24v24`).join('') + 'M-128 -16h34M-128 -8h34M94 -16h34M94 -8h34'} f={N.weiss} b={0.500} o={0.700} />
      {/* Sockel und steigendes Pferd */}
      <Fl d="M-42 0h84l-7 -13h-70z" f={stein.grund} /><Fl d={re(-29, -58, 58, 46)} f={stein.licht} /><Fl d={re(-29, -58, 9, 46)} f={stein.schatten} /><Fl d={re(23, -58, 6, 46)} f={stein.kante} /><Fl d={re(-35, -63, 70, 6)} f={stein.kante} /><Fl d={re(-34, -14, 68, 3)} f={stein.kante} /><Fl d={re(-15, -48, 30, 22)} f={b.schatten} /><Fl d={re(-13, -46, 26, 18)} f={b.grund} /><Li d="M-9 -41h18M-9 -37h18M-9 -33h12" f={b.kante} b={1.200} />
      <g transform="translate(0 -63) scale(1.260)">
        <Fl d="M-33 0h66v-3h-66z" f={b.schatten} />
        <Fl d="M-22 -3l3 -15q-8 -8 -4 -20q4 -9 14 -12q12 -5 20 -15l7 -14q2 -8 9 -11l1 -6l4 5q8 3 11 13l-3 5l-9 -3q-3 2 -4 6q-1 14 -9 25l14 -3l9 8l-3 4l-8 -6l-15 6q-6 8 -16 11q-3 6 -1 12l6 10h-8l-6 -10q-3 -7 -1 -11l-5 -1l-2 22z" f={b.grund} />
        <Fl d="M-22 -3l3 -15q-8 -8 -4 -20q4 -9 14 -12q-10 9 -8 19q2 6 6 9l-3 19z" f={b.schatten} /><Fl d="M18 -79q2 -8 9 -11l1 -6l4 5q8 3 11 13l-3 5l-3 -1q-1 -8 -12 -9z" f={b.kante} /><Fl d="M17 -80q-12 6 -14 16q-3 4 -7 7q12 -2 16 -10q6 -7 6 -11z" f={b.tief} /><Fl d="M-22 -36q-16 -4 -18 12q-1 9 4 13q-1 -13 14 -17z" f={b.tief} /><Fl d="M14 -48l10 -14l8 3l5 7l-3 3l-6 -5l-8 8z" f={b.grund} /><circle cx="32" cy="-84" r="1" fill={N.dunkel} />
      </g>
      {/* Spieler */}
      <Mensch x={-84} y={4} hemd={P.rot.grund} hose={N.weiss} pose="geht" saat={3} /><circle cx="-72" cy="1" r="3" fill={N.weiss} /><Fl d="M-73.600 0h2.600v2h-2.600z" f={N.dunkel} /><Mensch x={-58} y={4} hemd={P.blau.licht} hose={N.weiss} pose="geht" haar="kappe" saat={5} spiegel /><Mensch x={66} y={4} hemd={P.rot.grund} hose={N.weiss} pose="winkt" saat={6} />
    </g>
  )
}

/* ---------------- Dumangas: Fährhafen mit Bogendach und Kontrollturm ---------------- */
export function DumangasHafen() {
  const s = stufen(ton(P.creme.licht, 0, 0.6))
  const D = stufen(mische(P.gruen.schatten, P.petrol.grund, 0.5))
  return (
    <g>
      <Boden l={-118} r={124} />
      {/* Kontrollturm */}
      <Fl d="M70 0l4 -108h24l4 108z" f={s.grund} /><Fl d="M70 0l4 -108h7l-3 108z" f={s.schatten} /><Fl d={reihe(4, (i) => re(82, -96 + i * 24, 8, 12)).join('')} f={mische(N.glasS, P.petrol.grund, 0.4)} /><Fl d="M62 -132h48l-6 24H68z" f={mische(N.glasS, P.petrol.grund, 0.35)} /><Fl d="M62 -132h12l0 24h-6z" f={N.glas} o={0.500} /><Li d="M74 -132l1 24M86 -132v24M98 -132l-1 24" f={D.schatten} b={1.600} /><Fl d={re(64, -110, 44, 5) + re(58, -138, 56, 7)} f={D.grund} /><Fl d={re(58, -138, 56, 1.800)} f={D.kante} /><Li d="M86 -138v-26M78 -154h16M100 -138v-12" f={EISEN.grund} b={1.500} /><circle cx="86" cy="-166" r="2.200" fill={P.rot.licht} /><Fl d="M96 -152q5 -5 9 0l-4 5z" f={BLECH.kante} />
      {/* Halle mit drei Bögen */}
      <Fl d={re(-106, -50, 166, 50)} f={INNEN_W} /><Fl d={re(-106, -50, 166, 12)} f={INNEN} o={0.500} />
      {reihe(3, (i) => { const x = -106 + i * 55.300; return <g key={i}><Fl d={re(x + 8, -36, 40, 14)} f={mische(P.petrol.schatten, N.dunkel, 0.300)} /><Fl d={reihe(3, (k) => re(x + 11, -34 + k * 4, 34 - k * 6, 1.600)).join('')} f={[P.ocker.licht, P.gruen.licht, P.rot.licht][i]} /><Fl d={`M${x - 4} -48q31.600 -56 63.300 0h-8q-23 -38 -47.300 0z`} f={D.grund} /><Fl d={`M${x - 4} -48q31.600 -56 63.300 0l-2.600 -0.400q-29 -49 -58 0z`} f={D.kante} /><Fl d={`M${x + 4} -48q23.600 -38 47.300 0z`} f={s.licht} /><Fl d={`M${x + 11} -48q16.600 -25 33.300 0z`} f={mische(N.glasS, P.petrol.grund, 0.300)} /><Li d={`M${x + 27.600} -48v-12M${x + 19} -48v-8M${x + 36} -48v-8`} f={s.licht} b={1.300} /></g> })}
      <Fl d={reihe(4, (i) => re(-109 + i * 55.300, -50, 6, 50)).join('')} f={s.grund} /><Fl d={reihe(4, (i) => re(-109 + i * 55.300, -50, 2, 50)).join('')} f={s.schatten} /><Fl d={re(-114, -52, 178, 6)} f={s.licht} /><Fl d={re(-114, -47, 178, 1.600)} f={s.tief} /><Band x={-23} y={-51} t="PORT OF DUMANGAS" g={8} s={D} />
      {[-84, -30, 26].map((x, i) => <g key={x}>{reihe(3, (k) => <Mensch key={k} x={x - 8 + k * 10} y={0} g={0.92} hemd={[P.rot.licht, P.ocker.licht, P.petrol.licht, P.blau.licht, N.weiss][(i * 2 + k) % 5]} hose={P.blau.schatten} haar={(['hut', 'lang', 'kurz', 'zopf', 'kappe'] as const)[(i + k) % 5]} last={k === 1 ? 'tasche' : undefined} saat={i * 3 + k} />)}</g>)}
      {/* Schranke, Wartespur mit Lastern */}
      <g transform="translate(-100 5)"><Lkw f={P.blau.grund} ladung="kisten" saat={6} /></g><g transform="translate(118 5) scale(0.96)"><Lkw f={P.rot.grund} ladung="plane" saat={2} /></g>
      <Fl d={re(62, -16, 7, 20)} f={P.ocker.grund} /><Li d="M64 -13L20 -32" f={N.weiss} b={2.600} /><Li d="M55 -17l-6 -2.600M43 -22l-6 -2.600M31 -27.300l-6 -2.600" f={P.rot.grund} b={2.600} /><Fl d={reihe(4, (i) => `M${-46 + i * 16} 6l4 -10h2l4 10z`).join('')} f={P.terra.licht} /><Fl d={reihe(4, (i) => re(-43.600 + i * 16, -0.500, 5.200, 2)).join('')} f={N.weiss} />
    </g>
  )
}

/* ---------------- Anilao: hellgrüne Kirche im Park ---------------- */
export function AnilaoKirche() {
  const s = stufen(mische(P.gruen.licht, P.creme.licht, 0.62))
  return (
    <g>
      <g transform="translate(-104 0)"><Baum h={116} b={82} saat={4} /></g><g transform="translate(112 0)"><Baum h={128} b={84} saat={7} /></g>
      <Boden l={-72} r={72} />
      {/* Mittelturm-Kirche: Turm sitzt über dem Portal */}
      <Wand x={-66} y={-68} b={132} h={68} s={s} /><Fl d="M-74 -66L-30 -96H30L74 -66z" f={stufen(P.gruen.schatten).grund} /><Fl d="M-74 -66L-30 -96h9L-48 -66z" f={stufen(P.gruen.schatten).schatten} /><Fl d="M30 -96L74 -66H50L20 -96z" f={stufen(P.gruen.schatten).licht} /><Fl d={re(-76, -67, 152, 3)} f={stufen(P.gruen.schatten).kante} />
      {[-54, -36, 36, 54].map((x) => <g key={x}><Spitzfenster x={x} y={-52} b={11} h={32} s={W} auf={s.grund} /></g>)}{[-65, -45, 45, 65].map((x) => <g key={x}><Fl d={re(x - 2.500, -64, 5, 64)} f={W.licht} /><Fl d={re(x - 2.500, -64, 1.500, 64)} f={W.schatten} /></g>)}
      <Turm x={0} s={s} q={W} haube="spitz" d={stufen(P.gruen.schatten)} hh={46} kreuz ecken="pfeiler" saat={6} stock={[{ b: 50, h: 76, innen: 'leer' }, { b: 44, h: 32, innen: 'uhr' }, { b: 38, h: 30, innen: 'glocke', f: [15, 21] }]} />
      <Rosette x={0} y={-60} r={11} s={W} n={6} f={P.petrol.licht} /><Portal x={0} b={24} h={42} s={W} auf={s.grund} form="spitz" d={HOLZ} /><Stufenfuss x={0} b={58} s={Q} n={4} />
      {/* Park: Bänke, Beete, Musikpavillon */}
      <g transform="translate(-104 4)"><Fl d={re(-20, -8, 40, 8)} f={Q.grund} /><Fl d={re(-22, -9.500, 44, 2.500)} f={Q.kante} /><Li d="M-16 -9v-24M-5 -9v-24M5 -9v-24M16 -9v-24" f={W.licht} b={2} /><Fl d="M-24 -32L0 -48L24 -32z" f={stufen(P.gruen.schatten).grund} /><Fl d="M0 -48L24 -32H9z" f={stufen(P.gruen.schatten).licht} /><Li d="M-17 -17h34" f={W.licht} b={1.200} /><Mensch x={0} y={-9} g={0.840} hemd={P.rot.licht} hose={P.blau.schatten} haar="lang" saat={3} /></g>
      <g transform="translate(66 4)"><Busch b={28} h={13} saat={3} bluete={P.rot.licht} /></g><g transform="translate(-62 4)"><Busch b={28} h={13} saat={5} bluete={P.ocker.licht} /></g>
      <g transform="translate(100 5)"><Fl d={re(-15, -10, 30, 2.400) + re(-15, -17, 30, 2)} f={HOLZ.licht} /><Fl d={re(-12, -8, 2, 8) + re(10, -8, 2, 8)} f={HOLZ.schatten} /><Mensch x={-5} y={1} hemd={P.petrol.licht} hose={P.holz.schatten} pose="sitzt" haar="hut" saat={5} /><Mensch x={7} y={1} hemd={P.ocker.licht} hose={P.blau.schatten} pose="sitzt" haar="lang" saat={6} spiegel /></g>
    </g>
  )
}

/* ---------------- Banate: rosa Steinkirche am Meer ---------------- */
export function BanateKirche() {
  const s = ROSA
  return (
    <g>
      <Boden l={-116} r={80} />
      <Turm x={-62} s={s} q={W} haube="zwiebel" d={PETROL} hh={30} kreuz ecken="rund" stein={7} saat={7} stock={[{ b: 48, h: 54, innen: 'rund', f: [18, 18] }, { b: 44, h: 40, innen: 'glas', f: [13, 25] }, { b: 36, h: 32, innen: 'glocke', f: [15, 23] }]} />
      <Fassade l={-36} r={74} H={78} g={50} form="spitz" s={s} q={W} d={PETROL} pfeiler={[-34, 65]} stein={7} saat={4}>
        <Rosette x={19} y={-88} r={15} s={W} n={10} f={P.petrol.licht} g={P.ocker.licht} />
        {/* Vorhalle mit drei Bögen */}
        <Fl d={re(-20, -54, 78, 54)} f={s.licht} /><Fl d={re(-20, -54, 5, 54)} f={s.schatten} /><Fl d={reihe(3, (i) => `M${-15 + i * 24} 0v-26a10 10 0 0 1 20 0v26z`).join('')} f={W.licht} /><Fl d={reihe(3, (i) => `M${-12.500 + i * 24} 0v-25a8 8 0 0 1 16 0v25z`).join('')} f={INNEN_W} /><Fl d="M13 0v-22a6 6 0 0 1 12 0v22z" f={PETROL.grund} /><circle cx="19" cy="-34" r="3" fill={LAMPE} />
        <Balken x={-24} y={-58} b={86} h={6} t={4} s={W} auf={s.grund} /><Baluster x={-21} y={-66} b={80} h={8} s={W} schritt={4} />
      </Fassade>
      <Kreuz x={19} y={-128} h={14} /><Fahnen l={[[-82, -90, 4, 20], [66, -74, 4, 20]]} auf={s.grund} o={0.320} />
      {/* Trockenfisch auf Gestellen */}
      {[-114, 104].map((x, i) => <g key={x} transform={`translate(${x} 4)`}><Li d="M-20 0l4 -28M20 0l-4 -28M-20 -28h40M-19 -17h38" f={BAMBUS.schatten} b={1.800} />{reihe(6, (k) => <g key={k}><Fl d={`M${-15 + k * 6} -28q-2.600 6 0 9l-1.600 2.400h4l-1.600 -2.400q2.600 -3 0 -9z`} f={[P.ocker.licht, P.terra.licht, BLECH.licht][(k + i) % 3]} /><Fl d={`M${-14 + k * 6} -17q-2.600 6 0 9l-1.600 2.400h4l-1.600 -2.400q2.600 -3 0 -9z`} f={[BLECH.licht, P.ocker.licht, P.terra.licht][(k + i) % 3]} /></g>)}</g>)}
      <Mensch x={-88} y={5} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="hut" saat={3} spiegel /><Mensch x={82} y={5} hemd={P.blau.licht} hose={P.holz.schatten} haar="lang" last="korb" saat={5} /><g transform="translate(124 2)"><Palme h={104} neig={10} saat={4} /></g>
    </g>
  )
}

/* ---------------- Barotac Viejo: gelbe Kirche mit zwei Spitztürmen ---------------- */
export function BarotacViejo() {
  const s = GELB
  return (
    <g>
      <Boden l={-88} r={88} />
      {[-62, 62].map((x) => <Turm key={x} x={x} s={s} q={W} haube="spitz" d={PETROL} hh={58} kreuz ecken="pfeiler" saat={x + 80} stock={[{ b: 42, h: 50, innen: 'spitz', f: [13, 28] }, { b: 38, h: 38, innen: 'spitz', f: [12, 26] }, { b: 32, h: 30, innen: 'glocke', f: [14, 21] }]} />)}
      {[-62, 62].map((x) => <g key={x}>{[-1, 1].map((v) => <Fl key={v} d={`M${x + v * 15 - 3} -118l3 -15l3 15z`} f={W.licht} />)}</g>)}
      <Fassade l={-41} r={41} H={84} g={50} form="spitz" s={s} q={W} d={PETROL} schiff="keins" pfeiler={[-40, 32]} saat={3}>
        <Fl d={spitz(-14, -118, 28, 46, 26)} f={W.licht} /><Fl d={spitz(-11.500, -114, 23, 41, 22)} f={EISEN.schatten} /><Fl d={spitz(-10.500, -112.500, 10, 38.500, 9)} f={P.petrol.licht} /><Fl d={spitz(0.500, -112.500, 10, 38.500, 9)} f={P.blau.licht} /><circle cx="0" cy="-107" r="5" fill={P.ocker.licht} /><Fl d={re(-10.500, -92, 21, 1.400) + re(-0.700, -112, 1.400, 38)} f={EISEN.schatten} />
        <Fl d={reihe(5, (i) => spitz(-34 + i * 14.200, -66, 10, 18, 9)).join('')} f={W.licht} /><Fl d={reihe(5, (i) => spitz(-32.500 + i * 14.200, -63.500, 7, 15.500, 6.500)).join('')} f={INNEN_W} /><Fl d={reihe(5, (i) => `M${-30.600 + i * 14.200} -48.500l1.300 -8q0.400 -2 0.800 -2t0.800 2l1.300 8z`).join('')} f={N.weiss} />
        <Portal x={0} b={27} h={42} s={W} auf={s.grund} form="spitz" d={ROT} />{[-28, 28].map((x) => <Spitzfenster key={x} x={x} y={-36} b={9} h={26} s={W} auf={s.grund} />)}
      </Fassade>
      <Kreuz x={0} y={-134} h={15} /><Stufenfuss x={0} b={74} s={Q} />
      {/* Prozession: Fahne, Leute mit Kerzen, Blumenbogen */}
      <g transform="translate(-112 5)"><Li d="M-18 0v-40q0 -16 18 -16t18 16v40" f={BAMBUS.grund} b={3} />{reihe(13, (i) => { const w = Math.PI * (1 + i / 12); return <circle key={i} cx={z(Math.cos(w) * 18)} cy={z(-40 + Math.sin(w) * 16)} r="3.600" fill={[P.rot.licht, P.ocker.licht, N.weiss][i % 3]} /> })}<Mensch x={0} y={0} hemd={N.weiss} hose={N.weiss} haar="lang" saat={3} /></g>
      {[96, 108, 121].map((x, i) => <g key={x}><Mensch x={x} y={5} hemd={[N.weiss, P.ocker.licht, P.petrol.licht][i]} hose={P.blau.schatten} haar={(['zopf', 'hut', 'lang'] as const)[i]} saat={i + 5} spiegel /><Fl d={re(x - 7, -14, 1.800, 6)} f={N.weiss} /><circle cx={x - 6} cy="-15.500" r="1.400" fill={LAMPE} /></g>)}
    </g>
  )
}

/* ---------------- Ajuy: Fischteiche mit Wächterhaus ---------------- */
export function AjuyTeiche() {
  return (
    <g>
      <Boden l={-134} r={136} o={0.120} />
      {/* gestaffelte Teiche mit Erddämmen */}
      <Fl d="M-160 3Q-146 -30 -128 -44Q-118 -60 -96 -61Q-60 -69 -20 -64Q30 -70 70 -65Q104 -66 124 -50Q150 -34 164 3z" f={LAUB.grund} /><Fl d="M124 -50Q150 -34 164 3h-22q-8 -30 -24 -44z" f={LAUB.licht} />
      <Fl d="M-110 -56h70l-5 15h-73zM-32 -56h64l3 15h-70zM40 -56h62l14 15h-72z" f={TEICH.licht} /><Fl d="M-120 -36h76l-8 18h-78zM-36 -36h72l4 18h-82zM44 -36h74l12 18h-80z" f={TEICH.grund} /><Fl d="M-134 -13h84l-9 15h-86zM-44 -13h84l6 15h-98zM48 -13h84l12 15h-88z" f={TEICH.licht} />
      <Fl d={reihe(22, (i) => re(-118 + zufall(i) * 236, -52 + zufall(i * 3) * 50, 10 + zufall(i * 5) * 10, 0.900)).join('')} f={N.weiss} o={0.650} /><Fl d={reihe(16, (i) => graeser(-130 + i * 16, -118 + i * 16, [-16, -39, -60][i % 3] + 2, 6, i, 0.700)).join('')} f={LAUB.licht} />
      <Fl d={reihe(9, (i) => `M${-100 + i * 25} ${-28 + (i % 2) * 24}q4 -3 7 0l2 -1.600v3.200l-2 -1.400q-3 2.600 -7 -0.200z`).join('')} f={P.ocker.licht} o={0.850} />
      {/* Wächterhaus auf hohen Pfählen über dem Damm */}
      <Li d="M-34 -10L-26 -74M36 -10L28 -74M-12 -14v-58M14 -14v-58" f={HOLZ.grund} b={4} /><Li d="M-32 -22L32 -62M34 -22L-30 -62" f={HOLZ.schatten} b={2} /><g transform="translate(1 -68) scale(1.420)"><Kubo b={56} pfahl={5} wand={22} dach={32} first={10} veranda="rechts" blumen={P.rot.licht} saat={7} /></g><Li d="M-52 -4L-34 -70M-45 -4L-27 -70" f={BAMBUS.licht} b={1.800} /><Li d={reihe(10, (i) => `M${z(-51 + i * 1.800)} ${-10 - i * 6.400}h7`).join('')} f={BAMBUS.kante} b={1.600} />
      <Li d="M52 -150v82" f={EISEN.grund} b={1.600} /><path className="weht-fahne" d="M52.600 -150q7 2 14 0v9q-7 2 -14 0z" fill={P.rot.grund} />
      {/* Schleuse, Netz werfen, Boot */}
      <g transform="translate(82 -11)"><Fl d={re(-14, -20, 5, 24) + re(9, -20, 5, 24)} f={BETON.licht} /><Fl d={re(-10, -14, 20, 14)} f={HOLZ.grund} /><Fl d={re(-10, -9, 20, 1) + re(-10, -4, 20, 1)} f={HOLZ.schatten} /><Fl d={re(-16, -22, 32, 3)} f={BETON.kante} /><Li d="M0 -22v-9M-6 -31h12" f={EISEN.licht} b={1.800} /></g>
      <Mensch x={-88} y={-14} hemd={P.rot.licht} hose={P.blau.schatten} haar="hut" pose="winkt" saat={3} /><Fl d="M-80 -34q18 -8 30 4q2 8 -4 14q-14 2 -24 -2z" f={N.weiss} o={0.400} /><path d="M-82 -32q16 -10 32 2M-80 -28q14 -6 28 4M-76 -24q12 -4 22 4M-72 -36q-2 8 2 18M-62 -37q2 9 1 20" fill="none" stroke={N.weiss} strokeWidth="0.700" />
      <g transform="translate(6 4)"><Fl d="M-26 -8q12 4 26 4t26 -4q-4 10 -11 10h-30q-7 0 -11 -10z" f={P.ocker.grund} /><Mensch x={0} y={0} g={0.900} hemd={P.petrol.licht} hose={P.holz.schatten} pose="sitzt" haar="hut" saat={5} /></g>
      {[[-112, -38], [58, -40], [120, -14], [-58, -16]].map(([x, y], i) => <g key={x} transform={`translate(${x} ${y})`}><Reiher spiegel={i % 2 === 0} /></g>)}{[[-112, -56, 40], [-66, -62, 32], [40, -64, 34], [84, -62, 40], [118, -48, 36], [-140, -12, 30], [146, -10, 32]].map(([x, y, b], i) => <g key={x} transform={`translate(${x} ${y})`}><Busch b={b} h={b * 0.46} saat={i + 3} bluete={i === 4 ? P.rot.licht : undefined} /></g>)}<g transform="translate(-128 -4)"><Palme h={106} neig={-10} saat={4} /></g><g transform="translate(130 -4)"><Palme h={122} neig={9} saat={6} /></g>
    </g>
  )
}

/* ---------------- Concepcion: Aussichtsturm über den Inseln ---------------- */
export function ConcepcionTurm() {
  const s = stufen(ton(P.creme.licht, 0, 0.700))
  return (
    <g>
      <Boden l={-126} r={128} o={0.140} />
      <Fl d="M-140 3Q-96 -34 -50 -52Q0 -64 48 -52Q96 -32 142 3z" f={LAUB.grund} /><Fl d="M-140 3Q-96 -34 -50 -52Q-30 -58 -8 -58Q-60 -30 -84 3z" f={LAUB.schatten} /><Fl d="M142 3Q96 -32 48 -52Q74 -24 82 3z" f={LAUB.licht} />
      {/* Freitreppe in zwei Läufen */}
      <Fl d="M-6 3L-46 -26h13L16 3z" f={Q.licht} /><Fl d={reihe(9, (i) => re(-41 + i * 4.700, -25 + i * 3.200, 14, 1.200)).join('')} f={Q.schatten} /><Fl d="M-46 -26L-2 -56h12L-32 -26z" f={Q.grund} /><Fl d={reihe(9, (i) => re(-39 + i * 4.500, -29 - i * 3.200, 13, 1.200)).join('')} f={Q.kante} /><Li d="M-52 -39L-8 -69M-52 -39v13M-37 -49v13M-22 -59v13" f={W.licht} b={1.600} />
      {/* offener Turm mit Wendeltreppe */}
      <Fl d={re(-22, -146, 48, 90)} f={mische(N.glasS, P.petrol.grund, 0.250)} /><Fl d={re(-22, -146, 14, 90)} f={mische(N.glasS, P.petrol.grund, 0.500)} />
      {reihe(6, (i) => <g key={i}><Fl d={`M-20 ${-62 - i * 14}L24 ${-69 - i * 14}v3.400L-20 ${-58.600 - i * 14}z`} f={i % 2 ? s.schatten : s.licht} /></g>)}<Fl d={re(-2, -146, 7, 90)} f={s.licht} /><Fl d={re(-2, -146, 2.600, 90)} f={s.schatten} />
      {[-25, 22].map((x) => <g key={x}><Fl d={re(x, -148, 7, 94)} f={ROT.grund} /><Fl d={re(x, -148, 2.200, 94)} f={ROT.schatten} /><Fl d={re(x + 5.500, -148, 1.500, 94)} f={ROT.kante} /></g>)}
      <Fl d="M-44 -152h92l-8 9h-76z" f={s.schatten} /><Fl d={re(-46, -156, 96, 6)} f={s.kante} /><Li d={`M-44 -169h92M-44 -163h92` + reihe(12, (i) => `M${-43 + i * 8.200} -156v-13`).join('')} f={PETROL.licht} b={1.500} />
      <Li d="M-30 -156v-32M34 -156v-32" f={ROT.schatten} b={3} /><Fl d="M-52 -186Q2 -216 56 -186v4H-52z" f={ROT.grund} /><Fl d="M-52 -186Q2 -216 56 -186Q2 -211 -52 -184z" f={ROT.kante} /><Fl d="M-52 -186Q-20 -204 2 -201Q-24 -198 -34 -182h-18z" f={ROT.schatten} />
      <Mensch x={-16} y={-156} hemd={P.ocker.licht} hose={P.blau.schatten} haar="lang" pose="winkt" saat={3} /><Mensch x={18} y={-156} hemd={P.petrol.licht} hose={P.holz.schatten} haar="kappe" saat={5} /><Li d="M23 -174l10 -2" f={EISEN.schatten} b={2.600} />
      {/* Übersichtstafel der Inseln */}
      <g transform="translate(70 -22)"><Fl d={re(-18, -14, 2.600, 18) + re(15, -14, 2.600, 18)} f={HOLZ.schatten} /><Fl d={re(-23, -39, 46, 27)} f={HOLZ.grund} /><Fl d={re(-21, -37, 42, 23)} f={P.petrol.licht} /><Fl d="M-15 -26q4 -6 9 -2q1 5 -5 5zM2 -31q6 -3 9 1q-3 5 -8 3zM-1 -20q6 -4 12 0q-5 4 -12 0z" f={P.gruen.grund} /><circle cx="14" cy="-20" r="1.600" fill={P.rot.licht} /></g>
      <Mensch x={-24} y={-38} hemd={P.rot.licht} hose={P.petrol.schatten} haar="hut" pose="geht" saat={7} /><Mensch x={50} y={-22} hemd={P.blau.licht} hose={P.blau.schatten} haar="zopf" saat={8} />
      <g transform="translate(-96 -20)"><Palme h={114} neig={-14} saat={3} /></g><g transform="translate(108 -14)"><Palme h={128} neig={13} saat={6} /></g>{[[-74, -26], [98, -10], [-112, -4], [34, -34]].map(([x, y], i) => <g key={x} transform={`translate(${x} ${y})`}><Busch b={32} h={16} saat={i + 2} bluete={i % 2 ? P.ocker.licht : P.rot.licht} /></g>)}
    </g>
  )
}

/* ---------------- Sara: Rathaus mit Uhrturm und roter Kuppel ---------------- */
export function SaraRathaus() {
  const s = stufen(mische(P.blau.licht, P.creme.licht, 0.680))
  return (
    <g>
      <Boden l={-114} r={114} />
      <Wand x={-108} y={-72} b={216} h={72} s={s} k={5} /><Fl d={re(-108, -72, 6, 72)} f={s.tief} o={0.400} />
      {[-94, -74, -54, 54, 74, 94].map((x) => <g key={x}><Glas x={x - 6} y={-66} b={12} h={20} s={W} auf={s.grund} /><Bogen x={x} y={-30} b={12} h={26} s={W} auf={s.grund} innen={Math.abs(x) === 74 ? 'warm' : 'glas'} /></g>)}<Balken x={-111} y={-40} b={222} h={4} t={3} s={W} auf={s.grund} /><Balken x={-113} y={-77} b={226} h={6} t={5} s={W} auf={s.grund} /><Baluster x={-108} y={-87} b={216} h={10} s={W} schritt={4.200} />{[-108, -65, 65, 108].map((x) => <g key={x}><Fl d={re(x - 3, -90, 6, 13)} f={W.licht} /><Fl d={`M${x - 3} -91a3 3 0 0 1 6 0z`} f={W.kante} /></g>)}
      {/* Mittelbau mit Säulenhalle */}
      <Fl d={re(-42, -96, 84, 96)} f={s.licht} /><Fl d={re(-42, -96, 6, 96)} f={s.schatten} /><Fl d={re(-36, -86, 72, 80)} f={s.tief} /><Fl d={reihe(3, (i) => re(-27 + i * 21, -80, 12, 22)).join('')} f={INNEN_W} /><Fl d={reihe(3, (i) => re(-27 + i * 21, -80, 12, 5)).join('')} f={N.glasS} /><Baluster x={-34} y={-54} b={68} h={10} s={W} schritt={4} /><Fl d={re(-36, -45, 72, 4)} f={W.licht} /><Portal x={0} b={22} h={36} s={W} auf={s.tief} form="gerade" d={HOLZ} />
      {[-33, -18, 18, 33].map((x) => <g key={x}><Fl d={re(x - 4, -84, 8, 78)} f={W.grund} /><Fl d={re(x - 4, -84, 2.600, 78)} f={W.schatten} /><Fl d={re(x + 2.200, -84, 1.800, 78)} f={W.kante} /><Fl d={re(x - 5.500, -87, 11, 3.600) + re(x - 5.500, -8, 11, 3)} f={W.kante} /></g>)}
      <Balken x={-48} y={-101} b={96} h={13} t={5} s={W} auf={s.licht} /><Band x={0} y={-99.500} t="MUNICIPAL HALL" g={6.800} s={W} f={BLAU.schatten} b={86} />
      <Turm x={0} y={-101} s={s} q={W} haube="kuppel" d={ROT} hh={26} saat={5} stock={[{ b: 42, h: 34, innen: 'uhr' }, { b: 34, h: 20, innen: 'glas', f: [10, 13] }]} /><Li d="M0 -188v-16" f={EISEN.grund} b={1.300} /><path className="weht-fahne" d="M0.600 -204h15v10h-15z" fill={P.blau.grund} /><Fl d="M0.600 -199h15v5h-15z" f={P.rot.grund} /><Fl d="M0.600 -204l6 5l-6 5z" f={N.weiss} />
      <Stufenfuss x={0} b={96} s={Q} n={4} />
      {/* Büste, Fahnen, Beete */}
      {[-60, 60].map((x) => <g key={x}><Li d={`M${x} 2v-58`} f={BLECH.kante} b={1.600} /><path className="weht-fahne" d={`M${x + 0.600} -56q8 2 16 0v11q-8 2 -16 0z`} fill={x < 0 ? P.rot.grund : P.ocker.grund} /></g>)}<g transform="translate(-84 5)"><Fl d={re(-8, -20, 16, 20)} f={Q.grund} /><Fl d={re(-10, -22, 20, 3)} f={Q.kante} /><Fl d="M-7 -22q0 -7 5 -8q-3 -8 2 -9q6 1 3 9q5 1 5 8z" f={P.holz.schatten} /></g>
      <g transform="translate(86 4)"><Busch b={36} h={13} saat={4} bluete={P.rot.licht} /></g><g transform="translate(-112 4)"><Busch b={26} h={13} saat={6} bluete={P.ocker.licht} /></g><Mensch x={26} y={5} hemd={P.rot.licht} hose={P.petrol.schatten} haar="lang" last="tasche" saat={3} /><Mensch x={-24} y={5} hemd={N.weiss} hose={P.blau.schatten} saat={4} /><Mensch x={116} y={5} hemd={P.ocker.licht} hose={P.holz.schatten} haar="hut" saat={7} spiegel />
    </g>
  )
}

/* ---------------- San Dionisio: der alte Regenbaum ---------------- */
export function Regenbaum() {
  const blase = (x: number, y: number, a: number, b: number, f: string, sa: number) => { const n = 13; return <Fl d={reihe(n, (i) => { const w0 = (i / n) * 2 * Math.PI; const w1 = ((i + 1) / n) * 2 * Math.PI; const m = (w0 + w1) / 2; const v = 1.140 + zufall(sa + i) * 0.140; return `${i ? '' : `M${z(x + Math.cos(w0) * a)} ${z(y + Math.sin(w0) * b)}`}Q${z(x + Math.cos(m) * a * v)} ${z(y + Math.sin(m) * b * v)} ${z(x + Math.cos(w1) * a)} ${z(y + Math.sin(w1) * b)}` }).join('') + 'z'} f={f} /> }
  const ast = 'M-17 0q9 -26 4 -46q-8 -16 -34 -28q-22 -8 -46 -10l1 -5q30 -1 52 8q14 6 22 15q0 -24 -14 -42l5 -3q16 16 20 36q6 -22 20 -36l5 4q-14 16 -14 38q12 -14 30 -20q26 -8 52 -4v5q-28 0 -48 10q-24 12 -30 32q-2 22 9 46z'
  return (
    <g>
      <Boden l={-128} r={132} o={0.140} />
      <Fl d="M-118 3q60 -13 124 -12q66 0 122 12q-120 9 -246 0z" f="#3c4a26" o={0.340} />
      {/* Krone: dunkel hinten, hell vorn oben rechts */}
      {[[-88, -98, 48, 26], [-30, -118, 54, 34], [42, -122, 56, 34], [98, -100, 46, 27]].map(([x, y, a, b], i) => <g key={x}>{blase(x, y, a, b, LAUB.schatten, i * 20)}</g>)}
      <Fl d={ast} f={STAMM.grund} /><Fl d="M-17 0q9 -26 4 -46q-8 -16 -34 -28q22 6 38 20q8 20 -1 54z" f={STAMM.tief} /><Fl d="M9 -2q-8 -24 -4 -44q8 -20 30 -32q-18 14 -22 32q-2 22 9 46z" f={STAMM.kante} /><Li d="M-6 -4q4 -20 1 -38M2 -6q0 -18 2 -32" f={STAMM.tief} b={1} />
      <Fl d="M-17 0q-14 -1 -24 4h18zM22 0q14 -2 26 4H26zM-8 -2q-4 6 -12 7h16zM10 -2q3 6 12 7H8z" f={STAMM.grund} />
      {[[-96, -106, 36, 19], [-52, -128, 40, 22], [6, -146, 44, 24], [60, -134, 42, 23], [104, -108, 34, 19], [-20, -108, 30, 14], [44, -104, 30, 13]].map(([x, y, a, b], i) => <g key={x}>{blase(x, y, a, b, LAUB.grund, i * 17 + 3)}</g>)}
      {[[-86, -113, 22, 9], [-40, -137, 24, 10], [18, -157, 28, 11], [72, -144, 25, 10], [112, -115, 19, 8], [-8, -128, 18, 7], [48, -122, 18, 7]].map(([x, y, a, b], i) => <g key={x}>{blase(x, y, a, b, LAUB.licht, i * 13 + 5)}</g>)}
      <Fl d={reihe(70, (i) => { const u = zufall(i * 3); const x = -122 + u * 250; const h = 44 * Math.sqrt(Math.max(0, 1 - (x / 132) ** 2)); const y = -116 - h * (zufall(i * 7) * 1.200 - 0.300); return blatt(x, y, zufall(i) * 360, 6, 2.400) }).join('')} f={LAUB.kante} /><Fl d={reihe(46, (i) => { const x = -116 + zufall(i * 5) * 240; return `M${z(x)} ${z(-104 - zufall(i * 9) * 46 * Math.sqrt(Math.max(0, 1 - (x / 134) ** 2)))}a1.700 1.700 0 1 0 0.1 0z` }).join('')} f={mische(P.rot.licht, P.creme.licht, 0.450)} />
      <Li d={reihe(9, (i) => `M${-98 + i * 24} ${-86 + Math.abs(i - 4) * -2}q${(i % 3) - 1} 12 ${(i % 2) * 2} ${16 + (i % 3) * 8}`).join('')} f={LAUB.schatten} b={1.100} />
      {/* Schaukel, Rundbank, Baumhaus, Hängematte */}
      <Li d="M-66 -84v64M-50 -84v64" f={BAMBUS.licht} b={1.200} /><Fl d={re(-69, -21, 22, 2.600)} f={HOLZ.grund} /><Mensch x={-58} y={-13} g={0.780} hemd={P.rot.licht} hose={P.blau.schatten} pose="sitzt" haar="zopf" saat={3} />
      <Fl d="M-36 -13h76l4 4h-84z" f={HOLZ.licht} /><Fl d="M-40 -9h84v2.400h-84z" f={HOLZ.schatten} /><Fl d={re(-34, -7, 3, 9) + re(-12, -7, 3, 9) + re(13, -7, 3, 9) + re(36, -7, 3, 9)} f={HOLZ.tief} /><Mensch x={-24} y={-1} hemd={P.ocker.licht} hose={P.petrol.schatten} pose="sitzt" haar="hut" saat={5} /><Mensch x={30} y={-1} hemd={P.petrol.licht} hose={P.holz.schatten} pose="sitzt" haar="lang" saat={6} spiegel />
      <Li d="M96 0v-34" f={HOLZ.schatten} b={2.400} /><Li d="M61 -27L56 -86" f={BAMBUS.licht} b={1.100} /><g transform="translate(78 -4)"><Haengematte b={36} h={24} /></g>
      <Mensch x={-88} y={3} g={0.740} hemd={P.blau.licht} hose={P.rot.schatten} pose="winkt" saat={7} /><Mensch x={118} y={4} hemd={P.rot.licht} hose={P.blau.schatten} haar="zopf" last="korb" saat={8} /><g transform="translate(-106 5)"><Huhn /></g><g transform="translate(54 6)"><Huhn f={N.weiss} spiegel /></g><Fl d={reihe(16, (i) => re(-110 + zufall(i * 3) * 220, 1 + zufall(i) * 5, 2.400, 1.200)).join('')} f={mische(P.rot.licht, P.creme.licht, 0.400)} />
    </g>
  )
}

/* ---------------- Estancia: Fischhalle mit Riesenfisch und Eishaus ---------------- */
export function EstanciaHalle() {
  const s = stufen(mische(P.ocker.licht, P.creme.licht, 0.300))
  const f = stufen(mische(P.petrol.licht, P.blau.licht, 0.400))
  return (
    <g>
      <Boden l={-120} r={122} />
      {/* lange Halle mit gestuftem Lüftungsdach */}
      <Fl d={re(-106, -56, 214, 56)} f={INNEN_W} /><Fl d={re(-106, -56, 214, 14)} f={INNEN} o={0.600} />{reihe(8, (i) => <g key={i}><Li d={`M${-92 + i * 27} -56v12`} f={EISEN.licht} b={0.800} /><Fl d={`M${-97 + i * 27} -41l5 -5l5 5z`} f={P.gruen.grund} /><circle cx={-92 + i * 27} cy="-39.500" r="2" fill={LAMPE} /></g>)}
      <Fl d={reihe(6, (i) => re(-109 + i * 42.600, -58, 7, 58)).join('')} f={s.grund} /><Fl d={reihe(6, (i) => re(-109 + i * 42.600, -58, 2.200, 58)).join('')} f={s.schatten} /><Fl d={reihe(6, (i) => re(-109 + i * 42.600, -8, 7, 8)).join('')} f={BLAU.grund} />
      <Fl d="M-122 -56L-84 -86H84L122 -56z" f={ROT.grund} /><Fl d="M-122 -56L-84 -86h12L-98 -56z" f={ROT.schatten} /><Fl d="M84 -86L122 -56H100L74 -86z" f={ROT.licht} /><Fl d={reihe(19, (i) => { const x = -96 + i * 10.700; return `M${z(x)} -56L${z(x * 0.860)} -86h1L${z(x + 1.200)} -56z` }).join('')} f={ROT.tief} o={0.450} /><Fl d={re(-124, -58, 248, 4)} f={ROT.kante} />
      <Fl d={re(-62, -98, 124, 13)} f={INNEN_W} /><Fl d={reihe(15, (i) => re(-60 + i * 8.300, -97, 5.600, 11)).join('')} f={s.schatten} /><Fl d="M-78 -97L-52 -116H52L78 -97z" f={ROT.grund} /><Fl d="M52 -116L78 -97H62L44 -116z" f={ROT.licht} /><Fl d={re(-80, -99, 160, 3.400)} f={ROT.kante} />
      {/* springender Riesenfisch */}
      <Li d="M-24 -116v-18M26 -116v-18" f={EISEN.grund} b={3} />
      <g transform="translate(0 -146)"><Fl d="M-62 4Q-30 -28 18 -22Q40 -18 52 -4L78 -24Q74 -4 80 18L52 4Q34 22 -4 22Q-42 22 -62 4z" f={f.grund} /><Fl d="M-62 4Q-30 -28 18 -22Q40 -18 52 -4L78 -24q-2 8 -1.600 14L52 0Q20 -14 -18 -10T-62 4z" f={f.schatten} /><Fl d="M-60 6Q-20 14 14 12T52 4Q34 22 -4 22Q-40 22 -60 6z" f={P.creme.licht} /><Fl d="M-8 -23Q8 -40 30 -36Q22 -28 26 -21z" f={f.tief} /><Fl d="M-6 8q14 2 22 14q-18 2 -26 -6z" f={f.licht} /><circle cx="-42" cy="-2" r="5" fill={N.weiss} /><circle cx="-43" cy="-1.600" r="2.500" fill={N.dunkel} /><Li d="M-60 7q9 4 17 1M-28 -12q8 12 0 26" f={f.tief} b={1.600} /><Fl d={reihe(16, (i) => `M${-16 + (i % 6) * 10} ${-9 + Math.floor(i / 6) * 7 + (i % 2) * 2}a3.400 3 0 0 0 6 0z`).join('')} f={f.licht} /></g>
      <Band x={0} y={-81} t="FISH MARKET" g={10} s={BLAU} />
      {/* Fischkisten, Händler, Handkarren */}
      {[-84, -42, 1, 44, 86].map((x, i) => <g key={x} transform={`translate(${x} 0)`}><Fl d="M-16 -13h32v13h-32z" f={[P.blau.licht, P.ocker.grund, P.petrol.licht, P.rot.licht, P.blau.licht][i]} /><Fl d="M-17 -16h34v3.600h-34z" f={N.weiss} /><Fl d={reihe(4, (k) => `M${-13 + k * 7} -17.500q3.400 -3 6 0l1.600 -1.400v2.800l-1.600 -1.200q-2.600 2.400 -6 -0.200z`).join('')} f={[f.grund, P.rot.licht, P.terra.licht, f.schatten, P.ocker.licht][i]} /><Mensch x={(i % 2) * 6 - 3} y={-15} g={0.740} hemd={[P.rot.licht, N.weiss, P.ocker.licht, P.petrol.licht, P.gruen.licht][i]} hose={P.blau.schatten} haar={(['kappe', 'zopf', 'hut', 'lang', 'kurz'] as const)[i]} pose={i === 2 ? 'winkt' : 'steht'} saat={i + 3} /></g>)}
      <g transform="translate(-122 5)"><Fl d={re(-14, -14, 28, 3)} f={HOLZ.licht} /><Li d="M14 -13l11 -9" f={HOLZ.schatten} b={1.800} /><circle cx="-4" cy="-6" r="6" fill={EISEN.schatten} /><circle cx="-4" cy="-6" r="3" fill={BLECH.licht} />{[-8, 5].map((x, i) => <g key={x}><Fl d={re(x - 6, -23, 12, 9)} f={[P.ocker.licht, P.blau.licht][i]} /><Fl d={re(x - 6, -23, 12, 2)} f={N.weiss} /></g>)}</g><Mensch x={-98} y={5} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="kappe" pose="geht" saat={9} spiegel /><Mensch x={118} y={5} hemd={P.blau.licht} hose={P.holz.schatten} haar="hut" last="korb" saat={11} spiegel />
    </g>
  )
}

/* ---------------- Carles: Inselleuchtturm mit Ziegelhaus ---------------- */
export function CarlesLeuchtturm() {
  const s = stufen(ton(P.creme.licht, 0, 0.500))
  return (
    <g>
      <Boden l={-128} r={130} o={0.140} />
      <g transform="translate(4 2)"><Fels b={248} h={54} saat={8} s={FELS} gruen={false} /></g><Fl d="M-108 -30Q-70 -56 -20 -54T100 -38q12 6 16 14Q40 -44 -30 -40T-112 -20z" f={LAUB.grund} /><Fl d="M-108 -30Q-70 -56 -20 -54q-30 6 -44 16q-26 6 -48 18z" f={LAUB.schatten} /><Fl d={graeser(-100, -60, -34, 9, 3, 0.700) + graeser(-10, 50, -44, 9, 5, 0.600) + graeser(70, 108, -34, 9, 8, 0.700)} f={LAUB.kante} />
      {/* Wärterhaus aus Ziegeln */}
      <Wand x={-88} y={-86} b={76} h={46} s={ZIEGEL} k={4} stein={5} saat={5} /><Fl d="M-96 -84L-80 -108H-20L-4 -84z" f={PETROL.grund} /><Fl d="M-96 -84L-80 -108h8L-82 -84z" f={PETROL.schatten} /><Fl d="M-20 -108L-4 -84h-14L-28 -108z" f={PETROL.licht} /><Fl d={re(-98, -86, 96, 3)} f={PETROL.kante} /><Fl d={re(-32, -120, 8, 16)} f={ZIEGEL.schatten} /><Fl d={re(-34, -122, 12, 3)} f={ZIEGEL.kante} />{[-76, -36].map((x) => <Bogen key={x} x={x} y={-74} b={13} h={22} s={W} auf={ZIEGEL.grund} innen={x < -50 ? 'warm' : 'glas'} />)}<g transform="translate(-56 -40)"><Portal x={0} b={14} h={28} s={W} auf={ZIEGEL.grund} d={PETROL} /></g>
      {/* Turm mit Spiralband */}
      <Fl d="M12 -44L20 -160h30L58 -44z" f={s.grund} /><Fl d="M12 -44L20 -160h8L26 -44z" f={s.schatten} /><Fl d="M58 -44L50 -160h-5L50 -44z" f={s.kante} />
      <Fl d="M13.500 -66L57 -82l1 14L12.700 -51zM15.800 -100L54.700 -115l0.900 13L14.600 -84zM18 -132L52.400 -146l0.800 12L17 -118z" f={ROT.grund} /><Fl d="M13.500 -66l12 -4.400l-1 14.800l-11.800 4.600zM15.800 -100l11 -4.200l-1 14l-11.200 6zM18 -132l10 -4l-1 13l-10 5z" f={ROT.schatten} />
      {[-128, -94].map((y) => <Bogen key={y} x={36} y={y} b={8} h={15} s={W} auf={s.grund} innen="dunkel" />)}<g transform="translate(0 -44)"><Portal x={35} b={14} h={25} s={W} auf={s.grund} d={ROT} /></g>
      <Fl d="M10 -162h50l-6 7H16z" f={EISEN.licht} /><Fl d={re(8, -165, 54, 4)} f={EISEN.kante} /><Li d={`M10 -176h50` + reihe(8, (i) => `M${10.500 + i * 7} -165v-11`).join('')} f={W.licht} b={1.400} /><Fl d={re(23, -188, 24, 23)} f={N.glasS} /><circle cx="35" cy="-176" r="13" fill={P.ocker.licht} opacity="0.350" /><circle cx="35" cy="-176" r="6" fill={LAMPE} /><Li d="M23 -188v23M31 -188v23M39 -188v23M47 -188v23" f={EISEN.grund} b={1.300} /><Fl d="M18 -188Q35 -208 52 -188z" f={ROT.grund} /><Fl d="M18 -188Q35 -208 35 -198Q26 -196 27 -188z" f={ROT.schatten} /><Fl d={re(16, -190, 38, 3)} f={ROT.kante} /><Li d="M35 -199v-10" f={EISEN.grund} b={1.500} /><circle cx="35" cy="-210" r="2" fill={GOLD.licht} />
      <Fahnen l={[[28, -154, 4, 20], [40, -78, 4, 24]]} auf={s.grund} o={0.300} />
      {/* Treppe durch den Fels, Wärter, Ziegenpfad */}
      <Fl d="M28 -44h14l22 46H42z" f={Q.licht} /><Fl d={reihe(9, (i) => re(29 + i * 2, -42 + i * 5, 14.500, 1.700)).join('')} f={Q.schatten} /><Li d="M44 -56l22 46" f={W.licht} b={1.500} />
      <Mensch x={-8} y={-44} hemd={P.blau.licht} hose={P.blau.schatten} haar="kappe" pose="winkt" saat={3} /><Mensch x={76} y={-34} hemd={P.rot.licht} hose={P.petrol.schatten} haar="lang" saat={5} /><g transform="translate(98 -30)"><Palme h={96} neig={15} saat={4} /></g><g transform="translate(-104 -22)"><Palme h={104} neig={-12} saat={7} /></g>{[[-60, -8], [86, -12], [-24, -14]].map(([x, y], i) => <g key={x} transform={`translate(${x} ${y})`}><Busch b={28} h={14} saat={i + 4} bluete={i === 1 ? P.rot.licht : undefined} /></g>)}
    </g>
  )
}
