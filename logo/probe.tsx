// Ein Intro samt Übergang vor der echten Szene, für die Prüfseite /logo/ und für Bildfolgen.
// ohne fassung: das eingebaute Intro; ?fassung=ruhig|kraft|alt: frühere &tempo=0.5 &zeit=21 &linie=1 &halt=0 &ruhig=1; ?folge=1: nichts läuft, `await stand(t)` stellt den Zeitpunkt t (Sekunden) ein
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import '../src/styles.css'
import '../src/strasse/strasse.css'
import { ebenenBauen } from '../src/intro/ebenen'
import { vorlagenZeichnen } from '../src/intro/vorlagen'
import { buehneHolen, introVorbei } from '../src/intro/buehne'
import { spielen } from '../src/intro/intro-spiel'
import { MASS } from '../src/intro/sonnenform'
import { einrichtenAlt, type Fassung } from '../src/intro/alt/zeichner'
import { einrichten, lage } from '../src/intro/zeichner'
import { halteDerLinie } from '../src/route'
import { SzeneNeu } from '../src/strasse/neu/SzeneNeu'
import { stundeJetzt } from '../src/strasse/neu/tageszeit'
import { halteMitSzene } from '../src/strasse/szenen'

const q = new URLSearchParams(location.search)
const [linie, halt, tempo] = [['linie', 1], ['halt', 0], ['tempo', 1]].map(([k, s]) => Number(q.get(k as string) ?? s))
const fassung = (q.get('fassung') === 'neu' ? undefined : (q.get('fassung') ?? undefined)) as Fassung | undefined
const zeit = q.has('zeit') ? Number(q.get('zeit')) : stundeJetzt()
const halte = halteMitSzene(linie, 0, (e) => ({ zustand: halteDerLinie(linie).indexOf(e) <= halt ? 'aktuell' : 'gesperrt', geschafft: 0 }))

createRoot(document.getElementById('root')!).render(
  <div className="app mit-tabs">
    <main className="strassen-pfad">
      <div className="buehne"><SzeneNeu linie={linie} halte={halte} position={halt} zeit={zeit} untenFrei={12} /></div>
      <div className="probe-unten"><i /><i /><i className="dunkel" /><i /></div>
    </main>
  </div>,
)
const flaeche = document.getElementById('intro')!
const melden = (art: string) => window.parent.postMessage({ intro: art, fassung: fassung ?? 'neu' }, location.origin)

if (q.has('folge')) {
  const [b, h] = [innerWidth, innerHeight]
  const leinwand = document.createElement('canvas')
  flaeche.prepend(leinwand)
  const z = (fassung ? einrichtenAlt(leinwand, b, h, devicePixelRatio, { festhalten: true, fassung }) : einrichten(leinwand, b, h, devicePixelRatio, { festhalten: true }))!
  const ZEIT = z.zeit
  const o = lage(b, h)
  flaeche.style.setProperty('--unter-sonne', `${Math.round(o.y + o.r * MASS.mitte.bis)}px`)
  flaeche.classList.add('da')
  leinwand.style.transition = 'none'
  const name = flaeche.querySelector<HTMLElement>('.intro-name')!
  name.style.transition = 'none'
  let bewegungen: Animation[] | null = null
  // &mit=ebenen: der Flug so, wie ihn der Grafikchip aus den vorab gezeichneten Ebenen zeigt
  const dichte = Math.min(3, devicePixelRatio)
  const spiel = q.get('mit') === 'ebenen' ? ebenenBauen(leinwand, vorlagenZeichnen(b, h, dichte)!, { b, h }, 1).los() : null
  const stand = async (t: number) => {
    spiel?.stellen(t)
    const wo = buehneHolen()
    if (!wo || wo === 'einfach') return false
    const u = Math.min(1, Math.max(0, (t - ZEIT.ende) / ZEIT.uebergang))
    const da = Math.min(1, Math.max(0, (t - ZEIT.name) / 0.3)) * (1 - Math.min(1, (u * ZEIT.uebergang) / 0.24))
    name.style.opacity = String(da)
    name.style.transform = 'none'
    if (u > 0) {
      flaeche.classList.add('oeffnet')
      z.zielen(wo.landeplatz())
      bewegungen ??= wo.auftauchen(ZEIT.uebergang * 1000)
      for (const a of bewegungen) {
        a.pause()
        a.currentTime = u * ZEIT.uebergang * 1000
      }
    }
    flaeche.style.visibility = t > ZEIT.ende + ZEIT.uebergang ? 'hidden' : 'visible'
    if (q.has('laden')) z.laden(Number(q.get('laden')))
    z.bild(t, false, u)
    return true
  }
  Object.assign(window, { stand, ZEIT })
} else {
  const { ueberspringen } = spielen(flaeche, {
    fassung,
    tempo,
    ruhig: q.has('ruhig'),
    bereit: buehneHolen,
    fertig() {
      flaeche.remove()
      introVorbei()
      melden('vorbei')
    },
  })
  flaeche.addEventListener('click', ueberspringen)
}
