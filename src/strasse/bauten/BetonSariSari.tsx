// Beton-Ladenhaus mit Sari-Sari-Store: unten der Laden hinter Drahtgitter, darüber ein Balkon mit
// Betonbalustern und viel Grün, oben die Dachterrasse, auf der noch ein Stockwerk entstehen soll:
// Pfeilerstümpfe mit Bewehrungsstäben, ein unverputztes Zimmer, Wassertank, Wäsche.
import { mische, N, P, ton } from '../farben'
import { Abplatzung, Balken, Baluster, BAMBUS, BETON, BLECH, EISEN, Fahnen, Fl, Fuss, GlasSchatten, HOLZ, INNEN, INNEN_W, Klima, Laibung, Lamellen, LAMPE, Li, re, reihe, res, SCHEIN, Steine, stufen, Text, Topf, Vorhang, Wurf, wurf, z, zufall } from './teile'

const G = stufen(mische(P.ocker.licht, P.creme.grund, 0.3)) // Wand Obergeschoss
const B = stufen(ton(P.blau.licht, 0.0, 0.95)) // Wand Laden
const C = stufen(ton(P.creme.grund, 0.03, 0.7)) // Zierputz, Baluster
const TOR = stufen(P.petrol.grund)
const BLOCK = stufen(ton(N.betonS, -0.06, 0.75))
const DACH = stufen(ton(P.terra.schatten, 0.06, 0.95))
const TANK = stufen(ton(P.blau.grund, 0.04, 1.1))

/* Maße: x -40…40. Laden -40…0, Obergeschoss -75…-42, Dachterrasse ab -77, Zimmer bis -103 */

/** Pfeilerstumpf mit Bewehrungsstäben */
const Stumpf = ({ x, h, saat }: { x: number; h: number; saat: number }) => (
  <g>
    <Li
      d={reihe(4, (i) => `M${z(x + 0.9 + i * 1.3)} ${-77 - h}q${z((zufall(saat + i) - 0.5) * 1.4)} -5 ${z((zufall(saat + i * 2) - 0.4) * 2.4)} ${z(-8 - zufall(saat + i * 3) * 3.6)}`).join('')}
      f={ton(P.terra.schatten, -0.04)}
      b={0.65}
    />
    <Li d={`M${x + 0.4} ${-79.6 - h}h4.8M${x + 0.5} ${-82 - h}h4.6`} f={ton(P.terra.schatten, -0.04)} b={0.5} />
    <Fl d={re(x, -77 - h, 5.6, h)} f={BETON.grund} />
    <Fl d={re(x, -77 - h, 1.7, h)} f={BETON.schatten} />
    <Fl d={re(x + 4.9, -77 - h, 0.7, h) + re(x, -77 - h, 5.6, 0.7)} f={BETON.kante} />
    <Fl d={reihe(Math.floor(h / 3), (i) => re(x, -74.6 - h + i * 3, 5.6, 0.35)).join('')} f={BETON.schatten} />
  </g>
)

/** Waren im Regal: Dosen, Schachteln, Flaschen in Gruppen gleicher Farbe */
function Regal({ x, y, b, saat }: { x: number; y: number; b: number; saat: number }) {
  const farben = [P.rot.licht, P.ocker.licht, P.petrol.licht, N.weiss, P.blau.licht, P.gruen.licht]
  const teile = farben.map(() => '')
  let p = x + 0.4
  for (let i = 0; p < x + b - 2; i++) {
    const w = zufall(saat + i * 3.7)
    const c = Math.floor(zufall(saat * 2 + i * 1.9) * farben.length)
    const n = 2 + Math.floor(w * 3)
    const [bb, hh] = [1.2 + w * 1.1, 2.4 + zufall(saat + i * 5) * 2.2]
    for (let k = 0; k < n && p < x + b - bb; k++, p += bb + 0.25) teile[c] += re(p, y - hh, bb, hh)
    p += 0.5
  }
  return (
    <>
      {farben.map((f, i) => teile[i] && <Fl key={i} d={teile[i]} f={f} />)}
      <Fl d={re(x, y, b, 0.8)} f={HOLZ.licht} />
      <Fl d={re(x, y + 0.8, b, 0.9)} f={INNEN} o={0.5} />
    </>
  )
}

