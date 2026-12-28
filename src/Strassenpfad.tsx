// Lernen-Tab als Straßen-Ansicht: oben die Szene mit Jeepney und Wahrzeichen, darunter der gewählte Halt.
// Fortschritt, Stempel und Sperren kommen aus dem Lernpfad (gleiche Regeln wie im alten senkrechten Pfad).
import SicherungsHinweis from './SicherungsHinweis'
import { geschafft } from './intro/ladestand'
import { Component, lazy, startTransition, Suspense, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, holeEinstellung, setzeEinstellung, stempelSammeln } from './db'
import { belohnungsStand } from './belohnung'
import {
  haltFertig,
  lektionGeschafft,
  mitNachgereichten,
  pfad,
  sperrendeGrammatik,
  type Einheit,
  type Lektion,
} from './lernpfad'
import { fertigeGrammatik, type Grammatik } from './grammatikDaten'
import { anzahl, einheitTitel, tx, useSprache } from './sprache'
import type { Heute } from './lernen'
import { nurRichtung } from './Schalter'
import { alleLinien, halteDerLinie, linieVon, ortVon } from './route'
import { Buch, Flamme, UhrSymbol } from './Symbole'
import { GrammatikBlatt, HaltBlatt, Ring, type Zustand } from './Pfad'
import { NACHTRAG, stempelLesen } from './stempel'
import { wortDatei } from './vokabeln'
import { klaengeVorladen, motor, spielen } from './klang'
import { Laden } from './strasse/neu/laden'
import { Abschied, ruheSetzen } from './strasse/neu/puls'
import { ortMerken, sparsam, startOrt, strasseWieder } from './neustart'
import { buehneMelden, introRuht } from './intro/buehne'
import { halteMitSzene, type HaltInfo } from './strasse/szenen'
import { wahrzeichenVon } from './strasse/wahrzeichen-namen'
import Fahrplan, { useBreit } from './Fahrplan'
import { Karte, stauKurz, stauZeile } from './strasse/stau/Karte'
import { useStau } from './strasse/stau/useStau'
import type { StauSzeneProps } from './strasse/stau/StauSzene'
import { useSchaffnerin } from './schaffnerin/useSchaffnerin'
import { useMusik } from './musik'
import { stundeJetzt } from './strasse/neu/tageszeit'
import { stimmungAm, useUmgebung } from './umgebung'
import type { AuftrittProps } from './schaffnerin/Auftritt'
import './strasse/strasse.css'
import './strasse/stau/stau.css'

// Die Bilder kommen getrennt von der Oberfläche; das Laden beginnt sofort, damit nichts wartet (außer nach zwei Abstürzen: neustart.ts)
const holen = () => import('./strasse/neu/SzeneNeu')
function einmal<T>(f: () => Promise<T>) {
  let p: Promise<T> | undefined
  return () => (p ??= f())
}
// Klemmt das Netz kurz, hilft oft ein zweiter Versuch; danach zeigt SzenenGrenze die einfache Ansicht
const szeneHolen = einmal(() => holen().catch(() => new Promise((f) => window.setTimeout(f, 1200)).then(holen)))
// Der Stau ist eine Zugabe: Kommt er nicht (rechtzeitig), steht dort die normale Szene
const stauHolen = einmal(() => Promise.race([import('./strasse/stau/AppSzene').catch(() => null), new Promise<null>((f) => window.setTimeout(() => f(null), 5000))]))
if (!sparsam()) {
  szeneHolen().catch(() => {})
  void stauHolen()
}
const Szene = lazy(async (): Promise<{ default: ComponentType<StauSzeneProps & { onFehler: () => void }> }> => {
  const [normal, mitStau] = await Promise.all([szeneHolen(), stauHolen(), introRuht])
  if (mitStau) return { default: mitStau.AppSzene }
  return {
    default: function OhneStau({ linie, halte, position, blick, onHalt, onAngekommen, untenFrei, onEinfach, onBereit, jeep, onFehler }) {
      useEffect(onFehler, [onFehler])
      return <normal.SzeneNeu {...{ linie, halte, position, blick, onHalt, onAngekommen, untenFrei, onEinfach, onBereit, jeep }} />
    },
  }
})

// Die Schaffnerin wird erst geholt, wenn sie etwas zu sagen hat. Kommt sie nicht, fehlt eben nur sie
const Schaffnerin = lazy((): Promise<{ default: ComponentType<AuftrittProps> }> => import('./schaffnerin/Auftritt').catch(() => ({ default: OhneSchaffnerin })))
function OhneSchaffnerin({ onEnde }: AuftrittProps) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => onEnde(false), [])
  return null
}

