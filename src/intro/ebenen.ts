// Spielt das Intro mit vorab gezeichneten Ebenen (vorlagen.ts): Der Grafikchip bewegt, dreht und blendet sie allein, im Takt des Bildschirms.
// Die Seite darf dabei beschäftigt sein, nichts stockt. Zeiten und Bahnen kommen aus zeichner.ts, es sieht genauso aus wie dort gezeichnet.
// Steht alles, übernimmt die Leinwand im selben Bild: Ladeanzeige und Übergang in die Szene bleiben dort.
import { FORMEN, morgenZeiten, type Vorlage } from './vorlagen.ts'
import { DUNST_MS, hinstellen, klemm, lage, NACHT, RASTET, RINGE, umriss, weich, ZEIT } from './zeichner.ts'

type Bilder = Keyframe[]
type Punkte = [number, number][]
/** Beste Verzerrung (drehen, strecken, scheren, schieben), die die Punkte `p` auf `q` legt */
function passen(p: Punkte, q: Punkte) {
  const mitte = (l: Punkte) => [0, 1].map((i) => l.reduce((s, v) => s + v[i], 0) / l.length)
  const [[mx, my], [nx, ny]] = [mitte(p), mitte(q)]
  let [a, b, c, d, e, f, g] = [0, 0, 0, 0, 0, 0, 0]
  p.forEach(([px, py], i) => {
    const [x, y, u, v] = [px - mx, py - my, q[i][0] - nx, q[i][1] - ny]
    a += x * x; b += x * y; c += y * y; d += u * x; e += u * y; f += v * x; g += v * y
  })
  const det = a * c - b * b
  const m = [(d * c - e * b) / det, (f * c - g * b) / det, (e * a - d * b) / det, (g * a - f * b) / det]
  return [...m, nx - m[0] * mx - m[2] * my, ny - m[1] * mx - m[3] * my]
}
/** So lange laufen alle Bewegungen */
const DAUER = ZEIT.ende
const n5 = (x: number) => x.toFixed(5)

export interface Ebenenspiel {
  /** Sekunden seit dem Beginn */
  jetzt: () => number
  /** Nur zum Ansehen: hält alles bei t an */
  stellen: (t: number) => void
  weg: () => void
}

