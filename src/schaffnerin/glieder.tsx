// Arme und Hände der Schaffnerin. Ein Arm entsteht aus drei Punkten (Schulter, Ellbogen, Handgelenk) und wird zum Handgelenk hin schmaler,
// eine Hand sitzt am Handgelenk und zeigt in ihrer Grundstellung nach oben. Licht von rechts oben.
import type { ReactNode } from 'react'

export type Punkt = [number, number]
export const HAUT = { kante: '#dba276', licht: '#cd8f63', grund: '#bd7d54', schatten: '#9c5f40', tief: '#7d4530' }
export const HAAR = { grund: '#2b1d1f', licht: '#4b3434', glanz: '#6d4c45', tief: '#1b1114' }
export const z = (n: number) => Math.round(n * 10) / 10

const richtung = ([ax, ay]: Punkt, [bx, by]: Punkt): Punkt => {
  const l = Math.hypot(bx - ax, by - ay) || 1
  return [(bx - ax) / l, (by - ay) / l]
}

/** Umriss eines Arms: außen eine weiche Kurve über den Ellbogen, Breiten an Schulter, Ellbogen und Handgelenk (halbe Breite). `unten`: nur der Unterarm, ab diesem Anteil. */
export function umriss(a: Punkt, b: Punkt, c: Punkt, wa: number, wb: number, wc: number, unten?: number): string {
  const [d1, d2] = [richtung(a, b), richtung(b, c)]
  const m = richtung([0, 0], [d1[0] + d2[0], d1[1] + d2[1]])
  const n = (d: Punkt): Punkt => [-d[1], d[0]]
  const [n1, nm, n2] = [n(d1), n(m), n(d2)]
  const p = (q: Punkt, v: Punkt, w: number, s: number) => `${z(q[0] + v[0] * w * s)} ${z(q[1] + v[1] * w * s)}`
  const mitte = (q: Punkt, r: Punkt, t: number): Punkt => [q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t]
  const w = (t: number, u: number, v: number) => u + (v - u) * t
  const [m1, m2] = [mitte(a, b, 0.6), mitte(b, c, unten ?? 0.35)]
  // Der Unterarm ist kurz hinter dem Ellbogen am kräftigsten
  const seite = (s: number) => [p(a, n1, wa, s), p(m1, n1, w(0.6, wa, wb), s), p(b, nm, wb * 1.02, s), p(m2, n2, wb * 1.0, s), p(c, n2, wc, s)]
  const [l, r] = [seite(1), seite(-1)]
  if (unten !== undefined) return `M${l[3]}L${l[4]}L${r[4]}L${r[3]}z`
  return `M${l[0]}L${l[1]}Q${l[2]} ${l[3]}L${l[4]}L${r[4]}L${r[3]}Q${r[2]} ${r[1]}L${r[0]}z`
}

/** Nur die Schattenseite desselben Arms (links von der Mitte) */
export function schattenseite(a: Punkt, b: Punkt, c: Punkt, wa: number, wb: number, wc: number, unten?: number): string {
  const links = (p: Punkt, q: Punkt) => { const d = richtung(p, q); return d[1] >= 0 ? 1 : -1 }
  const v = (p: Punkt, q: Punkt, w: number): Punkt => { const d = richtung(p, q); const s = links(p, q); return [-d[1] * w * s, d[0] * w * s] }
  const pl = (p: Punkt, o: Punkt): Punkt => [p[0] + o[0], p[1] + o[1]]
  const s1 = v(a, b, wa * 0.55)
  const s2 = v(b, c, wc * 0.5)
  return umriss(pl(a, s1), pl(b, [(s1[0] + s2[0]) / 2, (s1[1] + s2[1]) / 2]), pl(c, s2), wa * 0.46, wb * 0.46, wc * 0.5, unten)
}

/** Form der Hand; „L“ am Ende: gespiegelt, für die Hand links im Bild */
export type HandForm = 'offenL' | 'zeigt' | 'zeigtL' | 'faustL' | 'geld' | 'kinn' | 'flach' | 'greift' | 'huefte'

const Finger = ({ d, b = 8.4, f = HAUT.grund }: { d: string; b?: number; f?: string }) => <path d={d} fill="none" stroke={f} strokeWidth={b} strokeLinecap="round" strokeLinejoin="round" />

