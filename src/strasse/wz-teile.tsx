// Gemeinsame Teile für die Wahrzeichen aller Linien: Kirchenfassaden, Wasser, Container, Dampf.
// Koordinaten wie überall: Ursprung = Mitte des Fußpunkts, y nach oben negativ. Licht von oben rechts.
import type { ReactNode } from 'react'
import { licht, mische, P, schatten, tief, ton } from './farben'
import { Block, Bogen, F, Kreuz, Streifen } from './figuren'

/** Gotischer Spitzbogen (Fenster, Portal). */
export const Spitzbogen = ({
  x,
  y,
  b,
  h,
  f = F.glas,
}: {
  x: number
  y: number
  b: number
  h: number
  f?: string
}) => (
  <path
    d={`M${x} ${y + h}V${y + b * 0.7}Q${x} ${y} ${x + b / 2} ${y - b * 0.15}Q${x + b} ${y} ${x + b} ${y + b * 0.7}V${y + h}z`}
    fill={f}
  />
)

/** Waagrechtes Gesims: Oberkante im Licht, darunter eine Schattenfuge (Licht von oben). */
export const Gesims = ({ x, y, b, f, d = 4 }: { x: number; y: number; b: number; f: string; d?: number }) => (
  <g>
    <rect x={x} y={y} width={b} height={d} fill={licht(f)} />
    <rect x={x} y={y + d} width={b} height={d * 0.45} fill={schatten(f)} />
    <rect
      x={x + 1}
      y={y + d * 1.45}
      width={b - 2}
      height={Math.max(0.8, d * 0.25)}
      fill={tief(f)}
      opacity="0.55"
    />
  </g>
)

/** Rosettenfenster. */
export const Rosette = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g>
    <circle cx={x} cy={y} r={r + 2} fill={F.trim} />
    <circle cx={x} cy={y} r={r} fill={F.glas} />
    {[0, 45, 90, 135].map((w) => (
      <path
        key={w}
        d={`M${x - r} ${y}h${r * 2}`}
        stroke={F.trim}
        strokeWidth="0.9"
        transform={`rotate(${w} ${x} ${y})`}
      />
    ))}
  </g>
)

/** Holzportal als tiefe Rundbogen-Nische mit heller Steinfassung und Stufen. */
export const Portal = ({
  b,
  h,
  wand = F.stein,
  rahmen,
}: {
  b: number
  h: number
  wand?: string
  rahmen?: string
}) => (
  <g>
    <Nische x={-b / 2} y={-h} b={b} h={h} wand={wand} innen={F.holzS} rahmen={rahmen ?? licht(wand)} />
    <path d={`M0 ${-h + b * 0.62}V0`} stroke={F.holz} strokeWidth="1.2" />
    <rect x={-b / 2 - 10} y="-4" width={b + 20} height="4" fill={F.steinS} />
    <rect x={-b / 2 - 10} y="-4" width={b + 20} height="1" fill={licht(F.steinS)} />
  </g>
)

/** Material, das auf Mauerflächen angedeutet wird. */
export type Material = 'stein' | 'ziegel' | 'putz'

/** Glockenturm mit klar abgestuften Geschossen, Gesimsen, Nischen und angedeutetem Mauerwerk;
 *  `helm` = Spitzdach, Kuppel, Pyramide oder flach mit Zinnen. */
