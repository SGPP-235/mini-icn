# v19: taxiway pavement and shoulders as filled polygons (square ends, small notches filled) instead of round-capped strokes; edge lines follow them
import json,sys
from shapely.geometry import LineString,Polygon
from shapely.ops import unary_union
d=json.load(open(sys.argv[1]));A=d['air']
def dec(a):
    pts=[];x=y=0
    for i in range(0,len(a),2):x+=a[i];y+=a[i+1];pts.append((x/10,y/10))
    return pts
def enc(cs):
    o=[];px=py=0;last=None
    for x,y in cs:
        x,y=round(x*10),round(y*10)
        if (x,y)==last:continue
        o+=[x-px,y-py];px,py=x,y;last=(x,y)
    return o
def dpoly(r):return Polygon(dec(r[0]),[dec(h) for h in r[1:]]).buffer(0)
def encpoly(g,mn=4):
    out=[]
    for p in getattr(g,'geoms',[g]):
        if p.geom_type=='Polygon' and p.area>mn:out.append([enc(list(p.exterior.coords))]+[enc(list(h.coords)) for h in p.interiors if Polygon(h).area>mn])
    return out
ASPH=set()  # all taxiways drawn as concrete: asphalt pieces showed as grey islands
TW=[(ref,LineString(dec(l))) for t,ref,l in A['taxi'] if t]
RW=unary_union([LineString(dec(r['l'])).buffer(30,cap_style=2) for r in A['rwy']])
close=lambda g,r:g.buffer(r,join_style=1).buffer(-r,join_style=1)
conc=unary_union([dpoly(r) for r in A.get('conc',[])])
pa=close(unary_union([l.buffer(15,cap_style=2,join_style=1) for ref,l in TW if ref in ASPH]),8)
pc=close(unary_union([l.buffer(15,cap_style=2,join_style=1) for ref,l in TW if ref not in ASPH]+[conc]),10)
sh=close(unary_union([l.buffer(22,cap_style=2,join_style=1) for ref,l in TW]+[pa,pc]),16)
A['twpA']=encpoly(pa.simplify(.3));A['twpC']=encpoly(pc.simplify(.3));A['tws']=encpoly(sh.simplify(.4))
print('asphalt',len(A['twpA']),'concrete',len(A['twpC']),'shoulder',len(A['tws']))
# edge lines from the new pavement outline
P=unary_union([pa,pc,RW]+[dpoly(r) for r in A['apron']]).buffer(0)
cut=RW.buffer(16)
def lines_of(g):
    out=[]
    for p in getattr(g,'geoms',[g]):
        if p.geom_type!='Polygon':continue
        for ring in [p.exterior]+list(p.interiors):
            ls=LineString(ring.coords).difference(cut)
            for s in getattr(ls,'geoms',[ls]):
                if s.geom_type=='LineString' and s.length>8:out.append(s.simplify(.4))
    return out
E1=lines_of(P.buffer(-.7,join_style=2));E2=lines_of(P.buffer(-1.6,join_style=2))
A['tedge']=[enc(list(s.coords)) for s in E1+E2]
print('edge lines',len(A['tedge']))
json.dump(d,open(sys.argv[2],'w'),separators=(',',':'))
