// Bahay na Bato aus Ziegel: unten Ziegelmauer mit hellen Steinbögen, oben auskragendes Holzgeschoss mit
// Capiz-Schiebefenstern und Ventanillas, darüber ein tiefes Blechdach. Vorbilder: Altbauten in Iloilo City und Jaro.
import { mische, P, ton } from '../farben'
import { Balken, blatt, bogenfeld, Bretter, Capiz, EISEN, Fahnen, Fl, fleck, Fuss, GlasSchatten, HOLZ, INNEN, INNEN_L, INNEN_W, Laub, LAMPE, Li, re, reihe, rippen, SCHEIN, STEIN, Steine, stufen, Topf, Vorhang, Wurf, wurf, z, zwickel, type Feld } from './teile'

const Z = stufen(mische(P.terra.grund, P.rot.grund, 0.35))
const W = stufen(ton(P.holz.licht, 0.01, 1.05)) // Bretterwand oben
const D = stufen(ton(P.holz.schatten, 0.02)) // Balken, Pfosten
const DACH = stufen(mische(P.blau.schatten, P.creme.schatten, 0.42))
const ROST = ton(P.terra.grund, -0.02, 1.05)

/* Erdgeschoss: x -54…54, y -44…0. Obergeschoss: x -60…60, y -88…-46 */

/** Vergittertes Fenster im Steinrahmen; das Gitter baucht sich unten nach vorn */
function GitterFenster({ x, licht }: { x: number; licht?: boolean }) {
  const b = 17
  const y = -33
  const h = 20
  return (
    <g>
      <Wurf d={wurf(x - b / 2 - 3, y - 3, b + 6, h + 3, 1.6)} auf={Z.grund} />
      <Fl d={bogenfeld(x - b / 2 - 2.8, y - 2.8, b + 5.6, h + 2.8, 3.4)} f={STEIN.grund} />
      <Fl d={re(x + b / 2 + 2, y + 0.6, 0.8, h - 0.6) + `M${x - 2} ${y - 3.6}h4l-0.7 3.6h-2.6z`} f={STEIN.kante} />
      <Fl d={re(x - b / 2 - 2.8, y + 0.6, 0.9, h - 0.6) + re(x - b / 2 - 2.8, y + 6.4, 2.8, 0.4) + re(x + b / 2, y + 11, 2.8, 0.4) + re(x - b / 2 - 2.8, y + 14, 2.8, 0.4)} f={STEIN.schatten} />
      <Fl d={bogenfeld(x - b / 2, y, b, h, 2.8)} f={STEIN.tief} />
      <Fl d={re(x - b / 2, y + 2.8, 1.5, h - 2.8)} f={STEIN.licht} />
      <Fl d={bogenfeld(x - b / 2 + 1.5, y + 1.4, b - 3, h - 1.4, 2.4)} f={HOLZ.tief} />
      {/* innen: zwei Läden mit Capiz, einer steht offen */}
      <Capiz x={x - 6} y={y + 5} b={5.4} h={13.6} nx={3} ny={7} s={HOLZ} saat={x + 3} matt />
      {licht ? (
        <>
          <Fl d={re(x + 0.6, y + 5, 5.4, 13.6)} f={INNEN} />
          <Vorhang x={x + 0.6} y={y + 5} b={2.6} h={12} f={P.creme.schatten} />
        </>
      ) : (
        <Capiz x={x + 0.6} y={y + 5} b={5.4} h={13.6} nx={3} ny={7} s={HOLZ} saat={x + 9} matt luecken={0.08} />
      )}
      <Fl d={re(x - 6, y + 5, 12, 2.6)} f={INNEN} o={0.4} />
      {/* Gitter: erst sein Schatten, dann die Stäbe */}
      {[
        { f: ton(N_SCHATTEN, 0), dx: -1.3, dy: 1.6, o: 0.4 },
        { f: EISEN.grund, dx: 0, dy: 0, o: 1 },
      ].map(({ f, dx, dy, o }, k) => (
        <g key={k} transform={`translate(${dx} ${dy})`} opacity={o}>
          <Li d={reihe(8, (i) => `M${z(x - 7 + i * 2)} ${y + [4, 2.8, 2.1, 1.7, 1.7, 2.1, 2.8, 4][i]}V${y + 9}q${z((i - 3.5) * 0.42)} 3.4 ${z((i - 3.5) * 0.36)} 7.4l${z(-(i - 3.5) * 0.3)} 3`).join('')} f={f} b={0.55} />
          <Li d={`M${x - 8} ${y + 7.4}h16M${x - 9.3} ${y + 15.6}h18.6M${x - 7.6} ${y + 19}h15.2`} f={f} b={0.8} />
          <Li d={`M${x - 2.4} ${y + 11.4}a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0`} f={f} b={0.7} />
        </g>
      ))}
      <Li d={`M${x - 9.2} ${y + 15.3}h18.4`} f={EISEN.kante} b={0.35} />
      <Balken x={x - b / 2 - 3.6} y={y + h} b={b + 7.2} h={2} t={2.4} s={STEIN} auf={Z.grund} />
    </g>
  )
}
const N_SCHATTEN = EISEN.dunkel

