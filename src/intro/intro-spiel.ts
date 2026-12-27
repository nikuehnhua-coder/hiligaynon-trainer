// Spielt das Intro auf einer Fläche ab und übergibt an die Szene. Benutzt von der App (intro.ts) und der Prüfseite (/logo/).
import './intro.css'
import { ablauf, type Masse, type Meldung } from './ablauf.ts'
import type { Buehne, Landeplatz } from './buehne.ts'
import { sonne } from './sonnenform.ts'
import type { Fassung } from './alt/zeichner.ts'
import { beimLaden, ladeanteil, LANGE_MS, RUHIG_MS } from './ladestand.ts'
import { einrichten, lage, morgenFarbe, ZEIT } from './zeichner.ts'

export type Auftrag = (Masse & { leinwand: OffscreenCanvas; ruhig: boolean; tempo?: number; fassung?: Fassung; eigenerTakt?: boolean }) | { schirm: number } | { ziel: Landeplatz | null } | { laden: number } | Masse

export interface Spiel {
  /** Ist die App so weit? null: noch warten, 'einfach': da, aber ohne Szene */
  bereit: () => Buehne | 'einfach' | null
  /** Lässt sich darunter schon etwas bedienen? Wer antippt, wartet dann nicht länger auf die Szene */
  bedienbar?: () => boolean
  fertig: () => void
  /** Alles steht still (oder wird übersprungen): Jetzt darf die Seite darunter schwer arbeiten */
  ruht?: () => void
  /** Die Strahlen sitzen, nur noch der Name kommt */
  sitzt?: () => void
  /** Das erste Bild ist gemalt (oder es geht nicht): Jetzt darf die App ihre großen Dateien laden */
  laeuft?: () => void
  ruhig?: boolean
  tempo?: number
  fassung?: Fassung
}

/** Was außer der Szene mit auftaucht: die Bedienung darunter */
const BEDIENUNG = '.strassen-pfad > :not(.buehne)'

