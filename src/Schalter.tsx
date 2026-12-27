// Gemeinsame Einstellung „Wie wird abgefragt?“ – Lektionen haben einen eigenen, einfacheren Schalter.
import { useEffect, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { holeEinstellung, setzeEinstellung } from './db'
import { STANDARD_RICHTUNG, type RichtungsWahl } from './lernen'
import { spracheInfo, tx, useSprache, type Sprache } from './sprache'

export type Lernmodus = 'gemischt' | 'aufdecken' | 'auswahl' | 'tippen'
export const STANDARD_MODUS: Lernmodus = 'gemischt'

export const modi = (): { wert: Lernmodus; text: string }[] => [
  { wert: 'gemischt', text: tx('Gemischt', 'Mixed') },
  { wert: 'aufdecken', text: tx('Aufdecken', 'Flashcard') },
  { wert: 'auswahl', text: tx('Auswahl', 'Choice') },
  { wert: 'tippen', text: tx('Tippen', 'Typing') },
]

export const richtungen = (s: Sprache): { wert: RichtungsWahl; text: string }[] => [
  { wert: 'beide', text: tx('Beide', 'Both') },
  { wert: 'hil-de', text: `Hil → ${spracheInfo(s).kurz}` },
  { wert: 'de-hil', text: `${spracheInfo(s).kurz} → Hil` },
]

/** Aktuelle Abfrage-Einstellung (undefined, solange sie noch lädt). */
export function useAbfrage(): { modus: Lernmodus; richtung: RichtungsWahl } | undefined {
  return useLiveQuery(async () => ({
    modus: await holeEinstellung<Lernmodus>('lernmodus', STANDARD_MODUS),
    richtung: await holeEinstellung<RichtungsWahl>('richtung', STANDARD_RICHTUNG),
  }))
}

// ---------- Lektionen: nur Auswahl oder Tippen, immer Deutsch/Englisch → Hiligaynon ----------

export type Lektionsmodus = 'auswahl' | 'tippen'
export const lektionsmodi = (): { wert: Lektionsmodus; text: string }[] => [
  { wert: 'auswahl', text: tx('Multiple Choice', 'Multiple choice') },
  { wert: 'tippen', text: tx('Tippen', 'Typing') },
]

/** Zuletzt gewählter Modus. Wer vorher „Tippen“ eingestellt hatte, bekommt auch hier Tippen. */
export function useLektionsmodus(): Lektionsmodus | undefined {
  return useLiveQuery(async () => {
    const m = await holeEinstellung<Lektionsmodus | null>('lektionsmodus', null)
    if (m === 'auswahl' || m === 'tippen') return m
    return (await holeEinstellung<Lernmodus>('lernmodus', STANDARD_MODUS)) === 'tippen' ? 'tippen' : 'auswahl'
  })
}

export function ModusSchalter({ modus, gesperrt = false }: { modus: Lektionsmodus; gesperrt?: boolean }) {
  return (
    <div className={`schalter modus-schalter ${gesperrt ? 'gesperrt' : ''}`}>
      <Segmente werte={lektionsmodi()} aktiv={modus} onWahl={(m) => setzeEinstellung('lektionsmodus', m)} />
    </div>
  )
}

/** „nur Hiligaynon → Deutsch“, wenn nicht beide Richtungen eingestellt sind. */
export function nurRichtung(wahl: RichtungsWahl, sprache: Sprache, kurz = false): string | null {
  if (wahl === 'beide') return null
  if (kurz) return richtungen(sprache).find((r) => r.wert === wahl)!.text
  const [von, nach] = wahl === 'hil-de' ? ['Hiligaynon', spracheInfo(sprache).name] : [spracheInfo(sprache).name, 'Hiligaynon']
  return tx(`nur ${von} → ${nach}`, `only ${von} → ${nach}`)
}

export function AbfrageSchalter({
  gesperrt = false,
  richtung,
  onRichtung,
}: {
  gesperrt?: boolean
  richtung?: RichtungsWahl // gerade geübte Richtung, wenn sie von der Einstellung abweicht
  onRichtung?: () => void
}) {
  const abfrage = useAbfrage()
  const sprache = useSprache()
  if (!abfrage) return null
  return (
    <div className={`schalter ${gesperrt ? 'gesperrt' : ''}`}>
      <Segmente werte={modi()} aktiv={abfrage.modus} onWahl={(m) => setzeEinstellung('lernmodus', m)} />
      <Segmente
        werte={richtungen(sprache)}
        aktiv={richtung ?? abfrage.richtung}
        onWahl={(r) => {
          onRichtung?.()
          setzeEinstellung('richtung', r)
        }}
      />
    </div>
  )
}

export function Segmente<T extends string>({
  werte,
  aktiv,
  onWahl,
}: {
  werte: { wert: T; text: string }[]
  aktiv: T
  onWahl: (w: T) => void
}) {
  const index = Math.max(
    0,
    werte.findIndex((w) => w.wert === aktiv),
  )
  return (
    <div className="segmente" role="radiogroup">
      <Schieber index={index} anzahl={werte.length} rand={3} abstand={3} />
      {werte.map((w) => (
        <button
          key={w.wert}
          type="button"
          role="radio"
          aria-checked={w.wert === aktiv}
          className={w.wert === aktiv ? 'aktiv' : ''}
          onClick={(e) => {
            e.currentTarget.blur() // sonst lösen Leertaste/Enter später wieder diesen Knopf aus
            onWahl(w.wert)
          }}
        >
          {w.text}
        </button>
      ))}
    </div>
  )
}

/** Hintergrund-Plättchen, das zur gewählten Option rutscht und dort kurz nachwackelt.
 *  Der Elternteil braucht `position: relative`; `rand` = Innenabstand, `abstand` = Lücke zwischen Optionen. */
export function Schieber({
  index,
  anzahl,
  rand = 0,
  abstand = 0,
  className = '',
}: {
  index: number
  anzahl: number
  rand?: number
  abstand?: number
  className?: string
}) {
  // Beim ersten Zeichnen nicht wackeln, erst bei einem Wechsel
  const vorher = useRef(index)
  const [wackeln, setWackeln] = useState(0)
  useEffect(() => {
    if (vorher.current !== index) setWackeln((n) => n + 1)
    vorher.current = index
  }, [index])
  return (
    <span
      className={`schieber ${className}`}
      aria-hidden="true"
      style={{
        top: rand,
        bottom: rand,
        left: rand,
        width: `calc((100% - ${2 * rand + (anzahl - 1) * abstand}px) / ${anzahl})`,
        transform: `translateX(calc(${index} * (100% + ${abstand}px)))`,
      }}
    >
      <span key={wackeln} className={`schieber-plaettchen ${wackeln ? 'wackelt' : ''}`} />
    </span>
  )
}
