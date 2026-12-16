import { Schieber } from './Schalter'
import { useEffect, useState } from 'react'
import Pfad from './Pfad'
import Lektion from './Lektion'
import Lernsitzung from './Lernsitzung'
import Profil from './Profil'
import Woerterbuch from './Woerterbuch'
import { AnmeldeDialog } from './Abgleich'
import type { Lektion as LektionT } from './lernpfad'

type Tab = 'pfad' | 'woerterbuch' | 'profil'
type Vollbild = { art: 'lektion'; lektion: LektionT } | { art: 'wiederholen' } | null

export default function App() {
  const [tab, setTab] = useState<Tab>('pfad')
  const [vollbild, setVollbild] = useState<Vollbild>(null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [tab, vollbild])

  if (vollbild)
    return (
      <div className="app">
        {vollbild.art === 'lektion' ? (
          <Lektion key={vollbild.lektion.id} lektion={vollbild.lektion} onEnde={() => setVollbild(null)} />
        ) : (
          <Lernsitzung onEnde={() => setVollbild(null)} />
        )}
        <AnmeldeDialog />
      </div>
    )

  return (
    <div className="app mit-tabs">
      {tab === 'pfad' && (
        <Pfad
          onLektion={(lektion) => setVollbild({ art: 'lektion', lektion })}
          onWiederholen={() => setVollbild({ art: 'wiederholen' })}
        />
      )}
      {tab === 'woerterbuch' && <Woerterbuch />}
      {tab === 'profil' && <Profil />}

      <nav className="tabs">
        <div className="tabs-innen">
          <Schieber
            index={['pfad', 'woerterbuch', 'profil'].indexOf(tab)}
            anzahl={3}
            className="tab-schieber"
          />
          <TabKnopf aktiv={tab === 'pfad'} onClick={() => setTab('pfad')} text="Lernen">
            <path d="M5 20c0-4 3-5 7-6s7-2 7-6" fill="none" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="5" cy="20" r="2.4" />
            <circle cx="12" cy="13.6" r="2.4" />
            <circle cx="19" cy="5" r="2.4" />
          </TabKnopf>
          <TabKnopf aktiv={tab === 'woerterbuch'} onClick={() => setTab('woerterbuch')} text="Wörterbuch">
            <path d="M12 6.5C10.2 5 7.6 4.4 3.5 4.5v13.2c4 0 6.6.6 8.5 2 1.9-1.4 4.5-2 8.5-2V4.5c-4.1-.1-6.7.5-8.5 2Z" />
          </TabKnopf>
          <TabKnopf aktiv={tab === 'profil'} onClick={() => setTab('profil')} text="Profil">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20.5c.8-4 4-6 8-6s7.2 2 8 6Z" />
          </TabKnopf>
        </div>
      </nav>
      <AnmeldeDialog />
    </div>
  )
}

function TabKnopf({
  aktiv,
  onClick,
  text,
  children,
}: {
  aktiv: boolean
  onClick: () => void
  text: string
  children: React.ReactNode
}) {
  return (
    <button
      className={`tab ${aktiv ? 'aktiv' : ''}`}
      onClick={onClick}
      aria-current={aktiv ? 'page' : undefined}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {children}
      </svg>
      <span>{text}</span>
    </button>
  )
}
