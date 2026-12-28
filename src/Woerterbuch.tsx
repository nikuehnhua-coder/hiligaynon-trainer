import { Vergleich } from './Vergleich'
import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { wortStaende } from './wortstand'
import { alleWoerter, type Wort } from './vokabeln'
import { Vorlesen } from './Aussprache'
import {
  ausgangssprache,
  bedeutung,
  nutzungName,
  spracheInfo,
  stufeName,
  themaName,
  tx,
  useSprache,
  wortartVon,
} from './sprache'

const einfach = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

// Für die Sortierung: führende Klammern wie „(sich) leihen“ oder „(Groß-)Stadt“ ignorieren
const sortierText = (de: string) => einfach(de.replace(/^\([^)]*\)\s*/, ''))

// Im Hiligaynon oft austauschbar geschrieben: e/i und o/u; Akzente, Bindestriche und Leerzeichen zählen nicht
const lautgleich = (s: string) => einfach(s).replace(/[^a-z0-9]/g, '').replace(/i/g, 'e').replace(/u/g, 'o')

const BESTER = '='

/** Die Suche bleibt stehen, wenn man kurz auf einen anderen Tab geht */
let gemerkt = ''

export default function Woerterbuch({ onZurueck }: { onZurueck?: () => void }) {
  const [suche, setSucheHier] = useState(gemerkt)
  const setSuche = (s: string) => setSucheHier((gemerkt = s))
  const [offen, setOffen] = useState<string | null>(null)
  const sprache = useSprache()
  const staende = useLiveQuery(wortStaende)
  const lernstand = (w: Wort) => {
    const s = staende?.get(w.id)
    return !s ? 'neu' : s.sicher ? 'sicher' : 'lernen'
  }
  const standName = {
    neu: tx('neu', 'new'),
    lernen: tx('am Lernen', 'learning'),
    sicher: tx('sicher', 'solid'),
  }
  const sortiert = useMemo(
    () =>
      [...alleWoerter].sort((a, b) =>
        sortierText(bedeutung(a, false, sprache)).localeCompare(
          sortierText(bedeutung(b, false, sprache)),
          sprache,
        ),
      ),
    [sprache],
  )

  const gruppen = useMemo(() => {
    const q = einfach(suche.trim())
    const wortwoertlich = q
      ? sortiert.filter(
          (w) =>
            [w.hil, bedeutung(w, false, sprache)].some((t) => einfach(t).includes(q)) ||
            // Englisch als Zweitsprache nur am Wortanfang („haus“ soll nicht „exhausted“ finden)
            (sprache !== 'en' &&
              einfach(w.en)
                .split(/[^a-z]+/)
                .some((t) => t.startsWith(q))),
        )
      : sortiert
    // Nichts gefunden: andere Schreibweise versuchen („tobig“ findet „tubig“)
    const klang = lautgleich(q)
    const treffer = !wortwoertlich.length && klang.length > 2 ? sortiert.filter((w) => lautgleich(w.hil).includes(klang)) : wortwoertlich
    const map = new Map<string, Wort[]>()
    // Genaue Treffer (das Wort selbst oder eine seiner Bedeutungen) stehen ganz oben
    const teile = (t: string) =>
      t.split(/[;,]/).map((x) => einfach(x.replace(/\(.*?\)/g, '').replace(/[?!.]/g, '').trim()))
    // „eat“ meint auch „to eat“
    const ohneTo = (t: string) => t.replace(/^to /, '')
    // Je weiter vorn die gesuchte Bedeutung steht, desto besser passt das Wort; Englisch zählt auch im deutschen Wörterbuch, aber danach
    const rang = (w: Wort) => {
      if (einfach(w.hil) === q) return 0
      const en = teile(w.en).map(ohneTo).indexOf(ohneTo(q))
      const eigen = sprache === 'en' ? en : teile(w.de).indexOf(q)
      return eigen >= 0 ? 1 + eigen : en >= 0 ? 20 + en : -1
    }
    const oben = q
      ? treffer
          .map((w) => ({ w, r: rang(w) }))
          .filter((x) => x.r >= 0)
          .sort((a, b) => a.r - b.r || a.w.stufe - b.w.stufe)
          .map((x) => x.w)
      : []
    if (oben.length) map.set(BESTER, oben)
    for (const w of treffer) {
      if (oben.includes(w)) continue
      const b =
        sortierText(bedeutung(w, false, sprache))
          .charAt(0)
          .toUpperCase() || '#'
      if (!map.has(b)) map.set(b, [])
      map.get(b)!.push(w)
    }
    return { liste: [...map.entries()], anzahl: treffer.length }
  }, [suche, sortiert, sprache])

  return (
    <main className="woerterbuch">
      <div className="kleben">
        <div className="leiste">
          {onZurueck ? (
            <button className="zurueck" onClick={onZurueck}>
              ‹ Start
            </button>
          ) : (
            <span />
          )}
          <span className="leiste-titel">{tx('Wörterbuch', 'Dictionary')}</span>
          <span />
        </div>
        <div className="suchfeld">
          <input
            type="search"
            placeholder={tx(
              `Wort suchen (${spracheInfo(sprache).name} oder Hiligaynon)`,
              `Search (${spracheInfo(sprache).name} or Hiligaynon)`,
            )}
            value={suche}
            onChange={(e) => setSuche(e.target.value)}
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
          />
        </div>
        <div className="wb-spalten">
          <span>{spracheInfo(sprache).name}</span>
          <span>Hiligaynon</span>
        </div>
      </div>

      <p className="wb-anzahl">
        <span>
          {suche.trim()
            ? `${gruppen.anzahl} ${tx('Treffer', gruppen.anzahl === 1 ? 'result' : 'results')}`
            : `${gruppen.anzahl} ${tx('Wörter', 'words')}`}
        </span>
        <span className="wb-legende">
          {(['neu', 'lernen', 'sicher'] as const).map((s) => (
            <span key={s}>
              <i className={`stand b-${s}`} /> {standName[s]}
            </span>
          ))}
        </span>
      </p>

      {gruppen.liste.map(([buchstabe, woerter]) => (
        <section key={buchstabe} className="wb-gruppe">
          <h2 className="wb-buchstabe">{buchstabe === BESTER ? tx('Genau', 'Exact match') : buchstabe}</h2>
          <ul className="gruppe">
            {woerter.map((w) => (
              <li key={w.id} className={offen === w.id ? 'wb-eintrag offen' : 'wb-eintrag'}>
                <div className="wb-reihe">
                  <button className="wb-zeile" aria-expanded={offen === w.id} onClick={() => setOffen(offen === w.id ? null : w.id)}>
                    <i className={`stand b-${lernstand(w)}`} role="img" aria-label={standName[lernstand(w)]} title={standName[lernstand(w)]} />
                    <span className="wb-de">{bedeutung(w, false, sprache)}</span>
                    <span className="wb-hil">{w.hil}</span>
                  </button>
                  <Vorlesen wort={w} klein />
                </div>
                {offen === w.id && <Eintrag wort={w} />}
              </li>
            ))}
          </ul>
        </section>
      ))}

      {gruppen.anzahl === 0 && <p className="wb-leer">{tx('Nichts gefunden.', 'Nothing found.')}</p>}
    </main>
  )
}

