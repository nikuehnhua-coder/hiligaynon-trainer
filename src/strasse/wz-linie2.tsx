// Wahrzeichen der Linie 2 (Panay & Guimaras). Motive wie im alten Lernpfad (src/Landschaft.tsx).
// Kirchen frei nach der Form der echten Vorbilder, nicht exakt.
import { licht, mische, P, schatten, tief, ton } from './farben'
import { Block, Bogen, Carabao, F, Kreuz, Mangobaum, Palme, Person, Schatten, Streifen } from './figuren'
import { Reisfeld } from './gebaeude'
import {
  Fassade,
  Gesims,
  Glockenturm,
  nachRechts,
  Nische,
  Pilaster,
  Rosette,
  SpitzNische,
  Ziegel,
} from './wz-teile'

const SANDSTEIN = mische(P.ocker.licht, P.creme.grund, 0.35)
const KORALLE = mische(P.creme.grund, P.ocker.grund, 0.3)
const ALTSTEIN = mische(P.creme.schatten, P.ocker.grund, 0.2)

/** Bauer mit Salakot (Hut). */
function Bauer({ x, f, gebueckt = false }: { x: number; f: string; gebueckt?: boolean }) {
  return (
    <g transform={`translate(${x} 0) ${gebueckt ? 'rotate(18 0 -6)' : ''}`}>
      <Person f={f} hose={F.trim} />
      <path d="M-7 -21.4l7-5 7 5z" fill={P.ocker.licht} />
    </g>
  )
}

/** Pavia: Reisfelder mit großem Speicher auf Stelzen, Bauern beim Pflanzen. */
function Reisfelder() {
  return (
    <g>
      <g transform="translate(40 0)">
        <Reisfeld b={260} tiefe={34} bauer={false} />
      </g>
      {/* Reisspeicher auf Pfählen */}
      <g transform="translate(70 -30)">
        <Schatten b={110} d={0.08} />
        {[-40, -14, 14, 40].map((px) => (
          <rect key={px} x={px - 2.4} y="-34" width="4.8" height="34" fill={F.holzS} />
        ))}
        <path d="M-44 -34h88" stroke={F.holzS} strokeWidth="4" />
        <Block x={-44} y={-84} b={88} h={50} t={7} f={P.holz.licht} />
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d={`M${-40 + i * 9} -84v50`} stroke={F.holz} strokeWidth="1.2" />
        ))}
        <rect x="-12" y="-70" width="24" height="36" fill={F.holzS} />
        <path d="M-56 -82L0 -128L56 -82z" fill={mische(P.ocker.grund, P.holz.licht, 0.4)} />
        <path d="M0 -128L56 -82h-14z" fill={licht(mische(P.ocker.grund, P.holz.licht, 0.4))} />
        {Array.from({ length: 6 }, (_, i) => (
          <path
            key={i}
            d={`M${-46 + i * 6} ${-90 - i * 6.4}h${92 - i * 12}`}
            stroke={schatten(P.ocker.grund)}
            strokeWidth="1"
            opacity="0.6"
          />
        ))}
        <path d="M-12 0l8-34M12 0l-6-34" stroke={F.holz} strokeWidth="2" />
        {[-3, 3.4, 9.8, 16.2, 22.6].map((y, i) => (
          <path key={i} d={`M${-10 + i * 1.6} ${-y - 2}h${18 - i * 2.4}`} stroke={F.holz} strokeWidth="1.6" />
        ))}
        {/* Reissäcke */}
        {[-34, -24, 26].map((px, i) => (
          <path key={px} d={`M${px - 5} 0v-10q5-4 10 0v10z`} fill={i === 2 ? '#e8dcc0' : '#f2ead8'} />
        ))}
      </g>
      <g transform="translate(-40 -10)">
        <Palme h={120} neig={-6} />
      </g>
      <g transform="translate(160 -8)">
        <Palme h={96} neig={8} />
      </g>
      <Bauer x={-14} f={F.rose} gebueckt />
      <Bauer x={140} f={F.blau} gebueckt />
      <Bauer x={4} f={F.gelb} />
    </g>
  )
}

/** Santa Barbara: Steinkirche mit seitlichem Glockenturm, daneben der Golfplatz mit Fahne. */
function SantaBarbara() {
  return (
    <g>
      <Schatten b={260} x={20} d={0.08} />
      <path d="M-10 -96L36 -136L100 -94z" fill={F.dachS} />
      <g transform="translate(16 0)">
        <Fassade b={120} h={96} f={SANDSTEIN} />
      </g>
      <Glockenturm x={110} b={34} geschosse={[70, 40, 30]} f={SANDSTEIN} helm="pyramide" />
      {/* Golfplatz */}
      <path d="M130 -6q30-14 70 0z" fill={P.gruen.licht} />
      <path d="M176 -12v-34" stroke={F.trim} strokeWidth="1.4" />
      <path d="M176 -46l14 5-14 5z" fill={F.dach} />
      <ellipse cx="176" cy="-11" rx="3" ry="1" fill={F.trim} />
      <Person x={150} f={F.wand} hose={F.blauS} />
      <Person x={-34} f={F.rose} hose={F.trim} />
    </g>
  )
}

