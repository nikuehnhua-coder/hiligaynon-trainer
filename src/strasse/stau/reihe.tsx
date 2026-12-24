// Zeichnet die wartenden Fahrzeuge, die Leute davor, Verkäufer in den Lücken, Lichterketten und nachts die Lampen.
// Jedes Fahrzeug ist ein eigenes Bild; gezeichnet wird nur, was im vorbereiteten Bereich der Szene liegt.
import { memo, type CSSProperties, type ReactNode } from 'react'
import { N, P } from '../farben'
import { Fl, LAMPE, Li, re } from '../bauten/teile'
import type { ZusatzBild } from '../neu/anschluss'
import { Hund } from '../neu/natur'
import { JEEP_HECK, SPUR_VORN, type Aufstellung, type Luecke, type Platz } from './anordnung'
import { ebene, FuellWagen, Gaenger, Gedraenge, Kram, Laeufer, LAMPEN, Leine, Rennen } from './fueller'
import { Eis, Figur, HAUT, Hocker, Hupen } from './figur'
import { stufeVon } from './logik'
import { ROLLEN, SPAETE_SZENEN, V, type Rolle } from './rollen'
import { Kanister } from './wagen'

export type Phase = 'steht' | 'einsteigen' | 'faehrt' | 'jubel'
export interface ReihenProps { auf: Aufstellung; b: ZusatzBild; tage: number; phase: Phase; /** der Letzte bekommt jemanden, der den Hals reckt */ ausschau: boolean; /** Mitte des Halts, an dem der Jeepney steht */ mitte: number; /** fahren gleich durchs Bild und müssen deshalb auch außerhalb gezeichnet sein */ zieht?: ReadonlySet<string> }

const bildVon = (p: Platz, spaet: boolean, phase: Phase, letzter: boolean) => (ROLLEN[p.rolle] as Rolle).bild({ l: phase === 'einsteigen' || phase === 'faehrt' || letzter ? 0 : p.laune, w: p.w, spaet: spaet && phase === 'steht', saat: p.saat })
/** Links und rechts etwas Luft für Wäscheleine, Zeichen und Figuren */
const kasten = (p: Platz) => ({ x: p.l - 16, y: -p.h - 34, b: p.r - p.l + 44, h: p.h + 34 + 20 })
export const sichtbar = (x: number, halb: number, b: ZusatzBild) => x + halb > b.fenster[0] * b.abstand - b.breite / 2 - 60 && x - halb < b.fenster[1] * b.abstand + b.breite / 2 + 60
const istLetzter = (auf: Aufstellung, i: number, ausschau: boolean) => ausschau && i === auf.plaetze.length - 1

