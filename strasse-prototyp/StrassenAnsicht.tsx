// Prototyp: Lernpfad als Seitenansicht. Oben die Szene als Bühne, darunter die Lektionsinfos.
// Zum Ausprobieren der Fahrt gibt es Test-Knöpfe, die eine geschaffte Lektion vortäuschen.
import { useMemo, useState } from 'react'
import { Szene } from './Szene'
import { halteMitSzene, type HaltInfo } from './szenen'
import { WAHRZEICHEN } from './wahrzeichen'

const STUFE = 1
const IM_PROTOTYP = 3 // Jaro, Molo und die erste Eskwelahan sind gebaut

export function StrassenAnsicht() {
  // position: wo der Jeepney steht bzw. hinfährt; angekommen: ob er dort schon steht
  const [position, setPosition] = useState(0)
  const [angekommen, setAngekommen] = useState(true)
  const [neustart, setNeustart] = useState(0) // Zurücksetzen springt ohne Fahrt

  const halte = useMemo(() => {
    const alle = halteMitSzene(STUFE, position)
    // Unterwegs ist der Zielhalt noch zu, er öffnet sich bei der Ankunft
    return alle.map((h, i): HaltInfo => (i === position && !angekommen ? { ...h, zustand: 'gesperrt' } : h))
  }, [position, angekommen])
  const halt = halte[position]
  const naechster = halte[position + 1]

  const weiter = () => {
    if (!angekommen || position + 1 >= IM_PROTOTYP) return
    setAngekommen(false)
    setPosition(position + 1)
  }

  return (
    <div className="strassen-seite">
      <div className="buehne">
        <Szene
          key={neustart}
          halte={halte.slice(0, IM_PROTOTYP + 1)}
          position={position}
          onAngekommen={() => setAngekommen(true)}
          untenFrei={14}
        />
      </div>
      {angekommen ? (
        <Info key={position} halt={halt} naechster={naechster} />
      ) : (
        <section className="halt-info unterwegs" key="unterwegs">
          <p className="halt-kicker">
            Linie {STUFE} · {halt.linie}
          </p>
          <h1 className="halt-titel">
            Weiter nach {halt.ort}
            <span className="punkte" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </h1>
        </section>
      )}
      <div className="test-knoepfe">
        {position + 1 < IM_PROTOTYP && (
          <button onClick={weiter} disabled={!angekommen}>
            Test: Halt geschafft, weiterfahren
          </button>
        )}
        {position > 0 && angekommen && (
          <button
            onClick={() => {
              setPosition(0)
              setNeustart((n) => n + 1)
            }}
          >
            Test: zurück nach {halte[0].ort}
          </button>
        )}
      </div>
      <TabLeiste />
    </div>
  )
}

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

function Info({ halt, naechster }: { halt: HaltInfo; naechster?: HaltInfo }) {
  const w = WAHRZEICHEN[halt.ort]
  return (
    <section className="halt-info">
      <p className="halt-kicker">
        Linie {STUFE} · {halt.linie} · Halt {halt.nummer} von {halt.vonInsgesamt}
      </p>
      <h1 className="halt-titel">
        {halt.ort} <span>– {halt.thema}</span>
      </h1>
      <p className="halt-leise">
        {halt.grammatik
          ? 'Grammatik-Halt · kurze Erklärung mit Übungen'
          : `${halt.woerter} Wörter${w ? ` · Wahrzeichen: ${w.name}` : ''}`}
      </p>
      {!halt.grammatik && <Fortschritt halt={halt} />}
      <button className="haupt">{halt.grammatik ? 'Erklärung lesen' : 'Lektion starten'}</button>
      {naechster && (
        <p className="halt-danach">
          <span className="schloss" aria-hidden="true" />
          <span>
            Danach: <strong>{naechster.ort}</strong> · {naechster.thema}
          </span>
        </p>
      )}
    </section>
  )
}

/** Attrappe der Tab-Leiste der App, damit die Proportionen stimmen. */
function TabLeiste() {
  const knoepfe: [string, React.ReactNode][] = [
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
  ]
  return (
    <nav className="tabs">
      <div className="tabs-innen">
        {knoepfe.map(([text, bild], i) => (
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
