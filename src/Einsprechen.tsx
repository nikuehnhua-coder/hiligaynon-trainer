// Einsprechen im Prüfmodus: Aufnahmeknopf an jedem Wort und Satz, viele hintereinander („Record words“), eigene Aufnahmen anhören und löschen.
// Speicher, Reihenfolge und Dateien: sprechspeicher.ts. Zuschneiden: ton.ts. Bewertet wird nichts, das macht sie beim Anhören selbst.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import eingearbeitet from '../data/aufnahmen/stand.json'
import { aktualisierungPausieren } from './aktualisierung'
import {
  alleAufnahmen,
  alleLoeschen,
  behalten,
  einverstanden,
  inLinie1,
  lage,
  loeschen,
  sprechListe,
  sprechText,
  tonHolen,
  zustimmen,
  type Aufnahme,
  type Aufnahmen,
  type Eingearbeitet,
} from './sprechspeicher'
import { audioKontext } from './klang'
import type { PruefStand, PruefStueck } from './pruefdaten'
import { findeSchnitt, zuschneiden } from './ton'

const app = eingearbeitet as Eingearbeitet

const KEIN_TON = 'No sound came in at all. Is the microphone covered or switched off?'

// ---------- Mikrofon ----------

let strom: MediaStream | null = null
let ruhe = 0
export function mikrofonAus() {
  window.clearTimeout(ruhe)
  strom?.getTracks().forEach((t) => t.stop())
  strom = null
}
/** Bleibt zwischen zwei Aufnahmen kurz an, damit der Anfang des nächsten Worts nicht fehlt */
async function mikrofon(): Promise<MediaStream> {
  window.clearTimeout(ruhe)
  if (!strom?.getAudioTracks().some((t) => t.readyState === 'live' && !t.muted)) {
    mikrofonAus()
    // Ohne Echo-Filter: Der macht auf dem iPhone die Wiedergabe leise und verschluckt Wortanfänge
    strom = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } })
  }
  return strom!
}
const gleichAus = () => {
  window.clearTimeout(ruhe)
  ruhe = window.setTimeout(mikrofonAus, 40_000)
}
const kannAufnehmen = () => !!navigator.mediaDevices?.getUserMedia && 'MediaRecorder' in window
const FORMATE = ['audio/webm;codecs=opus', 'audio/mp4']
const format = () => {
  const l = navigator.vendor.startsWith('Apple') ? [...FORMATE].reverse() : FORMATE
  return l.find((f) => MediaRecorder.isTypeSupported(f))
}

let laufend: AudioBufferSourceNode | null = null
const still = () => {
  try {
    laufend?.stop()
  } catch {
    /* schon zu Ende */
  }
}
async function abspielen(id: string) {
  const [c, daten] = [audioKontext(true), await tonHolen(id)]
  if (!c || !daten) return
  const roh = await c.decodeAudioData(daten.slice(0))
  const x = roh.getChannelData(0)
  // Zu hören ist die Fassung der App: gleich geschnitten, gleich laut
  const schnitt = (await alleAufnahmen()).get(id)?.schnitt ?? findeSchnitt(x, roh.sampleRate)
  let puffer = roh
  if (schnitt) {
    const y = zuschneiden(x, roh.sampleRate, schnitt)
    puffer = c.createBuffer(1, y.length, roh.sampleRate)
    puffer.getChannelData(0).set(y)
  }
  still()
  laufend = c.createBufferSource()
  laufend.buffer = puffer
  laufend.connect(c.destination)
  laufend.start()
  await new Promise<void>((ja) => (laufend!.onended = () => ja()))
}

interface Lauf {
  stopp: () => void
  verwerfen: () => void
}
type Ergebnis = { aufnahme: Aufnahme; daten: ArrayBuffer; /** Es kam überhaupt kein Ton an */ stumm?: true }

