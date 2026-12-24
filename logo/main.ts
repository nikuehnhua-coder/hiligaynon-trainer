// Prüfseite: jeder Entwurf in 1024, 180, 60 und 32 Bildpunkten, abgerundet (iPhone), rund und tropfenfrei beschnitten (Android)
import { ENTWUERFE, GEWAEHLT, svg } from './varianten'

const nur = new URLSearchParams(location.search).get('nur')
const form = (id: string, g: number, art: 'eck' | 'rund', wahl = {}) =>
  `<div class="form" style="width:${g}px;height:${g}px;border-radius:${art === 'rund' ? '50%' : `${g * 0.225}px`}">${svg(id, wahl)}</div>`
const reihe = (id: string, ton: string) =>
  `<div class="reihe ${ton}">${[180, 60, 32].map((g) => form(id, g, 'eck', { klein: g <= 32 }) + form(id, g, 'rund', { klein: g <= 32, rand: true })).join('')}</div>`
document.getElementById('liste')!.innerHTML = ENTWUERFE.filter((e) => !nur || e.id === nur)
  .map((e) => `<div><h2>${e.name}${e.id === GEWAEHLT ? ' <small>– eingebaut</small>' : ''}</h2><div class="form gross" style="border-radius:22.5% / 22.5%">${svg(e.id)}</div>${reihe(e.id, 'hell')}${reihe(e.id, 'dunkel')}</div>`)
  .join('')
