import json,math
from shapely.geometry import Polygon,Point,LineString
from shapely.ops import unary_union
P='/tmp/v10/map8.json';d=json.load(open(P))
def dec(a):
    pts=[];x=y=0
    for i in range(0,len(a),2):x+=a[i];y+=a[i+1];pts.append((x/10,y/10))
    return pts
U=unary_union([Polygon(dec(b[2][0]),[dec(r) for r in b[2][1:]]).buffer(0) for b in d['bld'] if b[0] in('t1','t2','cc')])
B=U.boundary
def hit(x,y,u):
    ray=LineString([(x,y),(x+u[0]*95,y+u[1]*95)]);ix=ray.intersection(B)
    if ix.is_empty:return None
    pts=[ix] if ix.geom_type=='Point' else [g for g in getattr(ix,'geoms',[]) if g.geom_type=='Point']
    if not pts:return None
    p=min(pts,key=lambda q:q.distance(Point(x,y)));return (round(p.x,1),round(p.y,1),round(p.distance(Point(x,y)),1))
bad=[];stats=[]
for g in d['gates']:
    h=math.radians(g['hdg']);u=(math.sin(h),math.cos(h));l=(-math.cos(h),math.sin(h))
    # start a little behind the aircraft centre so a gate already inside the footprint still finds the face
    e=hit(g['x']-u[0]*5,g['y']-u[1]*5,u)
    if not e: g['jb']=0;bad.append(g['id']);continue
    old=math.hypot(g['gx']-e[0],g['gy']-e[1]);stats.append((g['id'],round(old,1),e[2]-5))
    g['gx'],g['gy']=e[0],e[1];g['jb']=1
    e2=hit(g['x']+l[0]*9-u[0]*5,g['y']+l[1]*9-u[1]*5,u)
    g['g2']=[e2[0],e2[1]] if e2 and abs(e2[2]-e[2])<12 else None
json.dump(d,open(P,'w'),separators=(',',':'))
print('no face:',bad)
print('moved >3m:',[s for s in stats if s[1]>3])
print('face distance range',min(s[2] for s in stats),max(s[2] for s in stats))
