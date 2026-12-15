import { useLiveQuery } from 'dexie-react-hooks'
import { db, holeEinstellung, setzeEinstellung } from './db'
import { STANDARD_NEUE_PRO_TAG, STANDARD_RICHTUNG, ueberblick, type RichtungsWahl } from './lernen'
import Sicherung from './Sicherung'
import Abgleich from './Abgleich'
import Sonne from './Sonne'

function zeitText(ts: number) {
  const d = new Date(ts)
  const heute = new Date()
  const morgen = new Date()
  morgen.setDate(heute.getDate() + 1)
  const uhr = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
  if (d.toDateString() === heute.toDateString()) return `heute um ${uhr}`
  if (d.toDateString() === morgen.toDateString()) return `morgen um ${uhr}`
  return d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })
}

export default function Start({ onLernen }: { onLernen: () => void }) {
  // Hängt von beiden Tabellen ab, damit sich die Zahlen nach jeder Bewertung aktualisieren.
  const u = useLiveQuery(async () => {
    await db.lernlog.count()
    return ueberblick(await holeEinstellung<RichtungsWahl>('richtung', STANDARD_RICHTUNG))
  })
  const neueProTag = useLiveQuery(() => holeEinstellung('neueProTag', STANDARD_NEUE_PRO_TAG))

  if (!u) return null
  const zuTun = u.faelligJetzt + u.neuVerfuegbar

  return (
    <main className="start">
      <header className="kopf">
        <Sonne className="kopf-sonne" />
        <h1>Hiligaynon</h1>
        <p className="unterzeile">Ilonggo, wie es in Iloilo gesprochen wird</p>
      </header>

      <section className="heute">
        <div className="zahlen">
          <div>
            <span className="zahl">{u.faelligJetzt}</span>
            <span className="label">zu wiederholen</span>
          </div>
          <div>
            <span className="zahl neu">{u.neuVerfuegbar}</span>
            <span className="label">neue Wörter</span>
          </div>
        </div>
        {zuTun > 0 ? (
          <button className="haupt" onClick={onLernen}>
            Lernen
          </button>
        ) : (
          <p className="fertig">
            Für jetzt alles erledigt. Maayo!
            {u.naechsteFaelligkeit && <><br />Nächste Wiederholung {zeitText(u.naechsteFaelligkeit)}.</>}
          </p>
        )}
      </section>

      <section className="info">
        <p>
          {u.gelernteWoerter} von {u.woerterGesamt} Wörtern angefangen
        </p>
        <label className="einstellung">
          Neue Wörter pro Tag
          <select
            value={neueProTag ?? STANDARD_NEUE_PRO_TAG}
            onChange={(e) => setzeEinstellung('neueProTag', Number(e.target.value))}
          >
            {[0, 5, 10, 15, 20, 30].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </section>

      <Abgleich />
      <Sicherung />
    </main>
  )
}
