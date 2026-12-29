// Straßen-Ansicht im neuen Stil. Jede Ebene besteht aus einzelnen Abschnitten (Zellen), die auf einem gemeinsamen Anker
// liegen; beim Fahren wird nur der Anker verschoben. Gezeichnet sind immer nur die Zellen rund um den gezeigten Halt,
// die beider Nachbarn kommen in Ruhe und in kleinen Portionen dazu (portionen.ts). Alles in den Zellen folgt festen Rastern über die
// ganze Strecke (raster.ts), deshalb passen die Stücke nahtlos aneinander, egal welche gerade geladen sind.
import { createContext, memo, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type Ref } from 'react'
import { Abgas, AbgasWolken } from '../abgas'
import { Berge, type Fernblick, HORIZONT } from './ferne'
import { Fernsicht, gipfel, type FernsichtGriff, type Lage } from './fernsicht'
import { Wolken } from './wolken'
import { FERNFENSTER, Hinterhaeuser, Hinterland } from './hintergrund'
import { INNEN, INNEN_L, INNEN_W, LAMPE, SCHEIN, zufall } from '../bauten/teile'
import type { HaltInfo } from '../szenen'
import type { Zone } from '../strassenzug'
import { Gluehwuermchen, JeepLicht, LangeSchatten, WasserLicht } from './nachtlicht'
import { mische } from '../farben'
import { gestirn, Himmel, STERN_X } from './himmel'
import { himmelsrand } from '../../geraet'
import { buehneMelden, type Landeplatz } from '../../intro/buehne'
import { geschafft } from '../../intro/ladestand'
import type { Zusatz, ZusatzBild } from './anschluss'
import { strandNacht } from './motive'
import { abendstrand, felsbucht, fischmarkt, inselboote, netzkaefige, sandbank, zwillingsinseln } from './strandmotive'
import { phaseUm, Spaet, Tagesphase } from './spaet'
import { Jeepney } from './jeepney'
import { Laden } from './laden'
import { glatt } from './raster'
import { nachUndNach, useBereich } from './portionen'
import { bewegungVorbei, bildAbstand } from './zaeh'
import { Abschied, geschoben, saustNoch, taktgeber, wischen } from './puls'
import { amRand, angekommen, feder, HINAUS, Rollen, zahm } from './wischregeln'
import { fahrtMelden } from './messung'
import { randDing } from './rand'
import { Fluegel, type Windrad } from './guimaras'
import { landschaftVon, stationenDer, type Station } from './stationen'
import { FAHRBAHN, GEHWEG, Haltestelle, MAUER, Strassenband, Vorplatz } from './strasse'
import { Strassenleben, WZ_DX } from './strassenleben'
import { istImmerTag, lichtUm, stundeJetzt, WECHSEL } from './tageszeit'
import { stegUmrisse } from './kaiecke'
import { amKai, Uferlauf, verlauf, type Uferhalt, type Verlauf } from './ufer'
import { schaukelnBald } from './schaukeln'
import { Verkehr } from './verkehr'
import { Brandung } from './wellen'
import { Platz } from './vorplaetze'
import { WegHinten } from './wege'
import { fuelleZeile, Zeile, type Gesetzt } from './zeile'
import { fernUm, flachzonen, type Flachzone, grenzen, landBei, LANDFUSS, landLage, Nahwasser, Sandrand, Uferstreifen, Fernflaeche, type WeiteGriff } from './weite'

const FAKTOR = { himmel: 0.17, berge: 0.22, hinterland: 0.5, hinterhaeuser: 0.78, mitte: 1, strand: 1.15, vorn: 1.4 }
type EbenenName = keyof typeof FAKTOR
const RAND_OBEN_PX = 360
const RAND_SEITE_PX = 160
const MIN_HOEHE = 420
const HALT_DX = -146
const JEEP_DX = 30
const JEEP_Y = (FAHRBAHN + MAUER) / 2 + 9
const JEEP_GROESSE = 0.85
const BODEN = -112
/** Handy-Browser mit eigener Uhrleiste darüber (vom Homescreen reicht die App bis ganz nach oben) */
const IM_TAB = typeof matchMedia === 'function' && matchMedia('(pointer: coarse) and (display-mode: browser)').matches

/* ---------------- Welt: alles, was sich aus Größe und Stationen ergibt ---------------- */

export interface Abschnitt {
  von: number
  bis: number
  zeile: Gesetzt[]
  ecken: { links?: boolean; rechts?: boolean }
}
interface Welt {
  s: number // Pixel je Einheit
  /** Gerätepixel je CSS-Pixel (ändert sich mit dem Browserzoom) */
  dichte: number
  versatz: number
  breite: number
  oben: number
  sicht: number
  unten: number
  abstand: number
  hoehePx: number
  /** halbe Breite, die um die Kamera herum gebraucht wird */
  rand: number
  linie: number
  spaet: boolean
  stationen: Station[]
  abschnitte: Abschnitt[]
  /** 0 = Stadt, 1 = Provinz, in Koordinaten der mittleren Ebene */
  p: (x: number) => number
  zone: (x: number) => Zone
  ufer: Uferhalt[]
  kueste: Verlauf
  /** weite Flächen hinter der Straße (weite.tsx) */
  flach: Flachzone[]
}
/** Uferbilder, die nachts bleiben (Inseln, Käfige, vertäute Boote); alle anderen Strände bekommen eine Nachtszene */
const AUCH_NACHTS = new Set<unknown>([fischmarkt, zwillingsinseln, netzkaefige, felsbucht, sandbank, abendstrand, inselboote])
const xHalt = (w: { abstand: number }, i: number) => i * w.abstand

function baueWelt(mass: { b: number; h: number; dichte: number }, massstab: number, untenFrei: number, linie: number, stationen: Station[], versatz: number, spaet: boolean, vorlauf = 0): Welt {
  const s = Math.min(Math.max(mass.b / massstab, 0.8), 1.7, (mass.h - untenFrei) / MIN_HOEHE)
  const sicht = (untenFrei + 34) / s
  const breite = mass.b / s
  const abstand = Math.max(700, breite / 2 + 330)
  const n = stationen.length
  const nr = (x: number) => Math.max(0, Math.min(n - 1, Math.round(x / abstand)))
  const p = (x: number) => {
    const u = x / abstand
    const i = Math.max(0, Math.min(n - 1, Math.floor(u)))
    const j = Math.min(n - 1, i + 1)
    const t = glatt((u - i - 0.5) / (150 / abstand) + 0.5)
    return stationen[i].prov + (stationen[j].prov - stationen[i].prov) * (u < 0 ? 0 : t)
  }
  const zone = (x: number) => stationen[nr(x)].zone
  const rand = breite / 2 + RAND_SEITE_PX / s + 12
  // Häuserzeilen zwischen den Plätzen der Wahrzeichen
  const platz = stationen.map((o, i) => [i * abstand + WZ_DX + o.wz.links - 10, i * abstand + WZ_DX + o.wz.rechts + 10])
  const gedaechtnis = new Map<string, number>()
  const flach = flachzonen(stationen, breite, abstand)
  const abschnitte = Array.from({ length: n + 1 }, (_, i): Abschnitt => {
    const [l, r] = [stationen[i - 1], stationen[i]]
    const luft = (q: Station) => (q.zone === 'provinz' ? 4 : 20)
    let von = l ? platz[i - 1][1] + luft(l) : -rand
    let bis = r ? platz[i][0] - luft(r) : (n - 1) * abstand + rand
    // Neben einer weiten Fläche hört die Häuserzeile vorher auf
    for (const q of flach) {
      const [a, b] = grenzen(q, abstand)
      if (i > q.a && i <= q.b) von = bis
      else if (i === q.a) bis = Math.max(von, Math.min(bis, a - 46))
      else if (i === q.b + 1) von = Math.min(bis, Math.max(von, b + 46))
    }
    if (bis - von < 46) return { von, bis: von, zeile: [], ecken: {} }
    const naechste = r ?? l
    return { von, bis, zeile: fuelleZeile(von, bis, l?.rechts ?? [], r?.links ?? [], zone, 7 + i * 13 + naechste.saat, naechste.region, (l?.ufer === 'strand' || r?.ufer === 'strand'), gedaechtnis, stationen.map((_, j) => j * abstand + HALT_DX), [...(l?.links ?? []), ...(r?.rechts ?? [])]), ecken: { links: !!l, rechts: !!r } }
  })
  // Zusätzliche Straße vor dem ersten Halt, in der Stadt weiter draußen als Vorort; die Abschnitte dahinter bleiben, wie sie sind
  for (let k = 0; k * 620 < vorlauf; k++) {
    const [von, bis] = [-rand - (k + 1) * 620, -rand - k * 620]
    abschnitte.push({ von, bis, zeile: fuelleZeile(von, bis, [], [], k > 1 && stationen[0].zone === 'stadt' ? () => 'vorort' : zone, 211 + k * 17 + stationen[0].saat, stationen[0].region, stationen[0].ufer === 'strand', gedaechtnis, []), ecken: { links: true, rechts: true } })
  }
  const unten = sicht + Math.max(...stationen.map((o) => o.tiefe ?? 0)) + 6
  let nachtstrand = landschaftVon(linie)
  const ufer = stationen.map((o, i): Uferhalt => ({ ort: o.key, gruppe: o.gruppe, x: i * abstand * FAKTOR.strand, ufer: o.ufer, prov: o.prov, saat: o.saat, vorn: o.vorn, feld: o.feld, szene: o.szene, bucht: o.bucht, vorne: o.vorne, weite: o.weite, becken: o.becken, spaet, motiv: spaet && o.ufer === 'strand' && !AUCH_NACHTS.has(o.motiv) ? strandNacht(nachtstrand++) : o.motiv }))
  return { linie, spaet, s, dichte: mass.dichte, versatz, breite, sicht, unten, oben: sicht - mass.h / s, abstand, hoehePx: mass.h, rand, stationen, abschnitte, p, zone, ufer, kueste: verlauf(ufer, unten), flach }
}

/* ---------------- Zellen ---------------- */

