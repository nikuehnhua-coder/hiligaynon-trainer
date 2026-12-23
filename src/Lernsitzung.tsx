import { Formatiert } from './Formatiert'
import { Vergleich } from './Vergleich'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Rating, type Grade } from 'ts-fsrs'
import {
  bewertungen,
  type RichtungsWahl,
  abstandText,
  bewerten,
  faelligAnzahl,
  naechsteKarte,
  neueKarten,
  vorschau,
  type Lernkarte,
  type Vorschau,
} from './lernen'
import { auswahl, pruefe, type Pruefung } from './pruefen'
import { Kuerzel, NichtGesucht, WeissNicht } from './Lektion'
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
import { alleWoerter, type Wort } from './vokabeln'
import { Vorlesen } from './Aussprache'

export default function Lernsitzung({
  set,
  onEnde,
}: {
  set?: VokabelSet | null // nur dieses Set, sonst alles, was fällig ist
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

  const laden = useCallback(async (w: RichtungsWahl, letzteId?: string) => {
    const k = await naechsteKarte(w, letzteId, nur)
    setKarte(k)
    setAbstaende(k ? await vorschau(k) : [])
    setOffen(await faelligAnzahl(w, nur))
    if (!k && set) setUnbekannt((await neueKarten(set.woerter, w, Infinity)).filter((x, _, a) => x.richtung === a[0].richtung).length)
  }, [nur, set])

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
    if (wahl) laden(wahl)
  }, [wahl, laden])

  // „Gemischt“: pro Karte zufällig Auswahl oder Eintippen
  const modus = useMemo(
    () => (abfrage?.modus === 'gemischt' ? (Math.random() < 0.5 ? 'auswahl' : 'tippen') : abfrage?.modus),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [karte, abfrage?.modus],
  )

  // Bei neuer Karte oder anderem Modus: Antwort zurücksetzen
  useEffect(() => {
    setAufgedeckt(false)
    setGewaehlt(null)
    setEingabe('')
    setPruefung(null)
    setVorschlag(null)
    setAufgegeben(false)
  }, [karte, modus])

  const optionen = useMemo(
    () => (karte && modus === 'auswahl' ? auswahl(karte.wort, karte.richtung, alleWoerter) : []),
    [karte, modus],
  )

  const bewerte = useCallback(
    async (b: Grade) => {
      if (!karte || speichert || !wahl) return
      setSpeichert(true)
      await bewerten(karte, b)
      setGeschafft((n) => n + 1)
      if (neue.length) {
        setNeue(neue.slice(1))
        setKarte(neue[0])
        setAbstaende(await vorschau(neue[0]))
        setOffen(await faelligAnzahl(wahl, nur))
      } else await laden(wahl, `${karte.wort.id}|${karte.richtung}`)
      setSpeichert(false)
    },
    [karte, laden, speichert, wahl, neue, nur],
  )

  const waehle = useCallback(
    (id: string) => {
      if (!karte || aufgedeckt) return
      setGewaehlt(id)
      setVorschlag(id === karte.wort.id ? Rating.Good : Rating.Again)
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

  function pruefeEingabe(e: React.FormEvent) {
    e.preventDefault()
    if (!karte || aufgedeckt || !eingabe.trim()) return
    const p = pruefe(eingabe, karte.wort, karte.richtung)
    setPruefung(p)
    setVorschlag(p.ergebnis === 'richtig' ? Rating.Good : p.ergebnis === 'fast' ? Rating.Hard : Rating.Again)
    setAufgedeckt(true)
  }

  // Tastatur: Leertaste/Enter = aufdecken bzw. Vorschlag übernehmen, 1–4 = wählen/bewerten
  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      if (!karte || (e.target as HTMLElement).tagName === 'INPUT') return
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
  }, [karte, aufgedeckt, modus, optionen, vorschlag, waehle, bewerte, aufgeben])

  if (karte === undefined || !modus || !wahl) return null

  const gesamt = geschafft + offen + neue.length + (karte?.karte === null ? 1 : 0)
  const kopfleiste = (
    <>
      <div className="lektion-kopf">
        <button className="schliessen" onClick={onEnde} aria-label={tx('Wiederholen beenden', 'End review')}>
          ✕
        </button>
        <div className="fortschritt-balken">
          <span
            style={{
              width: `${gesamt ? Math.round((100 * geschafft) / gesamt) : 100}%`,
            }}
          />
        </div>
        <span className="wh-zaehler">
          {geschafft}/{gesamt}
        </span>
      </div>
      <div className="lektion-zeile">
        <p className="lektion-titel">{set ? `${tx('Lernen', 'Learn')} · ${set.titel}` : tx('Wiederholen', 'Review')}</p>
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
          <p>
            {geschafft > 0
              ? `${anzahl(geschafft, 'Karte', 'Karten', 'card', 'cards')} ${tx('geschafft', 'done')}. `
              : ''}
            {set
              ? tx('In diesem Set ist gerade nichts fällig.', 'Nothing due in this set right now.')
              : wahl === 'beide'
              ? tx(
                  'Alles wiederholt – weiter geht es im Lernpfad.',
                  'All reviewed – carry on along the route.',
                )
              : tx(
                  'In dieser Richtung ist gerade nichts fällig.',
                  'Nothing due in this direction right now.',
                )}
          </p>
          {unbekannt > 0 && (
            <button className="haupt" onClick={neueStarten}>
              {tx(
                `${anzahl(Math.min(10, unbekannt), 'neues Wort', 'neue Wörter', '', '')} lernen`,
                `Learn ${anzahl(Math.min(10, unbekannt), '', '', 'new word', 'new words')}`,
              )}
            </button>
          )}
          <button className={unbekannt > 0 ? 'neben' : 'haupt'} onClick={onEnde}>
            {tx('Zurück', 'Back')}
          </button>
        </div>
      </main>
    )
  }

  const { wort, richtung } = karte
  const hilZuerst = richtung === 'hil-de'
  const gewaehltText = optionen.find((o) => o.id === gewaehlt)?.text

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
          {hilZuerst ? (
            <div className="mit-ton">
              <p className="wort hil">{wort.hil}</p>
              <Vorlesen wort={wort} auto klein />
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
                : tx(`Du hast „${gewaehltText}“ gewählt.`, `You picked “${gewaehltText}”.`)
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
                  `.${pruefung.grund ? ` ${pruefung.grund}${/[.?!]$/.test(pruefung.grund) ? '' : '.'}` : ''}`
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

        {aufgedeckt && (
          <div className="bewertungen">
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
            <Kuerzel>
              {tx('Enter Vorschlag übernehmen · 1–4 bewerten', 'Enter accept suggestion · 1–4 rate')}
            </Kuerzel>
          </div>
        )}
        {!aufgedeckt && modus === 'aufdecken' && (
          <Kuerzel>{tx('Leertaste oder Enter aufdecken', 'Space or Enter reveal')}</Kuerzel>
        )}
      </div>
    </main>
  )
}

function Rueckmeldung({ ergebnis, text }: { ergebnis: 'richtig' | 'fast' | 'falsch'; text?: string }) {
  const titel = {
    richtig: tx('✓ Richtig!', '✓ Correct!'),
    fast: tx('≈ Fast richtig', '≈ Almost'),
    falsch: tx('✗ Leider falsch', '✗ Not quite'),
  }[ergebnis]
  return (
    <div className={`rueckmeldung ${ergebnis}`}>
      <strong>{titel}</strong>
      {text && (
        <span>
          <Formatiert text={text} />
        </span>
      )}
    </div>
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

      <Vergleich wort={wort} hoechstens={2} />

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

      {wort.notizen && sprache_() === 'de' && <p className="notiz">{wort.notizen}</p>}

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
