// Der Jeepney, Hauptfigur der Szene. Seitenansicht, fährt nach rechts. Rollfläche y = 0, Räder bei x = -54 und 58.
// Die Klassen jeep-koerper, jeep-rad und jeep-leerlauf steuert die Szene (Wippen, Drehen, Leerlaufwölkchen).
import { mische, N, P, ton } from '../farben'
import { EISEN, Fl, HOLZ, INNEN, LAMPE, Li, re, reihe, stufen, Text, z, type Stufen } from '../bauten/teile'

const T = stufen(P.petrol.grund)
const R = stufen(P.rot.grund)
const O = stufen(P.ocker.grund)
const B = stufen(P.blau.grund)
const W = stufen(ton(P.creme.grund, 0.02, 0.8))
const CHROM: Stufen = { kante: '#fdfcf6', licht: '#dfe6e4', grund: '#b9c4c4', schatten: '#8b999c', tief: '#66767b', dunkel: '#46565c' }
const HAUT = ['#a4704e', '#8a5a3e', '#b98560']

/** Chromleiste: heller Himmel oben, dunkle Straße unten, dazwischen ein harter Horizont */
const Chrom = ({ x, y, b, h }: { x: number; y: number; b: number; h: number }) => (
  <>
    <Fl d={re(x, y, b, h)} f={CHROM.grund} />
    <Fl d={re(x, y, b, h * 0.32)} f={CHROM.kante} />
    <Fl d={re(x, y + h * 0.55, b, h * 0.2)} f={CHROM.tief} />
    <Fl d={re(x, y + h * 0.86, b, h * 0.14)} f={CHROM.schatten} />
  </>
)
/** Lange Namen („RUND UM ILOILO“) stehen auf dem Linienschild in zwei Zeilen statt klein in einer */
const zeilen = (t: string) => { const i = t.length > 12 ? t.lastIndexOf(' ') : -1; return i > 0 ? [t.slice(0, i), t.slice(i + 1)] : [t] }
const stern = (x: number, y: number, r: number) => reihe(10, (i) => { const w = -Math.PI / 2 + (i * Math.PI) / 5; const q = i % 2 ? r * 0.42 : r; return `${i ? 'L' : 'M'}${z(x + Math.cos(w) * q)} ${z(y + Math.sin(w) * q)}` }).join('') + 'z'

/** Kopf und Schultern im Fenster; blick 1 = nach vorn, 0 = mit dem Rücken zu uns */
function Gast({ x, y, hemd, saat, vorn }: { x: number; y: number; hemd: string; saat: number; vorn?: boolean }) {
  const h = stufen(hemd)
  const haut = HAUT[saat % 3]
  const haar = '#2b211d'
  return (
    <g>
      <path d={`M${x - 6.4} ${y}q0 -7.4 4.4 -8.4h4q4.4 1 4.4 8.4z`} fill={h.grund} />
      <path d={`M${x - 6.4} ${y}q0 -7.4 4.4 -8.4q-1.6 3 -1.6 8.4z`} fill={h.schatten} />
      <Fl d={re(x - 1.4, y - 10.4, 2.8, 3)} f={ton(haut, -0.07)} />
      <ellipse cx={x} cy={y - 13} rx="3.5" ry="3.9" fill={vorn ? haut : haar} />
      {vorn ? (
        <>
          <path d={`M${x - 3.7} ${y - 12.4}q-0.6 -5 3.6 -5.2q4 -0.2 3.8 3q-3.2 -1 -4.6 0.2q-0.6 2.4 -1.4 3.4z`} fill={haar} />
          <circle cx={x + 3.5} cy={y - 12.6} r="0.9" fill={haut} />
          <circle cx={x + 1.8} cy={y - 13} r="0.45" fill={haar} />
        </>
      ) : saat % 2 ? (
        <path d={`M${x - 3.5} ${y - 13}q-0.8 6 0.2 7.4h6.6q1 -1.4 0.2 -7.4z`} fill={haar} />
      ) : (
        <>
          <circle cx={x - 3.5} cy={y - 12.4} r="0.8" fill={haut} />
          <circle cx={x + 3.5} cy={y - 12.4} r="0.8" fill={haut} />
          <path d={`M${x + 1} ${y - 16.6}q2.4 0.8 2.4 3.6l-1 0q0 -2 -1.4 -3.6z`} fill="#4d3b32" />
        </>
      )}
    </g>
  )
}

