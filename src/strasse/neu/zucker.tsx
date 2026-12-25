// Rund ums Zuckerrohr, nach echten Vorbildern gezeichnet: die Zuckerfabrik (Victorias) und die Umladestation (Passi).
// Vorbilder: die Fabriken von La Carlota und Tarlac, Rohrlaster und Ernte in Banate (referenzen/QUELLEN.md).
import { mische, N, P, ton } from '../farben'
import { BAMBUS, BETON, BLECH, EISEN, Fahnen, fleck, Fl, HOLZ, INNEN, INNEN_W, LAMPE, Li, re, reihe, stufen, Text, z, zufall, type Stufen } from '../bauten/teile'
import { Band, Boden } from './bauteile-wz'
import { Carabao } from './dorfleben'
import { Zuckerrohr } from './land'
import { graeser, HAUT, LAUB, Mensch } from './natur'
import { Nipadach } from './provinz'
import { Nachtlampe, Rippendach, Wachmann } from './schulteile'
import { NurNacht, NurTag } from './spaet'
import { W } from './wahrzeichen'

const ROST = stufen(mische(P.terra.schatten, P.holz.grund, 0.3))
const HALME = stufen(mische(P.ocker.licht, P.holz.licht, 0.34)) // geschnittenes Rohr
const ALTGRUEN = stufen(mische(P.gruen.schatten, BLECH.schatten, 0.42)) // verwitterte grüne Blechdächer
const WELL = stufen(mische(P.creme.schatten, BLECH.licht, 0.5)) // graues Wellblech
const SILBER = stufen(mische(BLECH.licht, N.weiss, 0.3))
const STAHL = stufen(mische(P.terra.schatten, EISEN.licht, 0.5))

/** wirre Halme in einem Rechteck, als ein Pfad */
const halme = (x: number, y: number, b: number, h: number, n: number, saat: number, l = 13, steil = 0.34) => reihe(n, (i) => {
  const [u, v, w] = [zufall(saat + i * 3.1), zufall(saat * 2 + i * 5.3), (zufall(saat * 3 + i * 7.7) - 0.5) * 2 * steil]
  return `M${z(x + u * (b - l))} ${z(y + v * h)}l${z(l * (0.7 + v * 0.3))} ${z(l * w)}`
}).join('')

/** Haufen aus geschnittenem Zuckerrohr; oben spreizen sich Halme ab */
export function Rohrhaufen({ x, y = 0, b, h, saat }: { x: number; y?: number; b: number; h: number; saat: number }) {
  const n = Math.round(b / 9)
  const hoch = (t: number) => h * Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.62
  const grat = reihe(n + 1, (i) => { const t = i / n; return `L${z(x + b * t)} ${z(y - hoch(t) * (0.92 + zufall(saat + i) * 0.14))}` }).join('')
  const lage = (m: number, s: number, l: number) => reihe(m, (i) => {
    const t = 0.05 + zufall(s + i * 3.3) * 0.88, v = zufall(s * 2 + i * 5.1)
    const w = (zufall(s * 3 + i * 7.1) - 0.5) * 0.9
    return `M${z(x + b * t - l / 2)} ${z(y - 1 - hoch(t) * v * 0.9)}l${z(l)} ${z(l * w * (hoch(t) / h))}`
  }).join('')
  return (
    <g>
      <Fl d={`M${x} ${y}${grat}z`} f={HALME.schatten} />
      <Fl d={`M${z(x + b * 0.42)} ${y}` + reihe(n + 1, (i) => { const t = 0.42 + (i / n) * 0.58; return `L${z(x + b * t)} ${z(y - hoch(t) * 0.9)}` }).join('') + 'z'} f={HALME.grund} />
      <Li d={lage(Math.round((b * h) / 90), saat, 17)} f={HALME.tief} b={1.500} /><Li d={lage(Math.round((b * h) / 75), saat + 9, 18)} f={HALME.licht} b={1.700} /><Li d={lage(Math.round((b * h) / 170), saat + 17, 15)} f={HALME.kante} b={1.300} />
      <Li d={reihe(Math.round(b / 7), (i) => { const t = 0.08 + zufall(saat + i * 2.7) * 0.84; return `M${z(x + b * t)} ${z(y - hoch(t) * 0.95 + 3)}l${z((zufall(saat + i * 4.1) - 0.5) * 20)} ${z(-5 - zufall(saat + i) * 6)}` }).join('')} f={HALME.licht} b={1.500} />
      <Fl d={reihe(9, (i) => { const t = 0.1 + zufall(saat * 4 + i) * 0.8; return `M${z(x + b * t)} ${z(y - hoch(t) * 0.8)}q6 -5 12 -2q-6 0 -12 2z` }).join('')} f={LAUB.licht} />
    </g>
  )
}

