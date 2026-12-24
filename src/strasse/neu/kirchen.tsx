// Linie 2: zwei Ziegelkirchen nach Fotos von Nikolas. Pavia ist eine breite, flache Backsteinfront ohne Türme;
// Cabatuan eine graue, verwitterte Putzfassade zwischen zwei mächtigen, dunkelroten Türmen.
import { mische, N, P, ton } from '../farben'
import { blattAuf, bogenfeld, EISEN, Fahnen, Fl, HOLZ, INNEN, INNEN_L, INNEN_W, LAMPE, Li, re, reihe, SCHEIN, Steine, stufen, z, zufall, type Stufen } from '../bauten/teile'
import { Boden, Glocke } from './bauteile-wz'
import { Huhn } from './dorfleben'
import { Busch, graeser, LAUB, LAUB_WARM, Mensch } from './natur'
import { Kreuz } from './wahrzeichen'

const HAUT = '#a9764f'
const ring = (x: number, y: number, r: number) => `M${z(x - r)} ${z(y)}a${z(r)} ${z(r)} 0 1 0 ${z(2 * r)} 0a${z(r)} ${z(r)} 0 1 0 ${z(-2 * r)} 0z`
const rundbogen = (x: number, u: number, b: number, h: number, a = 0) => bogenfeld(x - b / 2 - a, u - h - a, b + 2 * a, h + a, b / 2 + a)
/** Ziegelwand: ruhige Lagen als feine Linien, dazu einzelne hellere und dunklere Steine, große verwaschene Flecken */
function Ziegelwand({ felder, s, saat, lage = 3.2 }: { felder: [number, number, number, number][]; s: Stufen; saat: number; lage?: number }) {
  return (
    <>
      <Fl d={felder.map(([x, y, b, h], k) => reihe(Math.floor((b * h) / 520) + 1, (i) => { const [q, r] = [zufall(saat + k * 5 + i * 1.7), zufall(saat + k * 3 + i * 2.9)]; const w = Math.min(b * 0.8, 18 + q * 16); const t = Math.min(h * 0.5, 8 + r * 9); const [px, py] = [x + q * (b - w), y + r * (h - t)]; return `M${z(px)} ${z(py + t * 0.4)}q${z(w * 0.1)} ${z(-t * 0.5)} ${z(w * 0.4)} ${z(-t * 0.34)}t${z(w * 0.46)} ${z(t * 0.1)}q${z(w * 0.2)} ${z(t * 0.4)} ${z(-w * 0.12)} ${z(t * 0.62)}t${z(-w * 0.5)} ${z(t * 0.06)}q${z(-w * 0.3)} ${z(-t * 0.1)} ${z(-w * 0.24)} ${z(-t * 0.44)}z` }).join('')).join('')} f={s.licht} o={0.3} />
      <Fl d={felder.map(([x, y, b, h]) => reihe(Math.floor(h / lage), (i) => re(x, y + (i + 0.6) * lage, b, 0.32)).join('')).join('')} f={s.schatten} o={0.5} />
      <Steine felder={felder} saat={saat} s={s} bs={6} hs={lage} dichte={0.3} fuge={0.5} />
    </>
  )
}

