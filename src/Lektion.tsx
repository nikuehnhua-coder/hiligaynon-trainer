import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Nachfrage } from './Nachfrage'
import { db, holeEinstellung, stempelSammeln, type Richtung } from './db'
import { belohnungsStand, lektionEintragen, xpFuerLektion, type Stand } from './belohnung'
import { klang } from './klang'
import { lektionsWoerterSpeichern } from './lernen'
import { einheitVon, lektionGeschafft, type Einheit, type Lektion as LektionT } from './lernpfad'
import { ortVon } from './route'
import { Stempel } from './Jeepney'
import { auswahl, pruefe, synonymeVon, verwechselbar, type Ergebnis } from './pruefen'
import { AbfrageSchalter, modi, richtungen, useAbfrage, type Lernmodus } from './Schalter'
import { anzahl, ausgangssprache, bedeutung, einheitTitel, spracheInfo, tx, useSprache } from './sprache'
import type { RichtungsWahl } from './lernen'
import Sonne from './Sonne'
import { Flamme } from './Symbole'
import { Vorlesen } from './Aussprache'
import { alleWoerter, type Wort } from './vokabeln'

/** Eine Abfrage legt nur fest, *wann* ein Wort drankommt. Wie (Auswahl/Tippen/Aufdecken) und in welcher
 *  Richtung, entscheidet die Einstellung erst beim Anzeigen – so wirkt ein Umschalten sofort. */
interface Abfrage {
  art: 'abfrage'
  wort: Wort
  phase: 'erst' | 'schluss' // erst = gleich nach dem Kennenlernen, schluss = Abschlussrunde
  vorschlag: 'auswahl' | 'tippen' // was „Gemischt“ an dieser Stelle zeigt
}

type Aufgabe = { art: 'neu'; wort: Wort } | Abfrage | { art: 'paare'; woerter: Wort[] }

type Wirksam = { art: 'auswahl' | 'tippen' | 'aufdecken'; richtung: Richtung }

function wirksam(a: Abfrage, modus: Lernmodus, wahl: RichtungsWahl): Wirksam {
  const richtung: Richtung = wahl === 'beide' ? (a.phase === 'erst' ? 'hil-de' : 'de-hil') : wahl
  return { art: modus === 'gemischt' ? a.vorschlag : modus, richtung }
}

const HAELFTE = 7 // größere Lektionen werden in Hälften kennengelernt

const mischen = <T,>(a: T[]) =>
  a
    .map((x) => [Math.random(), x] as const)
    .sort((p, q) => p[0] - q[0])
    .map((p) => p[1])

/** Ablauf einer Lektion: die Wörter in Hälften (je bis zu 7) kennenlernen – neue paarweise vorstellen und
 *  sofort abfragen, dann Paare finden. Zum Schluss jedes Wort noch einmal (andere Richtung, wenn „Beide“). */
function planen(woerter: Wort[], neu: Set<string>): Aufgabe[] {
  const plan: Aufgabe[] = []
  const haelften = Math.max(1, Math.ceil(woerter.length / HAELFTE))
  const groesse = Math.ceil(woerter.length / haelften)
  for (let h = 0; h < haelften; h++) {
    const teil = woerter.slice(h * groesse, (h + 1) * groesse)
    const neue = teil.filter((w) => neu.has(w.id))
    for (let i = 0; i < neue.length; i += 2) {
      const gruppe = neue.slice(i, i + 2)
      gruppe.forEach((wort) => plan.push({ art: 'neu', wort }))
      mischen(gruppe).forEach((wort) =>
        plan.push({
          art: 'abfrage',
          wort,
          phase: 'erst',
          vorschlag: 'auswahl',
        }),
      )
    }
    mischen(teil.filter((w) => !neu.has(w.id))).forEach((wort) =>
      plan.push({ art: 'abfrage', wort, phase: 'erst', vorschlag: 'auswahl' }),
    )
    // Paare: höchstens 6, und keine zwei Wörter, die sich in Form oder Bedeutung überschneiden
    const paare: Wort[] = []
    for (const w of mischen(teil)) {
      if (paare.length < 6 && !paare.some((p) => verwechselbar(p, w))) paare.push(w)
    }
    if (paare.length >= 3) plan.push({ art: 'paare', woerter: paare })
  }
  mischen(woerter).forEach((wort, i) =>
    plan.push({
      art: 'abfrage',
      wort,
      phase: 'schluss',
      vorschlag: i % 2 === 0 ? 'auswahl' : 'tippen',
    }),
  )
  return plan
}

