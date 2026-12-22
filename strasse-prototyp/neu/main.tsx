import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import '../../src/styles.css'
import '../../src/strasse/strasse.css'

const wurzel = createRoot(document.getElementById('root')!)
if (/[?&](bild|bogen|wz)=/.test(location.search)) void import('./Pruefbild').then((m) => wurzel.render(<m.Pruefbild />))
else void import('./Testseite').then((m) => wurzel.render(<m.Testseite />))