/** Rohrlaster: hohe Ladewand (Blech oder Gitter), das Rohr quillt hinten und oben heraus. 116 lang, Fahrerhaus rechts */
export function Rohrlaster({ f, k = P.rot.grund, gitter, saat, leer }: { f: string; k?: string; gitter?: boolean; saat: number; /** halb beladen */ leer?: boolean }) {
  const s = stufen(f), c = stufen(k)
  const o = leer ? -33 : -46
  const raeder = [-46, -33, 0, 44]
  return (
    <g data-fuss="Lkw">
      <Fl d="M-62 1h124l-8 3.500h-120z" f="#2c3a3a" o={0.28} />
      <Fl d={re(-58, -13, 88, 4.400)} f={STAHL.schatten} /><Fl d={re(28, -12, 26, 3.600)} f={EISEN.schatten} />
      {/* Ladung */}
      <Fl d={leer ? 'M-58 -14V-30l12 -4l22 2l26 -3l18 5v16z' : 'M-58 -14l-5 -10l2 -16l10 -8l22 -4l28 1l20 4l6 8v25z'} f={HALME.schatten} />
      <Li d={halme(-60, o, 88, leer ? 14 : 20, 34, saat, 17, 0.2)} f={HALME.licht} b={1.700} /><Li d={halme(-58, o + 2, 84, leer ? 12 : 16, 20, saat + 5, 15, 0.24)} f={HALME.tief} b={1.300} /><Li d={halme(-56, o - 1, 82, 12, 12, saat + 11, 14, 0.3)} f={HALME.kante} b={1.300} />
      {!leer && <Li d={reihe(12, (i) => `M-55 ${-15 - i * 2.500}l${z(-6 - zufall(saat + i) * 6)} ${z((zufall(saat * 2 + i) - 0.4) * 5)}`).join('')} f={HALME.licht} b={1.700} />}
      {/* Ladewand */}
      {gitter ? (
        <>
          <Fl d={re(-56, -22, 86, 10)} f={s.grund} /><Fl d={re(-56, -22, 86, 1.300)} f={s.kante} /><Fl d={re(-56, -14, 86, 2)} f={s.tief} /><Fl d={re(-56, -40, 86, 2.400) + re(-56, -31, 86, 1.600) + reihe(12, (i) => re(-56 + i * 7.640, -40, 1.900, 27)).join('')} f={s.schatten} /><Fl d={re(-56, -40, 86, 0.900) + reihe(12, (i) => re(-54.800 + i * 7.640, -39, 0.700, 25)).join('')} f={s.licht} />
          <Fl d={fleck(-44, -18, 10, 5, saat) + fleck(6, -17, 13, 5, saat + 3)} f={ROST.licht} o={0.7} />
        </>
      ) : (
        <>
          <Fl d={re(-56, -40, 86, 28)} f={s.grund} /><Fl d={re(-56, -40, 4, 28)} f={s.schatten} /><Fl d={reihe(15, (i) => re(-51 + i * 5.500, -38, 2, 24)).join('')} f={s.schatten} o={0.7} /><Fl d={reihe(15, (i) => re(-49 + i * 5.500, -38, 0.900, 24)).join('')} f={s.licht} /><Fl d={re(-56, -40, 86, 2)} f={s.kante} /><Fl d={re(-56, -14.500, 86, 2.500)} f={s.tief} />
          <Fl d={fleck(-40, -20, 9, 7, saat) + fleck(14, -30, 8, 6, saat + 2) + 'M-20 -15l1 -9l2 9zM2 -15l1.500 -12l1.500 12z'} f={ROST.grund} o={0.6} />
        </>
      )}
      {/* Fahrerhaus mit gewölbter Haube */}
      <Fl d="M32 -10V-37q0 -3.500 3.500 -3.500H48q3 0 4.200 3l4.600 12l3.200 2.600V-10z" f={c.grund} /><Fl d="M32 -10V-37q0 -3.500 3.500 -3.500h1.500V-10z" f={c.schatten} /><Fl d="M39.500 -36.500h7.800l4.600 12H39.500z" f={N.glasS} /><Fl d="M44 -36.500h3.300l4.600 12H48.600z" f={N.glas} /><circle cx="44" cy="-28" r="2.900" fill={HAUT[saat % 3]} /><Fl d="M40.600 -24.500q0.200 -4 3.400 -4t3.600 4z" f={P.ocker.licht} />
      <Fl d={re(38, -22, 0.800, 11) + re(51, -22, 0.800, 11)} f={c.schatten} /><Fl d={re(46.500, -20.500, 3.400, 1)} f={c.tief} /><Fl d={re(55.500, -19, 4.200, 3.800)} f={LAMPE} /><Fl d={re(53, -12, 8.500, 3)} f={BLECH.kante} /><Fl d="M34.500 -41v-10h2v10z" f={EISEN.licht} />
      <Fl d={re(31, -46, 20, 5)} f={c.licht} /><Fl d={re(31, -46, 20, 1.200)} f={c.kante} />
      {raeder.map((x) => <g key={x}><circle cx={x} cy="-6.200" r="6.600" fill={EISEN.dunkel} /><circle cx={x} cy="-6.200" r="3.300" fill={BLECH.schatten} /><circle cx={x + 0.500} cy="-6.600" r="1.700" fill={BLECH.kante} /></g>)}
    </g>
  )
}

