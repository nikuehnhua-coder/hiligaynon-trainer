// Wahrzeichen der Linie 5 (Nord-Iloilo) und Tapaz. Nach echten Vorbildern: Lichterfest in Pototan,
// Bulabog-Putian in Dingle, das Pferd Tamasak und der Fußballplatz in Barotac Nuevo, der Fährhafen von
// Dumangas, die Steinkirche von Banate, die Fischteiche von Ajuy, der Leuchtturm von Gigantes Norte (Carles),
// Balay Turun-an in Tapaz. Frei gestaltet: Anilao, Barotac Viejo, Concepcion, Sara, San Dionisio, Estancia.
import { licht, mische, N, P, schatten, tief } from './farben'
import {
  Block,
  Busch,
  F,
  Mangobaum,
  NipaHuette,
  Palme,
  Person,
  Schatten,
  Streifen,
} from './figuren'
import { Fassade, Gesims, Glockenturm, Hallendach, Nische, Pilaster, Portal, Ziegel } from './wz-teile'
import { Mangrove } from './wz-linie3'

const KALK = '#cdbf9f'
const WEISS = '#f6f1e4'

/** Lichterkette zwischen zwei Punkten: Schnur mit bunten Birnen. */
const Lichterkette = ({ a, b, durchhang = 12, n = 8 }: { a: [number, number]; b: [number, number]; durchhang?: number; n?: number }) => {
  const mx = (a[0] + b[0]) / 2
  const my = (a[1] + b[1]) / 2 + durchhang * 2
  const farben = [P.ocker.licht, P.rot.licht, WEISS, P.petrol.licht]
  return (
    <g>
      <path d={`M${a[0]} ${a[1]}Q${mx} ${my} ${b[0]} ${b[1]}`} stroke={F.trim} strokeWidth="0.9" fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 0.5) / n
        const x = (1 - t) ** 2 * a[0] + 2 * t * (1 - t) * mx + t * t * b[0]
        const y = (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * my + t * t * b[1]
        return <circle key={i} cx={x} cy={y + 2.4} r="2" fill={farben[i % 4]} />
      })}
    </g>
  )
}

/** Parol: Sternlaterne mit zwei Quasten. */
const Parol = ({ x, y, r = 10, f = P.rot.licht }: { x: number; y: number; r?: number; f?: string }) => {
  const stern = (k: number) =>
    Array.from({ length: 10 }, (_, i) => {
      const w = (i * Math.PI) / 5 - Math.PI / 2
      const q = i % 2 ? r * 0.45 * k : r * k
      return `${i ? 'L' : 'M'}${(x + Math.cos(w) * q).toFixed(1)} ${(y + Math.sin(w) * q).toFixed(1)}`
    }).join('') + 'z'
  return (
    <g>
      <path
        d={`M${x - r * 0.6} ${y + r * 0.8}v${r * 0.9}M${x + r * 0.6} ${y + r * 0.8}v${r * 0.9}`}
        stroke={P.ocker.grund}
        strokeWidth="1.8"
      />
      <path d={stern(1)} fill={f} />
      <path d={stern(0.6)} fill={P.ocker.licht} />
      <circle cx={x} cy={y} r={r * 0.2} fill={WEISS} />
    </g>
  )
}

/** Pototan: Plaza beim Lichterfest – Pavillon, hoher Lichterbaum mit Stern, Bögen aus Lampen. */
function Lichterplatz() {
  const baum = P.gruen.grund
  const lampen = [P.ocker.licht, P.rot.licht, WEISS]
  return (
    <g>
      <Schatten b={290} x={56} d={0.08} />
      {/* Lichterbaum rechts */}
      <g transform="translate(132 0)">
        <rect x="-5" y="-16" width="10" height="16" fill={F.holz} />
        <path d="M-58 -14L0 -206L58 -14z" fill={baum} />
        <path d="M0 -206L58 -14H14z" fill={licht(baum)} />
        <path d="M0 -206L-58 -14H-36z" fill={schatten(baum)} />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const y = -34 - i * 28
          const w = (206 + y) * 0.302
          return (
            <g key={i}>
              <path d={`M${-w} ${y}Q0 ${y + 22} ${w} ${y - 4}`} stroke={P.ocker.licht} strokeWidth="1.6" fill="none" />
              {Array.from({ length: 7 - i }, (_, j) => {
                const t = (j + 0.5) / (7 - i)
                return (
                  <circle
                    key={j}
                    cx={-w + 2 * w * t}
                    cy={y + 22 * 2 * t * (1 - t)}
                    r="3"
                    fill={lampen[(i + j) % 3]}
                  />
                )
              })}
            </g>
          )
        })}
        <Parol x={0} y={-210} r={16} f={P.ocker.licht} />
      </g>
      {/* Pavillon */}
      <g>
        <rect x="-62" y="-14" width="124" height="14" fill={F.stein} />
        <rect x="-62" y="-16" width="124" height="3" fill={licht(F.stein)} />
        <rect x="-18" y="-10" width="36" height="10" fill={F.steinS} />
        <path d="M-18 -5h36" stroke={licht(F.stein)} strokeWidth="1.4" />
        <rect x="-50" y="-74" width="100" height="58" fill={schatten(F.steinS)} opacity="0.35" />
        {[-52, -20, 14, 46].map((x) => (
          <g key={x}>
            <rect x={x} y="-76" width="7" height="60" fill={WEISS} />
            <rect x={x + 5} y="-76" width="2" height="60" fill="#ffffff" />
            <rect x={x} y="-76" width="1.6" height="60" fill={schatten(WEISS)} />
            <rect x={x - 2} y="-78" width="11" height="4" fill={WEISS} />
          </g>
        ))}
        <path
          d={Array.from({ length: 15 }, (_, i) => (Math.abs(-49 + i * 7) < 17 ? '' : `M${-49 + i * 7} -16v-12`)).join('')}
          stroke={WEISS}
          strokeWidth="1.8"
        />
        <path d="M-50 -28h31M19 -28h31" stroke={WEISS} strokeWidth="2.4" />
        <path d="M-68 -78L-20 -112H20L68 -78z" fill={F.dach} />
        <path d="M20 -112L68 -78H34L6 -112z" fill={licht(F.dach)} />
        <rect x="-68" y="-80" width="136" height="4" fill={schatten(F.dach)} />
        <path d="M-18 -112v-10h36v10z" fill={WEISS} />
        <path d="M-24 -122L0 -142L24 -122z" fill={F.dach} />
        <path d="M0 -142L24 -122H8z" fill={licht(F.dach)} />
        <path d="M0 -142v-9" stroke={F.trim} strokeWidth="1.8" />
        <circle cx="0" cy="-152" r="2.6" fill={F.gelb} />
        <Lichterkette a={[-66, -76]} b={[0, -76]} durchhang={6} n={7} />
        <Lichterkette a={[0, -76]} b={[66, -76]} durchhang={6} n={7} />
        <Parol x={-34} y={-52} r={8} />
        <Parol x={34} y={-52} r={8} f={P.blau.licht} />
      </g>
      <Lichterkette a={[62, -92]} b={[118, -120]} durchhang={12} n={7} />
      {/* Bogen aus Lampen über dem Weg */}
      <path d="M70 0V-34a16 16 0 0 1 32 0V0" stroke={P.petrol.licht} strokeWidth="4" fill="none" />
      {[-6, -18, -30].flatMap((y) => [70, 102].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="2" fill={P.ocker.licht} />))}
      <circle cx="86" cy="-50" r="2.2" fill={P.ocker.licht} />
      <Person x={-34} f={F.rose} hose={F.trim} />
      <Person x={86} f={F.blau} hose={F.trim} />
      <Person x={196} f={F.gelb} hose={F.blauS} />
    </g>
  )
}

