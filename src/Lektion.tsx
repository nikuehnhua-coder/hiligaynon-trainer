import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Nachfrage } from './Nachfrage'
import { db, stempelSammeln, type Richtung } from './db'
import { stempelLesen } from './stempel'
import { belohnungsStand, lektionEintragen, xpFuerLektion, type Stand } from './belohnung'
import { folge, klang, klangDauer } from './klang'
import { lektionsWoerterSpeichern } from './lernen'
import { einheitVon, lektionGeschafft, type Einheit, type Lektion as LektionT } from './lernpfad'
import { halteDerLinie, ortVon } from './route'
import { Stempel } from './Jeepney'
import { auswahl, gemeint, pruefe, statt, type Ergebnis } from './pruefen'
import { Formatiert } from './Formatiert'
import { Vergleich } from './Vergleich'
import { ModusSchalter, useLektionsmodus } from './Schalter'
import { teile } from './pfadbau'
import { fertigeGrammatik } from './grammatikDaten'
import { alleSaetze, satzPlan, type SatzPlan } from './saetze'
import { LueckenSatz, SatzBauen, SatzTippen } from './Satzaufgaben'
import { wortStaende } from './wortstand'
import type { Satz, SatzTeil } from './satzlogik'
import { entwurfLesen, entwurfMerken, entwurfWeg, uebungFertig } from './neustart'
import { anzahl, ausgangssprache, bedeutung, einheitTitel, spracheInfo, tx, useSprache } from './sprache'
import Sonne from './Sonne'
import { ErgebnisZeichen, Flamme } from './Symbole'
import { tonVon } from './aufnahmen'
import { Vorlesen } from './Aussprache'
import { HoerFeld } from './Hoeren'
import { hoerWoerter, pruefeGehoert } from './hoerplan'
import { useKeinTon } from './keinTon'
import { useLernUhr } from './lernzeit'
import { verwechslungMerken } from './verwechslung'
import { alleWoerter, wortNachId, type Wort } from './vokabeln'

/** Drei Phasen: Wörter einführen und mischen → Wort in einen Satz einsetzen → ganze Sätze.
 *  Ob ausgewählt oder getippt wird, entscheidet die Einstellung erst beim Anzeigen – Umschalten wirkt sofort. */
type Aufgabe = (
  | { art: 'neu'; wort: Wort }
  | { art: 'wort'; wort: Wort }
  | { art: 'hoeren'; wort: Wort } // ein schon gelerntes Wort nur hören; bei „Gerade kein Ton“ wird daraus „wort“
  | { art: 'luecke'; satz: Satz; wort: Wort }
  | { art: 'satz'; satz: Satz }
) & { nochmal?: boolean } // war falsch und kommt am Ende noch einmal

const PAKET = 3 // so viele neue Wörter werden höchstens auf einmal gezeigt

const mischen = <T,>(a: T[]) =>
  a
    .map((x) => [Math.random(), x] as const)
    .sort((p, q) => p[0] - q[0])
    .map((p) => p[1])

/** Mischt so, dass das zuletzt gezeigte Wort nicht direkt noch einmal kommt. */
function mischenNach(woerter: Wort[], zuletzt?: string): Wort[] {
  const m = mischen(woerter)
  if (m.length > 1 && m[0].id === zuletzt) m.push(m.shift()!)
  return m
}

export function planen(woerter: Wort[], neu: Set<string>, saetze: SatzPlan, hoeren: Wort[] = []): Aufgabe[] {
  const plan: Aufgabe[] = []
  const neue = woerter.filter((w) => neu.has(w.id))
  // Phase 1: Pakete aus 2–3 neuen Wörtern zeigen und gleich abfragen, danach alle Wörter gemischt
  for (const paket of neue.length ? teile(neue, Math.ceil(neue.length / PAKET)) : []) {
    paket.forEach((wort) => plan.push({ art: 'neu', wort }))
    mischenNach(paket, paket.at(-1)?.id).forEach((wort) => plan.push({ art: 'wort', wort }))
  }
  const letzte = plan.at(-1)
  mischenNach(woerter, letzte?.art === 'wort' ? letzte.wort.id : undefined).forEach((wort) =>
    plan.push({ art: 'wort', wort }),
  )
  hoeren.forEach((wort) => plan.push({ art: 'hoeren', wort }))
  // Phase 2 und 3: Sätze
  saetze.luecken.forEach((l) => plan.push({ art: 'luecke', ...l }))
  saetze.ganze.forEach((satz) => plan.push({ art: 'satz', satz }))
  return plan
}

/** Angefangene Lektion, falls das Handy die Seite neu lädt (neustart.ts): Aufgaben nur mit ihren Kennungen */
interface Entwurf {
  neu: string[]
  schlange: [Aufgabe['art'], string | null, string | null, boolean][]
  erledigt: number
  schritt: number
  serie: number
  fehler: [string, number][]
  aufgaben: number
  dauer: number
}
const verpacken = (a: Aufgabe): Entwurf['schlange'][number] => [a.art, 'wort' in a ? a.wort.id : null, 'satz' in a ? a.satz.id : null, !!a.nochmal]
/** Wörter oder Sätze, die es nach einem Update nicht mehr gibt, fallen weg */
function auspacken([art, w, s, nochmal]: Entwurf['schlange'][number]): Aufgabe[] {
  const [wort, satz] = [w ? wortNachId.get(w) : undefined, s ? alleSaetze.find((x) => x.id === s) : undefined]
  const n = nochmal ? { nochmal } : {}
  if (art === 'satz') return satz ? [{ art, satz, ...n }] : []
  if (art === 'luecke') return satz && wort ? [{ art, satz, wort, ...n }] : []
  return wort ? [{ art, wort, ...n }] : []
}

