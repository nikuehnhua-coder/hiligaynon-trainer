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
  wortartName,
} from './sprache'

const einfach = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

// Für die Sortierung: führende Klammern wie „(sich) leihen“ oder „(Groß-)Stadt“ ignorieren
const sortierText = (de: string) => einfach(de.replace(/^\([^)]*\)\s*/, ''))

// Im Hiligaynon oft austauschbar geschrieben: e/i und o/u; Akzente, Bindestriche und Leerzeichen zählen nicht
const lautgleich = (s: string) => einfach(s).replace(/[^a-z0-9]/g, '').replace(/i/g, 'e').replace(/u/g, 'o')

const BESTER = '='

export default function Woerterbuch({ onZurueck }: { onZurueck?: () => void }) {
  const [suche, setSuche] = useState('')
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
    const genau = (w: Wort) =>
      einfach(w.hil) === q ||
      // „eat“ meint auch „to eat“
      bedeutung(w, false, sprache)
        .split(/[;,]/)
        .some(
          (t) =>
            einfach(
              t
                .replace(/\(.*?\)/g, '')
                .replace(/[?!.]/g, '')
                .trim()
                .replace(sprache === 'en' ? /^to /i : /^$/, ''),
            ) === (sprache === 'en' ? q.replace(/^to /, '') : q),
        )
    const oben = q ? treffer.filter(genau) : []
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
          wort.wortart && wortartName(wort.wortart),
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
      {wort.notizen && ausgangssprache() === 'de' && <p className="notiz">{wort.notizen}</p>}
      {wort.affixe && (
        <p className="wb-klein">
          {tx('Affixe', 'Affixes')}: {tx(wort.affixe, wort.affixe.replaceAll('Bindeglied', 'linker'))}
        </p>
      )}
      <details className="wb-quelle">
        <summary>{tx('Quelle anzeigen', 'Show source')}</summary>
        {wort.quellen.length ? (
          <ul>
            {wort.quellen.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
        ) : (
          <p>{tx('Keine, aus allgemeinem Wissen', 'None, from general knowledge')}</p>
        )}
      </details>
      {wort.notizen && ausgangssprache() === 'en' && (
        <p className="wb-klein">Research notes (German): {wort.notizen}</p>
      )}
    </div>
  )
}
