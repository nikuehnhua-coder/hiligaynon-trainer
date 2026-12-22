// Aufgehende Sonne über dem Meer am Ende einer Lektion, gezeichnet wie die Straßen-Szene (feste Palette).
// Ursprung der Sonne = Mitte der Scheibe. Der Ablauf der Animation (so-…) steht in styles.css.
import { licht, mische, N, P } from './strasse/farben'

const GOLD = mische(P.ocker.grund, '#f6c445', 0.62)
const GOLD_L = licht(GOLD)
const GOLD_S = mische(GOLD, P.terra.licht, 0.45)
const MEER = P.petrol.licht
const TIEF = P.petrol.schatten

/** Strahl nach oben: schmaler Fuß, breiter Kopf, runde Ecken; rechte Hälfte im Licht. */
function Strahl({
  grad,
  von,
  bis,
  b,
  wann,
}: {
  grad: number
  von: number
  bis: number
  b: number
  wann: number
}) {
  const halb = (s: number) =>
    `M0 ${-von}L${s * b * 0.42} ${-von}L${s * b} ${-bis + b}Q${s * b * 0.9} ${-bis + b * 0.35} 0 ${-bis}z`
  return (
    <g transform={`rotate(${grad})`}>
      <g className="so-strahl" style={{ animationDelay: `${wann}s` }}>
        <path d={halb(-1)} fill={GOLD} stroke={GOLD} strokeWidth="1.4" strokeLinejoin="round" />
        <path d={halb(1)} fill={GOLD_L} stroke={GOLD_L} strokeWidth="1.4" strokeLinejoin="round" />
      </g>
    </g>
  )
}

/** Scheibe mit weicher Schattensichel links unten. */
function Scheibe({ r }: { r: number }) {
  return (
    <>
      <circle r={r} fill={GOLD_S} />
      <circle cx={r * 0.07} cy={-r * 0.05} r={r * 0.93} fill={GOLD} />
      <circle cx={r * 0.16} cy={-r * 0.14} r={r * 0.74} fill={GOLD_L} />
    </>
  )
}

// Fünf lange und vier kurze Strahlen, alle ganz über dem Horizont
const HAUPT = [-72, -36, 0, 36, 72]
const ZWISCHEN = [-54, -18, 18, 54]

export default function Sonne() {
  return (
    <svg className="abschluss-sonne" viewBox="0 0 300 206" aria-hidden="true">
      <defs>
        <clipPath id="so-bogen">
          <path d="M14 150A136 136 0 0 1 286 150V176Q286 200 262 200H38Q14 200 14 176z" />
        </clipPath>
        <clipPath id="so-ueber-meer">
          <rect x="0" y="0" width="300" height="146" />
        </clipPath>
      </defs>
      <g clipPath="url(#so-bogen)">
        <rect width="300" height="206" fill={mische('#5db4d6', N.glas, 0.25)} />
        <g className="so-himmel">
          <circle cx="150" cy="146" r="136" fill={mische('#8fd0de', '#f6e3b4', 0.3)} />
          <circle cx="150" cy="146" r="122" fill={mische(N.glas, '#f8e2ad', 0.62)} />
        </g>
        <g clipPath="url(#so-ueber-meer)">
          <g transform="translate(150 140)">
            <g className="so-scheibe">
              <circle className="so-hof" r="90" fill="#fbe5a6" />
              <g className="so-kranz">
                {HAUPT.map((g) => (
                  <Strahl key={g} grad={g} von={52} bis={94} b={9.5} wann={0.95 + Math.abs(g) / 300} />
                ))}
                {ZWISCHEN.map((g) => (
                  <Strahl key={g} grad={g} von={52} bis={74} b={5.5} wann={1.15 + Math.abs(g) / 300} />
                ))}
              </g>
              <Scheibe r={45} />
            </g>
          </g>
          {/* ferne Inseln */}
          <path d="M0 146V132Q18 118 40 126T84 146z" fill={mische(P.petrol.grund, N.glas, 0.3)} />
          <path d="M40 126Q62 130 84 146H58Q52 134 40 126z" fill={mische(P.petrol.grund, N.glas, 0.5)} />
          <path d="M300 146V128Q276 116 254 130T214 146z" fill={mische(P.petrol.grund, N.glas, 0.3)} />
          <path
            d="M300 146V128Q288 122 276 123Q286 134 288 146z"
            fill={mische(P.petrol.grund, N.glas, 0.5)}
          />
        </g>
        {/* Meer als Fläche */}
        <rect y="146" width="300" height="60" fill={MEER} />
        <path
          d="M0 162q12-4 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0V206H0z"
          fill={P.petrol.grund}
        />
        <path d="M0 183q15-5 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0V206H0z" fill={TIEF} />
        <g className="so-glanz" stroke={GOLD_L} strokeLinecap="round" fill="none">
          {[
            [112, 152, 76, 4],
            [126, 160, 50, 4],
            [118, 169, 58, 4],
            [136, 178, 30, 4],
            [142, 188, 18, 3.4],
          ].map(([x, y, b, d], i) => (
            <path
              key={i}
              d={`M${x} ${y}h${b}`}
              strokeWidth={d}
              style={{ animationDelay: `${1 + i * 0.1}s, 2.4s` }}
            />
          ))}
        </g>
        <g stroke={N.weiss} strokeWidth="2" strokeLinecap="round" opacity="0.6">
          <path d="M40 156h16M30 174h22M212 154h20M206 192h20M70 192h18" />
        </g>
        <g transform="translate(236 172)">
          <g className="so-boot">
            <path d="M-26-5Q-20 6-8 6H12Q24 5 30-9Q18-3 6-3H-10Q-20-3-26-5z" fill={P.rot.grund} />
            <path d="M-23-1Q-14 1.4-4 1.4H12Q20 1 26-4" stroke={P.ocker.licht} strokeWidth="2" fill="none" />
            <path d="M1-3V-36" stroke={P.holz.grund} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M3-35Q22-24 21-8L3-6z" fill={N.weiss} />
            <path d="M3-26Q15-20 20-15L21-8 3-6z" fill={P.blau.licht} />
            <path
              d="M-14-4Q-14-10-10-9T-15 9M14-4Q14-10 18-9T13 9"
              stroke={P.ocker.licht}
              strokeWidth="2"
              fill="none"
            />
            <path d="M-24 9.5H24" stroke={P.ocker.licht} strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>
      </g>
    </svg>
  )
}
