// Zuordnungsspiel gegen die Zeit: sechs Paare finden, jeder Fehler kostet zwei Sekunden. Bestzeit pro Set.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { holeEinstellung, setzeEinstellung } from './db'
import { klang } from './klang'
import { useEnter } from './Lektion'
import { verwechselbar } from './pruefen'
import type { VokabelSet } from './sets'
import { bedeutung, tx } from './sprache'
import type { Wort } from './vokabeln'

export const bestzeitId = (setId: string) => `bestzeit:${setId}`
const PAARE = 6
const STRAFE = 2

const mischen = <T,>(a: T[]) =>
  a
    .map((x) => [Math.random(), x] as const)
    .sort((p, q) => p[0] - q[0])
    .map((p) => p[1])

/** Sechs Wörter, die sich in Form und Bedeutung klar unterscheiden. */
export function paareWaehlen(woerter: Wort[]): Wort[] {
  const paare: Wort[] = []
  for (const w of mischen(woerter))
    if (paare.length < PAARE && !paare.some((p) => verwechselbar(p, w))) paare.push(w)
  return paare
}

const sekunden = (s: number) => tx(s.toFixed(1).replace('.', ','), s.toFixed(1))

export default function Zuordnen({ set, onEnde }: { set: VokabelSet; onEnde: () => void }) {
  const [runde, setRunde] = useState(0)
  const paare = useMemo(() => paareWaehlen(set.woerter), [set, runde]) // eslint-disable-line react-hooks/exhaustive-deps
  const links = useMemo(() => mischen(paare), [paare])
  const rechts = useMemo(() => mischen(paare), [paare])
  const [wahl, setWahl] = useState<{ l?: string; r?: string }>({})
  const [gefunden, setGefunden] = useState<Set<string>>(new Set())
  const [daneben, setDaneben] = useState<{ l: string; r: string } | null>(null)
  const [fehler, setFehler] = useState(0)
  const [start, setStart] = useState<number | null>(null)
  const [jetzt, setJetzt] = useState(0)
  const [ende, setEnde] = useState<{ zeit: number; bisher: number | null } | null>(null)
  const fehlerRef = useRef(0)

  // Die Uhr läuft ab dem ersten Tippen
  useEffect(() => {
    if (start === null || ende) return
    const t = setInterval(() => setJetzt(Date.now()), 100)
    return () => clearInterval(t)
  }, [start, ende])
  const zeit = ende ? ende.zeit : start === null ? 0 : (Math.max(jetzt, start) - start) / 1000 + fehler * STRAFE

  const tippe = (seite: 'l' | 'r', id: string) => {
    if (ende || gefunden.has(id)) return
    const beginn = start ?? Date.now()
    if (start === null) {
      setStart(beginn)
      setJetzt(beginn)
    }
    const neu = { ...wahl, [seite]: id }
    if (!neu.l || !neu.r) return setWahl(neu)
    setWahl({})
    if (neu.l !== neu.r) {
      fehlerRef.current++
      klang.falsch()
      setFehler(fehlerRef.current)
      setDaneben({ l: neu.l, r: neu.r })
      setTimeout(() => setDaneben(null), 450)
      return
    }
    klang.paar(gefunden.size)
    const g = new Set(gefunden).add(id)
    setGefunden(g)
    if (g.size === paare.length) {
      const t = Math.round(((Date.now() - beginn) / 1000 + fehlerRef.current * STRAFE) * 10) / 10
      ;(async () => {
        const bisher = await holeEinstellung<number | null>(bestzeitId(set.id), null)
        if (bisher === null || t < bisher) await setzeEinstellung(bestzeitId(set.id), t)
        klang.geschafft(!fehlerRef.current)
        setEnde({ zeit: t, bisher })
      })()
    }
  }

  const nochmal = useCallback(() => {
    setWahl({})
    setGefunden(new Set())
    setFehler(0)
    fehlerRef.current = 0
    setStart(null)
    setEnde(null)
    setRunde((n) => n + 1)
  }, [])
  useEnter(useCallback(() => ende && nochmal(), [ende, nochmal]))

  const klasse = (id: string, seite: 'l' | 'r') =>
    gefunden.has(id) ? 'gefunden' : daneben?.[seite] === id ? 'daneben' : wahl[seite] === id ? 'gewaehlt' : ''
  const rekord = ende && (ende.bisher === null || ende.zeit < ende.bisher)

  return (
    <main className="lektion zuordnen">
      <div className="lektion-kopf">
        <button className="schliessen" onClick={onEnde} aria-label={tx('Spiel beenden', 'End game')}>
          ✕
        </button>
        <div className="fortschritt-balken">
          <span style={{ width: `${(100 * gefunden.size) / paare.length}%` }} />
        </div>
        <span className="zeit">{sekunden(zeit)} s</span>
      </div>
      <p className="lektion-titel">
        {tx('Zuordnen', 'Match')} · {set.titel}
      </p>
      {ende ? (
        <section className="spiel-ende">
          <p className="ende-gross">{sekunden(ende.zeit)} s</p>
          <p>
            {rekord
              ? ende.bisher === null
                ? tx('Deine erste Bestzeit für dieses Set!', 'Your first best time for this set!')
                : tx(
                    `Neue Bestzeit! Vorher: ${sekunden(ende.bisher)} s`,
                    `New best time! Before: ${sekunden(ende.bisher)} s`,
                  )
              : tx(`Deine Bestzeit: ${sekunden(ende.bisher!)} s`, `Your best time: ${sekunden(ende.bisher!)} s`)}
          </p>
          <p className="hinweis">
            {fehler === 0
              ? tx('Ohne einen Fehler.', 'Without a single mistake.')
              : tx(
                  `${fehler} × daneben (je ${STRAFE} Sekunden Strafe).`,
                  `${fehler} × missed (${STRAFE} seconds penalty each).`,
                )}
          </p>
          <button className="haupt" onClick={nochmal}>
            {tx('Nochmal mit anderen Wörtern', 'Again with other words')}
          </button>
          <button className="neben" onClick={onEnde}>
            {tx('Fertig', 'Done')}
          </button>
        </section>
      ) : (
        <>
          <p className="frage zuordnen-frage">
            {start === null
              ? tx('Die Uhr läuft, sobald du tippst.', 'The clock starts when you tap.')
              : tx('Finde die Paare', 'Match the pairs')}
          </p>
          <div className="paare">
            {(['l', 'r'] as const).map((seite) => (
              <div key={seite}>
                {(seite === 'l' ? links : rechts).map((w) => (
                  <button
                    key={w.id}
                    className={`paar ${seite === 'l' ? 'hil' : ''} ${klasse(w.id, seite)}`}
                    disabled={gefunden.has(w.id)}
                    onClick={() => tippe(seite, w.id)}
                  >
                    {seite === 'l' ? w.hil : bedeutung(w)}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  )
}
