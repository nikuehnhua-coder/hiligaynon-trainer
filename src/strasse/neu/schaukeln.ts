// Hebt Boote, Leinen, Bojen, Fahnen, Wäsche und Dampf aus der großen Zeichnung heraus: Jedes liegt als kleines eigenes Bild an genau derselben Stelle, und der Grafikchip
// schaukelt es bei jedem Bild weich. In der Zeichnung rückten sie nur achtmal je Sekunde vor, das sah man ruckeln.
// Schaum, Ringe und Spiegelung bleiben im Puls (puls.ts), sie liegen still auf dem Wasser. Der Rumpf taucht weiter hinter die Wasserlinie (Schnitt).
// Alles wird aus der Zeichnung kopiert, sie bleibt die einzige Quelle.
import { gang, type Bootsart } from './boote'
import { grafikGruppe, inRuhe } from './puls'

const SVG = 'http://www.w3.org/2000/svg'
const blaetter = 'path, circle, ellipse, rect, text, line, polygon, polyline, use, image'
/** Diese Teile werden selbst gehoben, sie sind für keinen anderen „davor“ */
const HEBT = 'g.boot, g.boot-leine, g.boje, .weht, .weht-fahne'
/** Sinus, zusammengesetzt aus den Viertel- und Halbwegen zwischen Mitte und Umkehrpunkten */
const [RAUS, HINUEBER, REIN] = ['cubic-bezier(0.61, 1, 0.88, 1)', 'cubic-bezier(0.37, 0, 0.63, 1)', 'cubic-bezier(0.12, 0, 0.39, 0)']
const sinus = (bei: (s: number) => string): Keyframe[] => [
  { transform: bei(0), offset: 0, easing: RAUS },
  { transform: bei(1), offset: 0.25, easing: HINUEBER },
  { transform: bei(-1), offset: 0.75, easing: REIN },
  { transform: bei(0), offset: 1 },
]
/** Dauer und Vorsprung der Bewegung in der Zeichnung (ms): Das gehobene Boot macht genau dort weiter (gemeinsame Uhr in puls.ts) */
const stand = (g: Element, name: string) => {
  const a = g.getAnimations().find((x) => (x as CSSAnimation).animationName === name)
  const t = a?.effect?.getTiming()
  return t ? { ab: -Number(t.delay ?? 0), dauer: Number(t.duration) } : null
}

interface Kasten { x: number; y: number; b: number; h: number }
/** Umriss eines Teils in Bildpunkten der Zelle */
function kasten(el: SVGGraphicsElement, luft = 0): Kasten | null {
  const [m, k] = [el.getCTM(), el.getBBox()]
  if (!m || (!k.width && !k.height)) return null
  const ecken = [[k.x, k.y], [k.x + k.width, k.y], [k.x, k.y + k.height], [k.x + k.width, k.y + k.height]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f])
  const [xs, ys] = [ecken.map((e) => e[0]), ecken.map((e) => e[1])]
  // Auf ganzen Bildpunkten: Eine eigene Ebene rückt der Browser sonst um bis zu einen halben zur Seite
  const [x, y] = [Math.floor(Math.min(...xs) - luft), Math.floor(Math.min(...ys) - luft)]
  return { x, y, b: Math.ceil(Math.max(...xs) + luft) - x, h: Math.ceil(Math.max(...ys) + luft) - y }
}
const trifft = (a: Kasten, b: Kasten) => a.x < b.x + b.b && b.x < a.x + a.b && a.y < b.y + b.h && b.y < a.y + a.h
const innen = (a: Kasten, b: Kasten) => a.x >= b.x && a.y >= b.y && a.x + a.b <= b.x + b.b && a.y + a.h <= b.y + b.h

/** Fertig vorbereitet. Eingesetzt werden alle im selben Augenblick: Sonst schaukelt von einem Boot auf der Grenze erst nur die eine Hälfte weich */
const fertige = new Set<() => void>()
const alleEinsetzen = () => { for (const f of fertige) f(); fertige.clear() }
let bald = () => {}
/** Hebt, sobald nichts anderes ansteht: einen Abschnitt je Schlag, zuletzt alle einsetzen. Gibt zurück, wie man alles wieder wegräumt */
export function schaukelnBald(bild: SVGSVGElement, ebene: HTMLElement) {
  let weg = () => {}
  const ab = inRuhe(() => {
    weg = schaukelnHeben(bild, ebene)
    bald()
    bald = inRuhe(alleEinsetzen)
  })
  return () => { ab(); weg() }
}

