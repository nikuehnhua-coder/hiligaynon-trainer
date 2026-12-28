// Der Puls der Szene: eine gemeinsame Uhr für alles, was sich bewegt, damit das Telefon kühl bleibt.
//  - Was sich INNERHALB einer großen Zeichnung bewegt (Boote, Fahnen, Schritte), muss neu gezeichnet werden. Liefe es als gewöhnliche Animation,
//    baute der Browser dafür 60-mal je Sekunde das ganze Bild neu auf (gemessen: ein Drittel eines Prozessorkerns). Hier rückt es achtmal je Sekunde vor,
//    und nur, was gerade zu sehen ist (`taktgeber`).
//  - Was als eigene Ebene nur verschoben oder gedreht wird (Verkehr, Räder, Windräder), läuft allein auf dem Grafikchip weiter.
//  - `ruht`: App im Hintergrund, Fenster darüber, Szene weggescrollt: Alles steht sofort still.
//  - `doest`: Eine Weile nichts angefasst: Das Wasser wird langsamer, niemand kommt mehr dazu, zuletzt steht alles. Die erste Berührung weckt die Szene.

import { createContext } from 'react'
import { faelltWeg, schlagAbstand, stufe } from './zaeh'

/** Die Szene geht gleich: Sie steht nur noch als ruhiges Bild da, bis die neue Linie gezeichnet ist */
export const Abschied = createContext(false)

/** ein Schlag in ms: Wellen bei jedem, Bewegtes in Zeichnungen bei jedem zweiten */
const SCHLAG = 62
/** so lange nichts angefasst, dann wird es ruhiger */
export const DOEST_NACH = 40_000
/** spätestens so lange danach steht auch der Verkehr */
const TIEF_NACH = 45_000

const gruende = new Set<string>()
let [zeit, tempo, uhr, letzter, nr] = [typeof performance === 'undefined' ? 0 : performance.now() / 1000, 1, 0, 0, 0]
let [beruehrt, doestSeit, frei, wischt] = [0, 0, true, false]
/** `tempo` mit weichem Anfang und Ende */
let weich = 1
/** Zeit des Verkehrs: läuft wie die echte, außer wenn alles eingefroren ist */
let [versatz, eisSeit] = [0, 0]

/** Wert: Wellen, die auf schwachen Geräten seltener weiterrücken */
const schlaege = new Map<(zeit: number, nr: number) => void, boolean>()
const rahmen = new Set<HTMLElement>()

const jetzt = () => performance.now()
export const ruht = () => gruende.size > 0
export const doest = () => doestSeit > 0
/** 1 = alles wie immer, 0 = steht; in Zehnteln */
export const gemach = () => Math.round(weich * 10) / 10
/** Der Finger hält die Straße, oder sie gleitet noch */
export const wischen = (ja: boolean) => { wischt = ja }
/** Schneller als das (Bildpunkte je ms) ist die Kamera unterwegs; darunter kosten Wasser und Boote keine Bilder mehr (gemessen: laufen sie immer, gibt es mehr lange Bilder) */
const SCHNELL = 0.3
/** So lange danach geht alles weiter */
const WEITER_NACH = 150
let [schnell, gemeldet] = [-1e9, 0]
/** Die Kamera hat sich um so viele Bildpunkte bewegt */
export function geschoben(px: number) {
  const t = jetzt()
  if (Math.abs(px) > SCHNELL * Math.min(50, Math.max(8, t - gemeldet))) schnell = t
  gemeldet = t
}
/** Die Kamera läuft allein auf dem Grafikchip und ist noch so viele ms schnell unterwegs */
export const saustNoch = (ms: number) => { schnell = jetzt() + ms }
/** Nur solange die Straße wirklich saust, wird nichts neu gezeichnet. Liegt der Finger still oder rollt sie langsam aus, leben Wasser und Boote weiter */
const saust = () => wischt && jetzt() - schnell < WEITER_NACH
/** Der Finger liegt auf der Straße (oder sie rollt aus), und sie bewegt sich kaum */
export const ruhigGehalten = () => wischt && !saust()
/** Sekunden für den Verkehr. Steht zusammen mit seinen Animationen still */
export const verkehrszeit = () => ((eisSeit || jetzt()) - versatz) / 1000