const LEUCHTET = new Map([[INNEN_W, 1], [SCHEIN, 1], [LAMPE, 1], [INNEN, 0.42], [INNEN_L, 0.34], [FERNFENSTER, 0.5]])
/** Sucht in einem gezeichneten Abschnitt Fenster und Lampen und legt nachts warmes Licht darüber */
function* lichterAus(svg: SVGSVGElement, saat: number): Generator<void, string> {
  const wurzel = svg.querySelector<SVGGElement>(':scope > g')
  const m0 = wurzel?.getCTM()?.inverse()
  if (!wurzel || !m0) return ''
  let [aus, n] = ['', 0]
  // Was vor den Fenstern steht (data-davor), schneidet das Licht dahinter aus
  const davor = [...wurzel.querySelectorAll<SVGGraphicsElement>('[data-davor]')]
  const dahinter = new Map<SVGGraphicsElement, string>()
  let schau = 0
  for (const el of wurzel.querySelectorAll<SVGGraphicsElement>('path[fill],circle[fill],ellipse[fill]')) {
    if (++schau % 60 === 0) yield
    const f = el.getAttribute('fill')!
    const anteil = LEUCHTET.get(f)
    if (!anteil || el.hasAttribute('opacity') || el.closest('[data-dunkel]')) continue
    if (zufall(saat + n++ * 1.37) > anteil) continue
    const q = el.getCTM()
    if (!q) continue
    const t = m0.multiply(q)
    const m = `matrix(${[t.a, t.b, t.c, t.d, t.e, t.f].map((v) => Math.round(v * 1000) / 1000).join(' ')})`
    const farbe = f === LAMPE ? '#ffd98a' : f === INNEN || f === INNEN_L ? '#a8671f' : f === FERNFENSTER ? '#b98a4a' : '#d08a34'
    const kopie = el.cloneNode(false) as SVGElement
    // Ladenräume: oben hell von der Lampe, nach unten dunkler, damit Waren und Leute erkennbar bleiben
    const raum = f === INNEN_W && (() => { const b = el.getBBox(); return b.width > 24 && b.height > 14 })()
    kopie.setAttribute('fill', raum ? 'url(#neu-raum)' : farbe)
    kopie.setAttribute('transform', m)
    kopie.removeAttribute('class')
    const deckt = davor.find((g) => !g.contains(el) && el.compareDocumentPosition(g) & Node.DOCUMENT_POSITION_FOLLOWING && g.parentElement?.contains(el))
    if (deckt) { dahinter.set(deckt, (dahinter.get(deckt) ?? '') + kopie.outerHTML); continue }
    // Lampen an Booten gehen mit dem Boot mit
    const boot = el.closest<SVGGraphicsElement>('.boot')
    const neig = el.closest<SVGGraphicsElement>('.boot-neig')
    if (boot && neig) {
      const text = (a: DOMMatrix | SVGMatrix) => `matrix(${[a.a, a.b, a.c, a.d, a.e, a.f].map((v) => Math.round(v * 1000) / 1000).join(' ')})`
      const innen = neig.getCTM()!.inverse().multiply(q)
      kopie.setAttribute('transform', text(innen))
      const b = f === LAMPE ? el.getBBox() : null
      const schein = b && b.width < 14 ? `<circle cx="${(innen.a * (b.x + b.width / 2) + innen.e).toFixed(1)}" cy="${(innen.d * (b.y + b.height / 2) + innen.f).toFixed(1)}" r="30" fill="url(#neu-schein)"/>` : ''
      aus += `<g transform="${text(m0.multiply(boot.getCTM()!))}"><g style="${boot.getAttribute('style')}"><g class="boot-zug"><g class="boot-hub"><g class="boot-neig">${kopie.outerHTML}${schein}</g></g></g></g></g>`
      continue
    }
    aus += kopie.outerHTML
    if (f === LAMPE) {
      const b = el.getBBox()
      const [cx, cy] = [b.x + b.width / 2, b.y + b.height / 2]
      if (b.width < 14) aus += `<circle cx="${(t.a * cx + t.c * cy + t.e).toFixed(1)}" cy="${(t.b * cx + t.d * cy + t.f).toFixed(1)}" r="30" fill="url(#neu-schein)"/>`
    }
  }
  let k = 0
  for (const [g, licht] of dahinter) {
    yield
    const q = g.getCTM()
    if (!q) continue
    const t = m0.multiply(q)
    const id = `davor-${saat}-${k++}`
    const schwarz = g.innerHTML.replace(/fill="(?!none)[^"]*"/g, 'fill="#000"').replace(/stroke="(?!none)[^"]*"/g, 'stroke="#000"').replace(/ opacity="[^"]*"/g, '')
    aus += `<mask id="${id}" maskUnits="userSpaceOnUse" x="-20000" y="-600" width="80000" height="1200"><rect x="-20000" y="-600" width="80000" height="1200" fill="#fff"/><g transform="matrix(${[t.a, t.b, t.c, t.d, t.e, t.f].join(' ')})">${schwarz}</g></mask><g mask="url(#${id})">${licht}</g>`
  }
  return aus
}

/** Das erste Bild wird am Stück gezeichnet, alles Weitere in Portionen */
const Aufbau = createContext(false)

interface ZelleProps {
  welt: Welt
  von: number
  bis: number
  /** oberer und unterer Rand in Einheiten */
  yo: number
  yu: number
  nacht?: boolean
  /** nachts von unten angestrahltes Bauwerk (id) mit seinen Rändern und Stärke */
  strahler?: { id: string; mitte: number; x0: number; x1: number; y: number; staerke: number }
  /** stößt links und rechts an Nachbarn (für die Nahtprüfung) */
  reihe?: boolean
  klasse?: string
  children: ReactNode
}
/** auf ganze Gerätepixel runden, auch bei Browserzoom */
const aufPixel = (w: { dichte: number }, v: number) => Math.round(v * w.dichte) / w.dichte
/** Grenze zwischen zwei Abschnitten, auf ein Vielfaches von 60 Pixeln gelegt: Das ergibt bei jeder üblichen Stufe des
 *  Browserzooms (50 % bis 300 %) ganze Gerätepixel, auch in Safari, das den Zoom nicht als Pixeldichte meldet. */
const NAHT = 60
/** Ebenen rasten im Stand auf dieses Maß ein (gleicher Grund) */
const RAST = 20
const naht = (w: { s: number; versatz: number }, x: number) => (Math.round((x * w.s) / NAHT) * NAHT + w.versatz) / w.s
/** Strahler am Boden: dasselbe Bauwerk noch einmal hell, sichtbar nur in den Lichtkegeln, die nach oben ausklingen */
function Anstrahlung({ id, mitte, x0, x1, y, staerke, lage, sicht }: { id: string; mitte: number; x0: number; x1: number; y: number; staerke: number; lage: CSSProperties; sicht: string }) {
  const n = Math.max(3, Math.round((x1 - x0) / 46))
  const w = (x1 - x0) / n
  return (
    <svg className="neu-zelle neu-strahler" style={{ ...lage, opacity: 'var(--lampen)' }} viewBox={sicht} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-k`} cx="0.5" cy="1" r="1" gradientTransform="translate(0.25 0) scale(0.5 1)"><stop offset="0" stopColor="#fff" stopOpacity="0.95" /><stop offset="0.45" stopColor="#fff" stopOpacity="0.62" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}-v`} cx="0.5" cy="1" r="1" gradientTransform="translate(0.25 0) scale(0.5 1)"><stop offset="0" stopColor="#fff" stopOpacity="0.5" /><stop offset="0.7" stopColor="#fff" stopOpacity="0.36" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}-s`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform={`translate(${(x0 + x1) / 2} ${y - 1}) scale(${(x1 - x0) / 2 + 30} 34)`}><stop offset="0" stopColor="#ffcf86" stopOpacity="0.5" /><stop offset="0.6" stopColor="#ffcf86" stopOpacity="0.26" /><stop offset="1" stopColor="#ffcf86" stopOpacity="0" /></radialGradient>
        <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x={x0 - 40} y={y - 260} width={x1 - x0 + 80} height="270">
          <g opacity={staerke}>
            <rect x={x0 - 40} y={y - 230} width={x1 - x0 + 80} height="240" fill={`url(#${id}-v)`} />
            {Array.from({ length: n }, (_, i) => { const h = 150 + (i % 2) * 44; const b = w * 2.1; return <rect key={i} x={x0 + (i + 0.5) * w - b / 2} y={y - h} width={b} height={h + 6} fill={`url(#${id}-k)`} /> })}
          </g>
        </mask>
      </defs>
      {/* Schein auf Platz und Treppe: beginnt am Fuß und verliert sich zur Straße */}
      <path d={`M${x0 - 30} ${y}H${x1 + 30}V${y + 34}H${x0 - 30}z`} fill={`url(#${id}-s)`} opacity={staerke} />
      <g mask={`url(#${id}-m)`}><use href={`#${id}`} x={mitte} y={y} /></g>
    </svg>
  )
}
/** Ein Abschnitt einer Ebene als eigenes Bild. Nachbarn teilen sich genau dieselbe Kante (`naht`): Mit Überlappung
 *  lägen halbdurchsichtige Flächen dort doppelt, mit krummen Kanten entstünden Haarlinien. */
function Zelle({ welt, von: von0, bis: bis0, yo, yu, nacht, strahler, reihe, klasse = '', children }: ZelleProps) {
  const px = aufPixel(welt, von0 * welt.s)
  const breitePx = aufPixel(welt, bis0 * welt.s) - px
  const von = px / welt.s
  const [b, h] = [breitePx / welt.s, yu - yo]
  const ref = useRef<SVGSVGElement>(null)
  const licht = useRef<SVGSVGElement>(null)
  const gleich = useContext(Aufbau)
  /** Rückt die Straße (andere Fenstergröße) oder wechselt die Szene in die Nacht, gehören die Lichter neu gesetzt */
  const stand = [von, b, welt.s, welt.abstand, welt.spaet].join('|')
  useLayoutEffect(() => {
    const [bild, ziel] = [ref.current, licht.current]
    if (!nacht || !bild || !ziel || ziel.dataset.fertig === stand) return
    ziel.dataset.fertig = stand
    const lauf = (function* (): Generator<void, void> {
      const text = yield* lichterAus(bild, Math.round(von))
      ziel.innerHTML = text
    })()
    // Beim Start sofort, sonst in Ruhe: Die Nachbarhalte sind noch nicht im Bild
    if (gleich) while (!lauf.next().done);
    else nachUndNach((function* () { while (bild.isConnected && !lauf.next().done) yield })())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nacht, stand])
  // Boote, Leinen und Bojen als eigene kleine Bilder (schaukeln.ts), sobald nichts anderes ansteht: Bis dahin rücken sie in der Zeichnung vor
  const boote = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const [bild, ebene] = [ref.current, boote.current]
    if (!bild || !ebene || !bild.closest('.neu-boote') || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    return schaukelnBald(bild, ebene)
  }, [children, stand])
  const lage = { left: px, top: aufPixel(welt, (yo - welt.oben) * welt.s + RAND_OBEN_PX), width: breitePx, height: h * welt.s }
  return (
    <>
      <svg ref={ref} className={`neu-zelle neu-bild ${klasse}`} data-naht={reihe || undefined} style={lage} viewBox={`${von} ${yo} ${b} ${h}`} aria-hidden="true"><g>{children}</g></svg>
      <div ref={boote} className="neu-schaukelt" style={lage} aria-hidden="true" />
      {nacht && strahler && <Anstrahlung {...strahler} lage={lage} sicht={`${von} ${yo} ${b} ${h}`} />}
      {nacht && <svg ref={licht} className="neu-zelle neu-lichter" style={{ ...lage, opacity: 'var(--lampen)' }} viewBox={`${von} ${yo} ${b} ${h}`} aria-hidden="true" />}
    </>
  )
}

const ZELLE = 340 // Breite der Zellen in den hinteren Ebenen
type HintenName = 'himmel' | 'berge' | 'hinterland' | 'hinterhaeuser'
const HinterZelle = memo(function HinterZelle({ welt, name, i, nacht }: { welt: Welt; name: HintenName; i: number; nacht: boolean }) {
  const f = FAKTOR[name]
  const [von, bis] = [naht(welt, i * ZELLE), naht(welt, (i + 1) * ZELLE)]
  const zone = (x: number) => welt.zone(x / f)
  const fern = welt.stationen.flatMap((o, k): Fernblick[] => (o.horizont ? [{ x: k * welt.abstand * f + 40, art: o.horizont }] : []))
  const oben = Math.min(welt.oben - RAND_OBEN_PX / welt.s, name === 'himmel' ? -700 : -420)
  return (
    <Zelle welt={welt} von={von} bis={bis} yo={name === 'himmel' ? oben : -430} yu={name === 'himmel' ? HORIZONT + 30 : -60} nacht={nacht && name !== 'himmel' && name !== 'berge'} reihe>
      {name === 'himmel' ? <Wolken von={von} bis={bis} linie={landschaftVon(welt.linie)} oben={welt.oben} frei={gipfel(welt.stationen.map((o) => o.ort), welt.breite < 520).flatMap((g, k): [number, number][] => (g ? [[k * welt.abstand * f + g[0], g[1]]] : []))} />
        : name === 'berge' ? <Berge von={von} bis={bis} fern={fern} linie={landschaftVon(welt.linie)} />
        : name === 'hinterland' ? <Hinterland von={von} bis={bis} zone={zone} fern={fern} nass={(x) => welt.flach.some((q) => x > (q.a - 1) * welt.abstand * f - q.l && x < (q.b + 1) * welt.abstand * f + q.r)} />
        : <>{welt.flach.length > 0 && <Nahwasser von={von} bis={bis} zonen={welt.flach} abstand={welt.abstand} f={f} />}<Hinterhaeuser von={von} bis={bis} zone={zone} land={welt.flach.length ? landBei(welt.flach, welt.abstand, f) : undefined} /></>}
    </Zelle>
  )
})

