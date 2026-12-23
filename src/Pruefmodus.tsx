// Prüfmodus für Muttersprachler, erreichbar über den Link …/?review (ohne Anmeldung, auf Englisch).
// Ergebnisse bleiben auf dem Gerät und werden als Datei verschickt; scripts/pruefung-einarbeiten.mjs liest sie ein.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { dateiSpeichern } from './backup'
import { Formatiert } from './Formatiert'
import {
  alsDatei,
  naechste,
  pruefStuecke,
  standLaden,
  standSpeichern,
  type Bewertung,
  type PruefArt,
  type PruefStand,
  type Urteil,
} from './pruefdaten'
import { linieVon } from './route'
import { Segmente } from './Schalter'

const URTEILE: { wert: Urteil; text: string; klein: string }[] = [
  { wert: 'gut', text: 'Yes, correct', klein: 'We say this today' },
  { wert: 'selten', text: 'Old or rare', klein: 'Correct, but we say it differently' },
  { wert: 'falsch', text: 'Wrong', klein: 'Meaning, spelling or grammar' },
  { wert: 'unsicher', text: 'Not sure', klein: 'Skip this one' },
]

// Bei ähnlichen Wörtern geht es um den Unterschied, nicht um ein einzelnes Wort
const URTEILE_VERGLEICH: typeof URTEILE = [
  { wert: 'gut', text: 'Yes, that’s right', klein: 'We use these words like this' },
  { wert: 'selten', text: 'We mostly say one', klein: 'Tell us which one' },
  { wert: 'falsch', text: 'Not quite', klein: 'The difference is another one' },
  { wert: 'unsicher', text: 'Not sure', klein: 'Skip this one' },
]
const urteileFuer = (art: PruefArt) => (art === 'vergleich' ? URTEILE_VERGLEICH : URTEILE)
const ARTEN: Record<PruefArt, string> = { vergleich: 'Similar words', satz: 'Sentences', wort: 'Words' }
const teilName = (art: PruefArt, stufe: number) =>
  art !== 'vergleich'
    ? `Level ${stufe} · ${linieVon(stufe).name}`
    : stufe === 1
      ? 'We are unsure – please help'
      : 'Backed by the dictionary'

export default function Pruefmodus() {
  const [stand, setStand] = useState<PruefStand>(standLaden)
  const [auswahl, setAuswahl] = useState<{ art: PruefArt; stufe: number } | null>(null)
  const [meldung, setMeldung] = useState('')

  const aendern = useCallback((neu: (s: PruefStand) => PruefStand) => {
    setStand((s) => {
      const n = neu(s)
      standSpeichern(n)
      return n
    })
  }, [])

  const fertig = Object.keys(stand.ergebnisse).length
  const stufen = useMemo(() => [...new Set(pruefStuecke.map((p) => p.stufe))].sort((a, b) => a - b), [])

  async function senden() {
    const r = await dateiSpeichern(
      JSON.stringify(alsDatei(stand), null, 1),
      `hiligaynon-review-${stand.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'anonymous'}.json`,
    )
    if (r === 'geteilt') setMeldung('Shared. Salamat gid!')
    if (r === 'heruntergeladen')
      setMeldung('Saved to your Downloads – please send this file to the person who gave you the link.')
  }

  if (auswahl)
    return (
      <Pruefen
        key={`${auswahl.art}${auswahl.stufe}`}
        {...auswahl}
        stand={stand}
        onUrteil={(id, b) =>
          aendern((s) => {
            const ergebnisse = { ...s.ergebnisse }
            if (b) ergebnisse[id] = b
            else delete ergebnisse[id]
            return { ...s, ergebnisse }
          })
        }
        onEnde={() => setAuswahl(null)}
      />
    )

  return (
    <main className="pruefmodus">
      <div className="leiste">
        <span />
        <span className="leiste-titel">Hiligaynon check</span>
        <span />
      </div>
      <header className="set-kopf">
        <h2>Do we really say it like this?</h2>
        <p>
          This app teaches everyday Hiligaynon. Most words come from books printed in 1971, so some may be outdated or
          wrong. You see one word or sentence at a time – just tap what fits. Stop whenever you like, your answers are
          kept on this device.
        </p>
      </header>
      <label className="pruef-name">
        Your name (optional)
        <input
          className="eingabe"
          value={stand.name}
          onChange={(e) => aendern((s) => ({ ...s, name: e.target.value }))}
          autoComplete="off"
        />
      </label>
      {(['vergleich', 'satz', 'wort'] as const).map((art) => (
        <section key={art} className="vk-gruppe">
          <h2 className="abschnitt">{ARTEN[art]}</h2>
          <div className="gruppe">
            {stufen.map((stufe) => {
              const alle = pruefStuecke.filter((p) => p.art === art && p.stufe === stufe)
              const erledigt = alle.filter((p) => stand.ergebnisse[p.id]).length
              if (!alle.length) return null
              return (
                <button key={stufe} className="zeile set-zeile" onClick={() => setAuswahl({ art, stufe })}>
                  <span className="zeile-text">
                    <strong>{teilName(art, stufe)}</strong>
                    <span className="set-balken">
                      <i className="b-sicher" style={{ width: `${(100 * erledigt) / alle.length}%` }} />
                    </span>
                  </span>
                  <span className="set-zahl">
                    {erledigt}/{alle.length}
                  </span>
                  <span className="pfeil">›</span>
                </button>
              )
            })}
          </div>
        </section>
      ))}
      <button className="haupt" disabled={!fertig} onClick={senden}>
        Send my {fertig || ''} {fertig === 1 ? 'answer' : 'answers'}
      </button>
      {meldung && <p className="meldung">{meldung}</p>}
      <p className="hinweis">
        “Send” creates a small file. Nothing is sent automatically, and nobody sees your answers before you share it.
      </p>
    </main>
  )
}

