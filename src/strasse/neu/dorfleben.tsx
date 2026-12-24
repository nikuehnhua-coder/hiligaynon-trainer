// Dorfleben: Tiere, Zäune, Wäsche, Stände, Geräte, Bambus. Fußpunkt y = 0, Licht von oben rechts (Regeln: STIL.md).
import { NurTag } from './spaet'
import { mische, N, P, ton } from '../farben'
import { BAMBUS, BETON, blatt, BLECH, EISEN, Fl, HOLZ, INNEN, LAMPE, Li, re, reihe, stufen, Text, Topf, z, zufall } from '../bauten/teile'
import { Baum, graeser, GRAS, LAUB, LAUB_WARM, Mensch } from './natur'

const BODEN = '#4d4632'
const Schatten = ({ b, x = 0 }: { b: number; x?: number }) => <path d={`M${z(x - b * 0.56)} 0.9q${z(b * 0.5)} -3 ${z(b * 1.02)} -0.2q${z(-b * 0.4)} 3 ${z(-b * 1.02)} 0.2z`} fill={BODEN} opacity="0.24" />
export const REIS = stufen(mische(P.ocker.licht, P.creme.grund, 0.25))
export const JUNGREIS = stufen(ton(P.gruen.licht, 0.03, 1.2, -8))

/* ---------------- Tiere ---------------- */

const FELL = stufen(mische(N.asphaltS, P.holz.schatten, 0.42))
/** Carabao nach rechts, rund 46 lang: tiefer Rumpf, weit geschwungene Hörner; grast oder steht */
export function Carabao({ grast, reiter, spiegel, rennt }: { grast?: boolean; reiter?: boolean; spiegel?: boolean; /** gestreckte Beine, Kopf vorgereckt */ rennt?: boolean }) {
  const s = FELL
  return (
    <g data-fuss="Carabao" transform={spiegel ? 'scale(-1 1)' : undefined}>
      <Schatten b={48} />
      {rennt ? (
        <>
          <Fl d="M-14 -12l3 5.500l-6.500 6l2 1.600l8.500 -6.600l-1 -7zM10 -12l7.500 5.500l6.500 -0.500l0.400 -2.800l-5.400 -0.400l-4 -5z" f={s.dunkel} />
          <Fl d="M-19 -13l-3.500 6.500l-7 3.500l1.400 2.800l8.400 -3.400l6.700 -6.400zM8 -11l1.500 6.500l-5 4l2 2l6.800 -4.600l0.700 -9z" f={s.schatten} />
          <path d="M-22 -19q0 -6 6 -6.600q8 -2 15 -0.600q8 -2.600 13 0.400q5 0.600 7 4.400q1.400 5 -1.600 8.600q-3 3.600 -9.400 2.800q-8 2.600 -17 0.800q-8 2 -11 -2.200q-2 -3 -2 -7.600z" fill={s.grund} />
          <path d="M-22 -19q0 -6 6 -6.600q-3 5 0.600 9.600q6 4 15.400 3.600q7 0 13 -3.400q-4 6 -11 6.200q-8 1.600 -11 0.400q-8 2 -11 -2.200q-2 -3 -2 -7.600z" fill={s.schatten} />
        </>
      ) : (
        <>
          <Fl d="M-15 -11l-1.6 11h3.6l2.4 -9zM12 -11l0.4 11h3.4l1 -11z" f={s.dunkel} />
          <path d="M-22 -19q0 -6 6 -6.6q8 -2 15 -0.6q8 -2.6 13 0.4q5 0.6 7 4.4q1.4 5 -1.6 8.6l-1 1.4q-2 2.4 -5 2.2l-0.4 11h-4l-1.6 -10.4q-8 2.4 -15 0.2l-1.4 4l1 6.2h-4.2l-2.2 -8q-5.6 -4 -5.6 -12.8z" fill={s.grund} />
          <path d="M-22 -19q0 -6 6 -6.6q-3 5 0.6 11q6 5.4 15.4 4.6q7 0 11 -2.4l-0.6 1.8q-8 3.4 -20 1l-1.4 4l1 6.2h-4.2l-2.2 -8q-5.6 -4 -5.6 -12.8z" fill={s.schatten} />
        </>
      )}
      <path d="M-14 -25.4q8 -2 13 -0.8q8 -2.6 13 0.4l-1 1.4q-6 -2 -12 0q-6 -1.4 -13 -1z" fill={s.licht} />
      <Li d="M-21.6 -20q-3.4 3 -2.6 9.4" f={s.schatten} b={1.2} rund />
      <Fl d="M-24.8 -11.6l1.4 3.4l0.8 -3.2z" f={s.dunkel} />
      <g transform={grast ? 'translate(17 -17) rotate(52)' : 'translate(18 -20)'}>
        <path d="M-4 5q-2 -8 3 -9.4q6 -1.6 9 2l5.4 4.4q1.4 2.8 -1.4 4.2q-4 1.2 -8 -0.6q-3.4 2 -8 -0.6z" fill={s.grund} />
        <path d="M-4 5q-1.4 -5.6 1 -8.2q0.4 5 5 7.4q5 1.6 11.6 0.6q-0.6 1 -1.6 1.4q-4 1.2 -8 -0.6q-3.4 2 -8 -0.6z" fill={s.schatten} />
        <path d="M10.6 -1l2.8 5.4q1.4 2.8 -1.4 4.2q-1.8 0.5 -3 0.2q-0.6 -4 1.6 -9.8z" transform="translate(0 -2.4)" fill={mische(s.licht, P.creme.schatten, 0.3)} />
        <Fl d={re(4.4, -1.2, 1.5, 1.3)} f={N.dunkel} />
        <Fl d="M-2 -1.6q-4.6 -0.6 -6.4 2.4q3.4 2 6.4 0z" f={s.tief} />
        {/* Hörner */}
        <path d="M0 -3.4Q-4 -11 -14 -9.4Q-6 -13.6 1 -8.6Q3.4 -6.4 3.6 -3.6z" fill={ton(P.creme.schatten, -0.1, 0.8)} />
        <path d="M0 -3.4Q-4 -11 -14 -9.4Q-6 -11.4 -0.6 -7.4Q1.4 -5.4 1.6 -3.4z" fill={ton(P.holz.schatten, 0, 0.6)} />
      </g>
      {!grast && !rennt && <Li d="M30 -14q2 8 -3 14" f={BAMBUS.schatten} b={0.6} />}
      {reiter && <g data-frei=""><Mensch x={-3} y={-14} hemd={P.rot.licht} hose={P.blau.schatten} pose="sitzt" haar="hut" saat={1} g={0.86} /></g>}
    </g>
  )
}

