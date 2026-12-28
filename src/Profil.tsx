import { nachOben } from './geraet'
import { useEffect, useState, type ReactNode } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, holeEinstellung, setzeEinstellung } from './db'
import { stempelLesen } from './stempel'
import { belohnungsStand, STANDARD_TAGESZIEL, TAGESZIELE } from './belohnung'
import { HOEREN_AB, zahlMitTon } from './hoerplan'
import { keinTonSetzen, useKeinTon } from './keinTon'
import { toeneSetzen } from './klang'
import { lektionGeschafft, pfad } from './lernpfad'
import { alleLinien, halteDerLinie, linieVon, ortVon, vokabelHalte } from './route'
import { fertigeGrammatik, type Grammatik } from './grammatikDaten'
import { Stempel } from './Jeepney'
import { Blitz, Buch, Flamme, HoerSymbol, PausenSymbol, StempelSymbol, ZahnradSymbol } from './Symbole'
import { SPRACHEN, spracheSetzen, tx, type Sprache } from './sprache'
import { heutigerLerntag, montagVon } from './lerntag'
import { tagNachtSetzen } from './strasse/neu/tageszeit'
import { Segmente } from './Schalter'
import { alleWoerter } from './vokabeln'
import Abgleich, { AbgleichZeile } from './Abgleich'
import Wochenrueckblick from './Wochenrueckblick'
import Sicherung from './Sicherung'

