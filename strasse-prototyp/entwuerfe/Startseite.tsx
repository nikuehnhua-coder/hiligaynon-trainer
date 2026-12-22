// Zwei Entwürfe für den Bereich unter der Szene (Desktop). Alles mit Beispielstand.
import { useState } from 'react'
import { linieVon } from '../../src/route'
import { Szene } from '../../src/strasse/Szene'
import { halteMitSzene, type HaltInfo } from '../../src/strasse/szenen'
import { WAHRZEICHEN } from '../../src/strasse/wahrzeichen'
import { JeepneySeite } from '../../src/strasse/figuren'
import { Buch, Flamme, Wiederholen } from '../../src/Symbole'

const STUFEN = [1, 2, 3, 4]
const JEEP = 5 // Beispiel: der Jeepney steht am sechsten Halt der Linie 1
const FENSTER = 5

const thema = (h: HaltInfo) => (h.grammatik ? `Grammatik: ${h.thema}` : h.thema)
const begrenzt = (v: number, max: number) => Math.max(0, Math.min(v, max))

export function Startseite({ variante }: { variante: 'a' | 'b' }) {
  const [stufe, setStufe] = useState(1)
  const jeep = stufe === 1 ? JEEP : 0
  const [wahl, setWahl] = useState(JEEP)
  const halte = halteMitSzene(stufe, stufe === 1 ? JEEP : -1).map((h, i) =>
    stufe === 1 && i === JEEP && !h.grammatik ? { ...h, geschafft: 1 } : h,
  )
  const von = begrenzt(wahl - 2, halte.length - FENSTER)
  const teile = {
    stufe,
    halte,
    wahl,
    jeep,
    setWahl: (i: number) => setWahl(begrenzt(i, halte.length - 1)),
    setStufe: (s: number) => {
      setStufe(s)
      setWahl(s === 1 ? JEEP : 0)
    },
  }
  return (
    <div className={`entwurf variante-${variante}`}>
      <div className="e-buehne">
        <Szene
          key={`${stufe}-${von}`}
          halte={halte.slice(von, von + FENSTER)}
          position={begrenzt(jeep - von, FENSTER - 1)}
          blick={wahl - von}
          onHalt={(i) => teile.setWahl(i + von)}
          untenFrei={10}
        />
      </div>
      <div className="e-unten">{variante === 'a' ? <VarianteA {...teile} /> : <VarianteB {...teile} />}</div>
      <TabLeiste />
    </div>
  )
}

interface Teile {
  stufe: number
  halte: HaltInfo[]
  wahl: number
  jeep: number
  setWahl: (i: number) => void
  setStufe: (s: number) => void
}

/* ---------- Variante A: Strecke waagrecht, darunter eine breite Karte mit der Hauptaktion ---------- */
function VarianteA(t: Teile) {
  const sicht = 7
  const von = begrenzt(t.wahl - 3, Math.max(0, t.halte.length - sicht))
  const gezeigt = t.halte.slice(von, von + sicht)
  return (
    <>
      <section className="e-karte a-strecke">
        <nav className="a-linien" aria-label="Linien">
          {STUFEN.map((s) => (
            <LinienKnopf key={s} s={s} {...t} />
          ))}
        </nav>
        <div className="a-fahrplan">
          <Pfeil richtung="‹" text="Voriger Halt" aus={t.wahl === 0} los={() => t.setWahl(t.wahl - 1)} />
          <ol>
            {gezeigt.map((h, k) => {
              const i = von + k
              return (
                <li
                  key={h.einheit.id}
                  className={`${h.zustand} ${i === t.wahl ? 'gewaehlt' : ''} ${i === 0 ? 'anfang' : ''} ${
                    i === t.halte.length - 1 ? 'ende' : ''
                  }`}
                >
                  <button onClick={() => t.setWahl(i)} aria-current={i === t.wahl ? 'step' : undefined}>
                    <Marke halt={h} jeep={i === t.jeep && t.stufe === 1} />
                    <strong>{h.ort}</strong>
                    <small>{h.thema}</small>
                  </button>
                </li>
              )
            })}
          </ol>
          <Pfeil
            richtung="›"
            text="Nächster Halt"
            aus={t.wahl === t.halte.length - 1}
            los={() => t.setWahl(t.wahl + 1)}
          />
        </div>
      </section>
      <div className="a-reihe">
        <section className="e-karte a-halt">
          <div className="a-halt-text">
            <HaltText {...t} />
          </div>
          <div className="a-halt-aktion">
            <Fortschritt halt={t.halte[t.wahl]} />
            <Hauptknopf halt={t.halte[t.wahl]} />
          </div>
        </section>
        <section className="e-karte a-heute">
          <Zahlen />
          <Nebenaktionen />
        </section>
      </div>
    </>
  )
}

