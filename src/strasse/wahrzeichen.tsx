// Wahrzeichen der Orte für die Seitenansicht. Jedes steht mit seinem Fußpunkt (Mitte) auf y = 0.
// Neue Orte kommen hier als weiterer Eintrag dazu; die Szene muss dafür nicht umgebaut werden.
import type { ReactNode } from 'react'
import { Bambus, Schule } from './gebaeude'
import { Block, Carabao, F, Kreuz, NipaHuette, Person, Schatten, Streifen } from './figuren'
import { WAHRZEICHEN_LINIE1 } from './wz-linie1'
import { WAHRZEICHEN_LINIE2 } from './wz-linie2'
import { WAHRZEICHEN_LINIE3 } from './wz-linie3'
import { WAHRZEICHEN_LINIE4 } from './wz-linie4'
import { WAHRZEICHEN_LINIE5 } from './wz-linie5'
import type { PatinaBereich } from './abnutzung'
import { Nische, Pilaster, SpitzNische, Ziegel } from './wz-teile'
import { licht, tief } from './farben'

export interface WahrzeichenBild {
  name: string
  links: number // Ausdehnung nach links und rechts, damit die Deko Abstand hält
  rechts: number
  bild: ReactNode
  /** Patina (nur Bauwerke): true = von links bis rechts, 280 hoch; sonst eigener Bereich.
   *  Ohne Angabe bleibt das Bild unverändert (Natur, Boote, Märkte). */
  patina?: PatinaBereich | true
  /** Eigene gealterte Fassung des Bilds (statt Patina-Überzug), z. B. für Hütten aus Nipa. */
  alt?: ReactNode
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
        <Block x={tx - g.b / 2} y={oben} b={g.b} h={g.h} t={5} f={F.ziegel} />
        <Ziegel
          x={tx - g.b / 2}
          y={oben}
          b={g.b}
          h={g.h}
          f={F.ziegel}
          saat={31 + i * 7}
          dichte={0.7}
          sockel={i === 0 ? 3 : 0}
        />
        {/* Gesims: Licht oben, Schattenfuge darunter */}
        <rect x={tx - g.b / 2 - 3} y={oben - 3} width={g.b + 6} height="3" fill={licht(F.ziegel)} />
        <rect x={tx - g.b / 2 - 3} y={oben} width={g.b + 6} height="1.4" fill={F.ziegelD} />
        <Nische
          x={tx - g.b * 0.18}
          y={oben + g.h * 0.22}
          b={g.b * 0.36}
          h={i === 0 ? g.h * 0.78 : g.h * 0.58}
          wand={F.ziegel}
          innen={F.trim}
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
      <Block x={k0} y={-kh} b={kb} h={kh} t={12} f={F.wand} />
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
      {[k0 + 3, k0 + 33, k0 + kb - 41, k0 + kb - 11].map((x) => (
        <Pilaster key={x} x={x} y={-kh + 5} b={7} h={kh - 13} f={F.wand} />
      ))}
      {/* Geschossgesims */}
      <rect x={k0 - 2} y={-kh + 52} width={kb + 4} height="2.6" fill={licht(F.wand)} />
      <rect x={k0 - 2} y={-kh + 54.6} width={kb + 4} height="1.2" fill={tief(F.wand)} />
      {/* Seitenfenster als Nischen */}
      <Nische x={k0 + 16} y={-kh + 22} b={12} h={26} wand={F.wand} />
      <Nische x={k0 + kb - 28} y={-kh + 22} b={12} h={26} wand={F.wand} />
      <Nische x={k0 + 16} y={-34} b={12} h={20} wand={F.wand} />
      <Nische x={k0 + kb - 28} y={-34} b={12} h={20} wand={F.wand} />
      {/* Sockel aus Stein */}
      <rect x={k0} y={-8} width={kb} height="8" fill={F.stein} />
      <Ziegel x={k0} y={-8} b={kb} h={8} f={F.stein} saat={5} art="stein" dichte={1.2} />
      <rect x={k0} y={-9.2} width={kb} height="1.2" fill={licht(F.stein)} />
      {/* Balkon mit der Candelaria */}
      <Nische x={mitte - 11} y={-kh + 12} b={22} h={30} wand={F.wand} rahmen={licht(F.wand)} />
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
      <Nische x={mitte - 13} y={-38} b={26} h={38} wand={F.wand} innen={F.trim} rahmen={licht(F.wand)} />
      <path d={`M${mitte} -24v24`} stroke="#174a4d" strokeWidth="1.2" />
      {/* Stufen */}
      <rect x={mitte - 22} y="-3" width="44" height="3" fill={F.steinS} />
    </g>
  )
}

