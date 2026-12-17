// Prototyp: Lernpfad als Seitenansicht. Zwei Varianten, wie die Szene ins Hochformat passt:
// A = Szene als Bühne oben, Lektionsinfos darunter; B = Szene über den ganzen Bildschirm, Infos als Overlay.
import { useEffect, useRef, useState } from 'react'
import { Szene } from './Szene'
import { halteMitSzene, type HaltInfo } from './szenen'
import { WAHRZEICHEN } from './wahrzeichen'

const param = new URLSearchParams(location.search)
const anfang = param.get('variante') === 'b' ? 'b' : 'a'
const ohneSchalter = param.has('sauber')

export function StrassenAnsicht() {
  const [variante, setVariante] = useState<'a' | 'b'>(anfang)
  const halte = halteMitSzene(1)
  const i = 0 // erstmal nur Jaro
  const halt = halte[i]
  const nachbarn = { vorher: halte[i - 1], nachher: halte[i + 1] }

  const wechsle = (v: 'a' | 'b') => {
    setVariante(v)
    const u = new URL(location.href)
    u.searchParams.set('variante', v)
    history.replaceState(null, '', u)
  }

  return (
    <div className={`strassen-seite variante-${variante}`}>
      {variante === 'a' ? <VarianteA halt={halt} {...nachbarn} /> : <VarianteB halt={halt} {...nachbarn} />}
      {!ohneSchalter && (
        <div className="varianten-schalter" role="group" aria-label="Variante">
          {(['a', 'b'] as const).map((v) => (
            <button key={v} className={variante === v ? 'aktiv' : ''} onClick={() => wechsle(v)}>
              {v.toUpperCase()}
            </button>
          ))}
        </div>
      )}
      <TabLeiste />
    </div>
  )
}

type Props = { halt: HaltInfo; vorher?: HaltInfo; nachher?: HaltInfo }

function Fortschritt({ halt }: { halt: HaltInfo }) {
  return (
    <div className="halt-fortschritt">
      <div className="balken" aria-hidden="true">
        <span style={{ width: `${(halt.geschafft / Math.max(1, halt.lektionen)) * 100}%` }} />
      </div>
      <span className="zahl">
        {halt.geschafft}/{halt.lektionen} {halt.lektionen === 1 ? 'Lektion' : 'Lektionen'}
      </span>
    </div>
  )
}

/** A: Szene als großer Bereich oben, darunter die Lektionsinfos. */
function VarianteA({ halt, vorher, nachher }: Props) {
  const w = WAHRZEICHEN[halt.ort]
  return (
    <>
      <div className="buehne">
        <Szene halt={halt} vorher={vorher} nachher={nachher} untenFrei={14} />
      </div>
      <section className="halt-info">
        <p className="halt-kicker">
          Linie 1 · {halt.linie} · Halt {halt.nummer} von {halt.vonInsgesamt}
        </p>
        <h1 className="halt-titel">
          {halt.ort} <span>– {halt.thema}</span>
        </h1>
        <p className="halt-leise">
          {halt.woerter} Wörter{w ? ` · Wahrzeichen: ${w.name}` : ''}
        </p>
        <Fortschritt halt={halt} />
        <button className="haupt">Lektion starten</button>
        {nachher && (
          <p className="halt-danach">
            <span className="schloss" aria-hidden="true" />
            <span>
              Danach: <strong>{nachher.ort}</strong> · {nachher.thema}
            </span>
          </p>
        )}
      </section>
    </>
  )
}

/** B: Szene über den ganzen Bildschirm, Ortsname im Himmel, Infos und Knopf als Karte über dem Meer. */
function VarianteB({ halt, vorher, nachher }: Props) {
  const karte = useRef<HTMLElement>(null)
  const [frei, setFrei] = useState(260)
  useEffect(() => {
    const el = karte.current!
    const ro = new ResizeObserver(() => setFrei(el.offsetHeight + 84))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <>
      <div className="vollbild">
        <Szene halt={halt} vorher={vorher} nachher={nachher} untenFrei={frei} obenFrei={130} />
      </div>
      <header className="himmel-titel">
        <p className="halt-kicker">
          Linie 1 · {halt.linie} · Halt {halt.nummer} von {halt.vonInsgesamt}
        </p>
        <h1>{halt.ort}</h1>
      </header>
      <section className="overlay-karte" ref={karte}>
        <div className="overlay-zeile">
          <div>
            <p className="overlay-thema">{halt.thema}</p>
            <p className="halt-leise">{halt.woerter} Wörter</p>
          </div>
        </div>
        <Fortschritt halt={halt} />
        <button className="haupt">Lektion starten</button>
      </section>
    </>
  )
}

/** Attrappe der Tab-Leiste der App, damit die Proportionen stimmen. */
function TabLeiste() {
  return (
    <nav className="tabs">
      <div className="tabs-innen">
        {[
          [
            'Lernen',
            <g key="l">
              <path d="M5 20c0-4 3-5 7-6s7-2 7-6" fill="none" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="5" cy="20" r="2.4" />
              <circle cx="12" cy="13.6" r="2.4" />
              <circle cx="19" cy="5" r="2.4" />
            </g>,
          ],
          [
            'Wörterbuch',
            <path
              key="w"
              d="M12 6.5C10.2 5 7.6 4.4 3.5 4.5v13.2c4 0 6.6.6 8.5 2 1.9-1.4 4.5-2 8.5-2V4.5c-4.1-.1-6.7.5-8.5 2Z"
            />,
          ],
          [
            'Profil',
            <g key="p">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20.5c.8-4 4-6 8-6s7.2 2 8 6Z" />
            </g>,
          ],
        ].map(([text, bild], i) => (
          <button key={i} className={`tab ${i === 0 ? 'aktiv tab-aktiv-attrappe' : ''}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {bild}
            </svg>
            <span>{text}</span>
          </button>
        ))}
      </div>
    </nav>
  )
}
