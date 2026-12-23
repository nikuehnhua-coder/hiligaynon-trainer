// Kurzer Unterschied zwischen ähnlichen Wörtern (gusto/luyag), gezeigt beim zweiten Wort und im Wörterbuch.
import { gruppenVon } from './aehnlich'
import { Formatiert } from './Formatiert'
import { unterschied } from './pruefen'
import { tx } from './sprache'
import { wortNachId, type Wort } from './vokabeln'

export function Vergleich({
  wort,
  bekannt,
  hoechstens = 3,
}: {
  wort: Wort
  /** Nur mit Wörtern vergleichen, die man schon gesehen hat */
  bekannt?: Set<string>
  hoechstens?: number
}) {
  const gruppen = gruppenVon(wort.id)
    .filter((g) => !bekannt || g.woerter.some((w) => w !== wort.id && bekannt.has(w)))
    .slice(0, hoechstens)
  if (!gruppen.length) return null
  return (
    <>
      {gruppen.map((g) => (
        <div key={g.id} className="vergleich">
          <p className="vergleich-kopf">
            {tx('Vergleich', 'Compare')}{' '}
            {g.woerter.map((id) => (
              <b key={id} className={`hil ${id === wort.id ? 'dieses' : ''}`}>
                {wortNachId.get(id)?.hil}
              </b>
            ))}
          </p>
          <p>
            <Formatiert text={unterschied(g)} />
          </p>
          {g.vertrauen === 'niedrig' && !g.muttersprachler_geprueft && (
            <p className="vergleich-unsicher">
              {tx('Unterschied noch nicht von Muttersprachlern geprüft.', 'Not yet checked by a native speaker.')}
            </p>
          )}
        </div>
      ))}
    </>
  )
}
