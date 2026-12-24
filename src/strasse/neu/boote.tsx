// Boote im neuen Stil. y = 0 ist die Wasserlinie des Bootes, Bug rechts.
import { useId, type CSSProperties, type ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { BAMBUS, BLECH, EISEN, Fahnen, Fl, HOLZ, INNEN, LAMPE, Li, re, reihe, Spiegel, stufen, Text, z, zufall } from '../bauten/teile'
import { Mensch } from './natur'
import { Container } from './wahrzeichen'

const W = stufen(ton(P.creme.grund, 0.02, 0.8))
const O = stufen(P.ocker.grund)
const R = stufen(P.rot.grund)
export const MEER = stufen(mische(P.petrol.grund, '#2e8fa0', 0.62))

/* ---------------- Dünung ---------------- */

/** klein: Bangkas, Ruderboote; kutter: Fischkutter; mittel: Dampfer, Schlepper; gross: Fähren, Frachter */
export type Bootsart = 'klein' | 'kutter' | 'mittel' | 'gross'
/** Sekunden für ein Auf und Ab, Hub in Einheiten, Neigung in Grad, Zug an der Leine */
const DUENUNG: Record<Bootsart, [t: number, hub: number, neig: number, zug: number]> = { klein: [3.6, 2.3, 2.8, 1.8], kutter: [4.7, 2.2, 1.9, 1.5], mittel: [6.4, 1.7, 0.85, 1.1], gross: [9, 1.2, 0.32, 0.8] }
/** Eigener Rhythmus je Boot; Boot und Leine mit gleichem `takt` bewegen sich zusammen */
const gang = (art: Bootsart, takt: number, g = 1): CSSProperties => {
  const [t, hub, neig, zug] = DUENUNG[art]
  const q = (i: number) => zufall(takt * 1.7 + i * 3.1)
  const sek = t * (0.86 + q(1) * 0.3)
  return { '--t': `${z(sek)}s`, '--d': `${z(-q(2) * sek * 5)}s`, '--hub': `${z(hub * g)}px`, '--neig': `${z(neig * (0.8 + q(3) * 0.4) * (q(4) > 0.5 ? 1 : -1))}deg`, '--zug': `${z(zug * g)}px` } as CSSProperties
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
    <g className="boot" style={gang(art, eigen)}>
      <clipPath id={id}><path d="M-400 -300H400V1.600H-400z" /></clipPath>
      {/* Ringe laufen vom Rumpf weg */}
      {[0, 1].map((i) => <ellipse key={i} className={`boot-ring r${i}`} cx={z((von + bis) / 2)} cy="2.500" rx={z(w * 0.56)} ry={z(3 + t * 0.32)} fill="none" stroke={N.weiss} strokeWidth="0.900" opacity="0" />)}
      {fahrt && <><Li d={`M${z(von + 4)} 1.500q-16 2 -34 7M${z(von + 8)} 0.500q-22 0.500 -46 2.500M${z(bis - 8)} 4q-20 5 -44 7`} f={N.weiss} b={1} o={0.75} rund /><g className="boot-kiel"><Li d={`M${z(von - 2)} 3.500q-18 1.500 -44 5M${z(von + 2)} 1.800q-24 0.500 -50 0.500`} f={N.weiss} b={1.700} o={0.85} /></g></>}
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
      <g className="boot-kraus"><Li d={`M${von - 12} 5h16M${bis - 6} 5.4h18M${z((von + bis) / 2)} ${tiefe + 1}h22`} f={MEER.kante} b={1} rund /></g>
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
      {trocken ? <>{oben}{vorn}</> : <><Schwimmend art="klein" takt={takt} von={-46} bis={52} f={f} tiefe={7} davor={vorn} fahrt={fahrt}>{oben}</Schwimmend><Li d="M-54 13.200h16M-20 13.400h9M34 13.400h18" f={N.weiss} b={1.200} rund /></>}
    </g>
  )
}

