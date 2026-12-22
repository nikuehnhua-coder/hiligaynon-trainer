// Verbindungs-Bausteine der Häuserzeile: alles, was zwei Nachbarn zu einer Zeile macht. Brandwand, Fuge mit Fallrohr,
// Eskinita (Gasse), Mauer mit Tor, Anbau, Wellblech-Brücke, gemeinsames Vordach, Arkadengang, Eckfassade.
// Koordinaten: Fuß der Häuser y = 0. Seitenflächen laufen leicht schräg nach hinten (Fluchtung `FLUCHT`).
import { mische, N, P, ton } from '../farben'
import {
  Balken, BETON, BLECH, bogenfeld, EISEN, Fahnen, Fl, fleck, HOLZ, INNEN, INNEN_W, LAMPE, Laibung, Lamellen, Li, re, reihe, rippen, SCHEIN, Spiegel,
  Steine, stufen, Topf, Vorhang, Wurf, z, zufall, zwickel, type Stufen,
} from '../bauten/teile'
import { Text } from '../bauten/teile'
import { BLOCK, CREME, ROST } from './fassade'
import { Regal, Schild } from './laeden'
import { Banane, Busch, graeser, Hund, Krone, LAUB, LAUB_WARM, Mensch } from './natur'

/** So stark fallen Oberkanten von Seitenwänden nach hinten ab */
const FLUCHT = 0.42

/**
 * Sichtbare Brandwand des höheren Hauses über dem Dach des niedrigeren Nachbarn. x = Hauskante, `seite` = auf
 * welcher Seite des höheren Hauses sie liegt, h = Oberkante (positiv), tief = Oberkante des Nachbarn.
 */
export function Brandwand({ x, seite, h, tief, b = 20, art, saat, alt, putz }: { x: number; seite: 'links' | 'rechts'; h: number; tief: number; b?: number; art: 'block' | 'werbung' | 'fenster' | 'putz'; saat: number; alt: boolean; putz?: Stufen }) {
  const v = seite === 'rechts' ? 1 : -1
  // rechts trifft die Sonne die Wand, links liegt sie im Schatten
  const roh = art === 'block' || art === 'fenster' ? BLOCK : (putz ?? stufen(ton(P.creme.schatten, 0.02, 0.8)))
  const s = seite === 'rechts' ? stufen(ton(roh.grund, 0.03, 0.95)) : stufen(ton(roh.grund, -0.1, 1.05))
  const X = (u: number) => z(x + v * u)
  const oben = (u: number) => -h + u * FLUCHT
  const y0 = Math.min(0, -tief + 14) // reicht hinter das Dach des Nachbarn
  const hoch = h - tief
  const id = `bw-${Math.round(x * 10)}-${saat}`
  return (
    <g>
      <clipPath id={id}>
        <path d={`M${X(0)} ${oben(0)}L${X(b)} ${z(oben(b))}V${y0}H${X(0)}z`} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <Fl d={re(Math.min(x, x + v * b), -h, b, y0 + h)} f={s.grund} />
        {(art === 'block' || art === 'fenster') && (
          <Steine felder={[[Math.min(x, x + v * b), -h, b, hoch * 0.55], [Math.min(x, x + v * b), -tief - hoch * 0.35, b, hoch * 0.35 + 10]]} saat={saat} s={s} bs={5.2} hs={2.7} dichte={0.85} fuge={0.45} />
        )}
        {art === 'werbung' && (
          <>
            {/* handgemalte, verblasste Reklame, halb hinter dem Nachbardach verschwunden */}
            <Fl d={`M${X(2.4)} ${z(oben(2.4) + 4)}L${X(b - 2)} ${z(oben(b - 2) + 4)}V${z(-tief + 6)}H${X(2.4)}z`} f={mische(P.blau.licht, s.grund, 0.42)} />
            <Fl d={`M${X(2.4)} ${z(oben(2.4) + 4)}L${X(b - 2)} ${z(oben(b - 2) + 4)}v2.6L${X(2.4)} ${z(oben(2.4) + 6.6)}z`} f={mische(P.rot.licht, s.grund, 0.38)} />
            <circle cx={X(b / 2)} cy={z(oben(b / 2) + hoch * 0.56)} r={Math.min(6, hoch * 0.24)} fill={mische(P.ocker.licht, s.grund, 0.25)} />
            <Fl d={reihe(3, (i) => `M${X(b / 2 - 3 + i * 2.2)} ${z(oben(b / 2) + hoch * 0.56 + 2.4)}v-4.6h1.2v4.6z`).join('')} f={mische(P.rot.grund, s.grund, 0.35)} />
            <Fl d={fleck(x + v * b * 0.72, oben(b) + hoch * 0.4, 7, 9, saat) + fleck(x + v * b * 0.24, -tief - 3, 8, 8, saat + 4)} f={s.grund} />
          </>
        )}
        {art !== 'werbung' && <Fl d={fleck(x + v * b * 0.55, -tief - hoch * 0.42, b * 0.75, hoch * 0.34, saat)} f={ton(s.grund, seite === 'rechts' ? 0.05 : 0.04, 0.7)} />}
        {art === 'fenster' && (
          <>
            <Fl d={re(x + v * b * 0.5 - 3.4, -tief - hoch * 0.55, 6.8, 9)} f={s.dunkel} />
            <Lamellen x={x + v * b * 0.5 - 2.6} y={-tief - hoch * 0.55 + 1} b={5.4} h={7.4} n={4} auf={0.4} />
            <Fl d={re(x + v * b * 0.5 - 4, -tief - hoch * 0.55 + 9, 8, 1)} f={s.kante} />
          </>
        )}
        {alt && <Fahnen l={[[x + v * b * 0.3, -h + 5, 5, hoch * 0.6], [x + v * b * 0.72, -h + 8, 4, hoch * 0.7]]} auf={s.grund} o={0.4} />}
        {/* alte Giebellinie des Vorgängerhauses */}
        <Fl d={`M${X(0)} ${z(-tief - hoch * 0.3)}L${X(b)} ${z(-tief - hoch * 0.05)}v1.1L${X(0)} ${z(-tief - hoch * 0.3 + 1.4)}z`} f={s.tief} o={0.55} />
      </g>
      {/* Mauerkrone und Kante zum Haus */}
      <Fl d={`M${X(-0.4)} ${z(oben(0) - 1.4)}L${X(b + 0.6)} ${z(oben(b) - 1.4)}v1.8L${X(-0.4)} ${z(oben(0) + 0.6)}z`} f={BETON.kante} />
      <Fl d={`M${X(-0.4)} ${z(oben(0) + 0.4)}L${X(b)} ${z(oben(b) + 0.4)}v0.9L${X(-0.4)} ${z(oben(0) + 1.5)}z`} f={s.tief} />
    </g>
  )
}

