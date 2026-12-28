// Startseite am Desktop (ab 900 px): Linien und Strecke als waagrechter Fahrplan, darunter der gewählte
// Halt und der heutige Stand. Auf dem iPhone bleibt alles wie in Strassenpfad.tsx.
import SicherungsHinweis from './SicherungsHinweis'
import { useSyncExternalStore } from 'react'
import type { Stand } from './belohnung'
import { linieVon } from './route'
import { anzahl, tx, useSprache } from './sprache'
import type { Heute } from './lernen'
import { nurRichtung } from './Schalter'
import { Buch, Flamme, UhrSymbol, Wiederholen } from './Symbole'
import { Ring, type Zustand } from './Pfad'
import type { HaltInfo } from './strasse/szenen'
import { JeepneySeite } from './strasse/figuren'
import { wahrzeichenVon } from './strasse/wahrzeichen-namen'

const breit = window.matchMedia('(min-width: 900px)')
export const useBreit = () =>
  useSyncExternalStore(
    (los) => {
      breit.addEventListener('change', los)
      return () => breit.removeEventListener('change', los)
    },
    () => breit.matches,
  )

const SICHT = 7
const thema = (h: HaltInfo) => (h.grammatik ? `${tx('Grammatik', 'Grammar')}: ${h.thema}` : h.thema)

