// Baukasten für die Häuserzeile: Obergeschosse und Dachabschlüsse. Jeder Baustein füllt die Breite b des Hauses
// (x von -b/2 bis b/2); y ist die Unterkante des Geschosses bzw. die Oberkante der Wand.
// Die Seiten sind Brandwände: nichts ragt nennenswert über -b/2 und b/2 hinaus, damit Häuser Wand an Wand stehen.
import type { ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import {
  Balken, Baluster, BETON, BLECH, bogenfeld, Bretter, Capiz, EISEN, Fahnen, Fl, GlasSchatten, HOLZ, INNEN, INNEN_W, Klima, Laibung, Lamellen, LAMPE,
  Li, re, reihe, res, rippen, SCHEIN, Spiegel, Steine, stufen, Text, Topf, Vorhang, Wurf, wurf, z, zufall, type Stufen,
} from '../bauten/teile'

export interface Geschoss {
  b: number
  y: number
  h: number
  /** Wand, Zierputz, Akzent */
  w: Stufen
  c: Stufen
  a: Stufen
  saat: number
  alt: boolean
}
export const CREME = stufen(ton(P.creme.grund, 0.03, 0.7))
export const BLOCK = stufen(ton(N.betonS, -0.06, 0.75))
export const ROST = ton(P.terra.grund, -0.02, 1.05)

const achsen = (n: number, b: number, rand: number) => reihe(n, (i) => -b / 2 + rand + ((b - 2 * rand) * (i + 0.5)) / n)

/** Putzpilaster mit Kapitell und Basis */
export function Pilaster({ x, y, b, h, s, auf, links = -999, t = 2 }: { x: number; y: number; b: number; h: number; s: Stufen; auf: string; links?: number; t?: number }) {
  return (
    <>
      <Wurf d={wurf(x, y, b, h, t, links, y + h)} auf={auf} />
      <Fl d={re(x, y, b, h)} f={s.grund} />
      <Fl d={re(x, y, 0.8, h) + re(x, y + 3.2, b, 0.6)} f={s.schatten} />
      <Fl d={re(x + b - 0.7, y, 0.7, h)} f={s.kante} />
      <Fl d={re(x - 0.8, y, b + 1.6, 1.6) + re(x - 0.8, y + h - 2, b + 1.6, 2)} f={s.licht} />
      <Fl d={re(x - 0.8, y + 1.6, b + 1.6, 0.6)} f={s.tief} />
    </>
  )
}

/** Gesims über die ganze Breite: Schatten, Fläche, Lichtkante */
export const Gesims = ({ b, y, h = 2.4, t = 3, s, auf }: { b: number; y: number; h?: number; t?: number; s: Stufen; auf: string }) => (
  <Balken x={-b / 2} y={y} b={b} h={h} t={t} s={s} auf={auf} links={-b / 2} rechts={b / 2} unten={999} />
)

/** Schmale Blechmarkise mit gezackter Kante */
export function Markise({ x, y, b, t = 5, f, auf }: { x: number; y: number; b: number; t?: number; f: Stufen; auf: string }) {
  const n = Math.round(b / 2)
  const w = (b + 3) / n
  return (
    <>
      <Wurf d={`M${z(x - 1.5)} ${y + t}h${z(b + 3)}l${-t * 0.4} ${t}h${z(-b - 3)}z`} auf={auf} />
      <path d={`M${x} ${y}h${b}l1.5 ${t}${reihe(n, () => `l${z(-w / 2)} 1.3l${z(-w / 2)} -1.3`).join('')}z`} fill={f.grund} />
      <Fl d={reihe(Math.ceil(n / 2), (i) => `M${z(x - 1.5 + i * 2 * w)} ${y + t}l${z(w / 2)} 1.3l${z(w / 2)} -1.3L${z(x + ((i * 2 + 1) * b) / n)} ${y}h${z(-b / n)}z`).join('')} f={f.licht} />
      <Fl d={re(x, y, b, 0.7)} f={f.kante} />
    </>
  )
}

/** Fenster mit Laibung und Inhalt nach Zustand */
export type Zustand = 'zu' | 'offen' | 'vorhang' | 'licht' | 'dunkel'
export function Fenster({ x, y, b, h, s, art, zustand, saat, bank = true, auf, stoff = P.ocker.licht }: { x: number; y: number; b: number; h: number; s: Stufen; art: 'lamellen' | 'sprossen' | 'capiz'; zustand: Zustand; saat: number; bank?: boolean; auf: string; stoff?: string }) {
  const t = 1.5
  const [ix, iy, ib, ih] = [x + t, y + t, b - t - 0.5, h - t]
  return (
    <>
      <Laibung x={x} y={y} b={b} h={h} t={t} s={s} />
      <Fl d={re(ix, iy, ib, ih)} f={zustand === 'licht' ? INNEN_W : INNEN} />
      {zustand === 'licht' && (
        <>
          <Fl d={re(ix, iy + ih * 0.3, ib, ih * 0.7)} f={SCHEIN} o={0.5} />
          <circle cx={ix + ib * 0.5} cy={iy + ih * 0.3} r="1.2" fill={LAMPE} />
        </>
      )}
      {art === 'lamellen' && zustand !== 'licht' && (
        <Lamellen x={ix} y={iy} b={ib} h={ih} n={Math.max(4, Math.round(ih / 1.8))} auf={zustand === 'offen' ? 0.85 : 0.25} />
      )}
      {art === 'capiz' && <Capiz x={ix} y={iy} b={zustand === 'offen' ? ib * 0.55 : ib} h={ih} nx={zustand === 'offen' ? 3 : 5} ny={6} s={HOLZ} saat={saat} luecken={0.05} />}
      {zustand === 'vorhang' && (
        <>
          <Vorhang x={ix} y={iy} b={ib * 0.36} h={ih * 0.94} f={stoff} />
          <Vorhang x={ix + ib * 0.72} y={iy} b={ib * 0.28} h={ih * 0.94} f={stoff} />
        </>
      )}
      {art === 'sprossen' && <Spiegel x={ix} y={iy} b={ib} h={ih} o={0.22} />}
      <GlasSchatten x={ix} y={iy} b={ib} h={ih} t={2} />
      <Fl d={re(ix + ib / 2 - 0.35, iy, 0.7, ih) + (art === 'sprossen' ? re(ix, iy + ih * 0.3, ib, 0.6) + re(ix, iy + ih * 0.65, ib, 0.6) : '')} f={CREME.licht} />
      {bank && <Balken x={x - 1.4} y={y + h} b={b + 2.8} h={1.6} t={2.2} s={s} auf={auf} unten={999} />}
    </>
  )
}

/* ================= Obergeschosse ================= */

/** Hohe Balkontüren mit Blechmarkisen, Balkone auf farbigen Konsolen (Calle Real, 1920er) */
export function OgBalkone({ b, y, h, w, c, a, saat }: Geschoss) {
  const n = b >= 72 ? 3 : 2
  const xs = achsen(n, b, 3)
  const fb = Math.min(13, (b - 6) / n - 9)
  return (
    <g>
      {[-b / 2, ...reihe(n - 1, (i) => (xs[i] + xs[i + 1]) / 2 - 1.7), b / 2 - 3.4].map((x) => (
        <Pilaster key={x} x={x} y={y - h + 2} b={3.4} h={h - 2} s={c} auf={w.grund} links={-b / 2} />
      ))}
      {xs.map((x, i) => {
        const zu = (['zu', 'vorhang', 'offen', 'licht'] as const)[(saat + i * 3) % 4]
        const fx = x - fb / 2
        const t = y - 27
        return (
          <g key={x}>
            <Laibung x={fx} y={t} b={fb} h={24} t={1.5} s={w} />
            <Fl d={re(fx + 1.5, t + 1.5, fb - 2, 22.5)} f={zu === 'licht' ? INNEN_W : INNEN} />
            {zu === 'licht' && <Fl d={re(fx + 1.5, t + 8, fb - 2, 16)} f={SCHEIN} o={0.5} />}
            {zu === 'vorhang' && <Vorhang x={fx + 1.5} y={t + 1.5} b={fb * 0.5} h={20} f={ton(a.licht, 0.04, 0.9)} />}
            {/* Läden */}
            {zu === 'zu' ? (
              <Lamellen x={fx + 1.5} y={t + 1.5} b={fb - 2} h={22.5} n={12} auf={0.1} f={a.grund} />
            ) : (
              <>
                <Lamellen x={fx - 3.4} y={t + 0.8} b={4} h={22.6} n={12} auf={0.1} f={a.grund} />
                <Lamellen x={fx + fb - 0.6} y={t + 0.8} b={4} h={22.6} n={12} auf={0.1} f={a.licht} />
              </>
            )}
            <GlasSchatten x={fx + 1.5} y={t + 1.5} b={fb - 2} h={22.5} t={4.4} />
            <Markise x={fx - 2.6} y={t - 4} b={fb + 5.2} f={i % 2 === saat % 2 ? BLECH : stufen(ton(ROST, 0.05, 0.8))} auf={w.grund} />
            {/* Balkon */}
            <Wurf d={wurf(fx - 4.4, y - 3.4, fb + 8.8, 3.4, 7, -b / 2, y + 7)} auf={w.grund} />
            <Fl d={`M${z(x - fb / 2 - 1)} ${y}q0 3.6 -2.4 4.6h2.8q2.4 -1 2.6 -4.6zM${z(x + fb / 2 - 2)} ${y}q0 3.6 -2.4 4.6h2.8q2.4 -1 2.6 -4.6z`} f={a.schatten} />
            {(saat + i) % 3 !== 1 && <Topf x={x + 2} y={y - 3} g={0.85} saat={saat + i * 7} bluete={i % 2 ? P.rot.licht : undefined} />}
            <Fl d={re(fx - 4, y - 9.6, fb + 8, 6.6)} f={w.tief} o={0.55} />
            <Baluster x={fx - 3.8} y={y - 9.4} b={fb + 7.6} h={6.4} s={CREME} schritt={2.7} />
            <Balken x={fx - 4.8} y={y - 10.8} b={fb + 9.6} h={1.6} t={1} s={CREME} auf={w.grund} unten={999} />
            <Balken x={fx - 4.8} y={y - 3.2} b={fb + 9.6} h={3.4} t={0} s={a} auf={w.grund} unten={999} />
          </g>
        )
      })}
    </g>
  )
}

/** Offene Loggia mit Säulen, Balustrade und Türen im Schatten der Rückwand */
export function OgLoggia({ b, y, h, w, c, a, saat }: Geschoss) {
  const [l, t, lb, lh] = [-b / 2 + 4.6, y - h + 4.4, b - 9.2, h - 6]
  const n = b >= 72 ? 3 : 2
  const st = reihe(n + 1, (i) => l + (lb * i) / n)
  const innen = stufen(w.schatten)
  return (
    <g>
      <Fl d={re(l, t, lb, lh)} f={innen.grund} />
      <Fl d={re(l + lb - 5, t, 5, lh)} f={innen.schatten} />
      <Fl d={re(l, t, 1.8, lh)} f={innen.licht} />
      <Fl d={re(l, t, lb, 7) + `M${l} ${t + 7}h${lb}v2.4z`} f={innen.tief} />
      {reihe(n, (i) => {
        const x = l + (lb * (i + 0.5)) / n
        const offen = (i + saat) % 2 === 0
        return (
          <g key={i}>
            <Fl d={re(x - 5.4, t + 5, 10.8, lh - 5)} f={innen.dunkel} />
            <Fl d={re(x - 4.4, t + 6, 8.8, lh - 6)} f={offen ? INNEN_W : INNEN} />
            {offen ? (
              <>
                <Fl d={re(x - 4.4, t + 10, 8.8, lh - 10)} f={SCHEIN} o={0.55} />
                <circle cx={x} cy={t + 9.4} r="1.2" fill={LAMPE} />
                <Fl d={re(x - 4.4, t + 6, 2, lh - 6)} f={a.schatten} />
              </>
            ) : (
              <Lamellen x={x - 4.4} y={t + 6} b={8.8} h={lh - 6} n={9} auf={0.1} f={a.schatten} />
            )}
          </g>
        )
      })}
      {/* Schaukelstuhl und Töpfe hinter der Brüstung */}
      <Topf x={l + 5} y={y - 3.4} g={1} art="schwert" saat={saat} />
      <Topf x={l + lb - 6} y={y - 3.4} g={0.95} saat={saat + 5} bluete={P.rot.licht} />
      <Topf x={l + lb * 0.36} y={t + 8.6} g={0.85} art="haengend" saat={saat + 9} f={P.holz.licht} />
      <Fl d={re(l, y - 11, lb, 9)} f={innen.dunkel} o={0.5} />
      <Baluster x={l} y={y - 10.6} b={lb} h={7.8} s={c} />
      <Balken x={l - 0.6} y={y - 12.2} b={lb + 1.2} h={1.8} t={1} s={c} auf={innen.grund} unten={999} />
      <Balken x={l - 0.6} y={y - 3} b={lb + 1.2} h={1.8} t={0} s={c} auf={innen.grund} unten={999} />
      {/* Säulen */}
      {st.map((x, i) => {
        const k = Math.min(Math.max(x - 1.8, l - 0.6), l + lb - 3)
        return (
          <g key={i}>
            <Fl d={re(k - 1.6, t, 1.6, lh)} f={innen.tief} o={0.6} />
            <Fl d={re(k, t, 3.6, lh)} f={c.grund} />
            <Fl d={re(k, t, 1, lh)} f={c.schatten} />
            <Fl d={re(k + 2.8, t, 0.8, lh)} f={c.kante} />
            <Fl d={`M${z(k - 1.4)} ${t}h6.4l-1.2 2.6h-4z` + re(k - 0.8, y - 14, 5.2, 1.4)} f={c.licht} />
            <Fl d={re(k - 0.2, t + 2.6, 4, 0.6)} f={c.tief} />
          </g>
        )
      })}
      <Fl d={re(-b / 2, y - h + 3.6, b, 0.8)} f={w.kante} />
    </g>
  )
}

/** Auskragendes Holzgeschoss mit Capiz-Schiebefenstern und Ventanillas */
export function OgErker({ b, y, h, w, a, saat, holz = HOLZ }: Geschoss & { holz?: Stufen }) {
  const [l, lb, t] = [-b / 2 + 1, b - 2, y - h + 2]
  const n = Math.max(3, Math.round(lb / 17))
  const f = (lb - 3) / n
  const weg = saat % n
  return (
    <g>
      <Wurf d={re(-b / 2, y + 1, b, 5.4)} auf={w.grund} />
      <Bretter x={l} y={t} b={lb} h={h - 2} d={2.6} s={holz} saat={saat} />
      <Fl d={re(l, t, lb, 3)} f={holz.dunkel} o={0.6} />
      {reihe(n, (i) => {
        const x = l + 1.5 + i * f + 1.2
        const fb = f - 2.4
        return (
          <g key={i}>
            <Fl d={re(x - 0.7, t + 3.4, fb + 1.4, 15.6)} f={holz.licht} />
            <Fl d={re(x, t + 4.2, fb, 14)} f={i === weg ? INNEN_W : INNEN} />
            {i === weg ? (
              <>
                <Fl d={re(x, t + 8, fb, 10.2)} f={SCHEIN} o={0.55} />
                <circle cx={x + fb * 0.62} cy={t + 8} r="1.3" fill={LAMPE} />
                <Capiz x={x} y={t + 4.2} b={fb * 0.42} h={14} nx={3} ny={6} s={holz} saat={saat + i} />
              </>
            ) : (
              <Capiz x={x} y={t + 4.2} b={fb} h={14} nx={6} ny={6} s={holz} saat={saat + i * 3} luecken={i % 2 ? 0.06 : 0} />
            )}
            <GlasSchatten x={x} y={t + 4.2} b={fb} h={14} t={1.8} />
            <Fl d={re(x + fb / 2 - 0.4, t + 4.2, 0.8, 14)} f={holz.licht} />
            {/* Ventanilla */}
            <Fl d={re(x, t + 21.4, fb, h - 27)} f={INNEN} />
            <Li d={reihe(Math.floor(fb / 1.6), (k) => `M${z(x + 0.8 + k * 1.6)} ${t + 21.4}v${h - 27}`).join('')} f={a.licht} b={0.6} />
            <Li d={`M${z(x)} ${z(t + 21.4 + (h - 27) / 2)}h${z(fb)}`} f={a.licht} b={0.6} />
          </g>
        )
      })}
      <Balken x={l - 0.6} y={t + 18.8} b={lb + 1.2} h={1.8} t={1.6} s={holz} auf={holz.grund} unten={999} />
      {reihe(n + 1, (i) => (
        <g key={i}>
          <Fl d={re(l + i * f + (i === n ? 0.6 : 0), t, 2.4, h - 2)} f={holz.schatten} />
          <Fl d={re(l + i * f + (i === n ? 0.6 : 0) + 1.8, t, 0.6, h - 2)} f={holz.licht} />
        </g>
      ))}
      <Balken x={-b / 2} y={y - 2} b={b} h={2.6} t={0} s={holz} auf={w.grund} unten={999} />
      <Fl d={reihe(n + 1, (i) => `M${z(l + 1 + i * (f - 0.6))} ${y + 0.6}h2.4v1.8q-0.4 2 -2.4 2.6z`).join('')} f={holz.schatten} />
    </g>
  )
}

/** Nachkriegsmoderne: Fensterband mit Lamellen, Betonlisenen, Brüstung in Akzentfarbe, Klimageräte */
export function OgBand({ b, y, h, w, c, a, saat, alt }: Geschoss) {
  const n = Math.max(3, Math.round(b / 15))
  const f = (b - 7) / n
  const t = y - h + 6
  return (
    <g>
      <Laibung x={-b / 2 + 3} y={t} b={b - 6} h={15.4} t={1.6} s={w} />
      {reihe(n, (i) => {
        const x = -b / 2 + 3.5 + i * f
        const k = (saat + i * 5) % 6
        return (
          <g key={i}>
            {k === 1 ? (
              <>
                <Fl d={re(x, t + 1.6, f, 13.8)} f={INNEN_W} />
                <Fl d={re(x, t + 5, f, 10.4)} f={SCHEIN} o={0.6} />
              </>
            ) : k === 3 ? (
              <>
                <Fl d={re(x, t + 1.6, f, 13.8)} f={INNEN} />
                <Vorhang x={x} y={t + 1.6} b={f * 0.7} h={12.6} f={ton(a.licht, 0.05, 0.85)} />
              </>
            ) : (
              <Lamellen x={x} y={t + 1.6} b={f} h={13.8} n={7} auf={[0.15, 0, 0.8, 0, 0.35, 0.55][k]} />
            )}
          </g>
        )
      })}
      <GlasSchatten x={-b / 2 + 4.6} y={t + 1.6} b={b - 8} h={13.8} t={3.4} />
      <Fl d={reihe(n + 1, (i) => re(-b / 2 + 3 + i * f, t, 1, 15.4)).join('')} f={BLECH.kante} />
      {/* Brüstung mit Lochsteinband */}
      <Fl d={re(-b / 2 + 3, t + 17, b - 6, h - 25)} f={a.grund} />
      <Fl d={re(-b / 2 + 3, t + 17, b - 6, 1)} f={a.schatten} />
      <Fl d={reihe(Math.floor((b - 10) / 4), (i) => re(-b / 2 + 5.4 + i * 4, t + 19.2, 2.2, 2.2)).join('')} f={a.tief} />
      <Fl d={reihe(Math.floor((b - 10) / 4), (i) => re(-b / 2 + 5.4 + i * 4, t + 20.6, 2.2, 0.8)).join('')} f={a.kante} />
      <Balken x={-b / 2 + 1} y={t - 2.8} b={b - 2} h={2} t={5} s={c} auf={w.grund} links={-b / 2} unten={999} />
      <Balken x={-b / 2 + 1.6} y={t + 15.4} b={b - 3.2} h={1.6} t={2} s={c} auf={a.grund} links={-b / 2} unten={999} />
      {b > 60 && <Klima x={b * 0.12} y={t + 17.6} auf={a.grund} spur={alt ? 7 : 3} />}
      <Pilaster x={-b / 2} y={y - h + 1} b={3} h={h - 1} s={c} auf={w.grund} links={-b / 2} />
      <Pilaster x={b / 2 - 3} y={y - h + 1} b={3} h={h - 1} s={c} auf={w.grund} links={-b / 2} />
    </g>
  )
}

/** Schlichtes Wohngeschoss: zwei verschiedene Fenster, eins mit Käfiggitter und Pflanzen, Fallrohr */
export function OgWohnen({ b, y, h, w, c, a, saat, alt }: Geschoss) {
  const gross = b * 0.3
  const klein = b * 0.24
  const sp = saat % 2 ? 1 : -1
  const [xg, xk] = [sp * b * 0.2 - gross / 2, -sp * b * 0.23 - klein / 2]
  const t = y - h + 7
  return (
    <g>
      <Fl d={re(-b / 2, y - 4.6, b, 4.6)} f={w.schatten} />
      <Fl d={re(-b / 2, y - 4.6, b, 0.7)} f={w.kante} />
      <Fenster x={xk} y={t} b={klein} h={15} s={c} art="lamellen" zustand={saat % 3 ? 'zu' : 'offen'} saat={saat} auf={w.grund} />
      <Markise x={xk - 1} y={t - 4.4} b={klein + 2} t={4} f={a} auf={w.grund} />
      <Fenster x={xg} y={t} b={gross} h={16} s={c} art="sprossen" zustand="vorhang" saat={saat + 1} auf={w.grund} stoff={ton(a.licht, 0.06, 0.8)} />
      <Topf x={xg + 4} y={t + 17} g={0.8} saat={saat + 3} bluete={P.ocker.licht} />
      <Topf x={xg + gross - 5} y={t + 17} g={0.8} art="schwert" saat={saat + 4} f={P.rot.licht} />
      <Li d={reihe(Math.floor(gross / 3) + 1, (i) => `M${z(xg - 0.6 + (i * (gross + 1.2)) / Math.floor(gross / 3))} ${t - 1.6}v19.6`).join('') + `M${z(xg - 0.6)} ${t - 1.6}h${z(gross + 1.2)}M${z(xg - 0.6)} ${t + 7.6}h${z(gross + 1.2)}` + reihe(Math.floor(gross / 6), (i) => `M${z(xg + 1.6 + i * 6)} ${t + 4}l2.4 -2.6l2.4 2.6l-2.4 2.6z`).join('')} f={CREME.kante} b={0.55} />
      <Fl d={re(xg - 1.2, t + 17.4, gross + 2.4, 1.2)} f={CREME.licht} />
      <Fl d={re(xg - 1.2, t + 18.6, gross + 2.4, 0.6)} f={w.tief} />
      {alt && <Klima x={sp > 0 ? -b / 2 + 5 : b / 2 - 15} y={y - 12} auf={w.grund} spur={5} />}
      {/* Fallrohr */}
      <Fl d={re(sp * (b / 2 - 4.4), y - h, 1.5, h)} f={BLECH.grund} />
      <Fl d={re(sp * (b / 2 - 4.4) + 1, y - h, 0.5, h) + re(sp * (b / 2 - 4.4) - 0.5, y - h + 12, 2.5, 0.9)} f={BLECH.kante} />
      <Fl d={re(sp * (b / 2 - 4.4) - 1.2, y - h, 1.2, h)} f={w.schatten} />
    </g>
  )
}

/** Rundbogenfenster mit Einfassung, Schlussstein, Brüstungsrelief */
export function OgBogen({ b, y, h, w, c, a, saat }: Geschoss) {
  const n = b >= 68 ? 3 : 2
  const xs = achsen(n, b, 4)
  const fb = Math.min(12, (b - 8) / n - 7)
  const t = y - h + 5
  return (
    <g>
      <Fl d={reihe(Math.floor((h - 4) / 5), (i) => re(-b / 2, y - h + 5 + i * 5, b, 0.5)).join('')} f={w.schatten} o={0.7} />
      {xs.map((x, i) => {
        const auf = (saat + i) % 3
        return (
          <g key={x}>
            <Wurf d={bogenfeld(x - fb / 2 - 3.2, t - 0.6, fb + 4.8, 22.6, fb / 2 + 1.6)} auf={w.grund} />
            <Fl d={bogenfeld(x - fb / 2 - 2, t - 2, fb + 4, 23, fb / 2 + 2)} f={c.grund} />
            <Fl d={re(x + fb / 2 + 1.2, t + fb / 2 + 1, 0.8, 19 - fb / 2)} f={c.kante} />
            <Fl d={re(x - fb / 2 - 2, t + fb / 2 + 1, 0.8, 19 - fb / 2)} f={c.schatten} />
            <Fl d={bogenfeld(x - fb / 2, t, fb, 20, fb / 2)} f={c.tief} />
            <Fl d={bogenfeld(x - fb / 2 + 1.2, t + 1.2, fb - 1.6, 18.8, fb / 2 - 0.8)} f={auf === 0 ? INNEN_W : INNEN} />
            {auf === 0 && <circle cx={x} cy={t + 8} r="1.3" fill={LAMPE} />}
            {auf === 1 ? (
              <Lamellen x={x - fb / 2 + 1.2} y={t + 6} b={fb - 1.6} h={14} n={8} auf={0.1} f={a.grund} />
            ) : (
              <>
                <Lamellen x={x - fb / 2 + 1.2} y={t + 6} b={fb * 0.3} h={14} n={8} auf={0.1} f={a.schatten} />
                <Lamellen x={x + fb / 2 - fb * 0.3 - 0.4} y={t + 6} b={fb * 0.3} h={14} n={8} auf={0.1} f={a.grund} />
              </>
            )}
            <Fl d={re(x - fb / 2 + 1.2, t + 5.2, fb - 1.6, 0.9) + reihe(3, (k) => `M${z(x - 0.3 + (k - 1) * fb * 0.25)} ${t + 5.4}L${z(x - 0.3 + (k - 1) * fb * 0.42)} ${z(t + 1.6 + Math.abs(k - 1) * 1.6)}h0.7L${z(x + 0.4 + (k - 1) * fb * 0.25)} ${t + 5.4}z`).join('')} f={c.licht} />
            <Fl d={`M${x - 1.8} ${t - 3}h3.6l-0.8 4.4h-2z`} f={c.kante} />
            <Balken x={x - fb / 2 - 3} y={t + 20} b={fb + 6} h={1.6} t={2.2} s={c} auf={w.grund} links={-b / 2} unten={999} />
            <Fl d={re(x - fb / 2 - 0.6, t + 23.4, fb + 1.2, Math.max(1, h - 31))} f={w.schatten} />
            <Fl d={re(x - fb / 2, t + 24, fb + 0.6, Math.max(0.4, h - 31.6))} f={c.schatten} />
          </g>
        )
      })}
    </g>
  )
}

/* ================= Dachabschlüsse ================= */

export interface Abschluss {
  b: number
  y: number
  w: Stufen
  c: Stufen
  a: Stufen
  saat: number
  alt: boolean
  text?: string
}

/** Vase auf dem Brüstungspfeiler */
const Vase = ({ x, y, s }: { x: number; y: number; s: Stufen }) => (
  <>
    <path d={`M${x - 1.4} ${y}h2.8l-0.5 -1.4q2.8 -1.6 2.3 -4.6h-6.4q-0.5 3 2.3 4.6z`} fill={s.grund} />
    <path d={`M${x - 1.4} ${y}h1.2l-0.2 -1.4q-1.8 -1.6 -1.6 -4.6h-1.2q-0.5 3 2.3 4.6z`} fill={s.schatten} />
    <Fl d={re(x - 3.6, y - 6.8, 7.2, 0.9)} f={s.kante} />
  </>
)

/** Gesims, Brüstung und geschwungener Giebel mit Jahreszahl, Vasen auf den Ecken */
export function KrVolute({ b, y, w, c, saat, alt, text }: Abschluss) {
  const g = Math.min(40, b * 0.54)
  return (
    <g>
      <Fl d={re(-b / 2, y - 9, b, 9)} f={w.grund} />
      <Fl d={reihe(Math.floor((b - g) / 2 / 3), (i) => re(-b / 2 + 5 + i * 3, y - 7, 1.5, 5) + re(b / 2 - 6.5 - i * 3, y - 7, 1.5, 5)).join('')} f={w.schatten} />
      <path d={`M${-g / 2} ${y}V${y - 10}q0 -3 3 -3.4q3 -0.4 4.4 -4q1.6 -3.8 5.4 -3.8q1.6 -5 ${g / 2 - 12.8} -5q${g / 2 - 14.4} 0 ${g / 2 - 12.8} 5q3.8 0 5.4 3.8q1.4 3.6 4.4 4q3 0.4 3 3.4V${y}z`} fill={c.grund} />
      <path d={`M${-g / 2} ${y}V${y - 10}q0 -3 3 -3.4q3 -0.4 4.4 -4q1.6 -3.8 5.4 -3.8q-2.6 2 -3 5q-1 3.6 -4.6 4.4q-2.4 0.6 -2.6 3V${y}z`} fill={c.schatten} />
      <path d={`M${g / 2 - 12.8} ${y - 21.2}q3.8 0 5.4 3.8q1.4 3.6 4.4 4q3 0.4 3 3.4l-1.4 0.4q-0.4 -2 -2.8 -2.4q-3.6 -0.8 -4.8 -4.2q-1 -3 -4 -3.6z`} fill={c.kante} />
      <Fl d={re(-g / 2 + 5, y - 9.6, g - 10, 6.8)} f={c.licht} />
      <Fl d={re(-g / 2 + 5, y - 9.6, g - 10, 0.6)} f={c.tief} />
      <Text x={0} y={y - 4.2} g={6} f={w.tief} t={text ?? String(1921 + (saat % 14))} />
      <Fl d={reihe(7, (i) => `M-0.7 ${y - 12}h1.4l${z((i - 3) * 1.5)} ${z(-7 + Math.abs(i - 3) * 1.1)}h-1.2z`).join('')} f={c.tief} />
      {[-b / 2, b / 2 - 5].map((x) => (
        <g key={x}>
          <Fl d={re(x, y - 13, 5, 13)} f={c.grund} />
          <Fl d={re(x, y - 13, 1, 13)} f={c.schatten} />
          <Fl d={re(x - 0.4, y - 14.2, 5.8, 1.4)} f={c.kante} />
          <Vase x={x + 2.5} y={y - 14.2} s={c} />
        </g>
      ))}
      <Fl d={re(-b / 2 + 5, y - 10, (b - g) / 2 - 5, 1.2) + re(g / 2, y - 10, (b - g) / 2 - 5, 1.2)} f={c.kante} />
      <Gesims b={b} y={y - 1.4} h={2.8} t={4} s={c} auf={w.grund} />
      {alt && <Fahnen l={[[-b / 2 + 8, y + 1.6, 4, 7], [b / 2 - 13, y + 1.6, 3, 9], [-g / 2 + 1, y - 9, 2, 5]]} auf={w.grund} />}
    </g>
  )
}

/** Attika mit Balustern zwischen Pfeilern, dahinter ein Stück Blechdach */
export function KrBaluster({ b, y, w, c, saat, alt }: Abschluss) {
  const n = b > 64 ? 3 : 2
  const f = (b - 4) / n
  return (
    <g>
      <path d={`M${-b / 2 + 8} ${y - 8}l5 -9h${b - 26}l5 9z`} fill={ROST} />
      <Fl d={rippen(-b / 2 + 10, b / 2 - 10, y - 17, y - 8, 3.4, 1.1, 0.08)} f={ton(ROST, -0.08)} />
      <Fl d={re(-b / 2 + 13, y - 17.6, b - 26, 1)} f={ton(ROST, 0.1)} />
      <Fl d={re(-b / 2, y - 9.4, b, 8)} f={w.tief} o={0.75} />
      {reihe(n, (i) => (
        <Baluster key={i} x={-b / 2 + 4 + i * f} y={y - 9} b={f - 4} h={7.6} s={c} />
      ))}
      <Balken x={-b / 2} y={y - 10.6} b={b} h={1.8} t={0} s={c} auf={w.grund} unten={999} />
      {reihe(n + 1, (i) => (
        <g key={i}>
          <Fl d={re(-b / 2 + i * f, y - 12, 4, 12)} f={c.grund} />
          <Fl d={re(-b / 2 + i * f, y - 12, 0.9, 12)} f={c.schatten} />
          <Fl d={re(-b / 2 + i * f + 3.3, y - 12, 0.7, 12) + re(-b / 2 + i * f - 0.3, y - 13, 4.6, 1.2)} f={c.kante} />
        </g>
      ))}
      <Gesims b={b} y={y - 1.4} h={3} t={4} s={c} auf={w.grund} />
      <Fl d={reihe(Math.floor(b / 4), (i) => re(-b / 2 + 1 + i * 4, y + 1.6, 2, 1.4)).join('')} f={c.schatten} />
      {alt && <Fahnen l={[[-b / 2 + f - 1, y + 3, 4, 10], [b / 2 - 6, y + 3, 3, 6 + (saat % 5)]]} auf={w.grund} />}
    </g>
  )
}

/** Pultdach aus Wellblech mit Überstand, Flicken und Rost; Entlüftungsrohr oder Antenne */
export function KrBlech({ b, y, w, saat, alt, a }: Abschluss) {
  const s = saat % 3 === 0 ? BLECH : saat % 3 === 1 ? stufen(ton(ROST, 0.02, 0.9)) : a
  const n = Math.round(b / 3.2)
  const d = b / n
  return (
    <g>
      <path d={`M${-b / 2 + 3} ${y - 15}h${b - 6}l3 12h${-b}z`} fill={s.grund} />
      <Fl d={rippen(-b / 2 + 0.6, b / 2 - 1, y - 15, y - 3, 3.2, 1, 0.06)} f={s.schatten} />
      <Fl d={rippen(-b / 2 + 1.8, b / 2 - 1, y - 15, y - 3, 3.2, 0.5, 0.06)} f={s.licht} />
      {alt && (
        <>
          <Fl d={`M${z(b * 0.1)} ${y - 13}h${z(b * 0.18)}l1.4 9.4h${z(-b * 0.19)}z`} f={ton(ROST, 0.06, 0.9)} />
          <Fl d={rippen(b * 0.1, b * 0.28, y - 13, y - 3.6, 3.2, 1, 0.06)} f={ton(ROST, -0.05)} />
          <Fahnen l={reihe(5, (i) => [-b / 2 + 6 + i * b * 0.13, y - 12, 1.2, 6])} auf={ROST} o={0.7} />
        </>
      )}
      <Fl d={re(-b / 2 + 2.4, y - 16, b - 4.8, 1.4)} f={s.kante} />
      <Wurf d={re(-b / 2, y, b, 5.4)} auf={w.grund} o={0.5} />
      <Fl d={re(-b / 2, y - 1.2, b, 1.6)} f={w.dunkel} />
      <path d={`M${-b / 2} ${y - 3}h${b}v1.6${reihe(n, () => `q${z(-d / 2)} 1.8 ${z(-d)} 0`).join('')}z`} fill={s.tief} />
      <Fl d={re(-b / 2, y - 3.2, b, 0.7)} f={s.kante} />
      <Fl d={re(-b * 0.28, y - 22, 2, 8) + re(-b * 0.28 - 0.8, y - 23.4, 3.6, 1.6)} f={BLECH.schatten} />
      <Li d={`M${b * 0.3} ${y - 15}v-15M${b * 0.3 - 5} ${y - 28}h10M${b * 0.3 - 3.6} ${y - 25.4}h7.2M${b * 0.3 - 2.4} ${y - 22.8}h4.8`} f={EISEN.licht} b={0.6} />
    </g>
  )
}

/** Dachterrasse: Brüstung aus Hohlblock, Wäsche, Wassertank, Pfeilerstümpfe */
export function KrTerrasse({ b, y, w, saat, alt, a }: Abschluss) {
  const sp = saat % 2 ? 1 : -1
  const tx = sp * b * 0.27
  const T = stufen(ton(saat % 3 ? P.blau.grund : N.betonS, 0.04, 1.1))
  const [w0, w1] = sp > 0 ? [-b / 2 + 4, b * 0.08] : [-b * 0.08, b / 2 - 4]
  return (
    <g>
      <Li d={`M${z(w0)} ${y - 27}V${y - 8}M${z(w1)} ${y - 27}V${y - 8}`} f={HOLZ.schatten} b={1.2} />
      <Li d={`M${z(w0)} ${y - 26}q${z((w1 - w0) / 2)} 3.6 ${z(w1 - w0)} 0`} f={EISEN.licht} b={0.45} />
      {[P.rot.licht, N.weiss, P.blau.licht, P.ocker.licht].map((f, i) => {
        const x = w0 + 2 + ((w1 - w0 - 4) * i) / 4
        const br = (w1 - w0) / 5.2
        const lg = 7 + zufall(saat + i) * 5
        const yy = y - 25.4 + Math.sin((Math.PI * (i + 0.5)) / 4) * 1.6
        return (
          <g key={i}>
            <Fl d={`M${z(x)} ${z(yy)}h${z(br)}l0.5 ${z(lg)}q${z(-br / 2)} 1 ${z(-br - 0.6)} -0.3z`} f={f} />
            <Fl d={`M${z(x)} ${z(yy)}h${z(br * 0.28)}l-0.2 ${z(lg)}h${z(-br * 0.28)}z`} f={ton(f, -0.09)} />
          </g>
        )
      })}
      {/* Tank auf Gestell */}
      <Fl d={re(tx - 6, y - 12, 1.8, 6) + re(tx + 4.4, y - 12, 1.8, 6)} f={BETON.tief} />
      <Fl d={re(tx - 7.4, y - 13.6, 15, 1.8)} f={BETON.licht} />
      <path d={`M${tx - 6.4} ${y - 13.6}v-14q0.4 -2.8 4 -3.4h5q3.8 0.6 4.2 3.4v14z`} fill={T.grund} />
      <path d={`M${tx - 6.4} ${y - 13.6}v-14q0.4 -2.8 4 -3.4q-1.4 2 -1.4 4v13.4z`} fill={T.schatten} />
      <path d={`M${tx + 3.6} ${y - 13.6}v-14q0 -2.2 -1 -3.4q3.6 0.8 4.2 3.4v14z`} fill={T.licht} />
      <Fl d={re(tx - 6.4, y - 26.4, 13.2, 0.7) + re(tx - 6.4, y - 21.6, 13.2, 0.7) + re(tx - 6.4, y - 17, 13.2, 0.7) + re(tx - 2, y - 32.4, 4.4, 1.6)} f={T.tief} />
      {/* Brüstung */}
      <Fl d={re(-b / 2, y - 9, b, 9)} f={BLOCK.grund} />
      <Steine felder={[[-b / 2 + 4, y - 8, b - 8, 8]]} saat={saat} s={BLOCK} bs={5.4} hs={2.7} dichte={0.85} fuge={0.45} />
      <Fl d={re(-b / 2, y - 9.8, b, 1.2)} f={BLOCK.kante} />
      {[-b / 2, b / 2 - 4.4].map((x, i) => (
        <g key={x}>
          <Li d={reihe(3, (k) => `M${z(x + 1 + k * 1.2)} ${y - 13}q${z((zufall(saat + k + i) - 0.5) * 1.6)} -4 ${z((zufall(saat + k * 2 + i) - 0.5) * 2.4)} -7`).join('')} f={ton(P.terra.schatten, -0.04)} b={0.6} />
          <Fl d={re(x, y - 14, 4.4, 14)} f={BETON.grund} />
          <Fl d={re(x, y - 14, 1.2, 14)} f={BETON.schatten} />
          <Fl d={re(x + 3.7, y - 14, 0.7, 14) + re(x, y - 14, 4.4, 0.7)} f={BETON.kante} />
        </g>
      ))}
      <Topf x={-sp * 4} y={y - 9.8} g={0.9} saat={saat + 3} />
      <Gesims b={b} y={y - 1} h={2.8} t={4.4} s={a} auf={w.grund} />
      {alt && <Fahnen l={[[-b / 2 + 7, y + 2, 4, 9], [b * 0.1, y + 2, 2.4, 6], [b / 2 - 9, y + 2, 3, 11]]} auf={w.grund} />}
    </g>
  )
}

/** Flache Brüstung mit senkrechten Lisenen und aufgesetztem Schriftzug (1950er) */
export function KrSchrift({ b, y, w, c, a, alt, text = 'Rialto' }: Abschluss) {
  const g = Math.min(8.4, (b * 0.86) / (text.length * 0.64))
  return (
    <g>
      <Fl d={re(-b / 2, y - 14, b, 14)} f={w.grund} />
      <Fl d={re(-b / 2, y - 14, 1, 14)} f={w.schatten} />
      <Fl d={re(-b / 2, y - 12.6, b, 1) + re(-b / 2, y - 2.6, b, 1)} f={a.grund} />
      <Text x={0.5} y={y - 4 + 0.7} g={g} f={w.tief} t={text} sperr={0.06} />
      <Text x={0} y={y - 4} g={g} f={c.kante} t={text} sperr={0.06} />
      <Balken x={-b / 2} y={y - 15.4} b={b} h={2} t={0} s={c} auf={w.grund} unten={999} />
      <Fl d={re(b / 2 - 9, y - 22, 5, 22)} f={a.grund} />
      <Fl d={re(b / 2 - 9, y - 22, 1.1, 22)} f={a.schatten} />
      <Fl d={re(b / 2 - 4.8, y - 22, 0.8, 22) + re(b / 2 - 9.6, y - 23.2, 6.2, 1.4)} f={a.kante} />
      <Gesims b={b} y={y - 1.2} h={2.4} t={3.4} s={c} auf={w.grund} />
      {alt && <Fahnen l={[[-b / 2 + 4, y - 11.4, 3, 6], [b / 2 - 14, y - 11.4, 3, 7], [-b * 0.1, y + 1.2, 3, 8]]} auf={w.grund} />}
    </g>
  )
}

/** Walmdach aus Blech mit kleiner Gaube; Traufe bündig mit den Brandwänden */
export function KrWalm({ b, y, w, a, saat, alt }: Abschluss) {
  const s = a
  const h = 20
  return (
    <g>
      <path d={`M${-b / 2} ${y - 2}L${-b / 2 + 15} ${y - h - 2}H${b / 2 - 15}L${b / 2} ${y - 2}z`} fill={s.grund} />
      <path d={`M${-b / 2} ${y - 2}L${-b / 2 + 15} ${y - h - 2}l2 0L${-b / 2 + 12} ${y - 2}z`} fill={s.schatten} />
      <path d={`M${b / 2} ${y - 2}L${b / 2 - 15} ${y - h - 2}h-2L${b / 2 - 10} ${y - 2}z`} fill={s.licht} />
      <Fl d={rippen(-b / 2 + 15, b / 2 - 14, y - h - 2, y - 2, 4.2, 1, 0.24)} f={s.schatten} />
      <Fl d={re(-b / 2 + 14, y - h - 3.2, b - 28, 1.6)} f={s.kante} />
      {/* Gaube */}
      <Fl d={`M-9 ${y - 6}L0 ${y - 17}L9 ${y - 6}z`} f={s.tief} />
      <Fl d={`M-7 ${y - 6.6}L-0.6 ${y - 14.6}L6 ${y - 6.6}z`} f={CREME.grund} />
      <Fl d={reihe(4, (i) => re(-4 + i * 0.9, y - 7.8 - i * 1.5, 7 - i * 1.9, 0.8)).join('')} f={CREME.tief} />
      <Fl d={`M0 ${y - 17.6}L10 ${y - 5.6}h-2L0 ${y - 15.4}z`} f={s.kante} />
      {alt && <Fahnen l={[[-b * 0.28, y - 16, 3, 9], [b * 0.2, y - 18, 2.4, 11]]} auf={mische(s.grund, ROST, 0.7)} o={0.6} />}
      <Wurf d={re(-b / 2, y, b, 6)} auf={w.grund} o={0.5} />
      <Fl d={re(-b / 2, y - 1, b, 1.6)} f={w.dunkel} />
      <Fl d={re(-b / 2, y - 2.6, b, 2)} f={s.tief} />
      <Fl d={re(-b / 2, y - 3, b, 0.8)} f={s.kante} />
      <Fl d={reihe(Math.floor(b / 6), (i) => re(-b / 2 + 2 + i * 6 + (saat % 2), y - 0.6, 1.4, 2.6)).join('')} f={HOLZ.schatten} />
    </g>
  )
}

export type Baustein<T> = (p: T) => ReactNode
export { res }
