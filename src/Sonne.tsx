// Aufgehende Sonne über dem Meer am Ende einer Lektion: füllt den ganzen oberen Bildschirmteil, gezeichnet wie die
// Straßen-Szene (feste Palette, drei Tonstufen). Das Licht kommt von der Sonne in der Mitte, darum liegen die hellen
// Seiten der Inseln innen. Der Ablauf der Animation (so-…) steht in styles.css.
import type { CSSProperties } from 'react'
import { licht, mische, N, P, schatten, tief } from './strasse/farben'

const GOLD = mische(P.ocker.grund, '#f6c445', 0.62)
const GOLD_L = licht(GOLD)
const GOLD_S = mische(GOLD, P.terra.licht, 0.45)
const HELL = mische(GOLD_L, '#fffaf0', 0.6)
/** Mitte der Bühne, Horizont, Rand der Zeichnung: gezeichnet wird weit über die Seiten hinaus (Desktop) */
const [MX, H, UNTEN] = [195, 290, 400]
const [VON, BIS] = [-1000, 1390]
const SY = H - 14

const verzug = (s: number) => ({ animationDelay: `${s}s` })

/** Strahl nach oben: schmaler Fuß, breiter Kopf, runde Ecken; rechte Hälfte im Licht. Klappt aus der Mitte auf. */
function Strahl({ grad, von, bis, b, wann }: { grad: number; von: number; bis: number; b: number; wann: number }) {
  const halb = (s: number) =>
    `M0 ${-von}L${s * b * 0.36} ${-von}Q${s * b * 0.5} ${-von} ${s * b * 0.54} ${-von - 5}L${s * b} ${-bis + b * 1.1}Q${s * b} ${-bis + b * 0.3} 0 ${-bis}z`
  return (
    <g className="so-strahl" style={{ '--grad': `${grad}deg`, transform: `rotate(${grad}deg)`, ...verzug(wann) } as CSSProperties}>
      <path d={halb(-1)} fill={GOLD} />
      <path d={halb(1)} fill={GOLD_L} />
      <path d={`M${-b * 0.36} ${-von}H${b * 0.36}L${b * 0.66} ${-von - 15}Q0 ${-von - 22} ${-b * 0.66} ${-von - 15}z`} fill={GOLD_S} opacity="0.22" />
      <path d={`M${b * 0.62} ${-bis + b * 1.25}L${b * 0.42} ${-von - 24}`} stroke={HELL} strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
    </g>
  )
}

/** Scheibe mit weicher Schattensichel links unten und Glanz rechts oben. */
function Scheibe({ r }: { r: number }) {
  return (
    <>
      <circle r={r + 5} fill={HELL} opacity="0.55" />
      <circle r={r} fill={GOLD_S} />
      <circle cx={r * 0.03} cy={-r * 0.035} r={r * 0.95} fill={GOLD} />
      <circle cx={r * 0.06} cy={-r * 0.07} r={r * 0.82} fill={GOLD_L} />
      <circle cx={r * 0.09} cy={-r * 0.1} r={r * 0.58} fill={mische(GOLD_L, HELL, 0.4)} />
      <path d={`M${r * 0.3} ${-r * 0.8}A${r * 0.86} ${r * 0.86} 0 0 1 ${r * 0.82} ${-r * 0.26}`} stroke={HELL} strokeWidth="4" strokeLinecap="round" fill="none" />
    </>
  )
}

/** Haufenwolke mit flachem Boden in drei Tönen. */
function Wolke({ x, y, g = 1, wann, seite }: { x: number; y: number; g?: number; wann: number; seite: 1 | -1 }) {
  const d = (dx: number, dy: number) =>
    `M${-62 + dx} ${dy}Q${-66 + dx} ${-15 + dy} ${-46 + dx} ${-16 + dy}Q${-42 + dx} ${-36 + dy} ${-20 + dx} ${-31 + dy}Q${-6 + dx} ${-52 + dy} ${16 + dx} ${-38 + dy}Q${36 + dx} ${-42 + dy} ${40 + dx} ${-20 + dy}Q${62 + dx} ${-20 + dy} ${62 + dx} ${dy}Q0 ${4 + dy} ${-62 + dx} ${dy}z`
  return (
    <g transform={`translate(${x} ${y}) scale(${g * -seite} ${g})`}>
      <g className="so-wolke" style={verzug(wann)}>
        <path d={d(0, 0)} fill="#e7c9a6" />
        <path d={d(3, -4)} fill="#f8e6c8" clipPath="url(#so-wolkenboden)" />
        <path d="M-6-30Q6-46 20-34Q36-38 39-20Q56-20 58-8Q40-14 30-12Q28-26 14-24Q4-32-6-30z" fill="#fffaf0" />
        <path d="M-52-6Q-44-12-34-9M-14-8Q0-14 14-8" stroke="#e7c9a6" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      </g>
    </g>
  )
}

