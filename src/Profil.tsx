import { useLiveQuery } from 'dexie-react-hooks'
import { db, holeEinstellung, setzeEinstellung } from './db'
import { belohnungsStand, STANDARD_TAGESZIEL, TAGESZIELE } from './belohnung'
import { toeneSetzen } from './klang'
import { lektionGeschafft, pfad } from './lernpfad'
import { halteDerLinie, linieVon } from './route'
import { Stempel } from './Jeepney'
import { Blitz, Buch, Flamme, StempelSymbol } from './Symbole'
import { SPRACHEN, spracheSetzen, type Sprache } from './sprache'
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
      gesammelt: new Set(
        pfad.filter((e) => e.lektionen.every((l) => lektionGeschafft(l, gelernt))).map((e) => e.id),
      ),
      tagesziel: await holeEinstellung('tagesziel', STANDARD_TAGESZIEL),
      toene: await holeEinstellung('toene', true),
      sprache: await holeEinstellung<Sprache>('sprache', 'de'),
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
            <span className="kachel-wert serie">
              <Flamme /> {stand.serie}
            </span>
            <span className="kachel-titel">Tage Serie</span>
          </div>
          <div className="kachel">
            <span className="kachel-wert xp">
              <Blitz /> {stand.xpGesamt}
            </span>
            <span className="kachel-titel">XP gesamt</span>
          </div>
          <div className="kachel">
            <span className="kachel-wert woerter">
              <Buch /> {daten.gelernt}
            </span>
            <span className="kachel-titel">von {alleWoerter.length} Wörtern</span>
          </div>
          <div className="kachel">
            <span className="kachel-wert stempel-zahl">
              <StempelSymbol /> {daten.gesammelt.size}
            </span>
            <span className="kachel-titel">von {pfad.length} Stempeln</span>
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
        <h2 className="abschnitt">Stempelheft</h2>
        <div className="gruppe innen">
          {[...new Set(pfad.map((e) => e.stufe))].map((stufe) => {
            const halte = halteDerLinie(stufe)
            return (
              <div key={stufe}>
                <p className="stempelheft-linie">
                  Linie {stufe} · {linieVon(stufe).name} (
                  {halte.filter((e) => daten.gesammelt.has(e.id)).length}/{halte.length})
                </p>
                <div className="stempelheft">
                  {halte.map((e) => (
                    <Stempel key={e.id} einheit={e} gesammelt={daten.gesammelt.has(e.id)} />
                  ))}
                </div>
              </div>
            )
          })}
          <p className="hinweis">Jeden Halt, den du ganz geschafft hast, gibt es als Stempel.</p>
        </div>
      </section>

      <section className="bereich">
        <h2 className="abschnitt">Einstellungen</h2>
        <div className="gruppe">
          <label className="zeile">
            <span className="zeile-text">
              Lernen von
              <small>In welcher Sprache die Bedeutungen der Wörter stehen</small>
            </span>
            <select value={daten.sprache} onChange={(e) => spracheSetzen(e.target.value as Sprache)}>
              {SPRACHEN.map((s) => (
                <option key={s.wert} value={s.wert}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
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
