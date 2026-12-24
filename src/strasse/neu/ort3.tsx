// Linie 3: Negros Occidental. Zuckerrohr, Herrenhäuser, Häfen; im Hintergrund der Kanlaon.
import { abendstrand, mangrovensteg, riff, stapellauf } from './strandmotive'
import { faehrhafen, kutterflotte, zuckerkahn } from './hafenmotive'
import { flussBruecke } from './motive'
import type { Ortsbild } from './stationen'
import { BacolodMasken, BagoBruecke, BootsWerft, CadizHafen, FaehreTerminal, HimamaylanMangroven, KabankalanErnte, SagayTurm, SilayHaus, SipalayAbend, TalisayRuine, Zuckerbahn, Zuckermuehle } from './wz3'
import { ARTDECO, BATO, BETON, haus, KAUFHAUS, land } from './zeile'

export const ORTE_3: Record<string, Ortsbild> = {
  Bacolod: {
    wz: { links: -132, rechts: 136, bild: <BacolodMasken /> }, dx: 34, motiv: zuckerkahn, tiefe: 44, platz: 'plaza', wimpel: true, horizont: 'kanlaon',
    links: [ARTDECO, haus(58, 'baeckerei', ['wohnen', 'balkone'], 'baluster', 'rose', 'petrol', 81, { name: 'Sweet Smiles' })], rechts: [KAUFHAUS, BETON],
  },
  Talisay: {
    wz: { links: -156, rechts: 142, bild: <TalisayRuine /> }, dx: 32, platz: 'garten', horizont: 'kanlaon', zebra: false, vorn: ['rabatte', 'bank', 'wiese', 'rohrbund'],
    links: [{ art: 'mauer', b: 48, saat: 3 }, land('palmen', 4)], rechts: [land('rohr', 5), haus(60, 'garkueche', ['loggia'], 'walm', 'creme', 'rot', 82, { name: 'Garden Cafe' })],
  },
  Silay: {
    wz: { links: -150, rechts: 150, bild: <SilayHaus /> }, dx: 36, platz: 'garten', horizont: 'kanlaon',
    links: [BATO, haus(58, 'baeckerei', ['erker'], 'volute', 'gelb', 'petrol', 83, { name: 'El Ideal Bakes', text: '1920' })], rechts: [land('hacienda', 5), { art: 'garten', b: 44, saat: 7 }],
  },
  Victorias: {
    wz: { links: -156, rechts: 142, bild: <Zuckermuehle /> }, dx: 36, platz: 'erde', wege: [{ art: 'erde', x: 36, b: 20, bu: 32, fuss: 44, schwung: 3, hof: [{ x: 30, b: 110, von: -6, bis: 26 }], spur: true, saat: 5 }], horizont: 'kanlaon', prov: 0.5, feld: 'rohr', zebra: false,
    links: [land('rohrErnte', 3), land('halle', 6)], rechts: [haus(66, 'eisenwaren', ['wohnen'], 'blech', 'sand', 'blau', 84, { name: 'Mill Supply' }), land('holzB', 5)],
  },
  Cadiz: {
    wz: { links: -126, rechts: 130, bild: <CadizHafen /> }, dx: 30, motiv: kutterflotte, platz: 'hafen',
    links: [haus(60, 'garkueche', ['balkone'], 'terrasse', 'mint', 'rot', 85, { name: 'Seafood Grill' })], rechts: [{ art: 'block', verbund: 'blech', saat: 5, haeuser: [haus(52, 'eisenwaren', [], 'blech', 'petrol', 'ocker', 86, { name: 'Nets & Rope' }), haus(54, 'zu', ['wohnen'], 'blech', 'ocker', 'blau', 87)] }],
  },
  Sagay: {
    wz: { links: -122, rechts: 130, bild: <SagayTurm /> }, dx: 28, platz: 'sand', wege: [{ art: 'sand', x: 28, b: 13, bu: 22, fuss: 20, schwung: 5, rand: 'muscheln', saat: 13 }], prov: 0.6, motiv: riff,
    links: [land('bootsbock', 3), land('sari', 4)], rechts: [land('fischerB', 6), land('netze', 5)],
  },
  Bago: {
    wz: { links: -142, rechts: 142, bild: <BagoBruecke /> }, dx: 38, platz: 'gras', furt: [-62, 146], motiv: flussBruecke(-62, 146, 7), horizont: 'kanlaon', prov: 0.5, zebra: false,
    links: [land('bambus', 5), haus(60, 'garkueche', ['balkone'], 'schrift', 'blau', 'terra', 88, { name: 'River Grill' })], rechts: [land('weide', 6), land('hacienda', 8)],
  },
  'La Carlota': {
    wz: { links: -156, rechts: 150, bild: <Zuckerbahn /> }, dx: 40, platz: 'erde', wege: [{ art: 'erde', x: 40, y: 4, b: 18, bu: 28, fuss: 30, schwung: -4, hof: [{ x: 34, b: 106, von: -4, bis: 24 }], spur: true, pfuetze: [0.7, -0.9], saat: 10 }], horizont: 'muehle', prov: 0.6, feld: 'rohr', zebra: false,
    links: [land('halle', 7), land('rohr', 3)], rechts: [land('hacienda', 3), land('rohrErnte', 6)],
  },
  Himamaylan: {
    wz: { links: -136, rechts: 140, bild: <HimamaylanMangroven /> }, dx: 30, platz: 'gras', wege: [{ art: 'trampel', x: -59, y: 27, b: 14, bu: 20, fuss: -58, schwung: 0, saat: 3 }], prov: 0.55, motiv: mangrovensteg(4),
    links: [land('fischerC', 3), land('netze', 6)], rechts: [land('teichHuette', 5), haus(60, 'botika', ['wohnen'], 'walm', 'rose', 'gruen', 89, { name: 'Bayfront Botika' })],
  },
  Kabankalan: {
    wz: { links: -150, rechts: 146, bild: <KabankalanErnte /> }, dx: 32, platz: 'wiese', wege: [{ art: 'trampel', x: 60, y: 3, b: 13, bu: 21, fuss: 46, schwung: -5, spur: true, saat: 7 }], horizont: 'kanlaon', prov: 0.65, feld: 'reif',
    links: [land('muehle', 5), land('plane', 3)], rechts: [land('kuboD', 6), land('pumpe', 4), haus(58, 'zu', ['loggia'], 'baluster', 'gelb', 'rot', 90)],
  },
  Sipalay: {
    wz: { links: -130, rechts: 132, bild: <SipalayAbend /> }, dx: 28, platz: 'sand', wege: [{ art: 'sand', x: 28, b: 13, bu: 23, fuss: 36, schwung: -5, saat: 15 }], motiv: abendstrand, abend: true,
    links: [land('fischerA', 5), land('palmen', 3)], rechts: [land('kuboF', 7), land('bananen', 6)],
  },
  'San Carlos': {
    wz: { links: -130, rechts: 138, bild: <FaehreTerminal /> }, dx: 34, motiv: faehrhafen('SAN CARLOS STAR'), tiefe: 54, platz: 'hafen', horizont: 'insel',
    links: [haus(56, 'handy', ['band'], 'schrift', 'petrol', 'ocker', 91, { name: 'Travel & Load' })], rechts: [haus(62, 'garkueche', ['balkone'], 'baluster', 'terra', 'gruen', 92, { name: 'Port Eatery' }), { art: 'gasse', b: 16, saat: 4 }, haus(52, 'wohnen', ['wohnen'], 'blech', 'mint', 'blau', 93)],
  },
  Escalante: {
    wz: { links: -138, rechts: 142, bild: <BootsWerft /> }, dx: 32, platz: 'sand', wege: [{ art: 'sand', x: 32, b: 22, bu: 28, fuss: 26, schwung: 3, hof: [{ x: 32, b: 98, von: -6, bis: 23 }], spur: true, saat: 14 }], prov: 0.6, motiv: stapellauf,
    links: [land('fischgestell', 5), land('holzD', 4)], rechts: [land('bootsbock', 7), land('kuboA', 4)],
  },
}
