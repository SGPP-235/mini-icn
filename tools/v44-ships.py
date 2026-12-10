# v44: moored cargo ships at Incheon Port (no movement). Adds M['ships'] = [[x, y, heading deg, type, length, beam, seed, quay], ...]
# x, y in metres, y north-positive; quay: 1 or -1 = side of the quay (1 = to the right of the heading), 0 = at anchor. type: cs container, bc bulk carrier, gc general cargo, cc car carrier
# usage: python3 v44-ships.py map_in.json map_out.json
import json,sys,math,random
from shapely.geometry import Polygon,Point,box,LineString
from shapely.affinity import rotate,translate
from shapely.ops import unary_union
from shapely.validation import make_valid
random.seed(44)
M=json.load(open(sys.argv[1]))
def dec(r):
    x=y=0;o=[]
    for i in range(0,len(r),2):x+=r[i];y+=r[i+1];o.append((x/10,y/10))
    return o
def poly(rs):
    return make_valid(Polygon(dec(rs[0]),[dec(h) for h in rs[1:]]))
C=Point(13900,700);REG=C.buffer(5200).intersection(Point(0,0).buffer(18600))
land=unary_union([poly(r) for r in M['land'] if poly(r).intersects(REG)])
water=unary_union([poly(r) for r in M['water'] if poly(r).intersects(REG)])
solid=land.difference(water).intersection(REG.buffer(800))
tf=unary_union([poly(r) for r in M['cover'].get('tf',[]) if poly(r).intersects(REG)]) if M['cover'].get('tf') else Polygon()
sea=REG.difference(solid).difference(tf)
# berths only on the port side: not the natural east shore of Yeongjongdo, not the narrow Songdo canal
PORT=box(13000,-4900,16900,6000).union(box(16900,-1000,19000,6000))
# berths: straight stretches of the shoreline
def rings(g):
    gs=getattr(g,'geoms',[g])
    for p in gs:
        if p.geom_type!='Polygon':continue
        yield p.exterior
        yield from p.interiors
TYPES=[('cs',.35,(150,230),.15),('bc',.3,(140,200),.16),('gc',.2,(90,140),.17),('cc',.15,(160,200),.16)]
def pick():
    r=random.random()
    for t,w,L,b in TYPES:
        if r<w:return t,random.uniform(*L),b
        r-=w
    return TYPES[0][0],180,.15
def hull(x,y,a,L,B):
    h=box(-L/2,-B/2,L/2,B/2);return translate(rotate(h,a,origin=(0,0),use_radians=False),x,y)
ships=[];taken=[]
segs=[]
for r in rings(solid):
    r=LineString(r.coords).simplify(4)
    c=list(r.coords)
    for i in range(len(c)-1):
        (ax,ay),(bx,by)=c[i],c[i+1];L=math.hypot(bx-ax,by-ay)
        if L>=110 and REG.contains(Point((ax+bx)/2,(ay+by)/2)) and PORT.contains(Point((ax+bx)/2,(ay+by)/2)):segs.append((ax,ay,bx,by,L))
random.shuffle(segs)
for ax,ay,bx,by,L in segs:
    ux,uy=(bx-ax)/L,(by-ay)/L
    d=random.uniform(10,40)
    while d<L-60:
        t,SL,bf=pick();B=SL*bf
        if d+SL>L-8:break
        if random.random()<.38:d+=SL*random.uniform(.4,1);continue
        for sg in(1,-1):
            nx,ny=-uy*sg,ux*sg;off=B/2+5
            cx,cy=ax+ux*(d+SL/2)+nx*off,ay+uy*(d+SL/2)+ny*off
            a=math.degrees(math.atan2(uy,ux))+(180 if random.random()<.5 else 0)
            H=hull(cx,cy,a,SL,B)
            if sea.contains(H.buffer(3)) and not any(H.buffer(12).intersects(o) for o in taken):
                hd=(90-a)%360;hr=math.radians(hd);qs=1 if (-nx)*math.cos(hr)+(-ny)*(-math.sin(hr))>0 else -1
                ships.append([round(cx,1),round(cy,1),round(hd,1),t,round(SL),round(B,1),random.randint(0,9999),qs]);taken.append(H);break
        d+=SL+random.uniform(15,45)
nb=len(ships)
# a few at anchor in the open water off the port
tries=0
while len(ships)<nb+7 and tries<4000:
    tries+=1;x=random.uniform(9000,13500);y=random.uniform(-2500,4500)
    if math.hypot(x,y)>18200:continue
    t,SL,bf=pick();B=SL*bf;a=random.uniform(0,360);H=hull(x,y,a,SL,B)
    if sea.contains(H.buffer(400)) and not any(H.buffer(300).intersects(o) for o in taken):
        ships.append([round(x,1),round(y,1),round((90-a)%360,1),t,round(SL),round(B,1),random.randint(0,9999),0]);taken.append(H)
M['ships']=ships
json.dump(M,open(sys.argv[2],'w'),separators=(',',':'),ensure_ascii=False)
print('berthed',nb,'anchored',len(ships)-nb)
