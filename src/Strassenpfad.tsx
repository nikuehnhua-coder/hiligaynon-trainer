// Lernen-Tab als Straßen-Ansicht: oben die Szene mit Jeepney und Wahrzeichen, darunter der gewählte Halt.
// Fortschritt, Stempel und Sperren kommen aus dem Lernpfad (gleiche Regeln wie im alten senkrechten Pfad).
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, holeEinstellung, setzeEinstellung, stempelSammeln } from './db'
import { belohnungsStand } from './belohnung'
import {
  haltFertig,
  lektionGeschafft,
  mitNachgereichten,
  pfad,
  sperrendeGrammatik,
  type Einheit,
  type Lektion,
} from './lernpfad'
import { fertigeGrammatik, type Grammatik } from './grammatikDaten'
import { anzahl, einheitTitel, tx } from './sprache'
import { halteDerLinie, linieVon } from './route'
import { Buch, Flamme, Wiederholen } from './Symbole'
import { GrammatikBlatt, HaltBlatt, NACHTRAG, Ring, type Zustand } from './Pfad'
import { wortDatei, wortNachId } from './vokabeln'
import { motor } from './klang'
import { Szene } from './strasse/Szene'
import { halteMitSzene, type HaltInfo } from './strasse/szenen'
import { WAHRZEICHEN } from './strasse/wahrzeichen'
import './strasse/strasse.css'

const FENSTER = 5