export interface Ausgang {
  ergebnis: Ergebnis
  loesung?: string
  wortId?: string
  grund?: string
  /** „Weiß ich nicht“ gedrückt: zählt wie falsch */
  aufgegeben?: boolean
  /** Bei ganzen Sätzen: Wort für Wort, was stimmt und was nicht */
  teile?: SatzTeil[]
  /** Satz, zu dem die Aufgabe gehört (für Übersetzung und Hinweis „ungeprüft“) */
  satz?: Satz
}

export type Antwort = (
  e: Ergebnis,
  loesung?: string,
  wortId?: string,
  grund?: string,
  aufgegeben?: boolean,
  teile?: SatzTeil[],
  /** Bei „falsch“: das andere echte Wort, das stattdessen kam (Wort-ID) */
  gegeben?: string,
) => void

export default function Lektion({ lektion, onEnde: ende }: { lektion: LektionT; onEnde: () => void }) {
  const onEnde = useCallback(() => {
    entwurfWeg()
    ende()
  }, [ende])
  const einheit = einheitVon(lektion)
  const modus = useLektionsmodus()
  const sprache = useSprache()
  const [bekannt, setBekannt] = useState<Set<string>>(new Set())
  const [grammatik, setGrammatik] = useState<Set<string>>(new Set())
  const [neu, setNeu] = useState<Set<string> | null>(null)
  const ohneTon = useKeinTon()
  const [kaputt, setKaputt] = useState(-1) // Schritt, dessen Aufnahme sich nicht laden ließ
  const [schlange, setSchlange] = useState<Aufgabe[]>([])
  const [erledigt, setErledigt] = useState(0)
  const [schritt, setSchritt] = useState(0) // zählt jede gezeigte Aufgabe, auch Wiederholungen
  const [ausgang, setAusgang] = useState<Ausgang | null>(null)
  const [serie, setSerie] = useState(0) // richtige Antworten in Folge
  const [fehler, setFehler] = useState<Map<string, number>>(new Map())
  const [aufgabenGesamt, setAufgabenGesamt] = useState(0)
  const [abschluss, setAbschluss] = useState<{
    vorher: Stand
    nachher: Stand
    xp: number
    stempel: Einheit | null
  } | null>(null)
  const vorherRef = useRef<Stand | null>(null)
  const haltVorherFertig = useRef(false)
  const uhr = useLernUhr()
  const dauer = useRef(0) // Lernzeit dieser Lektion (ms)
  useEffect(() => uhr.beobachten(), [uhr])

  // Start: welche Wörter sind neu? Danach Ablauf planen.
  useEffect(() => {
    ;(async () => {
      const gelernt = new Set((await db.karten.toArray()).map((k) => k.wortId))
      const n = new Set(lektion.woerter.filter((w) => !gelernt.has(w.id)).map((w) => w.id))
      // Schon fertig – oder schon gestempelt und nur durch neue Wörter wieder offen
      const gestempelt = await stempelLesen(gelernt)
      haltVorherFertig.current =
        (einheit?.lektionen.every((l) => lektionGeschafft(l, gelernt)) ?? false) ||
        (!!einheit && gestempelt.has(einheit.id))
      vorherRef.current = await belohnungsStand()
      // Für Sätze zählt nur wirklich abgeschlossene Grammatik
      const g = await fertigeGrammatik()
      const staende = await wortStaende()
      const saetze = satzPlan(lektion, gelernt, g, staende)
      const hoeren = await hoerWoerter(lektion.woerter, gelernt, staende)
      setBekannt(new Set([...gelernt, ...lektion.woerter.map((w) => w.id)]))
      setGrammatik(g)
      const e = entwurfLesen<Entwurf>('lektion', lektion.id)
      if (e) {
        setErledigt(e.erledigt)
        setSchritt(e.schritt)
        setSerie(e.serie)
        setFehler(new Map(e.fehler))
        setAufgabenGesamt(e.aufgaben)
        dauer.current = e.dauer
      }
      setNeu(e ? new Set(e.neu) : n)
      setSchlange(e ? e.schlange.flatMap(auspacken) : planen(lektion.woerter, n, saetze, hoeren))
    })()
  }, [lektion, einheit])

  const geplant = schlange[0]
  const aufgabe: Aufgabe | undefined = useMemo(
    () => (geplant?.art === 'hoeren' && (ohneTon || kaputt === schritt) ? { ...geplant, art: 'wort' } : geplant),
    [geplant, ohneTon, kaputt, schritt],
  )
  // Schon gesehen: früher gelernt oder in dieser Lektion bereits vorgestellt (für den Vergleich ähnlicher Wörter)
  const vorher = useMemo(() => {
    const ids = lektion.woerter.map((w) => w.id)
    const hier = aufgabe?.art === 'neu' ? ids.indexOf(aufgabe.wort.id) : ids.length
    return new Set([...bekannt].filter((id) => !neu?.has(id) || ids.indexOf(id) < hier))
  }, [aufgabe, bekannt, neu, lektion])
  const fertig = neu !== null && schlange.length === 0
  // Ein neues Wort klingt ganz leise an, außer es wird gleich vorgesprochen
  const neuesWort = aufgabe?.art === 'neu' && !tonVon(aufgabe.wort.id) ? aufgabe.wort.id : null
  useEffect(() => { if (neuesWort) klang.neu() }, [neuesWort])

  const fehlerZahl = [...fehler.values()].reduce((a, b) => a + b, 0)
  const fortschritt = erledigt / Math.max(1, erledigt + schlange.length)

  const zaehlen = useCallback((ergebnis: Ergebnis, wortId?: string) => {
    setAufgabenGesamt((n) => n + 1)
    if (ergebnis === 'falsch') {
      klang.falsch()
      setSerie(0)
      if (wortId) setFehler((f) => new Map(f).set(wortId, (f.get(wortId) ?? 0) + 1))
    } else {
      if (ergebnis === 'richtig') klang.richtig()
      else klang.fast()
      setSerie((s) => s + 1)
    }
  }, [])

  const beantwortet = useCallback(
    (
      ergebnis: Ergebnis,
      loesung?: string,
      wortId?: string,
      grund?: string,
      aufgegeben?: boolean,
      teile?: SatzTeil[],
      gegeben?: string,
    ) => {
      dauer.current += uhr.abholen()
      if (gegeben && wortId) verwechslungMerken(wortId, gegeben).catch(() => {})
      const satz = aufgabe && 'satz' in aufgabe ? aufgabe.satz : undefined
      zaehlen(ergebnis, wortId ?? (satz && `satz:${satz.id}`))
      setAusgang({ ergebnis, loesung, wortId, grund, aufgegeben, teile, satz })
    },
    [zaehlen, aufgabe, uhr],
  )

  const naechste = useCallback((falsch: boolean) => {
    dauer.current += uhr.abholen()
    setSchlange(([erste, ...rest]) => {
      // Falsch beantwortete Aufgaben kommen am Ende der Lektion noch einmal
      if (falsch && erste) return [...rest, { ...erste, nochmal: true }]
      return rest
    })
    if (!falsch) setErledigt((n) => n + 1)
    setSchritt((n) => n + 1)
    setAusgang(null)
  }, [uhr])

  const weiter = useCallback(() => naechste(ausgang?.ergebnis === 'falsch'), [naechste, ausgang])

  // Nach jeder Aufgabe merken. Steht gerade eine Rückmeldung da, zählt die Antwort schon: Dort geht es mit der nächsten Aufgabe weiter
  useEffect(() => {
    if (!neu || abschluss || (schritt === 0 && !ausgang)) return
    const [erste, ...rest] = schlange
    const falsch = ausgang?.ergebnis === 'falsch'
    const danach = !ausgang ? schlange : falsch && erste ? [...rest, { ...erste, nochmal: true }] : rest
    entwurfMerken<Entwurf>('lektion', lektion.id, {
      neu: [...neu],
      schlange: danach.map(verpacken),
      erledigt: erledigt + (ausgang && !falsch ? 1 : 0),
      schritt: schritt + (ausgang ? 1 : 0),
      serie,
      fehler: [...fehler],
      aufgaben: aufgabenGesamt,
      dauer: dauer.current,
    })
  }, [neu, abschluss, schlange, ausgang, erledigt, schritt, serie, fehler, aufgabenGesamt, lektion])

  // Lektion fertig → speichern und feiern (genau einmal, sonst zählen Punkte und Wörter doppelt)
  const gespeichert = useRef(false)
  useEffect(() => {
    if (!fertig || abschluss || !neu || gespeichert.current) return
    gespeichert.current = true
    ;(async () => {
      const xp = xpFuerLektion(fehlerZahl)
      await lektionsWoerterSpeichern(lektion.woerter, fehler)
      await lektionEintragen({
        lektionId: lektion.id,
        xp,
        fehler: fehlerZahl,
        aufgaben: aufgabenGesamt,
        neueWoerter: neu.size,
        dauer: dauer.current,
      })
      uebungFertig()
      // Halt jetzt komplett? Dann gibt es den Stempel.
      const gelernt = new Set((await db.karten.toArray()).map((k) => k.wortId))
      const haltFertig = einheit?.lektionen.every((l) => lektionGeschafft(l, gelernt)) ?? false
      if (haltFertig && einheit) await stempelSammeln([einheit.id])
      setAbschluss({
        vorher: vorherRef.current!,
        nachher: await belohnungsStand(),
        xp,
        stempel: haltFertig && !haltVorherFertig.current ? einheit : null,
      })
    })()
  }, [fertig, abschluss, neu, lektion, einheit, fehler, fehlerZahl, aufgabenGesamt])

  const [nachfragen, setNachfragen] = useState(false)
  function abbrechen() {
    if (erledigt === 0) onEnde()
    else setNachfragen(true)
  }
  const abbruchFrage = nachfragen && (
    <Nachfrage
      titel={tx('Lektion verlassen?', 'Quit this lesson?')}
      text={tx(
        'Der Fortschritt in dieser Lektion geht verloren.',
        'Your progress in this lesson will be lost.',
      )}
      bleiben={tx('Weitermachen', 'Keep going')}
      verlassen={tx('Lektion verlassen', 'Quit')}
      onBleiben={() => setNachfragen(false)}
      onVerlassen={onEnde}
    />
  )

  if (abschluss)
    return (
      <Abschluss
        {...abschluss}
        fehler={fehlerZahl}
        aufgaben={aufgabenGesamt}
        neueWoerter={lektion.woerter.filter((w) => neu?.has(w.id))}
        onWeiter={onEnde}
      />
    )

  return (
    <main className={`lektion ${ausgang ? 'mit-blatt' : ''}`}>
      <div className="lektion-kopf">
        <button
          className="schliessen"
          onClick={abbrechen}
          aria-label={tx('Lektion abbrechen', 'Quit lesson')}
        >
          ✕
        </button>
        <div className="fortschritt-balken">
          <span style={{ width: `${Math.round(fortschritt * 100)}%` }} />
        </div>
        <span className={`kombo ${serie >= 3 ? 'an' : ''}`}>
          <Flamme /> {serie}
        </span>
      </div>
      <div className="lektion-zeile">
        <p className="lektion-titel">
          {ortVon(einheit)}
          <span className="nur-breit">
            {' '}
            · {einheitTitel(einheit)} · {tx('Lektion', 'Lesson')} {lektion.nummer}
            {einheit.lektionen.length > 1 && ` ${tx('von', 'of')} ${einheit.lektionen.length}`}
          </span>
        </p>
        {modus && <ModusSchalter modus={modus} gesperrt={ausgang !== null} />}
      </div>
      {aufgabe && <Phasen aufgabe={aufgabe} />}

      {aufgabe && modus && (
        <AufgabeAnsicht
          key={`${schritt}|${modus}|${sprache}`}
          aufgabe={aufgabe}
          tippen={modus === 'tippen'}
          bekannt={bekannt}
          vorher={vorher}
          grammatik={grammatik}
          gesperrt={ausgang !== null}
          onAntwort={beantwortet}
          onWeiter={weiter}
          onKaputt={() => setKaputt(schritt)}
        />
      )}

      {ausgang && <Rueckmeldung ausgang={ausgang} serie={serie} richtung={aufgabe?.art === 'hoeren' ? 'hil-de' : 'de-hil'} onWeiter={weiter} />}
      {abbruchFrage}
    </main>
  )
}

