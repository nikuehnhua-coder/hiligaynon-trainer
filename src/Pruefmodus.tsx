// Prüfmodus für Muttersprachler, erreichbar über den Link …/?review (ohne Anmeldung, auf Englisch).
// Ergebnisse bleiben auf dem Gerät und werden als Datei verschickt; scripts/pruefung-einarbeiten.mjs liest sie ein.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { aktualisierungPausieren } from './aktualisierung'
import { teilenOderLaden } from './backup'
import { alleAufnahmen, alsGesendetMerken, ausTonDatei, nochmalSenden, packen, sprechText, type Aufnahme, type Aufnahmen, type Sendung } from './sprechspeicher'
import { MeineAufnahmen, mikrofonAus, SprechReihe, sprechZahl, Sprechen } from './Einsprechen'
import { Formatiert } from './Formatiert'
import { alleGrammatik } from './grammatikDaten'
import {
  alsDatei,
  antwort,
  ausDatei,
  beantwortet,
  naechste,
  pruefStuecke,
  standLaden,
  standSpeichern,
  teil,
  ungesendet,
  type Auswahl,
  type Bewertung,
  type PruefArt,
  type PruefStand,
  type PruefStueck,
  type Urteil,
} from './pruefdaten'
import { LINIEN, linienDerStufe } from './linien'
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
// Erklärkarten der Grammatik: Stimmt die Regel?
const URTEILE_KARTE: typeof URTEILE = [
  { wert: 'gut', text: 'Yes, that’s right', klein: 'This is how it works' },
  { wert: 'selten', text: 'Only partly', klein: 'Something is missing or old' },
  { wert: 'falsch', text: 'Wrong', klein: 'It does not work like this' },
  { wert: 'unsicher', text: 'Not sure', klein: 'Skip this one' },
]
const urteileFuer = (p: PruefStueck) => (p.art === 'vergleich' ? URTEILE_VERGLEICH : p.grammatik?.karte ? URTEILE_KARTE : URTEILE)
const frageFuer = (p: PruefStueck) =>
  p.art === 'vergleich' ? 'What is the difference?' : p.grammatik?.karte ? 'What is different?' : 'We rather say …'
const ARTEN: Record<PruefArt, string> = { vergleich: 'Similar words', satz: 'Sentences', wort: 'Words', grammatik: 'Grammar lessons' }
const teilName = ({ art, stufe, halt }: Auswahl) => {
  if (art === 'grammatik') return alleGrammatik.find((g) => g.id === halt)?.titel.en ?? ''
  if (art === 'vergleich') return stufe === 1 ? 'We are unsure – please help' : 'Backed by the dictionary'
  return `Level ${stufe} · ${linienDerStufe(stufe).map((l) => LINIEN[l]?.nameEn ?? LINIEN[l]?.name ?? '').join(' and ')}`
}
// Browser in Messenger, Instagram und ähnlichen Apps: eigener Speicher, der leicht verloren geht, und Dateien verschicken klappt dort oft nicht
const inAndererApp = /FBAN|FBAV|FB_IAB|Messenger|Instagram|Line\/|MicroMessenger|TikTok|Viber|; wv\)/i.test(navigator.userAgent)

// Die Quellen stehen auf Deutsch in den Daten
const QUELLWOERTER: Record<string, string> = {
  Zusatzlektionen: 'Extra lessons', Zusatzlektion: 'Extra lesson', Zusatz: 'extra', Vokabelliste: 'word list', Lektionen: 'Lessons', Lektion: 'Lesson',
  Einheit: 'Unit', Anhang: 'Appendix', Abschnitt: 'Section', und: 'and', abgerufen: 'seen', als: 'as', Gegenwort: 'opposite', genannt: 'named', zu: 'of', 'S.': 'p.',
}
const englisch = (q: string) =>
  q.replace(/„[^“]*“|[A-Za-zäöüß]+\.?/g, (w) => QUELLWOERTER[w] ?? w).replace(/ ?\(CC BY[^)]*\)/g, '')