/** Fehlt die Szene oder geht beim Zeichnen etwas schief, steht dort die einfache Ansicht. Alles darunter läuft weiter. */
class SzenenGrenze extends Component<{ children: ReactNode; onEinfach: (ja: boolean) => void }, { kaputt: boolean }> {
  state = { kaputt: false }

  static getDerivedStateFromError() {
    return { kaputt: true }
  }

  render() {
    if (!this.state.kaputt) return this.props.children
    return (
      <div className="szene szene-neu">
        <Laden kaputt onEinfach={this.props.onEinfach} />
      </div>
    )
  }
}

/** Wer schnell weitertippt, bekommt erst nach dieser Pause eine neue Straße gezeichnet (ms) */
const TIPPPAUSE = 240
interface Strassen {
  /** Linie, deren Straße fertig dasteht */
  steht: number
  /** Linie, die gerade darunter gezeichnet wird */
  neu: number | null
  /** Die neue ist fertig, die alte blendet aus */
  geht: boolean
}
/** Beim Wechsel der Linie bleibt die alte Straße als ruhiges Bild stehen, bis die neue gezeichnet ist. Gezeichnet wird nur die zuletzt gewählte:
 *  Wer weitertippt, bricht eine angefangene ab. Mehr als zwei stehen nie da, und keine bewegt sich, bis der Wechsel vorbei ist. */
function Linienwechsel({ linie, children }: { linie: number; children: (onBereit: () => void) => ReactNode }) {
  const [z, setZ] = useState<Strassen>({ steht: linie, neu: null, geht: false })
  const bilder = useRef(new Map<number, ReactNode>())
  const getippt = useRef(-1e9)
  // Schon wieder eine andere gewählt: Die angefangene Straße sofort weg. War sie fertig, ist sie jetzt die, die stehen bleibt
  if (z.neu !== null && z.neu !== linie) setZ(z.geht ? { steht: z.neu, neu: null, geht: false } : { ...z, neu: null })
  const [bereit] = useState(() => () => setZ((q) => (q.neu === null || q.geht ? q : { ...q, geht: true })))
  const wechselt = z.steht !== linie
  useEffect(() => {
    if (!wechselt) return
    const jetzt = performance.now()
    const eilig = jetzt - getippt.current < 500
    getippt.current = jetzt
    // Ein einzelner Tipp gilt sofort
    const id = window.setTimeout(() => startTransition(() => setZ((q) => (q.steht === linie ? q : { steht: q.steht, neu: linie, geht: false }))), eilig ? TIPPPAUSE : 0)
    return () => window.clearTimeout(id)
  }, [linie, wechselt])
  const { neu, geht } = z
  useEffect(() => {
    if (neu === null) return
    // Dauert es sehr lange, macht die alte Platz für das Ladebild
    const id = window.setTimeout(geht ? () => setZ((q) => (q.neu === null ? q : { steht: q.neu, neu: null, geht: false })) : bereit, geht ? 260 : 3000)
    return () => window.clearTimeout(id)
  }, [neu, geht, bereit])
  useEffect(() => {
    ruheSetzen('wechsel', wechselt)
    return () => ruheSetzen('wechsel', false)
  }, [wechselt])
  const da = neu === null ? [z.steht] : [z.steht, neu]
  const zeigen = da.map((s): [number, ReactNode] => [s, s === linie ? children(bereit) : bilder.current.get(s)])
  useEffect(() => { bilder.current = new Map(zeigen) })
  return zeigen.map(([s, bild]) => {
    const alt = neu !== null && s !== neu
    return (
      <div key={s} className={`linien-bild ${s !== linie || alt ? `alt ${geht ? 'geht' : ''}` : ''}`} inert={s !== linie}>
        <Abschied.Provider value={alt}>{bild}</Abschied.Provider>
      </div>
    )
  })
}

/** Der Lernstand lässt sich nicht öffnen (Speicher des Browsers hängt): nicht endlos leer bleiben */
function Klemmt() {
  const [lange, setLange] = useState(false)
  useEffect(() => {
    const id = window.setTimeout(() => {
      setLange(true)
      buehneMelden('einfach')
    }, 8000)
    return () => window.clearTimeout(id)
  }, [])
  if (!lange) return null
  return (
    <main className="lernen">
      <div className="ende">
        <p className="ende-gross">{tx('Das dauert gerade ungewöhnlich lange', 'This is taking unusually long')}</p>
        <p>{tx('Dein Lernstand ist gespeichert. Lade die App einmal neu.', 'Your progress is saved. Please reload the app.')}</p>
        <button className="haupt" onClick={() => window.location.reload()}>
          {tx('Neu laden', 'Reload')}
        </button>
      </div>
    </main>
  )
}

