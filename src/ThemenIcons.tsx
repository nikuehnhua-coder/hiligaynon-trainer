// Themen-Icons für die Haltestellen, im selben Stil wie Jeepney und Wahrzeichen:
// flache matte Flächen, schattige rechte Seite, gelb-weinrote Zierstreifen.
import type { ReactNode } from 'react'
import { F } from './Landschaft'

const HAUT = '#e0b088'
const HAUT_S = '#c48f66'

const Streifen = ({ x, y, b }: { x: number; y: number; b: number }) => (
  <g>
    <rect x={x} y={y} width={b} height="1.4" fill={F.gelb} />
    <rect x={x} y={y + 1.8} width={b} height="0.8" fill={F.dach} />
  </g>
)

const Figur = ({
  x,
  groesse,
  farbe,
  schatten,
}: {
  x: number
  groesse: number
  farbe: string
  schatten: string
}) => {
  const k = groesse
  return (
    <g transform={`translate(${x} ${34 - 22 * k}) scale(${k})`}>
      <path d="M-7 22v-6a7 7 0 0 1 14 0v6z" fill={farbe} />
      <path d="M0 9a7 7 0 0 1 7 7v6H2v-6a5 5 0 0 0-2-7z" fill={schatten} />
      <circle cx="0" cy="4" r="4.4" fill={HAUT} />
      <path d="M0-0.4a4.4 4.4 0 0 1 0 8.8a3 4.4 0 0 0 0-8.8z" fill={HAUT_S} />
    </g>
  )
}