/** Kleiner Fischkutter mit Steuerhaus und Netz. Rund 96 lang. */
export function Kutter({ f = P.petrol.grund, art = 0, takt, fahrt, children }: { f?: string; art?: number; takt?: number; fahrt?: boolean; children?: ReactNode }) {
  const s = stufen(f)
  const v = art % 3
  const dach = stufen([P.rot.grund, P.petrol.grund, P.ocker.grund][v])
  return (
    <g data-fuss="Kutter"><Schwimmend art="kutter" takt={takt} von={-42} bis={42} f={f} tiefe={8} fahrt={fahrt}>
      {v === 0 && (
        <>
          <Li d="M-4 -34V-60M-4 -58L-40 -14M-4 -58L42 -17M-4 -48l22 -7" f={EISEN.licht} b={0.9} />
          <Fl d="M-4 -60h9l-2.4 2.4l2.4 2.4h-9z" f={R.grund} />
          <Fl d={re(-20, -34, 27, 21)} f={W.grund} />
          <Fl d={re(-20, -34, 6, 21)} f={W.schatten} />
          <Fl d={re(5, -34, 2, 21)} f={W.kante} />
          <Fl d={re(-11, -30, 14, 7)} f={mische(N.glasS, P.petrol.grund, 0.4)} />
          <Spiegel x={-11} y={-30} b={14} h={7} o={0.4} />
          <Fl d={re(-4.6, -30, 1, 7)} f={W.kante} />
          <Fl d={re(-23, -36.6, 33, 3)} f={dach.grund} />
          <Fl d={re(-23, -36.6, 33, 0.9)} f={dach.kante} />
          <Fl d={re(-18, -46, 6, 10)} f={EISEN.grund} />
          <Fl d={re(-18, -43, 6, 2.6)} f={O.licht} />
          <path d="M10 -13q0 -9 7 -8q7 -4 11 2q5 0 4 6z" fill={P.gruen.schatten} />
          <path d="M13 -13q2 -7 7 -6q6 -2 8 2q-6 -1 -8 4z" fill={P.gruen.grund} />
          <Li d="M14 -14l4 -5M19 -13l5 -6M25 -13l3 -4M14 -17l10 3" f={P.gruen.licht} b={0.5} />
        </>
      )}
      {v === 1 && (
        <>
          {/* Lampenboot: Kabine vorn, hinten Eiskisten unter einer Lampenreihe */}
          <Li d="M-38 -14V-41M8 -34V-52M-38 -41L8 -46L38 -18" f={EISEN.licht} b={0.9} />
          <Fl d={re(4, -33, 25, 20)} f={W.grund} />
          <Fl d={re(4, -33, 5, 20)} f={W.schatten} />
          <Fl d="M29 -33l4 8v12h-4z" f={W.kante} />
          <Fl d={re(12, -29, 14, 7)} f={mische(N.glasS, P.petrol.grund, 0.4)} />
          <Spiegel x={12} y={-29} b={14} h={7} o={0.4} />
          <Fl d={re(1, -36, 34, 3.2)} f={dach.grund} />
          <Fl d={re(1, -36, 34, 0.9)} f={dach.kante} />
          <Fl d={re(12, -40, 9, 4) + re(14, -44, 1, 4)} f={EISEN.grund} />
          {[-31, -21, -11, -1].map((x) => <g key={x}><Fl d={re(x - 0.4, -43.4 - (x + 38) * 0.1, 0.8, 4)} f={EISEN.grund} /><Fl d={`M${x - 2.4} ${-36 - (x + 38) * 0.1}l1.2 -3.400h2.400l1.200 3.400z`} f={EISEN.licht} /><circle cx={x} cy={-35.4 - (x + 38) * 0.1} r="1.5" fill={LAMPE} /></g>)}
          <Fl d={re(-17, -21, 9, 8) + re(-7, -21, 9, 8)} f={mische(P.blau.licht, N.weiss, 0.35)} />
          <Fl d={re(-17, -21, 9, 2) + re(-7, -21, 9, 2)} f={N.weiss} />
          <Fl d={re(-12, -28, 9, 7)} f={P.terra.licht} /><Fl d={re(-12, -28, 9, 1.8)} f={P.terra.grund} />
        </>
      )}
      {v === 2 && (
        <>
          {/* Netzboot: Sonnendach mittschiffs, Netzrolle und Bojen achtern */}
          <Li d="M-14 -14V-37M20 -14V-37M3 -37V-62M3 -60L-42 -15M3 -60L46 -19" f={EISEN.licht} b={0.9} />
          <Fl d="M3 -62l10 2.600l-10 2.600z" f={P.blau.licht} />
          <Fl d="M-18 -36q21 -5 42 0v2.400q-21 -4 -42 0z" f={dach.grund} />
          <Fl d="M-18 -36q21 -5 42 0v0.900q-21 -4.600 -42 0z" f={dach.kante} />
          <Fl d={re(6, -27, 13, 14)} f={W.grund} /><Fl d={re(6, -27, 3, 14)} f={W.schatten} /><Fl d={re(5, -28.4, 15, 1.8)} f={W.kante} />
          <Fl d={re(10.4, -24.6, 6, 5)} f={mische(N.glasS, P.petrol.grund, 0.4)} />
          <circle cx="-9" cy="-18.4" r="5.600" fill={EISEN.grund} /><circle cx="-9" cy="-18.4" r="4.400" fill={P.petrol.licht} /><Li d="M-12.600 -20.600l7 4.400M-12 -16.400l6.400 -3.600M-9 -22.600v8.400" f={P.petrol.schatten} b={0.5} /><circle cx="-9" cy="-18.4" r="1.300" fill={EISEN.dunkel} />
          <circle cx="24" cy="-15.6" r="2.600" fill={P.terra.licht} /><circle cx="29" cy="-15.800" r="2.600" fill={O.licht} /><circle cx="26.600" cy="-19.400" r="2.600" fill={P.rot.licht} />
        </>
      )}
      <Mensch x={-28} y={-8} hemd={[P.rot.licht, P.ocker.licht, P.blau.licht][v]} hose={P.blau.schatten} haar={v === 1 ? 'hut' : 'kappe'} saat={2 + v} />
      <path d="M-46 -14H34q8 -1 16 -7q-3 14 -13 22H-38q-7 -5 -8 -15z" fill={s.grund} />
      <path d="M-46 -14h12q0 9 6 15h-10q-7 -5 -8 -15z" fill={s.schatten} />
      <path d="M34 -14q8 -1 16 -7q-3 14 -13 22h-8q6 -6 5 -15z" fill={s.licht} />
      <Fl d="M-46 -14H34q8 -1 16 -7l-0.8 3.4q-7 5 -15 6H-45.6z" f={W.grund} />
      <Fl d="M-46 -14H34q8 -1 16 -7l-0.3 1.2q-8 6 -15.7 6.8H-46z" f={W.kante} />
      <Fl d="M-41.4 -3H40.6q-1.6 2.4 -3.6 4H-38q-2 -1.6 -3.4 -4z" f={R.schatten} />
      {[-24, 2, 24].map((x) => (
        <circle key={x} cx={x} cy="-7" r="3" fill="none" stroke={EISEN.dunkel} strokeWidth="1.7" />
      ))}
      {children}
    </Schwimmend></g>
  )
}

