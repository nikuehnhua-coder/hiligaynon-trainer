import { NurTag } from './spaet'
// Bäume, Palmen, Büsche und Menschen im neuen Stil (Regeln: STIL.md): Laub als gelappte Flächen in vier
// Tonstufen, dunkel unten links, hell oben rechts. Alles ohne Konturen und ohne `weich`.
import { mische, P, ton } from '../farben'
import { blatt, Fl, HOLZ, Li, re, reihe, stufen, z, zufall, type Stufen } from '../bauten/teile'

export const LAUB = stufen(ton(P.gruen.grund, -0.06, 1.05))
export const LAUB_WARM = stufen(ton(P.gruen.grund, 0.0, 1.1, -14))
export const LAUB_KUEHL = stufen(mische(P.gruen.schatten, P.petrol.grund, 0.4))
export const GRAS = stufen(ton(P.gruen.grund, 0.02, 1.15, -6))
export const STAMM = stufen(ton(P.holz.licht, 0.0, 0.75))

/** Gelappter Umriss um (x, y): viele kleine Bögen wie Blattbüschel. ry < rx ergibt flache Kronen. */
export function wolke(x: number, y: number, rx: number, ry: number, saat: number, lappen = 5) {
  const n = Math.max(6, Math.round((Math.PI * (rx + ry)) / lappen))
  const p = reihe(n, (i) => {
    const w = ((i + (zufall(saat + i * 1.9) - 0.5) * 0.5) / n) * 6.283
    const r = 0.9 + zufall(saat + i * 3.7) * 0.2
    return [x + Math.cos(w) * rx * r, y + Math.sin(w) * ry * r]
  })
  return (
    `M${z(p[0][0])} ${z(p[0][1])}` +
    p.map((_, i) => {
      const [a, b] = p[(i + 1) % n]
      const l = Math.hypot(a - p[i][0], b - p[i][1])
      return `A${z(l * 0.62)} ${z(l * 0.62)} 0 0 1 ${z(a)} ${z(b)}`
    }).join('') +
    'z'
  )
}

/** Laubmasse aus Ballen [x, y, rx, ry]: jeder Ballen dunkel unten, Grundton, Licht oben rechts, lose Blätter am Rand. */
export function Krone({ ballen, s = LAUB, saat, lappen = 5, frucht }: { ballen: [number, number, number, number][]; s?: Stufen; saat: number; lappen?: number; frucht?: string }) {
  const lose = (k: number, n: number, r: number) =>
    ballen.flatMap(([x, y, rx, ry], i) =>
      reihe(n, (j) => {
        const w = zufall(saat + k + i * 11 + j * 2.3) * 6.283
        return blatt(x + Math.cos(w) * rx * r, y + Math.sin(w) * ry * r, zufall(saat + j * 7 + i) * 360, lappen * 0.9, lappen * 0.28)
      }),
    ).join('')
  return (
    <>
      <Fl d={ballen.map(([x, y, rx, ry], i) => wolke(x - rx * 0.05, y + ry * 0.12, rx, ry, saat + i * 7, lappen)).join('') + lose(3, 5, 1.08)} f={s.tief} />
      <Fl d={ballen.map(([x, y, rx, ry], i) => wolke(x + rx * 0.08, y - ry * 0.08, rx * 0.86, ry * 0.8, saat + i * 13, lappen)).join('')} f={s.grund} />
      <Fl d={ballen.map(([x, y, rx, ry], i) => wolke(x - rx * 0.3, y + ry * 0.34, rx * 0.4, ry * 0.26, saat + i * 17, lappen * 0.7)).join('')} f={s.schatten} />
      <Fl d={ballen.map(([x, y, rx, ry], i) => wolke(x + rx * 0.3, y - ry * 0.36, rx * 0.5, ry * 0.36, saat + i * 19, lappen * 0.8)).join('') + lose(9, 3, 0.55)} f={s.licht} />
      <Fl d={ballen.map(([x, y, rx, ry], i) => wolke(x + rx * 0.44, y - ry * 0.52, rx * 0.24, ry * 0.15, saat + i * 23, lappen * 0.6)).join('')} f={s.kante} />
      {frucht && (
        <>
          <Fl d={ballen.map(([x, y, rx, ry], i) => reihe(3, (j) => { const [a, b] = [x + (zufall(saat + i * 5 + j) - 0.5) * rx * 1.3, y + ry * (0.1 + zufall(saat + i + j * 3) * 0.6)]; return `M${z(a)} ${z(b)}q2.6 0.6 2 3.6q-0.8 2 -2.4 1.4q-2 -1.6 0.4 -5z` }).join('')).join('')} f={frucht} />
          <Fl d={ballen.map(([x, y, rx, ry], i) => reihe(3, (j) => { const [a, b] = [x + (zufall(saat + i * 5 + j) - 0.5) * rx * 1.3, y + ry * (0.1 + zufall(saat + i + j * 3) * 0.6)]; return `M${z(a + 0.4)} ${z(b + 0.6)}q1.6 0.8 1.1 2.6q-0.6 0.4 -0.9 0z` }).join('')).join('')} f={ton(frucht, 0.1)} />
        </>
      )}
    </>
  )
}

