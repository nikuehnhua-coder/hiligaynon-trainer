import json,sys,math,random
d=json.load(open(sys.argv[1])); orte=json.load(open('orte.json'))
LON0,LON1,LAT0,LAT1=121.85,123.05,10.35,11.25
F=1.5; K=1000*F; C=math.cos(math.radians(10.8))
def P(lon,lat): return ((lon-LON0)*C*K,(LAT1-lat)*K)
W,H=P(LON1,LAT0)
# Spielfeld: frei geformt um die Halte, die Südwestspitze (Anini-y, Nogas) und ganz Guimaras; außen Wolken
ROH=[(560,232),(584,150),(648,60),(740,22),(826,34),(870,110),(872,232),(910,318),(990,400),(1020,520),(1006,650),(980,780),(930,900),(820,970),(690,962),(590,920),(530,840),(470,790),(400,770),(300,800),(220,870),(150,960),(60,1000),(-40,960),(-60,800),(-40,690),(20,610),(96,556),(206,512),(300,486),(392,466),(470,432),(522,372),(540,300)]
def chaikin(p,n):
  for _ in range(n):
    q=[]
    for i in range(len(p)):
      a=p[i]; b=p[(i+1)%len(p)]
      q+= [(.75*a[0]+.25*b[0],.75*a[1]+.25*b[1]),(.25*a[0]+.75*b[0],.25*a[1]+.75*b[1])]
    p=q
  return p
FELD=chaikin([(x*F,y*F) for x,y in ROH],3)
GX0=min(p[0] for p in FELD); GY0=min(p[1] for p in FELD); GX1=max(p[0] for p in FELD); GY1=max(p[1] for p in FELD)
import collections
geteilt=collections.Counter()
for f in d['features']:
  g=f['geometry']; ps=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
  for poly in ps:
    for p in set((round(x,6),round(y,6)) for x,y in poly[0]): geteilt[p]+=1
def glaette(ring,grob=False):
  # Küstenpunkte (nur in einer Gemeinde) ausdünnen und weich runden; Grenzpunkte bleiben fest
  pts=[(P(x,y),geteilt[(round(x,6),round(y,6))]>=2) for x,y in ring[:-1]]
  dünn=[]
  for q,fest in pts:
    if (fest and not grob) or not dünn or math.hypot(q[0]-dünn[-1][0][0],q[1]-dünn[-1][0][1])>=(7 if grob else 1.6): dünn.append((q,fest))
  for _ in range(0 if grob else 2):
    neu=[]; n=len(dünn)
    for i,(q,fest) in enumerate(dünn):
      if fest: neu.append((q,True)); continue
      a=dünn[i-1][0]; b=dünn[(i+1)%n][0]
      neu.append(((.75*q[0]+.25*a[0],.75*q[1]+.25*a[1]),False))
      neu.append(((.75*q[0]+.25*b[0],.75*q[1]+.25*b[1]),False))
    dünn=neu
  return [q for q,_ in dünn]
