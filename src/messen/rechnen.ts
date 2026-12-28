// Wertet die Messung aus (…/?messen). Ohne Bildschirm, damit es sich einzeln prüfen lässt (tests/messen.test.ts).
export type Abschnitt = 'ruhig' | 'schnell' | 'stau' | 'intro'
/** Ein Bild: Zeitpunkt, Abstand zum vorigen (ms), was seit dem vorigen gelaufen ist */
export type Bild = [zeit: number, abstand: number, lief: string]
export type Messung = Partial<Record<Abschnitt, Bild[]>>
export const NAMEN: Record<Abschnitt, string> = { ruhig: 'Fünf ruhige Wische', schnell: 'Fünf schnelle Wische', stau: 'Stau ansehen', intro: 'Startanimation' }

const mitte = (z: number[]) => [...z].sort((a, b) => a - b)[Math.floor(z.length / 2)] ?? 0
/** Üblicher Abstand zweier Bilder auf diesem Gerät */
export const takt = (m: Messung) => mitte(Object.values(m).flat().map((b) => b[1]).filter((d) => d > 3)) || 1000 / 60

export function auswerten(bilder: Bild[], ueblich: number) {
  const haenger = bilder.filter(([, d]) => d > ueblich * 1.6).sort((a, b) => b[1] - a[1])
  return {
    bilder: bilder.length,
    dauer: bilder.reduce((s, [, d]) => s + d, 0),
    haenger: haenger.length,
    lang: haenger.filter(([, d]) => d > 50).length,
    laengster: Math.round(Math.max(0, ...bilder.map(([, d]) => d))),
    schlimmste: haenger.slice(0, 4).map(([t, d, lief]) => `${Math.round(d)} ms nach ${((t - bilder[0][0]) / 1000).toFixed(1)} s${lief ? ` (${lief})` : ''}`),
  }
}

export function bericht(m: Messung, geraet: string[]) {
  const ueblich = takt(m)
  const zeilen = [`Messung Hiligaynon-Trainer`, ...geraet, `Übliche Bildrate: ${Math.round(1000 / ueblich)} je Sekunde`]
  for (const a of Object.keys(NAMEN) as Abschnitt[]) {
    const b = m[a]
    if (!b?.length) { zeilen.push(`${NAMEN[a]}: nicht gemessen`); continue }
    const w = auswerten(b, ueblich)
    zeilen.push(`${NAMEN[a]}: ${(w.dauer / 1000).toFixed(1)} s, ${w.bilder} Bilder, ${w.haenger} Hänger, davon ${w.lang} über 50 ms, längster Abstand ${w.laengster} ms${w.schlimmste.length ? `\n  ${w.schlimmste.join('\n  ')}` : ''}`)
  }
  return zeilen.join('\n')
}