/** Stamm mit Ästen: Pfad aus Mittellinie [x, y, halbe Breite] */
export function stamm(p: [number, number, number][]) {
  const l = p.map(([x, y, r]) => `${z(x - r)} ${z(y)}`)
  const r = [...p].reverse().map(([x, y, q]) => `${z(x + q)} ${z(y)}`)
  return `M${l.join('L')}L${r.join('L')}z`
}

/** Straßenbaum am Gehweg (Regenbaum/Mango), Höhe h. Steht in einer Baumscheibe mit Steinrand. */
export function Baum({ h = 100, b = 74, saat = 1, s = LAUB, frucht, scheibe, frei }: { h?: number; b?: number; saat?: number; s?: Stufen; frucht?: string; scheibe?: boolean; /** steht erhöht: kein Bodenschatten */ frei?: boolean }) {
  const k = h * 0.42
  const m = h * 0.72
  return (
    <g data-fuss="Baum">
      {!frei && <path d={`M${-b * 0.42} 1.6q${b * 0.3} -3 ${b * 0.62} -0.4l4 1.6q${-b * 0.36} 3 ${-b * 0.66} 0z`} fill="#4d4632" opacity="0.2" />}
      <Fl d={stamm([[0.6, 0, 3.6], [0, -k * 0.35, 2.4], [0.8, -k, 2.2], [-1, -m, 1]])} f={STAMM.grund} />
      <Fl d={stamm([[-1.8, 0, 1.2], [-1.5, -k * 0.35, 0.9], [-0.6, -k, 0.8]])} f={STAMM.tief} />
      <Fl d={stamm([[3.4, 0, 0.8], [1.9, -k * 0.35, 0.5], [2.6, -k, 0.4]])} f={STAMM.kante} />
      <Fl d={stamm([[0.6, -k * 0.82, 1.6], [b * 0.14, -k * 1.2, 1.2], [b * 0.27, -m * 0.92, 0.7]]) + stamm([[-0.2, -k * 0.9, 1.5], [-b * 0.13, -k * 1.25, 1.1], [-b * 0.27, -m * 0.88, 0.6]])} f={STAMM.schatten} />
      <Krone saat={saat} s={s} frucht={frucht} ballen={[
        [-b * 0.27, -h * 0.62, b * 0.24, h * 0.14],
        [b * 0.28, -h * 0.64, b * 0.23, h * 0.14],
        [-b * 0.05, -h * 0.72, b * 0.27, h * 0.17],
        [b * 0.14, -h * 0.84, b * 0.22, h * 0.13],
        [-b * 0.17, -h * 0.82, b * 0.19, h * 0.12],
      ]} />
      {scheibe && (
        <>
          <Fl d="M-9 0h18l-1.6 -3.4h-14.8z" f={ton(P.holz.schatten, 0.02)} />
          <Fl d="M-10.4 1.6h20.8v-2.4h-20.8z" f={ton(P.creme.schatten, 0.02, 0.7)} />
          <Fl d="M-10.4 -0.8h20.8v0.7h-20.8z" f={P.creme.licht} />
        </>
      )}
    </g>
  )
}

