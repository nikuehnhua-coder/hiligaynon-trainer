// Pavia: flache Reisfelder, die auf Straßenhöhe weit nach hinten laufen, mit einer Stelzenhütte am hinteren Rand.
// Alles liegt in einer Ebene: Tiefe d = 1 ist die Kante an der Straße, der Fluchtpunkt liegt auf dem Horizont dahinter.
import { mische, N, P, ton } from '../farben'
import { BAMBUS, EISEN, Fl, LAMPE, Li, re, reihe, stufen, z, zufall } from '../bauten/teile'
import { MEER } from './boote'
import { Huhn, JUNGREIS, Reiher, Waescheleine } from './dorfleben'
import { Banane, Busch, graeser, GRAS, LAUB, LAUB_KUEHL, LAUB_WARM, Mensch, Palme } from './natur'
import { Kubo } from './provinz'
import { NurNacht, NurTag } from './spaet'

const DUNST = mische(N.glas, P.creme.licht, 0.3)
const WASSER = stufen(mische(MEER.licht, N.glas, 0.5))
const DAMM = stufen(mische(P.ocker.schatten, P.holz.licht, 0.45))
const FERN = stufen(mische(LAUB_KUEHL.licht, DUNST, 0.34))
const FERN2 = stufen(mische(LAUB.grund, DUNST, 0.22))

/** Horizont und vordere Kante der Ebene, Fluchtpunkt x */
const [HOR, VORN, FX] = [-54, 34, 214]
const yd = (d: number) => HOR + (VORN - HOR) / d
const xd = (u: number, d: number) => FX + (u * 80) / d
/** Grenzen der Feldreihen in die Tiefe und Lage der Längsdämme */
const TIEFEN = [1, 1.3, 1.72, 2.3, 3.1, 4.3]
type Sorte = 'gruen' | 'jung' | 'flut'
const PLAN: Sorte[][] = [
  ['gruen', 'gruen', 'jung', 'flut', 'gruen', 'jung', 'gruen'],
  ['jung', 'flut', 'gruen', 'jung', 'gruen', 'gruen', 'flut'],
  ['gruen', 'gruen', 'flut', 'gruen', 'jung', 'gruen', 'gruen'],
  ['flut', 'gruen', 'gruen', 'jung', 'gruen', 'flut', 'gruen'],
  ['gruen', 'jung', 'gruen', 'gruen', 'gruen', 'gruen', 'jung'],
]
/** Der Dammweg zur Hütte ist einer der Längsdämme: u = WEG */
const WEG = 0.55
const spalten = (k: number) => { const s = [0, 0.34, -0.22, 0.2, -0.3][k]; return [-6.6, -4.9, -3.3, -1.9 + s * 0.5, -0.72 + s * 0.6, WEG, 1.8 + s * 0.5, 3.1 + s, 4.7] }

/** Reispflanzen in Reihen: vorn hohe einzelne Büschel, hinten nur noch ein dichter, niedriger Teppich */
const pflanzen = (ul: number, ur: number, d0: number, d1: number, saat: number, licht: number, dicht: number) => {
  const reihen = Math.max(2, Math.round(dicht * (d1 - d0) * 5.5))
  return reihe(reihen, (r) => {
    const d = d1 - ((d1 - d0) * (r + 0.7)) / reihen
    const [y, a, b] = [yd(d), xd(ul, d), xd(ur, d)]
    const schritt = 4.7 / d + 1.1
    return reihe(Math.floor((b - a - 3 / d) / schritt), (i) => {
      if (zufall(saat + i * 1.3 + r * 7.7) > licht) return ''
      const x = a + 2.4 / d + (i + 0.5) * schritt + (zufall(saat + i + r * 3) - 0.5) * schritt * 0.4
      const h = (7.4 / d + 0.5) * (0.82 + zufall(saat + i * 2.1 + r) * 0.4)
      return d > 2 ? `M${z(x - h * 0.4)} ${z(y)}l${z(h * 0.2)} ${z(-h * 0.8)}l${z(h * 0.2)} ${z(h * 0.3)}l${z(h * 0.16)} ${z(-h * 0.5)}l${z(h * 0.24)} ${z(h)}z`
        : `M${z(x - 0.5)} ${z(y)}L${z(x - h * 0.42)} ${z(y - h * 0.78)}L${z(x - 0.1)} ${z(y - h * 0.44)}L${z(x + 0.1)} ${z(y - h)}L${z(x + 0.5)} ${z(y - h * 0.46)}L${z(x + h * 0.44)} ${z(y - h * 0.72)}L${z(x + 0.7)} ${z(y)}z`
    }).join('')
  }).join('')
}

