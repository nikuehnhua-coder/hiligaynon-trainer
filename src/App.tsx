import { TabKnopf } from './TabKnopf'
import { Schieber } from './Schalter'
import { Fragment, useEffect, useState } from 'react'
import Strassenpfad from './Strassenpfad'
import Lektion from './Lektion'
import Lernsitzung from './Lernsitzung'
import { useLiveQuery } from 'dexie-react-hooks'
import Vokabeln, { type SetModus } from './VokabelTab'
import Karteikarten from './Karteikarten'
import SetTest from './SetTest'
import HoerModus from './HoerModus'
import Zuordnen from './Zuordnen'
import type { VokabelSet } from './sets'
import { useHeute } from './heute'
import Einstufung from './Einstufung'
import Grammatik from './Grammatik'
import { alleGrammatik, type Grammatik as GrammatikT } from './grammatikDaten'
import Profil from './Profil'
import Woerterbuch from './Woerterbuch'
import { AnmeldeDialog } from './Abgleich'
import { alleLektionen, type Lektion as LektionT } from './lernpfad'
import { tx, useSpracheGeladen } from './sprache'
import { nachOben, randfarbe } from './geraet'
import { holeEinstellung } from './db'
import { klang } from './klang'
import { tagNachtSetzen } from './strasse/neu/tageszeit'
import { aktualisierungPausieren } from './aktualisierung'
import { ortMerken, startOrt, type OffeneUebung } from './neustart'
import { buehneMelden } from './intro/buehne'
import { einfuehrungWuenschen } from './schaffnerin/anlass'

const KURZ_MINUTEN = 5 // „5 Minuten“ für unterwegs
const TABS = ['pfad', 'vokabeln', 'woerterbuch', 'profil'] as const
type Tab = (typeof TABS)[number]
type Vollbild =
  | { art: 'lektion'; lektion: LektionT }
  | { art: SetModus; set: VokabelSet | null; minuten?: number }
  | { art: 'hoeren' }
  | { art: 'einstufung'; linie: number }
  | { art: 'grammatik'; grammatik: GrammatikT; nurLesen?: boolean }
  | null

/** Nach dem Neuladen wieder dieselbe Übung öffnen. Übungen zu einem Set beginnen neu, dort steht man wieder im Set. */
function vollbildVomStart(): Vollbild {
  const o = startOrt().offen
  if (!o) return null
  if (o.art === 'einstufung' || o.art === 'lernen') return o.art === 'lernen' ? { art: 'lernen', set: null, minuten: o.minuten } : o
  const lektion = o.art === 'lektion' && alleLektionen.find((l) => l.id === o.id)
  if (lektion) return { art: 'lektion', lektion }
  const grammatik = o.art === 'grammatik' && alleGrammatik.find((g) => g.id === o.id)
  return grammatik ? { art: 'grammatik', grammatik } : null
}
function offenVon(v: Vollbild): OffeneUebung | null {
  if (v?.art === 'lektion') return { art: 'lektion', id: v.lektion.id }
  if (v?.art === 'grammatik') return v.nurLesen ? null : { art: 'grammatik', id: v.grammatik.id }
  if (v?.art === 'einstufung') return v
  return v?.art === 'lernen' && !v.set ? { art: 'lernen', minuten: v.minuten } : null
}

