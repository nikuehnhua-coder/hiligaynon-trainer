// Wahrzeichen der Linie 4 (Capiz). Motive wie im alten Lernpfad (src/Landschaft.tsx).
import { licht, mische, P, schatten } from './farben'
import { Block, Bogen, F, Kreuz, NipaHuette, Palme, Person, Schatten, Streifen } from './figuren'
import { Fassade, Gesims, Nische, Ziegel } from './wz-teile'

const KORALLE = mische(P.creme.grund, P.ocker.grund, 0.3)

/** Krabbe in Seitenansicht. */
function Krabbe({ x, y, g = 1 }: { x: number; y: number; g?: number }) {
  const f = P.rot.licht
  return (
    <g transform={`translate(${x} ${y}) scale(${g})`}>
      <path
        d="M-8 0q-4 -2 -6 2M8 0q4 -2 6 2M-6 1l-4 4M6 1l4 4"
        stroke={schatten(f)}
        strokeWidth="1.4"
        fill="none"
      />
      <ellipse cx="0" cy="-1" rx="8" ry="5" fill={f} />
      <path d="M-6 -4q-6 -6 -2 -10q2 4 4 2M6 -4q6 -6 2 -10q-2 4 -4 2" fill={f} />
      <circle cx="-2.4" cy="-5" r="1" fill={F.trim} />
      <circle cx="2.4" cy="-5" r="1" fill={F.trim} />
    </g>
  )
}

/** Roxas City: Fischmarkthalle mit Ständen voller Muscheln, Garnelen und Krebse; Krabbe als Schild. */
function Seafood() {
  const dach = P.petrol.grund
  return (
    <g>
      <Schatten b={260} x={40} d={0.08} />
      <g transform="translate(40 0)">
        {/* Rundes Hallendach auf Stützen */}
        {[-100, -50, 0, 50, 100].map((px) => (
          <g key={px}>
            <rect x={px - 3} y="-84" width="6" height="84" fill={P.creme.grund} />
            <rect x={px + 1} y="-84" width="2" height="84" fill={licht(P.creme.grund)} />
          </g>
        ))}
        <path d="M-116 -84q116 -60 232 0z" fill={dach} />
        <path d="M20 -112q60 6 96 28h-22q-30 -18 -74 -26z" fill={licht(dach)} />
        <rect x="-118" y="-88" width="236" height="6" fill={schatten(dach)} />
        {/* Krabbe als Schild */}
        <circle cx="0" cy="-118" r="20" fill="#f6f1e4" />
        <Krabbe x={0} y={-116} g={1.5} />
        {/* Stände */}
        {[-80, -28, 24, 76].map((px, i) => (
          <g key={px}>
            <rect x={px - 20} y="-26" width="40" height="26" fill={F.holz} />
            <rect x={px - 20} y="-26" width="40" height="3" fill={licht(F.holz)} />
            <ellipse cx={px} cy="-27" rx="17" ry="3.4" fill={P.ocker.licht} />
            {i % 2 === 0 ? (
              <>
                {[-8, -2, 4, 10].map((dx) => (
                  <path
                    key={dx}
                    d={`M${px + dx - 3} -28a3 3 0 0 1 6 0z`}
                    fill={dx % 4 ? '#f2ead8' : '#c9d6d4'}
                  />
                ))}
              </>
            ) : (
              <>
                {[-8, 0, 8].map((dx) => (
                  <path key={dx} d={`M${px + dx - 4} -28q4 -6 8 -2q-2 2 -4 0z`} fill={P.terra.licht} />
                ))}
              </>
            )}
            <Person x={px + 4} f={[F.gelb, F.rose, F.blau, P.gruen.licht][i]} hose={F.trim} />
          </g>
        ))}
        <Krabbe x={-54} y={-30} g={0.9} />
        <Krabbe x={50} y={-30} g={0.9} />
      </g>
      <g transform="translate(186 -2)">
        <Palme h={110} neig={10} />
      </g>
    </g>
  )
}