export default function Fahrplan({
  linien,
  linie,
  halte,
  wahl,
  jeep,
  zustand,
  unterwegsNach,
  anreise,
  stand,
  woerter,
  heute,
  onLinie,
  onHalt,
  onOeffnen,
  onEinstufung,
  onWiederholen,
  onKurz,
}: {
  linien: { linie: number; fertig: number; halte: number }[]
  linie: number
  halte: HaltInfo[]
  wahl: number
  /** Halt, an dem der Jeepney steht; null auf anderen Linien */
  jeep: number | null
  zustand: Zustand
  unterwegsNach?: string
  /** „Mit dem Boot nach Guimaras“, wenn es auf eine andere Linie geht */
  anreise?: string
  stand: Stand
  woerter: number
  heute: Heute | undefined
  onLinie: (s: number) => void
  onHalt: (i: number) => void
  onOeffnen: () => void
  onEinstufung?: () => void
  onWiederholen: () => void
  onKurz: () => void
}) {
  const sprache = useSprache()
  const faellig = heute?.anzahl ?? 0
  const nur = heute && nurRichtung(heute.wahl, sprache, true)
  const von = Math.max(0, Math.min(wahl - 3, halte.length - SICHT))
  const h = halte[wahl]
  const w = wahrzeichenVon(h.ort)
  return (
    <div className="fahrplan">
      <section className="fp-karte">
        <nav className="fp-linien" aria-label={tx('Linien', 'Routes')}>
          {linien.map((l) => (
            <button
              key={l.linie}
              className={`fp-linie ${l.linie === linie ? 'aktiv' : ''}`}
              onClick={() => onLinie(l.linie)}
              aria-pressed={l.linie === linie}
            >
              <span className="fp-nummer">{l.linie}</span>
              <strong>{linieVon(l.linie).name}</strong>
              <small>
                {l.fertig}/{l.halte}
              </small>
            </button>
          ))}
        </nav>
        <div className="fp-strecke">
          <button
            className="fp-pfeil"
            onClick={() => onHalt(wahl - 1)}
            disabled={wahl === 0}
            aria-label={tx('Voriger Halt', 'Previous stop')}
          >
            ‹
          </button>
          <ol>
            {halte.slice(von, von + SICHT).map((x, k) => {
              const i = von + k
              const klassen = [
                x.zustand,
                i === wahl && 'gewaehlt',
                i === 0 && 'anfang',
                i === halte.length - 1 && 'ende',
              ]
              return (
                <li key={x.einheit.id} className={klassen.filter(Boolean).join(' ')}>
                  <button
                    onClick={() => onHalt(i)}
                    aria-current={i === wahl ? 'step' : undefined}
                    title={`${x.ort} – ${thema(x)}`}
                  >
                    <span className="fp-marke" aria-hidden="true">
                      {i === jeep ? (
                        <svg className="fp-jeep" viewBox="-108 -104 212 108">
                          <JeepneySeite route="" />
                        </svg>
                      ) : (
                        <i>
                          {x.zustand === 'fertig' && (
                            <svg viewBox="0 0 12 12">
                              <path d="M2.6 6.3l2.3 2.3 4.5-5" />
                            </svg>
                          )}
                        </i>
                      )}
                    </span>
                    <strong>{x.ort}</strong>
                  </button>
                </li>
              )
            })}
          </ol>
          <button
            className="fp-pfeil"
            onClick={() => onHalt(wahl + 1)}
            disabled={wahl === halte.length - 1}
            aria-label={tx('Nächster Halt', 'Next stop')}
          >
            ›
          </button>
        </div>
      </section>

      <div className="fp-reihe">
        {unterwegsNach ? (
          <section className="fp-karte fp-halt halt-info unterwegs" key="unterwegs">
            <div className="fp-halt-text">
              <p className="halt-kicker">
                {tx('Linie', 'Route')} {linie} · {linieVon(linie).name}
              </p>
              <h1 className="halt-titel">
                {tx('Weiter nach', 'On to')} {unterwegsNach}
                <span className="punkte" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              </h1>
              {anreise && <p className="halt-leise">{anreise}</p>}
            </div>
          </section>
        ) : (
          <section className="fp-karte fp-halt halt-info" key={h.einheit.id}>
            <div className="fp-halt-text">
              <p className="halt-kicker">
                {tx('Linie', 'Route')} {linie} · {tx('Halt', 'Stop')} {h.nummer} {tx('von', 'of')} {h.vonInsgesamt}
                {zustand === 'fertig' || zustand === 'wieder' ? ` · ${tx('geschafft', 'done')}` : ''}
              </p>
              <h1 className="halt-titel">
                {h.ort} <span>– {thema(h)}</span>
              </h1>
              <p className="halt-leise">
                {h.grammatik
                  ? tx(
                      'Pflichthalt · kurze Erklärung mit Übungen',
                      'Required stop · short explanation with exercises',
                    )
                  : `${anzahl(h.woerter, 'Wort', 'Wörter', 'word', 'words')}${w ? ` · ${tx('Wahrzeichen', 'Landmark')}: ${w}` : ''}`}
                {zustand === 'wieder' && ` · ${tx('neue Wörter dazugekommen', 'new words added')}`}
              </p>
            </div>
            <div className="fp-halt-aktion">
              {!h.grammatik && (
                <div className="halt-fortschritt">
                  <div className="balken" aria-hidden="true">
                    <span style={{ width: `${(h.geschafft / Math.max(1, h.lektionen)) * 100}%` }} />
                  </div>
                  <span className="zahl">
                    {h.geschafft}/{h.lektionen}{' '}
                    {h.lektionen === 1 ? tx('Lektion', 'lesson') : tx('Lektionen', 'lessons')}
                  </span>
                </div>
              )}
              <button className={`haupt ${zustand === 'gesperrt' ? 'zweit' : ''}`} onClick={onOeffnen}>
                {zustand === 'fertig'
                  ? tx('Nochmal üben', 'Practise again')
                  : h.grammatik
                    ? tx('Erklärung lesen', 'Read the explanation')
                    : zustand === 'gesperrt'
                      ? tx('Halt ansehen', 'View this stop')
                      : tx('Lektion starten', 'Start lesson')}
              </button>
            </div>
          </section>
        )}
        <section className="fp-karte fp-heute">
          <dl className="fp-zahlen">
            <div className={`status ${stand.heuteAktiv ? 'an' : ''}`}>
              <dt>{stand.serie === 1 ? tx('Tag Serie', 'day streak') : tx('Tage Serie', 'day streak')}</dt>
              <dd className="status-wert serie">
                <Flamme /> {stand.serie}
              </dd>
            </div>
            <div>
              <dt>{tx('XP heute', 'XP today')}</dt>
              <dd>
                <Ring anteil={Math.min(1, stand.xpHeute / stand.tagesziel)} />
                <span>
                  {Math.min(stand.xpHeute, stand.tagesziel)}
                  <small>/{stand.tagesziel}</small>
                </span>
              </dd>
            </div>
            <div>
              <dt>{tx('Wörter', 'words')}</dt>
              <dd>
                <Buch /> {woerter}
              </dd>
            </div>
          </dl>
          <div className="fp-ueben">
            <button className="fp-wdh" onClick={onWiederholen} disabled={faellig === 0}>
              <Wiederholen />
              <span>
                <strong>{tx('Wiederholen', 'Review')}</strong>
                <small>
                  {faellig === 0
                    ? heute?.spaeter
                      ? tx('gerade nichts fällig', 'nothing due right now')
                      : tx('heute nichts fällig', 'nothing due today')
                    : tx(
                        nur ? `${faellig} fällig` : `${faellig} ${faellig === 1 ? 'Wort' : 'Wörter'} fällig`,
                        nur ? `${faellig} due` : `${faellig} ${faellig === 1 ? 'word' : 'words'} due`,
                      )}
                  {faellig > 0 && nur && <> · {nur}</>}
                </small>
              </span>
            </button>
            {faellig > 0 && (
              <button
                className="fp-kurz"
                onClick={onKurz}
                aria-label={tx('Nur 5 Minuten wiederholen', 'Review for just 5 minutes')}
              >
                <UhrSymbol />
                <small>{tx('5 Min.', '5 min')}</small>
              </button>
            )}
          </div>
          {onEinstufung && (
            <button className="fp-test" onClick={onEinstufung}>
              {tx('Schon bekannt? Einstufungstest', 'Know these? Placement test')}
            </button>
          )}
        </section>
      </div>
      <SicherungsHinweis />
    </div>
  )
}
