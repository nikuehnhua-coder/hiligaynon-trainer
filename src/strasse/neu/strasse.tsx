// Straße im neuen Stil: Gehweg, Bordstein, Fahrbahn und alles, was darauf steht. Höhen wie in Szene.tsx.
import { mische, N, P, ton } from '../farben'
import { BETON, BLECH, EISEN, Fahnen, Fl, fleck, GlasSchatten, HOLZ, LAMPE, Li, re, reihe, Spiegel, STEIN, Steine, stufen, Text, Wurf, z, zufall } from '../bauten/teile'
import { Busch, graeser, GRAS, LAUB, Mensch } from './natur'
import { kontur, rausch, rausch2 } from './kontur'
import { raster, zug } from './raster'
import { NurNacht } from './spaet'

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
const ERDE = stufen(mische(P.ocker.schatten, P.holz.licht, 0.5))
const ZEMENT = stufen(mische(BETON.licht, N.asphaltL, 0.34))
export { ERDE }

/** Straßenquerschnitt je Stelle: 0 = Stadt (Asphalt, Gehweg), 1 = Provinz (schmale Betonbahn, Erde und Gras) */
export type Laendlich = (x: number) => number
const OBEN = (p: number) => FAHRBAHN + 2 + p * 4.4
const UNTEN = (p: number) => MAUER - p * 5

