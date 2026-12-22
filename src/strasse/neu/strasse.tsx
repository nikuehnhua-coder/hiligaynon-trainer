// Straße im neuen Stil: Gehweg, Bordstein, Fahrbahn und alles, was darauf steht. Höhen wie in Szene.tsx.
import { mische, N, P, ton } from '../farben'
import { BETON, BLECH, EISEN, Fahnen, Fl, fleck, GlasSchatten, HOLZ, INNEN, LAMPE, Li, re, reihe, Spiegel, STEIN, Steine, stufen, Text, Wurf, z, zufall } from '../bauten/teile'
import { Busch, graeser, LAUB, Mensch } from './natur'

export const SAND = -22
export const MAUER = -28
export const FAHRBAHN = -64
export const GEHWEG = -72

const ASPHALT = stufen(mische(N.asphalt, P.holz.grund, 0.1))
const PFLASTER = stufen(ton(P.creme.schatten, 0.05, 0.62))
const R = stufen(P.rot.grund)
const T = stufen(P.petrol.grund)
const O = stufen(P.ocker.grund)
const CREME = stufen(ton(P.creme.grund, 0.02, 0.8))
const SCHATTEN = '#2c3a3a'

/** Stellen mit festem Zufall, im Mittel alle `schritt` Einheiten */
const stellen = (von: number, bis: number, schritt: number, saat: number, dichte = 1) => {
  const l: { x: number; r: number; i: number }[] = []
  for (let i = Math.floor(von / schritt); i * schritt < bis; i++) if (zufall(i * 3.1 + saat) < dichte) l.push({ x: i * schritt + zufall(i * 5.7 + saat) * schritt * 0.7, r: zufall(i * 9.3 + saat), i })
  return l
}

