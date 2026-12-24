// Baukasten für die Häuserzeile: Erdgeschosse (40 hoch). Jeder Laden hat eigene Waren und Möbel, keine Texttafel
// allein. `schild` = false, wenn ein gemeinsames Vordach oder ein Arkadengang davor sitzt und das Schild selbst trägt.
import { useContext } from 'react'
import { mische, N, P, ton } from '../farben'
import {
  Balken, BLECH, EISEN, Fahnen, Fl, GlasSchatten, HOLZ, INNEN, INNEN_W, Laibung, LAMPE, Li, re, reihe, SCHEIN, Spiegel, Steine, stufen, Text, Topf, Vorhang,
  Wurf, wurf, z, zufall, type Stufen,
} from '../bauten/teile'
import { BLOCK, CREME, Fenster, ROST } from './fassade'
import { Mensch } from './natur'
import { Spaet } from './spaet'

export interface Laden {
  b: number
  w: Stufen
  c: Stufen
  a: Stufen
  saat: number
  alt: boolean
  name?: string
  schild?: boolean
}
const WAREN = [P.rot.licht, P.ocker.licht, P.petrol.licht, N.weiss, P.blau.licht, P.gruen.licht]

/** Schild über dem Laden mit farbigen Enden */
export function Schild({ x, y, b, h = 8, name, f, grund = stufen(ton(P.creme.grund, 0.045, 0.6)), auf, t = 2 }: { x: number; y: number; b: number; h?: number; name: string; f: string; grund?: Stufen; auf: string; t?: number }) {
  const g = Math.min(6.4, h * 0.78, (b - 9) / (name.length * 0.61))
  return (
    <>
      <Balken x={x} y={y} b={b} h={h} t={t} s={grund} auf={auf} unten={999} />
      <Fl d={re(x + 0.9, y + 1, 1.8, h - 2) + re(x + b - 2.7, y + 1, 1.8, h - 2)} f={f} />
      {g >= 4.6 ? <Text x={x + b / 2} y={y + h / 2 + g * 0.35} g={g} f={f} t={name} /> : <Fl d={re(x + 6, y + h / 2 - 0.8, b - 12, 1.6)} f={f} />}
    </>
  )
}

/** Regalbrett mit Waren in Farbgruppen */
export function Regal({ x, y, b, saat, hoch = 4.4 }: { x: number; y: number; b: number; saat: number; hoch?: number }) {
  const teile = WAREN.map(() => '')
  let p = x + 0.4
  for (let i = 0; p < x + b - 2; i++) {
    const w = zufall(saat + i * 3.7)
    const c = Math.floor(zufall(saat * 2 + i * 1.9) * WAREN.length)
    const [bb, hh] = [1.2 + w * 1.2, hoch * (0.5 + zufall(saat + i * 5) * 0.5)]
    for (let k = 0; k < 2 + Math.floor(w * 3) && p < x + b - bb; k++, p += bb + 0.25) teile[c] += re(p, y - hh, bb, hh)
    p += 0.5
  }
  return (
    <>
      {WAREN.map((f, i) => teile[i] && <Fl key={i} d={teile[i]} f={f} />)}
      <Fl d={re(x, y, b, 0.8)} f={HOLZ.licht} />
      <Fl d={re(x, y + 0.8, b, 0.9)} f={INNEN} o={0.5} />
    </>
  )
}

/** Offener Ladenraum mit Licht: Laibung, warmer Raum, Rollladenkasten oben */
function Raum({ x, y, b, h, s, kasten = true }: { x: number; y: number; b: number; h: number; s: Stufen; kasten?: boolean }) {
  return (
    <>
      <Laibung x={x} y={y} b={b} h={h} t={2} s={s} />
      <Fl d={re(x + 2, y + 2, b - 2, h - 2)} f={INNEN_W} />
      <Fl d={re(x + 2, y + 7, b - 2, h - 7)} f={SCHEIN} o={0.32} />
      {kasten && (
        <>
          <Fl d={re(x + 0.4, y, b - 0.4, 3.4)} f={BLECH.grund} />
          <Fl d={re(x + 0.4, y + 1, b - 0.4, 0.4) + re(x + 0.4, y + 2.2, b - 0.4, 0.4)} f={BLECH.schatten} />
          <Fl d={re(x + 0.4, y + 3, b - 0.4, 0.7)} f={BLECH.kante} />
        </>
      )}
    </>
  )
}
const Lampe = ({ x, y }: { x: number; y: number }) => (
  <>
    <circle cx={x} cy={y + 3} r="4.4" fill={SCHEIN} opacity="0.55" />
    <Fl d={re(x - 0.2, y, 0.4, 2) + `M${z(x - 1.8)} ${z(y + 3.4)}a1.8 1.8 0 0 1 3.6 0z`} f={LAMPE} />
  </>
)

