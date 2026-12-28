// Zeichnet die Straße neben dem gezeigten Halt in kleinen Portionen, wenn gerade nichts passiert, und räumt weit Entferntes wieder weg.
// So sind beide Nachbarhalte fertig, bevor man sie braucht, und das Telefon hält nie die ganze Linie im Speicher.
import { startTransition, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { nachIntro } from '../../intro/buehne'
import { melden } from './messung'

export const leerlauf = (f: () => void, spaetestens = 1200) => {
  if (typeof requestIdleCallback === 'function') { const id = requestIdleCallback(f, { timeout: spaetestens }); return () => cancelIdleCallback(id) }
  const id = setTimeout(f, 60)
  return () => clearTimeout(id)
}

/* ---------- Arbeit, die warten darf (Lampenlicht der Zellen) ---------- */
const schlange: Iterator<void>[] = []
let laeuft = false
const abarbeiten = () => {
  const bis = performance.now() + 6
  while (schlange.length && performance.now() < bis) if (schlange[0].next().done) schlange.shift()
  laeuft = schlange.length > 0
  if (laeuft) leerlauf(abarbeiten, 120)
}
/** Schritt für Schritt erledigen, höchstens 6 ms am Stück */
export function nachUndNach(arbeit: Iterator<void>) {
  schlange.push(arbeit)
  if (!laeuft) { laeuft = true; leerlauf(abarbeiten, 120) }
}

/* ---------- Gezeichneter Bereich ---------- */
export type Bereich = [number, number]
/** Portion in Halten: klein genug, dass eine davon nie auffällt */
const PORTION = 0.25
/** So weit darf beim schnellen Blättern Gezeichnetes hinter der Kamera liegen bleiben */
const BEHALTEN = 2.5

/** `ort`: gezeigter Halt; `links`/`letzter`: Enden der Straße in Halten. Gibt den gezeichneten Bereich zurück und wie man ihn wachsen lässt. */
export function useBereich({ ort, links, letzter, an }: { ort: number; links: () => number; letzter: number; an: boolean }) {
  const [bereich, setBereich] = useState<Bereich>([ort, ort])
  /** wirklich im Bild (nicht nur angefordert) */
  const steht = useRef<Bereich>(bereich)
  const wunsch = useRef<Bereich | null>(null)
  const [q] = useState(() => ({ ab: () => {}, eilig: null as Bereich | null, kamera: () => ort, haelt: false, wischt: false as boolean | 'langsam', gestoppt: false, raeumt: false, /** Bestellt, aber noch nicht im Bild: Bei vollem Rechner dauert das bis zu einer Sekunde */ bestellt: [] as Bereich[], /** Der Halt und seine beiden Nachbarn, dazu immer die Stelle der Kamera */ umgebung: (i: number): Bereich => [i, i] }))
  q.umgebung = (i) => [Math.max(links(), Math.min(i - 1, q.kamera() - 0.6)), Math.min(letzter, Math.max(i + 1, q.kamera() + 0.6))]
  useLayoutEffect(() => {
    steht.current = bereich
    const da = q.bestellt.indexOf(bereich)
    if (da >= 0) q.bestellt.splice(0, da + 1)
    if (!q.bestellt.length) melden('zeichnen', false)
  })

  const [werkzeug] = useState(() => {
    const bestelle = (neu: Bereich) => { q.bestellt.push(neu); melden('zeichnen', true); startTransition(() => setBereich(neu)) }
    const weiter = () => {
      q.ab()
      const [w, [a, b]] = [wunsch.current, steht.current]
      if (!w || q.gestoppt) return
      const tun = (neu: Bereich, eilt: boolean) => {
        q.raeumt = false
        const los = () => bestelle(neu)
        if (eilt) { const id = requestAnimationFrame(los); q.ab = () => cancelAnimationFrame(id) } else q.ab = leerlauf(los)
      }
      // Liegt der Wunsch ganz woanders, wird nicht die ganze Strecke dazwischen gezeichnet
      const e = q.eilig
      // Während Finger oder Schwung die Straße bewegen, wird nur gezeichnet, was die Kamera gleich braucht
      if (q.wischt === true && (!e || (a <= e[0] + 0.001 && b >= e[1] - 0.001))) return
      if (w[0] > b || w[1] < a) return tun(w, !!e)
      const k = q.kamera()
      const [fehltL, fehltR] = [a - w[0], w[1] - b]
      if (fehltL > 0.001 || fehltR > 0.001) {
        const nachRechts = fehltR > 0.001 && (fehltL <= 0.001 || b - k <= k - a)
        const [na, nb] = nachRechts ? [a, Math.min(w[1], b + PORTION)] : [Math.max(w[0], a - PORTION), b]
        return tun([Math.max(na, Math.min(w[0], k - BEHALTEN)), Math.min(nb, Math.max(w[1], k + BEHALTEN))], !!e && (nachRechts ? b < e[1] - 0.001 : a > e[0] + 0.001))
      }
      if (q.haelt || q.wischt || (a >= w[0] - 0.001 && b <= w[1] + 0.001)) return
      // Aufräumen hat Zeit: Wer gerade blättert, kommt vielleicht gleich zurück
      const id = setTimeout(() => { q.raeumt = true; q.ab = leerlauf(() => bestelle(a < w[0] - 0.001 ? [Math.min(w[0], a + PORTION), b] : [a, Math.max(w[1], b - PORTION)])) }, q.raeumt ? 40 : 900)
      q.ab = () => clearTimeout(id)
    }
    return {
      steht,
      weiter,
      setze(neu: Bereich | ((alt: Bereich) => Bereich)) { q.bestellt = []; setBereich(neu) },
      /** Hier darf die Kamera hin: jetzt gezeichnet und auch noch, wenn alles Bestellte da ist. Sonst räumt eine verspätete Bestellung weg, was man gerade sieht */
      sicher: () => q.bestellt.reduce<Bereich>(([a, b], [c, d]) => [Math.max(a, c), Math.min(b, d)], steht.current),
      /** Diesen Bereich bald zeichnen; `eilig`: diesen Teil jetzt gleich, denn die Kamera ist dorthin unterwegs. Den Rest in freien Augenblicken */
      wuensche(w: Bereich, eilig: Bereich | null = null) { wunsch.current = w; q.eilig = eilig; q.raeumt = false; weiter() },
      /** Die Kamerafahrt am Stau bestimmt selbst, was gezeichnet ist */
      stoppen(ja: boolean) { q.gestoppt = ja; if (ja) q.ab(); else weiter() },
      kamera(f: () => number, haelt: boolean) { q.kamera = f; q.haelt = haelt },
      /** Die Straße wird gewischt: Alles, was warten kann, wartet. `langsam`: Sie rollt nur noch aus, Zeichnen in freien Augenblicken ist erlaubt, Wegräumen nicht.
       *  Danach kommen die Nachbarn von `mitte` dran */
      wischt(ja: boolean | 'langsam', mitte?: number) {
        q.wischt = ja
        if (ja === true) return
        if (mitte !== undefined && !q.gestoppt) this.wuensche(q.umgebung(mitte))
        else weiter()
      },
    }
  })
  useEffect(() => { werkzeug.weiter() }, [bereich, werkzeug])
  // In Ruhe: beide Nachbarn und immer die Stelle, an der die Kamera gerade ist: Bei vollem Rechner hinkt sie dem Halt hinterher, und was man sieht, darf nie weg. Während des Intros nichts vorausladen, damit der Übergang in die Szene nicht stockt
  useEffect(() => {
    if (!an) return
    const abmelden = nachIntro(() => werkzeug.wuensche(q.umgebung(ort)))
    return abmelden
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [an, ort, letzter, werkzeug])
  useEffect(() => () => q.ab(), [q])
  return [bereich, werkzeug] as const
}
