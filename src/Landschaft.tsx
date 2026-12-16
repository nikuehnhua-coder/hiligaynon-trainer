// Kleine Bilder am Straßenrand der Jeepney-Route: Wahrzeichen der Orte und Alltags-Deko.
// Flach und in den matten Farben des Jeepneys gezeichnet.
import type { CSSProperties, ReactNode } from 'react'

const C = {
  teal: '#1b7a7f',
  tealD: '#0b3d40',
  tealL: '#d7eeee',
  gelb: '#dfae3d',
  wein: '#9b2f3a',
  terra: '#b8653a',
  salbei: '#5f8a5e',
  blatt: '#3f6b47',
  blau: '#3b5b8c',
  wasser: '#9cc3c4',
  creme: '#fffdf8',
  sand: '#efe4cf',
  stein: '#e6dac2',
  steinD: '#c9b996',
  ocker: '#d9b77a',
  dunkel: '#1f2a2b',
  holz: '#8a5a3b',
  rose: '#c97a8a',
}

const Boden = ({ breit = 34 }: { breit?: number }) => (
  <ellipse cx="40" cy="60" rx={breit} ry="3.5" fill="#e3d8c3" />
)

const Kreuz = ({ x, y, f = C.tealD }: { x: number; y: number; f?: string }) => (
  <path d={`M${x} ${y}v6M${x - 2} ${y + 2}h4`} stroke={f} strokeWidth="1.3" strokeLinecap="round" />
)

