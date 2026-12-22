// Abnutzung: Risse, Flecken, Rost und Flickwerk, damit ein Ort gelebt aussieht statt neu.
// Die Stärke (0–1) steht pro Ort in orte.json als `patina`; ohne Eintrag gilt PATINA_STANDARD (szenen.ts).
// Welche Spuren ein Gebäude trägt, hängt nur von seinem festen Zufallswert ab: jedes Haus anders,
// aber jedes Mal gleich. Alles flach und zurückhaltend; Wahrzeichen bekommen nur Patina, keinen Verfall.
import type { ReactNode } from 'react'
import { licht, mische, P, schatten, tief } from './farben'
import { F } from './figuren'

/** Fester Zufallswert 0–1 aus einer Zahl. */
export function zufall(n: number) {
  const v = Math.sin(n * 91.3458 + 47.853) * 24634.6345
  return v - Math.floor(v)
}

/** Welche Spuren ein Gebäude trägt. */
export interface Spuren {
  /** Wasserflecken unter Fenstern und an der Regenrinne */
  wasser: boolean
  risse: boolean
  abblaettern: boolean
  /** Moos und dunkle Flecken am Sockel */
  sockel: boolean
  rost: boolean
  /** ein Dachblech in anderer Farbe */
  flicken: boolean
  /** verblasstes Schild, Schrift von Hand und etwas schief */
  verblasst: boolean
  /** Behelfs-Vordach aus Wellblech */
  vordach: boolean
  saat: number
}

/** Verteilt die Spuren fest nach Zufallswert. Etwa jedes vierte Gebäude bleibt gepflegt. */
export function spurenFuer(saat: number, staerke: number): Spuren | undefined {
  if (!staerke) return undefined
  const r = (k: number) => zufall(saat * 13.37 + k * 7.13)
  if (r(0) < 0.25) return undefined
  const p = (k: number, basis: number) => r(k) < basis * staerke
  return {
    wasser: p(1, 0.8),
    risse: p(2, 0.45),
    abblaettern: p(3, 0.4),
    sockel: p(4, 0.7),
    rost: p(5, 0.75),
    flicken: p(6, 0.4),
    verblasst: p(7, 0.6),
    vordach: p(8, 0.3),
    saat,
  }
}

/** Unregelmäßiger, weicher Fleck um (x, y). */
function fleckPfad(x: number, y: number, r: number, saat: number, streckY = 1) {
  const n = 7
  const punkte = Array.from({ length: n }, (_, i) => {
    const w = (i / n) * Math.PI * 2
    const rr = r * (0.65 + zufall(saat + i * 3.1) * 0.5)
    return [x + Math.cos(w) * rr, y + Math.sin(w) * rr * streckY]
  })
  const mitte = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  let d = `M${mitte(punkte[n - 1], punkte[0]).join(' ')}`
  for (let i = 0; i < n; i++) {
    const m = mitte(punkte[i], punkte[(i + 1) % n])
    d += `Q${punkte[i][0].toFixed(1)} ${punkte[i][1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`
  }
  return d + 'z'
}

/** Nach unten auslaufende Laufspur (Wasser, Rost): oben breit, unten rund und schmal. */
function laufspur(x: number, y: number, b: number, l: number) {
  return `M${x} ${y}h${b}l${-b * 0.25} ${l * 0.75}q${-b * 0.25} ${l * 0.3} ${-b * 0.5} 0z`
}

/** Haarriss im Zickzack. */
function riss(x: number, y: number, l: number, saat: number, richtung = 1) {
  let d = `M${x} ${y}`
  let cx = x
  let cy = y
  const n = 4
  for (let i = 0; i < n; i++) {
    cx += richtung * (l / n) * (0.4 + zufall(saat + i) * 0.5)
    cy += (l / n) * (0.6 + zufall(saat + i * 2.7) * 0.5) * (i % 2 ? 0.6 : 1)
    d += `L${cx.toFixed(1)} ${cy.toFixed(1)}`
  }
  return d
}

export interface FensterLage {
  x: number
  y: number
  b: number
  h: number
}