export function BetonSariSari({ patina = true }: { patina?: boolean }) {
  return (
    <g>
      <Fuss x={-40} b={80} auf={B.grund} />

      {/* ======== Dachterrasse ======== */}
      {/* Wäsche hängt hinten zwischen Pfeiler und Zimmer */}
      <Li d="M-36 -98q14 3.4 28.6 -0.4" f={EISEN.licht} b={0.45} />
      <Fl d="M-32 -97.2l5.6 0.9l0.4 9.6l-6.4 -0.4zM-13 -96l4.4 -0.7l0.4 9.4h-4.6z" f={P.rot.licht} />
      <Fl d="M-32 -97.2l1.9 0.3l0.2 9.4l-2.5 -0.2zM-13 -96l1.3 -0.2l0.1 8.9h-1.6z" f={P.rot.grund} />
      <Fl d="M-24.4 -96.2h7v7.6h-7z" f={N.weiss} />
      <Fl d="M-24.4 -96.2h2v7.6h-2zM-20.2 -96.2h0.7v7.6h-0.7z" f={C.schatten} />
      {/* Wassertank auf Betongestell */}
      <Fl d={res([[-7.4, -84, 1.8, 7], [3.6, -84, 1.8, 7]])} f={BETON.schatten} />
      <Fl d={re(-8.6, -85.4, 15.4, 1.8)} f={BETON.licht} />
      <Fl d={re(-8.6, -84, 15.4, 0.6)} f={BETON.tief} />
      <path d="M-7.6 -85.4V-100q0.4 -2.6 4 -3.2h5q3.8 0.6 4.2 3.2v14.6z" fill={TANK.grund} />
      <path d="M-7.6 -85.4V-100q0.4 -2.6 4 -3.2h0.6q-1.6 2 -1.6 4v13.8z" fill={TANK.schatten} />
      <Fl d="M2.6 -85.4V-100q0 -2 -1 -3.2q3.2 0.6 3.6 3v14.8z" f={TANK.licht} />
      <Fl d={re(-7.6, -97.4, 13.2, 0.7) + re(-7.6, -92.8, 13.2, 0.7) + re(-7.6, -88.4, 13.2, 0.7)} f={TANK.tief} />
      <Fl d={re(-7.6, -96.7, 13.2, 0.4) + re(-7.6, -92.1, 13.2, 0.4) + re(-3, -104.6, 4, 1.5)} f={TANK.kante} />
      <Li d="M5.8 -86.4h2.6v9.6" f={BLECH.licht} b={0.9} />
      {/* Unverputztes Zimmer rechts */}
      <Fl d="M12 -105L40 -101V-77H12z" f={BLOCK.grund} />
      <Steine felder={[[12, -101, 28, 6], [12, -83, 28, 6.4], [32, -96, 8, 14]]} saat={5} s={BLOCK} bs={5.4} hs={2.9} dichte={0.85} fuge={0.45} />
      <Fl d={re(12, -104.4, 3, 27.4) + re(37.4, -102, 2.6, 25)} f={BETON.licht} />
      <Fl d={re(12, -104.4, 1, 27.4) + re(37.4, -102, 0.6, 25)} f={BETON.schatten} />
      <Laibung x={17.4} y={-95} b={13} h={11} t={1.4} s={BETON} />
      <Lamellen x={18.8} y={-93.6} b={5} h={9.6} n={6} auf={0.75} />
      <Lamellen x={24.6} y={-93.6} b={5.2} h={9.6} n={6} auf={0.25} />
      <Fl d={re(23.8, -93.6, 0.8, 9.6)} f={BLECH.kante} />
      <GlasSchatten x={18.8} y={-93.6} b={11.6} h={9.6} t={1.8} />
      <Balken x={16.4} y={-84} b={15} h={1.6} t={2} s={BETON} auf={BLOCK.grund} />
      <Wurf d="M12 -105L40 -101v5.4L12 -99z" auf={BLOCK.grund} />
      {/* Blechdach, links hoch und rechts tief, mit Steinen und Reifen beschwert */}
      <path d="M7 -106.4L45 -101.4v2L7 -104.4z" fill={DACH.tief} />
      <path d="M7 -106.4L10.6 -110.4L43 -106.2L45 -101.4z" fill={DACH.grund} />
      <Fl d={reihe(12, (i) => { const x = 8.4 + i * 3.1; const y = -106.2 + i * 0.41; return `M${z(x)} ${z(y)}l${z(3 - i * 0.42)} -3.9h0.9l${z(-3 + i * 0.42)} 4z` }).join('')} f={DACH.schatten} />
      <Fl d={reihe(12, (i) => { const x = 9.5 + i * 3.1; const y = -106.1 + i * 0.41; return `M${z(x)} ${z(y)}l${z(3 - i * 0.42)} -3.9h0.6l${z(-3 + i * 0.42)} 4z` }).join('')} f={DACH.licht} />
      <path d="M31 -104.6l1.4 -3.6l7 0.9l0.8 3.8z" fill={BLECH.grund} />
      <Fl d="M10.6 -110.6L43 -106.4v0.9L10.6 -109.7z" f={DACH.kante} />
      <ellipse cx="22" cy="-107.8" rx="4" ry="1.7" fill={EISEN.grund} />
      <ellipse cx="22" cy="-108.1" rx="1.9" ry="0.7" fill={DACH.tief} />
      <Fl d="M18.2 -108.4q3.8 -1.8 7.6 0q-3.8 -0.8 -7.6 0z" f={EISEN.kante} />
      {/* Satellitenschüssel */}
      <Li d="M36 -106.6v-5.4" f={BLECH.schatten} b={0.9} />
      <ellipse cx="35.4" cy="-114" rx="4.4" ry="5" fill={BLECH.schatten} transform="rotate(24 35.4 -114)" />
      <ellipse cx="36" cy="-114.3" rx="4" ry="4.6" fill={BLECH.kante} transform="rotate(24 36 -114.3)" />
      <Li d="M34.6 -110.8L40.4 -116.4L36.4 -114" f={EISEN.licht} b={0.6} />
      {/* Pfeilerstümpfe und halb hochgezogene Brüstung */}
      <Fl d="M-40 -77v-8.7h11v-2.9h10.8v2.9h5.4v2.9h5.4V-77z" f={BLOCK.grund} />
      <Steine felder={[[-34.4, -85.7, 17.8, 8.7], [-28.8, -88.6, 10.4, 2.9], [-11, -82.8, 3.6, 5.8]]} saat={12} s={BLOCK} bs={5.4} hs={2.9} dichte={0.95} fuge={0.45} />
      <Fl d="M-40 -85.7h11v-2.9h10.8v0.7h-10.1v2.9H-40zM-18.2 -85.7h5.4v0.7h-5.4zM-12.8 -82.8h5.4v0.7h-5.4z" f={BLOCK.kante} />
      <Stumpf x={-40} h={14} saat={3} />
      <Stumpf x={-16.6} h={12} saat={8} />

      {/* ======== Obergeschoss ======== */}
      <Fl d={re(-40, -75, 80, 35)} f={G.grund} />
      <Fl d={re(-40, -75, 1, 34)} f={G.schatten} />
      {/* Balkontür mit Vorhang, Licht im Zimmer */}
      <Laibung x={-33} y={-69} b={12.4} h={26} t={1.6} s={G} />
      <Fl d={re(-31.4, -67.4, 10.8, 24.4)} f={INNEN_W} />
      <circle cx="-24.6" cy="-62.6" r="3.4" fill={SCHEIN} opacity="0.6" />
      <circle cx="-24.6" cy="-62.6" r="1.2" fill={LAMPE} />
      <Vorhang x={-31.4} y={-67.4} b={4.6} h={19} f={ton(P.rot.licht, 0.04, 0.9)} />
      <GlasSchatten x={-31.4} y={-67.4} b={10.8} h={24} t={2.4} />
      {/* Fenster mit Glaslamellen neben der Tür */}
      <Laibung x={-15} y={-68} b={20} h={16} t={1.6} s={G} />
      {[-13.4, -7.1, -0.8].map((x, i) => (
        <Lamellen key={x} x={x} y={-66.4} b={5.6} h={14.4} n={8} auf={[0.2, 0.85, 0.35][i]} />
      ))}
      <Fl d={re(-7.8, -66.4, 0.7, 14.4) + re(-1.5, -66.4, 0.7, 14.4) + re(-13.4, -66.4, 18.4, 0.6)} f={BLECH.kante} />
      <GlasSchatten x={-13.4} y={-66.4} b={18.4} h={14.4} t={2.2} />
      {/* Hängeampeln */}
      <Li d="M-18 -75v6.6M8.4 -75v5" f={EISEN.licht} b={0.4} />
      <Topf x={-18} y={-64.6} g={0.95} art="haengend" saat={21} f={P.holz.licht} />
      <Topf x={8.4} y={-66.4} g={0.8} art="haengend" saat={27} f={P.holz.licht} />
      {/* rechts: Fenster mit Käfiggitter, darin Töpfe; darunter Klimaanlage */}
      <Laibung x={18.4} y={-69} b={16} h={15} t={1.6} s={G} />
      <Fl d={re(20, -67.4, 14, 13.4)} f={INNEN} />
      <Vorhang x={20} y={-67.4} b={5.4} h={11.6} f={ton(P.petrol.licht, 0.04, 0.9)} />
      <Lamellen x={27.4} y={-67.4} b={6.6} h={13.4} n={7} auf={0.5} />
      <GlasSchatten x={20} y={-67.4} b={14} h={13.4} t={2.2} />
      <Wurf d={wurf(16.8, -70.6, 19.2, 18.4, 5, -40)} auf={G.grund} o={0.32} />
      <Topf x={21.4} y={-52.8} g={0.8} saat={33} bluete={P.ocker.licht} f={P.terra.licht} />
      <Topf x={26.6} y={-52.8} g={0.85} art="schwert" saat={36} f={P.rot.licht} />
      <Topf x={31.6} y={-52.8} g={0.75} saat={39} f={P.terra.grund} />
      <Li d={reihe(7, (i) => `M${16.8 + i * 3.2} -70.6v18.2`).join('') + 'M16.8 -70.6h19.2M16.8 -61.6h19.2' + reihe(3, (i) => `M${19 + i * 6.4} -66l2.4 -3l2.4 3l-2.4 3z`).join('')} f={C.kante} b={0.62} />
      <Fl d={re(16.4, -52.8, 20, 1.3)} f={C.kante} />
      <Fl d={re(16.4, -51.5, 20, 0.7)} f={C.tief} />
      {patina && <Abplatzung x={18} y={-41.6} b={7} h={5} saat={6} s={BLOCK} bs={3.8} hs={1.8} />}
      <Klima x={22} y={-49.4} auf={G.grund} spur={3} />
      {/* Eckpfeiler und Mittelpfeiler in hellem Putz */}
      {[-40, 11, 36.6].map((x) => (
        <g key={x}>
          <Wurf d={wurf(x, -75, 3.4, 35, 1.8, -40)} auf={G.grund} />
          <Fl d={re(x, -75, 3.4, 35)} f={C.grund} />
          <Fl d={re(x, -75, 0.8, 35)} f={C.schatten} />
          <Fl d={re(x + 2.8, -75, 0.6, 35)} f={C.kante} />
        </g>
      ))}
      {/* Schatten der Dachplatte, dann die Platte selbst mit aufgemalter Kante */}
      <Wurf d={re(-40, -74, 80, 5)} auf={G.grund} o={0.42} />
      <Balken x={-42.4} y={-77.4} b={84.8} h={4} t={1.6} s={BETON} auf={G.grund} links={-40} rechts={40} />
      <Fl d={re(-41.6, -76.1, 83.2, 1.2)} f={B.licht} />

      {/* ======== Laden ======== */}
      <Fl d={re(-40, -41, 80, 41)} f={B.grund} />
      <Fl d={re(-40, -41, 1, 41)} f={B.schatten} />
      {/* Ladenöffnung */}
      <Laibung x={-35} y={-34} b={42} h={23} t={2} s={B} />
      <Fl d={re(-33, -32, 40, 21)} f={INNEN_W} />
      <Fl d={re(-33, -28, 40, 17)} f={SCHEIN} o={0.3} />
      <Regal x={-33} y={-25} b={40} saat={7} />
      <Regal x={-33} y={-18.4} b={15} saat={18} />
      <Regal x={-4.4} y={-18.4} b={11.4} saat={25} />
      {/* Verkäuferin hinter der Theke */}
      <Fl d="M-16.6 -11v-5q0.4 -3.6 4.2 -3.8h2.6q3.8 0.2 4.2 3.8v5z" f={ton(P.ocker.licht, 0, 1.05)} />
      <Fl d="M-16.6 -11v-5q0.4 -3.6 4.2 -3.8q-1.8 2 -1.8 5v3.8z" f={P.ocker.schatten} />
      <circle cx="-11" cy="-22.6" r="3" fill="#a36a46" />
      <path d="M-14.4 -21.4q-0.6 -5 3.4 -5t3.6 4q-2 -1.8 -5 -1.6q-0.6 1.8 -2 2.6z" fill="#2a2320" />
      {/* Tütchen hängen in Streifen von der Decke */}
      {[
        [-31.6, 5, P.rot.licht, P.rot.grund],
        [-28.6, 4, P.ocker.licht, P.ocker.grund],
        [-25.6, 6, P.gruen.licht, P.gruen.grund],
        [-21, 4, N.weiss, P.blau.licht],
        [-1.6, 5, P.blau.licht, P.blau.grund],
        [1.4, 4, P.ocker.licht, P.rot.licht],
        [4.2, 5, P.petrol.licht, P.petrol.grund],
      ].map(([x, n, f, g], k) => (
        <g key={k}>
          <Fl d={reihe(n as number, (i) => re(x as number, -32 + i * 2.3, 2.2, 2)).join('')} f={f as string} />
          <Fl d={reihe(n as number, (i) => re(x as number, -31.2 + i * 2.3, 2.2, 0.7)).join('')} f={g as string} />
        </g>
      ))}
      <GlasSchatten x={-33} y={-32} b={40} h={21} t={3} />
      {/* Drahtgitter mit Durchreiche */}
      <Li d={reihe(17, (i) => { const x = -30.8 + i * 2.4; const hatch = x > -17.4 && x < -4.6; return `M${z(x)} -32v${hatch ? 5.4 : 21}` }).join('') + 'M-33 -29.4H7M-33 -26.6H7M-33 -21.4h15.6M-4.6 -21.4H7M-33 -16.2h15.6M-4.6 -16.2H7'} f={BLECH.kante} b={0.36} o={0.75} />
      <Li d="M-17.6 -11V-26.6h13.2V-11" f={C.kante} b={0.9} />
      <Fl d={re(-14.2, -34, 0.9, 7.4) + re(-33.4, -32, 0.8, 21)} f={BLECH.licht} />
      {/* Theke mit Gläsern, Sockel mit handgemaltem Streifen */}
      <Fl d="M-32 -11v-4.4h3.6v4.4zM-27.4 -11v-3.6h3.4v3.6z" f={N.glas} />
      <Fl d="M-31.6 -11v-2.8h2.8v2.8z" f={P.rot.licht} />
      <Fl d="M-27 -11v-2h2.6v2z" f={P.ocker.licht} />
      <Fl d="M-32.4 -16.2h4.4v1h-4.4zM-27.8 -15.4h4.2v1h-4.2z" f={P.rot.grund} />
      <Balken x={-37} y={-11.4} b={46} h={2.2} t={4} s={HOLZ} auf={B.grund} links={-40} />
      <Fl d={re(-40, -3.4, 51, 3.4)} f={B.tief} />
      {/* Tor zur Treppe: geschweißtes Blechtor mit Strahlenmuster */}
      <Laibung x={14} y={-35} b={23} h={35} t={1.8} s={B} />
      <Fl d={re(15.8, -33.2, 20.6, 33.2)} f={TOR.grund} />
      <Fl d={re(15.8, -33.2, 20.6, 5.2)} f={INNEN} />
      <Li d={reihe(9, (i) => `M${17.6 + i * 2.2} -33.2v5.2`).join('')} f={TOR.licht} b={0.6} />
      {[15.8, 26.3].map((x) => (
        <g key={x}>
          <Fl d={re(x + 0.8, -27, 8.6, 16.4) + re(x + 0.8, -9.6, 8.6, 5.4)} f={TOR.schatten} />
          <Fl d={re(x + 1.3, -26.4, 8.1, 15.8) + re(x + 1.3, -9, 8.1, 4.8)} f={ton(TOR.grund, 0.025)} />
          <Li d={reihe(5, (i) => `M${x === 15.8 ? x + 9.2 : x + 1} -18.6L${z(x === 15.8 ? x + 1.4 : x + 9)} ${z(-26 + i * 3.7)}`).join('')} f={TOR.kante} b={0.6} />
        </g>
      ))}
      <Fl d={re(25.6, -33.2, 0.8, 33.2)} f={TOR.dunkel} />
      <circle cx="26" cy="-18.6" r="2.3" fill={TOR.kante} />
      <circle cx="26" cy="-18.6" r="1.4" fill={TOR.grund} />
      <Fl d={reihe(8, (i) => re(17 + i * 2.4, -3.4, 1, 2.6)).join('')} f={TOR.dunkel} />
      <GlasSchatten x={15.8} y={-33.2} b={20.6} h={33.2} t={2.6} />
      {/* Stromzähler und Kabel am Mittelpfeiler */}
      <Li d="M10.4 -42v9M11.6 -42q0.6 4 -0.6 9M10 -26v13" f={EISEN.grund} b={0.5} />
      <Balken x={8.6} y={-33} b={4} h={5.4} t={2} s={BLECH} auf={B.grund} />
      <circle cx="10.6" cy="-30.6" r="1.3" fill={N.weiss} />

      {/* ======== Balkon mit Ladenschild davor ======== */}
      <Wurf d={'M-40 -41H13V-31.4L9 -28.6H-40z'} auf={B.grund} o={0.5} />
      <Wurf d={re(13, -41, 27, 3.6)} auf={B.grund} o={0.4} />
      {/* Pflanzen hinter der Brüstung */}
      <Topf x={-35.6} y={-49.6} g={1.05} saat={41} bluete={P.rot.licht} />
      <Topf x={-10} y={-49.6} g={1} art="schwert" saat={44} />
      <Topf x={4.4} y={-49.6} g={1.1} saat={47} bluete={N.weiss} />
      <Fl d={re(-43, -54, 56, 10)} f={ton(G.tief, -0.04)} o={0.55} />
      <Baluster x={-39.6} y={-52.2} b={24.6} h={7.6} s={C} />
      <Baluster x={-11.4} y={-52.2} b={21.6} h={7.6} s={C} />
      {[-43, -15, 10.2].map((x) => (
        <Balken key={x} x={x} y={-52.6} b={3.4} h={8.6} t={0} s={C} auf={G.grund} />
      ))}
      <Balken x={-44} y={-54.4} b={58.4} h={2} t={1.4} s={C} auf={ton(C.schatten, 0)} unten={-44} />
      <Fl d={re(-43.6, -44.6, 57.6, 3.8)} f={BETON.grund} />
      <Fl d={re(-43.6, -44.6, 57.6, 0.8)} f={BETON.kante} />
      {/* Tuch über der Brüstung */}
      <Fl d="M-31 -54.8h9.4v8.6q-1 0.8 -2.2 0t-2.4 0t-2.4 0t-2.4 0z" f={P.petrol.licht} />
      <Fl d="M-31 -54.8h1.6v8.8q-0.8 0.4 -1.6 0.2zM-29.4 -52h7.8v1.2h-7.8zM-29.4 -49h7.8v1.2h-7.8z" f={P.petrol.grund} />
      <Fl d="M-31 -55h9.4v1h-9.4z" f={ton(P.petrol.licht, 0.1)} />
      {/* Ladenschild */}
      <Balken x={-42} y={-42.4} b={52} h={9.6} t={0} s={stufen(ton(P.creme.grund, 0.045, 0.6))} auf={B.grund} />
      <Fl d={re(-41.2, -41.4, 2.6, 7.6) + re(6.4, -41.4, 2.6, 7.6)} f={P.rot.grund} />
      <Fl d={re(-38.2, -41.4, 0.9, 7.6) + re(5.1, -41.4, 0.9, 7.6)} f={P.ocker.licht} />
      <Text x={-16} y={-35.3} g={6.2} f={P.rot.grund} t="Nene's Store" />
      {/* Plane auf Bambusstangen über der Bank */}
      <Wurf d="M-34 -26.8L-19 -26.8V-24L-36 -24z" auf={B.grund} o={0.3} />
      <Li d="M-45 -27.6V0M-20.4 -27.6V0" f={BAMBUS.grund} b={1.5} />
      <Li d="M-44.6 -27.6V0M-20 -27.6V0" f={BAMBUS.kante} b={0.5} />
      <Fl d={reihe(4, (i) => re(-45.9, -22 + i * 6, 1.8, 0.6) + re(-21.3, -20 + i * 6, 1.8, 0.6)).join('')} f={BAMBUS.tief} />
      <path d="M-41 -33.4H-20.6L-18.6 -27.4q-3.4 1.4 -7 0.2t-7 0.2t-7 0t-7.2 0.4z" fill={P.gruen.licht} />
      <Fl d={reihe(3, (i) => `M${z(-37.6 + i * 6.8)} -33.4h3.4l${z(-1 + i * 0.9)} 6.2q-1.8 0.7 -3.8 0.2z`).join('')} f={C.licht} />
      <Fl d="M-46.8 -26.6q3.6 -1.4 7.2 -0.4t7 0t7 -0.2t7 -0.2l0.2 1.2q-3.6 1.4 -7.2 0.2t-7 0.2t-7 0t-7.4 0.4z" f={P.gruen.schatten} />
      <Fl d={re(-41, -33.6, 20.6, 0.7)} f={ton(P.gruen.licht, 0.1)} />
      {/* Bank, Getränkekisten, Wasserkanister, Töpfe */}
      <Fl d="M-42 -7.4h17v1.6h-17z" f={HOLZ.kante} />
      <Fl d="M-42 -5.8h17v0.9h-17zM-40.4 -4.9h1.6v4.9h-1.6zM-28.6 -4.9h1.6v4.9h-1.6z" f={HOLZ.schatten} />
      <Fl d={res([[-15, -5.4, 9.6, 5.4], [-14.4, -10.6, 9.6, 5]])} f={P.rot.grund} />
      <Fl d={res([[-15, -5.4, 1.4, 5.4], [-14.4, -10.6, 1.4, 5], [-13, -3.6, 2.6, 1.4], [-9.6, -3.6, 2.6, 1.4], [-12.4, -8.8, 2.6, 1.4], [-9, -8.8, 2.6, 1.4]])} f={P.rot.schatten} />
      <Fl d={res([[-15, -5.4, 9.6, 0.7], [-14.4, -10.6, 9.6, 0.7]])} f={P.rot.licht} />
      <Fl d={reihe(4, (i) => re(-13.6 + i * 2.2, -13, 1.1, 2.4)).join('')} f={ton(P.gruen.schatten, -0.02)} />
      {[0, 6.2].map((x) => (
        <g key={x}>
          <path d={`M${x} 0v-7.4q0.2 -1.6 1.8 -1.8v-1.6h2v1.6q1.6 0.2 1.8 1.8V0z`} fill={ton(P.blau.licht, 0.12, 0.8)} />
          <path d={`M${x} 0v-7.4q0.2 -1.6 1.8 -1.8v9.2z`} fill={P.blau.licht} />
          <Fl d={re(x + 1.6, -11.6, 2.4, 1.2) + re(x, -4.6, 5.6, 0.5)} f={P.blau.grund} />
        </g>
      ))}
      <Topf x={39} y={0} g={1.25} art="schwert" saat={51} f={C.schatten} />
      <Topf x={44} y={0} g={0.95} saat={54} bluete={P.rot.licht} />
      {patina && (
        <>
          <Fahnen l={[[-37, -73.4, 2.6, 13], [14.8, -73.4, 1.8, 16], [31, -51, 2.6, 8], [38, -73.4, 1.4, 12]]} auf={G.grund} />
          <Fahnen l={[[37.8, -37, 1.6, 13]]} auf={B.grund} />
          <Fahnen l={[[-30, -73.6, 3, 2.6], [2, -73.6, 2, 2.2]]} auf={BETON.grund} o={0.5} />
          <Fl d={re(27.4, -13, 8, 0.7) + re(17, -12.2, 3, 0.7)} f={ton(P.terra.grund, 0, 1)} o={0.55} />
        </>
      )}
    </g>
  )
}
