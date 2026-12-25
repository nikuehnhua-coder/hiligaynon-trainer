// Phase 2 und 3 einer Lektion: Wort in einen Satz einsetzen, dann ganze Sätze bauen oder eintippen.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Kuerzel, useEnter, WeissNicht, type Antwort } from './Lektion'
import { andersRichtig, normal, pruefe } from './pruefen'
import { bausteine, bekannteKerne, ersatzErgebnis, luecke, lueckenErsatz, lueckenOptionen, stattForm, werteSatz } from './saetze'
import { Vorgabe } from './Vorgabe'
import { HoerFeld } from './Hoeren'
import { kern, zerlege, type Satz } from './satzlogik'
import { tx } from './sprache'
import type { Wort } from './vokabeln'

const vorgabe = (s: Satz) => tx(s.de, s.en)

/** Lückensatz: Übersetzung steht dabei, das neue Wort fehlt. */
export function LueckenSatz({
  satz,
  wort,
  tippen,
  bekannt,
  gesperrt,
  onAntwort,
}: {
  satz: Satz
  wort: Wort
  tippen: boolean
  bekannt: Set<string>
  gesperrt: boolean
  onAntwort: Antwort
}) {
  const l = useMemo(() => luecke(satz, wort)!, [satz, wort])
  const optionen = useMemo(
    () => (tippen ? [] : lueckenOptionen(satz, wort, bekannt)),
    [tippen, satz, wort, bekannt],
  )
  const [gewaehlt, setGewaehlt] = useState<string | null>(null)
  const [eingabe, setEingabe] = useState('')
  const [richtig, setRichtig] = useState<boolean | null>(null)
  const zu = gesperrt || richtig !== null

  const waehle = useCallback(
    (o: string) => {
      if (zu) return
      const ok = o === l.loesung
      setGewaehlt(o)
      setRichtig(ok)
      const s = ok ? undefined : stattForm(o, wort, bekannt)
      onAntwort(ok ? 'richtig' : 'falsch', satz.hil, wort.id, s?.text, false, undefined, s?.wort.id)
    },
    [zu, l, onAntwort, satz, wort, bekannt],
  )
  const aufgeben = useCallback(() => {
    if (zu) return
    setRichtig(false)
    onAntwort('falsch', satz.hil, wort.id, undefined, true)
  }, [zu, onAntwort, satz, wort])

  function pruefen(e: React.FormEvent) {
    e.preventDefault()
    if (zu || !eingabe.trim()) return
    // Steht das Wort gebeugt im Satz („magkaon“), zählt genau diese Form
    // Ein ähnliches Wort, das hier ebenso passt, ist auch richtig
    const ersatz = lueckenErsatz(satz, wort).find((e) => normal(e.text) === normal(eingabe))
    const p = ersatz
      ? {
          ergebnis: ersatzErgebnis(ersatz, satz),
          grund: andersRichtig(ersatz.wort.hil, wort.hil, ersatz.gruppe),
        }
      : pruefe(eingabe, { ...wort, hil: l.loesung }, 'de-hil', { synonyme: false })
    setGewaehlt(eingabe.trim())
    setRichtig(p.ergebnis !== 'falsch')
    const nurGrundform = p.ergebnis === 'falsch' && l.gebeugt && kern(eingabe) === kern(wort.hil)
    onAntwort(
      p.ergebnis,
      satz.hil,
      wort.id,
      nurGrundform
        ? tx(`Hier braucht das Wort eine Vorsilbe: ${l.loesung}`, `The word needs a prefix here: ${l.loesung}`)
        : p.grund,
      false,
      undefined,
      'anderes' in p ? p.anderes?.id : undefined,
    )
  }

  useEffect(() => {
    if (tippen) return
    const taste = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return aufgeben()
      const o = optionen[Number(e.key) - 1]
      if (o) waehle(o)
    }
    window.addEventListener('keydown', taste)
    return () => window.removeEventListener('keydown', taste)
  }, [tippen, optionen, waehle, aufgeben])

  const lueckenText = zu ? (gewaehlt ?? l.loesung) : eingabe
  return (
    <>
      <section className="aufgabe">
        <Vorgabe auftrag={tx('Übersetze:', 'Translate:')} satz={vorgabe(satz)} />
        <div className="arbeitsfeld">
        <p className="arbeitsfeld-titel">{tx('Welches Wort fehlt?', 'Which word is missing?')}</p>
        <p className="g-satz">
          {l.vor}
          {/* nach „Weiß ich nicht“ steht hier die Lösung, also grün */}
          <span className={`g-luecke ${richtig === null ? '' : richtig || gewaehlt === null ? 'richtig' : 'falsch'}`}>
            {lueckenText || '    '}
          </span>
          {l.nach}
        </p>
        </div>
      </section>
      {tippen ? (
        <form className="lektion-fuss" onSubmit={pruefen}>
          <input
            className="eingabe"
            autoFocus
            value={eingabe}
            readOnly={zu}
            aria-label={tx('Fehlendes Wort', 'Missing word')}
            onChange={(e) => setEingabe(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Escape') return
              e.preventDefault()
              aufgeben()
            }}
            placeholder={tx('Das fehlende Wort …', 'The missing word …')}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="done"
          />
          {!zu && (
            <button type="submit" className="haupt" disabled={!eingabe.trim()}>
              {tx('Prüfen', 'Check')}
            </button>
          )}
          {!zu && <WeissNicht onClick={aufgeben} />}
          <Kuerzel>{tx('Enter prüfen · Esc weiß ich nicht', 'Enter check · Esc don’t know')}</Kuerzel>
        </form>
      ) : (
        <div className="lektion-fuss">
          <div className="wahl-gitter">
            {optionen.map((o, i) => (
              <button
                key={o}
                className={`wahl hil ${richtig === null ? '' : o === l.loesung ? 'richtig' : o === gewaehlt ? 'falsch' : 'aus'}`}
                onClick={() => waehle(o)}
              >
                <span className="nummer">{i + 1}</span>
                {o}
              </button>
            ))}
          </div>
          {!zu && <WeissNicht onClick={aufgeben} />}
          <Kuerzel>{tx(`1–${optionen.length} wählen · Esc weiß ich nicht`, `1–${optionen.length} choose · Esc don’t know`)}</Kuerzel>
        </div>
      )}
    </>
  )
}

