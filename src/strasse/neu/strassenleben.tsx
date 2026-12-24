// Alles auf Gehweg und Straßenrand zwischen den Wahrzeichen: Masten, Bäume, Laternen, Leute, Fahrzeuge.
// Masten und Bäume stehen vor den Häusern, nie in Lücken. Auf dem Land weniger Kabel, dafür Tiere und Räder.
import { useContext, type ReactNode } from 'react'
import { mische, N, P } from '../farben'
import { BAMBUS, EISEN, Fl, HOLZ, Li, re, reihe, stufen, z, zufall } from '../bauten/teile'
import { Carabao, Huhn, Ziege } from './dorfleben'
import type { Abschnitt } from './SzeneNeu'
import { Wartegruppe } from './leute'
import { Baum, graeser, GRAS, Hund, Mensch } from './natur'
import { Spaet } from './spaet'
import type { Station } from './stationen'
import { Bank, ERDE, FAHRBAHN, Fahrrad, GEHWEG, Karren, Laterne, Leitung, Mast, pfadEnde, Tonne, Wimpel, Zebra } from './strasse'
import { STUECKE } from './stuecke'
import { FAHRZEUG_GROESSE, Krad, Tricycle, tricycleArt } from './tricycle'
import { Wegende } from './wege'
import { breiteVon, type Gesetzt } from './zeile'

/** Holzmast auf dem Land: schief, ein Querholz, eine Leitung */
const Holzmast = ({ saat }: { saat: number }) => (
  <g transform={`rotate(${z((zufall(saat) - 0.5) * 3)})`}>
    <Fl d="M-1.8 0l0.5 -136h2.6l0.5 136z" f={HOLZ.schatten} />
    <Fl d="M0.4 0v-136h0.9l0.5 136z" f={HOLZ.licht} />
    <Fl d={re(-11, -130, 22, 2.2)} f={HOLZ.schatten} />
    <Fl d={re(-11, -130, 22, 0.8)} f={HOLZ.kante} />
    <Fl d={re(-9.6, -133.4, 2, 3.4) + re(7.6, -133.4, 2, 3.4)} f={N.glasS} />
    <Li d="M-8 -128.6L-1 -121M8 -128.6L1 -121" f={HOLZ.schatten} b={0.9} />
  </g>
)
/** Handkarren mit Kokosnüssen, Bündel, Kind mit Reifen … */
const Kokoskarren = () => (
  <g>
    <Fl d="M-18 1h40l-5 2h-35z" f="#2c3a3a" o={0.25} />
    <Fl d={reihe(9, (i) => { const [x, y] = [-10 + (i % 5) * 5 + (i > 4 ? 2.5 : 0), -15 - (i > 4 ? 4 : 0)]; return `M${x - 2.8} ${y}a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0z` }).join('')} f={P.gruen.grund} />
    <Fl d={reihe(9, (i) => { const [x, y] = [-9.4 + (i % 5) * 5 + (i > 4 ? 2.5 : 0), -16 - (i > 4 ? 4 : 0)]; return `M${x - 1.2} ${y}a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0z` }).join('')} f={P.gruen.licht} />
    <Fl d="M-15 -14h30v5h-30z" f={HOLZ.licht} /><Fl d="M-15 -14h30v1h-30zM-15 -10h30v1.2h-30z" f={HOLZ.schatten} />
    <Li d="M14 -12l13 -4" f={HOLZ.schatten} b={1.5} /><Li d="M-12 -9v10" f={HOLZ.schatten} b={1.4} /><Mensch x={31} y={0} hemd={P.ocker.licht} hose={P.blau.schatten} haar="hut" saat={4} spiegel />
    <circle cx="0" cy="-5" r="5.4" fill={HOLZ.dunkel} /><circle cx="0" cy="-5" r="3.8" fill={HOLZ.licht} /><circle cx="0" cy="-5" r="1.4" fill={HOLZ.dunkel} />
  </g>
)