/** Naht zwischen zwei Häusern: dunkle Fuge, Fallrohr oder Kabelbündel. h = Höhe der niedrigeren Wand */
export function Naht({ x, h, art, auf }: { x: number; h: number; art: 'rohr' | 'kabel' | 'fuge'; auf: string }) {
  return (
    <g>
      <Fl d={re(x - 0.45, -h, 0.9, h)} f={ton(auf, -0.26, 1.05)} />
      {art === 'rohr' && (
        <>
          <Fl d={re(x - 2.6, -h + 2, 1.4, h - 6)} f={ton(auf, -0.2)} o={0.5} />
          <Fl d={re(x - 1, -h + 2, 2.2, h - 5) + `M${z(x - 1)} -3h2.2l1.6 2.6h-2.2z`} f={BLECH.grund} />
          <Fl d={re(x - 1, -h + 2, 0.6, h - 5)} f={BLECH.schatten} />
          <Fl d={reihe(Math.floor(h / 18), (i) => re(x - 1.6, -h + 12 + i * 18, 3.4, 1)).join('')} f={BLECH.kante} />
          <Fl d={`M${z(x - 2.4)} ${-h}h5l-1.2 3h-2.6z`} f={BLECH.licht} />
        </>
      )}
      {art === 'kabel' && (
        <>
          <Li d={`M${z(x - 0.8)} ${-h + 4}q1.6 ${h * 0.3} 0 ${h * 0.5}M${z(x + 0.4)} ${-h + 4}q-1 ${h * 0.25} 0.6 ${h * 0.5}M${z(x + 1.2)} ${-h + 10}q1 ${h * 0.2} -0.8 ${h * 0.4}`} f={EISEN.grund} b={0.55} />
          <Balken x={x - 2.4} y={-h * 0.44} b={5} h={6.4} t={2} s={BLECH} auf={auf} />
          <circle cx={x} cy={-h * 0.44 + 2.6} r="1.4" fill={N.weiss} />
        </>
      )}
    </g>
  )
}

