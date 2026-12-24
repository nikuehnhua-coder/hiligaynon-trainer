// Ladebildschirm der Szene. Eigene Datei, weil er schon zu sehen ist, bevor die Bilder geladen sind. Dauert es zu lange oder geht etwas
// schief, wird daraus eine ruhige einfache Ansicht: Der Jeepney parkt, die Bedienung darunter funktioniert ganz normal weiter.
import { useEffect, useState } from 'react'
import { mische, P } from '../farben'
import { buehneMelden } from '../../intro/buehne'
import { tx } from '../../sprache'
import { lichtUm, stundeJetzt } from './tageszeit'

/** So lange darf die Szene brauchen, bevor die einfache Ansicht gilt */
const GEDULD = 7000
// Beim Start lösen sich zwei Ladebilder ab (Datei holen, dann zeichnen): Die Uhr läuft dabei weiter
let [seit, zuletzt] = [0, -1e9]

const [T, R, O] = [P.petrol, P.rot, P.ocker]
const [WEISS, CHROM, REIFEN] = ['#fdf8ea', '#cfd6d2', '#22302f']

/** Der Island Queen aus jeepney.tsx, auf das Nötigste vereinfacht: gleiche Maße, gleiche Farben, dieselben Erkennungszeichen */
const Jeepney = () => (
  <>
    <ellipse cx="-3" cy="2" rx="100" ry="3.4" fill="#20312f" opacity="0.28" />
    <g className="wippt">
      <path d="M-88 -23H86V-14H-88z" fill="#0d2528" />
      {/* Gepäck: Sack, Koffer, Korb mit Hahn, Matte */}
      <path d="M-84 -82q-2 -20 5 -21h13q7 2 5 21z" fill="#efe4cf" />
      <path d="M-56 -98h23v16h-23z" fill={P.holz.schatten} />
      <path d="M-52 -98h2v16h-2zM-39 -98h2v16h-2z" fill={O.grund} />
      <path d="M-24 -96q-7 -3 -7.6 -9q6 2 8 6q1 -6 6 -6q3 0 5 -7q3 -2 5 1q1 9 -4 15z" fill={P.terra.grund} />
      <path d="M-24 -96q-7 -3 -7.6 -9q6 2 8 6z" fill={T.schatten} />
      <path d="M-14 -111l1 -3l1.6 1.4l1.8 -1.2l0.6 3.4zM-8 -108l4 1l-4 1.4z" fill={R.licht} />
      <path d="M-30 -95h22l-2 13h-18z" fill={O.grund} />
      <path d="M-2 -92h38q3 0 3 5t-3 5h-38z" fill={P.blau.grund} />
      <path d="M-89 -88.6H41q4 0.4 5 8.6M-88 -80v-8M-52 -80v-8M-15 -80v-8M22 -80v-8" stroke={CHROM} strokeWidth="2" fill="none" />
      {/* Aufbau, Fenster mit Fahrgästen */}
      <path d="M-92 -23V-76H62L67 -47H86q6 0.6 6.6 6V-22z" fill={T.grund} />
      <path d="M-91 -67H-79V-23H-91z" fill="#16343a" />
      <path d="M-91 -40H-79V-23H-91z" fill={R.schatten} />
      <path d="M-76 -66H36V-46H-76zM42 -66H58.4L61.4 -46H42z" fill="#a9cfca" />
      {[-66, -47.5, -29, -10, 9, 27].map((x, i) => (
        <g key={x} transform={`translate(${x} -46)`}>
          <path d="M-7 0q0 -8.6 5 -9h4q5 0.4 5 9z" fill={[O.licht, R.licht, WEISS, T.licht, P.gruen.licht, P.blau.licht][i]} />
          <circle cy="-12.4" r="4.2" fill="#33271f" />
        </g>
      ))}
      <path d="M42.6 -46q0 -8.6 5 -9h3q4 0.4 4 9z" fill={WEISS} />
      <circle cx="49.4" cy="-58" r="3.8" fill="#b57b52" />
      <path d="M45.4 -58q-0.4 -4.8 4 -4.8t4 3.4q-4 -0.6 -5 1.4z" fill="#33271f" />
      <path d="M-59.4 -66h2.8v20h-2.8zM-40.8 -66h2.8v20h-2.8zM-22 -66h2.8v20h-2.8zM-3.4 -66h2.8v20h-2.8zM15.2 -66h2.8v20h-2.8zM36 -66h5.6v43h-5.6z" fill={T.grund} />
      <path d="M-76 -66h16.6v3.4h-16.6zM-38 -66h16v3.4h-16zM-0.6 -66h15.8v3.4h-15.8z" fill={R.grund} />
      <path d="M-56.6 -66h15.8v3.4h-15.8zM-19.2 -66h15.8v3.4h-15.8zM18 -66h18v3.4h-18z" fill={WEISS} />
      {/* Namensband, Dach mit Lämpchen */}
      <path d="M-92 -76.6H62V-67H-92z" fill={R.grund} />
      <text x="-15" y="-69.4" textAnchor="middle" textLength="62" fill={O.licht} style={{ font: '800 7px "Bricolage Grotesque Variable", sans-serif' }}>ISLAND QUEEN</text>
      <path d="M-96 -76V-80q0 -2 3 -2H56q9 0.4 13 6z" fill="#efe4cf" />
      {[-84, -64, -44, -24, -4, 16, 36, 56].map((x, i) => <circle key={x} cx={x} cy="-76.6" r="1.5" fill={['#ffd98a', R.licht, T.licht][i % 3]} />)}
      {/* Zierstreifen, Linienschild, Sonnenbild, Chrom */}
      <path d="M-79 -46H62v2.2H-79zM63 -42.6h27v1.4h-27z" fill={O.licht} />
      <path d="M-79 -42.2H62v1.4H-79z" fill={R.licht} />
      <path d="M-34 -39.6h52v13h-52z" fill={WEISS} stroke={R.grund} strokeWidth="1.8" />
      <path d="M-24 -33h32" stroke={R.schatten} strokeWidth="3.4" strokeDasharray="5 2.2" />
      <path d="M22 -40h14v13.4h-14z" fill={O.licht} stroke={WEISS} strokeWidth="1.2" />
      <path d="M24.6 -31.4a4.4 4.4 0 0 1 8.8 0z" fill={R.grund} />
      <path d="M22.6 -31.4h12.8v4.2h-12.8z" fill={P.blau.grund} />
      <path d="M-102 -26H62V-21.6H-102zM82 -22.4h17v5H82zM90 -43h3.6v20H90zM63 -48h23v1.8H63zM61 -66h3l4 20h-4z" fill={CHROM} />
      <path d="M66 -39h16v8H66z" fill="#0d2528" />
      <circle cx="88" cy="-34" r="4.6" fill={CHROM} />
      <circle cx="89" cy="-34" r="3" fill="#ffd98a" />
      <path d="M85 -46L93 -76M64 -80L70 -101" stroke="#3a4a4a" strokeWidth="0.9" />
      <path d="M92.6 -75l-9.4 1.2l8 4.4z" fill={R.grund} />
      <path d="M69.8 -100.4l-9.6 1.4l8 4.2z" fill={O.licht} />
      {[-54, 58].map((x) => <path key={x} d={`M${x - 18} -18q0 -19 18 -19t18 19h-4q-1 -13 -14 -13t-14 13z`} fill={T.schatten} />)}
    </g>
    {[-54, 58].map((x) => (
      <g key={x} transform={`translate(${x} -13)`}>
        <circle r="13" fill={REIFEN} />
        <circle r="9" fill="#efe4cf" />
        <g className="laden-rad">
          <circle r="7.6" fill={CHROM} />
          <path d="M0 -7.4V7.4M-7 -2.3L7 2.3M-4.3 6L4.3 -6M4.3 6L-4.3 -6M7 -2.3L-7 2.3" stroke="#7f8f8d" strokeWidth="1.5" />
          <circle r="3" fill={R.grund} />
        </g>
      </g>
    ))}
  </>
)

