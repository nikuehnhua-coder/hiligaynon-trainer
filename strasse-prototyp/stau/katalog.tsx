// Alle Fahrzeuge und Figuren des Staus groß nebeneinander: /strasse-prototyp/stau/katalog.html?zoom=3
import type { ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import '../../src/styles.css'
import '../../src/strasse/strasse.css'
import '../../src/strasse/stau/stau.css'
import { Figur, Hahn, type Haar, type Pose } from '../../src/strasse/stau/figur'
import { AndererJeep } from '../../src/strasse/stau/jeeps'
import { Auto, Bus, Eiswagen, Kleinlaster, Pickup, Rohrlaster, Saecke, Van, Kanister, Melonen } from '../../src/strasse/stau/wagen'
import { Jeepney } from '../../src/strasse/neu/jeepney'
import { P } from '../../src/strasse/farben'
import { ROLLEN, SPAETE_SZENEN, type RollenName } from '../../src/strasse/stau/rollen'

const q = new URLSearchParams(location.search)
const zoom = Number(q.get('zoom') ?? 3)
const Feld = ({ b, h = 72, children }: { b: number; h?: number; children: ReactNode }) => <svg width={b * zoom} height={(h + 6) * zoom} viewBox={`${-b / 2} ${-h} ${b} ${h + 6}`} style={{ background: '#a9c9b4' }}><rect x={-b / 2} y="-14" width={b} height="20" fill="#7d8a8f" />{children}</svg>
const posen: Pose[] = ['haengt', 'huefte', 'uhr', 'faust', 'faustB', 'hoch', 'zeigt', 'ruft', 'ratlos', 'traegt', 'isst', 'winkt', 'stop', 'weiter', 'fleht', 'offen']
const haare: Haar[] = ['kurz', 'lang', 'zopf', 'kappe', 'hut', 'oma', 'braut', 'polizei', 'glatze', 'tuch']
// ?rollen=hahn,lola&spaet=1: jede Rolle in allen Launen
const namen = q.get('rollen') === 'alle' ? (Object.keys(ROLLEN) as RollenName[]) : ((q.get('rollen')?.split(',') ?? []) as RollenName[])
const TAGE = [0.1, 1, 2, 3.5, 6, 11]
const launen = q.get('launen')?.split('').map(Number) ?? [0, 1, 2, 3, 4, 5]
const rollenBild = () => (
  <div id="bild" style={{ display: 'flex', flexWrap: 'wrap', gap: 3, width: Number(q.get('breite') ?? 1500), background: '#fff' }}>
    {namen.map((n) => launen.map((l) => {
      const r = ROLLEN[n]
      const b = r.bild({ l, w: TAGE[l], spaet: q.get('spaet') === '1', saat: 2 })
      const breit = r.r - r.l + 16
      const hoch = r.h + 22
      return <svg key={n + l} width={breit * zoom} height={(hoch + 18) * zoom} viewBox={`${r.l - 8} ${-hoch} ${breit} ${hoch + 18}`} style={{ background: '#a9c9b4' }}><rect x="-200" y="-14" width="400" height="40" fill="#7d8a8f" />{b.wagen}{b.leute}<circle cx={b.mund[0]} cy={b.mund[1]} r="1.300" fill="#f0f" /></svg>
    }))}
    {q.get('szenen') && SPAETE_SZENEN.map((s, i) => <svg key={i} width={70 * zoom} height={50 * zoom} viewBox="-35 -34 70 50" style={{ background: '#a9c9b4' }}><rect x="-200" y="-14" width="400" height="40" fill="#7d8a8f" />{s}</svg>)}
  </div>
)
createRoot(document.getElementById('root')!).render(
  namen.length ? rollenBild() : q.has('wagen') ? <div id="bild" style={{ display: 'flex', flexWrap: 'wrap', gap: 4, width: 1500, background: '#fff' }}>
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <Feld key={i} b={132} h={74}><AndererJeep saat={i} dach /></Feld>)}
    {[1, 3, 5].map((i) => <Feld key={`a${i}`} b={92} h={52}><Auto saat={i} dach /></Feld>)}{[0, 2, 5].map((i) => <Feld key={`k${i}`} b={92} h={52}><Auto saat={i} kombi dach /></Feld>)}
    {[0, 1, 2, 7].map((i) => <Feld key={`v${i}`} b={104} h={64}><Van saat={i} dach /></Feld>)}{[2, 4].map((i) => <Feld key={`p${i}`} b={104} h={52}><Pickup saat={i}><g transform="translate(-42 -17)"><Saecke n={7} breit={9} /></g></Pickup></Feld>)}
    <Feld b={120} h={64}><Kleinlaster saat={3}><g transform="translate(-51 -21)"><Saecke n={7} breit={14} /></g></Kleinlaster></Feld><Feld b={120} h={64}><Kleinlaster saat={5} plane={P.petrol.grund} /></Feld><Feld b={166} h={82}><Bus saat={0} dach /></Feld><Feld b={156} h={76}><Rohrlaster saat={2} /></Feld><Feld b={92} h={76}><Eiswagen saat={2} offen /></Feld>
    <Feld b={200} h={96}><g transform="scale(1)"><Jeepney route="ILOILO CITY" /></g></Feld>
  </div> : <div id="bild" style={{ display: 'flex', flexWrap: 'wrap', gap: 4, width: 1500, background: '#fff' }}>
    <Feld b={92}><Auto saat={0} raus="faust" /></Feld>
    <Feld b={92}><Auto saat={1} kombi /></Feld>
    <Feld b={100}><Van saat={0} schild="TIGERS" /></Feld>
    <Feld b={104}><Pickup saat={2}><g transform="translate(-40 -17)"><Melonen /></g></Pickup></Feld>
    <Feld b={120}><Kleinlaster saat={3} raus="ab"><g transform="translate(-50 -21)"><Saecke n={7} breit={14} /></g></Kleinlaster></Feld>
    <Feld b={120}><Kleinlaster saat={5} plane={P.terra.grund} /></Feld>
    <Feld b={156}><Rohrlaster saat={2} /></Feld>
    <Feld b={166}><Bus saat={1} viele /></Feld>
    <Feld b={92}><Eiswagen saat={2} offen schmelz={0} /></Feld>
    <Feld b={92}><Eiswagen saat={2} offen schmelz={0.8} /></Feld>
    <Feld b={132}><AndererJeep saat={0} /></Feld>
    <Feld b={132}><AndererJeep saat={1} schlafen /></Feld>
    <Feld b={132}><g transform="scale(-1 1)"><AndererJeep saat={3} /></g></Feld>
    <Feld b={200} h={96}><g transform="scale(0.85)"><Jeepney route="ILOILO CITY" /></g></Feld>
    <Feld b={330} h={40}>{posen.map((p, i) => <Figur key={p} x={-150 + i * 20} pose={p} saat={i} haar={haare[i % 10]} mund={i % 2 === 0} />)}</Feld>
    <Feld b={170} h={40}><Figur x={-70} haar="braut" kleid="#fbf7ee" pose="huefte" /><Figur x={-50} haar="oma" kleid={P.petrol.licht} pose="faust" mund /><Figur x={-28} beine="sitzt" pose="isst" /><Figur x={-8} beine="springt" pose="hoch" mund /><Figur x={12} beine="kniet" pose="fleht" /><Hahn x={36} /><Hahn x={56} kraeht /><g transform="translate(66 0)"><Kanister n={2} /></g></Feld>
  </div>,
)
