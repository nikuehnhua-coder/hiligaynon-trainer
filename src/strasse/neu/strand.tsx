// Der Strand: trockener, feuchter und nasser Sand in weichen Bögen entlang der Küstenlinie, Spülsaum, Spuren, Muscheln,
// Strandwinden am Übergang ins Gras. Alles folgt der Küstenlinie, damit auch breite Übergänge nie leer wirken.
import { mische, N, P } from '../farben'
import { blatt, blattAuf, fleck, Fl, HOLZ, Li, re, reihe, stufen, z, zufall } from '../bauten/teile'
import { kontur, rausch2 } from './kontur'
import { graeser, GRAS, LAUB } from './natur'
import { glatt, raster } from './raster'
import type { Verlauf } from './ufer'

export const SANDF = stufen(mische(P.ocker.licht, P.creme.grund, 0.42))
const HELL = mische(SANDF.licht, P.creme.licht, 0.35)
const FEUCHT = mische(SANDF.schatten, SANDF.grund, 0.35)
export const NASS = mische(P.ocker.grund, P.holz.licht, 0.35)
const TANG = stufen(mische(P.gruen.schatten, P.holz.grund, 0.5))
const WINDE = mische(P.rot.licht, P.blau.licht, 0.45)

/** Weiche Linie durch Punkte (Kurve über die Mittelpunkte) */
export function bogen(p: [number, number][], start: 'M' | 'L' = 'M') {
  if (p.length < 3) return p.map(([x, y], i) => `${i ? 'L' : start}${z(x)} ${z(y)}`).join('')
  let s = `${start}${z(p[0][0])} ${z(p[0][1])}`
  for (let i = 1; i < p.length - 1; i++) s += `Q${z(p[i][0])} ${z(p[i][1])} ${z((p[i][0] + p[i + 1][0]) / 2)} ${z((p[i][1] + p[i + 1][1]) / 2)}`
  return s + `L${z(p[p.length - 1][0])} ${z(p[p.length - 1][1])}`
}
const kreis = (x: number, y: number, r: number, ry = r) => `M${z(x - r)} ${z(y)}a${z(r)} ${z(ry)} 0 1 0 ${z(2 * r)} 0a${z(r)} ${z(ry)} 0 1 0 ${z(-2 * r)} 0z`
const stern = (x: number, y: number) => reihe(10, (i) => { const w = -1.57 + (i * Math.PI) / 5; const q = i % 2 ? 1.4 : 3.3; return `${i ? 'L' : 'M'}${z(x + Math.cos(w) * q)} ${z(y + Math.sin(w) * q * 0.8)}` }).join('') + 'z'