/** Eskinita: schmale Gasse mit Tiefe. Beide Wände fluchten, hinten Licht, dazwischen Kabel, Wäsche, ein Bewohner. */
export function Gasse({ b, h, l, r, saat }: { b: number; h: number; l: Stufen; r: Stufen; saat: number }) {
  const [x0, x1] = [-b / 2, b / 2]
  const e = b * 0.3 // Breite des Endes
  const [a, c] = [x0 + b * 0.36, x0 + b * 0.36 + e]
  const eh = 32 // Höhe der fernen Öffnung
  const by = -8 // Boden hinten
  return (
    <g>
      <Fl d={re(x0, -h, b, h)} f={ton(P.blau.licht, 0.12, 0.6)} />
      {/* fernes Ende: Licht, Haus, Grün */}
      <Fl d={re(a - 1, -h, e + 2, h + by)} f={ton(P.petrol.licht, 0.12, 0.6)} />
      <Fl d={re(a - 1, by - eh, e + 2, eh)} f={ton(P.ocker.licht, 0.06, 0.6)} />
      <Fl d={re(a + e * 0.3, by - 14, e * 0.42, 14)} f={HOLZ.schatten} />
      <Fl d={re(a + e * 0.2, by - 25, e * 0.55, 7)} f={INNEN_W} />
      <Fl d={`M${z(a - 1)} ${by - eh}h${z(e + 2)}v-3l${z(-e / 2)} -4l${z(-e / 2 - 2)} 4z`} f={ROST} />
      {/* rechte Seitenwand im Schatten, linke Seitenwand bekommt Streiflicht */}
      <Fl d={`M${x0} ${-h}L${z(a)} ${z(-h * 0.8)}V${by}L${x0} 0z`} f={l.schatten} />
      <Fl d={`M${x0} ${-h}L${z(a)} ${z(-h * 0.8)}v${z(h * 0.24)}L${x0} ${z(-h * 0.6)}z`} f={l.grund} />
      <Fl d={`M${x1} ${-h}L${z(c)} ${z(-h * 0.8)}V${by}L${x1} 0z`} f={r.dunkel} />
      <Fl d={`M${x1} ${-h}L${z(c)} ${z(-h * 0.8)}v3L${x1} ${z(-h + 3.6)}z`} f={r.tief} />
      {/* Boden mit Rinne */}
      <Fl d={`M${x0} 0L${z(a)} ${by}h${z(e)}L${x1} 0z`} f={ton(BETON.schatten, -0.06)} />
      <Fl d={`M${z(x0 + b * 0.5)} 0L${z(a + e * 0.5)} ${by}h0.6L${z(x0 + b * 0.62)} 0z`} f={BETON.dunkel} />
      <Fl d={`M${x0} 0L${z(a)} ${by}h${z(e * 0.4)}L${z(x0 + b * 0.24)} 0z`} f={BETON.schatten} />
      {/* Fenster, Tür und Töpfe an der linken Wand */}
      <Fl d={`M${z(x0 + b * 0.1)} -26L${z(x0 + b * 0.24)} -26.6V-6.4L${z(x0 + b * 0.1)} -2z`} f={INNEN_W} />
      <Fl d={`M${z(x0 + b * 0.1)} -${z(h * 0.62)}l${z(b * 0.12)} 1.4v9l${z(-b * 0.12)} 0.8z`} f={INNEN} />
      {b > 11 && <Topf x={x0 + b * 0.28} y={-2.4} g={0.8} saat={saat} />}
      {/* Wäsche und Kabel quer */}
      <Li d={`M${x0} ${z(-h * 0.66)}Q0 ${z(-h * 0.6)} ${x1} ${z(-h * 0.68)}M${x0} ${z(-h * 0.88)}Q0 ${z(-h * 0.8)} ${x1} ${z(-h * 0.84)}M${x0} ${z(-h * 0.8)}Q0 ${z(-h * 0.75)} ${x1} ${z(-h * 0.86)}`} f={EISEN.grund} b={0.45} />
      {[P.rot.licht, N.weiss, P.blau.licht].map((f, i) => {
        const x = x0 + b * (0.16 + i * 0.26)
        const y = -h * 0.63 + (i === 1 ? 1 : 0)
        return (
          <g key={i}>
            <Fl d={`M${z(x)} ${z(y)}h${z(b * 0.18)}l0.3 7.4h${z(-b * 0.2)}z`} f={ton(f, -0.05)} />
            <Fl d={`M${z(x)} ${z(y)}h${z(b * 0.06)}v7.4h${z(-b * 0.08)}z`} f={ton(f, -0.13)} />
          </g>
        )
      })}
      <circle cx={x0 + b * 0.32} cy={-30} r="3.4" fill={SCHEIN} opacity="0.4" />
      <circle cx={x0 + b * 0.32} cy={-30} r="0.9" fill={LAMPE} />
      <Mensch x={a + e * 0.5} y={by + 2.4} hemd={P.rot.licht} hose={P.blau.schatten} g={0.66} saat={saat} pose="geht" />
      <Fl d={re(x0, -h, 1.2, h)} f={l.tief} />
    </g>
  )
}

