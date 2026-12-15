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

export default function Start({
  onLernen,
  onWoerterbuch,
}: {
  onLernen: () => void
  onWoerterbuch: () => void
}) {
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
        <h1>HILIGAYNON</h1>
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
        <div className="fortschritt">
          <div className="balken">
            <span style={{ width: `${(100 * u.gelernteWoerter) / Math.max(1, u.woerterGesamt)}%` }} />
          </div>
          <span className="hinweis">
            {u.gelernteWoerter} von {u.woerterGesamt} Wörtern angefangen
          </span>
        </div>
        {zuTun > 0 ? (
          <button className="haupt" onClick={onLernen}>
            Lernen
          </button>
        ) : (
          <p className="fertig">
            Für jetzt alles erledigt. Maayo!
            {u.naechsteFaelligkeit && (
              <>
                <br />
                Nächste Wiederholung {zeitText(u.naechsteFaelligkeit)}.
              </>
            )}
          </p>
        )}
      </section>

      <section className="bereich">
        <h2 className="abschnitt">Nachschlagen</h2>
        <div className="gruppe">
          <button className="zeile tippbar" onClick={onWoerterbuch}>
            <span className="zeile-symbol" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M12 6.5C10.2 5 7.6 4.4 3.5 4.5v13.2c4 0 6.6.6 8.5 2 1.9-1.4 4.5-2 8.5-2V4.5c-4.1-.1-6.7.5-8.5 2Z" />
                <path d="M12 6.5v13.2" stroke="#0f5257" strokeWidth="1.4" />
              </svg>
            </span>
            <span className="zeile-text">
              <strong>Wörterbuch</strong>
              <small>Deutsch – Hiligaynon · {u.woerterGesamt} Wörter</small>
            </span>
            <span className="pfeil" aria-hidden="true">
              ›
            </span>
          </button>
        </div>
      </section>

      <section className="bereich">
        <h2 className="abschnitt">Einstellungen</h2>
        <div className="gruppe">
          <label className="zeile">
            <span className="zeile-text">Neue Wörter pro Tag</span>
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
        </div>
      </section>

      <Abgleich />
      <Sicherung />
    </main>
  )
}
