// Spielt das Intro auf einer Fläche ab und übergibt an die Szene. Benutzt von der App (intro.ts) und der Prüfseite (/logo/).
import './intro.css'
import { ablauf, type Masse, type Meldung } from './ablauf.ts'
import type { Buehne, Landeplatz } from './buehne.ts'
import { sonne } from './sonnenform.ts'
import type { Fassung } from './alt/zeichner.ts'
import { ebenenBauen, type Ebenenspiel } from './ebenen.ts'
import { startweg } from './startweg.ts'
import { beimLaden, ladeanteil, LANGE_MS, RUHIG_MS } from './ladestand.ts'
import type { Vorlage } from './vorlagen.ts'
import { DUNST, DUNST_MS, einrichten, lage, morgenFarbe, NACHT, RASTET, ZEIT } from './zeichner.ts'

export type Auftrag = (Masse & { leinwand: OffscreenCanvas; ruhig: boolean; tempo?: number; fassung?: Fassung; eigenerTakt?: boolean; /** Den Flug mit vorab gezeichneten Ebenen spielen (ebenen.ts) */ ebenen?: boolean; schirmdichte?: number }) | { los: number } | { vorbereiten: true } | { schirm: number } | { ziel: Landeplatz | null } | { laden: number } | Masse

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
  /** Wer den Flug zeigt; sonst gilt die Wahl der Messseite */
  mit?: 'ebenen' | 'leinwand'
}

/** Was außer der Szene mit auftaucht: die Bedienung darunter */
const BEDIENUNG = '.strassen-pfad > :not(.buehne)'