/** Flaches Flechttablett (bilao) mit Bananenblatt-Päckchen (Tinu-om). */
function Bilao({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx="14" ry="3.4" fill={P.ocker.licht} />
      <ellipse cx={x} cy={y - 0.6} rx="11" ry="2.2" fill={P.ocker.grund} />
      {[-6, 0, 6].map((dx) => (
        <path key={dx} d={`M${x + dx - 3.4} ${y - 1}q3.4-6 6.8 0z`} fill={P.gruen.grund} />
      ))}
    </g>
  )
}

/** Turm der Cabatuan-Kirche: klar abgestufte Ziegelgeschosse mit Gesimsen, Nischen und Kuppel. */
function ZiegelTurm({ x, f, saat }: { x: number; f: string; saat: number }) {
  const geschosse = [
    { b: 36, h: 112 },
    { b: 29, h: 34 },
    { b: 23, h: 28 },
  ]
  let y = 0
  const teile = geschosse.map((g, i) => {
    const oben = y - g.h
    const x0 = x - g.b / 2
    const t = (
      <g key={i}>
        <Block x={x0} y={oben} b={g.b} h={g.h} t={i === 0 ? 6 : 4} f={f} />
        <Ziegel
          x={x0}
          y={oben}
          b={g.b}
          h={g.h}
          f={f}
          saat={saat + i * 13}
          dichte={0.7}
          sockel={i === 0 ? 3 : 0}
        />
        {i === 0 ? (
          <>
            <Nische x={x - 6} y={oben + 22} b={12} h={24} wand={f} />
            <Nische x={x - 5} y={oben + 62} b={10} h={20} wand={f} />
            <Gesims x={x0 - 2} y={oben + 54} b={g.b + 4} f={f} d={2.6} />
          </>
        ) : (
          <>
            <Nische
              x={x - g.b * 0.24}
              y={oben + g.h * 0.18}
              b={g.b * 0.48}
              h={g.h * 0.66}
              wand={f}
              innen={F.trim}
            />
            {i === 1 && <path d={`M${x - 4} ${oben + g.h * 0.52}a4 4 0 0 1 8 0v3h-8z`} fill={F.gelb} />}
          </>
        )}
        {/* Gesims mit Licht oben und Schattenfuge darunter, etwas breiter als das Geschoss */}
        <rect x={x0 - 3} y={oben - 3} width={g.b + 6} height="3" fill={licht(f)} />
        <rect x={x0 - 3} y={oben} width={g.b + 6} height="1.4" fill={tief(f)} />
      </g>
    )
    y = oben - 3
    return t
  })
  const bo = geschosse[2].b
  const dach = F.dach
  return (
    <g>
      {teile}
      <path
        d={`M${x - bo / 2 + 1} ${y}c0 ${-bo * 0.5} ${bo * 0.2} ${-bo * 0.72} ${bo / 2 - 1} ${-bo * 0.72}s${bo / 2 - 1} ${bo * 0.22} ${bo / 2 - 1} ${bo * 0.72}z`}
        fill={dach}
      />
      <path
        d={`M${x + 2} ${y - bo * 0.7}c${bo * 0.25} ${bo * 0.05} ${bo / 2 - 4} ${bo * 0.3} ${bo / 2 - 4} ${bo * 0.7}h-5c0 ${-bo * 0.36} ${-bo * 0.12} ${-bo * 0.58} ${-bo * 0.36 + 2} ${-bo * 0.7}z`}
        fill={licht(dach)}
      />
      <Kreuz x={x} y={y - bo * 0.72} />
    </g>
  )
}

/** Cabatuan: das „Monument aus Ziegeln“ – breite Backsteinfassade mit Pilastern, drei Portalen und zwei
 *  abgestuften Türmen; davor ein Stand mit Tinu-om auf Bilao-Tabletts. */
