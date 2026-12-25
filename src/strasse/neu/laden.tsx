// Ladebild der Szene. Eigene Datei, weil es schon zu sehen ist, bevor die Bilder geladen sind. Bewusst keine Landschaft, sonst sieht es aus wie
// eine fertige Szene, der etwas fehlt: ruhige Fläche, die Sonne aus dem Intro, ihre acht Strahlenbündel leuchten nach und nach auf.
// Ist die Szene da, geht die Sonne an ihren Platz am Himmel. Klappt es nicht, sagt das Bild das, und die Bedienung darunter läuft normal weiter.
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { buehneMelden, type Landeplatz } from '../../intro/buehne'
import { beimLaden, ladeanteil, LANGE_MS, RUHIG_MS } from '../../intro/ladestand'
import { scheibe, strahlbilder } from '../../intro/sonnenform'
import { tx } from '../../sprache'

/** So lange darf die Szene brauchen, bevor die einfache Ansicht gilt */
const GEDULD = 7000
// Beim Start lösen sich zwei Ladebilder ab (Datei holen, dann zeichnen): Die Uhr läuft dabei weiter
let [seit, zuletzt] = [0, -1e9]
const uhr = () => {
  const jetzt = performance.now()
  if (jetzt - zuletzt > 600) seit = jetzt
  zuletzt = jetzt
  return seit
}

const R = 100
const STRAHLEN = strahlbilder({ r: R })
const BUENDEL = Array.from({ length: 8 }, (_, k) => STRAHLEN.filter((s) => s.buendel === k))

/** Die Sonne mit Ladeanzeige: `anteil` 0–1 */
export function Ladesonne({ anteil, seitWann = 0 }: { anteil: number; seitWann?: number }) {
  const an = Math.floor(anteil * 8 + 0.02)
  return (
    <svg className="lade-sonne" viewBox="-250 -250 500 500" aria-hidden="true" style={{ '--takt': `${-Math.round(seitWann)}ms` } as CSSProperties}>
      {BUENDEL.map((l, k) => (
        <g key={k} className={`lade-buendel ${k < an ? 'an' : k === an ? 'gleich' : ''}`}>
          {l.map((s) => <g key={s.grad} transform={`rotate(${s.grad})`}><path d={s.links} fill={s.dunkel} /><path d={s.rechts} fill={s.hell} /></g>)}
        </g>
      ))}
      <g className="lade-scheibe" dangerouslySetInnerHTML={{ __html: scheibe(R) }} />
    </svg>
  )
}

/** Liegt beim Start über der Szene, bis die sichtbaren Abschnitte gezeichnet sind. `kaputt`: Die Szene kommt nicht mehr. */
export function Laden({ weg = false, kaputt = false, onEinfach, onWieder, ziel }: { weg?: boolean; kaputt?: boolean; /** Sparsame Ansicht nach Abstürzen: Hier geht es zurück zur Straße */ onWieder?: () => void; onEinfach?: (ja: boolean) => void; ziel?: () => Landeplatz | null }) {
  const [einfach, setEinfach] = useState(kaputt)
  const ruht = einfach && !weg
  const [anteil, setAnteil] = useState(ladeanteil)
  // Kurzes Laden soll gar nicht auffallen: Die Sonne kommt erst nach einem Moment
  const [stufe, setStufe] = useState<0 | 1 | 2>(() => (performance.now() - uhr() > RUHIG_MS ? 1 : 0))
  const flaeche = useRef<HTMLDivElement>(null)
  const [abgereist, setAbgereist] = useState(false)
  useEffect(() => beimLaden(setAnteil), [])
  useEffect(() => {
    if (weg) return
    const ab = uhr()
    const rest = (ms: number) => Math.max(0, ab + ms - performance.now())
    const uhren = [
      window.setTimeout(() => setEinfach(true), kaputt ? 0 : rest(GEDULD)),
      window.setTimeout(() => setStufe((s) => (s ? s : 1)), rest(RUHIG_MS)),
      window.setTimeout(() => setStufe(2), rest(LANGE_MS)),
    ]
    return () => {
      uhren.forEach(clearTimeout)
      zuletzt = performance.now()
    }
  }, [weg, kaputt])
  useEffect(() => {
    onEinfach?.(ruht)
    if (ruht) buehneMelden('einfach')
  }, [ruht, onEinfach])

  // Unter dem Intro ist es nie zu sehen; dort ohne Überblenden, sonst schimmert es beim Übergang durch
  const imIntro = weg && !!document.getElementById('intro')
  // Alles bereit: Die Sonne wandert an ihren Platz, nachts wird sie dabei zum Mond
  useEffect(() => {
    if (!weg) return
    const el = flaeche.current
    const sonne = el?.querySelector<SVGElement>('.lade-sonne')
    const wo = ziel?.()
    const fertig = () => setAbgereist(true)
    if (!el || !sonne || !wo || imIntro || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const id = window.setTimeout(fertig, 400)
      return () => window.clearTimeout(id)
    }
    const k = sonne.getBoundingClientRect()
    const o = { duration: 620, fill: 'both', easing: 'cubic-bezier(0.45, 0, 0.2, 1)' } as const
    const reise = sonne.animate([{ transform: 'none' }, { transform: `translate(${wo.x - k.left - k.width / 2}px, ${wo.y - k.top - k.height / 2}px) scale(${wo.r / ((k.width / 500) * R)})` }], o)
    for (const b of sonne.querySelectorAll('.lade-buendel')) b.animate([{}, { transform: 'scale(0.3)', opacity: 0 }], { duration: 380, fill: 'both', easing: 'ease-in' })
    for (const c of sonne.querySelectorAll('.lade-scheibe circle')) c.animate([{}, { fill: wo.farbe }], { duration: 480, fill: 'both' })
    reise.onfinish = fertig
    return () => reise.cancel()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weg])

  if (abgereist && weg) return <div className="neu-laden weg sofort" />
  return (
    <div ref={flaeche} className={`neu-laden ${weg ? 'weg' : ''} ${ruht ? 'ruht' : ''} ${imIntro ? 'sofort' : ''}`} role={weg ? undefined : 'status'}>
      {(stufe > 0 || ruht) && (
        <div className="lade-mitte">
          <Ladesonne anteil={ruht ? 0 : weg ? 1 : anteil} seitWann={performance.now() - seit} />
          <p className="lade-text">
            {ruht && onWieder ? tx('Die Straße macht kurz Pause, damit die App stabil läuft. Lernen kannst du wie immer.', 'The street is taking a short break so the app stays stable. You can learn as usual.') : ruht ? tx('Das Straßenbild kommt gerade nicht. Lernen kannst du trotzdem.', 'The street picture isn’t coming right now. You can still learn.') : stufe === 2 ? tx('Lädt … heute dauert es etwas länger', 'Loading … a bit slower today') : tx('Lädt …', 'Loading …')}
          </p>
          {ruht && (
            <button className="laden-neu" onClick={onWieder ?? (() => window.location.reload())}>
              {onWieder ? tx('Straße wieder zeigen', 'Show the street again') : tx('Straße neu laden', 'Reload the street')}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
