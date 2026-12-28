import { Formatiert } from './Formatiert'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Rating, type Grade } from 'ts-fsrs'
import {
  type Abdruck,
  type Heute,
  type RichtungsWahl,
  andereRichtung,
  bewerten,
  naechsteKarte,
  NEU_JE_RUNDE,
  neueKarten,
  zaehlen,
  zuruecknehmen,
  type Lernkarte,
} from './lernen'
import { beziehung } from './aehnlich'
import { db, type Richtung } from './db'
import { fertigeGrammatik } from './grammatikDaten'
import { useLernUhr } from './lernzeit'
import { auswahl, heisst, pruefe, type Pruefung } from './pruefen'
import { knopfWirktSelbst, Kuerzel, NeuesWort, NichtGesucht, WeissNicht, type Antwort, type Ausgang } from './Lektion'
import PaarTraining from './PaarTraining'
import { satzFrage, wortImSatzRichtig, type SatzFrage } from './saetze'
import { LueckenSatz, SatzBauen, SatzTippen } from './Satzaufgaben'
import { ErgebnisZeichen } from './Symbole'
import { paareLaden, verwechslungMerken, verwechslungStreichen, type Paar } from './verwechslung'
import { wortStaende, type WortStand } from './wortstand'
import { AbfrageSchalter, modi, nurRichtung, richtungen, useAbfrage } from './Schalter'
import {
  anzahl,
  bedeutung,
  spracheInfo,
  themaName,
  tx,
  useSprache,
  wortartVon,
} from './sprache'
import type { VokabelSet } from './sets'
import { alleWoerter, wortNachId, type Wort } from './vokabeln'
import { Vorlesen } from './Aussprache'
import { hatTon } from './aufnahmen'
import { HoerFeld } from './Hoeren'
import { ANTEIL_WIEDERHOLEN, pruefeGehoert } from './hoerplan'
import { useKeinTon } from './keinTon'
import { klang, spielen, toeneAn } from './klang'
import { hoerbar } from './tonspeicher'
import { FLUG_MS, Rueckgaengig, Rueckseite, Wischkarte } from './Wischkarte'

const PAARE_PRO_SITZUNG = 3 // verwechselte Paare, die beim Wiederholen von selbst kommen
const VORSTELLEN = 3 // so viele neue Wörter eines Sets werden am Stück vorgestellt, bevor sie abgefragt werden
const PAUSE_NACH = 20 // nach so vielen Karten fragt die App, ob es für heute reicht …
const PAUSE_AB = 5 // … aber nicht, wenn es ohnehin gleich geschafft ist

/** Die letzte Antwort: was sie gespeichert hat und wie die Sitzung davor aussah. */
interface Letzte {
  abdruck: Abdruck
  verwechslung: string | null
  gewusst: boolean
  davor: { karte: Lernkarte; neue: Lernkarte[]; geschafft: number; gelernt: number; ergebnis: { richtig: number; wackelig: Wort[] } }
}

