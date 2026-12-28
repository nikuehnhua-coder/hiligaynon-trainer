// Was man am Halt sehr leise im Hintergrund hört: Meer und Möwen, Vögel und Wind im Zuckerrohr, nachts Grillen und Gecko, Hahn am Morgen, Kirchenglocke.
// Alles fertige Dateien (scripts/musik/app.mjs, natur.mjs), Schalter „Umgebung“. Beim Wechsel des Halts wird weich überblendet.
import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect } from 'react'
import { holeEinstellung } from './db'
import { abgeschaltet, darfKlingen, getippt, zuhoeren } from './hoerzeit'
import { useKeinTon } from './keinTon'
import { audioKontext, beiVorrang, klangLaden } from './klang'
import type { Zone } from './strasse/strassenzug'

/** Orte, an denen wirklich eine Kirche das Wahrzeichen ist */
const KIRCHEN = new Set(['Jaro', 'Molo', 'Arevalo', 'Pavia', 'Santa Barbara', 'Cabatuan', 'Tigbauan', 'Guimbal', 'Miag-ao', 'Mambusao', 'Roxas City', 'Pan-ay', 'Anilao', 'Banate', 'Barotac Viejo'])
const WASSERFALL = 'Kabankalan'
/** Vor und hinter der Schleife liegt sie noch einmal (RAND in bauen.mjs) */
const RAND = 0.25
const DAUER = { meer: 12, rohr: 14, grillen: 12, wasserfall: 10 } as const
type Bett = keyof typeof DAUER

export interface Stimmung {
  /** Dauernd zu hören, mit Lautstärke */
  betten: Partial<Record<Bett, number>>
  /** Ab und zu: Name, wie viele Fassungen, Abstand in Sekunden von–bis, Lautstärke */
  ruft: [name: string, fassungen: number, von: number, bis: number, laut: number][]
}
export function stimmungAm(ort: string, szene: { zone: Zone; kueste: boolean; ufer: string | null }, stunde: number): Stimmung {
  const nacht = stunde >= 19 || stunde < 4.8
  const stadt = szene.zone === 'stadt'
  const meer = szene.kueste && szene.ufer !== 'fluss'
  const s: Stimmung = { betten: {}, ruft: [] }
  if (meer) {
    s.betten.meer = 1
    s.ruft.push(['welle', 4, 7, 16, 0.9])
    if (!nacht) s.ruft.push(['moewe', 4, 25, 70, 0.8])
  }
  if (ort === WASSERFALL) s.betten.wasserfall = 1
  if (nacht) {
    s.betten.grillen = stadt ? 0.45 : meer ? 0.7 : 1
    if (!stadt) s.ruft.push(['gecko', 1, 45, 130, 1])
    return s
  }
  if (!meer) {
    if (szene.zone === 'provinz') s.betten.rohr = 1
    s.ruft.push(stadt ? ['vogel', 5, 18, 50, 0.6] : ['vogel', 5, 6, 20, 1])
  }
  if (stunde < 8.5) s.ruft.push(['hahn', 1, 30, 90, stadt ? 0.6 : 1])
  if (KIRCHEN.has(ort)) s.ruft.push(['glocke', 1, 80, 220, 1])
  return s
}

/** Tritt zurück, solange gesprochen wird oder ein Jingle spielt */
const LEISER = 0.25
let soll: Stimmung | null = null
let c: AudioContext | null = null
let summe: GainNode | null = null
let leise = false
const laeuft = new Map<Bett, { q: AudioBufferSourceNode; g: GainNode; laut: number }>()
let uhren: number[] = []
let rufend: Stimmung | null = null
const zwischen = (a: number, b: number) => a + Math.random() * (b - a)

