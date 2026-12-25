import { useEffect, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, holeEinstellung, setzeEinstellung, stempelSammeln } from './db'
import { NACHTRAG, stempelLesen } from './stempel'
import { belohnungsStand, xpFuerLektion } from './belohnung'
import {
  haltFertig,
  lektionGeschafft,
  pfad,
  sperrendeGrammatik,
  type Einheit,
  type Lektion,
} from './lernpfad'
import { fertigeGrammatik, type Grammatik } from './grammatikDaten'
import { anzahl, einheitTitel, stufeName, tx } from './sprache'
import { halteDerLinie, linieVon, ortVon } from './route'
import { Jeepney, Stempel } from './Jeepney'
import { Buch, Flamme, Wiederholen } from './Symbole'
import { Deko, Wahrzeichen } from './Landschaft'
import { ThemenIcon } from './ThemenIcons'
import { ModusSchalter, useLektionsmodus } from './Schalter'
import { wortDatei, wortNachId } from './vokabeln'
import { useBlattTasten } from './blattTasten'
import { motor } from './klang'

// wieder: Halt mit Stempel, der durch neu dazugekommene Wörter wieder offen ist
export type Zustand = 'fertig' | 'wieder' | 'aktuell' | 'gesperrt'

// Geometrie der Strecke (in px, die Strecke ist immer STRECKE breit)
const STRECKE = 340
const ABSTAND = 230
const OBEN = 112
const xVon = (i: number) => (i % 2 === 0 ? 96 : STRECKE - 96)
const yVon = (i: number) => OBEN + i * ABSTAND

