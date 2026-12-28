import { useEffect, useState } from 'react'
import { backupSpeichern } from './backup'
import { db } from './db'
import { faelligAb, erinnertMerken, erinnertZuletzt } from './sicherungsZeit'
import { tx } from './sprache'

/** Sanfte Erinnerung unter dem Startknopf, höchstens einmal im Monat: Wer nicht angemeldet ist, hat den Lernstand nur auf diesem Gerät. */
export default function SicherungsHinweis() {
  const [zeigen, setZeigen] = useState(false)
  useEffect(() => {
    // Erst nach ein paar Sekunden: So lange braucht die Anmeldung, bis sie wieder bekannt ist
    const t = window.setTimeout(async () => {
      if (db.cloud.currentUser.value?.isLoggedIn) return
      const erste = await db.lektionslog.orderBy('zeit').first()
      if (!faelligAb({ jetzt: Date.now(), ersteLektion: erste?.zeit, karten: await db.karten.count(), zuletzt: erinnertZuletzt() })) return
      erinnertMerken()
      setZeigen(true)
    }, 6000)
    return () => window.clearTimeout(t)
  }, [])
  if (!zeigen) return null
  const zu = () => setZeigen(false)
  return (
    <section className="sicherungs-hinweis" role="status">
      <button className="schliessen" onClick={zu} aria-label={tx('Hinweis schließen', 'Dismiss')}>
        ✕
      </button>
      <p>
        <strong>{tx('Dein Lernstand liegt nur auf diesem Gerät.', 'Your progress is only on this device.')}</strong>{' '}
        {tx('Angemeldet bleibt er dir auch auf einem neuen Handy.', 'Sign in to keep it, even on a new phone.')}
      </p>
      <div className="knopfreihe">
        <button className="neben" onClick={() => void db.cloud.login().then(zu, () => {})}>
          {tx('Anmelden', 'Sign in')}
        </button>
        <button className="neben" onClick={() => void backupSpeichern().then((r) => r !== 'abgebrochen' && zu(), () => {})}>
          {tx('Als Datei sichern', 'Save as file')}
        </button>
      </div>
    </section>
  )
}
