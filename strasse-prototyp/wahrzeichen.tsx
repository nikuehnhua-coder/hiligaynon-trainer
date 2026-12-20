// Wahrzeichen der Orte für die Seitenansicht. Jedes steht mit seinem Fußpunkt (Mitte) auf y = 0.
// Neue Orte kommen hier als weiterer Eintrag dazu; die Szene muss dafür nicht umgebaut werden.
import type { ReactNode } from 'react'
import { Schule } from './gebaeude'
import { Block, Bogen, F, Kreuz, Schatten, Streifen } from './figuren'

export interface WahrzeichenBild {
  name: string
  links: number // Ausdehnung nach links und rechts, damit die Deko Abstand hält
  rechts: number
  bild: ReactNode
}

/** Jaro: freistehender Glockenturm auf der Plaza und die Kathedrale mit der Candelaria auf dem Balkon. */
function JaroKathedrale() {
  // Glockenturm links, drei Geschosse aus Ziegel
  const tx = 112
  const geschosse = [
    { b: 44, h: 68 },
    { b: 36, h: 52 },
    { b: 28, h: 40 },
  ]
  let y = 0
  const turm = geschosse.map((g, i) => {
    const oben = y - g.h
    const teil = (
      <g key={i}>
        <Block x={tx - g.b / 2} y={oben} b={g.b} h={g.h} t={5} f={F.ziegel} s={F.ziegelS} />
        {/* Gesims */}
        <rect x={tx - g.b / 2 - 3} y={oben - 3} width={g.b + 6} height="4" fill={F.ziegelD} />
        {/* Ziegelfugen */}
        {[0.3, 0.62].map((k) => (
          <path
            key={k}
            d={`M${tx - g.b / 2 + 2} ${oben + g.h * k}h${g.b * 0.22}M${tx + g.b / 2 - 2 - g.b * 0.22} ${oben + g.h * k + 5}h${g.b * 0.22}`}
            stroke={F.ziegelS}
            strokeWidth="1"
            strokeLinecap="round"
          />
        ))}
        <Bogen
          x={tx - g.b * 0.18}
          y={oben + g.h * 0.22}
          b={g.b * 0.36}
          h={i === 0 ? g.h * 0.78 : g.h * 0.58}
          f={F.trim}
        />
      </g>
    )
    y = oben - 3
    return teil
  })
  // Kuppel mit Kreuz
  const kuppel = (
    <g>
      <path d={`M${tx - 13} ${y}c0-12 6-18 13-18s13 6 13 18z`} fill={F.dach} />
      <path d={`M${tx + 2} ${y - 17.6}c6 1 11 7 11 17.6h-6c0-8-2-14-5-17.6z`} fill={F.dachS} />
      <Kreuz x={tx} y={y - 18} />
    </g>
  )

  // Kathedrale rechts
  const k0 = -64
  const kb = 128
  const kh = 96
  const mitte = k0 + kb / 2
  return (
    <g>
      <Schatten b={240} x={34} d={0.08} />
      {turm}
      {kuppel}

      {/* Dach des Kirchenschiffs hinter der Fassade */}
      <path d={`M${k0 + 8} ${-kh}L${mitte + 10} ${-kh - 44}L${k0 + kb + 18} ${-kh + 2}z`} fill={F.dachS} />
      <Block x={k0} y={-kh} b={kb} h={kh} t={12} f={F.wand} s={F.wandS} />
      {/* Giebel */}
      <path d={`M${k0 - 4} ${-kh}L${mitte} ${-kh - 46}L${k0 + kb + 4} ${-kh}z`} fill={F.dach} />
      <path d={`M${k0 + 6} ${-kh - 2}L${mitte} ${-kh - 38}L${k0 + kb - 6} ${-kh - 2}z`} fill={F.wand} />
      <Streifen x={k0 - 4} y={-kh} b={kb + 8} d={1.2} />
      {/* Rosette */}
      <circle cx={mitte} cy={-kh - 17} r="9.5" fill={F.trim} />
      <circle cx={mitte} cy={-kh - 17} r="7.5" fill={F.glas} />
      <path
        d={`M${mitte - 7.5} ${-kh - 17}h15M${mitte} ${-kh - 24.5}v15M${mitte - 5.3} ${-kh - 22.3}l10.6 10.6M${mitte + 5.3} ${-kh - 22.3}l-10.6 10.6`}
        stroke={F.trim}
        strokeWidth="0.9"
      />
      <Kreuz x={mitte} y={-kh - 46} g={1.15} />
      {/* Zierknäufe auf den Giebelecken */}
      {[k0 - 1, k0 + kb + 1].map((x) => (
        <g key={x}>
          <rect x={x - 3} y={-kh - 9} width="6" height="9" fill={F.wandS} />
          <circle cx={x} cy={-kh - 11} r="3.6" fill={F.wandS} />
        </g>
      ))}
      {/* Pilaster */}
      {[k0 + 4, k0 + 34, k0 + kb - 40, k0 + kb - 10].map((x) => (
        <rect key={x} x={x} y={-kh + 5} width="6" height={kh - 5} fill="#f2ead8" />
      ))}
      {/* Seitenfenster */}
      <Bogen x={k0 + 16} y={-kh + 22} b={12} h={26} />
      <Bogen x={k0 + kb - 28} y={-kh + 22} b={12} h={26} />
      <Bogen x={k0 + 16} y={-34} b={12} h={20} />
      <Bogen x={k0 + kb - 28} y={-34} b={12} h={20} />
      {/* Balkon mit der Candelaria */}
      <Bogen x={mitte - 11} y={-kh + 12} b={22} h={30} f={F.glas} />
      <path d={`M${mitte - 4.5} ${-kh + 40}l1.5-14a3 3 0 0 1 6 0l1.5 14z`} fill={F.wand} />
      <circle cx={mitte} cy={-kh + 23} r="3.2" fill={F.wand} />
      <path d={`M${mitte - 3.4} ${-kh + 20.4}l1.2-3 2.2 2 2.2-2 1.2 3z`} fill={F.gelb} />
      <path d={`M${mitte + 4.6} ${-kh + 32}v-6`} stroke={F.gelb} strokeWidth="1.4" strokeLinecap="round" />
      <rect x={mitte - 18} y={-kh + 42} width="36" height="3.4" fill={F.wandS} />
      {Array.from({ length: 7 }, (_, i) => (
        <path key={i} d={`M${mitte - 15 + i * 5} ${-kh + 45.4}v7`} stroke={F.steinS} strokeWidth="1.4" />
      ))}
      <rect x={mitte - 18} y={-kh + 52} width="36" height="3" fill={F.wandS} />
      {/* Hauptportal */}
      <Bogen x={mitte - 13} y={-38} b={26} h={38} f={F.trim} />
      <path d={`M${mitte} -26v26`} stroke="#174a4d" strokeWidth="1.2" />
      {/* Stufen */}
      <rect x={mitte - 22} y="-3" width="44" height="3" fill={F.steinS} />
    </g>
  )
}

