// Grammatik-Halt: erst kurze Erklärkarten lesen, dann üben (Sätze bauen, Lücken füllen, auswählen).
// Falsche Antworten kommen am Ende noch einmal – wie in den Lektionen.
import { Nachfrage } from './Nachfrage'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLernUhr } from './lernzeit'
import { belohnungsStand, lektionEintragen, xpFuerLektion, type Stand } from './belohnung'
import {
  grammatikLogId,
  type Bausteine,
  type Grammatik as GrammatikT,
  type Karte,
  type Luecke,
  type Text,
  type Uebung,
  type Wahl,
} from './grammatikDaten'
import { Formatiert } from './Formatiert'
import { Vorgabe } from './Vorgabe'
import { Abschluss, Kuerzel, Rueckmeldung, useEnter, WeissNicht } from './Lektion'
import { Flamme } from './Symbole'
import { ausgangssprache, tx } from './sprache'
import type { Ergebnis } from './pruefen'
import { klang } from './klang'
import { entwurfLesen, entwurfMerken, entwurfWeg, uebungFertig } from './neustart'

const mischen = <T,>(a: T[]) =>
  a
    .map((x) => [Math.random(), x] as const)
    .sort((p, q) => p[0] - q[0])
    .map(([, x]) => x)

const t = (x: Text) => tx(x.de, x.en)