/** Der Stopp ist geschafft: Alle springen vor Freude. Braut und Lola sind auch dabei */
function Jubel({ p }: { p: Platz }) {
  const [a, b] = [p.l + 16, p.r - 16]
  const wer = p.rolle === 'hochzeit' ? { kleid: N.weiss, haar: 'braut' as const } : p.rolle === 'lola' ? { kleid: P.rot.licht, haar: 'oma' as const } : { haar: (['kappe', 'lang', 'hut', 'zopf'] as const)[p.saat % 4] }
  return <>
    <g className={`st-hopp h${p.saat % 3}`}><Figur x={a} y={V} saat={p.saat} pose="hoch" mund {...wer} /></g>
    {b - a > 26 && <g className={`st-hopp h${(p.saat + 1) % 3}`}><Figur x={b} y={V} saat={p.saat + 2} pose="hochB" mund haar={(['kurz', 'tuch', 'lang'] as const)[p.saat % 3]} spiegel /></g>}
    {b - a > 70 && <g className={`st-hopp h${(p.saat + 2) % 3}`}><Figur x={(a + b) / 2} y={V} saat={p.saat + 4} g={0.85} pose="hoch" mund /></g>}
  </>
}
const Wagen = memo(function Wagen({ p, s, oben, spaet, phase, letzter, teil }: { p: Platz; s: number; oben: number; spaet: boolean; phase: Phase; letzter: boolean; teil: 'wagen' | 'leute' }) {
  const bild = bildVon(p, spaet, phase, letzter)
  const k = kasten(p)
  const inhalt: ReactNode = teil === 'wagen' ? bild.wagen : phase === 'jubel' ? <Jubel p={p} /> : letzter && phase === 'steht'
    ? // Wer hier steht, schimpft in jeder Haltung: Die Kamerafahrt beginnt mit diesem Bild
      <><g className="st-a"><Figur x={p.r - 14} y={V} saat={p.saat + 2} g={1.120} pose="faust" mund neigung={7} haar="kappe" /></g><g className="st-b"><Figur x={p.r - 14} y={V - 1} saat={p.saat + 2} g={1.120} pose="hochB" mund neigung={3} haar="kappe" /></g><g className="st-immer"><Hupen x={p.r + 6} y={-17} g={1.150} /></g></>
    : bild.leute
  if (!inhalt) return null
  const stil: CSSProperties = { left: (p.x + k.x) * s, top: (SPUR_VORN + p.dy + k.y - oben) * s, zIndex: ebene(teil === 'wagen' ? p.dy : p.dy + 8) }
  return <svg className={`st-bild st-${teil}`} data-stau={p.id} data-rolle={p.rolle} style={stil} width={k.b * s} height={k.h * s} viewBox={`${k.x} ${k.y} ${k.b} ${k.h}`} aria-hidden="true">
    {inhalt}
    {/* Beim Losfahren winkt aus jedem Wagen jemand */}
    {teil === 'wagen' && phase === 'faehrt' && <g className="st-winkt" style={{ transformOrigin: `${bild.mund[0] + 2}px ${bild.mund[1] + 16}px` }}><Li d={`M${bild.mund[0] + 2} ${bild.mund[1] + 16}l4 -8l1.500 -7`} f={HAUT[p.saat % 3]} b={3} rund /><Fl d={re(bild.mund[0] + 5.500, bild.mund[1] - 2, 3.600, 4)} f={HAUT[p.saat % 3]} /></g>}
  </svg>
})

/** In den Lücken: anfangs Leute, die sich unterhalten, später Verkäufer */
function Zwischen({ q, dorf, spaet }: { q: Luecke; dorf: boolean; spaet: boolean }) {
  const s = q.nr * 3
  if (!dorf) return q.nr % 2 ? <><Figur x={-9} y={V - 4} saat={s} pose="ratlos" haar="kappe" /><Figur x={9} y={V - 4} saat={s + 1} pose="huefte" haar="lang" spiegel /></> : <><Figur x={-6} y={V - 4} saat={s + 2} pose="zeigt" haar="zopf" /><g transform={`translate(13 ${V - 1})`}><Hund liegt f={P.ocker.grund} /></g></>
  const art = Math.floor(q.nr / 5) % 3
  if (art === 0) return ROLLEN.karren.bild({ l: 5, w: 9, spaet, saat: s }).wagen
  if (art === 1) return <><g transform={`translate(-4 ${V - 3})`}><Fl d="M-9 0v-13h18v13z" f={P.blau.licht} /><Fl d="M-9 0v-13h5v13zM-9 -13h18v1.500h-18z" f={P.blau.grund} /><Fl d="M-10 -15h20v2.500h-20z" f={P.creme.licht} /><Fl d="M-0.600 -15h1.200v-28h-1.200z" f={P.holz.schatten} /><Fl d="M-20 -41q3 -11 20 -12q17 1 20 12z" f={P.petrol.licht} /><Fl d="M-7 -41q0 -10 7 -12q7 2 7 12z" f={P.creme.licht} /><text x="2.500" y="-4.500" textAnchor="middle" fontSize="6.500" className="laden-schrift" fill={P.creme.licht}>ICE</text></g><Figur x={14} y={V - 2} saat={s} pose="traegt" haar="hut" spiegel><Eis x={6} y={-16} /></Figur><Figur x={-23} y={V} saat={s + 1} g={0.8} pose="winkt" /></>
  return <><Hocker x={-14} y={V - 2} f={P.rot.grund} /><g transform={`translate(-19 ${V - 10})`}><Kanister n={1} /></g><Figur x={2} y={V - 2} saat={s} pose="ruft" mund haar="tuch"><g transform="translate(-9 -3) scale(0.6)"><Kanister n={1} /></g></Figur><Figur x={20} y={V} saat={s + 4} pose="isst" haar="kappe" spiegel /></>
}
const ZwischenBild = memo(function ZwischenBild({ q, s, oben, dorf, spaet }: { q: Luecke; s: number; oben: number; dorf: boolean; spaet: boolean }) {
  return <svg className="st-bild st-leute" data-luecke={q.nr} style={{ left: (q.x - 36) * s, top: (SPUR_VORN - 64 - oben) * s, zIndex: ebene(6) }} width={72 * s} height={84 * s} viewBox="-36 -64 72 84" aria-hidden="true"><Zwischen q={q} dorf={dorf} spaet={spaet} /></svg>
})

