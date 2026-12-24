// Stilles Wasser von Teichen und Flüssen: Tiefe, Spiegelung, Ringe und Pflanzen, die nach vorn größer werden.
import { mische, N, P } from '../farben'
import { blattAuf, Fl, Li, reihe, stufen, z, zufall } from '../bauten/teile'
import type { Stufen } from '../bauten/teile'
import { rausch } from './kontur'
import { GRAS, LAUB } from './natur'
import { raster, zug } from './raster'

const LILA = stufen(mische(P.blau.licht, P.rot.licht, 0.42))
const BLATT = stufen(mische(GRAS.grund, P.petrol.grund, 0.16))

/** Schwimmblatt mit Kerbe und heller Kante, von schräg oben */
const seeblatt = (x: number, y: number, r: number, w: number) => {
  const p = reihe(13, (i) => { const a = w + 0.28 + (i / 12) * 5.7; return `L${z(x + Math.cos(a) * r)} ${z(y + Math.sin(a) * r * 0.34)}` }).join('')
  return `M${z(x + Math.cos(w) * r * 0.18)} ${z(y)}${p}z`
}
export function Seerosen({ x, y, g, saat }: { x: number; y: number; g: number; saat: number }) {
  const l = reihe(5 + Math.floor(zufall(saat) * 4), (i) => ({ x: x + (zufall(saat + i * 1.7) - 0.5) * 50 * g, y: y + (zufall(saat + i * 3.1) - 0.5) * 13 * g, r: (4.4 + zufall(saat + i * 5.3) * 3.4) * g, w: zufall(saat + i * 7.7) * 6.2 })).sort((a, b) => a.y - b.y)
  const bl = l.filter((_, i) => i % 3 === 1)
  return (
    <g>
      <Fl d={l.map((q) => seeblatt(q.x - 0.6 * g, q.y + 1.1 * g, q.r, q.w)).join('')} f={BLATT.tief} o={0.55} />
      <Fl d={l.map((q) => seeblatt(q.x, q.y, q.r, q.w)).join('')} f={BLATT.licht} />
      <Fl d={l.map((q) => seeblatt(q.x - q.r * 0.1, q.y + q.r * 0.05, q.r * 0.78, q.w)).join('')} f={BLATT.grund} />
      {bl.map((q, i) => { const [bx, by, f] = [q.x + q.r * 0.5, q.y - q.r * 0.2, (i + Math.floor(saat)) % 2 ? P.rot.licht : N.weiss]; return <g key={i}><Fl d={[180, 208, 332, 360].map((w) => blattAuf(bx, by, w, 5.4 * g, 1.7 * g)).join('')} f={mische(f, P.rot.grund, 0.22)} /><Fl d={[232, 270, 308].map((w) => blattAuf(bx, by, w, 5.6 * g, 1.9 * g)).join('')} f={f} /><circle cx={z(bx)} cy={z(by - 1.6 * g)} r={z(0.9 * g)} fill={P.ocker.licht} /></g> })}
    </g>
  )
}
/** Treibende Wasserhyazinthen: dichte Rosetten, fliederfarbene Blütenkerzen */
export function Hyazinthen({ x, y, g, saat }: { x: number; y: number; g: number; saat: number }) {
  const n = 7 + Math.floor(zufall(saat) * 6)
  const l = reihe(n, (i) => ({ x: x + (i / (n - 1) - 0.5) * 62 * g, y: y + (zufall(saat + i * 3.3) - 0.5) * 9 * g, h: (0.8 + zufall(saat + i * 5.1) * 0.5) * g, i })).sort((a, b) => a.y - b.y)
  const lof = (q: (typeof l)[0], w: number, r: number, b: number) => blattAuf(q.x, q.y, w, r * q.h, b * q.h)
  return (
    <g>
      <Fl d={`M${z(x - 37 * g)} ${z(y + 2)}q${z(18 * g)} ${z(-6 * g)} ${z(38 * g)} ${z(-4 * g)}t${z(37 * g)} ${z(5 * g)}q${z(-20 * g)} ${z(7 * g)} ${z(-40 * g)} ${z(5 * g)}t${z(-35 * g)} ${z(-6 * g)}z`} f={P.petrol.schatten} o={0.5} />
      {l.map((q) => (
        <g key={q.i}>
          <Fl d={[172, 204, 330, 8].map((w) => lof(q, w, 9, 3.4)).join('')} f={LAUB.schatten} /><Fl d={[228, 312].map((w) => lof(q, w, 10, 3.8)).join('')} f={LAUB.grund} /><Fl d={[256, 288].map((w) => lof(q, w, 9.4, 3.2)).join('')} f={GRAS.licht} />
          {q.i % 3 === 1 && <><Li d={`M${z(q.x)} ${z(q.y)}v${z(-13 * q.h)}`} f={LAUB.licht} b={0.9 * g} /><Fl d={reihe(6, (k) => blattAuf(q.x, q.y - (8 + k * 1.4) * q.h, k % 2 ? 325 : 215, 3.6 * q.h, 1.5 * q.h)).join('')} f={LILA.licht} /><Fl d={reihe(4, (k) => blattAuf(q.x, q.y - (8.5 + k * 1.9) * q.h, 270, 3 * q.h, 1.2 * q.h)).join('')} f={LILA.kante} /></>}
        </g>
      ))}
    </g>
  )
}