/** Berg am Horizont; die Seite zur Sonne liegt im Licht. */
function Berg({ x, b, h, f, s = 0.5 }: { x: number; b: number; h: number; f: string; s?: number }) {
  const [l, r, g] = [x - b * s, x + b * (1 - s), H - h]
  const seite = x < MX ? r : l
  const w = (seite - x) / 100
  return (
    <>
      <path d={`M${l} ${H}Q${l + (x - l) * 0.55} ${H - h * 0.3} ${x - b * 0.07} ${g + h * 0.05}Q${x} ${g - h * 0.03} ${x + b * 0.08} ${g + h * 0.08}Q${r - (r - x) * 0.55} ${H - h * 0.34} ${r} ${H}z`} fill={f} />
      <path d={`M${x} ${g}Q${x + w * 10} ${g + h * 0.05} ${x + w * 45} ${H - h * 0.34}T${seite} ${H}H${x + w * 48}L${x + w * 34} ${H - h * 0.2}L${x + w * 26} ${H - h * 0.16}L${x + w * 18} ${H - h * 0.46}L${x + w * 9} ${H - h * 0.4}z`} fill={mische(licht(f), GOLD_L, 0.28)} />
      <path d={`M${x - w * 6} ${g + h * 0.2}L${x - w * 16} ${H - h * 0.42}L${x - w * 12} ${H - h * 0.2}L${x - w * 30} ${H}H${x - w * 6}L${x - w * 2} ${H - h * 0.3}z`} fill={schatten(f)} opacity="0.55" />
    </>
  )
}

const WEDEL = [-164, -138, -112, -80, -50, -22, 6]
/** Palme, zur Seite geneigt; der Wind bewegt nur die Krone. */
function Palme({ x, y, h, neig, g = 1 }: { x: number; y: number; h: number; neig: number; g?: number }) {
  const [kx, ky] = [x + neig, y - h]
  const hell = neig > 0 ? 1 : -1
  return (
    <>
      <path d={`M${x - 2.6 * g} ${y}Q${x + neig * 0.2} ${y - h * 0.6} ${kx - 1.2 * g} ${ky}H${kx + 1.4 * g}Q${x + neig * 0.36} ${y - h * 0.5} ${x + 2.8 * g} ${y}z`} fill={P.holz.schatten} />
      <path d={`M${x + 1.4 * hell * g} ${y}Q${x + neig * 0.29} ${y - h * 0.55} ${kx} ${ky}`} stroke={P.holz.licht} strokeWidth={1.2 * g} fill="none" />
      <g transform={`translate(${kx} ${ky}) scale(${g})`}>
        <g className="so-krone">
          {WEDEL.map((w, i) => {
            const vorn = Math.cos((w * Math.PI) / 180) * hell > 0
            const f = i % 2 ? P.gruen.schatten : tief(P.gruen.grund)
            return (
              <g key={w} transform={`rotate(${w})`}>
                <path d="M0 0Q12-8 25 3Q17 3 14 5.5Q8 2 0 0z" fill={vorn ? P.gruen.grund : f} />
                <path d="M0 0Q12-8 25 3Q12-3 0 0z" fill={vorn ? P.gruen.licht : P.gruen.grund} />
              </g>
            )
          })}
          <circle cx="-2" cy="2.5" r="2.3" fill={P.holz.grund} />
          <circle cx="2.4" cy="3" r="2.3" fill={P.holz.licht} />
        </g>
      </g>
    </>
  )
}