/** Nimmt genau ein Wort auf. Wozu es gehört, steht vor dem ersten Ton fest. */
async function aufnehmen(id: string, text: string, pegel: (p: number) => void, fertig: (e: Ergebnis | null) => void): Promise<Lauf> {
  const s = await mikrofon()
  const typ = format()
  const r = new MediaRecorder(s, { ...(typ ? { mimeType: typ } : {}), audioBitsPerSecond: 64_000 })
  const stuecke: Blob[] = []
  let [verworfen, bild, haltTimer] = [false, 0, 0]
  r.ondataavailable = (e) => void (e.data.size && stuecke.push(e.data))

  const c = audioKontext(true)
  const quelle = c?.createMediaStreamSource(s)
  const messer = c?.createAnalyser()
  if (quelle && messer) {
    messer.fftSize = 1024
    quelle.connect(messer)
    const werte = new Float32Array(messer.fftSize)
    const messen = () => {
      messer.getFloatTimeDomainData(werte)
      const laut = Math.sqrt(werte.reduce((a, v) => a + v * v, 0) / werte.length)
      pegel(Math.max(0, Math.min(1, (20 * Math.log10(laut + 1e-5) + 55) / 45)))
      bild = requestAnimationFrame(messen)
    }
    messen()
  }
  const aufraeumen = () => {
    cancelAnimationFrame(bild)
    window.clearTimeout(haltTimer)
    quelle?.disconnect()
    document.removeEventListener('visibilitychange', weg)
    gleichAus()
  }
  const stopp = () => {
    window.clearTimeout(haltTimer)
    // Ein Hauch länger, sonst fehlt der letzte Laut
    haltTimer = window.setTimeout(() => r.state !== 'inactive' && r.stop(), 180)
  }
  const verwerfen = () => {
    verworfen = true
    if (r.state !== 'inactive') r.stop()
  }
  // Anruf oder App-Wechsel: Das Mikrofon verstummt, eine halbe Aufnahme nützt niemandem
  const weg = () => document.hidden && verwerfen()

  r.onstop = async () => {
    aufraeumen()
    if (document.hidden) mikrofonAus()
    if (verworfen || !stuecke.length) return fertig(null)
    const blob = new Blob(stuecke, { type: r.mimeType })
    const daten = await blob.arrayBuffer()
    const a: Aufnahme = { id, text, am: new Date().toISOString(), dauer: 0, typ: r.mimeType || typ || '' }
    let stumm = false
    try {
      const ton = await audioKontext(true)!.decodeAudioData(daten.slice(0))
      const schnitt = findeSchnitt(ton.getChannelData(0), ton.sampleRate)
      a.dauer = Math.round(ton.duration * 100) / 100
      if (schnitt) a.schnitt = schnitt
      else stumm = true
    } catch {
      /* Der Browser kann seine eigene Aufnahme nicht lesen: behalten, geschnitten wird dann beim Einarbeiten */
    }
    fertig({ aufnahme: a, daten, ...(stumm ? { stumm } : {}) })
  }
  still()
  await new Promise<void>((ja, nein) => {
    r.onstart = () => ja()
    r.onerror = () => nein(new Error('MediaRecorder'))
    r.start()
  })
  document.addEventListener('visibilitychange', weg)
  haltTimer = window.setTimeout(stopp, Math.min(25_000, 5_000 + 250 * text.length))
  return { stopp, verwerfen }
}

const fehlertext = (e: unknown) =>
  ['NotAllowedError', 'SecurityError'].includes((e as Error)?.name)
    ? 'The microphone is blocked. Please allow it for this page in your browser settings, then try again.'
    : (e as Error)?.name === 'NotFoundError'
      ? 'We found no microphone on this device.'
      : (e as Error)?.name === 'QuotaExceededError'
        ? 'Your device has no space left. Please send your recordings and free some space.'
        : 'Recording did not work. Please try again.'

// ---------- Zustimmung ----------

function Zustimmung({ onJa, onNein }: { onJa: () => void; onNein: () => void }) {
  // Am Seitenrand statt im Knopf, sonst erbt das Blatt dessen Schrift
  return createPortal(
    <div className="blatt-hintergrund nachfrage" onClick={onNein}>
      <div className="blatt sprech-zustimmung" role="dialog" aria-modal="true" aria-label="Your voice" onClick={(e) => e.stopPropagation()}>
        <div className="blatt-griff" />
        <h2>Before you record</h2>
        <ul>
          <li>
            <b>Your voice will be heard in the app.</b> Learners tap a word and hear you.
          </li>
          <li>
            <b>The app and its project files are public on the internet.</b> Anyone can open them and listen. Your name is never shown there.
          </li>
          <li>
            <b>You can delete every recording</b> here, also later. Then send your file again, and it is removed from the app too.
          </li>
          <li>Recording is voluntary. You can check words without it.</li>
        </ul>
        <button className="haupt" onClick={onJa}>
          I agree, let’s record
        </button>
        <button className="haupt zweit" onClick={onNein}>
          Not now
        </button>
      </div>
    </div>,
    document.body,
  )
}

