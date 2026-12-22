// Wahrzeichen der Linie 1 (Iloilo City), die noch fehlten. Motive wie im alten Lernpfad
// (src/Landschaft.tsx), hier groß in der Seitenansicht.
import { licht, mische, P, schatten, tief } from './farben'
import { Block, Bogen, F, Laterne, Palme, Person, Schatten, Streifen } from './figuren'
import { Schrift } from './gebaeude'
import {
  Container,
  Dampf,
  Gesims,
  Hallendach,
  nachRechts,
  Nische,
  RechteckNische,
  Wasser,
  Ziegel,
} from './wz-teile'

/** Dunkle Öffnung eines Marktstands mit Theke, Schüsseln und Lampe. */
function Stand({ x, b, schuesseln }: { x: number; b: number; schuesseln: boolean }) {
  return (
    <g>
      <Bogen x={x} y={-46} b={b} h={46} f="#2f5558" />
      <path d={`M${x + b / 2} -40v6`} stroke="#e8dcc0" strokeWidth="0.8" />
      <circle cx={x + b / 2} cy={-32} r="2.4" fill="#f6e7b8" />
      <rect x={x + 2} y={-16} width={b - 4} height="16" fill={F.holz} />
      <rect x={x + 2} y={-16} width={b - 4} height="3" fill={licht(F.holz)} />
      {schuesseln &&
        [0.3, 0.7].map((k) => (
          <g key={k}>
            <path d={`M${x + b * k - 5} -17a5 4 0 0 0 10 0z`} fill="#f6f1e4" />
            <path d={`M${x + b * k - 5} -17h10`} stroke={F.gelb} strokeWidth="1.2" />
          </g>
        ))}
    </g>
  )
}

/** La Paz: alte Markthalle mit Batchoy-Ständen; über dem Eingang eine große Batchoy-Schüssel. */
function LaPazMarkt() {
  const b = 236
  const h = 92
  const x = -b / 2
  const wand = P.creme.grund
  const dach = P.petrol.grund
  return (
    <g>
      <Schatten b={b * 1.05} d={0.08} />
      <Hallendach x={x} y={-h} b={b} h={28} f={dach} />
      <Block x={x} y={-h} b={b} h={h} t={9} f={wand} />
      {/* Obergeschoss mit Lamellenfenstern */}
      {Array.from({ length: 8 }, (_, i) => {
        const fx = x + 10 + i * 28
        if (fx > -44 && fx < 40) return null
        return (
          <g key={i}>
            <rect x={fx} y={-h + 10} width="18" height="24" fill={F.teal} />
            {[0, 1, 2, 3, 4].map((k) => (
              <path key={k} d={`M${fx} ${-h + 13 + k * 4.6}h18`} stroke={licht(F.teal)} strokeWidth="1.4" />
            ))}
          </g>
        )
      })}
      <Gesims x={x - 3} y={-54} b={b + 6} f={wand} d={3.4} />
      <Streifen x={x} y={-49} b={b} d={0.9} />
      {/* Erdgeschoss: offene Bögen mit Ständen */}
      {[0, 1, 2, 5, 6, 7].map((i) => (
        <Stand key={i} x={x + 6 + i * 28.6} b={22} schuesseln={i === 1 || i === 6} />
      ))}
      <Dampf x={x + 6 + 28.6 + 6} y={-24} g={0.8} />
      {/* Eingangsbau in der Mitte mit geschwungenem Giebel */}
      <Block x={-38} y={-124} b={76} h={124} t={8} f={P.ocker.licht} />
      <path d="M-40 -124c10 0 12-16 22-18c4-10 32-10 36 0c10 2 12 18 22 18z" fill={P.ocker.licht} />
      <path
        d="M-40 -124c10 0 12-16 22-18c4-10 32-10 36 0c10 2 12 18 22 18"
        fill="none"
        stroke={schatten(P.ocker.licht)}
        strokeWidth="2.4"
      />
      {/* große Batchoy-Schüssel als Schild */}
      <circle cx="0" cy="-110" r="15" fill={F.trim} />
      <path d="M-11 -112a11 9 0 0 0 22 0z" fill="#f6f1e4" />
      <path d="M-11 -112h22" stroke={F.gelb} strokeWidth="2.4" />
      <path d="M-7 -113.5q2-2 4 0t4 0t4 0" stroke="#f4dc9c" strokeWidth="1.2" fill="none" />
      <Dampf x={-4} y={-118} g={0.6} />
      <rect x="-34" y="-92" width="68" height="14" fill={F.dach} />
      <Schrift x={0} y={-85} b={64} text="LA PAZ MARKET" f="#f6f1e4" g={8} />
      <Gesims x={-40} y={-76} b={80} f={P.ocker.licht} d={3} />
      {[-30, 18].map((fx) => (
        <Bogen key={fx} x={fx} y={-70} b={12} h={18} />
      ))}
      <Bogen x={-18} y={-50} b={36} h={50} f={F.trim} />
      <Bogen x={-14} y={-46} b={28} h={46} f="#2f5558" />
      <circle cx="0" cy="-30" r="2.6" fill="#f6e7b8" />
      <rect x="-46" y="-4" width="92" height="4" fill={F.steinS} />
      {/* Gäste */}
      <Person x={-8} f={F.rose} hose={F.trim} />
      <Person x={x + 70} f={F.blau} hose={F.trim} />
      <Person x={-x - 54} f={F.gelb} hose={F.blauS} />
      <Person x={-x - 40} f={P.gruen.licht} hose={F.trim} sitzt />
    </g>
  )
}