/** Gibt `ueberspringen` und `stopp` zurück */
export function spielen(flaeche: HTMLElement, { bereit, bedienbar, fertig, laeuft, ruht, sitzt, ruhig = false, tempo = 1, fassung, mit = startweg() }: Spiel) {
  const masse = (): Masse => ({ b: flaeche.clientWidth, h: flaeche.clientHeight, d: Math.min(2, devicePixelRatio || 1) })
  // In der App steht sie schon in index.html
  const leinwand = flaeche.querySelector('canvas') ?? document.createElement('canvas')
  if (!leinwand.isConnected) flaeche.prepend(leinwand)
  const aufraeumen: (() => void)[] = []
  let bewegungen: Animation[] = []
  let [vorbei, ende, oeffnet, uebersprungen, standbild] = [false, false, false, false, ruhig]
  let oeffnen: (ziel: Landeplatz | null) => void = () => {}
  let spiel: Ebenenspiel | null = null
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
  const vomHome = !!(navigator as { standalone?: boolean }).standalone
  /** Farbe hinter der Uhr. Vom Homescreen gibt es keine Leisten, und Safari liest die Farbe nur einmal am Anfang ab und übernimmt spätere nur halb
   *  (ausprobiert mit iOS 27, auch mit eigenen Streifen am Rand): Dort bleiben sie den ganzen Start über hell wie der Anfang, ohne Wechsel */
  const mitfaerben = !vomHome && !(navigator.vendor.startsWith('Apple') && navigator.maxTouchPoints > 0)
  const rand = (farbe: string) => {
    if (!mitfaerben) return
    leiste?.setAttribute('content', farbe)
    document.body.style.backgroundColor = farbe
  }
  const randWeg = () => {
    document.body.style.backgroundColor = ''
  }
  /** `f` mehrmals je Sekunde mit dem Fortschritt 0–1. Nicht in jedem Bild: Die Seite soll beim Flug nichts zu tun haben */
  const nachundnach = (ms: number, f: (x: number) => void) => {
    const ab = performance.now()
    const id = window.setInterval(() => {
      const x = Math.min(1, (performance.now() - ab) / ms)
      f(x)
      if (x === 1) window.clearInterval(id)
    }, 120)
    aufraeumen.push(() => window.clearInterval(id))
    return () => window.clearInterval(id)
  }
  /** Der Morgendunst vom Anfang löst sich auf */
  const dunstWeg = () => {
    const dunst = flaeche.querySelector<HTMLElement>('.dunst')
    if (!dunst) return
    if (standbild) return dunst.remove()
    // Bei den Ebenen läuft er schon mit
    if (!spiel) dunst.animate([{ opacity: 1 }, { opacity: 0 }], { duration: DUNST_MS / tempo, easing: 'ease-in-out', fill: 'forwards' })
    spaeter(() => dunst.remove(), (DUNST_MS + 400) / tempo)
    nachundnach(DUNST_MS / tempo, (x) => rand(`color-mix(in srgb, ${NACHT} ${Math.round(x * 100)}%, ${DUNST})`))
  }
  /** Der Himmel am oberen Rand, im selben Takt wie im Bild */
  const sonnenaufgang = () => {
    const { b, h } = masse()
    const o = lage(b, h)
    const halt = nachundnach((ZEIT.rot * 1000) / tempo, (x) => rand(morgenFarbe(ZEIT.morgen + x * ZEIT.rot, o.y / o.r)))
    himmelWeg = () => {
      halt()
      randWeg()
      leisteFrei()
    }
  }
  const leiste = document.querySelector('meta[name="theme-color"]')
  /** Ab jetzt gilt wieder die Farbe der App (geraet.ts) */
  const leisteFrei = () => {
    const farbe = document.documentElement.style.getPropertyValue('--rand')
    if (farbe) leiste?.setAttribute('content', farbe)
  }
  let himmelWeg = () => {
    randWeg()
    leisteFrei()
  }
  aufraeumen.push(() => himmelWeg())
  const ueberspringen = () => {
    if (uebersprungen) return
    uebersprungen = true
    laeuft?.()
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
    if (m === 'da') dunstWeg()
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
    const senden = (a: Auftrag, dazu: Transferable[] = []) => arbeiter.postMessage(a, dazu)
    const ebenen = mit === 'ebenen' && !ruhig && !fassung
    arbeiter.onmessage = (e: MessageEvent<Meldung | 'zeichnet' | 'uebernommen' | { vorlagen: Vorlage[] }>) => {
      if (typeof e.data === 'object') ebenenStarten(e.data.vorlagen)
      else if (e.data === 'zeichnet') laeuft?.()
      else if (e.data === 'uebernommen') uebernommen()
      else melden(e.data)
    }
    arbeiter.onerror = () => melden('geht nicht')
    const bild = leinwand.transferControlToOffscreen()
    // Safari gibt Arbeitern einen ungenauen Bildtakt (takt.ts)
    const eigenerTakt = navigator.vendor.startsWith('Apple') && !ruhig
    senden({ leinwand: bild, ruhig, tempo, fassung, eigenerTakt, ebenen, schirmdichte: Math.min(3, devicePixelRatio || 1), ...masse() }, [bild])
    let schirmLaeuft = false
    const schirmTakt = () => {
      if (!eigenerTakt || schirmLaeuft) return
      schirmLaeuft = true
      let id = 0
      const schirm = (t: number) => {
        senden({ schirm: performance.timeOrigin + t })
        id = requestAnimationFrame(schirm)
      }
      id = requestAnimationFrame(schirm)
      aufraeumen.push(() => cancelAnimationFrame(id))
    }
    if (!ebenen) schirmTakt()
    /** Der Flug auf dem Grafikchip. Muss danach etwas gezeichnet werden (Ladeanzeige, Übergang, neue Größe), übernimmt die Leinwand im selben Bild */
    let dann: (() => void)[] = []
    const uebernehmen = (f: () => void) => {
      if (!spiel) return f()
      schirmTakt()
      dann.push(f)
      if (dann.length === 1) senden({ los: spiel.jetzt() })
    }
    const uebernommen = () => {
      // Zwei Bilder warten: Erst dann ist das erste Bild der Leinwand sicher zu sehen
      requestAnimationFrame(() => requestAnimationFrame(() => {
        spiel?.weg()
        spiel = null
        for (const f of dann.splice(0)) f()
      }))
    }
    const ebenenStarten = (vorlagen: Vorlage[]) => {
      if (vorbei) return
      const bau = ebenenBauen(leinwand, vorlagen, masse(), tempo, flaeche.querySelector<HTMLElement>('.dunst'), flaeche.querySelector<HTMLElement>('.intro-name'))
      // Erst wenn alle Ebenen einmal im Bild waren und die ladende App ein paar Bilder lang Ruhe gibt, geht es los. Solange steht der helle Dunst
      const ruhe = (f: () => void) => {
        const spaetestens = performance.now() + 500
        let [vor, gut] = [0, 0]
        const bild = (t: number) => {
          gut = vor && t - vor < 24 ? gut + 1 : 0
          vor = t
          if (gut >= 4 || performance.now() > spaetestens) f()
          else requestAnimationFrame(bild)
        }
        requestAnimationFrame(bild)
      }
      ruhe(() => {
        if (vorbei) return
        const s = (spiel = bau.los())
        performance.mark('intro los') // der Startklang richtet sich danach
        aufraeumen.push(() => s.weg())
        const zeiten: [Meldung, number][] = [['da', 0], ['morgen', ZEIT.morgen], ['name', ZEIT.name], ['ruht', ZEIT.name + 0.5], ['ende', ZEIT.ende]]
        // Die App lädt, während der Arbeiter die Vorlagen zeichnet. Ihre Straße baut sie erst, wenn die Strahlen sitzen: Vorher nähme sie dem Grafikchip
        // Rechenzeit weg, und es ruckelte. Die übrigen Zeitpunkte erst setzen, wenn er alle Bewegungen sicher übernommen hat
        requestAnimationFrame(() => requestAnimationFrame(() => {
          if (vorbei) return
          aufraeumen.push(spaeter(() => ruht?.(), Math.max(0, ((Math.max(...RASTET) - s.jetzt()) * 1000) / tempo)))
          for (const [m, t] of zeiten) aufraeumen.push(spaeter(() => { melden(m); if (m === 'ruht') senden({ vorbereiten: true }) }, Math.max(0, ((t - s.jetzt()) * 1000) / tempo)))
        }))
      })
    }
    oeffnen = (ziel) => uebernehmen(() => senden({ ziel }))
    laden = (n) => uebernehmen(() => senden({ laden: n }))
    groesse((m) => uebernehmen(() => senden(m)))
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
