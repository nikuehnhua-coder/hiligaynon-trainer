// Einzelteile groß ansehen: ?bild=<Name>&x=-100&y=-140&b=200&h=160&zoom=4
import type { ReactNode } from 'react'
import { Uferlauf } from '../../src/strasse/neu/ufer'
import { Bank, FAHRBAHN, Fahrrad, Haltestelle, Hydrant, Karren, Laterne, Leitung, Mast, Strassenband, Tonne, Tricycle, Verkehrsschild, Wimpel, Zebra } from '../../src/strasse/neu/strasse'
import { Jeepney } from '../../src/strasse/neu/jeepney'
import { WAHRZEICHEN_NEU } from '../../src/strasse/neu/wahrzeichen'
import { fuelleZeile, ORTE, Zeile } from '../../src/strasse/neu/zeile'

const zeile = (links: string, rechts: string, b: number) => (
  <Zeile zeile={fuelleZeile(0, b, ORTE[links].rechts, ORTE[rechts].links, () => (links === 'Arevalo' ? 'vorort' : 'stadt'), 5)} />
)
const BILDER: Record<string, () => ReactNode> = {
  'jaro-links': () => <Zeile zeile={fuelleZeile(0, 520, [], ORTE.Jaro.links, () => 'stadt', 3)} ecken={{ rechts: true }} />,
  'jaro-rechts': () => <Zeile zeile={fuelleZeile(0, 420, ORTE.Jaro.rechts, [], () => 'stadt', 3)} />,
  arevalo: () => zeile('Jaro', 'Arevalo', 560),
  lapuz: () => zeile('Arevalo', 'Lapuz', 620),
  'lapuz-rechts': () => <Zeile zeile={fuelleZeile(0, 480, ORTE.Lapuz.rechts, [], () => 'stadt', 3)} ecken={{ links: true }} />,
  'wz-jaro': () => WAHRZEICHEN_NEU.Jaro.bild,
  'wz-arevalo': () => WAHRZEICHEN_NEU.Arevalo.bild,
  'wz-lapuz': () => WAHRZEICHEN_NEU.Lapuz.bild,
  jeepney: () => <Jeepney route="ILOILO CITY" />,
  strasse: () => (
    <g>
      <Strassenband von={-250} bis={250} />
      <Zebra x={150} />
      <g transform="translate(0 -65)">
        <g transform="translate(-170 0)"><Haltestelle ort="Jaro" thema="Begrüßung" stand="0/1" zustand="aktuell" leute /></g>
        <g transform="translate(-60 0)"><Haltestelle ort="Arevalo" zustand="gesperrt" /></g>
        <g transform="translate(5 0)"><Tricycle /></g>
        <g transform="translate(70 0)"><Karren /></g>
        <g transform="translate(110 0)"><Laterne /></g>
        <g transform="translate(140 0)"><Bank /></g>
        <g transform="translate(170 0)"><Tonne /></g>
        <g transform="translate(190 0)"><Hydrant /></g>
        <g transform="translate(222 0)"><Fahrrad /></g>
      </g>
      <g transform={`translate(-105 ${FAHRBAHN})`}><Mast trafo /></g>
      <g transform={`translate(205 ${FAHRBAHN})`}><Mast saat={2} /></g>
      <Leitung x0={-105} x1={205} y={FAHRBAHN} h={150} />
      <Wimpel x0={-105} x1={100} y={-170} />
      <g transform="translate(-230 -20)"><Verkehrsschild art="kinder" /></g>
      <g transform="translate(-20 -20)"><Verkehrsschild art="tempo" /></g>
    </g>
  ),
  ufer: () => (
    <Uferlauf halte={[{ ort: 'Jaro', x: 0, ufer: null }, { ort: 'Arevalo', x: 620, ufer: 'strand' }, { ort: 'Lapuz', x: 1240, ufer: 'kai' }]} von={-300} bis={1600} unten={110} />
  ),
  zufall: () => <Zeile zeile={fuelleZeile(0, 640, [], [], () => 'stadt', 40)} />,
}

export function Pruefbild() {
  const p = new URLSearchParams(location.search)
  const n = (k: string, s: number) => Number(p.get(k) ?? s)
  const [x, y, b, h, zoom] = [n('x', 0), n('y', -150), n('b', 400), n('h', 170), n('zoom', 3)]
  return (
    <svg id="bild" width={b * zoom} height={h * zoom} viewBox={`${x} ${y} ${b} ${h}`} style={{ display: 'block' }}>
      <rect x={x} y={y} width={b} height={-y} fill="#a9dcea" />
      <rect x={x} y="0" width={b} height={h} fill="#cfc6b2" />
      {(BILDER[p.get('bild') ?? 'jaro-links'] ?? (() => null))()}
    </svg>
  )
}