export default function Profil({ onGrammatik, onEinfuehrung }: { onGrammatik: (g: Grammatik) => void; onEinfuehrung: () => void }) {
  const daten = useLiveQuery(async () => {
    const gelernt = new Set((await db.karten.toArray()).map((k) => k.wortId))
    return {
      stand: await belohnungsStand(),
      gelernt: gelernt.size,
      mitTon: zahlMitTon(gelernt),
      // Nur lesen: Schreiben ist in einer Live-Abfrage verboten. Gemerkt werden neue Stempel im Lernen-Tab.
      gesammelt: new Set([
        ...(await stempelLesen(gelernt)),
        ...pfad
          .filter((e) => !e.grammatik && e.lektionen.every((l) => lektionGeschafft(l, gelernt)))
          .map((e) => e.id),
      ]),
      grammatik: await fertigeGrammatik(),
      tagesziel: await holeEinstellung('tagesziel', STANDARD_TAGESZIEL),
      toene: await holeEinstellung('toene', true),
      musik: await holeEinstellung('musik', true),
      umgebung: await holeEinstellung('umgebung', true),
      tagNacht: await holeEinstellung('tag-nacht', true),
      stau: {
        'stau': await holeEinstellung('stau', true),
        'stau-fahrt': await holeEinstellung('stau-fahrt', true),
        'stau-derb': await holeEinstellung('stau-derb', true),
      },
      schaffnerin: await holeEinstellung('schaffnerin', true),
      sprache: await holeEinstellung<Sprache>('sprache', 'de'),
      montag: montagVon(await heutigerLerntag()),
    }
  })
  const [einstellungen, setEinstellungen] = useState(false)
  const ohneTon = useKeinTon()
  useEffect(nachOben, [einstellungen])
  if (!daten) return null
  const { stand } = daten
  // Die Linie, auf der es gerade weitergeht, ist aufgeklappt
  const aktuell =
    pfad.find((e) => (e.grammatik ? !daten.grammatik.has(e.grammatik.id) : !daten.gesammelt.has(e.id)))?.linie ??
    alleLinien.at(-1)
  const pause = stand.pausen.find((p) => montagVon(p) === daten.montag)

  if (einstellungen)
    return (
      <>
      <Kopf>
          <button className="zurueck" onClick={() => setEinstellungen(false)}>
            ‹ {tx('Profil', 'Profile')}
          </button>
          <span className="leiste-titel">{tx('Einstellungen', 'Settings')}</span>
          <span />
      </Kopf>
      <main className="profil einstellungen">
      <section className="bereich">
          <h2 className="abschnitt">{tx('Lernen', 'Learning')}</h2>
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
              <span className="zeile-text">{tx('Klänge', 'Sounds')}
                <small>{tx('Richtig, falsch, geschafft, Motor, automatische Aussprache', 'Right, wrong, done, engine, automatic pronunciation')}</small>
              </span>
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
            <label className="zeile">
              <span className="zeile-text">
                {tx('Musik', 'Music')}
                <small>{tx('Auf der Straße und wenn die Schaffnerin etwas erklärt', 'On the street and when the conductor explains something')}</small>
              </span>
              <input type="checkbox" className="schalter-knopf" checked={daten.musik} onChange={(e) => setzeEinstellung('musik', e.target.checked)} />
            </label>
            <label className="zeile">
              <span className="zeile-text">
                {tx('Umgebung', 'Ambience')}
                <small>{tx('Meer, Vögel und Grillen auf der Straße, sehr leise', 'Sea, birds and crickets on the street, very quiet')}</small>
              </span>
              <input type="checkbox" className="schalter-knopf" checked={daten.umgebung} onChange={(e) => setzeEinstellung('umgebung', e.target.checked)} />
            </label>
            <label className="zeile">
              <span className="zeile-text">
                {tx('Gerade kein Ton', 'Can’t listen now')}
                <small>{tx('Bis morgen ganz still und ohne Höraufgaben, nur auf diesem Gerät', 'Silent and without listening tasks until tomorrow, on this device only')}</small>
              </span>
              <input type="checkbox" className="schalter-knopf" checked={ohneTon} onChange={(e) => keinTonSetzen(e.target.checked)} />
            </label>
          </div>
        </section>

        <section className="bereich">
          <h2 className="abschnitt">{tx('Straße', 'Street')}</h2>
          <div className="gruppe">
            <label className="zeile">
              <span className="zeile-text">
                {tx('Tag und Nacht nach Uhrzeit', 'Day and night by the clock')}
                <small>{tx('Aus: Auf der Straße ist immer heller Tag', 'Off: it is always bright day on the street')}</small>
              </span>
              <input
                type="checkbox"
                className="schalter-knopf"
                checked={daten.tagNacht}
                onChange={(e) => {
                  tagNachtSetzen(e.target.checked)
                  setzeEinstellung('tag-nacht', e.target.checked)
                }}
              />
            </label>
            {(
              [
                ['stau', tx('Stau hinter dem Jeepney', 'Traffic jam behind the jeepney'), tx('Wächst, solange du keine Lektion machst. Jede Lektion löst ein Stück davon auf.', 'Grows while you do no lessons. Every lesson clears part of it.')],
                ['stau-fahrt', tx('Kamerafahrt am Stau entlang', 'Camera ride along the jam'), tx('Höchstens einmal am Tag beim Öffnen, nur bei langem Stau', 'At most once a day when you open the app, only for long jams')],
                ['stau-derb', tx('Derbe Sprüche', 'Rude remarks'), tx('Im Stau wird auch geflucht', 'People in the jam also swear')],
              ] as const
            ).map(([name, titel, klein]) => (
              <label className="zeile" key={name}>
                <span className="zeile-text">
                  {titel}
                  <small>{klein}</small>
                </span>
                <input
                  type="checkbox"
                  className="schalter-knopf"
                  checked={daten.stau[name]}
                  disabled={name !== 'stau' && !daten.stau.stau}
                  onChange={(e) => setzeEinstellung(name, e.target.checked)}
                />
              </label>
            ))}
            <label className="zeile">
              <span className="zeile-text">
                {tx('Schaffnerin', 'Conductor')}
                <small>{tx('Schaut ab und zu vorbei, höchstens einmal am Tag', 'Drops by now and then, at most once a day')}</small>
              </span>
              <input type="checkbox" className="schalter-knopf" checked={daten.schaffnerin} onChange={(e) => setzeEinstellung('schaffnerin', e.target.checked)} />
            </label>
            <button type="button" className="zeile tippbar" onClick={onEinfuehrung}>
              <span className="zeile-text">{tx('Einführung noch einmal ansehen', 'Watch the introduction again')}</span>
              <span className="pfeil" aria-hidden="true">›</span>
            </button>
            {/* Vom Homescreen gibt es keine Adresszeile, die Messseite braucht also einen Weg dorthin */}
            <button type="button" className="zeile tippbar" onClick={() => window.location.assign('?messen')}>
              <span className="zeile-text">{tx('Messen, wie flüssig die Straße läuft', 'Measure how smoothly the street runs')}</span>
              <span className="pfeil" aria-hidden="true">›</span>
            </button>
          </div>
        </section>

        <Abgleich />
        <Sicherung />
        <PruefLink />
      </main>
      </>
    )

  return (
    <>
      <Kopf>
        <span />
        <span className="leiste-titel">{tx('Profil', 'Profile')}</span>
        <button
          className="zahnrad"
          onClick={() => setEinstellungen(true)}
          aria-label={tx('Einstellungen, Abgleich und Sicherung', 'Settings, sync and backup')}
        >
          <ZahnradSymbol />
        </button>
      </Kopf>
    <main className="profil">
      <AbgleichZeile onClick={() => setEinstellungen(true)} />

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
        {daten.gelernt > 0 && <p className="pausentag mit-hoeren">
          <HoerSymbol />
          <span>
            <strong>
              {tx(`${daten.mitTon} von deinen ${daten.gelernt} Wörtern haben Ton`, `${daten.mitTon} of your ${daten.gelernt} words have sound`)}
            </strong>
            <small>
              {daten.mitTon < HOEREN_AB
                ? tx(`Ab ${HOEREN_AB} gibt es im Tab Vokabeln die Übung „Hören“.`, `From ${HOEREN_AB} on, the Words tab offers “Listening”.`)
                : tx('Üben kannst du sie im Tab Vokabeln unter „Hören“.', 'Practise them in the Words tab under “Listening”.')}
            </small>
          </span>
        </p>}
        <p className={`pausentag ${pause ? 'genutzt' : ''}`}>
          <PausenSymbol />
          <span>
            <strong>
              {pause
                ? tx(`Pausentag am ${wochentagLang(pause)} eingesetzt`, `Rest day used on ${wochentagLang(pause)}`)
                : stand.pauseFrei
                  ? tx('Pausentag diese Woche: noch frei', 'Rest day this week: still available')
                  : tx('Pausentag diese Woche: schon weg', 'Rest day this week: already used')}
            </strong>
            <small>
              {pause
                ? tx('Deine Serie läuft weiter. Der Tag zählt nicht mit.', 'Your streak goes on. The day itself doesn’t count.')
                : tx(
                    'Ein verpasster Tag pro Woche (Mo–So) beendet deine Serie nicht. Das passiert von selbst.',
                    'One missed day per week (Mon–Sun) doesn’t end your streak. It works by itself.',
                  )}
            </small>
          </span>
        </p>
      </section>

      <Wochenrueckblick tagesziel={stand.tagesziel} />

      <section className="bereich">
        <h2 className="abschnitt">{tx('Stempelheft', 'Stamp book')}</h2>
        <div className="gruppe klappliste">
          {alleLinien.map((linie) => {
            const halte = vokabelHalte(linie)
            return (
              <Klappe
                key={`${linie}-${linie === aktuell}`}
                offen={linie === aktuell}
                titel={`${tx('Linie', 'Route')} ${linie} · ${linieVon(linie).name}`}
                zahl={`${halte.filter((e) => daten.gesammelt.has(e.id)).length}/${halte.length}`}
              >
                <div className="stempelheft">
                  {halte.map((e) => (
                    <Stempel key={e.id} einheit={e} gesammelt={daten.gesammelt.has(e.id)} />
                  ))}
                </div>
              </Klappe>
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
        <div className="gruppe klappliste">
          {alleLinien.map((linie) => {
            const strecke = halteDerLinie(linie)
            const hier = strecke.flatMap((e) => (e.grammatik ? [e.grammatik] : []))
            if (!hier.length) return null
            const geschafft = hier.filter((g) => daten.grammatik.has(g.id))
            const kommen = hier.filter((g) => !daten.grammatik.has(g.id))
            return (
              <Klappe
                key={`${linie}-${linie === aktuell}`}
                offen={linie === aktuell}
                titel={`${tx('Linie', 'Route')} ${linie} · ${linieVon(linie).name}`}
                zahl={`${hier.filter((g) => daten.grammatik.has(g.id)).length}/${hier.length}`}
              >
                  {[...geschafft, ...kommen.slice(0, 1)].map((g) => {
                    const offen = daten.grammatik.has(g.id)
                    const davor = strecke.slice(0, strecke.findIndex((e) => e.grammatik === g)).findLast((e) => !e.grammatik)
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
                                  `Kommt nach ${davor ? ortVon(davor) : ''} (Linie ${linie})`,
                                  `Comes after ${davor ? ortVon(davor) : ''} (route ${linie})`,
                                )}
                          </small>
                        </span>
                        <span className="pfeil">{offen ? '›' : ''}</span>
                      </button>
                    )
                  })}
                {kommen.length > 1 && (
                  <p className="klappe-rest">
                    {tx(`Danach noch ${kommen.length - 1} weitere auf dieser Linie`, `Then ${kommen.length - 1} more on this route`)}
                  </p>
                )}
              </Klappe>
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

    </main>
    </>
  )
}

const wochentagLang = (tag: string) =>
  new Date(`${tag}T12:00`).toLocaleDateString(tx('de-DE', 'en-GB'), { weekday: 'long' })

/** Abschnitt zum Auf- und Zuklappen; was darin steht, entsteht erst beim Öffnen. */
/** Kopfzeile, bleibt beim Scrollen stehen. Außerhalb von `main`: Am Desktop fließt das in zwei Spalten, dort klebt nichts */
function Kopf({ children }: { children: ReactNode }) {
  return (
    <header className="kleben profil-kopf">
      <div className="leiste">{children}</div>
    </header>
  )
}

function Klappe({
  titel,
  zahl,
  offen: anfangs,
  children,
}: {
  titel: string
  zahl: string
  offen: boolean
  children: ReactNode
}) {
  const [offen, setOffen] = useState(anfangs)
  return (
    <div className={`klappe ${offen ? 'offen' : ''}`}>
      <button className="klappe-kopf" aria-expanded={offen} onClick={() => setOffen(!offen)}>
        <strong>{titel}</strong>
        <span className="set-zahl">{zahl}</span>
        <span className="pfeil" aria-hidden="true">
          ›
        </span>
      </button>
      {offen && <div className="klappe-inhalt">{children}</div>}
    </div>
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
