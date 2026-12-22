import { useState } from 'react'
import { JeepneySeite, Person, Schatten, weich } from '../src/strasse/figuren'
import { P } from '../src/strasse/farben'
import { EINTRAEGE, type Eintrag, type Gruppe } from './bestand'
import { PLAN } from './plan'

// Höhenlinien wie in Szene.tsx, relativ zum Fußpunkt der Häuser (Gehweg)
const FAHRBAHN = 8
const MAUER = 44
const JEEP_Y = (FAHRBAHN + MAUER) / 2 + 9
// Ein iPhone mit 390 px zeigt 400 Einheiten, ein großer Bildschirm vergrößert auf das 1,7-Fache
const IPHONE = 0.975
const DESKTOP = 1.7

const GRUPPEN: [Gruppe | 'plan', string][] = [
  ['neu', 'Neue Bibliothek'],
  ['bisher', 'Bisher (Vergleich)'],
  ['wahrzeichen', 'Wahrzeichen'],
  ['plan', 'Geplante Gebäude'],
]

/** Neue Gebäude laufen nicht durch `weich`: das bläht feine Leisten auf (STIL.md, Punkt 1) */
const bildVon = (e: Eintrag, patina: boolean) => (e.gruppe === 'neu' ? e.bild(patina) : weich(e.bild(patina)))

/** Das Gebäude allein, so groß wie möglich. */
function Gross({ e, patina }: { e: Eintrag; patina: boolean }) {
  const rand = 14
  const b = e.rechts - e.links + 2 * rand
  return (
    <svg className="k-gross" viewBox={`${e.links - rand} ${-e.hoehe - 12} ${b} ${e.hoehe + 26}`}>
      <rect x={e.links - rand} y="0" width={b} height="14" fill="#cfc6b2" />
      {bildVon(e, patina)}
    </svg>
  )
}

/** Das Gebäude an der Straße, in echter Größe der App, mit Jeepney und Mensch als Maßstab. */
function InSzene({ e, patina, zoom, titel }: { e: Eintrag; patina: boolean; zoom: number; titel: string }) {
  const hoehe = Math.max(150, e.hoehe + 30)
  const von = Math.min(e.links - 30, -70)
  const bis = Math.max(e.rechts + 192, 190)
  const id = `himmel-${e.id.replace(/\W/g, '')}-${zoom * 1000}`
  return (
    <figure className="k-szene">
      <svg
        width={(bis - von) * zoom}
        height={(hoehe + MAUER + 12) * zoom}
        viewBox={`${von} ${-hoehe} ${bis - von} ${hoehe + MAUER + 12}`}
      >
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6cc4e4" />
            <stop offset="1" stopColor="#d3f1ec" />
          </linearGradient>
        </defs>
        <rect x={von} y={-hoehe} width={bis - von} height={hoehe} fill={`url(#${id})`} />
        <path d={`M${von} -42q60 -30 120 -8t120 -10 160 4V0H${von}z`} fill="#b5e3d0" />
        <rect x={von} y="0" width={bis - von} height={FAHRBAHN} fill="#e3d8c0" />
        <rect x={von} y={FAHRBAHN - 1.6} width={bis - von} height="1.6" fill="#bfb39a" />
        <rect x={von} y={FAHRBAHN} width={bis - von} height={MAUER - FAHRBAHN} fill="#a5abaa" />
        <rect x={von} y={MAUER} width={bis - von} height="12" fill="#d9ccb0" />
        <g>{bildVon(e, patina)}</g>
        <g transform={`translate(${e.rechts + 20} 4)`}>
          {weich(<Person x={0} f={P.rot.grund} hose={P.blau.schatten} />)}
        </g>
        <g transform={`translate(${e.rechts + 112} ${JEEP_Y}) scale(0.85)`}>
          <Schatten b={130} d={0.12} />
          {weich(<JeepneySeite route="Iloilo City" />)}
        </g>
      </svg>
      <figcaption>{titel}</figcaption>
    </figure>
  )
}

function Karte({ e, patina, fotos }: { e: Eintrag; patina: boolean; fotos: boolean }) {
  return (
    <article className="k-karte" id={e.id}>
      <header>
        <h2>{e.name}</h2>
        {e.notiz && <p>{e.notiz}</p>}
      </header>
      <div className="k-reihe">
        <Gross e={e} patina={patina} />
        <div className="k-spalte">
          <InSzene e={e} patina={patina} zoom={IPHONE} titel="Szenengröße iPhone" />
          <InSzene e={e} patina={patina} zoom={DESKTOP} titel="Szenengröße Desktop" />
        </div>
        {fotos && e.fotos && <Fotos dateien={e.fotos} />}
      </div>
    </article>
  )
}

