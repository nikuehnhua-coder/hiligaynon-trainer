// Test zu einem Set: Auswahl und Tippen gemischt, am Ende das Ergebnis mit allen Fehlern.
import { useCallback, useMemo, useState } from 'react'
import { klang } from './klang'
import { Auswahl, Rueckmeldung, Tippen, type Antwort, type Ausgang } from './Lektion'
import type { Richtung } from './db'
import type { VokabelSet } from './sets'
import { verwechslungMerken } from './verwechslung'
import { bedeutung, tx } from './sprache'
import type { Wort } from './vokabeln'
import { Nachfrage } from './Nachfrage'

const FRAGEN = 20

interface Frage {
  wort: Wort
  art: 'auswahl' | 'tippen'
  richtung: Richtung
}

const mischen = <T,>(a: T[]) =>
  a
    .map((x) => [Math.random(), x] as const)
    .sort((p, q) => p[0] - q[0])
    .map((p) => p[1])

/** Jede zweite Frage tippen; getippt wird immer Hiligaynon, ausgewählt in beiden Richtungen. */
const fragenBauen = (woerter: Wort[]): Frage[] =>
  mischen(woerter)
    .slice(0, FRAGEN)
    .map((wort, i) => ({
      wort,
      art: i % 2 ? 'tippen' : 'auswahl',
      richtung: i % 4 === 0 ? 'hil-de' : 'de-hil',
    }))

export default function SetTest({ set, onEnde }: { set: VokabelSet; onEnde: () => void }) {
  const [fragen, setFragen] = useState<Frage[]>(() => fragenBauen(set.woerter))
  const [nr, setNr] = useState(0)
  const [ausgang, setAusgang] = useState<Ausgang | null>(null)
  const [falsch, setFalsch] = useState<Wort[]>([])
  const [nachfragen, setNachfragen] = useState(false)
  const frage = fragen[nr] as Frage | undefined

  const antworten: Antwort = useCallback(
    (ergebnis, loesung, wortId, grund, aufgegeben, _teile, gegeben) => {
      if (gegeben && wortId) verwechslungMerken(wortId, gegeben).catch(() => {})
      if (ergebnis === 'falsch') {
        klang.falsch()
        setFalsch((f) => [...f, fragen[nr].wort])
      } else if (ergebnis === 'fast') klang.fast()
      else klang.richtig()
      setAusgang({ ergebnis, loesung, wortId, grund, aufgegeben })
    },
    [fragen, nr],
  )
  const weiter = useCallback(() => {
    setAusgang(null)
    setNr((n) => n + 1)
    if (nr + 1 === fragen.length) klang.geschafft(!falsch.length)
  }, [nr, fragen.length, falsch.length])
  const nochmal = (woerter: Wort[]) => {
    setFragen(fragenBauen(woerter))
    setFalsch([])
    setNr(0)
  }

  const prozent = useMemo(
    () => Math.round((100 * (fragen.length - falsch.length)) / Math.max(1, fragen.length)),
    [fragen, falsch],
  )

  return (
    <main className={`lektion ${ausgang ? 'mit-blatt' : ''}`}>
      <div className="lektion-kopf">
        <button
          className="schliessen"
          onClick={() => (nr > 0 && frage ? setNachfragen(true) : onEnde())}
          aria-label={tx('Test beenden', 'End test')}
        >
          ✕
        </button>
        <div className="fortschritt-balken">
          <span style={{ width: `${(100 * (nr + (ausgang ? 1 : 0))) / fragen.length}%` }} />
        </div>
        <span className="wh-zaehler">
          {Math.min(nr + 1, fragen.length)}/{fragen.length}
        </span>
      </div>
      <p className="lektion-titel">Test · {set.titel}</p>

      {frage ? (
        frage.art === 'tippen' ? (
          <Tippen
            key={nr}
            wort={frage.wort}
            richtung={frage.richtung}
            gesperrt={ausgang !== null}
            onAntwort={antworten}
          />
        ) : (
          <Auswahl
            key={nr}
            wort={frage.wort}
            richtung={frage.richtung}
            gesperrt={ausgang !== null}
            onAntwort={antworten}
          />
        )
      ) : (
        <section className="spiel-ende">
          <p className="ende-gross">{prozent} %</p>
          <p>
            {tx(
              `${fragen.length - falsch.length} von ${fragen.length} richtig`,
              `${fragen.length - falsch.length} of ${fragen.length} correct`,
            )}
          </p>
          {falsch.length > 0 && (
            <>
              <ul className="gruppe set-woerter">
                {falsch.map((w) => (
                  <li key={w.id}>
                    <i className="stand b-schwer" />
                    <span className="set-hil">{w.hil}</span>
                    <span className="set-de">{bedeutung(w)}</span>
                  </li>
                ))}
              </ul>
              <button className="haupt" onClick={() => nochmal(falsch)}>
                {tx('Falsche nochmal', 'Retry the wrong ones')}
              </button>
            </>
          )}
          <button className={falsch.length ? 'neben' : 'haupt'} onClick={() => nochmal(set.woerter)}>
            {tx('Neuer Test', 'New test')}
          </button>
          <button className="neben" onClick={onEnde}>
            {tx('Fertig', 'Done')}
          </button>
        </section>
      )}
      {ausgang && frage && (
        <Rueckmeldung ausgang={ausgang} serie={0} richtung={frage.richtung} kommtNochmal={false} onWeiter={weiter} />
      )}
      {nachfragen && (
        <Nachfrage
          titel={tx('Test verlassen?', 'Quit the test?')}
          text={tx('Das Ergebnis wird nicht angezeigt.', 'You won’t see a result.')}
          bleiben={tx('Weitermachen', 'Keep going')}
          verlassen={tx('Test verlassen', 'Quit')}
          onBleiben={() => setNachfragen(false)}
          onVerlassen={onEnde}
        />
      )}
    </main>
  )
}
