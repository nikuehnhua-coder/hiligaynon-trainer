import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import '../../src/styles.css'
import '../../src/strasse/strasse.css'
import './seite.css'
import { Seite } from './Seite'

createRoot(document.getElementById('root')!).render(<Seite />)