/** Rollladen, `auf` = Anteil offen */
export function Rollladen({ x, y, b, h, s = BLECH }: { x: number; y: number; b: number; h: number; s?: Stufen }) {
  return (
    <>
      <Fl d={re(x, y, b, h)} f={s.grund} />
      <Fl d={reihe(Math.floor(h / 2.4), (i) => re(x, y + 1.6 + i * 2.4, b, 0.7)).join('')} f={s.schatten} />
      <Fl d={reihe(Math.floor(h / 2.4), (i) => re(x, y + 0.6 + i * 2.4, b, 0.5)).join('')} f={s.licht} />
      <Fl d={re(x, y + h - 1.2, b, 1.2)} f={s.tief} />
    </>
  )
}

const Wand = ({ b, w }: { b: number; w: Stufen }) => (
  <>
    <Fl d={re(-b / 2, -40, b, 40)} f={w.grund} />
    <Fl d={re(-b / 2, -40, 1, 40)} f={w.schatten} />
    <Fl d={re(-b / 2, -4, b, 4)} f={w.tief} />
    <Fl d={re(-b / 2, -4.6, b, 0.7)} f={w.kante} />
  </>
)
const kopf = (p: Laden, f = p.a.grund) => p.schild !== false && p.name && <Schild x={-p.b / 2 + 2} y={-40} b={p.b - 4} name={p.name} f={f} auf={p.w.grund} />

/** Eisenwaren: Eimer, Besen, Rohre, Kisten vor dem Laden */
export function EgEisenwaren(p: Laden) {
  const { b, w, saat } = p
  const [x, ob] = [-b / 2 + 4, b - 8]
  return (
    <g>
      <Wand b={b} w={w} />
      <Raum x={x} y={-31} b={ob} h={31} s={w} />
      {[-21, -14].map((y, i) => <Regal key={y} x={x + 2} y={y} b={ob - 2} saat={saat + i * 11} hoch={5} />)}
      <Lampe x={x + ob * 0.6} y={-28} />
      <GlasSchatten x={x + 2} y={-29} b={ob - 2} h={29} t={4} />
      {/* von der Decke: Seile, Siebe, Kannen */}
      <Li d={reihe(5, (i) => `M${z(x + 5 + i * ob * 0.18)} -28v${3 + (i % 3) * 1.6}`).join('')} f={EISEN.licht} b={0.4} />
      <Fl d={reihe(5, (i) => { const [a, c] = [x + 5 + i * ob * 0.18, -24.6 + (i % 3) * 1.6]; return `M${z(a - 1.8)} ${z(c)}a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0zM${z(a - 0.9)} ${z(c)}a0.9 0.9 0 1 1 1.8 0a0.9 0.9 0 1 1 -1.8 0z` }).join('')} f={P.ocker.licht} />
      {/* Theke und Verkäufer */}
      <Mensch x={x + ob * 0.32} y={-3} hemd={P.blau.licht} hose={HOLZ.schatten} saat={saat} />
      <Balken x={x + 4} y={-11} b={ob * 0.56} h={2} t={2} s={HOLZ} auf={HOLZ.schatten} unten={0} />
      <Fl d={re(x + 5, -9, ob * 0.56 - 2, 9)} f={HOLZ.grund} />
      <Fl d={reihe(4, (i) => re(x + 7 + i * ob * 0.13, -7.6, ob * 0.09, 6)).join('')} f={HOLZ.schatten} />
      {/* Eimerstapel, Besen, Rohre */}
      {[P.rot.grund, P.blau.grund].map((f, i) => {
        const ex = x + ob * 0.68 + i * 7
        const s = stufen(f)
        return (
          <g key={f}>
            <Fl d={reihe(3 - i, (k) => `M${z(ex)} ${-k * 2.6}h5.4l0.7 -6h-6.8z`).join('')} f={s.grund} />
            <Fl d={reihe(3 - i, (k) => `M${z(ex)} ${-k * 2.6}h1.6l-0.4 -6h-1.9z`).join('')} f={s.schatten} />
            <Fl d={reihe(3 - i, (k) => re(ex - 0.9, -6.4 - k * 2.6, 7.2, 0.8)).join('')} f={s.kante} />
          </g>
        )
      })}
      <Li d={reihe(4, (i) => `M${z(b / 2 - 4 - i * 1.4)} -0.6L${z(b / 2 - 2.4 - i * 0.6)} -29`).join('')} f={BLECH.licht} b={0.9} />
      <Li d={`M${z(-b / 2 + 3)} -4L${z(-b / 2 + 5)} -24M${z(-b / 2 + 6)} -4L${z(-b / 2 + 7)} -22`} f={P.ocker.licht} b={0.8} />
      <Fl d={`M${z(-b / 2 + 1)} 0h4.4l-1 -5h-2.4zM${z(-b / 2 + 4.6)} 0h3.6l-0.8 -4.4h-2z`} f={P.gruen.grund} />
      {kopf(p)}
    </g>
  )
}

