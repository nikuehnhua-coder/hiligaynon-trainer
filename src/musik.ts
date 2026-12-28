// Musik der Startseite: „Morgens am Kai“ läuft, solange die Straße offen ist; ist die Schaffnerin da, spielt ihr Thema aus „Mangoschatten“.
// Gewechselt wird im Takt über einen kurzen Überleiter. Alles aus fertigen Dateien (scripts/musik/bauen.mjs), hier wird nichts berechnet.
import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect } from 'react'
import { holeEinstellung } from './db'
import { nachIntro } from './intro/buehne'
import { useKeinTon } from './keinTon'
import { audioKontext } from './klang'
import liedDatei from './musik/lied.m4a?url'
import themaDatei from './musik/thema.m4a?url'
import zumLiedDatei from './musik/zum-lied.m4a?url'
import zumThemaDatei from './musik/zum-thema.m4a?url'
import { liedAb, naechsterStrich, STUECKE, ZWEI_SCHLAEGE, type Stueck } from './musikplan'

/** Hintergrund: deutlich leiser als Aussprache und Klänge */
const LAUT = 0.42
const LEISER = 0.12
/** Vor und hinter der Schleife liegt sie noch einmal, weil die komprimierte Datei dort ungenau sein darf (RAND in bauen.mjs) */
const RAND = 0.25
/** Entpackt braucht die Musik so nur halb so viel Speicher; über 12 kHz ist in ihr nichts */
const ABTASTRATE = 24_000
/** Rührt sich so lange niemand, hört sie auf und kommt mit dem nächsten Tipp wieder */
const NIEMAND_DA_MS = 5 * 60_000

const DATEIEN = { lied: liedDatei, thema: themaDatei, 'zum-lied': zumLiedDatei, 'zum-thema': zumThemaDatei }
type Teil = keyof typeof DATEIEN
interface Stimme { art: Stueck; q: AudioBufferSourceNode; weg: GainNode; start: number; stelle: number }

let soll: Stueck | null = null
let introWeg = false
let getippt = false
let niemandDa = false
let c: AudioContext | null = null
let summe: GainNode | null = null
let stimme: Stimme | null = null
let bruecke: { q: AudioBufferSourceNode; start: number } | null = null
/** Hier geht „Morgens am Kai“ weiter, wenn es wiederkommt */
let weiterBei = 0

const fertig = new Map<Teil, AudioBuffer>()
const laedt = new Map<Teil, Promise<void>>()
function laden(t: Teil) {
  let p = laedt.get(t)
  if (!p) {
    p = fetch(DATEIEN[t])
      .then((a) => (a.ok ? a.arrayBuffer() : Promise.reject(new Error(`${t}: ${a.status}`))))
      .then((b) => new OfflineAudioContext(2, 1, ABTASTRATE).decodeAudioData(b))
      .then((b) => void fertig.set(t, b))
    // Offline und noch nie geladen: Dann bleibt es still, beim nächsten Anlass wird es wieder versucht
    p.catch(() => laedt.delete(t))
    laedt.set(t, p)
  }
  return p
}

function ausklingen(ab: number, sanft: number) {
  if (!stimme) return
  const { art, q, weg, start, stelle } = stimme
  stimme = null
  // Kaum angefangen: Dann merkt sich das Lied die Stelle, an der es schon war
  if (art === 'lied' && ab > start) weiterBei = liedAb(stelle + ab - start)
  weg.gain.setTargetAtTime(0, ab, sanft)
  q.stop(ab + sanft * 7)
}
function anfangen(art: Stueck, start: number, einblenden: number) {
  const b = fertig.get(art)!
  const stelle = art === 'lied' ? weiterBei : 0
  const [q, auf, weg] = [c!.createBufferSource(), c!.createGain(), c!.createGain()]
  q.buffer = b
  q.loop = true
  q.loopStart = RAND
  q.loopEnd = RAND + STUECKE[art].dauer
  auf.gain.setValueAtTime(0, start)
  auf.gain.linearRampToValueAtTime(1, start + einblenden)
  q.connect(auf).connect(weg).connect(summe!)
  q.start(start, RAND + stelle)
  stimme = { art, q, weg, start, stelle }
}

