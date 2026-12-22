// Mabuhay Mall: kleines Einkaufszentrum in einer Häuserzeile. Glasfront mit Rolltreppe dahinter, Stoffbahnen,
// Vorplatz mit Pflanzkübeln, Leuchtschrift auf dem Dach. Breite 128 (x -64…64), Wand bis -110. Erfundener Name.
import { mische, N, P, ton } from '../farben'
import { Balken, BLECH, EISEN, Fahnen, Fl, Fuss, GlasSchatten, INNEN_W, LAMPE, Li, re, reihe, SCHEIN, Spiegel, stufen, Text, Topf, Wurf, wurf, z } from '../bauten/teile'
import { CREME } from './fassade'
import { Mensch } from './natur'

export function Kaufhaus({ alt }: { alt: boolean }) {
  const W = stufen(ton(P.creme.grund, 0.015, 0.6))
  const T = stufen(P.petrol.grund)
  const glas = mische(N.glasS, P.petrol.grund, 0.38)
  const stoff = (x: number, f: string, sym: 'sale' | 'sonne') => {
    const s = stufen(f)
    return (
      <g>
        <Wurf d={wurf(x, -88, 18, 40, 2.4)} auf={W.grund} />
        <Fl d={re(x, -88, 18, 40)} f={s.grund} />
        <Fl d={re(x, -88, 3, 40) + `M${x + 3} -88h3l-1.6 40h-1.4z`} f={s.schatten} />
        <Fl d={re(x - 1, -89, 20, 1.2) + re(x - 1, -48, 20, 1)} f={BLECH.kante} />
        {sym === 'sale' ? (
          <>
            <Text x={x + 9.6} y={-66} g={5.6} f={N.weiss} t="SALE" />
            <Fl d={re(x + 5, -61, 9, 1.2) + re(x + 6.6, -58, 6, 1)} f={P.ocker.licht} />
          </>
        ) : (
          <>
            <circle cx={x + 9.6} cy="-68" r="5" fill={N.weiss} />
            <Fl d={reihe(8, (i) => { const w = (i * Math.PI) / 4; return `M${z(x + 9.6 + Math.cos(w) * 6.2)} ${z(-68 + Math.sin(w) * 6.2)}L${z(x + 9.6 + Math.cos(w - 0.1) * 8.6)} ${z(-68 + Math.sin(w - 0.1) * 8.6)}L${z(x + 9.6 + Math.cos(w + 0.1) * 8.6)} ${z(-68 + Math.sin(w + 0.1) * 8.6)}z` }).join('')} f={N.weiss} />
          </>
        )}
      </g>
    )
  }
  return (
    <g>
      <Fuss x={-64} b={128} auf={W.grund} />
      {/* Dachaufbauten: Lüfter, Treppenhaus */}
      <Fl d={re(-54, -132, 24, 20)} f={W.schatten} />
      <Fl d={re(-31, -132, 1, 20) + re(-55, -133, 26, 1.4)} f={W.kante} />
      <Fl d={re(30, -122, 11, 8) + re(44, -121, 9, 7)} f={BLECH.grund} />
      <Fl d={re(31.4, -120.4, 8, 1) + re(31.4, -118, 8, 1) + re(45.4, -119, 6, 1)} f={BLECH.tief} />
      {/* Wand */}
      <Fl d={re(-64, -112, 128, 112)} f={W.grund} />
      <Fl d={re(-64, -112, 1.2, 112)} f={W.schatten} />
      <Fl d={reihe(6, (i) => re(-64, -98 + i * 14, 34, 0.6) + re(36, -98 + i * 14, 28, 0.6)).join('')} f={W.schatten} />
      {/* Glasfront über zwei Geschosse */}
      <Fl d={re(-27, -100, 60, 100)} f={W.tief} />
      <Fl d={re(-25, -98, 57, 98)} f={glas} />
      <Fl d={re(-25, -40, 57, 40)} f={INNEN_W} />
      <Fl d={re(-25, -34, 57, 34)} f={SCHEIN} o={0.55} />
      <Fl d={re(-25, -66, 57, 3) + re(-25, -40, 57, 3)} f={ton(glas, 0.12)} />
      {/* Rolltreppe und Leute oben */}
      <Fl d="M-20 -40L16 -66h6L-14 -40z" f={ton(glas, -0.13)} />
      <Fl d="M-20 -43L16 -69h6v1.4h-5.4L-19 -41.6z" f={BLECH.kante} />
      <g opacity="0.8">
        <Mensch x={-4} y={-51.6} hemd={P.rot.licht} hose={P.blau.schatten} g={0.6} />
        <Mensch x={24} y={-66} hemd={P.ocker.licht} hose={P.petrol.schatten} g={0.6} haar="lang" />
        <Mensch x={-16} y={-66} hemd={N.weiss} hose={P.holz.grund} g={0.6} saat={1} />
      </g>
      {[-15, 4, 23].map((x) => (
        <circle key={x} cx={x} cy="-92" r="1.6" fill={LAMPE} />
      ))}
      <Spiegel x={-25} y={-98} b={57} h={58} o={0.26} />
      <GlasSchatten x={-25} y={-98} b={57} h={98} t={4} />
      <Fl d={reihe(7, (i) => re(-25.4 + i * 9.5, -98, 0.9, 58)).join('') + re(-25, -82, 57, 0.9)} f={N.weiss} />
      {/* Schaufenster und Eingang */}
      <Mensch x={-14} y={-3} hemd={P.petrol.licht} hose={N.dunkel} saat={2} />
      <Fl d={re(18, -20, 11, 14)} f={ton(P.rot.licht, 0.02)} />
      <Fl d={re(20, -17, 3, 8) + re(24.6, -15, 2.6, 6)} f={N.weiss} />
      <Fl d={re(-6.4, -31, 0.9, 31) + re(3.6, -31, 0.6, 31) + re(13, -31, 0.9, 31) + re(-6.4, -31, 20, 0.9) + re(1.6, -16, 0.8, 5) + re(5.2, -16, 0.8, 5)} f={BLECH.kante} />
      {/* Vordach */}
      <Wurf d={re(-27, -36, 60, 7)} auf={INNEN_W} o={0.6} />
      <Balken x={-31} y={-41.6} b={68} h={5.4} t={0} s={T} auf={W.grund} />
      <Fl d={reihe(9, (i) => `M${-26 + i * 7.2} -36.4a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z`).join('')} f={LAMPE} />
      {stoff(-55, P.rot.grund, 'sale')}
      {stoff(42, P.ocker.grund, 'sonne')}
      {/* Seitenschaufenster */}
      {[-58, 40].map((x) => (
        <g key={x}>
          <Fl d={re(x, -34, 22, 26)} f={W.tief} />
          <Fl d={re(x + 1.4, -32.6, 20, 24.6)} f={INNEN_W} />
          <Fl d={re(x + 1.4, -26, 20, 18)} f={SCHEIN} o={0.6} />
          <Fl d={`M${x + 5} -8v-10l1.4 -2h3l1.4 2v10zM${x + 13} -8l1.6 -12h3l1.6 12z`} f={x < 0 ? P.blau.licht : P.rot.licht} />
          <circle cx={x + 8} cy="-22.4" r="1.6" fill={P.creme.licht} />
          <circle cx={x + 16} cy="-22.4" r="1.6" fill={P.creme.licht} />
          <Spiegel x={x + 1.4} y={-32.6} b={20} h={24.6} o={0.24} />
          <GlasSchatten x={x + 1.4} y={-32.6} b={20} h={24.6} t={2.6} />
          <Balken x={x - 1} y={-8} b={24} h={1.8} t={2} s={W} auf={W.grund} />
        </g>
      ))}
      {/* Attika mit Schrift */}
      <Balken x={-64} y={-124} b={128} h={13} t={5} s={T} auf={W.grund} links={-64} />
      <Fl d={re(-64, -113.4, 128, 1)} f={P.ocker.licht} />
      <Text x={0.6} y={-113.8 - 0.9 + 0.7} g={9} f={T.dunkel} t="MABUHAY MALL" sperr={0.06} />
      <Text x={0} y={-114.7} g={9} f={CREME.kante} t="MABUHAY MALL" sperr={0.06} />
      <Li d="M-42 -133v-11M-45 -141h6" f={EISEN.licht} b={0.7} />
      {alt && <Fahnen l={[[-62, -106, 4, 14], [57, -106, 4, 18], [-33, -106, 3, 8]]} auf={W.grund} o={0.2} />}
      <Topf x={-34} y={0} g={2} art="schwert" saat={4} f={N.weiss} />
      <Topf x={37} y={0} g={2} art="busch" saat={8} f={N.weiss} bluete={P.rot.licht} />
    </g>
  )
}
