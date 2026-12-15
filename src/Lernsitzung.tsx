import { useCallback, useEffect, useState } from 'react'
import type { Grade } from 'ts-fsrs'
import { BEWERTUNGEN, abstandText, bewerten, naechsteKarte, vorschau, type Lernkarte, type Vorschau } from './lernen'
import type { Wort } from './vokabeln'

export default function Lernsitzung({ onEnde }: { onEnde: () => void }) {
  const [karte, setKarte] = useState<Lernkarte | null | undefined>(undefined)
  const [aufgedeckt, setAufgedeckt] = useState(false)
  const [abstaende, setAbstaende] = useState<Vorschau[]>([])
  const [geschafft, setGeschafft] = useState(0)
  const [speichert, setSpeichert] = useState(false)

  const laden = useCallback(async (letzteId?: string) => {
    const k = await naechsteKarte(letzteId)
    setKarte(k)
    setAufgedeckt(false)
    setAbstaende(k ? await vorschau(k) : [])
  }, [])

  useEffect(() => {
    laden()
  }, [laden])

  const bewerte = useCallback(
    async (b: Grade) => {
      if (!karte || speichert) return
      setSpeichert(true)
      await bewerten(karte, b)
      setGeschafft((n) => n + 1)
      await laden(`${karte.wort.id}|${karte.richtung}`)
      setSpeichert(false)
    },
    [karte, laden, speichert],
  )

  // Tastatur: Leertaste/Enter = aufdecken, 1–4 = bewerten
  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      if (!karte) return
      if (!aufgedeckt && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault()
        setAufgedeckt(true)
      } else if (aufgedeckt && ['1', '2', '3', '4'].includes(e.key)) {
        bewerte(Number(e.key) as Grade)
      }
    }
    window.addEventListener('keydown', taste)
    return () => window.removeEventListener('keydown', taste)
  }, [karte, aufgedeckt, bewerte])

  if (karte === undefined) return null

  if (karte === null) {
    return (
      <main className="lernen">
        <div className="ende">
          <p className="ende-gross">Salamat!</p>
          <p>{geschafft > 0 ? `${geschafft} Karten geschafft. Für jetzt ist alles erledigt.` : 'Gerade ist nichts fällig.'}</p>
          <button className="haupt" onClick={onEnde}>
            Zurück
          </button>
        </div>
      </main>
    )
  }

  const { wort, richtung } = karte
  const hilZuerst = richtung === 'hil-de'

  return (
    <main className="lernen">
      <div className="leiste">
        <button className="zurueck" onClick={onEnde}>
          ‹ Beenden
        </button>
        <span className="geschafft">{geschafft} geschafft</span>
      </div>

      <article className={`karte ${aufgedeckt ? 'offen' : ''}`} onClick={() => setAufgedeckt(true)}>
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
          <p className="thema">{wort.thema}{wort.wortart ? ` · ${wort.wortart}` : ''}</p>
        </div>

        {aufgedeckt && <Rueckseite wort={wort} hilZuerst={hilZuerst} />}
      </article>

      <div className="steuerung">
        {!aufgedeckt ? (
          <button className="haupt" onClick={() => setAufgedeckt(true)}>
            Aufdecken
          </button>
        ) : (
          <div className="bewertungen">
            {BEWERTUNGEN.map((b) => (
              <button key={b.wert} className={`bewertung ${b.klasse}`} disabled={speichert} onClick={() => bewerte(b.wert)}>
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
          {wort.wurzel && (<><dt>Wurzel</dt><dd>{wort.wurzel}</dd></>)}
          {wort.affixe && (<><dt>Affixe</dt><dd>{wort.affixe}</dd></>)}
          <dt>Stufe</dt>
          <dd>{wort.stufe}</dd>
          <dt>Vertrauen</dt>
          <dd>{wort.vertrauen}</dd>
          <dt>Quellen</dt>
          <dd>
            {wort.quellen.length ? (
              <ul>{wort.quellen.map((q) => <li key={q}>{q}</li>)}</ul>
            ) : (
              'keine – aus allgemeinem Wissen'
            )}
          </dd>
        </dl>
      </details>
    </div>
  )
}