/* ---------------- Pavia: Santa Monica Parish Church, „Red Church“ ---------------- */
const BACKSTEIN = stufen(ton(mische(P.terra.grund, P.ocker.grund, 0.14), 0.02, 1.28))
const KALK = stufen(ton(mische(P.creme.grund, N.betonS, 0.14), 0, 0.85))
/** Glasbild: Heiliger in hellem Gewand vor blaugrauem Grund */
const Glasbild = ({ x, u, b, h, i }: { x: number; u: number; b: number; h: number; i: number }) => {
  const f = [P.rot.licht, N.weiss, P.ocker.licht, P.petrol.licht, N.weiss, P.terra.licht][i % 6]
  return <><Fl d={rundbogen(x, u, b, h)} f={mische(N.glasS, P.blau.grund, 0.42)} /><Fl d={`M${z(x - b * 0.32)} ${z(u)}l${z(b * 0.12)} ${z(-h * 0.62)}h${z(b * 0.4)}l${z(b * 0.12)} ${z(h * 0.62)}z`} f={f} /><Fl d={`M${z(x - b * 0.32)} ${z(u)}l${z(b * 0.12)} ${z(-h * 0.62)}h${z(b * 0.14)}l${z(-b * 0.02)} ${z(h * 0.62)}z`} f={ton(f, -0.12)} /><circle cx={z(x)} cy={z(u - h * 0.72)} r={z(b * 0.17)} fill={HAUT} /><Li d={`M${z(x - b * 0.24)} ${z(u - h * 0.74)}a${z(b * 0.24)} ${z(b * 0.24)} 0 0 1 ${z(b * 0.48)} 0`} f={P.ocker.licht} b={0.7} /></>
}
/** Rundfenster mit doppeltem Ring; `hell` = Kalkstein, sonst Backstein */
const Rund = ({ x, y, r, hell }: { x: number; y: number; r: number; hell?: boolean }) => {
  const s = hell ? KALK : BACKSTEIN
  return <><Fl d={ring(x - 0.7, y + 1.1, r)} f={BACKSTEIN.tief} o={0.6} /><Fl d={ring(x, y, r)} f={hell ? s.licht : s.schatten} /><Fl d={ring(x, y, r * 0.84)} f={hell ? BACKSTEIN.grund : s.licht} /><Fl d={ring(x, y, r * 0.72)} f={hell ? s.kante : s.tief} /><Fl d={ring(x, y, r * 0.6)} f={mische(N.glasS, P.blau.licht, 0.3)} /><Fl d={`M${z(x - r * 0.34)} ${z(y + r * 0.46)}q0 ${z(-r * 0.7)} ${z(r * 0.34)} ${z(-r * 0.7)}t${z(r * 0.34)} ${z(r * 0.7)}q${z(-r * 0.34)} ${z(r * 0.24)} ${z(-r * 0.68)} 0z`} f={N.weiss} /><Fl d={`M${z(x)} ${z(y - r * 0.24)}q${z(r * 0.34)} 0 ${z(r * 0.34)} ${z(r * 0.7)}l${z(-r * 0.24)} ${z(r * 0.1)}z`} f={P.rot.licht} /><circle cx={z(x)} cy={z(y - r * 0.3)} r={z(r * 0.13)} fill={HAUT} /></>
}
/** Rundes Medaillon mit griechischem Kreuz (vier gleich lange, nach außen breitere Arme) */
const Medaillon = ({ x, y, r = 4.6 }: { x: number; y: number; r?: number }) => { const [a, i] = [r * 0.74, r * 0.16]; const arm = [0, 1, 2, 3].map((k) => { const p = ([u, v]: [number, number]) => { const [c, s] = [[1, 0], [0, 1], [-1, 0], [0, -1]][k]; return `${z(x + u * c - v * s)} ${z(y + u * s + v * c)}` }; return `M${p([0, -i])}L${p([a, -a * 0.44])}L${p([a, a * 0.44])}L${p([0, i])}z` }).join(''); return <><Fl d={ring(x - 0.4, y + 0.8, r)} f={BACKSTEIN.tief} /><Fl d={ring(x, y, r)} f={KALK.licht} /><Fl d={arm} f={BACKSTEIN.schatten} /></> }
/** Pilaster aus hellen Quadern, unten vom Regen dunkel */
const Steinpfeiler = ({ x, o, u, b = 5, saat }: { x: number; o: number; u: number; b?: number; saat: number }) => { const n = Math.round((u - o) / 5.4); const h = (u - o) / n; return <><Fl d={re(x, o, b, u - o)} f={KALK.grund} /><Fl d={reihe(n, (i) => (zufall(saat + i * 2.3) > 0.55 ? re(x, o + i * h, b, h) : '')).join('')} f={KALK.licht} /><Fl d={reihe(n, (i) => (zufall(saat + i * 3.1) > 0.68 ? re(x, o + i * h, b, h) : '')).join('')} f={mische(KALK.schatten, N.asphaltL, 0.35)} /><Fl d={re(x, o, 1.3, u - o)} f={KALK.schatten} /><Fl d={re(x + b - 0.8, o, 0.8, u - o)} f={KALK.kante} /><Fl d={reihe(n - 1, (i) => re(x, o + (i + 1) * h - 0.25, b, 0.5)).join('')} f={KALK.tief} o={0.5} /></> }