/** Gotischer Spitzbogen (Fenster, Portal). */
const Spitzbogen = ({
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

/** Molo: gotische Kirche St. Anne mit zwei spitzen Türmen. */
function MoloKirche() {
  const sh = 84 // Höhe des Mittelschiffs bis zur Traufe
  const turmB = 30
  const turmH = 122
  const turm = (tx: number, rechts: boolean) => (
    <g>
      <Block x={tx - turmB / 2} y={-turmH} b={turmB} h={turmH} t={rechts ? 6 : 0} f={F.wand} s={F.wandS} />
      {/* Strebepfeiler und Gesimse */}
      <rect x={tx - turmB / 2 - 2} y={-turmH} width="4" height={turmH} fill="#f2ead8" />
      {[-44, -84].map((y) => (
        <rect key={y} x={tx - turmB / 2 - 3} y={y} width={turmB + 6} height="3.4" fill={F.wandS} />
      ))}
      <Spitzbogen x={tx - 5} y={-turmH + 14} b={10} h={24} f={F.trim} />
      <Spitzbogen x={tx - 4} y={-76} b={8} h={22} />
      <Spitzbogen x={tx - 4} y={-36} b={8} h={20} />
      {/* Fialen an den Ecken */}
      {[tx - turmB / 2, tx + turmB / 2].map((x) => (
        <path key={x} d={`M${x - 3} ${-turmH}l3 -12 3 12z`} fill={F.wandS} />
      ))}
      {/* Spitzhelm */}
      <path
        d={`M${tx - turmB / 2 + 1} ${-turmH}L${tx} ${-turmH - 64}L${tx + turmB / 2 - 1} ${-turmH}z`}
        fill={F.dach}
      />
      <path d={`M${tx} ${-turmH - 64}L${tx + turmB / 2 - 1} ${-turmH}H${tx + 3}z`} fill={F.dachS} />
      <path d={`M${tx - turmB / 2 + 1} ${-turmH}H${tx + turmB / 2 - 1}`} stroke={F.gelb} strokeWidth="2" />
      <Kreuz x={tx} y={-turmH - 63} g={0.9} />
    </g>
  )
  return (
    <g>
      <Schatten b={200} x={6} d={0.08} />
      {/* Dach des Langhauses */}
      <path d={`M-36 ${-sh}L4 ${-sh - 40}L52 ${-sh + 2}z`} fill={F.dachS} />
      <Block x={-40} y={-sh} b={80} h={sh} t={0} f={F.wand} s={F.wandS} />
      {/* Ziergiebel mit Krabben */}
      <path d={`M-42 ${-sh}L0 ${-sh - 44}L42 ${-sh}z`} fill={F.wand} />
      <path
        d={`M-42 ${-sh}L0 ${-sh - 44}L42 ${-sh}`}
        stroke={F.wandS}
        strokeWidth="3"
        fill="none"
        strokeLinejoin="round"
      />
      {[0.25, 0.5, 0.75].map((k) => (
        <g key={k}>
          <circle cx={-42 + 42 * k} cy={-sh - 44 * k - 3} r="2.4" fill={F.wandS} />
          <circle cx={42 - 42 * k} cy={-sh - 44 * k - 3} r="2.4" fill={F.wandS} />
        </g>
      ))}
      <Streifen x={-42} y={-sh} b={84} d={1.1} />
      {/* Rosette */}
      <circle cx="0" cy={-sh - 16} r="10" fill={F.trim} />
      <circle cx="0" cy={-sh - 16} r="8" fill={F.glas} />
      {[0, 45, 90, 135].map((w) => (
        <path
          key={w}
          d={`M-8 ${-sh - 16}h16`}
          stroke={F.trim}
          strokeWidth="0.9"
          transform={`rotate(${w} 0 ${-sh - 16})`}
        />
      ))}
      <Kreuz x={0} y={-sh - 44} />
      {/* Fassade: Lanzettfenster und Spitzbogenportal */}
      <Spitzbogen x={-30} y={-sh + 14} b={10} h={30} />
      <Spitzbogen x={20} y={-sh + 14} b={10} h={30} />
      <Spitzbogen x={-8} y={-sh + 10} b={16} h={22} />
      <rect x="-40" y={-sh + 50} width="80" height="3" fill={F.wandS} />
      <Spitzbogen x={-14} y={-42} b={28} h={42} f={F.trim} />
      <Spitzbogen x={-10} y={-38} b={20} h={38} f="#174a4d" />
      <path d="M0 -30v30" stroke={F.trim} strokeWidth="1.2" />
      <Spitzbogen x={-33} y={-30} b={9} h={20} />
      <Spitzbogen x={24} y={-30} b={9} h={20} />
      <rect x="-24" y="-3" width="48" height="3" fill={F.steinS} />
      {turm(-55, false)}
      {turm(55, true)}
    </g>
  )
}

export const WAHRZEICHEN: Record<string, WahrzeichenBild> = {
  Jaro: { name: 'Jaro Cathedral', links: -68, rechts: 140, bild: <JaroKathedrale /> },
  Molo: { name: 'Molo Church', links: -72, rechts: 76, bild: <MoloKirche /> },
  Eskwelahan: { name: 'Schule', links: -96, rechts: 140, bild: <Schule b={180} /> },
}
