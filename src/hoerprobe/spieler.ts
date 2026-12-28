// Spielt die Hörprobe: ein Stück in der Schleife, dazu Wellen und Möwen in ungleichen Abständen. Alles aus fertigen Dateien (scripts/musik/bauen.mjs).
import { klangDatei } from '../klang'

const ORDNER = `${import.meta.env.BASE_URL}hoerprobe/`
/** Vor und hinter der Schleife liegt sie noch einmal: Die komprimierte Datei darf dort ungenau sein (RAND in scripts/musik/bauen.mjs) */
const RAND = 0.25
export const STUECKE = {
  'kai-meer': { name: 'Alles zusammen', dauer: 110, tempo: 96, text: '„Mit Schwung“ mit Wellen und Möwen, fertig abgemischt.' },
  'kai-schwung': { name: 'Mit Schwung', dauer: 110, tempo: 96, text: 'Fast so flott wie Mangoschatten.' },
  'kai-gemuetlich': { name: 'Gemütlich', dauer: 120, tempo: 88, text: 'Genau dasselbe Stück, nur etwas langsamer, näher am Original.' },
  morgen: { name: 'Das Original', dauer: 68.571, tempo: 84, text: 'Die erste Fassung mit der Kalimba, zum Vergleich.' },
  'kai-a': { name: 'A · Behutsam', dauer: 102.857, tempo: 84, text: 'Weicher angeschlagen.' },
  'kai-b': { name: 'B · Am Strand', dauer: 102.857, tempo: 84, text: 'Geschlagene Ukulele, Gitarre, Rassel.' },
  'kai-c': { name: 'C · Barfuß', dauer: 102.857, tempo: 84, text: 'Mit dem Pfeifen.' },
  mittag: { name: 'Mangoschatten', dauer: 67.2, tempo: 100, text: 'Marimba vorn, der Bass tänzelt, die Ukulele tupft dazwischen. Das munterste der drei.' },
  abend: { name: 'Letzte Fahrt', dauer: 75.789, tempo: 76, text: 'Gitarre im Dreivierteltakt, ohne Schlagwerk. Ruhig, für den Abend.' },
} as const
export type Stueck = keyof typeof STUECKE
/** Fassungen desselben Stücks: Beim Umschalten geht es im selben Takt weiter, auch wenn das Tempo anders ist */
export const KAI: Stueck[] = ['kai-meer', 'kai-schwung', 'kai-gemuetlich', 'morgen']
export const FRUEHER: Stueck[] = ['kai-a', 'kai-b', 'kai-c']
export type Regler = 'musik' | 'wellen' | 'moewen'
/** Alle Klänge der App. Dateiname, wie er heißt, wann er kommt, wie viele Fassungen; `schleife`: läuft, bis man noch einmal tippt */
export interface Klang { datei: string; name: string; wann: string; fassungen?: number; schleife?: number }
const k = (datei: string, name: string, wann: string, fassungen?: number, schleife?: number): Klang => ({ datei, name, wann, fassungen, schleife })
export const KLAENGE: [string, Klang[]][] = [
  ['Lernen', [
    k('beginn', 'Los geht’s', 'Zweimal aufs Blech klopfen, wenn eine Übung beginnt'),
    k('richtig', 'Richtig', 'Steigt, solange du richtig liegst', 5),
    k('fast', 'Fast', 'Kleiner Tippfehler', 2),
    k('falsch', 'Falsch', 'Freundlich, ohne Schimpfen', 3),
    k('paar', 'Paar gefunden', 'Beim Zuordnen, steigt mit jedem Paar', 5),
    k('neu', 'Neues Wort', 'Ganz leise, nur wenn es keine Aussprache gibt', 3),
    k('geschafft', 'Lektion geschafft', 'Mit Fehlern'),
    k('fehlerfrei', 'Fehlerfrei', 'Etwas reicher'),
  ]],
  ['Halte und Linien', [
    k('stempel', 'Stempel', 'Trifft im Heft auf'),
    k('halt', 'Halt geschafft', 'Gleich nach dem Stempel'),
    k('linie', 'Linie geschafft', 'Endstation, der größte Moment'),
    k('boot', 'Boot', 'Nach Guimaras'),
    k('faehre', 'Fähre', 'Nach Bacolod'),
    k('flugzeug', 'Flugzeug', 'Nach Mindanao'),
  ]],
  ['Wiederholen', [
    k('umdrehen', 'Karte umdrehen', 'Sehr leise', 3),
    k('rechts', 'Weiß ich', 'Karte fliegt nach rechts', 3),
    k('links', 'Weiß ich nicht', 'Karte fliegt nach links', 3),
    k('rueckgaengig', 'Rückgängig', 'Karte kommt zurück'),
    k('tagfertig', 'Alles für heute', 'Nichts mehr fällig'),
    k('muenzen', 'Münzen', 'Schaffnerin kommt, Tagesziel oder Serie', 3),
  ]],
  ['Straße und Start', [
    k('klick', 'Einrasten', 'Am Halt nach dem Wischen, kaum zu hören', 3),
    k('hupe', 'Hupe', 'Fahrzeug im Stau antippen'),
    k('stau', 'Stau', 'Bei „Stau ansehen“'),
    k('start', 'Sonnenaufgang', 'Nur wo der Browser beim Öffnen schon Ton erlaubt'),
    k('start-kurz', 'Sonnenaufgang, kurz', 'Bei der ersten Berührung nach dem Öffnen'),
  ]],
  ['Umgebung', [
    k('meer', 'Meer', 'An der Küste', undefined, 12),
    k('welle', 'Welle', 'An der Küste, ab und zu', 4),
    k('moewe', 'Möwe', 'An der Küste, tagsüber', 4),
    k('rohr', 'Wind im Zuckerrohr', 'Auf dem Land', undefined, 14),
    k('vogel', 'Vogel', 'Im Landesinneren, tagsüber', 5),
    k('hahn', 'Hahn', 'Morgens'),
    k('grillen', 'Grillen', 'Nachts', undefined, 12),
    k('gecko', 'Gecko', 'Nachts, selten'),
    k('glocke', 'Kirchenglocke', 'Bei Kirchen, selten'),
    k('wasserfall', 'Wasserfall', 'Mag-aso-Fälle', undefined, 10),
  ]],
]