/** Kleines Grundstück hinter Mauer mit Tor: Baum, Banane oder Bougainvillea ragt darüber */
export function MauerMitTor({ b, saat, w = CREME, tor = stufen(P.petrol.grund), alt, h = 25 }: { b: number; saat: number; w?: Stufen; tor?: Stufen; alt: boolean; h?: number }) {
  const tb = Math.min(20, b * 0.44)
  const tx = saat % 2 ? b / 2 - tb - 5 : -b / 2 + 5
  const [ml, mr] = saat % 2 ? [-b / 2, tx - 3] : [tx + tb + 3, b / 2]
  const M = ml < tx ? [[ml, tx - 3 - ml], [tx + tb + 3, b / 2 - tx - tb - 3]] : [[-b / 2, tx - 3 + b / 2], [ml, mr - ml]]
  return (
    <g>
      {/* Garten dahinter */}
      <Fl d={re(-b / 2, -h - 6, b, h + 6)} f={LAUB.dunkel} />
      <g transform={`translate(${z(ml + (mr - ml) * 0.5)} -6)`}>
        <Banane h={58} saat={saat} />
      </g>
      <Krone saat={saat} s={saat % 3 ? LAUB : LAUB_WARM} ballen={[[-b * 0.26, -h - 9, b * 0.26, 9], [b * 0.28, -h - 7, b * 0.24, 8]]} />
      {M.filter(([, m]) => m > 1).map(([x, m]) => (
        <g key={x}>
          <Fl d={re(x, -h, m, h)} f={w.grund} />
          <Fl d={re(x, -h, 0.9, h) + re(x, -4, m, 4)} f={w.schatten} />
          {alt && m > 10 && <Steine felder={[[x + 2, -9, m * 0.5, 7]]} saat={saat} s={BLOCK} bs={4.6} hs={2.4} dichte={0.7} />}
          {m > 14 && (
            <Fl d={reihe(Math.floor((m - 6) / 5), (i) => `M${z(x + 4 + i * 5)} ${-h + 8}l2 -2.4l2 2.4l-2 2.4z`).join('')} f={w.tief} />
          )}
          <Balken x={x - 0.4} y={-h - 1.6} b={m + 0.8} h={2} t={1.4} s={w} auf={w.grund} />
          {alt && m > 10 && <Fahnen l={[[x + m * 0.3, -h + 1, 4, 9], [x + m * 0.7, -h + 1, 3, 12]]} auf={w.grund} />}
        </g>
      ))}
      {/* Tor */}
      <Fl d={re(tx, -h - 1, tb, h + 1)} f={INNEN} />
      <Fl d={re(tx + 0.6, -h - 1, tb - 1.2, h - 1)} f={tor.schatten} />
      <Fl d={re(tx + 0.6, -h * 0.62, tb / 2 - 1, h * 0.55) + re(tx + tb / 2 + 0.4, -h * 0.62, tb / 2 - 1, h * 0.55)} f={tor.grund} />
      <Li d={reihe(Math.floor(tb / 2), (i) => `M${z(tx + 1.4 + i * 2)} ${z(-h * 0.64)}V${z(-h - 2.4 - Math.sin((Math.PI * i) / (tb / 2)) * 3)}`).join('') + `M${tx} ${z(-h * 0.66)}h${tb}M${tx} ${z(-h * 0.9)}h${tb}`} f={tor.licht} b={0.7} />
      <Li d={`M${z(tx + 2)} ${z(-h * 0.56)}l${z(tb / 2 - 4)} ${z(h * 0.42)}M${z(tx + tb / 2 - 2)} ${z(-h * 0.56)}l${z(-tb / 2 + 4)} ${z(h * 0.42)}M${z(tx + tb / 2 + 2)} ${z(-h * 0.56)}l${z(tb / 2 - 4)} ${z(h * 0.42)}M${z(tx + tb - 2)} ${z(-h * 0.56)}l${z(-tb / 2 + 4)} ${z(h * 0.42)}`} f={tor.kante} b={0.55} />
      {[tx - 4, tx + tb].map((x) => (
        <g key={x}>
          <Fl d={re(x, -h - 6, 4, h + 6)} f={w.licht} />
          <Fl d={re(x, -h - 6, 1.1, h + 6)} f={w.schatten} />
          <Fl d={re(x - 0.8, -h - 7.2, 5.6, 1.6)} f={w.kante} />
          <circle cx={x + 2} cy={-h - 9} r="1.9" fill={w.grund} />
        </g>
      ))}
      <Krone saat={saat + 5} s={LAUB} lappen={3.4} ballen={[[z(ml + (mr - ml) * 0.72), -h - 1, 8, 5]]} />
      <Fl d={reihe(14, (i) => { const [x, y] = [ml + (mr - ml) * 0.72 + (zufall(saat + i) - 0.5) * 15, -h - 1 + (zufall(saat + i * 3) - 0.4) * 9]; return `M${z(x - 1)} ${z(y)}a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z` }).join('')} f={P.rot.licht} />
      <Fl d={graeser(-b / 2 + 1, b / 2 - 1, 0, 3.6, saat, 0.5)} f={LAUB.grund} />
    </g>
  )
}