/** Hühner: Henne mit Küken oder Hahn mit Schwanzfedern */
export function Huhn({ hahn, f = P.terra.grund, spiegel }: { hahn?: boolean; f?: string; spiegel?: boolean }) {
  const s = stufen(f)
  return (
    <g data-fuss="Huhn" transform={spiegel ? 'scale(-1 1)' : undefined}>
      <Schatten b={9} />
      <Li d="M-0.6 -2.6v2.6h1.2M1.4 -2.6v2.6h1.2" f={P.ocker.grund} b={0.6} />
      {hahn && <Fl d="M-3 -5.4q-4 -6.4 -7.6 -2q3 -1.2 3.8 1.4q-2.6 -0.6 -3.4 2q3.6 -1.4 6 1z" f={P.petrol.schatten} />}
      <Fl d={hahn ? 'M-4 -6q3 1.4 5.4 -0.6l1 -4.4q0.6 -2 2.2 -1.8q1.6 0.4 1.4 2.4q0.2 5 -2 7q-3 2 -6 0q-2 -1 -2 -2.6z' : 'M-5.6 -6.6q2.6 1.6 5 0.4q1.4 -1.2 1.8 -3q0.8 -1.8 2.2 -1.4q1.4 0.4 1.2 2.2q0 4 -2 5.6q-3 1.6 -5.6 0q-2.6 -1.4 -2.6 -3.8z'} f={s.grund} />
      <Fl d={hahn ? 'M-4 -6q3 1.4 4.6 0q-1.4 2.6 1.4 4.6q-2 0.6 -4 -0.8q-2 -1.2 -2 -3.8z' : 'M-5.6 -6.6q2.6 1.6 4.4 0.6q-1 2.6 1.8 4.2q-2 0.6 -3.6 -0.4q-2.6 -1.4 -2.6 -4.4z'} f={s.schatten} />
      <Fl d={hahn ? 'M3 -12.4l0.6 -1.6l0.8 1l1 -1l0.2 2zM5.8 -9l0.2 2l-1.2 -1.4z' : 'M2.6 -10.4l0.6 -1l0.8 0.7l0.8 -0.5v1z'} f={P.rot.grund} />
      <Fl d={hahn ? 'M5.8 -10.8l1.8 0.8l-1.8 0.6z' : 'M4.4 -9.4l1.6 0.7l-1.6 0.5z'} f={P.ocker.licht} />
      {!hahn && <Fl d="M8 0v-1.6q0.4 -1.2 1.4 -1l0.6 0.8l-0.4 1.8zM11.4 0v-1.4q0.4 -1 1.2 -0.8l0.6 0.8l-0.4 1.4z" f={P.ocker.licht} />}
    </g>
  )
}

/** Reiher im flachen Wasser */
export const Reiher = ({ spiegel, g = 1 }: { spiegel?: boolean; g?: number }) => (
  <g data-fuss="Reiher" transform={`scale(${spiegel ? -g : g} ${g})`}>
    <Li d="M-0.6 0v-7M1.2 0v-7" f={P.ocker.schatten} b={0.6} />
    <Fl d="M-6 -7.4q2 -4.4 6.4 -4.2q2.6 0 3 -3.6q0.4 -4.4 2.4 -4.2q1.6 0.2 1.2 1.6q-1.8 1 -1.6 4q0 5.4 -4 6.8q-3.4 0.8 -7.4 -0.4z" f={N.weiss} />
    <Fl d="M-6 -7.4q2 -1.6 5 -1.6q3 0.2 4.8 -1q-0.8 2 -2.6 2.6q-3.2 0.8 -7.2 0z" f={P.creme.schatten} />
    <Fl d="M6.8 -18.6l4.4 1l-4.4 0.5z" f={P.ocker.grund} />
  </g>
)