/** Flügel eines Windrads als eigenes kleines Bild: Es dreht sich, ohne dass etwas neu gezeichnet wird */
const Rotor = ({ welt, rad, x, y }: { welt: Welt; rad: Windrad; x: number; y: number }) => {
  const r = rad.r + 1.5
  const [px, b] = [aufPixel(welt, (x - r) * welt.s), 2 * r * welt.s]
  return <div className="neu-rotor neu-bild" style={{ left: px, top: aufPixel(welt, (y - r - welt.oben) * welt.s + RAND_OBEN_PX), width: b, height: b, '--dauer': `${rad.dauer}s`, '--winkel': `${rad.winkel}deg` } as CSSProperties} aria-hidden="true"><svg viewBox={`${-r} ${-r} ${2 * r} ${2 * r}`} width={b} height={b}><Fluegel r={rad.r} dunst={rad.dunst} /></svg></div>
}
const PlatzZelle = memo(function PlatzZelle({ welt, i, nacht }: { welt: Welt; i: number; nacht: boolean }) {
  const o = welt.stationen[i]
  const x = xHalt(welt, i) + WZ_DX
  return (<>
    <Zelle welt={welt} von={x + o.wz.links - 80} bis={x + o.wz.rechts + 80} yo={-400} yu={FAHRBAHN + 2} nacht={nacht} strahler={o.strahler ? { id: `wz-${welt.linie}-${i}`, mitte: x, x0: x + (o.strahlt?.[0] ?? o.wz.links + 10), x1: x + (o.strahlt?.[1] ?? o.wz.rechts - 10), y: BODEN + 2, staerke: o.strahler } : undefined}>
      {o.flach ? null : o.vorplatz ? <g transform={`translate(${x} ${BODEN + 2})`}><Platz p={o.vorplatz} x0={o.wz.links - 34} x1={o.wz.rechts + 34} /></g> : <Vorplatz x0={x + o.wz.links - 34} x1={x + o.wz.rechts + 34} oben={BODEN} art={o.wege && o.platz !== 'plaza' && o.platz !== 'garten' ? 'gras' : o.platz} />}
      <g transform={`translate(${x} ${BODEN + 2})`}>{o.wege?.map((w, k) => !w.vorn && <WegHinten key={k} w={w} prov={o.prov} />)}<g id={`wz-${welt.linie}-${i}`}>{o.wz.bild}</g>{o.wege?.map((w, k) => <g key={k}>{w.vorn && <WegHinten w={w} prov={o.prov} />}{w.neben}</g>)}{o.vorplatz?.bild}</g>
    </Zelle>
    {o.wz.bewegt && <Zelle welt={welt} von={x + o.wz.links} bis={x + o.wz.rechts} yo={-300} yu={BODEN} klasse="neu-stroemung"><g transform={`translate(${x} ${BODEN + 2})`}>{o.wz.bewegt}</g></Zelle>}
    {o.wz.raeder?.map((q, k) => <Rotor key={k} welt={welt} rad={q} x={x + q.x} y={BODEN + 2 + q.y} />)}
  </>  )
})
const ZeilenZelle = memo(function ZeilenZelle({ welt, i, nacht }: { welt: Welt; i: number; nacht: boolean }) {
  const t = welt.abschnitte[i]
  return (
    <Zelle welt={welt} von={t.von - 40} bis={t.bis + 40} yo={-290} yu={FAHRBAHN + 2} nacht={nacht}>
      <g transform={`translate(0 ${GEHWEG})`}><Zeile zeile={t.zeile} ecken={t.ecken} /></g>
    </Zelle>
  )
})
const HangZelle = memo(function HangZelle({ welt, i, nacht }: { welt: Welt; i: number; nacht: boolean }) {
  const x = xHalt(welt, i)
  return <Zelle welt={welt} von={x - 350} bis={x + 350} yo={-290} yu={GEHWEG} nacht={nacht}><g transform={`translate(${x} ${BODEN + 2})`}>{welt.stationen[i].hang}</g></Zelle>
})
/** Uferstreifen einer weiten Fläche samt allem, was neben dem Wahrzeichen darauf steht */
const StreifenZelle = memo(function StreifenZelle({ welt, i, nacht }: { welt: Welt; i: number; nacht: boolean }) {
  const [von, bis] = [naht(welt, (i - 0.5) * welt.abstand), naht(welt, (i + 0.5) * welt.abstand)]
  return (
    <Zelle welt={welt} von={von} bis={bis} yo={-290} yu={FAHRBAHN + 2} nacht={nacht}>
      <Uferstreifen von={von - 4} bis={bis + 4} zonen={welt.flach} abstand={welt.abstand} g={GEHWEG} />
      {welt.flach.flatMap((q) => q.halte.map((h): [Flachzone, typeof h] => [q, h])).flatMap(([q, { i: k, flach }]) => { const [a, b] = grenzen(q, welt.abstand); return (flach.ufer ?? []).map(([dx, bild], j) => { const x = k * welt.abstand + dx; return x > von - 90 && x < bis + 90 && x > a - 20 && x < b + 30 && <g key={`${k}-${j}`} transform={`translate(${x} ${GEHWEG})`}>{bild}</g> }) })}
    </Zelle>
  )
})
const StrassenZelle = memo(function StrassenZelle({ welt, i, nacht }: { welt: Welt; i: number; nacht: boolean }) {
  const [von, bis] = [naht(welt, (i - 0.5) * welt.abstand), naht(welt, (i + 0.5) * welt.abstand)]
  return (
    <Zelle welt={welt} von={von} bis={bis} yo={-250} yu={MAUER + 12} nacht={nacht} reihe>
      <Strassenband von={von - 2} bis={bis + 3} p={welt.p} />
      {welt.flach.length > 0 && <Sandrand von={von - 2} bis={bis + 3} zonen={welt.flach} abstand={welt.abstand} oben={FAHRBAHN + 6.4} unten={MAUER - 5} />}
      <Strassenleben von={von} bis={bis} stationen={welt.stationen} abschnitte={welt.abschnitte} abstand={welt.abstand} p={welt.p} schildDx={HALT_DX} linie={landschaftVon(welt.linie)} />
    </Zelle>
  )
})
const uferZelle = (welt: Welt, i: number): [number, number] => { const a = (welt.abstand * FAKTOR.strand) / 2; return [naht(welt, (i - 0.5) * a), naht(welt, (i + 0.5) * a)] }
const UferZelle = memo(function UferZelle({ welt, i, nacht, teil }: { welt: Welt; i: number; nacht: boolean; teil: 'grund' | 'davor' }) {
  const [von, bis] = uferZelle(welt, i)
  return (
    <Zelle welt={welt} von={von} bis={bis} yo={-130} yu={welt.unten + 4} nacht={nacht} reihe>
      <Uferlauf halte={welt.ufer} v={welt.kueste} von={von - 2} bis={bis + 3} unten={welt.unten} teil={teil} />
    </Zelle>
  )
})
const WELLEN_OBEN = -26
const WellenZelle = memo(function WellenZelle({ welt, i, still }: { welt: Welt; i: number; still: boolean }) {
  const [von0, bis0] = uferZelle(welt, i)
  // dieselben Kanten wie die Uferbilder darunter
  const left = aufPixel(welt, von0 * welt.s)
  const width = aufPixel(welt, bis0 * welt.s) - left
  const lage = { left, width, top: aufPixel(welt, (WELLEN_OBEN - welt.oben) * welt.s + RAND_OBEN_PX), height: aufPixel(welt, (welt.unten + 4 - WELLEN_OBEN) * welt.s) }
  return <Brandung v={welt.kueste} von={left / welt.s} bis={(left + width) / welt.s} unten={welt.unten} s={welt.s} dichte={welt.dichte} lage={lage} oben={WELLEN_OBEN} kai={amKai(welt.ufer, welt.kueste)} frei={stegUmrisse(welt.ufer, welt.kueste.g, (k) => welt.kueste.art(k) === 'kai').filter((f) => f[0][0] > left / welt.s - 90 && f[0][0] < (left + width) / welt.s + 90)} still={still} />
})
/** Licht auf dem Wasser: nachts Mond und Lampen, an den Abendorten die tiefe Sonne; dazu Glühwürmchen im Gras */
const GlanzZelle = memo(function GlanzZelle({ welt, i, nacht }: { welt: Welt; i: number; nacht: boolean }) {
  const [von, bis] = uferZelle(welt, i)
  const px = aufPixel(welt, von * welt.s)
  const breitePx = aufPixel(welt, bis * welt.s) - px
  const abend = welt.stationen.flatMap((o, k) => (nacht ? !!o.ufer || o.feld === 'teich' || o.feld === 'see' : o.abend) ? [k * welt.abstand * FAKTOR.strand + (STERN_X - 0.5) * welt.breite] : [])
  const hell = (x: number) => 0.85 - 0.6 * welt.p(x / FAKTOR.strand)
  const lage = { left: px, top: aufPixel(welt, (WELLEN_OBEN - welt.oben) * welt.s + RAND_OBEN_PX), width: breitePx, height: (welt.unten + 4 - WELLEN_OBEN) * welt.s }
  return (
    <div className={nacht ? undefined : 'nur-abend'}>
      {([0, 1] as const).map((g) => (
        <svg key={g} className={`neu-zelle neu-glanz g${g}`} style={{ ...lage, opacity: nacht ? 'var(--lampen)' : undefined }} viewBox={`${px / welt.s} ${WELLEN_OBEN} ${breitePx / welt.s} ${welt.unten + 4 - WELLEN_OBEN}`} aria-hidden="true">
          <g><WasserLicht von={von} bis={bis} unten={welt.unten} v={welt.kueste} hell={nacht ? hell : () => 0} mond={abend} warm={!nacht} gruppe={g} />{nacht && <Gluehwuermchen von={von} bis={bis} unten={welt.unten} v={welt.kueste} p={(x) => welt.p(x / FAKTOR.strand)} gruppe={g} />}</g>
        </svg>
      ))}
    </div>
  )
})
/** Lange Schatten bei tiefer Sonne, über Gehweg und Straße */
const SchattenZelle = memo(function SchattenZelle({ welt, i }: { welt: Welt; i: number }) {
  const [von, bis] = [naht(welt, (i - 0.5) * welt.abstand), naht(welt, (i + 0.5) * welt.abstand)]
  const px = aufPixel(welt, von * welt.s)
  const breitePx = aufPixel(welt, bis * welt.s) - px
  return (
    <svg className="neu-zelle" style={{ left: px, top: aufPixel(welt, (GEHWEG - welt.oben) * welt.s + RAND_OBEN_PX), width: breitePx, height: (MAUER + 6 - GEHWEG) * welt.s }} viewBox={`${px / welt.s} ${GEHWEG} ${breitePx / welt.s} ${MAUER + 6 - GEHWEG}`} aria-hidden="true">
      <LangeSchatten zeilen={welt.abschnitte.flatMap((t) => t.zeile)} stationen={welt.stationen} abstand={welt.abstand} dx={WZ_DX} von={von} bis={bis} />
    </svg>
  )
})
const RandZelle = memo(function RandZelle({ welt, i }: { welt: Welt; i: number }) {
  const o = welt.stationen[i]
  return (
    <>
      {[-1, 1].map((v) => {
        const x = xHalt(welt, i) * FAKTOR.vorn + v * (welt.breite / 2 + 4)
        // neben einem Hafen bleibt der Vordergrund frei: dort soll man den Übergang sehen
        if (o.ufer === 'kai' || welt.stationen[i + v]?.ufer === 'kai') return null
        // an einer Uferkante stünde ein Wasserding halb auf der Wiese, eine Wiesenpflanze halb im Wasser
        const daneben = welt.stationen[i + v]
        if (daneben && (daneben.ufer ?? null) !== (o.ufer ?? null)) return null
        const ding = randDing(i * 2 + (v > 0 ? 1 : 0), o.ufer, landschaftVon(welt.linie))
        if (!ding) return null
        return (
          <Zelle key={v} welt={welt} von={x - 110} bis={x + 110} yo={welt.sicht - 110} yu={welt.sicht + 8}>
            <g transform={`translate(${x} ${welt.sicht + 5})`}><g transform={v < 0 ? 'scale(-1 1)' : undefined}>{ding}</g></g>
          </Zelle>
        )
      })}
    </>
  )
})

/* ---------------- Ebenen ---------------- */

type Anmelden = (name: string, faktor: number) => (el: HTMLElement | null) => void
const von_bis = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i)

