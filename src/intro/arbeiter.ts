// Arbeiter für das Intro: malt unabhängig vom Laden der App. Meldet, wann der Name kommt und wann die Sonne lange genug stand.
import { einrichten, type Leinwand } from './zeichner.ts'
import { ablauf } from './ablauf.ts'

const ich = self as unknown as { onmessage: ((e: MessageEvent) => void) | null; postMessage(n: unknown): void }
// oxlint-disable-next-line unicorn/require-post-message-target-origin -- Arbeiter, kein Fenster
const senden = (n: unknown) => ich.postMessage(n)
let groesse: ((b: number, h: number, d: number) => void) | undefined
ich.onmessage = ({ data }) => {
  if (data.leinwand) {
    const z = einrichten(data.leinwand as Leinwand, data.b, data.h, data.d)
    if (!z) return senden('geht nicht')
    groesse = z.groesse
    ablauf(z, data, senden)
  } else groesse?.(data.b, data.h, data.d)
}
