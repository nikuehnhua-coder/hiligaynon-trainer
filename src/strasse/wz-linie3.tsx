// Wahrzeichen der Linie 3 (Negros Occidental). Motive wie im alten Lernpfad (src/Landschaft.tsx).
import { licht, mische, P, schatten } from './farben'
import { Bangka, Block, Bogen, F, Laubbaum, NipaHuette, Palme, Person, Schatten } from './figuren'
import { Gesims, Hallendach, nachRechts, Nische, Wasser, Ziegel } from './wz-teile'

const ALTSTEIN = mische(P.creme.schatten, P.ocker.grund, 0.2)
const BETON = mische(P.creme.grund, '#b9b3a4', 0.45)

/** Lachende MassKara-Maske mit Federkranz. */
function MassKara({ x, y, g, f, feder }: { x: number; y: number; g: number; f: string; feder: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${g})`}>
      {[-70, -40, -10, 20, 50].map((w, i) => (
        <path
          key={w}
          d="M0 0q-4 -14 0 -22q4 8 0 22z"
          fill={i % 2 ? feder : licht(feder)}
          transform={`rotate(${w + 10})translate(0 -8)`}
        />
      ))}
      <ellipse cx="0" cy="0" rx="11" ry="12.5" fill={f} />
      <path d="M2 -12q9 3 9 12q0 8-9 12z" fill={licht(f)} />
      <path
        d="M-7 -3q2.4-3 4.8 0M2.2 -3q2.4-3 4.8 0"
        stroke={F.trim}
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M-6 3q6 7 12 0z" fill="#f6f1e4" stroke={F.trim} strokeWidth="1" />
      {[-8, 8].map((dx) => (
        <circle key={dx} cx={dx} cy="-8" r="1.6" fill={P.ocker.licht} />
      ))}
    </g>
  )
}

/** Bacolod: Musikpavillon auf der Plaza mit großen MassKara-Masken und Wimpeln. */
function Bacolod() {
  const w = P.creme.grund
  return (
    <g>
      <Schatten b={240} x={30} d={0.08} />
      {/* Pavillon */}
      <g transform="translate(40 0)">
        <rect x="-62" y="-14" width="124" height="14" fill={F.stein} />
        <rect x="-62" y="-14" width="124" height="3" fill={licht(F.stein)} />
        {[-52, -26, 0, 26, 52].map((px) => (
          <g key={px}>
            <rect x={px - 3.4} y="-72" width="6.8" height="58" fill={w} />
            <rect x={px + 1} y="-72" width="2.4" height="58" fill={licht(w)} />
          </g>
        ))}
        <rect x="-60" y="-30" width="120" height="3" fill={F.trim} />
        {Array.from({ length: 20 }, (_, i) => (
          <path key={i} d={`M${-58 + i * 6} -27v13`} stroke={F.trim} strokeWidth="1" />
        ))}
        <Gesims x={-66} y={-80} b={132} f={w} d={6} />
        <path d="M-66 -80c0-30 30-52 66-52s66 22 66 52z" fill={F.teal} />
        <path d="M10 -131c30 6 56 26 56 51h-14c0-22-18-42-42-51z" fill={licht(F.teal)} />
        <rect x="-4" y="-146" width="8" height="16" fill={w} />
        <MassKara x={0} y={-160} g={1.5} f={P.ocker.licht} feder={P.rot.grund} />
      </g>
      {/* Masken an Stangen */}
      {[
        [-42, -110, P.petrol.licht, P.ocker.grund],
        [128, -118, P.rot.licht, P.petrol.grund],
        [168, -96, P.blau.licht, P.ocker.licht],
      ].map(([x, y, f, feder], i) => (
        <g key={i}>
          <path d={`M${x} 0V${(y as number) + 12}`} stroke={F.trim} strokeWidth="2" />
          <MassKara x={x as number} y={y as number} g={1.1} f={f as string} feder={feder as string} />
        </g>
      ))}
      {/* Wimpel zwischen den Stangen */}
      <path d="M-42 -96q85 30 170 -14q20 14 40 16" stroke={F.trim} strokeWidth="0.8" fill="none" />
      {Array.from({ length: 14 }, (_, i) => {
        const t = (i + 0.5) / 14
        const px = -42 + t * 210
        const py = px < 128 ? -96 + 30 * 4 * t * (1 - t) * 0.9 - 8 * t : -110 + (px - 128) * 0.4
        return (
          <path key={i} d={`M${px - 3} ${py}h6l-3 7z`} fill={[F.gelb, F.dach, F.teal, '#f6f1e4'][i % 4]} />
        )
      })}
      <Person x={-20} f={F.rose} hose={F.trim} />
      <Person x={100} f={F.gelb} hose={F.blauS} />
      <Person x={150} f={F.blau} hose={F.trim} />
    </g>
  )
}

/** Talisay: The Ruins, das Gerippe einer Villa mit Säulen und leeren Fensterbögen; davor Rasen und Brunnen. */
function Ruins() {
  const s = mische(ALTSTEIN, '#e7e0cf', 0.35)
  const leer = mische(P.petrol.licht, '#e2f5f0', 0.4)
  return (
    <g>
      <Schatten b={270} x={40} d={0.08} />
      <path d="M-70 0q110 -10 220 0z" fill={P.gruen.licht} />
      <g transform="translate(40 0)">
        {/* Rückwand mit leeren Fenstern (Himmel scheint durch) */}
        <Block x={-104} y={-128} b={208} h={128} t={9} f={s} />
        {Array.from({ length: 7 }, (_, i) => (
          <g key={i}>
            <Bogen x={-96 + i * 28} y={-118} b={20} h={40} f={leer} />
            <Bogen x={-96 + i * 28} y={-64} b={20} h={44} f={leer} />
          </g>
        ))}
        <Gesims x={-108} y={-74} b={216} f={s} d={4} />
        <Gesims x={-108} y={-132} b={216} f={s} d={4} />
        {/* Mittelrisalit mit Giebel und Säulen */}
        <Block x={-40} y={-150} b={80} h={150} t={8} f={s} />
        <path d="M-46 -150L0 -176L46 -150z" fill={s} />
        <path d="M-46 -150L0 -176L46 -150" fill="none" stroke={schatten(s)} strokeWidth="2.6" />
        <circle cx="0" cy="-160" r="6" fill={leer} />
        {[-32, -12, 8, 28].map((px) => (
          <g key={px}>
            <rect x={px} y="-142" width="6" height="142" fill={licht(s)} />
            <rect x={px} y="-142" width="1.6" height="142" fill={schatten(s)} />
            <rect x={px - 2} y="-144" width="10" height="4" fill={schatten(s)} />
          </g>
        ))}
        <Bogen x={-8} y={-60} b={16} h={60} f={leer} />
        {/* abgebröckelte Kanten */}
        {/* abgebrochene Oberkante: Himmel schneidet ins Mauerwerk */}
        <path d="M-113 -133h41l-6 10-10 -4-8 10-17 -6z" fill={leer} />
        <path d="M60 -133h53v16l-12 -8-10 10-14 -12z" fill={leer} />
        {/* Ranken */}
        <path
          d="M-100 -60q-6 -30 4 -60M98 -40q6 -24 -2 -50"
          stroke={P.gruen.grund}
          strokeWidth="3"
          fill="none"
        />
        {[-102, -98, 100, 96].map((px, i) => (
          <circle key={i} cx={px} cy={-70 - i * 12} r="4" fill={i % 2 ? P.gruen.licht : P.gruen.grund} />
        ))}
      </g>
      {/* Brunnen */}
      <g transform="translate(-50 0)">
        <ellipse cx="0" cy="-4" rx="20" ry="5" fill={F.stein} />
        <ellipse cx="0" cy="-6" rx="15" ry="3" fill="#86c8c3" />
        <rect x="-2.6" y="-24" width="5.2" height="18" fill={F.stein} />
        <path d="M0 -26q-8 6-10 16M0 -26q8 6 10 16" stroke="#d7efec" strokeWidth="1.6" fill="none" />
      </g>
      <Person x={-14} f={F.rose} hose={F.trim} />
      <Person x={164} f={F.blau} hose={F.trim} />
    </g>
  )
}

/** Silay: großes Ahnenhaus, unten Stein, oben Holz mit Capiz-Fenstern, steiles Walmdach. */
function Silay() {
  const stein = ALTSTEIN
  const holz = P.holz.licht
  const dach = P.rot.grund
  const b = 200
  return (
    <g>
      <Schatten b={250} x={40} d={0.08} />
      <g transform="translate(40 0)">
        <Block x={-b / 2 + 6} y={-56} b={b - 12} h={56} t={8} f={stein} />
        <Ziegel x={-b / 2 + 6} y={-56} b={b - 12} h={56} f={stein} saat={8} art="stein" dichte={0.9} />
        {[-70, -34, 34, 70].map((px) => (
          <Nische key={px} x={px - 9} y={-44} b={18} h={30} wand={stein} innen={F.trim} />
        ))}
        <Nische x={-14} y={-48} b={28} h={48} wand={stein} innen={F.holzS} rahmen={licht(stein)} />
        <rect x="-26" y="-4" width="52" height="4" fill={F.steinS} />
        {/* Obergeschoss aus Holz, leicht vorkragend */}
        <rect x={-b / 2 - 4} y="-60" width={b + 8} height="5" fill={F.holzS} />
        <Block x={-b / 2} y={-112} b={b} h={52} t={9} f={holz} />
        {/* Holzverschalung: waagrechte Bretter, Unterkante im Schatten */}
        {Array.from({ length: 8 }, (_, i) => (
          <rect
            key={i}
            x={-b / 2}
            y={-106 + i * 6.4}
            width={b}
            height="0.8"
            fill={schatten(holz)}
            opacity="0.45"
          />
        ))}
        {Array.from({ length: 6 }, (_, i) => {
          const fx = -b / 2 + 10 + i * 32
          return (
            <g key={i}>
              {/* Capiz-Schiebefenster */}
              <rect x={fx - 1.4} y="-107.4" width="26.8" height="32.8" fill={licht(holz)} />
              <rect x={fx} y="-106" width="24" height="30" fill={F.holzS} />
              {[0, 1, 2].map((r) =>
                [0, 1, 2, 3].map((c) => (
                  <rect
                    key={`${r}${c}`}
                    x={fx + 1.6 + c * 5.6}
                    y={-104 + r * 9.4}
                    width="4.4"
                    height="8"
                    fill="#f4ecd6"
                  />
                )),
              )}
              {/* Ventanilla mit Baluster */}
              <rect x={fx} y="-74" width="24" height="10" fill={F.holzS} />
              {[0, 1, 2, 3, 4].map((k) => (
                <rect key={k} x={fx + 2 + k * 4.6} y="-73" width="2.2" height="8" rx="1" fill="#f4ecd6" />
              ))}
            </g>
          )
        })}
        {/* Walmdach */}
        <path d={`M${-b / 2 - 12} -112L${-b / 2 + 40} -156H${b / 2 - 40}L${b / 2 + 12} -112z`} fill={dach} />
        <path d={`M${b / 2 - 40} -156L${b / 2 + 12} -112h-14l-44-44z`} fill={licht(dach)} />
        <rect x={-b / 2 - 12} y="-113" width={b + 24} height="3" fill={schatten(dach)} />
      </g>
      <g transform="translate(176 0)">
        <Laubbaum h={104} b={70} />
      </g>
      <Person x={-60} f={F.gelb} hose={F.trim} />
    </g>
  )
}

/** Victorias: Zuckermühle mit hohen Schornsteinen, Silos und Rauch (ohne Firmennamen). */
function Zuckermuehle() {
  const wand = mische(P.creme.grund, P.blau.licht, 0.25)
  return (
    <g>
      <Schatten b={280} x={40} d={0.08} />
      {/* Schornsteine */}
      {[
        [10, 220, 16],
        [50, 190, 14],
      ].map(([x, h, b], i) => (
        <g key={i}>
          <path
            d={`M${x - b / 2 - 2} -60L${x - b / 2 + 2} ${-h}h${b - 4}L${x + b / 2 + 2} -60z`}
            fill={P.terra.grund}
          />
          <path
            d={`M${x + 1} ${-h}h${b / 2 - 3}L${x + b / 2 + 2} -60h${-b / 2 - 1}z`}
            fill={licht(P.terra.grund)}
          />
          {[0.2, 0.5].map((k) => (
            <rect key={k} x={x - b / 2 + 1} y={-h + (h - 60) * k} width={b - 2} height="4" fill="#f6f1e4" />
          ))}
          {/* Rauch */}
          {[0, 1, 2].map((k) => (
            <circle
              key={k}
              cx={x + 8 + k * 14}
              cy={-h - 10 - k * 10}
              r={7 + k * 4}
              fill="#eef3f0"
              opacity={0.8 - k * 0.2}
            />
          ))}
        </g>
      ))}
      {/* Halle */}
      <Hallendach x={-90} y={-90} b={170} h={22} f={P.petrol.grund} />
      <Block x={-90} y={-90} b={170} h={90} t={9} f={wand} />
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x={-82 + i * 23} y="-80" width="14" height="22" fill={F.glas} />
      ))}
      <rect x="-60" y="-40" width="36" height="40" fill={P.petrol.schatten} />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={`M-60 ${-36 + i * 4.6}h36`} stroke={P.petrol.grund} strokeWidth="1.2" />
      ))}
      <rect x="0" y="-48" width="62" height="48" fill={schatten(wand)} opacity="0.4" />
      {/* Silos */}
      {[104, 140].map((x) => (
        <g key={x}>
          <rect x={x - 16} y="-110" width="32" height="110" fill="#e4e8e2" />
          <rect x={x + 6} y="-110" width="10" height="110" fill="#f6f8f4" />
          <rect x={x - 16} y="-110" width="2" height="110" fill="#bfc6c0" />
          <path d={`M${x - 16} -110q16 -12 32 0z`} fill="#cfd6d0" />
          {[0.3, 0.6].map((k) => (
            <rect key={k} x={x - 16} y={-110 + 110 * k} width="32" height="2" fill="#bfc6c0" />
          ))}
        </g>
      ))}
      <path d="M88 -96h-30v8" stroke={F.trim} strokeWidth="2" fill="none" />
      {/* Zuckerrohr-Lastwagen */}
      <g transform="translate(-130 0)">
        <rect x="-26" y="-30" width="42" height="18" fill={F.holz} />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M-28 ${-33 - i * 4}h46`} stroke="#9cb83c" strokeWidth="4" strokeLinecap="round" />
        ))}
        <path d="M16 -12v-22h12l8 10v12z" fill={P.ocker.grund} />
        <path d="M28 -34l8 10h-8z" fill={F.glas} />
        {[-16, 26].map((cx) => (
          <circle key={cx} cx={cx} cy="-7" r="7" fill={F.reifen} />
        ))}
      </g>
      <Person x={30} f={F.gelb} hose={F.blauS} />
    </g>
  )
}