/** Bewachsene Insel mit Strand; `s` = 1: Sonne rechts, -1: Sonne links. */
function Insel({ x, y, g = 1, s }: { x: number; y: number; g?: number; s: 1 | -1 }) {
  const G = P.gruen
  return (
    <g transform={`translate(${x} ${y}) scale(${g * s} ${g})`}>
      <path d="M-120 5Q-20 11 92 5Q60-3 40-4H-110z" fill={P.petrol.schatten} opacity="0.5" />
      <path d="M-112 2Q-20 7 88 2Q66-7 36-9H-100z" fill={P.ocker.licht} />
      <path d="M10 3Q56 4 88 2Q66-7 36-9z" fill={mische(P.creme.licht, GOLD_L, 0.25)} />
      <path d="M-112 0Q-112-40-84-44Q-74-68-44-62Q-20-70-6-48Q18-48 24-28Q44-24 46-7Q0-2-112 0z" fill={tief(G.grund)} />
      <path d="M-70-34Q-60-56-38-52Q-16-60-4-41Q16-42 21-24Q40-21 44-8Q0-4-50-5Q-76-16-70-34z" fill={G.schatten} />
      <path d="M-34-30Q-24-48-6-38Q14-38 19-22Q38-19 43-8Q14-5-14-7Q-40-14-34-30z" fill={G.grund} />
      <path d="M-4-22Q4-36 16-25Q22-22 21-17Q36-17 41-9Q24-7 8-9Q-6-13-4-22z" fill={G.licht} />
      <path d="M-92-22q6-6 12 0M-58-42q6-6 12 0M-52-20q6-5 11 0M-24-20q5-5 10 0" stroke={G.grund} strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.8" />
      <Palme x={26} y={-6} h={58} neig={20} g={1.05} />
      <Palme x={8} y={-6} h={76} neig={-9} g={1.15} />
      <Palme x={48} y={-3} h={38} neig={17} g={0.8} />
      {/* Nipa-Hütte am Strand */}
      <path d="M52-3V-14M66-2V-14" stroke={P.holz.schatten} strokeWidth="2" />
      <path d="M50-6H69V-17H50z" fill={P.holz.grund} />
      <path d="M61-6H69V-17H61z" fill={P.holz.licht} />
      <path d="M45-15L54-28H65L74-15z" fill={P.ocker.schatten} />
      <path d="M60-15V-28H65L74-15z" fill={P.ocker.grund} />
      <path d="M-104 3.5Q-20 9 84 3.5" stroke={N.weiss} strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.75" />
    </g>
  )
}

/** Kante aus gleichmäßigen Wellen über die ganze Breite, unten gefüllt. */
const welle = (y: number, a: number, l: number, versatz = 0) => {
  let d = `M${VON - 60 + versatz} ${y}q${l / 2}${-a} ${l} 0`
  for (let x = VON - 60 + versatz + l; x < BIS + 60; x += l) d += `t${l} 0`
  return `${d}V${UNTEN + 10}H${VON - 60}z`
}
const linse = (x: number, y: number, b: number, h: number) =>
  `M${x - b} ${y}Q${x} ${y - h} ${x + b} ${y}Q${x} ${y + h} ${x - b} ${y}z`