/** Mandurriao: Esplanade am Fluss mit Pergola, Laternen und Palmen; drüben die neuen Hochhäuser. */
function Esplanade() {
  const glas = mische(P.blau.licht, '#e2f5f0', 0.45)
  const turm = (x: number, b: number, h: number, f: string, k: number) => (
    <g>
      <Block x={x} y={-30 - h} b={b} h={h} t={8} f={f} />
      {Array.from({ length: Math.floor(h / 12) }, (_, i) => (
        <path key={i} d={`M${x + 3} ${-36 - h + 12 + i * 12}h${b - 6}`} stroke={licht(f)} strokeWidth="2" />
      ))}
      {Array.from({ length: k }, (_, i) => (
        <path
          key={i}
          d={`M${x + ((i + 1) * b) / (k + 1)} ${-30 - h}v${h}`}
          stroke={schatten(f)}
          strokeWidth="0.8"
        />
      ))}
      <rect x={x - 2} y={-34 - h} width={b + 4} height="5" fill={schatten(f)} />
    </g>
  )
  return (
    <g>
      {turm(-118, 54, 170, glas, 3)}
      {turm(-52, 40, 128, mische(P.creme.grund, '#e2f5f0', 0.3), 2)}
      {turm(10, 60, 196, mische(P.petrol.licht, '#e2f5f0', 0.45), 4)}
      {turm(82, 44, 142, mische(P.ocker.licht, '#e2f5f0', 0.45), 2)}
      {/* Fluss */}
      <Wasser x={-140} y={-34} b={280} h={16} />
      {/* Promenade */}
      <rect x="-140" y="-18" width="280" height="18" fill="#e8dcc0" />
      <rect x="-140" y="-18" width="280" height="3" fill="#cfc1a2" />
      {Array.from({ length: 18 }, (_, i) => (
        <path key={i} d={`M${-136 + i * 16} -15v-14`} stroke={F.trim} strokeWidth="1.4" />
      ))}
      <path d="M-140 -29h280M-140 -21h280" stroke={F.trim} strokeWidth="1.6" />
      {/* Pergola */}
      <g>
        {[-46, -16, 16, 46].map((px) => (
          <g key={px}>
            <rect x={px - 3} y="-84" width="6" height="84" fill={P.creme.grund} />
            <rect x={px + 1} y="-84" width="2" height="84" fill={licht(P.creme.grund)} />
          </g>
        ))}
        <rect x="-56" y="-90" width="112" height="7" fill={F.holz} />
        <rect x="-56" y="-90" width="112" height="2" fill={licht(F.holz)} />
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={-54 + i * 9.6} y="-96" width="4" height="7" fill={F.holzS} />
        ))}
        {/* Bougainvillea über der Pergola */}
        {[-44, -26, -6, 14, 34, 50].map((px, i) => (
          <g key={px}>
            <circle cx={px} cy={-98 - (i % 2) * 3} r={7 + (i % 3)} fill={F.blatt} />
            <circle cx={px + 3} cy={-101 - (i % 2) * 3} r="3.4" fill={F.rose} />
            <circle cx={px - 3} cy={-95} r="2.4" fill={P.rot.licht} />
          </g>
        ))}
      </g>
      {[-92, 70].map((px) => (
        <g key={px} transform={`translate(${px} -2)`}>
          <Laterne h={62} />
        </g>
      ))}
      <g transform="translate(96 -4)">
        <Palme h={92} neig={-8} />
      </g>
      <g transform="translate(132 -4)">
        <Palme h={118} neig={8} />
      </g>
      <Person x={-72} f={F.rose} hose={F.trim} />
      <Person x={-62} f={F.gelb} hose={F.blauS} />
      <Person x={72} f={F.blau} hose={F.trim} />
    </g>
  )
}