// ---------- Ein Wort oder Satz ----------

const Mikrofon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
    <path d="M5.8 11.5a6.2 6.2 0 0 0 12.4 0M12 17.7V21M8.8 21h6.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

type Zustand = 'ruhe' | 'startet' | 'laeuft' | 'prueft'

export function Sprechen({
  p,
  text,
  aufnahmen,
  onAufnahme,
  gross = false,
  sofort = false,
  onWeiter,
}: {
  p: PruefStueck
  text: string | undefined
  aufnahmen: Aufnahmen
  onAufnahme: (id: string, a: Aufnahme | null) => void
  gross?: boolean // Bereich „Record words“
  sofort?: boolean // gleich loslegen: das nächste Wort der Reihe
  onWeiter?: () => void
}) {
  const [zustand, setZustand] = useState<Zustand>('ruhe')
  const [fehler, setFehler] = useState('')
  const [fragen, setFragen] = useState(false)
  const [spielt, setSpielt] = useState(false)
  const lauf = useRef<Lauf | null>(null)
  const da = useRef(true)
  const knopf = useRef<HTMLButtonElement>(null)
  const a = aufnahmen.get(p.id)
  const wie = lage(p, text, a, app)
  const eigene = !!a && !a.geloescht

  const speichern = useCallback(
    async (e: Ergebnis) => {
      try {
        await behalten(e.aufnahme, e.daten)
        onAufnahme(e.aufnahme.id, e.aufnahme)
      } catch (f) {
        setFehler(fehlertext(f))
      }
    },
    [onAufnahme],
  )

  const start = useCallback(async () => {
    if (!text) return
    setFehler('')
    if (!kannAufnehmen()) return setFehler('This browser cannot record. Please open the link in Safari or Chrome.')
    if (!(await einverstanden())) return setFragen(true)
    setZustand('startet')
    try {
      const l = await aufnehmen(
        p.id,
        text,
        (wert) => knopf.current?.style.setProperty('--pegel', String(wert)),
        async (e) => {
          lauf.current = null
          if (!e) setFehler('The recording was interrupted. Please try again.')
          else if (e.stumm) setFehler(KEIN_TON)
          else await speichern(e)
          setZustand('ruhe')
        },
      )
      if (!da.current) return l.verwerfen()
      lauf.current = l
      setZustand('laeuft')
    } catch (e) {
      if (!da.current) return
      setZustand('ruhe')
      setFehler(fehlertext(e))
    }
  }, [p.id, text, speichern])

  const stopp = () => {
    setZustand('prueft')
    lauf.current?.stopp()
  }

  // Weiter, während noch aufgenommen wird: Aufnahme zu Ende bringen, sie gehört weiter zu diesem Wort
  useEffect(() => {
    da.current = true
    return () => {
      da.current = false
      lauf.current?.stopp()
    }
  }, [])
  const schonGestartet = useRef(false)
  useEffect(() => {
    if (!sofort || schonGestartet.current) return
    schonGestartet.current = true
    start()
  }, [sofort, start])

  const hoeren = async () => {
    setSpielt(true)
    await abspielen(p.id).catch(() => setFehler('Playing did not work.'))
    setSpielt(false)
  }

  const laeuft = zustand === 'laeuft'
  const hinweis = fehler
    ? fehler
    : zustand === 'startet'
        ? 'One moment …'
        : laeuft
          ? 'Speak now, then tap again'
          : zustand === 'prueft'
            ? 'Saving …'
            : !text
              ? 'Type how you say it, then you can record it'
              : wie === 'nochmal'
                ? 'The last recording did not work out. Please say it again.'
                : wie === 'neuer-text'
                  ? `Please say your version: “${text}”`
                  : eigene
                    ? 'Recorded. Listen: this is how it will sound in the app.'
                    : wie === 'fertig'
                      ? 'Already recorded and in the app'
                      : gross
                        ? 'Tap, speak, tap again'
                        : 'Say it, if you like (optional)'

  return (
    <div className={`sprechen ${gross ? 'gross' : ''} ${laeuft ? 'laeuft' : ''} ${fehler ? 'mit-hinweis' : ''}`}>
      <button
        ref={knopf}
        type="button"
        className="sprech-knopf"
        disabled={!text || zustand === 'startet' || zustand === 'prueft'}
        aria-label={laeuft ? 'Stop recording' : eigene ? 'Record again' : 'Record'}
        onClick={laeuft ? stopp : start}
      >
        {laeuft ? <span className="sprech-halt" /> : <Mikrofon />}
      </button>
      <p className="sprech-hinweis" role="status">
        {hinweis}
      </p>
      {zustand === 'ruhe' && (
        <span className="sprech-taten">
          {eigene && (
            <>
              <button type="button" className="modus-chip" disabled={spielt} onClick={hoeren}>
                {spielt ? 'Playing …' : 'Listen'}
              </button>
              <button type="button" className="modus-chip" onClick={start}>
                Record again
              </button>
              {!gross && (
                <button
                  type="button"
                  className="modus-chip"
                  onClick={async () => {
                    still()
                    await loeschen(p.id)
                    onAufnahme(p.id, null)
                  }}
                >
                  Delete
                </button>
              )}
            </>
          )}
        </span>
      )}
      {onWeiter && (
        <button type="button" className={`haupt ${eigene ? '' : 'zweit'}`} disabled={zustand !== 'ruhe'} onClick={onWeiter}>
          {eigene ? 'Next' : 'Skip'}
        </button>
      )}
      {fragen && (
        <Zustimmung
          onNein={() => setFragen(false)}
          onJa={async () => {
            await zustimmen()
            setFragen(false)
            start()
          }}
        />
      )}
    </div>
  )
}