export function PaviaKirche() {
  const s = BACKSTEIN
  const [W, M, U, T, G] = [96, 43, -58, -103, -134] // halbe Breite, halbe Mitte, Gesims unten, Traufe, First
  const boegen = [-27.5, 0, 27.5]
  return (
    <g>
      <Boden l={-W} r={W} />
      {/* Dach des Langhauses schaut hinter dem Giebel kaum hervor */}
      <Fl d={re(-W, T, 2 * W, -T) + `M${-M - 6} ${T}v-6L0 ${G + 3}L${M + 6} ${T - 6}v6z`} f={s.grund} />
      <Ziegelwand s={s} saat={4} felder={[[-W + 6, T + 3, W - M - 8, 40], [M + 6, T + 3, W - M - 12, 40], [-M + 6, T, 2 * M - 12, 42], [-24, T - 12, 48, 11], [-W + 6, U + 5, W - M - 10, 52], [M + 6, U + 5, W - M - 12, 52], [-M + 5, U + 4, 2 * M - 10, 7]]} />
      {/* Licht von rechts: linke Kanten und die Seite hinter der Mitte im Schatten */}
      <Fl d={re(-W, T, 5, -T) + re(-M + 5, T, 3, U - T)} f={s.schatten} o={0.55} /><Fl d={re(W - 8, T, 3, U - T) + re(M - 4, T + 2, 3, U - T - 2)} f={s.licht} o={0.6} />
      <Fahnen l={[[-84, T + 3, 6, 16], [-58, T + 3, 5, 11], [70, T + 3, 7, 14], [-22, U + 4, 6, 8], [84, U + 4, 6, 18], [-90, U + 4, 7, 22]]} auf={s.grund} o={0.34} />

      {/* ---- oben: Rundfenster, sechs schmale Bogenfenster in einer hellen Fassung ---- */}
      <Rund x={0} y={-108} r={8.8} hell /><Rund x={-69} y={-82} r={9} /><Rund x={69} y={-82} r={9} />
      <Fl d={reihe(6, (i) => rundbogen(-20.5 + i * 8.2, -66, 8.2, 24)).join('') + re(-25.500, -67, 51, 3)} f={s.tief} o={0.6} />
      <Fl d={reihe(6, (i) => rundbogen(-20 + i * 8, -67, 8, 24)).join('') + re(-25, -68.500, 50, 3)} f={KALK.licht} />
      <Fl d={reihe(6, (i) => rundbogen(-20 + i * 8, -69, 6.4, 20.600)).join('')} f={KALK.schatten} />
      {reihe(6, (i) => <Glasbild key={i} x={-19.700 + i * 8} u={-69} b={5} h={19} i={i} />)}
      <Fl d={re(-25, -68.500, 50, 0.900) + reihe(7, (i) => re(-24.700 + i * 8, -85, 1.400, 1.500)).join('')} f={KALK.kante} />

      {/* ---- unten: drei offene Bögen, Vorhalle im Schatten mit Kruzifix, Kirchentür und Marienfigur ---- */}
      <Fl d={boegen.map((x) => rundbogen(x, 0, 27, 43)).join('')} f={KALK.schatten} />
      <Fl d={boegen.map((x) => rundbogen(x, 0, 27, 43)).join('')} f={KALK.grund} />
      <Li d={boegen.map((x) => `M${x - 11.600} -29.500a11.600 11.600 0 0 1 23.200 0`).join('')} f={KALK.schatten} b={0.900} />
      <Li d={boegen.map((x) => `M${x - 13.100} -29.500a13.100 13.100 0 0 1 26.200 0`).join('')} f={KALK.kante} b={0.900} />
      <Fl d={boegen.map((x) => rundbogen(x, 0, 20, 38)).join('')} f={INNEN} />
      <Fl d={boegen.map((x) => bogenfeld(x - 8, -34.500, 18, 34.500, 9)).join('')} f={mische(s.dunkel, INNEN, 0.3)} />
      <Fl d={boegen.map((x) => re(x - 8, -5, 18, 5)).join('')} f={mische(s.tief, KALK.schatten, 0.4)} />
      {/* Tür in der Mitte: heller Steinbogen, innen Licht und Bankreihen */}
      <Fl d={rundbogen(1, -2, 14, 27)} f={KALK.schatten} /><Fl d={rundbogen(1, -2, 11, 25)} f={INNEN_W} /><Fl d={rundbogen(1, -2, 6, 17)} f={SCHEIN} o={0.6} /><Fl d="M-1 -9h4v5h-4zM0.400 -14h1.200v5h-1.200zM-0.900 -12.800h3.800v1h-3.800z" f={P.ocker.licht} /><circle cx="-1.500" cy="-18" r="1" fill={LAMPE} /><circle cx="3.500" cy="-18" r="1" fill={LAMPE} />
      {/* Kruzifix links */}
      <Fl d="M-28.300 -29h1.800v26h-1.800zM-33.500 -23.500h12.200v1.700h-12.200z" f={HOLZ.dunkel} /><Li d="M-34.500 -26.500L-27.400 -31.500L-20.300 -26.500" f={HOLZ.schatten} b={1.300} /><Fl d="M-32.500 -23.700l4.200 1.400v7.500l0.400 5h1.200l0.400 -5v-7.500l4.200 -1.400l-0.200 -1l-4.600 1h-0.900l-4.500 -1z" f={HAUT} /><Fl d="M-28.900 -16.500h3v2.600h-3z" f={N.weiss} /><circle cx="-27.400" cy="-24.400" r="1.300" fill={HAUT} />
      {/* Figur rechts */}
      <Fl d="M23.500 -10h8v7h-8z" f={KALK.schatten} /><Fl d="M24.500 -10l1.200 -9q1.800 -2.500 3.600 0l1.200 9z" f={mische(N.dunkel, P.blau.schatten, 0.4)} /><circle cx="27.500" cy="-20" r="1.500" fill={HAUT} />
      {/* Säulen zwischen den Bögen, Kapitelle */}
      {[-41.300, -13.750, 13.750, 41.300].map((x, i) => <g key={x}><Fl d={re(x - 3.300, -28, 6.600, 28)} f={KALK.grund} /><Fl d={re(x - 3.300, -28, 1.800, 28)} f={KALK.schatten} /><Fl d={re(x + 1.900, -28, 1.200, 28)} f={KALK.kante} /><Fl d={re(x - 0.300, -28, 0.600, 28)} f={KALK.tief} o={0.45} /><Fl d={re(x - 4.300, -30.500, 8.600, 3)} f={KALK.licht} /><Fl d={re(x - 4.300, -27.700, 8.600, 0.900)} f={KALK.tief} /><Fl d={re(x - 4.200, -3.600, 8.400, 3.600)} f={mische(KALK.schatten, N.asphaltL, 0.3)} /><Fahnen l={[[x - 2, -26, 4, 8 + (i % 2) * 6]]} auf={KALK.grund} o={0.4} /></g>)}
      <Medaillon x={-13.750} y={-49.500} /><Medaillon x={13.750} y={-49.500} />

      {/* ---- Seitenteile unten: Zwillingsfenster, darüber gemauerter Bogenfries ---- */}
      {[-70, 70].map((x, k) => (
        <g key={x}>
          <Fl d={reihe(9, (i) => `M${z(x - 21.500 + i * 4.900)} ${U + 6}a2.400 2.400 0 0 0 4.800 0z`).join('')} f={s.schatten} /><Fl d={reihe(9, (i) => `M${z(x - 20.500 + i * 4.900)} ${U + 6}a1.500 1.500 0 0 0 2.900 0z`).join('')} f={s.licht} />
          <Fl d={rundbogen(x - 5.700, -7, 12, 33) + rundbogen(x + 4.700, -7, 12, 33)} f={s.tief} o={0.6} /><Fl d={rundbogen(x - 5.200, -8, 12, 33) + rundbogen(x + 5.200, -8, 12, 33) + re(x - 12.500, -10, 25, 3)} f={KALK.licht} /><Fl d={rundbogen(x - 5.200, -10.500, 9, 29) + rundbogen(x + 5.200, -10.500, 9, 29)} f={KALK.schatten} />
          <Glasbild x={x - 5} u={-10.500} b={7.400} h={27.500} i={k + 2} /><Glasbild x={x + 5.400} u={-10.500} b={7.400} h={27.500} i={k * 3 + 5} /><Fl d={re(x - 12.500, -10, 25, 1)} f={KALK.kante} />
        </g>
      ))}

      {/* ---- helle Pilaster, Gesimse, flacher Giebel ---- */}
      {[-W, -M - 5, M, W - 5].map((x, i) => <g key={x}><Steinpfeiler x={x} o={T + 1} u={U} saat={i * 9 + 2} />{i % 3 === 0 && <Steinpfeiler x={x} o={U + 4} u={0} b={5} saat={i * 7 + 4} />}</g>)}
      {[-M - 6.500, M + 1.500].map((x, i) => <Steinpfeiler key={x} x={x} o={U + 4} u={0} b={5} saat={i * 5 + 31} />)}
      <Fl d={re(-W - 3, U - 3, 2 * W + 6, 6.500)} f={s.licht} /><Fl d={re(-W - 3, U + 1.500, 2 * W + 6, 2)} f={s.tief} /><Fl d={re(-W - 3, U - 3, 2 * W + 6, 1.300)} f={s.kante} />
      <Fl d={reihe(16, (i) => { const x = -W + zufall(i * 3.3) * 2 * W; return `M${z(x)} ${U - 3.200}q${z(3 + zufall(i) * 5)} -1.800 ${z(8 + zufall(i) * 9)} 0z` }).join('')} f={mische(s.dunkel, N.asphalt, 0.5)} o={0.7} />
      {[-1, 1].map((v) => { const [a, b] = v < 0 ? [-W - 5, -M - 1] : [M + 1, W + 5]; return <g key={v}><Fl d={re(a + (v < 0 ? 2 : 0), T - 2, b - a - 2, 5)} f={s.schatten} /><Fl d={re(a, T - 6, b - a, 4.500)} f={s.licht} /><Fl d={re(a, T - 1.700, b - a, 1)} f={s.tief} /><Fl d={re(a - 1, T - 8, b - a + 2, 2.200)} f={mische(s.tief, N.asphalt, 0.35)} /><Fl d={reihe(16, (i) => re(a + i * 3.300, T - 8.800, 2, 1.200)).join('')} f={s.schatten} /></g> })}
      <Fl d={`M${-M - 5} ${T - 1}L0 ${G + 9}L${M + 5} ${T - 1}v-7L0 ${G}L${-M - 5} ${T - 8}z`} f={s.schatten} />
      <Fl d={`M${-M - 5} ${T - 4}L0 ${G + 5.500}L${M + 5} ${T - 4}v-4L0 ${G}L${-M - 5} ${T - 8}z`} f={s.licht} />
      <Fl d={`M0 ${G + 5.500}L${M + 5} ${T - 4}v-4L0 ${G}z`} f={s.kante} />
      <Fl d={`M${-M - 7} ${T - 7.500}L0 ${G - 0.500}L${M + 7} ${T - 7.500}v-2.200L0 ${G - 3}L${-M - 7} ${T - 9.700}z`} f={mische(s.tief, N.asphalt, 0.35)} />
      {/* Steinkreuz mit Kleeblattenden */}
      <Fl d={`M-1.200 ${G - 2}v-15h2.400v15zM-5.500 ${G - 13}h11v2.400h-11zM-2.600 ${G - 3}h5.200l1.200 2.500h-7.600z`} f={KALK.schatten} /><Fl d={ring(0, G - 17.500, 1.900) + ring(-6, G - 11.800, 1.900) + ring(6, G - 11.800, 1.900)} f={KALK.schatten} /><Fl d={`M0.200 ${G - 2}v-15h1v15z`} f={KALK.kante} />
      {/* ein Strauch wächst aus der Traufe wie auf dem Foto */}
      <g transform={`translate(-57 ${T - 7})`}><Busch b={9} h={7} saat={3} s={LAUB_WARM} /></g>

      {/* ---- vor der Kirche: Beete, zwei Heiligenfiguren auf Ziegelsockeln ---- */}
      {[-70, 70].map((x, i) => <g key={x}><g transform={`translate(${x - 8} 3)`}><Busch b={26} h={9} saat={i + 2} bluete={P.rot.licht} /></g><g transform={`translate(${x + 11} 4)`}><Busch b={20} h={7} saat={i + 6} s={LAUB_WARM} /></g><Fl d={graeser(x - 24, x + 22, 4, 7, i + 3, 0.8)} f={LAUB.licht} /><Fl d={reihe(8, (k) => re(x - 24 + k * 6, 3, 5, 2.600)).join('')} f={KALK.licht} /></g>)}
      <Heilige x={-104} f={N.weiss} m={P.rot.grund} /><Heilige x={104} f={N.weiss} m={P.blau.licht} />
      <Mensch x={-9} y={6} hemd={N.weiss} hose={P.blau.schatten} haar="kurz" saat={3} /><Mensch x={3} y={7} hemd={P.blau.licht} hose={P.petrol.schatten} haar="lang" saat={6} spiegel />
    </g>
  )
}
/** Heiligenfigur auf Ziegelsockel, unter 30 hoch */
const Heilige = ({ x, f, m }: { x: number; f: string; m: string }) => <g transform={`translate(${x} 4)`} data-fuss="Figur"><Fl d="M-6 0h12v-9h-12z" f={BACKSTEIN.schatten} /><Fl d="M2 0h4v-9h-4z" f={BACKSTEIN.grund} /><Fl d="M-7 -11h14v2.400h-14z" f={KALK.licht} /><Fl d="M-4 -11l1 -13q3 -3.500 6 0l1 13z" f={f} /><Fl d="M-4 -11l1 -13q1.500 -1.800 3 -1.800q-2.500 5 -1.500 14.800z" f={m} /><circle cx="0" cy="-27" r="2.200" fill={HAUT} /><Fl d="M-2.400 -26q-0.600 -4 2.400 -4t2.400 4l-1 -2h-2.800z" f={m} /></g>

