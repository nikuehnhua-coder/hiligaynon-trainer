// Hör-Modus (Tab Vokabeln): hören und die Bedeutung wählen oder tippen, hören und auf Hiligaynon schreiben.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Vorlesen } from './Aussprache'
import { db, holeEinstellung, setzeEinstellung } from './db'
import { fertigeGrammatik } from './grammatikDaten'
import { HoerFeld } from './Hoeren'
import { hoerRunde, satzOptionen, type HoerArt, type HoerAufgabe } from './hoerplan'
import { klang } from './klang'
import { Auswahl, Kuerzel, Rueckmeldung, Tippen, WeissNicht, type Antwort, type Ausgang } from './Lektion'
import { Nachfrage } from './Nachfrage'
import { SatzTippen } from './Satzaufgaben'
import { alleSaetze } from './saetze'
import type { Satz } from './satzlogik'
import { ModusSchalter, Segmente, useLektionsmodus } from './Schalter'
import { bedeutung, tx } from './sprache'
import { wortStaende } from './wortstand'

const ding = (a: HoerAufgabe) => ('wort' in a ? a.wort : a.satz)
const deutsch = (a: HoerAufgabe) => ('wort' in a ? bedeutung(a.wort) : tx(a.satz.de, a.satz.en))

export default function HoerModus({ onEnde }: { onEnde: () => void }) {
  const art = useLiveQuery(() => holeEinstellung<HoerArt>('hoeren-art', 'gemischt'))
  const modus = useLektionsmodus()
  const [schlange, setSchlange] = useState<HoerAufgabe[] | null>(null)
  const [gesamt, setGesamt] = useState(0)
  const [schritt, setSchritt] = useState(0)
  const [ausgang, setAusgang] = useState<Ausgang | null>(null)
  const [falsch, setFalsch] = useState<HoerAufgabe[]>([])
  const [ausgelassen, setAusgelassen] = useState(0) // Aufnahme war nicht zu laden
  const [schalter, setSchalter] = useState(false)
  const [nachfragen, setNachfragen] = useState(false)
  const eben = useRef<Set<string>>(new Set())
  const aufgabe = schlange?.[0]

  const beginnen = useCallback(async (a: HoerArt) => {
    const gelernt = new Set((await db.karten.toArray()).map((k) => k.wortId))
    const runde = await hoerRunde(a, gelernt, await fertigeGrammatik(), await wortStaende(), eben.current)
    eben.current = new Set(runde.map((x) => ding(x).id))
    setFalsch([])
    setAusgelassen(0)
    setGesamt(runde.length)
    setSchlange(runde)
    setSchritt((n) => n + 1)
  }, [])
  useEffect(() => {
    if (art && schlange === null) beginnen(art)
  }, [art, schlange, beginnen])

  const antworten: Antwort = useCallback(
    (ergebnis, loesung, wortId, grund, aufgegeben, teile) => {
      if (!aufgabe) return
      if (ergebnis === 'falsch') klang.falsch()
      else if (ergebnis === 'fast') klang.fast()
      else klang.richtig()
      if (ergebnis === 'falsch' && !aufgabe.nochmal) setFalsch((f) => [...f, aufgabe])
      setAusgang({ ergebnis, loesung, wortId, grund, aufgegeben, teile, satz: 'satz' in aufgabe ? aufgabe.satz : undefined })
    },
    [aufgabe],
  )
  const naechste = useCallback(
    (nochmal: boolean) => {
      const [erste, ...rest] = schlange ?? []
      const neu: HoerAufgabe[] = nochmal && erste ? [...rest, { ...erste, nochmal: true }] : rest
      if (!neu.length && gesamt) klang.geschafft(!falsch.length && !ausgelassen)
      setSchlange(neu)
      setAusgang(null)
      setSchritt((n) => n + 1)
    },
    [schlange, gesamt, falsch.length, ausgelassen],
  )
  // Falsches kommt am Ende einmal wieder
  const weiter = useCallback(() => naechste(ausgang?.ergebnis === 'falsch' && !aufgabe?.nochmal), [naechste, ausgang, aufgabe])
  const ueberspringen = useCallback(() => {
    setAusgelassen((n) => n + 1)
    naechste(false)
  }, [naechste])

  if (!schlange || !modus || !art) return null
  const gewertet = Math.max(0, gesamt - ausgelassen)
  const richtig = Math.max(0, gewertet - falsch.length)
  const g = { gesperrt: ausgang !== null, onAntwort: antworten, hoeren: ueberspringen }

  return (
    <main className={`lektion ${ausgang ? 'mit-blatt' : ''}`}>
      <div className="lektion-kopf">
        <button className="schliessen" onClick={() => (aufgabe && (ausgang || schlange.length < gesamt || schlange.some((a) => a.nochmal)) ? setNachfragen(true) : onEnde())} aria-label={tx('Hören beenden', 'End listening')}>
          ✕
        </button>
        <div className="fortschritt-balken">
          <span style={{ width: `${gesamt ? Math.max(0, 100 - (100 * schlange.length) / gesamt) : 100}%` }} />
        </div>
      </div>
      <div className="lektion-zeile">
        <p className="lektion-titel">{tx('Hören', 'Listening')}</p>
        {aufgabe && (
          <button
            className={`modus-chip ${schalter ? 'offen' : ''}`}
            aria-expanded={schalter}
            onClick={(e) => {
              e.currentTarget.blur()
              setSchalter((o) => !o)
            }}
          >
            {{ gemischt: tx('Gemischt', 'Mixed'), verstehen: tx('Verstehen', 'Understand'), schreiben: tx('Schreiben', 'Write') }[art]} ▾
          </button>
        )}
      </div>
      {schalter && aufgabe && (
        <div className="lektion-schalter">
          <div className="schalter">
            <Segmente
              werte={[
                { wert: 'gemischt' as HoerArt, text: tx('Gemischt', 'Mixed') },
                { wert: 'verstehen' as HoerArt, text: tx('Verstehen', 'Understand') },
                { wert: 'schreiben' as HoerArt, text: tx('Schreiben', 'Write') },
              ]}
              aktiv={art}
              onWahl={(a) => {
                setzeEinstellung('hoeren-art', a)
                setAusgang(null)
                beginnen(a)
              }}
            />
          </div>
          {art !== 'schreiben' && <ModusSchalter modus={modus} gesperrt={ausgang !== null} />}
        </div>
      )}

      {aufgabe ? (
        'wort' in aufgabe ? (
          aufgabe.art === 'schreiben' ? (
            <Tippen key={schritt} wort={aufgabe.wort} richtung="de-hil" ohneSchalter {...g} />
          ) : modus === 'tippen' ? (
            <Tippen key={schritt} wort={aufgabe.wort} richtung="hil-de" ohneSchalter {...g} />
          ) : (
            <Auswahl key={schritt} wort={aufgabe.wort} richtung="hil-de" ohneSchalter {...g} />
          )
        ) : aufgabe.art === 'schreiben' ? (
          <SatzTippen key={schritt} satz={aufgabe.satz} {...g} />
        ) : (
          <SatzVerstehen key={schritt} satz={aufgabe.satz} {...g} />
        )
      ) : (
        <section className="spiel-ende">
          <p className="ende-gross">{gewertet ? `${Math.round((100 * richtig) / gewertet)} %` : tx('Kein Ton da', 'No sound')}</p>
          <p>
            {gewertet > 0
              ? tx(`${richtig} von ${gewertet} gleich verstanden`, `${richtig} of ${gewertet} right the first time`)
              : tx('Die Aufnahmen sind noch nicht auf diesem Gerät. Geh kurz online und versuch es noch einmal.', 'The recordings are not on this device yet. Go online for a moment and try again.')}
            {gewertet > 0 && ausgelassen > 0 &&
              tx(` · ${ausgelassen} ohne Netz ausgelassen`, ` · ${ausgelassen} skipped while offline`)}
          </p>
          {falsch.length > 0 && (
            <ul className="gruppe set-woerter">
              {falsch.map((a) => (
                <li key={ding(a).id}>
                  <i className="stand b-schwer" />
                  <span className="set-hil">{ding(a).hil}</span>
                  <span className="set-de">{deutsch(a)}</span>
                  <Vorlesen wort={ding(a)} klein />
                </li>
              ))}
            </ul>
          )}
          <button className="haupt" onClick={() => beginnen(art)}>
            {tx('Nächste Runde', 'Next round')}
          </button>
          <button className="neben" onClick={onEnde}>
            {tx('Fertig', 'Done')}
          </button>
        </section>
      )}
      {ausgang && aufgabe && <Rueckmeldung ausgang={ausgang} serie={0} richtung="hil-de" kommtNochmal={!aufgabe.nochmal} onWeiter={weiter} />}
      {nachfragen && (
        <Nachfrage
          titel={tx('Hören beenden?', 'Stop listening?')}
          text={tx('Das Ergebnis dieser Runde wird nicht angezeigt.', 'You won’t see the result of this round.')}
          bleiben={tx('Weitermachen', 'Keep going')}
          verlassen={tx('Beenden', 'Stop')}
          onBleiben={() => setNachfragen(false)}
          onVerlassen={onEnde}
        />
      )}
    </main>
  )
}