// ---------- Aufgaben ----------

const phaseVon = (a: Aufgabe) => (a.art === 'luecke' ? 1 : a.art === 'satz' ? 2 : 0)

/** Wo bin ich in der Lektion? Wörter → im Satz → ganze Sätze */
function Phasen({ aufgabe }: { aufgabe: Aufgabe }) {
  const jetzt = phaseVon(aufgabe)
  const namen = [tx('Wörter', 'Words'), tx('Im Satz', 'In a sentence'), tx('Ganze Sätze', 'Full sentences')]
  return (
    <ol className="phasen">
      {aufgabe.nochmal ? (
        <li className="jetzt nochmal">{tx('Nochmal, was falsch war', 'Again: what went wrong')}</li>
      ) : (
        namen.map((n, i) => (
          <li
            key={n}
            className={i === jetzt ? 'jetzt' : i < jetzt ? 'vorbei' : ''}
            aria-current={i === jetzt ? 'step' : undefined}
          >
            {n}
          </li>
        ))
      )}
    </ol>
  )
}

function AufgabeAnsicht({
  aufgabe,
  tippen,
  bekannt,
  vorher,
  grammatik,
  gesperrt,
  onAntwort,
  onWeiter,
  onKaputt,
}: {
  onKaputt: () => void
  aufgabe: Aufgabe
  tippen: boolean
  bekannt: Set<string>
  vorher: Set<string>
  grammatik: Set<string>
  gesperrt: boolean
  onAntwort: Antwort
  onWeiter: () => void
}) {
  const g = { gesperrt, onAntwort }
  switch (aufgabe.art) {
    case 'neu':
      return <NeuesWort wort={aufgabe.wort} bekannt={vorher} onWeiter={onWeiter} />
    case 'wort':
      return tippen ? (
        <Tippen wort={aufgabe.wort} richtung="de-hil" bekannt={bekannt} {...g} />
      ) : (
        <Auswahl wort={aufgabe.wort} richtung="de-hil" bekannt={bekannt} {...g} />
      )
    case 'hoeren':
      return tippen ? (
        <Tippen wort={aufgabe.wort} richtung="hil-de" hoeren={onKaputt} {...g} />
      ) : (
        <Auswahl wort={aufgabe.wort} richtung="hil-de" hoeren={onKaputt} {...g} />
      )
    case 'luecke':
      return (
        <LueckenSatz satz={aufgabe.satz} wort={aufgabe.wort} tippen={tippen} bekannt={bekannt} {...g} />
      )
    case 'satz':
      return tippen ? (
        <SatzTippen satz={aufgabe.satz} {...g} />
      ) : (
        <SatzBauen satz={aufgabe.satz} bekannt={bekannt} grammatik={grammatik} {...g} />
      )
  }
}