/** Panay: Steinkirche mit mächtigem Glockenturm; im offenen Bogen hängt die große Glocke (Dakong Lingganay). */
function Panay() {
  const f = KORALLE
  return (
    <g>
      <Schatten b={280} x={40} d={0.08} />
      <path d="M-30 -110L20 -150L100 -104z" fill={F.dachS} />
      <g transform="translate(20 0)">
        <Fassade b={140} h={110} f={f} giebel="dreieck" stufen={1} saat={7} />
      </g>
      {/* Glockenturm */}
      <g transform="translate(140 0)">
        <Block x={-30} y={-120} b={60} h={120} t={7} f={f} />
        <Ziegel x={-30} y={-120} b={60} h={120} f={f} saat={41} art="stein" dichte={0.7} />
        <Gesims x={-33} y={-122} b={66} f={f} d={4} />
        <Nische x={-10} y={-100} b={20} h={36} wand={f} />
        <Block x={-26} y={-196} b={52} h={72} t={6} f={f} />
        <Ziegel x={-26} y={-196} b={52} h={72} f={f} saat={43} art="stein" dichte={0.6} sockel={0} />
        <Gesims x={-29} y={-198} b={58} f={f} d={4} />
        {/* großer Bogen mit Glocke */}
        <Nische x={-18} y={-188} b={36} h={60} wand={f} innen={F.trim} />
        <path d="M-14 -138q0 -34 14 -38q14 4 14 38z" fill={P.ocker.grund} />
        <path d="M2 -176q12 4 12 38h-6q0 -30 -6 -38z" fill={licht(P.ocker.grund)} />
        <rect x="-16" y="-140" width="32" height="4" rx="2" fill={schatten(P.ocker.grund)} />
        <path d="M0 -176v-6" stroke={F.trim} strokeWidth="3" />
        {/* Pyramidendach */}
        <path d="M-32 -200L0 -232L32 -200z" fill={F.dach} />
        <path d="M0 -232L32 -200h-12z" fill={licht(F.dach)} />
        <Kreuz x={0} y={-232} />
      </g>
      <Person x={-40} f={F.gelb} hose={F.trim} />
      <Person x={100} f={F.rose} hose={F.trim} />
    </g>
  )
}

/** Capiz-Laterne (Parol) als Stern. */
function Parol({ x, y, r, f }: { x: number; y: number; r: number; f: string }) {
  const pkt = Array.from({ length: 10 }, (_, i) => {
    const w = (i * Math.PI) / 5 - Math.PI / 2
    const rr = i % 2 ? r * 0.45 : r
    return `${x + rr * Math.cos(w)},${y + rr * Math.sin(w)}`
  }).join(' ')
  return (
    <g>
      <polygon points={pkt} fill="#f7efd8" stroke={f} strokeWidth="2" />
      <circle cx={x} cy={y} r={r * 0.3} fill={f} opacity="0.5" />
      <path
        d={`M${x - r * 0.4} ${y + r * 0.6}l-2 ${r * 0.6}M${x + r * 0.4} ${y + r * 0.6}l2 ${r * 0.6}`}
        stroke={f}
        strokeWidth="1.4"
      />
    </g>
  )
}

/** Pontevedra: Werkstatt für Capiz-Muscheln mit Muschelfenstern; davor ein großer Parol und Muscheln zum Trocknen. */
function CapizWerkstatt() {
  const holz = P.holz.licht
  return (
    <g>
      <Schatten b={260} x={40} d={0.08} />
      <g transform="translate(40 0)">
        <Block x={-90} y={-92} b={180} h={92} t={8} f={holz} />
        {/* Capiz-Fenster */}
        {[-80, -38, 4, 46].map((fx) => (
          <g key={fx}>
            <rect x={fx} y="-82" width="34" height="40" fill={F.holzS} />
            {[0, 1, 2, 3].map((r) =>
              [0, 1, 2, 3].map((c) => (
                <rect
                  key={`${r}${c}`}
                  x={fx + 2 + c * 8}
                  y={-80 + r * 9.6}
                  width="6.4"
                  height="8"
                  fill={(r + c) % 3 ? '#f7efd8' : '#efe3c4'}
                />
              )),
            )}
          </g>
        ))}
        <Bogen x={-14} y={-38} b={28} h={38} f={F.holzS} />
        <Streifen x={-90} y={-46} b={180} d={0.8} />
        <path d="M-102 -92L0 -134L102 -92z" fill={P.petrol.grund} />
        <path d="M0 -134L102 -92h-16z" fill={licht(P.petrol.grund)} />
        {/* Muscheln trocknen auf Matten */}
        {[-110, 110].map((mx) => (
          <g key={mx}>
            <rect x={mx - 22} y="-4" width="44" height="4" fill={P.ocker.licht} />
            {Array.from({ length: 6 }, (_, i) => (
              <circle
                key={i}
                cx={mx - 18 + i * 7.2}
                cy="-5"
                r="3"
                fill="#f7efd8"
                stroke="#e2d4b0"
                strokeWidth="0.8"
              />
            ))}
          </g>
        ))}
      </g>
      {/* großer Parol an einer Stange */}
      <path d="M176 0V-150" stroke={F.trim} strokeWidth="2.4" />
      <Parol x={176} y={-158} r={24} f={F.dach} />
      <Parol x={-24} y={-70} r={12} f={F.teal} />
      <path d="M-24 -82v-14" stroke={F.trim} strokeWidth="1" />
      <Person x={10} f={F.rose} hose={F.trim} />
      <Person x={150} f={F.gelb} hose={F.trim} sitzt />
    </g>
  )
}