/** Dampf aus einem Schlot: unten schmal, zieht nach rechts oben und wird breiter; dunkle Unterseite, helle Kämme */
function Dampf({ x, y, g = 1, grau }: { x: number; y: number; g?: number; grau?: boolean }) {
  const f = stufen(grau ? mische(N.weiss, N.betonS, 0.62) : mische(N.weiss, N.betonS, 0.24))
  return (
    <g className="rauch-fahne" transform={`translate(${x} ${y}) scale(${g})`}>
      <path d="M-4 1Q-7 -8 0 -13Q-4 -22 6 -27Q5 -39 17 -41Q19 -54 33 -53Q41 -66 56 -60Q69 -67 78 -57Q90 -56 88 -46Q80 -38 68 -41Q60 -31 47 -34Q41 -24 30 -26Q27 -16 17 -17Q14 -8 8 -7Q6 -1 4 1z" fill={f.grund} opacity="0.86" />
      <path d="M-2 -9Q-1 -13 2 -15Q0 -23 9 -28Q9 -38 20 -41Q23 -52 35 -51Q43 -62 56 -57Q68 -63 76 -55Q66 -55 61 -48Q50 -51 43 -42Q33 -44 28 -35Q18 -35 16 -25Q8 -24 6 -15Q2 -14 -2 -9z" fill={grau ? f.kante : N.weiss} opacity="0.9" />
    </g>
  )
}

/** Stahlschlot mit Ringen, Rostläufen und Schattenseite */
function Schlot({ x, y = 0, h, b, s, ringe = 5, saat }: { x: number; y?: number; h: number; b: number; s: Stufen; ringe?: number; saat: number }) {
  const l = x - b / 2
  return (
    <g>
      <Fl d={re(l, y - h, b, h)} f={s.grund} /><Fl d={re(l, y - h, b * 0.3, h)} f={s.schatten} /><Fl d={re(l + b * 0.72, y - h, b * 0.2, h)} f={s.licht} />
      <Fl d={reihe(4, (i) => fleck(l + b * 0.5, y - h * (0.16 + i * 0.22), b * 0.7, h * 0.09, saat + i)).join('') + reihe(ringe, (i) => `M${z(l + 2 + zufall(saat + i) * (b - 5))} ${z(y - (h * (i + 0.6)) / ringe)}h1.600l-0.600 ${z(8 + zufall(saat * 2 + i) * 9)}z`).join('')} f={s === ROST ? ROST.tief : ROST.licht} o={0.55} />
      <Fl d={reihe(ringe, (i) => re(l - 1, y - (h * (i + 0.6)) / ringe, b + 2, 1.800)).join('')} f={s.tief} /><Fl d={re(l - 1.500, y - h - 1, b + 3, 3.400)} f={s.dunkel} /><Fl d={re(l - 1.500, y - h - 1, b + 3, 1)} f={s.kante} />
    </g>
  )
}

