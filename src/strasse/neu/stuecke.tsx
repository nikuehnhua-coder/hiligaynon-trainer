// Verzeichnis aller ländlichen Stücke für die Häuserzeile: Name → Breite und Bild. Neue Stücke hier eintragen.
import { NurTag } from './spaet'
import type { ReactNode } from 'react'
import { mische, N, P, ton } from '../farben'
import { BAMBUS, BLECH, Fl, HOLZ, Li, re, reihe, stufen, z } from '../bauten/teile'
import { Bangka } from './boote'
import { Bambuszaun, Baumrunde, Hahnzelte, Hausrat, Huhn, Obststand, Reisplane, Schatten, Waescheleine, Wasserpumpe, Ziege } from './dorfleben'
import { Bambushain, Bananenhain, Fischteich, Gemuesegarten, Kanal, Mangobaum, Mangoplantage, Palmenhain, Reisfeld, Weide, Wiese, Zuckerrohr } from './land'
import { graeser, GRAS, Hund, Mensch, Palme } from './natur'
import { BarangayHall, Dorfschule, Gesundheitsstation, Hacienda, Hohlblock, Holzhaus, HolzSari, Kapelle, Kubo, Payag, Reismuehle, Sporthalle } from './provinz'

export type StueckArt = 'haus' | 'gross' | 'feld' | 'hof' | 'baum'
export interface Stueck {
  art: StueckArt
  /** übliche Breite; Felder und Haine lassen sich strecken (min/max) */
  b: number
  max?: number
  bild: (b: number, saat: number) => ReactNode
}
const ROSA = ton(P.rot.licht, 0.06, 0.7)
const BLASS = stufen(mische(BAMBUS.licht, P.creme.grund, 0.5))

/** Fisch trocknet auf schrägen Bambusgestellen */
export function Fischgestell({ b = 52, saat = 1 }: { b?: number; saat?: number }) {
  const n = Math.floor((b - 8) / 5)
  return (
    <g>
      <Schatten b={b * 0.9} />
      {[0, 1].map((k) => (
        <g key={k} transform={`translate(${k * 3} ${-k * 11})`}>
          <Li d={`M${-b / 2 + 4} 0v-12M${b / 2 - 6} 0v-12M0 0v-12`} f={BAMBUS.schatten} b={1.3} />
          <Fl d={`M${-b / 2 + 3} -9h${b - 8}l-3 -6h${-b + 14}z`} f={BAMBUS.licht} />
          <Li d={reihe(Math.floor(b / 4), (i) => `M${z(-b / 2 + 5 + i * 4)} -9.2l0.8 -5.4`).join('')} f={BAMBUS.schatten} b={0.5} />
          <Fl d={reihe(n, (i) => `M${z(-b / 2 + 6 + i * 5)} ${-11.4 - (i % 2) * 1.6}q1.8 -1.5 3.4 0l1 -0.8v1.7l-1 -0.8q-1.6 1.5 -3.4 -0.1z`).join('')} f={N.weiss} />
          <Fl d={reihe(n, (i) => `M${z(-b / 2 + 6 + i * 5)} ${-11.4 - (i % 2) * 1.6}q1.8 1.4 3.4 0l1 0.9l-1 0q-1.6 1.2 -3.4 -0.9z`).join('')} f={BLECH.schatten} />
          <Fl d={`M${-b / 2 + 3} -9h${b - 8}v1.1h${-b + 8}z`} f={BAMBUS.tief} />
        </g>
      ))}
      <NurTag><Mensch x={saat % 2 ? b / 2 - 5 : -b / 2 + 4} y={2} hemd={[P.rot.licht, P.blau.licht, P.ocker.licht, P.petrol.licht][saat % 4]} hose={P.petrol.schatten} haar={(['hut', 'zopf', 'kappe'] as const)[saat % 3]} last={saat % 2 ? 'korb' : undefined} pose={saat % 2 ? 'steht' : 'winkt'} saat={saat} spiegel={saat % 2 === 1} /></NurTag>
    </g>
  )
}
/** Netze hängen an Stangen zum Flicken */
export function Netzgestell({ b = 48, saat = 1 }: { b?: number; saat?: number }) {
  const f = saat % 2 ? P.petrol : P.blau
  const e = b / 2 - 4
  return (
    <g>
      <Schatten b={b * 0.9} />
      <Li d={`M${-e} 0v-27M${e} 0v-27M0 0v-25`} f={HOLZ.schatten} b={1.7} />
      <Li d={`M${-e - 2} -25h${2 * e + 4}`} f={BAMBUS.licht} b={1.2} />
      <path d={`M${-e} -25q${e / 2} 4 ${e} 0q${e / 2} 4 ${e} 0q0 13 -4 19q-${e * 0.5} -5 -${e * 0.9} 1q-${e * 0.5} -6 -${e} -1q-3 -8 -${e * 0.1 + 0} -19z`} fill={f.licht} opacity="0.72" />
      <Li d={reihe(5, (i) => `M${-e + 1} ${-21 + i * 3.6}q${e / 2} 4 ${e} 0t${e - 2} 0`).join('') + reihe(9, (i) => `M${z(-e + 2 + (i * (2 * e - 4)) / 8)} -24l${i % 2 ? 1.6 : -1.6} 17`).join('')} f={f.schatten} b={0.4} />
      <Fl d={reihe(7, (i) => re(-e + 1 + (i * (2 * e - 4)) / 6, -25.4 + (i % 2) * 1.6, 2.4, 2.4)).join('')} f={P.ocker.licht} />
      <NurTag><Mensch x={e * 0.5} y={2} hemd={P.ocker.licht} hose={P.blau.schatten} pose="sitzt" spiegel saat={saat} haar="kappe" /></NurTag>
    </g>
  )
}
/** Boot kopfüber zur Reparatur aufgebockt */
export function Bootsbock({ saat = 1 }: { saat?: number }) {
  return (
    <g>
      <Schatten b={64} />
      <Li d="M-19 0l4 -11M-10 0l-4 -11M15 0l4 -11M24 0l-4 -11" f={HOLZ.schatten} b={1.6} />
      <g transform="translate(0 -10) scale(0.66)"><Bangka f={[P.blau.grund, P.rot.grund, P.gruen.grund][saat % 3]} streifen={N.weiss} leute={0} trocken /></g>
      <Mensch x={-30} y={1} hemd={P.rot.licht} hose={P.holz.schatten} saat={saat} haar="kappe" />
      <g transform="translate(34 0)"><Fl d="M-3 0v-5h6v5z" f={P.blau.licht} /><Fl d="M-3 -5h6v1.2h-6z" f={P.blau.schatten} /></g>
    </g>
  )
}