function Cabatuan() {
  const z = P.terra.licht
  const sockel = ton(z, -0.05, 1.05, 3)
  const x0 = -30
  const b = 140
  const h = 100
  const giebel = `M${x0 - 3} ${-h - 3}L40 ${-h - 40}L${x0 + b + 3} ${-h - 3}z`
  return (
    <g>
      <Schatten b={290} x={44} d={0.08} />
      <path d="M-20 -104L40 -154L112 -100z" fill={F.dachS} />
      {/* Hauptfassade */}
      <Block x={x0} y={-h} b={b} h={h} t={10} f={z} />
      <Ziegel x={x0} y={-h} b={b} h={h} f={z} saat={3} />
      {/* Giebel mit Ziegeln an den Kanten */}
      <defs>
        <clipPath id="cabatuan-giebel">
          <path d={giebel} />
        </clipPath>
      </defs>
      <path d={giebel} fill={z} />
      <g clipPath="url(#cabatuan-giebel)">
        <Ziegel x={x0 - 3} y={-h - 40} b={b + 6} h={37} f={z} saat={9} dichte={0.8} sockel={0} />
      </g>
      <path
        d={`M${x0 - 6} ${-h - 2}L40 ${-h - 43}L${x0 + b + 6} ${-h - 2}`}
        fill="none"
        stroke={licht(z)}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d={`M${x0 - 3} ${-h}L40 ${-h - 39}L${x0 + b + 3} ${-h}`}
        fill="none"
        stroke={tief(z)}
        strokeWidth="1.2"
      />
      <Rosette x={40} y={-h - 16} r={7} />
      <Kreuz x={40} y={-h - 43} />
      {/* Hauptgesims und Geschossgesims */}
      <rect x={x0 - 4} y={-h - 3} width={b + 8} height="3.4" fill={licht(z)} />
      <rect x={x0 - 4} y={-h + 0.4} width={b + 8} height="1.6" fill={tief(z)} />
      <rect x={x0 - 3} y={-56} width={b + 6} height="3" fill={licht(z)} />
      <rect x={x0 - 3} y={-53} width={b + 6} height="1.4" fill={tief(z)} />
      {/* Pilaster: an den Ecken und paarweise um das Mittelfeld */}
      {[x0 + 1, 0, 7, 66, 73, x0 + b - 8].map((px) => (
        <g key={px}>
          <Pilaster x={px} y={-h + 2} b={7} h={44} f={z} />
          <Pilaster x={px} y={-52} b={7} h={44} f={z} />
        </g>
      ))}
      {/* Obergeschoss: Fenster als Nischen */}
      <Nische x={33} y={-92} b={14} h={28} wand={z} rahmen={licht(z)} />
      <Nische x={-17} y={-90} b={11} h={22} wand={z} />
      <Nische x={81} y={-90} b={11} h={22} wand={z} />
      {/* Erdgeschoss: drei Portale */}
      <Nische x={27} y={-46} b={26} h={38} wand={z} innen={F.holzS} rahmen={licht(z)} />
      <path d="M40 -33V-8" stroke={F.holz} strokeWidth="1.2" />
      <Nische x={-18} y={-38} b={13} h={30} wand={z} innen={F.holzS} />
      <Nische x={80} y={-38} b={13} h={30} wand={z} innen={F.holzS} />
      {/* Sockel aus dunkleren Ziegeln und Stufen */}
      <rect x={x0 - 2} y={-8} width={b + 4} height={8} fill={sockel} />
      <Ziegel x={x0 - 2} y={-8} b={b + 4} h={8} f={sockel} saat={5} dichte={1.2} />
      <rect x={x0 - 2} y={-9.4} width={b + 4} height="1.4" fill={licht(sockel)} />
      <rect x={22} y={-4} width={36} height={4} fill={F.steinS} />
      {/* Türme */}
      <ZiegelTurm x={-48} f={z} saat={21} />
      <ZiegelTurm x={128} f={z} saat={47} />
      {/* Tinu-om-Stand */}
      <g transform="translate(178 0)">
        <path d="M-22 -40v40M22 -40v40" stroke={F.holzS} strokeWidth="1.8" />
        <path d="M-27 -38l5-8h44l5 8z" fill={F.teal} />
        <rect x="-22" y="-16" width="44" height="16" fill={F.holz} />
        <rect x="-22" y="-16" width="44" height="3" fill={licht(F.holz)} />
        <Bilao x={-9} y={-17} />
        <Bilao x={11} y={-17} />
        <Person x={0} f={F.gelb} hose={F.trim} />
      </g>
    </g>
  )
}

/** Janiuay: Friedhofstor mit breiter Treppe, Spitzbögen und Zinnen; dahinter die Kapelle. */
function Janiuay() {
  const s = ALTSTEIN
  return (
    <g>
      <Schatten b={260} x={30} d={0.08} />
      {/* Kapelle dahinter */}
      <g transform="translate(40 -40)">
        <Block x={-30} y={-70} b={60} h={70} t={6} f={mische(s, '#e2f5f0', 0.25)} />
        <path d="M-34 -70L0 -100L34 -70z" fill={mische(s, '#e2f5f0', 0.25)} />
        <SpitzNische x={-6} y={-60} b={12} h={24} wand={mische(s, '#e2f5f0', 0.25)} innen={F.trim} />
        <Kreuz x={0} y={-100} />
      </g>
      {/* Mauer mit Zinnen */}
      {[-90, 106].map((mx) => (
        <g key={mx}>
          <Block x={mx} y={-60} b={64} h={60} t={5} f={s} />
          <Ziegel x={mx} y={-60} b={64} h={60} f={s} saat={mx} art="stein" dichte={0.8} />
          {Array.from({ length: 5 }, (_, i) => (
            <g key={i}>
              <rect x={mx + 2 + i * 13} y="-70" width="8" height="10" fill={s} />
              <rect x={mx + 8.8 + i * 13} y="-70" width="1.2" height="10" fill={licht(s)} />
            </g>
          ))}
          <rect x={mx - 1} y="-61" width="66" height="2" fill={licht(s)} />
          <SpitzNische x={mx + 24} y={-46} b={16} h={30} wand={s} innen={schatten(s)} />
        </g>
      ))}
      {/* Tor */}
      <Block x={-26} y={-112} b={132} h={112} t={8} f={s} />
      <Ziegel x={-26} y={-112} b={132} h={112} f={s} saat={4} art="stein" dichte={0.8} />
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i}>
          <rect x={-24 + i * 14.6} y="-124" width="9" height="12" fill={s} />
          <rect x={-16.2 + i * 14.6} y="-124" width="1.2" height="12" fill={licht(s)} />
        </g>
      ))}
      <Gesims x={-30} y={-114} b={140} f={s} d={3} />
      <Pilaster x={-24} y={-110} b={8} h={106} f={s} />
      <Pilaster x={96} y={-110} b={8} h={106} f={s} />
      <SpitzNische x={14} y={-92} b={52} h={92} wand={s} innen="#2f5558" rahmen={licht(s)} />
      <SpitzNische x={-10} y={-80} b={18} h={44} wand={s} innen={F.trim} />
      <SpitzNische x={74} y={-80} b={18} h={44} wand={s} innen={F.trim} />
      <Kreuz x={40} y={-124} g={1.3} />
      {/* Treppe */}
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={-6 - i * 8 + 18}
          y={-4 - i * 4 + 4}
          width={92 + i * 16 - 36}
          height="4"
          fill={i % 2 ? F.steinS : F.stein}
        />
      ))}
      {/* Kerzen */}
      {[-4, 4, 76, 84].map((cx) => (
        <g key={cx}>
          <rect x={cx - 1.2} y="-8" width="2.4" height="6" fill="#f6f1e4" />
          <circle cx={cx} cy="-9.4" r="1.4" fill={P.ocker.licht} />
        </g>
      ))}
      <Person x={150} f={F.wand} hose={F.trim} />
    </g>
  )
}