export function Glockenturm({
  x,
  b,
  geschosse,
  f,
  helm = 'kuppel',
  dach = F.dach,
  material = 'stein',
  saat = 0,
}: {
  x: number
  b: number
  geschosse: number[]
  f: string
  helm?: 'kuppel' | 'spitz' | 'zinnen' | 'pyramide'
  dach?: string
  material?: Material
  saat?: number
}) {
  let y = 0
  const teile = geschosse.map((h, i) => {
    const bb = b - i * 5
    const oben = y - h
    const x0 = x - bb / 2
    const t = (
      <g key={i}>
        <Block x={x0} y={oben} b={bb} h={h} t={i === 0 ? 6 : 4} f={f} />
        {material !== 'putz' && (
          <Ziegel
            x={x0}
            y={oben}
            b={bb}
            h={h}
            f={f}
            saat={saat + i * 17}
            dichte={0.6}
            sockel={i === 0 ? 2 : 0}
            art={material}
          />
        )}
        {/* Ecklisenen: rechte im Licht, linke im Schatten */}
        <rect x={x0} y={oben} width="2.4" height={h} fill={schatten(f)} opacity="0.6" />
        <rect x={x0 + bb - 2.4} y={oben} width="2.4" height={h} fill={licht(f)} opacity="0.7" />
        <Nische
          x={x - bb * 0.2}
          y={oben + h * 0.2}
          b={bb * 0.4}
          h={h * (i === 0 ? 0.55 : 0.62)}
          wand={f}
          innen={i === 0 ? F.glas : F.trim}
        />
        {i > 0 && <path d={`M${x - 3} ${oben + h * 0.5}a3 3 0 0 1 6 0v2.4h-6z`} fill={F.gelb} />}
        {/* Gesims: etwas breiter als das Geschoss, Licht oben, Schattenfuge darunter */}
        <rect x={x0 - 3} y={oben - 3} width={bb + 6} height="3" fill={licht(f)} />
        <rect x={x0 - 3} y={oben} width={bb + 6} height="1.4" fill={tief(f)} />
      </g>
    )
    y = oben - 3
    return t
  })
  const bo = b - (geschosse.length - 1) * 5
  const spitze =
    helm === 'kuppel' ? (
      <g>
        <path
          d={`M${x - bo / 2 + 2} ${y}c0-${bo * 0.5} ${bo * 0.2}-${bo * 0.72} ${bo / 2 - 2}-${bo * 0.72}s${bo / 2 - 2} ${bo * 0.22} ${bo / 2 - 2} ${bo * 0.72}z`}
          fill={dach}
        />
        <path
          d={`M${x + 2} ${y - bo * 0.7}c${bo * 0.25} ${bo * 0.05} ${bo / 2 - 4} ${bo * 0.3} ${bo / 2 - 4} ${bo * 0.7}h-5c0-${bo * 0.36}-${bo * 0.12}-${bo * 0.58}-${bo * 0.36 - 2}-${bo * 0.7}z`}
          fill={licht(dach)}
        />
        <Kreuz x={x} y={y - bo * 0.72} />
      </g>
    ) : helm === 'spitz' ? (
      <g>
        <path d={`M${x - bo / 2} ${y}L${x} ${y - bo * 1.9}L${x + bo / 2} ${y}z`} fill={dach} />
        <path d={`M${x} ${y - bo * 1.9}L${x + bo / 2} ${y}H${x + 3}z`} fill={licht(dach)} />
        <Kreuz x={x} y={y - bo * 1.9} />
      </g>
    ) : helm === 'pyramide' ? (
      <g>
        <path d={`M${x - bo / 2 - 3} ${y}L${x} ${y - bo * 0.8}L${x + bo / 2 + 3} ${y}z`} fill={dach} />
        <path d={`M${x} ${y - bo * 0.8}L${x + bo / 2 + 3} ${y}H${x + 3}z`} fill={licht(dach)} />
        <Kreuz x={x} y={y - bo * 0.8} />
      </g>
    ) : (
      <g>
        {Array.from({ length: 4 }, (_, i) => (
          <g key={i}>
            <rect x={x - bo / 2 + i * (bo / 3.4)} y={y - 7} width={bo / 6} height="7" fill={f} />
            <rect
              x={x - bo / 2 + i * (bo / 3.4) + bo / 6 - 1.2}
              y={y - 7}
              width="1.2"
              height="7"
              fill={licht(f)}
            />
          </g>
        ))}
        <Kreuz x={x} y={y - 7} />
      </g>
    )
  return (
    <g>
      {teile}
      {spitze}
    </g>
  )
}

