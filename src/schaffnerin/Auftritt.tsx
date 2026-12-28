// Die Schaffnerin kommt mit Schwung von der Seite, lehnt sich über die Brüstung, sagt etwas und ist wieder weg.
// Diese Datei merkt sich nichts und liest keinen Lernstand: Was dran ist, entscheidet anlass.ts, was sie sagt, steht in texte.ts.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { Vorlesen } from '../Aussprache'
import { useBlattTasten } from '../blattTasten'
import { gescrollt, nachOben, randAbdunkeln } from '../geraet'
import { spielen } from '../klang'
import { alleSaetze } from '../saetze'
import { tx } from '../sprache'
import { ruheSetzen } from '../strasse/neu/puls'
import type { Anlass } from './anlass'
import { Bewegt } from './Bewegt'
import { Fenster, RAHMEN, SEITEN, Sims } from './figur'
import { EINFUEHRUNG, FAELLIG, HALLO, KNOEPFE, LINIE_SONST, LINIEN_BLASEN, NAME, SPRUECHE, type Blase, type Zweisprachig } from './texte'
import './schaffnerin.css'

const t = ([de, en]: Zweisprachig) => tx(de, en)
const GEHT_MS = 340
/** Ein Spruch zwischendurch bleibt nicht ewig stehen */
const BLEIBT_MS = 14_000

function blasen(a: Anlass): Blase[] {
  if (a.art === 'einfuehrung') return EINFUEHRUNG
  if (a.art === 'hallo') return [HALLO]
  if (a.art === 'linie') return [LINIEN_BLASEN[a.linie] ?? LINIE_SONST]
  if (a.art === 'faellig') return [FAELLIG]
  const l: Blase[] = SPRUECHE[a.art]
  return [l[a.nr % l.length]]
}
const zuSehen = (wahl: string) => [...document.querySelectorAll<HTMLElement>(wahl)].find((e) => e.offsetParent !== null || e.getClientRects().length > 0)

interface Platz {
  /** Unterkante und Breite der Figur: gilt für den ganzen Auftritt, nur Drehen oder Vergrößern des Fensters ändert es */
  unten: number
  breite: number
  /** wenig Platz: Balken und Schrift kleiner */
  eng: boolean
}
const SIMS = 36 / 262 // Höhe der Fensterkante zur Breite der Figur

/** Einführung: fest links über der unteren Leiste, so groß, dass Straße und Linien darüber frei bleiben */
function festerPlatz(): Platz {
  const [hoch, breit] = [window.innerHeight, window.innerWidth]
  const seite = document.querySelector<HTMLElement>('.strassen-pfad')
  if (seite) seite.style.transform = ''
  const leiste = zuSehen('.tabs')?.getBoundingClientRect()
  const boden = (leiste && leiste.top > hoch / 2 ? leiste.top : hoch) - 8
  const linien = zuSehen('.linien-wahl, .fp-linien')?.getBoundingClientRect().bottom ?? hoch / 2
  const hoechstens = breit >= 760 && hoch > 480 ? 206 : 146
  const frei = boden - linien - 7
  const eng = frei < 246
  const balken = eng ? 54 : 60
  const breite = Math.floor(Math.min(hoechstens, (frei - balken) / SEITEN))
  if (breite >= 84 || !seite) return { unten: boden, breite: Math.max(84, breite), eng }
  // Dafür ist der Schirm zu niedrig (quer oder sehr klein): Die Seite dahinter wird für die Einführung etwas kleiner
  const quer = breit > hoch
  const faktor = (boden - balken - (quer ? 86 : 86 * SEITEN + 7)) / linien
  seite.style.transformOrigin = quer ? '100% 0' : '50% 0'
  seite.style.transform = `scale(${faktor.toFixed(3)})`
  return { unten: boden, breite: quer ? Math.floor(Math.min(146, breit * (1 - faktor) - 24, (boden - balken - 10) / SEITEN)) : 86, eng: true }
}
/** Kurzer Spruch: am unteren Rand der Straße, damit Titel und Hauptknopf darunter frei bleiben */
function platzAnDerStrasse(blase: number): Platz {
  const hoch = window.innerHeight
  const breite = hoch <= 480 ? 116 : window.innerWidth >= 760 ? 190 : window.innerWidth <= 350 ? 118 : 140
  const hoehe = Math.max(breite * (SEITEN + SIMS), blase) + 10
  const buehne = zuSehen('.buehne')?.getBoundingClientRect()
  const knopf = zuSehen('.halt-info .haupt')?.getBoundingClientRect()
  let unten = Math.max(buehne ? Math.min(buehne.bottom - 4, hoch) : hoch, Math.min(hoch, hoehe))
  if (knopf && knopf.top > 10 && unten > knopf.top - 8 && unten - hoehe < knopf.bottom) unten = knopf.top - 8
  return { unten, breite, eng: false }
}
interface Ring { left: number; top: number; width: number; height: number; leer?: boolean }
/** Der helle Ausschnitt. Ohne Ziel schrumpft er dort, wo er war, auf nichts; so gleitet er immer nur weiter. Unten bleibt sein Rahmen ganz im Bild */
const ringUm = (ziel: string | undefined, alt: Ring): Ring => {
  const r = ziel ? zuSehen(ziel)?.getBoundingClientRect() : null
  return r ? { left: r.left - 5, top: r.top - 5, width: r.width + 10, height: Math.min(r.bottom + 5, window.innerHeight - 8) - r.top + 5 } : { left: alt.left + alt.width / 2, top: alt.top + alt.height / 2, width: 0, height: 0, leer: true }
}