function Zellen({ k, l, r }: { k: number; l: number; r: number }) {
  const [d0, d1] = [TIEFEN[k], TIEFEN[k + 1]]
  const s = spalten(k)
  const matt = (f: string) => mische(f, DUNST, [0, 0.05, 0.12, 0.2, 0.28][k])
  const dm = (d0 + d1) / 2
  const [rand, hoch] = [2.6 / dm, 2.4 / d0]
  const viereck = (a: number, b: number, vorn = d0, hinten = d1, innen = 0) => `M${z(xd(a, hinten) + innen / hinten)} ${z(yd(hinten))}L${z(xd(b, hinten) - innen / hinten)} ${z(yd(hinten))}L${z(xd(b, vorn) - innen / vorn)} ${z(yd(vorn))}L${z(xd(a, vorn) + innen / vorn)} ${z(yd(vorn))}z`
  return (
    <g>
      {/* Dämme als Untergrund: Erde, oben Gras */}
      <Fl d={re(l, yd(d1) - rand * 0.6, r - l, yd(d0) - yd(d1) + rand * 0.6)} f={matt(mische(GRAS.licht, DAMM.licht, 0.35))} />
      {PLAN[k].concat('gruen').map((art, i) => {
        const [a, b] = [s[i], s[i + 1]]
        if (xd(b, d0) < l - 4 && xd(b, d1) < l - 4) return null
        if (xd(a, d0) > r + 4 && xd(a, d1) > r + 4) return null
        const nass = art !== 'gruen'
        const g = a === WEG || b === WEG ? 5.2 : 3
        const [v, h] = [d0 * 1.02, d1 * 0.985]
        const flaeche = (o = 0, u = 1) => viereck(a, b, h + (v - h) * u, h + (v - h) * o, g)
        const saat = k * 31 + i * 7
        return (
          <g key={i}>
            {/* Innenkante des Damms, dann Wasser oder Reis */}
            <Fl d={flaeche()} f={matt(DAMM.schatten)} />
            <g transform={`translate(0 ${z(hoch * 0.5)})`}><Fl d={flaeche(0, 0.94)} f={matt(nass ? WASSER.grund : JUNGREIS.schatten)} /></g>
            {nass && <Fl d={flaeche(0.08, 0.5)} f={matt(mische(WASSER.kante, N.weiss, 0.25))} />}
            {nass && <Fl d={reihe(5, (j) => { const d = h + (v - h) * (0.2 + zufall(saat + j * 3) * 0.7); const [x0, x1] = [xd(a, d) + 7 / d, xd(b, d) - 7 / d]; const w = (6 + zufall(saat + j) * 16) / d; const x = x0 + zufall(saat + j * 5) * Math.max(0, x1 - x0 - w); return x1 - x0 > w ? re(x, yd(d), w, 0.9 / d + 0.2) : '' }).join('')} f={N.weiss} o={0.75} />}
            {art === 'gruen' && <><Fl d={pflanzen(a, b, v, h, saat, 1, 1)} f={matt(JUNGREIS.grund)} /><Fl d={pflanzen(a, b, v, h, saat + 3, 0.5, 0.9)} f={matt(JUNGREIS.licht)} /><Fl d={pflanzen(a, b, v, h, saat + 5, 0.2, 0.8)} f={matt(JUNGREIS.kante)} /></>}
            {art === 'jung' && <><g transform="translate(0.8 1.2)"><Fl d={pflanzen(a, b, v, h, saat, 0.92, 0.55)} f={matt(WASSER.schatten)} o={0.55} /></g><Fl d={pflanzen(a, b, v, h, saat, 0.92, 0.55)} f={matt(JUNGREIS.grund)} /></>}
          </g>
        )
      })}
      {/* Gras auf dem Querdamm */}
      <Fl d={graeser(l, r, yd(d0) + 0.6, 3.6 / d0, k * 5 + 2, 0.34 / d0)} f={matt(GRAS.schatten)} />
    </g>
  )
}

