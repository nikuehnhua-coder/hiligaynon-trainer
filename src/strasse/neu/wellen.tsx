// Bewegtes Wasser: Am Strand laufen einzelne Wellenzungen versetzt den Sand hinauf, ziehen sich zurück und hinterlassen kurz
// nassen Sand; am Kai schwappt es nur leicht an der Mauer. Jede Zunge ist ein eigenes kleines Bild, das nur verschoben und
// gestaucht wird (das kann die Grafikkarte allein). Sie liegt zwischen dem Ufer und allem, was davor steht.
import type { CSSProperties } from 'react'
import { mische, N } from '../farben'
import { Fl, Li, reihe, z, zufall } from '../bauten/teile'
import { MEER } from './boote'
import { raster } from './raster'
import { bogen, NASS } from './strand'
import type { Verlauf } from './ufer'

const FILM = mische(MEER.licht, N.glas, 0.5)
const FILM_HELL = mische(MEER.licht, N.glas, 0.78)
const GISCHT = mische(N.weiss, N.glas, 0.12)

type Lage = (x: number, y: number) => { left: number; top: number }
/** Zunge der Breite w: vorn (oben) eine gelappte Kante der Höhe h, unten flach im Wasser */
function form(w: number, h: number, saat: number, innen = 0): [number, number][] {
  const n = 12
  return reihe(n + 1, (i) => {
    const t = i / n
    const huelle = Math.pow(Math.sin(Math.PI * t), 0.62)
    const lappen = 0.84 + zufall(saat + i * 2.7) * 0.16 + Math.sin(t * 9 + saat) * 0.07
    return [w * t, h + 3 - (h * huelle * lappen - innen * huelle)]
  })
}
const zu = (p: [number, number][], q: [number, number][]) => bogen(p) + bogen([...q].reverse(), 'L') + 'z'

function Zunge({ x, y, winkel, w, h, s, saat, lage }: { x: number; y: number; winkel: number; w: number; h: number; s: number; saat: number; lage: Lage }) {
  const dauer = 8 + zufall(saat * 1.3) * 5
  const stil = { ...lage(x - w / 2, y - h), '--w': `${winkel.toFixed(1)}deg`, animationDuration: `${dauer.toFixed(1)}s`, animationDelay: `${(-zufall(saat * 2.9) * dauer).toFixed(1)}s` } as CSSProperties
  const mass = { width: w * s, height: (h + 6) * s, viewBox: `0 0 ${z(w)} ${z(h + 6)}`, 'aria-hidden': true as const }
  const vorn = form(w, h, saat)
  const unten: [number, number][] = reihe(7, (i) => [(w * i) / 6, h + 4.6 + Math.sin(i * 1.7 + saat) * 0.8])
  return (
    <>
      <svg className="neu-nass" style={stil} {...mass}><Fl d={zu(form(w, h * 0.98, saat, -0.6), unten)} f={NASS} /></svg>
      <svg className="neu-zunge" style={stil} {...mass}>
        <Fl d={zu(form(w, h, saat, 0.9), unten)} f={FILM} o={0.82} />
        <Fl d={zu(form(w, h, saat, 1.4), form(w, h, saat, h * 0.3 + 1.6))} f={FILM_HELL} o={0.9} />
        <Fl d={zu(vorn, form(w, h, saat + 0.35, 2.2))} f={N.weiss} />
        {/* Schaumnetz und Bläschen hinter der Kante */}
        <Li d={bogen(form(w * 0.7, h * 0.62, saat + 4).map(([a, b]) => [a + w * 0.15, b + h * 0.16] as [number, number]))} f={GISCHT} b={0.9} o={0.75} rund />
        <Fl d={reihe(Math.round(w / 9), (i) => { const t = 0.14 + zufall(saat + i * 3) * 0.72; const r = 0.5 + zufall(saat + i) * 0.7; return `M${z(w * t - r)} ${z(h + 3 - h * Math.sin(Math.PI * t) * (0.35 + zufall(saat + i * 7) * 0.35))}a${z(r)} ${z(r)} 0 1 0 ${z(2 * r)} 0a${z(r)} ${z(r)} 0 1 0 ${z(-2 * r)} 0z` }).join('')} f={N.weiss} />
      </svg>
    </>
  )
}