export interface AuftrittProps {
  anlass: Anlass
  /** Am Ende der Einführung gleich in die erste Lektion */
  start?: () => void
  /** Sie ist zu sehen */
  onDa?: () => void
  /** `gesehen`: false, wenn sie gar nicht geladen werden konnte */
  onEnde: (gesehen: boolean) => void
}

export default function Auftritt({ anlass, start, onDa, onEnde }: AuftrittProps) {
  const alle = blasen(anlass)
  const gefuehrt = anlass.art === 'einfuehrung'
  const [nr, setNr] = useState(0)
  const [geht, setGeht] = useState(false)
  const [platz, setPlatz] = useState<Platz | null>(null)
  const [ring, setRing] = useState<Ring>(() => ({ left: window.innerWidth / 2, top: window.innerHeight * 0.3, width: 0, height: 0, leer: true }))
  const blaseRef = useRef<HTMLDivElement>(null)
  const blase = alle[Math.min(nr, alle.length - 1)]
  const satz = blase.satz ? alleSaetze.find((s) => s.id === blase.satz) : undefined
  const letzte = nr >= alle.length - 1

  const danach = useRef<(() => void) | undefined>(undefined)
  const enden = (dann?: () => void) => {
    if (geht) return
    danach.current = dann
    setGeht(true)
  }
  const weiter = () => (letzte ? enden() : setNr(nr + 1))

  const rufe = useRef({ onDa, onEnde, enden })
  useEffect(() => { rufe.current = { onDa, onEnde, enden } })
  // Solange sie groß da ist, ruht die Straße, und am Heck des Jeepneys fehlt sie
  useEffect(() => {
    rufe.current.onDa?.()
    // In ihrer Tasche klimpert das Wechselgeld
    spielen('muenzen', { warten: 500, laut: 0.7 })
    ruheSetzen('schaffnerin', true)
    const klein = [...document.querySelectorAll<SVGElement>('.jeep-schaffnerin')]
    for (const e of klein) e.style.opacity = '0'
    return () => {
      ruheSetzen('schaffnerin', false)
      for (const e of klein) e.style.opacity = ''
    }
  }, [])
  useEffect(() => {
    if (!geht) return
    const id = window.setTimeout(() => {
      rufe.current.onEnde(true)
      danach.current?.()
    }, GEHT_MS)
    return () => window.clearTimeout(id)
  }, [geht])

  const text = t(blase.text)
  // Der Platz wird einmal bestimmt und bleibt; nur wenn sich das Fenster ändert, wird neu gemessen
  useLayoutEffect(() => {
    if (gefuehrt && gescrollt() > 0) nachOben()
    const messen = () => setPlatz(gefuehrt ? festerPlatz() : platzAnDerStrasse(blaseRef.current?.offsetHeight ?? 0))
    messen()
    window.addEventListener('resize', messen)
    return () => {
      window.removeEventListener('resize', messen)
      const seite = document.querySelector<HTMLElement>('.strassen-pfad')
      if (seite) seite.style.transform = seite.style.transformOrigin = ''
    }
  }, [gefuehrt])
  useLayoutEffect(() => { if (platz) setRing((alt) => ringUm(blase.ziel, alt)) }, [platz, blase])
  // Der Schleier liegt auch über der Leiste mit der Uhr, außer wenn gerade die Straße hell ist
  const obenHell = !ring.leer && ring.top <= 0
  useEffect(() => {
    if (!gefuehrt) return
    randAbdunkeln(!geht && !obenHell)
    return () => randAbdunkeln(false)
  }, [gefuehrt, geht, obenHell])

  // Die Blase wächst nach oben: Unterkante und Spitze stehen fest
  const hoehe = useRef(0)
  useLayoutEffect(() => {
    const e = blaseRef.current
    if (!e) return
    const [alt, neu] = [hoehe.current, e.offsetHeight]
    hoehe.current = neu
    if (alt && alt !== neu && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) e.animate([{ height: `${alt}px` }, { height: `${neu}px` }], { duration: 240, easing: 'ease-out' })
  }, [nr])

  // Ein Spruch zwischendurch: Jeder Tipp irgendwohin schließt ihn und wirkt trotzdem dort, wo er hingeht
  useEffect(() => {
    if (gefuehrt) return
    const zu = (e: Event) => { if (!(e.target as Element).closest?.('.sch-tafel .vorlesen')) rufe.current.enden() }
    const taste = (e: KeyboardEvent) => { if (e.key === 'Escape') rufe.current.enden() }
    window.addEventListener('pointerdown', zu, true)
    window.addEventListener('wheel', zu, { capture: true, passive: true })
    window.addEventListener('keydown', taste)
    // Ist die App gerade verdeckt, wartet sie, statt ungesehen zu gehen
    const gehen = () => {
      if (document.hidden) id = window.setTimeout(gehen, 5000)
      else rufe.current.enden()
    }
    let id = window.setTimeout(gehen, blase.satz ? BLEIBT_MS * 1.5 : BLEIBT_MS)
    return () => {
      window.removeEventListener('pointerdown', zu, true)
      window.removeEventListener('wheel', zu, true)
      window.removeEventListener('keydown', taste)
      window.clearTimeout(id)
    }
  }, [gefuehrt, blase])

  const b = platz?.breite ?? 140
  // Von der Schulter zu dem, worauf sie zeigt
  const nach = !ring.leer && platz ? (Math.atan2(ring.top + ring.height / 2 - (platz.unten - 60 - b * 0.55), ring.left + ring.width / 2 - b * 0.72) * 180) / Math.PI : undefined
  const inhalt = (
    <div className="sch-anker" style={{ top: Math.round(platz?.unten ?? 0), '--b': `${b}px`, visibility: platz ? undefined : 'hidden' } as CSSProperties}>
    <div className={`sch-tafel ${platz?.eng ? 'eng' : ''}`}>
      <div className="sch-wagen">
        {!gefuehrt && <svg className="sch-fenster" viewBox={RAHMEN} aria-hidden="true"><Fenster /></svg>}
        <svg className="sch-bild" viewBox={RAHMEN} aria-hidden="true">
          <Bewegt haltung={blase.haltung} miene={blase.miene} nach={nach} text={geht ? null : text} />
        </svg>
        {!gefuehrt && <svg className="sch-sims" viewBox="-128 0 262 36" aria-hidden="true"><Sims /></svg>}
      </div>
      <div className="sch-blase" ref={blaseRef}>
        <div className="sch-worte" key={nr}>
          <p className="sch-text" id="sch-text">
            <span className="nur-vorlesen">{NAME}: </span>
            {text}
          </p>
          {satz && (
            <p className="sch-satz">
              <Vorlesen wort={satz} klein />
              <span>
                <strong lang="hil">{satz.hil}</strong> <span>{tx(satz.de, satz.en)}</span>
              </span>
            </p>
          )}
        </div>
        {!gefuehrt && <button type="button" className="sch-zu" aria-label={t(KNOEPFE.schliessen)} onClick={() => enden()}>×</button>}
      </div>
      {gefuehrt && (
        <div className="sch-bruestung">
          {letzte ? <span /> : <button type="button" className="sch-weg" onClick={(e) => { e.stopPropagation(); enden() }}>{t(KNOEPFE.ueberspringen)}</button>}
          <span className="sch-punkte" aria-hidden="true">{alle.map((_, i) => <i key={i} className={i === nr ? 'an' : ''} />)}</span>
          <button type="button" className="sch-weiter" autoFocus onClick={(e) => { e.stopPropagation(); if (letzte) enden(start); else weiter() }}>
            {t(!letzte ? KNOEPFE.weiter : start ? KNOEPFE.los : KNOEPFE.fertig)}
          </button>
        </div>
      )}
    </div>
    </div>
  )
  return createPortal(
    <div className={`sch ${gefuehrt ? 'gefuehrt' : ''} ${geht ? 'geht' : ''}`}>
      {gefuehrt ? <Gefuehrt ring={ring} onTipp={() => { if (!letzte) weiter() }} onAbbruch={() => enden()}>{inhalt}</Gefuehrt> : <div role="status">{inhalt}</div>}
    </div>,
    document.body,
  )
}

/** Einführung: Alles andere wird dunkler, das Gezeigte bleibt hell. Tastatur und Vorleseprogramme bleiben darin, Esc überspringt */
function Gefuehrt({ ring, onTipp, onAbbruch, children }: { ring: Ring; onTipp: () => void; onAbbruch: () => void; children: React.ReactNode }) {
  const blatt = useBlattTasten<HTMLDivElement>(onAbbruch)
  return (
    <div
      ref={blatt}
      className="sch-grund"
      role="dialog"
      aria-modal="true"
      aria-label={tx('Einführung', 'Introduction')}
      aria-describedby="sch-text"
      tabIndex={-1}
      onClick={onTipp}
    >
      <div className={`sch-ring ${ring.leer ? 'leer' : ''}`} style={{ left: ring.left, top: ring.top, width: ring.width, height: ring.height }} />
      <div className="sch-boden" />
      <div aria-live="polite">{children}</div>
    </div>
  )
}