/** Portal: Steinbogen, zweiflügeliges Tor mit Feldern, kleine Gehtür steht offen */
function Portal({ x }: { x: number }) {
  const b = 21
  const y = -35
  return (
    <g>
      <Wurf d={wurf(x - b / 2 - 3.4, y - 3.4, b + 6.8, 34, 2.4)} auf={Z.grund} />
      <Fl d={bogenfeld(x - b / 2 - 3.4, y - 3.2, b + 6.8, 38.2, 6)} f={STEIN.grund} />
      <Fl d={re(x - b / 2 - 3.4, -32, 1, 32) + reihe(4, (i) => re(x - b / 2 - 3.4, -26 + i * 7, 3.4, 0.45) + re(x + b / 2, -24 + i * 7, 3.4, 0.45)).join('')} f={STEIN.schatten} />
      <Fl d={re(x + b / 2 + 2.5, -32, 0.9, 32) + `M${x - 2.4} ${y - 4.2}h4.8l-0.9 5h-3z`} f={STEIN.kante} />
      <Fl d={`M${x - 2.4} ${y - 4.2}h1l0.7 5h-0.8z`} f={STEIN.schatten} />
      <Fl d={bogenfeld(x - b / 2, y, b, 35, 5)} f={STEIN.tief} />
      <Fl d={re(x - b / 2, y + 5, 1.8, 30)} f={STEIN.licht} />
      <Fl d={bogenfeld(x - b / 2 + 1.8, y + 1.6, b - 3.6, 33.4, 4.4)} f={HOLZ.grund} />
      {/* Oberlicht: Fächer aus Holzstäben */}
      <Fl d={bogenfeld(x - 7.6, y + 2.8, 15.2, 5.4, 3.6)} f={INNEN_L} />
      <Li d={reihe(7, (i) => `M${x} ${y + 9.6}L${z(x - 7.8 + i * 2.6)} ${z(y + 3 + Math.abs(i - 3) * 0.9)}`).join('')} f={HOLZ.licht} b={0.6} />
      <Fl d={re(x - b / 2 + 1.8, y + 8.2, b - 3.6, 1.6)} f={HOLZ.kante} />
      <Fl d={re(x - b / 2 + 1.8, y + 9.8, b - 3.6, 1.2)} f={HOLZ.dunkel} />
      {/* linker Flügel mit Kassetten */}
      <Fl d={reihe(4, (i) => re(x - 7.6 + (i % 2) * 3.6, -23.6 + Math.floor(i / 2) * 11.6, 2.8, 10)).join('')} f={HOLZ.schatten} />
      <Fl d={reihe(4, (i) => re(x - 7.6 + (i % 2) * 3.6, -14 + Math.floor(i / 2) * 11.6, 2.8, 0.5) + re(x - 5.2 + (i % 2) * 3.6, -23.6 + Math.floor(i / 2) * 11.6, 0.4, 10)).join('')} f={HOLZ.kante} />
      {/* rechter Flügel: offene Gehtür, dahinter Treppe und Lampe */}
      <Fl d={re(x + 0.4, -23.6, 8, 23.6)} f={INNEN_W} />
      <Fl d={reihe(5, (i) => re(x + 0.4, -3 - i * 2.4, 6.6 - i * 1.1, 0.9)).join('')} f={ton(HOLZ.schatten, -0.02)} />
      <circle cx={x + 5} cy={-19.4} r="2.6" fill={SCHEIN} opacity="0.55" />
      <circle cx={x + 5} cy={-19.4} r="1.1" fill={LAMPE} />
      <Fl d={`M${x + 8.4} -23.6l-2 1.4V0h2z`} f={HOLZ.licht} />
      <Fl d={re(x - 0.4, y + 9.8, 0.8, 25.2)} f={HOLZ.dunkel} />
      <GlasSchatten x={x - b / 2 + 1.8} y={y + 11} b={b - 3.6} h={24} t={2.4} />
      <Balken x={x - b / 2 - 5} y={-2.2} b={b + 10} h={2.2} t={2} s={STEIN} auf={Z.grund} />
    </g>
  )
}

