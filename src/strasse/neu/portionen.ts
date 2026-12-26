// Zeichnet die Straße neben dem gezeigten Halt in kleinen Portionen, wenn gerade nichts passiert, und räumt weit Entferntes wieder weg.
// So sind beide Nachbarhalte fertig, bevor man sie braucht, und das Telefon hält nie die ganze Linie im Speicher.
import { startTransition, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { nachIntro } from '../../intro/buehne'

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
  const [q] = useState(() => ({ ab: () => {}, eilig: null as Bereich | null, kamera: () => ort, haelt: false, gestoppt: false, raeumt: false }))
  useLayoutEffect(() => { steht.current = bereich })

  const [werkzeug] = useState(() => {
    const weiter = () => {
      q.ab()
      const [w, [a, b]] = [wunsch.current, steht.current]
      if (!w || q.gestoppt) return
      const tun = (neu: Bereich, eilt: boolean) => {
        q.raeumt = false
        const los = () => startTransition(() => setBereich(neu))
        if (eilt) { const id = requestAnimationFrame(los); q.ab = () => cancelAnimationFrame(id) } else q.ab = leerlauf(los)
      }
      // Liegt der Wunsch ganz woanders, wird nicht die ganze Strecke dazwischen gezeichnet
      const e = q.eilig
      if (w[0] > b || w[1] < a) return tun(w, !!e)
      const k = q.kamera()
      const [fehltL, fehltR] = [a - w[0], w[1] - b]
      if (fehltL > 0.001 || fehltR > 0.001) {
        const nachRechts = fehltR > 0.001 && (fehltL <= 0.001 || b - k <= k - a)
        const [na, nb] = nachRechts ? [a, Math.min(w[1], b + PORTION)] : [Math.max(w[0], a - PORTION), b]
        return tun([Math.max(na, Math.min(w[0], k - BEHALTEN)), Math.min(nb, Math.max(w[1], k + BEHALTEN))], !!e && (nachRechts ? b < e[1] - 0.001 : a > e[0] + 0.001))
      }
      if (q.haelt || (a >= w[0] - 0.001 && b <= w[1] + 0.001)) return
      // Aufräumen hat Zeit: Wer gerade blättert, kommt vielleicht gleich zurück
      const id = setTimeout(() => { q.raeumt = true; q.ab = leerlauf(() => startTransition(() => setBereich(a < w[0] - 0.001 ? [Math.min(w[0], a + PORTION), b] : [a, Math.max(w[1], b - PORTION)]))) }, q.raeumt ? 40 : 900)
      q.ab = () => clearTimeout(id)
    }
    return {
      steht,
      weiter,
      setze: setBereich,
      /** Diesen Bereich bald zeichnen; `eilig`: diesen Teil jetzt gleich, denn die Kamera ist dorthin unterwegs. Den Rest in freien Augenblicken */
      wuensche(w: Bereich, eilig: Bereich | null = null) { wunsch.current = w; q.eilig = eilig; q.raeumt = false; weiter() },
      /** Die Kamerafahrt am Stau bestimmt selbst, was gezeichnet ist */
      stoppen(ja: boolean) { q.gestoppt = ja; if (ja) q.ab(); else weiter() },
      kamera(f: () => number, haelt: boolean) { q.kamera = f; q.haelt = haelt },
    }
  })
  useEffect(() => { werkzeug.weiter() }, [bereich, werkzeug])
  // In Ruhe: beide Nachbarn. Während des Intros nichts vorausladen, damit der Übergang in die Szene nicht stockt
  useEffect(() => {
    if (!an) return
    const abmelden = nachIntro(() => werkzeug.wuensche([Math.max(links(), Math.min(ort - 1, q.kamera() - 0.6)), Math.min(letzter, ort + 1)]))
    return abmelden
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [an, ort, letzter, werkzeug])
  useEffect(() => () => q.ab(), [q])
  return [bereich, werkzeug] as const
}