/** Legt alle Ebenen an ihren Platz. `los` startet sie gemeinsam */
export function ebenenBauen(vor: Element, vorlagen: Vorlage[], { b, h }: { b: number; h: number }, tempo: number, dunst?: HTMLElement | null, name?: HTMLElement | null): { los: () => Ebenenspiel } {
  const o = lage(b, h)
  const kasten = document.createElement('div')
  kasten.className = 'intro-ebenen'
  kasten.style.background = NACHT
  /** Element, Stationen, Dauer in Sekunden (negativ: endlos) */
  const laeufe: [HTMLElement, Bilder, number][] = []
  /** Bewegung von `ab` bis `bis` (Sekunden) in gleichen Schritten; dazwischen geht der Grafikchip gerade. Davor und danach steht sie still.
   *  Jede Bewegung reicht über das ganze Intro: Safari fängt verzögerte erst an, wenn die Seite dazu kommt, und dann stockte es doch */
  const bewegen = (el: HTMLElement, ab: number, bis: number, schritte: number, f: (t: number) => Keyframe) => {
    const von = Math.max(0, ab)
    const reihe = Array.from({ length: schritte + 1 }, (_, i) => von + ((bis - von) * i) / schritte)
    if (von > 0) reihe.unshift(0)
    if (bis < DAUER) reihe.push(DAUER)
    laeufe.push([el, reihe.map((t) => ({ offset: t / DAUER, ...f(Math.min(bis, Math.max(von, t))) })), DAUER])
  }
  const platz = (el: HTMLElement, x: number, y: number, w: number, hoch: number) =>
    Object.assign(el.style, { left: `${o.x + x * o.r}px`, top: `${o.y + y * o.r}px`, width: `${w * o.r}px`, height: `${hoch * o.r}px`, transformOrigin: `${-x * o.r}px ${-y * o.r}px` })
  const bild = (v: Vorlage) => {
    const c = document.createElement('canvas')
    const { bild: q, sx = 0, sy = 0, w = q.width, hoch = q.height } = v
    c.width = w
    c.height = hoch
    c.getContext('2d')!.drawImage(q, sx, sy, w, hoch, 0, 0, w, hoch)
    platz(c, v.x, v.y, v.b, v.h)
    return c
  }
  const kreis = (radius: number, farbe: string) => {
    const d = document.createElement('div')
    platz(d, -radius, -radius, 2 * radius, 2 * radius)
    d.style.borderRadius = '50%'
    d.style.background = farbe
    return d
  }
  const von = (art: Vorlage['art']) => vorlagen.filter((v) => v.art === art)
  const scheibe = (t: number) => {
    let stoss = 0
    for (const a of RASTET) { const x = (t - a + 0.18) / 0.55; if (x > 0 && x < 1) stoss += 0.011 * Math.sin(Math.PI * x) ** 2 }
    return 1 - (1 - klemm((t - 0.1) / 2.1)) ** 2 + stoss
  }

  /* Nacht: Die Ringe ziehen sich zusammen, so fliegt man in die Tiefe */
  const nacht = bild(von('nacht')[0])
  kasten.append(nacht)
  bewegen(nacht, 0, 2.6, 44, (t) => ({ transform: `scale(${n5(2 ** ((2.3 * (1 - klemm(t / 2.6)) ** 2) / 1.1))})`, opacity: weich(0.02, 0.4, t) }))
  const hof = kreis(2.05, '#17656a')
  kasten.append(hof)
  bewegen(hof, 0, 2.9, 58, (t) => ({ transform: `scale(${n5(scheibe(t) > 0.03 ? (scheibe(t) * 1.9 + 0.12) / 2.05 : 0.0001)})` }))
  /* Morgenrot: ein Bild nach dem anderen blendet auf */
  const zeiten = morgenZeiten(b, h)
  von('morgen').forEach((v, i) => {
    const c = bild(v)
    kasten.append(c)
    const ab = i ? zeiten[i - 1] : ZEIT.morgen
    bewegen(c, ab, zeiten[i], 1, (t) => ({ opacity: t > ab ? 1 : 0 }))
  })
  /* Zwei flache Ringe wachsen aus der Scheibe und atmen leise weiter */
  for (const i of [1, 2]) {
    const radius = RINGE[i][1]
    const atem = document.createElement('div')
    Object.assign(atem.style, { left: `${o.x}px`, top: `${o.y}px` })
    const d = kreis(radius, RINGE[i][0])
    Object.assign(d.style, { left: `${-radius * o.r}px`, top: `${-radius * o.r}px` })
    atem.append(d)
    kasten.append(atem)
    const ab = ZEIT.morgen + 0.15 + (i - 1) * 0.22
    bewegen(d, ZEIT.morgen, ab + 1.7, 40, (t) => ({ transform: `scale(${n5(Math.max(0.0001, 1 - (1 - klemm((t - ab) / 1.7)) ** 3))})`, opacity: weich(0, 0.9, t - ZEIT.morgen - 0.25) }))
    // Genau die Schwingung der Leinwand, damit die Übernahme nicht zu sehen ist; läuft, bis die Leinwand übernimmt
    const runde = (2 * Math.PI) / 2.2
    laeufe.push([atem, Array.from({ length: 25 }, (_, j) => ({ transform: `scale(${n5(1 + 0.012 * Math.sin((j / 24) * 2 * Math.PI - i))})` })), -runde])
  }
  const s = bild(von('scheibe')[0])
  kasten.append(s)
  bewegen(s, 0, 2.9, 58, (t) => ({ transform: `scale(${n5(Math.max(0.0001, scheibe(t)))})` }))

  /* Strahlenbündel */
  const form = (v: Vorlage) => {
    const gerade = hinstellen(v.buendel, FORMEN[v.nr])
    const vorlage = umriss(v.buendel, FORMEN[v.nr], v.strahl).map(([x, y]) => gerade(x, y))
    return (t: number) => {
      const m = passen(vorlage, umriss(v.buendel, klemm((RASTET[v.buendel] - t) / ZEIT.flug), v.strahl))
      return `matrix(${m.map((x, i) => n5(i > 3 ? x * o.r : x)).join(',')})`
    }
  }
  for (const v of vorlagen) {
    if (v.art !== 'form' && v.art !== 'blitz') continue
    const c = bild(v)
    kasten.append(c)
    const wo = form(v)
    const rast = RASTET[v.buendel]
    if (v.art === 'blitz') {
      // Beim Anlegen leuchtet das Bündel einmal sanft auf
      bewegen(c, rast - 0.22, rast + 0.38, 24, (t) => ({ transform: wo(t), opacity: 0.42 * Math.sin(Math.PI * klemm((t - rast + 0.22) / 0.6)) ** 2 }))
      continue
    }
    const bei = (u: number) => rast - u * ZEIT.flug
    const [mitte, davor, danach] = [bei(FORMEN[v.nr]), v.nr ? bei(FORMEN[v.nr - 1]) : null, v.nr < FORMEN.length - 1 ? bei(FORMEN[v.nr + 1]) : null]
    // Erst deckt die neue Form auf, dann geht die alte: In der Mitte ist nie etwas durchsichtig
    const [ein0, ein1] = davor === null ? [mitte, mitte] : [davor, (davor + mitte) / 2]
    const [aus0, aus1] = danach === null ? [Infinity, Infinity] : [(mitte + danach) / 2, danach]
    const ab = ein0
    const bis = danach === null ? rast : aus1
    const schritte = Math.max(8, Math.round((bis - ab) / 0.014) & ~3)
    bewegen(c, ab, bis, schritte, (t) => ({ transform: wo(t), opacity: Math.min(ein1 > ein0 ? klemm((t - ein0) / (ein1 - ein0)) : 1, danach === null ? 1 : 1 - klemm((t - aus0) / (aus1 - aus0))) }))
  }
  vor.after(kasten)
  for (const q of new Set(vorlagen.map((v) => v.bild))) q.close()
  // Der helle Anfang löst sich im selben Takt auf
  if (dunst) bewegen(dunst, 0, DUNST_MS / 1000, 12, (t) => ({ opacity: 1 - weich(0, DUNST_MS / 1000, t) }))
  // Der Name gleitet herein, wie es sonst intro.css macht
  if (name) bewegen(name, ZEIT.name, ZEIT.name + 0.55, 20, (t) => {
    const x = 1 - (1 - klemm((t - ZEIT.name) / 0.55)) ** 3
    return { opacity: x, transform: `translateY(${n5(10 * (1 - x))}px)` }
  })

  return {
    los() {
      const beginn = Number(document.timeline.currentTime ?? performance.now()) + 40
      const alle = laeufe.map(([el, bilder, dauer]) => {
        // Alles beginnt im selben Augenblick; danach bleibt es, wie es ist
        const a = el.animate(bilder, { duration: (Math.abs(dauer) * 1000) / tempo, fill: 'both', iterations: dauer < 0 ? Infinity : 1 })
        a.startTime = beginn
        return a
      })
      return {
        jetzt: () => Math.max(0, ((Number(document.timeline.currentTime ?? performance.now()) - beginn) / 1000) * tempo),
        stellen: (t) => alle.forEach((a) => { a.pause(); a.currentTime = (t * 1000) / tempo }),
        weg: () => { kasten.remove(); dunst?.remove(); alle.forEach((a) => a.cancel()) },
      }
    },
  }
}
