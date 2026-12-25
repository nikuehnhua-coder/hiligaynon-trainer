// Verkehr auf der Straße: Tricycles, Motorräder, Fahrräder, Fußgänger und Vögel bewegen sich in der Welt, nicht im Bild. Sie
// fahren deshalb auch weiter, während der Jeepney fährt oder die Kamera schwenkt. Neue erscheinen nur außerhalb des Bildes,
// alte verschwinden erst weit draußen. Jedes ist ein eigenes kleines Bild, das nur verschoben wird; die Räder drehen sich
// passend zum Tempo. Bei „Bewegung reduzieren“ fehlt die ganze Ebene.
import { memo, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { N, P } from '../farben'
import { Li, zufall } from '../bauten/teile'
import { Mensch } from './natur'
import { doest, ruht, verkehrFrei, verkehrszeit } from './puls'
import { Fahrend } from './fahrend'
import type { Station } from './stationen'
import { FAHRBAHN, GEHWEG } from './strasse'
import { stufe } from './zaeh'
import { FAHRZEUG_GROESSE, FahrradFahrt, Krad, Tricycle, tricycleArt } from './tricycle'

type Art = 'tri' | 'motor' | 'rad' | 'geher' | 'vogel'
interface Teilnehmer { id: number; art: Art; rechts: boolean; x0: number; v: number; y: number; t0: number; saat: number; linie: number; prov: number }

const HEMD = [P.rot.licht, P.ocker.licht, P.petrol.licht, P.blau.licht, N.weiss]
const HOSE = [P.blau.schatten, P.holz.schatten, P.petrol.schatten]
const FARBE = [P.rot.grund, P.blau.grund, P.petrol.grund, P.gruen.schatten, P.terra.grund]
/** Spuren: nach links hinten, nach rechts davor; der Jeepney steht noch weiter vorn */
const SPUR = { links: FAHRBAHN + 11, rechts: FAHRBAHN + 19 }
const jetzt = verkehrszeit
const ort = (q: Teilnehmer, t = jetzt()) => q.x0 + (q.rechts ? 1 : -1) * q.v * (t - q.t0)

const Bild = memo(function Bild({ q, s, oben, nacht }: { q: Teilnehmer; s: number; oben: number; nacht: boolean }) {
  // Startpunkt beim Erscheinen festhalten; danach läuft nur noch die Verschiebung
  const [start] = useState(() => ort(q))
  const [b, h] = { tri: [66, 48], motor: [40, 38], rad: [36, 36], geher: [22, 34], vogel: [60, 30] }[q.art]
  const weg = 6000
  const g = FAHRZEUG_GROESSE
  const radius = (q.art === 'rad' ? 7 : 6.9) * g
  const stil = { left: (start - b / 2) * s, top: (q.y - h - oben) * s, zIndex: Math.round(q.y + 400), '--an': `${(q.rechts ? 1 : -1) * weg * s}px`, '--dauer': `${weg / q.v}s`, '--rad': `${((2 * Math.PI * radius) / q.v).toFixed(2)}s` } as CSSProperties
  /** Scheinwerfer liegt als eigenes Bild darüber, damit ihn die Nacht nicht mit abdunkelt */
  const lampe = nacht && (q.art === 'motor' || q.art === 'tri') && <path d="M17 -20.600L62 -30V-4L17 -19z" fill="url(#neu-kegel)" />
  let bild: ReactNode
  if (q.art === 'tri') bild = <g transform={`scale(${g})`}><Tricycle art={tricycleArt(q.linie, q.saat, q.prov)} saat={q.saat} gast={zufall(q.saat * 1.7) < 0.85} links={!q.rechts} /></g>
  else if (q.art === 'motor') bild = <g transform={`scale(${q.rechts ? g : -g} ${g})`}><path d="M-22 0.600q20 -2.400 44 0l-6 2.600h-32z" fill="#2c3a3a" opacity="0.26" /><Krad f={FARBE[q.saat % 5]} saat={q.saat} hut={q.prov > 0.5 && q.saat % 2 === 0} /></g>
  else if (q.art === 'rad') bild = <g transform={`scale(${q.rechts ? g : -g} ${g})`}><FahrradFahrt f={FARBE[(q.saat + 2) % 5]} saat={q.saat} /></g>
  else if (q.art === 'vogel') bild = <>{[[0, -12], [14, -18], [20, -8]].map(([a, c], i) => <g key={i} transform={`translate(${a - 10} ${c})`}><g className="fluegel" style={{ animationDelay: `${-i * 0.4}s` }}><Li d="M-6 -2.6q3.4 -1.6 6 1.8q2.6 -3.4 6 -1.8" f={N.dunkel} b={1.3} rund o={0.62} /></g></g>)}</>
  else {
    const p = { hemd: HEMD[q.saat % 5], hose: HOSE[q.saat % 3], haar: (['lang', 'kappe', 'zopf', 'kurz', 'hut'] as const)[(q.saat * 3) % 5], last: ([undefined, 'tasche', undefined, 'schirm', 'korb'] as const)[(q.saat * 7) % 5], saat: q.saat }
    bild = <g transform={q.rechts ? undefined : 'scale(-1 1)'}><g className="schritt-a"><Mensch {...p} pose="geht" /></g><g className="schritt-b"><Mensch {...p} /></g></g>
  }
  const mass = { width: b * s, height: (h + 4) * s, viewBox: `${-b / 2} ${-h} ${b} ${h + 4}` }
  return <><Fahrend id={q.id} art={q.art} stil={stil} mass={mass}>{bild}</Fahrend>{lampe && <svg className="neu-leben quer neu-lichter" style={stil} {...mass} aria-hidden="true"><g transform={`scale(${q.rechts ? g : -g} ${g})${q.art === 'tri' ? ' translate(11 -1)' : ''}`}>{lampe}<circle cx="17" cy="-20" r="6" fill="url(#neu-schein)" /></g></svg>}</>
})

interface Props {
  stationen: Station[]
  linie: number
  abstand: number
  /** halbe sichtbare Breite in Einheiten */
  halb: number
  s: number
  oben: number
  nacht: boolean
  /** aktuelle Kameramitte in Einheiten */
  kamera: () => number
  /** zählt hoch, wenn das Bild umgeblendet wird: Dann darf auch mitten im Bild etwas stehen */
  neu: number
}
export function Verkehr({ stationen, linie, abstand, halb, s, oben, nacht, kamera, neu }: Props) {
  const [liste, setListe] = useState<Teilnehmer[]>([])
  const zaehler = useRef(0)
  const naechstes = useRef(0)
  const alles = useRef<Teilnehmer[]>([])
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const weit = halb + 760
    const provBei = (x: number) => stationen[Math.max(0, Math.min(stationen.length - 1, Math.round(x / abstand)))].prov
    const w = () => Math.random()
    const mach = (art: Art, x0: number, rechts: boolean): Teilnehmer => {
      const saat = 1 + Math.floor(w() * 400)
      const id = ++zaehler.current
      // gleiche Spur = gleiches Tempo, damit niemand durch jemand anderen fährt
      const v = { tri: rechts ? 60 : 54, motor: rechts ? 60 : 54, rad: 26, geher: 8.5 + w() * 3, vogel: 15 }[art]
      const y = art === 'vogel' ? -228 - w() * 40 : art === 'geher' ? GEHWEG + 7 + w() * 0.9 : art === 'rad' ? (rechts ? SPUR.rechts - 3 : FAHRBAHN + 6) : rechts ? SPUR.rechts : SPUR.links
      return { id, art, rechts, x0, v, y, t0: jetzt(), saat, linie, prov: provBei(x0) }
    }
    const fahrzeug = (x: number): Art => { const r = w(); return provBei(x) > 0.5 ? (r < 0.5 ? 'tri' : r < 0.78 ? 'motor' : 'rad') : r < 0.66 ? 'tri' : r < 0.88 ? 'motor' : 'rad' }
    const istWagen = (q: Teilnehmer) => q.art !== 'geher' && q.art !== 'vogel'
    const frei = (x: number, rechts: boolean, l: Teilnehmer[]) => l.every((q) => !istWagen(q) || q.rechts !== rechts || Math.abs(ort(q) - x) > 110)
    // Am Anfang und nach dem Umblenden: schon jemand unterwegs
    const kam = kamera()
    if (!alles.current.some((q) => Math.abs(ort(q) - kam) < halb)) {
      const l: Teilnehmer[] = [mach('vogel', kam - halb * w(), true), mach(fahrzeug(kam), kam + halb * (0.5 + w() * 0.4), false)]
      for (let i = 0; i < (nacht ? 1 : 3); i++) l.push(mach('geher', kam + (w() * 2 - 1) * halb * 1.2, w() < 0.5))
      alles.current = [...alles.current, ...l]
    }
    const schau = () => {
      if (ruht()) return
      const [k, t] = [kamera(), jetzt()]
      if (doest()) return verkehrFrei(!alles.current.some((q) => q.art !== 'geher' && Math.abs(ort(q, t) - k) < halb + 60))
      let l = alles.current.filter((q) => Math.abs(ort(q, t) - k) < weit)
      let anders = l.length !== alles.current.length
      const dazu = (q: Teilnehmer) => { l = [...l, q]; anders = true }
      const schwach = stufe() >= 2
      const soll = nacht || schwach ? 1 : provBei(k) > 0.5 ? 2 : 3
      if (t > naechstes.current && l.filter(istWagen).length < soll) {
        const rechts = w() < 0.5
        const x = k + (rechts ? -1 : 1) * (halb + 70)
        if (frei(x, rechts, l)) { dazu(mach(fahrzeug(x), x, rechts)); naechstes.current = t + 3 + w() * (nacht ? 16 : 7) }
      }
      // Fußgänger sind langsam: Sie warten auch weiter draußen schon auf die nächste Fahrt
      if (l.filter((q) => q.art === 'geher').length < (nacht ? 2 : schwach ? 3 : 6)) { const seite = w() < 0.5 ? -1 : 1; dazu(mach('geher', k + seite * (halb + 40 + w() * 560), w() < 0.5)) }
      if (!nacht && !l.some((q) => q.art === 'vogel')) dazu(mach('vogel', k - halb - 60 - w() * 200, true))
      alles.current = l
      if (anders) setListe(l)
    }
    setListe(alles.current)
    schau()
    const id = setInterval(schau, 400)
    return () => clearInterval(id)
  }, [stationen, linie, abstand, halb, nacht, kamera, neu])
  return <>{liste.map((q) => <Bild key={`${q.id}|${s}|${oben}`} q={q} s={s} oben={oben} nacht={nacht} />)}</>
}
