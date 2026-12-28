// „Mit Schwung“ mit Wellen und Möwen in einer Datei, fest abgemischt. Nichts Zufälliges: Wellen brechen am Ende der Melodiebögen,
// Möwen rufen nur, wo die Melodie Pause macht. Das Meer lässt dem Bass unten Platz.
import { einpegeln, faerben, filter, lautheit, legen, spur } from './klaenge.mjs'
import { kaiSchwung } from './kai.mjs'
import { meer, moewe, welle } from './natur.mjs'

/** [Sekunde, in der sie bricht, Größe 0–1, Seite, Stärke] */
const WELLEN = [
  [2.5, 0.45, -0.4, 0.8], [9.2, 1, 0.2, 1], [15.8, 0.3, 0.5, 0.75], [21.6, 0.7, -0.3, 0.95], [29.4, 1, 0.1, 1], [35.6, 0.15, -0.5, 0.75], [40.6, 0.7, 0.4, 0.95], [48.8, 0.45, -0.2, 0.8],
  [55.6, 0.3, 0.45, 0.75], [60.2, 1, -0.1, 1], [69.6, 0.7, 0.3, 0.9], [76.4, 0.3, -0.5, 0.75], [81.2, 0.7, 0, 0.95], [89.4, 0.45, 0.5, 0.8], [96.2, 0.3, -0.35, 0.75], [101.2, 1, 0.2, 1],
]
/** [Sekunde, Saat, Zahl der Rufe, Seite, Stärke]; ab Sekunde 60 pfeift jemand, dann nur noch kurz und am Rand */
const MOEWEN = [[8.6, 71, 1, 0.6, 0.85], [18.4, 73, 2, -0.7, 0.8], [38.2, 70, 3, 0.7, 1], [58.6, 73, 2, -0.6, 0.9], [79.2, 71, 1, 0.8, 0.7], [109.2, 72, 3, -0.7, 0.85]]
/** Lautstärke gegenüber der Musik */
export const PEGEL = { rauschen: 0.4, wellen: 0.42, moewen: 0.4 }

export function teile() {
  const { dauer, spur: musik } = kaiSchwung()
  const [wellen, moewen] = [spur(dauer), spur(dauer)]
  const stereo = (ziel, [l, r], zeit, staerke, seite) => { legen(ziel, l, zeit, staerke, seite - 0.35); legen(ziel, r, zeit, staerke, seite + 0.35) }
  WELLEN.forEach(([zeit, gross, seite, st], i) => {
    const w = welle(200 + i, gross)
    stereo(wellen, w, zeit - 0.37 * (6.5 + gross * 3), st * PEGEL.wellen, seite * 0.6)
  })
  MOEWEN.forEach(([zeit, saat, rufe, seite, st]) => stereo(moewen, moewe(saat, rufe), zeit, st * PEGEL.moewen, seite * 0.65))
  const rauschen = meer(5, dauer).map((a) => a.map((x) => x * PEGEL.rauschen))
  return { dauer, musik, moewen, wellen: faerben(wellen, () => filter('hoch', 150)), rauschen: faerben(rauschen, () => filter('hoch', 180)) }
}
export function kaiMeer() {
  const { dauer, ...t } = teile()
  const misch = [0, 1].map((c) => t.musik[c].map((x, k) => x + t.wellen[c][k] + t.moewen[c][k] + t.rauschen[c][k]))
  return { dauer, spur: einpegeln(misch, Math.min(-19.5, lautheit(misch))) }
}