// ---------- Viele hintereinander ----------

export const offeneListe = (art: 'wort' | 'satz', stand: PruefStand, aufnahmen: Aufnahmen) =>
  sprechListe(art).flatMap((p) => {
    const text = sprechText(p, stand)
    return text && lage(p, text, aufnahmen.get(p.id), app) !== 'fertig' ? [{ p, text }] : []
  })

/** Wie viel ist eingesprochen? Zählt auch, was schon in der App ist. */
export function sprechZahl(art: 'wort' | 'satz', stand: PruefStand, aufnahmen: Aufnahmen) {
  const alle = sprechListe(art).filter((p) => sprechText(p, stand))
  return { alle: alle.length, fertig: alle.filter((p) => lage(p, sprechText(p, stand), aufnahmen.get(p.id), app) === 'fertig').length }
}

export function SprechReihe({
  art,
  stand,
  aufnahmen,
  onAufnahme,
  onEnde,
}: {
  art: 'wort' | 'satz'
  stand: PruefStand
  aufnahmen: Aufnahmen
  onAufnahme: (id: string, a: Aufnahme | null) => void
  onEnde: () => void
}) {
  // Beim Öffnen festlegen, damit beim Aufnehmen nichts springt
  const [liste] = useState(() => offeneListe(art, stand, aufnahmen))
  const [nr, setNr] = useState(0)
  const [fluss, setFluss] = useState(false) // nach der ersten Aufnahme geht es beim nächsten Wort gleich los
  const jetzt = liste[nr]
  const geschafft = useMemo(() => liste.filter(({ p }) => aufnahmen.has(p.id) && !aufnahmen.get(p.id)!.geloescht).length, [liste, aufnahmen])
  const linie1 = useMemo(() => liste.filter(({ p }) => inLinie1(p)).length, [liste])

  useEffect(() => {
    aktualisierungPausieren(true)
    return () => {
      aktualisierungPausieren(false)
      mikrofonAus()
    }
  }, [])

  return (
    <main className="lektion pruefen sprech-reihe">
      <div className="lektion-kopf">
        <button className="schliessen" onClick={onEnde} aria-label="Back to overview">
          ✕
        </button>
        <div className="fortschritt-balken">
          <span style={{ width: `${(100 * nr) / Math.max(1, liste.length)}%` }} />
        </div>
        <span className="wh-zaehler">{geschafft} recorded</span>
      </div>
      <div className="lektion-zeile">
        <p className="lektion-titel">
          {art === 'wort' ? 'Record words' : 'Record sentences'}
          {jetzt && ` · ${nr < linie1 ? `Level 1, ${linie1 - nr} left` : `${liste.length - nr} left`}`}
        </p>
        {nr > 0 && (
          <button
            className="modus-chip"
            onClick={() => {
              setFluss(false)
              setNr(nr - 1)
            }}
          >
            ‹ Previous
          </button>
        )}
      </div>
      {jetzt ? (
        <>
          <section className="aufgabe">
            <p className={`hil ${art === 'satz' ? 'g-satz' : 'gross'}`}>{jetzt.text}</p>
            <p className="mittel">{jetzt.p.en}</p>
            {jetzt.text !== jetzt.p.hil && <p className="pruef-aehnlich">This is how you said people say it.</p>}
          </section>
          <div className="lektion-fuss">
            <Sprechen
              key={jetzt.p.id}
              p={jetzt.p}
              text={jetzt.text}
              aufnahmen={aufnahmen}
              onAufnahme={(id, a) => {
                if (a) setFluss(true)
                onAufnahme(id, a)
              }}
              gross
              sofort={fluss && !aufnahmen.has(jetzt.p.id)}
              onWeiter={() => setNr(nr + 1)}
            />
          </div>
        </>
      ) : (
        <section className="spiel-ende">
          <p className="ende-gross">Salamat gid!</p>
          <p>{liste.length ? 'That was the last one. Please don’t forget to send your file.' : 'Everything is recorded already.'}</p>
          <button className="haupt" onClick={onEnde}>
            Back to overview
          </button>
        </section>
      )}
    </main>
  )
}