/** gleiche Farbe wie `Trampelpfad` in wz4b.tsx */
const SANDWEG = stufen(mische(P.ocker.licht, P.holz.licht, 0.42))
/** Versatz der Wahrzeichen gegen den Halt */
export const WZ_DX = -4
/** Der Pfad zum Wahrzeichen läuft über den Grasstreifen bis an die Fahrbahn */
const Wegfuss = ({ k: [l, r], sand, unten }: { k: number[]; sand: boolean; unten: number }) => {
  const e = sand ? SANDWEG : ERDE
  const [o, h, m] = [GEHWEG - 1, unten - GEHWEG + 1, (l + r) / 2]
  const f = (d: number, w: number) => `M${z(l + d)} ${o}q-1 ${z(h * 0.6)} ${z(-w)} ${z(h)}H${z(r - d + w)}q${z(-w + 1)} ${z(-h * 0.4)} ${z(-w)} ${z(-h)}z`
  return <g><Fl d={f(sand ? -1.6 : -4.8, sand ? 6 : 9)} f={mische(e.schatten, GRAS.schatten, 0.5)} /><Fl d={f(0, sand ? 5 : 7)} f={e.grund} /><Fl d={f(sand ? 2.4 : (r - l) * 0.26, sand ? 4 : 5)} f={e.licht} /><Fl d={reihe(9, (i) => re(m + (zufall(i + l) - 0.5) * (r - l), o + 1.5 + zufall(i * 3 + l) * (h - 3), 2, 0.9)).join('')} f={e.schatten} /><Fl d={graeser(l - 9, l - 1, o + h * 0.8, 5, 3, 1) + graeser(r + 1, r + 9, o + h * 0.8, 5, 7, 1)} f={GRAS.schatten} /></g>
}

