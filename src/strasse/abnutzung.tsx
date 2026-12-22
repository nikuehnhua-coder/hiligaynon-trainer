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
    wasser: p(1, 0.95),
    risse: p(2, 0.75),
    abblaettern: p(3, 0.6),
    sockel: p(4, 0.85),
    rost: p(5, 0.85),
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

export interface FensterLage {
  x: number
  y: number
  b: number
  h: number
}

/** Liegt der Punkt in einem der Hindernisse (Fenster, Türen, Schilder)? */
function imHindernis(px: number, py: number, h: FensterLage[], rand = 0.8) {
  return h.some((f) => px > f.x - rand && px < f.x + f.b + rand && py > f.y - rand && py < f.y + f.h + rand)
}

/** Wie lang darf eine senkrechte Laufspur von (x0..x1, y) nach unten werden, ohne ein Hindernis zu berühren? */
function freieLaenge(x0: number, x1: number, y: number, l: number, h: FensterLage[]) {
  let frei = l
  for (const f of h) {
    if (f.x + f.b < x0 - 0.5 || f.x > x1 + 0.5) continue
    if (f.y + f.h <= y) continue
    if (f.y <= y) return 0
    frei = Math.min(frei, f.y - y - 1.2)
  }
  return frei
}

/** Verzweigter Riss als Liste von Linienzügen. Bricht ab, sobald er ein Hindernis erreicht.
 *  winkel in Grad (0 = nach rechts, 90 = nach unten). */
function rissBaum(
  x: number,
  y: number,
  l: number,
  winkel: number,
  saat: number,
  hindernisse: FensterLage[],
  grenzen: { x0: number; x1: number; y0: number; y1: number },
  tiefe = 0,
): string[] {
  const n = tiefe ? 4 : 8
  const pfade: string[] = []
  let d = `M${x.toFixed(1)} ${y.toFixed(1)}`
  let cx = x
  let cy = y
  let drift = winkel
  for (let i = 0; i < n; i++) {
    // Zickzack um eine langsam wandernde Richtung: kurze, kantige Stücke wie bei echtem Putz
    drift += (zufall(saat + i * 3.7) - 0.5) * 16
    const w = drift + (i % 2 ? 1 : -1) * (14 + zufall(saat * 2.9 + i) * 22)
    const s = (l / n) * (0.6 + zufall(saat * 1.3 + i) * 0.8)
    const nx = cx + Math.cos((w * Math.PI) / 180) * s
    const ny = cy + Math.sin((w * Math.PI) / 180) * s
    if (
      imHindernis(nx, ny, hindernisse) ||
      nx < grenzen.x0 ||
      nx > grenzen.x1 ||
      ny < grenzen.y0 ||
      ny > grenzen.y1
    )
      break
    cx = nx
    cy = ny
    d += `L${cx.toFixed(1)} ${cy.toFixed(1)}`
    // Verzweigungen: am Hauptriss ein, zwei Äste, an Ästen höchstens einer
    if (tiefe === 0 && (i === 3 || i === 6) && zufall(saat * 2.1 + i) < 0.8) {
      const seite = zufall(saat + i * 9.1) < 0.5 ? -1 : 1
      pfade.push(
        ...rissBaum(
          cx,
          cy,
          l * 0.32,
          drift + seite * (35 + zufall(saat + i) * 15),
          saat * 1.7 + i * 11,
          hindernisse,
          grenzen,
          1,
        ),
      )
    }
  }
  return [d, ...pfade]
}

/** Zeichnet Risse: dunkle Fuge mit feiner heller Kante unten links (Licht kommt von oben rechts). */
function RissLinien({
  pfade,
  f,
  breite = 1.2,
  dezent = false,
}: {
  pfade: string[]
  f: string
  breite?: number
  /** Straße und Gehweg: Ton nah am Belag, kaum helle Kante (an Hauswänden bleiben Risse kräftig) */
  dezent?: boolean
}) {
  const dunkel = dezent ? mische(f, tief(f), 0.62) : mische(tief(f), P.holz.schatten, 0.45)
  const hell = dezent ? mische(f, licht(f), 0.55) : mische(licht(f), P.creme.licht, 0.5)
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {pfade.map((d, i) => (
        <path
          key={`h${i}`}
          d={d}
          stroke={hell}
          strokeWidth={(i ? 0.45 : 0.7) * (breite / 1.2)}
          transform="translate(-0.6 0.7)"
        />
      ))}
      {pfade.map((d, i) => (
        <path key={`d${i}`} d={d} stroke={dunkel} strokeWidth={i ? breite * 0.55 : breite} />
      ))}
    </g>
  )
}

