// Kleine Szenen in Teich, Reis und Blumenfeld vor der Straße. Jede kommt nur an einem Halt vor (Feld `szene` in den Ortsbildern),
// damit sich die Felder nicht wiederholen. Ursprung: Mitte der Szene, y = 0 ist der Fuß.
import { mische, N, P } from '../farben'
import { BAMBUS, EISEN, Fl, HOLZ, Li, re, reihe, stufen, z, zufall } from '../bauten/teile'
import { Carabao, REIS } from './dorfleben'
import { ImWasser } from './fels'
import { graeser, GRAS, Mensch } from './natur'

const hemd = (i: number) => [P.rot.licht, P.petrol.licht, P.ocker.licht, P.blau.licht, P.gruen.licht, N.weiss][i % 6]
const hose = (i: number) => [P.blau.schatten, P.holz.schatten, P.petrol.schatten][i % 3]

/** Ente; `f` Gefieder, `wasser` schwimmt */
export const Ente = ({ x, y, g = 1, f = N.weiss, spiegel, wasser }: { x: number; y: number; g?: number; f?: string; spiegel?: boolean; wasser?: boolean }) => (
  <g transform={`translate(${z(x)} ${z(y)}) scale(${spiegel ? -g : g} ${g})`}>
    {!wasser && <Li d="M-1 -2v2.200h1.400M1.600 -2v2.200h1.400" f={P.ocker.grund} b={0.7} />}
    <Fl d="M-7 -5.600q1.500 0.600 3 -0.400q3 -1.600 6.400 -0.200q0.600 -3 0.200 -4.200q0.600 -2 2.600 -1.600q1.800 0.600 1.200 2.800q-0.200 2.400 0.400 4q-0.400 3.200 -4.800 3.600q-6.800 0.400 -9 -4z" f={f} />
    <Fl d="M-4 -5q3 -1.400 5.600 0q-1.400 2.600 -4.400 2z" f={f === N.weiss ? P.creme.grund : P.holz.schatten} /><Fl d="M6 -10.600l2.800 0.800l-2.600 0.800z" f={P.ocker.grund} />
    <circle cx="4.700" cy="-10.400" r="0.450" fill={N.dunkel} />
    {wasser && <Li d="M-9 -1.400q3 -1.200 6 0t6 0t6 0" f={N.weiss} b={0.7} />}
  </g>
)

/** Mambusao: Bambusstangen werden als Floß zur Werkstatt gestakt, daneben kühlen sich Büffel ab */
export const Bambusfloesser = ({ saat }: { saat: number }) => (
  <g transform="scale(1.15)">
    <ellipse cx="-8" cy="5" rx="66" ry="3.600" fill="#163c3f" opacity="0.3" />
    {[0, 1].map((k) => (
      <g key={k} transform={`translate(${k * 58 - 40} ${k * 0.8})`}>
        {[0, 1].map((q) => <Fl key={q} d={reihe(6, (i) => { const [l, r] = [-30 - zufall(i + k * 7) * 5, 26 + zufall(i * 3 + k) * 5]; return re(l + i * 0.8, -4 + i * 1.500 + q * 1.100, r - l, q ? 0.500 : 1.700) }).join('')} f={q ? BAMBUS.schatten : i6(k)} />)}
        <Fl d={reihe(18, (i) => re(-28 + (i % 6) * 9.600 + zufall(i) * 3, -4 + Math.floor(i / 6) * 3, 0.700, 1.600)).join('')} f={BAMBUS.schatten} />
        <Fl d="M-20 -5h2.200l1 10.500h-2.200zM14 -5h2.200l1 10.500h-2.200z" f={HOLZ.schatten} />
      </g>
    ))}
    <Li d="M-13 1q3 1.500 6 0" f={HOLZ.licht} b={0.8} />
    <Mensch x={-52} y={1} hemd={hemd(saat + 1)} hose={hose(saat)} haar="hut" pose="winkt" saat={saat} /><Li d="M-43 -27l-13 36" f={BAMBUS.grund} b={1.400} />
    <g transform="translate(20 1)"><Mensch hemd={hemd(saat + 4)} hose={hose(saat + 1)} haar="kappe" pose="sitzt" saat={saat + 2} /></g>
    <Li d="M-82 7q7 -2.200 14 0M46 8q7 -2 13 0M-30 9.500q6 -1.600 12 0" f={N.weiss} b={0.8} />
    <ImWasser id={`bueffel-a-${saat}`} x={104} y={1} tief={12}><Carabao spiegel /></ImWasser>
    <ImWasser id={`bueffel-b-${saat}`} x={146} y={7} tief={13}><Carabao /></ImWasser>
    <ImWasser id={`bueffel-k-${saat}`} x={125} y={5} tief={7}><Mensch g={0.74} hemd={hemd(saat + 2)} hose={hose(saat)} pose="winkt" saat={saat + 3} spiegel /></ImWasser>
  </g>
)
const i6 = (k: number) => (k ? BAMBUS.licht : BAMBUS.kante)

