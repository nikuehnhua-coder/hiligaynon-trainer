import json,sys,math
# Flüsse aus OpenStreetMap (ODbL) in die Kartenprojektion; Linien (river/canal) und Flussflächen (water=river)
d=json.load(open(sys.argv[1]))
LON0,LAT1=121.85,11.25; C=math.cos(math.radians(10.8)); F=1.5; K=1000*F
def P(lon,lat): return ((lon-LON0)*C*K,(LAT1-lat)*K)
geo=open(sys.argv[3]).read()
import re
feld=json.loads(re.search(r'SPIELFELD: number\[\] = (\[.*?\])',geo).group(1))
FELD=[(feld[i],feld[i+1]) for i in range(0,len(feld),2)]
def inpoly(x,y,pts):
  c=False; j=len(pts)-1
  for i in range(len(pts)):
    xi,yi=pts[i]; xj,yj=pts[j]
    if (yi>y)!=(yj>y) and x<(xj-xi)*(y-yi)/(yj-yi)+xi: c=not c
    j=i
  return c
def glatt(pts,n=2):
  for _ in range(n):
    if len(pts)<3: return pts
    q=[pts[0]]
    for i in range(len(pts)-1):
      a=pts[i]; b=pts[i+1]
      q+=[(.75*a[0]+.25*b[0],.75*a[1]+.25*b[1]),(.25*a[0]+.75*b[0],.25*a[1]+.75*b[1])]
    q.append(pts[-1]); pts=q
  return pts
def rdp(pts,eps):
  if len(pts)<3: return pts
  a,b=pts[0],pts[-1]; dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy) or 1e-9
  ds=[abs(dy*(p[0]-a[0])-dx*(p[1]-a[1]))/L for p in pts[1:-1]]
  i=max(range(len(ds)),key=ds.__getitem__)
  if ds[i]>eps: return rdp(pts[:i+2],eps)[:-1]+rdp(pts[i+1:],eps)
  return [a,b]
def rdp_ring(pts,eps):
  if len(pts)>2 and pts[0]==pts[-1]: pts=pts[:-1]
  if len(pts)<4: return pts
  m=len(pts)//2
  return rdp(pts[:m+1],eps)[:-1]+rdp(pts[m:]+[pts[0]],eps)[:-1]
import collections
laenge=collections.Counter()
for e in d['elements']:
  t=e.get('tags',{}); g=e.get('geometry',[])
  if t.get('waterway')=='river': laenge[t.get('name','')]+=sum(math.dist((g[i]['lon'],g[i]['lat']),(g[i+1]['lon'],g[i+1]['lat'])) for i in range(len(g)-1))*111
GROSS={'Iloilo River','Jalaur River','Jaro River','Jaro Floodway','Sibalom River','Aganan River','Tigum River'}
STADT={'Batiano River','Dungon Creek','Calajunan Creek'}
def nehmen(t):
  n=t.get('name','')
  if n in GROSS or n in STADT: return True
  return t.get('waterway')=='river' and n and laenge[n]>=20
gross=[];klein=[];flaechen=[];namen=set();linien=[]
for e in d['elements']:
  t=e.get('tags',{}); pts=[P(g['lon'],g['lat']) for g in e.get('geometry',[])]
  if len(pts)<2 or not any(inpoly(x,y,FELD) for x,y in pts): continue
  name=t.get('name','')
  if t.get('water')=='river' or t.get('natural')=='water':
    r=rdp_ring(pts,0.3)
    linien.append(['flaeche',[[round(x,1),round(y,1)] for x,y in r]]); flaechen.append('M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in r)+'Z'); namen.add(name); continue
  if not nehmen(t): continue
  s=glatt(rdp(pts,0.5)); linien.append(['gross' if name in GROSS else 'klein',[[round(x,1),round(y,1)] for x,y in s]])
  pfad='M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in s)
  (gross if name in GROSS else klein).append(pfad); namen.add(name)
print(len(gross),len(klein),len(flaechen),sorted(n for n in namen if n)[:40],file=sys.stderr)
open(sys.argv[2],'w').write(f"""// Automatisch erzeugt aus OpenStreetMap (© OpenStreetMap-Mitwirkende, ODbL): Flüsse (waterway=river/canal)
// und Flussflächen (water=river) im Spielfeld. Gleiche Projektion wie geodaten.ts.
export const FLUESSE = {json.dumps(''.join(gross))}
export const KANAELE = {json.dumps(''.join(klein))}
export const FLUSSFLAECHEN = {json.dumps(''.join(flaechen))}
""")
json.dump(linien,open('fluesse_linien.json','w'))
