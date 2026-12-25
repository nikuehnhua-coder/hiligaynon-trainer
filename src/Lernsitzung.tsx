import { Formatiert } from './Formatiert'
import { Vergleich } from './Vergleich'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Rating, type Grade } from 'ts-fsrs'
import {
  bewertungen,
  type RichtungsWahl,
  abstandText,
  bewerten,
  heutePlan,
  naechsteKarte,
  neueKarten,
  vorschau,
  type Lernkarte,
  type Vorschau,
} from './lernen'
import { beziehung } from './aehnlich'
import { db } from './db'
import { fertigeGrammatik } from './grammatikDaten'
import { useLernUhr } from './lernzeit'
import { auswahl, heisst, pruefe, type Pruefung } from './pruefen'
import { Kuerzel, NichtGesucht, WeissNicht, type Antwort, type Ausgang } from './Lektion'
import PaarTraining from './PaarTraining'
import { satzFrage, wortImSatzRichtig, type SatzFrage } from './saetze'
import { LueckenSatz, SatzBauen, SatzTippen } from './Satzaufgaben'
import { ErgebnisZeichen } from './Symbole'
import { paareLaden, verwechslungMerken, type Paar } from './verwechslung'
import { wortStaende, type WortStand } from './wortstand'
import { AbfrageSchalter, modi, richtungen, useAbfrage } from './Schalter'
import {
  anzahl,
  ausgangssprache as sprache_,
  bedeutung,
  nutzungName,
  spracheInfo,
  themaName,
  tx,
  useSprache,
  wortartName,
} from './sprache'
import type { VokabelSet } from './sets'
import { alleWoerter, wortNachId, type Wort } from './vokabeln'
import { Vorlesen } from './Aussprache'
import { hatTon } from './aufnahmen'
import { HoerFeld } from './Hoeren'
import { ANTEIL_WIEDERHOLEN, pruefeGehoert } from './hoerplan'
import { useKeinTon } from './keinTon'
import { toeneAn } from './klang'
import { hoerbar } from './tonspeicher'

