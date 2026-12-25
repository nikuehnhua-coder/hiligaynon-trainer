// Einstufungstest pro Linie: aus jedem noch offenen Halt werden bis zu drei Wörter abgefragt.
// Wer einen Halt besteht, bekommt ihn gutgeschrieben (Wörter landen in den Wiederholungen).
import { useEffect, useMemo, useRef, useState } from 'react'
import { db, type Richtung } from './db'
import { klang } from './klang'
import { entwurfLesen, entwurfMerken, entwurfWeg } from './neustart'
import { Kuerzel } from './Lektion'
import { lektionsWoerterSpeichern } from './lernen'
import { lektionGeschafft, type Einheit } from './lernpfad'
import { auswahl } from './pruefen'
import { halteDerLinie, LINIEN, linieVon, ortVon } from './route'
import { bedeutung, einheitTitel, stufeName, tx } from './sprache'
import { ThemenIcon } from './ThemenIcons'
import { alleWoerter, wortNachId, type Wort } from './vokabeln'

const PRO_HALT = 3
const ERLAUBTE_FEHLER = 1 // pro Halt
const ABBRUCH_NACH = 2 // so viele nicht bestandene Halte in Folge beenden den Test

interface Frage {
  halt: Einheit
  wort: Wort
  richtung: Richtung
}

/** Angefangener Test, falls das Handy die Seite neu lädt: Fragen als [Halt, Wort, Richtung] */
interface Entwurf {
  fragen: [string, string, Richtung][]
  nr: number
  fehler: string[]
}

const mischen = <T,>(a: T[]) =>
  a
    .map((x) => [Math.random(), x] as const)
    .sort((p, q) => p[0] - q[0])
    .map((p) => p[1])

