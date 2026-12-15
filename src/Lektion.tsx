import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { db, type Richtung } from './db'
import { belohnungsStand, lektionEintragen, xpFuerLektion, type Stand } from './belohnung'
import { klang } from './klang'
import { lektionsWoerterSpeichern } from './lernen'
import { einheitVon, type Lektion as LektionT } from './lernpfad'
import { auswahl, pruefe, type Ergebnis } from './pruefen'
import Sonne from './Sonne'
import { alleWoerter, type Wort } from './vokabeln'

type Aufgabe =
  | { art: 'neu'; wort: Wort }
  | { art: 'auswahl'; wort: Wort; richtung: Richtung }
  | { art: 'tippen'; wort: Wort; richtung: Richtung }
  | { art: 'paare'; woerter: Wort[] }

const mischen = <T,>(a: T[]) =>
  a
    .map((x) => [Math.random(), x] as const)
    .sort((p, q) => p[0] - q[0])
    .map((p) => p[1])

/** Ablauf einer Lektion: neue Wörter paarweise vorstellen und sofort abfragen, dann Paare finden,
 *  zum Schluss jedes Wort noch einmal in Gegenrichtung (abwechselnd Auswahl und Eintippen). */
function planen(woerter: Wort[], neu: Set<string>): Aufgabe[] {
  const plan: Aufgabe[] = []
  const neue = woerter.filter((w) => neu.has(w.id))
  for (let i = 0; i < neue.length; i += 2) {
    const gruppe = neue.slice(i, i + 2)
    gruppe.forEach((wort) => plan.push({ art: 'neu', wort }))
    mischen(gruppe).forEach((wort) => plan.push({ art: 'auswahl', wort, richtung: 'hil-de' }))
  }
  mischen(woerter.filter((w) => !neu.has(w.id))).forEach((wort) =>
    plan.push({ art: 'auswahl', wort, richtung: 'hil-de' }),
  )
  if (woerter.length >= 3) plan.push({ art: 'paare', woerter: mischen(woerter).slice(0, 5) })
  mischen(woerter).forEach((wort, i) =>
    plan.push({ art: i % 2 === 0 ? 'auswahl' : 'tippen', wort, richtung: 'de-hil' }),
  )
  return plan
}

interface Ausgang {
  ergebnis: Ergebnis
  loesung?: string
}

export default function Lektion({ lektion, onEnde }: { lektion: LektionT; onEnde: () => void }) {
  const einheit = einheitVon(lektion)
  const [neu, setNeu] = useState<Set<string> | null>(null)
  const [schlange, setSchlange] = useState<Aufgabe[]>([])
  const [erledigt, setErledigt] = useState(0)
  const [schritt, setSchritt] = useState(0) // zählt jede gezeigte Aufgabe, auch Wiederholungen
  const [ausgang, setAusgang] = useState<Ausgang | null>(null)
  const [serie, setSerie] = useState(0) // richtige Antworten in Folge
  const [fehler, setFehler] = useState<Map<string, number>>(new Map())
  const [aufgabenGesamt, setAufgabenGesamt] = useState(0)
  const [abschluss, setAbschluss] = useState<{ vorher: Stand; nachher: Stand; xp: number } | null>(null)
  const vorherRef = useRef<Stand | null>(null)

  // Start: welche Wörter sind neu? Danach Ablauf planen.
  useEffect(() => {
    ;(async () => {
      const gelernt = new Set((await db.karten.toArray()).map((k) => k.wortId))
      const n = new Set(lektion.woerter.filter((w) => !gelernt.has(w.id)).map((w) => w.id))
      vorherRef.current = await belohnungsStand()
      setNeu(n)
      setSchlange(planen(lektion.woerter, n))
    })()
  }, [lektion])

  const aufgabe = schlange[0]
  const fertig = neu !== null && schlange.length === 0

  const fehlerZahl = [...fehler.values()].reduce((a, b) => a + b, 0)
  const fortschritt = erledigt / Math.max(1, erledigt + schlange.length)

  const beantwortet = useCallback((ergebnis: Ergebnis, loesung?: string, wortId?: string) => {
    setAusgang({ ergebnis, loesung })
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

  const weiter = useCallback(() => {
    setSchlange(([erste, ...rest]) => {
      // Falsch beantwortete Aufgaben kommen am Ende der Lektion noch einmal
      if (ausgang?.ergebnis === 'falsch' && erste && erste.art !== 'paare') return [...rest, erste]
      return rest
    })
    if (ausgang?.ergebnis !== 'falsch') setErledigt((n) => n + 1)
    setSchritt((n) => n + 1)
    setAusgang(null)
  }, [ausgang])

  // Lektion fertig → speichern und feiern
  useEffect(() => {
    if (!fertig || abschluss || !neu) return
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
      setAbschluss({ vorher: vorherRef.current!, nachher: await belohnungsStand(), xp })
    })()
  }, [fertig, abschluss, neu, lektion, fehler, fehlerZahl, aufgabenGesamt])

  function abbrechen() {
    if (
      erledigt === 0 ||
      window.confirm('Lektion abbrechen? Der Fortschritt in dieser Lektion geht verloren.')
    )
      onEnde()
  }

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
        <button className="schliessen" onClick={abbrechen} aria-label="Lektion abbrechen">
          ✕
        </button>
        <div className="fortschritt-balken">
          <span style={{ width: `${Math.round(fortschritt * 100)}%` }} />
        </div>
        <span className={`kombo ${serie >= 3 ? 'an' : ''}`}>🔥 {serie}</span>
      </div>
      <p className="lektion-titel">
        {einheit.symbol} {einheit.titel} · Lektion {lektion.nummer}
      </p>

      {aufgabe && (
        <AufgabeAnsicht
          key={schritt}
          aufgabe={aufgabe}
          gesperrt={ausgang !== null}
          onAntwort={beantwortet}
          onWeiter={weiter}
        />
      )}

      {ausgang && <Rueckmeldung ausgang={ausgang} serie={serie} onWeiter={weiter} />}
    </main>
  )
}

