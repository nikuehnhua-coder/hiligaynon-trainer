// Drei Fähren nach philippinischen Vorbildern, jede mit eigener Bauform (STIL.md §30). y = 0 ist die Wasserlinie, Bug rechts.
import { mische, N, P } from '../farben'
import { BLECH, EISEN, Fl, HOLZ, INNEN, INNEN_W, LAMPE, Li, re, reihe, stufen, Text, z, zufall } from '../bauten/teile'
import { Lkw } from './bauteile-wz'
import { Schwimmend } from './boote'
import { Anker, Bordwand, Bullaugen, Fenster, GLAS, Inseln, Lichtspiegel, Luefter, Marken, Matrose, Reling, Rettungsboot, Rost, Signalmast, Wasserpass, WEISS as W } from './schiffsteile'
import { NurNacht, NurTag } from './spaet'

const O = stufen(P.ocker.grund)
const DUNKEL = mische(N.dunkel, P.petrol.schatten, 0.35)
/** Reifen als Fender, mit Seil und Lichtkante */
export const Reifen = ({ an, r = 3.6 }: { an: [number, number][]; r?: number }) => (
  <>
    <Li d={an.map(([x, y]) => `M${z(x)} ${z(y - r)}v${z(-r * 1.6)}`).join('')} f={HOLZ.kante} b={0.7} />
    {an.map(([x, y]) => <g key={x}><circle cx={x} cy={y} r={r * 0.74} fill="none" stroke={EISEN.dunkel} strokeWidth={r * 0.56} /><path d={`M${z(x)} ${z(y - r * 0.86)}a${z(r * 0.86)} ${z(r * 0.86)} 0 0 1 ${z(r * 0.86)} ${z(r * 0.86)}`} fill="none" stroke={EISEN.licht} strokeWidth={r * 0.16} /></g>)}
  </>
)
/** Köpfe hinter Glas: sitzende Fahrgäste als ruhige Silhouetten */
const Koepfe = ({ von, y, n, schritt, g = 1, f = DUNKEL }: { von: number; y: number; n: number; schritt: number; g?: number; f?: string }) => (
  <Fl d={reihe(n, (i) => { const q = zufall(i * 3.1 + von); if (q < 0.22) return ''; const x = von + i * schritt + q * 1.6; return `M${z(x - 1.7 * g)} ${z(y - 3.4 * g)}a${z(1.7 * g)} ${z(1.9 * g)} 0 1 1 ${z(3.4 * g)} 0a${z(1.7 * g)} ${z(1.9 * g)} 0 0 1 ${z(-0.6 * g)} ${z(1.5 * g)}l${z(1.8 * g)} ${z(1.9 * g)}h${z(-5.8 * g)}l${z(1.8 * g)} ${z(-1.9 * g)}a${z(1.7 * g)} ${z(1.9 * g)} 0 0 1 ${z(-0.6 * g)} ${z(-1.5 * g)}z` }).join('')} f={f} />
)