/** Dingle: Kalkberg von Bulabog-Putian mit dem Eingang zur Höhle. */
function Hoehle() {
  const f = KALK
  return (
    <g>
      <path d="M-74 0V-70L-52 -128L-14 -150L12 -192L64 -206L104 -186L128 -142L176 -118L206 -58V0z" fill={f} />
      <path d="M64 -206L104 -186L128 -142L176 -118L206 -58V0H150L140 -70L104 -122z" fill={licht(f)} />
      <path d="M-74 0V-70L-52 -128L-14 -150L-26 -92L-44 -52L-40 0z" fill={schatten(f)} />
      <path d="M12 -192L64 -206L52 -172L22 -150L-14 -150z" fill={mische(f, licht(f), 0.4)} />
      {/* Klüfte und Rippen im Kalk */}
      <path
        d="M22 -150l-10 24 8 16M52 -172l14 26 -6 18M128 -142l-10 30 14 26M176 -118l-12 34 8 30M-44 -52l16 -14"
        stroke={schatten(f)}
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24 -148l-9 22M55 -171l13 25M131 -141l-9 29"
        stroke={licht(licht(f))}
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
      />
      {/* Höhle: äußerer Bogen, Tiefe, Tropfsteine */}
      <path d="M6 0C0 -44 14 -92 58 -96C104 -98 122 -52 118 0z" fill={tief(f)} />
      <path d="M16 0C10 -38 24 -80 60 -84C96 -86 110 -46 107 0z" fill="#3c4a4c" />
      <path d="M34 0C30 -26 42 -54 64 -56C88 -56 96 -28 94 0z" fill={N.dunkel} />
      <path
        d="M28 -66l4 22 5 -28zM42 -78l4 28 6 -30zM60 -84l3 18 5 -18zM76 -82l5 32 5 -26zM94 -68l3 20 4 -10z"
        fill={schatten(f)}
      />
      <path d="M24 0l5 -18 6 18zM88 0l5 -24 7 24z" fill={schatten(f)} />
      {/* Holzsteg mit Geländer in die Höhle */}
      <path d="M34 0L52 -12H76L92 0z" fill={F.holz} />
      <path d="M40 -4h46M46 -8h36" stroke={F.holzS} strokeWidth="1.2" />
      <path d="M32 0v-16M96 0v-16M52 -12v-12M77 -12v-12M32 -16L52 -24M96 -16L77 -24" stroke={P.holz.licht} strokeWidth="2" />
      {/* Fledermäuse */}
      {[
        [48, -112],
        [74, -120],
        [92, -108],
      ].map(([x, y]) => (
        <path key={x} d={`M${x} ${y}q-4 -5 -9 -2q4 1 5 5q2 -2 4 0q2 -2 4 0q1 -4 5 -5q-5 -3 -9 2z`} fill={F.trim} />
      ))}
      {/* Wald auf den Absätzen */}
      {[
        [-62, -84, 15],
        [-44, -134, 14],
        [-20, -154, 15],
        [6, -186, 13],
        [34, -204, 17],
        [66, -212, 18],
        [98, -194, 16],
        [126, -148, 15],
        [152, -132, 14],
        [178, -118, 16],
        [196, -78, 14],
      ].map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill={i % 2 ? P.gruen.grund : schatten(P.gruen.grund)} />
          <circle cx={x + r * 0.3} cy={y - r * 0.25} r={r * 0.62} fill={i % 2 ? P.gruen.licht : P.gruen.grund} />
        </g>
      ))}
      <path d="M150 -122q-2 26 4 44M160 -120q2 20 -2 32M-18 -146q-4 22 2 38" stroke={P.gruen.schatten} strokeWidth="2.2" fill="none" />
      <g transform="translate(-50 0)">
        <Busch b={52} />
      </g>
      <g transform="translate(168 0)">
        <Busch b={62} bluete />
      </g>
      {/* Wegweiser und Besucher mit Helm */}
      <path d="M-10 0v-34" stroke={F.holz} strokeWidth="3" />
      <path d="M-26 -36h28l7 6 -7 6h-28z" fill={P.ocker.grund} />
      <path d="M-20 -30h16" stroke={F.trim} strokeWidth="1.8" />
      <Person x={16} f={F.rose} hose={F.trim} />
      <Person x={118} f={F.blau} hose={F.holzS} />
    </g>
  )
}

/** Weißes Pferd Tamasak, steigend, als Denkmal. Fußpunkt der Hinterhufe bei (0, 0), etwa 70 breit. */
function Pferd() {
  const f = WEISS
  const s = schatten(f)
  return (
    <g>
      {/* Schweif */}
      <path d="M-22 -34C-40 -36 -44 -18 -38 -4C-34 -14 -32 -22 -18 -24z" fill={s} />
      {/* hinteres Beinpaar */}
      <path d="M-20 -30L-22 -16L-14 -8L-16 0H-8L-6 -10L-12 -18L-4 -28z" fill={s} />
      <path d="M-14 -34C-22 -22 -14 -16 -4 -12L-6 0H3L6 -14L-1 -20L10 -32z" fill={f} />
      {/* Rumpf */}
      <path d="M-24 -32C-26 -46 -10 -52 4 -56C16 -62 26 -66 30 -58C32 -46 22 -36 10 -30C-2 -24 -20 -20 -24 -32z" fill={f} />
      <path d="M-24 -32C-20 -24 -2 -26 10 -32C20 -38 28 -46 30 -56C32 -46 22 -36 10 -30C-2 -24 -20 -20 -24 -32z" fill={s} />
      {/* Vorderbeine in der Luft */}
      <path d="M24 -48L40 -46L42 -34L48 -34L47 -52L28 -58z" fill={s} />
      <path d="M22 -44L36 -36L34 -26L40 -24L44 -40L28 -54z" fill={f} />
      {/* Hals und Kopf */}
      <path d="M12 -58C14 -72 22 -84 34 -88L37 -94L40 -87C46 -84 52 -78 54 -74C54 -70 49 -69 46 -71L38 -73C34 -66 32 -60 30 -54z" fill={f} />
      <path d="M34 -88C22 -86 8 -76 6 -58L14 -58C16 -70 24 -80 36 -85z" fill={s} />
      <circle cx="42.5" cy="-80.5" r="1.3" fill={F.trim} />
    </g>
  )
}