/** Alles bewegte Wasser zwischen von und bis (Einheiten der Uferebene) */
export function Brandung({ v, von, bis, unten, s, lage, kai }: { v: Verlauf; von: number; bis: number; unten: number; s: number; lage: Lage; kai: (x: number) => boolean }) {
  const k = v.kante
  const strand = raster(von, bis, 44, 7, 1, 0).filter((q) => q.x >= von && q.x < bis && v.sand(q.x) > 0.55 && k(q.x) < unten - 2 && k(q.x) > -6 && !kai(q.x) && !kai(q.x - 60) && !kai(q.x + 60))
  const mauer = raster(von, bis, 62, 3, 1, 0).filter((q) => q.x0 >= von && q.x0 < bis && kai(q.x0) && kai(q.x0 + 62))
  /* Glitzern: kurze Kämme, nur wo wirklich Wasser ist */
  const kaemme = raster(von, bis, 37, 21, 0.85, 0).flatMap((q) => {
    const y0 = Math.max(k(q.x), k(q.x + 16), k(q.x + 32)) + 15
    const y = y0 + zufall(q.i * 7.7) * Math.max(6, unten - y0 - 4)
    return y < unten + 2 && !kai(q.x) ? [{ ...q, y }] : []
  })
  const hafen = raster(von, bis, 46, 23, 0.8, 0).filter((q) => kai(q.x)).map((q) => ({ ...q, y: 15 + zufall(q.i * 3.7) * Math.max(8, unten - 22) }))
  return (
    <>
      {[0, 1, 2].map((g) => {
        const l = [...kaemme, ...hafen].filter((q) => (((q.i % 3) + 3) % 3) === g)
        return l.length > 0 && (
          <svg key={g} className="neu-glitzer" style={{ ...lage(von, 0), animationDelay: `${-g * 1.9 - zufall(von + g) * 2}s` }} width={(bis - von) * s} height={(unten + 4) * s} viewBox={`${von} 0 ${bis - von} ${unten + 4}`} aria-hidden="true">
            <Li d={l.map((q) => `M${z(q.x)} ${z(q.y)}q${z(3 + q.r * 2)} -1.6 ${z(7 + q.r * 4)} 0t${z(6 + q.r * 6)} 0`).join('')} f={N.weiss} b={1.1} rund />
          </svg>
        )
      })}
      {strand.map((q) => {
        const d = 26
        const steil = (k(q.x + d) - k(q.x - d)) / (2 * d)
        const schraeg = Math.min(1, Math.abs(steil) * 3)
        const w = (92 + q.r * 62) * (1 - schraeg * 0.55)
        // die Zunge liegt auf der Verbindungslinie ihrer Enden; so folgt sie jeder Bucht
        const [ya, yb] = [k(q.x - w / 2), k(q.x + w / 2)]
        const tiefer = Math.max(0, (ya + yb) / 2 - k(q.x))
        return <Zunge key={q.i} x={q.x} y={(ya + yb) / 2 - tiefer * 0.4 + 2.6} winkel={(Math.atan2(yb - ya, w) * 180) / Math.PI} w={w} h={(9 + zufall(q.i * 1.9) * 5.5) * (1 - schraeg * 0.25)} s={s} saat={q.i + 500} lage={lage} />
      })}
      {mauer.map((q) => (
        <svg key={`m${q.i}`} className="neu-schwapp" style={{ ...lage(q.x0 - 8, 0), animationDuration: `${(4.4 + q.r * 2.4).toFixed(1)}s`, animationDelay: `${(-zufall(q.i) * 6).toFixed(1)}s` }} width={78 * s} height={13 * s} viewBox="0 0 78 13" aria-hidden="true">
          <Fl d="M0 7q10 -3.4 20 -1.4t20 -0.4t19 0.600t19 1.200q-9 2.800 -19 2.400t-20 0.200t-20 -0.600t-19 -2z" f={FILM} o={0.6} />
          <Fl d="M4 6.800q9 -2.800 17 -1.200q9 -1.400 18 -0.200q10 -1.600 18 0.200q8 -0.200 16 1.400q-9 -0.200 -16 0.200q-9 -0.800 -18 0.400q-9 -1 -18 0.200q-9 -0.600 -17 -1z" f={N.weiss} />
          <Fl d="M14 3.600a1 1 0 1 0 2 0a1 1 0 1 0 -2 0zM51 3a0.800 0.800 0 1 0 1.600 0a0.800 0.800 0 1 0 -1.600 0z" f={N.weiss} />
        </svg>
      ))}
    </>
  )
}