/** Stilles Wasser ab `kante(x)` bis u: nach vorn dunkler in weichen Lagen, helle Spiegelstriche, Ringe, Pflanzeninseln.
 *  `da` = Maß 0–1, wie weit das Wasser an der Stelle offen ist (am Rand keine Pflanzen). */
export function Stillwasser({ von, bis, u, kante, s, art, saat, frei }: { von: number; bis: number; u: number; kante: (x: number) => number; s: Stufen; art: 'teich' | 'see' | 'fluss'; saat: number; frei?: (x: number, y: number) => boolean }) {
  const offen = (x: number, y: number, r: number) => y > kante(x - r) + 7 && y > kante(x + r) + 7
  const lagen = [0, 1, 2].map((k) => ({ y: 17 + k * 15, f: mische(s.grund, s.schatten, 0.3 + k * 0.3) }))
  // Teiche sieht man nie tiefer als etwa 68 Einheiten: Dort soll alles liegen, was sie belebt
  const sicht = art === 'fluss' ? u : Math.min(u, 68)
  const inseln = raster(von, bis, art === 'fluss' ? 236 : art === 'see' ? 82 : 168, 41 + saat % 7, art === 'see' ? 0.95 : 0.82, 60).map((q) => ({ ...q, y: 24 + (art === 'fluss' ? zufall(q.i * 4.7 + saat) * Math.max(10, u - 34) : ((((q.i * 0.618) % 1) + 1) % 1) * Math.max(10, Math.min(40, u - 30))) }))
  return (
    <g>
      {art !== 'fluss' && lagen.map(({ y, f }, k) => y < u && <Fl key={k} d={`M${z(von)} ${z(u)}` + zug(von, bis, (x) => Math.max(Math.min(u, kante(x) + y - 4), Math.min(u, y + (rausch(x, 53, 11 + k + saat) - 0.5) * 9)), 7) + `V${z(u)}z`} f={f} />)}
      <Fl d={raster(von, bis, art === 'see' ? 19 : 34, 61, 0.9, 30).map((q) => { const y = 14 + zufall(q.i * 3.1) * (sicht - 14); const w = (8 + q.r * 15) * (0.7 + y / 60); return offen(q.x + w / 2, y, w / 2) ? `M${z(q.x)} ${z(y)}q${z(w / 2)} ${z(-1.1 - y / 60)} ${z(w)} 0q${z(-w / 2)} ${z(0.5 + y / 90)} ${z(-w)} 0z` : '' }).join('')} f={mische(s.licht, s.grund, 0.25)} />
      <Fl d={raster(von, bis, 57, 67, 0.7, 30).map((q) => { const y = 16 + zufall(q.i * 5.3) * (sicht - 18); const w = 5 + q.r * 11; return offen(q.x + w / 2, y, w / 2) ? `M${z(q.x)} ${z(y)}h${z(w)}l-1.6 0.9h${z(-w)}z` : '' }).join('')} f={mische(s.kante, N.weiss, 0.6)} o={0.8} />
      <Fl d={raster(von, bis, 11, 79, 0.9, 30).map((q) => { const y = 24 + zufall(q.i * 2.9) * Math.max(4, Math.min(66, u - 24)); const w = 6 + q.r * 12; return y < u + 2 && offen(q.x + w / 2, y, w / 2) ? `M${z(q.x)} ${z(y)}q${z(w / 2)} -1.4 ${z(w)} 0q${z(-w / 2)} 0.5 ${z(-w)} 0z` : '' }).join('')} f={mische(s.licht, s.kante, 0.25)} o={0.75} />
      {/* Je nach Bildschirm endet das Bild hier irgendwo: überall sanfte Wellen, nirgends nur glatte Farbe */}
      {art !== 'fluss' && [0, 1].map((k) => <Fl key={`u${k}`} d={raster(von, bis, 9, 97 + k * 5, 0.9, 30).map((q) => { const y = 38 + zufall(q.i * 4.1 + k) * Math.max(4, u - 40); const w = 11 + q.r * 15; return offen(q.x + w / 2, y, w / 2) ? `M${z(q.x)} ${z(y)}q${z(w / 2)} -2 ${z(w)} 0q${z(-w / 2)} 1.500 ${z(-w)} 0z` : '' }).join('')} f={k ? s.licht : s.tief} o={k ? 0.6 : 0.5} />)}
      {/* Bäume und Himmel spiegeln sich: weiche dunkle und helle Schlieren */}
      {art === 'see' && [0, 1].map((k) => <Fl key={k} d={raster(von, bis, 38, 91 + k * 6, 0.9, 40).map((q) => { const y = 33 + zufall(q.i * 6.1 + k) * Math.min(30, Math.max(4, u - 36)); const w = 16 + q.r * 20; return offen(q.x + w / 2, y, w / 2) ? `M${z(q.x)} ${z(y)}q${z(w * 0.25)} -2 ${z(w * 0.5)} -0.600t${z(w * 0.5)} 0.200q${z(-w * 0.2)} 2.200 ${z(-w * 0.52)} 1.500t${z(-w * 0.48)} -1.100z` : '' }).join('')} f={k ? mische(s.licht, s.grund, 0.4) : mische(s.schatten, LAUB.schatten, 0.45)} o={0.75} />)}
      {/* Ringe, wo Fische schnappen */}
      <Li d={raster(von, bis, 214, 73, 0.8, 30).map((q) => { const y = 24 + zufall(q.i * 7.3) * (u - 32); return offen(q.x, y, 16) ? [5, 10, 15].map((r) => `M${z(q.x - r)} ${z(y)}a${r} ${z(r * 0.3)} 0 1 0 ${2 * r} 0a${r} ${z(r * 0.3)} 0 1 0 ${-2 * r} 0`).join('') : '' }).join('')} f={mische(s.kante, s.licht, 0.4)} b={0.6} />
      {inseln.filter((q) => offen(q.x, q.y, 34) && (frei?.(q.x, q.y) ?? true)).sort((a, b) => a.y - b.y).map((q) => { const g = 0.72 + q.y / 75; return art === 'fluss' ? <Hyazinthen key={q.i} x={q.x} y={q.y} g={g} saat={q.i * 3 + saat} /> : <Seerosen key={q.i} x={q.x} y={q.y} g={g} saat={q.i * 3 + saat} /> })}
    </g>
  )
}