/** Hintergrund der Ebene: Baumreihe aus Büschen, Bananen und Palmen, in der Mitte niedrig, damit die Hütte frei steht */
function Baumreihe({ l, r }: { l: number; r: number }) {
  const b = r - l
  const y = yd(TIEFEN[5])
  const buckel = (n: number, h: number, saat: number) => `M${z(l - 6)} ${z(y + 5)}` + reihe(n, (i) => { const [x, w] = [l - 6 + (i * (b + 12)) / n, (b + 12) / n]; const m = h * (0.6 + zufall(saat + i) * 0.7) * (0.75 + 0.5 * Math.abs(((i + 0.5) / n) * 2 - 1.1)); return `Q${z(x + w * 0.05)} ${z(y - m)} ${z(x + w * 0.5)} ${z(y - m)}T${z(x + w)} ${z(y - h * 0.3)}` }).join('') + `V${z(y + 5)}z`
  return (
    <g>
      <Fl d={buckel(9, 25, 3)} f={FERN.grund} /><Fl d={buckel(15, 15, 8)} f={FERN.schatten} />
      {([[0.06, 78, -8, 3], [0.2, 62, 6, 5], [0.42, 58, -5, 8], [0.86, 70, 7, 2], [0.97, 84, 9, 6]] as const).map(([t, h, n, s]) => <g key={t} transform={`translate(${z(l + b * t)} ${z(y + 2)})`}><Palme h={h} neig={n} saat={s} s={FERN2} g={0.72} /></g>)}
      {([[0.13, 24, 2], [0.31, 20, 5], [0.9, 26, 7]] as const).map(([t, h, s]) => <g key={t} transform={`translate(${z(l + b * t)} ${z(y + 3)})`}><Banane h={h} saat={s} /></g>)}
      {([[0.02, 34, 17, 1], [0.25, 30, 12, 4], [0.36, 22, 9, 2], [0.5, 26, 10, 6], [0.8, 28, 11, 3], [0.99, 36, 18, 5]] as const).map(([t, w, h, s]) => <g key={t} transform={`translate(${z(l + b * t)} ${z(y + 3)})`}><Busch b={w} h={h} saat={s} s={FERN2} /></g>)}
    </g>
  )
}

/** Dammweg von der Straße bis zur Leiter: vorn breit, nach hinten schmal */
function Dammweg({ bis }: { bis: number }) {
  const n = 22
  const kante = (v: number, f: number) => reihe(n + 1, (i) => { const d = 1 / (1 - (i / n) * (1 - 1 / bis)); const w = (f * (1 + 0.5 * Math.max(0, 1 - i / 4))) / d; return [xd(WEG, d) + Math.sin(d * 5) * (1.6 / d) + v * (w + (zufall(i * 3 + v) - 0.5) * 1.4 / d), yd(d)] as const })
  const band = (f: number) => { const [a, b] = [kante(-1, f), kante(1, f).reverse()]; return 'M' + [...a, ...b].map(([x, y]) => `${z(x)} ${z(y)}`).join('L') + 'z' }
  return <g><Fl d={band(8.4)} f={GRAS.grund} /><Fl d={band(7)} f={GRAS.licht} /><Fl d={band(4.7)} f={DAMM.licht} /><Fl d={band(2)} f={DAMM.kante} /><Fl d={reihe(14, (i) => { const d = 1 + zufall(i * 2.3) * (bis - 1); return re(xd(WEG, d) + (zufall(i) - 0.5) * 7 / d, yd(d), 2.2 / d, 1 / d) }).join('')} f={DAMM.schatten} /><Fl d={reihe(13, (i) => { const d = 1 + (i / 13) * (bis - 1); const v = i % 2 ? 1 : -1; const x = xd(WEG, d) + v * 8 / d; return graeser(x - 2.4 / d, x + 2.4 / d, yd(d) + 0.6, 6 / d, i, 1) }).join('')} f={GRAS.schatten} /></g>
}