/** Satz hören und unter drei Übersetzungen die richtige finden */
function SatzVerstehen({ satz, gesperrt, onAntwort, hoeren }: { satz: Satz; gesperrt: boolean; onAntwort: Antwort; hoeren: () => void }) {
  const optionen = useMemo(() => satzOptionen(satz, (s) => tx(s.de, s.en), alleSaetze), [satz])
  const [gewaehlt, setGewaehlt] = useState<string | null>(null)
  const waehle = useCallback(
    (id: string) => {
      if (gesperrt || gewaehlt) return
      setGewaehlt(id)
      onAntwort(id === satz.id ? 'richtig' : 'falsch', id === satz.id ? satz.hil : tx(satz.de, satz.en), undefined, undefined, id === '?')
    },
    [gesperrt, gewaehlt, onAntwort, satz],
  )
  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return waehle('?')
      const o = optionen[Number(e.key) - 1]
      if (o) waehle(o.id)
    }
    window.addEventListener('keydown', taste)
    return () => window.removeEventListener('keydown', taste)
  }, [optionen, waehle])
  return (
    <>
      <section className="aufgabe">
        <p className="frage">{tx('Was hörst du?', 'What do you hear?')}</p>
        <HoerFeld ding={satz} text={satz.hil} offen={gesperrt || !!gewaehlt} onKaputt={hoeren} schalter={false} />
      </section>
      <div className="lektion-fuss">
        <div className="wahl-gitter hoer-saetze">
          {optionen.map((o, i) => (
            <button key={o.id} className={`wahl ${gewaehlt ? (o.id === satz.id ? 'richtig' : o.id === gewaehlt ? 'falsch' : 'aus') : ''}`} onClick={() => waehle(o.id)}>
              <span className="nummer">{i + 1}</span>
              {o.text}
            </button>
          ))}
        </div>
        {!gewaehlt && <WeissNicht onClick={() => waehle('?')} />}
        <Kuerzel>{tx('1–3 wählen · Esc weiß ich nicht', '1–3 choose · Esc don’t know')}</Kuerzel>
      </div>
    </>
  )
}
