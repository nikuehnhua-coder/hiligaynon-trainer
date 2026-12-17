// Prototyp der Lernpfad-Karte (Iloilo & Guimaras) – getrennt von der App.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import '../src/styles.css'
import './karte.css'
import { Karte } from './Karte'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Karte />
  </StrictMode>,
)