/** ILOILO EXPRESS: schneller Katamaran mit schwarzem Fensterband, schrägen Brückenfenstern und Rettungsinseln auf dem Dach */
export function Schnellfaehre({ name }: { name: string }) {
  const T = stufen(P.petrol.grund)
  const rumpf = 'M-124 -25H70Q102 -26 132 -34Q119 -12 101 3H-116Q-123 -6 -124 -25z'
  return (
    <>
      <Schwimmend art="gross" takt={3} von={-118} bis={124} f={P.petrol.grund} tiefe={12}>
        {/* hinterer Rumpf und dunkler Tunnel dazwischen */}
        <Fl d="M60 -22Q110 -24 144 -31Q136 -10 122 3H70z" f={T.tief} /><Fl d="M96 -26Q124 -27 144 -31l-3 6.500q-20 3 -45 3z" f={T.schatten} /><Fl d="M144 -31Q136 -10 122 3h-5Q131 -12 138 -29.800z" f={T.grund} /><Fl d="M70 -5H129L122 3H70z" f={mische(P.rot.schatten, N.dunkel, 0.45)} /><Fl d="M70 -6H130l-0.800 1.200H70z" f={W.tief} />
        <Fl d={re(-131, -8, 9, 6)} f={EISEN.schatten} /><Fl d={re(-131, -8, 9, 1.4)} f={EISEN.licht} />
        <Bordwand id="schnellfaehre" umriss={rumpf} s={T} von={-126} bis={134} oben={-26} gang={9} platte={36} saat={6}>
          <Fl d="M8 3Q44 -7 74 -10T130 -31L124 -16Q100 2 76 3z" f={O.grund} /><Fl d="M34 3Q60 -4 80 -5.500T126 -20L122 -13Q100 2 80 3z" f={W.licht} />
          <Fl d="M-126 -26h15Q-110 -8 -103 3H-120z" f={T.tief} o={0.45} /><Fl d="M133 -34Q120 -12 102 3h-5Q114 -12 126 -33z" f={T.kante} o={0.8} />
          <Wasserpass von={-124} bis={112} h={6} saat={2} f={mische(P.rot.schatten, N.dunkel, 0.2)} />
        </Bordwand>
        <Fl d="M-125 -27H70Q102 -28 133 -36.500l-0.600 2.600Q102 -25 70 -24.200H-124.600z" f={EISEN.grund} /><Fl d="M-125 -27H70Q102 -28 133 -36.500v0.900Q102 -27 70 -26H-125z" f={EISEN.kante} />
        <Text x={-54} y={-11.400} g={10.500} f={N.weiss} t={name} />
        {/* Hauptkabine: fließende Form, durchgehendes Fensterband */}
        <Fl d="M-112 -27V-49Q-112 -52 -108 -52H50Q76 -51 108 -29.500V-28.500Q90 -27 70 -27z" f={W.grund} /><Fl d="M-112 -27V-49Q-112 -52 -108 -52h7v25z" f={W.schatten} /><Fl d="M50 -52Q76 -51 108 -29.500L98 -28.600Q74 -47 44 -47.500z" f={W.licht} /><Fl d="M-112 -30H98l-6 2.600L70 -27H-112z" f={W.schatten} />
        <Fl d="M-98 -47H48Q66 -46.500 86 -34H-98z" f={DUNKEL} /><Fl d="M-98 -47H48l3 1H-98z" f={GLAS} />
        <NurTag><Fl d={[-84, -46, -39, 2, 40].map((x, i) => `M${x} -34l9 -13h${i % 2 ? 3 : 7}l-9 13z`).join('')} f={N.glas} o={0.42} /></NurTag>
        <NurNacht><Fl d={reihe(11, (i) => (i % 5 === 3 ? '' : re(-97 + i * 13, -45.400, 11.400, 11))).join('') + 'M46 -45.400Q62 -45 77 -35.500V-34.400H46z'} f={INNEN_W} /></NurNacht>
        <Koepfe von={-92} y={-34} n={24} schritt={6.500} g={1.1} f={mische(DUNKEL, N.dunkel, 0.5)} />
        <Fl d={reihe(12, (i) => re(-98.600 + i * 13, -47, 1.300, 13)).join('')} f={mische(W.tief, EISEN.grund, 0.4)} />
        {/* Tür und Laufsteg mittschiffs hinten */}
        <Fl d={re(-109.500, -47, 9, 19)} f={T.grund} /><Fl d={re(-109.500, -47, 2, 19)} f={T.schatten} /><Fl d={re(-106, -44, 4, 6)} f={GLAS} />
        {/* Oberdeck */}
        <Fl d="M-82 -52V-67Q-82 -70 -78 -70H4Q22 -69 40 -52z" f={W.grund} /><Fl d="M-82 -52V-67Q-82 -70 -78 -70h6v18z" f={W.schatten} /><Fl d="M4 -70Q22 -69 40 -52H33Q18 -66 0 -66.500z" f={W.kante} />
        <Fl d="M-74 -65.500H3Q15 -65 26 -56H-74z" f={DUNKEL} /><NurTag><Fl d="M-60 -56l7 -9.500h5l-7 9.500zM-20 -56l7 -9.500h8l-7 9.500z" f={N.glas} o={0.42} /></NurTag><NurNacht><Fl d={reihe(6, (i) => (i === 2 ? '' : re(-73 + i * 13, -64.500, 11.400, 8.500))).join('')} f={INNEN_W} /></NurNacht><Koepfe von={-68} y={-56} n={12} schritt={7} g={0.9} f={mische(DUNKEL, N.dunkel, 0.5)} /><Fl d={reihe(7, (i) => re(-74.600 + i * 13, -65.500, 1.200, 9.500)).join('')} f={mische(W.tief, EISEN.grund, 0.4)} />
        <Fl d={re(-112, -53, 152, 1.600)} f={W.kante} /><Fl d={re(-110, -51.400, 146, 1.200)} f={W.tief} o={0.7} />
        {/* Brücke: nach vorn geneigte Scheiben */}
        <Fl d="M-26 -70L-22 -82H10Q20 -81 29 -70z" f={W.grund} /><Fl d="M-26 -70L-22 -82h5l-3 12z" f={W.schatten} /><Fl d="M-14 -79.500H9Q16 -79 21.500 -72H-16z" f={GLAS} /><Fl d="M-5 -72l5 -7.500h4l-5 7.500zM9 -72l3 -7h2l-2.500 7z" f={N.glas} o={0.75} /><Li d="M-4.500 -79.500l-2 7.500M7 -79.500l1 7.500" f={W.tief} b={1.200} /><NurNacht><Fl d="M-14 -79.500h9l-2 7.500h-9z" f={LAMPE} o={0.8} /></NurNacht>
        <Fl d="M-28 -83.500H12l6 1.700H-28z" f={O.grund} /><Fl d="M-28 -83.500H12l2 0.600H-28z" f={O.kante} /><Signalmast x={-14} y={-83} h={9} /><Fl d="M-1 -83.500a4 4 0 0 1 8 0z" f={W.licht} />
        <Inseln l={[[-79, -70], [-68, -70], [-57, -70], [-46, -70]]} /><Reling an={[[-82, -70], [-28, -70]]} h={4.500} schritt={7} />
        {/* Achterdeck unter dem Sonnensegel */}
        <Li d="M-108 -52v-17M-96 -52v-17M-84 -52v-17" f={W.tief} b={1.200} /><Fl d="M-114 -69q16 -4 34 0v2.200q-17 -3 -34 0z" f={O.grund} /><Fl d="M-114 -69q16 -4 34 0v0.900q-17 -3.500 -34 0z" f={O.kante} />
        <Matrose x={-105} y={-53} i={1} g={0.66} pose="winkt" /><Matrose x={-96} y={-53} i={3} g={0.66} /><Matrose x={-87} y={-53} i={4} g={0.62} /><Reling an={[[-112, -53], [-82, -53]]} h={5.500} schritt={6} />
        <Matrose x={116} y={-31} i={0} g={0.64} /><Reling an={[[104, -29.500], [116, -32], [131, -36.500]]} h={5.500} schritt={6.500} />
        <Reifen an={[[-114, -11], [10, -12], [50, -13]]} r={3.800} />
        <NurNacht><circle cx="129" cy="-39" r="1.300" fill={P.gruen.licht} /><Fl d={re(-104, -66, 4, 1.400) + re(-92, -66, 4, 1.400)} f={LAMPE} /></NurNacht>
      </Schwimmend>
      <Lichtspiegel l={[[-80, 16, 18], [-30, 20, 16], [24, 16, 18], [66, 10, 12]]} />
    </>
  )
}