/** Bögen der Lichterketten von Dach zu Dach: [x0, y0, x1, y1] */
const ketten = (auf: Aufstellung) => auf.plaetze.slice(1).flatMap((p, i): [number, number, number, number][] => { const v = auf.plaetze[i]; return p.laune >= 4 && v.laune >= 4 && v.x + v.l - p.x - p.r < 90 && i % 2 === 0 && v.rolle !== 'waesche' ? [[p.x + p.r * 0.200, p.dy - p.h + 1, v.x + v.l * 0.500, v.dy - v.h + 1]] : [] })
const auf_der_kette = ([x0, y0, x1, y1]: [number, number, number, number], t: number) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * 9 - 3]

/** Wäscheleinen von Dach zu Dach, nur ab langem Stau und nie zwei nebeneinander */
const leinen = (auf: Aufstellung) => {
  const l = [...auf.plaetze.map((p) => ({ ...p, haupt: true })), ...auf.fueller.filter((f) => f.lage === 'reihe').map((f) => ({ ...f, haupt: false }))].sort((a, c) => c.x - a.x)
  let zuletzt = -9
  return l.slice(1).flatMap((p, i): { nr: number; von: [number, number]; bis: [number, number] }[] => {
    const v = l[i]
    if (p.laune < 4 || v.laune < 4 || i - zuletzt < 4 || p.h < 33 || v.h < 33 || ('rolle' in v && (v.rolle === 'waesche' || v.rolle === 'wasser')) || ('rolle' in p && p.rolle === 'waesche')) return []
    zuletzt = i
    return [{ nr: i, von: [p.x + p.r * 0.050, p.dy - p.h + 2], bis: [v.x + v.l * 0.250, v.dy - v.h + 2] }]
  })
}
export function Reihe({ auf, b, tage, phase, ausschau, mitte, zieht }: ReihenProps) {
  const { s, oben, spaet } = b
  const dorf = stufeVon(tage) >= 4
  const extra = tage >= 14 ? Math.min(SPAETE_SZENEN.length, 1 + Math.floor((tage - 14) / 1.5)) : 0
  const steht = phase === 'steht' || phase === 'jubel'
  // Neue kleine Szenen kommen vor die Fahrzeuge, die zuletzt dazugekommen sind und noch niemanden davor haben
  const plaetze = auf.plaetze.filter((p) => p.r - p.l > 76 && p.laune < 4).slice(-extra - 1, -1)
  const [heck, viel] = [mitte + JEEP_HECK, steht && auf.stufe >= 4]
  return <div className={`st-reihe p-${phase}`}>
    {auf.fueller.map((f) => (sichtbar(f.x, 70, b) || zieht?.has(f.id)) && <FuellWagen key={f.id} f={f} s={s} oben={oben} spaet={spaet} ruhig={!steht || phase === 'jubel'} />)}
    {phase === 'steht' && auf.gaenger.map((x, i) => sichtbar(x, 30, b) && <Gaenger key={`z${x}`} b={b} x={x} nr={i} />)}
    {viel && !spaet && leinen(auf).map((q) => sichtbar(q.von[0], 80, b) && <Leine key={`w${q.nr}`} b={b} {...q} />)}
    {viel && auf.plaetze.map((p, i) => i > 0 && i % 3 === 2 && sichtbar(p.x + p.l, 30, b) && <Kram key={`k${p.id}`} b={b} x={p.x + p.l + 2} nr={p.saat} />)}
    {phase === 'steht' && auf.plaetze.length > 0 && <><Gedraenge b={b} x={heck - 6} stufe={auf.stufe} spaet={spaet} /><Laeufer b={b} x={heck} ende={auf.ende} stufe={auf.stufe} spaet={spaet} /></>}
    {phase === 'einsteigen' && [...auf.plaetze, ...auf.fueller.filter((f) => f.lage !== 'hinten')].map((p) => sichtbar(p.x, 60, b) && <Rennen key={`r${p.id}`} b={b} x={p.x} dy={p.dy} breite={p.r - p.l} saat={p.saat} />)}
    {auf.plaetze.map((p, i) => (sichtbar(p.x, 80, b) || zieht?.has(p.id)) && <Wagen key={p.id} teil="wagen" p={p} s={s} oben={oben} spaet={spaet} phase={phase} letzter={istLetzter(auf, i, ausschau)} />)}
    {steht && spaet && dorf && ketten(auf).map((q) => sichtbar(q[0], 80, b) && <svg key={q[0]} className="st-bild" style={{ left: (q[0] - 4) * s, top: (SPUR_VORN - 90 - oben) * s, zIndex: ebene(3) }} width={(q[2] - q[0] + 8) * s} height={70 * s} viewBox={`${q[0] - 4} -90 ${q[2] - q[0] + 8} 70`} aria-hidden="true"><Li d={`M${q[0]} ${q[1] - 3}${[0.2, 0.4, 0.6, 0.8, 1].map((t) => { const [x, y] = auf_der_kette(q, t); return `L${x.toFixed(1)} ${y.toFixed(1)}` }).join('')}`} f={P.holz.schatten} b={0.7} />{[0.1, 0.3, 0.5, 0.7, 0.9].map((t) => { const [x, y] = auf_der_kette(q, t); return <circle key={t} cx={x} cy={y + 1.500} r="1.700" fill={LAMPE} /> })}</svg>)}
    {steht && auf.luecken.map((q) => sichtbar(q.x, 40, b) && <ZwischenBild key={`l${q.nr}`} q={q} s={s} oben={oben} dorf={dorf} spaet={spaet} />)}
    {phase !== 'faehrt' && phase !== 'einsteigen' && auf.plaetze.map((p, i) => sichtbar(p.x, 80, b) && <Wagen key={`m${p.id}`} teil="leute" p={p} s={s} oben={oben} spaet={spaet} phase={phase} letzter={istLetzter(auf, i, ausschau)} />)}
    {steht && extra > 0 && !spaet && plaetze.slice(0, extra).map((p, i) => sichtbar(p.x, 40, b) && <svg key={`e${i}`} className="st-bild st-leute" style={{ left: (p.x - 40) * s, top: (SPUR_VORN - 30 - oben) * s, zIndex: ebene(13) }} width={70 * s} height={50 * s} viewBox="-35 -30 70 50" aria-hidden="true">{SPAETE_SZENEN[(i + auf.plaetze[0].saat) % SPAETE_SZENEN.length]}</svg>)}
  </div>
}