function Eintrag({ wort }: { wort: Wort }) {
  return (
    <div className="wb-details">
      {ausgangssprache() === 'de' ? (
        <p className="wb-en">{wort.en}</p>
      ) : (
        bedeutung(wort, true) !== bedeutung(wort) && <p className="wb-en">{bedeutung(wort, true)}</p>
      )}
      <p className="wb-meta">
        {[
          wortartVon(wort),
          themaName(wort.thema),
          `${tx('Stufe', 'Level')} ${wort.stufe} (${stufeName(wort.stufe)})`,
        ]
          .filter(Boolean)
          .join(' · ')}
      </p>
      <div className="marken links">
        {wort.nutzung !== 'alltag' && (
          <span className={`marke ${wort.nutzung}`}>{nutzungName(wort.nutzung)}</span>
        )}
        {wort.vertrauen === 'niedrig' && (
          <span className="marke warnung">{tx('unsicher – ungeprüft', 'uncertain – unverified')}</span>
        )}
        {wort.muttersprachler_geprueft && (
          <span className="marke geprueft">{tx('✓ geprüft', '✓ verified')}</span>
        )}
      </div>
      <Vergleich wort={wort} />
      {wort.stattdessen && (
        <p className="stattdessen">
          {tx('Im Alltag sagt man eher', 'People usually say')}: <strong>{wort.stattdessen}</strong>
        </p>
      )}
      {wort.beispiel_hil && (
        <div className="beispiel">
          <p className="hil">{wort.beispiel_hil}</p>
          {wort.beispiel_en && <p className="en">{wort.beispiel_en}</p>}
        </div>
      )}
      {wort.affixe && (
        <p className="wb-klein">
          {tx('Affixe', 'Affixes')}: {tx(wort.affixe, wort.affixe.replaceAll('Bindeglied', 'linker'))}
        </p>
      )}
      <details className="wb-quelle">
        <summary>{wort.notizen ? tx('Quelle und Notizen', 'Source and notes') : tx('Quelle anzeigen', 'Show source')}</summary>
        {wort.quellen.length ? (
          <ul>
            {wort.quellen.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
        ) : (
          <p>{tx('Keine, aus allgemeinem Wissen', 'None, from general knowledge')}</p>
        )}
        {wort.notizen && <p>{tx(wort.notizen, `Research notes (German): ${wort.notizen}`)}</p>}
      </details>
    </div>
  )
}
