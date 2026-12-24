// Testseite für den Stau: sieht aus wie der Tab „Lernen“, unten statt der Tabs die Testbedienung. Kein echter Lernstand:
// Zeit und Lektionen sind erfunden und stehen nur in der Adresse der Seite.
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Fahrplan from '../../src/Fahrplan'
import { spielen } from '../../src/intro/intro-spiel'
import { buehneHolen, introVorbei } from '../../src/intro/buehne'
import { lerntag } from '../../src/lerntag'
import { halteDerLinie, linieVon } from '../../src/route'
import { halteMitSzene } from '../../src/strasse/szenen'
import type { Fassung } from '../../src/strasse/stau/fahrt'
import { berechneStau, kamerafahrtFaellig, stufeVon, TAG, type Ereignis } from '../../src/strasse/stau/logik'
import { GROB, WER } from '../../src/strasse/stau/sprueche'
import { StauSzene, type Getippt, type StauGriff } from '../../src/strasse/stau/StauSzene'
import { wortNachId } from '../../src/vokabeln'

const STUNDE = TAG / 24
// Einblenden der Bedienung darf die Szene nicht neu zeichnen
const Szene = memo(StauSzene)
const START = Date.UTC(2026, 10, 2, 9)
const TEMPO: Record<Fassung, string> = { ruhig: 'Ruhiger', schwungvoll: 'Schwungvoller' }
const ZEITEN = { tag: 11, abend: 17.6, nacht: 21 }
type Licht = keyof typeof ZEITEN

const q = new URLSearchParams(location.search)
const an = (k: string, sonst: boolean) => (q.has(k) ? q.get(k) === '1' : sonst)
const dauerText = (h: number) => (h < 1 ? 'gerade gelernt' : h < 24 ? `${Math.round(h)} Std.` : `${(h / 24).toLocaleString('de-DE', { maximumFractionDigits: 1 })} Tage`)
const tageText = (t: number) => (t < 1 ? 'seit ein paar Stunden' : Math.floor(t) === 1 ? 'seit gestern' : `seit ${Math.floor(t)} Tagen`)

function Schalter({ text, wert, setzen }: { text: string; wert: boolean; setzen: (w: boolean) => void }) {
  return <label className="tb-schalter"><span>{text}</span><input type="checkbox" className="schalter-knopf" checked={wert} onChange={(e) => setzen(e.target.checked)} /></label>
}
function Wahl<T extends string>({ name, wert, setzen, werte }: { name: string; wert: T; setzen: (w: T) => void; werte: [T, string][] }) {
  return <div className="tb-wahl" role="group" aria-label={name}>{werte.map(([w, t]) => <button key={w} type="button" className={w === wert ? 'an' : ''} aria-pressed={w === wert} onClick={() => setzen(w)}>{t}</button>)}</div>
}

/** Nach dem Intro braucht es seine Farbregeln für die Seite (html:has(#intro …)) nicht mehr. Blieben sie, würde jede neue Sprechblase die ganze Szene neu berechnen */
function introRegelnWeg() {
  for (const blatt of document.styleSheets) for (let i = blatt.cssRules.length - 1; i >= 0; i--) if ((blatt.cssRules[i] as CSSStyleRule).selectorText?.startsWith('html:has(#intro')) blatt.deleteRule(i)
}

/** Was jemand gesagt hat: Übersetzung, wie grob, woher */
function Karte({ t, zu }: { t: Getippt; zu: () => void }) {
  const [auf, setAuf] = useState(false)
  const { spruch: s } = t
  const wort = s.wort ? wortNachId.get(s.wort) : undefined
  return (
    <div className="st-karte-grund" onClick={zu}>
      <section className="st-karte" role="dialog" aria-label="Übersetzung" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="st-karte-zu" onClick={zu} aria-label="Schließen">×</button>
        <p className="st-karte-wer">{WER[t.wer as keyof typeof WER] ?? 'Jemand im Stau'}{t.w > 0.1 ? ` · wartet ${tageText(t.w)}` : ''}</p>
        <h2>{s.hil}</h2>
        <p className="st-karte-de">{s.de}</p>
        <p className="st-karte-marken">
          {s.sprache === 'tl' && <b className="tl">Tagalog</b>}
          {s.derbheit > 0 && <b className={`g${s.derbheit}`}>{GROB[s.derbheit]}</b>}
          {(s.vertrauen === 'niedrig' || s.vertrauen === 'ungeprueft') && <b>noch nicht geprüft</b>}
        </p>
        {s.hinweis && <p className="st-karte-hinweis">{s.hinweis}</p>}
        {wort && !auf && <button type="button" className="haupt zweit" onClick={() => setAuf(true)}>„{wort.hil}“ im Wörterbuch</button>}
        {wort && auf && <div className="st-eintrag"><strong>{wort.hil}</strong> {wort.wortart && <small>{wort.wortart}</small>}<p>{wort.de}</p><p className="leise">{wort.en}</p>{wort.beispiel_hil && <p><i>{wort.beispiel_hil}</i>{wort.beispiel_en ? ` (${wort.beispiel_en})` : ''}</p>}<p className="leise">Quelle: {wort.quellen.join('; ')}</p></div>}
      </section>
    </div>
  )
}