function eis(ja: boolean) {
  if (ja === eisSeit > 0) return
  if (ja) eisSeit = jetzt()
  else { versatz += jetzt() - eisSeit; eisSeit = 0 }
  for (const el of rahmen) el.classList.toggle('neu-ruht', ja)
  schaukeluhrStellen(!ja, weich)
  for (const g of gruppen) g.stellen()
}
/** Bewegungen, die der Grafikchip allein ausführt (schaukeln.ts). Stehen mit der Szene still, werden mit ihr langsamer und ruhen außerhalb des Bilds */
const gruppen = new Set<{ stellen: () => void; tempo: () => void }>()
/** Eine Uhr für alle Boote, Fahnen und Bojen, ob gehoben oder noch in der Zeichnung: Liegt ein Boot auf der Grenze zweier Abschnitte, schaukeln beide
 *  Hälften genau gleich. Nur gerechnet: Als eigene Bewegung ohne Ziel hielte sie den Browser in jedem Bild wach */
const schaukeluhr = { stand: 0, seit: 0, tempo: 1, geht: true }
const schaukelzeit = () => schaukeluhr.stand + (schaukeluhr.geht ? (jetzt() - schaukeluhr.seit) * schaukeluhr.tempo : 0)
function schaukeluhrStellen(geht: boolean, schnell: number) {
  schaukeluhr.stand = schaukelzeit()
  Object.assign(schaukeluhr, { seit: jetzt(), geht, tempo: schnell })
}
const SCHAUKELT = /^(boot|boje|neu-weht|neu-fahne)/
/** `ab`: So viele ms ist die Bewegung der gemeinsamen Uhr voraus */
export function grafikGruppe(el: HTMLElement, bewegungen: { a: Animation; ab: number }[]) {
  let [sichtbar, laeuft] = [false, false]
  const g = {
    stellen() {
      const soll = sichtbar && !eisSeit && stufe() < 3
      if (soll === laeuft) return
      laeuft = soll
      const wo = schaukelzeit()
      for (const { a, ab } of bewegungen) if (soll) { a.currentTime = wo + ab; a.playbackRate = weich; a.play() } else a.pause()
    },
    tempo() { if (laeuft) for (const { a } of bewegungen) a.updatePlaybackRate(weich) },
  }
  g.stellen()
  gruppen.add(g)
  const io = new IntersectionObserver((l) => { sichtbar = l.at(-1)!.isIntersecting; g.stellen() }, { rootMargin: '0px 40px' })
  io.observe(el)
  return () => {
    gruppen.delete(g)
    io.disconnect()
    bewegungen.forEach(({ a }) => a.cancel())
  }
}
/** Arbeit, die warten darf, bis der Finger die Straße loslässt: eine je Schlag */
const spaeter = new Set<() => void>()
export function inRuhe(f: () => void) {
  spaeter.add(f)
  return () => void spaeter.delete(f)
}
const malen = () => { if (!ruht()) for (const [f, wellen] of schlaege) if (!wellen || nr % [1, 1, 2, 4][stufe()] === 0) f(zeit, nr) }
function schlag() {
  const t = jetzt()
  const dt = Math.min(250, t - letzter)
  if (!wischt && !doestSeit) schlagAbstand(t - letzter)
  letzter = t
  if (!doestSeit && t - beruehrt > DOEST_NACH) { doestSeit = t; frei = false }
  // Einschlafen dauert gut drei Sekunden, Aufwachen eine halbe
  const vorher = tempo
  tempo = doestSeit ? Math.max(0, tempo - dt / 3400) : Math.min(1, tempo + dt / 500)
  weich = tempo * tempo * (3 - 2 * tempo)
  if (tempo !== vorher && (nr % 3 === 0 || tempo === 0 || tempo === 1)) for (const el of rahmen) for (const q of el.querySelectorAll('.neu-rotor, .st-lauf')) for (const a of q.getAnimations()) a.updatePlaybackRate(weich)
  if (tempo !== vorher && (nr % 3 === 0 || tempo === 0 || tempo === 1)) { schaukeluhrStellen(true, weich); for (const g of gruppen) g.tempo() }
  // Die Zeit der Szene steht, solange nichts gezeichnet wird: So geht es danach ohne Sprung weiter
  const steht = saust()
  if (!steht) { zeit += (dt / 1000) * weich; nr++ }
  // Gleich hier, nicht im nächsten Bild: Sonst baut der Browser je Schlag zwei Bilder auf
  if (weich > 0 && !steht) malen()
  if (!wischt) for (const f of spaeter) { spaeter.delete(f); f(); break }
  if (doestSeit && tempo === 0 && (frei || t - doestSeit > TIEF_NACH)) { eis(true); halten() }
}
const halten = () => { window.clearInterval(uhr); uhr = 0 }
function pruefe() {
  if (ruht()) { halten(); eis(true); return }
  if (doestSeit && tempo === 0 && eisSeit) return
  eis(false)
  if (!uhr && (schlaege.size || rahmen.size)) { letzter = jetzt(); uhr = window.setInterval(schlag, SCHLAG) }
  else if (uhr && !schlaege.size && !rahmen.size) halten()
}

