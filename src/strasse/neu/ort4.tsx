// Linie 5: Capiz. Fischteiche, Muscheln, Fischerdörfer, dann Hügel und Bambus im Inland.
import { muschelplatz, fischmarkt, hebenetz } from './strandmotive'
import type { Ortsbild } from './stationen'
import { flussBruecke } from './motive'
import { CapizWerkstatt, MambusaoBambus, PanayGlocke, PilarBucht, SigmaStroemung, SigmaWasserfall, TapazHaus } from './wz4'
import { DaoBruecke, DumaraoHuegel } from './wz4b'
import { RoxasKathedrale } from './wz-roxas'
import { ARTDECO, BATO, BETON, haus, land } from './zeile'

export const ORTE_4: Record<string, Ortsbild> = {
  'Roxas City': {
    wz: { links: -96, rechts: 158, bild: <RoxasKathedrale /> }, dx: 6, motiv: fischmarkt, platz: 'plaza', wimpel: true,
    links: [ARTDECO, haus(58, 'garkueche', ['balkone', 'wohnen'], 'terrasse', 'petrol', 'rot', 101, { name: 'Baybay Grill' })], rechts: [BETON, haus(60, 'blumen', ['erker'], 'walm', 'rose', 'gruen', 102, { name: 'Pearl & Shell' })],
  },
  Panay: {
    wz: { links: -130, rechts: 146, bild: <PanayGlocke /> }, dx: 34, platz: 'garten', feld: 'teich', vorn: ['bank', 'muscheln', 'baum', 'rabatte'],
    links: [BATO, land('teich', 4)], rechts: [haus(60, 'baeckerei', ['loggia'], 'volute', 'gelb', 'rot', 103, { name: 'Big Bell Bakery', text: '1878' }), land('fischerB', 5)],
  },
  Pontevedra: {
    wz: { links: -138, rechts: 130, bild: <CapizWerkstatt /> }, dx: 32, motiv: muschelplatz, platz: 'erde', wege: [{ art: 'erde', x: 32, b: 13, bu: 23, fuss: 38, schwung: -4, hof: [{ x: 30, b: 86, von: -6, bis: 20 }], rand: 'muscheln', saat: 16 }], prov: 0.5,
    links: [land('teichHuette', 3), land('holzA', 5)], rechts: [land('fischerC', 6), haus(58, 'zu', ['erker'], 'walm', 'mint', 'holz', 104)],
  },
  Pilar: {
    wz: { links: -140, rechts: 136, bild: <PilarBucht /> }, dx: 32, motiv: hebenetz, platz: 'sand', wege: [{ art: 'sand', x: 32, b: 14, bu: 24, fuss: 24, schwung: -4, saat: 17 }],
    links: [land('netze', 3), land('fischerA', 4)], rechts: [land('fischgestell', 5), land('bootsbock', 7)],
  },
  Mambusao: {
    wz: { links: -136, rechts: 146, bild: <MambusaoBambus /> }, dx: 32, platz: 'erde', wege: [{ art: 'erde', x: 32, b: 12, bu: 21, fuss: 26, schwung: 6, hof: [{ x: 34, b: 82, von: -6, bis: 18 }], saat: 18 }], feld: 'teich', szene: 1,
    links: [land('kuboC', 4), land('bambus', 6)], rechts: [land('bambus', 9), land('sari', 5), land('kuboF', 7)],
  },
  Sigma: {
    wz: { links: -132, rechts: 144, bild: <SigmaWasserfall />, bewegt: <SigmaStroemung /> }, dx: 30, platz: 'gras', wege: [{ art: 'trampel', x: -44, y: 17, b: 6, bu: 17, fuss: -58, schwung: -2, saat: 9 }], feld: 'kanal',
    links: [land('bananen', 4), land('payag', 5)], rechts: [land('kuboE', 6), land('gemuese', 7)],
  },
  Dao: {
    wz: { links: -150, rechts: 150, bild: <DaoBruecke /> }, dx: 36, platz: 'gras', furt: [-62, 146], motiv: flussBruecke(-62, 146, 8), wege: [{ art: 'trampel', x: -98, y: 7, b: 7, bu: 17, fuss: -94, schwung: -4, saat: 3 }, { art: 'trampel', x: 182, y: 9, b: 7, bu: 17, fuss: 180, schwung: 4, saat: 8 }],
    links: [land('hall', 5), land('mango', 4)], rechts: [land('holzB', 6), land('weide', 8)],
  },
  Dumarao: {
    wz: { links: -154, rechts: 156, bild: <DumaraoHuegel /> }, dx: 38, platz: 'gras', wege: [{ art: 'trampel', x: 128, y: 5, b: 8, bu: 18, fuss: 124, schwung: 5, saat: 5 }], feld: 'reif', szene: 1,
    links: [land('ziegen', 4), land('holzC', 5)], rechts: [land('kuboA', 6), land('runde', 7)],
  },
  Tapaz: {
    wz: { links: -160, rechts: 152, bild: <TapazHaus /> }, dx: 40, platz: 'erde', wege: [{ art: 'erde', x: 40, b: 11, bu: 20, fuss: 46, schwung: -6, hof: [{ x: 40, b: 78, von: -6, bis: 17 }], rand: 'feldsteine', saat: 19 }], feld: 'reis', szene: 1, horizont: 'terrassen',
    links: [land('kuboD', 5), land('haehne', 6)], rechts: [land('plane', 7), land('kuboB', 8)],
  },
}
