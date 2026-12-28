// Alle Klänge der App: kleine fertige Dateien (scripts/musik/app.mjs, gebaut mit scripts/musik/bauen.mjs), passend zu „Morgens am Kai“.
// Regeln: Aussprache geht vor, nie zwei Jingles zugleich, bei Jingles tritt die Musik zurück. Fehlt eine Datei noch, bleibt es still: Kein Klang hält einen Tipp auf.
import { holeEinstellung } from './db'
import { keinTon } from './keinTon'

const DATEIEN = Object.fromEntries(Object.entries(import.meta.glob<string>('./klaenge/*.m4a', { query: '?url', import: 'default', eager: true })).map(([pfad, url]) => [pfad.slice(10, -4), url]))
/** Adresse einer Klangdatei, für die Hörseite */
export const klangDatei = (name: string) => DATEIEN[name]
/** Wie viele Fassungen es gibt; ohne Zahl nur eine */
const FASSUNGEN = { richtig: 5, fast: 2, falsch: 3, paar: 5, neu: 3, links: 3, rechts: 3, umdrehen: 3, muenzen: 3, klick: 3 } as const
export type Klangname = keyof typeof FASSUNGEN | 'beginn' | 'geschafft' | 'fehlerfrei' | 'stempel' | 'halt' | 'linie' | 'boot' | 'faehre' | 'flugzeug' | 'rueckgaengig' | 'tagfertig' | 'hupe' | 'stau' | 'start' | 'start-kurz'
/** Längere Melodien: nie zwei zugleich, und die Musik tritt so lange zurück */
const JINGLES = new Set<Klangname>(['geschafft', 'fehlerfrei', 'halt', 'linie', 'tagfertig', 'start', 'start-kurz'])

let ctx: AudioContext | null = null
let an = true
holeEinstellung('toene', true).then((w) => (an = w)).catch(() => {})

export const toeneAn = () => an
export function toeneSetzen(wert: boolean) {
  an = wert
}
/** Prüfseite und Einsprechen: völlige Ruhe, nur ihre eigenen Aufnahmen sind zu hören */
const ruhe = typeof location !== 'undefined' && new URLSearchParams(location.search).has('review')

/** Gemeinsamer Audio-Kontext; `immer` auch bei ausgeschalteten Tönen (z. B. Aussprache auf Knopfdruck). */
export function audioKontext(immer = false, wecken = true): AudioContext | null {
  if (!an && !immer) return null
  if (!wecken) return ctx?.state === 'running' ? ctx : null
  try {
    if (!ctx) {
      // Der Stummschalter des iPhones gilt, und Musik aus anderen Apps läuft weiter
      // (nicht auf der Prüfseite: Dort wird aufgenommen)
      const sitzung = (navigator as { audioSession?: { type: string } }).audioSession
      if (sitzung && !ruhe) sitzung.type = 'ambient'
      ctx = new AudioContext()
    }
    // iOS hält den Ton nach Anrufen oder App-Wechsel an („interrupted“, sonst „suspended“)
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
    return ctx
  } catch {
    return null
  }
}