const zwischen = (a: number, b: number) => a + Math.random() * (b - a)

export function spielerBauen(werte: Record<Regler, number>) {
  const sitzung = (navigator as { audioSession?: { type: string } }).audioSession
  // Hier soll etwas zu hören sein, auch wenn das iPhone stumm gestellt ist. In der App später „ambient“
  if (sitzung) sitzung.type = 'playback'
  const c = new AudioContext()
  const summe = c.createDynamicsCompressor() // fängt nur Spitzen, wenn alles zugleich klingt
  summe.threshold.value = -8
  summe.ratio.value = 6
  summe.connect(c.destination)
  const weg = Object.fromEntries((['musik', 'wellen', 'moewen'] as const).map((r) => {
    const g = c.createGain()
    g.gain.value = werte[r] ** 2
    g.connect(summe)
    return [r, g]
  })) as Record<Regler, GainNode>
  const vorrat = new Map<string, Promise<AudioBuffer>>()
  const holen = (name: string) => {
    let p = vorrat.get(name)
    if (!p) {
      p = fetch(name.startsWith('/') || name.includes(':') ? name : `${ORDNER}${name}.m4a`).then((a) => (a.ok ? a.arrayBuffer() : Promise.reject(new Error(`${name}: ${a.status}`)))).then((b) => c.decodeAudioData(b))
      p.catch(() => vorrat.delete(name))
      vorrat.set(name, p)
    }
    return p
  }
  const geben = (b: AudioBuffer, ziel: AudioNode, { tempo = 1, seite = 0, staerke = 1 } = {}) => {
    const q = c.createBufferSource()
    q.buffer = b
    q.playbackRate.value = tempo
    const g = c.createGain()
    g.gain.value = staerke
    const p = c.createStereoPanner()
    p.pan.value = seite
    q.connect(g).connect(p).connect(ziel)
    q.start()
    return q
  }
  let laeuft: { q: AudioBufferSourceNode; g: GainNode; s: Stueck; beginn: number } | null = null
  let [gewuenscht, natur]: [Stueck | null, number[]] = [null, []]
  let grund: AudioBufferSourceNode | null = null
  const schleife = (b: AudioBuffer, dauer: number, ziel: AudioNode, wann = 0, stelle = 0) => {
    const q = c.createBufferSource()
    q.buffer = b
    q.loop = true
    q.loopStart = RAND
    q.loopEnd = RAND + dauer
    q.connect(ziel)
    q.start(wann, RAND + stelle)
    return q
  }
  const ausklingen = (ab = c.currentTime, sanft = 0.25) => {
    if (!laeuft) return
    const { q, g } = laeuft
    laeuft = null
    g.gain.setTargetAtTime(0, ab, sanft)
    q.stop(ab + sanft * 6)
  }
  const bett = new Map<string, AudioBufferSourceNode>()
  /** Wellen kommen alle 4 bis 11 Sekunden, Möwen selten; Größe, Seite und Höhe wechseln jedes Mal */
  let [letzteWelle, letzteMoewe] = [0, 0]
  const andere = (n: number, alt: number) => { let k = alt; while (k === alt) k = 1 + Math.floor(Math.random() * n); return k }
  const naturAn = async () => {
    if (natur.length) return
    const spaeter = (platz: number, ms: number, f: () => void) => (natur[platz] = window.setTimeout(f, ms))
    const welleKommt = () => {
      letzteWelle = andere(4, letzteWelle)
      void holen(`welle-${letzteWelle}`).then((b) => natur.length && geben(b, weg.wellen, { tempo: zwischen(0.88, 1.1), seite: zwischen(-0.5, 0.5), staerke: zwischen(0.75, 1) }))
      spaeter(0, zwischen(4000, 11000), welleKommt)
    }
    const moeweRuft = () => {
      letzteMoewe = andere(4, letzteMoewe)
      void holen(`moewe-${letzteMoewe}`).then((b) => natur.length && geben(b, weg.moewen, { tempo: zwischen(0.9, 1.08), seite: zwischen(-0.8, 0.8), staerke: zwischen(0.65, 1) }))
      spaeter(1, zwischen(18000, 55000), moeweRuft)
    }
    spaeter(0, 400, welleKommt)
    spaeter(1, zwischen(5000, 9000), moeweRuft)
    const b = await holen('meer')
    if (natur.length && !grund) grund = schleife(b, 12, weg.wellen)
  }
  const naturAus = () => {
    natur.forEach((id) => window.clearTimeout(id))
    natur = []
    grund?.stop()
    grund = null
  }
  return {
    async spielen(s: Stueck) {
      gewuenscht = s
      await c.resume()
      const b = await holen(s)
      if (gewuenscht !== s) return
      const { dauer, tempo } = STUECKE[s]
      const wann = c.currentTime + 0.05
      const g = c.createGain()
      g.connect(weg.musik)
      const verwandt = [...KAI, ...FRUEHER]
      if (laeuft && verwandt.includes(s) && verwandt.includes(laeuft.s)) {
        // Derselbe Takt, kurz überblendet, ohne Pause
        const alt = STUECKE[laeuft.s]
        const stelle = ((((wann - laeuft.beginn) % alt.dauer) * alt.tempo) / tempo) % dauer
        ausklingen(wann, 0.03)
        g.gain.setValueAtTime(0, wann)
        g.gain.setTargetAtTime(1, wann, 0.03)
        laeuft = { q: schleife(b, dauer, g, wann, stelle), g, s, beginn: wann - stelle }
        return
      }
      ausklingen()
      g.gain.setValueAtTime(0, wann)
      g.gain.linearRampToValueAtTime(1, wann + 0.4)
      laeuft = { q: schleife(b, dauer, g, wann), g, s, beginn: wann }
      // Die anderen Fassungen schon holen, damit das Umschalten sofort geht
      if (KAI.includes(s)) for (const k of KAI) void holen(k).catch(() => {})
    },
    /** Wo das Stück gerade ist, in Sekunden */
    stelle: () => (laeuft ? Math.max(0, c.currentTime - laeuft.beginn) % STUECKE[laeuft.s].dauer : null),
    musikAus() {
      gewuenscht = null
      ausklingen()
    },
    async meerAn(an: boolean) {
      if (!an) return naturAus()
      await c.resume()
      await naturAn()
    },
    /** Genau so laut wie in der App. Die Schleifen laufen, bis man noch einmal tippt */
    async klang(k: Klang, fassung: number, an = true) {
      const alt = bett.get(k.datei)
      if (!an) { bett.delete(k.datei); return alt?.stop() }
      await c.resume()
      const b = await holen(klangDatei(k.fassungen ? `${k.datei}-${fassung}` : k.datei))
      if (k.schleife) bett.set(k.datei, schleife(b, k.schleife, summe))
      else geben(b, summe)
    },
    regeln(r: Regler, wert: number) {
      weg[r].gain.setTargetAtTime(wert ** 2, c.currentTime, 0.05)
    },
    schluss() {
      naturAus()
      void c.close()
    },
  }
}