/** Apotheke: heller Raum hinter Glas, weiße Regale, grünes Kreuz als Ausleger */
export function EgBotika(p: Laden) {
  const { b, w, c, saat } = p
  const [x, ob] = [-b / 2 + 4, b - 8]
  const hell = ton(P.petrol.licht, 0.12, 0.45)
  const licht = useContext(Spaet)
  return (
    <g>
      <Wand b={b} w={w} />
      <Laibung x={x} y={-31} b={ob} h={31} t={2} s={w} />
      <Fl d={re(x + 2, -29, ob - 2, 29)} f={licht ? INNEN_W : hell} />
      {!licht && <Fl d={re(x + 2, -29, ob - 2, 4)} f={ton(hell, 0.06)} />}
      {[-21, -15, -9].map((y, i) => (
        <g key={y}>
          <Regal x={x + 2} y={y} b={ob * 0.62} saat={saat + i * 5} hoch={3.6} />
          <Fl d={re(x + 2, y, ob * 0.62, 0.8)} f={N.weiss} />
        </g>
      ))}
      <Mensch x={x + ob * 0.36} y={-2} hemd={N.weiss} hose={P.blau.schatten} haar="lang" saat={saat + 1} />
      <Fl d={re(x + 2, -9.6, ob * 0.62, 9.6)} f={N.weiss} />
      <Fl d={re(x + 2, -9.6, ob * 0.62, 1)} f={P.petrol.grund} />
      <Fl d={re(x + 4, -7.4, ob * 0.62 - 4, 5)} f={hell} />
      <Fl d={reihe(5, (i) => re(x + 5 + i * ob * 0.11, -5.6, 2.6, 3.2)).join('')} f={P.ocker.licht} />
      <Spiegel x={x + 2} y={-29} b={ob - 2} h={29} o={0.3} />
      <GlasSchatten x={x + 2} y={-29} b={ob - 2} h={29} t={3} />
      {/* Glastür */}
      <Fl d={re(x + ob * 0.66, -29, 0.9, 29) + re(x + ob - 1.2, -29, 0.9, 29) + re(x + ob * 0.66, -24, ob * 0.33, 0.8) + re(x + ob * 0.66, -1.4, ob * 0.33, 1.4) + re(x + ob * 0.66 + 2, -15, 0.8, 5)} f={BLECH.kante} />
      <Fl d={re(x + 1.6, -29, 0.8, 29) + re(x + ob * 0.33, -29, 0.6, 19)} f={BLECH.kante} />
      <Balken x={-b / 2 + 2} y={-3.6} b={ob * 0.66 + 2} h={3.6} t={1} s={c} auf={w.grund} />
      {kopf(p, P.gruen.schatten)}
      {/* Kreuz */}
      <Wurf d={wurf(b / 2 - 11, -54, 9, 9, 5, -b / 2, 0)} auf={w.grund} />
      <Fl d={re(b / 2 - 3, -50.6, 3, 1.2)} f={EISEN.licht} />
      <Fl d={re(b / 2 - 11.6, -54.6, 9.4, 9.4)} f={N.weiss} />
      <Fl d={re(b / 2 - 8.3, -53.2, 2.8, 6.6) + re(b / 2 - 10.2, -51.3, 6.6, 2.8)} f={P.gruen.grund} />
      <Fl d={re(b / 2 - 11.6, -45.8, 9.4, 0.7)} f={BLECH.schatten} />
    </g>
  )
}

