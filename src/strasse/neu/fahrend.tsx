// Ein Teilnehmer des Verkehrs als eigene Ebene, die der Grafikchip allein verschiebt. Räder und Flügel liegen als kleine eigene Ebenen darauf:
// Drehten sie sich in der Zeichnung, müsste der Browser in jedem Bild alles neu aufbauen.
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { inRuhe } from './puls'

/** Alles, was in der Zeichnung weiter vorn liegt und das Rad berührt (Beiwagen, Auspuff, Schutzblech): Es kommt auch vor das gehobene Rad */
function verdeckt(g: SVGGElement, m: DOMMatrix, k: DOMRect) {
  if (!g.classList.contains('neu-rad')) return []
  const zurueck = m.inverse()
  const l: SVGElement[] = []
  for (const el of g.ownerSVGElement!.querySelectorAll<SVGGraphicsElement>('path, circle, ellipse, rect')) {
    if (!(g.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) || g.parentElement!.contains(el) || el.closest('.neu-ersetzt, defs')) continue
    const q = el.getCTM()
    if (!q) continue
    const t = zurueck.multiply(q)
    const f = el.getBBox()
    const [x0, x1] = [t.a * f.x + t.c * f.y + t.e, t.a * (f.x + f.width) + t.c * (f.y + f.height) + t.e].toSorted((x, y) => x - y)
    const [y0, y1] = [t.b * f.x + t.d * f.y + t.f, t.b * (f.x + f.width) + t.d * (f.y + f.height) + t.f].toSorted((x, y) => x - y)
    // 1 Einheit Luft für die Strichbreite
    if (x1 < k.x - 1 || x0 > k.x + k.width + 1 || y1 < k.y - 1 || y0 > k.y + k.height + 1) continue
    const kopie = el.cloneNode(true) as SVGElement
    kopie.setAttribute('transform', `matrix(${[t.a, t.b, t.c, t.d, t.e, t.f].join(' ')})`)
    l.push(kopie)
  }
  return l
}

/** Hebt ein bewegtes Teil samt dem, was in seiner Gruppe darauf liegt, aus der Zeichnung heraus */
function heben(huelle: HTMLElement, g: SVGGElement) {
  const m = g.getCTM()
  const k = g.getBBox()
  if (!m || !k.width) return
  const mass = Math.hypot(m.a, m.b)
  const rand = 1
  const [b, h] = [(k.width + 2 * rand) * mass, (k.height + 2 * rand) * mass]
  const [mx, my] = [k.x + k.width / 2, k.y + k.height / 2]
  const platz = document.createElement('div')
  platz.className = 'neu-gehoben'
  Object.assign(platz.style, { left: `${m.a * mx + m.c * my + m.e - b / 2}px`, top: `${m.b * mx + m.d * my + m.f - h / 2}px`, width: `${b}px`, height: `${h}px`, transform: m.a * m.d - m.b * m.c < 0 ? 'scaleX(-1)' : '' })
  const dreht = document.createElement('div')
  dreht.className = g.getAttribute('class') ?? ''
  dreht.style.animationDelay = g.style.animationDelay
  const blatt = () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('viewBox', `${k.x - rand} ${k.y - rand} ${k.width + 2 * rand} ${k.height + 2 * rand}`)
    svg.setAttribute('width', `${b}`)
    svg.setAttribute('height', `${h}`)
    return svg
  }
  const svg = blatt()
  svg.append(...[...g.childNodes].map((n) => n.cloneNode(true)))
  // Die Nabe liegt über den Speichen
  if (g.classList.contains('neu-rad')) for (let n = g.nextElementSibling; n; n = n.nextElementSibling) if (n.tagName === 'circle') svg.append(n.cloneNode(true))
  dreht.append(svg)
  platz.append(dreht)
  const davor = blatt()
  davor.append(...verdeckt(g, m, k))
  if (davor.childNodes.length) { davor.setAttribute('class', 'neu-davor'); platz.append(davor) }
  huelle.append(platz)
  g.setAttribute('class', 'neu-ersetzt')
}

interface Props { id: number; art: string; stil: CSSProperties; mass: { width: number; height: number; viewBox: string }; children: ReactNode }
export function Fahrend({ id, art, stil, mass, children }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  // Messen zwingt den Browser, die ganze Seite neu zu berechnen: nie, während die Straße geschoben wird. Bis dahin dreht sich das Rad in der Zeichnung
  useEffect(() => {
    const huelle = ref.current!
    return inRuhe(() => { for (const g of huelle.querySelectorAll<SVGGElement>('g.neu-rad, g.fluegel')) heben(huelle, g) })
  }, [])
  return <div ref={ref} className={`neu-leben quer v-${art}`} data-verkehr={id} data-art={art} style={{ ...stil, width: mass.width, height: mass.height }} aria-hidden="true"><svg {...mass}>{children}</svg></div>
}
