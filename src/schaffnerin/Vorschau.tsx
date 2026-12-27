// Vorschauseite nur für Nikolas (…/?schaffnerin), nirgends verlinkt: Haltungen, Entwürfe und jeder Auftritt. Ändert nichts am Lernstand.
import { useState } from 'react'
import { ENTWUERFE } from './entwuerfe'
import { HALTUNGEN, RAHMEN, Schaffnerin, type Haltung } from './figur'
import { LINIEN_BLASEN, NAME, SPRUECHE } from './texte'
import './schaffnerin.css'
import './vorschau.css'

const HEISST: Record<Haltung, string> = { ruhig: 'steht einfach da', winken: 'winkt', erklaeren: 'erklärt', zeigen: 'zeigt', lachen: 'lacht', jubeln: 'jubelt', genervt: 'genervt vom Stau', ueberrascht: 'überrascht', nachdenken: 'denkt nach' }
const ARTEN = { halt: 'Halt geschafft', pause: 'Nach einer Pause', stau: 'Im Stau' }

export default function Vorschau() {
  const [redet, setRedet] = useState(false)
  const auftritte: [string, [string, string][]][] = [
    ['Einmal', [['einfuehrung', 'Einführung für Neue'], ['hallo', 'Begrüßung für alle, die schon dabei sind'], ['faellig', 'Erstes Wiederholen']]],
    ['Neue Linie', Object.keys(LINIEN_BLASEN).map((l) => [`linie-${l}`, `Linie ${l}`])],
    ...(['halt', 'pause', 'stau'] as const).map((a): [string, [string, string][]] => [ARTEN[a], SPRUECHE[a].map((_, i) => [`${a}-${i}`, `Spruch ${i + 1}`])]),
  ]
  return (
    <main className="sch-vorschau">
      <h1>{NAME}, die Schaffnerin</h1>
      <p>Nur für dich, die Seite ist nirgends verlinkt. Nichts hier ändert deinen Lernstand.</p>

      <h2>Auftritte</h2>
      <p>Jeder Knopf öffnet die Straße und spielt genau diesen Auftritt. Zurück geht es mit „Zurück“ im Browser.</p>
      {auftritte.map(([titel, l]) => (
        <section key={titel}>
          <h3>{titel}</h3>
          <div className="sch-knoepfe">{l.map(([k, name]) => <a key={k} href={`?auftritt=${k}`}>{name}</a>)}</div>
        </section>
      ))}

      <h2>Haltungen</h2>
      <label><input type="checkbox" checked={redet} onChange={(e) => setRedet(e.target.checked)} /> Sie redet gerade</label>
      <div className="sch-raster">
        {HALTUNGEN.map((h) => (
          <figure key={h}>
            <svg viewBox={RAHMEN} role="img" aria-label={HEISST[h]}><Schaffnerin haltung={h} spricht={redet} /></svg>
            <figcaption>{HEISST[h]}</figcaption>
          </figure>
        ))}
      </div>

      <h2>Die drei Entwürfe</h2>
      <p>Gebaut ist B. Ein Prüfer, der nichts über sie wusste, fand sie am eigenständigsten und auch klein gut zu erkennen.</p>
      <div className="sch-raster drei">
        {ENTWUERFE.map(([k, name, Bild]) => (
          <figure key={k}>
            <svg viewBox="-150 -84 300 330" role="img" aria-label={`Entwurf ${k}`}><Bild /></svg>
            <figcaption><strong>{k}</strong> {name}</figcaption>
          </figure>
        ))}
      </div>
    </main>
  )
}