/** Nachts: Scheinwerfer bei frisch Angekommenen, Rücklichter, Kocher, Lampen und Lichterketten */
export function ReihenLicht({ auf, b, tage, phase, ausschau, zieht }: ReihenProps) {
  const { s, oben, spaet } = b
  if (!b.nacht) return null
  const [von, bis] = [auf.ende - 60, auf.plaetze.length ? auf.plaetze[0].x + auf.plaetze[0].r + 80 : 0]
  const punkt = (x: number, y: number, r: number, k: string | number) => <circle key={k} cx={x} cy={y} r={r} fill="url(#neu-schein)" />
  const steht = phase === 'steht' || phase === 'jubel'
  return <>{auf.fueller.map((f) => {
    if (!sichtbar(f.x, 70, b) && !zieht?.has(f.id)) return null
    const [[vx, vy], [hx, hy]] = LAMPEN[f.art]
    const an = f.laune < 2 || !steht
    return <svg key={f.id} className="st-bild" data-stau={f.id} style={{ left: (f.x - 70) * s, top: (SPUR_VORN + f.dy - 40 - oben) * s }} width={180 * s} height={60 * s} viewBox="-70 -40 180 60" aria-hidden="true">
      {an && <><path d={`M${vx} ${vy - 1}l44 -8v23l-44 -12z`} fill="url(#neu-kegel)" /><circle cx={vx} cy={vy} r="6" fill="url(#neu-schein)" /></>}
      <circle cx={hx} cy={hy} r="1.400" fill="#ff6a4a" /><circle cx={hx} cy={hy} r="5" fill="#c8402e" opacity="0.300" />
    </svg>
  })}
  {auf.plaetze.map((p, i) => {
    if (!sichtbar(p.x, 80, b) && !zieht?.has(p.id)) return null
    const o: Rolle = ROLLEN[p.rolle]
    const bild = bildVon(p, spaet, phase, istLetzter(auf, i, ausschau))
    const k = kasten(p)
    const an = p.laune < 3 || !steht
    return <svg key={p.id} className="st-bild" data-stau={p.id} style={{ left: (p.x + k.x - 30) * s, top: (SPUR_VORN + p.dy + k.y - oben) * s }} width={(k.b + 60) * s} height={k.h * s} viewBox={`${k.x - 30} ${k.y} ${k.b + 60} ${k.h}`} aria-hidden="true">
      {an && <><path d={`M${o.vorn[0]} ${o.vorn[1] - 1}l44 -8v23l-44 -12z`} fill="url(#neu-kegel)" /><circle cx={o.vorn[0]} cy={o.vorn[1]} r="7" fill="url(#neu-schein)" /></>}
      <circle cx={o.heck[0]} cy={o.heck[1]} r="1.600" fill="#ff6a4a" /><circle cx={o.heck[0]} cy={o.heck[1]} r="6" fill="#c8402e" opacity="0.350" />
      {steht && bild.lampen?.map(([x, y, r], j) => <g key={j}>{punkt(x, y, r * 1.500, 'a')}{punkt(x, y, r * 0.500, 'b')}</g>)}
    </svg>
  })}
  {steht && stufeVon(tage) >= 4 && spaet && auf.plaetze.length > 0 && <svg className="st-bild" style={{ left: von * s, top: (SPUR_VORN - 90 - oben) * s }} width={(bis - von) * s} height={110 * s} viewBox={`${von} -90 ${bis - von} 110`} aria-hidden="true">
    {ketten(auf).flatMap((q, i) => [0.1, 0.3, 0.5, 0.7, 0.9].map((t) => { const [x, y] = auf_der_kette(q, t); return <g key={`${i}${t}`}><circle cx={x} cy={y + 1.500} r="1.600" fill="#ffd98a" />{punkt(x, y + 1.500, 9, 0)}</g> }))}
    {auf.luecken.map((q) => q.nr % 15 < 5 && punkt(q.x - 5, -39, 30, `k${q.nr}`))}
  </svg>}</>
}

/** Bunte Schnipsel über der Straße, mehr bei einem langen Stau */
export function Konfetti({ b, viele }: { b: ZusatzBild; viele: number }) {
  const k = b.kamera()
  const farben = [P.rot.licht, P.ocker.licht, P.petrol.licht, N.weiss, P.blau.licht]
  return <>{Array.from({ length: Math.min(70, 18 + viele * 3) }, (_, i) => {
    const q = (i * 0.618034) % 1
    return <i key={i} className="st-schnipsel" style={{ left: (k - 60 + (q - 0.5) * b.breite * 1.15) * b.s, top: (-150 - ((i * 37) % 60) - b.oben) * b.s, background: farben[i % 5], animationDelay: `${((i * 53) % 70) / 100}s`, ['--seite' as string]: `${((i * 29) % 40) - 20}px` }} />
  })}</>
}
