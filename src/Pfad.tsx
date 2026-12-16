import { useEffect, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from './db'
import { belohnungsStand, xpFuerLektion } from './belohnung'
import { lektionGeschafft, pfad, STUFEN, type Einheit, type Lektion } from './lernpfad'
import { halteDerLinie, linieVon, ortVon } from './route'
import { Jeepney, Stempel } from './Jeepney'
import { Buch, Flamme, Wiederholen } from './Symbole'
import { AbfrageSchalter } from './Schalter'
import Sonne from './Sonne'
import { wortNachId } from './vokabeln'

type Zustand = 'fertig' | 'aktuell' | 'gesperrt'

// Geometrie der Strecke (in px, die Strecke ist immer STRECKE breit)
const STRECKE = 340
const ABSTAND = 132
const OBEN = 112
const xVon = (i: number) => (i % 2 === 0 ? 96 : STRECKE - 96)
const yVon = (i: number) => OBEN + i * ABSTAND

export default function Pfad({
  onLektion,
  onWiederholen,
}: {
  onLektion: (l: Lektion) => void
  onWiederholen: () => void
}) {
  const daten = useLiveQuery(async () => {
    const karten = await db.karten.toArray()
    const jetzt = Date.now()
    return {
      gelernt: new Set(karten.map((k) => k.wortId)),
      faellig: karten.filter((k) => k.faellig <= jetzt && wortNachId.has(k.wortId)).length,
      stand: await belohnungsStand(),
    }
  })
  const [offen, setOffen] = useState<Einheit | null>(null)
  const aktuellRef = useRef<HTMLButtonElement>(null)
  const gescrollt = useRef(false)

  // Beim Öffnen zur aktuellen Haltestelle scrollen
  useEffect(() => {
    if (!daten || gescrollt.current) return
    gescrollt.current = true
    const halt = aktuellRef.current
    if (halt && halt.getBoundingClientRect().top > window.innerHeight * 0.7)
      halt.scrollIntoView({ block: 'center' })
  }, [daten])

  if (!daten) return null
  const { gelernt, faellig, stand } = daten

  const fertig = (e: Einheit) => e.lektionen.every((l) => lektionGeschafft(l, gelernt))
  const aktuell = pfad.find((e) => !fertig(e))
  const zustand = (e: Einheit): Zustand => (fertig(e) ? 'fertig' : e === aktuell ? 'aktuell' : 'gesperrt')
  const zielAnteil = Math.min(1, stand.xpHeute / stand.tagesziel)
  const stufen = [...new Set(pfad.map((e) => e.stufe))]

  return (
    <main className="start">
      <header className="kopf">
        <Sonne className="kopf-sonne" />
        <h1>HILIGAYNON</h1>
        <p className="unterzeile">Ilonggo, wie es in Iloilo gesprochen wird</p>
      </header>

      <section className="statusleiste">
        <div className={`status ${stand.heuteAktiv ? 'an' : ''}`}>
          <span className="status-wert serie">
            <Flamme /> {stand.serie}
          </span>
          <span className="status-text">{stand.serie === 1 ? 'Tag Serie' : 'Tage Serie'}</span>
        </div>
        <div className="status">
          <Ring anteil={zielAnteil} />
          <span className="status-text">
            {Math.min(stand.xpHeute, stand.tagesziel)}/{stand.tagesziel} XP heute
          </span>
        </div>
        <div className="status">
          <span className="status-wert woerter">
            <Buch /> {gelernt.size}
          </span>
          <span className="status-text">Wörter</span>
        </div>
      </section>

      {faellig > 0 && (
        <button className="wiederholen-karte" onClick={onWiederholen}>
          <span className="wk-symbol">
            <Wiederholen />
          </span>
          <span className="zeile-text">
            <strong>
              {faellig} {faellig === 1 ? 'Karte' : 'Karten'} wiederholen
            </strong>
            <small>Damit Gelerntes sitzen bleibt · +1 XP pro Karte</small>
          </span>
          <span className="pfeil">›</span>
        </button>
      )}

      <div className="route">
        {stufen.map((stufe) => {
          const halte = halteDerLinie(stufe)
          const linie = linieVon(stufe)
          const erreicht = halte.some((e) => zustand(e) !== 'gesperrt')
          // bis wohin die Strecke schon gefahren ist (Index des aktuellen Halts, sonst alles/nichts)
          const iAktuell = halte.findIndex((e) => zustand(e) === 'aktuell')
          const bis = halte.every((e) => zustand(e) === 'fertig') ? halte.length - 1 : iAktuell - 1
          const hoehe = yVon(halte.length - 1) + 64
          return (
            <section key={stufe} className={`linie linie-${stufe} ${erreicht ? 'erreicht' : ''}`}>
              {linie.anreise && <p className="anreise">{linie.anreise}</p>}
              <div className="linien-schild">
                <span className="linien-nummer">{stufe}</span>
                <div>
                  <strong>
                    {ortVon(halte[0])} – {ortVon(halte[halte.length - 1])}
                  </strong>
                  <small>
                    {linie.name} · Stufe {stufe}: {STUFEN[stufe] ?? ''}
                  </small>
                </div>
                <span className="linien-stand">
                  {halte.filter((e) => zustand(e) === 'fertig').length}/{halte.length}
                </span>
              </div>

              <div className="strecke" style={{ width: STRECKE, height: hoehe }}>
                <svg className="strasse" width={STRECKE} height={hoehe} aria-hidden="true">
                  <path className="belag" d={streckenPfad(halte.length - 1)} />
                  {bis >= 0 && <path className="gefahren" d={streckenPfad(bis)} />}
                  <path className="mittellinie" d={streckenPfad(halte.length - 1)} />
                </svg>

                {halte.map((e, i) => {
                  const z = zustand(e)
                  const x = xVon(i)
                  const y = yVon(i)
                  const links = x < STRECKE / 2
                  const fertigeLektionen = e.lektionen.filter((l) => lektionGeschafft(l, gelernt)).length
                  return (
                    <div key={e.id}>
                      {z === 'aktuell' && (
                        <div className="jeepney-platz" style={jeepneyLage(i)}>
                          {gelernt.size === 0 && <span className="einsteigen">Einsteigen!</span>}
                          <Jeepney />
                        </div>
                      )}
                      <button
                        className={`halt ${z}`}
                        style={{ left: x - 42, top: y - 42, '--thema': e.farbe } as React.CSSProperties}
                        onClick={() => setOffen(e)}
                        aria-label={`Halt ${ortVon(e)}: ${e.titel}`}
                        ref={z === 'aktuell' ? aktuellRef : undefined}
                      >
                        <Fortschrittsring teile={e.lektionen.length} fertig={fertigeLektionen} />
                        <span className="halt-kreis">
                          <span className="halt-symbol">{e.symbol}</span>
                          {z === 'fertig' && <span className="halt-haken">✓</span>}
                        </span>
                      </button>
                      <div
                        className={`halt-schild ${z} ${links ? 'rechts-davon' : 'links-davon'}`}
                        style={
                          {
                            ...(links ? { left: x + 50 } : { right: STRECKE - x + 50 }),
                            top: y - 26,
                            ['--thema' as string]: e.farbe,
                          } as React.CSSProperties
                        }
                        onClick={() => setOffen(e)}
                      >
                        {z === 'aktuell' && <small className="naechster">Nächster Halt</small>}
                        <strong>{ortVon(e)}</strong>
                        <span>
                          {e.titel} · {fertigeLektionen}/{e.lektionen.length}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )
        })}
        <div className="pfad-ende">
          <span>🏁</span>
          <p>Endstation – weitere Linien kommen mit neuen Wörtern dazu.</p>
        </div>
      </div>

      {offen && (
        <HaltBlatt
          einheit={offen}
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

/** Der Jeepney steht auf der Straße kurz vor dem aktuellen Halt und schaut in Fahrtrichtung. */
function jeepneyLage(i: number): React.CSSProperties {
  const x = i === 0 ? xVon(0) : (xVon(i - 1) + xVon(i)) / 2
  const y = i === 0 ? yVon(0) - 62 : yVon(i) - ABSTAND / 2
  const nachLinks = i > 0 && xVon(i) < xVon(i - 1)
  return { left: x - 30, top: y - 30, '--richtung': nachLinks ? -1 : 1 } as React.CSSProperties
}

/** Geschwungene Straße von oben bis zum Halt mit Index `bis`. */
function streckenPfad(bis: number) {
  let d = `M ${xVon(0)} 0 L ${xVon(0)} ${yVon(0)}`
  for (let i = 1; i <= bis; i++) {
    const h = ABSTAND / 2
    d += ` C ${xVon(i - 1)} ${yVon(i - 1) + h}, ${xVon(i)} ${yVon(i) - h}, ${xVon(i)} ${yVon(i)}`
  }
  return d
}

function Fortschrittsring({ teile, fertig }: { teile: number; fertig: number }) {
  const r = 39
  const umfang = 2 * Math.PI * r
  const luecke = teile > 1 ? 5 : 0
  const stueck = umfang / teile
  return (
    <svg className="halt-ring" viewBox="0 0 84 84" aria-hidden="true">
      {Array.from({ length: teile }, (_, i) => (
        <circle
          key={i}
          cx="42"
          cy="42"
          r={r}
          className={i < fertig ? 'voll' : ''}
          strokeDasharray={`${stueck - luecke} ${umfang}`}
          strokeDashoffset={-i * stueck}
        />
      ))}
    </svg>
  )
}

function Ring({ anteil }: { anteil: number }) {
  const r = 15
  const umfang = 2 * Math.PI * r
  return (
    <svg className="ring" viewBox="0 0 36 36" aria-hidden="true">
      <circle cx="18" cy="18" r={r} className="ring-hinten" />
      {anteil > 0 && (
        <circle
          cx="18"
          cy="18"
          r={r}
          className={`ring-vorne ${anteil >= 1 ? 'voll' : ''}`}
          strokeDasharray={`${umfang * anteil} ${umfang}`}
        />
      )}
      {anteil >= 1 && (
        <text x="18" y="23" textAnchor="middle" className="ring-haken">
          ✓
        </text>
      )}
    </svg>
  )
}

function HaltBlatt({
  einheit,
  zustand,
  gelernt,
  onStart,
  onSchliessen,
}: {
  einheit: Einheit
  zustand: Zustand
  gelernt: Set<string>
  onStart: (l: Lektion) => void
  onSchliessen: () => void
}) {
  const halte = halteDerLinie(einheit.stufe)
  const geschafft = (l: Lektion) => lektionGeschafft(l, gelernt)
  const [wahl, setWahl] = useState<Lektion>(
    () => einheit.lektionen.find((l) => !geschafft(l)) ?? einheit.lektionen[0],
  )
  const neu = wahl.woerter.filter((w) => !gelernt.has(w.id)).length
  const wahlFertig = geschafft(wahl)

  return (
    <div className="blatt-hintergrund" onClick={onSchliessen}>
      <div className="blatt" onClick={(e) => e.stopPropagation()}>
        <div className="blatt-griff" />
        <div className="halt-kopf">
          <div>
            <small className="blatt-ueber">
              🚏 Linie {einheit.stufe} · Halt {halte.indexOf(einheit) + 1} von {halte.length}
            </small>
            <h2>{ortVon(einheit)}</h2>
            <p className="halt-thema" style={{ color: einheit.farbe }}>
              {einheit.symbol} {einheit.titel}
            </p>
          </div>
          {zustand === 'fertig' && <Stempel einheit={einheit} className="mini" />}
        </div>

        <div className="etappen">
          {einheit.lektionen.map((l, i) => (
            <button
              key={l.id}
              className={`etappe ${l === wahl ? 'gewaehlt' : ''} ${geschafft(l) ? 'fertig' : ''}`}
              onClick={() => setWahl(l)}
            >
              <span className="etappe-nr">{geschafft(l) ? '✓' : i + 1}</span>
              <span className="etappe-text">
                <strong>Lektion {l.nummer}</strong>
                <small>{l.woerter.length} Wörter</small>
              </span>
            </button>
          ))}
        </div>

        <p className="hinweis">
          {wahlFertig
            ? 'Schon geschafft – nochmal üben festigt die Wörter.'
            : zustand === 'gesperrt'
              ? 'Dieser Halt liegt weiter vorne auf der Route. Du kannst trotzdem schon hinfahren, wenn du die Wörter vielleicht kennst.'
              : `${neu} neue ${neu === 1 ? 'Wort' : 'Wörter'}${neu < wahl.woerter.length ? `, ${wahl.woerter.length - neu} bekannte` : ''}. Wie abgefragt wird, stellst du hier ein – auch mitten in der Lektion.`}
        </p>
        <AbfrageSchalter />
        <button className="haupt" onClick={() => onStart(wahl)}>
          {wahlFertig ? 'Nochmal üben' : zustand === 'gesperrt' ? 'Trotzdem hinfahren' : "Los geht's"}{' '}
          <span className="xp-hinweis">bis +{xpFuerLektion(0)} XP</span>
        </button>
      </div>
    </div>
  )
}