function rufe(s: Stimmung | null) {
  if (rufend === s) return
  rufend = s
  uhren.forEach((u) => window.clearTimeout(u))
  uhren = []
  s?.ruft.forEach(([name, n, von, bis, laut], platz) => {
    const planen = (sek: number) => { uhren[platz] = window.setTimeout(kommen, sek * 1000) }
    const kommen = () => {
      planen(zwischen(von, bis))
      const nr = 1 + Math.floor(Math.random() * n)
      void klangLaden(n > 1 ? `${name}-${nr}` : name).then((b) => {
        if (!b || rufend !== s || c?.state !== 'running' || !summe) return
        const [q, g, p] = [c.createBufferSource(), c.createGain(), c.createStereoPanner()]
        q.buffer = b
        q.playbackRate.value = zwischen(0.94, 1.06)
        g.gain.value = laut * zwischen(0.6, 1)
        p.pan.value = zwischen(-0.7, 0.7)
        q.connect(g).connect(p).connect(summe)
        q.start()
      })
    }
    // Nicht alles gleich bei der Ankunft
    planen(zwischen(Math.min(4, von), von))
  })
}
function anpassen() {
  const will = darfKlingen() && getippt() ? soll : null
  if (!will) {
    rufe(null)
    for (const [art, b] of laeuft) weg(art, b, document.hidden ? 0.03 : 0.3)
    return
  }
  if (!c) {
    c = audioKontext(true)
    if (!c) return
    c.addEventListener('statechange', anpassen)
    summe = c.createGain()
    summe.gain.value = leise ? LEISER : 1
    summe.connect(c.destination)
  }
  if (c.state !== 'running') return void audioKontext(true)
  if (rufend === will) return
  rufe(will)
  for (const [art, b] of laeuft) if (!(art in will.betten)) weg(art, b, 0.7)
  for (const [name, laut] of Object.entries(will.betten)) {
    const art = name as Bett
    const da = laeuft.get(art)
    if (da) {
      if (da.laut !== laut) da.g.gain.setTargetAtTime((da.laut = laut), c.currentTime, 0.7)
      continue
    }
    void klangLaden(art).then((b) => {
      if (!b || !c || !summe || rufend !== will || laeuft.has(art)) return
      const [q, g] = [c.createBufferSource(), c.createGain()]
      q.buffer = b
      q.loop = true
      q.loopStart = RAND
      q.loopEnd = RAND + DAUER[art]
      g.gain.setValueAtTime(0, c.currentTime)
      g.gain.setTargetAtTime(laut, c.currentTime, 0.9)
      q.connect(g).connect(summe)
      q.start(0, RAND + Math.random() * (DAUER[art] - 1))
      performance.mark(`umgebung ${art}`)
      laeuft.set(art, { q, g, laut })
    })
  }
}
function weg(art: Bett, { q, g }: { q: AudioBufferSourceNode; g: GainNode }, sanft: number) {
  laeuft.delete(art)
  g.gain.setTargetAtTime(0, c!.currentTime, sanft)
  q.stop(c!.currentTime + sanft * 7)
}

let eingerichtet = false
function einrichten() {
  if (eingerichtet) return
  eingerichtet = true
  zuhoeren(anpassen)
  beiVorrang((ja) => {
    leise = ja
    if (c && summe) summe.gain.setTargetAtTime(ja ? LEISER : 1, c.currentTime, 0.12)
  })
}

/** Straße: was am Halt zu hören ist, `null` für Stille. Verlässt man die Seite, klingt es aus */
export function useUmgebung(stimmung: Stimmung | null) {
  const an = useLiveQuery(() => holeEinstellung('umgebung', true))
  const ohneTon = useKeinTon()
  const spielt = an && !ohneTon && !abgeschaltet() ? stimmung : null
  // Nur wenn sich wirklich etwas ändert: Zwei Orte am Meer klingen gleich weiter
  const kennung = spielt && JSON.stringify(spielt)
  useEffect(() => {
    if (!kennung) return
    soll = JSON.parse(kennung) as Stimmung
    einrichten()
    queueMicrotask(anpassen)
    return () => {
      soll = null
      queueMicrotask(anpassen)
    }
  }, [kennung])
}