/** Palmwedel: gebogene Rippe, unten in Fiedern zerschlitzt */
function wedel(x: number, y: number, dx: number, dy: number, haengt: number, br: number, von = 0, bis = 1) {
  const n = 9
  const pkt = (t: number) => [x + dx * t, y + dy * t + haengt * t * t]
  const oben = reihe(n + 1, (i) => pkt(von + ((bis - von) * i) / n))
  const unten = reihe(n, (i) => {
    const t = von + ((bis - von) * (n - i - 0.35)) / n
    const [a, c] = pkt(t)
    const l = br * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.12))
    const [e, f] = pkt(Math.max(0, t - 0.07))
    return `L${z(a - Math.sign(dx || 1) * 0.6)} ${z(c + l + 1.2)}L${z(e)} ${z(f + 0.9)}`
  }).join('')
  return `M${oben.map(([a, c]) => `${z(a)} ${z(c)}`).join('L')}${unten}z`
}

/** Kokospalme: geringelter, gebogener Stamm, Wedel in drei Tönen, Nüsse. */
export function Palme({ h = 130, neig = 10, saat = 1, s = LAUB, g = 1 }: { h?: number; neig?: number; saat?: number; s?: Stufen; g?: number }) {
  const [tx, ty] = [neig, -h]
  const pkt = (t: number): [number, number] => [neig * t * t, -h * t]
  const l = (i: number) => (22 + zufall(saat + i) * 7) * g
  const st = reihe(9, (i): [number, number, number] => [...pkt(i / 8), 2.5 - (i / 8) * 1.1])
  const w = [
    [-0.95, -0.16, 0.75], [0.95, -0.12, 0.7], [-0.72, -0.62, 0.8], [0.74, -0.6, 0.78], [-0.24, -0.9, 0.5], [0.3, -0.86, 0.55],
    [-0.8, 0.12, 0.72], [0.82, 0.16, 0.7],
  ].map(([a, b, c], i) => [a * l(i), b * l(i), c * l(i)] as const)
  return (
    <g data-fuss="Palme">
      <path d="M-14 1q12 -2.6 20 0q-10 2.4 -20 0z" fill="#4d4632" opacity="0.2" />
      <Fl d={stamm(st)} f={STAMM.grund} />
      <Fl d={stamm(st.map(([x, y, r]) => [x - r * 0.62, y, r * 0.38]))} f={STAMM.schatten} />
      <Fl d={stamm(st.map(([x, y, r]) => [x + r * 0.8, y, r * 0.2]))} f={STAMM.kante} />
      <Li d={reihe(Math.floor(h / 6), (i) => { const [a, c] = pkt((i + 0.6) / (h / 6)); return `M${z(a - 2.1)} ${z(c)}q2 1 4 -0.2` }).join('')} f={STAMM.tief} b={0.5} />
      <Fl d={[6, 7].map((i) => wedel(tx, ty, w[i][0], w[i][1], w[i][2], 6 * g)).join('')} f={s.dunkel} />
      <Fl d={[0, 2, 4].map((i) => wedel(tx, ty, w[i][0], w[i][1], w[i][2], 6.4 * g)).join('')} f={s.schatten} />
      <Fl d={reihe(4, (i) => { const [a, c] = [tx - 3 + i * 2, ty + 3 + (i % 2) * 1.4]; return `M${z(a - 1.7)} ${z(c)}a1.7 2 0 1 0 3.4 0a1.7 2 0 1 0 -3.4 0z` }).join('')} f={ton(P.ocker.schatten, -0.05)} />
      <Fl d={[1, 3, 5].map((i) => wedel(tx, ty, w[i][0], w[i][1], w[i][2], 6.4 * g)).join('')} f={s.grund} />
      <Fl d={[1, 3].map((i) => wedel(tx, ty, w[i][0], w[i][1], w[i][2], 2.6 * g, 0.12, 0.8)).join('') + wedel(tx, ty, w[4][0], w[4][1], w[4][2], 2.2 * g, 0.2, 0.85)} f={s.licht} />
    </g>
  )
}