/** Fischkiste mit Fischen. */
function Kiste({ x, f }: { x: number; f: string }) {
  return (
    <g>
      <rect x={x - 9} y="-10" width="18" height="10" fill={f} />
      <rect x={x - 9} y="-10" width="18" height="2" fill={licht(f)} />
      {[-4, 3].map((dx) => (
        <path key={dx} d={`M${x + dx - 4} -11q4 -4 8 0l2 -2v4l-2 -2q-4 4-8 0z`} fill="#c9d6d4" />
      ))}
    </g>
  )
}

/** Cadiz: Fischerhafen mit Kühlhalle, Steg und einem großen Fischkutter. */
function Fischerhafen() {
  const halle = P.blau.licht
  return (
    <g>
      <Schatten b={260} x={40} d={0.08} />
      {/* Kutter hinter dem Steg */}
      <g transform="translate(110 -26)">
        <path d="M-70 -20h140l-14 22h-110z" fill={P.petrol.grund} />
        <path d="M-70 -20h140l-3 5h-134z" fill="#f6f1e4" />
        <Block x={-30} y={-52} b={44} h={32} t={5} f="#f6f1e4" />
        <rect x="-26" y="-46" width="36" height="8" fill={F.glas} />
        <path
          d="M30 -20V-110M-50 -20V-90M30 -100L-50 -84M30 -100L60 -22"
          stroke={F.trim}
          strokeWidth="2"
          fill="none"
        />
        <path d="M-50 -88l-18 64" stroke={F.trim} strokeWidth="1" />
        {[-58, -62].map((x, i) => (
          <circle key={i} cx={x} cy={-40 - i * 10} r="2.4" fill={F.dach} />
        ))}
      </g>
      {/* Kühlhalle */}
      <Hallendach x={-70} y={-86} b={120} h={18} f={P.rot.grund} />
      <Block x={-70} y={-86} b={120} h={86} t={8} f={halle} />
      <rect x="-52" y="-48" width="40" height="48" fill={schatten(halle)} />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M-52 ${-44 + i * 5}h40`} stroke={halle} strokeWidth="1.2" />
      ))}
      {/* Fisch-Symbol */}
      <circle cx="20" cy="-62" r="14" fill="#f6f1e4" />
      <path d="M10 -62q8 -8 16 0l5 -5v10l-5 -5q-8 8-16 0z" fill={halle} />
      <circle cx="14" cy="-63" r="1.2" fill={F.trim} />
      {/* Steg */}
      <rect x="50" y="-10" width="140" height="5" fill={F.holz} />
      {[56, 86, 116, 146, 176].map((px) => (
        <rect key={px} x={px} y="-5" width="4" height="5" fill={F.holzS} />
      ))}
      <Kiste x={64} f={P.terra.grund} />
      <Kiste x={84} f={P.blau.grund} />
      <Kiste x={74} f={P.ocker.grund} />
      <Person x={104} f={F.gelb} hose={F.trim} />
      <Person x={-10} f={F.rose} hose={F.blauS} />
    </g>
  )
}

/** Sagay: Steg mit Aussichtsturm aus Bambus und Booten; draußen die Sandbank mit Hütte. */
function Sagay() {
  const bambus = mische(P.ocker.licht, P.gruen.licht, 0.25)
  return (
    <g>
      <Wasser x={-60} y={-30} b={260} h={30} />
      {/* Sandbank */}
      <path d="M100 -24q40 -12 90 0z" fill="#f3d692" />
      <g transform="translate(150 -26) scale(0.6)">
        <NipaHuette b={50} />
      </g>
      {/* Steg */}
      <rect x="-60" y="-34" width="170" height="5" fill={F.holz} />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={-56 + i * 22} y="-29" width="3.4" height="29" fill={F.holzS} />
      ))}
      <path d="M-60 -46h170" stroke={F.holzS} strokeWidth="1.6" />
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} d={`M${-58 + i * 18} -46v12`} stroke={F.holzS} strokeWidth="1.2" />
      ))}
      {/* Aussichtsturm */}
      <g transform="translate(30 -34)">
        {[-20, 20].map((px) => (
          <path key={px} d={`M${px} 0L${px * 0.6} -110`} stroke={bambus} strokeWidth="5" />
        ))}
        <path
          d="M-20 0L12 -54M20 0L-12 -54M-16 -54L10 -108M16 -54L-10 -108"
          stroke={schatten(bambus)}
          strokeWidth="2.4"
        />
        <rect x="-24" y="-112" width="48" height="5" fill={F.holz} />
        <path d="M-24 -126h48" stroke={F.holzS} strokeWidth="1.6" />
        {[-22, -11, 0, 11, 22].map((px) => (
          <path key={px} d={`M${px} -126v14`} stroke={F.holzS} strokeWidth="1.4" />
        ))}
        <path d="M-30 -130L0 -156L30 -130z" fill={mische(P.ocker.grund, P.holz.licht, 0.4)} />
        <path d="M0 -156L30 -130h-10z" fill={licht(mische(P.ocker.grund, P.holz.licht, 0.4))} />
        <Person x={-6} f={F.rose} hose={F.trim} />
      </g>
      <g transform="translate(-20 -6)">
        <Bangka b={60} />
      </g>
      <g transform="translate(90 -8)">
        <Bangka b={50} />
      </g>
      <Person x={70} f={F.blau} hose={F.trim} />
    </g>
  )
}

/** Bago: Fluss mit Stahlbogenbrücke, Palmen an beiden Ufern. */
function Bago() {
  const stahl = P.blau.grund
  return (
    <g>
      <path d="M-70 -4q20 -10 40 -10v14z" fill={P.gruen.licht} />
      <Wasser x={-40} y={-26} b={210} h={26} />
      {/* Ufer */}
      <path d="M-60 0v-30h30l10 30z" fill={P.gruen.grund} />
      <path d="M180 0v-30h-30l-10 30z" fill={P.gruen.grund} />
      {/* Brücke */}
      <g transform="translate(60 -30)">
        <rect x="-110" y="0" width="220" height="7" fill={BETON} />
        <rect x="-110" y="0" width="220" height="2" fill={licht(BETON)} />
        {[-40, 40].map((px) => (
          <rect key={px} x={px - 5} y="7" width="10" height="24" fill={schatten(BETON)} />
        ))}
        {/* Bögen */}
        {[-1, 1].map((s) => (
          <g key={s}>
            <path d={`M${s * 4} 0Q${s * 55} -110 ${s * 106} 0`} stroke={stahl} strokeWidth="5" fill="none" />
            {Array.from({ length: 6 }, (_, i) => {
              const t = (i + 1) / 7
              const px = s * (4 + 102 * t)
              const py = -110 * 2 * t * (1 - t) * 0.98
              return <path key={i} d={`M${px} 0V${py}`} stroke={stahl} strokeWidth="1.6" />
            })}
          </g>
        ))}
        <path d="M-108 -10H108" stroke={licht(stahl)} strokeWidth="1.6" />
        <rect x="-3" y="-8" width="6" height="8" fill={stahl} />
      </g>
      <g transform="translate(-50 -28)">
        <Palme h={96} neig={-6} />
      </g>
      <g transform="translate(172 -28)">
        <Palme h={110} neig={8} />
      </g>
      <Person x={20} f={F.gelb} hose={F.trim} />
      <g transform="translate(90 -18)">
        <Bangka b={40} />
      </g>
    </g>
  )
}

/** Zuckerrohr (hoch, dicht). */
function Rohr({ x, b, h }: { x: number; b: number; h: number }) {
  return (
    <g>
      {Array.from({ length: Math.floor(b / 7) }, (_, i) => {
        const px = x + i * 7
        const hh = h - ((i * 37) % 17)
        return (
          <g key={i}>
            <path d={`M${px} 0V${-hh}`} stroke={i % 2 ? '#9cb83c' : '#7f9c2e'} strokeWidth="3" />
            <path
              d={`M${px} ${-hh + 6}q12 -6 18 4M${px} ${-hh + 16}q-12 -6 -16 4M${px} ${-hh}q6 -12 14 -12`}
              stroke={i % 3 ? P.gruen.grund : P.gruen.licht}
              strokeWidth="2.6"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        )
      })}
    </g>
  )
}

/** La Carlota: Zuckerrohrfeld mit alter Dampflok der Zuckerbahn und beladenen Wagen. */
function Zuckerbahn() {
  const lok = P.rot.schatten
  return (
    <g>
      <Rohr x={-70} b={270} h={118} />
      {/* Gleis */}
      <rect x="-80" y="-6" width="290" height="3" fill="#7c7f78" />
      {Array.from({ length: 24 }, (_, i) => (
        <rect key={i} x={-78 + i * 12} y="-4" width="6" height="4" fill={F.holzS} />
      ))}
      {/* Wagen */}
      {[-50, -6].map((x) => (
        <g key={x}>
          <rect x={x - 18} y="-30" width="36" height="16" fill={F.holz} />
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M${x - 20} ${-33 - i * 4}h40`}
              stroke={i % 2 ? '#b5cc4c' : '#9cb83c'}
              strokeWidth="4"
              strokeLinecap="round"
            />
          ))}
          {[-10, 10].map((dx) => (
            <circle key={dx} cx={x + dx} cy="-10" r="5" fill={F.reifen} />
          ))}
        </g>
      ))}
      {/* Dampflok */}
      <g transform="translate(70 0)">
        <rect x="-34" y="-50" width="50" height="28" rx="12" fill={lok} />
        <rect x="-34" y="-50" width="50" height="8" rx="4" fill={licht(lok)} />
        <rect x="-30" y="-74" width="10" height="24" fill={F.trim} />
        <path d="M-34 -80h18l-3 6h-12z" fill={F.trim} />
        <rect x="-8" y="-58" width="8" height="8" rx="3" fill={P.ocker.grund} />
        <Block x={16} y={-74} b={28} h={52} t={5} f={lok} />
        <rect x="20" y="-68" width="20" height="14" fill={F.glas} />
        <path d="M12 -78h36l-4 -6h-28z" fill={F.trim} />
        <rect x="-40" y="-24" width="88" height="6" fill={F.trim} />
        {[-24, -4, 30].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="-12" r="10" fill={F.trim} />
            <circle cx={cx} cy="-12" r="4" fill={P.rot.grund} />
          </g>
        ))}
        <path d="M-24 -12H30" stroke={F.chromS} strokeWidth="2.4" />
        <path d="M-46 -20l8 -8v8z" fill={F.trim} />
        {/* Dampf */}
        {[0, 1, 2].map((k) => (
          <circle
            key={k}
            cx={-24 + k * 12}
            cy={-90 - k * 10}
            r={7 + k * 3}
            fill="#f6f8f4"
            opacity={0.85 - k * 0.2}
          />
        ))}
      </g>
      <Person x={150} f={F.gelb} hose={F.trim} />
    </g>
  )
}