/** Segel-Bangka: schmaler Rumpf, Ausleger, gestreiftes Segel; die Sonne steht links dahinter. */
function Boot() {
  return (
    <>
      <path d="M-40 11Q0 19 46 10Q20 24 0 24T-40 11z" fill={P.petrol.schatten} opacity="0.55" />
      <path className="so-spiegel" d="M-2 18h26M4 24h14M8 30h6" stroke={P.rot.licht} strokeWidth="2.6" strokeLinecap="round" opacity="0.6" />
      <g className="so-boot">
        <path d="M-18 2Q-27 3-28 11M18 2Q27 3 27 11" stroke={P.holz.schatten} strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <path d="M2-2V-62" stroke={P.holz.schatten} strokeWidth="3" strokeLinecap="round" />
        <path d="M1.4-3V-60" stroke={P.holz.licht} strokeWidth="1.2" strokeLinecap="round" />
        <path d="M5-60Q36-40 35-13Q20-8 5-9z" fill={N.weiss} />
        <path d="M5-46Q22-37 32-31Q35-22 35-13L5-9V-24z" fill={P.rot.grund} />
        <path d="M5-24Q20-20 34.6-21L35-13Q20-8 5-9z" fill={P.ocker.licht} />
        <path d="M22-48Q36-32 35-13Q30-11 26-10.4Q30-30 22-48z" fill={P.blau.schatten} opacity="0.25" />
        <path d="M-1-56Q-15-34-17-12L-1-9z" fill={P.creme.licht} />
        <path d="M-1-56Q-6-34-7-10.4L-1-9z" fill={P.creme.schatten} />
        <path d="M2-62l12-4-12-5z" fill={P.ocker.licht} />
        <path d="M-42-9Q-32 8-14 9H18Q36 8 48-15Q30-5 10-5H-16Q-32-5-42-9z" fill={P.petrol.schatten} />
        <path d="M-42-9Q-32-5-16-5H10Q30-5 48-15Q42-3 34 1Q-8 6-34 0z" fill={P.petrol.licht} />
        <path d="M-37-3Q-24 2-10 2H16Q32 1 42-6" stroke={P.ocker.licht} strokeWidth="2.6" fill="none" />
        <path d="M-40 12Q-2 15 40 11" stroke={P.ocker.schatten} strokeWidth="4.6" strokeLinecap="round" fill="none" />
        <path d="M-40 11Q-2 14 40 10" stroke={P.ocker.licht} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </g>
      <path d="M-46 15q8-4 14 0M34 15q8-5 18-1" stroke={N.weiss} strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.85" />
    </>
  )
}

// Fünf lange und vier kurze Strahlen, alle ganz über dem Horizont
const HAUPT = [0, -36, 36, -72, 72]
const ZWISCHEN = [-18, 18, -54, 54]
const FERN = mische(P.petrol.grund, '#a9cdd0', 0.52)
const NAH = mische(P.petrol.grund, '#8fc0bd', 0.2)
const MEER = [
  mische(P.petrol.licht, '#f3cf8c', 0.42),
  mische(P.petrol.licht, '#9fd0c4', 0.3),
  P.petrol.licht,
  P.petrol.grund,
  P.petrol.schatten,
]

