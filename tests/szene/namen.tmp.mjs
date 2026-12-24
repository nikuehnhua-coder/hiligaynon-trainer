import { chromium } from '../stumm.mjs'
const br = await chromium.launch(); const s = await br.newPage(); await s.goto('http://localhost:5173/strasse-prototyp/neu/?nur=1')
const l = await s.evaluate(async () => { const { halteMitSzene } = await import('/src/strasse/szenen.ts'); const { stationenDer } = await import('/src/strasse/neu/stationen.tsx'); return [1,2,3,4,5].map((n) => { const h = halteMitSzene(n); return stationenDer(n, h).map((o,i) => ({ i, ort: o.ort, thema: h[i].thema, ufer: o.ufer, zone: o.zone, platz: o.platz, feld: o.feld, prov: o.prov, l: o.wz.links, r: o.wz.rechts })) }) })
console.log(JSON.stringify(l)); await br.close()