/** Molo: gotische Kirche St. Anne mit zwei spitzen Türmen. */
function MoloKirche() {
  const sh = 84 // Höhe des Mittelschiffs bis zur Traufe
  const turmB = 30
  const turmH = 122
  const turm = (tx: number, rechts: boolean) => (
    <g>
      <Block x={tx - turmB / 2} y={-turmH} b={turmB} h={turmH} t={rechts ? 6 : 0} f={F.wand} />
      {/* Strebepfeiler und Gesimse */}
      <Ziegel
        x={tx - turmB / 2}
        y={-turmH}
        b={turmB}
        h={turmH}
        f={F.wand}
        saat={rechts ? 11 : 3}
        art="stein"
        dichte={0.55}
      />
      {/* Strebepfeiler: rechte Kante im Licht, linke im Schatten */}
      <rect x={tx - turmB / 2 - 2} y={-turmH} width="4" height={turmH} fill="#f2ead8" />
      <rect x={tx - turmB / 2 - 2} y={-turmH} width="1.2" height={turmH} fill={tief(F.wand)} opacity="0.5" />
      {[-44, -84].map((y) => (
        <g key={y}>
          <rect x={tx - turmB / 2 - 3} y={y} width={turmB + 6} height="2.6" fill={licht(F.wand)} />
          <rect x={tx - turmB / 2 - 3} y={y + 2.6} width={turmB + 6} height="1.4" fill={tief(F.wand)} />
        </g>
      ))}
      <SpitzNische x={tx - 5} y={-turmH + 14} b={10} h={24} wand={F.wand} innen={F.trim} />
      <SpitzNische x={tx - 4} y={-76} b={8} h={22} wand={F.wand} />
      <SpitzNische x={tx - 4} y={-36} b={8} h={20} wand={F.wand} />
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
      <Block x={-40} y={-sh} b={80} h={sh} t={0} f={F.wand} />
      <Ziegel x={-40} y={-sh} b={80} h={sh} f={F.wand} saat={7} art="stein" dichte={0.5} />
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
      <SpitzNische x={-30} y={-sh + 14} b={10} h={30} wand={F.wand} />
      <SpitzNische x={20} y={-sh + 14} b={10} h={30} wand={F.wand} />
      <SpitzNische x={-8} y={-sh + 10} b={16} h={22} wand={F.wand} />
      <rect x="-41" y={-sh + 50} width="82" height="2.6" fill={licht(F.wand)} />
      <rect x="-41" y={-sh + 52.6} width="82" height="1.4" fill={tief(F.wand)} />
      <SpitzNische x={-13} y={-41} b={26} h={41} wand={F.wand} innen="#174a4d" rahmen={licht(F.wand)} />
      <path d="M0 -28v28" stroke={F.trim} strokeWidth="1.2" />
      <SpitzNische x={-33} y={-30} b={9} h={20} wand={F.wand} />
      <SpitzNische x={24} y={-30} b={9} h={20} wand={F.wand} />
      <rect x="-24" y="-3" width="48" height="3" fill={F.steinS} />
      {turm(-55, false)}
      {turm(55, true)}
    </g>
  )
}

