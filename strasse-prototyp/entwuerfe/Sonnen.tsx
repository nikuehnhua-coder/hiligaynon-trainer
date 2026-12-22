// Zwei Entwürfe für die aufgehende Sonne am Ende einer Lektion, gezeichnet wie die Straßen-Szene.
// Ursprung der Sonne = Mitte der Scheibe; Licht und Farben aus der festen Palette.
import { useState } from 'react'
import { licht, mische, N, P } from '../../src/strasse/farben'
import { JeepneySeite, Palme } from '../../src/strasse/figuren'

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

/** 1: Sonne über dem Meer, in einem runden Bild. */
export function SonneMeer() {
  return (
    <svg className="sonne-bild" viewBox="0 0 300 206" aria-hidden="true">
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

/** 2: Sonne hinter Hügeln, freistehend, mit Straße, Palmen und Jeepney. */
export function SonneHuegel() {
  const fern = mische(P.petrol.licht, N.glas, 0.42)
  return (
    <svg className="sonne-bild" viewBox="0 0 300 206" aria-hidden="true">
      <defs>
        <clipPath id="so-land">
          <path d="M-10-10H310V174H287A13 13 0 0 1 287 200H13A13 13 0 0 1 13 174H-10z" />
        </clipPath>
      </defs>
      <g clipPath="url(#so-land)">
        <g transform="translate(150 118)">
          <g className="so-scheibe">
            <circle className="so-hof" r="66" fill="#f6e2ab" />
            <g className="so-kranz">
              {HAUPT.map((g) => (
                <Strahl key={g} grad={g} von={55} bis={106} b={10} wann={0.95 + Math.abs(g) / 300} />
              ))}
              {ZWISCHEN.map((g) => (
                <Strahl key={g} grad={g} von={55} bis={84} b={5.5} wann={1.15 + Math.abs(g) / 300} />
              ))}
            </g>
            <Scheibe r={46} />
          </g>
        </g>
        {/* Bergkette, Hügel, Reisterrassen */}
        <path
          d="M18 176L44 140L58 148L80 112L108 142L128 132L152 148L180 134L204 142L232 104L256 134L266 128L284 176z"
          fill={fern}
        />
        <path
          d="M80 112L108 142L96 152L86 130zM232 104L256 134L250 148L240 126zM180 134L204 142L192 152z"
          fill={licht(fern)}
        />
        <path d="M4 176Q40 136 96 150T204 148T296 176z" fill={P.gruen.licht} />
        <path d="M8 178Q70 146 150 162T292 178z" fill={P.gruen.grund} />
        <path
          d="M150 162Q206 172 262 164Q280 170 292 178Q222 176 150 167z"
          fill={licht(P.gruen.licht)}
          opacity="0.5"
        />
        <g transform="translate(40 172)">
          <Palme h={62} neig={-9} />
        </g>
        <g transform="translate(62 174)">
          <Palme h={44} neig={8} />
        </g>
        <g transform="translate(262 172)">
          <Palme h={54} neig={9} />
        </g>
        <rect y="174" width="300" height="26" rx="13" fill={mische(N.asphaltL, P.creme.schatten, 0.25)} />
        <path d="M14 175.5H286" stroke={P.creme.grund} strokeWidth="3" strokeLinecap="round" />
        <path
          d="M16 189H286"
          stroke={N.weiss}
          strokeWidth="2.4"
          strokeDasharray="16 12"
          strokeLinecap="round"
        />
        <g transform="translate(150 192) scale(0.4)">
          <g className="so-fahrt">
            <JeepneySeite route="" />
          </g>
        </g>
      </g>
    </svg>
  )
}

export function SonnenSeite() {
  const [runde, setRunde] = useState(0)
  const nur = new URLSearchParams(location.search).get('sonne')
  return (
    <div className="sonnen-seite" key={runde}>
      {nur !== '2' && (
        <section>
          <SonneMeer />
          <h1>Lektion geschafft!</h1>
          <p>14 neue Wörter gelernt</p>
          <button className="test-link" onClick={() => setRunde(runde + 1)}>
            Variante 1 (Meer): nochmal abspielen
          </button>
        </section>
      )}
      {nur !== '1' && (
        <section>
          <SonneHuegel />
          <h1>Lektion geschafft!</h1>
          <p>14 neue Wörter gelernt</p>
          <button className="test-link" onClick={() => setRunde(runde + 1)}>
            Variante 2 (Hügel): nochmal abspielen
          </button>
        </section>
      )}
    </div>
  )
}