/** Mangrove mit Stelzwurzeln. */
function Mangrove({ x, h }: { x: number; h: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      {[-14, -7, 0, 7, 14].map((dx) => (
        <path
          key={dx}
          d={`M${dx} 0q${-dx * 0.2} -14 ${-dx * 0.5} -22`}
          stroke={F.holzS}
          strokeWidth="2"
          fill="none"
        />
      ))}
      <path d={`M0 -22V${-h * 0.6}`} stroke={F.holz} strokeWidth="4" />
      <path
        d={`M0 ${-h * 0.5}l${-h * 0.14} ${-h * 0.14}M0 ${-h * 0.55}l${h * 0.16} ${-h * 0.12}`}
        stroke={F.holz}
        strokeWidth="2.4"
      />
      {[
        [-0.22, -0.62, 0.16, P.gruen.schatten],
        [0.2, -0.64, 0.15, P.gruen.schatten],
        [-0.08, -0.78, 0.18, P.gruen.grund],
        [0.14, -0.8, 0.14, P.gruen.grund],
        [-0.3, -0.72, 0.11, P.gruen.grund],
        [0.18, -0.9, 0.09, P.gruen.licht],
        [-0.02, -0.92, 0.1, P.gruen.licht],
      ].map(([dx, dy, r, f], i) => (
        <circle
          key={i}
          cx={h * (dx as number)}
          cy={h * (dy as number)}
          r={h * (r as number)}
          fill={f as string}
        />
      ))}
    </g>
  )
}

