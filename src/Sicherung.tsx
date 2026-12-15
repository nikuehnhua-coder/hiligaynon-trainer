import { useRef, useState } from 'react'
import { backupLaden, backupSpeichern } from './backup'

export default function Sicherung() {
  const eingabe = useRef<HTMLInputElement>(null)
  const [meldung, setMeldung] = useState<{ text: string; fehler?: boolean } | null>(null)

  async function speichern() {
    const r = await backupSpeichern()
    if (r === 'heruntergeladen') setMeldung({ text: 'Gesichert – die Datei liegt in deinen Downloads.' })
    if (r === 'geteilt') setMeldung({ text: 'Gesichert.' })
  }

  async function laden(datei: File | undefined) {
    if (!datei) return
    try {
      const r = await backupLaden(datei)
      const geaendert = r.kartenNeu + r.kartenAktualisiert
      setMeldung({
        text: geaendert
          ? `Geladen: ${r.kartenNeu} neue und ${r.kartenAktualisiert} aktualisierte Karten.`
          : 'Geladen – dein Stand hier war schon aktuell.',
      })
    } catch (e) {
      setMeldung({ text: (e as Error).message, fehler: true })
    } finally {
      if (eingabe.current) eingabe.current.value = ''
    }
  }

  return (
    <section className="bereich">
      <h2 className="abschnitt">Lernstand sichern</h2>
      <div className="gruppe innen">
        <div className="knopfreihe">
          <button className="neben" onClick={speichern}>
            Sichern
          </button>
          <button className="neben" onClick={() => eingabe.current?.click()}>
            Laden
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
          Sichern erstellt eine Datei mit deinem Lernstand – als Backup oder um ihn auf ein anderes Gerät zu
          bringen. Beim Laden wird zusammengeführt: Pro Wort gilt der zuletzt geübte Stand.
        </p>
      </div>
    </section>
  )
}
