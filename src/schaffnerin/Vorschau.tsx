// Vorschauseite nur für Nikolas (…/?schaffnerin), nirgends verlinkt: bewegte Figur, alt und neu nebeneinander, Entwürfe und jeder Auftritt. Ändert nichts am Lernstand.
import { useState } from 'react'
import { ENTWUERFE } from './alt/entwuerfe'
import { RAHMEN as RAHMEN_ALT, Schaffnerin as Erste, type Haltung as HaltungAlt } from './alt/figur'
import { Bewegt } from './Bewegt'
import { RAHMEN, Schaffnerin } from './figur'
import { HALTUNGEN, stehend, type Eigenheit, type Haltung } from './puppe'
import { LINIEN_BLASEN, NAME, SPRUECHE } from './texte'
import './schaffnerin.css'
import './vorschau.css'

const HEISST: Record<Haltung, string> = { ruhig: 'hört zu', winken: 'winkt', erklaeren: 'erklärt', zeigen: 'zeigt zur Straße', zeigenLinien: 'zeigt zu den Linien', zeigenUnten: 'zeigt nach unten', lachen: 'lacht', jubeln: 'jubelt', genervt: 'genervt vom Stau', ueberrascht: 'überrascht', nachdenken: 'denkt nach' }
const EIGEN: Record<Eigenheit, string> = { faecher: 'Scheine auffächern', zaehlen: 'nachzählen', kappe: 'Kappe zurechtrücken', jeepney: 'Blick zum Jeepney', blinzeln: 'doppelt blinzeln' }
/** Haltungen, die es schon in der ersten Fassung gab */
const VORHER: Partial<Record<Haltung, HaltungAlt>> = { ruhig: 'ruhig', winken: 'winken', erklaeren: 'erklaeren', zeigen: 'zeigen', lachen: 'lachen', jubeln: 'jubeln', genervt: 'genervt', ueberrascht: 'ueberrascht', nachdenken: 'nachdenken' }
const ARTEN = { halt: 'Halt geschafft', pause: 'Nach einer Pause', stau: 'Im Stau' }
const PROBE = 'So rede ich, wenn der Satz etwas länger ist. Verstehst du mich gut?'

export default function Vorschau() {
  const [haltung, setHaltung] = useState<Haltung>('winken')
  const [text, setText] = useState<string | null>(PROBE)
  const [wunsch, setWunsch] = useState<{ was: Eigenheit; nr: number }>()
  const auftritte: [string, [string, string][]][] = [
    ['Einmal', [['einfuehrung', 'Einführung für Neue'], ['hallo', 'Begrüßung für alle, die schon dabei sind'], ['faellig', 'Erstes Wiederholen']]],
    ['Neue Linie', Object.keys(LINIEN_BLASEN).map((l) => [`linie-${l}`, `Linie ${l}`])],
    ...(['halt', 'pause', 'stau'] as const).map((a): [string, [string, string][]] => [ARTEN[a], SPRUECHE[a].map((_, i) => [`${a}-${i}`, `Spruch ${i + 1}`])]),
  ]
  return (
    <main className="sch-vorschau">
      <h1>{NAME}, die Schaffnerin</h1>
      <p>Nur für dich, die Seite ist nirgends verlinkt. Nichts hier ändert deinen Lernstand.</p>

      <h2>In Bewegung</h2>
      <p>Tipp Haltungen nacheinander an: Sie geht weich von einer in die nächste. Lässt du sie in Ruhe, macht sie ab und zu etwas von selbst.</p>
      <div className="sch-probe">
        <figure><svg viewBox={RAHMEN} role="img" aria-label={HEISST[haltung]}><Bewegt haltung={haltung} text={text} wunsch={wunsch} nach={haltung === 'zeigenUnten' ? 70 : undefined} /></svg></figure>
        <div>
          <div className="sch-knoepfe">{HALTUNGEN.map((h) => <button key={h} type="button" aria-pressed={h === haltung} onClick={() => { setHaltung(h); setText(h === haltung && text === PROBE ? `${PROBE} ` : PROBE) }}>{HEISST[h]}</button>)}</div>
          <h3>Kleine Eigenheiten</h3>
          <div className="sch-knoepfe hell">{(Object.keys(EIGEN) as Eigenheit[]).map((e) => <button key={e} type="button" onClick={() => { setHaltung('ruhig'); setText(null); setWunsch((w) => ({ was: e, nr: (w?.nr ?? 0) + 1 })) }}>{EIGEN[e]}</button>)}</div>
        </div>
      </div>

      <h2>Auftritte</h2>
      <p>Jeder Knopf öffnet die Straße und spielt genau diesen Auftritt. Zurück geht es mit „Zurück“ im Browser.</p>
      {auftritte.map(([titel, l]) => (
        <section key={titel}>
          <h3>{titel}</h3>
          <div className="sch-knoepfe">{l.map(([k, name]) => <a key={k} href={`?auftritt=${k}`}>{name}</a>)}</div>
        </section>
      ))}

      <h2>Alt und neu</h2>
      <p>Links die erste Fassung vom 28. Dezember, rechts die überarbeitete.</p>
      <div className="sch-paare">
        {HALTUNGEN.map((h) => (
          <figure key={h}>
            <div>
              {VORHER[h] ? <svg className="erste" viewBox={RAHMEN_ALT} role="img" aria-label={`${HEISST[h]}, alt`}><Erste haltung={VORHER[h]} /></svg> : <span>gab es noch nicht</span>}
              <svg viewBox={RAHMEN} role="img" aria-label={`${HEISST[h]}, neu`}><Schaffnerin lage={stehend(h)} id={`v-${h}`} /></svg>
            </div>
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
