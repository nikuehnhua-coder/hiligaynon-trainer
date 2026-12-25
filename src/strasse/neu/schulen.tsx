// Die Schulen am Weg („Eskwelahan“): jede mit eigenem Vorbild (referenzen/QUELLEN.md) und eigener Umgebung.
// Schlüssel: „Schule “ + Ort davor.
import { BogenHighSchool, CentralSchool, College, KunstMusikSchule, ScienceHigh, Seefahrtschule, Tagesstaette } from './schulen-stadt'
import { GabaldonSchule } from './schulen-dorf'
import { FarmSchool, FreiluftKlasse, StrandSchule, TorHighSchool } from './schulen-land'
import { Akademie, Flussschule, InselKindergarten, MangrovenKlasse } from './schulen-insel'
import { Buecherei, HangSchule, MaskenWerkstatt, TechSchule, TurmSchule } from './schulen-negros'
import type { ReactNode } from 'react'
import { flussSchule } from './motive'
import { Baumrunde } from './dorfleben'
import { fischzaun, regatta, sandbank, sandburg, seetang, trockenplatz } from './strandmotive'
import { angler, badestelle, fischdampfer, schulkutter } from './hafenmotive'
import type { Ortsbild } from './stationen'
import { Beet } from './wege'
import { ARTDECO, BETON as BETONHAUS, haus, land } from './zeile'

const bild = (b: number, k: ReactNode, rest: Partial<Ortsbild> = {}): Ortsbild => ({ wz: { links: -b, rechts: b, bild: k }, platz: 'garten', ...rest })
const spiel: Ortsbild['vorn'] = ['spielplatz', 'bank', 'beet', 'raeder']