/** Unruhiger Seitenrand: das Feld greift mal weiter hinaus, mal weniger; nach vorn wird die Wiese breiter */
const rand = (x: number, v: number) => reihe(19, (i): [number, number] => { const y = VORN + 3 - ((VORN + 3 - yd(4.2)) * i) / 18; return [x + v * (12 - i * 0.55 + Math.sin(i * 1.1 + x) * 4.5 + (zufall(i * 2.7 + x) - 0.5) * 6), y] })

export function Reisebene({ l, r }: { l: number; r: number }) {
  const H = 2.62 // Tiefe der Hütte
  const [hx, hy, g] = [xd(WEG, H), yd(H), 0.62]
  return (
    <g>
      <Baumreihe l={l} r={r} />
      <defs><clipPath id="pavia-ebene"><path d={`M${rand(l, 1).map(([x, y]) => `${z(x)} ${z(y)}`).join('L')}L${rand(r, -1).reverse().map(([x, y]) => `${z(x)} ${z(y)}`).join('L')}z`} /></clipPath></defs>
      <g clipPath="url(#pavia-ebene)">{[4, 3, 2, 1, 0].map((k) => <Zellen key={k} k={k} l={l} r={r} />)}</g>
      <Dammweg bis={H} />

      {/* festgetretener Hofplatz und Stelzenhütte, etwas heller als die Häuser an der Straße */}
      <Fl d={`M${z(hx - 38)} ${z(hy + 1)}q10 -7 34 -7q34 -1 46 5q6 5 -8 7q-30 4 -58 2q-16 -2 -14 -7z`} f={mische(GRAS.licht, DUNST, 0.1)} /><Fl d={`M${z(hx - 28)} ${z(hy + 1.500)}q10 -4.500 28 -4.500q26 0 34 4q3 3.500 -8 4.500q-26 2.500 -44 1q-13 -1 -10 -5z`} f={mische(DAMM.licht, DUNST, 0.16)} />
      <g transform={`translate(${z(hx + 32)} ${z(hy + 1)})`}><Banane h={30} saat={4} /></g>
      <g transform={`translate(${z(hx + 8)} ${z(hy + 1)}) scale(${g})`}>
        {/* Rauch von der Kochstelle */}
        <path className="weht" d="M20 -46C17 -58 25 -64 22 -75C19 -87 29 -92 27 -104C26 -111 31 -117 37 -121C33 -113 35 -108 35 -101C35 -89 27 -85 29 -74C31 -63 23 -58 23.500 -46z" fill={N.weiss} opacity="0.45" /><path className="weht" d="M21 -46C19 -58 26 -64 24 -75C22 -86 30 -92 29 -101C32 -91 25 -84 26.500 -74C28 -63 22 -58 22.500 -46z" fill={N.weiss} opacity="0.5" />
        <Kubo b={72} pfahl={15} wand={21} dach={30} first={13} saat={3} frisch blumen={P.rot.licht} farbe={stufen(mische(BAMBUS.licht, DUNST, 0.24))} />
      </g>
      <NurNacht><Li d={`M${z(hx + 1)} ${z(hy - 25)}v4`} f={EISEN.licht} b={0.400} /><circle cx={z(hx + 1)} cy={z(hy - 20)} r="1.600" fill={LAMPE} /><Fl d={re(hx + 13, hy - 19, 6, 5)} f={LAMPE} /></NurNacht>
      <g transform={`translate(${z(hx - 27)} ${z(hy + 2)}) scale(0.56)`}><Waescheleine b={46} h={25} saat={4} /></g>
      <g transform={`translate(${z(hx - 10)} ${z(hy + 5)}) scale(0.62)`}><Huhn f={N.weiss} /></g><g transform={`translate(${z(hx + 24)} ${z(hy + 5)}) scale(0.62)`}><Huhn hahn f={P.terra.grund} spiegel /></g>
      <NurTag><Mensch x={xd(WEG, 1.72)} y={yd(1.72)} g={0.66} hemd={P.rot.licht} hose={P.holz.schatten} haar="hut" last="korb" pose="geht" saat={2} /></NurTag>

      {/* Reiher im flachen Wasser, einer hinten, einer vorn */}
      <g transform={`translate(${z(xd(-0.05, 1.12))} ${z(yd(1.12))})`}><Reiher g={0.9} /></g><g transform={`translate(${z(xd(-1.3, 1.9))} ${z(yd(1.9))})`}><Reiher spiegel g={0.56} /></g>

      {/* Seiten: das Feld verliert sich in Gärten, keine Schnittkante */}
      {([[l, 1], [r, -1]] as const).map(([x, v], k) => (
        <g key={k}>
          {rand(x, v).map(([px, py], i) => i % 2 === 0 && <Fl key={i} d={graeser(px - 7, px + 7, py + 2, 9 - i * 0.3, i + k * 20, 1) + graeser(px - 9, px + 5, py + 4, 6 - i * 0.2, i + k * 30, 0.8)} f={[GRAS.schatten, GRAS.grund, GRAS.licht][(i / 2 + k) % 3]} />)}
          {([[3.1, 26, 20, 9, LAUB], [2, 9, 26, 13, LAUB_WARM], [1.18, -9, 32, 15, LAUB]] as const).map(([d, dx, b, h, s], i) => <g key={i} transform={`translate(${z(x + v * dx)} ${z(yd(d))})`}><Busch b={b} h={h} saat={i * 3 + k} s={s} bluete={i === 1 ? [N.weiss, P.ocker.licht][k] : undefined} /></g>)}
          <g transform={`translate(${z(x + v * 19)} ${z(yd(2.900))})`}><Banane h={34} saat={k + 6} /></g>
          <Fl d={graeser(x - 10, x + 10, VORN - 2, 9, k + 4, 1)} f={GRAS.schatten} /><Fl d={graeser(x - 12, x + 8, VORN + 1, 6, k + 8, 1)} f={GRAS.kante} />
        </g>
      ))}
      {/* Übergang zur Straße: Grasstreifen läuft aus, kein Absatz */}
      <Fl d={`M${l - 14} ${VORN - 1}` + reihe(Math.ceil((r - l + 28) / 12), (i) => `q6 ${z(-2 - zufall(i) * 1.8)} 12 ${z((zufall(i * 3) - 0.5) * 0.6)}`).join('') + `L${r + 14} ${VORN + 5}H${l - 14}z`} f={GRAS.grund} />
      <Fl d={graeser(l, xd(WEG, 1) - 10, VORN + 2, 6, 3, 0.4) + graeser(xd(WEG, 1) + 10, r, VORN + 2, 6, 9, 0.4)} f={GRAS.schatten} /><Fl d={graeser(l, xd(WEG, 1) - 10, VORN + 3, 5, 13, 0.3) + graeser(xd(WEG, 1) + 10, r, VORN + 3, 5, 19, 0.3)} f={GRAS.kante} />
      <Fl d={`M${z(xd(WEG, 1) - 11)} ${VORN - 0.500}h22l4 6h-30z`} f={DAMM.licht} /><Fl d={`M${z(xd(WEG, 1) - 6)} ${VORN + 1}h11l2 4.500h-16z`} f={DAMM.kante} />
      {/* Bambusstange mit Fähnchen gegen Vögel */}
      <Li d={`M${z(xd(1.4, 1.25))} ${z(yd(1.25))}l3 -24`} f={BAMBUS.schatten} b={0.900} /><path className="weht-fahne" d={`M${z(xd(1.4, 1.25) + 3)} ${z(yd(1.25) - 24)}l9 3l-9 4z`} fill={ton(P.rot.licht, 0.02)} /><Li d={`M${z(xd(1.4, 1.25))} ${z(yd(1.25))}l3 -24`} f={EISEN.licht} b={0.200} />
    </g>
  )
}