/** Chrompferd auf der Haube */
const Pferd = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-5 0l0.6 -3.4l-1.4 -2.4l-2.4 1.4l0.4 -2.2l2.6 -1.4h5l2.2 -3.4l0.4 -1.6l0.8 1.2l2.4 1.2l-0.8 1.4l-1.6 -0.2l-1 3.2l0.6 1.6l2 0.8l-0.8 1l-2.6 -1l-1 -0.6h-3.6l-0.6 1.6l0.4 2.8z" fill={CHROM.grund} />
    <path d="M-4.6 -7.8h5l2.2 -3.4l0.6 0.4l-2 3.6l-5.6 0.6z" fill={CHROM.kante} />
    <path d="M-3 -4.6h4.6l0.6 0.6h-5z" fill={CHROM.tief} />
  </g>
)

function Rad({ cx }: { cx: number }) {
  const r = 13
  return (
    <g>
      <circle cx={cx} cy={-r} r={r} fill="#22302f" />
      <circle cx={cx} cy={-r} r={r - 1.6} fill="#2f3e3d" />
      <path d={`M${cx + 2} ${-r - r + 1.2}a11.8 11.8 0 0 1 9.4 7.4l-2 0.8a9.8 9.8 0 0 0 -7.8 -6.2z`} fill="#4a5a58" />
      <circle cx={cx} cy={-r} r={r - 3.8} fill={W.grund} />
      <circle cx={cx} cy={-r} r={r - 5} fill="#22302f" />
      <g className="jeep-rad" data-cx={cx} data-cy={-r}>
        <Fl d={reihe(12, (k) => { const w = (k * Math.PI) / 6; const p = (q: number, v: number) => `${z(cx + Math.cos(w + v) * q)} ${z(-r + Math.sin(w + v) * q)}`; return `M${p(r - 0.1, -0.05)}L${p(r - 0.1, 0.05)}L${p(r - 1.8, 0.05)}L${p(r - 1.8, -0.05)}z` }).join('')} f="#17211f" />
        <circle cx={cx} cy={-r} r="7.4" fill={CHROM.grund} />
        <Fl d={reihe(5, (k) => { const w = (k * Math.PI * 2) / 5 - Math.PI / 2; const [a, c] = [cx + Math.cos(w) * 5, -r + Math.sin(w) * 5]; return `M${z(a - 1.5)} ${z(c)}a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0z` }).join('')} f={CHROM.dunkel} />
        <Li d={reihe(5, (k) => { const w = (k * Math.PI * 2) / 5 - Math.PI / 2 + Math.PI / 5; return `M${cx} ${-r}L${z(cx + Math.cos(w) * 7)} ${z(-r + Math.sin(w) * 7)}` }).join('')} f={CHROM.licht} b={1.4} />
        <circle cx={cx} cy={-r} r="3" fill={R.grund} />
        <path d={stern(cx, -r, 2.6)} fill={O.licht} />
      </g>
      <path d={`M${cx - 1} ${-r - 7.2}a7.2 7.2 0 0 1 7.8 5.2l-1.4 0.3a5.8 5.8 0 0 0 -6.2 -4z`} fill={CHROM.kante} opacity="0.85" />
      <path d={`M${cx - r} ${-r}a13 13 0 0 1 26 0q-3 -4.4 -13 -4.4t-13 4.4z`} fill="#0d2528" opacity="0.42" />
    </g>
  )
}

