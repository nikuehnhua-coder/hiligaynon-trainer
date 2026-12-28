// Spielt die Hörprobe: ein Stück in der Schleife, dazu Wellen und Möwen in ungleichen Abständen. Alles aus fertigen Dateien (scripts/musik/bauen.mjs).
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