/* ---------------- Victorias: Zuckerfabrik ---------------- */
export function Zuckerfabrik() {
  const band = (x0: number, y0: number, x1: number, y1: number, h = 13) => { // geschlossene Förderbrücke auf Stützen
    const [dx, dy] = [x1 - x0, y1 - y0]
    const u = (t: number) => [x0 + dx * t, y0 + dy * t]
    return (
      <g>
        <Li d={[0.2, 0.5, 0.8].map((t) => { const [a, c] = u(t); return `M${z(a - 4)} 0L${z(a - 1.500)} ${z(c)}M${z(a + 4)} 0L${z(a + 1.500)} ${z(c)}M${z(a - 3)} ${z(c * 0.35)}h6M${z(a - 2.400)} ${z(c * 0.7)}h4.800` }).join('')} f={STAHL.schatten} b={2} />
        <Fl d={`M${x0} ${y0}L${x1} ${y1}v${-h}L${x0} ${z(y0 - h)}z`} f={WELL.grund} /><Fl d={reihe(12, (i) => { const [a, c] = u((i + 0.5) / 12); return `M${z(a)} ${z(c)}v${-h}h0.900v${h}z` }).join('')} f={WELL.schatten} /><Fl d={reihe(5, (i) => { const [a, c] = u(0.08 + i * 0.19); const [a2, c2] = u(0.08 + i * 0.19 + 5 / Math.abs(dx)); return `M${z(a)} ${z(c - 4)}L${z(a2)} ${z(c2 - 4)}v-4.500L${z(a)} ${z(c - 8.500)}z` }).join('')} f={INNEN} />
        <Fl d={`M${z(x0 - 1.500)} ${z(y0 - h)}L${z(x1 + 1.500)} ${z(y1 - h)}v-3.600L${z(x0 - 1.500)} ${z(y0 - h - 3.600)}z`} f={ALTGRUEN.grund} /><Fl d={`M${x0} ${y0}L${x1} ${y1}v-1.800L${x0} ${z(y0 - 1.800)}z`} f={WELL.tief} />
      </g>
    )
  }
  return (
    <g>
      <Boden l={-176} r={146} />
      {/* hinten: grauer Schlot und lange Mahlhalle mit Lüftungsaufsatz */}
      <Dampf x={-100} y={-186} g={0.62} grau /><Schlot x={-76} h={142} b={9} s={EISEN} ringe={5} saat={14} /><Schlot x={-100} h={184} b={12} s={ROST} ringe={7} saat={4} />
      <Fl d={re(-168, -58, 134, 58)} f={WELL.grund} /><Fl d={re(-168, -58, 6, 58)} f={WELL.schatten} /><Fl d={reihe(31, (i) => re(-160 + i * 4.200, -56, 1, 24)).join('')} f={WELL.schatten} o={0.7} />
      <Fl d={re(-164, -34, 126, 34)} f={INNEN_W} /><Fl d={re(-164, -34, 126, 9)} f={INNEN} o={0.7} />
      {/* in der offenen Halle: Rohrberg, Walzen mit Schwungrad */}
      <Rohrhaufen x={-162} b={62} h={25} saat={8} /><g transform="translate(-70 -15)"><circle r="14" fill={EISEN.schatten} /><circle r="11" fill={INNEN_W} /><Li d="M-12 0h24M0 -12v24M-8.500 -8.500l17 17M8.500 -8.500l-17 17" f={EISEN.grund} b={2} /><circle r="3.400" fill={P.rot.grund} /></g><Fl d={re(-54, -20, 14, 20)} f={P.gruen.schatten} /><Fl d={re(-54, -20, 14, 2)} f={P.gruen.licht} />
      <Fl d={reihe(5, (i) => re(-166 + i * 31, -58, 4, 58)).join('')} f={STAHL.schatten} /><Fl d={reihe(5, (i) => re(-163.200 + i * 31, -58, 1.200, 58)).join('')} f={STAHL.licht} />
      <Rippendach x={-174} y={-58} b={144} h={24} e={9} er={2} s={ALTGRUEN} saat={3} rost={ROST.licht} />
      <Fl d={re(-146, -96, 78, 14)} f={INNEN} /><Fl d={reihe(13, (i) => re(-146 + i * 6, -95, 3.600, 13)).join('')} f={WELL.schatten} /><Rippendach x={-151} y={-94} b={88} h={9} e={6} s={ALTGRUEN} saat={6} rost={ROST.licht} />
      {/* Kesselhaus: Stahlgerüst mit offenen Decks, Kesseln und Leitungen; rechts mit Blech verkleidet */}
      <Fl d={re(-44, -138, 86, 138)} f={mische(INNEN, STAHL.schatten, 0.25)} />
      <Fl d={re(-38, -126, 40, 30)} f={STAHL.tief} /><Fl d="M-34 -112a15 15 0 0 1 30 0a15 15 0 0 1 -30 0z" f={SILBER.schatten} /><Fl d="M-20 -127a15 15 0 0 1 0 30q8 -4 8 -15t-8 -15z" f={SILBER.licht} /><circle cx="-19" cy="-112" r="5" fill={STAHL.schatten} />
      <Fl d={re(-38, -84, 36, 30)} f={ROST.schatten} /><Fl d={re(-34, -80, 9, 22) + re(-20, -80, 9, 22)} f={INNEN} /><Fl d="M-33 -58q4 -13 4 -17q4 6 3.500 17zM-19 -58q4 -11 4 -15q4 5 3.500 15z" f={SCHEIN_ROT} /><Fl d={re(-6, -80, 3, 22)} f={ROST.licht} />
      <Fl d={re(-40, -42, 40, 42)} f={INNEN_W} /><Fl d="M-36 0v-26q0 -6 6 -6h10q6 0 6 6V0z" f={SILBER.schatten} /><Fl d="M-22 0v-32h2q6 0 6 6V0z" f={SILBER.licht} /><Fl d={re(-37, -20, 24, 1.600) + re(-37, -9, 24, 1.600)} f={ROST.grund} />
      <Li d="M-8 -4V-98H4M-3 -4V-60H6" f={SILBER.grund} b={4} /><Li d="M-7 -4V-97H4M-2 -4V-59H6" f={SILBER.kante} b={1.200} />
      {/* Decks, Geländer, Stützen, Verbände */}
      <Li d="M-42 -96L-24 -138M-24 -138L-6 -96M-42 -46L-6 -92" f={STAHL.schatten} b={1.600} /><Fl d={[-46, -92, -136].map((y) => re(-48, y, 56, 3.400)).join('')} f={STAHL.grund} /><Fl d={[-46, -92, -136].map((y) => re(-48, y, 56, 1)).join('')} f={STAHL.kante} /><Li d={[-46, -92].map((y) => `M-48 ${y - 9}h56M-48 ${y - 5}h56` + reihe(8, (i) => `M${-47 + i * 7.800} ${y}v-9`).join('')).join('')} f={P.ocker.grund} b={0.900} />
      <Fl d={[-45, -25, 3].map((x) => re(x, -138, 3.600, 138)).join('')} f={STAHL.grund} /><Fl d={[-42.600, -22.600, 5.400].map((x) => re(x, -138, 1.200, 138)).join('')} f={STAHL.licht} />
      <Li d={reihe(11, (i) => `M-56 ${-2 - i * 8.400}h9`).join('') + 'M-56 0V-96M-48 0V-96'} f={STAHL.licht} b={1.200} />
      <Fl d={re(6, -138, 40, 98)} f={WELL.licht} /><Fl d={re(6, -138, 5, 98)} f={WELL.schatten} /><Fl d={reihe(9, (i) => re(12 + i * 3.800, -136, 0.900, 94)).join('')} f={WELL.schatten} o={0.65} /><Fl d={re(42.500, -138, 3.500, 98)} f={WELL.kante} />
      <Fl d={fleck(34, -128, 16, 12, 3) + 'M16 -138l1 30l2 -30zM24 -138l1.500 18l2 -18zM38 -80l1 34l2 -34z' + fleck(14, -58, 12, 18, 8)} f={ROST.licht} o={0.62} /><Fl d={re(13, -86, 26, 12)} f={EISEN.schatten} /><Fl d={re(14, -85, 7.400, 10) + re(22.400, -85, 7.400, 10) + re(30.800, -85, 7.400, 10)} f={N.glasS} /><NurNacht><Fl d={re(14, -85, 7.400, 10) + re(30.800, -85, 7.400, 10)} f={LAMPE} /></NurNacht>
      <Fl d="M-52 -138L-4 -160L52 -138z" f={INNEN} /><Li d="M-50 -139.500L-4 -160L50 -139.500M-46 -140H46M-36 -141v-5M-20 -140v-12M-4 -140v-19M12 -140v-13M28 -140v-6M-36 -146L-20 -140L-4 -158M-4 -140L12 -152L28 -140" f={STAHL.licht} b={1.500} /><Fl d="M-56 -137L-4 -161L56 -137l2 -3L-4 -167L-58 -140z" f={ALTGRUEN.grund} /><Fl d="M-4 -167L58 -140l-2 3L-4 -161z" f={ALTGRUEN.licht} />
      <Band x={0} y={-140.500} t="SUGAR CENTRAL" g={8.600} s={stufen(P.gruen.schatten)} f={N.weiss} b={98} />
      {band(148, -30, 46, -112)}
      {/* silberner Hauptschlot auf Staubabscheidern, mit Laufgitter */}
      <Dampf x={66} y={-178} g={0.82} /><Schlot x={66} y={-62} h={114} b={14} s={SILBER} ringe={6} saat={9} /><Li d="M56 -126h20M56 -133h20M57 -126v-7M62 -126v-7M67 -126v-7M72 -126v-7M75 -126v-7" f={STAHL.schatten} b={1.100} /><Li d={reihe(9, (i) => `M74.500 ${-68 - i * 6.400}h3.400`).join('') + 'M78 -64v-60'} f={STAHL.schatten} b={0.900} />
      <Fl d="M40 -72h16l4 -8h12l5 12v12H40z" f={SILBER.schatten} /><Fl d="M60 -80h12l5 12H56z" f={SILBER.licht} />
      {reihe(4, (i) => <g key={i}><Fl d={`M${49 + i * 9} -62h8v30l-2.600 10h-2.800l-2.600 -10z`} f={SILBER.grund} /><Fl d={`M${49 + i * 9} -62h2.600v30l1.200 10h-1.200l-2.600 -10z`} f={SILBER.schatten} /><Fl d={`M${55 + i * 9} -62h2v30l-1.600 6z`} f={SILBER.kante} /></g>)}<Fl d={re(47, -64, 39, 3)} f={STAHL.grund} /><Li d="M50 -61v61M84 -61v61M50 -10L84 -24M84 -10L50 -24" f={STAHL.schatten} b={2.200} />
      {/* rechts: Förderbrücke hinunter zum Bagasse-Lager, Melassetank, Rohrbrücke */}
      <Fl d={re(92, -40, 36, 40)} f={ROST.licht} /><Fl d={re(92, -40, 9, 40)} f={ROST.schatten} /><Fl d={re(121, -40, 5, 40)} f={ROST.kante} /><Fl d={re(92, -28, 36, 1.200) + re(92, -14, 36, 1.200)} f={ROST.tief} /><Fl d="M90 -40q20 -11 40 0z" f={ROST.grund} /><Fl d="M110 -45.500q12 0 20 5.500h-12z" f={ROST.licht} /><Li d={'M97 0V-46M101 0V-46' + reihe(9, (i) => `M97 ${-4 - i * 4.800}h4`).join('')} f={EISEN.licht} b={0.800} />
      <Fl d={`M136 0l5 -17q8 -8 14 -3l9 20z`} f={HALME.grund} /><Fl d="M148 -21q5 -1 7 1l9 20h-10z" f={HALME.licht} />
      <Li d="M-44 -66H-92V-60M46 -46H92" f={SILBER.schatten} b={4.400} /><Li d="M-44 -67.200H-93M46 -47.200H92" f={SILBER.kante} b={1.200} /><Fl d={re(-60, -69.500, 2.400, 7) + re(-78, -69.500, 2.400, 7) + re(60, -49.500, 2.400, 7) + re(80, -49.500, 2.400, 7)} f={ROST.grund} />
      <path d="M-86 -70q-5 -6 1 -9q-1 -7 7 -7q5 -6 11 0q6 1 3 6q-6 3 -10 1q-4 6 -8 4z" fill={N.weiss} opacity="0.8" />
      {/* Tor im Erdgeschoss, Lampen, Leute, wartende Laster */}
      <Fl d={re(10, -38, 34, 38)} f={EISEN.schatten} /><Fl d={re(12, -36, 30, 36)} f={INNEN_W} /><Fl d="M14 0q3 -17 14 -18t14 18z" f={ton(P.creme.licht, 0, 0.6)} /><Fl d="M27 -18q11 1 14 18h-8q0 -12 -6 -18z" f={N.weiss} />
      <Fahnen l={[[-160, -56, 5, 18], [-120, -56, 4, 14], [13, -122, 4, 30]]} auf={WELL.grund} o={0.3} />
      <Nachtlampe x={-104} y={-38} h={36} /><Nachtlampe x={27} y={-44} h={42} />
      <Mensch x={-30} y={-92} g={0.9} hemd={P.ocker.licht} hose={P.blau.schatten} haar="kappe" saat={3} /><Mensch x={-52} y={5} hemd={P.ocker.licht} hose={P.blau.schatten} haar="kappe" pose="winkt" saat={2} /><Mensch x={100} y={5} hemd={P.petrol.licht} hose={P.blau.schatten} haar="kappe" last="korb" saat={5} />
      <g transform="translate(-120 6)"><Rohrlaster f={mische(P.petrol.licht, P.gruen.licht, 0.3)} saat={3} /></g>
    </g>
  )
}
const SCHEIN_ROT = mische(P.ocker.licht, P.terra.licht, 0.45)