export const SCHULEN: Record<string, Ortsbild> = {
  // Linie 1: Stadt
  'Schule Molo': bild(144, <College />, { feld: 'blumen', szene: 2, platz: 'plaza', links: [haus(58, 'baeckerei', ['wohnen'], 'volute', 'blau', 'rot', 44, { name: 'Snack House', text: '1940' })], rechts: [haus(64, 'eisenwaren', ['band', 'band'], 'terrasse', 'gelb', 'petrol', 45, { name: 'School Supplies' })] }),
  'Schule La Paz': bild(146, <CentralSchool />, { feld: 'platz', platz: 'plaza', vorn: spiel, links: [{ art: 'mauer', b: 48, saat: 7 }], rechts: [haus(60, 'garkueche', ['balkone'], 'blech', 'mint', 'terra', 46, { name: 'Tapsi Corner' })] }),
  'Schule La Paz 2': bild(146, <BogenHighSchool />, { feld: 'see', links: [ARTDECO], rechts: [{ art: 'garten', b: 44, saat: 6 }] }),
  'Schule Mandurriao': bild(144, <KunstMusikSchule />, { motiv: flussSchule, platz: 'plaza', links: [BETONHAUS], rechts: [haus(62, 'kleider', ['loggia'], 'walm', 'rose', 'petrol', 47, { name: 'Dance Wear' })] }),
  'Schule Arevalo': bild(142, <Tagesstaette />, { motiv: regatta, vorn: spiel, links: [land('mango', 3)], rechts: [haus(58, 'baeckerei', [], 'walm', 'mint', 'rot', 48, { name: 'Sweet Buns' })] }),
  'Schule Lapuz': bild(142, <ScienceHigh />, { motiv: angler(1), platz: 'plaza', rechts: [{ art: 'mauer', b: 46, saat: 5 }] }),
  'Schule City Proper': bild(146, <Seefahrtschule />, { motiv: schulkutter, platz: 'hafen', zebra: true }),
  // Linie 2 und 3: rund um Iloilo und Guimaras (Schlüssel: Ort davor)
  'Schule Pavia': bild(144, <GabaldonSchule />, { platz: 'wiese', wege: [{ art: 'beton', x: 34, y: -1, b: 13, bu: 23, fuss: 30, schwung: 2, rand: 'blumensteine', saat: 5 }], prov: 0.6, links: [land('mango', 5)], rechts: [land('holzB', 4)] }),
  'Schule Cabatuan': bild(144, <FarmSchool />, { platz: 'wiese', wege: [{ art: 'erde', x: 8, b: 9, bu: 21, fuss: 14, schwung: -4, pfuetze: [0.62, 0.9], saat: 7, neben: <><Beet x={-40} y={18} b={62} g={0.85} art="bohnen" saat={5} /><Beet x={-46} y={27} b={66} g={1.05} art="salat" saat={3} /><Beet x={-54} y={36} b={72} g={1.25} art="kohl" saat={4} /><Beet x={62} y={18} b={64} g={0.85} art="mais" saat={2} /><Beet x={72} y={27} b={66} g={1.05} art="kohl" saat={8} /><Beet x={78} y={36} b={60} g={1.2} art="salat" saat={9} /></> }], prov: 0.7, vorn: ['gemuese', 'beet', 'zaun', 'huehner'], links: [land('bananen', 2)], rechts: [land('gemuese', 6)] }),
  'Schule Janiuay': bild(144, <TorHighSchool />, { prov: 0.22, platz: 'plaza', vorn: ['raeder', 'spielplatz', 'baum'], links: [land('sari', 4)], rechts: [{ art: 'garten', b: 50, saat: 9 }] }),
  'Schule Oton': bild(148, <FreiluftKlasse />, { motiv: trockenplatz, platz: 'erde', wege: [{ art: 'trampel', x: 40, b: 10, bu: 18, fuss: 34, schwung: 6, hof: [{ x: 42, b: 72, von: -8, bis: 15 }], saat: 4, neben: <><g transform="translate(-62 16)"><Baumrunde h={118} b={92} saat={5} /></g><g transform="translate(142 19)"><Baumrunde h={108} b={84} saat={8} /></g></> }], prov: 0.8, links: [land('kuboB', 3)], rechts: [land('bambus', 5)] }),
  'Schule Miag-ao': bild(142, <StrandSchule />, { motiv: sandburg, platz: 'sand', wege: [{ art: 'sand', x: 37, b: 12, bu: 23, fuss: 31, schwung: 4, rand: 'muscheln', saat: 6 }], prov: 0.7, links: [land('palmen', 3)], rechts: [land('fischerA', 4)] }),
  'Schule Jordan': bild(140, <Akademie />, { motiv: seetang, platz: 'garten', prov: 0.5, links: [land('holzC', 9)], rechts: [land('mango', 7)] }),
  'Schule Nueva Valencia': bild(150, <InselKindergarten />, { motiv: sandbank, platz: 'sand', wege: [{ art: 'sand', x: 14, b: 13, bu: 24, fuss: 24, schwung: -4, hof: [{ x: 52, b: 80, von: -8, bis: 14 }], rand: 'feldsteine', saat: 3 }], links: [land('bootsbock', 4)], rechts: [land('kuboD', 6)] }),
  // Linie 4: Negros
  'Schule Bacolod': bild(142, <Buecherei />, { motiv: angler(2), platz: 'plaza', links: [haus(60, 'baeckerei', ['erker'], 'walm', 'petrol', 'rot', 51, { name: 'Napoleones' })], rechts: [ARTDECO] }),
  'Schule Silay': bild(150, <MaskenWerkstatt />, { links: [land('holzD', 3)], rechts: [{ art: 'garten', b: 50, saat: 5 }], vorn: ['spielplatz', 'rabatte', 'bank'] }),
  'Schule Bago': bild(150, <Flussschule />, { motiv: badestelle, platz: 'wiese', wege: [{ art: 'beton', x: 40, b: 17, bu: 25, fuss: 36, schwung: -2, saat: 8 }], prov: 0.5, links: [land('holzC', 6)], rechts: [land('rohr', 4)] }),
  'Schule Kabankalan': bild(152, <HangSchule />, { platz: 'wiese', wege: [{ art: 'trampel', x: 19, b: 11, bu: 20, fuss: 27, schwung: -6, rand: 'feldsteine', saat: 9 }], prov: 0.7, vorn: ['rohrrand', 'gemuese', 'ziege', 'rohrbund'], links: [land('rohr', 7)], rechts: [land('kuboC', 5)] }),
  'Schule Escalante': bild(142, <MangrovenKlasse />, { motiv: fischzaun(3), platz: 'sand', wege: [{ art: 'sand', x: 44, y: 29, b: 14, bu: 21, fuss: 43, schwung: 0, saat: 12 }], prov: 0.7, links: [land('fischerC', 3)], rechts: [land('netze', 5), land('palmen', 8)] }),
  'Schule San Carlos': bild(148, <TechSchule />, { motiv: fischdampfer, tiefe: 46, platz: 'hafen', links: [haus(58, 'eisenwaren', ['wohnen'], 'blech', 'terra', 'blau', 53, { name: 'Marine Parts' })] }),
  // Linie 5: Capiz
  'Schule Pan-ay': bild(140, <TurmSchule />, { platz: 'gras', wege: [{ art: 'platten', x: 38, b: 19, bu: 26, fuss: 34, schwung: 3, rand: 'blumensteine', saat: 11 }], prov: 0.6, links: [land('teich', 4)], rechts: [land('holzA', 8)] }),
}