/** Barotac Nuevo: das Pferd Tamasak auf seinem Sockel, dahinter der Fußballplatz mit Tribüne und Tor. */
function Tamasak() {
  return (
    <g>
      <Schatten b={300} x={60} d={0.08} />
      {/* Tribüne */}
      <g transform="translate(72 0)">
        <rect x="-70" y="-70" width="196" height="70" fill={schatten(F.steinS)} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x={-70} y={-26 - i * 14} width="196" height="14" fill={i % 2 ? F.steinS : F.stein} />
            <rect x={-70} y={-26 - i * 14} width="196" height="2.4" fill={licht(F.stein)} />
          </g>
        ))}
        {Array.from({ length: 19 }, (_, i) => {
          const reihe = (i * 7) % 4
          const x = -62 + i * 10
          const f = [P.rot.licht, P.blau.grund, P.ocker.grund, P.petrol.grund, WEISS][i % 5]
          return (
            <g key={i}>
              <path d={`M${x - 3.6} ${-26 - reihe * 14}v-5a3.6 3.6 0 0 1 7.2 0v5z`} fill={f} />
              <circle cx={x} cy={-36.5 - reihe * 14} r="2.8" fill="#c48f66" />
            </g>
          )
        })}
        {[-66, -2, 60, 120].map((x) => (
          <rect key={x} x={x} y="-122" width="4" height="122" fill={F.tealS} />
        ))}
        <path d="M-80 -116L-66 -138H124L136 -116z" fill={F.teal} />
        <path d="M70 -138H124L136 -116H86z" fill={licht(F.teal)} />
        <rect x="-80" y="-118" width="216" height="5" fill={F.tealS} />
        <Streifen x={-80} y={-113} b={216} d={1.1} />
        {[-50, -10, 30, 70, 110].map((x, i) => (
          <g key={x}>
            <path d={`M${x} -138v-20`} stroke={F.trim} strokeWidth="1.4" />
            <path d={`M${x} -158l14 4 -14 5z`} fill={[P.rot.grund, P.ocker.grund, P.blau.grund][i % 3]} />
          </g>
        ))}
      </g>
      {/* Tor */}
      <g transform="translate(150 0)">
        <path
          d="M-34 -44L-26 -4M-22 -44l6 40M-10 -44l4 40M2 -44v40M14 -44l-4 40M26 -44l-6 40M-36 -34h70M-34 -24h66M-32 -14h62"
          stroke="#ffffff"
          strokeWidth="0.9"
          opacity="0.75"
        />
        <path d="M-38 0V-46H38V0" stroke="#ffffff" strokeWidth="4" fill="none" strokeLinejoin="round" />
        <path d="M38 0V-46" stroke={schatten(WEISS)} strokeWidth="1.2" />
      </g>
      <Person x={150} f={P.ocker.grund} hose={F.trim} />
      <Person x={102} f={P.rot.grund} hose={WEISS} />
      <circle cx="116" cy="-4" r="4" fill="#ffffff" />
      <path d="M116 -6.4l2 1.6 -0.8 2.4h-2.4l-0.8 -2.4z" fill={F.trim} />
      {/* Sockel und Pferd */}
      <g transform="translate(0 0)">
        <rect x="-46" y="-8" width="92" height="8" fill={F.steinS} />
        <rect x="-46" y="-9.4" width="92" height="2" fill={licht(F.stein)} />
        <Block x={-34} y={-74} b={68} h={66} t={7} f={F.stein} />
        <Ziegel x={-34} y={-74} b={68} h={66} f={F.stein} saat={9} art="stein" dichte={0.7} />
        <Gesims x={-39} y={-80} b={80} f={F.stein} d={5} />
        <Gesims x={-37} y={-16} b={74} f={F.stein} d={4} />
        <rect x="-20" y="-56" width="40" height="24" rx="2" fill={P.ocker.schatten} />
        <rect x="-18" y="-54" width="36" height="20" rx="1.4" fill={P.ocker.grund} />
        <path d="M-12 -49h24M-12 -44h24M-8 -39h16" stroke={tief(P.ocker.grund)} strokeWidth="1.6" />
        <path d="M-30 -80Q0 -90 30 -80z" fill={P.gruen.schatten} />
        <g transform="translate(-6 -83) scale(1.32)">
          <Pferd />
        </g>
      </g>
      <g transform="translate(-54 0)">
        <Busch b={26} bluete />
      </g>
      <g transform="translate(54 0)">
        <Busch b={28} bluete />
      </g>
    </g>
  )
}

/** Dumangas: Fährterminal mit Wartehalle, Turm und wartenden Lastwagen (die Fähre liegt vorn im Wasser). */
function Faehrterminal() {
  const lkw = (x: number, f: string) => (
    <g transform={`translate(${x} 0)`}>
      <rect x="-32" y="-34" width="42" height="26" fill={f} />
      <rect x="-32" y="-34" width="42" height="3" fill={licht(f)} />
      <path d="M-24 -30v20M-16 -30v20M-8 -30v20M0 -30v20" stroke={schatten(f)} strokeWidth="1.2" />
      <path d="M12 -8V-28h12l8 10v10z" fill={WEISS} />
      <path d="M16 -25h7l6 8h-13z" fill={F.glas} />
      <rect x="-34" y="-9" width="67" height="4" fill={F.trim} />
      {[-24, -12, 22].map((r) => (
        <g key={r}>
          <circle cx={r} cy="-5" r="5.4" fill={F.reifen} />
          <circle cx={r} cy="-5" r="2" fill={F.chromS} />
        </g>
      ))}
    </g>
  )
  return (
    <g>
      <Schatten b={300} x={60} d={0.08} />
      {/* Kontrollturm */}
      <g transform="translate(168 0)">
        <Block x={-15} y={-138} b={30} h={138} t={6} f={WEISS} />
        <rect x="-15" y="-96" width="30" height="7" fill={P.rot.grund} />
        <rect x="-15" y="-60" width="30" height="7" fill={P.rot.grund} />
        <Nische x={-5} y={-84} b={10} h={16} wand={WEISS} />
        <Nische x={-5} y={-46} b={10} h={16} wand={WEISS} />
        <path d="M-24 -138h48l5 -26h-58z" fill={F.glas} />
        <path d="M8 -138h16l5 -26h-17z" fill="#e6f8f6" />
        <path d="M-12 -138l-3 -26M2 -138v-26M14 -138l3 -26" stroke={F.trim} strokeWidth="1.8" />
        <rect x="-26" y="-140" width="54" height="5" fill={schatten(WEISS)} />
        <rect x="-32" y="-170" width="66" height="7" fill={F.teal} />
        <path d="M0 -170v-26M-8 -188h16" stroke={F.trim} strokeWidth="2" />
        <circle cx="0" cy="-197" r="3" fill={P.rot.licht} />
      </g>
      {/* Wartehalle mit geschwungenem Dach */}
      <Block x={-74} y={-76} b={206} h={76} t={9} f={WEISS} />
      <rect x="-74" y="-12" width="206" height="12" fill={F.steinS} />
      {[-64, -30, 60, 94].map((x) => (
        <g key={x}>
          <rect x={x} y="-60" width="28" height="42" fill={F.trim} />
          <rect x={x + 1.8} y="-58" width="24.4" height="38" fill={F.glas} />
          <path d={`M${x + 14} -58v38M${x + 2} -40h24`} stroke={F.trim} strokeWidth="1.4" />
          <path d={`M${x + 5} -44l9 -12M${x + 18} -26l7 -10`} stroke="#f2fbf9" strokeWidth="1.8" opacity="0.8" />
        </g>
      ))}
      <rect x="6" y="-56" width="46" height="56" fill={N.dunkel} />
      <rect x="9" y="-53" width="18.4" height="53" fill={N.glasS} />
      <rect x="30.6" y="-53" width="18.4" height="53" fill={F.glas} />
      <path d="M-88 -72C-40 -124 90 -130 150 -82L148 -74H-88z" fill={F.teal} />
      <path d="M58 -114C98 -110 128 -100 150 -82L148 -74H100C96 -94 82 -106 58 -114z" fill={licht(F.teal)} />
      <path d="M-88 -72H148" stroke={F.tealS} strokeWidth="5" />
      <Streifen x={-88} y={-70} b={236} d={1.1} />
      {/* Schild: Schiff als Zeichen */}
      <g transform="translate(29 -92)">
        <circle r="17" fill={WEISS} />
        <circle r="14" fill={F.blau} />
        <path d="M-10 2h20l-3 6h-14zM-6 1v-5h12v5zM-1 -5v-4h4v4z" fill={WEISS} />
        <path d="M-10 10q3 -2.4 6 0t6 0t6 0" stroke={WEISS} strokeWidth="1.6" fill="none" />
      </g>
      {lkw(-44, P.ocker.grund)}
      {lkw(104, P.blau.grund)}
      <Person x={22} f={F.rose} hose={F.trim} />
      <Person x={40} f={F.gelb} hose={F.blauS} />
      {/* Schranke zur Rampe */}
      <rect x="196" y="-26" width="8" height="26" fill={F.gelb} />
      <path d="M200 -22H232" stroke={WEISS} strokeWidth="4" />
      <path d="M206 -22h7M220 -22h7" stroke={P.rot.grund} strokeWidth="4" />
    </g>
  )
}

