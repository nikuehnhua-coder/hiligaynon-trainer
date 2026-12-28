// Messseite für ein echtes iPhone (…/?messen): Die App läuft ganz normal, unten liegt eine Tafel, die durch etwa eine Minute Messen führt.
// Der Lernstand wird nur gelesen. Der Stau ist hier immer da (stau/ereignisse.ts), damit es etwas zu messen gibt.
import { useEffect, useRef, useState } from 'react'
import App from '../App'
import { nachIntro } from '../intro/buehne'
import { type Startweg, startweg, startwegSetzen } from '../intro/startweg'
import * as messung from '../strasse/neu/messung'
import { type Gefuehl, gefuehl, gefuehlSetzen } from '../strasse/neu/wischregeln'
import { type Abschnitt, bericht, type Messung } from './rechnen'
import { beenden, beginnen } from './schreiber'
import './messen.css'

const ABLAGE = 'messen'
type Schritt = 'start' | Abschnitt | 'fertig'
const GEFUEHL: [Gefuehl, string][] = [['frueher', 'wie früher'], ['straffer', 'etwas straffer'], ['weicher', 'etwas weicher']]
const WEGE: [Startweg, string][] = [['ebenen', 'neu'], ['leinwand', 'wie bisher']]
const warte = (ms: number) => new Promise<void>((f) => setTimeout(f, ms))
const bis = async (f: () => unknown, ms: number) => { const ende = performance.now() + ms; while (!f() && performance.now() < ende) await warte(60); return !!f() }

function geraet() {
  const ua = navigator.userAgent
  const system = /OS (\d+[_.\d]*) like Mac/.exec(ua)?.[1].replaceAll('_', '.')
  const safari = /Version\/([\d.]+)/.exec(ua)?.[1]
  const art = /iPhone|iPad|Android|Macintosh/.exec(ua)?.[0] ?? 'anderes Gerät'
  const home = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone
  return [
    `Gerät: ${art}, Bildschirm ${screen.width}×${screen.height}, ${devicePixelRatio}-fach`,
    `System laut Browser: ${system ?? 'unbekannt'}${safari ? `, Safari ${safari}` : ''}`,
    `Geöffnet: ${home ? 'vom Homescreen' : 'im Browser'}, Wischgefühl: ${GEFUEHL.find(([g]) => g === gefuehl())![1]}, Startanimation: ${WEGE.find(([w]) => w === startweg())![1]}`,
    ...(matchMedia('(prefers-reduced-motion: reduce)').matches ? ['„Bewegung reduzieren“ ist an'] : []),
  ]
}

function lesen(): Messung | null {
  try { return JSON.parse(sessionStorage.getItem(ABLAGE) ?? 'null') } catch { return null }
}

