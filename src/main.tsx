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

geraetEinrichten()
aktualisierungEinrichten()
alteZeitzoneMerken().catch(() => {})

// Link für Muttersprachler: …/?review öffnet nur den Prüfmodus
const Pruefmodus = lazy(() => import('./Pruefmodus'))
const pruefen = new URLSearchParams(location.search).has('review')
if (!pruefen) {
  toeneEinrichten()
  neustartEinrichten()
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
      ) : (
        <App />
      )}
    </Fehlergrenze>
  </StrictMode>,
)
