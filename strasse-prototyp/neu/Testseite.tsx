// Testversion: alle Linien im neuen Stil. ?linie=1–6, ?halt=0 …, ?still=1.5 (Kamera dazwischen), ?zeit=21, ?nur=1 (ohne Bedienung)
import { useEffect, useMemo, useState } from 'react'
import { halteMitSzene, type HaltInfo } from '../../src/strasse/szenen'
import { SzeneNeu } from '../../src/strasse/neu/SzeneNeu'
import { ZEITEN } from '../../src/strasse/neu/tageszeit'

const p = new URLSearchParams(location.search)
const zahl = (k: string) => (p.has(k) ? Number(p.get(k)) : undefined)
const TAGESZEITEN: [string, number | undefined][] = [['Jetzt', undefined], ['Morgen', ZEITEN.morgen], ['Mittag', ZEITEN.mittag], ['Nachmittag', ZEITEN.nachmittag], ['Abend', ZEITEN.abend], ['Nacht', ZEITEN.nacht]]

export function Testseite() {
  const [still, setStill] = useState(zahl('still'))
  const [linie, setLinie] = useState(zahl('linie') ?? 1)
  const [position, setPosition] = useState(zahl('halt') ?? 0)
  const [zeit, setZeit] = useState(zahl('zeit'))
  const [da, setDa] = useState(true)
  const alle = useMemo(() => halteMitSzene(linie), [linie])
  const halte = useMemo(() => alle.map((h, i): HaltInfo => ({ ...h, geschafft: i < position ? h.lektionen : 0, zustand: i < position ? 'fertig' : i === position && da ? 'aktuell' : 'gesperrt' })), [alle, position, da])
  const h = halte[Math.min(position, halte.length - 1)]
  const fahren = (ziel: number) => {
    if (ziel < 0 || ziel >= halte.length || ziel === position) return
    setDa(false)
    setPosition(ziel)
  }
  // Für die Prüfskripte: andere Stelle zeigen, ohne die Seite neu zu laden
  useEffect(() => {
    Object.assign(window, { zeigeStill: (i: number) => { setPosition(Math.floor(i)); setStill(i) } })
  }, [])
  const linieWaehlen = (n: number) => {
    setDa(true)
    setLinie(n)
    setPosition(0)
  }
  const szene = <SzeneNeu key={still === undefined ? linie : `${linie}-${still}`} linie={linie} halte={halte} position={position} onAngekommen={() => setDa(true)} untenFrei={14} still={still} versatz={zahl('versatz')} zeit={zeit} onHalt={(i) => da && fahren(i)} />
  if (p.has('nur')) return <div style={{ position: 'fixed', inset: 0 }}>{szene}</div>
  return (
    <div className="strassen-seite">
      <div className="buehne">{szene}</div>
      <section className="halt-info">
        <p className="halt-kicker">Testversion · Linie {linie}, {h.linie} · Halt {position + 1} von {halte.length}</p>
        <h1 className="halt-titel">{da ? <>{h.ort} <span>– {h.thema}</span></> : `Weiter nach ${h.ort} …`}</h1>
        <div className="test-knoepfe">
          <button onClick={() => fahren(position - 1)} disabled={!da || position === 0}>Zurück</button>
          <button onClick={() => fahren(position + 1)} disabled={!da || position >= halte.length - 1}>Weiterfahren</button>
          <select aria-label="Station" value={position} disabled={!da} onChange={(e) => fahren(Number(e.target.value))}>
            {halte.map((q, i) => <option key={i} value={i}>{i + 1}. {q.ort}</option>)}
          </select>
          <select aria-label="Linie" value={linie} onChange={(e) => linieWaehlen(Number(e.target.value))}>
            {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>Linie {n}</option>)}
          </select>
          <select aria-label="Tageszeit" value={TAGESZEITEN.findIndex(([, t]) => t === zeit)} onChange={(e) => setZeit(TAGESZEITEN[Number(e.target.value)]?.[1])}>
            {TAGESZEITEN.map(([n], i) => <option key={n} value={i}>{n}</option>)}
          </select>
        </div>
      </section>
    </div>
  )
}