export function NeuesWort({
  wort,
  bekannt,
  onWeiter,
}: {
  wort: Wort
  bekannt: Set<string>
  onWeiter: () => void
}) {
  useEnter(onWeiter)
  return (
    <>
      <section className="aufgabe neu-wort">
        <span className="marke neu">{tx('Neues Wort', 'New word')}</span>
        <div className="mit-ton">
          <p className="gross hil">{wort.hil}</p>
          <Vorlesen wort={wort} auto />
        </div>
        <p className="mittel">{bedeutung(wort, true)}</p>
        {ausgangssprache() === 'de' && <p className="en">{wort.en}</p>}
        {wort.beispiel_hil && (
          <div className="beispiel">
            <p className="hil">{wort.beispiel_hil}</p>
            {wort.beispiel_en && <p className="en">{wort.beispiel_en}</p>}
          </div>
        )}
        <Vergleich wort={wort} bekannt={bekannt} hoechstens={1} />
        {wort.vertrauen === 'niedrig' && (
          <span className="marke warnung">{tx('unsicher – ungeprüft', 'uncertain – unverified')}</span>
        )}
      </section>
      <div className="lektion-fuss">
        <button className="haupt" onClick={onWeiter}>
          {tx('Weiter', 'Continue')}
        </button>
        <Kuerzel>{tx('Weiter mit Enter', 'Press Enter to continue')}</Kuerzel>
      </div>
    </>
  )
}