/** Lapuz: Hafen mit Lagerhalle, Containerkran, gestapelten Containern und Frachter. */
function Hafen() {
  const kran = P.ocker.grund
  return (
    <g>
      <Schatten b={290} d={0.08} />
      {/* Frachter am Kai, hinter der Halle */}
      <path d="M-118 -58v-30h130l14 30z" fill={P.rot.grund} />
      <rect x="-118" y="-92" width="144" height="6" fill="#f6f1e4" />
      <Block x={-126} y={-138} b={46} h={46} t={6} f="#f6f1e4" />
      {[0, 1, 2].map((r) =>
        [0, 1, 2, 3].map((c) => (
          <rect key={`${r}${c}`} x={-122 + c * 10.4} y={-132 + r * 13} width="6.6" height="6" fill={F.glas} />
        )),
      )}
      <Block x={-114} y={-160} b={20} h={22} t={4} f={P.blau.grund} />
      <rect x="-114" y="-152" width="20" height="4" fill="#f6f1e4" />
      {[-64, -32].map((cx) => (
        <g key={cx}>
          <Container x={cx} y={-108} b={28} f={P.petrol.grund} />
          <Container x={cx} y={-124} b={28} f={cx < -40 ? P.terra.grund : P.ocker.grund} />
        </g>
      ))}
      {/* Lagerhalle */}
      <Hallendach x={-132} y={-60} b={156} h={18} f={P.blau.grund} />
      <Block x={-132} y={-60} b={156} h={60} t={8} f={P.creme.grund} />
      {[-120, -80, -40].map((dx) => (
        <g key={dx}>
          <rect x={dx} y="-40" width="30" height="40" fill={P.petrol.schatten} />
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d={`M${dx} ${-36 + i * 4.6}h30`} stroke={P.petrol.grund} strokeWidth="1.2" />
          ))}
        </g>
      ))}
      {/* Anker als Schild */}
      <circle cx="-4" cy="-48" r="9" fill={F.blau} />
      <path
        d="M-4 -53.5v10M-8 -51h8M-9.4 -46.6q1.4 4 5.4 4t5.4-4"
        stroke="#f6f1e4"
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="-4" cy="-55" r="1.6" fill="none" stroke="#f6f1e4" strokeWidth="1.2" />
      {/* Container am Kai */}
      <Container x={34} y={-16} b={40} f={P.rot.grund} />
      <Container x={34} y={-32} b={40} f={P.blau.grund} />
      <Container x={76} y={-16} b={40} f={P.gruen.grund} />
      <Container x={76} y={-32} b={40} f={P.terra.grund} />
      <Container x={76} y={-48} b={40} f={P.petrol.grund} />
      <Container x={118} y={-16} b={26} f={P.ocker.grund} />
      {/* Portalkran */}
      <g>
        {[28, 120].map((px) => (
          <g key={px}>
            <rect x={px} y="-176" width="7" height="176" fill={kran} />
            <rect x={px + 4.6} y="-176" width="2.4" height="176" fill={licht(kran)} />
          </g>
        ))}
        <path d="M35 -60L120 -150M35 -150L120 -60" stroke={schatten(kran)} strokeWidth="2.4" />
        <rect x="-40" y="-184" width="190" height="10" fill={kran} />
        <rect x="-40" y="-184" width="190" height="3" fill={licht(kran)} />
        <path d="M128 -184l-46 -28h-8v28" fill={schatten(kran)} />
        <path d="M78 -212v-6" stroke={F.trim} strokeWidth="2" />
        <rect x="52" y="-174" width="18" height="14" fill="#f6f1e4" />
        <rect x="55" y="-171" width="12" height="6" fill={F.glas} />
        <path d="M-10 -174v58" stroke={F.trim} strokeWidth="1.2" />
        <rect x="-16" y="-116" width="12" height="5" fill={F.trim} />
        <Container x={-22} y={-110} b={24} f={P.blau.licht} />
      </g>
      <Person x={-24} f={F.gelb} hose={F.blauS} />
      <Person x={16} f={P.ocker.licht} hose={F.trim} />
    </g>
  )
}