/** Etwas liegt über der Szene oder sie ist nicht zu sehen */
export function ruheSetzen(grund: string, ja: boolean) {
  if (ja === gruende.has(grund)) return
  if (ja) gruende.add(grund)
  else { gruende.delete(grund); wecken() }
  pruefe()
}
/** Kein Fahrzeug und kein Vogel mehr im Bild: Dann darf eine dösende Szene ganz stehen bleiben */
export const verkehrFrei = (ja: boolean) => { frei = ja }

export function wecken() {
  beruehrt = jetzt()
  if (!doestSeit) return
  doestSeit = 0
  pruefe()
}
/** Bei jedem Schlag aufgerufen, solange die Szene lebt: mit der Zeit der Szene in Sekunden */
export function imTakt(f: (zeit: number, nr: number) => void, wellen = false) {
  schlaege.set(f, wellen)
  pruefe()
  return () => { schlaege.delete(f); pruefe() }
}
export const szenenzeit = () => zeit

if (typeof document !== 'undefined') {
  beruehrt = jetzt()
  const hinten = () => ruheSetzen('hintergrund', document.hidden)
  document.addEventListener('visibilitychange', hinten)
  hinten()
  for (const art of ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'keydown', 'scroll']) window.addEventListener(art, wecken, { passive: true, capture: true })
}

/* ---------- Bewegtes in Zeichnungen ---------- */
/** Nur für einen Augenblick da (Jubel, Winken, Anfahren): läuft gewöhnlich, auch während die Kamera fährt */
const KURZ = /^(st-hopp|st-winkt|neu-rad)$/
/** Alles Endlose in einer Zeichnung kommt in den Takt, auch was später dazukommt; dazu zwei ganze Bilder, die nur langsam schimmern */
const imBild = (el: Element, name: string) => (el instanceof SVGElement && !!el.ownerSVGElement && !KURZ.test(name)) || name === 'neu-glitzern' || name === 'neu-dampf'
interface Gast { a: Animation; el: Element; wo: Element; ab: number; seit: number; langsam: boolean; schaukelt: boolean; /** läuft genau wie diese Verschiebung (Leute, die umdrehen) */ leit?: Animation }

/** Übernimmt die Animationen unter `wurzel`, die der Grafikchip nicht allein kann: Sie stehen auf Pause und werden von Hand weitergestellt.
 *  `haelt`: gerade nicht (Kamera unterwegs), außer der Finger hält die Straße nur fest */
