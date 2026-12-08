# coast clean-up: coarse land-cover polygons (satellite-derived) spill over the sea, so clip them to the real land outline;
# wetlands that lie outside the land outline are tidal flats and get their own class
import json,sys
from shapely.geometry import Polygon
from shapely.ops import unary_union
P_=sys.argv[1];d=json.load(open(P_))
def dec(a):
    o=[];x=y=0
    for i in range(0,len(a),2):
        x+=a[i];y+=a[i+1];o.append((x/10,y/10))
    return o
def enc(cs):
    o=[];px=py=0;last=None
    for x,y in cs:
        x,y=round(x*10),round(y*10)
        if (x,y)==last:continue
        o+=[x-px,y-py];px,py=x,y;last=(x,y)
    return o
def P(r):
    try:return Polygon(dec(r[0]),[dec(h) for h in r[1:] if len(h)>=8]).buffer(0)
    except Exception:return Polygon()
rings=lambda p:[enc(list(p.exterior.coords))]+[enc(list(h.coords)) for h in p.interiors if h.length>40]
land=unary_union([P(r) for r in d['land']]).buffer(0)
# harbour basins and channels mapped as water but open to the sea belong to the sea: cut them out of the land and drop them
W=[P(r) for r in d['water']];marine=set()
for i,g in enumerate(W):
    if not g.is_empty and g.area>3000 and g.difference(land).area>max(600,.03*g.area):marine.add(i)
grew=True
while grew:
    grew=False;mu=unary_union([W[i] for i in marine]).buffer(3) if marine else None
    for i,g in enumerate(W):
        if i in marine or g.is_empty or g.area<3000:continue
        if mu is not None and g.intersects(mu):marine.add(i);grew=True
if marine:
    cut=unary_union([W[i] for i in marine]).buffer(1.5)
    land=land.difference(cut).buffer(-2).buffer(2)
    d['water']=[r for i,r in enumerate(d['water']) if i not in marine]
    d['land']=[rings(p.simplify(1.0)) for p in getattr(land,'geoms',[land]) if p.geom_type=='Polygon' and p.area>300]
print('sea-connected water polygons merged into the sea',len(marine),'land pieces',len(d['land']))
landb=land.buffer(6)
C=d['cover'];rep={}
for k in ('lb','ls','lcr','lu','lw','lf'):
    out=[];a0=a1=0
    for r in C.get(k,[]):
        g=P(r);a0+=g.area
        if g.is_empty:continue
        if landb.contains(g):out.append(r);a1+=g.area;continue
        ix=g.intersection(land)
        for p in getattr(ix,'geoms',[ix]):
            if p.geom_type=='Polygon' and p.area>400:out.append(rings(p.simplify(1.5)));a1+=p.area
    rep[k]=(round(a0/1e6,1),round(a1/1e6,1));C[k]=out
print('land-cover km2 before/after clipping to land',rep)
tf=[];we=[]
for r in C.get('we',[]):
    g=P(r)
    if g.is_empty:continue
    if landb.contains(g):we.append(r);continue
    for part,dst in((g.intersection(land),we),(g.difference(landb),tf)):
        for p in getattr(part,'geoms',[part]):
            if p.geom_type=='Polygon' and p.area>400:dst.append(rings(p.simplify(1.5)))
print('wetland on land',len(we),'tidal flats',len(tf));C['we']=we;C['tf']=tf
json.dump(d,open(P_,'w'),separators=(',',':'))
