// Hör-Aufgabe: Es klingt, und der Text bleibt verborgen, bis geantwortet ist.
import { useCallback, useEffect, useRef, useState } from 'react'
import { Lautsprecher, sprich } from './Aussprache'
import { keinTonSetzen } from './keinTon'
import { tx } from './sprache'

export function HoerFeld({
  ding,
  text,
  offen,
  onKaputt,
  schalter = true,
}: {
  ding: { id: string }
  text: string // steht da, sobald geantwortet ist
  offen: boolean
  onKaputt: () => void // Die Aufnahme ist gerade nicht zu laden
  schalter?: boolean // „Gerade kein Ton“ anbieten
}) {
  const [spielt, setSpielt] = useState(false)
  const kaputt = useRef(onKaputt)
  useEffect(() => {
    kaputt.current = onKaputt
  })
  const spielen = useCallback(
    async (automatisch: boolean, langsam = false) => {
      setSpielt(true)
      const r = await sprich(ding, automatisch, langsam).catch(() => 'fehlt' as const)
      setSpielt(false)
      return r
    },
    [ding],
  )
  useEffect(() => {
    let da = true
    spielen(true).then((r) => da && r === 'fehlt' && kaputt.current())
    return () => void (da = false)
  }, [spielen])
  const knopf = (langsam: boolean) => (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    e.currentTarget.blur() // sonst löst Enter später diesen Knopf aus
    spielen(false, langsam).then((r) => r === 'fehlt' && kaputt.current())
  }
  return (
    <div className="hoer-feld">
      {offen ? (
        <p className="hoer-text hil">{text}</p>
      ) : (
        <button type="button" className={`vorlesen hoer-knopf ${spielt ? 'spielt' : ''}`} onClick={knopf(false)} aria-label={tx('Anhören', 'Listen')}>
          <Lautsprecher />
        </button>
      )}
      <div className="hoer-tempo">
        <button type="button" onClick={knopf(false)}>
          {tx('Nochmal', 'Again')}
        </button>
        <button type="button" onClick={knopf(true)}>
          {tx('Langsamer', 'Slower')}
        </button>
      </div>
      {schalter && !offen && (
        <button
          type="button"
          className="hoer-aus"
          onClick={(e) => {
            e.stopPropagation()
            keinTonSetzen(true)
          }}
        >
          {tx('Gerade kein Ton', 'Can’t listen now')}
        </button>
      )}
    </div>
  )
}
