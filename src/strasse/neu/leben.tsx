// Kleine Lebendigkeit am aktuellen Halt: Leute gehen vorbei, ab und zu ein Tricycle, Vögel, Glitzern auf dem Wasser.
// Jedes Stück ist ein eigenes kleines Bild, das nur verschoben wird; bei „Bewegung reduzieren“ fehlt die ganze Ebene.
import type { CSSProperties, ReactNode } from 'react'
import { N, P } from '../farben'
import { Li, reihe, zufall } from '../bauten/teile'
import { Mensch } from './natur'
import { FAHRBAHN, GEHWEG, Tricycle } from './strasse'

type Mass = (n: number) => number
/** quer durchs Bild: von `ab` nach `an` (Einheiten in der Ebene) */
function Quer({ px, b, h, y, ab, an, dauer, warten, spiegel, children }: { px: Mass; b: number; h: number; y: number; ab: number; an: number; dauer: number; warten: number; spiegel?: boolean; children: ReactNode }) {
  const stil = { left: 0, top: px(y - h), '--ab': `${px(ab)}px`, '--an': `${px(an)}px`, '--dauer': `${dauer}s`, '--warten': `${warten}s` } as CSSProperties
  return (
    <svg className="neu-leben quer" style={stil} width={px(b)} height={px(h + 4)} viewBox={`${-b / 2} ${-h} ${b} ${h + 4}`} aria-hidden="true">
      <g transform={spiegel ? 'scale(-1 1)' : undefined}>{children}</g>
    </svg>
  )
}
const HEMD = [P.rot.licht, P.ocker.licht, P.petrol.licht, P.blau.licht, N.weiss]
const HOSE = [P.blau.schatten, P.holz.schatten, P.petrol.schatten]

/** x = Halt, halb = halbe Sichtbreite, s = Pixel je Einheit, oben = y der Oberkante des Rahmens */
export function Leben({ x, halb, s, oben, saat, nacht }: { x: number; halb: number; s: number; oben: number; saat: number; nacht: boolean }) {
  const px: Mass = (n) => n * s
  const y = (n: number) => n - oben
  const [l, r] = [x - halb - 60, x + halb + 60]
  const geher = reihe(nacht ? 1 : 2, (i) => ({ hemd: HEMD[(saat + i * 2) % 5], hose: HOSE[(saat + i) % 3], haar: (['lang', 'kappe', 'zopf', 'kurz', 'hut'] as const)[(saat + i * 3) % 5], rechts: (saat + i) % 2 === 0, dauer: ((r - l) / 9) * (1 + zufall(saat + i) * 0.35) }))
  return (
    <>
      {!nacht && (
        <Quer px={px} b={60} h={30} y={y(-232 - (saat % 3) * 14)} ab={l} an={r + 60} dauer={46} warten={-(saat % 40)}>
          {[[0, -12], [14, -18], [20, -8]].map(([a, b], i) => (
            <g key={i} transform={`translate(${a - 10} ${b})`}><g className="fluegel" style={{ animationDelay: `${-i * 0.4}s` }}><Li d="M-6 -2.6q3.4 -1.6 6 1.8q2.6 -3.4 6 -1.8" f={N.dunkel} b={1.3} rund o={0.62} /></g></g>
          ))}
        </Quer>
      )}
      {geher.map((g, i) => (
        <Quer key={i} px={px} b={22} h={34} y={y(GEHWEG + 5.6 + i)} ab={g.rechts ? l : r} an={g.rechts ? r : l} dauer={g.dauer} warten={-g.dauer * (0.3 + i * 0.37)} spiegel={!g.rechts}>
          <g className="schritt-a"><Mensch hemd={g.hemd} hose={g.hose} haar={g.haar} pose="geht" saat={saat + i} /></g>
          <g className="schritt-b"><Mensch hemd={g.hemd} hose={g.hose} haar={g.haar} saat={saat + i} /></g>
        </Quer>
      ))}
      {/* Tricycle fährt auf der hinteren Fahrspur vorbei und ist danach lange weg */}
      <Quer px={px} b={96} h={58} y={y(FAHRBAHN + 7)} ab={l - 60} an={r + (r - l) * 4.4} dauer={(5 * (r - l)) / 62} warten={5 + (saat % 5)}>
        <Tricycle f={[P.rot.grund, P.blau.grund, P.gruen.schatten, P.petrol.grund][saat % 4]} saat={saat} gast />
      </Quer>
    </>
  )
}
/** Glitzern auf dem Wasser; liegt in der Uferebene */
Leben.Wellen = function Wellen({ x, halb, s, oben, saat }: { x: number; halb: number; s: number; oben: number; saat: number }) {
  const [l, r] = [x - halb - 30, x + halb + 30]
  return (
    <svg className="neu-leben" style={{ left: l * s, top: (18 - oben) * s }} width={(r - l) * s} height={50 * s} viewBox={`0 0 ${r - l} 50`} aria-hidden="true">
      {reihe(3, (k) => (
        <g key={k} className="welle" style={{ animationDelay: `${-k * 1.7}s` }}>
          <Li d={reihe(Math.ceil((r - l) / 74), (i) => { const q = zufall(saat + i * 5 + k * 17); return `M${Math.round(i * 74 + q * 50)} ${Math.round(6 + k * 12 + zufall(i + k * 9) * 9)}q5 -1.6 10 0t${Math.round(6 + q * 8)} 0` }).join('')} f={N.weiss} b={1.1} rund />
        </g>
      ))}
    </svg>
  )
}