export function Ziege({ spiegel }: { spiegel?: boolean }) {
  const s = stufen(ton(P.creme.schatten, 0.03, 0.7))
  return (
    <g data-fuss="Ziege" transform={spiegel ? 'scale(-1 1)' : undefined}>
      <Schatten b={18} />
      <Fl d="M-6 -6l-0.4 6h1.4l1 -5zM4 -6l0.4 6h1.4l0 -6z" f={s.tief} />
      <Fl d="M-8 -10q0 -2.6 3 -2.4h8l2.4 -4.4l1 -1.8l3.4 1.6l1.8 2q-0.4 1.4 -2.4 1l-1.4 0.6q-0.4 6 -2.8 7l-0.2 6.4h-1.6l-0.6 -5.6h-7l-0.8 5.6h-1.6l-0.4 -7q-0.8 -1 -0.8 -3z" f={s.grund} />
      <Fl d="M-8 -10q0 -2.6 3 -2.4q-1.4 3 0.6 5.4h7.6l-0.2 1.4h-7l-0.8 5.6h-1.6l-0.4 -7q-0.8 -1 -0.8 -3z" f={s.schatten} />
      <Fl d="M5 -17.6q-2.4 -3.6 -4.4 -3q2 0.8 3 3.8zM7 -13.4l0.6 3l-1.6 -2z" f={P.holz.schatten} />
      <Fl d={re(7.6, -16.4, 0.9, 0.9)} f={N.dunkel} />
    </g>
  )
}

/** Kampfhähne: Reihen kleiner Zeltdächer, an jedem ein angebundener Hahn */
export function Hahnzelte({ n = 5, d = 17, saat = 1 }: { n?: number; d?: number; saat?: number }) {
  return (
    <g data-dunkel="">
      {reihe(n, (i) => {
        const x = (i - (n - 1) / 2) * d
        const y = (i % 2) * -5
        const s = stufen(i % 3 === 1 ? BLECH.licht : i % 3 ? P.petrol.licht : ton(P.terra.licht, 0, 0.9))
        return (
          <g key={i} transform={`translate(${z(x)} ${y})`}>
            <Schatten b={14} />
            <Fl d="M-6 0L0 -10.4L6 0h-2.4L0 -6L-3.6 0z" f={INNEN} />
            <Fl d="M-7 0.4L-0.4 -11.6h1.6L-4.6 0.4z" f={s.schatten} />
            <Fl d="M7 0.4L0.4 -11.6h-1L4.4 0.4z" f={s.grund} />
            <Fl d="M7 0.4L0.4 -11.6l0.6 -0.2L7.8 0.4z" f={s.kante} />
            {(i + saat) % 2 === 0 && <g transform="translate(9 1.4) scale(0.82)"><Huhn hahn f={[P.terra.grund, P.rot.grund, P.ocker.grund][i % 3]} spiegel={i % 4 === 0} /></g>}
          </g>
        )
      })}
    </g>
  )
}

/* ---------------- Bambus: Hain und Zaun ---------------- */