function Pruefen({
  art,
  stufe,
  stand,
  onUrteil,
  onEnde,
}: {
  art: PruefArt
  stufe: number
  stand: PruefStand
  onUrteil: (id: string, b: Bewertung | null) => void
  onEnde: () => void
}) {
  // Reihenfolge beim Öffnen festlegen, damit beim Antworten nichts springt
  const [liste] = useState(() => naechste(art, stufe, stand.ergebnisse, []))
  const [nr, setNr] = useState(0)
  const [urteil, setUrteil] = useState<Urteil | null>(null)
  const [besser, setBesser] = useState('')
  const p = liste[nr]

  const weiter = useCallback(
    (u: Urteil, text = '') => {
      onUrteil(p.id, { urteil: u, ...(text.trim() ? { besser: text.trim() } : {}) })
      setUrteil(null)
      setBesser('')
      setNr((n) => n + 1)
    },
    [onUrteil, p],
  )
  const waehle = useCallback(
    (u: Urteil) => {
      if (u === 'gut' || u === 'unsicher') weiter(u)
      else setUrteil(u)
    },
    [weiter],
  )
  const zurueck = () => {
    setUrteil(null)
    setBesser('')
    if (nr > 0) {
      onUrteil(liste[nr - 1].id, null)
      setNr(nr - 1)
    }
  }

  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      if (!p || urteil || e.target instanceof HTMLInputElement) return
      const u = urteileFuer(art)[Number(e.key) - 1]
      if (u) waehle(u.wert)
    }
    window.addEventListener('keydown', taste)
    return () => window.removeEventListener('keydown', taste)
  }, [art, p, urteil, waehle])

  return (
    <main className="lektion pruefen">
      <div className="lektion-kopf">
        <button className="schliessen" onClick={onEnde} aria-label="Back to overview">
          ✕
        </button>
        <div className="fortschritt-balken">
          <span style={{ width: `${(100 * nr) / Math.max(1, liste.length)}%` }} />
        </div>
        <span className="wh-zaehler">
          {nr}/{liste.length}
        </span>
      </div>
      <div className="lektion-zeile">
        <p className="lektion-titel">
          {ARTEN[art]} · {teilName(art, stufe)}
        </p>
        {nr > 0 && (
          <button className="modus-chip" onClick={zurueck}>
            ‹ Undo last
          </button>
        )}
      </div>
      {p ? (
        <>
          <section key={p.id} className="aufgabe">
            {p.woerter ? (
              <>
                <div className="pruef-paar">
                  {p.woerter.map((w) => (
                    <p key={w.hil}>
                      <b className="hil">{w.hil}</b>
                      <small>{w.en}</small>
                    </p>
                  ))}
                </div>
                <p>
                  <Formatiert text={p.en} />
                </p>
                <p className="pruef-frage">{p.frage}</p>
              </>
            ) : (
              <>
                <p className={`hil ${art === 'satz' ? 'g-satz' : 'gross'}`}>{p.hil}</p>
                <p className="mittel">{p.en}</p>
              </>
            )}
            {p.aehnlich && (
              <p className="pruef-aehnlich">
                {art === 'satz' ? 'Similar word – we also accept:' : 'Similar to:'} <b className="hil">{p.aehnlich}</b>
              </p>
            )}
            {p.beispiel && (
              <div className="beispiel">
                <p className="hil">{p.beispiel}</p>
                {p.beispielEn && <p className="en">{p.beispielEn}</p>}
              </div>
            )}
            <p className="pruef-quelle">{p.quelle || 'no source'}</p>
          </section>
          {urteil ? (
            <form
              className="lektion-fuss"
              onSubmit={(e) => {
                e.preventDefault()
                weiter(urteil, besser)
              }}
            >
              <Segmente
                werte={urteileFuer(art).slice(1, 3).map((u) => ({ wert: u.wert, text: u.text }))}
                aktiv={urteil}
                onWahl={setUrteil}
              />
              <input
                className="eingabe"
                autoFocus
                value={besser}
                onChange={(e) => setBesser(e.target.value)}
                placeholder={art === 'vergleich' ? 'What is the difference? (optional)' : 'We rather say … (optional)'}
                aria-label={art === 'vergleich' ? 'What is the difference?' : 'We rather say'}
                autoCapitalize="off"
                autoCorrect="off"
                autoComplete="off"
                spellCheck={false}
              />
              <button className="haupt" type="submit">
                Save and continue
              </button>
              <button className="neben" type="button" onClick={() => setUrteil(null)}>
                Back
              </button>
            </form>
          ) : (
            <div className="lektion-fuss">
              <div className="pruef-urteile">
                {urteileFuer(art).map((u) => (
                  <button key={u.wert} className={`pruef-urteil u-${u.wert}`} onClick={() => waehle(u.wert)}>
                    <strong>{u.text}</strong>
                    <small>{u.klein}</small>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <section className="spiel-ende">
          <p className="ende-gross">Salamat gid!</p>
          <p>Everything in this part is checked.</p>
          <button className="haupt" onClick={onEnde}>
            Back to overview
          </button>
        </section>
      )}
    </main>
  )
}
