// Gebäude-Katalog: nur auf dem Entwicklungsserver (http://localhost:5173/katalog/), nie in der App.
//   ?gruppe=neu | bisher | wahrzeichen   ?nur=<id>   ?grau=1   ?patina=0
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import '../src/styles.css'
import '../src/strasse/strasse.css'
import './katalog.css'
import { Katalog } from './Katalog'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Katalog />
  </StrictMode>,
)