// ---------- Eigene Aufnahmen ----------

export function MeineAufnahmen({
  aufnahmen,
  onAufnahme,
  onAlleWeg,
  onEnde,
}: {
  aufnahmen: Aufnahmen
  onAufnahme: (id: string, a: Aufnahme | null) => void
  onAlleWeg: () => void
  onEnde: () => void
}) {
  const [zeigen, setZeigen] = useState(60)
  const [sicher, setSicher] = useState(false)
  const [spielt, setSpielt] = useState('')
  const [weg, setWeg] = useState('') // erster Tipp auf „Delete“: erst nachfragen
  const liste = [...aufnahmen.values()].filter((a) => !a.geloescht).sort((a, b) => (a.am < b.am ? 1 : -1))
  return (
    <main className="pruefmodus">
      <div className="leiste">
        <button className="zurueck" onClick={onEnde}>
          ‹ Back
        </button>
        <span className="leiste-titel">My recordings</span>
        <span />
      </div>
      {liste.length ? (
        <>
          <ul className="gruppe set-woerter sprech-liste">
            {liste.slice(0, zeigen).map((a) => (
              <li key={a.id}>
                <span className="set-hil">{a.text}</span>
                <span className="set-de">{a.gesendet ? 'sent' : 'not sent yet'}</span>
                <button
                  className="modus-chip"
                  onClick={async () => {
                    setSpielt(a.id)
                    await abspielen(a.id).catch(() => {})
                    setSpielt((x) => (x === a.id ? '' : x))
                  }}
                >
                  {spielt === a.id ? 'Playing …' : 'Listen'}
                </button>
                <button
                  className="modus-chip"
                  aria-label={`${weg === a.id ? 'Really delete' : 'Delete'} ${a.text}`}
                  onBlur={() => setWeg('')}
                  onClick={async () => {
                    if (weg !== a.id) return setWeg(a.id)
                    setWeg('')
                    await loeschen(a.id)
                    onAufnahme(a.id, null)
                  }}
                >
                  {weg === a.id ? 'Really delete?' : 'Delete'}
                </button>
              </li>
            ))}
          </ul>
          {liste.length > zeigen && (
            <button className="neben" onClick={() => setZeigen(zeigen + 200)}>
              Show more ({liste.length - zeigen})
            </button>
          )}
          {sicher ? (
            <div className="pruef-regeln">
              <p>
                <b>Delete all {liste.length} recordings?</b> This cannot be undone.
              </p>
              <button
                className="haupt"
                onClick={async () => {
                  await alleLoeschen()
                  setSicher(false)
                  onAlleWeg()
                }}
              >
                Yes, delete all
              </button>
              <button className="neben" onClick={() => setSicher(false)}>
                Keep them
              </button>
            </div>
          ) : (
            <button className="neben" onClick={() => setSicher(true)}>
              Delete all my recordings
            </button>
          )}
          <p className="hinweis">If a recording was already sent, please send your file again after deleting. Then it is removed from the app too.</p>
        </>
      ) : (
        <p className="hinweis">No recordings on this device.</p>
      )}
    </main>
  )
}
