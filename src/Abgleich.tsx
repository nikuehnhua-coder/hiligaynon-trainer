import { useState } from 'react'
import { useObservable } from 'dexie-react-hooks'
import type { DXCAlert, DXCUserInteraction } from 'dexie-cloud-addon'
import { db } from './db'

/** Bereich auf der Startseite: Anmeldung und Status des Abgleichs zwischen Geräten. */
export default function Abgleich() {
  const nutzer = useObservable(db.cloud.currentUser)
  const status = useObservable(db.cloud.syncState)
  const [beschaeftigt, setBeschaeftigt] = useState(false)

  const angemeldet = nutzer?.isLoggedIn
  const lizenz = nutzer?.license

  async function anmelden() {
    try {
      await db.cloud.login()
    } catch {
      /* abgebrochen */
    }
  }

  async function jetzt() {
    setBeschaeftigt(true)
    try {
      await db.cloud.sync({ purpose: 'pull', wait: true })
    } finally {
      setBeschaeftigt(false)
    }
  }

  return (
    <section className="bereich">
      <h2 className="abschnitt">Abgleich zwischen Geräten</h2>
      <div className="gruppe innen">
        {!angemeldet ? (
          <>
            <p className="hinweis">
              Melde dich auf iPhone und Mac mit derselben E-Mail an – dann haben beide automatisch denselben
              Lernstand.
            </p>
            <button className="neben" onClick={anmelden}>
              Anmelden
            </button>
          </>
        ) : (
          <>
            <p className="status-zeile">
              <span className={`punkt ${punktKlasse(status?.phase)}`} />
              {statusText(status?.phase, status?.error)}
            </p>
            <p className="hinweis">
              Angemeldet als {nutzer.email ?? nutzer.userId}
              {lizenz?.type === 'eval' &&
                lizenz.evalDaysLeft !== undefined &&
                ` · Testphase: noch ${lizenz.evalDaysLeft} Tage`}
              {lizenz?.status === 'expired' && ' · Testphase abgelaufen – Abgleich pausiert'}
            </p>
            <div className="knopfreihe">
              <button className="neben" onClick={jetzt} disabled={beschaeftigt}>
                {beschaeftigt ? 'Gleicht ab …' : 'Jetzt abgleichen'}
              </button>
              <button className="neben" onClick={() => db.cloud.logout()}>
                Abmelden
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}

function punktKlasse(phase?: string) {
  if (phase === 'in-sync') return 'ok'
  if (phase === 'error') return 'fehler'
  if (phase === 'offline') return 'aus'
  return 'laeuft'
}

function statusText(phase?: string, fehler?: Error) {
  switch (phase) {
    case 'in-sync':
      return 'Abgeglichen'
    case 'pushing':
    case 'pulling':
    case 'not-in-sync':
    case 'initial':
      return 'Gleicht ab …'
    case 'offline':
      return 'Offline – gleicht ab, sobald wieder Internet da ist'
    case 'error':
      return `Fehler beim Abgleich${fehler?.message ? `: ${fehler.message}` : ''}`
    default:
      return 'Verbinde …'
  }
}

// ---------- Anmelde-Dialog (ersetzt den englischen Standard-Dialog) ----------

const TITEL: Record<DXCUserInteraction['type'], string> = {
  email: 'Anmelden',
  otp: 'Code eingeben',
  'message-alert': 'Hinweis',
  'logout-confirmation': 'Abmelden?',
  generic: 'Anmelden',
}

const KNOPF: Record<DXCUserInteraction['type'], string> = {
  email: 'Code schicken',
  otp: 'Anmelden',
  'message-alert': 'OK',
  'logout-confirmation': 'Trotzdem abmelden',
  generic: 'Weiter',
}

function alertText(a: DXCAlert): string {
  const p = a.messageParams ?? {}
  switch (a.messageCode) {
    case 'OTP_SENT':
      return `Wir haben dir einen Code${p.email ? ` an ${p.email}` : ''} geschickt. Schau auch im Spam-Ordner nach.`
    case 'INVALID_OTP':
      return 'Der Code stimmt nicht. Versuch es nochmal.'
    case 'INVALID_EMAIL':
      return 'Diese E-Mail-Adresse ist ungültig.'
    case 'LICENSE_LIMIT_REACHED':
    case 'NO_SEATS_AVAILABLE':
      return 'Im kostenlosen Tarif ist kein Platz mehr frei.'
    case 'LOGOUT_CONFIRMATION':
      return 'Es gibt noch Änderungen, die nicht abgeglichen sind. Beim Abmelden gehen sie auf diesem Gerät verloren.'
    default:
      return a.message
  }
}

export function AnmeldeDialog() {
  const ui = useObservable(db.cloud.userInteraction)
  const [werte, setWerte] = useState<Record<string, string>>({})
  if (!ui) return null

  const felder = Object.entries(ui.fields ?? {}) as [
    string,
    { type: string; placeholder?: string; label?: string },
  ][]

  function absenden(e: React.FormEvent) {
    e.preventDefault()
    if (!ui) return
    ui.onSubmit(werte)
    setWerte({})
  }

  return (
    <div className="dialog-hintergrund">
      <form className="dialog" onSubmit={absenden}>
        <h2>{TITEL[ui.type] ?? ui.title}</h2>
        {ui.type === 'email' && (
          <p className="hinweis">Du bekommst einen Code per E-Mail – kein Passwort nötig.</p>
        )}
        {ui.alerts.map((a, i) => (
          <p key={i} className={a.type === 'error' ? 'meldung fehler' : 'meldung'}>
            {alertText(a)}
          </p>
        ))}
        {felder.map(([name, feld], i) => (
          <input
            key={name}
            className="eingabe"
            name={name}
            autoFocus={i === 0}
            type={name === 'email' ? 'email' : 'text'}
            inputMode={name === 'otp' ? 'numeric' : undefined}
            autoComplete={name === 'email' ? 'email' : name === 'otp' ? 'one-time-code' : 'off'}
            autoCapitalize="off"
            placeholder={
              name === 'email'
                ? 'deine@email.de'
                : name === 'otp'
                  ? 'Code aus der E-Mail'
                  : (feld.placeholder ?? feld.label)
            }
            value={werte[name] ?? ''}
            onChange={(e) => setWerte((w) => ({ ...w, [name]: e.target.value.trim() }))}
          />
        ))}
        <div className="knopfreihe">
          {ui.cancelLabel !== null && ui.type !== 'message-alert' && (
            <button
              type="button"
              className="neben"
              onClick={() => {
                setWerte({})
                ui.onCancel()
              }}
            >
              Abbrechen
            </button>
          )}
          <button type="submit" className="haupt klein">
            {KNOPF[ui.type] ?? ui.submitLabel}
          </button>
        </div>
      </form>
    </div>
  )
}