/* ---------- Dateien ---------- */
const fertig = new Map<string, AudioBuffer>()
const laedt = new Map<string, Promise<AudioBuffer | null>>()
/** Entpackt bei halber Abtastrate braucht ein Klang nur halb so viel Speicher; über 12 kHz ist in ihnen nichts */
export function klangLaden(datei: string): Promise<AudioBuffer | null> {
  const da = laedt.get(datei)
  if (da) return da
  const url = DATEIEN[datei]
  const p = !url || typeof OfflineAudioContext === 'undefined'
    ? Promise.resolve(null)
    : fetch(url).then((a) => (a.ok ? a.arrayBuffer() : Promise.reject(new Error(datei)))).then((b) => new OfflineAudioContext(2, 1, 24_000).decodeAudioData(b)).then((b) => { fertig.set(datei, b); return b })
  const sicher = p.catch(() => { laedt.delete(datei); return null }) // offline: beim nächsten Mal wieder versuchen
  laedt.set(datei, sicher)
  return sicher
}
const alleVon = (name: Klangname) => (name in FASSUNGEN ? Array.from({ length: FASSUNGEN[name as keyof typeof FASSUNGEN] }, (_, i) => `${name}-${i + 1}`) : [name])
/** Im Hintergrund holen, einen nach dem anderen, damit nichts anderes warten muss */
export async function klaengeVorladen(namen: Klangname[]) {
  if (!an) return
  for (const n of namen) for (const d of alleVon(n)) await klangLaden(d)
}
/** Alles einmal in den Offline-Speicher holen, ohne es zu entpacken. Einmal je Fassung, lange nach dem Start */
export async function klaengeSichern() {
  const [stand, MERKER] = [Object.values(DATEIEN).join(), 'klaenge-da']
  try {
    if (!navigator.serviceWorker?.controller || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData || localStorage.getItem(MERKER) === stand) return
    for (const url of Object.values(DATEIEN)) if (!(await fetch(url)).ok) return
    localStorage.setItem(MERKER, stand)
  } catch { /* offline: beim nächsten Öffnen */ }
}
/** Was in einer Übung gebraucht wird, das Häufigste zuerst */
export const ZUM_LERNEN: Klangname[] = ['beginn', 'richtig', 'falsch', 'fast', 'paar', 'neu', 'geschafft', 'fehlerfrei']
export const ZUM_WISCHEN: Klangname[] = ['umdrehen', 'rechts', 'links', 'rueckgaengig', 'tagfertig']

/* ---------- Wer tritt für wen zurück ---------- */
type Grund = 'aussprache' | 'jingle'
const gruende = new Set<Grund>()
const horcher = new Set<(leise: boolean) => void>()
/** Musik und Umgebung hören hier zu (musik.ts, umgebung.ts) */
export const beiVorrang = (f: (leise: boolean) => void) => { horcher.add(f) }
export function vorrang(grund: Grund, ja: boolean) {
  const vorher = gruende.size > 0
  if (ja) gruende.add(grund)
  else gruende.delete(grund)
  if (gruende.size > 0 !== vorher) for (const f of horcher) f(gruende.size > 0)
  if (grund !== 'aussprache' || !ja) return
  jingleAus()
  // Was gerade noch klingt, darf leise zu Ende klingen
  for (const g of klingen) g.gain.setTargetAtTime(g.gain.value * 0.3, g.context.currentTime + 0.12, 0.08)
}

/** Kurze Klänge, die gerade zu hören sind */
const klingen = new Set<GainNode>()
let jingle: { q: AudioBufferSourceNode; g: GainNode } | null = null
let jingleUhr = 0
function jingleAus(sanft = 0.06) {
  if (!jingle || !ctx) return
  jingle.g.gain.setTargetAtTime(0, ctx.currentTime, sanft)
  jingle.q.stop(ctx.currentTime + sanft * 7)
  jingle = null
  window.clearTimeout(jingleUhr)
  vorrang('jingle', false)
}