/** Gibt `ueberspringen` und `stopp` zurück */
export function spielen(flaeche: HTMLElement, { bereit, bedienbar, fertig, laeuft, ruht, sitzt, ruhig = false, tempo = 1, fassung }: Spiel) {
  const masse = (): Masse => ({ b: flaeche.clientWidth, h: flaeche.clientHeight, d: Math.min(2, devicePixelRatio || 1) })
  // In der App steht sie schon in index.html
  const leinwand = flaeche.querySelector('canvas') ?? document.createElement('canvas')
  if (!leinwand.isConnected) flaeche.prepend(leinwand)
  const aufraeumen: (() => void)[] = []
  let bewegungen: Animation[] = []
  let [vorbei, ende, oeffnet, uebersprungen, standbild] = [false, false, false, false, ruhig]
  let oeffnen: (ziel: Landeplatz | null) => void = () => {}
  let laden: (anteil: number) => void = () => {}
  const uebergang = fassung ? 1 : ZEIT.uebergang

  const ausrichten = () => {
    // Vom Homescreen meldet iOS die Höhe beim Start um die Uhrleiste zu klein: gleich die ganze Höhe füllen, sonst enden die Ströme unten an einer Kante
    const soll = matchMedia('(orientation: landscape)').matches ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height)
    // An der Fläche messen: innerHeight stimmt oft schon, während feste Flächen noch zu niedrig sind
    flaeche.style.height = ''
    const fehlt = soll - flaeche.clientHeight
    if ((navigator as { standalone?: boolean }).standalone && fehlt > 0 && fehlt < 100) flaeche.style.height = `${soll}px`
    const { b, h } = masse()
    const o = lage(b, h)
    flaeche.style.setProperty('--name-y', `${Math.round(o.name)}px`)
    flaeche.style.setProperty('--sonne-y', `${Math.round(o.y)}px`)
  }
  ausrichten()

  const stopp = () => {
    if (vorbei) return
    vorbei = true
    aufraeumen.forEach((f) => f())
    fertig()
  }
  /** Ohne Wanderung weich ausblenden */
  const ausblenden = (ms: number) => {
    flaeche.style.setProperty('--weg', `${ms}ms`)
    flaeche.classList.add('weg')
    const id = window.setTimeout(stopp, ms + 20)
    aufraeumen.push(() => window.clearTimeout(id))
  }
  /** Der Himmel am oberen Rand als Farbe der Seite: Danach färbt der Browser die Leiste hinter der Uhr. Im selben Takt wie auf der Leinwand */
  const sonnenaufgang = () => {
    const { b, h } = masse()
    const o = lage(b, h)
    const farbe = (x: number) => morgenFarbe(ZEIT.morgen + x * ZEIT.rot, o.y / o.r)
    const zeit = { duration: (ZEIT.rot * 1000) / tempo }
    const farben = Array.from({ length: 13 }, (_, i) => farbe(i / 12))
    const laeufe = [
      flaeche.animate(farben.map((f) => ({ backgroundColor: f, boxShadow: `0 0 0 200px ${f}` })), zeit),
      document.body.animate(farben.map((f) => ({ backgroundColor: f })), zeit),
    ]
    const ab = performance.now()
    const id = window.setInterval(() => {
      const x = Math.min(1, (performance.now() - ab) / zeit.duration)
      leiste?.setAttribute('content', farbe(x))
      if (x === 1) window.clearInterval(id)
    }, 100)
    himmelWeg = () => {
      window.clearInterval(id)
      laeufe.forEach((a) => a.cancel())
      leisteFrei()
    }
  }
  const leiste = document.querySelector('meta[name="theme-color"]')
  /** Ab jetzt gilt wieder die Farbe der App (geraet.ts) */
  const leisteFrei = () => {
    const farbe = document.documentElement.style.getPropertyValue('--rand')
    if (farbe) leiste?.setAttribute('content', farbe)
  }
  let himmelWeg = leisteFrei
  aufraeumen.push(() => himmelWeg())
  const ueberspringen = () => {
    if (uebersprungen) return
    uebersprungen = true
    ruht?.()
    // Kommt die Szene gleich, gehört sie dazu; sonst nicht darauf warten
    geduld = performance.now() + 600
    warten()
  }
  let [wecker, geduld] = [0, 0]
  aufraeumen.push(() => window.clearTimeout(wecker))
  const warten = () => {
    window.clearTimeout(wecker)
    if (vorbei) return
    const wo = bereit()
    if (uebersprungen && (wo || (performance.now() > geduld && bedienbar?.()))) {
      // Läuft der Übergang schon, darf er darunter zügig auslaufen statt zu springen
      bewegungen.forEach((a) => (a.playbackRate = 2))
      return ausblenden(280)
    }
    if (oeffnet) return
    if (!ende || !wo) {
      // Ist noch etwas zu laden, bleibt dieselbe Sonne stehen und zeigt, wie weit es ist
      if (ende) ladenZeigen()
      wecker = window.setTimeout(warten, 60)
      return
    }
    oeffnet = true
    if (standbild) return ausblenden(600)
    const ziel = wo === 'einfach' ? null : wo.landeplatz()
    laedt?.classList.remove('da')
    const dauer = (uebergang * 1000) / tempo
    beimOeffnen = () => {
      himmelWeg()
      flaeche.classList.add('oeffnet')
      if (wo !== 'einfach') bewegungen = wo.auftauchen(dauer)
      for (const el of document.querySelectorAll(BEDIENUNG))
        bewegungen.push(el.animate([{ translate: '0 44px' }, { translate: '0 0' }], { duration: dauer * 0.68, delay: dauer * 0.22, fill: 'backwards', easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' }))
    }
    oeffnen(ziel)
    // Nur falls der Arbeiter gar nicht mehr antwortet. Ein langsames Gerät darf den Übergang in Ruhe zu Ende bringen
    wecker = window.setTimeout(() => ausblenden(280), dauer * 3 + 2500)
  }
  const spaeter = (f: () => void, ms: number) => {
    const id = window.setTimeout(f, ms)
    return () => window.clearTimeout(id)
  }
  const neuZielen = () => {
    const wo = bereit()
    if (!vorbei && wo && wo !== 'einfach') oeffnen(wo.landeplatz())
  }
  let beimOeffnen = () => {}
  /** Seit wann auf die App gewartet wird; der Text darunter erscheint erst nach einem Moment */
  let [wartetSeit, laedt]: [number, HTMLElement | null] = [0, null]
  const ladenZeigen = () => {
    const jetzt = performance.now()
    wartetSeit ||= jetzt
    if (jetzt - wartetSeit < RUHIG_MS) return
    const deutsch = !navigator.language || navigator.language.startsWith('de')
    if (!laedt) {
      laedt = document.createElement('p')
      laedt.className = 'intro-laedt'
      flaeche.append(laedt)
      void laedt.offsetWidth
      laedt.classList.add('da')
      laden(ladeanteil())
      aufraeumen.push(beimLaden((n) => laden(n)))
    }
    const lange = jetzt - wartetSeit > LANGE_MS
    const text = lange ? (deutsch ? 'Lädt … heute dauert es etwas länger' : 'Loading … a bit slower today') : deutsch ? 'Lädt …' : 'Loading …'
    if (laedt.textContent !== text) laedt.textContent = text
  }
  const melden = (m: Meldung) => {
    if (vorbei) return
    performance.mark(`intro ${m}`) // zum Nachmessen auf Geräten
    if (m === 'da' || m === 'geht nicht') laeuft?.()
    if (m === 'ruht' || m === 'geht nicht' || ruhig) ruht?.()
    if (m === 'name') sitzt?.()
    if (m === 'geht nicht') stillesBild()
    else if (m === 'ruht') return
    else if (m === 'ende') ende = true
    else if (m === 'oeffnet') beimOeffnen()
    else if (m === 'zu') stehenLassen()
    else {
      if (m === 'morgen' && !standbild && !fassung) sonnenaufgang()
      flaeche.classList.add(m)
    }
  }
  /** Die Leinwand ist jetzt durchsichtig. Kam die Szene unter Last später in Gang, darf sie noch zu Ende auftauchen */
  const stehenLassen = () => {
    const id = window.setTimeout(stopp, 400)
    aufraeumen.push(() => window.clearTimeout(id))
    void Promise.allSettled(bewegungen.map((a) => a.finished)).then(stopp)
  }
  /** Ohne Grafikkarte: dieselbe Sonne als stehendes Bild */
  const stillesBild = () => {
    const { b, h } = masse()
    const o = lage(b, h)
    standbild = true
    leinwand.remove()
    flaeche.querySelector('svg')?.remove()
    flaeche.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 ${b} ${h}" aria-hidden="true"><g transform="translate(${o.x} ${o.y})">${sonne({ r: o.r })}</g></svg>`)
    for (const m of ['da', 'morgen', 'name'] as const) melden(m)
    const id = window.setTimeout(() => melden('ende'), 1800)
    aufraeumen.push(() => window.clearTimeout(id))
  }

  const groesse = (f: (m: Masse) => void) => {
    let vor = JSON.stringify(masse())
    const neu = () => {
      ausrichten()
      const jetzt = JSON.stringify(masse())
      if (jetzt === vor) return // iOS holt nur die richtige Höhe nach: nichts neu aufbauen
      vor = jetzt
      f(masse())
      // Mitten im Übergang: Die Sonne fliegt zu dem Platz, den die Szene jetzt hat. Abgebrochen wird nur durch Antippen oder eine Taste
      if (oeffnet) for (const ms of [0, 120, 300]) aufraeumen.push(spaeter(neuZielen, ms))
    }
    window.addEventListener('resize', neu)
    aufraeumen.push(() => window.removeEventListener('resize', neu))
  }
  if ('transferControlToOffscreen' in leinwand) {
    const arbeiter = new Worker(new URL('./arbeiter.ts', import.meta.url), { type: 'module' })
    const senden = (a: Auftrag, mit: Transferable[] = []) => arbeiter.postMessage(a, mit)
    arbeiter.onmessage = (e: MessageEvent<Meldung>) => melden(e.data)
    arbeiter.onerror = () => melden('geht nicht')
    const bild = leinwand.transferControlToOffscreen()
    // Safari gibt Arbeitern einen ungenauen Bildtakt (takt.ts)
    const eigenerTakt = navigator.vendor.startsWith('Apple') && !ruhig
    senden({ leinwand: bild, ruhig, tempo, fassung, eigenerTakt, ...masse() }, [bild])
    if (eigenerTakt) {
      let id = 0
      const schirm = (t: number) => {
        senden({ schirm: performance.timeOrigin + t })
        id = requestAnimationFrame(schirm)
      }
      id = requestAnimationFrame(schirm)
      aufraeumen.push(() => cancelAnimationFrame(id))
    }
    oeffnen = (ziel) => senden({ ziel })
    laden = (n) => senden({ laden: n })
    groesse(senden)
    aufraeumen.push(() => arbeiter.terminate())
  } else {
    // Ältere Browser: im Hauptteil zeichnen
    const m = masse()
    const z = einrichten(leinwand, m.b, m.h, m.d)
    if (z) {
      const lauf = ablauf(z, { ...m, ruhig, tempo }, melden)
      oeffnen = lauf.oeffnen
      laden = lauf.laden
      groesse(lauf.groesse)
      aufraeumen.push(lauf.stopp)
    } else melden('geht nicht')
  }
  warten()
  return { ueberspringen, stopp }
}
