// Testversion: Jaro → Arevalo → Lapuz im neuen Stil. ?halt=0|1|2, ?still=1.5 (Kamera dazwischen, nur Ansicht)
import { useMemo, useState } from 'react'
import { halteMitSzene, type HaltInfo } from '../../src/strasse/szenen'
import { SzeneNeu } from '../../src/strasse/neu/SzeneNeu'

const ORTE = ['Jaro', 'Arevalo', 'Lapuz']

export function Testseite() {
  const p = new URLSearchParams(location.search)
  const still = p.has('still') ? Number(p.get('still')) : undefined
  const [position, setPosition] = useState(Number(p.get('halt') ?? 0))
  const [da, setDa] = useState(true)
  const halte = useMemo(() => {
    const alle = halteMitSzene(1)
    return ORTE.map((o, i): HaltInfo => ({
      ...alle.find((h) => h.ort === o)!,
      geschafft: 0,
      zustand: i < position ? 'fertig' : i === position && da ? 'aktuell' : 'gesperrt',
    }))
  }, [position, da])
  const h = halte[position]
  const fahren = (ziel: number) => {
    setDa(false)
    setPosition(ziel)
  }
  return (
    <div className="strassen-seite">
      <div className="buehne">
        <SzeneNeu halte={halte} position={position} onAngekommen={() => setDa(true)} untenFrei={14} still={still} />
      </div>
      <section className="halt-info">
        <p className="halt-kicker">Testversion · neuer Stil</p>
        <h1 className="halt-titel">{da ? <>{h.ort} <span>– {h.thema}</span></> : `Weiter nach ${h.ort} …`}</h1>
        <div className="test-knoepfe">
          {position < 2 && <button onClick={() => fahren(position + 1)} disabled={!da}>Weiterfahren nach {ORTE[position + 1]}</button>}
          {position > 0 && <button onClick={() => fahren(0)} disabled={!da}>Zurück nach Jaro</button>}
        </div>
      </section>
    </div>
  )
}
