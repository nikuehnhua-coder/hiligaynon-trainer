// Testversion der Straßen-Ansicht im neuen Stil (Aufbau wie ../Szene.tsx). Jede Ebene ist ein fertiges Bild in ganzer
// Länge und wird beim Fahren nur verschoben, nicht neu gezeichnet; Jeepney und Rauch haben eigene kleine Ebenen.
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Abgas, AbgasWolken } from '../abgas'
import { P } from '../farben'
import type { HaltInfo } from '../szenen'
import type { Zone } from '../strassenzug'
import { Berge, Hinterhaeuser, Hinterland, Himmel, Randpflanze } from './hintergrund'
import { Jeepney } from './jeepney'
import { Baum, Hund, Mensch } from './natur'
import { Bank, FAHRBAHN, Fahrrad, GEHWEG, Haltestelle, Karren, Laterne, Leitung, MAUER, Mast, Strassenband, Tricycle, Vorplatz, Wimpel, Zebra } from './strasse'
import { Uferlauf, type Uferhalt } from './ufer'
import { WAHRZEICHEN_NEU } from './wahrzeichen'
import { breiteVon, fuelleZeile, ORTE, Zeile, type Gesetzt } from './zeile'

const FAKTOR = { himmel: 0.06, berge: 0.22, hinterland: 0.5, hinterhaeuser: 0.78, mitte: 1, strand: 1.15, vorn: 1.4 }
const RAND_OBEN_PX = 360
const RAND_SEITE_PX = 160
const MIN_HOEHE = 420
const HALT_DX = -146
const JEEP_DX = 30
const JEEP_Y = (FAHRBAHN + MAUER) / 2 + 9
const JEEP_GROESSE = 0.85
const BODEN = -112
const WZ_DX = -4
const TIEFE: Record<string, number> = { Arevalo: 20, Lapuz: 54 }
const PLATZ: Record<string, 'plaza' | 'garten' | 'hafen'> = { Jaro: 'plaza', Arevalo: 'garten', Lapuz: 'hafen' }

interface Welt {
  s: number // Pixel je Einheit
  breite: number
  oben: number
  sicht: number
  unten: number
  abstand: number
  hoehePx: number
}
const xHalt = (w: Welt, i: number) => i * w.abstand

type Anmelden = (el: SVGSVGElement | null, faktor: number, von: number) => void

/** Eine Ebene in ganzer Länge; `zeichne` verschiebt sie per CSS */
function Ebene({ welt, faktor, n, anmelden, name, children }: { welt: Welt; faktor: number; n: number; anmelden: Anmelden; name: string; children: (von: number, bis: number) => ReactNode }) {
  const rand = welt.breite / 2 + RAND_SEITE_PX / welt.s + 40
  const von = Math.floor(-rand)
  const bis = Math.ceil((n - 1) * welt.abstand * faktor + rand)
  const yo = welt.oben - RAND_OBEN_PX / welt.s
  const h = welt.unten + 6 - yo
  return (
    <svg ref={(el) => anmelden(el, faktor, von)} className={`neu-ebene neu-${name}`} width={(bis - von) * welt.s} height={h * welt.s} viewBox={`${von} ${yo} ${bis - von} ${h}`} aria-hidden="true">
      {children(von, bis)}
    </svg>
  )
}

/* ---------------- Bebauung und Straße ---------------- */

interface Abschnitt {
  von: number
  bis: number
  zeile: Gesetzt[]
  ecken: { links?: boolean; rechts?: boolean }
}
/** Häuserzeilen zwischen den Plätzen der Wahrzeichen */
function abschnitte(welt: Welt, orte: string[], zone: (x: number) => Zone): Abschnitt[] {
  const rand = welt.breite / 2 + RAND_SEITE_PX / welt.s + 40
  const platz = orte.map((o, i) => { const w = WAHRZEICHEN_NEU[o]; const x = xHalt(welt, i) + WZ_DX; return [x + w.links - 10, x + w.rechts + 10] })
  const enden: [number, number, string | null, string | null][] = [[-rand, platz[0][0], null, orte[0]], ...orte.slice(1).map((o, i): [number, number, string, string] => [platz[i][1], platz[i + 1][0], orte[i], o]), [platz[orte.length - 1][1], xHalt(welt, orte.length - 1) + rand, orte[orte.length - 1], null]]
  return enden.map(([a, b, l, r], i) => {
    const [von, bis] = [a + (l ? 20 : 0), b - (r ? 20 : 0)]
    return { von, bis, zeile: fuelleZeile(von, bis, l ? ORTE[l].rechts : [], r ? ORTE[r].links : [], zone, 7 + i * 13), ecken: { links: !!l, rechts: !!r } }
  })
}

