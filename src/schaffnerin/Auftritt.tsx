// Die Schaffnerin kommt mit Schwung von der Seite, lehnt sich über die Brüstung, sagt etwas und ist wieder weg.
// Diese Datei merkt sich nichts und liest keinen Lernstand: Was dran ist, entscheidet anlass.ts, was sie sagt, steht in texte.ts.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { Vorlesen } from '../Aussprache'
import { useBlattTasten } from '../blattTasten'
import { scrollen } from '../geraet'
import { alleSaetze } from '../saetze'
import { tx } from '../sprache'
import { ruheSetzen } from '../strasse/neu/puls'
import type { Anlass } from './anlass'
import { RAHMEN, Schaffnerin } from './figur'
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

interface Platz { unten: number; ring: { left: number; top: number; width: number; height: number } | null }
/** Wo steht sie? Nie über dem, worauf sie zeigt, und nie über dem Hauptknopf. */
function platzFinden(hoehe: number, ziel: string | undefined): Platz {
  const [hoch, oben] = [window.innerHeight, 10]
  if (ziel) {
    const e = zuSehen(ziel)
    if (e) {
      let r = e.getBoundingClientRect()
      const leiste = zuSehen('.tabs')?.getBoundingClientRect()
      const boden = leiste && leiste.top > hoch / 2 && !e.closest('.tabs') ? leiste.top : hoch
      // Sehr niedrig (Querformat) oder weiter unten auf der Seite: das Gezeigte ganz nach unten holen, darüber ist Platz für sie
      if (!e.matches('.buehne') && (r.bottom > boden - 4 || r.top < oben || (r.top - 14 - oben < hoehe && hoch - r.bottom - 14 < hoehe))) {
        scrollen(r.bottom - (boden - 14))
        r = e.getBoundingClientRect()
      }
      const ring = { left: r.left - 5, top: r.top - 5, width: r.width + 10, height: r.height + 10 }
      const unten = hoch - r.bottom - 14 >= hoehe || e.matches('.buehne') ? hoch : r.top - 14
      return { unten: Math.max(unten, Math.min(hoch, hoehe + oben)), ring }
    }
  }
  // Ohne Ziel: am unteren Rand der Straße, damit Titel und Knopf darunter frei bleiben
  const buehne = zuSehen('.buehne')?.getBoundingClientRect()
  const knopf = zuSehen('.halt-info .haupt')?.getBoundingClientRect()
  let unten = buehne ? Math.min(buehne.bottom, hoch) : hoch
  if (unten < hoehe + oben) unten = Math.min(hoch, hoehe + oben)
  if (knopf && knopf.top > oben && unten > knopf.top - 8 && unten - hoehe < knopf.bottom) unten = Math.max(knopf.top - 8, Math.min(hoehe + oben, knopf.top - 8))
  return { unten, ring: null }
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
  const [spricht, setSpricht] = useState(true)
  const [platz, setPlatz] = useState<Platz | null>(null)
  const tafel = useRef<HTMLDivElement>(null)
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

  // Mund und Hand bewegen sich ungefähr so lange, wie man für den Satz braucht
  const text = t(blase.text)
  useEffect(() => {
    setSpricht(true)
    const id = window.setTimeout(() => setSpricht(false), 500 + text.length * 42)
    return () => window.clearTimeout(id)
  }, [nr, text])

  useLayoutEffect(() => {
    const messen = () => tafel.current && setPlatz(platzFinden(tafel.current.offsetHeight, blase.ziel))
    messen()
    window.addEventListener('resize', messen)
    // Nachgeladene Schrift und Drehen des Geräts ändern die Höhe noch einmal
    const id = window.setTimeout(messen, 350)
    return () => {
      window.removeEventListener('resize', messen)
      window.clearTimeout(id)
    }
  }, [blase])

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

  const inhalt = (
    <div className="sch-tafel" ref={tafel} style={{ '--boden': `${platz?.unten ?? 0}px`, visibility: platz ? undefined : 'hidden' } as CSSProperties}>
      <svg className="sch-bild" viewBox={RAHMEN} aria-hidden="true">
        <g key={nr} className={nr ? 'sch-hopp' : undefined}><Schaffnerin haltung={blase.haltung} spricht={spricht && !geht} /></g>
      </svg>
      <div className="sch-blase" key={nr}>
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
        {!gefuehrt && <button type="button" className="sch-zu" aria-label={t(KNOEPFE.schliessen)} onClick={() => enden()}>×</button>}
      </div>
      <div className="sch-bruestung">
        {gefuehrt && (
          <>
            {letzte ? <span /> : <button type="button" className="sch-weg" onClick={(e) => { e.stopPropagation(); enden() }}>{t(KNOEPFE.ueberspringen)}</button>}
            <span className="sch-punkte" aria-hidden="true">{alle.map((_, i) => <i key={i} className={i === nr ? 'an' : ''} />)}</span>
            <button type="button" className="sch-weiter" autoFocus onClick={(e) => { e.stopPropagation(); if (letzte) enden(start); else weiter() }}>
              {t(!letzte ? KNOEPFE.weiter : start ? KNOEPFE.los : KNOEPFE.fertig)}
            </button>
          </>
        )}
      </div>
    </div>
  )
  return createPortal(
    <div className={`sch ${gefuehrt ? 'gefuehrt' : ''} ${geht ? 'geht' : ''}`}>
      {gefuehrt ? <Gefuehrt platz={platz} onTipp={(aufZiel) => (letzte && aufZiel ? enden(start) : weiter())} onAbbruch={() => enden()}>{inhalt}</Gefuehrt> : <div role="status">{inhalt}</div>}
    </div>,
    document.body,
  )
}

/** Einführung: Alles andere wird dunkler, das Gezeigte bleibt hell. Tastatur und Vorleseprogramme bleiben darin, Esc überspringt */
function Gefuehrt({ platz, onTipp, onAbbruch, children }: { platz: Platz | null; onTipp: (aufZiel: boolean) => void; onAbbruch: () => void; children: React.ReactNode }) {
  const blatt = useBlattTasten<HTMLDivElement>(onAbbruch)
  const r = platz?.ring
  return (
    <div
      ref={blatt}
      className="sch-grund"
      role="dialog"
      aria-modal="true"
      aria-label={tx('Einführung', 'Introduction')}
      aria-describedby="sch-text"
      tabIndex={-1}
      onClick={(e) => onTipp(!!r && e.clientX > r.left && e.clientX < r.left + r.width && e.clientY > r.top && e.clientY < r.top + r.height)}
    >
      <div className={`sch-ring ${r ? '' : 'leer'}`} style={r ?? undefined} />
      <div aria-live="polite">{children}</div>
    </div>
  )
}
