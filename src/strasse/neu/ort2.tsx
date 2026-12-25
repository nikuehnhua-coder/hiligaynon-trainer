// Linie 2 und 3: rund um Iloilo und Guimaras. Wahrzeichen und Nachbarschaft je Station.
import { anleger, bootsreihe, felsbucht, inselboote, netzzug, reusen, fischfang, volleyball } from './strandmotive'
import type { Ortsbild } from './stationen'
import { GuisiTurm } from './leuchttuerme'
import { CampoSanto, Guimbal, Janiuay, JordanMangos, Miagao, RocaEncantada, SantaBarbara, Tigbauan } from './wz2'
import { CabatuanKirche, PaviaKirche } from './kirchen'
import { Reisebene } from './reisebene'
import { flussmuendung, SalzSibunag, WindparkSanLorenzo, WINDPARK } from './guimaras'
import { OtonMarkt } from './markt'
import { ARTDECO, BATO, haus, land } from './zeile'

export const ORTE_2: Record<string, Ortsbild> = {
  Pavia: {
    wz: { links: -112, rechts: 336, bild: <><Reisebene l={122} r={328} /><PaviaKirche /></> }, dx: 12, platz: 'wiese', wege: [{ art: 'beton', x: 0, y: 2, b: 40, bu: 46, fuss: 0, schwung: 0, saat: 3 }], prov: 0.55, belebt: true, strahlt: [-88, 88],
    links: [land('muehle', 3), { art: 'garten', b: 46, saat: 5 }], rechts: [land('kuboB', 4), haus(60, 'garkueche', ['wohnen'], 'blech', 'mint', 'rot', 61, { name: 'Rice & Grill' })],
  },
  'Santa Barbara': {
    wz: { links: -132, rechts: 184, bild: <SantaBarbara /> }, dx: 34, platz: 'garten', wimpel: true, vorn: ['wiese', 'bank', 'rabatte', 'baum'],
    links: [BATO, land('mango', 5)], rechts: [haus(62, 'baeckerei', ['erker'], 'walm', 'creme', 'gruen', 62, { name: 'Liberty Bakery' }), land('bambus', 6)],
  },
  Cabatuan: {
    wz: { links: -154, rechts: 126, bild: <CabatuanKirche /> }, dx: 22, platz: 'plaza', vorn: ['huehner', 'baum', 'bank', 'gemuese'],
    links: [haus(58, 'zu', ['loggia'], 'volute', 'gelb', 'petrol', 63, { name: 'Trading Post', text: '' }), land('haehne', 4)], rechts: [land('holzC', 7), land('runde', 5)],
  },
  Janiuay: {
    wz: { links: -146, rechts: 150, bild: <Janiuay /> }, dx: 30, platz: 'wiese', wege: [{ art: 'altstein', x: 30, b: 20, bu: 27, fuss: 24, schwung: 3, saat: 4 }], prov: 0.45, feld: 'blumen', zebra: false,
    links: [haus(56, 'blumen', [], 'walm', 'rose', 'gruen', 64, { name: 'Candles & Flowers' }), land('bambus', 3)], rechts: [land('kapelleG', 6), land('holzB', 3)],
  },
  Oton: {
    wz: { links: -146, rechts: 262, bild: <OtonMarkt /> }, dx: 38, motiv: fischfang, platz: 'plaza', belebt: true, strahlt: [-136, 180],
    links: [haus(60, 'zu', ['erker'], 'walm', 'creme', 'ocker', 66, { name: 'Rice Dealer' }), { art: 'mauer', b: 44, saat: 5 }], rechts: [ARTDECO, land('palmen', 5)],
  },
  Tigbauan: {
    wz: { links: -122, rechts: 152, bild: <Tigbauan /> }, dx: 14, motiv: reusen, platz: 'garten',
    links: [land('fischgestell', 4), haus(60, 'garkueche', ['balkone'], 'blech', 'blau', 'rot', 67, { name: 'Grilled Fish' })], rechts: [land('fischerB', 5), land('mango', 8)],
  },
  Guimbal: {
    wz: { links: -114, rechts: 140, bild: <Guimbal /> }, dx: 12, motiv: bootsreihe, platz: 'garten', wimpel: true,
    links: [haus(66, 'wohnen', ['erker'], 'walm', 'gruen', 'holz', 68), land('runde', 6)], rechts: [land('holzD', 4), { art: 'garten', b: 46, saat: 8 }, haus(56, 'baeckerei', ['wohnen'], 'baluster', 'rose', 'petrol', 69, { name: 'Butong Bakes' })],
  },
  'Miag-ao': {
    wz: { links: -136, rechts: 130, bild: <Miagao /> }, dx: 24, motiv: volleyball, bucht: [-250, 130, 17], platz: 'plaza',
    links: [haus(62, 'kleider', ['loggia'], 'baluster', 'petrol', 'rot', 70, { name: 'Handwoven' }), land('bananen', 4)], rechts: [BATO, land('kuboE', 6)],
  },
  'San Joaquin': {
    wz: { links: -140, rechts: 112, bild: <CampoSanto /> }, dx: 22, motiv: netzzug, platz: 'wiese', wege: [{ art: 'platten', x: 24, y: -1, b: 30, bu: 31, fuss: 22, schwung: 2, saat: 9 }],
    links: [land('ziegen', 5), land('kuboA', 6)], rechts: [land('netze', 7), land('fischerA', 8), land('palmen', 9)],
  },
  Jordan: {
    wz: { links: -124, rechts: 140, bild: <JordanMangos /> }, dx: 26, motiv: anleger('GUIMARAS'), platz: 'erde', wege: [{ art: 'erde', x: 26, b: 14, bu: 25, fuss: 32, schwung: 4, hof: [{ x: 28, b: 88, von: -6, bis: 23 }], saat: 8 }], prov: 0.5, zebra: false,
    links: [land('plantage', 3)], rechts: [haus(58, 'garkueche', [], 'walm', 'gelb', 'gruen', 71, { name: 'Mango Shake' }), land('mangostand', 6)],
  },
  Buenavista: {
    wz: { links: -118, rechts: 122, bild: <RocaEncantada /> }, dx: 20, motiv: inselboote, platz: 'sand', wege: [{ art: 'sand', x: 40, y: 5, b: 11, bu: 23, fuss: 34, schwung: -4, rand: 'feldsteine', saat: 2 }],
    links: [land('bootsbock', 4), land('kuboF', 5)], rechts: [land('fischerC', 6), land('mango', 9)],
  },
  'San Lorenzo': {
    wz: { links: -176, rechts: 206, bild: <WindparkSanLorenzo />, raeder: WINDPARK }, dx: 30, platz: 'gras', feld: 'reis', wege: [{ art: 'erde', x: 52, y: 3, b: 3, bu: 11, fuss: 66, schwung: 5, saat: 5 }],
    links: [land('kuboE', 11)], rechts: [land('gemuese', 13), land('holzB', 14)],
  },
  Sibunag: {
    wz: { links: -158, rechts: 204, bild: <SalzSibunag /> }, dx: 34, motiv: flussmuendung, platz: 'gras', strahlt: [-112, 44], wege: [{ art: 'erde', x: 0, y: 2, b: 20, bu: 26, fuss: 6, schwung: 3, hof: [{ x: 0, b: 86, von: -5, bis: 12 }], saat: 7 }],
    links: [land('fischerB', 15), land('palmen', 16)], rechts: [land('bananen', 17), land('fischerA', 18)],
  },
  'Nueva Valencia': {
    wz: { links: -140, rechts: 142, bild: <GuisiTurm /> }, dx: 26, motiv: felsbucht, platz: 'gras', wege: [{ art: 'trampel', x: -14, y: 5, b: 17, bu: 24, fuss: 0, schwung: -5, saat: 5 }],
    links: [land('payag', 3), land('palmen', 6)], rechts: [land('waesche', 7), land('kuboC', 8)],
  },
}