type Fluegel = 'zu' | 'offen' | 'alt'
/** Fensterpaar mit Rundbögen, darunter Ventanillas mit Eisengitter */
function Fensterpaar({ x, art, patina }: { x: number; art: [Fluegel, Fluegel]; patina: boolean }) {
  return (
    <g>
      <Fl d={re(x - 14.4, -82, 28.8, 22.6)} f={D.grund} />
      {art.map((a, k) => {
        const fx = x + (k ? 1 : -13)
        return (
          <g key={k}>
            <Fl d={re(fx, -80.4, 12, 20)} f={a === 'offen' ? INNEN_W : D.tief} />
            {a === 'offen' ? (
              <>
                <circle cx={fx + 7.4} cy={-73.6} r="3" fill={SCHEIN} opacity="0.55" />
                <circle cx={fx + 7.4} cy={-73.6} r="1.2" fill={LAMPE} />
                <Vorhang x={fx} y={-80} b={3.4} h={17} f={P.creme.licht} />
                <Capiz x={fx + 10.2} y={-79.8} b={1.8} h={16.6} nx={1} ny={8} s={D} saat={x} />
              </>
            ) : (
              <>
                <Capiz x={fx + 0.7} y={-79.8} b={5} h={16.6} nx={3} ny={9} s={D} saat={x + k * 31} luecken={a === 'alt' && patina ? 0.1 : 0} />
                <Capiz x={fx + 6.3} y={-79.8} b={5} h={16.6} nx={3} ny={9} s={D} saat={x + 7 + k * 31} luecken={a === 'alt' && patina ? 0.12 : 0} />
                {a === 'alt' && patina && <Fl d={re(fx + 0.7, -74.4, 5, 5.4)} f={W.licht} />}
                <Fl d={re(fx + 0.7, -63.2, 10.6, 2.4)} f={D.licht} />
              </>
            )}
            <Fl d={zwickel(fx, -80.6, 12, 4.6)} f={D.licht} />
            <Li d={`M${fx} -75.8A6.2 6.2 0 0 1 ${fx + 12} -75.8`} f={D.kante} b={0.5} />
            <Fl d={`M${fx + 12} -76v15.8h-1V-76z`} f={INNEN} o={0.4} />
            {/* Ventanilla */}
            <Fl d={re(fx, -58, 12, 8.4)} f={INNEN} />
            <Li
              d={reihe(3, (i) => {
                const c = fx + 2 + i * 4
                return `M${c - 1.5} -53.8a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0M${c - 2} -58q2 1.4 2 2.7q0 -1.3 2 -2.7M${c - 2} -49.6q2 -1.4 2 -2.7q0 1.3 2 2.7`
              }).join('') + `M${fx + 4} -58v8.4M${fx + 8} -58v8.4`}
              f={ton(P.petrol.licht, 0.12, 0.5)}
              b={0.55}
            />
            <Fl d={re(fx, -58, 12, 1.4)} f={INNEN} o={0.55} />
          </g>
        )
      })}
      <Fl d={re(x + 13.6, -81.4, 0.8, 22) + re(x + 0.3, -81.4, 0.7, 22)} f={D.kante} />
    </g>
  )
}