/** Himamaylan: Mangroven mit Holzsteg und kleiner Aussichtshütte. */
function Mangroven() {
  return (
    <g>
      <Wasser x={-70} y={-26} b={270} h={26} />
      {[-50, 150, 196].map((x, i) => (
        <Mangrove key={x} x={x} h={100 + i * 12} />
      ))}
      <Mangrove x={-10} h={130} />
      {/* Steg */}
      <rect x="-70" y="-30" width="270" height="4" fill={F.holz} />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={-66 + i * 22} y="-26" width="3" height="26" fill={F.holzS} />
      ))}
      <path d="M-70 -42h270" stroke={F.holzS} strokeWidth="1.4" />
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d={`M${-68 + i * 17} -42v12`} stroke={F.holzS} strokeWidth="1.2" />
      ))}
      {/* Aussichtshütte */}
      <g transform="translate(80 -30)">
        {[-26, 26].map((px) => (
          <rect key={px} x={px - 2.4} y="-60" width="4.8" height="60" fill={F.holzS} />
        ))}
        <rect x="-30" y="-50" width="60" height="4" fill={F.holz} />
        <path d="M-38 -58L0 -96L38 -58z" fill={mische(P.ocker.grund, P.holz.licht, 0.4)} />
        <path d="M0 -96L38 -58h-10z" fill={licht(mische(P.ocker.grund, P.holz.licht, 0.4))} />
        <Person x={-6} f={F.blau} hose={F.trim} />
      </g>
      <Person x={20} f={F.rose} hose={F.trim} />
    </g>
  )
}