function Mitte({ welt, orte, teile }: { welt: Welt; orte: string[]; teile: Abschnitt[] }) {
  return (
    <g>
      {orte.map((o, i) => {
        const w = WAHRZEICHEN_NEU[o]
        const x = xHalt(welt, i) + WZ_DX
        return (
          <g key={o}>
            <Vorplatz x0={x + w.links - 34} x1={x + w.rechts + 34} oben={BODEN} art={PLATZ[o]} />
            <g transform={`translate(${x} ${BODEN + 2})`}>{w.bild}</g>
          </g>
        )
      })}
      {teile.map((t, i) => (
        <g key={i} transform={`translate(0 ${GEHWEG})`}><Zeile zeile={t.zeile} ecken={t.ecken} /></g>
      ))}
    </g>
  )
}

/** Alles auf dem Gehweg. Masten und Bäume stehen vor den Häusern, nie in Lücken. */
function Strasse({ von, bis, welt, orte, teile }: { von: number; bis: number; welt: Welt; orte: string[]; teile: Abschnitt[] }) {
  const F = GEHWEG + 6
  const schild = orte.map((_, i) => xHalt(welt, i) + HALT_DX)
  const frei = (x: number, d: number) => schild.every((s) => Math.abs(s - x) > d + 38)
  return (
    <g>
      <Strassenband von={von} bis={bis} />
      {orte.map((o, i) => o !== 'Lapuz' && <Zebra key={o} x={xHalt(welt, i) + 128} />)}
      {teile.map((t, k) => {
        const l = t.bis - t.von
        const n = Math.max(1, Math.round(l / 230))
        // Masten stehen vor der Naht zwischen zwei Häusern, damit sie keine Schilder und Eingänge verdecken
        const naehte = t.zeile.flatMap((g) => { const b = breiteVon(g.teil); return [g.x - b / 2, g.x + b / 2] }).filter((x) => x > t.von + 20 && x < t.bis - 20 && frei(x, 12))
        const masten = [...new Set(Array.from({ length: n }, (_, i) => t.von + (l * (i + 0.5)) / n).map((z) => naehte.reduce((a, b) => (Math.abs(b - z) < Math.abs(a - z) ? b : a), naehte[0])))].filter((x) => x !== undefined)
        // Straßenbäume vor Mauern und niedrigen Teilen
        const baeume = t.zeile.filter((g) => (g.teil.art === 'mauer' || g.teil.art === 'bruecke') && frei(g.x, 30) && masten.every((m) => Math.abs(m - g.x) > 26)).slice(0, 3)
        const dinge = [0.13, 0.31, 0.46, 0.64, 0.83].map((q) => t.von + l * q).filter((x) => x > t.von + 24 && x < t.bis - 24 && frei(x, 22) && masten.every((m) => Math.abs(m - x) > 24) && baeume.every((b) => Math.abs(b.x - x) > 22))
        return (
          <g key={k}>
            {baeume.map((g, i) => (
              <g key={i} transform={`translate(${g.x} ${F})`}><Baum h={104} b={70} saat={i * 3 + k + 2} scheibe frucht={(i + k) % 2 ? P.ocker.licht : undefined} /></g>
            ))}
            {masten.map((x, i) => (
              <g key={i} transform={`translate(${x} ${FAHRBAHN - 0.6})`}><Mast saat={i + k} trafo={(i + k) % 2 === 0} /></g>
            ))}
            {masten.slice(1).map((x, i) => <Leitung key={i} x0={masten[i]} x1={x} y={FAHRBAHN - 0.6} h={150} />)}
            {k === 1 && masten.length > 1 && <Wimpel x0={masten[0]} x1={masten[1]} y={-168} tief={13} />}
            {dinge.map((x, i) => (
              <g key={i} transform={`translate(${x} ${(i + k * 2) % 5 === 0 ? FAHRBAHN + 9 : F + 1})`}>
                {[
                  <Tricycle key="t" saat={k} f={[P.blau.grund, P.gruen.schatten, P.terra.grund, P.petrol.grund][k % 4]} />,
                  <Mensch key="m" hemd={P.ocker.licht} hose={P.blau.schatten} pose="geht" haar="lang" last="tasche" saat={1} />,
                  <Karren key="k" f={[P.rot.grund, P.petrol.grund][k % 2]} />,
                  <g key="h"><Hund liegt={k % 2 === 0} /><g transform="translate(24 0)"><Mensch hemd={P.petrol.licht} hose={P.holz.schatten} haar="kappe" saat={2} spiegel /></g></g>,
                  <g key="f"><Fahrrad f={[P.rot.grund, P.blau.grund][k % 2]} /></g>,
                ][(i + k * 2) % 5]}
              </g>
            ))}
          </g>
        )
      })}
      {orte.map((o, i) => {
        const x = xHalt(welt, i)
        const w = WAHRZEICHEN_NEU[o]
        return (
          <g key={o}>
            {o !== 'Lapuz' && <g transform={`translate(${x + w.rechts + 2} ${F})`}><Laterne /></g>}
            <g transform={`translate(${x + w.links + 26} ${F})`}><Laterne /></g>
            {o !== 'Lapuz' && <g transform={`translate(${x + 116} ${F})`}><Bank /></g>}
            <Mensch x={x + 104} y={F + 2} hemd={P.rot.licht} hose={P.petrol.schatten} haar="zopf" last={i === 1 ? 'korb' : 'schirm'} saat={i} pose="geht" />
            <Mensch x={x + 132} y={F + 2} hemd={P.blau.licht} hose={P.holz.schatten} haar="hut" saat={i + 1} spiegel />
          </g>
        )
      })}
    </g>
  )
}