/** Kirchenfassade mit Giebel, Pilastern, Nischenfenstern, Portal und angedeutetem Mauerwerk;
 *  Basis für die Steinkirchen. */
export function Fassade({
  b,
  h,
  f,
  giebel = 'dreieck',
  stufen = 0,
  rosette = true,
  material = 'stein',
  saat = 0,
}: {
  b: number
  h: number
  f: string
  giebel?: 'dreieck' | 'geschwungen' | 'stufen'
  stufen?: number
  rosette?: boolean
  material?: Material
  saat?: number
}) {
  const x = -b / 2
  const gh = b * 0.32
  const g =
    giebel === 'dreieck'
      ? `M${x - 3} ${-h}L0 ${-h - gh}L${-x + 3} ${-h}z`
      : giebel === 'geschwungen'
        ? `M${x - 2} ${-h}c${b * 0.12} 0 ${b * 0.14}-${gh * 0.5} ${b * 0.24}-${gh * 0.55}c${b * 0.06}-${gh * 0.5} ${b * 0.14}-${gh * 0.45} ${b * 0.26}-${gh * 0.45}c${b * 0.12} 0 ${b * 0.2}-${gh * 0.05} ${b * 0.26} ${gh * 0.45}c${b * 0.1} ${gh * 0.05} ${b * 0.12} ${gh * 0.55} ${b * 0.24} ${gh * 0.55}z`
        : `M${x} ${-h}v${-gh * 0.35}h${b * 0.2}v${-gh * 0.3}h${b * 0.18}v${-gh * 0.35}h${b * 0.24}v${gh * 0.35}h${b * 0.18}v${gh * 0.3}h${b * 0.2}v${gh * 0.35}z`
  const sockel = ton(f, -0.05, 1.05, 3)
  return (
    <g>
      <Block x={x} y={-h} b={b} h={h} t={10} f={f} />
      {material !== 'putz' && (
        <Ziegel x={x} y={-h} b={b} h={h} f={f} saat={saat} dichte={0.75} art={material} />
      )}
      <path d={g} fill={f} />
      {/* Giebelkante: Licht oben, Schattenfuge darunter */}
      <path d={g} fill="none" stroke={licht(f)} strokeWidth="2.6" strokeLinejoin="round" />
      <path
        d={g}
        fill="none"
        stroke={tief(f)}
        strokeWidth="0.9"
        strokeLinejoin="round"
        transform="translate(0 2)"
      />
      <Streifen x={x} y={-h + 1} b={b} d={1.1} />
      <rect x={x - 3} y={-h - 1} width={b + 6} height="3" fill={licht(f)} />
      <rect x={x - 3} y={-h + 2} width={b + 6} height="1.4" fill={tief(f)} />
      {[x + 3, x + b * 0.27, -x - b * 0.27 - 7, -x - 10].map((px) => (
        <Pilaster key={px} x={px} y={-h + 4} b={7} h={h - 12} f={f} />
      ))}
      {Array.from({ length: stufen }, (_, i) => (
        <Gesims key={i} x={x - 2} y={-h + ((i + 1) * h) / (stufen + 1)} b={b + 4} f={f} d={3} />
      ))}
      <Nische x={x + b * 0.12} y={-h + h * 0.22} b={b * 0.11} h={h * 0.3} wand={f} />
      <Nische x={-x - b * 0.23} y={-h + h * 0.22} b={b * 0.11} h={h * 0.3} wand={f} />
      <Nische x={x + b * 0.12} y={-h * 0.38} b={b * 0.11} h={h * 0.24} wand={f} />
      <Nische x={-x - b * 0.23} y={-h * 0.38} b={b * 0.11} h={h * 0.24} wand={f} />
      {rosette && <Rosette x={0} y={-h - gh * 0.38} r={Math.min(9, b * 0.07)} />}
      <Kreuz x={0} y={-h - (giebel === 'geschwungen' ? gh * 0.55 : gh)} />
      {/* Sockel aus dunklerem Stein */}
      <rect x={x - 1} y={-8} width={b + 2} height={8} fill={sockel} />
      <rect x={x - 1} y={-9.2} width={b + 2} height="1.2" fill={licht(sockel)} />
      <Portal b={b * 0.22} h={h * 0.48} wand={f} />
    </g>
  )
}

