// Tab „Vokabeln“: Sets üben – fällige Wörter, schwere Wörter und alles nach Linie, Thema oder Stufe.
import { useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Vorlesen } from './Aussprache'
import { db, holeEinstellung, setzeEinstellung } from './db'
import { stempelLesen } from './stempel'
import { andereRichtung, anzahlIn, NEU_JE_RUNDE, zaehlen, type Heute } from './lernen'
import { useBreit } from './Fahrplan'
import { nurRichtung, Segmente } from './Schalter'
import {
  baueSets,
  erreichteHalte,
  faelligeWoerter,
  fortschrittVon,
  schwereWoerter,
  verwechselteWoerter,
  type Gruppierung,
  type SetFortschritt,
  type VokabelSet,
} from './sets'
import { anzahl, bedeutung, tx, useSprache } from './sprache'
import { HOEREN_AB, zahlMitTon } from './hoerplan'
import { HoerSymbol, KartenSymbol, TauschSymbol, TestSymbol, UhrSymbol, Wiederholen } from './Symbole'
import { ThemenIcon } from './ThemenIcons'
import { paareLaden, SITZT_NACH, type Paar } from './verwechslung'
import { wortStaende, type WortStand } from './wortstand'
import { bestzeitId } from './Zuordnen'

export type SetModus = 'lernen' | 'karten' | 'test' | 'zuordnen'