export function KartenInhalt({ karte }: { karte: Karte }) {
  const englisch = ausgangssprache() === 'en'
  return (
    <div className="g-karte">
      <h2>{t(karte.titel)}</h2>
      <p className="g-text">
        <Formatiert text={t(karte.text)} />
      </p>
      {karte.tabelle && (
        <table className="g-tabelle">
          <tbody>
            {karte.tabelle.map(([hil, de, en]) => (
              <tr key={hil}>
                <th>{hil}</th>
                <td>{englisch ? en : de}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {karte.beispiele && (
        <ul className="g-beispiele">
          {karte.beispiele.map((b) => (
            <li key={b.hil}>
              <span className="g-hil">{b.hil}</span>
              <span>{englisch ? b.en : b.de}</span>
            </li>
          ))}
        </ul>
      )}
      {karte.tipp && (
        <p className="g-tipp">
          <b>{tx('Tipp', 'Tip')}:</b> <Formatiert text={t(karte.tipp)} />
        </p>
      )}
    </div>
  )
}

/** Angefangener Grammatik-Halt, falls das Handy die Seite neu lädt; Übungen als Nummern */
interface Entwurf {
  karte: number
  ueben: boolean
  schlange: number[]
  schritt: number
  erledigt: number
  serie: number
  fehler: number
  aufgaben: number
  dauer: number
}

interface Ausgang {
  aufgegeben?: boolean
  ergebnis: Ergebnis
  loesung?: string
}

export default function Grammatik({
  grammatik,
  nurLesen = false,
  onEnde: ende,
}: {
  grammatik: GrammatikT
  nurLesen?: boolean
  onEnde: () => void
}) {
  const [alt] = useState(() => (nurLesen ? null : entwurfLesen<Entwurf>('grammatik', grammatik.id)))
  const onEnde = useCallback(() => {
    if (!nurLesen) entwurfWeg()
    ende()
  }, [ende, nurLesen])
  const [karte, setKarte] = useState(Math.min(alt?.karte ?? 0, grammatik.karten.length - 1))
  const [schlange, setSchlange] = useState<Uebung[]>(() => alt?.schlange.flatMap((i) => grammatik.uebungen[i] ?? []) ?? grammatik.uebungen)
  const [ueben, setUeben] = useState(alt?.ueben ?? false)
  const [schritt, setSchritt] = useState(alt?.schritt ?? 0)
  const [erledigt, setErledigt] = useState(alt?.erledigt ?? 0)
  const [ausgang, setAusgang] = useState<Ausgang | null>(null)
  const [serie, setSerie] = useState(alt?.serie ?? 0)
  const [fehler, setFehler] = useState(alt?.fehler ?? 0)
  const [aufgaben, setAufgaben] = useState(alt?.aufgaben ?? 0)
  const [abschluss, setAbschluss] = useState<{ vorher: Stand; nachher: Stand; xp: number } | null>(null)
  const vorher = useRef<Stand | null>(null)
  const uhr = useLernUhr()
  const dauer = useRef(alt?.dauer ?? 0) // Lernzeit (ms)
  useEffect(() => uhr.beobachten(), [uhr])

  useEffect(() => {
    belohnungsStand().then((s) => (vorher.current = s))
  }, [])

  const karten = grammatik.karten.length
  const gesamt = karten + erledigt + schlange.length
  const fortschritt = (ueben ? karten + erledigt : karte) / Math.max(1, gesamt)
  const uebung = ueben ? schlange[0] : undefined
  const fertig = ueben && schlange.length === 0

  const beantwortet = useCallback((ergebnis: Ergebnis, loesung?: string, aufgegeben?: boolean) => {
    dauer.current += uhr.abholen()
    setAufgaben((n) => n + 1)
    if (ergebnis === 'falsch') {
      klang.falsch()
      setSerie(0)
      setFehler((n) => n + 1)
    } else {
      klang.richtig()
      setSerie((s) => s + 1)
    }
    setAusgang({ ergebnis, loesung, aufgegeben })
  }, [uhr])

  const weiter = useCallback(() => {
    dauer.current += uhr.abholen()
    const falsch = ausgang?.ergebnis === 'falsch'
    setSchlange(([erste, ...rest]) => (falsch && erste ? [...rest, erste] : rest))
    if (!falsch) setErledigt((n) => n + 1)
    setSchritt((n) => n + 1)
    setAusgang(null)
  }, [ausgang, uhr])

  // Nach jedem Schritt merken; eine Antwort mit Rückmeldung zählt schon
  useEffect(() => {
    if (nurLesen || abschluss || (karte === 0 && !ueben)) return
    const [erste, ...rest] = schlange
    const falsch = ausgang?.ergebnis === 'falsch'
    const danach = !ausgang ? schlange : falsch && erste ? [...rest, erste] : rest
    entwurfMerken<Entwurf>('grammatik', grammatik.id, {
      karte,
      ueben,
      schlange: danach.map((u) => grammatik.uebungen.indexOf(u)),
      schritt: schritt + (ausgang ? 1 : 0),
      erledigt: erledigt + (ausgang && !falsch ? 1 : 0),
      serie,
      fehler,
      aufgaben,
      dauer: dauer.current,
    })
  }, [nurLesen, abschluss, karte, ueben, schlange, ausgang, schritt, erledigt, serie, fehler, aufgaben, grammatik])

  // Alles geübt → speichern und feiern (genau einmal)
  const gespeichert = useRef(false)
  useEffect(() => {
    if (!fertig || abschluss || gespeichert.current) return
    gespeichert.current = true
    ;(async () => {
      const xp = xpFuerLektion(fehler)
      await lektionEintragen({ lektionId: grammatikLogId(grammatik), xp, fehler, aufgaben, neueWoerter: 0, dauer: dauer.current })
      uebungFertig()
      klang.geschafft()
      setAbschluss({
        vorher: vorher.current ?? (await belohnungsStand()),
        nachher: await belohnungsStand(),
        xp,
      })
    })()
  }, [fertig, abschluss, fehler, aufgaben, grammatik])

  const naechsteKarte = useCallback(() => {
    dauer.current += uhr.abholen()
    if (karte < karten - 1) setKarte((k) => k + 1)
    else if (nurLesen) onEnde()
    else setUeben(true)
  }, [karte, karten, nurLesen, onEnde, uhr])

  const [nachfragen, setNachfragen] = useState(false)
  function abbrechen() {
    if (nurLesen || (!ueben && karte === 0)) onEnde()
    else setNachfragen(true)
  }
  const abbruchFrage = nachfragen && (
    <Nachfrage
      titel={tx('Grammatik verlassen?', 'Quit this grammar stop?')}
      text={tx('Der Fortschritt hier geht verloren.', 'Your progress here will be lost.')}
      bleiben={tx('Weitermachen', 'Keep going')}
      verlassen={tx('Grammatik verlassen', 'Quit')}
      onBleiben={() => setNachfragen(false)}
      onVerlassen={onEnde}
    />
  )

  if (abschluss)
    return (
      <Abschluss
        {...abschluss}
        titel={fehler === 0 ? tx('Fehlerfrei!', 'Flawless!') : tx('Grammatik geschafft!', 'Grammar done!')}
        unter={tx(
          `„${grammatik.titel.de}“ steht jetzt in deinem Grammatik-Heft`,
          `“${grammatik.titel.en}” is now in your grammar notebook`,
        )}
        stempel={null}
        fehler={fehler}
        aufgaben={aufgaben}
        neueWoerter={[]}
        onWeiter={onEnde}
      />
    )

  return (
    <main className={`lektion grammatik ${ausgang ? 'mit-blatt' : ''}`}>
      <div className="lektion-kopf">
        <button className="schliessen" onClick={abbrechen} aria-label={tx('Schließen', 'Close')}>
          ✕
        </button>
        <div className="fortschritt-balken">
          <span style={{ width: `${Math.round((nurLesen ? (karte + 1) / karten : fortschritt) * 100)}%` }} />
        </div>
        <span className={`kombo ${serie >= 3 ? 'an' : ''}`}>
          <Flamme /> {serie}
        </span>
      </div>
      <div className="lektion-zeile">
        <p className="lektion-titel">
          {tx('Grammatik', 'Grammar')} · {t(grammatik.titel)}
        </p>
      </div>

      {!ueben && (
        <Lesen
          key={karte}
          karte={grammatik.karten[karte]}
          nr={karte}
          anzahl={karten}
          letzte={karte === karten - 1}
          nurLesen={nurLesen}
          onZurueck={karte > 0 ? () => setKarte((k) => k - 1) : undefined}
          onWeiter={naechsteKarte}
        />
      )}

      {uebung && (
        <UebungAnsicht key={schritt} uebung={uebung} gesperrt={ausgang !== null} onAntwort={beantwortet} />
      )}

      {ausgang && <Rueckmeldung ausgang={ausgang} serie={serie} onWeiter={weiter} />}
      {abbruchFrage}
    </main>
  )
}

function Lesen({
  karte,
  nr,
  anzahl,
  letzte,
  nurLesen,
  onZurueck,
  onWeiter,
}: {
  karte: Karte
  nr: number
  anzahl: number
  letzte: boolean
  nurLesen: boolean
  onZurueck?: () => void
  onWeiter: () => void
}) {
  useEnter(onWeiter)
  return (
    <>
      <section className="aufgabe g-lesen">
        <p className="frage">
          {tx('Erklärung', 'Explanation')} {nr + 1}/{anzahl}
        </p>
        <KartenInhalt karte={karte} />
      </section>
      <div className="lektion-fuss g-knoepfe">
        {onZurueck && (
          <button className="neben" onClick={onZurueck}>
            {tx('Zurück', 'Back')}
          </button>
        )}
        <button className="haupt" onClick={onWeiter}>
          {!letzte
            ? tx('Weiter', 'Continue')
            : nurLesen
              ? tx('Fertig', 'Done')
              : tx('Jetzt üben', 'Practise now')}
        </button>
      </div>
      <Kuerzel>{tx('Weiter mit Enter', 'Press Enter to continue')}</Kuerzel>
    </>
  )
}

function UebungAnsicht({
  uebung,
  gesperrt,
  onAntwort,
}: {
  uebung: Uebung
  gesperrt: boolean
  onAntwort: (e: Ergebnis, loesung?: string, aufgegeben?: boolean) => void
}) {
  switch (uebung.art) {
    case 'bausteine':
      return <BausteinAufgabe u={uebung} gesperrt={gesperrt} onAntwort={onAntwort} />
    case 'luecke':
      return <LueckenAufgabe u={uebung} gesperrt={gesperrt} onAntwort={onAntwort} />
    case 'wahl':
      return <WahlAufgabe u={uebung} gesperrt={gesperrt} onAntwort={onAntwort} />
  }
}

// ---------- Sätze bauen ----------

const woerterVon = (satz: string) =>
  satz
    .split(/\s+/)
    .map((w) => w.replace(/[.,!?¿]/g, ''))
    .filter(Boolean)
const vergleich = (s: string) => woerterVon(s).join(' ').toLowerCase()

function BausteinAufgabe({
  u,
  gesperrt,
  onAntwort,
}: {
  u: Bausteine
  gesperrt: boolean
  onAntwort: (e: Ergebnis, loesung?: string, aufgegeben?: boolean) => void
}) {
  // Großschreibung nur für Namen: Wörter, die irgendwo mitten im Satz groß geschrieben stehen
  const bausteine = useMemo(() => {
    const namen = new Set(
      [u.hil, ...(u.auch ?? [])].flatMap((s) => woerterVon(s).slice(1)).filter((w) => /^\p{Lu}/u.test(w)),
    )
    const zeige = (w: string) => (namen.has(w) ? w : w.charAt(0).toLowerCase() + w.slice(1))
    return mischen([...woerterVon(u.hil), ...(u.extra ?? [])].map(zeige)).map((text, id) => ({ id, text }))
  }, [u])
  const [gelegt, setGelegt] = useState<number[]>([])
  const [geprueft, setGeprueft] = useState(false)

  const pruefen = useCallback(() => {
    if (gesperrt || geprueft || gelegt.length === 0) return
    setGeprueft(true)
    const antwort = gelegt.map((id) => bausteine[id].text).join(' ')
    const richtig = [u.hil, ...(u.auch ?? [])].some((s) => vergleich(s) === antwort.toLowerCase())
    onAntwort(richtig ? 'richtig' : 'falsch', u.hil)
  }, [gesperrt, geprueft, gelegt, bausteine, u, onAntwort])
  useEnter(pruefen)
  const aufgeben = () => {
    if (gesperrt || geprueft) return
    setGeprueft(true)
    onAntwort('falsch', u.hil, true)
  }
  useEsc(aufgeben)

  return (
    <>
      <section className="aufgabe">
        <Vorgabe auftrag={tx('Übersetze ins Hiligaynon:', 'Translate into Hiligaynon:')} satz={tx(u.de, u.en)} />
        <p className="arbeitsfeld-titel">{tx('Tippe die Wörter in der richtigen Reihenfolge an', 'Tap the words in the right order')}</p>
        <div className={`g-ablage ${gelegt.length ? '' : 'leer'}`}>
          {gelegt.map((id) => (
            <button
              key={id}
              className="g-stein"
              disabled={geprueft}
              onClick={() => setGelegt((g) => g.filter((x) => x !== id))}
            >
              {bausteine[id].text}
            </button>
          ))}
        </div>
        <div className="g-vorrat">
          {bausteine.map((b) => {
            const benutzt = gelegt.includes(b.id)
            return (
              <button
                key={b.id}
                className={`g-stein ${benutzt ? 'benutzt' : ''}`}
                disabled={benutzt || geprueft}
                onClick={() => setGelegt((g) => [...g, b.id])}
              >
                {b.text}
              </button>
            )
          })}
        </div>
      </section>
      {!geprueft && (
        <div className="lektion-fuss">
          <button className="haupt" disabled={gelegt.length === 0} onClick={pruefen}>
            {tx('Prüfen', 'Check')}
          </button>
          <WeissNicht onClick={aufgeben} />
          <Kuerzel>{tx('Enter prüfen · Esc weiß ich nicht', 'Enter check · Esc don’t know')}</Kuerzel>
        </div>
      )}
    </>
  )
}

// ---------- Lücke füllen ----------

function LueckenAufgabe({
  u,
  gesperrt,
  onAntwort,
}: {
  u: Luecke
  gesperrt: boolean
  onAntwort: (e: Ergebnis, loesung?: string, aufgegeben?: boolean) => void
}) {
  const optionen = useMemo(() => mischen(u.optionen), [u])
  const [gewaehlt, setGewaehlt] = useState<string | null>(null)
  const loesung = u.satz.replace('___', u.richtig)
  const waehle = (o: string) => {
    if (gesperrt || gewaehlt) return
    setGewaehlt(o)
    onAntwort(o === u.richtig ? 'richtig' : 'falsch', loesung)
  }
  useZifferntasten(optionen, waehle)
  const aufgeben = () => {
    if (gesperrt || gewaehlt) return
    setGewaehlt(u.richtig)
    onAntwort('falsch', loesung, true)
  }
  useEsc(aufgeben)
  const [vor, nach] = u.satz.split('___')
  return (
    <>
      <section className="aufgabe">
        <Vorgabe auftrag={tx('Übersetze:', 'Translate:')} satz={tx(u.de, u.en)} />
        <div className="arbeitsfeld">
        <p className="arbeitsfeld-titel">{tx('Welches Wort fehlt?', 'Which word is missing?')}</p>
        <p className="g-satz">
          {vor}
          <span className={`g-luecke ${gewaehlt ? (gewaehlt === u.richtig ? 'richtig' : 'falsch') : ''}`}>
            {gewaehlt ?? '    '}
          </span>
          {nach}
        </p>
        </div>
      </section>
      <div className="lektion-fuss">
        <Optionen
          optionen={optionen.map((o) => ({ schluessel: o, inhalt: o }))}
          richtig={u.richtig}
          gewaehlt={gewaehlt}
          hil
          onWahl={waehle}
        />
        {!gewaehlt && <WeissNicht onClick={aufgeben} />}
        <Kuerzel>{tx(`1–${optionen.length} wählen · Esc weiß ich nicht`, `1–${optionen.length} choose · Esc don’t know`)}</Kuerzel>
      </div>
    </>
  )
}

// ---------- Auswählen ----------

function WahlAufgabe({
  u,
  gesperrt,
  onAntwort,
}: {
  u: Wahl
  gesperrt: boolean
  onAntwort: (e: Ergebnis, loesung?: string, aufgegeben?: boolean) => void
}) {
  const text = (o: string | Text) => (typeof o === 'string' ? o : t(o))
  const hil = typeof u.optionen[0] === 'string'
  const optionen = useMemo(() => mischen(u.optionen.map((o, i) => ({ schluessel: String(i), o }))), [u])
  const [gewaehlt, setGewaehlt] = useState<string | null>(null)
  const waehle = (k: string) => {
    if (gesperrt || gewaehlt) return
    setGewaehlt(k)
    onAntwort(k === String(u.richtig) ? 'richtig' : 'falsch', text(u.optionen[u.richtig]))
  }
  useZifferntasten(
    optionen.map((o) => o.schluessel),
    waehle,
  )
  const aufgeben = () => {
    if (gesperrt || gewaehlt) return
    setGewaehlt(String(u.richtig))
    onAntwort('falsch', text(u.optionen[u.richtig]), true)
  }
  useEsc(aufgeben)
  return (
    <>
      <section className="aufgabe">
        <p className="frage">{tx('Wähle die richtige Antwort', 'Choose the right answer')}</p>
        <p className="g-frage">
          <Formatiert text={t(u.frage)} />
        </p>
      </section>
      <div className="lektion-fuss">
        <Optionen
          optionen={optionen.map(({ schluessel, o }) => ({ schluessel, inhalt: text(o) }))}
          richtig={String(u.richtig)}
          gewaehlt={gewaehlt}
          hil={hil}
          onWahl={waehle}
        />
        {!gewaehlt && <WeissNicht onClick={aufgeben} />}
        <Kuerzel>{tx(`1–${optionen.length} wählen · Esc weiß ich nicht`, `1–${optionen.length} choose · Esc don’t know`)}</Kuerzel>
      </div>
    </>
  )
}

function Optionen({
  optionen,
  richtig,
  gewaehlt,
  hil,
  onWahl,
}: {
  optionen: { schluessel: string; inhalt: ReactNode }[]
  richtig: string
  gewaehlt: string | null
  hil?: boolean
  onWahl: (k: string) => void
}) {
  return (
    <div className="wahl-gitter">
      {optionen.map((o, i) => {
        const zustand = gewaehlt
          ? o.schluessel === richtig
            ? 'richtig'
            : o.schluessel === gewaehlt
              ? 'falsch'
              : 'aus'
          : ''
        return (
          <button
            key={o.schluessel}
            className={`wahl ${hil ? 'hil' : ''} ${zustand}`}
            onClick={() => onWahl(o.schluessel)}
          >
            <span className="nummer">{i + 1}</span>
            {o.inhalt}
          </button>
        )
      })}
    </div>
  )
}

function useZifferntasten(schluessel: string[], waehle: (k: string) => void) {
  const ref = useRef(waehle)
  ref.current = waehle
  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      const k = schluessel[Number(e.key) - 1]
      if (k !== undefined) ref.current(k)
    }
    window.addEventListener('keydown', taste)
    return () => window.removeEventListener('keydown', taste)
  }, [schluessel])
}

function useEsc(aktion: () => void) {
  const ref = useRef(aktion)
  ref.current = aktion
  useEffect(() => {
    const taste = (e: KeyboardEvent) => e.key === 'Escape' && ref.current()
    window.addEventListener('keydown', taste)
    return () => window.removeEventListener('keydown', taste)
  }, [])
}
