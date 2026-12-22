// Art-déco-Geschäftshaus: zweifarbig, Pilaster mit hellen Einlagen, Stufengiebel mit Name und Jahreszahl,
// geschwungene Brüstung, Reliefs, dünnes Betonvordach an Zugstangen. Vorbilder: Geschäftshäuser an der Calle Real.
// Eigener Entwurf, erfundener Name.
import { mische, N, P, ton } from '../farben'
import { Balken, blatt, BLECH, EISEN, Fahnen, Fl, Fuss, GlasSchatten, GRUEN, HOLZ, INNEN, INNEN_W, Laibung, LAMPE, Li, re, reihe, res, SCHEIN, Spiegel, Steine, stufen, Text, Topf, Vorhang, Wurf, wurf, z, type Feld } from './teile'

const M = stufen(mische(P.petrol.licht, P.creme.grund, 0.34)) // Wand
const C = stufen(ton(P.creme.grund, 0.03, 0.7)) // heller Zierputz
const PF = stufen(mische(P.petrol.grund, P.creme.grund, 0.16)) // Pilaster, etwas kräftiger
const ROT = stufen(P.rot.grund)

/* Maße: b 92 (x -46…46). Erdgeschoss y -42…0, Obergeschoss -84…-48, Brüstung bis -96, Giebel bis -124 */

/** Pilaster mit heller Einlage und Zickzack; ragt weiter vor, darum sitzt der Schatten höher */
function Pilaster({ x, y, b, h, zacken, unten }: { x: number; y: number; b: number; h: number; zacken?: boolean; unten?: number }) {
  return (
    <g>
      <Wurf d={wurf(x, y, b, h, 3.4, -46, unten)} auf={M.grund} />
      <Fl d={re(x, y, b, h)} f={PF.grund} />
      <Fl d={re(x, y, 0.9, h)} f={PF.schatten} />
      <Fl d={re(x + b - 0.8, y, 0.8, h)} f={PF.kante} />
      <Fl d={re(x + b * 0.3, y + 3, b * 0.4, h - 6)} f={PF.tief} />
      <Fl d={re(x + b * 0.3 + 0.5, y + 3.6, b * 0.4 - 0.5, h - 6.6)} f={C.grund} />
      <Fl d={re(x + b * 0.7 - 0.5, y + 3.6, 0.5, h - 6.6)} f={C.kante} />
      {zacken && (
        <Fl
          d={reihe(5, (i) => {
            const [l, r, c, w] = [x + b * 0.3 + 0.5, x + b * 0.7, y + 4.4 + i * 2.2, 1]
            return `M${z(l)} ${z(c + 1.4)}L${z((l + r) / 2)} ${z(c)}L${z(r)} ${z(c + 1.4)}v${w}L${z((l + r) / 2)} ${z(c + w)}L${z(l)} ${z(c + 1.4 + w)}z`
          }).join('')}
          f={PF.grund}
        />
      )}
    </g>
  )
}

/** Relieffeld: Rahmen, vertiefter Grund, Fächer aus Blättern */
function Relief({ x, y, b, h, art }: { x: number; y: number; b: number; h: number; art: 'faecher' | 'ranke' }) {
  const [mx, my] = [x + b / 2, y + h / 2]
  const motiv =
    art === 'faecher'
      ? [-72, -48, -24, 0, 24, 48, 72].map((w) => [mx, y + h - 0.9, w, h * (1.35 - Math.abs(w) / 130) * 0.72] as const)
      : reihe(4, (i) => [-1, 1].map((v) => [mx + v * (0.6 + i * b * 0.115), my + (i % 2 ? 0.9 : -0.3), v * (i % 2 ? 118 : 62), h * 0.42] as const)).flat()
  return (
    <g>
      <Fl d={re(x, y, b, h)} f={C.grund} />
      <Fl d={re(x, y, b, 0.6) + re(x, y, 0.6, h)} f={C.tief} />
      <Fl d={re(x, y + h - 0.6, b, 0.6) + re(x + b - 0.6, y, 0.6, h)} f={C.kante} />
      <Fl d={motiv.map(([a, c, w, l]) => blatt(a - 0.45, c + 0.6, w, l, h * 0.13)).join('')} f={C.tief} />
      <Fl d={motiv.map(([a, c, w, l]) => blatt(a, c, w, l, h * 0.13)).join('')} f={C.kante} />
      <circle cx={mx} cy={art === 'faecher' ? y + h - 1.2 : my} r={h * 0.13} fill={C.schatten} />
    </g>
  )
}