export default function Vokabeln({
  heute,
  setId,
  onSet,
  onStart,
  onHoeren,
}: {
  heute: Heute | undefined
  onHoeren: () => void
  setId: string | null // gerade geöffnetes Set
  onSet: (id: string | null) => void
  onStart: (modus: SetModus, set: VokabelSet | null) => void // null = alles, was fällig ist
}) {
  const daten = useLiveQuery(async () => {
    const staende = await wortStaende()
    const gelernt = new Set(staende.keys())
    return {
      staende,
      gelernt,
      stempel: await stempelLesen(gelernt),
      paare: await paareLaden(),
      art: await holeEinstellung<Gruppierung>('set-gruppierung', 'linie'),
      alle: await holeEinstellung('alle-sets', false),
      bestzeiten: new Map(
        (await db.einstellungen.where('schluessel').startsWith('bestzeit:').toArray()).map((e) => [
          e.schluessel,
          Number(e.wert),
        ]),
      ),
    }
  })

  const gruppen = useMemo(
    () =>
      daten
        ? baueSets(daten.art, daten.alle ? null : erreichteHalte(daten.gelernt, daten.stempel))
        : [],
    [daten],
  )
  const schwer = useMemo(() => (daten ? schwereWoerter(daten.staende) : null), [daten])

  const verwechselt = useMemo(() => (daten ? verwechselteWoerter(daten.paare) : null), [daten])
  const breit = useBreit()
  const sprache = useSprache()

  if (!daten || !heute || !schwer || !verwechselt) return null
  const sets = gruppen.flatMap((g) => g.sets)
  const gewaehlt = [schwer, verwechselt, ...sets].find((s) => s.id === setId)
  // Am Desktop ist rechts immer etwas offen: was heute dran ist, sonst verwechselte oder schwere Wörter, sonst das
  // erste Set, in dem noch etwas neu ist
  const vorschlag = () =>
    heute.anzahl
      ? faelligeWoerter(heute.woerter, daten.staende)
      : [verwechselt, schwer].find((s) => s.woerter.length) ??
        sets.find((s) => fortschrittVon(s.woerter, daten.staende).neu) ??
        sets[0]
  const offen = gewaehlt ?? (breit ? vorschlag() : undefined)
  const gelernt = daten.gelernt.size
  const mitTon = zahlMitTon(daten.gelernt)
  const nur = nurRichtung(heute.wahl, sprache)
  const schwerFaellig = anzahlIn(heute, schwer.woerter)

  return (
    <main className={`vokabeln ${gewaehlt ? 'set-offen' : ''}`}>
      <div className="leiste">
        {gewaehlt ? (
          <button className="zurueck set-zurueck" onClick={() => onSet(null)}>
            ‹ Sets
          </button>
        ) : (
          <span />
        )}
        <span className="leiste-titel">{tx('Vokabeln', 'Words')}</span>
        <span />
      </div>

      <div className="vk-spalten">
        <div className="vk-liste">
          <button
            className={`wiederholen-karte vk-faellig ${offen?.id === 'faellig' ? 'aktiv' : ''}`}
            disabled={heute.anzahl === 0}
            onClick={() => onStart('lernen', null)}
          >
            <span className="wk-symbol">
              <Wiederholen />
            </span>
            <span className="zeile-text">
              <strong>{tx('Fällig heute', 'Due today')}</strong>
              <small>
                {heute.anzahl > 0
                  ? `${anzahl(heute.anzahl, 'Wort', 'Wörter', 'word', 'words')} · ${nur ?? tx('+1 XP je Antwort', '+1 XP per answer')}`
                  : gelernt > 0
                    ? `${fertigText(heute)}${nur ? ` · ${nur}` : ''}`
                    : tx('Kommt nach deiner ersten Lektion', 'Comes after your first lesson')}
              </small>
            </span>
            {heute.anzahl > 0 && <span className="pfeil">›</span>}
          </button>
          <button className="zeile set-zeile gruppe vk-hoeren" disabled={mitTon < HOEREN_AB} onClick={onHoeren}>
            <span className="vk-hoer-symbol">
              <HoerSymbol />
            </span>
            <span className="zeile-text">
              <strong>{tx('Hören', 'Listening')}</strong>
              <small className="set-unter">
                {mitTon < HOEREN_AB
                  ? tx(
                      `Noch ${anzahl(HOEREN_AB - mitTon, 'gelerntes Wort', 'gelernte Wörter', '', '')} mit Ton, dann geht es los`,
                      `${anzahl(HOEREN_AB - mitTon, '', '', 'more learned word', 'more learned words')} with sound until this opens`,
                    )
                  : tx(`${mitTon} deiner Wörter mit Ton`, `${mitTon} of your words with sound`)}
              </small>
            </span>
            {mitTon >= HOEREN_AB && <span className="pfeil">›</span>}
          </button>
          <SetZeile
            set={schwer}
            symbol={<span className="vk-schwer-symbol">!</span>}
            unter={
              schwer.woerter.length
                ? `${anzahl(schwer.woerter.length, 'Wort', 'Wörter', 'word', 'words')} · ${
                    schwerFaellig ? tx(`${schwerFaellig} fällig`, `${schwerFaellig} due`) : tx('für heute fertig', 'done for today')
                  }`
                : tx('Gerade keine – gut so', 'None right now – well done')
            }
            aktiv={offen?.id === 'schwer'}
            gesperrt={schwer.woerter.length === 0}
            onClick={() => onSet('schwer')}
          />
          {verwechselt.woerter.length > 0 && (
            <SetZeile
              set={verwechselt}
              symbol={
                <span className="vk-tausch-symbol">
                  <TauschSymbol />
                </span>
              }
              unter={anzahl(daten.paare.length, 'Wortpaar', 'Wortpaare', 'pair', 'pairs')}
              aktiv={offen?.id === 'verwechselt'}
              onClick={() => onSet('verwechselt')}
            />
          )}

          <Segmente
            werte={[
              { wert: 'linie' as Gruppierung, text: tx('Linie', 'Route') },
              { wert: 'thema' as Gruppierung, text: tx('Thema', 'Topic') },
              { wert: 'stufe' as Gruppierung, text: tx('Stufe', 'Level') },
            ]}
            aktiv={daten.art}
            onWahl={(w) => {
              onSet(null)
              setzeEinstellung('set-gruppierung', w)
            }}
          />

          {gruppen.filter((g) => g.sets.length > 0).map((g) => (
            <section key={g.titel} className="vk-gruppe">
              {daten.art === 'linie' && <h2 className="abschnitt">{g.titel}</h2>}
              <div className="gruppe">
                {g.sets.map((s) => (
                  <SetZeile
                    key={s.id}
                    set={s}
                    fortschritt={fortschrittVon(s.woerter, daten.staende)}
                    aktiv={offen?.id === s.id}
                    onClick={() => onSet(s.id)}
                  />
                ))}
              </div>
            </section>
          ))}

          <label className="gruppe zeile vk-alle">
            <span className="zeile-text">
              {tx('Alle Sets anzeigen', 'Show all sets')}
              <small>
                {tx('Auch Halte, die du noch nicht erreicht hast', 'Including stops you haven’t reached yet')}
              </small>
            </span>
            <input
              type="checkbox"
              className="schalter-knopf"
              checked={daten.alle}
              onChange={(e) => setzeEinstellung('alle-sets', e.target.checked)}
            />
          </label>
        </div>

        <div className="vk-detail">
          {offen ? (
            <SetAnsicht
              key={offen.id}
              set={offen}
              staende={daten.staende}
              heute={heute}
              bestzeit={daten.bestzeiten.get(bestzeitId(offen.id))}
              onStart={(m) => onStart(m, offen.id === 'faellig' && m === 'lernen' ? null : offen)}
            />
          ) : (
            <p className="vk-leer">
              {tx('Wähle links ein Set zum Üben.', 'Pick a set on the left to practise.')}
            </p>
          )}
        </div>
      </div>
    </main>
  )
}