polys=[]; teile=[]
for f in d['features']:
  g=f['geometry']; ps=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
  for poly in ps:
    ring=poly[0]; xs=[p[0] for p in ring]; ys=[p[1] for p in ring]
    if max(xs)<LON0-.9 or min(xs)>LON1+.9 or max(ys)<LAT0-.9 or min(ys)>LAT1+.9: continue
    bx=[P(*p) for p in ring]; X=[p[0] for p in bx]; Y=[p[1] for p in bx]
    grob=max(X)<GX0-90 or min(X)>GX1+90 or max(Y)<GY0-90 or min(Y)>GY1+90
    out=glaette(ring,grob)
    if len(out)<3: continue
    polys.append((min(p[0] for p in out),min(p[1] for p in out),max(p[0] for p in out),max(p[1] for p in out),out))
    teile.append('M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in out)+'Z')
def inpoly(x,y,pts):
  c=False; j=len(pts)-1
  for i in range(len(pts)):
    xi,yi=pts[i]; xj,yj=pts[j]
    if (yi>y)!=(yj>y) and x<(xj-xi)*(y-yi)/(yj-yi)+xi: c=not c
    j=i
  return c
def land(x,y): return any(a<=x<=c and b<=y<=e and inpoly(x,y,pts) for a,b,c,e,pts in polys)
def kueste_abstand(x,y,maxr=30):
  # grob: kleinster Radius, bei dem ein Punkt im Kreis Wasser ist
  for r in range(3,maxr,3):
    for k in range(12):
      w=k*math.pi/6
      if not land(x+r*math.cos(w),y+r*math.sin(w)): return r
  return maxr
random.seed(7)
O={k.split(',')[0]:P(*orte[k]) for k in orte if orte[k][0]}
O['Jaro']=P(122.557,10.724); O['La Paz']=P(122.578,10.72); O['Passi']=P(122.63,11.1); O['Miag-ao']=O.pop('Miagao')
O={k:[round(v[0],1),round(v[1],1)] for k,v in O.items()}
stadt=O['Iloilo City']
def frei(x,y,r):  # nicht direkt auf Orten
  return all(math.hypot(x-a,y-b)>r for a,b in O.values())
def imfeld(x,y,r=14): return inpoly(x,y,FELD) and all(inpoly(x+r*math.cos(k*.785),y+r*math.sin(k*.785),FELD) for k in range(8))
wald=[];felder=[];palmen=[];wellen=[];baeume=[];flecken=[];steine=[];haeuser=[]
for _ in range(34000):
  x=random.uniform(GX0,GX1); y=random.uniform(GY0,GY1)
  if not imfeld(x,y): continue
  if land(x,y):
    ka=kueste_abstand(x,y)
    if ka<=6 and len(steine)<100 and random.random()<.3 and frei(x,y,12): steine.append([round(x,1),round(y,1),round(random.uniform(1.2,2.6),1)])
    elif ka<=6 and len(palmen)<145 and frei(x,y,14) and math.hypot(x-stadt[0],y-stadt[1])>65: palmen.append([round(x,1),round(y,1),round(random.uniform(.7,1.15),2)])
    elif ka>=24 and len(wald)<360 and frei(x,y,22): wald.append([round(x,1),round(y,1),round(random.uniform(9,22),1)])
    elif ka>=12 and len(felder)<225 and frei(x,y,18): felder.append([round(x,1),round(y,1),round(random.uniform(8,16),1),round(random.uniform(-40,40))])
  else:
    if len(wellen)<90 and GX0<x<GX1 and GY0<y<GY1+60 and kueste_abstand_w(x,y) if False else None: pass
# Einzelbäume, große Farbflecken im Grün, kleine Häuser um die Orte
cnt=0
while (len(baeume)<630 or len(flecken)<125) and cnt<140000:
  cnt+=1; x=random.uniform(GX0,GX1); y=random.uniform(GY0,GY1)
  if not imfeld(x,y,8) or not land(x,y): continue
  ka=kueste_abstand(x,y,15)
  if len(flecken)<125 and ka>=12: flecken.append([round(x,1),round(y,1),round(random.uniform(18,42),1)])
  elif len(baeume)<630 and ka>=6 and frei(x,y,9): baeume.append([round(x,1),round(y,1),round(random.uniform(2.2,4.2),1)])
STADT=('Molo','Mandurriao','Arevalo','Lapuz','City Proper','Jaro','La Paz','Iloilo City')
for n,(ox,oy) in O.items():
  if n in STADT or n in ('Bacolod',): continue
  k=0; t=0
  while k<9 and t<400:
    t+=1; w=random.uniform(0,6.283); r=random.uniform(9,24); x=ox+r*math.cos(w); y=oy+r*math.sin(w)*0.8
    if land(x,y) and imfeld(x,y,6) and all(math.hypot(x-a,y-b)>4.5 for a,b,*_ in haeuser):
      haeuser.append([round(x,1),round(y,1),random.randrange(4)]); k+=1
# Wellen: im Wasser, nicht zu nah an der Küste
cnt=0
while len(wellen)<190 and cnt<50000:
  cnt+=1; x=random.uniform(GX0,GX1); y=random.uniform(GY0,GY1)
  if imfeld(x,y,10) and not land(x,y) and all(not land(x+r*math.cos(k),y+r*math.sin(k)) for r in (10,20) for k in (0,1.6,3.1,4.7)):
    wellen.append([round(x,1),round(y,1)])
# Strenge Prüfung: Deko liegt vollständig an Land und berührt keine Straße
import os
SEG=[]
if os.path.exists('strassen_linien.json'):
  for k,pts in json.load(open('strassen_linien.json')):
    if k=='faehre': continue
    for i in range(len(pts)-1): SEG.append((pts[i],pts[i+1]))
def seg_abstand(x,y,a,b):
  dx,dy=b[0]-a[0],b[1]-a[1]; L=dx*dx+dy*dy
  t=0 if L==0 else max(0,min(1,((x-a[0])*dx+(y-a[1])*dy)/L))
  return math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)