function useBreit() {
  const [m] = useState(() => matchMedia('(min-width: 900px)'))
  const [breit, setBreit] = useState(m.matches)
  useEffect(() => { const f = () => setBreit(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [m])
  return breit
}

export function Seite() {
  const breit = useBreit()
  const [linie, setLinie] = useState(Number(q.get('linie') ?? 1))
  const [halt, setHalt] = useState(Number(q.get('halt') ?? 0))
  const [saat, setSaat] = useState(Number(q.get('saat') ?? 3))
  const [stunden, setStunden] = useState(Number(q.get('stunden') ?? 120))
  const [vorher, setVorher] = useState<Ereignis[]>([])
  const [licht, setLicht] = useState<Licht>((q.get('licht') as Licht | null) ?? 'tag')
  const [fassung, setFassung] = useState<Fassung>((q.get('fassung') as Fassung | null) ?? 'ruhig')
  const [stauAn, setStauAn] = useState(an('stau', true))
  const [fahrtAn, setFahrtAn] = useState(an('fahrt', true))
  const [derb, setDerb] = useState(an('derb', true))
  const [ton, setTon] = useState(an('ton', false))
  const [offen, setOffen] = useState(false)
  const [karte, setKarte] = useState<Getippt | null>(null)
  const [unterwegs, setUnterwegs] = useState(q.get('start') === '1')
  const [laeuft, setLaeuft] = useState(false)
  const [weg, setWeg] = useState(false)
  /** Halt, den man sich ansieht; null = der des Jeepneys */
  const [blick, setBlick] = useState<number | null>(null)
  const griff = useRef<StauGriff>(null)
  const [schritte, setSchritte] = useState(1)
  // Für Prüfskripte
  useEffect(() => { Object.assign(window, { stauGriff: griff }) }, [])

  const einheiten = halteDerLinie(linie)
  const halte = useMemo(() => halteMitSzene(linie, 0, (e) => { const i = halteDerLinie(linie).indexOf(e); return { zustand: i < halt ? 'fertig' : i === halt ? 'aktuell' : 'gesperrt', geschafft: i < halt ? Math.max(1, e.lektionen.length) : i === halt ? Math.min(schritte, Math.max(0, e.lektionen.length - 1)) : 0 } }), [linie, halt, schritte])
  const orte = useMemo(() => [1, 2, 3, 4, 5].map((l) => ({ l, halte: halteMitSzene(l, 0) })), [])

  // Erfundene Lerngeschichte: Der Stau folgt daraus genau so, wie er es in der App täte
  const ereignisse = useMemo((): Ereignis[] => (vorher.length ? vorher : [{ zeit: START + saat * 977_000, art: 'halt', tag: lerntag(START + saat * 977_000) }]), [vorher, saat])
  const jetzt = ereignisse[ereignisse.length - 1].zeit + stunden * STUNDE
  const stau = useMemo(() => berechneStau(ereignisse, jetzt), [ereignisse, jetzt])
  const lernen = (art: 'lektion' | 'halt') => { const zeit = jetzt + 1000; setVorher([...ereignisse, { zeit, art, tag: lerntag(zeit) }]); setStunden(0) }
  const nach = useRef({ lektion() {}, los() {} })
  useEffect(() => {
    nach.current = {
      lektion() { lernen('lektion'); setSchritte((n) => n + 1) },
      los() { lernen('halt'); setSchritte(0); setHalt((i) => Math.min(halte.length - 1, i + 1)) },
    }
  })
  const onLektion = useCallback(() => nach.current.lektion(), [])
  const onLosfahren = useCallback(() => nach.current.los(), [])
  const neu = () => { setVorher([]); setSaat((s) => s + 1) }

  const adresse = (start: boolean) => `?${new URLSearchParams({ linie: `${linie}`, halt: `${halt}`, saat: `${saat}`, stunden: `${stunden}`, licht, fassung, stau: stauAn ? '1' : '0', fahrt: fahrtAn ? '1' : '0', derb: derb ? '1' : '0', ton: ton ? '1' : '0', ...(start ? { start: '1' } : {}) })}`
  useEffect(() => { if (!document.documentElement.classList.contains('mit-intro')) history.replaceState(null, '', adresse(false)) })

  // App-Start mit Intro: Die Szene baut sich dahinter auf, mit der Kamera schon am Stauende
  const gestartet = useRef(false)
  useEffect(() => {
    if (q.get('start') !== '1') introRegelnWeg()
    if (q.get('start') !== '1' || gestartet.current) return
    gestartet.current = true
    const flaeche = document.getElementById('intro')!
    let [bereit, mitFahrt] = [false, false]
    const vorbereiten = async () => {
      const g = griff.current
      if (!g || !buehneHolen()) return void setTimeout(vorbereiten, 50)
      if (g.noetig() && kamerafahrtFaellig({ an: fahrtAn && stauAn, laenge: 999, platz: 0, wagen: stau.wagen.length, heute: lerntag(jetzt), ereignisse })) mitFahrt = await g.vorbereiten()
      else setUnterwegs(false)
      // Der Bühne einen Augenblick geben, dann darf die Sonne landen
      requestAnimationFrame(() => requestAnimationFrame(() => { bereit = true }))
    }
    void vorbereiten()
    const { ueberspringen } = spielen(flaeche, {
      bereit: () => (bereit ? buehneHolen() : null),
      ruhig: matchMedia('(prefers-reduced-motion: reduce)').matches,
      fertig() {
        flaeche.remove()
        document.documentElement.classList.remove('mit-intro')
        introVorbei()
        introRegelnWeg()
        if (mitFahrt) void griff.current?.fahrt(fassung)
      },
    })
    flaeche.addEventListener('pointerdown', ueberspringen)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const tun = (f: () => void) => () => { setOffen(false); setKarte(null); setBlick(null); setTimeout(f, blick !== null && blick !== halt ? 900 : breit ? 0 : 260) }
  const schau = blick ?? halt
  const blaettern = (i: number) => { griff.current?.ueberspringen(); setWeg(false); setKarte(null); setBlick(i === halt ? null : i) }
  const station = (l: number, h: number) => { griff.current?.ueberspringen(); setLinie(l); setHalt(h); setBlick(null); setWeg(false) }
  const stufe = stauAn && stau.wagen.length ? stufeVon(Math.max(stau.tage, stau.wagen[0].w)) : 0
  const steht = Math.max(stau.tage, stau.wagen[0]?.w ?? 0)
  const zeile = stufe > 0 ? `${tageText(steht).replace(/^s/, 'S')} keine Lektion: Der Jeepney hält alle auf.` : ''
  const h = halte[schau]
  const lektion = tun(() => griff.current?.lektion())
  const onFahrt = useCallback((l: boolean) => setUnterwegs(l), [])
  const regler = <label className="tb-regler"><span>Zeit ohne Lektion <b>{dauerText(stunden)}</b>{breit && ` · ${stau.wagen.length} Fahrzeuge`}</span><input type="range" min="0" max="504" step="1" value={stunden} onChange={(e) => { setStunden(Number(e.target.value)); setKarte(null) }} /></label>
  const hinweisText = <><strong>{zeile}</strong> Mach eine, dann geht es weiter.</>
  const hinweis = <p className="st-zeile">{hinweisText}</p>

  return (
    <div className="app mit-tabs st-seite">
      <main className={`strassen-pfad ${unterwegs ? 'st-unterwegs' : ''}`}>
        <div className="buehne">
          <Szene key={linie} linie={linie} halte={halte} position={halt} blick={schau} zeit={ZEITEN[licht]} untenFrei={12} stau={stau} an={stauAn} derb={derb} ton={ton} griff={griff}
            onTipp={setKarte} onFahrt={onFahrt} onLaeuft={setLaeuft} onWeg={setWeg}
            onLektion={onLektion} onLosfahren={onLosfahren} />
          {breit && zeile && !unterwegs && !laeuft && !weg && schau === halt && <p className="st-schild">{hinweisText}</p>}
          {stauAn && stau.wagen.length > 1 && !laeuft && !unterwegs && (schau !== halt
            ? <button type="button" className="st-ansehen" onClick={() => blaettern(halt)}>Zum Jeepney</button>
            : weg
            ? <button type="button" className="st-ansehen" onClick={() => griff.current?.zumJeepney()}>Zum Jeepney</button>
            : <button type="button" className="st-ansehen" onClick={() => void griff.current?.fahrt(fassung)}>Stau ansehen</button>)}
        </div>
        <div className="st-unterzeile" aria-hidden={!unterwegs}>{zeile && hinweis}<span>Tippen zum Überspringen</span></div>
        {breit ? (
          <Fahrplan linien={orte.map((o) => ({ stufe: o.l, fertig: o.l === linie ? halt : 0, halte: o.halte.length }))} stufe={linie} halte={halte} wahl={schau} jeep={halt} zustand={schau < halt ? 'fertig' : schau === halt ? 'aktuell' : 'gesperrt'} stand={{ serie: steht >= 1.5 ? 0 : 12, heuteAktiv: false, xpHeute: 0, tagesziel: 30 } as never} woerter={148} faellig={0} onLinie={(l) => station(l, 0)} onHalt={blaettern} onOeffnen={lektion} onWiederholen={() => {}} />
        ) : (
          <>
            <nav className="linien-wahl" aria-label="Linien">{orte.map((o) => <button key={o.l} type="button" className={`linien-chip ${o.l === linie ? 'aktiv' : ''}`} onClick={() => station(o.l, 0)}><span className="linien-nummer">{o.l}</span><span className="linien-chip-text"><strong>{linieVon(o.l).name}</strong><small>{o.l === linie ? halt : 0}/{o.halte.length}</small></span></button>)}</nav>
            <div className="pfad-raster">
              <section className="halt-info" key={`${linie}-${schau}`}>
                <div className="halt-kopfzeile"><p className="halt-kicker">Linie {linie} · Halt {h.nummer} von {h.vonInsgesamt}</p><div className="halt-blaettern"><button type="button" onClick={() => blaettern(schau - 1)} disabled={schau === 0} aria-label="Voriger Halt">‹</button><button type="button" onClick={() => blaettern(schau + 1)} disabled={schau >= halte.length - 1} aria-label="Nächster Halt">›</button></div></div>
                <h1 className="halt-titel">{h.ort} <span>– {h.thema}</span></h1>
                {zeile ? hinweis : <p className="halt-leise">{h.woerter} Wörter</p>}
                <div className="halt-fortschritt"><div className="balken" aria-hidden="true"><span style={{ width: `${(h.geschafft / Math.max(1, h.lektionen)) * 100}%` }} /></div><span className="zahl">{h.geschafft}/{h.lektionen} Lektionen</span></div>
                <button className="haupt" type="button" disabled={schau !== halt} onClick={lektion}>{schau < halt ? 'Geschafft' : schau === halt ? 'Lektion starten' : 'Noch gesperrt'}</button>
              </section>
            </div>
          </>
        )}
      </main>
      {karte && <Karte t={karte} zu={() => setKarte(null)} />}
      {offen && !breit && <div className="tb-grund" onClick={() => setOffen(false)} />}
      <nav className={`tb ${offen ? 'offen' : ''} ${unterwegs ? 'weg' : ''}`} aria-label="Testbedienung">
        {!breit && <button type="button" className="tb-griff" aria-expanded={offen} onClick={() => setOffen(!offen)}><strong>Testbedienung</strong><span>{dauerText(stunden)} · {stau.wagen.length} {stau.wagen.length === 1 ? 'Fahrzeug' : 'Fahrzeuge'}</span></button>}
        <div className="tb-innen">
          {regler}
          <div className="tb-knoepfe">
            <button type="button" onClick={tun(() => void griff.current?.fahrt(fassung))} disabled={!stauAn || stau.wagen.length < 2}>Kamerafahrt abspielen</button>
            <button type="button" onClick={() => location.assign(adresse(true))}>App-Start mit Intro</button>
            <button type="button" onClick={lektion}>Lektion gemacht</button>
            <button type="button" onClick={tun(() => griff.current?.stopp())} disabled={halt >= einheiten.length - 1}>Stopp geschafft</button>
            <button type="button" onClick={neu}>Neuer Stau</button>
          </div>
          <Wahl name="Kamerafahrt" wert={fassung} setzen={setFassung} werte={[['ruhig', TEMPO.ruhig], ['schwungvoll', TEMPO.schwungvoll]]} />
          <Wahl name="Tageszeit" wert={licht} setzen={setLicht} werte={[['tag', 'Tag'], ['abend', 'Abend'], ['nacht', 'Nacht']]} />
          <select aria-label="Station" value={`${linie}|${halt}`} onChange={(e) => { const [l, i] = e.target.value.split('|').map(Number); station(l, i) }}>
            {orte.map((o) => <optgroup key={o.l} label={`Linie ${o.l}: ${linieVon(o.l).name}`}>{o.halte.map((x, i) => <option key={i} value={`${o.l}|${i}`}>{x.ort}{['Jaro', 'Oton', 'Passi'].includes(x.ort) && !x.einheit.grammatik ? ' ★' : ''}{x.einheit.grammatik ? ' (Grammatik)' : ''}</option>)}</optgroup>)}
          </select>
          <div className="tb-schalterreihe">
            <Schalter text="Stau" wert={stauAn} setzen={setStauAn} />
            <Schalter text="Kamerafahrt beim Öffnen" wert={fahrtAn} setzen={setFahrtAn} />
            <Schalter text="Derbe Sprüche" wert={derb} setzen={setDerb} />
            <Schalter text="App-Ton (Hupe)" wert={ton} setzen={setTon} />
          </div>
        </div>
      </nav>
    </div>
  )
}
