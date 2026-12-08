# airfield pavement: concrete fillets and pads where taxiways bunch together (holding bays, runway entrances),
# and per-runway concrete end lengths from the Korean AIP (RKSI AD 2.12)
import json,sys
from shapely.geometry import Polygon,LineString
from shapely.ops import unary_union
P=sys.argv[1];d=json.load(open(P));A=d['air']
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
tw=unary_union([LineString(dec(l)).buffer(21,join_style=1) for t,ref,l in A['taxi'] if t])
rw=unary_union([LineString(dec(r['l'])).buffer(37,cap_style=2) for r in A['rwy']])
ap=unary_union([Polygon(dec(r[0]),[dec(h) for h in r[1:]]).buffer(0) for r in A['apron']])
U=unary_union([tw,rw])
R=float(sys.argv[2]) if len(sys.argv)>2 else 26
C=U.buffer(R,join_style=1).buffer(-R,join_style=1).difference(U.buffer(-1)).difference(ap)
out=[];area=0
for g in getattr(C,'geoms',[C]):
    if g.geom_type!='Polygon' or g.area<250:continue
    g=g.buffer(3).simplify(1.2)
    if g.geom_type!='Polygon':continue
    out.append([enc(list(g.exterior.coords))]+[enc(list(h.coords)) for h in g.interiors if Polygon(h).area>200]);area+=g.area
A['conc']=out
CE={'15L/33R':300,'15R/33L':300,'16L/34R':700,'16R/34L':842}
for r in A['rwy']:r['ce']=CE.get(r['ref'],300)
print('concrete pads',len(out),'area ha',round(area/1e4,1))
json.dump(d,open(P,'w'),separators=(',',':'))