export function Strassenband({ von, bis, p }: { von: number; bis: number; p: Laendlich }) {
  const b = bis - von
  const y0 = FAHRBAHN + 2
  const mitte = (y0 + MAUER) / 2
  const stellen = (schritt: number, saat: number, dichte = 1) => raster(von, bis, schritt, saat, dichte)
  const stadt = (x: number) => p(x) < 0.5
  const gehweg = (x: number) => p(x) < 0.3
  /** Zum Dorf hin fehlen nach und nach einzelne Platten */
  const platte = (q: { x0: number; i: number }, zeile: number) => p(q.x0 + 6) < 0.26 + rausch(q.x0, 210, 5) * 0.34 + (zufall(q.i * 3.3 + zeile * 7.1) - 0.5) * 0.06
  const riss = (x: number, y: number, s: number) => {
    let d = `M${z(x)} ${z(y)}`
    for (let k = 1; k < 6; k++) d += `L${z(x + k * 6)} ${z(y + (zufall(s + k * 3) - 0.5) * 5)}`
    return d + `M${z(x + 12)} ${z(y)}l4 ${z(4 + zufall(s) * 2)}l5 1`
  }
  // Bereiche mit Asphalt bzw. Beton: Wechsel an einer geraden Baufuge
  const teile: { a: number; e: number; s: boolean }[] = []
  // Der Asphalt beginnt erst 46 Einheiten hinter der Wechselstelle; davor liegt sein Auslauf auf Beton
  for (let x = von; x < bis; x += 4) {
    const s = stadt(x) && stadt(x - 46) && stadt(x + 46)
    const t = teile[teile.length - 1]
    if (t && t.s === s) t.e = Math.min(bis, x + 4)
    else teile.push({ a: x, e: Math.min(bis, x + 4), s })
  }
  // Wechselstellen auch knapp außerhalb: Der Auslauf reicht in den Nachbarabschnitt hinein
  const keil = (a: number, e: number, y: number, h: number) => `M${z(a)} ${z(y)}L${z(e)} ${z(y + h * 0.5)}L${z(a)} ${z(y + h)}z`
  const wechsel: { x: number; s: boolean }[] = []
  for (let x = Math.floor((von - 80) / 4) * 4; x < bis + 80; x += 4) if (stadt(x) !== stadt(x + 4)) wechsel.push({ x: x + 4, s: stadt(x + 4) })
  const flaeche = (o: (x: number) => number, u: (x: number) => number, a = von, e = bis) => zug(a, e, o, 8, 'M') + `L${e} ${z(u(e))}` + zug(e, a, u, 8).replace(/^L/, 'L') + 'z'
  const allesStadt = teile.length === 1 && teile[0].s && p(von) < 0.02 && p(bis) < 0.02
  const land = stellen(12, 90).filter((s) => p(s.x) > 0.12)
  return (
    <g>
      {!allesStadt && (
        <>
          {/* Randstreifen aus Erde und Gras, oben und unten */}
          <Fl d={re(von, GEHWEG - 1, b, MAUER - GEHWEG + 9)} f={GRAS.grund} />
          <Fl d={flaeche((x) => OBEN(p(x)) - 4.6 - Math.sin(x * 0.07) * 1.1 - Math.sin(x * 0.19) * 0.6, (x) => UNTEN(p(x)) + 4 + Math.sin(x * 0.06) * 1.2 + Math.sin(x * 0.17) * 0.7)} f={ERDE.grund} />
          <Fl d={flaeche((x) => OBEN(p(x)) - 2, (x) => OBEN(p(x)) + 1)} f={ERDE.schatten} />
          <Fl d={land.map((s) => `M${z(s.x)} ${z(OBEN(p(s.x)) - 3.6 + s.r * 2)}h${z(1.4 + s.r * 2)}v0.9h${z(-1.4 - s.r * 2)}z`).join('')} f={ERDE.licht} />
          <Fl d={land.map((s) => (s.r < 0.6 ? graeser(s.x0, s.x0 + 11, OBEN(p(s.x)) - 4.2, 5.4, s.i, 0.7) : '')).join('')} f={GRAS.schatten} />
          <Fl d={land.map((s) => (s.r > 0.35 ? graeser(s.x0 + 3, s.x0 + 13, OBEN(p(s.x)) - 5.4, 5, s.i + 7, 0.6) : '')).join('')} f={GRAS.licht} />
        </>
      )}
      {/* Gehweg: Platten, zum Bordstein hin heller; läuft zum Dorf hin aus */}
      {stellen(13, 2).filter((s) => gehweg(s.x0 + 6)).length > 0 && (
        <>
          <Fl d={stellen(13, 2).map((s) => (platte(s, 0) ? re(s.x0, GEHWEG, 13.2, 4.2) : '') + (platte(s, 1) ? re(s.x0 - (platte(s, 0) ? 0 : 1.4), GEHWEG + 4, 13.2, 4) : '')).join('')} f={PFLASTER.grund} />
          <Fl d={stellen(13, 2).map((s) => (platte(s, 0) ? re(s.x0, GEHWEG, 13.2, 1.6) + `M${s.x0} ${GEHWEG}l-1.500 4h0.700l1.500 -4z` : '') + (platte(s, 1) ? `M${s.x0 - 1.5} ${GEHWEG + 4}l-1.500 4h0.700l1.500 -4z` + re(s.x0 - 1.4, GEHWEG + 4, 13.2, 0.5) : '')).join('')} f={PFLASTER.schatten} />
          <Fl d={stellen(26, 7, 0.55).map((s) => (gehweg(s.x0 + 6) && gehweg(s.x0 - 14) && gehweg(s.x0 + 22) ? `M${s.x0 - 1.6} ${GEHWEG + 4.4}h12.4l-1.4 3.4h-12.4z` : '')).join('')} f={PFLASTER.licht} />
          <Fl d={stellen(39, 17, 0.5).map((s) => (gehweg(s.x0 + 6) && gehweg(s.x0 - 14) && gehweg(s.x0 + 22) ? `M${s.x0} ${GEHWEG + 1.6}h12.4l-0.8 2.4h-12.4z` : '')).join('')} f={mische(PFLASTER.schatten, PFLASTER.grund, 0.4)} />
          {/* Gras: einzelne Büschel in den Fugen und an der hinteren Kante, zum Dorf hin häufiger, nie in Reihen */}
          <Fl d={stellen(13, 2).filter((s) => p(s.x0 + 6) > 0.12 && p(s.x0 + 6) < 0.72).map((s) => { const [r, viel] = [(k: number) => zufall(s.i * 3.7 + k), 0.12 + p(s.x0 + 6) * 0.5]; return (r(1) < viel ? graeser(s.x0 - 1.4, s.x0 + 1.2, GEHWEG + 2.2 + r(2) * 1.8, 2.4 + r(3) * 2, s.i, 1.4) : '') + (r(4) < viel * 0.7 ? graeser(s.x0 - 3 + r(5) * 3, s.x0 + 1, GEHWEG + 6 + r(6) * 1.8, 2 + r(7) * 2.2, s.i + 5, 1.2) : '') + (r(8) < viel ? graeser(s.x0 + r(9) * 6, s.x0 + 3 + r(9) * 9, GEHWEG + 0.6, 3 + r(10) * 2.4, s.i + 9, 0.9) : '') }).join('')} f={GRAS.schatten} />
          {/* Bordstein */}
          <Fl d={stellen(13, 1).map((s) => (gehweg(s.x0 + 6) ? re(s.x0, FAHRBAHN - 0.6, 13.2, 1.4) : '')).join('')} f={CREME.kante} />
          <Fl d={stellen(13, 1).map((s) => (gehweg(s.x0 + 6) ? re(s.x0, FAHRBAHN + 0.8, 13.2, 3) : '')).join('')} f={BETON.schatten} />
          <Fl d={stellen(26, 1).map((s) => (gehweg(s.x0 + 6) ? re(s.x0, FAHRBAHN + 0.8, 13, 3) : '')).join('')} f={BETON.grund} />
          <Fl d={stellen(13, 1).map((s) => (gehweg(s.x0 + 6) ? re(s.x0, FAHRBAHN - 0.6, 0.6, 4.4) : '')).join('')} f={BETON.tief} />
        </>
      )}
      {teile.map(({ a, e, s }) => {
        const l = e - a
        const drin = (x: number, r = 0) => x >= a && x + r <= e
        return s ? (
          <g key={a}>
            {/* Asphalt: Rinne dunkel, zwei hell gefahrene Spuren */}
            <Fl d={flaeche((x) => OBEN(p(x)) + (gehweg(x) ? 1.8 : 0), (x) => UNTEN(p(x)) + 0.2, a, e)} f={ASPHALT.grund} />
            <Fl d={flaeche((x) => OBEN(p(x)) + 1.8, (x) => OBEN(p(x)) + 4.4, a, e)} f={ASPHALT.tief} />
            <Fl d={flaeche((x) => OBEN(p(x)) + 4.4, (x) => OBEN(p(x)) + 5.8, a, e) + flaeche((x) => UNTEN(p(x)) - 1.6, (x) => UNTEN(p(x)), a, e)} f={ASPHALT.schatten} />
            <Fl d={re(a, y0 + 9, l, 3.2) + re(a, mitte + 6, l, 3.4) + flaeche((x) => UNTEN(p(x)) - 5, (x) => UNTEN(p(x)) - 2.4, a, e)} f={mische(ASPHALT.licht, ASPHALT.grund, 0.55)} />
            <Fl d={stellen(7, 41, 0.8).filter((q) => drin(q.x)).map((q) => re(q.x, y0 + 7 + zufall(q.i * 2.3) * 20, 1.1 + q.r, 0.6)).join('')} f={ASPHALT.licht} />
            <Fl d={stellen(9, 43, 0.8).filter((q) => drin(q.x)).map((q) => re(q.x, y0 + 7 + zufall(q.i * 4.3) * 20, 1 + q.r * 1.4, 0.6)).join('')} f={ASPHALT.schatten} />
            {raster(von, bis, 190, 5, 0.75, 60).filter((q) => drin(q.x - 4, 56)).map((q) => {
              const [x, y, w] = [q.x, y0 + 7 + q.r * 9, 26 + q.r * 20]
              return (
                <g key={q.i}>
                  <Fl d={`M${z(x)} ${z(y)}h${z(w)}l-3 9h${z(-w)}z`} f={ASPHALT.tief} o={0.7} />
                  <Fl d={`M${z(x + 0.6)} ${z(y + 0.8)}h${z(w - 1.4)}l-2.6 7.4h${z(-w + 1.4)}z`} f={mische(ASPHALT.schatten, ASPHALT.grund, 0.35)} />
                </g>
              )
            })}
            <Li d={raster(von, bis, 124, 8, 0.7, 40).filter((q) => drin(q.x, 34)).map((q) => riss(q.x, y0 + 9 + q.r * 14, q.i)).join('')} f={ASPHALT.tief} b={0.7} />
            {/* Mittellinie: abgefahrene Farbe */}
            <Fl d={raster(von, bis, 40, 3).filter((q) => drin(q.x0, 22) && wechsel.every((w) => Math.abs(q.x0 + 11 - w.x) > 84)).map((q) => `M${q.x0} ${z(mitte - 1)}h22l-0.8 2.2h-22z`).join('')} f={ton(P.ocker.licht, 0.03, 0.75)} />
            <Fl d={raster(von, bis, 40, 3).filter((q) => drin(q.x0, 22) && wechsel.every((w) => Math.abs(q.x0 + 11 - w.x) > 84)).map((q) => re(q.x0 + 3 + q.r * 9, mitte - 1, 1.6 + q.r * 2, 2.2) + re(q.x0 + 15 + q.r * 4, mitte + 0.4, 3, 0.8)).join('')} f={ASPHALT.grund} />
            {/* Gullydeckel und Rinneneinlauf */}
            {raster(von, bis, 330, 12, 1, 110).filter((q) => drin(q.x - 10, 116) && gehweg(q.x) && gehweg(q.x + 90)).map((q) => (
              <g key={q.i}>
                <ellipse cx={z(q.x)} cy={y0 + 24} rx="8.4" ry="2.7" fill={ASPHALT.tief} />
                <ellipse cx={z(q.x)} cy={y0 + 23.5} rx="7.4" ry="2.2" fill={EISEN.licht} />
                <Fl d={reihe(5, (i) => re(q.x - 5 + i * 2.2, y0 + 22.2, 1, 2.6)).join('')} f={EISEN.schatten} />
                <Fl d={re(q.x + 86, FAHRBAHN + 1.4, 15, 3.4)} f={EISEN.dunkel} />
                <Fl d={reihe(5, (i) => re(q.x + 87.4 + i * 2.8, FAHRBAHN + 1.4, 1.2, 3.4)).join('')} f={BLECH.schatten} />
              </g>
            ))}
            {/* Pfützen spiegeln den Himmel */}
            {raster(von, bis, 410, 21, 0.7, 40).filter((q) => drin(q.x - 14, 28)).map((q) => (
              <g key={q.i}>
                <path d={fleck(q.x, y0 + 7.4, 26, 3.6, q.i + 3, 13)} fill={ASPHALT.tief} />
                <path d={fleck(q.x + 0.8, y0 + 7.8, 23.6, 2.6, q.i + 3, 13)} fill={mische(N.glas, ASPHALT.grund, 0.3)} />
              </g>
            ))}
          </g>
        ) : (
          <g key={a}>
            {/* Betonbahn auf dem Land: Platten mit Fugen, Kanten ausgebrochen, Gras in den Ritzen */}
            <Fl d={flaeche((x) => OBEN(p(x)) + 1.4, (x) => UNTEN(p(x)) + 1.8, a, e)} f={ERDE.tief} />
            <Fl d={flaeche((x) => OBEN(p(x)) + Math.max(0, Math.sin(x * 0.43) + Math.sin(x * 0.17) - 1.1) * 1.6, (x) => UNTEN(p(x)) - Math.max(0, Math.sin(x * 0.37 + 2) + Math.sin(x * 0.13) - 1.1) * 1.8, a, e)} f={ZEMENT.grund} />
            <Fl d={flaeche((x) => OBEN(p(x)) + 7, (x) => OBEN(p(x)) + 10.6, a, e) + flaeche((x) => UNTEN(p(x)) - 9, (x) => UNTEN(p(x)) - 5, a, e)} f={mische(ZEMENT.licht, ZEMENT.grund, 0.4)} />
            <Fl d={raster(von, bis, 54, 0, 1, 60).filter((q) => zufall(q.i * 4.7) < 0.3 && drin(q.x0, 50)).map((q) => `M${q.x0} ${z(OBEN(1) + 1.4)}h53l-4 21h-53z`).join('')} f={mische(ZEMENT.schatten, ZEMENT.grund, 0.62)} />
            <Fl d={stellen(8, 44, 0.8).filter((q) => drin(q.x)).map((q) => re(q.x, OBEN(1) + 3 + zufall(q.i * 2.3) * 18, 1 + q.r, 0.6)).join('')} f={ZEMENT.schatten} />
            <Fl d={stellen(11, 47, 0.8).filter((q) => drin(q.x)).map((q) => re(q.x, OBEN(1) + 3 + zufall(q.i * 3.3) * 18, 1 + q.r, 0.6)).join('')} f={ZEMENT.kante} />
            {/* Fugen: Teer, teils mit Gras */}
            <Fl d={raster(von, bis, 54, 0, 1, 10).filter((q) => drin(q.x0 - 4, 5)).map((q) => `M${q.x0} ${z(OBEN(1) + 0.6)}h1.1l-4.2 23.2h-1.1z`).join('') + re(a, mitte + 0.4, l, 0.6)} f={ZEMENT.tief} />
            <Li d={raster(von, bis, 86, 8, 0.85, 40).filter((q) => drin(q.x, 34)).map((q) => riss(q.x, OBEN(1) + 5 + q.r * 12, q.i)).join('')} f={ZEMENT.tief} b={0.75} />
            <Li d={raster(von, bis, 86, 8, 0.85, 40).filter((q) => drin(q.x, 34)).map((q) => riss(q.x, OBEN(1) + 5.7 + q.r * 12, q.i)).join('')} f={ZEMENT.kante} b={0.35} />
            {/* ausgebesserte Ecke */}
            <Fl d={raster(von, bis, 216, 6, 0.8, 40).filter((q) => drin(q.x - 14, 28)).map((q) => fleck(q.x, OBEN(1) + 8 + q.r * 9, 24, 7, q.i, 11)).join('')} f={ASPHALT.licht} />
            <Fl d={raster(von, bis, 54, 0, 1, 10).filter((q) => drin(q.x0 - 6, 10) && zufall(q.i * 1.9) < 0.6).map((q) => graeser(q.x0 - 2, q.x0 + 2, OBEN(1) + 4, 3.4, q.i, 1.4) + graeser(q.x0 - 5.6, q.x0 - 2, UNTEN(1) - 1, 3.2, q.i + 3, 1.4)).join('')} f={GRAS.schatten} />
            <Fl d={land.filter((q) => drin(q.x) && q.r < 0.45).map((q) => graeser(q.x0, q.x0 + 9, UNTEN(p(q.x)) + 3.4, 5, q.i + 21, 0.7)).join('')} f={GRAS.schatten} />
            <Fl d={land.filter((q) => drin(q.x) && q.r > 0.5).map((q) => graeser(q.x0, q.x0 + 9, UNTEN(p(q.x)) + 3.8, 4.4, q.i + 33, 0.6)).join('')} f={GRAS.licht} />
          </g>
        )
      })}
      {/* Belagwechsel: Der Asphalt liegt als dünner, abgefahrener Belag auf dem Beton und läuft in Schollen aus */}
      {wechsel.map(({ x, s: rechts }) => {
        const v = rechts ? 1 : -1 // Seite, auf der der Asphalt liegt
        const [o, un] = [OBEN(p(x)) + 0.6, UNTEN(p(x)) - 0.4]
        // Am Asphaltende liegen Rinne und Fahrspuren genau dort, wo sie im anschließenden Belag weiterlaufen
        const [oa, ua] = [OBEN(p(x + v * 70)) + 0.6, UNTEN(p(x + v * 70)) - 0.4]
        const feld = (a: number, b: number) => ((a - x) * v) / 62 + 0.5 + (rausch2(a, b, 21, 6, 6) - 0.5) * 0.75 + (rausch2(a, b, 8, 3, 8) - 0.5) * 0.34
        const lage = (t: number) => kontur((a, b) => Math.min(feld(a, b) - t, (b - o) * 0.3, (un - b) * 0.3), 0, x - 66, x + 66, o - 2.4, un + 2.4, 4, 2)
        const korn = raster(x - 60, x + 60, 3.1, 19, 0.8).map((q) => ({ x: q.x, y: o + 2 + zufall(q.i * 3.7) * (un - o - 4), r: q.r })).filter((q) => { const f = feld(q.x, q.y); return f > -0.1 && f < 0.75 })
        return (
          <g key={x}>
            <Fl d={lage(0.22)} f={mische(ZEMENT.grund, ASPHALT.licht, 0.4)} /><Fl d={lage(0.38)} f={mische(ZEMENT.schatten, ASPHALT.licht, 0.75)} /><Fl d={lage(0.55)} f={ASPHALT.grund} />
            {/* Rinne, Fahrspuren und Körnung setzen schmal ein, nicht mit einer senkrechten Kante */}
            <Fl d={keil(x + v * 71, x + v * 12, oa + 1.2, 2.6) } f={ASPHALT.tief} /><Fl d={keil(x + v * 71, x + v * 4, oa + 3.8, 1.4) + keil(x + v * 71, x + v * 16, ua - 1.2, 1.6)} f={ASPHALT.schatten} />
            <Fl d={keil(x + v * 71, x + v * 2, y0 + 9, 3.2) + keil(x + v * 71, x + v * 14, mitte + 6, 3.4) + keil(x + v * 71, x - v * 4, ua - 4.6, 2.6)} f={mische(ASPHALT.licht, ASPHALT.grund, 0.55)} />
            <Fl d={reihe(16, (i) => re(x + v * (6 + zufall(x + i) * 60), y0 + 8 + zufall(x + i * 3) * 19, 1.1 + zufall(i), 0.6)).join('')} f={ASPHALT.licht} />
            {/* Grasbüschel, wo Betonkante und Bordstein aneinanderstoßen */}
            <Fl d={[-10, 8, 24, 40, 52].map((q, k) => graeser(x + v * q - 6, x + v * q + 7, oa + 0.6, 4.6, k + 3, 1) + graeser(x + v * q - 8, x + v * q + 6, ua + 3, 4.2, k + 9, 1)).join('')} f={GRAS.schatten} />
            <Fl d={korn.map((q) => re(q.x, q.y, 1.2 + q.r, 0.8)).join('')} f={ASPHALT.schatten} /><Fl d={korn.filter((q) => q.r > 0.5).map((q) => re(q.x + 1.4, q.y - 0.8, 1.1, 0.7)).join('')} f={ZEMENT.kante} />
          </g>
        )
      })}
      {/* Laub und Gras am Bordstein */}
      <Fl d={raster(von, bis, 47, 31, 0.5).filter((s) => gehweg(s.x)).map((s) => graeser(s.x, s.x + 6, FAHRBAHN + 4.4, 4, s.i, 1)).join('')} f={LAUB.grund} />
      <Fl d={raster(von, bis, 21, 33, 0.35).filter((s) => stadt(s.x)).map((s) => `M${z(s.x)} ${y0 + 4 + p(s.x) * 4}l2 -1l1.6 0.8l-1.8 0.8z`).join('')} f={P.ocker.licht} />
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
    <g data-fuss="Mast">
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

export function Haltestelle({ ort, thema, stand, zustand, start, leute, teil, platzLinks = 999 }: { ort: string; /** so viel ist links der Stange im Bild; längere Tafeln rücken nach rechts */ platzLinks?: number; thema?: string; stand?: string; zustand: 'aktuell' | 'fertig' | 'gesperrt'; start?: boolean; leute?: boolean; /** nur das Häuschen oder nur die Tafel (sie bleibt nachts lesbar) */ teil?: 'haus' | 'tafel' }) {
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
    <g data-fuss={teil === 'tafel' ? undefined : 'Haltestelle'}>
      {teil !== 'tafel' && <>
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
      <NurNacht><Fl d={re(-19, -46.4, 9, 1.8) + re(9, -46.4, 9, 1.8)} f={LAMPE} /></NurNacht>
      <Fl d={re(-1.8, -92, 3.6, 36)} f={E.grund} />
      <Fl d={re(0.9, -92, 0.9, 36)} f={E.kante} />
      </>}
      {teil !== 'haus' && <g transform={`translate(${z(Math.min(34, Math.max(0, sb / 2 + 12 - platzLinks)))} 0)`}>
      {/* Tafel */}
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
      </g>}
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

/** Garküchen-Karren mit Schirm (Fischbällchen, Spieße) */
export function Karren({ f = P.rot.grund, saat = 1 }: { f?: string; saat?: number }) {
  const s = stufen(f)
  return (
    <g data-fuss="Karren">
      <path d="M-18 1h36l-7 3h-40z" fill={SCHATTEN} opacity="0.24" />
      <Mensch x={15} y={0} hemd={N.weiss} hose={P.blau.schatten} haar="kappe" spiegel saat={saat} />
      <Fl d={re(-0.8, -50, 1.6, 34)} f={BLECH.licht} />
      <path d="M-24 -44q4 -13 24 -14q20 1 24 14l-6 -2l-6 2l-6 -2l-6 2l-6 -2l-6 2l-6 -2z" fill={CREME.licht} />
      <path d="M-24 -44q4 -13 24 -14q-10 3 -12 12l-6 2l-6 -2zM0 -58q-4 5 -0 14l6 -2l6 2q-2 -11 -12 -14z" fill={s.grund} />
      <path d="M-24 -44q4 -13 24 -14q-16 3 -18.6 12.4z" fill={s.schatten} />
      <Fl d={re(-17, -21, 30, 14)} f={s.grund} />
      <NurNacht><Fl d="M-6 -43.500h0.500v3h-0.500z" f={EISEN.grund} /><circle cx="-5.700" cy="-39" r="1.800" fill={LAMPE} /></NurNacht>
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
  <g data-fuss="Fahrrad">
    <Li d="M-16 -6a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M4 -6a6 6 0 1 0 12 0a6 6 0 1 0 -12 0" f={EISEN.schatten} b={1.4} />
    <Li d="M-10 -6l4 -9h11l-7 9h-8M5 -15l-7 9l-4 -9M5 -15l5 9M5 -15l-1 -4h3" f={f} b={1.4} rund />
    <Fl d="M-9 -17h6l-1 1.6h-4z" f={EISEN.dunkel} />
  </g>
)

/* ---------------- Straßenmöbel ---------------- */

export const Laterne = ({ h = 74 }: { h?: number }) => (
  <g data-fuss="Laterne">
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
  <g data-fuss="Bank">
    <Fl d={re(-b / 2 + 3, -8, 2.4, 8) + re(b / 2 - 5.4, -8, 2.4, 8)} f={EISEN.schatten} />
    <Fl d={re(-b / 2, -16, b, 2) + re(-b / 2, -13, b, 2) + re(-b / 2, -8.6, b, 2.2)} f={HOLZ.licht} />
    <Fl d={re(-b / 2, -16, b, 0.6) + re(-b / 2, -13, b, 0.6) + re(-b / 2, -8.6, b, 0.7)} f={HOLZ.kante} />
    <Fl d={re(-b / 2, -6.4, b, 0.8)} f={HOLZ.dunkel} />
  </g>
)
export const Tonne = ({ f = P.gruen.grund }: { f?: string }) => {
  const s = stufen(f)
  return (
    <g data-fuss="Tonne">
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
  <g data-fuss="Hydrant">
    <Fl d="M-3.6 0v-9q0 -3 3.6 -3t3.6 3v9z" f={R.grund} />
    <Fl d="M-3.6 0v-9q0 -2 1.4 -2.6V0z" f={R.schatten} />
    <Fl d={re(-4.8, -2, 9.6, 2) + re(-5.6, -8.4, 11.2, 2.6)} f={R.licht} />
    <Fl d={re(-4.8, -0.6, 9.6, 0.6) + re(-5.6, -6.4, 11.2, 0.6)} f={R.dunkel} />
    <Fl d="M-1.4 -12h2.8v-2h-2.8z" f={O.licht} />
  </g>
)
export function Verkehrsschild({ art }: { art: 'park' | 'tempo' | 'kinder' }) {
  return (
    <g data-fuss="Verkehrsschild">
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

export type Platzart = 'plaza' | 'garten' | 'hafen' | 'wiese' | 'gras' | 'erde' | 'sand'

/** `gras` = Wiese ohne Pfad (das Wahrzeichen zeichnet seinen Weg selbst).
 *  Dorfplatz: Gras, festgetretene Erde oder Sand, Rand unregelmäßig; ein geschwungener Pfad führt zum Wahrzeichen */
function Dorfplatz({ x0, x1, oben, art }: { x0: number; x1: number; oben: number; art: 'wiese' | 'gras' | 'erde' | 'sand' }) {
  const SF = stufen(mische(P.ocker.licht, P.creme.grund, 0.42))
  const B = art === 'sand' ? SF : ERDE
  const [b, u, m] = [x1 - x0, GEHWEG + 0.6, (x0 + x1) / 2]
  const h = u - oben
  const saat = Math.round(x0)
  // Festgetretener Platz als Feld: in der Mitte kahl, zu den Rändern hin zunehmend bewachsen (kein Umriss, kein Oval)
  const feld = (x: number, y: number) => 0.86 - Math.pow(Math.abs(x - m) / (b / 2 - 6), 2.4) * 0.95 - Math.pow(Math.abs(y - oben - h * 0.56) / (h * 0.62), 2.6) * 0.34 + (rausch2(x, y, 33, 9, saat % 13) - 0.5) * 0.85 + (rausch2(x, y, 12, 4.5, saat % 7) - 0.5) * 0.4
  const insel = (t: number) => kontur((x, y) => Math.min(feld(x, y) - t, (x - x0 - 4) * 0.2, (x1 - 4 - x) * 0.2, (u - 4 - y) * 0.11 + (rausch2(x, y, 24, 7, saat % 11) - 0.5) * 1.1), 0, x0, x1, oben - 1, u + 1.5, 5, 2.4)
  const korn = reihe(Math.round(b * 0.62), (i) => { const [x, y] = [x0 + 6 + zufall(saat + i * 1.7) * (b - 12), oben + 4 + zufall(saat + i * 3.1) * (h - 6)]; return { x, y, r: zufall(i * 5.3 + saat), f: feld(x, y) } })
  // Pfad: schwingt vom Wahrzeichen zur Straße und wird breiter
  const pfad = (w: number) => {
    const mitte = (t: number) => m - 4 + Math.sin(t * 2.6 + saat) * 9 * (1 - t * 0.4)
    const l = reihe(7, (i) => { const t = i / 6; const q = (7 + t * t * 15 + zufall(saat + i) * 2) * w; return [mitte(t) - q, mitte(t) + q + zufall(saat + i * 3) * 2, oben + 1 + (h - 1) * t] })
    return `M${z(l[0][0])} ${z(l[0][2])}` + l.slice(1).map(([a, , y], i) => `Q${z(l[i][0])} ${z((l[i][2] + y) / 2)} ${z(a)} ${z(y)}`).join('') + `L${z(l[6][1])} ${z(l[6][2])}` + [...l].reverse().slice(1).map(([, c, y], i) => { const v = l[6 - i]; return `Q${z(v[1])} ${z((v[2] + y) / 2)} ${z(c)} ${z(y)}` }).join('') + 'z'
  }
  const nah = (x: number) => art === 'wiese' && Math.abs(x - m) < 26
  const im = (x: number) => (art === 'erde' || art === 'sand') && Math.abs(x - m) < b / 2 - 34
  const tuft = (n: number, k: number, hh: number) => reihe(n, (i) => { const [x, y] = [x0 + ((i + zufall(saat + i * 2 + k)) * b) / n, oben + 6 + zufall(saat + i * 5 + k) * (h - 7)]; return nah(x) || (im(x) && y > oben + 5 && y < u - 5) ? '' : graeser(x, x + 11, y, hh, i + k, 0.7) }).join('')
  const n = Math.round(b / 19)
  return (
    <g>
      {/* an den Seiten fällt die Wiese als flache Böschung ab */}
      <Fl d={`M${x0 - 8} ${u}q5 ${z(-h * 0.62)} 16 ${z(-h * 0.8)}q9 ${z(-h * 0.2)} 24 ${z(-h * 0.2)}H${x1 - 32}q15 0 24 ${z(h * 0.2)}q11 ${z(h * 0.18)} 16 ${z(h * 0.8)}z`} f={GRAS.grund} />
      <Fl d={`M${z(x0 + 22)} ${z(oben + 0.6)}Q${z(m)} ${z(oben - 0.4)} ${z(x1 - 22)} ${z(oben + 0.6)}Q${z(m)} ${z(oben + 3.4)} ${z(x0 + 22)} ${z(oben + 0.6)}z`} f={GRAS.schatten} />
      <Fl d={reihe(Math.ceil(b / 46), (i) => { const w = 34 + zufall(saat + i) * 34; return `M${z(x0 + i * 46)} ${z(oben + 7 + zufall(saat + i) * (h - 14))}q${z(w * 0.4)} -4 ${z(w)} 0q${z(-w * 0.4)} 3 ${z(-w)} 0z` }).join('')} f={mische(GRAS.licht, GRAS.grund, 0.3)} />
      <Fl d={reihe(Math.ceil(b / 58), (i) => { const w = 26 + zufall(saat + i * 3) * 26; return `M${z(x0 + 12 + i * 58)} ${z(oben + 9 + zufall(saat + i * 7) * (h - 14))}q${z(w * 0.5)} -3 ${z(w)} 0q${z(-w * 0.5)} 4 ${z(-w)} 0z` }).join('')} f={mische(GRAS.schatten, GRAS.grund, 0.4)} />
      {(art === 'erde' || art === 'sand') && (
        <>
          <Fl d={insel(0.2)} f={mische(GRAS.grund, B.schatten, 0.3)} /><Fl d={insel(0.33)} f={mische(GRAS.schatten, B.licht, 0.55)} /><Fl d={insel(0.46)} f={B.grund} />
          <Fl d={korn.filter((q) => q.f < 0.5 && q.f > -0.1).map((q) => re(q.x, q.y, 1.500 + q.r, 0.9)).join('')} f={B.licht} />
          <Fl d={korn.filter((q) => q.f > 0.1 && q.f < 0.62 && q.r > 0.35).map((q, i) => graeser(q.x, q.x + 7, q.y + 1.500, 4.600, i, 0.8)).join('')} f={GRAS.schatten} />
          <Fl d={korn.filter((q) => q.f > 0.05 && q.f < 0.5 && q.r < 0.5).map((q, i) => graeser(q.x, q.x + 6, q.y + 2, 4.200, i + 9, 0.7)).join('')} f={GRAS.licht} />
          <Fl d={reihe(8, (i) => { const w = b * (0.08 + zufall(saat + i) * 0.1); return `M${z(x0 + b * (0.26 + zufall(saat + i * 3) * 0.36))} ${z(oben + h * (0.24 + i * 0.075))}q${z(w * 0.5)} -2.400 ${z(w)} 0q${z(-w * 0.5)} 1.600 ${z(-w)} 0z` }).join('')} f={B.licht} />
          <Fl d={reihe(Math.floor(b / 12), (i) => re(x0 + b * 0.24 + (i * b * 0.52) / Math.floor(b / 12), oben + 7 + zufall(saat + i * 3) * (h - 15), 1.6 + zufall(i) * 1.8, 0.9)).join('')} f={B.schatten} />
          <Li d={`M${z(x0 + b * 0.24)} ${z(oben + h * 0.74)}q${z(b * 0.13)} -4 ${z(b * 0.27)} -1t${z(b * 0.24)} -1.600`} f={B.schatten} b={1.2} o={0.7} rund />
        </>
      )}
      {art === 'wiese' && (
        <>
          <Fl d={pfad(1.22)} f={mische(ERDE.schatten, GRAS.schatten, 0.5)} /><Fl d={pfad(1)} f={ERDE.grund} /><Fl d={pfad(0.5)} f={ERDE.licht} />
          <Fl d={reihe(14, (i) => { const t = zufall(saat + i * 3); return re(m - 4 + Math.sin(t * 2.6 + saat) * 9 * (1 - t * 0.4) + (zufall(i + saat) - 0.5) * (12 + t * 24), oben + 4 + t * (h - 6), 2, 0.9) }).join('')} f={ERDE.schatten} />
        </>
      )}
      <Fl d={tuft(n, 0, 6)} f={GRAS.schatten} /><Fl d={tuft(n, 9, 5)} f={GRAS.kante} />
      <Fl d={reihe(Math.floor(b / 7), (i) => { const [x, y] = [x0 + i * 7 + zufall(saat + i) * 6, oben + 5 + zufall(saat + i * 7) * (h - 8)]; return zufall(i * 3 + saat) < 0.42 && !nah(x) && !im(x) ? `M${z(x)} ${z(y)}a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0z` : '' }).join('')} f={N.weiss} />
      <Fl d={reihe(Math.floor(b / 11), (i) => { const [x, y] = [x0 + i * 11 + zufall(saat + i * 2) * 8, oben + 5 + zufall(saat + i * 9) * (h - 8)]; return zufall(i * 5 + saat) < 0.4 && !nah(x) && !im(x) ? `M${z(x)} ${z(y)}a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0z` : '' }).join('')} f={P.ocker.licht} />
    </g>
  )
}

export function Vorplatz({ x0, x1, oben, art }: { x0: number; x1: number; oben: number; art: Platzart }) {
  if (art === 'wiese' || art === 'gras' || art === 'erde' || art === 'sand') return <Dorfplatz x0={x0} x1={x1} oben={oben} art={art} />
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
