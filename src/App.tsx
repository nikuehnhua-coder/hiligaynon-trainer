import { Schieber } from './Schalter'
import { useEffect, useState } from 'react'
import Strassenpfad from './Strassenpfad'
import Lektion from './Lektion'
import Lernsitzung from './Lernsitzung'
import { useLiveQuery } from 'dexie-react-hooks'
import Vokabeln, { type SetModus } from './VokabelTab'
import Karteikarten from './Karteikarten'
import SetTest from './SetTest'
import Zuordnen from './Zuordnen'
import type { VokabelSet } from './sets'
import { faelligAnzahl } from './lernen'
import Einstufung from './Einstufung'
import Grammatik from './Grammatik'
import type { Grammatik as GrammatikT } from './grammatikDaten'
import Profil from './Profil'
import Woerterbuch from './Woerterbuch'
import { AnmeldeDialog } from './Abgleich'
import type { Lektion as LektionT } from './lernpfad'
import { tx, useSpracheGeladen } from './sprache'
import { randfarbe } from './geraet'
import { aktualisierungPausieren } from './aktualisierung'

const KURZ_MINUTEN = 5 // „5 Minuten“ für unterwegs
const TABS = ['pfad', 'vokabeln', 'woerterbuch', 'profil'] as const
type Tab = (typeof TABS)[number]
type Vollbild =
  | { art: 'lektion'; lektion: LektionT }
  | { art: SetModus; set: VokabelSet | null; minuten?: number }
  | { art: 'einstufung'; stufe: number }
  | { art: 'grammatik'; grammatik: GrammatikT; nurLesen?: boolean }
  | null

export default function App() {
  const [tab, setTab] = useState<Tab>('pfad')
  const [profilNr, setProfilNr] = useState(0) // Tipp auf „Profil“ führt aus den Einstellungen zurück
  const [vollbild, setVollbild] = useState<Vollbild>(null)

  const [setId, setSetId] = useState<string | null>(null) // im Vokabel-Tab geöffnetes Set
  const faellig = useLiveQuery(() => faelligAnzahl('beide')) ?? 0

  const sprache = useSpracheGeladen()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [tab, vollbild, setId])

  // Fläche hinter der Statusleiste: Himmel auf der Startseite, sonst die Farbe der jeweiligen Seite
  useEffect(() => randfarbe(vollbild ? 'sand' : tab === 'pfad' ? 'himmel' : 'meer'), [tab, vollbild])

  useEffect(() => aktualisierungPausieren(vollbild !== null), [vollbild])

  if (!sprache) return null // erst zeichnen, wenn die App-Sprache feststeht

  if (vollbild)
    return (
      <div className="app" key={sprache}>
        {vollbild.art === 'lektion' ? (
          <Lektion key={vollbild.lektion.id} lektion={vollbild.lektion} onEnde={() => setVollbild(null)} />
        ) : vollbild.art === 'grammatik' ? (
          <Grammatik
            key={vollbild.grammatik.id}
            grammatik={vollbild.grammatik}
            nurLesen={vollbild.nurLesen}
            onEnde={() => setVollbild(null)}
          />
        ) : vollbild.art === 'einstufung' ? (
          <Einstufung stufe={vollbild.stufe} onEnde={() => setVollbild(null)} />
        ) : (
          <Ueben {...vollbild} onEnde={() => setVollbild(null)} />
        )}
        <AnmeldeDialog />
      </div>
    )

  return (
    <div className="app mit-tabs" key={sprache}>
      {tab === 'pfad' && (
        <Strassenpfad
          onLektion={(lektion) => setVollbild({ art: 'lektion', lektion })}
          onEinstufung={(stufe) => setVollbild({ art: 'einstufung', stufe })}
          onGrammatik={(grammatik) => setVollbild({ art: 'grammatik', grammatik })}
          onWiederholen={() => setVollbild({ art: 'lernen', set: null })}
          onKurz={() => setVollbild({ art: 'lernen', set: null, minuten: KURZ_MINUTEN })}
          faellig={faellig}
        />
      )}
      {tab === 'vokabeln' && (
        <Vokabeln setId={setId} onSet={setSetId} onStart={(art, set) => setVollbild({ art, set })} />
      )}
      {tab === 'woerterbuch' && <Woerterbuch />}
      {tab === 'profil' && (
        <Profil key={profilNr} onGrammatik={(grammatik) => setVollbild({ art: 'grammatik', grammatik, nurLesen: true })} />
      )}

      <nav className="tabs">
        <div className="tabs-innen">
          <Schieber
            index={TABS.indexOf(tab)}
            anzahl={TABS.length}
            className="tab-schieber"
          />
          <TabKnopf aktiv={tab === 'pfad'} onClick={() => setTab('pfad')} text={tx('Lernen', 'Learn')}>
            <path d="M5 20c0-4 3-5 7-6s7-2 7-6" fill="none" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="5" cy="20" r="2.4" />
            <circle cx="12" cy="13.6" r="2.4" />
            <circle cx="19" cy="5" r="2.4" />
          </TabKnopf>
          <TabKnopf
            aktiv={tab === 'vokabeln'}
            zahl={faellig}
            onClick={() => {
              setSetId(null)
              setTab('vokabeln')
            }}
            text={tx('Vokabeln', 'Words')}
          >
            <rect x="9.2" y="3.4" width="10.6" height="14.6" rx="2" opacity="0.45" transform="rotate(9 14 11)" />
            <rect x="4.2" y="5.6" width="10.6" height="14.6" rx="2" />
          </TabKnopf>
          <TabKnopf
            aktiv={tab === 'woerterbuch'}
            onClick={() => setTab('woerterbuch')}
            text={tx('Wörterbuch', 'Dictionary')}
          >
            <path d="M12 6.5C10.2 5 7.6 4.4 3.5 4.5v13.2c4 0 6.6.6 8.5 2 1.9-1.4 4.5-2 8.5-2V4.5c-4.1-.1-6.7.5-8.5 2Z" />
          </TabKnopf>
          <TabKnopf aktiv={tab === 'profil'} onClick={() => (setTab('profil'), setProfilNr((n) => n + 1), window.scrollTo(0, 0))} text={tx('Profil', 'Profile')}>
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20.5c.8-4 4-6 8-6s7.2 2 8 6Z" />
          </TabKnopf>
        </div>
      </nav>
      <AnmeldeDialog />
    </div>
  )
}

/** Übungsarten aus dem Vokabel-Tab. Ohne Set gibt es nur „Lernen“ (= alles, was fällig ist). */
function Ueben({
  art,
  set,
  minuten,
  onEnde,
}: {
  art: SetModus
  set: VokabelSet | null
  minuten?: number
  onEnde: () => void
}) {
  if (!set || art === 'lernen') return <Lernsitzung set={set} minuten={minuten} onEnde={onEnde} />
  if (art === 'karten') return <Karteikarten set={set} onEnde={onEnde} />
  if (art === 'test') return <SetTest set={set} onEnde={onEnde} />
  return <Zuordnen set={set} onEnde={onEnde} />
}

function TabKnopf({
  aktiv,
  onClick,
  text,
  zahl = 0,
  children,
}: {
  aktiv: boolean
  zahl?: number // kleine Zahl am Symbol, z. B. fällige Karten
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
      {zahl > 0 && (
        <span className="tab-zahl" aria-label={tx(`${zahl} fällig`, `${zahl} due`)}>
          {zahl > 99 ? '99+' : zahl}
        </span>
      )}
    </button>
  )
}
