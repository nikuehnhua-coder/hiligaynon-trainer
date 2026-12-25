// Formen, die mehrere gemauerte Wahrzeichen brauchen: Kreise, Rundbögen und Spuren von Regen und Alter.
import { bogenfeld, reihe, z, zufall } from '../bauten/teile'

export const ring = (x: number, y: number, r: number) => `M${z(x - r)} ${z(y)}a${z(r)} ${z(r)} 0 1 0 ${z(2 * r)} 0a${z(r)} ${z(r)} 0 1 0 ${z(-2 * r)} 0z`
/** Rundbogenfeld: Mitte x, Sohle u, Breite b, Scheitelhöhe h, ringsum um a vergrößert */
export const rundbogen = (x: number, u: number, b: number, h: number, a = 0) => bogenfeld(x - b / 2 - a, u - h - a, b + 2 * a, h + a, b / 2 + a)
/** Flacher Bogen (Stichbogen) über einem rechteckigen Feld */
export const stichbogen = (x: number, u: number, b: number, h: number, stich: number) => `M${z(x - b / 2)} ${z(u)}v${z(-h + stich)}q${z(b / 2)} ${z(-2 * stich)} ${z(b)} 0v${z(h - stich)}z`
/** Dunkle Regenspuren unter einem Gesims: schmale, weich auslaufende Bahnen, dichter an einigen Stellen */
export const zungen = (x0: number, x1: number, y: number, h: number, saat: number) => { const n = Math.max(3, Math.round((x1 - x0) / 2.6)); const w = (x1 - x0) / n; return reihe(n, (i) => { if (zufall(saat + Math.floor(i / 4) * 5.3) < 0.24) return ''; const t = h * (0.24 + zufall(saat + i * 1.9) * (0.3 + zufall(saat + Math.floor(i / 5) * 3.1) * 0.6)); const b = w * (0.6 + zufall(saat + i * 2.7) * 0.5); return `M${z(x0 + i * w)} ${z(y)}h${z(b)}l${z(-b * 0.16)} ${z(t * 0.7)}q${z(-b * 0.1)} ${z(t * 0.3)} ${z(-b * 0.34)} ${z(t * 0.3)}t${z(-b * 0.34)} ${z(-t * 0.3)}z` }).join('') }
/** Fleckiger Belag auf waagrechten Kanten */
export const belag = (x0: number, x1: number, y: number, saat: number) => reihe(Math.round((x1 - x0) / 9), (i) => { const x = x0 + i * 9 + zufall(saat + i) * 5; const b = 4 + zufall(saat + i * 2) * 9; return `M${z(x)} ${z(y)}h${z(b)}q${z(-b * 0.2)} ${z(1.4 + zufall(i + saat) * 1.6)} ${z(-b * 0.6)} 1.200q${z(-b * 0.3)} 0.600 ${z(-b * 0.4)} -1.200z` }).join('')
/** Große, weiche Flecken im Putz: [x, y, Breite, Höhe] je Feld, `n` Stück */
export const putzflecken = (x: number, y: number, b: number, h: number, n: number, saat: number) => reihe(n, (i) => { const w = 9 + zufall(saat + i) * 15; const t = 6 + zufall(saat + i + 5) * 10; const [a, c] = [x + zufall(saat + i * 2.1) * Math.max(1, b - w), y + zufall(saat + i * 3.7) * Math.max(1, h - t)]; return `M${z(a)} ${z(c + t * 0.4)}q${z(w * 0.1)} ${z(-t * 0.45)} ${z(w * 0.42)} ${z(-t * 0.36)}t${z(w * 0.5)} ${z(t * 0.3)}q${z(w * 0.06)} ${z(t * 0.4)} ${z(-w * 0.26)} ${z(t * 0.5)}t${z(-w * 0.46)} ${z(-t * 0.04)}q${z(-w * 0.24)} ${z(-t * 0.1)} ${z(-w * 0.2)} ${z(-t * 0.4)}z` }).join('')