/** Stahlfenster mit vielen Scheiben; ein Feld ist nach außen gekippt */
function Stahlfenster({ x, y, b, h, nx, ny, kipp, innen }: { x: number; y: number; b: number; h: number; nx: number; ny: number; kipp?: [number, number]; innen?: 'vorhang' | 'licht' | 'jalousie' }) {
  const t = 1.7
  const [ix, iy, ib, ih] = [x + t, y + t, b - t - 0.5, h - t]
  const [cb, ch] = [ib / nx, ih / ny]
  const zelle = (c: number, r: number): Feld => [ix + c * cb, iy + r * ch, cb, ch]
  const glas = ton(N.dunkel, 0.13, 0.9)
  return (
    <g>
      <Laibung x={x} y={y} b={b} h={h} t={t} s={M} />
      <Fl d={re(ix, iy, ib, ih)} f={glas} />
      <Fl d={res([zelle(0, 1), zelle(nx - 1, 0), zelle(1, ny - 1)])} f={ton(glas, 0.05)} />
      {innen === 'licht' && (
        <>
          <Fl d={re(ix, iy, ib, ih)} f={INNEN_W} />
          <Fl d={re(ix, iy + ih * 0.3, ib, ih * 0.7)} f={SCHEIN} o={0.55} />
          <Fl d={re(ix + ib * 0.4, iy, 0.5, ih * 0.26) + `M${z(ix + ib * 0.4 - 2)} ${z(iy + ih * 0.26 + 1.6)}h4.6l-1.4 -1.8h-1.8z`} f={LAMPE} />
        </>
      )}
      {innen === 'vorhang' && (
        <>
          <Vorhang x={ix} y={iy} b={ib * 0.34} h={ih * 0.92} f={ton(P.ocker.licht, 0, 0.8)} />
          <Vorhang x={ix + ib * 0.74} y={iy} b={ib * 0.26} h={ih * 0.92} f={ton(P.ocker.licht, 0, 0.8)} />
        </>
      )}
      {innen === 'jalousie' && <Fl d={reihe(9, (i) => re(ix, iy + i * 1.4, ib, 0.8)).join('')} f={C.schatten} o={0.8} />}
      <Spiegel x={ix} y={iy} b={ib} h={ih} o={0.2} />
      <GlasSchatten x={ix} y={iy} b={ib} h={ih} t={2.2} />
      <Fl d={reihe(nx + 1, (i) => re(ix + i * cb - 0.25, iy, 0.5, ih)).join('') + reihe(ny + 1, (i) => re(ix, iy + i * ch - 0.25, ib, 0.5)).join('')} f={EISEN.grund} />
      <Fl d={reihe(nx, (i) => re(ix + i * cb + 0.2, iy + ch, cb - 0.4, 0.25)).join('')} f={EISEN.kante} />
      {kipp && (
        <g>
          <Fl d={re(ix + kipp[0] * cb, iy + kipp[1] * ch, cb * 2, ch)} f={INNEN} />
          <Fl d={`M${z(ix + kipp[0] * cb)} ${z(iy + kipp[1] * ch)}h${z(cb * 2)}l0.7 ${z(ch * 0.62)}h${z(-cb * 2 - 1.4)}z`} f={N.glasS} />
          <Li d={`M${z(ix + kipp[0] * cb)} ${z(iy + kipp[1] * ch)}h${z(cb * 2)}l0.7 ${z(ch * 0.62)}h${z(-cb * 2 - 1.4)}zM${z(ix + (kipp[0] + 1) * cb)} ${z(iy + kipp[1] * ch)}v${z(ch * 0.62)}`} f={EISEN.licht} b={0.5} />
        </g>
      )}
      <Balken x={x - 1.6} y={y + h} b={b + 3.2} h={1.8} t={2.4} s={C} auf={M.grund} />
    </g>
  )
}