/** Passi: Zuckerrohr-Ernte: hohes Rohr, beladener Lastwagen und Carabao-Karren. */
function Zuckerrohr({ x, b, h }: { x: number; b: number; h: number }) {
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

function Passi() {
  const lkw = P.blau.grund
  return (
    <g>
      <Zuckerrohr x={-90} b={150} h={110} />
      <Zuckerrohr x={130} b={60} h={96} />
      {/* Lastwagen voller Zuckerrohr */}
      <g transform="translate(70 0)">
        <Schatten b={120} d={0.1} />
        <path d="M-58 -22v-58h86v58z" fill={F.holz} />
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            d={`M-62 ${-82 - (i % 3) * 5}h${96 + (i % 2) * 6}`}
            stroke={i % 2 ? '#b5cc4c' : '#9cb83c'}
            strokeWidth="5"
            strokeLinecap="round"
            transform={`translate(0 ${i * 2})`}
          />
        ))}
        {[-48, -24, 0, 24].map((px) => (
          <path key={px} d={`M${px} -80v58`} stroke={F.holzS} strokeWidth="2" />
        ))}
        <path d="M28 -22v-42h22l14 18v24z" fill={lkw} />
        <path d="M50 -64l14 18h-14z" fill={F.glas} />
        <rect x="28" y="-48" width="36" height="3" fill={licht(lkw)} />
        <rect x="-60" y="-24" width="126" height="6" fill={F.trim} />
        {[-40, -20, 46].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="-10" r="10" fill={F.reifen} />
            <circle cx={cx} cy="-10" r="4" fill={F.chrom} />
          </g>
        ))}
      </g>
      {/* Carabao-Karren */}
      <g transform="translate(-50 0)">
        <Carabao b={44} />
        <g transform="translate(-50 0)">
          <rect x="-22" y="-30" width="40" height="14" fill={F.holz} />
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M-24 ${-33 - i * 4}h44`}
              stroke="#9cb83c"
              strokeWidth="4"
              strokeLinecap="round"
            />
          ))}
          <circle cx="-2" cy="-12" r="11" fill="none" stroke={F.holzS} strokeWidth="3" />
          <path d="M18 -22h22" stroke={F.holzS} strokeWidth="2" />
        </g>
      </g>
      <Bauer x={-10} f={F.rose} />
      <Bauer x={150} f={F.gelb} />
    </g>
  )
}

/** Oton: kleines Museum mit Säulen; im Giebel und auf dem Banner die Goldmaske von Oton (frei gestaltet). */
function Maske({ x, y, g }: { x: number; y: number; g: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${g})`}>
      <path d="M-8 -10q8-4 16 0v8q0 10-8 12q-8-2-8-12z" fill={P.ocker.licht} />
      <path d="M0 -12q8 2 8 2v8q0 10-8 12z" fill={P.ocker.grund} />
      <path
        d="M-5.6 -4.4h3.6M2 -4.4h3.6M-3 5h6"
        stroke={schatten(P.ocker.grund)}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path d="M0 -2v4" stroke={schatten(P.ocker.grund)} strokeWidth="1.2" />
    </g>
  )
}