/* ---------------- Cabatuan: San Nicolas de Tolentino ---------------- */
const TURM = stufen(ton(mische(P.terra.schatten, P.rot.schatten, 0.26), 0.035, 0.66))
const GRAU = stufen(mische(mische(N.asphaltL, N.betonS, 0.5), P.creme.schatten, 0.4))
const RUSS = mische(N.asphaltS, P.holz.schatten, 0.3)
/** Dunkle Regenspuren unter einem Gesims: schmale, weich auslaufende Bahnen, dichter an einigen Stellen */
const zungen = (x0: number, x1: number, y: number, h: number, saat: number) => { const n = Math.max(3, Math.round((x1 - x0) / 2.6)); const w = (x1 - x0) / n; return reihe(n, (i) => { if (zufall(saat + Math.floor(i / 4) * 5.3) < 0.24) return ''; const t = h * (0.24 + zufall(saat + i * 1.9) * (0.3 + zufall(saat + Math.floor(i / 5) * 3.1) * 0.6)); const b = w * (0.6 + zufall(saat + i * 2.7) * 0.5); return `M${z(x0 + i * w)} ${z(y)}h${z(b)}l${z(-b * 0.16)} ${z(t * 0.7)}q${z(-b * 0.1)} ${z(t * 0.3)} ${z(-b * 0.34)} ${z(t * 0.3)}t${z(-b * 0.34)} ${z(-t * 0.3)}z` }).join('') }
/** Fleckiger Belag auf waagrechten Kanten */
const belag = (x0: number, x1: number, y: number, saat: number) => reihe(Math.round((x1 - x0) / 9), (i) => { const x = x0 + i * 9 + zufall(saat + i) * 5; const b = 4 + zufall(saat + i * 2) * 9; return `M${z(x)} ${z(y)}h${z(b)}q${z(-b * 0.2)} ${z(1.4 + zufall(i + saat) * 1.6)} ${z(-b * 0.6)} 1.200q${z(-b * 0.3)} 0.600 ${z(-b * 0.4)} -1.200z` }).join('')
const Doppelpilaster = ({ x, o, u }: { x: number; o: number; u: number }) => <>{[-4.600, 1.200].map((d, i) => <g key={d}><Fl d={re(x + d, o, 4.600, u - o)} f={GRAU.licht} /><Fl d={re(x + d, o, 1.200, u - o)} f={GRAU.schatten} /><Fl d={re(x + d + 3.800, o, 0.800, u - o)} f={GRAU.kante} /><Fl d={re(x + d - 0.800, o, 6.200, 2.400) + re(x + d - 0.900, u - 5, 6.400, 5)} f={GRAU.kante} /><Fl d={re(x + d - 0.800, o + 2.200, 6.200, 0.800) + re(x + d - 0.900, u - 5.600, 6.400, 0.700)} f={GRAU.tief} /><Fl d={zungen(x + d + 0.400, x + d + 4.200, o + 3, (u - o) * 0.85, x + i * 3 + 60)} f={RUSS} o={0.46} /></g>)}</>
/** Kräftiges, über den Pilastern verkröpftes Gesims */
const Gesims = ({ y, w, vor }: { y: number; w: number; vor: number[] }) => { const lage = (a: number, o: number, h: number) => re(-w - a, y + o, 2 * (w + a), h) + vor.map((x) => re(x - 7.500 - a, y + o, 15 + 2 * a, h)).join(''); return <><Fl d={lage(0, 0, 7)} f={GRAU.grund} /><Fl d={lage(1.200, -3, 3.200)} f={GRAU.licht} /><Fl d={re(-w - 3, -5 + y, 2 * w + 6, 2.400) + vor.map((x) => re(x - 10, y - 5.600, 20, 3)).join('')} f={GRAU.kante} /><Fl d={re(-w - 1, y, 2 * w + 2, 1) + re(-w, y + 6.400, 2 * w, 0.900)} f={GRAU.tief} /><Fl d={belag(-w - 2, w - 4, y - 5, y + 200)} f={RUSS} o={0.7} /></> }
/** Wandnische mit weißem Rahmen und Figur */
const Nische = ({ x, u, f, m, g = 1 }: { x: number; u: number; f: string; m: string; g?: number }) => <g transform={`translate(${x} ${u})${g === 1 ? '' : ` scale(${g})`}`}><Fl d={rundbogen(-0.500, 1, 13, 24)} f={GRAU.tief} o={0.7} /><Fl d={rundbogen(0, 0, 12, 23)} f={N.weiss} /><Fl d={rundbogen(0.500, 0, 8.600, 21)} f={mische(P.blau.licht, GRAU.tief, 0.62)} /><Fl d="M-3 -1l0.800 -10.500q2.400 -2.600 4.800 0l0.900 10.500z" f={f} /><Fl d="M-3 -1l0.800 -10.500q1 -1.200 2 -1.300q-1.700 5 -0.800 11.800z" f={m} /><circle cx="0.200" cy="-13.800" r="1.900" fill={HAUT} /><circle cx="0.200" cy="-14.200" r="3" fill="none" stroke={P.ocker.licht} strokeWidth="0.600" /><Fl d="M-7.500 -1h15v2.500h-15z" f={N.weiss} /><Fl d="M-7.500 1.200h15v0.900h-15z" f={GRAU.tief} /></g>
/** Turmgeschoss: vorn die breite Mauer, die Ecken abgeschrägt (heller rechts, dunkler links) */
const Geschoss = ({ x, u, h, b, k = 0, saat }: { x: number; u: number; h: number; b: number; k?: number; saat: number }) => { const l = x - b / 2; return <><Fl d={re(l, u - h, b, h)} f={TURM.grund} /><Ziegelwand s={TURM} saat={saat} lage={3} felder={[[l + k + 1, u - h + 3, b - 2 * k - 2, h - 5]]} />{k ? <><Fl d={re(l, u - h, k, h)} f={TURM.schatten} /><Fl d={re(l + b - k, u - h, k, h)} f={TURM.licht} /><Fl d={re(l + k - 0.300, u - h, 0.700, h) + re(l + b - k - 0.300, u - h, 0.600, h)} f={TURM.tief} o={0.7} /></> : <><Fl d={re(l, u - h, 4.500, h)} f={TURM.schatten} /><Fl d={re(l + b - 3, u - h, 3, h)} f={TURM.licht} /></>}</> }
const Turmkante = ({ x, y, b }: { x: number; y: number; b: number }) => <><Fl d={re(x - b / 2 - 2, y - 3.500, b + 4, 3.600)} f={TURM.licht} /><Fl d={re(x - b / 2 - 2, y - 3.500, b + 4, 1)} f={TURM.kante} /><Fl d={re(x - b / 2 - 1, y, b + 2, 1.200)} f={TURM.dunkel} /></>
function Ziegelturm({ x, v }: { x: number; /** innere Seite: −1 = Fassade links davon */ v: 1 | -1 }) {
  const KUPPEL = stufen(mische(mische(P.creme.schatten, P.holz.licht, 0.4), N.betonS, 0.25))
  return (
    <g>
      <Geschoss x={x} u={0} h={52} b={56} saat={x + 90} /><Geschoss x={x + v} u={-52} h={38} b={52} saat={x + 97} /><Geschoss x={x + v * 2} u={-90} h={34} b={48} k={8} saat={x + 104} />
      <Fahnen l={[[x - 18, -88, 7, 20], [x + 12, -50, 6, 24], [x - 14, -122, 6, 12]]} auf={TURM.grund} o={0.4} />
      <Turmkante x={x} y={-52} b={54} /><Turmkante x={x + v} y={-90} b={50} />
      {/* Fenster: unten vergittert, darüber dunkle Öffnung, oben Glocke im Bogen */}
      <Fl d={re(x - 9, -36, 18, 26)} f={TURM.licht} /><g data-dunkel=""><Fl d={re(x - 7, -34, 14, 23)} f={INNEN} /></g><Li d={reihe(4, (i) => `M${x - 4.500 + i * 3} -34v23`).join('') + `M${x - 7} -26h14M${x - 7} -18h14`} f={EISEN.schatten} b={0.800} /><Fl d={re(x - 10, -10.500, 20, 2)} f={TURM.kante} />
      <Fl d={re(x + v - 7.500, -83, 15, 21)} f={TURM.licht} /><g data-dunkel=""><Fl d={re(x + v - 5.500, -81, 11, 18)} f={INNEN} /><Fl d={re(x + v + 3, -81, 2.500, 18)} f={INNEN_L} /></g><Fl d={re(x + v - 8, -63, 16, 1.800)} f={TURM.kante} />
      <Fl d={rundbogen(x + v * 2, -95, 15, 23)} f={TURM.licht} /><Fl d={rundbogen(x + v * 2, -96, 11, 20)} f={INNEN} /><Fl d={rundbogen(x + v * 2 + 1.800, -96, 7, 18)} f={INNEN_W} /><Glocke x={x + v * 2} y={-108} g={0.62} s={stufen(P.ocker.schatten)} /><Fl d={re(x + v * 2 - 8, -96.500, 16, 1.800)} f={TURM.kante} />
      {/* abgetreppte Brüstung, flache helle Kuppel, kleine Laterne mit Kreuz */}
      <Turmkante x={x + v * 2} y={-124} b={48} />
      <path d={`M${x + v * 2 - 19} -130q2 -13 19 -13.500q17 0.500 19 13.500z`} fill={KUPPEL.grund} /><path d={`M${x + v * 2 - 19} -130q2 -13 19 -13.500q-10 3 -11 13.500z`} fill={KUPPEL.schatten} /><path d={`M${x + v * 2 + 19} -130q-2 -13 -19 -13.500q10 3 11.500 13.500z`} fill={KUPPEL.licht} />
      <Fl d={`M${x + v * 2 - 14} -134q3 -5 9 -7l-2 5l3 1l-5 4zM${x + v * 2 + 4} -142q6 1 9 5l-5 -1l-1 3z`} f={RUSS} o={0.4} />
      <Fl d={re(x + v * 2 - 21, -131.500, 42, 4.500) + reihe(5, (i) => re(x + v * 2 - 21 + i * 9.300, -134.500, 4.800, 3.500)).join('')} f={TURM.grund} /><Fl d={reihe(5, (i) => re(x + v * 2 - 21 + i * 9.300, -134.500, 4.800, 0.900)).join('')} f={TURM.kante} /><Fl d={re(x + v * 2 - 21, -131.500, 5, 4.500)} f={TURM.schatten} />
      <Fl d={re(x + v * 2 - 3.500, -148, 7, 5)} f={KUPPEL.licht} /><Fl d={re(x + v * 2 - 3.500, -148, 2.200, 5)} f={KUPPEL.schatten} /><Fl d={`M${x + v * 2 - 4.500} -148q4.500 -5.500 9 0z`} f={KUPPEL.grund} /><Kreuz x={x + v * 2} y={-150} h={11} f={stufen(EISEN.schatten)} />
      {/* Bewuchs in den Fugen */}
      <Fl d={graeser(x - 22, x - 8, -126, 7, x + 100, 1) + graeser(x + 8, x + 22, -92, 5, x + 104, 0.8)} f={LAUB.grund} /><Fl d={reihe(5, (i) => blattAuf(x - 20 + i * 3, -126 + (i % 2), 60 + i * 24, 6, 3)).join('')} f={LAUB.licht} />
    </g>
  )
}