type Ding = (k: number, linie: number, prov: number) => ReactNode
/** Kind treibt einen alten Reifen vor sich her */
const reifen = (k: number) => <g><Mensch x={-9} g={0.72} hemd={[P.gruen.licht, P.ocker.licht][k % 2]} hose={P.blau.schatten} pose="geht" saat={k} haar="kappe" /><Li d="M-5 -9l9 2" f={BAMBUS.licht} b={1} /><circle cx="8" cy="-5.500" r="4.800" fill="none" stroke={N.dunkel} strokeWidth="2.200" /><Fl d="M-1 0.400h18l-4 1.200h-11z" f="#2c3a3a" o={0.2} /></g>
/** Zwei Kinder lassen einen Drachen steigen */
const drachen = (k: number) => <g><Mensch x={-7} g={0.72} hemd={P.blau.licht} hose={P.holz.schatten} pose="winkt" saat={k} haar="zopf" /><Mensch x={-20} g={0.6} hemd={P.rot.licht} hose={P.blau.schatten} saat={k + 1} /><Li d="M-3 -16Q8 -24 13 -46" f={N.weiss} b={0.5} /><Fl d="M13 -58l6 7l-6 8l-6 -8z" f={P.rot.licht} /><Fl d="M13 -58l6 7l-6 8z" f={P.ocker.licht} /><Li d="M13 -43q3 4 0 7t1 7" f={P.rot.grund} b={0.9} /></g>
const fahrbar = new Set(['tri', 'motor', 'carabao', 'kokos'])
const DINGE: Record<string, Ding> = {
  tri: (k, linie, prov) => <g transform={`scale(${FAHRZEUG_GROESSE})`}><Tricycle art={tricycleArt(linie, k + 3, prov)} saat={k + 3} fahrer={k % 3 === 0} gast={k % 3 === 0} links={k % 4 === 1} /></g>,
  frau: (k) => <Mensch hemd={[P.ocker.licht, P.rot.licht, P.petrol.licht, P.gruen.licht, P.blau.licht][k % 5]} hose={[P.blau.schatten, P.holz.schatten, P.petrol.schatten][k % 3]} pose={k % 4 === 3 ? 'winkt' : 'geht'} haar={(['lang', 'hut', 'zopf', 'kurz'] as const)[k % 4]} last={(['tasche', 'korb', 'tasche', undefined] as const)[k % 4]} saat={k} spiegel={k % 3 === 1} />,
  karren: (k) => <Karren f={[P.rot.grund, P.petrol.grund, P.blau.grund][k % 3]} />,
  hundmann: (k) => <g><Hund liegt={k % 2 === 0} f={[P.ocker.grund, P.creme.schatten, P.holz.grund][k % 3]} /><g transform="translate(24 0)"><Mensch hemd={[P.petrol.licht, P.blau.licht, P.terra.licht][k % 3]} hose={P.holz.schatten} haar="kappe" saat={k} spiegel={k % 2 === 0} /></g></g>,
  rad: (k) => <Fahrrad f={[P.rot.grund, P.blau.grund, P.gruen.grund][k % 3]} />,
  schirm: (k) => <Mensch hemd={[P.rot.licht, P.blau.licht][k % 2]} hose={P.petrol.schatten} haar="zopf" last="schirm" pose="geht" saat={k} spiegel={k % 2 === 1} />,
  bank: (k) => <g><Bank />{k % 2 === 0 && <Mensch x={4} y={2} hemd={P.petrol.licht} hose={P.holz.schatten} pose="sitzt" saat={k} />}</g>,
  tonne: (k) => <Tonne f={[P.gruen.grund, P.blau.grund][k % 2]} />,
  kinder: (k) => k % 3 === 1 ? reifen(k) : k % 3 === 2 ? drachen(k) : <g><Mensch x={-8} g={0.72} hemd={P.rot.licht} hose={P.blau.schatten} pose="winkt" saat={k} /><Mensch x={8} g={0.66} hemd={P.ocker.licht} hose={P.petrol.schatten} pose="geht" saat={k + 1} spiegel /><circle cx="0" cy="-2.4" r="2.4" fill={N.weiss} /></g>,
  motor: (k) => <g data-dunkel=""><g transform={`scale(${k % 2 ? FAHRZEUG_GROESSE : -FAHRZEUG_GROESSE} ${FAHRZEUG_GROESSE})`}><path d="M-22 0.600q20 -2.400 44 0l-6 2.600h-32z" fill="#2c3a3a" opacity="0.26" /><Krad f={[P.rot.grund, P.blau.grund, P.gruen.schatten][k % 3]} saat={k} fahrer={false} /></g></g>,
  huehner: (k) => <g><Huhn f={k % 2 ? N.weiss : P.terra.grund} /><g transform="translate(20 2)"><Huhn hahn f={P.ocker.grund} spiegel /></g></g>,
  ziege: (k) => <Ziege spiegel={k % 2 === 0} />,
  carabao: (k) => <Carabao reiter={k % 2 === 0} spiegel={k % 3 === 0} />,
  bauer: (k) => <g><Mensch hemd={P.ocker.licht} hose={P.holz.schatten} haar="hut" last="korb" pose="geht" saat={k} /><Li d="M5 -20l-4 20" f={BAMBUS.licht} b={1} /></g>,
  kokos: () => <Kokoskarren />,
}
const STADT = ['tri', 'frau', 'karren', 'hundmann', 'rad', 'schirm', 'bank', 'tonne', 'kinder']
const VORORT = ['frau', 'tri', 'huehner', 'rad', 'karren', 'kinder', 'motor', 'hundmann', 'schirm', 'kokos']
const NACHT = ['hundmann', 'tri', 'bank', 'motor', 'frau', 'karren', 'rad']
const LAND = ['bauer', 'huehner', 'motor', 'ziege', 'kinder', 'carabao', 'frau', 'rad', 'kokos', 'tri']

/** Der Schirm eines Karrens würde niedrige Ladenschilder verdecken */
const MIT_SCHILD = new Set(['gesund', 'hall', 'sari', 'halle', 'muehle', 'schule'])
const hatSchild = (zeile: Gesetzt[], x: number) => zeile.some((g) => {
  const b = breiteVon(g.teil)
  if (Math.abs(g.x - x) > b / 2 + 20) return false
  if (g.teil.art === 'land') return MIT_SCHILD.has(g.teil.stueck)
  return g.teil.art === 'block' || (g.teil.art === 'haus' && g.teil.eg !== 'wohnen' && g.teil.eg !== 'zu' && g.teil.eg !== 'tor')
})