function Oton() {
  const w = P.creme.grund
  return (
    <g>
      <Schatten b={250} x={30} d={0.08} />
      <Block x={-40} y={-100} b={170} h={100} t={9} f={w} />
      <Ziegel x={-40} y={-100} b={170} h={100} f={w} saat={12} art="stein" dichte={0.6} />
      {/* Giebel */}
      <path d="M-46 -100L45 -140L136 -100z" fill={w} />
      <path d="M-46 -100L45 -140L136 -100" fill="none" stroke={schatten(w)} strokeWidth="2.6" />
      <Maske x={45} y={-116} g={1.2} />
      <Gesims x={-46} y={-102} b={182} f={w} d={4} />
      {/* Säulen */}
      {/* Vorhalle im Schatten des Giebels, Säulen davor */}
      <rect x="-40" y="-90" width="170" height="84" fill={schatten(w)} opacity="0.3" />
      <rect x="-40" y="-90" width="170" height="5" fill={tief(w)} opacity="0.35" />
      <Nische x={33} y={-64} b={24} h={58} wand={w} innen={F.trim} rahmen={licht(w)} />
      {[-30, -2, 26, 64, 92, 120].map((px) => (
        <g key={px}>
          <rect x={px - 5} y="-90" width="10" height="84" fill={w} />
          <rect x={px + 1} y="-90" width="4" height="84" fill={licht(w)} />
          <rect x={px - 5} y="-90" width="2" height="84" fill={schatten(w)} />
          <rect x={px - 7} y="-92" width="14" height="3" fill={licht(w)} />
          <rect x={px - 7} y="-89" width="14" height="1.4" fill={tief(w)} />
          <rect x={px - 7} y="-9" width="14" height="3" fill={schatten(w)} />
        </g>
      ))}
      {/* Banner */}
      <rect x="4" y="-86" width="20" height="44" fill={F.dach} />
      <Maske x={14} y={-66} g={0.7} />
      <rect x="66" y="-86" width="20" height="44" fill={F.teal} />
      <path d="M70 -74h12M70 -66h12M70 -58h12" stroke="#f6f1e4" strokeWidth="1.6" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={-50 + i * 4} y={-6 + i * 2} width={190 - i * 8} height="2" fill={F.steinS} />
      ))}
      <Person x={-60} f={F.blau} hose={F.trim} />
      <Person x={150} f={F.rose} hose={F.trim} />
    </g>
  )
}

/** Fischfalle aus Bambus (wie im alten Lernpfad). */
function Fischfalle({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M-14 -4c0-12 6-18 14-18s14 6 14 18z" fill="none" stroke={P.ocker.grund} strokeWidth="2" />
      {[-8, -2, 4, 10].map((dx) => (
        <path key={dx} d={`M${dx} -4v${-14 + Math.abs(dx) * 0.6}`} stroke={P.ocker.grund} strokeWidth="1.4" />
      ))}
      <path d="M-14 -4h28" stroke={schatten(P.ocker.grund)} strokeWidth="2" />
    </g>
  )
}

/** Tigbauan: Kirche mit reich verzierter, geschwungener Fassade; davor Fischfallen. */
function Tigbauan() {
  const f = KORALLE
  return (
    <g>
      <Schatten b={240} x={30} d={0.08} />
      <path d="M-20 -100L30 -140L100 -96z" fill={F.dachS} />
      <g transform="translate(30 0)">
        <Fassade b={130} h={100} f={f} giebel="geschwungen" stufen={1} />
        {/* Ornamente */}
        {[-44, 44].map((dx) => (
          <g key={dx}>
            <circle cx={dx} cy={-112} r="6" fill={licht(f)} />
            <circle cx={dx} cy={-112} r="3" fill={schatten(f)} />
          </g>
        ))}
        {[-20, 20].map((dx) => (
          <path key={dx} d={`M${dx - 6} -78q6-8 12 0q-6 6-12 0z`} fill={schatten(f)} />
        ))}
        {/* gedrehte Doppelsäulen neben dem Portal */}
        {[-24, -18, 14, 20].map((dx) => (
          <g key={dx}>
            <rect x={dx} y="-50" width="4" height="46" fill={licht(f)} />
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <path key={k} d={`M${dx} ${-46 + k * 7.4}l4 -3`} stroke={schatten(f)} strokeWidth="1" />
            ))}
          </g>
        ))}
        {[-56, 46].map((dx) => (
          <path key={dx} d={`M${dx} -104q5 -10 10 0`} stroke={schatten(f)} strokeWidth="2" fill="none" />
        ))}
      </g>
      <Glockenturm x={128} b={30} geschosse={[82, 34, 26]} f={f} helm="kuppel" dach={F.teal} />
      <Fischfalle x={-58} />
      <Fischfalle x={-30} />
      <Person x={168} f={F.blau} hose={F.trim} />
    </g>
  )
}

/** Guimbal: Sandsteinkirche mit Wachturm, daneben der Dorfplatz mit Palmen. */
function Guimbal() {
  const f = mische(P.ocker.licht, P.ocker.grund, 0.4)
  return (
    <g>
      <Schatten b={240} x={30} d={0.08} />
      <path d="M-10 -94L36 -130L100 -90z" fill={F.dachS} />
      <g transform="translate(30 0)">
        <Fassade b={116} h={94} f={f} giebel="stufen" />
      </g>
      <Glockenturm x={-52} b={38} geschosse={[70, 44, 36]} f={f} helm="zinnen" />
      {/* Dorfplatz mit Mauer und Palmen; die Bangkas liegen vorn am Strand */}
      <Block x={112} y={-16} b={86} h={16} t={4} f={mische(f, P.creme.grund, 0.3)} />
      <rect x="110" y="-18" width="92" height="3" fill={licht(f)} />
      <g transform="translate(134 -14)">
        <Palme h={84} neig={-7} />
      </g>
      <g transform="translate(184 -14)">
        <Palme h={104} neig={9} />
      </g>
      <Person x={108} f={F.gelb} hose={F.trim} />
    </g>
  )
}

