// Die Karte zum Umdrehen und Wischen: beim Wiederholen („Aufdecken“) und in der Übung „Karteikarten“ dieselbe.
// Erst umdrehen, dann nach rechts („Weiß ich“) oder links („Weiß ich nicht“). Je Karte ein eigener `key`.
import { useCallback, useEffect, useRef } from 'react'
import { sprich, Vorlesen } from './Aussprache'
import { HoerFeld } from './Hoeren'
import { klaengeVorladen, spielen, ZUM_WISCHEN } from './klang'
import { Kuerzel, NichtGesucht } from './Lektion'
import { ausgangssprache, bedeutung, nutzungName, themaName, tx, wortartName } from './sprache'
import { Zurueck } from './Symbole'
import { Vergleich } from './Vergleich'
import type { Wort } from './vokabeln'

export const FLUG_MS = 240 // so lange fliegt eine beantwortete Karte hinaus
const WEIT = 90 // ab so vielen Pixeln zählt der Wisch
const SCHNELL = 0.45 // oder ab diesem Tempo (Pixel je ms), dann genügt ein kurzer Wisch
const KURZ = 32

export function Wischkarte({
  wort,
  hilZuerst,
  offen,
  neu = false,
  gehoert = false,
  darunter = false,
  von,
  onUmdrehen,
  onAntwort,
  onKaputt = () => {},
}: {
  wort: Wort
  hilZuerst: boolean
  offen: boolean
  neu?: boolean
  gehoert?: boolean // vorne steht das Wort nicht, es klingt nur
  darunter?: boolean // liegt noch eine Karte darunter?
  von?: 1 | -1 // nach „Rückgängig“: von dieser Seite kommt sie zurück
  onUmdrehen: () => void
  onAntwort: (gewusst: boolean) => void
  onKaputt?: () => void
}) {
  const rahmen = useRef<HTMLDivElement>(null)
  const huelle = useRef<HTMLDivElement>(null)
  const griff = useRef<{ x: number; y: number; ab: number; zieht: boolean; zug: number; zeit: number; tempo: number } | null>(null)
  const gewischt = useRef(false)
  const weg = useRef(false)

  // Direkt am Element statt über den Zustand: Die Karte soll am Finger kleben
  const lege = (x: number, sanft: boolean) => {
    const h = huelle.current
    const r = rahmen.current
    if (!h || !r) return
    h.style.transition = sanft ? '' : 'none'
    h.style.transform = x ? `translateX(${x}px) rotate(${x / 26}deg)` : ''
    r.style.setProperty('--ja', String(Math.min(1, Math.max(0, x / WEIT))))
    r.style.setProperty('--nein', String(Math.min(1, Math.max(0, -x / WEIT))))
    r.classList.toggle('zaehlt', Math.abs(x) >= WEIT)
    r.classList.toggle('zieht', x !== 0) // liegt dann über den Knöpfen
  }

  const umdrehen = useCallback(() => {
    if (weg.current) return
    spielen('umdrehen')
    if (!offen && !hilZuerst) sprich(wort, true)
    onUmdrehen()
  }, [offen, hilZuerst, wort, onUmdrehen])

  const antworte = useCallback(
    (gewusst: boolean) => {
      if (weg.current || !offen) return
      weg.current = true
      griff.current = null
      spielen(gewusst ? 'rechts' : 'links')
      lege((gewusst ? 1 : -1) * Math.max(420, window.innerWidth * 0.7), true)
      if (huelle.current) huelle.current.style.opacity = '0'
      onAntwort(gewusst)
    },
    [offen, onAntwort],
  )

  useEffect(() => void klaengeVorladen(ZUM_WISCHEN), [])

  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault()
        return antworte(e.key === 'ArrowRight')
      }
      if (/^(BUTTON|SUMMARY|INPUT|SELECT)$/.test((e.target as HTMLElement).tagName)) return
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        umdrehen()
      }
    }
    window.addEventListener('keydown', taste)
    return () => window.removeEventListener('keydown', taste)
  }, [umdrehen, antworte])

  const los = (abgebrochen: boolean) => {
    const g = griff.current
    griff.current = null
    if (!g?.zieht || weg.current) return
    const schnell = Math.abs(g.tempo) > SCHNELL && Math.abs(g.zug) > KURZ && g.tempo * g.zug > 0
    if (!abgebrochen && offen && (Math.abs(g.zug) >= WEIT || schnell)) antworte(g.zug > 0)
    else lege(0, true)
  }

  return (
    <div className="wischkarte" ref={rahmen}>
      <div className="kk-buehne">
        {darunter && <div className="kk-darunter" aria-hidden="true" />}
        <div
          ref={huelle}
          className={`kk-huelle ${von === 1 ? 'von-rechts' : von === -1 ? 'von-links' : ''}`}
          onPointerDown={(e) => {
            if (weg.current || !e.isPrimary || e.button) return
            gewischt.current = false
            griff.current = { x: e.clientX, y: e.clientY, ab: 0, zieht: false, zug: 0, zeit: e.timeStamp, tempo: 0 }
          }}
          onPointerMove={(e) => {
            const g = griff.current
            if (!g || !e.isPrimary) return
            const dx = e.clientX - g.x
            if (!g.zieht) {
              if (Math.abs(e.clientY - g.y) > 10 && Math.abs(e.clientY - g.y) > Math.abs(dx)) return void (griff.current = null)
              if (Math.abs(dx) < 8) return
              g.zieht = gewischt.current = true
              g.ab = dx // ohne Sprung vom Fleck
              e.currentTarget.setPointerCapture(e.pointerId)
            }
            // Noch nicht umgedreht: Die Karte gibt nur ein wenig nach
            const zug = offen ? dx - g.ab : 26 * Math.tanh((dx - g.ab) / 120)
            const ms = e.timeStamp - g.zeit
            if (ms > 0) g.tempo = 0.6 * ((zug - g.zug) / ms) + 0.4 * g.tempo
            g.zug = zug
            g.zeit = e.timeStamp
            if (offen) lege(zug, false)
            else if (huelle.current) {
              huelle.current.style.transition = 'none'
              huelle.current.style.transform = `translateX(${zug}px)`
            }
          }}
          onPointerUp={() => los(false)}
          onPointerCancel={() => los(true)}
          onClick={(e) => {
            if (gewischt.current || (e.target as HTMLElement).closest('button, details')) return
            umdrehen()
          }}
        >
          <div className={`kk ${offen ? 'gedreht' : ''}`}>
            <div className="kk-seite" inert={offen}>
              {neu && <span className="marke neu">{tx('neu', 'new')}</span>}
              {gehoert ? (
                <HoerFeld ding={wort} text={wort.hil} offen={false} onKaputt={onKaputt} />
              ) : hilZuerst ? (
                <Hiligaynon wort={wort} auto={!von} />
              ) : (
                <>
                  <p className="wort">{bedeutung(wort, true)}</p>
                  {ausgangssprache() === 'de' && <p className="en">{wort.en}</p>}
                  <NichtGesucht wort={wort} />
                </>
              )}
              <p className="thema">
                {themaName(wort.thema)}
                {wort.wortart ? ` · ${wortartName(wort.wortart)}` : ''}
              </p>
              <small className="kk-hinweis">{tx('Tippen zum Umdrehen', 'Tap to flip')}</small>
            </div>
            <div className="kk-seite hinten" inert={!offen}>
              {(gehoert || !hilZuerst) && <Hiligaynon wort={wort} />}
              {hilZuerst && <Bedeutung wort={wort} />}
              <Zusaetze wort={wort} />
            </div>
          </div>
          <i className="kk-farbe ja" aria-hidden="true" />
          <i className="kk-farbe nein" aria-hidden="true" />
          <span className="kk-stempel ja" aria-hidden="true">
            {tx('Weiß ich', 'I know')}
          </span>
          <span className="kk-stempel nein" aria-hidden="true">
            {tx('Weiß ich nicht', 'I don’t know')}
          </span>
        </div>
      </div>
      <div className="antwort-fuss">
        {offen ? (
          <div className="selbst-wahl">
            <button className="haupt nein" onClick={() => antworte(false)}>
              {tx('Weiß ich nicht', 'I don’t know')}
            </button>
            <button className="haupt ja" onClick={() => antworte(true)}>
              {tx('Weiß ich', 'I know')}
            </button>
          </div>
        ) : (
          <button className="haupt" onClick={umdrehen}>
            {tx('Umdrehen', 'Flip')}
          </button>
        )}
        <Kuerzel>
          {offen
            ? tx('← weiß ich nicht · → weiß ich', '← I don’t know · → I know')
            : tx('Leertaste umdrehen', 'Space to flip')}
        </Kuerzel>
      </div>
    </div>
  )
}

