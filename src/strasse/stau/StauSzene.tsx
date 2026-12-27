/* oxlint-disable react/no-unstable-nested-components -- das sind Zeichenfunktionen für die Szene, keine Komponenten */
// Die Straßen-Szene mit Stau: Kamerafahrt, Wischen, Sprechblasen und die Auflösung nach einer Lektion oder einem Stopp.
// Alles hängt am Anschluss der Szene (neu/anschluss.ts). In der App steckt sie in AppSzene.tsx.
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { flushSync } from 'react-dom'
import './stau.css'
import type { SzenenGriff, Zusatz, ZusatzBild } from '../neu/anschluss'
import { SzeneNeu, type SzeneNeuProps } from '../neu/SzeneNeu'
import { doest, ruht } from '../neu/puls'
import type { Station } from '../neu/stationen'
import { useWischen } from '../neu/wischen'
import { aufstellen, JEEP_HECK, SPUR_VORN, type Aufstellung, type Strecke } from './anordnung'
import { blasenAblage, Blasen, platzFuer, sperren, type Frei, type Sprecher } from './blasen'
import { FAHRTEN, langsamAb, verlauf, type Fassung } from './fahrt'
import { Draengler } from './fueller'
import { Gegenverkehr, type VerkehrsGriff } from './gegenverkehr'
import { hupen } from './hupe'
import type { Getippt } from './Karte'
import { abfahrt, stufeVon, type Stau } from './logik'
import { Konfetti, Reihe, ReihenLicht, type Phase } from './reihe'
import { ROLLEN, V, type Rolle } from './rollen'
import { spruchFuer, UNGEDULDIG, type Spruch } from './sprueche'
import { Vorne, type Polizeistand } from './vorne'

/** Längster Stau samt Lücken, damit auch vor dem ersten Halt genug Straße da ist */
export const VORLAUF = 3500
const HALT_DX = -146
const streckeVon = (stationen: Station[], abstand: number, halt: number): Strecke => ({
  halt: halt * abstand,
  zebras: stationen.flatMap((o, i) => (o.zebra !== false && o.prov < 0.5 ? [i * abstand + (o.zebraBei ?? 128)] : [])),
  haeuschen: stationen.map((_, i) => i * abstand + HALT_DX),
})
/** Der Polizist und der Mann an der Haube stehen neben dem Zebrastreifen, nie darauf */
const plaetzeVorn = (o: Station) => { const z = o.zebra !== false && o.prov < 0.5 ? (o.zebraBei ?? 128) : 999; return z < 148 ? { x: z + 36, fahrer: Math.min(106, z - 26) } : { x: Math.min(150, z - 33), fahrer: 104 } }
const ruhig = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const bilder = (n: number) => new Promise<void>((f) => { const g = (k: number) => (k ? requestAnimationFrame(() => g(k - 1)) : f()); g(n) })
/** Erst wenn wirklich nichts mehr zu sehen ist: Auf langsamen Geräten beginnt die Blende später. Notfalls (App im Hintergrund) geht es trotzdem weiter */
const ausgeblendet = (a: Animation) => Promise.race([a.finished.catch(() => {}), pause(ZU + 700)])
const pause = (ms: number) => new Promise<void>((f) => setTimeout(f, ms))

export interface StauGriff {
  /** Szene ist gezeichnet und lässt sich steuern */
  bereit: () => boolean
  /** Passt der Stau nicht ins Bild? */
  noetig: () => boolean
  /** Kamera ans Stauende, alles zeichnen, was unterwegs zu sehen ist */
  vorbereiten: () => Promise<boolean>
  /** Kamerafahrt ab dem Stauende (ruft bei Bedarf `vorbereiten` selbst) */
  fahrt: (f: Fassung) => Promise<void>
  lektion: () => void
  stopp: () => void
  ueberspringen: () => void
  /** Dasselbe, aber weich: Wer die Fahrt antippt, kommt ohne harten Schnitt zum Jeepney zurück */
  abbrechen: () => void
  zumJeepney: () => void
  /** Für Prüfskripte: Fahrt zu einem festen Zeitpunkt (Sekunden) */
  stand: (f: Fassung, t: number) => void
}
export interface StauSzeneProps extends Omit<SzeneNeuProps, 'zusatz' | 'still'> {
  /** Jetzt nicht wischen (der Jeepney fährt gleich los) */
  fest?: boolean
  stau: Stau
  an: boolean
  derb?: boolean
  /** App-Ton an: Dann hupt ein angetipptes Fahrzeug kurz */
  ton?: boolean
  griff?: RefObject<StauGriff | null>
  szenenGriff?: RefObject<SzenenGriff | null>
  onTipp?: (t: Getippt) => void
  /** Bedienung weg (true) oder wieder da */
  onFahrt?: (laeuft: boolean) => void
  /** Etwas läuft, das sich durch Antippen überspringen lässt */
  onLaeuft?: (ja: boolean) => void
  /** Die Kamera steht nicht am Jeepney */
  onWeg?: (ja: boolean) => void
  onLektion?: () => void
  onLosfahren?: () => void
}