/** Miag-ao: Festungskirche mit zwei ungleichen Türmen und der Kokospalme als Relief im Giebel. */
function MiagAo() {
  const f = mische(P.ocker.licht, P.creme.grund, 0.2)
  const s = schatten(f)
  const fb = 140
  const fh = 102
  return (
    <g>
      <Schatten b={290} x={40} d={0.08} />
      {/* Fassade */}
      <g transform="translate(40 0)">
        <Block x={-fb / 2} y={-fh} b={fb} h={fh} t={10} f={f} />
        <Ziegel x={-fb / 2} y={-fh} b={fb} h={fh} f={f} saat={21} art="stein" dichte={0.8} />
        <path d={`M${-fb / 2 - 3} ${-fh}L0 ${-fh - 52}L${fb / 2 + 3} ${-fh}z`} fill={f} />
        <path
          d={`M${-fb / 2 - 3} ${-fh}L0 ${-fh - 52}L${fb / 2 + 3} ${-fh}`}
          fill="none"
          stroke={s}
          strokeWidth="2.6"
        />
        {/* Kokospalme als Relief */}
        <path d={`M-2 ${-fh - 4}q-3 -18 2 -36`} stroke={s} strokeWidth="3" fill="none" />
        {[-60, -20, 20, 60, 100, 140].map((w) => (
          <path
            key={w}
            d="M0 0q8 -2 14 6"
            stroke={s}
            strokeWidth="2.4"
            fill="none"
            transform={`translate(0 ${-fh - 40}) rotate(${w})`}
          />
        ))}
        <circle cx="-14" cy={-fh - 12} r="3" fill={s} />
        <circle cx="14" cy={-fh - 12} r="3" fill={s} />
        <Kreuz x={0} y={-fh - 52} />
        <Streifen x={-fb / 2} y={-fh + 1} b={fb} d={1.1} />
        {/* Strebepfeiler */}
        {[-fb / 2 - 8, fb / 2 - 2].map((px) => (
          <path key={px} d={`M${px} 0v${-fh * 0.7}l10 -10v${fh * 0.7 + 10}z`} fill={s} />
        ))}
        {[-fb / 2 + 10, fb / 2 - 22].map((px) => (
          <Pilaster key={px} x={px} y={-fh + 8} b={12} h={fh - 16} f={f} />
        ))}
        <rect x={-fb / 2 - 2} y={-fh - 2} width={fb + 4} height="3" fill={licht(f)} />
        <rect x={-fb / 2 - 2} y={-fh + 1} width={fb + 4} height="1.4" fill={tief(f)} />
        <Nische x={-46} y={-fh + 22} b={12} h={26} wand={f} />
        <Nische x={34} y={-fh + 22} b={12} h={26} wand={f} />
        {/* Reliefs neben dem Portal */}
        {[-30, 22].map((px) => (
          <g key={px}>
            <rect x={px} y="-56" width="8" height="18" fill={s} opacity="0.5" />
            <circle cx={px + 4} cy="-60" r="3" fill={s} opacity="0.5" />
          </g>
        ))}
        <Nische x={-13} y={-54} b={26} h={54} wand={f} innen={F.holzS} rahmen={licht(f)} />
        <rect x="-26" y="-4" width="52" height="4" fill={F.steinS} />
      </g>
      {/* Türme: links höher, rechts niedriger */}
      <Glockenturm x={-52} b={44} geschosse={[110, 40, 32]} f={f} helm="zinnen" />
      <Glockenturm x={132} b={40} geschosse={[110, 38]} f={f} helm="zinnen" />
      <Person x={-6} f={F.rose} hose={F.trim} />
      <Person x={176} f={F.blau} hose={F.trim} />
    </g>
  )
}

/** San Joaquin: Campo Santo, die barocke Friedhofskapelle oben an einer breiten Treppe. */
function SanJoaquin() {
  const f = KORALLE
  return (
    <g>
      <Schatten b={250} x={40} d={0.08} />
      {/* Treppe */}
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i}>
          <rect
            x={-60 + i * 10}
            y={-8 - i * 8}
            width={200 - i * 20}
            height="8"
            fill={i % 2 ? F.stein : licht(F.stein)}
          />
          <rect x={-60 + i * 10} y={-1 - i * 8} width={200 - i * 20} height="1.6" fill={F.steinS} />
        </g>
      ))}
      {/* Mauer mit Pfeilern und Urnen */}
      {[-60, 140].map((px) => (
        <g key={px}>
          <rect x={px - 5} y="-30" width="10" height="30" fill={f} />
          <circle cx={px} cy="-34" r="5" fill={schatten(f)} />
        </g>
      ))}
      {/* Kapelle */}
      <g transform="translate(40 -48)">
        <Block x={-40} y={-82} b={80} h={82} t={7} f={f} />
        <Ziegel x={-40} y={-82} b={80} h={82} f={f} saat={17} art="stein" dichte={0.7} sockel={2} />
        <path d="M-42 -82c6 0 10-10 16-12c4-14 14-22 26-22s22 8 26 22c6 2 10 12 16 12z" fill={f} />
        <path
          d="M-42 -82c6 0 10-10 16-12c4-14 14-22 26-22s22 8 26 22c6 2 10 12 16 12"
          fill="none"
          stroke={schatten(f)}
          strokeWidth="2.4"
        />
        <circle cx="0" cy="-98" r="7" fill={F.glas} stroke={F.trim} strokeWidth="1.6" />
        <Kreuz x={0} y={-116} />
        {[-37, 28].map((px) => (
          <Pilaster key={px} x={px} y={-78} b={9} h={74} f={f} />
        ))}
        <Gesims x={-42} y={-84} b={84} f={f} d={3} />
        <Nische x={-14} y={-50} b={28} h={50} wand={f} innen={F.trim} rahmen={licht(f)} />
        <path d="M-9 -34h18M0 -44v44" stroke={schatten(f)} strokeWidth="1.6" />
        <Nische x={-26} y={-64} b={9} h={18} wand={f} />
        <Nische x={17} y={-64} b={9} h={18} wand={f} />
      </g>
      {/* Gräber */}
      {[-38, 118].map((px) => (
        <g key={px}>
          <rect x={px - 7} y="-64" width="14" height="10" fill="#f6f1e4" />
          <Kreuz x={px} y={-64} g={0.6} />
        </g>
      ))}
      <Person x={-80} f={F.gelb} hose={F.trim} />
    </g>
  )
}