export default function Pfad({
  onLektion,
  onWiederholen,
  onEinstufung,
  onGrammatik,
}: {
  onLektion: (l: Lektion) => void
  onWiederholen: () => void
  onEinstufung: (linie: number) => void
  onGrammatik: (g: Grammatik) => void
}) {
  const daten = useLiveQuery(async () => {
    const karten = await db.karten.toArray()
    const jetzt = Date.now()
    const gelernt = new Set(karten.map((k) => k.wortId))
    return {
      gelernt,
      faellig: karten.filter((k) => k.faellig <= jetzt && wortNachId.has(k.wortId)).length,
      stand: await belohnungsStand(),
      grammatik: await fertigeGrammatik(),
      stempel: await stempelLesen(gelernt),
    }
  })
  const [offen, setOffen] = useState<Einheit | null>(null)
  // Fahrt des Jeepneys vom letzten zum neuen aktuellen Halt (nach einer geschafften Lektion)
  const [fahrt, setFahrt] = useState<{ von: string | null; nach: string } | null>(null)
  const aktuellRef = useRef<HTMLButtonElement>(null)
  const gescrollt = useRef(false)

  // Beim Öffnen zur aktuellen Haltestelle scrollen
  useEffect(() => {
    if (!daten || gescrollt.current) return
    gescrollt.current = true
    const halt = aktuellRef.current
    if (halt && halt.getBoundingClientRect().top > window.innerHeight * 0.7)
      halt.scrollIntoView({ block: 'center' })
  }, [daten])

  // Fertige Halte als Stempel merken – sie bleiben, auch wenn später neue Wörter dazukommen
  useEffect(() => {
    if (!daten) return
    ;(async () => {
      const fertig = pfad.filter((e) => !e.grammatik && haltFertig(e, daten.gelernt, daten.grammatik))
      // Einmalig: Halte, die nur durch die im Dezember 2026 nachgelieferten Wörter wieder offen sind,
      // bekommen ihren Stempel zurück (alle Wörter von vorher gelernt).
      if (!(await holeEinstellung('stempel-nachtrag-2026-12', false))) {
        for (const e of pfad) {
          if (e.grammatik || fertig.includes(e)) continue
          const alt = e.lektionen
            .flatMap((l) => l.woerter)
            .filter((w) => !NACHTRAG.has(wortDatei.get(w.id) ?? ''))
          if (alt.length && alt.every((w) => daten.gelernt.has(w.id))) fertig.push(e)
        }
        await setzeEinstellung('stempel-nachtrag-2026-12', true)
      }
      await stempelSammeln(fertig.map((e) => e.id))
    })()
  }, [daten])

  const aktuellId = daten
    ? pfad.find((e) => !haltFertig(e, daten.gelernt, daten.grammatik) && !daten.stempel.has(e.id))?.id
    : undefined

  // Merken, wo der Jeepney zuletzt stand; ist der aktuelle Halt weitergerückt, fährt er dorthin.
  useEffect(() => {
    if (!aktuellId) return
    let abbruch = false
    holeEinstellung<string | null>('jeepneyBei', null).then((bei) => {
      if (abbruch) return
      const alt = pfad.findIndex((e) => e.id === bei)
      const neu = pfad.findIndex((e) => e.id === aktuellId)
      if (bei && alt >= 0 && alt < neu) {
        const gleicheLinie = pfad[alt].linie === pfad[neu].linie
        setFahrt({ von: gleicheLinie ? bei : null, nach: aktuellId })
      }
      setzeEinstellung('jeepneyBei', aktuellId)
    })
    return () => {
      abbruch = true
    }
  }, [aktuellId])

  if (!daten) return null
  const { gelernt, faellig, stand, grammatik } = daten

  const fertig = (e: Einheit) => haltFertig(e, gelernt, grammatik)
  const aktuell = pfad.find((e) => !fertig(e) && !daten.stempel.has(e.id))
  const zustand = (e: Einheit): Zustand =>
    fertig(e) ? 'fertig' : daten.stempel.has(e.id) ? 'wieder' : e === aktuell ? 'aktuell' : 'gesperrt'
  const erledigt = (e: Einheit) => zustand(e) === 'fertig' || zustand(e) === 'wieder'
  const zielAnteil = Math.min(1, stand.xpHeute / stand.tagesziel)
  const linien = [...new Set(pfad.map((e) => e.linie))]

  return (
    <main className="start">
      <header className="kopf">
        <h1>HILIGAYNON</h1>
        <p className="unterzeile">
          {tx('Ilonggo, wie es in Iloilo gesprochen wird', 'Ilonggo as it’s spoken in Iloilo')}
        </p>
      </header>

      <section className="statusleiste">
        <div className={`status ${stand.heuteAktiv ? 'an' : ''}`}>
          <span className="status-wert serie">
            <Flamme /> {stand.serie}
          </span>
          <span className="status-text">
            {stand.serie === 1 ? tx('Tag Serie', 'day streak') : tx('Tage Serie', 'day streak')}
          </span>
        </div>
        <div className="status">
          <Ring anteil={zielAnteil} />
          <span className="status-text">
            {Math.min(stand.xpHeute, stand.tagesziel)}/{stand.tagesziel} {tx('XP heute', 'XP today')}
          </span>
        </div>
        <div className="status">
          <span className="status-wert woerter">
            <Buch /> {gelernt.size}
          </span>
          <span className="status-text">{tx('Wörter', 'words')}</span>
        </div>
      </section>

      {faellig > 0 && (
        <button className="wiederholen-karte" onClick={onWiederholen}>
          <span className="wk-symbol">
            <Wiederholen />
          </span>
          <span className="zeile-text">
            <strong>
              {tx(
                `${anzahl(faellig, 'Karte', 'Karten', '', '')} wiederholen`,
                `Review ${anzahl(faellig, '', '', 'card', 'cards')}`,
              )}
            </strong>
            <small>
              {tx(
                'Damit Gelerntes sitzen bleibt · +1 XP pro Karte',
                'So what you learned sticks · +1 XP per card',
              )}
            </small>
          </span>
          <span className="pfeil">›</span>
        </button>
      )}

      <div className="route">
        {linien.map((nummer) => {
          const halte = halteDerLinie(nummer)
          const orte = halte.filter((e) => !e.grammatik)
          const linie = linieVon(nummer)
          const erreicht = halte.some((e) => zustand(e) !== 'gesperrt')
          // bis wohin die Strecke schon gefahren ist (Index des aktuellen Halts, sonst alles/nichts)
          const iAktuell = halte.findIndex((e) => zustand(e) === 'aktuell')
          const bis = halte.every(erledigt) ? halte.length - 1 : iAktuell - 1
          const hoehe = yVon(halte.length - 1) + 170
          return (
            <section key={nummer} className={`linie linie-${nummer} ${erreicht ? 'erreicht' : ''}`}>
              {linie.anreise && <p className="anreise">{tx(linie.anreise.de, linie.anreise.en)}</p>}
              <div className="linien-schild">
                <span className="linien-nummer">{nummer}</span>
                <div>
                  <strong>
                    {ortVon(orte[0])} – {ortVon(orte[orte.length - 1])}
                  </strong>
                  <small>
                    {linie.name} · {tx('Stufe', 'Level')} {halte[0].stufe}: {stufeName(halte[0].stufe)}
                  </small>
                </div>
                <span className="linien-stand">
                  {halte.filter(erledigt).length}/{halte.length}
                </span>
              </div>
              {!halte.every(erledigt) && (
                <button className="einstufung-knopf" onClick={() => onEinstufung(nummer)}>
                  {tx('Schon bekannt? Einstufungstest', 'Know these already? Placement test')}
                </button>
              )}

              <div className="strecke" style={{ width: STRECKE, height: hoehe }}>
                <svg className="strasse" width={STRECKE} height={hoehe} aria-hidden="true">
                  <path className="belag" d={streckenPfad(halte.length - 1)} />
                  {bis >= 0 && <path className="gefahren" d={streckenPfad(bis)} />}
                  <path className="mittellinie" d={streckenPfad(halte.length - 1)} />
                </svg>

                {fahrt && halte.some((e) => e.id === fahrt.nach) && (
                  <JeepneyFahrt
                    anzahl={halte.length}
                    von={fahrt.von ? halte.findIndex((e) => e.id === fahrt.von) : null}
                    nach={halte.findIndex((e) => e.id === fahrt.nach)}
                    onAnkunft={() => setFahrt(null)}
                  />
                )}

                {halte.map((e, i) => {
                  const z = zustand(e)
                  const x = xVon(i)
                  const y = yVon(i)
                  const links = x < STRECKE / 2
                  const teile = e.grammatik ? 1 : e.lektionen.length
                  const fertigeLektionen = e.grammatik
                    ? Number(z === 'fertig')
                    : e.lektionen.filter((l) => lektionGeschafft(l, gelernt)).length
                  return (
                    <div key={e.id}>
                      <Wahrzeichen
                        ort={ortVon(e)}
                        className={`${z} ${links ? 'links' : 'rechts'}`}
                        style={{ top: y + 62, ...(links ? { left: -4 } : { right: -4 }) }}
                      />
                      {i < halte.length - 1 && (
                        <Deko
                          nummer={e.nummer + nummer * 3}
                          style={{ top: y + 72, ...(links ? { right: 0 } : { left: 0 }) }}
                        />
                      )}
                      {z === 'aktuell' && !fahrt && (
                        <div className="jeepney-platz" style={jeepneyLage(i)}>
                          {gelernt.size === 0 && (
                            <span className="einsteigen">{tx('Einsteigen!', 'Hop on!')}</span>
                          )}
                          <Jeepney />
                        </div>
                      )}
                      <button
                        className={`halt ${z} ${e.grammatik ? 'schule' : ''}`}
                        style={{ left: x - 46, top: y - 46, '--thema': e.farbe } as React.CSSProperties}
                        onClick={() => setOffen(e)}
                        aria-label={`${tx('Halt', 'Stop')} ${ortVon(e)}: ${einheitTitel(e)}`}
                        ref={z === 'aktuell' ? aktuellRef : undefined}
                      >
                        <Fortschrittsring teile={teile} fertig={fertigeLektionen} />
                        <span className="halt-kreis">
                          <ThemenIcon thema={e.thema} />
                          {z === 'fertig' && <span className="halt-haken">✓</span>}
                        </span>
                      </button>
                      <div
                        className={`halt-schild ${z} ${links ? 'rechts-davon' : 'links-davon'}`}
                        style={
                          {
                            ...(links ? { left: x + 54 } : { right: STRECKE - x + 54 }),
                            top: y - 26,
                            ['--thema' as string]: e.farbe,
                          } as React.CSSProperties
                        }
                        onClick={() => setOffen(e)}
                      >
                        {z === 'aktuell' ? (
                          <small className="naechster">{tx('Nächster Halt', 'Next stop')}</small>
                        ) : (
                          z === 'wieder' && (
                            <small className="naechster neu-dazu">{tx('Neue Wörter', 'New words')}</small>
                          )
                        )}
                        <strong>{ortVon(e)}</strong>
                        <span>
                          {e.grammatik
                            ? `${tx('Grammatik', 'Grammar')}: ${einheitTitel(e)}`
                            : `${einheitTitel(e)} · ${fertigeLektionen}/${teile}`}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )
        })}
        <div className="pfad-ende">
          <p>
            {tx(
              'Endstation – weitere Linien kommen mit neuen Wörtern dazu.',
              'End of the line – more routes come with new words.',
            )}
          </p>
        </div>
      </div>

      {offen?.grammatik && (
        <GrammatikBlatt
          einheit={offen}
          grammatik={offen.grammatik}
          zustand={zustand(offen)}
          onStart={(g) => {
            setOffen(null)
            onGrammatik(g)
          }}
          onSchliessen={() => setOffen(null)}
        />
      )}
      {offen && !offen.grammatik && (
        <HaltBlatt
          einheit={offen}
          sperre={sperrendeGrammatik(offen, grammatik)}
          onZurSperre={(e) => setOffen(e)}
          zustand={zustand(offen)}
          gelernt={gelernt}
          onStart={(l) => {
            setOffen(null)
            onLektion(l)
          }}
          onSchliessen={() => setOffen(null)}
        />
      )}
    </main>
  )
}

/** Parkplatz des Jeepneys: auf der Straße kurz vor dem Halt `i`. */
function parkplatz(i: number) {
  return i === 0
    ? { x: xVon(0), y: yVon(0) - 62 }
    : { x: (xVon(i - 1) + xVon(i)) / 2, y: yVon(i) - ABSTAND / 2 }
}

/** Der Jeepney tuckert mit Abgaswölkchen die Straße entlang zum neuen Halt. */
function JeepneyFahrt({
  anzahl,
  von,
  nach,
  onAnkunft,
}: {
  anzahl: number
  von: number | null
  nach: number
  onAnkunft: () => void
}) {
  const pfadRef = useRef<SVGPathElement>(null)
  const autoRef = useRef<HTMLDivElement>(null)
  const ankunft = useRef(onAnkunft)
  ankunft.current = onAnkunft

  useEffect(() => {
    const p = pfadRef.current
    const auto = autoRef.current
    const strecke = auto?.parentElement
    if (!p || !auto || !strecke) return
    const gesamt = p.getTotalLength()
    const laengeBei = (ziel: { x: number; y: number }) => {
      let beste = 0
      let abstand = Infinity
      for (let l = 0; l <= gesamt; l += 2) {
        const q = p.getPointAtLength(l)
        const d = (q.x - ziel.x) ** 2 + (q.y - ziel.y) ** 2
        if (d < abstand) {
          abstand = d
          beste = l
        }
      }
      return beste
    }
    const l0 = von === null || von < 0 ? 0 : laengeBei(parkplatz(von))
    const l1 = laengeBei(parkplatz(nach))
    let richtung = 1
    const setze = (l: number) => {
      const q = p.getPointAtLength(l)
      const v = p.getPointAtLength(Math.min(gesamt, l + 4))
      if (Math.abs(v.x - q.x) > 0.6) richtung = v.x < q.x ? -1 : 1
      auto.style.transform = `translate(${q.x - 30}px, ${q.y - 30}px)`
      auto.style.setProperty('--richtung', String(richtung))
      return q
    }
    const puff = (q: { x: number; y: number }, gross = false) => {
      const el = document.createElement('span')
      el.className = `abgas ${gross ? 'gross' : ''}`
      el.style.left = `${q.x + (richtung > 0 ? -30 : 26)}px`
      el.style.top = `${q.y - 4}px`
      el.style.setProperty('--weg', `${-richtung * (12 + Math.random() * 10)}px`)
      strecke.appendChild(el)
      el.addEventListener('animationend', () => el.remove())
    }

    // „Bewegung reduzieren“: Jeepney steht gleich am Ziel, keine Fahrt
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const z = setze(l1)
      const y = strecke.getBoundingClientRect().top + window.scrollY + z.y
      window.scrollTo({ top: Math.max(0, y - window.innerHeight / 2) })
      const t = window.setTimeout(() => ankunft.current(), 600)
      return () => window.clearTimeout(t)
    }

    let q = setze(l0)
    // Ausschnitt so legen, dass Start und Ziel zu sehen sind
    const oben = strecke.getBoundingClientRect().top + window.scrollY
    const mitte = oben + (q.y + parkplatz(nach).y) / 2
    window.scrollTo({ top: Math.max(0, mitte - window.innerHeight / 2), behavior: 'smooth' })

    const zeiten: number[] = []
    let raf = 0
    const spaeter = (ms: number, f: () => void) => zeiten.push(window.setTimeout(f, ms))

    let sound: ReturnType<typeof motor> = null
    // 1. Motor anlassen: Ruckeln und dicke Wolken
    spaeter(700, () => {
      auto.classList.add('startet')
      sound = motor()
      sound?.anlassen()
    })
    spaeter(1500, () => sound?.hupe())
    ;[900, 1150, 1400, 1650].forEach((t) => spaeter(t, () => puff(q, true)))

    // 2. Anfahren: Schnauze hebt sich, dann gemütlich die Straße entlang (Kamera fährt mit)
    spaeter(1900, () => {
      auto.classList.remove('startet')
      auto.classList.add('anfahren')
      spaeter(900, () => auto.classList.remove('anfahren'))
      const dauer = Math.min(6500, 2600 + (l1 - l0) * 11)
      sound?.fahren(dauer / 1000)
      const start = performance.now()
      let letzterPuff = 0
      const schritt = (jetzt: number) => {
        const t = Math.min(1, (jetzt - start) / dauer)
        const e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2
        q = setze(l0 + (l1 - l0) * e)
        const ziel = oben + q.y - window.innerHeight * 0.45
        const diff = ziel - window.scrollY
        if (Math.abs(diff) > 3) window.scrollTo(0, window.scrollY + diff * 0.05)
        if (jetzt - letzterPuff > 170 && t < 0.92) {
          letzterPuff = jetzt
          puff(q)
        }
        if (t < 1) raf = requestAnimationFrame(schritt)
        else {
          // 3. Bremsen, nach vorne nicken, „Para!“ rufen
          auto.classList.add('angekommen')
          sound?.bremsen()
          spaeter(1300, () => sound?.stopp())
          spaeter(1900, () => ankunft.current())
        }
      }
      raf = requestAnimationFrame(schritt)
    })
    return () => {
      cancelAnimationFrame(raf)
      zeiten.forEach(clearTimeout)
      try {
        sound?.stopp()
      } catch {
        /* schon aus */
      }
      strecke.querySelectorAll('.abgas').forEach((el) => el.remove())
    }
  }, [von, nach])

  return (
    <>
      <svg className="strasse messen" aria-hidden="true">
        <path ref={pfadRef} d={streckenPfad(anzahl - 1)} />
      </svg>
      <div className="jeepney-fahrt" ref={autoRef}>
        <span className="para">Para!</span>
        <div className="jeepney-neigung">
          <Jeepney />
        </div>
      </div>
    </>
  )
}

/** Der Jeepney steht auf der Straße kurz vor dem aktuellen Halt und schaut in Fahrtrichtung. */
function jeepneyLage(i: number): React.CSSProperties {
  const { x, y } = parkplatz(i)
  const nachLinks = i > 0 && xVon(i) < xVon(i - 1)
  return { left: x - 30, top: y - 30, '--richtung': nachLinks ? -1 : 1 } as React.CSSProperties
}

/** Geschwungene Straße von oben bis zum Halt mit Index `bis`. */
function streckenPfad(bis: number) {
  let d = `M ${xVon(0)} 0 L ${xVon(0)} ${yVon(0)}`
  for (let i = 1; i <= bis; i++) {
    const h = ABSTAND / 2
    d += ` C ${xVon(i - 1)} ${yVon(i - 1) + h}, ${xVon(i)} ${yVon(i) - h}, ${xVon(i)} ${yVon(i)}`
  }
  return d
}

function Fortschrittsring({ teile, fertig }: { teile: number; fertig: number }) {
  const r = 39
  const umfang = 2 * Math.PI * r
  const luecke = teile > 1 ? 5 : 0
  const stueck = umfang / teile
  return (
    <svg className="halt-ring" viewBox="0 0 84 84" aria-hidden="true">
      {Array.from({ length: teile }, (_, i) => (
        <circle
          key={i}
          cx="42"
          cy="42"
          r={r}
          className={i < fertig ? 'voll' : ''}
          strokeDasharray={`${stueck - luecke} ${umfang}`}
          strokeDashoffset={-i * stueck}
        />
      ))}
    </svg>
  )
}

export function Ring({ anteil }: { anteil: number }) {
  const r = 15
  const umfang = 2 * Math.PI * r
  return (
    <svg className="ring" viewBox="0 0 36 36" aria-hidden="true">
      <circle cx="18" cy="18" r={r} className="ring-hinten" />
      {anteil > 0 && (
        <circle
          cx="18"
          cy="18"
          r={r}
          className={`ring-vorne ${anteil >= 1 ? 'voll' : ''}`}
          strokeDasharray={`${umfang * anteil} ${umfang}`}
        />
      )}
      {anteil >= 1 && (
        <text x="18" y="23" textAnchor="middle" className="ring-haken">
          ✓
        </text>
      )}
    </svg>
  )
}

export function HaltBlatt({
  einheit,
  sperre,
  onZurSperre,
  zustand,
  gelernt,
  onStart,
  onSchliessen,
}: {
  einheit: Einheit
  sperre: Einheit | null
  onZurSperre: (e: Einheit) => void
  zustand: Zustand
  gelernt: Set<string>
  onStart: (l: Lektion) => void
  onSchliessen: () => void
}) {
  const blatt = useBlattTasten<HTMLDivElement>(onSchliessen)
  const modus = useLektionsmodus()
  const halte = halteDerLinie(einheit.linie)
  const geschafft = (l: Lektion) => lektionGeschafft(l, gelernt)
  const [wahl, setWahl] = useState<Lektion>(
    () => einheit.lektionen.find((l) => !geschafft(l)) ?? einheit.lektionen[0],
  )
  const neu = wahl.woerter.filter((w) => !gelernt.has(w.id)).length
  const wahlFertig = geschafft(wahl)

  return (
    <div className="blatt-hintergrund" onClick={onSchliessen}>
      <div className="blatt" ref={blatt} tabIndex={-1} role="dialog" aria-modal="true" aria-label={ortVon(einheit)} onClick={(e) => e.stopPropagation()}>
        <div className="blatt-griff" />
        <div className="halt-kopf">
          <div>
            <small className="blatt-ueber">
              {tx('Linie', 'Route')} {einheit.linie} · {tx('Halt', 'Stop')} {halte.indexOf(einheit) + 1}{' '}
              {tx('von', 'of')} {halte.length}
            </small>
            <h2>{ortVon(einheit)}</h2>
            <p className="halt-thema" style={{ color: einheit.farbe }}>
              <ThemenIcon thema={einheit.thema} className="klein" /> {einheitTitel(einheit)}
            </p>
          </div>
          {(zustand === 'fertig' || zustand === 'wieder') && <Stempel einheit={einheit} className="mini" />}
        </div>

        <div className="etappen">
          {einheit.lektionen.map((l, i) => (
            <button
              key={l.id}
              className={`etappe ${l === wahl ? 'gewaehlt' : ''} ${geschafft(l) ? 'fertig' : ''}`}
              onClick={() => setWahl(l)}
            >
              <span className="etappe-nr">{geschafft(l) ? '✓' : i + 1}</span>
              <span className="etappe-text">
                <strong>
                  {tx('Lektion', 'Lesson')} {l.nummer}
                </strong>
                <small>{anzahl(l.woerter.length, 'Wort', 'Wörter', 'word', 'words')}</small>
              </span>
            </button>
          ))}
        </div>

        {sperre && !wahlFertig ? (
          <>
            <p className="hinweis">
              {tx(
                `Vorher kommt noch der Grammatik-Halt „${einheitTitel(sperre)}“. Er ist Pflicht: Danach fährt der Jeepney weiter.`,
                `First comes the grammar stop “${einheitTitel(sperre)}”. It’s required: after that the jeepney drives on.`,
              )}
            </p>
            <button className="haupt" onClick={() => onZurSperre(sperre)}>
              {tx('Zum Grammatik-Halt', 'Go to the grammar stop')}
            </button>
          </>
        ) : (
          <>
            <p className="hinweis">
              {wahlFertig
                ? tx(
                    'Schon geschafft – nochmal üben festigt die Wörter.',
                    'Already done – practising again makes the words stick.',
                  )
                : zustand === 'gesperrt'
                  ? tx(
                      'Dieser Halt liegt weiter vorne auf der Route. Du kannst trotzdem schon hinfahren, wenn du die Wörter vielleicht kennst.',
                      'This stop is further down the route. You can still ride there if you might know the words already.',
                    )
                  : tx(
                      `${anzahl(neu, 'neues Wort', 'neue Wörter', '', '')}${neu < wahl.woerter.length ? `, ${wahl.woerter.length - neu} bekannte` : ''}. Erst die Wörter, dann Sätze damit.`,
                      `${anzahl(neu, '', '', 'new word', 'new words')}${neu < wahl.woerter.length ? `, ${wahl.woerter.length - neu} known` : ''}. First the words, then sentences with them.`,
                    )}
            </p>
            {modus && <ModusSchalter modus={modus} />}
            <button className="haupt" onClick={() => onStart(wahl)}>
              {wahlFertig
                ? tx('Nochmal üben', 'Practise again')
                : zustand === 'gesperrt'
                  ? tx('Trotzdem hinfahren', 'Ride there anyway')
                  : tx("Los geht's", "Let's go")}{' '}
              <span className="xp-hinweis">
                {tx('bis', 'up to')} +{xpFuerLektion(0)} XP
              </span>
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export function GrammatikBlatt({
  einheit,
  grammatik,
  zustand,
  onStart,
  onSchliessen,
}: {
  einheit: Einheit
  grammatik: Grammatik
  zustand: Zustand
  onStart: (g: Grammatik) => void
  onSchliessen: () => void
}) {
  const blatt = useBlattTasten<HTMLDivElement>(onSchliessen)
  const halte = halteDerLinie(einheit.linie)
  return (
    <div className="blatt-hintergrund" onClick={onSchliessen}>
      <div className="blatt" ref={blatt} tabIndex={-1} role="dialog" aria-modal="true" aria-label={einheitTitel(einheit)} onClick={(e) => e.stopPropagation()}>
        <div className="blatt-griff" />
        <div className="halt-kopf">
          <div>
            <small className="blatt-ueber">
              {tx('Linie', 'Route')} {einheit.linie} · {tx('Halt', 'Stop')} {halte.indexOf(einheit) + 1}{' '}
              {tx('von', 'of')} {halte.length} · {tx('Pflichthalt', 'Required stop')}
            </small>
            <h2>{einheitTitel(einheit)}</h2>
            <p className="halt-thema" style={{ color: einheit.farbe }}>
              <ThemenIcon thema="Grammatik" className="klein" /> {tx('Grammatik', 'Grammar')} ·{' '}
              {tx(grammatik.kurz.de, grammatik.kurz.en)}
            </p>
          </div>
        </div>
        <ol className="g-inhalt">
          {grammatik.karten.map((k) => (
            <li key={k.titel.de}>{tx(k.titel.de, k.titel.en)}</li>
          ))}
        </ol>
        <p className="hinweis">
          {zustand === 'fertig'
            ? tx(
                'Schon geschafft. Du kannst die Erklärungen jederzeit nochmal lesen und üben.',
                'Already done. You can reread the explanations and practise any time.',
              )
            : tx(
                `Erst ${grammatik.karten.length} kurze Erklärungen, dann ${grammatik.uebungen.length} Übungen mit Sätzen aus dem Lehrbuch. Danach fährt der Jeepney weiter.`,
                `First ${grammatik.karten.length} short explanations, then ${grammatik.uebungen.length} exercises with sentences from the textbook. After that the jeepney drives on.`,
              )}
        </p>
        <button className="haupt" onClick={() => onStart(grammatik)}>
          {zustand === 'fertig' ? tx('Nochmal üben', 'Practise again') : tx("Los geht's", "Let's go")}{' '}
          <span className="xp-hinweis">
            {tx('bis', 'up to')} +{xpFuerLektion(0)} XP
          </span>
        </button>
      </div>
    </div>
  )
}
