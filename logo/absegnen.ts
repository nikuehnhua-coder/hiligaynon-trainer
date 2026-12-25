// Bogen zum Absegnen: neues Icon neben dem bisherigen, dann in echter Größe, rund (Android) und winzig (Browser)
import { svg } from './varianten'
const k = (g: number, b: string, rund = false) => `<div class="form" style="width:${g}px;height:${g}px;border-radius:${rund ? g : g * 0.225}px">${b}</div>`
const an = (id: string, h: string) => { document.getElementById(id)!.innerHTML = h }
an('g', `<div><h2>Neu</h2>${k(484, svg('untergang'))}</div><div><h2>Bisher</h2>${k(484, svg('meer'))}</div>`)
const reihe = k(180, svg('untergang')) + k(120, svg('untergang')) + k(120, svg('untergang', { rand: true }), true) + k(64, svg('untergang', { klein: true })) + k(32, svg('untergang', { klein: true }))
an('h', reihe)
an('d', reihe)