const PAARE_PRO_SITZUNG = 3 // verwechselte Paare, die beim Wiederholen von selbst kommen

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
  const abfrage = useAbfrage()
  const sprache = useSprache()
  const wahl = abfrage?.richtung

  const [karte, setKarte] = useState<Lernkarte | null | undefined>(undefined)
  const [aufgedeckt, setAufgedeckt] = useState(false)
  const [abstaende, setAbstaende] = useState<Vorschau[]>([])
  const [geschafft, setGeschafft] = useState(0)
  const [speichert, setSpeichert] = useState(false)
  const [offen, setOffen] = useState(0)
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
  const [warten, setWarten] = useState(0) // kommen erst morgen: die andere Richtung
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

  const laden = useCallback(async (w: RichtungsWahl, letzteId?: string) => {
    const k = await naechsteKarte(w, letzteId, nur, minuten ? wissen?.staende : undefined)
    setKarte(k)
    setAbstaende(k ? await vorschau(k) : [])
    const plan = await heutePlan(w, nur)
    setOffen(plan.dran.length)
    setWarten(plan.warten.length)
    if (!k && set) setUnbekannt((await neueKarten(set.woerter, w, Infinity)).filter((x, _, a) => x.richtung === a[0].richtung).length)
  }, [nur, set, minuten, wissen])

  const neueStarten = async () => {
    if (!set || !wahl) return
    const [erste, ...rest] = await neueKarten(set.woerter, wahl)
    if (!erste) return
    setNeue(rest)
    setKarte(erste)
    setAbstaende(await vorschau(erste))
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
    setAufgedeckt(false)
    setGewaehlt(null)
    setEingabe('')
    setPruefung(null)
    setVorschlag(null)
    setAufgegeben(false)
    setSatzAusgang(null)
  }, [karte, modus])

  const optionen = useMemo(
    () => (karte && modus === 'auswahl' ? auswahl(karte.wort, karte.richtung, alleWoerter) : []),
    [karte, modus],
  )

  const bewerte = useCallback(
    async (b: Grade) => {
      if (!karte || speichert || !wahl) return
      setSpeichert(true)
      const dauer = uhr.abholen()
      await bewerten(karte, b, { dauer, zweite: wahl === 'beide' })
      const bisher = gelernt + dauer
      setGelernt(bisher)
      setGeschafft((n) => n + 1)
      setErgebnis((e) => ({
        richtig: e.richtig + (b > Rating.Again ? 1 : 0),
        wackelig: b === Rating.Again && !e.wackelig.includes(karte.wort) ? [...e.wackelig, karte.wort] : e.wackelig,
      }))
      if (bisher >= grenze) {
        // Die Zeit ist um: nicht mitten in der Karte, sondern jetzt
        const plan = await heutePlan(wahl, nur)
        setOffen(plan.dran.length)
        setWarten(plan.warten.length)
        setKarte(null)
        return setSpeichert(false)
      }
      if (neue.length) {
        setNeue(neue.slice(1))
        setKarte(neue[0])
        setAbstaende(await vorschau(neue[0]))
        setOffen((await heutePlan(wahl, nur)).dran.length)
      } else await laden(wahl, `${karte.wort.id}|${karte.richtung}`)
      setSpeichert(false)
    },
    [karte, laden, speichert, wahl, neue, nur, uhr, gelernt, grenze],
  )

  const waehle = useCallback(
    (id: string) => {
      if (!karte || aufgedeckt) return
      setGewaehlt(id)
      setVorschlag(id === karte.wort.id ? Rating.Good : Rating.Again)
      if (id !== karte.wort.id) verwechslungMerken(karte.wort.id, id).catch(() => {})
      setAufgedeckt(true)
    },
    [karte, aufgedeckt],
  )

  // „Weiß ich nicht“: Lösung zeigen, Vorschlag „Nochmal“ – wie eine falsche Antwort
  const aufgeben = useCallback(() => {
    if (!karte || aufgedeckt) return
    setAufgegeben(true)
    if (modus === 'tippen') setPruefung({ ergebnis: 'falsch' })
    if (modus === 'auswahl') setGewaehlt('?')
    setVorschlag(Rating.Again)
    setAufgedeckt(true)
  }, [karte, aufgedeckt, modus])

  const satzAntwort: Antwort = (ergebnis, loesung, wortId, grund, aufgegeben, teile, gegeben) => {
    if (!karte || !frage || aufgedeckt) return
    if (gegeben) verwechslungMerken(karte.wort.id, gegeben).catch(() => {})
    setSatzAusgang({ ergebnis, loesung, wortId, grund, aufgegeben, teile, satz: frage.satz })
    // Lag der Fehler woanders im Satz, war das gefragte Wort trotzdem gewusst
    const wortOk = !aufgegeben && !!teile && wortImSatzRichtig(frage.satz, karte.wort, teile)
    setVorschlag(ergebnis === 'richtig' ? Rating.Good : ergebnis === 'fast' || wortOk ? Rating.Hard : Rating.Again)
    setAufgedeckt(true)
  }

  function pruefeEingabe(e: React.FormEvent) {
    e.preventDefault()
    if (!karte || aufgedeckt || !eingabe.trim()) return
    const p = (hoert ? pruefeGehoert : pruefe)(eingabe, karte.wort, karte.richtung)
    setPruefung(p)
    if (p.anderes) verwechslungMerken(karte.wort.id, p.anderes.id).catch(() => {})
    setVorschlag(p.ergebnis === 'richtig' ? Rating.Good : p.ergebnis === 'fast' ? Rating.Hard : Rating.Again)
    setAufgedeckt(true)
  }

  // Tastatur: Leertaste/Enter = aufdecken bzw. Vorschlag übernehmen, 1–4 = wählen/bewerten
  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      // Das beantwortete Textfeld im Satz behält den Fokus, darf Enter und 1–4 dann aber nicht mehr schlucken
      const imFeld = (e.target as HTMLElement).tagName === 'INPUT' && !(frage && aufgedeckt)
      if (!karte || paare.length || imFeld) return
      if (frage && !aufgedeckt) return // der Satz hat seine eigenen Tasten
      if (!aufgedeckt && e.key === 'Escape' && modus !== 'aufdecken') return aufgeben()
      if (!aufgedeckt) {
        if (modus === 'aufdecken' && (e.key === ' ' || e.key === 'Enter')) {
          e.preventDefault()
          setAufgedeckt(true)
        } else if (modus === 'auswahl' && ['1', '2', '3', '4'].includes(e.key)) {
          const o = optionen[Number(e.key) - 1]
          if (o) waehle(o.id)
        }
      } else if (['1', '2', '3', '4'].includes(e.key)) {
        bewerte(Number(e.key) as Grade)
      } else if (e.key === 'Enter' && vorschlag) {
        e.preventDefault()
        bewerte(vorschlag)
      }
    }
    window.addEventListener('keydown', taste)
    return () => window.removeEventListener('keydown', taste)
  }, [karte, aufgedeckt, modus, optionen, vorschlag, waehle, bewerte, aufgeben, frage, paare])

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

  const gesamt = geschafft + offen + neue.length + (karte?.karte === null ? 1 : 0)
  const restMinuten = Math.max(1, Math.ceil((grenze - gelernt) / 60_000))
  const kopfleiste = (
    <>
      <div className="lektion-kopf">
        <button className="schliessen" onClick={onEnde} aria-label={tx('Wiederholen beenden', 'End review')}>
          ✕
        </button>
        <div className="fortschritt-balken">
          <span
            style={{
              width: `${karte === null ? 100 : minuten ? Math.min(100, (100 * gelernt) / grenze) : gesamt ? Math.round((100 * geschafft) / gesamt) : 100}%`,
            }}
          />
        </div>
        <span className="wh-zaehler">
          {!minuten
            ? `${geschafft}/${gesamt}`
            : karte
              ? tx(`noch ${restMinuten} Min.`, `${restMinuten} min left`)
              : ''}
        </span>
      </div>
      <div className="lektion-zeile">
        <p className="lektion-titel">{set
            ? `${tx('Lernen', 'Learn')} · ${set.titel}`
            : minuten
              ? tx(`${minuten} Minuten`, `${minuten} minutes`)
              : tx('Wiederholen', 'Review')}</p>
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
            {richtungen(sprache).find((r) => r.wert === abfrage.richtung)?.text} ▾
          </button>
        )}
      </div>
      {schalterOffen && (
        <div className="lektion-schalter">
          <AbfrageSchalter />
        </div>
      )}
    </>
  )

  if (karte === null) {
    return (
      <main className="lernen">
        {kopfleiste}
        <div className="ende">
          <p className="ende-gross">Salamat!</p>
          {geschafft > 0 && <Ergebnis karten={geschafft} zeitMs={gelernt} {...ergebnis} />}
          <p>
            {offen > 0
              ? tx(
                  `Die Zeit ist um. ${anzahl(offen, 'Karte ist', 'Karten sind', '', '')} heute noch offen, die laufen nicht weg.`,
                  `Time’s up. ${anzahl(offen, '', '', 'card is', 'cards are')} still open today, no rush.`,
                )
              : set
                ? tx('In diesem Set ist heute nichts mehr dran.', 'Nothing more in this set today.')
                : wahl === 'beide'
                  ? tx('Für heute ist alles wiederholt.', 'All reviewed for today.')
                  : tx('In dieser Richtung ist heute nichts mehr dran.', 'Nothing more in this direction today.')}
            {warten > 0 &&
              ` ${tx(
                `Jedes Wort kommt pro Tag nur in einer Richtung dran, ${anzahl(warten, 'Karte wartet', 'Karten warten', '', '')} deshalb bis morgen.`,
                `Each word comes up in only one direction per day, so ${anzahl(warten, '', '', 'card waits', 'cards wait')} until tomorrow.`,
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
                `${anzahl(Math.min(10, unbekannt), 'neues Wort', 'neue Wörter', '', '')} lernen`,
                `Learn ${anzahl(Math.min(10, unbekannt), '', '', 'new word', 'new words')}`,
              )}
            </button>
          )}
          <button className={unbekannt > 0 ? 'neben' : 'haupt'} onClick={onEnde}>
            {minuten ? tx('Fertig', 'Done') : tx('Zurück', 'Back')}
          </button>
        </div>
      </main>
    )
  }

  const { wort, richtung } = karte
  const bewertungsKnoepfe = aufgedeckt && (
    <div className="bewertungen">
      <p>{tx('Wie gut wusstest du es? Darunter steht, wann es wiederkommt.', 'How well did you know it? Below: when it comes back.')}</p>
      {bewertungen().map((b) => (
        <button
          key={b.wert}
          className={`bewertung ${b.klasse} ${vorschlag === b.wert ? 'vorschlag' : ''} ${vorschlag && vorschlag !== b.wert ? 'gedimmt' : ''}`}
          disabled={speichert}
          onClick={() => bewerte(b.wert)}
        >
          <span>{b.text}</span>
          <small>{abstandText(abstaende.find((a) => a.bewertung === b.wert)?.abstandMs ?? 0)}</small>
        </button>
      ))}
      <Kuerzel>{tx('Enter Vorschlag übernehmen · 1–4 bewerten', 'Enter accept suggestion · 1–4 rate')}</Kuerzel>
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
                  vorschlag === Rating.Hard &&
                  tx(`*${wort.hil}* war richtig, der Rest noch nicht.`, `*${wort.hil}* was right, the rest not yet.`),
              ]
                .filter(Boolean)
                .join(' ')}
              klein={
                frage.satz.vertrauen === 'niedrig' && !frage.satz.muttersprachler_geprueft
                  ? tx('Satz noch nicht von Muttersprachlern geprüft.', 'Sentence not yet checked by a native speaker.')
                  : undefined
              }
            />
            {bewertungsKnoepfe}
          </div>
        )}
      </main>
    )
  }

  const hilZuerst = richtung === 'hil-de'
  // Der Vergleich ähnlicher Wörter steht schon auf der Rückseite, dann nicht noch einmal hier
  const hinweis = pruefung?.anderes && beziehung(wort.id, pruefung.anderes.id) ? undefined : pruefung?.grund

  return (
    <main className="lernen">
      {kopfleiste}

      <article
        className={`karte ${aufgedeckt ? 'offen' : ''} ${modus === 'aufdecken' ? 'tippbar' : ''}`}
        onClick={() => modus === 'aufdecken' && setAufgedeckt(true)}
      >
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
            {wort.wortart ? ` · ${wortartName(wort.wortart)}` : ''}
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
                  `.${hinweis ? ` ${hinweis}${/[.?!]$/.test(hinweis) ? '' : '.'}` : ''}`
            }
          />
        )}

        {aufgedeckt && <Rueckseite wort={wort} hilZuerst={hilZuerst} />}
      </article>

      <div className="steuerung">
        {!aufgedeckt && modus === 'aufdecken' && (
          <button className="haupt" onClick={() => setAufgedeckt(true)}>
            {tx('Aufdecken', 'Reveal')}
          </button>
        )}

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

        {bewertungsKnoepfe}
        {!aufgedeckt && modus === 'aufdecken' && (
          <Kuerzel>{tx('Leertaste oder Enter aufdecken', 'Space or Enter reveal')}</Kuerzel>
        )}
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
  karten,
  zeitMs,
  richtig,
  wackelig,
}: {
  karten: number
  zeitMs: number
  richtig: number
  wackelig: Wort[]
}) {
  return (
    <>
      <div className="kacheln sitzung-zahlen">
        <div className="kachel">
          <span className="kachel-wert">{karten}</span>
          <span className="kachel-titel">{tx(karten === 1 ? 'Karte' : 'Karten', karten === 1 ? 'card' : 'cards')}</span>
        </div>
        <div className="kachel">
          <span className="kachel-wert">{Math.round((100 * richtig) / karten)} %</span>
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

function Rueckseite({ wort, hilZuerst }: { wort: Wort; hilZuerst: boolean }) {
  return (
    <div className="hinten">
      {hilZuerst ? (
        <>
          <p className="wort">{bedeutung(wort, true)}</p>
          {wort.en && bedeutung(wort, true) !== wort.en && <p className="en">{wort.en}</p>}
        </>
      ) : (
        <p className="wort hil">{wort.hil}</p>
      )}

      <div className="marken">
        {wort.nutzung !== 'alltag' && (
          <span className={`marke ${wort.nutzung}`}>{nutzungName(wort.nutzung)}</span>
        )}
        {wort.vertrauen === 'niedrig' && (
          <span className="marke warnung">{tx('unsicher – ungeprüft', 'uncertain – unverified')}</span>
        )}
        {wort.muttersprachler_geprueft && (
          <span className="marke geprueft">{tx('✓ geprüft', '✓ verified')}</span>
        )}
      </div>

      <Vergleich wort={wort} hoechstens={1} />

      {wort.stattdessen && (
        <p className="stattdessen">
          {tx('Im Alltag sagt man eher', 'People usually say')}: <strong>{wort.stattdessen}</strong>
        </p>
      )}

      {wort.beispiel_hil && (
        <div className="beispiel">
          <p className="hil">{wort.beispiel_hil}</p>
          {wort.beispiel_en && <p className="en">{wort.beispiel_en}</p>}
        </div>
      )}

      {wort.notizen && sprache_() === 'de' && <p className="notiz">{wort.notizen.replaceAll('laut Motus', 'laut Wörterbuch')}</p>}

      <details className="details" onClick={(e) => e.stopPropagation()}>
        <summary>{tx('Details & Quellen', 'Details & sources')}</summary>
        <dl>
          {wort.wurzel && (
            <>
              <dt>{tx('Wurzel', 'Root')}</dt>
              <dd>{wort.wurzel}</dd>
            </>
          )}
          {wort.affixe && (
            <>
              <dt>{tx('Affixe', 'Affixes')}</dt>
              <dd>{wort.affixe}</dd>
            </>
          )}
          <dt>{tx('Stufe', 'Level')}</dt>
          <dd>{wort.stufe}</dd>
          <dt>{tx('Vertrauen', 'Confidence')}</dt>
          <dd>{tx(wort.vertrauen, { hoch: 'high', mittel: 'medium', niedrig: 'low' }[wort.vertrauen])}</dd>
          <dt>{tx('Quellen', 'Sources')}</dt>
          <dd>
            {wort.quellen.length ? (
              <ul>
                {wort.quellen.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            ) : (
              tx('keine – aus allgemeinem Wissen', 'none – from general knowledge')
            )}
          </dd>
          {wort.notizen && sprache_() === 'en' && (
            <>
              <dt>Research notes (German)</dt>
              <dd>{wort.notizen}</dd>
            </>
          )}
        </dl>
      </details>
    </div>
  )
}