const fertigText = (heute: Heute) =>
  heute.spaeter
    ? tx(`Gerade fertig, heute kommen noch ${heute.spaeter}`, `Done for now, ${heute.spaeter} more later today`)
    : tx('Für heute fertig', 'Done for today')

const begriffe = () => [
  [tx('Neu', 'New'), tx('Hattest du noch nie.', 'You haven’t seen it yet.')],
  [tx('Am Lernen', 'Learning'), tx('Kommt in immer größeren Abständen wieder.', 'Comes back at longer and longer intervals.')],
  [tx('Fällig', 'Due'), tx('Heute ist ein guter Tag, es aufzufrischen, bevor du es vergisst.', 'Today is a good day to refresh it before you forget it.')],
  [tx('Schwer', 'Difficult'), tx('War zuletzt öfter falsch. Zweimal gewusst, und es ist wieder normal.', 'Was wrong a few times lately. Get it right twice and it’s back to normal.')],
  [tx('Sicher', 'Solid'), tx('Kommt erst nach drei Wochen oder später wieder.', 'Won’t come back for three weeks or more.')],
]

/** Balken: sicher / am Lernen / neu */
function SetBalken({ f }: { f: SetFortschritt }) {
  const n = Math.max(1, f.neu + f.lernen + f.sicher)
  return (
    <span className="set-balken" aria-hidden="true">
      <i className="b-sicher" style={{ width: `${(100 * f.sicher) / n}%` }} />
      <i className="b-lernen" style={{ width: `${(100 * f.lernen) / n}%` }} />
    </span>
  )
}

function SetZeile({
  set,
  fortschritt,
  symbol,
  unter,
  aktiv,
  gesperrt,
  onClick,
}: {
  set: VokabelSet
  fortschritt?: SetFortschritt
  symbol?: React.ReactNode
  unter?: string
  aktiv: boolean
  gesperrt?: boolean
  onClick: () => void
}) {
  return (
    <button
      className={`zeile set-zeile ${symbol ? 'gruppe' : ''} ${aktiv ? 'aktiv' : ''}`}
      disabled={gesperrt}
      onClick={onClick}
    >
      {symbol ?? (
        <span className="set-symbol" style={{ '--set-farbe': set.farbe } as React.CSSProperties}>
          {set.thema ? <ThemenIcon thema={set.thema} /> : <b>{set.titel.split(' ').at(-1)}</b>}
        </span>
      )}
      <span className="zeile-text">
        <strong>{set.titel}</strong>
        <small className="set-unter">{unter ?? set.unter}</small>
        {fortschritt && <SetBalken f={fortschritt} />}
      </span>
      {fortschritt && (
        <span className="set-zahl">
          {fortschritt.lernen + fortschritt.sicher}/{set.woerter.length}
        </span>
      )}
      {!gesperrt && <span className="pfeil">›</span>}
    </button>
  )
}

