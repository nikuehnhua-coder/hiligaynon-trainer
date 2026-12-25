// Linie 6: Nord-Iloilo von Passi bis hinauf zu den Inseln. Kirchen, Fischteiche, Häfen, Leuchttürme.
import { lampenboot, lkwFaehre } from './hafenmotive'
import { fangtag, kajaks, netzkaefige, zwillingsinseln } from './strandmotive'
import type { Ortsbild } from './stationen'
import { DumangasHafen, EstanciaHalle } from './hafenbauten2'
import { AnilaoKirche, BanateKirche, BarotacViejo, Regenbaum, SaraRathaus } from './wz5'
import { BuchtBoote, PanDeAzucar } from './wz-concepcion'
import { GigantesTurm } from './leuchttuerme'
import { Umladestation } from './zucker'
import { AjuyTeiche, BarotacPferd, DingleHoehle } from './wz5b'
import { ARTDECO, BATO, haus, land } from './zeile'

export const ORTE_5: Record<string, Ortsbild> = {
  Passi: {
    wz: { links: -184, rechts: 152, bild: <Umladestation /> }, dx: 30, platz: 'erde', wege: [{ art: 'erde', x: 30, b: 16, bu: 30, fuss: 22, schwung: -3, hof: [{ x: 26, b: 104, von: -6, bis: 27 }], spur: true, pfuetze: [0.66, 0.9], saat: 6 }], prov: 0.6, feld: 'rohr',
    links: [land('halle', 4)], rechts: [land('rohrErnte', 5), haus(64, 'eisenwaren', ['wohnen'], 'blech', 'terra', 'blau', 65, { name: 'Farm Supply' })],
  },
  Dingle: {
    wz: { links: -138, rechts: 142, bild: <DingleHoehle /> }, dx: 32, platz: 'wiese', wege: [{ art: 'altstein', x: 32, y: 2, b: 14, bu: 23, fuss: 26, schwung: 5, saat: 6 }], feld: 'kanal',
    links: [land('gemuese', 4), land('kuboE', 5)], rechts: [land('bambus', 6), land('stand', 7), land('holzA', 8)],
  },
  'Barotac Nuevo': {
    wz: { links: -140, rechts: 146, bild: <BarotacPferd /> }, dx: 34, platz: 'garten', feld: 'blumen', szene: 1,
    links: [haus(60, 'kleider', ['band'], 'schrift', 'blau', 'ocker', 113, { name: 'Goal Sports' }), { art: 'mauer', b: 44, saat: 4 }], rechts: [land('runde', 5), haus(56, 'garkueche', ['erker'], 'walm', 'creme', 'petrol', 114, { name: 'Team Canteen' })],
  },
  Dumangas: {
    wz: { links: -156, rechts: 160, bild: <DumangasHafen /> }, dx: 40, platz: 'hafen', motiv: lkwFaehre, tiefe: 54,
    links: [haus(58, 'eisenwaren', ['wohnen'], 'blech', 'terra', 'petrol', 115, { name: 'Truck Parts' })], rechts: [haus(60, 'garkueche', [], 'blech', 'mint', 'rot', 116, { name: 'Driver Stop' }), land('netze', 6)],
  },
  Anilao: {
    wz: { links: -146, rechts: 150, bild: <AnilaoKirche /> }, dx: 32, platz: 'garten', feld: 'reis', szene: 2, vorn: ['bank', 'rabatte', 'baum', 'spielplatz'],
    links: [haus(58, 'baeckerei', ['wohnen'], 'volute', 'terra', 'gruen', 117, { name: 'Morning Bread', text: '1938' }), land('mango', 5)], rechts: [land('holzB', 6), land('hacienda', 7)],
  },
  Banate: {
    wz: { links: -138, rechts: 140, bild: <BanateKirche /> }, dx: 22, platz: 'garten', motiv: fangtag, prov: 0.22,
    links: [land('fischerB', 4), haus(58, 'zu', ['balkone'], 'walm', 'petrol', 'ocker', 118)], rechts: [land('fischgestell', 5), land('fischerC', 6)],
  },
  'Barotac Viejo': {
    wz: { links: -136, rechts: 134, bild: <BarotacViejo /> }, dx: 24, platz: 'plaza', feld: 'reif', szene: 2,
    links: [ARTDECO, land('bananen', 4)], rechts: [land('kapelleB', 5), haus(60, 'botika', ['loggia'], 'baluster', 'sand', 'rot', 119, { name: 'Old Town Botika' })],
  },
  Ajuy: {
    wz: { links: -152, rechts: 154, bild: <AjuyTeiche /> }, dx: 38, platz: 'gras', wege: [{ art: 'erde', x: 40, y: -9, b: 9, bu: 21, fuss: 44, schwung: 4, vorn: true, saat: 4 }], motiv: netzkaefige,
    links: [land('teichHuette', 4), land('fischerA', 6)], rechts: [land('teich', 5), land('payag', 7)],
  },
  Concepcion: {
    wz: { links: -222, rechts: 222, bild: <PanDeAzucar />, bewegt: <BuchtBoote /> }, dx: 6, platz: 'sand', wege: [{ art: 'sand', x: 122, y: 12, b: 18, bu: 26, fuss: 126, schwung: 3, saat: 20 }], motiv: kajaks,
    links: [land('bootsbock', 5), land('kuboF', 4)], rechts: [land('sari', 6), land('netze', 8)],
  },
  Sara: {
    wz: { links: -126, rechts: 128, bild: <SaraRathaus /> }, dx: 34, platz: 'plaza', wimpel: true, feld: 'pflaster',
    links: [haus(60, 'handy', ['bogen'], 'schrift', 'rose', 'blau', 120, { name: 'Phone Hub' }), haus(54, 'wohnen', ['erker'], 'walm', 'gelb', 'holz', 121)], rechts: [BATO, land('hall', 5)],
  },
  'San Dionisio': {
    wz: { links: -142, rechts: 146, bild: <Regenbaum /> }, dx: 36, platz: 'wiese', wege: [{ art: 'trampel', x: 36, y: 3, b: 12, bu: 19, fuss: 28, schwung: 6, saat: 21 }], feld: 'reis', szene: 3,
    links: [land('ziegen', 6), land('kuboA', 5)], rechts: [land('pumpe', 7), land('kuboD', 8), land('haehne', 4)],
  },
  Estancia: {
    wz: { links: -146, rechts: 130, bild: <EstanciaHalle /> }, dx: 34, platz: 'hafen', motiv: lampenboot, tiefe: 50,
    links: [haus(58, 'eisenwaren', ['wohnen'], 'blech', 'petrol', 'ocker', 122, { name: 'Ropes & Ice' })], rechts: [haus(62, 'garkueche', ['balkone'], 'terrasse', 'ocker', 'blau', 123, { name: 'Fresh Catch' }), land('bootsbock', 7)],
  },
  Carles: {
    wz: { links: -140, rechts: 146, bild: <GigantesTurm /> }, dx: 34, platz: 'gras', wege: [{ art: 'trampel', x: 90, y: 4, b: 11, bu: 19, fuss: 94, schwung: 2, rand: 'feldsteine', saat: 6 }], motiv: zwillingsinseln, horizont: 'insel',
    links: [land('palmen', 6), land('fischerC', 5)], rechts: [land('bootsbock', 8), land('kuboC', 7)],
  },
}
