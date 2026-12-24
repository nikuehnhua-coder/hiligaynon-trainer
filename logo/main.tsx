// Prüfseite: alle Intro-Fassungen mit Übergang in die echte Szene (probe.html), die gemeinsame Sonne, die Logo-Entwürfe.
import { renderToStaticMarkup } from 'react-dom/server'
import '../src/styles.css'
import { sonne } from '../src/intro/sonnenform'
import { FASSUNG, type Fassung } from '../src/intro/zeichner'
import Sonne from '../src/Sonne'
import { ENTWUERFE, GEWAEHLT, svg } from './varianten'

// ---- Intro ----
const FASSUNGEN: [Fassung, string][] = [['ruhig', 'A · Ruhiger'], ['kraft', 'B · Kräftiger'], ['alt', 'Bisher']]
const ZEITEN: [string, string][] = [['6.4', 'Morgen'], ['12', 'Mittag'], ['17.8', 'Abend'], ['21', 'Nacht']]
const wahl = { zeit: '12', tempo: '1', art: 'handy', folge: 'zugleich' }
type Wahl = keyof typeof wahl
const GRUPPEN: [Wahl, [string, string][]][] = [
  ['zeit', ZEITEN],
  ['tempo', [['1', 'Normal'], ['0.5', 'Halbe Geschwindigkeit']]],
  ['art', [['handy', 'Handy'], ['desktop', 'Desktop']]],
  ['folge', [['zugleich', 'Alle zugleich'], ['nacheinander', 'Nacheinander']]],
]
const knoepfe = document.getElementById('knoepfe')!
const buehnen = document.getElementById('buehnen')!
const starten = (f: Fassung) => {
  const el = buehnen.querySelector<HTMLIFrameElement>(`[data-fassung=${f}] iframe`)!
  el.src = `./probe.html?fassung=${f}&zeit=${wahl.zeit}&tempo=${wahl.tempo}&n=${Date.now()}`
}
const alle = () => {
  FASSUNGEN.forEach(([f], i) => {
    if (wahl.folge === 'zugleich' || !i) starten(f)
    else buehnen.querySelector<HTMLIFrameElement>(`[data-fassung=${f}] iframe`)!.src = 'about:blank'
  })
}
window.addEventListener('message', (e) => {
  if (e.origin !== location.origin || e.data?.intro !== 'vorbei' || wahl.folge !== 'nacheinander') return
  const danach = FASSUNGEN[FASSUNGEN.findIndex(([f]) => f === e.data.fassung) + 1]
  if (danach) window.setTimeout(() => starten(danach[0]), 900)
})
/** Alle Fassungen stehen immer nebeneinander und werden so klein, dass sie ins Fenster passen */
const einpassen = () => {
  const [b, h] = wahl.art === 'handy' ? [390, 844] : [1280, 800]
  const platz = innerHeight - buehnen.getBoundingClientRect().top - scrollY - 50
  const m = Math.min(0.8, (buehnen.clientWidth - 14 * (FASSUNGEN.length - 1)) / FASSUNGEN.length / b, Math.max(0.4, platz / h))
  for (const r of buehnen.querySelectorAll<HTMLElement>('.rahmen')) {
    r.style.cssText = `width:${b * m}px;height:${h * m}px`
    const f = r.firstElementChild as HTMLIFrameElement
    f.width = `${b}`
    f.height = `${h}`
    f.style.transform = `scale(${m})`
  }
}
window.addEventListener('resize', einpassen)
const aufbauen = () => {
  buehnen.innerHTML = FASSUNGEN.map(([f, name]) => `<div data-fassung="${f}"><h2>${name}${f === FASSUNG ? ' <small>– eingebaut</small>' : ''}</h2><div class="rahmen"><iframe title="${name}"></iframe></div><p><button data-nochmal="${f}">Nochmal</button></p></div>`).join('')
  knoepfe.innerHTML = `<button class="los" data-los>Alle nochmal</button>${GRUPPEN.map(([k, l]) => `<div>${l.map(([w, n]) => `<button data-k="${k}" data-w="${w}" aria-pressed="${wahl[k] === w}">${n}</button>`).join('')}</div>`).join('')}`
  einpassen()
  alle()
}
document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button')
  if (!b) return
  if (b.dataset.nochmal) starten(b.dataset.nochmal as Fassung)
  else if (b.dataset.k) {
    wahl[b.dataset.k as Wahl] = b.dataset.w!
    aufbauen()
  } else alle()
})
const q = new URLSearchParams(location.search)
if (!q.has('ohneintro')) aufbauen()

// ---- Dieselbe Sonne dreimal ----
document.getElementById('drei')!.innerHTML = [
  ['Logo', svg(GEWAEHLT)],
  ['Intro', `<svg viewBox="-150 -150 300 300" width="100%" height="100%"><circle r="135" fill="#d9603f"/>${sonne({ r: 54 })}</svg>`],
  ['Lektionsende', renderToStaticMarkup(<Sonne />)],
].map(([n, b]) => `<div><h2>${n}</h2><div>${b}</div></div>`).join('')

// ---- Logo: jeder Entwurf in 1024, 180, 60 und 32 Bildpunkten, abgerundet (iPhone), rund und beschnitten (Android) ----
const nur = q.get('nur')
const form = (id: string, g: number, art: 'eck' | 'rund', w = {}) =>
  `<div class="form" style="width:${g}px;height:${g}px;border-radius:${art === 'rund' ? '50%' : `${g * 0.225}px`}">${svg(id, w)}</div>`
const reihe = (id: string, ton: string) =>
  `<div class="reihe ${ton}">${[180, 60, 32].map((g) => form(id, g, 'eck', { klein: g <= 32 }) + form(id, g, 'rund', { klein: g <= 32, rand: true })).join('')}</div>`
document.getElementById('liste')!.innerHTML = ENTWUERFE.filter((e) => !nur || e.id === nur)
  .map((e) => `<div><h2>${e.name}${e.id === GEWAEHLT ? ' <small>– eingebaut</small>' : ''}</h2><div class="form gross" style="border-radius:22.5% / 22.5%">${svg(e.id)}</div>${reihe(e.id, 'hell')}${reihe(e.id, 'dunkel')}</div>`)
  .join('')