/** Pilar: Fischerdorf an der Bucht: Pfahlhäuser mit gemeinsamem Steg, Reusen zum Trocknen. Reuse und Bangka
 *  im Wasser liegen vorn (vorne.tsx). */
function Bucht() {
  const bambus = mische(P.ocker.licht, P.gruen.licht, 0.25)
  return (
    <g>
      <Schatten b={280} x={70} d={0.08} />
      <path d="M-72 0C-30 -12 170 -14 220 0z" fill="#ecd193" />
      <g transform="translate(206 -4)">
        <Palme h={132} neig={10} />
      </g>
      <g transform="translate(-54 -4)">
        <Palme h={108} neig={-8} />
      </g>
      {[
        [2, 1.5],
        [150, 1.45],
        [76, 2.1],
      ].map(([x, g]) => (
        <g key={x} transform={`translate(${x} -2) scale(${g})`}>
          <NipaHuette b={54} />
        </g>
      ))}
      {/* Reusen zum Trocknen */}
      {[112, 122].map((x, i) => (
        <g key={x}>
          <path
            d={`M${x - 6} 0C${x - 8} -14 ${x - 3} -20 ${x} -${22 + i * 3}C${x + 3} -20 ${x + 8} -14 ${x + 6} 0z`}
            fill={bambus}
          />
          <path
            d={`M${x - 3} 0q-1 -12 3 -20M${x + 3} 0q1 -12 -3 -20M${x - 7} -7h14M${x - 6} -14h12`}
            stroke={schatten(bambus)}
            strokeWidth="1"
            fill="none"
          />
        </g>
      ))}
      <Person x={36} f={F.gelb} hose={F.trim} />
      <Person x={186} f={F.rose} hose={F.blauS} />
    </g>
  )
}

/** Sigma: Wasserfall aus einer Felswand hinter dem Ort, mit Becken und Grün. */
function Wasserfall() {
  const fels = '#a68f73'
  return (
    <g>
      {/* Felswand */}
      <path d="M-60 0V-120q20 -60 80 -70q70 -6 110 20q40 30 40 80V0z" fill={fels} />
      <path d="M120 -170q40 30 50 80V0h-30V-90q-6 -46 -20 -80z" fill={licht(fels)} />
      <path d="M-60 0V-120q8 -24 22 -40v160z" fill={schatten(fels)} />
      {[-30, 20, 90].map((px, i) => (
        <path
          key={px}
          d={`M${px} ${-100 + i * 20}l18 -10 14 8`}
          stroke={schatten(fels)}
          strokeWidth="2"
          fill="none"
        />
      ))}
      {/* Grün oben */}
      {[-50, -20, 10, 50, 90, 130, 160].map((px, i) => (
        <circle
          key={px}
          cx={px}
          cy={-166 - (i % 2) * 8 + Math.abs(px - 50) * 0.18}
          r={14 + (i % 3) * 4}
          fill={i % 2 ? P.gruen.grund : P.gruen.licht}
        />
      ))}
      {/* Wasserfall */}
      <path d="M40 -178h40v150h-40z" fill="#bfe6e6" />
      {[46, 56, 66, 74].map((px) => (
        <path key={px} d={`M${px} -176v148`} stroke="#f2fbf9" strokeWidth="2.4" />
      ))}
      {/* Becken */}
      <ellipse cx="60" cy="-14" rx="80" ry="14" fill="#5fb0b0" />
      <ellipse cx="60" cy="-18" rx="40" ry="6" fill="#f2fbf9" opacity="0.8" />
      {[20, 100].map((px) => (
        <path key={px} d={`M${px} -22q6 -4 12 0`} stroke="#f2fbf9" strokeWidth="1.4" fill="none" />
      ))}
      {/* Farne */}
      {[-40, 150].map((px) => (
        <g key={px}>
          {[-30, 0, 30].map((w) => (
            <path
              key={w}
              d="M0 0q-4 -16 2 -26"
              stroke={P.gruen.grund}
              strokeWidth="4"
              fill="none"
              transform={`translate(${px} 0) rotate(${w})`}
            />
          ))}
        </g>
      ))}
      <Person x={0} f={F.rose} hose={F.trim} />
      <Person x={124} f={F.blau} hose={F.trim} />
    </g>
  )
}