export default function Strassenpfad({
  onLektion,
  onWiederholen,
  onEinstufung,
  onGrammatik,
}: {
  onLektion: (l: Lektion) => void
  onWiederholen: () => void
  onEinstufung: (stufe: number) => void
  onGrammatik: (g: Grammatik) => void
}) {
  const daten = useLiveQuery(async () => {
    const karten = await db.karten.toArray()
    const jetzt = Date.now()
    const gelernt = new Set(karten.map((k) => k.wortId))
    return {
      gelernt,
      faellig: karten.filter((k) => k.faellig <= jetzt && wortNachId.has(k.wortId)).length,
      stand: await belohnungsStand(),
      grammatik: mitNachgereichten(await fertigeGrammatik(), gelernt),
      stempel: new Set(await holeEinstellung<string[]>('stempel', [])),
    }
  })
  // Gewählte Linie und gewählter Halt (null: Linie bzw. Halt des Jeepneys)
  const [linieWahl, setLinieWahl] = useState<number | null>(null)
  const [haltWahl, setHaltWahl] = useState<string | null>(null)
  const [offen, setOffen] = useState<Einheit | null>(null)
  // Fahrt vom letzten zum neuen aktuellen Halt (nach einer geschafften Lektion)
  const [fahrt, setFahrt] = useState<{
    von: string
    nach: string
    los: boolean
  } | null>(null)
  // Gezeichnet wird nur ein Ausschnitt von FENSTER Halten (sonst wird die Szene auf dem Handy zäh)
  const [fenster, setFenster] = useState<{ stufe: number; von: number } | null>(null)
  // Halt, für den schon geprüft wurde, ob der Jeepney hinfahren muss (vorher steht er noch am alten Halt)
  const [geprueft, setGeprueft] = useState<string | null>(null)

  // Fertige Halte als Stempel merken – sie bleiben, auch wenn später neue Wörter dazukommen
  useEffect(() => {
    if (!daten) return
    ;(async () => {
      const fertig = pfad.filter((e) => !e.grammatik && haltFertig(e, daten.gelernt, daten.grammatik))
      if (!(await holeEinstellung('stempel-nachtrag-2026-12', false))) {
        for (const e of pfad) {
          if (e.grammatik || fertig.includes(e)) continue
          const alt = e.lektionen
            .flatMap((l) => l.woerter)
            .filter((w) => !NACHTRAG.has(wortDatei.get(w.id) ?? ''))
          if (alt.length && alt.every((w) => daten.gelernt.has(w.id))) fertig.push(e)
        }
        await setzeEinstellung('stempel-nachtrag-2026-12', true)
      }
      await stempelSammeln(fertig.map((e) => e.id))
    })()
  }, [daten])

  const aktuellId = daten
    ? pfad.find((e) => !haltFertig(e, daten.gelernt, daten.grammatik) && !daten.stempel.has(e.id))?.id
    : undefined

  // Merken, wo der Jeepney zuletzt stand; ist der aktuelle Halt auf derselben Linie weitergerückt, fährt er hin.
  useEffect(() => {
    if (!aktuellId) return
    let abbruch = false
    holeEinstellung<string | null>('jeepneyBei', null).then((bei) => {
      if (abbruch) return
      const alt = pfad.findIndex((e) => e.id === bei)
      const neu = pfad.findIndex((e) => e.id === aktuellId)
      if (bei && alt >= 0 && alt < neu && pfad[alt].stufe === pfad[neu].stufe) {
        setFahrt({ von: bei, nach: aktuellId, los: false })
        setLinieWahl(null)
        setHaltWahl(null)
      }
      setGeprueft(aktuellId)
      setzeEinstellung('jeepneyBei', aktuellId)
    })
    return () => {
      abbruch = true
    }
  }, [aktuellId])

  // Kurz stehen lassen, dann losfahren
  useEffect(() => {
    if (!fahrt || fahrt.los) return
    const t = window.setTimeout(() => setFahrt((f) => (f ? { ...f, los: true } : f)), 900)
    return () => window.clearTimeout(t)
  }, [fahrt])

  // Motorgeräusch zur Fahrt
  const sound = useRef<ReturnType<typeof motor>>(null)
  useEffect(() => {
    if (!fahrt?.los) return
    const s = motor()
    sound.current = s
    s?.anlassen()
    const t = window.setTimeout(() => s?.fahren(2.8), 450)
    return () => {
      window.clearTimeout(t)
      try {
        s?.stopp()
      } catch {
        /* schon aus */
      }
    }
  }, [fahrt?.los])

  const stufen = useMemo(() => [...new Set(pfad.map((e) => e.stufe))], [])

  // Gewählte Linie im Wischbereich ganz zeigen (nur der Bereich bewegt sich, nicht die Seite)
  const linienRef = useRef<HTMLElement>(null)
  const gezeigteStufe = daten ? (linieWahl ?? pfad.find((e) => e.id === aktuellId)?.stufe ?? 0) : null
  useEffect(() => {
    const leiste = linienRef.current
    const chip = leiste?.querySelector<HTMLElement>('.linien-chip.aktiv')
    if (!leiste || !chip) return
    leiste.scrollTo({ left: chip.offsetLeft - (leiste.clientWidth - chip.offsetWidth) / 2, behavior: 'smooth' })
  }, [gezeigteStufe])

  if (!daten) return null
  const { gelernt, faellig, stand, grammatik } = daten

  const fertig = (e: Einheit) => haltFertig(e, gelernt, grammatik)
  const aktuell = pfad.find((e) => e.id === aktuellId)
  const zustand = (e: Einheit): Zustand =>
    fertig(e) ? 'fertig' : daten.stempel.has(e.id) ? 'wieder' : e === aktuell ? 'aktuell' : 'gesperrt'
  const erledigt = (e: Einheit) => zustand(e) === 'fertig' || zustand(e) === 'wieder'
  const lektionenFertig = (e: Einheit) =>
    e.grammatik ? Number(fertig(e)) : e.lektionen.filter((l) => lektionGeschafft(l, gelernt)).length

  const stufe = linieWahl ?? aktuell?.stufe ?? stufen[stufen.length - 1]
  const einheiten = halteDerLinie(stufe)
  const index = (id: string | null | undefined) => einheiten.findIndex((e) => e.id === id)

  // Wo steht der Jeepney auf dieser Linie?
  const fahrtHier = fahrt && index(fahrt.nach) >= 0 ? fahrt : null
  const jeepId = fahrtHier
    ? fahrtHier.los
      ? fahrtHier.nach
      : fahrtHier.von
    : geprueft && geprueft !== aktuellId
      ? geprueft
      : aktuellId
  const jeepBei = index(jeepId) >= 0 ? index(jeepId) : einheiten.every(erledigt) ? einheiten.length - 1 : 0
  const bereit = aktuellId === undefined || geprueft !== null

  const halte = halteMitSzene(stufe, 0, (e) => {
    const z = zustand(e)
    // Unterwegs ist der Zielhalt noch zu, er öffnet sich bei der Ankunft
    const unterwegs = fahrtHier && e.id === fahrtHier.nach
    return {
      zustand: unterwegs
        ? 'gesperrt'
        : z === 'aktuell'
          ? 'aktuell'
          : z === 'gesperrt'
            ? 'gesperrt'
            : 'fertig',
      geschafft: lektionenFertig(e),
    }
  })

  const iWahl = haltWahl && index(haltWahl) >= 0 ? index(haltWahl) : jeepBei
  const begrenzt = (v: number) => Math.max(0, Math.min(v, einheiten.length - FENSTER))
  const fensterVon =
    fenster && fenster.stufe === stufe && iWahl >= fenster.von && iWahl < fenster.von + FENSTER
      ? fenster.von
      : begrenzt(fahrtHier ? index(fahrtHier.von) - 1 : iWahl - (iWahl === jeepBei ? 1 : 2))
  if (!fenster || fenster.stufe !== stufe || fenster.von !== fensterVon)
    setFenster({ stufe, von: fensterVon })
  const halt = halte[iWahl]
  const einheit = einheiten[iWahl]
  const linie = linieVon(stufe)
  const zielAnteil = Math.min(1, stand.xpHeute / stand.tagesziel)

  const linieWechseln = (s: number) => {
    if (fahrtHier) return
    setLinieWahl(s === aktuell?.stufe ? null : s)
    setHaltWahl(null)
  }
  const haltWaehlen = (i: number) => {
    if (fahrtHier) return
    setHaltWahl(i === jeepBei ? null : einheiten[i].id)
  }

  return (
    <main className="strassen-pfad">
      <div className="buehne">
        {bereit && (
          <Szene
            key={`${stufe}-${fensterVon}`}
            halte={halte.slice(fensterVon, fensterVon + FENSTER)}
            position={jeepBei - fensterVon}
            blick={(fahrtHier ? jeepBei : iWahl) - fensterVon}
            onHalt={(i) => haltWaehlen(i + fensterVon)}
            onAngekommen={() => {
              if (!fahrtHier?.los) return
              sound.current?.bremsen()
              window.setTimeout(() => setFahrt(null), 400)
            }}
            untenFrei={10}
          />
        )}
      </div>

      <nav className="linien-wahl" ref={linienRef} aria-label={tx('Linien', 'Routes')}>
        {stufen.map((s) => {
          const h = halteDerLinie(s)
          const fertigAnteil = h.filter(erledigt).length
          return (
            <button
              key={s}
              className={`linien-chip ${s === stufe ? 'aktiv' : ''}`}
              onClick={() => linieWechseln(s)}
              aria-pressed={s === stufe}
            >
              <span className="linien-nummer">{s}</span>
              <span className="linien-chip-text">
                <strong>{linieVon(s).name}</strong>
                <small>
                  {fertigAnteil}/{h.length}
                </small>
              </span>
            </button>
          )
        })}
      </nav>

      <div className="pfad-raster">
        {fahrtHier ? (
          <section className="halt-info unterwegs" key="unterwegs">
            <p className="halt-kicker">
              {tx('Linie', 'Route')} {stufe} · {linie.name}
            </p>
            <h1 className="halt-titel">
              {tx('Weiter nach', 'On to')} {halte[index(fahrtHier.nach)].ort}
              <span className="punkte" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </h1>
          </section>
        ) : (
          <HaltInfoBereich
            key={`${stufe}-${iWahl}`}
            halt={halt}
            einheit={einheit}
            zustand={zustand(einheit)}
            stufe={stufe}
            naechster={halte[iWahl + 1]}
            zurueck={iWahl > 0 ? () => haltWaehlen(iWahl - 1) : undefined}
            vor={iWahl < halte.length - 1 ? () => haltWaehlen(iWahl + 1) : undefined}
            zumJeepney={iWahl !== jeepBei ? () => haltWaehlen(jeepBei) : undefined}
            onOeffnen={() => setOffen(einheit)}
          />
        )}

        <div className="pfad-unten">
          {faellig > 0 && (
            <button className="wiederholen-karte" onClick={onWiederholen}>
              <span className="wk-symbol">
                <Wiederholen />
              </span>
              <span className="zeile-text">
                <strong>
                  {tx(
                    `${anzahl(faellig, 'Karte', 'Karten', '', '')} wiederholen`,
                    `Review ${anzahl(faellig, '', '', 'card', 'cards')}`,
                  )}
                </strong>
                <small>
                  {tx(
                    'Damit Gelerntes sitzen bleibt · +1 XP pro Karte',
                    'So what you learned sticks · +1 XP per card',
                  )}
                </small>
              </span>
              <span className="pfeil">›</span>
            </button>
          )}

          <section className="statusleiste">
            <div className={`status ${stand.heuteAktiv ? 'an' : ''}`}>
              <span className="status-wert serie">
                <Flamme /> {stand.serie}
              </span>
              <span className="status-text">
                {stand.serie === 1 ? tx('Tag Serie', 'day streak') : tx('Tage Serie', 'day streak')}
              </span>
            </div>
            <div className="status">
              <Ring anteil={zielAnteil} />
              <span className="status-text">
                {Math.min(stand.xpHeute, stand.tagesziel)}/{stand.tagesziel} {tx('XP heute', 'XP today')}
              </span>
            </div>
            <div className="status">
              <span className="status-wert woerter">
                <Buch /> {gelernt.size}
              </span>
              <span className="status-text">{tx('Wörter', 'words')}</span>
            </div>
          </section>

          <NaechsteHalte
            halte={halte.slice(iWahl + 1, iWahl + 5)}
            onWahl={(i) => haltWaehlen(iWahl + 1 + i)}
          />

          {!einheiten.every(erledigt) && (
            <button className="einstufung-knopf" onClick={() => onEinstufung(stufe)}>
              {tx('Schon bekannt? Einstufungstest', 'Know these already? Placement test')}
            </button>
          )}
        </div>
      </div>

      {offen?.grammatik && (
        <GrammatikBlatt
          einheit={offen}
          grammatik={offen.grammatik}
          zustand={zustand(offen)}
          onStart={(g) => {
            setOffen(null)
            onGrammatik(g)
          }}
          onSchliessen={() => setOffen(null)}
        />
      )}
      {offen && !offen.grammatik && (
        <HaltBlatt
          einheit={offen}
          sperre={sperrendeGrammatik(offen, grammatik)}
          onZurSperre={(e) => {
            setOffen(e)
            if (e.stufe === stufe) setHaltWahl(e.id)
          }}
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

/** Nur am Desktop: die nächsten Halte der Linie als kurze Liste. */
function NaechsteHalte({ halte, onWahl }: { halte: HaltInfo[]; onWahl: (i: number) => void }) {
  if (!halte.length) return null
  return (
    <section className="naechste-halte">
      <h2>{tx('Als Nächstes auf der Linie', 'Next on this route')}</h2>
      <ol>
        {halte.map((h, i) => (
          <li key={h.einheit.id}>
            <button className={h.zustand} onClick={() => onWahl(i)}>
              <span className="nh-punkt" aria-hidden="true" />
              <span className="nh-text">
                <strong>{h.ort}</strong>
                <small>
                  {h.grammatik ? `${tx('Grammatik', 'Grammar')}: ` : ''}
                  {h.thema}
                </small>
              </span>
              <span className="nh-stand">{h.grammatik ? '' : `${h.geschafft}/${h.lektionen}`}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  )
}

function HaltInfoBereich({
  halt,
  einheit,
  zustand,
  stufe,
  naechster,
  zurueck,
  vor,
  zumJeepney,
  onOeffnen,
}: {
  halt: HaltInfo
  einheit: Einheit
  zustand: Zustand
  stufe: number
  naechster?: HaltInfo
  zurueck?: () => void
  vor?: () => void
  zumJeepney?: () => void
  onOeffnen: () => void
}) {
  const w = WAHRZEICHEN[halt.ort]
  const knopf = halt.grammatik
    ? zustand === 'fertig'
      ? tx('Nochmal üben', 'Practise again')
      : tx('Erklärung lesen', 'Read the explanation')
    : zustand === 'fertig'
      ? tx('Nochmal üben', 'Practise again')
      : zustand === 'gesperrt'
        ? tx('Halt ansehen', 'View this stop')
        : tx('Lektion starten', 'Start lesson')
  return (
    <section className="halt-info">
      <div className="halt-kopfzeile">
        <p className="halt-kicker">
          {tx('Linie', 'Route')} {stufe} · {tx('Halt', 'Stop')} {halt.nummer} {tx('von', 'of')}{' '}
          {halt.vonInsgesamt}
          {zustand === 'fertig' || zustand === 'wieder' ? ` · ${tx('geschafft', 'done')}` : ''}
        </p>
        <div className="halt-blaettern">
          <button onClick={zurueck} disabled={!zurueck} aria-label={tx('Voriger Halt', 'Previous stop')}>
            ‹
          </button>
          <button onClick={vor} disabled={!vor} aria-label={tx('Nächster Halt', 'Next stop')}>
            ›
          </button>
        </div>
      </div>
      <h1 className="halt-titel">
        {halt.ort}{' '}
        <span>
          – {halt.grammatik ? `${tx('Grammatik', 'Grammar')}: ` : ''}
          {einheitTitel(einheit)}
        </span>
      </h1>
      <p className="halt-leise">
        {halt.grammatik
          ? tx(
              'Pflichthalt · kurze Erklärung mit Übungen',
              'Required stop · short explanation with exercises',
            )
          : `${anzahl(halt.woerter, 'Wort', 'Wörter', 'word', 'words')}${w ? ` · ${tx('Wahrzeichen', 'Landmark')}: ${w.name}` : ''}`}
        {zustand === 'wieder' && ` · ${tx('neue Wörter dazugekommen', 'new words added')}`}
      </p>
      {!halt.grammatik && (
        <div className="halt-fortschritt">
          <div className="balken" aria-hidden="true">
            <span
              style={{
                width: `${(halt.geschafft / Math.max(1, halt.lektionen)) * 100}%`,
              }}
            />
          </div>
          <span className="zahl">
            {halt.geschafft}/{halt.lektionen}{' '}
            {halt.lektionen === 1 ? tx('Lektion', 'lesson') : tx('Lektionen', 'lessons')}
          </span>
        </div>
      )}
      <button className={`haupt ${zustand === 'gesperrt' ? 'zweit' : ''}`} onClick={onOeffnen}>
        {knopf}
      </button>
      {zumJeepney ? (
        <button className="halt-danach als-knopf" onClick={zumJeepney}>
          <span>{tx('Zurück zum Jeepney', 'Back to the jeepney')}</span>
        </button>
      ) : (
        naechster && (
          <p className="halt-danach">
            {naechster.zustand === 'gesperrt' && <span className="schloss" aria-hidden="true" />}
            <span>
              {tx('Danach', 'Next')}: <strong>{naechster.ort}</strong> ·{' '}
              {naechster.grammatik ? `${tx('Grammatik', 'Grammar')}: ` : ''}
              {naechster.thema}
            </span>
          </p>
        )
      )}
      {!naechster && !zumJeepney && (
        <p className="halt-danach">
          <span>
            {stufe < 5
              ? tx(
                  'Endstation dieser Linie – weiter geht es auf der nächsten.',
                  'End of this route – carry on with the next one.',
                )
              : tx(
                  'Endstation – weitere Linien kommen mit neuen Wörtern dazu.',
                  'End of the line – more routes come with new words.',
                )}
          </span>
        </p>
      )}
    </section>
  )
}