/** Unsichtbare Linie über die ganze Länge einer Ebene. Ohne sie wächst und schrumpft die Ebene mit jedem Abschnitt, und Safari zeichnet
 *  dann jedes Mal alles neu, was darauf liegt (am 25.12. gemessen: 110 bis 290 ms Stillstand beim Wegräumen eines Halts). Nur für die
 *  beiden vollsten Ebenen: Überall eingesetzt, malt Safari dafür während der Bewegung mehr nach. */
const Weite = ({ welt, f }: { welt: Welt; f: number }) => {
  const [a, b] = [-(Math.max(0, -welt.abschnitte.reduce((m, t) => Math.min(m, t.von), 0)) * Math.max(1, f) + welt.breite) * welt.s, ((welt.stationen.length - 1) * welt.abstand * f + welt.rand + welt.breite) * welt.s]
  return <div className="neu-weite" aria-hidden="true" style={{ left: Math.round(a), width: Math.round(b - a) }} />
}
/** Dieselbe Linie für kleine Ebenen am Jeepney (Stau, Leute davor, Lichter), nur bis zu den beiden Nachbarhalten. Ohne sie wirft Safari ihr Bild weg, sobald man
 *  einen Halt weiter ist, und malt es erst nach der Fahrt zurück wieder: Der Stau tauchte dann verspätet auf (29.12.2026, im Simulator gefilmt) */
const Naehe = ({ welt, x }: { welt: Welt; x: number }) => <div className="neu-weite" aria-hidden="true" style={{ left: Math.round((x - welt.abstand) * welt.s), top: Math.round((JEEP_Y - welt.oben) * welt.s), width: Math.round(2 * welt.abstand * welt.s) }} />
/** `fenster` = Kamerabereich in Halten, dessen Abschnitte gezeichnet sind */
const Kulisse = memo(function Kulisse({ welt, fernsicht, weite, fenster, anmelden, teil, nacht, still, tief = false }: { welt: Welt; fernsicht?: Ref<FernsichtGriff>; weite?: Ref<WeiteGriff>; fenster: [number, number]; anmelden: Anmelden; teil: 'hinten' | 'vorn'; nacht: boolean; still: boolean; tief?: boolean }) {
  const n = welt.stationen.length
  const orte = useMemo(() => welt.stationen.map((o) => o.ort), [welt])
  const bereich = (f: number): [number, number] => [fenster[0] * welt.abstand * f - welt.rand, fenster[1] * welt.abstand * f + welt.rand]
  const ebene = (name: EbenenName, kinder: ReactNode) => <div key={name} ref={anmelden(name, FAKTOR[name])} className={`neu-ebene neu-e-${name}`}>{(name === 'mitte' || name === 'strand') && <Weite welt={welt} f={FAKTOR[name]} />}{kinder}</div>
  const [a, b] = bereich(1)
  if (teil === 'vorn') {
    const [sa, sb] = bereich(FAKTOR.strand)
    const z = (welt.abstand * FAKTOR.strand) / 2
    return (
      <>
        {ebene('strand', (['grund', 'wellen', 'glanz', 'davor'] as const).map((teil) => (
          <div key={teil} className={teil === 'wellen' ? 'neu-wellen' : undefined}>{von_bis(Math.round(sa / z), Math.round(sb / z)).map((i) => (teil === 'wellen' ? <WellenZelle key={i} welt={welt} i={i} still={still} /> : teil === 'glanz' ? (nacht || welt.stationen.some((o) => o.abend)) && <GlanzZelle key={i} welt={welt} i={i} nacht={nacht} /> : <UferZelle key={i} welt={welt} i={i} nacht={nacht} teil={teil} />))}</div>
        )))}
        {ebene('vorn', von_bis(Math.max(0, Math.floor(fenster[0]) - 1), Math.min(n - 1, Math.ceil(fenster[1]) + 1)).map((i) => <RandZelle key={i} welt={welt} i={i} />))}
      </>
    )
  }
  const hinten = (name: HintenName) => { const [x0, x1] = bereich(FAKTOR[name]); return ebene(name, von_bis(Math.floor(x0 / ZELLE), Math.floor(x1 / ZELLE)).map((i) => <HinterZelle key={i} welt={welt} name={name} i={i} nacht={nacht} />)) }
  const platz = welt.stationen.map((o, i) => [xHalt(welt, i) + o.wz.links - 84, xHalt(welt, i) + o.wz.rechts + 76, i]).filter(([l, r]) => r > a && l < b)
  const zeilen = welt.abschnitte.map((t, i) => [t.von - 40, t.bis + 40, i]).filter(([l, r]) => r > a && l < b)
  return (
    <>
      {hinten('himmel')}
      <Fernsicht ref={fernsicht} orte={orte} breite={welt.breite} abstand={welt.abstand} s={welt.s} oben={welt.oben - RAND_OBEN_PX / welt.s} handy={welt.breite < 520} />
      {hinten('berge')}
      {hinten('hinterland')}
      <Fernflaeche ref={weite} zonen={welt.flach} halte={welt.stationen} breite={welt.breite} abstand={welt.abstand} s={welt.s} oben={welt.oben - RAND_OBEN_PX / welt.s} />
      {hinten('hinterhaeuser')}
      {ebene('mitte', (
        <>
          {welt.flach.length > 0 && von_bis(Math.round(a / welt.abstand), Math.round(b / welt.abstand)).filter((i) => welt.flach.some((q) => i >= q.a - 1 && i <= q.b + 1)).map((i) => <StreifenZelle key={`f${i}`} welt={welt} i={i} nacht={nacht} />)}
          {welt.stationen.map((o, i) => o.hang && xHalt(welt, i) + 350 > a && xHalt(welt, i) - 350 < b && <HangZelle key={`h${i}`} welt={welt} i={i} nacht={nacht} />)}
          {platz.map(([, , i]) => <PlatzZelle key={`p${i}`} welt={welt} i={i} nacht={nacht} />)}
          {zeilen.map(([, , i]) => <ZeilenZelle key={`z${i}`} welt={welt} i={i} nacht={nacht} />)}
          {von_bis(Math.round(a / welt.abstand), Math.round(b / welt.abstand)).map((i) => <StrassenZelle key={`s${i}`} welt={welt} i={i} nacht={nacht} />)}
          {tief && <div className="neu-lange-schatten">{von_bis(Math.round(a / welt.abstand), Math.round(b / welt.abstand)).map((i) => <SchattenZelle key={i} welt={welt} i={i} />)}</div>}
        </>
      ))}
    </>
  )
})

const Schilder = memo(function Schilder({ welt, halte, fenster, anmelden, onHalt, teil, nacht }: { welt: Welt; halte: HaltInfo[]; fenster: [number, number]; anmelden: Anmelden; onHalt?: (i: number) => void; teil: 'haus' | 'tafel'; nacht: boolean }) {
  return (
    <div ref={anmelden(teil, 1)} className="neu-ebene neu-szene-schild">
      {halte.map((h, i) => i >= fenster[0] - 1 && i <= fenster[1] + 1 && (
        <Zelle key={i} welt={welt} von={xHalt(welt, i) + HALT_DX - 96} bis={xHalt(welt, i) + HALT_DX + 130} yo={GEHWEG - 150} yu={GEHWEG + 16} nacht={nacht && teil === 'haus'} klasse={teil === 'tafel' ? 'neu-schild' : ''}>
          <g transform={`translate(${xHalt(welt, i) + HALT_DX} ${GEHWEG + 5})`}>
            <g className={teil === 'haus' && !onHalt ? undefined : `halt-schild ${teil === 'tafel' ? h.zustand : ''} ${onHalt ? 'klickbar' : ''}`} onClick={onHalt ? () => onHalt(i) : undefined}>
              <Haltestelle ort={h.ort} thema={h.zustand === 'gesperrt' ? undefined : h.thema} stand={`${h.geschafft}/${h.lektionen}`} zustand={h.zustand} leute={h.zustand === 'aktuell'} start={i === 0} teil={teil} platzLinks={welt.breite / 2 + HALT_DX} />
            </g>
          </g>
        </Zelle>
      ))}
    </div>
  )
})

/* ---------------- Fahrt ---------------- */

const ABEND = lichtUm(17.75)
const sanft = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
const stufe = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u) }
const ANFAHREN = 0.34
const BREMSEN = 0.36
/** Weg (0–1), Tempo (0–1) und Beschleunigung (−1 bis 1) zum Zeitanteil p; a und b: Anteil fürs Anfahren und fürs Bremsen (0 = er fährt schon oder noch) */
function fahrprofil(p: number, a = ANFAHREN, b = BREMSEN): [number, number, number] {
  const flaeche = a / 2 + (1 - a - b) + b / 2
  if (p < a) return [(p / 2 - (a / (2 * Math.PI)) * Math.sin((Math.PI * p) / a)) / flaeche, 0.5 - 0.5 * Math.cos((Math.PI * p) / a), Math.sin((Math.PI * p) / a)]
  if (p < 1 - b || !b) return [(a / 2 + p - a) / flaeche, 1, 0]
  const q = p - (1 - b)
  return [Math.min(1, (a / 2 + (1 - a - b) + q / 2 + (b / (2 * Math.PI)) * Math.sin((Math.PI * q) / b)) / flaeche), 0.5 + 0.5 * Math.cos((Math.PI * q) / b), -Math.sin((Math.PI * q) / b) * ((a || 0.34) / b)]
}
const RAD_VORN = 58
const RAD_HINTEN = -54

export interface SzeneNeuProps {
  halte: HaltInfo[]
  /** Nummer der Linie (1–5): bestimmt Region und Wahrzeichen */
  linie: number
  position: number
  /** Halt, den die Kamera zeigt; ohne Angabe der des Jeepneys */
  blick?: number
  onAngekommen?: () => void
  untenFrei?: number
  massstab?: number
  onHalt?: (i: number) => void
  /** Kamera fest an diese Stelle (0 = erster Halt, 0.5 = dazwischen): nur für Standbilder */
  still?: number
  /** Verschiebt die Abschnittsgrenzen um so viele Pixel: nur für die Nahtprüfung */
  versatz?: number
  /** Uhrzeit in Stunden; ohne Angabe gilt die Uhr des Geräts */
  zeit?: number
  /** Es dauert zu lange: Die einfache Ansicht ist zu sehen */
  onEinfach?: (ja: boolean) => void
  /** Das erste Bild steht */
  onBereit?: () => void
  /** hängt etwas in die Szene ein (anschluss.ts) */
  zusatz?: Zusatz
  /** Der Jeepney steht nur auf seiner Linie. `abfahrt`: fährt nach rechts aus dem Bild, `ankunft`: kommt von links herein (beide melden `onAngekommen`) */
  jeep?: 'da' | 'weg' | 'abfahrt' | 'ankunft'
}

/** Eine Fahrt, die der Grafikchip allein ausführt */
interface Flug {
  /** Kamera, Weg bis zum Ziel und Tempo zu einem Zeitpunkt (Uhr des Bildschirms) */
  stelle: (jetzt: number) => { k: number; rest: number; v: number }
  /** Die Seite übernimmt wieder, an genau der Stelle */
  ende: () => void
}
interface Mass { b: number; h: number; dichte: number }
let letztesMass: { fenster: string; mass: Mass } | undefined
const fenstermass = () => `${window.innerWidth}x${window.innerHeight}x${window.devicePixelRatio}`

