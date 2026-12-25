// Bogen zum Auswählen: jede Fassung groß, dann nebeneinander in echter Symbolgröße (hell und dunkel) und als winziges Browser-Symbol
import { RUNDE2, runde2 } from './runde2'
const heute = '/apple-touch-icon.png'
const k = (g: number, b: string) => `<div class="form" style="width:${g}px;height:${g}px;border-radius:${g * 0.225}px">${b}</div>`
const alt = `<img src="${heute}" width="100%">`
const an = (id: string, h: string) => { document.getElementById(id)!.innerHTML = h }
an('g', RUNDE2.map((e) => `<div><h2>${e.name}</h2>${k(424, runde2(e.id))}</div>`).join('') + `<div><h2>Zum Vergleich: jetzt</h2>${k(424, alt)}</div>`)
const handy = RUNDE2.map((e) => `<div class="app">${k(120, runde2(e.id))}Nr. ${e.name[0]}</div>`).join('') + `<div class="app">${k(120, alt)}jetzt</div>`
an('h', handy)
an('d', handy)
an('k', `Winzig: ${RUNDE2.map((e) => `<span>${e.name[0]}${k(64, runde2(e.id, { klein: true }))}${k(32, runde2(e.id, { klein: true }))}</span>`).join('')}`)
