// Verbindet die Startseite mit dem Stau: Wie lang ist er, was ist seit dem letzten Mal passiert, ist die Kamerafahrt dran?
// Liest den Lernstand nur. Gemerkt wird allein, an welchem Tag die Kamerafahrt schon lief (localStorage, je Gerät).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { gescrollt } from '../../geraet'
import { useLiveQuery } from 'dexie-react-hooks'
import { buehneSperren, introEilt, introLaeuftNoch, nachIntro } from '../../intro/buehne'
import { lerntag } from '../../lerntag'
import { OHNE_STAU, stauDaten } from './ereignisse'
import type { Getippt } from './Karte'
import { berechneStau, kamerafahrtFaellig, stufeVon, TAG, type Stau } from './logik'
import type { StauGriff } from './StauSzene'

const MERKER = 'stau-fahrt'
const pause = (ms: number) => new Promise<void>((f) => setTimeout(f, ms))
const gemerkt = () => { try { return localStorage.getItem(MERKER) ?? undefined } catch { return undefined } }
const merken = (tag: string) => { try { localStorage.setItem(MERKER, tag) } catch { /* dann eben morgen wieder */ } }

/** Letzte Lektion, die die Startseite schon gezeigt hat. Kommt eine neue dazu, löst sich der Stau vor den Augen auf. */
let gesehen: number | null = null

