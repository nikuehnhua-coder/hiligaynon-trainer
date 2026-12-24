// Linie 4: Capiz. Fischteiche, Muscheln, Fischerdörfer, dann Hügel und Bambus im Inland.
import { muschelplatz, fischmarkt, hebenetz } from './strandmotive'
import type { Ortsbild } from './stationen'
import { flussBruecke } from './motive'
import { CapizWerkstatt, MambusaoBambus, PanayGlocke, PilarBucht, SigmaStroemung, SigmaWasserfall, TapazHaus } from './wz4'
import { DaoBruecke, DumaraoHuegel, RoxasKrabbe } from './wz4b'
import { ARTDECO, BATO, BETON, haus, land } from './zeile'

export const ORTE_4: Record<string, Ortsbild> = {
  'Roxas City': {
    wz: { links: -132, rechts: 136, bild: <RoxasKrabbe /> }, dx: 32, motiv: fischmarkt, platz: 'plaza', wimpel: true,
    links: [ARTDECO, haus(58, 'garkueche', ['balkone', 'wohnen'], 'terrasse', 'petrol', 'rot', 101, { name: 'Baybay Grill' })], rechts: [BETON, haus(60, 'blumen', ['erker'], 'walm', 'rose', 'gruen', 102, { name: 'Pearl & Shell' })],
  },
  Panay: {
    wz: { links: -130, rechts: 146, bild: <PanayGlocke /> }, dx: 34, platz: 'garten', feld: 'teich', vorn: ['bank', 'muscheln', 'baum', 'rabatte'],
    links: [BATO, land('teich', 4)], rechts: [haus(60, 'baeckerei', ['loggia'], 'volute', 'gelb', 'rot', 103, { name: 'Big Bell Bakery', text: '1878' }), land('fischerB', 5)],
  },
  Pontevedra: {
    wz: { links: -138, rechts: 130, bild: <CapizWerkstatt /> }, dx: 32, motiv: muschelplatz, platz: 'erde', prov: 0.5,
    links: [land('teichHuette', 3), land('holzA', 5)], rechts: [land('fischerC', 6), haus(58, 'zu', ['erker'], 'walm', 'mint', 'holz', 104)],
  },
  Pilar: {
    wz: { links: -140, rechts: 136, bild: <PilarBucht /> }, dx: 32, motiv: hebenetz, platz: 'sand',
    links: [land('netze', 3), land('fischerA', 4)], rechts: [land('fischgestell', 5), land('bootsbock', 7)],
  },
  Mambusao: {
    wz: { links: -136, rechts: 146, bild: <MambusaoBambus /> }, dx: 32, platz: 'erde', feld: 'teich', szene: 1,
    links: [land('kuboC', 4), land('bambus', 6)], rechts: [land('bambus', 9), land('sari', 5), land('kuboF', 7)],
  },
  Sigma: {
    wz: { links: -132, rechts: 144, bild: <SigmaWasserfall />, bewegt: <SigmaStroemung /> }, dx: 30, platz: 'gras', weg: [-68, -47], feld: 'kanal',
    links: [land('bananen', 4), land('payag', 5)], rechts: [land('kuboE', 6), land('gemuese', 7)],
  },
  Dao: {
    wz: { links: -150, rechts: 150, bild: <DaoBruecke /> }, dx: 36, platz: 'gras', furt: [-62, 146], motiv: flussBruecke(-62, 146, 8), weg: [-106, -86], weg2: [170, 190],
    links: [land('hall', 5), land('mango', 4)], rechts: [land('holzB', 6), land('weide', 8)],
  },
  Dumarao: {
    wz: { links: -154, rechts: 156, bild: <DumaraoHuegel /> }, dx: 38, platz: 'gras', weg: [122, 142], feld: 'reif', szene: 1,
    links: [land('ziegen', 4), land('holzC', 5)], rechts: [land('kuboA', 6), land('runde', 7)],
  },
  Tapaz: {
    wz: { links: -160, rechts: 152, bild: <TapazHaus /> }, dx: 40, platz: 'erde', feld: 'reis', szene: 1, horizont: 'terrassen',
    links: [land('kuboD', 5), land('haehne', 6)], rechts: [land('plane', 7), land('kuboB', 8)],
  },
}
