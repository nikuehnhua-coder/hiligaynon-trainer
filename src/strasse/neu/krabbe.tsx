// Roxas City nennt sich „Seafood Capital“: eine geschweißte, bemalte Krabbe steht am Fischmarkt am Wasser.
import { mische, N, P } from '../farben'
import { BETON, EISEN, Fl, LAMPE, Li, re, reihe, stufen, z } from '../bauten/teile'

const seg = (x0: number, y0: number, w0: number, x1: number, y1: number, w1: number) => { const l = Math.hypot(x1 - x0, y1 - y0) || 1; const [nx, ny] = [-(y1 - y0) / l / 2, (x1 - x0) / l / 2]; return `M${z(x0 + nx * w0)} ${z(y0 + ny * w0)}L${z(x1 + nx * w1)} ${z(y1 + ny * w1)}L${z(x1 - nx * w1)} ${z(y1 - ny * w1)}L${z(x0 - nx * w0)} ${z(y0 - ny * w0)}z` }
/** Geschweißte, bemalte Krabbe auf Stahlfüßen; Füße bei y ≈ −70 */
function Krabbenskulptur() {
  const k = stufen(mische(P.rot.grund, P.terra.grund, 0.5))
  const rost = mische(P.terra.schatten, P.holz.schatten, 0.5)
  // Beine: Ansatz, Knie, Fuß auf dem Dach
  const beine = [[33, -101, 60, -117, 92, -78], [30, -97, 52, -108, 73, -68], [24, -93, 40, -100, 55, -78]]
  const panzer = 'M0 -128L9 -129L13 -125L20 -128L24 -123.500L31 -125L34 -120L41 -120.500L43 -115.500L55 -113L44 -106Q38 -95 20 -91Q8 -89 0 -89Q-8 -89 -20 -91Q-38 -95 -44 -106L-55 -113L-43 -115.500L-41 -120.500L-34 -120L-31 -125L-24 -123.500L-20 -128L-13 -125L-9 -129z'
  return (
    <g>
      {/* Stahlgestell: Schwelle auf dem Dachfirst, Stützen, Streben */}
      <Fl d={re(-46, -80, 92, 5)} f={EISEN.schatten} /><Fl d={re(-46, -80, 92, 1.300)} f={EISEN.licht} /><Fl d={re(-28, -96, 4, 17) + re(24, -96, 4, 17) + re(-2, -92, 4, 13)} f={EISEN.grund} /><Li d="M-26 -80L0 -92L26 -80M-26 -92L-44 -79M26 -92L44 -79" f={EISEN.schatten} b={1.500} /><Fl d={re(-31, -77, 10, 5) + re(21, -77, 10, 5)} f={BETON.grund} />
      {([-1, 1] as const).map((v) => {
        const s = v < 0 ? { a: k.schatten, b: k.tief, c: k.grund } : { a: k.grund, b: k.schatten, c: k.licht }
        return (
          <g key={v}>
            {beine.map(([x0, y0, x1, y1, x2, y2], i) => <g key={i}><Fl d={seg(v * x0, y0, 7, v * x1, y1, 5.4) + seg(v * x1, y1, 5.6, v * x2, y2, 1.8)} f={s.a} /><Fl d={seg(v * x0, y0 + 1.8, 2.6, v * x1, y1 + 1.6, 1.800) + seg(v * (x1 - 1.4), y1 + 1, 2, v * (x2 - 0.6), y2, 0.6)} f={s.b} /><circle cx={v * x1} cy={y1} r="3.300" fill={s.c} /><circle cx={v * x1} cy={y1} r="1.100" fill={EISEN.schatten} /><Fl d={re(v * x2 - 4, y2 - 0.6, 8, 2.4)} f={EISEN.grund} /></g>)}
            {/* Scherenarm: zwei Glieder mit Schraubgelenk, darauf die Schere */}
            <Fl d={seg(v * 34, -113, 10, v * 60, -127, 9) + seg(v * 60, -127, 10, v * 57, -141, 9)} f={s.a} /><Fl d={seg(v * 34, -110, 3.400, v * 60, -124, 3)} f={s.b} /><circle cx={v * 60} cy="-128" r="5" fill={s.c} /><circle cx={v * 60} cy="-128" r="1.700" fill={EISEN.schatten} />
            <g transform={`translate(${v * 56} -140) scale(${v * (v > 0 ? 1.08 : 0.94)} ${v > 0 ? 1.08 : 0.94}) rotate(-20)`}>
              <Fl d="M-7 2Q-14 -10 -8 -22Q-4 -34 8 -42Q8 -33 4.500 -26L6 -24L3 -21.500L4.500 -18L2 -16Q8 -18 10 -24L12.500 -23.500L12 -28L15 -28.500Q16 -35 14 -40Q22 -30 19 -16Q15 -1 4 3Q-2 5 -7 2z" f={s.a} /><Fl d="M-7 2Q-14 -10 -8 -22Q-4 -34 8 -42Q-2 -28 -3.500 -16Q-4 -5 1 3.600Q-4 4 -7 2z" f={s.b} /><Fl d="M14 -40Q22 -30 19 -16Q15 -1 4 3Q13 -6 14.500 -18Q16.500 -30 14 -40z" f={s.c} />
              <Fl d="M8 -42Q8 -37 6.600 -33L3 -36zM14 -40Q16.600 -36 17.300 -32L15.300 -31Q15.400 -36 14 -40z" f={P.creme.schatten} /><Li d="M-9.500 -10Q2 -6 15 -9" f={k.tief} b={0.8} /><circle cx="3" cy="-3" r="1.200" fill={EISEN.schatten} />
            </g>
          </g>
        )
      })}
      {/* Panzer aus gewölbten Blechen: Nähte, Nieten, Furchen, ausgeblichene Stellen */}
      <Fl d={panzer} f={k.grund} /><Fl d="M0 -89Q-8 -89 -20 -91Q-38 -95 -44 -106L-55 -113L-43 -115.500L-41 -120.500L-34 -120L-31 -125Q-38 -108 -20 -99Q0 -93 30 -96Q26 -92.500 20 -91Q8 -89 0 -89z" f={k.schatten} /><Fl d="M13 -125L20 -128L24 -123.500L31 -125L34 -120L41 -120.500L43 -115.500L55 -113L44 -106Q36 -117 13 -120.500z" f={k.licht} /><Fl d="M9 -129L13 -125L20 -128L24 -123.500L31 -125L34 -120L41 -120.500L43 -115.500L55 -113L44.500 -113.600L39.500 -118.600L32.600 -118.400L29.600 -122.800L23 -121.600L19 -125.800L12.600 -123z" f={k.kante} />
      <Li d="M-15 -117Q-9 -108 -13 -100M15 -117Q9 -108 13 -100M-11 -108.500Q0 -105 11 -108.500M-34 -113Q-26 -109 -22 -102M34 -113Q26 -109 22 -102" f={k.tief} b={1.300} /><Li d="M0 -127V-109M-42 -108H-24M24 -108H42" f={k.schatten} b={0.7} />
      <Fl d={reihe(9, (i) => `M${z(-36 + i * 9)} ${z(-97.500 + Math.abs(i - 4) * -1.500)}a0.900 0.900 0 1 0 0.100 0z`).join('')} f={k.dunkel} /><Fl d="M20 -114l8 -1.500l3 3l-4 3.500l-7 -1zM-29 -119l6 -1l2 3l-5 1.500z" f={mische(k.licht, P.creme.licht, 0.45)} /><Fl d="M-24 -91.500v6.500l1.600 -1v-5zM25 -92v7.500l1.500 -2v-6zM5 -89.500v4l1.300 0v-4z" f={rost} /><Fl d="M-41 -106l5 2l-1 3zM40 -104l-6 2.500l1.500 1.500z" f={rost} />
      {/* Mundplatten und kurze Stielaugen aus dunklem Glas */}
      <Fl d="M-8 -92h16l-2 5h-12z" f={k.tief} /><Li d="M0 -92v5" f={k.dunkel} b={0.8} />{[-1, 1].map((v) => <g key={v}><Fl d={`M${v * 5} -127l${v * 1.500} -6h${v * 3}l${v * 0.500} 6z`} f={k.schatten} /><Fl d={`M${v * 5.500} -133q0 -3.600 ${v * 2.800} -3.600t${v * 2.600} 3.600z`} f={N.dunkel} /><Fl d={re(v * 8 - 0.200, -135.600, 1.200, 1)} f={N.glas} /></g>)}
      {/* Strahler, die nachts an der Skulptur hinaufleuchten */}
      {[-38, 38].map((x) => <g key={x}><Fl d={re(x - 3, -83.500, 6, 4)} f={EISEN.dunkel} /><Fl d={re(x - 2.200, -84.400, 4.400, 1.400)} f={LAMPE} /></g>)}
    </g>
  )
}

/** Krabbe auf einem flachen Betonsockel am Strand, etwa 38 hoch */
export const Strandkrabbe = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`} data-fuss="Skulptur">
    <Fl d="M-33 1h64l-6 2.500h-62z" f="#4d4632" o={0.22} /><Fl d="M-29 0h58v-5h-58z" f={BETON.grund} /><Fl d="M-29 0h7v-5h-7z" f={BETON.schatten} /><Fl d="M-30 -5h60v-1.600h-60z" f={BETON.kante} />
    <g transform="translate(0 -5) scale(0.3) translate(0 73)"><Krabbenskulptur /></g>
  </g>
)
