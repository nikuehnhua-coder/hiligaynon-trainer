import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import '@fontsource-variable/bricolage-grotesque'
import './styles.css'
import './wiederholen.css'
import './tastatur.css'
import { geraetEinrichten } from './geraet'
import { aktualisierungEinrichten } from './aktualisierung'
import { alteZeitzoneMerken } from './lerntag'
import { toeneEinrichten } from './tonspeicher'
import { Fehlergrenze } from './Fehlergrenze'
import { neustartEinrichten } from './neustart'
import { startklangEinrichten } from './startklang'

geraetEinrichten()
aktualisierungEinrichten()
alteZeitzoneMerken().catch(() => {})

// Link für Muttersprachler: …/?review öffnet nur den Prüfmodus
const Pruefmodus = lazy(() => import('./Pruefmodus'))
const pruefen = new URLSearchParams(location.search).has('review')
// Nur für Nikolas, nirgends verlinkt: …/?schaffnerin zeigt alle Haltungen, Entwürfe und Auftritte
const Vorschau = lazy(() => import('./schaffnerin/Vorschau'))
const vorschau = new URLSearchParams(location.search).has('schaffnerin')
// Ebenso …/?musik: Hörprobe für Musik und Klänge
const Hoerprobe = lazy(() => import('./hoerprobe/Hoerprobe'))
const musik = new URLSearchParams(location.search).has('musik')
// …/?messen: die App mit einer Tafel, die misst, wie flüssig sie auf diesem Gerät läuft
const Messseite = lazy(() => import('./messen/Messseite'))
const messen = new URLSearchParams(location.search).has('messen')
if (!pruefen && !vorschau && !musik) {
  toeneEinrichten()
  neustartEinrichten()
  startklangEinrichten()
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Fehlergrenze>
      {pruefen ? (
        <div className="app">
          <Suspense>
            <Pruefmodus />
          </Suspense>
        </div>
      ) : vorschau ? (
        <Suspense>
          <Vorschau />
        </Suspense>
      ) : musik ? (
        <Suspense>
          <Hoerprobe />
        </Suspense>
      ) : messen ? (
        <Suspense>
          <Messseite />
        </Suspense>
      ) : (
        <App />
      )}
    </Fehlergrenze>
  </StrictMode>,
)