/** Strohhaufen (kegelförmig). */
function Strohhaufen({ x, h }: { x: number; h: number }) {
  const f = '#e2cf7c'
  return (
    <g>
      <path
        d={`M${x - h * 0.55} 0Q${x - h * 0.4} ${-h} ${x} ${-h}Q${x + h * 0.4} ${-h} ${x + h * 0.55} 0z`}
        fill={f}
      />
      <path
        d={`M${x} ${-h}Q${x + h * 0.4} ${-h} ${x + h * 0.55} 0H${x + h * 0.2}Q${x + h * 0.2} ${-h * 0.6} ${x} ${-h}z`}
        fill={licht(f)}
      />
      <path d={`M${x - 2} ${-h}v-8`} stroke={F.holzS} strokeWidth="2" />
    </g>
  )
}

/** Kabankalan: Reisernte: reifes Feld, Strohhaufen, Dreschplatz mit Säcken und ein großer Akazienbaum. */
function Reisernte() {
  return (
    <g>
      <g transform="translate(120 0)">
        <Laubbaum h={170} b={150} />
      </g>
      <path d="M-70 0v-30h280v30z" fill="#e2cf7c" />
      {Array.from({ length: 28 }, (_, i) => (
        <path key={i} d={`M${-66 + i * 10} -28q3 -8 6 -6`} stroke="#c9a94a" strokeWidth="1.6" fill="none" />
      ))}
      <Strohhaufen x={-30} h={60} />
      <Strohhaufen x={20} h={74} />
      <Strohhaufen x={176} h={54} />
      {/* Dreschplatz mit Plane und Säcken */}
      <rect x="60" y="-6" width="80" height="6" fill={P.blau.grund} />
      <ellipse cx="100" cy="-8" rx="26" ry="4" fill="#ecd78a" />
      {[70, 82, 126].map((px) => (
        <path key={px} d={`M${px - 6} -6v-14q6-5 12 0v14z`} fill="#f2ead8" />
      ))}
      {[60, 110].map((x, i) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <Person f={i ? F.rose : F.gelb} hose={F.trim} />
          <path d="M-7 -21.4l7-5 7 5z" fill={P.ocker.licht} />
        </g>
      ))}
    </g>
  )
}