/** Bäckerei: Glasvitrine mit Broten, Körbe, Tafel */
export function EgBaeckerei(p: Laden) {
  const { b, w, a, saat } = p
  const [x, ob] = [-b / 2 + 4, b - 8]
  const brot = [ton(P.ocker.grund, 0.02), ton(P.terra.licht, 0.04), P.ocker.licht]
  const laibe = (y: number, von: number, bis: number, f: number, r = 1.5) => reihe(Math.floor((bis - von) / (r * 2 + 0.3)), (i) => ((i + f + saat) % 3 === f ? `M${z(von + i * (r * 2 + 0.3))} ${z(y)}a${r} ${r * 1.05} 0 0 1 ${r * 2} 0z` : '')).join('')
  return (
    <g>
      <Wand b={b} w={w} />
      <Raum x={x} y={-31} b={ob} h={31} s={w} />
      {[-22, -16.6].map((y) => (
        <g key={y}>
          {brot.map((f, i) => <Fl key={f} d={laibe(y, x + 3, x + ob - 1, i, 1.9)} f={f} />)}
          <Fl d={re(x + 2, y, ob - 2, 0.8)} f={HOLZ.licht} />
        </g>
      ))}
      <Lampe x={x + ob * 0.28} y={-28} />
      <Mensch x={x + ob * 0.55} y={-2} hemd={N.weiss} hose={HOLZ.grund} haar="kappe" saat={saat} />
      <GlasSchatten x={x + 2} y={-29} b={ob - 2} h={29} t={3.6} />
      {/* Vitrine */}
      <Fl d={re(x - 1, -13, ob * 0.76, 13)} f={ton(P.creme.grund, 0.02)} />
      <Fl d={re(x, -12, ob * 0.76 - 2, 7.4)} f={ton(HOLZ.schatten, 0.05)} />
      {brot.map((f, i) => <Fl key={f} d={laibe(-8.6, x + 0.6, x + ob * 0.74 - 1, i) + laibe(-4.8, x + 1.4, x + ob * 0.74 - 1, (i + 1) % 3)} f={f} />)}
      <Fl d={re(x, -8.6, ob * 0.76 - 2, 0.5)} f={N.weiss} />
      <Spiegel x={x} y={-12} b={ob * 0.76 - 2} h={7.4} o={0.32} />
      <Fl d={re(x - 1.4, -13.8, ob * 0.76 + 0.8, 1.2)} f={a.licht} />
      <Fl d={re(x - 1, -4.2, ob * 0.76, 1) + re(x - 1, -1, ob * 0.76, 1)} f={a.grund} />
      {/* Markise über der Vitrine */}
      <Wurf d={wurf(-b / 2 + 2, -31, b - 4, 5, 6, -b / 2)} auf={w.grund} o={0.4} />
      <path d={`M${-b / 2 + 3} -32.6h${b - 6}l1.6 7${reihe(8, () => `q${z(-(b - 2.8) / 16)} 2.2 ${z(-(b - 2.8) / 8)} 0`).join('')}z`} fill={CREME.kante} />
      <Fl d={reihe(4, (i) => { const n = (b - 2.8) / 8; const k = -b / 2 + 1.4 + (i * 2 + 1) * n; const o = -b / 2 + 3 + ((i * 2 + 1) * (b - 6)) / 8; return `M${z(o)} -32.6h${z((b - 6) / 8)}L${z(k + n)} -25.6q${z(-n / 2)} 2.2 ${z(-n)} 0z` }).join('')} f={a.licht} />
      <Fl d={re(-b / 2 + 3, -33, b - 6, 0.8)} f={a.kante} />
      {/* Kreidetafel */}
      <Fl d={`M${z(b / 2 - 12)} 0l1.4 -11h7l1.4 11h-1.4l-0.6 -3h-5.4l-0.6 3z`} f={HOLZ.grund} />
      <Fl d={`M${z(b / 2 - 10)} -3.6l0.7 -6.2h5.2l0.7 6.2z`} f={N.dunkel} />
      <Li d={`M${z(b / 2 - 8.6)} -8.2h3.6M${z(b / 2 - 8.8)} -6.6h4.2M${z(b / 2 - 9)} -5h3`} f={N.weiss} b={0.5} />
      {kopf(p, P.terra.schatten)}
    </g>
  )
}

/** Garküche: Töpfe auf der Theke, Hocker, Gast, Dampf */
export function EgGarkueche(p: Laden) {
  const { b, w, a, saat } = p
  const [x, ob] = [-b / 2 + 4, b - 8]
  return (
    <g>
      <Wand b={b} w={w} />
      <Raum x={x} y={-31} b={ob} h={31} s={w} kasten={false} />
      <Fl d={re(x + 2, -14, ob - 2, 14)} f={ton(a.licht, 0.04, 0.7)} />
      <Fl d={re(x + 2, -14, ob - 2, 0.8)} f={a.grund} />
      {/* Kalender, Uhr, Ventilator */}
      <Fl d={re(x + ob * 0.14, -25, 5, 6.4)} f={N.weiss} />
      <Fl d={re(x + ob * 0.14, -25, 5, 2.2)} f={P.rot.grund} />
      <circle cx={x + ob * 0.42} cy="-22.4" r="2.2" fill={N.weiss} />
      <Li d={`M${z(x + ob * 0.42)} -22.4v-1.5M${z(x + ob * 0.42)} -22.4h1.1`} f={INNEN} b={0.5} />
      <Lampe x={x + ob * 0.64} y={-29} />
      <Mensch x={x + ob * 0.4} y={-3} hemd={P.rot.licht} hose={HOLZ.schatten} haar="zopf" saat={saat} />
      <GlasSchatten x={x + 2} y={-29} b={ob - 2} h={29} t={3.6} />
      {/* Theke mit Töpfen hinter Glas */}
      <Fl d={re(x - 1, -11, ob * 0.68, 11)} f={a.grund} />
      <Fl d={re(x - 1, -11, 1, 11)} f={a.schatten} />
      <Steine felder={[[x, -8.4, ob * 0.68 - 2, 7.6]]} saat={saat} s={a} bs={3.2} hs={2.5} dichte={0.8} />
      <Balken x={x - 2} y={-12.4} b={ob * 0.68 + 2} h={1.8} t={2} s={CREME} auf={a.grund} />
      {reihe(3, (i) => {
        const tx = x + 1.6 + i * ob * 0.21
        return (
          <g key={i}>
            <Fl d={`M${z(tx)} -17h7.4v3.4q0 1.2 -1.2 1.2h-5q-1.2 0 -1.2 -1.2z`} f={BLECH.licht} />
            <Fl d={`M${z(tx)} -17h2v4.4q-2 0 -2 -1.2z`} f={BLECH.schatten} />
            <Fl d={`M${z(tx - 0.6)} -17.6h8.6v0.9h-8.6zM${z(tx + 1)} -17.6q2.6 -2.4 5.4 0zM${z(tx + 3)} -19.8h1.4v1.2h-1.4z`} f={BLECH.kante} />
          </g>
        )
      })}
      <g className="dampf">
        <path d={`M${z(x + 5)} -21q-1.6 -2 0 -4t0 -4`} fill="none" stroke={N.weiss} strokeWidth="0.9" strokeLinecap="round" opacity="0.6" />
      </g>
      {/* Hocker und Gast */}
      <Fl d={re(b / 2 - 15, -7.4, 6, 1.4) + re(b / 2 - 14.4, -6, 1.2, 6) + re(b / 2 - 10.8, -6, 1.2, 6)} f={P.blau.licht} />
      <Mensch x={b / 2 - 12} y={-0.4} hemd={P.gruen.licht} hose={P.blau.schatten} pose="sitzt" spiegel saat={saat + 2} />
      {kopf(p)}
    </g>
  )
}