const frageText = (r: Richtung) =>
  r === 'hil-de'
    ? tx('Was bedeutet das?', 'What does this mean?')
    : tx('Wie sagt man das auf Hiligaynon?', 'How do you say this in Hiligaynon?')
const frageWort = (w: Wort, r: Richtung) => (r === 'hil-de' ? w.hil : bedeutung(w))

/** Haben andere Wörter dieselbe Bedeutung, sagen wir, welche nicht gemeint sind. */
export function NichtGesucht({ wort, bekannt }: { wort: Wort; bekannt?: Set<string> }) {
  const { merkmal, nicht } = gemeint(wort)
  // In Lektionen nur Wörter nennen, die man schon kennt
  const andere = nicht.filter((w) => !bekannt || bekannt.has(w.id)).slice(0, 3)
  if (merkmal)
    return (
      <p className="nicht-gesucht">
        {tx('Gemeint ist', 'We mean')} <b>{merkmal}</b>.
      </p>
    )
  if (!andere.length) return null
  return (
    <p className="nicht-gesucht">
      {tx('nicht', 'not')}: <span className="hil">{andere.map((w) => w.hil).join(', ')}</span>
    </p>
  )
}
const loesungText = (w: Wort, r: Richtung) => (r === 'hil-de' ? bedeutung(w) : w.hil)

export function Auswahl({
  wort,
  richtung,
  bekannt,
  mit,
  zahl,
  hoeren,
  ohneSchalter = false,
  gesperrt,
  onAntwort,
}: {
  ohneSchalter?: boolean // im Hör-Modus selbst gibt es kein „Gerade kein Ton“
  hoeren?: () => void // nur hören, der Text bleibt bis zur Antwort verborgen; wird gerufen, wenn der Ton nicht zu laden ist
  wort: Wort
  richtung: Richtung
  bekannt?: Set<string>
  mit?: Wort // steht immer mit zur Auswahl (Verwechslungen üben)
  zahl?: number // wie viele Antworten
  gesperrt: boolean
  onAntwort: Antwort
}) {
  const optionen = useMemo(() => auswahl(wort, richtung, alleWoerter, { mit, zahl }), [wort, richtung, mit, zahl])
  const [gewaehlt, setGewaehlt] = useState<string | null>(null)

  const waehle = useCallback(
    (id: string) => {
      if (gesperrt || gewaehlt) return
      setGewaehlt(id)
      const anderes = id === wort.id ? undefined : wortNachId.get(id)
      if (anderes) onAntwort('falsch', loesungText(wort, richtung), wort.id, statt(wort, anderes), false, undefined, id)
      else onAntwort('richtig', loesungText(wort, richtung), wort.id)
    },
    [gesperrt, gewaehlt, onAntwort, wort, richtung],
  )

  const aufgeben = useCallback(() => {
    if (gesperrt || gewaehlt) return
    setGewaehlt('?')
    onAntwort('falsch', loesungText(wort, richtung), wort.id, undefined, true)
  }, [gesperrt, gewaehlt, onAntwort, wort, richtung])

  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return aufgeben()
      const o = optionen[Number(e.key) - 1]
      if (o) waehle(o.id)
    }
    window.addEventListener('keydown', taste)
    return () => window.removeEventListener('keydown', taste)
  }, [optionen, waehle, aufgeben])

  return (
    <>
      <section className="aufgabe">
        <p className="frage">{hoeren ? tx('Was hörst du?', 'What do you hear?') : frageText(richtung)}</p>
        {hoeren ? (
          <HoerFeld ding={wort} text={wort.hil} offen={gesperrt || !!gewaehlt} onKaputt={hoeren} schalter={!ohneSchalter} />
        ) : (
          <div className="mit-ton">
            <p className={`gross ${richtung === 'hil-de' ? 'hil' : ''}`}>{frageWort(wort, richtung)}</p>
            {richtung === 'hil-de' && <Vorlesen wort={wort} auto klein />}
          </div>
        )}
        {richtung === 'de-hil' && <NichtGesucht wort={wort} bekannt={bekannt} />}
      </section>
      <div className="lektion-fuss">
        <div className="wahl-gitter">
          {optionen.map((o, i) => {
            const zustand = gewaehlt
              ? o.id === wort.id
                ? 'richtig'
                : o.id === gewaehlt
                  ? 'falsch'
                  : 'aus'
              : ''
            return (
              <button
                key={o.id}
                className={`wahl ${richtung === 'de-hil' ? 'hil' : ''} ${zustand}`}
                onClick={() => waehle(o.id)}
              >
                <span className="nummer">{i + 1}</span>
                {o.text}
              </button>
            )
          })}
        </div>
        {!gewaehlt && <WeissNicht onClick={aufgeben} />}
        <Kuerzel>{tx('1–4 wählen · Esc weiß ich nicht', '1–4 choose · Esc don’t know')}</Kuerzel>
      </div>
    </>
  )
}