/** Ein Haus der Calle Real: Arkaden unten, Fenster mit Läden oben, Attika mit Balustern. */
function Altbau({
  x,
  b,
  h,
  f,
  krone,
}: {
  x: number
  b: number
  h: number
  f: string
  krone: 'giebel' | 'attika' | 'stufen'
}) {
  const s = schatten(f)
  const n = Math.round(b / 26)
  const fb = b / n
  return (
    <g>
      <Block x={x} y={-h} b={b} h={h} t={7} f={f} />
      {/* Krone */}
      {krone === 'giebel' && (
        <g>
          <path d={`M${x - 3} ${-h}L${x + b / 2} ${-h - 24}L${x + b + 3} ${-h}z`} fill={f} />
          <path
            d={`M${x - 3} ${-h}L${x + b / 2} ${-h - 24}L${x + b + 3} ${-h}`}
            fill="none"
            stroke={s}
            strokeWidth="2.4"
          />
          <circle cx={x + b / 2} cy={-h - 9} r="5" fill={F.glas} stroke={F.trim} strokeWidth="1.4" />
        </g>
      )}
      {krone === 'stufen' && (
        <g>
          <rect x={x + b * 0.25} y={-h - 14} width={b * 0.5} height="14" fill={f} />
          <rect x={x + b * 0.38} y={-h - 24} width={b * 0.24} height="10" fill={f} />
          <rect x={x + b * 0.25} y={-h - 14} width={b * 0.5} height="2.4" fill={s} />
        </g>
      )}
      <Gesims x={x - 3} y={-h - 1} b={b + 6} f={f} d={3.6} />
      {krone === 'attika' && (
        <g>
          {Array.from({ length: Math.floor(b / 7) }, (_, i) => (
            <rect key={i} x={x + 3 + i * 7} y={-h - 10} width="3" height="9" rx="1.2" fill={licht(f)} />
          ))}
          <rect x={x - 2} y={-h - 13} width={b + 4} height="3.4" fill={f} />
        </g>
      )}
      {/* Obergeschoss: hohe Fenster mit Läden und Balkongittern */}
      {Array.from({ length: n }, (_, i) => {
        const fx = x + i * fb + fb / 2
        return (
          <g key={i}>
            <Nische x={fx - 5} y={-h + 14} b={10} h={26} wand={f} />
            <rect x={fx - 9} y={-h + 18} width="4" height="22" fill={F.teal} />
            <rect x={fx + 5} y={-h + 18} width="4" height="22" fill={F.teal} />
            <rect x={fx - 8} y={-h + 36} width="16" height="1.6" fill={F.trim} />
            <path
              d={`M${fx - 6} ${-h + 37.6}v5M${fx - 2} ${-h + 37.6}v5M${fx + 2} ${-h + 37.6}v5M${fx + 6} ${-h + 37.6}v5`}
              stroke={F.trim}
              strokeWidth="0.9"
            />
            <rect x={fx - 8} y={-h + 42.4} width="16" height="1.6" fill={F.trim} />
          </g>
        )
      })}
      {h > 120 && (
        <g>
          <Gesims x={x} y={-h + 50} b={b} f={f} d={2.6} />
          {Array.from({ length: n }, (_, i) => (
            <RechteckNische key={i} x={x + i * fb + fb / 2 - 4} y={-h + 60} b={8} h={12} wand={f} />
          ))}
        </g>
      )}
      <Gesims x={x} y={-52} b={b} f={f} d={3.2} />
      <Streifen x={x} y={-47} b={b} d={0.8} />
      {/* Arkaden: Erdgeschoss aus Stein, Bögen als tiefe Nischen */}
      <rect x={x} y={-47} width={b} height="47" fill={mische(f, P.creme.schatten, 0.35)} />
      <Ziegel
        x={x}
        y={-47}
        b={b}
        h={47}
        f={mische(f, P.creme.schatten, 0.35)}
        saat={Math.round(x)}
        art="stein"
        dichte={0.9}
      />
      <rect x={x} y={-47} width={b} height="1.4" fill={tief(f)} opacity="0.5" />
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          <Nische
            x={x + i * fb + 3}
            y={-40}
            b={fb - 6}
            h={40}
            wand={mische(f, P.creme.schatten, 0.35)}
            innen="#2f5558"
          />
          <rect
            x={x + i * fb + 6}
            y="-14"
            width={fb - 12}
            height="14"
            fill={i % 2 ? '#e7d9b8' : F.glas}
            opacity="0.85"
          />
        </g>
      ))}
    </g>
  )
}