// ---------- Aufgaben ----------

function AufgabeAnsicht({
  aufgabe,
  gesperrt,
  onAntwort,
  onWeiter,
}: {
  aufgabe: Aufgabe
  gesperrt: boolean
  onAntwort: (e: Ergebnis, loesung?: string, wortId?: string) => void
  onWeiter: () => void
}) {
  switch (aufgabe.art) {
    case 'neu':
      return <NeuesWort wort={aufgabe.wort} onWeiter={onWeiter} />
    case 'auswahl':
      return (
        <Auswahl wort={aufgabe.wort} richtung={aufgabe.richtung} gesperrt={gesperrt} onAntwort={onAntwort} />
      )
    case 'tippen':
      return (
        <Tippen wort={aufgabe.wort} richtung={aufgabe.richtung} gesperrt={gesperrt} onAntwort={onAntwort} />
      )
    case 'paare':
      return <Paare woerter={aufgabe.woerter} gesperrt={gesperrt} onAntwort={onAntwort} />
  }
}

function NeuesWort({ wort, onWeiter }: { wort: Wort; onWeiter: () => void }) {
  useEnter(onWeiter)
  return (
    <>
      <section className="aufgabe neu-wort">
        <span className="marke neu">Neues Wort</span>
        <p className="gross hil">{wort.hil}</p>
        <p className="mittel">{wort.de}</p>
        <p className="en">{wort.en}</p>
        {wort.beispiel_hil && (
          <div className="beispiel">
            <p className="hil">{wort.beispiel_hil}</p>
            {wort.beispiel_en && <p className="en">{wort.beispiel_en}</p>}
          </div>
        )}
        {wort.vertrauen === 'niedrig' && <span className="marke warnung">unsicher – ungeprüft</span>}
      </section>
      <div className="lektion-fuss">
        <button className="haupt" onClick={onWeiter}>
          Weiter
        </button>
      </div>
    </>
  )
}

const frageText = (r: Richtung) => (r === 'hil-de' ? 'Was bedeutet das?' : 'Wie sagt man das auf Hiligaynon?')
const frageWort = (w: Wort, r: Richtung) => (r === 'hil-de' ? w.hil : w.de)
const loesungText = (w: Wort, r: Richtung) => (r === 'hil-de' ? w.de : w.hil)

function Auswahl({
  wort,
  richtung,
  gesperrt,
  onAntwort,
}: {
  wort: Wort
  richtung: Richtung
  gesperrt: boolean
  onAntwort: (e: Ergebnis, loesung?: string, wortId?: string) => void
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

  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      const o = optionen[Number(e.key) - 1]
      if (o) waehle(o.id)
    }
    window.addEventListener('keydown', taste)
    return () => window.removeEventListener('keydown', taste)
  }, [optionen, waehle])

  return (
    <>
      <section className="aufgabe">
        <p className="frage">{frageText(richtung)}</p>
        <p className={`gross ${richtung === 'hil-de' ? 'hil' : ''}`}>{frageWort(wort, richtung)}</p>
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
  onAntwort: (e: Ergebnis, loesung?: string, wortId?: string) => void
}) {
  const [eingabe, setEingabe] = useState('')
  function pruefen(e: React.FormEvent) {
    e.preventDefault()
    if (gesperrt || !eingabe.trim()) return
    const p = pruefe(eingabe, wort, richtung)
    onAntwort(p.ergebnis, loesungText(wort, richtung), wort.id)
  }
  return (
    <>
      <section className="aufgabe">
        <p className="frage">{richtung === 'de-hil' ? 'Schreib auf Hiligaynon' : 'Schreib auf Deutsch'}</p>
        <p className={`gross ${richtung === 'hil-de' ? 'hil' : ''}`}>{frageWort(wort, richtung)}</p>
      </section>
      <form className="lektion-fuss" onSubmit={pruefen}>
        <input
          className="eingabe"
          autoFocus
          value={eingabe}
          readOnly={gesperrt}
          onChange={(e) => setEingabe(e.target.value)}
          placeholder={richtung === 'de-hil' ? 'Auf Hiligaynon …' : 'Auf Deutsch …'}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="done"
        />
        {!gesperrt && (
          <button type="submit" className="haupt" disabled={!eingabe.trim()}>
            Prüfen
          </button>
        )}
      </form>
    </>
  )
}

