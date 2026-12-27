// Bildschirmtastatur: Beim Tippen stehen Aufgabe, Eingabefeld und Knopf fest zwischen oberem Rand und Tastatur.
//
// Das iPhone verkleinert die Seite nicht, wenn die Tastatur aufgeht. Es legt sie darüber und lässt einen die ganze Seite
// dahinter verschieben; dabei verschwanden Aufgabe und Eingabefeld. Deshalb gibt es, solange getippt wird, die „Bühne“
// (Klasse `tippt`, Regeln in tastatur.css): eine Fläche genau so hoch wie der sichtbare Rest, in der nur der Aufgabentext
// scrollt. Damit iOS beim Antippen nichts hochschiebt, ist die Bühne schon klein, bevor die Tastatur kommt: Ihre Höhe
// kennt die App vom letzten Mal, beim ersten Mal schätzt sie.

const MERKER = 'tastatur-hoehe' // nur auf diesem Gerät, je Lage (hoch/quer)
const OFFEN_AB = 120 // kleinere Unterschiede sind Browserleisten
const WARTEN_MS = 1500 // so lange darf die Tastatur auf sich warten lassen (mit angeschlossener Tastatur kommt keine)
const KNAPP = 440 // kleine Handys: Umschalter und Abschnitte machen Platz
const ENG = 270 // darunter passen Kopf, Aufgabe, Feld und Knopf nicht untereinander (Querformat)

const ZEILE = 54 // Safari quer mit Tab-Leiste lässt fast nichts übrig: dann wenigstens Feld und Knopf ganz

const FELD = '.app > .lektion .eingabe, .app > .lernen .eingabe'
const lage = () => (window.innerWidth > window.innerHeight ? 'quer' : 'hoch')

function gemerkt(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(MERKER) ?? '{}')
  } catch {
    return {}
  }
}

export function tastaturBeobachten(geschlossen: () => void) {
  const sicht = window.visualViewport
  if (!sicht || !window.matchMedia('(pointer: coarse)').matches) return
  const html = document.documentElement
  let erwartet = 0 // bis dahin gilt die Schätzung
  let warOffen = false
  let uhr = 0
  let zugegangen = 0
  let gedreht = false // mit offener Tastatur gedreht

  const setzen = () => {
    // Seit iOS 27 schrumpft innerHeight mit; clientHeight bleibt die Höhe ohne Tastatur
    const voll = Math.max(window.innerHeight, html.classList.contains('tippt') ? 0 : html.clientHeight, volleHoehe[window.innerWidth] ?? 0)
    const schaetzung = gemerkt()[lage()] ?? Math.round(voll * (lage() === 'quer' ? 0.6 : 0.44))
    const gemessen = Math.round(voll - sicht.height)
    // Quer und nach dem Drehen meldet die App vom Homescreen nur ein kleines Stück der Tastatur: Dann gilt die Schätzung
    const zuWenig = (lage() === 'quer' || gedreht) && gemessen > 30 && gemessen < 150 && !!document.activeElement?.matches(FELD)
    const hoehe = zuWenig ? schaetzung : gemessen
    const offen = hoehe > OFFEN_AB
    if (!offen) volleHoehe[window.innerWidth] = voll
    if (offen) {
      erwartet = 0
      if (!zuWenig && gemerkt()[lage()] !== hoehe)
        try {
          localStorage.setItem(MERKER, JSON.stringify({ ...gemerkt(), [lage()]: hoehe }))
        } catch { /* ohne Speicher wird weiter geschätzt */ }
    }
    const geschaetzt = !offen && Date.now() < erwartet ? schaetzung : 0
    const tastatur = offen ? hoehe : geschaetzt
    const buehne = tastatur > 0 && !!document.querySelector(FELD)
    const frei = offen && !zuWenig ? sicht.height : voll - tastatur
    html.classList.toggle('tastatur-offen', tastatur > 0)
    html.classList.toggle('tippt', buehne)
    html.classList.toggle('knapp', buehne && frei < KNAPP)
    html.classList.toggle('eng', buehne && frei < ENG)
    html.style.setProperty('--tastatur', `${tastatur}px`)
    html.style.setProperty('--frei', `${Math.round(Math.max(frei, ZEILE))}px`)
    // Hat iOS die Seite trotzdem verschoben: zurück, und solange das nicht greift, wandert die Bühne mit
    if (buehne && (window.scrollY || sicht.offsetTop)) window.scrollTo(0, 0)
    html.style.setProperty('--frei-oben', `${buehne ? Math.round(sicht.offsetTop) : 0}px`)
    if (warOffen && !offen) {
      zugegangen = Date.now()
      geschlossen()
    }
    warOffen = offen
  }

  const kommtGleich = () => {
    if (warOffen) return
    erwartet = Date.now() + WARTEN_MS
    setzen()
    window.clearTimeout(uhr)
    uhr = window.setTimeout(setzen, WARTEN_MS + 20)
  }
  // iPhone: verkleinern, sobald das Feld den Fokus bekommt. iOS misst erst danach, wo es liegt, und schiebt dann nichts mehr.
  // War es schon ausgewählt (die App öffnet Felder ohne Tastatur), kommt nur der Klick. Früher, beim Loslassen des Fingers, darf
  // sich nichts bewegen: Dann träfe der Klick ins Leere und die Tastatur bliebe zu. Android verkleinert, wenn die Tastatur da ist.
  if (CSS.supports('-webkit-touch-callout', 'none')) {
    let getippt = 0
    document.addEventListener('touchend', () => { getippt = Date.now() }, { capture: true, passive: true })
    for (const art of ['focusin', 'click'])
      document.addEventListener(art, (e) => {
        const feld = e.target as HTMLInputElement
        if (feld.matches?.(FELD) && !feld.readOnly && Date.now() - getippt < 700) kommtGleich()
      }, true)
  }
  setzen()
  sicht.addEventListener('resize', setzen)
  sicht.addEventListener('scroll', () => html.classList.contains('tippt') && setzen())
  window.addEventListener('orientationchange', () => {
    gedreht = warOffen || Date.now() - zugegangen < 1500
    for (const ms of [300, 900]) window.setTimeout(setzen, ms)
  })
  document.addEventListener('focusout', () => {
    if (!gedreht) return
    gedreht = false
    window.setTimeout(setzen, 50)
  })

  // Auf der Bühne bewegt sich nur, was in sich scrollen kann, und auch das nicht über seinen Rand hinaus
  let y = 0
  document.addEventListener('touchstart', (e) => { y = e.touches[0]?.clientY ?? 0 }, { passive: true })
  document.addEventListener('touchmove', (e) => {
    if (!html.classList.contains('tippt') || !e.cancelable) return
    const nachUnten = (e.touches[0]?.clientY ?? 0) - y // Finger nach unten = Inhalt nach oben
    for (let el = e.target as HTMLElement | null; el && el !== html; el = el.parentElement) {
      const rest = el.scrollHeight - el.clientHeight
      if (rest < 2 || !/auto|scroll/.test(getComputedStyle(el).overflowY)) continue
      if (nachUnten > 0 ? el.scrollTop > 0 : el.scrollTop < rest - 1) return
    }
    e.preventDefault()
  }, { passive: false })
}

/** Höhe ohne Tastatur, je Breite. Wird nur größer: Solange die Tastatur auf- oder zugeht, meldet Safari halbe Höhen */
const volleHoehe: Record<number, number> = {}