export function Jeepney({ route, name = 'ISLAND QUEEN' }: { route: string; name?: string }) {
  const L = -92
  const F = -46 // Fensterbrüstung
  const auf = (x: number, b: number) => ({ x, b })
  const fenster = reihe(6, (i) => auf(-75 + i * 18.6, 16))
  return (
    <g>
      <path d="M-104 1.4q10 -3.4 96 -3.4t102 3.2q-6 3.6 -104 3.8t-94 -3.6z" fill="#20312f" opacity="0.3" />
      <g className="jeep-leerlauf" transform="translate(-105 -14)">
        <circle r="2.2" fill="#ece7dd" opacity="0.9" />
        <circle cx="-1.8" cy="0.6" r="1.6" fill="#ece7dd" opacity="0.9" />
      </g>
      <g className="jeep-koerper">
        {/* Fahrwerk, Auspuff */}
        <Fl d={re(L + 4, -22.4, 176, 8.4)} f={EISEN.tief} />
        <Fl d={re(-36, -15, 76, 3)} f={EISEN.dunkel} />
        <Fl d={re(-104, -16, 26, 3.6)} f={CHROM.schatten} />
        <Fl d={re(-104, -16, 26, 1)} f={CHROM.licht} />
        <Fl d={re(-104, -16, 6, 3.6)} f={EISEN.dunkel} />

        {/* Dachgepäck, von hinten nach vorn: Reissäcke, Koffer, Korb mit Hahn, Bananen, Mattenrolle */}
        <g>
          <path d="M-85 -84q-3 -11 3 -12h17q5 1 3 12z" fill={W.schatten} />
          <path d="M-78 -84q-1 -11 1 -12h12q5 1 3 12z" fill={W.grund} />
          <path d="M-66 -96q4 1 3 12h-3z" fill={W.licht} />
          <path d="M-81 -94q-3 -9 2 -10h12q5 1 3 10z" fill={W.grund} />
          <path d="M-81 -94q-3 -9 2 -10h3q-2 4 -1.6 10z" fill={W.schatten} />
          <Fl d={re(-76, -100, 6, 3) + re(-75, -91, 8, 3.6)} f={R.licht} />
          <Fl d={re(-58, -98, 24, 14)} f={HOLZ.schatten} />
          <Fl d={re(-58, -98, 24, 3)} f={HOLZ.licht} />
          <Fl d={re(-54, -98, 2, 14) + re(-40, -98, 2, 14)} f={O.grund} />
          <Fl d={re(-36, -95, 2, 11)} f={HOLZ.grund} />
          <Li d="M-49 -98q0 -3 3 -3t3 3" f={HOLZ.tief} b={1.4} />
          {/* Hahn im Korb */}
          <path d="M-24 -96q-7 -3 -7.6 -9q3 1 4.4 3q-0.6 -4 1.6 -6.4q1.6 3 2.4 7z" fill={T.schatten} />
          <path d="M-26 -94q0 -7 6 -7q3 0 4.6 -2.4l1.8 -4.6q2.4 -1.6 4 0.6l0.2 3q-0.4 8 -5 10.4z" fill={P.terra.grund} />
          <path d="M-15.4 -103.4l1.8 -4.6q2.4 -1.6 4 0.6l0.2 3q-0.2 3 -1 5q-3.4 -0.6 -5 -4z" fill={O.licht} />
          <path d="M-24 -96q2 -3.4 6.4 -2.4q-1 3.4 -4 4.4h-2z" fill={P.terra.schatten} />
          <path d="M-13.8 -108l-0.4 -2.4l1.5 0.9l0.7 -1.7l1 1.6l1.6 -0.5l-0.5 2.3z" fill={R.licht} />
          <path d="M-9.4 -106.6l2.8 0.9l-2.7 1z" fill={O.grund} />
          <path d="M-9.8 -104.4q0.8 1.6 -0.2 2.6q-1.2 -0.8 -1 -2.4z" fill={R.licht} />
          <circle cx="-11.2" cy="-106.6" r="0.55" fill="#2b211d" />
          <path d="M-29 -84l-2 -11h21l-2 11z" fill={O.grund} />
          <Fl d="M-31 -95h21l-0.4 2h-20.2zM-30.2 -90.6h19.4l-0.4 1.6h-18.6z" f={O.licht} />
          <Fl d={reihe(5, (i) => `M${-28 + i * 4} -93l1.6 0l0 9h-1.2z`).join('')} f={O.schatten} />
          {/* Bananenstauden */}
          <Fl d={reihe(7, (i) => `M${-4 + i * 2.6} -93q${-3 + i * 0.6} 4 ${-2.4 + i * 0.7} 8.6q1.4 1 2.4 0q-0.6 -4 1 -8z`).join('')} f={O.licht} />
          <Fl d={reihe(6, (i) => `M${-2 + i * 2.6} -95q-2 3 -1.4 7q1.2 0.8 2.2 0q-0.6 -3.6 0.8 -6.4z`).join('')} f={ton(P.ocker.licht, 0.06, 1.35)} />
          <Fl d="M-4 -96.4q8 -3 16 0l-1 2.4q-7 -2 -14 0z" f={P.gruen.schatten} />
          {/* Mattenrolle, blaue Plane */}
          <Fl d={re(17, -93, 22, 9)} f={B.grund} />
          <Fl d={re(17, -93, 22, 2.6)} f={B.licht} />
          <Fl d={re(17, -86.4, 22, 2.4)} f={B.schatten} />
          <ellipse cx="39" cy="-88.5" rx="2.4" ry="4.5" fill={B.schatten} />
          <ellipse cx="39" cy="-88.5" rx="1.2" ry="2.6" fill={B.licht} />
          <Li d="M22 -93v9M33 -93v9M-84 -96L-60 -84M-60 -92L-30 -84" f={O.licht} b={0.9} />
        </g>
        {/* Dachreling */}
        <Li d={reihe(8, (i) => `M${-88 + i * 18.4} -80v-8.4`).join('')} f={CHROM.schatten} b={1.5} />
        <Li d="M-90 -88.6H41q4 0.4 5 8.6" f={CHROM.tief} b={2.2} />
        <Li d="M-90 -89.2H41q4 0.4 5 8.6" f={CHROM.kante} b={1} />

        {/* Aufbau */}
        <Fl d={`M${L} -23V-76H62L67 -47H60V-23z`} f={T.grund} />
        <Fl d={re(L, -76, 5, 53)} f={T.schatten} />

        {/* Innenraum mit Blick auf die Fenster der anderen Seite */}
        <Fl d={re(-76, -66, 113, 20)} f={INNEN} />
        <Fl d={reihe(6, (i) => re(-72 + i * 18.6, -63, 13, 9)).join('')} f={mische(N.glas, P.petrol.grund, 0.35)} />
        <Fl d={re(-76, -53.4, 113, 7.4)} f={R.schatten} />
        <Fl d={re(-76, -53.4, 113, 1)} f={R.licht} />
        <Li d="M-76 -62H37" f={CHROM.licht} b={0.8} />
        <Gast x={-66} y={F} hemd={P.ocker.licht} saat={1} />
        <Gast x={-49} y={F} hemd={P.rot.licht} saat={0} />
        <Gast x={-30} y={F} hemd={N.weiss} saat={2} />
        <Gast x={-12} y={F} hemd={P.petrol.licht} saat={3} />
        <Gast x={8} y={F} hemd={P.gruen.licht} saat={4} />
        <Gast x={25} y={F} hemd={P.blau.licht} saat={5} />
        <Fl d={re(-76, -66, 113, 3.4)} f={ton(N.dunkel, -0.06)} o={0.55} />
        {/* Pfosten mit Lichtkante, aufgerollte Planen */}
        <Fl d={fenster.map((f) => re(f.x + f.b, -66, 2.6, 20)).join('') + re(-78, -66, 3, 20)} f={T.grund} />
        <Fl d={fenster.map((f) => re(f.x + f.b + 1.8, -66, 0.8, 20)).join('')} f={T.kante} />
        <Fl d={fenster.map((f) => re(f.x + f.b, -66, 0.8, 20)).join('')} f={T.tief} />
        {fenster.map((f, i) => (
          <g key={i}>
            <Fl d={re(f.x + 0.6, -66, f.b - 1.2, 3.2)} f={i % 2 ? W.grund : R.grund} />
            <Fl d={re(f.x + 0.6, -66, f.b - 1.2, 1)} f={i % 2 ? W.kante : R.licht} />
            <Fl d={re(f.x + 0.6, -63.4, f.b - 1.2, 0.7)} f={i % 2 ? W.tief : R.tief} />
            <Fl d={re(f.x + 4, -66, 1, 3.6) + re(f.x + f.b - 5, -66, 1, 3.6)} f={O.licht} />
          </g>
        ))}

        {/* Heckeinstieg: Haltestange, Trittbrett, dort steht die Schaffnerin (groß: src/schaffnerin); ist sie groß da, blendet Auftritt.tsx sie hier aus */}
        <Fl d={re(L + 1, -68, 13, 45)} f={INNEN} />
        <Fl d={re(L + 1, -68, 13, 4)} f={R.grund} />
        <Fl d={re(L + 3, -43, 11, 3)} f={R.licht} />
        <Fl d={re(L + 3, -40, 11, 17)} f={R.tief} />
        <Li d={`M${L + 13.4} -66V-26`} f={CHROM.schatten} b={2} />
        <Li d={`M${L + 13.8} -66V-26`} f={CHROM.kante} b={0.8} />
        <Fl d={re(L - 10, -24.6, 24, 3.6)} f={CHROM.grund} />
        <Fl d={re(L - 10, -24.6, 24, 1.1)} f={CHROM.kante} />
        <Fl d={re(L - 10, -22, 24, 1)} f={CHROM.dunkel} />
        <g className="jeep-schaffnerin">
          <path d={`M${L - 4.6} -56q-4.4 0.4 -4.6 5q0 3 -2 4.4q4.4 0.2 5 -4.2q0.4 -2.4 2.4 -2.6z`} fill="#2c1e20" />
          <path d={`M${L - 5.4} -24.6l0.6 -12.6h6l1 12.6h-2.8l-0.8 -8l-1 8z`} fill={B.schatten} />
          <path d={`M${L - 0.2} -37.2h1.4l1 12.6h-2z`} fill={B.grund} />
          <Fl d={re(L - 6, -26, 3.8, 1.4) + re(L - 0.8, -26, 3.8, 1.4)} f="#33261f" />
          <path d={`M${L - 5.8} -36.6q-0.8 -9.6 2 -11.6h4q3 1.8 2 11.6z`} fill={T.licht} />
          <path d={`M${L - 5.8} -36.6q-0.8 -9.6 2 -11.6h1.4q-1.2 5 -0.8 11.6z`} fill={T.schatten} />
          <Fl d={re(L - 5.9, -42.6, 8.2, 1.5)} f={R.grund} />
          <path d={`M${L - 4.6} -38.4h6.4q0.8 3 -0.8 4.4h-4.6q-1.6 -1.6 -1 -4.4z`} fill={O.licht} />
          <Fl d={re(L - 4.7, -48, 2, 5.6)} f={N.weiss} />
          <Li d={`M${L + 0.6} -46.6L${L + 7} -51L${L + 12.6} -55`} f={HAUT[0]} b={2.2} rund />
          <Li d={`M${L + 0.4} -46.5L${L + 3.8} -48.8`} f={R.licht} b={3} rund />
          <Fl d={re(L - 3, -50.4, 2.8, 3)} f={HAUT[1]} />
          <ellipse cx={L - 1.4} cy="-53.4" rx="3.5" ry="3.9" fill={HAUT[0]} />
          <path d={`M${L - 5.2} -52.4q-0.8 -5.4 3.8 -5.6q3.4 0 3.8 2.6h2.4l-0.4 1h-6q-0.6 2 -1.6 2.8z`} fill={R.grund} />
        </g>
        {/* Leiter am Heck */}
        <Li d={`M${L - 1.4} -78V-60M${L - 1.4} -72h-3M${L - 1.4} -66h-3M${L - 4.4} -78V-60`} f={CHROM.schatten} b={1} />

        {/* Namensband über den Fenstern */}
        <Fl d={re(L, -76.6, 154, 9.6)} f={R.grund} />
        <Fl d={re(L, -76.6, 154, 1)} f={R.licht} />
        <Fl d={re(L, -67.6, 154, 0.8)} f={R.dunkel} />
        <Text x={-19.6} y={-68.9} g={6} f={R.dunkel} t={name} sperr={0.16} />
        <Text x={-20} y={-69.4} g={6} f={O.kante} t={name} sperr={0.16} />
        <Fl d={[-86, -78, 40, 48].map((x) => stern(x, -71.4, 2.6)).join('')} f={O.licht} />
        <Li d="M-73 -72h12M-73 -70h8M34 -72h-12M34 -70h-8" f={O.grund} b={0.8} />
        {/* Dachkante mit Lämpchen */}
        <path d={`M${L - 4} -76V-80q0 -2 3 -2H56q9 0.4 13 5.6v1z`} fill={W.grund} />
        <path d={`M${L - 4} -79.6q0 -2.4 3 -2.4H56q6 0.2 9.4 2.4z`} fill={W.kante} />
        <Fl d={`M${L - 4} -77.6H67.6L69 -75.4H${L - 4}z`} f={W.tief} />
        {reihe(13, (i) => (
          <g key={i}>
            <circle cx={-90 + i * 12.6} cy="-76.6" r="1.35" fill={EISEN.tief} />
            <circle cx={-90 + i * 12.6} cy="-76.8" r="1.05" fill={[LAMPE, P.rot.licht, P.petrol.licht][i % 3]} />
          </g>
        ))}

        {/* Flanke: Zierstreifen, Malerei, Linienschild */}
        <Fl d={re(-78, F, 118, 2)} f={O.licht} />
        <Fl d={re(-78, F + 2, 118, 0.9)} f={T.dunkel} />
        <Fl d={re(-78, F + 3.6, 118, 1.2)} f={R.licht} />
        {/* linke Malerei: Sonne über dem Meer */}
        <clipPath id="jeep-bild"><path d="M21 -40.4h17v14h-17z" /></clipPath>
        <g clipPath="url(#jeep-bild)"><g transform="translate(91 0)">
          <Fl d={re(-76, -40, 29, 14)} f={O.licht} />
          <Fl d={reihe(9, (i) => { const w = Math.PI + (i * Math.PI) / 8; return `M-61.5 -30L${z(-61.5 + Math.cos(w - 0.09) * 24)} ${z(-30 + Math.sin(w - 0.09) * 24)}L${z(-61.5 + Math.cos(w + 0.09) * 24)} ${z(-30 + Math.sin(w + 0.09) * 24)}z` }).join('')} f={ton(P.terra.licht, 0.04)} />
          <circle cx="-61.5" cy="-30.4" r="5" fill={R.grund} />
          <Fl d={re(-76, -31, 29, 6)} f={B.grund} />
          <Li d="M-74 -29.4h7M-64 -28.4h9M-54 -29.8h5M-71 -27h6M-60 -26.8h6" f={T.kante} b={0.7} />
          <path d="M-57 -30.6q3 2 7 0l-0.6 1.4h-5.6zM-53.6 -31v-6l3 5z" fill={W.kante} />
        </g></g>
        <Li d="M21 -40.4h17v14h-17z" f={W.licht} b={1} />
        {/* Linienschild */}
        <Fl d={re(-34.4, -39, 52, 14)} f={T.dunkel} />
        <Fl d={re(-34, -40.6, 52, 14)} f={R.grund} />
        <Fl d={re(-32.6, -39.2, 49.2, 11.2)} f={W.licht} />
        <Fl d={re(-32.6, -39.2, 49.2, 1.4)} f={W.kante} />
        {zeilen(route).map((t, i, l) => (
          <text key={i} x="-8" y={l.length > 1 ? -33.5 + i * 5 : -31.2} textAnchor="middle" className="jeep-schrift" fill={R.schatten} style={{ fontSize: l.length > 1 ? 5.4 : 6.6, letterSpacing: '0.05em' }}>
            {t}
          </text>
        ))}
        {/* Chrom mit Katzenaugen */}
        <Chrom x={L} y={-26} b={154} h={4.4} />
        {reihe(6, (i) => (
          <circle key={i} cx={[-88, -30, -10, 10, 32, 38][i]} cy="-23.9" r="1.2" fill={i % 2 ? O.licht : R.licht} />
        ))}

        {/* Fahrerhaus: offenes Seitenfenster, Fahrer, Lenkrad */}
        <path d="M41 -46V-65.6H58.4L61.4 -46z" fill={INNEN} />
        <path d="M56 -65.6h2.4L61.4 -46h-2.6z" fill={mische(N.glas, P.petrol.grund, 0.15)} />
        <Fl d={re(41, -56, 5, 10)} f={R.schatten} />
        <Gast x={48.4} y={F} hemd={N.weiss} saat={2} vorn />
        <Li d="M51 -51l5.4 -1" f={HAUT[2]} b={2} rund />
        <Li d="M55.4 -47.4l2.4 -7" f={EISEN.licht} b={1.3} rund />
        <path d="M41 -65.6H58.4l0.6 3.4H41z" fill={ton(N.dunkel, -0.06)} opacity="0.5" />
        <Fl d={re(39, -67, 2.6, 44)} f={T.licht} />
        <Fl d={re(39, -67, 0.8, 44)} f={T.tief} />
        <Fl d={re(41.6, F, 20, 2)} f={O.licht} />
        <Fl d={re(41.6, F + 3.6, 20, 1.2)} f={R.licht} />
        <Fl d={re(55, -39, 4, 1.4)} f={CHROM.kante} />
        <Li d="M42.6 -40.4v13.6" f={T.tief} b={0.6} />
        {/* Windschutzscheibe von der Seite, Sonnenblende */}
        <path d="M60.8 -66H64L68 -46H63.8z" fill={CHROM.grund} />
        <path d="M62.8 -66H64L68 -46h-1.2z" fill={CHROM.kante} />

        {/* Haube */}
        <path d="M63 -22V-46.4H86q6 0.6 6.6 6V-22z" fill={T.grund} />
        <path d="M63 -46.4H86q6 0.6 6.6 6l-2 0q-0.6 -3 -4.6 -3.2H63z" fill={T.kante} />
        <Fl d={re(66, -39.4, 17, 9)} f={T.schatten} />
        <Fl d={reihe(5, (i) => re(66.8 + i * 3.3, -38.4, 1.8, 7)).join('')} f={T.dunkel} />
        <Fl d={reihe(5, (i) => re(68.4 + i * 3.3, -38.4, 0.6, 7)).join('')} f={T.kante} />
        <Fl d={re(63, -42.4, 27, 1.2)} f={O.licht} />
        <Chrom x={63} y={-48} b={23} h={1.9} />
        <Pferd x={73} y={-48} />
        <Pferd x={84} y={-48} />
        {/* Kühlergrill, Scheinwerfer */}
        <Chrom x={90} y={-43} b={3.6} h={20} />
        <Fl d={reihe(6, (i) => re(90, -41 + i * 3, 3.6, 1)).join('')} f={CHROM.dunkel} />
        <circle cx="88" cy="-34" r="4.8" fill={CHROM.schatten} />
        <path d="M83.4 -34a4.6 4.6 0 0 1 9.2 0a5 2.4 0 0 0 -9.2 0z" fill={CHROM.kante} />
        <ellipse cx="89.4" cy="-33.6" rx="2.8" ry="3.4" fill={LAMPE} />
        <ellipse cx="90.2" cy="-34.4" rx="1.2" ry="1.6" fill={N.weiss} />
        <circle cx="88.6" cy="-26.6" r="1.8" fill={P.terra.licht} />
        {/* Stoßstange */}
        <Fl d={re(82, -22.4, 17, 5)} f={CHROM.grund} />
        <Fl d={re(82, -22.4, 17, 1.6)} f={CHROM.kante} />
        <Fl d={re(82, -19.6, 17, 1)} f={CHROM.tief} />
        <Li d="M96 -22v-6.4h-4" f={CHROM.licht} b={1.4} />

        {/* Kotflügel mit Chromkante */}
        {[-54, 58].map((x) => (
          <g key={x}>
            <path d={`M${x - 18} -19q0 -18 18 -18t18 18z`} fill={T.schatten} />
            <path d={`M${x - 3} -36.8q19 -0.6 21 17.8h-3.6q-1 -14.4 -17.4 -17.8z`} fill={T.licht} />
            <path d={`M${x - 15} -13q0 -16 15 -16t15 16z`} fill="#16292b" />
            <Li d={`M${x - 16} -18q1.6 -12.6 16 -12.6t16 12.6`} f={CHROM.grund} b={1.5} />
            <Li d={`M${x - 2} -30.8q15 -0.6 18 12.4`} f={CHROM.kante} b={0.9} />
          </g>
        ))}
        {/* Schmutzfänger */}
        <Fl d={re(-78, -20, 4, 14)} f={R.grund} />
        <Fl d={re(-78, -20, 1.2, 14)} f={R.schatten} />
        <path d={stern(-76, -11, 1.8)} fill={O.licht} />

        {/* Spiegel, Hupen, Antennen mit Wimpeln */}
        <Li d="M65 -60l8 -5M64.6 -66l5 -2" f={CHROM.schatten} b={1.1} />
        <ellipse cx="74.4" cy="-67" rx="2.4" ry="4.2" fill={CHROM.grund} />
        <path d="M74.4 -71.2a2.4 4.2 0 0 1 1 7.8q0.8 -4 -1 -7.8z" fill={CHROM.kante} />
        
        <path d="M46 -84h9l6 -2.4v6l-6 -2h-9zM48 -88.6h6l5 -2v5l-5 -1.6h-6z" fill={O.grund} />
        <path d="M46 -84h9l6 -2.4v1.4l-6 2h-9zM48 -88.6h6l5 -2v1.2l-5 1.8h-6z" fill={O.kante} />
        <Li d="M85 -46L93 -76M64 -80L70 -101" f={EISEN.grund} b={0.7} />
        <path d="M92.6 -75l-9.4 1.2l8 4.4z" fill={R.grund} />
        <path d="M69.8 -100.4l-9.6 1.4l8 4.2z" fill={O.licht} />
        <path d="M67.8 -94l-8 1.2l6.6 3.8z" fill={T.licht} />
      </g>
      <Rad cx={-54} />
      <Rad cx={58} />
    </g>
  )
}
