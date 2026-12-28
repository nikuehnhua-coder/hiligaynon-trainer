// Karteikarten: umdrehen, dann nach rechts (weiß ich) oder links (weiß ich nicht) wischen, genau wie beim Wiederholen
// (Wischkarte.tsx). Reines Üben: Der Wiederholungsplan ändert sich dadurch nicht.
import { useCallback, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { holeEinstellung, setzeEinstellung, type Richtung } from './db'
import { Segmente } from './Schalter'
import type { VokabelSet } from './sets'
import { anzahl, ausgangssprache, spracheInfo, tx } from './sprache'
import type { Wort } from './vokabeln'
import { klang, spielen } from './klang'
import { FLUG_MS, Rueckgaengig, Wischkarte } from './Wischkarte'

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
  const [letzte, setLetzte] = useState<boolean | null>(null) // letzte Antwort, solange sie sich zurücknehmen lässt
  const [von, setVon] = useState<1 | -1 | undefined>() // gerade zurückgeholt
  const fliegt = useRef(false)
  const wort = stapel[nr] as Wort | undefined

  const antworte = (gewusst: boolean) => {
    if (!wort) return
    fliegt.current = true
    setTimeout(() => {
      fliegt.current = false
      if (nr + 1 === stapel.length) klang.geschafft(gewusst && !nochmal.length)
      if (!gewusst) setNochmal((n) => [...n, wort])
      setLetzte(gewusst)
      setVon(undefined)
      setNr((n) => n + 1)
      setOffen(false)
    }, FLUG_MS)
  }
  const nimmZurueck = useCallback(() => {
    if (letzte === null || fliegt.current) return
    spielen('rueckgaengig')
    if (!letzte) setNochmal((n) => n.slice(0, -1))
    setNr((n) => n - 1)
    setOffen(true)
    setVon(letzte ? 1 : -1)
    setLetzte(null)
  }, [letzte])
  const neuStarten = (woerter: Wort[]) => {
    setStapel(mischen(woerter))
    setNochmal([])
    setNr(0)
    setOffen(false)
    setLetzte(null)
    setVon(undefined)
  }
  const umdrehen = useCallback(() => setOffen((o) => !o), [])

  if (!richtung) return null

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
        {letzte === null ? <p className="lektion-titel">{set.titel}</p> : <Rueckgaengig onClick={nimmZurueck} />}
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
        <Wischkarte
          key={`${nr}|${wort.id}|${von ?? 0}`}
          wort={wort}
          hilZuerst={richtung === 'hil-de'}
          offen={offen}
          darunter={nr + 1 < stapel.length}
          von={von}
          onUmdrehen={umdrehen}
          onAntwort={antworte}
        />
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