/** Sipalay: Strand mit Nipa-Cottages, Palmen und tief stehender Abendsonne (der Himmel färbt sich dazu). */
function Sipalay() {
  return (
    <g>
      {/* Sonne knapp über dem Meer */}
      <circle cx="60" cy="-120" r="60" fill="#f6c46a" opacity="0.35" />
      <circle cx="60" cy="-120" r="34" fill="#f7b55a" />
      <circle cx="60" cy="-120" r="26" fill="#fbd384" />
      <Wasser x={-60} y={-60} b={240} h={20} />
      <path d="M-70 0v-42q120 -10 260 0v42z" fill="#f3d692" />
      {[-40, 70, 150].map((x, i) => (
        <g key={x} transform={`translate(${x} -2) scale(${i === 1 ? 1.2 : 1})`}>
          <NipaHuette b={52} />
        </g>
      ))}
      <g transform="translate(10 -2)">
        <Palme h={150} neig={-10} />
      </g>
      <g transform="translate(196 -2)">
        <Palme h={128} neig={12} />
      </g>
      <Person x={110} f={F.rose} hose={F.trim} />
      <Person x={120} f={F.blau} hose={F.trim} sitzt />
    </g>
  )
}

/** San Carlos: Fährterminal mit großer Fähre nach Cebu. */
function Faehre() {
  const t = P.creme.grund
  return (
    <g>
      <Schatten b={280} x={40} d={0.08} />
      <Wasser x={-40} y={-28} b={250} h={28} />
      {/* Fähre */}
      <g transform="translate(110 -20)">
        <path d="M-100 -30h200l-16 30h-170z" fill="#f6f1e4" />
        <path d="M-100 -12h196l-6 12h-176z" fill={P.blau.grund} />
        <rect x="-100" y="-20" width="200" height="3" fill={F.dach} />
        <Block x={-80} y={-60} b={150} h={30} t={6} f="#f6f1e4" />
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={-76 + i * 12.4} y="-52" width="8" height="8" fill={F.glas} />
        ))}
        <Block x={-50} y={-84} b={90} h={24} t={6} f="#f6f1e4" />
        {Array.from({ length: 7 }, (_, i) => (
          <rect key={i} x={-46 + i * 12.4} y="-78" width="8" height="8" fill={F.glas} />
        ))}
        <rect x="-30" y="-110" width="18" height="26" fill={P.blau.grund} />
        <rect x="-30" y="-104" width="18" height="5" fill="#f6f1e4" />
        <path d="M30 -84v-20" stroke={F.trim} strokeWidth="1.6" />
        <rect x="22" y="-108" width="16" height="4" rx="2" fill={F.trim} />
      </g>
      {/* Terminal */}
      <Block x={-90} y={-70} b={110} h={70} t={8} f={t} />
      <path d="M-98 -70q63 -26 126 0z" fill={P.petrol.grund} />
      {Array.from({ length: 4 }, (_, i) => (
        <Bogen key={i} x={-82 + i * 26} y={-50} b={18} h={50} f={i === 1 ? '#2f5558' : F.glas} />
      ))}
      <rect x="-72" y="-66" width="74" height="12" fill={F.blau} />
      {/* Fähre-Symbol */}
      <path d="M-48 -60h20l-3 4h-14z" fill="#f6f1e4" />
      <rect x="-44" y="-64" width="12" height="4" fill="#f6f1e4" />
      {/* Gangway */}
      <path d="M20 -24l26 -14" stroke={F.trim} strokeWidth="3" />
      <path d="M20 -32l26 -14" stroke={F.trim} strokeWidth="1" />
      <Person x={-20} f={F.gelb} hose={F.trim} />
      <Person x={0} f={F.rose} hose={F.blauS} />
    </g>
  )
}