function SetAnsicht({
  set,
  staende,
  heute,
  bestzeit,
  onStart,
}: {
  set: VokabelSet
  staende: Map<string, WortStand>
  heute: Heute
  bestzeit?: number
  onStart: (m: SetModus) => void
}) {
  const f = fortschrittVon(set.woerter, staende)
  const faellig = anzahlIn(heute, set.woerter)
  const sprache = useSprache()
  const nur = nurRichtung(heute.wahl, sprache)
  // Dieselbe Zählung wie in der Übung, nur für dieses Set
  const imSet = useLiveQuery(async () => {
    const ids = new Set(set.woerter.map((w) => w.id))
    const andere = heute.wahl === 'beide' ? 0 : (await zaehlen(andereRichtung(heute.wahl), ids)).anzahl
    return { spaeter: (await zaehlen(heute.wahl, ids)).spaeter, andere }
  }, [set, heute])
  const fertig = !set.paare && faellig === 0 && f.neu === 0
  const modi: { modus: SetModus; name: string; text: string; symbol: React.ReactNode; aus?: boolean }[] = [
    {
      modus: 'lernen',
      name: tx('Lernen', 'Learn'),
      text: set.paare
        ? tx('erst vergleichen, dann mischen', 'compare first, then mix')
        : faellig > 0
          ? tx(`${faellig} fällig`, `${faellig} due`)
          : f.neu > 0
            ? tx(
                f.neu > NEU_JE_RUNDE ? `${NEU_JE_RUNDE} von ${f.neu} neuen` : anzahl(f.neu, 'neues Wort', 'neue Wörter', '', ''),
                f.neu > NEU_JE_RUNDE ? `${NEU_JE_RUNDE} of ${f.neu} new` : anzahl(f.neu, '', '', 'new word', 'new words'),
              )
            : imSet?.spaeter
              ? tx('gerade fertig', 'done for now')
              : tx('für heute fertig', 'done for today'),
      symbol: <Wiederholen />,
      aus: fertig && !imSet?.andere,
    },
    {
      modus: 'karten',
      name: tx('Karteikarten', 'Flashcards'),
      text: tx('umdrehen & wischen', 'flip & swipe'),
      symbol: <KartenSymbol />,
    },
    {
      modus: 'test',
      name: 'Test',
      text: tx('Auswahl + Tippen', 'choice + typing'),
      symbol: <TestSymbol />,
    },
    {
      modus: 'zuordnen',
      name: tx('Zuordnen', 'Match'),
      text: bestzeit
        ? tx(`Bestzeit ${bestzeit.toFixed(1).replace('.', ',')} s`, `Best ${bestzeit.toFixed(1)} s`)
        : tx('gegen die Zeit', 'against the clock'),
      symbol: <UhrSymbol />,
      aus: set.woerter.length < 4,
    },
  ]
  const schwere = set.woerter.filter((w) => staende.get(w.id)?.schwer && !staende.get(w.id)?.sicher).length
  return (
    <section className="set-ansicht">
      <header className="set-kopf">
        <h2>{set.titel}</h2>
        <p>
          {set.unter} ·{' '}
          {set.paare
            ? anzahl(set.paare.length, 'Wortpaar', 'Wortpaare', 'pair', 'pairs')
            : anzahl(set.woerter.length, 'Wort', 'Wörter', 'word', 'words')}
        </p>
        <SetBalken f={f} />
        <p className="set-legende">
          <span className="b-sicher">
            {f.sicher} {tx('sicher', 'solid')}
          </span>
          <span className="b-lernen">
            {f.lernen} {tx('am Lernen', 'learning')}
          </span>
          <span className="b-neu">
            {f.neu} {tx('neu', 'new')}
          </span>
          {schwere > 0 && schwere < set.woerter.length && (
            <span className="b-schwer">
              {tx(`davon ${schwere} schwer`, `${schwere} of them difficult`)}
            </span>
          )}
        </p>
        <details className="set-woerterklaerung">
          <summary>{tx('Was heißt das?', 'What does this mean?')}</summary>
          <dl>
            {begriffe().map(([wort, text]) => (
              <div key={wort}>
                <dt>{wort}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </details>
      </header>
      <div className="set-modi">
        {modi.map((m) => (
          <button key={m.modus} className={`set-modus m-${m.modus}`} disabled={m.aus} onClick={() => onStart(m.modus)}>
            {m.symbol}
            <strong>{m.name}</strong>
            <small>{m.text}</small>
          </button>
        ))}
      </div>
      {(fertig || nur) && (
        <p className="set-hinweis">
          {fertig && imSet
            ? `${
                imSet.spaeter
                  ? tx(
                      `${anzahl(imSet.spaeter, 'Wort wird', 'Wörter werden', '', '')} heute noch fällig.`,
                      `${anzahl(imSet.spaeter, '', '', 'word', 'words')} will be due later today.`,
                    )
                  : tx('Hier ist für heute alles wiederholt.', 'Everything here is reviewed for today.')
              } ${tx(
                'Karteikarten, Test und Zuordnen gehen trotzdem, so oft du magst.',
                'Flashcards, test and matching still work, as often as you like.',
              )}`
            : tx(`Gezählt wird ${nur}, wie beim Lernen eingestellt.`, `Counting ${nur}, as set while learning.`)}
        </p>
      )}
      {set.paare && <PaarListe paare={set.paare} />}
      <h3 className="abschnitt">{tx('Wörter in diesem Set', 'Words in this set')}</h3>
      <ul className="gruppe set-woerter">
        {set.woerter.map((w) => {
          const s = staende.get(w.id)
          const stand = !s ? 'neu' : s.sicher ? 'sicher' : s.schwer ? 'schwer' : 'lernen'
          return (
            <li key={w.id}>
              <i
                className={`stand b-${stand}`}
                title={
                  {
                    neu: tx('neu', 'new'),
                    lernen: tx('am Lernen', 'learning'),
                    sicher: tx('sicher', 'solid'),
                    schwer: tx('schwer', 'difficult'),
                  }[stand]
                }
              />
              <span className="set-hil">{w.hil}</span>
              <span className="set-de">{bedeutung(w)}</span>
              <Vorlesen wort={w} klein />
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** Die vertauschten Paare und wie weit sie schon sind. */
function PaarListe({ paare }: { paare: Paar[] }) {
  return (
    <>
      <h3 className="abschnitt">{tx('Diese Paare', 'These pairs')}</h3>
      <ul className="gruppe paar-liste">
        {paare.map((p) => (
          <li key={p.id}>
            {[p.a, p.b].map((w) => (
              <span key={w.id}>
                <b className="set-hil">{w.hil}</b>
                <small>{bedeutung(w)}</small>
              </span>
            ))}
            <TauschSymbol />
            <small className="paar-weit">
              {p.sauber
                ? tx(
                    `${p.sauber} von ${SITZT_NACH} Tagen fehlerfrei`,
                    `${p.sauber} of ${SITZT_NACH} days without a mistake`,
                  )
                : tx(`${p.mal}-mal vertauscht`, `mixed up ${p.mal} times`)}
            </small>
          </li>
        ))}
      </ul>
    </>
  )
}