let zuletzt = ''
const waehlen = (name: Klangname, stufe?: number) => {
  const l = alleVon(name)
  if (stufe !== undefined) return l[Math.min(l.length - 1, stufe)]
  const rest = l.length > 1 ? l.filter((d) => d !== zuletzt) : l
  return (zuletzt = rest[Math.floor(Math.random() * rest.length)])
}
interface Wie {
  stufe?: number
  laut?: number
  /** Noch nicht geladen: höchstens so viele ms zu spät, sonst bleibt es diesmal still */
  warten?: number
  /** 0,6 = tiefer und langsamer */
  tempo?: number
  /** Schon so viele Sekunden vorbei */
  ab?: number
  /** Der Browser lässt ihn auch ohne Tipp zu (startklang.ts) */
  ohneTipp?: boolean
}
/** Spielt einen Klang und gibt zurück, wie man ihn vorzeitig ausblendet */
export function spielen(name: Klangname, wie: Wie = {}): (() => void) | undefined {
  if (!an || ruhe || keinTon() || document.hidden) return
  // Vor dem ersten Tipp erlaubt der Browser keinen Ton. Dann auch nicht verspätet nachholen
  if (!wie.ohneTipp && navigator.userActivation?.hasBeenActive === false) return
  const { stufe, laut = 1, warten = 0, tempo = 1, ab = 0 } = wie
  const datei = waehlen(name, stufe)
  const c = audioKontext()
  if (!c) return
  const b = fertig.get(datei)
  if (!b) {
    const seit = performance.now()
    void klangLaden(datei).then((x) => { if (x && performance.now() - seit < warten) spielen(name, { ...wie, warten: 0 }) })
    return
  }
  const istJingle = JINGLES.has(name)
  if (istJingle && gruende.has('aussprache')) return
  const [q, g] = [c.createBufferSource(), c.createGain()]
  q.buffer = b
  q.playbackRate.value = tempo
  g.gain.value = laut
  q.connect(g).connect(c.destination)
  if (istJingle) {
    jingleAus()
    const meiner = (jingle = { q, g })
    vorrang('jingle', true)
    // Musik kommt schon zurück, während der letzte Ton ausklingt
    jingleUhr = window.setTimeout(() => { if (jingle === meiner) { jingle = null; vorrang('jingle', false) } }, Math.max(0, b.duration - ab - 0.7) * 1000)
  }
  if (!istJingle) {
    klingen.add(g)
    q.onended = () => klingen.delete(g)
  }
  q.start(0, ab)
  performance.mark(`klang ${datei}`) // zum Nachprüfen, was ausgelöst wurde
  return () => {
    if (jingle?.q === q) return jingleAus(0.12)
    g.gain.setTargetAtTime(0, c.currentTime, 0.12)
    q.stop(c.currentTime + 0.9)
  }
}
/** Mehrere nacheinander, z. B. Stempel und dann das Jingle. Gibt zurück, wie man die ausstehenden absagt */
export function folge(...teile: [ms: number, name: Klangname, wie?: Wie][]) {
  const uhren = teile.map(([ms, name, wie]) => window.setTimeout(() => spielen(name, { warten: 300, ...wie }), ms))
  return () => uhren.forEach((u) => window.clearTimeout(u))
}
/** Länge in ms, solange der Klang geladen ist */
export const klangDauer = (name: Klangname) => (fertig.get(alleVon(name)[0])?.duration ?? 3) * 1000

/** Mehrere richtige hintereinander steigen in der Tonhöhe, nach einem Fehler geht es wieder unten los */
let serie = 0
const lernen = { warten: 150 }
export const klang = {
  /** Eine Übung beginnt: zweimal aufs Blech klopfen */
  beginn() {
    serie = 0
    jingleAus()
    spielen('beginn', { warten: 300 })
    void klaengeVorladen(ZUM_LERNEN)
  },
  neu: () => { spielen('neu') },
  richtig: () => { spielen('richtig', { stufe: Math.min(4, serie++), ...lernen }) },
  fast: () => { spielen('fast', lernen) },
  falsch() { serie = 0; spielen('falsch', lernen) },
  paar: (nr = 0) => { spielen('paar', { stufe: nr % 5 }) },
  geschafft(fehlerfrei = false) { serie = 0; spielen(fehlerfrei ? 'fehlerfrei' : 'geschafft', { warten: 400 }) },
}

