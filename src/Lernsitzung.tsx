import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Rating, type Grade } from 'ts-fsrs'
import { holeEinstellung, setzeEinstellung } from './db'
import {
  BEWERTUNGEN,
  STANDARD_RICHTUNG,
  abstandText,
  bewerten,
  naechsteKarte,
  vorschau,
  type Lernkarte,
  type RichtungsWahl,
  type Vorschau,
} from './lernen'
import { auswahl, pruefe, type Pruefung } from './pruefen'
import { alleWoerter, type Wort } from './vokabeln'

export type Lernmodus = 'aufdecken' | 'auswahl' | 'tippen'

const MODI: { wert: Lernmodus; text: string }[] = [
  { wert: 'aufdecken', text: 'Aufdecken' },
  { wert: 'auswahl', text: 'Auswahl' },
  { wert: 'tippen', text: 'Tippen' },
]

const RICHTUNGEN: { wert: RichtungsWahl; text: string }[] = [
  { wert: 'beide', text: 'Beide' },
  { wert: 'hil-de', text: 'Hil → De' },
  { wert: 'de-hil', text: 'De → Hil' },
]

export default function Lernsitzung({ onEnde }: { onEnde: () => void }) {
  const modus = useLiveQuery(() => holeEinstellung<Lernmodus>('lernmodus', 'aufdecken'))
  const wahl = useLiveQuery(() => holeEinstellung<RichtungsWahl>('richtung', STANDARD_RICHTUNG))

  const [karte, setKarte] = useState<Lernkarte | null | undefined>(undefined)
  const [aufgedeckt, setAufgedeckt] = useState(false)
  const [abstaende, setAbstaende] = useState<Vorschau[]>([])
  const [geschafft, setGeschafft] = useState(0)
  const [speichert, setSpeichert] = useState(false)

  // Antwort-Zustand für Auswahl und Tippen
  const [gewaehlt, setGewaehlt] = useState<string | null>(null)
  const [eingabe, setEingabe] = useState('')
  const [pruefung, setPruefung] = useState<Pruefung | null>(null)
  const [vorschlag, setVorschlag] = useState<Grade | null>(null)

  const laden = useCallback(async (w: RichtungsWahl, letzteId?: string) => {
    const k = await naechsteKarte(w, letzteId)
    setKarte(k)
    setAbstaende(k ? await vorschau(k) : [])
  }, [])

  // Neue Karte laden beim Start und wenn die Richtung umgestellt wird
  useEffect(() => {
    if (wahl) laden(wahl)
  }, [wahl, laden])

  // Bei neuer Karte oder anderem Modus: Antwort zurücksetzen
  useEffect(() => {
    setAufgedeckt(false)
    setGewaehlt(null)
    setEingabe('')
    setPruefung(null)
    setVorschlag(null)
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
      await laden(wahl, `${karte.wort.id}|${karte.richtung}`)
      setSpeichert(false)
    },
    [karte, laden, speichert, wahl],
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
  }, [karte, aufgedeckt, modus, optionen, vorschlag, waehle, bewerte])

  if (karte === undefined || !modus || !wahl) return null

  const kopfleiste = (
    <>
      <div className="leiste">
        <button className="zurueck" onClick={onEnde}>
          ‹ Beenden
        </button>
        <span className="leiste-titel">Wiederholen</span>
        <span className="geschafft">{geschafft} geschafft</span>
      </div>
      <div className="schalter">
        <Segmente werte={MODI} aktiv={modus} onWahl={(m) => setzeEinstellung('lernmodus', m)} />
        <Segmente werte={RICHTUNGEN} aktiv={wahl} onWahl={(r) => setzeEinstellung('richtung', r)} />
      </div>
    </>
  )

  if (karte === null) {
    return (
      <main className="lernen">
        {kopfleiste}
        <div className="ende">
          <p className="ende-gross">Salamat!</p>
          <p>
            {geschafft > 0 ? `${geschafft} Karten geschafft. ` : ''}
            {wahl === 'beide' ? 'Alles wiederholt – weiter geht es im Lernpfad.' : 'In dieser Richtung ist gerade nichts fällig.'}
          </p>
          <button className="haupt" onClick={onEnde}>
            Zurück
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
          <span className="richtung">{hilZuerst ? 'Hiligaynon → Deutsch' : 'Deutsch → Hiligaynon'}</span>
          {karte.karte === null && <span className="marke neu">neu</span>}
        </div>

        <div className="vorne">
          {hilZuerst ? (
            <p className="wort hil">{wort.hil}</p>
          ) : (
            <>
              <p className="wort">{wort.de}</p>
              <p className="en">{wort.en}</p>
            </>
          )}
          <p className="thema">
            {wort.thema}
            {wort.wortart ? ` · ${wort.wortart}` : ''}
          </p>
        </div>

        {aufgedeckt && modus === 'auswahl' && gewaehlt && (
          <Rueckmeldung
            ergebnis={gewaehlt === wort.id ? 'richtig' : 'falsch'}
            text={gewaehlt === wort.id ? undefined : `Du hast „${gewaehltText}“ gewählt.`}
          />
        )}
        {aufgedeckt && modus === 'tippen' && pruefung && (
          <Rueckmeldung
            ergebnis={pruefung.ergebnis}
            text={
              pruefung.ergebnis === 'richtig'
                ? undefined
                : `Du hast „${eingabe.trim()}“ geschrieben${pruefung.grund ? ` (${pruefung.grund})` : ''}.`
            }
          />
        )}

        {aufgedeckt && <Rueckseite wort={wort} hilZuerst={hilZuerst} />}
      </article>

      <div className="steuerung">
        {!aufgedeckt && modus === 'aufdecken' && (
          <button className="haupt" onClick={() => setAufgedeckt(true)}>
            Aufdecken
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
          </div>
        )}

        {!aufgedeckt && modus === 'tippen' && (
          <form className="tippen" onSubmit={pruefeEingabe}>
            <input
              className="eingabe"
              autoFocus
              value={eingabe}
              onChange={(e) => setEingabe(e.target.value)}
              placeholder={hilZuerst ? 'Auf Deutsch …' : 'Auf Hiligaynon …'}
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="done"
            />
            <button type="submit" className="haupt klein" disabled={!eingabe.trim()}>
              Prüfen
            </button>
          </form>
        )}

        {aufgedeckt && (
          <div className="bewertungen">
            {BEWERTUNGEN.map((b) => (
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
          </div>
        )}
      </div>
    </main>
  )
}

function Segmente<T extends string>({
  werte,
  aktiv,
  onWahl,
}: {
  werte: { wert: T; text: string }[]
  aktiv: T
  onWahl: (w: T) => void
}) {
  return (
    <div className="segmente" role="radiogroup">
      {werte.map((w) => (
        <button
          key={w.wert}
          role="radio"
          aria-checked={w.wert === aktiv}
          className={w.wert === aktiv ? 'aktiv' : ''}
          onClick={(e) => {
            e.currentTarget.blur() // sonst lösen Leertaste/Enter später wieder diesen Knopf aus
            onWahl(w.wert)
          }}
        >
          {w.text}
        </button>
      ))}
    </div>
  )
}

function Rueckmeldung({ ergebnis, text }: { ergebnis: 'richtig' | 'fast' | 'falsch'; text?: string }) {
  const titel = { richtig: '✓ Richtig!', fast: '≈ Fast richtig', falsch: '✗ Leider falsch' }[ergebnis]
  return (
    <div className={`rueckmeldung ${ergebnis}`}>
      <strong>{titel}</strong>
      {text && <span>{text}</span>}
    </div>
  )
}

function Rueckseite({ wort, hilZuerst }: { wort: Wort; hilZuerst: boolean }) {
  return (
    <div className="hinten">
      {hilZuerst ? (
        <>
          <p className="wort">{wort.de}</p>
          <p className="en">{wort.en}</p>
        </>
      ) : (
        <p className="wort hil">{wort.hil}</p>
      )}

      <div className="marken">
        {wort.nutzung !== 'alltag' && <span className={`marke ${wort.nutzung}`}>{wort.nutzung}</span>}
        {wort.vertrauen === 'niedrig' && <span className="marke warnung">unsicher – ungeprüft</span>}
        {wort.muttersprachler_geprueft && <span className="marke geprueft">✓ geprüft</span>}
      </div>

      {wort.stattdessen && (
        <p className="stattdessen">
          Im Alltag sagt man eher: <strong>{wort.stattdessen}</strong>
        </p>
      )}

      {wort.beispiel_hil && (
        <div className="beispiel">
          <p className="hil">{wort.beispiel_hil}</p>
          {wort.beispiel_en && <p className="en">{wort.beispiel_en}</p>}
        </div>
      )}

      {wort.notizen && <p className="notiz">{wort.notizen}</p>}

      <details className="details" onClick={(e) => e.stopPropagation()}>
        <summary>Details &amp; Quellen</summary>
        <dl>
          {wort.wurzel && (
            <>
              <dt>Wurzel</dt>
              <dd>{wort.wurzel}</dd>
            </>
          )}
          {wort.affixe && (
            <>
              <dt>Affixe</dt>
              <dd>{wort.affixe}</dd>
            </>
          )}
          <dt>Stufe</dt>
          <dd>{wort.stufe}</dd>
          <dt>Vertrauen</dt>
          <dd>{wort.vertrauen}</dd>
          <dt>Quellen</dt>
          <dd>
            {wort.quellen.length ? (
              <ul>
                {wort.quellen.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            ) : (
              'keine – aus allgemeinem Wissen'
            )}
          </dd>
        </dl>
      </details>
    </div>
  )
}
