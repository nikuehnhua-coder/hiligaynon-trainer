// Wahrzeichen der Linie 1 (Iloilo City): Molo, La Paz, Mandurriao, City Proper. Formen nach echten Merkmalen, frei gestaltet.
import { mische, N, P, ton } from '../farben'
import { Balken, Baluster, BETON, blatt, EISEN, Fahnen, Fl, HOLZ, INNEN, INNEN_W, LAMPE, Li, re, reihe, stufen, Text, Topf, z, zufall } from '../bauten/teile'
import { Arkade, Band, Boden, Dreieck, Fassade, Haube, Portal, Rosette, Saeule, spitz, Spitzfenster, Stufenfuss, Turm, Uhr, Wand } from './bauteile-wz'
import { Fenster, Markise } from './fassade'
import { Busch, graeser, LAUB, Mensch, Palme } from './natur'
import { Fahrrad, Karren, Laterne } from './strasse'
import { Bogen, GOLD, Kreuz, Pfeiler, Q, ROT } from './wahrzeichen'

/* ================= Molo: neugotische Kirche mit zwei roten Spitztürmen ================= */

export function MoloChurch() {
  const s = stufen(ton(P.creme.grund, -0.02, 0.7))
  const zinne = (x: number, y: number, h = 15) => (
    <g key={`${x}${y}`}>
      <Fl d={re(x - 2.4, y - 5, 4.8, 6)} f={s.licht} /><Fl d={re(x - 2.4, y - 5, 1.4, 6)} f={s.schatten} />
      <Fl d={`M${x - 3} ${y - 5}L${x} ${y - 5 - h}L${x + 3} ${y - 5}z`} f={ROT.grund} /><Fl d={`M${x + 0.6} ${y - 5}L${x} ${y - 5 - h}L${x + 3} ${y - 5}z`} f={ROT.licht} />
    </g>
  )
  return (
    <g>
      <Boden l={-92} r={96} />
      {/* Langhaus */}
      <Fl d="M60 -84L108 -72V0H60z" f={s.grund} /><Fl d="M60 -84L108 -72v5L60 -76z" f={s.tief} />
      <Fl d="M50 -106L112 -76v5L50 -92z" f={ROT.grund} /><Fl d="M50 -106L112 -76v1.4L50 -103z" f={ROT.kante} />
      {[78, 96].map((x) => <Spitzfenster key={x} x={x} y={-56} b={8} h={34} s={Q} auf={s.grund} />)}
      {[87, 105].map((x) => <g key={x}><Fl d={`M${x - 3} 0v-66l6 1.6v64.4z`} f={s.licht} /><Fl d={`M${x - 3} 0v-66l1.6 0.4v65.6z`} f={s.schatten} /></g>)}
      {/* Türme mit Strebepfeilern */}
      {[-62, 60].map((x, i) => (
        <g key={x}>
          <Turm x={x} s={s} haube="spitz" d={ROT} hh={56} kreuz saat={i + 3} stock={[{ b: 40, h: 54, innen: 'spitz', f: [13, 32] }, { b: 36, h: 38, innen: 'spitz', f: [12, 26] }, { b: 32, h: 34, innen: 'spitz', f: [13, 26] }]} />
          {[-20, 20].map((p) => <g key={p}><Fl d={`M${x + p - 3.4} 0v-94l3.4 -6l3.4 6v94z`} f={p < 0 ? s.schatten : s.licht} /><Fl d={re(x + p - 4.4, -52, 8.8, 2.4) + re(x + p - 4.4, -94, 8.8, 2)} f={s.kante} /></g>)}
          {[-16, 16].map((p) => zinne(x + p, -137, 13))}
        </g>
      ))}
      {/* Mittelschiff */}
      <Fassade l={-40} r={38} H={104} g={44} form="spitz" s={s} d={ROT} schiff="keins" band={50} saat={4}>
        <Fl d={reihe(7, (i) => { const x = -31 + i * 9.8; const h = 34 - Math.abs(i - 3) * 9; return spitz(x - 3, -104 - h + 6, 6.4, h, 6) }).join('')} f={s.schatten} />
        <Fl d={reihe(7, (i) => { const x = -31 + i * 9.8; const h = 34 - Math.abs(i - 3) * 9; return spitz(x - 1.8, -104 - h + 7.6, 5.2, h - 1.6, 5) }).join('')} f={s.licht} />
        <Rosette x={-1} y={-78} r={17} s={Q} n={10} f={P.blau.licht} g={P.rot.licht} />
        {[-29, 27].map((x) => <Spitzfenster key={x} x={x} y={-92} b={8} h={34} s={Q} auf={s.grund} />)}
        {/* drei Portale mit Wimpergen */}
        {[-27, 25].map((x) => <g key={x}><Portal x={x} b={14} h={33} s={Q} auf={s.grund} form="spitz" offen={false} d={ROT} /></g>)}
        <Fl d="M-19 -40L-1 -66L17 -40z" f={s.licht} /><Fl d="M-19 -40L-1 -66v6L-14 -40z" f={s.schatten} />
        <Li d="M-20 -39.6L-1 -67L18 -39.6" f={ROT.grund} b={2.2} />
        <circle cx="-1" cy="-50" r="3.6" fill={Q.tief} /><circle cx="-1" cy="-50" r="2.4" fill={P.blau.licht} />
        <Portal x={-1} b={23} h={43} s={Q} auf={s.grund} form="spitz" d={ROT} />
      </Fassade>
      <Kreuz x={-1} y={-148} h={14} />
      {[-40, 38].map((x) => zinne(x, -104))}
      <Fahnen l={[[-80, -50, 5, 14], [-32, -100, 4, 12], [44, -90, 5, 16], [66, -48, 4, 12]]} auf={s.grund} o={0.26} />
      <Stufenfuss x={-1} b={86} s={Q} />
      {[-94, -82].map((x, i) => <g key={x} transform={`translate(${x} 2)`}><Busch b={22} h={13} saat={i + 3} bluete={i ? P.rot.licht : N.weiss} /></g>)}
      {/* Denkmal für die Heiligen der Frauenkirche: Figur auf Sockel */}
      <g transform="translate(130 2)">
        <Fl d="M-11 0h24l-4 -5h-17z" f={Q.grund} /><Fl d={re(-6, -25, 13, 20)} f={Q.grund} /><Fl d={re(-6, -25, 3.4, 20)} f={Q.schatten} /><Fl d={re(-8, -27, 17, 2.4) + re(-9, -6, 19, 2)} f={Q.kante} />
        <Fl d="M-4.6 -27l3 -15q2 -3 5 0l3 15z" f={N.weiss} /><Fl d="M-4.6 -27l3 -15l1.6 -1l-1 16z" f={P.blau.licht} /><circle cx="1" cy="-46" r="3" fill={P.creme.schatten} /><Li d="M-2.6 -49.6q3.6 -3 7.2 0" f={GOLD.grund} b={1.2} />
        <Topf x={-13} y={0} g={0.7} bluete={P.rot.licht} saat={3} /><Topf x={17} y={0} g={0.7} bluete={P.ocker.licht} saat={5} />
      </g>
      <Mensch x={112} y={6} hemd={P.blau.licht} hose={P.petrol.schatten} haar="lang" saat={5} />
      <Mensch x={-52} y={6} hemd={P.rot.licht} hose={P.holz.schatten} haar="hut" saat={7} spiegel />
    </g>
  )
}