/** City Proper: drei Häuser der Calle Real, das mittlere am höchsten. */
function CalleReal() {
  return (
    <g>
      <Schatten b={260} d={0.08} />
      <Altbau x={-128} b={80} h={112} f={P.creme.grund} krone="attika" />
      <Altbau x={42} b={84} h={118} f={P.petrol.licht} krone="stufen" />
      <Altbau x={-48} b={90} h={150} f={P.ocker.licht} krone="giebel" />
      <Person x={-90} f={F.rose} hose={F.trim} />
      <Person x={-6} f={F.blau} hose={F.trim} />
      <Person x={66} f={F.gelb} hose={F.blauS} />
      <g transform="translate(-136 -2)">
        <Laterne h={58} />
      </g>
      <g transform="translate(134 -2)">
        <Laterne h={58} />
      </g>
    </g>
  )
}

export const WAHRZEICHEN_LINIE1 = {
  'La Paz': {
    name: 'La Paz Batchoy',
    links: -118,
    rechts: 136,
    bild: nachRechts(<LaPazMarkt />, 8),
    patina: true as const,
  },
  Mandurriao: {
    name: 'Esplanade',
    links: -116,
    rechts: 172,
    bild: nachRechts(<Esplanade />, 24),
    patina: true as const,
  },
  Lapuz: { name: 'Hafen', links: -100, rechts: 186, bild: nachRechts(<Hafen />, 34), patina: true as const },
  'City Proper': {
    name: 'Calle Real',
    links: -110,
    rechts: 162,
    bild: nachRechts(<CalleReal />, 26),
    patina: true as const,
  },
}
