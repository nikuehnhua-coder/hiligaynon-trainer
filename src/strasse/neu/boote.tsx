// Boote im neuen Stil. y = 0 ist die Wasserlinie des Bootes, Bug rechts.
import { useId, type CSSProperties, type ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { BAMBUS, BLECH, Fl, HOLZ, LAMPE, Li, re, reihe, stufen, Text, z, zufall } from '../bauten/teile'
import { Mensch } from './natur'

const W = stufen(ton(P.creme.grund, 0.02, 0.8))
const R = stufen(P.rot.grund)
export const MEER = stufen(mische(P.petrol.grund, '#2e8fa0', 0.62))

/* ---------------- Dünung ---------------- */

/** klein: Bangkas, Ruderboote; kutter: Fischkutter; mittel: Dampfer, Schlepper; gross: Fähren, Frachter */
export type Bootsart = 'klein' | 'kutter' | 'mittel' | 'gross'
/** Sekunden für ein Auf und Ab, Hub in Einheiten, Neigung in Grad, Zug an der Leine */
const DUENUNG: Record<Bootsart, [t: number, hub: number, neig: number, zug: number]> = { klein: [3.6, 2.3, 2.8, 1.8], kutter: [4.7, 2.2, 1.9, 1.5], mittel: [6.4, 1.7, 0.85, 1.1], gross: [9, 1.2, 0.32, 0.8] }
/** Eigener Rhythmus je Boot; Boot und Leine mit gleichem `takt` bewegen sich zusammen */
export const gang = (art: Bootsart, takt: number, g = 1): CSSProperties => {
  const [t, hub, neig, zug] = DUENUNG[art]
  const q = (i: number) => zufall(takt * 1.7 + i * 3.1)
  const sek = t * (0.86 + q(1) * 0.3)
  return { '--t': `${z(sek)}s`, '--d': `${z(-q(2) * sek * 5)}s`, '--hub': `${z(hub * g)}px`, '--neig': `${z(neig * (0.8 + q(3) * 0.4) * (q(4) > 0.5 ? 1 : -1))}deg`, '--zug': `${z(zug * g)}px` } as CSSProperties
}
/** Kielwasser eines fahrenden Bootes: aufgewühlter Schaum am Heck, der nach hinten dünner wird und in Flecken zerfällt, dazu zwei flache
 *  Wellenrücken, die sich vom Boot lösen. Nur weiche Flächen, keine Striche. Stehende Boote haben keines */
export const Kielwasser = ({ x, bug, g = 1 }: { x: number; bug: number; g?: number }) => {
  const fleck = (a: number, y: number, l: number, h: number) => `M${z(a)} ${z(y)}q${z(l * 0.24)} ${z(-h)} ${z(l * 0.52)} ${z(-h * 0.5)}q${z(l * 0.3)} ${z(-h * 0.35)} ${z(l * 0.48)} ${z(h * 0.42)}q${z(-l * 0.28)} ${z(h * 0.75)} ${z(-l * 0.55)} ${z(h * 0.4)}q${z(-l * 0.25)} ${z(h * 0.4)} ${z(-l * 0.45)} ${z(-h * 0.32)}z`
  return (
    <g transform={`translate(${z(x)} 0)${g === 1 ? '' : ` scale(${g} 1)`}`}>
      <Fl d="M4 4.500q-14 0.600 -27 4.200q-12 3 -25 3.300q11 -1.600 22 -5.300q14 -4.600 30 -4.700z" f={MEER.kante} o={0.55} /><Fl d="M4 5.500q-14 0.700 -26 4.400q-10 2.900 -20 3.200q11 0.600 21 -2.100q13 -3.400 25 -3.900z" f={MEER.tief} o={0.3} /><Fl d="M2 0.200q-12 -1.700 -26 -2.900q-6 -0.300 -11 0.100q8 0.300 16 1.700q11 1.900 21 2.200z" f={MEER.kante} o={0.45} />
      <Fl d={`M${z(bug - x - 12)} 4.600q-13 3.400 -27 5.300q-9 1 -17 0.900q9 -1.600 18 -3.900q13 -2.900 26 -2.300z`} f={MEER.kante} o={0.4} />
      <Fl d="M7 2.600q-3 -3.300 -9 -2.500q-5 -1.500 -10 0.300q-6 -0.800 -11 1.400q-4 -0.200 -7 1.300q5 1.200 9 0.900q5 1.900 11 0.900q6 1.600 11 0.100q5 0 6 -2.400z" f={N.weiss} o={0.9} />
      <g className="boot-kiel"><Fl d={fleck(-43, 3.6, 14, 2.3) + fleck(-31, 5.7, 9, 1.4)} f={N.weiss} o={0.7} /></g><g className="boot-kiel k1"><Fl d={fleck(-59, 4, 11, 1.7) + fleck(-51, 6.7, 7, 1.1) + fleck(-72, 4.700, 7, 1)} f={N.weiss} o={0.45} /></g>
    </g>
  )
}
/** Boot auf der Dünung. Der Rumpf taucht hinter die Wasserlinie (Schnitt bei y = 2), Schaum, Ringe und Spiegelung bleiben auf dem Wasser.
 *  `davor`: Teile vor der Wasserlinie (vorderer Ausleger), sie gehen mit. `fahrt`: Bugwelle und Kielwasser */
export function Schwimmend({ art, takt, von, bis, f, tiefe, davor, fahrt, children }: { art: Bootsart; /** ohne Angabe ein eigener Rhythmus; mit `Leine` denselben Wert angeben */ takt?: number; von: number; bis: number; f: string; tiefe?: number; davor?: ReactNode; fahrt?: boolean; children: ReactNode }) {
  const id = `boot${useId().replace(/\W/g, '')}`
  const eigen = takt ?? [...id].reduce((v, c) => (v * 31 + c.charCodeAt(0)) % 997, 7)
  const mit = (k: ReactNode) => <g className="boot-zug"><g className="boot-hub"><g className="boot-neig">{k}</g></g></g>
  const w = bis - von
  const t = tiefe ?? 8
  return (
    <g className="boot" data-frei={takt === undefined ? art : undefined} style={gang(art, eigen)}>
      <clipPath id={id}><path d="M-400 -300H400V1.600H-400z" /></clipPath>
      {/* Ringe laufen vom Rumpf weg */}
      {[0, 1].map((i) => <ellipse key={i} className={`boot-ring r${i}`} cx={z((von + bis) / 2)} cy="2.500" rx={z(w * 0.56)} ry={z(3 + t * 0.32)} fill="none" stroke={N.weiss} strokeWidth="0.900" opacity="0" />)}
      {fahrt && <Kielwasser x={von} bug={bis} />}
      <g clipPath={`url(#${id})`}>{mit(<><Fl d={`M${z(von + 1)} -2H${z(bis - 3)}l-5 9H${z(von + 7)}z`} f={mische(stufen(f).tief, MEER.tief, 0.35)} />{children}</>)}</g>
      <Wasserlinie von={von} bis={bis} f={f} tiefe={tiefe} />
      {fahrt && <g className="boot-bug"><Fl d={`M${z(bis - 9)} 2.500q6 -1 9 -4.500q2 -2.500 4.500 -2.500q-1.500 2 -0.500 3.500q3 -1.500 6 -0.500q-3 1 -4 2.500q4 0 8 1.500q-12 1.500 -23 0z`} f={N.weiss} /></g>}
      {davor && mit(davor)}
    </g>
  )
}
/** Tau vom Poller (px, py) zum Boot (bx, by): der Poller bleibt fest, das Bootsende geht mit dem Hub mit */
export const Leine = ({ px, py, bx, by, art, takt, g = 1, f = BAMBUS.licht }: { px: number; py: number; bx: number; by: number; art: Bootsart; takt: number; g?: number; f?: string }) => {
  const [dx, dy] = [bx - px, by - py]
  return <g transform={`translate(${z(px)} ${z(py)})`}><g className="boot-leine" style={{ ...gang(art, takt, g), '--dehn': z((DUENUNG[art][1] * g) / Math.max(12, Math.abs(dy))) } as CSSProperties}><Li d={`M0 0Q${z(dx * 0.42)} ${z(dy * 0.62)} ${z(dx)} ${z(dy)}`} f={f} b={1.300} /></g></g>
}

/** Pfähle im Wasser: Schaumkragen, kleines Kielwasser zur Seite, Spiegelung nach unten. Punkte = Fuß des Pfahls an der Wasserlinie */
export const Pfahlschaum = ({ an, b = 3 }: { an: [number, number][]; b?: number }) => (
  <g>
    <Fl d={an.map(([x, y], i) => `M${z(x - b * 0.6)} ${z(y)}h${z(b * 1.2)}l${i % 2 ? 1 : -1} ${z(b * 2)}h${z(-b)}z`).join('')} f={MEER.tief} o={0.4} />
    <Fl d={an.map(([x, y], i) => { const w = b * (1.5 + zufall(i * 3.7 + x) * 0.7); return `M${z(x - w)} ${z(y + 0.4)}q${z(w * 0.5)} ${z(-b * 0.7)} ${z(w)} ${z(-b * 0.28)}q${z(w * 0.7)} ${z(-b * 0.2)} ${z(w * 1.25)} ${z(b * 0.4)}q${z(-w * 0.6)} ${z(b * 0.55)} ${z(-w * 1.1)} ${z(b * 0.3)}q${z(-w * 0.6)} ${z(b * 0.35)} ${z(-w * 1.15)} ${z(-b * 0.42)}z` }).join('')} f={N.weiss} />
    <Li d={an.map(([x, y], i) => `M${z(x + b * 2.4)} ${z(y + 0.6)}q${z(b)} -0.700 ${z(b * (1.8 + zufall(i) * 1.6))} 0.200`).join('')} f={N.weiss} b={0.7} o={0.7} rund />
  </g>
)
export const Wasserlinie = ({ von, bis, f, tiefe = 9 }: { von: number; bis: number; f: string; tiefe?: number }) => {
  const n = Math.max(2, Math.round((bis - von) / 11))
  // Schaumkante aus ungleich langen, ungleich hohen Bögen, sonst wirkt sie wie eine Borte
  const teile = Array.from({ length: n }, (_, i) => 0.45 + zufall(i * 2.7 + n) * 1.3)
  const w = (bis - von) / teile.reduce((a, b) => a + b, 0)
  const schaum = `M${z(von - 5)} 1.4` + teile.map((q, i) => { const [l, h] = [q * w, 0.7 + zufall(i * 5.1 + n) * 2.1]; return `q${z(l * 0.3)} ${z(-h)} ${z(l * 0.62)} ${z(-h * 0.35)}q${z(l * 0.2)} ${z(h * 0.5)} ${z(l * 0.38)} ${z(h * 0.35)}` }).join('')
  return (
    <g>
      <g className="boot-spiegel"><Fl d={reihe(4, (i) => { const e = i * (bis - von) * 0.05; return `M${z(von + e)} ${z((i * tiefe) / 4 + 0.4)}H${z(bis - e * 1.3)}l${i % 2 ? 4 : -5} ${z(tiefe / 5)}H${z(von + e + (i % 2 ? 6 : -2))}z` }).join('')} f={mische(f, MEER.schatten, 0.55)} o={0.55} /></g>
      <g className="boot-schaum"><Fl d={schaum + `l6 0.4l-1 1.200H${z(von - 5)}z`} f={N.weiss} /></g>
      <g className="boot-kraus"><Fl d={[[von - 10, 5.6, 15], [bis - 5, 6, 17], [(von + bis) / 2, tiefe + 1.6, 21], [von + (bis - von) * 0.2, tiefe + 3, 12]].map(([x, y, l]) => `M${z(x)} ${z(y)}q${z(l * 0.28)} -1.900 ${z(l * 0.55)} -1.100q${z(l * 0.25)} 0.300 ${z(l * 0.45)} 1.300q${z(-l * 0.3)} -0.300 ${z(-l * 0.5)} -0.500q${z(-l * 0.25)} -0.200 ${z(-l * 0.5)} 0.300z`).join('')} f={MEER.kante} /></g>
    </g>
  )
}

/** Bangka: schmaler Rumpf, Ausleger aus Bambus auf beiden Seiten. Rund 130 lang. */
export function Bangka({ f = P.rot.grund, streifen = P.ocker.licht, leute = 1, dach, name, trocken, fahrt, takt, hinten, children }: { f?: string; streifen?: string; leute?: number; dach?: boolean; name?: string; /** liegt an Land: keine Wasserlinie, keine Bewegung */ trocken?: boolean; fahrt?: boolean; takt?: number; /** Segel, Lampe, Ladung: geht mit dem Boot mit */ hinten?: ReactNode; children?: ReactNode }) {
  const s = stufen(f)
  const arm = (x: number, d: string, b: number) => (
    <g key={x}>
      <Li d={d} f={BAMBUS.schatten} b={b + 0.5} rund />
      <Li d={d} f={BAMBUS.licht} b={b * 0.45} rund />
    </g>
  )
  const schwimmer = (y: number, x0: number, x1: number) => (
    <g>
      <Li d={`M${x0} ${y + 0.9}H${x1}l7 -2.4`} f={BAMBUS.tief} b={2.6} rund />
      <Li d={`M${x0} ${y}H${x1}l7 -2.4`} f={BAMBUS.grund} b={2.2} rund />
      <Li d={`M${x0} ${y - 0.6}H${x1}`} f={BAMBUS.kante} b={0.7} rund />
      <Li d={reihe(6, (i) => `M${x0 + 10 + i * 14} ${y - 1.1}v2.4`).join('')} f={BAMBUS.tief} b={0.6} />
    </g>
  )
  const oben = (
    <>
      {hinten}
      {schwimmer(-12.6, -40, 46)}
      {arm(-26, 'M-22 -12.8q-2 -8 -7 -6.4', 1.7)}
      {arm(26, 'M30 -12.8q-2 -8 -7 -6.4', 1.7)}
      {leute > 0 && <Mensch x={-8} y={0} hemd={P.ocker.licht} hose={P.blau.schatten} haar="hut" saat={1} />}
      {leute > 1 && <Mensch x={16} y={0} hemd={P.blau.licht} hose={P.holz.schatten} haar="kappe" saat={2} />}
      {dach && (
        <g>
          <Li d="M-26 -8v-17M4 -8v-17" f={BAMBUS.schatten} b={1.2} />
          <Fl d="M-31 -24q16 -6 40 0l-2 2.6h-36z" f={W.grund} />
          <Fl d="M-31 -24q16 -6 40 0l-0.6 0.8q-20 -4 -39 0.4z" f={W.kante} />
        </g>
      )}
      {/* Rumpf */}
      <path d="M-62 -13q8 5 22 5.6H40q16 -0.8 26 -8.6q-7 12 -20 17H-40Q-54 -2 -62 -13z" fill={s.grund} />
      <path d="M-62 -13q8 5 22 5.6h10L-34 1H-40Q-54 -2 -62 -13z" fill={s.schatten} />
      <path d="M40 -7.4q16 -0.8 26 -8.6q-7 12 -20 17h-9q7 -3 3 -8.4z" fill={s.licht} />
      <path d="M-62 -13q8 5 22 5.6H40q16 -0.8 26 -8.6l-1.6 3q-9 6 -23 7.2H-41q-13 -0.8 -21 -7.2z" fill={streifen} />
      <path d="M-62 -13q8 5 22 5.6H40q16 -0.8 26 -8.6l-0.5 0.9q-9.4 7 -24.5 8.7H-41q-13 -0.8 -21 -6.6z" fill={ton(streifen, 0.12, 0.8)} />
      <Fl d="M-52 -4.6q6 3 12 3.4H47l2 -1.4H-39q-7 -0.6 -13 -2z" f={N.weiss} />
      <circle cx="54" cy="-7.4" r="1.8" fill={N.weiss} />
      <circle cx="54.4" cy="-7.4" r="0.9" fill={N.dunkel} />
      {name && <Text x={-3} y={-2.4} g={4.4} f={N.weiss} t={name} />}
      {children}
    </>
  )
  const vorn = (
    <>
      {/* vorderer Ausleger */}
      {arm(-27, 'M-28 -8q-9 -1 -7 18', 2)}
      {arm(25, 'M24 -8q-9 -1 -7 18', 2)}
      {schwimmer(11, -46, 42)}
      <Li d="M-28 -8l-3 1M24 -8l-3 1" f={R.licht} b={2.6} rund />
    </>
  )
  return (
    <g data-fuss="Bangka">
      {trocken ? <>{oben}{vorn}</> : <><Schwimmend art="klein" takt={takt} von={-46} bis={52} f={f} tiefe={7} davor={vorn} fahrt={fahrt}>{oben}</Schwimmend><Fl d="M-47 13.600q3 -1.900 6.500 -1q3 -0.700 5 0.700q-3 1.500 -6 0.900q-3 0.600 -5.500 -0.600zM-14 13.800q3 -1.300 6 -0.300q-3 1.500 -6 0.300zM22 13.800q2.500 -1.600 5.500 -0.800q3 -0.900 5.500 0.500q-2.500 1.500 -5.500 0.900q-3 0.500 -5.500 -0.600zM45 12.600q3 -1.700 5.500 -0.500q-2.500 1.600 -5.500 0.500z" f={N.weiss} o={0.850} /></>}
    </g>
  )
}

export const Boje = ({ f = P.rot.grund, g = 1 }: { f?: string; g?: number }) => {
  const s = stufen(f)
  return (
    <g data-fuss="Boje" transform={`scale(${g})`}><g className="boje">
      <Fl d="M-5 1q0 -7 2.4 -8h5.2q2.4 1 2.4 8z" f={s.grund} />
      <Fl d="M-5 1q0 -7 2.4 -8h1.6q-1 4 -1 8z" f={s.schatten} />
      <Fl d={re(-4.6, -4, 9.2, 2)} f={N.weiss} />
      <Li d="M-2 -7l2 -8l2 8M-1.2 -11h2.4" f={s.schatten} b={1} />
      <circle cy="-16" r="1.8" fill={LAMPE} />
      </g><Fl d="M-9 1.6q3 -2 6 -0.6q3 1.4 6 0q3 -1 5 0.8l-3 1h-11z" f={N.weiss} />
    </g>
  )
}
export { BLECH, HOLZ }
