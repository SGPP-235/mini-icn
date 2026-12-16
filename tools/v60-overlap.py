# v60: two buildings that share floor space (neither stands on the other's roof) are untangled: the lower one loses the
# part the taller one covers, so no wall is drawn inside another building (Hotel Paradise: the 40 m main block held the
# 45 m central tower). Terminal parts are left alone. Runs last, after v59-tidy.py.
# usage: python3 v60-overlap.py map_in.json map_out.json
import json,sys
from shapely.geometry import Polygon
from shapely.strtree import STRtree
from shapely.validation import make_valid
import shapely
M=json.load(open(sys.argv[1]))
TERM={'t1','t1v','t2','t2v','cc','tc','tcb'}
def dec(r):
    x=y=0;o=[]
    for i in range(0,len(r),2):x+=r[i];y+=r[i+1];o.append((x/10,y/10))
    return o
def enc(c):
    o=[];px=py=0
    for x,y in c:
        X,Y=round(x*10),round(y*10);o+=[X-px,Y-py];px,py=X,Y
    return o
def polys(g):
    g=make_valid(g)
    if g.is_empty:return []
    if g.geom_type=='Polygon':return [g]
    return [q for p in getattr(g,'geoms',[]) for q in polys(p)]
z0=lambda b:b[4] if len(b)>4 else 0
B=M['bld'];G={}
for i,b in enumerate(B):
    if b[0] in TERM:continue
    rs=[dec(r) for r in b[2]]
    if len(rs[0])<3:continue
    G[i]=make_valid(Polygon(rs[0],[r for r in rs[1:] if len(r)>=3])).buffer(0)
K=list(G);T=STRtree([G[i] for i in K]);cut={}
for a,i in enumerate(K):
    for c in T.query(G[i]):
        j=K[c]
        if j<=i:continue
        p,q=B[i],B[j]
        if z0(p)>=q[1]-.6 or z0(q)>=p[1]-.6:continue      # one stands on the other
        if G[i].intersection(G[j]).area<50:continue
        lo,hi=(i,j) if (p[1],-G[i].area)<(q[1],-G[j].area) else (j,i)
        cut.setdefault(lo,[]).append(hi)
out=[];n=0
for i,b in enumerate(B):
    if i not in cut:out.append(b);continue
    P=G[i]
    for j in cut[i]:P=P.difference(G[j].buffer(.05))
    for k,p in enumerate(sorted(polys(P.buffer(0)),key=lambda p:-p.area)):
        if p.area<12:continue
        p=shapely.set_precision(p.simplify(.15),.1)
        if p.is_empty or p.geom_type!='Polygon':continue
        nb=list(b);nb[2]=[enc(list(p.exterior.coords))]+[enc(list(h.coords)) for h in p.interiors]
        if k and len(nb)>3:nb[3]=''                         # the name stays on the largest piece
        while len(nb)>3 and not nb[-1]:nb.pop()
        out.append(nb);n+=1
    print('cut',b[0],b[1],b[3] if len(b)>3 else '','by',[B[j][0]+' '+str(B[j][1]) for j in cut[i]],'->',n,'piece(s)')
M['bld']=out
json.dump(M,open(sys.argv[2],'w'),ensure_ascii=False,separators=(',',':'))
