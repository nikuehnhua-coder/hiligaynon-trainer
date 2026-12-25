// Aussprache-Aufnahmen abspielen (welche es gibt: aufnahmen.ts).
// Über den gemeinsamen Audio-Kontext, damit es auf dem iPhone auch ohne extra Tippen klappt.
import { useEffect, useState } from 'react'
import { tonVon } from './aufnahmen'
import { audioKontext } from './klang'
import { tx } from './sprache'
import type { Wort } from './vokabeln'

const puffer = new Map<string, Promise<AudioBuffer | null>>()
let laufend: AudioBufferSourceNode | null = null

function laden(c: AudioContext, pfad: string) {
  if (!puffer.has(pfad))
    puffer.set(
      pfad,
      fetch(import.meta.env.BASE_URL + pfad)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
        .then((b) => c.decodeAudioData(b))
        .catch(() => {
          puffer.delete(pfad) // offline oder abgebrochen: beim nächsten Mal neu versuchen
          return null
        }),
    )
  return puffer.get(pfad)!
}

/** Spielt die Aufnahme des Worts; `automatisch` nur, wenn Töne eingeschaltet sind. Endet mit dem Abspielen. */
export async function sprich(wort: Wort, automatisch = false): Promise<void> {
  const pfad = tonVon(wort.id)
  if (!pfad) return
  const c = audioKontext(!automatisch)
  if (!c) return
  const b = await laden(c, pfad)
  if (!b) return
  try {
    laufend?.stop()
  } catch {
    /* schon zu Ende */
  }
  const quelle = c.createBufferSource()
  quelle.buffer = b
  quelle.connect(c.destination)
  laufend = quelle
  quelle.start()
  await new Promise<void>((fertig) => (quelle.onended = () => fertig()))
}

/** Lautsprecher-Knopf; mit `auto` spielt er das Wort beim Erscheinen einmal ab. */
export function Vorlesen({
  wort,
  auto = false,
  klein = false,
}: {
  wort: Wort
  auto?: boolean
  klein?: boolean
}) {
  const [spielt, setSpielt] = useState(false)
  const abspielen = (automatisch: boolean) => {
    setSpielt(true)
    sprich(wort, automatisch).finally(() => setSpielt(false))
  }
  useEffect(() => {
    if (auto && tonVon(wort.id)) abspielen(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wort.id, auto])
  if (!tonVon(wort.id)) return null
  return (
    <button
      type="button"
      className={`vorlesen ${klein ? 'klein' : ''} ${spielt ? 'spielt' : ''}`}
      onClick={(e) => {
        e.stopPropagation()
        abspielen(false)
      }}
      aria-label={tx('Aussprache anhören', 'Play pronunciation')}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 9.5h3.2L12 5.4v13.2l-4.8-4.1H4z" className="lautsprecher" />
        <path d="M15.2 9.2a4 4 0 0 1 0 5.6" className="welle w1" />
        <path d="M17.8 6.8a7.4 7.4 0 0 1 0 10.4" className="welle w2" />
      </svg>
    </button>
  )
}
