// Prüfseite: die drei Symbolsätze der unteren Leiste in echter Größe. Eingebaut ist GEWAEHLT in src/TabSymbole.tsx.
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import '../src/styles.css'
import '../src/wiederholen.css'
import { TabKnopf } from '../src/TabKnopf'
import { GEWAEHLT, SAETZE, type SatzName, type TabName } from '../src/TabSymbole'
import { Schieber } from '../src/Schalter'

const NAMEN: Record<SatzName, string> = { strasse: 'A · Straße', kontur: 'B · Kontur', reise: 'C · Reise' }
const PUNKTE: [TabName, string][] = [['lernen', 'Lernen'], ['vokabeln', 'Vokabeln'], ['woerterbuch', 'Wörterbuch'], ['profil', 'Profil']]

function Leiste({ satz, zahl }: { satz: SatzName; zahl: number }) {
  const [an, setAn] = useState<TabName>('lernen')
  return (
    <nav className="tabs">
      <div className="tabs-innen">
        <Schieber className="tab-schieber" anzahl={4} index={PUNKTE.findIndex(([n]) => n === an)} />
        {PUNKTE.map(([name, text]) => (
          <TabKnopf key={name} name={name} satz={satz} text={text} aktiv={an === name} zahl={name === 'vokabeln' ? zahl : 0} onClick={() => setAn(name)} />
        ))}
      </div>
    </nav>
  )
}

createRoot(document.getElementById('saetze')!).render(
  <>
    {(Object.keys(SAETZE) as SatzName[]).map((satz) => (
      <section key={satz} data-satz={satz}>
        <h2>
          {NAMEN[satz]} {satz === GEWAEHLT && <small>– eingebaut</small>}
        </h2>
        <div className="handy">
          <Leiste satz={satz} zahl={7} />
        </div>
        <div className="breit">
          <Leiste satz={satz} zahl={282} />
        </div>
        <div className="gross">
          {[false, true].flatMap((aktiv) => PUNKTE.map(([name]) => <TabKnopf key={name + aktiv} name={name} satz={satz} text="" aktiv={aktiv} onClick={() => {}} />))}
        </div>
      </section>
    ))}
  </>,
)