/** `bild`: Zeichnung der Zelle, `ebene`: leere Fläche genau darüber. Gibt zurück, wie man alles wieder wegräumt */
function schaukelnHeben(bild: SVGSVGElement, ebene: HTMLElement): () => void {
  // Der Abschnitt daneben enthält dieselbe Zeichnung, abgeschnitten: Jeder hebt nur, was in ihm zu sehen ist
  const zelle: Kasten = { x: 0, y: 0, b: bild.clientWidth || ebene.clientWidth, h: bild.clientHeight || ebene.clientHeight }
  const dinge = [...bild.querySelectorAll<SVGGElement>(HEBT)].filter((g) => {
    if (g.parentElement!.closest('g.boot, g.boje')) return false
    const k = kasten(g, 8)
    return !!k && trifft(k, zelle)
  })
  if (!dinge.length) return () => {}
  // Erst alles messen, dann alles bauen: sonst rechnet der Browser jedes Mal neu
  const alle = [...bild.querySelectorAll<SVGGraphicsElement>(blaetter)].filter((el) => !el.closest('defs, clipPath, mask, pattern, symbol'))
  const rahmen = new Map<Element, Kasten | null>()
  const rahmenVon = (el: SVGGraphicsElement) => { if (!rahmen.has(el)) rahmen.set(el, kasten(el, 1)); return rahmen.get(el)! }
  const bewegungen: { a: Animation; ab: number }[] = []
  const bauen: (() => void)[] = []
  const matrix = (m: DOMMatrix) => `matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].join(' ')})`
  /** Ein Bild, das genau den Kasten füllt; gezeichnet wird in den Bildpunkten der Zelle */
  const blatt = (k: Kasten, ...kinder: Node[]) => {
    const svg = document.createElementNS(SVG, 'svg')
    svg.setAttribute('viewBox', `${k.x} ${k.y} ${k.b} ${k.h}`)
    svg.setAttribute('width', `${k.b}`)
    svg.setAttribute('height', `${k.h}`)
    svg.append(...kinder)
    return svg
  }
  const gruppe = (m: DOMMatrix, von: Element, ...kinder: Node[]) => {
    const g = document.createElementNS(SVG, 'g')
    g.setAttribute('transform', matrix(m))
    // Schriftart und Farben, die von oben erben, gehören dazu
    const stil = von.getAttribute('style')
    if (stil) g.setAttribute('style', stil)
    g.append(...kinder)
    return g
  }
  const flaeche = (k: Kasten, schnitt: boolean) => {
    const d = document.createElement('div')
    Object.assign(d.style, { left: `${k.x}px`, top: `${k.y}px`, width: `${k.b}px`, height: `${k.h}px`, overflow: schnitt ? 'hidden' : 'visible' })
    return d
  }
  /** Deckkraft und fehlende Farben von den Gruppen darüber */
  const geerbt = (el: SVGElement, kopie: SVGElement) => {
    let deck = Number(el.getAttribute('opacity') ?? 1)
    for (let e = el.parentElement; e && e !== (bild as Element); e = e.parentElement) {
      deck *= Number(e.getAttribute('opacity') ?? 1)
      for (const a of ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'font-size', 'font-weight', 'text-anchor']) if (!kopie.hasAttribute(a) && e.hasAttribute(a)) kopie.setAttribute(a, e.getAttribute(a)!)
    }
    if (deck < 1) kopie.setAttribute('opacity', `${deck}`)
    return deck
  }
  const verdeckt = (ding: Element, k: Kasten) => {
    const gesehen = new Set<Element>()
    const ganz: [SVGElement, SVGElement][] = []
    const teil: SVGElement[] = []
    for (const blatt of alle) {
      if (!(ding.compareDocumentPosition(blatt) & Node.DOCUMENT_POSITION_FOLLOWING) || ding.contains(blatt) || blatt.closest(HEBT)) continue
      // Beschnittenes und selbst Bewegtes nur im Ganzen
      const el = (blatt.closest('[clip-path], [mask], .weht, .weht-fahne') ?? blatt) as SVGGraphicsElement
      if (gesehen.has(el) || el.contains(ding)) continue
      gesehen.add(el)
      const r = rahmenVon(el)
      if (!r || !trifft(r, k)) continue
      const m = el.getCTM()!
      const eigen = el.transform.baseVal.consolidate()?.matrix
      const kopie = el.cloneNode(true) as SVGElement
      const deck = geerbt(el, kopie)
      const huelle = document.createElementNS(SVG, 'g')
      // Die eigene Verschiebung steckt schon im Klon
      huelle.setAttribute('transform', matrix(eigen ? m.multiply(DOMMatrix.fromMatrix(eigen).inverse()) : m))
      huelle.append(kopie)
      if (innen(r, k) || deck < 1) ganz.push([huelle, el])
      else teil.push(huelle)
    }
    return { ganz, teil }
  }

  for (const ding of dinge) {
    // Wehendes ist gerade schief: Dort zählt die Gruppe darum
    const m0 = (/\bweht/.test(ding.getAttribute('class') ?? '') ? (ding.parentElement as unknown as SVGGElement) : ding).getCTM()
    if (!m0) continue
    const m = DOMMatrix.fromMatrix(m0)
    // Schräg oder verzerrt Gezeichnetes bleibt, wo es ist
    if (Math.abs(m.b) > 0.01 * Math.abs(m.a) || Math.abs(m.c) > 0.01 * Math.abs(m.d)) continue
    // Ein Boot ohne festen Takt würfelt ihn je Abschnitt neu. Vom Ort abgeleitet ist er auf beiden Seiten einer Grenze gleich
    const art = ding.getAttribute('data-frei') as Bootsart | null
    if (art) {
      const ort = bild.viewBox.baseVal.x + (m.e * bild.viewBox.baseVal.width) / zelle.b
      for (const [name, w] of Object.entries(gang(art, Math.floor(ort / 5 + 0.37)))) ding.style.setProperty(name, w as string)
    }
    const stil = getComputedStyle(ding)
    const wert = (n: string) => parseFloat(stil.getPropertyValue(n)) || 0
    const seite = Math.sign(m.a * m.d)
    /** Alle außer den Booten werden selbst bewegt: Fest ist erst die Gruppe darum */
    const fest = DOMMatrix.fromMatrix((ding.parentElement as unknown as SVGGElement).getCTM()!)
    /** Bild, das um den Punkt (px, py) der Zeichnung schaukelt */
    const legen = (inhalt: SVGGElement[], k: Kasten, schnittBei: number | null, stufen: [Keyframe[], { ab: number; dauer: number } | null][], [px, py]: [number, number], hin = false) => {
      const aussen = flaeche(schnittBei === null ? k : { ...k, h: Math.max(1, schnittBei - k.y) }, schnittBei !== null)
      const bildchen = blatt(k, ...inhalt)
      bauen.push(() => {
        let platz: HTMLElement = aussen
        for (const [bilder, wo] of stufen) {
          const d = document.createElement('div')
          Object.assign(d.style, { inset: '0', height: `${k.h}px`, transformOrigin: `${px - k.x}px ${py - k.y}px` })
          platz.append(d)
          platz = d
          if (!wo) continue
          const a = d.animate(bilder, { duration: wo.dauer, iterations: Infinity, direction: hin ? 'alternate' : 'normal' })
          a.pause()
          bewegungen.push({ a, ab: wo.ab })
        }
        platz.append(bildchen)
        ebene.append(aussen)
      })
    }
    if (ding.classList.contains('boot')) {
      const koerper = ding.querySelector<SVGGElement>(':scope > g[clip-path]')
      const zug = koerper?.querySelector<SVGGElement>('.boot-zug')
      const [hub, neig] = [zug?.querySelector('.boot-hub'), zug?.querySelector<SVGGElement>('.boot-neig')]
      if (!koerper || !zug || !hub || !neig) continue
      const stufen: [Keyframe[], ReturnType<typeof stand>][] = [
        [sinus((s) => `translateX(${wert('--zug') * s * m.a}px)`), stand(zug, 'boot-zug')],
        [sinus((s) => `translateY(${-wert('--hub') * s * m.d}px)`), stand(hub, 'boot-hub')],
        [sinus((s) => `rotate(${wert('--neig') * s * seite}deg)`), stand(neig, 'boot-neig')],
      ]
      if (!stufen[1][1]) continue
      const hebe = (g: SVGGElement, schnitt: number | null) => {
        const inhalt = g.querySelector<SVGGElement>('.boot-neig')
        const k = inhalt && kasten(inhalt, 6 * Math.abs(m.d))
        if (inhalt && k) legen([gruppe(m, ding, ...[...inhalt.childNodes].map((n) => n.cloneNode(true)))], k, schnitt, stufen, [m.e, m.f])
      }
      const r = kasten(zug, 6 * Math.abs(m.d))
      if (!r) continue
      hebe(koerper, m.d * 1.6 + m.f)
      // Wasserlinie, Bugwelle: still auf dem Wasser, vor dem Rumpf
      const danach: SVGGElement[] = []
      let vorn: SVGGElement | null = null
      for (let n = koerper.nextElementSibling as SVGGElement | null; n; n = n.nextElementSibling as SVGGElement | null) if (n.classList.contains('boot-zug')) vorn = n; else danach.push(n)
      const w = danach.map((n) => kasten(n, 4 * Math.abs(m.d))).filter((x) => !!x)
      if (w.length) {
        const [x, y] = [Math.min(...w.map((q) => q.x)), Math.min(...w.map((q) => q.y))]
        const k = { x, y, b: Math.max(...w.map((q) => q.x + q.b)) - x, h: Math.max(...w.map((q) => q.y + q.h)) - y }
        const kopien = danach.map((n) => n.cloneNode(true))
        bauen.push(() => { const d = flaeche(k, false); d.append(blatt(k, gruppe(m, ding, ...kopien))); ebene.append(d) })
      }
      if (vorn) hebe(vorn, null)
      deckel(ding, r)
      bauen.push(() => { for (const n of [koerper, ...danach, ...(vorn ? [vorn] : [])]) n.classList.add('neu-ersetzt') })
    } else if (/\bweht/.test(ding.getAttribute('class') ?? '')) {
      // Stoff und Dampf: neigen sich um ihre Aufhängung hin und her (gleiche Maße wie neu-weht und neu-fahne in strasse.css)
      const fahne = ding.classList.contains('weht-fahne')
      const wo = stand(ding, fahne ? 'neu-fahne' : 'neu-weht')
      const q = ding.getBBox()
      const k = kasten(ding, 2 + 0.13 * Math.max(q.width * Math.abs(m.a), q.height * Math.abs(m.d)))
      if (!k || !wo) continue
      const schief = (grad: number, v: number) => `${(Math.atan(Math.tan((grad * Math.PI) / 180) * v) * 180) / Math.PI}deg`
      const [quer, hoch] = [fest.a / fest.d, fest.d / fest.a]
      const bilder: Keyframe[] = (fahne ? [`skewY(${schief(-3, hoch)}) scaleX(1)`, `skewY(${schief(4, hoch)}) scaleX(0.94)`] : [`skewX(${schief(-5, quer)}) scaleY(1)`, `skewX(${schief(6, quer)}) scaleY(0.97)`]).map((transform) => ({ transform, easing: 'ease-in-out' }))
      const kopie = ding.cloneNode(true) as SVGElement
      for (const a of ['class', 'transform', 'style']) kopie.removeAttribute(a)
      geerbt(ding, kopie)
      const [ax, ay] = fahne ? [q.x, q.y + q.height / 2] : [q.x + q.width / 2, q.y]
      legen([gruppe(fest, ding.parentElement!, kopie)], k, null, [[bilder, wo]], [fest.a * ax + fest.e, fest.d * ay + fest.f], true)
      deckel(ding, k)
      bauen.push(() => ding.classList.add('neu-ersetzt'))
    } else {
      const leine = ding.classList.contains('boot-leine')
      const k = kasten(ding, 5 * Math.abs(m.d))
      const wo = stand(ding, leine ? 'boot-leine' : 'boje')
      if (!k || !wo) continue
      // Bojen drehen sich um ihren Fuß, Leinen hängen am Poller: beides ist der Nullpunkt ihrer Gruppe
      const bilder: Keyframe[] = leine
        ? sinus((s) => `scaleY(${1 - wert('--dehn') * s})`)
        : [[0.8, -7], [-1, -1], [0.6, 7], [-1.2, 1], [0.8, -7]].map(([y, d], i) => ({ offset: i / 4, transform: `translateY(${y * fest.d}px) rotate(${d * seite}deg)`, easing: 'ease-in-out' }))
      legen([gruppe(fest, ding, ...[...ding.childNodes].map((n) => n.cloneNode(true)))], k, null, [[bilder, wo]], [fest.e, fest.f])
      deckel(ding, k)
      bauen.push(() => ding.classList.add('neu-ersetzt'))
    }
  }
  /** Was in der Zeichnung vor dem Boot liegt (Pfähle, Leute auf dem Steg), kommt auch vor das gehobene */
  function deckel(ding: Element, k: Kasten) {
    const { ganz, teil } = verdeckt(ding, k)
    if (!ganz.length && !teil.length) return
    bauen.push(() => {
      if (teil.length) { const d = flaeche(k, true); d.append(blatt(k, ...teil)); ebene.append(d) }
      if (ganz.length) { const d = flaeche(k, false); d.append(blatt(k, ...ganz.map((g) => g[0]))); ebene.append(d) }
      for (const [, el] of ganz) el.classList.add('neu-ersetzt')
    })
  }
  let [ab, eingesetzt] = [() => {}, false]
  const einsetzen = () => {
    eingesetzt = true
    bauen.forEach((f) => f())
    ab = grafikGruppe(ebene, bewegungen)
  }
  fertige.add(einsetzen)
  return () => {
    fertige.delete(einsetzen)
    if (!eingesetzt) return
    ab()
    ebene.replaceChildren()
    for (const el of bild.querySelectorAll('.neu-ersetzt')) el.classList.remove('neu-ersetzt')
  }
}