const HALM = stufen(mische(P.gruen.licht, P.ocker.licht, 0.42))
/** Bambusgruppe: gegliederte, sich neigende Halme, Laub in hängenden Büscheln */
export function Bambus({ h = 150, b = 70, saat = 1, n = 11 }: { h?: number; b?: number; saat?: number; n?: number }) {
  const l = reihe(n, (i) => {
    const t = (i + 0.5) / n - 0.5
    const lg = h * (0.72 + zufall(saat + i * 3) * 0.3) * (1 - Math.abs(t) * 0.35)
    return { x: t * b * 0.34, dx: t * b * 1.15 + (zufall(saat + i) - 0.5) * 10, h: lg, w: 1.7 + zufall(saat + i * 7) * 0.9, i }
  })
  const pkt = (q: (typeof l)[number], t: number): [number, number] => [q.x + q.dx * t * t, -q.h * (t - 0.1 * t * t * t)]
  const halm = (q: (typeof l)[number], v = 0, k = 1) => { const a = reihe(7, (j) => pkt(q, j / 6)); return `M${a.map(([x, y], j) => `${z(x + v - q.w * k * (1 - j / 9))} ${z(y)}`).join('L')}L${a.reverse().map(([x, y], j) => `${z(x + v + q.w * k * (1 - (6 - j) / 9))} ${z(y)}`).join('L')}z` }
  const laub = (teil: number, dy: number) =>
    l.map((q) => reihe(7, (k) => {
      const [x, y] = pkt(q, 0.42 + k * 0.095)
      return reihe(5, (m) => { const w = 90 + (zufall(saat + q.i * 11 + k * 5 + m) - 0.5) * 210 + q.dx * 0.6; return (m + k + q.i) % 3 === teil ? blatt(x + (zufall(q.i + k + m * 3) - 0.5) * 8, y + dy + zufall(k * m + q.i) * 5, w, 9 + zufall(q.i + m * 7 + k) * 7, 1.7) : '' }).join('')
    }).join('')).join('')
  return (
    <g data-fuss="Bambus">
      <Schatten b={b * 0.8} />
      <Fl d={l.filter((_, i) => i % 2).map((q) => halm(q)).join('')} f={HALM.schatten} />
      <Fl d={laub(0, 4)} f={LAUB_WARM.tief} />
      <Fl d={l.filter((_, i) => i % 2 === 0).map((q) => halm(q)).join('')} f={HALM.grund} />
      <Fl d={l.filter((_, i) => i % 2 === 0).map((q) => halm(q, q.w * 0.5, 0.3)).join('')} f={HALM.kante} />
      <Fl d={l.map((q) => reihe(9, (j) => { const [x, y] = pkt(q, (j + 0.6) / 10); return re(x - q.w * 1.05, y, q.w * 2.1, 0.8) }).join('')).join('')} f={HALM.tief} />
      <Fl d={laub(1, 1)} f={LAUB_WARM.grund} />
      <Fl d={laub(2, -3)} f={LAUB_WARM.licht} />
      <Fl d={graeser(-b * 0.3, b * 0.3, 1, 9, saat, 0.6)} f={GRAS.schatten} />
    </g>
  )
}

/** Bambuszaun: ungleich hohe Latten, zwei Querstangen, Bindungen; `luecke` = umgekippte Stelle */
export function Bambuszaun({ x0, x1, h = 13, saat = 1, kreuz }: { x0: number; x1: number; h?: number; saat?: number; kreuz?: boolean }) {
  const b = x1 - x0
  const n = Math.floor(b / (kreuz ? 7 : 3.4))
  return (
    <g>
      <Fl d={`M${x0} 0.6h${b}l-4 2.4h${-b}z`} f={BODEN} o={0.18} />
      <Li d={`M${x0} ${z(-h * 0.36)}H${x1}M${x0} ${z(-h * 0.76)}H${x1}`} f={BAMBUS.schatten} b={1.5} />
      <Li d={`M${x0} ${z(-h * 0.4)}H${x1}M${x0} ${z(-h * 0.8)}H${x1}`} f={BAMBUS.licht} b={0.6} />
      {kreuz ? (
        <>
          <Li d={reihe(n, (i) => `M${z(x0 + i * 7)} 0l7 ${-h}`).join('')} f={BAMBUS.schatten} b={1.4} />
          <Li d={reihe(n, (i) => `M${z(x0 + i * 7 + 7)} 0l-7 ${-h}`).join('')} f={BAMBUS.grund} b={1.4} />
          <Li d={reihe(n, (i) => `M${z(x0 + i * 7 + 7.4)} 0l-7 ${-h}`).join('')} f={BAMBUS.kante} b={0.5} />
        </>
      ) : (
        <>
          <Fl d={reihe(n, (i) => { const k = h * (0.86 + zufall(saat + i * 3) * 0.26); return `M${z(x0 + 0.6 + i * 3.4)} 0l${z((zufall(saat + i) - 0.5) * 1.4)} ${z(-k)}l1.9 -0.9l${z((zufall(saat + i) - 0.5) * -1.4 + 0.2)} ${z(k + 0.9)}z` }).join('')} f={BAMBUS.grund} />
          <Fl d={reihe(n, (i) => { const k = h * (0.86 + zufall(saat + i * 3) * 0.26); return `M${z(x0 + 0.6 + i * 3.4)} 0l${z((zufall(saat + i) - 0.5) * 1.4)} ${z(-k)}h0.7l${z((zufall(saat + i) - 0.5) * -1.4)} ${z(k)}z` }).join('')} f={BAMBUS.schatten} />
          <Fl d={reihe(n, (i) => (zufall(saat + i * 5) < 0.35 ? re(x0 + 0.6 + i * 3.4, -h * 0.55, 1.9, 0.8) : '')).join('')} f={BAMBUS.tief} />
        </>
      )}
      <Fl d={reihe(Math.ceil(b / 26) + 1, (i) => re(Math.min(x1 - 2, x0 + i * 26), -h * 1.14, 2.4, h * 1.14)).join('')} f={BAMBUS.schatten} />
      <Fl d={reihe(Math.ceil(b / 26) + 1, (i) => re(Math.min(x1 - 2, x0 + i * 26) + 1.5, -h * 1.14, 0.9, h * 1.14)).join('')} f={BAMBUS.kante} />
      <Fl d={graeser(x0, x1, 1, 5, saat, 0.45)} f={GRAS.schatten} />
    </g>
  )
}

