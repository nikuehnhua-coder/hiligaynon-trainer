import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import '@fontsource-variable/bricolage-grotesque'
import './styles.css'
import { geraetEinrichten } from './geraet'
import { aktualisierungEinrichten } from './aktualisierung'
import { alteZeitzoneMerken } from './lerntag'
import { Fehlergrenze } from './Fehlergrenze'

geraetEinrichten()
aktualisierungEinrichten()
alteZeitzoneMerken().catch(() => {})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Fehlergrenze>
      <App />
    </Fehlergrenze>
  </StrictMode>,
)
