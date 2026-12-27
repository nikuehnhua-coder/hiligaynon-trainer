// Bildtakt für den Zeichner des Intros in Safari. Dort läuft requestAnimationFrame in einem Arbeiter auf einer eigenen, groben Uhr: Bilder
// kommen alle 15 bis 23 ms (gemessen am 28.12.2026, iOS 27), der Schirm wechselt alle 16,7 ms. Das sieht man als winziges Stocken.
// Hier wartet der Arbeiter selbst genau bis zum nächsten Bild und richtet sich dabei nach dem Schirm, dessen Takt die Seite durchgibt.
// Ist die Seite mit Laden beschäftigt, läuft er allein im selben Takt weiter.
export const BILD_MS = 1000 / 60
/** Um so viel darf sich ein Wecker im Arbeiter verspäten; den Rest wartet er in kleinsten Schritten ab */
const WECKER_MS = 9
const jetzt = () => performance.timeOrigin + performance.now()

export interface Takt {
  /** Ruft `f` beim nächsten Bild mit dessen Zeit auf */
  naechstes: (f: (zeit: number) => void) => void
  /** Zeitpunkt eines Bildwechsels, von der Seite gemeldet */
  schirm?: (stempel: number) => void
}
export const browserTakt: Takt = { naechstes: (f) => void requestAnimationFrame(f) }

export function eigenerTakt(): Takt {
  let [basis, zuletzt, stempelVor] = [jetzt(), 0, 0]
  let warten: ((zeit: number) => void) | null = null
  let ziel = 0
  const kanal = new MessageChannel()
  const pruefen = () => {
    if (!warten) return
    if (jetzt() < ziel - 0.4) return kanal.port2.postMessage(0)
    const f = warten
    warten = null
    zuletzt = ziel
    f(ziel)
  }
  kanal.port1.onmessage = pruefen
  return {
    naechstes(f) {
      warten = f
      const ab = Math.max(jetzt(), zuletzt + BILD_MS / 2)
      ziel = basis + Math.ceil((ab - basis) / BILD_MS) * BILD_MS
      setTimeout(pruefen, Math.max(0, ziel - jetzt() - WECKER_MS))
    },
    schirm(stempel) {
      const abstand = stempel - stempelVor
      stempelVor = stempel
      // Nach einer Blockade kommt die Meldung zu spät: nur regelmäßige zählen
      if (Math.abs(abstand - BILD_MS) > 2.5) return
      const daneben = stempel - basis
      const fehler = daneben - Math.round(daneben / BILD_MS) * BILD_MS
      basis += fehler * 0.12 // sanft: Die Meldungen sind auf ganze Millisekunden gerundet
    },
  }
}