/** Spuren auf einer Hauswand (Rechteck von x/y mit Breite b und Höhe h; Fuß bei y + h). */
export function WandSpuren({
  x,
  y,
  b,
  h,
  f,
  spuren,
  fenster = [],
}: {
  x: number
  y: number
  b: number
  h: number
  f: string
  spuren: Spuren
  fenster?: FensterLage[]
}) {
  const { saat } = spuren
  const fleck = mische(tief(f), P.holz.schatten, 0.35)
  const teile: ReactNode[] = []
  if (spuren.wasser) {
    // unter einzelnen Fensterbänken
    fenster.forEach((fe, i) => {
      if (zufall(saat * 3 + i) > 0.55) return
      const l = 7 + zufall(saat + i * 5) * 9
      teile.push(
        <path
          key={`w${i}`}
          d={laufspur(fe.x + 1, fe.y + fe.h + 3.2, fe.b - 2, l)}
          fill={fleck}
          opacity="0.5"
        />,
      )
    })
    // an der Regenrinne (rechts oder links unter der Dachkante)
    const rx = zufall(saat * 7) < 0.5 ? x + b - 7 : x + 3
    teile.push(
      <path key="rinne" d={laufspur(rx, y + 1, 6, Math.min(h * 0.55, 38))} fill={fleck} opacity="0.42" />,
    )
  }
  if (spuren.risse) {
    const start = fenster[Math.floor(zufall(saat * 11) * fenster.length)]
    const sx = start ? start.x + start.b + 1 : x + b * 0.3
    const sy = start ? start.y + start.h + 2 : y + h * 0.25
    teile.push(
      <path
        key="riss"
        d={riss(sx, sy, 12 + zufall(saat) * 8, saat, 1)}
        stroke={fleck}
        strokeWidth="0.8"
        fill="none"
        opacity="0.75"
        strokeLinecap="round"
      />,
    )
    teile.push(
      <path
        key="riss2"
        d={riss(x + 2, y + h * 0.45, 9, saat + 9, 1)}
        stroke={fleck}
        strokeWidth="0.7"
        fill="none"
        opacity="0.6"
        strokeLinecap="round"
      />,
    )
  }
  if (spuren.abblaettern) {
    // abgeblätterte Farbe: darunter der helle Putz, Kante unten links im Schatten
    const n = 1 + Math.floor(zufall(saat * 5) * 2)
    for (let i = 0; i < n; i++) {
      const fx = x + 5 + zufall(saat * 2 + i * 4.3) * (b - 10)
      const fy = y + 5 + zufall(saat * 4 + i * 1.7) * Math.max(4, h * 0.4)
      if (
        fenster.some((fe) => fx > fe.x - 4 && fx < fe.x + fe.b + 4 && fy > fe.y - 4 && fy < fe.y + fe.h + 6)
      )
        continue
      const r = 2.4 + zufall(saat + i) * 2.2
      const d = fleckPfad(fx, fy, r * 1.3, saat * 9 + i, 0.5)
      teile.push(
        <g key={`a${i}`}>
          <path d={d} fill={tief(f)} opacity="0.5" transform="translate(-0.7 0.7)" />
          <path d={d} fill={mische(f, P.creme.licht, 0.42)} />
        </g>,
      )
    }
  }
  if (spuren.sockel) {
    // Feuchtigkeit und Moos am Sockel: welliger Streifen, dazu ein, zwei Flecken
    const moos = mische(P.gruen.schatten, f, 0.35)
    const wellen = Math.max(2, Math.round(b / 12))
    let d = `M${x} ${y + h}V${y + h - 4}`
    for (let i = 0; i < wellen; i++) {
      const wx = x + ((i + 1) * b) / wellen
      d += `Q${x + ((i + 0.5) * b) / wellen} ${y + h - 4 - (2 + zufall(saat + i) * 4)} ${wx} ${y + h - 3.4}`
    }
    d += `V${y + h}z`
    teile.push(<path key="sockel" d={d} fill={moos} opacity="0.45" />)
    teile.push(
      <path
        key="sf"
        d={fleckPfad(x + 4 + zufall(saat * 6) * (b - 8), y + h - 6, 3, saat * 4, 0.7)}
        fill={moos}
        opacity="0.4"
      />,
    )
  }
  return <g>{teile}</g>
}