/** Bananenstaude: große, eingerissene Blätter */
export function Banane({ h = 46, saat = 1 }: { h?: number; saat?: number }) {
  const s = LAUB_WARM
  const l = (dx: number, dy: number, haengt: number, br: number) => {
    const p = (t: number): [number, number] => [dx * t, -h * 0.42 + dy * t + haengt * t * t]
    const oben = reihe(8, (i) => { const t = i / 7; const [a, c] = p(t); return `${z(a)} ${z(c - br * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.1)) * 0.55)}` })
    const unten = reihe(8, (i) => { const t = 1 - i / 7; const [a, c] = p(t); const w = br * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.1)); return `L${z(a)} ${z(c + w)}L${z(a - dx * 0.03)} ${z(c + w * (0.3 + zufall(saat + i) * 0.4))}` })
    return `M${oben.join('L')}${unten.join('')}z`
  }
  const k = h / 46
  return (
    <g data-fuss="Banane">
      <Fl d={stamm([[0, 0, 2.6 * k], [0, -h * 0.3, 1.9 * k], [0, -h * 0.5, 1.2 * k]])} f={ton(P.gruen.licht, 0.02, 0.8)} />
      <Fl d={stamm([[-1.6 * k, 0, 1 * k], [-1.1 * k, -h * 0.3, 0.8 * k]])} f={P.gruen.grund} />
      <Fl d={l(-24 * k, -14 * k, 14 * k, 5 * k) + l(20 * k, -8 * k, 16 * k, 4.6 * k)} f={s.tief} />
      <Fl d={l(-15 * k, -26 * k, 11 * k, 5 * k) + l(9 * k, -20 * k, 7 * k, 5 * k)} f={s.schatten} />
      <Fl d={l(19 * k, -24 * k, 13 * k, 5.4 * k)} f={s.grund} />
      <Li d={`M0 ${z(-h * 0.42)}Q${z(10 * k)} ${z(-h * 0.42 - 12 * k)} ${z(18 * k)} ${z(-h * 0.42 - 11.6 * k)}M0 ${z(-h * 0.42)}Q${z(-7 * k)} ${z(-h * 0.42 - 13 * k)} ${z(-14 * k)} ${z(-h * 0.42 - 15.6 * k)}`} f={s.kante} b={0.7} />
    </g>
  )
}

/** Busch, wahlweise blühend */
export function Busch({ b = 24, h = 13, saat = 1, s = LAUB, bluete }: { b?: number; h?: number; saat?: number; s?: Stufen; bluete?: string }) {
  return (
    <g data-fuss="Busch">
      <Krone saat={saat} s={s} lappen={3.4} ballen={[[-b * 0.24, -h * 0.4, b * 0.28, h * 0.44], [b * 0.24, -h * 0.42, b * 0.28, h * 0.46], [0, -h * 0.58, b * 0.3, h * 0.46]]} />
      {bluete && (
        <>
          <Fl d={reihe(Math.round(b * 0.7), (i) => { const [x, y] = [(zufall(saat + i * 2.1) - 0.5) * b * 0.9, -h * (0.2 + zufall(saat + i * 5) * 0.75)]; return `M${z(x - 1)} ${z(y)}a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z` }).join('')} f={bluete} />
          <Fl d={reihe(Math.round(b * 0.3), (i) => { const [x, y] = [(zufall(saat + i * 6.1) - 0.3) * b * 0.7, -h * (0.4 + zufall(saat + i * 3) * 0.55)]; return `M${z(x - 0.7)} ${z(y)}a0.7 0.7 0 1 0 1.4 0a0.7 0.7 0 1 0 -1.4 0z` }).join('')} f={ton(bluete, 0.1)} />
        </>
      )}
    </g>
  )
}