/** Handyladen: knallige Tafeln, Vitrine, Prepaid-Karten */
export function EgHandy(p: Laden) {
  const { b, w, a, saat } = p
  const [x, ob] = [-b / 2 + 4, b - 8]
  return (
    <g>
      <Wand b={b} w={w} />
      <Raum x={x} y={-31} b={ob} h={31} s={w} />
      <Fl d={reihe(4, (r) => reihe(Math.floor(ob / 4.4), (i) => re(x + 3.4 + i * 4.2, -26 + r * 4, 2.8, 3)).join('')).join('')} f={ton(P.blau.licht, 0.05)} />
      <Fl d={reihe(4, (r) => reihe(Math.floor(ob / 4.4), (i) => ((i + r * 2 + saat) % 3 ? '' : re(x + 3.4 + i * 4.2, -26 + r * 4, 2.8, 3))).join('')).join('')} f={P.rot.licht} />
      <Fl d={reihe(4, (r) => reihe(Math.floor(ob / 4.4), (i) => ((i * 2 + r + saat) % 4 ? '' : re(x + 3.4 + i * 4.2, -26 + r * 4, 2.8, 3))).join('')).join('')} f={P.ocker.licht} />
      <Mensch x={x + ob * 0.62} y={-2} hemd={a.licht} hose={P.blau.schatten} saat={saat} />
      <GlasSchatten x={x + 2} y={-29} b={ob - 2} h={29} t={3.6} />
      <Fl d={re(x, -11, ob * 0.84, 11)} f={a.grund} />
      <Fl d={re(x + 1, -10, ob * 0.84 - 2, 5)} f={INNEN} />
      <Fl d={reihe(Math.floor(ob * 0.8 / 3), (i) => re(x + 2 + i * 3, -9, 1.8, 3.4)).join('')} f={N.weiss} />
      <Fl d={reihe(Math.floor(ob * 0.8 / 3), (i) => re(x + 2.3 + i * 3, -8.6, 1.2, 2.2)).join('')} f={P.petrol.licht} />
      <Spiegel x={x + 1} y={-10} b={ob * 0.84 - 2} h={5} o={0.3} />
      <Fl d={re(x - 1, -12, ob * 0.84 + 2, 1.2)} f={a.kante} />
      <Fl d={re(x, -11, 1, 11) + re(x, -1.4, ob * 0.84, 1.4)} f={a.tief} />
      {kopf(p)}
    </g>
  )
}

/** Kleiderladen (Ukay-Ukay): zwei Stangen voller Kleider, Wühltisch */
export function EgKleider(p: Laden) {
  const { b, w, saat } = p
  const [x, ob] = [-b / 2 + 4, b - 8]
  const farben = [P.rot.licht, P.blau.licht, N.weiss, P.ocker.licht, P.petrol.licht, P.terra.licht]
  const stange = (y: number, l: number, von: number, bis: number, q: number) => {
    const n = Math.floor((bis - von) / 2.5)
    return farben.map((f, k) => (
      <Fl key={f + y} d={reihe(n, (i) => (Math.floor(zufall(q + i * 1.7) * 6) === k ? `M${z(von + i * 2.5)} ${z(y + 0.8)}l1.3 -0.8l1.3 0.8l0.4 ${z(l * (0.7 + zufall(q + i) * 0.4))}h-3.4z` : '')).join('')} f={f} />
    ))
  }
  return (
    <g>
      <Wand b={b} w={w} />
      <Raum x={x} y={-31} b={ob} h={31} s={w} />
      {stange(-25, 9, x + 3, x + ob - 1, saat)}
      <Li d={`M${x + 2} -25.4h${ob - 2}`} f={BLECH.licht} b={0.7} />
      <Lampe x={x + ob * 0.5} y={-28} />
      <GlasSchatten x={x + 2} y={-29} b={ob - 2} h={29} t={3.6} />
      {/* Ständer auf dem Gehweg */}
      <Li d={`M${x + 1} 0V-15.4h${z(ob * 0.5)}V0`} f={BLECH.kante} b={0.8} />
      {stange(-15, 10, x + 2, x + ob * 0.5, saat + 30)}
      <Mensch x={x + ob * 0.62} hemd={P.ocker.licht} hose={P.petrol.schatten} haar="lang" saat={saat} last="tasche" />
      <Fl d={re(x + ob * 0.74, -7, ob * 0.25, 1.4) + re(x + ob * 0.76, -5.6, 1, 5.6) + re(x + ob * 0.95, -5.6, 1, 5.6)} f={HOLZ.grund} />
      <Fl d={`M${z(x + ob * 0.75)} -7q1 -3.6 ${z(ob * 0.08)} -2.8t${z(ob * 0.14)} 2.8z`} f={P.rot.licht} />
      <Fl d={`M${z(x + ob * 0.83)} -7q1.4 -3 ${z(ob * 0.07)} -1.8t${z(ob * 0.07)} 1.8z`} f={P.blau.licht} />
      {kopf(p)}
    </g>
  )
}

