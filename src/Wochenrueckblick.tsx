// Wochenrückblick im Profil: was in dieser Woche passiert ist, immer neben der Vorwoche. Ehrlich, aber ohne Druck.
import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Segmente } from './Schalter'
import { anzahl, bedeutung, tx } from './sprache'
import { PausenSymbol } from './Symbole'
import { wochenRueckblick, type Rueckblick, type Woche } from './woche'

const wochentag = (tag: string) =>
  tx('So Mo Di Mi Do Fr Sa', 'Su Mo Tu We Th Fr Sa').split(' ')[new Date(`${tag}T12:00`).getDay()]

const prozent = (w: Woche) => (w.fragen ? Math.round((100 * w.richtig) / w.fragen) : null)

function dauer(w: Woche): string {
  if (!w.zeitMs) return tx('0 Min.', '0 min')
  const min = Math.max(1, Math.round(w.zeitMs / 60_000))
  const text = min < 60 ? `${min} ${tx('Min.', 'min')}` : `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')} ${tx('Std.', 'h')}`
  return w.geschaetzt ? tx(`ca. ${text}`, `about ${text}`) : text
}

/** Ein Satz dazu: sagt, wie es war, ohne zu loben, was nicht stimmt, und ohne zu drängen. */
function satz(r: Rueckblick, laufend: boolean): string {
  const { diese: d, vorige: v } = r
  if (!d.fragen)
    return laufend
      ? tx('Diese Woche hat noch nichts angefangen. Fünf Minuten reichen für den Anfang.', 'Nothing yet this week. Five minutes is enough to start.')
      : tx('In dieser Woche war Pause.', 'You took this week off.')
  if (r.vorigeLeer) return tx('Vorher gibt es noch nichts zum Vergleichen.', 'There is nothing before this to compare with yet.')
  const [neu, alt] = [prozent(d)!, prozent(v)!]
  if (d.fragen > v.fragen * 1.15)
    return neu >= alt - 2
      ? tx('Mehr geübt als in der Woche davor, und es sitzt.', 'More practice than the week before, and it sticks.')
      : tx('Mehr geübt als in der Woche davor. Dass dabei mehr danebengeht, ist normal.', 'More practice than the week before. A few more mistakes are normal then.')
  if (d.fragen < v.fragen * 0.85)
    return laufend
      ? tx('Bisher etwas ruhiger als in der Woche davor. Auch das zählt.', 'A little quieter than the week before so far. That counts too.')
      : neu > alt + 2
      ? tx('Weniger geübt als in der Woche davor, dafür sicherer.', 'Less practice than the week before, but more solid.')
      : tx('Ruhiger als die Woche davor. Auch das zählt.', 'Quieter than the week before. That counts too.')
  return neu > alt + 2
    ? tx('Etwa so viel wie in der Woche davor, aber sicherer.', 'About as much as the week before, but more solid.')
    : tx('Etwa so viel wie in der Woche davor. Schön gleichmäßig.', 'About as much as the week before. Nice and steady.')
}

export default function Wochenrueckblick({ tagesziel }: { tagesziel: number }) {
  const [zurueck, setZurueck] = useState<'0' | '1'>('0')
  const r = useLiveQuery(() => wochenRueckblick(Number(zurueck)), [zurueck])
  if (!r) return null
  const laufend = zurueck === '0'
  const maxXp = Math.max(tagesziel, ...r.tage.map((t) => t.xp))
  const pause = r.tage.find((t) => t.art === 'pause')
  const zahlen: { name: string; wert: (w: Woche) => string }[] = [
    { name: tx('Neu gelernt', 'Newly learned'), wert: (w) => anzahl(w.neu, 'Wort', 'Wörter', 'word', 'words') },
    { name: tx('Wiederholt', 'Reviewed'), wert: (w) => anzahl(w.wiederholt, 'Karte', 'Karten', 'card', 'cards') },
    { name: tx('Lernzeit', 'Study time'), wert: dauer },
    { name: tx('Richtig', 'Correct'), wert: (w) => (prozent(w) === null ? '–' : `${prozent(w)} %`) },
  ]
  return (
    <section className="bereich rueckblick">
      <h2 className="abschnitt">{tx('Wochenrückblick', 'Weekly review')}</h2>
      <div className="gruppe innen">
        <Segmente
          werte={[
            { wert: '0', text: tx('Diese Woche', 'This week') },
            { wert: '1', text: tx('Letzte Woche', 'Last week') },
          ]}
          aktiv={zurueck}
          onWahl={setZurueck}
        />
        <div className="woche">
          {r.tage.map((t) => (
            <div key={t.tag} className={`woche-tag ${t.art}`}>
              <span className="woche-xp">{t.xp || ''}</span>
              <div className="woche-saeule">
                {t.art === 'pause' ? (
                  <PausenSymbol />
                ) : (
                  <span className={t.xp >= tagesziel ? 'voll' : ''} style={{ height: `${(100 * t.xp) / maxXp}%` }} />
                )}
                <i style={{ bottom: `${(100 * tagesziel) / maxXp}%` }} />
              </div>
              <span className="woche-name">{wochentag(t.tag)}</span>
            </div>
          ))}
        </div>
        <p className="hinweis">
          {tx(`Punkte je Tag. Die Linie ist dein Tagesziel (${tagesziel}).`, `Points per day. The line is your daily goal (${tagesziel}).`)}
          {pause && ` ${tx('Hängematte: dein Pausentag.', 'Hammock: your rest day.')}`}
        </p>
        <p className="rueckblick-satz">{satz(r, laufend)}</p>
        <table className="rueckblick-zahlen">
          <thead>
            <tr>
              <td />
              <th scope="col">{laufend ? tx('Diese Woche', 'This week') : tx('Letzte Woche', 'Last week')}</th>
              <th scope="col">{laufend ? tx('Vorwoche*', 'Week before*') : tx('Woche davor', 'Week before')}</th>
            </tr>
          </thead>
          <tbody>
            {zahlen.map((z) => (
              <tr key={z.name}>
                <th scope="row">{z.name}</th>
                <td>{z.wert(r.diese)}</td>
                <td>{r.vorigeLeer ? '–' : z.wert(r.vorige)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {laufend && !r.vorigeLeer && (
          <p className="hinweis">
            {tx('* bis zum gleichen Wochentag, damit der Vergleich fair ist', '* up to the same weekday, to keep it fair')}
          </p>
        )}
        {r.schwerste.length > 0 && (
          <>
            <h3 className="rueckblick-titel">{tx('Deine schwersten Wörter', 'Your hardest words')}</h3>
            <ul className="rueckblick-schwer">
              {r.schwerste.map(({ wort, fehler, vorher }) => (
                <li key={wort.id}>
                  <span>
                    <b className="set-hil">{wort.hil}</b>
                    <small>{bedeutung(wort)}</small>
                  </span>
                  <span className="rueckblick-fehler">
                    {tx(`${fehler}× falsch`, `${fehler}× wrong`)}
                    <small>{r.vorigeLeer ? '' : tx(`davor ${vorher}×`, `before ${vorher}×`)}</small>
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  )
}
