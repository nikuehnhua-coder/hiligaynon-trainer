import { tx } from './sprache'
import { useRef, useState } from 'react'
import { backupLaden, backupSpeichern } from './backup'
import { erinnertMerken } from './sicherungsZeit'

export default function Sicherung() {
  const eingabe = useRef<HTMLInputElement>(null)
  const [meldung, setMeldung] = useState<{ text: string; fehler?: boolean } | null>(null)

  async function speichern() {
    const r = await backupSpeichern()
    if (r !== 'abgebrochen') erinnertMerken()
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
      const zahl = (n: number, de: [string, string], en: [string, string]) => n > 0 && tx(`${n} ${de[n === 1 ? 0 : 1]}`, `${n} ${en[n === 1 ? 0 : 1]}`)
      const teile = [
        zahl(r.kartenNeu, ['neue Karte', 'neue Karten'], ['new card', 'new cards']),
        zahl(r.kartenAktualisiert, ['aktualisierte Karte', 'aktualisierte Karten'], ['updated card', 'updated cards']),
        zahl(r.lektionenNeu, ['Lektion', 'Lektionen'], ['lesson', 'lessons']),
        !r.kartenNeu && !r.kartenAktualisiert && zahl(r.wiederholungenNeu, ['Wiederholung', 'Wiederholungen'], ['review', 'reviews']),
      ].filter(Boolean)
      setMeldung({
        text: teile.length
          ? `${tx('Geladen', 'Loaded')}: ${teile.join(', ')}.`
          : tx('Geladen – dein Stand hier war schon aktuell.', 'Loaded – your progress here was already up to date.'),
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