export default function Messseite() {
  // Nach der Startanimation wurde die Seite neu geladen: Dann steht hier schon, was vorher gemessen wurde
  const [bisher] = useState(lesen)
  const [schritt, setSchritt] = useState<Schritt>(bisher ? 'intro' : 'start')
  const [wahl, setWahl] = useState(gefuehl)
  const [weg, setWeg] = useState(startweg)
  const [zahl, setZahl] = useState(0)
  const [text, setText] = useState('')
  const [kopiert, setKopiert] = useState<'ja' | 'nein' | null>(null)
  const werte = useRef<Messung>(bisher ?? {})
  const feld = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (schritt !== 'intro') return
    return nachIntro(() => {
      window.setTimeout(() => {
        werte.current.intro = beenden()
        try { sessionStorage.removeItem(ABLAGE) } catch { /* dann eben nicht */ }
        setText(bericht(werte.current, geraet()))
        setSchritt('fertig')
      }, 300)
    })
  }, [schritt])

  // Zählt die Wische mit
  const wischt = schritt === 'ruhig' || schritt === 'schnell'
  useEffect(() => {
    if (!wischt) return
    let vorbei = false
    const ab = messung.fahrten
    beginnen()
    const uhr = window.setInterval(() => {
      const n = Math.min(5, messung.fahrten - ab)
      setZahl(n)
      if (n < 5 || vorbei) return
      vorbei = true
      window.setTimeout(() => {
        werte.current[schritt] = beenden()
        setZahl(0)
        setSchritt(schritt === 'ruhig' ? 'schnell' : 'stau')
      }, 1300)
    }, 100)
    return () => window.clearInterval(uhr)
  }, [wischt, schritt])

  useEffect(() => {
    if (schritt !== 'stau') return
    let weg = false
    void (async () => {
      const knopf = () => document.querySelector<HTMLButtonElement>('.st-ansehen')
      await warte(600)
      // Erst zurück zum Jeepney, dann den Stau entlang
      if (knopf()?.textContent?.includes('Jeepney')) { knopf()!.click(); await warte(1800) }
      if (weg) return
      if (await bis(knopf, 3000)) {
        beginnen()
        knopf()!.click()
        if (await bis(() => document.querySelector('.st-unterwegs'), 5000)) await bis(() => !document.querySelector('.st-unterwegs'), 22_000)
        werte.current.stau = beenden()
      }
      if (weg) return
      await warte(500)
      // Zum Schluss die Startanimation: Die gibt es nur beim Öffnen, also lädt die Seite neu
      try {
        sessionStorage.setItem(ABLAGE, JSON.stringify(werte.current))
        sessionStorage.removeItem('intro')
      } catch { /* ohne Ablage fehlt die Startanimation */ }
      if (lesen()) location.reload()
      else { setText(bericht(werte.current, geraet())); setSchritt('fertig') }
    })()
    return () => { weg = true }
  }, [schritt])

  const kopieren = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setKopiert('ja')
    } catch {
      feld.current?.select()
      setKopiert(document.execCommand('copy') ? 'ja' : 'nein')
    }
  }
  const nochmal = () => { werte.current = {}; setKopiert(null); setSchritt('start') }

  return (
    <>
      <App />
      {schritt !== 'intro' && (
        <section className={`messtafel ${schritt === 'fertig' ? 'mess-voll' : ''}`} aria-live="polite">
          {schritt === 'start' && (
            <>
              <h2>Wie flüssig läuft es auf deinem Gerät?</h2>
              <p>Dauert etwa eine Minute. Du wischst oben an der Straße, der Rest geht von allein. Dein Lernstand bleibt, wie er ist.</p>
              <p className="mess-klein">So fühlt sich das Wischen an (gilt danach auf diesem Gerät, probier es gleich aus):</p>
              <div className="mess-wahl" role="radiogroup" aria-label="Wischgefühl">
                {GEFUEHL.map(([g, name]) => (
                  <button key={g} role="radio" aria-checked={wahl === g} onClick={() => { gefuehlSetzen(g); setWahl(g) }}>{name}</button>
                ))}
              </div>
              <p className="mess-klein">Startanimation (zu sehen beim nächsten Öffnen der App):</p>
              <div className="mess-wahl" role="radiogroup" aria-label="Startanimation">
                {WEGE.map(([w, name]) => (
                  <button key={w} role="radio" aria-checked={weg === w} onClick={() => { startwegSetzen(w); setWeg(w) }}>{name}</button>
                ))}
              </div>
              <button className="haupt" onClick={() => setSchritt('ruhig')}>Messung starten</button>
              <a href="./">Zur App</a>
            </>
          )}
          {wischt && (
            <>
              <h2>{schritt === 'ruhig' ? 'Wische fünfmal ruhig' : 'Jetzt fünfmal schnell hintereinander'}</h2>
              <p>{schritt === 'ruhig' ? 'Oben an der Straße, hin und her. Warte jedes Mal, bis sie steht.' : 'Ohne zu warten, in eine Richtung oder hin und her.'}</p>
              <p className="mess-zahl">{zahl} von 5</p>
            </>
          )}
          {schritt === 'stau' && (
            <>
              <h2>Jetzt der Stau und die Startanimation</h2>
              <p>Bitte nichts antippen. Die Seite lädt danach einmal neu.</p>
            </>
          )}
          {schritt === 'fertig' && (
            <>
              <h2>Fertig</h2>
              <textarea ref={feld} readOnly value={text} rows={12} aria-label="Ergebnis" />
              <button className="haupt" onClick={() => void kopieren()}>{kopiert === 'ja' ? 'Kopiert' : 'Ergebnis kopieren'}</button>
              {kopiert === 'nein' && <p>Das Kopieren ging nicht. Halte den Text gedrückt und wähle „Kopieren“.</p>}
              <p className="mess-klein">Was die Zahlen nicht zeigen: Gemessen wird, wie regelmäßig die Seite selbst Bilder bekommt. Nach dem Loslassen bewegt der Grafikchip die Straße allein. Dort kann ein Hänger stehen, den du nicht gesehen hast, und umgekehrt sieht die Seite es nicht, wenn der Grafikchip selbst stockt. Dein Eindruck zählt also mehr als die Zahlen. Im Text stehen keine persönlichen Daten.</p>
              <div className="mess-wahl">
                <button onClick={nochmal}>Noch einmal</button>
                <a href="./">Zur App</a>
              </div>
            </>
          )}
        </section>
      )}
    </>
  )
}