/* ================= La Paz: Markt mit Batchoy-Schüssel im Giebel ================= */

/** Suppenschüssel mit Nudeln, Ei und Dampf */
const Schuessel = ({ x, y, g = 1 }: { x: number; y: number; g?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${g})`}>
    <path d="M-12 -14q-3 -4 0 -8t0 -8M0 -16q-3 -4 0 -8t0 -8M12 -14q-3 -4 0 -8t0 -8" fill="none" stroke={N.weiss} strokeWidth="2.2" strokeLinecap="round" opacity="0.9" />
    <ellipse cx="0" cy="-3" rx="21" ry="6" fill={P.creme.licht} />
    <ellipse cx="0" cy="-3" rx="18.6" ry="4.6" fill={P.ocker.grund} />
    <Li d="M-16 -3q4 -4 8 0t8 0t8 0t7 0M-13 -5.6q4 -2.4 8 0t8 0t8 0M-12 -0.4q4 -2.6 8 0t8 0t7 -0.4" f={P.ocker.licht} b={1.5} rund />
    <ellipse cx="8" cy="-4.4" rx="5" ry="2.6" fill={N.weiss} /><circle cx="8.4" cy="-4.4" r="1.9" fill={P.ocker.grund} />
    <Fl d={reihe(8, (i) => re(-13 + i * 3.1, -5 + (i % 3) * 1.6, 1.7, 1)).join('')} f={P.gruen.schatten} />
    <Fl d="M-9 -6.6l6 -1l1 2.4l-6 1z" f={P.terra.schatten} />
    <Fl d="M-21 -3q2 17 13 19h16q11 -2 13 -19q-4 5 -21 5t-21 -5z" f={P.rot.grund} />
    <Fl d="M-21 -3q2 17 13 19h4q-9 -3 -11 -15q-4 -1.4 -6 -4z" f={P.rot.schatten} />
    <Fl d="M21 -3q-2 17 -13 19h-2q8 -4 9 -15.6q4 -1.4 6 -3.4z" f={P.rot.licht} />
    <Li d="M-17.6 6.6q17 5.4 35.2 0" f={P.creme.licht} b={1.7} />
    <Fl d={re(-9, 15.4, 18, 2.6)} f={P.rot.schatten} />
  </g>
)

export function LaPazMarket() {
  const s = stufen(ton(P.ocker.licht, 0.03, 1))
  const c = stufen(ton(P.creme.licht, 0, 0.8))
  const a = stufen(P.petrol.grund)
  const H = 74
  const waren = [
    [P.gruen.licht, P.rot.licht, P.ocker.licht], [P.ocker.licht, P.gruen.grund, P.terra.licht], [P.rot.licht, P.creme.licht, P.gruen.licht], [P.creme.licht, P.ocker.grund, P.rot.grund],
  ]
  const stand = (i: number, b: number) => (
    <g>
      <circle cx="0" cy="-31" r="1.8" fill={LAMPE} /><Li d="M0 -40v8" f={EISEN.grund} b={0.6} />
      <Fl d={re(-b / 2 + 2, -30, b - 4, 1.2)} f={HOLZ.schatten} />
      <Fl d={reihe(5, (k) => { const x = -b / 2 + 4 + (k * (b - 8)) / 4; return `M${z(x)} -29v3m-1.6 0h3.2l-0.6 6h-2z` }).join('')} f={waren[i % 4][0]} />
      <Mensch x={(i % 2 ? 3 : -3)} y={-6} hemd={waren[(i + 1) % 4][1]} hose={P.blau.schatten} haar={i % 2 ? 'lang' : 'kappe'} saat={i} g={0.86} />
      <Fl d={re(-b / 2 + 2, -12, b - 4, 12)} f={a.grund} /><Fl d={re(-b / 2 + 2, -12, b - 4, 1.4)} f={a.kante} />
      <Fl d={reihe(6, (k) => { const x = -b / 2 + 5 + (k * (b - 10)) / 5; return `M${z(x - 2.4)} -12a2.4 2.4 0 0 1 4.8 0z` }).join('')} f={waren[i % 4][1]} />
      <Fl d={reihe(4, (k) => { const x = -b / 2 + 7 + (k * (b - 14)) / 3; return `M${z(x - 1.7)} -14a1.7 1.7 0 0 1 3.4 0z` }).join('')} f={waren[i % 4][2]} />
    </g>
  )
  return (
    <g>
      <Boden l={-132} r={132} />
      {/* Oberlichtband des Hallendachs */}
      <Fl d={`M-104 ${-H}l12 -26h184l12 26z`} f={ROT.grund} /><Fl d={reihe(24, (i) => { const x = -100 + i * 8.5; return `M${z(x)} ${-H}l${z(-x * 0.115)} -26h1.2l${z(x * 0.115)} 26z` }).join('')} f={ROT.schatten} /><Fl d={re(-93, -H - 27, 186, 2)} f={ROT.kante} />
      {/* Flügel mit Bogengang */}
      {[-128, 44].map((x) => (
        <g key={x}>
          <Wand x={x} y={-H} b={84} h={H} s={s} />
          <Arkade x={x} b={84} n={3} h={49} s={c} renderFeld={(i, b) => stand(i + (x > 0 ? 2 : 0), b)} />
          <Fl d={re(x, -H + 5, 84, 6)} f={a.licht} /><Fl d={reihe(14, (i) => `M${x + 1.4 + i * 6} ${-H + 8}l1.8 -2l1.8 2l-1.8 2z`).join('')} f={c.kante} />
          {reihe(6, (i) => <g key={i}><Fl d={re(x + 6 + i * 13, -H + 13.5, 8, 9)} f={c.licht} /><Fl d={re(x + 7 + i * 13, -H + 14.6, 6.4, 7.4)} f={i % 3 ? INNEN : INNEN_W} /><Fl d={re(x + 7 + i * 13, -H + 16.4, 6.4, 1) + re(x + 7 + i * 13, -H + 19, 6.4, 1)} f={a.licht} /></g>)}
          <Markise x={x + 2} y={-52} b={80} t={6} f={x < 0 ? a : ROT} auf={s.grund} />
          <Balken x={x - 3} y={-H - 3} b={90} h={4.6} t={4} s={c} auf={s.grund} />
          <Baluster x={x + 3} y={-H - 11} b={78} h={8} s={c} schritt={4} />
          {[x + 2, x + 82].map((p) => <g key={p}><Fl d={re(p - 4, -H - 13, 8, 10)} f={c.grund} /><Fl d={re(p - 4, -H - 13, 2, 10)} f={c.schatten} /><Fl d={re(p - 5, -H - 14.6, 10, 2)} f={c.kante} /><circle cx={p} cy={-H - 17.4} r="3" fill={c.licht} /></g>)}
        </g>
      ))}
      {/* Mittelbau mit geschwungenem Giebel */}
      <Fl d="M-46 0V-92H-40Q-39 -108 -27 -110Q-22 -132 0 -134Q22 -132 27 -110Q39 -108 40 -92H46V0z" f={s.grund} />
      <Fl d={re(-46, -92, 6, 92)} f={s.schatten} /><Fl d={re(41, -92, 5, 92)} f={s.licht} />
      <path d="M-46 -92H-40Q-39 -108 -27 -110Q-22 -132 0 -134Q22 -132 27 -110Q39 -108 40 -92H46" fill="none" stroke={s.tief} strokeWidth="5" transform="translate(0 2)" />
      <path d="M-46 -92H-40Q-39 -108 -27 -110Q-22 -132 0 -134Q22 -132 27 -110Q39 -108 40 -92H46" fill="none" stroke={c.kante} strokeWidth="3.4" />
      <circle cx="-0.8" cy="-103" r="24" fill={s.tief} opacity="0.5" /><circle cx="0" cy="-105" r="23.4" fill={c.licht} /><circle cx="0" cy="-105" r="20.6" fill={a.grund} /><path d="M-20.6 -105a20.6 20.6 0 0 1 20.6 -20.6v4a17 17 0 0 0 -17 16.6z" fill={a.schatten} />
      <Schuessel x={0} y={-99} g={0.72} />
      <Balken x={-48} y={-80} b={96} h={3.6} t={4} s={c} auf={s.grund} />
      <Band x={0} y={-74} t="LA PAZ MARKET" g={8} s={ROT} auf={s.grund} b={78} />
      <Pfeiler x={-45} y={-58} b={8} h={58} s={c} auf={s.grund} /><Pfeiler x={37} y={-58} b={8} h={58} s={c} auf={s.grund} />
      <Portal x={0} b={50} h={50} s={c} auf={s.grund} d={a} />
      <Haube x={0} y={-133} b={8} art="kuppel" d={ROT} q={c} h={8} />
      <Li d="M0 -146v-15" f={EISEN.grund} b={1} /><path className="weht-fahne" d="M0.4 -161q7 2 14 0v8q-7 2 -14 0z" fill={P.rot.grund} />
      <Fahnen l={[[-120, -H + 24, 5, 10], [58, -H + 24, 4, 9], [-36, -76, 4, 12]]} auf={s.grund} o={0.3} />
      {/* Garküche davor: Tische, dampfender Kessel, Karren */}
      <g transform="translate(-104 4)"><Fl d={re(-14, -11, 28, 2)} f={HOLZ.licht} /><Fl d={re(-11, -9, 2, 9) + re(9, -9, 2, 9)} f={HOLZ.schatten} /><Mensch x={-17} y={1} hemd={P.petrol.licht} hose={P.holz.schatten} pose="sitzt" saat={3} /><Mensch x={18} y={1} hemd={P.rot.licht} hose={P.blau.schatten} pose="sitzt" haar="zopf" saat={4} spiegel /><Fl d="M-8 -11q0 -3 -1 -4h7q-1 1 -1 4zM3 -11q0 -3 -1 -4h7q-1 1 -1 4z" f={P.rot.grund} /></g>
      <g transform="translate(116 5)"><Karren f={P.rot.grund} saat={2} /></g>
      <Mensch x={-66} y={6} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="lang" last="korb" pose="geht" saat={9} />
      <Mensch x={138} y={6} hemd={P.blau.licht} hose={P.holz.schatten} last="tasche" pose="geht" saat={6} spiegel />
    </g>
  )
}

/* ================= Mandurriao: Uferpromenade mit Pergola vor Hochhäusern ================= */

const Hochhaus = ({ x, b, h, f, art }: { x: number; b: number; h: number; f: string; art: 0 | 1 | 2 }) => {
  const s = stufen(f)
  const g = stufen(mische(P.petrol.licht, N.glas, 0.45))
  const n = Math.floor((h - 16) / 9)
  const l = x - b / 2
  return (
    <g>
      <Fl d={re(l, -h, b, h)} f={art === 1 ? g.grund : s.grund} />
      {art === 0 && reihe(n, (i) => <g key={i}><Fl d={re(l + 4, -h + 9 + i * 9, b - 8, 5.4)} f={g.schatten} /><Fl d={reihe(Math.floor((b - 8) / 6), (k) => (zufall(x + i * 5 + k) > 0.72 ? re(l + 4.6 + k * 6, -h + 9 + i * 9, 5, 5.4) : '')).join('')} f={INNEN_W} /><Fl d={reihe(Math.floor((b - 8) / 6), (k) => re(l + 9.6 + k * 6, -h + 9 + i * 9, 0.8, 5.4)).join('') + re(l + 4, -h + 14.4 + i * 9, b - 8, 1.2)} f={s.kante} /></g>)}
      {art === 1 && (
        <>
          <Fl d={reihe(Math.floor(b / 7), (k) => reihe(n, (i) => (zufall(x + i * 3 + k * 7) > 0.6 ? re(l + k * 7, -h + 6 + i * 9, 6.6, 8.6) : '')).join('')).join('')} f={g.licht} />
          <Fl d={reihe(Math.floor(b / 7), (k) => reihe(n, (i) => (zufall(x + i * 9 + k * 5) > 0.86 ? re(l + k * 7, -h + 6 + i * 9, 6.6, 8.6) : '')).join('')).join('')} f={INNEN_W} />
          <Fl d={reihe(n + 1, (i) => re(l, -h + 5 + i * 9, b, 0.8)).join('') + reihe(Math.floor(b / 7) + 1, (k) => re(l + k * 7 - 0.4, -h, 0.8, h)).join('')} f={g.kante} />
          <Fl d={`M${l + b * 0.5} ${-h}h${b * 0.24}L${l + b * 0.4} 0h${-b * 0.24}z`} f={N.weiss} o={0.16} />
        </>
      )}
      {art === 2 && reihe(n, (i) => <g key={i}><Fl d={re(l + 3, -h + 8 + i * 9, b - 6, 6)} f={s.tief} /><Fl d={reihe(3, (k) => re(l + 5 + k * ((b - 8) / 3), -h + 8.6 + i * 9, (b - 14) / 3, 5.4)).join('')} f={i % 3 === 1 ? INNEN_W : g.schatten} /><Fl d={re(l + 1.6, -h + 11.6 + i * 9, b - 3.2, 3)} f={s.licht} /><Fl d={re(l + 1.6, -h + 11.6 + i * 9, b - 3.2, 0.8)} f={s.kante} /></g>)}
      <Fl d={re(l, -h, b * 0.14, h)} f={art === 1 ? g.tief : s.schatten} o={0.7} /><Fl d={re(l + b - 3, -h, 3, h)} f={art === 1 ? g.kante : s.licht} />
      <Fl d={re(l - 1.4, -h - 2.4, b + 2.8, 3.4)} f={s.kante} />
      {art !== 2 ? <><Fl d={re(l + b * 0.3, -h - 11, b * 0.42, 9)} f={s.schatten} /><Fl d={re(l + b * 0.6, -h - 11, b * 0.12, 9)} f={s.licht} /><Li d={`M${x} ${-h - 11}v-13`} f={EISEN.licht} b={1} /></> : <g transform={`translate(${x} ${-h - 2})`}><Busch b={b * 0.7} h={8} saat={x} /></g>}
    </g>
  )
}
export function MandurriaoEsplanade() {
  const h = stufen(ton(P.creme.licht, 0, 0.7))
  const T = 74 // Höhe der Pergola
  return (
    <g>
      <Boden l={-130} r={140} o={0.14} />
      <Hochhaus x={-86} b={44} h={118} f={P.creme.grund} art={2} />
      <Hochhaus x={-30} b={48} h={176} f={P.petrol.licht} art={1} />
      <Hochhaus x={104} b={52} h={134} f={P.terra.licht} art={2} />
      <Hochhaus x={38} b={58} h={152} f={P.creme.schatten} art={0} />
      <g data-davor>
      {/* Baumreihe zwischen Häusern und Promenade */}
      <Fl d={re(-134, -22, 276, 22)} f={LAUB.schatten} />
      {reihe(11, (i) => <g key={i} transform={`translate(${-126 + i * 26} -8)`}><Busch b={36} h={24 + (i % 3) * 6} saat={i + 2} s={LAUB} /></g>)}
      {/* geschwungene Pergola mit Bougainvillea */}
      <Fl d={re(-112, -4, 226, 4)} f={Q.grund} /><Fl d={re(-112, -4, 226, 1)} f={Q.kante} />
      {reihe(6, (i) => <Saeule key={i} x={-100 + i * 40} y={-3} h={T - 3 - Math.abs(i - 2.5) * 5} b={6.4} s={h} />)}
      <Fl d="M-116 -58Q0 -96 116 -58v6Q0 -90 -116 -52z" f={HOLZ.grund} /><Fl d="M-116 -58Q0 -96 116 -58v1.6Q0 -94.4 -116 -56.4z" f={HOLZ.kante} />
      <Fl d={reihe(27, (i) => { const x = -112 + i * 8.6; const y = -58 - 19 * (1 - (x / 116) ** 2); return `M${z(x - 1.4)} ${z(y - 5)}h2.8v9h-2.8z` }).join('')} f={HOLZ.licht} />
      {[[-104, 1], [-62, 2], [-16, 3], [30, 4], [72, 5], [104, 6]].map(([x, i]) => { const y = -62 - 19 * (1 - (x / 116) ** 2); return <g key={x} transform={`translate(${x} ${z(y + 6)})`}><Busch b={38 + (i % 3) * 6} h={15} saat={i} bluete={i % 2 ? P.rot.licht : mische(P.rot.licht, N.weiss, 0.45)} /><Fl d={reihe(4, (k) => blatt(-12 + k * 8, -1, 92 - k * 4, 10 + zufall(i + k) * 8, 3.4)).join('')} f={LAUB.grund} /><Fl d={reihe(9, (k) => `M${z(-14 + k * 3.6)} ${z(2 + zufall(i * 3 + k) * 9)}a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0z`).join('')} f={P.rot.licht} /></g> })}
      {/* Schriftzug und Geländer zum Fluss */}
      <g transform="translate(-6 -88)"><Li d="M-30 10v-12M30 10v-12" f={EISEN.schatten} b={1.2} /><Band x={0} y={-12} t="RIVERSIDE ESPLANADE" g={6.6} s={stufen(P.petrol.schatten)} /></g>
      <Fl d={reihe(24, (i) => re(-112 + i * 9.8, -14, 1.3, 13)).join('') + re(-113, -14.6, 228, 1.8)} f={N.weiss} /><Fl d={re(-113, -8, 228, 1)} f={Q.schatten} />
      {[-122, 126].map((x) => <g key={x} transform={`translate(${x} 2)`}><Palme h={96} neig={x > 0 ? 8 : -7} saat={x} /></g>)}
      </g>
      <g transform="translate(-126 6)"><Fahrrad f={P.ocker.grund} /></g>
      <Mensch x={-74} y={5} hemd={P.rot.licht} hose={P.blau.schatten} pose="geht" haar="zopf" saat={2} />
      <Mensch x={-58} y={5} hemd={P.ocker.licht} hose={P.petrol.schatten} pose="geht" saat={3} />
      <Mensch x={132} y={6} hemd={P.petrol.licht} hose={P.holz.schatten} pose="winkt" haar="lang" saat={8} />
    </g>
  )
}

/* ================= City Proper: Calle Real mit drei Altbauten über Arkaden ================= */

export function CalleReal() {
  const c = stufen(ton(P.creme.licht, 0, 0.8))
  const f1 = stufen(mische(P.blau.licht, P.creme.grund, 0.34))
  const f2 = stufen(ton(P.ocker.licht, 0.02, 1))
  const f3 = stufen(mische(P.terra.licht, P.creme.grund, 0.2))
  const laden = (f: string, i: number) => (_: number, b: number) => (
    <g>
      <Fl d={re(-b / 2 + 2, -22, b - 3, 22)} f={INNEN_W} /><Fl d={re(-b / 2 + 2, -26, b - 3, 5)} f={f} />
      <Fl d={reihe(4, (k) => re(-b / 2 + 4 + k * ((b - 6) / 4), -18 + (k % 2) * 3, (b - 12) / 4, 7)).join('')} f={[P.rot.licht, P.petrol.licht, P.ocker.licht][i % 3]} /><Fl d={re(-b / 2 + 2, -9, b - 3, 1.4)} f={HOLZ.licht} /><circle cx="0" cy="-30" r="1.7" fill={LAMPE} />
    </g>
  )
  const og = (x: number, y: number, b: number, n: number, s: typeof c, art: 'lamellen' | 'capiz' | 'sprossen', saat: number) => reihe(n, (i) => { const w = b / n; return <Fenster key={i} x={x + (i + 0.5) * w - 6} y={y} b={12} h={20} s={c} art={art} zustand={(['zu', 'offen', 'licht', 'vorhang'] as const)[(i + saat) % 4]} saat={saat + i} auf={s.grund} stoff={P.rot.licht} /> })
  return (
    <g>
      <Boden l={-140} r={150} />
      {/* links: blaues Eckhaus mit zwei Obergeschossen */}
      <Wand x={-138} y={-116} b={86} h={116} s={f1} />
      <Arkade x={-138} b={86} n={3} h={44} s={c} renderFeld={laden(P.blau.grund, 0)} />
      {og(-136, -72, 82, 4, f1, 'capiz', 2)}{og(-136, -105, 82, 4, f1, 'lamellen', 5)}
      <Balken x={-141} y={-79.6} b={92} h={3} t={3} s={c} auf={f1.grund} /><Balken x={-141} y={-46.6} b={92} h={3.4} t={3} s={c} auf={f1.grund} />
      {[-138, -95.6, -58].map((x) => <Pfeiler key={x} x={x} y={-114} b={6} h={68} s={c} auf={f1.grund} t={2} />)}
      <Balken x={-142} y={-119} b={94} h={5} t={4} s={c} auf={f1.grund} /><Baluster x={-136} y={-128} b={82} h={9} s={c} schritt={4} />
      <Fl d="M-112 -128q0 -11 17 -13q17 2 17 13z" f={c.licht} /><Fl d="M-112 -128q0 -11 17 -13l-1 3q-12 2 -12 10z" f={c.schatten} /><Text x={-95} y={-131} g={6} f={P.blau.schatten} t="1921" />
      {/* rechts: Terrakotta mit runden Fenstern und Erkern */}
      <Wand x={62} y={-104} b={86} h={104} s={f3} />
      <Arkade x={62} b={86} n={3} h={44} s={c} renderFeld={laden(P.petrol.grund, 1)} />
      {reihe(3, (i) => <g key={i}><Bogen x={62 + 14.3 + i * 28.6} y={-88} b={17} h={32} s={c} auf={f3.grund} innen={i === 1 ? 'warm' : 'glas'} /><Baluster x={62 + 5 + i * 28.6} y={-62} b={19} h={7} s={c} schritt={3} /></g>)}
      <Balken x={59} y={-46.6} b={92} h={3.4} t={3} s={c} auf={f3.grund} /><Balken x={58} y={-107} b={94} h={5} t={4} s={c} auf={f3.grund} />
      <Fl d={reihe(4, (i) => `M${66 + i * 20.4} -107v-9q8.4 -7 16.8 0v9z`).join('')} f={f3.licht} /><Fl d={reihe(4, (i) => `M${65 + i * 20.4} -115.4q9.4 -8 18.8 0v2q-9.4 -8 -18.8 0z`).join('')} f={c.kante} />
      {/* Mitte: gelber Bau mit Dreiecksgiebel und Uhr, ragt vor */}
      <Fl d="M-58 -140h10V0h-10z" f={ton(f1.grund, -0.22)} o={0.4} />
      <Wand x={-52} y={-142} b={114} h={142} s={f2} k={7} />
      <Arkade x={-52} b={114} n={3} h={48} s={c} renderFeld={laden(P.rot.grund, 2)} />
      {og(-46, -80, 102, 5, f2, 'sprossen', 3)}
      {reihe(5, (i) => <Bogen key={i} x={-46 + 10.2 + i * 20.4} y={-127} b={12} h={31} s={c} auf={f2.grund} innen={i % 2 ? 'warm' : 'glas'} />)}
      <Balken x={-55} y={-90} b={120} h={3.4} t={4} s={c} auf={f2.grund} /><Balken x={-55} y={-51} b={120} h={4} t={4} s={c} auf={f2.grund} />
      {reihe(6, (i) => <Pfeiler key={i} x={-52 + i * 21.4} y={-139} b={6.6} h={88} s={c} auf={f2.grund} t={2} />)}
      <Balken x={-57} y={-145} b={124} h={6} t={5} s={c} auf={f2.grund} />
      <Baluster x={-50} y={-154} b={110} h={9} s={c} schritt={4.2} />
      <Dreieck x={5} y={-145} b={66} h={30} s={f2} /><Uhr x={5} y={-157} r={7} s={c} wann={[3, 40]} />
      {[-50, 60].map((x) => <g key={x}><Fl d={re(x - 5, -158, 10, 13)} f={c.grund} /><Fl d={re(x - 5, -158, 2.6, 13)} f={c.schatten} /><Fl d={re(x - 6, -159.6, 12, 2)} f={c.kante} /><path d={`M${x - 3} -159.6q-2 -6 3 -9q5 3 3 9z`} fill={ROT.grund} /></g>)}
      <Li d="M5 -178v-20" f={EISEN.grund} b={1.1} /><path className="weht-fahne" d="M5.4 -198q9 2 18 0v11q-9 2 -18 0z" fill={P.blau.grund} /><path className="weht-fahne" d="M5.4 -192.6q9 2 18 0v5.6q-9 2 -18 0z" fill={P.rot.grund} />
      <Band x={5} y={-60} t="CALLE REAL" g={7} s={stufen(P.rot.schatten)} auf={f2.grund} />
      <Fahnen l={[[-130, -112, 5, 14], [-68, -76, 4, 12], [70, -100, 5, 16], [138, -60, 4, 10], [-46, -136, 4, 16], [50, -86, 4, 12]]} auf={f3.schatten} o={0.26} />
      <Fl d={graeser(-140, -128, -118, 5, 3, 0.8) + graeser(140, 150, -104, 5, 5, 0.8)} f={LAUB.grund} />
      <g transform="translate(-62 4)"><Laterne h={56} /></g>
      <Mensch x={-84} y={5} hemd={P.rot.licht} hose={P.petrol.schatten} haar="lang" last="tasche" pose="geht" saat={5} />
      <Mensch x={-100} y={5} hemd={N.weiss} hose={P.blau.schatten} saat={8} spiegel />
      <Mensch x={136} y={5} hemd={P.ocker.licht} hose={P.holz.schatten} haar="hut" pose="geht" saat={9} />
      {[-150, 156].map((x, i) => <Topf key={x} x={x} y={3} g={1.3} art="schwert" bluete={P.rot.licht} saat={i + 2} />)}
      <Fl d={re(-138, -1, 286, 1)} f={BETON.schatten} />
    </g>
  )
}