/** Blumenstand: Tisch mit Eimern voller Schnittblumen und Kränzen, Plane darüber. */
function Blumenstand({ x, saat }: { x: number; saat: number }) {
  const farben = [F.rose, '#e8d35c', '#f6f1e4', '#d9534f', '#b57ac9', '#f0a35e']
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M-20 -34v34M20 -34v34" stroke={F.holzS} strokeWidth="1.6" />
      <path d="M-24 -32l4 -8h40l4 8z" fill={saat % 2 ? F.teal : F.rose} />
      <path d="M-24 -32h48" stroke="#f6f1e4" strokeWidth="1" />
      <rect x="-18" y="-14" width="36" height="3" fill={F.holz} />
      {Array.from({ length: 5 }, (_, i) => (
        <g key={i}>
          {[0, 1, 2].map((k) => (
            <circle
              key={k}
              cx={-15 + i * 7.4 + (k - 1) * 2.4}
              cy={-18 - (k % 2) * 2}
              r="2.2"
              fill={farben[(i + k + saat) % 6]}
            />
          ))}
          <path d={`M${-17.6 + i * 7.4} -14l0.8 -2h4.4l0.8 2z`} fill="#5b9fc7" />
        </g>
      ))}
      <circle cx="-10" cy="-26" r="4.4" fill="none" stroke={F.blatt} strokeWidth="2" />
      <circle cx="10" cy="-26" r="4.4" fill="none" stroke={F.blatt} strokeWidth="2" />
      <circle cx="-10" cy="-30.4" r="1.4" fill={farben[saat % 6]} />
      <circle cx="10" cy="-30.4" r="1.4" fill={farben[(saat + 3) % 6]} />
      <path d="M-16 -11v11M16 -11v11" stroke={F.holzS} strokeWidth="1.4" />
    </g>
  )
}

/** Arevalo: Pfarrkirche mit Glockenturm über dem Portal (frei gestaltet), davor Blumenstände. */
function ArevaloKirche() {
  const b = 116
  const h = 104
  return (
    <g>
      <Schatten b={b * 1.6} d={0.08} />
      {/* Kirchenschiff dahinter */}
      <path d={`M${-b / 2 + 4} ${-h + 10}L0 ${-h - 30}L${b / 2 + 14} ${-h + 12}z`} fill={F.dachS} />
      <Block x={-b / 2} y={-h} b={b} h={h} t={8} f={F.wand} />
      <path d={`M${-b / 2 - 3} ${-h + 1}L0 ${-h - 26}L${b / 2 + 3} ${-h + 1}z`} fill={F.wand} />
      <path
        d={`M${-b / 2 - 3} ${-h + 1}L0 ${-h - 26}L${b / 2 + 3} ${-h + 1}`}
        stroke={F.wandS}
        strokeWidth="3"
        fill="none"
        strokeLinejoin="round"
      />
      <Streifen x={-b / 2} y={-h + 2} b={b} d={1} />
      {/* Pilaster und Fenster */}
      {[-b / 2 + 3, -b / 6 - 1, b / 6 - 6, b / 2 - 10].map((x) => (
        <Pilaster key={x} x={x} y={-h + 6} b={7} h={h - 14} f={F.wand} />
      ))}
      <rect x={-b / 2 - 2} y={-48} width={b + 4} height="2.6" fill={licht(F.wand)} />
      <rect x={-b / 2 - 2} y={-45.4} width={b + 4} height="1.2" fill={tief(F.wand)} />
      <Nische x={-b / 2 + 16} y={-h + 26} b={14} h={34} wand={F.wand} />
      <Nische x={b / 2 - 30} y={-h + 26} b={14} h={34} wand={F.wand} />
      <Nische x={-b / 2 + 16} y={-34} b={14} h={22} wand={F.wand} />
      <Nische x={b / 2 - 30} y={-34} b={14} h={22} wand={F.wand} />
      {/* Sockel */}
      <rect x={-b / 2} y={-7} width={b} height="7" fill={F.stein} />
      <Ziegel x={-b / 2} y={-7} b={b} h={7} f={F.stein} saat={9} art="stein" dichte={1.2} />
      <rect x={-b / 2} y={-8.2} width={b} height="1.2" fill={licht(F.stein)} />
      {/* Glockenturm über dem Portal */}
      <Block x={-17} y={-h - 82} b={34} h={82} t={6} f={F.wand} />
      <rect x="-17" y={-h - 82} width="2.4" height="82" fill={tief(F.wand)} opacity="0.35" />
      {[-h - 30, -h - 82].map((y) => (
        <g key={y}>
          <rect x="-20" y={y} width="40" height="3" fill={licht(F.wand)} />
          <rect x="-20" y={y + 3} width="40" height="1.4" fill={tief(F.wand)} />
        </g>
      ))}
      <Nische x={-9} y={-h - 72} b={18} h={30} wand={F.wand} innen={F.trim} />
      <path d={`M-4 ${-h - 52}a4 4 0 0 1 8 0v3h-8z`} fill={F.gelb} />
      <path d={`M-20 ${-h - 82}L0 ${-h - 112}L20 ${-h - 82}z`} fill={F.teal} />
      <path d={`M0 ${-h - 112}L20 ${-h - 82}h-8z`} fill={F.tealS} />
      <Kreuz x={0} y={-h - 111} />
      <circle cx="0" cy={-h - 12} r="9" fill={F.trim} />
      <circle cx="0" cy={-h - 12} r="7" fill={F.glas} />
      {/* Portal mit Stufen */}
      <Nische x={-13} y={-52} b={26} h={52} wand={F.wand} innen={F.holzS} rahmen={licht(F.wand)} />
      <path d="M0 -36v36" stroke={F.holz} strokeWidth="1" />
      <rect x="-26" y="-4" width="52" height="4" fill={F.steinS} />
      <Blumenstand x={-b / 2 - 30} saat={1} />
      <Blumenstand x={b / 2 + 34} saat={2} />
      <Person x={-b / 2 - 8} f={F.gelb} hose={F.trim} />
      <Person x={b / 2 + 12} f={F.blau} hose={F.trim} />
    </g>
  )
}