/** Wasserstreifen mit Wellenlinien (Fluss, Hafenbecken, Bucht). */
export const Wasser = ({ x, y, b, h }: { x: number; y: number; b: number; h: number }) => (
  <g>
    <rect x={x} y={y} width={b} height={h} fill="#5fb0b0" />
    <rect x={x} y={y} width={b} height={h * 0.3} fill="#86c8c3" />
    {Array.from({ length: Math.floor(b / 26) }, (_, i) => (
      <path
        key={i}
        d={`M${x + 8 + i * 26} ${y + h * 0.55 + (i % 2) * 3}q4 -2.4 8 0`}
        stroke="#e4f5f0"
        strokeWidth="1.3"
        fill="none"
        strokeLinecap="round"
      />
    ))}
  </g>
)

/** Frachtcontainer in Seitenansicht. */
export const Container = ({ x, y, b = 40, f }: { x: number; y: number; b?: number; f: string }) => (
  <g>
    <rect x={x} y={y} width={b} height="16" fill={f} />
    <rect x={x} y={y} width="1.8" height="16" fill={schatten(f)} />
    {Array.from({ length: Math.floor(b / 4.4) }, (_, i) => (
      <path key={i} d={`M${x + 3.4 + i * 4.4} ${y + 2}v12`} stroke={schatten(f)} strokeWidth="0.9" />
    ))}
  </g>
)

/** Aufsteigender Dampf (Suppe, Küche). */
export const Dampf = ({ x, y, g = 1 }: { x: number; y: number; g?: number }) => (
  <g fill="none" stroke="#fbf7ee" strokeWidth={1.8 * g} strokeLinecap="round" opacity="0.85">
    <path d={`M${x} ${y}c${-3 * g} ${-4 * g} ${3 * g} ${-7 * g} 0 ${-12 * g}`} />
    <path d={`M${x + 6 * g} ${y + 1}c${-3 * g} ${-4 * g} ${3 * g} ${-7 * g} 0 ${-13 * g}`} />
  </g>
)

/** Wellblechdach als flaches Satteldach über einer Halle. */
export const Hallendach = ({ x, y, b, h, f }: { x: number; y: number; b: number; h: number; f: string }) => (
  <g>
    <path d={`M${x - 6} ${y}L${x + b * 0.5} ${y - h}L${x + b + 6} ${y}z`} fill={f} />
    <path d={`M${x + b * 0.5} ${y - h}L${x + b + 6} ${y}h${-b * 0.12}z`} fill={licht(f)} />
    <rect x={x - 6} y={y - 1} width={b + 12} height="3" fill={schatten(f)} />
  </g>
)

/** Fester Zufallswert 0–1 aus einer Zahl. */
export const zufall = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}

/** Ziegelmauerwerk: angedeutete Lagen und einzelne Steine in leicht anderen Rottönen. Dicht an den
 *  Kanten (Eckverband) und am Sockel, auf großen Flächen nur vereinzelt, damit es ruhig bleibt. */