export function Tippen({
  wort,
  richtung,
  bekannt,
  hoeren,
  ohneSchalter = false,
  gesperrt,
  onAntwort,
}: {
  wort: Wort
  hoeren?: () => void
  ohneSchalter?: boolean
  richtung: Richtung
  bekannt?: Set<string>
  gesperrt: boolean
  onAntwort: Antwort
}) {
  const [eingabe, setEingabe] = useState('')
  function pruefen(e: React.FormEvent) {
    e.preventDefault()
    if (gesperrt || !eingabe.trim()) return
    const p = hoeren ? pruefeGehoert(eingabe, wort, richtung) : pruefe(eingabe, wort, richtung)
    onAntwort(p.ergebnis, loesungText(wort, richtung), wort.id, p.grund, false, undefined, p.anderes?.id)
  }
  const aufgeben = () => {
    if (gesperrt) return
    onAntwort('falsch', loesungText(wort, richtung), wort.id, undefined, true)
  }
  return (
    <>
      <section className="aufgabe">
        <p className="frage">
          {hoeren
            ? richtung === 'de-hil'
              ? tx('Schreib, was du hörst', 'Write what you hear')
              : tx('Was bedeutet das, was du hörst?', 'What does it mean?')
            : richtung === 'de-hil'
              ? tx('Schreib auf Hiligaynon', 'Write in Hiligaynon')
              : spracheInfo(ausgangssprache()).auf}
        </p>
        {hoeren ? (
          <HoerFeld ding={wort} text={richtung === 'de-hil' ? `${wort.hil} – ${bedeutung(wort)}` : wort.hil} offen={gesperrt} onKaputt={hoeren} schalter={!ohneSchalter} />
        ) : (
          <div className="mit-ton">
            <p className={`gross ${richtung === 'hil-de' ? 'hil' : ''}`}>{frageWort(wort, richtung)}</p>
            {richtung === 'hil-de' && <Vorlesen wort={wort} auto klein />}
          </div>
        )}
        {richtung === 'de-hil' && !hoeren && <NichtGesucht wort={wort} bekannt={bekannt} />}
      </section>
      <form className="lektion-fuss" onSubmit={pruefen}>
        <input
          className="eingabe"
          autoFocus
          value={eingabe}
          readOnly={gesperrt}
          onChange={(e) => setEingabe(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault()
              aufgeben()
            }
          }}
          placeholder={
            richtung === 'de-hil'
              ? tx('Auf Hiligaynon …', 'In Hiligaynon …')
              : `${spracheInfo(ausgangssprache()).auf} …`
          }
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="done"
        />
        {!gesperrt && (
          <button type="submit" className="haupt" disabled={!eingabe.trim()}>
            {tx('Prüfen', 'Check')}
          </button>
        )}
        {!gesperrt && <WeissNicht onClick={aufgeben} />}
        <Kuerzel>{tx('Enter prüfen · Esc weiß ich nicht', 'Enter check · Esc don’t know')}</Kuerzel>
      </form>
    </>
  )
}

// ---------- Rückmeldung & Abschluss ----------

const lobListe = () =>
  ausgangssprache() === 'en'
    ? ['Great!', 'Correct!', 'Well done!', 'Nice!', 'Maayo gid!', 'Exactly!']
    : ['Super!', 'Richtig!', 'Sehr gut!', 'Klasse!', 'Maayo gid!', 'Genau!']