export default function Sonne() {
  return (
    <div className="abschluss-sonne" aria-hidden="true">
      <svg viewBox={`0 0 390 ${UNTEN}`}>
        <defs>
          <linearGradient id="so-luft" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-80" y2={H}>
            <stop offset="0" stopColor="#3f93b8" />
            <stop offset="0.42" stopColor="#7fc3cf" />
            <stop offset="0.74" stopColor="#f0dba6" />
            <stop offset="1" stopColor="#f7bd78" />
          </linearGradient>
          <linearGradient id="so-frueh" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-80" y2={H}>
            <stop offset="0" stopColor="#24507c" />
            <stop offset="0.6" stopColor="#6b8fae" />
            <stop offset="1" stopColor="#e3a183" />
          </linearGradient>
          <radialGradient id="so-schein">
            <stop offset="0.25" stopColor="#fff0bd" stopOpacity="0.95" />
            <stop offset="1" stopColor="#ffe6a3" stopOpacity="0" />
          </radialGradient>
          <clipPath id="so-ueber-meer">
            <rect x={VON} y="-400" width={BIS - VON} height={H + 400} />
          </clipPath>
          <clipPath id="so-wolkenboden">
            <rect x="-70" y="-70" width="140" height="64" />
          </clipPath>
        </defs>

        <rect x={VON} y="-400" width={BIS - VON} height={H + 420} fill="url(#so-luft)" />
        <rect className="so-frueh" x={VON} y="-400" width={BIS - VON} height={H + 420} fill="url(#so-frueh)" />

        <g clipPath="url(#so-ueber-meer)">
          <g transform={`translate(${MX} ${SY})`}>
            {/* Lichtringe breiten sich nacheinander aus */}
            {[330, 262, 200].map((r, i) => (
              <circle key={r} className="so-ring" r={r} fill="#fff1c4" opacity={0.16 + i * 0.05} style={verzug(1.25 - i * 0.18)} />
            ))}
            <circle className="so-ring" r="210" fill="url(#so-schein)" style={verzug(0.8)} />
          </g>
          <g transform={`translate(${MX} ${SY})`}>
            <g className="so-scheibe">
              <g className="so-kranz">
                {ZWISCHEN.map((g) => (
                  <Strahl key={g} grad={g} von={80} bis={122} b={8.5} wann={1.45 + Math.abs(g) / 300} />
                ))}
                {HAUPT.map((g) => (
                  <Strahl key={g} grad={g} von={80} bis={160} b={14} wann={1.0 + Math.abs(g) / 260} />
                ))}
              </g>
              <Scheibe r={66} />
            </g>
          </g>

          <Wolke x={44} y={92} g={0.82} wann={0.35} seite={-1} />
          <Wolke x={356} y={128} g={0.66} wann={0.5} seite={1} />
          <Wolke x={-190} y={150} g={1.1} wann={0.4} seite={-1} />
          <Wolke x={560} y={84} g={1.15} wann={0.4} seite={1} />
          <Wolke x={-430} y={72} g={0.9} wann={0.5} seite={-1} />
          <Wolke x={800} y={164} g={0.9} wann={0.5} seite={1} />
          <g className="so-voegel" stroke={N.dunkel} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M64 146q7-7 12 0q6-7 13-1M92 128q5-5 9 0q4-5 9-1M50 128q4-4 7 0q4-4 7 0" />
          </g>

          {/* ferne Berge, dahinter blasser */}
          <Berg x={-760} b={420} h={84} f={FERN} />
          <Berg x={-430} b={360} h={62} f={FERN} s={0.6} />
          <Berg x={-150} b={330} h={92} f={FERN} />
          <Berg x={36} b={190} h={48} f={FERN} s={0.6} />
          <Berg x={388} b={210} h={52} f={FERN} s={0.5} />
          <Berg x={540} b={300} h={96} f={FERN} />
          <Berg x={820} b={400} h={64} f={FERN} s={0.4} />
          <Berg x={1130} b={420} h={90} f={FERN} />
          <Berg x={-300} b={260} h={40} f={NAH} />
          <Berg x={-24} b={150} h={36} f={NAH} />
          <Berg x={420} b={190} h={34} f={NAH} s={0.45} />
          <Berg x={690} b={280} h={44} f={NAH} />
        </g>

        {/* Meer: vorn dunkler, am Horizont im Morgenlicht */}
        <rect x={VON} y={H} width={BIS - VON} height={UNTEN - H + 10} fill={MEER[0]} />
        <path d={`M${VON} ${H + 1}H${BIS}`} stroke={HELL} strokeWidth="2" opacity="0.7" />
        <path d={welle(H + 11, 3, 26)} fill={MEER[1]} />
        <path d={welle(H + 28, 5, 34, 10)} fill={MEER[2]} />
        <g className="so-glanz" fill={GOLD_L}>
          {[
            [195, 5, 104, 4, 0],
            [190, 14, 74, 5, 1],
            [203, 23, 82, 5, 0],
            [188, 34, 54, 5.5, 1],
            [199, 45, 60, 6, 0],
            [192, 57, 36, 5.5, 1],
            [200, 69, 38, 6, 0],
            [194, 82, 20, 5, 1],
          ].map(([x, y, b, h, weiss], i) => (
            <path key={y} d={linse(x, H + y, b, h)} fill={weiss ? HELL : GOLD_L} style={{ animationDelay: `${1.1 + i * 0.09}s, 2.6s` }} />
          ))}
        </g>
        <Insel x={8} y={H + 32} g={0.74} s={1} />
        <Insel x={-470} y={H + 30} g={0.95} s={1} />
        <Insel x={850} y={H + 34} g={1.05} s={-1} />
        <g className="so-woge">
          <path d={welle(H + 56, 6, 46)} fill={MEER[3]} opacity="0.86" />
        </g>
        <g stroke={N.weiss} strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.6">
          {[-840, -520, -200, 0, 330, 640, 980].map((x) => (
            <path key={x} d={`M${x + 20} ${H + 50}q8-4 16 0M${x + 96} ${H + 70}q10-5 20 0M${x - 30} ${H + 76}q8-4 15 0`} />
          ))}
        </g>
        <g transform={`translate(312 ${H + 52}) scale(1.04)`}>
          <Boot />
        </g>
        <g transform={`translate(-250 ${H + 44}) scale(-0.7 0.7)`}>
          <Boot />
        </g>
        <g className="so-woge gegen">
          <path d={welle(H + 88, 8, 60, 20)} fill={MEER[4]} />
        </g>
      </svg>
    </div>
  )
}