/** Dumarao: Büffel zieht einen Schlitten voller Garben über das Stoppelfeld */
export const Garbenschlitten = ({ saat }: { saat: number }) => (
  <g transform="scale(1.1)">
    <g transform="translate(34 0)"><Carabao /></g>
    <Li d="M16 -13L-16 -4M20 -10L-14 0" f={HOLZ.licht} b={1.500} />
    <Fl d="M-60 2h48l6 -5l1.600 1.200l-6.600 6h-49z" f={HOLZ.schatten} /><Fl d="M-56 -3h40v2.200h-40z" f={HOLZ.licht} /><Fl d="M-54 -1h2.400v4h-2.400zM-22 -1h2.400v4h-2.400z" f={HOLZ.schatten} />
    {[[-50, 0], [-38, 0], [-26, 0], [-44, -9], [-32, -9], [-38, -17]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y - 3}) rotate(${(zufall(saat + i) - 0.5) * 12})`}><Fl d="M-7 0q-1 -5 1 -9q6 -3.500 12 0q2 4 1 9z" f={i % 2 ? REIS.licht : REIS.grund} /><Fl d="M-7 0q-1 -5 1 -9l2 -1q-1.400 5 -0.600 10z" f={REIS.schatten} /><Fl d="M-6.800 -4.600h13.400v1.600h-13.400z" f={P.rot.grund} /><Li d="M-3 -10l-2 -4M0 -10.500v-5M3 -10l2.400 -4" f={REIS.kante} b={0.8} /></g>)}
    <Mensch x={66} y={2} hemd={hemd(saat)} hose={hose(saat + 1)} haar="hut" pose="geht" saat={saat} /><Mensch x={-74} y={2} hemd={hemd(saat + 3)} hose={hose(saat)} haar="hut" last="korb" saat={saat + 1} />
  </g>
)

/** Barotac Viejo: nach der Ernte suchen Enten die letzten Körner, ein Hirte mit Stock passt auf */
export const Entenschar = ({ saat }: { saat: number }) => (
  <g transform="scale(1.15)">
    <Fl d={reihe(13, (i) => { const x = -44 + i * 8 + zufall(saat + i) * 5; const y = -5 + zufall(i * 3.300 + saat) * 14; return `M${z(x - 6)} ${z(y)}q6 -1.400 12 0q-6 1.600 -12 0z` }).join('')} f="#2c3a3a" o={0.2} />
    {Array.from({ length: 13 }, (_, i) => ({ x: -44 + i * 8 + zufall(saat + i) * 5, y: -5 + zufall(i * 3.3 + saat) * 14, i })).toSorted((a, b) => a.y - b.y).map((q) => <Ente key={q.i} x={q.x} y={q.y} g={0.86 + q.y / 60} f={q.i % 4 === 1 ? P.holz.licht : N.weiss} spiegel={zufall(q.i * 7) > 0.62} />)}
    <Mensch x={-64} y={3} hemd={hemd(saat + 2)} hose={hose(saat)} haar="hut" pose="winkt" saat={saat} /><Li d="M-55 -24l-7 28" f={BAMBUS.grund} b={1.300} />
    <Mensch g={0.72} x={66} y={6} hemd={hemd(saat)} hose={hose(saat + 2)} pose="geht" saat={saat + 1} spiegel />
  </g>
)

/** Junger Reis: Handtraktor zieht Furchen */
export const Handtraktor = ({ saat }: { saat: number }) => (
  <g transform="scale(1.15)">
    <Li d="M-24 -13L-54 -19M-22 -10L-52 -15" f={EISEN.schatten} b={1.600} /><Fl d="M-26 -18h24v9h-24z" f={P.rot.grund} /><Fl d="M-26 -18h24v2.200h-24z" f={P.rot.licht} /><Fl d="M-26 -11h24v2h-24z" f={P.rot.schatten} /><Fl d="M-4 -16h9v8h-9z" f={EISEN.grund} /><Fl d="M-1 -22h2.400v6h-2.400z" f={EISEN.schatten} />
    <circle cx="-15" cy="-2.500" r="9" fill="none" stroke={EISEN.schatten} strokeWidth="2" /><path d={reihe(8, (i) => { const w = (i * Math.PI) / 4; return `M-15 -2.500L${z(-15 + Math.cos(w) * 11)} ${z(-2.500 + Math.sin(w) * 11)}` }).join('')} stroke={EISEN.licht} strokeWidth="1.100" fill="none" />
    <Fl d="M-34 3q19 -4.500 40 0q-5 4 -20 4t-20 -4z" f={P.holz.licht} o={0.75} /><Li d="M-90 6q14 -2.500 30 0M-30 5.500q8 -2 14 0M-2 6q6 -2 11 0" f={N.weiss} b={0.8} />
    <Mensch x={-62} y={4} hemd={hemd(saat)} hose={hose(saat)} haar="hut" pose="winkt" saat={saat} /><Fl d="M-70 4q8 -3 17 0q-8 3 -17 0z" f={P.holz.licht} o={0.75} />
    {[34, 47, 58].map((x, i) => <Ente key={x} x={x} y={3 + i * 2.5} wasser spiegel={i === 1} />)}
  </g>
)

/** Junger Reis: Mittagspause auf dem Damm, daneben Setzlingsbündel */
export const Reispause = ({ saat }: { saat: number }) => (
  <g transform="scale(1.15)">
    <Fl d="M-60 6C-58 1 -50 2 -45 -2C-40 -7 -30 -4 -22 -6C-8 -9 6 -5 18 -7C28 -9 36 -5 41 -3C48 -1 58 -2 63 3C66 7 54 8 48 11C38 15 26 10 14 12C0 15 -12 11 -26 13C-38 15 -44 10 -52 10C-58 10 -61 9 -60 6z" f={mische(HOLZ.schatten, GRAS.schatten, 0.45)} /><Fl d="M-60 5C-58 0 -50 1 -45 -3C-40 -8 -30 -5 -22 -7C-8 -10 6 -6 18 -8C28 -10 36 -6 41 -4C48 -2 58 -3 63 2C64 5 54 5 47 8C38 11 26 7 14 9C0 12 -12 8 -26 10C-38 12 -44 7 -52 7C-58 7 -60 7 -60 5z" f={GRAS.licht} /><Fl d="M-44 4q14 -5 30 -2q12 3 -2 5q-16 1 -28 -3zM26 2q12 -5 24 -1q6 3 -6 4q-12 1 -18 -3z" f={GRAS.grund} o={0.7} /><Fl d={graeser(-50, 50, 7, 7, saat, 0.8)} f={GRAS.grund} />
    <Li d="M4 1V-38" f={HOLZ.schatten} b={1.800} /><Fl d="M-28 -28Q-18 -44 4 -46Q26 -44 36 -28Q28 -32 20 -28Q12 -32 4 -28Q-4 -32 -12 -28Q-20 -32 -28 -28z" f={P.petrol.grund} /><Fl d="M4 -46Q26 -44 36 -28Q28 -32 20 -28Q18 -39 4 -46z" f={P.petrol.licht} /><Fl d="M4 -46Q-14 -40 -12 -28Q-4 -32 4 -28z" f={P.creme.licht} />
    <Mensch x={-18} y={1} hemd={hemd(saat)} hose={hose(saat)} haar="hut" pose="sitzt" saat={saat} /><Mensch x={24} y={2} hemd={hemd(saat + 2)} hose={hose(saat + 1)} haar="zopf" pose="sitzt" saat={saat + 1} spiegel />
    <Fl d="M-4 2h14l-1.500 -5h-11z" f={BAMBUS.schatten} /><Fl d="M-3 -3h12v1.200h-12z" f={BAMBUS.kante} /><Fl d="M-1 -4q4 -3 8 0z" f={N.weiss} />
    {[66, 80, 92].map((x, i) => <g key={x} transform={`translate(${x} ${6 + (i % 2) * 5})`}><Fl d={graeser(-5, 5, 0, 11, i + saat, 2.200)} f={GRAS.licht} /><Fl d="M-4 -3h8v1.600h-8z" f={BAMBUS.kante} /></g>)}
  </g>
)

/** Blumenfeld: Gärtnerin gießt, Handkarren mit Eimern voller Schnittblumen */
export const Blumenkarren = ({ saat }: { saat: number }) => {
  const F = [P.rot, P.ocker, P.terra].map((p) => stufen(p.licht))
  return (
    <g transform="scale(1.15)">
      <Fl d="M-34 3q30 -3.500 66 0q-30 4 -66 0z" f="#2c3a3a" o={0.25} /><Li d="M26 -10L46 -15" f={HOLZ.schatten} b={1.800} /><Fl d="M-28 -12h56v5h-56z" f={HOLZ.licht} /><Fl d="M-28 -8.500h56v1.500h-56z" f={HOLZ.schatten} /><circle cx="-10" cy="-3.500" r="6.500" fill="none" stroke={HOLZ.schatten} strokeWidth="2" /><Li d="M-10 -10v13M-16.500 -3.500h13M20 -7v9" f={HOLZ.schatten} b={1.200} />
      {[-20, -7, 6, 19].map((x, i) => <g key={x} transform={`translate(${x} -12)`}><Fl d={graeser(-4, 4, -5, 10, i + saat, 1.800)} f={GRAS.schatten} /><Fl d={reihe(7, (k) => { const [a, b, r] = [-5 + k * 1.700, -11 - zufall(k + i * 5) * 6, 1.900]; return `M${z(a - r)} ${z(b)}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0z` }).join('')} f={F[i % 3].grund} /><Fl d="M-4.500 -7h9l-1.200 7h-6.600z" f={i % 2 ? EISEN.licht : P.blau.licht} /></g>)}
      <Mensch x={54} y={2} hemd={hemd(saat)} hose={hose(saat)} haar="hut" saat={saat} spiegel />
      <Mensch x={-58} y={4} hemd={hemd(saat + 3)} hose={hose(saat + 1)} haar="zopf" pose="winkt" saat={saat + 1} spiegel /><g transform="translate(-69 -14)"><Fl d="M-4 0v-7h7v7z" f={P.petrol.grund} /><Li d="M-4 -2l-6 -5M3 -6q4 0.500 0 5" f={P.petrol.schatten} b={1.100} /><Li d="M-10 -7q-4 4 -5 12M-10 -7q-2 5 -2 13" f={N.glas} b={0.7} /></g>
    </g>
  )
}

/** Blumenfeld an der Schule: Kinder fangen Schmetterlinge mit dem Netz */
export const Schmetterlinge = ({ saat }: { saat: number }) => (
  <g transform="scale(1.15)">
    <g transform="translate(-68 0) scale(-1 1)"><Mensch g={0.76} x={-34} y={2} hemd={N.weiss} hose={P.petrol.schatten} pose="winkt" saat={saat} /><Li d="M-27 -18l13 -13" f={BAMBUS.licht} b={1.200} /><Fl d="M-15 -34q7 -5 10 2q0 7 -3 12q-6 -5 -7 -14z" f={N.weiss} o={0.75} /><path d="M-15 -34q7 -5 10 2" fill="none" stroke={EISEN.licht} strokeWidth="1" /></g>
    <Mensch g={0.78} x={30} y={5} hemd={N.weiss} hose={P.rot.schatten} haar="zopf" pose="geht" saat={saat + 1} spiegel /><Mensch g={0.72} x={50} y={2} hemd={N.weiss} hose={P.petrol.schatten} pose="winkt" saat={saat + 2} spiegel />
    {[[4, -36, 0], [16, -28, 1], [-52, -30, 2], [62, -32, 0]].map(([x, y, i]) => <g key={x} transform={`translate(${x} ${y}) scale(0.5) rotate(${i * 14 - 12})`}><Fl d={`M0 0q-6 -6 -6.500 -1q0 4 6.500 3q-4 5 0 4q2 -1 0 -4q6.500 1 6.500 -3q-0.500 -5 -6.500 1z`} f={[P.ocker.licht, P.rot.licht, P.blau.licht][i]} /></g>)}
  </g>
)