/** Blumenladen (Arevalo): Eimer voller Schnittblumen, Kränze, Girlanden */
export function EgBlumen(p: Laden) {
  const { b, w, a, saat } = p
  const [x, ob] = [-b / 2 + 4, b - 8]
  const bl = [P.rot.licht, N.weiss, P.ocker.licht, ton(P.rot.licht, 0.13, 0.75), P.blau.licht]
  const tupfen = (cx: number, cy: number, rx: number, ry: number, k: number, q: number) =>
    reihe(9, (i) => { const [u, v] = [zufall(q + i * 3.1 + k), zufall(q + i * 1.7 + k * 5)]; const [px, py] = [cx + (u - 0.5) * 2 * rx, cy + (v - 0.5) * 2 * ry]; return `M${z(px - 1.1)} ${z(py)}a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0 -2.2 0z` }).join('')
  const eimer = reihe(Math.floor(b / 9), (i) => -b / 2 + 5 + (i * (b - 10)) / Math.max(1, Math.floor(b / 9) - 1))
  return (
    <g>
      <Wand b={b} w={w} />
      <Raum x={x} y={-31} b={ob} h={31} s={w} kasten={false} />
      <Lampe x={x + ob * 0.5} y={-29} />
      {/* Kränze an der Rückwand */}
      {[0.2, 0.8].map((k, i) => (
        <g key={k}>
          <circle cx={x + ob * k} cy="-20" r="4.6" fill="none" stroke={P.gruen.grund} strokeWidth="2.6" />
          <circle cx={x + ob * k + 0.4} cy="-20.4" r="4.8" fill="none" stroke={bl[(saat + i) % 5]} strokeWidth="1.5" strokeDasharray="1.8 1.5" />
        </g>
      ))}
      <Mensch x={x + ob * 0.5} y={-2} hemd={P.petrol.licht} hose={HOLZ.schatten} haar="zopf" saat={saat} />
      <GlasSchatten x={x + 2} y={-29} b={ob - 2} h={29} t={3.4} />
      {/* Stufen mit Eimern */}
      <Fl d={re(x, -9, ob, 1.4)} f={HOLZ.kante} />
      <Fl d={re(x, -7.6, ob, 7.6)} f={HOLZ.schatten} />
      {eimer.map((ex, i) => {
        const s = stufen([P.blau.grund, P.petrol.grund, P.terra.grund][i % 3])
        return (
          <g key={ex}>
            <Fl d={reihe(7, (k) => `M${z(ex)} -8L${z(ex + (k - 3) * 1.5)} ${z(-15 - zufall(saat + i + k) * 3)}h0.8L${z(ex + 0.8)} -8z`).join('')} f={P.gruen.schatten} />
            <Fl d={tupfen(ex, -16.4, 4.2, 2.8, 0, saat + i * 9)} f={ton(bl[(i + saat) % 5], -0.08)} />
            <Fl d={tupfen(ex + 0.5, -17, 4, 2.6, 7, saat + i * 9)} f={bl[(i + saat) % 5]} />
            <Fl d={`M${z(ex - 3.4)} -11.4h6.8l-0.9 9.4h-5z`} f={s.grund} />
            <Fl d={`M${z(ex - 3.4)} -11.4h2.2l-0.4 9.4h-0.9z`} f={s.schatten} />
            <Fl d={re(ex - 3.7, -12, 7.4, 1)} f={s.kante} />
          </g>
        )
      })}
      {/* Girlande */}
      <path d={`M${-b / 2 + 4} -31q${b / 4 - 2} 7 ${b / 2 - 4} 0t${b / 2 - 4} 0`} fill="none" stroke={P.gruen.grund} strokeWidth="1.6" />
      <path d={`M${-b / 2 + 4} -30.8q${b / 4 - 2} 7 ${b / 2 - 4} 0t${b / 2 - 4} 0`} fill="none" stroke={bl[(saat + 2) % 5]} strokeWidth="1.8" strokeDasharray="1.6 2.6" />
      {kopf(p, a.grund)}
    </g>
  )
}