export function SzeneNeu({ halte, linie, position, blick = position, onAngekommen, untenFrei = 0, massstab = 400, onHalt, still, versatz = 0, zeit, onEinfach, onBereit, zusatz, jeep: jeepney = 'da' }: SzeneNeuProps) {
  const ref = useRef<HTMLDivElement>(null)
  // Beim Linienwechsel ist die Größe schon bekannt: Dann gehört das Zeichnen zum Wechsel und lässt sich abbrechen, wenn schon die nächste Linie gewählt ist
  const [mass, setMass] = useState<Mass | null>(() => (still === undefined && letztesMass?.fenster === fenstermass() ? letztesMass.mass : null))
  useLayoutEffect(() => {
    const el = ref.current!
    const ro = new ResizeObserver(() => {
      const neu = { b: el.clientWidth, h: el.clientHeight, dichte: window.devicePixelRatio || 1 }
      if (still === undefined && neu.b && neu.h) letztesMass = { fenster: fenstermass(), mass: neu }
      // In breiten Fenstern ändert ein längerer Text darunter die Höhe um ein, zwei Punkte: Dafür nicht die ganze Straße neu berechnen, gezeichnet ist ohnehin über den Rand hinaus
      setMass((alt) => (alt && alt.b === neu.b && Math.abs(alt.h - neu.h) <= 2 && alt.dichte === neu.dichte ? alt : neu))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [still])
  // Tageszeit: einmal pro Minute nachsehen genügt
  const [uhr, setUhr] = useState(stundeJetzt)
  /** Schalter „Tag und Nacht nach Uhrzeit“ aus: überall heller Tag, auch an den Abendorten */
  const [nurTag, setNurTag] = useState(istImmerTag)
  useEffect(() => {
    if (zeit !== undefined) return
    const schau = () => { setUhr(stundeJetzt()); setNurTag(istImmerTag()) }
    const id = setInterval(schau, 60_000)
    window.addEventListener(WECHSEL, schau)
    return () => { clearInterval(id); window.removeEventListener(WECHSEL, schau) }
  }, [zeit])
  const licht = useMemo(() => lichtUm(zeit ?? uhr), [zeit, uhr])
  const nacht = licht.lampen > 0.05
  /** es ist wirklich dunkel: andere Szenen als am Tag */
  const spaet = licht.lampen > 0.85

  const schluessel = `${linie}|${halte.map((h) => h.ort).join('|')}`
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const stationen = useMemo(() => stationenDer(linie, halte).map((o) => (nurTag ? { ...o, abend: false } : o)), [schluessel, nurTag])
  const vorlauf = zusatz?.vorlauf ?? 0
  const welt = useMemo(() => (mass && mass.b && mass.h ? baueWelt(mass, massstab, untenFrei, linie, stationen, versatz, spaet, vorlauf) : null), [mass, massstab, untenFrei, linie, stationen, versatz, spaet, vorlauf])

  const ort = still ?? blick
  const [bereit, setBereit] = useState(false)
  const [faehrt, setFaehrt] = useState(false)
  const letzter = stationen.length - 1
  const linksRuf = zusatz?.links
  const [fenster, zeichner] = useBereich({ ort, links: () => (welt ? Math.min(0, linksRuf?.() ?? 0) / welt.abstand : 0), letzter, an: bereit && !faehrt && still === undefined })
  // Der Jeepney fährt los: Beide Halte müssen da sein, sofort. Blättern und Wischen warten dagegen auf die Portionen.
  const [haltVorher, setHaltVorher] = useState(position)
  if (haltVorher !== position) {
    setHaltVorher(position)
    const [von, bis] = [Math.min(haltVorher, position), Math.max(haltVorher, position)]
    if (von < fenster[0] || bis > fenster[1]) zeichner.setze(bis - von === 1 ? (fenster[0] > bis || fenster[1] < von ? [von, bis] : [Math.min(von, fenster[0]), Math.max(bis, fenster[1])]) : [position, position])
  }
  if (still !== undefined && (still < fenster[0] || still > fenster[1])) zeichner.setze([still, still])
  const da = !!welt
  useEffect(() => {
    if (!da) return
    geschafft('strasse')
    let id = requestAnimationFrame(() => { id = requestAnimationFrame(() => { geschafft('fertig'); setBereit(true) }) })
    return () => cancelAnimationFrame(id)
  }, [da])
  useEffect(() => { if (bereit) onBereit?.() }, [bereit, onBereit])

  const ebenen = useRef(new Map<string, [HTMLElement, number]>())
  const anmelden = useCallback<Anmelden>((name, f) => (el) => { if (el) ebenen.current.set(name, [el, f]); else ebenen.current.delete(name) }, [])
  const jeepEbene = useRef<SVGSVGElement>(null)
  const jeepLicht = useRef<SVGSVGElement>(null)
  const rauchBild = useRef<SVGSVGElement>(null)
  const rauchKamera = useRef<SVGGElement>(null)
  const rauchRef = useRef<SVGGElement>(null)
  const abgas = useRef<Abgas | null>(null)
  if (!abgas.current) abgas.current = new Abgas(() => rauchRef.current)
  useEffect(() => () => abgas.current?.stopp(), [])
  const zustand = useRef({ kamera: 0, jeep: 0, winkel: 0, halt: position, blick, faehrt: false, frei: false, unterbrochen: false, ab: null as (() => void) | null, sprung: false, jeepney, amZiel: false, /** Kamera gleitet gerade */ rollen: null as { ziel: number; rollen: Rollen } | null, /** Der Finger hat sie wieder, der vorige Wisch rollt noch aus */ rest: null as Rollen | null, finger: 0, /** Letztes Bild unter dem Finger */ gezeigt: { t: -1e9, k: 0 }, merkt: 0, /** Die Fahrt läuft allein auf dem Grafikchip; hier steht, wo sie zu einem Zeitpunkt ist */ flug: null as Flug | null, /** was nach der Fahrt noch gemeldet werden muss */ fertig: null as (() => void) | null, /** zuletzt gestelltes Teil des Jeepneys und des Rauchs */ jeepVon: null as Element | null, koerper: '', rauch: null as { welt: Welt; x: number; y: number } | null })
  zeichner.kamera(() => kameraStelle() / (welt?.abstand ?? 1), faehrt)
  /** Wo die Kamera jetzt gerade wirklich ist, auch mitten in der Fahrt auf dem Grafikchip */
  const kameraStelle = () => { const q = zustand.current; return q.flug ? q.flug.stelle(performance.now()).k : q.kamera }
  const rahmen = useRef<HTMLDivElement>(null)
  const fernsicht = useRef<FernsichtGriff>(null)
  const weite = useRef<WeiteGriff>(null)
  // Bewegtes in den Zeichnungen stellt der gemeinsame Puls; während die Kamera unterwegs ist, bleibt es stehen
  const steht = still !== undefined
  useEffect(() => (da && !steht && rahmen.current ? taktgeber(rahmen.current, () => zustand.current.faehrt) : undefined), [da, steht])
  const geht = useContext(Abschied)
  useEffect(() => { if (geht) { zeichner.stoppen(true); zeichner.setze([zustand.current.blick, zustand.current.blick]) } else zeichner.stoppen(false) }, [geht, zeichner])
  // eslint-disable-next-line react-hooks/exhaustive-deps -- liest nur aus `zustand`
  const kameraJetzt = useCallback(() => kameraStelle(), [])
  const [neu, setNeu] = useState(0)

  /** Wo jede Ebene liegt, wenn die Kamera bei `kamera` steht. Stellt noch nichts um */
  const lagen = (kamera: number, jeep: number, w: Welt, fahrend: boolean): Lage[] => {
    const { s, breite } = w
    const letzter = stationen.length - 1
    const u = Math.min(letzter, Math.max(0, kamera / w.abstand))
    const [i0, i1] = [Math.floor(u), Math.min(letzter, Math.floor(u) + 1)]
    const t = (i: number) => stationen[i].tiefe ?? 0
    const senkung = t(i0) + (t(i1) - t(i0)) * sanft(u - i0)
    // An jedem Halt liegt jede Ebene auf einem Vielfachen von RAST Pixeln, dazwischen wird der kleine Unterschied weich
    // verteilt: im Stand scharf und ohne Nähte (auch bei Browserzoom), beim Ankommen ohne Sprung
    const lage = (k: number, f: number) => (breite / 2 - k * f) * s + RAND_SEITE_PX
    const rast = (k: number, f: number) => Math.round(lage(k, f) / RAST) * RAST - lage(k, f)
    const seite = (f: number) => lage(kamera, f) + (still !== undefined ? rast(kamera, f) : rast(i0 * w.abstand, f) * (1 - (u - i0)) + rast(i1 * w.abstand, f) * (u - i0))
    const ruht = (v: number) => (fahrend ? Math.round(v * 100) / 100 : aufPixel(w, v))
    // Über offener Fläche rückt das ferne Land zum Horizont und wird dabei flacher (weite.tsx)
    const [uferY, k] = landLage(w.flach.length ? fernUm(stationen, u) : 0)
    const l: Lage[] = []
    for (const [name, [el, f]] of ebenen.current) {
      const hinten = w.flach.length > 0 && (name === 'berge' || name === 'hinterland')
      const y = name === 'vorn' || name === 'himmel' ? 0 : -senkung * s
      l.push(hinten ? { el, da: k < 0.01 ? 0 : 1, transform: `translate3d(${ruht(seite(f))}px, ${(k < 1 ? y + (uferY - w.oben) * s + RAND_OBEN_PX - k * ((LANDFUSS - w.oben) * s + RAND_OBEN_PX) : ruht(y)).toFixed(2)}px, 0) scale(1, ${k.toFixed(4)})` }
        : { el, transform: `translate3d(${ruht(seite(f))}px, ${ruht(y)}px, 0)` })
    }
    l.push(...(weite.current?.lage(u, RAND_SEITE_PX, senkung) ?? []), ...(fernsicht.current?.lage(u, RAND_SEITE_PX) ?? []))
    const j = jeepEbene.current
    if (j) {
      const transform = `translate3d(${(jeep * s + seite(1) - 125 * JEEP_GROESSE * s).toFixed(2)}px, ${((JEEP_Y - w.oben - senkung) * s + RAND_OBEN_PX - 126 * JEEP_GROESSE * s).toFixed(2)}px, 0)`
      l.push({ el: j, transform })
      if (jeepLicht.current) l.push({ el: jeepLicht.current, transform })
    }
    // Der Rauch steht dort, wo ihn die Fahrt gelassen hat; beim Wischen wird sein Bild nur verschoben
    const r = rauchBild.current
    if (r) {
      const [x, y] = [seite(1) - RAND_SEITE_PX, (-w.oben - senkung) * s]
      const q = zustand.current
      if (q.rauch?.welt !== w) { q.rauch = { welt: w, x, y }; rauchKamera.current?.setAttribute('transform', `translate(${(x / s).toFixed(2)} ${(y / s).toFixed(2)})`) }
      l.push({ el: r, transform: `translate3d(${(x - q.rauch.x).toFixed(2)}px, ${(y - q.rauch.y).toFixed(2)}px, 0)` })
    }
    return l
  }
  const stelle = ({ el, transform, da }: Lage) => {
    if (da !== undefined) {
      const [o, v] = [da >= 0.9995 ? '1' : da.toFixed(3), da < 0.004 ? 'hidden' : 'visible']
      if (el.style.opacity !== o) el.style.opacity = o
      if (el.style.visibility !== v) el.style.visibility = v
      if (da < 0.004) return
    }
    if (el.style.transform !== transform) el.style.transform = transform
  }
  /** Stellt die Szene auf eine Stelle. Beim Wischen werden nur Ebenen verschoben; Räder, Wippen und Rauch ändern sich nur, wenn der Jeepney fährt (`bewegung`) */
  const zeichne = (kamera: number, jeep: number, bewegung?: { neigung: number; huepf: number }) => {
    if (!welt) return
    const q = zustand.current
    if (bewegung) q.rauch = null
    lagen(kamera, jeep, welt, q.faehrt).forEach(stelle)
    const j = jeepEbene.current
    if (j) {
      const neuesBild = q.jeepVon !== j
      if (jeep !== q.jeep || neuesBild) {
        q.winkel += ((jeep - q.jeep) / (13 * JEEP_GROESSE)) * (180 / Math.PI)
        j.querySelectorAll<SVGGElement>('.jeep-rad').forEach((r) => r.setAttribute('transform', `rotate(${q.winkel.toFixed(2)} ${r.dataset.cx} ${r.dataset.cy})`))
      }
      const koerper = `translate(0 ${(bewegung?.huepf ?? 0).toFixed(3)}) rotate(${(bewegung?.neigung ?? 0).toFixed(3)} 2 -13)`
      if (koerper !== q.koerper || neuesBild) {
        j.querySelector('.jeep-koerper')?.setAttribute('transform', koerper)
        jeepLicht.current?.querySelector('.jeep-licht-koerper')?.setAttribute('transform', koerper)
      }
      [q.jeepVon, q.koerper] = [j, koerper]
    }
    if (q.faehrt) geschoben((kamera - q.kamera) * welt.s)
    q.kamera = kamera
    q.jeep = jeep
  }

  useLayoutEffect(() => {
    const q = zustand.current
    if (!welt || q.faehrt || q.frei) return
    // Weiter Sprung: Das alte Bild bleibt stehen, bis das neue gezeichnet ist
    if (q.sprung) {
      if (q.blick < fenster[0] || q.blick > fenster[1]) return
      q.sprung = false
      zeichner.wuensche([Math.max(0, q.blick - 1), Math.min(letzter, q.blick + 1)])
      rahmen.current?.animate([{ opacity: 0 }, { opacity: 1 }], 260)
    }
    if (q.jeepney !== jeepney) { q.jeepney = jeepney; q.amZiel = false }
    const x = xHalt(welt, q.halt) + jeepDx(welt)
    zustand.current.jeep = x
    if (still !== undefined) zeichne(still * welt.abstand, still * welt.abstand + JEEP_DX)
    else zeichne(xHalt(welt, zustand.current.blick), x)
  })
  /** So weit neben dem Halt ist der Jeepney gerade nicht mehr im Bild */
  const draussen = (w: Welt) => w.breite / 2 + 125 * JEEP_GROESSE + 10
  const jeepDx = (w: Welt) => {
    const { amZiel } = zustand.current
    return jeepney === 'ankunft' && !amZiel ? -draussen(w) : jeepney === 'abfahrt' && amZiel ? draussen(w) : JEEP_DX
  }

  /** Wie weit die Kamera von `k` aus nach links und rechts schon darf (Einheiten). Über das Ende der Straße hinaus darf sie nachgeben, in noch nicht Gezeichnetes nicht */
  const platz = (k: number): [number, number] => {
    if (!welt) return [0, 0]
    const [a, b] = zeichner.sicher()
    const anfang = Math.min(0, linksRuf?.() ?? 0) / welt.abstand
    return [a <= anfang + 0.001 ? Infinity : k - a * welt.abstand, b >= letzter - 0.001 ? Infinity : b * welt.abstand - k]
  }
  const gehalten = (k: number) => (welt ? amRand(k * welt.s, Math.min(0, linksRuf?.() ?? 0) * welt.s, xHalt(welt, letzter) * welt.s) / welt.s : k)
  /** Ist der ganze Weg von `k` nach `ziel` gezeichnet, auch das kleine Stück, um das die Feder überschwingt? Neben dem Bildrand ist immer etwas Vorrat */
  const wegFrei = (k: number, ziel: number) => {
    const [l, r] = platz(k)
    return ziel >= k ? r >= ziel - k - 1 : l >= k - ziel - 1
  }
  /** Die Fahrt zum Halt als fertige Bewegung für den Grafikchip: Alle Ebenen bekommen dieselbe Federkurve als Stützstellen. Danach darf die App arbeiten,
   *  ohne dass die Straße stockt. `t0`: Zeitpunkt, an dem die Kamera `rest` vor dem Ziel war und das Tempo `v` hatte */
  const abheben = (ziel: number, rest: number, v: number, t0: number, kante: number | null, vorbei: () => void) => {
    const q = zustand.current
    if (!welt) return
    const bei = (ms: number) => {
      const [r, tempo] = feder(rest, v, Math.max(0, ms))
      // Nie hinter die Stelle zurück, an der der Finger schon war
      const k = kante !== null && rest ? (rest > 0 ? Math.max(kante, ziel - r) : Math.min(kante, ziel - r)) : ziel - r
      return { k: gehalten(k), rest: r, v: tempo }
    }
    const zeiten: number[] = []
    // Zwischen zwei Stützstellen geht es geradeaus: so dicht, dass die Kurve nirgends mehr als ein Drittel Bildpunkt davon abweicht
    for (let t = 0; ;) {
      const [r, tempo] = feder(rest, v, t)
      zeiten.push(t)
      if (angekommen(r, tempo) || t > 2600) break
      const biegung = (Math.abs(feder(rest, v, t + 1)[1] - tempo) + 1e-6) * welt.s
      t += Math.max(8, Math.min(60, Math.sqrt(2.6 / biegung)))
    }
    const dauer = zeiten.at(-1)!
    const reihen = new Map<Lage['el'], { transform: string; da?: number }[]>()
    zeiten.forEach((t, i) => {
      for (const { el, transform, da } of lagen(i === zeiten.length - 1 ? ziel : bei(t).k, q.jeep, welt, true)) {
        const reihe = reihen.get(el)
        if (reihe) reihe.push({ transform, da })
        else reihen.set(el, [{ transform, da }])
      }
    })
    const laeufe: Animation[] = []
    for (const [el, l] of reihen) {
      // Leere Ebenen (kein Stau, kein Rauch) kann der Grafikchip nicht übernehmen: Der Browser rechnete sie sonst bei jedem Bild selbst weiter
      // Der Jeepney und sein Licht sind selbst ein Bild: Sie müssen immer mit, sonst bleiben sie am Bildschirm stehen und springen am Ende weg
      if (el === rauchBild.current ? !abgas.current?.lebt : !el.matches('svg, canvas') && !el.querySelector('svg, canvas')) continue
      const blendet = l.some((x) => x.da !== undefined && x.da !== l[0].da)
      if (l.every((x) => (x.da ?? 1) < 0.004) || (!blendet && l.every((x) => x.transform === l[0].transform))) continue
      if (l[0].da !== undefined && el.style.visibility !== 'visible') el.style.visibility = 'visible'
      const a = el.animate(l.map((x, i) => ({ offset: Math.min(1, zeiten[i] / dauer), transform: x.transform, ...(blendet ? { opacity: x.da } : {}) })), { duration: dauer, fill: 'both' })
      a.startTime = t0
      laeufe.push(a)
    }
    let schnellBis = 0
    for (const t of zeiten) if (Math.abs(bei(t).v) * welt.s > 0.3) schnellBis = t
    // Den letzten Punkt sieht man nicht mehr, er dauert aber noch eine Viertelsekunde: Die Seite darunter zeigt den neuen Halt schon jetzt
    const fastDa = zeiten.find((t) => Math.abs(bei(t).rest) * welt.s < 1.2 && Math.abs(bei(t).v) * welt.s < 0.03) ?? dauer
    const bald = window.setTimeout(() => {
      const { fertig } = q
      if (!fertig || Math.abs(ziel - xHalt(welt, q.blick)) > 1) return
      q.fertig = null
      fertig()
    }, Math.max(0, t0 + fastDa - performance.now()))
    saustNoch(t0 + schnellBis - performance.now())
    // Rollt sie nur noch aus, kommt nebenbei schon der übernächste Halt dran: Der nächste Wisch beginnt oft, bevor sie steht
    const voraus = window.setTimeout(() => zeichner.wischt('langsam', Math.max(0, Math.min(letzter, Math.round(ziel / welt.abstand)))), Math.max(0, t0 + schnellBis - performance.now()))
    fahrtMelden(true)
    const uhr = window.setTimeout(vorbei, Math.max(0, t0 + dauer - performance.now()) + 4)
    q.flug = {
      stelle: (jetzt) => bei(jetzt - t0),
      ende() {
        window.clearTimeout(uhr)
        window.clearTimeout(voraus)
        window.clearTimeout(bald)
        const { k } = bei(performance.now() - t0)
        q.flug = null
        saustNoch(-1e3)
        fahrtMelden(false)
        // Erst feststellen, dann loslassen: Dazwischen darf kein Bild liegen
        zeichne(angekommen(ziel - k, 0) ? ziel : k, q.jeep)
        laeufe.forEach((a) => a.cancel())
      },
    }
  }
  /** Gleitet nach `ziel` (Einheiten) und übernimmt den Schwung `v` (Einheiten je ms). Ist auf dem Weg noch nicht alles gezeichnet, folgt sie Bild für Bild dem,
   *  was schon da ist, und hebt ab, sobald der Rest steht. Nie zurück, nie auf eine leere Stelle. */
  const gleiten = (ziel: number, v: number, fertig?: () => void) => {
    const q = zustand.current
    if (!welt) return
    const { abstand } = welt
    // Rollt noch der vorige Wisch aus oder läuft schon eine Fahrt (zweimal schnell auf den Pfeil), zählt auch deren Tempo
    const mit = v + (q.rest?.v ?? q.flug?.stelle(performance.now()).v ?? 0)
    // Vom Ziel weg geht es nur am Straßenende oder beim Umkehren: Dort addiert sich der Schwung mehrerer Wische nicht
    const schwung = (ziel - q.kamera) * mit < 0 ? Math.sign(mit) * Math.min(Math.abs(mit), HINAUS / welt.s) : mit
    q.rest = null
    q.ab?.()
    wischen(true)
    q.faehrt = true
    zeichner.wischt(true)
    let id = 0
    const ende = () => {
      cancelAnimationFrame(id)
      q.flug?.ende()
      q.ab = null
      q.rollen = null
      bewegungVorbei()
      wischen(false)
      q.faehrt = false
      zeichner.wischt(false)
    }
    q.ab = ende
    q.fertig = fertig ?? null
    const da = () => {
      zeichne(ziel, q.jeep)
      ende()
      zeichne(ziel, q.jeep)
      const { fertig } = q
      q.fertig = null
      fertig?.()
      if (!q.faehrt) zeichner.wischt(false, q.blick)
    }
    // Weiter geht es ab dem zuletzt gezeigten Bild, nicht ab der letzten Meldung des Fingers: Die kommt irgendwann dazwischen, und das erste Bild
    // nach dem Loslassen wäre sonst zu kurz
    const hier = q.kamera
    const vorher = v && performance.now() - q.gezeigt.t < 80 && (ziel - hier) * schwung > 0 ? q.gezeigt : null
    const rest = ziel - (vorher?.k ?? hier)
    if (Math.abs(ziel - hier) < 0.35 && Math.abs(schwung) < 0.02) return da()
    q.rollen = { ziel, rollen: new Rollen(rest, schwung) }
    if (wegFrei(hier, ziel)) return abheben(ziel, rest, zahm(rest, schwung), vorher?.t ?? performance.now(), vorher ? hier : null, da)
    // Der Halt ist noch nicht gezeichnet: Das eilt jetzt
    const zeichnen = () => {
      const [von, bis] = [Math.min(ziel, q.kamera) / abstand, Math.max(ziel, q.kamera) / abstand]
      zeichner.wuensche([von, bis], [von, bis])
    }
    zeichnen()
    const { rollen } = q.rollen
    let [zuletzt, haengt] = [vorher?.t ?? 0, 0]
    const schritt = (jetzt: number) => {
      const dt = zuletzt ? Math.min(64, Math.max(1, jetzt - zuletzt)) : 16
      if (zuletzt) bildAbstand(jetzt - zuletzt)
      zuletzt = jetzt
      const frei = platz(ziel - rollen.rest)[rollen.rest < 0 ? 0 : 1]
      rollen.schritt(dt, frei)
      if (rollen.da) return da()
      const k = gehalten(ziel - rollen.rest)
      zeichne(k, q.jeep)
      if (wegFrei(k, ziel)) return abheben(ziel, rollen.rest, rollen.v, jetzt, null, da)
      // Steht sie am Rand des Gezeichneten, wird der Halt noch einmal angefordert
      if (frei < 1 && ++haengt % 8 === 0) zeichnen()
      id = requestAnimationFrame(schritt)
    }
    id = requestAnimationFrame(schritt)
  }
  /** Kamera dorthin, wo der Finger sie haben will. Rollt der vorige Wisch noch aus oder ist dort noch nichts gezeichnet, läuft der Rest des Weges
   *  weich nach: So schließt der nächste Wisch ohne Halt an, und nichts springt */
  const folgen = (finger: number) => {
    const q = zustand.current
    q.finger = finger
    if (!q.merkt) q.merkt = requestAnimationFrame((t) => { q.merkt = 0; q.gezeigt = { t, k: q.kamera } })
    const k = finger - (q.rest?.rest ?? 0)
    const [l, r] = platz(q.kamera)
    const darf = Math.max(q.kamera - Math.max(0, l), Math.min(q.kamera + Math.max(0, r), k))
    if (Math.abs(darf - k) > 0.5) {
      if (q.rest) q.rest.rest = finger - darf
      else { q.rest = new Rollen(finger - darf, 0); restRollen() }
    }
    zeichne(gehalten(darf), q.jeep)
  }
  const restRollen = () => {
    const q = zustand.current
    const r = q.rest
    let zuletzt = 0
    const schritt = (jetzt: number) => {
      if (!r || q.rest !== r) return
      r.schritt(zuletzt ? Math.min(64, jetzt - zuletzt) : 16, platz(q.kamera)[r.rest < 0 ? 0 : 1])
      zuletzt = jetzt
      if (r.da) q.rest = null
      folgen(q.finger)
      if (q.rest === r) requestAnimationFrame(schritt)
    }
    requestAnimationFrame(schritt)
  }

  const griffRef = zusatz?.griff
  useEffect(() => {
    if (!griffRef || !welt) return
    const q = zustand.current
    griffRef.current = {
      kamera: kameraStelle,
      zeige: (k) => (q.frei ? zeichne(k, q.jeep) : folgen(k)),
      beginne() { q.rest = null; q.ab?.(); zeichner.stoppen(true); q.frei = true; q.faehrt = true; setFaehrt(true) },
      ruht(ja) { q.faehrt = !ja; setFaehrt(!ja) },
      ende() { q.rest = null; wischen(false); q.frei = false; q.faehrt = false; zeichne(xHalt(welt, q.blick), q.jeep); setFaehrt(false); zeichner.stoppen(false) },
      fenster: (von, bis) => zeichner.setze(([a, b]) => (a === von && b === bis ? [a, b] : [von, bis])),
      vorzeichnen: (von, bis) => zeichner.wuensche([von, bis], [von, bis]),
      gezeichnet: () => zeichner.steht.current,
      bild: () => ({ s: welt.s, abstand: welt.abstand, breite: welt.breite, ziel: xHalt(welt, q.blick) }),
      wischbar: () => !q.frei && !q.sprung && (!q.faehrt || !!q.ab),
      fassen(richtung) {
        // Läuft noch eine Fahrt, übernimmt der Finger genau dort, wo sie gerade zu sehen ist, und ihr Rest läuft unter ihm weiter
        const lief = q.rollen
        const jetzt = q.flug?.stelle(performance.now())
        q.ab?.()
        q.fertig = null
        q.rest = lief ? (jetzt ? new Rollen(jetzt.rest, jetzt.v) : lief.rollen) : null
        q.finger = lief ? q.kamera + q.rest!.rest : q.kamera
        wischen(true)
        q.frei = false
        q.faehrt = true
        zeichner.wischt(true)
        if (lief) restRollen()
        // Der nächste Halt ist fast immer schon da. Sonst eilt er jetzt, nicht erst beim Loslassen
        const [k, halt] = [q.kamera / welt.abstand, q.blick]
        const ende = Math.min(0, linksRuf?.() ?? 0) / welt.abstand
        const bis = richtung > 0 ? Math.min(letzter, Math.max(k, halt + 1)) : Math.max(ende, Math.min(k, halt - 1))
        const eilig: [number, number] = richtung > 0 ? [k, Math.max(k, bis)] : [Math.min(k, bis), k]
        zeichner.wuensche(eilig, eilig)
        return q.finger
      },
      gleite(ziel, v, halt, fertig) {
        if (halt !== undefined) q.blick = halt
        q.frei = false
        gleiten(ziel, v, () => {
          // Neben dem Halt stehen bleiben (am Stau vor dem ersten Halt): Die Kamera gehört ihm dann nicht
          if (Math.abs(ziel - xHalt(welt, q.blick)) > 1) q.frei = true
          fertig?.()
        })
      },
    }
  })

  // Blättern: Die Kamera gleitet zum Nachbarhalt, der Jeepney bleibt stehen. Weiter weg wird weich umgeblendet.
  useEffect(() => {
    const q = zustand.current
    if (!welt || blick === q.blick || position !== q.halt) return
    const nah = Math.abs(blick - q.kamera / welt.abstand) < 2.3
    q.blick = blick
    q.rest = null
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !nah) {
      q.ab?.()
      q.frei = false
      q.sprung = true
      zeichner.wuensche([blick, blick], [blick, blick])
      setNeu((n) => n + 1)
      return
    }
    q.frei = false
    gleiten(xHalt(welt, blick), 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blick, welt])
  // Andere Größe mitten in der Fahrt: Sie steht dann gleich am Ziel, und der neue Halt muss trotzdem gemeldet werden
  useEffect(() => () => {
    const q = zustand.current
    const { fertig } = q
    q.rest = q.fertig = null
    q.ab?.()
    wischen(false)
    if (fertig) window.setTimeout(fertig)
  }, [welt])

  /** Eine Fahrt des Jeepneys mit Wippen, Rucklern, Rauch und Nachfedern. Gibt zurück, wie man sie abbricht. */
  const fahre = ({ kamera: [k0, k1], jeep: [j0, j1], art, fertig }: { kamera: [number, number]; jeep: [number, number]; art?: 'ankunft' | 'abfahrt'; fertig?: () => void }) => {
    const q = zustand.current
    const strecke = j1 - j0
    const [an, br] = art === 'ankunft' ? [0, 0.62] : art === 'abfahrt' ? [0.7, 0] : [ANFAHREN, BREMSEN]
    const flaeche = 1 - an / 2 - br / 2
    const anlassen = art === 'ankunft' ? 0 : 550
    const dauer = art ? 1500 + strecke * 1.9 : 2900 + Math.abs(strecke) * 1.4
    const ausrollen = art === 'abfahrt' ? 0 : 900
    const ende = anlassen + dauer
    const g = jeepEbene.current
    const rauch = abgas.current!
    g?.classList.add('faehrt')
    q.faehrt = true
    setFaehrt(true)
    let [angekommen, id, zuletzt, ausstoss, vornAlt, hintenAlt, t0] = [false, 0, 0, 0, NaN, NaN, 0]
    const stoesse: { t: number; vorn: boolean }[] = []
    const buckel = (x: number) => Math.floor((x - 37) / 150)
    const stoss = (tau: number) => (tau < 0 ? 0 : Math.exp(-tau / 110) * Math.sin((Math.PI * tau) / 130))
    const schritt = (jetzt: number) => {
      t0 ||= jetzt
      const t = jetzt - t0
      const dt = zuletzt ? Math.min(0.05, (t - zuletzt) / 1000) : 0
      if (zuletzt) bildAbstand(t - zuletzt)
      zuletzt = t
      const p = Math.min(1, Math.max(0, (t - anlassen) / dauer))
      const [weg, tempo, beschl] = fahrprofil(p, an, br)
      const jeep = j0 + strecke * weg
      const kamera = k0 + (k1 - k0) * (weg * 0.75 + sanft(p) * 0.25)
      const motor = stufe(0, 120, t) * (1 - stufe(ende, ende + 1 + ausrollen * 0.6, t))
      let huepf = -(motor * (0.32 + 0.6 * tempo)) * (0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 190))
      huepf -= (anlassen ? Math.sin(Math.PI * Math.min(1, t / anlassen)) : 0) * 0.55 * (0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 110)) + 0.9 * stoss(t - anlassen)
      let neigung = -beschl * 0.9 + Math.sin((2 * Math.PI * t) / 380) * 0.22 * tempo - 1.3 * stoss(t - anlassen)
      const nach = t - ende
      if (nach > 0) neigung += 1.1 * Math.exp(-nach / 230) * Math.sin((2 * Math.PI * nach) / 420)
      const [vornX, hintenX] = [jeep + RAD_VORN * JEEP_GROESSE, jeep + RAD_HINTEN * JEEP_GROESSE]
      if (!Number.isNaN(vornAlt) && buckel(vornX) !== buckel(vornAlt)) stoesse.push({ t, vorn: true })
      if (!Number.isNaN(hintenAlt) && buckel(hintenX) !== buckel(hintenAlt)) stoesse.push({ t, vorn: false })
      vornAlt = vornX
      hintenAlt = hintenX
      for (const st of stoesse) {
        const k = stoss(t - st.t) * (0.4 + 0.6 * tempo)
        neigung += (st.vorn ? -0.9 : 0.9) * k
        huepf -= 1.1 * k
      }
      const [rate, dichte] = anlassen && t < 160 ? [14, 0.7] : anlassen && t >= anlassen - 40 && t < anlassen + 260 ? [22, 1] : p > 0 && p < 1 ? [2.5 + 9 * Math.max(0, beschl) + 2.5 * tempo, 0.25 + 0.6 * Math.max(0, beschl)] : [0, 0.3]
      ausstoss += rate * dt
      while (ausstoss >= 1) {
        ausstoss -= 1
        rauch.ausstossen(jeep - 104 * JEEP_GROESSE, JEEP_Y + (huepf - 14) * JEEP_GROESSE, (tempo * strecke) / (dauer / 1000) / flaeche, dichte)
      }
      zeichne(kamera, jeep, { neigung, huepf })
      if (t >= ende && !angekommen) { angekommen = true; fertig?.() }
      if (t < ende + ausrollen) id = requestAnimationFrame(schritt)
      else {
        g?.classList.remove('faehrt')
        bewegungVorbei()
        q.faehrt = false
        if (art) q.ab = null
        zeichne(k1, j1)
        setFaehrt(false)
      }
    }
    id = requestAnimationFrame(schritt)
    return () => {
      cancelAnimationFrame(id)
      g?.classList.remove('faehrt')
      q.faehrt = false
      if (art) q.ab = null
      else q.unterbrochen = !angekommen
      setFaehrt(false)
    }
  }

  useEffect(() => {
    if (!welt) return
    const q = zustand.current
    if (position === q.halt) {
      // Größe mitten in der Fahrt geändert: gleich am Ziel stehen, sonst wartet die App ewig auf die Ankunft
      if (q.unterbrochen) onAngekommen?.()
      q.unterbrochen = false
      return
    }
    q.rest = null
    q.ab?.()
    q.sprung = false
    const vonHalt = q.halt
    q.halt = position
    q.blick = position
    q.unterbrochen = false
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(position - vonHalt) !== 1) {
      const x = xHalt(welt, position)
      zeichne(x, x + JEEP_DX)
      setNeu((n) => n + 1)
      onAngekommen?.()
      return
    }
    const [k0, k1] = [xHalt(welt, vonHalt), xHalt(welt, position)]
    return fahre({ kamera: [k0, k1], jeep: [k0 + JEEP_DX, k1 + JEEP_DX], fertig: onAngekommen })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [position, welt])

  // Ankunft von einer anderen Linie und Abfahrt dorthin: Die Kamera bleibt stehen, der Jeepney fährt herein oder hinaus
  useEffect(() => {
    const q = zustand.current
    if (!welt || !bereit || q.amZiel || (jeepney !== 'ankunft' && jeepney !== 'abfahrt')) return
    q.ab?.()
    const k = xHalt(welt, position)
    const fertig = () => { q.amZiel = true; onAngekommen?.() }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fertig()
      setNeu((n) => n + 1)
      return
    }
    const halt = fahre({ kamera: [k, k], jeep: jeepney === 'ankunft' ? [k - draussen(welt), k + JEEP_DX] : [k + JEEP_DX, k + draussen(welt)], art: jeepney, fertig })
    // Ist er da, federt er noch nach, auch wenn die Startseite schon weiter ist
    q.ab = halt
    return () => { if (!q.amZiel) halt() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jeepney, welt, bereit])

  // Tiefe Sonne: lange Schatten (morgens und abends, nicht wenn sie schon weg ist)
  const tief = licht.mond > 0.3 ? 0 : Math.min(1, Math.max(0, (0.62 - licht.hoehe) / 0.4)) * (1 - Math.max(0, licht.lampen - 0.45) / 0.45)
  // An den Abendorten sind auch die Wolken warm
  const amAbend = licht.lampen < 0.3 && licht.mond < 0.5 && stationen.some((o, k) => o.abend && Math.abs(k - ort) < 0.6)
  const wo = amAbend ? ABEND : licht
  const oberkante = RAND_OBEN_PX + (Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sicher-oben')) || 0)
  // Der Dunst der Tageszeit liegt auch über Himmel und Sonne
  const dunst = (c: string) => mische(mische(c, licht.hauch, licht.dunst), licht.hauch, licht.dunst * 0.5)
  // Farbe der sichtbaren Oberkante für die Fläche dahinter (Uhrleiste, Dehnen am Rand)
  const oberfarbe = (l: typeof licht) => {
    if (!welt) return ''
    const horizont = (HORIZONT - welt.oben) * welt.s + RAND_OBEN_PX
    const { oben } = gestirn(l, horizont, 1, welt.s)
    return mische(l.himmel[0], l.himmel[1], Math.min(1, Math.max(0, (RAND_OBEN_PX - oben) / (horizont - oben) / 0.42)))
  }
  const rand = welt && dunst(oberfarbe(wo))
  const flach = (l: typeof licht) => (IM_TAB ? { bis: RAND_OBEN_PX, farbe: oberfarbe(l) } : undefined)
  useEffect(() => {
    if (rand && still === undefined) himmelsrand(rand)
  }, [rand, still])
  /** Wo Sonne oder Mond dieser Szene stehen: Dorthin wandert die Sonne aus Intro und Ladebild */
  const landeplatz = (): Landeplatz | null => {
    const el = rahmen.current?.getBoundingClientRect()
    if (!el || !welt) return null
    const horizont = (HORIZONT - welt.oben) * welt.s + RAND_OBEN_PX
    const g = gestirn(wo, horizont, welt.breite * welt.s + 2 * RAND_SEITE_PX, welt.s, oberkante)
    return { x: el.left + g.x, y: el.top + g.y, r: g.r, farbe: dunst(wo.sonne), mond: wo.mond > 0.5, himmel: [dunst(wo.himmel[0]), dunst(wo.himmel[1]), dunst(wo.himmel[2]), dunst(wo.himmel[3])], oben: el.top + g.oben, horizont: el.top + horizont }
  }
  // Dem Intro sagen, dass die Szene steht und wo ihre Sonne ist
  useEffect(() => {
    if (!bereit || !welt || still !== undefined) return
    const id = requestAnimationFrame(() => buehneMelden({
      landeplatz,
      auftauchen(ganz) {
        // Etwas kürzer als die Reise der Sonne: Die Ebenen starten erst auf Zuruf und sollen trotzdem vor ihr stehen
        const dauer = ganz * 0.9
        // Strand und Vordergrund stehen von Anfang an: Safari malt sie beim Verschieben neu, dann klafft unter der Straße kurz eine Lücke
        const steigen = (el: Element | null | undefined, f: number) => el ? [el.animate([{ translate: `0 ${Math.round(14 + f * 52)}px` }, { translate: '0 0' }], { duration: dauer * 0.8, delay: dauer * 0.2, fill: 'backwards', easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' })] : []
        // Nachts gehen die Lichter erst an, wenn der Mond fast angekommen ist
        const lichter = [...(rahmen.current?.querySelectorAll('.neu-lichter') ?? [])].map((el) => el.animate([{ opacity: 0 }, {}], { duration: dauer * 0.42, delay: dauer * 0.56, fill: 'backwards', easing: 'ease-in' }))
        return [...[...ebenen.current].flatMap(([name, [el, f]]) => (name === 'himmel' || name === 'strand' || name === 'vorn' ? [] : steigen(el, Math.min(1.2, f)))), ...steigen(jeepEbene.current, 1), ...steigen(jeepLicht.current, 1), ...lichter]
      },
    }))
    return () => { cancelAnimationFrame(id); buehneMelden(null) }
  })
  const js = welt ? JEEP_GROESSE * welt.s : 1
  // Nachts liegen die Töne eng beieinander, sonst wirken die Ballen wie Seifenblasen
  const eng = licht.mond > 0.5 ? 0.62 : 0
  const stil = {
    '--bild': licht.bild.every((v, i) => Math.abs(v - [1, 1, 0][i]) < 0.02) ? 'none' : `brightness(${licht.bild[0].toFixed(2)}) saturate(${licht.bild[1].toFixed(2)}) sepia(${licht.bild[2].toFixed(2)})`,
    // Berge und Kanlaon: nachts dunkles Blaugrün statt Grau
    '--bild-fern': licht.mond > 0.02 ? `brightness(${(licht.bild[0] * (1 - 0.06 * licht.mond)).toFixed(2)}) saturate(${(licht.bild[1] + 1.1 * licht.mond).toFixed(2)}) sepia(${(licht.bild[2] * (1 - licht.mond)).toFixed(2)}) hue-rotate(${(14 * licht.mond).toFixed(0)}deg)` : 'var(--bild)',
    '--lampen': licht.lampen.toFixed(2),
    '--glut': (licht.mond > 0.5 ? 0 : Math.max(0, Math.min(1, (0.6 - licht.hoehe) / 0.45)) * 0.62).toFixed(2),
    '--tief': (Math.max(0, tief) * 0.24).toFixed(3),
    '--wolke-0': mische(wo.wolken[0], wo.himmel[1], 0.42),
    '--wolke-1': mische(wo.wolken[0], wo.wolken[1], eng * 0.6),
    '--wolke-2': wo.wolken[1],
    '--wolke-3': mische(wo.wolken[2], wo.wolken[1], eng),
    '--wolke-4': eng ? mische(wo.wolken[2], wo.wolken[1], eng * 0.7) : mische(wo.wolken[2], wo.sonne, 0.5),
  } as CSSProperties
  const zb: ZusatzBild | null = welt && zusatz ? { s: welt.s, oben: welt.oben - RAND_OBEN_PX / welt.s, abstand: welt.abstand, breite: welt.breite, nacht: licht.lampen > 0.7, spaet, stationen, linie, fenster, kamera: kameraJetzt, neu } : null
  // Nur die Tafel mit dem Ortsnamen bleibt nachts etwas heller, damit sie lesbar ist
  const hell = `brightness(${(1 - (1 - licht.bild[0]) * 0.5).toFixed(2)})`
  return (
    <Aufbau.Provider value={!bereit}><Spaet.Provider value={spaet}><Tagesphase.Provider value={phaseUm(zeit ?? uhr, spaet)}>
    <div className="szene szene-neu" ref={ref} style={stil}>
      {welt && (
        <div ref={rahmen} className={`neu-rahmen ${stationen.some((o) => o.abend) ? 'neu-mit-abend ' : ''}${amAbend ? 'abend-an ' : ''}${nacht || still !== undefined ? '' : 'neu-lebt'}${still !== undefined ? '' : ' neu-boote'}`} style={{ top: -RAND_OBEN_PX, left: -RAND_SEITE_PX, right: -RAND_SEITE_PX }}>
          <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><defs><linearGradient id="neu-raum" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#d9923a" /><stop offset="0.45" stopColor="#b97428" stopOpacity="0.8" /><stop offset="1" stopColor="#8f5518" stopOpacity="0.55" /></linearGradient><radialGradient id="neu-schein"><stop offset="0" stopColor="#e8a548" stopOpacity="0.8" /><stop offset="0.4" stopColor="#c67f2c" stopOpacity="0.3" /><stop offset="1" stopColor="#a8621c" stopOpacity="0" /></radialGradient><linearGradient id="neu-kegel"><stop offset="0" stopColor="#ffe3a0" stopOpacity="0.55" /><stop offset="1" stopColor="#ffe3a0" stopOpacity="0" /></linearGradient></defs></svg>
          <Himmel l={licht} horizont={(HORIZONT - welt.oben) * welt.s + RAND_OBEN_PX} b={welt.breite * welt.s + 2 * RAND_SEITE_PX} s={welt.s} rand={oberkante} flach={flach(licht)} />
          {/* Besondere Orte zeigen tagsüber schon den Sonnenuntergang */}
          <div className={`neu-abend ${amAbend ? 'an' : ''}`}>{stationen.some((o) => o.abend) && <Himmel name="abend" l={ABEND} horizont={(HORIZONT - welt.oben) * welt.s + RAND_OBEN_PX} b={welt.breite * welt.s + 2 * RAND_SEITE_PX} s={welt.s} rand={oberkante} flach={flach(ABEND)} />}</div>
          <Kulisse welt={welt} fenster={fenster} anmelden={anmelden} fernsicht={fernsicht} weite={weite} teil="hinten" key={`h${spaet}`} nacht={nacht} still={still !== undefined} tief={tief > 0.04} />
          <div className={`neu-hauch neu-abend ${amAbend ? 'an' : ''}`} style={{ background: 'linear-gradient(rgb(240 150 80 / 0.1), rgb(226 120 60 / 0.2))' }} />
          <Schilder key={`s${spaet}`} teil="haus" nacht={nacht} welt={welt} halte={halte} fenster={fenster} anmelden={anmelden} onHalt={onHalt} />
          {/* Alles, was fährt und geht: vor Häusern, Gehweg und Schildern, hinter dem Jeepney und dem Ufer */}
          <div ref={anmelden('verkehr', 1)} className="neu-ebene">
            {zb && zusatz?.verkehr ? bereit && zusatz.verkehr(zb) : still === undefined && bereit && <Verkehr stationen={stationen} linie={landschaftVon(linie)} abstand={welt.abstand} halb={welt.breite / 2} s={welt.s} oben={welt.oben - RAND_OBEN_PX / welt.s} nacht={licht.lampen > 0.7} kamera={kameraJetzt} neu={neu} />}
          </div>
          {zb && zusatz?.hinten && <div ref={anmelden('stau', 1)} className="neu-ebene"><Naehe welt={welt} x={xHalt(welt, position)} />{bereit && zusatz.hinten(zb)}</div>}
          <svg ref={rauchBild} className="neu-ebene" style={{ left: RAND_SEITE_PX, top: RAND_OBEN_PX, overflow: 'visible' }} width={welt.breite * welt.s} height={welt.hoehePx} viewBox={`0 0 ${welt.breite} ${welt.hoehePx / welt.s}`} aria-hidden="true">
            <g ref={rauchKamera}><AbgasWolken ref={rauchRef} /></g>
          </svg>
          {jeepney !== 'weg' && <svg ref={jeepEbene} className="neu-ebene jeep" style={{ filter: 'var(--bild)' }} width={240 * js} height={134 * js} viewBox="-125 -126 240 134" aria-hidden="true">
            <Jeepney route={(halte[0]?.schild ?? '').toUpperCase()} />
          </svg>}
          {zb && zusatz?.davor && <div ref={anmelden('davor', 1)} className="neu-ebene"><Naehe welt={welt} x={xHalt(welt, position)} />{bereit && zusatz.davor(zb)}</div>}
          {/* Dunst der Tageszeit liegt über Häusern, Verkehr und Jeepney gleich; erst darüber kommen seine Lampen */}
          {licht.dunst > 0.004 && <div className="neu-hauch" style={{ background: licht.hauch, opacity: licht.dunst }} />}
          {nacht && jeepney !== 'weg' && <svg ref={jeepLicht} className="neu-ebene jeep neu-lichter" style={{ opacity: licht.lampen }} width={240 * js} height={134 * js} viewBox="-125 -126 240 134" aria-hidden="true"><JeepLicht /></svg>}
          {zb && zusatz?.lichter && <div ref={anmelden('stau-lichter', 1)} className="neu-ebene neu-lichter"><Naehe welt={welt} x={xHalt(welt, position)} />{bereit && zusatz.lichter(zb)}</div>}
          <div style={{ filter: hell }}><Schilder teil="tafel" nacht={nacht} welt={welt} halte={halte} fenster={fenster} anmelden={anmelden} onHalt={onHalt} /></div>
          <Kulisse welt={welt} fenster={fenster} anmelden={anmelden} teil="vorn" key={`v${spaet}`} nacht={nacht} still={still !== undefined} />
          {/* Abendorte: Auch Strand und Meer bekommen das warme Licht des Himmels */}
          <div className={`neu-hauch neu-abend neu-abendmeer ${amAbend ? 'an' : ''}`} style={{ top: (GEHWEG - welt.oben) * welt.s + RAND_OBEN_PX }} />
          {licht.dunst > 0.004 && <div className="neu-hauch" style={{ background: licht.hauch, opacity: licht.dunst * 0.5 }} />}
          {zb && zusatz?.vorn && <div ref={anmelden('stau-vorn', 1)} className="neu-ebene">{bereit && zusatz.vorn(zb)}</div>}
        </div>
      )}
      <Laden weg={bereit} onEinfach={onEinfach} ziel={landeplatz} />
    </div>
    </Tagesphase.Provider></Spaet.Provider></Aufbau.Provider>
  )
}
