import { tx } from './sprache'
import { useRef, useState } from 'react'
import { backupLaden, backupSpeichern } from './backup'

export default function Sicherung() {
  const eingabe = useRef<HTMLInputElement>(null)
  const [meldung, setMeldung] = useState<{ text: string; fehler?: boolean } | null>(null)

  async function speichern() {
    const r = await backupSpeichern()
    if (r === 'heruntergeladen')
      setMeldung({
        text: tx(
          'Gesichert – die Datei liegt in deinen Downloads.',
          'Saved – the file is in your Downloads.',
        ),
      })
    if (r === 'geteilt') setMeldung({ text: tx('Gesichert.', 'Saved.') })
  }

  async function laden(datei: File | undefined) {
    if (!datei) return
    try {
      const r = await backupLaden(datei)
      const geaendert = r.kartenNeu + r.kartenAktualisiert
      setMeldung({
        text: geaendert
          ? tx(
              `Geladen: ${r.kartenNeu} neue und ${r.kartenAktualisiert} aktualisierte Karten.`,
              `Loaded: ${r.kartenNeu} new and ${r.kartenAktualisiert} updated cards.`,
            )
          : tx(
              'Geladen – dein Stand hier war schon aktuell.',
              'Loaded – your progress here was already up to date.',
            ),
      })
    } catch (e) {
      setMeldung({ text: (e as Error).message, fehler: true })
    } finally {
      if (eingabe.current) eingabe.current.value = ''
    }
  }

  return (
    <section className="bereich">
      <h2 className="abschnitt">{tx('Lernstand sichern', 'Back up progress')}</h2>
      <div className="gruppe innen">
        <div className="knopfreihe">
          <button className="neben" onClick={speichern}>
            {tx('Sichern', 'Save')}
          </button>
          <button className="neben" onClick={() => eingabe.current?.click()}>
            {tx('Laden', 'Load')}
          </button>
          <input
            ref={eingabe}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => laden(e.target.files?.[0])}
          />
        </div>
        {meldung && <p className={meldung.fehler ? 'meldung fehler' : 'meldung'}>{meldung.text}</p>}
        <p className="hinweis">
          {tx(
            'Sichern erstellt eine Datei mit deinem Lernstand – als Backup oder um ihn auf ein anderes Gerät zu bringen. Beim Laden wird zusammengeführt: Pro Wort gilt der zuletzt geübte Stand.',
            'Save creates a file with your progress – as a backup or to move it to another device. Loading merges: for each word, the most recently practised state wins.',
          )}
        </p>
      </div>
    </section>
  )
}