/** Schmaler Laden zwischen zwei Häusern: Wellblech, Holz, ein Verkaufsfenster */
export function Anbau({ b, saat, alt, name, a = stufen(P.rot.grund) }: { b: number; saat: number; alt: boolean; name?: string; a?: Stufen }) {
  const h = 32
  const D = stufen(ton(ROST, 0.03, 0.9))
  return (
    <g>
      {/* dahinter: dunkler Zwischenraum mit Rohren und einem Stück Himmel */}
      <Fl d={re(-b / 2, -58, b, 58)} f={BLOCK.dunkel} />
      <Steine felder={[[-b / 2, -56, b, 22]]} saat={saat} s={stufen(BLOCK.tief)} bs={5} hs={2.7} dichte={0.7} fuge={0.4} />
      <Fl d={re(-b / 2 + 3, -58, 1.6, 26) + re(-b / 2 + 6, -58, 1, 26)} f={BLECH.schatten} />
      <Topf x={b * 0.2} y={-37} g={1} art="haengend" saat={saat} />
      {/* Bude */}
      <Fl d={re(-b / 2, -h, b, h)} f={a.grund} />
      <Fl d={reihe(Math.floor(b / 3), (i) => re(-b / 2 + 2.6 + i * 3, -h, 0.5, h)).join('')} f={a.schatten} />
      <Fl d={re(-b / 2 + 2.4, -h + 6, b - 4.8, 13)} f={INNEN_W} />
      <Fl d={re(-b / 2 + 2.4, -h + 9, b - 4.8, 10)} f={SCHEIN} o={0.45} />
      <Regal x={-b / 2 + 3} y={-h + 13} b={b - 6} saat={saat} hoch={3.6} />
      <Mensch x={b * 0.08} y={0} hemd={P.gruen.licht} hose={HOLZ.schatten} saat={saat} haar="lang" />
      <Fl d={re(-b / 2 + 1, -13, b - 2, 13)} f={a.grund} />
      <Fl d={reihe(Math.floor(b / 3), (i) => re(-b / 2 + 2.6 + i * 3, -11, 0.5, 11)).join('') + re(-b / 2, -2, b, 2)} f={a.schatten} />
      <Balken x={-b / 2 + 0.6} y={-14} b={b - 1.2} h={2} t={3} s={HOLZ} auf={a.grund} />
      <Fl d={reihe(4, (i) => re(-b / 2 + 4 + i * 2.2, -19.4, 1.6, 5.4)).join('')} f={[P.petrol.licht, P.ocker.licht][saat % 2]} />
      {/* Dach schräg, stützt sich auf beide Nachbarn */}
      <Wurf d={re(-b / 2, -h + 2, b, 7)} auf={a.grund} />
      <path d={`M${-b / 2 - 1.6} ${-h - 8}H${b / 2 + 1.6}L${b / 2 + 2.6} ${-h + 2.4}H${-b / 2 - 2.6}z`} fill={D.grund} />
      <Fl d={rippen(-b / 2 - 2, b / 2 + 1.6, -h - 8, -h + 2.4, 3, 1, 0.05)} f={D.schatten} />
      <Fl d={re(-b / 2 - 2.6, -h + 1.8, b + 5.2, 1.4)} f={D.tief} />
      <Fl d={re(-b / 2 - 1.6, -h - 8.6, b + 3.2, 1)} f={D.kante} />
      {alt && <Fl d={`M${z(-b * 0.1)} ${-h - 7}h${z(b * 0.32)}l0.8 6.4h${z(-b * 0.34)}z`} f={BLECH.grund} />}
      <circle cx={b * 0.3} cy={-h - 5} r="2" fill={EISEN.grund} />
      {name && <Schild x={-b / 2 + 1.6} y={-h + 1.6} b={b - 3.2} h={6} name={name} f={a.schatten} auf={a.grund} />}
    </g>
  )
}

/** Wellblechdach, das zwei Häuser über einer Lücke verbindet; darunter Werkbank, Dreirad, Hund */
export function Blechbruecke({ b, saat, alt }: { b: number; saat: number; alt: boolean }) {
  const s = stufen(ton(P.petrol.licht, -0.02, 0.7))
  const y = -42
  return (
    <g>
      <Fl d={re(-b / 2, -52, b, 52)} f={BLOCK.tief} />
      <Steine felder={[[-b / 2, -34, b, 24]]} saat={saat} s={stufen(BLOCK.tief)} bs={5.2} hs={2.8} dichte={0.85} fuge={0.4} />
      <Fl d={re(-b / 2, -40, b, 12)} f={BLOCK.dunkel} o={0.55} />
      {/* Tür nach hinten mit Vorhang, Reifen, Werkbank */}
      <Fl d={re(-b * 0.36, -28, 11, 28)} f={INNEN_W} />
      <Vorhang x={-b * 0.36} y={-28} b={7} h={24} f={P.rot.licht} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <ellipse cx={b / 2 - 6.4} cy={-1.8 - i * 3.2} rx="5.2" ry="2.1" fill={EISEN.tief} />
          <ellipse cx={b / 2 - 6.4} cy={-2.4 - i * 3.2} rx="4.8" ry="1.6" fill={EISEN.grund} />
          <ellipse cx={b / 2 - 6.4} cy={-2.4 - i * 3.2} rx="2" ry="0.7" fill={EISEN.tief} />
        </g>
      ))}
      <Fl d={re(-b * 0.04, -10, b * 0.28, 1.6) + re(-b * 0.02, -8.4, 1.4, 8.4) + re(b * 0.21, -8.4, 1.4, 8.4)} f={HOLZ.licht} />
      <Fl d={re(0, -13.4, 4, 3.4)} f={P.rot.grund} />
      <Fl d={re(b * 0.12, -12.4, 6, 2.4)} f={BLECH.licht} />
      <Mensch x={b * 0.03} y={0} hemd={P.blau.licht} hose={P.holz.grund} haar="kappe" saat={saat} />
      {/* Dach: Pfetten, Blech mit Rippen, Flicken, Schatten auf der Rückwand */}
      <Fl d={reihe(4, (i) => re(-b / 2 + 3 + (i * (b - 8)) / 3, y + 3, 1.6, 6)).join('')} f={HOLZ.schatten} />
      <path d={`M${-b / 2 - 3} ${y - 9}H${b / 2 + 3}L${b / 2 + 4} ${y + 3}H${-b / 2 - 4}z`} fill={s.grund} />
      <Fl d={rippen(-b / 2 - 3, b / 2 + 3, y - 9, y + 3, 3.2, 1, 0.04)} f={s.schatten} />
      <Fl d={rippen(-b / 2 - 1.8, b / 2 + 3, y - 9, y + 3, 3.2, 0.5, 0.04)} f={s.licht} />
      {alt && <Fl d={`M${z(b * 0.08)} ${y - 7}h${z(b * 0.24)}l0.6 9h${z(-b * 0.25)}z`} f={ton(ROST, 0.05)} />}
      <Fl d={re(-b / 2 - 4, y + 2.4, b + 8, 1.5)} f={s.tief} />
      <Fl d={re(-b / 2 - 3, y - 9.8, b + 6, 1.2)} f={s.kante} />
      <Fl d={re(-b * 0.2, y - 13, 5, 3.4) + re(b * 0.26, y - 12.4, 4, 2.8)} f={BLOCK.grund} />
    </g>
  )
}

