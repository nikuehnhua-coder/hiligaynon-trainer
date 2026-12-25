// Was jemand im Stau gesagt hat: Übersetzung, wie grob, woher. Dazu die Texte, die den Stau erklären.
import { useState } from 'react'
import { useBlattTasten } from '../../blattTasten'
import { tx, wortartName } from '../../sprache'
import { wortNachId } from '../../vokabeln'
import { GROB, WER, type Spruch } from './sprueche'

export interface Getippt { wer: string; w: number; spruch: Spruch }

export const tageText = (t: number) =>
  t < 1 ? tx('seit ein paar Stunden', 'for a few hours') : Math.floor(t) === 1 ? tx('seit gestern', 'since yesterday') : tx(`seit ${Math.floor(t)} Tagen`, `for ${Math.floor(t)} days`)
/** Gerade erst eine Lektion gemacht, aber ein paar stehen noch da */
const rest = (tage: number) => tage < 0.6
/** „Seit 5 Tagen keine Lektion: Der Jeepney hält alle auf.“ `tage` seit der letzten Lektion */
export const stauZeile = (tage: number) =>
  rest(tage) ? tx('Einige sind schon weg, der Rest wartet noch.', 'Some have left, the rest are still waiting.') : tx(`${tageText(tage).replace(/^s/, 'S')} keine Lektion: Der Jeepney hält alle auf.`, `No lesson ${tageText(tage)}: the jeepney is holding everyone up.`)
/** Dasselbe in einer Zeile fürs Handy: Zwei Zeilen schieben „Lektion starten“ in Safari unter die Leiste */
export const stauKurz = (tage: number) =>
  rest(tage) ? tx('Der Rest vom Stau wartet noch.', 'The rest are still waiting.') : tage < 1 ? tx('Lange keine Lektion: Alle warten.', 'No lesson lately: everyone is waiting.') : tx(`${tageText(tage).replace(/^s/, 'S')} keine Lektion: Alle warten.`, `No lesson ${tageText(tage)}: everyone waits.`)

export function Karte({ t, zu }: { t: Getippt; zu: () => void }) {
  const [auf, setAuf] = useState(false)
  const blatt = useBlattTasten<HTMLElement>(zu)
  const { spruch: s } = t
  const wort = s.wort ? wortNachId.get(s.wort) : undefined
  const wer = WER[t.wer as keyof typeof WER] ?? ['Jemand im Stau', 'Someone in the traffic jam']
  const hinweis = tx(s.hinweis ?? '', s.hinweis_en ?? '')
  return (
    <div className="st-karte-grund" onClick={zu}>
      <section className="st-karte" ref={blatt} tabIndex={-1} role="dialog" aria-modal="true" aria-label={tx('Übersetzung', 'Translation')} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="st-karte-zu" onClick={zu} aria-label={tx('Schließen', 'Close')}>×</button>
        <p className="st-karte-wer">{tx(...wer)}{t.w > 0.1 ? ` · ${tx('wartet', 'waiting')} ${tageText(t.w)}` : ''}</p>
        <h2>{s.hil}</h2>
        <p className="st-karte-de">{tx(s.de, s.en)}</p>
        <p className="st-karte-marken">
          {s.sprache === 'tl' && <b className="tl">Tagalog</b>}
          {s.derbheit > 0 && <b className={`g${s.derbheit}`}>{tx(...GROB[s.derbheit])}</b>}
          {(s.vertrauen === 'niedrig' || s.vertrauen === 'ungeprueft') && <b>{tx('noch nicht geprüft', 'not checked yet')}</b>}
        </p>
        {hinweis && <p className="st-karte-hinweis">{hinweis}</p>}
        {wort && !auf && <button type="button" className="haupt zweit" onClick={() => setAuf(true)}>{tx(`„${wort.hil}“ im Wörterbuch`, `“${wort.hil}” in the dictionary`)}</button>}
        {wort && auf && (
          <div className="st-eintrag">
            <strong>{wort.hil}</strong> {wort.wortart && <small>{wortartName(wort.wortart)}</small>}
            <p>{tx(wort.de, wort.en)}</p>
            {wort.beispiel_hil && <p><i>{wort.beispiel_hil}</i>{wort.beispiel_en ? ` (${wort.beispiel_en})` : ''}</p>}
            <p className="leise">{tx('Quelle', 'Source')}: {wort.quellen.join('; ')}</p>
          </div>
        )}
      </section>
    </div>
  )
}