/** Anilao: Dorfkirche mit einem Turm im Park, Mangobaum und Bänke (frei gestaltet). */
function ParkKirche() {
  const f = mische(WEISS, P.petrol.licht, 0.22)
  return (
    <g>
      <Schatten b={280} x={46} d={0.08} />
      <path d="M-8 -96L46 -142L136 -90z" fill={F.dachS} />
      <g transform="translate(40 0)">
        <Fassade b={118} h={94} f={f} giebel="dreieck" material="putz" saat={12} />
      </g>
      <Glockenturm x={-42} b={42} geschosse={[78, 48, 34]} f={f} helm="pyramide" material="putz" />
      <g transform="translate(156 0)">
        <Mangobaum h={118} />
      </g>
      {/* Parkbank und Blumenrabatte */}
      <g transform="translate(142 0)">
        <path d="M-16 0v-9M16 0v-9" stroke={F.trim} strokeWidth="2.4" />
        <rect x="-20" y="-11" width="40" height="3.4" fill={P.holz.licht} />
        <rect x="-20" y="-20" width="40" height="3" fill={F.holz} />
      </g>
      <Person x={142} f={F.rose} hose={F.trim} sitzt />
      {[-8, 88].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <Busch b={30} bluete />
        </g>
      ))}
      <Person x={62} f={F.gelb} hose={F.trim} />
    </g>
  )
}