/** Grasbüschel entlang einer Linie, zwei Töne */
export function graeser(von: number, bis: number, y: number, h: number, saat: number, dichte = 0.5) {
  const n = Math.max(1, Math.round((bis - von) * dichte))
  return reihe(n, (i) => {
    const x = von + ((bis - von) * (i + zufall(saat + i))) / n
    return blatt(x, y, (zufall(saat + i * 3) - 0.5) * 70, h * (0.5 + zufall(saat + i * 5) * 0.6), h * 0.12)
  }).join('')
}

/* ---------------- Menschen und Hunde ---------------- */

export const HAUT = ['#a36a46', '#8f5c3c', '#b57c54']
const HAAR = '#2a2320'

/** Mensch, etwa 23 hoch. `haar`: kurz, lang, zopf, kappe, hut. `last`: Korb auf dem Kopf, Tasche oder Schirm. */
export function Mensch({ x = 0, y = 0, hemd, hose, pose = 'steht', haar = 'kurz', last, saat = 0, spiegel, g = 1, halb }: { /** steht hinter Theke oder Fensterbrett: ohne Beine, die Brusthöhe endet bei y − 10.6·g */ halb?: boolean; x?: number; y?: number; hemd: string; hose: string; pose?: 'steht' | 'geht' | 'sitzt' | 'winkt'; haar?: 'kurz' | 'lang' | 'zopf' | 'kappe' | 'hut'; last?: 'korb' | 'tasche' | 'schirm'; saat?: number; spiegel?: boolean; g?: number }) {
  const haut = HAUT[saat % 3]
  const hs = ton(haut, -0.09)
  const s = ton(hemd, -0.1, 1.05)
  const sitzt = pose === 'sitzt'
  return (
    <g data-fuss={halb ? undefined : 'Mensch'} data-sitzt={pose === 'sitzt' ? '' : undefined} className="person" transform={`translate(${x} ${y}) scale(${spiegel ? -g : g} ${g})`}>
      {!sitzt && !halb && <path d="M-7.4 0.9q5 -1.7 10.6 -0.3q-4.6 1.7 -10.6 0.3z" fill="#3c3826" opacity="0.24" />}
      {halb ? null : sitzt ? (
        <>
          <Fl d="M-2.8 -10.2h6.6q1.2 0.2 1.1 1.6l-0.3 7h-1.9l-0.5 -5.6h-5z" f={hose} />
          <Fl d="M2.5 -1.8h3.4v1.4h-3.4z" f={HOLZ.schatten} />
        </>
      ) : pose === 'geht' ? (
        <>
          <Fl d="M-2.4 -11h3.4l-1 5.6l-2.8 5l-1.7 -0.8l1.7 -4.6z" f={ton(hose, -0.07)} />
          <Fl d="M-1.6 -11h4.2l0.7 4.6l1 5.6h-1.9l-1.6 -5.4z" f={hose} />
          <Fl d="M2.3 -1.2h2.9q0.4 0.9 0 1.2h-2.9zM-5 -1.3l2 0.9l-0.3 0.8l-2.2 -0.9z" f={HOLZ.tief} />
        </>
      ) : (
        <>
          <Fl d="M-2.6 -11h5.2l-0.3 10.2h-1.9l-0.4 -7.4l-0.5 7.4h-1.9z" f={hose} />
          <Fl d="M-2.6 -11h1.7l-0.5 10.2h-1z" f={ton(hose, -0.07)} />
          <Fl d="M-2.7 -1h2.3v1h-2.6zM0.3 -1h2.3l0.3 1h-2.6z" f={HOLZ.tief} />
        </>
      )}
      {/* hinterer Arm, Rumpf, vorderer Arm */}
      <Fl d="M-2.6 -17.6q-1.7 0.6 -1.8 3.2l0.2 3.6h1.1l0.7 -4z" f={hs} />
      <Fl d="M-2.6 -17.8q-1.8 0.6 -1.9 3l1.9 0.3z" f={s} />
      <Fl d="M-3 -10.6q-0.5 -5 0.4 -6.9q0.9 -1.3 2.6 -1.3t2.6 1.3q0.9 1.9 0.4 6.9z" f={hemd} />
      <Fl d="M-3 -10.6q-0.5 -5 0.4 -6.9q0.5 -0.8 1.2 -1.1q-0.8 3 -0.2 8z" f={s} />
      {pose === 'winkt' ? (
        <>
          <Fl d="M2.4 -17.8l2.6 -4.4l1 0.5l-1.8 5.6z" f={haut} />
          <Fl d="M2 -18l1.9 -1.7l1.3 1.3l-1.6 2.6z" f={hemd} />
        </>
      ) : (
        <>
          <Fl d="M2.6 -17.4q1.6 0.7 1.5 3.4l-0.4 3.4h-1.1l-0.3 -4.4z" f={haut} />
          <Fl d="M2.3 -17.8q1.8 0.5 1.9 3.2l-2 0.2z" f={ton(hemd, 0.05)} />
        </>
      )}
      <Fl d="M-0.8 -19.6h1.8v1.8h-1.8z" f={hs} />
      <circle cx="0.2" cy="-21.4" r="2.6" fill={haut} />
      <path d="M-2.1 -20.2a2.6 2.6 0 0 1 0.4 -3l1.4 0.4q-0.8 1.6 0 4.4a2.6 2.6 0 0 1 -1.8 -1.8z" fill={hs} />
      {haar === 'kappe' ? (
        <>
          <Fl d="M-2.6 -21.8q0 -3.2 2.8 -3.2t2.6 2.8h1.6v0.8h-4.4z" f={P.rot.grund} />
          <Fl d="M-2.6 -21.8q0 -3.2 2.8 -3.2q-1.6 1 -1.6 3.1z" f={P.rot.schatten} />
        </>
      ) : haar === 'hut' ? (
        <>
          <Fl d="M-5 -22.4q5 -1.6 10.2 0l-0.4 0.9q-4.8 -1 -9.4 0zM-2.4 -22.8q0.2 -3 2.6 -3t2.6 3z" f={P.ocker.licht} />
          <Fl d="M-5 -22.4q2 -0.8 3.6 -0.9l0.3 1.2q-2 0 -3.5 0.4zM-2.4 -22.8q0.2 -2.4 1.6 -2.9l-0.2 2.8z" f={P.ocker.schatten} />
        </>
      ) : (
        <>
          <path d={haar === 'lang' ? 'M-3 -17.4q-0.6 -3 0 -5q0.6 -2.4 3.2 -2.4t2.8 2.4q-2 0 -3.6 -0.6q-0.4 2.6 -0.6 5.6z' : 'M-2.7 -20.6q-0.5 -4.2 2.9 -4.2t2.8 2.8q-1.6 -1 -3.8 -0.6q-0.4 1.4 -1.9 2z'} fill={HAAR} />
          {haar === 'zopf' && <path d="M-2.4 -22.6q-3 0.2 -2.6 4.4q1.8 -0.6 2.4 -2.8z" fill={HAAR} />}
        </>
      )}
      {last === 'korb' && (
        <NurTag>
          <Fl d="M-4.6 -28.4h9.6l-1.2 3.6h-7.2z" f={P.ocker.grund} />
          <Fl d="M-4.6 -28.4h2.4l0.4 3.6h-1.6zM-4.6 -28.4h9.6v0.8h-9.6z" f={P.ocker.schatten} />
          <Fl d="M-3.6 -28.4q0.4 -2 2 -1.8q1.4 -1.4 2.6 0q2 -0.6 2.8 1.8z" f={P.gruen.licht} />
        </NurTag>
      )}
      {last === 'tasche' && <Fl d="M2.4 -10.8h3.8l0.5 5h-4.6zM3 -10.8q1.2 -2.4 2.4 0h-0.6q-0.6 -1.2 -1.2 0z" f={P.ocker.grund} />}
      {last === 'schirm' && (
        <NurTag>
          <Fl d="M3.4 -13v-17h0.6v17z" f={HOLZ.schatten} />
          <Fl d="M-5.4 -26.6q1.6 -5.6 9.2 -6q7.4 0.4 9 6q-2.2 -1.4 -4.4 0q-2.2 -1.4 -4.6 0q-2.4 -1.4 -4.8 0q-2.2 -1.4 -4.4 0z" f={[P.rot.licht, P.blau.licht, P.ocker.licht, P.petrol.licht][saat % 4]} />
          <Fl d="M-5.4 -26.6q1.6 -5.6 9.2 -6q-4 2 -4.8 6q-2.2 -1.4 -4.4 0z" f={[P.rot.grund, P.blau.grund, P.ocker.grund, P.petrol.grund][saat % 4]} />
        </NurTag>
      )}
    </g>
  )
}