/** Bausteine mit Leuten oder Tieren: davor parkt nichts, was sie verdeckt */
const BELEBT = new Set(['runde', 'haehne', 'pumpe', 'waesche', 'stand', 'mangostand', 'plane', 'netze', 'fischgestell', 'kapelleB', 'kapelleG', 'kapelleR', 'halle', 'reisPflanzer', 'rohrErnte', 'hofhund', 'payag', 'bootsbock', 'plantage', 'gesund', 'ziegen', 'weide'])
const vorSzene = (zeile: Gesetzt[], x: number) => zeile.some((g) => g.teil.art === 'land' && BELEBT.has(g.teil.stueck) && Math.abs(g.x - x) < breiteVon(g.teil) / 2 + 12)
/** Marktstände tragen ihr Schild unten: davor bleibt frei */
const vorStand = (zeile: Gesetzt[], x: number) => zeile.some((g) => g.teil.art === 'land' && ['stand', 'mangostand'].includes(g.teil.stueck) && Math.abs(g.x - x) < 30)
const SPERRIG = new Set(['tri', 'motor', 'carabao', 'kokos', 'rad', 'karren'])

const amFeld = (zeile: Gesetzt[], x: number) => zeile.every((g) => {
  const b = breiteVon(g.teil)
  if (Math.abs(g.x - x) > b / 2 + 34) return true
  if (g.teil.art === 'garten' || g.teil.art === 'gasse') return true
  return g.teil.art === 'land' && ['feld', 'baum'].includes(STUECKE[g.teil.stueck].art) && !['weide', 'ziegen', 'plantage'].includes(g.teil.stueck)
})