const ICONS: Record<string, ReactNode> = {
  Begrüßung: (
    <>
      <path
        d="M9 9q-2.5 4 0 8M5.5 7q-3.5 6 0 12"
        stroke={F.teal}
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
      />
      <g transform="translate(-3 -3) scale(1.15) rotate(-14 22 24)">
        <rect x="13" y="8" width="4.4" height="15" rx="2.2" fill={HAUT} />
        <rect x="17.6" y="5.5" width="4.4" height="17" rx="2.2" fill={HAUT} />
        <rect x="22.2" y="6.5" width="4.4" height="16" rx="2.2" fill={HAUT} />
        <rect x="26.8" y="9.5" width="4.4" height="13" rx="2.2" fill={HAUT_S} />
        <rect x="13" y="17" width="18.2" height="13" rx="6" fill={HAUT} />
        <path d="M25 17h0.2a6 6 0 0 1 6 6v1a6 6 0 0 1-6 6H25z" fill={HAUT_S} />
        <rect x="7.5" y="18" width="4.4" height="11" rx="2.2" fill={HAUT} transform="rotate(-38 9.7 23.5)" />
        <rect x="14" y="29" width="16" height="6" rx="1" fill={F.teal} />
        <Streifen x={14} y={30.5} b={16} />
      </g>
    </>
  ),
  Grundwörter: (
    <>
      {[
        [5, 21, F.teal, F.tealS, '#3d9599', 'A', F.wand],
        [21, 23, F.gelb, F.gelbS, '#ecc463', 'B', F.trim],
        [12, 8, F.dach, F.dachS, '#b84a55', 'K', F.wand],
      ].map(([x, y, f, s, o, b, t]) => (
        <g key={b as string}>
          <path d={`M${(x as number) + 12} ${y}l4-2.4v12l-4 2.4z`} fill={s as string} />
          <path d={`M${x} ${y}l4-2.4h12l-4 2.4z`} fill={o as string} />
          <rect x={x as number} y={y as number} width="12" height="12" fill={f as string} />
          <text
            x={(x as number) + 6}
            y={(y as number) + 9.6}
            textAnchor="middle"
            fontSize="10"
            fontWeight="800"
            fontFamily="'Bricolage Grotesque Variable', sans-serif"
            fill={t as string}
          >
            {b}
          </text>
        </g>
      ))}
    </>
  ),
  Zahlen: (
    <>
      <ellipse cx="21" cy="22" rx="13.5" ry="13.5" fill={F.gelbS} />
      <circle cx="19.5" cy="20" r="13.5" fill={F.gelb} />
      <circle cx="19.5" cy="20" r="10" fill="none" stroke={F.gelbS} strokeWidth="1.2" />
      <path d="M11 13a11 11 0 0 1 6-4" stroke="#f1d38a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <text
        x="19.5"
        y="24.6"
        textAnchor="middle"
        fontSize="13"
        fontWeight="800"
        fontFamily="'Bricolage Grotesque Variable', sans-serif"
        fill={F.holzS}
      >
        ₱1
      </text>
    </>
  ),
  Essen: (
    <>
      <path d="M27 12l7-7" stroke={F.steinS} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M8 20q12-16 24 0z" fill="#fffdf6" />
      <path
        d="M13 15l1.5-.6M18 12l1.6.2M24 13l1.2.8M20 16l1.5-.4M27 17l1 .6"
        stroke={F.wandS}
        strokeWidth="1"
        strokeLinecap="round"
      />
      <ellipse cx="20" cy="20" rx="14" ry="3.2" fill={F.wandS} />
      <path d="M6 20a14 11 0 0 0 28 0z" fill={F.wand} />
      <path d="M24 30.4a14 11 0 0 0 10-10.4h-5a14 11 0 0 1-5 10.4z" fill={F.wandS} opacity="0.8" />
      <rect x="7" y="23" width="26" height="1.6" fill={F.teal} />
      <rect x="8" y="25.4" width="24" height="0.8" fill={F.dach} />
      <rect x="15" y="30.5" width="10" height="3" rx="1" fill={F.wandS} />
    </>
  ),
  Markt: (
    <>
      <path d="M13 13q2-9 7-9t7 9" stroke={F.holz} strokeWidth="2" fill="none" />
      <circle cx="16" cy="12" r="4" fill={F.dach} />
      <path d="M21 13q-1-6 3-9q1 5-1 9zM25 13q1-5 5-6q-1 4-3 6z" fill={F.blatt} />
      <path d="M8 13h24l-3 22H11z" fill={F.ocker} />
      <path d="M24 13h8l-3 22h-6z" fill={F.ockerS} />
      <path d="M9 18h22M10 23h21M10.5 28h20" stroke={F.ockerS} strokeWidth="0.8" strokeDasharray="2 1.6" />
      <rect x="9.3" y="20" width="21.5" height="1.8" fill={F.teal} />
      <rect x="9.5" y="22.3" width="21" height="0.9" fill={F.dach} />
    </>
  ),
  Wege: (
    <>
      <ellipse cx="20" cy="35" rx="9" ry="2.2" fill={F.grasS} />
      <rect x="18.5" y="6" width="3" height="29" fill={F.holz} />
      <rect x="20" y="6" width="1.5" height="29" fill={F.holzS} />
      <path d="M7 8h20l5 4.5-5 4.5H7z" fill={F.teal} />
      <Streifen x={9} y={13} b={18} />
      <path d="M33 19H13l-5 4.5 5 4.5h20z" fill={F.gelb} />
      <rect x="14" y="22.6" width="17" height="1.6" fill={F.gelbS} />
    </>
  ),
  Zeit: (
    <>
      <path d="M8 11l5-5M32 11l-5-5" stroke={F.dach} strokeWidth="4" strokeLinecap="round" />
      <path d="M13 33l-2 3M27 33l2 3" stroke={F.trim} strokeWidth="2" strokeLinecap="round" />
      <circle cx="20" cy="21" r="13" fill={F.dach} />
      <circle cx="20" cy="21" r="10" fill={F.wand} />
      <path d="M20 11a10 10 0 0 1 0 20a7 10 0 0 0 0-20z" fill={F.wandS} opacity="0.6" />
      {[0, 90, 180, 270].map((w) => (
        <rect
          key={w}
          x="19.3"
          y="12.5"
          width="1.4"
          height="2.4"
          fill={F.trim}
          transform={`rotate(${w} 20 21)`}
        />
      ))}
      <path d="M20 21v-6M20 21l4.5 2.5" stroke={F.trim} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="20" cy="21" r="1.4" fill={F.gelb} />
    </>
  ),
  Familie: (
    <>
      <Figur x={12} groesse={1.25} farbe={F.teal} schatten={F.tealS} />
      <Figur x={26} groesse={1.1} farbe={F.dach} schatten={F.dachS} />
      <Figur x={19.5} groesse={0.75} farbe={F.gelb} schatten={F.gelbS} />
    </>
  ),
  Wetter: (
    <>
      <circle cx="25" cy="13" r="7" fill={F.gelb} />
      {[0, 45, 90, 135, 180, 270, 315].map((w) => (
        <rect
          key={w}
          x="24.2"
          y="2"
          width="1.6"
          height="3.4"
          rx="0.8"
          fill={F.gelb}
          transform={`rotate(${w} 25 13)`}
        />
      ))}
      <path d="M9 27a6 6 0 0 1 1-11.9a8 8 0 0 1 15.4 2.4a4.8 4.8 0 0 1 1 9.5z" fill={F.wand} />
      <path d="M25.4 17.5a4.8 4.8 0 0 1 1 9.5h-6a5 5 0 0 0 5-9.5z" fill={F.wandS} />
      <path
        d="M12 31l-1.5 4M19 31l-1.5 4M26 31l-1.5 4"
        stroke={F.blau}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </>
  ),
  Gefühle: (
    <>
      <path d="M20 34S5 25 5 15a7.5 7.5 0 0 1 15-1.5A7.5 7.5 0 0 1 35 15c0 10-15 19-15 19z" fill={F.dach} />
      <path d="M20 34s15-9 15-19a7.5 7.5 0 0 0-6-7.3c2 2 3 4.5 2 8.3c-2 7-11 18-11 18z" fill={F.dachS} />
      <path d="M10 13a4 4 0 0 1 4-3.5" stroke={F.rose} strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M33 4v5M30.5 6.5h5" stroke={F.gelb} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  Verben: (
    <>
      {/* Tsinelas */}
      <g transform="rotate(-18 14 22)">
        <rect x="8" y="7" width="12" height="27" rx="6" fill={F.blauS} />
        <rect x="8" y="6" width="11" height="26" rx="5.5" fill={F.blau} />
        <path d="M13.5 12l-4.6 9M13.5 12l4.6 9" stroke={F.gelb} strokeWidth="2.2" strokeLinecap="round" />
      </g>
      <g transform="rotate(14 27 20)">
        <rect x="21" y="5" width="12" height="27" rx="6" fill={F.dachS} />
        <rect x="21" y="4" width="11" height="26" rx="5.5" fill={F.dach} />
        <path d="M26.5 10l-4.6 9M26.5 10l4.6 9" stroke={F.wand} strokeWidth="2.2" strokeLinecap="round" />
      </g>
      <path d="M3 30h4M2 34h6" stroke={F.teal} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  Körper: (
    <>
      <path d="M7 36v-5a13 9 0 0 1 26 0v5z" fill={F.teal} />
      <path d="M20 22a13 9 0 0 1 13 9v5h-7v-5a10 9 0 0 0-6-9z" fill={F.tealS} />
      <Streifen x={8} y={30} b={24} />
      <rect x="17" y="17" width="6" height="6" fill={HAUT_S} />
      <circle cx="20" cy="12" r="7.5" fill={HAUT} />
      <path d="M20 4.5a7.5 7.5 0 0 1 0 15a5 7.5 0 0 0 0-15z" fill={HAUT_S} />
      <path d="M12.6 11a7.5 7.5 0 0 1 14.8 0q-3-4-7.4-3.6Q15 7.3 12.6 11z" fill={F.trim} />
    </>
  ),
  Zuhause: (
    <>
      <path d="M9.5 35V27M28.5 35V27M19 35v-7M33.5 32v-7" stroke={F.holzS} strokeWidth="2" />
      <path d="M8 18h22v10H8z" fill="#d8b77d" />
      <path d="M30 18l5-3v10l-5 3z" fill="#b9955c" />
      <path d="M8 22h22M8 25h22" stroke="#b9955c" strokeWidth="0.7" />
      <rect x="16" y="20" width="6" height="8" fill={F.holzS} />
      <path d="M19 4.5l5-3 13 13.5-5 3z" fill="#a6823f" />
      <path d="M4 19L19 4.5 34 19z" fill="#c9a160" />
      <path d="M9 15h20M13 11h12" stroke="#b08a4c" strokeWidth="0.8" />
    </>
  ),
  Tiere: (
    <>
      {/* Hahn */}
      <path d="M8 22q-3-12 4-16q-1 6 3 9z" fill={F.tealS} />
      <path d="M10 22q-4-10 3-14q0 6 4 8z" fill={F.blau} />
      <path d="M9 20q0 10 11 11q11 0 11-10l-6-4q-8 6-16 3z" fill={F.terra} />
      <path d="M31 21q0 9-11 10q7-3 8-11z" fill={F.terraS} />
      <path d="M24 18q-1-9 4-11q5 1 4 7l-2 5z" fill={F.terra} />
      <path d="M26 7q0-3 2-4q1 2 2 0q2 1 1 4z" fill={F.dach} />
      <path d="M32 11l4 1.5-4 1.5z" fill={F.gelb} />
      <path d="M31 14q1 3-1 4z" fill={F.dach} />
      <circle cx="29.5" cy="10.5" r="1" fill={F.trim} />
      <path d="M15 22q5 4 10 0" stroke={F.ocker} strokeWidth="1.4" fill="none" />
      <path d="M17 31v5M23 31v5M15 36h4M21 36h4" stroke={F.gelbS} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  Natur: (
    <>
      <ellipse cx="20" cy="33" rx="16" ry="4" fill={F.wasser} />
      <path d="M8 33q4-7 12-7t12 7z" fill={F.sand} />
      <path d="M20 26q8 0 12 7h-5q-2-5-7-7z" fill={F.sandS} />
      <path d="M17.5 29Q21 19 18.5 9h2Q24 19 20 29z" fill={F.holz} />
      <g transform="translate(19.5 9)">
        <path d="M0 0C-5-6-12-5-15 1C-10-2-5-1 0 1Z" fill={F.blattS} />
        <path d="M0 0C5-6 12-5 15 1C10-2 5-1 0 1Z" fill={F.blattS} />
        <path d="M0 0C-6-2-12 1-13 7C-9 3-4 2 0 1Z" fill={F.blatt} />
        <path d="M0 0C6-2 12 1 13 7C9 3 4 2 0 1Z" fill={F.blatt} />
        <circle cx="-1.4" cy="2" r="1.7" fill={F.holzS} />
        <circle cx="1.4" cy="2.3" r="1.7" fill={F.holz} />
      </g>
    </>
  ),
  Eigenschaften: (
    <>
      {/* Waage: groß und klein */}
      <path d="M14 35h12l-2-3h-8z" fill={F.trim} />
      <rect x="19" y="7" width="2.4" height="26" fill={F.trim} />
      <path d="M5 13l30-5" stroke={F.holz} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="20.2" cy="10.5" r="2" fill={F.gelb} />
      <path d="M6 13l-3 9M6 13l3 9M34 8l-3 9M34 8l3 9" stroke={F.steinS} strokeWidth="0.9" />
      <path d="M1 22h10a5 3 0 0 1-10 0z" fill={F.gelb} />
      <path d="M29 17h10a5 3 0 0 1-10 0z" fill={F.gelb} />
      <circle cx="6" cy="18" r="4.2" fill={F.dach} />
      <circle cx="34" cy="15" r="2.2" fill={F.teal} />
    </>
  ),
  Gespräche: (
    <>
      <path
        d="M17 5h15a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-1v5l-5-5h-9a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4z"
        fill={F.teal}
      />
      <path
        d="M8 14h15a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-9l-5 5v-5H8a4 4 0 0 1-4-4v-8a4 4 0 0 1 4-4z"
        fill={F.wand}
      />
      <path d="M23 14a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-3a4 4 0 0 0 4-4v-8a4 4 0 0 0-4-4z" fill={F.wandS} />
      <circle cx="10.5" cy="22" r="1.7" fill={F.trim} />
      <circle cx="15.5" cy="22" r="1.7" fill={F.trim} />
      <circle cx="20.5" cy="22" r="1.7" fill={F.trim} />
    </>
  ),
  Redewendungen: (
    <>
      <path
        d="M9 6h22a5 5 0 0 1 5 5v11a5 5 0 0 1-5 5H19l-7 7v-7H9a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5z"
        fill={F.gelb}
      />
      <path d="M31 6a5 5 0 0 1 5 5v11a5 5 0 0 1-5 5h-3a5 5 0 0 0 5-5V11a5 5 0 0 0-5-5z" fill={F.gelbS} />
      <path d="M20 10.5v8" stroke={F.wand} strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="20" cy="23" r="1.9" fill={F.wand} />
    </>
  ),
  Arbeit: (
    <>
      <path d="M15 12V8a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v4" stroke={F.trim} strokeWidth="2.2" fill="none" />
      <path d="M33 12l3-2v20l-3 2z" fill={F.holzS} />
      <rect x="4" y="12" width="29" height="20" rx="2.5" fill={F.holz} />
      <path d="M4 19h29" stroke={F.holzS} strokeWidth="1.2" />
      <Streifen x={4} y={20.5} b={29} />
      <rect x="16" y="17" width="5" height="5" rx="1" fill={F.gelb} />
    </>
  ),
  Schule: (
    <>
      {/* Schiefertafel auf Staffelei mit Bleistift */}
      <path d="M10 36l4-10M30 36l-4-10" stroke={F.holzS} strokeWidth="2" strokeLinecap="round" />
      <path d="M33 8l2.4-1.6v20l-2.4 1.6z" fill={F.holzS} />
      <rect x="5" y="8" width="28" height="20" rx="2" fill={F.holz} />
      <rect x="7.5" y="10.5" width="23" height="15" rx="1" fill={F.blattS} />
      <path
        d="M10.5 20.5l2-6 2 6M11.2 18.6h2.6"
        stroke={F.wand}
        strokeWidth="1.1"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.5 14.5v6h1.8a1.5 1.5 0 0 0 0-3h-1.8 1.4a1.5 1.5 0 0 0 0-3z"
        stroke={F.wand}
        strokeWidth="1.1"
        fill="none"
        strokeLinejoin="round"
      />
      <path
        d="M27 15.2a2.8 2.8 0 1 0 0 4.6"
        stroke={F.wand}
        strokeWidth="1.1"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M8 28h24" stroke={F.holzS} strokeWidth="1.2" />
      <g transform="rotate(-38 31 31)">
        <rect x="24" y="29.6" width="12" height="3" rx="0.6" fill={F.gelb} />
        <rect x="24" y="31.1" width="12" height="1.5" fill={F.gelbS} />
        <path d="M36 29.6l3 1.5-3 1.5z" fill={F.ocker} />
        <rect x="22.4" y="29.6" width="1.8" height="3" rx="0.5" fill={F.rose} />
      </g>
    </>
  ),
  Gesundheit: (
    <>
      {/* Medizinflasche aus der Botika und eine Kapsel */}
      <rect x="11" y="4" width="11" height="5" rx="1.4" fill={F.teal} />
      <path d="M22 4.6l2-1.2v5l-2 1.2z" fill={F.tealS} />
      <path d="M12 9h9v3.4c3.8 1.4 5.8 4 5.8 7.6V34H6.2V20c0-3.6 2-6.2 5.8-7.6z" fill={F.terra} />
      <path d="M21 12.4c3.8 1.4 5.8 4 5.8 7.6V34h-4.6V20.4c0-3-1-5.6-1.2-8z" fill={F.terraS} />
      <rect x="8.6" y="19" width="15.6" height="11" rx="1.2" fill={F.wand} />
      <path d="M14.8 21.2h3.4v2.6h2.6v3.4h-2.6v2.6h-3.4v-2.6h-2.6v-3.4h2.6z" fill={F.dach} />
      <path d="M8.6 19h15.6" stroke={F.wandS} strokeWidth="0.8" />
      <g transform="rotate(-30 32 30)">
        <rect x="27" y="27.4" width="11" height="5.2" rx="2.6" fill={F.wand} />
        <path d="M32.5 27.4h3a2.6 2.6 0 0 1 0 5.2h-3z" fill={F.gelb} />
        <path d="M27.8 31.4h9.6" stroke={F.wandS} strokeWidth="0.9" strokeLinecap="round" />
      </g>
    </>
  ),
  Freizeit: (
    <>
      {/* Bulador: Papierdrachen mit Schwanz */}
      <path d="M20 4l11 12-11 14L9 16z" fill={F.gelb} />
      <path d="M20 4l11 12H20z" fill={F.dach} />
      <path d="M20 16h11L20 30z" fill={F.gelbS} />
      <path d="M9 16h11v14z" fill={F.blau} />
      <path d="M20 4v26M9 16h22" stroke={F.trim} strokeWidth="1" strokeLinecap="round" />
      <path
        d="M20 30c-2 2.4 1.6 3.6-0.6 6"
        stroke={F.trim}
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M17.6 32.6l2.2 1-0.4-2.4zM20.6 35.2l-2.4.8 1.8 1.6z" fill={F.dach} />
      <path
        d="M31 16c2.4 3 4 7 4 12"
        stroke={F.trim}
        strokeWidth="0.8"
        strokeDasharray="1.4 1.4"
        fill="none"
      />
    </>
  ),
  Reisen: (
    <>
      {/* Maleta: Koffer mit Griff, Riemen und Aufklebern */}
      <path d="M15 11V7.6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2V11" stroke={F.trim} strokeWidth="2.2" fill="none" />
      <path d="M34 11l2.6-1.8V31l-2.6 1.8z" fill={F.tealS} />
      <rect x="5" y="11" width="29" height="22" rx="3" fill={F.teal} />
      <path d="M12 11v22M27 11v22" stroke={F.tealS} strokeWidth="2.4" />
      <path d="M12 11v22M27 11v22" stroke={F.ocker} strokeWidth="1" />
      <Streifen x={5} y={20.5} b={29} />
      <circle cx="19.5" cy="15.6" r="2.6" fill={F.wand} />
      <path d="M18 15.6h3M19.5 14.1v3" stroke={F.dach} strokeWidth="0.9" />
      <rect x="16.4" y="25.4" width="7" height="4.4" rx="0.8" fill={F.gelb} transform="rotate(-8 20 27.6)" />
      <circle cx="10" cy="35" r="1.4" fill={F.trim} />
      <circle cx="29" cy="35" r="1.4" fill={F.trim} />
    </>
  ),
  Grammatik: (
    <>
      {/* Eskwelahan: kleines Schulhaus mit Glockentürmchen */}
      <path d="M17.5 5.5h5v5h-5z" fill={F.wand} />
      <path d="M22.5 5.5l1.6-1v5l-1.6 1z" fill={F.wandS} />
      <path d="M16.5 5.8L20 2.4l3.5 3.4z" fill={F.dach} />
      <path d="M19 9.6a1 1 0 0 1 2 0v.9h-2z" fill={F.gelb} />
      <path d="M4 34h32v2H4z" fill={F.steinS} />
      <path d="M6 18h27v16H6z" fill={F.ocker} />
      <path d="M33 18l3-2v16l-3 2z" fill={F.ockerS} />
      <path d="M3.5 18.5L20 9.5l16.5 9z" fill={F.teal} />
      <path d="M36.5 18.5l-2.4.2L20 11l0-1.5z" fill={F.tealS} />
      <Streifen x={6} y={18.6} b={27} />
      <rect x="8.5" y="23" width="6" height="5" rx="0.6" fill={F.glas} />
      <rect x="24.5" y="23" width="6" height="5" rx="0.6" fill={F.glas} />
      <path d="M11.5 23v5M8.5 25.5h6M27.5 23v5M24.5 25.5h6" stroke={F.ockerS} strokeWidth="0.8" />
      <path d="M17 34v-7.5a3 3 0 0 1 6 0V34z" fill={F.holz} />
      <path d="M20 23.5v10.5" stroke={F.holzS} strokeWidth="0.7" />
    </>
  ),
  Gesellschaft: (
    <>
      {/* Barangay-Halle mit Fahne */}
      <path d="M30 3v12" stroke={F.trim} strokeWidth="1.3" />
      <path d="M30 3.5h7v4.5h-7z" fill={F.blau} />
      <path d="M30 8h7v4.5h-7z" fill={F.dach} />
      <path d="M30 3.5l3.4 4.5-3.4 4.5z" fill={F.wand} />
      <circle cx="31.3" cy="8" r="0.9" fill={F.gelb} />
      <path d="M5 34h30v2H5z" fill={F.steinS} />
      <path d="M7 19h26v15H7z" fill={F.wand} />
      <path d="M33 19l3-2v15l-3 2z" fill={F.wandS} />
      <path d="M5 19L20 10l15 9z" fill={F.dach} />
      <path d="M35 19l2.5-1.5L22.5 9 20 10z" fill={F.dachS} />
      <Streifen x={7} y={19.5} b={26} />
      <path d="M11 24v10M16 24v10M24 24v10M29 24v10" stroke={F.wandS} strokeWidth="2.2" />
      <path d="M18 34v-6a2 2 0 0 1 4 0v6z" fill={F.trim} />
    </>
  ),
  Musik: (
    <>
      {/* Gitarre, schräg gestellt */}
      <g transform="rotate(38 20 20)">
        <rect x="18" y="1" width="4" height="17" rx="0.8" fill={F.trim} />
        <path d="M16.6 -2.4h6.8l-0.8 5h-5.2z" fill={F.holzS} />
        <path d="M15.4 -1h1.6M15.4 1h1.6M23 -1h1.6M23 1h1.6" stroke={F.gelb} strokeWidth="1.2" />
        <path
          d="M20 14c4.4 0 6.4 2 6.4 5 0 2.2-1.2 2.8-1.2 4.4 0 1.8 3.4 3 3.4 7 0 4.4-3.6 6.6-8.6 6.6s-8.6-2.2-8.6-6.6c0-4 3.4-5.2 3.4-7 0-1.6-1.2-2.2-1.2-4.4 0-3 2-5 6.4-5z"
          fill={F.ocker}
        />
        <path
          d="M20 14c4.4 0 6.4 2 6.4 5 0 2.2-1.2 2.8-1.2 4.4 0 1.8 3.4 3 3.4 7 0 4.4-3.6 6.6-8.6 6.6 4-1.4 5-3.6 5-6.6 0-3.4-2.4-4.6-2.4-7 0-2 1-2.6 1-4.6 0-2.4-1-4-3.6-4.8z"
          fill={F.ockerS}
        />
        <circle cx="20" cy="23.6" r="3.2" fill={F.trim} />
        <rect x="16" y="30.4" width="8" height="1.8" rx="0.6" fill={F.dach} />
        <path d="M19 2v29M21 2v29" stroke={F.wand} strokeWidth="0.6" />
      </g>
      {/* Noten */}
      <path d="M6 14V6.5l6-1.4v7.4" stroke={F.teal} strokeWidth="1.6" fill="none" />
      <circle cx="4.6" cy="14.2" r="2" fill={F.teal} />
      <circle cx="10.6" cy="12.8" r="2" fill={F.teal} />
    </>
  ),
  Kultur: (
    <>
      {/* Parol – Sternlaterne */}
      <path d="M17 26l-2 10M20 25v11M23 26l2 10" stroke={F.gelb} strokeWidth="1.4" strokeLinecap="round" />
      <path
        d="M20.0 5.0L23.5 13.1L32.4 14.0L25.7 19.9L27.6 28.5L20.0 24.0L12.4 28.5L14.3 19.9L7.6 14.0L16.5 13.1Z"
        fill={F.dach}
      />
      <path d="M20 5l3.5 8.1 8.9.9-6.7 5.9 1.9 8.6L20 24z" fill={F.dachS} />
      <path
        d="M20.0 11.0L21.9 15.4L26.7 15.8L23.0 19.0L24.1 23.7L20.0 21.2L15.9 23.7L17.0 19.0L13.3 15.8L18.1 15.4Z"
        fill={F.gelb}
      />
      <circle cx="20" cy="17.5" r="1.8" fill={F.wand} />
    </>
  ),
}

/** Nur die Zeichnung (40×40), zum Einsetzen in ein anderes Bild. */
export const ThemenBild = ({ thema }: { thema: string }) => <>{ICONS[thema] ?? null}</>

export function ThemenIcon({ thema, className = '' }: { thema: string; className?: string }) {
  const icon = ICONS[thema]
  return (
    <svg className={`themen-icon ${className}`} viewBox="0 0 40 40" aria-hidden="true">
      {icon ?? (
        <text x="20" y="27" textAnchor="middle" fontSize="20" fontWeight="800" fill={F.teal}>
          {thema.slice(0, 1)}
        </text>
      )}
    </svg>
  )
}
