// Bogen zum Auswählen: jede Fassung groß, dann nebeneinander in echter Symbolgröße (hell und dunkel) und als winziges Browser-Symbol
import { RUNDE3, runde3 } from './runde3'
import { svg } from './varianten'
const k = (g: number, b: string) => `<div class="form" style="width:${g}px;height:${g}px;border-radius:${g * 0.225}px">${b}</div>`
const alt = svg('meer')
const an = (id: string, h: string) => { document.getElementById(id)!.innerHTML = h }
an('g', RUNDE3.map((e) => `<div><h2>${e.name}</h2>${k(484, runde3(e.id))}</div>`).join('') + `<div><h2>Zum Vergleich: jetzt</h2>${k(484, alt)}</div>`)
const handy = RUNDE3.map((e) => `<div class="app">${k(120, runde3(e.id))}${e.name[0]}</div>`).join('') + `<div class="app">${k(120, alt)}jetzt</div>`
an('h', handy)
an('d', handy)
an('k', `Winzig: ${RUNDE3.map((e) => `<span>${e.name[0]}${k(64, runde3(e.id, { klein: true }))}${k(32, runde3(e.id, { klein: true }))}</span>`).join('')}`)
