// Was der Katalog zeigt: neue Gebäude (Bibliothek), der bisherige Baukasten zum Vergleich, die Wahrzeichen.
import type { ReactNode } from 'react'
import { PLAN } from './plan'
import { P } from '../src/strasse/farben'
import { BahayNaBato, NipaHuette } from '../src/strasse/figuren'
import { Haus, Kapilya, Mall, Schule, type Erdgeschoss, type HausPlan } from '../src/strasse/gebaeude'
import { spurenFuer } from '../src/strasse/abnutzung'
import { BAMBUS, NIPA } from '../src/strasse/strassenzug'
import { ArtDeco } from '../src/strasse/bauten/ArtDeco'
import { BatoZiegel } from '../src/strasse/bauten/BatoZiegel'
import { BetonSariSari } from '../src/strasse/bauten/BetonSariSari'
import { WAHRZEICHEN } from '../src/strasse/wahrzeichen'

export type Gruppe = 'neu' | 'bisher' | 'wahrzeichen'

export interface Eintrag {
  id: string
  name: string
  gruppe: Gruppe
  /** Ausdehnung links/rechts vom Fußpunkt und Höhe, in Szenen-Einheiten */
  links: number
  rechts: number
  hoehe: number
  bild: (patina: boolean) => ReactNode
  /** Vorbilder in referenzen/fotos/ */
  fotos?: string[]
  notiz?: string
}

const mittig = (b: number) => ({ links: -b / 2, rechts: b / 2 })

const plan = (unten: Erdgeschoss, name: string, rest: Partial<HausPlan> = {}): HausPlan => ({
  b: 64,
  stock: 2,
  farbe: P.ocker.grund,
  dachFarbe: P.petrol.schatten,
  dach: 'wellblech',
  unten,
  name,
  ware: 'allerlei',
  klima: true,
  waesche: false,
  ventilator: false,
  tank: false,
  korb: false,
  saat: 5,
  ...rest,
})

const haus = (id: string, name: string, p: HausPlan): Eintrag => ({
  id,
  name,
  gruppe: 'bisher',
  ...mittig(p.b),
  hoehe: 38 + (p.stock - 1) * 31 + 24,
  bild: (patina) => <Haus plan={p} spuren={patina ? spurenFuer(p.saat, 1) : undefined} />,
})

const BISHER: Eintrag[] = [
  haus('alt-laden', 'Laden, 3 Stockwerke', plan('laden', 'Mabuhay Hardware', { stock: 3, b: 70, dach: 'flach', tank: true })),
  haus('alt-sarisari', 'Sari-Sari-Store', plan('sarisari', 'Inday Store', { farbe: P.blau.licht, dachFarbe: P.rot.grund, waesche: true, saat: 12 })),
  haus('alt-bank', 'Bank', plan('bank', 'Bayanihan Bank', { farbe: P.creme.grund, dach: 'flach', saat: 8 })),
  haus('alt-wohnen', 'Wohnhaus', plan('wohnen', '', { stock: 1, b: 54, farbe: P.gruen.licht, dach: 'giebel', dachFarbe: P.terra.schatten, saat: 21 })),
  haus('alt-bambus', 'Bambushaus', plan('wohnen', '', { stock: 1, b: 50, farbe: BAMBUS[0], dach: 'giebel', dachFarbe: NIPA, saat: 17 })),
  { id: 'alt-bato', name: 'Bahay na Bato', gruppe: 'bisher', ...mittig(76), hoehe: 74, bild: () => <BahayNaBato b={70} /> },
  { id: 'alt-nipa', name: 'Nipa-Hütte', gruppe: 'bisher', ...mittig(60), hoehe: 66, bild: (p) => <NipaHuette b={50} alt={p} /> },
  { id: 'alt-kapilya', name: 'Kapelle', gruppe: 'bisher', ...mittig(60), hoehe: 84, bild: (p) => <Kapilya spuren={p ? spurenFuer(5, 1) : undefined} /> },
  { id: 'alt-schule', name: 'Schule', gruppe: 'bisher', ...mittig(184), hoehe: 90, bild: () => <Schule /> },
  { id: 'alt-mall', name: 'Mall', gruppe: 'bisher', ...mittig(214), hoehe: 110, bild: () => <Mall b={210} /> },
]

const vorbild = (id: string) => PLAN.find((p) => p.id === id)?.fotos

/** Phase 2 und 3: Hier kommen die neuen Gebäude aus src/strasse/bauten/ dazu. */
const NEU: Eintrag[] = [
  { id: 'bato-ziegel', name: 'Bahay na Bato aus Ziegel', gruppe: 'neu', links: -72, rechts: 72, hoehe: 119, bild: (p) => <BatoZiegel patina={p} />, fotos: vorbild('bato-ziegel') },
  { id: 'artdeco-stufengiebel', name: 'Art-déco-Haus mit Stufengiebel', gruppe: 'neu', links: -52, rechts: 52, hoehe: 127, bild: (p) => <ArtDeco patina={p} />, fotos: vorbild('artdeco-stufengiebel') },
  { id: 'beton-sarisari', name: 'Beton-Ladenhaus mit Sari-Sari-Store', gruppe: 'neu', links: -47, rechts: 47, hoehe: 119, bild: (p) => <BetonSariSari patina={p} />, fotos: vorbild('beton-sarisari') },
]

export const EINTRAEGE: Eintrag[] = [
  ...NEU,
  ...BISHER,
  ...Object.entries(WAHRZEICHEN).map(
    ([ort, w]): Eintrag => ({
      id: `wz-${ort}`,
      name: `${ort}: ${w.name}`,
      gruppe: 'wahrzeichen',
      links: w.links,
      rechts: w.rechts,
      hoehe: 250,
      bild: () => w.bild,
    }),
  ),
]
