import sys,json,math
# lädt baue2-Funktionen ohne Ausgabe: führe Datei bis vor die Deko-Erzeugung aus
src=open('baue2.py').read()
cut=src.index("random.seed(7)")
sys.argv=['x',sys.argv[1],'/dev/null']
exec(src[:cut])
BERGE=json.loads(sys.argv[2] if len(sys.argv)>3 else open('berge.json').read())
def ok(x,y,g):
  w=67*g
  for k in range(-10,11):
    for dy in (0,6,12):
      px=x+w*k/10*(1-dy/30); py=y+dy
      if inpoly(px,py,FELD) and not land(px,py): return False
  return True
out=[]
for x,y,g,a in BERGE:
  gg=g
  while gg>=0.45 and not ok(x,y,gg): gg-=0.05
  out.append([x,y,round(gg,2) if gg>=0.45 else 0,a])
  print(x,y,g,'->',round(gg,2))
json.dump(out,open('berge_neu.json','w'))
print('--- verschieben')
neu=[]
for (x,y,g,a) in BERGE:
  if ok(x,y,g): neu.append([x,y,g,a]); continue
  best=None
  for dx in range(-50,51,5):
    for dy in range(-40,41,5):
      gg=g
      while gg>=0.45 and not ok(x+dx,y+dy,gg): gg-=0.05
      if gg>=0.45:
        score=gg*100-math.hypot(dx,dy)*0.4
        if best is None or score>best[0]: best=(score,x+dx,y+dy,round(gg,2))
  print(x,y,g,'->',best)
  if best: neu.append([best[1],best[2],best[3],a])
json.dump(neu,open('berge_neu.json','w'))
print(json.dumps(neu))