/** Ganzer Satz aus Wortbausteinen. */
export function SatzBauen({
  satz,
  bekannt,
  grammatik,
  gesperrt,
  onAntwort,
}: {
  satz: Satz
  bekannt: Set<string>
  grammatik: Set<string>
  gesperrt: boolean
  onAntwort: Antwort
}) {
  const steine = useMemo(
    () => bausteine(satz, bekannt, grammatik).map((text, id) => ({ id, text })),
    [satz, bekannt, grammatik],
  )
  const [gelegt, setGelegt] = useState<number[]>([])
  const [fertig, setFertig] = useState(false)
  const zu = gesperrt || fertig

  const pruefen = useCallback(() => {
    if (zu || !gelegt.length) return
    setFertig(true)
    const p = werteSatz(gelegt.map((id) => steine[id].text).join(' '), satz)
    // Bausteine kann man nicht falsch schreiben – „fast“ gibt es hier nicht
    onAntwort(
      p.ergebnis === 'richtig' ? 'richtig' : 'falsch',
      p.loesung,
      undefined,
      undefined,
      false,
      p.teile,
    )
  }, [zu, gelegt, steine, satz, onAntwort])
  const aufgeben = useCallback(() => {
    if (zu) return
    setFertig(true)
    onAntwort('falsch', satz.hil, undefined, undefined, true)
  }, [zu, onAntwort, satz])
  useEnter(pruefen)
  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return aufgeben()
      if (zu) return
      if (e.key === 'Backspace') return setGelegt((g) => g.slice(0, -1))
      const s = steine[Number(e.key) - 1]
      if (s) setGelegt((g) => (g.includes(s.id) ? g.filter((x) => x !== s.id) : [...g, s.id]))
    }
    window.addEventListener('keydown', taste)
    return () => window.removeEventListener('keydown', taste)
  }, [aufgeben, zu, steine])

  return (
    <>
      <section className="aufgabe satz-aufgabe">
        <Vorgabe auftrag={tx('Übersetze ins Hiligaynon:', 'Translate into Hiligaynon:')} satz={vorgabe(satz)} />
        <p className="arbeitsfeld-titel">{tx('Tippe die Wörter in der richtigen Reihenfolge an', 'Tap the words in the right order')}</p>
        <div className={`g-ablage ${gelegt.length ? '' : 'leer'}`}>
          {gelegt.map((id) => (
            <button
              key={id}
              className="g-stein"
              disabled={zu}
              onClick={() => setGelegt((g) => g.filter((x) => x !== id))}
            >
              {steine[id].text}
            </button>
          ))}
        </div>
        <div className="g-vorrat">
          {steine.map((b) => {
            const benutzt = gelegt.includes(b.id)
            return (
              <button
                key={b.id}
                className={`g-stein ${benutzt ? 'benutzt' : ''}`}
                disabled={benutzt || zu}
                onClick={() => setGelegt((g) => [...g, b.id])}
              >
                {b.text}
              </button>
            )
          })}
        </div>
      </section>
      {!zu && (
        <div className="lektion-fuss">
          <button className="haupt" disabled={!gelegt.length} onClick={pruefen}>
            {tx('Prüfen', 'Check')}
          </button>
          <WeissNicht onClick={aufgeben} />
          <Kuerzel>
            {tx(
              'Ziffern legen · Rücktaste zurück · Enter prüfen · Esc weiß ich nicht',
              'Digits place · Backspace undo · Enter check · Esc don’t know',
            )}
          </Kuerzel>
        </div>
      )}
    </>
  )
}