/** Wohn-Erdgeschoss: Haustür mit Stufe, vergittertes Fenster, Bank mit Töpfen */
export function EgWohnen({ b, w, c, a, saat, alt }: Laden) {
  const sp = saat % 2 ? 1 : -1
  const tx = sp * b * 0.26 - 6.5
  const fb = b * 0.36
  const fx = -sp * b * 0.2 - fb / 2
  return (
    <g>
      <Wand b={b} w={w} />
      <Fenster x={fx} y={-29} b={fb} h={17} s={c} art="sprossen" zustand={saat % 3 === 0 ? 'licht' : 'vorhang'} saat={saat} auf={w.grund} stoff={ton(a.licht, 0.07, 0.8)} />
      <Li d={reihe(Math.floor(fb / 2.6), (i) => `M${z(fx + 1.6 + i * 2.6)} -29.6v17.6`).join('') + reihe(Math.floor(fb / 5.2), (i) => `M${z(fx + 1.6 + i * 5.2)} -20.6q1.3 -3 2.6 0t2.6 0`).join('') + `M${z(fx)} -26h${z(fb)}M${z(fx)} -15h${z(fb)}`} f={CREME.kante} b={0.55} />
      {/* Tür */}
      <Fl d={re(tx - 1.8, -32.6, 16.6, 32.6)} f={c.grund} />
      <Fl d={re(tx - 1.8, -32.6, 0.8, 32.6)} f={c.schatten} />
      <Fl d={re(tx - 1.8, -32.6, 16.6, 0.8) + re(tx + 14, -32.6, 0.8, 32.6)} f={c.kante} />
      <Laibung x={tx} y={-31} b={13} h={31} t={1.6} s={c} />
      <Fl d={re(tx + 1.6, -29.4, 11, 29.4)} f={a.grund} />
      <Fl d={re(tx + 1.6, -29.4, 11, 4.4)} f={INNEN_W} />
      <Li d={reihe(4, (i) => `M${z(tx + 3.6 + i * 2.2)} -29.4v4.4`).join('')} f={a.kante} b={0.6} />
      <Fl d={re(tx + 3, -23, 3.6, 9) + re(tx + 7.8, -23, 3.6, 9) + re(tx + 3, -11.4, 3.6, 8) + re(tx + 7.8, -11.4, 3.6, 8)} f={a.schatten} />
      <Fl d={re(tx + 3.4, -22.4, 3.2, 8.4) + re(tx + 8.2, -22.4, 3.2, 8.4) + re(tx + 3.4, -10.8, 3.2, 7.4) + re(tx + 8.2, -10.8, 3.2, 7.4)} f={a.licht} />
      <GlasSchatten x={tx + 1.6} y={-29.4} b={11} h={29.4} t={3} />
      <circle cx={tx + 11.4} cy="-13" r="0.8" fill={LAMPE} />
      <Balken x={tx - 3} y={-2.4} b={19} h={2.4} t={0} s={c} auf={w.grund} />
      {/* kleines Vordach über der Tür */}
      <Balken x={tx - 3.4} y={-36} b={20} h={2} t={6} s={c} auf={w.grund} links={-b / 2} />
      {/* Bank und Töpfe */}
      <Fl d={re(fx, -7, fb, 1.4) + re(fx + 1.4, -5.6, 1.4, 5.6) + re(fx + fb - 2.8, -5.6, 1.4, 5.6)} f={HOLZ.licht} />
      <Fl d={re(fx, -5.8, fb, 0.8)} f={HOLZ.tief} />
      <Topf x={fx + 4} y={-7} g={0.9} saat={saat} bluete={P.rot.licht} />
      <Topf x={fx + fb - 4} y={-7} g={0.8} art="schwert" saat={saat + 6} />
      <Topf x={tx + (sp > 0 ? -4 : 17.6)} y={0} g={1.2} art="schwert" saat={saat + 9} f={P.terra.licht} />
      {alt && <Fahnen l={[[fx + 2, -10.4, 3, 4], [-sp * (b / 2 - 4), -38, 2, 12]]} auf={w.grund} />}
    </g>
  )
}

