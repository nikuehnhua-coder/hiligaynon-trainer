// Intro beim Öffnen der App. Die Fläche #intro steht schon in index.html, damit nie ein weißer Bildschirm zu sehen ist; ob es läuft,
// entscheidet das kleine Skript dort (einmal je Öffnen, nicht nach einem Update und nicht im Prüfmodus). Antippen überspringt.
import './intro.css'
import { ablauf, type Meldung } from './ablauf.ts'
import { einrichten, lage } from './zeichner.ts'
import { MASS, sonne } from './sonnenform.ts'

const LAENGSTENS = 9000 // danach verschwindet es auch, wenn die App noch lädt
const flaeche = document.getElementById('intro')

if (flaeche && !document.documentElement.classList.contains('ohne-intro')) starten(flaeche)
else flaeche?.remove()

function starten(flaeche: HTMLElement) {
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches
  const masse = () => ({ b: flaeche.clientWidth, h: flaeche.clientHeight, d: Math.min(2, devicePixelRatio || 1) })
  const leinwand = document.createElement('canvas')
  flaeche.prepend(leinwand)
  const aufraeumen: (() => void)[] = []
  let weg = false
  let fertig = false

  const ausrichten = () => {
    const { b, h } = masse()
    const o = lage(b, h)
    flaeche.style.setProperty('--unter-sonne', `${Math.round(o.y + o.r * MASS.mitte.bis)}px`)
    flaeche.style.setProperty('--sonne-y', `${Math.round(o.y)}px`)
  }
  ausrichten()

  const schliessen = (sofort = false) => {
    if (weg) return
    weg = true
    flaeche.classList.add('weg', ...(sofort ? ['sofort'] : []))
    window.setTimeout(() => {
      aufraeumen.forEach((f) => f())
      flaeche.remove()
    }, 620)
  }
  const appDa = () => {
    const szene = document.querySelector('.neu-laden')
    return !!document.querySelector('.app') && (!szene || szene.classList.contains('weg'))
  }
  const warten = () => {
    if (weg) return
    if (fertig && appDa()) schliessen()
    else window.setTimeout(warten, 80)
  }
  const melden = (m: Meldung) => {
    if (m === 'geht nicht') return stillesBild()
    if (m === 'ende') {
      fertig = true
      warten()
    } else flaeche.classList.add(m)
  }
  /** Ohne Grafikkarte: dieselbe Sonne als stehendes Bild */
  const stillesBild = () => {
    const { b, h } = masse()
    const o = lage(b, h)
    leinwand.remove()
    flaeche.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 ${b} ${h}" aria-hidden="true"><g transform="translate(${o.x} ${o.y})">${sonne({ r: o.r })}</g></svg>`)
    for (const m of ['da', 'morgen', 'name'] as const) melden(m)
    window.setTimeout(() => melden('ende'), 1800)
  }

  flaeche.addEventListener('pointerdown', () => schliessen(true))
  const taste = (e: KeyboardEvent) => {
    if (!e.metaKey && !e.ctrlKey && !e.altKey) schliessen(true)
  }
  window.addEventListener('keydown', taste)
  aufraeumen.push(() => window.removeEventListener('keydown', taste))
  window.setTimeout(schliessen, LAENGSTENS)

  if ('transferControlToOffscreen' in leinwand) {
    const arbeiter = new Worker(new URL('./arbeiter.ts', import.meta.url), { type: 'module' })
    arbeiter.onmessage = (e) => melden(e.data)
    arbeiter.onerror = () => melden('geht nicht')
    const bild = leinwand.transferControlToOffscreen()
    arbeiter.postMessage({ leinwand: bild, ruhig, ...masse() }, [bild])
    const neu = () => {
      ausrichten()
      // oxlint-disable-next-line unicorn/require-post-message-target-origin -- Arbeiter, kein Fenster
      arbeiter.postMessage(masse())
    }
    window.addEventListener('resize', neu)
    aufraeumen.push(() => arbeiter.terminate(), () => window.removeEventListener('resize', neu))
  } else {
    // Ältere Browser: im Hauptteil zeichnen
    const m = masse()
    const z = einrichten(leinwand as HTMLCanvasElement, m.b, m.h, m.d)
    if (!z) return melden('geht nicht')
    aufraeumen.push(ablauf(z, { ...m, ruhig }, melden))
  }
}