/** Escalante: großes Auslegerboot im Bau am Strand, mit Mast und Segel. */
function Bootsbau() {
  const rumpf = P.petrol.grund
  return (
    <g>
      <Schatten b={260} x={40} d={0.1} />
      <path d="M-70 0v-14q130 -6 270 0v14z" fill="#f3d692" />
      <g transform="translate(60 -26)">
        {/* Stützen */}
        {[-60, 0, 60].map((px) => (
          <path key={px} d={`M${px - 8} 26l8-20 8 20`} stroke={F.holzS} strokeWidth="3" fill="none" />
        ))}
        {/* Ausleger */}
        <path d="M-120 -16h240" stroke={F.holz} strokeWidth="3" strokeLinecap="round" />
        {[-50, 50].map((px) => (
          <path key={px} d={`M${px} -16l${px > 0 ? 14 : -14} 22`} stroke={F.holz} strokeWidth="2.4" />
        ))}
        {/* Rumpf */}
        <path d="M-100 -12C-80 10 80 10 100 -12L92 -18H-92z" fill={rumpf} />
        <path d="M-100 -12C-80 10 80 10 100 -12L98 -8C70 4 -70 4 -98 -8z" fill={schatten(rumpf)} />
        <path d="M-94 -16H94" stroke="#f6f1e4" strokeWidth="3" />
        <path d="M-90 -12H90" stroke={P.ocker.licht} strokeWidth="1.6" />
        <path d="M-100 -12l-14 -14M100 -12l14 -14" stroke={rumpf} strokeWidth="5" strokeLinecap="round" />
        {/* Mast und Segel */}
        <path d="M-6 -18V-160" stroke={F.holzS} strokeWidth="3.4" />
        <path d="M-4 -150Q50 -100 40 -26L-4 -26z" fill="#f4ecd6" />
        <path d="M-4 -150Q50 -100 40 -26" stroke={schatten('#f4ecd6')} strokeWidth="1.6" fill="none" />
        <path d="M6 -120h24M10 -90h30M10 -60h32" stroke={P.rot.licht} strokeWidth="2" />
      </g>
      {/* Bootsbauer */}
      <Person x={-30} f={F.gelb} hose={F.trim} />
      <Person x={170} f={F.blau} hose={F.trim} />
      <g transform="translate(-60 -2)">
        <Palme h={100} neig={-8} />
      </g>
    </g>
  )
}