/** Ganzer Satz zum Eintippen. */
export function SatzTippen({
  satz,
  hoeren,
  gesperrt,
  onAntwort,
}: {
  hoeren?: () => void // schreiben, was man hört; wird gerufen, wenn der Ton nicht zu laden ist
  satz: Satz
  gesperrt: boolean
  onAntwort: Antwort
}) {
  const [eingabe, setEingabe] = useState('')
  const [fertig, setFertig] = useState(false)
  const zu = gesperrt || fertig
  const anzahlWoerter = zerlege(satz.hil).length

  function pruefen() {
    if (zu || !eingabe.trim()) return
    setFertig(true)
    const p = werteSatz(eingabe, satz, (k) => bekannteKerne.has(k))
    onAntwort(p.ergebnis, p.loesung, undefined, p.grund, false, p.teile)
  }
  const aufgeben = () => {
    if (zu) return
    setFertig(true)
    onAntwort('falsch', satz.hil, undefined, undefined, true)
  }
  return (
    <>
      <section className="aufgabe">
        {hoeren ? (
          <>
            <p className="frage">{tx('Schreib, was du hörst', 'Write what you hear')}</p>
            <HoerFeld ding={satz} text={vorgabe(satz)} offen={zu} onKaputt={hoeren} schalter={false} />
          </>
        ) : (
          <Vorgabe auftrag={tx('Übersetze ins Hiligaynon:', 'Translate into Hiligaynon:')} satz={vorgabe(satz)} />
        )}
        <p className="tipp-hinweis">
          {tx(`${anzahlWoerter} Wörter`, `${anzahlWoerter} words`)}
        </p>
      </section>
      <form
        className="lektion-fuss"
        onSubmit={(e) => {
          e.preventDefault()
          pruefen()
        }}
      >
        <textarea
          className="eingabe satz-eingabe"
          autoFocus
          rows={2}
          value={eingabe}
          readOnly={zu}
          aria-label={tx('Satz auf Hiligaynon', 'Sentence in Hiligaynon')}
          onChange={(e) => setEingabe(e.target.value.replace(/\n/g, ' '))}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !zu) {
              e.preventDefault()
              e.stopPropagation()
              pruefen()
            } else if (e.key === 'Escape') {
              e.preventDefault()
              aufgeben()
            }
          }}
          placeholder={tx('Auf Hiligaynon …', 'In Hiligaynon …')}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="done"
        />
        {!zu && (
          <button type="submit" className="haupt" disabled={!eingabe.trim()}>
            {tx('Prüfen', 'Check')}
          </button>
        )}
        {!zu && <WeissNicht onClick={aufgeben} />}
        <Kuerzel>{tx('Enter prüfen · Esc weiß ich nicht', 'Enter check · Esc don’t know')}</Kuerzel>
      </form>
    </>
  )
}