/** `fahrt`: Der Jeepney fährt gleich oder gerade zum nächsten Halt */
export function useStau({ bereit, fahrt, onLosfahren }: { bereit: boolean; fahrt: boolean; onLosfahren: () => void }) {
  // Ein Fehler beim Lesen darf die Startseite nicht mitreißen
  const daten = useLiveQuery(() => stauDaten().catch(() => OHNE_STAU))
  const [jetzt, setJetzt] = useState(Date.now)
  const [erledigt, setErledigt] = useState(gesehen)
  const [kaputt, setKaputt] = useState(false)
  const [unterwegs, setUnterwegs] = useState(false)
  const [laeuft, setLaeuft] = useState(false)
  const [weg, setWeg] = useState(false)
  const [karte, setKarte] = useState<Getippt | null>(null)
  const griff = useRef<StauGriff>(null)

  const an = !!daten?.an && !kaputt
  const letzte = useMemo(() => daten?.ereignisse.filter((e) => e.art !== 'wiederholung').reduce<{ zeit: number; art: string }>((m, e) => (e.zeit > m.zeit ? e : m), { zeit: 0, art: '' }), [daten])
  const neueLektion = !!letzte && erledigt !== null && letzte.zeit > erledigt
  const text = useMemo(() => {
    if (!daten || !letzte) return ''
    const vorher = neueLektion ? berechneStau(daten.ereignisse, letzte.zeit - 1) : null
    return JSON.stringify(vorher?.wagen.length ? vorher : berechneStau(daten.ereignisse, Math.max(jetzt, letzte.zeit)))
  }, [daten, letzte, neueLektion, jetzt])
  // Derselbe Stau bleibt dasselbe Objekt, sonst würde die Szene bei jeder Kleinigkeit neu gezeichnet
  const stau = useMemo((): Stau => (text ? JSON.parse(text) : { seed: 0, tage: 0, wagen: [] }), [text])
  /** Die Szene zeigt noch den Stau von vor der Lektion und löst ihn gleich auf */
  const loest = an && neueLektion && !!daten && !!letzte && berechneStau(daten.ereignisse, letzte.zeit - 1).wagen.length > 0
  const erledigen = useCallback(() => {
    gesehen = letzte?.zeit ?? 0
    setErledigt(gesehen)
    setJetzt(Date.now())
  }, [letzte])
  useEffect(() => {
    if (letzte && !loest && gesehen !== letzte.zeit) erledigen()
  }, [letzte, loest, erledigen])

  /* ---------- Nach einer Lektion ---------- */
  const nach = useRef({ fahrt, onLosfahren, erledigen, halt: false })
  useEffect(() => { nach.current = { fahrt, onLosfahren, erledigen, halt: letzte?.art === 'halt' } })
  useEffect(() => {
    if (!loest || !bereit) return
    let vorbei = false
    const schluss = () => {
      if (vorbei) return
      vorbei = true
      window.clearTimeout(notbremse)
      nach.current.erledigen()
      if (nach.current.fahrt) nach.current.onLosfahren()
    }
    // Der Stopp ist geschafft, aber es geht auf einer anderen Linie weiter: Dort gibt es nichts aufzulösen
    if (nach.current.halt && !nach.current.fahrt) return schluss()
    const notbremse = window.setTimeout(() => { griff.current?.ueberspringen(); schluss() }, 16_000)
    void (async () => {
      while (!griff.current?.bereit()) { if (vorbei) return; await pause(80) }
      await pause(900)
      if (vorbei) return
      fertig.current = schluss
      if (nach.current.fahrt) griff.current?.stopp()
      else griff.current?.lektion()
    })().catch(schluss)
    return () => { vorbei = true; window.clearTimeout(notbremse) }
  }, [loest, bereit])
  const fertig = useRef<() => void>(() => {})

  /* ---------- Kamerafahrt, höchstens einmal am Lerntag ---------- */
  const heute = daten?.heute ? [daten.heute, lerntag(jetzt)].reduce((a, b) => (a > b ? a : b)) : ''
  const fahrtTag = !!daten && an && !loest && !fahrt && erledigt !== null && kamerafahrtFaellig({ an: daten.fahrt, laenge: 1, platz: 0, wagen: stau.wagen.length, heute, zuletztGezeigt: gemerkt(), ereignisse: daten.ereignisse }) ? heute : ''
  const gestartet = useRef('')
  useEffect(() => { if (fahrtTag) introEilt() }, [fahrtTag])
  const da = useRef(true)
  useEffect(() => { da.current = true; return () => { da.current = false; buehneSperren(false) } }, [])
  useEffect(() => {
    if (!fahrtTag || !bereit || gestartet.current === fahrtTag) return
    gestartet.current = fahrtTag
    const imIntro = introLaeuftNoch()
    const frei = () => { buehneSperren(false); if (da.current) setUnterwegs(false) }
    if (imIntro) { buehneSperren(true); setUnterwegs(true) }
    void (async () => {
      const bis = performance.now() + 8000
      while (!griff.current?.bereit()) { if (!da.current || performance.now() > bis) return frei(); await pause(50) }
      // Passt der Stau ins Bild, gibt es nichts abzufahren
      if (!griff.current.noetig()) return frei()
      if (imIntro) {
        const vorbereitet = await griff.current.vorbereiten()
        if (!vorbereitet) return frei()
        await pause(40)
        buehneSperren(false)
        nachIntro(() => { if (da.current) { merken(fahrtTag); void griff.current?.fahrt('ruhig').catch(frei) } })
      } else {
        await pause(700)
        // Wer schon etwas anderes tut, wird nicht gestört
        if (!da.current || gescrollt() > 40 || document.querySelector('.blatt, .dialog, .st-karte')) return
        merken(fahrtTag)
        await griff.current?.fahrt('ruhig')
      }
    })().catch(frei)
  }, [fahrtTag, bereit])
  // Bleibt die Fahrt hängen, kommt die Bedienung trotzdem zurück
  useEffect(() => {
    if (!unterwegs) return
    const id = window.setTimeout(() => { griff.current?.ueberspringen(); setUnterwegs(false); setLaeuft(false) }, 20_000)
    const taste = () => griff.current?.abbrechen()
    window.addEventListener('keydown', taste)
    return () => { window.clearTimeout(id); window.removeEventListener('keydown', taste) }
  }, [unterwegs])
  // Auf dem iPhone bleibt die App oft tagelang im Hintergrund offen: Beim Zurückkommen ist der Stau gewachsen
  useEffect(() => {
    const f = () => { if (!document.hidden) setJetzt((alt) => (Date.now() - alt > 600_000 ? Date.now() : alt)) }
    document.addEventListener('visibilitychange', f)
    return () => document.removeEventListener('visibilitychange', f)
  }, [])

  const steht = Math.max(stau.tage, stau.wagen[0]?.w ?? 0)
  const stufe = an && stau.wagen.length ? stufeVon(steht) : 0
  /** Immer dieselben Funktionen, damit die Szene nicht neu gezeichnet wird */
  const [rufe] = useState(() => ({
    onTipp: (t: Getippt) => setKarte(t),
    onFahrt: (ja: boolean) => setUnterwegs(ja),
    onLaeuft: (ja: boolean) => setLaeuft(ja),
    onWeg: (ja: boolean) => setWeg(ja),
    onLektion: () => fertig.current(),
    onLosfahren: () => fertig.current(),
    onFehler: () => { buehneSperren(false); setKaputt(true); setUnterwegs(false); setLaeuft(false); setWeg(false); setKarte(null) },
  }))
  return { da: !!daten, stau, an, derb: !!daten?.derb, ton: !!daten?.ton, griff, loest, unterwegs, laeuft, weg, karte, karteZu: () => setKarte(null), rufe, hinweis: stufe > 0 && !loest && !!letzte ? { tage: (jetzt - letzte.zeit) / TAG } : null, viele: an && stau.wagen.length > 1 }
}
