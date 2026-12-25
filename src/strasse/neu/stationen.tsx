// Was jede Station ausmacht: Wahrzeichen, Platz davor, Nachbarn links und rechts, Ufer, Vordergrund, Fernblick.
// Die Orte selbst (Reihenfolge, Zone, Küste) kommen aus dem Lernpfad und `orte.json`; hier steht nur das Bild.
// Neuer Ort: Eintrag in einer der Listen `ort1.tsx` … `ort5.tsx`. Fehlt er, erscheint eine schlichte Kapelle.
import type { ReactNode } from 'react'
import type { HaltInfo } from '../szenen'
import type { Zone } from '../strassenzug'
import type { Horizont } from './ferne'
import type { Windrad } from './guimaras'
import { fluss, kai, strand, type Motiv } from './motive'
import { ORTE_1 } from './ort1'
import { ORTE_2 } from './ort2'
import { ORTE_3 } from './ort3'
import { ORTE_4 } from './ort4'
import { ORTE_5 } from './ort5'
import { PLAETZE } from './plaetze'
import { Kapelle } from './provinz'
import { SCHULEN } from './schulen'
import type { Platzart } from './strasse'
import type { Ufer } from './ufer'
import type { Feldart, Vorn } from './vordergrund'
import { AM_FELDRAND, VORNE, type Vorderbild } from './wiesenszenen'
import type { Lampenart, Platzbild } from './vorplaetze'
import type { Weg } from './wege'
import type { Flach } from './weite'
import type { Region, Teil } from './zeile'

/** Bild einer Station; alles außer `wz` ist freiwillig */
export interface Ortsbild {
  /** Wahrzeichen: Ausdehnung links/rechts der Mitte, Fußlinie y = 0 */
  wz: { links: number; rechts: number; bild: ReactNode; /** bewegter Teil (fließendes Wasser), eigene kleine Ebene direkt darüber */ bewegt?: ReactNode; /** drehende Windräder, jedes eine eigene Ebene (guimaras.tsx) */ raeder?: Windrad[] }
  /** rückt das Wahrzeichen nach rechts, damit das Haltestellenschild nichts verdeckt */
  dx?: number
  platz?: Platzart
  /** Weg oder Hof von der Tür bis an die Fahrbahn (wege.tsx) */
  wege?: Weg[]
  /** eigenes Pflaster und eigene Möbel (vorplaetze.tsx), statt des schlichten Platzes aus `platz` */
  vorplatz?: Platzbild
  /** Hänge hinter Wahrzeichen und Nachbarhäusern, bis 340 zu beiden Seiten: damit ein Hügel oder Fels nie allein auf der Wiese steht. y wie beim Wahrzeichen */
  hang?: ReactNode
  /** weite, flache Landschaft hinter der Straße statt Häuserzeile und Wiese (weite.tsx) */
  flach?: Flach
  /** Zufahrt: abgesenkter Bordstein von–bis (Koordinaten wie bei den Wegen) */
  einfahrt?: [number, number]
  /** Laternen am Gehweg; x von der Haltestelle aus */
  laternen?: { art: Lampenart; x: number }[]
  /** Lage des Zebrastreifens von der Haltestelle aus */
  zebraBei?: number
  /** Nachbarn vom Wahrzeichen aus nach außen */
  links?: Teil[]
  rechts?: Teil[]
  /** so weit senkt sich die Kamera, damit vorn mehr Wasser zu sehen ist */
  tiefe?: number
  motiv?: Motiv
  /** Reichweite des Motivs links und rechts der Mitte, wenn es länger ist als 300 (PANAY STAR in Lapuz) */
  weite?: [number, number]
  /** so viel früher beginnt der Kai links vom Halt, wenn das Hafenbecken länger sein muss */
  becken?: number
  vorn?: Vorn[]
  /** zusammenhängende Szene vorn auf der Wiese (wiesenszenen.tsx) */
  vorne?: Vorderbild
  /** durchgehendes Feld im Vordergrund (Land, ohne Meer) */
  feld?: Feldart
  /** eigene Leute-Szene im Feld (feldszenen.tsx), damit sich Felder nicht wiederholen */
  szene?: number
  horizont?: Horizont
  /** Zeigt tagsüber den Sonnenuntergang */
  abend?: boolean
  /** 0 = Stadt, 1 = Provinz; sonst nach Zone */
  prov?: number
  zebra?: boolean
  /** breiterer Strand an dieser Stelle: [von, bis, Tiefe] */
  bucht?: [number, number, number]
  wimpel?: boolean
  /** der Platz hat schon genug eigene Leute: keine Wartegruppe am Gehweg */
  belebt?: boolean
  /** Teil des Wahrzeichens, den die Strahler nachts treffen (ohne `dx`), wenn daneben Feld oder Platz dazugehört */
  strahlt?: [number, number]
}
export interface Station extends Ortsbild {
  key: string
  ort: string
  /** der Ort selbst, bei Schulen der Ort davor */
  gruppe: string
  zone: Zone
  ufer: Ufer
  saat: number
  prov: number
  region: Region
  platz: Platzart
  /** wie stark das Wahrzeichen nachts von unten angestrahlt wird; 0 = gar nicht (Natur, Felder) */
  strahler: number
}

