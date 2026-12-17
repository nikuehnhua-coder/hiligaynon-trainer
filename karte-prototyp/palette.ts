// Feste Kartenpalette (16 Farben), angelehnt an Kurzgesagt: gesättigt, aber harmonisch.
// Alle Kartenfarben leiten sich hiervon ab (CSS-Variablen --p-…, Bilder direkt aus PALETTE).
// Warme Akzente (gelb, orange, rot) nur für Orte und den Jeepney.
export const PALETTE = {
  meerTief: '#126c93',
  meer: '#1b93b5',
  flach: '#4fcac5',
  fluss: '#3a8ea6',
  sand: '#f2d595',
  gruenHell: '#a3d85e',
  gruen: '#74c24f',
  gruenDunkel: '#4b9d46',
  wald: '#2e7a46',
  stein: '#dcd5c3',
  steinDunkel: '#9b9380',
  erde: '#b98b56',
  wolke: '#f4f8fc',
  gelb: '#f6c445',
  orange: '#ee8a3b',
  rot: '#d5503f',
} as const

/** Einheitlicher Schlagschatten: Licht von oben links, Schatten nach rechts unten */
export const SCHATTEN = { farbe: 'rgba(16, 58, 46, 0.28)', versatz: 0.28 }

export const paletteVariablen = Object.fromEntries(
  Object.entries(PALETTE).map(([k, v]) => [`--p-${k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}`, v]),
) as Record<string, string>