/** Handy: höchstens eine Blase. In Bildpunkten, denn auf niedrigen Bildschirmen passt mehr Straße ins Bild */
const schmal = (b: ZusatzBild) => b.breite * b.s < 700
type Lauf = { ab: () => void }
/** Umblenden zwischen Jeepney und Stauende: zu und wieder auf (ms) */
const [ZU, AUF] = [170, 280]
export function StauSzene({ stau, an, derb = true, ton = false, griff, szenenGriff, onTipp, onFahrt, onLaeuft, onWeg, onLektion, onLosfahren, onAngekommen, fest = false, ...szene }: StauSzeneProps) {
  const eigener = useRef<SzenenGriff | null>(null)
  const kamera = szenenGriff ?? eigener
  const verkehr = useRef<VerkehrsGriff | null>(null)
  const huelle = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<Phase>('steht')
  const [zieht, setZieht] = useState<ReadonlySet<string>>()
  const [befehl, setBefehl] = useState<Polizeistand>(null)
  /** Kolonne, die dem Jeepney noch hinterherfährt */
  const [abreise, setAbreise] = useState<{ auf: Aufstellung; halt: number } | null>(null)
  const halt = abreise?.halt ?? szene.position
  const [ablage] = useState(blasenAblage)
  const orte = useRef(new Map<number, { x: number; y: number }>())
  const letztes = useRef<{ b: ZusatzBild; auf: Aufstellung } | null>(null)
  const gemerkt = useRef<{ schluessel: string; auf: Aufstellung } | null>(null)
  const lauf = useRef<Lauf | null>(null)
  const linksRef = useRef<() => number>(() => 0)
  const modus = useRef<'normal' | 'fahrt' | 'frei' | 'loest'>('normal')
  const gesagt = useRef<string[]>([])
  const anzahl = an ? stau.wagen.length : 0
  const stufe = anzahl ? stufeVon(Math.max(stau.tage, stau.wagen[0].w)) : 0
  const ausschau = anzahl >= 5

  const zusatz = useMemo((): Zusatz => {
    const auf = (b: ZusatzBild) => {
      if (abreise) return abreise.auf
      const schluessel = [b.abstand, halt, an, stau.seed, stau.tage, ...stau.wagen.map((q) => q.id)].join()
      if (gemerkt.current?.schluessel !== schluessel) gemerkt.current = { schluessel, auf: aufstellen(an ? stau : { ...stau, wagen: [] }, streckeVon(b.stationen, b.abstand, halt)) }
      letztes.current = { b, auf: gemerkt.current.auf }
      return gemerkt.current.auf
    }
    return {
      vorlauf: VORLAUF,
      links: () => linksRef.current(),
      griff: kamera,
      verkehr: (b) => <Gegenverkehr b={b} griff={verkehr} auf={anzahl ? auf(b) : undefined} />,
      hinten: (b) => <Reihe auf={auf(b)} b={b} tage={stau.tage} phase={phase} ausschau={ausschau} mitte={halt * b.abstand} zieht={zieht} />,
      davor: (b) => <>{!abreise && phase !== 'jubel' && <Draengler b={b} x={halt * b.abstand} stufe={stufe} spaet={b.spaet} />}<Vorne {...plaetzeVorn(b.stationen[halt])} b={b} halt={halt * b.abstand} stufe={abreise ? 2 : stufe} befehl={befehl} haube={!abreise && stufe >= 3 && phase === 'steht'} /></>,
      lichter: (b) => <ReihenLicht auf={auf(b)} b={b} tage={stau.tage} phase={phase} ausschau={ausschau} mitte={halt * b.abstand} zieht={zieht} />,
      vorn: (b) => <><Blasen ablage={ablage} b={b} orte={orte.current} />{phase === 'jubel' && anzahl >= 5 && <Konfetti b={b} viele={anzahl} />}</>,
    }
  }, [stau, an, halt, phase, befehl, kamera, abreise, stufe, ausschau, ablage, anzahl, zieht])

  /* ---------------- Sprechblasen ---------------- */
  const sprecher = useCallback((): Sprecher[] => {
    const q = letztes.current
    if (!q || !anzahl) return []
    const l = q.auf.plaetze.map((p, i): Sprecher & { wach: boolean } => {
      const letzter = ausschau && i === q.auf.plaetze.length - 1
      const bild = (ROLLEN[p.rolle] as Rolle).bild({ l: letzter ? 0 : p.laune, w: p.w, spaet: q.b.spaet, saat: p.saat })
      return { id: p.id, rolle: p.rolle, x: p.x + (letzter ? p.r - 14 : bild.mund[0]), y: SPUR_VORN + p.dy + (letzter ? V - 28 : bild.mund[1]), laune: letzter ? Math.max(2, Math.min(3, stufe)) : p.laune, w: p.w, wach: !q.b.spaet || !!bild.lampen || p.laune <= 1 || i < 1 }
    }).filter((p) => p.wach)
    const vorn = plaetzeVorn(q.b.stationen[halt])
    const mitte = halt * q.b.abstand
    if (stufe >= 2 && !(q.b.spaet && stufe >= 4)) l.push({ id: 'polizist', rolle: 'polizist', x: mitte + vorn.x, y: SPUR_VORN - 21, laune: Math.min(stufe, 3), w: stau.tage, wach: true })
    if (stufe >= 3 && !q.b.spaet) l.push({ id: 'fahrer', rolle: 'fahrer', x: mitte + vorn.fahrer, y: SPUR_VORN - 20, laune: stufe, w: stau.wagen[0]?.w ?? 0, wach: true })
    return l
  }, [anzahl, ausschau, halt, stufe, stau])
  const sprich = useCallback((wer: Sprecher, ms: number, o: { mitte?: number; froh?: boolean; laune?: number; spruch?: Spruch; nur?: string[] } = {}) => {
    const q = letztes.current
    if (!q) return
    const mitte = o.mitte ?? kamera.current?.kamera() ?? 0
    const bild: [number, number] = [mitte - q.b.breite / 2, mitte + q.b.breite / 2]
    const spruch = o.spruch ?? spruchFuer({ rolle: wer.rolle, laune: o.laune ?? wer.laune, derb, froh: o.froh, nur: o.nur, zuletzt: gesagt.current })
    if (!spruch) return
    // Name und Front des Jeepneys bleiben frei
    const jeepney: Frei = [halt * q.b.abstand + JEEP_HECK + 6, -124, halt * q.b.abstand + 106, -44]
    const andere = ablage.lesen().filter((a) => a.wer.id !== wer.id).flatMap((a) => { const p = orte.current.get(a.nr); return p ? [[p.x - 60, p.y - 4, p.x + 60, p.y + 38] as [number, number, number, number]] : [] })
    const platz = platzFuer(wer, spruch.hil, q.b.s, bild, [...sperren(q.b, HALT_DX), jeepney, ...andere])
    if (!platz) return
    gesagt.current = [...gesagt.current, spruch.id].slice(-9)
    const naechste = ablage.zeigen(wer, spruch, ms || 2600 + spruch.hil.length * 55)
    orte.current.set(naechste, platz)
    return spruch
  }, [ablage, derb, kamera, halt])
  useEffect(() => {
    if (!anzahl) return
    let frei = performance.now() + 900
    const zuletzt: string[] = []
    const id = setInterval(() => {
      const q = letztes.current
      if (!q || modus.current === 'fahrt' || modus.current === 'loest' || ruht() || doest() || performance.now() < frei) return
      if (ablage.lesen().length >= (schmal(q.b) ? 1 : 3)) return
      const k = kamera.current?.kamera() ?? 0
      const l = sprecher().filter((p) => p.laune >= 1 && Math.abs(p.x - k) < q.b.breite / 2 - 12 && !zuletzt.slice(-2).includes(p.id) && !ablage.lesen().some((a) => a.wer.id === p.id))
      if (!l.length) { zuletzt.shift(); return }
      const wer = l[Math.floor(Math.random() * l.length)]
      sprich(wer, 0)
      zuletzt.push(wer.id)
      // Wenig los: seltener. Nachts schlafen die meisten
      frei = performance.now() + (schmal(q.b) ? 4300 : 1500) + (stufe < 2 ? 3500 : 0) + (q.b.spaet ? 4000 : 0)
    }, 350)
    return () => { clearInterval(id); ablage.leeren() }
  }, [anzahl, stufe, sprecher, sprich, ablage, kamera])

  /* ---------------- Kamera ---------------- */
  const klasse = (n: string, ja: boolean) => huelle.current?.classList.toggle(n, ja)
  /** Kamerastelle, an der das letzte Fahrzeug gut im Bild steht */
  const anfang = () => {
    const [m, q] = [kamera.current?.bild(), letztes.current]
    if (!m || !q?.auf.plaetze.length) return null
    const p = q.auf.plaetze[q.auf.plaetze.length - 1]
    return Math.min(m.ziel, p.x + p.l + m.breite / 2 - Math.max(34, m.breite * 0.17))
  }
  const noetig = () => { if ((szene.blick ?? szene.position) !== szene.position) return false; const [m, k] = [kamera.current?.bild(), anfang()]; return !!m && k !== null && anzahl > 1 && m.ziel - k > 60 }
  /** Zeichnet die Strecke in kleinen Schritten, damit nichts stockt */
  const zeichnen = async (von: number, bis: number, richtung: 1 | -1, gilt: () => boolean) => {
    const g = kamera.current
    const m = g?.bild()
    if (!g || !m) return false
    const [a, b] = [von / m.abstand, bis / m.abstand]
    for (let t = 0; t < b - a; t += 0.3) {
      if (!gilt()) return false
      if (richtung > 0) g.fenster(a, a + t)
      else g.fenster(b - t, b)
      await bilder(2)
    }
    g.fenster(a, b)
    await bilder(3)
    return gilt()
  }
  const beenden = () => { lauf.current = null; modus.current = 'normal'; klasse('st-kamera', false); onLaeuft?.(false); onFahrt?.(false); onWeg?.(false) }
  const heim = () => { kamera.current?.ende(); beenden() }

  const vorbereitet = useRef(false)
  const vorbereiten = async () => {
    lauf.current?.ab()
    const [k, m] = [anfang(), kamera.current?.bild()]
    if (!m || k === null || !noetig()) return false
    let gilt = true
    lauf.current = { ab: () => { gilt = false; vorbereitet.current = false; heim() } }
    modus.current = 'fahrt'
    ablage.leeren()
    kamera.current!.beginne()
    kamera.current!.zeige(k)
    klasse('st-kamera', true)
    verkehr.current?.fuellen(k, m.ziel)
    const fertig = await zeichnen(k, m.ziel, 1, () => gilt)
    vorbereitet.current = fertig
    return fertig
  }
  const letzterSprecher = () => { const q = letztes.current; const p = q?.auf.plaetze[q.auf.plaetze.length - 1]; return p && sprecher().find((s) => s.id === p.id) }
  /** Kurz hinter dem Jeepney: wer im Schlussbild am weitesten vorn steht */
  const ersterSprecher = (ziel: number, breite: number) => sprecher().filter((s) => s.id !== 'polizist' && s.id !== 'fahrer' && s.laune >= 1 && Math.abs(s.x - ziel) < breite / 2 - 14)[0]
  /** Vom Jeepney ans Stauende: Das Bild bleibt stehen und lebt weiter, bis die ganze Strecke gezeichnet ist. Erst dann wird kurz umgeblendet */
  const bereitet = useRef(false)
  const hinblenden = async (los: () => void) => {
    const [m, k, el] = [kamera.current?.bild(), anfang(), huelle.current]
    if (!m || k === null || !el || bereitet.current) return false
    bereitet.current = true
    try {
      const [von, bis] = [k / m.abstand, m.ziel / m.abstand]
      // Wer inzwischen wischt, blättert oder lernt, will die Fahrt nicht mehr
      const gilt = () => da.current && modus.current === 'normal' && noetig() && kamera.current?.kamera() === m.ziel && kamera.current.bild()?.s === m.s
      const spaetestens = performance.now() + 8000
      kamera.current!.vorzeichnen(von, bis)
      for (let n = 1; kamera.current!.gezeichnet()[0] > von + 0.001; n++) {
        await bilder(2)
        if (!gilt() || performance.now() > spaetestens) return false
        if (n % 30 === 0) kamera.current!.vorzeichnen(von, bis)
      }
      await bilder(2)
      if (!gilt()) return false
      los()
      const blende = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ZU, fill: 'forwards', easing: 'ease-in' })
      await ausgeblendet(blende)
      if (!gilt()) { blende.cancel(); beenden(); return false }
      lauf.current = { ab: () => { vorbereitet.current = false; heim() } }
      modus.current = 'fahrt'
      vorbereitet.current = true
      ablage.leeren()
      kamera.current!.beginne()
      kamera.current!.zeige(k)
      klasse('st-kamera', true)
      verkehr.current?.fuellen(k, m.ziel)
      await bilder(2)
      blende.cancel()
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: AUF, easing: 'ease-out' })
      return vorbereitet.current
    } finally { bereitet.current = false }
  }
  /** Angetippt: kurz ausblenden, am Jeepney wieder auf */
  const abbrechen = () => {
    const [el, l] = [huelle.current, lauf.current]
    if (!l || !el || modus.current !== 'fahrt' || ruhig()) return l?.ab()
    if (geht.current === l) return
    geht.current = l
    const blende = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ZU, fill: 'forwards', easing: 'ease-in' })
    void ausgeblendet(blende).then(async () => {
      if (lauf.current === l) { l.ab(); await bilder(2) }
      geht.current = null
      blende.cancel()
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: AUF, easing: 'ease-out' })
    })
  }
  const geht = useRef<Lauf | null>(null)
  const da = useRef(true)
  useEffect(() => { da.current = true; return () => { da.current = false } }, [])
  const fahrt = async (f: Fassung) => {
    if (!noetig()) return
    const zielform = FAHRTEN[f]
    const los = () => { onLaeuft?.(true); onFahrt?.(true) }
    if (vorbereitet.current) los()
    else if (!(await hinblenden(los))) return
    vorbereitet.current = false
    const [k0, m] = [kamera.current!.kamera(), kamera.current!.bild()!]
    const wer = letzterSprecher()
    // Die Blase geht, bevor die Kamera Tempo hat: Ihr Verschwinden kostet kurz Rechenzeit
    if (wer) sprich(wer, ruhig() ? 1500 : zielform.standbild * 1000 - 300, { mitte: k0, laune: 3, nur: UNGEDULDIG })
    let [id, gilt] = [0, true]
    if (ruhig()) {
      lauf.current = { ab: () => { gilt = false; heim() } }
      await pause(1600)
      if (!gilt) return
      const el = huelle.current
      const aus = el?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' })
      await pause(360)
      if (gilt) heim()
      aus?.cancel()
      el?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450 })
      return
    }
    lauf.current = { ab: () => { gilt = false; cancelAnimationFrame(id); ablage.leeren(); heim() } }
    let [t0, bediena, sagte] = [0, false, false]
    const ab = langsamAb(zielform)
    const schritt = (jetzt: number) => {
      if (!gilt) return
      t0 ||= jetzt
      const p = Math.min(1, Math.max(0, ((jetzt - t0) / 1000 - zielform.standbild) / zielform.dauer))
      kamera.current?.zeige(k0 + (m.ziel - k0) * verlauf(zielform, p)[0])
      if (p >= 1 - zielform.aus * 0.55 && !bediena) { bediena = true; onFahrt?.(false); klasse('st-kommt', true) }
      if (p >= ab && !sagte) { sagte = true; const v = ersterSprecher(m.ziel, m.breite); if (v) sprich(v, 3600, { mitte: m.ziel }) }
      if (p < 1) id = requestAnimationFrame(schritt)
      else { klasse('st-kommt', false); heim() }
    }
    id = requestAnimationFrame(schritt)
  }

  /* ---------------- Durch die Halte und am Stau entlang ---------------- */
  /** Vor dem ersten Halt geht es nur weiter, wenn dort noch Stau steht */
  const linksVon = () => { const [k, m] = [anfang(), kamera.current?.bild()]; return m && k !== null && anzahl > 1 && halt === szene.position ? Math.min(0, k) : 0 }
  linksRef.current = linksVon
  const blick = szene.blick ?? szene.position
  const { ebenGewischt, zieher } = useWischen({
    griff: kamera,
    huelle,
    blick,
    letzter: szene.halte.length - 1,
    links: linksVon,
    darf: () => !fest && !abreise && (modus.current === 'normal' || modus.current === 'frei'),
    onStart: () => { modus.current = 'frei'; ablage.leeren() },
    onHalt: (i) => { modus.current = 'normal'; onWeg?.(false); szene.onHalt?.(i) },
    onRuhe: (frei) => { modus.current = frei ? 'frei' : 'normal'; onWeg?.(frei) },
  })
  // Mit Pfeil, Schild oder „Zum Jeepney“ woandershin: Das Bild steht dann nicht mehr am Stau
  useEffect(() => { if (modus.current === 'frei') { modus.current = 'normal'; onWeg?.(false) } }, [blick, onWeg])
  /** Vom Ende des Staus vor dem ersten Halt zurück zum Halt */
  const zurueck = () => {
    const m = kamera.current?.bild()
    if (!m) return
    kamera.current!.gleite(m.ziel, 0, blick, () => { modus.current = 'normal'; onWeg?.(false) })
  }

  /* ---------------- Auflösung ---------------- */
  const faehrt = (id: string, wege: Keyframe[], o: KeyframeAnimationOptions) => [...(huelle.current?.querySelectorAll<HTMLElement>(`[data-stau="${id}"]`) ?? [])].map((el) => {
    window.setTimeout(() => { el.dataset.rollt = '1' }, Number(o.delay ?? 0))
    return el.animate(wege, { fill: 'both', ...o })
  })
  const loesen = (fertig: () => void) => {
    let vorbei = false
    const uhren: number[] = []
    const laeufe: Animation[] = []
    const ende = () => {
      if (vorbei) return
      vorbei = true
      uhren.forEach(clearTimeout)
      ablage.leeren()
      flushSync(() => { setPhase('steht'); setBefehl(null); setZieht(undefined); fertig() })
      laeufe.forEach((a) => a.cancel())
      huelle.current?.querySelectorAll<HTMLElement>('[data-rollt]').forEach((el) => delete el.dataset.rollt)
      verkehr.current?.weiter()
      beenden()
    }
    lauf.current = { ab: ende }
    modus.current = 'loest'
    ablage.leeren()
    onLaeuft?.(true)
    return { ende, laeufe, bei: (ms: number, f: () => void) => uhren.push(window.setTimeout(f, ms)) }
  }
  const lektion = () => {
    if (modus.current !== 'normal') lauf.current?.ab()
    const q = letztes.current
    if (!q || !anzahl || ruhig()) return onLektion?.()
    const { b, auf } = q
    const n = abfahrt(anzahl)
    const strecke = streckeVon(b.stationen, b.abstand, halt)
    const nach = aufstellen({ ...stau, tage: 0, wagen: stau.wagen.slice(n) }, strecke)
    const { ende, laeufe, bei } = loesen(() => onLektion?.())
    const mitte = strecke.halt
    // Gezeichnet wird, was gleich durchs Bild fährt: die Vordersten und alle vom Rest, die danach am Heck stehen
    const links = mitte - b.breite / 2
    const gehen = new Set(auf.plaetze.slice(0, n).map((p) => p.id))
    const dabei = (p: { x: number; r: number }) => p.x + p.r > links - 420
    const [zuerst, bleibt] = [[...auf.plaetze.slice(0, n), ...auf.fueller.filter((f) => gehen.has(f.von))].filter(dabei), auf.plaetze.slice(n).filter((_, j) => nach.plaetze[j].x + nach.plaetze[j].r > links - 30)]
    const folgen = (p: { id: string }) => auf.fueller.filter((f) => f.von === p.id)
    setZieht(new Set([...zuerst, ...bleibt, ...bleibt.flatMap(folgen)].map((p) => p.id)))
    setBefehl('stop')
    setPhase('einsteigen')
    const start = Math.max(850, (verkehr.current?.halt(mitte + Math.max(205, b.breite / 2 - 60), mitte - 190) ?? 0) * 1000 + 150)
    bei(450, () => { const s = sprecher().find((p) => p.id === auf.plaetze[0].id); if (s) sprich(s, 1500, { froh: true, laune: 1 }) })
    bei(start - 120, () => { flushSync(() => { setPhase('faehrt'); setBefehl('weiter') }) 
      const s = b.s
      const glatt = (u: number) => { const c = Math.min(1, Math.max(0, u)); return c * c * (3 - 2 * c) }
      let schluss = 0
      /** Fährt am Jeepney vorbei aus dem Bild. `neben`: Seitenversatz auf seiner Höhe */
      const los = (p: { id: string; x: number; dy: number }, delay: number, v: number, neben: number) => {
        const [strecke, a] = [mitte + b.breite / 2 + 150 - p.x, 420]
        const dauer = strecke / v + v / (2 * a)
        const x1 = Math.max(p.x, mitte - 205)
        const wege = Array.from({ length: 31 }, (_, j): Keyframe => {
          const t = (j / 30) * dauer
          const dx = t < v / a ? (a * t * t) / 2 : v * t - (v * v) / (2 * a)
          const x = p.x + dx
          const [aus, ein] = [glatt((x - x1) / 75), glatt((x - mitte - (neben > 0 ? 78 : 185)) / (neben > 0 ? 45 : 110))]
          return { transform: `translate3d(${(dx * s).toFixed(1)}px, ${(((neben - p.dy) * aus * (1 - ein) - p.dy * ein) * s).toFixed(1)}px, 0)` }
        })
        laeufe.push(...faehrt(p.id, wege, { duration: dauer * 1000, delay }))
        schluss = Math.max(schluss, dauer * 1000 + delay)
      }
      // Wer am Rand steht, fädelt sich zuerst heraus, vorn am Jeepney vorbei
      const vornweg = zuerst.filter((f) => 'lage' in f && f.lage === 'vorn').sort((c, d) => d.x - c.x)
      ;[{ id: 'd1', x: mitte + 58, dy: 9 }, { id: 'd0', x: mitte - 45, dy: 9 }].forEach((d, i) => los(d, i * 130, 330, 9))
      vornweg.forEach((f, i) => los(f, 180 + i * 110, 360, 8))
      // Dann alle anderen von vorn nach hinten, ungleich dicht: gleich schnell, also holt niemand den Vordermann ein
      const rest = zuerst.filter((f) => !('lage' in f && f.lage === 'vorn')).sort((c, d) => d.x - c.x)
      const v = Math.max(280, (rest[0].x - rest[rest.length - 1].x) / 2.8)
      let delay = vornweg.length ? 520 : 0
      // Auch der längste Stau kommt in anderthalb Sekunden in Bewegung
      const dicht = Math.min(1, 1500 / (rest.length * 110))
      rest.forEach((p, i) => { delay += i ? (45 + ((p.saat * 37 + i * 61) % 130)) * dicht : 0; los(p, delay, v, 'lage' in p && p.lage === 'hinten' ? -20 : -15) })
      // Der Rest rückt auf, Füllfahrzeuge mit ihrem Hauptfahrzeug: gleich hinter den Letzten, die wegfahren, auch wenn er eigentlich weiter hinten stand
      if (bleibt.length) {
        const hinten = Math.min(...rest.map((p) => p.x + p.l)) - 14
        const vorderster = Math.max(...bleibt.flatMap((p) => [p, ...folgen(p)]).map((p) => p.x + p.r))
        const sprung = Math.max(0, hinten - vorderster)
        bleibt.forEach((p, j) => {
          const ziel = nach.plaetze[j]
          const weit = ziel.x - p.x - sprung
          const rueckt = { delay: delay + 220 + j * 110, duration: Math.max(900, (weit / v) * 1250 + 500) }
          for (const q of [p, ...folgen(p)]) {
            const z = q === p ? ziel : nach.fueller.find((f) => f.id === q.id)
            const [dx, dy] = z ? [z.x - q.x, z.dy - q.dy] : [ziel.x - p.x, 0]
            laeufe.push(...faehrt(q.id, [{ transform: `translate3d(${sprung * s}px, 0, 0)`, opacity: 1 }, { opacity: 1, offset: 0.7 }, { transform: `translate3d(${dx * s}px, ${dy * s}px, 0)`, opacity: z ? 1 : 0 }], { ...rueckt, easing: 'cubic-bezier(0.4, 0.1, 0.35, 1)' }))
          }
          schluss = Math.max(schluss, rueckt.delay + rueckt.duration)
        })
      }
      bei(900, () => { const p = sprecher().find((r) => r.id === 'polizist') ?? { id: 'polizist', rolle: 'polizist', x: mitte + plaetzeVorn(b.stationen[halt]).x, y: SPUR_VORN - 21, laune: 1, w: 0 }; sprich(p, 1700, { froh: true, laune: 1 }) })
      bei(schluss + 120, ende)
    })
  }
  const stopp = () => {
    if (modus.current !== 'normal') lauf.current?.ab()
    const q = letztes.current
    if (!q || !anzahl || ruhig()) return onLosfahren?.()
    const { b, auf } = q
    const uhren: number[] = []
    let vorbei = false
    const los = () => {
      if (vorbei) return
      vorbei = true
      uhren.forEach(clearTimeout)
      cancelAnimationFrame(id)
      kamera.current?.ende()
      flushSync(() => { setPhase('faehrt'); setBefehl('weiter'); setAbreise({ auf, halt }) })
      // Vorn zuerst. Der Jeepney ist schneller: Die Kolonne bleibt zurück und zerstreut sich, bevor er ankommt
      const folgt = (p: { id: string }, delay: number, v: number, weit: number) => {
        const [a, dauer] = [75, 6]
        const wege = Array.from({ length: 25 }, (_, j): Keyframe => { const t = (j / 24) * dauer; const dx = Math.min(weit, t < v / a ? (a * t * t) / 2 : v * t - (v * v) / (2 * a)); return { transform: `translate3d(${(dx * b.s).toFixed(1)}px, 0, 0)` } })
        faehrt(p.id, wege, { duration: dauer * 1000, delay })
      }
      auf.fueller.filter((f) => f.lage === 'vorn').sort((c, d) => d.x - c.x).forEach((f, i) => folgt(f, 700 + i * 150, 108 - Math.min(20, i * 2), 460 - Math.min(80, i * 8)))
      // Hinten nie schneller und nie weiter als vorn, sonst fährt jemand auf
      ;[...auf.plaetze, ...auf.fueller.filter((f) => f.lage !== 'vorn')].sort((c, d) => d.x - c.x).forEach((p, i) => folgt(p, 900 + i * 170, 86 - Math.min(24, i * 1.2), 330 - Math.min(120, i * 5)))
      modus.current = 'loest'
      lauf.current = null
      onLaeuft?.(false)
      onLosfahren?.()
    }
    lauf.current = { ab: los }
    modus.current = 'loest'
    ablage.leeren()
    onLaeuft?.(true)
    setPhase('jubel')
    // Je länger der Stau, desto größer der Jubel; am Handy schaut die Kamera dafür kurz nach hinten
    const dauer = 900 + Math.min(1500, anzahl * 95)
    const [viel, mitte] = [b.breite < 520 && anzahl >= 4, halt * b.abstand]
    let [id, t0] = [0, 0]
    if (viel) {
      const weit = Math.min(210, 40 + anzahl * 14)
      kamera.current!.beginne()
      const schritt = (jetzt: number) => {
        t0 ||= jetzt
        const p = Math.min(1, (jetzt - t0) / dauer)
        const glatt = (u: number) => { const c = Math.min(1, Math.max(0, u)); return c * c * (3 - 2 * c) }
        kamera.current!.zeige(mitte - weit * glatt(p / 0.36) * (1 - glatt((p - 0.62) / 0.38)))
        if (p < 1) id = requestAnimationFrame(schritt)
      }
      id = requestAnimationFrame(schritt)
    }
    const k = mitte - (viel ? 150 : 0)
    const l = sprecher().filter((p) => Math.abs(p.x - k) < b.breite / 2 - 20 && p.id !== 'fahrer')
    l.slice(0, b.breite < 520 ? 1 : 3).forEach((p, i) => uhren.push(window.setTimeout(() => sprich(p, dauer - 100 - i * 250, { froh: true, laune: 1, mitte: k }), 120 + i * 250)))
    uhren.push(window.setTimeout(() => setPhase('einsteigen'), dauer), window.setTimeout(los, dauer + 380))
  }
  // Am nächsten Halt ist die Straße frei
  const angekommen = () => {
    if (abreise) { setAbreise(null); setPhase('steht'); setBefehl(null); beenden() }
    onAngekommen?.()
  }

  const alles = { bereit: () => !!kamera.current?.bild() && !!letztes.current, noetig, vorbereiten, fahrt, lektion, stopp, ueberspringen: () => lauf.current?.ab(), abbrechen, zumJeepney: () => { lauf.current?.ab(); if (modus.current === 'frei') zurueck() }, stand: (f: Fassung, t: number) => { const [k, m] = [anfang(), kamera.current?.bild()]; if (m && k !== null) kamera.current?.zeige(k + (m.ziel - k) * verlauf(FAHRTEN[f], (t - FAHRTEN[f].standbild) / FAHRTEN[f].dauer)[0]) } }
  // Beim Linienwechsel stehen kurz zwei Szenen: Die alte darf den Griff der neuen nicht löschen
  useEffect(() => {
    if (!griff) return
    griff.current = alles
    return () => { if (griff.current === alles) griff.current = null }
  })
  useEffect(() => () => { ablage.leeren() }, [ablage])

  const tippen = (e: React.MouseEvent) => {
    if (modus.current === 'fahrt' || modus.current === 'loest') { abbrechen(); return }
    const ziel = e.target as Element
    const blase = ziel.closest<HTMLElement>('[data-blase]')
    const nr = blase?.dataset.blase ?? ziel.closest<SVGElement>('[data-stau]')?.dataset.stau ?? ziel.closest<SVGElement>('[data-wer]')?.dataset.wer
    if (!nr) return
    const wer = sprecher().find((s) => s.id === nr) ?? (() => { const p = letztes.current?.auf.plaetze.find((q) => q.id === nr); return p && { id: p.id, rolle: p.rolle, x: p.x, y: SPUR_VORN - p.h, laune: p.laune, w: p.w } })()
    if (!wer) return
    if (!blase && ton && ziel.closest('.st-wagen')) hupen(wer.rolle === 'bus' || wer.rolle === 'rohr' || wer.rolle === 'waesche' || wer.rolle === 'koch' || wer.rolle === 'wasser')
    const offen = ablage.lesen().find((a) => a.wer.id === nr)?.spruch
    const spruch = offen ?? spruchFuer({ rolle: wer.rolle, laune: Math.max(0, wer.laune), derb, zuletzt: gesagt.current })
    if (!spruch) return
    if (!offen) { if (letztes.current && schmal(letztes.current.b)) ablage.leeren(); sprich(wer, 6000, { spruch }) }
    onTipp?.({ wer: wer.rolle, w: wer.w, spruch })
  }
  return (
    <div ref={huelle} className="st-szene" onClickCapture={(e) => { if (ebenGewischt()) e.stopPropagation() }} onClick={tippen} {...zieher}>
      <SzeneNeu {...szene} onAngekommen={angekommen} zusatz={zusatz} />
    </div>
  )
}