export default function Lernsitzung({
  set,
  minuten,
  onEnde,
}: {
  set?: VokabelSet | null // nur dieses Set, sonst alles, was fällig ist
  minuten?: number // „5 Minuten“: das Wichtigste zuerst, danach ist Schluss
  onEnde: () => void
}) {
  const nur = useMemo(() => (set ? new Set(set.woerter.map((w) => w.id)) : undefined), [set])
  const [neue, setNeue] = useState<Lernkarte[]>([]) // auf Wunsch: neue Wörter des Sets
  const [unbekannt, setUnbekannt] = useState(0)
  const [gezeigt, setGezeigt] = useState<ReadonlySet<string>>(new Set()) // neue Wörter, die schon vorgestellt sind
  const [gruppe, setGruppe] = useState<Wort[]>([]) // die mit dem ersten zusammen vorgestellt werden
  const abfrage = useAbfrage()
  const sprache = useSprache()
  const [extra, setExtra] = useState<Richtung | null>(null) // auf Wunsch danach noch die andere Richtung, ohne die Einstellung zu ändern
  const wahl: RichtungsWahl | undefined = abfrage && (extra ?? abfrage.richtung)

  const [karte, setKarte] = useState<Lernkarte | null | undefined>(undefined)
  const [aufgedeckt, setAufgedeckt] = useState(false)
  const [geschafft, setGeschafft] = useState(0)
  const [speichert, setSpeichert] = useState(false)
  const sperre = useRef(false) // nie zwei Antworten zugleich speichern, auch nicht bei schnellem Doppeltippen
  const [letzte, setLetzte] = useState<Letzte | null>(null)
  const [zurueck, setZurueck] = useState<{ karte: Lernkarte; von: 1 | -1 } | null>(null) // gerade zurückgeholt
  const verwechslung = useRef<Promise<string | null> | null>(null) // Eintrag zur offenen Karte
  const [heute, setHeute] = useState<Heute | null>(null) // dieselbe Zählung wie überall sonst in der App
  const offen = heute?.anzahl ?? 0
  const [andere, setAndere] = useState(0) // so viele wären in der anderen Richtung noch dran
  const [pause, setPause] = useState(false)
  const [schalterOffen, setSchalterOffen] = useState(false)

  // Antwort-Zustand für Auswahl und Tippen
  const [gewaehlt, setGewaehlt] = useState<string | null>(null)
  const [eingabe, setEingabe] = useState('')
  const [pruefung, setPruefung] = useState<Pruefung | null>(null)
  const [vorschlag, setVorschlag] = useState<Grade | null>(null)
  const [aufgegeben, setAufgegeben] = useState(false)

  const uhr = useLernUhr()
  useEffect(() => uhr.beobachten(), [uhr])
  const [gelernt, setGelernt] = useState(0) // Lernzeit in dieser Sitzung (ms)
  const [grenze, setGrenze] = useState(minuten ? minuten * 60_000 : Infinity)
  const [ergebnis, setErgebnis] = useState<{ richtig: number; wackelig: Wort[] }>({ richtig: 0, wackelig: [] })

  // Was man schon kann, einmal am Anfang: für Sätze, die Reihenfolge und die verwechselten Paare
  const [wissen, setWissen] = useState<{
    staende: Map<string, WortStand>
    bekannt: Set<string>
    grammatik: Set<string>
    ton: Set<string> // was sich jetzt anhören lässt
  } | null>(null)
  const [paare, setPaare] = useState<Paar[]>([])
  useEffect(() => {
    ;(async () => {
      const staende = await wortStaende()
      const offene = await paareLaden()
      setPaare(
        set
          ? set.id === 'verwechselt'
            ? offene
            : []
          : offene.filter((p) => p.dran).slice(0, minuten ? 1 : PAARE_PRO_SITZUNG),
      )
      const bekannt = new Set((await db.karten.toArray()).map((k) => k.wortId))
      setWissen({ staende, bekannt, grammatik: await fertigeGrammatik(), ton: await hoerbar([...bekannt]) })
    })()
  }, [set, minuten])

  const naechsteFaellige = useCallback(
    (w: RichtungsWahl, letzteId?: string) => naechsteKarte(w, letzteId, nur, minuten ? wissen?.staende : undefined),
    [nur, minuten, wissen],
  )
  /** Am Ende: Was gäbe es noch? Neue Wörter des Sets und, wenn nur eine Richtung geübt wird, die andere. */
  const zaehleUebriges = useCallback(
    async (w: RichtungsWahl) => {
      setAndere(w === 'beide' ? 0 : (await zaehlen(andereRichtung(w), nur)).anzahl)
      if (set) setUnbekannt((await neueKarten(set.woerter, w, Infinity)).length)
    },
    [set, nur],
  )
  const begonnen = useRef(false)
  const laden = useCallback(
    async (w: RichtungsWahl) => {
      const k = await naechsteFaellige(w)
      // Ein Set mit lauter neuen Wörtern fängt gleich mit ihnen an, statt erst „nichts mehr dran“ zu sagen
      const [erste, ...rest] = !k && set && !begonnen.current ? await neueKarten(set.woerter, w) : []
      begonnen.current = true
      if (erste) setNeue(rest)
      setKarte(k ?? erste ?? null)
      setHeute(await zaehlen(w, nur))
      if (!k) zaehleUebriges(w)
    },
    [nur, set, naechsteFaellige, zaehleUebriges],
  )

  const neueStarten = async () => {
    if (!set || !wahl) return
    const [erste, ...rest] = await neueKarten(set.woerter, wahl)
    if (!erste) return
    setNeue(rest)
    setKarte(erste)
  }

  // Neue Karte laden beim Start und wenn die Richtung umgestellt wird
  useEffect(() => {
    if (wahl && wissen) laden(wahl)
  }, [wahl, laden, wissen])

  // „Gemischt“: pro Karte zufällig Auswahl oder Eintippen
  const modus = useMemo(
    () => (abfrage?.modus === 'gemischt' ? (Math.random() < 0.5 ? 'auswahl' : 'tippen') : abfrage?.modus),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [karte, abfrage?.modus],
  )

  // Wörter, die sicher sitzen, kommen in einem Satz dran (nicht beim Aufdecken, da gibt es nichts einzusetzen)
  const frage = useMemo<SatzFrage | null>(
    () =>
      karte?.karte && wissen && modus && modus !== 'aufdecken'
        ? satzFrage(karte.karte, wissen.staende.get(karte.wort.id), wissen.bekannt, wissen.grammatik)
        : null,
    [karte, modus, wissen],
  )
  // Ab und zu wird die Karte nur gehört statt gelesen. Beim Tipp auf „Gerade kein Ton“ steht sofort das Wort da
  const ohneTon = useKeinTon()
  const [kaputt, setKaputt] = useState<Lernkarte | null>(null)
  const gewuerfelt = useMemo(
    () => !!karte?.karte && karte.richtung === 'hil-de' && hatTon(karte.wort.id) && Math.random() < ANTEIL_WIEDERHOLEN,
    [karte],
  )
  const hoert = gewuerfelt && !frage && !ohneTon && kaputt !== karte && toeneAn() && !!wissen?.ton.has(karte!.wort.id)
  const [satzAusgang, setSatzAusgang] = useState<Ausgang | null>(null)

  // Bei neuer Karte oder anderem Modus: Antwort zurücksetzen
  useEffect(() => {
    // Eine zurückgeholte Karte liegt wieder umgedreht da, wie vor dem Wischen
    setAufgedeckt(modus === 'aufdecken' && !!karte && zurueck?.karte === karte)
    verwechslung.current = null
    setGewaehlt(null)
    setEingabe('')
    setPruefung(null)
    setVorschlag(null)
    setAufgegeben(false)
    setSatzAusgang(null)
  }, [karte, modus, zurueck])

  const optionen = useMemo(
    () => (karte && modus === 'auswahl' ? auswahl(karte.wort, karte.richtung, alleWoerter) : []),
    [karte, modus],
  )

  const merkeVerwechslung = useCallback((gefragt: string, gegeben: string) => {
    verwechslung.current = verwechslungMerken(gefragt, gegeben).catch(() => null)
  }, [])
  const streicheVerwechslung = useCallback(async () => {
    const eintrag = await verwechslung.current
    verwechslung.current = null
    if (eintrag) await verwechslungStreichen(eintrag)
  }, [])

  const bewerte = useCallback(
    async (b: Grade) => {
      if (!karte || !wahl || sperre.current) return
      sperre.current = true
      setSpeichert(true)
      try {
        const flug = modus === 'aufdecken' ? new Promise((r) => setTimeout(r, FLUG_MS)) : null
        const dauer = uhr.abholen()
        const abdruck = await bewerten(karte, b, { dauer, zweite: wahl === 'beide' })
        const bisher = gelernt + dauer
        const naechste = neue[0] as Lernkarte | undefined
        const zeitUm = bisher >= grenze // nicht mitten in der Karte, sondern jetzt
        const eintrag = await verwechslung.current
        const k = zeitUm ? null : (naechste ?? (await naechsteFaellige(wahl, `${karte.wort.id}|${karte.richtung}`)))
        const danach = await zaehlen(wahl, nur)
        await flug
        setLetzte({ abdruck, verwechslung: eintrag, gewusst: b > Rating.Again, davor: { karte, neue, geschafft, gelernt, ergebnis } })
        setZurueck(null)
        setGelernt(bisher)
        setGeschafft(geschafft + 1)
        setErgebnis({
          richtig: ergebnis.richtig + (b > Rating.Again ? 1 : 0),
          wackelig:
            b === Rating.Again && !ergebnis.wackelig.includes(karte.wort) ? [...ergebnis.wackelig, karte.wort] : ergebnis.wackelig,
        })
        if (naechste && !zeitUm) setNeue(neue.slice(1))
        setHeute(danach)
        setPause(!minuten && !!k && (geschafft + 1) % PAUSE_NACH === 0 && danach.anzahl + neue.length >= PAUSE_AB)
        setAufgedeckt(false) // im selben Zug, sonst blitzt die Lösung der nächsten Karte auf
        setKarte(k)
        if (!k && !zeitUm) zaehleUebriges(wahl)
      } finally {
        sperre.current = false
        setSpeichert(false)
      }
    },
    [karte, wahl, modus, uhr, gelernt, neue, grenze, naechsteFaellige, zaehleUebriges, nur, geschafft, ergebnis, minuten],
  )

  /** Letzte Antwort zurücknehmen: Termin, Punkte und Sitzung sind danach wie vorher. */
  const nimmZurueck = useCallback(async () => {
    if (!letzte || !wahl || sperre.current) return
    sperre.current = true
    setSpeichert(true)
    spielen('rueckgaengig')
    try {
      await streicheVerwechslung() // eine schon beantwortete, noch offene Karte wird ebenfalls frisch gestellt
      if (await zuruecknehmen(letzte.abdruck, letzte.verwechslung)) {
        const { davor } = letzte
        setHeute(await zaehlen(wahl, nur))
        const wieder = { ...davor.karte }
        setZurueck({ karte: wieder, von: letzte.gewusst ? 1 : -1 })
        setAufgedeckt(modus === 'aufdecken')
        setKarte(wieder)
        setNeue(davor.neue)
        setGeschafft(davor.geschafft)
        setGelernt(davor.gelernt)
        setErgebnis(davor.ergebnis)
        setPause(false)
      }
      setLetzte(null)
    } finally {
      sperre.current = false
      setSpeichert(false)
    }
  }, [letzte, wahl, nur, modus, streicheVerwechslung])

  // Beim Tippen: Die App lag falsch, die Antwort zählt doch als gewusst
  const dochRichtig = useCallback(async () => {
    await streicheVerwechslung()
    await bewerte(Rating.Good)
  }, [streicheVerwechslung, bewerte])

  // Beantwortet ist beantwortet, auch wenn man vor „Weiter“ schließt
  const schliessen = useCallback(async () => {
    if (aufgedeckt && vorschlag) await bewerte(vorschlag)
    onEnde()
  }, [aufgedeckt, vorschlag, bewerte, onEnde])

  const waehle = useCallback(
    (id: string) => {
      if (!karte || aufgedeckt) return
      setGewaehlt(id)
      setVorschlag(id === karte.wort.id ? Rating.Good : Rating.Again)
      if (id === karte.wort.id) klang.richtig()
      else klang.falsch()
      if (id !== karte.wort.id) merkeVerwechslung(karte.wort.id, id)
      setAufgedeckt(true)
    },
    [karte, aufgedeckt, merkeVerwechslung],
  )

  // „Weiß ich nicht“: Lösung zeigen, zählt wie eine falsche Antwort
  const aufgeben = useCallback(() => {
    if (!karte || aufgedeckt) return
    klang.falsch()
    setAufgegeben(true)
    if (modus === 'tippen') setPruefung({ ergebnis: 'falsch' })
    if (modus === 'auswahl') setGewaehlt('?')
    setVorschlag(Rating.Again)
    setAufgedeckt(true)
  }, [karte, aufgedeckt, modus])

  const satzAntwort: Antwort = (ergebnis, loesung, wortId, grund, aufgegeben, teile, gegeben) => {
    if (!karte || !frage || aufgedeckt) return
    if (gegeben) merkeVerwechslung(karte.wort.id, gegeben)
    klang[ergebnis]()
    setSatzAusgang({ ergebnis, loesung, wortId, grund, aufgegeben, teile, satz: frage.satz })
    // Lag der Fehler woanders im Satz, war das gefragte Wort trotzdem gewusst
    const wortOk = !aufgegeben && !!teile && wortImSatzRichtig(frage.satz, karte.wort, teile)
    setVorschlag(ergebnis !== 'falsch' || wortOk ? Rating.Good : Rating.Again)
    setAufgedeckt(true)
  }

  function pruefeEingabe(e: React.FormEvent) {
    e.preventDefault()
    if (!karte || aufgedeckt || !eingabe.trim()) return
    const p = (hoert ? pruefeGehoert : pruefe)(eingabe, karte.wort, karte.richtung)
    setPruefung(p)
    klang[p.ergebnis]()
    if (p.anderes) merkeVerwechslung(karte.wort.id, p.anderes.id)
    setVorschlag(p.ergebnis === 'falsch' ? Rating.Again : Rating.Good) // ein kleiner Tippfehler zählt als gewusst
    setAufgedeckt(true)
  }

  // Ganz neue Wörter eines Sets erst zeigen, immer ein paar am Stück, dann abfragen
  const zeigen = karte && karte.karte === null ? (gezeigt.has(karte.wort.id) ? gruppe.find((w) => !gezeigt.has(w.id)) : karte.wort) : undefined

  // Tastatur: 1–4 wählen, Enter oder Leertaste weiter. „Aufdecken“ hat seine eigenen Tasten (Wischkarte.tsx)
  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      if (!karte || zeigen || paare.length || e.repeat) return
      if (pause) {
        if ((e.key !== 'Enter' && e.key !== ' ') || knopfWirktSelbst(e.target as HTMLElement)) return
        e.preventDefault()
        return setPause(false)
      }
      if (modus === 'aufdecken') return
      if (aufgedeckt) {
        if ((e.key !== 'Enter' && e.key !== ' ') || !vorschlag || knopfWirktSelbst(e.target as HTMLElement)) return
        e.preventDefault()
        return void bewerte(vorschlag)
      }
      if (frage || (e.target as HTMLElement).tagName === 'INPUT') return // Satz und Textfeld haben ihre eigenen Tasten
      if (e.key === 'Escape') return aufgeben()
      const o = modus === 'auswahl' && ['1', '2', '3', '4'].includes(e.key) && optionen[Number(e.key) - 1]
      if (o) waehle(o.id)
    }
    window.addEventListener('keydown', taste)
    return () => window.removeEventListener('keydown', taste)
  }, [karte, aufgedeckt, modus, optionen, vorschlag, waehle, bewerte, aufgeben, frage, paare, pause, zeigen])

  // Alles für heute geschafft
  const amEnde = karte === null && geschafft > 0 && offen === 0
  useEffect(() => { if (amEnde) spielen(set ? 'geschafft' : 'tagfertig', { warten: 600 }) }, [amEnde, set])

  // Verwechselte Paare zuerst, solange man noch frisch ist
  if (paare.length && wissen)
    return (
      <PaarTraining
        key={paare[0].id}
        paar={paare[0]}
        bekannt={wissen.bekannt}
        tippen={abfrage?.modus === 'tippen' || abfrage?.modus === 'gemischt'}
        weitere={paare.length - 1}
        vorspann={
          set
            ? set.titel
            : tx('Zuerst zwei Wörter, die du oft verwechselst', 'First, two words you often mix up')
        }
        onFertig={() => {
          setGelernt((ms) => ms + uhr.abholen())
          setPaare((p) => p.slice(1))
        }}
        onAbbruch={onEnde}
      />
    )

  if (karte === undefined || !modus || !wahl) return null

  const rest = offen + neue.length + (karte?.karte === null ? 1 : 0)
  const gesamt = geschafft + rest
  const nochmal = heute?.nochmal ?? 0
  const restMinuten = Math.max(1, Math.ceil((grenze - gelernt) / 60_000))
  const kopfleiste = (
    <>
      <div className="lektion-kopf">
        <button className="schliessen" onClick={schliessen} aria-label={tx('Wiederholen beenden', 'End review')}>
          ✕
        </button>
        <div className="fortschritt-balken">
          <span
            style={{
              width: `${karte === null ? 100 : minuten ? Math.min(100, (100 * gelernt) / grenze) : gesamt ? Math.round((100 * geschafft) / gesamt) : 100}%`,
            }}
          />
        </div>
        <span className="wh-zaehler" data-stand={`${geschafft}/${gesamt}`}>
          {!minuten
            ? karte && (
                <>
                  {tx(`noch ${rest}`, `${rest} left`)}
                  {/* Nicht Gewusstes kommt heute noch einmal: Dann bleibt die Zahl stehen, und hier steht, warum */}
                  {nochmal > 0 && <small>{tx(`davon ${nochmal} noch mal`, `${nochmal} again`)}</small>}
                </>
              )
            : karte
              ? tx(`noch ${restMinuten} Min.`, `${restMinuten} min left`)
              : ''}
        </span>
      </div>
      <div className="lektion-zeile">
        {letzte ? (
          <Rueckgaengig onClick={nimmZurueck} />
        ) : (
          <p className="lektion-titel">
            {set
              ? `${tx('Lernen', 'Learn')} · ${set.titel}`
              : minuten
                ? tx(`${minuten} Minuten`, `${minuten} minutes`)
                : tx('Wiederholen', 'Review')}
          </p>
        )}
        {abfrage && (
          <button
            className={`modus-chip ${schalterOffen ? 'offen' : ''}`}
            onClick={(e) => {
              e.currentTarget.blur()
              setSchalterOffen((o) => !o)
            }}
            aria-expanded={schalterOffen}
          >
            {modi().find((m) => m.wert === abfrage.modus)?.text} ·{' '}
            {richtungen(sprache).find((r) => r.wert === wahl)?.text} ▾
          </button>
        )}
      </div>
      {schalterOffen && (
        <div className="lektion-schalter">
          <AbfrageSchalter richtung={wahl} onRichtung={() => setExtra(null)} />
        </div>
      )}
    </>
  )

  if (pause && karte)
    return (
      <main className="lernen">
        {kopfleiste}
        <div className="ende">
          <p className="ende-gross">{tx(`Schon ${geschafft}!`, `${geschafft} already!`)}</p>
          <p>{tx(`Noch ${rest}. Weiter oder für heute genug?`, `${rest} to go. Carry on, or enough for today?`)}</p>
          <button className="haupt" onClick={() => setPause(false)}>
            {tx('Weiter', 'Carry on')}
          </button>
          <button className="neben" onClick={onEnde}>
            {tx('Für heute genug', 'Enough for today')}
          </button>
          <p className="hinweis">{tx('Alles ist gespeichert, der Rest wartet auf dich.', 'Everything is saved, the rest will wait for you.')}</p>
        </div>
      </main>
    )

  if (karte === null) {
    const spaeter = heute?.spaeter ?? 0
    const warten = heute?.warten ?? 0
    const nurJetzt = spaeter > 0
    return (
      <main className="lernen">
        {kopfleiste}
        <div className="ende">
          <p className="ende-gross">Salamat!</p>
          {geschafft > 0 && <Ergebnis antworten={geschafft} zeitMs={gelernt} {...ergebnis} />}
          <p>
            {offen > 0
              ? tx(
                  `Die Zeit ist um. Noch ${anzahl(offen, 'Wort', 'Wörter', '', '')} für später.`,
                  `Time’s up. ${anzahl(offen, '', '', 'word', 'words')} left for later.`,
                )
              : set
                ? nurJetzt
                  ? tx('Dieses Set ist fürs Erste fertig.', 'This set is done for now.')
                  : tx('Dieses Set ist für heute fertig.', 'This set is done for today.')
                : wahl === 'beide'
                  ? nurJetzt
                    ? tx('Fürs Erste ist alles wiederholt.', 'All reviewed for now.')
                    : tx('Für heute ist alles wiederholt.', 'All reviewed for today.')
                  : tx('In dieser Richtung ist alles wiederholt.', 'All reviewed in this direction.')}
            {offen === 0 &&
              nurJetzt &&
              ` ${tx(
                `${anzahl(spaeter, 'Wort wird', 'Wörter werden', '', '')} heute noch fällig.`,
                `${anzahl(spaeter, '', '', 'word', 'words')} will be due later today.`,
              )}`}
            {warten > 0 && !(minuten && offen > 0) &&
              ` ${tx(
                `Jedes Wort kommt pro Tag nur in einer Richtung dran, ${anzahl(warten, 'Wort wartet', 'Wörter warten', '', '')} deshalb bis morgen.`,
                `Each word comes up in only one direction per day, so ${anzahl(warten, '', '', 'word waits', 'words wait')} until tomorrow.`,
              )}`}
          </p>
          {minuten && offen > 0 && (
            <button
              className="neben"
              onClick={() => {
                setGrenze(gelernt + minuten * 60_000)
                laden(wahl)
              }}
            >
              {tx(`Noch ${minuten} Minuten`, `${minuten} more minutes`)}
            </button>
          )}
          {unbekannt > 0 && (
            <button className="haupt" onClick={neueStarten}>
              {tx(
                `${anzahl(Math.min(NEU_JE_RUNDE, unbekannt), 'neues Wort', 'neue Wörter', '', '')} lernen`,
                `Learn ${anzahl(Math.min(NEU_JE_RUNDE, unbekannt), '', '', 'new word', 'new words')}`,
              )}
            </button>
          )}
          {offen === 0 && andere > 0 && wahl !== 'beide' && (
            <button
              className="neben"
              onClick={() => {
                setLetzte(null)
                setExtra(andereRichtung(wahl))
              }}
            >
              {tx(
                `Auch ${nurRichtung(andereRichtung(wahl), sprache, true)} üben: ${anzahl(andere, 'Wort', 'Wörter', '', '')}`,
                `Practise ${nurRichtung(andereRichtung(wahl), sprache, true)} too: ${anzahl(andere, '', '', 'word', 'words')}`,
              )}
            </button>
          )}
          <button className={unbekannt > 0 ? 'neben' : 'haupt'} onClick={onEnde}>
            {minuten ? tx('Fertig', 'Done') : tx('Zurück', 'Back')}
          </button>
          {set && offen === 0 && (
            <p className="hinweis">
              {tx(
                'Karteikarten, Test und Zuordnen gehen trotzdem, so oft du magst.',
                'Flashcards, test and matching still work, as often as you like.',
              )}
            </p>
          )}
        </div>
      </main>
    )
  }

  const { wort, richtung } = karte
  const zaehltText = tx('Zählt als gewusst.', 'Counts as known.')
  const weiter = aufgedeckt && vorschlag && (
    <div className="antwort-fuss">
      {modus === 'tippen' && vorschlag === Rating.Again && !aufgegeben && !satzAusgang?.aufgegeben && (
        <button type="button" className="doch-richtig" disabled={speichert} onClick={dochRichtig}>
          {tx('War doch richtig', 'I was right')}
        </button>
      )}
      <button className="haupt" disabled={speichert} onClick={() => bewerte(vorschlag)}>
        {tx('Weiter', 'Continue')}
      </button>
      <Kuerzel>{tx('Weiter mit Enter', 'Press Enter to continue')}</Kuerzel>
    </div>
  )

  if (frage && wissen) {
    const g = { satz: frage.satz, gesperrt: aufgedeckt, onAntwort: satzAntwort }
    const nr = `${karte.karte?.id}|${geschafft}|${modus}`
    return (
      <main className={`lernen lektion im-satz ${aufgedeckt ? 'beantwortet' : ''}`}>
        {kopfleiste}
        {frage.art === 'luecke' ? (
          <LueckenSatz key={nr} {...g} wort={wort} tippen={modus === 'tippen'} bekannt={wissen.bekannt} />
        ) : modus === 'tippen' ? (
          <SatzTippen key={nr} {...g} />
        ) : (
          <SatzBauen key={nr} {...g} bekannt={wissen.bekannt} grammatik={wissen.grammatik} />
        )}
        {satzAusgang && (
          <div className="steuerung">
            <Rueckmeldung
              ergebnis={satzAusgang.ergebnis}
              titel={satzAusgang.aufgegeben ? tx('Nicht gewusst – das ist die Lösung.', 'Didn’t know – here’s the answer.') : undefined}
              loesung={satzAusgang.ergebnis !== 'richtig' ? satzAusgang.loesung : undefined}
              text={[
                satzAusgang.grund,
                satzAusgang.ergebnis === 'falsch' &&
                  vorschlag === Rating.Good &&
                  tx(`*${wort.hil}* war richtig, der Rest noch nicht.`, `*${wort.hil}* was right, the rest not yet.`),
                satzAusgang.ergebnis !== 'richtig' && vorschlag === Rating.Good && zaehltText,
              ]
                .filter(Boolean)
                .join(' ')}
              klein={
                frage.satz.vertrauen === 'niedrig' && !frage.satz.muttersprachler_geprueft
                  ? tx('Satz noch nicht von Muttersprachlern geprüft.', 'Sentence not yet checked by a native speaker.')
                  : undefined
              }
            />
            {weiter}
          </div>
        )}
      </main>
    )
  }

  if (zeigen)
    return (
      <main className="lektion">
        {kopfleiste}
        <NeuesWort
          key={zeigen.id}
          wort={zeigen}
          bekannt={wissen?.bekannt ?? new Set()}
          onWeiter={() => {
            if (zeigen === wort) setGruppe([karte, ...neue].slice(1, VORSTELLEN).map((k) => k.wort))
            setGezeigt((g) => new Set(g).add(zeigen.id))
          }}
        />
      </main>
    )
  const hilZuerst = richtung === 'hil-de'
  if (modus === 'aufdecken')
    return (
      <main className="lektion karteikarten">
        {kopfleiste}
        <Wischkarte
          key={`${wort.id}|${richtung}|${geschafft}|${zurueck?.karte === karte}`}
          wort={wort}
          hilZuerst={hilZuerst}
          offen={aufgedeckt}
          neu={karte.karte === null}
          gehoert={hoert}
          darunter={gesamt - geschafft > 1}
          von={zurueck?.karte === karte ? zurueck.von : undefined}
          onUmdrehen={() => setAufgedeckt((o) => !o)}
          onAntwort={(gewusst) => bewerte(gewusst ? Rating.Good : Rating.Again)}
          onKaputt={() => setKaputt(karte)}
        />
      </main>
    )
  // Der Vergleich ähnlicher Wörter steht schon auf der Rückseite, dann nicht noch einmal hier
  const hinweis = pruefung?.anderes && beziehung(wort.id, pruefung.anderes.id) ? undefined : pruefung?.grund

  return (
    <main className="lernen">
      {kopfleiste}

      <article className={`karte ${aufgedeckt ? 'offen' : ''}`}>
        <div className="karte-kopf">
          <span className="richtung">
            {hilZuerst
              ? `Hiligaynon → ${spracheInfo(sprache).name}`
              : `${spracheInfo(sprache).name} → Hiligaynon`}
          </span>
          {karte.karte === null && <span className="marke neu">{tx('neu', 'new')}</span>}
        </div>

        <div className="vorne">
          {hoert && !aufgedeckt ? (
            <HoerFeld ding={wort} text={wort.hil} offen={false} onKaputt={() => setKaputt(karte)} />
          ) : hilZuerst ? (
            <div className="mit-ton">
              <p className="wort hil">{wort.hil}</p>
              <Vorlesen wort={wort} auto={!hoert} klein />
            </div>
          ) : (
            <>
              <p className="wort">{bedeutung(wort, true)}</p>
              {sprache === 'de' && <p className="en">{wort.en}</p>}
              <NichtGesucht wort={wort} />
            </>
          )}
          <p className="thema">
            {themaName(wort.thema)}
            {wortartVon(wort) && ` · ${wortartVon(wort)}`}
          </p>
        </div>

        {aufgedeckt && aufgegeben && (
          <Rueckmeldung
            ergebnis="falsch"
            text={tx('Nicht gewusst – das ist die Lösung.', 'Didn’t know – here’s the answer.')}
          />
        )}
        {aufgedeckt && !aufgegeben && modus === 'auswahl' && gewaehlt && (
          <Rueckmeldung
            ergebnis={gewaehlt === wort.id ? 'richtig' : 'falsch'}
            text={
              gewaehlt === wort.id
                ? undefined
                : heisst(wortNachId.get(gewaehlt)!)
            }
          />
        )}
        {aufgedeckt && !aufgegeben && modus === 'tippen' && pruefung && (
          <Rueckmeldung
            ergebnis={pruefung.ergebnis}
            text={
              pruefung.ergebnis === 'richtig'
                ? pruefung.grund
                : tx(`Du hast „${eingabe.trim()}“ geschrieben`, `You wrote “${eingabe.trim()}”`) +
                  `.${hinweis ? ` ${hinweis.replace(/^[a-zäöü]/, (b) => b.toUpperCase())}${/[.?!]$/.test(hinweis) ? '' : '.'}` : ''}${pruefung.ergebnis === 'fast' ? ` ${zaehltText}` : ''}`
            }
          />
        )}

        {aufgedeckt && <Rueckseite wort={wort} hilZuerst={hilZuerst} />}
      </article>

      <div className="steuerung">
        {!aufgedeckt && modus === 'auswahl' && (
          <div className="optionen">
            {optionen.map((o, i) => (
              <button key={o.id} className={`option ${hilZuerst ? '' : 'hil'}`} onClick={() => waehle(o.id)}>
                <span className="nummer">{i + 1}</span>
                {o.text}
              </button>
            ))}
            <WeissNicht onClick={aufgeben} />
            <Kuerzel>{tx('1–4 wählen · Esc weiß ich nicht', '1–4 choose · Esc don’t know')}</Kuerzel>
          </div>
        )}

        {!aufgedeckt && modus === 'tippen' && (
          <form className="tippen" onSubmit={pruefeEingabe}>
            <input
              className="eingabe"
              autoFocus
              value={eingabe}
              onChange={(e) => setEingabe(e.target.value)}
              placeholder={
                hilZuerst ? `${spracheInfo(sprache).auf} …` : tx('Auf Hiligaynon …', 'In Hiligaynon …')
              }
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="done"
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault()
                  aufgeben()
                }
              }}
            />
            <button type="submit" className="haupt klein" disabled={!eingabe.trim()}>
              {tx('Prüfen', 'Check')}
            </button>
            <WeissNicht onClick={aufgeben} />
            <Kuerzel>{tx('Enter prüfen · Esc weiß ich nicht', 'Enter check · Esc don’t know')}</Kuerzel>
          </form>
        )}

        {weiter}
      </div>
    </main>
  )
}