/** Gemeinsames Vordach über mehrere Häuser: Betonplatte mit Zugstangen oder Blech auf Pfosten; Schilder hängen daran. */
export function Vordach({ b, art, schilder, saat, auf, alt }: { b: number; art: 'beton' | 'blech'; schilder: { x: number; b: number; name: string; f: string }[]; saat: number; auf: string; alt: boolean }) {
  const y = -40
  const s = stufen(saat % 2 ? P.petrol.licht : ton(ROST, 0.04, 0.95))
  return (
    <g>
      <Wurf d={re(-b / 2, y + 3, b, 8.6)} auf={auf} o={0.46} />
      {art === 'beton' ? (
        <>
          <Li d={reihe(Math.floor(b / 34), (i) => `M${z(-b / 2 + 14 + i * 34)} ${y - 14}l${2} 14`).join('')} f={EISEN.licht} b={0.7} />
          <Fl d={re(-b / 2 - 1.4, y - 1.6, b + 2.8, 5)} f={BETON.licht} />
          <Fl d={re(-b / 2 - 1.4, y - 1.6, b + 2.8, 0.9)} f={BETON.kante} />
          <Fl d={re(-b / 2 - 1.4, y + 2.6, b + 2.8, 1)} f={BETON.tief} />
          {alt && <Fahnen l={reihe(Math.floor(b / 26), (i) => [-b / 2 + 8 + i * 26, y - 0.6, 3, 3.4])} auf={BETON.grund} o={0.5} />}
        </>
      ) : (
        <>
          <path d={`M${-b / 2} ${y - 8}H${b / 2}L${b / 2 + 2} ${y + 3}H${-b / 2 - 2}z`} fill={s.grund} />
          <Fl d={rippen(-b / 2 - 1, b / 2 + 1, y - 8, y + 3, 3.2, 1, 0.03)} f={s.schatten} />
          <Fl d={rippen(-b / 2 + 0.2, b / 2 + 1, y - 8, y + 3, 3.2, 0.5, 0.03)} f={s.licht} />
          {alt && <Fl d={`M${z(-b * 0.18)} ${y - 7}h13l0.4 9h-13.6z`} f={ton(ROST, 0.08)} />}
          <Fl d={re(-b / 2 - 2, y + 2.4, b + 4, 1.4)} f={s.tief} />
          <Fl d={re(-b / 2, y - 8.6, b, 1)} f={s.kante} />
        </>
      )}
      {/* Pfosten am Gehwegrand */}
      {reihe(Math.max(2, Math.round(b / 46) + 1), (i) => {
        const x = -b / 2 + 2 + (i * (b - 6)) / Math.max(1, Math.round(b / 46))
        return (
          <g key={i}>
            <Fl d={re(x, y + 3, 2, 41.6 + y + 36)} f={EISEN.licht} />
            <Fl d={re(x + 1.4, y + 3, 0.6, 38.6)} f={BLECH.licht} />
            <Fl d={re(x - 1, 0.2, 4, 1.6)} f={BETON.schatten} />
          </g>
        )
      })}
      {schilder.map((d) => (
        <Schild key={d.x} x={d.x - d.b / 2} y={y + 1} b={d.b} h={7.6} name={d.name} f={d.f} auf={auf} t={0} />
      ))}
    </g>
  )
}

/**
 * Arkadengang wie an der Calle Real: Pfeiler tragen die Obergeschosse, dahinter liegt der schattige Gehweg mit den
 * Läden. Ersetzt die Erdgeschosse mehrerer Häuser. `felder` = Breiten der Bögen mit Laden dahinter.
 */