function Paare({
  woerter,
  gesperrt,
  onAntwort,
}: {
  woerter: Wort[]
  gesperrt: boolean
  onAntwort: (e: Ergebnis, loesung?: string, wortId?: string) => void
}) {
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
        <p className="frage">Finde die Paare</p>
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
                {w.de}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

// ---------- Rückmeldung & Abschluss ----------

const LOB = ['Super!', 'Richtig!', 'Sehr gut!', 'Klasse!', 'Maayo gid!', 'Genau!']

function Rueckmeldung({
  ausgang,
  serie,
  onWeiter,
}: {
  ausgang: Ausgang
  serie: number
  onWeiter: () => void
}) {
  useEnter(onWeiter)
  const lob = useMemo(() => LOB[Math.floor(Math.random() * LOB.length)], [])
  const titel =
    ausgang.ergebnis === 'richtig' ? lob : ausgang.ergebnis === 'fast' ? 'Fast richtig!' : 'Nicht ganz.'
  return (
    <div className={`rueckmeldung-blatt ${ausgang.ergebnis}`}>
      <div className="blatt-text">
        <strong>{titel}</strong>
        {ausgang.ergebnis !== 'richtig' && ausgang.loesung && (
          <span>
            Richtig: <b>{ausgang.loesung}</b>
          </span>
        )}
        {ausgang.ergebnis === 'falsch' && <span className="klein">Kommt am Ende nochmal.</span>}
        {ausgang.ergebnis !== 'falsch' && serie >= 3 && (
          <span className="klein">🔥 {serie} richtig in Folge!</span>
        )}
      </div>
      <button className="haupt" onClick={onWeiter}>
        Weiter
      </button>
    </div>
  )
}

function Abschluss({
  vorher,
  nachher,
  xp,
  fehler,
  aufgaben,
  neueWoerter,
  onWeiter,
}: {
  vorher: Stand
  nachher: Stand
  xp: number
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
        farbe: ['#fcd116', '#0f5257', '#1b7a7f', '#ce1126', '#0038a8', '#f2b84b'][i % 6],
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

      <Sonne className="abschluss-sonne" />
      <h1>{fehler === 0 ? 'Fehlerfrei!' : 'Lektion geschafft!'}</h1>
      <p className="abschluss-unter">
        {neueWoerter.length > 0
          ? `${neueWoerter.length} neue ${neueWoerter.length === 1 ? 'Wort' : 'Wörter'} gelernt`
          : 'Wiederholt und gefestigt'}
      </p>

      <div className="kacheln">
        <div className="kachel xp">
          <span className="kachel-titel">Punkte</span>
          <span className="kachel-wert">+{angezeigtXp}</span>
        </div>
        <div className="kachel genau">
          <span className="kachel-titel">Treffsicher</span>
          <span className="kachel-wert">{genauigkeit} %</span>
        </div>
        <div className={`kachel serie ${serieNeu ? 'leuchtet' : ''}`}>
          <span className="kachel-titel">Serie</span>
          <span className="kachel-wert">🔥 {nachher.serie}</span>
        </div>
      </div>

      {serieNeu && (
        <p className="jubel">
          {nachher.serie === 1 ? 'Deine Serie beginnt heute!' : `${nachher.serie} Tage in Folge – weiter so!`}
        </p>
      )}
      {zielNeu && <p className="jubel">🎉 Tagesziel erreicht!</p>}

      <div className="tagesziel">
        <div className="tagesziel-text">
          <span>Tagesziel</span>
          <span>
            {Math.min(nachher.xpHeute, nachher.tagesziel)} / {nachher.tagesziel} XP
          </span>
        </div>
        <div className="balken gross">
          <span style={{ width: `${Math.min(100, (100 * nachher.xpHeute) / nachher.tagesziel)}%` }} />
        </div>
      </div>

      {neueWoerter.length > 0 && (
        <div className="chips">
          {neueWoerter.map((w) => (
            <span key={w.id} className="chip">
              <b>{w.hil}</b> {w.de}
            </span>
          ))}
        </div>
      )}

      <button className="haupt abschluss-weiter" onClick={onWeiter}>
        Weiter
      </button>
    </main>
  )
}

/** Enter-Taste (Computer) löst die Hauptaktion aus. */
function useEnter(aktion: () => void) {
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