export function ArtDeco({ patina = true }: { patina?: boolean }) {
  return (
    <g>
      <Fuss x={-46} b={92} auf={M.grund} />
      {/* Hinteres Dach, gerade noch über der Brüstung zu sehen */}
      <Fl d="M-40 -92L-30 -101H34L42 -92z" f={BLECH.schatten} />
      <Fl d={reihe(13, (i) => re(-28 + i * 4.8, -100.6, 1, 9)).join('') + re(-30.6, -101.6, 65, 1.2)} f={BLECH.grund} />
      {/* ---- Wand ---- */}
      <Fl d={re(-46, -88, 92, 88)} f={M.grund} />
      <Fl d={re(-46, -88, 1, 88)} f={M.schatten} />
      <Fl d={re(45.2, -88, 0.8, 88)} f={M.kante} />

      {/* ---- Erdgeschoss: links Schaufenster, Mitte Durchgang, rechts Rollladen ---- */}
      {/* Schaufenster der Schneiderei */}
      <Laibung x={-39.6} y={-33} b={23} h={24} t={2} s={M} />
      <Fl d={re(-37.6, -31, 20.4, 22)} f={INNEN_W} />
      <Fl d={re(-37.6, -27, 20.4, 18)} f={SCHEIN} o={0.4} />
      {/* Regal mit Stoffballen */}
      <Fl d={re(-37.6, -25.4, 9, 0.7) + re(-37.6, -20.2, 9, 0.7)} f={HOLZ.licht} />
      <Fl d={res([[-37, -28.8, 1.9, 3.4], [-31.6, -28.2, 1.9, 2.8], [-35, -23.6, 1.9, 3.4]])} f={P.rot.licht} />
      <Fl d={res([[-34.9, -28.4, 3, 3], [-37.2, -23.2, 2, 3], [-31, -23.6, 1.6, 3.4]])} f={P.ocker.licht} />
      <Fl d={res([[-32.9, -23, 1.7, 2.8], [-29.6, -28.6, 0.9, 3.2]])} f={P.blau.licht} />
      {/* zwei Schneiderpuppen: helles Hemd mit Stickerei, rotes Kleid */}
      <Fl d="M-25.4 -9v-6h0.9v6zM-20.2 -9v-3h0.9v3z" f={HOLZ.licht} />
      <Fl d="M-27.6 -23.6l1.8 -1.2h1.8l1.8 1.2l0.5 3l-1.2 0.3l-0.2 6h-3.6l-0.2 -6l-1.2 -0.3z" f={C.kante} />
      <Fl d="M-25.2 -23.8h0.6v9.4h-0.6z" f={C.tief} />
      <Fl d="M-21.6 -23.8h3.6l-0.5 4.2l2 8.2h-6.6l2 -8.2z" f={ROT.licht} />
      <Fl d="M-21.6 -23.8h1.3l-0.2 4.2l-1.2 8.2h-1.4l2 -8.2z" f={ROT.schatten} />
      <circle cx={-24.9} cy={-26.2} r="1" fill={HOLZ.kante} />
      <circle cx={-19.8} cy={-25.4} r="1" fill={HOLZ.kante} />
      <Spiegel x={-37.6} y={-31} b={20.4} h={22} o={0.22} />
      <GlasSchatten x={-37.6} y={-31} b={20.4} h={22} t={3} />
      <Fl d={re(-37.6, -31, 0.8, 22) + re(-28, -31, 0.7, 22) + re(-17.8, -31, 0.7, 22) + re(-37.6, -9.8, 20.4, 0.8)} f={HOLZ.grund} />
      <Balken x={-41} y={-9} b={25.6} h={1.8} t={2.2} s={C} auf={M.grund} />
      {/* Fliesensockel */}
      <Fl d={re(-39.6, -6.6, 23, 6.6)} f={PF.schatten} />
      <Steine felder={[[-39.6, -6.4, 23, 6]]} saat={6} s={PF} bs={3.3} hs={2} dichte={0.9} />

      {/* Durchgang mit Scherengitter, Treppe und Lampe */}
      <Laibung x={-10} y={-35} b={20} h={35} t={2.6} s={M} />
      <Fl d={re(-7.4, -32.4, 15, 32.4)} f={INNEN_W} />
      <Fl d="M-7.4 0V-3h9v-2.6h1.6v-2.6h1.5v-2.6h1.4v-2.6h1.5V0z" f={ton(HOLZ.schatten, -0.02, 0.6)} />
      <Fl d="M-7.4 -3.6h9v0.7h-9zM1.6 -6.2h1.6v0.6h-1.6zM3.2 -8.8h1.5v0.6h-1.5zM4.7 -11.4h1.4v0.6h-1.4z" f={C.schatten} />
      <circle cx="0" cy="-25.6" r="5" fill={SCHEIN} opacity="0.5" />
      <Fl d="M-0.25 -32.4h0.5v4h-0.5zM-2 -26.4a2 2 0 0 1 4 0z" f={LAMPE} />
      <Li d={reihe(4, (i) => `M${z(3 + i * 1.3)} -32.4V0`).join('') + reihe(5, (i) => `M3 ${-30 + i * 6}l4 5.4M7 ${-30 + i * 6}l-4 5.4`).join('')} f={BLECH.grund} b={0.42} />
      <GlasSchatten x={-7.4} y={-32.4} b={15} h={32.4} t={4} />
      <Fl d={re(-10.6, -1.6, 21.2, 1.6)} f={C.schatten} />
      <Fl d={re(-10.6, -1.6, 21.2, 0.6)} f={C.kante} />

      {/* Barbier rechts: Rollladen halb oben, dahinter Spiegel und Stuhl */}
      <Laibung x={16.6} y={-33} b={23} h={33} t={2} s={M} />
      <Fl d={re(18.6, -31, 20.4, 31)} f={ton(P.petrol.licht, -0.14, 0.7)} />
      <Fl d={re(18.6, -4, 20.4, 4)} f={ton(P.petrol.grund, -0.12, 0.6)} />
      <Fl d={re(20.4, -20.6, 6.6, 8.6) + re(30, -20.6, 6.6, 8.6)} f={HOLZ.licht} />
      <Fl d={re(21, -20, 5.4, 7.4) + re(30.6, -20, 5.4, 7.4)} f={N.glas} />
      <Fl d="M22 -12.6l2.6 -7.4h1.4l-2.6 7.4zM31.6 -12.6l2.6 -7.4h1.4l-2.6 7.4z" f={N.weiss} o={0.7} />
      <Fl d={re(19.4, -11.6, 18.6, 1)} f={C.grund} />
      {/* Friseurstuhl von der Seite: Kopfstütze, Lehne, Sitz, Armlehne, Fuß */}
      <Fl d="M27.6 -6h2v4.4h-2zM25.2 -1.8h7v1.2h-7zM33.4 -6.4h1l1 3.8h2v1h-2.8z" f={BLECH.licht} />
      <Fl d="M23.6 -18.4h2.4l0.4 2.2h-2.4zM24.2 -15.6h2.6l1.8 7h5.4v2.8h-7.4z" f={ROT.grund} />
      <Fl d="M23.6 -18.4h0.9l0.4 2.2h-0.9zM24.2 -15.6h1l2.4 9.8h-1zM27 -6.6h7v0.8h-7z" f={ROT.tief} />
      <Fl d="M27.4 -11.8h5v1h-5z" f={BLECH.kante} />
      <Fl d={re(18.6, -31, 20.4, 7.6)} f={BLECH.grund} />
      <Fl d={reihe(5, (i) => re(18.6, -30 + i * 1.5, 20.4, 0.6)).join('')} f={BLECH.schatten} />
      <Fl d={reihe(5, (i) => re(18.6, -30.5 + i * 1.5, 20.4, 0.4)).join('')} f={BLECH.kante} />
      <Fl d={re(18.6, -23.8, 20.4, 1.1)} f={BLECH.tief} />
      <Fl d={re(18.6, -22.7, 20.4, 3)} f={INNEN} o={0.38} />
      <GlasSchatten x={18.6} y={-31} b={20.4} h={31} t={2.4} />
      {/* Drehsäule des Barbiers */}
      <Wurf d={wurf(41, -26, 2.6, 9, 3)} auf={M.grund} />
      <Fl d={re(41, -26, 2.6, 9)} f={N.weiss} />
      <Fl d={reihe(3, (i) => `M41 ${-23.4 + i * 3}l2.6 -1.8v1.4l-2.6 1.8z`).join('')} f={ROT.grund} />
      <Fl d={re(40.6, -27.2, 3.4, 1.4) + re(40.6, -17.2, 3.4, 1.4)} f={EISEN.licht} />

      {/* untere Pilaster */}
      <Pilaster x={-46} y={-40} b={5.4} h={40} />
      <Pilaster x={-15.8} y={-40} b={5} h={40} />
      <Pilaster x={10.8} y={-40} b={5} h={40} />

      {/* ---- Betonvordach: drei Rippen, abgerundete Enden ---- */}
      <Wurf d={'M-46 -41H46L42.4 -34H15.4V-32H10.4V-34H-10.8V-32H-15.8V-34H-40.6V-32H-46z'} auf={M.grund} o={0.44} />
      <Wurf d={'M-46 -41H46L44.6 -38.2H-46z'} auf={M.grund} o={0.4} />
      <path d="M-50 -47.6H50a2 3.2 0 0 1 0 6.4H-50a2 3.2 0 0 1 0 -6.4z" fill={C.grund} />
      <Fl d={re(-50.6, -47.6, 101.4, 1)} f={C.kante} />
      <Fl d={re(-51.6, -45.2, 103.2, 0.6) + re(-51.6, -43.4, 103.2, 0.6)} f={C.schatten} />
      <Fl d="M-51 -42.4H51.2a2 2 0 0 1 -1.2 1.2H-50a2 2 0 0 1 -1 -1.2z" f={C.tief} />
      {/* Namensschild der Schneiderei, hängt unter dem Vordach */}
      <Li d="M-36 -41.4v2.4M-20.6 -41.4v2.4" f={EISEN.grund} b={0.6} />
      <Balken x={-39} y={-40} b={21.6} h={6.8} t={2} s={ROT} auf={M.grund} />
      <Text x={-28.2} y={-34.7} g={5.8} f={C.kante} t="Tailor" />

      {/* ---- Obergeschoss ---- */}
      <Fl d={re(-46, -52.4, 92, 4.6)} f={M.licht} />
      <Fl d={re(-46, -52.8, 92, 0.6)} f={M.kante} />
      <Stahlfenster x={-38.6} y={-76} b={20} h={19} nx={4} ny={4} innen="vorhang" kipp={[1, 2]} />
      <Stahlfenster x={18.6} y={-76} b={20} h={19} nx={4} ny={4} innen="licht" />
      <Relief x={-38.6} y={-83.4} b={20} h={5.6} art="ranke" />
      <Relief x={18.6} y={-83.4} b={20} h={5.6} art="ranke" />
      {/* Mitte: hohes Fenster mit kleinem Balkon */}
      <Stahlfenster x={-8} y={-79} b={16} h={27} nx={4} ny={5} innen="jalousie" />

      {/* Zierpilaster der Mitte und Außenkanten */}
      <Pilaster x={-46} y={-88} b={5.4} h={40} unten={-47.6} />
      <Pilaster x={-16.4} y={-88} b={6.4} h={40} zacken unten={-47.6} />
      <Pilaster x={10} y={-88} b={6.4} h={40} zacken unten={-47.6} />
      <Pilaster x={40.6} y={-88} b={5.4} h={40} unten={-47.6} />
      {/* Kapitelle */}
      {[-46.6, -17, 9.4, 40].map((x, i) => (
        <g key={x}>
          <Balken x={x} y={-88} b={i % 3 ? 7.6 : 6.6} h={4.4} t={1.8} s={C} auf={PF.grund} links={-46} rechts={46} />
          <Fl d={reihe(3, (k) => `M${z(x + 1.4 + k * (i % 3 ? 2.3 : 2))} -84.9a0.8 0.8 0 1 1 0.02 0z`).join('')} f={C.tief} />
        </g>
      ))}
      {/* Balkon: gerundete Betonbrüstung mit Schlitzen und Pflanzen */}
      <Wurf d={wurf(-11, -58, 22, 8.4, 7, -46, -47.6)} auf={M.grund} />
      <Topf x={-7} y={-57} g={0.95} saat={4} bluete={P.rot.licht} f={HOLZ.licht} />
      <Topf x={5.6} y={-57} g={0.9} saat={12} art="haengend" f={HOLZ.licht} />
      <path d="M-11 -58.4h22v5.4q-1 3.4 -5 3.6h-12q-4 -0.2 -5 -3.6z" fill={C.grund} />
      <Fl d="M-11 -53h22q-1 3.4 -5 3.6h-12q-4 -0.2 -5 -3.6z" f={C.schatten} />
      <Fl d="M-9.4 -50.8h18.6q-1.4 1.3 -3.2 1.4h-12q-2 -0.1 -3.4 -1.4z" f={C.tief} />
      <Fl d={reihe(7, (i) => re(-8.4 + i * 2.5, -56.2, 1.2, 2.6)).join('')} f={C.tief} />
      <Fl d={re(-11.8, -59.4, 23.6, 1.3)} f={C.kante} />
      <Fl d={re(-11.8, -58.1, 23.6, 0.5)} f={C.tief} />

      {/* ---- Gesims und geschwungene Brüstung ---- */}
      <path d={`M-46 -88V-95${reihe(4, () => 'q3.6 -3.4 7.2 0').join('')}V-88z`} fill={C.grund} />
      <path d={`M17.2 -88V-95${reihe(4, () => 'q3.6 -3.4 7.2 0').join('')}V-88z`} fill={C.grund} />
      <Fl d={[-46, 17.2].map((x) => reihe(8, (i) => re(x + 1 + i * 3.6, -93.6, 1.8, 1.8) + re(x + 2.8 + i * 3.4, -90.8, 1.8, 1.5)).join('')).join('')} f={C.schatten} />
      <Fl d={[-46, 17.2].map((x) => reihe(8, (i) => re(x + 1.5 + i * 3.6, -93.1, 1.3, 1.3)).join('')).join('')} f={C.kante} />
      <Li d={`M-46 -95${reihe(4, () => 'q3.6 -3.4 7.2 0').join('')}M17.2 -95${reihe(4, () => 'q3.6 -3.4 7.2 0').join('')}`} f={PF.grund} b={1.7} />
      <Li d={`M-46 -95.7${reihe(4, () => 'q3.6 -3.4 7.2 0').join('')}M17.2 -95.7${reihe(4, () => 'q3.6 -3.4 7.2 0').join('')}`} f={PF.kante} b={0.55} />

      {/* ---- Stufengiebel ---- */}
      <Fl d="M-20.4 -88h-3.4V-94.4l3.4 -2.4zM20.4 -88" f={C.tief} o={0.7} />
      <path d="M-14 -88V-109h3.4v-3.4h3.4v-3.4h3.2v-4h8v4h3.2v3.4h3.4v3.4h3.4V-88z" fill={PF.grund} />
      <Fl d="M-14 -109h3.4v-3.4h3.4v-3.4h3.2v-4h8v4h3.2v3.4h3.4v3.4h3.4v1h-4.2v-3.4h-3.4v-3.4h-3.2v-4h-6.4v4h-3.4v3.4h-3.4v3.4h-4z" f={PF.kante} />
      <Fl d="M-11.6 -90.6V-106h3.4v-3.4h3.2v-3.4h10v3.4h3.2v3.4h3.4v15.4z" f={PF.tief} />
      <Fl d="M-11 -90.6V-105.4h3.4v-3.4h3.2v-3.4h9.4v3.4h3.2v3.4h3.4v14.8z" f={C.grund} />
      <Fl d="M10.9 -105.4h0.7v14.8h-0.7zM4.3 -112.2h0.7v3.4h-0.7zM7.5 -108.8h0.7v3.4h-0.7z" f={C.kante} />
      <Fl d={reihe(9, (i) => blatt(0, -105.4, -80 + i * 20, 6 - Math.abs(i - 4) * 0.35, 0.8)).join('')} f={C.tief} />
      <Fl d={reihe(9, (i) => blatt(0.35, -105.8, -80 + i * 20, 5.7 - Math.abs(i - 4) * 0.35, 0.55)).join('')} f={C.kante} />
      <Text x={0.3} y={-97.4} g={6.9} f={PF.tief} t="LUNA" />
      <Text x={0.3} y={-91.4} g={5.6} f={PF.grund} t="1931" />
      {/* Türmchen links und rechts des Giebels */}
      {[-20.4, 14].map((x) => (
        <g key={x}>
          <Wurf d={wurf(x, -106, 6.4, 18, 3, x < 0 ? x : -46, -88)} auf={C.grund} o={0.4} />
          <Fl d={`M${x} -88V-106l1 -1.6h4.4l1 1.6V-88z`} f={PF.grund} />
          <Fl d={`M${x} -88V-106l1 -1.6h0.4V-88z`} f={PF.schatten} />
          <Fl d={re(x + 5.7, -106, 0.7, 18) + `M${x + 1} -108.4h4.4v1h-4.4z`} f={PF.kante} />
          <Fl d={re(x + 1.8, -100.6, 1, 11.4) + re(x + 3.8, -100.6, 1, 11.4)} f={C.grund} />
          <Fl d={`M${x + 0.9} -101.6l1.4 -3l1.4 3h-0.8l-0.6 -1.4l-0.6 1.4zM${x + 2.9} -101.6l1.4 -3l1.4 3h-0.8l-0.6 -1.4l-0.6 1.4z`} f={C.kante} />
        </g>
      ))}
      <Balken x={-46.8} y={-89.6} b={93.6} h={2.4} t={3} s={PF} auf={M.grund} links={-46} rechts={46} />
      {/* Fahnenstange */}
      <Li d="M0 -119.8v-7" f={BLECH.licht} b={0.7} />

      {/* Zugstangen des Vordachs */}
      <Li d="M-43.4 -60l-4 12.6M-13.2 -60l-3 12.6M13.2 -60l3 12.6M43.4 -60l4 12.6" f={EISEN.grund} b={0.6} />
      {patina && (
        <>
          <Fahnen l={[[-44, -87, 2.4, 13], [-18.4, -83, 1.5, 14], [39, -80, 1.5, 18], [22, -55, 1.8, 6], [-33, -55, 2, 5]]} auf={M.grund} o={0.34} />
          <Fahnen l={[[-30, -45, 2, 3.8], [8, -45, 1.6, 3.6], [33, -45, 2.4, 3.8], [-43, -93, 1.6, 4], [38, -93, 1.8, 4.6], [-9.8, -105, 1.4, 6]]} auf={C.grund} o={0.3} />
          <Fl d={reihe(5, (i) => blatt(-44.8 + i * 0.7, -95.6, -50 + i * 24, 3.4, 0.8)).join('')} f={GRUEN.grund} />
        </>
      )}
      {/* Vor dem Laden */}
      <Topf x={-42.8} y={0} g={1.2} art="schwert" saat={7} f={P.terra.licht} />
      <Topf x={43.4} y={0} g={1.1} saat={15} f={P.terra.grund} />
    </g>
  )
}