const Fotos = ({ dateien }: { dateien: string[] }) => (
  <div className="k-fotos">
    {dateien.map((f) => (
      <img key={f} src={`/referenzen/fotos/${f}`} alt={f} title={f} loading="lazy" />
    ))}
  </div>
)

/** Mehrere Gebäude nebeneinander an der Straße: So wirken sie als Nachbarn. */
function Zeile({ liste, patina, zoom, titel }: { liste: Eintrag[]; patina: boolean; zoom: number; titel: string }) {
  let x = 24
  const plaetze = liste.map((e) => {
    const mitte = x - e.links
    x = mitte + e.rechts + 5
    return { e, mitte }
  })
  const b = x + 190
  const id = `zeile-${zoom * 1000}`
  return (
    <figure className="k-szene">
      <svg width={b * zoom} height={(160 + MAUER + 12) * zoom} viewBox={`0 -160 ${b} ${160 + MAUER + 12}`}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6cc4e4" />
            <stop offset="1" stopColor="#d3f1ec" />
          </linearGradient>
        </defs>
        <rect x="0" y="-160" width={b} height="160" fill={`url(#${id})`} />
        <path d={`M0 -66q70 -34 150 -8t150 -14 ${b} 10V0H0z`} fill="#b5e3d0" />
        <rect x="0" y="0" width={b} height={FAHRBAHN} fill="#e3d8c0" />
        <rect x="0" y={FAHRBAHN - 1.6} width={b} height="1.6" fill="#bfb39a" />
        <rect x="0" y={FAHRBAHN} width={b} height={MAUER - FAHRBAHN} fill="#a5abaa" />
        <rect x="0" y={MAUER} width={b} height="12" fill="#d9ccb0" />
        {plaetze.map(({ e, mitte }) => (
          <g key={e.id} transform={`translate(${mitte} 0)`}>
            {bildVon(e, patina)}
          </g>
        ))}
        <g transform={`translate(${x + 96} ${JEEP_Y}) scale(0.85)`}>
          <Schatten b={130} d={0.12} />
          {weich(<JeepneySeite route="Iloilo City" />)}
        </g>
      </svg>
      <figcaption>{titel}</figcaption>
    </figure>
  )
}

export function Katalog() {
  const q = new URLSearchParams(location.search)
  const [gruppe, setGruppe] = useState((q.get('gruppe') as Gruppe | 'plan') ?? EINTRAEGE.find((e) => e.id === q.get('nur'))?.gruppe ?? (EINTRAEGE[0].gruppe as Gruppe))
  const [grau, setGrau] = useState(q.get('grau') === '1')
  const [patina, setPatina] = useState(q.get('patina') !== '0')
  const [fotos, setFotos] = useState(q.get('fotos') !== '0')
  const nur = q.get('nur')
  const liste = EINTRAEGE.filter((e) => (nur ? e.id === nur : e.gruppe === gruppe))
  const schalter: [string, boolean, (an: boolean) => void][] = [
    ['Graustufen', grau, setGrau],
    ['Gebrauchsspuren', patina, setPatina],
    ['Fotos', fotos, setFotos],
  ]
  return (
    <main className={`katalog ${grau ? 'grau' : ''}`}>
      <nav className="k-leiste">
        <strong>Gebäude-Katalog</strong>
        {GRUPPEN.map(([g, name]) => (
          <button key={g} className={g === gruppe ? 'an' : ''} onClick={() => setGruppe(g)}>
            {name} ({g === 'plan' ? PLAN.length : EINTRAEGE.filter((e) => e.gruppe === g).length})
          </button>
        ))}
        <span className="k-luecke" />
        {schalter.map(([name, an, setzen]) => (
          <label key={name}>
            <input type="checkbox" checked={an} onChange={(e) => setzen(e.target.checked)} /> {name}
          </label>
        ))}
      </nav>
      {gruppe === 'plan' && !nur ? (
        <div className="k-plan">
          {PLAN.map((p, i) => (
            <article key={p.id} className="k-karte">
              <header>
                <h2>
                  {i + 1}. {p.name}
                </h2>
                <p className="k-zone">{p.zonen.join(' · ')}</p>
              </header>
              <p>{p.merkmal}</p>
              {fotos && <Fotos dateien={p.fotos} />}
            </article>
          ))}
        </div>
      ) : liste.length ? (
        <>
          {gruppe === 'neu' && !nur && (
            <section className="k-karte k-zeile">
              <Zeile liste={liste} patina={patina} zoom={1.7} titel="Als Nachbarn an der Straße, Desktop" />
              <Zeile liste={liste} patina={patina} zoom={0.975} titel="iPhone" />
            </section>
          )}
          {liste.map((e) => (
            <Karte key={e.id} e={e} patina={patina} fotos={fotos} />
          ))}
        </>
      ) : (
        <p className="k-leer">Hier erscheinen ab Phase 2 die neuen Gebäude.</p>
      )}
    </main>
  )
}