/** Jordan (Guimaras): Mango-Plantage und Verkaufsstand mit Kisten voller Mangos. */
function Jordan() {
  return (
    <g>
      <g transform="translate(-20 0)">
        <Mangobaum h={150} />
      </g>
      <g transform="translate(150 0)">
        <Mangobaum h={128} />
      </g>
      <g transform="translate(70 0)">
        <Mangobaum h={172} />
      </g>
      {/* Stand */}
      <g transform="translate(60 0)">
        <Schatten b={110} d={0.08} />
        <path d="M-44 -54v54M44 -54v54" stroke={F.holzS} strokeWidth="2.4" />
        <path d="M-52 -50l8-14h88l8 14z" fill={F.gelb} />
        <path d="M-52 -50h104" stroke={F.dach} strokeWidth="3" />
        <rect x="-40" y="-26" width="80" height="26" fill={F.holz} />
        <rect x="-40" y="-26" width="80" height="3" fill={licht(F.holz)} />
        {Array.from({ length: 4 }, (_, i) => (
          <g key={i}>
            <rect x={-38 + i * 19.4} y="-38" width="16" height="12" fill={P.holz.licht} />
            {[0, 1, 2].map((k) => (
              <ellipse
                key={k}
                cx={-34 + i * 19.4 + k * 4.4}
                cy={-39 - (k % 2) * 2}
                rx="3"
                ry="2.4"
                fill={k % 2 ? P.ocker.licht : P.ocker.grund}
              />
            ))}
          </g>
        ))}
        {/* Mango-Schild */}
        <rect x="-18" y="-80" width="36" height="22" rx="3" fill="#f6f1e4" />
        <ellipse cx="0" cy="-69" rx="10" ry="7" fill={P.ocker.grund} transform="rotate(-20 0 -69)" />
        <path d="M4 -76q6-4 8 0" stroke={P.gruen.grund} strokeWidth="2.4" fill="none" />
        <Person x={0} f={F.rose} hose={F.trim} />
      </g>
      <Person x={-60} f={F.blau} hose={F.trim} />
    </g>
  )
}

/** Buenavista: Landteil zur Roca Encantada: grüner Uferhügel mit Aussichtspavillon, Treppe und Mangobäumen.
 *  Der Fels mit dem Sommerhaus liegt vorn im Meer (vorne.tsx). Frei gestaltet. */
function Aussichtspavillon() {
  const stein = mische(P.creme.schatten, P.ocker.grund, 0.15)
  const holz = P.holz.grund
  return (
    <g>
      <path d="M-70 0C-54 -26 -30 -44 4 -48H116C150 -44 178 -26 200 0z" fill={P.gruen.grund} />
      <path d="M116 -48C150 -44 178 -26 200 0H150C146 -22 134 -38 116 -48z" fill={P.gruen.licht} />
      <g transform="translate(-26 -26)">
        <Mangobaum h={92} />
      </g>
      <g transform="translate(166 -24)">
        <Palme h={104} neig={9} />
      </g>
      {/* Terrasse aus Stein */}
      <Block x={6} y={-62} b={108} h={62} t={7} f={stein} />
      <Ziegel x={6} y={-62} b={108} h={62} f={stein} saat={5} art="stein" dichte={0.9} />
      <rect x="2" y="-65" width="118" height="4" fill={licht(stein)} />
      {/* Freitreppe */}
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i}>
          <rect x={40 - i * 1.6} y={-62 + i * 6.9} width={40 + i * 3.2} height="7" fill={licht(stein)} />
          <rect x={40 - i * 1.6} y={-57 + i * 6.9} width={40 + i * 3.2} height="2" fill={schatten(stein)} />
        </g>
      ))}
      {/* Pavillon mit zweistufigem Dach */}
      {[12, 40, 76, 104].map((x) => (
        <g key={x}>
          <rect x={x - 3} y="-112" width="6" height="48" fill={holz} />
          <rect x={x + 1} y="-112" width="2" height="48" fill={licht(holz)} />
          <path d={`M${x} -100l9 -10M${x} -100l-9 -10`} stroke={holz} strokeWidth="2" />
        </g>
      ))}
      {[
        [12, 40],
        [76, 104],
      ].map(([a, b]) => (
        <g key={a}>
          <path d={`M${a} -78H${b}M${a} -68H${b}`} stroke="#f6f1e4" strokeWidth="2" />
          <path
            d={Array.from({ length: 5 }, (_, i) => `M${a + 4 + i * 5.2} -78v10`).join('')}
            stroke="#f6f1e4"
            strokeWidth="1.4"
          />
        </g>
      ))}
      <path d="M-6 -110L22 -138H96L124 -110z" fill={P.rot.grund} />
      <path d="M96 -138L124 -110H106L84 -138z" fill={P.rot.licht} />
      <rect x="-6" y="-112" width="130" height="4" fill={P.rot.schatten} />
      <rect x="30" y="-150" width="58" height="12" fill="#f6f1e4" />
      {[36, 48, 60, 72].map((x) => (
        <rect key={x} x={x} y="-148" width="8" height="8" fill={F.glas} />
      ))}
      <path d="M20 -150L46 -172H72L98 -150z" fill={P.rot.grund} />
      <path d="M72 -172L98 -150H84L62 -172z" fill={P.rot.licht} />
      <rect x="20" y="-152" width="78" height="3" fill={P.rot.schatten} />
      <path d="M59 -172v-12" stroke={F.trim} strokeWidth="1.8" />
      <path d="M59 -184l13 4l-13 4z" fill={P.ocker.grund} />
      {/* Fernrohr und Gäste */}
      <g transform="translate(52 -64)">
        <Person f={F.gelb} hose={F.trim} />
      </g>
      <g transform="translate(68 -64)">
        <Person f={F.blau} hose={F.trim} />
      </g>
      <Person x={18} f={F.rose} hose={F.blauS} />
    </g>
  )
}

