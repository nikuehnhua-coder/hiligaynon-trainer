// Oton: der Public Market nach dem Foto von Nikolas (altrosa Mittelbau mit Bogengiebel und Siegel, ockerfarbene Flügel, Galerie mit
// Pflanzen, karierte Kante). Frei ergänzt: offene Halle mit Blechdach, Stände und Verkäufer (siehe FRAGEN.md).
import { useContext, type ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { BAMBUS, BETON, BLECH, EISEN, Fahnen, Fl, HOLZ, INNEN, INNEN_L, INNEN_W, Klima, LAMPE, Li, re, reihe, SCHEIN, Steine, stufen, Text, z, zufall, type Stufen } from '../bauten/teile'
import { Boden } from './bauteile-wz'
import { Rollladen } from './laeden'
import { graeser, LAUB, LAUB_WARM, Mensch } from './natur'
import { Blechdach } from './provinz'
import { NurNacht, NurTag, Tagesphase } from './spaet'
import { FAHRZEUG_GROESSE, Tricycle } from './tricycle'

const ROSA = stufen(mische(P.terra.grund, P.rot.licht, 0.62))
const GELB = stufen(mische(P.ocker.licht, P.ocker.grund, 0.45))
const PUTZ = stufen(ton(P.creme.grund, -0.02, 0.9))
const KACHEL = stufen(mische(N.weiss, N.glas, 0.35))
const FISCH = stufen(mische(N.asphaltL, P.blau.licht, 0.32))
const FLEISCH = stufen(mische(P.rot.licht, P.terra.licht, 0.3))
const TROCKEN = stufen(mische(P.ocker.grund, P.holz.licht, 0.3))
const ALU = stufen(mische(N.asphaltL, N.weiss, 0.35))
const AUBERGINE = mische(P.rot.schatten, P.blau.schatten, 0.55)
const GRUEN_HELL = ton(P.gruen.licht, 0.14, 0.7)
const TOMATE = ton(P.rot.licht, 0.02, 1.2)
const KOHL = ton(P.gruen.licht, 0.09, 0.8)
const G = (x: number, y: number, k: ReactNode, g = 1) => <g transform={`translate(${x} ${y})${g === 1 ? '' : ` scale(${g})`}`}>{k}</g>
const rund = (x: number, y: number, r: number, q = 1) => `M${z(x - r)} ${z(y)}a${z(r)} ${z(r * q)} 0 1 0 ${z(2 * r)} 0a${z(r)} ${z(r * q)} 0 1 0 ${z(-2 * r)} 0z`
/** Fisch von der Seite, Kopf rechts */
const fisch = (x: number, y: number, l: number, h = l * 0.3) => `M${z(x)} ${z(y)}q${z(l * 0.34)} ${z(-h)} ${z(l * 0.76)} 0q${z(-l * 0.42)} ${z(h)} ${z(-l * 0.76)} 0zM${z(x + l * 0.06)} ${z(y)}l${z(-l * 0.2)} ${z(-h * 0.62)}v${z(h * 1.24)}z`
const haufen = (x: number, y: number, n: number, r: number, reihen: number, q = 1) => reihe(reihen, (k) => reihe(n - k, (i) => rund(x + i * r * 2 + k * r + (zufall(i + k * 5 + x) - 0.5) * 0.5, y - k * r * 1.5, r, q)).join('')).join('')
/** Preisschild am Stäbchen, die Zahl nur angedeutet */
const Preis = ({ x, y, f = P.rot.grund }: { x: number; y: number; f?: string }) => <g><Li d={`M${x} ${y}v-7`} f={BAMBUS.schatten} b={0.6} /><Fl d={re(x - 3.4, y - 12, 7, 5.4)} f={N.weiss} /><Li d={`M${x - 1.2} ${y - 7.4}v-3.600h1.700q1.200 0.900 0 1.900h-1.700M${x - 2.2} ${y - 10}h4M${x - 2.2} ${y - 9.200}h4`} f={f} b={0.6} /></g>
/** Ladentisch: gekachelt oder aus Holz; Oberkante bei y = −h */
const Tisch = ({ b, h = 11, art, s }: { b: number; h?: number; art: 'kachel' | 'holz'; s: Stufen }) => (
  <>
    <Fl d={re(-b / 2, -h, b, h)} f={s.grund} />
    <Li d={art === 'kachel' ? reihe(Math.floor(b / 4), (i) => `M${z(-b / 2 + i * 4)} ${-h}v${h}`).join('') + `M${z(-b / 2)} ${z(-h * 0.36)}h${b}M${z(-b / 2)} ${z(-h * 0.7)}h${b}` : reihe(Math.floor(b / 5), (i) => `M${z(-b / 2 + i * 5)} ${-h}v${h}`).join('')} f={s.schatten} b={0.5} />
    <Fl d={re(-b / 2, -h, 2.4, h) + re(-b / 2, -h + 1.8, b, 1.4) + re(-b / 2, -1.2, b, 1.2)} f={s.schatten} />
    <Fl d={re(-b / 2 - 1, -h - 0.4, b + 2, 2)} f={s.kante} />
  </>
)
const Birne = ({ x, y, l = 8 }: { x: number; y: number; l?: number }) => <><Li d={`M${x} ${y - l}V${y - 2}`} f={EISEN.dunkel} b={0.5} /><Fl d={`M${x - 2.6} ${y - 1}q0.600 -2.800 2.600 -2.800t2.600 2.800z`} f={EISEN.licht} /><circle cx={x} cy={y} r="1.500" fill={LAMPE} /></>
/** Tafel über dem Stand */
const Tafel = ({ y, t, s, g = 6 }: { y: number; t: string; s: Stufen; g?: number }) => { const b = t.length * g * 0.66 + 5; return <><Li d={`M${z(-b / 2 + 3)} ${y - 4}v4M${z(b / 2 - 3)} ${y - 4}v4`} f={EISEN.dunkel} b={0.5} /><Fl d={re(-b / 2, y, b, 8.4)} f={s.grund} /><Fl d={re(-b / 2, y, b, 0.8)} f={s.kante} /><Text x={0} y={y + 6.4} g={g} f={N.weiss} t={t} /></> }

/* ---------------- Die sechs Stände ---------------- */

const Fischstand = ({ b = 40 }: { b?: number }) => (
  <g data-fuss="Fischstand">
    <Mensch x={-8} y={-2} hemd={P.blau.licht} hose={P.blau.schatten} haar="kappe" saat={1} halb />
    <Tisch b={b} h={11} art="kachel" s={KACHEL} />
    {/* schräges Eisbett */}
    <Fl d={`M${-b / 2 + 1} -11l3 -6.500h${b - 8}l3 6.500z`} f={mische(N.glas, N.weiss, 0.6)} />
    <Fl d={reihe(16, (i) => { const x = -b / 2 + 4 + zufall(i * 3) * (b - 10); return `M${z(x)} ${z(-11.600 - zufall(i) * 4.600)}l1.400 -1l1.200 1.200l-1.400 0.900z` }).join('')} f={N.glasS} />
    <Fl d={reihe(5, (i) => fisch(-b / 2 + 4 + i * 7, -15, 8, 2.800)).join('') + fisch(-b / 2 + 6, -12.300, 15, 4) + fisch(1, -12.300, 15, 4)} f={FISCH.schatten} />
    <Fl d={reihe(5, (i) => fisch(-b / 2 + 4 + i * 7, -15.500, 7.600, 1.600)).join('') + fisch(-b / 2 + 6, -13, 14, 2.200)} f={FISCH.kante} />
    <Fl d={fisch(1, -13, 14, 2.400)} f={P.terra.licht} />
    {/* Nässe läuft herunter und spiegelt auf den Fliesen davor */}
    <Fl d={reihe(4, (i) => re(-b / 2 + 5 + i * 9.500, -10, 0.900, 4 + (i % 3) * 2)).join('')} f={N.glasS} />
    <Fl d={`M${-b / 2 - 2} 0h${b + 3}l-5 3.600h${-b + 4}z`} f={mische(N.glasS, P.petrol.licht, 0.3)} o={0.75} /><Li d={`M${-b / 2 + 4} 1.600h9M4 2.300h11`} f={N.weiss} b={0.6} />
  </g>
)
const Fleischstand = ({ b = 38 }: { b?: number }) => (
  <g data-fuss="Fleischstand">
    <Mensch x={9} y={-2} hemd={N.weiss} hose={P.blau.schatten} haar="kappe" saat={2} spiegel halb />
    <Li d={`M${-b / 2 + 1} -31h${b - 2}`} f={ALU.schatten} b={1.200} />
    {/* Keulen, Rippen, Würste an Haken */}
    <Li d={reihe(6, (i) => `M${-b / 2 + 4 + i * 6} -31v3`).join('')} f={EISEN.licht} b={0.6} />
    <Fl d={[0, 3].map((i) => { const x = -b / 2 + 4 + i * 6; return `M${x} -28.500q3 1 2.600 5.500q-0.400 4 -2.600 5.500q-3 -1.500 -2.800 -5.500q0.200 -4.500 2.800 -5.500z` }).join('') + re(-b / 2 + 8, -28.500, 4.400, 8) + re(-b / 2 + 26, -28.500, 4.400, 7)} f={FLEISCH.grund} />
    <Fl d={[0, 3].map((i) => { const x = -b / 2 + 4 + i * 6; return `M${x} -28.500q-2.600 1 -2.800 5.500q0.200 4 2.800 5.500q-1.800 -5 0 -11z` }).join('') + reihe(3, (i) => re(-b / 2 + 8, -27 + i * 2.600, 4.400, 0.800) + re(-b / 2 + 26, -27 + i * 2.300, 4.400, 0.800)).join('')} f={FLEISCH.tief} />
    <Fl d={[0, 3].map((i) => `M${-b / 2 + 2.600 + i * 6} -19.500q1.500 1.400 3 0l-1.500 2z`).join('')} f={N.weiss} />
    <Fl d={reihe(4, (i) => rund(-b / 2 + 16, -27 + i * 3.200, 1.300, 1.250) + rund(-b / 2 + 34, -27 + i * 3.200, 1.300, 1.250)).join('')} f={TOMATE} />
    <Tisch b={b} h={11} art="kachel" s={stufen(mische(P.rot.licht, P.creme.grund, 0.55))} />
    <Fl d={rund(-11, -12.200, 5, 0.450) + rund(-1, -12.200, 4.400, 0.450)} f={FLEISCH.grund} /><Fl d={rund(-12, -13, 3.400, 0.300) + rund(-1.500, -13, 2.600, 0.300)} f={FLEISCH.kante} />
    {/* Waage */}
    <Fl d="M9 -11.600h8v-5h-8zM11.600 -16.600h2.800v-1.600h-2.800zM8 -18.800h10l-1.500 1.400h-7z" f={ALU.grund} /><circle cx="13" cy="-14" r="1.900" fill={N.weiss} /><Li d="M13 -14l1 -1.200" f={P.rot.grund} b={0.5} />
  </g>
)
const Reisstand = ({ b = 40 }: { b?: number }) => {
  const f = [N.weiss, mische(P.creme.grund, P.ocker.licht, 0.35), mische(P.terra.licht, P.creme.grund, 0.35), N.weiss]
  const sack = (x: number, y: number, g: number, i: number) => (
    <g key={x} transform={`translate(${x} ${y}) scale(${g})`}>
      <Fl d="M-6 0q-1.800 -6 -0.400 -11h12.800q1.400 5 -0.400 11z" f={[BAMBUS.licht, mische(P.creme.schatten, N.weiss, 0.3)][i % 2]} /><Fl d="M-6 0q-1.800 -6 -0.400 -11h2.600q-0.800 5 0.600 11z" f={BAMBUS.schatten} />
      <Fl d="M-6 -11q5 -8 12 0z" f={f[i % 4]} /><Fl d="M-6 -11q3 -4.500 5.500 -4.300q-1.700 1.300 -1.900 4.300z" f={mische(f[i % 4], P.ocker.schatten, 0.3)} />
      <Fl d="M-7 -12q7 2.200 14 0v2.400q-7 2 -14 0z" f={mische(P.creme.grund, P.ocker.grund, 0.25)} />
    </g>
  )
  return (
    <g data-fuss="Reisstand">
      <Mensch x={4} y={-4} hemd={P.gruen.licht} hose={P.holz.schatten} haar="lang" saat={0} />
      {/* gestapelte volle Säcke */}
      <Fl d={`M${-b / 2} -1q-1.500 -3.500 0 -6h13q1.500 3 0 6zM${-b / 2 + 1} -7q-1.500 -3.500 0 -6h12q1.500 3 0 6zM${-b / 2} -13q-1.500 -3.500 0 -6h12q1.500 3 0 6z`} f={mische(P.creme.schatten, N.weiss, 0.25)} /><Fl d={`M${-b / 2 + 3} -5.500h6v2.600h-6zM${-b / 2 + 4} -11.600h6v2.600h-6zM${-b / 2 + 3} -17.600h6v2.600h-6z`} f={P.gruen.grund} /><Li d={`M${-b / 2} -7h13M${-b / 2} -13h12`} f={P.creme.schatten} b={0.7} />
      {[-3, 10].map((x, i) => sack(x + 2, -2, 0.9, i + 2))}
      {[-9, 5, 18].map((x, i) => <g key={x}>{sack(x - 1, 2, 0.96, i)}<Preis x={x} y={-11} f={[P.rot.grund, P.gruen.schatten, P.blau.grund][i]} /></g>)}
    </g>
  )
}
const Trockenfisch = ({ b = 34 }: { b?: number }) => (
  <g data-fuss="Trockenfisch">
    <Mensch x={6} y={-2} hemd={P.ocker.licht} hose={P.blau.schatten} haar="hut" saat={2} halb />
    <Li d={`M${-b / 2} -31h${b}`} f={BAMBUS.schatten} b={1} />
    {/* Bündel hängen */}
    {[-12, -5, 13].map((x, i) => <g key={x}><Li d={`M${x} -31v2`} f={BAMBUS.licht} b={0.7} /><Fl d={reihe(5, (k) => `M${z(x)} -29.500l${z(-3.600 + k * 1.500)} 9l1.800 0.400z`).join('')} f={i % 2 ? TROCKEN.licht : TROCKEN.grund} /><Fl d={`M${x - 1.200} -30h2.400v1.400h-2.400z`} f={P.rot.grund} /></g>)}
    <Tisch b={b} h={9} art="holz" s={HOLZ} />
    {/* flache Körbe, Fische im Kreis */}
    {[-9.500, 7.500].map((x, i) => <g key={x}><Fl d={rund(x, -11, 8, 0.42)} f={BAMBUS.schatten} /><Fl d={rund(x, -11.600, 7.400, 0.4)} f={BAMBUS.licht} /><Fl d={reihe(9, (k) => { const w = (k / 9) * 2 * Math.PI; return `M${z(x)} -11.800L${z(x + Math.cos(w) * 6.600 - 0.700)} ${z(-11.800 + Math.sin(w) * 2.700)}l1.600 0.500z` }).join('')} f={i ? TROCKEN.schatten : TROCKEN.grund} /></g>)}
    <Preis x={0} y={-9} />
  </g>
)
const korb = (x: number, y: number, b: number) => [`M${z(x - b / 2)} ${z(y - 5)}h${b}l-1.400 5h${z(-b + 2.8)}z`, `M${z(x - b / 2)} ${z(y - 5)}h${b}v1.300h${-b}z`]
const Gemuesestand = ({ b = 38, saat = 1 }: { b?: number; saat?: number }) => {
  const [n, w] = [3, b / 3]
  const x = (i: number) => -b / 2 + (i + 0.5) * w
  return (
    <g data-fuss="Gemüsestand">
      <Mensch x={-2} y={-3} hemd={[P.rot.licht, P.petrol.licht][saat % 2]} hose={P.holz.schatten} haar={saat % 2 ? 'zopf' : 'hut'} saat={saat} spiegel halb />
      <Fl d={re(-b / 2, -15, b, 15)} f={HOLZ.schatten} /><Fl d={re(-b / 2, -8, b, 8)} f={HOLZ.grund} />
      {/* hinten: Kohl, Tomaten, Kürbis; vorn: Auberginen, Pechay, Chili */}
      <Fl d={haufen(x(0) - 4, -20, 3, 2.700, 2)} f={KOHL} /><Fl d={haufen(x(0) - 4.500, -20.600, 3, 1.300, 1)} f={GRUEN_HELL} />
      <Fl d={haufen(x(1) - 4.500, -20, 4, 1.900, 3)} f={TOMATE} /><Fl d={haufen(x(1) - 4, -20.700, 4, 0.700, 2)} f={P.terra.licht} />
      <Fl d={rund(x(2) - 2.500, -20.500, 3.400, 0.8) + rund(x(2) + 3, -20.200, 3, 0.8)} f={P.ocker.grund} /><Li d={`M${z(x(2) - 2.5)} -23v5M${z(x(2) + 3)} -22.500v4.600`} f={P.terra.grund} b={0.7} />
      <Fl d={reihe(n, (i) => korb(x(i), -14, w - 0.8)[0]).join('')} f={BAMBUS.grund} /><Fl d={reihe(n, (i) => korb(x(i), -14, w - 0.8)[1]).join('')} f={BAMBUS.kante} />
      <Fl d={reihe(5, (i) => `M${z(x(0) - 5 + i * 2)} -11.500q1.600 -4 3.600 -1.500q0.200 2 -1 4h-2z`).join('')} f={AUBERGINE} /><Fl d={reihe(5, (i) => re(x(0) - 3.200 + i * 2, -13.600, 1.300, 1)).join('')} f={P.gruen.licht} />
      <Fl d={graeser(x(1) - 5, x(1) + 5, -8, 7, saat + 3, 1.3)} f={LAUB.licht} /><Fl d={graeser(x(1) - 5, x(1) + 5, -8, 5, saat + 7, 1)} f={LAUB_WARM.kante} />
      <Fl d={reihe(7, (i) => `M${z(x(2) - 5 + i * 1.500)} -9q0.200 -3 2 -3.600q0 2.500 -0.900 4z`).join('')} f={saat % 2 ? P.gruen.licht : TOMATE} />
      <Fl d={reihe(n, (i) => korb(x(i), -4, w - 0.4)[0]).join('')} f={BAMBUS.licht} /><Fl d={reihe(n, (i) => korb(x(i), -4, w - 0.4)[1]).join('') + reihe(n, (i) => re(x(i) - w / 2 + 1.500, -6.600, w - 4, 0.700)).join('')} f={BAMBUS.schatten} />
      <Fl d={re(-b / 2, -4, b, 1)} f={HOLZ.kante} />
    </g>
  )
}
const Topf = ({ x, y, g = 1, deckel }: { x: number; y: number; g?: number; deckel?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${g})`}><Fl d="M-6 0q-1 -4 -0.600 -8h13.200q0.400 4 -0.600 8z" f={ALU.grund} /><Fl d="M-6 0q-1 -4 -0.600 -8h3q-0.400 4 0.400 8z" f={ALU.schatten} /><Fl d="M3 -8h1.500v8h-1.500z" f={ALU.kante} /><Fl d="M-7.600 -6h1.400v2h-1.400zM6.400 -6h1.400v2h-1.400z" f={ALU.tief} />{deckel ? <><Fl d="M-7 -8q7 -4 14 0z" f={ALU.licht} /><Fl d="M-1 -11h2v1.500h-2z" f={ALU.tief} /></> : <><Fl d={rund(0, -8, 6.600, 0.200)} f={ALU.tief} /><Fl d={rund(0, -8, 5.400, 0.180)} f={TROCKEN.schatten} /></>}</g>
)
const Dampf = ({ x, y }: { x: number; y: number }) => <path className="weht" d={`M${x} ${y}q-3 -4 0 -7t0 -7q4 3 1.500 7t0.500 7z`} fill={N.weiss} opacity="0.5" />
const Garkueche = ({ b = 42, voll = true }: { b?: number; voll?: boolean }) => (
  <g data-fuss="Carinderia">
    <Mensch x={7} y={-2} hemd={P.rot.licht} hose={P.blau.schatten} haar="zopf" saat={0} spiegel halb />
    <Tisch b={b} h={12} art="holz" s={stufen(P.petrol.licht)} />
    <Topf x={-14} y={-12} g={0.95} /><Topf x={0} y={-12} g={0.86} deckel /><Topf x={15} y={-12} g={0.8} />
    <Dampf x={-14} y={-21} /><Dampf x={15} y={-20} />
    {/* Hocker und Gäste von hinten */}
    <Fl d={[-15, -3, 9].map((x) => `M${x - 3} -5.500h6v1.400h-6zM${x - 2.400} -4.200h1.200l-0.600 6.200h-1.200zM${x + 1.200} -4.200h1.200l0.600 6.200h-1.200z`).join('')} f={P.rot.grund} />
    {voll && <><Mensch x={-15.500} y={3} hemd={P.ocker.licht} hose={P.blau.schatten} pose="sitzt" saat={2} /><Mensch x={8.500} y={3} hemd={P.gruen.licht} hose={P.holz.schatten} pose="sitzt" haar="lang" saat={1} spiegel /></>}
  </g>
)

/* ---------------- Tiefe der Halle ---------------- */

/** Eine Standreihe weiter hinten: Ladentische mit Waren, Köpfe der Händler; g = Größe, y = Fuß */
function Hinterreihe({ von, bis, y, g, saat, dunst, wach }: { von: number; bis: number; y: number; g: number; saat: number; dunst: number; wach: number }) {
  const w = 25 * g
  const n = Math.floor((bis - von) / w)
  const waren = [TOMATE, KOHL, P.ocker.licht, FISCH.licht, P.terra.licht, FLEISCH.licht, N.weiss]
  const matt = (f: string) => mische(f, INNEN_W, dunst)
  const x = (i: number) => von + i * w
  return (
    <g>
      {reihe(n, (i) => i).filter((i) => zufall(saat + i * 2.7) < wach).map((i) => <circle key={i} cx={z(x(i) + w * (0.3 + zufall(i + saat) * 0.4))} cy={z(y - 18 * g)} r={z(2.5 * g)} fill={matt('#8f5c3c')} />)}
      <Fl d={reihe(n, (i) => (zufall(saat + i * 2.7) < wach ? `M${z(x(i) + w * (0.3 + zufall(i + saat) * 0.4) - 3 * g)} ${z(y - 9 * g)}q0 ${z(-6.4 * g)} ${z(3 * g)} ${z(-6.4 * g)}t${z(3 * g)} ${z(6.4 * g)}z` : '')).join('')} f={matt(P.petrol.licht)} />
      <Fl d={reihe(n, (i) => re(x(i), y - 10 * g, w - 2.4 * g, 10 * g)).join('')} f={matt(KACHEL.schatten)} /><Fl d={reihe(n, (i) => re(x(i), y - 10 * g, w - 2.4 * g, 1.4 * g)).join('')} f={matt(KACHEL.kante)} />
      {waren.map((f, k) => <Fl key={k} d={reihe(n, (i) => (i * 3 + saat) % 7 === k ? haufen(x(i) + 3 * g, y - 11.4 * g, 5, 2.1 * g, 2) : (i * 5 + saat + 2) % 7 === k ? haufen(x(i) + 12 * g, y - 11 * g, 3, 1.7 * g, 1) : '').join('')} f={matt(f)} />)}
    </g>
  )
}
const Plane = ({ x, y, b, h, f }: { x: number; y: number; b: number; h: number; f: string }) => { const s = stufen(f); return <g><Fl d={`M${x - b / 2} ${y}l1.500 ${-h + 3}q${b * 0.25} -5 ${b * 0.45} -2q${b * 0.3} -3 ${b * 0.47} 2l1.500 ${h - 3}q${-b * 0.12} 1.600 ${-b * 0.25} 0t${-b * 0.25} 0t${-b * 0.25} 0z`} f={s.grund} /><Fl d={`M${x - b / 2} ${y}l1.500 ${-h + 3}q3 -2 6 -2.600l-2 ${h}zM${x} ${y}l1 ${-h * 0.8}l2.500 ${h * 0.8}z`} f={s.schatten} /><Li d={`M${x - b / 2 + 0.6} ${y - h * 0.42}q${b / 2} 3 ${b - 1} 0`} f={P.ocker.licht} b={0.7} /></g> }

/** Halle, Galerie, Mittelbau. Mitte des Bogengiebels x = 0 */
const [L, R, M0, M1] = [-142, 186, -62, 62]
const EG = 46

export function OtonMarkt() {
  const phase = useContext(Tagesphase)
  const zu = phase === 'nacht'
  const wach = { morgen: 0.95, mittag: 0.5, abend: 0.8, nacht: 0 }[phase]
  const viel = phase === 'morgen' || phase === 'abend'
  const stand = (x: number, k: ReactNode) => <g transform={`translate(${x} 0)`}>{k}</g>
  return (
    <g>
      <Boden l={L} r={R} />
      {/* großes Hallendach mit Lüftungsaufsatz, dahinter der Rest des Markts */}
      <g transform={`translate(${(L + R) / 2} -138)`}><Fl d={re(-104, -3, 208, 10)} f={INNEN} /><Li d={reihe(40, (i) => `M${-102 + i * 5.200} -2v9`).join('')} f={BLECH.schatten} b={1.100} /></g>
      <g transform={`translate(${(L + R) / 2} -138)`}><Blechdach b={222} h={11} first={98} rost={0.5} saat={8} wb={206} /></g>
      <g transform={`translate(${(L + R) / 2} -98)`}><Blechdach b={R - L} h={34} first={106} rost={0.62} saat={5} wb={R - L} /></g>

      {/* ---- offene Halle: Boden, zwei Standreihen, Deckenbalken, Lampen in drei Tiefen ---- */}
      <g data-dunkel="">
        <Fl d={re(L, -EG, R - L, EG)} f={zu ? INNEN : INNEN_W} />
        <Fl d={`M${L} 0L${L + 24} -14H${R - 24}L${R} 0z`} f={mische(BETON.schatten, INNEN_W, zu ? 0.75 : 0.42)} />
        {!zu && <Fl d={reihe(7, (i) => `M${z(-118 + i * 44)} -1l7 -7h15l-3 7z`).join('')} f={mische(N.glasS, INNEN_W, 0.35)} o={0.6} />}
        <Fl d={reihe(9, (i) => re(L + 8 + i * 38, -38, 3, 25)).join('')} f={mische(PUTZ.schatten, INNEN_W, 0.55)} />
        {!zu && <Fl d={re(L, -40, R - L, 14)} f={SCHEIN} o={0.32} />}
        <Fl d={re(L, -EG, R - L, 4)} f={INNEN} /><Li d={reihe(17, (i) => `M${z(L + 8 + i * 20)} -42l${z((22 - (L + 8 + i * 20)) * 0.12)} 5`).join('')} f={INNEN} b={1.2} />
        {!zu && <><Hinterreihe von={L + 14} bis={R - 12} y={-13} g={0.52} saat={3} dunst={0.5} wach={wach} /><Hinterreihe von={L + 4} bis={R - 4} y={-6.500} g={0.74} saat={11} dunst={0.26} wach={wach * 0.8} /></>}
      </g>
      {!zu && <g>{reihe(9, (i) => <circle key={i} cx={-124 + i * 37} cy="-33" r="1" fill={LAMPE} />)}{reihe(8, (i) => <Birne key={i} x={-122 + i * 41} y={-32} l={9} />)}</g>}
      {!zu ? (
        <>
          {stand(-121, <Reisstand />)}{stand(-82, <Trockenfisch b={36} />)}
          {stand(-44, <Gemuesestand b={34} saat={2} />)}{stand(44, <Gemuesestand b={34} saat={3} />)}
          {stand(82, <Fleischstand />)}{stand(123, <Fischstand />)}{stand(165, <Garkueche b={38} voll={viel} />)}
          {/* Gang in der Mitte */}
          <Mensch x={-10} y={-5} g={0.86} hemd={P.rot.licht} hose={P.blau.schatten} haar="lang" last="tasche" pose="geht" saat={4} />{viel && <><Mensch x={7} y={-3} g={0.9} hemd={P.ocker.licht} hose={P.petrol.schatten} last="tasche" pose="geht" saat={1} spiegel /><Mensch x={15} y={-8} g={0.72} hemd={P.blau.licht} hose={P.holz.schatten} haar="kappe" saat={3} /></>}
        </>
      ) : (
        <>
          {([[-121, P.blau.grund], [-82, P.ocker.schatten], [-44, P.petrol.grund], [44, P.blau.grund], [82, P.rot.schatten], [123, P.petrol.grund], [165, P.blau.schatten]] as const).map(([x, f], i) => <Plane key={x} x={x} y={-1} b={34} h={15 + (i % 3) * 3} f={f} />)}
          <Birne x={-101} y={-31} /><Birne x={6} y={-30} l={11} /><Birne x={104} y={-31} />
          {/* Scherengitter vor dem Eingang */}
          <Li d={reihe(9, (i) => `M${-24 + i * 6} 0l6 -40M${-18 + i * 6} 0l-6 -40`).join('')} f={BLECH.schatten} b={0.7} />
        </>
      )}

      {/* ---- Flügel: Pfeiler, Vordach mit karierter Kante, Galerie mit Läden, ockerfarbenes Band ---- */}
      {[[L, M0], [M1, R]].map(([l, r], k) => {
        const b = r - l
        return (
          <g key={k}>
            <Fl d={re(l, -92, b, 38)} f={INNEN_L} />
            {/* Läden oben */}
            {(k ? [66, 97, 128, 158] : [-139, -101]).map((x, i) => (
              <g key={x}>
                <Fl d={re(x, -88, k ? 28 : 36, 34)} f={i % 2 ? GELB.schatten : PUTZ.schatten} />
                {(i + k) % 3 === 0 ? <><Fl d={re(x + 4, -82, 14, 28)} f={i ? INNEN_W : mische(N.glasS, P.petrol.grund, 0.4)} /><Fl d={re(x + 10.600, -82, 0.8, 28)} f={PUTZ.kante} /><Klima x={x + 22} y={-80} auf={GELB.schatten} spur={6} /></> : <Rollladen x={x + 3} y={-82} b={k ? 21 : 29} h={28} />}
                <circle cx={x + 14} cy="-88.500" r="1.200" fill={LAMPE} />
              </g>
            ))}
            <Fl d={re(l, -92, b, 6)} f={INNEN} o={0.55} />
            {/* Geländer, darüber wuchernde Pflanzen */}
            <Li d={`M${l} -66h${b}M${l} -61h${b}` + reihe(Math.floor(b / 6), (i) => `M${l + 3 + i * 6} -66v10`).join('')} f={ALU.licht} b={0.8} />
            {(k ? [[66, 122]] : [[-138, -84]]).map(([a, e]) => <g key={a}><Fl d={reihe(Math.floor((e - a) / 5), (i) => { const x = a + i * 5 + zufall(i + k * 9) * 3; const r = 3.4 + zufall(i * 3) * 2; return rund(x, -61 - zufall(i * 7) * 3, r, 0.8) }).join('')} f={LAUB.schatten} /><Fl d={reihe(Math.floor((e - a) / 5), (i) => rund(a + 1.5 + i * 5 + zufall(i + 4) * 3, -63 - zufall(i * 5) * 3, 2.8, 0.75)).join('') + reihe(Math.floor((e - a) / 9), (i) => `M${z(a + 3 + i * 9)} -60q3 5 0.600 ${z(7 + zufall(i) * 5)}q-3 -4 -2.600 ${z(-6 - zufall(i) * 5)}z`).join('')} f={LAUB.grund} /><Fl d={reihe(Math.floor((e - a) / 8), (i) => rund(a + 4 + i * 8, -65 - zufall(i * 5) * 2, 1.8, 0.7)).join('')} f={LAUB.licht} /></g>)}
            {/* Vordach: karierte Kante aus Weinrot und Weiß, darunter Schatten */}
            <Fl d={re(l - (k ? 0 : 3), -57, b + 3, 7)} f={N.weiss} /><Fl d={reihe(Math.floor(b / 12) + 1, (i) => { const x = l + i * 12; return x + 6 > r + 3 ? '' : re(x, -57, 6, 7) }).join('')} f={ROSA.grund} /><Fl d={re(l - (k ? 0 : 3), -57.600, b + 3, 1)} f={PUTZ.kante} />
            <Fl d={re(l - (k ? 0 : 3), -50, b + 3, 5)} f={GELB.licht} /><Fl d={re(l - (k ? 0 : 3), -45.600, b + 3, 1.800)} f={GELB.tief} />
            {/* Pfeiler */}
            {(k ? [103, 144, 182] : [-142, -102]).map((x) => <g key={x}><Fl d={re(x - 1, -44, 6, 44) + re(x, -92, 4, 35)} f={PUTZ.grund} /><Fl d={re(x - 1, -44, 2, 44) + re(x, -92, 1.300, 35)} f={PUTZ.schatten} /><Fl d={re(x + 4, -44, 1, 44)} f={PUTZ.kante} /><Fl d={re(x - 2, -6, 8, 6)} f={ROSA.schatten} /></g>)}
            {/* Tafeln, an den Pfeilern befestigt */}
            {k ? <g data-davor=""><Fl d={re(118, -86, 46, 9)} f={P.petrol.grund} /><Text x={141} y={-79.200} g={6} f={N.weiss} t="COPY CENTER" /></g> : <g data-davor=""><Fl d={re(-136, -86, 42, 9)} f={N.weiss} /><Text x={-115} y={-79.200} g={6} f={P.rot.grund} t="TAILORING" /></g>}
            {/* Band oben, mit Regenfahnen */}
            <Fl d={re(l - (k ? 0 : 3), -106, b + 3, 15)} f={GELB.grund} /><Fl d={re(l - (k ? 0 : 3), -106, 5, 15)} f={GELB.schatten} /><Fl d={re(l - (k ? 0 : 3), -91.500, b + 3, 1.800)} f={GELB.tief} />
            <Fahnen l={k ? [[84, -104, 6, 10], [132, -104, 5, 8], [170, -104, 7, 11]] : [[-128, -104, 6, 10], [-92, -104, 5, 8]]} auf={GELB.grund} o={0.4} />
            <Fl d={re(l - (k ? 0 : 5), -109, b + 5, 3.400)} f={PUTZ.schatten} /><Fl d={re(l - (k ? 0 : 5), -109, b + 5, 1)} f={PUTZ.kante} />
          </g>
        )
      })}

      {/* ---- Mittelbau ---- */}
      <Fl d={re(M0 - 3, -100, 3, 54)} f={GELB.tief} o={0.45} />
      {/* Blick durch die obere Öffnung ins Dachwerk */}
      <Fl d={re(M0 + 6, -94, 112, 42)} f={INNEN} />
      <Li d="M-24 -72L0 -90L24 -72M-24 -78H24M-12 -81v9M12 -81v9M0 -90v18" f={ROSTFARBE} b={1.100} /><g data-dunkel=""><Fl d={re(-24, -72, 48, 14)} f={INNEN_W} /></g><circle cx="-13" cy="-70" r="1.500" fill={LAMPE} /><circle cx="13" cy="-70" r="1.500" fill={LAMPE} /><circle cx="0" cy="-67" r="1.200" fill={LAMPE} />
      <Rollladen x={-56} y={-80} b={20} h={27} /><Fl d={re(35, -82, 21, 28)} f={mische(N.glasS, P.petrol.grund, 0.45)} /><Fl d={re(45, -82, 1, 28) + re(35, -70, 21, 0.8)} f={PUTZ.kante} /><Klima x={-34} y={-78} auf={INNEN} spur={5} />
      <path d={mittelbau()} fill={ROSA.grund} fillRule="evenodd" />
      <Fl d={re(M0, -120, 5, 68)} f={ROSA.schatten} /><Fl d={re(M1 - 3, -120, 3, 68)} f={ROSA.licht} />
      {/* Schatten unter Bögen und Sturz */}
      <Fl d={`${boegen(-58, -31)}${boegen(31, 58)}`} f={ROSA.tief} o={0.75} /><Fl d={re(-25, -96, 50, 2.4)} f={ROSA.tief} />
      {/* Fugen und Quaderkanten an den Pfeilern wie auf dem Foto */}
      <Fl d={[-62, -31, 25, 57].map((x, i) => reihe(5, (j) => re(x + (i % 3 ? 0.4 : 0), -58 - j * 8, i % 3 ? 5.6 : 5, 1.1)).join('')).join('')} f={ROSA.kante} />
      <Steine felder={[[-54, -116, 26, 12], [30, -118, 26, 14], [-20, -146, 12, 8]]} saat={6} s={ROSA} bs={7} hs={3} dichte={0.24} fuge={0.4} />
      <Fahnen l={[[-50, -128, 5, 16], [38, -128, 4, 12], [22, -138, 4, 9]]} auf={ROSA.grund} o={0.34} />
      {/* Kante des Bogengiebels: heller Wulst mit Schatten darunter */}
      <Li d={GIEBEL} f={ROSA.tief} b={5.6} /><Li d={GIEBEL} f={PUTZ.schatten} b={3.8} /><g transform="translate(0 -1.300)"><Li d={GIEBEL} f={PUTZ.kante} b={1.5} /></g>
      {/* Siegel: Sonne, Palme, Fisch (frei gestaltet) */}
      <g transform="translate(0 3.500)">
      <circle cx="-0.800" cy="-133" r="11.400" fill={ROSA.tief} /><circle cx="0" cy="-134.500" r="11" fill={P.petrol.schatten} /><circle cx="0" cy="-134.500" r="9.400" fill={P.ocker.licht} /><circle cx="0" cy="-134.500" r="7.600" fill={P.petrol.licht} />
      <Fl d="M-7.200 -132.200a7.600 7.600 0 0 0 14.400 0z" f={P.blau.grund} /><circle cx="2.600" cy="-137.500" r="2.400" fill={P.ocker.licht} /><Fl d="M-4 -131q0.500 -4 -0.200 -7l1 -0.200q0.800 3 0.600 7.200zM-3.600 -138.500q-3 -1.500 -4 0.500q2 -0.800 4 0.200q-1.500 1 -1.500 2.800q1.500 -1.600 2 -2.600q0.800 0.600 1.300 2.300q1 -2 -0.900 -3q1.500 -0.600 2.700 0.500q-0.700 -2 -3.600 -0.700z" f={P.gruen.schatten} /><Fl d={fisch(-3.500, -129.700, 8, 2.600)} f={N.weiss} />
      </g>
      {/* Schrift */}
      <Text x={0.700} y={-107.300} g={8.7} f={ROSA.tief} t="OTON PUBLIC MARKET" /><Text x={0} y={-108} g={8.7} f={N.weiss} t="OTON PUBLIC MARKET" />
      {/* Balkon, Kante, Pfeiler unten */}
      <Li d={`M-57 -64H57M-57 -59H57` + reihe(19, (i) => `M${-54 + i * 6} -64v9`).join('')} f={ALU.licht} b={0.9} />
      <Fl d={re(M0 - 2, -54, 128, 8)} f={ROSA.licht} /><Fl d={re(M0 - 2, -54, 128, 1)} f={ROSA.kante} /><Fl d={re(M0 - 2, -46.500, 128, 2)} f={ROSA.tief} />
      {[M0, -28, 22, M1 - 6].map((x) => <g key={x}><Fl d={re(x, -45, 6, 45)} f={ROSA.grund} /><Fl d={re(x, -45, 2, 45)} f={ROSA.schatten} /><Fl d={re(x + 5, -45, 1, 45)} f={ROSA.kante} /><Fl d={reihe(5, (j) => re(x, -9 - j * 8, 6, 1)).join('')} f={ROSA.kante} /><Fl d={re(x - 1, -4, 8, 4)} f={PUTZ.schatten} /></g>)}
      <NurTag><Fl d={re(-22, -45, 44, 9)} f={P.gruen.schatten} /><Text x={0} y={-38.300} g={6.2} f={N.weiss} t="FRESH DAILY" /></NurTag>
      {!zu && <>{stand(-82, <Tafel y={-42} t="DRIED FISH" s={stufen(P.terra.schatten)} g={5.2} />)}{stand(83, <Tafel y={-42} t="MEAT" s={ROT_T} />)}{stand(124, <Tafel y={-42} t="FISH" s={stufen(P.blau.grund)} />)}{stand(164, <Tafel y={-42} t="EATERY" s={stufen(P.petrol.schatten)} />)}{stand(-121, <Tafel y={-42} t="RICE" s={stufen(P.gruen.schatten)} />)}</>}
      {/* Schwalben am Dach */}
      <NurTag><Fl d="M-90 -146q3 -3 5 0q2 -3 5 0q-3 -1 -5 1.500q-2 -2.500 -5 -1.500zM-74 -153q2 -2 3.500 0q1.500 -2 3.500 0q-2 -0.700 -3.500 1q-1.500 -1.700 -3.500 -1z" f={N.dunkel} o={0.55} /></NurTag>
      <NurNacht><Mensch x={34} y={6} hemd={P.blau.schatten} hose={N.dunkel} haar="kappe" pose="sitzt" saat={2} /><Fl d="M29 0h8v1.500h-8zM30 1.500h1.200v5h-1.200zM35 1.500h1.200v5h-1.200z" f={HOLZ.schatten} /></NurNacht>
    </g>
  )
}
const ROT_T = stufen(P.rot.grund)
const ROSTFARBE = mische(P.terra.schatten, INNEN_W, 0.3)
const GIEBEL = 'M-64 -121H-51Q-44 -121 -38 -127Q-22 -146 0 -146T38 -127Q44 -121 51 -121H64'
const boegen = (l: number, r: number) => `M${l} -80q${(r - l) / 2} -15 ${r - l} 0v3q${-(r - l) / 2} -14 ${l - r} 0z`
/** Wand des Mittelbaus mit drei Öffnungen im Obergeschoss: zwei flache Bögen, in der Mitte ein breites Fenster */
const mittelbau = () => `M-62 -52V-121H-51Q-44 -121 -38 -127Q-22 -146 0 -146T38 -127Q44 -121 51 -121H62V-52zM-57 -54H-31V-80q-13 -15 -26 0zM-25 -54H25V-95H-25zM31 -54H57V-80q-13 -15 -26 0z`

/* ---------------- Vor dem Markt ---------------- */

/** Sonnenschirm mit bunten Bahnen */
export const Marktschirm = ({ x, y, h = 38, b = 40, f = [P.rot.grund, P.ocker.licht, P.petrol.licht, P.blau.licht] }: { x: number; y: number; h?: number; b?: number; f?: string[] }) => {
  const n = 6
  const k = (i: number) => -b / 2 + (i * b) / n
  return (
    <g transform={`translate(${x} ${y})`}>
      <Li d={`M0 0V${-h}`} f={ALU.schatten} b={1.4} />
      {reihe(n, (i) => <Fl key={i} d={`M0 ${-h - 9}Q${z(k(i) * 0.72)} ${-h - 7} ${z(k(i))} ${-h + 3}q${z(b / n / 2)} 2.600 ${z(b / n)} 0Q${z(k(i + 1) * 0.72)} ${-h - 7} 0 ${-h - 9}z`} f={i < 2 ? ton(f[i % f.length], -0.07) : f[i % f.length]} />)}
      <Fl d={`M-1 ${-h - 11}h2v2.600h-2z`} f={ALU.tief} />
    </g>
  )
}
/** Katze am Fischstand */
export const Katze = ({ f = P.ocker.grund, schlaeft }: { f?: string; schlaeft?: boolean }) => { const s = stufen(f); return schlaeft ? <g data-fuss="Katze"><Fl d="M-6 0q-1.500 -5 4 -5.500q6 -0.500 7.500 3q0.500 2.500 -2 2.500z" f={s.grund} /><Fl d="M3 -3.500l0.500 -2.500l1.500 1.500l1.600 -1l0.200 3q-1 2 -3.200 1.200z" f={s.licht} /><Li d="M-5 -0.500q5 -2 8 -0.500" f={s.schatten} b={1.2} rund /></g> : <g data-fuss="Katze"><path className="weht" d="M-4 -1q-5 -1 -3.500 -6q0.600 -1.500 1.600 -0.800q-1.200 4 2.400 4.600z" fill={s.schatten} /><Fl d="M-4.500 0q-1 -6 3 -7.500l3 1.500l0.800 6z" f={s.grund} /><Fl d="M-4.500 0q-1 -6 3 -7.500q-1.500 3 -0.500 7.500z" f={s.schatten} /><Fl d="M-1.600 -7q-0.400 -3 -0.200 -5l1.700 1.300h1.600l1.700 -1.300q0.600 3 -0.200 4.600q-2 2 -4.600 0.400z" f={s.licht} /><circle cx="0.300" cy="-8.800" r="0.500" fill={N.dunkel} /><circle cx="2" cy="-8.800" r="0.500" fill={N.dunkel} /></g> }

export const Kistentraeger = ({ x, y, saat, f = P.petrol.licht, spiegel }: { x: number; y: number; saat: number; f?: string; spiegel?: boolean }) => <g transform={`translate(${x} ${y}) scale(${spiegel ? -1 : 1} 1)`}><Mensch hemd={[N.weiss, P.ocker.licht, P.rot.licht][saat % 3]} hose={P.blau.schatten} haar="kappe" pose="geht" saat={saat} /><Fl d="M1 -30.500h11v6.500h-11z" f={f} /><Fl d="M1 -30.500h2.600v6.500h-2.600zM1 -27.500h11v0.900h-11z" f={ton(f, -0.1)} /><Fl d={fisch(3, -31, 7, 2) + fisch(5, -32, 6, 1.800)} f={FISCH.licht} /><Li d="M3 -17L7 -24" f="#8f5c3c" b={1.700} rund /></g>
const Einkauf = ({ x, y, saat, spiegel }: { x: number; y: number; saat: number; spiegel?: boolean }) => <g transform={`translate(${x} ${y}) scale(${spiegel ? -1 : 1} 1)`}><Mensch hemd={[P.blau.licht, P.rot.licht, P.gruen.licht, P.ocker.licht][saat % 4]} hose={P.blau.schatten} haar={(['lang', 'kurz', 'zopf', 'kappe'] as const)[saat % 4]} pose="geht" saat={saat} /><Fl d="M2.500 -11l-0.500 6.500q2.500 1.500 5 0l-0.600 -6.500q-1.900 -2 -3.900 0zM-6.500 -11l-0.500 6.500q2.300 1.500 4.600 0l-0.500 -6.500q-1.800 -2 -3.600 0z" f={N.weiss} /><Fl d="M3 -11.500q1.500 -3 3 0zM-6 -11.500q1.500 -2.500 2.800 0z" f={LAUB.licht} /></g>
/** Obst auf einem Tisch unter dem Schirm */
const Obsttisch = ({ saat = 0 }: { saat?: number }) => (
  <g data-fuss="Obsttisch">
    <Mensch x={9} y={-3} hemd={[P.petrol.licht, P.rot.licht][saat % 2]} hose={P.holz.schatten} haar={saat % 2 ? 'hut' : 'lang'} saat={saat} spiegel />
    <Fl d="M-19 -11h38v4h-38zM-17 -7h2v7h-2zM15 -7h2v7h-2z" f={HOLZ.schatten} /><Fl d="M-19 -11.600h38v1.400h-38z" f={HOLZ.kante} />
    {saat % 2 ? <><Fl d={haufen(-16, -14, 4, 2.200, 3)} f={MANGO} /><Fl d={haufen(-15.500, -14.800, 4, 0.900, 2)} f={ton(MANGO, 0.08)} /><Fl d={rund(5, -14.500, 3.400, 0.85) + rund(12, -14.500, 3.400, 0.85) + rund(8.500, -18.500, 3.200, 0.85)} f={P.gruen.schatten} /><Li d="M3 -16v4M5 -17.500v6M10.400 -16v4M12.600 -17v5M7 -20.500v4M9.500 -21v5" f={P.gruen.licht} b={0.7} /></>
      : <><Fl d={reihe(3, (i) => `M${-15 + i * 6} -12q-1.500 -5 1.600 -6.500q3 1.500 1.600 6.500z`).join('')} f={P.ocker.grund} /><Fl d={reihe(3, (i) => `M${-13.500 + i * 6} -18q-3 -3 -2.500 -5q1.500 1 2.200 2.300q0 -2.300 0.900 -3.600q0.900 1.600 0.800 3.600q0.900 -1.400 2.200 -2q0.200 2.600 -2.400 4.700z`).join('')} f={LAUB.grund} /><Fl d={reihe(5, (i) => `M${4 + i * 2.300} -19q-2 4 0.400 7.400l1.500 -0.400q-1.200 -3.500 -0.500 -6.700z`).join('')} f={P.ocker.licht} /><Fl d="M4 -20h10v1.500h-10z" f={P.gruen.schatten} /></>}
    <Fl d={korb(-12, 2, 11)[0] + korb(4, 3, 12)[0]} f={BAMBUS.grund} /><Fl d={korb(-12, 2, 11)[1] + korb(4, 3, 12)[1]} f={BAMBUS.kante} /><Fl d={haufen(-16, -4, 4, 1.500, 2)} f={P.gruen.licht} /><Fl d={haufen(0, -3, 5, 1.300, 2)} f={P.terra.licht} />
  </g>
)
const MANGO = ton(P.ocker.licht, 0.02, 1.35, -4)
/** Verkäuferin auf dem Boden: Tuch mit Gemüsehäufchen */
const Bodentuch = ({ f, saat }: { f: string; saat: number }) => <g data-fuss="Bodentuch"><Fl d="M-17 -5h34l4 6h-42z" f={f} /><Fl d="M-21 1h42v1.200h-42z" f={ton(f, -0.12)} /><Fl d={haufen(-14, -3, 3, 1.700, 2)} f={saat % 2 ? TOMATE : P.gruen.licht} /><Fl d={haufen(-1, -2, 3, 1.700, 2)} f={saat % 2 ? KOHL : P.ocker.licht} /><Fl d={graeser(8, 17, -1, 6, saat, 1.4)} f={LAUB.licht} /><Fl d="M-27 -9.600h9v1.800h-9zM-26.400 -7.800h1.500v8h-1.500zM-20 -7.800h1.500v8h-1.500z" f={HOLZ.schatten} /><Mensch x={-22} y={0} hemd={P.ocker.licht} hose={P.rot.schatten} haar="hut" pose="sitzt" saat={saat} /></g>
/** Handkarren mit gestapelten Kisten */
const Kistenkarre = () => <g data-fuss="Kistenkarre"><Li d="M-14 -6L13 -4M-14 -6l-7 -8" f={HOLZ.licht} b={1.8} /><circle cx="6" cy="-3.500" r="3.500" fill={EISEN.dunkel} /><circle cx="6" cy="-3.500" r="1.500" fill={ALU.licht} /><Fl d="M-11 -6h1.500v6h-1.500z" f={HOLZ.schatten} /><Fl d="M-10 -14h11v8h-11zM-6 -21h12v7h-12z" f={P.petrol.licht} /><Fl d="M2 -13h11v8h-11z" f={P.rot.licht} /><Fl d="M-10 -14h2.500v8h-2.500zM-6 -21h2.500v7h-2.500zM-10 -10.500h11v1h-11zM-6 -18h12v1h-12z" f={P.petrol.grund} /><Fl d="M2 -13h2.500v8h-2.500zM2 -9.500h11v1h-11z" f={P.rot.grund} /></g>

/** Alles, was vor der Halle steht: links Obst, rechts Fisch mit Katze, außen Tricycles (plaetze.tsx) */
export function Marktvorplatz() {
  const phase = useContext(Tagesphase)
  const [voll, da] = [phase === 'morgen', phase !== 'nacht']
  const viel = voll || phase === 'abend'
  const X = 38 // Mitte des Markts von der Haltestelle aus
  if (!da) return <>{G(X + 150, 14, <Katze schlaeft />)}{G(X - 112, 22, <Plane x={0} y={0} b={36} h={17} f={P.blau.grund} />)}{G(X + 132, 26, <Plane x={0} y={0} b={34} h={15} f={P.petrol.grund} />)}</>
  return (
    <>
      {G(X + 112, 9, <Katze />)}
      <Einkauf x={X + 90} y={12} saat={2} />{viel && <Einkauf x={X + 66} y={13} saat={1} spiegel />}<Kistentraeger x={X - 64} y={14} saat={1} />{voll && <><Mensch x={X - 100} y={9} hemd={P.rot.licht} hose={P.blau.schatten} haar="zopf" last="tasche" saat={5} /><Mensch x={X + 130} y={10} hemd={P.gruen.licht} hose={P.holz.schatten} haar="lang" last="tasche" saat={3} spiegel /></>}
      {/* links: Obst unter dem Schirm, davor Gemüse auf dem Tuch */}
      <Marktschirm x={X - 120} y={27} b={42} h={31} />{G(X - 121, 28, <Obsttisch saat={1} />)}
      {viel && G(X - 74, 32, <Bodentuch f={P.petrol.licht} saat={1} />)}
      {/* rechts: Ananas und Bananen, Karre mit Fischkisten */}
      <Marktschirm x={X + 152} y={38} b={42} h={29} f={[P.blau.grund, N.weiss, P.rot.licht, N.weiss]} />{G(X + 151, 38, <Obsttisch saat={2} />)}
      {G(X - 34, 24, <Kistenkarre />)}
      {/* Tricycles warten am Rand auf Kundschaft */}
      {G(X + 218, 20, <Tricycle art="iloilo" saat={2} fahrer={false} gast={false} links />, FAHRZEUG_GROESSE)}{G(X + 196, 36, <Tricycle art="fluegel" saat={5} fahrer gast={viel} />, FAHRZEUG_GROESSE)}{viel && <Kistentraeger x={X + 96} y={33} saat={2} f={P.blau.licht} spiegel />}
      {voll && <>{G(X + 24, 30, <Bodentuch f={P.rot.licht} saat={2} />)}<Einkauf x={X - 14} y={35} saat={3} /></>}
      <Einkauf x={X + 60} y={35} saat={0} />
    </>
  )
}