/** Mambusao: großes Bahay Kubo auf Pfählen vor einem Bambushain, daneben ein Carabao. */
function Bambushain({ alt = false }: { alt?: boolean }) {
  return (
    <g>
      <g transform="translate(-70 -2)">
        <Bambus h={200} b={64} saat={1} />
      </g>
      <g transform="translate(76 -2)">
        <Bambus h={222} b={70} saat={4} />
      </g>
      <g transform="translate(-4 -4)">
        <Bambus h={176} b={56} saat={7} />
      </g>
      <g transform="translate(0 0) scale(1.35)">
        <NipaHuette b={84} alt={alt} />
      </g>
      <g transform="translate(-92 0)">
        <Carabao b={46} />
      </g>
      <Person x={64} f={F.gelb} hose={F.trim} />
    </g>
  )
}

/** Vergrößert ein Wahrzeichen, damit es neben den Häusern klar das größte Gebäude ist. */
const gross = (bild: ReactNode, k: number) => <g transform={`scale(${k})`}>{bild}</g>

export const WAHRZEICHEN: Record<string, WahrzeichenBild> = {
  Jaro: {
    name: 'Jaro Cathedral',
    links: -68 * 1.2,
    rechts: 140 * 1.2,
    bild: gross(<JaroKathedrale />, 1.2),
    patina: {
      von: -66 * 1.2,
      bis: 140 * 1.2,
      oben: -232,
      // Candelaria im Balkonfenster bleibt sauber
      frei: [{ x: -14, y: -102, b: 28, h: 38 }],
    },
  },
  Molo: {
    name: 'Molo Church',
    links: -72 * 1.2,
    rechts: 76 * 1.2,
    bild: gross(<MoloKirche />, 1.2),
    patina: true,
  },
  Eskwelahan: {
    name: 'Schule',
    links: -96 * 1.1,
    rechts: 140 * 1.1,
    bild: gross(<Schule b={180} />, 1.1),
    patina: true,
  },
  Arevalo: {
    name: 'Blumen von Arevalo',
    links: -110,
    rechts: 116,
    bild: <ArevaloKirche />,
    patina: { von: -62, bis: 66, oben: -220 },
  },
  Mambusao: {
    name: 'Bambushain',
    links: -120,
    rechts: 128,
    bild: <Bambushain />,
    alt: <Bambushain alt />,
  },
  ...WAHRZEICHEN_LINIE1,
  ...WAHRZEICHEN_LINIE2,
  ...WAHRZEICHEN_LINIE3,
  ...WAHRZEICHEN_LINIE4,
  ...WAHRZEICHEN_LINIE5,
}
