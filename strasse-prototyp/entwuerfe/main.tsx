// Entwürfe zur Auswahl, getrennt von der App (keine Datenbank, Beispielstand):
//   ?layout=a | b   Desktop-Startseite
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import '../../src/styles.css'
import '../../src/strasse/strasse.css'
import './entwurf.css'
import { Startseite } from './Startseite'

const q = new URLSearchParams(location.search)
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Startseite variante={q.get('layout') === 'b' ? 'b' : 'a'} />
  </StrictMode>,
)