const anzahl = (n: number, was = 'answer') => `${n} ${was}${n === 1 ? '' : 's'}`
/** „3 answers and 12 recordings“; was es nicht gibt, fehlt */
const beides = (antworten: number, toene: number) =>
  [antworten && anzahl(antworten), toene && anzahl(toene, 'recording')].filter(Boolean).join(' and ')

export default function Pruefmodus() {
  const [stand, setStand] = useState<PruefStand>(standLaden)
  const [auswahl, setAuswahl] = useState<Auswahl | null>(null)
  const [meldung, setMeldung] = useState('')
  const [meldungUnten, setMeldungUnten] = useState('') // für die Knöpfe ganz unten: dort, wo man gerade ist
  const [voll, setVoll] = useState(false)
  const [aufnahmen, setAufnahmen] = useState<Aufnahmen>(new Map())
  const [sprechen, setSprechen] = useState<'wort' | 'satz' | 'meine' | null>(null)
  const bereit = useRef<Sendung | null>(null) // fertig gepackt, wartet nur noch auf einen Tipp
  const datei = useRef<HTMLInputElement>(null)

  // Vor jeder Änderung frisch lesen: Ist die Seite in zwei Tabs offen, überschreibt sonst einer die Antworten des anderen
  const aendern = useCallback((neu: (s: PruefStand) => PruefStand) => {
    const n = neu(standLaden())
    try {
      standSpeichern(n)
      setVoll(false)
    } catch {
      setVoll(true)
    }
    setStand(n)
  }, [])
  useEffect(() => {
    const andererTab = () => setStand(standLaden())
    window.addEventListener('storage', andererTab)
    // Bittet den Browser, die Antworten nicht von sich aus wegzuräumen
    navigator.storage?.persist?.().catch(() => {})
    alleAufnahmen().then(setAufnahmen, () => {}) // ohne diesen Speicher geht nur das Einsprechen nicht
    return () => window.removeEventListener('storage', andererTab)
  }, [])
  const onAufnahme = useCallback((id: string, a: Aufnahme | null) => {
    bereit.current = null
    // Gelöschtes, das schon verschickt war, bleibt als Vermerk stehen: nachlesen statt raten
    if (a) setAufnahmen((m) => new Map(m).set(id, a))
    else alleAufnahmen().then(setAufnahmen, () => {})
  }, [])
  const onUrteil = useCallback(
    (id: string, b: Bewertung | null) =>
      aendern((s) => {
        const ergebnisse = { ...s.ergebnisse }
        if (b) ergebnisse[id] = b
        else delete ergebnisse[id]
        return { ...s, ergebnisse }
      }),
    [aendern],
  )

  const fertig = Object.keys(stand.ergebnisse).length
  const offen = ungesendet(stand)
  const toene = useMemo(() => [...aufnahmen.values()], [aufnahmen])
  const tonOffen = toene.filter((a) => !a.gesendet).length
  const tonDa = toene.filter((a) => !a.geloescht).length
  const gruppen = useMemo(() => {
    const teile = (art: PruefArt): Auswahl[] =>
      art === 'grammatik'
        ? alleGrammatik.map((g) => ({ art, stufe: g.stufe, halt: g.id }))
        : [...new Set(pruefStuecke.filter((p) => p.art === art).map((p) => p.stufe))].sort((a, b) => a - b).map((stufe) => ({ art, stufe }))
    return (['vergleich', 'satz', 'wort', 'grammatik'] as const).map((art) => ({ art, teile: teile(art) }))
  }, [])

  async function senden() {
    const jetzt = new Date()
    const name = stand.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'anonymous'
    const zeit = `${jetzt.getFullYear()}-${String(jetzt.getMonth() + 1).padStart(2, '0')}-${String(jetzt.getDate()).padStart(2, '0')}-${String(jetzt.getHours()).padStart(2, '0')}${String(jetzt.getMinutes()).padStart(2, '0')}`
    let s = bereit.current
    if (!s) {
      setMeldung(tonOffen > 20 ? 'Preparing your file …' : '')
      s = await packen(standLaden(), `hiligaynon-review-${name}-${zeit}`)
    }
    const r = await teilenOderLaden(s.dateien, s.dateien[0].name, true)
    bereit.current = r === 'antippen' ? s : null
    if (r === 'antippen') return setMeldung('Your file is ready. Please tap “Send” once more.')
    if (r === 'abgebrochen') return setMeldung('')
    await alsGesendetMerken(s.ids)
    setAufnahmen(await alleAufnahmen().catch(() => new Map()))
    aendern((x) => ({ ...x, gesendet: jetzt.toISOString() }))
    const viele = s.dateien.length > 1
    setMeldung(
      (r === 'geteilt'
        ? `Shared${viele ? ` in ${s.dateien.length} files` : ''}. Salamat gid!`
        : `${viele ? `${s.dateien.length} files are` : 'The file is'} in your Downloads. Please send ${viele ? 'all of them' : 'it'} to the person who gave you the link – ${viele ? 'they are' : 'it is'} not sent yet.`) +
        (s.rest ? ` ${anzahl(s.rest, 'recording')} did not fit – please tap “Send” again for the rest.` : ''),
    )
  }
  async function kopieren() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(alsDatei(standLaden())))
      aendern((s) => ({ ...s, gesendet: new Date().toISOString() }))
      setMeldungUnten('Copied. Please paste it into a message to the person who gave you the link.')
    } catch {
      setMeldungUnten('Copying did not work in this browser.')
    }
  }
  async function zurueckholen(f: File | undefined) {
    if (!f) return
    try {
      const inhalt = await f.text()
      aendern((s) => ausDatei(inhalt, s))
      await ausTonDatei(inhalt)
      setAufnahmen(await alleAufnahmen())
      setMeldungUnten('Your answers are back.')
    } catch {
      setMeldungUnten('This is not a file from this page.')
    }
  }

  const warnung = voll && (
    <p className="pruef-warnung" role="alert">
      This browser cannot save your answers. Please leave private mode, or open the link in another browser.
    </p>
  )

  if (auswahl)
    return (
      <>
        {warnung}
        <Pruefen
          key={`${auswahl.art}${auswahl.stufe}${auswahl.halt}`}
          wahl={auswahl}
          stand={stand}
          onUrteil={onUrteil}
          aufnahmen={aufnahmen}
          onAufnahme={onAufnahme}
          onEnde={() => {
            mikrofonAus()
            setMeldung('')
            setMeldungUnten('')
            setAuswahl(null)
            window.scrollTo(0, 0)
          }}
        />
      </>
    )

  if (sprechen) {
    const zurueck = () => {
      setMeldung('')
      setMeldungUnten('')
      setSprechen(null)
      window.scrollTo(0, 0)
    }
    return sprechen === 'meine' ? (
      <MeineAufnahmen aufnahmen={aufnahmen} onAufnahme={onAufnahme} onAlleWeg={() => alleAufnahmen().then(setAufnahmen)} onEnde={zurueck} />
    ) : (
      <SprechReihe art={sprechen} stand={stand} aufnahmen={aufnahmen} onAufnahme={onAufnahme} onEnde={zurueck} />
    )
  }

  const sendeknopf = (
    <button className="haupt" disabled={!fertig && !tonOffen} onClick={senden}>
      Send my {beides(fertig, tonOffen) || 'answers'}
    </button>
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
          This app teaches everyday Hiligaynon. Most of it comes from books printed in 1971, so some may be outdated or
          wrong. You see one thing at a time – just tap what fits. Stop whenever you like.
        </p>
      </header>
      {warnung}
      {inAndererApp && (
        <p className="pruef-warnung" role="alert">
          You opened this inside another app (like Messenger). Your answers can get lost here, and recording does not work.
          {fertig > 0 && ' You already have answers here: send them first, then load that file in the other browser (button at the bottom).'}
        </p>
      )}
      {inAndererApp && <AndererBrowser />}
      <section className="pruef-regeln">
        <h3>Two things, please</h3>
        <ol>
          <li>
            <b>Send your answers after every session</b> with the button “Send my answers”. Each file has all your answers so far.
          </li>
          <li>
            <b>Always use the same device and the same browser.</b> Your answers are only saved there.
          </li>
        </ol>
        {offen + tonOffen > 0 && (
          <>
            <p className="pruef-offen">{beides(offen, tonOffen)} not sent yet</p>
            {sendeknopf}
          </>
        )}
        {meldung && (
          <p className="meldung" role="status">
            {meldung}
          </p>
        )}
      </section>
      <label className="pruef-name">
        Your name (optional)
        <input
          className="eingabe"
          value={stand.name}
          onChange={(e) => {
            const name = e.target.value
            aendern((s) => ({ ...s, name }))
          }}
          autoComplete="off"
        />
      </label>
      {!inAndererApp && (
        <section className="vk-gruppe">
          <h2 className="abschnitt">Lend us your voice</h2>
          <div className="gruppe">
            {(['wort', 'satz'] as const).map((art) => {
              const z = sprechZahl(art, stand, aufnahmen)
              return (
                <button key={art} className="zeile set-zeile" onClick={() => setSprechen(art)}>
                  <span className="zeile-text">
                    <strong>{art === 'wort' ? 'Record words' : 'Record sentences'}</strong>
                    <small>One after the other – beginner words first</small>
                    <span className="set-balken">
                      <i className="b-sicher" style={{ width: `${(100 * z.fertig) / z.alle}%` }} />
                    </span>
                  </span>
                  <span className="set-zahl">
                    {z.fertig}/{z.alle}
                  </span>
                  <span className="pfeil">›</span>
                </button>
              )
            })}
            {tonDa > 0 && (
              <button className="zeile set-zeile" onClick={() => setSprechen('meine')}>
                <span className="zeile-text">
                  <strong>My recordings</strong>
                  <small>Listen or delete</small>
                </span>
                <span className="set-zahl">{tonDa}</span>
                <span className="pfeil">›</span>
              </button>
            )}
          </div>
        </section>
      )}
      {gruppen.map(({ art, teile }) => (
        <section key={art} className="vk-gruppe">
          <h2 className="abschnitt">{ARTEN[art]}</h2>
          <div className="gruppe">
            {teile.map((wahl) => {
              const alle = teil(wahl, stand.ergebnisse)
              const erledigt = alle.filter((p) => beantwortet(p, stand.ergebnisse[p.id])).length
              if (!alle.length) return null
              return (
                <button key={`${wahl.stufe}${wahl.halt}`} className="zeile set-zeile" onClick={() => setAuswahl(wahl)}>
                  <span className="zeile-text">
                    <strong>{teilName(wahl)}</strong>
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
      {offen + tonOffen === 0 && sendeknopf}
      <p className="hinweis">
        “Send” creates a file with your answers and new recordings (several files if there are many recordings). Nothing is sent
        automatically, and nobody sees or hears anything before you share it.
      </p>
      <div className="pruef-notfall">
        <button className="neben" disabled={!fertig} onClick={kopieren}>
          Sending does not work? Copy as text
        </button>
        <button className="neben" onClick={() => datei.current?.click()}>
          Answers gone? Load your last file
        </button>
        {toene.some((a) => a.gesendet) && (
          <button
            className="neben"
            onClick={async () => {
              await nochmalSenden()
              setAufnahmen(await alleAufnahmen())
              setMeldung('All recordings will be in your next file again.')
              window.scrollTo(0, 0)
            }}
          >
            A file got lost? Send all recordings again
          </button>
        )}
        {meldungUnten && (
          <p className="meldung" role="status">
            {meldungUnten}
          </p>
        )}
        <input
          ref={datei}
          type="file"
          accept=".txt,.json,text/plain,application/json"
          hidden
          onChange={(e) => {
            zurueckholen(e.target.files?.[0])
            e.target.value = ''
          }}
        />
      </div>
    </main>
  )
}

/** Wie man aus Messenger, Instagram usw. herauskommt */
function AndererBrowser() {
  const [kopiert, setKopiert] = useState(false)
  const link = `${location.origin}${location.pathname}?review`
  return (
    <section className="pruef-regeln">
      <h3>How to open it in Safari or Chrome</h3>
      <ol>
        <li>
          Tap the <b>⋯</b> or <b>⋮</b> menu in the corner of this screen.
        </li>
        <li>
          Choose <b>Open in browser</b> (or “Open in Safari” / “Open in Chrome”).
        </li>
      </ol>
      <p>No such menu? Copy the link and paste it into Safari or Chrome:</p>
      <button className="haupt" onClick={() => navigator.clipboard?.writeText(link).then(() => setKopiert(true), () => {})}>
        {kopiert ? 'Copied' : 'Copy the link'}
      </button>
      <p className="pruef-link">{link}</p>
    </section>
  )
}

function Pruefen({
  wahl,
  stand,
  onUrteil,
  aufnahmen,
  onAufnahme,
  onEnde,
}: {
  aufnahmen: Aufnahmen
  onAufnahme: (id: string, a: Aufnahme | null) => void
  wahl: Auswahl
  stand: PruefStand
  onUrteil: (id: string, b: Bewertung | null) => void
  onEnde: () => void
}) {
  // Reihenfolge beim Öffnen festlegen, damit beim Antworten nichts springt
  const [liste] = useState(() => naechste(wahl, stand.ergebnisse))
  const [nr, setNr] = useState(0)
  const [urteil, setUrteil] = useState<Urteil | null>(null)
  const [besser, setBesser] = useState('')
  const vorher = useRef<Bewertung | null>(null) // was vor dem Ändern gespeichert war
  const p = liste[nr]
  const bisher = p && stand.ergebnisse[p.id]

  // Kein Neuladen durch ein Update, solange jemand antwortet
  useEffect(() => {
    aktualisierungPausieren(true)
    return () => aktualisierungPausieren(false)
  }, [])

  const zeigen = (n: number) => {
    const b = liste[n] && stand.ergebnisse[liste[n].id]
    const korrektur = b && beantwortet(liste[n], b) && (b.urteil === 'falsch' || b.urteil === 'selten')
    vorher.current = b ?? null
    setUrteil(korrektur ? b.urteil : null)
    setBesser(korrektur ? (b.besser ?? '') : '')
    setNr(n)
  }
  // Jede Antwort wird sofort gespeichert, auch eine erst halb getippte Korrektur
  const speichern = (u: Urteil, text = '') => onUrteil(p.id, antwort(p, u, text))
  const waehle = (u: Urteil) => {
    vorher.current = bisher ?? null
    speichern(u)
    if (u === 'gut' || u === 'unsicher') zeigen(nr + 1)
    else setUrteil(u)
  }
  const abbrechen = () => {
    onUrteil(p.id, vorher.current) // eine frühere Antwort kommt zurück, statt zu verschwinden
    setUrteil(null)
    setBesser('')
  }

  const taste = useRef<(e: KeyboardEvent) => void>(() => {})
  useEffect(() => {
    taste.current = (e) => {
      if (!p || urteil || e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey || e.altKey) return
      const u = urteileFuer(p)[Number(e.key) - 1]
      if (u) waehle(u.wert)
    }
  })
  useEffect(() => {
    const f = (e: KeyboardEvent) => taste.current(e)
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [])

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
          {wahl.art === 'grammatik' ? '' : `${ARTEN[wahl.art]} · `}
          {teilName(wahl)}
        </p>
        {nr > 0 && (
          <button className="modus-chip" onClick={() => zeigen(nr - 1)}>
            ‹ Previous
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
            ) : p.grammatik ? (
              <GrammatikStueckAnsicht p={p} />
            ) : (
              <>
                <p className={`hil ${p.art === 'satz' ? 'g-satz' : 'gross'}`}>{p.hil}</p>
                <p className="mittel">{p.en}</p>
              </>
            )}
            {p.aehnlich && (
              <p className="pruef-aehnlich">
                {p.art === 'satz' ? 'Similar word – we also accept:' : 'Similar to:'} <b className="hil">{p.aehnlich}</b>
              </p>
            )}
            {p.stattdessen && (
              <p className="pruef-aehnlich">
                We tell learners that people usually say: <b className="hil">{p.stattdessen}</b>
              </p>
            )}
            {p.beispiel && (
              <div className="beispiel">
                <p className="hil">{p.beispiel}</p>
                {p.beispielEn && <p className="en">{p.beispielEn}</p>}
              </div>
            )}
            <p className="pruef-quelle">{englisch(p.quelle) || 'no source'}</p>
          </section>
          {(p.art === 'wort' || p.art === 'satz') && !inAndererApp && (
            <Sprechen key={`ton-${p.id}`} p={p} text={sprechText(p, stand)} aufnahmen={aufnahmen} onAufnahme={onAufnahme} />
          )}
          {urteil ? (
            <form
              className="lektion-fuss"
              onSubmit={(e) => {
                e.preventDefault()
                zeigen(nr + 1)
              }}
            >
              <Segmente
                werte={urteileFuer(p).slice(1, 3).map((u) => ({ wert: u.wert, text: u.text }))}
                aktiv={urteil}
                onWahl={(u) => {
                  setUrteil(u)
                  speichern(u, besser)
                }}
              />
              <input
                className="eingabe"
                autoFocus
                value={besser}
                onChange={(e) => {
                  setBesser(e.target.value)
                  speichern(urteil, e.target.value)
                }}
                placeholder={`${frageFuer(p)} (optional)`}
                aria-label={frageFuer(p)}
                autoCapitalize="off"
                autoCorrect="off"
                autoComplete="off"
                spellCheck={false}
              />
              <button className="haupt" type="submit">
                Save and continue
              </button>
              <button className="neben" type="button" onClick={abbrechen}>
                Back
              </button>
            </form>
          ) : (
            <div className="lektion-fuss">
              <div className="pruef-urteile">
                {urteileFuer(p).map((u) => (
                  <button
                    key={u.wert}
                    className={`pruef-urteil u-${u.wert}${bisher && beantwortet(p, bisher) && bisher.urteil === u.wert ? ' gewaehlt' : ''}`} onClick={() => waehle(u.wert)}>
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
          <p>Everything in this part is checked. Please don’t forget to send your answers.</p>
          <button className="haupt" onClick={onEnde}>
            Back to overview
          </button>
        </section>
      )}
    </main>
  )
}

function GrammatikStueckAnsicht({ p }: { p: PruefStueck }) {
  const g = p.grammatik!
  if (g.karte)
    return (
      <div className="pruef-karte">
        <h2>{g.hil}</h2>
        <p>
          <Formatiert text={g.karte.text} />
        </p>
        {g.karte.tabelle.length > 0 && (
          <dl>
            {g.karte.tabelle.map(([hil, en]) => (
              <div key={hil + en}>
                <dt className="hil">{hil}</dt>
                <dd>{en}</dd>
              </div>
            ))}
          </dl>
        )}
        {g.karte.beispiele.map((b) => (
          <div key={b.hil} className="beispiel">
            <p className="hil">{b.hil}</p>
            <p className="en">{b.en}</p>
          </div>
        ))}
        {g.karte.tipp && (
          <p className="pruef-aehnlich">
            <Formatiert text={g.karte.tipp} />
          </p>
        )}
        <p className="pruef-frage">Is this explanation right?</p>
      </div>
    )
  return (
    <>
      <p className="pruef-quelle">{g.frage ? 'Exercise' : g.zu ? `Example for “${g.zu}”` : 'Sentence from an exercise'}</p>
      {g.frage ? (
        <>
          <p className="mittel">
            <Formatiert text={g.frage} />
          </p>
          <p className="hil g-satz">{g.hil}</p>
        </>
      ) : (
        <>
          <p className="hil g-satz">{g.hil}</p>
          <p className="mittel">{g.en}</p>
        </>
      )}
      {g.hinweise.map((h) => (
        <p key={h} className="pruef-aehnlich">
          <Formatiert text={h} />
        </p>
      ))}
    </>
  )
}
