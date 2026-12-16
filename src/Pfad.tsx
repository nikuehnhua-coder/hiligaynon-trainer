import { useEffect, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from './db'
import { belohnungsStand, xpFuerLektion } from './belohnung'
import { alleLektionen, einheitVon, lektionGeschafft, pfad, STUFEN, type Lektion } from './lernpfad'
import { AbfrageSchalter } from './Schalter'
import Sonne from './Sonne'
import { wortNachId } from './vokabeln'

// Versatz der Knoten nach links/rechts – ergibt den geschwungenen Pfad
const VERSATZ = [0, 44, 70, 44, 0, -44, -70, -44]

type Zustand = 'fertig' | 'aktuell' | 'gesperrt'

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
  const [offen, setOffen] = useState<Lektion | null>(null)
  const aktuellRef = useRef<HTMLDivElement>(null)
  const gescrollt = useRef(false)

  // Beim Öffnen zur aktuellen Lektion scrollen
  useEffect(() => {
    if (!daten || gescrollt.current) return
    gescrollt.current = true
    const knoten = aktuellRef.current
    if (knoten && knoten.getBoundingClientRect().top > window.innerHeight * 0.75)
      knoten.scrollIntoView({ block: 'center' })
  }, [daten])

  if (!daten) return null
  const { gelernt, faellig, stand } = daten

  const aktuelle = alleLektionen.find((l) => !lektionGeschafft(l, gelernt))
  const zustand = (l: Lektion): Zustand =>
    lektionGeschafft(l, gelernt) ? 'fertig' : l === aktuelle ? 'aktuell' : 'gesperrt'
  const zielAnteil = Math.min(1, stand.xpHeute / stand.tagesziel)

  return (
    <main className="start">
      <header className="kopf">
        <Sonne className="kopf-sonne" />
        <h1>HILIGAYNON</h1>
        <p className="unterzeile">Ilonggo, wie es in Iloilo gesprochen wird</p>
      </header>

      <section className="statusleiste">
        <div className={`status ${stand.heuteAktiv ? 'an' : ''}`}>
          <span className="status-wert">🔥 {stand.serie}</span>
          <span className="status-text">{stand.serie === 1 ? 'Tag Serie' : 'Tage Serie'}</span>
        </div>
        <div className="status">
          <Ring anteil={zielAnteil} />
          <span className="status-text">
            {Math.min(stand.xpHeute, stand.tagesziel)}/{stand.tagesziel} XP heute
          </span>
        </div>
        <div className="status">
          <span className="status-wert">📚 {gelernt.size}</span>
          <span className="status-text">Wörter</span>
        </div>
      </section>

      {faellig > 0 && (
        <button className="wiederholen-karte" onClick={onWiederholen}>
          <span className="wk-symbol">🔁</span>
          <span className="zeile-text">
            <strong>
              {faellig} {faellig === 1 ? 'Karte' : 'Karten'} wiederholen
            </strong>
            <small>Damit Gelerntes sitzen bleibt · +1 XP pro Karte</small>
          </span>
          <span className="pfeil">›</span>
        </button>
      )}

      <div className="pfad">
        {pfad.map((einheit, ei) => {
          const fertigZahl = einheit.lektionen.filter((l) => zustand(l) === 'fertig').length
          const aktiv = einheit.lektionen.some((l) => zustand(l) !== 'gesperrt')
          const neueStufe = ei === 0 || pfad[ei - 1].stufe !== einheit.stufe
          return (
            <section key={einheit.id} className="einheit">
              {neueStufe && (
                <div className="stufe-trenner">
                  <span>
                    Stufe {einheit.stufe} · {STUFEN[einheit.stufe] ?? ''}
                  </span>
                </div>
              )}
              <div className={`einheit-banner ${aktiv ? 'aktiv' : ''}`}>
                <span className="einheit-symbol">{einheit.symbol}</span>
                <div>
                  <small>Einheit {einheit.nummer}</small>
                  <strong>{einheit.titel}</strong>
                </div>
                <span className="einheit-stand">
                  {fertigZahl}/{einheit.lektionen.length}
                </span>
              </div>
              <div className="knoten-liste">
                {einheit.lektionen.map((l) => {
                  const z = zustand(l)
                  return (
                    <div
                      key={l.id}
                      className="knoten-platz"
                      style={{ transform: `translateX(${VERSATZ[(l.nummer - 1) % VERSATZ.length]}px)` }}
                      ref={z === 'aktuell' ? aktuellRef : undefined}
                    >
                      {z === 'aktuell' && <span className="start-blase">START</span>}
                      <button
                        className={`knoten ${z}`}
                        onClick={() => setOffen(l)}
                        aria-label={`Lektion ${l.nummer}`}
                      >
                        {z === 'fertig' ? '✓' : z === 'aktuell' ? '★' : l.nummer}
                      </button>
                    </div>
                  )
                })}
              </div>
            </section>
          )
        })}
        <div className="pfad-ende">
          <span>🏝️</span>
          <p>Ende des Pfads – weitere Wörter und Stufen kommen dazu.</p>
        </div>
      </div>

      {offen && (
        <LektionsBlatt
          lektion={offen}
          zustand={zustand(offen)}
          gelernt={gelernt}
          onStart={() => {
            setOffen(null)
            onLektion(offen)
          }}
          onSchliessen={() => setOffen(null)}
        />
      )}
    </main>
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

function LektionsBlatt({
  lektion,
  zustand,
  gelernt,
  onStart,
  onSchliessen,
}: {
  lektion: Lektion
  zustand: Zustand
  gelernt: Set<string>
  onStart: () => void
  onSchliessen: () => void
}) {
  const einheit = einheitVon(lektion)
  const neu = lektion.woerter.filter((w) => !gelernt.has(w.id))
  return (
    <div className="blatt-hintergrund" onClick={onSchliessen}>
      <div className="blatt" onClick={(e) => e.stopPropagation()}>
        <div className="blatt-griff" />
        <small className="blatt-ueber">
          {einheit.symbol} {einheit.titel} · Lektion {lektion.nummer}
        </small>
        <h2>
          {zustand === 'fertig'
            ? 'Geschafft! Nochmal üben?'
            : neu.length === lektion.woerter.length
              ? `${neu.length} neue Wörter`
              : `${neu.length} neue, ${lektion.woerter.length - neu.length} bekannte Wörter`}
        </h2>
        {zustand === 'fertig' ? (
          <div className="chips">
            {lektion.woerter.map((w) => (
              <span key={w.id} className="chip">
                <b>{w.hil}</b> {w.de}
              </span>
            ))}
          </div>
        ) : (
          <p className="hinweis">
            {zustand === 'gesperrt'
              ? 'Diese Lektion liegt weiter vorne im Pfad. Du kannst sie trotzdem schon machen, wenn du die Wörter vielleicht schon kennst.'
              : 'Du lernst die Wörter kennen und übst sie gleich. Wie abgefragt wird, stellst du hier ein – auch mitten in der Lektion.'}
          </p>
        )}
        <AbfrageSchalter />
        <button className="haupt" onClick={onStart}>
          {zustand === 'fertig' ? 'Nochmal üben' : zustand === 'gesperrt' ? 'Trotzdem starten' : "Los geht's"}{' '}
          <span className="xp-hinweis">bis +{xpFuerLektion(0)} XP</span>
        </button>
      </div>
    </div>
  )
}
