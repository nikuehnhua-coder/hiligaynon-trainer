// Prototyp der Lernpfad-Ansicht als 2D-Seitenansicht – getrennt von der App.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import '../src/styles.css'
import '../src/strasse/strasse.css'
import { StrassenAnsicht } from './StrassenAnsicht'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StrassenAnsicht />
  </StrictMode>,
)