/** SAN CARLOS STAR: hohes weißes Passagierschiff mit Rettungsbooten, dickem schrägem Schornstein und Brücke ganz vorn */
export function Passagierschiff({ name, f = P.blau.grund }: { name: string; f?: string }) {
  const B = stufen(f)
  const rumpf = 'M-188 -40H124Q156 -42 190 -60Q180 -26 152 3H-174Q-186 -14 -188 -40z'
  return (
    <>
      <Schwimmend art="gross" takt={4} von={-176} bis={156} f={P.blau.schatten} tiefe={15}>
        {/* Schornstein, nach hinten geneigt */}
        <Fl d="M-139 -71L-132 -109H-107L-99 -71z" f={B.grund} /><Fl d="M-139 -71L-132 -109h7.500l-4.500 38z" f={B.schatten} /><Fl d="M-107 -109L-99 -71h-6L-111 -109z" f={B.licht} /><Fl d="M-134 -98h29.300l1.600 7.500h-32.300z" f={O.grund} /><Fl d="M-134 -98h7.600l-1 7.500h-8z" f={O.schatten} /><Fl d="M-122.500 -94.200l3.300 -2.900l3.300 2.900l-3.300 2.900z" f={N.weiss} /><Fl d="M-133 -111.500h27l0.700 3.200h-28.400z" f={EISEN.dunkel} /><Li d="M-126 -111v-4M-119.500 -111v-5.500M-113 -111v-4" f={EISEN.grund} b={2.400} />
        <Bordwand id="passagierschiff" umriss={rumpf} s={W} von={-190} bis={192} oben={-42} gang={10} platte={44} saat={9}>
          <Fl d="M112 -42Q148 -42 176 -54Q166 -24 148 -4H128Q138 -24 112 -34z" f={W.schatten} o={0.8} />
          <Fl d={re(-190, -17, 384, 12)} f={B.grund} /><Fl d={re(-190, -17, 384, 2)} f={B.licht} /><Fl d={re(-190, -20.500, 384, 1.800)} f={O.grund} /><Fl d={re(-190, -9.500, 384, 6)} f={B.schatten} />
          <Wasserpass von={-190} bis={170} h={7} saat={5} />
          {/* Bug: Ausfall im Schatten, helle Kante am Steven; Heck im Schatten */}
          <Fl d="M133 -17H161L149 -4H127z" f={B.schatten} o={0.7} /><Fl d="M190 -60Q180 -26 152 3h-5Q172 -26 184 -58z" f={W.kante} /><Fl d="M-190 -42h13Q-176 -14 -164 3H-178z" f={W.tief} o={0.75} />
          {/* Heckklappe und Lotsenpforte */}
          <Li d="M-168 -37v26M-150 -37v26M-168 -37h18M-168 -11h18" f={W.dunkel} b={1} /><Fl d={reihe(4, (i) => re(-166.500, -34 + i * 5.600, 15, 1)).join('')} f={W.tief} /><Fl d={re(76, -30, 9, 13)} f={W.tief} /><Fl d={re(77, -29, 7, 12)} f={W.licht} />
          <Rost l={[[-168, -10, 5, 9], [-120, -28, 3, 11], [-62, -28, 3, 9], [36, -28, 3, 12], [88, -38, 4, 14], [-20, -38, 4, 8]]} o={0.45} />
        </Bordwand>
        <Bullaugen l={reihe(20, (i) => [-138 + i * 10.600, -31] as [number, number]).filter((_, i) => i !== 7 && i !== 14)} r={1.900} saat={4} />
        <Text x={-32} y={-22.600} g={5.400} f={B.schatten} t={name} /><Anker x={157} y={-34} g={0.72} s={W} /><Marken x={142} y={-24} n={5} f={B.grund} /><Marken x={-172} y={-24} n={4} f={B.grund} />
        <Fl d="M-189 -42H124Q156 -44 191 -62.500l-0.500 2.700Q156 -40.500 124 -39.500H-188.600z" f={B.grund} /><Fl d="M-189 -42H124Q156 -44 191 -62.500v0.900Q156 -43 124 -41H-189z" f={B.kante} />
        {/* Deck A: geschlossene Fensterreihe */}
        <Fl d="M-172 -42V-57H112L122 -42z" f={W.grund} /><Fl d={re(-172, -57, 12, 15)} f={W.schatten} /><Fl d="M106 -57h6l10 15h-8z" f={W.kante} /><Fenster l={reihe(24, (i) => [-154 + i * 10.800 + Math.floor(i / 6) * 2, -52.500, 7, 5.500] as [number, number, number, number])} hell={0.6} saat={3} />
        {/* Deck B, davor die Rettungsboote */}
        <Fl d="M-160 -57V-71H104L112 -57z" f={W.grund} /><Fl d={re(-160, -71, 11, 14)} f={W.schatten} /><Fl d={re(-150, -69, 250, 3.400)} f={W.tief} o={0.7} /><Fenster l={reihe(23, (i) => [-144 + i * 10.400, -65.500, 6.600, 5.500] as [number, number, number, number])} hell={0.45} saat={8} /><Fl d={re(-174, -58.400, 290, 2)} f={W.kante} /><Fl d={re(-172, -56.400, 284, 1.300)} f={W.tief} />
        {/* Deck C: offenes Promenadendeck mit Fahrgästen, Bänken, Sonnendach */}
        <Fl d={re(-90, -83, 176, 12)} f={mische(W.tief, INNEN, 0.35)} /><Fl d={reihe(7, (i) => re(-78 + i * 24, -80, 6, 9)).join('')} f={W.schatten} /><NurNacht><Fl d={re(-90, -83, 176, 12)} f={INNEN_W} o={0.75} /></NurNacht>
        {[-82, -68, -58, -44, -34, -14, 0, 9, 26, 48, 58, 74].map((x, i) => <Matrose key={x} x={x} y={-72} i={i} g={0.58} pose={i % 4 === 1 ? 'winkt' : i % 5 === 2 ? 'geht' : 'steht'} />)}
        <Fl d={reihe(12, (i) => re(-90 + i * 16, -83, 1.300, 12)).join('')} f={W.kante} /><Reling an={[[-160, -72], [104, -72]]} h={4.600} schritt={8} />
        <Fl d="M-96 -86H92l4 3.400H-96z" f={W.licht} /><Fl d="M-96 -83.600H96v1.800H-96z" f={W.tief} /><Fl d={re(-162, -72.400, 270, 1.800)} f={W.kante} /><Fl d={re(-160, -70.600, 264, 1.100)} f={W.tief} />
        {[-116, -74, -32, 10, 52].map((x, i) => (i ? <Rettungsboot key={x} x={x} y={-59} g={0.92} f={P.terra.grund} /> : null))}
        {/* Brücke vorn mit Nock */}
        <Fl d="M80 -72V-94H108L114 -72z" f={W.grund} /><Fl d={re(80, -94, 6, 22)} f={W.schatten} /><Fl d="M108 -94l6 22h-4l-5 -22z" f={W.kante} /><Fl d="M87 -90h21.500l2.200 8H87z" f={GLAS} /><Fl d="M91 -82l4 -8h3l-4 8zM102 -82l3 -8h2l-3 8z" f={N.glas} o={0.8} /><Li d="M93.500 -90v8M100.500 -90l0.800 8" f={W.schatten} b={1} /><Fl d={re(76, -97, 38, 3)} f={B.grund} /><Fl d={re(76, -97, 38, 0.9)} f={B.kante} /><Fl d="M110 -84h10v9h-9z" f={W.licht} /><Fl d={re(109, -85.500, 12, 1.800)} f={B.grund} /><NurNacht><Fl d="M87 -90h6v8h-6z" f={LAMPE} o={0.8} /></NurNacht>
        <Signalmast x={100} y={-97} h={18} flagge={P.rot.licht} />
        <Inseln l={[[-88, -86], [-76, -86], [-64, -86], [44, -86], [56, -86]]} g={0.9} /><Luefter x={-20} y={-86} h={6} /><Luefter x={-6} y={-86} h={6} />
        <Li d="M-160 -72L-160 -88M-150 -72v-16" f={W.tief} b={1.100} /><Fl d="M-164 -89h20v2.200h-20z" f={O.grund} /><Matrose x={-155} y={-72} i={2} g={0.5} />
        {/* Back mit Winde und Leuten */}
        <Fl d="M140 -47v-6h11v3.500z" f={P.gruen.schatten} /><circle cx="146" cy="-52" r="3.400" fill={EISEN.grund} /><circle cx="146" cy="-52" r="1.400" fill={EISEN.kante} /><Matrose x={131} y={-43.500} i={0} g={0.6} /><Matrose x={164} y={-51} i={5} g={0.6} pose="winkt" /><Reling an={[[122, -43], [152, -48], [189, -62]]} h={5} schritt={6.500} />
        <NurNacht>{[-150, -110, -48, 22].map((x) => <circle key={x} cx={x} cy="-69" r="1.100" fill={LAMPE} />)}<circle cx="115" cy="-87.500" r="1.300" fill={P.gruen.licht} /></NurNacht>
      </Schwimmend>
      <Lichtspiegel l={[[-140, 18, 20], [-84, 22, 16], [-20, 18, 20], [40, 22, 16], [96, 16, 20]]} />
    </>
  )
}