/* ---------------- Passi: Umladestation mit Portalkran zur Erntezeit ---------------- */
export function Umladestation() {
  const g = stufen(mische(P.ocker.grund, P.terra.licht, 0.35)) // gelber Kran
  const bein = (x: number, v: number) => <g key={x}>{/* Bock aus zwei schrägen Stielen mit Verbänden */}
    <Li d={`M${x - 15} 0L${x - 4} -140M${x + 15} 0L${x + 4} -140`} f={g.grund} b={4.600} /><Li d={`M${x + 16.200} 0L${x + 5.200} -140M${x - 13.800} 0L${x - 2.800} -140`} f={g.kante} b={1.200} /><Li d={reihe(5, (i) => { const w = (t: number) => 15 - t * 11; const [a, c] = [i / 5, (i + 1) / 5]; return `M${z(x - w(a) * v)} ${z(-a * 140)}L${z(x + w(c) * v)} ${z(-c * 140)}M${z(x - w(c))} ${z(-c * 140)}H${z(x + w(c))}` }).join('')} f={g.schatten} b={2} />
    <Fl d={re(x - 20, -4, 40, 6)} f={BETON.grund} /><Fl d={re(x - 20, -4, 40, 1.400)} f={BETON.kante} /></g>
  return (
    <g>
      <g transform="translate(-140 0)"><Zuckerrohr b={92} saat={3} h={92} /></g><g transform="translate(-52 0)"><Zuckerrohr b={96} saat={6} h={104} /></g><g transform="translate(40 0)"><Zuckerrohr b={96} saat={11} h={98} /></g><g transform="translate(122 0)"><Zuckerrohr b={84} saat={9} h={106} /></g>
      <Boden l={-176} r={156} o={0.16} />
      {/* Kran: Böcke, Fachwerkträger, Laufkatze mit Führerhaus */}
      {bein(-92, 1)}{bein(92, -1)}
      <Fl d={re(-128, -158, 266, 4.600) + re(-128, -141, 266, 4.600)} f={g.grund} /><Fl d={re(-128, -158, 266, 1.300) + re(-128, -141, 266, 1.300)} f={g.kante} /><Fl d={re(-128, -154.600, 266, 1.200) + re(-128, -137.600, 266, 1.200)} f={g.tief} /><Li d={reihe(18, (i) => `M${-122 + i * 14} -154L${-115 + i * 14} -141L${-108 + i * 14} -154`).join('')} f={g.schatten} b={1.900} />
      <Fl d={fleck(-60, -139, 18, 4, 3) + fleck(70, -156, 20, 4, 5) + fleck(-98, -40, 5, 14, 7) + fleck(100, -60, 5, 16, 9)} f={ROST.licht} o={0.75} />
      <Band x={4} y={-183} t="SUGARCANE STATION" g={9} s={stufen(P.gruen.schatten)} b={132} /><Li d="M-46 -158v-12M54 -158v-12" f={EISEN.grund} b={2} />
      <g transform="translate(-22 0)">
        <Fl d={re(-14, -163, 28, 5)} f={EISEN.grund} /><circle cx="-9" cy="-158" r="2.600" fill={EISEN.licht} /><circle cx="9" cy="-158" r="2.600" fill={EISEN.licht} /><Fl d={re(-10, -137, 20, 5)} f={EISEN.grund} /><Li d="M-5 -133v24M5 -133v24" f={EISEN.schatten} b={1.100} /><Fl d={re(-8, -110, 16, 5)} f={P.rot.grund} /><Fl d={re(-8, -110, 16, 1.200)} f={P.rot.licht} />
        <Li d="M-6 -105L-26 -88M6 -105L26 -88M-3 -105L-12 -90M3 -105L12 -90" f={EISEN.grund} b={1.300} />
        {/* Rohrbündel an Ketten */}
        <Fl d="M-38 -90q38 -7 76 0l3 14q-41 9 -82 0z" f={HALME.schatten} /><Li d={halme(-40, -89, 82, 16, 40, 7, 26, 0.06)} f={HALME.licht} b={1.900} /><Li d={halme(-40, -87, 82, 14, 16, 12, 24, 0.08)} f={HALME.tief} b={1.400} /><Li d="M-41 -87l-7 2M-41 -82l-9 0M-40 -78l-6 3M40 -88l8 -2M41 -82l9 1M40 -77l7 3" f={HALME.licht} b={1.700} /><Fl d={re(-27, -93, 2.400, 18) + re(25, -93, 2.400, 18)} f={EISEN.grund} />
      </g>
      <Fl d={re(48, -136, 26, 26)} f={P.petrol.grund} /><Fl d={re(48, -136, 5, 26)} f={P.petrol.schatten} /><Fl d={re(55, -131, 16, 12)} f={N.glas} /><circle cx="63" cy="-122" r="3" fill={HAUT[1]} /><Fl d="M58.600 -119q0.400 -3.600 4.400 -3.600t4.400 3.600z" f={P.rot.licht} /><Fl d="M59.500 -124.200h7.600q-0.600 -3 -3.800 -3t-3.800 3z" f={P.ocker.licht} /><Fl d={re(46, -138, 30, 2.600)} f={P.petrol.licht} /><Li d="M52 -110v4h18v-4" f={EISEN.grund} b={1.200} />
      {/* Rohrberg, Leute mit Bündeln, Laster mit Gitterwänden */}
      <Rohrhaufen x={-84} y={3} b={122} h={50} saat={5} />
      {/* Schild der Waage hinter dem Laster: Links verdeckt es das Haltestellenschild, weiter rechts fehlt es am Handy */}
      <g transform="translate(124 2)"><Li d="M-17 0v-74M17 0v-74" f={HOLZ.grund} b={2.400} /><Li d="M-17.600 0v-74M16.400 0v-74" f={HOLZ.licht} b={0.8} /><Fl d={re(-26, -80, 52, 13)} f={W.licht} /><Fl d={re(-26, -80, 52, 1.200)} f={W.kante} /><Fl d={re(-26, -68.200, 52, 1.200)} f={W.schatten} /><Text x={0} y={-70.900} g={7} f={P.gruen.schatten} t="WEIGHING" /></g>
      <g transform="translate(96 6)"><Rohrlaster f={P.rot.schatten} k={P.blau.licht} gitter leer saat={4} /></g>
      <NurTag><Mensch x={62} y={-27} g={0.95} hemd={P.ocker.licht} hose={P.blau.schatten} haar="hut" pose="winkt" saat={2} /><Mensch x={90} y={-27} g={0.95} hemd={N.weiss} hose={P.petrol.schatten} haar="kappe" saat={4} /><Mensch x={-44} y={-40} g={0.95} hemd={P.petrol.licht} hose={P.holz.schatten} haar="hut" pose="winkt" saat={5} /><Rohrtraeger x={-68} y={12} f={P.rot.licht} saat={1} /><Rohrtraeger x={34} y={8} f={P.blau.licht} saat={2} spiegel /></NurTag>
      <NurNacht><Wachmann x={-104} y={6} /></NurNacht>
      {/* links: Carabaokarren wartet an der Waage unter dem Nipadach */}
      <g transform="translate(-146 4)"><Fl d={re(-34, -46, 3, 46) + re(26, -46, 3, 46)} f={HOLZ.grund} /><g transform="translate(-2 -44)"><Nipadach b={82} h={26} first={20} saat={5} wb={60} /></g></g>
      <g transform="translate(-160 6)"><Fl d="M-26 -31q24 -5 46 0l2 16h-50z" f={HALME.schatten} /><Li d={halme(-30, -31, 54, 15, 26, 4, 17, 0.08)} f={HALME.licht} b={1.700} /><Li d={halme(-28, -29, 50, 13, 10, 9, 15, 0.1)} f={HALME.tief} b={1.200} /><Fl d={re(-28, -15, 52, 3)} f={HOLZ.licht} /><Li d="M24 -13.500L46 -18" f={HOLZ.schatten} b={2} /><circle cx="-4" cy="-8.600" r="8.800" fill={HOLZ.schatten} /><circle cx="-4" cy="-8.600" r="6.300" fill={HOLZ.licht} /><Li d="M-4 -15v12.800M-10.400 -8.600h12.800M-8.400 -13l8.800 8.800M0.400 -13l-8.800 8.800" f={HOLZ.schatten} b={1.300} /></g>
      <g transform="translate(-122 6)"><Carabao /></g>
      <Fl d={reihe(22, (i) => `M${z(-70 + zufall(i) * 190)} ${z(6 + zufall(i + 40) * 8)}l${z(6 + zufall(i + 9) * 6)} ${z((zufall(i + 5) - 0.5) * 3)}l0.400 1l-7 0.600z`).join('')} f={HALME.licht} />
      <Li d="M92 -141v5" f={EISEN.grund} b={2} /><Nachtlampe x={92} y={-134} h={110} /><Nachtlampe x={-92} y={-134} h={120} />
      <Fl d={graeser(-172, -150, 6, 8, 2, 0.9) + graeser(142, 158, 5, 8, 4, 0.9)} f={LAUB.licht} />
    </g>
  )
}
/** Erntearbeiter mit einem Rohrbündel auf der Schulter */
const Rohrtraeger = ({ x, y, f, saat, spiegel }: { x: number; y: number; f: string; saat: number; spiegel?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${spiegel ? -1 : 1} 1)`}><Mensch hemd={f} hose={BAMBUS.tief} pose="geht" haar="hut" saat={saat} /><Fl d="M-22 -27l42 -5l1 5l-42 5z" f={HALME.schatten} /><Li d="M-23 -26.500l44 -5M-24 -24.500l45 -5M-22 -22.700l43 -5M-20 -21.600l40 -4.600" f={HALME.licht} b={1.300} /><Li d="M-10 -28.500l0.600 5.400M10 -31l0.600 5.400" f={P.rot.grund} b={1.200} /></g>
)
