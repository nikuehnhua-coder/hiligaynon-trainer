import { Fragment } from 'react'

/** **fett** und *Hiligaynon* im Fließtext hervorheben. */
export function Formatiert({ text }: { text: string }) {
  const teile = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)
  return (
    <>
      {teile.map((s, i) =>
        s.startsWith('**') ? (
          <b key={i} className="g-hil">
            {s.slice(2, -2)}
          </b>
        ) : s.startsWith('*') ? (
          <i key={i} className="g-hil">
            {s.slice(1, -1)}
          </i>
        ) : (
          <Fragment key={i}>{s}</Fragment>
        ),
      )}
    </>
  )
}