/* ---------------- Wäsche ---------------- */

const STOFFE = [P.rot.licht, N.weiss, P.blau.licht, P.ocker.licht, P.petrol.licht, ton(P.terra.licht, 0.06), N.weiss, P.gruen.licht]
/** Wäscheleine zwischen zwei Pfosten: Hemden, Hosen, Decken. Teile tragen die Klasse `weht` für den Wind. */
export function Waescheleine({ b = 60, h = 26, saat = 1, pfosten = true }: { b?: number; h?: number; saat?: number; pfosten?: boolean }) {
  const y = (t: number) => -h + 4.4 * 4 * t * (1 - t) * 0.8
  const n = Math.floor((b - 8) / 8.6)
  return (
    <g>
      {pfosten && (
        <>
          <Fl d={re(-b / 2 - 1, -h - 3, 2, h + 3) + re(b / 2 - 1, -h - 3, 2, h + 3)} f={BAMBUS.schatten} />
          <Fl d={re(-b / 2 + 0.3, -h - 3, 0.7, h + 3) + re(b / 2 + 0.3, -h - 3, 0.7, h + 3)} f={BAMBUS.kante} />
        </>
      )}
      <Li d={`M${-b / 2} ${-h}Q0 ${z(-h + 7)} ${b / 2} ${-h}`} f={EISEN.licht} b={0.5} />
      {reihe(n, (i) => {
        const t = (i + 0.7) / (n + 0.4)
        const [x, o, f] = [-b / 2 + b * t, y(t), STOFFE[(i * 3 + saat) % STOFFE.length]]
        const s = ton(f, -0.1, 1.05)
        const art = (i + saat) % 4
        return (
          <g key={i} transform={`translate(${z(x)} ${z(o)})`}>
            <g className="weht" style={{ animationDelay: `${-(i * 0.7 + saat)}s` }}>
              {art === 0 ? (
                <>
                  <Fl d="M-3 0h6l2.4 2l-1.2 2.6l-1.3 -0.8v7.4h-5.8v-7.4l-1.3 0.8l-1.2 -2.6z" f={f} />
                  <Fl d="M-3 0l-2.4 2l1.2 2.6l1.3 -0.8v7.4h1.6v-11z" f={s} />
                </>
              ) : art === 1 ? (
                <>
                  <Fl d="M-2.6 0h5.2l0.6 10h-2.4l-0.7 -6.4l-0.8 6.4h-2.4z" f={f} />
                  <Fl d="M-2.6 0h1.8l-0.6 10h-1.7z" f={s} />
                </>
              ) : art === 2 ? (
                <>
                  <Fl d="M-4 0h8l0.3 12.6q-4 1.2 -8.6 0z" f={f} />
                  <Fl d="M-4 0h2l-0.2 13q-1.4 0 -2.1 -0.4zM0.6 0h1.2l0.2 13h-1.4z" f={s} />
                  <Fl d="M-4 9.4h8.2v1.4h-8.3z" f={ton(f, 0.1, 0.7)} />
                </>
              ) : (
                <>
                  <Fl d="M-1.6 0h3.2l0.4 2.8l2 8.4h-8l2 -8.4z" f={f} />
                  <Fl d="M-1.6 0h1.2l-1 11.2h-2.6l2 -8.4z" f={s} />
                </>
              )}
              <Fl d="M-2.6 -0.9h0.8v1.8h-0.8zM1.8 -0.9h0.8v1.8h-0.8z" f={HOLZ.licht} />
            </g>
          </g>
        )
      })}
    </g>
  )
}

/* ---------------- Alltag im Dorf ---------------- */

/** Handpumpe auf Betonsockel, Kind pumpt, Eimer und Kanister */
export function Wasserpumpe({ saat = 1 }: { saat?: number }) {
  const s = stufen(P.petrol.grund)
  return (
    <g data-fuss="Wasserpumpe">
      <Fl d="M-16 1h34l-5 3h-34z" f={BODEN} o={0.2} />
      <Fl d="M-14 0l2 -3h24l2 3z" f={BETON.licht} />
      <Fl d={re(-14, 0, 28, 1.6)} f={BETON.tief} />
      <Fl d="M-6 -1.6h13q-1 1.2 -6 1.2t-7 -1.2z" f={N.glasS} />
      <Fl d={re(-3, -20, 5, 18)} f={s.grund} />
      <Fl d={re(-3, -20, 1.5, 18)} f={s.schatten} />
      <Fl d={re(1.2, -20, 0.8, 18) + re(-4, -21.4, 7, 1.8)} f={s.kante} />
      <Fl d="M2 -14h5v3.4h-1.8v-1.6H2z" f={s.schatten} />
      <Li d="M-0.6 -21v-4M-0.6 -24.6q-7 -1 -11 5" f={EISEN.licht} b={1.4} rund />
      <Fl d="M5.4 -10h0.9v8h-0.9z" f={N.glas} o={0.8} />
      <Fl d="M2.6 -6.6h6.6l-0.9 5.4h-4.8z" f={P.blau.grund} />
      <Fl d="M2.6 -6.6h2l-0.2 5.4h-0.9zM2.4 -7.4h7v1h-7z" f={P.blau.schatten} />
      <Fl d="M13 -9q0 -1.6 1.6 -1.6h4q1.6 0 1.6 1.6v9h-7.2z" f={P.ocker.licht} />
      <Fl d="M13 -9q0 -1.6 1.6 -1.6h0.8v10.6h-2.4zM15.6 -12h2.4v1.4h-2.4z" f={P.ocker.schatten} />
      <NurTag><Mensch x={-14} y={0} hemd={[P.rot.licht, P.ocker.licht, P.blau.licht][saat % 3]} hose={P.blau.schatten} g={0.78} haar={saat % 2 ? 'zopf' : 'kurz'} saat={saat} pose="winkt" /></NurTag>
    </g>
  )
}

