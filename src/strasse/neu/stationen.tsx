// Was jede Station ausmacht: Wahrzeichen, Platz davor, Nachbarn links und rechts, Ufer, Vordergrund, Fernblick.
// Die Orte selbst (Reihenfolge, Zone, Küste) kommen aus dem Lernpfad und `orte.json`; hier steht nur das Bild.
// Neuer Ort: Eintrag in einer der Listen `ort1.tsx` … `ort5.tsx`. Fehlt er, erscheint eine schlichte Kapelle.
import type { ReactNode } from 'react'
import type { HaltInfo } from '../szenen'
import type { Zone } from '../strassenzug'
import type { Horizont } from './ferne'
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
import type { Region, Teil } from './zeile'

/** Bild einer Station; alles außer `wz` ist freiwillig */
export interface Ortsbild {
  /** Wahrzeichen: Ausdehnung links/rechts der Mitte, Fußlinie y = 0 */
  wz: { links: number; rechts: number; bild: ReactNode; /** bewegter Teil (fließendes Wasser), eigene kleine Ebene direkt darüber */ bewegt?: ReactNode }
  /** rückt das Wahrzeichen nach rechts, damit das Haltestellenschild nichts verdeckt */
  dx?: number
  platz?: Platzart
  /** Weg oder Hof von der Tür bis an die Fahrbahn (wege.tsx) */
  wege?: Weg[]
  /** eigenes Pflaster und eigene Möbel (vorplaetze.tsx), statt des schlichten Platzes aus `platz` */
  vorplatz?: Platzbild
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
  /** Fluss kreuzt hier die Straße (von, bis; von der Mitte der Station aus), dazu gehören `Flusslauf` und `Strassenbruecke` */
  furt?: [number, number]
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
  zone: Zone
  ufer: Ufer
  saat: number
  prov: number
  region: Region
  platz: Platzart
  /** wie stark das Wahrzeichen nachts von unten angestrahlt wird; 0 = gar nicht (Natur, Felder) */
  strahler: number
}

const REGION: Region[] = ['panay', 'panay', 'negros', 'capiz', 'nord']
const GUIMARAS = ['Jordan', 'Buenavista', 'Nueva Valencia']
const ORTE: Record<string, Ortsbild> = { ...ORTE_1, ...ORTE_2, ...ORTE_3, ...ORTE_4, ...ORTE_5 }
const FELDER: Feldart[] = ['reis', 'kanal', 'teich']
/** Hütten, Brücken und Bäume: nur ein paar schwache Lampen */
const SCHWACH: Record<string, number> = { Bago: 0.26, Dao: 0.26, Oton: 0.62, Passi: 0.6, Jordan: 0.6, Mambusao: 0.55, Ajuy: 0.4, 'San Dionisio': 0.4 }
/** Natur, Felder und einfache Hütten bleiben nachts im Mondlicht */
const OHNE_STRAHLER = ['Himamaylan', 'Kabankalan', 'Sipalay', 'Sigma', 'Dumarao', 'Dingle', 'Dumalag']
const LEER: Ortsbild = { wz: { links: -60, rechts: 60, bild: <Kapelle saat={1} b={88} /> } }

export function stationenDer(stufe: number, halte: HaltInfo[]): Station[] {
  let [schule, davor, rand] = [0, '', stufe]
  return halte.map((h, i) => {
    if (!h.grammatik) davor = h.ort
    const { zone, ufer, saat } = h.szene
    const schluessel = h.grammatik ? `${stufe}.${++schule}` : h.ort
    const b = { ...((h.grammatik ? SCHULEN[schluessel] : ORTE[schluessel]) ?? LEER), ...PLAETZE[schluessel] }
    const auto: Motiv | undefined = ufer === 'strand' ? strand(saat + i) : ufer === 'kai' ? kai(saat + i) : ufer === 'fluss' ? fluss(saat + i) : undefined
    const dx = b.dx ?? (h.grammatik ? 40 : 0)
    const feld = b.feld ?? (ufer === null && zone === 'provinz' ? FELDER[(saat + i) % 3] : undefined)
    return {
      ...b,
      // Zuckerrohr und reifer Reis reichen bis an die Straße, davor passt nichts
      vorne: feld === 'rohr' || feld === 'reif' ? 'nichts' : VORNE[schluessel] ?? (ufer === null ? AM_FELDRAND[rand++ % AM_FELDRAND.length] : undefined),
      wz: { links: b.wz.links + dx, rechts: b.wz.rechts + dx, bild: dx ? <g transform={`translate(${dx} 0)`}>{b.wz.bild}</g> : b.wz.bild, bewegt: b.wz.bewegt && <g transform={`translate(${dx} 0)`}>{b.wz.bewegt}</g> },
      key: `${stufe}/${i}`,
      ort: h.ort,
      strahler: OHNE_STRAHLER.includes(schluessel) ? 0 : SCHWACH[schluessel] ?? (h.grammatik ? (zone === 'provinz' ? 0.5 : 0.8) : 1),
      zone,
      ufer,
      saat: saat + i,
      prov: b.prov ?? (zone === 'stadt' ? 0 : zone === 'vorort' ? 0.22 : 1),
      region: GUIMARAS.includes(davor) ? 'guimaras' : (REGION[stufe - 1] ?? 'panay'),
      platz: b.platz ?? (zone === 'provinz' ? 'wiese' : ufer === 'kai' ? 'hafen' : 'garten'),
      tiefe: b.tiefe ?? (ufer === 'kai' ? 34 : ufer ? 20 : 0),
      motiv: b.motiv ?? auto,
      szene: b.szene,
      strahlt: b.strahlt && [b.strahlt[0] + dx, b.strahlt[1] + dx],
      feld,
    }
  })
}
