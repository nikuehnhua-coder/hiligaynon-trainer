// Linie 5: Capiz. Fischteiche, Muscheln, Fischerdörfer, dann Hügel und Bambus im Inland.
import { muschelplatz, fischmarkt, hebenetz } from './strandmotive'
import type { Ortsbild } from './stationen'
import { CapizWerkstatt, PanayGlocke, TapazHaus } from './wz4'
import { DumaraoHang, PilarHang } from './haenge'
import { DumaraoHuegel } from './wz4b'
import { DaoBaumKirche } from './wz-dao'
import { MambusaoKirche } from './wz-mambusao'
import { PilarHoehle } from './wz-pilar'
import { RoxasKathedrale } from './wz-roxas'
import { SigmaPlaza } from './wz-sigma'
import { ARTDECO, BATO, BETON, haus, land } from './zeile'

export const ORTE_4: Record<string, Ortsbild> = {
  'Roxas City': {
    wz: { links: -96, rechts: 158, bild: <RoxasKathedrale /> }, dx: 6, motiv: fischmarkt, platz: 'plaza', wimpel: true,
    links: [ARTDECO, haus(58, 'garkueche', ['balkone', 'wohnen'], 'terrasse', 'petrol', 'rot', 101, { name: 'Baybay Grill' })], rechts: [BETON, haus(60, 'blumen', ['erker'], 'walm', 'rose', 'gruen', 102, { name: 'Pearl & Shell' })],
  },
  'Pan-ay': {
    wz: { links: -130, rechts: 146, bild: <PanayGlocke /> }, dx: 34, platz: 'garten', feld: 'teich', vorn: ['bank', 'muscheln', 'baum', 'rabatte'],
    links: [BATO, land('teich', 4)], rechts: [haus(60, 'baeckerei', ['loggia'], 'volute', 'gelb', 'rot', 103, { name: 'Big Bell Bakery', text: '1878' }), land('fischerB', 5)],
  },
  Pontevedra: {
    wz: { links: -138, rechts: 130, bild: <CapizWerkstatt /> }, dx: 32, motiv: muschelplatz, platz: 'erde', wege: [{ art: 'erde', x: 32, b: 13, bu: 23, fuss: 38, schwung: -4, hof: [{ x: 30, b: 86, von: -6, bis: 20 }], rand: 'muscheln', saat: 16 }], prov: 0.5,
    links: [land('teichHuette', 3), land('holzA', 5)], rechts: [land('fischerC', 6), haus(58, 'zu', ['erker'], 'walm', 'mint', 'holz', 104)],
  },
  Pilar: {
    wz: { links: -150, rechts: 162, bild: <PilarHoehle /> }, hang: <PilarHang />, dx: 2, motiv: hebenetz, platz: 'sand', wege: [{ art: 'sand', x: 28, y: 9, b: 40, bu: 30, fuss: 24, schwung: -3, saat: 17 }],
    links: [land('netze', 3), land('fischerA', 4)], rechts: [land('fischgestell', 5), land('bootsbock', 7)],
  },
  Mambusao: {
    wz: { links: -176, rechts: 188, bild: <MambusaoKirche /> }, dx: 22, platz: 'erde', strahlt: [-112, 158], wege: [{ art: 'beton', x: 22, y: 4, b: 21, bu: 28, fuss: 22, schwung: 0, saat: 18 }], feld: 'blumen',
    links: [land('kuboC', 4), land('runde', 6)], rechts: [land('sari', 5), land('kuboF', 7)],
  },
  Sigma: {
    wz: { links: -176, rechts: 214, bild: <SigmaPlaza /> }, dx: 0, strahlt: [-20, 124], feld: 'platz',
    links: [land('bananen', 4), land('payag', 5)], rechts: [land('kuboE', 6), land('gemuese', 7)],
  },
  Dao: {
    wz: { links: -116, rechts: 214, bild: <DaoBaumKirche /> }, dx: -8, platz: 'gras', strahlt: [34, 196], wege: [{ art: 'altstein', x: 77, y: 2, b: 24, bu: 30, fuss: 96, schwung: 2, saat: 3 }], feld: 'reis', szene: 2,
    links: [land('hall', 5), land('mango', 4)], rechts: [land('holzB', 6), land('weide', 8)],
  },
  Dumarao: {
    wz: { links: -154, rechts: 156, bild: <DumaraoHuegel /> }, hang: <DumaraoHang />, dx: 38, platz: 'gras', wege: [{ art: 'trampel', x: 128, y: 5, b: 8, bu: 18, fuss: 124, schwung: 5, saat: 5 }], feld: 'reif', szene: 1,
    links: [land('ziegen', 4), land('holzC', 5)], rechts: [land('kuboA', 6), land('runde', 7)],
  },
  Tapaz: {
    wz: { links: -160, rechts: 152, bild: <TapazHaus /> }, dx: 40, platz: 'erde', wege: [{ art: 'erde', x: 40, b: 11, bu: 20, fuss: 46, schwung: -6, hof: [{ x: 40, b: 78, von: -6, bis: 17 }], rand: 'feldsteine', saat: 19 }], feld: 'reis', szene: 1, horizont: 'terrassen',
    links: [land('kuboD', 5), land('haehne', 6)], rechts: [land('plane', 7), land('kuboB', 8)],
  },
}