/** Obststand am Straßenrand: Palmdach auf Stangen, schräge Auslage, hängende Bananen. `frucht`: Hauptware */
export function Obststand({ frucht = 'gemischt', saat = 1, name }: { frucht?: 'mango' | 'gemischt' | 'melone' | 'kokos'; saat?: number; name?: string }) {
  const kugeln = (x: number, y: number, n: number, r: number, reihen: number) => reihe(reihen, (k) => reihe(n - k, (i) => { const [a, c] = [x + i * r * 2.1 + k * r * 1.05, y - k * r * 1.6]; return `M${z(a - r)} ${z(c)}a${r} ${r} 0 1 0 ${z(2 * r)} 0a${r} ${r} 0 1 0 ${z(-2 * r)} 0z` }).join('')).join('')
  const farben = { mango: [P.ocker.licht, ton(P.ocker.licht, 0.04, 1.2, -6), P.gruen.licht], gemischt: [P.ocker.licht, P.rot.licht, P.gruen.licht], melone: [P.gruen.grund, P.gruen.schatten, P.gruen.licht], kokos: [P.gruen.licht, ton(P.holz.licht, 0.04), P.gruen.grund] }[frucht]
  const r = frucht === 'melone' || frucht === 'kokos' ? 2.7 : 1.7
  return (
    <g data-fuss="Obststand">
      <Fl d="M-26 1h54l-7 3h-54z" f={BODEN} o={0.24} />
      <Fl d={re(-23, -36, 1.8, 36) + re(21, -36, 1.8, 36)} f={BAMBUS.schatten} />
      <Fl d={re(-22, -36, 0.7, 36) + re(22, -36, 0.7, 36)} f={BAMBUS.kante} />
      <Fl d={re(-21, -32, 42, 19)} f={HOLZ.tief} o={0.55} />
      <Mensch x={9} y={-1} hemd={[P.petrol.licht, P.rot.licht, P.blau.licht][saat % 3]} hose={P.holz.schatten} haar={saat % 2 ? 'hut' : 'lang'} saat={saat} spiegel />
      <Li d="M17 -33v4" f={EISEN.schatten} b={0.6} /><circle cx="17" cy="-27.600" r="1.700" fill={LAMPE} />
      {/* Bananen hängen von der Stange */}
      {[-15, -8, -1].map((x, i) => (
        <g key={x}>
          <Li d={`M${x} -33v3`} f={HOLZ.schatten} b={0.6} />
          <Fl d={reihe(4, (k) => `M${x - 2.6 + k * 1.5} ${-30 + (k % 2)}q-1.4 4.6 1.6 7q0.8 -3 0 -7z`).join('')} f={(i + saat) % 3 ? P.ocker.licht : P.gruen.licht} />
          <Fl d={reihe(4, (k) => `M${x - 2.6 + k * 1.5} ${-30 + (k % 2)}q-1.4 4.6 1.6 7q-1.6 -3 -0.8 -7z`).join('')} f={(i + saat) % 3 ? P.ocker.schatten : P.gruen.grund} />
        </g>
      ))}
      {/* Auslage */}
      <Fl d="M-23 -15h46l2 8h-50z" f={HOLZ.schatten} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Fl d={kugeln(-20 + i * 15.4, -9.6, Math.floor(6.4 / r) + 1, r, 2 + (i % 2))} f={ton(farben[(i + saat) % 3], -0.08)} />
          <Fl d={kugeln(-19.6 + i * 15.4, -10.1, Math.floor(6.4 / r) + 1, r * 0.72, 2 + (i % 2))} f={farben[(i + saat) % 3]} />
          <Fl d={re(-23 + i * 15.6, -9, 14.6, 2.6)} f={HOLZ.licht} />
          <Fl d={re(-23 + i * 15.6, -9, 14.6, 0.7)} f={HOLZ.kante} />
        </g>
      ))}
      <Fl d={re(-23, -7, 46, 1.2)} f={HOLZ.dunkel} />
      <Fl d={reihe(9, (i) => re(-22.4 + i * 5.2, -5.8, 4.4, 5.8)).join('')} f={HOLZ.grund} />
      <Fl d={reihe(9, (i) => re(-22.4 + i * 5.2, -5.8, 1.1, 5.8)).join('')} f={HOLZ.schatten} />
      {name && (
        <>
          <Fl d={re(-16, -10.4, 32, 8.2)} f={N.weiss} />
          <Text x={0} y={-4.2} g={6} f={P.rot.grund} t={name} />
        </>
      )}
      <NipaTraufe b={54} y={-34} h={11} saat={saat} />
    </g>
  )
}