interface Ausgang {
  ergebnis: Ergebnis
  loesung?: string
  wortId?: string
  grund?: string
  /** „Weiß ich nicht“ gedrückt: zählt wie falsch */
  aufgegeben?: boolean
}

type Antwort = (e: Ergebnis, loesung?: string, wortId?: string, grund?: string, aufgegeben?: boolean) => void

export default function Lektion({ lektion, onEnde }: { lektion: LektionT; onEnde: () => void }) {
  const einheit = einheitVon(lektion)
  const abfrage = useAbfrage()
  const sprache = useSprache()
  const [schalterOffen, setSchalterOffen] = useState(false)
  const [neu, setNeu] = useState<Set<string> | null>(null)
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

  // Start: welche Wörter sind neu? Danach Ablauf planen.
  useEffect(() => {
    ;(async () => {
      const gelernt = new Set((await db.karten.toArray()).map((k) => k.wortId))
      const n = new Set(lektion.woerter.filter((w) => !gelernt.has(w.id)).map((w) => w.id))
      // Schon fertig – oder schon gestempelt und nur durch neue Wörter wieder offen
      const gestempelt = await holeEinstellung<string[]>('stempel', [])
      haltVorherFertig.current =
        (einheit?.lektionen.every((l) => lektionGeschafft(l, gelernt)) ?? false) ||
        (!!einheit && gestempelt.includes(einheit.id))
      vorherRef.current = await belohnungsStand()
      setNeu(n)
      setSchlange(planen(lektion.woerter, n))
    })()
  }, [lektion, einheit])

  const aufgabe = schlange[0]
  const wie = aufgabe?.art === 'abfrage' && abfrage ? wirksam(aufgabe, abfrage.modus, abfrage.richtung) : null

  // Paare gibt es nur im gemischten Modus – sonst überspringen
  useEffect(() => {
    if (aufgabe?.art === 'paare' && abfrage && abfrage.modus !== 'gemischt')
      setSchlange(([, ...rest]) => rest)
  }, [aufgabe, abfrage])
  const fertig = neu !== null && schlange.length === 0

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
    (ergebnis: Ergebnis, loesung?: string, wortId?: string, grund?: string, aufgegeben?: boolean) => {
      zaehlen(ergebnis, wortId)
      setAusgang({ ergebnis, loesung, wortId, grund, aufgegeben })
    },
    [zaehlen],
  )

  const naechste = useCallback((falsch: boolean) => {
    setSchlange(([erste, ...rest]) => {
      // Falsch beantwortete Aufgaben kommen am Ende der Lektion noch einmal
      if (falsch && erste && erste.art !== 'paare') return [...rest, erste]
      return rest
    })
    if (!falsch) setErledigt((n) => n + 1)
    setSchritt((n) => n + 1)
    setAusgang(null)
  }, [])

  const weiter = useCallback(() => naechste(ausgang?.ergebnis === 'falsch'), [naechste, ausgang])

  // Aufdecken: man bewertet sich selbst, es geht ohne Rückmeldungsblatt direkt weiter
  const selbstBewertet = useCallback(
    (ergebnis: Ergebnis, wortId: string) => {
      zaehlen(ergebnis, wortId)
      naechste(ergebnis === 'falsch')
    },
    [zaehlen, naechste],
  )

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
      })
      klang.geschafft()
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
      titel={tx('Lektion abbrechen?', 'Quit this lesson?')}
      text={tx(
        'Der Fortschritt in dieser Lektion geht verloren.',
        'Your progress in this lesson will be lost.',
      )}
      bleiben={tx('Weitermachen', 'Keep going')}
      verlassen={tx('Abbrechen', 'Quit')}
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
          {ortVon(einheit)} · {einheitTitel(einheit)} · {tx('Lektion', 'Lesson')} {lektion.nummer}
        </p>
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
          <AbfrageSchalter gesperrt={ausgang !== null} />
        </div>
      )}

      {aufgabe && abfrage && !(aufgabe.art === 'paare' && abfrage.modus !== 'gemischt') && (
        <AufgabeAnsicht
          key={`${schritt}|${wie?.art}|${wie?.richtung}|${sprache}`}
          aufgabe={aufgabe}
          wie={wie}
          gesperrt={ausgang !== null}
          onAntwort={beantwortet}
          onSelbst={selbstBewertet}
          onWeiter={weiter}
        />
      )}

      {ausgang && <Rueckmeldung ausgang={ausgang} serie={serie} richtung={wie?.richtung} onWeiter={weiter} />}
      {abbruchFrage}
    </main>
  )
}

