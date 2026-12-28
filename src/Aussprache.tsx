// Aussprache-Aufnahmen abspielen (welche es gibt: aufnahmen.ts, wo sie liegen: tonspeicher.ts).
// Über den gemeinsamen Audio-Kontext, damit es auf dem iPhone auch ohne extra Tippen klappt.
import { useEffect, useState } from 'react'
import { tonVon } from './aufnahmen'
import { keinTon } from './keinTon'
import { audioKontext } from './klang'
import { musikLeiser } from './musik'
import { tx } from './sprache'
import { verlangsamt } from './ton'
import { tonDatei } from './tonspeicher'

const TEMPO_LANGSAM = 0.65
const HOECHSTENS = 60 // so viele entpackte Töne bleiben im Arbeitsspeicher
const puffer = new Map<string, Promise<AudioBuffer | null>>()
let laufend: AudioBufferSourceNode | null = null

function laden(c: AudioContext, pfad: string, langsam: boolean): Promise<AudioBuffer | null> {
  const name = `${pfad}|${langsam}`
  const da = puffer.get(name)
  if (da) return da
  const neu = (async () => {
    if (langsam) {
      const b = await laden(c, pfad, false)
      if (!b) return null
      const x = verlangsamt(b.getChannelData(0), b.sampleRate, TEMPO_LANGSAM)
      const l = c.createBuffer(1, x.length, b.sampleRate)
      l.getChannelData(0).set(x)
      return l
    }
    const datei = await tonDatei(pfad)
    return datei && c.decodeAudioData(datei)
  })()
    .catch(() => null)
    .then((b) => {
      if (!b) puffer.delete(name) // offline oder abgebrochen: beim nächsten Mal neu versuchen
      return b
    })
  puffer.set(name, neu)
  if (puffer.size > HOECHSTENS) puffer.delete(puffer.keys().next().value!)
  return neu
}

/** Spielt die Aufnahme zu einem Wort oder Satz; `automatisch` nur, wenn Töne eingeschaltet sind. Endet mit dem Abspielen.
 *  „fehlt“: Es gibt sie nicht oder sie ist gerade nicht zu laden. „stumm“: Der Ton ist aus. */
export async function sprich(ding: { id: string }, automatisch = false, langsam = false): Promise<'gespielt' | 'fehlt' | 'stumm'> {
  const pfad = tonVon(ding.id)
  if (!pfad) return 'fehlt'
  if (automatisch && keinTon()) return 'stumm'
  const c = audioKontext(!automatisch)
  if (!c) return 'stumm'
  const b = await laden(c, pfad, langsam)
  if (!b) return 'fehlt'
  try {
    laufend?.stop()
  } catch {
    /* schon zu Ende */
  }
  const quelle = c.createBufferSource()
  quelle.buffer = b
  quelle.connect(c.destination)
  laufend = quelle
  musikLeiser(true)
  quelle.start()
  await new Promise<void>((fertig) => (quelle.onended = () => fertig()))
  if (laufend === quelle) musikLeiser(false)
  return 'gespielt'
}

export const Lautsprecher = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 9.5h3.2L12 5.4v13.2l-4.8-4.1H4z" className="lautsprecher" />
    <path d="M15.2 9.2a4 4 0 0 1 0 5.6" className="welle w1" />
    <path d="M17.8 6.8a7.4 7.4 0 0 1 0 10.4" className="welle w2" />
  </svg>
)

/** Lautsprecher-Knopf; mit `auto` spielt er das Wort beim Erscheinen einmal ab. Ohne Aufnahme gibt es ihn nicht. */
export function Vorlesen({
  wort,
  auto = false,
  klein = false,
}: {
  wort: { id: string } // Wort oder Satz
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
      <Lautsprecher />
    </button>
  )
}