export function Sand({ v, von, bis, unten, oben: O0 }: { v: Verlauf; von: number; bis: number; unten: number; oben: number }) {
  const S = 6
  const [a, e] = [Math.floor(von / S) * S - S, Math.ceil(bis / S) * S + S]
  const xs = reihe(Math.round((e - a) / S) + 1, (i) => a + i * S)
  const q = v.sand
  const tiefst = unten + 30
  const kante = (x: number) => Math.min(tiefst, v.kante(x))
  // Wo Gras in Sand übergeht: kein Strich, sondern ein Feld. Es wächst zum Strand und zum Wasser hin, Rauschen macht
  // Buchten und Inseln; daraus entstehen lichtes Gras, sandiges Gras und Sand als drei Schichten
  const feld = (x: number, y: number) => {
    const s = q(x)
    if (s <= 0.001) return -1
    if (s >= 0.999) return 2
    const t = (y - O0) / Math.max(12, Math.min(kante(x), unten + 14) - O0)
    return s * 1.5 - 0.25 + (t - 0.5) * 0.34 + (rausch2(x, y, 58, 15, 3) - 0.5) * 0.62 + (rausch2(x, y, 19, 6.5, 5) - 0.5) * 0.3
  }
  const GRENZE = 0.62
  const merk = new Map<number, number>()
  // Oberkante des Sandes an einer Stelle: ab hier bis zum Wasser liegt überall Sand
  const oben = (x: number) => {
    const s = q(x)
    if (s >= 0.999) return O0
    const k = Math.round(x)
    const alt = merk.get(k)
    if (alt !== undefined) return alt
    let y = Math.min(kante(k) + 2, unten + 14)
    while (y > O0 && feld(k, y - 2) > GRENZE) y -= 2
    merk.set(k, Math.max(O0, y))
    return Math.max(O0, y)
  }
  const schicht = (schwelle: number, ueber: number) => kontur((x, y) => Math.min(feld(x, y) - schwelle, (kante(x) + ueber - y) * 0.12, (y - O0 + 3) * 0.3), 0, a, e, O0 - 6, Math.min(tiefst, unten + 12), 5, 2.6)
  const da = xs.filter((x) => q(x) > 0.1)
  if (!da.length) return null
  // zusammenhängende Strandstücke in diesem Abschnitt
  const stuecke: number[][] = []
  for (const x of da) { const l = stuecke[stuecke.length - 1]; if (l && x - l[l.length - 1] <= S) l.push(x); else stuecke.push([x]) }
  const zone = (von2: (x: number) => number, bis2: (x: number) => number) => stuecke.map((l) => bogen(l.map((x) => [x, Math.min(von2(x), bis2(x))])) + bogen([...l].reverse().map((x) => [x, bis2(x)]), 'L') + 'z').join('')
  const breit = (x: number) => kante(x) - oben(x)
  const w1 = (x: number) => Math.sin(x * 0.037 + 1) * 1.5 + Math.sin(x * 0.094) * 0.9
  const w2 = (x: number) => Math.sin(x * 0.024 + 3) * 2 + Math.sin(x * 0.071 + 1) * 1.2
  const st = (schritt: number, saat: number, dichte = 1, rand = schritt) => raster(von, bis, schritt, saat, dichte, rand).filter((s) => q(s.x) > 0.16)
  /** Stellen über die ganze Sandfläche verteilt: t = 0 oben, 1 am Wasser */
  const streu = (schritt: number, saat: number, reihen: number, dichte: number, t0 = 0.1, t1 = 0.82) => reihe(reihen, (r) => st(schritt, saat + r * 17, dichte, 24).flatMap((s) => {
    const b = breit(s.x)
    const t = t0 + (t1 - t0) * ((r + 0.2 + s.r * 0.6) / reihen)
    const y = oben(s.x) + b * t
    return b > 9 + r * 5 && y < kante(s.x) - 5 && y < unten + 6 ? [{ ...s, y, b }] : []
  })).flat()
  const streuung = (schritt: number, saat: number, dy: number, dichte: number) => reihe(Math.ceil((Math.min(tiefst, unten + 8) - O0) / dy), (r) => raster(von, bis, schritt, saat + r * 3, dichte, 20).map((s) => { const y = O0 + 1 + (r + zufall(s.i * 1.9 + r * 4.1)) * dy; return { x: s.x, y, r: s.r, n: s.i * 7 + r * 3 + saat, f: feld(s.x, y) } }).filter((k) => q(k.x) > 0.005 && q(k.x) < 0.9995 && k.y < kante(k.x) - 1.5)).flat()
  const korn = streuung(7, 77, 5.2, 0.85)
  const duenen = streuung(29, 91, 9, 0.8).filter((k) => k.f > 0.45 && k.f < 1.45 && zufall(k.n * 4.3) > (k.f - 0.45) * 0.8 && k.y < kante(k.x) - 9)
  const winden = raster(von, bis, 71, 78, 0.55, 40).filter((s) => q(s.x) > 0.3 && breit(s.x) > 20)
  const saum = st(7, 31, 0.72, 10).filter((s) => breit(s.x) > 12)
  const spur = Math.floor((von + bis) / 2 / 620)
  return (
    <g>
      <Fl d={schicht(0.2, 0.6)} f={mische(GRAS.grund, SANDF.schatten, 0.26)} />
      <Fl d={schicht(0.36, 1.2)} f={mische(GRAS.licht, SANDF.schatten, 0.55)} />
      <Fl d={schicht(0.5, 1.8)} f={mische(SANDF.schatten, GRAS.licht, 0.22)} />
      <Fl d={schicht(GRENZE, 2.2)} f={SANDF.grund} />
      {/* Körnung: Sand liegt zwischen den Halmen, Halme stehen im Sand */}
      <Fl d={korn.filter((k) => k.f < GRENZE && k.f > 0.02 && zufall(k.n * 1.7) < k.f * 1.5).map((k) => re(k.x, k.y, 1.3 + k.r, 0.9)).join('')} f={SANDF.licht} />
      <Fl d={korn.filter((k) => k.f > 0.1 && k.f < 1.05 && zufall(k.n * 2.9) < 0.7 - k.f * 0.55).map((k) => graeser(k.x, k.x + 7, k.y + 2, 4.4 + k.r * 2, k.n, 0.8)).join('')} f={GRAS.schatten} />
      <Fl d={korn.filter((k) => k.f > 0.1 && k.f < 1.05 && zufall(k.n * 3.7) < 0.62 - k.f * 0.5).map((k) => graeser(k.x, k.x + 6, k.y + 2.4, 4 + k.r * 2, k.n + 4, 0.7)).join('')} f={mische(GRAS.licht, P.ocker.licht, 0.35)} />
      {/* helle Rücken und Mulden, dem Ufer folgend */}
      <Fl d={streu(58, 40, 3, 0.8, 0.05, 0.7).filter((s) => [0, 20, 42, 64].every((d) => q(s.x + d) > 0.86)).map((s) => { const b = 30 + s.r * 34; const h = 2 + s.b * 0.045; const [y0, y1] = [kante(s.x), kante(s.x + b)]; const d = Math.max(-9, Math.min(9, y1 - y0)); return `M${z(s.x)} ${z(s.y)}q${z(b * 0.3)} ${z(-h + d * 0.2)} ${z(b * 0.62)} ${z(-h * 0.5 + d * 0.6)}t${z(b * 0.38)} ${z(h * 0.5 + d * 0.4)}q${z(-b * 0.5)} ${z(h * 0.5 - d * 0.5)} ${z(-b)} ${z(-d)}z` }).join('')} f={HELL} />
      <Fl d={streu(41, 60, 3, 0.7, 0.2, 0.9).map((s) => `M${z(s.x)} ${z(s.y)}q8 1.8 17 0.3q-8 2.6 -17 -0.300z`).join('')} f={SANDF.schatten} />
      {/* feuchter und nasser Sand; wird zum Gras hin schmaler */}
      <Fl d={zone((x) => Math.max(oben(x), kante(x) - (8 - w2(x)) * glatt((q(x) - 0.3) / 0.45)), (x) => kante(x) + 2)} f={FEUCHT} />
      <Fl d={zone((x) => Math.max(oben(x), kante(x) - (3.4 - w1(x) * 0.6) * glatt((q(x) - 0.25) / 0.4)), (x) => kante(x) + 2)} f={NASS} />
      <Fl d={st(37, 12, 0.7).filter((s) => breit(s.x) > 10).map((s) => { const y = kante(s.x + 6) - 1.6; return `M${z(s.x)} ${z(y)}q7 -1.4 15 0q-7 1.200 -15 0z` }).join('')} f={mische(NASS, N.glas, 0.5)} />
      {/* Spülsaum: Tang, Holzstückchen, Schaumreste an der Hochwasserlinie */}
      <Fl d={saum.map((s) => { const y = kante(s.x) - 9.4 + w2(s.x) + s.r; return blatt(s.x, y, 60 + s.r * 70, 3 + s.r * 3, 0.9) + (s.i % 3 ? '' : blatt(s.x + 2, y, 250 + s.r * 60, 3.4, 0.8)) }).join('')} f={TANG.grund} />
      <Fl d={saum.filter((s) => s.i % 4 === 1).map((s) => re(s.x, kante(s.x) - 9 + w2(s.x), 3.4, 0.9)).join('')} f={HOLZ.licht} />
      {/* Körner, Muscheln, Seesterne, Steinchen */}
      <Fl d={streu(8, 3, 3, 0.7, 0.05, 0.8).map((s) => re(s.x, s.y, 1.2, 0.8)).join('')} f={SANDF.schatten} />
      <Fl d={streu(12, 7, 2, 0.5, 0.1, 0.8).map((s) => re(s.x, s.y, 1.1, 0.8)).join('')} f={P.creme.licht} />
      <Fl d={streu(62, 5, 2, 0.6, 0.4, 0.85).map((s) => `M${z(s.x)} ${z(s.y)}a2.4 2.200 0 0 1 4.800 0q-2.400 1.200 -4.800 0z`).join('')} f={N.weiss} />
      <Fl d={streu(62, 5, 2, 0.6, 0.4, 0.85).map((s) => `M${z(s.x + 1.2)} ${z(s.y - 0.2)}l0.5 -1.600h0.400l-0.300 1.700zM${z(s.x + 2.900)} ${z(s.y - 0.2)}l0.200 -1.800h0.400l0.100 1.800z`).join('')} f={P.creme.schatten} />
      <Fl d={streu(170, 9, 1, 0.7, 0.4, 0.7).map((s) => stern(s.x, s.y)).join('')} f={P.terra.licht} />
      <Fl d={streu(54, 21, 1, 0.5, 0.3, 0.8).map((s) => kreis(s.x, s.y, 1.7, 1.2)).join('')} f={mische(P.creme.schatten, N.asphalt, 0.45)} />
      {/* Treibholz mit Schatten */}
      {streu(360, 14, 1, 0.7, 0.35, 0.6).filter((s) => v.halt(s.x) > 235).map((s) => (
        <g key={s.i} transform={`translate(${z(s.x)} ${z(s.y)}) scale(${s.i % 2 ? 1 : -1} 1)`}>
          <Fl d="M-15 1.4q14 2 34 0.600l-4 1.600q-16 1 -30 -2.200z" f={SANDF.tief} o={0.5} />
          <Fl d="M-14 0q12 -4 26 -1.400l5 -4l-0.600 3.800l4 1.400q-18 1.600 -34.400 1.800z" f={HOLZ.licht} /><Fl d="M-14 0q16 0.400 34 -0.800l0.400 0.600q-18 1.600 -34.400 1.800z" f={HOLZ.schatten} />
        </g>
      ))}
      {/* Krabbe vor ihrem Loch */}
      {streu(290, 33, 1, 0.6, 0.3, 0.6).map((s) => (
        <g key={s.i} transform={`translate(${z(s.x)} ${z(s.y)})`}><ellipse cx="7" cy="0.4" rx="2" ry="1" fill={SANDF.tief} /><Li d="M-3.600 -0.600l-1.600 1.600M-2.400 0l-0.800 1.500M3.600 -0.600l1.600 1.600M2.400 0l0.800 1.500M-3 -1.800l-2 -1.600M3 -1.800l2 -1.600" f={P.terra.schatten} b={0.7} rund /><ellipse cx="0" cy="-1.200" rx="3.200" ry="2" fill={P.terra.grund} /><path d="M-1.600 -2.600q1.800 -0.900 3.400 0.200" stroke={P.terra.licht} strokeWidth="0.700" fill="none" /></g>
      ))}
      {/* Fußspuren laufen schräg zum Wasser */}
      <Fl d={reihe(3, (k) => { const x0 = (spur + k - 1) * 620 + zufall(spur + k) * 260; return reihe(16, (i) => { const x = x0 + i * 7.4; if (x < von - 8 || x > bis + 8 || q(x) < 0.7 || breit(x) < 16) return ''; const y = oben(x) + breit(x) * (0.26 + i * 0.026) + (i % 2) * 2.400; return kreis(x, y, 1.500, 0.800) + kreis(x + 2, y - 0.200, 0.700, 0.600) }).join('') }).join('')} f={SANDF.tief} o={0.55} />
      {/* Strandwinden: grüne Ranken mit rosa Blüten im trockenen Sand */}
      {winden.map((s) => { const y = Math.min(oben(s.x) + 5 + s.r * breit(s.x) * 0.22, kante(s.x) - 14); const n = 9 + Math.round(s.r * 9); return y < unten && (
        <g key={s.i}>
          <Li d={`M${z(s.x - 14)} ${z(y + 1)}q8 -3 16 0t16 0`} f={LAUB.schatten} b={0.8} />
          <Fl d={reihe(n, (i) => kreis(s.x - 15 + (i * 32) / n, y + (zufall(s.i + i) - 0.5) * 4, 2, 1.300)).join('')} f={LAUB.schatten} />
          <Fl d={reihe(n, (i) => kreis(s.x - 14.400 + (i * 32) / n, y - 0.500 + (zufall(s.i + i) - 0.5) * 4, 1.500, 0.900)).join('')} f={LAUB.licht} />
          <Fl d={reihe(3, (i) => kreis(s.x - 9 + i * 9 + s.r * 4, y - 1.800 + (i % 2) * 1.600, 1.300, 1.100)).join('')} f={WINDE} />
        </g>
      ) })}
      {/* Dünengras: hohe, helle Horste auf dem Sand, zum Strand hin seltener */}
      {duenen.map((k) => (
        <g key={k.n}>
          <Fl d={fleck(k.x, k.y + 0.6, 15 + k.r * 8, 2.6, k.n, 9)} f={SANDF.schatten} />
          <Fl d={reihe(9, (i) => blattAuf(k.x, k.y + 0.6, 270 + (i - 4) * 14 + (zufall(k.n + i) - 0.5) * 10, (9 + k.r * 5) * (0.7 + zufall(k.n + i * 3) * 0.5), 0.8)).join('')} f={mische(LAUB.grund, P.ocker.grund, 0.3)} />
          <Fl d={reihe(6, (i) => blattAuf(k.x + 1, k.y + 0.6, 270 + (i - 2.5) * 19 + (zufall(k.n + i) - 0.5) * 12, (8 + k.r * 4) * (0.7 + zufall(k.n + i * 5) * 0.5), 0.7)).join('')} f={mische(GRAS.licht, P.ocker.licht, 0.5)} />
        </g>
      ))}
      <Fl d={st(58, 31, 0.6).filter((s) => oben(s.x) <= O0 + 2 && breit(s.x) > 14).map((s) => graeser(s.x, s.x + 13, O0 + 4.400, 8, s.i, 0.9)).join('')} f={LAUB.grund} />
      <Fl d={st(58, 31, 0.6).filter((s) => oben(s.x) <= O0 + 2 && breit(s.x) > 14).map((s) => graeser(s.x + 2, s.x + 12, O0 + 4.800, 6, s.i + 4, 0.5)).join('')} f={LAUB.licht} />
    </g>
  )
}