/** Liegt beim Start über der Szene, bis die sichtbaren Abschnitte gezeichnet sind. `kaputt`: Die Szene kommt nicht mehr. */
export function Laden({ weg = false, kaputt = false, onEinfach }: { weg?: boolean; kaputt?: boolean; onEinfach?: (ja: boolean) => void }) {
  const [einfach, setEinfach] = useState(kaputt)
  const ruht = einfach && !weg
  useEffect(() => {
    if (weg) return
    const jetzt = performance.now()
    if (jetzt - zuletzt > 600) seit = jetzt
    const id = window.setTimeout(() => setEinfach(true), kaputt ? 0 : Math.max(0, seit + GEDULD - jetzt))
    return () => {
      window.clearTimeout(id)
      zuletzt = performance.now()
    }
  }, [weg, kaputt])
  useEffect(() => {
    onEinfach?.(ruht)
    if (ruht) buehneMelden('einfach')
  }, [ruht, onEinfach])

  // Gleiche Tageszeit wie die Szene, die gleich kommt: nachts kein heller Blitz
  const l = lichtUm(stundeJetzt())
  const boden = mische(mische(P.gruen.grund, P.ocker.licht, 0.35), l.himmel[0], l.lampen * 0.62)
  const strasse = mische('#8b908c', l.himmel[0], l.lampen * 0.62)
  // Unter dem Intro ist er nie zu sehen; dort ohne Überblenden, sonst schimmert er beim Übergang durch
  const imIntro = weg && !!document.getElementById('intro')
  return (
    <div className={`neu-laden ${weg ? 'weg' : ''} ${ruht ? 'ruht' : ''} ${imIntro ? 'sofort' : ''}`} style={{ background: `linear-gradient(${l.himmel[0]}, ${l.himmel[1]} 42%, ${l.himmel[2]} 62%, ${l.himmel[3]} 72%, ${boden} 72%)` }}>
      <div className="laden-strasse" style={{ background: strasse }} aria-hidden="true"><i className="strich" /></div>
      <svg viewBox="-108 -120 214 126" aria-hidden="true" style={{ filter: `brightness(${1 - l.lampen * 0.28})` }}>
        <Jeepney />
      </svg>
      {ruht && kaputt && (
        <button className="laden-neu" onClick={() => window.location.reload()}>
          {tx('Straße neu laden', 'Reload the street')}
        </button>
      )}
    </div>
  )
}