if os.path.exists('fluesse_linien.json'):
  for k,pts in json.load(open('fluesse_linien.json')):
    pts=pts+[pts[0]] if k=='flaeche' else pts
    for i in range(len(pts)-1): SEG.append((pts[i],pts[i+1]))
def strasse_frei(x,y,r):
  return all(seg_abstand(x,y,a,b)>r+4.5 for a,b in SEG if min(a[0],b[0])-r-4<x<max(a[0],b[0])+r+4 and min(a[1],b[1])-r-4<y<max(a[1],b[1])+r+4)
def ganz_land(x,y,r,n=16):
  return land(x,y) and all(land(x+r*math.cos(k*6.283/n),y+r*math.sin(k*6.283/n)) for k in range(n))
vorher=(len(wald),len(felder),len(baeume),len(haeuser),len(palmen))
wald=[w for w in wald if ganz_land(w[0],w[1],w[2]*1.15) and strasse_frei(w[0],w[1],w[2]*1.05)]
felder=[f for f in felder if ganz_land(f[0],f[1],f[2]*1.1,12) and strasse_frei(f[0],f[1],f[2])]
baeume=[b for b in baeume if ganz_land(b[0],b[1],b[2]*1.6,8) and strasse_frei(b[0],b[1],b[2])]
haeuser=[h for h in haeuser if ganz_land(h[0],h[1],4,8) and strasse_frei(h[0],h[1],2)]
palmen=[p for p in palmen if land(p[0],p[1]) and strasse_frei(p[0],p[1],2)]
steine=[t for t in steine if strasse_frei(t[0],t[1],t[2])]
print('vorher',vorher,file=sys.stderr)
print(len(wald),len(felder),len(palmen),len(wellen),len(baeume),len(flecken),len(steine),len(haeuser),file=sys.stderr)
open(sys.argv[2],'w').write(f"""// Automatisch erzeugt aus geoBoundaries PHL ADM3 (simplified), CC BY 3.0 IGO
// Quelle: NAMRIA, PSA, OCHA Philippines via geoboundaries.org. Ortskoordinaten: Wikipedia/Wikidata.
// Projektion: 1 Breitengrad = {K} Einheiten, Ausschnitt {LON0}–{LON1} O, {LAT0}–{LAT1} N.
// Wald, Felder, Palmen und Wellen sind zufällig verteilte Dekoration (Land/Wasser aus den Küstenlinien).
export const BREITE = {W:.0f}
export const HOEHE = {H:.0f}
/** Spielfeld; außerhalb liegen Wolken */
export const GEBIET = {{ x0: {GX0:.0f}, y0: {GY0:.0f}, x1: {GX1:.0f}, y1: {GY1:.0f} }}
/** Rand des Spielfelds (geglättet), außerhalb liegen Wolken: x,y,x,y,… */
export const SPIELFELD: number[] = {json.dumps([round(v,1) for p in FELD for v in p])}
export const LAND = {json.dumps(''.join(teile))}
export const ORTE: Record<string, [number, number]> = {json.dumps(O,ensure_ascii=False)}
export const WALD: [number, number, number][] = {json.dumps(wald)}
export const FELDER: [number, number, number, number][] = {json.dumps(felder)}
export const PALMEN: [number, number, number][] = {json.dumps(palmen)}
export const WELLEN: [number, number][] = {json.dumps(wellen)}
export const BAEUME: [number, number, number][] = {json.dumps(baeume)}
export const FLECKEN: [number, number, number][] = {json.dumps(flecken)}
export const STEINE: [number, number, number][] = {json.dumps(steine)}
/** Häuschen um die Orte: [x, y, Farbe 0–3] */
export const HAEUSER: [number, number, number][] = {json.dumps(haeuser)}
""")