/** Dao: Hängebrücke aus Holz und Seilen (der Fluss liegt vorn). */
function Haengebruecke() {
  const holz = F.holz
  return (
    <g>
      {/* grüne Senke unter der Brücke; der Fluss liegt vorn (Flussufer in vorne.tsx) */}
      <rect x="-70" y="-26" width="280" height="26" fill={P.gruen.schatten} />
      <path d="M-40 0C0 -14 140 -14 180 0z" fill={P.gruen.grund} />
      {[-24, 8, 40, 74, 106, 138, 164].map((px, i) => (
        <circle key={px} cx={px} cy={-3} r={7 + (i % 3) * 2} fill={i % 2 ? P.gruen.licht : P.gruen.grund} />
      ))}
      {/* Ufer */}
      <path d="M-70 0v-40h40l12 40z" fill={P.gruen.grund} />
      <path d="M210 0v-40h-40l-12 40z" fill={P.gruen.grund} />
      {/* Türme */}
      {[-40, 180].map((px) => (
        <g key={px}>
          <rect x={px - 10} y="-130" width="6" height="90" fill={holz} />
          <rect x={px + 4} y="-130" width="6" height="90" fill={licht(holz)} />
          <rect x={px - 13} y="-134" width="26" height="6" fill={F.holzS} />
          <path d={`M${px - 10} -100h20M${px - 10} -70h20`} stroke={F.holzS} strokeWidth="2" />
        </g>
      ))}
      {/* Tragseile und Hänger */}
      <path d="M-40 -130Q70 -44 180 -130" stroke={F.trim} strokeWidth="2" fill="none" />
      <path d="M-40 -116Q70 -30 180 -116" stroke={F.trim} strokeWidth="1.2" fill="none" />
      {/* Laufsteg */}
      <path d="M-40 -42Q70 -20 180 -42" stroke={holz} strokeWidth="5" fill="none" />
      {Array.from({ length: 15 }, (_, i) => {
        const t = (i + 1) / 16
        const px = -40 + 220 * t
        const seil = (1 - t) * (1 - t) * -130 + 2 * t * (1 - t) * -44 + t * t * -130
        const steg = (1 - t) * (1 - t) * -42 + 2 * t * (1 - t) * -20 + t * t * -42
        return <path key={i} d={`M${px} ${seil}V${steg}`} stroke={F.trim} strokeWidth="0.9" />
      })}
      <g transform="translate(40 -24)">
        <Person f={F.gelb} hose={F.trim} />
      </g>
      <g transform="translate(96 -24)">
        <Person f={F.rose} hose={F.trim} />
      </g>
      <g transform="translate(-60 -40)">
        <Palme h={90} neig={-8} />
      </g>
    </g>
  )
}

/** Dumarao: Hügelland mit Aussichtshütte oben, Hütte am Hang und Palmen. */
function Huegelland() {
  return (
    <g>
      <path d="M-70 0q40 -90 110 -110q80 -20 130 40q30 40 40 70z" fill={P.gruen.licht} />
      <path d="M100 -104q60 10 90 56q10 20 20 48h-30q-14 -60 -80 -104z" fill={licht(P.gruen.licht)} />
      <path d="M-70 0q30 -60 70 -84q-30 40 -40 84z" fill={P.gruen.grund} />
      {/* Terrassen */}
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M${-40 + i * 20} ${-20 - i * 24}q60 -10 ${160 - i * 30} 0`}
          stroke={P.gruen.grund}
          strokeWidth="2"
          fill="none"
        />
      ))}
      {/* Aussichtshütte oben */}
      <g transform="translate(60 -112)">
        <NipaHuette b={50} />
      </g>
      {/* Hütte am Hang */}
      <g transform="translate(150 -40) scale(0.8)">
        <NipaHuette b={50} />
      </g>
      {/* Weg */}
      <path
        d="M0 -4q30 -20 40 -50q10 -30 26 -58"
        stroke="#e6d4a8"
        strokeWidth="3"
        fill="none"
        strokeDasharray="6 4"
      />
      <g transform="translate(-30 -30)">
        <Palme h={80} neig={-6} />
      </g>
      <g transform="translate(110 -76)">
        <Palme h={60} neig={6} />
      </g>
      <Person x={20} f={F.blau} hose={F.trim} />
    </g>
  )
}

export const WAHRZEICHEN_LINIE4 = {
  'Roxas City': { name: 'Meeresfrüchte', links: -80, rechts: 196, bild: <Seafood />, patina: true as const },
  Panay: { name: 'Dakong Lingganay', links: -60, rechts: 176, bild: <Panay />, patina: true as const },
  Pontevedra: {
    name: 'Capiz-Muscheln',
    links: -96,
    rechts: 200,
    bild: <CapizWerkstatt />,
    patina: true as const,
  },
  Pilar: { name: 'Bucht', links: -70, rechts: 220, bild: <Bucht /> },
  Sigma: { name: 'Wasserfall', links: -60, rechts: 180, bild: <Wasserfall /> },
  Dao: { name: 'Hängebrücke', links: -70, rechts: 210, bild: <Haengebruecke /> },
  Dumarao: { name: 'Hügelland', links: -70, rechts: 210, bild: <Huegelland /> },
}
