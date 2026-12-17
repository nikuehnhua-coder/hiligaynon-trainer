import json,sys,math,collections,heapq
d=json.load(open(sys.argv[1]))
import os
if len(sys.argv)>3:
  ids={e['id'] for e in d['elements']}
  d['elements']+=[e for e in json.load(open(sys.argv[3]))['elements'] if e['id'] not in ids]
LON0,LAT1=121.85,11.25; C=math.cos(math.radians(10.8)); F=1.5; K=1000*F
def P(lon,lat): return ((lon-LON0)*C*K,(LAT1-lat)*K)
GX0,GY0,GX1,GY1=-90,30,1530,1500
ORTE={'Lapuz':(1077.6,819.2),'La Paz':(1072.7,795.0),'City Proper':(1053.0,832.2),'Molo':(1031.4,825.0),'Arevalo':(974.8,846.3),'Mandurriao':(1006.8,799.9),'Jaro':(1041.8,789.0),
'Pavia':(1019.1,712.5),'Santa Barbara':(1008.4,640.3),'Passi':(1149.3,225.0),'Janiuay':(957.8,450.0),'Cabatuan':(928.2,555.0),'Oton':(918.9,835.3),'Tigbauan':(777.4,862.9),'Guimbal':(692.5,870.0),
'Miag-ao':(567.6,908.7),'San Joaquin':(338.9,975.0),'Jordan':(1087.1,981.0),'Nueva Valencia':(1016.7,1086.0),'Buenavista':(1175.8,829.5)}
RANG={'trunk':0,'primary':1,'secondary':2,'tertiary':3,'faehre':4}
FAEHREN={'Iloilo - Jordan RORO','Iloilo – Buenavista'}
ways=[]
for e in d['elements']:
  t=e['tags']; k=t.get('highway') or ('faehre' if t.get('route')=='ferry' else None)
  if k=='faehre' and t.get('name') not in FAEHREN: continue
  if k is None: continue
  pts=[P(g['lon'],g['lat']) for g in e['geometry']]
  if not any(GX0-30<x<GX1+30 and GY0-30<y<GY1+30 for x,y in pts): continue
  ways.append((k,e['nodes'],pts))
nutz=collections.Counter(n for k,ns,_ in ways for n in ns)
# Kanten zwischen Knoten (Kreuzungen/Enden)
kanten=[]; pos={}
for k,ns,pts in ways:
  for n,p in zip(ns,pts): pos[n]=p
  start=0
  for i in range(1,len(ns)):
    if nutz[ns[i]]>1 or i==len(ns)-1:
      kanten.append((k,ns[start],ns[i],pts[start:i+1])); start=i
# Fähren an das Straßennetz anbinden (Endpunkte → nächster Straßenknoten)
strknoten=[n for n in pos if any(True for _ in [0])]
def naechster(p,klassen):
  best=None
  for k,a,b,pts in kanten:
    if k not in klassen: continue
    for n in (a,b):
      dd=math.dist(pos[n],p)
      if best is None or dd<best[0]: best=(dd,n)
  return best
klassen_netz={'trunk','primary','secondary','tertiary'}
for k,a,b,pts in list(kanten):
  if k=='faehre':
    for n in (a,b):
      dd,m=naechster(pos[n],klassen_netz)
      if dd<6 and m!=n: kanten.append(('anschluss',n,m,[pos[n],pos[m]]))
def laenge(pts): return sum(math.dist(pts[i],pts[i+1]) for i in range(len(pts)-1))
adj=collections.defaultdict(list)
for i,(k,a,b,pts) in enumerate(kanten):
  w=laenge(pts)*(1.0 if k!='faehre' else 1.5)*(1.25 if k=='tertiary' else 1)
  adj[a].append((b,w,i)); adj[b].append((a,w,i))
# Halte an nächsten Knoten des Hauptnetzes (ohne tertiary) hängen
halt={}
for o,p in ORTE.items():
  dd,n=naechster(p,{'trunk','primary','secondary'})
  halt[o]=n; print(f'{o:15} {dd:5.1f}',file=sys.stderr)
# Welche Kanten werden für Fahrten zwischen Halten gebraucht? (kürzeste Wege zwischen aufeinanderfolgenden + allen Paaren)
def dijkstra(s):
  dist={s:0}; vor={}; q=[(0,s)]
  while q:
    dd,u=heapq.heappop(q)
    if dd>dist[u]: continue
    for v,w,i in adj[u]:
      if dd+w<dist.get(v,1e18): dist[v]=dd+w; vor[v]=(u,i); heapq.heappush(q,(dd+w,v))
  return dist,vor
gebraucht=set()
# Verzweigter Pfad: Wege zwischen benachbarten Halten (wie PFAD in Karte.tsx)
PFAD=[('City Proper','Molo'),('City Proper','La Paz'),('City Proper','Jordan'),('Molo','Arevalo'),('Molo','Mandurriao'),('La Paz','Jaro'),('La Paz','Lapuz'),('Arevalo','Oton'),('Oton','Tigbauan'),('Tigbauan','Guimbal'),('Guimbal','Miag-ao'),('Miag-ao','San Joaquin'),('Jaro','Pavia'),('Mandurriao','Pavia'),('Pavia','Santa Barbara'),('Santa Barbara','Cabatuan'),('Cabatuan','Janiuay'),('Santa Barbara','Passi'),('Jordan','Buenavista'),('Jordan','Nueva Valencia')]
for o,o2s in [(a,[b]) for a,b in PFAD]:
  dist,vor=dijkstra(halt[o])
  for o2 in o2s:
    v=halt[o2]
    if v not in dist: print('NICHT ERREICHBAR',o,o2,file=sys.stderr); continue
    while v!=halt[o]: u,i=vor[v]; gebraucht.add(i); v=u