export interface ArkadenFeld {
  b: number
  laden: 'stoff' | 'buecher' | 'uhren' | 'zu' | 'durchgang' | 'kaffee'
}
export function Arkade({ felder, s, bogen, saat, alt }: { felder: ArkadenFeld[]; s: Stufen; bogen: boolean; saat: number; alt: boolean }) {
  const b = felder.reduce((n, f) => n + f.b, 0)
  const H = 41
  const innen = stufen(ton(s.schatten, -0.07))
  const xs = felder.map((_, i) => -b / 2 + felder.slice(0, i).reduce((n, g) => n + g.b, 0))
  return (
    <g>
      {/* Rückwand im Schatten, Boden des Gangs */}
      <Fl d={re(-b / 2, -H, b, H)} f={innen.grund} />
      <Fl d={re(-b / 2, -H, b, 9)} f={innen.dunkel} />
      <Fl d={re(-b / 2, -4.6, b, 4.6)} f={ton(BETON.schatten, -0.08)} />
      <Fl d={reihe(Math.floor(b / 7), (i) => `M${z(-b / 2 + 4 + i * 7)} -4.6l-2 4.6h0.7l2 -4.6z`).join('')} f={BETON.tief} />
      {felder.map((f, i) => {
        const x = xs[i] + 6
        const lb = f.b - 9
        const q = saat + i * 7
        return (
          <g key={i}>
            <Laibung x={x} y={-30} b={lb} h={25.4} t={1.4} s={innen} />
            {f.laden === 'zu' ? (
              <>
                <Fl d={re(x + 1.4, -28.6, lb - 1.4, 24)} f={BLECH.tief} />
                <Fl d={reihe(9, (k) => re(x + 1.4, -27.4 + k * 2.5, lb - 1.4, 0.7)).join('')} f={BLECH.schatten} />
              </>
            ) : f.laden === 'durchgang' ? (
              <>
                <Fl d={re(x + 1.4, -28.6, lb - 1.4, 24)} f={ton(P.gruen.licht, 0.08, 0.8)} />
                <Krone saat={q} s={LAUB_WARM} lappen={3} ballen={[[x + lb * 0.6, -14, lb * 0.34, 7]]} />
                <Fl d={`M${z(x + 1.4)} -28.6l${z(lb * 0.2)} 4V-7l${z(-lb * 0.2)} 2.4z`} f={innen.tief} />
                <Li d={reihe(Math.floor(lb / 2.4), (k) => `M${z(x + 2.4 + k * 2.4)} -28.6V-4.6`).join('')} f={EISEN.grund} b={0.5} />
              </>
            ) : (
              <>
                <Fl d={re(x + 1.4, -28.6, lb - 1.4, 24)} f={INNEN_W} />
                <Fl d={re(x + 1.4, -23, lb - 1.4, 18.4)} f={SCHEIN} o={0.6} />
                <Regal x={x + 1.6} y={-19} b={lb - 2} saat={q} hoch={f.laden === 'stoff' ? 5 : 3.8} />
                <Regal x={x + 1.6} y={-12.4} b={lb - 2} saat={q + 3} hoch={4.4} />
                {f.laden === 'uhren' && <Fl d={reihe(3, (k) => { const c = x + lb * (0.24 + k * 0.26); return `M${z(c - 2)} -25a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z` }).join('')} f={N.weiss} />}
                {f.laden === 'kaffee' && (
                  <>
                    <Fl d={re(x + lb * 0.3, -11, 8, 1) + re(x + lb * 0.3 + 3.4, -10, 1.2, 6)} f={HOLZ.kante} />
                    <Fl d={re(x + lb * 0.3 + 1, -13, 1.8, 2) + re(x + lb * 0.3 + 5, -13, 1.8, 2)} f={N.weiss} />
                  </>
                )}
                <Spiegel x={x + 1.4} y={-28.6} b={lb - 1.4} h={24} o={0.14} />
              </>
            )}
            {/* Lampe unter der Decke des Gangs */}
            <circle cx={x + lb / 2} cy="-32" r="3.6" fill={SCHEIN} opacity="0.5" />
            <Fl d={re(x + lb / 2 - 0.2, -37, 0.4, 4) + `M${z(x + lb / 2 - 1.8)} -31.6a1.8 1.8 0 0 1 3.6 0z`} f={LAMPE} />
          </g>
        )
      })}
      {/* Leute im Schatten */}
      <Mensch x={-b * 0.24} y={-1.4} hemd={P.ocker.licht} hose={P.blau.schatten} pose="geht" saat={saat} />
      {b > 90 && <Mensch x={b * 0.27} y={-1.4} hemd={P.rot.licht} hose={P.petrol.schatten} haar="lang" pose="geht" spiegel saat={saat + 1} last="tasche" />}
      <Fl d={re(-b / 2, -30, b, 30)} f={innen.dunkel} o={0.16} />
      {/* Pfeiler und Bögen */}
      {felder.map((f, i) => {
        const st = bogen ? Math.min(8, f.b * 0.24) : 0.01
        const x = xs[i] + 4.4
        const lb = f.b - 5.8
        return (
          <g key={i}>
            <Fl d={bogen ? zwickel(x - 0.2, -35, lb + 0.4, st) : ''} f={s.grund} />
            <Fl d={bogen ? `M${z(x)} ${z(-35 + st)}A${z((lb * lb) / 8 / st + st / 2)} ${z((lb * lb) / 8 / st + st / 2)} 0 0 1 ${z(x + lb)} ${z(-35 + st)}v1.8A${z((lb * lb) / 8 / st + st / 2)} ${z((lb * lb) / 8 / st + st / 2)} 0 0 0 ${z(x)} ${z(-35 + st + 1.8)}z` : re(x, -35, lb, 1.6)} f={s.tief} />
            {bogen && <Fl d={`M${z(x + lb / 2 - 1.8)} -37h3.6l-0.8 4h-2z`} f={s.kante} />}
          </g>
        )
      })}
      {[...xs, b / 2 - 4.6].map((x, i) => {
        const px = i === 0 ? -b / 2 : x - (i === xs.length ? 0 : 1.4)
        const pb = i === 0 ? 4.4 : i === xs.length ? 4.6 : 5.8
        return (
          <g key={i}>
            <Fl d={re(px - 2.4, -35, 2.4, 31)} f={innen.dunkel} o={i ? 0.5 : 0} />
            <Fl d={re(px, -36, pb, 36)} f={s.grund} />
            <Fl d={re(px, -36, 1.2, 36) + reihe(5, (k) => re(px, -30 + k * 5, pb, 0.5)).join('')} f={s.schatten} />
            <Fl d={re(px + pb - 0.9, -36, 0.9, 36)} f={s.kante} />
            <Fl d={re(px - 0.7, -30, pb + 1.4, 1.6) + re(px - 0.7, -4.4, pb + 1.4, 4.4)} f={ton(s.grund, 0.03)} />
            <Fl d={re(px - 0.7, -28.4, pb + 1.4, 0.7) + re(px - 0.7, -0.9, pb + 1.4, 0.9)} f={s.tief} />
          </g>
        )
      })}
      <Fl d={re(-b / 2, -H, b, 6)} f={s.grund} />
      <Balken x={-b / 2} y={-H - 1} b={b} h={2.6} t={2} s={CREME} auf={s.grund} />
      <Fl d={re(-b / 2, -35.6, b, 0.7)} f={s.schatten} />
      {alt && <Fahnen l={felder.map((_, i) => [xs[i] + 0.6, -27, 2.6, 12])} auf={s.grund} />}
    </g>
  )
}

