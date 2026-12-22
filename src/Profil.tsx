import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, holeEinstellung, setzeEinstellung } from './db'
import { belohnungsStand, STANDARD_TAGESZIEL, TAGESZIELE } from './belohnung'
import { toeneSetzen } from './klang'
import { lektionGeschafft, pfad } from './lernpfad'
import { linieVon, ortVon, vokabelHalte } from './route'
import { alleGrammatik, fertigeGrammatik, type Grammatik } from './grammatikDaten'
import { Stempel } from './Jeepney'
import { Blitz, Buch, Flamme, StempelSymbol } from './Symbole'
import { SPRACHEN, spracheSetzen, tx, type Sprache } from './sprache'
import { Segmente } from './Schalter'
import { alleWoerter } from './vokabeln'
import Abgleich from './Abgleich'
import Sicherung from './Sicherung'

const wochentag = (d: Date) => tx('So Mo Di Mi Do Fr Sa', 'Su Mo Tu We Th Fr Sa').split(' ')[d.getDay()]

export default function Profil({ onGrammatik }: { onGrammatik: (g: Grammatik) => void }) {
  const daten = useLiveQuery(async () => {
    const gelernt = new Set((await db.karten.toArray()).map((k) => k.wortId))
    return {
      stand: await belohnungsStand(),
      gelernt: gelernt.size,
      // Nur lesen: Schreiben ist in einer Live-Abfrage verboten. Gemerkt werden neue Stempel im Lernen-Tab.
      gesammelt: new Set([
        ...(await holeEinstellung<string[]>('stempel', [])),
        ...pfad
          .filter((e) => !e.grammatik && e.lektionen.every((l) => lektionGeschafft(l, gelernt)))
          .map((e) => e.id),
      ]),
      grammatik: await fertigeGrammatik(),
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
        <span className="leiste-titel">{tx('Profil', 'Profile')}</span>
        <span />
      </div>

      <section className="bereich">
        <h2 className="abschnitt">{tx('Dein Fortschritt', 'Your progress')}</h2>
        <div className="kacheln vier">
          <div className="kachel">
            <span className="kachel-wert serie">
              <Flamme /> {stand.serie}
            </span>
            <span className="kachel-titel">{tx('Tage Serie', 'Day streak')}</span>
          </div>
          <div className="kachel">
            <span className="kachel-wert xp">
              <Blitz /> {stand.xpGesamt}
            </span>
            <span className="kachel-titel">{tx('XP gesamt', 'Total XP')}</span>
          </div>
          <div className="kachel">
            <span className="kachel-wert woerter">
              <Buch /> {daten.gelernt}
            </span>
            <span className="kachel-titel">
              {tx('von', 'of')} {alleWoerter.length} {tx('Wörtern', 'words')}
            </span>
          </div>
          <div className="kachel">
            <span className="kachel-wert stempel-zahl">
              <StempelSymbol /> {pfad.filter((e) => daten.gesammelt.has(e.id)).length}
            </span>
            <span className="kachel-titel">
              {tx('von', 'of')} {pfad.filter((e) => !e.grammatik).length} {tx('Stempeln', 'stamps')}
            </span>
          </div>
        </div>
      </section>

      <section className="bereich">
        <h2 className="abschnitt">{tx('Diese Woche', 'This week')}</h2>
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
                <span className="woche-name">{wochentag(new Date(`${t.tag}T12:00`))}</span>
              </div>
            ))}
          </div>
          <p className="hinweis">
            {tx(
              'Die Linie zeigt dein Tagesziel. Volle Tage leuchten gelb.',
              'The line marks your daily goal. Full days glow yellow.',
            )}
          </p>
        </div>
      </section>

      <section className="bereich">
        <h2 className="abschnitt">{tx('Stempelheft', 'Stamp book')}</h2>
        <div className="gruppe innen">
          {[...new Set(pfad.map((e) => e.stufe))].map((stufe) => {
            const halte = vokabelHalte(stufe)
            return (
              <div key={stufe}>
                <p className="stempelheft-linie">
                  {tx('Linie', 'Route')} {stufe} · {linieVon(stufe).name} (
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
          <p className="hinweis">
            {tx(
              'Jeden Halt, den du ganz geschafft hast, gibt es als Stempel.',
              'Every stop you fully complete earns you a stamp.',
            )}
          </p>
        </div>
      </section>

      <section className="bereich">
        <h2 className="abschnitt">{tx('Grammatik-Heft', 'Grammar notebook')}</h2>
        <div className="gruppe">
          {alleGrammatik.map((g) => {
            const offen = daten.grammatik.has(g.id)
            return (
              <button
                key={g.id}
                className={`zeile g-heft-zeile ${offen ? '' : 'zu'}`}
                disabled={!offen}
                onClick={() => onGrammatik(g)}
              >
                <span className="zeile-text">
                  <strong>{tx(g.titel.de, g.titel.en)}</strong>
                  <small>
                    {offen
                      ? tx(g.kurz.de, g.kurz.en)
                      : tx(
                          `Kommt nach ${ortVon(vokabelHalte(g.stufe)[g.nach_halt - 1])} (Linie ${g.stufe})`,
                          `Comes after ${ortVon(vokabelHalte(g.stufe)[g.nach_halt - 1])} (route ${g.stufe})`,
                        )}
                  </small>
                </span>
                <span className="pfeil">{offen ? '›' : ''}</span>
              </button>
            )
          })}
          <p className="hinweis">
            {tx(
              'Hier kannst du jede geschaffte Grammatik nochmal nachlesen. Quelle: Motus, Hiligaynon Lessons (1971).',
              'Reread any grammar you’ve completed. Source: Motus, Hiligaynon Lessons (1971).',
            )}
          </p>
        </div>
      </section>

      <section className="bereich">
        <h2 className="abschnitt">{tx('Einstellungen', 'Settings')}</h2>
        <div className="gruppe sprachwahl">
          <div className="sprachwahl-kopf">
            <Weltkugel />
            <span>
              <strong>Sprache · Language</strong>
              <small>
                {tx(
                  'Die ganze App ist in dieser Sprache, und du lernst Hiligaynon von ihr aus: Bedeutungen, Fragen, Antworten und Wörterbuch.',
                  'The whole app is in this language, and you learn Hiligaynon from it: meanings, questions, answers and dictionary.',
                )}
              </small>
            </span>
          </div>
          <Segmente
            werte={SPRACHEN.map((s) => ({ wert: s.wert, text: s.name }))}
            aktiv={daten.sprache}
            onWahl={(s: Sprache) => spracheSetzen(s)}
          />
          <p className="sprachwahl-fuss">
            {daten.sprache === 'en' ? 'English → Hiligaynon' : 'Deutsch → Hiligaynon'}
          </p>
        </div>
        <div className="gruppe">
          <label className="zeile">
            <span className="zeile-text">
              {tx('Tagesziel', 'Daily goal')}
              <small>
                {tx(
                  'Eine Lektion bringt 10–15 XP, jede Wiederholung 1 XP',
                  'A lesson earns 10–15 XP, each review 1 XP',
                )}
              </small>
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
            <span className="zeile-text">{tx('Töne', 'Sounds')}</span>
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
      <PruefLink />
    </main>
  )
}

/** Link zum Prüfmodus, den man einem Muttersprachler schicken kann. */
function PruefLink() {
  const [kopiert, setKopiert] = useState(false)
  const url = `${location.origin}${import.meta.env.BASE_URL}?review`
  async function teilen() {
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches)
        await navigator.share({ title: 'Hiligaynon check', url })
      else {
        await navigator.clipboard.writeText(url)
        setKopiert(true)
      }
    } catch {
      /* abgebrochen */
    }
  }
  return (
    <section className="bereich">
      <h2 className="abschnitt">{tx('Von Muttersprachlern prüfen lassen', 'Checked by native speakers')}</h2>
      <div className="gruppe innen">
        <div className="knopfreihe">
          <button className="neben" onClick={teilen}>
            {kopiert ? tx('Link kopiert', 'Link copied') : tx('Link teilen', 'Share link')}
          </button>
          <button className="neben" onClick={() => window.open(url, '_blank')}>
            {tx('Ansehen', 'Open')}
          </button>
        </div>
        <p className="hinweis">
          {tx(
            'Wer den Link öffnet, sieht Wörter und Sätze der App und tippt an, ob man das heute so sagt. Am Ende schickt dir die Person eine Datei mit ihren Antworten.',
            'Whoever opens the link sees the app’s words and sentences and taps whether people say it like that today. At the end they send you a file with their answers.',
          )}
        </p>
      </div>
    </section>
  )
}

function Weltkugel() {
  return (
    <svg className="weltkugel" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z" />
    </svg>
  )
}
