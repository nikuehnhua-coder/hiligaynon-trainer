// Linie 1: Iloilo City. Wahrzeichen und Nachbarschaft je Station.
import { flussStadt, strandArevalo } from './motive'
import { P } from '../farben'
import { faehrhafen } from './hafenmotive'
import type { Ortsbild } from './stationen'
import { CalleReal, LaPazMarket, MandurriaoEsplanade, MoloChurch } from './wz1'
import { kaiContainerschiff } from './containerschiff'
import { LapuzHafen } from './hafenbauten'
import { ArevaloKirche, JaroCathedral } from './wahrzeichen'
import { ARTDECO, BATO, BETON, haus, KAUFHAUS } from './zeile'

export const ORTE_1: Record<string, Ortsbild> = {
  Jaro: {
    wz: { links: -86, rechts: 168, bild: <JaroCathedral /> },
    platz: 'plaza', wimpel: true,
    links: [
      haus(58, 'botika', ['bogen'], 'baluster', 'mint', 'gruen', 12, { name: 'Botika San Roque' }),
      { art: 'gasse', b: 14, saat: 3 },
      { art: 'block', verbund: 'arkade', saat: 4, laeden: ['kaffee', 'stoff', 'uhren', 'durchgang', 'stoff', 'zu'], haeuser: [
        haus(62, 'zu', ['balkone'], 'volute', 'gelb', 'ocker', 22, { text: '1928' }),
        haus(74, 'zu', ['loggia', 'bogen'], 'baluster', 'rose', 'petrol', 31),
        haus(54, 'zu', ['erker'], 'walm', 'creme', 'rot', 17),
      ] },
      KAUFHAUS,
      haus(66, 'garkueche', ['wohnen', 'wohnen'], 'terrasse', 'blau', 'rot', 41, { name: 'Tita Belen Eatery' }),
    ],
    rechts: [
      { art: 'block', verbund: 'beton', saat: 6, haeuser: [
        haus(60, 'baeckerei', ['band'], 'schrift', 'sand', 'rot', 8, { name: 'Panaderia Rita', text: 'Rialto' }),
        haus(52, 'handy', ['wohnen', 'band'], 'terrasse', 'petrol', 'ocker', 15, { name: 'Star Load' }),
      ] },
      { art: 'anbau', b: 25, saat: 6 },
      ARTDECO,
      { art: 'mauer', b: 44, saat: 9 },
      BATO,
    ],
  },
  Arevalo: {
    wz: { links: -114, rechts: 126, bild: <ArevaloKirche /> },
    platz: 'garten', motiv: strandArevalo,
    links: [
      { art: 'block', verbund: 'blech', saat: 3, haeuser: [
        haus(56, 'blumen', [], 'walm', 'gelb', 'petrol', 7, { name: "Rosa's" }),
        haus(60, 'blumen', ['erker'], 'blech', 'mint', 'rot', 21, { name: 'Lirio Flowers' }),
      ] },
      { art: 'mauer', b: 46, saat: 5 },
      BATO,
      { art: 'garten', b: 58, saat: 4 },
    ],
    rechts: [
      haus(62, 'garkueche', ['loggia'], 'walm', 'creme', 'rot', 14, { name: 'Nanay Puring' }),
      { art: 'bruecke', b: 44, saat: 8 },
      BETON,
      { art: 'garten', b: 62, saat: 7 },
      haus(66, 'wohnen', ['wohnen'], 'blech', 'gruen', 'holz', 26),
    ],
  },
  Lapuz: {
    wz: { links: -162, rechts: 188, bild: <LapuzHafen /> }, dx: 20,
    platz: 'hafen', tiefe: 68, motiv: kaiContainerschiff, weite: [-360, 680], becken: 60, zebra: false,
    links: [
      haus(64, 'eisenwaren', ['band'], 'terrasse', 'terra', 'blau', 10, { name: 'Mabuhay Hardware' }),
      { art: 'anbau', b: 26, saat: 5 },
      haus(70, 'zu', ['balkone', 'balkone'], 'volute', 'mint', 'petrol', 25, { name: 'Lucky Star', text: '1934' }),
      haus(58, 'garkueche', ['wohnen'], 'blech', 'gelb', 'gruen', 19, { name: "Lolo Ben's" }),
      { art: 'gasse', b: 13, saat: 6 },
    ],
    rechts: [
      haus(60, 'kleider', ['wohnen', 'wohnen'], 'terrasse', 'blau', 'terra', 33, { name: 'Ukay-Ukay' }),
      haus(56, 'tor', ['loggia'], 'blech', 'sand', 'rot', 28),
      { art: 'anbau', b: 24, saat: 4 },
      BETON,
      ARTDECO,
    ],
  },
  Molo: {
    wz: { links: -106, rechts: 150, bild: <MoloChurch /> }, feld: 'see',
    platz: 'garten',
    links: [
      BATO,
      { art: 'mauer', b: 50, saat: 4 },
      haus(64, 'blumen', ['erker'], 'walm', 'rose', 'petrol', 13, { name: 'Candle & Bloom' }),
    ],
    rechts: [
      { art: 'garten', b: 40, saat: 5 },
      haus(74, 'garkueche', ['loggia', 'bogen'], 'baluster', 'gruen', 'holz', 23, { name: 'Pancit Molo House' }),
      { art: 'gasse', b: 13, saat: 7 },
      haus(56, 'baeckerei', ['balkone'], 'volute', 'gelb', 'rot', 9, { name: 'Biscocho Corner', text: '1919' }),
    ],
    vorn: ['rabatte', 'bank', 'laterne', 'beet'],
  },
  'La Paz': {
    wz: { links: -146, rechts: 152, bild: <LaPazMarket /> }, dx: 34, feld: 'pflaster',
    platz: 'plaza', wimpel: true,
    links: [
      { art: 'block', verbund: 'blech', saat: 8, haeuser: [
        haus(62, 'garkueche', ['wohnen'], 'schrift', 'mint', 'rot', 16, { name: "Tito Bert's", text: 'Batchoy' }),
        haus(56, 'eisenwaren', ['band'], 'terrasse', 'sand', 'blau', 27, { name: 'Visayan Tools' }),
      ] },
      { art: 'anbau', b: 26, saat: 3 },
    ],
    rechts: [
      haus(58, 'garkueche', ['balkone'], 'volute', 'blau', 'ocker', 18, { name: 'Noodle Corner', text: '1938' }),
      haus(66, 'botika', ['wohnen', 'band'], 'terrasse', 'rose', 'gruen', 29, { name: 'Health Plus' }),
      { art: 'gasse', b: 14, saat: 5 },
    ],
    vorn: ['raeder', 'kiosk', 'tonne', 'bank'],
  },
  Mandurriao: {
    wz: { links: -136, rechts: 146, bild: <MandurriaoEsplanade /> }, dx: 28,
    motiv: flussStadt, platz: 'plaza', zebra: true,
    links: [
      BETON,
      { art: 'bruecke', b: 46, saat: 3 },
      haus(70, 'baeckerei', ['band', 'band'], 'schrift', 'petrol', 'ocker', 32, { name: 'Morning Brew', text: 'Riverside' }),
    ],
    rechts: [
      haus(66, 'kleider', ['band', 'wohnen'], 'terrasse', 'creme', 'petrol', 35, { name: 'Linen & Co.' }),
      { art: 'mauer', b: 44, saat: 6 },
      ARTDECO,
    ],
  },
  'City Proper': {
    wz: { links: -158, rechts: 164, bild: <CalleReal /> }, dx: 44,
    motiv: faehrhafen('ILOILO EXPRESS', P.petrol.grund), tiefe: 54, platz: 'plaza', zebra: true, wimpel: true,
    links: [
      haus(62, 'zu', ['bogen', 'band'], 'baluster', 'terra', 'petrol', 37, { name: 'Royal Watches' }),
      { art: 'gasse', b: 13, saat: 9 },
      ARTDECO,
    ],
    rechts: [
      haus(58, 'handy', ['loggia', 'wohnen'], 'baluster', 'mint', 'rot', 39, { name: 'Phone Plaza' }),
      haus(70, 'kleider', ['erker', 'erker'], 'walm', 'gelb', 'blau', 11, { name: 'Moda Royale' }),
      { art: 'anbau', b: 25, saat: 8 },
    ],
  },
}