export default function App() {
  const [tab, setTab] = useState<Tab>(() => TABS.find((t) => t === startOrt().tab) ?? 'pfad')
  const [profilNr, setProfilNr] = useState(0) // Tipp auf „Profil“ führt aus den Einstellungen zurück
  const [vollbild, setVollbild] = useState<Vollbild>(vollbildVomStart)

  const [setId, setSetId] = useState<string | null>(startOrt().set ?? null) // im Vokabel-Tab geöffnetes Set
  const heute = useHeute()

  const sprache = useSpracheGeladen()
  // Auch wenn ein anderes Gerät den Schalter umgelegt hat
  const tagNacht = useLiveQuery(() => holeEinstellung('tag-nacht', true))
  useEffect(() => { if (tagNacht !== undefined) tagNachtSetzen(tagNacht) }, [tagNacht])

  useEffect(nachOben, [tab, vollbild, setId])

  useEffect(() => ortMerken({ tab, set: setId, offen: offenVon(vollbild) }), [tab, vollbild, setId])
  // Geht es nach dem Öffnen auf einem anderen Tab weiter, wartet das Intro nicht auf die Straße
  useEffect(() => { if (tab !== 'pfad') buehneMelden('einfach') }, [tab])

  // Fläche hinter der Statusleiste: Himmel auf der Startseite, sonst die Farbe der jeweiligen Seite
  useEffect(() => randfarbe(vollbild ? 'sand' : tab === 'pfad' ? 'himmel' : 'meer'), [tab, vollbild])

  useEffect(() => aktualisierungPausieren(vollbild !== null), [vollbild])
  const uebt = vollbild !== null && !(vollbild.art === 'grammatik' && vollbild.nurLesen)
  useEffect(() => { if (uebt) klang.beginn() }, [uebt])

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
        ) : vollbild.art === 'hoeren' ? (
          <HoerModus onEnde={() => setVollbild(null)} />
        ) : vollbild.art === 'einstufung' ? (
          <Einstufung linie={vollbild.linie} onEnde={() => setVollbild(null)} />
        ) : (
          <Ueben {...vollbild} onEnde={() => setVollbild(null)} />
        )}
        <AnmeldeDialog />
      </div>
    )

  return (
    <Fragment key={sprache}>
      <div className="rolle">
      <div className="app mit-tabs">
      {tab === 'pfad' && (
        <Strassenpfad
          onLektion={(lektion) => setVollbild({ art: 'lektion', lektion })}
          onEinstufung={(linie) => setVollbild({ art: 'einstufung', linie })}
          onGrammatik={(grammatik) => setVollbild({ art: 'grammatik', grammatik })}
          onWiederholen={() => setVollbild({ art: 'lernen', set: null })}
          onKurz={() => setVollbild({ art: 'lernen', set: null, minuten: KURZ_MINUTEN })}
          heute={heute}
        />
      )}
      {tab === 'vokabeln' && (
        <Vokabeln heute={heute} setId={setId} onSet={setSetId} onStart={(art, set) => setVollbild({ art, set })} onHoeren={() => setVollbild({ art: 'hoeren' })} />
      )}
      {tab === 'woerterbuch' && <Woerterbuch />}
      {tab === 'profil' && (
        <Profil
          key={profilNr}
          onGrammatik={(grammatik) => setVollbild({ art: 'grammatik', grammatik, nurLesen: true })}
          onEinfuehrung={() => {
            einfuehrungWuenschen()
            setTab('pfad')
          }}
        />
      )}
      </div>
      </div>

      <nav className="tabs">
        <div className="tabs-innen">
          <Schieber
            index={TABS.indexOf(tab)}
            anzahl={TABS.length}
            className="tab-schieber"
          />
          <TabKnopf name="lernen" aktiv={tab === 'pfad'} onClick={() => setTab('pfad')} text={tx('Lernen', 'Learn')} />
          <TabKnopf
            name="vokabeln"
            aktiv={tab === 'vokabeln'}
            zahl={heute?.anzahl ?? 0}
            onClick={() => {
              setSetId(null)
              setTab('vokabeln')
            }}
            text={tx('Vokabeln', 'Words')}
          />
          <TabKnopf
            name="woerterbuch"
            aktiv={tab === 'woerterbuch'}
            onClick={() => setTab('woerterbuch')}
            text={tx('Wörterbuch', 'Dictionary')}
          />
          <TabKnopf
            name="profil"
            aktiv={tab === 'profil'}
            onClick={() => {
              setTab('profil')
              setProfilNr((n) => n + 1)
              nachOben()
            }}
            text={tx('Profil', 'Profile')}
          />
        </div>
      </nav>
      <AnmeldeDialog />
    </Fragment>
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