/** Rost auf Wellblech und ein Flicken in anderer Farbe (über die Dachfläche von x bis x + b). */
export function DachSpuren({
  x,
  y,
  b,
  h,
  f,
  spuren,
}: {
  x: number
  /** Oberkante der Dachfläche */
  y: number
  b: number
  h: number
  f: string
  spuren: Spuren
}) {
  const { saat } = spuren
  const rost = mische(f, P.terra.schatten, 0.55)
  return (
    <g>
      {spuren.rost &&
        Array.from({ length: 2 + Math.floor(zufall(saat * 3) * 3) }, (_, i) => {
          const rx = x + 3 + zufall(saat * 5 + i * 2.2) * (b - 8)
          return (
            <path
              key={i}
              d={laufspur(rx, y + 0.6, 3 + zufall(saat + i) * 3, h * (0.6 + zufall(saat * 2 + i) * 0.5))}
              fill={rost}
              opacity="0.55"
            />
          )
        })}
      {spuren.flicken &&
        (() => {
          // neues, noch blankes Blech oder eines in fremder Farbe
          const farben = [F.chrom, P.blau.licht, P.petrol.licht, P.terra.licht]
          const pf = farben[Math.floor(zufall(saat * 17) * farben.length)]
          const px = x + 4 + zufall(saat * 19) * (b - 18)
          return (
            <g transform={`rotate(${zufall(saat) < 0.5 ? -2 : 1.6} ${px + 6} ${y + h / 2})`}>
              <rect x={px} y={y + 0.4} width="11" height={h - 0.4} fill={pf} />
              <path
                d={`M${px + 3} ${y + 1}v${h - 1}M${px + 6} ${y + 1}v${h - 1}M${px + 9} ${y + 1}v${h - 1}`}
                stroke={schatten(pf)}
                strokeWidth="0.6"
              />
              <rect x={px} y={y + 0.4} width="11" height="1" fill={licht(pf)} />
            </g>
          )
        })()}
    </g>
  )
}

/** Behelfs-Vordach aus einem schiefen Wellblech auf zwei Holzstangen, darunter Kanister. */
export function Vordach({ x, b, y, saat }: { x: number; b: number; y: number; saat: number }) {
  const farben = [F.chrom, P.blau.licht, mische(P.terra.licht, P.terra.schatten, 0.4)]
  const f = farben[Math.floor(zufall(saat * 23) * farben.length)]
  const links = y + 3
  const rippen = Array.from({ length: Math.floor(b / 3) }, (_, i) => x + 1.5 + i * 3)
  return (
    <g>
      <path
        d={`M${x + 2} ${links + 2}l-0.8 ${-links - 2}M${x + b - 3} ${y + 2}l0.6 ${-y - 2}`}
        stroke={F.holz}
        strokeWidth="1.4"
      />
      <path d={`M${x - 2} ${links}L${x + b + 1} ${y}v2.6L${x - 2} ${links + 2.4}z`} fill={f} />
      <path
        d={rippen.map((rx) => `M${rx} ${links + ((y - links) * (rx - x)) / b + 0.4}v1.8`).join('')}
        stroke={schatten(f)}
        strokeWidth="0.6"
      />
      <path d={laufspur(x + b * 0.55, y + 1, 3, 2.4)} fill={P.terra.schatten} opacity="0.5" />
    </g>
  )
}

/** Plane über einem Stand: durchhängend, an zwei Stangen festgebunden. */
export function Plane({ x, b, y, f = P.blau.licht }: { x: number; b: number; y: number; f?: string }) {
  return (
    <g>
      <path d={`M${x} ${y}V0M${x + b} ${y - 2}V0`} stroke={F.holz} strokeWidth="1.3" />
      <path
        d={`M${x - 1} ${y}Q${x + b / 2} ${y + 7} ${x + b + 1} ${y - 2}l0.4 3Q${x + b / 2} ${y + 10} ${x - 1} ${y + 3}z`}
        fill={f}
      />
      <path
        d={`M${x + b * 0.3} ${y + 3.6}l1 3M${x + b * 0.62} ${y + 3.2}l-0.6 3`}
        stroke={schatten(f)}
        strokeWidth="0.7"
      />
      <path d={`M${x - 1} ${y + 3}l-2 4M${x + b + 1} ${y + 1}l2 4`} stroke="#6f6a60" strokeWidth="0.5" />
    </g>
  )
}

/** Bereich eines Wahrzeichens, auf dem Patina liegt (Mauerwerk); ohne Angabe die ganze Breite. */
export interface PatinaBereich {
  von: number
  bis: number
  oben: number
  /** dunkler Streifen am Sockel */
  sockel?: boolean
}