/** Spuren auf einer Hauswand (Rechteck von x/y mit Breite b und Höhe h; Fuß bei y + h).
 *  Laufspuren und Risse enden an Fenstern, Türen und Schildern (fenster, hindernisse). */
export function WandSpuren({
  x,
  y,
  b,
  h,
  f,
  spuren,
  fenster = [],
  hindernisse = [],
}: {
  x: number
  y: number
  b: number
  h: number
  f: string
  spuren: Spuren
  fenster?: FensterLage[]
  /** weitere Flächen ohne Spuren (Erdgeschoss mit Laden, Schilder) */
  hindernisse?: FensterLage[]
}) {
  const { saat } = spuren
  const fleck = mische(tief(f), P.holz.schatten, 0.6)
  const alle = [...fenster, ...hindernisse]
  const grenzen = { x0: x + 1.5, x1: x + b - 1.5, y0: y + 1.5, y1: y + h }
  const teile: ReactNode[] = []
  if (spuren.wasser) {
    // dunkler, welliger Rand unter der Dachkante
    const wellen = Math.max(2, Math.round(b / 10))
    let d = `M${x} ${y}V${y + 5}`
    for (let i = 0; i < wellen; i++)
      d += `Q${x + ((i + 0.5) * b) / wellen} ${y + 6 + zufall(saat * 1.9 + i) * 5} ${x + ((i + 1) * b) / wellen} ${y + 5}`
    d += `V${y}z`
    teile.push(<path key="traufe" d={d} fill={fleck} opacity="0.45" />)
    // dunkle Schlieren von der Dachkante (Regen und Algen), in den Lücken zwischen den Fenstern
    const luecken: number[] = [x + 0.6, x + b - 4.6]
    const reihe = fenster.filter((fe) => Math.abs(fe.y - fenster[0]?.y) < 1).sort((p, q) => p.x - q.x)
    for (let i = 0; i + 1 < reihe.length; i++) {
      const g0 = reihe[i].x + reihe[i].b
      const g1 = reihe[i + 1].x
      if (g1 - g0 > 5) luecken.push((g0 + g1) / 2 - 2)
    }
    if (!fenster.length) luecken.push(x + b * 0.3, x + b * 0.62)
    luecken.forEach((lx, i) => {
      if (zufall(saat * 4.3 + i * 1.7) > 0.7) return
      const sb = 2.6 + zufall(saat + i * 2) * 2.2
      const l = freieLaenge(lx, lx + sb, y + 4, 14 + zufall(saat * 2 + i) * Math.min(h * 0.6, 40), alle)
      if (l > 5) teile.push(<path key={`s${i}`} d={laufspur(lx, y + 4, sb, l)} fill={fleck} opacity="0.5" />)
    })
    // unter einzelnen Fensterbänken, aber nie über das nächste Fenster
    fenster.forEach((fe, i) => {
      if (zufall(saat * 3 + i) > 0.8) return
      const start = fe.y + fe.h + 0.6
      const l = freieLaenge(fe.x + 2, fe.x + fe.b - 2, start, 9 + zufall(saat + i * 5) * 10, alle)
      if (l < 3) return
      teile.push(
        <path key={`w${i}`} d={laufspur(fe.x + 2, start, fe.b - 4, l)} fill={fleck} opacity="0.62" />,
      )
    })
  }
  if (spuren.abblaettern) {
    // abgeblätterte Farbe: darunter die ältere, hellere Schicht, Kante unten links im Schatten
    const n = 2 + Math.floor(zufall(saat * 5) * 3)
    for (let i = 0; i < n; i++) {
      const fx = x + 6 + zufall(saat * 2 + i * 4.3) * (b - 12)
      const fy = y + 6 + zufall(saat * 4 + i * 1.7) * Math.max(4, h - 12)
      const r = 3.2 + zufall(saat + i) * 3.6
      if (alle.some((fe) => fx > fe.x - r && fx < fe.x + fe.b + r && fy > fe.y - r && fy < fe.y + fe.h + r))
        continue
      const d = fleckPfad(fx, fy, r * 1.3, saat * 9 + i, 0.55)
      teile.push(
        <g key={`a${i}`}>
          <path d={d} fill={tief(f)} opacity="0.75" transform="translate(-0.9 0.9)" />
          <path d={d} fill={mische(f, P.creme.licht, 0.5)} />
          <path
            d={fleckPfad(fx + r * 0.2, fy, r * 0.55, saat * 3 + i, 0.6)}
            fill={mische(f, P.creme.schatten, 0.5)}
            opacity="0.7"
          />
        </g>,
      )
    }
  }
  if (spuren.risse) {
    const pfade: string[] = []
    // von Fensterecken schräg nach außen: unten links nach links unten, oben rechts nach rechts oben
    const kandidaten = fenster.filter((_, i) => zufall(saat * 11 + i * 2.3) < 0.6)
    kandidaten.slice(0, 2).forEach((fe, i) => {
      const unten = zufall(saat * 5 + i) < 0.6
      const sx = unten ? fe.x - 0.6 : fe.x + fe.b + 0.6
      const sy = unten ? fe.y + fe.h + 3.6 : fe.y - 1.2
      pfade.push(
        ...rissBaum(sx, sy, 14 + zufall(saat + i) * 12, unten ? 120 : -55, saat * 3 + i * 17, alle, grenzen),
      )
    })
    // vom Sockel nach oben
    const sockelX = x + 6 + zufall(saat * 13) * (b - 12)
    pfade.push(
      ...rissBaum(
        sockelX,
        y + h - 0.5,
        16 + zufall(saat * 2) * 12,
        -80 - zufall(saat) * 20,
        saat * 7 + 3,
        alle,
        { ...grenzen, y1: y + h + 1 },
      ),
    )
    if (!kandidaten.length) pfade.push(...rissBaum(x + 3, y + h * 0.35, 18, 20, saat + 9, alle, grenzen))
    teile.push(<RissLinien key="risse" pfade={pfade} f={f} />)
  }
  if (spuren.sockel) {
    // Feuchtigkeit und Moos am Sockel: welliger Streifen, dazu ein, zwei Flecken
    const moos = mische(P.gruen.schatten, f, 0.3)
    const wellen = Math.max(2, Math.round(b / 12))
    let d = `M${x} ${y + h}V${y + h - 5}`
    for (let i = 0; i < wellen; i++) {
      const wx = x + ((i + 1) * b) / wellen
      d += `Q${x + ((i + 0.5) * b) / wellen} ${y + h - 5 - (2.5 + zufall(saat + i) * 5)} ${wx} ${y + h - 4}`
    }
    d += `V${y + h}z`
    teile.push(<path key="sockel" d={d} fill={moos} opacity="0.55" />)
    teile.push(
      <path
        key="sf"
        d={fleckPfad(x + 4 + zufall(saat * 6) * (b - 8), y + h - 7, 3.4, saat * 4, 0.7)}
        fill={moos}
        opacity="0.5"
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
        Array.from({ length: 3 + Math.floor(zufall(saat * 3) * 4) }, (_, i) => {
          const rx = x + 3 + zufall(saat * 5 + i * 2.2) * (b - 8)
          return (
            <path
              key={i}
              d={laufspur(rx, y + 0.6, 3 + zufall(saat + i) * 3, h * (0.6 + zufall(saat * 2 + i) * 0.5))}
              fill={rost}
              opacity="0.78"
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
  /** Flächen ohne Spuren, die der Farbfilter nicht erkennt (z. B. eine helle Figur im Fenster) */
  frei?: FensterLage[]
}

/** Patina für Wahrzeichen: Laufspuren, Flecken, feine Risse und ein dunkler Sockel, nur auf dem Mauerwerk.
 *  Die Maske ist das Wahrzeichen selbst, durch einen Farbfilter geschickt: warme, helle Flächen (Putz,
 *  Stein, Ziegel) lassen die Spuren durch; Glas, Türen, dunkle Zierleisten und Schilder bleiben frei. */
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
  const n = Math.round((b / 12) * staerke)
  const spuren = Array.from({ length: n }, (_, i) => {
    const sx = von + zufall(saat * 3 + i * 1.91) * b
    const sy = oben * (0.15 + zufall(saat * 7 + i * 2.37) * 0.8)
    const l = 6 + zufall(saat + i * 4.1) * 14
    const sb = 1.6 + zufall(saat * 2 + i) * 2.4
    return <path key={i} d={laufspur(sx, sy, sb, l)} fill={fleck} opacity="0.22" />
  })
  const flecken = Array.from({ length: Math.round(n / 3) }, (_, i) => (
    <path
      key={i}
      d={fleckPfad(
        von + zufall(saat * 5 + i * 3.3) * b,
        oben * (0.1 + zufall(saat + i * 6.1) * 0.7),
        3 + zufall(i + saat) * 4,
        saat + i * 13,
        1.7,
      )}
      fill={fleck}
      opacity="0.07"
    />
  ))
  // Risse: vom Sockel aufwärts und einzelne frei in der Wand; die Maske schneidet sie an Öffnungen ab
  const grenzen = { x0: von, x1: bis, y0: oben, y1: 0.5 }
  const risse: string[] = []
  const nr = Math.max(2, Math.round((b / 55) * staerke))
  for (let i = 0; i < nr; i++) {
    const rx = von + ((i + 0.3 + zufall(saat * 9 + i) * 0.4) * b) / nr
    risse.push(
      ...rissBaum(
        rx,
        -0.5,
        18 + zufall(saat + i * 2) * 16,
        -70 - zufall(saat * 4 + i) * 40,
        saat * 5 + i * 19,
        [],
        grenzen,
      ),
    )
  }
  for (let i = 0; i < Math.round(nr / 2); i++) {
    const rx = von + zufall(saat * 15 + i * 4.7) * b
    const ry = oben * (0.3 + zufall(saat * 17 + i) * 0.4)
    risse.push(
      ...rissBaum(
        rx,
        ry,
        16 + zufall(saat + i) * 10,
        60 + zufall(saat * 8 + i) * 60,
        saat * 9 + i * 23,
        [],
        grenzen,
      ),
    )
  }
  let sockel = ''
  if (bereich.sockel !== false) {
    const wellen = Math.round(b / 14)
    sockel = `M${von} 0V-7`
    for (let i = 0; i < wellen; i++)
      sockel += `Q${von + ((i + 0.5) * b) / wellen} ${-9 - zufall(saat + i) * 6} ${von + ((i + 1) * b) / wellen} -7`
    sockel += 'V0z'
  }
  // Wand-Test je Pixel: 6·(R−B) + 3·Helligkeit − 2,2 → Putz, Stein, Ziegel weiß; Glas, Türen, Leisten schwarz
  const zeile = '6.9 1.77 -5.67 0 -2.2'
  return (
    <g>
      {children}
      <filter id={`${id}-wand`} colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values={`${zeile} ${zeile} ${zeile} 0 0 0 1 0`} />
      </filter>
      <mask
        id={`${id}-maske`}
        maskUnits="userSpaceOnUse"
        x={von - 10}
        y={oben - 10}
        width={b + 20}
        height={-oben + 12}
      >
        {/* zweite Kopie des Bildes als Maske; Menschen und Stände sind darin schwarz (strasse.css) */}
        <g className="patina-maske" filter={`url(#${id}-wand)`}>
          {children}
        </g>
        {bereich.frei?.map((f, i) => (
          <rect key={i} x={f.x} y={f.y} width={f.b} height={f.h} fill="black" />
        ))}
      </mask>
      <g mask={`url(#${id}-maske)`}>
        {flecken}
        {spuren}
        {sockel && <path d={sockel} fill={mische(P.gruen.schatten, fleck, 0.5)} opacity="0.3" />}
        <RissLinien pfade={risse} f={P.creme.grund} breite={0.9} />
      </g>
    </g>
  )
}

/** Spuren auf der Fahrbahn, dem Gehweg und den Bordsteinen zwischen von und bis: verzweigte Risse,
 *  Flicken, Schlaglöcher und Pfützen, abgefahrene Markierung, Kanaldeckel, abgeplatzte Kanten.
 *  Wird über die Markierung und die vordere Kante gezeichnet. */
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
  /** vordere Kante der Fahrbahn (Oberkante des vorderen Randsteins) */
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
  // Alles nah am Asphaltton, damit die Spuren zur Straße gehören und nicht aufgelegt wirken
  const dunkel = mische(asphalt, schatten(asphalt), 0.42)
  const fuge = mische(asphalt, schatten(asphalt), 0.95)
  const hell = mische(asphalt, licht(asphalt), 0.6)
  // abgefahrene Mittelmarkierung: Teile der Striche mit Fahrbahnfarbe überdeckt
  for (let x = Math.floor(von / 30) * 30; x < bis; x += 30) {
    if (x < von) continue
    const r = zufall(saat + x * 0.37)
    if (r > 0.65 * staerke) continue
    const ab = 4 + zufall(x + saat) * 8
    teile.push(
      <rect
        key={`m${x}`}
        x={x + (r < 0.3 ? 0 : 15 - ab)}
        y={mitte - 1.4}
        width={ab}
        height="3.2"
        fill={asphalt}
      />,
    )
  }
  const grenzen = { x0: von, x1: bis, y0: fahrbahn + 6.5, y1: mauer - 1 }
  // Flicken, Risse, Schlaglöcher, Pfützen und Deckel in festen Abständen
  const schritt = 30
  for (let x = Math.floor(von / schritt) * schritt; x < bis; x += schritt) {
    if (x < von) continue
    const r = zufall(saat * 3 + x * 0.113)
    const art =
      r < 0.24
        ? 'flicken'
        : r < 0.58
          ? 'riss'
          : r < 0.68
            ? 'loch'
            : r < 0.76
              ? 'pfuetze'
              : r < 0.81
                ? 'deckel'
                : ''
    if (!art || zufall(x + saat * 5) > staerke) continue
    const vorne = zufall(x * 0.7 + saat) < 0.5
    const y = vorne
      ? mitte + 4 + zufall(x) * (tiefe / 2 - 9)
      : fahrbahn + 9 + zufall(x * 1.3) * (tiefe / 2 - 12)
    const dx = x + zufall(x * 2.1 + saat) * 14
    if (art === 'flicken') {
      // ausgebesserte Fläche in dunklerem Belag, mit hellem Rand oben und einem Riss an der Naht
      const b = 14 + zufall(x + 1) * 16
      const h = 5 + zufall(x + 2) * 5
      const d = `M${dx} ${y}l${b * 0.55} -1l${b * 0.45} 0.8l1.2 ${h}l${-b * 0.5} 0.6l${-b * 0.5 - 1.2} -0.4z`
      teile.push(
        <g key={`f${x}`}>
          {/* breiter, blasser Saum statt harter Kontur: der Belag läuft weich in die Straße aus */}
          <path
            d={d}
            fill={dunkel}
            stroke={mische(asphalt, dunkel, 0.5)}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d={d} fill={dunkel} />
        </g>,
      )
    } else if (art === 'riss') {
      const pfade = rissBaum(dx, y, 20 + zufall(x) * 16, zufall(x + 4) < 0.5 ? -8 : 8, saat + x, [], grenzen)
      teile.push(<RissLinien key={`r${x}`} pfade={pfade} f={asphalt} breite={0.75} dezent />)
    } else if (art === 'loch') {
      const rx = 5 + zufall(x + 6) * 3
      teile.push(
        <g key={`l${x}`}>
          <path d={fleckPfad(dx, y, rx, x, 0.32)} fill={fuge} />
          <path
            d={fleckPfad(dx + 0.6, y + 0.5, rx * 0.7, x + 3, 0.26)}
            fill={mische(fuge, schatten(fuge), 0.55)}
          />
          <path
            d={`M${dx - rx * 0.6} ${y + rx * 0.34}q${rx * 0.6} 1.4 ${rx * 1.2} 0`}
            stroke={hell}
            strokeWidth="0.6"
            fill="none"
          />
        </g>,
      )
    } else if (art === 'pfuetze') {
      teile.push(
        <g key={`p${x}`}>
          <path d={fleckPfad(dx, y, 9, x, 0.26)} fill={dunkel} transform="translate(-0.6 0.6)" />
          <path d={fleckPfad(dx, y, 8, x, 0.24)} fill={mische(himmel, asphalt, 0.62)} />
          <path
            d={`M${dx - 4} ${y - 0.4}h4.6`}
            stroke={mische(himmel, asphalt, 0.25)}
            strokeWidth="0.7"
            strokeLinecap="round"
          />
        </g>,
      )
    } else {
      teile.push(
        <g key={`d${x}`}>
          <ellipse cx={dx} cy={y} rx="6.6" ry="2.1" fill={fuge} />
          <ellipse cx={dx} cy={y - 0.2} rx="5.2" ry="1.5" fill={dunkel} />
          <path
            d={`M${dx - 3.4} ${y - 0.4}h6.8M${dx - 2.6} ${y + 0.5}h5.2`}
            stroke={fuge}
            strokeWidth="0.5"
          />
        </g>,
      )
    }
  }
  // Gehweg: Risse über die Platten, erneuerte Platten, abgesackte Stellen
  const pfl = { x0: von, x1: bis, y0: gehweg + 2, y1: fahrbahn - 2.6 }
  for (let x = Math.floor(von / 36) * 36; x < bis; x += 36) {
    if (x < von) continue
    const r = zufall(saat * 7 + x * 0.21)
    if (r > 0.75 * staerke) continue
    if (r < 0.2 * staerke)
      teile.push(
        <g key={`g${x}`}>
          <rect
            x={x + 8}
            y={gehweg + 2}
            width="14"
            height={fahrbahn - gehweg - 4.4}
            fill={mische(pflaster, P.creme.licht, 0.5)}
          />
          <path
            d={`M${x + 8} ${gehweg + 2}v${fahrbahn - gehweg - 4.4}`}
            stroke={schatten(pflaster)}
            strokeWidth="0.7"
          />
        </g>,
      )
    else
      teile.push(
        <RissLinien
          key={`g${x}`}
          pfade={rissBaum(
            x + 6 + zufall(x) * 20,
            gehweg + 2.4,
            9 + zufall(x + 1) * 6,
            30 + zufall(x + 2) * 60,
            x + saat,
            [],
            pfl,
          )}
          f={pflaster}
          breite={0.8}
          dezent
        />,
      )
  }
  // Bordsteine: abgeplatzte Ecken und Risse am hinteren (zum Gehweg) und am vorderen Randstein
  for (let x = Math.floor(von / 26) * 26; x < bis; x += 26) {
    if (x < von) continue
    const r = zufall(saat * 11 + x * 0.17)
    if (r > 0.6 * staerke) continue
    const vorn = zufall(x * 0.3 + saat) < 0.55
    const bx = x + zufall(x + saat) * 16
    if (vorn) {
      // vorderer Randstein (hell, 9 hoch): Ausbruch an der Oberkante und ein senkrechter Riss
      const b = 4 + zufall(x + 2) * 5
      teile.push(
        <g key={`b${x}`}>
          <path d={`M${bx} ${mauer}l${b * 0.3} ${2.6}l${b * 0.5} 0.6l${b * 0.2} -3.2z`} fill="#c3b494" />
          <path d={`M${bx + b * 0.3} ${mauer + 2.6}l${b * 0.5} 0.6`} stroke="#ece3cf" strokeWidth="0.6" />
          {r < 0.3 * staerke && (
            <RissLinien
              pfade={[`M${bx + b + 3} ${mauer + 0.5}l-1 3l1.2 2.4l-0.6 3`]}
              f="#ddd0b3"
              breite={0.75}
              dezent
            />
          )}
        </g>,
      )
    } else {
      // hinterer Randstein (dunkler Streifen an der Fahrbahn)
      const b = 3 + zufall(x + 3) * 5
      teile.push(
        <path
          key={`b${x}`}
          d={`M${bx} ${fahrbahn - 2.4}l${b * 0.25} 2.2l${b * 0.6} 0.4l${b * 0.15} -2.6z`}
          fill={mische(pflaster, P.creme.licht, 0.3)}
        />,
      )
    }
  }
  return <g>{teile}</g>
}
