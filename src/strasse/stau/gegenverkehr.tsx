// Neu geordneter Verkehr: Rechtsverkehr. Auf der hinteren Spur fährt nur der Gegenverkehr, von rechts nach links. Die vordere
// Spur gehört dem Jeepney und allem, was hinter ihm wartet. Alle auf der hinteren Spur sind gleich schnell, nur Fahrräder
// fahren langsamer ganz am Rand. Der Polizist kann den Gegenverkehr anhalten (`griff.halt`).
import { memo, useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { N, P } from '../farben'
import { Li, zufall } from '../bauten/teile'
import { landschaftVon } from '../neu/stationen'
import type { ZusatzBild } from '../neu/anschluss'
import { doest, gemach, ruht, verkehrFrei, verkehrszeit } from '../neu/puls'
import { stufe } from '../neu/zaeh'
import { Fahrend } from '../neu/fahrend'
import { Mensch } from '../neu/natur'
import { GEHWEG, FAHRBAHN } from '../neu/strasse'
import { FAHRZEUG_GROESSE, FahrradFahrt, Krad, Tricycle, tricycleArt } from '../neu/tricycle'
import { SPUR_GEGEN, type Aufstellung } from './anordnung'
import { AndererJeep } from './jeeps'
import { Auto, Bus, Eiswagen, Gespiegelt, Kleinlaster, Melonen, Pickup, Rohrlaster, Saecke, Van } from './wagen'

type Fahrzeug = 'auto' | 'kombi' | 'van' | 'pickup' | 'laster' | 'rohr' | 'bus' | 'eis' | 'jeep' | 'tri' | 'motor' | 'rad'
type Art = Fahrzeug | 'geher' | 'vogel'
interface Teilnehmer { id: number; art: Art; rechts: boolean; x0: number; v: number; /** gewöhnliches Tempo und jetziger Anteil davon */ v0: number; rate: number; y: number; t0: number; saat: number; prov: number }

/** halbe Länge, Höhe, Scheinwerfer [x, y] in Fahrtrichtung */
const MASS: Record<Art, [number, number, [number, number]?]> = {
  auto: [40, 39, [39, -16]], kombi: [40, 52, [39, -16]], van: [45, 62, [44, -18]], pickup: [46, 46, [45, -19]], laster: [54, 58, [52, -21]], rohr: [74, 68, [70, -20]], bus: [77, 79, [74, -17]], eis: [42, 68, [37, -17]], jeep: [63, 70, [59, -23]],
  tri: [31, 44, [22, -18]], motor: [20, 36, [15, -17]], rad: [18, 34], geher: [11, 32], vogel: [30, 30],
}
/** Wie oft was fährt: in der Stadt mehr Autos, auf dem Land mehr Tricycles und Laster */
const STADT: [Fahrzeug, number][] = [['auto', 20], ['kombi', 14], ['van', 11], ['jeep', 13], ['tri', 14], ['motor', 11], ['pickup', 5], ['bus', 4], ['laster', 4], ['eis', 2], ['rad', 2]]
const LAND: [Fahrzeug, number][] = [['tri', 30], ['motor', 15], ['laster', 13], ['pickup', 12], ['rohr', 9], ['jeep', 7], ['rad', 7], ['auto', 3], ['kombi', 2], ['bus', 2]]
/** Neben einem Stau fährt nichts Auffälliges, das dort schon steht */
const SCHLICHT = new Set<Fahrzeug>(['eis', 'bus', 'rohr'])
const TEMPO = 54
const jetzt = verkehrszeit
const ort = (q: Teilnehmer, t = jetzt()) => q.x0 + (q.rechts ? 1 : -1) * q.v * (t - q.t0)
const istWagen = (q: Teilnehmer) => q.art !== 'geher' && q.art !== 'vogel'

const HEMD = [P.rot.licht, P.ocker.licht, P.petrol.licht, P.blau.licht, N.weiss]
const HOSE = [P.blau.schatten, P.holz.schatten, P.petrol.schatten]
const FARBE = [P.rot.grund, P.blau.grund, P.petrol.grund, P.gruen.schatten, P.terra.grund]

/** Ein fahrendes Fahrzeug, Blick nach rechts */
function Bild({ art, saat, linie, prov }: { art: Fahrzeug; saat: number; linie: number; prov: number }) {
  const g = FAHRZEUG_GROESSE
  if (art === 'auto' || art === 'kombi') return <Auto saat={saat} kombi={art === 'kombi'} dach={saat % 3 !== 0} />
  if (art === 'van') return <Van saat={saat} dach={saat % 3 !== 0} />
  if (art === 'pickup') return <Pickup saat={saat}>{saat % 3 === 0 ? <g transform="translate(-43 -17)"><Melonen /></g> : saat % 3 === 1 ? <g transform="translate(-42 -17)"><Saecke n={7} breit={9} /></g> : null}</Pickup>
  if (art === 'laster') return <Kleinlaster saat={saat} plane={saat % 2 ? [P.creme.schatten, P.petrol.grund, P.terra.grund][saat % 3] : undefined}>{saat % 2 ? null : <g transform="translate(-51 -21)"><Saecke n={7} breit={14} /></g>}</Kleinlaster>
  if (art === 'rohr') return <Rohrlaster saat={saat} />
  if (art === 'bus') return <Bus saat={saat} dach={saat % 2 === 0} />
  if (art === 'eis') return <Eiswagen saat={saat} />
  if (art === 'jeep') return <AndererJeep saat={saat} dach />
  if (art === 'tri') return <g transform={`scale(${g})`}><Tricycle art={tricycleArt(linie, saat, prov)} saat={saat} gast={zufall(saat * 1.7) < 0.85} links /></g>
  if (art === 'motor') return <g transform={`scale(${g})`}><path d="M-22 0.600q20 -2.400 44 0l-6 2.600h-32z" fill="#2c3a3a" opacity="0.26" /><Krad f={FARBE[saat % 5]} saat={saat} hut={prov > 0.5 && saat % 2 === 0} /></g>
  return <g transform={`scale(${g})`}><FahrradFahrt f={FARBE[(saat + 2) % 5]} saat={saat} /></g>
}

const Teil = memo(function Teil({ q, s, oben, nacht, linie }: { q: Teilnehmer; s: number; oben: number; nacht: boolean; linie: number }) {
  const [start] = useState(() => ort(q))
  const [halb, h, licht] = MASS[q.art]
  const b = halb * 2 + 8
  const weg = 6000
  const radius = q.art === 'tri' || q.art === 'motor' ? 5.5 : q.art === 'rad' ? 5.6 : 7.5
  const stil = { left: (start - b / 2) * s, top: (q.y - h - oben) * s, zIndex: Math.round(q.y + 400), '--an': `${(q.rechts ? 1 : -1) * weg * s}px`, '--dauer': `${weg / q.v}s`, '--rad': `${((2 * Math.PI * radius) / q.v).toFixed(2)}s` } as CSSProperties
  let bild: ReactNode
  if (q.art === 'vogel') bild = <>{[[0, -12], [14, -18], [20, -8]].map(([a, c], i) => <g key={i} transform={`translate(${a - 10} ${c})`}><g className="fluegel" style={{ animationDelay: `${-i * 0.4}s` }}><Li d="M-6 -2.6q3.4 -1.6 6 1.8q2.6 -3.4 6 -1.8" f={N.dunkel} b={1.3} rund o={0.62} /></g></g>)}</>
  else if (q.art === 'geher') {
    const p = { hemd: HEMD[q.saat % 5], hose: HOSE[q.saat % 3], haar: (['lang', 'kappe', 'zopf', 'kurz', 'hut'] as const)[(q.saat * 3) % 5], last: ([undefined, 'tasche', undefined, 'schirm', 'korb'] as const)[(q.saat * 7) % 5], saat: q.saat }
    bild = <g transform={q.rechts ? undefined : 'scale(-1 1)'}><g className="schritt-a"><Mensch {...p} pose="geht" /></g><g className="schritt-b"><Mensch {...p} /></g></g>
  } else if (q.art === 'tri') bild = <Bild art={q.art} saat={q.saat} linie={linie} prov={q.prov} /> // dreht sich mit `links` selbst um
  else bild = <Gespiegelt.Provider value><g transform="scale(-1 1)"><Bild art={q.art} saat={q.saat} linie={linie} prov={q.prov} /></g></Gespiegelt.Provider>
  const mass = { width: b * s, height: (h + 4) * s, viewBox: `${-b / 2} ${-h} ${b} ${h + 4}` }
  return <>
    <Fahrend id={q.id} art={q.art} stil={stil} mass={mass}>{bild}</Fahrend>
    {nacht && licht && <svg className="neu-leben quer neu-lichter" data-verkehr={q.id} style={stil} {...mass} aria-hidden="true"><g transform="scale(-1 1)"><path d={`M${licht[0]} ${licht[1] - 1}L${licht[0] + 48} ${licht[1] - 9}V${licht[1] + 15}L${licht[0]} ${licht[1] + 2}z`} fill="url(#neu-kegel)" /><circle cx={licht[0]} cy={licht[1]} r="7" fill="url(#neu-schein)" /><circle cx={-halb + 2} cy={licht[1]} r="5" fill="#c8402e" opacity="0.4" /></g></svg>}
  </>
})

export interface VerkehrsGriff {
  /** Gegenverkehr rechts von `x` hält dort an, alles bis `raeumen` macht zügig Platz. Gibt zurück, nach wie vielen Sekunden frei ist */
  halt: (x: number, raeumen: number) => number
  weiter: () => void
  /** Vor einer Kamerafahrt: auf der ganzen Strecke ist schon jemand unterwegs */
  fuellen: (von: number, bis: number) => void
}
export function Gegenverkehr({ b, griff, auf }: { b: ZusatzBild; griff?: RefObject<VerkehrsGriff | null>; auf?: Aufstellung }) {
  const { stationen, linie, abstand, s, oben, nacht, kamera, neu } = b
  const halb = b.breite / 2
  const [liste, setListe] = useState<Teilnehmer[]>([])
  const wurzel = useRef<HTMLDivElement>(null)
  const alles = useRef<Teilnehmer[]>([])
  const [zaehler, naechstes, zuletzt, strecke, gesperrt] = [useRef(0), useRef(0), useRef<Art>('geher'), useRef<[number, number] | null>(null), useRef<{ warten: number[]; tempo: Teilnehmer[]; steht: Map<Teilnehmer, number> } | null>(null)]
  const stau = useRef(auf)
  useEffect(() => { stau.current = auf })
  const laeufe = (q: Teilnehmer) => [...(wurzel.current?.querySelectorAll<HTMLElement>(`[data-verkehr="${q.id}"]`) ?? [])].flatMap((el) => el.getAnimations({ subtree: true }))
  const tempo = (q: Teilnehmer, rate: number) => {
    if (q.rate === rate) return
    q.x0 = ort(q); q.t0 = jetzt(); q.v = q.v0 * rate; q.rate = rate
    laeufe(q).forEach((a) => a.updatePlaybackRate(rate))
  }
  /** Neben dem Stau wird es zäh: Wer an einem Festsitzenden auf der Gegenspur vorbeimuss, bremst, weicht aus und quetscht sich durch. Dahinter staut es sich kurz */
  const zaeh = () => {
    if (ruht()) return
    // Wird es ruhig, bleiben auch die Leute stehen
    for (const q of alles.current) if (q.art === 'geher') tempo(q, gemach())
    const q0 = stau.current
    if (gesperrt.current) return
    const engen = q0?.fueller.filter((f) => f.lage === 'gegen') ?? []
    let vor = -Infinity
    for (const q of alles.current.filter((e) => istWagen(e) && !e.rechts && e.art !== 'rad').sort((c, d) => ort(c) - ort(d))) {
      const [x, halbe] = [ort(q), MASS[q.art][0]]
      const eng = engen.some((f) => x - halbe < f.x + f.r + 46 && x + halbe > f.x + f.l - 8)
      const neben = !!q0 && q0.stufe >= 3 && x - halbe < q0.ende + q0.laenge && x + halbe > q0.ende
      const luecke = x - halbe - vor
      tempo(q, luecke < 24 ? 0 : luecke < 60 && (eng || neben) ? 0.350 : eng ? 0.400 : neben ? 0.700 : 1)
      wurzel.current?.querySelectorAll<HTMLElement>(`[data-verkehr="${q.id}"]`).forEach((el) => { el.style.translate = eng ? `0 ${-8.500 * s}px` : '' })
      vor = x + halbe
    }
  }
  const provBei = (x: number) => stationen[Math.max(0, Math.min(stationen.length - 1, Math.round(x / abstand)))].prov
  const w = () => Math.random()
  const mach = (art: Art, x0: number, rechts = false): Teilnehmer => { const q: Teilnehmer = {
    id: ++zaehler.current, art, rechts, x0, t0: jetzt(), saat: 1 + Math.floor(w() * 400), prov: provBei(x0),
    v: 0, v0: art === 'rad' ? 26 : art === 'geher' ? 8.5 + w() * 3 : art === 'vogel' ? 15 : TEMPO, rate: 1,
    y: art === 'vogel' ? -228 - w() * 40 : art === 'geher' ? GEHWEG + 7 + w() * 0.9 : art === 'rad' ? FAHRBAHN + 5 : SPUR_GEGEN,
  }; q.v = q.v0; return q }
  const fahrzeug = (x: number): Fahrzeug => {
    for (let i = 0; ; i++) {
      const tabelle = (w() < provBei(x) ? LAND : STADT).filter(([a]) => !stau.current?.plaetze.length || !SCHLICHT.has(a))
      let r = w() * tabelle.reduce((n, [, a]) => n + a, 0)
      const art = tabelle.find(([, a]) => (r -= a) < 0)?.[0] ?? 'auto'
      if (art !== zuletzt.current || i > 4) { zuletzt.current = art; return art }
    }
  }
  const frei = (x: number, halbe: number, l: Teilnehmer[]) => l.every((q) => !istWagen(q) || Math.abs(ort(q) - x) > halbe + MASS[q.art][0] + 34)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const kam = kamera()
    if (!alles.current.some((q) => Math.abs(ort(q) - kam) < halb)) {
      const l: Teilnehmer[] = [mach('vogel', kam - halb * w(), true), mach(fahrzeug(kam), kam + halb * (0.5 + w() * 0.4))]
      for (let i = 0; i < (nacht ? 1 : 3); i++) l.push(mach('geher', kam + (w() * 2 - 1) * halb * 1.2, w() < 0.5))
      alles.current = [...alles.current, ...l]
    }
    const schau = () => {
      if (ruht()) return
      const [k, t] = [kamera(), jetzt()]
      if (doest() && !strecke.current) return verkehrFrei(!alles.current.some((q) => q.art !== 'geher' && Math.abs(ort(q, t) - k) < halb + 90))
      const [von, bis] = strecke.current ?? [k, k]
      const weit = halb + 760
      if (!strecke.current && gesperrt.current) return
      let l = alles.current.filter((q) => { const x = ort(q, t); return x > von - weit && x < bis + weit })
      let anders = l.length !== alles.current.length
      const dazu = (q: Teilnehmer) => { l = [...l, q]; anders = true }
      const nah = l.filter((q) => istWagen(q) && Math.abs(ort(q, t) - k) < weit)
      if (!strecke.current && t > naechstes.current && nah.length < (stufe() >= 2 ? 1 : nacht ? 2 : 3)) {
        const art = fahrzeug(k)
        const x = k + halb + MASS[art][0] + 40
        if (frei(x, MASS[art][0], l)) { dazu(mach(art, x)); naechstes.current = t + 3.5 + w() * (nacht ? 14 : provBei(k) > 0.5 ? 8 : 5) }
      }
      if (l.filter((q) => q.art === 'geher').length < (nacht ? 2 : stufe() >= 2 ? 3 : 6)) { const seite = w() < 0.5 ? -1 : 1; dazu(mach('geher', k + seite * (halb + 40 + w() * 560), w() < 0.5)) }
      if (!nacht && !l.some((q) => q.art === 'vogel')) dazu(mach('vogel', k - halb - 60 - w() * 200, true))
      alles.current = l
      if (anders) setListe(l)
    }
    setListe(alles.current)
    schau()
    const id = setInterval(schau, 400)
    const zaehl = setInterval(zaeh, 200)
    return () => { clearInterval(id); clearInterval(zaehl) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stationen, linie, abstand, halb, nacht, kamera, neu])

  useImperativeHandle(griff, () => {
    return {
      halt(x, raeumen) {
        const g = { warten: [] as number[], tempo: [] as Teilnehmer[], steht: new Map<Teilnehmer, number>() }
        gesperrt.current = g
        let dauer = 0
        // von links nach rechts: Wer noch nicht an der Linie ist, stellt sich hinten an
        let linieX = x
        for (const q of alles.current.filter((e) => istWagen(e) && !e.rechts).sort((a, c) => ort(a) - ort(c))) {
          const halbe = MASS[q.art][0]
          const hier = ort(q)
          if (hier - halbe < x && linieX === x) {
            if (hier + halbe > raeumen) {
              const schnell = q.art === 'rad' ? 5 : 3.2
              tempo(q, schnell)
              dauer = Math.max(dauer, (hier + halbe - raeumen) / q.v)
            }
            continue
          }
          tempo(q, 1)
          const ziel = linieX + halbe
          linieX = ziel + halbe + 14
          g.warten.push(window.setTimeout(() => { laeufe(q).forEach((a) => a.updatePlaybackRate(0)); g.steht.set(q, ort(q)) }, Math.max(0, (hier - ziel) / q.v) * 1000))
        }
        return dauer
      },
      weiter() {
        const g = gesperrt.current
        if (!g) return
        g.warten.forEach(clearTimeout)
        for (const [q, x] of g.steht) { q.x0 = x; q.t0 = jetzt(); laeufe(q).forEach((a) => a.updatePlaybackRate(q.rate)) }
        gesperrt.current = null
      },
      fuellen(von, bis) {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
        strecke.current = [von, bis]
        const l = [...alles.current]
        for (let x = von - halb * 0.4; x < bis + halb + 200; x += 230 + w() * 130) { const art = fahrzeug(x); if (frei(x, MASS[art][0], l)) l.push(mach(art, x)) }
        for (let x = von - halb; x < bis + halb; x += 130 + w() * 120) l.push(mach('geher', x, w() < 0.5))
        alles.current = l
        setListe(l)
        // Danach gilt wieder das gewöhnliche Bild rund um die Kamera
        window.setTimeout(() => { strecke.current = null }, 9000)
      },
    }
  })
  return <div ref={wurzel}>{liste.map((q) => <Teil key={`${q.id}|${s}|${oben}`} q={q} s={s} oben={oben} nacht={nacht} linie={landschaftVon(linie)} />)}</div>
}