function Rueckmeldung({
  ergebnis,
  titel,
  loesung,
  text,
  klein,
}: {
  ergebnis: 'richtig' | 'fast' | 'falsch'
  titel?: string
  loesung?: string
  text?: string
  klein?: string
}) {
  const standard = {
    richtig: tx('Richtig!', 'Correct!'),
    fast: tx('Fast richtig', 'Almost'),
    falsch: tx('Nicht ganz', 'Not quite'),
  }[ergebnis]
  return (
    <div className={`rueckmeldung ${ergebnis}`}>
      <strong>
        <ErgebnisZeichen art={ergebnis} />
        {titel ?? standard}
      </strong>
      {loesung && (
        <span>
          {tx('Richtig', 'Correct')}: <b className="hil">{loesung}</b>
        </span>
      )}
      {text && (
        <span>
          <Formatiert text={text} />
        </span>
      )}
      {klein && <small>{klein}</small>}
    </div>
  )
}

/** Kurzes Ergebnis am Ende: wie viel, wie sicher, was noch wackelt. */
function Ergebnis({
  antworten,
  zeitMs,
  richtig,
  wackelig,
}: {
  antworten: number
  zeitMs: number
  richtig: number
  wackelig: Wort[]
}) {
  return (
    <>
      <div className="kacheln sitzung-zahlen">
        <div className="kachel">
          <span className="kachel-wert">{antworten}</span>
          <span className="kachel-titel">{antworten === 1 ? tx('Antwort', 'answer') : tx('Antworten', 'answers')}</span>
        </div>
        <div className="kachel">
          <span className="kachel-wert">{Math.round((100 * richtig) / antworten)} %</span>
          <span className="kachel-titel">{tx('gewusst', 'known')}</span>
        </div>
        <div className="kachel">
          <span className="kachel-wert">{Math.max(1, Math.round(zeitMs / 60_000))}</span>
          <span className="kachel-titel">{tx('Min.', 'min')}</span>
        </div>
      </div>
      {wackelig.length > 0 && (
        <div className="sitzung-wackelig">
          <p>{tx('Diese kommen bald wieder', 'These will be back soon')}</p>
          <div className="chips">
            {wackelig.slice(0, 5).map((w) => (
              <span key={w.id} className="chip">
                <b>{w.hil}</b> {bedeutung(w)}
              </span>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
