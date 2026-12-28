// Hörprobe nur für Nikolas (…/?musik), nirgends verlinkt. In der App selbst ist davon nichts eingebaut.
import { useEffect, useRef, useState } from 'react'
import { FRUEHER, KAI, KLAENGE, type Klang, type Regler, spielerBauen, STUECKE, type Stueck } from './spieler'
import './hoerprobe.css'

const REGLER: [Regler, string][] = [['musik', 'Musik'], ['wellen', 'Wellen'], ['moewen', 'Möwen']]

export default function Hoerprobe() {
  const [werte, setWerte] = useState<Record<Regler, number>>({ musik: 0.75, wellen: 0.6, moewen: 0.5 })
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
      versuchen(holen().spielen(s))
    }
  }
  const meerUm = () => { setMeer(!meer); versuchen(holen().meerAn(!meer)) }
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
      <p>Nur für dich, die Seite ist nirgends verlinkt. In der App ist noch nichts davon eingebaut.</p>
      <h2>Morgens am Kai, neu vom Original aus</h2>
      <p>Die Ukulele ist dieselbe wie im Original. Die Melodie spielt jetzt die Marimba aus Mangoschatten, dazu Bass, Rassel und eine Hand auf dem Holz. Zum Schluss pfeift jemand die fröhliche Melodie.</p>
      <p>Tipp während der Musik auf eine andere Fassung: Sie macht im selben Takt weiter.</p>
      {KAI.map(knopf)}
      <h2>Die anderen zwei Stücke</h2>
      {(Object.keys(STUECKE) as Stueck[]).filter((s) => !KAI.includes(s) && !FRUEHER.includes(s)).map(knopf)}
      <h2>Meer</h2>
      <button className="hp-stueck" aria-pressed={meer} onClick={meerUm}>
        <svg viewBox="0 0 24 24" aria-hidden="true">{meer ? <path d="M7 5h4v14H7zM13 5h4v14h-4z" /> : <path d="M8 4.5v15l12-7.5z" />}</svg>
        <span><b>Wellen und Möwen</b>Kommen in ungleichen Abständen, die Möwen selten und weit weg. Passt zu jedem Stück.</span>
      </button>
      <h2>Lautstärke</h2>
      {REGLER.map(([r, name]) => (
        <label key={r} className="hp-regler">
          <span>{name}</span>
          <input type="range" min="0" max="1" step="0.01" value={werte[r]} onChange={(e) => { const w = Number(e.target.value); setWerte({ ...werte, [r]: w }); spieler.current?.regeln(r, w) }} />
        </label>
      ))}
      <h2>Kurze Klänge</h2>
      <div className="hp-klaenge">
        {(Object.keys(KLAENGE) as Klang[]).map((k) => <button key={k} onClick={() => versuchen(holen().klang(k))}>{KLAENGE[k]}</button>)}
      </div>
      {fehler && <p role="alert">Das hat gerade nicht geladen. Prüf die Verbindung und tipp noch einmal.</p>}
      <details className="hp-frueher">
        <summary>Frühere Versuche (A, B, C)</summary>
        {FRUEHER.map(knopf)}
      </details>
    </main>
  )
}