export const STUECKE = {
  /* Hütten und Häuser */
  kuboA: { art: 'haus', b: 62, bild: (_, s) => <Kubo saat={s * 2 + 1} b={56} unten="matte" /> },
  kuboB: { art: 'haus', b: 74, bild: (_, s) => <Kubo saat={s + 2} b={68} pfahl={10} wand={20} dach={30} first={14} veranda="rechts" stoff="bambus" unten="huhn" blumen={P.rot.licht} /> },
  kuboC: { art: 'haus', b: 78, bild: (_, s) => <Kubo saat={s * 3} b={60} pfahl={17} wand={20} dach={25} first={11} stoff="nipa" anbau="links" unten="holz" /> },
  kuboD: { art: 'haus', b: 66, bild: (_, s) => <Kubo saat={s + 5} b={60} pfahl={7} wand={23} dach={33} first={5} farbe={BLASS} stoff="flecht" veranda="links" frisch blumen={P.ocker.licht} /> },
  kuboE: { art: 'haus', b: 84, bild: (_, s) => <Kubo saat={s + 1} b={78} pfahl={14} wand={22} dach={27} first={24} stoff="bretter" farbe={stufen(ton(P.petrol.licht, 0.0, 0.8))} veranda="rechts" unten="matte" blumen={P.rot.licht} /> },
  kuboF: { art: 'haus', b: 70, bild: (_, s) => <Kubo saat={s + 4} b={52} pfahl={19} wand={18} dach={24} first={8} farbe={stufen(mische(BAMBUS.grund, P.holz.licht, 0.4))} anbau="rechts" unten="huhn" /> },
  payag: { art: 'hof', b: 48, bild: (_, s) => <Payag saat={s} /> },
  holzA: { art: 'haus', b: 78, bild: (_, s) => <Holzhaus saat={s} f={P.petrol.licht} /> },
  holzB: { art: 'haus', b: 80, bild: (_, s) => <Holzhaus saat={s + 1} f={ton(P.ocker.licht, 0.02, 0.8)} dach={stufen(ton(P.rot.grund, 0, 0.75))} hoch /> },
  holzC: { art: 'haus', b: 74, bild: (_, s) => <Holzhaus saat={s + 2} b={68} f={ROSA} dach={stufen(ton(P.petrol.grund, 0.04, 0.6))} /> },
  holzD: { art: 'haus', b: 82, bild: (_, s) => <Holzhaus saat={s + 5} f={ton(P.gruen.licht, 0.03, 0.7)} hoch /> },
  rohbau: { art: 'haus', b: 74, bild: (_, s) => <Hohlblock saat={s} /> },
  sari: { art: 'haus', b: 66, bild: (_, s) => <HolzSari saat={s} name={['LORNA STORE', 'JUN-JUN STORE', 'MERCY STORE', 'BOYET STORE', 'ALMA STORE', 'DODONG STORE', 'GRACE STORE'][s % 7]} f={[P.gruen.grund, P.blau.grund, P.rot.grund, P.petrol.grund][s % 4]} /> },
  fischerA: { art: 'haus', b: 66, bild: (_, s) => <Kubo saat={s} b={58} pfahl={21} wand={18} dach={22} first={11} stoff="nipa" veranda="links" unten="netz" /> },
  fischerB: { art: 'haus', b: 72, bild: (_, s) => <Kubo saat={s + 3} b={64} pfahl={18} wand={20} dach={23} first={14} stoff="bretter" farbe={stufen(P.blau.licht)} veranda="rechts" unten="netz" /> },
  fischerC: { art: 'haus', b: 62, bild: (_, s) => <Kubo saat={s + 1} b={54} pfahl={23} wand={17} dach={20} first={9} stoff="flecht" unten="holz" /> },
  /* große Gebäude */
  kapelleB: { art: 'gross', b: 68, bild: (_, s) => <Kapelle saat={s} /> },
  kapelleG: { art: 'gross', b: 68, bild: (_, s) => <Kapelle saat={s} f={P.gruen.licht} /> },
  kapelleR: { art: 'gross', b: 68, bild: (_, s) => <Kapelle saat={s} f={P.terra.licht} /> },
  hall: { art: 'gross', b: 104, bild: (_, s) => <BarangayHall saat={s} f={[P.gruen.grund, P.blau.grund, P.rot.grund, P.petrol.grund][s % 4]} /> },
  gesund: { art: 'gross', b: 80, bild: (_, s) => <Gesundheitsstation saat={s} /> },
  muehle: { art: 'gross', b: 112, bild: (_, s) => <Reismuehle saat={s} name={['RICE MILL', 'GOLDEN GRAIN'][s % 2]} /> },
  halle: { art: 'gross', b: 158, bild: (_, s) => <Sporthalle saat={s} f={[P.blau.grund, P.petrol.grund][s % 2]} /> },
  schule: { art: 'gross', b: 140, bild: (_, s) => <Dorfschule saat={s} f={[P.gruen.licht, P.blau.licht, P.ocker.licht][s % 3]} /> },
  hacienda: { art: 'gross', b: 134, bild: (_, s) => <Hacienda saat={s} f={[P.creme.grund, ton(P.ocker.licht, 0.03, 0.7)][s % 2]} a={[P.gruen.schatten, P.holz.grund, P.petrol.schatten][s % 3]} /> },
  /* Felder */
  reisJung: { art: 'feld', b: 110, max: 170, bild: (b, s) => <Reisfeld b={b} art="jung" saat={s} /> },
  reisPflanzer: { art: 'feld', b: 120, max: 180, bild: (b, s) => <Reisfeld b={b} art="flut" saat={s} leute /> },
  reisGruen: { art: 'feld', b: 110, max: 180, bild: (b, s) => <Reisfeld b={b} art="gruen" saat={s} /> },
  reisReif: { art: 'feld', b: 110, max: 170, bild: (b, s) => <Reisfeld b={b} art="reif" saat={s} /> },
  kanal: { art: 'feld', b: 76, max: 96, bild: (b, s) => <Kanal b={b} saat={s} /> },
  rohr: { art: 'feld', b: 100, max: 180, bild: (b, s) => <Zuckerrohr b={b} saat={s} /> },
  rohrErnte: { art: 'feld', b: 120, max: 160, bild: (b, s) => <Zuckerrohr b={b} saat={s} ernte /> },
  teich: { art: 'feld', b: 120, max: 190, bild: (b, s) => <Fischteich b={b} saat={s} /> },
  teichHuette: { art: 'feld', b: 130, max: 180, bild: (b, s) => <Fischteich b={b} saat={s} huette /> },
  weide: { art: 'feld', b: 100, max: 130, bild: (b, s) => <Weide b={b} saat={s} /> },
  ziegen: { art: 'feld', b: 84, max: 110, bild: (b, s) => <Weide b={b} saat={s} tier="ziegen" /> },
  gemuese: { art: 'feld', b: 90, max: 120, bild: (b, s) => <Gemuesegarten b={b} saat={s} /> },
  /* Haine und Bäume */
  palmen: { art: 'baum', b: 74, max: 120, bild: (b, s) => <Palmenhain b={b} saat={s} /> },
  bananen: { art: 'baum', b: 62, max: 96, bild: (b, s) => <Bananenhain b={b} saat={s} /> },
  bambus: { art: 'baum', b: 84, max: 110, bild: (b, s) => <Bambushain b={b} saat={s} /> },
  mango: { art: 'baum', b: 88, max: 110, bild: (b, s) => <Mangobaum b={b} saat={s} /> },
  plantage: { art: 'baum', b: 130, max: 190, bild: (b, s) => <Mangoplantage b={b} saat={s} /> },
  runde: { art: 'baum', b: 104, max: 116, bild: (b, s) => <g><Wiese x0={-b / 2} x1={b / 2} saat={s} /><Baumrunde saat={s} frucht={s % 2 ? P.ocker.licht : undefined} /></g> },
  /* Hof und Dorfleben */
  waesche: { art: 'hof', b: 66, max: 76, bild: (b, s) => <g><Wiese x0={-b / 2} x1={b / 2} saat={s} /><g transform="translate(0 -9)"><Waescheleine b={b - 12} saat={s} /></g><g transform={`translate(${z(-b * 0.2)} 0)`}><Huhn /></g><g transform={`translate(${z(b * 0.24)} 0)`}><Hausrat saat={s} /></g></g> },
  pumpe: { art: 'hof', b: 54, max: 66, bild: (b, s) => <g><Wiese x0={-b / 2} x1={b / 2} saat={s} /><Bambuszaun x0={-b / 2} x1={b / 2} h={13} saat={s} /><g transform="translate(2 2)"><Wasserpumpe saat={s} /></g></g> },
  haehne: { art: 'hof', b: 92, max: 104, bild: (b, s) => <g><Wiese x0={-b / 2} x1={b / 2} saat={s} /><g transform="translate(0 -14) scale(0.86)"><Hahnzelte n={5} saat={s + 1} /></g><Hahnzelte n={4} d={21} saat={s} /></g> },
  stand: { art: 'hof', b: 64, max: 74, bild: (b, s) => <g><Wiese x0={-b / 2} x1={b / 2} saat={s} /><Obststand saat={s} frucht={(['gemischt', 'melone', 'kokos'] as const)[s % 3]} /></g> },
  mangostand: { art: 'hof', b: 66, max: 74, bild: (b, s) => <g><Wiese x0={-b / 2} x1={b / 2} saat={s} /><Obststand saat={s} frucht="mango" name="MANGO" /></g> },
  plane: { art: 'hof', b: 96, max: 110, bild: (b, s) => <g><Wiese x0={-b / 2} x1={b / 2} saat={s} /><Bambuszaun x0={-b / 2} x1={b / 2} h={12} saat={s} kreuz /><g transform="translate(0 0)"><Reisplane b={b - 14} saat={s} /></g></g> },
  fischgestell: { art: 'hof', b: 62, max: 74, bild: (b, s) => <g><Sandboden b={b} saat={s} /><Fischgestell b={b - 10} saat={s} /></g> },
  netze: { art: 'hof', b: 58, max: 70, bild: (b, s) => <g><Sandboden b={b} saat={s} /><Netzgestell b={b - 8} saat={s} /></g> },
  bootsbock: { art: 'hof', b: 84, max: 96, bild: (b, s) => <g><Sandboden b={b} saat={s} /><g transform={`translate(${z(b * 0.3)} -12)`}><Palme h={118} neig={10} saat={s} /></g><Bootsbock saat={s} /></g> },
  hofhund: { art: 'hof', b: 50, max: 62, bild: (b, s) => <g><Wiese x0={-b / 2} x1={b / 2} saat={s} /><Bambuszaun x0={-b / 2} x1={b / 2} h={14} saat={s} /><g transform={`translate(${z(-b * 0.12)} 1)`}>{s % 2 ? <Hund /> : <Ziege />}</g><g transform={`translate(${z(b * 0.26)} 1)`}><Huhn hahn f={P.rot.grund} /></g></g> },
} satisfies Record<string, Stueck>
export type StueckName = keyof typeof STUECKE

/** Sandiger Hofboden an der Küste */
export function Sandboden({ b, saat }: { b: number; saat: number }) {
  const s = stufen(mische(P.creme.grund, P.ocker.licht, 0.34))
  return (
    <g>
      <Wiese x0={-b / 2} x1={b / 2} saat={saat} />
      <Fl d={`M${-b / 2 + 2} 0q4 -11 18 -14q${b * 0.3} -4 ${b - 40} 0q14 3 18 14z`} f={mische(s.schatten, GRAS.grund, 0.35)} />
      <Fl d={`M${-b / 2 + 7} 0q4 -9 16 -11.600q${b * 0.3} -3.400 ${b - 46} 0q13 2.600 16 11.600z`} f={s.grund} />
      <Fl d={graeser(-b / 2, b / 2, -13, 6, saat, 0.4)} f={GRAS.schatten} />
    </g>
  )
}