/* ---------------- Fahrt ---------------- */

const sanft = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
const stufe = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u) }
const ANFAHREN = 0.34
const BREMSEN = 0.36
const FLAECHE = ANFAHREN / 2 + (1 - ANFAHREN - BREMSEN) + BREMSEN / 2
/** Weg (0–1), Tempo (0–1) und Beschleunigung (−1 bis 1) zum Zeitanteil p */
function fahrprofil(p: number): [number, number, number] {
  const [a, b] = [ANFAHREN, BREMSEN]
  if (p < a) return [(p / 2 - (a / (2 * Math.PI)) * Math.sin((Math.PI * p) / a)) / FLAECHE, 0.5 - 0.5 * Math.cos((Math.PI * p) / a), Math.sin((Math.PI * p) / a)]
  if (p < 1 - b) return [(a / 2 + p - a) / FLAECHE, 1, 0]
  const q = p - (1 - b)
  return [Math.min(1, (a / 2 + (1 - a - b) + q / 2 + (b / (2 * Math.PI)) * Math.sin((Math.PI * q) / b)) / FLAECHE), 0.5 + 0.5 * Math.cos((Math.PI * q) / b), -Math.sin((Math.PI * q) / b) * (a / b)]
}
const RAD_VORN = 58
const RAD_HINTEN = -54

