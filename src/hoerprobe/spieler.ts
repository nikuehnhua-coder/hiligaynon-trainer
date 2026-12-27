// Spielt die Hörprobe: ein Stück in der Schleife, dazu Wellen und Möwen in ungleichen Abständen. Alles aus fertigen Dateien (scripts/musik/bauen.mjs).
const ORDNER = `${import.meta.env.BASE_URL}hoerprobe/`
/** Vor und hinter der Schleife liegt sie noch einmal: Die komprimierte Datei darf dort ungenau sein (RAND in scripts/musik/bauen.mjs) */
const RAND = 0.25
export const STUECKE = {
  morgen: { name: 'Morgens am Kai', dauer: 68.571, text: 'Gezupfte Ukulele, darüber eine Kalimba. Sonnig und gemächlich.' },
  mittag: { name: 'Mangoschatten', dauer: 67.2, text: 'Marimba vorn, der Bass tänzelt, die Ukulele tupft dazwischen. Das munterste der drei.' },
  abend: { name: 'Letzte Fahrt', dauer: 75.789, text: 'Gitarre im Dreivierteltakt, ohne Schlagwerk. Ruhig, für den Abend.' },
} as const
export type Stueck = keyof typeof STUECKE
export type Regler = 'musik' | 'wellen' | 'moewen'
export const KLAENGE = { richtig: 'Richtig', falsch: 'Falsch', geschafft: 'Lektion geschafft', halt: 'Halt erreicht' } as const
export type Klang = keyof typeof KLAENGE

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
      p = fetch(`${ORDNER}${name}.m4a`).then((a) => (a.ok ? a.arrayBuffer() : Promise.reject(new Error(`${name}: ${a.status}`)))).then((b) => c.decodeAudioData(b))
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
  let laeuft: { q: AudioBufferSourceNode; g: GainNode } | null = null
  let [gewuenscht, natur]: [Stueck | null, number[]] = [null, []]
  let grund: AudioBufferSourceNode | null = null
  const schleife = (b: AudioBuffer, dauer: number, ziel: AudioNode) => {
    const q = c.createBufferSource()
    q.buffer = b
    q.loop = true
    q.loopStart = RAND
    q.loopEnd = RAND + dauer
    q.connect(ziel)
    q.start(0, RAND)
    return q
  }
  const ausklingen = () => {
    if (!laeuft) return
    const { q, g } = laeuft
    laeuft = null
    g.gain.setTargetAtTime(0, c.currentTime, 0.25)
    q.stop(c.currentTime + 1.5)
  }
  /** Wellen kommen alle 5 bis 14 Sekunden, Möwen selten; Größe, Seite und Höhe wechseln jedes Mal */
  let [letzteWelle, letzteMoewe] = [0, 0]
  const andere = (n: number, alt: number) => { let k = alt; while (k === alt) k = 1 + Math.floor(Math.random() * n); return k }
  const naturAn = async () => {
    if (natur.length) return
    const spaeter = (platz: number, ms: number, f: () => void) => (natur[platz] = window.setTimeout(f, ms))
    const welleKommt = () => {
      letzteWelle = andere(4, letzteWelle)
      void holen(`welle-${letzteWelle}`).then((b) => natur.length && geben(b, weg.wellen, { tempo: zwischen(0.88, 1.1), seite: zwischen(-0.5, 0.5), staerke: zwischen(0.55, 1) }))
      spaeter(0, zwischen(5000, 14000), welleKommt)
    }
    const moeweRuft = () => {
      letzteMoewe = andere(4, letzteMoewe)
      void holen(`moewe-${letzteMoewe}`).then((b) => natur.length && geben(b, weg.moewen, { tempo: zwischen(0.9, 1.08), seite: zwischen(-0.8, 0.8), staerke: zwischen(0.3, 0.8) }))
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
      ausklingen()
      const g = c.createGain()
      g.gain.setValueAtTime(0, c.currentTime)
      g.gain.linearRampToValueAtTime(1, c.currentTime + 0.4)
      g.connect(weg.musik)
      laeuft = { q: schleife(b, STUECKE[s].dauer, g), g }
    },
    musikAus() {
      gewuenscht = null
      ausklingen()
    },
    async meerAn(an: boolean) {
      if (!an) return naturAus()
      await c.resume()
      await naturAn()
    },
    async klang(k: Klang) {
      await c.resume()
      geben(await holen(k), summe, { staerke: 0.8 })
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