const Hiligaynon = ({ wort, auto = false }: { wort: Wort; auto?: boolean }) => (
  <div className="mit-ton">
    <p className="wort hil">{wort.hil}</p>
    <Vorlesen wort={wort} auto={auto} klein />
  </div>
)

const Bedeutung = ({ wort }: { wort: Wort }) => (
  <>
    <p className="wort">{bedeutung(wort, true)}</p>
    {wort.en && bedeutung(wort, true) !== wort.en && <p className="en">{wort.en}</p>}
  </>
)

/** Rückseite einer Karte bei „Auswahl“ und „Tippen“: Lösung und alles, was dazugehört. */
export const Rueckseite = ({ wort, hilZuerst }: { wort: Wort; hilZuerst: boolean }) => (
  <div className="hinten">
    {hilZuerst ? <Bedeutung wort={wort} /> : <p className="wort hil">{wort.hil}</p>}
    <Zusaetze wort={wort} />
  </div>
)

function Zusaetze({ wort }: { wort: Wort }) {
  return (
    <>
      <div className="marken">
        {wort.nutzung !== 'alltag' && (
          <span className={`marke ${wort.nutzung}`}>{nutzungName(wort.nutzung)}</span>
        )}
        {wort.vertrauen === 'niedrig' && (
          <span className="marke warnung">{tx('unsicher – ungeprüft', 'uncertain – unverified')}</span>
        )}
        {wort.muttersprachler_geprueft && (
          <span className="marke geprueft">{tx('✓ geprüft', '✓ verified')}</span>
        )}
      </div>

      <Vergleich wort={wort} hoechstens={1} />

      {wort.stattdessen && (
        <p className="stattdessen">
          {tx('Im Alltag sagt man eher', 'People usually say')}: <strong>{wort.stattdessen}</strong>
        </p>
      )}

      {wort.beispiel_hil && (
        <div className="beispiel">
          <p className="hil">{wort.beispiel_hil}</p>
          {wort.beispiel_en && <p className="en">{wort.beispiel_en}</p>}
        </div>
      )}

      {wort.notizen && ausgangssprache() === 'de' && <p className="notiz">{wort.notizen.replaceAll('laut Motus', 'laut Wörterbuch')}</p>}

      <details className="details" onClick={(e) => e.stopPropagation()}>
        <summary>{tx('Details & Quellen', 'Details & sources')}</summary>
        <dl>
          {wort.wurzel && (
            <>
              <dt>{tx('Wurzel', 'Root')}</dt>
              <dd>{wort.wurzel}</dd>
            </>
          )}
          {wort.affixe && (
            <>
              <dt>{tx('Affixe', 'Affixes')}</dt>
              <dd>{wort.affixe}</dd>
            </>
          )}
          <dt>{tx('Stufe', 'Level')}</dt>
          <dd>{wort.stufe}</dd>
          <dt>{tx('Vertrauen', 'Confidence')}</dt>
          <dd>{tx(wort.vertrauen, { hoch: 'high', mittel: 'medium', niedrig: 'low' }[wort.vertrauen])}</dd>
          <dt>{tx('Quellen', 'Sources')}</dt>
          <dd>
            {wort.quellen.length ? (
              <ul>
                {wort.quellen.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            ) : (
              tx('keine – aus allgemeinem Wissen', 'none – from general knowledge')
            )}
          </dd>
          {wort.notizen && ausgangssprache() === 'en' && (
            <>
              <dt>Research notes (German)</dt>
              <dd>{wort.notizen}</dd>
            </>
          )}
        </dl>
      </details>
    </>
  )
}

/** „Rückgängig“ für die letzte Antwort, steht in der Zeile unter dem Balken. Auch mit Strg/Cmd + Z. */
export function Rueckgaengig({ onClick }: { onClick: () => void }) {
  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'z' || !(e.metaKey || e.ctrlKey) || e.shiftKey || e.repeat) return
      const feld = e.target as HTMLInputElement
      if (feld.tagName === 'INPUT' && feld.value && !feld.readOnly) return // dort nimmt es Buchstaben zurück
      e.preventDefault()
      onClick()
    }
    window.addEventListener('keydown', taste)
    return () => window.removeEventListener('keydown', taste)
  }, [onClick])
  return (
    <button
      type="button"
      className="rueckgaengig"
      onClick={(e) => {
        e.currentTarget.blur()
        onClick()
      }}
    >
      <Zurueck />
      {tx('Rückgängig', 'Undo')}
    </button>
  )
}
