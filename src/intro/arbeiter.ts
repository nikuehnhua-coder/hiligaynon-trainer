// Arbeiter für das Intro: malt unabhängig vom Laden der App und vom Zeichnen der Szene (Nachrichten: Auftrag und Meldung).
import { ablauf } from './ablauf.ts'
import type { Auftrag } from './intro-spiel.ts'
import { eigenerTakt, type Takt } from './takt.ts'
import { vorlagenZeichnen } from './vorlagen.ts'
import { einrichten } from './zeichner.ts'

const ich = self as unknown as { onmessage: ((e: MessageEvent<Auftrag>) => void) | null; postMessage(n: unknown, mit?: Transferable[]): void }
// oxlint-disable-next-line unicorn/require-post-message-target-origin -- Arbeiter, kein Fenster
const senden = (n: unknown, mit?: Transferable[]) => ich.postMessage(n, mit)
let lauf: ReturnType<typeof ablauf> | undefined
let takt: Takt | undefined
ich.onmessage = async ({ data }) => {
  if ('leinwand' in data) {
    // Alte Fassungen gibt es nur noch auf der Prüfseite
    const z = data.fassung ? (await import('./alt/zeichner.ts')).einrichtenAlt(data.leinwand, data.b, data.h, data.d, { fassung: data.fassung }) : einrichten(data.leinwand, data.b, data.h, data.d)
    if (!z) return senden('geht nicht')
    if (data.eigenerTakt) takt = eigenerTakt()
    // Ab hier braucht der Arbeiter die Seite eine Weile nicht: Sie kann derweil schon die App laden
    if (data.ebenen) senden('zeichnet')
    const vorlagen = data.ebenen ? vorlagenZeichnen(data.b, data.h, data.schirmdichte ?? data.d) : null
    lauf = ablauf(z, { ...data, wartet: !!vorlagen }, senden, takt)
    if (vorlagen) senden({ vorlagen }, [...new Set(vorlagen.map((v) => v.bild))])
  } else if ('ziel' in data) lauf?.oeffnen(data.ziel)
  else if ('laden' in data) lauf?.laden(data.laden)
  else if ('los' in data) {
    lauf?.los(data.los)
    senden('uebernommen')
  } else if ('vorbereiten' in data) lauf?.vorbereiten()
  else if ('schirm' in data) takt?.schirm?.(data.schirm)
  else lauf?.groesse(data)
}
