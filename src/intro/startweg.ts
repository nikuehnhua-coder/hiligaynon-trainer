// Wer den Flug der Startanimation zeigt: „ebenen“ (vorab gezeichnet, bewegt vom Grafikchip) oder „leinwand“ (jedes Bild neu gezeichnet, wie bis zum 28.12.2026).
// Umschaltbar auf der Messseite, gilt auf diesem Gerät.
export type Startweg = 'ebenen' | 'leinwand'
const NAME = 'start-weg'
export const startweg = (): Startweg => {
  try { return localStorage.getItem(NAME) === 'leinwand' ? 'leinwand' : 'ebenen' } catch { return 'ebenen' }
}
export const startwegSetzen = (w: Startweg) => {
  try { if (w === 'ebenen') localStorage.removeItem(NAME); else localStorage.setItem(NAME, w) } catch { /* gilt dann nicht über das Neuladen hinaus */ }
}