/** Patina für Wahrzeichen: feine Laufspuren und ein dunkler Sockel, nur auf hellen Flächen sichtbar
 *  (die Maske ist das Wahrzeichen selbst; dunkle Fenster und Dächer bleiben fast frei). */
export function Patina({
  id,
  bereich,
  saat,
  staerke,
  children,
}: {
  id: string
  bereich: PatinaBereich
  saat: number
  staerke: number
  children: ReactNode
}) {
  const { von, bis, oben } = bereich
  const b = bis - von
  const fleck = P.holz.schatten
  const n = Math.round((b / 14) * staerke)
  const spuren = Array.from({ length: n }, (_, i) => {
    const sx = von + zufall(saat * 3 + i * 1.91) * b
    const sy = oben * (0.15 + zufall(saat * 7 + i * 2.37) * 0.8)
    const l = 8 + zufall(saat + i * 4.1) * 24
    const sb = 1.6 + zufall(saat * 2 + i) * 2.4
    return <path key={i} d={laufspur(sx, sy, sb, l)} fill={fleck} opacity="0.14" />
  })
  const flecken = Array.from({ length: Math.round(n / 4) }, (_, i) => (
    <path
      key={i}
      d={fleckPfad(
        von + zufall(saat * 5 + i * 3.3) * b,
        oben * (0.1 + zufall(saat + i * 6.1) * 0.7),
        3 + zufall(i + saat) * 4,
        saat + i * 13,
      )}
      fill={fleck}
      opacity="0.045"
    />
  ))
  let sockel = ''
  if (bereich.sockel !== false) {
    const wellen = Math.round(b / 14)
    sockel = `M${von} 0V-6`
    for (let i = 0; i < wellen; i++)
      sockel += `Q${von + ((i + 0.5) * b) / wellen} ${-8 - zufall(saat + i) * 5} ${von + ((i + 1) * b) / wellen} -6`
    sockel += 'V0z'
  }
  return (
    <g>
      <g id={id}>{children}</g>
      <mask
        id={`${id}-maske`}
        maskUnits="userSpaceOnUse"
        x={von - 10}
        y={oben - 10}
        width={b + 20}
        height={-oben + 12}
      >
        <use href={`#${id}`} />
      </mask>
      <g mask={`url(#${id}-maske)`}>
        {flecken}
        {spuren}
        {sockel && <path d={sockel} fill={mische(P.gruen.schatten, fleck, 0.5)} opacity="0.22" />}
      </g>
    </g>
  )
}

/** Spuren auf der Fahrbahn und dem Gehweg zwischen von und bis: Risse, Flicken, Schlaglöcher und
 *  Pfützen, abgefahrene Markierung, Kanaldeckel. Wird über die Markierung gezeichnet. */