/** Ein Schein, längs gefaltet: vorn die breite Hälfte mit hellem Rand und Oval, dahinter schaut die andere Hälfte hervor */
const Schein = ({ hell, grund, dunkel, lang = 1 }: { hell: string; grund: string; dunkel: string; lang?: number }) => (
  <g transform={`scale(1 ${lang})`}>
    <path d="M4 0L6 -43.500L12.400 -41.500L9 0z" fill={dunkel} />
    <path d="M-7 0L-8.600 -46L8 -46.800L7 0z" fill={hell} />
    <path d="M-5.600 -2L-6.900 -43.700L6.300 -44.400L5.500 -2z" fill={grund} />
    <ellipse cx="-0.400" cy="-32" rx="4.700" ry="6.600" fill={hell} /><path d="M-3.400 -27.500q0.300 -3.600 3 -3.700q2.700 0.100 3 3.700q-3 2.200 -6 0z" fill={dunkel} /><circle cx="-0.400" cy="-34" r="2.100" fill={dunkel} />
    <path d="M-5.300 -40.800h4M-5 -22.500h9.600M-4.900 -19.500h9.400" stroke={hell} strokeWidth="1.300" opacity="0.85" />
    <path d="M7 0L8 -46.800" stroke={dunkel} strokeWidth="0.900" />
  </g>
)
const PESO = [
  { hell: '#ead9ea', grund: '#8b5fa0', dunkel: '#5f3b74' }, // Hunderter
  { hell: '#f6dfc4', grund: '#d9803f', dunkel: '#a4552a' }, // Zwanziger
  { hell: '#d3e6ee', grund: '#4a8fb4', dunkel: '#2c617f' }, // Tausender
]
/** Scheine zwischen den Fingern, wie Schaffner sie halten. `faecher` spreizt sie, `n` ist die Zahl der Scheine */
export const Scheine = ({ faecher = 1, n = 3, lang = 1 }: { faecher?: number; n?: number; lang?: number }) => (
  <g>
    {([[-5, -17], [1.200, 1], [7, 19]] as const).slice(0, n).map(([x, w], i) => (
      <g key={i} transform={`translate(${x} -14) rotate(${z(w * faecher + 1)})`}><Schein {...PESO[i]} lang={lang} /></g>
    ))}
  </g>
)

/**
 * Hand am Handgelenk (Nullpunkt), Finger zeigen nach oben.
 * Finger sind dicke runde Striche, dazwischen bleibt eine dunkle Fuge: So bleibt die Hand auch klein lesbar.
 */
