// Hörprobe nur für Nikolas (…/?musik), nirgends verlinkt. Die Musik der App selbst: src/musik.ts.
import { useEffect, useRef, useState } from 'react'
import { FRUEHER, KAI, KLAENGE, type Klang, type Regler, spielerBauen, STUECKE, type Stueck } from './spieler'
import './hoerprobe.css'

const REGLER: [Regler, string][] = [['musik', 'Musik'], ['wellen', 'Wellen'], ['moewen', 'Möwen']]

export default function Hoerprobe() {
  const [werte, setWerte] = useState<Record<Regler, number>>({ musik: 0.75, wellen: 0.53, moewen: 0.48 })
  const [stueck, setStueck] = useState<Stueck | null>(null)
  const [meer, setMeer] = useState(false)
  const [fehler, setFehler] = useState(false)
  const spieler = useRef<ReturnType<typeof spielerBauen> | null>(null)
  // Erst beim ersten Tipp: Vorher darf ein Browser keinen Ton machen
  const holen = () => (spieler.current ??= spielerBauen(werte))
  useEffect(() => () => { spieler.current?.schluss(); spieler.current = null }, [])
  const versuchen = (p: Promise<void>) => { setFehler(false); p.catch(() => setFehler(true)) }
  const waehlen = (s: Stueck) => {
    if (stueck === s) {
      setStueck(null)
      holen().musikAus()
    } else {
      setStueck(s)
      // In „Alles zusammen“ ist das Meer schon drin
      if (s === 'kai-meer' && meer) { setMeer(false); void holen().meerAn(false) }
      versuchen(holen().spielen(s))
    }
  }
  const meerUm = () => {
    // Läuft „Alles zusammen“, geht das Lied allein weiter, sonst wäre das Meer doppelt da
    if (!meer && stueck === 'kai-meer') waehlen('kai-schwung')
    setMeer(!meer)
    versuchen(holen().meerAn(!meer))
  }
  /** Zuletzt gespielte Fassung; bei Schleifen 1, solange sie läuft */
  const [fassung, setFassung] = useState<Record<string, number>>({})
  const klangTipp = (k: Klang) => {
    const alt = fassung[k.datei] ?? 0
    const nr = k.schleife ? 1 - alt : (alt % (k.fassungen ?? 1)) + 1
    setFassung({ ...fassung, [k.datei]: nr })
    versuchen(holen().klang(k, nr, nr > 0))
  }
  const [stelle, setStelle] = useState(0)
  useEffect(() => {
    if (!stueck) return
    const id = window.setInterval(() => setStelle(spieler.current?.stelle() ?? 0), 250)
    return () => window.clearInterval(id)
  }, [stueck])
  const knopf = (s: Stueck) => (
    <button key={s} className="hp-stueck" aria-pressed={stueck === s} onClick={() => waehlen(s)}>
      <svg viewBox="0 0 24 24" aria-hidden="true">{stueck === s ? <path d="M7 5h4v14H7zM13 5h4v14h-4z" /> : <path d="M8 4.5v15l12-7.5z" />}</svg>
      <span><b>{STUECKE[s].name}</b>{STUECKE[s].text}{stueck === s && <i className="hp-weg"><i style={{ width: `${(100 * stelle) / STUECKE[s].dauer}%` }} /></i>}</span>
    </button>
  )
  return (
    <main className="hoerprobe">
      <h1>Hörprobe</h1>
      <p>Nur für dich, die Seite ist nirgends verlinkt. In der App spielen inzwischen „Morgens am Kai“ (Mit Schwung) und der Anfang von „Mangoschatten“, wenn die Schaffnerin da ist. Ganz unten sind alle früheren Fassungen der Musik.</p>
      <h2>Klänge der App</h2>
      <p>Alle Klänge, wie sie jetzt eingebaut sind, und genauso laut. Gibt es mehrere Fassungen, spielt jeder Tipp die nächste. Gefällt dir einer nicht, nenn mir einfach seinen Namen.</p>
      {KLAENGE.map(([gruppe, liste]) => (
        <section key={gruppe}>
          <h3>{gruppe}</h3>
          <div className="hp-klaenge">
            {liste.map((k) => {
              const nr = fassung[k.datei] ?? 0
              return (
                <button key={k.datei} data-klang={k.datei} aria-pressed={k.schleife ? !!nr : undefined} onClick={() => klangTipp(k)}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">{k.schleife && nr ? <path d="M7 5h4v14H7zM13 5h4v14h-4z" /> : <path d="M8 4.5v15l12-7.5z" />}</svg>
                  <span><b>{k.name}</b>{k.wann}{!!k.fassungen && <small>{nr ? `Fassung ${nr} von ${k.fassungen}` : `${k.fassungen} Fassungen`}</small>}</span>
                </button>
              )
            })}
          </div>
        </section>
      ))}
      <h2>Morgens am Kai</h2>
      <p>Oben alles zusammen, darunter das Lied allein. Es spielt immer nur eine Melodie: erst die Marimba, dann pfeift jemand allein, zum Schluss antwortet wieder die Marimba.</p>
      <p>Tipp während der Musik auf eine andere Fassung: Sie macht im selben Takt weiter.</p>
      {KAI.map(knopf)}
      <h2>Die anderen zwei Stücke</h2>
      {(Object.keys(STUECKE) as Stueck[]).filter((s) => !KAI.includes(s) && !FRUEHER.includes(s)).map(knopf)}
      <h2>Meer</h2>
      <button className="hp-stueck" aria-pressed={meer} onClick={meerUm}>
        <svg viewBox="0 0 24 24" aria-hidden="true">{meer ? <path d="M7 5h4v14H7zM13 5h4v14h-4z" /> : <path d="M8 4.5v15l12-7.5z" />}</svg>
        <span><b>Wellen und Möwen</b>Nur das Meer, ohne Lied. Du kannst es auch zu jedem Stück dazuschalten.</span>
      </button>
      <h2>Lautstärke</h2>
      <p>Wellen und Möwen gelten nur für das Meer einzeln. In „Alles zusammen“ sind sie fest abgemischt.</p>
      {REGLER.map(([r, name]) => (
        <label key={r} className="hp-regler">
          <span>{name}</span>
          <input type="range" min="0" max="1" step="0.01" value={werte[r]} onChange={(e) => { const w = Number(e.target.value); setWerte({ ...werte, [r]: w }); spieler.current?.regeln(r, w) }} />
        </label>
      ))}
      {fehler && <p role="alert">Das hat gerade nicht geladen. Prüf die Verbindung und tipp noch einmal.</p>}
      <details className="hp-frueher">
        <summary>Frühere Versuche (A, B, C)</summary>
        {FRUEHER.map(knopf)}
      </details>
    </main>
  )
}