export const WAHRZEICHEN_LINIE3 = {
  Bacolod: { name: 'MassKara', links: -60, rechts: 186, bild: <Bacolod />, patina: true as const },
  Talisay: { name: 'The Ruins', links: -80, rechts: 160, bild: <Ruins />, patina: true as const },
  // Patina nur am Steingeschoss; oben Holz und helle Capiz-Fenster
  Silay: { name: 'Ahnenhäuser', links: -80, rechts: 210, bild: <Silay />, patina: { von: -60, bis: 140, oben: -58 } },
  Victorias: {
    name: 'Zuckermühle',
    links: -100,
    rechts: 160,
    bild: nachRechts(<Zuckermuehle />, 20),
    patina: true as const,
  },
  Cadiz: { name: 'Fischerhafen', links: -80, rechts: 196, bild: <Fischerhafen />, patina: true as const },
  Sagay: { name: 'Carbin Reef', links: -70, rechts: 196, bild: <Sagay /> },
  Bago: { name: 'Flussbrücke', links: -70, rechts: 200, bild: <Bago />, patina: true as const },
  'La Carlota': { name: 'Zuckerrohr', links: -80, rechts: 210, bild: <Zuckerbahn /> },
  Himamaylan: { name: 'Mangroven', links: -76, rechts: 210, bild: <Mangroven /> },
  Kabankalan: { name: 'Reisernte', links: -76, rechts: 210, bild: <Reisernte /> },
  Sipalay: { name: 'Abendsonne', links: -76, rechts: 210, bild: <Sipalay /> },
  'San Carlos': {
    name: 'Fähre nach Cebu',
    links: -100,
    rechts: 216,
    bild: <Faehre />,
    patina: true as const,
  },
  Escalante: { name: 'Auslegerboot', links: -100, rechts: 196, bild: <Bootsbau /> },
}
