// Entwürfe zur Auswahl, getrennt von der App (keine Datenbank, Beispielstand):
//   ?layout=a | b   Desktop-Startseite      ?sonne   die zwei Sonnen am Ende der Lektion
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import '../../src/styles.css'
import '../../src/strasse/strasse.css'
import './entwurf.css'
import { Startseite } from './Startseite'
import { SonnenSeite } from './Sonnen'

const q = new URLSearchParams(location.search)
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {q.has('sonne') ? <SonnenSeite /> : <Startseite variante={q.get('layout') === 'b' ? 'b' : 'a'} />}
  </StrictMode>,
)
