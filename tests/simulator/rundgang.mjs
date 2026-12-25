// Fährt in der sichtbaren App im Simulator Stationen ab, prüft sie und legt alle Bilder auf einen Bogen:
//   node tests/simulator/rundgang.mjs <Geräte-ID> bogen.png [Höhe je Bild] [1:Jaro 2:Pavia …]
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { chromium } from '../stumm.mjs'

const [geraet, ziel, hoehe = 420, ...wahl] = process.argv.slice(2)
const ORTE = wahl.length ? wahl : ['1:Jaro', '1:Molo', '1:City Proper', '2:Pavia', '2:Cabatuan', '2:Janiuay', '2:Oton', '3:Jordan', '3:San Lorenzo', '3:Sibunag', '4:Bacolod', '4:Silay', '4:Bago', '5:Roxas City', '5:Sigma', '5:Dao', '6:Passi', '6:Banate', '6:Estancia']
const ordner = mkdtempSync(`${tmpdir()}/rundgang-`)
const fern = async (text) => (await fetch('http://localhost:4185/__fern/neu', { method: 'POST', headers: { 'x-fern': '1' }, body: text, signal: AbortSignal.timeout(20000) })).text()
const bilder = []
for (const o of ORTE) {
  const [linie, ort] = o.split(':')
  const r = await fern(`const $=(s)=>document.querySelector(s),warte=(ms)=>new Promise((r)=>setTimeout(r,ms));
    const chip=document.querySelectorAll('.linien-chip')[${linie - 1}];
    if(!chip.classList.contains('aktiv')){chip.click();await warte(700)}
    const name=()=>$('.halt-titel').textContent.trim(),da=()=>name().startsWith(${JSON.stringify(ort)}+' ')||name()===${JSON.stringify(ort)};
    for(const pfeil of ['Nächster Halt','Voriger Halt'])for(let i=0;i<40&&!da();i++){const k=$('[aria-label="'+pfeil+'"]');if(!k||k.disabled)break;k.click();await warte(50)}
    for(let i=0;i<40&&!$('.neu-laden.weg');i++)await warte(100);
    await warte(1500);
    const raus=[...document.querySelectorAll('.halt-info button,.tabs,.halt-titel')].filter((e)=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)}).map((e)=>e.className);
    return [name(),da()?'da':'FALSCHER HALT',$('.neu-laden').className.trim(),raus.length?'RAGT RAUS '+raus:'',Math.round($('.halt-info .haupt')?.getBoundingClientRect().bottom),Math.round(visualViewport.height)]`)
  console.log(r)
  const f = `${ordner}/${bilder.length}.png`
  execFileSync('xcrun', ['simctl', 'io', geraet, 'screenshot', f], { stdio: 'ignore' })
  execFileSync('sips', ['-Z', String(hoehe * 2), f], { stdio: 'ignore' })
  bilder.push(f)
}
const br = await chromium.launch()
const s = await br.newPage({ viewport: { width: 1500, height: 100 } })
await s.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;gap:5px;background:#fff">${bilder.map((b) => `<img style="height:${hoehe}px" src="data:image/png;base64,${readFileSync(b).toString('base64')}">`).join('')}`)
await s.waitForTimeout(500)
await s.screenshot({ path: ziel, fullPage: true })
await br.close()