const Palme = ({ x, y, h = 30, s = 1 }: { x: number; y: number; h?: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path
      d={`M0 0 Q3 ${-h / 2} 1 ${-h}`}
      stroke={C.holz}
      strokeWidth="2.6"
      fill="none"
      strokeLinecap="round"
    />
    <g transform={`translate(1 ${-h})`} fill={C.salbei}>
      <path d="M0 0 Q-9 -5 -15 2 Q-8 -1 0 1Z" />
      <path d="M0 0 Q9 -5 15 2 Q8 -1 0 1Z" />
      <path d="M0 0 Q-4 -9 -11 -9 Q-5 -5 0 0Z" fill={C.blatt} />
      <path d="M0 0 Q4 -9 11 -9 Q5 -5 0 0Z" fill={C.blatt} />
      <path d="M0 0 Q-2 6 -9 10 Q-4 4 0 0Z" />
      <circle cx="0" cy="1.5" r="1.8" fill={C.holz} />
    </g>
  </g>
)

const Dampf = ({ x, y }: { x: number; y: number }) => (
  <g stroke={C.steinD} strokeWidth="1.4" fill="none" strokeLinecap="round" className="dampf">
    <path d={`M${x} ${y} q-3 -4 0 -8 q3 -4 0 -8`} />
    <path d={`M${x + 7} ${y + 1} q-3 -4 0 -8 q3 -4 0 -8`} />
    <path d={`M${x + 14} ${y} q-3 -4 0 -8 q3 -4 0 -8`} />
  </g>
)

const Wellen = ({ y, f = C.wasser }: { y: number; f?: string }) => (
  <g>
    <path d={`M4 ${y} h72 v${62 - y} H4z`} fill={f} opacity="0.55" />
    <path
      d={`M6 ${y + 4} q4 -3 8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0`}
      stroke={C.creme}
      strokeWidth="1.3"
      fill="none"
    />
  </g>
)

/* ------------------------------------------------------------------ */
/* Wahrzeichen (viewBox 0 0 80 64)                                      */
/* ------------------------------------------------------------------ */

const WAHRZEICHEN: Record<string, { name: string; bild: ReactNode }> = {
  Jaro: {
    name: 'Jaro Cathedral',
    bild: (
      <>
        <Boden />
        {/* freistehender Glockenturm */}
        <path d="M9 58V22h13v36z" fill={C.stein} />
        <path d="M9 34h13M9 46h13" stroke={C.steinD} strokeWidth="1.2" />
        <path d="M8 22l7.5-11 7.5 11z" fill={C.wein} />
        <rect x="13" y="26" width="5" height="6" rx="2.5" fill={C.tealD} />
        <rect x="13" y="38" width="5" height="6" rx="2.5" fill={C.tealD} />
        <Kreuz x={15.5} y={5} />
        {/* Kathedrale */}
        <path d="M28 58V32h44v26z" fill={C.creme} stroke={C.steinD} strokeWidth="1" />
        <path d="M26 33l24-15 24 15z" fill={C.wein} />
        <path d="M44 58V45a6 6 0 0 1 12 0v13z" fill={C.tealD} />
        <circle cx="50" cy="28" r="3.2" fill={C.gelb} />
        <rect x="33" y="40" width="5" height="9" rx="2.5" fill={C.teal} />
        <rect x="62" y="40" width="5" height="9" rx="2.5" fill={C.teal} />
        <Kreuz x={50} y={11} />
      </>
    ),
  },
  Molo: {
    name: 'Pancit Molo',
    bild: (
      <>
        <Boden />
        {/* gotische Kirche mit zwei Spitztürmen */}
        <path d="M14 58V26h8v32zM44 58V26h8v32z" fill={C.creme} stroke={C.steinD} strokeWidth="1" />
        <path d="M13 26l5-16 5 16zM43 26l5-16 5 16z" fill={C.wein} />
        <path d="M22 58V36h22v22z" fill={C.stein} />
        <path d="M21 37l12-9 12 9z" fill={C.wein} />
        <path d="M29 58v-9a4 4 0 0 1 8 0v9z" fill={C.tealD} />
        <path d="M17 33v6M48 33v6" stroke={C.tealD} strokeWidth="2.4" strokeLinecap="round" />
        {/* Schüssel Pancit Molo */}
        <path d="M50 46h28a14 12 0 0 1-28 0z" fill={C.teal} />
        <path d="M52 52h24" stroke={C.tealL} strokeWidth="1.4" />
        <ellipse cx="64" cy="46" rx="14" ry="3" fill={C.gelb} />
        <circle cx="59" cy="45.5" r="2.6" fill={C.creme} />
        <circle cx="66" cy="45" r="2.6" fill={C.creme} />
        <circle cx="70" cy="46.5" r="1" fill={C.salbei} />
        <circle cx="62" cy="47" r="1" fill={C.salbei} />
        <Dampf x={57} y={39} />
      </>
    ),
  },
  'La Paz': {
    name: 'La Paz Batchoy',
    bild: (
      <>
        <Boden breit={30} />
        <path d="M12 34h56a28 22 0 0 1-56 0z" fill={C.terra} />
        <path d="M17 46h46" stroke={C.creme} strokeWidth="1.6" strokeDasharray="4 3" />
        <ellipse cx="40" cy="34" rx="28" ry="5.5" fill={C.gelb} />
        <path
          d="M18 33q4-3 8 0t8 0t8 0t8 0t8 0t6 0"
          stroke="#f1d38a"
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
        />
        <ellipse cx="33" cy="32" rx="5" ry="3" fill={C.creme} />
        <circle cx="33" cy="32" r="1.8" fill={C.gelb} stroke={C.terra} strokeWidth="0.6" />
        <path d="M43 30l5-2 4 3-4 2z" fill={C.holz} />
        <path d="M48 33l4-1.5 3 2-3 1.6z" fill="#c38a5c" />
        <circle cx="26" cy="34" r="1.1" fill={C.salbei} />
        <circle cx="54" cy="35" r="1.1" fill={C.salbei} />
        <circle cx="40" cy="35" r="1.1" fill={C.salbei} />
        <Dampf x={31} y={24} />
      </>
    ),
  },
  Mandurriao: {
    name: 'Esplanade',
    bild: (
      <>
        <Wellen y={44} />
        <path d="M4 44h72" stroke={C.steinD} strokeWidth="2" />
        <path
          d="M6 37h70M10 37v7M22 37v7M34 37v7M46 37v7M58 37v7M70 37v7"
          stroke={C.tealD}
          strokeWidth="1.3"
        />
        <Palme x={18} y={37} h={28} />
        <Palme x={62} y={37} h={24} s={0.9} />
        <path d="M40 37V14" stroke={C.tealD} strokeWidth="1.8" />
        <path d="M36 14h8l-1.5-4h-5z" fill={C.tealD} />
        <circle cx="40" cy="16" r="2" fill={C.gelb} />
      </>
    ),
  },
  Arevalo: {
    name: 'Blumen von Arevalo',
    bild: (
      <>
        <Boden />
        <path d="M18 44h44l-5 15H23z" fill={C.holz} />
        <path d="M20 49h40M22 54h36" stroke="#a87650" strokeWidth="1.4" />
        {[
          [24, 34, C.wein],
          [34, 28, C.gelb],
          [46, 30, C.rose],
          [56, 35, C.wein],
          [40, 38, C.creme],
          [29, 40, C.rose],
          [51, 41, C.gelb],
        ].map(([x, y, f], i) => (
          <g key={i}>
            <path d={`M${x} ${y} L${40} 46`} stroke={C.blatt} strokeWidth="1.2" />
            {[0, 72, 144, 216, 288].map((w) => (
              <circle
                key={w}
                cx={(x as number) + 3.2 * Math.cos((w * Math.PI) / 180)}
                cy={(y as number) + 3.2 * Math.sin((w * Math.PI) / 180)}
                r="2.6"
                fill={f as string}
              />
            ))}
            <circle cx={x as number} cy={y as number} r="1.6" fill={f === C.gelb ? C.terra : C.gelb} />
          </g>
        ))}
        <path d="M16 44q6-6 10 0M54 44q6-6 10 0" fill={C.salbei} />
      </>
    ),
  },
  Lapuz: {
    name: 'Hafen',
    bild: (
      <>
        <Wellen y={46} />
        {/* Kran */}
        <path d="M64 46V12M64 12H44M64 18l-8-6M58 12v10" stroke={C.gelb} strokeWidth="2.2" fill="none" />
        <rect x="56" y="22" width="5" height="4" fill={C.tealD} />
        {/* Schiff */}
        <path d="M8 40h50l-6 9H13z" fill={C.wein} />
        <path d="M8 40h50" stroke={C.creme} strokeWidth="1.4" />
        <rect x="16" y="29" width="22" height="11" rx="1.5" fill={C.creme} />
        <rect x="20" y="23" width="12" height="6" rx="1" fill={C.creme} />
        <path d="M19 33h3M25 33h3M31 33h3" stroke={C.teal} strokeWidth="2.2" />
        <rect x="40" y="33" width="8" height="7" fill={C.blau} />
        <rect x="48" y="35" width="7" height="5" fill={C.teal} />
        <path d="M26 23v-5" stroke={C.dunkel} strokeWidth="2.4" />
      </>
    ),
  },
  'City Proper': {
    name: 'Calle Real',
    bild: (
      <>
        <Boden breit={36} />
        {[
          [5, 22, C.creme],
          [28, 16, C.ocker],
          [53, 24, C.tealL],
        ].map(([x, top, f], i) => (
          <g key={i}>
            <path
              d={`M${x} 58V${top}h23v${58 - (top as number)}z`}
              fill={f as string}
              stroke={C.steinD}
              strokeWidth="0.8"
            />
            <path d={`M${(x as number) - 1} ${top}h25`} stroke={C.wein} strokeWidth="2.4" />
            <path
              d={`M${(x as number) + 3} ${(top as number) + 7}h17`}
              stroke={C.tealD}
              strokeWidth="1"
              strokeDasharray="2 1.5"
            />
            {[4, 10, 16].map((dx) => (
              <rect
                key={dx}
                x={(x as number) + dx}
                y={(top as number) + 9}
                width="3.5"
                height="7"
                rx="1.75"
                fill={C.teal}
              />
            ))}
            {[3, 9.5, 16].map((dx) => (
              <path key={dx} d={`M${(x as number) + dx} 58v-8a2.2 2.2 0 0 1 4.4 0v8z`} fill={C.tealD} />
            ))}
          </g>
        ))}
      </>
    ),
  },
  Pavia: {
    name: 'Reisfelder',
    bild: (
      <>
        <path d="M2 40h76l-4 20H6z" fill="#cfe0b8" />
        <path d="M6 46h68M5 52h70" stroke={C.wasser} strokeWidth="2" />
        {[10, 18, 26, 34, 42, 50, 58, 66].map((x) =>
          [41, 47, 53].map((y) => (
            <path
              key={`${x}-${y}`}
              d={`M${x + (y % 2) * 3} ${y + 3}l-1.5-4M${x + (y % 2) * 3} ${y + 3}l1.5-4M${x + (y % 2) * 3} ${y + 3}v-4.5`}
              stroke={C.salbei}
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          )),
        )}
        {/* Salakot-Hut am Feldrand */}
        <path d="M50 30l9-6 9 6z" fill={C.gelb} />
        <path d="M52 30h14" stroke={C.holz} strokeWidth="1" />
        <Palme x={16} y={40} h={26} s={0.9} />
      </>
    ),
  },
  'Santa Barbara': {
    name: 'Kirche & Golfplatz',
    bild: (
      <>
        <path d="M30 58q20-14 48 0z" fill="#b9d39f" />
        <path d="M60 50V24" stroke={C.dunkel} strokeWidth="1.3" />
        <path d="M60 24l11 4-11 4z" fill={C.wein} />
        <circle cx="54" cy="52" r="1.4" fill={C.creme} />
        <Boden breit={22} />
        <path d="M6 58V30h30v28z" fill={C.ocker} />
        <path d="M4 31l17-12 17 12z" fill={C.terra} />
        <path d="M17 58v-9a4 4 0 0 1 8 0v9z" fill={C.tealD} />
        <circle cx="21" cy="38" r="2.4" fill={C.creme} />
        <Kreuz x={21} y={12} />
      </>
    ),
  },
  Cabatuan: {
    name: 'Tinu-om',
    bild: (
      <>
        <Boden breit={30} />
        <ellipse cx="40" cy="54" rx="30" ry="5" fill={C.creme} stroke={C.steinD} strokeWidth="1" />
        {[
          [26, 1],
          [52, -1],
        ].map(([x, d]) => (
          <g key={x} transform={`translate(${x} 0) rotate(${d * 6} 0 44)`}>
            <path d="M-12 52q-2-16 12-22q14 6 12 22z" fill={C.salbei} />
            <path d="M0 30v22" stroke={C.blatt} strokeWidth="1.4" />
            <path d="M-7 40l7 3 7-3M-9 47l9 3 9-3" stroke={C.blatt} strokeWidth="0.9" fill="none" />
            <path d="M-11 44h22" stroke={C.holz} strokeWidth="1.6" />
            <path d="M0 30q-2-5 2-7" stroke={C.salbei} strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
        ))}
        <Dampf x={33} y={22} />
      </>
    ),
  },
  Passi: {
    name: 'Zuckerrohr',
    bild: (
      <>
        <Boden />
        <path d="M56 58V22h7v36z" fill={C.steinD} />
        <path d="M55 22h9" stroke={C.wein} strokeWidth="2.4" />
        <circle cx="62" cy="15" r="4" fill={C.stein} />
        <circle cx="68" cy="10" r="5" fill={C.stein} />
        <path d="M44 58V40h22v18z" fill={C.stein} />
        <path d="M44 40l11-6 11 6z" fill={C.terra} />
        {[10, 17, 24, 31, 38].map((x, i) => (
          <g key={x}>
            <path
              d={`M${x} 58V${20 + (i % 2) * 6}`}
              stroke={i % 2 ? C.salbei : '#8aa35a'}
              strokeWidth="2.4"
            />
            <path d={`M${x - 1} 40h2M${x - 1} 48h2M${x - 1} 32h2`} stroke={C.blatt} strokeWidth="1" />
            <path
              d={`M${x} ${22 + (i % 2) * 6}q-8 2 -11 8M${x} ${26 + (i % 2) * 6}q8 0 10 7`}
              stroke={C.blatt}
              strokeWidth="1.6"
              fill="none"
            />
          </g>
        ))}
      </>
    ),
  },
  Oton: {
    name: 'Goldmaske von Oton',
    bild: (
      <>
        <Boden breit={22} />
        <path d="M24 12h32v8q0 30-16 36q-16-6-16-36z" fill={C.gelb} />
        <path d="M24 12h32v8q0 30-16 36q-16-6-16-36z" fill="none" stroke={C.terra} strokeWidth="1.2" />
        <path d="M29 26q4-3 8 0q-4 3-8 0zM43 26q4-3 8 0q-4 3-8 0z" fill={C.terra} />
        <path d="M37 32q3 9 6 0" stroke={C.terra} strokeWidth="1.2" fill="#e9c66a" />
        <path d="M33 43q7 4 14 0" stroke={C.terra} strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d="M28 16h24" stroke="#f2d78f" strokeWidth="1.4" />
        <circle cx="26" cy="22" r="1.2" fill={C.terra} />
        <circle cx="54" cy="22" r="1.2" fill={C.terra} />
      </>
    ),
  },
  Tigbauan: {
    name: 'Fischerei',
    bild: (
      <>
        <Wellen y={40} />
        {[
          [26, 30, C.blau, 1],
          [54, 22, C.terra, -1],
          [42, 48, C.teal, 1],
        ].map(([x, y, f, d], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${d} 1)`}>
            <path d="M-11 0q8-8 18 0q-10 8-18 0z" fill={f as string} />
            <path d="M7 0l6-5v10z" fill={f as string} />
            <circle cx="-6" cy="-1" r="1.2" fill={C.creme} />
            <path d="M-1 -4q2 4 0 8" stroke={C.creme} strokeWidth="0.9" fill="none" />
          </g>
        ))}
      </>
    ),
  },
  Guimbal: {
    name: 'Strand & Bangka',
    bild: (
      <>
        <path d="M4 50h72v10H4z" fill={C.sand} />
        <path d="M4 42h72v8H4z" fill={C.wasser} opacity="0.6" />
        <path d="M14 46h60" stroke={C.creme} strokeWidth="1.2" strokeDasharray="6 4" />
        {/* Auslegerboot */}
        <path d="M22 44h34l-5 6H27z" fill={C.creme} stroke={C.tealD} strokeWidth="0.8" />
        <path d="M23 46h32" stroke={C.wein} strokeWidth="1.4" />
        <path d="M18 51h42" stroke={C.holz} strokeWidth="1.4" />
        <path d="M30 44l-2 7M48 44l2 7" stroke={C.holz} strokeWidth="1" />
        <path d="M39 44V22" stroke={C.holz} strokeWidth="1.4" />
        <path d="M39 23l12 17H39z" fill={C.gelb} />
        <Palme x={68} y={52} h={30} s={0.9} />
      </>
    ),
  },
  'Miag-ao': {
    name: 'Miag-ao Church',
    bild: (
      <>
        <Boden breit={36} />
        <path d="M4 58V20h14v38z" fill={C.ocker} />
        <path d="M6 20V14h10v6M8 14v-4h6v4" fill={C.ocker} />
        <path d="M62 58V28h14v30z" fill={C.ocker} />
        <path d="M64 28v-5h10v5" fill={C.ocker} />
        <path d="M18 58V30h44v28z" fill="#e3c68f" />
        <path d="M16 31l24-13 24 13z" fill={C.ocker} />
        <path d="M34 58v-11a6 6 0 0 1 12 0v11z" fill={C.tealD} />
        {/* Kokospalme als Relief */}
        <path d="M40 41V27" stroke={C.holz} strokeWidth="1.6" />
        <path
          d="M40 27q-6-2-9 2M40 27q6-2 9 2M40 27q-3-4-7-4M40 27q3-4 7-4"
          stroke={C.salbei}
          strokeWidth="1.6"
          fill="none"
        />
        <rect x="9" y="26" width="4" height="6" rx="2" fill={C.tealD} />
        <rect x="9" y="38" width="4" height="6" rx="2" fill={C.tealD} />
        <rect x="67" y="34" width="4" height="6" rx="2" fill={C.tealD} />
        <Kreuz x={40} y={11} />
      </>
    ),
  },
  'San Joaquin': {
    name: 'Campo Santo',
    bild: (
      <>
        <path d="M14 58V52h52v6zM18 52v-4h44v4z" fill={C.stein} />
        <path d="M24 48V24h32v24z" fill={C.creme} stroke={C.steinD} strokeWidth="1" />
        <path d="M24 24q16-16 32 0z" fill={C.creme} stroke={C.steinD} strokeWidth="1" />
        <path d="M22 24h36" stroke={C.ocker} strokeWidth="2.2" />
        <path d="M35 48v-10a5 5 0 0 1 10 0v10z" fill={C.tealD} />
        <circle cx="40" cy="18" r="2.4" fill={C.ocker} />
        <path d="M28 30v10M52 30v10" stroke={C.ocker} strokeWidth="2" />
        <Kreuz x={40} y={4} />
        <Kreuz x={10} y={46} f={C.steinD} />
        <Kreuz x={70} y={46} f={C.steinD} />
      </>
    ),
  },
  Jordan: {
    name: 'Guimaras-Mangos',
    bild: (
      <>
        <Boden breit={30} />
        <ellipse cx="40" cy="55" rx="28" ry="5" fill={C.holz} />
        <ellipse cx="40" cy="53.5" rx="25" ry="3.5" fill="#a87650" />
        {[
          [28, 46, -20],
          [50, 46, 15],
          [39, 38, -5],
        ].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
            <path d="M-11 0q0-9 10-9q12 0 11 8q-1 8-11 8q-10 0-10-7z" fill={C.gelb} />
            <path
              d="M-11 0q0-9 10-9q12 0 11 8q-1 8-11 8q-10 0-10-7z"
              fill="none"
              stroke="#c98d2a"
              strokeWidth="0.9"
            />
            <path d="M6 -6q3 1 3 4" stroke="#f3d58a" strokeWidth="1.4" fill="none" strokeLinecap="round" />
            <path d="M-10 -3q-3-3-1-6q3 1 2 5z" fill={C.salbei} />
          </g>
        ))}
      </>
    ),
  },
  Buenavista: {
    name: 'Roca Encantada',
    bild: (
      <>
        <Wellen y={46} />
        <path d="M14 50q2-14 12-18q12-4 22 0q12 4 16 18z" fill={C.steinD} />
        <path d="M22 44q6-6 12-4M44 42q6 0 10 6" stroke="#b09f7c" strokeWidth="1.2" fill="none" />
        <path d="M30 34V22h20v12z" fill={C.creme} stroke={C.steinD} strokeWidth="0.8" />
        <path d="M28 23l12-8 12 8z" fill={C.wein} />
        <rect x="34" y="26" width="4" height="5" fill={C.teal} />
        <rect x="42" y="26" width="4" height="5" fill={C.teal} />
        <Palme x={58} y={40} h={18} s={0.8} />
      </>
    ),
  },
  'Nueva Valencia': {
    name: 'Guisi-Leuchtturm',
    bild: (
      <>
        <path d="M4 50q20-10 40-6t32 6v10H4z" fill="#c8d9b0" />
        <path d="M32 50V18h14v32z" fill={C.stein} />
        <path d="M32 30h14M32 40h14" stroke={C.steinD} strokeWidth="1.2" />
        <path d="M30 18h18l-2-6H32z" fill={C.wein} />
        <path d="M35 12h8v-5h-8z" fill={C.gelb} />
        <path d="M33 7l6-4 6 4z" fill={C.tealD} />
        <path d="M46 10l18-6v12z" fill={C.gelb} opacity="0.35" />
        <path d="M37 50v-6a2 2 0 0 1 4 0v6z" fill={C.tealD} />
      </>
    ),
  },
  Bacolod: {
    name: 'MassKara',
    bild: (
      <>
        <Boden breit={20} />
        {[C.wein, C.gelb, C.teal, C.blau, C.terra, C.gelb, C.wein].map((f, i) => (
          <path
            key={i}
            d="M0 0q-4-14 0-24q4 10 0 24z"
            fill={f}
            transform={`translate(40 26) rotate(${-54 + i * 18})`}
          />
        ))}
        <circle cx="40" cy="36" r="17" fill={C.creme} stroke={C.gelb} strokeWidth="2.4" />
        <path
          d="M29 32q4-5 8 0M43 32q4-5 8 0"
          stroke={C.tealD}
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M30 40q10 10 20 0q-10 4-20 0z" fill={C.wein} />
        <circle cx="27" cy="38" r="2.4" fill={C.rose} />
        <circle cx="53" cy="38" r="2.4" fill={C.rose} />
        <path d="M24 27l3 2M56 27l-3 2" stroke={C.teal} strokeWidth="1.6" strokeLinecap="round" />
      </>
    ),
  },
  Talisay: {
    name: 'The Ruins',
    bild: (
      <>
        <path d="M4 58q36-8 72 0z" fill="#b9d39f" />
        <path d="M10 56V24h60v32z" fill={C.stein} />
        <path d="M8 24h64v-4H8z" fill={C.steinD} />
        <path
          d="M14 56V44a5 5 0 0 1 10 0v12zM35 56V44a5 5 0 0 1 10 0v12zM56 56V44a5 5 0 0 1 10 0v12z"
          fill="#f5efe2"
        />
        <path
          d="M14 38V30a5 5 0 0 1 10 0v8zM35 38V30a5 5 0 0 1 10 0v8zM56 38V30a5 5 0 0 1 10 0v8z"
          fill="#f5efe2"
        />
        <path d="M10 41h60" stroke={C.steinD} strokeWidth="1.6" />
        <path d="M66 24q4 8 2 16" stroke={C.salbei} strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M12 24q-2 10 2 14" stroke={C.salbei} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </>
    ),
  },
  Silay: {
    name: 'Ahnenhäuser',
    bild: (
      <>
        <Boden />
        <path d="M10 58V42h60v16z" fill={C.stein} />
        <path
          d="M18 58v-8a3 3 0 0 1 6 0v8zM37 58v-8a3 3 0 0 1 6 0v8zM56 58v-8a3 3 0 0 1 6 0v8z"
          fill={C.tealD}
        />
        <path d="M6 42V26h68v16z" fill={C.holz} />
        {[10, 23, 36, 49, 62].map((x) => (
          <g key={x}>
            <rect x={x} y="29" width="10" height="10" fill="#f3ead6" />
            <path d={`M${x} 34h10M${x + 5} 29v10`} stroke={C.holz} strokeWidth="0.6" />
          </g>
        ))}
        <path d="M2 27l38-14 38 14z" fill={C.wein} />
        <path d="M6 42h68" stroke={C.dunkel} strokeWidth="1" />
      </>
    ),
  },
  Victorias: {
    name: 'Zuckermühle',
    bild: (
      <>
        <Boden />
        <path d="M14 58V36h40v22z" fill={C.stein} />
        <path d="M14 36l10-6 10 6 10-6 10 6z" fill={C.terra} />
        <path d="M20 44h6v6h-6zM32 44h6v6h-6zM44 44h6v6h-6z" fill={C.teal} />
        <path d="M56 58V14h7v44z" fill={C.steinD} />
        <path d="M55 14h9" stroke={C.wein} strokeWidth="2.4" />
        <circle cx="62" cy="8" r="4" fill={C.stein} />
        <circle cx="70" cy="5" r="3" fill={C.stein} />
        {[6, 70].map((x) => (
          <g key={x}>
            <path d={`M${x} 58V34`} stroke="#8aa35a" strokeWidth="2.2" />
            <path d={`M${x} 36q-6 2-8 7M${x} 38q6 0 8 6`} stroke={C.blatt} strokeWidth="1.4" fill="none" />
          </g>
        ))}
      </>
    ),
  },
}

export function Wahrzeichen({
  ort,
  className = '',
  style,
}: {
  ort: string
  className?: string
  style?: CSSProperties
}) {
  const w = WAHRZEICHEN[ort]
  if (!w) return null // lieber nichts als ein erfundenes Wahrzeichen
  return (
    <figure className={`wahrzeichen ${className}`} style={style}>
      <svg viewBox="0 0 80 64" aria-hidden="true">
        {w.bild}
      </svg>
      <figcaption>{w.name}</figcaption>
    </figure>
  )
}

/* ------------------------------------------------------------------ */
/* Deko am Straßenrand (viewBox 0 0 64 48)                              */
/* ------------------------------------------------------------------ */

const DEKO: ReactNode[] = [
  // Palmen
  <>
    <ellipse cx="32" cy="45" rx="22" ry="2.5" fill="#e3d8c3" />
    <Palme x={24} y={45} h={34} />
    <Palme x={42} y={45} h={24} s={0.85} />
  </>,
  // Sari-sari-Laden
  <>
    <ellipse cx="32" cy="45" rx="26" ry="2.5" fill="#e3d8c3" />
    <path d="M12 45V22h40v23z" fill={C.creme} stroke={C.steinD} strokeWidth="0.8" />
    <path d="M10 22h44l-3-8H13z" fill={C.teal} />
    <path d="M10 22h44" stroke={C.gelb} strokeWidth="2" />
    <path d="M16 26h32v9H16z" fill={C.tealD} />
    <path d="M16 30h32" stroke={C.gelb} strokeWidth="0.8" strokeDasharray="1.5 1.5" />
    <path d="M14 35h36v3H14z" fill={C.holz} />
    {[18, 24, 30, 36, 42].map((x, i) => (
      <rect
        key={x}
        x={x}
        y="27.5"
        width="3"
        height="2"
        fill={[C.wein, C.gelb, C.creme, C.terra, C.blau][i]}
      />
    ))}
    <path
      d="M14 18q3 3 6 0q3 3 6 0q3 3 6 0q3 3 6 0q3 3 6 0q3 3 6 0"
      stroke={C.creme}
      strokeWidth="1"
      fill="none"
    />
  </>,
  // Tricycle
  <>
    <ellipse cx="32" cy="45" rx="24" ry="2.5" fill="#e3d8c3" />
    <path d="M10 22h24v16H10z" fill={C.wein} />
    <path d="M8 22q14-8 28 0z" fill={C.tealD} />
    <path d="M13 25h8v7h-8z" fill={C.tealL} />
    <path d="M34 34h14l4-6h-6" stroke={C.dunkel} strokeWidth="2" fill="none" strokeLinejoin="round" />
    <path d="M36 32h10v4H36z" fill={C.blau} />
    <path d="M10 37h26" stroke={C.gelb} strokeWidth="1.6" />
    {[16, 50].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy="40" r="5" fill={C.dunkel} />
        <circle cx={cx} cy="40" r="1.8" fill="#c9c9c9" />
      </g>
    ))}
  </>,
  // Banane
  <>
    <ellipse cx="32" cy="45" rx="16" ry="2.5" fill="#e3d8c3" />
    <path d="M32 45V20" stroke="#8aa35a" strokeWidth="3" />
    <path d="M32 22q-14-6-20 6q10-6 20-2z" fill={C.salbei} />
    <path d="M32 22q14-8 22 2q-10-4-22 2z" fill={C.blatt} />
    <path d="M32 24q-6-14 4-20q-2 10-2 18z" fill={C.salbei} />
    <path d="M32 30q12-2 16 10q-8-8-16-6z" fill={C.salbei} />
    <path d="M30 26q2 6 0 10q-3-2-3-6z" fill={C.gelb} />
    <circle cx="29" cy="37" r="1.8" fill={C.wein} />
  </>,
  // Wasserbüffel
  <>
    <ellipse cx="32" cy="45" rx="24" ry="2.5" fill="#e3d8c3" />
    <path d="M14 26q2-4 10-4h16q8 0 8 8v6H16q-4 0-4-6z" fill="#6f6a64" />
    <path d="M18 36v8M24 36v8M38 36v8M44 36v8" stroke="#5c5751" strokeWidth="3" strokeLinecap="round" />
    <path d="M48 26q6-2 8 4q-2 6-8 4z" fill="#6f6a64" />
    <path
      d="M50 25q-4-6 2-8M54 25q6-4 4-9"
      stroke={C.stein}
      strokeWidth="2"
      fill="none"
      strokeLinecap="round"
    />
    <circle cx="53" cy="29" r="0.9" fill={C.creme} />
    <path d="M12 27q-3 4-1 9" stroke="#6f6a64" strokeWidth="1.4" fill="none" />
    <path d="M30 22q2-4 6-2" stroke={C.creme} strokeWidth="0" />
    <circle cx="30" cy="20" r="2" fill={C.creme} />
    <path d="M28 19l-3-1M30 18v-2" stroke={C.creme} strokeWidth="0.8" />
  </>,
  // Nipa-Hütte
  <>
    <ellipse cx="32" cy="45" rx="24" ry="2.5" fill="#e3d8c3" />
    <path d="M16 45V32M48 45V32M26 45V34M38 45V34" stroke={C.holz} strokeWidth="1.8" />
    <path d="M14 32h36V22H14z" fill="#d3b27a" />
    <path d="M18 26h28M18 29h28" stroke="#b9955c" strokeWidth="0.7" />
    <path d="M27 24h8v8h-8z" fill={C.holz} />
    <path d="M8 23L32 8l24 15z" fill="#c9a160" />
    <path d="M12 20h40M18 15h28" stroke="#b08a4c" strokeWidth="0.8" />
    <path d="M38 45l6-8" stroke={C.holz} strokeWidth="1.4" />
  </>,
  // Mangobaum
  <>
    <ellipse cx="32" cy="45" rx="18" ry="2.5" fill="#e3d8c3" />
    <path d="M32 45V28M32 34l-5-5M32 32l6-5" stroke={C.holz} strokeWidth="3" strokeLinecap="round" />
    <circle cx="22" cy="20" r="10" fill={C.salbei} />
    <circle cx="42" cy="20" r="10" fill={C.salbei} />
    <circle cx="32" cy="13" r="11" fill={C.blatt} />
    <circle cx="32" cy="24" r="9" fill={C.blatt} />
    {[
      [22, 24],
      [38, 16],
      [44, 25],
      [28, 10],
    ].map(([x, y]) => (
      <ellipse key={x} cx={x} cy={y} rx="2" ry="2.8" fill={C.gelb} />
    ))}
  </>,
  // Bougainvillea
  <>
    <ellipse cx="32" cy="45" rx="20" ry="2.5" fill="#e3d8c3" />
    <path d="M14 45q0-20 18-22q18 2 18 22z" fill={C.salbei} />
    {[
      [20, 34],
      [26, 28],
      [34, 26],
      [41, 30],
      [45, 38],
      [30, 36],
      [38, 40],
      [22, 41],
    ].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r="3" fill={i % 3 === 0 ? C.wein : C.rose} />
    ))}
  </>,
]

export function Deko({ nummer, style }: { nummer: number; style?: CSSProperties }) {
  return (
    <svg className="deko" viewBox="0 0 64 48" aria-hidden="true" style={style}>
      {DEKO[nummer % DEKO.length]}
    </svg>
  )
}
