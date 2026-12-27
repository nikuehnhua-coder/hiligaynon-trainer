import { tx } from './sprache'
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
      <h2 className="abschnitt">{tx('Abgleich zwischen Geräten', 'Sync between devices')}</h2>
      <div className="gruppe innen">
        {!angemeldet ? (
          <>
            <p className="hinweis">
              {tx(
                'Melde dich auf iPhone und Mac mit derselben E-Mail an – dann haben beide automatisch denselben Lernstand.',
                'Sign in on iPhone and Mac with the same email – both then share the same progress automatically.',
              )}
            </p>
            <button className="neben" onClick={anmelden}>
              {tx('Anmelden', 'Sign in')}
            </button>
          </>
        ) : (
          <>
            <p className="status-zeile">
              <span className={`punkt ${punktKlasse(status?.phase)}`} />
              {statusText(status?.phase, status?.error)}
            </p>
            <p className="hinweis">
              {tx('Angemeldet als', 'Signed in as')} {nutzer.email ?? nutzer.userId}
              {lizenz?.type === 'eval' &&
                lizenz.evalDaysLeft !== undefined &&
                tx(
                  ` · Testphase: noch ${lizenz.evalDaysLeft} Tage`,
                  ` · Trial: ${lizenz.evalDaysLeft} days left`,
                )}
              {lizenz?.status === 'expired' &&
                tx(' · Testphase abgelaufen – Abgleich pausiert', ' · Trial expired – sync paused')}
            </p>
            <div className="knopfreihe">
              <button className="neben" onClick={jetzt} disabled={beschaeftigt}>
                {beschaeftigt ? tx('Gleicht ab …', 'Syncing …') : tx('Jetzt abgleichen', 'Sync now')}
              </button>
              <button className="neben" onClick={() => db.cloud.logout()}>
                {tx('Abmelden', 'Sign out')}
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}

/** Zustand des Abgleichs als eine Zeile, auf einen Blick im Profil. */
export function AbgleichZeile({ onClick }: { onClick: () => void }) {
  const nutzer = useObservable(db.cloud.currentUser)
  const status = useObservable(db.cloud.syncState)
  const an = nutzer?.isLoggedIn
  const abgelaufen = an && nutzer?.license?.status === 'expired'
  return (
    <button className="abgleich-zeile" onClick={onClick}>
      <span className={`punkt ${!an ? 'aus' : abgelaufen ? 'fehler' : punktKlasse(status?.phase)}`} />
      <span>
        {!an
          ? tx('Nur auf diesem Gerät, nicht abgeglichen', 'On this device only, not synced')
          : abgelaufen
            ? tx('Abgleich pausiert', 'Sync paused')
            : status?.phase === 'offline'
              ? tx('Offline, gleicht später ab', 'Offline, will sync later')
              : status?.phase === 'error'
                ? tx('Fehler beim Abgleich', 'Sync error')
                : statusText(status?.phase)}
      </span>
      <span className="pfeil">›</span>
    </button>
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
      return tx('Abgeglichen', 'In sync')
    case 'pushing':
    case 'pulling':
    case 'not-in-sync':
    case 'initial':
      return tx('Gleicht ab …', 'Syncing …')
    case 'offline':
      return tx(
        'Offline – gleicht ab, sobald wieder Internet da ist',
        'Offline – will sync once you’re back online',
      )
    case 'error':
      return `${tx('Fehler beim Abgleich', 'Sync error')}${fehler?.message ? `: ${fehler.message}` : ''}`
    default:
      return tx('Verbinde …', 'Connecting …')
  }
}

// ---------- Anmelde-Dialog (ersetzt den englischen Standard-Dialog) ----------

const titel = (): Record<DXCUserInteraction['type'], string> => ({
  email: tx('Anmelden', 'Sign in'),
  otp: tx('Code eingeben', 'Enter code'),
  'message-alert': tx('Hinweis', 'Note'),
  'logout-confirmation': tx('Abmelden?', 'Sign out?'),
  generic: tx('Anmelden', 'Sign in'),
})

const knopf = (): Record<DXCUserInteraction['type'], string> => ({
  email: tx('Code schicken', 'Send code'),
  otp: tx('Anmelden', 'Sign in'),
  'message-alert': 'OK',
  'logout-confirmation': tx('Trotzdem abmelden', 'Sign out anyway'),
  generic: tx('Weiter', 'Continue'),
})

function alertText(a: DXCAlert): string {
  const p = a.messageParams ?? {}
  switch (a.messageCode) {
    case 'OTP_SENT':
      return tx(
        `Wir haben dir einen Code${p.email ? ` an ${p.email}` : ''} geschickt. Schau auch im Spam-Ordner nach.`,
        `We sent you a code${p.email ? ` at ${p.email}` : ''}. Check your spam folder too.`,
      )
    case 'INVALID_OTP':
      return tx('Der Code stimmt nicht. Versuch es nochmal.', 'That code isn’t right. Try again.')
    case 'INVALID_EMAIL':
      return tx('Diese E-Mail-Adresse ist ungültig.', 'This email address is invalid.')
    case 'LICENSE_LIMIT_REACHED':
    case 'NO_SEATS_AVAILABLE':
      return tx('Im kostenlosen Tarif ist kein Platz mehr frei.', 'The free plan has no free seats left.')
    case 'LOGOUT_CONFIRMATION':
      return tx(
        'Es gibt noch Änderungen, die nicht abgeglichen sind. Beim Abmelden gehen sie auf diesem Gerät verloren.',
        'Some changes haven’t synced yet. Signing out will lose them on this device.',
      )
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
        <h2>{titel()[ui.type] ?? ui.title}</h2>
        {ui.type === 'email' && (
          <p className="hinweis">
            {tx(
              'Du bekommst einen Code per E-Mail – kein Passwort nötig.',
              'You’ll get a code by email – no password needed.',
            )}
          </p>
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
            autoComplete={name === 'email' ? 'email' : name === 'otp' ? 'one-time-code' : 'off'}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder={
              name === 'email'
                ? tx('deine@email.de', 'you@email.com')
                : name === 'otp'
                  ? tx('Code aus der E-Mail', 'Code from the email')
                  : (feld.placeholder ?? feld.label)
            }
            value={werte[name] ?? ''}
            onChange={(e) => setWerte((w) => ({ ...w, [name]: e.target.value.replace(/\s+/g, '') }))}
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
              {tx('Abbrechen', 'Cancel')}
            </button>
          )}
          <button type="submit" className="haupt klein">
            {knopf()[ui.type] ?? ui.submitLabel}
          </button>
        </div>
      </form>
    </div>
  )
}
