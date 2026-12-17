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

# =====================================================================================
# Platzierung in fester Reihenfolge. Jede Ebene trägt sich in eine gemeinsame Rasterkarte
# (Sperrmaske) ein; spätere Ebenen dürfen nur auf freie Zellen.
#   1 Küste/Meer  2 Gelände (Zonen, Berge)  3 Flüsse  4 Straßen (+Brücken, Fähre)
#   5 Orte (Gebäude auf freier Fläche, Beschriftungsflächen)  6 Vegetation nach Zonen
# Geodaten (Küste, Fluss- und Straßenverläufe) werden nie verändert.
# Die Maße stimmen mit REGELN in karte-prototyp/regeln.ts überein.
# =====================================================================================
import os
from array import array
random.seed(11)
O={k.split(',')[0]:P(*orte[k]) for k in orte if orte[k][0]}
O['Jaro']=P(122.557,10.724); O['La Paz']=P(122.578,10.72); O['Passi']=P(122.63,11.1); O['Miag-ao']=O.pop('Miagao')
O={k:[round(v[0],1),round(v[1],1)] for k,v in O.items()}
R=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','regeln.json')))
G=2.0  # Rastergröße in Karteneinheiten
X0=GX0-10; Y0=GY0-10
NX=int((GX1-X0+10)/G)+1; NY=int((GY1-Y0+10)/G)+1
LAND_,FLUSS_,STR_,BAU_,VEG_,REIS_,BERG_,INNEN_=1,2,4,8,16,32,64,128
M=array('H',[0])*(NX*NY)
SCHRIFT_=256
def zelle(x,y):
  i=int((x-X0)/G); j=int((y-Y0)/G)
  return (i,j) if 0<=i<NX and 0<=j<NY else None
def flag(x,y):
  z=zelle(x,y)
  return M[z[1]*NX+z[0]] if z else 0
def fuelle_poly(pts,f):
  zeilen={}
  n=len(pts)
  for k in range(n):
    (ax,ay),(bx,by)=pts[k],pts[(k+1)%n]
    if ay==by: continue
    if ay>by: ax,ay,bx,by=bx,by,ax,ay
    j0=max(0,int(math.ceil((ay-Y0)/G-0.5))); j1=min(NY-1,int(math.floor((by-Y0)/G-0.5)))
    for j in range(j0,j1+1):
      yc=Y0+(j+0.5)*G
      if ay<=yc<by: zeilen.setdefault(j,[]).append(ax+(yc-ay)*(bx-ax)/(by-ay))
  for j,xs in zeilen.items():
    xs.sort()
    for a,b in zip(xs[0::2],xs[1::2]):
      i0=max(0,int(math.ceil((a-X0)/G-0.5))); i1=min(NX-1,int(math.floor((b-X0)/G-0.5)))
      base=j*NX
      for i in range(i0,i1+1): M[base+i]|=f
def kreis_zellen(x,y,r):
  i0=max(0,int((x-r-X0)/G)); i1=min(NX-1,int((x+r-X0)/G)); j0=max(0,int((y-r-Y0)/G)); j1=min(NY-1,int((y+r-Y0)/G))
  for j in range(j0,j1+1):
    yc=Y0+(j+.5)*G
    for i in range(i0,i1+1):
      xc=X0+(i+.5)*G
      if (xc-x)**2+(yc-y)**2<=r*r: yield j*NX+i
def linie_markieren(pts,halb,f):
  for k in range(len(pts)-1):
    a,b=pts[k],pts[k+1]
    i0=max(0,int((min(a[0],b[0])-halb-X0)/G)); i1=min(NX-1,int((max(a[0],b[0])+halb-X0)/G))
    j0=max(0,int((min(a[1],b[1])-halb-Y0)/G)); j1=min(NY-1,int((max(a[1],b[1])+halb-Y0)/G))
    dx,dy=b[0]-a[0],b[1]-a[1]; L=dx*dx+dy*dy
    for j in range(j0,j1+1):
      yc=Y0+(j+.5)*G
      for i in range(i0,i1+1):
        xc=X0+(i+.5)*G
        t=0 if L==0 else max(0,min(1,((xc-a[0])*dx+(yc-a[1])*dy)/L))
        if (xc-a[0]-t*dx)**2+(yc-a[1]-t*dy)**2<=halb*halb: M[j*NX+i]|=f
def frei_kreis(x,y,r,verboten,braucht=LAND_|INNEN_):
  any_=False
  for c in kreis_zellen(x,y,r):
    any_=True
    m=M[c]
    if m&verboten or (m&braucht)!=braucht: return False
  return any_
