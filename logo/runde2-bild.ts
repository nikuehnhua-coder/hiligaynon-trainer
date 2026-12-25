// Bogen für den Chat: alle Fassungen der zweiten Runde groß und in echter Symbolgröße, dazu der Vergleich mit der Flaggensonne
import { flaggensonne, RUNDE2, runde2 } from './runde2'
const k = (g: number, b: string, rund = false) => `<div class="form" style="width:${g}px;height:${g}px;border-radius:${rund ? '50%' : `${g * 0.225}px`}">${b}</div>`
const nur = new URLSearchParams(location.search).get('nur')
const reihe = (id: string, d = '') => `<div class="reihe ${d}">${k(120, runde2(id))}${k(60, runde2(id))}${k(60, runde2(id, { rand: true }), true)}${k(32, runde2(id, { klein: true }))}${k(16, runde2(id, { klein: true }))}</div>`
document.getElementById('g')!.innerHTML = RUNDE2.filter((e) => !nur || e.id === nur).map((e) => `<div><h2>${e.name}</h2><p>${e.text}</p>${k(558, runde2(e.id))}${reihe(e.id)}${reihe(e.id, 'd')}</div>`).join('')
const s = (t: string) => `<svg style="flex:none" width="330" height="330" viewBox="-240 -240 480 480">${t}</svg>`
document.getElementById('flagge')!.innerHTML = `${s(flaggensonne({ x: 0, y: 0, r: 100, f: '#fcd116', ganz: true }))}<div>Links: die Sonne, wie sie in den Entwürfen steckt, einmal ganz. Maße aus der Bauzeichnung der Flagge von 1936: acht Bündel, der mittlere Strahl doppelt so breit wie die seitlichen, Enden gerade abgeschnitten.</div>`