export const NIPA = stufen(mische(P.ocker.schatten, P.holz.licht, 0.5))
/** Kleines Nipadach als Streifen: drei Lagen mit ausgefranster Unterkante */
export function NipaTraufe({ b, y, h, saat = 1 }: { b: number; y: number; h: number; saat?: number }) {
  const lage = (k: number, n = 3) => {
    const [o, u] = [y - h + (h * k) / n, y - h + (h * (k + 1.3)) / n]
    const e = b / 2 - (b * 0.1 * (n - 1 - k)) / n
    const m = Math.round((2 * e) / 2.4)
    return `M${z(-e + 2)} ${z(o)}H${z(e - 2)}L${z(e)} ${z(u)}${reihe(m, (i) => `l${z(-e / m)} ${z(0.8 + zufall(saat + k * 7 + i) * 1.4)}l${z(-e / m)} ${z(-0.8 - zufall(saat + k * 7 + i) * 1.4)}`).join('')}z`
  }
  return (
    <g>
      <Fl d={lage(2)} f={NIPA.schatten} />
      <Fl d={lage(1)} f={NIPA.grund} />
      <Fl d={lage(0)} f={NIPA.licht} />
      <Fl d={reihe(Math.floor(b / 4), (i) => { const x = -b / 2 + 4 + i * 4 + zufall(saat + i) * 2; return Math.abs(x) < b / 2 - 4 ? re(x, y - h + 2 + zufall(i * 3 + saat) * h * 0.7, 0.5, 2.6) : '' }).join('')} f={NIPA.tief} />
      <Fl d={re(-b / 2 + 2, y - h - 1, b - 4, 1.4)} f={BAMBUS.licht} />
    </g>
  )
}

/** Reis trocknet auf blauen und orangen Planen am Straßenrand; jemand harkt */
export function Reisplane({ b = 76, saat = 1 }: { b?: number; saat?: number }) {
  const f = saat % 2 ? P.blau.licht : ton(P.terra.licht, 0.03)
  const s = stufen(f)
  const l = (d: number, y0: number, y1: number) => `M${z(-b / 2 + 5 + d)} ${y0}H${z(b / 2 - d)}L${z(b / 2 - 5 - d)} ${y1}H${z(-b / 2 + d)}z`
  return (
    <g>
      <Fl d={l(0, -6, 3)} f={s.grund} />
      <Fl d={`M${z(-b / 2)} 3H${z(b / 2 - 5)}l0.4 1H${z(-b / 2 + 0.6)}z`} f={s.tief} />
      <Fl d={l(3.4, -5, 1.8)} f={REIS.schatten} />
      <Fl d={l(4, -4.8, 1.2)} f={REIS.grund} />
      <Li d={reihe(4, (i) => `M${z(-b / 2 + 9 - i * 0.7)} ${z(-3.6 + i * 1.3)}q${z(b * 0.2)} ${i % 2 ? 0.7 : -0.7} ${z(b * 0.4)} 0t${z(b * 0.4)} 0`).join('')} f={REIS.schatten} b={0.5} />
      <Fl d={reihe(6, (i) => `M${z(-b / 2 + 12 + i * (b - 24) / 6)} ${z(-3.6 + (i % 3) * 1.6)}h${z(b * 0.09)}v0.6h${z(-b * 0.09)}z`).join('')} f={REIS.kante} />
      <Fl d={`M${z(b * 0.24)} -4q3 -5 6 0z`} f={REIS.licht} />
      <NurTag><g transform={`translate(${z(-b * 0.16)} -1)`}>
        <Mensch hemd={P.petrol.licht} hose={P.holz.schatten} haar="hut" saat={saat} pose="geht" />
        <Li d="M4 -13L15 2M11.6 2.6l6 -2" f={HOLZ.licht} b={1} rund />
      </g></NurTag>
      <Fl d={`M${z(b / 2 - 14)} -1q-1 -7 2 -7.6h4q3 1 2 7.6z`} f={P.creme.schatten} />
      <Fl d={`M${z(b / 2 - 14)} -1q-1 -7 2 -7.6q-0.4 4 0.6 7.6z`} f={ton(P.creme.schatten, -0.12)} />
    </g>
  )
}