# Zwei Hauptstraßen laufen sichtbar weiter in die Wolken: Küstenstraße Richtung Osten (nach Banate) und nördlich von Passi
def weg(von,ziel_p):
  _,n=naechster(ziel_p,{'trunk','primary','secondary','tertiary'} if ziel_p[0]<225 else {'trunk','primary'})
  dist,vor=dijkstra(von); v=n
  if v not in dist: print('kein Weg',ziel_p,file=sys.stderr); return
  while v!=von: u,i=vor[v]; gebraucht.add(i); v=u
weg(halt['Lapuz'],P(122.79,11.0))
weg(halt['Passi'],P(122.66,11.19))
# Küstenstraße im Westen: um die Südwestspitze (Anini-y) und nach Norden Richtung San Jose (Antique)
_,anini=naechster(P(121.926,10.433),{'trunk','primary','secondary','tertiary'})
weg(halt['San Joaquin'],P(121.926,10.433))
weg(anini,P(121.94,10.744))
# Gezeichnet: Hauptstraßen (trunk/primary/secondary) im Gebiet + alle gebrauchten Kanten; tertiary nur wenn gebraucht
def rdp(pts,eps):
  if len(pts)<3: return pts
  a,b=pts[0],pts[-1]; dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy) or 1e-9
  ds=[abs(dy*(p[0]-a[0])-dx*(p[1]-a[1]))/L for p in pts[1:-1]]
  i=max(range(len(ds)),key=ds.__getitem__)
  if ds[i]>eps: return rdp(pts[:i+2],eps)[:-1]+rdp(pts[i+1:],eps)
  return [a,b]
zeichnen=collections.defaultdict(list)
linien=[]
behalten=set()
for i,(k,a,b,pts) in enumerate(kanten):
  mx=sum(p[0] for p in pts)/len(pts); my=sum(p[1] for p in pts)/len(pts)
  stadt=937<mx<1110 and 742<my<877
  if i in gebraucht:
    behalten.add(i)
    s=rdp(pts,0.35)
    linien.append([k,[[round(x,1),round(y,1)] for x,y in s]])
    zeichnen['strasse' if k in ('trunk','primary') else ('faehre' if k=='faehre' else ('anschluss' if k=='anschluss' else 'neben'))].append('M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in s))
# Netz für den Jeepney: nur behaltene Kanten
knoten={}; netz=[]
def kid(n):
  if n not in knoten: knoten[n]=len(knoten)
  return knoten[n]
for i in sorted(behalten):
  k,a,b,pts=kanten[i]
  s=rdp(pts,0.35)
  netz.append([kid(a),kid(b),round(laenge(pts)*(1.5 if k=='faehre' else 1),1),1 if k=='faehre' else 0,[round(v,1) for p in s for v in p]])
print({k:len(v) for k,v in zeichnen.items()}, len(knoten), len(netz), file=sys.stderr)
open(sys.argv[2],'w').write(f"""// Automatisch erzeugt aus OpenStreetMap (© OpenStreetMap-Mitwirkende, ODbL): Straßen (trunk/primary/secondary,
// tertiary nur wo als Verbindung gebraucht) und die Fähren Iloilo–Jordan und Iloilo–Buenavista. Gleiche Projektion wie geodaten.ts.
export const STRASSEN = {json.dumps(''.join(zeichnen['strasse']))}
export const NEBENSTRASSEN = {json.dumps(''.join(zeichnen['neben']+zeichnen['anschluss']))}
export const FAEHREN = {json.dumps(''.join(zeichnen['faehre']))}
/** Straßennetz für den Jeepney: [von, nach, Länge, Fähre?, Punkte x,y,x,y…] */
export const NETZ: [number, number, number, number, number[]][] = {json.dumps(netz)}
/** Knoten im Netz, an dem jeder Halt liegt */
export const HALT_KNOTEN: Record<string, number> = {json.dumps({o:knoten[n] for o,n in halt.items()},ensure_ascii=False)}
/** Halte, deren Wikipedia-Koordinate deutlich neben der Straße liegt, sitzen an der Straße */
export const HALT_KORREKTUR: Record<string, [number, number]> = {json.dumps({o:[round(pos[n][0],1),round(pos[n][1],1)] for o,n in halt.items() if math.dist(pos[n],ORTE[o])>3},ensure_ascii=False)}
""")

json.dump(linien,open('strassen_linien.json','w'))

# Endgültige Haltepositionen (an die Straße gerückt) für die Platzierung
json.dump({o:[round(pos[n][0],1),round(pos[n][1],1)] for o,n in halt.items() if math.dist(pos[n],ORTE[o])>3},open('halt_korrektur.json','w'),ensure_ascii=False)