/** Seitenfassade am Ende einer Zeile: läuft schräg nach hinten, mit Fenstern und Seiteneingang. */
export function Eckfassade({ x, seite, h, b = 26, w, a, stock, saat, alt, name }: { x: number; seite: 'links' | 'rechts'; h: number; b?: number; w: Stufen; a: Stufen; stock: number; saat: number; alt: boolean; name?: string }) {
  const v = seite === 'rechts' ? 1 : -1
  const s = seite === 'rechts' ? stufen(ton(w.grund, 0.055, 0.92)) : stufen(ton(w.grund, -0.11, 1.06))
  // Punkt auf der Seitenwand: u 0…1 nach hinten, y Höhe über dem Boden
  const p = (u: number, y: number) => `${z(x + v * b * u)} ${z(-y * (1 - 0.14 * u) - 5 * u)}`
  const feld = (u0: number, u1: number, y0: number, y1: number) => `M${p(u0, y0)}L${p(u1, y0)}L${p(u1, y1)}L${p(u0, y1)}z`
  return (
    <g>
      <Fl d={`M${p(0, 0)}L${p(1, 0)}l${v * 3} 1L${z(x - v * 4)} 3z`} f="#4d4632" o={0.24} />
      <Fl d={feld(0, 1, 0, h)} f={s.grund} />
      <Fl d={feld(0, 1, 0, 4)} f={s.tief} />
      {Array.from({ length: stock }, (_, i) => {
        const y = 40 + i * 34
        return (
          <g key={i}>
            <Fl d={feld(0, 1, y - 1, y + 2)} f={s.kante} />
            <Fl d={feld(0, 1, y - 2.6, y - 1)} f={s.tief} />
            {[0.16, 0.6].map((u, k) => (
              <g key={u}>
                <Fl d={feld(u - 0.03, u + 0.27, y + 6.4, y + 26)} f={seite === 'rechts' ? CREME.licht : CREME.schatten} />
                <Fl d={feld(u, u + 0.24, y + 8, y + 24.6)} f={(i + k + saat) % 3 === 0 ? INNEN_W : INNEN} />
                <Fl d={reihe(5, (q) => feld(u, u + 0.24, y + 9 + q * 3.2, y + 10.6 + q * 3.2)).join('')} f={(k + saat) % 2 ? N.glasS : a.schatten} />
                <Fl d={feld(u - 0.05, u + 0.29, y + 5, y + 6.6)} f={s.kante} />
              </g>
            ))}
          </g>
        )
      })}
      {/* Seiteneingang und Schaufenster */}
      <Fl d={feld(0.14, 0.5, 0, 29)} f={INNEN_W} />
      <Fl d={feld(0.18, 0.46, 3, 24)} f={SCHEIN} o={0.5} />
      <Fl d={feld(0.1, 0.54, 29, 34)} f={a.grund} />
      <Fl d={feld(0.1, 0.54, 33.2, 34)} f={a.kante} />
      <Fl d={feld(0.64, 0.86, 8, 26)} f={INNEN} />
      <Fl d={reihe(4, (q) => feld(0.64 + q * 0.06, 0.655 + q * 0.06, 8, 26)).join('')} f={CREME.licht} />
      {alt && <Fl d={feld(0.5, 0.55, h * 0.5, h - 4) + feld(0.86, 0.9, h * 0.62, h - 4) + feld(0.3, 0.33, h * 0.74, h - 4)} f={s.tief} o={0.35} />}
      <Fl d={feld(-0.02, 1.04, h - 1, h + 2.4)} f={CREME.licht} />
      <Fl d={feld(0, 1, h - 3, h - 1)} f={s.dunkel} o={0.7} />
      {name && <Text x={x + v * b * 0.32} y={-30} g={4.6} f={CREME.kante} t={name} />}
      <Fl d={`M${p(0, 0)}L${p(0, h)}h${v * 0.8}L${z(x + v * 0.8)} 0z`} f={seite === 'rechts' ? s.kante : s.tief} />
    </g>
  )
}

export { Busch, Hund, bogenfeld }