export function Strassenband({ von, bis }: { von: number; bis: number }) {
  const b = bis - von
  const y0 = FAHRBAHN + 2
  const mitte = (y0 + MAUER) / 2
  const riss = (x: number, y: number, s: number) => {
    let d = `M${z(x)} ${z(y)}`
    for (let k = 1; k < 6; k++) d += `L${z(x + k * 6)} ${z(y + (zufall(s + k * 3) - 0.5) * 5)}`
    return d + `M${z(x + 12)} ${z(y)}l4 ${z(4 + zufall(s) * 2)}l5 1`
  }
  return (
    <g>
      {/* Gehweg: Platten, zum Bordstein hin heller */}
      <Fl d={re(von, GEHWEG, b, FAHRBAHN - GEHWEG)} f={PFLASTER.grund} />
      <Fl d={re(von, GEHWEG, b, 1.6)} f={PFLASTER.schatten} />
      <Fl d={stellen(von, bis, 13, 2).map((s) => { const x = s.i * 13; return `M${x} ${GEHWEG}l-3 ${FAHRBAHN - GEHWEG}h0.7l3 ${GEHWEG - FAHRBAHN}z` }).join('') + re(von, GEHWEG + 4, b, 0.5)} f={PFLASTER.schatten} />
      <Fl d={stellen(von, bis, 26, 7, 0.55).map((s) => { const x = s.i * 26; return `M${x - 1.6} ${GEHWEG + 4.4}h12.4l-1.4 3.4h-12.4z` }).join('')} f={PFLASTER.licht} />
      <Fl d={stellen(von, bis, 39, 17, 0.5).map((s) => { const x = s.i * 39; return `M${x} ${GEHWEG + 1.6}h12.4l-0.8 2.4h-12.4z` }).join('')} f={mische(PFLASTER.schatten, PFLASTER.grund, 0.4)} />
      {/* Bordstein */}
      <Fl d={re(von, FAHRBAHN - 0.6, b, 1.4)} f={CREME.kante} />
      <Fl d={re(von, FAHRBAHN + 0.8, b, 3)} f={BETON.schatten} />
      <Fl d={stellen(von, bis, 26, 1).map((s) => re(s.i * 26, FAHRBAHN + 0.8, 13, 3)).join('')} f={BETON.grund} />
      <Fl d={stellen(von, bis, 13, 1).map((s) => re(s.i * 13, FAHRBAHN - 0.6, 0.6, 4.4)).join('')} f={BETON.tief} />

      {/* Fahrbahn: Rinne dunkel, zwei hell gefahrene Spuren */}
      <Fl d={re(von, y0 + 1.8, b, MAUER - y0 - 1.6)} f={ASPHALT.grund} />
      <Fl d={re(von, y0 + 1.8, b, 2.6)} f={ASPHALT.tief} />
      <Fl d={re(von, y0 + 4.4, b, 1.4)} f={ASPHALT.schatten} />
      <Fl d={re(von, y0 + 9, b, 3.2) + re(von, mitte + 6, b, 3.4) + re(von, MAUER - 5, b, 2.6)} f={mische(ASPHALT.licht, ASPHALT.grund, 0.55)} />
      <Fl d={re(von, MAUER - 1.6, b, 1.6)} f={ASPHALT.schatten} />
      {/* Körnung */}
      <Fl d={stellen(von, bis, 7, 41, 0.8).map((s) => re(s.x, y0 + 6 + zufall(s.i * 2.3) * 24, 1.1 + s.r, 0.6)).join('')} f={ASPHALT.licht} />
      <Fl d={stellen(von, bis, 9, 43, 0.8).map((s) => re(s.x, y0 + 6 + zufall(s.i * 4.3) * 24, 1 + s.r * 1.4, 0.6)).join('')} f={ASPHALT.schatten} />
      {/* Flicken: mit Teernaht */}
      {stellen(von, bis, 190, 5, 0.75).map((s) => {
        const [x, y, w] = [s.x, y0 + 7 + s.r * 9, 26 + s.r * 20]
        return (
          <g key={s.i}>
            <Fl d={`M${z(x)} ${z(y)}h${z(w)}l-3 9h${z(-w)}z`} f={ASPHALT.tief} o={0.7} />
            <Fl d={`M${z(x + 0.6)} ${z(y + 0.8)}h${z(w - 1.4)}l-2.6 7.4h${z(-w + 1.4)}z`} f={mische(ASPHALT.schatten, ASPHALT.grund, 0.35)} />
          </g>
        )
      })}
      <Li d={stellen(von, bis, 124, 8, 0.7).map((s) => riss(s.x, y0 + 9 + s.r * 16, s.i)).join('')} f={ASPHALT.tief} b={0.7} />
      {/* Mittellinie: abgefahrene Farbe */}
      <Fl d={stellen(von, bis, 40, 3).map((s) => { const x = s.i * 40; return `M${x} ${z(mitte - 1)}h22l-0.8 2.2h-22z` }).join('')} f={ton(P.ocker.licht, 0.03, 0.75)} />
      <Fl d={stellen(von, bis, 40, 3).map((s) => re(s.i * 40 + 3 + s.r * 9, mitte - 1, 1.6 + s.r * 2, 2.2) + re(s.i * 40 + 15 + s.r * 4, mitte + 0.4, 3, 0.8)).join('')} f={ASPHALT.grund} />
      {/* Gullydeckel und Rinneneinlauf */}
      {stellen(von, bis, 330, 12).map((s) => (
        <g key={s.i}>
          <ellipse cx={z(s.x)} cy={y0 + 24} rx="8.4" ry="2.7" fill={ASPHALT.tief} />
          <ellipse cx={z(s.x)} cy={y0 + 23.5} rx="7.4" ry="2.2" fill={EISEN.licht} />
          <Fl d={reihe(5, (i) => re(s.x - 5 + i * 2.2, y0 + 22.2, 1, 2.6)).join('')} f={EISEN.schatten} />
          <Fl d={re(s.x + 86, FAHRBAHN + 1.4, 15, 3.4)} f={EISEN.dunkel} />
          <Fl d={reihe(5, (i) => re(s.x + 87.4 + i * 2.8, FAHRBAHN + 1.4, 1.2, 3.4)).join('')} f={BLECH.schatten} />
        </g>
      ))}
      {/* Pfützen spiegeln den Himmel */}
      {stellen(von, bis, 410, 21, 0.7).map((s) => (
        <g key={s.i}>
          <path d={fleck(s.x, y0 + 7.4, 26, 3.6, s.i + 3, 13)} fill={ASPHALT.tief} />
          <path d={fleck(s.x + 0.8, y0 + 7.8, 23.6, 2.6, s.i + 3, 13)} fill={mische(N.glas, ASPHALT.grund, 0.3)} />
        </g>
      ))}
      {/* Laub und Gras am Bordstein */}
      <Fl d={stellen(von, bis, 47, 31, 0.5).map((s) => graeser(s.x, s.x + 6, FAHRBAHN + 4.4, 4, s.i, 1)).join('')} f={LAUB.grund} />
      <Fl d={stellen(von, bis, 21, 33, 0.35).map((s) => `M${z(s.x)} ${y0 + 4}l2 -1l1.6 0.8l-1.8 0.8z`).join('')} f={P.ocker.licht} />
    </g>
  )
}

/** Zebrastreifen quer über die Fahrbahn */
export const Zebra = ({ x }: { x: number }) => (
  <g>
    <Fl d={reihe(6, (i) => `M${x + i * 9 + 4} ${FAHRBAHN + 7}h5l-4.4 ${MAUER - FAHRBAHN - 8.6}h-6.4z`).join('')} f={N.weiss} />
    <Fl d={reihe(6, (i) => re(x + i * 9 + 1 - zufall(i) * 1.4, FAHRBAHN + 11 + zufall(i + 4) * 16, 3.4, 1.2) + re(x + i * 9 + 3, FAHRBAHN + 12 + zufall(i + 7) * 12, 2, 0.8)).join('')} f={ASPHALT.grund} />
  </g>
)

/* ---------------- Strommast und Leitungen ---------------- */