export function Rueckmeldung({
  ausgang,
  serie,
  richtung,
  kommtNochmal = true,
  onWeiter,
}: {
  ausgang: Ausgang
  serie: number
  richtung?: Richtung
  kommtNochmal?: boolean
  onWeiter: () => void
}) {
  const wort = ausgang.wortId ? alleWoerter.find((w) => w.id === ausgang.wortId) : undefined
  useEnter(onWeiter)
  const lob = useMemo(() => {
    const l = lobListe()
    return l[Math.floor(Math.random() * l.length)]
  }, [])
  // Die Lektion macht unten genau so viel Platz, wie das Blatt braucht – sonst verdeckt es Eingabe und Auswahl
  const blatt = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    document.documentElement.style.setProperty('--blatt-hoehe', `${blatt.current?.offsetHeight ?? 150}px`)
  }, [ausgang])
  const titel = ausgang.aufgegeben
    ? tx('Nicht gewusst – das ist die Lösung.', 'Didn’t know – here’s the answer.')
    : ausgang.ergebnis === 'richtig'
      ? lob
      : ausgang.ergebnis === 'fast'
        ? tx('Fast richtig!', 'Almost!')
        : tx('Nicht ganz.', 'Not quite.')
  return (
    <div className={`rueckmeldung-blatt ${ausgang.ergebnis}`} ref={blatt}>
      <div className="blatt-text">
        <strong className="mit-ton">
          <ErgebnisZeichen art={ausgang.ergebnis} />
          {titel}
          {wort && <Vorlesen wort={wort} auto={richtung === 'de-hil'} klein />}
        </strong>
        {ausgang.ergebnis !== 'richtig' && ausgang.loesung && (
          <span>
            {tx('Richtig', 'Correct')}: <b>{ausgang.loesung}</b>
          </span>
        )}
        {ausgang.ergebnis !== 'richtig' && !ausgang.aufgegeben && ausgang.teile && (
          <SatzVergleich teile={ausgang.teile} />
        )}
        {ausgang.ergebnis === 'richtig' && ausgang.satz && <b className="satz-loesung">{ausgang.loesung}</b>}
        {ausgang.satz?.vertrauen === 'niedrig' && (
          <span className="klein">
            {tx('Satz noch nicht von Muttersprachlern geprüft.', 'Sentence not yet checked by a native speaker.')}
          </span>
        )}
        {ausgang.grund && (
          <span className={ausgang.ergebnis === 'falsch' ? 'lehre' : 'klein auch-richtig'}>
            <Formatiert text={ausgang.grund} />
          </span>
        )}
        {ausgang.ergebnis === 'falsch' && kommtNochmal && (
          <span className="klein">{tx('Kommt am Ende nochmal.', 'Coming up again at the end.')}</span>
        )}
        {ausgang.ergebnis !== 'falsch' && serie >= 3 && (
          <span className="klein">{tx(`${serie} richtig in Folge!`, `${serie} in a row!`)}</span>
        )}
      </div>
      <button className="haupt" onClick={onWeiter}>
        {tx('Weiter', 'Continue')}
      </button>
      <Kuerzel>{tx('Weiter mit Enter', 'Press Enter to continue')}</Kuerzel>
    </div>
  )
}

/** Was an einem Satz falsch war: Wort für Wort markiert. */
function SatzVergleich({ teile }: { teile: SatzTeil[] }) {
  return (
    <span className="satz-vergleich">
      <span className="klein">{tx('Deine Antwort', 'Your answer')}: </span>
      {teile.map((t, i) => (
        <Fragment key={i}>
          <span className={`teil ${t.art}`}>
            {t.art === 'fehlt' ? (
              <span aria-label={tx(`${t.text} fehlt`, `${t.text} is missing`)}>+{t.text}</span>
            ) : (
              <span>{t.text}</span>
            )}
          </span>{' '}
        </Fragment>
      ))}
    </span>
  )
}

/** Zurückhaltender Knopf zum Aufgeben (zählt wie eine falsche Antwort). */
export function WeissNicht({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="weiss-nicht" onClick={onClick}>
      {tx('Weiß ich nicht', 'I don’t know')}
    </button>
  )
}

/** Hinweis auf Tastenkürzel, nur am Computer mit Tastatur sichtbar. */
export function Kuerzel({ children }: { children: React.ReactNode }) {
  return <p className="kuerzel">{children}</p>
}

/** Stempel mit sattem Aufdruck, dann das Jingle; mit der Endstation das große. Für Tagesziel und Serie klimpern danach die Münzen */
function abschlussKlang({ stempel, fehlerfrei, muenzen }: { stempel: Einheit | null; fehlerfrei: boolean; muenzen: boolean }) {
  const jingle = !stempel ? (fehlerfrei ? 'fehlerfrei' : 'geschafft') : halteDerLinie(stempel.linie).filter((e) => !e.grammatik).at(-1)?.id === stempel.id ? 'linie' : 'halt'
  // Der Stempel trifft nach 0,85 s auf (.aufdrucken)
  const ab = stempel ? 1250 : 150
  return folge(...(stempel ? [[850, 'stempel'] as [number, 'stempel']] : []), [ab, jingle], ...(muenzen ? [[ab + klangDauer(jingle) + 150, 'muenzen'] as [number, 'muenzen']] : []))
}