export function Ziegel({
  x,
  y,
  b,
  h,
  f,
  saat = 0,
  dichte = 1,
  sockel = 3,
  art = 'ziegel',
}: {
  x: number
  y: number
  b: number
  h: number
  f: string
  saat?: number
  dichte?: number
  /** so viele Lagen von unten gelten als Sockel (dichter) */
  sockel?: number
  /** Ziegel (klein, rötlich) oder Haustein (große Blöcke, Sandstein/Koralle) */
  art?: 'ziegel' | 'stein'
}) {
  const stein = art === 'stein' ? 13 : 8.4
  const lage = art === 'stein' ? 6.4 : 4.2
  const toene =
    art === 'stein'
      ? [
          ton(f, 0.035, 0.9, -2),
          ton(f, -0.04, 1.05, 3),
          mische(f, P.creme.licht, 0.3),
          ton(f, -0.025, 1.12, 6),
        ]
      : [ton(f, 0.04, 1, -3), ton(f, -0.045, 1.06, 4), mische(f, P.rot.grund, 0.3), ton(f, 0.075, 0.9, -5)]
  const fuge = ton(f, -0.1, 1.05, 3)
  const reihen = Math.floor(h / lage)
  const teile: ReactNode[] = []
  for (let r = 0; r < reihen; r++) {
    const yy = y + h - (r + 1) * lage
    const unten = r < sockel
    // Lagerfuge: am Sockel und an den Kanten durchgehend, auf der Fläche nur jede dritte Lage, blass
    if (unten || r % 3 === 0)
      teile.push(
        <rect
          key={`f${r}`}
          x={x}
          y={yy + lage - 0.6}
          width={b}
          height="0.6"
          fill={fuge}
          opacity={unten ? 0.55 : 0.22}
        />,
      )
    else
      for (const kx of [x, x + b - 9])
        teile.push(
          <rect
            key={`k${r}${kx}`}
            x={kx}
            y={yy + lage - 0.6}
            width="9"
            height="0.6"
            fill={fuge}
            opacity="0.45"
          />,
        )
    const versatz = r % 2 ? stein / 2 : 0
    for (let c = 0; c * stein - versatz < b; c++) {
      const x1 = Math.max(x, x + c * stein - versatz)
      const x2 = Math.min(x + b, x + (c + 1) * stein - versatz - 0.7)
      if (x2 - x1 < 1.5) continue
      const kante = Math.min(x1 - x, x + b - x2) < (art === 'stein' ? 10 : 7)
      const p = ((kante ? 0.62 : 0.06) + (unten ? 0.5 : 0)) * dichte
      const z = zufall(saat * 101 + r * 31.7 + c * 7.3)
      if (z >= p) continue
      teile.push(
        <rect
          key={`s${r}-${c}`}
          x={x1}
          y={yy + 0.3}
          width={x2 - x1}
          height={lage - 0.9}
          fill={toene[Math.floor(zufall(z * 977 + c) * toene.length)]}
        />,
      )
    }
  }
  return <g>{teile}</g>
}

/** Rundbogige Nische (Fenster, Tor) mit Tiefe: Licht von oben rechts fällt auf die linke Laibung,
 *  rechte Laibung und Bogenunterseite liegen im Schatten. */
export function Nische({
  x,
  y,
  b,
  h,
  wand,
  innen = F.glas,
  rahmen,
}: {
  x: number
  y: number
  b: number
  h: number
  wand: string
  innen?: string
  /** helle Steinfassung um die Öffnung */
  rahmen?: string
}) {
  const t = Math.max(1.6, b * 0.14)
  return (
    <g>
      {rahmen && <Bogen x={x - 2.4} y={y - 2.4} b={b + 4.8} h={h + 2.4} f={rahmen} />}
      <Bogen x={x} y={y} b={b} h={h} f={tief(wand)} />
      <Bogen x={x + t} y={y + t * 0.8} b={b - t * 1.6} h={h - t * 0.8} f={innen} />
      {/* lichte linke Laibung */}
      <path
        d={`M${x} ${y + h}V${y + b / 2}a${b / 2} ${b / 2} 0 0 1 ${b * 0.2} ${-b * 0.4}L${x + t} ${y + b / 2 + t * 0.4}V${y + h}z`}
        fill={licht(wand)}
      />
      {/* Schatten der Bogenunterseite auf der Öffnung */}
      <path
        d={`M${x + t} ${y + b / 2 + t * 0.6}a${b / 2 - t} ${b / 2 - t} 0 0 1 ${b - t * 1.6} 0v${t * 0.9}a${b / 2 - t} ${b / 2 - t} 0 0 0 ${-(b - t * 1.6)} 0z`}
        fill="#000"
        opacity="0.18"
      />
    </g>
  )
}

