# stands that sit on grass in the source data (new T2 piers) get an apron pad out to the nearest taxiway
import json,math,sys
from shapely.geometry import Polygon,Point,LineString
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
ap=unary_union([Polygon(dec(r[0]),[dec(h) for h in r[1:]]).buffer(0) for r in A['apron']]+[Polygon(dec(r[0])).buffer(0) for r in A.get('twp',[])])
tw=[LineString(dec(l)) for t,ref,l in A['taxi']]
pads=[];n=0
for g in d['gates']:
    p=Point(g['x'],g['y'])
    if ap.buffer(8).contains(p):continue
    n+=1;h=math.radians(g['hdg']);u=(math.sin(h),math.cos(h))
    back=min((t.interpolate(t.project(p)) for t in tw),key=lambda q:q.distance(p))
    tail=(g['x']-u[0]*70,g['y']-u[1]*70) if back.distance(p)>160 else (back.x,back.y)
    pads.append(LineString([tail,(g['x'],g['y']),(g['gx'],g['gy'])]).buffer(40,join_style=1))
U=unary_union(pads).buffer(12).buffer(-12).simplify(1.5)
for poly in getattr(U,'geoms',[U]):
    if poly.geom_type=='Polygon' and poly.area>500:A['apron'].append([enc(list(poly.exterior.coords))])
print('stands off the apron',n,'pads',len(getattr(U,'geoms',[U])))
json.dump(d,open(P,'w'),separators=(',',':'))
