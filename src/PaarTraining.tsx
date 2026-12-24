// Zwei Wörter, die man vertauscht: erst nebeneinander mit Unterschied und je einem Beispiel, dann ein paar gemischte Aufgaben.
import { useCallback, useMemo, useState } from 'react'
import { beziehung } from './aehnlich'
import { Vorlesen } from './Aussprache'
import type { Richtung } from './db'
import { Formatiert } from './Formatiert'
import { klang } from './klang'
import { Auswahl, Kuerzel, Rueckmeldung, Tippen, useEnter, type Antwort, type Ausgang } from './Lektion'
import { mischen, unterschied } from './pruefen'
import { beispielFuer } from './saetze'
import { bedeutung, tx } from './sprache'
import { paarGeuebt, type Paar } from './verwechslung'
import type { Wort } from './vokabeln'

interface Aufgabe {
  wort: Wort
  mit: Wort
  richtung: Richtung
  art: 'auswahl' | 'tippen'
  zahl: number
  nochmal?: boolean
}

/** Vier Aufgaben: erst nur die beiden zur Wahl, dann schwerer. Welches Wort zuerst kommt, ist jedes Mal anders. */
function aufgabenBauen({ a, b }: Paar, tippen: boolean): Aufgabe[] {
  const [x, y] = mischen([a, b])
  const [p, q] = mischen([x, y])
  return [
    { wort: x, mit: y, richtung: 'de-hil', art: 'auswahl', zahl: 2 },
    { wort: y, mit: x, richtung: 'hil-de', art: 'auswahl', zahl: 4 },
    { wort: p, mit: q, richtung: 'de-hil', art: 'auswahl', zahl: 4 },
    { wort: q, mit: p, richtung: 'de-hil', art: tippen ? 'tippen' : 'auswahl', zahl: 4 },
  ]
}

export default function PaarTraining({
  paar,
  bekannt,
  tippen,
  weitere,
  vorspann,
  onFertig,
  onAbbruch,
}: {
  paar: Paar
  bekannt: Set<string>
  tippen: boolean
  weitere: number // so viele Paare kommen danach noch
  vorspann: string
  onFertig: () => void
  onAbbruch: () => void
}) {
  const [zeigen, setZeigen] = useState(true)
  const [aufgaben, setAufgaben] = useState(() => aufgabenBauen(paar, tippen))
  const [nr, setNr] = useState(0)
  const [sauber, setSauber] = useState(true)
  const [ausgang, setAusgang] = useState<Ausgang | null>(null)
  const aufgabe = aufgaben[nr]

  const antworten: Antwort = useCallback(
    (ergebnis, loesung, wortId, grund, aufgegeben) => {
      if (ergebnis === 'falsch') {
        klang.falsch()
        setSauber(false)
        setAufgaben((l) => (l[nr].nochmal ? l : [...l, { ...l[nr], nochmal: true }]))
      } else klang.richtig()
      setAusgang({ ergebnis, loesung, wortId, grund, aufgegeben })
    },
    [nr],
  )
  const weiter = useCallback(async () => {
    setAusgang(null)
    if (nr + 1 < aufgaben.length) return setNr(nr + 1)
    await paarGeuebt(paar.id, sauber)
    onFertig()
  }, [nr, aufgaben.length, paar.id, sauber, onFertig])

  return (
    <main className={`lektion paar-training ${ausgang ? 'mit-blatt' : ''}`}>
      <div className="lektion-kopf">
        <button className="schliessen" onClick={onAbbruch} aria-label={tx('Beenden', 'End')}>
          ✕
        </button>
        <div className="fortschritt-balken">
          <span style={{ width: `${Math.round((100 * (zeigen ? 0 : nr + (ausgang ? 1 : 0.5))) / aufgaben.length)}%` }} />
        </div>
      </div>
      <p className="lektion-titel">
        {vorspann}
        {weitere > 0 && ` · ${tx(`danach noch ${weitere}`, `${weitere} more after this`)}`}
      </p>
      {zeigen ? (
        <Nebeneinander paar={paar} bekannt={bekannt} onWeiter={() => setZeigen(false)} />
      ) : aufgabe.art === 'tippen' ? (
        <Tippen key={nr} wort={aufgabe.wort} richtung={aufgabe.richtung} gesperrt={ausgang !== null} onAntwort={antworten} />
      ) : (
        <Auswahl
          key={nr}
          wort={aufgabe.wort}
          mit={aufgabe.mit}
          zahl={aufgabe.zahl}
          richtung={aufgabe.richtung}
          gesperrt={ausgang !== null}
          onAntwort={antworten}
        />
      )}
      {ausgang && (
        <Rueckmeldung ausgang={ausgang} serie={0} richtung={aufgabe.richtung} kommtNochmal={!aufgabe.nochmal} onWeiter={weiter} />
      )}
    </main>
  )
}

/** Hebt hervor, wo sich zwei ähnlich geschriebene Wörter unterscheiden. */
function Verglichen({ text, mit }: { text: string; mit: string }) {
  let vorn = 0
  while (vorn < Math.min(text.length, mit.length) && text[vorn] === mit[vorn]) vorn++
  let hinten = 0
  while (hinten < Math.min(text.length, mit.length) - vorn && text.at(-1 - hinten) === mit.at(-1 - hinten)) hinten++
  const mitte = text.slice(vorn, text.length - hinten)
  // Nur bei echter Ähnlichkeit, sonst wäre fast das ganze Wort markiert
  if (!mitte || vorn + hinten < 2 || mitte.length > 3) return text
  return (
    <>
      {text.slice(0, vorn)}
      <mark>{mitte}</mark>
      {text.slice(text.length - hinten)}
    </>
  )
}

export function Nebeneinander({ paar, bekannt, onWeiter }: { paar: Paar; bekannt: Set<string>; onWeiter: () => void }) {
  useEnter(onWeiter)
  const g = beziehung(paar.a.id, paar.b.id)
  const seiten = useMemo(
    () => [
      { w: paar.a, x: paar.b },
      { w: paar.b, x: paar.a },
    ].map((s) => ({ ...s, beispiel: beispielFuer(s.w, bekannt) })),
    [paar, bekannt],
  )
  return (
    <>
      <section className="aufgabe nebeneinander">
        <p className="frage">
          {tx(`Diese beiden hast du ${paar.mal}-mal vertauscht`, `You’ve mixed these up ${paar.mal} times`)}
        </p>
        <div className="paar-karten">
          {seiten.map(({ w, x, beispiel }) => (
            <article key={w.id}>
              <div className="mit-ton">
                <p className="hil">
                  <Verglichen text={w.hil} mit={x.hil} />
                </p>
                <Vorlesen wort={w} klein />
              </div>
              <p className="paar-heisst">{bedeutung(w)}</p>
              {beispiel && (
                <p className="paar-beispiel">
                  <b className="hil">{beispiel.hil}</b>
                  <span>{beispiel.text}</span>
                  {beispiel.unsicher && <small>{tx('noch ungeprüft', 'not yet checked')}</small>}
                </p>
              )}
            </article>
          ))}
        </div>
        {g && (
          <p className="paar-unterschied">
            <Formatiert text={unterschied(g)} />
          </p>
        )}
      </section>
      <div className="lektion-fuss">
        <button className="haupt" onClick={onWeiter}>
          {tx('Auseinanderhalten üben', 'Practise telling them apart')}
        </button>
        <Kuerzel>{tx('Weiter mit Enter', 'Press Enter to continue')}</Kuerzel>
      </div>
    </>
  )
}