export function CabatuanKirche() {
  const [W, U, T] = [58, -55, -101] // halbe Breite der Fassade, Gesims in der Mitte, Gesims oben
  return (
    <g>
      <Boden l={-114} r={114} />
      <Ziegelturm x={-85} v={1} /><Ziegelturm x={85} v={-1} />
      {/* Schatten der Türme auf der etwas zurückliegenden Fassade */}
      <Fl d={re(-W, T, 2 * W, -T)} f={GRAU.grund} />
      <Fl d={reihe(15, (i) => { const [x, y] = [-W + 6 + zufall(i * 2.1) * (2 * W - 30), -94 + zufall(i * 3.7) * 70]; const [b, h] = [12 + zufall(i) * 16, 7 + zufall(i + 5) * 12]; return `M${z(x)} ${z(y + h * 0.4)}l${z(b * 0.24)} ${z(-h * 0.4)}l${z(b * 0.44)} ${z(h * 0.12)}l${z(b * 0.32)} ${z(h * 0.5)}l${z(-b * 0.3)} ${z(h * 0.36)}l${z(-b * 0.42)} ${z(-h * 0.08)}z` }).join('')} f={GRAU.licht} o={0.55} />
      <Fl d={reihe(9, (i) => { const [x, y] = [-W + 4 + zufall(i * 4.1 + 2) * (2 * W - 24), -96 + zufall(i * 2.9 + 1) * 82]; const b = 9 + zufall(i + 9) * 10; return `M${z(x)} ${z(y)}l${z(b * 0.5)} -3l${z(b * 0.5)} 4l${z(-b * 0.3)} 6l${z(-b * 0.5)} -1z` }).join('')} f={GRAU.schatten} o={0.6} />
      <Fl d={re(-W, T, 6, -T)} f={GRAU.tief} o={0.55} /><Fl d={re(W - 3, T, 3, -T)} f={GRAU.licht} />
      <Fl d={zungen(-W, W, T + 7, 38, 3)} f={RUSS} o={0.5} /><Fl d={zungen(-W, W, U + 7, 40, 8)} f={RUSS} o={0.48} /><Fl d={re(-W, -5, 2 * W, 5) + reihe(12, (i) => `M${z(-W + i * 9.6)} -4q${z(3 + zufall(i) * 3)} ${z(-4 - zufall(i * 3) * 7)} 9.600 0z`).join('')} f={RUSS} o={0.42} />

      {/* ---- oben: Nische mit dem schwarz gekleideten Heiligen, rundes Fenster, zugemauerte Fenster ---- */}
      {[-33, 33].map((x) => <g key={x}><Fl d={re(x - 7, -83, 14, 20)} f={GRAU.kante} /><Fl d={re(x - 7, -83, 1.400, 20) + re(x - 8, -63.500, 16, 1.800)} f={GRAU.schatten} /><Fl d={re(x - 5, -81, 10, 17)} f={mische(TURM.licht, GRAU.schatten, 0.68)} /><Steine felder={[[x - 5, -81, 10, 17]]} saat={x + 40} s={stufen(mische(TURM.licht, GRAU.schatten, 0.68))} bs={3.500} hs={2} dichte={0.8} fuge={0.4} /><Fl d={re(x - 5, -81, 10, 1.800)} f={GRAU.tief} /><Fl d={`M${x - 6} -88q3 -4 6 0q3 -4 6 0l-1.500 2.500h-9z`} f={GRAU.licht} /><Fl d={`M${x - 6} -86.300h12v0.800h-12z`} f={GRAU.tief} /></g>)}
      <Nische x={0} u={-77} f={mische(N.dunkel, P.holz.schatten, 0.3)} m={N.dunkel} g={0.86} />
      <Fl d={ring(-0.500, -66.500, 7.400)} f={GRAU.tief} /><Fl d={ring(0, -67.200, 7.200)} f={GRAU.kante} /><Fl d={ring(0, -67.200, 5.600)} f={mische(TURM.grund, INNEN, 0.35)} /><Fl d="M-4 -64q2 -5 4 -3.500t4.500 -1q0 6 -4.500 6.900q-3 0 -4 -2.400z" f={TURM.licht} o={0.6} />
      {/* ---- unten: Rundbogenportal mit Brettertür, Nischen mit rot und blau gekleideten Figuren ---- */}
      <Fl d={rundbogen(-0.800, 0, 28, 45)} f={GRAU.tief} o={0.7} /><Fl d={rundbogen(0, 0, 27, 44)} f={GRAU.kante} /><Fl d={rundbogen(0, 0, 23.500, 41.500)} f={GRAU.schatten} /><Fl d={rundbogen(0, 0, 20.500, 40)} f={HOLZ.schatten} />
      <Fl d={reihe(6, (i) => { const x = -10.200 + i * 3.400; const o = 29.700 + Math.sqrt(Math.max(0, 10.200 ** 2 - (x + 1.700) ** 2)) - 1.500; return re(x + 0.300, -o, 2.800, o) }).join('')} f={mische(HOLZ.grund, P.terra.schatten, 0.5)} /><Fl d={re(-0.400, -39.500, 0.800, 39.500)} f={HOLZ.dunkel} /><Fl d={re(-10.200, -29, 20.400, 1.200) + re(-10.200, -12, 20.400, 1.200)} f={HOLZ.dunkel} o={0.6} /><circle cx="2" cy="-17" r="0.900" fill={P.ocker.licht} />
      <Fl d="M-3.400 -47.500q3.400 -3 6.800 0l-1.500 5h-3.800z" f={GRAU.kante} />
      {[[-33, P.rot.grund, P.rot.schatten], [33, P.blau.licht, P.blau.grund]].map(([x, f, m]) => <g key={x}><Fl d={re(Number(x) - 8, -47, 16, 6)} f={GRAU.licht} /><Fl d={re(Number(x) - 8, -41.600, 16, 0.900) + re(Number(x) - 8, -47, 0.900, 6)} f={GRAU.tief} /><Nische x={Number(x)} u={-13} f={String(f)} m={String(m)} /></g>)}

      {[-51, -18, 18, 51].map((x) => <g key={x}><Doppelpilaster x={x} o={T + 7} u={U - 5} /><Doppelpilaster x={x} o={U + 7} u={-6} /><Fl d={re(x - 7.500, -7, 15, 7)} f={GRAU.licht} /><Fl d={re(x - 7.500, -7, 15, 1.100)} f={GRAU.kante} /><Fl d={re(x - 7.500, -7, 2, 7)} f={GRAU.schatten} /></g>)}
      <Gesims y={U} w={W} vor={[-51, -18, 18, 51]} /><Gesims y={T} w={W} vor={[-51, -18, 18, 51]} />
      {/* goldfarbenes Relief über der Nische */}
      <Fl d="M-6 -95.500q2 -4 4 -2q0 -3.500 2 -5.500q2 2 2 5.500q2 -2 4 2q-1 3 -3.500 2.500h-5q-2.500 0.500 -3.500 -2.500z" f={P.ocker.grund} /><Fl d="M0 -103q2 2 2 5.500q2 -2 4 2l-2 0.300l-4 -1z" f={P.ocker.licht} />
      {/* ---- flacher Giebel mit dunklen, verwitterten Kanten ---- */}
      <Fl d={`M${-43} ${T - 5}L0 -127L43 ${T - 5}z`} f={GRAU.schatten} /><Fl d={`M-24 ${T - 5}L0 -119L25 ${T - 5}z`} f={GRAU.licht} /><Fl d={`M-36 ${T - 5}q8 -6 16 -7q8 -9 20 -11q12 2 20 11q9 1 16 7q-14 -4 -22 -3q-8 -5 -14 -5t-15 5q-10 -1 -21 3z`} f={RUSS} o={0.4} />
      <Fl d={`M-47 ${T - 5}L0 -131L47 ${T - 5}h-8L0 -126L-39 ${T - 5}z`} f={mische(TURM.dunkel, RUSS, 0.5)} /><Fl d={`M0 -131L47 ${T - 5}h-3L0 -129z`} f={TURM.licht} />
      <Kreuz x={0} y={-130} h={15} f={stufen(P.creme.schatten)} />
      <Fl d={graeser(38, 54, T - 5.500, 6, 4, 1) + graeser(-56, -46, T - 5.500, 5, 9, 1)} f={LAUB.grund} />

      {/* ---- am Fuß: Pflanzkästen unter den Nischen, Stufe vor der Tür, Leute nach der Messe ---- */}
      <Fl d={re(-17, -2, 34, 2.500) + re(-20, 0.400, 40, 2.500)} f={GRAU.licht} /><Fl d={re(-17, -2, 34, 0.900) + re(-20, 0.400, 40, 0.900)} f={GRAU.kante} /><Fl d={re(-20, 2.500, 40, 0.900)} f={GRAU.tief} />
      {[-33, 33].map((x, i) => <g key={x}><g transform={`translate(${x} -4)`}><Busch b={17} h={6} saat={i + 3} bluete={i ? N.weiss : P.rot.licht} /></g><Fl d={re(x - 9, -5, 18, 7)} f={GRAU.grund} /><Fl d={re(x - 9, -5, 18, 1.200)} f={GRAU.kante} /><Fl d={re(x - 9, -5, 2.500, 7)} f={GRAU.schatten} /></g>)}
      <Mensch x={-22} y={8} hemd={N.weiss} hose={P.blau.schatten} haar="lang" last="schirm" saat={3} /><Mensch x={46} y={7} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="zopf" last="korb" saat={6} />
      <g transform="translate(-60 9)"><Huhn f={N.weiss} /></g><g transform="translate(-46 11)"><Huhn hahn f={P.terra.grund} spiegel /></g>
    </g>
  )
}
