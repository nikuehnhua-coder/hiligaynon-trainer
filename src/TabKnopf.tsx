// Ein Punkt der unteren Leiste: Symbol, Name und (bei Vokabeln) die Zahl der fälligen Karten.
import { tx } from './sprache'
import { TabSymbol, type SatzName, type TabName } from './TabSymbole'

export function TabKnopf({
  name,
  satz,
  aktiv,
  onClick,
  text,
  zahl = 0,
}: {
  name: TabName
  satz?: SatzName // nur für die Prüfseite
  aktiv: boolean
  zahl?: number // kleine Zahl am Symbol, z. B. fällige Karten
  onClick: () => void
  text: string
}) {
  return (
    <button
      className={`tab ${aktiv ? 'aktiv' : ''}`}
      data-tab={name}
      onClick={onClick}
      aria-current={aktiv ? 'page' : undefined}
    >
      <span className="tab-bild">
        <TabSymbol name={name} satz={satz} />
        {zahl > 0 && (
          <span className="tab-zahl" aria-label={tx(`${zahl} fällig`, `${zahl} due`)}>
            {zahl > 99 ? '99+' : zahl}
          </span>
        )}
      </span>
      <span>{text}</span>
    </button>
  )
}