/** Bordkran: Säule mit Führerhaus, Gitterausleger bis (zx, zy), Seil über die Spitze */
const Bordkran = ({ x, zx, zy, children }: { x: number; zx: number; zy: number; children?: ReactNode }) => {
  const v = Math.sign(zx - x)
  const [ax, ay] = [x + v * 6, -62]
  const l = Math.hypot(zx - ax, zy - ay)
  const p = (t: number, s: number) => { const w = s * (3.4 - 2.4 * t); return `${z(ax + (zx - ax) * t - ((zy - ay) / l) * w)} ${z(ay + (zy - ay) * t + ((zx - ax) / l) * w)}` }
  return (
    <g>
      <Fl d={re(x - 4, -58, 8, 28)} f={O.grund} /><Fl d={re(x - 4, -58, 2.6, 28)} f={O.schatten} /><Fl d={re(x + 2.4, -58, 1.6, 28)} f={O.licht} /><Fl d={re(x - 7, -59, 14, 3)} f={EISEN.grund} />
      <Li d={`M${x} -70L${x - v * 3} -84L${zx} ${zy}`} f={EISEN.grund} b={0.9} /><Li d={`M${x - 4} -70L${x - v * 3} -84L${x + 4} -70`} f={O.schatten} b={2} />
      <Li d={reihe(9, (i) => `${i ? 'L' : 'M'}${p(i / 8, i % 2 ? 1 : -1)}`).join('')} f={O.schatten} b={1.1} /><Li d={`M${p(0, 1)}L${p(1, 1)}M${p(0, -1)}L${p(1, -1)}`} f={O.grund} b={2} />
      <Fl d={re(x - 8, -72, 16, 13)} f={O.grund} /><Fl d={re(x - 8, -72, 4, 13)} f={O.schatten} /><Fl d={re(x - 9, -73.4, 18, 2)} f={O.licht} /><Fl d={re(v > 0 ? x : x - 6, -69, 6, 6)} f={mische(N.glas, P.petrol.grund, 0.2)} />
      <circle cx={zx} cy={zy} r="2" fill={EISEN.grund} />
      {children}
    </g>
  )
}