const REGION: Region[] = ['panay', 'panay', 'guimaras', 'negros', 'capiz', 'nord']
/** Landschaft je Linie (Berge, Wolken, Fahrzeuge): 1 Iloilo City, 2 Panay, 3 Negros, 4 Capiz, 5 Nord-Iloilo, 6 Guimaras */
export const landschaftVon = (linie: number) => [1, 2, 6, 3, 4, 5][linie - 1] ?? linie
const ORTE: Record<string, Ortsbild> = { ...ORTE_1, ...ORTE_2, ...ORTE_3, ...ORTE_4, ...ORTE_5 }
const FELDER: Feldart[] = ['reis', 'kanal', 'teich']
/** Hütten, Brücken und Bäume: nur ein paar schwache Lampen */
const SCHWACH: Record<string, number> = { Dao: 0.7, Sigma: 0.7, Oton: 0.62, Passi: 0.6, Jordan: 0.6, Sibunag: 0.55, Mambusao: 0.85, Ajuy: 0.4, 'San Dionisio': 0.4 }
/** Natur, Felder und einfache Hütten bleiben nachts im Mondlicht */
const OHNE_STRAHLER = ['Himamaylan', 'Kabankalan', 'Pilar', 'Concepcion', 'Sipalay', 'San Lorenzo', 'Dumarao', 'Dingle', 'Dumalag']
const LEER: Ortsbild = { wz: { links: -60, rechts: 60, bild: <Kapelle saat={1} b={88} /> } }

export function stationenDer(linie: number, halte: HaltInfo[]): Station[] {
  let [schule, davor, rand] = [0, '', linie]
  return halte.map((h, i) => {
    if (!h.grammatik) [davor, schule] = [h.ort, 0]
    else schule++
    const { zone, ufer, saat, nr } = h.szene
    const schluessel = h.grammatik ? `Schule ${davor}${schule > 1 ? ` ${schule}` : ''}` : h.ort
    const b = { ...((h.grammatik ? SCHULEN[schluessel] : ORTE[schluessel]) ?? LEER), ...PLAETZE[schluessel] }
    const auto: Motiv | undefined = ufer === 'strand' ? strand(saat + nr) : ufer === 'kai' ? kai(saat + nr) : ufer === 'fluss' ? fluss(saat + nr) : undefined
    const dx = b.dx ?? (h.grammatik ? 40 : 0)
    const feld = b.feld ?? (ufer === null && zone === 'provinz' ? FELDER[(saat + nr) % 3] : undefined)
    return {
      ...b,
      // Zuckerrohr und reifer Reis reichen bis an die Straße, davor passt nichts
      vorne: feld === 'rohr' || feld === 'reif' ? 'nichts' : VORNE[schluessel] ?? (ufer === null ? AM_FELDRAND[rand++ % AM_FELDRAND.length] : undefined),
      wz: { links: b.wz.links + dx, rechts: b.wz.rechts + dx, bild: dx ? <g transform={`translate(${dx} 0)`}>{b.wz.bild}</g> : b.wz.bild, raeder: b.wz.raeder?.map((q) => ({ ...q, x: q.x + dx })), bewegt: b.wz.bewegt && <g transform={`translate(${dx} 0)`}>{b.wz.bewegt}</g> },
      key: `${linie}/${i}`,
      gruppe: davor,
      ort: h.ort,
      strahler: OHNE_STRAHLER.includes(schluessel) ? 0 : SCHWACH[schluessel] ?? (h.grammatik ? (zone === 'provinz' ? 0.5 : 0.8) : 1),
      zone,
      ufer,
      saat: saat + nr,
      prov: b.prov ?? (zone === 'stadt' ? 0 : zone === 'vorort' ? 0.22 : 1),
      region: REGION[linie - 1] ?? 'panay',
      platz: b.platz ?? (zone === 'provinz' ? 'wiese' : ufer === 'kai' ? 'hafen' : 'garten'),
      tiefe: b.tiefe ?? (ufer === 'kai' ? 34 : ufer ? 20 : 0),
      motiv: b.motiv ?? auto,
      szene: b.szene,
      strahlt: b.strahlt && [b.strahlt[0] + dx, b.strahlt[1] + dx],
      feld,
    }
  })
}
