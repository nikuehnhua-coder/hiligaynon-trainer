// Arbeiter für das Intro: malt unabhängig vom Laden der App und vom Zeichnen der Szene (Nachrichten: Auftrag und Meldung).
import { ablauf } from './ablauf.ts'
import type { Auftrag } from './intro-spiel.ts'
import { einrichten } from './zeichner.ts'

const ich = self as unknown as { onmessage: ((e: MessageEvent<Auftrag>) => void) | null; postMessage(n: unknown): void }
// oxlint-disable-next-line unicorn/require-post-message-target-origin -- Arbeiter, kein Fenster
const senden = (n: unknown) => ich.postMessage(n)
let lauf: ReturnType<typeof ablauf> | undefined
ich.onmessage = ({ data }) => {
  if ('leinwand' in data) {
    const z = einrichten(data.leinwand, data.b, data.h, data.d, { fassung: data.fassung })
    if (!z) return senden('geht nicht')
    lauf = ablauf(z, data, senden)
  } else if ('ziel' in data) lauf?.oeffnen(data.ziel)
  else lauf?.groesse(data)
}
