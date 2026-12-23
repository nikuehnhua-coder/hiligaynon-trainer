// Einzelteile groß ansehen: ?bild=<Name>&x=-100&y=-140&b=200&h=160&zoom=4
import type { ReactNode } from 'react'
import { Bank, FAHRBAHN, Fahrrad, Haltestelle, Hydrant, Karren, Laterne, Leitung, Mast, Strassenband, Tonne, Verkehrsschild, Wimpel, Zebra } from '../../src/strasse/neu/strasse'
import { FAHRZEUG_GROESSE, Tricycle } from '../../src/strasse/neu/tricycle'
import { Jeepney } from '../../src/strasse/neu/jeepney'
import { ORTE_1 } from '../../src/strasse/neu/ort1'
import { ORTE_2 } from '../../src/strasse/neu/ort2'
import { ORTE_3 } from '../../src/strasse/neu/ort3'
import { ORTE_4 } from '../../src/strasse/neu/ort4'
import { ORTE_5 } from '../../src/strasse/neu/ort5'
import { SCHULEN } from '../../src/strasse/neu/schulen'
import { STUECKE, type StueckName } from '../../src/strasse/neu/stuecke'
import { fuelleZeile, Zeile } from '../../src/strasse/neu/zeile'

const BILDER: Record<string, () => ReactNode> = {
  jeepney: () => <Jeepney route="ILOILO CITY" />,
  strasse: () => (
    <g>
      <Strassenband von={-250} bis={250} p={(x) => (x > 100 ? 1 : 0)} />
      <Zebra x={150} />
      <g transform="translate(0 -65)">
        <g transform="translate(-170 0)"><Haltestelle ort="Jaro" thema="Begrüßung" stand="0/1" zustand="aktuell" leute /></g>
        <g transform="translate(-60 0)"><Haltestelle ort="Arevalo" zustand="gesperrt" /></g>
        <g transform={`translate(5 0) scale(${FAHRZEUG_GROESSE})`}><Tricycle /></g>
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
  zufall: () => <Zeile zeile={fuelleZeile(0, 640, [], [], () => 'stadt', 40)} />,
}

const ALLE = { ...ORTE_1, ...ORTE_2, ...ORTE_3, ...ORTE_4, ...ORTE_5, ...SCHULEN }
/** Wahrzeichen nebeneinander: ?wz=Jaro,Molo oder wz=linie2 oder wz=schulen */
function Wahrzeichen({ was, zoom, breite }: { was: string; zoom: number; breite: number }) {
  const gruppe = ({ linie1: ORTE_1, linie2: ORTE_2, linie3: ORTE_3, linie4: ORTE_4, linie5: ORTE_5, schulen: SCHULEN } as Record<string, typeof ALLE>)[was]
  const namen = gruppe ? Object.keys(gruppe) : was.split(',')
  return (
    <div id="bild" style={{ width: breite, display: 'flex', flexWrap: 'wrap', gap: 6, background: '#fff' }}>
      {namen.map((n) => { const w = ALLE[n].wz; const b = w.rechts - w.links + 40; return (
        <svg key={n} width={b * zoom} height={250 * zoom} viewBox={`${w.links - 20} -228 ${b} 250`} style={{ display: 'block' }}>
          <rect x={w.links - 20} y="-228" width={b} height="228" fill="#b9dfdf" /><rect x={w.links - 20} y="0" width={b} height="22" fill="#cfc6a8" />
          {w.bild}
          <text x={w.links - 17} y="19" fontSize="8">{n}</text>
        </svg>
      ) })}
    </div>
  )
}

/** Kontaktbogen: ?bogen=haus|gross|feld|hof|baum oder Namen mit Komma; &zoom */
function Bogen({ was, zoom, breite }: { was: string; zoom: number; breite: number }) {
  const namen = (Object.keys(STUECKE) as StueckName[]).filter((n) => was.split(',').includes(n) || STUECKE[n].art === was)
  return (
    <div id="bild" style={{ width: breite, display: 'flex', flexWrap: 'wrap', gap: 6, background: '#fff' }}>
      {namen.map((n, i) => { const b = STUECKE[n].b + 16; return (
        <svg key={n} width={b * zoom} height={175 * zoom} viewBox={`${-b / 2} -160 ${b} 175`} style={{ display: 'block' }}>
          <rect x={-b / 2} y="-160" width={b} height="160" fill="#b9dfdf" /><rect x={-b / 2} y="0" width={b} height="15" fill="#a89878" />
          {STUECKE[n].bild(STUECKE[n].b, i + 1)}
          <text x={-b / 2 + 2} y="13" fontSize="7">{n}</text>
        </svg>
      ) })}
    </div>
  )
}

export function Pruefbild() {
  const p = new URLSearchParams(location.search)
  const n = (k: string, s: number) => Number(p.get(k) ?? s)
  if (p.has('wz')) return <Wahrzeichen was={p.get('wz')!} zoom={n('zoom', 2)} breite={n('breite', 1500)} />
  if (p.has('bogen')) return <Bogen was={p.get('bogen')!} zoom={n('zoom', 2)} breite={n('breite', 1500)} />
  const [x, y, b, h, zoom] = [n('x', 0), n('y', -150), n('b', 400), n('h', 170), n('zoom', 3)]
  return (
    <svg id="bild" width={b * zoom} height={h * zoom} viewBox={`${x} ${y} ${b} ${h}`} style={{ display: 'block' }}>
      <rect x={x} y={y} width={b} height={-y} fill="#a9dcea" />
      <rect x={x} y="0" width={b} height={h} fill="#cfc6b2" />
      {(BILDER[p.get('bild') ?? 'strasse'] ?? (() => null))()}
    </svg>
  )
}