export function Mast({ h = 150, saat = 1, trafo }: { h?: number; saat?: number; trafo?: boolean }) {
  return (
    <g>
      <path d="M3 1.6l-26 3.4h-5l24 -5z" fill={SCHATTEN} opacity="0.2" />
      <path d={`M-3 1V${-h}h5.4V1z`} fill={BETON.grund} />
      <path d={`M-3 1V${-h}h1.6V1z`} fill={BETON.schatten} />
      <path d={`M1.4 1V${-h}h1V1z`} fill={BETON.kante} />
      <Fl d={re(-3, -34, 5.4, 6) + re(-3, -22, 5.4, 6)} f={O.grund} />
      <Fl d={re(-3, -28, 5.4, 6)} f={N.dunkel} />
      <Fl d={re(-4, -58, 7.4, 12)} f={CREME.kante} />
      <Fl d={re(-4, -58, 7.4, 3) + re(-2.6, -53, 4.6, 0.8) + re(-2.6, -51, 3.4, 0.8)} f={[P.blau.grund, P.rot.grund][saat % 2]} />
      {/* Querträger mit Isolatoren */}
      {[0, 13].map((d) => (
        <g key={d}>
          <Fl d={re(-17 + d * 0.3, -h + 7 + d, 34 - d * 0.6, 3)} f={HOLZ.schatten} />
          <Fl d={re(-17 + d * 0.3, -h + 7 + d, 34 - d * 0.6, 0.9)} f={HOLZ.kante} />
          <Fl d={[-15, -7, 7, 15].map((x) => `M${x * (1 - d * 0.018) - 1.2} ${-h + 7 + d}l0.4 -4h1.6l0.4 4z`).join('')} f={N.weiss} />
        </g>
      ))}
      <Li d={`M-12 ${-h + 9.6}L-1 ${-h + 19}M12 ${-h + 9.6}L1 ${-h + 19}`} f={EISEN.licht} b={0.9} />
      {trafo && (
        <g>
          <Fl d={re(3, -h + 28, 13, 19)} f={BLECH.grund} />
          <Fl d={re(3, -h + 28, 3.6, 19)} f={BLECH.tief} />
          <Fl d={re(12.6, -h + 28, 3.4, 19)} f={BLECH.kante} />
          <Fl d={re(2, -h + 26.6, 15, 2.4)} f={BLECH.licht} />
          <Fl d={reihe(4, (i) => re(7 + i * 1.6, -h + 32, 0.8, 11)).join('')} f={BLECH.schatten} />
          <Fl d={re(5, -h + 23, 1.6, 4) + re(11, -h + 23, 1.6, 4)} f={P.terra.grund} />
        </g>
      )}
      {/* Kabelwust: aufgerollte Reste, Verteilerkasten */}
      <Li d={`M-7 ${-h + 40}m-6 0a6 4 0 1 0 12 0a6 4 0 1 0 -12 0M-6 ${-h + 42}m-5 0a5 4.6 0 1 0 10 0a5 4.6 0 1 0 -10 0M-9 ${-h + 38}m-3 0a4 5 0 1 0 8 0a4 5 0 1 0 -8 0`} f={EISEN.grund} b={0.8} />
      <Li d={`M-3 ${-h + 22}q-9 9 -4 18M2 ${-h + 20}q-3 20 -1 60`} f={EISEN.schatten} b={0.8} />
      <Fl d={re(-6, -h + 58, 6, 9)} f={BLECH.licht} />
      <Fl d={re(-6, -h + 58, 1.6, 9)} f={BLECH.schatten} />
      <Fahnen l={[[-2.6, -h + 48, 3.6, 40]]} auf={BETON.grund} o={0.3} />
    </g>
  )
}

/** Leitungen zwischen zwei Masten: vier oben gespannt, darunter ein durchhängendes Bündel */
export function Leitung({ x0, x1, y, h }: { x0: number; x1: number; y: number; h: number }) {
  const m = (x0 + x1) / 2
  const s = (x1 - x0) * 0.05
  return (
    <g>
      <Li d={[-15, -7, 7, 15].map((d) => `M${x0 + d} ${y - h + 3}Q${m + d} ${z(y - h + 3 + s * 1.6)} ${x1 + d} ${y - h + 3}`).join('')} f={EISEN.grund} b={0.55} />
      <Li d={[0, 2].map((d, i) => `M${x0} ${y - h + 25 + d}Q${m + i * 11 - 6} ${z(y - h + 27 + d + s * (1.5 + i * 0.5))} ${x1} ${y - h + 25 + d * 0.7}`).join('')} f={EISEN.grund} b={0.7} />
    </g>
  )
}

/** Fiesta-Wimpel an durchhängender Schnur */
export function Wimpel({ x0, x1, y, tief = 22 }: { x0: number; x1: number; y: number; tief?: number }) {
  const n = Math.round((x1 - x0) / 9)
  const p = (t: number) => [x0 + (x1 - x0) * t, y + tief * 4 * t * (1 - t)]
  const f = [P.rot.grund, P.ocker.licht, P.petrol.grund, N.weiss, P.blau.grund, P.rot.licht]
  return (
    <g>
      {f.map((c, k) => (
        <g key={k}>
          <Fl d={reihe(n, (i) => { if (i % 6 !== k) return ''; const [a, b] = p((i + 0.14) / n); const [c2, d] = p((i + 0.86) / n); return `M${z(a)} ${z(b)}L${z(c2)} ${z(d)}L${z((a + c2) / 2)} ${z((b + d) / 2 + 8.4)}z` }).join('')} f={c} />
          <Fl d={reihe(n, (i) => { if (i % 6 !== k) return ''; const [a, b] = p((i + 0.14) / n); const [c2, d] = p((i + 0.86) / n); return `M${z(a)} ${z(b)}L${z(a + (c2 - a) * 0.4)} ${z(b + (d - b) * 0.4)}L${z((a + c2) / 2)} ${z((b + d) / 2 + 8.4)}z` }).join('')} f={ton(c, -0.09)} />
        </g>
      ))}
      <Li d={`M${x0} ${y}Q${(x0 + x1) / 2} ${y + tief * 2} ${x1} ${y}`} f={EISEN.grund} b={0.6} />
    </g>
  )
}