def markiere_kreis(x,y,r,f):
  for c in kreis_zellen(x,y,r): M[c]|=f
def obb_ecken(x,y,w,h,grad):
  a=math.radians(grad); c,s=math.cos(a),math.sin(a)
  return [(x+c*dx-s*dy,y+s*dx+c*dy) for dx,dy in ((-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2))]
def obb_zellen(x,y,w,h,grad):
  a=math.radians(grad); c,s=math.cos(a),math.sin(a); r=math.hypot(w,h)/2
  for z in kreis_zellen(x,y,r):
    j,i=divmod(z,NX); xc=X0+(i+.5)*G-x; yc=Y0+(j+.5)*G-y
    u=c*xc+s*yc; v=-s*xc+c*yc
    if abs(u)<=w/2 and abs(v)<=h/2: yield z
def frei_obb(x,y,w,h,grad,verboten,braucht=LAND_|INNEN_):
  any_=False
  for z in obb_zellen(x,y,w,h,grad):
    any_=True
    m=M[z]
    if m&verboten or (m&braucht)!=braucht: return False
  return any_
def markiere_obb(x,y,w,h,grad,f):
  for z in obb_zellen(x,y,w,h,grad): M[z]|=f

# ---- 1 Küste und Meer ----------------------------------------------------------------
for a,b,c,e,pts in polys: fuelle_poly(pts,LAND_)
fuelle_poly(FELD,INNEN_)
# Abstand zum Meer (Chamfer 3-4, in Rasterzellen*3)
INF=60000
D=array('H',[0 if not (M[k]&LAND_) else INF for k in range(NX*NY)])
for j in range(NY):
  for i in range(NX):
    k=j*NX+i; v=D[k]
    if v==0: continue
    if i>0: v=min(v,D[k-1]+3)
    if j>0:
      v=min(v,D[k-NX]+3)
      if i>0: v=min(v,D[k-NX-1]+4)
      if i<NX-1: v=min(v,D[k-NX+1]+4)
    D[k]=v
for j in range(NY-1,-1,-1):
  for i in range(NX-1,-1,-1):
    k=j*NX+i; v=D[k]
    if v==0: continue
    if i<NX-1: v=min(v,D[k+1]+3)
    if j<NY-1:
      v=min(v,D[k+NX]+3)
      if i<NX-1: v=min(v,D[k+NX+1]+4)
      if i>0: v=min(v,D[k+NX-1]+4)
    D[k]=v
def meerabstand(x,y):
  z=zelle(x,y)
  return D[z[1]*NX+z[0]]*G/3 if z else 0
# Abstand eines Punktes zum Feldrand (Wolkengrenze)
def feldrand_abstand(x,y):
  best=1e9
  for k in range(len(FELD)):
    a=FELD[k]; b=FELD[(k+1)%len(FELD)]
    dx,dy=b[0]-a[0],b[1]-a[1]; L=dx*dx+dy*dy
    t=0 if L==0 else max(0,min(1,((x-a[0])*dx+(y-a[1])*dy)/L))
    best=min(best,math.hypot(x-a[0]-t*dx,y-a[1]-t*dy))
  return best

# ---- Linien laden ---------------------------------------------------------------------
STRL=[(k,p) for k,p in json.load(open('strassen_linien.json'))]
FLL=[(k,p) for k,p in json.load(open('fluesse_linien.json'))]
KORR=json.load(open('halt_korrektur.json'))
POS={k:(KORR.get(k) or v) for k,v in O.items()}
STADTTEILE=['City Proper','Molo','La Paz','Arevalo','Mandurriao','Jaro','Lapuz']
HALTE=[k for k in POS if k not in ('Iloilo City','Bacolod')]
ZENTRUM=POS['City Proper']