/** Bringt das, was klingt, auf das, was klingen soll */
function anpassen() {
  const will = introWeg && !document.hidden && !niemandDa ? soll : null
  document.documentElement.dataset.musik = will ?? ''
  if (!will) {
    if (stimme) ausklingen(c!.currentTime, document.hidden ? 0.03 : 0.2)
    if (bruecke && bruecke.start > (c?.currentTime ?? 0)) bruecke.q.stop()
    bruecke = null
    return
  }
  // Vor dem ersten Tipp darf ein Browser keinen Ton machen
  if (!getippt || stimme?.art === will) return
  if (!c) {
    // Der Stummschalter des iPhones gilt, und Musik aus anderen Apps läuft weiter
    const sitzung = (navigator as { audioSession?: { type: string } }).audioSession
    if (sitzung) sitzung.type = 'ambient'
    c = audioKontext(true)
    if (!c) return
    c.addEventListener('statechange', anpassen)
    summe = c.createGain()
    summe.gain.value = LAUT
    summe.connect(c.destination)
  }
  if (c.state !== 'running') return void audioKontext(true)
  const ueber: Teil = `zum-${will}`
  const fehlt = ([will, ueber] as const).filter((t) => !fertig.has(t))
  if (fehlt.length) {
    void Promise.all(fehlt.map(laden)).then(anpassen, () => {})
    return
  }
  const jetzt = c.currentTime
  if (!stimme) return anfangen(will, jetzt + 0.06, 0.9)
  // Auf dem nächsten halben Takt hinüber. War das andere Lied noch gar nicht dran, geht es von dessen erstem Schlag aus gleich wieder zurück
  const noch = stimme.start > jetzt
  const wann = noch ? stimme.start : naechsterStrich(stimme.start - stimme.stelle, jetzt + 0.05, stimme.art)
  if (bruecke && bruecke.start > jetzt) bruecke.q.stop()
  ausklingen(wann, 0.1)
  const q = c.createBufferSource()
  q.buffer = fertig.get(ueber)!
  q.connect(summe!)
  q.start(wann)
  bruecke = { q, start: wann }
  anfangen(will, wann + ZWEI_SCHLAEGE[will], 0.01)
}

let uhr = 0
function jemandDa() {
  window.clearTimeout(uhr)
  uhr = window.setTimeout(() => { niemandDa = true; anpassen() }, NIEMAND_DA_MS)
  if (niemandDa) { niemandDa = false; anpassen() }
}
function tipp() {
  getippt = true
  jemandDa()
  if (soll && (!stimme || c?.state !== 'running')) anpassen()
}
function gesehen() {
  anpassen()
  // Im Hintergrund soll nichts weiterlaufen, auch kein stiller Ton
  if (document.hidden) window.setTimeout(() => { if (document.hidden && c?.state === 'running') void c.suspend().catch(() => {}) }, 400)
}

let eingerichtet = false
function einrichten() {
  if (eingerichtet) return
  eingerichtet = true
  // iOS lässt Ton nur aus einem fertigen Tipp heraus an, nicht schon beim Aufsetzen des Fingers
  for (const e of ['click', 'touchend', 'keydown']) window.addEventListener(e, tipp, { capture: true, passive: true })
  document.addEventListener('visibilitychange', gesehen)
  nachIntro(() => {
    introWeg = true
    anpassen()
    // Erst wenn die Straße steht, damit der Start nicht langsamer wird
    window.setTimeout(() => { if (soll) void laden('thema').then(() => Promise.all([laden('zum-thema'), laden('zum-lied'), laden('lied')])).catch(() => {}) }, 2500)
  })
}

/** Solange eine Aussprache läuft, tritt die Musik zurück */
export function musikLeiser(ja: boolean) {
  if (c && summe) summe.gain.setTargetAtTime(ja ? LEISER : LAUT, c.currentTime, 0.08)
}

/** In Prüfskripten bleibt sie aus, außer in ihren eigenen (tests/stumm.mjs) */
const abgeschaltet = () => { try { return localStorage.getItem('ohne-musik') === '1' } catch { return false } }

/** Startseite: welches Lied gerade passt, `null` für Stille. Verlässt man die Seite, klingt es aus */
export function useMusik(stueck: Stueck | null) {
  const an = useLiveQuery(() => holeEinstellung('musik', true))
  const ohneTon = useKeinTon()
  const spielt = an && !ohneTon && !abgeschaltet() ? stueck : null
  useEffect(() => {
    if (!spielt) return
    soll = spielt
    einrichten()
    queueMicrotask(anpassen)
    return () => {
      soll = null
      queueMicrotask(anpassen)
    }
  }, [spielt])
}
