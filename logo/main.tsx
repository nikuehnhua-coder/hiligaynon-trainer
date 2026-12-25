// Prüfseite: neues und bisheriges Intro mit Übergang in die echte Szene (probe.html), die gemeinsame Sonne, Ladebild, Logo-Entwürfe.
// ?alle zeigt auch die früheren Intro-Fassungen und Logo-Entwürfe, ?ohneintro nur die Bilder
import { renderToStaticMarkup } from 'react-dom/server'
import '../src/styles.css'
import { sonne } from '../src/intro/sonnenform'
import { Ladesonne } from '../src/strasse/neu/laden'
import '../src/strasse/strasse.css'
import Sonne from '../src/Sonne'
import altesLogo from './altes-logo.svg'
import { neu as neuAlt, NEUE as NEUE_ALT } from './entwuerfe'
import { runde2, RUNDE2 } from './runde2'
import { ENTWUERFE, GEWAEHLT, svg } from './varianten'

const q = new URLSearchParams(location.search)

// ---- Intro ----
type Fassung = 'neu' | 'ruhig' | 'kraft' | 'alt'
const FASSUNGEN: [Fassung, string][] = [['neu', 'Neu'], ['kraft', 'Bisher'], ...(q.has('alle') ? ([['ruhig', 'Früher A'], ['alt', 'Früher B']] as [Fassung, string][]) : [])]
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
  buehnen.innerHTML = FASSUNGEN.map(([f, name]) => `<div data-fassung="${f}"><h2>${name}${f === 'neu' ? ' <small>– eingebaut</small>' : ''}</h2><div class="rahmen"><iframe title="${name}"></iframe></div><p><button data-nochmal="${f}">Nochmal</button></p></div>`).join('')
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
if (!q.has('ohneintro')) aufbauen()

// ---- Dieselbe Sonne dreimal ----
document.getElementById('drei')!.innerHTML = [
  ['Intro', `<svg viewBox="-150 -150 300 300" width="100%" height="100%"><rect x="-150" y="-150" width="300" height="300" fill="#7b2632"/><circle r="135" fill="#bb4f3e"/>${sonne({ r: 50 })}</svg>`],
  ['Ladebild (drei von acht Schritten)', `<div class="laedt-probe">${renderToStaticMarkup(<Ladesonne anteil={3 / 8} />)}<p>Lädt …</p></div>`],
  ['Lektionsende', renderToStaticMarkup(<Sonne />)],
].map(([n, b]) => `<div><h2>${n}</h2><div>${b}</div></div>`).join('')

// ---- Logo: jeder Entwurf in 1024, 180, 60 und 32 Bildpunkten, abgerundet (iPhone), rund und beschnitten (Android) ----
const nur = q.get('nur')
// Zweite Runde zuerst, die vier ersten Entwürfe unter ?alle
const NEUE: readonly { id: string; name: string; text: string }[] = [...RUNDE2, ...(q.has('alle') ? NEUE_ALT : [])]
const neu: typeof neuAlt = (id, art) => (RUNDE2.some((e) => e.id === id) ? runde2(id, art) : neuAlt(id, art))
const kachel = (g: number, bild: string, rund = false) => `<div class="form" style="width:${g}px;height:${g}px;border-radius:${rund ? '50%' : `${g * 0.225}px`}">${bild}</div>`
/** Erfundene Nachbar-Symbole, damit man sieht, wie sich das Logo auf dem Homescreen behauptet */
const app = (grund: string, d: string, strich = '#fff') => `<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="${grund}"/><path d="${d}" fill="none" stroke="${strich}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`
const NACHBARN: [string, string][] = [
  ['Telefon', app('#3fbf5f', 'M19 17c-3 12 12 28 24 26l2-7-8-4-4 3c-4-2-7-5-8-9l3-4-4-8z')], ['Post', app('#2f7fe6', 'M13 19h34v23H13zM13 20l17 13 17-13')], ['Kalender', app('#ffffff', 'M15 17h30v28H15zM15 25h30M23 33h3M34 33h3M23 39h3', '#d8433b')],
  ['Kamera', app('#8d9299', 'M13 21h8l3-5h12l3 5h8v23H13zM30 25a7 7 0 1 0 .1 0')], ['Wetter', app('#49a5ea', 'M20 41h22a7 7 0 0 0 0-14 11 11 0 0 0-21-2 8 8 0 0 0-1 16')], ['Notizen', app('#f7d154', 'M17 20h26M17 29h26M17 38h16', '#7a5c10')],
  ['Musik', app('#e84a6a', 'M24 42V18l18-4v23M24 42a4 4 0 1 1-1-3M42 37a4 4 0 1 1-1-3')], ['Uhr', app('#1d1f22', 'M30 14a16 16 0 1 0 .1 0M30 21v9l6 4')],
]
const schirm = (bild: string, art: 'hell' | 'dunkel') => `<div class="schirm ${art}">${[...NACHBARN.slice(0, 5), ['Hiligaynon', bild] as [string, string], ...NACHBARN.slice(5)].slice(0, 8).map(([n, b]) => `<div>${kachel(60, b)}<span>${n}</span></div>`).join('')}</div>`
document.getElementById('neue')!.innerHTML = NEUE.filter((e) => !nur || e.id === nur).map((e) => `<div><h2>${e.name}</h2><p>${e.text}</p>
  ${`<div class="form gross" style="border-radius:22.5% / 22.5%">${neu(e.id)}</div>`}
  <h3>Klein und rund</h3><div class="reihe hell">${kachel(96, neu(e.id))}${kachel(60, neu(e.id))}${kachel(32, neu(e.id, { klein: true }))}${kachel(16, neu(e.id, { klein: true }))}${kachel(60, neu(e.id, { rand: true }), true)}</div>
  <h3>Einfarbig</h3><div class="reihe hell">${kachel(120, neu(e.id, { einfarbig: true }))}${kachel(60, neu(e.id, { einfarbig: true }))}${kachel(32, neu(e.id, { einfarbig: true, klein: true }))}</div>
  <h3>Neben dem alten Logo</h3><div class="reihe hell">${kachel(110, `<img src="${altesLogo}" width="110" alt="altes Logo">`)}${kachel(110, neu(e.id))}</div>
  <h3>Auf dem Homescreen</h3>${schirm(neu(e.id), 'hell')}${schirm(neu(e.id), 'dunkel')}</div>`).join('')
if (!q.has('alle')) document.getElementById('fruehere')!.remove()
const form = (id: string, g: number, art: 'eck' | 'rund', w = {}) =>
  `<div class="form" style="width:${g}px;height:${g}px;border-radius:${art === 'rund' ? '50%' : `${g * 0.225}px`}">${svg(id, w)}</div>`
const reihe = (id: string, ton: string) =>
  `<div class="reihe ${ton}">${[180, 60, 32].map((g) => form(id, g, 'eck', { klein: g <= 32 }) + form(id, g, 'rund', { klein: g <= 32, rand: true })).join('')}</div>`
const liste = document.getElementById('liste')
if (liste) liste.innerHTML = ENTWUERFE.filter((e) => !nur || e.id === nur)
  .map((e) => `<div><h2>${e.name}${e.id === GEWAEHLT ? ' <small>– eingebaut</small>' : ''}</h2><div class="form gross" style="border-radius:22.5% / 22.5%">${svg(e.id)}</div>${reihe(e.id, 'hell')}${reihe(e.id, 'dunkel')}</div>`)
  .join('')
