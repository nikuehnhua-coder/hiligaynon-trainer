// Standbild einer Stelle im Stau, für Prüfskripte: ?linie=1&halt=0&tage=8&zeit=12&seed=3&kamera=-600
import { useMemo } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import '../../src/styles.css'
import '../../src/strasse/strasse.css'
import { halteDerLinie } from '../../src/route'
import { halteMitSzene } from '../../src/strasse/szenen'
import { berechneStau, TAG } from '../../src/strasse/stau/logik'
import type { SzenenGriff } from '../../src/strasse/neu/anschluss'
import { StauSzene } from '../../src/strasse/stau/StauSzene'

const q = new URLSearchParams(location.search)
const zahl = (k: string, s: number) => Number(q.get(k) ?? s)
const [linie, halt] = [zahl('linie', 1), zahl('halt', 0)]
const halte = halteMitSzene(linie, 0, (e) => { const i = halteDerLinie(linie).indexOf(e); return { zustand: i < halt ? 'fertig' : i === halt ? 'aktuell' : 'gesperrt', geschafft: 1 } })
const griff = { current: null as SzenenGriff | null }
Object.assign(window, { griff })
function Seite() {
  const stau = useMemo(() => berechneStau([{ zeit: zahl('seed', 3) * 1e6, art: 'halt', tag: '' }], zahl('seed', 3) * 1e6 + zahl('tage', 8) * TAG), [])
  return <div style={{ height: '100dvh', position: 'relative' }}><StauSzene linie={linie} halte={halte} position={halt} zeit={zahl('zeit', 12)} untenFrei={12} stau={stau} an szenenGriff={griff} /></div>
}
createRoot(document.getElementById('root')!).render(<Seite />)