/** STRAIT RUNNER: Autofähre mit hochgeklappter Bugrampe, offenem Fahrzeugdeck und großen runden Öffnungen statt Fenstern */
export function Autofaehre({ name }: { name: string }) {
  const G = stufen(P.gruen.schatten)
  const rumpf = 'M-152 -28H116L134 -36L128 -12Q122 -3 114 3H-140Q-150 -8 -152 -28z'
  const oeff = (x: number, y: number, b: number, h: number, r = 4) => `M${x + r} ${y}h${b - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${-(b - 2 * r)}q${-r} 0 ${-r} ${-r}v${-(h - 2 * r)}q0 ${-r} ${r} ${-r}z`
  return (
    <>
      <Schwimmend art="gross" takt={5} von={-142} bis={116} f={P.gruen.schatten} tiefe={13}>
        {/* Rampe: Stahlplatte mit Rippen, Bock und Drahtseile */}
        <Li d="M100 -30V-74M108 -30V-74M97 -74h15M100 -60h8M100 -46h8" f={O.schatten} b={2.200} /><Li d="M108.600 -30V-74" f={O.kante} b={0.8} />
        <Li d="M104 -74L136 -86M104 -74L124 -58" f={EISEN.grund} b={0.9} /><circle cx="104" cy="-74" r="2.600" fill={EISEN.grund} />
        <Fl d="M112 -31L134 -88L153 -83L134 -30z" f={EISEN.grund} /><Fl d="M134 -30L153 -83l3.500 1L138 -30z" f={EISEN.schatten} /><Fl d="M112 -31L134 -88l3 0.800L115.500 -31z" f={EISEN.kante} /><Fl d="M134 -88L153 -83l3.500 1l-1.800 5l-22.700 -6z" f={O.grund} /><Fl d="M137 -87.200l4.500 1.200l-2.500 4.700l-4.500 -1.200zM145.500 -85l4.500 1.200l-2.500 4.700l-4.500 -1.200z" f={EISEN.dunkel} /><Fl d={reihe(5, (i) => { const q = 0.1 + i * 0.16; const [x, y] = [114 + q * 22, -31 - q * 57]; return `M${z(x + 2)} ${z(y)}l17 ${z(3.6 - q)}l0.900 -2.600l-17 ${z(-3.6 + q)}z` }).join('')} f={EISEN.licht} /><Rost l={[[136, -68, 5, 14], [128, -52, 5, 16]]} o={0.6} />
        {/* offenes Deck mit Lastwagen, Motorrädern, Leuten */}
        <g transform="translate(45 -28) scale(0.84)"><Lkw f={P.rot.grund} ladung="kisten" saat={3} /></g>
        <Matrose x={87} y={-28} i={0} g={0.62} pose="winkt" /><Matrose x={94} y={-28} i={2} g={0.62} />
        {/* Fahrzeugdeck unter dem Aufbau: Blick durch die Öffnungen */}
        <Fl d={re(-146, -55, 152, 27)} f={W.grund} /><Fl d={re(-146, -55, 11, 27)} f={W.schatten} /><Fl d={re(0, -55, 6, 27)} f={W.kante} />
        <g data-dunkel=""><Fl d={oeff(-131, -50, 40, 21) + oeff(-85, -50, 40, 21) + oeff(-39, -50, 34, 21)} f={INNEN} /></g><NurNacht><Fl d={oeff(-131, -50, 40, 21) + oeff(-85, -50, 40, 21) + oeff(-39, -50, 34, 21)} f={INNEN_W} o={0.55} /></NurNacht>
        <Fl d="M-129 -30v-9q0 -3 3 -3h7l5 -5h13l6 6q3 0.500 3 4v7z" f={P.blau.licht} /><Fl d="M-117.500 -42.500l3.600 -3.600h5v3.600zM-107.500 -46.100h4.500l3.600 3.600h-8.100z" f={N.glas} /><Fl d="M-129 -34h37v1.600h-37z" f={P.blau.schatten} /><circle cx="-121" cy="-31" r="3.400" fill={EISEN.dunkel} /><circle cx="-100" cy="-31" r="3.400" fill={EISEN.dunkel} />
        <Fl d="M-83 -30v-17h26l5 7h4v10z" f={P.ocker.grund} /><Fl d="M-60 -45.500h2.400l3.600 5.500h-6z" f={N.glas} /><Fl d="M-83 -47h26v1.400h-26zM-80 -40h16v1h-16z" f={O.kante} /><circle cx="-76" cy="-31" r="3.400" fill={EISEN.dunkel} /><circle cx="-55" cy="-31" r="3.400" fill={EISEN.dunkel} />
        <Matrose x={-31} y={-29} i={1} g={0.62} /><Matrose x={-22} y={-29} i={4} g={0.62} last="korb" /><Matrose x={-13} y={-29} i={5} g={0.62} />
        <Li d={oeff(-131, -50, 40, 21) + oeff(-85, -50, 40, 21) + oeff(-39, -50, 34, 21)} f={W.tief} b={1.200} /><Reling an={[[-130, -29.500], [-92, -29.500]]} h={4} schritt={7} /><Reling an={[[-84, -29.500], [-46, -29.500]]} h={4} schritt={7} /><Reling an={[[-38, -29.500], [-6, -29.500]]} h={4} schritt={7} />
        {/* Passagierdeck: runde Öffnungen, Bänke mit Fahrgästen */}
        <Fl d="M-142 -57V-75H-8L0 -57z" f={W.grund} /><Fl d={re(-142, -75, 10, 18)} f={W.schatten} /><Fl d="M-14 -75h6l8 18h-6z" f={W.kante} /><g data-dunkel=""><Fl d={reihe(6, (i) => oeff(-129 + i * 19, -71.500, 16, 11, 3.500)).join('')} f={INNEN} /></g><NurNacht><Fl d={reihe(6, (i) => oeff(-129 + i * 19, -71.500, 16, 11, 3.500)).join('')} f={INNEN_W} o={0.8} /></NurNacht>
        {reihe(12, (i) => (i === 5 || i === 8 ? null : <Matrose key={i} x={-125 + i * 9.500 - (i % 2) * 1.500} y={-58} i={i} g={0.52} halb />))}<Fl d={reihe(6, (i) => re(-128 + i * 19, -62, 14, 1.500)).join('')} f={P.terra.licht} /><Li d={reihe(6, (i) => oeff(-129 + i * 19, -71.500, 16, 11, 3.500)).join('')} f={W.tief} b={1} />
        <Fl d={re(-150, -57, 160, 2.200)} f={G.licht} /><Fl d={re(-146, -54.800, 152, 1.400)} f={W.tief} /><Rost l={[[-88, -54, 4, 14], [-42, -54, 3, 10], [1, -54, 4, 18], [-139, -54, 4, 20]]} o={0.5} />
        {/* Sonnendeck, Steuerhaus, Schornsteine */}
        <Fl d={re(-146, -77, 144, 2.400)} f={G.licht} /><Fl d={re(-146, -77, 144, 0.8)} f={G.kante} /><Reling an={[[-144, -77], [-68, -77]]} h={5} schritt={7} /><Reling an={[[-18, -77], [-4, -77]]} h={5} schritt={7} />
        <Fl d={re(-133, -84, 36, 7)} f={W.grund} /><Fl d={re(-133, -84, 8, 7)} f={W.schatten} /><Fl d={re(-134, -85, 38, 1.600)} f={G.licht} /><Fl d="M-128 -77v-20h10v20zM-113 -77v-20h10v20z" f={G.grund} /><Fl d="M-128 -77v-20h3.500v20zM-113 -77v-20h3.500v20z" f={G.schatten} /><Fl d="M-128 -91h10v4h-10zM-113 -91h10v4h-10z" f={O.grund} /><Fl d="M-129 -99h12v2.600h-12zM-114 -99h12v2.600h-12z" f={EISEN.dunkel} />
        <Fl d="M-64 -77V-94H-26L-20 -77z" f={W.grund} /><Fl d={re(-64, -94, 8, 17)} f={W.schatten} /><Fl d="M-54 -91h27.500l3 7.500H-54z" f={GLAS} /><Fl d="M-50 -83.500l4 -7.500h3l-4 7.500zM-36 -83.500l3.500 -7.500h2l-3.500 7.500z" f={N.glas} o={0.8} /><Li d="M-45 -91v7.500M-35.500 -91l0.600 7.500" f={W.schatten} b={1.100} /><Fl d={re(-68, -96.500, 46, 2.800)} f={G.licht} /><Fl d={re(-68, -96.500, 46, 0.9)} f={G.kante} /><NurNacht><Fl d={re(-54, -91, 8, 7.500)} f={LAMPE} o={0.8} /></NurNacht>
        <Signalmast x={-60} y={-96} h={13} flagge={P.rot.licht} /><Inseln l={[[-96, -77], [-85, -77]]} g={0.95} /><Matrose x={-74} y={-77} i={3} g={0.55} pose="winkt" /><Matrose x={-136} y={-77} i={1} g={0.55} /><Matrose x={-11} y={-77} i={5} g={0.55} />
        {/* Rumpf */}
        <Bordwand id="autofaehre" umriss={rumpf} s={G} von={-154} bis={136} oben={-30} gang={9} platte={34} saat={12}>
          <Fl d="M-154 -30h15Q-138 -10 -130 3H-146z" f={G.tief} o={0.6} /><Fl d="M112 -28L134 -36L128 -12Q122 -3 114 3h-9Q116 -10 112 -28z" f={G.licht} o={0.8} />
          <Wasserpass von={-154} bis={132} h={7} saat={8} />
          <Rost l={[[-128, -22, 5, 14], [-72, -22, 4, 11], [-20, -22, 6, 15], [60, -22, 5, 13], [98, -22, 4, 15], [120, -25, 5, 16]]} o={0.6} />
        </Bordwand>
        <Fl d="M-153 -30H116L135 -38.500l-1 5.500L116.500 -25H-152.600z" f={O.grund} /><Fl d="M-153 -30H116L135 -38.500l-0.200 1.300L116 -28.600H-153z" f={O.kante} /><Fl d="M-152.700 -26.200H116.300L134.400 -34l-0.300 1.400L116.500 -25H-152.600z" f={O.schatten} /><Fl d={reihe(22, (i) => re(-146 + i * 12, -28, 1, 1)).join('')} f={O.tief} />
        <Li d="M8 -30V-37H92V-30M8 -33.500H92M22 -30v-7M36 -30v-7M50 -30v-7M64 -30v-7M78 -30v-7" f={O.licht} b={1.100} />
        <Text x={-14} y={-12} g={10} f={N.weiss} t={name} /><Marken x={-140} y={-21} n={4} /><Marken x={106} y={-21} n={4} /><Reifen an={[[-112, -14], [-84, -14], [54, -14], [82, -14]]} r={4.200} />
        <NurNacht><circle cx="104" cy="-78" r="1.700" fill={LAMPE} /><circle cx="-10" cy="-80" r="1.300" fill={LAMPE} /><circle cx="20" cy="-39" r="1.200" fill={LAMPE} /><circle cx="78" cy="-39" r="1.200" fill={LAMPE} /></NurNacht>
      </Schwimmend>
      <Lichtspiegel l={[[-110, 18, 18], [-64, 18, 16], [-22, 14, 18], [22, 8, 12], [104, 8, 16]]} />
    </>
  )
}
/** Steg vom Kai (oben) zum Deck: Bohlen, Geländer. (x0, y0) am Kai, (x1, y1) am Schiff */
export const Gangway = ({ x0, y0, x1, y1 }: { x0: number; y0: number; x1: number; y1: number }) => {
  const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 4)
  const p = (t: number, h = 0) => `${z(x0 + (x1 - x0) * t)} ${z(y0 + (y1 - y0) * t - h)}`
  return <g><Li d={`M${p(0)}L${p(1)}`} f={BLECH.schatten} b={3} /><Li d={`M${p(0, 1.2)}L${p(1, 1.2)}`} f={BLECH.kante} b={0.8} /><Li d={`M${p(0, 10)}L${p(1, 10)}M${p(0, 5.5)}L${p(1, 5.5)}` + reihe(Math.max(2, Math.round(n / 2)) + 1, (i) => { const t = i / Math.max(2, Math.round(n / 2)); return `M${p(t)}L${p(t, 10)}` }).join('')} f={N.weiss} b={0.8} /></g>
}
