// Rückfrage als Blatt von unten, im Stil der App – statt des grauen Browser-Dialogs.
import { useEffect } from 'react'

export function Nachfrage({
  titel,
  text,
  bleiben,
  verlassen,
  onBleiben,
  onVerlassen,
}: {
  titel: string
  text: string
  bleiben: string
  verlassen: string
  onBleiben: () => void
  onVerlassen: () => void
}) {
  // Escape = weitermachen
  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onBleiben()
    }
    window.addEventListener('keydown', taste)
    return () => window.removeEventListener('keydown', taste)
  }, [onBleiben])

  return (
    <div className="blatt-hintergrund nachfrage" onClick={onBleiben}>
      <div className="blatt" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="blatt-griff" />
        <h2>{titel}</h2>
        <p className="hinweis">{text}</p>
        <button className="haupt" onClick={onBleiben} autoFocus>
          {bleiben}
        </button>
        <button className="haupt zweit nachfrage-verlassen" onClick={onVerlassen}>
          {verlassen}
        </button>
      </div>
    </div>
  )
}