export function Strassenleben({ von, bis, stationen, abschnitte, abstand, p, schildDx, linie }: { linie: number; von: number; bis: number; stationen: Station[]; abschnitte: Abschnitt[]; abstand: number; p: (x: number) => number; schildDx: number }) {
  const F = GEHWEG + 6
  const spaet = useContext(Spaet)
  const schild = stationen.map((_, i) => i * abstand + schildDx)
  const frei = (x: number, d: number) => schild.every((s) => Math.abs(s - x) > d + 40)
  const sichtbar = (x: number, r = 90) => x > von - r && x < bis + r
  return (
    <g>
      {stationen.map((o, i) => o.zebra !== false && o.prov < 0.5 && sichtbar(i * abstand + 128) && <Zebra key={i} x={i * abstand + 128} />)}
      {abschnitte.map((t, k) => {
        if (t.bis < von - 40 || t.von > bis + 40) return null
        const l = t.bis - t.von
        const stadt = (x: number) => p(x) < 0.5
        const n = Math.max(1, Math.round(l / (stadt((t.von + t.bis) / 2) ? 230 : 300)))
        // Masten stehen vor der Naht zwischen zwei Häusern, damit sie keine Schilder und Eingänge verdecken
        const naehte = t.zeile.flatMap((g) => { const b = breiteVon(g.teil); return [g.x - b / 2, g.x + b / 2] }).filter((x) => x > t.von + 20 && x < t.bis - 20 && frei(x, 12))
        const masten = naehte.length ? [...new Set(Array.from({ length: n }, (_, i) => t.von + (l * (i + 0.5)) / n).map((q) => naehte.reduce((a, b) => (Math.abs(b - q) < Math.abs(a - q) ? b : a), naehte[0])))] : []
        // Straßenbäume vor Mauern und niedrigen Teilen
        const baeume = t.zeile.filter((g) => (g.teil.art === 'mauer' || g.teil.art === 'bruecke') && stadt(g.x) && frei(g.x, 30) && masten.every((m) => Math.abs(m - g.x) > 26)).slice(0, 3)
        const stellen = [0.13, 0.31, 0.46, 0.64, 0.83].map((q, i) => t.von + l * (q + (zufall(k * 3 + i) - 0.5) * 0.06)).filter((x) => x > t.von + 24 && x < t.bis - 24 && frei(x, 24) && masten.every((m) => Math.abs(m - x) > 24) && baeume.every((b) => Math.abs(b.x - x) > 24))
        const saat = k * 7 + (stationen[Math.min(k, stationen.length - 1)].saat % 10)
        return (
          <g key={k}>
            {/* Schlagschatten der Häuser auf dem Gehweg, nach links unten */}
            <Fl d={t.zeile.filter((g) => g.teil.art === 'haus' || g.teil.art === 'block').filter((g) => sichtbar(g.x, 160)).map((g) => { const b = breiteVon(g.teil) / 2; return `M${z(g.x - b)} ${GEHWEG - 0.4}h${z(2 * b)}l-3.500 3.600h${z(-2 * b)}l-4 -0.600z` }).join('')} f="#2c3440" o={0.2} />
            {baeume.map((g, i) => sichtbar(g.x) && <g key={i} transform={`translate(${g.x} ${F})`}><Baum h={104} b={70} saat={i * 3 + k + 2} scheibe frucht={(i + k) % 2 ? P.ocker.licht : undefined} /></g>)}
            {masten.map((x, i) => sichtbar(x) && <g key={i} transform={`translate(${x} ${stadt(x) ? FAHRBAHN - 0.6 : GEHWEG + 3})`}>{stadt(x) ? <Mast saat={i + k} trafo={(i + k) % 2 === 0} /> : <Holzmast saat={i + k * 3} />}</g>)}
            {masten.slice(1).map((x, i) => (stadt(x) && stadt(masten[i]) ? <Leitung key={i} x0={masten[i]} x1={x} y={FAHRBAHN - 0.6} h={150} /> : <Li key={i} d={`M${z(masten[i])} ${GEHWEG - 130}Q${z((x + masten[i]) / 2)} ${GEHWEG - 112} ${z(x)} ${GEHWEG - 130}`} f={EISEN.grund} b={0.6} />))}
            {(stationen[k]?.wimpel || stationen[k - 1]?.wimpel) && masten.length > 1 && <Wimpel x0={masten[0]} x1={masten[1]} y={-168} tief={13} />}
            {stellen.map((x, i) => {
              const liste = spaet ? NACHT : p(x) > 0.6 ? LAND : p(x) > 0.1 ? VORORT : STADT
              const wunsch = liste[(saat + i * (liste.length % 3 ? 3 : 4)) % liste.length]
              const gewaehlt = fahrbar.has(wunsch) && !frei(x, 66) ? 'frau' : wunsch
              // Ein Carabao grast an Feldern und unter Bäumen, nie vor Türen und nie direkt neben einer Weide
              const name = gewaehlt === 'kinder' && (saat + i) % 3 === 2 && !amFeld(t.zeile, x) ? 'frau' : gewaehlt === 'karren' && hatSchild(t.zeile, x) ? 'hundmann' : gewaehlt === 'carabao' && !amFeld(t.zeile, x) ? 'frau' : gewaehlt === 'kokos' && (k + i) % 2 ? 'bauer' : gewaehlt
              if ((SPERRIG.has(name) && vorSzene(t.zeile, x)) || vorStand(t.zeile, x)) return null
              return sichtbar(x) && <g key={i} transform={`translate(${z(x)} ${fahrbar.has(name) ? FAHRBAHN + 2.6 : F + 1})`}>{DINGE[name](saat + i, linie, p(x))}</g>
            })}
          </g>
        )
      })}
      {stationen.map((o, i) => {
        const x = i * abstand
        if (!sichtbar(x, 260)) return null
        const land = o.prov > 0.5
        const rechts = Math.min(116, o.wz.rechts - 8)
        return (
          <g key={i}>
            {o.wege?.map((w, k) => <g key={k} transform={`translate(${x + WZ_DX} -110)`}><Wegende w={w} prov={o.prov} id={`wegende-${linie}-${i}-${k}`} /></g>)}
            {!o.wege && (o.weg || o.platz === 'wiese') && <Wegfuss k={o.weg ? [x + WZ_DX + o.weg[0] + 2.5, x + WZ_DX + o.weg[1] - 2.5] : pfadEnde(x + WZ_DX + o.wz.links - 34, x + WZ_DX + o.wz.rechts + 34)} sand={!!o.weg} unten={FAHRBAHN + o.prov * 4.4 - 1.4} />}
            {o.weg2 && <Wegfuss k={[x + WZ_DX + o.weg2[0] + 2.5, x + WZ_DX + o.weg2[1] - 2.5]} sand unten={FAHRBAHN + o.prov * 4.4 - 1.4} />}
            {!land && o.zebra !== false && <g transform={`translate(${x + o.wz.rechts + 2} ${F})`}><Laterne /></g>}
            {!land && o.wz.links + 22 < -210 && <g transform={`translate(${x + o.wz.links + 22} ${F})`}><Laterne /></g>}
            <g transform={`translate(${x + rechts} ${F + 2})`}><Wartegruppe i={i} linie={linie} land={o.prov > 0.4} /></g>
          </g>
        )
      })}
    </g>
  )
}