# Raumindex für Liniensegmente
def index_bauen(linien):
  idx={}
  for n,(k,p) in enumerate(linien):
    for s in range(len(p)-1):
      a,b=p[s],p[s+1]
      for cx in range(int(min(a[0],b[0])//20),int(max(a[0],b[0])//20)+1):
        for cy in range(int(min(a[1],b[1])//20),int(max(a[1],b[1])//20)+1):
          idx.setdefault((cx,cy),[]).append((k,a,b))
  return idx
def seg_d(x,y,a,b):
  dx,dy=b[0]-a[0],b[1]-a[1]; L=dx*dx+dy*dy
  t=0 if L==0 else max(0,min(1,((x-a[0])*dx+(y-a[1])*dy)/L))
  return math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)
def naechste(idx,x,y,rad=40):
  best=(1e9,None,None,None)
  for cx in range(int((x-rad)//20),int((x+rad)//20)+1):
    for cy in range(int((y-rad)//20),int((y+rad)//20)+1):
      for k,a,b in idx.get((cx,cy),()):
        d=seg_d(x,y,a,b)
        if d<best[0]: best=(d,k,a,b)
  return best
STR_IDX=index_bauen([(k,p) for k,p in STRL if k!='faehre'])
FL_LINIEN=[(k,p) for k,p in FLL if k!='flaeche']
FL_IDX=index_bauen(FL_LINIEN)
FL_FLAECHEN=[p for k,p in FLL if k=='flaeche']

def str_halb(k): return R['strasse_halb'] if k in ('trunk','primary') else R['nebenstrasse_halb']
def fl_halb(k): return R['fluss_gross_halb'] if k=='gross' else R['fluss_klein_halb']

# ---- 3 Flüsse (vor dem Gelände, damit Berge sie kennen) --------------------------------
for k,p in FL_LINIEN: linie_markieren(p,fl_halb(k),FLUSS_)
for p in FL_FLAECHEN: fuelle_poly([tuple(q) for q in p],FLUSS_)
# ---- 4 Straßen -------------------------------------------------------------------------
for k,p in STRL:
  if k!='faehre': linie_markieren(p,str_halb(k),STR_)

# ---- 2 Gelände: Berge im Landesinneren --------------------------------------------------
# Kandidaten aus dem westlichen Bergland von Panay (Art 0–2) und Hügel (Art 3, u. a. Guimaras)
# Berge und Hügel nur dort, wo das Höhenmodell (SRTM) wirklich Erhebungen zeigt; die höchsten am größten
HM=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'hoehe.json')))
def hoehe(x,y):
  i=int((x-HM['x0'])/HM['schritt']); j=int((y-HM['y0'])/HM['schritt'])
  return HM['h'][j*HM['nx']+i] if 0<=i<HM['nx'] and 0<=j<HM['ny'] else 0
def guimaras(x,y): return x>1040 and y>880
gipfel=[]
nx,ny,st=HM['nx'],HM['ny'],HM['schritt']
for j in range(2,ny-2):
  for i in range(2,nx-2):
    h=HM['h'][j*nx+i]
    x=HM['x0']+(i+.5)*st; y=HM['y0']+(j+.5)*st
    if h<R['huegel_ab_m'] or not flag(x,y)&INNEN_: continue
    r=int(R['gipfel_radius']/st)
    if all(HM['h'][jj*nx+ii]<=h for jj in range(max(0,j-r),min(ny,j+r+1)) for ii in range(max(0,i-r),min(nx,i+r+1))):
      gipfel.append((h,x,y))
gipfel.sort(reverse=True)
def berg_ok(x,y,g):
  w=R['berg_halbbreite']*g
  for k in range(-10,11):
    for dy in (-12*g,-4*g,0,4*g):
      px=x+w*k/10*(1-abs(dy)/(30*g)); py=y+dy
      if not (flag(px,py)&LAND_) or not (flag(px,py)&INNEN_): return False
      if not (flag(px,py+R['berg_rand'])&INNEN_) or not (flag(px,py-R['berg_rand'])&INNEN_): return False
  kueste=R['berg_kueste']*(0.6 if g<0.75 else 1)
  if meerabstand(x-w,y)<kueste*0.6 or meerabstand(x+w,y)<kueste*0.6 or meerabstand(x,y)<kueste: return False
  for c in kreis_zellen(x,y-R['berg_verdeckt_tiefe']*g*0.5,R['berg_halbbreite']*g*0.8):
    if M[c]&STR_: return False
  for h in HALTE:
    hx,hy=POS[h]
    if abs(hx-x)<w+30 and y-R['berg_verdeckt_tiefe']*g-20<hy<y+30: return False
  return True
BERGE=[]
for h,px,py in gipfel:
  if len(BERGE)>=R['berge_max']: break
  ziel=min(R['berg_g_max'],R['berg_g_min']+(h-R['huegel_ab_m'])/R['berg_g_pro_m'])
  art=3 if h<R['berg_ab_m'] or guimaras(px,py) else None
  best=None
  # Fußpunkt etwas südlich des Gipfels: das aufrechte Bild steigt nach Norden (hinten) an
  for dx in range(-24,25,6):
    for dy in range(-12,37,6):
      gg=ziel
      x=px+dx; y=py+14*ziel+dy
      while gg>=R['berg_g_min']*0.85 and not berg_ok(x,y,gg): gg-=0.05
      if gg>=R['berg_g_min']*0.85:
        sc=gg*100-math.hypot(dx,dy-0)*0.8
        if best is None or sc>best[0]: best=(sc,x,y,round(gg,2))
  if best is None: continue
  _,bx,by,bg=best
  if any(math.hypot(bx-b[0],(by-b[1])*1.6)<R['berg_halbbreite']*(bg+b[2])*0.6 for b in BERGE): continue
  BERGE.append([round(bx),round(by),bg,art if art is not None else random.choice((0,1,2)),int(h)])
  markiere_obb(bx,by-6*bg,R['berg_halbbreite']*2*bg*0.9,16*bg,0,BERG_)
print('Gipfel',len(gipfel),'gesetzt',len(BERGE),[(b[4],b[2]) for b in BERGE[:8]],file=sys.stderr)
BERGE.sort(key=lambda b:b[1])

# ---- 4b Brücken: überall, wo eine Straße Wasser quert ------------------------------------
def im_wasser(x,y):
  if not (flag(x,y)&LAND_): return True
  d,k,a,b=naechste(FL_IDX,x,y,8)
  if k is not None and d<=fl_halb(k)+0.3: return True
  return False
def schneidet(p1,p2,p3,p4):
  def o(a,b,c): return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
  r=(p2[0]-p1[0],p2[1]-p1[1]); q=(p4[0]-p3[0],p4[1]-p3[1])
  if abs(r[0]*q[1]-r[1]*q[0])<1e-9: return False
  return o(p1,p2,p3)*o(p1,p2,p4)<=0 and o(p3,p4,p1)*o(p3,p4,p2)<=0
def in_flussflaeche(x,y): return any(inpoly(x,y,f) for f in FL_FLAECHEN if min(q[0] for q in f)<=x<=max(q[0] for q in f) and min(q[1] for q in f)<=y<=max(q[1] for q in f))
def quert_fluss(a,b,lauf):
  mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2; rad=math.dist(a,b)/2+20
  for cx in range(int((mx-rad)//20),int((mx+rad)//20)+1):
    for cy in range(int((my-rad)//20),int((my+rad)//20)+1):
      for k,c,d in FL_IDX.get((cx,cy),()):
        if schneidet(a,b,c,d): return True
  return sum(1 for q in lauf if in_flussflaeche(*q))>len(lauf)*0.5
def bruecken_breite(k): return 5.8 if k in ('trunk','primary') else 4.2
BRUECKEN=[]
def bruecke_dazu(x,y,grad,laenge,breite,meer):
  for br in BRUECKEN:
    # schon überbrückt: Punkt liegt auf einer vorhandenen Brücke in gleicher Richtung
    dw=abs(((br[2]-grad)+90)%180-90)
    if math.hypot(br[0]-x,br[1]-y)<min(br[3],laenge)/2 and dw<25: return
  BRUECKEN.append([round(x,1),round(y,1),round(grad,1),round(laenge,1),round(breite,1),meer])
FL_SEGS=[(k,p[i],p[i+1]) for k,p in FL_LINIEN for i in range(len(p)-1)]
for k,p in STRL:
  if k=='faehre': continue
  for i in range(len(p)-1):
    a,b=p[i],p[i+1]
    mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2; rad=math.dist(a,b)/2+2
    for cx in range(int((mx-rad)//20),int((mx+rad)//20)+1):
      for cy in range(int((my-rad)//20),int((my+rad)//20)+1):
        for fk,c,d in FL_IDX.get((cx,cy),()):
          if not schneidet(a,b,c,d): continue
          # Schnittpunkt
          r=(b[0]-a[0],b[1]-a[1]); q=(d[0]-c[0],d[1]-c[1]); n=r[0]*q[1]-r[1]*q[0]
          t=((c[0]-a[0])*q[1]-(c[1]-a[1])*q[0])/n
          x,y=a[0]+t*r[0],a[1]+t*r[1]
          if not flag(x,y)&INNEN_: continue
          sinw=abs(n)/(math.hypot(*r)*math.hypot(*q))
          laenge=min(16,2*fl_halb(fk)/max(sinw,0.35)+4)
          bruecke_dazu(x,y,math.degrees(math.atan2(r[1],r[0])),laenge,bruecken_breite(k),0)
# Flussflächen und schmale Meeresarme: durchgehende Läufe über Wasser
for k,p in STRL:
  if k=='faehre': continue
  pts=[]
  for i in range(len(p)-1):
    a,b=p[i],p[i+1]; L=math.dist(a,b); n=max(1,int(L/0.5))
    for t in range(n): pts.append((a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n))
  pts.append(tuple(p[-1]))
  lauf=None
  for i,q in enumerate(pts+[None]):
    nass=q is not None and bool(flag(q[0],q[1])&INNEN_) and (not (flag(q[0],q[1])&LAND_) or in_flussflaeche(*q))
    if nass and lauf is None: lauf=i
    if not nass and lauf is not None:
      a=pts[max(0,lauf-3)]; b=pts[min(len(pts)-1,i+2)]
      L=math.dist(a,b)
      if 3<=L<=R['bruecke_max']:
        meer=1 if sum(1 for q2 in pts[lauf:i] if not flag(q2[0],q2[1])&LAND_)>(i-lauf)*0.5 else 0
        bruecke_dazu((a[0]+b[0])/2,(a[1]+b[1])/2,math.degrees(math.atan2(b[1]-a[1],b[0]-a[0])),L+1.5,bruecken_breite(k),meer)
      lauf=None
# Fährboote: in der Mitte jeder Fährlinie
BOOTE=[]
for k,p in STRL:
  if k!='faehre': continue
  L=sum(math.dist(p[i],p[i+1]) for i in range(len(p)-1)); acc=0
  for i in range(len(p)-1):
    l=math.dist(p[i],p[i+1])
    if acc+l>=L*0.5:
      t=(L*0.5-acc)/l; a,b=p[i],p[i+1]
      BOOTE.append([round(a[0]+(b[0]-a[0])*t,1),round(a[1]+(b[1]-a[1])*t,1),1 if b[0]>=a[0] else -1]); break
    acc+=l

# ---- 5 Orte: Gebäude auf freier Fläche an der Straße, Flächen für Schild und Beschriftung ----
GEBAEUDE={}
# Bildmaße (px) der aufrechten Objekte und Karteneinheiten pro px bei der kleinsten Zoomstufe, in der sie sichtbar sind
U_LAND=0.69; U_STADT=0.27; KIPP=math.cos(math.radians(40))
GEB_BOX=(-28,-46,28,4)       # Wahrzeichen relativ zu seinem Fußpunkt
SCHILD_BOX=(-17,-32,17,2)    # Schild relativ zum Halt
def bildbox(x,y,box,u,bezug):
  bx,by=bezug
  sx=(x-bx)/u; sy=(y-by)*KIPP/u
  return (sx+box[0],sy+box[1],sx+box[2],sy+box[3])
def boxen_ueberlappen(a,b): return a[0]<b[2] and b[0]<a[2] and a[1]<b[3] and b[1]<a[3]
for h in sorted(HALTE,key=lambda h:h not in STADTTEILE):
  sx,sy=POS[h]
  stadt=h in STADTTEILE
  r=R['gebaeude_r_stadt'] if stadt else R['gebaeude_r']
  best=None
  best=None
  for lock in ((1,1,2.4,0.55),(0.6,0.6,3.6,0.55),(0.45,0.45,4.5,0.45),(0.45,0.45,6,0.4)):
    kueste=R['gebaeude_kueste']*lock[0]; fluss=R['gebaeude_fluss']*lock[1]
    for dist in range(int(r*0.6),int(r*lock[2]*1.8)+1,2):
      for wk in range(0,360,15):
        # bevorzugt hinter der Straße (Norden), damit Schild und Straße davor frei bleiben
        a=math.radians(wk-90)
        bx=sx+dist*math.cos(a); by=sy+dist*math.sin(a)
        if meerabstand(bx,by)<kueste : continue
        d,k,_,_=naechste(FL_IDX,bx,by,fluss+6)
        if k is not None and d<fluss: continue
        if not frei_kreis(bx,by,r*(0.32 if stadt else lock[3]),STR_|BAU_|BERG_|FLUSS_): continue
        u=U_STADT if stadt else U_LAND
        gb=bildbox(bx,by,GEB_BOX,u,(sx,sy))
        if any(boxen_ueberlappen(gb,bildbox(*POS[h2],SCHILD_BOX,u,(sx,sy))) for h2 in HALTE if (h2 in STADTTEILE)==stadt and math.dist(POS[h2],(sx,sy))<120): continue
        if any(boxen_ueberlappen(gb,bildbox(*GEBAEUDE[h2],GEB_BOX,u,(sx,sy))) for h2 in GEBAEUDE if (h2 in STADTTEILE)==stadt and math.dist(GEBAEUDE[h2],(sx,sy))<120): continue
        sc=dist+abs(((wk+180)%360)-180)*0.12
        if best is None or sc<best[0]: best=(sc,bx,by)
    if best: break
  if best is None:
    print('KEIN PLATZ für',h,file=sys.stderr); bx,by=sx,sy-r
  else: _,bx,by=best
  GEBAEUDE[h]=[round(bx,1),round(by,1)]
  markiere_kreis(bx,by,r*0.75,BAU_)
  # Schild und Beschriftung (beide Seiten möglich): Fläche neben dem Halt freihalten
  lf=U_STADT/U_LAND if stadt else 1
  markiere_obb(sx,sy+(R['label_tief']/2-R['label_hoch']/2)*lf,R['label_breit']*2*lf,(R['label_tief']+R['label_hoch'])*lf,0,SCHRIFT_)
cx,cy=POS['Iloilo City']

def stadtnah(x,y): return math.hypot(x-ZENTRUM[0],y-ZENTRUM[1])<R['stadt_radius']

# ---- 6 Vegetation nach Zonen, in Gruppen -------------------------------------------------
VERBOTEN=FLUSS_|STR_|BAU_|VEG_|REIS_|BERG_|SCHRIFT_
def huegelzone(x,y):
  for bx,by,g,art,_ in BERGE:
    w=R['berg_halbbreite']*g
    if ((x-bx)/(w*1.7))**2+((y-by+8*g)/(w*0.9))**2<1: return True
  return guimaras(x,y) and meerabstand(x,y)>18
def zufallspunkt():
  return random.uniform(GX0,GX1),random.uniform(GY0,GY1)

# Palmen: locker in kurzen Reihen entlang der Küste
PALMEN=[];zentren=[]
for _ in range(60000):
  if len(zentren)>=R['palmen_gruppen']: break
  x,y=zufallspunkt()
  if not (flag(x,y)&INNEN_) or not (flag(x,y)&LAND_): continue
  d=meerabstand(x,y)
  if not 3<=d<=7 or stadtnah(x,y): continue
  if any(math.hypot(x-a,y-b)<R['palmen_gruppen_abstand'] for a,b in zentren): continue
  gruppe=[]
  for _ in range(40):
    if len(gruppe)>=random.randint(3,5): break
    px=x+random.uniform(-14,14); py=y+random.uniform(-9,9)
    if not 2.5<=meerabstand(px,py)<=8: continue
    if any(math.hypot(px-a,py-b)<5.5 for a,b,_ in gruppe): continue
    if not frei_kreis(px,py,R['palme_r'],VERBOTEN&~VEG_): continue
    gruppe.append([round(px,1),round(py,1),round(random.uniform(0.95,1.15),2)])
  if len(gruppe)>=2:
    zentren.append((x,y))
    for px,py,g in gruppe: PALMEN.append([px,py,g]); markiere_kreis(px,py,R['palme_r'],VEG_)

# Wald an den Berghängen: dichte Gruppen flacher Kronen um den Bergfuß
WALD=[]
for bx,by,g,art,_ in BERGE:
  w=R['berg_halbbreite']*g
  for _ in range(14 if art<3 else 6):
    seite=random.choice((-1,1))
    x=bx+seite*w*random.uniform(0.35,1.35); y=by+w*random.uniform(0.12,0.5)
    r=round(random.uniform(9,16),1)
    if frei_kreis(x,y,r*0.9,VERBOTEN):
      WALD.append([round(x,1),round(y,1),r]); markiere_kreis(x,y,r*0.95,VEG_)

# Reisfelder: zusammenhängende Flächen in der Ebene, nach der nächsten Straße/dem nächsten Fluss ausgerichtet
FELDER=[];HUETTEN=[];gruppen=0
for _ in range(90000):
  if gruppen>=R['reis_gruppen']: break
  x,y=zufallspunkt()
  if not (flag(x,y)&INNEN_) or not (flag(x,y)&LAND_): continue
  if meerabstand(x,y)<14 or stadtnah(x,y) or huegelzone(x,y): continue
  d1,k1,a1,b1=naechste(STR_IDX,x,y,70)
  d2,k2,a2,b2=naechste(FL_IDX,x,y,70)
  if k1 is None and k2 is None: continue
  a,b=(a1,b1) if d1<=d2 else (a2,b2)
  grad=math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]))
  grad=((grad+90)%180)-90
  r=round(random.uniform(9,12),1); w=2*r; h=1.25*r; gap=1.6
  ux,uy=math.cos(math.radians(grad)),math.sin(math.radians(grad))
  vx,vy=-uy,ux
  reihen=random.choice((1,2,2)); spalten=random.choice((2,3,3,4))
  neu=[]
  for zr in range(reihen):
    for zs in range(spalten):
      fx=x+ux*zs*(w+gap)+vx*zr*(h+gap); fy=y+uy*zs*(w+gap)+vy*zr*(h+gap)
      ok=frei_obb(fx,fy,w+2*R['reis_abstand'],h+2*R['reis_abstand'],grad,VERBOTEN)
      if ok:
        ec=obb_ecken(fx,fy,w+1,h+1,grad)
        proben=ec+[((ec[i][0]+ec[(i+1)%4][0])/2,(ec[i][1]+ec[(i+1)%4][1])/2) for i in range(4)]
        for px,py in proben:
          d,kk,_,_=naechste(FL_IDX,px,py,12)
          if kk is not None and d<fl_halb(kk)+0.4: ok=False;break
          d,kk,_,_=naechste(STR_IDX,px,py,12)
          if kk is not None and d<str_halb(kk)+0.4: ok=False;break
          if in_flussflaeche(px,py): ok=False;break
      if ok:
        neu.append([round(fx,1),round(fy,1),r,round(grad,1)])
  if len(neu)<2: continue
  for f in neu: FELDER.append(f); markiere_obb(f[0],f[1],2*f[2]+2,1.25*f[2]+2,f[3],REIS_)
  gruppen+=1
  # Gruppenabstand: Lücke um die ganze Gruppe
  for f in neu: markiere_obb(f[0],f[1],2*f[2]+R['reis_luecke'],1.25*f[2]+R['reis_luecke'],f[3],VEG_)
  if random.random()<0.45:
    f=neu[-1]
    for s in (1,-1):
      hx=f[0]+ux*s*(f[2]+6); hy=f[1]+uy*s*(f[2]+6)
      if frei_kreis(hx,hy,R['huette_r'],VERBOTEN&~VEG_):
        HUETTEN.append([round(hx,1),round(hy,1)]); markiere_kreis(hx,hy,R['huette_r'],BAU_); break

# Baumgruppen: locker in der Hügelzone, vereinzelt in der Ebene
BUESCHE=[];zentren=[]
for _ in range(80000):
  if len(zentren)>=R['busch_gruppen']: break
  x,y=zufallspunkt()
  if not (flag(x,y)&INNEN_) or not (flag(x,y)&LAND_) or meerabstand(x,y)<10: continue
  huegel=huegelzone(x,y)
  if not huegel and random.random()<0.6: continue
  if any(math.hypot(x-a,y-b)<R['busch_gruppen_abstand'] for a,b in zentren): continue
  gruppe=[]
  for _ in range(30):
    if len(gruppe)>=random.randint(3,6): break
    px=x+random.uniform(-12,12); py=y+random.uniform(-8,8)
    g=round(random.uniform(0.8,1.05),2)
    if any(math.hypot(px-a,py-b)<7 for a,b,_ in gruppe): continue
    if not frei_kreis(px,py,R['busch_r']*g,VERBOTEN): continue
    gruppe.append([round(px,1),round(py,1),g])
  if len(gruppe)>=3:
    zentren.append((x,y))
    for b in gruppe: BUESCHE.append(b); markiere_kreis(b[0],b[1],R['busch_r']*b[2],VEG_)

# Häuschen: in kleinen Gruppen um die Orte (nicht vor Gebäude oder Beschriftung)
HAEUSER=[]
for h in HALTE:
  if h in STADTTEILE: continue
  sx,sy=POS[h]; n=0
  for _ in range(300):
    if n>=4: break
    a=random.uniform(0,2*math.pi); d=random.uniform(18,40)
    x=sx+d*math.cos(a); y=sy+d*math.sin(a)*0.8
    if meerabstand(x,y)<6: continue
    if frei_kreis(x,y,R['haus_r'],VERBOTEN):
      HAEUSER.append([round(x,1),round(y,1),random.randrange(3)]); markiere_kreis(x,y,R['haus_r']+1,BAU_); n+=1
# Stadt: dichter, aber nur auf freien Flächen
for _ in range(4000):
  if sum(1 for hx,hy,_ in HAEUSER if math.hypot(hx-ZENTRUM[0],hy-ZENTRUM[1])<R['stadt_radius'])>=26: break
  a=random.uniform(0,2*math.pi); d=random.uniform(10,R['stadt_radius'])
  x=ZENTRUM[0]+d*math.cos(a); y=ZENTRUM[1]+d*math.sin(a)*0.8
  if meerabstand(x,y)<6: continue
  if frei_kreis(x,y,R['haus_r'],VERBOTEN):
    HAEUSER.append([round(x,1),round(y,1),random.randrange(3)]); markiere_kreis(x,y,R['haus_r']+1,BAU_)

# Wellen: wenige, weit draußen im ruhigen Wasser
WELLEN=[]
for _ in range(40000):
  if len(WELLEN)>=R['wellen']: break
  x,y=zufallspunkt()
  if not (flag(x,y)&INNEN_) or flag(x,y)&LAND_: continue
  if feldrand_abstand(x,y)<40: continue
  if any(not (flag(x+dx,y+dy)&INNEN_) or flag(x+dx,y+dy)&LAND_ for dx,dy in ((22,0),(-22,0),(0,22),(0,-22),(16,16),(-16,-16))): continue
  if any(math.hypot(x-a,y-b)<55 for a,b in WELLEN): continue
  WELLEN.append([round(x,1),round(y,1)])

# Flussmündungen: weicher Übergang ins Meer
MUENDUNGEN=[]
for k,p in FL_LINIEN:
  for e in (p[0],p[-1]):
    if meerabstand(*e)<=3 and flag(*e)&INNEN_:
      MUENDUNGEN.append([e[0],e[1],round(fl_halb(k)*2.6,1)])

print('Berge',len(BERGE),'Brücken',len(BRUECKEN),'Boote',len(BOOTE),'Palmen',len(PALMEN),'Wald',len(WALD),'Felder',len(FELDER),'Hütten',len(HUETTEN),'Büsche',len(BUESCHE),'Häuser',len(HAEUSER),'Wellen',len(WELLEN),'Mündungen',len(MUENDUNGEN),file=sys.stderr)
J=lambda v: json.dumps(v,ensure_ascii=False)
open(sys.argv[2],'w').write(f"""// Automatisch erzeugt von werkzeuge/platzierung.py – nicht von Hand ändern.
// Küsten: geoBoundaries PHL ADM3 (simplified), CC BY 3.0 IGO (NAMRIA, PSA, OCHA via geoboundaries.org).
// Ortskoordinaten: Wikipedia/Wikidata. Projektion: 1 Breitengrad = {K:.0f} Einheiten, Ausschnitt {LON0}–{LON1} O, {LAT0}–{LAT1} N.
// Alle Deko-Objekte sind in fester Reihenfolge platziert (Küste → Gelände → Flüsse → Straßen → Orte → Vegetation)
// und halten die Regeln aus regeln.ts ein.
export const BREITE = {W:.0f}
export const HOEHE = {H:.0f}
/** Spielfeld; außerhalb liegen Wolken */
export const GEBIET = {{ x0: {GX0:.0f}, y0: {GY0:.0f}, x1: {GX1:.0f}, y1: {GY1:.0f} }}
/** Rand des Spielfelds (geglättet): x,y,x,y,… */
export const SPIELFELD: number[] = {J([round(v,1) for p in FELD for v in p])}
export const LAND = {J(''.join(teile))}
export const ORTE: Record<string, [number, number]> = {J(O)}
/** Berge und Hügel nach SRTM-Höhen: [x, y, Größe, Art 0–2 = Berg, 3 = Hügel, Gipfelhöhe in m] */
export const BERGE: [number, number, number, number, number][] = {J(BERGE)}
/** Gebäude (Wahrzeichen) je Halt: freie Fläche an der Straße */
export const GEBAEUDE: Record<string, [number, number]> = {J(GEBAEUDE)}
/** Brücken: [x, y, Winkel, Länge, Breite, über Meer?] */
export const BRUECKEN: [number, number, number, number, number, number][] = {J(BRUECKEN)}
/** Fährboote: [x, y, Richtung] */
export const BOOTE: [number, number, number][] = {J(BOOTE)}
export const PALMEN: [number, number, number][] = {J(PALMEN)}
export const WALD: [number, number, number][] = {J(WALD)}
/** Reisfelder: [x, y, Größe, Winkel] */
export const FELDER: [number, number, number, number][] = {J(FELDER)}
export const HUETTEN: [number, number][] = {J(HUETTEN)}
/** Baumgruppen: [x, y, Größe] */
export const BUESCHE: [number, number, number][] = {J(BUESCHE)}
/** Häuschen: [x, y, Farbe 0–2] */
export const HAEUSER: [number, number, number][] = {J(HAEUSER)}
export const WELLEN: [number, number][] = {J(WELLEN)}
/** Flussmündungen: [x, y, Breite] */
export const MUENDUNGEN: [number, number, number][] = {J(MUENDUNGEN)}
""")
