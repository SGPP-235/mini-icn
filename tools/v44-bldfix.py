# v44: resolve overlapping building footprints so walls of one building never cut through another.
# usage: python3 v44-bldfix.py map_in.json map_out.json
import json,sys
from shapely.geometry import Polygon,MultiPolygon
from shapely.ops import unary_union
from shapely.strtree import STRtree
from shapely.validation import make_valid
import shapely
M=json.load(open(sys.argv[1]))
OK=set('b a i o r c p k h'.split())
def dec(r):
    x=y=0;o=[]
    for i in range(0,len(r),2):x+=r[i];y+=r[i+1];o.append((x/10,y/10))
    return o
def enc(c):
    o=[];px=py=0
    for x,y in c:
        X,Y=round(x*10),round(y*10);o+= [X-px,Y-py];px,py=X,Y
    return o
def polys(g):
    g=make_valid(g)
    if g.is_empty:return []
    if g.geom_type=='Polygon':return [g]
    return [p for p in getattr(g,'geoms',[]) if p.geom_type=='Polygon'] + [q for p in getattr(g,'geoms',[]) if p.geom_type in('MultiPolygon','GeometryCollection') for q in polys(p)]
B=M['bld'];idx=[];G=[]
for i,b in enumerate(B):
    if b[0] not in OK:continue
    try:P=make_valid(Polygon(dec(b[2][0]),[dec(h) for h in b[2][1:]]))
    except Exception:continue
    if P.is_empty or P.area<1:continue
    idx.append(i);G.append(P)
tree=STRtree(G);H={i:B[i][1] for i in idx}
# site outlines: a footprint that holds three or more other buildings almost whole sits below them
site=0;SITE=set()
for k,(i,P) in enumerate(zip(idx,G)):
    inn=[idx[j] for j in tree.query(P) if j!=k and G[j].area<P.area*.6 and P.intersection(G[j]).area>G[j].area*.9]
    if len(inn)>=3:
        H[i]=min([H[i]]+[B[j][1] for j in inn]);site+=1;SITE.add(i)
# duplicates: same footprint twice keeps the taller (and the name)
drop=set();dup=0
for k,(i,P) in enumerate(zip(idx,G)):
    if i in drop:continue
    for j in tree.query(P):
        q=idx[j]
        if q==i or q in drop:continue
        I=P.intersection(G[j]).area;U=P.union(G[j]).area
        if U and I/U>.9:
            lo,hi=(i,q) if H[i]<H[q] or (H[i]==H[q] and i>q) else (q,i)
            if len(B[lo])>3 and len(B[hi])<=3:B[hi]=B[hi][:3]+[B[lo][3]]
            drop.add(lo);dup+=1
            if lo==i:break
# taller first; every lower footprint loses what taller ones already cover
order=sorted([k for k in range(len(idx)) if idx[k] not in drop],key=lambda k:(idx[k] in SITE,-H[idx[k]],-G[k].area))
cut=0
rank={idx[k]:r for r,k in enumerate(order)}
res={}
for k in order:
    i=idx[k];P=G[k];sub=[]
    for j in tree.query(P):
        q=idx[j]
        if q==i or q in drop or rank[q]>rank[i]:continue
        if P.intersects(G[j]) and P.intersection(G[j]).area>.5:sub.append(G[j])
    if sub:
        P2=P.difference(unary_union(sub)).buffer(0)
        cut+=1
    else:P2=P
    res[i]=[p for p in polys(P2) if p.area>=12]
NB=[];lost=0
for i,b in enumerate(B):
    if i in drop:continue
    if i not in res:NB.append(b);continue
    ps=sorted(res[i],key=lambda p:-p.area)
    if not ps:lost+=1;continue
    for n,p in enumerate(ps):
        p=shapely.set_precision(p.simplify(.15),.1)
        if not p.is_valid:p=p.buffer(0)
        if p.is_empty or p.geom_type!='Polygon':continue
        rings=[enc(list(p.exterior.coords))]+[enc(list(h.coords)) for h in p.interiors]
        r=[b[0],H[i],rings]
        if len(b)>3 and n==0:r.append(b[3])
        NB.append(r)
# the two resorts by the airport: hotel towers as glass ('ht'), podiums and malls as light grey ('hp'), the arena as a hall ('c')
RES=[(-4380,330,520),(1530,-2830,420)];rc=0
for r in NB:
    if r[0] not in('b','o','r'):continue
    P=Polygon(dec(r[2][0]));c=P.centroid
    for x,y,R in RES:
        if (c.x-x)**2+(c.y-y)**2<R*R:
            nm=r[3] if len(r)>3 else ''
            r[0]='c' if '아레나' in nm else 'ht' if (r[1]>=24 or '호텔' in nm or '타워' in nm) else 'hp';rc+=1
print('resort parts recoloured',rc)
M['bld']=NB
json.dump(M,open(sys.argv[2],'w'),separators=(',',':'),ensure_ascii=False)
print('site outlines',site,'duplicates',dup,'cut',cut,'lost',lost,'buildings',len(B),'->',len(NB))
