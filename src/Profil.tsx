import { useLiveQuery } from 'dexie-react-hooks'
import { db, holeEinstellung, setzeEinstellung } from './db'
import { belohnungsStand, STANDARD_TAGESZIEL, TAGESZIELE } from './belohnung'
import { toeneSetzen } from './klang'
import { alleLektionen, lektionGeschafft } from './lernpfad'
import { alleWoerter } from './vokabeln'
import Abgleich from './Abgleich'
import Sicherung from './Sicherung'

const WOCHENTAG = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']

export default function Profil() {
  const daten = useLiveQuery(async () => {
    const gelernt = new Set((await db.karten.toArray()).map((k) => k.wortId))
    return {
      stand: await belohnungsStand(),
      gelernt: gelernt.size,
      lektionen: alleLektionen.filter((l) => lektionGeschafft(l, gelernt)).length,
      tagesziel: await holeEinstellung('tagesziel', STANDARD_TAGESZIEL),
      toene: await holeEinstellung('toene', true),
    }
  })
  if (!daten) return null
  const { stand } = daten
  const maxXp = Math.max(stand.tagesziel, ...stand.woche.map((t) => t.xp))

  return (
    <main className="profil">
      <div className="leiste">
        <span />
        <span className="leiste-titel">Profil</span>
        <span />
      </div>

      <section className="bereich">
        <h2 className="abschnitt">Dein Fortschritt</h2>
        <div className="kacheln vier">
          <div className="kachel">
            <span className="kachel-wert">🔥 {stand.serie}</span>
            <span className="kachel-titel">Tage Serie</span>
          </div>
          <div className="kachel">
            <span className="kachel-wert">⚡ {stand.xpGesamt}</span>
            <span className="kachel-titel">XP gesamt</span>
          </div>
          <div className="kachel">
            <span className="kachel-wert">📚 {daten.gelernt}</span>
            <span className="kachel-titel">von {alleWoerter.length} Wörtern</span>
          </div>
          <div className="kachel">
            <span className="kachel-wert">⭐ {daten.lektionen}</span>
            <span className="kachel-titel">von {alleLektionen.length} Lektionen</span>
          </div>
        </div>
      </section>

      <section className="bereich">
        <h2 className="abschnitt">Diese Woche</h2>
        <div className="gruppe innen">
          <div className="woche">
            {stand.woche.map((t) => (
              <div key={t.tag} className="woche-tag">
                <span className="woche-xp">{t.xp || ''}</span>
                <div className="woche-saeule">
                  <span
                    className={t.xp >= stand.tagesziel ? 'voll' : ''}
                    style={{ height: `${(100 * t.xp) / maxXp}%` }}
                  />
                  <i style={{ bottom: `${(100 * stand.tagesziel) / maxXp}%` }} />
                </div>
                <span className="woche-name">{WOCHENTAG[new Date(t.tag).getDay()]}</span>
              </div>
            ))}
          </div>
          <p className="hinweis">Die Linie zeigt dein Tagesziel. Volle Tage leuchten gelb.</p>
        </div>
      </section>

      <section className="bereich">
        <h2 className="abschnitt">Einstellungen</h2>
        <div className="gruppe">
          <label className="zeile">
            <span className="zeile-text">
              Tagesziel
              <small>Eine Lektion bringt 10–15 XP, jede Wiederholung 1 XP</small>
            </span>
            <select
              value={daten.tagesziel}
              onChange={(e) => setzeEinstellung('tagesziel', Number(e.target.value))}
            >
              {TAGESZIELE.map((n) => (
                <option key={n} value={n}>
                  {n} XP
                </option>
              ))}
            </select>
          </label>
          <label className="zeile">
            <span className="zeile-text">Töne</span>
            <input
              type="checkbox"
              className="schalter-knopf"
              checked={daten.toene}
              onChange={(e) => {
                toeneSetzen(e.target.checked)
                setzeEinstellung('toene', e.target.checked)
              }}
            />
          </label>
        </div>
      </section>

      <Abgleich />
      <Sicherung />
    </main>
  )
}