/* ---------- Variante B: drei gleich hohe Spalten – Linien, Halt, Strecke ---------- */
function VarianteB(t: Teile) {
  const sicht = 5
  const von = begrenzt(t.wahl - 1, Math.max(0, t.halte.length - sicht))
  return (
    <div className="b-raster">
      <section className="e-karte b-spalte">
        <h2>Linien</h2>
        <nav className="b-linien" aria-label="Linien">
          {STUFEN.map((s) => (
            <LinienKnopf key={s} s={s} {...t} />
          ))}
        </nav>
      </section>
      <section className="e-karte b-halt">
        <HaltText {...t} />
        <Fortschritt halt={t.halte[t.wahl]} />
        <Hauptknopf halt={t.halte[t.wahl]} />
        <div className="b-fuss">
          <Nebenaktionen />
        </div>
      </section>
      <section className="e-karte b-spalte">
        <div className="b-kopf">
          <h2>Strecke</h2>
          <span>
            <Pfeil richtung="‹" text="Voriger Halt" aus={t.wahl === 0} los={() => t.setWahl(t.wahl - 1)} />
            <Pfeil
              richtung="›"
              text="Nächster Halt"
              aus={t.wahl === t.halte.length - 1}
              los={() => t.setWahl(t.wahl + 1)}
            />
          </span>
        </div>
        <ol className="b-strecke">
          {t.halte.slice(von, von + sicht).map((h, k) => {
            const i = von + k
            return (
              <li
                key={h.einheit.id}
                className={`${h.zustand} ${i === t.wahl ? 'gewaehlt' : ''} ${i === 0 ? 'anfang' : ''} ${
                  i === t.halte.length - 1 ? 'ende' : ''
                }`}
              >
                <button onClick={() => t.setWahl(i)} aria-current={i === t.wahl ? 'step' : undefined}>
                  <Marke halt={h} jeep={i === t.jeep && t.stufe === 1} />
                  <span>
                    <strong>{h.ort}</strong>
                    <small>{h.thema}</small>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </section>
      <section className="e-karte b-zahlen">
        <Zahlen />
      </section>
    </div>
  )
}

/* ---------- gemeinsame Teile ---------- */
function LinienKnopf({ s, stufe, setStufe }: { s: number } & Teile) {
  const n = halteMitSzene(s).length
  const fertig = s === 1 ? JEEP : 0
  return (
    <button
      className={`e-linie ${s === stufe ? 'aktiv' : ''}`}
      onClick={() => setStufe(s)}
      aria-pressed={s === stufe}
    >
      <span className="e-nummer">{s}</span>
      <strong>{linieVon(s).name}</strong>
      <small>
        {fertig}/{n}
      </small>
    </button>
  )
}

function HaltText({ stufe, halte, wahl }: Teile) {
  const h = halte[wahl]
  const w = WAHRZEICHEN[h.ort]
  return (
    <>
      <p className="halt-kicker">
        Linie {stufe} · Halt {h.nummer} von {h.vonInsgesamt}
        {h.zustand === 'fertig' ? ' · geschafft' : ''}
      </p>
      <h1 className="e-titel">
        {h.ort} <span>– {thema(h)}</span>
      </h1>
      <p className="halt-leise">
        {h.grammatik
          ? 'Pflichthalt · kurze Erklärung mit Übungen'
          : `${h.woerter} Wörter${w ? ` · Wahrzeichen: ${w.name}` : ''}`}
      </p>
    </>
  )
}

function Fortschritt({ halt }: { halt: HaltInfo }) {
  if (halt.grammatik) return null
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

function Hauptknopf({ halt }: { halt: HaltInfo }) {
  const text =
    halt.zustand === 'fertig'
      ? 'Nochmal üben'
      : halt.grammatik
        ? 'Erklärung lesen'
        : halt.zustand === 'gesperrt'
          ? 'Halt ansehen'
          : 'Lektion starten'
  return <button className={`haupt ${halt.zustand === 'gesperrt' ? 'zweit' : ''}`}>{text}</button>
}

function Nebenaktionen() {
  return (
    <div className="e-neben">
      <button>
        <Wiederholen /> 12 Karten wiederholen
      </button>
      <button>Einstufungstest</button>
    </div>
  )
}

function Zahlen() {
  return (
    <dl className="e-zahlen">
      <div>
        <dt>Tage Serie</dt>
        <dd>
          <Flamme /> 6
        </dd>
      </div>
      <div>
        <dt>XP heute</dt>
        <dd>
          <svg viewBox="0 0 36 36" aria-hidden="true">
            <circle cx="18" cy="18" r="14" stroke="#e4dccb" />
            <circle
              cx="18"
              cy="18"
              r="14"
              stroke="var(--gelb)"
              strokeDasharray="61 88"
              transform="rotate(-90 18 18)"
            />
          </svg>
          14/20
        </dd>
      </div>
      <div>
        <dt>Wörter</dt>
        <dd>
          <Buch /> 78
        </dd>
      </div>
    </dl>
  )
}

function Marke({ halt, jeep }: { halt: HaltInfo; jeep: boolean }) {
  return (
    <span className="e-marke" aria-hidden="true">
      {jeep ? (
        <svg className="e-jeep" viewBox="-108 -104 212 108">
          <JeepneySeite route="" />
        </svg>
      ) : (
        <i>
          {halt.zustand === 'fertig' && (
            <svg viewBox="0 0 12 12">
              <path d="M2.6 6.3l2.3 2.3 4.5-5" />
            </svg>
          )}
        </i>
      )}
    </span>
  )
}

function Pfeil({
  richtung,
  text,
  aus,
  los,
}: {
  richtung: string
  text: string
  aus: boolean
  los: () => void
}) {
  return (
    <button className="e-pfeil" onClick={los} disabled={aus} aria-label={text}>
      {richtung}
    </button>
  )
}

/** Attrappe der Tab-Leiste der App. */
function TabLeiste() {
  return (
    <nav className="tabs">
      <div className="tabs-innen">
        <button className="tab aktiv tab-aktiv-attrappe">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 20c0-4 3-5 7-6s7-2 7-6" fill="none" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="5" cy="20" r="2.4" />
            <circle cx="12" cy="13.6" r="2.4" />
            <circle cx="19" cy="5" r="2.4" />
          </svg>
          <span>Lernen</span>
        </button>
        <button className="tab">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 6.5C10.2 5 7.6 4.4 3.5 4.5v13.2c4 0 6.6.6 8.5 2 1.9-1.4 4.5-2 8.5-2V4.5c-4.1-.1-6.7.5-8.5 2Z" />
          </svg>
          <span>Wörterbuch</span>
        </button>
        <button className="tab">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20.5c.8-4 4-6 8-6s7.2 2 8 6Z" />
          </svg>
          <span>Profil</span>
        </button>
      </div>
    </nav>
  )
}
