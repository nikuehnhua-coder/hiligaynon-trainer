// Bogen zum Absegnen: neues Icon, die Spiegelung vergrößert, dann in echter Größe, rund (Android) und winzig (Browser)
import { svg } from './varianten'
const k = (g: number, b: string, rund = false) => `<div class="form" style="width:${g}px;height:${g}px;border-radius:${rund ? g : g * 0.225}px">${b}</div>`
const an = (id: string, h: string) => { document.getElementById(id)!.innerHTML = h }
an('g', `<div><h2>Neu</h2>${k(484, svg('untergang'))}</div><div><h2>Die Spiegelung von nah</h2>${k(484, svg('untergang').replace('viewBox="0 0 1024 1024"', 'viewBox="250 500 524 524"'))}</div>`)
const reihe = k(180, svg('untergang')) + k(120, svg('untergang')) + k(120, svg('untergang', { rand: true }), true) + k(64, svg('untergang', { klein: true })) + k(32, svg('untergang', { klein: true }))
an('h', reihe)
an('d', reihe)