/** Diesel-Motor des Jeepneys: tuckernder Grundton, Anlasser, Gas geben, Hupe, Bremsen. */
export function motor() {
  if (ruhe || keinTon()) return null
  const c = audioKontext()
  if (!c) return null
  const jetzt = () => c.currentTime

  // Alles durch denselben weichen Filter: warm wie die übrigen Klänge, ohne harte Obertöne
  const warm = c.createBiquadFilter()
  warm.type = 'lowpass'
  warm.frequency.value = 1500
  warm.Q.value = 0.4
  warm.connect(c.destination)
  const aus = c.createGain()
  aus.gain.value = 0
  aus.connect(warm)
  const filter = c.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 320
  filter.Q.value = 1.4
  filter.connect(aus)

  // Tuckern: der Motorklang wird im Takt der Zylinder lauter und leiser
  const takt = c.createGain()
  takt.gain.value = 0.55
  takt.connect(filter)
  const lfo = c.createOscillator()
  lfo.type = 'triangle'
  lfo.frequency.value = 9
  const lfoStaerke = c.createGain()
  lfoStaerke.gain.value = 0.45
  lfo.connect(lfoStaerke).connect(takt.gain)

  const grund = c.createOscillator()
  grund.type = 'sawtooth'
  grund.frequency.value = 36
  grund.connect(takt)
  const unter = c.createOscillator()
  unter.type = 'square'
  unter.frequency.value = 18
  const unterLeise = c.createGain()
  unterLeise.gain.value = 0.3
  unter.connect(unterLeise).connect(takt)

  // Klappern: gefiltertes Rauschen
  const puffer = c.createBuffer(1, c.sampleRate, c.sampleRate)
  const daten = puffer.getChannelData(0)
  for (let i = 0; i < daten.length; i++) daten[i] = Math.random() * 2 - 1
  const rauschen = c.createBufferSource()
  rauschen.buffer = puffer
  rauschen.loop = true
  const band = c.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.value = 700
  band.Q.value = 1.2
  const rauschLeise = c.createGain()
  rauschLeise.gain.value = 0.07
  rauschen.connect(band).connect(rauschLeise).connect(takt)

  const quellen = [lfo, grund, unter, rauschen]
  quellen.forEach((q) => q.start())

  // Drehzahl ändern: Tonhöhe, Takt und Helligkeit zusammen
  const drehzahl = (anteil: number, nach: number) => {
    const t = jetzt() + nach
    grund.frequency.linearRampToValueAtTime(36 + anteil * 34, t)
    unter.frequency.linearRampToValueAtTime(18 + anteil * 17, t)
    lfo.frequency.linearRampToValueAtTime(9 + anteil * 10, t)
    filter.frequency.linearRampToValueAtTime(320 + anteil * 700, t)
  }
  const halten = () => {
    const t = jetzt()
    for (const p of [grund.frequency, unter.frequency, lfo.frequency, filter.frequency, aus.gain])
      p.setValueAtTime(p.value, t)
  }

  return {
    anlassen() {
      const t = jetzt()
      // Anlasser: schnelles Orgeln
      const anl = c.createOscillator()
      anl.type = 'triangle'
      anl.frequency.setValueAtTime(90, t)
      anl.frequency.linearRampToValueAtTime(140, t + 0.6)
      const anlTakt = c.createGain()
      anlTakt.gain.value = 0
      const anlLfo = c.createOscillator()
      anlLfo.frequency.value = 22
      const anlLfoG = c.createGain()
      anlLfoG.gain.value = 0.05
      anlLfo.connect(anlLfoG).connect(anlTakt.gain)
      anlTakt.gain.setValueAtTime(0.05, t)
      anlTakt.gain.linearRampToValueAtTime(0, t + 0.65)
      const anlFilter = c.createBiquadFilter()
      anlFilter.type = 'lowpass'
      anlFilter.frequency.value = 900
      anl.connect(anlTakt).connect(anlFilter).connect(warm)
      ;[anl, anlLfo].forEach((q) => {
        q.start(t)
        q.stop(t + 0.7)
      })
      // Motor springt an, heult kurz auf und fällt in den Leerlauf
      aus.gain.setValueAtTime(0, t + 0.5)
      aus.gain.linearRampToValueAtTime(0.2, t + 0.65)
      grund.frequency.setValueAtTime(36, t + 0.5)
      drehzahl(0.7, 0.9)
      drehzahl(0.05, 1.5)
    },
    fahren(sekunden: number) {
      halten()
      drehzahl(0.55, sekunden * 0.35)
      drehzahl(0.65, sekunden * 0.6)
      drehzahl(0.15, sekunden)
    },
    hupe: () => { spielen('hupe', { laut: 0.8 }) },
    bremsen() {
      halten()
      drehzahl(0, 0.4)
      // Zischen der Bremse
      const t = jetzt()
      const zisch = c.createBufferSource()
      zisch.buffer = puffer
      const hoch = c.createBiquadFilter()
      hoch.type = 'bandpass'
      hoch.frequency.value = 1900
      hoch.Q.value = 0.7
      const g = c.createGain()
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(0.05, t + 0.05)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5)
      zisch.connect(hoch).connect(g).connect(warm)
      zisch.start(t)
      zisch.stop(t + 0.55)
    },
    stopp() {
      halten()
      const t = jetzt()
      aus.gain.linearRampToValueAtTime(0, t + 0.6)
      quellen.forEach((q) => q.stop(t + 0.7))
    },
  }
}