export function taktgeber(wurzel: HTMLElement, haelt: () => boolean) {
  const gaeste = new Map<Animation, Gast>()
  const plaetze = new Map<Element, { sichtbar: boolean; n: number }>()
  const io = new IntersectionObserver((l) => { for (const e of l) { const p = plaetze.get(e.target); if (p) p.sichtbar = e.isIntersecting } })
  const geht = (g: Gast) => {
    gaeste.delete(g.a)
    const p = plaetze.get(g.wo)
    if (p && --p.n === 0) { plaetze.delete(g.wo); io.unobserve(g.wo) }
  }
  /** Unterwegs dazugekommen: Sie halten nur still und werden erst danach aufgenommen, denn `getAnimations` kostet viel Zeit */
  const warten = new Map<Element, Set<string>>()
  const kommt = (e: AnimationEvent) => {
    const el = e.target as SVGElement
    if (!imBild(el, e.animationName)) return
    if (!haelt()) return aufnehmen(el, e.animationName)
    el.style.animationPlayState = 'paused'
    warten.set(el, (warten.get(el) ?? new Set()).add(e.animationName))
  }
  const aufnehmen = (el: Element, name: string) => {
    for (const a of el.getAnimations()) {
      if ((a as CSSAnimation).animationName !== name || gaeste.has(a) || a.effect?.getTiming().iterations !== Infinity) continue
      const wo = el.closest('.neu-zelle, .st-bild, .neu-leben, .jeep') ?? el
      const p = plaetze.get(wo)
      if (p) p.n++
      else { plaetze.set(wo, { sichtbar: true, n: 1 }); io.observe(wo) }
      const ab = Number(a.currentTime ?? 0)
      a.pause()
      const leit = /^st-(dreht|dreht-schimpf|rennt|tobt)$/.test(name) ? el.closest('.st-lauf')?.getAnimations()[0] : undefined
      gaeste.set(a, { a, el, wo, ab, seit: eigen, langsam: name === 'neu-dampf', schaukelt: SCHAUKELT.test(name), leit })
    }
  }
  const endet = (e: AnimationEvent) => { for (const g of gaeste.values()) if (g.el === e.target && (g.a as CSSAnimation).animationName === e.animationName) geht(g) }
  /** Eigene Uhr der Gäste: Steht mit ihnen still, damit sie nach einer Fahrt nicht springen */
  let [eigen, zuvor] = [0, zeit]
  const stelle = (t: number, n: number) => {
    const [halten, vergangen] = [haelt(), t - zuvor]
    zuvor = t
    if (halten && !ruhigGehalten()) return
    eigen += vergangen
    // Neue aufnehmen fragt den Browser nach Animationen: nur, wenn die Kamera wirklich steht
    let platz = halten ? 0 : 16
    for (const [el, namen] of warten) {
      if (platz-- === 0) break
      warten.delete(el)
      if (!el.isConnected) continue
      for (const name of namen) aufnehmen(el, name)
      ;(el as SVGElement).style.animationPlayState = ''
    }
    const s = stufe()
    if (n % (s >= 2 ? 4 : 2)) return
    const schaukeln = schaukelzeit()
    for (const g of gaeste.values()) {
      // `playState` hier nie abfragen: Das rechnet jedes Mal die ganze Seite neu
      if (!g.el.isConnected) { geht(g); continue }
      if ((s && faelltWeg((g.a as CSSAnimation).animationName, s)) || (g.langsam && n % 8) || !plaetze.get(g.wo)?.sichtbar) continue
      g.a.currentTime = g.schaukelt ? schaukeln : g.leit ? g.leit.currentTime : g.ab + (eigen - g.seit) * 1000
    }
  }
  wurzel.addEventListener('animationstart', kommt)
  wurzel.addEventListener('animationcancel', endet)
  rahmen.add(wurzel)
  wurzel.classList.toggle('neu-ruht', eisSeit > 0)
  const ab = imTakt(stelle)
  // Safari meldet Bewegungen manchmal schon, bevor hier jemand zuhört: Nachzügler einsammeln
  const nachsehen = () => {
    for (const a of wurzel.getAnimations({ subtree: true })) {
      const [el, name] = [(a.effect as KeyframeEffect | null)?.target, (a as CSSAnimation).animationName]
      if (el && name && !gaeste.has(a) && imBild(el, name)) aufnehmen(el, name)
    }
  }
  const spaet = [600, 5000].map((ms) => window.setTimeout(() => inRuhe(nachsehen), ms))
  return () => {
    ab()
    spaet.forEach((id) => window.clearTimeout(id))
    spaeter.delete(nachsehen)
    io.disconnect()
    wurzel.removeEventListener('animationstart', kommt)
    wurzel.removeEventListener('animationcancel', endet)
    rahmen.delete(wurzel)
    gaeste.clear()
    warten.clear()
    plaetze.clear()
    pruefe()
  }
}
