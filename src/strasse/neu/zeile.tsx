// Setzt die Häuserzeile zusammen (Stil „neu“). Ein Haus besteht aus Erdgeschoss, Obergeschossen und Dachabschluss;
// dazwischen sitzen Verbindungs-Bausteine. Feste Wünsche je Ort stehen in `ORTE`, der Rest wird passend zur Zone
// aufgefüllt. Regeln, damit jede Kombination stimmt:
// - Stadt: Wand an Wand. Vorort: kurze Reihen, dazwischen Gärten hinter Mauern. Provinz: einzeln mit Abstand.
// - Überragt ein Haus den Nachbarn um mehr als 9, zeigt es dort seine Brandwand, sonst nur eine Naht mit Rohr oder Kabel.
// - Nachbarn unterscheiden sich in Wandton (warm/kühl/ruhig), Dachabschluss, Obergeschoss und Laden.
// - Gemeinsame Teile (Arkade, Vordach) gehören zu einem Block aus 2–4 Häusern; deren Schilder sitzen am gemeinsamen Teil.
import type { ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { ArtDeco } from '../bauten/ArtDeco'
import { BatoZiegel } from '../bauten/BatoZiegel'
import { BetonSariSari } from '../bauten/BetonSariSari'
import { EISEN, Fl, Fuss, Li, re, reihe, stufen, Wurf, z, zufall, type Stufen } from '../bauten/teile'
import type { Zone } from '../strassenzug'
import { CREME, KrBaluster, KrBlech, KrSchrift, KrTerrasse, KrVolute, KrWalm, OgBalkone, OgBand, OgBogen, OgErker, OgLoggia, OgWohnen, ROST } from './fassade'
import { EgBaeckerei, EgBlumen, EgBotika, EgEisenwaren, EgGarkueche, EgHandy, EgKleider, EgTor, EgWohnen, EgZu, Schild } from './laeden'
import { Kaufhaus } from './kaufhaus'
import { Anbau, Arkade, Blechbruecke, Brandwand, Eckfassade, Gasse, MauerMitTor, Naht, Vordach, type ArkadenFeld } from './verbindungen'
import { Wiese } from './land'
import { Banane, Baum, Busch, graeser, LAUB, Palme } from './natur'
import { STUECKE, type Stueck, type StueckArt, type StueckName } from './stuecke'

const EG = { eisenwaren: EgEisenwaren, botika: EgBotika, baeckerei: EgBaeckerei, garkueche: EgGarkueche, handy: EgHandy, kleider: EgKleider, blumen: EgBlumen, wohnen: EgWohnen, zu: EgZu, tor: EgTor }
const OG = { balkone: OgBalkone, loggia: OgLoggia, erker: OgErker, band: OgBand, wohnen: OgWohnen, bogen: OgBogen }
const KR = { volute: KrVolute, baluster: KrBaluster, blech: KrBlech, terrasse: KrTerrasse, schrift: KrSchrift, walm: KrWalm }
/** So hoch ragt die Brüstung über die Wand: zählt für die Brandwand */
const KRONE: Record<keyof typeof KR, number> = { volute: 10, baluster: 11, blech: 3, terrasse: 10, schrift: 15, walm: 3 }

export const WAENDE = {
  creme: ton(P.creme.grund, 0, 0.9),
  sand: mische(P.creme.grund, P.ocker.licht, 0.55),
  gelb: ton(P.ocker.licht, 0.03, 0.95),
  ocker: P.ocker.grund,
  terra: ton(P.terra.licht, 0.03, 0.9),
  rose: mische(P.rot.licht, P.creme.grund, 0.5),
  petrol: mische(P.petrol.licht, P.creme.grund, 0.25),
  mint: mische(P.petrol.licht, P.creme.grund, 0.55),
  blau: mische(P.blau.licht, P.creme.grund, 0.28),
  gruen: mische(P.gruen.licht, P.creme.grund, 0.38),
}
export type WandName = keyof typeof WAENDE
const WARMTON: Record<WandName, 'warm' | 'kuehl' | 'ruhig'> = { creme: 'ruhig', sand: 'ruhig', gelb: 'warm', ocker: 'warm', terra: 'warm', rose: 'warm', petrol: 'kuehl', mint: 'kuehl', blau: 'kuehl', gruen: 'kuehl' }
const AKZENTE = { rot: P.rot.grund, petrol: P.petrol.grund, blau: P.blau.grund, gruen: P.gruen.schatten, ocker: P.ocker.grund, holz: P.holz.grund, terra: P.terra.grund }

export interface HausPlan {
  art: 'haus'
  b: number
  eg: keyof typeof EG
  og: (keyof typeof OG)[]
  kr: keyof typeof KR
  w: WandName
  /** andere Wandfarbe im Erdgeschoss */
  wu?: WandName
  a: keyof typeof AKZENTE
  zier?: string
  saat: number
  name?: string
  text?: string
}
export type Teil =
  | HausPlan
  | { art: 'fest'; bild: 'artdeco' | 'beton' | 'bato' | 'kaufhaus'; b: number; h: number }
  | { art: 'gasse' | 'mauer' | 'anbau' | 'bruecke' | 'garten'; b: number; saat: number; name?: string }
  | { art: 'land'; stueck: StueckName; b: number; saat: number }
  | { art: 'block'; verbund: 'arkade' | 'beton' | 'blech'; haeuser: HausPlan[]; bogen?: boolean; laeden?: ArkadenFeld['laden'][]; saat: number }

/** Ein gesetztes Teil: x = Mitte */
export interface Gesetzt {
  x: number
  teil: Teil
}

export const breiteVon = (t: Teil): number => (t.art === 'block' ? t.haeuser.reduce((n, h) => n + h.b, 0) : t.b)
/** Ländliches Stück; ohne Breite in üblicher Größe */
export const land = (stueck: StueckName, saat = 1, b: number = STUECKE[stueck].b): Teil => ({ art: 'land', stueck, b, saat })
const wandhoehe = (h: HausPlan) => 40 + h.og.length * 34 + KRONE[h.kr]
export const haus = (b: number, eg: HausPlan['eg'], og: HausPlan['og'], kr: HausPlan['kr'], w: WandName, a: HausPlan['a'], saat: number, rest: Partial<HausPlan> = {}): HausPlan => ({ art: 'haus', b, eg, og, kr, w, a, saat, ...rest })

/* ---------------- ein Haus ---------------- */

export function Haus({ p, alt, ohneEg, ohneSchild }: { p: HausPlan; alt: boolean; ohneEg?: boolean; ohneSchild?: boolean }) {
  const w = stufen(WAENDE[p.w])
  const wu = p.wu ? stufen(WAENDE[p.wu]) : w
  const c = p.zier ? stufen(p.zier) : WARMTON[p.w] === 'ruhig' ? stufen(ton(P.creme.grund, 0.045, 0.45)) : CREME
  const a = stufen(AKZENTE[p.a])
  const oben = -(40 + p.og.length * 34)
  const Eg = EG[p.eg]
  const Kr = KR[p.kr]
  // Mit Ladenschild liegt das Erdgeschoss vor Balkonen und Erkern, sonst fällt deren Schatten darauf
  const schildVorn = !ohneSchild && !!p.name
  const eg = !ohneEg && <Eg b={p.b} w={wu} c={c} a={a} saat={p.saat} alt={alt} name={p.name} schild={!ohneSchild} />
  return (
    <g>
      {!ohneEg && <Fuss x={-p.b / 2} b={p.b} auf={wu.grund} />}
      <Fl d={re(-p.b / 2, oben, p.b, ohneEg ? -oben - 40 : -oben)} f={w.grund} />
      <Fl d={re(-p.b / 2, oben, 1, -oben - 40)} f={w.schatten} />
      <Fl d={re(p.b / 2 - 0.8, oben, 0.8, -oben - 40)} f={w.kante} />
      {!schildVorn && eg}
      {p.og.map((o, i) => {
        const Og = OG[o]
        const y = -40 - i * 34
        return (
          <g key={i}>
            {i > 0 && (
              <>
                <Fl d={re(-p.b / 2, y - 0.4, p.b, 1.4)} f={c.licht} />
                <Fl d={re(-p.b / 2, y + 1, p.b, 0.8)} f={w.tief} />
              </>
            )}
            <Og b={p.b} y={y} h={34} w={w} c={c} a={a} saat={p.saat + i * 5} alt={alt} />
          </g>
        )
      })}
      {schildVorn && eg}
      {p.og.length > 0 && !ohneEg && !schildVorn && <Wurf d={re(-p.b / 2, -39.4, p.b, 1.4)} auf={wu.grund} />}
      <Kr b={p.b} y={oben} w={w} c={c} a={a} saat={p.saat} alt={alt} text={p.text} />
      {/* Ohne Obergeschoss würde der Dachüberstand das Ladenschild verschatten: Es hängt vor der Traufe */}
      {p.og.length === 0 && !ohneSchild && p.name && <Schild x={-p.b / 2 + 2} y={-38} b={p.b - 4} name={p.name} f={a.grund} auf={w.grund} />}
    </g>
  )
}

const FEST = {
  artdeco: (alt: boolean) => <ArtDeco patina={alt} />,
  beton: (alt: boolean) => <BetonSariSari patina={alt} />,
  bato: (alt: boolean) => (
    <>
      {/* niedrige Gartenmauer links und rechts: Das Haus steht frei, die Zeile läuft trotzdem weiter */}
      {[-66, 53].map((x) => (
        <g key={x}>
          <g transform={`translate(${x + 6.5} -14)`}><Busch b={24} h={26} saat={x + 70} /></g>
          <Fl d={re(x, -22, 13, 22)} f={CREME.schatten} />
          <Fl d={re(x, -23, 13, 1.6)} f={CREME.kante} />
          <Fl d={re(x, -3.4, 13, 3.4)} f={CREME.tief} />
        </g>
      ))}
      <BatoZiegel patina={alt} />
    </>
  ),
  kaufhaus: (alt: boolean) => <Kaufhaus alt={alt} />,
}
export const ARTDECO: Teil = { art: 'fest', bild: 'artdeco', b: 92, h: 97 }
export const BETON: Teil = { art: 'fest', bild: 'beton', b: 80, h: 86 }
/** braucht Luft für den Dachüberstand: 108 Wand, 144 Dach */
export const BATO: Teil = { art: 'fest', bild: 'bato', b: 132, h: 0 }
export const KAUFHAUS: Teil = { art: 'fest', bild: 'kaufhaus', b: 128, h: 124 }

/* ---------------- Brandwände, Nähte ---------------- */

interface Kante {
  /** linke und rechte Hauskante, Wandhöhe, Wandfarbe */
  l: number
  r: number
  h: number
  w: Stufen
  saat: number
  haus: boolean
}

function kanten(zeile: Gesetzt[]): Kante[] {
  return zeile.flatMap(({ x, teil }): Kante[] => {
    const b = breiteVon(teil)
    if (teil.art === 'block') {
      let a = x - b / 2
      return teil.haeuser.map((h) => {
        const k = { l: a, r: a + h.b, h: wandhoehe(h), w: stufen(WAENDE[h.w]), saat: h.saat, haus: true }
        a += h.b
        return k
      })
    }
    const k = { l: x - b / 2, r: x + b / 2 }
    if (teil.art === 'haus') return [{ ...k, h: wandhoehe(teil), w: stufen(WAENDE[teil.w]), saat: teil.saat, haus: true }]
    if (teil.art === 'fest') return [{ ...k, h: teil.h, w: CREME, saat: Math.round(x), haus: teil.h > 0 }]
    const h = { gasse: -1, mauer: 0, garten: 0, anbau: 38, bruecke: 50, land: 0 }[teil.art]
    return [{ ...k, h, w: CREME, saat: teil.saat, haus: false }]
  })
}
const WANDARTEN = ['werbung', 'block', 'fenster', 'putz'] as const

function Waende({ k, alt }: { k: Kante[]; alt: boolean }) {
  let n = 0
  return (
    <>
      {k.flatMap((a, i): ReactNode[] => {
        const b = k[i + 1]
        if (!b || Math.abs(a.r - b.l) > 1) return []
        const wand = (hoch: Kante, tief: Kante, seite: 'links' | 'rechts') => {
          // Gasse: eigene Wände; Bato (h 0, haus false): freistehend
          if (!hoch.haus || tief.h < 0 || hoch.h - tief.h < 9) return null
          const br = Math.min(24, Math.max(10, (tief.r - tief.l) * (tief.haus ? 0.32 : 0.4)))
          const art = hoch.h - tief.h < 22 ? 'block' : WANDARTEN[(n++ + a.saat) % 4]
          return <Brandwand key={`${i}${seite}`} x={seite === 'rechts' ? hoch.r : hoch.l} seite={seite} h={hoch.h} tief={tief.h} b={br} art={art} saat={hoch.saat + i} alt={alt} putz={art === 'putz' ? hoch.w : undefined} />
        }
        return [wand(a, b, 'rechts'), wand(b, a, 'links')]
      })}
    </>
  )
}

/* ---------------- Block mit gemeinsamem Teil ---------------- */

function Block({ t, alt }: { t: Extract<Teil, { art: 'block' }>; alt: boolean }) {
  const b = breiteVon(t)
  const xs = t.haeuser.map((h, i) => -b / 2 + t.haeuser.slice(0, i).reduce((n, g) => n + g.b, 0) + h.b / 2)
  const arkade = t.verbund === 'arkade'
  return (
    <g>
      {arkade && <Fuss x={-b / 2} b={b} auf={P.creme.schatten} />}
      {t.haeuser.map((h, i) => (
        <g key={i} transform={`translate(${z(xs[i])} 0)`}>
          <Haus p={h} alt={alt} ohneEg={arkade} ohneSchild />
        </g>
      ))}
      {t.verbund === 'arkade' ? (
        <Arkade
          s={stufen(ton(P.creme.grund, -0.02, 0.85))}
          bogen={t.bogen ?? true}
          saat={t.saat}
          alt={alt}
          felder={t.haeuser.flatMap((h, i) => {
            const n = Math.max(1, Math.round(h.b / 34))
            return reihe(n, (k): ArkadenFeld => ({ b: h.b / n, laden: (t.laeden ?? ['stoff', 'kaffee', 'zu', 'uhren', 'durchgang', 'buecher'])[(i * 2 + k + (t.laeden ? 0 : t.saat)) % (t.laeden?.length ?? 6)] }))
          })}
        />
      ) : (
        <Vordach b={b} art={t.verbund} saat={t.saat} alt={alt} auf={P.creme.schatten} schilder={t.haeuser.flatMap((h, i) => (h.name ? [{ x: xs[i], b: Math.min(h.b - 8, h.name.length * 3.9 + 10), name: h.name, f: AKZENTE[h.a] }] : []))} />
      )}
    </g>
  )
}

/* ---------------- die ganze Zeile ---------------- */

/** `ecken`: wo die Zeile an einem Platz endet, zeigt das letzte Haus seine Seitenfassade. */
export function Zeile({ zeile, alt = true, ecken = {} }: { zeile: Gesetzt[]; alt?: boolean; ecken?: { links?: boolean; rechts?: boolean } }) {
  const k = kanten(zeile)
  const ecke = (seite: 'links' | 'rechts') => {
    const g = zeile[seite === 'links' ? 0 : zeile.length - 1]
    const h = alsHaus(g?.teil, seite === 'links' ? 'erstes' : 'letztes')
    if (!ecken[seite] || !h) return null
    const a = k[seite === 'links' ? 0 : k.length - 1]
    return <Eckfassade x={seite === 'links' ? a.l : a.r} seite={seite} h={40 + h.og.length * 34 + (h.kr === 'walm' || h.kr === 'blech' ? 0 : 8)} b={20} w={a.w} a={stufen(AKZENTE[h.a])} stock={h.og.length} saat={h.saat} alt={alt} />
  }
  const boden = (t: Teil) => t.art === 'land' && STUECKE[t.stueck].art !== 'haus' && STUECKE[t.stueck].art !== 'gross'
  const luecke = (t: Teil) => t.art === 'gasse' || t.art === 'mauer' || t.art === 'garten' || boden(t)
  const zeichne = ({ x, teil: t }: Gesetzt, i: number) => {
    const nachbar = (v: -1 | 1) => {
      const j = k.findIndex((q) => q.l <= x && q.r >= x)
      return k[j + v]
    }
    const farbe = (v: -1 | 1) => nachbar(v)?.w ?? CREME
    const hoehe = Math.min(nachbar(-1)?.haus ? nachbar(-1)!.h : 74, nachbar(1)?.haus ? nachbar(1)!.h : 74)
    return (
      <g key={i} transform={`translate(${z(x)} 0)`}>
        {t.art === 'haus' ? <Haus p={t} alt={alt} />
          : t.art === 'fest' ? FEST[t.bild](alt)
          : t.art === 'block' ? <Block t={t} alt={alt} />
          : t.art === 'gasse' ? <Gasse b={t.b} h={hoehe - 3} l={farbe(-1)} r={farbe(1)} saat={t.saat} />
          : t.art === 'mauer' ? <MauerMitTor b={t.b} saat={t.saat} alt={alt} w={stufen(WAENDE[(['creme', 'sand', 'mint'] as const)[t.saat % 3]])} tor={stufen([P.petrol.grund, P.rot.grund, P.blau.grund][t.saat % 3])} />
          : t.art === 'anbau' ? <Anbau b={t.b} saat={t.saat} alt={alt} name={t.name} a={stufen([P.rot.grund, P.blau.grund, P.petrol.grund][t.saat % 3])} />
          : t.art === 'bruecke' ? <Blechbruecke b={t.b} saat={t.saat} alt={alt} />
          : t.art === 'land' ? (STUECKE[t.stueck] as Stueck).bild(t.b, t.saat)
          : <Garten b={t.b} saat={t.saat} />}
      </g>
    )
  }
  return (
    <g>
      {ecke('links')}
      {ecke('rechts')}
      {/* Wiese unter frei stehenden Häusern, damit der Boden durchläuft */}
      {zeile.map((g, i) => g.teil.art === 'land' && !boden(g.teil) && <Wiese key={i} x0={g.x - g.teil.b / 2 - 1} x1={g.x + g.teil.b / 2 + 1} h={31} saat={g.teil.saat + i} />)}
      <Waende k={k} alt={alt} />
      {zeile.map((g, i) => luecke(g.teil) && zeichne(g, i))}
      {zeile.map((g, i) => (g.teil.art === 'haus' || g.teil.art === 'block' || g.teil.art === 'fest' || (g.teil.art === 'land' && !boden(g.teil))) && zeichne(g, i))}
      {/* Nähte nur zwischen zwei Hauswänden */}
      {k.map((a, i) => {
        const b = k[i + 1]
        if (!b || !a.haus || !b.haus || Math.abs(a.r - b.l) > 1) return null
        const tief = Math.min(a.h, b.h)
        const imBlock = zeile.some((g) => g.teil.art === 'block' && g.x - breiteVon(g.teil) / 2 < a.r - 1 && g.x + breiteVon(g.teil) / 2 > a.r + 1)
        return imBlock ? (
          <Fl key={i} d={re(a.r - 0.4, -tief + 9, 0.8, tief - 51)} f={a.w.tief} />
        ) : (
          <Naht key={i} x={a.r} h={tief - 11} art={(['rohr', 'kabel', 'fuge'] as const)[(a.saat + i) % 3]} auf={a.w.grund} />
        )
      })}
      {zeile.map((g, i) => (g.teil.art === 'anbau' || g.teil.art === 'bruecke') && zeichne(g, i))}
      <Leitungen k={k} />
    </g>
  )
}

/** Kabel, die von Haus zu Haus durchhängen: verbinden die Dachkanten benachbarter Häuser */
function Leitungen({ k }: { k: Kante[] }) {
  const h = k.filter((a) => a.haus)
  return (
    <Li
      d={h.slice(1).flatMap((b, i) => {
        const a = h[i]
        if (b.l - a.r > 60 || (a.saat + b.saat) % 3 === 0) return []
        const [x0, x1] = [a.r - (a.r - a.l) * 0.3, b.l + (b.r - b.l) * 0.34]
        const y = -Math.min(a.h, b.h) + 14
        return reihe(2, (j) => `M${z(x0 + j * 3)} ${z(y + j * 1.4)}Q${z((x0 + x1) / 2)} ${z(y + 7 + j * 3)} ${z(x1 - j * 2)} ${z(y - 2 + j * 2)}`)
      }).join('')}
      f={EISEN.grund}
      b={0.5}
    />
  )
}

/** Offenes Gartenstück (Vorort, Provinz): Zaun aus Latten, Bananen, Palme, Büsche */
function Garten({ b, saat }: { b: number; saat: number }) {
  const zaun = stufen(saat % 2 ? P.creme.grund : P.petrol.licht)
  return (
    <g>
      <Fl d={re(-b / 2, -12, b, 12)} f={ton(P.gruen.licht, 0, 1.05)} />
      <Fl d={graeser(-b / 2, b / 2, -11, 7, saat, 0.8)} f={LAUB.schatten} />
      <g transform={`translate(${z(-b * 0.2)} -8)`}>{saat % 3 ? <Banane h={56} saat={saat} /> : <Palme h={118} neig={8} saat={saat} />}</g>
      {b > 50 && <g transform={`translate(${z(b * 0.22)} -7)`}><Baum h={86} b={Math.min(66, b * 0.9)} saat={saat} frucht={P.ocker.licht} /></g>}
      <g transform={`translate(${z(b * 0.12)} -3)`}><Busch b={Math.min(26, b * 0.5)} h={13} saat={saat} bluete={P.rot.licht} /></g>
      <Fl d={re(-b / 2, -10, b, 1.4) + re(-b / 2, -5, b, 1.4)} f={zaun.schatten} />
      <Fl d={reihe(Math.floor(b / 4), (i) => { const x = -b / 2 + 1 + i * 4; const h = 13 + (zufall(saat + i) - 0.5); return `M${z(x)} 0v${z(-h)}l1.2 -1.6l1.2 1.6V0z` }).join('')} f={zaun.grund} />
      <Fl d={reihe(Math.floor(b / 4), (i) => re(-b / 2 + 1 + i * 4, -12.6, 0.7, 12.6)).join('')} f={zaun.schatten} />
      <Fl d={graeser(-b / 2, b / 2, 0.4, 4, saat + 3, 0.6)} f={LAUB.grund} />
    </g>
  )
}

/* ---------------- Auffüllen nach Zone ---------------- */

const NAMEN: Partial<Record<HausPlan['eg'], string[]>> = {
  eisenwaren: ['RJ Hardware', 'Rainbow Paint', 'Santos Tools', 'Builders Depot', 'Roof & Nails'],
  botika: ['Farmacia Cruz', 'Health First', 'Care Pharmacy', 'Farmacia Luz', 'Family Drug'],
  baeckerei: ['Casa de Pan', 'Golden Crust', 'Sunrise Bakery', 'Panaderia Sol', 'Sweet Loaf'],
  garkueche: ['Bayside Eatery', 'Golden Wok', 'Seven Sisters', 'Corner Kitchen', 'Rosa Eatery', 'Hot Soup'],
  handy: ['JM Cellphones', 'Load Station', 'Fix My Phone', 'Signal Shop', 'Mobile Corner'],
  kleider: ['Sunshine Fashion', 'Blue Moon', 'Bella Moda', 'Denim House', 'Elena Tailor'],
  blumen: ['Villa Flowers', 'Rose Garden'],
  zu: ['Photo Printing', 'Union Trading', 'Print & Copy', 'Delta Supply', 'Reyes Trading'],
}

/** Zufälliges Haus passend zur Zone, das sich vom Nachbarn in Laden, Geschoss, Dach und Wandton unterscheidet. */
function zufallsHaus(b: number, saat: number, zone: Zone, laeden: Set<string>, davor?: HausPlan, danach?: HausPlan, gedaechtnis = new Map<string, number>()): HausPlan {
  let q = saat * 3.7
  const wahl = <T,>(l: T[], nicht: (T | undefined)[] = []): T => {
    const frei = l.filter((x) => !nicht.includes(x))
    return (frei.length ? frei : l)[Math.floor(zufall(q++ * 7.31) * (frei.length || l.length))]
  }
  const stadt = zone === 'stadt'
  const eg = wahl<HausPlan['eg']>(stadt ? ['eisenwaren', 'botika', 'baeckerei', 'garkueche', 'handy', 'kleider', 'wohnen', 'zu', 'tor'] : ['wohnen', 'garkueche', 'tor', 'wohnen', 'eisenwaren'], [davor?.eg, danach?.eg, ...(laeden as Set<HausPlan['eg']>)])
  laeden.add(eg)
  const n = stadt ? wahl([1, 1, 2, 2, 1], [davor && davor.og.length === danach?.og.length ? davor.og.length : undefined]) : wahl([0, 1, 1])
  const og: HausPlan['og'] = []
  for (let i = 0; i < n; i++) og.push(wahl<HausPlan['og'][number]>(stadt ? ['balkone', 'loggia', 'erker', 'band', 'wohnen', 'bogen'] : ['wohnen', 'erker', 'loggia'], [davor?.og[i], danach?.og[i], og[i - 1] === 'erker' ? 'erker' : undefined]))
  if (n === 2 && og[0] !== 'erker' && zufall(q++) < 0.5) og[1] = og[0]
  const kr = wahl<HausPlan['kr']>(n === 0 ? ['walm', 'blech'] : stadt ? ['volute', 'baluster', 'blech', 'terrasse', 'walm', 'baluster'] : ['walm', 'blech', 'terrasse'], [davor?.kr, danach?.kr])
  const tonNicht = [davor && WARMTON[davor.w], danach && WARMTON[danach.w]]
  const w = wahl(Object.keys(WAENDE) as WandName[], (Object.keys(WAENDE) as WandName[]).filter((x) => tonNicht.includes(WARMTON[x])))
  const a = wahl<HausPlan['a']>(WARMTON[w] === 'warm' ? ['petrol', 'blau', 'gruen'] : WARMTON[w] === 'kuehl' ? ['rot', 'ocker', 'holz', 'terra'] : ['petrol', 'rot', 'blau', 'gruen'], [davor?.a, danach?.a])
  // Ladennamen: der auf der Linie am längsten nicht zu sehen war
  const d = Math.floor(zufall(q++ * 7.31) * 6)
  const name = NAMEN[eg]?.map((t, i, l) => [gedaechtnis.get(t) ?? -1, (i + d) % l.length, t] as const).sort((p, r) => p[0] - r[0] || p[1] - r[1])[0][2]
  if (name) gedaechtnis.set(name, Math.max(0, ...gedaechtnis.values()) + 1)
  return { art: 'haus', b, eg, og, kr, w, a, saat, name }
}

const alsHaus = (t?: Teil, ende: 'erstes' | 'letztes' = 'erstes') => (t?.art === 'haus' ? t : t?.art === 'block' ? t.haeuser[ende === 'erstes' ? 0 : t.haeuser.length - 1] : undefined)

/* ---------------- Landstücke nach Region ---------------- */

export type Region = 'panay' | 'guimaras' | 'negros' | 'capiz' | 'nord'
type Vorrat = Record<StueckArt, StueckName[]>
const VORRAT: Record<Region, Vorrat> = {
  panay: {
    haus: ['kuboA', 'holzB', 'kuboC', 'sari', 'kuboE', 'rohbau', 'kuboB', 'holzA', 'kuboF', 'holzC', 'kuboD', 'holzD'],
    gross: ['kapelleB', 'muehle', 'halle', 'hall', 'gesund'],
    feld: ['reisPflanzer', 'reisGruen', 'weide', 'reisReif', 'kanal', 'reisJung', 'gemuese', 'ziegen'],
    baum: ['bambus', 'palmen', 'mango', 'bananen', 'runde'],
    hof: ['waesche', 'plane', 'pumpe', 'haehne', 'stand', 'payag', 'hofhund'],
  },
  guimaras: {
    haus: ['kuboD', 'holzC', 'kuboE', 'sari', 'kuboB', 'holzA', 'kuboF', 'rohbau'],
    gross: ['kapelleR', 'gesund', 'hall', 'halle'],
    feld: ['ziegen', 'gemuese', 'weide'],
    baum: ['plantage', 'mango', 'palmen', 'runde', 'bananen'],
    hof: ['mangostand', 'waesche', 'pumpe', 'hofhund', 'payag', 'haehne'],
  },
  negros: {
    haus: ['holzB', 'kuboC', 'holzD', 'sari', 'kuboA', 'rohbau', 'holzC', 'kuboE'],
    gross: ['hacienda', 'kapelleG', 'halle', 'hall', 'gesund'],
    feld: ['rohr', 'weide', 'rohrErnte', 'reisGruen', 'ziegen'],
    baum: ['mango', 'palmen', 'bananen', 'runde', 'bambus'],
    hof: ['haehne', 'stand', 'waesche', 'pumpe', 'hofhund', 'payag'],
  },
  capiz: {
    haus: ['fischerC', 'holzA', 'kuboF', 'sari', 'kuboB', 'holzC', 'kuboA', 'rohbau', 'holzD'],
    gross: ['kapelleB', 'hall', 'halle', 'gesund', 'muehle'],
    feld: ['teichHuette', 'reisJung', 'teich', 'reisReif', 'kanal', 'weide', 'reisPflanzer'],
    baum: ['palmen', 'bambus', 'bananen', 'runde', 'mango'],
    hof: ['netze', 'waesche', 'haehne', 'plane', 'pumpe', 'stand'],
  },
  nord: {
    haus: ['holzD', 'kuboB', 'rohbau', 'kuboF', 'sari', 'holzA', 'kuboD', 'holzB', 'kuboC'],
    gross: ['halle', 'kapelleG', 'gesund', 'hall', 'muehle'],
    feld: ['reisReif', 'weide', 'reisJung', 'gemuese', 'reisPflanzer', 'kanal', 'ziegen'],
    baum: ['palmen', 'runde', 'mango', 'bambus', 'bananen'],
    hof: ['plane', 'hofhund', 'haehne', 'waesche', 'payag', 'pumpe'],
  },
}
const AN_DER_KUESTE: Partial<Vorrat> = { haus: ['fischerA', 'fischerB', 'fischerC'], hof: ['fischgestell', 'netze', 'bootsbock'], baum: ['palmen'] }
/** Reihenfolge der Arten: auf dem Land wechseln Häuser mit Feldern, im Vorort überwiegen Häuser */
const FOLGE_LAND: StueckArt[] = ['haus', 'feld', 'baum', 'haus', 'hof', 'haus', 'feld', 'gross', 'baum', 'hof']
const FOLGE_VORORT: (StueckArt | 'reihe')[] = ['reihe', 'baum', 'haus', 'reihe', 'hof', 'haus', 'reihe', 'gross']

/** Füllt [von, bis] lückenlos: Wünsche von beiden Seiten, in der Mitte passende Häuser und ein Verbindungsstück. */
export function fuelleZeile(von: number, bis: number, links: Teil[], rechts: Teil[], zone: (x: number) => Zone, saat: number, region: Region = 'panay', kueste = false, gedaechtnis = new Map<string, number>(), halte: number[] = [], /** steht gleich nebenan auf der anderen Seite des Wahrzeichens */ nebenan: Teil[] = []): Gesetzt[] {
  const L: Teil[] = []
  const R: Teil[] = []
  let rest = bis - von
  let [l, r] = [true, true]
  for (let i = 0; i < Math.max(links.length, rechts.length); i++) {
    for (const [seite, liste] of [[L, links], [R, rechts]] as const) {
      const offen = seite === L ? l : r
      const t = liste[i]
      if (!offen || !t) continue
      if (breiteVon(t) > rest) {
        if (seite === L) l = false
        else r = false
        continue
      }
      seite.push(t)
      rest -= breiteVon(t)
    }
  }
  const mitte: Teil[] = []
  let q = saat
  // Läden, die in diesem Abschnitt schon vorkommen, kommen nicht noch einmal
  const laeden = new Set([...L, ...R].flatMap((t) => (t.art === 'haus' ? [t.eg] : t.art === 'block' ? t.haeuser.map((h) => h.eg) : [])).filter((e) => e !== 'wohnen' && e !== 'tor') as string[])
  const fuge = (b: number, z0: Zone): Teil => ({ art: b < 19 ? 'gasse' : b < 34 && z0 !== 'provinz' ? 'anbau' : z0 === 'stadt' ? 'mauer' : b < 60 ? (q % 2 ? 'mauer' : 'garten') : 'garten', b, saat: ++q })
  let x = von + L.reduce((n, t) => n + breiteVon(t), 0)
  const vorhanden = new Set<string>([...L, ...R].flatMap((t) => (t.art === 'land' ? [t.stueck] : [])))
  const auchDort = new Set<string>(nebenan.flatMap((t) => (t.art === 'land' ? [t.stueck] : [])))
  let nr = Math.floor(zufall(saat * 2.7) * 10)
  // Was auf der Linie am längsten nicht zu sehen war, kommt zuerst
  const alter = (n: string) => gedaechtnis.get(n) ?? -1
  for (const n of vorhanden) gedaechtnis.set(n, Math.max(0, ...gedaechtnis.values()) + 1)
  const vorrat = (a: StueckArt): StueckName[] => {
    const l = [...VORRAT[region][a]]
    const d = saat % l.length
    const alle = [...(kueste ? (AN_DER_KUESTE[a] ?? []) : []), ...l.slice(d), ...l.slice(0, d)]
    return alle.map((n, i): [number, number, StueckName] => [alter(n), i, n]).sort((p, r) => p[0] - r[0] || p[1] - r[1]).map((t) => t[2])
  }
  /** nächstes ländliches Stück; dehnbare Stücke füllen einen kleinen Rest gleich mit auf */
  const landstueck = (art: StueckArt): Teil | undefined => {
    for (const a of [art, ...(['baum', 'hof', 'haus', 'feld'] as StueckArt[]).filter((q0) => q0 !== art)]) {
      for (const n of vorrat(a)) {
        const s0: Stueck = STUECKE[n]
        if (vorhanden.has(n) || auchDort.has(n) || s0.b > rest + 0.01) continue
        const uebrig = rest - s0.b
        const dehnen = s0.max ? s0.max - s0.b : 4
        if (uebrig > 0.5 && uebrig < 50 && uebrig > dehnen) continue
        vorhanden.add(n)
        gedaechtnis.set(n, Math.max(0, ...gedaechtnis.values()) + 1)
        return land(n, ++q, uebrig <= Math.max(dehnen, 4) ? rest : s0.b + (s0.max ? Math.min(dehnen, uebrig - 50) * zufall(q * 1.9) * 0.6 : 0))
      }
    }
  }
  while (rest > 0.5) {
    const z0 = zone(x)
    if (z0 !== 'stadt' && rest >= 46) {
      const art = z0 === 'provinz' ? FOLGE_LAND[nr++ % 10] : FOLGE_VORORT[nr++ % 8]
      const t = art === 'reihe' ? undefined : landstueck(art)
      if (t) { mitte.push(t); rest -= breiteVon(t); x += breiteVon(t); continue }
      if (z0 === 'provinz') { const b = Math.min(rest, 70); mitte.push(rest - b < 30 ? { art: 'garten', b: rest, saat: ++q } : { art: 'garten', b, saat: ++q }); rest -= rest - b < 30 ? rest : b; x += b; continue }
    }
    if (rest < 54) {
      // sehr schmale Reste schlägt das Nachbarhaus zu
      const n = [L[L.length - 1], mitte[mitte.length - 1], R[R.length - 1]].reverse().find((t) => t?.art === 'haus') as HausPlan | undefined
      if (rest < 11 && n) {
        const neu = { ...n, b: n.b + rest }
        for (const liste of [mitte, L, R]) { const i = liste.indexOf(n); if (i >= 0) { liste[i] = neu; break } }
      } else mitte.push(fuge(rest, z0))
      rest = 0
      break
    }
    const letzt = mitte[mitte.length - 1] ?? L[L.length - 1]
    const luecke = z0 === 'stadt' ? 0.16 : 0
    if (letzt && (letzt.art === 'haus' || letzt.art === 'block' || letzt.art === 'fest') && rest > 110 && zufall(++q * 1.3) < luecke) {
      const b = z0 === 'stadt' ? [13, 24, 30, 40][Math.floor(zufall(q * 2.1) * 4)] : 36 + zufall(q * 2.1) * 34
      const t = fuge(b, z0)
      mitte.push(t)
      rest -= b
      x += b
      continue
    }
    const n = Math.max(1, Math.round(rest / 68))
    const b = n === 1 ? Math.min(rest, 92) : Math.round(rest / n + (zufall(++q) - 0.5) * 16)
    const t = zufallsHaus(b, ++q, z0, laeden, alsHaus(letzt, 'letztes'), n === 1 ? alsHaus(R[R.length - 1]) : undefined, gedaechtnis)
    mitte.push(t)
    rest -= b
    x += b
  }
  // Reihenfolge von links nach rechts; danach zwei Regeln: Einzelstücke höchstens einmal pro Linie und
  // keine Schrift hinter dem Wartehäuschen (sonst liest man nur „Sweet…“)
  const alle = [...L, ...mitte, ...R.reverse()]
  let a = von
  const verdeckt = (l: number, r: number) => halte.some((h) => l < h + 46 && r > h - 46)
  const ruhig = (h: HausPlan, l: number): HausPlan => (verdeckt(l, l + h.b) ? { ...h, name: undefined, text: undefined, kr: h.kr === 'schrift' ? 'baluster' : h.kr, eg: h.eg === 'tor' || h.eg === 'zu' ? 'tor' : 'wohnen' } : h)
  alle.forEach((teil, i) => {
    const b = breiteVon(teil)
    if (teil.art === 'fest' && (teil.bild === 'artdeco' || teil.bild === 'beton')) {
      const k = `fest:${teil.bild}`
      if (gedaechtnis.has(k) || verdeckt(a, a + b)) {
        alle[i] = zufallsHaus(b, ++q + i, zone(a + b / 2) === 'provinz' ? 'vorort' : zone(a + b / 2), laeden, alsHaus(alle[i - 1], 'letztes'), alsHaus(alle[i + 1]), gedaechtnis)
      } else gedaechtnis.set(k, 0)
    }
    // Landstücke mit Schild (Mühle, Laden, Halle …) weichen dort einem Haus ohne Schrift
    if (teil.art === 'land' && ['muehle', 'sari', 'halle', 'hall', 'gesund', 'mangostand'].includes(teil.stueck) && verdeckt(a + b * 0.2, a + b * 0.8)) {
      const n = vorrat('haus').find((m) => !['sari', 'rohbau'].includes(m) && !vorhanden.has(m) && STUECKE[m].b <= b + 4) ?? 'runde'
      vorhanden.add(n)
      gedaechtnis.set(n, Math.max(0, ...gedaechtnis.values()) + 1)
      alle[i] = land(n, teil.saat, b)
    }
    const t = alle[i]
    if (t.art === 'haus') alle[i] = ruhig(t, a)
    else if (t.art === 'block' && t.verbund !== 'arkade') {
      let l = a
      alle[i] = { ...t, haeuser: t.haeuser.map((h) => { const n = ruhig(h, l); l += h.b; return n }) }
    }
    a += b
  })
  a = von
  return alle.map((teil) => {
    const b = breiteVon(teil)
    a += b
    return { x: a - b / 2, teil }
  })
}

export { N, ROST }