/** Unbewegte Teile: werden nur bei Größenänderung neu aufgebaut */
const Kulisse = memo(function Kulisse({ welt, orte, zonen, ufer, anmelden, teil }: { welt: Welt; orte: string[]; zonen: Zone[]; ufer: Uferhalt['ufer'][]; anmelden: Anmelden; teil: 'hinten' | 'vorn' }) {
  const n = orte.length
  const zone = (f: number) => (x: number) => zonen[Math.max(0, Math.min(n - 1, Math.round(x / f / welt.abstand)))]
  const ebene = (name: keyof typeof FAKTOR, kinder: (von: number, bis: number) => ReactNode) => <Ebene welt={welt} faktor={FAKTOR[name]} n={n} anmelden={anmelden} name={name}>{kinder}</Ebene>
  if (teil === 'vorn')
    return (
      <>
        {ebene('strand', (von, bis) => <Uferlauf halte={orte.map((ort, i) => ({ ort, x: xHalt(welt, i) * FAKTOR.strand, ufer: ufer[i] }))} von={von} bis={bis} unten={welt.unten + 6} />)}
        {ebene('vorn', () => orte.map((o, i) => ufer[i] !== 'kai' && [-1, 1].filter((v) => v < 0 || ufer[i + 1] !== 'kai').map((v) => (
          <g key={o + v} transform={`translate(${xHalt(welt, i) * FAKTOR.vorn + v * (welt.breite / 2 + 4)} ${welt.sicht + 5})`}><Randpflanze b={80} saat={i * 7 + v} spiegel={v > 0} /></g>
        ))))}
      </>
    )
  const teile = abschnitte(welt, orte, zone(1))
  return (
    <>
      {ebene('himmel', (von, bis) => <Himmel von={von} bis={bis} oben={welt.oben} breite={welt.breite} />)}
      {ebene('berge', (von, bis) => <Berge von={von} bis={bis} />)}
      {ebene('hinterland', (von, bis) => <Hinterland von={von} bis={bis} zone={zone(FAKTOR.hinterland)} />)}
      {ebene('hinterhaeuser', (von, bis) => <Hinterhaeuser von={von} bis={bis} zone={zone(FAKTOR.hinterhaeuser)} />)}
      {ebene('mitte', (von, bis) => (
        <>
          <Mitte welt={welt} orte={orte} teile={teile} />
          <Strasse von={von} bis={bis} welt={welt} orte={orte} teile={teile} />
        </>
      ))}
    </>
  )
})

const Schilder = memo(function Schilder({ welt, halte, anmelden, onHalt }: { welt: Welt; halte: HaltInfo[]; anmelden: Anmelden; onHalt?: (i: number) => void }) {
  return (
    <Ebene welt={welt} faktor={1} n={halte.length} anmelden={anmelden} name="schilder">
      {() => halte.map((h, i) => (
        <g key={h.ort} transform={`translate(${xHalt(welt, i) + HALT_DX} ${GEHWEG + 5})`} className={`halt-schild ${h.zustand} ${onHalt ? 'klickbar' : ''}`} onClick={onHalt ? () => onHalt(i) : undefined}>
          <Haltestelle ort={h.ort} thema={h.zustand === 'gesperrt' ? undefined : h.thema} stand={`${h.geschafft}/${h.lektionen}`} zustand={h.zustand} leute={h.zustand === 'aktuell'} />
        </g>
      ))}
    </Ebene>
  )
})