export default function Einstufung({ linie, onEnde: ende }: { linie: number; onEnde: () => void }) {
  const onEnde = () => {
    entwurfWeg()
    ende()
  }
  const [fragen, setFragen] = useState<Frage[] | null>(null)
  const [nr, setNr] = useState(0)
  const [fehler, setFehler] = useState<Map<string, number>>(new Map()) // Wort-ID → 1
  const [gewaehlt, setGewaehlt] = useState<string | null>(null)
  const [fertig, setFertig] = useState(false)
  const [speichert, setSpeichert] = useState(false)

  // Start: offene Halte der Linie, je bis zu drei Wörter, Richtung abwechselnd
  useEffect(() => {
    ;(async () => {
      const e = entwurfLesen<Entwurf>('einstufung', String(linie))
      const alt = e?.fragen.flatMap(([h, w, richtung]): Frage[] => {
        const [halt, wort] = [halteDerLinie(linie).find((x) => x.id === h), wortNachId.get(w)]
        return halt && wort ? [{ halt, wort, richtung }] : []
      })
      if (e && alt?.length === e.fragen.length) {
        setFehler(new Map(e.fehler.map((id) => [id, 1])))
        setNr(e.nr)
        return setFragen(alt)
      }
      const gelernt = new Set((await db.karten.toArray()).map((k) => k.wortId))
      const offen = halteDerLinie(linie).filter(
        (e) => !e.lektionen.every((l) => lektionGeschafft(l, gelernt)),
      )
      let i = 0
      setFragen(
        offen.flatMap((halt) =>
          mischen(woerterVon(halt))
            .slice(0, PRO_HALT)
            .map((wort) => ({ halt, wort, richtung: (i++ % 2 === 0 ? 'hil-de' : 'de-hil') as Richtung })),
        ),
      )
    })()
  }, [linie])

  // Nach jeder Antwort merken, auch schon während die Auflösung zu sehen ist
  useEffect(() => {
    if (!fragen?.length || (nr === 0 && !gewaehlt)) return
    entwurfMerken<Entwurf>('einstufung', String(linie), { fragen: fragen.map((f) => [f.halt.id, f.wort.id, f.richtung]), nr: nr + (gewaehlt ? 1 : 0), fehler: [...fehler.keys()] })
  }, [fragen, nr, gewaehlt, fehler, linie])

  const halte = useMemo(() => [...new Set((fragen ?? []).map((f) => f.halt))], [fragen])

  // Ergebnis pro Halt (nur für Halte, deren Fragen alle beantwortet sind)
  const ergebnis = useMemo(() => {
    const m = new Map<string, boolean>()
    if (!fragen) return m
    for (const h of halte) {
      const eigene = fragen.map((f, i) => ({ f, i })).filter(({ f }) => f.halt === h)
      if (eigene.some(({ i }) => i >= nr)) continue
      const falsch = eigene.filter(({ f }) => fehler.has(f.wort.id)).length
      m.set(h.id, falsch <= ERLAUBTE_FEHLER)
    }
    return m
  }, [fragen, halte, nr, fehler])

  // Nach zwei nicht bestandenen Halten in Folge ist Schluss: ab da ist es wohl neu
  useEffect(() => {
    if (!fragen || fertig) return
    const bewertet = halte.filter((h) => ergebnis.has(h.id))
    const letzte = bewertet.slice(-ABBRUCH_NACH)
    if (nr >= fragen.length || (letzte.length === ABBRUCH_NACH && letzte.every((h) => !ergebnis.get(h.id))))
      setFertig(true)
  }, [nr, fragen, halte, ergebnis, fertig])

  const frage = fragen?.[nr]
  const optionen = useMemo(() => (frage ? auswahl(frage.wort, frage.richtung, alleWoerter) : []), [frage])

  function antworten(id: string | null) {
    if (!frage || gewaehlt) return
    const richtig = id === frage.wort.id
    setGewaehlt(id ?? 'weiss-nicht')
    if (richtig) klang.richtig()
    else {
      klang.falsch()
      setFehler((f) => new Map(f).set(frage.wort.id, 1))
    }
    setTimeout(
      () => {
        setGewaehlt(null)
        setNr((n) => n + 1)
      },
      richtig ? 650 : 1300,
    )
  }

  // Tasten wie in der Lektion: 1–4 wählen, Esc weiß ich nicht
  const taste = useRef<(e: KeyboardEvent) => void>(() => {})
  useEffect(() => {
    taste.current = (e) => {
      if (fertig || !frage || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Escape') return antworten(null)
      const o = optionen[Number(e.key) - 1]
      if (o) antworten(o.id)
    }
  })
  useEffect(() => {
    const t = (e: KeyboardEvent) => taste.current(e)
    window.addEventListener('keydown', t)
    return () => window.removeEventListener('keydown', t)
  }, [])

  async function uebernehmen() {
    setSpeichert(true)
    for (const h of halte.filter((h) => ergebnis.get(h.id)))
      await lektionsWoerterSpeichern(woerterVon(h), fehler)
    onEnde()
  }

  if (!fragen) return null

  if (fragen.length === 0)
    return (
      <main className="abschluss einstufung-ende">
        <h1>{tx('Alles geschafft!', 'All done!')}</h1>
        <p className="abschluss-unter">
          {tx('Auf dieser Linie ist kein Halt mehr offen.', 'There are no open stops left on this route.')}
        </p>
        <button className="haupt abschluss-weiter" onClick={onEnde}>
          {tx('Zurück', 'Back')}
        </button>
      </main>
    )

  if (fertig) {
    const bestanden = halte.filter((h) => ergebnis.get(h.id))
    return (
      <main className="abschluss einstufung-ende">
        <h1>
          {bestanden.length > 0
            ? tx(
                `${bestanden.length} von ${halte.length} Halten`,
                `${bestanden.length} of ${halte.length} stops`,
              )
            : tx('Hier fängst du am besten von vorne an', 'Best to start from the beginning here')}
        </h1>
        <p className="abschluss-unter">
          {bestanden.length > 0
            ? tx(
                'Diese Halte kannst du überspringen. Ihre Wörter kommen in deine Wiederholungen, damit sie sitzen bleiben.',
                'You can skip these stops. Their words go into your reviews so they stay fresh.',
              )
            : tx(
                'Die Wörter dieser Linie sind noch weitgehend neu – die Lektionen lohnen sich.',
                'The words on this route are still mostly new – the lessons are worth it.',
              )}
        </p>
        <ul className="einstufung-liste gruppe">
          {halte.map((h) => {
            const status = ergebnis.has(h.id) ? (ergebnis.get(h.id) ? 'ja' : 'nein') : 'offen'
            return (
              <li key={h.id} className={status} style={{ '--thema': h.farbe } as React.CSSProperties}>
                <ThemenIcon thema={h.thema} className="klein" />
                <span>
                  <strong>{ortVon(h)}</strong>
                  <small>{einheitTitel(h)}</small>
                </span>
                <b>{status === 'ja' ? '✓' : status === 'nein' ? '✗' : '–'}</b>
              </li>
            )
          })}
        </ul>
        {halte.some((h) => !ergebnis.has(h.id)) && (
          <p className="hinweis">
            {tx(
              '– heißt: nicht geprüft. Nach zwei Halten in Folge mit vielen neuen Wörtern hört der Test auf.',
              '– means: not tested. The test stops after two stops in a row with many new words.',
            )}
          </p>
        )}
        {bestanden.length > 0 ? (
          <>
            <button className="haupt abschluss-weiter" onClick={uebernehmen} disabled={speichert}>
              {tx(
                `${bestanden.length === 1 ? 'Halt' : 'Halte'} überspringen`,
                `Skip ${bestanden.length === 1 ? 'stop' : 'stops'}`,
              )}
            </button>
            <button className="neben einstufung-verwerfen" onClick={onEnde}>
              {tx('Nichts übernehmen', 'Don’t apply')}
            </button>
          </>
        ) : (
          <button className="haupt abschluss-weiter" onClick={onEnde}>
            {tx('Zurück zur Route', 'Back to the route')}
          </button>
        )}
      </main>
    )
  }

  if (!frage) return null
  const hilFrage = frage.richtung === 'hil-de'
  return (
    <main className="lektion einstufung">
      <div className="lektion-kopf">
        <button
          className="schliessen"
          onClick={() => (ergebnis.size === 0 ? onEnde() : setFertig(true))}
          aria-label={tx('Test beenden', 'End test')}
        >
          ✕
        </button>
        <div className="fortschritt-balken">
          <span style={{ width: `${Math.round((100 * nr) / fragen.length)}%` }} />
        </div>
      </div>
      <div className="lektion-zeile">
        <p className="lektion-titel">
          {tx('Einstufungstest', 'Placement test')} · {tx('Linie', 'Route')} {linie} · {linieVon(linie).name}{' '}
          · {stufeName(LINIEN[linie]?.stufe ?? 0)}
        </p>
      </div>

      <section className="aufgabe">
        <p className="einstufung-halt">
          <ThemenIcon thema={frage.halt.thema} className="klein" /> {ortVon(frage.halt)} ·{' '}
          {einheitTitel(frage.halt)}
        </p>
        <p className="frage">
          {hilFrage
            ? tx('Was bedeutet das?', 'What does this mean?')
            : tx('Wie sagt man das auf Hiligaynon?', 'How do you say this in Hiligaynon?')}
        </p>
        <p className={`gross ${hilFrage ? 'hil' : ''}`}>
          {hilFrage ? frage.wort.hil : bedeutung(frage.wort)}
        </p>
      </section>

      <div className="lektion-fuss">
        <div className="wahl-gitter">
          {optionen.map((o, i) => {
            const z = gewaehlt
              ? o.id === frage.wort.id
                ? 'richtig'
                : o.id === gewaehlt
                  ? 'falsch'
                  : 'aus'
              : ''
            return (
              <button
                key={o.id}
                className={`wahl ${hilFrage ? '' : 'hil'} ${z}`}
                onClick={() => antworten(o.id)}
              >
                <span className="nummer">{i + 1}</span>
                {o.text}
              </button>
            )
          })}
        </div>
        <button className="neben weiss-nicht" onClick={() => antworten(null)} disabled={gewaehlt !== null}>
          {tx('Weiß ich nicht', 'I don’t know')}
        </button>
        <Kuerzel>{tx(`1–${optionen.length} wählen · Esc weiß ich nicht`, `1–${optionen.length} choose · Esc don’t know`)}</Kuerzel>
      </div>
    </main>
  )
}

const woerterVon = (h: Einheit) => [
  ...new Map(h.lektionen.flatMap((l) => l.woerter).map((w) => [w.id, w])).values(),
]
