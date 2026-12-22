// Karteikarten: umdrehen, dann nach rechts (gewusst) oder links (nochmal) wischen. Reines Üben –
// der Wiederholungsplan ändert sich dadurch nicht.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { sprich, Vorlesen } from './Aussprache'
import { holeEinstellung, setzeEinstellung, type Richtung } from './db'
import { klang } from './klang'
import { Kuerzel, NichtGesucht } from './Lektion'
import { Segmente } from './Schalter'
import type { VokabelSet } from './sets'
import { anzahl, ausgangssprache, bedeutung, spracheInfo, tx } from './sprache'
import type { Wort } from './vokabeln'

const WEIT = 90 // so viele Pixel muss man wischen
const mischen = <T,>(a: T[]) =>
  a
    .map((x) => [Math.random(), x] as const)
    .sort((p, q) => p[0] - q[0])
    .map((p) => p[1])

export default function Karteikarten({ set, onEnde }: { set: VokabelSet; onEnde: () => void }) {
  const richtung = useLiveQuery(() => holeEinstellung<Richtung>('karten-richtung', 'hil-de'))
  const [stapel, setStapel] = useState<Wort[]>(() => mischen(set.woerter))
  const [nr, setNr] = useState(0)
  const [offen, setOffen] = useState(false)
  const [nochmal, setNochmal] = useState<Wort[]>([])
  const [zug, setZug] = useState(0) // aktuelle Verschiebung beim Wischen
  const [raus, setRaus] = useState<-1 | 0 | 1>(0)
  const anfang = useRef<{ x: number; y: number } | null>(null)
  const gewischt = useRef(false)
  const wort = stapel[nr] as Wort | undefined

  const umdrehen = useCallback(() => {
    if (raus || !wort) return
    setOffen((o) => !o)
    if (!offen && richtung === 'de-hil') sprich(wort, true)
  }, [raus, wort, offen, richtung])

  const weiter = useCallback(
    (gewusst: boolean) => {
      if (raus || !wort) return
      if (gewusst) klang.paar()
      else setNochmal((n) => [...n, wort])
      setRaus(gewusst ? 1 : -1)
      setTimeout(() => {
        setNr((n) => n + 1)
        setOffen(false)
        setZug(0)
        setRaus(0)
      }, 220)
    },
    [raus, wort],
  )
  const neuStarten = (woerter: Wort[]) => {
    setStapel(mischen(woerter))
    setNochmal([])
    setNr(0)
    setOffen(false)
  }

  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'BUTTON' && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        umdrehen()
      } else if (e.key === 'ArrowRight') weiter(true)
      else if (e.key === 'ArrowLeft') weiter(false)
    }
    window.addEventListener('keydown', taste)
    return () => window.removeEventListener('keydown', taste)
  }, [umdrehen, weiter])

  const stil = useMemo(() => {
    const x = raus ? raus * 520 : zug
    return {
      transform: `translateX(${x}px) rotate(${x / 26}deg)`,
      transition: anfang.current && !raus ? 'none' : undefined,
      opacity: raus ? 0 : 1,
    }
  }, [zug, raus])

  if (!richtung) return null
  const hilZuerst = richtung === 'hil-de'
  const seite = (hil: boolean) =>
    wort &&
    (hil ? (
      <>
        <p className="wort hil">{wort.hil}</p>
        <Vorlesen wort={wort} klein />
      </>
    ) : (
      <>
        <p className="wort">{bedeutung(wort, true)}</p>
        {ausgangssprache() === 'de' && <p className="en">{wort.en}</p>}
        {!hilZuerst && <NichtGesucht wort={wort} />}
      </>
    ))

  return (
    <main className="lektion karteikarten">
      <div className="lektion-kopf">
        <button className="schliessen" onClick={onEnde} aria-label={tx('Karteikarten beenden', 'End flashcards')}>
          ✕
        </button>
        <div className="fortschritt-balken">
          <span style={{ width: `${(100 * nr) / Math.max(1, stapel.length)}%` }} />
        </div>
        <span className="wh-zaehler">
          {Math.min(nr, stapel.length)}/{stapel.length}
        </span>
      </div>
      <div className="lektion-zeile">
        <p className="lektion-titel">{set.titel}</p>
        <div className="schalter modus-schalter">
          <Segmente
            werte={[
              { wert: 'hil-de' as Richtung, text: `Hil → ${spracheInfo(ausgangssprache()).kurz}` },
              { wert: 'de-hil' as Richtung, text: `${spracheInfo(ausgangssprache()).kurz} → Hil` },
            ]}
            aktiv={richtung}
            onWahl={(r) => {
              setOffen(false)
              setzeEinstellung('karten-richtung', r)
            }}
          />
        </div>
      </div>

      {wort ? (
        <>
          <div className="kk-buehne">
            {stapel[nr + 1] && <div className="kk-darunter" aria-hidden="true" />}
            <div
              key={`${nr}-${wort.id}`}
              className="kk-huelle"
              style={stil}
              onPointerDown={(e) => {
                if (raus) return
                anfang.current = { x: e.clientX, y: e.clientY }
                gewischt.current = false
              }}
              onPointerMove={(e) => {
                if (!anfang.current) return
                const dx = e.clientX - anfang.current.x
                if (Math.abs(dx) > 8 && !gewischt.current) {
                  gewischt.current = true
                  e.currentTarget.setPointerCapture(e.pointerId)
                }
                if (gewischt.current) setZug(dx)
              }}
              onPointerUp={() => {
                anfang.current = null
                if (Math.abs(zug) >= WEIT) weiter(zug > 0)
                else setZug(0)
              }}
              onPointerCancel={() => {
                anfang.current = null
                setZug(0)
              }}
              onClick={(e) => {
                if (gewischt.current || (e.target as HTMLElement).closest('.vorlesen')) return
                umdrehen()
              }}
            >
              <div className={`kk ${offen ? 'gedreht' : ''}`}>
                <div className="kk-seite" aria-hidden={offen}>
                  {seite(hilZuerst)}
                  <small className="kk-hinweis">{tx('Tippen zum Umdrehen', 'Tap to flip')}</small>
                </div>
                <div className="kk-seite hinten" aria-hidden={!offen}>
                  {seite(!hilZuerst)}
                  {wort.beispiel_hil && (
                    <div className="beispiel">
                      <p className="hil">{wort.beispiel_hil}</p>
                      {wort.beispiel_en && <p className="en">{wort.beispiel_en}</p>}
                    </div>
                  )}
                  {wort.vertrauen === 'niedrig' && (
                    <span className="marke warnung">{tx('unsicher – ungeprüft', 'uncertain – unverified')}</span>
                  )}
                </div>
              </div>
              <span className="kk-stempel ja" style={{ opacity: Math.min(1, Math.max(0, zug / WEIT)) }}>
                {tx('gewusst', 'knew it')}
              </span>
              <span className="kk-stempel nein" style={{ opacity: Math.min(1, Math.max(0, -zug / WEIT)) }}>
                {tx('nochmal', 'again')}
              </span>
            </div>
          </div>
          <div className="lektion-fuss">
            <div className="selbst-wahl">
              <button className="haupt zweit" onClick={() => weiter(false)}>
                {tx('Nochmal', 'Again')}
              </button>
              <button className="haupt" onClick={() => weiter(true)}>
                {tx('Gewusst', 'Knew it')}
              </button>
            </div>
            <Kuerzel>
              {tx('Leertaste umdrehen · ← nochmal · → gewusst', 'Space flip · ← again · → knew it')}
            </Kuerzel>
          </div>
        </>
      ) : (
        <section className="spiel-ende">
          <p className="ende-gross">
            {stapel.length - nochmal.length}/{stapel.length}
          </p>
          <p>
            {nochmal.length === 0
              ? tx('Alle gewusst – stark!', 'Knew them all – great!')
              : tx(
                  `${anzahl(nochmal.length, 'Karte', 'Karten', '', '')} noch nicht sicher.`,
                  `${anzahl(nochmal.length, '', '', 'card', 'cards')} not solid yet.`,
                )}
          </p>
          {nochmal.length > 0 && (
            <button className="haupt" onClick={() => neuStarten(nochmal)}>
              {tx('Diese nochmal', 'These again')}
            </button>
          )}
          <button className={nochmal.length ? 'neben' : 'haupt'} onClick={() => neuStarten(set.woerter)}>
            {tx('Alle von vorn', 'All from the start')}
          </button>
          <button className="neben" onClick={onEnde}>
            {tx('Fertig', 'Done')}
          </button>
          <p className="hinweis">
            {tx(
              'Karteikarten sind freies Üben. Wann ein Wort zum Wiederholen fällig ist, ändert sich dadurch nicht.',
              'Flashcards are free practice. They don’t change when a word is due for review.',
            )}
          </p>
        </section>
      )}
    </main>
  )
}