/** Nueva Valencia: Ruine des Guisi-Leuchtturms mit den Mauerresten des Wärterhauses. */
function GuisiLeuchtturm() {
  const s = ALTSTEIN
  return (
    <g>
      <Schatten b={240} x={40} d={0.08} />
      {/* Hügel */}
      <path d="M-40 0q30-40 90-44q80 0 110 44z" fill={P.gruen.licht} />
      {/* Mauerreste */}
      <g transform="translate(-6 -16)">
        <path d="M-30 0v-40h20v8h14v-14h18v46z" fill={s} />
        <Bogen x={-24} y={-30} b={10} h={20} f={schatten(s)} />
        <Bogen x={6} y={-34} b={10} h={24} f={schatten(s)} />
      </g>
      {/* Turm */}
      <g transform="translate(90 -36)">
        <path d="M-18 0l4-140h28l4 140z" fill={s} />
        <path d="M6 -140h8l4 140h-12z" fill={licht(s)} />
        <path d="M-18 0l4-140h3l-2 140z" fill={schatten(s)} />
        {[-110, -76, -40].map((y) => (
          <Bogen key={y} x={-4} y={y} b={8} h={14} f={F.trim} />
        ))}
        <rect x="-20" y="-146" width="40" height="6" fill={schatten(s)} />
        {/* abgebrochene Laterne */}
        <path d="M-14 -146v-14h6v6h8v-10h6v18z" fill={F.trim} />
        {/* Ranken */}
        <path d="M-12 -20q8-30 -2-60" stroke={P.gruen.grund} strokeWidth="3" fill="none" />
        <circle cx="-10" cy="-50" r="4" fill={P.gruen.grund} />
        <circle cx="-4" cy="-28" r="3" fill={P.gruen.licht} />
      </g>
      <g transform="translate(176 -2)">
        <Palme h={88} neig={10} />
      </g>
      <Person x={30} f={F.gelb} hose={F.trim} />
    </g>
  )
}

export const WAHRZEICHEN_LINIE2 = {
  Pavia: { name: 'Reisfelder', links: -100, rechts: 190, bild: <Reisfelder /> },
  'Santa Barbara': {
    name: 'Kirche & Golfplatz',
    links: -60,
    rechts: 200,
    bild: <SantaBarbara />,
    patina: true as const,
  },
  Cabatuan: { name: 'Tinu-om', links: -70, rechts: 206, bild: <Cabatuan />, patina: true as const },
  Janiuay: { name: 'Alter Friedhof', links: -100, rechts: 176, bild: <Janiuay />, patina: true as const },
  Passi: { name: 'Zuckerrohr', links: -112, rechts: 190, bild: <Passi /> },
  Oton: { name: 'Goldmaske von Oton', links: -70, rechts: 160, bild: <Oton />, patina: true as const },
  Tigbauan: { name: 'Fischerei', links: -76, rechts: 180, bild: <Tigbauan />, patina: true as const },
  Guimbal: { name: 'Strand & Bangka', links: -80, rechts: 214, bild: nachRechts(<Guimbal />, 10) },
  'Miag-ao': {
    name: 'Miag-ao Church',
    links: -80,
    rechts: 186,
    bild: nachRechts(<MiagAo />, 4),
    patina: true as const,
  },
  'San Joaquin': {
    name: 'Campo Santo',
    links: -90,
    rechts: 150,
    bild: <SanJoaquin />,
    patina: true as const,
  },
  Jordan: { name: 'Guimaras-Mangos', links: -80, rechts: 186, bild: <Jordan /> },
  Buenavista: { name: 'Roca Encantada', links: -64, rechts: 192, bild: <Aussichtspavillon /> },
  'Nueva Valencia': {
    name: 'Guisi-Leuchtturm',
    links: -44,
    rechts: 196,
    bild: <GuisiLeuchtturm />,
    patina: true as const,
  },
}