export function Abschluss({
  titel,
  unter,
  vorher,
  nachher,
  xp,
  stempel,
  fehler,
  aufgaben,
  neueWoerter,
  onWeiter,
}: {
  titel?: string
  unter?: string
  vorher: Stand
  nachher: Stand
  xp: number
  stempel: Einheit | null
  fehler: number
  aufgaben: number
  neueWoerter: Wort[]
  onWeiter: () => void
}) {
  useEnter(onWeiter)
  const genauigkeit = Math.round((100 * Math.max(0, aufgaben - fehler)) / Math.max(1, aufgaben))
  const serieNeu = !vorher.heuteAktiv && nachher.heuteAktiv
  const zielNeu = vorher.xpHeute < vorher.tagesziel && nachher.xpHeute >= nachher.tagesziel
  useEffect(
    () => abschlussKlang({ stempel, fehlerfrei: fehler === 0, muenzen: serieNeu || zielNeu }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  const [angezeigtXp, setAngezeigtXp] = useState(0)

  useEffect(() => {
    let n = 0
    const t = setInterval(() => {
      n++
      setAngezeigtXp(n)
      if (n >= xp) clearInterval(t)
    }, 45)
    return () => clearInterval(t)
  }, [xp])

  const konfetti = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        links: Math.random() * 100,
        verzoegerung: Math.random() * 0.6,
        dauer: 1.6 + Math.random() * 1.2,
        farbe: ['#dfae3d', '#0f5257', '#1b7a7f', '#9b2f3a', '#3b5b8c', '#b8653a'][i % 6],
        drehung: Math.random() * 360,
      })),
    [],
  )

  return (
    <main className="abschluss mit-sonne">
      <div className="konfetti" aria-hidden="true">
        {konfetti.map((k, i) => (
          <span
            key={i}
            style={{
              left: `${k.links}%`,
              background: k.farbe,
              // bei der Sonne erst, wenn die Strahlen aufgeklappt sind
              animationDelay: `${k.verzoegerung + (stempel ? 0 : 1.7)}s`,
              animationDuration: `${k.dauer}s`,
              transform: `rotate(${k.drehung}deg)`,
            }}
          />
        ))}
      </div>

      {stempel ? (
        <div className="stempel-jubel">
          <Stempel einheit={stempel} className="aufdrucken" />
        </div>
      ) : (
        <Sonne />
      )}
      <h1>
        {titel
          ? titel
          : stempel
            ? tx(`${ortVon(stempel)} erreicht!`, `You reached ${ortVon(stempel)}!`)
            : fehler === 0
              ? tx('Fehlerfrei!', 'Flawless!')
              : tx('Lektion geschafft!', 'Lesson complete!')}
      </h1>
      <p className="abschluss-unter">
        {unter ?? (
          <>
            {stempel ? tx('Neuer Stempel in deinem Heft · ', 'New stamp in your book · ') : ''}
            {neueWoerter.length > 0
              ? tx(
                  `${anzahl(neueWoerter.length, 'neues Wort', 'neue Wörter', '', '')} gelernt`,
                  `${anzahl(neueWoerter.length, '', '', 'new word', 'new words')} learned`,
                )
              : tx('Wiederholt und gefestigt', 'Reviewed and reinforced')}
          </>
        )}
      </p>

      <div className="kacheln">
        <div className="kachel xp">
          <span className="kachel-titel">{tx('Punkte', 'Points')}</span>
          <span className="kachel-wert">+{angezeigtXp}</span>
        </div>
        <div className="kachel genau">
          <span className="kachel-titel">{tx('Treffsicher', 'Accuracy')}</span>
          <span className="kachel-wert">{genauigkeit} %</span>
        </div>
        <div className={`kachel serie ${serieNeu ? 'leuchtet' : ''}`}>
          <span className="kachel-titel">{tx('Serie', 'Streak')}</span>
          <span className="kachel-wert">
            <Flamme /> {nachher.serie}
          </span>
        </div>
      </div>

      {serieNeu && (
        <p className="jubel">
          {nachher.serie === 1
            ? tx('Deine Serie beginnt heute!', 'Your streak starts today!')
            : tx(
                `${nachher.serie} ${nachher.pausen.length ? 'Lerntage in deiner Serie' : 'Tage in Folge'} – weiter so!`,
                `${nachher.serie} ${nachher.pausen.length ? 'study days in your streak' : 'days in a row'} – keep it up!`,
              )}
        </p>
      )}
      {zielNeu && <p className="jubel">{tx('Tagesziel erreicht!', 'Daily goal reached!')}</p>}

      <div className="tagesziel">
        <div className="tagesziel-text">
          <span>{tx('Tagesziel', 'Daily goal')}</span>
          <span>
            {Math.min(nachher.xpHeute, nachher.tagesziel)} / {nachher.tagesziel} XP
          </span>
        </div>
        <div className="balken gross">
          <span
            style={{
              width: `${Math.min(100, (100 * nachher.xpHeute) / nachher.tagesziel)}%`,
            }}
          />
        </div>
      </div>

      {neueWoerter.length > 0 && (
        <div className="chips">
          {neueWoerter.map((w) => (
            <span key={w.id} className="chip">
              <b>{w.hil}</b> {bedeutung(w)}
            </span>
          ))}
        </div>
      )}

      <button className="haupt abschluss-weiter" onClick={onWeiter}>
        {tx('Weiter', 'Continue')}
      </button>
      <Kuerzel>{tx('Weiter mit Enter', 'Press Enter to continue')}</Kuerzel>
    </main>
  )
}

/** Enter-Taste (Computer) löst die Hauptaktion aus. */
/** Ein Knopf mit Fokus löst selbst aus. Ausnahme: die gerade angeklickte Antwort, da soll Enter weitergehen */
export const knopfWirktSelbst = (ziel: HTMLElement) => /^(BUTTON|SUMMARY)$/.test(ziel.tagName) && !ziel.classList.contains('wahl')

export function useEnter(aktion: () => void) {
  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      const ziel = e.target as HTMLElement
      if (e.key !== 'Enter' || e.repeat) return
      if (knopfWirktSelbst(ziel)) return
      if ((ziel instanceof HTMLInputElement || ziel instanceof HTMLTextAreaElement) && !ziel.readOnly) return
      e.preventDefault()
      aktion()
    }
    window.addEventListener('keydown', taste)
    return () => window.removeEventListener('keydown', taste)
  }, [aktion])
}