// ---------- Aufgaben ----------

function AufgabeAnsicht({
  aufgabe,
  wie,
  gesperrt,
  onAntwort,
  onSelbst,
  onWeiter,
}: {
  aufgabe: Aufgabe
  wie: Wirksam | null
  gesperrt: boolean
  onAntwort: Antwort
  onSelbst: (e: Ergebnis, wortId: string) => void
  onWeiter: () => void
}) {
  switch (aufgabe.art) {
    case 'neu':
      return <NeuesWort wort={aufgabe.wort} onWeiter={onWeiter} />
    case 'abfrage':
      if (!wie) return null
      if (wie.art === 'aufdecken')
        return <Aufdecken wort={aufgabe.wort} richtung={wie.richtung} onSelbst={onSelbst} />
      if (wie.art === 'tippen')
        return (
          <Tippen wort={aufgabe.wort} richtung={wie.richtung} gesperrt={gesperrt} onAntwort={onAntwort} />
        )
      return <Auswahl wort={aufgabe.wort} richtung={wie.richtung} gesperrt={gesperrt} onAntwort={onAntwort} />
    case 'paare':
      return <Paare woerter={aufgabe.woerter} gesperrt={gesperrt} onAntwort={onAntwort} />
  }
}

function NeuesWort({ wort, onWeiter }: { wort: Wort; onWeiter: () => void }) {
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
        {wort.vertrauen === 'niedrig' && (
          <span className="marke warnung">{tx('unsicher – ungeprüft', 'uncertain – unverified')}</span>
        )}
      </section>
      <div className="lektion-fuss">
        <button className="haupt" onClick={onWeiter}>
          {tx('Weiter', 'Continue')}
        </button>
        <Kuerzel>{tx('Enter weiter', 'Enter continue')}</Kuerzel>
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
export function NichtGesucht({ wort }: { wort: Wort }) {
  const andere = synonymeVon(wort).slice(0, 3)
  if (!andere.length) return null
  return (
    <p className="nicht-gesucht">
      {tx('nicht', 'not')}: <span className="hil">{andere.map((w) => w.hil).join(', ')}</span>
    </p>
  )
}
const loesungText = (w: Wort, r: Richtung) => (r === 'hil-de' ? bedeutung(w) : w.hil)

function Auswahl({
  wort,
  richtung,
  gesperrt,
  onAntwort,
}: {
  wort: Wort
  richtung: Richtung
  gesperrt: boolean
  onAntwort: Antwort
}) {
  const optionen = useMemo(() => auswahl(wort, richtung, alleWoerter), [wort, richtung])
  const [gewaehlt, setGewaehlt] = useState<string | null>(null)

  const waehle = useCallback(
    (id: string) => {
      if (gesperrt || gewaehlt) return
      setGewaehlt(id)
      onAntwort(id === wort.id ? 'richtig' : 'falsch', loesungText(wort, richtung), wort.id)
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
        <p className="frage">{frageText(richtung)}</p>
        <div className="mit-ton">
          <p className={`gross ${richtung === 'hil-de' ? 'hil' : ''}`}>{frageWort(wort, richtung)}</p>
          {richtung === 'hil-de' && <Vorlesen wort={wort} auto klein />}
        </div>
        {richtung === 'de-hil' && <NichtGesucht wort={wort} />}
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

function Aufdecken({
  wort,
  richtung,
  onSelbst,
}: {
  wort: Wort
  richtung: Richtung
  onSelbst: (e: Ergebnis, wortId: string) => void
}) {
  const [offen, setOffen] = useState(false)
  const bewerte = useCallback(
    (e: Ergebnis) => {
      if (e === 'richtig') klang.richtig()
      onSelbst(e, wort.id)
    },
    [onSelbst, wort.id],
  )
  useEnter(useCallback(() => (offen ? bewerte('richtig') : setOffen(true)), [offen, bewerte]))
  return (
    <>
      <section className="aufgabe" onClick={() => setOffen(true)}>
        <p className="frage">
          {richtung === 'hil-de'
            ? tx('Weißt du, was das heißt?', 'Do you know what this means?')
            : tx('Weißt du es auf Hiligaynon?', 'Do you know it in Hiligaynon?')}
        </p>
        <div className="mit-ton">
          <p className={`gross ${richtung === 'hil-de' ? 'hil' : ''}`}>{frageWort(wort, richtung)}</p>
          {richtung === 'hil-de' && <Vorlesen wort={wort} auto klein />}
        </div>
        {richtung === 'de-hil' && <NichtGesucht wort={wort} />}
        {offen ? (
          <div className="aufgedeckt">
            <div className="mit-ton">
              <p className={`mittel ${richtung === 'de-hil' ? 'hil' : ''}`}>{loesungText(wort, richtung)}</p>
              {richtung === 'de-hil' && <Vorlesen wort={wort} auto klein />}
            </div>
            {richtung === 'de-hil' && <p className="en">{wort.en}</p>}
          </div>
        ) : (
          <p className="tipp-hinweis">
            {tx('Erst im Kopf beantworten, dann aufdecken.', 'Answer in your head first, then reveal.')}
          </p>
        )}
      </section>
      <div className="lektion-fuss">
        {offen ? (
          <div className="selbst-wahl">
            <button className="haupt zweit" onClick={() => bewerte('falsch')}>
              {tx('Nicht gewusst', 'Didn’t know')}
            </button>
            <button className="haupt" onClick={() => bewerte('richtig')}>
              {tx('Gewusst', 'Knew it')}
            </button>
          </div>
        ) : (
          <button className="haupt" onClick={() => setOffen(true)}>
            {tx('Aufdecken', 'Reveal')}
          </button>
        )}
        <Kuerzel>
          {offen ? tx('Enter gewusst', 'Enter knew it') : tx('Enter aufdecken', 'Enter reveal')}
        </Kuerzel>
      </div>
    </>
  )
}

function Tippen({
  wort,
  richtung,
  gesperrt,
  onAntwort,
}: {
  wort: Wort
  richtung: Richtung
  gesperrt: boolean
  onAntwort: Antwort
}) {
  const [eingabe, setEingabe] = useState('')
  function pruefen(e: React.FormEvent) {
    e.preventDefault()
    if (gesperrt || !eingabe.trim()) return
    const p = pruefe(eingabe, wort, richtung)
    onAntwort(p.ergebnis, loesungText(wort, richtung), wort.id, p.grund)
  }
  const aufgeben = () => {
    if (gesperrt) return
    onAntwort('falsch', loesungText(wort, richtung), wort.id, undefined, true)
  }
  return (
    <>
      <section className="aufgabe">
        <p className="frage">
          {richtung === 'de-hil'
            ? tx('Schreib auf Hiligaynon', 'Write in Hiligaynon')
            : spracheInfo(ausgangssprache()).auf}
        </p>
        <div className="mit-ton">
          <p className={`gross ${richtung === 'hil-de' ? 'hil' : ''}`}>{frageWort(wort, richtung)}</p>
          {richtung === 'hil-de' && <Vorlesen wort={wort} auto klein />}
        </div>
        {richtung === 'de-hil' && <NichtGesucht wort={wort} />}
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

function Paare({ woerter, gesperrt, onAntwort }: { woerter: Wort[]; gesperrt: boolean; onAntwort: Antwort }) {
  const links = useMemo(() => mischen(woerter), [woerter])
  const rechts = useMemo(() => mischen(woerter), [woerter])
  const [wahlL, setWahlL] = useState<string | null>(null)
  const [wahlR, setWahlR] = useState<string | null>(null)
  const [gefunden, setGefunden] = useState<Set<string>>(new Set())
  const [daneben, setDaneben] = useState<string | null>(null)
  const [fehler, setFehler] = useState(0)

  useEffect(() => {
    if (!wahlL || !wahlR) return
    if (wahlL === wahlR) {
      klang.paar()
      const neu = new Set(gefunden).add(wahlL)
      setGefunden(neu)
      if (neu.size === woerter.length)
        setTimeout(() => onAntwort(fehler === 0 ? 'richtig' : 'fast', undefined, undefined), 250)
    } else {
      setDaneben(`${wahlL}|${wahlR}`)
      setFehler((f) => f + 1)
      setTimeout(() => setDaneben(null), 450)
    }
    setWahlL(null)
    setWahlR(null)
  }, [wahlL, wahlR, gefunden, woerter.length, onAntwort, fehler])

  const klasse = (id: string, seite: 'l' | 'r') => {
    if (gefunden.has(id)) return 'gefunden'
    if (daneben && daneben.split('|')[seite === 'l' ? 0 : 1] === id) return 'daneben'
    if ((seite === 'l' ? wahlL : wahlR) === id) return 'gewaehlt'
    return ''
  }

  return (
    <>
      <section className="aufgabe">
        <p className="frage">{tx('Finde die Paare', 'Match the pairs')}</p>
      </section>
      <div className="lektion-fuss">
        <div className="paare">
          <div>
            {links.map((w) => (
              <button
                key={w.id}
                className={`paar hil ${klasse(w.id, 'l')}`}
                disabled={gesperrt || gefunden.has(w.id)}
                onClick={() => setWahlL(w.id)}
              >
                {w.hil}
              </button>
            ))}
          </div>
          <div>
            {rechts.map((w) => (
              <button
                key={w.id}
                className={`paar ${klasse(w.id, 'r')}`}
                disabled={gesperrt || gefunden.has(w.id)}
                onClick={() => setWahlR(w.id)}
              >
                {bedeutung(w)}
              </button>
            ))}
          </div>
        </div>
      </div>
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
  onWeiter,
}: {
  ausgang: Ausgang
  serie: number
  richtung?: Richtung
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
          {titel}
          {wort && <Vorlesen wort={wort} auto={richtung === 'de-hil'} klein />}
        </strong>
        {ausgang.ergebnis !== 'richtig' && ausgang.loesung && (
          <span>
            {tx('Richtig', 'Correct')}: <b>{ausgang.loesung}</b>
          </span>
        )}
        {ausgang.ergebnis !== 'richtig' && ausgang.grund && <span className="klein">{ausgang.grund}</span>}
        {ausgang.ergebnis === 'falsch' && (
          <span className="klein">{tx('Kommt am Ende nochmal.', 'Coming up again at the end.')}</span>
        )}
        {ausgang.ergebnis !== 'falsch' && serie >= 3 && (
          <span className="klein">{tx(`${serie} richtig in Folge!`, `${serie} in a row!`)}</span>
        )}
      </div>
      <button className="haupt" onClick={onWeiter}>
        {tx('Weiter', 'Continue')}
      </button>
      <Kuerzel>{tx('Enter weiter', 'Enter continue')}</Kuerzel>
    </div>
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
    <main className="abschluss">
      <div className="konfetti" aria-hidden="true">
        {konfetti.map((k, i) => (
          <span
            key={i}
            style={{
              left: `${k.links}%`,
              background: k.farbe,
              animationDelay: `${k.verzoegerung}s`,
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
                `${nachher.serie} Tage in Folge – weiter so!`,
                `${nachher.serie} days in a row – keep it up!`,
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
      <Kuerzel>{tx('Enter weiter', 'Enter continue')}</Kuerzel>
    </main>
  )
}

/** Enter-Taste (Computer) löst die Hauptaktion aus. */
export function useEnter(aktion: () => void) {
  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      const ziel = e.target as HTMLElement
      if (e.key !== 'Enter' || e.repeat) return
      if (ziel.tagName === 'BUTTON') return // ein fokussierter Knopf löst selbst aus
      if (ziel instanceof HTMLInputElement && !ziel.readOnly) return
      e.preventDefault()
      aktion()
    }
    window.addEventListener('keydown', taste)
    return () => window.removeEventListener('keydown', taste)
  }, [aktion])
}
