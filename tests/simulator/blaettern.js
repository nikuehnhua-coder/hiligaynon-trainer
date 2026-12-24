// Blättert fünf Halte ruhig und schnell hin und zurück und misst die Bilder: Zeit nach Beginn : Dauer aller Hänger über 60 ms
const warte=(ms)=>new Promise(f=>setTimeout(f,ms));
let z=[],an=true,a=performance.now();const f=()=>{const n=performance.now();z.push([n,n-a]);a=n;if(an)requestAnimationFrame(f)};requestAnimationFrame(f);
const klick=(n)=>document.querySelector(`[aria-label="${n}"]`).click();
const aus=[];
const serie=async(name,knopf,pause)=>{z=[];const t0=performance.now();for(let i=0;i<5;i++){klick(knopf);await warte(pause)}await warte(900);const d=z.map(x=>x[1]).sort((p,q)=>p-q);aus.push(`${name}: ${z.length} Bilder, 95% ${Math.round(d[Math.floor(d.length*.95)])}, max ${Math.round(d[d.length-1])}, >33: ${d.filter(x=>x>34).length}, >80: ${d.filter(x=>x>80).length} | ${z.filter(x=>x[1]>60).map(x=>Math.round(x[0]-t0)+":"+Math.round(x[1])).join(" ")}`)};
await serie('ruhig rechts','Nächster Halt',1300);await serie('ruhig links','Voriger Halt',1300);await serie('schnell rechts','Nächster Halt',300);await serie('schnell links','Voriger Halt',300);
an=false;return aus.concat(document.querySelector('.halt-kicker').textContent);