export function SzeneNeu({ halte, position, onAngekommen, untenFrei = 0, massstab = 400, onHalt, still }: { halte: HaltInfo[]; position: number; onAngekommen?: () => void; untenFrei?: number; massstab?: number; onHalt?: (i: number) => void; /** Kamera fest an diese Stelle (0 = erster Halt, 0.5 = dazwischen): nur für Standbilder */ still?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [mass, setMass] = useState<{ b: number; h: number } | null>(null)
  useLayoutEffect(() => {
    const el = ref.current!
    const ro = new ResizeObserver(() => setMass({ b: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const schluessel = halte.map((h) => h.ort).join('|')
  const { orte, zonen, ufer } = useMemo(() => ({ orte: halte.map((h) => h.ort), zonen: halte.map((h) => h.szene.zone), ufer: halte.map((h) => h.szene.ufer as Uferhalt['ufer']) }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [schluessel])
  const welt = useMemo<Welt | null>(() => {
    if (!mass || !mass.b) return null
    const s = Math.min(Math.max(mass.b / massstab, 0.8), 1.7, (mass.h - untenFrei) / MIN_HOEHE)
    const sicht = (untenFrei + 34) / s
    const breite = mass.b / s
    // Genug Platz zwischen den Wahrzeichen für zusammenhängende Häuserreihen
    return { s, breite, sicht, unten: sicht + Math.max(...orte.map((o) => TIEFE[o] ?? 0)), oben: sicht - mass.h / s, abstand: Math.max(700, breite / 2 + 330), hoehePx: mass.h }
  }, [mass, massstab, untenFrei, orte])

  const ebenen = useRef(new Map<SVGSVGElement, [number, number]>())
  const anmelden = useMemo<Anmelden>(() => (el, f, von) => { if (el) ebenen.current.set(el, [f, von]) }, [])
  const jeepEbene = useRef<SVGSVGElement>(null)
  const rauchKamera = useRef<SVGGElement>(null)
  const rauchRef = useRef<SVGGElement>(null)
  const abgas = useRef<Abgas | null>(null)
  if (!abgas.current) abgas.current = new Abgas(() => rauchRef.current)
  useEffect(() => () => abgas.current?.stopp(), [])
  const zustand = useRef({ jeep: 0, winkel: 0, halt: position, faehrt: false })

  const zeichne = (kamera: number, jeep: number, neigung = 0, huepf = 0) => {
    if (!welt) return
    const { s, breite } = welt
    const q = zustand.current
    const u = Math.min(orte.length - 1, Math.max(0, kamera / welt.abstand))
    const [i0, i1] = [Math.floor(u), Math.min(orte.length - 1, Math.floor(u) + 1)]
    const t = (i: number) => TIEFE[orte[i]] ?? 0
    const senkung = t(i0) + (t(i1) - t(i0)) * sanft(u - i0)
    for (const [el, [f, von]] of ebenen.current) {
      if (!el.isConnected) { ebenen.current.delete(el); continue }
      el.style.transform = `translate3d(${(von - kamera * f + breite / 2) * s + RAND_SEITE_PX}px, ${f === FAKTOR.vorn ? 0 : -senkung * s}px, 0)`
    }
    const j = jeepEbene.current
    if (j) {
      const x = (jeep - kamera + breite / 2) * s + RAND_SEITE_PX
      const y = (JEEP_Y - welt.oben - senkung) * s + RAND_OBEN_PX
      j.style.transform = `translate3d(${x - 125 * JEEP_GROESSE * s}px, ${y - 126 * JEEP_GROESSE * s}px, 0)`
      q.winkel += ((jeep - q.jeep) / (13 * JEEP_GROESSE)) * (180 / Math.PI)
      j.querySelectorAll<SVGGElement>('.jeep-rad').forEach((r) => r.setAttribute('transform', `rotate(${q.winkel.toFixed(2)} ${r.dataset.cx} ${r.dataset.cy})`))
      j.querySelector('.jeep-koerper')?.setAttribute('transform', `translate(0 ${huepf.toFixed(3)}) rotate(${neigung.toFixed(3)} 2 -13)`)
    }
    rauchKamera.current?.setAttribute('transform', `translate(${(breite / 2 - kamera).toFixed(2)} ${(-welt.oben - senkung).toFixed(2)})`)
    q.jeep = jeep
  }

  useLayoutEffect(() => {
    if (!welt || zustand.current.faehrt) return
    const x = xHalt(welt, zustand.current.halt)
    zustand.current.jeep = x + JEEP_DX
    if (still !== undefined) zeichne(still * welt.abstand, still * welt.abstand + JEEP_DX)
    else zeichne(x, x + JEEP_DX)
  })

  useEffect(() => {
    if (!welt) return
    const q = zustand.current
    if (position === q.halt) return
    const vonHalt = q.halt
    q.halt = position
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(position - vonHalt) !== 1) {
      const x = xHalt(welt, position)
      zeichne(x, x + JEEP_DX)
      onAngekommen?.()
      return
    }
    const k0 = xHalt(welt, vonHalt)
    const k1 = xHalt(welt, position)
    const strecke = k1 - k0
    const anlassen = 550
    const dauer = 2900 + Math.abs(strecke) * 1.4
    const ausrollen = 900
    const ende = anlassen + dauer
    const g = jeepEbene.current
    const rauch = abgas.current!
    g?.classList.add('faehrt')
    q.faehrt = true
    let [angekommen, id, zuletzt, ausstoss, vornAlt, hintenAlt, t0] = [false, 0, 0, 0, NaN, NaN, 0]
    const stoesse: { t: number; vorn: boolean }[] = []
    const buckel = (x: number) => Math.floor((x - 37) / 150)
    const stoss = (tau: number) => (tau < 0 ? 0 : Math.exp(-tau / 110) * Math.sin((Math.PI * tau) / 130))
    const schritt = (jetzt: number) => {
      t0 ||= jetzt
      const t = jetzt - t0
      const dt = zuletzt ? Math.min(0.05, (t - zuletzt) / 1000) : 0
      zuletzt = t
      const p = Math.min(1, Math.max(0, (t - anlassen) / dauer))
      const [weg, tempo, beschl] = fahrprofil(p)
      const jeep = k0 + JEEP_DX + strecke * weg
      const kamera = k0 + strecke * (weg * 0.75 + sanft(p) * 0.25)
      const motor = stufe(0, 120, t) * (1 - stufe(ende, ende + ausrollen * 0.6, t))
      let huepf = -(motor * (0.32 + 0.6 * tempo)) * (0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 190))
      huepf -= Math.sin(Math.PI * Math.min(1, t / anlassen)) * 0.55 * (0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 110)) + 0.9 * stoss(t - anlassen)
      let neigung = -beschl * 0.9 + Math.sin((2 * Math.PI * t) / 380) * 0.22 * tempo - 1.3 * stoss(t - anlassen)
      const nach = t - ende
      if (nach > 0) neigung += 1.1 * Math.exp(-nach / 230) * Math.sin((2 * Math.PI * nach) / 420)
      const [vornX, hintenX] = [jeep + RAD_VORN * JEEP_GROESSE, jeep + RAD_HINTEN * JEEP_GROESSE]
      if (!Number.isNaN(vornAlt) && buckel(vornX) !== buckel(vornAlt)) stoesse.push({ t, vorn: true })
      if (!Number.isNaN(hintenAlt) && buckel(hintenX) !== buckel(hintenAlt)) stoesse.push({ t, vorn: false })
      vornAlt = vornX
      hintenAlt = hintenX
      for (const st of stoesse) {
        const k = stoss(t - st.t) * (0.4 + 0.6 * tempo)
        neigung += (st.vorn ? -0.9 : 0.9) * k
        huepf -= 1.1 * k
      }
      const [rate, dichte] = t < 160 ? [14, 0.7] : t >= anlassen - 40 && t < anlassen + 260 ? [22, 1] : p > 0 && p < 1 ? [2.5 + 9 * Math.max(0, beschl) + 2.5 * tempo, 0.25 + 0.6 * Math.max(0, beschl)] : [0, 0.3]
      ausstoss += rate * dt
      while (ausstoss >= 1) {
        ausstoss -= 1
        rauch.ausstossen(jeep - 104 * JEEP_GROESSE, JEEP_Y + (huepf - 14) * JEEP_GROESSE, (tempo * strecke) / (dauer / 1000) / FLAECHE, dichte)
      }
      zeichne(kamera, jeep, neigung, huepf)
      if (t >= ende && !angekommen) { angekommen = true; onAngekommen?.() }
      if (t < ende + ausrollen) id = requestAnimationFrame(schritt)
      else {
        g?.classList.remove('faehrt')
        q.faehrt = false
        zeichne(k1, k1 + JEEP_DX)
      }
    }
    id = requestAnimationFrame(schritt)
    return () => {
      cancelAnimationFrame(id)
      g?.classList.remove('faehrt')
      q.faehrt = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [position, welt])

  const js = welt ? JEEP_GROESSE * welt.s : 1
  return (
    <div className="szene szene-neu" ref={ref}>
      {welt && (
        <div className="neu-rahmen" style={{ top: -RAND_OBEN_PX, left: -RAND_SEITE_PX, right: -RAND_SEITE_PX }}>
          <Kulisse welt={welt} orte={orte} zonen={zonen} ufer={ufer} anmelden={anmelden} teil="hinten" />
          <Schilder welt={welt} halte={halte} anmelden={anmelden} onHalt={onHalt} />
          <svg className="neu-ebene" style={{ left: RAND_SEITE_PX, top: RAND_OBEN_PX }} width={welt.breite * welt.s} height={welt.hoehePx} viewBox={`0 0 ${welt.breite} ${welt.hoehePx / welt.s}`} aria-hidden="true">
            <g ref={rauchKamera}><AbgasWolken ref={rauchRef} /></g>
          </svg>
          <svg ref={jeepEbene} className="neu-ebene jeep" width={240 * js} height={134 * js} viewBox="-125 -126 240 134" aria-hidden="true">
            <Jeepney route={(halte[0]?.linie ?? '').toUpperCase()} />
          </svg>
          <Kulisse welt={welt} orte={orte} zonen={zonen} ufer={ufer} anmelden={anmelden} teil="vorn" />
        </div>
      )}
    </div>
  )
}
