// Alle Fahrzeuge des Straßenverkehrs groß nebeneinander: http://localhost:5173/katalog/fahrzeuge/
import { createRoot } from 'react-dom/client'
import { Krad, Tricycle, type TricycleArt } from '../../src/strasse/neu/tricycle'
import { P } from '../../src/strasse/farben'
import { Mensch } from '../../src/strasse/neu/natur'
import { FahrradFahrt } from '../../src/strasse/neu/tricycle'

const ARTEN: TricycleArt[] = ['iloilo', 'fluegel', 'ente', 'land']
const Feld = ({ children, t }: { children: React.ReactNode; t: string }) => (
  <figure style={{ margin: 0 }}>
    <svg viewBox="-44 -62 88 68" width="440" style={{ background: '#a9c9b4', display: 'block' }}><rect x="-44" y="-8" width="88" height="14" fill="#9b9a93" />{children}</svg>
    <figcaption style={{ font: '13px sans-serif' }}>{t}</figcaption>
  </figure>
)
createRoot(document.getElementById('root')!).render(
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 440px)', gap: 6 }}>
    {[0, 1, 2, 3].flatMap((r) => ARTEN.map((a, i) => <Feld key={`${a}${r}`} t={`${a} · Farbe ${(r * 4 + i + r) % 7}${r === 2 ? ' · nach links' : ''}`}><Tricycle art={a} saat={r * 4 + i + r} links={r === 2} fahrer={r !== 3} gast={r !== 3} /></Feld>))}
    <Feld t="Motorrad"><Krad f={P.rot.grund} saat={2} /></Feld>
    <Feld t="Motorrad"><Krad f={P.petrol.grund} saat={4} /></Feld>
    <Feld t="Fahrrad"><FahrradFahrt f={P.blau.grund} saat={3} /></Feld>
    <Feld t="Maßstab"><Mensch hemd={P.rot.licht} hose={P.blau.schatten} /></Feld>
  </div>,
)
