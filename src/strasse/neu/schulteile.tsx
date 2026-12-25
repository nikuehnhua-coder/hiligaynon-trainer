// Bauteile für Schulen nach echten Vorbildern (STIL.md §32): Schülergruppen in Uniform, Szenen je Tageszeit, Blick ins Klassenzimmer,
// Jalousie- und Klappfenster, Pflanzkübel aus Reifen, Betonsitzgruppen, bemalte Mauern, Tore. Fußlinie y = 0.
import { Fragment, useContext, type ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { Baluster, BETON, BLECH, bogenfeld, EISEN, Fl, HOLZ, INNEN, INNEN_W, LAMPE, Li, re, reihe, stufen, Text, z, zufall, type Stufen } from '../bauten/teile'
import { Busch, HAUT, LAUB, Mensch } from './natur'
import { NurNacht, NurTag, Tagesphase } from './spaet'

/* ---------------- Tageszeit ---------------- */

/** Was zu welcher Zeit zu sehen ist: morgens Appell, mittags Unterricht und Pause, abends Putzen, nachts Wachmann */
export function Zeit({ morgen, mittag, abend, nacht }: { morgen?: ReactNode; mittag?: ReactNode; abend?: ReactNode; nacht?: ReactNode }) {
  return <>{{ morgen, mittag, abend, nacht }[useContext(Tagesphase)]}</>
}

/* ---------------- Schüler ---------------- */

export interface Uniform { hemd: string; hose: string; rock: string }
export const DORF: Uniform = { hemd: N.weiss, hose: P.ocker.schatten, rock: P.blau.schatten }
export const STADT: Uniform = { hemd: N.weiss, hose: P.blau.schatten, rock: P.rot.schatten }
export const SPORT: Uniform = { hemd: P.ocker.licht, hose: P.blau.schatten, rock: P.blau.schatten }
export const GRUENE: Uniform = { hemd: N.weiss, hose: P.gruen.schatten, rock: P.gruen.schatten }
/** Ein Kind: x, y (Fuß), Größe, Haltung. h = Hand am Herzen, w = winkt, r = rennt, s = sitzt, l = liest, k = hockt am Beet, . = steht. Großbuchstabe = schaut nach links */
export type Kindplatz = [x: number, y: number, g?: number, was?: string]
type Pkt = [number, number]
/** Schülergruppe: egal wie viele Kinder, nur wenige Pfade (nach Farbe zusammengefasst). Gerade Plätze Jungen, ungerade Mädchen */
export function Schueler({ l, saat = 0, ...rest }: { l: Kindplatz[]; u?: Uniform; saat?: number; ranzen?: boolean; tag?: boolean; halb?: boolean }) {
  // hintere Reihen zuerst, jede Reihe für sich: sonst läge Haut der einen über dem Hemd der anderen
  const reihen = [...new Set(l.map((k) => k[1]))].sort((a, b) => a - b)
  return <>{reihen.map((y) => <Schuelerreihe key={y} l={l.map((k, i) => ({ k, i })).filter(({ k }) => k[1] === y)} saat={saat} {...rest} />)}</>
}
function Schuelerreihe({ l, u = DORF, saat = 0, ranzen, tag = true, halb }: { l: { k: Kindplatz; i: number }[]; u?: Uniform; saat?: number; ranzen?: boolean; tag?: boolean; /** hinter einer Brüstung: ohne Beine */ halb?: boolean }) {
  const t: Record<string, string> = {}
  const dazu = (f: string, d: string) => { t[f] = (t[f] ?? '') + d }
  l.forEach(({ k: [x, y, g = 0.76, was = '.'], i }) => {
    const [v, art] = [was !== '.' && was === was.toUpperCase() ? -g : g, was.toLowerCase()]
    const maedchen = (i + saat) % 2 === 1
    const haut = HAUT[(i + saat) % 3]
    const tief = art === 's' || art === 'k' ? 6 : 0
    const p = (pt: Pkt[]) => 'M' + pt.map(([a, b]) => `${z(x + a * v)} ${z(y + (b + tief) * g)}`).join('L') + 'z'
    const kreis = (a: number, b: number, r: number) => `M${z(x + (a - r) * v)} ${z(y + (b + tief) * g)}a${z(r * g)} ${z(r * g)} 0 1 ${v < 0 ? 0 : 1} ${z(2 * r * v)} 0a${z(r * g)} ${z(r * g)} 0 1 ${v < 0 ? 0 : 1} ${z(-2 * r * v)} 0z`
    if (!halb) {
      if (tief) {
        dazu(maedchen ? u.rock : u.hose, p([[-3, -11.4], [4.8, -10.6], [5, -7.6], [-3, -7.4]]))
        dazu(haut, p([[3.2, -8], [5, -8], [4.8, -6.4], [3.4, -6.4]]))
      } else if (art === 'r') {
        dazu(maedchen ? haut : u.hose, p([[-2.4, -11], [0.6, -11], [-1.6, -6], [-6, -3], [-7, -4.6], [-3.6, -7]]) + p([[-0.4, -11], [2.6, -11], [4.6, -6], [3.6, 0], [1.8, 0], [2.4, -5.4]]))
        if (maedchen) dazu(u.rock, p([[-2.8, -11.2], [2.8, -11.2], [5, -6.4], [-5, -6]]))
      } else {
        dazu(maedchen ? haut : u.hose, p([[-2.5, -11], [-0.2, -11], [-0.5, 0], [-2.3, 0]]) + p([[0.2, -11], [2.6, -11], [2.4, 0], [0.6, 0]]))
        if (maedchen) dazu(u.rock, p([[-2.8, -11.2], [2.8, -11.2], [4, -5], [-4, -5]]))
        dazu(HOLZ.tief, p([[-2.6, -1], [-0.4, -1], [-0.4, 0], [-2.8, 0]]) + p([[0.6, -1], [2.8, -1], [3, 0], [0.6, 0]]))
      }
    }
    if (ranzen && i % 3 !== 1) dazu([P.rot.grund, P.petrol.grund, P.ocker.grund][(i + saat) % 3], p([[-5.4, -17], [-2.6, -17.6], [-2.6, -10.6], [-5.2, -10.8]]))
    dazu(u.hemd, p([[-2.9, -10.4], [-3.4, -14.8], [-2.6, -17.8], [-1, -18.7], [1.2, -18.7], [2.7, -17.8], [3.4, -14.8], [3, -10.4]]))
    dazu(ton(u.hemd, -0.12, 1.4), p([[-2.9, -10.4], [-3.4, -14.8], [-2.6, -17.8], [-1.2, -18.6], [-1.5, -14.8], [-1.2, -10.4]]))
    dazu(haut, p([[-4.4, -11.2], [-3.9, -15.6], [-2.8, -15.4], [-3.3, -11]]) + kreis(0.2, -21.3, 2.6) +
      (art === 'h' ? p([[3.4, -15.6], [4.2, -14.4], [0.6, -14], [0.4, -15.2]]) : art === 'w' ? p([[2.6, -17.6], [5, -22.4], [6.1, -21.9], [3.7, -16]]) : art === 'l' || art === 'k' ? p([[2.8, -15.6], [6, -13.6], [5.4, -12.6], [2.6, -14]]) : p([[3, -15.6], [4.1, -15.4], [4.5, -11.2], [3.4, -11.2]])))
    if (art === 'l') dazu(P.petrol.licht, p([[4, -16.4], [8, -15.4], [7.6, -12.4], [3.6, -13.4]]))
    dazu('#2a2320', p([[-2.6, -20.6], [-2.6, -23], [-1.2, -24.6], [1.4, -24.7], [2.9, -23.2], [2.9, -21.8], [1, -22.6], [-0.9, -22.4], [-1.4, -20.8]]) + (maedchen ? (i % 4 < 2 ? p([[-2.2, -23.4], [-4.6, -22], [-4.8, -17.6], [-3, -19.4]]) : p([[-2.7, -22.4], [-0.9, -22.2], [-1.6, -17.4], [-3.2, -17.2]])) : ''))
  })
  const bild = <g>{Object.entries(t).map(([f, d]) => <Fl key={f} d={d} f={f} />)}</g>
  return tag ? <NurTag>{bild}</NurTag> : bild
}

/* ---------------- Erwachsene ---------------- */

export const Lehrkraft = ({ x, y = 0, f = P.petrol.licht, i = 1, pose = 'steht', spiegel, halb }: { x: number; y?: number; f?: string; i?: number; pose?: 'steht' | 'winkt' | 'geht' | 'sitzt'; spiegel?: boolean; halb?: boolean }) => (
  <Mensch x={x} y={y} hemd={f} hose={i % 2 ? P.petrol.schatten : N.dunkel} haar={i % 2 ? 'lang' : 'kurz'} saat={i} pose={pose} spiegel={spiegel} halb={halb} />
)
/** Fegt mit dem langen Kokosrispen-Besen; davor ein Häufchen Laub */
export const Feger = ({ x, y = 0, i = 0, spiegel, u = DORF }: { x: number; y?: number; i?: number; spiegel?: boolean; u?: Uniform }) => (
  <g transform={`translate(${x} ${y}) scale(${spiegel ? -1 : 1} 1)`}>
    <Schueler l={[[0, 0, 0.82, 'l']]} saat={i} u={{ ...u, hemd: u.hemd }} />
    <Fl d="M4.600 -17l1 0.300l3.600 13l-1.100 0.300z" f={HOLZ.licht} /><Fl d="M7.600 -5.500l2.400 -0.600l4.400 5.700q-3.600 1 -7 0.400z" f={P.ocker.schatten} /><Li d="M8.500 -4l0.600 3.500M9.400 -4.500l2.600 4" f={HOLZ.schatten} b={0.4} />
    <Fl d="M15 0.500q1.500 -2.600 4 -2.200q3 -0.600 4.500 2.200z" f={LAUB.schatten} /><Fl d="M16.500 -0.500l1.500 -1.500l1 1.200zM20 -1l1.600 -0.800l0.600 1.400z" f={P.ocker.grund} />
  </g>
)
/** Wachmann mit Schirmmütze; sitzt nachts vor seiner Lampe */
export const Wachmann = ({ x, y = 0, sitzt = true, spiegel }: { x: number; y?: number; sitzt?: boolean; spiegel?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${spiegel ? -1 : 1} 1)`}>
    {sitzt && <Fl d="M-4.500 -9h9v1.500h-9zM-4 -8h1.200v8h-1.200zM2.800 -8h1.200v8h-1.200zM-4.800 -18h1.400v10h-1.400z" f={P.blau.grund} />}
    <Mensch hemd={mische(P.blau.licht, N.weiss, 0.35)} hose={N.dunkel} pose={sitzt ? 'sitzt' : 'steht'} saat={4} /><Fl d="M-2.600 -21.800q0 -3 2.800 -3t2.600 2.700h1.900v0.900h-4.600z" f={P.blau.schatten} /><Fl d="M3.500 -13h4v1.600h-4z" f={EISEN.schatten} />
  </g>
)

/* ---------------- Klassenzimmer ---------------- */

/** Blick durch ein großes offenes Fenster oder eine Tür in die Klasse: Rückwand mit Tafel, Plakaten, Ventilator, Köpfe in Bänken.
 *  x, y = links unten; b, h = Öffnung */
export function Klasse({ x, y, b, h, saat = 1, tafel = 'a² + b²', wand = P.gruen.licht, u = DORF, kinder = Math.max(2, Math.round(b / 7)), licht = true }: { x: number; y: number; b: number; h: number; saat?: number; tafel?: string; wand?: string; u?: Uniform; kinder?: number; licht?: boolean }) {
  const [hinten, tb, th] = [mische(wand, N.dunkel, 0.42), Math.min(b * 0.56, 30), Math.min(h * 0.42, 13)]
  const tx = x + b * (saat % 2 ? 0.36 : 0.08)
  const kopf = reihe(kinder, (i) => [x + ((i + 0.5) * b) / kinder, y - 0.5 - (i % 2) * 1.2] as const)
  return (
    <g>
      <g data-dunkel="">
        <Fl d={re(x, y - h, b, h)} f={hinten} /><Fl d={re(x, y - h, b, h * 0.16)} f={mische(hinten, N.dunkel, 0.5)} /><Fl d={re(x + b - 2, y - h, 2, h)} f={mische(hinten, N.dunkel, 0.35)} />
        <Fl d={re(tx - 0.8, y - h * 0.8 - 0.8, tb + 1.6, th + 1.6)} f={HOLZ.grund} /><Fl d={re(tx, y - h * 0.8, tb, th)} f={mische(P.gruen.schatten, N.dunkel, 0.5)} />
        {tb > 17 && tafel ? <Text x={z(tx + tb / 2)} y={z(y - h * 0.8 + th * 0.62)} g={6} f={N.weiss} t={tafel} /> : <Li d={`M${z(tx + 2)} ${z(y - h * 0.8 + th * 0.35)}h${z(tb * 0.6)}M${z(tx + 2)} ${z(y - h * 0.8 + th * 0.65)}h${z(tb * 0.4)}`} f={N.weiss} b={0.7} o={0.8} />}
        {b > 26 && [0, 1].map((i) => { const px = saat % 2 ? x + 2 + i * 5 : x + b - 11 + i * 5; return <Fl key={i} d={re(px, y - h * (0.78 - i * 0.05), 3.8, 5)} f={[P.ocker.licht, P.rot.licht, P.blau.licht][(saat + i) % 3]} /> })}
      </g>
      {licht && <NurTag><circle cx={z(x + b * 0.72)} cy={z(y - h * 0.86)} r="1.5" fill={LAMPE} /></NurTag>}
      <Zeit
        morgen={<Schueler l={[[x + b * 0.7, y + 7, 0.72, '.']]} u={u} saat={saat} halb />}
        mittag={<>{b > 22 && <Mensch x={z(saat % 2 ? tx - 2 : tx + tb + 3)} y={z(y + 5)} g={0.86} hemd={[P.petrol.licht, P.ocker.licht, P.rot.licht][saat % 3]} hose={N.dunkel} haar="lang" halb pose="winkt" saat={saat} spiegel={saat % 2 === 0} />}<Schueler l={kopf.map(([a, c]) => [z(a), z(c + 10.500), 0.62, '.'])} u={u} saat={saat} halb /></>}
        abend={saat % 2 ? <Schueler l={[[x + b * 0.4, y + 8, 0.74, 'w']]} u={u} saat={saat} halb /> : undefined}
      />
    </g>
  )
}

/* ---------------- Fenster ---------------- */

/** Fensterband mit Glasjalousien in Eisenrahmen: jedes Feld anders weit offen, dahinter dunkel oder Licht */
export function Jalousien({ x, y, b, h, n, s, saat = 1, gitter }: { x: number; y: number; b: number; h: number; n: number; s: Stufen; saat?: number; gitter?: boolean }) {
  const [w, m] = [b / n, Math.max(3, Math.round(h / 2.7))]
  const zustand = (i: number) => Math.floor(zufall(saat * 3 + i * 5.1) * 4) // 0 zu, 1 halb, 2 offen, 3 Licht
  const lam = (i: number, j: number) => { const o = [0.1, 0.32, 0.62, 0.45][zustand(i)]; return re(x + i * w + 0.7, y + (j + o) * (h / m), w - 1.4, (h / m) * (1 - o)) }
  return (
    <>
      <Fl d={re(x - 1.2, y - 1.2, b + 2.4, h + 2.4)} f={s.licht} /><Fl d={re(x, y, b, h)} f={INNEN} />
      <Fl d={reihe(n, (i) => (zustand(i) === 3 ? re(x + i * w + 0.7, y, w - 1.4, h) : '')).join('')} f={INNEN_W} />
      <Fl d={reihe(n, (i) => reihe(m, (j) => lam(i, j)).join('')).join('')} f={N.glasS} /><Fl d={reihe(n, (i) => reihe(m, (j) => { const o = [0.1, 0.32, 0.62, 0.45][zustand(i)]; return re(x + i * w + 0.7, y + (j + o) * (h / m), w - 1.4, 0.55) }).join('')).join('')} f={N.glas} />
      <Fl d={reihe(n - 1, (i) => re(x + (i + 1) * w - 0.5, y, 1, h)).join('')} f={s.kante} /><Fl d={`M${z(x)} ${z(y)}h${z(b)}v1.500h${z(-b)}z`} f={N.dunkel} o={0.5} />
      {gitter && <Li d={reihe(n * 2, (i) => `M${z(x + (i + 0.5) * (w / 2))} ${z(y)}v${z(h)}`).join('') + `M${z(x)} ${z(y + h * 0.35)}h${z(b)}M${z(x)} ${z(y + h * 0.7)}h${z(b)}`} f={EISEN.schatten} b={0.5} />}
      <Fl d={re(x - 2, y + h, b + 4, 1.8)} f={s.kante} /><Fl d={re(x - 2, y + h + 1.4, b + 4, 0.9)} f={s.tief} />
    </>
  )
}

/* ---------------- Hof ---------------- */

/** Halb eingegrabene, bemalte Autoreifen als Beeteinfassung oder Pflanzkübel */
export const Reifen = ({ x, y = 0, n = 5, saat = 1, bluete = P.rot.licht }: { x: number; y?: number; n?: number; saat?: number; bluete?: string }) => {
  const F = [P.ocker.grund, P.rot.grund, P.petrol.grund, N.weiss, P.blau.grund]
  return (
    <g>
      {reihe(n, (i) => { const c = F[(i + saat) % 5]; const q = x + i * 11.500; return <Fragment key={i}><Fl d={`M${z(q)} ${y}a5.500 5.500 0 0 1 11 0h-3.200a2.300 2.300 0 0 0 -4.600 0z`} f={c} /><Fl d={`M${z(q)} ${y}a5.500 5.500 0 0 1 3.500 -5.100l0.800 1.500a3.800 3.800 0 0 0 -2.500 3.600z`} f={ton(c, -0.12)} /><Fl d={`M${z(q + 3.200)} ${y}a2.300 2.300 0 0 1 4.600 0z`} f={LAUB.schatten} /></Fragment> })}
      <Fl d={reihe(n - 1, (i) => `M${z(x + 9 + i * 11.500)} ${z(y - 4.500)}l1.500 -4l1 0.400l0.200 3.600zM${z(x + 11.500 + i * 11.500)} ${z(y - 4.500)}l0.500 -5l1 0.200l0.400 4.800z`).join('')} f={LAUB.grund} /><Fl d={reihe(n - 1, (i) => `M${z(x + 9.300 + i * 11.500)} ${z(y - 9)}a1.300 1.300 0 1 0 2.600 0a1.300 1.300 0 1 0 -2.600 0z`).join('')} f={bluete} />
    </g>
  )
}
/** Runder Betontisch mit Hockern, gespendet, mit Mosaikplatte */
export const Sitzgruppe = ({ x, y = 0, f = P.rot.grund, kinder }: { x: number; y?: number; f?: string; kinder?: ReactNode }) => (
  <g transform={`translate(${x} ${y})`}>
    <Fl d="M-15 0h30l3 1.500h-36z" f="#4d4632" o={0.2} />
    {kinder}
    <Fl d="M-14 0v-6h6v6zM8 0v-6h6v6z" f={BETON.licht} /><Fl d="M-14 0v-6h2v6zM8 0v-6h2v6z" f={BETON.schatten} /><Fl d="M-15 -7h8v1.400h-8zM7 -7h8v1.400h-8z" f={f} />
    <Fl d="M-2 0v-9h4v9z" f={BETON.grund} /><Fl d="M-9 -11h18v2.200h-18z" f={BETON.licht} /><Fl d="M-9 -11h18v0.900h-18z" f={f} /><Fl d="M-7 -8.800h14l-4 1h-6z" f={BETON.tief} />
  </g>
)
/** Niedrige Mauer mit gemaltem Wandbild: Sonne, Hügel, Meer, Kinderhände */
export function Bildmauer({ x, y = 0, b, h = 15, s = stufen(P.creme.grund), art = 0 }: { x: number; y?: number; b: number; h?: number; s?: Stufen; art?: 0 | 1 | 2 }) {
  const [o, m] = [y - h + 2, x + b / 2]
  return (
    <g>
      <Fl d={re(x, y - h, b, h)} f={s.grund} />
      {art === 0 && <><Fl d={re(x + 2, o + 1, b - 4, h - 5)} f={P.blau.licht} /><Fl d={`M${z(m - 6)} ${z(y - 7)}a6 6 0 0 1 12 0z`} f={P.ocker.licht} /><Fl d={`M${x + 2} ${y - 4}v-3q${z(b * 0.16)} -5 ${z(b * 0.32)} -1q${z(b * 0.2)} 3 ${z(b * 0.34)} -1.500q${z(b * 0.14)} -3 ${z(b * 0.34 - 4)} 1.500v4z`} f={P.gruen.grund} /></>}
      {art === 1 && <><Fl d={re(x + 2, o + 1, b - 4, h - 5)} f={P.petrol.licht} /><Fl d={reihe(Math.floor((b - 8) / 9), (i) => `M${z(x + 5 + i * 9)} ${z(o + 5)}q3 -3.500 6 0q-3 3.500 -6 0zM${z(x + 5 + i * 9)} ${z(o + 5)}l-1.800 -1.600v3.200z`).join('')} f={P.ocker.licht} /></>}
      {art === 2 && <Fl d={reihe(Math.floor((b - 6) / 7), (i) => `M${z(x + 5 + i * 7)} ${z(o + 5 + (i % 2) * 2)}m-1.900 0a1.900 1.900 0 1 0 3.800 0a1.900 1.900 0 1 0 -3.800 0M${z(x + 4 + i * 7)} ${z(o + 3 + (i % 2) * 2)}l-0.400 -2.400h0.900l0.300 2zM${z(x + 5.400 + i * 7)} ${z(o + 3 + (i % 2) * 2)}l0.300 -2.600h0.900l-0.400 2.700z`).join('')} f={P.rot.licht} />}
      <Fl d={re(x, y - h, 2, h)} f={s.schatten} /><Fl d={re(x - 1, y - h - 1.600, b + 2, 2.200)} f={s.licht} /><Fl d={re(x - 1, y - h + 0.400, b + 2, 0.800)} f={s.tief} />
    </g>
  )
}
/** Schultor: zwei Pfeiler, Betonbogen mit Namen, offene Gitterflügel */
export function Torbogen({ x, y = 0, b = 56, h = 46, s, name, g = 6.4, k = stufen(P.blau.schatten) }: { x: number; y?: number; b?: number; h?: number; s: Stufen; name: string; g?: number; k?: Stufen }) {
  const [l, r] = [x - b / 2, x + b / 2]
  return (
    <g>
      <Li d={reihe(4, (i) => `M${z(l + 9 + i * 3)} ${y}v${z(-h * 0.42 - i * 1.500)}M${z(r - 9 - i * 3)} ${y}v${z(-h * 0.42 - i * 1.500)}`).join('') + `M${l + 8} ${y - 5}h11M${r - 8} ${y - 5}h-11M${l + 8} ${z(y - h * 0.4)}l11 -4M${r - 8} ${z(y - h * 0.4)}l-11 -4`} f={EISEN.licht} b={1} />
      {[l, r].map((q, i) => <g key={i}><Fl d={re(q - 5, y - h + 8, 10, h - 8)} f={s.grund} /><Fl d={re(q - 5, y - h + 8, 3, h - 8)} f={s.schatten} /><Fl d={re(q + 3.500, y - h + 8, 1.500, h - 8)} f={s.kante} /><Fl d={re(q - 6.500, y - 4, 13, 4)} f={s.licht} /><Fl d={re(q - 6.500, y - 1, 13, 1)} f={s.tief} /></g>)}
      <Fl d={`M${l - 7} ${y - h + 10}v-7q${z(b / 2 + 7)} -13 ${b + 14} 0v7q${z(-b / 2 - 7)} -10 ${-b - 14} 0z`} f={s.licht} /><Fl d={`M${l - 7} ${y - h + 3}q${z(b / 2 + 7)} -13 ${b + 14} 0v1.400q${z(-b / 2 - 7)} -13 ${-b - 14} 0z`} f={s.kante} /><Fl d={`M${l - 7} ${y - h + 10}v-1.500q${z(b / 2 + 7)} -10 ${b + 14} 0v1.500q${z(-b / 2 - 7)} -10 ${-b - 14} 0z`} f={s.tief} />
      <Fl d={re(x - name.length * g * 0.34 - 3, y - h - 5, name.length * g * 0.68 + 6, g * 1.5)} f={k.grund} /><Text x={x} y={z(y - h - 5 + g * 1.100)} g={g} f={N.weiss} t={name} />
    </g>
  )
}
/** Hohe, schmale Ashoka-Bäume, wie sie vor vielen Schulen stehen */
export const Ashoka = ({ x, y = 0, h = 80, saat = 1 }: { x: number; y?: number; h?: number; saat?: number }) => {
  const n = Math.round(h / 3.4)
  // hängende Blattbüschel, Säule oben schmaler, Rand unregelmäßig
  const lage = (v: number, a: number, k: number) => reihe(n, (i) => { const t = i / n; const w = (3 + 5.500 * Math.sqrt(1 - t)) * a * (0.75 + zufall(saat * 3 + i * 1.7 + k) * 0.5); const o = y - 9 - t * (h - 13); return `M${x} ${z(o - 4)}q${z(v * w * 0.9)} -0.500 ${z(v * w)} ${z(7 + zufall(saat + i + k) * 3)}q${z(-v * w * 0.5)} -2.500 ${z(-v * w)} -2z` }).join('')
  return <g><Fl d={re(x - 1.2, y - 12, 2.4, 12)} f={HOLZ.schatten} /><Fl d={`M${x - 3} ${y - 7}Q${x - 6} ${z(y - h * 0.5)} ${x} ${y - h}Q${x + 6} ${z(y - h * 0.5)} ${x + 3} ${y - 7}z`} f={LAUB.schatten} /><Fl d={lage(-1, 1, 0)} f={LAUB.schatten} /><Fl d={lage(1, 1, 3)} f={LAUB.grund} /><Fl d={lage(-1, 0.55, 5)} f={LAUB.grund} /><Fl d={lage(1, 0.6, 7)} f={LAUB.licht} /></g>
}
/** Nachtlicht unter einem Vordach: Birne und weicher Kegel */
export const Nachtlampe = ({ x, y, h = 24 }: { x: number; y: number; h?: number }) => <><circle cx={x} cy={y} r="1.6" fill={LAMPE} /><NurNacht><Fl d={`M${z(x - 1.5)} ${y}h3L${z(x + h * 0.42)} ${z(y + h)}H${z(x - h * 0.42)}z`} f={LAMPE} o={0.2} /></NurNacht></>
/** Beet mit bemalter Betonkante */
export const Kantenbeet = ({ x, y = 0, b, saat = 1, f = P.petrol.licht, bluete = P.rot.licht }: { x: number; y?: number; b: number; saat?: number; f?: string; bluete?: string }) => <g>{reihe(Math.max(1, Math.round(b / 17)), (i) => { const w = b / Math.max(1, Math.round(b / 17)); return <g key={i} transform={`translate(${z(x + (i + 0.5) * w)} ${y - 3})`}><Busch b={w * 1.15} h={7 + ((i + saat) % 3) * 2} saat={saat + i} bluete={i % 2 ? bluete : undefined} /></g> })}<Fl d={re(x, y - 4, b, 4)} f={f} /><Fl d={reihe(Math.floor(b / 6), (i) => (i % 2 ? '' : re(x + i * 6, y - 4, 6, 4))).join('')} f={N.weiss} /><Fl d={re(x, y - 4, b, 0.9)} f={N.weiss} o={0.7} /><Fl d={re(x, y - 0.9, b, 0.9)} f={ton(f, -0.2)} /></g>

/* ---------------- Betonbau und Sporthalle ---------------- */

/** Ein Stockwerk mit offenem Gang: Rückwand im Schatten, je Klasse Tür und Jalousieband, davor Brüstung und Stützen. y = Boden */
export function Gang({ x, y, b, h = 36, n, s, c, k, saat, art = 'platte', kinder, uni = STADT }: { x: number; y: number; b: number; h?: number; n: number; s: Stufen; c: Stufen; k: Stufen; saat: number; art?: 'platte' | 'stab' | 'baluster' | 'offen'; kinder?: Kindplatz[]; uni?: Uniform }) {
  const w = b / n
  const licht = (i: number) => zufall(saat * 2.1 + i * 3.7)
  return (
    <g>
      <Fl d={re(x, y - h, b, h)} f={s.schatten} /><Fl d={re(x, y - 9, b, 9)} f={mische(s.schatten, k.schatten, 0.55)} />
      <Fl d={reihe(n, (i) => re(x + i * w + 3.5, y - 27, 9, 27)).join('')} f={c.schatten} /><Fl d={reihe(n, (i) => re(x + i * w + 4.5, y - 26, 7, 26)).join('')} f={k.grund} /><Fl d={reihe(n, (i) => re(x + i * w + 4.5, y - 26, 1.4, 26) + re(x + i * w + 6.3, y - 14, 3.6, 0.9)).join('')} f={k.tief} />
      <g data-dunkel=""><Fl d={reihe(n, (i) => (licht(i) > 0.7 ? re(x + i * w + 4.5, y - 26, 7, 26) : '')).join('')} f={INNEN} /></g>
      <Fl d={reihe(n, (i) => re(x + i * w + 15, y - 27, w - 20, 15)).join('')} f={c.schatten} /><Fl d={reihe(n, (i) => re(x + i * w + 16, y - 26, w - 22, 13)).join('')} f={INNEN} /><Fl d={reihe(n, (i) => (licht(i + 5) > 0.45 ? re(x + i * w + 16, y - 26, w - 22, 13) : '')).join('')} f={INNEN_W} />
      <Fl d={reihe(n, (i) => reihe(5, (j) => re(x + i * w + 16, y - 26 + (j + (licht(i) > 0.5 ? 0.1 : 0.4)) * 2.6, w - 22, licht(i) > 0.5 ? 2 : 1.2)).join('')).join('')} f={N.glasS} /><Fl d={reihe(n, (i) => re(x + i * w + 16 + (w - 22) / 2 - 0.5, y - 26, 1, 13) + re(x + i * w + 14, y - 12, w - 18, 1.4)).join('')} f={c.licht} />
      <Fl d={re(x, y - h, b, 7)} f={mische(s.tief, N.dunkel, 0.3)} o={0.75} /><Fl d={`M${x} ${y - h}h${b}v7L${x} ${y - h + 12}z`} f={N.dunkel} o={0.16} />
      {kinder && <Schueler l={kinder} u={uni} saat={saat} ranzen />}
      {art === 'platte' && <><Fl d={re(x, y - 11, b, 11)} f={c.grund} /><Fl d={reihe(Math.floor(b / 6), (i) => re(x + 2 + i * 6, y - 8, 3.4, 4.6)).join('')} f={c.tief} /><Fl d={reihe(Math.floor(b / 6), (i) => re(x + 2 + i * 6, y - 8, 0.9, 4.6)).join('')} f={c.licht} /></>}
      {art === 'stab' && <Fl d={reihe(Math.floor(b / 3), (i) => re(x + 1 + i * 3, y - 10, 0.9, 10)).join('')} f={k.licht} />}
      {art === 'baluster' && <><Fl d={re(x, y - 9, b, 9)} f={s.tief} o={0.6} /><Baluster x={x} y={y - 9} b={b} h={8.5} s={c} schritt={3.6} /></>}
      {art !== 'offen' && <><Fl d={re(x, y - 12, b, 2)} f={art === 'stab' ? k.licht : c.licht} /><Fl d={re(x, y - 10.2, b, 0.8)} f={c.tief} /></>}
      <Fl d={reihe(n + 1, (i) => re(x + i * w - 2 + (i ? (i === n ? -2 : 0) : 2), y - h, 4, h)).join('')} f={c.licht} /><Fl d={reihe(n + 1, (i) => re(x + i * w - 2 + (i ? (i === n ? -2 : 0) : 2), y - h, 1.4, h)).join('')} f={c.schatten} />
      <Fl d={re(x - 2, y - 1, b + 4, 3.4)} f={c.licht} /><Fl d={re(x - 2, y + 1.6, b + 4, 1.4)} f={c.tief} />
    </g>
  )
}
/** Überdachter Platz (covered court): gewölbtes Blechdach auf Fachwerkbögen, die nach hinten kleiner werden, hinten Bühne mit gemaltem Prospekt.
 *  Mitte x, Fuß y = 0; innen: was vorn auf dem Spielfeld los ist */
export function Halle({ x, b, h, stich = 24, d, t, wand, name, saat = 1, innen }: { x: number; b: number; h: number; stich?: number; d: Stufen; t: Stufen; wand: Stufen; name?: string; saat?: number; innen?: ReactNode }) {
  const v = (q: number) => ({ l: -b / 2 + q * b * 0.24, r: b / 2 - q * b * 0.24, o: -h + q * h * 0.2, u: -q * h * 0.25, st: stich * (1 - q * 0.42) }) // Tiefe q = 0 vorn … 1 hinten
  const bogen = (q: number, a = 0) => { const p = v(q); return `M${z(p.l)} ${z(p.o + a)}Q0 ${z(p.o - 2 * p.st + a)} ${z(p.r)} ${z(p.o + a)}` }
  const H = v(1)
  const punkt = (q: number, k: number, dy = 0) => { const p = v(q); const x0 = p.l + (p.r - p.l) * k; const s = 4 * k * (1 - k); return `${z(x0)} ${z(p.o - p.st * s + dy)}` }
  return (
    <g transform={`translate(${x} 0)`}>
      {/* Durchblick ins Grüne, Boden, Rückwand mit Bühne */}
      <Fl d={re(-b / 2, -h, b, h)} f={mische(P.gruen.licht, N.glas, 0.45)} /><Fl d={reihe(12, (i) => `M${z(-b / 2 + (i * b) / 12)} ${z(H.u)}q${z(b / 24)} ${z(-h * (0.22 + zufall(saat + i) * 0.2))} ${z(b / 12)} 0z`).join('')} f={LAUB.grund} />
      <Fl d={`M${-b / 2} 0L${z(H.l)} ${z(H.u)}H${z(H.r)}L${b / 2} 0z`} f={mische(BETON.grund, wand.schatten, 0.2)} /><Fl d={`M${z(-b * 0.3)} 0L${z(-b * 0.16)} ${z(H.u)}H${z(b * 0.16)}L${z(b * 0.3)} 0z`} f={mische(P.terra.grund, BETON.schatten, 0.3)} /><Li d={`M${z(-b * 0.3)} -0.5L${z(-b * 0.16)} ${z(H.u)}M${z(b * 0.3)} -0.5L${z(b * 0.16)} ${z(H.u)}M${z(-b * 0.42)} ${z(H.u * 0.4)}H${z(b * 0.42)}`} f={N.weiss} b={0.8} />
      <Fl d={re(H.l, H.o + 4, H.r - H.l, H.u - H.o - 4)} f={wand.schatten} /><Fl d={re(H.l + 4, H.o + 8, H.r - H.l - 8, H.u - H.o - 17)} f={mische(P.blau.schatten, N.dunkel, 0.3)} /><Fl d={`M${z(-b * 0.12)} ${z(H.u - 9)}a${z(b * 0.12)} ${z(b * 0.12)} 0 0 1 ${z(b * 0.24)} 0z`} f={P.ocker.grund} /><Fl d={`M${z(H.l + 4)} ${z(H.o + 8)}h7q1 ${z((H.u - H.o) * 0.35)} -7 ${z(H.u - H.o - 17)}zM${z(H.r - 4)} ${z(H.o + 8)}h-7q-1 ${z((H.u - H.o) * 0.35)} 7 ${z(H.u - H.o - 17)}z`} f={P.rot.grund} />
      <Fl d={re(H.l, H.u - 9, H.r - H.l, 9)} f={wand.grund} /><Fl d={re(H.l, H.u - 9, H.r - H.l, 1.2)} f={wand.kante} />
      {/* Dachunterseite mit Pfetten und Fachwerkbögen */}
      <Fl d={`${bogen(0)}L${z(H.r)} ${z(H.o + 5)}Q0 ${z(H.o - 2 * H.st + 5)} ${z(H.l)} ${z(H.o + 5)}z`} f={mische(d.dunkel, N.dunkel, 0.35)} /><Li d={reihe(9, (k) => `M${punkt(0, k / 8)}L${punkt(1, k / 8, 4)}`).join('')} f={mische(d.grund, N.dunkel, 0.25)} b={0.9} />
      {[1, 0.66, 0.33].map((q) => <g key={q}><Li d={bogen(q) + bogen(q, 4.5 - q)} f={mische(t.grund, N.dunkel, q * 0.4)} b={1.3 - q * 0.4} /><Li d={reihe(13, (k) => `${k ? 'L' : 'M'}${punkt(q, k / 12, k % 2 ? 0 : 4.5 - q)}`).join('')} f={mische(t.schatten, N.dunkel, q * 0.4)} b={0.6} /><Fl d={[-1, 1].map((m) => re(m < 0 ? v(q).l - 1.3 : v(q).r - 1.3, v(q).o, 2.6, v(q).u - v(q).o)).join('')} f={mische(t.schatten, N.dunkel, q * 0.3)} /></g>)}
      <circle cx={z(-b * 0.17)} cy={z(-h * 0.98)} r="2" fill={LAMPE} /><circle cx={z(b * 0.17)} cy={z(-h * 0.98)} r="2" fill={LAMPE} />
      {innen}
      {/* vorderer Bogen, Stützen, Dachrand */}
      <Fl d={[-b / 2, b / 2 - 5].map((q) => re(q, -h, 5, h)).join('')} f={t.grund} /><Fl d={[-b / 2, b / 2 - 5].map((q) => re(q, -h, 1.6, h)).join('')} f={t.tief} /><Fl d={[-b / 2 - 1.5, b / 2 - 6.5].map((q) => re(q, -7, 8, 7)).join('')} f={BETON.licht} /><Fl d={[-b / 2 - 1.5, b / 2 - 6.5].map((q) => re(q, -7, 2.4, 7)).join('')} f={BETON.schatten} />
      <Li d={reihe(17, (k) => `${k ? 'L' : 'M'}${punkt(0, k / 16, k % 2 ? 1 : 7)}`).join('')} f={t.licht} b={1} /><Li d={bogen(0, 7)} f={t.licht} b={1.5} />
      <path d={`M${-b / 2 - 5} ${-h + 1}Q0 ${-h - 2 * stich - 3} ${b / 2 + 5} ${-h + 1}V${-h - 4}Q0 ${-h - 2 * stich - 11} ${-b / 2 - 5} ${-h - 4}z`} fill={d.grund} /><path d={`M${-b / 2 - 5} ${-h - 4}Q0 ${-h - 2 * stich - 11} ${b / 2 + 5} ${-h - 4}v1.6Q0 ${-h - 2 * stich - 9} ${-b / 2 - 5} ${-h - 2.4}z`} fill={d.kante} /><path d={`M${-b / 2 - 5} ${-h + 1}Q0 ${-h - 2 * stich - 3} ${b / 2 + 5} ${-h + 1}v-1.2Q0 ${-h - 2 * stich - 4.4} ${-b / 2 - 5} ${-h - 0.2}z`} fill={d.dunkel} />
      {name && <><Fl d={re(-name.length * 2.5 - 4, -h - stich + 3, name.length * 5 + 8, 11)} f={P.blau.schatten} /><Fl d={re(-name.length * 2.5 - 4, -h - stich + 3, name.length * 5 + 8, 1.1)} f={P.blau.licht} /><Text x={0} y={-h - stich + 11.3} g={7} f={N.weiss} t={name} /></>}
    </g>
  )
}
/** Basketballkorb am Betonpfosten; spiegel = zeigt nach links */
export const Korb = ({ x, y = 0, h = 40, spiegel }: { x: number; y?: number; h?: number; spiegel?: boolean }) => <g transform={`translate(${x} ${y}) scale(${spiegel ? -1 : 1} 1)`}><Fl d={re(-1.6, -h + 3, 3.2, h - 3)} f={P.blau.licht} /><Fl d={re(-1.6, -h + 3, 1.1, h - 3)} f={P.blau.grund} /><Li d={`M0 ${-h + 6}L9 ${-h}`} f={P.blau.grund} b={1.4} /><Fl d={`M8 ${-h - 7}l3 1v12l-3 1z`} f={N.weiss} /><Li d={`M11 ${-h + 3}h7`} f={P.rot.licht} b={1.2} /><Li d={`M11.500 ${-h + 3.500}l1.500 6M14.500 ${-h + 3.500}v6M17.500 ${-h + 3.500}l-1.500 6M12 ${-h + 6}h5`} f={N.weiss} b={0.5} /></g>
/** Weiße Plastikstühle in Reihen */
export const Stuehle = ({ l, f = N.weiss }: { l: [number, number][]; f?: string }) => <><Fl d={l.map(([x, y]) => `M${x} ${y}v-5h5v5h-0.9v-3.800h-3.200v3.800zM${x} ${y - 5}l-0.600 -5h1.200l0.600 5z`).join('')} f={f} /><Fl d={l.map(([x, y]) => re(x, y - 4.200, 5, 0.700)).join('')} f={N.betonS} /></>
/** Rundbogenöffnung, Mitte x, Fuß u */
export const rund = (x: number, u: number, b: number, h: number) => bogenfeld(x - b / 2, u - h, b, h, b / 2)
/** Edelstahl- oder Plastiktank auf Eisengestell */
export const Wassertank = ({ x, y = 0, h = 60, f = BLECH, gestell = P.rot.schatten }: { x: number; y?: number; h?: number; f?: Stufen; gestell?: string }) => <g transform={`translate(${x} ${y})`}><Li d={`M-9 0L-7 ${-h}M9 0L7 ${-h}M-8.500 ${-h * 0.2}L7.500 ${-h * 0.55}M8.500 ${-h * 0.2}L-7.500 ${-h * 0.55}M-7.500 ${-h * 0.58}L7 ${-h * 0.95}M7.500 ${-h * 0.58}L-7 ${-h * 0.95}M-8 ${-h * 0.56}H8`} f={gestell} b={1.300} /><Fl d={re(-10, -h - 1.500, 20, 2.500)} f={HOLZ.schatten} /><Fl d={re(-7.500, -h - 19, 15, 17.500)} f={f.grund} /><Fl d={re(-7.500, -h - 19, 4, 17.500)} f={f.schatten} /><Fl d={re(3, -h - 19, 2.500, 17.500)} f={f.kante} /><Fl d={`M-8 ${-h - 19}q8 -6 16 0z`} f={f.licht} /><Fl d={re(-7.500, -h - 14, 15, 0.900) + re(-7.500, -h - 8, 15, 0.900)} f={f.tief} o={0.6} /></g>

/** Walmdach aus Rippenblech von vorn: Traufe auf y von x bis x+b, First um e eingerückt, einzelne hellere und rostige Bahnen, Schatten darunter */
export function Rippendach({ x, y, b, h, e, er = e, s, saat = 1, rost, traufe }: { x: number; y: number; b: number; h: number; e: number; er?: number; s: Stufen; saat?: number; rost?: string; traufe?: string }) {
  const n = Math.round(b / 5.4)
  const ob = (k: number) => x + e + (b - e - er) * k, un = (k: number) => x + b * k
  const bahn = (k: number, w: number, o = 0, u = 1) => { const [a, c] = [ob(k) + (un(k) - ob(k)) * o, ob(k + w) + (un(k + w) - ob(k + w)) * o]; const [a2, c2] = [ob(k) + (un(k) - ob(k)) * u, ob(k + w) + (un(k + w) - ob(k + w)) * u]; return `M${z(a)} ${z(y - h + h * o)}H${z(c)}L${z(c2)} ${z(y - h + h * u)}H${z(a2)}z` }
  return (
    <g>
      <Fl d={bahn(0, 1)} f={s.grund} />
      <Fl d={reihe(3, (i) => bahn(0.08 + i * 0.3 + zufall(saat + i) * 0.14, 0.07 + zufall(saat * 2 + i) * 0.04)).join('')} f={s.licht} o={0.55} />
      {rost && <Fl d={reihe(4, (i) => { const o = zufall(saat * 5 + i) * 0.55; return bahn(0.05 + i * 0.24 + zufall(saat * 3 + i) * 0.1, 0.045, o, o + 0.32) }).join('')} f={rost} o={0.7} />}
      <Fl d={reihe(n - 1, (i) => bahn((i + 1) / n, 0.0035)).join('')} f={s.schatten} />
      <Fl d={re(x + e - 1, y - h - 1.500, b - e - er + 2, 2.600)} f={s.kante} /><Fl d={re(x + e - 1, y - h + 1.100, b - e - er + 2, 0.900)} f={s.tief} />
      <Fl d={re(x - 1.500, y - 1.500, b + 3, 3)} f={traufe ?? s.licht} /><Fl d={re(x - 1.500, y + 1.500, b + 3, 1.100)} f={s.dunkel} />
    </g>
  )
}