/** Straßenhund, stehend oder dösend */
export function Hund({ f = P.ocker.grund, liegt, spiegel }: { f?: string; liegt?: boolean; spiegel?: boolean }) {
  const s = stufen(f)
  return (
    <g data-fuss="Hund" transform={spiegel ? 'scale(-1 1)' : undefined}>
      <path d="M-13 0.8q12 -2 22 0q-10 1.8 -22 0z" fill="#3c3826" opacity="0.24" />
      {liegt ? (
        <>
          <Fl d="M-10 0q-1.6 -4.6 3 -5.4q6 -1 10 0.6q2 -2.8 4.6 -2l1 1.8l2.4 1.4q0.2 1.4 -1.4 1.6l-2.4 0.4q1.4 0.6 2.6 0.6v1z" f={s.grund} />
          <Fl d="M-10 0q-1.6 -4.6 3 -5.4q-1 2.8 1.6 4.2h12v1.2z" f={s.schatten} />
          <Fl d="M4.2 -6.6l-0.4 3.2q1.6 0 2 -2.4z" f={s.tief} />
          <Li d="M-9.6 -1.2q-3.6 0.4 -4.6 -1.4" f={s.grund} b={1.1} rund />
        </>
      ) : (
        <>
          <Fl d="M-7 -5.4l-0.8 5.4h1.5l1.6 -4.6zM3.4 -5.2l0.4 5.2h1.4l0.4 -5z" f={s.tief} />
          <Fl d="M-8.4 -8q0.6 -1.8 3 -1.6h7.4l3.4 -3.6l0.6 -1.6l1.4 1.2l2.8 0.8l1.2 1.4q-0.2 1 -1.6 1h-2l-1.6 3.6q-0.6 1.6 -1.4 1.8l0.4 5h-1.5l-1.2 -4.8h-5.6l-1.6 1.2l0.6 3.6h-1.5l-1.8 -4.6z" f={s.grund} />
          <Fl d="M-8.4 -8q0.6 -1.8 3 -1.6q-1.6 2 0 4.6l-0.9 0.6l-1.1 -0.2zM-3 -4.8h5.6l0.6 -1.4q-3 0.8 -6.4 0.2z" f={s.schatten} />
          <Fl d="M5.4 -13.2l0.6 -1.6l1.4 1.2l-0.8 2.4z" f={s.tief} />
          <Li d="M-8 -8.2q-2.6 -1.6 -2.2 -4.6" f={s.grund} b={1.2} rund />
        </>
      )}
      <Fl d={liegt ? re(9.6, -3.4, 1, 0.8) : re(10.4, -11.6, 1, 0.9)} f={HAAR} />
    </g>
  )
}