/** Banate: Steinkirche aus dem 19. Jahrhundert, daneben trocknet Fisch auf Gestellen. */
function SteinkircheFisch() {
  const f = mische(P.creme.grund, P.terra.licht, 0.24)
  const fisch = (x: number, y: number) => (
    <g key={`${x}${y}`}>
      <path d={`M${x - 5} ${y}q5 -4 9 0l4 -2.6v5.2l-4 -2.6q-4 4 -9 0z`} fill={P.ocker.licht} />
      <circle cx={x - 2.6} cy={y - 0.4} r="0.7" fill={F.trim} />
    </g>
  )
  return (
    <g>
      <Schatten b={290} x={56} d={0.08} />
      <path d="M-40 -112L16 -158L112 -106z" fill={F.dachS} />
      <g transform="translate(12 0)">
        <Fassade b={130} h={112} f={f} giebel="geschwungen" stufen={1} saat={27} />
      </g>
      <Glockenturm x={104} b={52} geschosse={[86, 52, 38]} f={f} helm="kuppel" dach={F.teal} saat={33} />
      {/* Trockengestelle mit Fisch */}
      {[160, 206].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i ? 0 : -3})`}>
          <path d="M-20 0v-20M20 0v-24M-14 -4v-14M14 -4v-16" stroke={F.holz} strokeWidth="2.2" />
          <path d="M-25 -20L25 -26V-22L-25 -16z" fill={P.holz.licht} />
          <path d="M-25 -20L-18 -32L30 -38L25 -26z" fill="#dcbf86" />
          {[-14, -2, 10, 22].map((dx) => fisch(dx, -25 - dx * 0.12))}
          {[-9, 3, 15].map((dx) => fisch(dx, -31 - dx * 0.12))}
        </g>
      ))}
      <Person x={184} f={F.rose} hose={F.trim} />
      <g transform="translate(-58 0)">
        <Busch b={28} />
      </g>
      <Person x={44} f={F.blau} hose={F.trim} />
    </g>
  )
}

/** Barotac Viejo: Kirche St. Peter und Paul mit zwei gleichen Türmen (frei gestaltet). */
function ZweiTuerme() {
  const f = P.ocker.licht
  return (
    <g>
      <Schatten b={270} x={50} d={0.08} />
      <path d="M-10 -104L50 -146L110 -104z" fill={F.dachS} />
      <g transform="translate(50 0)">
        <Fassade b={104} h={106} f={f} giebel="stufen" stufen={1} material="putz" saat={51} />
      </g>
      <Glockenturm x={-24} b={48} geschosse={[92, 50, 36]} f={f} helm="spitz" dach={F.teal} material="putz" />
      <Glockenturm x={124} b={48} geschosse={[92, 50, 36]} f={f} helm="spitz" dach={F.teal} material="putz" />
      {/* breite Freitreppe */}
      <rect x="6" y="-4" width="88" height="4" fill={F.steinS} />
      <rect x="0" y="-1.8" width="100" height="1.8" fill={F.stein} />
      <g transform="translate(168 0)">
        <Palme h={96} neig={8} />
      </g>
      <Person x={18} f={F.rose} hose={F.trim} />
      <Person x={84} f={F.gelb} hose={F.blauS} />
    </g>
  )
}

/** Ajuy: Fischteiche mit Wächterhaus auf Pfählen, Schleuse und Mangroven. */
function Fischteiche() {
  const wasser = '#6fb7b2'
  return (
    <g>
      {/* Dämme und Teiche, flach hintereinander */}
      <path d="M-76 0V-20H214V0z" fill={P.gruen.licht} />
      <path d="M-70 -22H206L214 -42H-60z" fill={schatten('#b89b70')} />
      <path d="M-58 -26H54L60 -38H-50z" fill={wasser} />
      <path d="M68 -26H200L204 -38H74z" fill={wasser} />
      <path d="M-40 -32h30M4 -30h34M84 -31h40M150 -33h34" stroke="#d9f1ec" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M-72 -4H46L52 -18H-66z" fill={wasser} />
      <path d="M92 -4H212V-18H96z" fill={wasser} />
      <path d="M-54 -10h36M-4 -13h28M112 -10h34M166 -13h30" stroke="#d9f1ec" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M-76 -20H214" stroke={licht('#b89b70')} strokeWidth="3" />
      {/* Mangroven am Rand */}
      <g transform="translate(-48 -38)">
        <Mangrove x={0} h={86} />
      </g>
      <g transform="translate(176 -38)">
        <Mangrove x={0} h={74} />
      </g>
      {/* Wächterhaus */}
      <g transform="translate(70 -12)">
        <NipaHuette b={128} />
      </g>
      {/* Schleuse */}
      <g transform="translate(70 0)">
        <rect x="-20" y="-24" width="7" height="24" fill={F.steinS} />
        <rect x="13" y="-24" width="7" height="24" fill={F.stein} />
        <rect x="-13" y="-17" width="26" height="14" fill={F.holz} />
        <path d="M-13 -12h26M-13 -7h26" stroke={F.holzS} strokeWidth="1.2" />
        <rect x="-22" y="-28" width="44" height="4.6" fill={P.holz.licht} />
        <path d="M-11 -3h22" stroke="#f2fbf9" strokeWidth="3" strokeLinecap="round" />
      </g>
      {/* springender Fisch und Reiher */}
      <path d="M-24 -20q8 -14 17 -5l5 -4v8l-5 -2q-7 6 -17 3z" fill={F.chromS} />
      <g transform="translate(136 -4)">
        <path d="M-1 0v-15M3 0v-15" stroke={F.gelbS} strokeWidth="1.3" />
        <path d="M-9 -16q2 -10 13 -8q4 -2 3 -14q0 -5 5 -5l6 3 -7 1q-2 10 -3 15q-2 9 -17 8z" fill="#ffffff" />
      </g>
      <Person x={-22} f={F.gelb} hose={F.trim} />
      <path d="M-14 -20l30 -34" stroke={P.holz.licht} strokeWidth="1.8" />
      <path d="M16 -54q8 20 -2 38" stroke={F.trim} strokeWidth="0.7" fill="none" />
    </g>
  )
}

/** Concepcion: Aussichtsturm aus Holz am Strand, davor geht es zu den Inseln (Insel vorn im Wasser). */
function Aussichtsturm() {
  const holz = P.holz.licht
  return (
    <g>
      <Schatten b={230} x={56} d={0.08} />
      <g transform="translate(-50 0)">
        <Palme h={150} neig={-14} />
      </g>
      <g transform="translate(150 0)">
        <Palme h={176} neig={18} />
      </g>
      {/* Turm: vier Stützen, Kreuzstreben, zwei Plattformen, Nipa-Dach */}
      <g transform="translate(50 0)">
        <path d="M-34 0L-24 -150M34 0L24 -150" stroke={F.holz} strokeWidth="6" />
        <path d="M-14 0L-10 -150M14 0L10 -150" stroke={F.holzS} strokeWidth="4" />
        <path d="M-33 -8L28 -64M33 -8L-28 -64M-28 -76L25 -128M28 -76L-25 -128" stroke={F.holz} strokeWidth="2.8" />
        <rect x="-38" y="-74" width="76" height="6" fill={holz} />
        <rect x="-38" y="-69" width="76" height="2.4" fill={F.holzS} />
        <path d="M-37 -92H37M-37 -92V-74M37 -92V-74M-18 -92v18M0 -92v18M18 -92v18" stroke={holz} strokeWidth="2.6" />
        <rect x="-44" y="-142" width="88" height="7" fill={holz} />
        <rect x="-44" y="-136" width="88" height="2.6" fill={F.holzS} />
        <path d="M-38 -186V-142M38 -186V-142M-13 -186v44M13 -186v44" stroke={F.holz} strokeWidth="4" />
        <path d="M-43 -160H43M-43 -160V-142M43 -160V-142M-28 -160v18M28 -160v18M0 -160v18" stroke={holz} strokeWidth="2.4" />
        <g transform="translate(-22 -142)">
          <Person f={F.rose} hose={F.trim} />
        </g>
        <path d="M-60 -178L-14 -220H14L60 -178z" fill="#c69a55" />
        <path d="M14 -220L60 -178H30L4 -220z" fill="#dcb870" />
        <path d="M-60 -178l5 7 6 -7 6 7 6 -7 6 7 6 -7 6 7 6 -7 6 7 6 -7 6 7 6 -7 6 7 6 -7 6 7 6 -7 6 7 6 -7 6 7 6 -7z" fill="#a87c3e" />
        <path d="M-46 -187H46M-36 -196H36M-26 -206H26" stroke="#a87c3e" strokeWidth="1.5" />
        {/* Leiter */}
        <path d="M40 0L30 -72M52 0L42 -72" stroke={holz} strokeWidth="2.6" />
        <path d={Array.from({ length: 8 }, (_, i) => `M${39.4 - i * 1.2} ${-6 - i * 8.4}h12`).join('')} stroke={holz} strokeWidth="2.2" />
      </g>
      {/* Boote-Verleih: Schild und Rettungsring */}
      <g transform="translate(-14 0)">
        <path d="M-14 0v-30M14 0v-30" stroke={F.holz} strokeWidth="3" />
        <rect x="-20" y="-42" width="40" height="22" rx="2" fill={F.teal} />
        <path d="M-13 -30h26l-4 6h-18zM0 -31v-8l8 7z" fill={WEISS} />
      </g>
      <g transform="translate(122 -16)">
        <circle r="8" fill="none" stroke={P.rot.grund} strokeWidth="5" />
        <path d="M-8 0h1M7 0h1M0 -8v1M0 7v1" stroke={WEISS} strokeWidth="6" />
      </g>
      <path d="M122 0v-8" stroke={F.holz} strokeWidth="3" />
      <Person x={112} f={F.blau} hose={F.gelb} />
    </g>
  )
}

/** Sara: altes Rathaus mit Säulengang, Balkon und Uhr (frei gestaltet). */
function Rathaus() {
  const f = WEISS
  const uhr = (
    <g transform="translate(60 -164)">
      <circle r="13" fill={F.trim} />
      <circle r="10.8" fill="#ffffff" />
      <path d="M0 0V-7.4M0 0L5.4 2.8" stroke={F.trim} strokeWidth="1.9" strokeLinecap="round" />
      {[0, 90, 180, 270].map((w) => (
        <path key={w} d="M0 -9.6v2" stroke={F.trim} strokeWidth="1.4" transform={`rotate(${w})`} />
      ))}
    </g>
  )
  return (
    <g>
      <Schatten b={290} x={60} d={0.08} />
      {/* Uhrturm */}
      <Block x={36} y={-184} b={48} h={70} t={7} f={f} />
      <Gesims x={32} y={-188} b={58} f={f} d={4} />
      {uhr}
      <path d="M34 -188C36 -212 52 -222 60 -224C68 -222 86 -212 88 -188z" fill={F.dach} />
      <path d="M60 -224C68 -222 86 -212 88 -188H74C74 -206 68 -218 60 -224z" fill={licht(F.dach)} />
      <path d="M60 -224v-26" stroke={F.trim} strokeWidth="2" />
      <path d="M61 -249h20v6h-20z" fill={P.blau.grund} />
      <path d="M61 -243h20v6h-20z" fill={P.rot.grund} />
      <path d="M61 -249l8 6 -8 6z" fill="#ffffff" />
      {/* Baukörper */}
      <Block x={-66} y={-108} b={252} h={108} t={9} f={f} />
      <path d="M-76 -108L-54 -128H176L200 -108z" fill={F.dach} />
      <path d="M110 -128H176L200 -108H126z" fill={licht(F.dach)} />
      <Gesims x={-72} y={-110} b={268} f={f} d={4} />
      {/* Obergeschoss mit Capiz-Fenstern */}
      {[-54, -22, 114, 146].map((x) => (
        <g key={x}>
          <rect x={x} y="-94" width="24" height="30" fill={F.holzS} />
          {[0, 1, 2].flatMap((i) =>
            [0, 1, 2].map((j) => (
              <rect key={`${i}${j}`} x={x + 2 + i * 7} y={-92 + j * 9} width="6" height="8" fill="#f1ead2" />
            )),
          )}
          <rect x={x - 2} y="-64" width="28" height="3" fill={schatten(f)} />
        </g>
      ))}
      {/* Erdgeschoss: Bögen */}
      {[-56, -24, 112, 144].map((x) => (
        <Nische key={x} x={x} y={-46} b={26} h={46} wand={f} innen={N.dunkel} />
      ))}
      <Gesims x={-68} y={-56} b={256} f={f} d={3} />
      {/* Mittelteil: Portikus mit Giebel */}
      <path d="M8 -116L60 -146L112 -116z" fill={f} />
      <path d="M8 -116L60 -146L112 -116" stroke={schatten(f)} strokeWidth="2" fill="none" />
      <rect x="6" y="-118" width="108" height="6" fill={licht(f)} />
      <rect x="6" y="-112" width="108" height="2" fill={schatten(f)} />
      <rect x="14" y="-110" width="92" height="110" fill={mische(f, P.ocker.grund, 0.28)} />
      <Nische x={48} y={-102} b={24} h={42} wand={f} innen={F.glas} />
      <g transform="translate(60 0)">
        <Portal b={28} h={50} wand={f} />
      </g>
      {[14, 34, 78, 98].map((x) => (
        <Pilaster key={x} x={x} y={-110} b={8} h={106} f={f} />
      ))}
      <rect x="10" y="-60" width="100" height="4" fill={licht(f)} />
      <path d={Array.from({ length: 19 }, (_, i) => `M${14 + i * 5.2} -60v-9`).join('')} stroke={f} strokeWidth="1.8" />
      <path d="M12 -69H108" stroke={licht(f)} strokeWidth="2.4" />
      <Streifen x={12} y={-56} b={96} d={1.1} />
      <g transform="translate(-52 0)">
        <Busch b={30} bluete />
      </g>
      <g transform="translate(176 0)">
        <Busch b={30} bluete />
      </g>
      <Person x={20} f={F.blau} hose={F.trim} />
      <Person x={102} f={F.rose} hose={F.trim} />
    </g>
  )
}

/** Breite Schirmkrone aus vielen Laubballen auf ausladenden Ästen: Schatten unten links, Licht oben rechts. */
function Regenbaum() {
  const ballen = [
    // hinten und unten: dunkel
    [-58, -112, 24, 0], [-22, -106, 26, 0], [24, -112, 24, 0], [70, -108, 26, 0], [116, -112, 26, 0], [160, -110, 24, 0], [188, -120, 18, 0],
    // Mitte
    [-52, -134, 27, 1], [-14, -146, 32, 1], [32, -152, 32, 1], [80, -156, 34, 1], [128, -146, 32, 1], [168, -132, 27, 1],
    // oben, im Licht
    [-34, -158, 20, 2], [6, -176, 25, 2], [48, -186, 27, 2], [92, -188, 27, 2], [134, -172, 24, 2], [166, -150, 18, 2],
  ]
  const f = [P.gruen.schatten, P.gruen.grund, mische(P.gruen.grund, P.gruen.licht, 0.55)]
  return (
    <g>
      {/* Stamm mit Brettwurzeln und Ästen */}
      <path
        d="M36 0C46 -20 46 -44 34 -66C18 -90 -10 -98 -34 -112L-28 -120C0 -112 26 -102 44 -84C46 -104 40 -122 34 -140H46C52 -122 58 -108 62 -92C72 -112 84 -126 100 -140L110 -134C94 -116 84 -102 78 -84C98 -104 124 -110 150 -120L154 -112C126 -100 100 -88 86 -62C78 -42 80 -20 90 0z"
        fill={F.holz}
      />
      <path d="M78 -84C98 -104 124 -110 150 -120L154 -112C126 -100 100 -88 86 -62C78 -42 80 -20 90 0H76C70 -30 70 -60 78 -84z" fill={P.holz.licht} />
      <path d="M36 0C46 -20 46 -44 34 -66L42 -62C54 -40 52 -18 48 0z" fill={F.holzS} />
      <path d="M60 -10q-4 -24 2 -46M68 -20q-1 -14 2 -26" stroke={F.holzS} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      {ballen.map(([x, y, r, s], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={f[s]} />
      ))}
      {ballen
        .filter(([, , , s]) => s > 0)
        .map(([x, y, r, s], i) => (
          <circle key={i} cx={x + r * 0.32} cy={y - r * 0.3} r={r * 0.52} fill={s === 2 ? P.gruen.licht : f[2]} />
        ))}
      {/* rosa Blütenpinsel */}
      {[[-46, -140], [-18, -168], [10, -150], [30, -190], [62, -166], [84, -200], [112, -168], [140, -182], [156, -142], [178, -134], [-64, -118], [96, -126]].map(([x, y]) => (
        <g key={`${x}${y}`}>
          <circle cx={x} cy={y} r="3.4" fill={P.rot.licht} />
          <circle cx={x + 1} cy={y - 1} r="1.6" fill="#f0c9bd" />
        </g>
      ))}
    </g>
  )
}

/** San Dionisio: riesiger alter Regenbaum auf der Plaza, darunter Bänke und Händler (frei gestaltet). */
function AlterBaum() {
  return (
    <g>
      <Schatten b={320} x={60} d={0.13} />
      <Regenbaum />
      {/* gemauerter Ring um den Stamm */}
      <g transform="translate(60 0)">
        <path d="M-52 0V-14H52V0z" fill={F.steinS} />
        <rect x="-55" y="-17" width="110" height="5" fill={F.stein} />
        <rect x="-55" y="-18" width="110" height="1.8" fill={licht(F.stein)} />
      </g>
      {[-34, 0, 38].map((x, i) => (
        <g key={x} transform={`translate(${60 + x} -10)`}>
          <Person f={[F.rose, F.gelb, F.blau][i]} hose={F.trim} sitzt />
        </g>
      ))}
      {/* Eiswagen */}
      <g transform="translate(158 0)">
        <rect x="-22" y="-26" width="40" height="18" rx="3" fill={P.petrol.licht} />
        <rect x="-22" y="-26" width="40" height="4" rx="2" fill={WEISS} />
        <path d="M-14 -18h8M-2 -18h8" stroke={WEISS} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M-2 -26V-56" stroke={F.trim} strokeWidth="1.6" />
        <path d="M-26 -50Q-2 -74 22 -50z" fill={P.rot.licht} />
        <path d="M-10 -50Q-6 -62 -2 -62Q2 -62 6 -50z" fill={WEISS} />
        <circle cx="-12" cy="-6" r="6" fill={F.reifen} />
        <circle cx="10" cy="-6" r="6" fill={F.reifen} />
        <circle cx="-12" cy="-6" r="2" fill={F.chromS} />
        <circle cx="10" cy="-6" r="2" fill={F.chromS} />
        <path d="M18 -22l10 -5" stroke={F.trim} strokeWidth="2.2" />
      </g>
      <Person x={192} f={WEISS} hose={F.blauS} />
      <Person x={-34} f={F.gelb} hose={F.trim} />
      {/* Schaukel am Ast */}
      <path d="M-16 -100V-22M2 -100V-22" stroke={P.holz.licht} strokeWidth="1.6" />
      <rect x="-20" y="-23" width="26" height="3.4" fill={F.holz} />
    </g>
  )
}

/** Estancia: große Fischhalle am Hafen mit Kisten, Eis und Waage (die Kutter liegen vorn im Wasser). */
function Fischhalle() {
  const kiste = (x: number, y: number, f: string) => (
    <g key={`${x}${y}`}>
      <rect x={x} y={y} width="24" height="11" fill={f} />
      <rect x={x} y={y} width="24" height="2.4" fill={licht(f)} />
      <path d={`M${x + 3} ${y + 6}h18`} stroke={schatten(f)} strokeWidth="1.4" />
      <path d={`M${x + 2} ${y}q4 -5 8 0q3 -5 7 0q2 -4 5 0z`} fill={F.chrom} />
    </g>
  )
  return (
    <g>
      <Schatten b={320} x={64} d={0.08} />
      {/* Eiswerk dahinter mit Silo */}
      <Block x={126} y={-150} b={58} h={150} t={8} f={P.blau.licht} />
      {[-128, -100, -72].map((y) => (
        <g key={y}>
          <rect x="136" y={y} width="14" height="14" fill={F.trim} />
          <rect x="137.4" y={y + 1.4} width="11.2" height="11.2" fill={F.glas} />
          <rect x="160" y={y} width="14" height="14" fill={F.trim} />
          <rect x="161.4" y={y + 1.4} width="11.2" height="11.2" fill={F.glas} />
        </g>
      ))}
      <Gesims x={122} y={-154} b={70} f={P.blau.licht} d={4} />
      <rect x="140" y="-184" width="30" height="30" fill={F.chrom} />
      <rect x="162" y="-184" width="8" height="30" fill={F.chromL} />
      <path d="M140 -184q15 -12 30 0z" fill={F.chromS} />
      <path d="M140 -172h30" stroke={F.chromS} strokeWidth="1.6" />
      {/* Halle */}
      <rect x="-72" y="-86" width="216" height="86" fill="#3f6a6c" />
      <rect x="-72" y="-86" width="216" height="24" fill={N.dunkel} />
      <Hallendach x={-78} y={-86} b={228} h={58} f={P.terra.grund} />
      <path
        d={Array.from({ length: 9 }, (_, i) => `M${-56 + i * 23} -89L${26 + i * 2.6} ${-134 + Math.abs(i - 4) * 2}`).join('')}
        stroke={P.terra.schatten}
        strokeWidth="1.2"
        opacity="0.6"
      />
      {/* Fisch als Schild */}
      <g transform="translate(36 -108)">
        <ellipse rx="34" ry="15" fill={WEISS} />
        <path d="M-22 0q14 -13 32 0l12 -8v16l-12 -8q-18 13 -32 0z" fill={P.blau.grund} />
        <circle cx="-13" cy="-1.6" r="1.8" fill={WEISS} />
      </g>
      {[-72, -20, 34, 88, 138].map((x) => (
        <g key={x}>
          <rect x={x} y="-84" width="7" height="84" fill={F.stein} />
          <rect x={x + 5} y="-84" width="2" height="84" fill={licht(F.stein)} />
        </g>
      ))}
      {[-42, 8, 62, 114].map((x) => (
        <g key={x}>
          <path d={`M${x} -84v12`} stroke={F.trim} strokeWidth="1.2" />
          <path d={`M${x - 7} -66q7 -12 14 0z`} fill={F.gelb} />
        </g>
      ))}
      {/* Tische mit Kisten */}
      {[-56, 0, 50, 100].flatMap((x, i) => [
        <rect key={`t${x}`} x={x - 4} y="-14" width="36" height="14" fill={F.steinS} />,
        kiste(x, -25, [P.petrol.grund, P.rot.licht, P.ocker.grund, P.blau.grund][i]),
        ...(i % 2 ? [] : [kiste(x + 3, -37, P.petrol.licht)]),
      ])}
      {/* Netzhaufen und Boje */}
      <path d="M150 0q4 -22 26 -20q24 2 26 20z" fill={P.gruen.schatten} />
      <path d="M156 -6q16 -16 40 -2M162 -14q14 -8 28 0M170 0q4 -14 0 -20M186 0q0 -10 -4 -19" stroke={P.gruen.licht} strokeWidth="1.2" fill="none" />
      <circle cx="198" cy="-6" r="6.5" fill={P.terra.licht} />
      <Person x={-12} f={F.gelb} hose={F.trim} />
      <Person x={42} f={F.rose} hose={F.blauS} />
      <Person x={92} f={WEISS} hose={F.trim} />
    </g>
  )
}

/** Carles: der weiße Leuchtturm von Gigantes Norte mit dem alten Wärterhaus. */
function GigantesLeuchtturm() {
  const f = WEISS
  return (
    <g>
      <Schatten b={260} x={54} d={0.08} />
      {/* Kalkfelsen dahinter */}
      <path d="M96 0V-52L112 -92L140 -104L166 -80L190 -72L206 -34V0z" fill={KALK} />
      <path d="M140 -104L166 -80L190 -72L206 -34V0H172L160 -44z" fill={licht(KALK)} />
      <path d="M112 -92l8 30 -8 26M150 -78l-6 28" stroke={schatten(KALK)} strokeWidth="2" fill="none" />
      {[108, 128, 146, 168, 188].map((x, i) => (
        <circle key={x} cx={x} cy={[-88, -102, -102, -84, -74][i]} r={[10, 12, 11, 11, 10][i]} fill={i % 2 ? P.gruen.licht : P.gruen.grund} />
      ))}
      {/* Wärterhaus, verwittert: Backstein mit Putzresten */}
      <Block x={56} y={-54} b={84} h={54} t={7} f={P.terra.licht} />
      <Ziegel x={56} y={-54} b={84} h={54} f={P.terra.licht} saat={77} dichte={0.8} />
      <path d="M50 -54L68 -80H132L148 -54z" fill={F.dach} />
      <path d="M108 -80H132L148 -54H120z" fill={licht(F.dach)} />
      <Nische x={64} y={-40} b={14} h={22} wand={P.terra.licht} innen={N.dunkel} />
      <Nische x={90} y={-40} b={16} h={40} wand={P.terra.licht} innen={F.holzS} />
      <Nische x={118} y={-40} b={14} h={22} wand={P.terra.licht} innen={N.dunkel} />
      {/* Turm */}
      <g transform="translate(10 0)">
        <rect x="-34" y="-12" width="68" height="12" fill={F.steinS} />
        <rect x="-34" y="-14" width="68" height="3" fill={licht(F.stein)} />
        <path d="M-24 -12L-14 -176H14L24 -12z" fill={f} />
        <path d="M4 -176H14L24 -12H8z" fill="#ffffff" />
        <path d="M-24 -12L-14 -176H-9L-16 -12z" fill={schatten(f)} />
        {[-40, -86, -132].map((y) => (
          <g key={y}>
            <path d={`M-4 ${y + 14}v-12a4 4 0 0 1 8 0v12z`} fill={F.trim} />
            <path d={`M-2.6 ${y + 13}v-10a2.6 2.6 0 0 1 5.2 0v10z`} fill={F.glas} />
          </g>
        ))}
        <path d="M-8 -12v-20a8 8 0 0 1 16 0v20z" fill={F.holzS} />
        {/* Galerie und Laterne */}
        <path d="M-14 -176L-22 -186H22L14 -176z" fill={schatten(f)} />
        <rect x="-25" y="-190" width="50" height="4.6" fill={f} />
        <path d="M-24 -202H24M-24 -202v12M-12 -202v12M0 -202v12M12 -202v12M24 -202v12" stroke={F.trim} strokeWidth="1.5" />
        <rect x="-11" y="-214" width="22" height="24" fill={F.trim} />
        <rect x="-9" y="-212" width="18" height="20" fill="#ffe9a6" />
        <path d="M-3 -212v20M3 -212v20" stroke={F.trim} strokeWidth="1.2" />
        <path d="M-15 -214C-12 -226 -4 -230 0 -231C4 -230 12 -226 15 -214z" fill={F.dach} />
        <path d="M0 -231C4 -230 12 -226 15 -214H8C8 -222 4 -228 0 -231z" fill={licht(F.dach)} />
        <path d="M0 -231v-9" stroke={F.trim} strokeWidth="1.8" />
      </g>
      <g transform="translate(-50 0)">
        <Palme h={104} neig={-12} />
      </g>
      <Person x={46} f={F.rose} hose={F.trim} />
      <g transform="translate(156 0)">
        <Busch b={44} />
      </g>
    </g>
  )
}

/** Tapaz: Balay Turun-an, das Haus der Panay Bukidnon, in dem Gesänge, Tanz und Stickerei gelehrt werden.
 *  Großes Haus auf Pfählen, bestickte Bahnen, Gong und Trommel; dahinter die Berge. */
function BalayTurunan({ alt = false }: { alt?: boolean }) {
  const dach = alt ? '#a98a5c' : '#c69a55'
  const wand = alt ? '#cdb483' : '#dcbf86'
  // Bestickte Bahn: Rauten und Zacken in Rot, Gelb, Weiß auf dunklem Stoff (vereinfacht)
  const bahn = (x: number) => (
    <g transform={`translate(${x} -62)`}>
      <rect x="-7" y="0" width="14" height="38" fill={P.rot.schatten} />
      {[6, 19, 32].map((y) => (
        <g key={y}>
          <path d={`M0 ${y - 5}l5 5 -5 5 -5 -5z`} fill={P.ocker.licht} />
          <path d={`M0 ${y - 2}l2 2 -2 2 -2 -2z`} fill={P.rot.grund} />
        </g>
      ))}
      <path d="M-5 12.5h10M-5 25.5h10" stroke={WEISS} strokeWidth="1.2" />
    </g>
  )
  return (
    <g>
      <Schatten b={270} x={60} d={0.08} />
      {/* Hügel mit Terrassen */}
      <path d="M-70 0V-46Q-40 -96 10 -104Q60 -168 124 -140Q184 -120 214 -52V0z" fill={P.gruen.grund} />
      <path d="M124 -140Q184 -120 214 -52V0H150Q170 -70 124 -140z" fill={P.gruen.licht} />
      <path d="M150 -106Q180 -90 194 -62M158 -84Q182 -70 196 -42M162 -58Q184 -50 200 -24M-54 -52Q-34 -76 -4 -84" stroke={P.gruen.schatten} strokeWidth="2" fill="none" />
      {/* Haus auf Pfählen */}
      <g transform="translate(62 0)">
        {[-74, -40, -4, 32, 68].map((x) => (
          <g key={x}>
            <rect x={x} y="-34" width="6" height="34" fill={F.holz} />
            <rect x={x + 4} y="-34" width="2" height="34" fill={P.holz.licht} />
          </g>
        ))}
        <rect x="-84" y="-38" width="170" height="6" fill={P.holz.licht} />
        <rect x="-84" y="-33" width="170" height="2.4" fill={F.holzS} />
        <rect x="-76" y="-84" width="154" height="46" fill={wand} />
        <path
          d={Array.from({ length: 19 }, (_, i) => `M${-72 + i * 8} -84v46`).join('') + 'M-76 -70H78M-76 -54H78'}
          stroke={schatten(wand)}
          strokeWidth="1"
          opacity="0.7"
        />
        <rect x="-14" y="-78" width="28" height="40" fill={F.holzS} />
        <rect x="-11" y="-75" width="22" height="37" fill={N.dunkel} />
        <rect x="-64" y="-74" width="20" height="18" fill={N.dunkel} />
        <rect x="48" y="-74" width="20" height="18" fill={N.dunkel} />
        <path d="M-66 -56h24M46 -56h24" stroke={P.holz.licht} strokeWidth="2.6" />
        {/* hohes Nipa-Dach */}
        <path d="M-98 -78L-46 -168H48L100 -78z" fill={dach} />
        <path d="M48 -168L100 -78H58L18 -168z" fill={licht(dach)} />
        <path d="M-98 -78L-46 -168H-36L-76 -78z" fill={schatten(dach)} />
        <path d="M-88 -94H90M-78 -112H80M-68 -130H70M-57 -148H59" stroke={schatten(dach)} strokeWidth="2" opacity="0.8" />
        <path
          d={`M-98 -79${Array.from({ length: 22 }, () => 'l4.5 7 4.5 -7').join('')}z`}
          fill={schatten(dach)}
        />
        <rect x="-50" y="-173" width="102" height="7" rx="3" fill={F.holz} />
        <path d="M-50 -170l-9 -13M52 -170l9 -13" stroke={F.holz} strokeWidth="4" strokeLinecap="round" />
        {bahn(-28)}
        {bahn(28)}
        {/* Treppe */}
        <path d="M-10 -34L-16 0M12 -34L18 0" stroke={P.holz.licht} strokeWidth="3" />
        <path d="M-12 -26h25M-13 -17h28M-15 -8h31" stroke={P.holz.licht} strokeWidth="3" />
      </g>
      {/* Gong im Gestell und Trommel */}
      <g transform="translate(-36 0)">
        <path d="M-20 0V-46M20 0V-46M-24 -46H24" stroke={F.holz} strokeWidth="4" strokeLinecap="round" />
        <path d="M0 -46v9" stroke={F.trim} strokeWidth="1.4" />
        <circle cy="-24" r="13" fill={P.ocker.schatten} />
        <circle cy="-24" r="11" fill={P.ocker.grund} />
        <circle cx="1.6" cy="-25" r="4.6" fill={P.ocker.licht} />
      </g>
      <g transform="translate(122 0)">
        <path d="M-10 -26L-7 0H7L10 -26z" fill={F.holz} />
        <path d="M4 -26L3 0H7L10 -26z" fill={P.holz.licht} />
        <ellipse cy="-26" rx="10" ry="3.4" fill={WEISS} />
        <path d="M-9 -20l4 12 5 -12 5 12 4 -12" stroke={P.ocker.licht} strokeWidth="1.2" fill="none" />
      </g>
      <Person x={-8} f={P.rot.grund} hose={F.trim} />
      <Person x={142} f={P.rot.licht} hose={P.blau.schatten} />
      <g transform="translate(192 0)">
        <Busch b={44} />
      </g>
    </g>
  )
}

export const WAHRZEICHEN_LINIE5 = {
  Pototan: { name: 'Lichterfest', links: -70, rechts: 204, bild: <Lichterplatz /> },
  Dingle: { name: 'Bulabog-Putian', links: -76, rechts: 208, bild: <Hoehle /> },
  'Barotac Nuevo': { name: 'Tamasak', links: -66, rechts: 212, bild: <Tamasak /> },
  Dumangas: { name: 'Fährhafen', links: -90, rechts: 234, bild: <Faehrterminal /> },
  Anilao: { name: 'Kirche', links: -68, rechts: 210, bild: <ParkKirche />, patina: { von: -66, bis: 104, oben: -220 } },
  Banate: { name: 'Steinkirche', links: -74, rechts: 236, bild: <SteinkircheFisch />, patina: { von: -58, bis: 134, oben: -240 } },
  'Barotac Viejo': { name: 'Kirche', links: -56, rechts: 190, bild: <ZweiTuerme />, patina: { von: -50, bis: 152, oben: -270 } },
  Ajuy: { name: 'Fischteiche', links: -78, rechts: 216, bild: <Fischteiche /> },
  Concepcion: { name: 'Aussichtsturm', links: -76, rechts: 184, bild: <Aussichtsturm /> },
  Sara: { name: 'Rathaus', links: -76, rechts: 200, bild: <Rathaus />, patina: { von: -68, bis: 190, oben: -230 } },
  'San Dionisio': { name: 'Alter Regenbaum', links: -76, rechts: 206, bild: <AlterBaum /> },
  Estancia: { name: 'Fischhalle', links: -86, rechts: 208, bild: <Fischhalle />, patina: { von: -78, bis: 190, oben: -190 } },
  Carles: { name: 'Leuchtturm', links: -72, rechts: 210, bild: <GigantesLeuchtturm />, patina: { von: -26, bis: 146, oben: -190 } },
  Tapaz: { name: 'Balay Turun-an', links: -72, rechts: 216, bild: <BalayTurunan />, alt: <BalayTurunan alt /> },
}