/** Meer, Vögel, Grillen: was man an diesem Halt hört */
function Umgebung({ halt }: { halt: HaltInfo }) {
  useUmgebung(stimmungAm(halt.ort, halt.szene, stundeJetzt()))
  return null
}

export default function Strassenpfad({
  onLektion,
  onEinstufung,
  onGrammatik,
  onWiederholen,
  onKurz,
  heute,
}: {
  onLektion: (l: Lektion) => void
  onEinstufung: (linie: number) => void
  onGrammatik: (g: Grammatik) => void
  onWiederholen: () => void
  onKurz: () => void
  heute: Heute | undefined
}) {
  const breit = useBreit()
  const daten = useLiveQuery(async () => {
    const karten = await db.karten.toArray()
    const gelernt = new Set(karten.map((k) => k.wortId))
    return {
      gelernt,
      stand: await belohnungsStand(),
      grammatik: mitNachgereichten(await fertigeGrammatik(), gelernt),
      stempel: await stempelLesen(gelernt),
    }
  })
  // Gewählte Linie und gewählter Halt (null: Linie bzw. Halt des Jeepneys)
  const [linieWahl, setLinieWahl] = useState<number | null>(() => alleLinien.find((l) => l === startOrt().linie) ?? null)
  const [haltWahl, setHaltWahl] = useState<string | null>(startOrt().halt ?? null)
  useEffect(() => ortMerken({ linie: linieWahl, halt: haltWahl }), [linieWahl, haltWahl])
  const [ohneStrasse, setOhneStrasse] = useState(sparsam)
  const [offen, setOffen] = useState<Einheit | null>(null)
  // Fahrt vom letzten zum neuen aktuellen Halt (nach einer geschafften Lektion). Liegt der auf einer anderen Linie, fährt der
  // Jeepney erst auf der alten aus dem Bild (`wechsel: 'ab'`) und kommt dann auf der neuen herein (`'an'`)
  const [fahrt, setFahrt] = useState<{
    von: string
    nach: string
    los: boolean
    wechsel?: 'ab' | 'an'
  } | null>(null)
  // Halt, für den schon geprüft wurde, ob der Jeepney hinfahren muss (vorher steht er noch am alten Halt)
  const [geprueft, setGeprueft] = useState<string | null>(null)

  // Fertige Halte als Stempel merken – sie bleiben, auch wenn später neue Wörter dazukommen
  useEffect(() => { if (daten) geschafft('lernstand') }, [daten])
  useEffect(() => {
    if (!daten) return
    ;(async () => {
      const fertig = pfad.filter((e) => !e.grammatik && haltFertig(e, daten.gelernt, daten.grammatik))
      if (!(await holeEinstellung('stempel-nachtrag-2026-12', false))) {
        for (const e of pfad) {
          if (e.grammatik || fertig.includes(e)) continue
          const alt = e.lektionen
            .flatMap((l) => l.woerter)
            .filter((w) => !NACHTRAG.has(wortDatei.get(w.id) ?? ''))
          if (alt.length && alt.every((w) => daten.gelernt.has(w.id))) fertig.push(e)
        }
        await setzeEinstellung('stempel-nachtrag-2026-12', true)
      }
      await stempelSammeln(fertig.map((e) => e.id))
    })()
  }, [daten])

  const aktuellId = daten
    ? pfad.find((e) => !haltFertig(e, daten.gelernt, daten.grammatik) && !daten.stempel.has(e.id))?.id
    : undefined

  // Merken, wo der Jeepney zuletzt stand; ist der aktuelle Halt weitergerückt, fährt er hin.
  useEffect(() => {
    if (!aktuellId) return
    let abbruch = false
    holeEinstellung<string | null>('jeepneyBei', null).then((bei) => {
      if (abbruch) return
      const alt = pfad.findIndex((e) => e.id === bei)
      const neu = pfad.findIndex((e) => e.id === aktuellId)
      if (bei && alt >= 0 && alt < neu) {
        setFahrt({ von: bei, nach: aktuellId, los: false, wechsel: pfad[alt].linie === pfad[neu].linie ? undefined : 'ab' })
        setLinieWahl(null)
        setHaltWahl(null)
      }
      setGeprueft(aktuellId)
      setzeEinstellung('jeepneyBei', aktuellId)
    }).catch(() => !abbruch && setGeprueft(aktuellId))
    return () => {
      abbruch = true
    }
  }, [aktuellId])

  const bereit = !!daten && (aktuellId === undefined || geprueft !== null)
  const losfahren = () => setFahrt((f) => (f ? { ...f, los: true } : f))
  const stau = useStau({ bereit, fahrt: !!fahrt && !fahrt.los, onLosfahren: losfahren })
  // Kurz stehen lassen, dann losfahren. Wartet ein Stau, jubeln erst die Leute und der Stau schickt ihn los
  useEffect(() => {
    if (!fahrt || fahrt.los || stau.loest) return
    const t = window.setTimeout(() => setFahrt((f) => (f ? { ...f, los: true } : f)), 900)
    return () => window.clearTimeout(t)
  }, [fahrt, stau.loest])

  // Ohne Szene gibt es keine Ankunft: Dann ist der Jeepney gleich da. Auch sonst wartet „Weiter nach …“ nie ewig.
  const [ohneSzene, setOhneSzene] = useState(false)
  useEffect(() => {
    if (!fahrt?.los) return
    const t = window.setTimeout(() => setFahrt(null), ohneSzene ? 900 : 15_000)
    return () => window.clearTimeout(t)
  }, [fahrt?.los, fahrt?.wechsel, ohneSzene])

  const stauKlang = useRef<(() => void) | undefined>(undefined)
  const langerStau = stau.viele
  useEffect(() => { if (langerStau) void klaengeVorladen(['stau', 'hupe']) }, [langerStau])

  // Motorgeräusch zur Fahrt
  const sound = useRef<ReturnType<typeof motor>>(null)
  useEffect(() => {
    if (!fahrt?.los || ohneSzene) return
    const s = motor()
    sound.current = s
    s?.anlassen()
    const t = window.setTimeout(() => s?.fahren(3.2), 450)
    return () => {
      window.clearTimeout(t)
      try {
        s?.stopp()
      } catch {
        /* schon aus */
      }
    }
  }, [fahrt?.los, ohneSzene])

  useEffect(() => { if (fahrt?.wechsel === 'an') sound.current?.fahren(2.4) }, [fahrt?.wechsel])
  // Auf eine neue Linie geht es mit dem Boot, der Fähre oder dem Flugzeug
  const reise = fahrt?.los && fahrt.wechsel === 'ab' ? linieVon(pfad.find((e) => e.id === fahrt.nach)!.linie).reise : undefined
  useEffect(() => { if (reise) spielen(reise, { warten: 1500 }) }, [reise])

  // Immer dieselben Funktionen: Sonst würde die Szene bei jeder Änderung neu gezeichnet, auch mitten in der Kamerafahrt
  const szene = useRef({ onHalt: (() => {}) as (i: number) => void, onAngekommen() {} })
  const [szenenRufe] = useState(() => ({ onHalt: (i: number) => szene.current.onHalt(i), onAngekommen: () => szene.current.onAngekommen() }))

  // Gewählte Linie im Wischbereich ganz zeigen (nur der Bereich bewegt sich, nicht die Seite)
  const linienRef = useRef<HTMLElement>(null)
  // Wo der Jeepney steht. Ist alles geschafft, wartet er an der letzten Endstation
  const jeepId = fahrt
    ? fahrt.los && fahrt.wechsel !== 'ab' ? fahrt.nach : fahrt.von
    : (geprueft && geprueft !== aktuellId ? geprueft : aktuellId) ?? pfad[pfad.length - 1].id
  const jeepLinie = pfad.find((e) => e.id === jeepId)!.linie
  const gezeigteLinie = daten ? (linieWahl ?? jeepLinie) : null
  useEffect(() => {
    const leiste = linienRef.current
    const chip = leiste?.querySelector<HTMLElement>('.linien-chip.aktiv')
    if (!leiste || !chip) return
    leiste.scrollTo({ left: chip.offsetLeft - (leiste.clientWidth - chip.offsetWidth) / 2, behavior: 'smooth' })
  }, [gezeigteLinie])

  // Liegt ein Blatt darüber oder ist die Szene weggescrollt, ruht alles
  const verdeckt = !!offen || !!stau.karte
  useEffect(() => {
    ruheSetzen('blatt', verdeckt)
    return () => ruheSetzen('blatt', false)
  }, [verdeckt])
  const buehne = useRef<HTMLDivElement>(null)
  const szeneDa = bereit && stau.da
  useEffect(() => {
    if (!szeneDa || !buehne.current) return
    const io = new IntersectionObserver((e) => ruheSetzen('weg', !e[e.length - 1].isIntersecting), { rootMargin: '-24px 0px 0px 0px' })
    io.observe(buehne.current)
    return () => { io.disconnect(); ruheSetzen('weg', false) }
  }, [szeneDa])

  const schaffnerin = useSchaffnerin({
    ruhig: szeneDa && !verdeckt && !fahrt && !stau.unterwegs && !stau.laeuft && !stau.loest && linieWahl === null && haltWahl === null,
    linie: jeepLinie,
    faellig: heute?.anzahl ?? 0,
    fahrt: !!fahrt,
    stau: !!stau.hinweis,
  })
  // Ist die Schaffnerin da, spielt ihr Thema
  useMusik(szeneDa ? (schaffnerin.jetzt ? 'thema' : 'lied') : null)


  if (!daten) return <Klemmt />
  const { gelernt, stand, grammatik } = daten

  const fertig = (e: Einheit) => haltFertig(e, gelernt, grammatik)
  const aktuell = pfad.find((e) => e.id === aktuellId)
  const zustand = (e: Einheit): Zustand =>
    fertig(e) ? 'fertig' : daten.stempel.has(e.id) ? 'wieder' : e === aktuell ? 'aktuell' : 'gesperrt'
  const erledigt = (e: Einheit) => zustand(e) === 'fertig' || zustand(e) === 'wieder'
  const lektionenFertig = (e: Einheit) =>
    e.grammatik ? Number(fertig(e)) : e.lektionen.filter((l) => lektionGeschafft(l, gelernt)).length

  const nummer = linieWahl ?? jeepLinie
  const einheiten = halteDerLinie(nummer)
  const index = (id: string | null | undefined) => einheiten.findIndex((e) => e.id === id)

  // Auf anderen Linien ist die Haltestelle leer; die Szene zeigt dort den ersten Halt, auf geschafften Linien den letzten
  const jeepHier = index(jeepId) >= 0
  const jeepBei = jeepHier ? index(jeepId) : einheiten.every(erledigt) ? einheiten.length - 1 : 0

  const halte = halteMitSzene(nummer, 0, (e) => {
    const z = zustand(e)
    // Unterwegs ist der Zielhalt noch zu, er öffnet sich bei der Ankunft
    const unterwegs = fahrt && e.id === fahrt.nach
    return {
      zustand: unterwegs
        ? 'gesperrt'
        : z === 'aktuell'
          ? 'aktuell'
          : z === 'gesperrt'
            ? 'gesperrt'
            : 'fertig',
      geschafft: lektionenFertig(e),
    }
  })

  const iWahl = haltWahl && index(haltWahl) >= 0 ? index(haltWahl) : jeepBei
  const halt = halte[iWahl]
  const einheit = einheiten[iWahl]
  const linie = linieVon(nummer)
  const zielAnteil = Math.min(1, stand.xpHeute / stand.tagesziel)

  const linieWechseln = (s: number) => {
    if (fahrt) return
    setLinieWahl(s === jeepLinie ? null : s)
    setHaltWahl(null)
  }
  const haltWaehlen = (i: number) => {
    if (fahrt) return
    if (!stau.loest) stau.griff.current?.ueberspringen()
    setHaltWahl(i === jeepBei ? null : einheiten[i].id)
  }

  const zumJeepney = () => {
    if (jeepHier) return haltWaehlen(jeepBei)
    if (!stau.loest) stau.griff.current?.ueberspringen()
    setLinieWahl(null)
    setHaltWahl(null)
  }

  szene.current = {
    onHalt(i) {
      if (!fahrt && i !== iWahl) spielen('klick')
      haltWaehlen(i)
    },
    onAngekommen() {
      if (!fahrt?.los) return
      if (fahrt.wechsel === 'ab') return setFahrt({ ...fahrt, wechsel: 'an' })
      sound.current?.bremsen()
      window.setTimeout(() => setFahrt(null), 400)
    },
  }
  const amJeepney = jeepHier && iWahl === jeepBei
  const ziel = fahrt && pfad.find((e) => e.id === fahrt.nach)
  const unterwegsNach = ziel ? ortVon(ziel) : undefined
  const anreise = ziel && fahrt?.wechsel ? linieVon(ziel.linie).anreise : undefined
  const zeile = stau.hinweis && amJeepney && !fahrt && (
    <>
      <strong>{stauZeile(stau.hinweis.tage)}</strong> {tx('Mach eine, dann geht es weiter.', 'Do one and things get moving.')}
    </>
  )

  return (
    <main
      className={`strassen-pfad ${stau.unterwegs ? 'st-unterwegs' : ''}`}
      onClick={(e) => {
        // Während der Kamerafahrt überspringt jeder Tipp, auch neben die Szene
        if (stau.unterwegs && !(e.target as Element).closest('.st-szene')) stau.griff.current?.abbrechen()
      }}
    >
      {szeneDa && <Umgebung halt={halt} />}
      <div className="buehne" ref={buehne}>
        {szeneDa && ohneStrasse && (
          <div className="szene szene-neu">
            <Laden kaputt onEinfach={setOhneSzene} onWieder={() => { strasseWieder(); setOhneStrasse(false) }} />
          </div>
        )}
        {szeneDa && !ohneStrasse && (
          <Linienwechsel linie={nummer}>
          {(onBereit) => <SzenenGrenze key={nummer} onEinfach={setOhneSzene}>
            <Suspense
              fallback={
                <div className="szene szene-neu">
                  <Laden onEinfach={setOhneSzene} />
                </div>
              }
            >
              <Szene
                key={nummer}
                onBereit={onBereit}
                fest={!!fahrt}
                jeep={!jeepHier ? 'weg' : !fahrt?.los || !fahrt.wechsel ? 'da' : fahrt.wechsel === 'ab' ? 'abfahrt' : 'ankunft'}
                linie={nummer}
                halte={halte}
                position={jeepBei}
                blick={fahrt ? jeepBei : iWahl}
                onHalt={szenenRufe.onHalt}
                onAngekommen={szenenRufe.onAngekommen}
                untenFrei={12}
                onEinfach={setOhneSzene}
                stau={stau.stau}
                an={stau.an && jeepHier && fahrt?.wechsel !== 'an'}
                derb={stau.derb}
                ton={stau.ton}
                griff={stau.griff}
                {...stau.rufe}
              />
            </Suspense>
          </SzenenGrenze>}
          </Linienwechsel>
        )}
        {breit && zeile && !stau.unterwegs && !stau.laeuft && !stau.weg && <p className="st-schild">{zeile}</p>}
        {(jeepHier ? stau.viele : breit) && !stau.laeuft && !stau.unterwegs && !stau.loest && !fahrt && !ohneSzene && (
          <button
            type="button"
            className="st-ansehen"
            onClick={(e) => {
              if (!amJeepney) return zumJeepney()
              stauKlang.current?.()
              if (stau.weg) return stau.griff.current?.zumJeepney()
              stauKlang.current = spielen('stau')
              // Bis die Strecke gezeichnet ist, vergeht ein Moment: Der Knopf zeigt gleich, dass er getroffen wurde
              const knopf = e.currentTarget
              knopf.setAttribute('aria-busy', 'true')
              void stau.griff.current?.fahrt('ruhig').catch(() => {}).finally(() => knopf.removeAttribute('aria-busy'))
            }}
          >
            {!amJeepney || stau.weg ? tx('Zum Jeepney', 'To the jeepney') : tx('Stau ansehen', 'See the jam')}
          </button>
        )}
      </div>
      <div className="st-unterzeile" aria-hidden={!stau.unterwegs}>
        {zeile && <p className="st-zeile">{zeile}</p>}
        <span>{tx('Tippen zum Überspringen', 'Tap to skip')}</span>
      </div>

      {breit ? (
        <Fahrplan
          linien={alleLinien.map((s) => {
            const h = halteDerLinie(s)
            return { linie: s, fertig: h.filter(erledigt).length, halte: h.length }
          })}
          linie={nummer}
          halte={halte}
          wahl={iWahl}
          jeep={jeepHier ? jeepBei : null}
          zustand={zustand(einheit)}
          unterwegsNach={unterwegsNach}
          anreise={anreise && tx(anreise.de, anreise.en)}
          stand={stand}
          woerter={gelernt.size}
          heute={heute}
          onLinie={linieWechseln}
          onHalt={haltWaehlen}
          onOeffnen={() => setOffen(einheit)}
          onEinstufung={einheiten.every(erledigt) ? undefined : () => onEinstufung(nummer)}
          onWiederholen={onWiederholen}
          onKurz={onKurz}
        />
      ) : (
        <>
          <nav className="linien-wahl" ref={linienRef} aria-label={tx('Linien', 'Routes')}>
            {alleLinien.map((s) => {
              const h = halteDerLinie(s)
              const fertigAnteil = h.filter(erledigt).length
              return (
                <button
                  key={s}
                  className={`linien-chip ${s === nummer ? 'aktiv' : ''}`}
                  onClick={() => linieWechseln(s)}
                  aria-pressed={s === nummer}
                >
                  <span className="linien-nummer">{s}</span>
                  <span className="linien-chip-text">
                    <strong>{linieVon(s).name}</strong>
                    <small>
                      {fertigAnteil}/{h.length}
                    </small>
                  </span>
                </button>
              )
            })}
          </nav>

          <div className="pfad-raster">
            {fahrt ? (
              <section className="halt-info unterwegs" key="unterwegs">
                <p className="halt-kicker">
                  {tx('Linie', 'Route')} {nummer} · {linie.name}
                </p>
                <h1 className="halt-titel">
                  {tx('Weiter nach', 'On to')} {unterwegsNach}
                  <span className="punkte" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                </h1>
                {anreise && <p className="halt-leise">{tx(anreise.de, anreise.en)}</p>}
              </section>
            ) : (
              <HaltInfoBereich
                key={`${nummer}-${iWahl}`}
                halt={halt}
                einheit={einheit}
                zustand={zustand(einheit)}
                linie={nummer}
                naechster={halte[iWahl + 1]}
                zurueck={iWahl > 0 ? () => haltWaehlen(iWahl - 1) : undefined}
                vor={iWahl < halte.length - 1 ? () => haltWaehlen(iWahl + 1) : undefined}
                zumJeepney={amJeepney ? undefined : zumJeepney}
                onOeffnen={() => setOffen(einheit)}
                heute={heute}
                onKurz={onKurz}
                stau={zeile && stau.hinweis && <strong>{stauKurz(stau.hinweis.tage)}</strong>}
              />
            )}

            <div className="pfad-unten">
              <SicherungsHinweis />
              <section className="statusleiste">
                <div className={`status ${stand.heuteAktiv ? 'an' : ''}`}>
                  <span className="status-wert serie">
                    <Flamme /> {stand.serie}
                  </span>
                  <span className="status-text">
                    {stand.serie === 1 ? tx('Tag Serie', 'day streak') : tx('Tage Serie', 'day streak')}
                  </span>
                </div>
                <div className="status">
                  <Ring anteil={zielAnteil} />
                  <span className="status-text">
                    {Math.min(stand.xpHeute, stand.tagesziel)}/{stand.tagesziel} {tx('XP heute', 'XP today')}
                  </span>
                </div>
                <div className="status">
                  <span className="status-wert woerter">
                    <Buch /> {gelernt.size}
                  </span>
                  <span className="status-text">{tx('Wörter', 'words')}</span>
                </div>
              </section>

              {!einheiten.every(erledigt) && (
                <button className="einstufung-knopf" onClick={() => onEinstufung(nummer)}>
                  {tx('Schon bekannt? Einstufungstest', 'Know these already? Placement test')}
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {stau.karte && <Karte t={stau.karte} zu={stau.karteZu} />}
      {schaffnerin.jetzt && (
        <Suspense>
          <Schaffnerin
            anlass={schaffnerin.jetzt.anlass}
            start={schaffnerin.jetzt.erste && aktuell?.lektionen[0] ? () => onLektion(aktuell.lektionen[0]) : undefined}
            onDa={schaffnerin.jetzt.anlass.art === 'einfuehrung' ? undefined : schaffnerin.merken}
            onEnde={(gesehen) => {
              if (gesehen && schaffnerin.jetzt?.anlass.art === 'einfuehrung') schaffnerin.merken()
              schaffnerin.weg(gesehen)
            }}
          />
        </Suspense>
      )}
      {offen?.grammatik && (
        <GrammatikBlatt
          einheit={offen}
          grammatik={offen.grammatik}
          zustand={zustand(offen)}
          onStart={(g) => {
            setOffen(null)
            onGrammatik(g)
          }}
          onSchliessen={() => setOffen(null)}
        />
      )}
      {offen && !offen.grammatik && (
        <HaltBlatt
          einheit={offen}
          sperre={sperrendeGrammatik(offen, grammatik)}
          onZurSperre={(e) => {
            setOffen(e)
            if (e.linie === nummer) setHaltWahl(e.id)
          }}
          zustand={zustand(offen)}
          gelernt={gelernt}
          onStart={(l) => {
            setOffen(null)
            onLektion(l)
          }}
          onSchliessen={() => setOffen(null)}
        />
      )}
    </main>
  )
}

function HaltInfoBereich({
  halt,
  einheit,
  zustand,
  linie,
  naechster,
  zurueck,
  vor,
  zumJeepney,
  onOeffnen,
  heute,
  onKurz,
  stau,
}: {
  halt: HaltInfo
  einheit: Einheit
  zustand: Zustand
  linie: number
  naechster?: HaltInfo
  zurueck?: () => void
  vor?: () => void
  zumJeepney?: () => void
  onOeffnen: () => void
  heute: Heute | undefined
  onKurz: () => void
  /** Hinweis auf den Stau, steht dann statt der Angaben zum Halt */
  stau: ReactNode
}) {
  const w = wahrzeichenVon(halt.ort)
  const knopf = halt.grammatik
    ? zustand === 'fertig'
      ? tx('Nochmal üben', 'Practise again')
      : tx('Erklärung lesen', 'Read the explanation')
    : zustand === 'fertig'
      ? tx('Nochmal üben', 'Practise again')
      : zustand === 'gesperrt'
        ? tx('Halt ansehen', 'View this stop')
        : tx('Lektion starten', 'Start lesson')
  return (
    <section className="halt-info">
      <div className="halt-kopfzeile">
        <p className="halt-kicker">
          {tx('Linie', 'Route')} {linie} · {tx('Halt', 'Stop')} {halt.nummer} {tx('von', 'of')}{' '}
          {halt.vonInsgesamt}
          {zustand === 'fertig' || zustand === 'wieder' ? ` · ${tx('geschafft', 'done')}` : ''}
        </p>
        <div className="halt-blaettern">
          <button onClick={zurueck} disabled={!zurueck} aria-label={tx('Voriger Halt', 'Previous stop')}>
            ‹
          </button>
          <button onClick={vor} disabled={!vor} aria-label={tx('Nächster Halt', 'Next stop')}>
            ›
          </button>
        </div>
      </div>
      <h1 className={`halt-titel${halt.ort.length + einheitTitel(einheit).length + (halt.grammatik ? 11 : 0) > 21 ? ' lang' : ''}`}>
        {halt.ort}{' '}
        <span>
          – {halt.grammatik ? `${tx('Grammatik', 'Grammar')}: ` : ''}
          {einheitTitel(einheit)}
        </span>
      </h1>
      {stau ? <p className="st-zeile">{stau}</p> : (
      <p className="halt-leise">
        {halt.grammatik
          ? tx(
              'Pflichthalt · kurze Erklärung mit Übungen',
              'Required stop · short explanation with exercises',
            )
          : `${anzahl(halt.woerter, 'Wort', 'Wörter', 'word', 'words')}${w ? ` · ${tx('Wahrzeichen', 'Landmark')}: ${w}` : ''}`}
        {zustand === 'wieder' && ` · ${tx('neue Wörter dazugekommen', 'new words added')}`}
      </p>
      )}
      {!halt.grammatik && (
        <div className="halt-fortschritt">
          <div className="balken" aria-hidden="true">
            <span
              style={{
                width: `${(halt.geschafft / Math.max(1, halt.lektionen)) * 100}%`,
              }}
            />
          </div>
          <span className="zahl">
            {halt.geschafft}/{halt.lektionen}{' '}
            {halt.lektionen === 1 ? tx('Lektion', 'lesson') : tx('Lektionen', 'lessons')}
          </span>
        </div>
      )}
      <div className="start-reihe">
        <button className={`haupt ${zustand === 'gesperrt' ? 'zweit' : ''}`} onClick={onOeffnen}>
          {knopf}
        </button>
        <KurzKnopf heute={heute} onClick={onKurz} />
      </div>
      {zumJeepney ? (
        <button className="halt-danach als-knopf" onClick={zumJeepney}>
          <span>{tx('Zurück zum Jeepney', 'Back to the jeepney')}</span>
        </button>
      ) : (
        naechster && (
          <p className="halt-danach">
            {naechster.zustand === 'gesperrt' && <span className="schloss" aria-hidden="true" />}
            <span>
              {tx('Danach', 'Next')}: <strong>{naechster.ort}</strong> ·{' '}
              {naechster.grammatik ? `${tx('Grammatik', 'Grammar')}: ` : ''}
              {naechster.thema}
            </span>
          </p>
        )
      )}
      {!naechster && !zumJeepney && (
        <p className="halt-danach">
          <span>
            {linie < alleLinien[alleLinien.length - 1]
              ? tx(
                  'Endstation dieser Linie – weiter geht es auf der nächsten.',
                  'End of this route – carry on with the next one.',
                )
              : tx(
                  'Endstation – weitere Linien kommen mit neuen Wörtern dazu.',
                  'End of the line – more routes come with new words.',
                )}
          </span>
        </p>
      )}
    </section>
  )
}

/** „5 Minuten“ für unterwegs: neben dem Hauptknopf, aber klar die Nebenrolle. */
function KurzKnopf({ heute, onClick }: { heute: Heute | undefined; onClick: () => void }) {
  const sprache = useSprache()
  const n = heute?.anzahl ?? 0
  const nur = heute && nurRichtung(heute.wahl, sprache, true)
  return (
    <button
      className="kurz-knopf"
      disabled={n === 0}
      onClick={onClick}
      aria-label={`${tx('5 Minuten wiederholen, das Wichtigste zuerst', 'Review for 5 minutes, most important first')}, ${tx(`${n} fällig`, `${n} due`)}${nur ? `, ${nur}` : ''}`}
    >
      <UhrSymbol />
      <span>
        <strong>{tx('5 Minuten', '5 minutes')}</strong>
        <small>{n === 0 ? tx('nichts fällig', 'nothing due') : nur ? `${n} · ${nur}` : tx(`${n} fällig`, `${n} due`)}</small>
      </span>
    </button>
  )
}
