import json,sys,math,random
d=json.load(open(sys.argv[1])); orte=json.load(open('orte.json'))
LON0,LON1,LAT0,LAT1=121.85,123.05,10.35,11.25
K=1000; C=math.cos(math.radians(10.8))
def P(lon,lat): return ((lon-LON0)*C*K,(LAT1-lat)*K)
W,H=P(LON1,LAT0)
# Spielfeld (danach Wolken): ca. 122.0–122.82 O, 10.42–11.17 N
GX0,GY0=P(122.0,11.17); GX1,GY1=P(122.82,10.42)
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
    grob=max(xs)<121.97 or min(xs)>122.86 or min(ys)>11.2 or max(ys)<10.38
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
wald=[];felder=[];palmen=[];wellen=[]
for _ in range(9000):
  x=random.uniform(GX0-60,GX1+60); y=random.uniform(GY0-40,GY1+40)
  if land(x,y):
    ka=kueste_abstand(x,y)
    if ka<=6 and len(palmen)<70 and frei(x,y,14) and math.hypot(x-stadt[0],y-stadt[1])>45: palmen.append([round(x,1),round(y,1),round(random.uniform(.7,1.15),2)])
    elif ka>=24 and len(wald)<110 and frei(x,y,22): wald.append([round(x,1),round(y,1),round(random.uniform(9,22),1)])
    elif ka>=12 and len(felder)<70 and frei(x,y,18): felder.append([round(x,1),round(y,1),round(random.uniform(8,16),1),round(random.uniform(-40,40))])
  else:
    if len(wellen)<90 and GX0<x<GX1 and GY0<y<GY1+60 and kueste_abstand_w(x,y) if False else None: pass
# Wellen: im Wasser, nicht zu nah an der Küste
cnt=0
while len(wellen)<80 and cnt<20000:
  cnt+=1; x=random.uniform(GX0,GX1+40); y=random.uniform(GY0+150,GY1+60)
  if not land(x,y) and all(not land(x+r*math.cos(k),y+r*math.sin(k)) for r in (10,20) for k in (0,1.6,3.1,4.7)):
    wellen.append([round(x,1),round(y,1)])
print(len(wald),len(felder),len(palmen),len(wellen),file=sys.stderr)
open(sys.argv[2],'w').write(f"""// Automatisch erzeugt aus geoBoundaries PHL ADM3 (simplified), CC BY 3.0 IGO
// Quelle: NAMRIA, PSA, OCHA Philippines via geoboundaries.org. Ortskoordinaten: Wikipedia/Wikidata.
// Projektion: 1 Breitengrad = {K} Einheiten, Ausschnitt {LON0}–{LON1} O, {LAT0}–{LAT1} N.
// Wald, Felder, Palmen und Wellen sind zufällig verteilte Dekoration (Land/Wasser aus den Küstenlinien).
export const BREITE = {W:.0f}
export const HOEHE = {H:.0f}
/** Spielfeld; außerhalb liegen Wolken */
export const GEBIET = {{ x0: {GX0:.0f}, y0: {GY0:.0f}, x1: {GX1:.0f}, y1: {GY1:.0f} }}
export const LAND = {json.dumps(''.join(teile))}
export const ORTE: Record<string, [number, number]> = {json.dumps(O,ensure_ascii=False)}
export const WALD: [number, number, number][] = {json.dumps(wald)}
export const FELDER: [number, number, number, number][] = {json.dumps(felder)}
export const PALMEN: [number, number, number][] = {json.dumps(palmen)}
export const WELLEN: [number, number][] = {json.dumps(wellen)}
""")
