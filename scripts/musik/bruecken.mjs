// Zwei kurze Überleiter für die App, je zwei Schläge lang: „Morgens am Kai“ steht in G, das Thema aus „Mangoschatten“ in F. Die Ukulele streicht den Griff,
// der ins neue Lied führt (C7 oder D7), die Marimba läuft hinauf bis zu dessen erstem Ton. Der Nachklang reicht in das neue Lied hinein.
import { bass, einpegeln, faerben, filter, hall, hoehe, legen, marimba, RATE, saite, spur, zufall } from './klaenge.mjs'
import { liste, UKE } from './stuecke.mjs'

function bruecke({ tempo, griff, grund, lauf, saat }) {
  const viertel = 60 / tempo
  const rnd = zufall(saat)
  const ziel = spur(2 * viertel + 0.9)
  liste(UKE[griff]).forEach((n, i) => legen(ziel, saite(hoehe(n), { rnd }), 0.004 + i * 0.024, 0.3, -0.32, false))
  legen(ziel, bass(hoehe(grund), 1.8 * viertel), 0, 0.36, 0, false)
  liste(lauf).forEach((n, i) => legen(ziel, marimba(hoehe(n), rnd), i * viertel / 2, 0.34 + i * 0.035, 0.22, false))
  // Auf der Eins des neuen Lieds klingt der alte Griff rasch aus
  const eins = Math.round(2 * viertel * RATE)
  const s = faerben(hall(ziel, { menge: 0.2, kreis: false }), () => filter('tief', 7200, 0.6), false)
    .map((a) => a.map((x, k) => x * (k < eins ? 1 : Math.exp(-(k - eins) / (0.16 * RATE))) * Math.min(1, (a.length - 1 - k) / 2000)))
  return einpegeln(s, -24)
}
export const zumThema = () => bruecke({ tempo: 100, griff: 'C7', grund: 'C3', lauf: 'C4 E4 G4 Bb4', saat: 51 })
export const zumLied = () => bruecke({ tempo: 96, griff: 'D7', grund: 'D3', lauf: 'D4 F#4 A4 C5', saat: 52 })