/** Spitzbogige Nische (gotische Fenster und Portale), Licht wie bei der Rundbogen-Nische. */
export function SpitzNische({
  x,
  y,
  b,
  h,
  wand,
  innen = F.glas,
  rahmen,
}: {
  x: number
  y: number
  b: number
  h: number
  wand: string
  innen?: string
  rahmen?: string
}) {
  const t = Math.max(1.6, b * 0.14)
  return (
    <g>
      {rahmen && <Spitzbogen x={x - 2.4} y={y - 2.4} b={b + 4.8} h={h + 2.4} f={rahmen} />}
      <Spitzbogen x={x} y={y} b={b} h={h} f={tief(wand)} />
      <Spitzbogen x={x + t} y={y + t * 1.2} b={b - t * 1.6} h={h - t * 1.2} f={innen} />
      <path
        d={`M${x} ${y + h}V${y + b * 0.7}Q${x} ${y + b * 0.1} ${x + b * 0.3} ${y}L${x + t} ${y + b * 0.75}V${y + h}z`}
        fill={licht(wand)}
      />
      <path
        d={`M${x + t} ${y + b * 0.78}Q${x + t} ${y + t * 1.2} ${x + b / 2} ${y + t * 1.2 - b * 0.12}Q${x + b - t * 0.6} ${y + t * 1.2} ${x + b - t * 0.6} ${y + b * 0.78}z`}
        fill="#000"
        opacity="0.16"
      />
    </g>
  )
}

/** Rechteckige Fenster- oder Türnische: linke Laibung im Licht, oben Schattenkante, rechts tief. */
export function RechteckNische({
  x,
  y,
  b,
  h,
  wand,
  innen = F.glas,
  rahmen,
}: {
  x: number
  y: number
  b: number
  h: number
  wand: string
  innen?: string
  rahmen?: string
}) {
  const t = Math.max(1.4, b * 0.13)
  return (
    <g>
      {rahmen && <rect x={x - 2} y={y - 2} width={b + 4} height={h + 3.4} fill={rahmen} />}
      <rect x={x} y={y} width={b} height={h} fill={tief(wand)} />
      <rect x={x + t} y={y + t} width={b - t * 1.6} height={h - t} fill={innen} />
      <path d={`M${x} ${y}l${t} ${t}V${y + h}H${x}z`} fill={licht(wand)} />
      <rect x={x + t} y={y + t} width={b - t * 1.6} height={t * 0.9} fill="#000" opacity="0.16" />
      {rahmen && <rect x={x - 3} y={y + h} width={b + 6} height="2" fill={licht(rahmen)} />}
    </g>
  )
}

/** Vorspringender Pilaster mit Basis und Kapitell: rechte Kante im Licht, linke im Schatten. */
export function Pilaster({ x, y, b, h, f }: { x: number; y: number; b: number; h: number; f: string }) {
  return (
    <g>
      <rect x={x} y={y} width={b} height={h} fill={f} />
      <rect x={x + b - 1.4} y={y} width="1.4" height={h} fill={licht(f)} />
      <rect x={x} y={y} width="1.2" height={h} fill={schatten(f)} />
      <rect x={x - 1.2} y={y} width={b + 2.4} height="2.6" fill={licht(f)} />
      <rect x={x - 1.2} y={y + 2.6} width={b + 2.4} height="1" fill={tief(f)} />
      <rect x={x - 1.2} y={y + h - 3} width={b + 2.4} height="3" fill={schatten(f)} />
    </g>
  )
}

/** Verschiebt ein Wahrzeichen nach rechts, damit links das Haltestellenschild Platz hat. */
export const nachRechts = (bild: ReactNode, dx: number) => <g transform={`translate(${dx} 0)`}>{bild}</g>

export { P }