export function BatoZiegel({ patina = true }: { patina?: boolean }) {
  const pfeiler: Feld[] = [
    [-54, -40, 6, 40],
    [-19.5, -40, 4.5, 40],
    [15, -40, 4.5, 40],
    [48, -40, 6, 40],
  ]
  return (
    <g>
      <Fuss x={-54} b={108} auf={Z.grund} />
      {/* ---- Ziegelmauer ---- */}
      <Fl d={re(-54, -44, 108, 44)} f={Z.grund} />
      <Steine
        felder={[
          [-47, -34, 5, 22],
          [-22, -24, 3, 14],
          [-46, -9, 24, 8],
          [20, -9, 26, 8],
          [21, -33, 3, 16],
          [43, -30, 5, 14],
        ]}
        saat={4}
        s={Z}
      />
      {patina && (
        <>
          <Fl d={fleck(-41, -7, 13, 6.5, 3)} f={ton(STEIN.grund, -0.08)} />
          <Fl d={fleck(-41.6, -6.4, 9, 3.6, 8)} f={ton(STEIN.grund, -0.03)} />
          <Fl d={fleck(45.6, -36, 5, 7, 5)} f={ton(STEIN.grund, -0.08)} />
        </>
      )}
      {/* Pfeiler mit eigenem Schatten */}
      {pfeiler.map(([x, y, b, h], i) => (
        <g key={i}>
          <Wurf d={wurf(x, y, b, h, 2.6, -54)} auf={Z.grund} />
          <Fl d={re(x, y, b, h)} f={ton(Z.grund, 0.02)} />
          <Steine felder={[[x + 0.8, y + 6, b - 1.4, 26]]} saat={20 + i * 9} s={Z} dichte={0.75} bs={3.6} />
          <Fl d={re(x, y, 0.9, h)} f={Z.schatten} />
          <Fl d={re(x + b - 0.8, y, 0.8, h)} f={Z.kante} />
        </g>
      ))}
      {/* Sockelgesims läuft um die Pfeiler herum */}
      <Balken x={-54} y={-11.4} b={38} h={2} t={1.6} s={stufen(ton(Z.grund, -0.03))} auf={Z.grund} links={-54} />
      <Balken x={16} y={-11.4} b={38} h={2} t={1.6} s={stufen(ton(Z.grund, -0.03))} auf={Z.grund} />
      <GitterFenster x={-33.6} />
      <GitterFenster x={33.6} licht />
      <Portal x={-2.2} />
      {/* ---- Steingesims im Schatten der Auskragung ---- */}
      <Balken x={-55} y={-46} b={110} h={5.6} t={2.6} s={stufen(STEIN.schatten)} auf={Z.grund} links={-54} rechts={54} />
      <Fl d={re(-55, -43.4, 110, 0.7)} f={STEIN.tief} />
      <Wurf d={re(-54, -46, 108, 10.4) + pfeiler.map(([x, , b]) => re(x, -35.6, b, -1.6)).join('')} auf={Z.grund} o={0.42} />
      {patina && <Fahnen l={[[-50, -40, 2, 12], [22, -40, 2.4, 9], [40.6, -40, 1.6, 14]]} auf={Z.grund} />}
      {/* Konsolen */}
      {[-51, -17.3, 17.2, 51].map((x) => (
        <g key={x}>
          <Fl d={`M${x - 1.6} -48h3.4v5q-0.2 5 -1.4 7.4h-1q-1 -4 -1 -6z`} f={D.schatten} />
          <Fl d={`M${x + 0.8} -48h1v5q-0.2 5 -1.4 7.4z`} f={D.licht} />
        </g>
      ))}
      {/* ---- Holzgeschoss ---- */}
      <Bretter x={-60} y={-88} b={120} h={40} d={3.4} s={W} saat={11} />
      {/* geschnitzte Felder zwischen den Fenstern */}
      {[-19.6, 19.6].map((x) => (
        <g key={x}>
          <Fl d={re(x - 3.8, -58, 7.6, 8.4)} f={W.tief} />
          <Fl d={re(x - 3.2, -57.2, 6.4, 7)} f={W.grund} />
          <Fl d={reihe(8, (i) => blatt(x, -53.7, i * 45, 2.8, 0.8)).join('')} f={W.tief} />
          <Fl d={reihe(4, (i) => blatt(x, -53.7, i * 45, 2.6, 0.5)).join('')} f={W.kante} />
        </g>
      ))}
      <Fensterpaar x={-39} art={['zu', 'alt']} patina={patina} />
      <Fensterpaar x={0} art={['zu', 'offen']} patina={patina} />
      <Fensterpaar x={39} art={['alt', 'zu']} patina={patina} />
      {/* Pfosten */}
      {[-60, -24.6, 22, 57.4].map((x) => (
        <Balken key={x} x={x} y={-88} b={2.6} h={40} t={2.2} s={D} auf={W.grund} links={-60} unten={-48} />
      ))}
      {/* Brüstungsholm und Fußbalken */}
      <Balken x={-60.6} y={-60.6} b={121.2} h={2.2} t={2.4} s={stufen(ton(D.licht, 0.02))} auf={W.grund} links={-60} />
      <Balken x={-61.4} y={-50} b={122.8} h={4.4} t={0} s={stufen(D.licht)} auf={W.grund} />
      <Fl d={reihe(40, (i) => `M${z(-61 + i * 3.05)} -45.8h3.05l-1.52 1.5z`).join('')} f={D.schatten} />
      {/* Farn über der Brüstung, Tuch */}
      <Topf x={7} y={-59.4} g={0.85} art="haengend" saat={5} />
      {/* Fries mit Durchbruch */}
      <Fl d={re(-60, -88, 120, 5)} f={D.grund} />
      <Fl d={reihe(30, (i) => { const x = -58 + i * 4; return `M${x - 1.2} -85.4l1.2 -1.4l1.2 1.4l-1.2 1.4z` }).join('')} f={D.dunkel} />
      {/* Schatten des Dachüberstands, stufig an den Pfosten */}
      <Wurf d={re(-60, -88, 120, 9)} auf={W.grund} o={0.46} />
      <Wurf d={re(-60, -88, 120, 2.6)} auf={W.grund} o={0.4} />
      {/* Sparrenköpfe */}
      <Fl d={reihe(19, (i) => re(-63.8 + i * 7, -88.6, 1.8, 2.8)).join('')} f={D.licht} />
      <Fl d={reihe(19, (i) => re(-63.8 + i * 7, -86.6, 1.8, 0.8)).join('')} f={D.dunkel} />
      {/* ---- Dach ---- */}
      <path d="M-71 -89.6Q-56 -94 -46 -112H46Q56 -94 71 -89.6z" fill={DACH.grund} />
      <path d="M-71 -89.6Q-56 -94 -46 -112H-41Q-46 -98 -57 -89.6z" fill={DACH.schatten} />
      <path d="M71 -89.6Q56 -94 46 -112H42Q47 -98 60 -89.6z" fill={DACH.licht} />
      <Fl d={rippen(-54, 57, -111.4, -90, 5, 1.1, 0.24)} f={DACH.schatten} />
      <Fl d={rippen(-52.9, 57, -111.4, -90, 5, 0.6, 0.24)} f={DACH.licht} />
      <Li d="M-49.6 -103.6h99.2M-56.4 -96.6h112.8" f={DACH.schatten} b={0.5} />
      {patina && (
        <>
          <path d="M22 -103.4h13.4l1.6 7h-13.4z" fill={ton(DACH.grund, 0.09, 0.5)} />
                    <Fl d="M-35 -103.2h2l-2 6.4h-1.6zM-31.4 -103.2h1.8l-3.4 10h-1.6zM-26 -96.4h2l-1.6 6h-1.4zM-20.6 -96.4h1.2l-0.8 3.8h-0.8zM30 -96.4h1.8l1.8 6h-1.6zM34.2 -96.4h1.4l0.8 3.6h-1.2zM47 -103.2h1.8l3 6.8h-1.8z" f={ROST} o={0.6} />
        </>
      )}
      {/* Lüftungsgaube in der Mitte */}
      <path d="M-12.4 -98l-3 3h27l-1.8 -3z" fill={DACH.dunkel} opacity="0.55" />
      <path d="M-10 -98L0 -109.6L10 -98z" fill={W.grund} />
      <path d="M-10 -98L0 -109.6V-98z" fill={W.schatten} />
      <Fl d={reihe(4, (i) => `M${z(-6 + i * 1.5)} ${z(-99.6 - i * 2)}h${z(12 - i * 3)}v-0.9h${z(-(12 - i * 3))}z`).join('')} f={D.dunkel} />
      <path d="M-13.6 -96.4L0 -112.8L13.6 -96.4H10.6L0 -109.2L-10.6 -96.4z" fill={DACH.licht} />
      <path d="M-13.6 -96.4L0 -112.8V-109.2L-10.6 -96.4z" fill={DACH.tief} />
      {/* First, Traufe */}
      <Fl d={re(-47, -113.6, 94, 2)} f={DACH.licht} />
      <Fl d={re(-47, -112, 94, 0.8)} f={DACH.tief} />
      <Fl d="M-1 -112.4L0 -117.6L1 -112.4z" f={DACH.licht} />
      <Fl d={reihe(48, (i) => `M${z(-71 + i * 2.96)} -89.8h2.96v0.9q-0.74 1 -1.48 0t-1.48 0z`).join('')} f={DACH.tief} />
      <Fl d={re(-71, -90.4, 142, 0.9)} f={DACH.kante} />
      {/* ---- Vor dem Haus ---- */}
      <Laub kreise={[[52, -4, 5], [47, -2.6, 3.4]]} saat={8} g={0.9} bluete={P.rot.licht} />
      <Topf x={-20.4} y={0} g={1.25} art="schwert" saat={3} f={P.petrol.licht} />
      <Topf x={16.8} y={0} g={1.15} saat={9} bluete={P.ocker.licht} />
      {/* Bougainvillea klettert links hoch */}
      <Li d="M-56.6 0q2.6 -10 0.6 -20t-1 -26M-55.6 -14q-4 -6 -3 -13" f={HOLZ.schatten} b={1.2} rund />
      <Laub kreise={[[-56, -47, 6.6], [-60.4, -41, 5], [-50.4, -51, 4.4], [-57.6, -33.6, 4.2], [-55.4, -27, 2.6], [-45.6, -52, 2.6]]} saat={31} bluete={ton(P.rot.licht, 0.03, 1.25, -14)} />
    </g>
  )
}