export function Hand({ form, faecher }: { form: HandForm; faecher?: number }) {
  const S = HAUT.schatten
  const spiegel = form.endsWith('L')
  const art = spiegel ? form.slice(0, -1) : form
  let inhalt: ReactNode
  if (art === 'offen')
    inhalt = (
      <>
        <Finger d="M-6 -14Q-16.500 -17 -20 -26" b={8.600} f={HAUT.schatten} />
        <path d="M-7.400 2C-9 -6 -12 -12 -10.800 -20C-9.800 -25 9.500 -26 11.400 -19.500C12.600 -12 9.500 -5 7.400 2z" fill={HAUT.grund} />
        <Finger d="M-7 -22Q-10 -33 -11.600 -40" b={7.800} />
        <Finger d="M-0.800 -24Q-1.600 -37 -1.800 -45" b={8} />
        <Finger d="M5.200 -23Q7.200 -34 8.400 -42" b={7.800} />
        <Finger d="M9.200 -18Q14 -26 16.800 -33" b={6.800} />
        <path d="M-4.200 -24.500L-4.800 -29M2.200 -25L2.500 -30M7.900 -22L9.300 -26" stroke={S} strokeWidth="1.300" strokeLinecap="round" />
        <path d="M-8.400 -11Q-1 -8 0.500 0M-7.500 -17.500Q2 -19.500 9.500 -14.500" stroke={S} strokeWidth="1.400" fill="none" strokeLinecap="round" opacity="0.75" />
      </>
    )
  else if (art === 'flach' || art === 'huefte')
    inhalt = (
      <>
        <path d="M-7 2C-9 -7 -11 -13 -10 -20C-9 -25 9 -26 10.600 -19.500C11.600 -12 9 -5 7 2z" fill={HAUT.grund} />
        <Finger d="M-6 -21L-8 -37" b={7.600} /><Finger d="M-0.400 -23L-1 -42" b={7.800} /><Finger d="M5 -22L6 -40" b={7.600} /><Finger d="M9 -18L11.600 -32" b={6.600} />
        <path d="M-3.600 -24L-4.600 -36M2.200 -24L2.600 -38M7.200 -22L8.800 -34" stroke={S} strokeWidth="1.300" strokeLinecap="round" />
        {art === 'flach' && <Finger d="M-6 -11Q-15 -13 -17.500 -23" b={8} />}
      </>
    )
  else if (art === 'zeigt')
    inhalt = (
      <>
        {!spiegel && <g transform="translate(5 1) rotate(34)"><Scheine n={2} lang={0.8} /></g>}
        <path d="M-7.400 2C-8.600 -4 -11 -9 -10.600 -17C-9.800 -24 10.500 -25.500 12 -18C12.800 -10 9 -4 7.400 2z" fill={HAUT.grund} />
        <Finger d="M-6.200 -19Q-7.400 -34 -8 -46" b={8.200} />
        <path d="M-1 -23.500q4 -3 6.800 0.500q4.400 -1.500 6 2.500q1.800 6 0 10.500q-6 3.500 -13 1z" fill={S} />
        <Finger d="M0.800 -20.500V-12.500" b={7} /><Finger d="M6.800 -19.500V-12" b={6.800} /><Finger d="M11.600 -17V-11.500" b={5.600} />
        <Finger d="M-8 -7Q-2 -13 4 -10.500" b={7.400} f={HAUT.licht} />
        <path d="M-9.500 -48.500q1.300 -1.200 2.800 -0.200" stroke={HAUT.kante} strokeWidth="1.600" fill="none" strokeLinecap="round" />
      </>
    )
  else if (art === 'kinn')
    inhalt = (
      <>
        <path d="M-7 2C-8.400 -4 -10 -9 -9.600 -16C-9 -22 9.500 -23 11 -16.500C11.800 -9 8.600 -4 7 2z" fill={HAUT.grund} />
        <Finger d="M-5.500 -17Q-7 -27 -3 -33" b={7.600} />
        <path d="M-1 -21q4 -2.600 6.400 0.400q4 -1 5.400 2.600q1.400 5 0 9q-5 3 -11.800 1z" fill={S} />
        <Finger d="M1.200 -17.500V-11" b={6.600} /><Finger d="M6.800 -16.500V-11" b={6.400} />
        <Finger d="M-7 -6Q-12 -13 -11 -21" b={7} f={HAUT.licht} />
      </>
    )
  else if (art === 'greift')
    inhalt = (
      <>
        <path d="M-7.200 2C-8.600 -4 -10.600 -9 -10 -16C-9 -22 9.500 -23 11 -16.500C11.800 -9 8.600 -4 7.200 2z" fill={HAUT.grund} />
        <Finger d="M8.500 -15Q12 -22 6.500 -30" b={6.200} /><Finger d="M3.500 -17Q6.500 -26 1.500 -34" b={7} /><Finger d="M-3 -17Q-1.500 -27 -4 -34.500" b={7.400} />
        <path d="M0.800 -20Q2.600 -27 0 -32M6.400 -19Q8.800 -25 5.400 -30" stroke={S} strokeWidth="1.300" fill="none" strokeLinecap="round" />
        <Finger d="M-7 -8Q-13 -18 -9.500 -28" b={7.200} f={HAUT.licht} />
      </>
    )
  else {
    const geld = art === 'geld'
    inhalt = (
      <>
        {geld && <Scheine faecher={faecher} />}
        <path d="M-7.400 2C-9 -4 -12.500 -8 -12 -16C-11 -24 11 -24.500 12.400 -17C13 -9 9 -4 7.400 2z" fill={HAUT.grund} />
        <path d="M-10.500 -20q5 -4 10.500 -1q6 -2.500 11 2.500q1.500 5 0 9q-10 3.500 -20.500 1.500z" fill={S} />
        <Finger d="M-7.600 -20.500V-12" b={6.600} /><Finger d="M-1.400 -21.500V-12" b={6.800} /><Finger d="M4.800 -20.500V-11.500" b={6.600} /><Finger d="M10 -18V-11.500" b={5.400} />
        <path d="M-9 -22.600q1.300 -1.300 2.900 -0.300M-2.900 -23.800q1.500 -1.200 3.100 0M3.500 -22.700q1.400 -1.100 2.800 0" stroke={HAUT.kante} strokeWidth="1.400" fill="none" strokeLinecap="round" />
        <Finger d="M-9.500 -5Q-4 -10.500 3 -8" b={7.200} f={HAUT.licht} />
      </>
    )
  }
  return <g transform={spiegel ? 'scale(-1 1)' : undefined}>{inhalt}</g>
}