/* ---------------- Haltestelle ---------------- */

export function Haltestelle({ ort, thema, stand, zustand, start, leute }: { ort: string; thema?: string; stand?: string; zustand: 'aktuell' | 'fertig' | 'gesperrt'; start?: boolean; leute?: boolean }) {
  const grau = zustand === 'gesperrt'
  const g = stufen('#c3bbac')
  const D = grau ? g : T
  const E = grau ? stufen('#aaa294') : EISEN
  const rand = grau ? g : R
  const text = thema ? `${thema}${stand ? ` · ${stand}` : ''}` : ''
  let zeilen = text ? [text] : []
  if (thema && text.length > 21 && thema.includes(' ')) {
    const w = thema.split(' ')
    const k = w.reduce((best, _, i) => (i > 0 && Math.abs(w.slice(0, i).join(' ').length - thema.length / 2) < Math.abs(w.slice(0, best).join(' ').length - thema.length / 2) ? i : best), 1)
    zeilen = [w.slice(0, k).join(' '), w.slice(k).join(' ') + (stand ? ` · ${stand}` : '')]
  }
  const extra = zeilen.length > 1 ? 11 : 0
  const sb = Math.max(80, ort.length * 9.6 + 24, ...zeilen.map((q) => q.length * 5.4 + 20))
  const [o, h] = [-124 - extra, (thema ? 44 : 32) + extra]
  return (
    <g>
      <path d="M-32 1.6h64l-10 3.4h-66z" fill={SCHATTEN} opacity="0.2" />
      {/* Wartehäuschen: Glasrückwand, Aushang, Bank, Blechdach mit Tiefe */}
      <Fl d={re(-25, -46, 50, 34)} f={grau ? '#ddd6c8' : mische(N.glas, P.petrol.licht, 0.25)} o={0.82} />
      <Spiegel x={-24} y={-45} b={48} h={32} o={0.35} />
      <Fl d={re(-25, -12, 50, 1.6) + re(-1, -46, 1.2, 34)} f={E.licht} />
      <Fl d={re(6, -41, 15, 21)} f={E.schatten} />
      <Fl d={re(7, -40, 13, 19)} f={grau ? '#e9e2d5' : CREME.kante} />
      <Fl d={re(8.6, -38, 9.8, 7)} f={grau ? g.grund : P.ocker.licht} />
      <Fl d={reihe(4, (i) => re(8.6, -29 + i * 2.2, 9.8 - (i % 2) * 3, 0.9)).join('')} f={rand.licht} />
      <Fl d={re(-28, -48, 3, 49) + re(25, -48, 3, 49)} f={E.grund} />
      <Fl d={re(-28, -48, 0.9, 49) + re(25, -48, 0.9, 49)} f={E.tief} />
      <Fl d={re(-25.8, -48, 0.7, 49) + re(27.3, -48, 0.7, 49)} f={E.kante} />
      <Fl d={re(-23, -12.4, 45, 2.6)} f={grau ? g.grund : HOLZ.licht} />
      <Fl d={re(-23, -12.4, 45, 0.8)} f={grau ? g.kante : HOLZ.kante} />
      <Fl d={re(-23, -9.8, 45, 0.9)} f={grau ? g.tief : HOLZ.dunkel} />
      <Fl d={re(-19, -9, 2, 9.6) + re(17, -9, 2, 9.6)} f={E.grund} />
      {leute && (
        <>
          <Mensch x={-13} y={1} hemd={P.rot.licht} hose={P.blau.schatten} haar="lang" last="tasche" saat={1} />
          <Mensch x={1} y={0} hemd={P.ocker.licht} hose={P.petrol.schatten} pose="sitzt" saat={2} />
        </>
      )}
      <path d="M-29 -57h58l6 8.4H-35z" fill={D.grund} />
      <Fl d={reihe(9, (i) => `M${z(-26 + i * 6.6)} -57h1.4l${z(0.6 + (i - 4) * 0.36)} 8.4h-1.8z`).join('')} f={D.schatten} />
      <path d="M-29 -57h58l0.8 1.2h-59.6z" fill={D.kante} />
      <Fl d={re(-35, -48.6, 70, 2.8)} f={D.tief} />
      <Fl d={re(-35, -48.6, 70, 0.8)} f={rand.licht} />
      <Fl d={re(-25, -45.8, 50, 4)} f={N.dunkel} o={grau ? 0.12 : 0.3} />
      {/* Schild */}
      <Fl d={re(-1.8, -92, 3.6, 36)} f={E.grund} />
      <Fl d={re(0.9, -92, 0.9, 36)} f={E.kante} />
      <rect x={-sb / 2 - 1.4} y={o + 2.4} width={sb} height={h} rx="8" fill={SCHATTEN} opacity="0.28" />
      <rect x={-sb / 2} y={o} width={sb} height={h} rx="8" fill={rand.schatten} />
      <rect x={-sb / 2} y={o} width={sb} height={h - 1.4} rx="8" fill={rand.grund} />
      <path d={`M${-sb / 2 + 8} ${o}h${sb - 16}q4 0 6 2.4q-3 -1.2 -6 -1.2h${-sb + 16}q-3 0 -6 1.2q2 -2.4 6 -2.4z`} fill={rand.kante} />
      <rect x={-sb / 2 + 3} y={o + 3} width={sb - 6} height={h - 7} rx="5.6" fill={grau ? '#e9e2d5' : CREME.licht} />
      <text x="0" y={o + (thema ? 20.4 : 20)} textAnchor="middle" className="schild-ort" fill={grau ? '#978e7e' : N.dunkel}>{ort}</text>
      {thema && (
        <text textAnchor="middle" className="schild-thema" fill={grau ? '#978e7e' : R.grund}>
          {zeilen.map((q, k) => <tspan key={k} x="0" y={o + 33 + k * 11}>{q}</tspan>)}
        </text>
      )}
      {zustand === 'fertig' && !start && (
        <g transform={`translate(${sb / 2 - 7} ${o + 1})`}>
          <circle r="8.6" fill={T.schatten} />
          <circle cy="-0.7" r="8.4" fill={T.grund} />
          <path d="M-4 -0.4l2.8 2.8l5.2 -5.6" stroke={N.weiss} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {grau && !start && (
        <g transform={`translate(${sb / 2 - 8} ${o + 1})`}>
          <circle r="8" fill={g.schatten} />
          <circle cy="-0.6" r="7.8" fill="#d6cebf" />
          <rect x="-3.6" y="-1.8" width="7.2" height="5.6" rx="1.2" fill="#978e7e" />
          <path d="M-2.2 -1.8v-1.6a2.2 2.2 0 0 1 4.4 0v1.6" stroke="#978e7e" strokeWidth="1.4" fill="none" />
        </g>
      )}
    </g>
  )
}

/* ---------------- Fahrzeuge und Stände ---------------- */

const Reifen = ({ x, r = 6 }: { x: number; r?: number }) => (
  <g>
    <circle cx={x} cy={-r} r={r} fill="#22302f" />
    <circle cx={x} cy={-r} r={r * 0.68} fill="#3c4b4a" />
    <circle cx={x} cy={-r} r={r * 0.6} fill={BLECH.licht} />
    <Li d={reihe(4, (i) => { const w = (i * Math.PI) / 4 + 0.3; return `M${z(x - Math.cos(w) * r * 0.6)} ${z(-r - Math.sin(w) * r * 0.6)}L${z(x + Math.cos(w) * r * 0.6)} ${z(-r + Math.sin(w) * r * 0.6)}` }).join('')} f="#22302f" b={0.7} />
    <circle cx={x} cy={-r} r={r * 0.2} fill={EISEN.grund} />
  </g>
)

/** Tricycle nach rechts: Beiwagen mit Dach vorn im Bild, Motorrad dahinter */
export function Tricycle({ f = P.blau.grund, saat = 1, gast }: { f?: string; saat?: number; gast?: boolean }) {
  const s = stufen(f)
  const h = stufen([P.ocker.licht, P.rot.licht, P.petrol.licht][saat % 3])
  return (
    <g>
      <path d="M-28 1q20 -2.4 56 0l-8 2.6h-52z" fill={SCHATTEN} opacity="0.26" />
      {/* Motorrad */}
      <Reifen x={25} />
      <Fl d="M8 -9h12l4 -9h-3l-3 4H8z" f={EISEN.grund} />
      <path d="M6 -20q8 -4 14 0l-1 6H7z" fill={R.grund} />
      <path d="M6 -20q8 -4 14 0l-0.3 1.6q-7 -3 -13.4 0z" fill={R.kante} />
      <Li d="M25 -6L20.4 -25M18 -27l5 1.4" f={BLECH.licht} b={1.4} />
      <circle cx="23.4" cy="-21.4" r="2" fill={BLECH.kante} />
      <circle cx="24" cy="-21.4" r="1.2" fill={LAMPE} />
      <path d="M18.6 -7.4a6.6 6.6 0 0 1 12.8 0l-1.6 0.4a5 5 0 0 0 -9.6 0z" fill={R.schatten} />
      {/* Fahrer */}
      <path d="M7 -19h7l4 8l-1.6 2.4h-3l-2 -5H7z" fill={P.blau.schatten} />
      <path d="M6.4 -18.6q-1.6 -9.4 2.6 -11.4h3.4q3 2 2.4 11.4z" fill={h.grund} />
      <path d="M6.4 -18.6q-1.6 -9.4 2.6 -11.4h1q-1.8 4 -1.2 11.4z" fill={h.schatten} />
      <Li d="M12.4 -27.6l4 3.6l3.4 -1.6" f="#a4704e" b={1.9} rund />
      <circle cx="11" cy="-33.4" r="3.4" fill="#a4704e" />
      <path d="M7.3 -32.4q-0.4 -5 3.9 -5.2q3.6 0 3.8 3.4z" fill={P.petrol.grund} />
      {/* Beiwagen */}
      <Reifen x={-11} r={5.6} />
      <Fl d="M-29 -36.6h30l4 3.2v24H-24q-5 0 -5 -5z" f={INNEN} />
      <Fl d="M-26 -32h12v9h-12zM-11 -32h12v9h-12z" f={mische(N.glas, P.petrol.grund, 0.35)} />
      {gast !== false && (
        <g>
          <path d="M-20.4 -13q-1 -8 3 -9h3.6q3.4 1.4 2.8 9z" fill={P.rot.licht} />
          <circle cx="-15.4" cy="-25.6" r="3.2" fill="#8a5a3e" />
          <path d="M-19 -23.6q-1.4 -5.6 3.6 -5.8q3.8 0 3.6 3q-3.4 -1.2 -5 0.2q0 3 -0.8 4.6z" fill="#2b211d" />
        </g>
      )}
      <path d="M-29 -20h9l3 4h12l3 -4h7v12h-28q-6 0 -6 -6z" fill={s.grund} />
      <path d="M-29 -20h9l3 4h12l3 -4h7v1.4h-6.4l-3 4H-17.6l-3 -4H-29z" fill={s.kante} />
      <path d="M-29 -20h3v11.4q-3 -1 -3 -5z" fill={s.schatten} />
      <Fl d={re(-26, -10.4, 31, 2.4)} f={s.schatten} />
      <Fl d={re(-28.6, -12.4, 33.6, 1)} f={O.licht} />
      <Fl d="M-20 -5.6a9 9 0 0 1 18 0h-2.4a6.6 6.6 0 0 0 -13.2 0z" f={s.tief} />
      <Fl d={re(-29.4, -36, 1.4, 17) + re(3.6, -34, 1.4, 15)} f={BLECH.licht} />
      <path d="M-32 -36q0 -4 4 -4.4H1q5 0.4 8 5.4v1.4H-32z" fill={s.licht} />
      <path d="M-32 -36q0 -4 4 -4.4H1q3 0.2 5 2.4H-31.4z" fill={s.kante} />
      <Fl d="M-32 -35h40.4l0.6 1.4H-32z" f={s.tief} />
      <Fl d={re(-24, -8 - 6.4, 8, 3.6)} f={CREME.kante} />
      <Fl d={re(-22.6, -13.2, 5.2, 1)} f={R.grund} />
    </g>
  )
}

/** Garküchen-Karren mit Schirm (Fischbällchen, Spieße) */
export function Karren({ f = P.rot.grund, saat = 1 }: { f?: string; saat?: number }) {
  const s = stufen(f)
  return (
    <g>
      <path d="M-18 1h36l-7 3h-40z" fill={SCHATTEN} opacity="0.24" />
      <Mensch x={15} y={0} hemd={N.weiss} hose={P.blau.schatten} haar="kappe" spiegel saat={saat} />
      <Fl d={re(-0.8, -50, 1.6, 34)} f={BLECH.licht} />
      <path d="M-24 -44q4 -13 24 -14q20 1 24 14l-6 -2l-6 2l-6 -2l-6 2l-6 -2l-6 2l-6 -2z" fill={CREME.licht} />
      <path d="M-24 -44q4 -13 24 -14q-10 3 -12 12l-6 2l-6 -2zM0 -58q-4 5 -0 14l6 -2l6 2q-2 -11 -12 -14z" fill={s.grund} />
      <path d="M-24 -44q4 -13 24 -14q-16 3 -18.6 12.4z" fill={s.schatten} />
      <Fl d={re(-17, -21, 30, 14)} f={s.grund} />
      <Fl d={re(-17, -21, 4, 14)} f={s.schatten} />
      <Fl d={re(12, -21, 1, 14)} f={s.kante} />
      <Fl d={re(-10, -17.6, 18, 7.6)} f={CREME.kante} />
      <Fl d="M-7 -14q3 -3.4 6 0q-3 3 -6 0zM0 -15.4h6v1h-6zM0 -13.4h4v1h-4z" f={s.grund} />
      <Fl d={re(-19, -23, 34, 2.6)} f={BLECH.licht} />
      <Fl d={re(-19, -23, 34, 0.9)} f={BLECH.kante} />
      <path d="M-15 -23q0 -5 1 -5h9q1 0 1 5z" fill={EISEN.grund} />
      <path d="M-14 -28q4.5 -3 9 0z" fill={P.ocker.licht} />
      <Fl d={reihe(4, (i) => re(1 + i * 2.6, -31, 0.7, 8)).join('')} f={HOLZ.licht} />
      <Fl d={reihe(4, (i) => `M${0.2 + i * 2.6} -30h2.3v1.8h-2.3zM${0.2 + i * 2.6} -27.4h2.3v1.8h-2.3z`).join('')} f={P.terra.schatten} />
      <g className="dampf" stroke={N.weiss} strokeWidth="1" fill="none" strokeLinecap="round">
        <path d="M-12 -32q-2 -3 0 -5" />
        <path d="M-9 -33q2 -3 0 -6" />
        <path d="M-6 -32q-2 -3 0 -5" />
      </g>
      <Reifen x={-10} r={4.6} />
      <Reifen x={7} r={4.6} />
    </g>
  )
}

export const Fahrrad = ({ f = P.rot.grund }: { f?: string }) => (
  <g>
    <Li d="M-16 -6a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M4 -6a6 6 0 1 0 12 0a6 6 0 1 0 -12 0" f={EISEN.schatten} b={1.4} />
    <Li d="M-10 -6l4 -9h11l-7 9h-8M5 -15l-7 9l-4 -9M5 -15l5 9M5 -15l-1 -4h3" f={f} b={1.4} rund />
    <Fl d="M-9 -17h6l-1 1.6h-4z" f={EISEN.dunkel} />
  </g>
)

/* ---------------- Straßenmöbel ---------------- */

export const Laterne = ({ h = 74 }: { h?: number }) => (
  <g>
    <Fl d={`M-4 0l1.4 -9h5.2l1.4 9zM-1.4 -9V${-h}h2.8V-9z`} f={T.schatten} />
    <Fl d={`M0.5 -9V${-h}h0.9V-9zM2 0l-0.6 -9h1.2l1.4 9z`} f={T.licht} />
    <Fl d={re(-2.6, -26, 5.2, 1.6) + re(-2.6, -h + 8, 5.2, 1.6)} f={T.grund} />
    <Li d={`M-10 ${-h + 3}q4 6 10 3q6 3 10 -3`} f={T.grund} b={1.4} />
    {[-10, 10].map((x) => (
      <g key={x}>
        <path d={`M${x - 3} ${-h + 3}l-1 -8h8l-1 8z`} fill={LAMPE} />
        <path d={`M${x - 3} ${-h + 3}l-1 -8h2.4l0.4 8z`} fill={P.ocker.licht} />
        <Fl d={`M${x - 5} ${-h - 5}h10l-2.4 -3.4h-5.2zM${x - 3.4} ${-h + 3}h6.8v1.2h-6.8z`} f={T.schatten} />
        <Fl d={`M${x + 1} ${-h - 5}h4l-2.4 -3.4h-1.6z`} f={T.licht} />
      </g>
    ))}
    <Fl d={`M-1 ${-h}h2l0.6 -4l-1.6 -3l-1.6 3z`} f={O.licht} />
  </g>
)
export const Bank = ({ b = 26 }: { b?: number }) => (
  <g>
    <Fl d={re(-b / 2 + 3, -8, 2.4, 8) + re(b / 2 - 5.4, -8, 2.4, 8)} f={EISEN.schatten} />
    <Fl d={re(-b / 2, -16, b, 2) + re(-b / 2, -13, b, 2) + re(-b / 2, -8.6, b, 2.2)} f={HOLZ.licht} />
    <Fl d={re(-b / 2, -16, b, 0.6) + re(-b / 2, -13, b, 0.6) + re(-b / 2, -8.6, b, 0.7)} f={HOLZ.kante} />
    <Fl d={re(-b / 2, -6.4, b, 0.8)} f={HOLZ.dunkel} />
  </g>
)
export const Tonne = ({ f = P.gruen.grund }: { f?: string }) => {
  const s = stufen(f)
  return (
    <g>
      <Fl d="M-5 0l-0.8 -13h11.6L5 0z" f={s.grund} />
      <Fl d="M-5 0l-0.8 -13h3L-2.4 0z" f={s.schatten} />
      <Fl d="M3.4 0l0.6 -13h1.8L5 0z" f={s.licht} />
      <Fl d={re(-6.6, -15, 13.2, 2.4)} f={s.schatten} />
      <Fl d={re(-6.6, -15, 13.2, 0.8)} f={s.kante} />
      <path d="M-2 -5.4l2 -3.2l2 3.2z" fill={N.weiss} />
    </g>
  )
}
export const Hydrant = () => (
  <g>
    <Fl d="M-3.6 0v-9q0 -3 3.6 -3t3.6 3v9z" f={R.grund} />
    <Fl d="M-3.6 0v-9q0 -2 1.4 -2.6V0z" f={R.schatten} />
    <Fl d={re(-4.8, -2, 9.6, 2) + re(-5.6, -8.4, 11.2, 2.6)} f={R.licht} />
    <Fl d={re(-4.8, -0.6, 9.6, 0.6) + re(-5.6, -6.4, 11.2, 0.6)} f={R.dunkel} />
    <Fl d="M-1.4 -12h2.8v-2h-2.8z" f={O.licht} />
  </g>
)
export function Verkehrsschild({ art }: { art: 'park' | 'tempo' | 'kinder' }) {
  return (
    <g>
      <Fl d={re(-1.1, -40, 2.2, 40)} f={BLECH.grund} />
      <Fl d={re(0.4, -40, 0.7, 40)} f={BLECH.kante} />
      {art === 'park' ? (
        <>
          <circle cy="-46" r="9.4" fill={R.grund} />
          <circle cy="-46" r="7.2" fill={P.blau.grund} />
          <path d="M-7 -46a7.2 7.2 0 0 1 7 -7.2q-4 2 -4 7.2t4 7.2a7.2 7.2 0 0 1 -7 -7.2z" fill={P.blau.schatten} />
          <Li d="M-5 -51l10 10" f={R.grund} b={2} />
        </>
      ) : art === 'tempo' ? (
        <>
          <circle cy="-46" r="9.4" fill={R.grund} />
          <circle cy="-46" r="7" fill={N.weiss} />
          <Text x={0} y={-43} g={8.4} f={N.dunkel} t="30" />
        </>
      ) : (
        <>
          <path d="M0 -57l11 11l-11 11l-11 -11z" fill={O.licht} />
          <path d="M0 -57l-11 11l11 11l1 -1l-9 -10l9 -10z" fill={O.grund} />
          <circle cx="-2.6" cy="-50" r="1.6" fill={N.dunkel} />
          <circle cx="3.2" cy="-48.6" r="1.4" fill={N.dunkel} />
          <Li d="M-2.6 -48v4M-2.6 -44l-2.4 3.6M-2.6 -44l2 3.6M3.2 -47v3M3.2 -44l-1.6 3M3.2 -44l1.8 3M-2.6 -47l4 1" f={N.dunkel} b={1.3} rund />
        </>
      )}
    </g>
  )
}

/* ---------------- Vorplatz der Wahrzeichen ---------------- */

export function Vorplatz({ x0, x1, oben, art }: { x0: number; x1: number; oben: number; art: 'plaza' | 'garten' | 'hafen' }) {
  const b = x1 - x0
  const [u, h] = [GEHWEG, GEHWEG - oben]
  const m = (x0 + x1) / 2
  const S = art === 'hafen' ? BETON : stufen(ton(P.creme.schatten, 0.075, 0.6))
  // Fluchtlinien: Fugen laufen zur Mitte hin zusammen
  const fuge = (x: number, w = 0.7) => { const o = m + (x - m) * 0.86; return `M${z(o)} ${oben}h${w * 0.8}L${z(x + w)} ${u}h${-w}z` }
  const n = Math.round(b / 18)
  return (
    <g>
      <Fl d={re(x0, oben, b, h)} f={S.grund} />
      <Fl d={re(x0, oben, b, 2.4)} f={S.schatten} />
      <Fl d={reihe(n + 7, (i) => fuge(x0 + (i - 3) * 18)).join('') + re(x0, oben + h * 0.24, b, 0.5) + re(x0, oben + h * 0.54, b, 0.6)} f={S.schatten} />
      {art === 'plaza' && (
        <Fl d={reihe(n, (i) => { if (i % 2) return ''; const [a, c] = [x0 + i * 18, x0 + i * 18 + 18]; const q = (x: number, t: number) => m + (x - m) * (0.86 + 0.14 * t); return `M${z(q(a, 0.54))} ${z(oben + h * 0.54)}L${z(q(c, 0.54))} ${z(oben + h * 0.54)}L${c} ${u}H${a}z` }).join('')} f={S.licht} />
      )}
      {art === 'hafen' ? (
        <>
          <Fl d={re(x0, u - 9, b, 1.6)} f={O.licht} />
          <Fl d={reihe(Math.floor(b / 60), (i) => re(x0 + 14 + i * 60, oben + 8, 26, 1.2)).join('')} f={N.weiss} />
          <Li d={`M${x0 + 30} ${oben + 14}l14 3l10 -2l16 4M${x1 - 90} ${oben + 20}l12 -3l14 4`} f={S.tief} b={0.7} />
        </>
      ) : (
        [x0 + b * 0.11, x1 - b * 0.12].map((x, i) => {
          const w = art === 'garten' ? 74 : 52
          return (
            <g key={i}>
              {/* Beet mit Steineinfassung */}
              <Fl d={`M${z(x - w / 2 + 3)} ${u - 14}h${w - 6}l4 10H${z(x - w / 2 - 1)}z`} f={LAUB.grund} />
              <Fl d={graeser(x - w / 2 + 2, x + w / 2 - 2, u - 7, 4, i + 3, 0.9)} f={LAUB.licht} />
              <g transform={`translate(${z(x - 11)} ${u - 6})`}><Busch b={22} h={11} saat={i + 11} bluete={[P.rot.licht, P.ocker.licht][i]} /></g>
              <g transform={`translate(${z(x + 12)} ${u - 5})`}><Busch b={18} h={9} saat={i + 14} bluete={[P.ocker.licht, N.weiss][i]} /></g>
              <Fl d={re(x - w / 2 - 3, u - 5, w + 6, 5)} f={STEIN.schatten} />
              <Steine felder={[[x - w / 2 - 3, u - 4.6, w + 6, 4.4]]} saat={i + 2} s={STEIN} bs={6} hs={2.2} dichte={0.8} fuge={0.4} />
              <Fl d={re(x - w / 2 - 4, u - 6, w + 8, 1.6)} f={STEIN.kante} />
            </g>
          )
        })
      )}
      <Fl d={re(x0, u - 0.6, b, 1)} f={S.kante} />
    </g>
  )
}
export { GlasSchatten, Wurf }