/** Frachter mit Containern, Deckshaus hinten. Rund 300 lang, Deck bei y = -30. */
export function Frachter() {
  const s = stufen(P.rot.grund)
  const st = [P.petrol.grund, P.ocker.grund, P.blau.grund, P.terra.grund, P.gruen.grund]
  return (
    <Schwimmend art="gross" takt={1} von={-141} bis={125} f={P.rot.schatten} tiefe={13}>
      <Bordkran x={-85} zx={-25.5} zy={-83}>
        <Li d="M-26.500 -82v18M-24.500 -82v18" f={EISEN.grund} b={0.700} /><Fl d="M-29 -65h7v3.600h-7z" f={P.rot.grund} /><Li d="M-25.500 -62L-41 -56.500M-25.500 -62L-10 -56.500" f={EISEN.grund} b={0.900} />
        <Container x={-43} y={-41} b={35} f={P.blau.grund} saat={3} h={15.4} />
      </Bordkran>
      <Bordkran x={110} zx={36} zy={-70} />
      {reihe(5, (i) => (
        <g key={i}>
          {i !== 1 && <Container x={-80 + i * 37} y={-32} b={35} f={st[i]} saat={i} h={15.4} name={i === 2 ? 'VISAYAN' : undefined} />}
          {i !== 1 && <Container x={-80 + i * 37} y={-47.6} b={35} f={st[(i + 2) % 5]} saat={i + 7} h={15.4} />}
        </g>
      ))}
      {/* Deckshaus */}
      <Fl d={re(-142, -70, 50, 42)} f={W.grund} />
      <Fl d={re(-142, -70, 9, 42)} f={W.schatten} />
      <Fl d={re(-95, -70, 3, 42)} f={W.kante} />
      {[-64, -50, -37].map((y, k) => (
        <g key={y}>
          <Fl d={re(-144, y + 9, 54, 1.8)} f={W.kante} />
          <Fl d={re(-142, y + 10.8, 50, 1.6)} f={W.tief} />
          {k < 2 && reihe(4, (i) => (
            <g key={i}>
              <Fl d={re(-131 + i * 9.4, y, 6.4, 6)} f={W.tief} />
              <Fl d={re(-130 + i * 9.4, y + 0.8, 5.4, 5.2)} f={(i + k) % 4 === 1 ? LAMPE : mische(N.glasS, P.petrol.grund, 0.35)} />
            </g>
          ))}
        </g>
      ))}
      <Fl d={re(-138, -88, 40, 18)} f={W.grund} />
      <Fl d={re(-138, -88, 7, 18)} f={W.schatten} />
      <Fl d="M-130 -85h33l1.6 9h-34.6z" f={INNEN} />
      <Fl d={reihe(4, (i) => re(-129 + i * 8, -84, 6.8, 7)).join('')} f={mische(N.glas, P.petrol.grund, 0.2)} />
      <Fl d="M-122 -77l5 -7h3l-5 7zM-106 -77l5 -7h2l-5 7z" f={N.weiss} o={0.6} />
      <Fl d={re(-142, -90, 48, 2.6)} f={EISEN.grund} />
      <Fl d={re(-142, -90, 48, 0.8)} f={EISEN.kante} />
      <Fl d={re(-138, -108, 14, 18)} f={P.blau.grund} />
      <Fl d={re(-138, -108, 4, 18)} f={P.blau.schatten} />
      <Fl d={re(-126, -108, 2, 18)} f={P.blau.licht} />
      <Fl d={re(-138, -103, 14, 4)} f={N.weiss} />
      <Fl d={re(-139, -109.4, 16, 2.6)} f={EISEN.tief} />
      <Li d="M-108 -90v-20M-114 -104h12M-111 -98h6" f={EISEN.grund} b={1.2} />
      <Fl d="M-108 -110h9l-2 2.2l2 2.2h-9z" f={O.licht} />
      {/* Rettungsboot */}
      <path d="M-136 -30q-1 -7 4 -7h12q6 0 7 7z" fill={P.terra.grund} />
      <path d="M-134 -36.4q1 -1.6 3 -1.6h11q4 0 5 2.6z" fill={P.terra.licht} />
      {/* Rumpf */}
      <path d="M-150 -30H100Q126 -31 150 -46Q146 -20 124 1H-138Q-148 -10 -150 -30z" fill={s.grund} />
      <path d="M-150 -30h20q1 18 10 31h-18Q-148 -10 -150 -30z" fill={s.schatten} />
      <path d="M100 -30Q126 -31 150 -46Q146 -20 124 1h-14Q116 -12 100 -30z" fill={s.licht} />
      <path d="M-150 -30H100Q126 -31 150 -46l-0.8 4.4Q126 -27 101 -26H-149.8z" fill={W.grund} />
      <path d="M-150 -30H100Q126 -31 150 -46l-0.3 1.6Q126 -29.4 100 -28.4H-150z" fill={W.kante} />
      <Fl d="M-149.8 -26H101Q126 -27 149.2 -41.6l-0.4 1.8Q126 -25.4 101 -24.2H-149.6z" f={s.tief} />
      <Fl d="M-145 -9H132Q128 -3.6 124 1H-138Q-142 -3.6 -145 -9z" f={stufen(P.petrol.schatten).tief} />
      <Fl d="M-145 -9H132l-1 1.4H-144z" f={W.licht} />
      <Fl d={reihe(9, (i) => re(-112 + i * 23, -24, 0.7, 15)).join('') + re(-134, -17, 262, 0.7)} f={s.schatten} />
      <Fahnen l={[[-104, -22, 5, 12], [-52, -22, 4, 9], [12, -22, 6, 13], [66, -22, 4, 10], [92, -20, 5, 11]]} auf={ton(P.terra.grund, -0.06)} o={0.5} />
      <Text x={98} y={-13} g={7} f={W.kante} t="PANAY STAR" />
      <circle cx="126" cy="-25" r="2.8" fill={s.dunkel} />
      <Li d="M126 -23v9M121.6 -17q4.4 4.6 8.8 0M123.6 -20.6h4.8" f={EISEN.dunkel} b={1.6} rund />
      <Li d="M104 -36.4Q126 -39 149 -52M106 -31v-6M117 -32.4v-6M128 -36v-6.4M139 -40.4v-6.6" f={W.kante} b={1} />
    </Schwimmend>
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
