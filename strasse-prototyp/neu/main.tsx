import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import '../../src/styles.css'
import '../../src/strasse/strasse.css'
import { Pruefbild } from './Pruefbild'
import { Testseite } from './Testseite'

createRoot(document.getElementById('root')!).render(new URLSearchParams(location.search).has('bild') ? <Pruefbild /> : <Testseite />)