export function StrassenSpuren({
  von,
  bis,
  saat,
  staerke,
  fahrbahn,
  mauer,
  gehweg,
  asphalt,
  pflaster,
  himmel,
}: {
  von: number
  bis: number
  saat: number
  staerke: number
  /** hintere Kante der Fahrbahn */
  fahrbahn: number
  /** vordere Kante der Fahrbahn */
  mauer: number
  gehweg: number
  asphalt: string
  pflaster: string
  /** Farbe, die sich in Pfützen spiegelt */
  himmel: string
}) {
  const teile: ReactNode[] = []
  const tiefe = mauer - fahrbahn
  const mitte = (fahrbahn + mauer) / 2
  const dunkel = schatten(asphalt)
  // abgefahrene Mittelmarkierung: Teile der Striche mit Asphalt überdeckt
  for (let x = Math.floor(von / 30) * 30; x < bis; x += 30) {
    if (x < von) continue
    const r = zufall(saat + x * 0.37)
    if (r > 0.55 * staerke) continue
    const ab = 3 + zufall(x + saat) * 7
    teile.push(
      <rect
        key={`m${x}`}
        x={x + (r < 0.25 ? 0 : 15 - ab)}
        y={mitte - 1.4}
        width={ab}
        height="3.2"
        fill={asphalt}
        opacity="0.85"
      />,
    )
  }
  // ausgebesserte Flächen in anderem Grau, Risse, Schlaglöcher und Pfützen in festen Abständen
  const schritt = 46
  for (let x = Math.floor(von / schritt) * schritt; x < bis; x += schritt) {
    if (x < von) continue
    const r = zufall(saat * 3 + x * 0.113)
    const art =
      r < 0.2
        ? 'flicken'
        : r < 0.42
          ? 'riss'
          : r < 0.52
            ? 'loch'
            : r < 0.6
              ? 'pfuetze'
              : r < 0.66
                ? 'deckel'
                : ''
    if (!art || zufall(x + saat * 5) > staerke) continue
    const vorne = zufall(x * 0.7 + saat) < 0.5
    const y = vorne
      ? mitte + 3 + zufall(x) * (tiefe / 2 - 7)
      : fahrbahn + 7 + zufall(x * 1.3) * (tiefe / 2 - 10)
    const dx = x + zufall(x * 2.1 + saat) * 20
    if (art === 'flicken') {
      const b = 12 + zufall(x + 1) * 16
      const h = 4 + zufall(x + 2) * 4
      const pf = zufall(x + 3) < 0.5 ? dunkel : licht(asphalt)
      teile.push(
        <path
          key={`f${x}`}
          d={`M${dx} ${y}l${b * 0.6} -0.8l${b * 0.4} 0.6l1 ${h}l${-b - 1.6} 0.8z`}
          fill={pf}
          stroke={tief(asphalt)}
          strokeWidth="0.4"
          strokeOpacity="0.5"
        />,
      )
    } else if (art === 'riss') {
      const l = 14 + zufall(x) * 18
      let d = `M${dx} ${y}`
      let cx = dx
      let cy = y
      for (let i = 0; i < 5; i++) {
        cx += l / 5
        cy += (zufall(x + i * 1.7) - 0.5) * 4
        d += `L${cx.toFixed(1)} ${cy.toFixed(1)}`
        if (i === 2) d += `l3 ${zufall(x) < 0.5 ? 3 : -3}M${cx.toFixed(1)} ${cy.toFixed(1)}`
      }
      teile.push(
        <path
          key={`r${x}`}
          d={d}
          stroke={tief(asphalt)}
          strokeWidth="0.8"
          fill="none"
          opacity="0.8"
          strokeLinecap="round"
        />,
      )
    } else if (art === 'loch') {
      teile.push(
        <g key={`l${x}`}>
          <ellipse cx={dx} cy={y} rx="6" ry="1.9" fill={tief(asphalt)} />
          <ellipse cx={dx + 0.6} cy={y + 0.5} rx="4.4" ry="1.1" fill={dunkel} />
        </g>,
      )
    } else if (art === 'pfuetze') {
      teile.push(
        <g key={`p${x}`}>
          <path d={fleckPfad(dx, y, 8, x, 0.24)} fill={mische(himmel, asphalt, 0.45)} />
          <path
            d={`M${dx - 4} ${y - 0.4}h4.6`}
            stroke={licht(himmel)}
            strokeWidth="0.7"
            strokeLinecap="round"
          />
        </g>,
      )
    } else {
      teile.push(
        <g key={`d${x}`}>
          <ellipse cx={dx} cy={y} rx="6.2" ry="1.9" fill={tief(asphalt)} />
          <ellipse cx={dx} cy={y - 0.2} rx="5" ry="1.4" fill={dunkel} />
          <path d={`M${dx - 3} ${y - 0.2}h6`} stroke={tief(asphalt)} strokeWidth="0.4" />
        </g>,
      )
    }
  }
  // Gehweg: einzelne Risse und eine erneuerte Platte
  for (let x = Math.floor(von / 70) * 70; x < bis; x += 70) {
    if (x < von) continue
    const r = zufall(saat * 7 + x * 0.21)
    if (r > 0.5 * staerke) continue
    const y = gehweg + 2.6
    if (r < 0.2 * staerke)
      teile.push(
        <rect
          key={`g${x}`}
          x={x + 8}
          y={y}
          width="16"
          height={fahrbahn - gehweg - 5.6}
          fill={mische(pflaster, P.creme.licht, 0.45)}
        />,
      )
    else
      teile.push(
        <path
          key={`g${x}`}
          d={riss(x + 10, y + 0.4, 6, x + saat, zufall(x) < 0.5 ? 1 : -1)}
          stroke={schatten(pflaster)}
          strokeWidth="0.6"
          fill="none"
        />,
      )
  }
  return <g>{teile}</g>
}