/** Leute im Schatten: großer Baum, Tisch aus Brettern, Bänke, ein Hund */
export function Baumrunde({ h = 118, b = 104, saat = 1, frucht }: { h?: number; b?: number; saat?: number; frucht?: string }) {
  return (
    <g data-fuss="Baumrunde">
      <path d={`M${-b * 0.6} 1q${b * 0.5} -7 ${b * 1.12} 0q${-b * 0.4} 6 ${-b * 1.12} 0z`} fill={BODEN} opacity="0.2" />
      <Baum h={h} b={b} saat={saat} frucht={frucht} />
      <Fl d={re(-31, -5, 14, 1.6) + re(-29, -3.4, 1.4, 3.4) + re(-20, -3.4, 1.4, 3.4) + re(14, -5, 14, 1.6) + re(16, -3.4, 1.4, 3.4) + re(25, -3.4, 1.4, 3.4)} f={HOLZ.schatten} />
      <Mensch x={-26} y={3} hemd={P.blau.licht} hose={P.holz.schatten} pose="sitzt" saat={saat} />
      <Mensch x={23} y={3} hemd={P.rot.licht} hose={P.petrol.schatten} pose="sitzt" spiegel haar="kappe" saat={saat + 1} />
      <Fl d={re(-14, -10, 26, 1.8)} f={HOLZ.licht} />
      <Fl d={re(-14, -10, 26, 0.6)} f={HOLZ.kante} />
      <Fl d={re(-11, -8.2, 1.6, 8.2) + re(7.6, -8.2, 1.6, 8.2)} f={HOLZ.schatten} />
      <Fl d={re(-8, -13.4, 2, 3.4) + re(-4.6, -12.4, 1.8, 2.4) + re(4, -12, 4.4, 2)} f={P.gruen.schatten} />
      <Fl d={re(-2, -10.8, 4.6, 0.8)} f={N.weiss} />
      <Mensch x={3} y={1} hemd={P.ocker.licht} hose={P.blau.schatten} haar="lang" saat={saat + 2} />
    </g>
  )
}

/** Tonkrüge, Brennholz, Eimer neben dem Haus */
export function Hausrat({ saat = 1 }: { saat?: number }) {
  const t = stufen(P.terra.grund)
  return (
    <g>
      <Fl d="M-6 0q-4 -5 0 -9h5q4 4 0 9z" f={t.grund} />
      <Fl d="M-6 0q-4 -5 0 -9h1.6q-3 4 0 9z" f={t.schatten} />
      <Fl d="M-6.6 -10h6v1.4h-6z" f={t.kante} />
      {saat % 2 ? (
        <>
          <Fl d={reihe(6, (i) => { const [x, y] = [6 + (i % 3) * 4 + (i > 2 ? 2 : 0), -2 - (i > 2 ? 3.6 : 0)]; return `M${x - 2} ${y}a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z` }).join('')} f={HOLZ.licht} />
          <Fl d={reihe(6, (i) => { const [x, y] = [6 + (i % 3) * 4 + (i > 2 ? 2 : 0), -2 - (i > 2 ? 3.6 : 0)]; return `M${x - 1} ${y}a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z` }).join('')} f={HOLZ.schatten} />
        </>
      ) : (
        <>
          <Fl d="M3 -6h7l-1 6h-5z" f={P.rot.grund} />
          <Fl d="M3 -6h2.4v6h-1.4zM2.6 -7h7.8v1.2h-7.8z" f={P.rot.schatten} />
          <Topf x={14} y={0} g={1.1} saat={saat} bluete={P.ocker.licht} />
        </>
      )}
    </g>
  )
}

/** Hängematte zwischen zwei Pfosten oder Stämmen */
export const Haengematte = ({ b = 34, h = 16 }: { b?: number; h?: number }) => (
  <g>
    <Fl d={`M${-b / 2 + 4} ${-h + 1}Q0 ${z(-h * 0.02)} ${b / 2 - 4} ${-h + 1}Q0 ${z(-h * 0.52)} ${-b / 2 + 4} ${-h + 1}z`} f={P.rot.licht} />
    <Fl d={`M${-b / 2 + 4} ${-h + 1}Q0 ${z(-h * 0.02)} ${b / 2 - 4} ${-h + 1}Q0 ${z(-h * 0.26)} ${-b / 2 + 4} ${-h + 1}z`} f={P.rot.schatten} />
    <Li d={`M${-b / 2} ${-h - 2}l4 3M${b / 2} ${-h - 2}l-4 3`} f={BAMBUS.schatten} b={0.7} />
    <circle cx={-b * 0.2} cy={-h * 0.72} r="2.4" fill="#8f5c3c" />
    <path d={`M${z(-b * 0.2 - 2.4)} ${z(-h * 0.76)}a2.4 2.4 0 0 1 3.4 -1.8l-1 2.4z`} fill="#2a2320" />
    <Li d={`M${z(-b * 0.12)} ${z(-h * 0.56)}q${z(b * 0.16)} 3.4 ${z(b * 0.38)} -1.8`} f={P.blau.licht} b={3} rund />
  </g>
)

export { Schatten, LAUB }