/** Geschlossener Laden: Rollläden mit verblasster Aufschrift, Zettel, abgestelltes Motorrad */
export function EgZu({ b, w, c, a, saat, alt, name, schild }: Laden) {
  const ob = b - 24
  const x = -b / 2 + 4
  return (
    <g>
      <Wand b={b} w={w} />
      <Laibung x={x} y={-31} b={ob} h={31} t={2} s={w} />
      <Rollladen x={x + 2} y={-29} b={ob - 2} h={29} s={saat % 2 ? BLECH : stufen(mische(a.licht, BLECH.grund, 0.55))} />
      <Fl d={`M${z(x + ob * 0.24)} -20h${z(ob * 0.56)}v2.2h${z(-ob * 0.56)}zM${z(x + ob * 0.3)} -15.4h${z(ob * 0.4)}v1.6h${z(-ob * 0.4)}z`} f={a.grund} o={0.5} />
      <GlasSchatten x={x + 2} y={-29} b={ob - 2} h={29} t={2.6} />
      {alt && <Fl d={re(x + 6, -9, 1, 7) + re(x + ob * 0.6, -12, 0.9, 9) + re(x + ob * 0.72, -8, 1, 6)} f={ROST} o={0.6} />}
      {/* Treppenhaustür */}
      <Laibung x={b / 2 - 16} y={-31} b={12} h={31} t={1.8} s={c} />
      <Fl d={re(b / 2 - 14.2, -29.2, 9.8, 29.2)} f={INNEN} />
      <Fl d={`M${b / 2 - 14.2} 0v-3h9.8v3zM${b / 2 - 12.4} -3v-3h8v3zM${b / 2 - 10.6} -6v-3h6.2v3z`} f={BLOCK.schatten} />
      <Fl d={re(b / 2 - 14.2, -3, 9.8, 0.6) + re(b / 2 - 12.4, -6, 8, 0.6) + re(b / 2 - 10.6, -9, 6.2, 0.6)} f={BLOCK.kante} />
      <GlasSchatten x={b / 2 - 14.2} y={-29.2} b={9.8} h={29.2} t={5} />
      <Fl d={re(b / 2 - 15, -20, 0.4, 3)} f={N.weiss} />
      {/* Motorrad */}
      <g transform={`translate(${z(x + ob * 0.5)} 0) scale(1.4)`}>
        <Fl d="M-9 0.8q9 -1.6 19 0q-9 1.6 -19 0z" f="#3c3826" o={0.24} />
        {[-6, 7].map((k) => (
          <g key={k}>
            <circle cx={k} cy="-3.4" r="3.4" fill={EISEN.tief} />
            <circle cx={k} cy="-3.4" r="1.9" fill={BLECH.licht} />
            <circle cx={k} cy="-3.4" r="0.7" fill={EISEN.grund} />
          </g>
        ))}
        <Li d="M-6 -3.4L-1 -6.4L4.4 -6.6L7 -3.4M4.4 -6.6L3.4 -11.4l-1.8 -0.8" f={BLECH.schatten} b={0.9} />
        <Fl d="M-8 -8.4q4 -1.4 7.4 -0.6l3 -0.6q2 -0.2 2 1.4l-1 2.6h-6l-1.4 -1.8z" f={P.rot.grund} />
        <Fl d="M-8 -8.6q3.4 -1.6 6.8 -0.8v1h-6.6z" f={EISEN.tief} />
        <Fl d="M-1 -9l3 -0.6q2 -0.2 2 1.2l-4.6 0.6z" f={P.rot.licht} />
        <circle cx="4.8" cy="-10" r="1.1" fill={LAMPE} />
      </g>
      {schild !== false && name && <Schild x={-b / 2 + 2} y={-40} b={b - 4} name={name} f={a.schatten} grund={stufen(mische(ton(P.creme.grund, 0, 0.6), w.grund, 0.25))} auf={w.grund} />}
    </g>
  )
}

/** Einfahrt mit geschweißtem Tor, Pförtnerfenster, Efeu */
export function EgTor({ b, w, c, a, saat }: Laden) {
  const ob = b * 0.52
  const x = -b / 2 + 5
  return (
    <g>
      <Wand b={b} w={w} />
      <Laibung x={x} y={-33} b={ob} h={33} t={2} s={c} />
      <Fl d={re(x + 2, -31, ob - 2, 31)} f={a.grund} />
      <Fl d={re(x + 2, -31, ob - 2, 6)} f={INNEN} />
      <Li d={reihe(Math.floor(ob / 2.4), (i) => `M${z(x + 3.4 + i * 2.4)} -31v6`).join('')} f={a.licht} b={0.7} />
      {[0, 1].map((k) => {
        const px = x + 3 + k * (ob / 2 - 1)
        const pb = ob / 2 - 3
        return (
          <g key={k}>
            <Fl d={re(px, -23.6, pb, 21)} f={a.schatten} />
            <Fl d={re(px + 0.6, -23, pb - 0.6, 20.4)} f={ton(a.grund, 0.025)} />
            <Li d={reihe(5, (i) => `M${z(px + pb / 2)} -13L${z(px + 1 + ((pb - 2) * i) / 4)} -22.4M${z(px + pb / 2)} -13L${z(px + 1 + ((pb - 2) * i) / 4)} -3.6`).join('')} f={a.kante} b={0.55} />
            <circle cx={px + pb / 2} cy="-13" r="2" fill={a.kante} />
          </g>
        )
      })}
      <GlasSchatten x={x + 2} y={-31} b={ob - 2} h={31} t={3} />
      <Fenster x={b / 2 - b * 0.34} y={-28} b={b * 0.25} h={13} s={c} art="lamellen" zustand={saat % 2 ? 'offen' : 'zu'} saat={saat} auf={w.grund} />
      <Topf x={b / 2 - b * 0.3} y={0} g={1.3} saat={saat} bluete={P.ocker.licht} f={CREME.schatten} />
      <Topf x={b / 2 - b * 0.14} y={0} g={1.5} art="schwert" saat={saat + 3} />
    </g>
  )
}

/** Türvorhang für schmale Anbauten */
export { Vorhang }
